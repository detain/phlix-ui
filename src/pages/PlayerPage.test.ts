/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readBuiltCss, supportsBlockBodies } from '../test/builtCss';
import PlayerPage from './PlayerPage.vue';
import Player from '../components/Player.vue';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useToastStore } from '../stores/useToastStore';
import type { PendingPlayMediaCommand } from '../api/hubRelay';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { usePlayerUiStore } from '../stores/usePlayerUiStore';
import { cacheMediaItem, clearMediaItemCache } from '../composables/useMediaItemCache';
import type { MediaItem } from '../types/media-item';
import { isRoute, hasQuery, pathnameOf } from '../test/route-match';
import { ERROR_MESSAGES } from '../i18n/errors';

// phlix-ui-player-014 (S-ui-player-13): recording double for the hls attach
// seam ONLY, so the resume position that beginTranscode threads through
// tc.start can be observed at its point of use. Every other export of the
// module keeps its real implementation (inert for all other tests here —
// attachHls is reached only by the threading pin below).
const { attachCalls } = vi.hoisted(() => ({
  attachCalls: [] as { url: string; opts: Record<string, unknown> }[],
}));
vi.mock('../components/player/hls-playback', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/player/hls-playback')>();
  return {
    ...actual,
    attachHls: async (_video: unknown, url: string, opts?: Record<string, unknown>) => {
      attachCalls.push({ url, opts: { ...(opts ?? {}) } });
      throw new Error('no MSE in jsdom');
    },
  };
});

/** Server playback-info shape (markers + chapters; NO stream url). */
interface PlaybackInfo {
  intro_marker: { start_seconds: number; end_seconds: number } | null;
  outro_marker: { start_seconds: number; end_seconds: number } | null;
  chapters: { start_seconds: number; end_seconds?: number; title?: string }[];
}

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune: Part Two',
    type: 'movie',
    poster_url: 'https://img/dune.jpg',
    genres: ['Sci-Fi'],
    year: 2024,
    rating: 'PG-13',
    runtime: 166,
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
function errorResponse(status = 500, body: unknown = { error: 'boom' }): Response {
  return {
    ok: false,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

/** A full happy-path fetch sequence: by-id → playback-info → up-next list.
 *  The real server wraps the item as `{ item }` and returns playback-info as
 *  `{ intro_marker, outro_marker, chapters }` (NO stream url — playback is always the
 *  deterministic /media/:id/stream endpoint). Pass `playback` to seed markers/chapters,
 *  or `null` to make playback-info 404 (absent).
 *
 *  Uses mockImplementation to route by URL so retry calls (which re-use the same
 *  mock) still get the correct response per endpoint, not the fallback queue response.
 *  Routing order: by-id (exact /media/:id) → playback-info → the up-next queue
 *  fall-through (the genre-similar list fetch, and the series-children ?parentId=). */
/**
 * The exact routes this page reads, as PATH builders + shape predicates.
 *
 * S193: every fetch double here now decides by PATHNAME (query stripped), suffix-
 * exact and prefix-tolerant, instead of by substring. Substring matching could not
 * tell the real route from a suffix-appended one — `'/api/v1/media/m1'.includes(…)`
 * is also true of `/api/v1/media/m1-MUTATED` — and it conflated routes that are NOT
 * the same: `u.includes('/api/v1/media/e2')` matched the by-id route, the
 * `/playback-info` sub-route and any id merely PREFIXED by `e2`, which is why every
 * stub in this file carried hand-written `&& !u.includes('playback-info')` /
 * `&& !u.includes('parentId')` exclusions. `isRoute` makes those exclusions
 * unnecessary: `/api/v1/media/e2/playback-info` simply does not END WITH
 * `/api/v1/media/e2`.
 *
 * `endsWith`, not `===`: the media base legitimately PREFIXES these paths on the hub
 * (`/api/v1/servers/{id}/proxy/api/v1/media/e2`), and `mountAt` can set a
 * `mediaApiBase`, so an exact-equality matcher would stop matching.
 */
const MEDIA_LIST_PATH = '/api/v1/media';
const byIdPath = (id: string): string => `${MEDIA_LIST_PATH}/${encodeURIComponent(id)}`;
const playbackInfoPath = (id: string): string => `${byIdPath(id)}/playback-info`;

/** The by-id detail route for `id` — NOT its `/playback-info` sub-route. */
const isById = (url: unknown, id: string): boolean => isRoute(url, byIdPath(id));

/**
 * ANY per-item playback-info route, for stubs that serve several ids (binge
 * navigation). A pathname SHAPE anchored at the end, so — unlike
 * `.includes('/playback-info')` — `/playback-info-MUTATED` and
 * `/api/v1/media-MUTATED/m1/playback-info` do not match.
 */
const isAnyPlaybackInfo = (url: unknown): boolean =>
  /\/api\/v1\/media\/[^/]+\/playback-info$/.test(pathnameOf(url));

/**
 * The series-children fetch: `GET /api/v1/media?parentId=<id>` — the SAME route as
 * the list/genre-queue fetch, so only the QUERY distinguishes it. Read as a parsed
 * parameter rather than the substring `'parentId=<id>'`, which would also fire on
 * `?notParentId=x` and on `?parentId=<id>-other`.
 */
const isChildrenOf = (url: unknown, parentId: string): boolean =>
  isRoute(url, MEDIA_LIST_PATH) && hasQuery(url, 'parentId', parentId);

function okFetch(item: MediaItem, playback: Partial<PlaybackInfo> | null = {}, items: MediaItem[] = []) {
  const fn = vi.fn().mockImplementation((url: string) => {
    const urlStr = String(url);
    // by-id endpoint: /api/v1/media/{id}. Suffix-exact, so it can no longer swallow
    // /playback-info or the ?parentId= children fetch — the two exclusions this
    // branch used to need are now structural. (The `/similar` branch that used to sit
    // above it was DEAD: PlayerPage has no `/similar` call — its queue is the
    // genre-similar LIST fetch, which the fall-through below already serves.)
    if (isById(urlStr, item.id)) {
      return Promise.resolve(jsonResponse({ item }));
    }
    // playback-info endpoint: /api/v1/media/{id}/playback-info
    if (isAnyPlaybackInfo(urlStr)) {
      if (playback === null) return Promise.resolve(errorResponse(404));
      return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [], ...playback }));
    }
    // Fallback: queue (for any other URL pattern, e.g. series children with parentId)
    return Promise.resolve(jsonResponse({ items, total: items.length }));
  });
  return fn;
}

const stub = { template: '<div />' };
function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app', name: 'browse', component: stub },
      { path: '/app/media/:id', name: 'media', component: stub },
      { path: '/app/settings', name: 'settings', component: stub },
      { path: '/app/player/:id', name: 'player', component: PlayerPage },
    ],
  });
}

const wrappers: VueWrapper[] = [];
/** Mount the player route through a <router-view> harness so onBeforeRouteLeave is a
 *  real route-component guard (matches production; no "must be a route component" warn). */
async function mountAt(
  id: string,
  fetchMock: ReturnType<typeof vi.fn>,
  provide: Record<string, unknown> = {},
) {
  vi.stubGlobal('fetch', fetchMock);
  const router = makeRouter();
  await router.push(`/app/player/${id}`);
  await router.isReady();
  const Harness = { template: '<router-view />' };
  const w = mount(Harness, { global: { plugins: [router], provide } });
  wrappers.push(w);
  return { w, router };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  // The SWR item cache (UI-2.1) is a module-level singleton shared across tests + with
  // MediaDetailPage; clear it so each test starts cold and by-id fetch assertions hold.
  clearMediaItemCache();
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('PlayerPage — load + stream resolution', () => {
  it('shows a loading skeleton before the fetch resolves', async () => {
    const fetchMock = vi.fn().mockReturnValue(new Promise(() => {})); // never resolves
    const { w } = await mountAt('m1', fetchMock);
    expect(w.find('[role="status"][aria-busy="true"]').exists()).toBe(true);
    expect(w.findComponent(Player).exists()).toBe(false);
  });

  it('fetches the title by id (unwrapping { item }) and renders <Player> with the direct-stream url', async () => {
    const fetchMock = okFetch(media({ id: 'm1', name: 'Dune: Part Two' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.exists()).toBe(true);
    expect((player.props('media') as MediaItem).name).toBe('Dune: Part Two');
    expect(player.props('streamUrl')).toBe('/media/m1/stream');
    // It hit the by-id endpoint — suffix-exact, so `/api/v1/media/m1-MUTATED` and
    // `/api/v1/media/m1/playback-info` no longer satisfy it (S193).
    //
    // ⚠ This used to read `expect(calls[0][0]).toContain('/api/v1/media/m1')` under the
    // comment "first call hit the by-id endpoint". That claim is FALSE and the substring
    // hid it: item and playback-info are dispatched CONCURRENTLY (UI-0.4), and
    // `/api/v1/media/m1/playback-info` CONTAINS `/api/v1/media/m1`, so whichever of the
    // two landed first satisfied it. Asserting the by-id call happened at all is the
    // claim this test can actually make; the order is asserted nowhere because the page
    // deliberately does not define one.
    expect(fetchMock.mock.calls.some(([u]) => isById(u, 'm1'))).toBe(true);
    expect(fetchMock.mock.calls.some(([u]) => isRoute(u, playbackInfoPath('m1')))).toBe(true);
  });

  it('still streams from /media/:id/stream when playback-info is absent (404)', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }), null); // playback-info → 404
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(Player).props('streamUrl')).toBe('/media/m1/stream');
  });

  it('supplies a synchronous streamUrlFor resolver that yields the direct-stream url', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const resolve = w.findComponent(Player).props('streamUrlFor') as (m: MediaItem) => string;
    expect(typeof resolve).toBe('function');
    expect(resolve(media({ id: 'abc 1' }))).toBe('/media/abc%201/stream'); // encoded
  });

  it('prefers the server-minted signed stream_url over the bare path', async () => {
    const signed = '/media/m1/stream?exp=9999999999&sig=abc123';
    const fetchMock = okFetch(media({ id: 'm1', stream_url: signed }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const player = w.findComponent(Player);
    // The <video> source (streamUrl prop) is the signed URL, not /media/m1/stream.
    expect(player.props('streamUrl')).toBe(signed);
    // The resolver also returns the signed URL for an item that carries one.
    const resolve = player.props('streamUrlFor') as (m: MediaItem) => string;
    expect(resolve(media({ id: 'm1', stream_url: signed }))).toBe(signed);
    // ...and still falls back to the bare path for a list row without one.
    expect(resolve(media({ id: 'm2' }))).toBe('/media/m2/stream');
  });

  it('resolves a root-relative stream_url against the direct base (hub: paired server origin), NOT the proxy base', async () => {
    // On the hub `mediaApiBase` is the relay-proxy base and `mediaDirectBase` is the
    // paired server's own origin. A signed, root-relative stream_url must stream
    // straight from the server (direct base), bypassing the proxy.
    const signed = '/media/m1/stream?exp=9999999999&sig=abc123';
    const fetchMock = okFetch(media({ id: 'm1', stream_url: signed }));
    const { w } = await mountAt('m1', fetchMock, {
      mediaApiBase: '/api/v1/servers/srv-1/proxy',
      mediaDirectBase: 'https://server.test',
    });
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('streamUrl')).toBe(`https://server.test${signed}`);
    // The bare-path branch resolves against the direct base too.
    const resolve = player.props('streamUrlFor') as (m: MediaItem) => string;
    expect(resolve(media({ id: 'm2' }))).toBe('https://server.test/media/m2/stream');
  });

  it('resolves a root-relative stream_url against the media-api base when no direct base is provided (media server)', async () => {
    const signed = '/media/m1/stream?exp=9999999999&sig=abc123';
    const fetchMock = okFetch(media({ id: 'm1', stream_url: signed }));
    // mediaApiBase given, but mediaDirectBase absent → resolve against the api base.
    const { w } = await mountAt('m1', fetchMock, { mediaApiBase: 'https://server.test' });
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('streamUrl')).toBe(`https://server.test${signed}`);
    const resolve = player.props('streamUrlFor') as (m: MediaItem) => string;
    expect(resolve(media({ id: 'm2' }))).toBe('https://server.test/media/m2/stream');
  });

  // ── S247: the relay is the byte-stream FALLBACK, and direct is preferred ──
  //
  // These two are a matched pair and must be read together. They differ in
  // exactly ONE input — whether the selected server advertised a reachable
  // public origin — and they assert opposite bases. Either one alone would be
  // ambiguous: the fallback test alone cannot tell "the relay was chosen" from
  // "nothing was chosen", and the preference test alone cannot tell "direct was
  // preferred" from "direct is the only thing this code can produce".
  it('S247: falls back to the RELAY base for the byte stream when the server has no reachable URL', async () => {
    // The population S247 exists for: a hub user whose paired server advertises
    // no public origin. `mediaDirectBaseFor()` returns '' for that server, so
    // `directBase || apiBase` resolves to the relay-proxy base — which the hub
    // now genuinely serves (anchored `/media/{id}/stream`, Range/206 carried).
    // Before S247 this same URL was produced and then 403'd/404'd, so playback
    // for this user was simply dead.
    const signed = '/media/m1/stream?exp=9999999999&sig=abc123';
    const fetchMock = okFetch(media({ id: 'm1', stream_url: signed }));
    const { w } = await mountAt('m1', fetchMock, {
      mediaApiBase: '/api/v1/servers/srv-1/proxy',
      // No reachable origin — exactly what mediaDirectBaseFor() returns then.
      mediaDirectBase: '',
    });
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('streamUrl')).toBe(`/api/v1/servers/srv-1/proxy${signed}`);
    const resolve = player.props('streamUrlFor') as (m: MediaItem) => string;
    expect(resolve(media({ id: 'm2' }))).toBe('/api/v1/servers/srv-1/proxy/media/m2/stream');
  });

  it('S247: prefers the DIRECT base whenever one exists, so the relay never pays the bandwidth needlessly', async () => {
    // The control for the test above. Same relay base, same item, same signed
    // path — the ONLY difference is that the server advertised an origin. Every
    // byte must go straight to it, because relaying moves the whole file (and
    // its egress cost) onto the hub. Flipping the `||` operands in
    // `streamUrlFor()` reddens this test and only this pair.
    const signed = '/media/m1/stream?exp=9999999999&sig=abc123';
    const fetchMock = okFetch(media({ id: 'm1', stream_url: signed }));
    const { w } = await mountAt('m1', fetchMock, {
      mediaApiBase: '/api/v1/servers/srv-1/proxy',
      mediaDirectBase: 'https://server.test',
    });
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('streamUrl')).toBe(`https://server.test${signed}`);
    expect(player.props('streamUrl')).not.toContain('/proxy');
    const resolve = player.props('streamUrlFor') as (m: MediaItem) => string;
    expect(resolve(media({ id: 'm2' }))).toBe('https://server.test/media/m2/stream');
    expect(resolve(media({ id: 'm2' }))).not.toContain('/proxy');
  });

  it('returns an absolute http(s) stream_url unchanged even when a direct base is provided', async () => {
    const absolute = 'https://cdn.test/media/m1/stream?sig=abc';
    const fetchMock = okFetch(media({ id: 'm1', stream_url: absolute }));
    const { w } = await mountAt('m1', fetchMock, {
      mediaApiBase: '/api/v1/servers/srv-1/proxy',
      mediaDirectBase: 'https://server.test',
    });
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('streamUrl')).toBe(absolute);
    const resolve = player.props('streamUrlFor') as (m: MediaItem) => string;
    expect(resolve(media({ id: 'm9', stream_url: absolute }))).toBe(absolute);
  });

  it('shows an error state with the catalog Retry/Go back actions when the by-id fetch fails, and Retry re-loads', async () => {
    // UI-0.4: item + playback-info fire concurrently, so this routes by URL (not by
    // call order). The by-id endpoint fails once then succeeds on retry.
    let byIdCalls = 0;
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      const u = String(url);
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'm1')) {
        byIdCalls += 1;
        return byIdCalls === 1
          ? Promise.resolve(errorResponse(500)) // initial by-id fails
          : Promise.resolve(jsonResponse({ item: media({ id: 'm1' }) })); // retry by-id
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 })); // queue
    });
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(Player).exists()).toBe(false);
    expect(w.text()).toContain('Can’t start playback right now');
    expect(w.findAll('button').map((b) => b.text())).toContain('Go back');

    const retry = w.findAll('button').find((b) => b.text() === 'Retry');
    expect(retry).toBeTruthy();
    await retry!.trigger('click');
    await flushPromises();
    expect(w.findComponent(Player).exists()).toBe(true);
  });
});

describe('PlayerPage — playback-info (chapters + skip markers)', () => {
  it('maps server chapters (start_seconds → start) onto the Player', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }), {
      chapters: [
        { start_seconds: 0, end_seconds: 60, title: 'Cold open' },
        { start_seconds: 90, end_seconds: 200 },
      ],
    });
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(Player).props('chapters')).toEqual([
      { start: 0, end: 60, title: 'Cold open' },
      { start: 90, end: 200, title: undefined },
    ]);
  });

  it('maps intro/outro markers (start_seconds/end_seconds → start/end) onto the Player', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }), {
      intro_marker: { start_seconds: 5, end_seconds: 35 },
      outro_marker: { start_seconds: 600, end_seconds: 660 },
    });
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('introMarker')).toEqual({ start: 5, end: 35 });
    expect(player.props('outroMarker')).toEqual({ start: 600, end: 660 });
  });

  it('passes empty chapters + null markers when playback-info is absent', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }), null); // playback-info 404
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('chapters')).toEqual([]);
    expect(player.props('introMarker')).toBeNull();
    expect(player.props('outroMarker')).toBeNull();
  });

  // UI-0.4: item + playback-info are fired CONCURRENTLY (both dispatched before
  // either is awaited). `loading` gates on the item ONLY, so the <Player> mounts as
  // soon as the item resolves even if playback-info never settles — markers just stay
  // empty and fill in reactively later.
  it('clears loading and mounts <Player> when the item resolves even if playback-info never settles', async () => {
    const item = media({ id: 'm1' });
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      const u = String(url);
      if (isAnyPlaybackInfo(u)) return new Promise<Response>(() => {}); // NEVER resolves
      if (isById(u, 'm1')) {
        return Promise.resolve(jsonResponse({ item }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    // Player mounted (loading cleared) despite the hung playback-info request.
    const player = w.findComponent(Player);
    expect(player.exists()).toBe(true);
    expect(player.props('streamUrl')).toBe('/media/m1/stream');
    // Markers stay empty until playback-info lands (it never does here).
    expect(player.props('chapters')).toEqual([]);
    expect(player.props('introMarker')).toBeNull();
    // playback-info WAS dispatched (concurrent), not skipped.
    expect(fetchMock.mock.calls.some(([u]) => isRoute(u, playbackInfoPath('m1')))).toBe(true);
  });
});

describe('PlayerPage — up-next queue', () => {
  it('builds a genre-scoped queue (excludes self, caps at 12) for movies', async () => {
    // Movie: loadQueue falls through to genre path, loadEpisodeNeighbours returns early
    const base = media({ id: 'm1', genres: ['Sci-Fi'] });
    const items: MediaItem[] = [base, ...Array.from({ length: 13 }, (_, i) => media({ id: `s${i}` }))];
    const fetchMock = okFetch(base, {}, items);
    await mountAt('m1', fetchMock);
    await flushPromises();
    await flushPromises(); // drain loadQueue's fetch + .then (fire-and-forget after item resolves)
    const player = usePlayerStore();
    // Movie uses genre-scoped queue: self excluded, capped at 12
    expect(player.queue.find((m) => m.id === 'm1')).toBeUndefined(); // self excluded
    expect(player.queue).toHaveLength(12); // capped
    expect(player.upNext?.id).toBe('s0');
  });

  it('skips the queue fetch and sets empty queue when the title has no genres', async () => {
    // loadQueue returns early (genre=undefined) without making a network call
    const fetchMock = okFetch(media({ id: 'm1', genres: [] }));
    await mountAt('m1', fetchMock);
    await flushPromises();
    const player = usePlayerStore();
    expect(player.queue).toHaveLength(0);
  });

  // S12 (updates.md #12) — DETERMINISTIC auto-play-next. The queue used to be written by
  // TWO unawaited racers: the genre-similar `loadQueue` and the episode-ordered
  // `loadEpisodeNeighbours`. When the genre fetch resolved LAST it clobbered the
  // authoritative episode order.
  //
  // These tests do NOT sample the race with a timer (a 40ms/80ms window is a coin flip
  // dressed as evidence, and repeating it N times proves nothing). Instead the genre
  // response is held behind a DEFERRED promise the test itself resolves: the "slow genre
  // fetch lands LAST" interleaving — the exact one the old code lost to — is FORCED, not
  // hoped for. If the genre fetch is issued at all, its response is guaranteed to arrive
  // after the episode-ordered path has already written the queue.
  // The genre-similar queue: `GET /api/v1/media?…&sort=rating&…` (buildMediaUrl, in
  // PlayerPage.vue:234). Path + PARSED query, not two substrings: `'sort=rating'`
  // also matches `?sort=ratingX`, and `'/api/v1/media?'` misses a base-prefixed url
  // with no query at all.
  const isGenreQueue = (u: string): boolean =>
    isRoute(u, MEDIA_LIST_PATH) && hasQuery(u, 'sort', 'rating');

  /** A promise whose settlement the TEST controls — no timers, no sampling, no retries. */
  function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((r) => {
      resolve = r;
    });
    return { promise, resolve };
  }

  it('deterministically seeds remaining series episodes even when the genre queue fetch resolves LAST (race regression)', async () => {
    function ep(over: Partial<MediaItem> & { id: string }): MediaItem {
      // Real genre so loadQueue would issue a genre-similar fetch under the old racy code.
      return media({ name: over.id, type: 'episode', genres: ['Sci-Fi'], ...over });
    }
    const e1 = ep({ id: 'q-e1', parent_id: 'q-ser', season_number: 1, episode_number: 1 });
    const e2 = ep({ id: 'q-e2', parent_id: 'q-ser', season_number: 1, episode_number: 2 });
    const e3 = ep({ id: 'q-e3', parent_id: 'q-ser', season_number: 1, episode_number: 3 });
    // Genre-similar rows the held-open loadQueue fetch would return — these must NOT win.
    const g1 = media({ id: 'q-g1', type: 'movie', genres: ['Sci-Fi'] });
    const g2 = media({ id: 'q-g2', type: 'movie', genres: ['Sci-Fi'] });
    // The genre response is HELD until the test releases it — see the note above.
    const genreGate = deferred<Response>();
    let genreRequests = 0;
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isGenreQueue(u)) {
        genreRequests += 1;
        return genreGate.promise;
      }
      // Series-tree + by-id + playback-info all resolve IMMEDIATELY.
      if (isById(u, 'q-e1')) return Promise.resolve(jsonResponse({ item: e1 }));
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'q-ser')) {
        return Promise.resolve(jsonResponse({ item: media({ id: 'q-ser', type: 'series' }) }));
      }
      if (isChildrenOf(u, 'q-ser')) return Promise.resolve(jsonResponse({ items: [e1, e2, e3], total: 3 }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    await mountAt('q-e1', fetchMock);
    await flushPromises();
    await flushPromises();
    const player = usePlayerStore();
    // The awaited episode-neighbour path seeded the authoritative queue [e2, e3].
    expect(player.queue.map((m) => m.id)).toEqual(['q-e2', 'q-e3']);

    // Release the genre response NOW — strictly after the episode-ordered write. Under the
    // old two-writer code the genre fetch IS in flight here and this resolve() deterministically
    // clobbers the queue to [q-g1, q-g2]. Under the fix the fetch was never issued, so the
    // resolve is inert. (The `CONTROL` test below proves this gate is not inert by construction.)
    genreGate.resolve(jsonResponse({ items: [g1, g2], total: 2 }));
    await flushPromises();
    await flushPromises();
    expect(player.queue.map((m) => m.id)).toEqual(['q-e2', 'q-e3']);
    // The deterministic fix short-circuits the genre queue for an episode WITH a next
    // neighbour: the genre fetch is never even issued.
    expect(genreRequests).toBe(0);
  });

  it('CONTROL: the identical deferred genre gate DOES reach player.setQueue when loadQueue is the legitimate writer', async () => {
    // Non-inertness control for the race test above. That test asserts a NEGATIVE ("the
    // released genre response did not overwrite the queue"), which a mis-routed fetch mock
    // or a dead gate would satisfy vacuously. Here the SAME gate + the SAME `sort=rating`
    // URL matcher is used on a MOVIE, where loadQueue is the rightful writer: the request IS
    // issued, the queue stays empty while the gate is held, and releasing the gate writes
    // the genre rows through. So a vacuous pass in the race test is ruled out.
    const base = media({ id: 'ctl-m1', type: 'movie', genres: ['Sci-Fi'] });
    const g1 = media({ id: 'ctl-g1', type: 'movie', genres: ['Sci-Fi'] });
    const g2 = media({ id: 'ctl-g2', type: 'movie', genres: ['Sci-Fi'] });
    const genreGate = deferred<Response>();
    let genreRequests = 0;
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isGenreQueue(u)) {
        genreRequests += 1;
        return genreGate.promise;
      }
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'ctl-m1')) return Promise.resolve(jsonResponse({ item: base }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    await mountAt('ctl-m1', fetchMock);
    await flushPromises();
    await flushPromises();
    const player = usePlayerStore();
    // The gate really is wired to the production genre URL...
    expect(genreRequests).toBe(1);
    // ...and it really is holding the response open (nothing written yet).
    expect(player.queue).toHaveLength(0);
    // ...and releasing it really does propagate all the way to player.setQueue.
    genreGate.resolve(jsonResponse({ items: [g1, g2], total: 2 }));
    await flushPromises();
    await flushPromises();
    expect(player.queue.map((m) => m.id)).toEqual(['ctl-g1', 'ctl-g2']);
  });

  it('treats a type:"episode" row with NO parsed episode_number as an episode (up-next = next episode, not genre rows)', async () => {
    // S12 residual. `loadEpisodeNeighbours` calls an item an episode when
    // `type === 'episode' || episode_number != null`, and `series-grouping.episodesOf()`
    // uses the same union — so a `type:'episode'` row with a NULL episode_number IS in the
    // ordered playback list. `applyItem` used to test `episode_number` ALONE, so for such a
    // row it skipped the episode path entirely and went straight to loadQueue. Before S12
    // that was survivable (loadQueue had its own `type === 'episode'` cache lookup); S12
    // deleted that lookup, so the narrower predicate silently stranded these rows on the
    // genre queue with no prev/next. The server produces this shape whenever the scanner
    // parsed no episode number (phlix-server MediaItemShaper.php:279 → episode_number null).
    function ep(over: Partial<MediaItem> & { id: string }): MediaItem {
      return media({ name: over.id, type: 'episode', genres: ['Sci-Fi'], ...over });
    }
    const e1 = ep({ id: 'nx-e1', parent_id: 'nx-ser', season_number: 1, episode_number: 1 });
    // The row under test: typed as an episode, but the scanner parsed no episode number.
    const e2 = ep({ id: 'nx-e2', parent_id: 'nx-ser', season_number: 1, episode_number: null });
    const e3 = ep({ id: 'nx-e3', parent_id: 'nx-ser', season_number: 2, episode_number: 1 });
    const g1 = media({ id: 'nx-g1', type: 'movie', genres: ['Sci-Fi'] });
    const genreGate = deferred<Response>();
    let genreRequests = 0;
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isGenreQueue(u)) {
        genreRequests += 1;
        return genreGate.promise;
      }
      if (isById(u, 'nx-e2')) return Promise.resolve(jsonResponse({ item: e2 }));
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'nx-ser')) {
        return Promise.resolve(jsonResponse({ item: media({ id: 'nx-ser', type: 'series' }) }));
      }
      if (isChildrenOf(u, 'nx-ser')) return Promise.resolve(jsonResponse({ items: [e1, e2, e3], total: 3 }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { w } = await mountAt('nx-e2', fetchMock);
    await flushPromises();
    await flushPromises();
    const player = usePlayerStore();
    // Playback order is [nx-e1, nx-e2 (no number → last in S1), nx-e3 (S2E1)].
    expect((w.findComponent(Player).props('nextEpisode') as MediaItem | null)?.id).toBe('nx-e3');
    expect((w.findComponent(Player).props('prevEpisode') as MediaItem | null)?.id).toBe('nx-e1');
    expect(player.queue.map((m) => m.id)).toEqual(['nx-e3']);
    // The genre fallback must never have been reached for a row that HAS a next episode.
    expect(genreRequests).toBe(0);
    // Release the gate anyway: even if a future change re-issues the fetch, the episode
    // order must survive it.
    genreGate.resolve(jsonResponse({ items: [g1], total: 1 }));
    await flushPromises();
    await flushPromises();
    expect(player.queue.map((m) => m.id)).toEqual(['nx-e3']);
  });

  it('reseeds the up-next queue from the CACHED series order on binge navigation (no re-fetch, no genre queue)', async () => {
    // Binge fast path: after the first episode fetched + cached the series tree, advancing
    // to a sibling must reseed the queue from seriesEpisodeCache WITHOUT re-walking the
    // tree AND without falling back to the genre queue.
    function ep(over: Partial<MediaItem> & { id: string }): MediaItem {
      return media({ name: over.id, type: 'episode', genres: ['Sci-Fi'], ...over });
    }
    const e1 = ep({ id: 'bz-e1', parent_id: 'bz-ser', season_number: 1, episode_number: 1 });
    const e2 = ep({ id: 'bz-e2', parent_id: 'bz-ser', season_number: 1, episode_number: 2 });
    const e3 = ep({ id: 'bz-e3', parent_id: 'bz-ser', season_number: 1, episode_number: 3 });
    const byId: Record<string, MediaItem> = { 'bz-e1': e1, 'bz-e2': e2, 'bz-e3': e3 };
    // Same deferred gate as the race test: if anything DID fire the genre queue during the
    // binge, its response is forced to land after both navigations have settled.
    const genreGate = deferred<Response>();
    let genreRequests = 0;
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isGenreQueue(u)) {
        genreRequests += 1;
        return genreGate.promise;
      }
      if (isById(u, 'bz-e1')) return Promise.resolve(jsonResponse({ item: byId['bz-e1'] }));
      if (isById(u, 'bz-e2')) return Promise.resolve(jsonResponse({ item: byId['bz-e2'] }));
      if (isById(u, 'bz-e3')) return Promise.resolve(jsonResponse({ item: byId['bz-e3'] }));
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'bz-ser')) {
        return Promise.resolve(jsonResponse({ item: media({ id: 'bz-ser', type: 'series' }) }));
      }
      if (isChildrenOf(u, 'bz-ser')) return Promise.resolve(jsonResponse({ items: [e1, e2, e3], total: 3 }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { router } = await mountAt('bz-e1', fetchMock);
    await flushPromises();
    await flushPromises();
    const player = usePlayerStore();
    expect(player.queue.map((m) => m.id)).toEqual(['bz-e2', 'bz-e3']);
    const childrenCalls = () =>
      fetchMock.mock.calls.filter((c) => isChildrenOf(c[0], 'bz-ser')).length;
    expect(childrenCalls()).toBe(1);

    // Binge to the next sibling — CACHE HIT: queue reseeds to [e3] from the cached order,
    // with no series-tree re-walk and no genre fallback.
    await router.push('/app/player/bz-e2');
    await flushPromises();
    await flushPromises();
    expect(player.queue.map((m) => m.id)).toEqual(['bz-e3']);
    expect(childrenCalls()).toBe(1); // series tree NOT re-fetched (cache hit)
    expect(genreRequests).toBe(0); // genre queue never used across the whole binge
    // Release the (never-issued) genre gate last: the cache-seeded queue must survive it.
    genreGate.resolve(jsonResponse({ items: [media({ id: 'bz-g9' })], total: 1 }));
    await flushPromises();
    await flushPromises();
    expect(player.queue.map((m) => m.id)).toEqual(['bz-e3']);
  });

  it('falls through to the genre-similar queue for the LAST episode (no next neighbour), which is NOT short-circuited', async () => {
    // S12 fall-through edge: an episode with a genre but NO next neighbour (series finale)
    // must NOT early-return in applyItem. loadEpisodeNeighbours resolves nextEp=null and
    // seeds no queue (remaining empty), so applyItem falls through to the genre fallback —
    // the finale still gets an up-next queue instead of a dead one.
    function ep(over: Partial<MediaItem> & { id: string }): MediaItem {
      return media({ name: over.id, type: 'episode', genres: ['Sci-Fi'], ...over });
    }
    const e1 = ep({ id: 'fe-e1', parent_id: 'fe-ser', season_number: 1, episode_number: 1 });
    const e2 = ep({ id: 'fe-e2', parent_id: 'fe-ser', season_number: 1, episode_number: 2 }); // finale
    const g1 = media({ id: 'fe-g1', type: 'movie', genres: ['Sci-Fi'] });
    const g2 = media({ id: 'fe-g2', type: 'movie', genres: ['Sci-Fi'] });
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isGenreQueue(u)) return Promise.resolve(jsonResponse({ items: [g1, g2], total: 2 }));
      if (isById(u, 'fe-e2')) return Promise.resolve(jsonResponse({ item: e2 }));
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'fe-ser')) {
        return Promise.resolve(jsonResponse({ item: media({ id: 'fe-ser', type: 'series' }) }));
      }
      if (isChildrenOf(u, 'fe-ser')) return Promise.resolve(jsonResponse({ items: [e1, e2], total: 2 }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { w } = await mountAt('fe-e2', fetchMock);
    await flushPromises();
    await flushPromises();
    await flushPromises(); // drain the fall-through genre fetch + its .then
    const player = usePlayerStore();
    // Finale: no next episode, so applyItem did NOT early-return.
    expect(w.findComponent(Player).props('nextEpisode')).toBeNull();
    // The genre fallback fired (proving the fall-through) and seeded the up-next queue.
    expect(fetchMock.mock.calls.some(([u]) => isGenreQueue(String(u)))).toBe(true);
    expect(player.queue.map((m) => m.id)).toEqual(['fe-g1', 'fe-g2']);
  });
});

describe('PlayerPage — prev/next episode (U2)', () => {
  function ep(over: Partial<MediaItem> & { id: string }): MediaItem {
    return media({ name: over.id, type: 'episode', genres: [], ...over });
  }

  /** URL-routed fetch so the episode-neighbour walk (parent lookup + parentId
   *  children) resolves deterministically regardless of call order. */
  function routedFetch(routes: { match: (url: string) => boolean; body: unknown }[]) {
    return vi.fn((url: string) => {
      const hit = routes.find((r) => r.match(url));
      return Promise.resolve(jsonResponse(hit ? hit.body : { items: [], total: 0 }));
    });
  }

  it('resolves prev/next across the series and passes them + autoplay to the Player', async () => {
    const e1 = ep({ id: 'e1', parent_id: 'ser1', season_number: 1, episode_number: 1 });
    const e2 = ep({ id: 'e2', parent_id: 'ser1', season_number: 1, episode_number: 2 });
    const e3 = ep({ id: 'e3', parent_id: 'ser1', season_number: 2, episode_number: 1 }); // cross-season
    const fetchMock = routedFetch([
      { match: (u) => isById(u, 'e2'), body: { item: e2 } },
      { match: (u) => isAnyPlaybackInfo(u), body: { intro_marker: null, outro_marker: null, chapters: [] } },
      { match: (u) => isById(u, 'ser1'), body: { item: media({ id: 'ser1', type: 'series' }) } },
      { match: (u) => isChildrenOf(u, 'ser1'), body: { items: [e1, e2, e3], total: 3 } },
    ]);
    const { w } = await mountAt('e2', fetchMock);
    await flushPromises();
    await flushPromises();
    const player = w.findComponent(Player);
    expect((player.props('prevEpisode') as MediaItem | null)?.id).toBe('e1');
    expect((player.props('nextEpisode') as MediaItem | null)?.id).toBe('e3'); // rolls into next season
    expect(player.props('autoplay')).toBe(true);
  });

  it('leaves prev/next null for a movie (no neighbour fetch)', async () => {
    const fetchMock = okFetch(media({ id: 'm1', type: 'movie' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.props('prevEpisode')).toBeNull();
    expect(player.props('nextEpisode')).toBeNull();
  });

  it('navigates to the adjacent episode route on the Player play-episode emit', async () => {
    const fetchMock = okFetch(media({ id: 'e2', type: 'episode' }));
    const { w, router } = await mountAt('e2', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(Player).vm.$emit('play-episode', media({ id: 'e3' }));
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'e3' } });
  });

  it('excludes Specials (season 0) from the auto-advance chain (Next off the finale is disabled)', async () => {
    const e1 = ep({ id: 'sp-e1', parent_id: 'sp-ser', season_number: 1, episode_number: 1 });
    const e2 = ep({ id: 'sp-e2', parent_id: 'sp-ser', season_number: 1, episode_number: 2 }); // finale
    const sp = ep({ id: 'sp-x', parent_id: 'sp-ser', season_number: 0, episode_number: 1 }); // Special
    const fetchMock = routedFetch([
      { match: (u) => isById(u, 'sp-e2'), body: { item: e2 } },
      { match: (u) => isAnyPlaybackInfo(u), body: { intro_marker: null, outro_marker: null, chapters: [] } },
      { match: (u) => isById(u, 'sp-ser'), body: { item: media({ id: 'sp-ser', type: 'series' }) } },
      { match: (u) => isChildrenOf(u, 'sp-ser'), body: { items: [e1, e2, sp], total: 3 } },
    ]);
    const { w } = await mountAt('sp-e2', fetchMock);
    await flushPromises();
    await flushPromises();
    const player = w.findComponent(Player);
    expect((player.props('prevEpisode') as MediaItem | null)?.id).toBe('sp-e1');
    expect(player.props('nextEpisode')).toBeNull(); // finale → Special is NOT auto-advanced into
  });

  it('reuses the cached series order on sibling navigation — no re-fetch of the series tree', async () => {
    // Distinct series id so the module-level cache entry is unique to this test.
    const e1 = ep({ id: 'cache-e1', parent_id: 'cache-ser', season_number: 1, episode_number: 1 });
    const e2 = ep({ id: 'cache-e2', parent_id: 'cache-ser', season_number: 1, episode_number: 2 });
    const e3 = ep({ id: 'cache-e3', parent_id: 'cache-ser', season_number: 1, episode_number: 3 });
    const byId: Record<string, MediaItem> = { 'cache-e1': e1, 'cache-e2': e2, 'cache-e3': e3 };
    const fetchMock = routedFetch([
      { match: (u) => isById(u, 'cache-e1'), body: { item: byId['cache-e1'] } },
      { match: (u) => isById(u, 'cache-e2'), body: { item: byId['cache-e2'] } },
      { match: (u) => isById(u, 'cache-e3'), body: { item: byId['cache-e3'] } },
      { match: (u) => isAnyPlaybackInfo(u), body: { intro_marker: null, outro_marker: null, chapters: [] } },
      { match: (u) => isById(u, 'cache-ser'), body: { item: media({ id: 'cache-ser', type: 'series' }) } },
      { match: (u) => isChildrenOf(u, 'cache-ser'), body: { items: [e1, e2, e3], total: 3 } },
    ]);

    const { w, router } = await mountAt('cache-e2', fetchMock);
    await flushPromises();
    await flushPromises();
    // First load fetched the series tree exactly once: parent-hop + root children.
    const rootHopCalls = () => fetchMock.mock.calls.filter((c) => isById(c[0], 'cache-ser')).length;
    const childrenCalls = () => fetchMock.mock.calls.filter((c) => isChildrenOf(c[0], 'cache-ser')).length;
    expect(rootHopCalls()).toBe(1);
    expect(childrenCalls()).toBe(1);
    expect((w.findComponent(Player).props('nextEpisode') as MediaItem | null)?.id).toBe('cache-e3');

    // Navigate to the next sibling (same series) — should be a CACHE HIT: no new
    // series-root lookup, no new children fetch.
    await router.push('/app/player/cache-e3');
    await flushPromises();
    await flushPromises();
    expect(rootHopCalls()).toBe(1); // unchanged — series tree not re-walked
    expect(childrenCalls()).toBe(1); // unchanged — children not re-fetched
    const player = w.findComponent(Player);
    expect((player.props('prevEpisode') as MediaItem | null)?.id).toBe('cache-e2'); // recomputed from cache
    expect(player.props('nextEpisode')).toBeNull(); // e3 is the last numbered episode
  });
});

describe('PlayerPage — navigation + handoff', () => {
  it('navigates to the next player route on the Player play-next emit', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(Player).vm.$emit('play-next', media({ id: 'm2' }));
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm2' } });
  });

  it('hides the mini-player on enter so the full player reclaims playback', async () => {
    const player = usePlayerStore();
    player.showMiniPlayer(); // pretend we arrived from the docked mini-player
    expect(player.miniPlayer).toBe(true);
    const fetchMock = okFetch(media({ id: 'm1' }));
    await mountAt('m1', fetchMock);
    await flushPromises();
    expect(player.miniPlayer).toBe(false);
  });

  it('hands off to the mini-player on route-leave when a session is live', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const player = usePlayerStore();
    expect(player.miniPlayer).toBe(false);
    expect(player.current?.id).toBe('m1'); // <Player> seeded the store
    expect(player.streamUrl).toBe('/media/m1/stream');

    await router.push('/app'); // leave the player route
    await flushPromises();
    expect(player.miniPlayer).toBe(true);
  });

  it('does not show the mini-player on leave when there is no live session', async () => {
    const fetchMock = vi.fn().mockResolvedValue(errorResponse(500)); // load fails → no <Player>
    const { router } = await mountAt('bad', fetchMock);
    await flushPromises();
    const player = usePlayerStore();
    expect(player.current).toBeNull();

    await router.push('/app');
    await flushPromises();
    expect(player.miniPlayer).toBe(false);
  });
});

describe('PlayerPage — resume + theater + ambient', () => {
  it('restores the resume prompt on open from the persisted resume map', async () => {
    localStorage.setItem('phlix.resume', JSON.stringify({ m1: 500 }));
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    // the resume prompt is owned by <Player> (R3.8) — this proves the page feeds the
    // right id so the resume map entry resolves end-to-end.
    expect(w.find('[role="region"][aria-label="Resume playback"]').exists()).toBe(true);
  });

  it('widens + dims the page (is-theater) when <Player> emits theater', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.find('.player-page').classes()).not.toContain('is-theater');
    w.findComponent(Player).vm.$emit('theater', true);
    await w.vm.$nextTick();
    expect(w.find('.player-page').classes()).toContain('is-theater');
  });

  it('mirrors the theater toggle into the shared player-UI store (drives the shell chrome removal — S34 fix)', async () => {
    // The shell (PhlixApp) removes its chrome (`shell--flush`) on the SAME trigger as
    // the 100dvh growth, reading this shared flag. Default is false → the non-theater
    // player view keeps its header; entering theater surfaces `true` up to the shell.
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const playerUi = usePlayerUiStore();
    expect(playerUi.theaterActive).toBe(false); // default: chrome stays (regression guard)
    w.findComponent(Player).vm.$emit('theater', true);
    await w.vm.$nextTick();
    expect(playerUi.theaterActive).toBe(true); // entering theater flushes the shell
    w.findComponent(Player).vm.$emit('theater', false);
    await w.vm.$nextTick();
    expect(playerUi.theaterActive).toBe(false); // leaving theater restores the chrome
  });

  it('keeps the shared theater state across binge (player→player) navigation — the page instance is reused, no reset', async () => {
    const routed = vi.fn((url: string) => {
      const u = String(url);
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'm1')) return Promise.resolve(jsonResponse({ item: media({ id: 'm1' }) }));
      if (isById(u, 'm2')) return Promise.resolve(jsonResponse({ item: media({ id: 'm2' }) }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { w, router } = await mountAt('m1', routed);
    await flushPromises();
    const playerUi = usePlayerUiStore();
    w.findComponent(Player).vm.$emit('theater', true);
    await w.vm.$nextTick();
    expect(playerUi.theaterActive).toBe(true);

    // Binge-advance to another player route: same PlayerPage instance (param change,
    // NOT a remount → no onBeforeUnmount), so theater persists into the next title.
    await router.push('/app/player/m2');
    await flushPromises();
    expect(playerUi.theaterActive).toBe(true);
  });

  it('grows the stage to 100dvh under theater, keeping the default 16:9/90vh cap (S34)', () => {
    // jsdom does not apply an SFC's compiled <style>, so pin the sizing contract
    // off the raw source. The DEFAULT stage carries no viewport-height cap; the
    // theater stage fills 100dvh once the shell chrome is gone.
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './PlayerPage.vue'), 'utf8');
    // The loading skeleton keeps the 16:9 / 90vh footprint as the default look.
    expect(src).toMatch(/\.player-page__skeleton\s*\{[\s\S]*?aspect-ratio:\s*16\s*\/\s*9;[\s\S]*?max-height:\s*90vh;/);
    // The theater stage grows full-bleed.
    const rule = src.match(/\.player-page\.is-theater\s+\.player-page__stage\s*\{([\s\S]*?)\}/);
    expect(rule, 'a theater stage rule exists').toBeTruthy();
    const body = rule![1];
    expect(body).toMatch(/padding:\s*0;/); // gutter removed
    expect(body).toMatch(/height:\s*100dvh;/); // fills the dynamic viewport
    // S232: NOT a duplicate `height: 100vh` line — lightningcss collapses those,
    // so the fallback would be deleted from dist/ and ship as nothing.
    expect(body, 'the vh fallback belongs in @supports, not a duplicate pair').not.toMatch(/100vh/);
  });

  it('declares the no-`dvh` stage fallback in an @supports block (S232)', () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './PlayerPage.vue'), 'utf8');
    const block = src.match(
      /@supports not \(height: 100dvh\)\s*\{\s*\.player-page\.is-theater\s+\.player-page__stage\s*\{([\s\S]*?)\}/,
    );
    expect(block, 'an @supports not (height: 100dvh) block wraps the theater stage').toBeTruthy();
    expect(block![1]).toMatch(/height:\s*100vh;/);
  });

  it('SHIPS that stage fallback in the built dist/style.css (S232)', () => {
    // The bug this replaces: `100vh` was absent from the built artifact while a
    // source-text assertion claimed the fallback existed.
    const bodies = supportsBlockBodies(
      readBuiltCss('style.css'),
      'not (height:100dvh)',
      '.player-page.is-theater .player-page__stage[data-v-',
    );
    expect(bodies.length, 'dist/style.css carries the theater stage dvh fallback').toBe(1);
    expect(bodies[0]).toContain('height:100vh');
  });

  it('escapes the poster url in the ambient backdrop so it cannot break out of CSS url()', async () => {
    const fetchMock = okFetch(media({ id: 'm1', poster_url: 'evil.jpg") ; background: url("x' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const style = w.find('.player-page__ambient').attributes('style') ?? '';
    expect(style).toContain('\\"'); // inner quotes backslash-escaped
    expect(style).not.toMatch(/url\("evil\.jpg"\)/); // not left as a bare closeable url
  });

  it('omits the ambient backdrop when the title has no poster', async () => {
    const fetchMock = okFetch(media({ id: 'm1', poster_url: null }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.find('.player-page__ambient').exists()).toBe(false);
  });
});

describe('PlayerPage — edge cases', () => {
  it('goes back via router.back when <Player> emits back', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    w.findComponent(Player).vm.$emit('back');
    expect(back).toHaveBeenCalled();
  });

  it('treats a failed up-next queue fetch as non-fatal (player still renders, empty queue)', async () => {
    // UI-0.4: item + playback-info fire concurrently → route by URL, not call order.
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      const u = String(url);
      // The up-next queue is the genre-similar LIST fetch (`/api/v1/media?…sort=rating`),
      // NOT a `/similar` route — PlayerPage.vue has no `/similar` call at all, so the
      // `.includes('/similar')` branch this replaces never fired and the trailing
      // rejection was doing the work. Named explicitly now (S193).
      if (isRoute(u, MEDIA_LIST_PATH) && hasQuery(u, 'sort', 'rating')) {
        return Promise.reject(new Error('queue down')); // up-next list rejects
      }
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(jsonResponse({ item: media({ id: 'm1', genres: ['Sci-Fi'] }) }));
      }
      return Promise.reject(new Error('queue down'));
    });
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(Player).exists()).toBe(true);
    expect(usePlayerStore().queue).toHaveLength(0);
  });

  it('shows a generic error message when the failure is not an Error instance', async () => {
    const fetchMock = vi.fn().mockRejectedValue('network gone'); // non-Error throw
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    // [phlix-ui-player-015] the generic copy is now the localized catalog
    // sentence; the old English 'Failed to load media' literal is retired.
    expect(w.text()).toContain('Something went wrong.');
    expect(w.text()).not.toContain('network gone');
  });

  it('shows an error and skips fetching when the route has no media id', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/app/player/:id?', name: 'player', component: PlayerPage }],
    });
    await router.push('/app/player');
    await router.isReady();
    const Harness = { template: '<router-view />' };
    const w = mount(Harness, { global: { plugins: [router] } });
    wrappers.push(w);
    await flushPromises();
    expect(w.text()).toContain('No item was selected. Choose one from your library.');
    expect(w.findComponent(Player).exists()).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('PlayerPage — user_data hydrate (Feature 16.3)', () => {
  it('hydrates the favorites store from the fetched item after a successful load', async () => {
    const userItemData = useUserItemDataStore();
    const hydrate = vi.spyOn(userItemData, 'hydrate');
    const item = media({
      id: 'm1',
      // user_data lives on MediaDetail (type split) — the page-level fetch is the
      // authoritative source the player controls pre-fill from.
      user_data: { favorite: true, rating: 8, like_level: 2 },
    } as Partial<MediaItem>);
    const fetchMock = okFetch(item);
    await mountAt('m1', fetchMock);
    await flushPromises();

    // The page hydrated with the fetched item (carrying user_data).
    expect(hydrate).toHaveBeenCalled();
    const hydratedWith = hydrate.mock.calls.map((c) => c[0] as MediaItem | null | undefined);
    expect(hydratedWith.some((m) => m?.id === 'm1')).toBe(true);
    // And the store reflects the server state so the controls pre-fill on open.
    expect(userItemData.isFavorite('m1')).toBe(true);
    expect(userItemData.likeLevel('m1')).toBe(2);
  });

  it('does not hydrate when the by-id fetch fails (no <Player>, no item)', async () => {
    const userItemData = useUserItemDataStore();
    const hydrate = vi.spyOn(userItemData, 'hydrate');
    const fetchMock = vi.fn().mockResolvedValue(errorResponse(500)); // load fails
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    expect(w.findComponent(Player).exists()).toBe(false); // no Player ⇒ no Player-side hydrate either
    expect(hydrate).not.toHaveBeenCalled();
  });
});

describe('PlayerPage — teardown', () => {
  it('resets the shared theater state when the page unmounts (so a later non-theater visit keeps the shell chrome — S34 fix)', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const playerUi = usePlayerUiStore();
    w.findComponent(Player).vm.$emit('theater', true);
    await w.vm.$nextTick();
    expect(playerUi.theaterActive).toBe(true);

    w.unmount(); // leaving the route unmounts PlayerPage → onBeforeUnmount reset
    expect(playerUi.theaterActive).toBe(false);
  });

  it('resets the shared theater state on route-leave (no stale flush on the next non-theater visit)', async () => {
    const fetchMock = okFetch(media({ id: 'm1' }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const playerUi = usePlayerUiStore();
    w.findComponent(Player).vm.$emit('theater', true);
    await w.vm.$nextTick();
    expect(playerUi.theaterActive).toBe(true);

    await router.push('/app'); // leave the player route → PlayerPage unmounts
    await flushPromises();
    expect(playerUi.theaterActive).toBe(false);
  });

  it('does not write state when unmounted mid-fetch', async () => {
    let resolveFetch!: (r: Response) => void;
    const pending = new Promise<Response>((res) => {
      resolveFetch = res;
    });
    const fetchMock = vi.fn().mockReturnValue(pending);
    const { w } = await mountAt('m1', fetchMock);
    expect(w.find('[role="status"][aria-busy="true"]').exists()).toBe(true);

    w.unmount(); // tear down while the by-id request is outstanding
    resolveFetch(jsonResponse({ item: media({ id: 'm1' }) }));
    await flushPromises();

    expect(w.findComponent(Player).exists()).toBe(false);
  });
});

/**
 * S172 — a SUPERSEDED `applyItem()` run must not commit anything for the item the user
 * navigated AWAY from.
 *
 * The mechanism, and why S12's fix does not cover it. `load()` does not await
 * `applyItem()`, and `applyItem` itself awaits (`loadEpisodeNeighbours`) before it fires
 * the genre fallback. So a second `load()` can complete ENTIRELY inside that await. When
 * the first run resumes it calls `loadQueue(client, itemA)` — and `loadQueue` reads the
 * module-level `controller` at CALL time, which by then is the NEW run's controller. Its
 * own staleness predicate (`myController !== controller`) therefore compares the new
 * controller with itself and can never trip: the superseded run writes item A's
 * genre rows into item B's up-next queue. S12's early return is inside a run that is
 * already superseded, so it cannot help.
 *
 * Two things make the reproduction deterministic rather than a sampled timing window
 * (this estate has a recorded race test that went 15/15 green on known-broken code):
 *  - the response run A is parked on is a DEFERRED promise this test settles by hand, so
 *    "A resumes strictly after B has fully settled" is FORCED, not hoped for;
 *  - A and B carry DIFFERENT genres (Horror vs Comedy), so the up-next rows and the
 *    queue REQUEST identify which run wrote — an `A || B` outcome cannot be misread.
 *
 * Branch observation, not inference: `applyItem` has three shapes (episode-ordered
 * awaited path, cached-order fast path, genre fallback). Each test asserts on request
 * counters that only ONE of them produces — A's series-root lookup (`{p}-ser` by-id)
 * proves the awaited episode path was entered, `genres[]=Horror` proves A's genre
 * fallback fired, `genres[]=Comedy` proves B's did.
 */
describe('PlayerPage — a superseded applyItem() must not write the new item’s up-next (S172)', () => {
  function ep(over: Partial<MediaItem> & { id: string }): MediaItem {
    return media({ name: over.id, type: 'episode', ...over });
  }

  /** A promise whose settlement the TEST controls — no timers, no sampling, no retries. */
  function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void; reject: (e: unknown) => void } {
    let resolve!: (value: T) => void;
    let reject!: (e: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  }

  /** What a signal-honoring `fetch` rejects with when its caller aborts it. */
  const abortError = (): Error => Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' });

  /**
   * The genre-similar fallback queue FOR ONE GENRE:
   * `GET /api/v1/media?genres[]=<g>&limit=13&sort=rating&order=desc` (PlayerPage.vue:234).
   * Path + two PARSED query params — `buildMediaUrl` appends the repeated-array form
   * `genres[]`, so reading it as a parameter also pins the wire shape the server needs.
   */
  const isGenreQueueFor = (url: unknown, genre: string): boolean =>
    isRoute(url, MEDIA_LIST_PATH) && hasQuery(url, 'sort', 'rating') && hasQuery(url, 'genres[]', genre);

  /**
   * The A→B fixture. Episode A (`{p}-a1`, **Horror**) is episode 1 of series `{p}-ser`
   * and HAS a next episode, so run A necessarily takes the awaited episode-ordered path.
   * Movie B (`{p}-b1`, **Comedy**) is what the user navigates to. A's series-root lookup
   * — the FIRST await inside `loadEpisodeNeighbours`, which `applyItem` awaits — is held
   * open by `rootGate`, so the test decides exactly when run A regains control.
   *
   * `{p}` prefixes every id because `seriesEpisodeCache` is a module-level singleton with
   * no test hook: ids must not collide across tests in this file.
   */
  function fixture(p: string) {
    const a1 = ep({ id: `${p}-a1`, parent_id: `${p}-ser`, season_number: 1, episode_number: 1, genres: ['Horror'] });
    const a2 = ep({ id: `${p}-a2`, parent_id: `${p}-ser`, season_number: 1, episode_number: 2, genres: ['Horror'] });
    const b1 = media({ id: `${p}-b1`, type: 'movie', genres: ['Comedy'] });
    const horrorRow = media({ id: `${p}-horror-row`, genres: ['Horror'] });
    const comedyRow = media({ id: `${p}-comedy-row`, genres: ['Comedy'] });
    const rootGate = deferred<Response>();
    const counts = { root: 0, children: 0, horror: 0, comedy: 0 };
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isById(u, `${p}-ser`)) {
        counts.root += 1;
        return rootGate.promise; // run A parks HERE
      }
      if (isChildrenOf(u, `${p}-ser`)) {
        counts.children += 1;
        return Promise.resolve(jsonResponse({ items: [a1, a2], total: 2 }));
      }
      if (isGenreQueueFor(u, 'Horror')) {
        counts.horror += 1;
        return Promise.resolve(jsonResponse({ items: [horrorRow], total: 1 }));
      }
      if (isGenreQueueFor(u, 'Comedy')) {
        counts.comedy += 1;
        return Promise.resolve(jsonResponse({ items: [comedyRow], total: 1 }));
      }
      if (isById(u, a1.id)) return Promise.resolve(jsonResponse({ item: a1 }));
      if (isById(u, a2.id)) return Promise.resolve(jsonResponse({ item: a2 }));
      if (isById(u, b1.id)) return Promise.resolve(jsonResponse({ item: b1 }));
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    return { a1, a2, b1, horrorRow, comedyRow, rootGate, counts, fetchMock };
  }

  /**
   * Drive the shared interleaving up to the point where run A is about to regain control,
   * asserting at each step WHICH branch ran. Returns the fixture + the store.
   */
  async function parkAThenApplyB(p: string) {
    const f = fixture(p);
    const { router } = await mountAt(f.a1.id, f.fetchMock);
    await flushPromises();
    await flushPromises();
    // BRANCH: run A took the awaited episode-ordered path and is parked in
    // resolveSeriesRoot — not the cached-order fast path, not the genre fallback.
    expect(f.counts.root).toBe(1);
    expect(f.counts.children).toBe(0);
    expect(f.counts.horror).toBe(0);
    const player = usePlayerStore();
    expect(player.queue).toHaveLength(0); // nothing written yet, by anyone

    // Navigate to movie B while run A is parked. Same route name + a new param, so the
    // page is NOT remounted (`disposed` stays false) — the production binge/nav path.
    await router.push(`/app/player/${f.b1.id}`);
    await flushPromises();
    await flushPromises();
    await flushPromises();
    // BRANCH: B is a movie, so ITS applyItem fired the genre fallback and wrote the queue.
    expect(f.counts.comedy).toBe(1);
    expect(player.queue.map((m) => m.id)).toEqual([f.comedyRow.id]);
    return { f, player };
  }

  it('does not overwrite movie B’s queue when episode A’s held series-root lookup resolves late', async () => {
    const { f, player } = await parkAThenApplyB('s172r');

    // Release A's series-root response NOW — strictly after B has been fully applied.
    // Run A regains control here. Under the unfixed code it walks on to
    // `void loadQueue(client, A)`, whose `myController` is B's live controller, so its
    // staleness check cannot trip and A's Horror row lands in B's queue.
    f.rootGate.resolve(jsonResponse({ item: media({ id: 's172r-ser', type: 'series' }) }));
    await flushPromises();
    await flushPromises();
    await flushPromises();

    // The harm, stated first: B's up-next is still B's.
    expect(player.queue.map((m) => m.id)).toEqual([f.comedyRow.id]);
    // And the superseded run must not even ASK for its queue — a request counter, so this
    // is not the vacuous negative the queue assertion alone would be.
    expect(f.counts.horror).toBe(0);
    expect(f.counts.children).toBe(0); // nor resume the series-tree walk it abandoned
  });

  it('does not overwrite movie B’s queue when episode A’s series-root lookup REJECTS with the abort it was given (production shape)', async () => {
    // The same interleaving as above, reached the way a real browser reaches it: `load()`
    // for B aborts A's controller, so A's in-flight series-root fetch REJECTS with an
    // AbortError. `loadEpisodeNeighbours` swallows that (`isAbort`) and returns — and
    // `applyItem` then runs the genre fallback anyway, with B's un-aborted controller.
    // This variant does not depend on the fetch double ignoring `signal`.
    const { f, player } = await parkAThenApplyB('s172a');

    f.rootGate.reject(abortError());
    await flushPromises();
    await flushPromises();
    await flushPromises();

    expect(player.queue.map((m) => m.id)).toEqual([f.comedyRow.id]);
    expect(f.counts.horror).toBe(0);
  });

  it('CONTROL: the identical Horror gate DOES reach player.setQueue when that run is still current', async () => {
    // Non-inertness control for both tests above, which assert a NEGATIVE ("A's rows did
    // not land") that a mis-routed double or a dead branch satisfies vacuously. Same
    // fixture, same `genres[]=Horror` matcher, same row payload — but NO navigation, and
    // the item is the LAST episode, so `applyItem` legitimately falls through to the genre
    // fallback. Every link in the chain is therefore proven live: the gate really holds
    // the series-root response, releasing it really completes the episode-ordered path,
    // and the Horror request really does write `{p}-horror-row` into the queue.
    const f = fixture('s172c');
    await mountAt(f.a2.id, f.fetchMock); // a2 = the finale ⇒ no next neighbour
    await flushPromises();
    await flushPromises();
    const player = usePlayerStore();
    expect(f.counts.root).toBe(1); // parked in the same place
    expect(f.counts.horror).toBe(0); // gate is genuinely holding: nothing issued yet
    expect(player.queue).toHaveLength(0);

    f.rootGate.resolve(jsonResponse({ item: media({ id: 's172c-ser', type: 'series' }) }));
    await flushPromises();
    await flushPromises();
    await flushPromises();

    expect(f.counts.children).toBe(1); // the episode path completed this time
    expect(f.counts.horror).toBe(1); // …and fell through to the genre fallback
    expect(player.queue.map((m) => m.id)).toEqual([f.horrorRow.id]);
  });

  /**
   * The prev/next-episode half of the acceptance criteria (`nextEp`, `prevEp`).
   *
   * Reachability, stated honestly: this interleaving needs `applyItem` to be ENTERED
   * while already superseded, i.e. `load()`'s own by-id await to resume after a newer
   * `load()` finished. A signal-honoring `fetch` normally rejects that request instead
   * (leaving only the queue-write path above, which the abort cannot stop). It is
   * reachable when the abort cannot help: `load()` sets `controller = null` where
   * `AbortController` is undefined (PlayerPage.vue:346), and in that configuration EVERY
   * `myController !== controller` guard in the file degrades to `null !== null` — false —
   * so nothing is superseded and nothing is aborted. A monotonic generation is immune to
   * that, which is why the guard is a counter rather than the controller identity.
   */
  it('a superseded run does not replace the new episode’s prev/next or its item', async () => {
    const p = 's172n';
    // Series A — the episode being left. Its BY-ID response is held, so run A parks
    // inside `load()` itself.
    const a1 = ep({ id: `${p}-a1`, parent_id: `${p}-serA`, season_number: 1, episode_number: 1, genres: ['Horror'] });
    const a2 = ep({ id: `${p}-a2`, parent_id: `${p}-serA`, season_number: 1, episode_number: 2, genres: ['Horror'] });
    // Series B — the episode navigated TO. Everything for B resolves immediately.
    const b1 = ep({ id: `${p}-b1`, parent_id: `${p}-serB`, season_number: 1, episode_number: 1, genres: ['Comedy'] });
    const b2 = ep({ id: `${p}-b2`, parent_id: `${p}-serB`, season_number: 1, episode_number: 2, genres: ['Comedy'] });
    const itemGate = deferred<Response>();
    const counts = { aChildren: 0, bChildren: 0 };
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isById(u, a1.id)) return itemGate.promise; // run A parks HERE
      if (isById(u, b1.id)) return Promise.resolve(jsonResponse({ item: b1 }));
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, `${p}-serA`)) return Promise.resolve(jsonResponse({ item: media({ id: `${p}-serA`, type: 'series' }) }));
      if (isById(u, `${p}-serB`)) return Promise.resolve(jsonResponse({ item: media({ id: `${p}-serB`, type: 'series' }) }));
      if (isChildrenOf(u, `${p}-serA`)) {
        counts.aChildren += 1;
        return Promise.resolve(jsonResponse({ items: [a1, a2], total: 2 }));
      }
      if (isChildrenOf(u, `${p}-serB`)) {
        counts.bChildren += 1;
        return Promise.resolve(jsonResponse({ items: [b1, b2], total: 2 }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });

    const { w, router } = await mountAt(a1.id, fetchMock);
    await flushPromises();
    expect(w.find('[role="status"][aria-busy="true"]').exists()).toBe(true); // A still loading

    await router.push(`/app/player/${b1.id}`);
    await flushPromises();
    await flushPromises();
    await flushPromises();
    const player = usePlayerStore();
    // BRANCH: B walked its OWN series tree and seeded the episode-ordered queue.
    expect(counts.bChildren).toBe(1);
    expect(counts.aChildren).toBe(0);
    expect((w.findComponent(Player).props('nextEpisode') as MediaItem | null)?.id).toBe(b2.id);
    expect(player.queue.map((m) => m.id)).toEqual([b2.id]);

    // Release A's item — run A resumes with a stale item after B is fully applied.
    itemGate.resolve(jsonResponse({ item: a1 }));
    await flushPromises();
    await flushPromises();
    await flushPromises();

    // Nothing of A's may commit: not the item the page is showing, not prev/next, not the
    // queue, and not the series walk that produces them.
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(b1.id);
    expect((w.findComponent(Player).props('nextEpisode') as MediaItem | null)?.id).toBe(b2.id);
    expect((w.findComponent(Player).props('prevEpisode') as MediaItem | null)?.id).toBeUndefined();
    expect(player.queue.map((m) => m.id)).toEqual([b2.id]);
    expect(counts.aChildren).toBe(0);
  });

  it('CONTROL: the identical item gate DOES apply A (item, prev/next, queue) when that run is still current', async () => {
    // Non-inertness control for the test above: with no navigation, releasing the SAME
    // held by-id response must apply A end-to-end. So the negatives above are the guard
    // firing, not a mis-routed double.
    const p = 's172nc';
    const a1 = ep({ id: `${p}-a1`, parent_id: `${p}-serA`, season_number: 1, episode_number: 1, genres: ['Horror'] });
    const a2 = ep({ id: `${p}-a2`, parent_id: `${p}-serA`, season_number: 1, episode_number: 2, genres: ['Horror'] });
    const itemGate = deferred<Response>();
    const counts = { aChildren: 0 };
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isById(u, a1.id)) return itemGate.promise;
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, `${p}-serA`)) return Promise.resolve(jsonResponse({ item: media({ id: `${p}-serA`, type: 'series' }) }));
      if (isChildrenOf(u, `${p}-serA`)) {
        counts.aChildren += 1;
        return Promise.resolve(jsonResponse({ items: [a1, a2], total: 2 }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });

    const { w } = await mountAt(a1.id, fetchMock);
    await flushPromises();
    expect(w.find('[role="status"][aria-busy="true"]').exists()).toBe(true);

    itemGate.resolve(jsonResponse({ item: a1 }));
    await flushPromises();
    await flushPromises();
    await flushPromises();

    const player = usePlayerStore();
    expect(counts.aChildren).toBe(1);
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(a1.id);
    expect((w.findComponent(Player).props('nextEpisode') as MediaItem | null)?.id).toBe(a2.id);
    expect(player.queue.map((m) => m.id)).toEqual([a2.id]);
  });

  it('does not write a queue that was superseded DURING its own genre fetch', async () => {
    // The other half of `loadQueue`'s exposure, and — measured — a check that NO test in
    // this file pinned before S172: here `loadQueue` is entered while its run is still
    // current and is superseded inside its OWN await, rather than being called by an
    // already-superseded run. Deleting its `stale()` return reds this test.
    //
    // ⚠ This test does NOT distinguish the run-scoped token from the controller identity it
    // replaced: for THIS interleaving the old `myController` was captured while the run was
    // current, so it was already correct. The reason for the change is the other
    // interleaving (above) plus the null-`AbortController` case, neither of which a
    // same-shape test can separate here.
    const p = 's172q';
    const a1 = media({ id: `${p}-a1`, type: 'movie', genres: ['Horror'] });
    const b1 = media({ id: `${p}-b1`, type: 'movie', genres: ['Comedy'] });
    const horrorRow = media({ id: `${p}-horror-row`, genres: ['Horror'] });
    const comedyRow = media({ id: `${p}-comedy-row`, genres: ['Comedy'] });
    const genreGate = deferred<Response>();
    const counts = { horror: 0, comedy: 0 };
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isGenreQueueFor(u, 'Horror')) {
        counts.horror += 1;
        return genreGate.promise; // run A parks inside loadQueue itself
      }
      if (isGenreQueueFor(u, 'Comedy')) {
        counts.comedy += 1;
        return Promise.resolve(jsonResponse({ items: [comedyRow], total: 1 }));
      }
      if (isById(u, a1.id)) return Promise.resolve(jsonResponse({ item: a1 }));
      if (isById(u, b1.id)) return Promise.resolve(jsonResponse({ item: b1 }));
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });

    const { router } = await mountAt(a1.id, fetchMock);
    await flushPromises();
    await flushPromises();
    const player = usePlayerStore();
    // BRANCH: A is a movie, so its genre fallback IS the writer, and it is in flight.
    expect(counts.horror).toBe(1);
    expect(player.queue).toHaveLength(0); // the gate is genuinely holding

    await router.push(`/app/player/${b1.id}`);
    await flushPromises();
    await flushPromises();
    expect(counts.comedy).toBe(1);
    expect(player.queue.map((m) => m.id)).toEqual([comedyRow.id]);

    genreGate.resolve(jsonResponse({ items: [horrorRow], total: 1 }));
    await flushPromises();
    await flushPromises();
    expect(player.queue.map((m) => m.id)).toEqual([comedyRow.id]);
  });

  /**
   * The other three writes in `load()` that outlive their own run, each pinned so the guard
   * on it is falsifiable rather than decoration: the playback-info `.then` (markers,
   * chapters, audio/subtitle tracks) and the two error assignments the by-id await can
   * reach. Same technique — one gated response, released strictly after the newer item is
   * on screen — and each has a CONTROL proving the gate is live.
   *
   * These share the queue tests' reachability caveat (a signal-honoring `fetch` usually
   * rejects the superseded request instead), and the same answer: where `AbortController`
   * is undefined nothing is aborted at all, and a response already delivered cannot be
   * un-delivered by a later `abort()`.
   */
  function twoMovieFetch(p: string, gate: Promise<Response>, gateOn: 'playback-info' | 'by-id') {
    // No genres on either movie ⇒ `loadQueue` writes an empty queue without a request, so
    // playback-info / the by-id error are the only moving parts.
    const a1 = media({ id: `${p}-a1`, name: 'Item A', type: 'movie', genres: [] });
    const b1 = media({ id: `${p}-b1`, name: 'Item B', type: 'movie', genres: [] });
    const fetchMock = vi.fn((url: string) => {
      const u = String(url);
      if (isRoute(u, playbackInfoPath(a1.id))) return gateOn === 'playback-info' ? gate : Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      if (isById(u, a1.id)) return gateOn === 'by-id' ? gate : Promise.resolve(jsonResponse({ item: a1 }));
      if (isRoute(u, playbackInfoPath(b1.id))) {
        return Promise.resolve(jsonResponse({ intro_marker: { start_seconds: 100, end_seconds: 130 }, outro_marker: null, chapters: [] }));
      }
      if (isById(u, b1.id)) return Promise.resolve(jsonResponse({ item: b1 }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    return { a1, b1, fetchMock };
  }

  it('a superseded run’s playback-info does not paint its markers over the new item', async () => {
    const gate = deferred<Response>();
    const { a1, b1, fetchMock } = twoMovieFetch('s172p', gate.promise, 'playback-info');
    const { w, router } = await mountAt(a1.id, fetchMock);
    await flushPromises();
    await flushPromises();
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(a1.id); // A is on screen
    expect(w.findComponent(Player).props('introMarker')).toBeNull(); // gate is holding

    await router.push(`/app/player/${b1.id}`);
    await flushPromises();
    await flushPromises();
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(b1.id);
    expect(w.findComponent(Player).props('introMarker')).toEqual({ start: 100, end: 130 }); // B's own

    // A's playback-info arrives late. Its intro marker belongs to the title the user left.
    gate.resolve(jsonResponse({ intro_marker: { start_seconds: 5, end_seconds: 35 }, outro_marker: null, chapters: [{ start_seconds: 0, title: 'A cold open' }] }));
    await flushPromises();
    await flushPromises();
    expect(w.findComponent(Player).props('introMarker')).toEqual({ start: 100, end: 130 });
    expect(w.findComponent(Player).props('chapters')).toEqual([]);
  });

  it('CONTROL: the identical playback-info gate DOES paint markers when that run is still current', async () => {
    const gate = deferred<Response>();
    const { a1, fetchMock } = twoMovieFetch('s172pc', gate.promise, 'playback-info');
    const { w } = await mountAt(a1.id, fetchMock);
    await flushPromises();
    await flushPromises();
    expect(w.findComponent(Player).props('introMarker')).toBeNull();

    gate.resolve(jsonResponse({ intro_marker: { start_seconds: 5, end_seconds: 35 }, outro_marker: null, chapters: [{ start_seconds: 0, title: 'A cold open' }] }));
    await flushPromises();
    await flushPromises();
    expect(w.findComponent(Player).props('introMarker')).toEqual({ start: 5, end: 35 });
    expect(w.findComponent(Player).props('chapters')).toHaveLength(1);
  });

  it('a superseded run’s failed by-id does not replace the new item with an error state', async () => {
    const gate = deferred<Response>();
    const { a1, b1, fetchMock } = twoMovieFetch('s172e', gate.promise, 'by-id');
    const { w, router } = await mountAt(a1.id, fetchMock);
    await flushPromises();

    await router.push(`/app/player/${b1.id}`);
    await flushPromises();
    await flushPromises();
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(b1.id);

    // A's request fails with a 500 — NOT an abort, so `isAbort` does not cover it, and A
    // was never cached, so there is no SWR fallback either: the unguarded path writes
    // `error.value`, and the template's `v-else-if="error"` outranks `v-else-if="item"`,
    // so B's <Player> is torn down and replaced by A's failure.
    gate.resolve(errorResponse(500, { error: 'A exploded' }));
    await flushPromises();
    await flushPromises();
    expect(w.text()).not.toContain('A exploded');
    expect(w.findComponent(Player).exists()).toBe(true);
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(b1.id);
  });

  it('a superseded run’s empty by-id response does not replace the new item with an error state', async () => {
    // The `!mediaItem` degenerate branch (a resolved response carrying no `item`) reaches a
    // SECOND error assignment, on a different line from the catch above.
    const gate = deferred<Response>();
    const { a1, b1, fetchMock } = twoMovieFetch('s172z', gate.promise, 'by-id');
    const { w, router } = await mountAt(a1.id, fetchMock);
    await flushPromises();

    await router.push(`/app/player/${b1.id}`);
    await flushPromises();
    await flushPromises();
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(b1.id);

    gate.resolve(jsonResponse({})); // 200 with no `item`
    await flushPromises();
    await flushPromises();
    // phlix-ui-player-025: the degenerate-run description is now the catalog
    // transcode-body sentence (was the dev-speak 'Couldn’t load media item').
    expect(w.text()).not.toContain('We couldn’t start playback for this title right now. Please try again later.');
    expect((w.findComponent(Player).props('media') as MediaItem).id).toBe(b1.id);
  });

  it('CONTROL: the identical by-id gate DOES surface both error states when that run is still current', async () => {
    // Non-inertness for the two tests above: with no navigation the SAME held responses
    // must produce the very messages they assert the absence of.
    const failGate = deferred<Response>();
    const fail = twoMovieFetch('s172ec', failGate.promise, 'by-id');
    const { w: w1 } = await mountAt(fail.a1.id, fail.fetchMock);
    await flushPromises();
    failGate.resolve(errorResponse(500, { error: 'A exploded' }));
    await flushPromises();
    await flushPromises();
    // [phlix-ui-player-015] non-inertness still holds — the SAME held failure
    // produces a visible error state — but the visible copy is now the
    // localized generic sentence, not the raw 'A exploded' server text.
    expect(w1.text()).toContain('Something went wrong.');
    expect(w1.text()).not.toContain('A exploded');
    expect(w1.findComponent(Player).exists()).toBe(false);

    const emptyGate = deferred<Response>();
    const empty = twoMovieFetch('s172zc', emptyGate.promise, 'by-id');
    const { w: w2 } = await mountAt(empty.a1.id, empty.fetchMock);
    await flushPromises();
    emptyGate.resolve(jsonResponse({}));
    await flushPromises();
    await flushPromises();
    expect(w2.text()).toContain('We couldn’t start playback for this title right now. Please try again later.');
    expect(w2.findComponent(Player).exists()).toBe(false);
  });
});

/**
 * ui-min3 U3 — the generic by-id failure card must route a REGISTERED wire
 * code through the contracts catalog (error-code doctrine W4: components
 * localize the stable code, never the server's English debug text). The 503
 * deliberately bypasses the 403/429 hard-block arm; the raw sentinel string
 * proves WHICH text reached the card. Unregistered/unknown shapes keep the
 * pre-existing behavior, pinned by the existing suite untouched.
 */
describe('PlayerPage generic load-failure catalog routing', () => {
  it('a registered wire code localizes through the catalog instead of echoing server debug text', async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      const u = String(url);
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(
          errorResponse(503, { error: 'RAW-SERVER-DEBUG-TEXT', code: 'server.relay_unavailable' }),
        );
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.text()).toContain(ERROR_MESSAGES.en['server.relay_unavailable']);
    expect(w.text()).not.toContain('RAW-SERVER-DEBUG-TEXT');
    expect(w.findComponent(Player).exists()).toBe(false);
  });
});

// phlix-ui-player-044 [low]: a fatal <video> error (decode 3 / unsupported 4 /
// network 2 before the first frame) used to be indistinguishable from a stale
// signed stream URL — the page resolved streamUrlFor() once per load and the
// watchdog covered codes 2/3/4 only, never re-minting. The page now intercepts
// such an error in the CAPTURE phase, re-resolves the URL EXACTLY ONCE, swaps
// it in; a spent gate or a failed re-resolve passes the error through to the
// legacy Player fallback untouched.
describe('phlix-ui-player-044 — one-shot signed-stream re-resolve on fatal media error', () => {
  function fatalVideo(w: VueWrapper, code: number): HTMLVideoElement {
    const video = w.find('video').element as HTMLVideoElement;
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code }) });
    return video;
  }

  function remintFetch(secondById: 'fresh' | 'fail') {
    const calls = { byId: 0 };
    const fetchMock = vi.fn().mockImplementation((url: unknown) => {
      const urlStr = String(url);
      if (isById(urlStr, 'm1')) {
        calls.byId += 1;
        if (calls.byId === 1) {
          return Promise.resolve(jsonResponse({ item: media({ stream_url: '/media/m1/stream?sig=old' }) }));
        }
        if (secondById === 'fail') return Promise.resolve(errorResponse(500, { error: 'mint failed' }));
        return Promise.resolve(jsonResponse({ item: media({ stream_url: '/media/m1/stream?sig=new' }) }));
      }
      if (isAnyPlaybackInfo(urlStr)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    return { fetchMock, calls };
  }

  it('re-resolves the signed stream URL exactly once and swaps it in', async () => {
    const { fetchMock, calls } = remintFetch('fresh');
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(Player).props('streamUrl')).toBe('/media/m1/stream?sig=old');
    expect(calls.byId).toBe(1);

    fatalVideo(w, 4).dispatchEvent(new Event('error'));
    await flushPromises();
    await w.vm.$nextTick();

    expect(calls.byId).toBe(2); // exactly one re-resolve
    expect(w.findComponent(Player).props('streamUrl')).toBe('/media/m1/stream?sig=new');
    // The swap lands on the element too, and the legacy fallback stayed deferred.
    expect(w.find('video').attributes('src')).toBe('/media/m1/stream?sig=new');
    expect(w.find('.transcode').exists()).toBe(false);
    expect(w.find('.prep').exists()).toBe(false);
  });

  it('re-resolves only ONCE — the spent gate passes a later error to the legacy fallback', async () => {
    const { fetchMock, calls } = remintFetch('fresh');
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    fatalVideo(w, 4).dispatchEvent(new Event('error'));
    await flushPromises();
    expect(calls.byId).toBe(2);

    // Second fatal error with the URL already re-minted: no re-resolve loop —
    // the error reaches Player.vue, which escalates to the transcode fallback.
    fatalVideo(w, 4).dispatchEvent(new Event('error'));
    await flushPromises();
    await w.vm.$nextTick();
    expect(calls.byId).toBe(2);
    expect(w.find('video').attributes('src')).toBeUndefined(); // transcodeNeeded flipped
    expect(w.find('.transcode').exists() || w.find('.prep').exists()).toBe(true);
  });

  it('falls through to the legacy fallback when the re-resolve itself fails', async () => {
    const { fetchMock, calls } = remintFetch('fail');
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    fatalVideo(w, 4).dispatchEvent(new Event('error'));
    await flushPromises();
    await w.vm.$nextTick();

    expect(calls.byId).toBe(2); // one attempt, never a retry loop
    expect(w.findComponent(Player).props('streamUrl')).toBe('/media/m1/stream?sig=old'); // never swapped

    // The stream is still broken, so the (settled) live element errors again —
    // a real <video> carries its MediaError across reloads and re-fires; the
    // gate is spent, so this time the error reaches Player.vue untouched and
    // the legacy transcode fallback escalates.
    fatalVideo(w, 4).dispatchEvent(new Event('error'));
    await flushPromises();
    await w.vm.$nextTick();

    expect(calls.byId).toBe(2); // the failed attempt is not retried
    expect(w.findComponent(Player).props('streamUrl')).toBe('/media/m1/stream?sig=old');
    expect(w.find('video').attributes('src')).toBeUndefined(); // transcodeNeeded flipped
    expect(w.find('.transcode').exists() || w.find('.prep').exists()).toBe(true);
  });

  it('does not intercept a mid-playback network error (code 2 after the first frame)', async () => {
    const { fetchMock, calls } = remintFetch('fresh');
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    const video = fatalVideo(w, 2);
    Object.defineProperty(video, 'currentTime', { configurable: true, get: () => 42 });
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    await w.vm.$nextTick();

    expect(calls.byId).toBe(1); // untouched by the page (and Player ignores it too)
    expect(w.find('video').attributes('src')).toBe('/media/m1/stream?sig=old');
  });

  it('does not intercept an abort error (code 1)', async () => {
    const { fetchMock, calls } = remintFetch('fresh');
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    fatalVideo(w, 1).dispatchEvent(new Event('error'));
    await flushPromises();
    await w.vm.$nextTick();

    expect(calls.byId).toBe(1);
  });
});

// phlix-ui-player-025 (S-ui-player-20): the error/loading/blocking copy on this page
// resolves through the message catalog. The conviction arms below assert VALUES FROM A
// SUBSTITUTE BUNDLE — re-hardcoding any adopted string in PlayerPage.vue reddens the
// arm whose override it would silence, so the pin is on the seam, not the markup.
describe('phlix-ui-player-025 — player copy resolves through the catalog', () => {
  const OVERRIDE_PROVIDE = {
    phlixConfig: {
      messages: {
        common: { retry: 'OV-RETRY', loading: 'OV-LOADING' },
        player: { transcodeHeading: 'OV-HEADING', transcodeBodyUntitled: 'OV-BODY', goBack: 'OV-GOBACK' },
      },
    },
  };

  /** by-id fails with `status`/`body`; every other route answers happily. */
  function byIdFails(status = 500, body: unknown = { error: 'boom' }) {
    return vi.fn().mockImplementation((url: string) => {
      const u = String(url);
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(errorResponse(status, body));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
  }

  /** by-id 200s with an empty envelope (no item) — the degenerate-response guard. */
  function byIdEmpty() {
    return vi.fn().mockImplementation((url: string) => {
      const u = String(url);
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(jsonResponse({}));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
  }

  const neverResolving = () => vi.fn().mockReturnValue(new Promise(() => {}));

  it('the loading skeleton labels itself through the catalog (English default)', async () => {
    const { w } = await mountAt('m1', neverResolving());
    expect(w.find('[role="status"][aria-busy="true"]').attributes('aria-label')).toBe('Loading');
  });

  it('a consumer override replaces the loading skeleton aria-label', async () => {
    const { w } = await mountAt('m1', neverResolving(), OVERRIDE_PROVIDE);
    expect(w.find('[role="status"][aria-busy="true"]').attributes('aria-label')).toBe('OV-LOADING');
  });

  it('the error card title and actions are the English catalog defaults', async () => {
    const { w } = await mountAt('m1', byIdFails());
    await flushPromises();
    expect(w.text()).toContain('Can’t start playback right now');
    const labels = w.findAll('button').map((b) => b.text());
    expect(labels).toContain('Retry');
    expect(labels).toContain('Go back');
  });

  it('a consumer override replaces the error card title and both actions', async () => {
    const { w } = await mountAt('m1', byIdFails(), OVERRIDE_PROVIDE);
    await flushPromises();
    expect(w.text()).toContain('OV-HEADING');
    const labels = w.findAll('button').map((b) => b.text());
    expect(labels).toContain('OV-RETRY');
    expect(labels).toContain('OV-GOBACK');
  });

  it('the degenerate 200-without-item description is the catalog transcode body', async () => {
    const { w } = await mountAt('m1', byIdEmpty());
    await flushPromises();
    expect(w.text()).toContain('We couldn’t start playback for this title right now. Please try again later.');
  });

  it('a consumer override replaces the degenerate-response description', async () => {
    const { w } = await mountAt('m1', byIdEmpty(), OVERRIDE_PROVIDE);
    await flushPromises();
    expect(w.text()).toContain('OV-BODY');
  });

  it('the hard-block modal title and footer action are the English catalog defaults', async () => {
    await mountAt('m1', byIdFails(403, { error: 'AccessScheduled' }));
    await flushPromises();
    expect(document.body.querySelector('.phlix-modal__title')?.textContent).toBe('Can’t start playback right now');
    expect(document.body.querySelector('.phlix-modal__footer')?.textContent).toContain('Go back');
  });

  it('a consumer override replaces the hard-block modal title and footer action', async () => {
    await mountAt('m1', byIdFails(403, { error: 'AccessScheduled' }), OVERRIDE_PROVIDE);
    await flushPromises();
    expect(document.body.querySelector('.phlix-modal__title')?.textContent).toBe('OV-HEADING');
    expect(document.body.querySelector('.phlix-modal__footer')?.textContent).toContain('OV-GOBACK');
  });
});

// phlix-ui-player-013 / phlix-ui-player-014 (S-ui-player-13): the transcode
// failure notice is no longer a dead end, and the transcode path no longer
// silently discards the resolved resume point. The pins below ride the REAL
// useHlsTranscode composable inside the REAL Player mounted by the page: the
// `@retry` wiring is asserted BEHAVIORALLY (a click re-issues the start
// request and visibly moves the overlay preparing → notice, not markup-only),
// and the resume-aware auto-start context is asserted at the page level.
// The value-level 4th-arg threading (start → attach) stays pinned in
// useHlsTranscode.test.ts ('forwards the startPosition (4th arg) into attach
// opts'); the Player.vue call-site threading is pinned end-to-end below by
// observing `startPosition` at the (recording) attach seam.
describe('phlix-ui-player-013/014 — transcode retry wiring on the page', () => {
  /** mkv-flagged item: every `POST .../transcode` answers with a job-less 200,
   *  so the real composable's 'transcode start returned no job' guard drives
   *  the state to `error` and the notice shows — the Retry affordance's home. */
  function failingTranscodeFetch() {
    const calls = { transcode: 0 };
    const fetchMock = vi.fn().mockImplementation((url: unknown) => {
      const u = String(url);
      if (u.includes('/transcode')) {
        calls.transcode += 1;
        return Promise.resolve(jsonResponse({ items: [], total: 0 }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(jsonResponse({ item: media({ path: '/movies/Dune.mkv', stream_url: '/media/m1/stream' }) }));
      }
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    return { fetchMock, calls };
  }

  it('Retry restarts the transcode flow — an observable state transition, not markup (phlix-ui-player-013)', async () => {
    const { fetchMock, calls } = failingTranscodeFetch();
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    // Mount auto-started the transcode (extension-flagged), which failed: the
    // notice is up, carrying the Retry action alongside 'Go back'.
    expect(calls.transcode).toBe(1);
    expect(w.find('.transcode').exists()).toBe(true);
    const retry = w.find('.transcode__retry');
    expect(retry.exists()).toBe(true);

    // Clicking Retry RE-KICKS the flow: a fresh start request fires and the
    // overlay visibly transitions notice → preparing (the composable sets
    // 'preparing' synchronously in start()).
    await retry.trigger('click');
    await w.vm.$nextTick();
    expect(calls.transcode).toBe(2);
    expect(w.find('.transcode').exists()).toBe(false);
    expect(w.find('.prep').exists()).toBe(true);

    // The second start fails too — the notice returns with its Retry action,
    // proving the affordance is repeatable, not a one-shot patch.
    await flushPromises();
    expect(w.find('.transcode').exists()).toBe(true);
    expect(w.find('.transcode__retry').exists()).toBe(true);
  });

  it('an extension-flagged file with stored resume auto-starts the transcode without the click-prompt (phlix-ui-player-014 page context)', async () => {
    const { fetchMock, calls } = failingTranscodeFetch();
    // Seed an in-band resume BEFORE mount: the direct path would surface the
    // click-prompt, but the transcode path must start its job immediately and
    // carry the position through beginTranscode instead.
    usePlayerStore().saveResume('m1', 60, 200);
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    expect(calls.transcode).toBe(1); // started without any user action
    expect(w.find('.resume').exists()).toBe(false); // prompt stays suppressed behind the overlays
    expect(w.find('.transcode').exists() || w.find('.prep').exists()).toBe(true);
  });

  it('the transcode start hands the RESOLVED resume position to the attach seam (phlix-ui-player-014)', async () => {
    // End-to-end value pin for the call-site threading: the position leaves
    // beginTranscode as tc.start's 4th argument and arrives at the hls attach
    // seam as `startPosition` — riding the REAL composable inside the REAL
    // Player mounted by the page (the attach itself is a recording double
    // because jsdom has no MSE; every other export stays real, so the
    // substitution is inert for the rest of this file).
    attachCalls.length = 0;
    const fetchMock = vi.fn().mockImplementation((url: unknown) => {
      const u = String(url);
      if (u.includes('/transcode')) {
        return Promise.resolve(jsonResponse({ job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(jsonResponse({ item: media({ path: '/movies/Dune.mkv', stream_url: '/media/m1/stream' }) }));
      }
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    usePlayerStore().saveResume('m1', 60, 200);
    await mountAt('m1', fetchMock);
    await flushPromises();

    expect(attachCalls.length).toBe(1); // the completed-job start attached once
    expect(attachCalls[0].url).toContain('/hls/job-1/master.m3u8');
    expect(attachCalls[0].opts.startPosition).toBe(60); // the STORED resume, not 0
  });

  it('the capability-probe flip threads the RESOLVED resume (not 0) into the start (phlix-ui-player-014, Player.vue probe site)', async () => {
    // The :355 site is the probe flip: an .mp4 (extension-gate CLEAN, so the
    // onMounted start never runs) whose HEVC video stream the runtime probe
    // judges undecodable mid-session. The element has played nothing
    // (currentTime 0), so the flip must fall through to the RESOLVED resume —
    // reverting this single site to the pre-fix `beginTranscode(currentTime)`
    // arrives at the seam with 0 and reddens exactly this pin.
    attachCalls.length = 0;
    const fetchMock = vi.fn().mockImplementation((url: unknown) => {
      const u = String(url);
      if (u.includes('/transcode')) {
        return Promise.resolve(jsonResponse({ job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(jsonResponse({
          item: media({
            path: '/movies/Dune.mp4',
            stream_url: '/media/m1/stream',
            streams: [
              { stream_index: '0', stream_type: 'video', codec: 'hevc', width: '1920', height: '1080' },
              { stream_index: '1', stream_type: 'audio', codec: 'aac' },
            ],
          }),
        }));
      }
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    usePlayerStore().saveResume('m1', 60, 200);
    await mountAt('m1', fetchMock);
    await flushPromises();

    expect(attachCalls.length).toBe(1); // the flip started the job (probe answered "cannot decode")
    expect(attachCalls[0].opts.startPosition).toBe(60); // resume value, NOT the silent-0 the bug shipped
  });

  it('an in-page item change starts the next file transcode at ITS resolved resume (phlix-ui-player-014, Player.vue media-change site)', async () => {
    // The :740 site lives in evaluateForCurrentMedia — reached by the media
    // WATCH, never by mount. The fresh-cache SWR fast path swaps `item` with
    // NO loading flush, so the same Player instance survives m1 → m2 (a
    // remount would take the onMounted route and this pin would see 0 attaches
    // fail loud — the flow itself is asserted below, not assumed).
    attachCalls.length = 0;
    const fetchMock = vi.fn().mockImplementation((url: unknown) => {
      const u = String(url);
      if (u.includes('/transcode')) {
        return Promise.resolve(jsonResponse({ job_id: 'job-1', master_url: '/hls/job-1/master.m3u8', status: 'completed' }));
      }
      if (isById(u, 'm1')) {
        return Promise.resolve(jsonResponse({
          item: media({
            path: '/movies/Dune.mp4',
            stream_url: '/media/m1/stream',
            streams: [
              { stream_index: '0', stream_type: 'video', codec: 'h264', width: '1920', height: '1080' },
              { stream_index: '1', stream_type: 'audio', codec: 'aac' },
            ],
          }),
        }));
      }
      if (isAnyPlaybackInfo(u)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    // m2 lands through the SWR fast path (fresh cached entry → no by-id round
    // trip, no skeleton branch), and carries its OWN stored resume.
    cacheMediaItem('m2', media({ id: 'm2', name: 'Dune: Part Three', path: '/movies/Return.mkv', stream_url: '/media/m2/stream' }));
    usePlayerStore().saveResume('m2', 75, 300);
    const { router } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(attachCalls.length).toBe(0); // m1 is H.264 direct play — nothing transcodes yet

    await router.push('/app/player/m2');
    await flushPromises();

    expect(attachCalls.length).toBe(1); // the mkv started via the media-change site
    expect(attachCalls[0].opts.startPosition).toBe(75); // m2's OWN resume, threaded at :740
  });
});

// ── S-player-024 (finding ui-player-020): the page wires the contract it ships ─
//
// <Player> owns the hub-relay load-a-new-title path (S298) but cannot turn the
// frame's BARE media id into a playable item, so it asks its host — through the
// `resolvePendingMedia` prop, or, with no resolver, through the `pending-media`
// emit. PlayerPage bound NEITHER (the finding's grep: zero mentions of either
// binding), so on the server/hub hosted web — which renders this very page — a
// relay "play X" while the full player was mounted was silently swallowed, and
// the store slot stayed unconsumed to fire again on some unrelated later mount.
// Only the Tizen host wired the contract; the library's own default page did not.
//
// These pins hold the three claims the fix owes: the page RESOLVES (fetch by id →
// streamUrlFor → the Player's setCurrent), an unresolvable id is PROMPTED visibly,
// and the handling is ONE-SHOT — the slot is consumed, so it cannot resurface.
// The last is pinned twice, forward and as a control: an unconsumed slot is
// re-delivered on the next mount by <Player>'s `immediate` watcher, so the
// "no second prompt" pin passes only because the page consumed the slot.
describe('PlayerPage — hub-relay pending_command contract (S-player-024 / ui-player-020)', () => {
  /** One relay command as the parse boundary (`parsePendingCommandFrame`) hands it. */
  function hubCommand(mediaId: string, title: string): PendingPlayMediaCommand {
    return {
      type: 'pending_command',
      command: 'play_media',
      serverId: 'srv-1',
      mediaId,
      title,
      issuedAt: 1_700_000_000,
      source: 'alexa',
    };
  }

  /**
   * Serve the by-id route for EVERY id in `served` (the page's own title plus any
   * id the resolver may be asked to load) and 404 every OTHER `/api/v1/media/{id}`
   * — so an id left out of the list is genuinely UNRESOLVABLE rather than being
   * answered by the list envelope `okFetch` uses for the up-next queue. The
   * list/genre route itself (no trailing path segment) keeps the queue fall-through.
   */
  function pendingFetch(served: MediaItem[]) {
    const byId = new Map(served.map((m) => [m.id, m]));
    return vi.fn().mockImplementation((url: unknown) => {
      const path = pathnameOf(url);
      if (isAnyPlaybackInfo(path)) {
        return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
      }
      for (const [id, m] of byId) {
        if (isById(path, id)) return Promise.resolve(jsonResponse({ item: m }));
      }
      if (path.startsWith('/api/v1/media/')) return Promise.resolve(errorResponse(404, { error: 'not found' }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
  }

  /** The page's prompt copy, read off the toast queue (the visible half). */
  function prompts(): string[] {
    return useToastStore().toasts.filter((t) => t.message.includes('Pick it from your library')).map((t) => t.message);
  }

  it('wires the default resolver: a relay "play X" while the page is mounted loads + plays the title', async () => {
    const relayed = media({ id: 'p1', name: 'Inception' });
    const fetchMock = pendingFetch([media({ id: 'm1' }), relayed]);
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(Player).props('media')).toMatchObject({ id: 'm1' });

    const syncPlay = useSyncPlayStore();
    const player = usePlayerStore();
    syncPlay.applyPendingPlayMedia(hubCommand('p1', 'Inception'));
    await flushPromises();

    // The resolver asked the API for the id the FRAME carried, on the page's own
    // detail route — the shape that carries the server-minted signed stream_url.
    expect(fetchMock.mock.calls.some(([u]) => isById(pathnameOf(u), 'p1'))).toBe(true);
    // <Player> LOADED it: the store's current is the relayed item, at a fresh 0
    // (the load-a-new-title path, not a transport nudge on the old element).
    expect(player.current?.id).toBe('p1');
    expect(player.position).toBe(0);
    expect(player.playing).toBe(true);
    // …and the page moved its OWN bindings onto the same item — media + the URL
    // threaded through `streamUrlFor`, so the chrome and the <video> src both
    // track the new title instead of the route's original one.
    expect(w.findComponent(Player).props('media')).toMatchObject({ id: 'p1', name: 'Inception' });
    expect(w.findComponent(Player).props('streamUrl')).toBe('/media/p1/stream');
    // A command that LOADED needs no prompt.
    expect(prompts()).toHaveLength(0);
  });

  it('surfaces a visible prompt naming the title, and consumes the slot, when the id cannot be resolved', async () => {
    const fetchMock = pendingFetch([media({ id: 'm1' })]); // 'ghost' is NOT served → 404
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();

    const syncPlay = useSyncPlayStore();
    syncPlay.applyPendingPlayMedia(hubCommand('ghost', 'Dune'));
    await flushPromises();

    // The escape hatch is VISIBLE and names what the user asked for.
    const shown = prompts();
    expect(shown).toHaveLength(1);
    expect(shown[0]).toContain('Dune');
    expect(useToastStore().toasts.find((t) => t.message.includes('Pick it from your library'))?.tone).toBe('warning');
    // ONE-SHOT: <Player> deliberately leaves the slot set on the event path (a
    // host may still route the id itself), so a null slot here is the PAGE's
    // consume — reverting `onPendingMedia` to prompt-only reddens this line.
    expect(syncPlay.pendingPlayMedia).toBeNull();
    // The failed command changed nothing about what is playing.
    expect(usePlayerStore().current?.id).toBe('m1');
    expect(w.findComponent(Player).props('media')).toMatchObject({ id: 'm1' });
  });

  it('a handled command never resurfaces on a later mount (the unconsumed-slot surprise is gone)', async () => {
    const { w } = await mountAt('m1', pendingFetch([media({ id: 'm1' })]));
    await flushPromises();
    const syncPlay = useSyncPlayStore();
    syncPlay.applyPendingPlayMedia(hubCommand('ghost', 'Dune'));
    await flushPromises();
    expect(prompts()).toHaveLength(1);

    // Leaving the route unmounts the page; a command that is still queued would
    // be picked up by the next Player's `immediate` watcher.
    w.unmount();
    const remount = await mountAt('m1', pendingFetch([media({ id: 'm1' })]));
    await flushPromises();
    // The listener is demonstrably live on the new mount, so the silence below
    // is the consumption, not a Player that never got there.
    expect(remount.w.findComponent(Player).exists()).toBe(true);
    expect(prompts()).toHaveLength(1);
  });

  it('control: the same slot left UNconsumed does resurface on the next mount', async () => {
    // The counterfactual the finding recorded ("no feedback now, surprise
    // later"), forced rather than hoped for: re-arm the slot AFTER unmount, so
    // no live Player can consume it — exactly the state the pre-fix page left
    // behind. If this control stopped prompting, the pin above would be green
    // because the remount path is dead, not because consumption works.
    const { w } = await mountAt('m1', pendingFetch([media({ id: 'm1' })]));
    await flushPromises();
    const syncPlay = useSyncPlayStore();
    syncPlay.applyPendingPlayMedia(hubCommand('ghost', 'Dune'));
    await flushPromises();
    expect(prompts()).toHaveLength(1);

    w.unmount();
    syncPlay.applyPendingPlayMedia(hubCommand('ghost2', 'Arrival'));
    expect(syncPlay.pendingPlayMedia).not.toBeNull();

    const remount = await mountAt('m1', pendingFetch([media({ id: 'm1' })]));
    await flushPromises();
    expect(remount.w.findComponent(Player).exists()).toBe(true);
    expect(prompts()).toHaveLength(2);
    // And the resurfaced command is consumed by this mount — it cannot fire a third time.
    expect(syncPlay.pendingPlayMedia).toBeNull();
  });

  it('the prompt copy resolves through the catalog (a consumer override replaces it)', async () => {
    await mountAt(
      'm1',
      pendingFetch([media({ id: 'm1' })]),
      { phlixConfig: { messages: { player: { pendingPlayFailed: 'OV-PENDING {title}' } } } },
    );
    await flushPromises();
    useSyncPlayStore().applyPendingPlayMedia(hubCommand('ghost', 'Dune'));
    await flushPromises();
    // The override wins AND its `{title}` slot is filled from the frame.
    expect(useToastStore().toasts.map((t) => t.message)).toContain('OV-PENDING Dune');
  });

  // ── r1 cure: the relayed title must OWN the page, not borrow it ─────────────
  //
  // Round 1 charged the resolver above with two things. (major) The player-044
  // signed-URL re-mint keyed itself off `currentId`, which the relay path never
  // moves — so a recoverable stream error on the relayed title re-minted the ROUTE
  // title and pointed the live <video> at a movie nobody had asked for, and the
  // relayed item could additionally inherit a `remintAttempted` gate the route item
  // had already spent (zero recovery chances). (minor) The resolver committed only
  // `item` + `streamUrl`, so the chapter list, the skip-intro seconds, the audio
  // menu and the up-next queue went on naming the title the command replaced.
  //
  // Every value below is PER-TITLE and the two titles share nothing, so the three
  // wrong implementations — never touched, cleared-and-never-refetched, and
  // refetched-for-the-other-title — each redden a named assertion.
  describe('r1 — the relayed title owns the page', () => {
    function fatalVideo(w: VueWrapper, code: number): HTMLVideoElement {
      const video = w.find('video').element as HTMLVideoElement;
      Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code }) });
      return video;
    }

    /** The signed URL served on each SUCCESSIVE p1 detail fetch: the first is the
     *  resolver's (or the route's) mint, the second the page's re-mint. */
    const P1_SIGS: Record<number, string> = { 1: 'p1-old', 2: 'p1-new' };
    const LATE_SIGS: Record<number, string> = { 1: 'old', 2: 'LATE' };

    /**
     * Detail + playback-info + genre-queue routes served PER TITLE, with m1 and p1
     * carrying different chapter seconds, different intro markers, different track
     * labels, different genres (so a different queue fetch) and different signed URLs.
     * `calls` counts the by-id detail route per title, which is what the re-mint pins
     * read: a mint for the wrong title shows up as a count on the wrong key.
     */
    function divergingFetch() {
      const calls = { m1: 0, p1: 0 };
      const fetchMock = vi.fn().mockImplementation((url: unknown) => {
        const urlStr = String(url);
        const path = pathnameOf(urlStr);
        if (isRoute(urlStr, playbackInfoPath('m1'))) {
          return Promise.resolve(jsonResponse({
            intro_marker: { start_seconds: 5, end_seconds: 15 },
            outro_marker: null,
            chapters: [{ start_seconds: 10, end_seconds: 20, title: 'M1-CHAPTER' }],
            audio_tracks: [{ index: 0, language: 'en', title: 'M1-AUDIO' }],
          }));
        }
        if (isRoute(urlStr, playbackInfoPath('p1'))) {
          return Promise.resolve(jsonResponse({
            intro_marker: { start_seconds: 50, end_seconds: 60 },
            outro_marker: null,
            chapters: [{ start_seconds: 100, end_seconds: 110, title: 'P1-CHAPTER' }],
            audio_tracks: [{ index: 0, language: 'fr', title: 'P1-AUDIO' }],
          }));
        }
        if (isAnyPlaybackInfo(path)) {
          return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
        }
        if (isById(path, 'm1')) {
          calls.m1 += 1;
          return Promise.resolve(jsonResponse({
            item: media({ id: 'm1', name: 'Route Title', genres: ['Sci-Fi'], stream_url: '/media/m1/stream?sig=m1-old' }),
          }));
        }
        if (isById(path, 'p1')) {
          calls.p1 += 1;
          return Promise.resolve(jsonResponse({
            item: media({
              id: 'p1',
              name: 'Inception',
              genres: ['Drama'],
              // The FIRST call is the resolver's fetch, the second the re-mint — which
              // must answer with a freshly signed URL for the SAME title.
              stream_url: `/media/p1/stream?sig=${P1_SIGS[calls.p1] ?? 'p1-new'}`,
            }),
          }));
        }
        if (isRoute(urlStr, MEDIA_LIST_PATH) && hasQuery(urlStr, 'genres[]', 'Sci-Fi')) {
          return Promise.resolve(jsonResponse({ items: [media({ id: 'q-scifi', name: 'Sci-Fi Queue Row' })], total: 1 }));
        }
        if (isRoute(urlStr, MEDIA_LIST_PATH) && hasQuery(urlStr, 'genres[]', 'Drama')) {
          return Promise.resolve(jsonResponse({ items: [media({ id: 'q-drama', name: 'Drama Queue Row' })], total: 1 }));
        }
        return Promise.resolve(jsonResponse({ items: [], total: 0 }));
      });
      return { fetchMock, calls };
    }

    it('moves the chrome and the up-next queue onto the relayed title', async () => {
      const { fetchMock } = divergingFetch();
      const { w } = await mountAt('m1', fetchMock);
      await flushPromises();
      const playerProps = () => w.findComponent(Player).props();
      // The ROUTE title's chrome is live first, so the assertions below are about what
      // replaces it and not about a page that never had any chrome to begin with.
      expect(playerProps().chapters).toEqual([{ start: 10, end: 20, title: 'M1-CHAPTER' }]);
      expect(playerProps().introMarker).toEqual({ start: 5, end: 15 });
      expect((playerProps().playbackAudioTracks ?? []).map((a) => a.label)).toEqual(['M1-AUDIO']);
      expect(usePlayerStore().queue.map((m) => m.id)).toEqual(['q-scifi']);

      useSyncPlayStore().applyPendingPlayMedia(hubCommand('p1', 'Inception'));
      await flushPromises();

      expect(playerProps().media).toMatchObject({ id: 'p1' });
      // P1's OWN values: `[]`/null would mean "cleared and never re-fetched", the M1
      // values above would mean "never cleared".
      expect(playerProps().chapters).toEqual([{ start: 100, end: 110, title: 'P1-CHAPTER' }]);
      expect(playerProps().introMarker).toEqual({ start: 50, end: 60 });
      expect((playerProps().playbackAudioTracks ?? []).map((a) => a.label)).toEqual(['P1-AUDIO']);
      // Both titles are movies, so there are no episode neighbours — but the point of
      // asserting it is that a leftover neighbour from an episode route could not hide
      // behind this fixture.
      expect(playerProps().prevEpisode).toBeNull();
      expect(playerProps().nextEpisode).toBeNull();
      // The queue is the DRAMA list the relayed item asked for: the Sci-Fi rows the
      // route title seeded are gone, so up-next can never play the old title's tail.
      expect(usePlayerStore().queue.map((m) => m.id)).toEqual(['q-drama']);
      // And that chrome came from p1's own route, not from a re-read of m1's.
      expect(fetchMock.mock.calls.some(([u]) => isRoute(String(u), playbackInfoPath('p1')))).toBe(true);
    });

    it('re-mints the PLAYING title\'s signed URL, not the route id\'s', async () => {
      const { fetchMock, calls } = divergingFetch();
      const { w } = await mountAt('m1', fetchMock);
      await flushPromises();
      useSyncPlayStore().applyPendingPlayMedia(hubCommand('p1', 'Inception'));
      await flushPromises();
      const playerProps = () => w.findComponent(Player).props();
      expect(playerProps().streamUrl).toBe('/media/p1/stream?sig=p1-old');
      expect(calls).toEqual({ m1: 1, p1: 1 }); // one route load, one relay resolve

      fatalVideo(w, 4).dispatchEvent(new Event('error'));
      await flushPromises();
      await w.vm.$nextTick();

      // The re-mint went to p1 — the title on screen — and NOT to m1, the id the route
      // still carries because the relay path never navigates. Pre-cure this fetched
      // m1 and swapped the live <video> onto the old title's signed URL.
      expect(calls).toEqual({ m1: 1, p1: 2 });
      expect(playerProps().streamUrl).toBe('/media/p1/stream?sig=p1-new');
      expect(w.find('video').attributes('src')).toBe('/media/p1/stream?sig=p1-new');
      expect(playerProps().media).toMatchObject({ id: 'p1' });
    });

    it('gives the relayed title its OWN one-shot re-mint chance', async () => {
      const { fetchMock, calls } = divergingFetch();
      const { w } = await mountAt('m1', fetchMock);
      await flushPromises();

      // Spend the ROUTE title's gate first — the state a relay lands in when the user
      // hit a bad stream on m1 and then asked for something else.
      fatalVideo(w, 4).dispatchEvent(new Event('error'));
      await flushPromises();
      expect(calls).toEqual({ m1: 2, p1: 0 });

      useSyncPlayStore().applyPendingPlayMedia(hubCommand('p1', 'Inception'));
      await flushPromises();
      expect(calls).toEqual({ m1: 2, p1: 1 });

      // p1 errors: the gate has to have come back with the new item. Pre-cure the
      // resolver left it spent, so this mint never happened and p1 was dead until
      // reload — the exact failure class player-044 exists for.
      fatalVideo(w, 4).dispatchEvent(new Event('error'));
      await flushPromises();
      await w.vm.$nextTick();
      expect(calls).toEqual({ m1: 2, p1: 2 });
      expect(w.findComponent(Player).props('streamUrl')).toBe('/media/p1/stream?sig=p1-new');
    });

    it('clears the previous title\'s up-next queue at once, not only when the new title\'s queue lands', async () => {
      // The relayed title's genre-queue fetch is HELD OPEN, so the only thing that can
      // keep the route title's rows out of up-next is the resolver's own synchronous
      // clear. Pre-cure the page queued the old title's tail behind the new title's
      // playback, and auto-advance fires it the moment the relayed movie ends.
      let releaseQueue: ((r: Response) => void) | undefined;
      const fetchMock = vi.fn().mockImplementation((url: unknown) => {
        const urlStr = String(url);
        const path = pathnameOf(urlStr);
        if (isAnyPlaybackInfo(path)) {
          return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
        }
        if (isById(path, 'm1')) return Promise.resolve(jsonResponse({ item: media({ id: 'm1', genres: ['Sci-Fi'] }) }));
        if (isById(path, 'p1')) return Promise.resolve(jsonResponse({ item: media({ id: 'p1', name: 'Inception', genres: ['Drama'] }) }));
        if (isRoute(urlStr, MEDIA_LIST_PATH) && hasQuery(urlStr, 'genres[]', 'Sci-Fi')) {
          return Promise.resolve(jsonResponse({ items: [media({ id: 'q-scifi' })], total: 1 }));
        }
        if (isRoute(urlStr, MEDIA_LIST_PATH) && hasQuery(urlStr, 'genres[]', 'Drama')) {
          return new Promise<Response>((resolve) => {
            releaseQueue = resolve;
          });
        }
        return Promise.resolve(jsonResponse({ items: [], total: 0 }));
      });
      const { w } = await mountAt('m1', fetchMock);
      await flushPromises();
      expect(usePlayerStore().queue.map((m) => m.id)).toEqual(['q-scifi']);

      useSyncPlayStore().applyPendingPlayMedia(hubCommand('p1', 'Inception'));
      await flushPromises();
      expect(w.findComponent(Player).props('media')).toMatchObject({ id: 'p1' });
      expect(releaseQueue).toBeTypeOf('function'); // the new title's queue is still in flight
      expect(usePlayerStore().queue).toHaveLength(0); // the old title's rows are gone NOW

      releaseQueue?.(jsonResponse({ items: [media({ id: 'q-drama' })], total: 1 }));
      await flushPromises();
      expect(usePlayerStore().queue.map((m) => m.id)).toEqual(['q-drama']);
    });

    it('an in-flight fetch for the route title cannot land on top of the relayed title', async () => {
      // The route's playback-info and genre-queue promises are STILL OPEN when the
      // relay commits (`load()` fires playback-info before it awaits the item, and the
      // genre queue rides on applyItem). The resolver therefore has to retire that run
      // the way a route change does — by claiming a new generation. Pre-cure it left
      // `generation` alone, so those late answers still counted as current and wrote
      // the OLD title's chapters and up-next rows over the title now playing.
      let releaseInfo: ((r: Response) => void) | undefined;
      let releaseList: ((r: Response) => void) | undefined;
      const fetchMock = vi.fn().mockImplementation((url: unknown) => {
        const urlStr = String(url);
        const path = pathnameOf(urlStr);
        if (isRoute(urlStr, playbackInfoPath('m1'))) {
          return new Promise<Response>((resolve) => {
            releaseInfo = resolve;
          });
        }
        if (isRoute(urlStr, playbackInfoPath('p1'))) {
          return Promise.resolve(jsonResponse({
            intro_marker: null,
            outro_marker: null,
            chapters: [{ start_seconds: 100, end_seconds: 110, title: 'P1-CHAPTER' }],
          }));
        }
        if (isById(path, 'm1')) return Promise.resolve(jsonResponse({ item: media({ id: 'm1', genres: ['Sci-Fi'] }) }));
        if (isById(path, 'p1')) return Promise.resolve(jsonResponse({ item: media({ id: 'p1', name: 'Inception', genres: ['Drama'] }) }));
        if (isRoute(urlStr, MEDIA_LIST_PATH) && hasQuery(urlStr, 'genres[]', 'Sci-Fi')) {
          return new Promise<Response>((resolve) => {
            releaseList = resolve;
          });
        }
        if (isRoute(urlStr, MEDIA_LIST_PATH) && hasQuery(urlStr, 'genres[]', 'Drama')) {
          return Promise.resolve(jsonResponse({ items: [media({ id: 'q-drama' })], total: 1 }));
        }
        return Promise.resolve(jsonResponse({ items: [], total: 0 }));
      });
      const { w } = await mountAt('m1', fetchMock);
      await flushPromises();
      // The item loaded (so <Player> is mounted and can be asked to resolve), while its
      // own chrome and queue are demonstrably still in flight.
      expect(w.findComponent(Player).exists()).toBe(true);
      expect(releaseInfo).toBeTypeOf('function');
      expect(releaseList).toBeTypeOf('function');

      useSyncPlayStore().applyPendingPlayMedia(hubCommand('p1', 'Inception'));
      await flushPromises();
      expect(w.findComponent(Player).props('media')).toMatchObject({ id: 'p1' });
      expect(w.findComponent(Player).props('chapters')).toEqual([{ start: 100, end: 110, title: 'P1-CHAPTER' }]);
      expect(usePlayerStore().queue.map((m) => m.id)).toEqual(['q-drama']);

      // The route title's late answers arrive. They describe a title nothing is playing
      // any more, so both must be dropped.
      releaseInfo?.(jsonResponse({
        intro_marker: null,
        outro_marker: null,
        chapters: [{ start_seconds: 10, end_seconds: 20, title: 'M1-CHAPTER' }],
      }));
      releaseList?.(jsonResponse({ items: [media({ id: 'q-scifi' })], total: 1 }));
      await flushPromises();

      expect(w.findComponent(Player).props('chapters')).toEqual([{ start: 100, end: 110, title: 'P1-CHAPTER' }]);
      expect(usePlayerStore().queue.map((m) => m.id)).toEqual(['q-drama']);
    });

    it('drops a re-mint that lands after the page moved on to a newer title', async () => {
      // The post-await staleness re-read, forced rather than hoped for: p1's re-mint
      // answer is held open while a NEWER relay command takes the page over, so the
      // minted URL must be thrown away instead of swapping the live element back.
      const held: { res?: Response; release?: (r: Response) => void } = {};
      const calls = { p1: 0 };
      const fetchMock = vi.fn().mockImplementation((url: unknown) => {
        const path = pathnameOf(String(url));
        if (isAnyPlaybackInfo(path)) {
          return Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }));
        }
        if (isById(path, 'm1')) return Promise.resolve(jsonResponse({ item: media({ id: 'm1', name: 'Route Title' }) }));
        if (isById(path, 'p2')) return Promise.resolve(jsonResponse({ item: media({ id: 'p2', name: 'Arrival' }) }));
        if (isById(path, 'p1')) {
          calls.p1 += 1;
          const res = jsonResponse({
            item: media({ id: 'p1', name: 'Inception', stream_url: `/media/p1/stream?sig=${LATE_SIGS[calls.p1] ?? 'LATE'}` }),
          });
          if (calls.p1 === 2) {
            return new Promise<Response>((resolve) => {
              held.res = res;
              held.release = resolve;
            });
          }
          return Promise.resolve(res);
        }
        return Promise.resolve(jsonResponse({ items: [], total: 0 }));
      });
      const { w } = await mountAt('m1', fetchMock);
      await flushPromises();
      const syncPlay = useSyncPlayStore();
      syncPlay.applyPendingPlayMedia(hubCommand('p1', 'Inception'));
      await flushPromises();
      expect(w.findComponent(Player).props('streamUrl')).toBe('/media/p1/stream?sig=old');

      fatalVideo(w, 4).dispatchEvent(new Event('error'));
      await flushPromises();
      expect(held.release).toBeTypeOf('function'); // the re-mint is in flight

      syncPlay.applyPendingPlayMedia(hubCommand('p2', 'Arrival'));
      await flushPromises();
      expect(usePlayerStore().current?.id).toBe('p2');

      held.release?.(held.res as Response);
      await flushPromises();
      await w.vm.$nextTick();

      const url = w.findComponent(Player).props('streamUrl');
      expect(url).not.toContain('sig=LATE'); // the overtaken mint was dropped
      expect(w.findComponent(Player).props('media')).toMatchObject({ id: 'p2' });
    });
  });

  // ── r2 cure: the chrome RESET, falsifiable WITHOUT the chrome REFETCH ───────
  //
  // The pin above proves the relayed title's chrome ARRIVES; it cannot see the line
  // that makes the previous title's chrome GO, because BOTH of its titles are
  // movies — `prevEp`/`nextEp` were never populated there, so its `toBeNull()`
  // assertions passed with `clearItemChrome()` deleted (r2 minor: that deletion is
  // 90/90 green, measured again in this round). The episode→MOVIE relay is the one
  // path where nothing else can empty those refs: `applyItem` re-seeds neighbours
  // only for an episode (PlayerPage.vue:653 `if (isEpisodeItem(mediaItem))`), and
  // `loadChrome` degrades to "leave the refs standing" when the new title's
  // playback-info fails (its `.catch(() => null)` at :507). So this fixture is an
  // EPISODE route — live neighbours, chapters, both markers, both track lists —
  // relaying onto a movie whose playback-info route REJECTS: the empties below are
  // then reachable from the reset alone, with no refetch that could have produced
  // them.
  describe('r2 — the chrome reset of a relay is falsifiable without its refetch', () => {
    /**
     * Episode `r24-e2` on a three-episode series (so prev AND next are live) with
     * full playback-info chrome, plus movie `r24-p1` whose by-id resolves and whose
     * `/playback-info` 500s. Ids are unique to this pin so the per-instance series
     * cache and the shared SWR item cache cannot serve a neighbour's fixture.
     */
    function episodeRouteRejectingMovieChrome() {
      const ep = (id: string, n: number): MediaItem =>
        media({
          id,
          name: `S01E0${n}`,
          type: 'episode',
          parent_id: 'r24-ser',
          season_number: 1,
          episode_number: n,
          genres: [],
        });
      const e1 = ep('r24-e1', 1);
      const e2 = ep('r24-e2', 2);
      const e3 = ep('r24-e3', 3);
      const fetchMock = vi.fn().mockImplementation((url: unknown) => {
        const urlStr = String(url);
        const path = pathnameOf(urlStr);
        if (isRoute(urlStr, playbackInfoPath('r24-e2'))) {
          return Promise.resolve(jsonResponse({
            intro_marker: { start_seconds: 5, end_seconds: 15 },
            outro_marker: { start_seconds: 900, end_seconds: 910 },
            chapters: [{ start_seconds: 10, end_seconds: 20, title: 'EP-CHAPTER' }],
            audio_tracks: [{ index: 0, language: 'en', title: 'EP-AUDIO' }],
            subtitle_tracks: [{ index: 0, language: 'en', label: 'EP-SUB', url: '/subs/r24.vtt' }],
          }));
        }
        // The relayed title's OWN chrome fetch fails — the server-side shape the
        // r1 minor's "clear it, or re-fetch it" fork turns on. A reset that only
        // worked because a fresh chrome answer arrives would be useless here.
        if (isRoute(urlStr, playbackInfoPath('r24-p1'))) {
          return Promise.resolve(errorResponse(500, { error: 'playback-info unavailable' }));
        }
        if (isAnyPlaybackInfo(path)) return Promise.resolve(errorResponse(404));
        if (isById(path, 'r24-e2')) return Promise.resolve(jsonResponse({ item: e2 }));
        if (isById(path, 'r24-ser')) {
          return Promise.resolve(jsonResponse({ item: media({ id: 'r24-ser', name: 'R24 Series', type: 'series', genres: [] }) }));
        }
        if (isById(path, 'r24-p1')) {
          return Promise.resolve(jsonResponse({ item: media({ id: 'r24-p1', name: 'Inception', type: 'movie', genres: ['Drama'] }) }));
        }
        if (isChildrenOf(urlStr, 'r24-ser')) return Promise.resolve(jsonResponse({ items: [e1, e2, e3], total: 3 }));
        if (isRoute(urlStr, MEDIA_LIST_PATH) && hasQuery(urlStr, 'genres[]', 'Drama')) {
          return Promise.resolve(jsonResponse({ items: [media({ id: 'q-r24-drama', name: 'Drama Queue Row', genres: [] })], total: 1 }));
        }
        return Promise.resolve(jsonResponse({ items: [], total: 0 }));
      });
      return { fetchMock, e1, e3 };
    }

    it('an episode route relaying onto a movie whose playback-info REJECTS keeps none of the episode chrome', async () => {
      const { fetchMock, e1, e3 } = episodeRouteRejectingMovieChrome();
      const { w } = await mountAt('r24-e2', fetchMock);
      await flushPromises();
      await flushPromises(); // the neighbour walk is two round trips deep
      const playerProps = () => w.findComponent(Player).props();

      // Every value driven away below is LIVE first, so the pin cannot pass by
      // absence: the route title is an episode with a series on both sides of it.
      expect((playerProps().prevEpisode as MediaItem | null)?.id).toBe(e1.id);
      expect((playerProps().nextEpisode as MediaItem | null)?.id).toBe(e3.id);
      expect(playerProps().chapters).toEqual([{ start: 10, end: 20, title: 'EP-CHAPTER' }]);
      expect(playerProps().introMarker).toEqual({ start: 5, end: 15 });
      expect(playerProps().outroMarker).toEqual({ start: 900, end: 910 });
      expect((playerProps().playbackAudioTracks ?? []).map((a) => a.label)).toEqual(['EP-AUDIO']);
      expect((playerProps().playbackSubtitleTracks ?? []).map((s) => s.label)).toEqual(['EP-SUB']);

      useSyncPlayStore().applyPendingPlayMedia(hubCommand('r24-p1', 'Inception'));
      await flushPromises();
      await flushPromises();

      // The relay committed — the reset ran, rather than being skipped by an early
      // bail — and the movie's own chrome route WAS asked for (and rejected), so the
      // empties below are the reset's, not a refetch returning nothing.
      expect(playerProps().media).toMatchObject({ id: 'r24-p1' });
      expect(fetchMock.mock.calls.some(([u]) => isRoute(String(u), playbackInfoPath('r24-p1')))).toBe(true);

      // Without `clearItemChrome()` the movie plays under the episode's "Next
      // episode" affordance, chapter ticks and skip-intro/outro seconds.
      expect(playerProps().prevEpisode).toBeNull();
      expect(playerProps().nextEpisode).toBeNull();
      expect(playerProps().chapters).toEqual([]);
      expect(playerProps().introMarker).toBeNull();
      expect(playerProps().outroMarker).toBeNull();
      expect(playerProps().playbackAudioTracks).toEqual([]);
      expect(playerProps().playbackSubtitleTracks).toEqual([]);
    });
  });
});
