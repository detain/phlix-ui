/**
 * S298 — the hub-relay pending-command consumer (`src/api/hubRelay.ts`).
 *
 * Proves the consumer against the REAL hub protocol shapes (re-derived from the
 * hub's `SyncPlayRelayWorker` + `PendingCommandDispatcher`):
 *
 * - URL `ws://<host>:8804/syncplay/{server_id}` — the path the relay's
 *   `onWebSocketConnect()` parses the server id from.
 * - Token on the `Sec-WebSocket-Protocol: bearer, <token>` SUBPROTOCOL — the
 *   only carrier a browser WebSocket can present (S237 removed the query
 *   string; the relay accepts Authorization OR the bearer subprotocol).
 * - Only `pending_command` / `play_media` frames are consumed; every other
 *   frame the relay may send (`group_join`, `playback_play`, `room_state`, …)
 *   is ignored, and garbage yields nothing.
 *
 * Only the socket itself is faked (jsdom would otherwise dial `:8804` for
 * real); the frame parsing runs the REAL `parsePendingCommandFrame`.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  openHubRelayConnection,
  closeHubRelayConnection,
  getHubRelaySocket,
  parsePendingCommandFrame,
  buildHubRelayUrl,
  HUB_SYNC_PLAY_PORT,
  setHubRelayCustodyStarveListener,
  isHubRelayCustodyStarved,
  __resetForTesting,
  type PendingPlayMediaCommand,
} from './hubRelay';
import { setDefaultTokenStore } from './client';
import { CookieTokenStore, LocalStorageTokenStore } from './tokenStore';

const SERVER_ID = 'srv-abc123';

// ── the fake socket ───────────────────────────────────────────────────────────

class FakeWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;

  static instances: FakeWebSocket[] = [];

  readyState: number = FakeWebSocket.OPEN;
  onopen: (() => void) | null = null;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  closeCalls = 0;

  constructor(
    readonly url: string,
    readonly protocols?: string | string[],
  ) {
    FakeWebSocket.instances.push(this);
  }

  send(): void {}

  close(): void {
    this.closeCalls++;
    this.readyState = FakeWebSocket.CLOSED;
  }

  /** Deliver one server frame as the module's `onmessage` would see it. */
  deliver(payload: unknown): void {
    this.onmessage?.({ data: JSON.stringify(payload) } as MessageEvent);
  }

  /** Deliver a raw (possibly malformed) body. */
  deliverRaw(data: string): void {
    this.onmessage?.({ data } as MessageEvent);
  }

  connect(): void {
    this.readyState = FakeWebSocket.OPEN;
    this.onopen?.();
  }
}

function socket(): FakeWebSocket {
  const s = FakeWebSocket.instances.at(-1);
  if (!s) throw new Error('no socket was constructed');
  return s;
}

function pendingCommand(over: Partial<PendingPlayMediaCommand> = {}): PendingPlayMediaCommand {
  return {
    type: 'pending_command',
    command: 'play_media',
    serverId: SERVER_ID,
    mediaId: 'media-9',
    title: 'Inception',
    issuedAt: 1_700_000_000,
    source: 'alexa',
    ...over,
  };
}

beforeEach(() => {
  FakeWebSocket.instances = [];
  globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;
});

afterEach(() => {
  // Reset the module-level singleton so the next test starts disconnected.
  closeHubRelayConnection();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// ── url construction ──────────────────────────────────────────────────────────

describe('buildHubRelayUrl — the relay URL shape', () => {
  it('dials :8804 with the /syncplay/{server_id} path the relay parses', () => {
    const url = new URL(buildHubRelayUrl(undefined, SERVER_ID));
    expect(url.port).toBe(String(HUB_SYNC_PLAY_PORT));
    expect(url.pathname).toBe(`/syncplay/${SERVER_ID}`);
    expect(url.protocol).toBe('ws:');
  });

  it('defaults the host to the app origin', () => {
    const url = buildHubRelayUrl(undefined, SERVER_ID);
    expect(url).toContain(`//${window.location.hostname}:${HUB_SYNC_PLAY_PORT}`);
  });

  it('takes the hostname from hubBaseUrl and flips ws→wss for https origins', () => {
    const http = new URL(buildHubRelayUrl('http://hub.example.com', SERVER_ID));
    expect(http.protocol).toBe('ws:');
    expect(http.hostname).toBe('hub.example.com');
    const https = new URL(buildHubRelayUrl('https://hub.example.com', SERVER_ID));
    expect(https.protocol).toBe('wss:');
    expect(https.hostname).toBe('hub.example.com');
  });

  it('keeps the RELAY port (8804), never the origin port', () => {
    const url = new URL(buildHubRelayUrl('https://hub.example.com:8443', SERVER_ID));
    expect(url.port).toBe(String(HUB_SYNC_PLAY_PORT));
  });
});

// ── lifecycle: open-whenever ──────────────────────────────────────────────────

describe('openHubRelayConnection — the open-whenever lifecycle (S298)', () => {
  it('opens a socket IMMEDIATELY — no SyncPlay room join is required', () => {
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    expect(FakeWebSocket.instances).toHaveLength(1);
  });

  it('carries the token on the bearer SUBPROTOCOL — never the query string', () => {
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok+1/2',
      onPendingCommand: () => {},
    });
    const s = socket();
    expect(s.protocols).toEqual(['bearer', 'tok+1/2']);
    // S237: the query string is refused by design — the URL must be token-free.
    expect(s.url).not.toContain('token=');
    expect(s.url).not.toContain('?');
  });

  it('reports connecting → open through onStatusChange', () => {
    const statuses: string[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    expect(statuses).toEqual(['connecting']);
    socket().connect();
    expect(statuses).toEqual(['connecting', 'open']);
  });

  it('stays closed (no socket, no ladder) while the token provider yields nothing', () => {
    const statuses: string[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => null,
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    expect(FakeWebSocket.instances).toHaveLength(0);
    expect(statuses).toEqual(['closed']);
  });

  it('is a no-op when already open for the same server', () => {
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-2',
      onPendingCommand: () => {},
    });
    expect(FakeWebSocket.instances).toHaveLength(1);
  });

  it('closes the OLD socket when re-opening for a DIFFERENT server — no leak, no double-delivery', () => {
    const first: PendingPlayMediaCommand[] = [];
    const second: PendingPlayMediaCommand[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: (c) => first.push(c),
    });
    const old = socket();
    openHubRelayConnection({
      serverId: 'srv-other',
      tokenProvider: () => 'tok-2',
      onPendingCommand: (c) => second.push(c),
    });
    // The old socket was closed and a NEW one dialed the new server.
    expect(old.closeCalls).toBe(1);
    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(socket().url).toContain('/syncplay/srv-other');
    // A frame on the NEW socket reaches ONLY the new config's handler.
    socket().deliver({
      type: 'pending_command',
      command: 'play_media',
      server_id: 'srv-other',
      media_id: 'm-1',
      title: 'Dune',
    });
    expect(second).toHaveLength(1);
    expect(first).toHaveLength(0);
  });
});

// ── frame consumption ─────────────────────────────────────────────────────────

describe('openHubRelayConnection — pending_command consumption', () => {
  it('delivers a typed play_media command for the hub\'s pending_command frame', () => {
    const received: PendingPlayMediaCommand[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: (c) => received.push(c),
    });
    // The EXACT frame PendingCommandDispatcher emits (hub src/SyncPlay/…).
    socket().deliver({
      type: 'pending_command',
      command: 'play_media',
      server_id: SERVER_ID,
      media_id: 'media-9',
      title: 'Inception',
      issued_at: 1_700_000_000,
      source: 'alexa',
    });
    expect(received).toEqual([pendingCommand()]);
  });

  it('ignores every OTHER relay vocabulary frame (group_join, playback_play, room_state)', () => {
    const received: PendingPlayMediaCommand[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: (c) => received.push(c),
    });
    socket().deliver({ type: 'group_join', group_id: 'g1', member_id: 'm1' });
    socket().deliver({ type: 'playback_play', position: 5, group_id: 'g1' });
    socket().deliver({ type: 'room_state', room: 'r1' });
    expect(received).toHaveLength(0);
  });

  it('ignores a pending_command with an UNKNOWN command discriminator', () => {
    const received: PendingPlayMediaCommand[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: (c) => received.push(c),
    });
    socket().deliver({
      type: 'pending_command',
      command: 'queue_next',
      server_id: SERVER_ID,
      media_id: 'media-9',
      title: 'X',
    });
    expect(received).toHaveLength(0);
  });

  it('drops malformed JSON without throwing', () => {
    const received: PendingPlayMediaCommand[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: (c) => received.push(c),
    });
    expect(() => socket().deliverRaw('{garbage')).not.toThrow();
    expect(received).toHaveLength(0);
  });
});

// ── reconnect ladder ──────────────────────────────────────────────────────────

describe('openHubRelayConnection — reconnect ladder', () => {
  it('reconnects after a close and RE-READS the token for the new attempt', () => {
    vi.useFakeTimers();
    let token = 'tok-1';
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => token,
      onPendingCommand: () => {},
    });
    expect(FakeWebSocket.instances).toHaveLength(1);
    socket().onclose?.();
    token = 'tok-2'; // the 1h relay token expired; the provider now has a fresh one
    vi.advanceTimersByTime(1000);
    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(socket().protocols).toEqual(['bearer', 'tok-2']);
  });

  it('gives up after the capped ladder and reports closed', () => {
    vi.useFakeTimers();
    const statuses: string[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    for (let attempt = 1; attempt <= 5; attempt++) {
      socket().onclose?.();
      vi.advanceTimersByTime(1000 * 2 ** (attempt - 1));
    }
    // 5 reconnect attempts consumed, then give up — no 6th socket.
    expect(FakeWebSocket.instances).toHaveLength(6); // 1 initial + 5 reconnects
    socket().onclose?.();
    vi.advanceTimersByTime(64_000);
    expect(FakeWebSocket.instances).toHaveLength(6);
    expect(statuses.at(-1)).toBe('closed');
  });

  it('closeHubRelayConnection stops the ladder', () => {
    vi.useFakeTimers();
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    closeHubRelayConnection();
    vi.advanceTimersByTime(60_000);
    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(getHubRelaySocket()).toBeNull();
  });
});

// ── S-shell-012 (finding ui-shell-012) — a capped ladder is not deaf forever ──
//
// The give-up branch used to drop the socket into 'closed' and stop every
// timer, so a network drop that later RECOVERED never re-armed the ladder: the
// app stayed deaf to `pending_command` until a token rotation happened to drive
// the `createPhlixApp` token watcher. The fix listens for the browser's
// connection-recovery `online` signal and, on it, starts a GENUINE fresh
// session (budget reset to attempt 1 — the cap still exists). These pins prove
// the resume, that recovery RESETS rather than DISABLES the cap, and that the
// `online` hook is torn down so it can never leak across app instances.

describe('hub relay — a capped ladder resumes on network recovery (S-shell-012)', () => {
  /** Drive the freshly-opened socket to the 5-attempt give-up. */
  function capTheLadder(): void {
    for (let attempt = 1; attempt <= 5; attempt++) {
      socket().onclose?.();
      vi.advanceTimersByTime(1000 * 2 ** (attempt - 1));
    }
    socket().onclose?.(); // the 6th close trips the cap → 'closed' + re-arm hook
    vi.advanceTimersByTime(64_000);
  }

  function fireOnline(): void {
    window.dispatchEvent(new Event('online'));
  }

  it('after the cap, an online event re-dials — closed is no longer permanently deaf', () => {
    vi.useFakeTimers();
    const statuses: string[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    capTheLadder();
    expect(FakeWebSocket.instances).toHaveLength(6); // 1 initial + 5 reconnects, then give-up
    expect(statuses.at(-1)).toBe('closed');
    // Network recovers: the ladder RESUMES with a fresh dial on the current token.
    fireOnline();
    expect(FakeWebSocket.instances).toHaveLength(7);
    expect(socket().protocols).toEqual(['bearer', 'tok-1']); // token RE-READ on the re-arm
    expect(statuses.at(-1)).toBe('connecting');
  });

  it('recovery RESETS the ladder but does not disable the cap — a second full run caps again', () => {
    vi.useFakeTimers();
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    capTheLadder();
    expect(FakeWebSocket.instances).toHaveLength(6);
    // First recovery: a genuine new session, budget back to attempt 1.
    fireOnline();
    expect(FakeWebSocket.instances).toHaveLength(7);
    // The re-armed session is still capped: another full 5-attempt sequence
    // burns exactly 5 reconnect dials and gives up again — no retry storm.
    capTheLadder();
    expect(FakeWebSocket.instances).toHaveLength(12); // 7 (re-arm dial) + 5 reconnects
    // And it can be recovered once more — the hook re-armed on the 2nd give-up.
    fireOnline();
    expect(FakeWebSocket.instances).toHaveLength(13);
  });

  it('the hook is SPENT by its own fire — a second online during the re-armed ladder cannot double-dial (S-shell-012 r1/M1)', () => {
    vi.useFakeTimers();
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    capTheLadder();
    fireOnline(); // the recovery dial: 7th socket
    expect(FakeWebSocket.instances).toHaveLength(7);
    // That dial dies at once, so the ladder re-arms with a pending 1000ms
    // timer and hubWs is null. A SECOND `online` inside that gap must not
    // dial beside the pending timer: the listener detached itself as its
    // first act, so there is no hook left to fire. Without the detach-on-fire
    // the stale hook passes the `hubWs !== null` guard and dials an orphan
    // 8th socket — its identity-guarded onclose makes it inert, so nothing
    // ever closes it and it sits deaf beside the ladder.
    socket().onclose?.();
    fireOnline();
    expect(FakeWebSocket.instances).toHaveLength(7);
    // The ladder's own timer still owns the next dial — one socket per rung.
    vi.advanceTimersByTime(1000);
    expect(FakeWebSocket.instances).toHaveLength(8);
  });

  it('a caller-initiated re-open supersedes the waiting hook — no stale dial behind the new session (S-shell-012 r1/M2)', () => {
    vi.useFakeTimers();
    let token = 'tok-1';
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => token,
      onPendingCommand: () => {},
    });
    capTheLadder(); // deaf, hook waiting
    // The hourly token-rotation shape `createPhlixApp` drives: hubWs is null
    // after the cap, so this re-open falls through to a fresh dial — and must
    // detach the waiting hook on its way, because this dial IS the fresh
    // session the hook was waiting to start.
    token = 'tok-rot';
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => token,
      onPendingCommand: () => {},
    });
    expect(FakeWebSocket.instances).toHaveLength(7);
    expect(socket().protocols).toEqual(['bearer', 'tok-rot']);
    // The re-open's dial fails; the new session's ladder arms its 1000ms
    // timer with hubWs null. A later `online` must NOT fire a STALE hook
    // beside that ladder — without the re-open detach it dials an orphan 8th
    // socket (same shape as the M1 duplicate).
    socket().onclose?.();
    fireOnline();
    expect(FakeWebSocket.instances).toHaveLength(7);
  });

  it('a throwing dial on the online rung warns loudly, demotes, and RE-ARMS the hook (S-shell-012 r1/M3)', () => {
    vi.useFakeTimers();
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const statuses: string[] = [];
    let fail = false;
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => {
        if (fail) throw new Error('storage died');
        return 'tok-1';
      },
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    capTheLadder();
    fail = true; // the provider dies at the instant of network recovery
    // The `online` listener is a bare async context (same class as the
    // shell-001 timer callback): the throw must not escape unhandled, must
    // warn, and must NOT spend the hook — the online rung is the ladder's
    // only wake signal, so deaf-forever here is exactly what the seat
    // forbids. Unlike the timer rung (which stops), this rung re-arms.
    expect(() => fireOnline()).not.toThrow();
    expect(FakeWebSocket.instances).toHaveLength(6); // no retry inside the same event
    expect(statuses.at(-1)).toBe('closed');
    const loud = warnSpy.mock.calls.filter(
      ([first]) => typeof first === 'string' && first.includes('online-rearm'),
    );
    expect(loud.length).toBeGreaterThanOrEqual(1);
    // The provider recovers: the re-armed hook gives the NEXT `online` a
    // genuine chance — the route is not permanently deaf.
    fail = false;
    fireOnline();
    expect(FakeWebSocket.instances).toHaveLength(7);
  });

  it('a stray online while a socket is live cannot double-dial (spent hook + hubWs guard)', () => {
    vi.useFakeTimers();
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    capTheLadder();
    fireOnline(); // 7th socket dialing
    socket().connect(); // it opens — the deaf episode is over
    expect(FakeWebSocket.instances).toHaveLength(7);
    // A stray online after a healthy open must NOT dial a duplicate socket.
    fireOnline();
    vi.advanceTimersByTime(64_000);
    expect(FakeWebSocket.instances).toHaveLength(7);
  });

  it('closeHubRelayConnection detaches the online hook (no listener leak across instances)', () => {
    vi.useFakeTimers();
    const added: EventListenerOrEventListenerObject[] = [];
    const removed: EventListenerOrEventListenerObject[] = [];
    vi.spyOn(window, 'addEventListener').mockImplementation((type, cb) => {
      if (type === 'online' && cb) added.push(cb);
    });
    vi.spyOn(window, 'removeEventListener').mockImplementation((type, cb) => {
      if (type === 'online' && cb) removed.push(cb);
    });
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    // The give-up arms exactly one recovery hook.
    capTheLadder();
    expect(added).toHaveLength(1);
    expect(removed).toHaveLength(0);
    // Teardown removes THAT handler — the hook never outlives the app instance.
    closeHubRelayConnection();
    expect(removed).toHaveLength(1);
    expect(removed[0]).toBe(added[0]);
  });

  it('__resetForTesting drains a waiting hook so the next scope never inherits it', () => {
    vi.useFakeTimers();
    const added: EventListenerOrEventListenerObject[] = [];
    const removed: EventListenerOrEventListenerObject[] = [];
    vi.spyOn(window, 'addEventListener').mockImplementation((type, cb) => {
      if (type === 'online' && cb) added.push(cb);
    });
    vi.spyOn(window, 'removeEventListener').mockImplementation((type, cb) => {
      if (type === 'online' && cb) removed.push(cb);
    });
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    capTheLadder();
    expect(added).toHaveLength(1);
    __resetForTesting(); // the between-scopes seam must drop the hook too
    expect(removed).toHaveLength(1);
    expect(removed[0]).toBe(added[0]);
  });
});

// ── the parse boundary ────────────────────────────────────────────────────────

describe('parsePendingCommandFrame — the parse boundary', () => {
  it('parses the hub\'s frame shape', () => {
    expect(
      parsePendingCommandFrame({
        type: 'pending_command',
        command: 'play_media',
        server_id: SERVER_ID,
        media_id: 'm-1',
        title: 'Dune',
        issued_at: 123,
        source: 'alexa',
      }),
    ).toEqual(pendingCommand({ mediaId: 'm-1', title: 'Dune', issuedAt: 123 }));
  });

  it('defaults issued_at (Unix seconds) when absent — never NaN', () => {
    const c = parsePendingCommandFrame({
      type: 'pending_command',
      command: 'play_media',
      server_id: SERVER_ID,
      media_id: 'm-1',
      title: 'Dune',
    });
    expect(c).not.toBeNull();
    expect(c!.issuedAt).toBeGreaterThan(1_700_000_000);
  });

  it.each([
    ['a non-object', 'pending_command'],
    ['null', null],
    ['wrong type', { type: 'room_state', room: 'r1' }],
    ['wrong command', { type: 'pending_command', command: 'queue_next', server_id: SERVER_ID, media_id: 'm', title: 't' }],
    ['empty media_id', { type: 'pending_command', command: 'play_media', server_id: SERVER_ID, media_id: '', title: 't' }],
    ['missing title', { type: 'pending_command', command: 'play_media', server_id: SERVER_ID, media_id: 'm' }],
    ['missing server_id', { type: 'pending_command', command: 'play_media', media_id: 'm', title: 't' }],
  ])('rejects %s', (_name, frame) => {
    expect(parsePendingCommandFrame(frame)).toBeNull();
  });
});
// ── regression: socket identity + fresh-config adoption (audit #9) ───────────

describe('hub relay — a stale socket close is inert (audit #9)', () => {
  it('detach-before-close plus the closure guard protect the live socket', () => {
    vi.useFakeTimers();
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
    });
    const old = socket();
    // Capture the close handler BEFORE the different-server reopen detaches it.
    const lateClose = old.onclose;
    expect(typeof lateClose).toBe('function');

    openHubRelayConnection({
      serverId: 'srv-two',
      tokenProvider: () => 'tok-2',
      onPendingCommand: () => {},
    });
    expect(old.onclose).toBeNull(); // detached before close()…
    expect(old.onmessage).toBeNull();
    expect(old.closeCalls).toBe(1); // …and the stale socket was closed

    // A still-queued close from the old socket must be dropped by the identity
    // guard (hubWs !== socket): the NEW socket stays live and no duplicate
    // ladder is armed.
    const live = getHubRelaySocket();
    (lateClose as () => void)();
    vi.advanceTimersByTime(60_000);
    expect(FakeWebSocket.instances).toHaveLength(2); // initial + one reopen only
    expect(getHubRelaySocket()).toBe(live);
  });
});

describe('hub relay — same-server reopen adopts fresh config closures (audit #9)', () => {
  it('swaps handlers/tokenProvider on the existing socket without reconnecting', () => {
    const first: PendingPlayMediaCommand[] = [];
    const second: PendingPlayMediaCommand[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: (c) => first.push(c),
    });
    const s = socket();

    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-2',
      onPendingCommand: (c) => second.push(c),
    });
    expect(FakeWebSocket.instances).toHaveLength(1); // still a no-op reopen…

    // …but the frame now reaches the NEW handler (old early-return kept the
    // original closures alive forever). Wire frame = snake_case, exactly as the
    // hub's PendingCommandDispatcher emits.
    s.deliver({
      type: 'pending_command',
      command: 'play_media',
      server_id: SERVER_ID,
      media_id: 'media-9',
      title: 'Inception',
      issued_at: 1_700_000_000,
      source: 'alexa',
    });
    expect(second).toHaveLength(1);
    expect(first).toHaveLength(0);

    // And a later reconnect re-reads the NEW token provider.
    vi.useFakeTimers();
    s.onclose?.();
    vi.advanceTimersByTime(1000);
    expect(socket().protocols).toEqual(['bearer', 'tok-2']);
  });
});

// ── phlix-ui-once-034 — loud config error + https escalation ────────────────
//
// The legs assert the thrown error's `name`/`message`/`cause` duck-typed
// (NOT a static import of the class) so the same file runs red-first against
// the pre-fix module and convicts each defect per-leg, not suite-wide.
// `HubRelayConfigError` is the typed class `hubRelay.ts` exports; its name
// string is the discriminator.

describe('buildHubRelayUrl — loud typed config error on invalid hubBaseUrl (phlix-ui-once-034)', () => {
  it('names the offending schemeless hubBaseUrl in a typed HubRelayConfigError, not the cryptic new URL TypeError', () => {
    let caught: unknown = null;
    try {
      buildHubRelayUrl('hub.example.com', SERVER_ID);
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(Error);
    const err = caught as { name?: string; message?: string; cause?: unknown };
    expect(err.name).toBe('HubRelayConfigError');
    expect(err.message).toContain('hub.example.com');
    expect(err.cause).toBeInstanceOf(TypeError);
  });

  it('wraps an unparseable hubBaseUrl into the same typed error (message names the input)', () => {
    let caught: unknown = null;
    try {
      buildHubRelayUrl('http:// hub [bad', SERVER_ID);
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(Error);
    const err = caught as { name?: string; message?: string; cause?: unknown };
    expect(err.name).toBe('HubRelayConfigError');
    expect(err.message).toContain('http:// hub [bad');
    expect(err.cause).toBeInstanceOf(TypeError);
  });

  it('never fires the error path on valid bases (http and https both parse)', () => {
    expect(() => buildHubRelayUrl('http://hub.example.com', SERVER_ID)).not.toThrow();
    expect(() => buildHubRelayUrl('https://hub.example.com', SERVER_ID)).not.toThrow();
  });
});

describe('buildHubRelayUrl — https page escalates to wss: even on a non-https base (phlix-ui-once-034)', () => {
  /** Replace window.location for one body, then restore the real descriptor
   *  (repo stub idiom: Object.defineProperty(window, 'location', …) per
   *  src/api/admin/services.test.ts). */
  function withLocation<T>(value: { protocol: string; hostname: string }, fn: () => T): T {
    const original = Object.getOwnPropertyDescriptor(window, 'location');
    Object.defineProperty(window, 'location', { configurable: true, value });
    try {
      return fn();
    } finally {
      if (original) Object.defineProperty(window, 'location', original);
    }
  }

  it('https page + http hub base → wss: (mixed-content 1006 loop dies here)', () => {
    withLocation({ protocol: 'https:', hostname: 'app.example.com' }, () => {
      const url = new URL(buildHubRelayUrl('http://hub.example.com', SERVER_ID));
      expect(url.protocol).toBe('wss:');
      expect(url.hostname).toBe('hub.example.com');
      expect(url.port).toBe(String(HUB_SYNC_PLAY_PORT));
    });
  });

  it('https page + default (undefined) hub base → wss: against the page host', () => {
    withLocation({ protocol: 'https:', hostname: 'app.example.com' }, () => {
      const url = new URL(buildHubRelayUrl(undefined, SERVER_ID));
      expect(url.protocol).toBe('wss:');
      expect(url.hostname).toBe('app.example.com');
    });
  });

  it('http page + http hub base stays ws: (escalation is https-only)', () => {
    withLocation({ protocol: 'http:', hostname: 'app.example.com' }, () => {
      expect(new URL(buildHubRelayUrl('http://hub.example.com', SERVER_ID)).protocol).toBe('ws:');
      expect(new URL(buildHubRelayUrl(undefined, SERVER_ID)).protocol).toBe('ws:');
    });
  });
});

// ── S-ui-shell-01 — boot resilience, close notification, re-open restart ──────
//
// phlix-ui-shell-010: a typo'd hubBaseUrl ('hub.example.com', no scheme) used
// to throw HubRelayConfigError out of the reconnect path and take the whole
// createPhlixApp() boot down with it. The module now VALIDATES at the open
// entry: warn (naming the offending value) and skip — no state touched, no
// dial, no status claimed. The typed `buildHubRelayUrl` error stays intact for
// direct callers (phlix-ui-once-034 pins above).
//
// phlix-ui-shell-017: closeHubRelayConnection nulled hubConfig BEFORE
// setStatus('closed'), so the host's onStatusChange NEVER fired on an explicit
// close. The capture goes first and the notification goes out AFTER the state
// is torn down (re-entrancy safe) — the host must always see the terminal
// state of a session it was told was 'connecting'.
//
// phlix-ui-shell-001: three token-seam laws. (a) A throw inside the
// reconnect-timer callback (e.g. a token provider reading storage that just
// died) left the status stuck at 'reconnecting' with a dead ladder; it now
// demotes to 'closed' and stops. (b) A caller-initiated re-open FALLING THROUGH
// to a fresh connect (hubWs null) restarts the attempt budget — the mid-ladder
// truncated-budget case is what pin 'mid-ladder re-open resets' convicts.
// (c) Post-ladder re-open law: after the capped ladder gives up, opening again
// on a fresh token starts a genuinely new session (dials immediately, reports
// 'connecting').

describe('openHubRelayConnection — a malformed hubBaseUrl degrades to warn + skip (phlix-ui-shell-010)', () => {
  it('does NOT throw out of open — a schemeless hubBaseUrl survives the boot', () => {
    expect(() =>
      openHubRelayConnection({
        serverId: SERVER_ID,
        tokenProvider: () => 'tok-1',
        hubBaseUrl: 'hub.example.com',
        onPendingCommand: () => {},
      }),
    ).not.toThrow();
  });

  it('warns naming the offending value, dials nothing, and never claims connecting', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const statuses: string[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      hubBaseUrl: 'hub.example.com',
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    expect(FakeWebSocket.instances).toHaveLength(0);
    expect(getHubRelaySocket()).toBeNull();
    expect(statuses).toEqual([]);
    const named = warnSpy.mock.calls.filter(
      ([first]) => typeof first === 'string' && first.includes('hub.example.com'),
    );
    expect(named).toHaveLength(1);
  });
});

describe('closeHubRelayConnection — the host sees the terminal close (phlix-ui-shell-017)', () => {
  it('fires onStatusChange("closed") on an explicit close', () => {
    const statuses: string[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    socket().connect();
    expect(statuses).toEqual(['connecting', 'open']);
    closeHubRelayConnection();
    expect(statuses.at(-1)).toBe('closed');
    expect(getHubRelaySocket()).toBeNull();
  });
});

describe('hub relay — a throwing reconnect leg demotes to closed (phlix-ui-shell-001)', () => {
  it('swallows a tokenProvider throw inside the timer, ends at closed, and stops the ladder', () => {
    vi.useFakeTimers();
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const statuses: string[] = [];
    let fail = false;
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => {
        if (fail) {
          throw new Error('token store exploded');
        }
        return 'tok-1';
      },
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    socket().onclose?.(); // arms the 1000ms ladder, status 'reconnecting'
    fail = true; // the provider now explodes — the reconnect leg must not take the app with it
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
    expect(statuses.at(-1)).toBe('closed');
    expect(getHubRelaySocket()).toBeNull();
    // Demotion STOPS the ladder: no zombie re-arming behind the host's back.
    vi.advanceTimersByTime(60_000);
    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(warnSpy).toHaveBeenCalled();
  });
});

describe('hub relay — re-open restarts the session (phlix-ui-shell-001)', () => {
  it('mid-ladder re-open resets the attempt budget and re-dials on the new token', () => {
    vi.useFakeTimers();
    const statuses: string[] = [];
    let token = 'tok-1';
    const open = () =>
      openHubRelayConnection({
        serverId: SERVER_ID,
        tokenProvider: () => token,
        onPendingCommand: () => {},
        onStatusChange: (s) => statuses.push(s),
      });
    open(); // #1
    socket().onclose?.();
    vi.advanceTimersByTime(1000); // #2 (budget now consumed 2)
    socket().onclose?.();
    vi.advanceTimersByTime(2000); // #3 (3 consumed)
    socket().onclose?.(); // ladder armed at 8000ms, hubWs null
    expect(FakeWebSocket.instances).toHaveLength(3);
    token = 'tok-9'; // a 401 refresh just minted a fresh token
    open(); // falls through to a fresh connect — with the fix, budget RESET
    expect(FakeWebSocket.instances).toHaveLength(4);
    expect(socket().protocols).toEqual(['bearer', 'tok-9']);
    expect(statuses.at(-1)).toBe('connecting'); // fresh session, not mid-ladder 'reconnecting'
    socket().onclose?.();
    vi.advanceTimersByTime(1000); // FRESH budget → next dial at 1000ms, not 8000ms
    expect(FakeWebSocket.instances).toHaveLength(5);
  });

  it('post-ladder re-open: after the capped ladder gives up, a fresh token starts a new session', () => {
    vi.useFakeTimers();
    const statuses: string[] = [];
    let token = 'tok-1';
    const open = () =>
      openHubRelayConnection({
        serverId: SERVER_ID,
        tokenProvider: () => token,
        onPendingCommand: () => {},
        onStatusChange: (s) => statuses.push(s),
      });
    open();
    for (let attempt = 1; attempt <= 5; attempt++) {
      socket().onclose?.();
      vi.advanceTimersByTime(1000 * 2 ** (attempt - 1));
    }
    socket().onclose?.();
    vi.advanceTimersByTime(64_000);
    expect(FakeWebSocket.instances).toHaveLength(6); // 1 initial + 5 reconnects, then give-up
    expect(statuses.at(-1)).toBe('closed');
    token = 'tok-fresh'; // the refresh ladder eventually lands a new session
    open(); // law: this re-arms a GENUINE new session, not a silent no-op
    expect(FakeWebSocket.instances).toHaveLength(7);
    expect(socket().protocols).toEqual(['bearer', 'tok-fresh']);
    expect(statuses.at(-1)).toBe('connecting');
  });
});

// ── S-ui-once-44 (phlix-ui-once-010): custody-starve loud arm ─────────────────
//
// Under cookie custody the relay's bearer carrier can never exist (the host
// wires `tokenProvider` to an access token the store refuses to hold), so the
// :8804 socket starved forever with ZERO diagnostics. Pins: the starve fails
// LOUD exactly once per condition — re-invokes and ladder re-checks never
// repeat the voice — the transition listener carries visible state, and the
// quiet-null law for bearer hosts (a signed-out window) is preserved.

describe('custody-starve loud arm (S-ui-once-44 / phlix-ui-once-010)', () => {
  let errSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    setDefaultTokenStore(new CookieTokenStore());
  });

  afterEach(() => {
    closeHubRelayConnection();
    setHubRelayCustodyStarveListener(null);
    setDefaultTokenStore(null);
  });

  function openStarved(statuses: string[]): void {
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => null,
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
  }

  it('announces once per condition and stays closed (no dial, no ladder)', () => {
    const statuses: string[] = [];
    openStarved(statuses);
    expect(errSpy).toHaveBeenCalledTimes(1);
    expect(String(errSpy.mock.calls[0][0])).toContain('unavailable under cookie custody');
    expect(FakeWebSocket.instances).toHaveLength(0);
    expect(statuses).toEqual(['closed']);
    expect(isHubRelayCustodyStarved()).toBe(true);
  });

  it('fresh caller re-invokes while the condition persists do NOT repeat the voice', () => {
    const statuses: string[] = [];
    openStarved(statuses);
    openStarved(statuses);
    openStarved(statuses);
    expect(errSpy).toHaveBeenCalledTimes(1);
    expect(statuses).toEqual(['closed', 'closed', 'closed']);
  });

  it('the transition listener sees exactly [true] while starved, and [true,false] on close', () => {
    const seen: boolean[] = [];
    setHubRelayCustodyStarveListener((starved) => seen.push(starved));
    const statuses: string[] = [];
    openStarved(statuses);
    openStarved(statuses);
    expect(seen).toEqual([true]);
    closeHubRelayConnection();
    expect(seen).toEqual([true, false]);
    expect(isHubRelayCustodyStarved()).toBe(false);
  });

  it('a later real token dissolves the announcement and the dial proceeds', () => {
    const seen: boolean[] = [];
    setHubRelayCustodyStarveListener((starved) => seen.push(starved));
    let token: string | null = null;
    const open = () =>
      openHubRelayConnection({
        serverId: SERVER_ID,
        tokenProvider: () => token,
        onPendingCommand: () => {},
      });
    open();
    expect(errSpy).toHaveBeenCalledTimes(1);
    token = 'tok-late';
    open();
    expect(seen).toEqual([true, false]);
    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(socket().protocols).toEqual(['bearer', 'tok-late']);
  });

  it('bearer custody keeps the quiet-close law: null token is normal, voice-free', () => {
    setDefaultTokenStore(new LocalStorageTokenStore());
    const statuses: string[] = [];
    openStarved(statuses);
    expect(errSpy).not.toHaveBeenCalled();
    expect(FakeWebSocket.instances).toHaveLength(0);
    expect(statuses).toEqual(['closed']);
    expect(isHubRelayCustodyStarved()).toBe(false);
  });
});

// S-ui-shell-39 (phlix-ui-shell-036) — the module-global reset seam for the
// relay: socket, captured host config, ladder counter, and the starve announcer
// all leak across app scopes unless drained. The seam is SILENT by contract (no
// host notification, no listener broadcast — the next scope has no claim on the
// previous host's callbacks), yet must leave the module as import-fresh: a new
// episode re-announces, a new open re-dials, an armed timer never fires into the
// next scope.
describe('S-ui-shell-39 __resetForTesting seam (hubRelay)', () => {
  let errSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    __resetForTesting();
    setHubRelayCustodyStarveListener(null);
    setDefaultTokenStore(null);
  });

  function openStarved(): void {
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => null,
      onPendingCommand: () => {},
    });
  }

  it('starve episode drains SILENTLY; the outgoing host never hears the next scope', () => {
    setDefaultTokenStore(new CookieTokenStore());
    const seenA: boolean[] = [];
    setHubRelayCustodyStarveListener((starved) => seenA.push(starved));
    openStarved();
    expect(errSpy).toHaveBeenCalledTimes(1);
    expect(isHubRelayCustodyStarved()).toBe(true);
    expect(seenA).toEqual([true]);

    __resetForTesting();
    // No false broadcast into the outgoing host — the documented difference
    // from production close() (which lands [true,false]).
    expect(isHubRelayCustodyStarved()).toBe(false);
    expect(seenA).toEqual([true]);

    // Scope B hits the starved condition WITHOUT having installed its own
    // listener yet: the seam must already have dropped A's, so a stale host
    // callback can never receive a subsequent scope's announcement.
    openStarved();
    expect(errSpy).toHaveBeenCalledTimes(2); // latch re-armed: fresh voice
    expect(isHubRelayCustodyStarved()).toBe(true);
    expect(seenA).toEqual([true]);

    // And a fresh scope CAN still wire its own listener for its own episodes.
    __resetForTesting();
    const seenC: boolean[] = [];
    setHubRelayCustodyStarveListener((starved) => seenC.push(starved));
    openStarved();
    expect(seenC).toEqual([true]);
    expect(errSpy).toHaveBeenCalledTimes(3);
    expect(seenA).toEqual([true]);
  });

  it('socket + host config drop without a status notify; handlers inert; module re-dials', () => {
    const statuses: string[] = [];
    const commands: PendingPlayMediaCommand[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-x',
      onPendingCommand: (c) => commands.push(c),
      onStatusChange: (s) => statuses.push(s),
    });
    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(getHubRelaySocket()).not.toBeNull();

    __resetForTesting();
    expect(getHubRelaySocket()).toBeNull();
    const dying = socket();
    expect(dying.closeCalls).toBe(1);
    // ALL FOUR handlers detached (close() drops only onclose — reset must not
    // let a late synthetic event write state that belongs to no scope).
    expect(dying.onopen).toBeNull();
    expect(dying.onclose).toBeNull();
    expect(dying.onmessage).toBeNull();
    expect(dying.onerror).toBeNull();
    // Silence contract: the reset does NOT fire the dropped host's
    // onStatusChange('closed') — statuses stay exactly what the open wrote.
    expect(statuses).toEqual(['connecting']);

    // The dead socket, poked, reaches nobody: late open/message are inert.
    dying.connect();
    dying.deliver(pendingCommand());
    expect(statuses).toEqual(['connecting']);
    expect(commands).toHaveLength(0);

    // Scope B boots the module cleanly (import-fresh reuse).
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-y',
      onPendingCommand: () => {},
    });
    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(socket().protocols).toEqual(['bearer', 'tok-y']);
    expect(getHubRelaySocket()).toBe(socket());
  });

  it('an armed reconnect ladder is cancelled — no dial fires into the next scope', () => {
    vi.useFakeTimers();
    const statuses: string[] = [];
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok',
      onPendingCommand: () => {},
      onStatusChange: (s) => statuses.push(s),
    });
    socket().onclose?.();
    expect(statuses).toContain('reconnecting');
    const dialed = FakeWebSocket.instances.length;
    expect(dialed).toBe(1);

    __resetForTesting();
    vi.advanceTimersByTime(60_000);
    expect(FakeWebSocket.instances).toHaveLength(1); // the ladder never fired
    expect(getHubRelaySocket()).toBeNull();
  });
});

// ── S-shell-013 (finding ui-shell-013): rate-limited drop diagnostics ────────
//
// The two silent drops at the message boundary — a JSON.parse failure and an
// onPendingCommand throw — now warn, but ONCE PER CLASS PER 5s WINDOW and with
// METADATA ONLY: frame bodies and delivered commands carry user content (the
// "Alexa, play X" title), and a consumer's Error.message routinely interpolates
// it, so every pin here canaries the payload and asserts the console never
// speaks it. The drop behavior itself (ignore, stay open, keep delivering) is
// unchanged — the voice rides alongside the silence-law shape.

describe('hub relay — rate-limited metadata-only drop diagnostics (S-shell-013)', () => {
  const CANARY_TITLE = 'SecretCanaryTitle42';
  const CANARY_MEDIA = 'media-canary-77';

  let warnSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    // Drain the module-global diagnostic windows so each test starts with a
    // fresh voice regardless of what earlier tests warned at (production
    // close() deliberately does not reset them — only the seam does).
    __resetForTesting();
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    __resetForTesting();
    vi.useRealTimers();
  });

  /** Everything the console.warn channel received, as one haystack. */
  function spoken(): string {
    return warnSpy.mock.calls.map((call: unknown[]) => JSON.stringify(call)).join('\n');
  }

  function throwingConsumer(): (c: PendingPlayMediaCommand) => void {
    return (c) => {
      throw new Error(`consumer choked on ${c.title}`);
    };
  }

  function openRelay(onPendingCommand: (c: PendingPlayMediaCommand) => void = () => {}): void {
    openHubRelayConnection({
      serverId: SERVER_ID,
      tokenProvider: () => 'tok-1',
      onPendingCommand,
    });
  }

  /** Hub WIRE shape (snake_case, what PendingCommandDispatcher emits) — the
   *  real parse boundary runs on this, not on the typed camelCase command. */
  function wire(over: Record<string, unknown> = {}): Record<string, unknown> {
    return {
      type: 'pending_command',
      command: 'play_media',
      server_id: SERVER_ID,
      media_id: 'media-9',
      title: CANARY_TITLE,
      issued_at: 1_700_000_000,
      source: 'alexa',
      ...over,
    };
  }

  it('a malformed frame warns once with typeof/length only — never the payload', () => {
    // Unterminated JSON carrying user content: the parse must fail, and the
    // warn may only say HOW BIG the body was, not what was in it.
    const raw = `{"type":"pending_command","title":"${CANARY_TITLE}","media_id":"${CANARY_MEDIA}"`;
    openRelay();
    socket().deliverRaw(raw);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    const [message, meta] = warnSpy.mock.calls[0];
    expect(String(message)).toContain('hubRelay');
    expect(String(message)).toContain('JSON.parse');
    expect(meta).toEqual({ data: { typeof: 'string', length: raw.length } });
    expect(spoken()).not.toContain(CANARY_TITLE);
    expect(spoken()).not.toContain(CANARY_MEDIA);
  });

  it('a throwing consumer warns with the error name and command shape — never the command content', () => {
    openRelay(throwingConsumer());
    socket().deliver({
      type: 'pending_command',
      command: 'play_media',
      server_id: SERVER_ID,
      media_id: CANARY_MEDIA,
      title: CANARY_TITLE,
      issued_at: 1_700_000_000,
      source: 'alexa',
    });
    expect(warnSpy).toHaveBeenCalledTimes(1);
    const [message, meta] = warnSpy.mock.calls[0];
    expect(String(message)).toContain('onPendingCommand consumer threw');
    // The name ships; the message (`consumer choked on <title>`) is exactly
    // the payload-leaking surface the metadata-only law excludes.
    expect(meta).toEqual({
      error: { name: 'Error' },
      command: { typeof: 'object', keys: 7 },
    });
    expect(spoken()).not.toContain(CANARY_TITLE);
    expect(spoken()).not.toContain(CANARY_MEDIA);
    expect(spoken()).not.toContain('consumer choked');
  });

  it('rate-limits each class to one voice per window, classes independent, voice returns after it', () => {
    openRelay(throwingConsumer());
    // A flood inside one 5s window: two drops per class, one warn per class.
    socket().deliverRaw('{garbage');
    socket().deliverRaw('{garbage2');
    socket().deliver(wire());
    socket().deliver(wire({ media_id: 'm2' }));
    expect(warnSpy).toHaveBeenCalledTimes(2);
    const messages: string[] = warnSpy.mock.calls.map((call: unknown[]) => String(call[0]));
    expect(messages.filter((m) => m.includes('JSON.parse'))).toHaveLength(1);
    expect(messages.filter((m) => m.includes('consumer threw'))).toHaveLength(1);
    // Past the window both classes get a fresh voice — the flood is loud once,
    // not muted forever.
    vi.advanceTimersByTime(5_001);
    socket().deliverRaw('{garbage3');
    socket().deliver(wire({ media_id: 'm3' }));
    expect(warnSpy).toHaveBeenCalledTimes(4);
  });

  it('the drop behavior itself is unchanged: socket stays open, delivery continues', () => {
    const received: PendingPlayMediaCommand[] = [];
    openRelay((c) => {
      received.push(c);
      if (c.mediaId === 'poison') {
        throw new Error('boom');
      }
    });
    socket().deliverRaw('{garbage'); // malformed — dropped, warned
    socket().deliver(wire({ media_id: 'poison' })); // consumer throws — swallowed, warned
    socket().deliver(wire({ media_id: 'good' })); // still delivered
    expect(received.map((c) => c.mediaId)).toEqual(['poison', 'good']);
    expect(getHubRelaySocket()).not.toBeNull(); // no teardown on either drop
  });

  it('documented silence stays voiceless: other vocabulary and boundary-rejected frames never warn', () => {
    openRelay();
    socket().deliver({ type: 'group_join', group_id: 'g1', member_id: 'm1' });
    socket().deliver({ type: 'room_state', room: 'r1' });
    // A pending_command the parse boundary rejects (unknown command) is the
    // documented drop-to-null contract, not a frame-level failure.
    socket().deliver({
      type: 'pending_command',
      command: 'queue_next',
      server_id: SERVER_ID,
      media_id: 'm',
      title: 't',
    });
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('__resetForTesting re-arms the voice; a new scope warns again', () => {
    openRelay();
    socket().deliverRaw('{garbage');
    expect(warnSpy).toHaveBeenCalledTimes(1);
    // Same instant, no reset: the window holds the voice.
    socket().deliverRaw('{garbage again');
    expect(warnSpy).toHaveBeenCalledTimes(1);
    __resetForTesting();
    openRelay();
    socket().deliverRaw('{garbage');
    expect(warnSpy).toHaveBeenCalledTimes(2);
  });
});
