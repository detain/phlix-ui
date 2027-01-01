/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { nextTick, effectScope } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';

// `state` must be a REAL reactive object: the composable's logout watcher is
// `watch(() => auth.isLoggedIn, …)`, and a plain-object getter tracks NO
// dependency — the watcher would never re-fire against the mock (it works
// against the real Pinia store). Reactive here keeps the mock honest.
const { post, resolveUrl, state } = await vi.hoisted(async () => {
  const { reactive } = await import('vue');
  return {
    post: vi.fn(),
    // S-player-037 — the beacon seam reuses `resolveUrl`, the ONE base-resolution
    // law on ApiClient. Identity is all the tests need: the composable only
    // feature-detects the method and feeds its answer to the same-origin gate.
    resolveUrl: vi.fn((endpoint: string) => endpoint),
    state: reactive({ loggedIn: true, user: null as { id: string } | null }),
  };
});
vi.mock('../stores/useAuthStore', () => ({
  useAuthStore: () => ({
    get isLoggedIn() {
      return state.loggedIn;
    },
    // The real store's `user` decides the resume bucket (S-player-026). Null by
    // default keeps every pre-existing test in the PENDING scope it already ran
    // under; only the forced-persist test below names an account.
    get user() {
      return state.user;
    },
    client: { post, resolveUrl },
  }),
}));

import { useResumeReporter } from './useResumeReporter';
import { setDefaultTokenStore } from '../api/client';
import { CookieTokenStore } from '../api/tokenStore';
import { usePlayerStore } from '../stores/usePlayerStore';
import { ApiError } from '../api/errors';
import type { MediaItem } from '../types/media-item';

function media(id = 'm1'): MediaItem {
  return {
    id,
    name: `Movie ${id}`,
    type: 'movie',
    poster_url: null,
    genres: [],
    year: 2024,
    rating: 'PG-13',
    runtime: 120,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
  };
}

/** Put the store in a "meaningfully watching" state (past the 30s resume floor). */
function watching(position = 120, duration = 600) {
  const player = usePlayerStore();
  player.setCurrent(media('m1'));
  player.updateProgress(position, duration);
  player.play();
  return player;
}

beforeEach(() => {
  localStorage.clear();
  state.loggedIn = true;
  state.user = null;
  post.mockReset();
  post.mockResolvedValue({}); // default; session-create overridden per test
  // S-player-037 — bearer custody + no beacon by default, so the pre-existing
  // fetch-path tests keep the behavior they were written against. The beacon
  // tests below opt into cookie custody / a sendBeacon explicitly.
  setDefaultTokenStore(null);
  resolveUrl.mockReset();
  resolveUrl.mockImplementation((endpoint: string) => endpoint);
  delete (navigator as { sendBeacon?: unknown }).sendBeacon;
  vi.stubGlobal(
    'matchMedia',
    vi.fn((q: string) => ({
      matches: false,
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
  setActivePinia(createPinia());
});

describe('useResumeReporter', () => {
  it('creates a session then reports position in ticks', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' }); // POST /api/v1/sessions
    watching(120, 600);

    await useResumeReporter().report(true);

    expect(post).toHaveBeenCalledWith('/api/v1/sessions', expect.objectContaining({ device_id: expect.any(String) }));
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-1/progress', {
      media_item_id: 'm1',
      position_ticks: 120 * 10_000_000,
      duration_ticks: 600 * 10_000_000,
      is_paused: false,
    });
  });

  it('reuses the session for subsequent reports (creates it only once)', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const { report } = useResumeReporter();

    await report(true);
    await report(true);

    expect(post.mock.calls.filter((c) => c[0] === '/api/v1/sessions')).toHaveLength(1);
    expect(post.mock.calls.filter((c) => c[0] === '/api/v1/sessions/sess-1/progress')).toHaveLength(2);
  });

  it('is a no-op when logged out', async () => {
    state.loggedIn = false;
    watching(120, 600);
    await useResumeReporter().report(true);
    expect(post).not.toHaveBeenCalled();
  });

  it('does not report below the resume threshold or without media', async () => {
    const reporter = useResumeReporter();
    watching(20, 600); // 20s ≤ 30s floor
    await reporter.report(true);
    expect(post).not.toHaveBeenCalled();

    setActivePinia(createPinia()); // fresh store with no current media
    await useResumeReporter().report(true);
    expect(post).not.toHaveBeenCalled();
  });

  it('throttles un-forced reports within the window', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const { report } = useResumeReporter();
    await report(); // first proceeds
    await report(); // immediately after → throttled
    expect(post.mock.calls.filter((c) => c[0] === '/api/v1/sessions/sess-1/progress')).toHaveLength(1);
  });

  it('swallows request failures', async () => {
    post.mockRejectedValue(new Error('offline'));
    watching(120, 600);
    await expect(useResumeReporter().report(true)).resolves.toBeUndefined();
  });

  it('reports automatically when playback position advances', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    const player = watching(120, 600);
    useResumeReporter(); // registers the position watch
    player.updateProgress(135, 600); // advance → watch fires report()
    await nextTick();
    await flushPromises();
    expect(post).toHaveBeenCalledWith(
      '/api/v1/sessions/sess-1/progress',
      expect.objectContaining({ position_ticks: 135 * 10_000_000 }),
    );
  });

  // ---- finish() (S30) --------------------------------------------------------
  it('finish() marks the item watched on the active session (reached_end: true)', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' }); // POST /api/v1/sessions
    watching(120, 600);
    const reporter = useResumeReporter();
    await reporter.report(true); // lazily creates session sess-1 (same plumbing finish reuses)
    post.mockClear();

    await reporter.finish();

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-1/complete', {
      media_item_id: 'm1',
      reached_end: true,
    });
  });

  it('finish() is a no-op when no session was ever created (playback never reported)', async () => {
    watching(120, 600); // meaningful state, but nothing reported → no session id held
    const reporter = useResumeReporter();

    await reporter.finish();

    expect(post).not.toHaveBeenCalled();
  });

  it('finish() is a no-op when logged out even with an active session (isolates the auth guard)', async () => {
    // Establish a live session FIRST so `sessionId` is set — without this the
    // `!sessionId` short-circuit would mask the logged-out guard and the test would
    // pass even if `!auth.isLoggedIn` were deleted.
    post.mockResolvedValueOnce({ session_id: 'sess-1' }); // POST /api/v1/sessions
    watching(120, 600);
    const reporter = useResumeReporter();
    await reporter.report(true); // creates + holds session sess-1
    post.mockClear();

    // Now log out with that session still held. finish() must still no-op — this
    // FAILS if the `!auth.isLoggedIn` guard is removed (sessionId + media are both set).
    state.loggedIn = false;
    await reporter.finish();

    expect(post).not.toHaveBeenCalled();
  });

  it('finish() swallows request failures (never throws)', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const reporter = useResumeReporter();
    await reporter.report(true); // create the session first
    post.mockReset();
    post.mockRejectedValue(new Error('offline'));

    await expect(reporter.finish()).resolves.toBeUndefined();
  });

  // ---- reportFinal() (S506: final-position flush on unmount / quit) ----------
  it('reportFinal() posts the last RETAINED position even after the store is cleared', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' }); // POST /api/v1/sessions
    const player = watching(120, 600);
    const reporter = useResumeReporter();
    await reporter.report(true); // creates session, retains {m1,120,600,playing}
    post.mockClear();

    // Simulate the quit path tearing the store down: `closePlayer()` nulls `current`
    // (the exact ordering that would make a plain report() read a zeroed position).
    player.closePlayer();
    expect(player.current).toBeNull();

    await reporter.reportFinal();

    // The true final position (120) — NOT a zeroed/nulled read — reaches the server.
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-1/progress', {
      media_item_id: 'm1',
      position_ticks: 120 * 10_000_000,
      duration_ticks: 600 * 10_000_000,
      is_paused: false,
    });
    // Never spun up a second session just to flush the tail.
    expect(post.mock.calls.filter((c) => c[0] === '/api/v1/sessions')).toHaveLength(0);
  });

  it('reportFinal() prefers the LIVE tail when the store is still intact', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    const player = watching(120, 600);
    const reporter = useResumeReporter();
    await reporter.report(true); // retains 120
    // Advance past the last checkpoint WITHOUT letting the throttled watch POST — this
    // is the sub-throttle tail the flush is meant to close.
    player.updateProgress(145.4, 600);
    post.mockClear();

    await reporter.reportFinal();

    expect(post).toHaveBeenCalledWith(
      '/api/v1/sessions/sess-1/progress',
      expect.objectContaining({ position_ticks: Math.floor(145.4 * 10_000_000) }),
    );
  });

  it('reportFinal() is a no-op when no session was ever created (never spawns one)', async () => {
    watching(120, 600); // meaningful, in-band, but nothing reported → no session held
    const reporter = useResumeReporter();

    await reporter.reportFinal();

    expect(post).not.toHaveBeenCalled();
  });

  it('reportFinal() is a no-op when logged out even with an active session (isolates the auth guard)', async () => {
    // Mirror the finish() auth-isolation control: establish a session FIRST so
    // `sessionId` is set, then log out. The `!auth.isLoggedIn` guard must stop the
    // flush — otherwise this passes even if the auth check were deleted (both
    // sessionId and retained progress are set).
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const reporter = useResumeReporter();
    await reporter.report(true);
    post.mockClear();

    state.loggedIn = false;
    await reporter.reportFinal();

    expect(post).not.toHaveBeenCalled();
  });

  it('reportFinal() swallows request failures (never throws during teardown)', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const reporter = useResumeReporter();
    await reporter.report(true);
    post.mockReset();
    post.mockRejectedValue(new Error('offline'));

    await expect(reporter.reportFinal()).resolves.toBeUndefined();
  });
});

describe('audit #8 — watcher lifetime + session hygiene', () => {
  it('stops its watchers when the calling effect scope is disposed', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    const player = watching(120, 600);

    const scope = effectScope();
    scope.run(() => useResumeReporter());
    scope.stop();

    // A live position change after dispose must NOT post — before the fix the
    // watchers were registered outside any scope and never stopped, so they
    // kept reporting for the whole app lifetime per call site.
    player.updateProgress(135, 600);
    await nextTick();
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
  });

  it('drops the held session id on logout so a re-login creates a FRESH session', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const r = useResumeReporter();
    await r.report(true);
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-1/progress', expect.anything());

    state.loggedIn = false;
    await nextTick(); // the isLoggedIn watcher must have nulled sessionId
    state.loggedIn = true;

    post.mockResolvedValueOnce({ session_id: 'sess-2' });
    await r.report(true);

    // Pre-fix the stale sess-1 (from the previous account context) was reused.
    expect(post).toHaveBeenCalledWith('/api/v1/sessions', expect.anything());
    expect(post).toHaveBeenCalledWith(
      '/api/v1/sessions/sess-2/progress',
      expect.objectContaining({ position_ticks: 120 * 10_000_000 }),
    );
    expect(
      post.mock.calls.filter((c) => String(c[0]).startsWith('/api/v1/sessions/sess-1/progress')),
    ).toHaveLength(1); // only the original pre-logout report ever touched sess-1
  });
});

// phlix-ui-player-045 — a session the server has already forgotten must not stay
// cached, and a FAILED report must not consume the throttle window. The pre-fix
// shape stamped lastReport before the mint/POST even ran and swallowed every
// error alike, so a 401/404 pinned the reporter to a dead session (and lost the
// resume window after a mint failure) until logout.
describe('phlix-ui-player-045 — dead-session invalidation + honest throttle window', () => {
  const mintCalls = () => post.mock.calls.filter((c) => String(c[0]) === '/api/v1/sessions').length;
  const progressCalls = () => post.mock.calls.filter((c) => String(c[0]).endsWith('/progress')).length;

  it('drops the dead session on a 404 progress response and re-mints on the next report', async () => {
    let minted = 0;
    post.mockImplementation((url: string) => {
      if (url === '/api/v1/sessions') {
        minted += 1;
        return Promise.resolve({ session_id: `sess-${minted}` });
      }
      if (url === '/api/v1/sessions/sess-1/progress') {
        return Promise.reject(new ApiError('gone', 404));
      }
      return Promise.resolve({});
    });
    watching(120, 600);
    const r = useResumeReporter();
    await r.report(true);
    await r.report(true);
    // Pre-fix: sess-1 stayed cached forever — every later report POSTed to the
    // dead session and no second mint ever happened.
    expect(minted).toBe(2);
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-1/progress', expect.anything());
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-2/progress', expect.anything());
  });

  it('drops the dead session on a 401 progress response and re-mints on the next report', async () => {
    let minted = 0;
    post.mockImplementation((url: string) => {
      if (url === '/api/v1/sessions') {
        minted += 1;
        return Promise.resolve({ session_id: `sess-${minted}` });
      }
      if (url === '/api/v1/sessions/sess-1/progress') {
        return Promise.reject(new ApiError('expired', 401));
      }
      return Promise.resolve({});
    });
    watching(120, 600);
    const r = useResumeReporter();
    await r.report(true);
    await r.report(true);
    expect(minted).toBe(2);
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-2/progress', expect.anything());
  });

  it('keeps the session on a TRANSIENT (500) progress failure — only dead codes invalidate it', async () => {
    let minted = 0;
    post.mockImplementation((url: string) => {
      if (url === '/api/v1/sessions') {
        minted += 1;
        return Promise.resolve({ session_id: `sess-${minted}` });
      }
      if (url === '/api/v1/sessions/sess-1/progress') {
        return Promise.reject(new ApiError('boom', 500));
      }
      return Promise.resolve({});
    });
    watching(120, 600);
    const r = useResumeReporter();
    await r.report(true);
    await r.report(true);
    expect(minted).toBe(1); // a server hiccup must not churn sessions
    expect(progressCalls()).toBe(2); // both reports targeted the SAME live session
    expect(post).toHaveBeenCalledWith('/api/v1/sessions/sess-1/progress', expect.anything());
  });

  it('does not burn the throttle window when the progress POST fails', async () => {
    post.mockImplementation((url: string) =>
      url === '/api/v1/sessions'
        ? Promise.resolve({ session_id: 'sess-1' })
        : Promise.reject(new Error('offline')),
    );
    watching(120, 600);
    const r = useResumeReporter();
    // UN-forced back-to-back: pre-fix the first (failed) report stamped
    // lastReport, so the second was throttled and the checkpoint was lost.
    await r.report();
    await r.report();
    expect(progressCalls()).toBe(2);
  });

  it('does not burn the throttle window when the session mint fails', async () => {
    post.mockImplementation((url: string) =>
      url === '/api/v1/sessions' ? Promise.reject(new Error('offline')) : Promise.resolve({}),
    );
    watching(120, 600);
    const r = useResumeReporter();
    await r.report();
    await r.report();
    expect(mintCalls()).toBe(2);
  });

  it('a successful report still consumes the throttle window (no double-post)', async () => {
    post.mockImplementation((url: string) =>
      url === '/api/v1/sessions' ? Promise.resolve({ session_id: 'sess-1' }) : Promise.resolve({}),
    );
    watching(120, 600);
    const r = useResumeReporter();
    await r.report();
    await r.report();
    expect(progressCalls()).toBe(1);
  });
});

// phlix-ui__player::S-player-037 (finding ui-player-059) — the pagehide flush.
// A tab closed / page discarded mid-play runs NEITHER component teardown leg
// (Player.onBeforeUnmount, MiniPlayer.close), so the tail seconds died in the
// server session AND in the throttled local map. The reporter now owns a
// `pagehide` listener that records the tail (saveResume + FORCED
// persistResume(true)) and flushes the server leg through reportFinal(), which
// rides navigator.sendBeacon where the credential allows one (cookie custody,
// same-origin) since a fetch started during unload may never leave the UA.
//
// These run the reporter INSIDE an effect scope (as the shell does — PhlixApp
// `loadResume` → `resumeScope.run(build)`), which is the ONLY thing that arms
// the listener; the unscoped tests above therefore never saw it.
describe('phlix-ui-player-059 — pagehide flush + sendBeacon final report (S-player-037)', () => {
  /** Opt the browser into a beacon-capable, cookie-custody, same-origin page. */
  function installBeacon(handler: () => boolean = () => true) {
    setDefaultTokenStore(new CookieTokenStore());
    (navigator as unknown as { sendBeacon: () => boolean }).sendBeacon = vi.fn(handler);
    return navigator.sendBeacon as ReturnType<typeof vi.fn>;
  }
  /** The account's persisted resume map (the bucket `state.user.id` selects). */
  function persistedResumeMap(): Record<string, number> {
    return JSON.parse(localStorage.getItem('phlix.resume#u1') ?? 'null') as Record<string, number> | null ?? {};
  }

  afterEach(() => {
    delete (navigator as unknown as { sendBeacon?: unknown }).sendBeacon;
    setDefaultTokenStore(null);
    vi.useRealTimers();
  });

  it('a dispatched pagehide mid-play records the tail, force-persists, and beacons the final report', async () => {
    vi.useFakeTimers();
    state.user = { id: 'u1' }; // a named account → a real resume bucket to write
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    const player = watching(120, 600);

    const scope = effectScope();
    const r = scope.run(() => useResumeReporter())!;
    await r.report(true); // mint the session (fetch path, unaffected by custody)

    // Advance the playhead WITHOUT forcing a persist: saveResume's own write is
    // throttled (< 5s since the last), so the map holds 145 in memory but
    // localStorage still says 120 until something forces it.
    player.updateProgress(145, 600);
    localStorage.clear();
    post.mockClear();

    const beacon = installBeacon();
    window.dispatchEvent(new Event('pagehide'));

    // LOCAL leg: the forced persist wrote the tail SYNCHRONOUSLY — no timer was
    // advanced, which is exactly what `persistResume(true)` buys over the
    // throttled `saveResume` path.
    expect(persistedResumeMap().m1).toBe(145);

    // SERVER leg: the final report rode a same-origin sendBeacon, so the fetch
    // `post` never ran (a fetch started during unload may not be delivered).
    expect(post).not.toHaveBeenCalled();
    expect(beacon).toHaveBeenCalledTimes(1);
    const [url, data] = beacon.mock.calls[0];
    expect(url).toBe('/api/v1/sessions/sess-1/progress');
    const payload = JSON.parse(await (data as Blob).text()) as Record<string, unknown>;
    expect(payload).toEqual({
      media_item_id: 'm1',
      position_ticks: Math.floor(145 * 10_000_000),
      duration_ticks: Math.floor(600 * 10_000_000),
      is_paused: false,
    });

    scope.stop();
  });

  it('the pagehide listener is registered once + in capture, and removed with the scope', () => {
    // Instantiate the stores BEFORE spying: `usePlayerStore` builds the prefs
    // store, which registers its OWN bubble-phase `pagehide` persist listener
    // (2-arg, no options). Pinning the player store first keeps that listener
    // out of the spy window, so the only `pagehide` add/remove the spy sees is
    // the reporter's — the filter below then targets it by its options.
    usePlayerStore();
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const scope = effectScope();
    scope.run(() => useResumeReporter());

    const pagehideAdd = add.mock.calls.find((c) => c[0] === 'pagehide' && (c[2] as { once?: boolean } | undefined)?.once === true);
    expect(pagehideAdd, 'pagehide listener never registered').toBeDefined();
    // once + capture pairing (the acceptance's "once/capture"): options object.
    expect(pagehideAdd![2]).toEqual({ once: true, capture: true });

    scope.stop();
    const pagehideRemove = remove.mock.calls.find((c) => c[0] === 'pagehide' && (c[2] as { capture?: boolean } | undefined)?.capture === true);
    expect(pagehideRemove, 'pagehide listener leaked past scope disposal').toBeDefined();
    // removeEventListener matches on `capture` — the options object is not by identity.
    expect(pagehideRemove![2]).toMatchObject({ capture: true });

    add.mockRestore();
    remove.mockRestore();
  });

  it('once:true means one page flushes exactly one pagehide report', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const scope = effectScope();
    const r = scope.run(() => useResumeReporter())!;
    await r.report(true);

    const beacon = installBeacon();
    // Two unloads (the store is still mid-play after the first — nothing in the
    // handler clears it), so ONLY the once:true pairing can stop the second.
    window.dispatchEvent(new Event('pagehide'));
    window.dispatchEvent(new Event('pagehide'));
    expect(beacon).toHaveBeenCalledTimes(1);

    scope.stop();
  });

  it('no double-flush with route-leave: a pagehide after the leave flush posts nothing new', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    const player = watching(120, 600);
    const scope = effectScope();
    const r = scope.run(() => useResumeReporter())!;
    await r.report(true);

    const beacon = installBeacon();
    // The route-leave leg: the component flushes, then tears the store down
    // (MiniPlayer.close order — reportFinal() THEN closePlayer() nulls current).
    await r.reportFinal();
    player.closePlayer();
    expect(beacon).toHaveBeenCalledTimes(1);

    // A later unload must NOT re-flush the same retained position: the guard
    // sees no live media once closePlayer() has run.
    window.dispatchEvent(new Event('pagehide'));
    expect(beacon).toHaveBeenCalledTimes(1);

    scope.stop();
  });

  it('a REFUSED beacon enqueue falls through to the fetch leg (payload never lost)', async () => {
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const r = useResumeReporter();
    await r.report(true);
    post.mockClear();

    const beacon = installBeacon(() => false); // platform declined the queue
    await r.reportFinal();

    expect(beacon).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith(
      '/api/v1/sessions/sess-1/progress',
      expect.objectContaining({ position_ticks: 120 * 10_000_000 }),
    );
  });

  it('bearer custody never beacons — the flush stays on the fetch path', async () => {
    // The beacon carries no headers, so it can only ride the auto-attached
    // same-origin cookie. Under bearer custody (the localStorage default) there
    // is no deliverable-on-unload credential, so `post` must run instead.
    setDefaultTokenStore(null); // bearer
    post.mockResolvedValueOnce({ session_id: 'sess-1' });
    watching(120, 600);
    const r = useResumeReporter();
    await r.report(true);
    post.mockClear();

    const beacon = installBeacon();
    // installBeacon set cookie custody; override back to bearer to isolate the
    // custody gate (sendBeacon is present but must be ignored).
    setDefaultTokenStore(null);
    await r.reportFinal();

    expect(beacon).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalledTimes(1);
  });
});
