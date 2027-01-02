/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ref, computed, nextTick, type ComputedRef } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Mock useAuthStore before importing BrowsePage (which uses it).
// This is needed because useResumeSync calls auth.client.get() for continue-watching,
// and vi.stubGlobal('fetch') doesn't work with ApiClient's bound fetch reference.
const { authGet, authState, authUser } = vi.hoisted(() => ({
  authGet: vi.fn(),
  authState: { loggedIn: true },
  // Use a plain object so tests can directly assign auth.user = { id: 'admin', is_admin: true }
  authUser: { id: '', is_admin: false } as { id: string; is_admin?: boolean },
}));
vi.mock('../stores/useAuthStore', () => ({
  useAuthStore: () => ({
    get isLoggedIn() {
      return authState.loggedIn;
    },
    get isAdmin() {
      return authUser.is_admin === true;
    },
    client: { get: authGet },
    get user() {
      return authUser;
    },
    set user(val) {
      // Keep authUser in sync when tests do auth.user = {...}
      Object.assign(authUser, val);
    },
  }),
}));

// NOTE (U-N4 regression guard): `useResumeSync` is intentionally NOT mocked here.
// The Continue Watching rail is driven by the REAL composable so this suite
// genuinely exercises the reactivity contract — a `syncResume()` that REASSIGNS
// the shared reactive ref must propagate to BrowsePage's `continueItems`. The
// composable fetches continue-watching via `auth.client.get(...)` (= `authGet`
// above), so `stubFetch`/`beforeEach` configure that call. (This test FAILS
// against the pre-fix code, where the composable reassigned a plain `let` and
// BrowsePage destructured a getter-returned array — capturing a stale empty
// reference that never updated, so the rail never showed cross-device items.)

import BrowsePage from './BrowsePage.vue';
import { focusableRegistry, setSpatialStampsEnabled } from '../directives/focusable';
import MediaRow from '../components/MediaRow.vue';
import HomeRow from '../components/HomeRow.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import MediaCard from '../components/MediaCard.vue';
import MetadataMatchModal from '../components/MetadataMatchModal.vue';
import ItemDataInspector from '../components/ItemDataInspector.vue';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useProfileStore } from '../stores/useProfileStore';
import type { MediaItem } from '../types/media-item';
import type { LibrarySummary } from '../api/libraries';
import type { PhlixAppConfig } from '../app/types';
import { isRoute, hasQuery, pathnameOf } from '../test/route-match';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import { ERROR_MESSAGES } from '../i18n/errors';

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune',
    type: 'movie',
    poster_url: null,
    genres: [],
    year: 2024,
    rating: null,
    runtime: 120,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    ...over,
  };
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

/**
 * The exact server routes this page's rails read, one constant per rail.
 *
 * Every one of them is matched through the shared {@link isRoute}: the request's
 * pathname (query stripped) must END WITH the route. Substring matching CANNOT
 * distinguish the real path from a suffix-appended one —
 * `'…/next-up-typo'.includes('…/next-up')` is `true`. Measured 2026-08-03 (#291):
 * changing the production path in `api/nextUp.ts` to
 * `/api/v1/users/me/next-up-MUTATED` left all four S37 tests GREEN, because both
 * the stub matcher and the "it hit the endpoint" assertion self-matched the
 * mutated path. #291 fixed Next Up; S193 fixed the other five here, which had the
 * identical shape.
 *
 * `endsWith` — not `===` — is required because the media base legitimately
 * PREFIXES these paths on the hub, where `useMediaApiBase` resolves to the
 * relay-proxy base and the real request is
 * `/api/v1/servers/{id}/proxy/api/v1/users/me/next-up`. An exact-equality matcher
 * was tried first and is WRONG: it silently stops matching as soon as a base is
 * set, so the request falls through to the empty default payload and the rail
 * hides for the wrong reason. Every pre-existing test mounts with base `''`, so
 * none of them would have caught that; the base-prefixed test below does.
 */
const NEXT_UP_PATH = '/api/v1/users/me/next-up';
const MOST_WATCHED_PATH = '/api/v1/media/most-watched';
const RECOMMENDATIONS_PATH = '/api/v1/me/recommendations';
const FAVORITES_PATH = '/api/v1/users/me/favorites';
/** The favorite WRITE route (`POST`/`DELETE /api/v1/media/{id}/favorite`) — the
 *  one a card's optimistic toggle answers, so a failure here is what makes the
 *  store roll its flag back (S-pages-035 / ui-pages-047). Matched as a pathname
 *  suffix, like the rails above, so a hub-proxy base still routes it. */
const FAVORITE_WRITE_SUFFIX = '/favorite';
const CONTINUE_WATCHING_PATH = '/api/v1/users/me/continue-watching';
const LIBRARIES_PATH = '/api/v1/libraries';

/**
 * Whether a fetch URL addresses the Next Up endpoint — base-prefix tolerant but
 * suffix-exact. See {@link NEXT_UP_PATH}.
 */
function isNextUpUrl(url: unknown): boolean {
  return isRoute(url, NEXT_UP_PATH);
}

const ONE_LIBRARY: LibrarySummary[] = [{ id: 'lib1', name: 'Movies', type: 'movie' }];

/** One recommendation as GET /api/v1/me/recommendations returns it (S26). */
interface UserRecommendation {
  id: string;
  title: string;
  posterUrl: string | null;
  year: number | null;
  score: number;
  reason: 'because_you_watched';
  computedAt: string;
}

/**
 * Stub fetch, branching by URL: `/api/v1/libraries` → `{ libraries }`,
 * `/api/v1/users/me/favorites` → `{ items, limit, offset }` (the favorites rail;
 * `favorites` defaults to none so the rail is hidden unless a test supplies
 * items — and it can supply a `() => MediaItem[]` so a re-fetch sees fresh data),
 * `/api/v1/users/me/continue-watching` → `{ items }` (the Continue Watching rail;
 * `continueWatching` defaults to none so the rail is hidden unless a test supplies
 * items — items can include `position_ticks` for resume position),
 * any other `/api/v1/media` rail fetch → `{ items, total }`. `libraryError`
 * rejects the library-list request specifically.
 */
function stubFetch(
  opts: {
    libraries?: LibrarySummary[];
    media?: { items: MediaItem[]; total: number };
    favorites?: MediaItem[] | (() => MediaItem[]);
    /** Recommended rail payload (S26). Defaults to empty, hiding the rail unless
     *  a test supplies items — mirrors the favorites/continue-watching defaults. */
    recommendations?: UserRecommendation[];
    /** Most Watched rail payload (S32) — GET /api/v1/media/most-watched returns
     *  `{ items, total, limit, offset }` with items already shaped as MediaItems
     *  (server-side MediaItemShaper). Defaults to empty, hiding the rail unless a
     *  test supplies items — mirrors the recommendations/favorites defaults. */
    mostWatched?: MediaItem[];
    /** Next Up rail payload (S37) — GET /api/v1/users/me/next-up returns
     *  `{ items }` with items already shaped as MediaItems (server-side
     *  MediaItemShaper; a superset of the CW shape adding series_id/series_name,
     *  position_ticks/duration_ticks = 0) and NO per-user `user_data`. Defaults to
     *  empty, hiding the rail unless a test supplies items — mirrors the siblings. */
    nextUp?: MediaItem[];
    /** Reject the Next Up request (network failure), driving BrowsePage's
     *  `nextUpError` branch so the rail must stay hidden rather than render an
     *  empty shell.
     *
     *  Accepts a THUNK, evaluated per request (like `favorites`), so one stub can
     *  succeed and then fail. That matters because `ApiClient` binds
     *  `globalThis.fetch` once in its constructor (`client.ts:499`,
     *  `options.fetchImpl ?? globalThis.fetch.bind(globalThis)`) and BrowsePage
     *  MEMOIZES `nextUpClient`: re-calling `stubFetch` mid-test installs a new
     *  global fetch that the already-constructed client will never call, so a
     *  reload would silently keep hitting the FIRST stub. */
    nextUpError?: boolean | (() => boolean);
    /** Continue Watching items with optional position_ticks for resume position.
     *  Defaults to empty, hiding the Continue Watching rail unless supplied.
     *  Items carry an extra `position_ticks` field (the resume payload shape,
     *  see useResumeSync) on top of the list-row MediaItem fields. */
    continueWatching?: Array<MediaItem & { position_ticks?: number }>;
    libraryError?: boolean;
    /** Reject the favorite WRITE (`/api/v1/media/{id}/favorite`) so the store's
     *  optimistic flip rolls back while the page sits mounted — drives the
     *  S-pages-035 (ui-pages-047) revert-refetch leg. */
    favoriteWriteError?: boolean;
    /** Reject the library-list request with a hub-style 503 `{error, code}` body
     *  (drives the relay-code → actionable-message mapping in BrowsePage). */
    library503?: { error: string; code: string };
  } = {},
) {
  const libraries = opts.libraries ?? ONE_LIBRARY;
  const mediaBody = opts.media ?? { items: [], total: 0 };
  const favoritesOf = (): MediaItem[] =>
    typeof opts.favorites === 'function' ? opts.favorites() : (opts.favorites ?? []);
  const continueWatchingItems = opts.continueWatching ?? [];
  const recommendations = opts.recommendations ?? [];
  const mostWatched = opts.mostWatched ?? [];
  const nextUp = opts.nextUp ?? [];
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    // Suffix-exact, base-tolerant (not substring) — see NEXT_UP_PATH: a substring
    // match makes a suffix-appended production path indistinguishable from the real
    // one, while `===` would break under a non-empty media base.
    if (isNextUpUrl(u)) {
      const fails =
        typeof opts.nextUpError === 'function' ? opts.nextUpError() : opts.nextUpError === true;
      if (fails) return Promise.reject(new Error('next-up offline'));
      return Promise.resolve(jsonResponse({ items: nextUp }));
    }
    if (isRoute(u, MOST_WATCHED_PATH)) {
      return Promise.resolve(
        jsonResponse({ items: mostWatched, total: mostWatched.length, limit: 20, offset: 0 }),
      );
    }
    if (isRoute(u, RECOMMENDATIONS_PATH)) {
      return Promise.resolve(jsonResponse({ recommendations }));
    }
    if (isRoute(u, FAVORITES_PATH)) {
      const items = favoritesOf();
      return Promise.resolve(jsonResponse({ items, limit: 24, offset: 0 }));
    }
    // A pathname SUFFIX (not isRoute) — the item id sits mid-path, so there is no
    // fixed absolute route to suffix-match here.
    if (opts.favoriteWriteError && pathnameOf(u).endsWith(FAVORITE_WRITE_SUFFIX)) {
      return Promise.reject(new Error('favorite write offline'));
    }
    if (isRoute(u, CONTINUE_WATCHING_PATH)) {
      // Return items with position_ticks for resume position
      const items = continueWatchingItems.map((item) => ({
        ...item,
        position_ticks: (item as MediaItem & { position_ticks?: number }).position_ticks ?? 0,
      }));
      return Promise.resolve(jsonResponse({ items }));
    }
    if (isRoute(u, LIBRARIES_PATH)) {
      if (opts.libraryError) return Promise.reject(new Error('library list offline'));
      if (opts.library503) return Promise.resolve(errorResponse(503, opts.library503));
      return Promise.resolve(jsonResponse({ libraries }));
    }
    return Promise.resolve(jsonResponse(mediaBody));
  });
  vi.stubGlobal('fetch', fn);

  // Drive the REAL useResumeSync via the mocked auth client (U-N4). The
  // composable fetches continue-watching through `auth.client.get` (= authGet),
  // NOT the global fetch, so route that call to the configured items (carrying
  // their position_ticks) and everything else to an empty payload.
  authGet.mockImplementation((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, CONTINUE_WATCHING_PATH)) {
      return Promise.resolve({
        items: continueWatchingItems.map((item) => ({
          ...item,
          position_ticks:
            (item as MediaItem & { position_ticks?: number }).position_ticks ?? 0,
        })),
      });
    }
    return Promise.resolve({});
  });

  return fn;
}

/** A non-2xx JSON response (so ApiClient throws an ApiError carrying `body`). */
function errorResponse(status: number, body: unknown): Response {
  return {
    ok: false,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

/**
 * Like {@link stubFetch} but a `parentId=` request (the series-children fetch
 * that `resolvePlayable` issues for a series Play) returns `episodes`; the
 * library list + plain rail media still resolve normally. Used by the Feature 9
 * series-resolve tests.
 */
function stubSeriesFetch(episodes: MediaItem[]) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, FAVORITES_PATH)) {
      return Promise.resolve(jsonResponse({ items: [], limit: 24, offset: 0 }));
    }
    if (isRoute(u, LIBRARIES_PATH)) {
      return Promise.resolve(jsonResponse({ libraries: ONE_LIBRARY }));
    }
    // A QUERY key, not a path suffix — see `hasQuery`. The series-children fetch
    // is `GET /api/v1/media?parentId=<id>` (useSeriesSeasons), i.e. the SAME route
    // as the plain rail fetch, so only the parameter distinguishes it and forcing
    // it through `isRoute` would be wrong.
    if (hasQuery(u, 'parentId')) {
      return Promise.resolve(jsonResponse({ items: episodes, total: episodes.length }));
    }
    return Promise.resolve(jsonResponse({ items: [], total: 0 }));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/**
 * Like {@link stubSeriesFetch} but the `parentId=` children fetch never
 * resolves: `server` answers with a 500 whose body is raw server text and NO
 * registered `{error, code}` slot; `network` rejects with the TypeError fetch
 * throws offline (ApiClient wraps it into a friendly NetworkError). Backs the
 * S-ui-pages-08 (phlix-ui-pages-048) transport-error-classification legs.
 */
function failingSeriesFetch(mode: 'server' | 'network') {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, FAVORITES_PATH)) {
      return Promise.resolve(jsonResponse({ items: [], limit: 24, offset: 0 }));
    }
    if (isRoute(u, LIBRARIES_PATH)) {
      return Promise.resolve(jsonResponse({ libraries: ONE_LIBRARY }));
    }
    if (hasQuery(u, 'parentId')) {
      if (mode === 'server') {
        return Promise.resolve(errorResponse(500, { error: 'SQLSTATE[HY000] base table exploded' }));
      }
      return Promise.reject(new TypeError('Failed to fetch'));
    }
    return Promise.resolve(jsonResponse({ items: [], total: 0 }));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/**
 * A series-children fetch whose `parentId=` response is held open until
 * `resolveWith(episodes)` is called — lets a test start a slow series resolve,
 * supersede it with a second Play, then complete the stale one and assert it
 * never navigated.
 */
function deferredSeriesFetch() {
  let release!: (eps: MediaItem[]) => void;
  const gate = new Promise<MediaItem[]>((res) => {
    release = res;
  });
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, FAVORITES_PATH)) {
      return Promise.resolve(jsonResponse({ items: [], limit: 24, offset: 0 }));
    }
    if (isRoute(u, LIBRARIES_PATH)) {
      return Promise.resolve(jsonResponse({ libraries: ONE_LIBRARY }));
    }
    // A QUERY key, not a path suffix — see `stubSeriesFetch`.
    if (hasQuery(u, 'parentId')) {
      return gate.then((eps) => jsonResponse({ items: eps, total: eps.length }));
    }
    return Promise.resolve(jsonResponse({ items: [], total: 0 }));
  });
  vi.stubGlobal('fetch', fn);
  return { fn, resolveWith: (eps: MediaItem[]) => release(eps) };
}

/** One recommendation row as `GET /api/v1/me/recommendations` returns it (S26). */
function recRow(id: string, title: string): UserRecommendation {
  return {
    id,
    title,
    posterUrl: null,
    year: 2024,
    score: 0.9,
    reason: 'because_you_watched',
    computedAt: '2026-11-30T00:00:00Z',
  };
}

/**
 * Deferred rail loads for the S-ui-pages-02 supersession tests
 * (phlix-ui-pages-006): every per-user/per-base rail request is held PENDING
 * until the test releases it, so a test can (a) start a rail load on the OLD
 * scope, (b) fire the scope change (profile `epoch` swap / `apiBase` switch)
 * that must supersede it, (c) resolve the NEWER request and assert its items
 * render, then (d) land the OLDER in-flight response late and assert it
 * CANNOT write. `latest` pops the newest pending request, `oldest` the first
 * (mount-scope) one. Response bodies mirror `stubFetch`'s wire shapes. The
 * library list and any other media request resolve immediately like the
 * sibling deferred harness above, so only the rails race.
 */
function deferredRailsFetch() {
  type Release = (res: Response) => void;
  const pending: Record<'favorites' | 'nextUp' | 'recommendations' | 'mostWatched', Release[]> = {
    favorites: [],
    nextUp: [],
    recommendations: [],
    mostWatched: [],
  };
  const hold = (key: keyof typeof pending): Promise<Response> =>
    new Promise<Response>((res) => {
      pending[key].push(res);
    });
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, FAVORITES_PATH)) return hold('favorites');
    if (isNextUpUrl(u)) return hold('nextUp');
    if (isRoute(u, RECOMMENDATIONS_PATH)) return hold('recommendations');
    if (isRoute(u, MOST_WATCHED_PATH)) return hold('mostWatched');
    if (isRoute(u, LIBRARIES_PATH)) return Promise.resolve(jsonResponse({ libraries: ONE_LIBRARY }));
    return Promise.resolve(jsonResponse({ items: [], total: 0 }));
  });
  vi.stubGlobal('fetch', fn);
  const take = (key: keyof typeof pending, fromEnd: boolean): Release | undefined =>
    fromEnd ? pending[key].pop() : pending[key].shift();
  const bodies: Record<keyof typeof pending, (items: unknown[]) => unknown> = {
    favorites: (items) => ({ items, limit: 24, offset: 0 }),
    nextUp: (items) => ({ items }),
    recommendations: (items) => ({ recommendations: items }),
    mostWatched: (items) => ({ items, total: items.length, limit: 20, offset: 0 }),
  };
  const release = (key: keyof typeof pending, items: unknown[], fromEnd: boolean): void => {
    take(key, fromEnd)?.(jsonResponse(bodies[key](items)));
  };
  return {
    fn,
    /** How many held requests each rail currently has in flight, per rail. */
    counts: () => ({
      favorites: pending.favorites.length,
      nextUp: pending.nextUp.length,
      recommendations: pending.recommendations.length,
      mostWatched: pending.mostWatched.length,
    }),
    /** Resolve the MOST RECENT held request per rail (the scope-change reload). */
    latest: {
      favorites: (items: MediaItem[]) => release('favorites', items, true),
      nextUp: (items: MediaItem[]) => release('nextUp', items, true),
      recommendations: (recs: UserRecommendation[]) => release('recommendations', recs, true),
      mostWatched: (items: MediaItem[]) => release('mostWatched', items, true),
    },
    /** Resolve the OLDEST held request per rail (the mount-scope / pre-switch one). */
    oldest: {
      favorites: (items: MediaItem[]) => release('favorites', items, false),
      nextUp: (items: MediaItem[]) => release('nextUp', items, false),
      recommendations: (recs: UserRecommendation[]) => release('recommendations', recs, false),
      mostWatched: (items: MediaItem[]) => release('mostWatched', items, false),
    },
  };
}

function makeRouter(withMedia = false): Router {
  const stub = { template: '<div />' };
  const routes = [
    { path: '/app', name: 'browse', component: stub },
    { path: '/app/player/:id', name: 'player', component: stub },
    { path: '/app/library/:id', name: 'library', component: stub },
  ];
  if (withMedia) routes.push({ path: '/app/media/:id', name: 'media', component: stub });
  return createRouter({ history: createMemoryHistory(), routes });
}

function mountPage(
  opts: {
    config?: Partial<PhlixAppConfig>;
    router?: Router;
    /** Override the provided `apiBase`. `useMediaApiBase` accepts a plain string
     *  OR a `ComputedRef<string>` (the hub's relay-proxy base, which changes when
     *  the selected server changes); passing a ref-backed computed here is what
     *  lets a test drive BrowsePage's `watch(apiBase, load)` RELOAD path. */
    apiBase?: string | ComputedRef<string>;
  } = {},
) {
  const router = opts.router ?? makeRouter();
  const config: PhlixAppConfig = { app: 'server', apiBase: '', ...opts.config };
  return mount(BrowsePage, {
    global: {
      plugins: [router],
      provide: { apiBase: opts.apiBase ?? config.apiBase, phlixConfig: config },
    },
  });
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  // HomeRow loads eagerly without an IntersectionObserver (SSR/jsdom path).
  vi.stubGlobal('IntersectionObserver', undefined);
  // S-pages-021 (ui-pages-027): the mount fan-out now defers to
  // `requestIdleCallback`, which jsdom does not implement. Idle callbacks run on
  // the MICROTASK queue here so the 56 pre-existing tests keep their contract —
  // a single `await flushPromises()` (whose `setImmediate` is a macrotask) still
  // sees every rail, and the mount-time `syncResume()` still self-heals the
  // shared continue-watching ref. A macrotask fallback would race
  // `flushPromises` for no reason a browser has. The deferral itself is pinned
  // by the S-pages-021 block at the end of this file, which CAPTURES the
  // callback instead of letting this stub run it.
  vi.stubGlobal('requestIdleCallback', (cb: IdleRequestCallback): number => {
    queueMicrotask(() => cb({ didTimeout: false, timeRemaining: () => 0 }));
    return 0;
  });
  vi.stubGlobal('cancelIdleCallback', (): void => {});
  // Real useResumeSync reads auth.client.get; default to an empty payload so a
  // mount without configured continue-watching clears the shared module ref
  // (self-heals any items retained from a prior test). stubFetch overrides this.
  authState.loggedIn = true;
  authGet.mockReset();
  authGet.mockResolvedValue({});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function continueRow(w: ReturnType<typeof mountPage>) {
  return w.findAllComponents(MediaRow).find((c) => c.props('title') === 'Continue watching');
}

function favoritesRow(w: ReturnType<typeof mountPage>) {
  // S07: the favorites rail is now displayed under the title "My list" (label-only
  // rename; the underlying favorites store/API/client are unchanged).
  return w.findAllComponents(MediaRow).find((c) => c.props('title') === 'My list');
}

function recommendedRow(w: ReturnType<typeof mountPage>) {
  // S26: the Recommended rail reuses the existing recommendations endpoint.
  return w.findAllComponents(MediaRow).find((c) => c.props('title') === 'Recommended');
}

function mostWatchedRow(w: ReturnType<typeof mountPage>) {
  // S32: the Most Watched rail reuses the existing GET /api/v1/media/most-watched
  // endpoint (S31; GLOBAL server-wide trending aggregate).
  return w.findAllComponents(MediaRow).find((c) => c.props('title') === 'Most watched');
}

function nextUpRow(w: ReturnType<typeof mountPage>) {
  // S37: the Next Up rail consumes GET /api/v1/users/me/next-up (S36; per-user
  // next-unwatched-episode picks), positioned immediately after Continue Watching.
  return w.findAllComponents(MediaRow).find((c) => c.props('title') === 'Next up');
}

describe('BrowsePage — per-library sections', () => {
  it('renders one HomeRow per library, titled by library name', async () => {
    stubFetch({
      libraries: [
        { id: 'lib1', name: 'Movies', type: 'movie', display_order: 0 },
        { id: 'lib2', name: 'TV', type: 'series', display_order: 1 },
        { id: 'lib3', name: 'Anime', type: 'series', display_order: 2 },
      ],
    });
    const w = mountPage();
    await flushPromises();
    const rows = w.findAllComponents(HomeRow);
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => r.props('row').title)).toEqual(['Movies', 'TV', 'Anime']);
    // each rail is scoped to its library and asks for top-level items only
    // (so a series library's rail shows shows, not a flat dump of episodes)
    expect(rows[0].props('row').query).toEqual({ libraryId: 'lib1', topLevel: true });
  });

  it('also renders configured home rows alongside the library rails', async () => {
    stubFetch({ libraries: ONE_LIBRARY });
    const w = mountPage({
      config: { homeRows: [{ id: 'r1', title: 'Recently Added' }] },
    });
    await flushPromises();
    const titles = w.findAllComponents(HomeRow).map((r) => r.props('row').title);
    // configured row(s) first, then one per library
    expect(titles).toEqual(['Recently Added', 'Movies']);
  });

  it('keeps the #toolbar-extra slot', () => {
    stubFetch();
    const w = mount(BrowsePage, {
      global: { plugins: [makeRouter()], provide: { apiBase: '', phlixConfig: { app: 'server', apiBase: '' } } },
      slots: { 'toolbar-extra': '<button class="extra">x</button>' },
    });
    expect(w.find('.browse-toolbar .extra').exists()).toBe(true);
    w.unmount();
  });
});

describe('BrowsePage — empty + error', () => {
  it('shows an empty state when there are no libraries', async () => {
    stubFetch({ libraries: [] });
    const w = mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('No libraries yet');
    expect(w.findAllComponents(HomeRow)).toHaveLength(0);
  });

  it('shows the canonical error EmptyState + working retry when the library list fails', async () => {
    const fn = stubFetch({ libraryError: true });
    const w = mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toContain('library list offline');
    // Retry re-requests the library list.
    const callsBefore = fn.mock.calls.length;
    await empty.find('button').trigger('click');
    await flushPromises();
    expect(fn.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it('maps a hub relay 503 to the actionable "relay not connected" EmptyState', async () => {
    stubFetch({
      library503: { error: 'Relay tunnel unavailable', code: 'server.relay_unavailable' },
    });
    const w = mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('Server relay not connected');
    expect(empty.text()).toContain("secure relay tunnel isn’t connected");
  });

  it('maps a hub server.offline 503 to the "Server offline" EmptyState', async () => {
    stubFetch({ library503: { error: 'Server is offline.', code: 'server.offline' } });
    const w = mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.props('title')).toBe('Server offline');
  });
});

describe('BrowsePage — Continue Watching', () => {
  it('renders Continue Watching items from the sync payload regardless of loaded rails', async () => {
    // U-N4: Continue Watching items come from the server sync payload (via
    // continueWatchingItems), not from resolving against loaded rails. A title
    // paused on another device shows even if not in any rail.
    stubFetch({
      libraries: ONE_LIBRARY,
      // Media items are NOT required for Continue Watching in the new behavior
      media: { items: [media({ id: 'other', name: 'Other Title' })], total: 1 },
      // continueWatching items come from GET /api/v1/users/me/continue-watching
      continueWatching: [{ ...media({ id: 'a', name: 'Resumed', type: 'movie' }), position_ticks: 600_000_000 }],
    });
    const w = mountPage();
    await flushPromises();
    const row = continueRow(w);
    expect(row).toBeTruthy();
    expect(row!.props('items')).toHaveLength(1);
    expect((row!.props('items') as MediaItem[])[0].id).toBe('a');
  });

  it('hides Continue Watching when the resume map is empty', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'a' })], total: 1 } });
    const w = mountPage();
    await flushPromises();
    expect(continueRow(w)).toBeUndefined();
  });

  it('does not list a resumed id absent from the loaded rail items', async () => {
    localStorage.setItem('phlix.resume', JSON.stringify({ ghost: 600 }));
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'a' })], total: 1 } });
    const w = mountPage();
    await flushPromises();
    expect(continueRow(w)).toBeUndefined();
  });
});

describe('BrowsePage — Favorites row (Feature 17.5)', () => {
  it('renders a "Favorites" rail with the favorited items from listFavorites()', async () => {
    stubFetch({
      libraries: ONE_LIBRARY,
      favorites: [media({ id: 'f1', name: 'Favorited Movie' }), media({ id: 'f2', name: 'Another Fave' })],
    });
    const w = mountPage();
    await flushPromises();
    const row = favoritesRow(w);
    expect(row).toBeTruthy();
    const items = row!.props('items') as MediaItem[];
    expect(items.map((i) => i.id)).toEqual(['f1', 'f2']);
  });

  it('placed immediately after Continue Watching', async () => {
    // U-N4: Continue Watching comes from the sync payload, Favorites follows it
    stubFetch({
      libraries: ONE_LIBRARY,
      // Item 'a' is in continueWatching (not in media items), showing that
      // Continue Watching works even when the title is not in any loaded rail
      continueWatching: [{ ...media({ id: 'a', name: 'Resumed', type: 'movie' }), position_ticks: 600_000_000 }],
      favorites: [media({ id: 'f1', name: 'Favorited Movie' })],
    });
    const w = mountPage();
    await flushPromises();
    const titles = w.findAllComponents(MediaRow).map((r) => r.props('title'));
    const ci = titles.indexOf('Continue watching');
    const fav = titles.indexOf('My list'); // S07: favorites rail now titled "My list"
    expect(ci).toBeGreaterThanOrEqual(0);
    expect(fav).toBe(ci + 1);
  });

  it('hides the Favorites rail when there are no favorites', async () => {
    stubFetch({ libraries: ONE_LIBRARY, favorites: [] });
    const w = mountPage();
    await flushPromises();
    expect(favoritesRow(w)).toBeUndefined();
  });

  it('hydrates the favorites store from the fetched items', async () => {
    stubFetch({
      libraries: ONE_LIBRARY,
      favorites: [media({ id: 'f1', name: 'Fave', user_data: { favorite: true, rating: 7 } })],
    });
    const w = mountPage();
    const userItemData = useUserItemDataStore();
    await flushPromises();
    expect(favoritesRow(w)).toBeTruthy();
    expect(userItemData.isFavorite('f1')).toBe(true);
    expect(userItemData.get('f1').rating).toBe(7);
  });

  it('patches favoriteItems in-place when onWatchlist is called (no refetch)', async () => {
    // U-N5: onWatchlist patches favoriteItems locally instead of refetching.
    // The MediaCard already toggled the store optimistically before emitting
    // `watchlist`. onWatchlist reads userItemData.isFavorite(id) and patches
    // favoriteItems in-place: adding the item if favorite=true, removing it if false.
    const fav = (id: string, name: string) =>
      media({ id, name, user_data: { favorite: true, rating: null } });
    stubFetch({
      libraries: ONE_LIBRARY,
      favorites: [fav('f1', 'Keep'), fav('f2', 'Drop')],
    });
    const w = mountPage();
    const userItemData = useUserItemDataStore();
    await flushPromises();

    // Both seeded into the store + rendered in the rail.
    expect((favoritesRow(w)!.props('items') as MediaItem[]).map((i) => i.id)).toEqual(['f1', 'f2']);
    expect(userItemData.isFavorite('f1')).toBe(true);
    expect(userItemData.isFavorite('f2')).toBe(true);

    // Simulate MediaCard's optimistic toggle + watchlist relay: toggle f2 off,
    // then emit `watchlist` from the favorites MediaRow so BrowsePage.onWatchlist
    // receives it and patches favoriteItems in-place.
    const favRow = favoritesRow(w)!;
    await userItemData.toggleFavorite('f2', '');
    await flushPromises();
    // Pass the item without user_data.favorite — onWatchlist reads the store.
    favRow.vm.$emit('watchlist', media({ id: 'f2', name: 'Drop' }));
    await flushPromises();

    const items = favoritesRow(w)!.props('items') as MediaItem[];
    expect(items.map((i) => i.id)).toEqual(['f1']);
    // The store reflects the unfavorite state.
    expect(userItemData.isFavorite('f2')).toBe(false);
  });

  it('hides the favorites rail when onWatchlist removes the last item', async () => {
    // U-N5: onWatchlist locally removes the item; when favoriteItems becomes
    // empty, showFavorites computed flips and the rail v-if hides it.
    // Note: f1 must be in media response so userItemData.get('f1') is hydrated
    // (loadFavorites only populates favoriteItems, not userItemData store).
    stubFetch({
      libraries: ONE_LIBRARY,
      media: { items: [media({ id: 'f1', name: 'Only Fave', user_data: { favorite: true, rating: null } })], total: 1 },
      favorites: [media({ id: 'f1', name: 'Only Fave', user_data: { favorite: true, rating: null } })],
    });
    const w = mountPage();
    const userItemData = useUserItemDataStore();
    await flushPromises();
    expect(favoritesRow(w)).toBeTruthy();
    // Confirm userItemData is hydrated so toggleFavorite flips correctly.
    expect(userItemData.isFavorite('f1')).toBe(true);

    // Simulate MediaCard's toggle + watchlist relay: emit from the MediaRow.
    const favRow = favoritesRow(w)!;
    await userItemData.toggleFavorite('f1', '');
    await flushPromises();
    // Pass the item without user_data.favorite — onWatchlist reads the store.
    favRow.vm.$emit('watchlist', media({ id: 'f1', name: 'Only Fave' }));
    await flushPromises();

    expect(favoritesRow(w)).toBeUndefined();
  });
});

/**
 * S-pages-035 (finding ui-pages-047) — the two halves of the fix.
 *
 * (1) The `appliedItem` broadcast used to reach ONLY the two HomeRow groups; the
 * five page-owned `MediaRow` rails (Continue Watching / Next Up / Favorites /
 * Recommended / Most Watched) render their own refs and never received it, so an
 * admin poster fix appeared on the library rails while the same card stayed
 * stale on these until a remount. They are now bound, and `MediaRow`
 * reconciles the broadcast at render (its list belongs to the caller, so — unlike
 * HomeRow, which owns what it fetched — it never writes back).
 *
 * (2) `onWatchlist` patches `favoriteItems` from the store's OPTIMISTIC flag.
 * When the store later rolls that flag back (its `addFavorite`/
 * `removeFavorite` write failed) nothing reached the page, so the rail kept
 * showing the reverted state until remount. The page now records what each
 * patch asserted and re-reads the rail when the store contradicts it.
 */
describe('BrowsePage — applied-item reaches every rail (S-pages-035)', () => {
  // The hoisted auth mock's `user` is a MODULE-level object that no beforeEach
  // resets, and `usePlayerStore` scopes its resume storage by user id
  // (`phlix.resume#<id>` vs the bare `phlix.resume` — see `resumeScopeOf`). So an
  // admin flip here leaks the storage scope into every later test in the file:
  // the card-actions resume test, which seeds the BARE key, then reads an empty
  // map and plays the first episode instead of the resumed one. Restore it for
  // this block (the modal is `v-if="auth.isAdmin"`, so the flip is unavoidable).
  afterEach(() => {
    authUser.id = '';
    authUser.is_admin = false;
  });
  it('binds the broadcast on all five MediaRow rails and refreshes their cards', async () => {
    stubFetch({
      libraries: ONE_LIBRARY,
      media: { items: [media({ id: 'p1', name: 'Old Name' })], total: 1 },
      favorites: [media({ id: 'p1', name: 'Old Name' })],
      nextUp: [media({ id: 'p1', name: 'Old Name' })],
      recommendations: [recRow('p1', 'Old Name')],
      mostWatched: [media({ id: 'p1', name: 'Old Name' })],
      continueWatching: [
        { ...media({ id: 'p1', name: 'Old Name', type: 'movie' }), position_ticks: 600_000_000 },
      ],
    });
    const w = mountPage();
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true };
    await flushPromises();

    const rails = [continueRow, nextUpRow, favoritesRow, recommendedRow, mostWatchedRow];
    // Every rail is on screen carrying the pre-match card.
    const found = rails.map((find) => find(w));
    found.forEach((rail) => expect(rail).toBeTruthy());
    const names = () =>
      w.findAllComponents(MediaCard).map((c) => (c.props('item') as MediaItem).name);
    expect(names().filter((n) => n === 'Old Name')).toHaveLength(6); // 5 rails + the library rail

    found.forEach((rail) => expect(rail!.props('appliedItem')).toBeNull());
    w.findComponent(MetadataMatchModal).vm.$emit(
      'applied',
      media({ id: 'p1', name: 'New Name', poster_url: 'https://img/new.jpg' }),
    );
    await flushPromises();

    // (a) the prop is bound on each of the five, not just the HomeRows …
    rails.forEach((find) => expect(find(w)!.props('appliedItem')).not.toBeNull());
    // … and (b) the patched card renders everywhere without a remount.
    const after = names();
    expect(after).toContain('New Name');
    expect(after).not.toContain('Old Name');
  });

  it('leaves a rail that does not own the id untouched', async () => {
    stubFetch({
      libraries: ONE_LIBRARY,
      favorites: [media({ id: 'f1', name: 'Fave' })],
    });
    const w = mountPage();
    useAuthStore().user = { id: 'admin', is_admin: true };
    await flushPromises();

    w.findComponent(MetadataMatchModal).vm.$emit(
      'applied',
      media({ id: 'elsewhere', name: 'Someone Else' }),
    );
    await flushPromises();

    const items = favoritesRow(w)!.props('items') as MediaItem[];
    expect(items.map((i) => i.id)).toEqual(['f1']);
    expect(
      w.findAllComponents(MediaCard).map((c) => (c.props('item') as MediaItem).name),
    ).not.toContain('Someone Else');
  });
});

describe('BrowsePage — favorites rail re-reads on a store revert (S-pages-035)', () => {
  it('refetches favoriteItems when the store rolls the optimistic flag back', async () => {
    // The card's favorite write FAILS, so the store reverts to the last
    // server-confirmed value (favorite=true). onWatchlist has already removed the
    // row locally on the optimistic `false`; the revert must re-read the rail
    // rather than leave it wrong until remount.
    const seeded = media({ id: 'f2', name: 'Keep Me', user_data: { favorite: true, rating: null } });
    const fn = stubFetch({
      libraries: ONE_LIBRARY,
      favorites: [seeded],
      favoriteWriteError: true,
    });
    const w = mountPage();
    const userItemData = useUserItemDataStore();
    await flushPromises();
    expect((favoritesRow(w)!.props('items') as MediaItem[]).map((i) => i.id)).toEqual(['f2']);
    const favoritesCalls = () => fn.mock.calls.filter(([u]) => isRoute(u, FAVORITES_PATH)).length;
    const callsAfterMount = favoritesCalls();
    expect(callsAfterMount).toBe(1);

    // MediaCard.onFavorite's exact ordering: fire the optimistic store toggle,
    // then re-emit `watchlist` synchronously while that optimistic flag is set.
    void userItemData.toggleFavorite('f2', '');
    favoritesRow(w)!.vm.$emit('watchlist', media({ id: 'f2', name: 'Keep Me' }));
    await flushPromises();

    // The rollback restored the server truth (favorite) and the page re-read.
    expect(userItemData.isFavorite('f2')).toBe(true);
    expect(favoritesCalls()).toBeGreaterThan(callsAfterMount);
    expect((favoritesRow(w)!.props('items') as MediaItem[]).map((i) => i.id)).toContain('f2');
  });

  it('does NOT refetch when the optimistic write is confirmed (patch stays)', async () => {
    // The other arm: the store's flip stands (no revert), so the U-N5 local patch
    // must stay a single in-place edit — no gratuitous re-fetch.
    const fav = media({ id: 'f9', name: 'Drop Me', user_data: { favorite: true, rating: null } });
    const fn = stubFetch({ libraries: ONE_LIBRARY, favorites: [fav] });
    const w = mountPage();
    const userItemData = useUserItemDataStore();
    await flushPromises();

    const callsAfterMount = fn.mock.calls.filter(([u]) => isRoute(u, FAVORITES_PATH)).length;
    void userItemData.toggleFavorite('f9', '');
    favoritesRow(w)!.vm.$emit('watchlist', media({ id: 'f9', name: 'Drop Me' }));
    await flushPromises();

    expect(userItemData.isFavorite('f9')).toBe(false);
    expect(favoritesRow(w)).toBeUndefined();
    expect(fn.mock.calls.filter(([u]) => isRoute(u, FAVORITES_PATH)).length).toBe(callsAfterMount);
  });
});

describe('BrowsePage — Recommended row (S26)', () => {
  it('renders a "Recommended" rail with items from GET /api/v1/me/recommendations', async () => {
    const fn = stubFetch({
      libraries: ONE_LIBRARY,
      recommendations: [
        {
          id: 'rec1',
          title: 'Because You Watched Dune',
          posterUrl: null,
          year: 2024,
          score: 0.9,
          reason: 'because_you_watched',
          computedAt: '2026-07-23T00:00:00Z',
        },
        {
          id: 'rec2',
          title: 'Another Pick',
          posterUrl: 'https://img/rec2.jpg',
          year: 2023,
          score: 0.7,
          reason: 'because_you_watched',
          computedAt: '2026-07-23T00:00:00Z',
        },
      ],
    });
    const w = mountPage();
    await flushPromises();
    const row = recommendedRow(w);
    expect(row).toBeTruthy();
    const items = row!.props('items') as MediaItem[];
    expect(items.map((i) => i.id)).toEqual(['rec1', 'rec2']);
    expect(items[0].name).toBe('Because You Watched Dune');
    // It reused the EXISTING recommendations endpoint (no backend change).
    expect(
      fn.mock.calls.some(([u]) => isRoute(u, RECOMMENDATIONS_PATH)),
    ).toBe(true);
  });

  it('hides the Recommended rail when there are no recommendations', async () => {
    stubFetch({ libraries: ONE_LIBRARY, recommendations: [] });
    const w = mountPage();
    await flushPromises();
    expect(recommendedRow(w)).toBeUndefined();
  });
});

describe('BrowsePage — Most Watched row (S32)', () => {
  it('renders a "Most Watched" rail with items from GET /api/v1/media/most-watched', async () => {
    const fn = stubFetch({
      libraries: ONE_LIBRARY,
      // The endpoint returns items already shaped as MediaItems (server-side
      // MediaItemShaper), so no client-side field remapping — identity mapping.
      mostWatched: [
        media({ id: 'mw1', name: 'Most Popular' }),
        media({ id: 'mw2', name: 'Runner Up' }),
      ],
    });
    const w = mountPage();
    await flushPromises();
    const row = mostWatchedRow(w);
    expect(row).toBeTruthy();
    const items = row!.props('items') as MediaItem[];
    expect(items.map((i) => i.id)).toEqual(['mw1', 'mw2']);
    expect(items[0].name).toBe('Most Popular');
    // It reused the EXISTING most-watched endpoint (no backend change).
    expect(
      fn.mock.calls.some(([u]) => isRoute(u, MOST_WATCHED_PATH)),
    ).toBe(true);
  });

  it('hides the Most Watched rail when there is nothing watched yet', async () => {
    stubFetch({ libraries: ONE_LIBRARY, mostWatched: [] });
    const w = mountPage();
    await flushPromises();
    expect(mostWatchedRow(w)).toBeUndefined();
  });

  it('does NOT overwrite existing useUserItemDataStore entries (no state-wipe race)', async () => {
    // Regression (Fixer): loadMostWatched must NEVER write to useUserItemDataStore.
    // Most-watched rows carry NO per-user `user_data` (MostWatchedController shapes
    // rows with no user context — same as Recommended), so calling `hydrate` on them
    // would REPLACE a correct store entry with all-false defaults, transiently wiping
    // the favorite heart / watched badge / rating for an item that is BOTH a favorite
    // (or watched/rated) AND globally most-watched. Mirrors the Recommended sibling,
    // which never hydrates. Pre-fix (the copied `hydrate` call) these assertions fail.
    const userItemData = useUserItemDataStore();
    // Seed the store as Favorites / Continue-Watching / a detail visit legitimately
    // would: this item is a favorite, watched, and rated.
    userItemData.hydrate(
      media({ id: 'mw1', user_data: { favorite: true, watched: true, rating: 9 } }),
    );
    expect(userItemData.isFavorite('mw1')).toBe(true);

    // The Most Watched endpoint returns the SAME id with NO user_data.
    stubFetch({
      libraries: ONE_LIBRARY,
      mostWatched: [media({ id: 'mw1', name: 'Most Popular' })],
    });
    const w = mountPage();
    await flushPromises();

    // The rail rendered the item (confirms loadMostWatched actually ran)...
    expect(mostWatchedRow(w)).toBeTruthy();
    // ...but the pre-seeded store entry is UNCHANGED (pre-fix: hydrate REPLACED it
    // with all-false, so favorite/watched/rating would be wiped here).
    expect(userItemData.isFavorite('mw1')).toBe(true);
    expect(userItemData.isWatched('mw1')).toBe(true);
    expect(userItemData.get('mw1').rating).toBe(9);
  });
});

describe('BrowsePage — Next Up row (S37)', () => {
  it('renders a "Next Up" rail with items from GET /api/v1/users/me/next-up', async () => {
    const fn = stubFetch({
      libraries: ONE_LIBRARY,
      // The endpoint returns items already shaped as MediaItems (server-side
      // MediaItemShaper; a superset of the CW shape), so no client-side field
      // remapping — identity mapping via the shared api/nextUp helper.
      nextUp: [
        media({ id: 'nu1', name: 'Show A — S01E03', type: 'episode' }),
        media({ id: 'nu2', name: 'Show B — S02E01', type: 'episode' }),
      ],
    });
    const w = mountPage();
    await flushPromises();
    const row = nextUpRow(w);
    expect(row).toBeTruthy();
    const items = row!.props('items') as MediaItem[];
    expect(items.map((i) => i.id)).toEqual(['nu1', 'nu2']);
    expect(items[0].name).toBe('Show A — S01E03');
    // It consumed the S36 next-up endpoint (backend already shipped; no change).
    // Suffix-exact, not `includes` — see NEXT_UP_PATH: a substring assertion is
    // satisfied by a suffix-appended path, so it pinned nothing about the route.
    expect(fn.mock.calls.some(([u]) => isNextUpUrl(u))).toBe(true);
  });

  it('places Next Up immediately after Continue Watching (and before My list)', async () => {
    // S37 AC: the rail must sit directly after Continue Watching. Seed both CW and
    // Next Up (and a favorite) so all three rails render, then assert the order.
    stubFetch({
      libraries: ONE_LIBRARY,
      continueWatching: [
        { ...media({ id: 'cw', name: 'Resumed', type: 'movie' }), position_ticks: 600_000_000 },
      ],
      nextUp: [media({ id: 'nu1', name: 'Show A — S01E03', type: 'episode' })],
      favorites: [media({ id: 'f1', name: 'Favorited Movie' })],
    });
    const w = mountPage();
    await flushPromises();
    const titles = w.findAllComponents(MediaRow).map((r) => r.props('title'));
    const ci = titles.indexOf('Continue watching');
    const nu = titles.indexOf('Next up');
    const fav = titles.indexOf('My list');
    expect(ci).toBeGreaterThanOrEqual(0);
    // Next Up is the very next rail after Continue Watching...
    expect(nu).toBe(ci + 1);
    // ...and it precedes My list (which used to be CW+1).
    expect(fav).toBeGreaterThan(nu);
  });

  it('hides the Next Up rail when there is nothing to watch next', async () => {
    stubFetch({ libraries: ONE_LIBRARY, nextUp: [] });
    const w = mountPage();
    await flushPromises();
    expect(nextUpRow(w)).toBeUndefined();
  });

  it('hides the Next Up rail when the endpoint fails, and contains the failure', async () => {
    // A failed next-up fetch must leave the rail ABSENT rather than surface a
    // titled, empty rail, and must not take the rest of the page down with it.
    // NOTE: on a FIRST-load failure this is enforced by the `length > 0` term
    // alone (nextUpItems is still []), so this test does NOT pin
    // `!nextUpError.value` — the reload test below does that.
    stubFetch({ libraries: ONE_LIBRARY, nextUpError: true });
    const w = mountPage();
    await flushPromises();
    expect(nextUpRow(w)).toBeUndefined();
    // The failure is contained to the rail — the library list still rendered.
    expect(w.findAllComponents(HomeRow).length).toBeGreaterThan(0);
  });

  it('keeps Next Up hidden when a RELOAD fails, instead of showing stale picks', async () => {
    // Pins the `!nextUpError.value` half of `showNextUp` SPECIFICALLY, which
    // nothing guarded: measured 2026-08-03, deleting that term left all 239 files
    // / 4478 tests GREEN, and it still passes the first-load error test above.
    // The reason is that on a first-load failure the term is REDUNDANT —
    // nextUpItems is still `[]`, so `length > 0` hides the rail on its own.
    // The two terms only diverge on a RELOAD: loadNextUp never clears nextUpItems
    // on failure, so after a successful load followed by a failed one the items
    // are NON-EMPTY and the error is set, and the error term is the ONLY thing
    // keeping the rail hidden.
    // ONE stub, flipped by this flag — a second stubFetch() could not reach the
    // memoized nextUpClient (see the `nextUpError` docs: ApiClient binds fetch in
    // its constructor).
    let failNextUp = false;
    const base = ref('');
    const fn = stubFetch({
      libraries: ONE_LIBRARY,
      nextUp: [media({ id: 'nu1', name: 'Show A — S01E03', type: 'episode' })],
      nextUpError: () => failNextUp,
    });
    const w = mountPage({ apiBase: computed(() => base.value) });
    await flushPromises();
    // First load succeeded: the rail is on screen with its pick.
    expect(nextUpRow(w)).toBeTruthy();
    const callsAfterFirstLoad = fn.mock.calls.filter(([u]) => isNextUpUrl(u)).length;
    expect(callsAfterFirstLoad).toBeGreaterThan(0);

    // Now the endpoint fails and a base change (the hub's server switch) reloads
    // via BrowsePage's `watch(apiBase, load)`.
    failNextUp = true;
    base.value = '/api/v1/servers/s2/proxy';
    await flushPromises();

    // The reload really did re-hit the endpoint (through the new, BASE-PREFIXED
    // url) — without this the assertion below could pass because nothing reloaded
    // at all, which is exactly how an earlier version of this test fooled itself.
    expect(fn.mock.calls.filter(([u]) => isNextUpUrl(u)).length).toBeGreaterThan(
      callsAfterFirstLoad,
    );

    // Stale picks must NOT keep the rail on screen after a failed refresh.
    expect(nextUpRow(w)).toBeUndefined();
  });

  it('does NOT overwrite existing useUserItemDataStore entries (no state-wipe race)', async () => {
    // Regression (S32 lesson): loadNextUp must NEVER write to useUserItemDataStore.
    // Next-up rows carry NO per-user `user_data` (shapeNextEpisode passes no
    // `user_data` key to the shaper — same as Recommended / Most Watched), so
    // calling `hydrate` on them would REPLACE a correct store entry with all-false
    // defaults, transiently wiping the favorite heart / watched badge / rating for
    // an item that is BOTH a favorite (or watched/rated) AND a next-up pick.
    // Mirrors the Most Watched / Recommended siblings, which never hydrate.
    // Pre-fix (a copied `hydrate` call) these assertions fail.
    const userItemData = useUserItemDataStore();
    // Seed the store as Favorites / Continue-Watching / a detail visit legitimately
    // would: this episode is a favorite, watched, and rated.
    userItemData.hydrate(
      media({ id: 'nu1', user_data: { favorite: true, watched: true, rating: 9 } }),
    );
    expect(userItemData.isFavorite('nu1')).toBe(true);

    // The Next Up endpoint returns the SAME id with NO user_data.
    stubFetch({
      libraries: ONE_LIBRARY,
      nextUp: [media({ id: 'nu1', name: 'Show A — S01E03', type: 'episode' })],
    });
    const w = mountPage();
    await flushPromises();

    // The rail rendered the item (confirms loadNextUp actually ran)...
    expect(nextUpRow(w)).toBeTruthy();
    // ...but the pre-seeded store entry is UNCHANGED (pre-fix: hydrate REPLACED it
    // with all-false, so favorite/watched/rating would be wiped here).
    expect(userItemData.isFavorite('nu1')).toBe(true);
    expect(userItemData.isWatched('nu1')).toBe(true);
    expect(userItemData.get('nu1').rating).toBe(9);
  });
});

describe('BrowsePage — every rail still resolves behind a hub relay-proxy base (S193)', () => {
  it('renders all five fetch-driven rails when the media base PREFIXES each path', async () => {
    // The S193 landmine, made observable. Tightening the stub's route matching is
    // only safe if the rule tolerates a base prefix: on the hub `useMediaApiBase`
    // resolves to `/api/v1/servers/{id}/proxy`, so the real request is
    // `/api/v1/servers/srv-7/proxy/api/v1/users/me/favorites`, and an
    // exact-equality matcher (`pathname === path`) stops matching every one of
    // these — the request falls through to the stub's DEFAULT `{ items: [], total }`
    // payload and each rail hides FOR THE WRONG REASON, with nothing red.
    //
    // Every other test in this file mounts with base `''`, so none of them can see
    // that; this one can. It is deliberately a POSITIVE test — all rails present —
    // because the failure mode of the wrong fix is silent absence.
    const HUB_BASE = '/api/v1/servers/srv-7/proxy';
    const fn = stubFetch({
      libraries: ONE_LIBRARY,
      favorites: [media({ id: 'f1', name: 'Favorited Movie' })],
      recommendations: [
        {
          id: 'rec1',
          title: 'Because You Watched Dune',
          posterUrl: null,
          year: 2024,
          score: 0.9,
          reason: 'because_you_watched',
          computedAt: '2026-08-03T00:00:00Z',
        },
      ],
      mostWatched: [media({ id: 'mw1', name: 'Most Popular' })],
      nextUp: [media({ id: 'nu1', name: 'Show A — S01E03', type: 'episode' })],
      continueWatching: [
        { ...media({ id: 'cw1', name: 'Resumed', type: 'movie' }), position_ticks: 600_000_000 },
      ],
    });
    const w = mountPage({ apiBase: HUB_BASE, config: { app: 'hub', apiBase: HUB_BASE } });
    await flushPromises();

    // Non-inertness FIRST: the base really did prefix the requests. Without this
    // the rail assertions below would also pass on a plain `''` mount, i.e. the
    // test would claim to exercise the hub shape while exercising the server shape.
    const urls = fn.mock.calls.map(([u]) => String(u));
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.every((u) => u.startsWith(HUB_BASE))).toBe(true);
    for (const path of [FAVORITES_PATH, RECOMMENDATIONS_PATH, MOST_WATCHED_PATH, NEXT_UP_PATH, LIBRARIES_PATH]) {
      // The matcher's contract, asserted on the REAL urls: prefixed, still matched.
      expect(urls.some((u) => isRoute(u, path))).toBe(true);
    }

    // …and each rail actually got its payload rather than the empty default.
    expect(favoritesRow(w)!.props('items')).toHaveLength(1);
    expect(recommendedRow(w)!.props('items')).toHaveLength(1);
    expect(mostWatchedRow(w)!.props('items')).toHaveLength(1);
    expect(nextUpRow(w)!.props('items')).toHaveLength(1);
    // Continue Watching is fed by `auth.client.get` (useResumeSync), NOT the global
    // fetch, so its url is NOT base-prefixed — it is asserted here only to show the
    // hub mount does not break the rail that takes the other seam.
    expect(continueRow(w)!.props('items')).toHaveLength(1);
    // The library list resolved too (HomeRow is the per-library rail).
    expect(w.findAllComponents(HomeRow).length).toBeGreaterThan(0);
  });
});

describe('BrowsePage — card actions', () => {
  it('routes Play on a movie straight to the player route (resolves to self)', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'p1' })], total: 1 } });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('play', media({ id: 'p1' }));
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'p1' } });
  });

  it('resolves Play on a SERIES to its next-up/first episode and plays THAT (not the series id)', async () => {
    // The series fetch returns two episodes; with no resume the first plays.
    const episodes = [
      media({ id: 'e1', type: 'episode', season_number: 1, episode_number: 1 }),
      media({ id: 'e2', type: 'episode', season_number: 1, episode_number: 2 }),
    ];
    const fn = stubSeriesFetch(episodes);
    const router = makeRouter(true); // media route present (poster click target)
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('play', media({ id: 's1', type: 'series' }));
    await flushPromises();
    // Plays the RESOLVED episode, never the (unplayable) series id.
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'e1' } });
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 's1' } });
    // It actually fetched the series' children to resolve.
    expect(fn.mock.calls.some(([u]) => typeof u === 'string' && (u as string).includes('parentId=s1'))).toBe(true);
  });

  it('plays the resume-in-progress episode when the series has one', async () => {
    localStorage.setItem('phlix.resume', JSON.stringify({ e2: 600 }));
    const episodes = [
      media({ id: 'e1', type: 'episode', season_number: 1, episode_number: 1 }),
      media({ id: 'e2', type: 'episode', season_number: 1, episode_number: 2 }),
    ];
    stubSeriesFetch(episodes);
    const router = makeRouter(true);
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('play', media({ id: 's1', type: 'series' }));
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'e2' } });
  });

  it('toasts and does NOT navigate when a series resolves to nothing playable', async () => {
    stubSeriesFetch([]); // no episodes → resolvePlayable returns null
    const router = makeRouter(true);
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    const toasts = useToastStore();
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('play', media({ id: 's1', type: 'series' }));
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 's1' } });
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(true);
  });

  // S-ui-pages-08 / phlix-ui-pages-048: a series Play whose children fetch
  // FAILS must not borrow the empty-resolve "nothing to play" info copy —
  // failures classify through wireErrorLine as an error toast, while the
  // empty leg above keeps its info toast untouched.
  it('toasts an error (not "nothing to play") when the series children fetch returns a server failure', async () => {
    failingSeriesFetch('server');
    const router = makeRouter(true);
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    const toasts = useToastStore();
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('play', media({ id: 's1', type: 'series' }));
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 's1' } });
    const errs = toasts.toasts.filter((t) => t.tone === 'error');
    expect(errs).toHaveLength(1);
    // Unregistered wire body → the generic catalog line, never the raw server text.
    expect(errs[0].message).toMatch(/something went wrong/i);
    expect(errs[0].message).not.toContain('SQLSTATE');
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('toasts the offline copy as an error when the series children fetch never reaches the server', async () => {
    failingSeriesFetch('network');
    const router = makeRouter(true);
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    const toasts = useToastStore();
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('play', media({ id: 's1', type: 'series' }));
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 's1' } });
    expect(toasts.toasts.some((t) => t.tone === 'error' && /offline/i.test(t.message))).toBe(true);
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('a rapid second Play supersedes the first (stale resolve is discarded)', async () => {
    // First Play is a slow series resolve; a second Play (a movie) lands while the
    // first is still in flight. The first must be aborted and never navigate.
    const slow = deferredSeriesFetch();
    const router = makeRouter(true);
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();
    const row = w.findComponent(HomeRow);
    // Kick off the slow series resolve (its fetch hangs until we resolve it).
    row.vm.$emit('play', media({ id: 's1', type: 'series' }));
    await Promise.resolve();
    // Second Play supersedes — a directly-playable movie navigates immediately.
    row.vm.$emit('play', media({ id: 'm9' }));
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm9' } });
    // Now let the first (superseded) series fetch finish; it must NOT navigate.
    slow.resolveWith([media({ id: 'e1', type: 'episode', season_number: 1, episode_number: 1 })]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'e1' } });
  });

  // S-pages-004 (phlix-ui-pages-004): the play flow now runs on the shared
  // usePlaySupersedator, which adds the dispose leg the hand-rolled pin never
  // had — leaving the page mid-play aborts the live request at the wire
  // (onScopeDispose). The mock below is WIRE-HONEST: its fetch rejects with an
  // AbortError when the caller's signal aborts, mirroring the real fetch
  // contract, so the late release cannot resurrect the navigation. The swallow
  // happens through the isAbort arm — nothing supersedes the play after
  // unmount (stale() is false there), which is what makes that arm a live path
  // rather than the dead defense the finding named.
  it('a play in flight at unmount is aborted at the wire; a late resolve navigates nothing', async () => {
    let release!: (eps: MediaItem[]) => void;
    const gate = new Promise<MediaItem[]>((res) => {
      release = res;
    });
    const fn = vi.fn((url: unknown, init?: { signal?: AbortSignal }) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, FAVORITES_PATH)) {
        return Promise.resolve(jsonResponse({ items: [], limit: 24, offset: 0 }));
      }
      if (isRoute(u, LIBRARIES_PATH)) {
        return Promise.resolve(jsonResponse({ libraries: ONE_LIBRARY }));
      }
      if (hasQuery(u, 'parentId')) {
        return new Promise<Response>((resolve, reject) => {
          gate.then((eps) => resolve(jsonResponse({ items: eps, total: eps.length })));
          const signal = init?.signal;
          if (signal) {
            const onAbort = (): void =>
              reject(Object.assign(new Error('The user aborted a request.'), { name: 'AbortError' }));
            if (signal.aborted) onAbort();
            else signal.addEventListener('abort', onAbort, { once: true });
          }
        });
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    vi.stubGlobal('fetch', fn);
    const router = makeRouter(true);
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('play', media({ id: 's1', type: 'series' }));
    await flushPromises();
    w.unmount();
    await flushPromises();
    // Even a late arrival must not yank the user to the player after the page died.
    release([media({ id: 'e1', type: 'episode', season_number: 1, episode_number: 1 })]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'e1' } });
    // The AbortError rejection is swallowed silently: no "nothing to play"
    // info copy and no error toast onto the page the user already left.
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(false);
  });

  it('shows a state-aware "added" toast when the item is now favorited', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'p1', name: 'Dune' })], total: 1 } });
    const w = mountPage();
    const toasts = useToastStore();
    // The card already toggled the favorite ON (Step 17.3) before re-emitting
    // `watchlist`; the page reads that persisted state and toasts accordingly.
    const userItemData = useUserItemDataStore();
    userItemData.hydrate(media({ id: 'p1', user_data: { favorite: true, rating: null } }));
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('watchlist', media({ id: 'p1', name: 'Dune' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'success' && t.message.includes('Dune') && /my list/i.test(t.message),
      ),
    ).toBe(true);
  });

  it('shows a state-aware "removed" toast when the item is no longer favorited', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'p2', name: 'Arrival' })], total: 1 } });
    const w = mountPage();
    const toasts = useToastStore();
    const userItemData = useUserItemDataStore();
    userItemData.hydrate(media({ id: 'p2', user_data: { favorite: false, rating: null } }));
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('watchlist', media({ id: 'p2', name: 'Arrival' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'info' && t.message.includes('Arrival') && /my list/i.test(t.message),
      ),
    ).toBe(true);
  });

  it('does NOT toggle the favorite a second time from the watchlist handler (no double-flip)', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'p3', name: 'Sicario' })], total: 1 } });
    const w = mountPage();
    const userItemData = useUserItemDataStore();
    // Simulate the card having already toggled the favorite ON.
    userItemData.hydrate(media({ id: 'p3', user_data: { favorite: true, rating: null } }));
    const toggleSpy = vi.spyOn(userItemData, 'toggleFavorite');
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('watchlist', media({ id: 'p3', name: 'Sicario' }));
    // The page never calls toggleFavorite — the card is the single source of truth.
    expect(toggleSpy).not.toHaveBeenCalled();
    // …and the favorite state survives the handler (no flip back to false).
    expect(userItemData.isFavorite('p3')).toBe(true);
  });

  it('routes Info to the detail route when it exists', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'i1' })], total: 1 } });
    const router = makeRouter(true);
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('info', media({ id: 'i1' }));
    expect(push).toHaveBeenCalledWith({ name: 'media', params: { id: 'i1' } });
  });
});

describe('BrowsePage — match-apply refresh (U5)', () => {
  it('patches the matched card in a library rail, not only Continue Watching', async () => {
    stubFetch({
      libraries: ONE_LIBRARY,
      media: { items: [media({ id: 'p1', name: 'Old Name' })], total: 1 },
    });
    const w = mountPage();
    // admin → the match action + modal mount are enabled
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true };
    await flushPromises();

    // the library rail rendered the (pre-match) card
    const before = w.findAllComponents(MediaCard).map((c) => (c.props('item') as MediaItem).name);
    expect(before).toContain('Old Name');

    // simulate a successful apply: the modal emits the re-shaped item
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    modal.vm.$emit('applied', media({ id: 'p1', name: 'New Name', poster_url: 'https://img/new.jpg' }));
    await flushPromises();

    // the library/genre rail card reflects the new data without a re-fetch
    const after = w.findAllComponents(MediaCard).map((c) => (c.props('item') as MediaItem).name);
    expect(after).toContain('New Name');
    expect(after).not.toContain('Old Name');
  });
});

// S15 — the admin ⋯-menu "Edit metadata" / "Explore item data" actions bubble
// from a HomeRow rail up to BrowsePage, which opens the (shared) match modal /
// the read-only inspector. Both must produce VISIBLE UI on this MediaCard host.
describe('BrowsePage — Edit metadata / Explore item data (S15)', () => {
  async function mountAdmin() {
    stubFetch({
      libraries: ONE_LIBRARY,
      media: { items: [media({ id: 'p1', name: 'Dune' })], total: 1 },
    });
    const w = mountPage();
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true };
    await flushPromises();
    return w;
  }

  it('@edit-metadata from a rail → opens the shared MetadataMatchModal', async () => {
    const w = await mountAdmin();
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    expect(modal.props('modelValue')).toBe(false);

    w.findComponent(HomeRow).vm.$emit('edit-metadata', media({ id: 'p1', name: 'Dune' }));
    await flushPromises();
    expect(modal.props('modelValue')).toBe(true);
    expect((modal.props('item') as MediaItem).id).toBe('p1');
  });

  it('@explore-data from a rail → opens the read-only ItemDataInspector', async () => {
    const w = await mountAdmin();
    const inspector = w.findComponent(ItemDataInspector);
    expect(inspector.exists()).toBe(true);
    expect(inspector.props('modelValue')).toBe(false);

    // Non-inertness control: nothing is teleported before the action, so the
    // post-action DOM assertion below cannot be satisfied by a leftover mount.
    expect(document.body.querySelectorAll('[data-test="item-json"]').length).toBe(0);

    w.findComponent(HomeRow).vm.$emit('explore-data', media({ id: 'p1', name: 'Dune' }));
    await flushPromises();
    expect(inspector.props('modelValue')).toBe(true);
    expect((inspector.props('item') as MediaItem).id).toBe('p1');
    // The AC is "produces VISIBLE UI", not "sets a prop": assert the inspector's
    // teleported JSON pane actually rendered the item. Measured 2026-08-02 —
    // emptying that <pre> left this host's prop-only assertions GREEN.
    const panes = document.body.querySelectorAll('[data-test="item-json"]');
    expect(panes.length).toBe(1);
    expect(panes[0].textContent).toContain('"id": "p1"');
  });
});

describe('BrowsePage — see-all', () => {
  it('routes a library rail see-all to that library page', async () => {
    stubFetch({ libraries: ONE_LIBRARY });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('see-all', {
      id: 'library-lib1',
      title: 'Movies',
      query: { libraryId: 'lib1' },
    });
    expect(push).toHaveBeenCalledWith({ name: 'library', params: { id: 'lib1' } });
  });

  it('does not render a "See all" button for a configured (non-library) row', async () => {
    stubFetch({ libraries: [], media: { items: [media()], total: 1 } });
    const w = mountPage({ config: { homeRows: [{ id: 'r2', title: 'Sci-Fi', query: { genres: ['Sci-Fi'] } }] } });
    await flushPromises();
    // the genre shelf has no navigable target, so its See-all is suppressed
    expect(w.find('.home-row__seeall').exists()).toBe(false);
  });

  it('does not navigate if a configured-row see-all is somehow emitted', async () => {
    stubFetch({ libraries: [] });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router, config: { homeRows: [{ id: 'r2', title: 'Sci-Fi', query: { genres: ['Sci-Fi'] } }] } });
    await flushPromises();
    w.findComponent(HomeRow).vm.$emit('see-all', { id: 'r2', title: 'Sci-Fi', query: { genres: ['Sci-Fi'] } });
    expect(push).not.toHaveBeenCalled();
  });
});

/**
 * S09 — the Browse page's double-padding fix.
 *
 * jsdom does not apply an SFC's compiled `<style>`. Measured 2026-08-01, putting
 * `.browse-page`'s own `padding: var(--space-6)` back — the exact pre-S09 state —
 * left the full 4,207-test suite GREEN, so the step's only user-visible effect
 * was unpinned. Follows the `AppLayout.test.ts` CSS-contract convention.
 */
describe('BrowsePage — double-padding CSS contract (S09)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './BrowsePage.vue'), 'utf8');
  const pageBlock = /(?<![\w.-])\.browse-page\s*\{([^}]*)\}/.exec(src);

  it('gives `.browse-page` no outer padding of its own', () => {
    expect(pageBlock).not.toBeNull();
    expect(pageBlock![1]).toMatch(/padding:\s*0;/);
  });

  it('does not smuggle the gutter back in as a margin or a one-sided padding', () => {
    expect(pageBlock![1]).not.toMatch(/margin:\s*var\(--space/);
    expect(pageBlock![1]).not.toMatch(/padding-(top|block|block-start|inline):/);
  });

  it('fixes it PAGE-SCOPED, never by shrinking the shared shell gutter', () => {
    // S09's out-of-scope line is explicit: Settings/Admin/Music/Search must not
    // move. The complement of this assertion — `.shell__main` still declaring
    // `padding: var(--space-6) var(--space-5)` — is pinned in AppLayout.test.ts;
    // here we pin that BrowsePage did not reach across and override it.
    // Comments are stripped first: the SFC legitimately NAMES `.shell__main` in
    // prose to explain why the page zeroes its own padding, and matching that
    // would make this assertion fail for the right code.
    const selectors = cssSelectors(src);
    expect(selectors.length).toBeGreaterThan(0);
    expect(selectors.filter((s) => s.includes('shell__main'))).toEqual([]);
  });
});

/**
 * Every CSS selector declared in an SFC's `<style>` blocks, with `/* … *␘/`
 * comments removed and at-rule/nested-block noise filtered out.
 */
function cssSelectors(sfc: string): string[] {
  return [...sfc.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
    .map((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, ''))
    .flatMap((block) => [...block.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()))
    .filter((s) => s.length > 0 && !s.startsWith('@'));
}

// S82 — profile switching re-scopes the per-user rails. Favorites, Next Up,
// recommendations and continue-watching are all derived from the ACTIVE PROFILE's
// token server-side; on a real scope swap (`useProfileStore.epoch` bumps only on
// id→different-id) every one of them must clear and refetch, so the previous
// profile's list never lingers under the new name. Most-Watched is a GLOBAL
// aggregate and is deliberately left untouched.
describe('BrowsePage — profile switch re-reads per-user rails (S82)', () => {
  it('refetches the favorites rail when the active profile changes', async () => {
    // A thunk lets the SAME stub serve two different favorites payloads: the
    // first read belongs to profile p1, the second (post-switch) to profile p2.
    let favCall = 0;
    const fn = stubFetch({
      favorites: () => {
        favCall += 1;
        return favCall === 1
          ? [media({ id: 'f1', name: 'P1 Favorite' })]
          : [media({ id: 'f9', name: 'P2 Favorite' })];
      },
    });
    const w = mountPage();
    await flushPromises();
    const firstItems = favoritesRow(w)?.props('items') as MediaItem[] | undefined;
    expect(firstItems?.map((i) => i.id)).toEqual(['f1']);

    const profiles = useProfileStore();
    // Seed the active id (boot adoption), then perform a REAL id→different-id
    // swap — exactly what switchTo's server-confirmed write produces. The store's
    // `epoch` bumps and BrowsePage's watcher re-runs loadFavorites().
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();

    const favCalls = fn.mock.calls.filter(([u]) => isRoute(String(u), FAVORITES_PATH)).length;
    // S465 — exact, not "at least": one read for the mount scope, one for the
    // epoch swap, nothing else. A third call would mean a spurious re-read.
    expect(favCalls).toBe(2);
    const afterItems = favoritesRow(w)?.props('items') as MediaItem[] | undefined;
    expect(afterItems?.map((i) => i.id)).toEqual(['f9']); // the OLD profile's list is gone
  });

  it('does NOT reload the global Most-Watched rail on a profile switch', async () => {
    const fn = stubFetch({ mostWatched: [media({ id: 'mw1', name: 'Global Hit' })] });
    const w = mountPage();
    await flushPromises();
    expect(mostWatchedRow(w)).toBeTruthy();
    const before = fn.mock.calls.filter(([u]) => isRoute(String(u), MOST_WATCHED_PATH)).length;

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();

    const after = fn.mock.calls.filter(([u]) => isRoute(String(u), MOST_WATCHED_PATH)).length;
    expect(after).toBe(before); // global leaderboard — not re-scoped
  });
});

/**
 * S-pages-034 (ui-pages-046) — the epoch watcher clears the remembered-item
 * registry. `registry` is a page-private `reactive(new Map())` with no read
 * site the DOM can observe (the rails render from their own refs; the map only
 * feeds match/poster reconciliation), so — like the S09 CSS contract above —
 * the law is pinned against the source. Before this step the map was pruned
 * ONLY on a confirmed delete, so remembered items of every previous
 * profile/server accumulated for the mount's lifetime.
 */
describe('BrowsePage — epoch watcher clears the item registry (S-pages-034)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './BrowsePage.vue'), 'utf8');

  it('the profiles.epoch watcher body calls registry.clear()', () => {
    // The S82 watcher is the multi-line `watch(\n  () => profiles.epoch,` form;
    // grab its body up to the closing `);` and pin the clear inside it.
    const m = /watch\(\s*\(\) => profiles\.epoch,[\s\S]*?\n\);/.exec(src);
    expect(m, 'profiles.epoch watcher not found').not.toBeNull();
    expect(m![0]).toContain('registry.clear()');
  });

  it('the clear sits BEFORE the rail reloads, so re-remembering wins', () => {
    const m = /watch\(\s*\(\) => profiles\.epoch,[\s\S]*?\n\);/.exec(src);
    expect(m).not.toBeNull();
    const body = m![0];
    expect(body.indexOf('registry.clear()')).toBeLessThan(body.indexOf('void loadFavorites()'));
  });
});

// S-ui-pages-02 (finding phlix-ui-pages-006) — the profile/base reload must
// SUPERSEDE in-flight rail loads, never be silently dropped by the old
// `if (xLoading.value) return;` re-entry guard, and a superseded response must
// never write. RED against the parent (pre-fix): the epoch-triggered reload is
// a no-op while any mount-era request is still pending, and the stale response
// then lands unchecked.
describe('BrowsePage — scope switch mid-flight supersedes rail loads (phlix-ui-pages-006)', () => {
  it('epoch bump while rails in flight: reload starts and old-profile responses cannot write', async () => {
    const rails = deferredRailsFetch();
    const w = mountPage();
    await flushPromises();
    // Mount era: every rail has exactly one held request in flight.
    expect(rails.counts()).toEqual({ favorites: 1, nextUp: 1, recommendations: 1, mostWatched: 1 });

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();

    // Half one of the finding: the epoch-triggered reload must NOT be dropped.
    // The three per-user rails re-request; Most-Watched is global and must be
    // neither reloaded NOR discarded by the profile swap.
    expect(rails.counts()).toEqual({ favorites: 2, nextUp: 2, recommendations: 2, mostWatched: 1 });

    // The reload (newest request) wins: rails render profile p2's rows.
    rails.latest.favorites([media({ id: 'f9', name: 'P2 Favorite' })]);
    rails.latest.nextUp([media({ id: 'n9', name: 'P2 Next Up', type: 'episode' })]);
    rails.latest.recommendations([recRow('r9', 'P2 Recommended')]);
    await flushPromises();
    expect((favoritesRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['f9']);
    expect((nextUpRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['n9']);
    expect((recommendedRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['r9']);

    // Half two: the OLD-profile responses land late. The generation check at
    // every write point must discard them — p2's rails stay untouched.
    rails.oldest.favorites([media({ id: 'f1', name: 'P1 Favorite' })]);
    rails.oldest.nextUp([media({ id: 'n1', name: 'P1 Next Up', type: 'episode' })]);
    rails.oldest.recommendations([recRow('r1', 'P1 Recommended')]);
    await flushPromises();
    expect((favoritesRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['f9']);
    expect((nextUpRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['n9']);
    expect((recommendedRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['r9']);

    // Most-Watched stayed live across the swap: its single mount-era request is
    // still pending (not stranded by a shared-counter bump) and still writes.
    rails.oldest.mostWatched([media({ id: 'mw1', name: 'Global Hit' })]);
    await flushPromises();
    expect((mostWatchedRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['mw1']);
  });

  it('apiBase switch while rails in flight: reload starts and old-base responses cannot write', async () => {
    const rails = deferredRailsFetch();
    const base = ref('');
    const w = mountPage({ apiBase: computed(() => base.value) });
    await flushPromises();

    // The hub's server switch: every rail (MOST-WATCHED included — it is
    // server-scoped) must re-request instead of being guard-dropped.
    base.value = '/api/v1/servers/s2/proxy';
    await flushPromises();
    expect(rails.counts()).toEqual({ favorites: 2, nextUp: 2, recommendations: 2, mostWatched: 2 });

    rails.latest.favorites([media({ id: 's2f', name: 'S2 Favorite' })]);
    rails.latest.nextUp([media({ id: 's2n', name: 'S2 Next Up', type: 'episode' })]);
    rails.latest.recommendations([recRow('s2r', 'S2 Recommended')]);
    rails.latest.mostWatched([media({ id: 's2mw', name: 'S2 Trending' })]);
    await flushPromises();
    expect((favoritesRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2f']);
    expect((nextUpRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2n']);
    expect((recommendedRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2r']);
    expect((mostWatchedRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2mw']);

    // Old-base responses land late — discarded at the write points.
    rails.oldest.favorites([media({ id: 's1f', name: 'S1 Favorite' })]);
    rails.oldest.nextUp([media({ id: 's1n', name: 'S1 Next Up', type: 'episode' })]);
    rails.oldest.recommendations([recRow('s1r', 'S1 Recommended')]);
    rails.oldest.mostWatched([media({ id: 's1mw', name: 'S1 Trending' })]);
    await flushPromises();
    expect((favoritesRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2f']);
    expect((nextUpRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2n']);
    expect((recommendedRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2r']);
    expect((mostWatchedRow(w)?.props('items') as MediaItem[] | undefined)?.map((i) => i.id)).toEqual(['s2mw']);
  });
});

// Wire-error survivor law (review ui__webux): the remove-failure toast body
// rendered the raw thrown text (server debug prose included). Codes now
// localize through the contracts catalog; raw text never survives.
describe('BrowsePage — wire-error survivor law (remove toast)', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  function stubDeleteError(status: number, body: unknown): void {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      ok: false,
      status,
      headers: { get: () => 'application/json' } as unknown as Headers,
      json: async () => body,
      text: async () => JSON.stringify(body),
    } as unknown as Response)));
  }

  it('localizes a code-carrying ApiError through the catalog', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'w1', name: 'Dune' })], total: 1 } });
    const w = mountPage();
    await flushPromises();
    stubDeleteError(503, { error: RAW, code: 'server.offline' });
    w.findComponent(HomeRow).vm.$emit('remove', media({ id: 'w1', name: 'Dune' }));
    await nextTick();
    w.findComponent(ConfirmDialog).vm.$emit('confirm');
    await flushPromises();
    const toast = useToastStore().toasts.find((t) => t.tone === 'error' && (t.title ?? '').includes('Dune'));
    expect(toast).toBeDefined();
    expect(toast?.message).toBe(ERROR_MESSAGES.en['server.offline']);
    expect(toast?.message).not.toContain('SQLSTATE');
  });

  it('drops raw server text for a code-less ApiError (generic body)', async () => {
    stubFetch({ libraries: ONE_LIBRARY, media: { items: [media({ id: 'w2', name: 'Arrival' })], total: 1 } });
    const w = mountPage();
    await flushPromises();
    stubDeleteError(500, { error: RAW });
    w.findComponent(HomeRow).vm.$emit('remove', media({ id: 'w2', name: 'Arrival' }));
    await nextTick();
    w.findComponent(ConfirmDialog).vm.$emit('confirm');
    await flushPromises();
    const toast = useToastStore().toasts.find((t) => t.tone === 'error' && (t.title ?? '').includes('Arrival'));
    expect(toast).toBeDefined();
    expect(toast?.message).toBe('Something went wrong.');
    expect(toast?.message).not.toContain('SQLSTATE');
  });
});

// S-ui-pages-24 r1 (phlix-ui-pages-011, reviewer MAJOR-1) — BrowsePage is in
// the body-named pilot set: its page-level region landmarks (the rail roots +
// error-retry action) must enter the engine registry when the host opts in,
// while the flag-off web default stays byte-identical. Per-card D-pad targets
// inside MediaRow/MediaGrid remain the disclosed follow-on — this is
// deliberately NOT expanded to the shared rails.
describe('BrowsePage spatial stamping (host enabled)', () => {
  afterEach(() => {
    setSpatialStampsEnabled(false);
    focusableRegistry.clear();
  });

  it('rail landmarks enter the registry with group/order when the host is on', async () => {
    setSpatialStampsEnabled(true);
    // Mirror the working Continue-Watching wiring (:623): the rail is fed by
    // the sync payload and an item only surfaces with a resume position —
    // without position_ticks the rail stays hidden and there is nothing to
    // assert on.
    stubFetch({
      libraries: ONE_LIBRARY,
      media: { items: [media()], total: 1 },
      continueWatching: [{ ...media({ id: 'a', name: 'Resumed', type: 'movie' }), position_ticks: 600_000_000 }],
    });
    const w = mountPage();
    await flushPromises();
    // Continue Watching rail root (the stamped <MediaRow> section) — order 0.
    const row = continueRow(w);
    expect(row).toBeTruthy();
    const cwRail = row!.element as HTMLElement;
    expect(cwRail.nodeType).toBe(1);
    expect(cwRail.hasAttribute('data-focusable')).toBe(true);
    expect(cwRail.getAttribute('data-focus-group')).toBe('rails');
    expect(cwRail.getAttribute('data-focus-order')).toBe('0');
    expect(focusableRegistry.has(cwRail)).toBe(true);
    // Library-shelf HomeRow root — the 20+i band.
    const shelves = w.findAllComponents(HomeRow);
    expect(shelves.length).toBeGreaterThanOrEqual(1);
    const shelf = shelves[0].element as HTMLElement;
    expect(shelf.getAttribute('data-focus-group')).toBe('rails');
    expect(shelf.getAttribute('data-focus-order')).toBe('20');
    expect(focusableRegistry.has(shelf)).toBe(true);
    expect(focusableRegistry.size).toBeGreaterThanOrEqual(2);
    w.unmount();
    expect(focusableRegistry.has(cwRail)).toBe(false);
    expect(focusableRegistry.has(shelf)).toBe(false);
  });

  it('web default (host off): rail DOM carries NO focusable attributes and the registry stays empty', async () => {
    setSpatialStampsEnabled(false);
    stubFetch({
      libraries: ONE_LIBRARY,
      media: { items: [media()], total: 1 },
      continueWatching: [{ ...media({ id: 'a', name: 'Resumed', type: 'movie' }), position_ticks: 600_000_000 }],
    });
    const w = mountPage();
    await flushPromises();
    expect(continueRow(w)).toBeTruthy(); // rails DO render on web today…
    expect(w.find('[data-focusable]').exists()).toBe(false); // …but the directive is inert.
    expect((continueRow(w)!.element as HTMLElement).hasAttribute('data-focus-group')).toBe(false);
    expect(focusableRegistry.size).toBe(0);
    w.unmount();
  });
});

// S-pages-021 (finding ui-pages-027) — the Browse landing used to fan out the
// library list, the four global rails AND the resume sync on the SAME mount
// tick, so on TV-class connections five JSON round-trips competed with the
// first poster grid for sockets/bandwidth (LCP). The cure: `onMounted` keeps
// ONLY `libraries.load` critical and defers favorites/next-up/recommendations/
// most-watched/syncResume to the first idle period after paint
// (`afterFirstPaint` in BrowsePage.vue). These pins hold the shape:
//  1. the deferred work is still un-started after the WHOLE microtask queue is
//     drained (it waits on the idle slot, not on promise resolution — that is
//     what keeps it out of the landing waterfall), while the library list is
//     in flight;
//  2. running the idle slot loads every rail and renders it;
//  3. unmounting before the slot CANCELS the fan-out (cancelIdleCallback) and
//     nothing ever fetches;
//  4. the reload paths (`watch(apiBase)` → `load()`, the error-state Retry)
//     stay immediate — deferral is a mount-waterfall concern only.
describe('BrowsePage — mount fan-out deferral (S-pages-021 / ui-pages-027)', () => {
  /**
   * Replace the beforeEach auto-running idle stub with a CAPTURING one: each
   * `requestIdleCallback` parks here until the test runs it, so "not fetched
   * yet" is observable. `cancelIdleCallback` drops the parked callback, which
   * is what makes pin 3 (unmount cancels the fan-out) checkable.
   */
  function captureIdle() {
    const pending = new Map<number, IdleRequestCallback>();
    let handle = 0;
    vi.stubGlobal('requestIdleCallback', (cb: IdleRequestCallback): number => {
      const id = (handle += 1);
      pending.set(id, cb);
      return id;
    });
    vi.stubGlobal('cancelIdleCallback', (h: number): void => {
      pending.delete(h);
    });
    return {
      pending,
      runAll(): void {
        for (const [id, cb] of [...pending]) {
          pending.delete(id);
          cb({ didTimeout: false, timeRemaining: () => 0 });
        }
      },
    };
  }

  /** How many times the stubbed fetch hit `path` (suffix-exact — see isRoute). */
  function callsFor(fn: ReturnType<typeof stubFetch>, path: string): number {
    return fn.mock.calls.filter(([u]) => isRoute(u, path)).length;
  }

  const RAIL_PATHS = [FAVORITES_PATH, NEXT_UP_PATH, RECOMMENDATIONS_PATH, MOST_WATCHED_PATH];

  /** A full-rails payload: every rail and continue-watching has one item. */
  function fullRailStub() {
    return stubFetch({
      libraries: ONE_LIBRARY,
      favorites: [media({ id: 'f1', name: 'Fave' })],
      nextUp: [media({ id: 'nu1', name: 'Show A — S01E03', type: 'episode' })],
      recommendations: [
        {
          id: 'rec1',
          title: 'Because You Watched Dune',
          posterUrl: null,
          year: 2024,
          score: 0.9,
          reason: 'because_you_watched',
          computedAt: '2026-07-23T00:00:00Z',
        },
      ],
      mostWatched: [media({ id: 'mw1', name: 'Most Popular' })],
      continueWatching: [
        { ...media({ id: 'cw1', name: 'Resumed', type: 'movie' }), position_ticks: 600_000_000 },
      ],
    });
  }

  it('keeps the library list critical and defers the four rails + resume sync past the microtask drain', async () => {
    const idle = captureIdle();
    const fn = fullRailStub();
    mountPage();

    // Drain EVERYTHING the mount synchronously queued (all promise chains). The
    // library list has hit the wire; the deferred fan-out has NOT — it is
    // waiting on the idle slot, not on the event loop catching up.
    await flushPromises();
    expect(callsFor(fn, LIBRARIES_PATH)).toBeGreaterThan(0);
    for (const path of RAIL_PATHS) {
      expect(callsFor(fn, path), `rail fetch ${path} before idle`).toBe(0);
    }
    // syncResume rides the same deferred slot (it fetches via auth.client.get).
    expect(authGet).not.toHaveBeenCalled();
    expect(idle.pending.size).toBe(1);
  });

  it('the idle slot loads every rail and renders it', async () => {
    const idle = captureIdle();
    const fn = fullRailStub();
    const w = mountPage();
    await flushPromises();
    idle.runAll();
    await flushPromises();

    for (const path of RAIL_PATHS) {
      expect(callsFor(fn, path), `rail fetch ${path} after idle`).toBeGreaterThan(0);
    }
    expect(authGet).toHaveBeenCalled();
    // The rails actually surface — the deferral is a delay, not a drop.
    expect(favoritesRow(w)).toBeTruthy();
    expect(nextUpRow(w)).toBeTruthy();
    expect(recommendedRow(w)).toBeTruthy();
    expect(mostWatchedRow(w)).toBeTruthy();
    expect(continueRow(w)).toBeTruthy();
    expect(idle.pending.size).toBe(0);
  });

  it('unmounting before the idle slot cancels the fan-out and nothing fetches', async () => {
    const idle = captureIdle();
    const fn = fullRailStub();
    const w = mountPage();
    w.unmount();

    // onBeforeUnmount cancelled the parked callback — the pending map is empty,
    // so the browser has no slot left to run.
    expect(idle.pending.size).toBe(0);
    await flushPromises();
    expect(callsFor(fn, LIBRARIES_PATH)).toBeGreaterThan(0); // critical load already issued
    for (const path of RAIL_PATHS) {
      expect(callsFor(fn, path), `torn-down rail fetch ${path}`).toBe(0);
    }
    expect(authGet).not.toHaveBeenCalled();
  });

  it('the apiBase reload path stays IMMEDIATE (deferral is mount-only)', async () => {
    const idle = captureIdle();
    const fn = fullRailStub();
    const base = ref('');
    mountPage({ apiBase: computed(() => base.value) });
    await flushPromises();
    idle.runAll();
    await flushPromises();
    const before = callsFor(fn, FAVORITES_PATH);
    expect(before).toBeGreaterThan(0);

    // Hub server switch: `watch(apiBase)` re-fans-out through `load()` right
    // away — the user already has the page painted, so there is no waterfall
    // left to protect and a stale rail is worse than a competing one.
    base.value = '/api/v1/servers/s2/proxy';
    await nextTick();
    expect(callsFor(fn, FAVORITES_PATH)).toBeGreaterThan(before);
    // And it did NOT route through the idle deferral: nothing is parked.
    expect(idle.pending.size).toBe(0);
  });
});
