/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia, disposePinia, type Pinia } from 'pinia';
import { useThemeSyncStore } from './useThemeSyncStore';
import { usePreferencesStore } from './usePreferencesStore';
import { ACCESS_TOKEN_KEY } from '../api/tokenStore';

/**
 * The theme SYNC store — the law of one server-side copy of `theme`.
 *
 * Three laws, each pinned below:
 *  1. Adoption is silent and server-wins (cross-device unification, including
 *     console-client choices); anything unreadable — hub 404s, offline,
 *     malformed envelopes — degrades to local-only with zero UI noise.
 *  2. An adopted value never echoes back as a PUT (the loop guard is
 *     `serverTheme`, written BEFORE the preference it triggers).
 *  3. User selections coalesce: a burst of choices costs ONE debounced PUT of
 *     the final value; a failed PUT repaints nothing and rolls nothing back —
 *     it only raises the `putFailed` disclosure flag.
 */

const DUSK = {
  id: 'sample-dusk', name: 'Sample Dusk', dark: true, extends: 'midnight',
  tokens: { '--bg': '#05060a' }, source: 'sample-theme', builtIn: false,
};

function res(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

/** Route the two endpoints the sync store may touch; record every call. */
function router(stub: {
  themes?: unknown[] | 'fail' | 404;
  settings?: { body?: unknown; status?: number } | 'fail';
  put?: { status?: number };
}) {
  const calls: { url: string; method: string; body?: unknown }[] = [];
  const f = vi.fn(async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    calls.push({ url, method, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    if (url.includes('/api/v1/themes')) {
      if (stub.themes === 'fail') throw new Error('offline');
      if (stub.themes === 404) return res({ error: 'not found' }, 404);
      return res({ themes: stub.themes ?? [DUSK] });
    }
    if (url.includes('/api/v1/users/me/settings')) {
      if (method === 'PUT') {
        if (stub.put?.status && stub.put.status >= 400) return res({ error: 'nope' }, stub.put.status);
        return res({ settings: {} });
      }
      if (stub.settings === 'fail') throw new Error('offline');
      if (typeof stub.settings === 'object' && stub.settings !== null) {
        return res(stub.settings.body ?? {}, stub.settings.status ?? 200);
      }
      return res({ settings: {} });
    }
    throw new Error(`unexpected ${method} ${url}`);
  });
  vi.stubGlobal('fetch', f);
  return { f, calls, get: (m: string) => calls.filter((c) => c.method === m) };
}

/**
 * Build the store graph for one test. A signed-in setup must call `signIn()`
 * BEFORE any store instantiates, because `useAuthStore` hydrates its token ref
 * once at creation — a later `localStorage` write would not be seen.
 */
function stores(signedIn = false) {
  if (signedIn) localStorage.setItem(ACCESS_TOKEN_KEY, 'test-access-token');
  return { sync: useThemeSyncStore(), prefs: usePreferencesStore() };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('syncFromServer — adoption is silent and server-wins', () => {
  it('adopts a known plugin theme over a stale local choice, and never echoes a PUT', async () => {
    const { sync, prefs } = stores();
    const r = router({ settings: { body: { settings: { theme: 'sample-dusk' } } } });
    prefs.theme = 'nocturne';
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('sample-dusk');
    expect(sync.serverTheme).toBe('sample-dusk');
    // The loop guard: an adoption is not a user selection.
    vi.useFakeTimers();
    await vi.advanceTimersByTimeAsync(3000);
    expect(r.get('PUT')).toEqual([]);
  });

  it('adopts a different server value than the local one (server wins on conflict)', async () => {
    const { sync, prefs } = stores();
    router({ settings: { body: { settings: { theme: 'nocturne' } } } });
    prefs.theme = 'daylight';
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('nocturne');
  });

  it('leaves everything alone when the server agrees', async () => {
    const { sync, prefs } = stores();
    const r = router({ settings: { body: { settings: { theme: 'sample-dusk' } } } });
    prefs.theme = 'sample-dusk';
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('sample-dusk');
    expect(sync.serverTheme).toBe('sample-dusk');
    expect(r.get('PUT')).toEqual([]);
  });

  it('refuses to adopt a theme id this server does not serve (fossil/unknown)', async () => {
    const { sync, prefs } = stores();
    router({ settings: { body: { settings: { theme: 'phlix-dark' } } } });
    prefs.theme = 'daylight';
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('daylight');
    expect(sync.serverTheme).toBeNull();
  });

  it('treats built-in ids as known even with an empty catalogue', async () => {
    const { sync, prefs } = stores();
    router({ themes: [], settings: { body: { settings: { theme: 'midnight' } } } });
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('midnight');
  });

  it('is silent when the server has no theme saved (fresh account)', async () => {
    const { sync, prefs } = stores();
    router({ settings: { body: { settings: {} } } });
    prefs.theme = 'daylight';
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('daylight');
    expect(sync.serverTheme).toBeNull();
  });

  it('swallows a 404 on BOTH endpoints — the hub serves neither (silent degrade law)', async () => {
    const { sync, prefs } = stores();
    const r = router({ themes: 404 });
    prefs.theme = 'daylight';
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('daylight');
    // A dead catalogue means the settings route is dead too (same hub): the
    // sync must stop before spending a second request, and stay silent.
    expect(r.calls.filter((c) => c.url.includes('me/settings'))).toEqual([]);
  });

  it('swallows a settings-endpoint failure without touching local state', async () => {
    const { sync, prefs } = stores();
    router({ settings: 'fail' });
    prefs.theme = 'daylight';
    await sync.syncFromServer('');
    expect(prefs.theme).toBe('daylight');
    expect(sync.serverTheme).toBeNull();
  });

  it('runs ONCE per login and re-arms only after the session ends', async () => {
    const { sync } = stores();
    const r = router({ settings: { body: { settings: { theme: 'midnight' } } } });
    await sync.syncFromServer('');
    await sync.syncFromServer('');
    expect(r.calls.filter((c) => c.method === 'GET' && c.url.includes('me/settings'))).toHaveLength(1);
    sync.endSession();
    await sync.syncFromServer('');
    expect(r.calls.filter((c) => c.method === 'GET' && c.url.includes('me/settings'))).toHaveLength(2);
  });
});

describe('queuePut — coalescing, echo guard, failure posture', () => {
  it('fires exactly ONE debounced PUT of the FINAL value from a rapid burst', async () => {
    const { sync } = stores(true);
    const r = router({});
    vi.useFakeTimers();
    sync.queuePut('', 'daylight');
    await vi.advanceTimersByTimeAsync(400);
    sync.queuePut('', 'midnight');
    await vi.advanceTimersByTimeAsync(400);
    sync.queuePut('', 'sample-dusk');
    await vi.advanceTimersByTimeAsync(2000);
    const puts = r.get('PUT');
    expect(puts).toHaveLength(1);
    expect(puts[0].body).toEqual({ theme: 'sample-dusk' });
  });

  it('suppresses the value that came from the server (no echo)', async () => {
    const { sync } = stores(true);
    const r = router({});
    sync.serverTheme = 'midnight';
    vi.useFakeTimers();
    sync.queuePut('', 'midnight');
    await vi.advanceTimersByTimeAsync(3000);
    expect(r.get('PUT')).toEqual([]);
  });

  it('advances the guard only on a durable save and flags failure', async () => {
    const { sync, prefs } = stores(true);
    router({ put: { status: 500 } });
    vi.useFakeTimers();
    sync.queuePut('', 'daylight');
    await vi.advanceTimersByTimeAsync(1500);
    expect(sync.putFailed).toBe(true);
    expect(sync.serverTheme).toBeNull(); // nothing became durable
    expect(prefs.theme).toBe('nocturne'); // no rollback, no repaint — local stands

    vi.unstubAllGlobals();
    router({});
    sync.queuePut('', 'midnight');
    await vi.advanceTimersByTimeAsync(1500);
    expect(sync.putFailed).toBe(false);
    expect(sync.serverTheme).toBe('midnight');
  });

  it('a stale in-flight success never silences a newer failed save (lastArmed gate)', async () => {
    const { sync } = stores(true);
    // Hand-controlled PUT outcomes: every PUT parks on a deferred so the test
    // can order the two overlapping responses precisely (the existing router
    // resolves immediately, which cannot stage a stale-success-after-fresh-fail).
    type Deferred = { value: string; settle: (mode: 'ok' | 'fail') => void };
    const deferred: Deferred[] = [];
    const f = vi.fn((input: unknown, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      if (url.includes('/api/v1/users/me/settings') && method === 'PUT') {
        const body = JSON.parse(String(init?.body ?? '{}')) as { theme?: string };
        return new Promise<Response>((resolve, reject) => {
          deferred.push({
            value: String(body.theme),
            settle: (mode) => (mode === 'ok' ? resolve(res({ settings: {} })) : reject(new Error('offline'))),
          });
        });
      }
      return Promise.reject(new Error(`unexpected ${method} ${url}`));
    });
    vi.stubGlobal('fetch', f);

    vi.useFakeTimers();
    sync.queuePut('', 'daylight'); // older intent
    await vi.advanceTimersByTimeAsync(1500); // its PUT is now in flight
    sync.queuePut('', 'midnight'); // newer intent wins the slot
    await vi.advanceTimersByTimeAsync(1500); // its PUT is in flight too
    expect(deferred.map((d) => d.value)).toEqual(['daylight', 'midnight']);

    // The NEWER save fails: the hint is raised for the current target.
    deferred[1].settle('fail');
    await vi.advanceTimersByTimeAsync(0);
    expect(sync.putFailed).toBe(true);

    // The OLDER save succeeds afterwards: it corresponds to no live intent
    // (lastArmed has moved on), so it must neither advance the loop guard nor
    // clear the durable-failure hint raised by the newer failure (phlix-ui-shell-043).
    deferred[0].settle('ok');
    await vi.advanceTimersByTimeAsync(0);
    expect(sync.serverTheme).toBeNull();
    expect(sync.putFailed).toBe(true);

    // The gate is not a deadlock: the next successful save FOR THE CURRENT
    // TARGET clears the hint exactly like any other durable save.
    sync.queuePut('', 'midnight');
    await vi.advanceTimersByTimeAsync(1500);
    expect(deferred).toHaveLength(3);
    deferred[2].settle('ok');
    await vi.advanceTimersByTimeAsync(0);
    expect(sync.putFailed).toBe(false);
    expect(sync.serverTheme).toBe('midnight');
    vi.clearAllTimers();
  });

  it('does nothing while signed out (an anonymous selection is local-only by definition)', async () => {
    const { sync } = stores(false);
    const r = router({});
    vi.useFakeTimers();
    sync.queuePut('', 'daylight');
    await vi.advanceTimersByTimeAsync(3000);
    expect(r.get('PUT')).toEqual([]);
  });

  it('returning to the server-confirmed value cancels a pending PUT', async () => {
    const { sync } = stores(true);
    const r = router({});
    sync.serverTheme = 'nocturne';
    vi.useFakeTimers();
    sync.queuePut('', 'daylight');
    sync.queuePut('', 'nocturne'); // user changed their mind back
    await vi.advanceTimersByTimeAsync(3000);
    expect(r.get('PUT')).toEqual([]);
  });

  it('endSession drops pending work and disclosure state', async () => {
    const { sync } = stores(true);
    router({ put: { status: 500 } });
    vi.useFakeTimers();
    sync.queuePut('', 'daylight');
    await vi.advanceTimersByTimeAsync(1500);
    expect(sync.putFailed).toBe(true);
    vi.clearAllTimers();
    sync.endSession();
    expect(sync.putFailed).toBe(false);
    expect(sync.serverTheme).toBeNull();
  });

  /**
   * ui-shell-050: the debounce timer dies with its scope. `queuePut` arms a
   * 1000 ms `setTimeout` owned by the store's effect scope; without the
   * store's `onScopeDispose(disarm)` arm, disposing the pinia (app unmount,
   * or `disposePinia` teardown) merely ORPHANS the timer — it still fires
   * past the teardown and PUTs a dead host's last intent. Same law the
   * persist timer obeys in `usePreferencesStore` (its :609 arm).
   *
   * Fake timers make the mechanism deterministic: advance past the debounce
   * window AFTER disposal and assert nothing was written. Fails if the
   * `onScopeDispose(disarm)` line is removed.
   */
  it('a disposed scope never fires its pending debounced PUT', async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, 'test-access-token');
    const pinia: Pinia = createPinia();
    setActivePinia(pinia);
    const sync = useThemeSyncStore();
    const r = router({});
    vi.useFakeTimers();
    sync.queuePut('', 'daylight');
    await vi.advanceTimersByTimeAsync(400); // still inside the 1000 ms debounce
    disposePinia(pinia); // stops the store scope → onScopeDispose(disarm) runs
    await vi.advanceTimersByTimeAsync(3000); // the debounce window passes
    expect(r.get('PUT')).toEqual([]);
  });
});

/**
 * phlix-ui-design-065 — the debounced PUT resolves its apiBase AT FLUSH TIME,
 * not at call time. A getter base tracks the host through a mid-window
 * re-point; the legacy string form keeps its call-time behavior unchanged
 * (every pre-existing queuePut('', ...) line above is that leg).
 */
describe('queuePut — flush-time base resolution (phlix-ui-design-065)', () => {
  it('base moved inside the debounce window: getter form lands the PUT on the NEW base', async () => {
    const { sync } = stores(true);
    const r = router({});
    let current = 'https://old.example';
    vi.useFakeTimers();
    sync.queuePut(() => current, 'daylight');
    await vi.advanceTimersByTimeAsync(400); // still inside the 1000 ms debounce
    current = 'https://new.example'; // the host re-points before the write fires
    await vi.advanceTimersByTimeAsync(1500);
    const puts = r.calls.filter((c) => c.method === 'PUT');
    expect(puts).toHaveLength(1);
    expect(puts[0].url).toBe('https://new.example/api/v1/users/me/settings');
  });

  it('legacy string base still lands on the string exactly as passed', async () => {
    const { sync } = stores(true);
    const r = router({});
    vi.useFakeTimers();
    sync.queuePut('https://string.example', 'midnight');
    await vi.advanceTimersByTimeAsync(1500);
    const puts = r.calls.filter((c) => c.method === 'PUT');
    expect(puts).toHaveLength(1);
    expect(puts[0].url).toBe('https://string.example/api/v1/users/me/settings');
  });
});
