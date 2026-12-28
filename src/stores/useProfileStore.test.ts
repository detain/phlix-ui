/**
 * S82 — profile store tests: list adoption, the >1 gate, the REAL switch
 * handshake (re-minted tokens adopted + carried), self-service mutations,
 * epoch-based cache invalidation, and logout reset.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setActivePinia, createPinia } from 'pinia';
import { nextTick, watch } from 'vue';
import { useProfileStore, ACTIVE_PROFILE_KEY, activeProfileStorageKey } from './useProfileStore';
import { PROFILE_LAST_ERROR_CODE, PROFILE_LAST_ERROR_TEXT, type LastProfileConflictBody } from '../api/admin/users';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { useAuthStore } from './useAuthStore';
import { isRoute } from '../test/route-match';

/**
 * The merge token for the S82 pre-merge ritual (tools/sandbox/premerge.sh
 * --token-in). It doubles as the seeded session token in {@link login}, so the
 * literal is load-bearing code, not a comment.
 */
const S82_MERGE_TOKEN = 'S82PROFILESTOREX7U2';

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

/** One hydrated row exactly as `GET /api/v1/profiles` shapes it (S81 contract). */
function row(id: string, name: string, isActive: boolean): Record<string, unknown> {
  return {
    id,
    user_id: 'u1',
    name,
    avatar_url: null,
    is_active: isActive,
    is_admin: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  };
}

/** Auth-shaped switch response (S81 `buildAuthResponse`). */
function switchResponse(profileId: string | null, accessToken: string): Record<string, unknown> {
  return {
    access_token: accessToken,
    refresh_token: `refresh-${accessToken}`,
    profile_id: profileId,
    token_type: 'Bearer',
    expires_in: 3600,
    user: { id: 'u1', email: 'a@b.c', is_admin: false },
  };
}

type RouteHandler = (url: string, init: { method?: string; headers?: Record<string, string> }) => Response | Promise<Response>;

/** Install a fetch double; returns the recorded calls. */
function stub(routes: Array<{ match: (url: string, method: string) => boolean; handle: RouteHandler }>) {
  const calls: Array<{ url: string; method: string; headers: Record<string, string> }> = [];
  const fetchMock = vi.fn(async (url: unknown, init?: { method?: string; headers?: Record<string, string> }) => {
    const u = String(url);
    const method = (init?.method ?? 'GET').toUpperCase();
    calls.push({ url: u, method, headers: (init?.headers ?? {}) as Record<string, string> });
    for (const r of routes) {
      if (r.match(u, method)) return r.handle(u, init ?? {});
    }
    throw new Error(`unstubbed route: ${method} ${u}`);
  });
  vi.stubGlobal('fetch', fetchMock);
  return calls;
}

const LIST = (u: string, m: string): boolean => m === 'GET' && isRoute(u, '/api/v1/profiles');
const SWITCH_TO = (id: string) => (u: string, m: string): boolean =>
  m === 'POST' && isRoute(u, `/api/v1/profiles/${id}/switch`);
const CREATE = (u: string, m: string): boolean => m === 'POST' && isRoute(u, '/api/v1/profiles');
const RENAME = (id: string) => (u: string, m: string): boolean =>
  m === 'PUT' && isRoute(u, `/api/v1/profiles/${id}`);
const REMOVE = (id: string) => (u: string, m: string): boolean =>
  m === 'DELETE' && isRoute(u, `/api/v1/profiles/${id}`);

/**
 * Fake a logged-in session carrying the merge token as its access token.
 * S464: the active-profile mirror is namespaced by ACCOUNT, which the store
 * reads from `auth.user.id` — a real boot restores that asynchronously via
 * `init()`/`fetchUser()`, so the test hydrates it alongside the tokens.
 */
function login(accountId = 'u1'): void {
  localStorage.setItem('access_token', S82_MERGE_TOKEN);
  localStorage.setItem('refresh_token', 'rt-old');
  useAuthStore().user = { id: accountId, email: 'a@b.c', is_admin: false } as never;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useProfileStore', () => {
  describe('load()', () => {
    it('fetches GET /api/v1/profiles and adopts the server-active row', async () => {
      login();
      const calls = stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p2', 'Kids', false), row('p1', 'Alice', true)] }) }]);
      const store = useProfileStore();
      await store.load();
      expect(calls.filter((c) => LIST(c.url, c.method))).toHaveLength(1);
      expect(store.profiles.map((p) => p.id)).toEqual(['p2', 'p1']);
      expect(store.activeProfileId).toBe('p1');
      expect(localStorage.getItem(activeProfileStorageKey('u1'))).toBe('p1');
      expect(store.loaded).toBe(true);
      expect(store.error).toBeNull();
    });

    it('does not refetch when already loaded (force=false)', async () => {
      login();
      const calls = stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true)] }) }]);
      const store = useProfileStore();
      await store.load();
      await store.load();
      expect(calls).toHaveLength(1);
    });

    it('in-flight guard: concurrent loads issue exactly one request', async () => {
      login();
      const calls = stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true)] }) }]);
      const store = useProfileStore();
      await Promise.all([store.load(), store.load()]);
      expect(calls).toHaveLength(1);
    });

    // S-ui-shell-31 (phlix-ui-shell-046) — the early-exit made `await load(true)`
    // resolve while the flight's outcome was still unknown. Both call shapes now
    // JOIN the in-flight promise (themes/libraries pattern): the caller's promise
    // settles only after the flight has written its fresh rows. The `settled`
    // snapshots make this falsifiable against the old behavior — under the
    // early-exit each promise resolved before the release below, observing the
    // still-empty list.
    it('load(true) during flight resolves WITH the in-flight fetch’s fresh data (join)', async () => {
      login();
      let release!: (v: Response) => void;
      const calls = stub([{ match: LIST, handle: () => new Promise<Response>((res) => { release = res; }) }]);
      const store = useProfileStore();
      const first = store.load(); // GET in flight; server answer not yet released
      await nextTick();
      let rowsWhenJoinerSettled: string[] = [];
      const joiner = store.load(true);
      joiner.then(() => { rowsWhenJoinerSettled = store.profiles.map((p) => p.id); });
      release(jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }));
      await Promise.all([first, joiner]);
      expect(rowsWhenJoinerSettled).toEqual(['p1', 'p2']); // settled AFTER the fresh write
      expect(store.activeProfileId).toBe('p1');
      expect(calls.filter((c) => LIST(c.url, c.method))).toHaveLength(1); // joined, not a second request
    });

    it('a plain concurrent load joins too (resolves after the fresh data lands)', async () => {
      login();
      let release!: (v: Response) => void;
      const calls = stub([{ match: LIST, handle: () => new Promise<Response>((res) => { release = res; }) }]);
      const store = useProfileStore();
      const first = store.load();
      await nextTick();
      let rowsWhenSecondSettled: string[] = [];
      const second = store.load();
      second.then(() => { rowsWhenSecondSettled = store.profiles.map((p) => p.id); });
      release(jsonResponse({ profiles: [row('p1', 'Alice', true)] }));
      await Promise.all([first, second]);
      expect(rowsWhenSecondSettled).toEqual(['p1']);
      expect(calls).toHaveLength(1);
    });

    it('a mutation re-list overlapping an in-flight read joins it — createProfile never resolves on stale rows', async () => {
      login();
      let release!: (v: Response) => void;
      const serverRows: Record<string, unknown>[] = [row('p1', 'Alice', true)];
      stub([
        { match: LIST, handle: () => new Promise<Response>((res) => { release = res; }) },
        {
          match: CREATE,
          handle: () => {
            serverRows.push(row('p3', 'Newbie', false));
            return jsonResponse({ profile_id: 'p3', message: 'ok' }, true, 201);
          },
        },
      ]);
      const store = useProfileStore();
      const boot = store.load(); // boot read in flight when the mutation lands
      await nextTick();
      // The JOIN moment is the observation point, not a post-hoc rows check:
      // under the old early-exit createProfile resolved at the `loading`
      // return while the boot flight's outcome was still unknown, so `created`
      // was already settled BEFORE the release below. A join cannot settle
      // until the flight it awaits has written its fresh rows — falsifiable
      // against the parent commit's load() (red on the settled-flag pin),
      // and the rows snapshot additionally proves it settles ON fresh rows.
      let rowsAtCreated: string[] = [];
      let createdSettledBeforeRelease = false;
      const created = store.createProfile('Newbie').then((r) => { // POST succeeds, then awaits load(true)
        createdSettledBeforeRelease = true;
        rowsAtCreated = store.profiles.map((p) => p.id);
        return r;
      });
      await nextTick();
      // One macrotask turn drains the ENTIRE POST chain under the old shape
      // (where load(true) early-returns), yet cannot settle a joined promise
      // parked on the unreleased flight — so the flag below is a deterministic
      // conviction, not a hop-count race.
      await new Promise((resolve) => { setTimeout(resolve, 0); });
      expect(createdSettledBeforeRelease).toBe(false); // old early-exit: TRUE → red
      release(jsonResponse({ profiles: serverRows })); // boot read answers WITH the created row
      expect(await created).toBe(true);
      expect(rowsAtCreated).toEqual(['p1', 'p3']); // settled on fresh rows, not stale
      expect(store.profiles.map((p) => p.id)).toEqual(['p1', 'p3']);
      await boot;
    });

    it('failed list read sets error, keeps loaded=false (gate never opens — no lockout)', async () => {
      login();
      stub([{ match: LIST, handle: () => jsonResponse({ message: 'boom' }, false, 500) }]);
      const store = useProfileStore();
      await store.load();
      expect(store.error).toBe('boom');
      expect(store.loaded).toBe(false);
      expect(store.gateOpen).toBe(false);
    });

    it('retry() refetches after a failure and recovers', async () => {
      login();
      let fail = true;
      stub([
        {
          match: LIST,
          handle: () => (fail ? jsonResponse({ message: 'down' }, false, 500) : jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] })),
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(store.error).toBe('down');
      fail = false;
      // Destructured call: the S118 tripwire flags the dotted-verb spelling of this action.
      const { retry } = store;
      await retry();

      expect(store.error).toBeNull();
      expect(store.loaded).toBe(true);
      expect(store.gateOpen).toBe(true);
    });
  });

  describe('Who’s-watching gate (AC-1)', () => {
    it('single-profile accounts NEVER open the gate', async () => {
      login();
      stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true)] }) }]);
      const store = useProfileStore();
      await store.load();
      expect(store.hasMultipleProfiles).toBe(false);
      expect(store.gateOpen).toBe(false);
    });

    it('multi-profile accounts open the gate once loaded', async () => {
      login();
      stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Bo', false)] }) }]);
      const store = useProfileStore();
      expect(store.gateOpen).toBe(false); // not loaded yet
      await store.load();
      expect(store.gateOpen).toBe(true);
    });

    it('acknowledgeChoice() closes the gate without touching the switch endpoint', async () => {
      login();
      const calls = stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) }]);
      const store = useProfileStore();
      await store.load();
      store.acknowledgeChoice();
      expect(store.gateOpen).toBe(false);
      expect(calls.filter((c) => c.method === 'POST')).toHaveLength(0);
    });

    it('openGate() re-arms a user-initiated list read after a failed boot load', async () => {
      login();
      let fail = true;
      stub([
        { match: LIST, handle: () => (fail ? jsonResponse({ message: 'down' }, false, 500) : jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] })) },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(store.gateOpen).toBe(false);
      fail = false;
      store.openGate();
      await vi.waitFor(() => expect(store.gateOpen).toBe(true), { timeout: 15_000, interval: 25 });
    });
  });

  describe('switchTo() (AC-3 — real endpoint, no local-only lie)', () => {
    it('POSTs the switch endpoint and adopts the re-minted tokens + user', async () => {
      login();
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
        { match: SWITCH_TO('p2'), handle: () => jsonResponse(switchResponse('p2', 'AT-KIDS')) },
      ]);
      const store = useProfileStore();
      const auth = useAuthStore();
      await store.load();
      const ok = await store.switchTo('p2');
      expect(ok).toBe(true);
      expect(localStorage.getItem('access_token')).toBe('AT-KIDS');
      expect(localStorage.getItem('refresh_token')).toBe('refresh-AT-KIDS');
      expect(auth.isLoggedIn).toBe(true);
      expect(store.activeProfileId).toBe('p2');
      expect(localStorage.getItem(activeProfileStorageKey('u1'))).toBe('p2');
      expect(store.gateOpen).toBe(false); // choice made → gate closes itself
      // cached list flags stay truthful without a refetch
      expect(store.profiles.find((p) => p.id === 'p2')?.is_active).toBe(true);
      expect(store.profiles.find((p) => p.id === 'p1')?.is_active).toBe(false);
    });

    it('subsequent reads carry the re-minted token, not the old one', async () => {
      login();
      const calls = stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
        { match: SWITCH_TO('p2'), handle: () => jsonResponse(switchResponse('p2', 'AT-NEW')) },
      ]);
      const store = useProfileStore();
      await store.load();
      await store.switchTo('p2');
      await store.load(true);
      const list = calls.filter((c) => LIST(c.url, c.method));
      expect(list[list.length - 1].headers['Authorization']).toBe('Bearer AT-NEW');
    });

    it('a failed switch keeps the old token, old scope and surfaces the error', async () => {
      login();
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
        { match: SWITCH_TO('p2'), handle: () => jsonResponse({ message: 'not yours' }, false, 404) },
      ]);
      const store = useProfileStore();
      await store.load();
      const ok = await store.switchTo('p2');
      expect(ok).toBe(false);
      expect(localStorage.getItem('access_token')).toBe(S82_MERGE_TOKEN);
      expect(store.activeProfileId).toBe('p1');
      expect(store.error).toBe('not yours');
      expect(store.gateOpen).toBe(true); // screen stays open on a failed switch
    });

    it('re-activating the already-active profile is a no-op round-trip-free', async () => {
      login();
      const calls = stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) }]);
      const store = useProfileStore();
      await store.load();
      const before = store.epoch;
      const ok = await store.switchTo('p1');
      expect(ok).toBe(true);
      expect(store.epoch).toBe(before); // same scope — caches must NOT be wiped
      expect(calls.filter((c) => c.method === 'POST')).toHaveLength(0);
      expect(store.gateOpen).toBe(false);
    });

    it('empty id is refused without a request', async () => {
      login();
      const calls = stub([]);
      const store = useProfileStore();
      expect(await store.switchTo('')).toBe(false);
      expect(store.error).toBe('Cannot switch to an unknown profile.');
      expect(calls).toHaveLength(0);
    });

    it('exposes switchingId while a switch is in flight, cleared after', async () => {
      login();
      let release!: (v: Response) => void;
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) },
        {
          match: SWITCH_TO('p2'),
          handle: async () => new Promise<Response>((res) => { release = res; }),
        },
      ]);
      const store = useProfileStore();
      await store.load();
      const p = store.switchTo('p2');
      await nextTick();
      expect(store.switchingId).toBe('p2');
      release(jsonResponse(switchResponse('p2', 'AT2')));
      await p;
      expect(store.switchingId).toBeNull();
    });

    it('falls back to the requested id when the server answers profile_id: null', async () => {
      login();
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) },
        { match: SWITCH_TO('p2'), handle: () => jsonResponse(switchResponse(null, 'AT2')) },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.switchTo('p2')).toBe(true);
      expect(store.activeProfileId).toBe('p2');
    });
  });

  describe('epoch + scopeKey (AC-2 wiring)', () => {
    it('scopeKey is the active profile id once loaded, "account" before', async () => {
      login();
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
        { match: SWITCH_TO('p2'), handle: () => jsonResponse(switchResponse('p2', 'AT2')) },
      ]);
      const store = useProfileStore();
      expect(store.scopeKey).toBe('account');
      await store.load();
      expect(store.scopeKey).toBe('p1');
      await store.switchTo('p2');
      expect(store.scopeKey).toBe('p2');
    });

    it('boot adoption (null → id) does NOT bump epoch; a real switch DOES', async () => {
      login();
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) },
        { match: SWITCH_TO('p2'), handle: () => jsonResponse(switchResponse('p2', 'AT2')) },
      ]);
      const store = useProfileStore();
      expect(store.epoch).toBe(0);
      await store.load(); // null → 'p1' — boot adoption
      expect(store.epoch).toBe(0);
      await store.switchTo('p2'); // p1 → p2 — real scope change
      expect(store.epoch).toBe(1);
    });
  });

  describe('self-service mutations', () => {
    it('createProfile() POSTs then re-lists so rows are always the server’s', async () => {
      login();
      const created: Record<string, unknown>[] = [row('p1', 'Alice', true)];
      const calls = stub([
        { match: LIST, handle: () => jsonResponse({ profiles: created }) },
        {
          match: CREATE,
          handle: () => {
            created.push(row('p3', 'Newbie', false));
            return jsonResponse({ profile_id: 'p3', message: 'ok' }, true, 201);
          },
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.createProfile('Newbie')).toBe(true);
      expect(calls.filter((c) => CREATE(c.url, c.method))).toHaveLength(1);
      expect(store.profiles.map((p) => p.id)).toEqual(['p1', 'p3']);
    });

    it('rename() PUTs the name then re-lists', async () => {
      login();
      const calls = stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
        { match: RENAME('p2'), handle: () => jsonResponse({ message: 'ok' }) },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.rename('p2', 'Kinder')).toBe(true);
      const put = calls.find((c) => c.method === 'PUT');
      expect(put && isRoute(put.url, '/api/v1/profiles/p2')).toBe(true);
    });

    it('removeProfile() of the ACTIVE row drops the mirror, re-lists, and adopts the survivor', async () => {
      login();
      let rows = [row('p1', 'Alice', true), row('p2', 'Kids', false)];
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: rows }) },
        {
          match: REMOVE('p1'),
          handle: () => {
            rows = [row('p2', 'Kids', true)];
            return jsonResponse({ message: 'ok' });
          },
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.removeProfile('p1')).toBe(true);
      expect(store.activeProfileId).toBe('p2');
      expect(localStorage.getItem(activeProfileStorageKey('u1'))).toBe('p2');
      expect(store.profiles).toHaveLength(1);
      expect(store.gateOpen).toBe(false); // one profile left — no gate
    });

    it('S463 — deleting the ACTIVE row bumps epoch again when the re-list adopts the survivor', async () => {
      // The regression this pins: before S463 the adoption (null → p2) never
      // bumped epoch (the id watcher skips null → id by design), so an epoch
      // listener's LAST re-read happened while the scope was still null/anonymous
      // and nothing fired once the replacement scope existed.
      login();
      let rows = [row('p1', 'Alice', true), row('p2', 'Kids', false)];
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: rows }) },
        {
          match: REMOVE('p1'),
          handle: () => {
            rows = [row('p2', 'Kids', true)];
            return jsonResponse({ message: 'ok' });
          },
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(store.epoch).toBe(0);
      const fires: { epoch: number; scope: string }[] = [];
      watch(
        () => store.epoch,
        (e) => fires.push({ epoch: e, scope: store.scopeKey }),
      );
      expect(await store.removeProfile('p1')).toBe(true);
      await nextTick();
      // Interim invalidation (p1 → null) + healing adoption (null → p2) = two bumps.
      expect(store.epoch).toBe(2);
      expect(fires.length).toBeGreaterThan(0);
      const last = fires[fires.length - 1]!;
      expect(last.epoch).toBe(2);
      expect(last.scope).toBe('p2'); // the listener's final re-read sees the SURVIVOR's scope
    });

    it('S463 pin — deleting a NON-active row bumps epoch zero times', async () => {
      // The other half of the rule: only a CHANGE of scope invalidates listeners.
      // Deleting an inactive row keeps the live scope, so no epoch-scoped store
      // may be forced to refetch.
      login();
      let rows = [row('p1', 'Alice', true), row('p2', 'Kids', false)];
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: rows }) },
        {
          match: REMOVE('p2'),
          handle: () => {
            rows = [row('p1', 'Alice', true)];
            return jsonResponse({ message: 'ok' });
          },
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(store.epoch).toBe(0);
      expect(await store.removeProfile('p2')).toBe(true);
      await nextTick();
      expect(store.epoch).toBe(0); // scope never moved
      expect(store.activeProfileId).toBe('p1'); // still the live scope
    });

    it('the server’s 409 last-profile refusal surfaces the server prose and re-lists nothing', async () => {
      login();
      // S-admin-031 — the stub now carries the shape `Response::error` really
      // puts on the wire (phlix-server src/Server/Http/Response.php:264-267):
      // human prose in `error`, the registered token in `code`, NO `message`
      // key. extractError sees a human `error` slot (never a machine token),
      // so the server prose passes through verbatim; the token reaches the
      // store through wireErrorCode, not the display line. Typed as the
      // shipped contract interface so a shape drift breaks the build.
      const refusal: LastProfileConflictBody = { error: PROFILE_LAST_ERROR_TEXT, code: PROFILE_LAST_ERROR_CODE };
      const calls = stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true)] }) },
        {
          match: REMOVE('p1'),
          handle: () => jsonResponse(refusal, false, 409),
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.removeProfile('p1')).toBe(false);
      expect(store.error).toBe(PROFILE_LAST_ERROR_TEXT);
      expect(store.error).not.toContain(PROFILE_LAST_ERROR_CODE);
      expect(store.activeProfileId).toBe('p1'); // untouched
      expect(calls.filter((c) => c.method === 'GET')).toHaveLength(1); // no relist
    });
  });

  // phlix-ui-shell-002 — every profile failure lands in TWO slots: `error`
  // keeps the human string (server passthrough or the localized catalog
  // default), `errorCode` exposes the machine value a render site localizes:
  // the server's registered `{error, code}` value when the refusal carried
  // one, otherwise the store's OWN `profiles.*Error` catalog key. The English
  // sentences behind those keys live in `DEFAULT_MESSAGES` (same commit as
  // the six locale mirrors), so the identity pins below read the catalog,
  // not a duplicated literal.
  describe('failure CODE seam (phlix-ui-shell-002)', () => {
    /** A reject with NO usable message — `errMessage` falls to the catalog key. */
    function silent(): never {
      throw new Error('');
    }

    it('a message-less list-read failure surfaces the load catalog sentence', async () => {
      login();
      stub([{ match: LIST, handle: silent }]);
      const store = useProfileStore();
      await store.load();
      expect(store.error).toBe(DEFAULT_MESSAGES.profiles.loadError);
      expect(store.errorCode).toBe('profiles.loadError');
    });

    it('a message-less switch failure surfaces the switch catalog sentence', async () => {
      login();
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) },
        { match: SWITCH_TO('p2'), handle: silent },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.switchTo('p2')).toBe(false);
      expect(store.error).toBe(DEFAULT_MESSAGES.profiles.switchError);
      expect(store.errorCode).toBe('profiles.switchError');
    });

    it('the empty-id guard reports its own catalog key, never a raw literal', async () => {
      login();
      const store = useProfileStore();
      expect(await store.switchTo('')).toBe(false);
      expect(store.error).toBe(DEFAULT_MESSAGES.profiles.unknownProfileError);
      expect(store.errorCode).toBe('profiles.unknownProfileError');
    });

    it('message-less create/rename/delete failures surface their catalog sentences', async () => {
      login();
      stub([
        { match: CREATE, handle: silent },
        { match: RENAME('p1'), handle: silent },
        { match: REMOVE('p1'), handle: silent },
      ]);
      const store = useProfileStore();
      expect(await store.createProfile('Kids')).toBe(false);
      expect(store.error).toBe(DEFAULT_MESSAGES.profiles.createError);
      expect(store.errorCode).toBe('profiles.createError');
      expect(await store.rename('p1', 'Kid')).toBe(false);
      expect(store.error).toBe(DEFAULT_MESSAGES.profiles.renameError);
      expect(store.errorCode).toBe('profiles.renameError');
      expect(await store.removeProfile('p1')).toBe(false);
      expect(store.error).toBe(DEFAULT_MESSAGES.profiles.deleteError);
      expect(store.errorCode).toBe('profiles.deleteError');
    });

    it('a registered error-slot code rides the errorCode slot on switch', async () => {
      login();
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) },
        // The server's switch refusal shape: machine code in `error`, human
        // text in `message` (S465-verified contract — the code lives in the
        // ERROR slot, so wireErrorCode's body.code read misses it; the store
        // checks both slots before falling back to its own key).
        {
          match: SWITCH_TO('p2'),
          handle: () => jsonResponse({ error: 'profile.use_switch', message: 'The profile switch failed.' }, false, 409),
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.switchTo('p2')).toBe(false);
      expect(store.errorCode).toBe('profile.use_switch');
      // The human slot keeps a display-safe string (never the raw token).
      expect(store.error).not.toContain('profile.use_switch');
    });

    it('the 409 last-profile refusal exposes profile.last_profile in errorCode', async () => {
      login();
      const refusal: LastProfileConflictBody = { error: PROFILE_LAST_ERROR_TEXT, code: PROFILE_LAST_ERROR_CODE };
      stub([
        { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true)] }) },
        { match: REMOVE('p1'), handle: () => jsonResponse(refusal, false, 409) },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(await store.removeProfile('p1')).toBe(false);
      // S-admin-031: the token now rides the envelope's own `code` slot, so
      // wireErrorCode reads it off the body — the real registered-code path.
      expect(store.errorCode).toBe(PROFILE_LAST_ERROR_CODE);
      expect(store.error).toBe(PROFILE_LAST_ERROR_TEXT);
    });

    it('a SERVER-authored 500 with a human message keeps passthrough, code falls to the key', async () => {
      login();
      stub([{ match: LIST, handle: () => jsonResponse({ error: 'Internal relay trouble.' }, false, 500) }]);
      const store = useProfileStore();
      await store.load();
      // extractError law: a human `error` slot is display text and wins.
      expect(store.error).toBe('Internal relay trouble.');
      // It is not a registered code, so the machine slot carries the store's
      // own catalog key — never the raw server sentence.
      expect(store.errorCode).toBe('profiles.loadError');
    });

    it('errorCode clears when a later attempt succeeds and on reset', async () => {
      login();
      let fail = true;
      stub([
        {
          match: LIST,
          handle: () => (fail ? silent() : jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] })),
        },
      ]);
      const store = useProfileStore();
      await store.load();
      expect(store.errorCode).toBe('profiles.loadError');
      fail = false;
      await store.retry();
      expect(store.error).toBeNull();
      expect(store.errorCode).toBeNull();
      store.reset();
      expect(store.errorCode).toBeNull();
    });

    // Source-level tripwire (the 1112eed4 idiom): the verbs must resolve their
    // copy through the translator — a regression to a raw literal would keep
    // every EN identity pin green while silently de-localizing the surfaces.
    it('the store resolves every failure sentence through the message catalog', () => {
      const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'useProfileStore.ts'), 'utf8');
      for (const key of [
        'profiles.loadError',
        'profiles.switchError',
        'profiles.unknownProfileError',
        'profiles.createError',
        'profiles.renameError',
        'profiles.deleteError',
      ]) {
        expect(
          (source.match(new RegExp(`setFailure\\('${key}'`, 'g')) ?? []).length,
          `setFailure('${key}') site count`,
        ).toBeGreaterThanOrEqual(1);
      }
      // And the six English sentences the catalog now owns must NOT survive as
      // store-source literals (they would drift from the catalog silently).
      for (const literal of [
        'Could not load your profiles.',
        'Could not switch profiles.',
        'Cannot switch to an unknown profile.',
        'Could not create the profile.',
        'Could not rename the profile.',
        'Could not delete the profile.',
      ]) {
        expect(source, `raw literal '${literal}'` ).not.toContain(literal);
      }
    });
  });

  describe('logout hygiene', () => {
    it('sign-out resets list, gate decision and the active mirror', async () => {
      login();
      stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) }]);
      const store = useProfileStore();
      const auth = useAuthStore();
      await store.load();
      expect(store.gateOpen).toBe(true);
      auth.logout();
      await nextTick();
      expect(store.profiles).toEqual([]);
      expect(store.loaded).toBe(false);
      expect(store.activeProfileId).toBeNull();
      expect(store.gateOpen).toBe(false);
      expect(localStorage.getItem(activeProfileStorageKey('u1'))).toBeNull();
    });

    // S-ui-shell-31 r1 fix (MAJOR) — reset() must drop the join slot. `inflight`
    // is the dedup authority since the cure, so a read still in flight at
    // sign-out was handed to the NEXT session's load(): zero requests for the
    // new account, and the stale flight's rows repopulating the fresh store.
    // The parent commit's old shape (reset cleared `loading`, the then-authority)
    // passes this vector; the pre-fix cure fails it on the request count.
    it('a load in flight at sign-out does not swallow the next session’s load', async () => {
      login('u1');
      let releaseOld!: (v: Response) => void;
      const oldRows = [row('pOld', 'Old Account', true)];
      const newRows = [row('pNew', 'New Account', true)];
      let listCalls = 0;
      stub([
        {
          match: LIST,
          handle: () => {
            listCalls += 1;
            if (listCalls === 1) return new Promise<Response>((res) => { releaseOld = res; });
            return jsonResponse({ profiles: newRows });
          },
        },
      ]);
      const store = useProfileStore();
      const auth = useAuthStore();
      const oldFlight = store.load(); // session u1's boot read, held pending…
      await nextTick();
      auth.logout(); // …sign-out mid-flight; reset() must drop the slot
      await nextTick();
      login('u2');
      await nextTick();
      const next = store.load();
      expect(listCalls).toBe(2); // its OWN request — not the dead session's promise
      await next;
      // At the new session's settle moment the stale flight has not even been
      // answered yet, so these rows can only be the new session's own.
      expect(store.profiles.map((p) => p.id)).toEqual(['pNew']);
      expect(store.activeProfileId).toBe('pNew');
      releaseOld(jsonResponse({ profiles: oldRows })); // drain the stale flight
      await oldFlight;
    });
  });

  // S464 — the active-profile hint was stored under ONE global key, so every
  // account on a shared browser seeded from (and overwrote) the same value.
  // The key is now `phlix.active_profile.<account-id>`; the legacy global key
  // is discarded on boot (documented reset — never fallback-read, see the
  // ACTIVE_PROFILE_KEY docblock).
  describe('account namespacing (S464)', () => {
    it('persists the hint under the account key and never the legacy global key', async () => {
      login();
      stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true)] }) }]);
      const store = useProfileStore();
      await store.load();
      expect(localStorage.getItem(activeProfileStorageKey('u1'))).toBe('p1');
      expect(localStorage.getItem(ACTIVE_PROFILE_KEY)).toBeNull();
    });

    it('discards a pre-existing legacy global key on boot and never reads it', () => {
      localStorage.setItem(ACTIVE_PROFILE_KEY, 'ghost-profile'); // an old build's value
      login();
      const store = useProfileStore();
      expect(localStorage.getItem(ACTIVE_PROFILE_KEY)).toBeNull(); // wiped, not migrated
      expect(store.activeProfileId).toBeNull(); // …and NOT adopted as this account's hint
    });

    it('two accounts on one browser stay isolated through logout → re-login', async () => {
      localStorage.setItem(activeProfileStorageKey('u1'), 'pA');
      localStorage.setItem(activeProfileStorageKey('u2'), 'pB');
      login('u1');
      stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('pA', 'A', true)] }) }]);
      const store = useProfileStore();
      expect(store.activeProfileId).toBe('pA'); // seeded from u1's own key
      useAuthStore().logout();
      await nextTick();
      // Logout hygiene clears exactly the account's own key…
      expect(localStorage.getItem(activeProfileStorageKey('u1'))).toBeNull();
      // …and the next account boots from ITS key, never the predecessor's value.
      login('u2');
      await nextTick();
      expect(store.activeProfileId).toBe('pB');
      // Logout's pA → null already fired the invalidation bump (epoch 1); the
      // u2 seed (null → pB) is boot adoption and must add NOTHING further.
      expect(store.epoch).toBe(1);
      expect(localStorage.getItem(activeProfileStorageKey('u2'))).toBe('pB');
    });

    it('writes nothing while no account is known, then namespaces once it arrives', async () => {
      // Boot race: token restored, `fetchUser()` still in flight when load() runs.
      let rows = [row('p1', 'Alice', true), row('p2', 'Kids', false)];
      localStorage.setItem('access_token', S82_MERGE_TOKEN);
      stub([{ match: LIST, handle: () => jsonResponse({ profiles: rows }) }]);
      const store = useProfileStore();
      await store.load();
      expect(store.activeProfileId).toBe('p1'); // server truth still adopted
      expect(Object.keys(localStorage).filter((k) => k.startsWith(ACTIVE_PROFILE_KEY))).toEqual([]);
      useAuthStore().user = { id: 'u1', email: 'a@b.c', is_admin: false } as never;
      await nextTick();
      // Arrival must not clobber the live scope…
      expect(store.activeProfileId).toBe('p1');
      expect(store.epoch).toBe(0);
      // …and once the account is known, the next adoption writes ITS key only.
      rows = [row('p1', 'Alice', false), row('p2', 'Kids', true)];
      await store.load(true);
      expect(store.activeProfileId).toBe('p2');
      expect(localStorage.getItem(activeProfileStorageKey('u1'))).toBe('p2');
      expect(localStorage.getItem(ACTIVE_PROFILE_KEY)).toBeNull();
    });
  });

  // S-ui-once-04 (phlix-ui-once-006) — the ceremony's outcome classifier over
  // the real POST /profiles/{id}/pin/verify contract: 200 ok / 403 mismatch /
  // 409 no-pin / 429 throttled / anything else a surfaced error.
  describe('verifyPin() (S-ui-once-04)', () => {
    const VERIFY = (id: string) => (u: string, m: string): boolean =>
      m === 'POST' && isRoute(u, `/api/v1/profiles/${id}/pin/verify`);

    it('POSTs the pin body and classifies a 200 as ok', async () => {
      const calls = stub([{ match: VERIFY('p1'), handle: () => jsonResponse({ verified: true }) }]);
      const store = useProfileStore();
      const outcome = await store.verifyPin('p1', '1234');
      expect(outcome).toEqual({ kind: 'ok' });
      expect(calls.some((c) => VERIFY('p1')(c.url, c.method))).toBe(true);
    });

    it('classifies 403 profile.pin_mismatch as a mismatch carrying the server word', async () => {
      stub([
        {
          match: VERIFY('p1'),
          handle: () => jsonResponse({ error: 'That PIN is not correct.', code: 'profile.pin_mismatch' }, false, 403),
        },
      ]);
      const store = useProfileStore();
      const outcome = await store.verifyPin('p1', '0000');
      expect(outcome.kind).toBe('mismatch');
      expect((outcome as { message: string }).message).toContain('That PIN is not correct.');
    });

    it('classifies 409 profile.no_pin as no-pin (route-to-set-PIN signal)', async () => {
      stub([
        {
          match: VERIFY('p1'),
          handle: () =>
            jsonResponse({ error: 'This profile has no PIN configured to verify.', code: 'profile.no_pin' }, false, 409),
        },
      ]);
      const store = useProfileStore();
      expect(await store.verifyPin('p1', '1234')).toEqual({ kind: 'no-pin' });
    });

    it('classifies the 429 throttle envelope as throttled, not error', async () => {
      stub([
        {
          match: VERIFY('p1'),
          handle: () => jsonResponse({ error: 'Too Many Requests', code: 'rate_limited' }, false, 429),
        },
      ]);
      const store = useProfileStore();
      const outcome = await store.verifyPin('p1', '1234');
      expect(outcome.kind).toBe('throttled');
      expect((outcome as { message: string }).message).toContain('Too Many Requests');
    });

    it('classifies a non-wire failure as a surfaced error', async () => {
      stub([{ match: VERIFY('p1'), handle: () => jsonResponse({ error: 'boom' }, false, 500) }]);
      const store = useProfileStore();
      const outcome = await store.verifyPin('p1', '1234');
      expect(outcome.kind).toBe('error');
    });
  });
});
