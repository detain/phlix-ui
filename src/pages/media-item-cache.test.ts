/**
 * Source file.
 *
 * UI-2.1 (finding U-N2) — stale-while-revalidate media-item cache.
 *
 * Covers the shared `useMediaItemCache` singleton directly, then the page-level
 * behaviour on BOTH MediaDetailPage and PlayerPage now that they share one cache:
 *   - a second visit within the TTL renders from cache with NO by-id refetch;
 *   - a stale (TTL-expired) entry triggers a background refresh;
 *   - a fetch failure serves the stale cache instead of erroring;
 *   - the cache is shared across pages (detail populates it → player reuses it).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import MediaDetailPage from './MediaDetailPage.vue';
import PlayerPage from './PlayerPage.vue';
import MediaDetail from '../components/MediaDetail.vue';
import Player from '../components/Player.vue';
import type { MediaItem } from '../types/media-item';
import { isRoute } from '../test/route-match';
import { useProfileStore } from '../stores/useProfileStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import {
  MEDIA_CACHE_TTL_MS,
  getMediaItemCacheEntry,
  isMediaItemCacheFresh,
  cacheMediaItem,
  clearMediaItemCache,
} from '../composables/useMediaItemCache';

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune',
    // A genre-less movie: MediaDetailPage skips the "similar" fetch and PlayerPage
    // skips both the genre queue and the episode-neighbour fetches, so a fresh cache
    // hit fires ZERO additional network calls (playback-info aside on the player).
    type: 'movie',
    poster_url: null,
    genres: [],
    year: 2024,
    rating: 'PG-13',
    runtime: 166,
    overview: 'x',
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
function byId(item: MediaItem): Response {
  return jsonResponse({ item });
}

/** True when a call URL is the exact by-id item endpoint `/api/v1/media/:id` (no suffix). */
/**
 * The per-item playback-info route (`PlayerPage.vue:371`).
 *
 * S193: matched with {@link isRoute} — the pathname must END WITH this — rather than
 * `s.includes('/playback-info')`, which also matches
 * `/api/v1/media/m1/playback-info-MUTATED` and, being a bare fragment, would equally
 * have answered any unrelated `/playback-info` route. `endsWith`, not `===`: a base
 * legitimately prefixes the path on the hub.
 *
 * NOTE: {@link isByIdCall} below is deliberately left as a SHAPE regex. It is not a
 * substring test — it requires exactly one path segment after `/api/v1/media/`, so a
 * mutated route prefix (`/api/v1/media-MUTATED/m1`) already fails it — and it is what
 * distinguishes the by-id route from the list route in the same stub.
 */
const playbackInfoPath = (id: string): string => `/api/v1/media/${encodeURIComponent(id)}/playback-info`;

function isByIdCall(url: unknown): boolean {
  const s = String(url);
  return /\/api\/v1\/media\/[^/?]+(\?|$)/.test(s) && !s.includes('playback-info');
}
function byIdCallCount(fetchMock: ReturnType<typeof vi.fn>): number {
  return fetchMock.mock.calls.filter((c) => isByIdCall(c[0])).length;
}

const stub = { template: '<div />' };

// --- MediaDetailPage harness -------------------------------------------------
function makeDetailRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app', name: 'browse', component: stub },
      { path: '/app/media/:id', name: 'media', component: MediaDetailPage },
      { path: '/app/media/:id/season/:season', name: 'season', component: stub },
      { path: '/app/library/:id', name: 'library', component: stub },
      { path: '/app/player/:id', name: 'player', component: stub },
    ],
  });
}
async function mountDetail(id: string, fetchMock: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('fetch', fetchMock);
  const router = makeDetailRouter();
  await router.push(`/app/media/${id}`);
  await router.isReady();
  const w = mount(MediaDetailPage, { global: { plugins: [router] } });
  wrappers.push(w);
  return { w, router };
}

// --- PlayerPage harness ------------------------------------------------------
/** by-id → playback-info → queue routing, so retries/queue don't consume a fixed queue. */
function okPlayerFetch(item: MediaItem, playbackOk = true) {
  return vi.fn().mockImplementation((url: string) => {
    const s = String(url);
    if (isRoute(s, playbackInfoPath(item.id))) {
      return playbackOk
        ? Promise.resolve(jsonResponse({ intro_marker: null, outro_marker: null, chapters: [] }))
        : Promise.resolve(errorResponse(404));
    }
    if (isByIdCall(s)) return Promise.resolve(byId(item));
    return Promise.resolve(jsonResponse({ items: [], total: 0 }));
  });
}
function makePlayerRouter(): Router {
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
async function mountPlayer(id: string, fetchMock: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('fetch', fetchMock);
  const router = makePlayerRouter();
  await router.push(`/app/player/${id}`);
  await router.isReady();
  const Harness = { template: '<router-view />' };
  const w = mount(Harness, { global: { plugins: [router] } });
  wrappers.push(w);
  return { w, router };
}

const wrappers: VueWrapper[] = [];

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  clearMediaItemCache();
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useMediaItemCache (shared SWR singleton)', () => {
  it('stores + returns entries and reports freshness against the TTL', () => {
    expect(getMediaItemCacheEntry('m1')).toBeUndefined();
    const now = 1_000_000;
    cacheMediaItem('m1', media({ id: 'm1', name: 'Dune' }), now);
    const entry = getMediaItemCacheEntry('m1');
    expect(entry?.item.name).toBe('Dune');
    expect(entry?.ts).toBe(now);
    // Fresh within the TTL, stale once it elapses.
    expect(isMediaItemCacheFresh(entry, now + MEDIA_CACHE_TTL_MS - 1)).toBe(true);
    expect(isMediaItemCacheFresh(entry, now + MEDIA_CACHE_TTL_MS)).toBe(false);
    expect(isMediaItemCacheFresh(entry, now + MEDIA_CACHE_TTL_MS + 5_000)).toBe(false);
    expect(isMediaItemCacheFresh(undefined)).toBe(false);
  });

  it('clearMediaItemCache empties the singleton', () => {
    cacheMediaItem('m1', media({ id: 'm1' }));
    expect(getMediaItemCacheEntry('m1')).toBeDefined();
    clearMediaItemCache();
    expect(getMediaItemCacheEntry('m1')).toBeUndefined();
  });

  it('is one singleton shared across importers (detail visit populates it for the player)', async () => {
    const fetch1 = vi.fn().mockResolvedValue(byId(media({ id: 'shared1', name: 'Shared' })));
    await mountDetail('shared1', fetch1);
    await flushPromises();
    // The detail visit cached the item — the player can read it with no import of its own.
    expect(getMediaItemCacheEntry('shared1')?.item.name).toBe('Shared');
  });
});

describe('MediaDetailPage — SWR item cache (UI-2.1)', () => {
  it('second visit within TTL renders from cache with NO by-id refetch', async () => {
    const fetch1 = vi.fn().mockResolvedValue(byId(media({ id: 'm1', name: 'Dune' })));
    const first = await mountDetail('m1', fetch1);
    await flushPromises();
    expect(byIdCallCount(fetch1)).toBe(1); // cold: one by-id fetch
    first.w.unmount();
    wrappers.pop();

    // Re-visit the same id with a fresh spy — a fresh cache hit means zero fetches.
    const fetch2 = vi.fn().mockResolvedValue(byId(media({ id: 'm1', name: 'STALE-SERVER' })));
    const second = await mountDetail('m1', fetch2);
    await flushPromises();
    expect(fetch2).not.toHaveBeenCalled();
    const detail = second.w.findComponent(MediaDetail);
    expect(detail.exists()).toBe(true);
    expect((detail.props('item') as MediaItem).name).toBe('Dune'); // rendered from cache
  });

  it('a stale (TTL-expired) entry triggers a background refresh', async () => {
    // Pre-seed a stale entry (older than the TTL).
    cacheMediaItem('m1', media({ id: 'm1', name: 'OLD' }), Date.now() - MEDIA_CACHE_TTL_MS - 5_000);
    const fetchMock = vi.fn().mockResolvedValue(byId(media({ id: 'm1', name: 'FRESH' })));
    const { w } = await mountDetail('m1', fetchMock);
    await flushPromises();
    expect(byIdCallCount(fetchMock)).toBe(1); // stale ⇒ refreshed
    expect((w.findComponent(MediaDetail).props('item') as MediaItem).name).toBe('FRESH');
    // …and the refresh re-stamped the cache fresh for next time.
    expect(isMediaItemCacheFresh(getMediaItemCacheEntry('m1'))).toBe(true);
  });

  it('serves the stale cache when the refresh fetch fails', async () => {
    cacheMediaItem('m1', media({ id: 'm1', name: 'STALE-BUT-USABLE' }), Date.now() - MEDIA_CACHE_TTL_MS - 5_000);
    const fetchMock = vi.fn().mockResolvedValue(errorResponse(500));
    const { w } = await mountDetail('m1', fetchMock);
    await flushPromises();
    expect(byIdCallCount(fetchMock)).toBe(1); // it did try to refresh
    const detail = w.findComponent(MediaDetail);
    expect(detail.exists()).toBe(true); // no error state — stale cache shown
    expect((detail.props('item') as MediaItem).name).toBe('STALE-BUT-USABLE');
    expect(w.text()).not.toContain("Couldn’t load this title");
  });
});

describe('PlayerPage — SWR item cache (UI-2.1)', () => {
  it('second visit within TTL mounts <Player> from cache with NO by-id refetch', async () => {
    const fetch1 = okPlayerFetch(media({ id: 'm1', name: 'Dune' }));
    const first = await mountPlayer('m1', fetch1);
    await flushPromises();
    expect(byIdCallCount(fetch1)).toBe(1);
    first.w.unmount();
    wrappers.pop();

    const fetch2 = okPlayerFetch(media({ id: 'm1', name: 'STALE-SERVER' }));
    const second = await mountPlayer('m1', fetch2);
    await flushPromises();
    expect(byIdCallCount(fetch2)).toBe(0); // by-id skipped on the cache hit
    const player = second.w.findComponent(Player);
    expect(player.exists()).toBe(true);
    expect((player.props('media') as MediaItem).name).toBe('Dune');
    expect(player.props('streamUrl')).toBe('/media/m1/stream');
  });

  it('a stale entry triggers a by-id refresh', async () => {
    cacheMediaItem('m1', media({ id: 'm1', name: 'OLD' }), Date.now() - MEDIA_CACHE_TTL_MS - 5_000);
    const fetchMock = okPlayerFetch(media({ id: 'm1', name: 'FRESH' }));
    const { w } = await mountPlayer('m1', fetchMock);
    await flushPromises();
    expect(byIdCallCount(fetchMock)).toBe(1);
    expect((w.findComponent(Player).props('media') as MediaItem).name).toBe('FRESH');
  });

  it('serves the stale cache when the by-id refresh fails', async () => {
    cacheMediaItem('m1', media({ id: 'm1', name: 'STALE-BUT-USABLE' }), Date.now() - MEDIA_CACHE_TTL_MS - 5_000);
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      const s = String(url);
      if (isRoute(s, playbackInfoPath('m1'))) return Promise.resolve(errorResponse(404));
      if (isByIdCall(s)) return Promise.resolve(errorResponse(500)); // refresh fails
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { w } = await mountPlayer('m1', fetchMock);
    await flushPromises();
    const player = w.findComponent(Player);
    expect(player.exists()).toBe(true); // no error state — stale cache played
    expect((player.props('media') as MediaItem).name).toBe('STALE-BUT-USABLE');
    expect(player.props('streamUrl')).toBe('/media/m1/stream');
  });

  it('a hard access block is NOT masked by a stale cache', async () => {
    cacheMediaItem('m1', media({ id: 'm1', name: 'STALE' }), Date.now() - MEDIA_CACHE_TTL_MS - 5_000);
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      const s = String(url);
      if (isRoute(s, playbackInfoPath('m1'))) return Promise.resolve(errorResponse(404));
      if (isByIdCall(s)) return Promise.resolve(errorResponse(429, { error: 'StreamLimitExceeded' }));
      return Promise.resolve(jsonResponse({ items: [], total: 0 }));
    });
    const { w } = await mountPlayer('m1', fetchMock);
    await flushPromises();
    // The block wins — no player is mounted from the stale cache.
    expect(w.findComponent(Player).exists()).toBe(false);
    // The blocking notice renders in a teleported Modal (mounted to document.body).
    // S-ui-pages-11 venue cure: the S-ui-player-14 localization wave moved this rail
    // off the literal 'Stream limit reached. Stop another stream...' text onto the
    // contracts catalog copy below and never rotated this pin. The shipped block is
    // asserted in its current wording (intent unchanged: the hard block must surface
    // in the modal instead of the stale cache silently playing).
    expect(document.body.textContent).toContain('reached this server\u2019s limit on simultaneous streams');
  });
});

describe('shared cache — cross-page reuse (browse→detail→player)', () => {
  it('a detail visit primes the cache so the player mounts with NO by-id fetch', async () => {
    const fetchDetail = vi.fn().mockResolvedValue(byId(media({ id: 'x9', name: 'Crossed' })));
    const d = await mountDetail('x9', fetchDetail);
    await flushPromises();
    expect(byIdCallCount(fetchDetail)).toBe(1);
    d.w.unmount();
    wrappers.pop();

    // Now open the SAME title in the player — it should reuse the detail-page cache.
    const fetchPlayer = okPlayerFetch(media({ id: 'x9', name: 'STALE-SERVER' }));
    const p = await mountPlayer('x9', fetchPlayer);
    await flushPromises();
    expect(byIdCallCount(fetchPlayer)).toBe(0);
    expect((p.w.findComponent(Player).props('media') as MediaItem).name).toBe('Crossed');
  });
});

// --- S-ui-pages-11 / phlix-ui-pages-002: profile-scope invalidation ------------
// The map is keyed by the BARE item id, but `user_data` (favorite / rating /
// like_level / watched) inside every cached item is PER-PROFILE state. The fix
// mirrors the S82 epoch law of `useUserItemDataStore` (store source :50-61):
// a real profile switch must drop the whole cache. These legs pin both halves
// — the module-level map (a1) and what a rendered MediaDetailPage actually
// shows after the switch (a2). At the parent commit every one of them is RED
// (the prior cache outlived the profile it was written under).

const profilesListJson = (active: string): Response =>
  jsonResponse({
    profiles: [
      { id: 'p1', name: 'Alice', is_active: active === 'p1' },
      { id: 'p2', name: 'Kids', is_active: active === 'p2' },
    ],
  });

const switchP2Json: Response = jsonResponse({
  access_token: 'AT2',
  refresh_token: 'RT2',
  profile_id: 'p2',
  token_type: 'Bearer',
  expires_in: 3600,
  user: { id: 'u1', is_admin: false },
});

/**
 * Fetch stub answering the two self-service profile routes; `extra` may answer
 * further routes (the detail page's by-id call) BEFORE the unstubbed-URL throw,
 * so a profile mock can coexist with a mounted page (mountDetail re-stubs the
 * global fetch with whatever mock it is handed).
 */
function profilesFetch(extra?: (url: string) => Promise<Response> | undefined) {
  return vi.fn(async (rawUrl: unknown): Promise<Response> => {
    const s = String(rawUrl);
    if (isRoute(s, '/api/v1/profiles/p2/switch')) return switchP2Json;
    if (isRoute(s, '/api/v1/profiles')) return profilesListJson('p1');
    const routed = extra?.(s);
    if (routed) return routed;
    throw new Error(`profilesFetch: unstubbed URL ${s}`);
  });
}

async function startProfiles(): Promise<ReturnType<typeof useProfileStore>> {
  localStorage.setItem('access_token', 'AT');
  localStorage.setItem('refresh_token', 'RT');
  vi.stubGlobal('fetch', profilesFetch());
  const profiles = useProfileStore();
  await profiles.load();
  await nextTick();
  return profiles;
}

describe('media-item cache — profile-scope invalidation (pages-002) [S-ui-pages-11]', () => {
  it('(a1) a real profile switch clears the shared module map', async () => {
    const profiles = await startProfiles();

    // Prime an entry under the active profile, then genuinely switch.
    cacheMediaItem('m1', media({ name: 'ProfileA-Dune' }));
    expect(getMediaItemCacheEntry('m1')).toBeDefined();

    await profiles.switchTo('p2');
    await nextTick();

    expect(getMediaItemCacheEntry('m1')).toBeUndefined();
  });

  it('(a1b) the local no-op re-activation (same id, NO epoch bump) keeps entries', async () => {
    const profiles = await startProfiles();
    cacheMediaItem('m1', media());
    await profiles.switchTo('p1'); // already active — documented local no-op
    await nextTick();
    expect(getMediaItemCacheEntry('m1')).toBeDefined();
  });

  it('(a2) after a switch the detail page RE-FETCHES — never hydrates the prior profile', async () => {
    const profiles = await startProfiles();

    const fetchA = profilesFetch((s) =>
      isByIdCall(s)
        ? Promise.resolve(byId(media({ name: 'ProfileA-Dune', user_data: { favorite: true, rating: 8 } })))
        : undefined,
    );
    const a = await mountDetail('m1', fetchA);
    await flushPromises();
    expect(byIdCallCount(fetchA)).toBe(1);
    expect((a.w.findComponent(MediaDetail).props('item') as MediaItem).name).toBe('ProfileA-Dune');
    expect(useUserItemDataStore().isFavorite('m1')).toBe(true);
    a.w.unmount();
    wrappers.pop();

    await profiles.switchTo('p2');
    await nextTick();
    expect(getMediaItemCacheEntry('m1')).toBeUndefined(); // module-level law (a1)

    const fetchB = profilesFetch((s) =>
      isByIdCall(s)
        ? Promise.resolve(byId(media({ name: 'ProfileB-Dune', user_data: { favorite: false, rating: null } })))
        : undefined,
    );
    const b = await mountDetail('m1', fetchB);
    await flushPromises();
    // Convicted at the parent: the untouched 60s-fresh entry answered with the
    // OLD profile's payload — zero fetches, ProfileA's name, and favorite=true
    // painted through `userItemData.hydrate` onto the NEW profile.
    expect(byIdCallCount(fetchB)).toBe(1);
    expect((b.w.findComponent(MediaDetail).props('item') as MediaItem).name).toBe('ProfileB-Dune');
    expect(useUserItemDataStore().isFavorite('m1')).toBe(false);
  });
});
