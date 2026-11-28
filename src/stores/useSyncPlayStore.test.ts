/**
 * SyncPlay store drift detection tests.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useSyncPlayStore, SYNC_DRIFT_THRESHOLD_SECONDS } from './useSyncPlayStore';
import type { SyncPlaySession, SyncPlayPlaybackCommand } from '../types/syncplay';

// ── helpers ───────────────────────────────────────────────────────────────────

/** Build a full session anchored at position and rate. */
function makeSession(position = 100, rate = 1, state: SyncPlaySession['state'] = 'playing'): SyncPlaySession {
  return {
    id: 'sess-1',
    roomId: 'room-1',
    createdBy: 'user-1',
    createdAt: new Date().toISOString(),
    state,
    currentMediaId: null,
    playbackPosition: position,
    playbackRate: rate,
    serverTime: Date.now(),
    lastSync: new Date().toISOString(),
    activeUsers: [],
    roles: {},
  };
}

// ── setup ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ── drift computation ─────────────────────────────────────────────────────────

describe('useSyncPlayStore drift detection', () => {
  it('returns 0 drift when session is absent', () => {
    const store = useSyncPlayStore();
    expect(store.driftAmount).toBe(0);
  });

  it('returns 0 drift when session is paused', () => {
    const store = useSyncPlayStore();
    store.currentSession = makeSession(100, 1, 'paused');
    store.updateLocalPosition(50);
    expect(store.driftAmount).toBe(0);
  });

  it('returns 0 drift when session is waiting', () => {
    const store = useSyncPlayStore();
    store.currentSession = makeSession(100, 1, 'waiting');
    store.updateLocalPosition(50);
    expect(store.driftAmount).toBe(0);
  });
});

// ── syncStatus ────────────────────────────────────────────────────────────────

describe('useSyncPlayStore syncStatus', () => {
  it('returns outOfSync when session is null', () => {
    const store = useSyncPlayStore();
    expect(store.syncStatus).toBe('outOfSync');
  });

  it('returns re-syncing when session state is waiting', () => {
    const store = useSyncPlayStore();
    store.currentSession = makeSession(100, 1, 'waiting');
    expect(store.syncStatus).toBe('re-syncing');
  });
});

// ── real drift math (deterministic clock) ───────────────────────────────────────
//
// These exercise the ACTUAL extrapolation:
//   drift = localPlaybackPosition − (playbackPosition + elapsedSec × playbackRate)
// with a stubbed clock so `elapsedSec` is exact. The store anchors its capture
// timestamp (`_lastDriftCaptureMs`, private) via onRemoteStateUpdate('seek'|'sync'),
// so we anchor at a known instant, advance the clock, then feed a local position.
// A hardwired `driftAmount === 0` would fail every one of these.

describe('useSyncPlayStore drift math (deterministic clock)', () => {
  let nowMs = 0;

  beforeEach(() => {
    nowMs = 1_700_000_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => nowMs);
  });

  /** Anchor a PLAYING session at `pos`/`rate` with the capture timestamp = current clock. */
  function anchorPlaying(store: ReturnType<typeof useSyncPlayStore>, pos: number, rate: number): void {
    store.currentSession = makeSession(pos, rate, 'playing');
    // 'seek' stamps _lastDriftCaptureMs = Date.now() (== nowMs) and pins playbackPosition.
    const cmd: SyncPlayPlaybackCommand = { type: 'seek', position: pos, issuedBy: 'u1', issuedAt: '2026-07-12T00:00:00Z' };
    store.onRemoteStateUpdate(cmd);
  }

  it('computes a POSITIVE drift when local runs AHEAD of the extrapolated server position', () => {
    const store = useSyncPlayStore();
    anchorPlaying(store, 100, 1); // server anchored at 100s, rate 1×
    nowMs += 10_000; // 10s of wall-clock elapse → expected server position = 110
    store.updateLocalPosition(113); // local is at 113 → +3s ahead
    // If drift were stubbed to 0 this would read 0, not 3.
    expect(store.driftAmount).toBeCloseTo(3, 6);
    expect(store.syncStatus).toBe('outOfSync'); // |3| > 2
  });

  it('computes a NEGATIVE drift when local lags BEHIND the extrapolated server position', () => {
    const store = useSyncPlayStore();
    anchorPlaying(store, 100, 1);
    nowMs += 10_000; // expected = 110
    store.updateLocalPosition(107); // local at 107 → -3s behind
    expect(store.driftAmount).toBeCloseTo(-3, 6);
    expect(store.syncStatus).toBe('outOfSync'); // |−3| > 2
  });

  it('honours playbackRate in the extrapolation (rate ≠ 1)', () => {
    const store = useSyncPlayStore();
    anchorPlaying(store, 100, 1.5); // 1.5× speed
    nowMs += 10_000; // expected = 100 + 10 × 1.5 = 115
    store.updateLocalPosition(115); // dead-on for a 1.5× stream
    expect(store.driftAmount).toBeCloseTo(0, 6);
    expect(store.syncStatus).toBe('synced');
    store.updateLocalPosition(120); // now +5 ahead at 1.5×
    expect(store.driftAmount).toBeCloseTo(5, 6);
    expect(store.syncStatus).toBe('outOfSync');
  });

  it('reports SYNCED while |drift| stays within the threshold', () => {
    const store = useSyncPlayStore();
    anchorPlaying(store, 100, 1);
    nowMs += 10_000; // expected = 110
    store.updateLocalPosition(111.5); // +1.5s, inside the 2s window
    expect(store.driftAmount).toBeCloseTo(1.5, 6);
    expect(store.syncStatus).toBe('synced');
  });

  it('is boundary-exact: just over 2s → outOfSync, just under and exactly 2s → synced', () => {
    const store = useSyncPlayStore();
    anchorPlaying(store, 100, 1);
    nowMs += 10_000; // expected = 110

    store.updateLocalPosition(112.001); // drift ≈ 2.001 (> threshold)
    expect(store.driftAmount).toBeCloseTo(2.001, 6);
    expect(store.syncStatus).toBe('outOfSync');

    store.updateLocalPosition(111.999); // drift ≈ 1.999 (< threshold)
    expect(store.driftAmount).toBeCloseTo(1.999, 6);
    expect(store.syncStatus).toBe('synced');

    store.updateLocalPosition(112); // drift == 2 exactly — NOT strictly greater than 2
    expect(store.driftAmount).toBeCloseTo(2, 6);
    expect(store.syncStatus).toBe('synced');
  });
});

// ── threshold constant ────────────────────────────────────────────────────────

describe('SYNC_DRIFT_THRESHOLD_SECONDS', () => {
  it('is exported and equals 2', () => {
    expect(SYNC_DRIFT_THRESHOLD_SECONDS).toBe(2);
  });
});

// ── phlix-ui-player-015 — the store error rails are localized ─────────────────
//
// The old rails wrote `e.message` (server debug text, English wire strings)
// straight into `store.error`, which pages render verbatim to members. The
// inverted rails (S-ui-player-14) keep the member-facing string localized and
// route raw detail to console.error only. These pins drive the REAL client
// through the route-manifest fake server (S276 law: no vi.mock of the API).

import { makeSyncPlayServer, type FakeSyncPlayServer } from '../api/test/syncplayServer';
import type { SyncPlayRoom } from '../types/syncplay';

const RAIL_BASE = 'https://media.example.com';

// Stable delegating fetch: `ApiClient` binds globalThis.fetch at CONSTRUCTION
// and the SyncPlayApi memo survives files, exactly like the actions suite.
let railServer: FakeSyncPlayServer | null = null;
globalThis.fetch = ((url: string, init?: RequestInit): Promise<Response> => {
  if (!railServer) return Promise.reject(new Error('no fake SyncPlay server installed'));
  return railServer.fetch(url, init);
}) as unknown as typeof fetch;

describe('useSyncPlayStore — localized error rails [phlix-ui-player-015]', () => {
  let noise: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    noise = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  const rawSeen = (): string => noise.mock.calls.flat().map(String).join(' ');

  const failFetch = (response: () => Promise<Response> | Promise<never>) =>
    ({ requests: [], fetch: response } as unknown as FakeSyncPlayServer);

  it('a failed create records the localized copy, raw text console-only', async () => {
    railServer = makeSyncPlayServer(RAIL_BASE, { omit: ['POST /api/v1/syncplay/groups'] });
    const store = useSyncPlayStore();
    await expect(store.createAndJoinRoom(RAIL_BASE, { name: 'x' })).rejects.toThrow();
    expect(store.error).toBe('Couldn’t create the room.');
    expect(store.error).not.toContain('Not found');
    expect(rawSeen()).toContain('Not found'); // e instanceof Error arm
  });

  it('a failed join records the localized copy', async () => {
    railServer = makeSyncPlayServer(RAIL_BASE, { omit: ['POST /api/v1/syncplay/groups/{id}/join'] });
    const store = useSyncPlayStore();
    await expect(store.joinRoom(RAIL_BASE, 'sp_abc123')).rejects.toThrow();
    expect(store.error).toBe('Couldn’t join the room.');
    expect(rawSeen()).toContain('Not found');
  });

  it('a failed leave records the localized copy and still resolves', async () => {
    railServer = makeSyncPlayServer(RAIL_BASE, { omit: ['POST /api/v1/syncplay/groups/{id}/leave'] });
    const store = useSyncPlayStore();
    store.currentRoom = { id: 'sp_abc123', name: 'Movie Night', isPublic: true, memberCount: 2 };
    await expect(store.leaveRoom(RAIL_BASE)).resolves.toBeUndefined();
    expect(store.error).toBe('Couldn’t leave the room.');
  });

  it('a plain Error rejection keeps its text OFF the member rail', async () => {
    railServer = failFetch(() => Promise.reject(new Error('RAIL-RAW-DETAIL')));
    const store = useSyncPlayStore();
    await expect(store.joinRoom(RAIL_BASE, 'sp_abc123')).rejects.toThrow();
    expect(store.error).toBe('Couldn’t join the room.');
    expect(rawSeen()).toContain('RAIL-RAW-DETAIL');
  });

  it('a non-Error rejection is localized and console-silent', async () => {
    railServer = failFetch(() => Promise.reject('a bare string, not an Error'));
    const store = useSyncPlayStore();
    await expect(store.joinRoom(RAIL_BASE, 'sp_abc123')).rejects.toBeTruthy();
    expect(store.error).toBe('Couldn’t join the room.');
    expect(noise).not.toHaveBeenCalled();
  });

  it('a registered wire code localizes through the catalog, debug text console-only', async () => {
    railServer = failFetch(() =>
      Promise.resolve(
        new Response(JSON.stringify({ error: 'GROUP FULL DEBUG', code: 'syncplay.group_full' }), {
          status: 409,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );
    const store = useSyncPlayStore();
    await expect(store.joinRoom(RAIL_BASE, 'sp_abc123')).rejects.toThrow();
    expect(store.error).toBe('That watch group is full.');
    expect(noise).not.toHaveBeenCalled(); // catalog arm never cries to console
  });

  it('refreshState records the NEW localized key, not the raw 404 text', async () => {
    railServer = makeSyncPlayServer(RAIL_BASE, { omit: ['GET /api/v1/syncplay/groups/{id}'] });
    const store = useSyncPlayStore();
    store.currentSession = makeSession();
    await expect(store.refreshState(RAIL_BASE)).rejects.toThrow();
    expect(store.error).toBe('Couldn’t refresh the room state.');
    expect(rawSeen()).toContain('Not found');
  });

  it('refreshMembers records the NEW localized key, not the raw 404 text', async () => {
    railServer = makeSyncPlayServer(RAIL_BASE, { omit: ['GET /api/v1/syncplay/groups/{id}'] });
    const store = useSyncPlayStore();
    const room: SyncPlayRoom = { id: 'sp_abc123', name: 'Movie Night', isPublic: true, memberCount: 2 };
    store.currentRoom = room;
    await expect(store.refreshMembers(RAIL_BASE)).rejects.toThrow();
    expect(store.error).toBe('Couldn’t refresh the member list.');
    expect(rawSeen()).toContain('Not found');
  });
});

// ── S-ui-player-15 — offset-corrected extrapolation ──────────────────────────
//
// phlix-ui-player-016: the anchor stamp and the drift read must live in the
// SAME clock frame. These drive the observation path directly on the stubbed
// clock: a position-carrying frame with `serverTimeMs` records
// (server − local) as the session offset, anchors in that corrected frame,
// and every later read extrapolates elapsed SERVER time — so a local clock
// that disagrees with the server no longer translates its disagreement into
// a punitive drift number. The continuity assertion below is the leg-(b)
// conviction: stamps corrected while the read stays raw misreads by the
// whole offset.

describe('useSyncPlayStore — offset-corrected drift clock [phlix-ui-player-016]', () => {
  let nowMs = 0;

  beforeEach(() => {
    nowMs = 1_700_000_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => nowMs);
  });

  it('a sync-return observation records the offset and anchors in the server frame', () => {
    const store = useSyncPlayStore();
    store.currentSession = makeSession(600, 1, 'playing');

    // The server clock reads 8 s ahead of local at receipt.
    store.onRemoteStateUpdate({ type: 'seek', position: 608, serverTimeMs: nowMs + 8_000 });
    expect(store.serverClockOffsetMs).toBe(8_000);

    // 3 s of LOCAL clock = 3 s of corrected SERVER clock (both tick raw);
    // the anchor itself landed at local+8000, so expected = 608 + 3 exactly.
    nowMs += 3_000;
    store.updateLocalPosition(611);
    expect(store.driftAmount).toBeCloseTo(0, 6);
    expect(store.syncStatus).toBe('synced');

    // Leg-(b) continuity pin: a second observation, three local seconds on.
    // The frame arrives at local+3000 carrying server time local+3000+8000 —
    // candidate 8000, within jitter of current 8000 → offset stays EXACTLY
    // 8000 (no drift of the drift). Anchor moves to the corrected instant;
    // expected = 614 + elapsed; local tracking reads 0, raw-read misby −8.
    nowMs += 3_000;
    store.onRemoteStateUpdate({ type: 'seek', position: 614, serverTimeMs: nowMs + 8_000 });
    expect(store.serverClockOffsetMs).toBe(8_000);
    store.updateLocalPosition(614);
    expect(store.driftAmount).toBeCloseTo(0, 6);
  });

  it('frames with NO observation leave the offset null — legacy frame, byte-equal drift math', () => {
    const store = useSyncPlayStore();
    store.currentSession = makeSession(100, 1, 'playing');

    store.onRemoteStateUpdate({ type: 'seek', position: 105, issuedBy: 'u1', issuedAt: 'x' } as SyncPlayPlaybackCommand);
    expect(store.serverClockOffsetMs).toBeNull();

    nowMs += 10_000;
    store.updateLocalPosition(115);
    expect(store.driftAmount).toBeCloseTo(0, 6);
  });
});
