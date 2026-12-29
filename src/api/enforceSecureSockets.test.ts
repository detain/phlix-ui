/**
 * S-once-043 (finding ui-once-068) — the `enforceSecureSockets` plaintext-dial
 * guard, proved at BOTH modes at every site it touches.
 *
 * The acceptance law the seat states: when ON, an http-page `ws://` dial throws
 * an actionable error naming the TLS path; when OFF (the default), the LAN
 * `ws://` dial ships byte-identically to legacy. These pins hold both halves
 * at the two surfaces that dial a socket (`:8097` SyncPlay direct,
 * `src/api/syncplay.ts`; `:8804` hub relay, `src/api/hubRelay.ts` — the relay
 * IMPORTS the shared guard, so one check, and these tests prove it fires there
 * too), plus the read/bind mechanics (dial-time mirror read, host-seed-wins
 * precedence, fail-soft non-`true` grammar) and the parked-ladder path (a
 * refused rung never throws unhandled out of a bare timer callback).
 *
 * Only the socket is faked (jsdom would otherwise dial :8097/:8804 for real);
 * the guard, the URL builders and the reconnect ladder all run for real.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  openSyncPlayConnection,
  closeSyncPlayConnection,
  retrySyncPlayConnection,
  isSyncPlayReconnectExhausted,
  setSyncPlayLogger,
  assertSecureSocketUrl,
  readEnforceSecureSockets,
  InsecureSocketError,
} from './syncplay';
import {
  openHubRelayConnection,
  closeHubRelayConnection,
  __resetForTesting as resetHubRelay,
} from './hubRelay';
import { createPhlixApp } from '../app/createPhlixApp';

const ROOM = 'sp_guard_1';
const SERVER_ID = 'srv-guard';

// ── the fake socket (records; never connects) ─────────────────────────────────

class RecordingWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static instances: RecordingWebSocket[] = [];

  readyState = RecordingWebSocket.OPEN;
  onopen: (() => void) | null = null;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onclose: ((e?: { target?: unknown }) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;

  constructor(
    readonly url: string,
    readonly protocols?: string | string[],
  ) {
    RecordingWebSocket.instances.push(this);
  }

  send(): void {}
  close(): void {
    this.readyState = RecordingWebSocket.CLOSED;
  }
}

function socket(): RecordingWebSocket {
  const s = RecordingWebSocket.instances.at(-1);
  if (!s) throw new Error('no socket was constructed');
  return s;
}

/** Write ONE member of the live `window.__PHLIX__` mirror, preserving others. */
function seed(member: Record<string, unknown>): void {
  (window as { __PHLIX__?: Record<string, unknown> }).__PHLIX__ = {
    ...((window as { __PHLIX__?: Record<string, unknown> }).__PHLIX__ ?? {}),
    ...member,
  };
}

/** Replace window.location.protocol/hostname for one body (repo stub idiom). */
function withLocation<T>(protocol: string, fn: () => T): T {
  const original = Object.getOwnPropertyDescriptor(window, 'location');
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { protocol, hostname: 'app.example.com' },
  });
  try {
    return fn();
  } finally {
    if (original) Object.defineProperty(window, 'location', original);
  }
}

const relayConfig = () => ({
  serverId: SERVER_ID,
  tokenProvider: () => 'relay.jwt.token',
  onPendingCommand: () => {},
});

/** Logger-shaped recorder (R12-07 idiom, syncplay.ws.test.ts): `vi.fn` with the arm type. */
const makeRecorder = () => vi.fn((..._args: unknown[]) => {});
type Recorder = ReturnType<typeof makeRecorder>;
let errorSpy: Recorder;

beforeEach(() => {
  RecordingWebSocket.instances = [];
  globalThis.WebSocket = RecordingWebSocket as unknown as typeof WebSocket;
  delete (window as { __PHLIX__?: unknown }).__PHLIX__;
  localStorage.clear();
  errorSpy = makeRecorder();
  setSyncPlayLogger({ log: makeRecorder(), warn: makeRecorder(), error: errorSpy });
});

afterEach(() => {
  closeSyncPlayConnection();
  closeHubRelayConnection();
  resetHubRelay();
  setSyncPlayLogger(null);
  delete (window as { __PHLIX__?: unknown }).__PHLIX__;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

// ── the shared check itself ───────────────────────────────────────────────────

describe('assertSecureSocketUrl — the guard primitive', () => {
  it('ON + ws:// ⇒ throws the typed InsecureSocketError naming the URL', () => {
    seed({ enforceSecureSockets: true });
    expect(() => assertSecureSocketUrl('ws://host:8097?room=x', 'SyncPlay :8097 dial')).toThrow(
      InsecureSocketError,
    );
    try {
      assertSecureSocketUrl('ws://host:8097?room=x', 'SyncPlay :8097 dial');
    } catch (e) {
      const err = e as InsecureSocketError;
      expect(err.name).toBe('InsecureSocketError');
      expect(err.message).toContain('ws://host:8097?room=x');
      // Actionable: names BOTH TLS paths (https page, or the wss wsUrl seam).
      expect(err.message).toMatch(/https:/);
      expect(err.message).toMatch(/wss:\/\//);
      expect(err.message).toContain('enforceSecureSockets');
    }
  });

  it('the scheme match is case-insensitive (a WS:// seed cannot slip past)', () => {
    seed({ enforceSecureSockets: true });
    expect(() => assertSecureSocketUrl('WS://host:8097', 'test')).toThrow(InsecureSocketError);
  });

  it('ON + wss:// ⇒ inert (the escalation and a wss hint both pass)', () => {
    seed({ enforceSecureSockets: true });
    expect(() => assertSecureSocketUrl('wss://host:8097', 'test')).not.toThrow();
  });

  it('OFF (default) + ws:// ⇒ inert — the LAN dial ships unchanged', () => {
    expect(() => assertSecureSocketUrl('ws://host:8097?room=x', 'test')).not.toThrow();
  });
});

describe('readEnforceSecureSockets — the fail-soft grammar', () => {
  it('only a literal true arms; anything else is OFF', () => {
    for (const off of ['true', 1, {}, [], null, undefined, 'yes']) {
      seed({ enforceSecureSockets: off });
      expect(readEnforceSecureSockets()).toBe(false);
    }
    seed({ enforceSecureSockets: true });
    expect(readEnforceSecureSockets()).toBe(true);
  });

  it('a windowless host (SSR) reads OFF, never throws', () => {
    vi.stubGlobal('window', undefined);
    try {
      expect(readEnforceSecureSockets()).toBe(false);
    } finally {
      // Restore INLINE (socketHint.test.ts precedent): the shared afterEach
      // dereferences `window` itself, and a leaked undefined would cascade.
      vi.unstubAllGlobals();
    }
  });
});

// ── the :8097 SyncPlay dial ───────────────────────────────────────────────────

describe('SyncPlay :8097 dial — both modes', () => {
  it('ON: an http-page ws:// dial throws and writes NO module state (no socket, no room)', () => {
    seed({ enforceSecureSockets: true });
    expect(() => openSyncPlayConnection(ROOM)).toThrow(InsecureSocketError);
    expect(RecordingWebSocket.instances).toHaveLength(0);
    expect(isSyncPlayReconnectExhausted()).toBe(false);
    // The room was never adopted: an OFF dial to the SAME room then connects.
    seed({ enforceSecureSockets: false });
    openSyncPlayConnection(ROOM);
    expect(socket().url).toBe(`ws://${window.location.hostname}:8097?room=${ROOM}`);
  });

  it('OFF (default, no seed at all): the legacy ws:// dial ships byte-identically', () => {
    openSyncPlayConnection(ROOM);
    expect(socket().url).toBe(`ws://${window.location.hostname}:8097?room=${ROOM}`);
  });

  it('ON + https page ⇒ the wss:// escalation dials freely (no refusal)', () => {
    seed({ enforceSecureSockets: true });
    withLocation('https:', () => {
      openSyncPlayConnection(ROOM);
    });
    expect(socket().url).toBe(`wss://app.example.com:8097?room=${ROOM}`);
  });

  it('ON + a wss:// wsUrl hint ⇒ the pinned TLS endpoint dials freely', () => {
    seed({ enforceSecureSockets: true, wsUrl: 'wss://sync.example.com:9097' });
    openSyncPlayConnection(ROOM);
    expect(socket().url).toBe(`wss://sync.example.com:9097?room=${ROOM}`);
  });

  it('ON + a ws:// wsUrl hint ⇒ the FINAL (hint) URL is what refuses', () => {
    seed({ enforceSecureSockets: true, wsUrl: 'ws://sync.example.com:8097' });
    expect(() => openSyncPlayConnection(ROOM)).toThrow(InsecureSocketError);
    expect(RecordingWebSocket.instances).toHaveLength(0);
  });

  it('dial-time re-read: a flip between two dials takes effect on the NEXT one', () => {
    seed({ enforceSecureSockets: false });
    openSyncPlayConnection(ROOM);
    closeSyncPlayConnection();
    seed({ enforceSecureSockets: true });
    expect(() => openSyncPlayConnection('sp_guard_2')).toThrow(InsecureSocketError);
  });
});

describe('SyncPlay :8097 ladder — a refused rung parks, never throws unhandled', () => {
  it('a reconnect rung that meets the guard mid-session parks the ladder and logs', () => {
    vi.useFakeTimers();
    // OFF: dial, then drop the socket so the ladder arms its first rung.
    seed({ enforceSecureSockets: false });
    openSyncPlayConnection(ROOM);
    socket().onclose?.();
    // Operator flips the guard ON while the rung is pending.
    seed({ enforceSecureSockets: true });
    // Advancing the timer fires the rung; the refusal is caught (no throw
    // escapes into the setTimeout callback — phlix-ui-shell-001's class).
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
    expect(isSyncPlayReconnectExhausted()).toBe(true);
    expect(errorSpy).toHaveBeenCalled();
  });

  it('a wake retry that meets the guard stays parked and reports false', () => {
    vi.useFakeTimers();
    // Walk the OFF ladder to exhaustion deterministically: five close/dial
    // rungs (1s, 2s, 4s, 8s, 16s), then a sixth close fires the give-up
    // branch — the parked state `retrySyncPlayConnection` requires.
    seed({ enforceSecureSockets: false });
    openSyncPlayConnection(ROOM);
    for (let i = 0; i < 5; i++) {
      socket().onclose?.();
      vi.advanceTimersByTime(1000 * 2 ** i);
    }
    socket().onclose?.();
    expect(isSyncPlayReconnectExhausted()).toBe(true);
    // Flip the guard ON while parked: the wake retry refuses, RE-PARKS, and
    // reports false instead of throwing out of the online/visibility listener.
    seed({ enforceSecureSockets: true });
    let result: boolean | undefined;
    expect(() => {
      result = retrySyncPlayConnection();
    }).not.toThrow();
    expect(result).toBe(false);
    expect(isSyncPlayReconnectExhausted()).toBe(true);
    expect(errorSpy).toHaveBeenCalled();
  });
});

// ── the :8804 hub relay dial ──────────────────────────────────────────────────

describe('hub relay :8804 dial — the imported guard fires too', () => {
  it('ON: an http-page ws:// relay dial throws and constructs no socket', () => {
    seed({ enforceSecureSockets: true });
    expect(() => openHubRelayConnection(relayConfig())).toThrow(InsecureSocketError);
    expect(RecordingWebSocket.instances).toHaveLength(0);
  });

  it('OFF: the legacy ws:// relay dial ships unchanged', () => {
    openHubRelayConnection(relayConfig());
    expect(socket().url).toBe(
      `ws://${window.location.hostname}:8804/syncplay/${SERVER_ID}`,
    );
  });

  it('ON + https page ⇒ the wss:// relay dials freely', () => {
    seed({ enforceSecureSockets: true });
    withLocation('https:', () => {
      openHubRelayConnection(relayConfig());
    });
    expect(socket().url).toBe(`wss://app.example.com:8804/syncplay/${SERVER_ID}`);
  });
});

// ── the config bind through createPhlixApp (host-seed-wins precedence) ────────

describe('createPhlixApp bind — enforceSecureSockets reaches the dial-time read', () => {
  it('(1) a config-only enforceSecureSockets mirrors onto window.__PHLIX__', () => {
    const app = createPhlixApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      enforceSecureSockets: true,
    });
    expect(readEnforceSecureSockets()).toBe(true);
    app.unmount?.();
  });

  it('(2) precedence: a host-seeded window.__PHLIX__ member WINS over the config', () => {
    seed({ enforceSecureSockets: false });
    const app = createPhlixApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      enforceSecureSockets: true,
    });
    // The operator's earlier injected `false` outranks the later config `true`.
    expect(readEnforceSecureSockets()).toBe(false);
    app.unmount?.();
  });
});
