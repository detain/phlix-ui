/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, createWebHistory, type Router } from 'vue-router';
import MediaDetailPage from './MediaDetailPage.vue';
import MediaDetail from '../components/MediaDetail.vue';
import SeriesDetail from '../components/SeriesDetail.vue';
import ItemDataInspector from '../components/ItemDataInspector.vue';
import { useToastStore } from '../stores/useToastStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useAuthStore } from '../stores/useAuthStore';
import { clearMediaItemCache, getMediaItemCacheEntry } from '../composables/useMediaItemCache';
import type { MediaItem } from '../types/media-item';
import { isRoute } from '../test/route-match';

/**
 * The two exact routes this page uses per item: the by-id detail
 * (`MediaDetailPage.vue:184`) and the favorite toggle.
 *
 * S193: matched with {@link isRoute} — the pathname (query stripped) must END WITH
 * the route — rather than `toContain('/api/v1/media/m1')`, which is satisfied by
 * `/api/v1/media/m1/favorite`, by `/api/v1/media/m1-MUTATED`, and by
 * `/api/v1/media/m10`. `endsWith`, not `===`: the media base legitimately prefixes
 * the path on the hub.
 */
const byIdPath = (id: string): string => `/api/v1/media/${encodeURIComponent(id)}`;
const favoritePath = (id: string): string => `${byIdPath(id)}/favorite`;

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune',
    type: 'movie',
    poster_url: null,
    genres: ['Sci-Fi'],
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
/** The by-id endpoint wraps the item as { item } (matches the real server). */
function byId(item: MediaItem): Response {
  return jsonResponse({ item });
}

const stub = { template: '<div />' };
function makeRouter(): Router {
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

async function mountAt(id: string, fetchMock: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('fetch', fetchMock);
  const router = makeRouter();
  router.push(`/app/media/${id}`);
  await router.isReady();
  const w = mount(MediaDetailPage, { global: { plugins: [router] } });
  return { w, router };
}

/**
 * R13-08: two-entry stack over WEB history — only web history records
 * `state.back` (vue-router's memory history leaves `state` empty), and web
 * history is what every real host runs, so this pins the production branch.
 */
async function mountViaWebHistory(fetchMock: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('fetch', fetchMock);
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/app', name: 'browse', component: stub },
      { path: '/app/media/:id', name: 'media', component: MediaDetailPage },
    ],
  });
  await router.push('/app');
  await router.push('/app/media/m1');
  await router.isReady();
  const w = mount(MediaDetailPage, { global: { plugins: [router] } });
  return { w, router };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  // The SWR item cache (UI-2.1) is a module-level singleton shared across tests; clear
  // it so each test starts cold and the by-id fetch assertions below are deterministic.
  clearMediaItemCache();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('MediaDetailPage — load', () => {
  it('shows a loading skeleton before the fetch resolves', async () => {
    const fetchMock = vi.fn().mockReturnValue(new Promise(() => {})); // never resolves
    const { w } = await mountAt('m1', fetchMock);
    expect(w.find('[role="status"][aria-busy="true"]').exists()).toBe(true);
  });

  it('fetches the title by id and renders MediaDetail', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const detail = w.findComponent(MediaDetail);
    expect(detail.exists()).toBe(true);
    expect((detail.props('item') as MediaItem).name).toBe('Dune');
    // first call hit the by-id endpoint
    expect(isRoute(fetchMock.mock.calls[0][0], byIdPath('m1'))).toBe(true);
  });

  it('shows an error state with retry when the fetch fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue(errorResponse());
    const { w } = await mountAt('bad', fetchMock);
    await flushPromises();
    expect(w.findComponent(MediaDetail).exists()).toBe(false);
    expect(w.text()).toContain("Couldn’t load this title");
  });
});

describe('MediaDetailPage — similar', () => {
  it('fetches similar by the first genre, excludes the current id, and caps at 12', async () => {
    const base = media({ id: 'm1', genres: ['Sci-Fi'] });
    const similar: MediaItem[] = [base, ...Array.from({ length: 13 }, (_, i) => media({ id: `s${i}` }))];
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(base))
      .mockResolvedValueOnce(jsonResponse({ items: similar, total: similar.length }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const detail = w.findComponent(MediaDetail);
    const list = detail.props('similar') as MediaItem[];
    expect(list.find((m) => m.id === 'm1')).toBeUndefined(); // self excluded
    expect(list).toHaveLength(12); // capped
    // similar request scoped by genre
    // genres are sent as `genres[]=` (URL-encoded) so PHP parses them into an array
    expect(fetchMock.mock.calls[1][0]).toContain('genres%5B%5D=Sci-Fi');
  });

  it('skips the similar fetch when the title has no genres', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(byId(media({ id: 'm1', genres: [] })));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledTimes(1); // only the by-id fetch
    expect((w.findComponent(MediaDetail).props('similar') as MediaItem[])).toHaveLength(0);
  });
});

describe('MediaDetailPage — actions & navigation', () => {
  it('routes Play to the player', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(MediaDetail).vm.$emit('play', media({ id: 'm1' }));
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm1' } });
  });

  it('onGenre pushes the owning library filtered by that genre', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', library_id: 'lib-7', genres: ['Sci-Fi'] })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(MediaDetail).vm.$emit('genre', 'Sci-Fi');
    expect(push).toHaveBeenCalledWith({ name: 'library', params: { id: 'lib-7' }, query: { genres: 'Sci-Fi' } });
  });

  it('onCompany pushes the owning library filtered by that company', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', library_id: 'lib-7' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(MediaDetail).vm.$emit('company', 'Legendary');
    expect(push).toHaveBeenCalledWith({ name: 'library', params: { id: 'lib-7' }, query: { companies: 'Legendary' } });
  });

  it('onGenre is a no-op without an owning library_id', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', library_id: null, genres: ['Sci-Fi'] })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(MediaDetail).vm.$emit('genre', 'Sci-Fi');
    expect(push).not.toHaveBeenCalled();
  });

  it('hydrates the favorite store from the server user_data on load', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune', user_data: { favorite: true, rating: 8 } })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    await mountAt('m1', fetchMock);
    const userItemData = useUserItemDataStore();
    await flushPromises();
    // Detail shows the correct initial favorite state right after load()+hydrate.
    expect(userItemData.isFavorite('m1')).toBe(true);
    expect(userItemData.get('m1').rating).toBe(8);
  });

  it('emits a state-aware "added" toast on watchlist when the item is favorited', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune', user_data: { favorite: true, rating: null } })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAt('m1', fetchMock);
    const toasts = useToastStore();
    await flushPromises();
    w.findComponent(MediaDetail).vm.$emit('watchlist', media({ id: 'm1', name: 'Dune' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'success' && t.message.includes('Dune') && /my list/i.test(t.message),
      ),
    ).toBe(true);
  });

  it('emits a state-aware "removed" toast on watchlist when the item is not favorited', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune', user_data: { favorite: false, rating: null } })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAt('m1', fetchMock);
    const toasts = useToastStore();
    await flushPromises();
    w.findComponent(MediaDetail).vm.$emit('watchlist', media({ id: 'm1', name: 'Dune' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'info' && t.message.includes('Dune') && /my list/i.test(t.message),
      ),
    ).toBe(true);
  });

  it('does NOT toggle the favorite from the watchlist handler (no double-flip)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune', user_data: { favorite: true, rating: null } })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAt('m1', fetchMock);
    const userItemData = useUserItemDataStore();
    await flushPromises();
    const toggleSpy = vi.spyOn(userItemData, 'toggleFavorite');
    w.findComponent(MediaDetail).vm.$emit('watchlist', media({ id: 'm1', name: 'Dune' }));
    expect(toggleSpy).not.toHaveBeenCalled();
    expect(userItemData.isFavorite('m1')).toBe(true);
  });

  // The reviewer flagged that the page tests above pre-seed the store and emit
  // `watchlist` directly — which masked the real defect. These exercise an ACTUAL
  // hero-button CLICK end-to-end (MediaDetail.onFavorite → store.toggleFavorite →
  // emit watchlist → page.onWatchlist → toast) so the toggle, the persistence and
  // the toast accuracy are all proven, with NO pre-seeding for the add case.
  it('hero favorite click on a NON-favorited item persists (toggles once) and yields an accurate "Added" toast', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune', user_data: { favorite: false, rating: null } })))
      .mockResolvedValueOnce(jsonResponse({ items: [], total: 0 })) // similar
      .mockResolvedValueOnce(jsonResponse({ message: 'Added to favorites' })); // POST favorite
    const { w } = await mountAt('m1', fetchMock);
    const userItemData = useUserItemDataStore();
    const toasts = useToastStore();
    await flushPromises();
    const toggleSpy = vi.spyOn(userItemData, 'toggleFavorite');

    await w.find('.media-detail__favorite').trigger('click');
    await flushPromises();

    // exactly one toggle (the hero button), and it persisted via a POST
    expect(toggleSpy).toHaveBeenCalledTimes(1);
    expect(toggleSpy).toHaveBeenCalledWith('m1', expect.any(String));
    expect(userItemData.isFavorite('m1')).toBe(true);
    const favCall = fetchMock.mock.calls.find((c) => isRoute(c[0], favoritePath('m1')));
    expect(favCall).toBeTruthy();
    expect((favCall?.[1] as RequestInit | undefined)?.method).toBe('POST');
    // the page toast reads the CORRECT post-toggle state → "Added" (success)
    expect(
      toasts.toasts.some((t) => t.tone === 'success' && t.message.includes('Dune') && /my list/i.test(t.message)),
    ).toBe(true);
    // and NOT a misleading "Removed" toast
    expect(toasts.toasts.some((t) => /removed/i.test(t.message))).toBe(false);
  });

  it('hero favorite click on an ALREADY-favorited item persists (toggles once → remove) and yields an accurate "Removed" toast', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune', user_data: { favorite: true, rating: null } })))
      .mockResolvedValueOnce(jsonResponse({ items: [], total: 0 })) // similar
      .mockResolvedValueOnce(jsonResponse({ message: 'Removed from favorites' })); // DELETE favorite
    const { w } = await mountAt('m1', fetchMock);
    const userItemData = useUserItemDataStore();
    const toasts = useToastStore();
    await flushPromises();
    const toggleSpy = vi.spyOn(userItemData, 'toggleFavorite');

    await w.find('.media-detail__favorite').trigger('click');
    await flushPromises();

    expect(toggleSpy).toHaveBeenCalledTimes(1);
    expect(userItemData.isFavorite('m1')).toBe(false);
    const favCall = fetchMock.mock.calls.find((c) => isRoute(c[0], favoritePath('m1')));
    expect(favCall).toBeTruthy();
    expect((favCall?.[1] as RequestInit | undefined)?.method).toBe('DELETE');
    // the page toast reads the CORRECT post-toggle state → "Removed" (info)
    expect(
      toasts.toasts.some((t) => t.tone === 'info' && t.message.includes('Dune') && /my list/i.test(t.message)),
    ).toBe(true);
    expect(toasts.toasts.some((t) => /added/i.test(t.message))).toBe(false);
  });

  it('goes back via router.back when there IS in-app history', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    // Browse first, then the detail: a real previous in-app entry exists.
    const { w, router } = await mountViaWebHistory(fetchMock);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    w.findComponent(MediaDetail).vm.$emit('back');
    expect(back).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it('R13-08: cold deep-link (no in-app history) falls back to the browse home', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    // mountAt pushes ONE entry — history.state.back is null, exactly the
    // typed/pasted-URL case the old unconditional router.back() stranded.
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    w.findComponent(MediaDetail).vm.$emit('back');
    expect(back).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith({ name: 'browse' });
  });

  it('treats a failed similar fetch as non-fatal (empty rail, title still shows)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', genres: ['Sci-Fi'] })))
      .mockRejectedValueOnce(new Error('similar down'));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    const detail = w.findComponent(MediaDetail);
    expect(detail.exists()).toBe(true);
    expect((detail.props('similar') as MediaItem[])).toHaveLength(0);
  });

  it('re-fetches when navigating to another title (info on a similar card)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'First' })))
      .mockResolvedValueOnce(jsonResponse({ items: [], total: 0 }))
      .mockResolvedValueOnce(byId(media({ id: 'm2', name: 'Second' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect((w.findComponent(MediaDetail).props('item') as MediaItem).name).toBe('First');

    w.findComponent(MediaDetail).vm.$emit('info', media({ id: 'm2' }));
    await flushPromises();
    await router.isReady();
    await flushPromises();
    expect((w.findComponent(MediaDetail).props('item') as MediaItem).name).toBe('Second');
  });
});

describe('MediaDetailPage — merged metadata-match action (S02)', () => {
  // S02 collapsed the hero "Match metadata" button (@match) and the ⋯-menu
  // "Match metadata" entry (@refresh) onto a single onMatch handler that opens
  // the MetadataMatchModal. Stub the modal so we can read its open/item props
  // without driving its own auto-search network path.
  const MatchModalStub = {
    name: 'MetadataMatchModal',
    props: ['modelValue', 'item'],
    template:
      '<div class="match-modal-stub" :data-open="String(modelValue)" :data-item-id="item ? item.id : \'\'" />',
  };

  async function mountAdmin(id: string, fetchMock: ReturnType<typeof vi.fn>) {
    vi.stubGlobal('fetch', fetchMock);
    // isAdmin is a computed over user.is_admin — v-if gates the match modal on it.
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    const router = makeRouter();
    router.push(`/app/media/${id}`);
    await router.isReady();
    const w = mount(MediaDetailPage, {
      global: { plugins: [router], stubs: { MetadataMatchModal: MatchModalStub, PosterPicker: true } },
    });
    return { w, router };
  }

  it('routes the hero @match to onMatch → opens the match modal with the emitted item', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAdmin('m1', fetchMock);
    await flushPromises();

    const modal = () => w.find('.match-modal-stub');
    expect(modal().attributes('data-open')).toBe('false'); // closed on load

    w.findComponent(MediaDetail).vm.$emit('match', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(modal().attributes('data-open')).toBe('true');
    expect(modal().attributes('data-item-id')).toBe('m1');
  });

  it('routes the ⋯-menu @refresh to the SAME onMatch → opens the match modal with the emitted item', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAdmin('m1', fetchMock);
    await flushPromises();

    const modal = () => w.find('.match-modal-stub');
    expect(modal().attributes('data-open')).toBe('false');

    // The menu entry emits `refresh` (not `match`); after S02 it converges on onMatch.
    w.findComponent(MediaDetail).vm.$emit('refresh', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(modal().attributes('data-open')).toBe('true');
    expect(modal().attributes('data-item-id')).toBe('m1');
  });

  // A series renders SeriesDetail, NOT MediaDetail, so it has its own pair of
  // @match / @refresh bindings on this page — a second, independent copy of the
  // merged action. Both were unpinned: replacing either with a no-op left the
  // full 4,203-test suite green, so a series ⋯-menu "Match metadata" could stop
  // opening the modal without a single red test.
  it('routes a SERIES hero @match and ⋯-menu @refresh to the SAME onMatch', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', name: 'Dune: Prophecy', type: 'series' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAdmin('sh1', fetchMock);
    await flushPromises();

    const series = w.findComponent(SeriesDetail);
    expect(series.exists()).toBe(true);
    const modal = () => w.find('.match-modal-stub');
    expect(modal().attributes('data-open')).toBe('false');

    // Hero button path.
    series.vm.$emit('match', media({ id: 'sh1', type: 'series' }));
    await flushPromises();
    expect(modal().attributes('data-open')).toBe('true');
    expect(modal().attributes('data-item-id')).toBe('sh1');

    // Close, then drive the ⋯-menu path — it must converge on the same handler.
    w.findComponent({ name: 'MetadataMatchModal' }).vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(modal().attributes('data-open')).toBe('false');

    series.vm.$emit('refresh', media({ id: 'sh1', type: 'series' }));
    await flushPromises();
    expect(modal().attributes('data-open')).toBe('true');
    expect(modal().attributes('data-item-id')).toBe('sh1');
  });
});

describe('MediaDetailPage — Edit metadata / Explore item data (S15)', () => {
  // S15 wired the two previously-dead ⋯-menu actions:
  //  • "Edit metadata" (@edit-metadata) → the SAME MetadataMatchModal as Match.
  //  • "Explore item data" (@explore-data) → a read-only ItemDataInspector modal.
  // These assert the RESULTING UI actually appears — not merely that an event fired.
  const MatchModalStub = {
    name: 'MetadataMatchModal',
    props: ['modelValue', 'item'],
    template:
      '<div class="match-modal-stub" :data-open="String(modelValue)" :data-item-id="item ? item.id : \'\'" />',
  };

  async function mountAdmin(id: string, type: MediaItem['type'] = 'movie') {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id, name: 'Dune', type })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    vi.stubGlobal('fetch', fetchMock);
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    const router = makeRouter();
    router.push(`/app/media/${id}`);
    await router.isReady();
    const w = mount(MediaDetailPage, {
      global: { plugins: [router], stubs: { MetadataMatchModal: MatchModalStub, PosterPicker: true } },
    });
    await flushPromises();
    return { w };
  }

  it('⋯-menu @edit-metadata → opens the SAME match modal (movie/MediaDetail)', async () => {
    const { w } = await mountAdmin('m1');
    const modal = () => w.find('.match-modal-stub');
    expect(modal().attributes('data-open')).toBe('false');

    w.findComponent(MediaDetail).vm.$emit('edit-metadata', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(modal().attributes('data-open')).toBe('true');
    expect(modal().attributes('data-item-id')).toBe('m1');
  });

  it('⋯-menu @explore-data → the read-only ItemDataInspector opens with the item (movie)', async () => {
    const { w } = await mountAdmin('m1');
    const inspector = w.findComponent(ItemDataInspector);
    expect(inspector.exists()).toBe(true);
    expect(inspector.props('modelValue')).toBe(false);

    w.findComponent(MediaDetail).vm.$emit('explore-data', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(inspector.props('modelValue')).toBe(true);
    expect((inspector.props('item') as MediaItem).id).toBe('m1');
    // Visible UI: the inspector Modal teleports its JSON <pre> to the document.
    const pre = document.body.querySelector('[data-test="item-json"]');
    expect(pre?.textContent).toContain('"id": "m1"');
  });

  it('a series (SeriesDetail) forwards BOTH actions to the host UI', async () => {
    const { w } = await mountAdmin('sh1', 'series');
    const series = w.findComponent(SeriesDetail);
    expect(series.exists()).toBe(true);

    series.vm.$emit('edit-metadata', media({ id: 'sh1', type: 'series' }));
    series.vm.$emit('explore-data', media({ id: 'sh1', type: 'series' }));
    await flushPromises();

    expect(w.find('.match-modal-stub').attributes('data-open')).toBe('true');
    expect(w.findComponent(ItemDataInspector).props('modelValue')).toBe(true);
  });
});

describe('MediaDetailPage — series season grid (U3)', () => {
  function episode(over: Partial<MediaItem> = {}): MediaItem {
    return media({ type: 'episode', genres: [], ...over });
  }

  it('fetches a series\' children by parentId and renders a season-card grid (not similar)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', name: 'Breaking Bad', type: 'series' })))
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            episode({ id: 's1e1', season_number: 1, episode_number: 1, episode_title: 'Pilot' }),
            episode({ id: 's1e2', season_number: 1, episode_number: 2 }),
            episode({ id: 's2e1', season_number: 2, episode_number: 1 }),
          ],
          total: 3,
        }),
      );
    const { w } = await mountAt('sh1', fetchMock);
    await flushPromises();

    // the children fetch was scoped by parentId, NOT a genre similar query
    expect(fetchMock.mock.calls[1][0]).toContain('parentId=sh1');
    expect(fetchMock.mock.calls[1][0]).not.toContain('genres');

    const series = w.findComponent(SeriesDetail);
    expect(series.exists()).toBe(true);
    // one card per season with the correct labels + episode counts
    const labels = w.findAll('.media-card__caption-title').map((n) => n.text());
    expect(labels).toEqual(['Season 1', 'Season 2']);
    const counts = w.findAll('.media-card__caption-sub').map((n) => n.text());
    expect(counts[0]).toContain('2 episodes');
    expect(counts[1]).toContain('1 episode');
  });

  it('links each season card to its per-season route', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            episode({ id: 's1e1', season_number: 1, episode_number: 1 }),
            episode({ id: 'sp1', season_number: 0, episode_number: 1 }),
          ],
          total: 2,
        }),
      );
    const { w } = await mountAt('sh1', fetchMock);
    await flushPromises();
    const hrefs = w.findAll('.media-card__link').map((a) => a.attributes('href'));
    expect(hrefs).toContain('/app/media/sh1/season/1');
    expect(hrefs).toContain('/app/media/sh1/season/0'); // Specials → 0
  });

  it('plays the whole season from a season card: first episode when nothing is in progress', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            episode({ id: 's1e1', season_number: 1, episode_number: 1 }),
            episode({ id: 's1e2', season_number: 1, episode_number: 2 }),
            episode({ id: 's2e1', season_number: 2, episode_number: 1 }),
          ],
          total: 3,
        }),
      );
    const { w, router } = await mountAt('sh1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    // Season 2's card is the second Play button in the season grid.
    // UI-2.5: reveal the lazy overlay action rows before clicking a card's Play.
    for (const c of w.findAll('.media-card')) await c.trigger('pointerenter');
    await w.findAll('.media-card__iconbtn--play')[1].trigger('click');
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 's2e1' } });
  });

  it('plays the whole season from a season card: prefers that season\'s resume-in-progress episode', async () => {
    localStorage.setItem('phlix.resume', JSON.stringify({ s1e2: 240 }));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            episode({ id: 's1e1', season_number: 1, episode_number: 1 }),
            episode({ id: 's1e2', season_number: 1, episode_number: 2 }),
          ],
          total: 2,
        }),
      );
    const { w, router } = await mountAt('sh1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    for (const c of w.findAll('.media-card')) await c.trigger('pointerenter');
    await w.find('.media-card__iconbtn--play').trigger('click');
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 's1e2' } });
  });

  it('starts the first episode when Play is pressed on the series hero (no resume entry)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            episode({ id: 's2e1', season_number: 2, episode_number: 1 }),
            episode({ id: 's1e1', season_number: 1, episode_number: 1 }),
          ],
          total: 2,
        }),
      );
    const { w, router } = await mountAt('sh1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(MediaDetail).vm.$emit('play', media({ id: 'sh1', type: 'series' }));
    // No resume entry → first episode in whole-series playback order (s1e1),
    // explicitly NOT the series id and NOT the higher-season s2e1.
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 's1e1' } });
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sh1' } });
  });

  it('resumes the in-progress episode when Play is pressed on the series hero', async () => {
    // The player store seeds resumeMap from localStorage('phlix.resume'); a
    // positive entry on s1e2 marks it resume-in-progress.
    localStorage.setItem('phlix.resume', JSON.stringify({ s1e2: 240 }));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            episode({ id: 's1e1', season_number: 1, episode_number: 1 }),
            episode({ id: 's1e2', season_number: 1, episode_number: 2 }),
            episode({ id: 's2e1', season_number: 2, episode_number: 1 }),
          ],
          total: 3,
        }),
      );
    const { w, router } = await mountAt('sh1', fetchMock);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(MediaDetail).vm.$emit('play', media({ id: 'sh1', type: 'series' }));
    // Resume-in-progress wins over the first episode.
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 's1e2' } });
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 's1e1' } });
  });

  it('toasts and does NOT navigate when a series has no playable episodes on Play', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      // only a Specials (season 0) episode → excluded from playback order → null
      .mockResolvedValueOnce(
        jsonResponse({
          items: [episode({ id: 'sp1', season_number: 0, episode_number: 1 })],
          total: 1,
        }),
      );
    const { w, router } = await mountAt('sh1', fetchMock);
    const toasts = useToastStore();
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    w.findComponent(MediaDetail).vm.$emit('play', media({ id: 'sh1', type: 'series' }));
    expect(push).not.toHaveBeenCalled();
    expect(toasts.toasts.some((t) => /nothing to play yet/i.test(t.message))).toBe(true);
  });

  it('flattens server-modeled season rows by fetching each season\'s episodes', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      // direct children: two season container rows
      .mockResolvedValueOnce(
        jsonResponse({
          items: [
            media({ id: 'se1', type: 'season', season_number: 1 }),
            media({ id: 'se2', type: 'season', season_number: 2 }),
          ],
          total: 2,
        }),
      )
      // each season's episodes (order of the Promise.all calls follows the rows)
      .mockResolvedValueOnce(
        jsonResponse({ items: [episode({ id: 's1e1', season_number: 1, episode_number: 1 })], total: 1 }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ items: [episode({ id: 's2e1', season_number: 2, episode_number: 1 })], total: 1 }),
      );
    const { w } = await mountAt('sh1', fetchMock);
    await flushPromises();
    await flushPromises();
    const labels = w.findAll('.media-card__caption-title').map((n) => n.text());
    expect(labels).toEqual(['Season 1', 'Season 2']);
    // season-row children were fetched by their own ids
    const urls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => u.includes('parentId=se1'))).toBe(true);
    expect(urls.some((u) => u.includes('parentId=se2'))).toBe(true);
  });

  it('shows an empty message when a series has no seasons', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'sh1', type: 'series' })))
      .mockResolvedValueOnce(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAt('sh1', fetchMock);
    await flushPromises();
    expect(w.findComponent(SeriesDetail).exists()).toBe(true);
    expect(w.findAll('.media-card__link')).toHaveLength(0);
    expect(w.text()).toContain('no seasons available');
  });

  it('a movie still gets the similar rail and no season grid', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', type: 'movie', genres: ['Sci-Fi'] })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(SeriesDetail).exists()).toBe(false);
    expect(w.findComponent(MediaDetail).exists()).toBe(true);
    // the second fetch was the genre-scoped similar query, not a parentId one
    expect(fetchMock.mock.calls[1][0]).toContain('genres');
  });
});

describe('MediaDetailPage — teardown', () => {
  it('does not write state or toast when unmounted mid-fetch', async () => {
    let resolveFetch!: (r: Response) => void;
    const pending = new Promise<Response>((res) => {
      resolveFetch = res;
    });
    const fetchMock = vi.fn().mockReturnValue(pending);
    const { w } = await mountAt('m1', fetchMock);
    const toasts = useToastStore();
    expect(w.find('[role="status"][aria-busy="true"]').exists()).toBe(true);

    w.unmount(); // tear down while the by-id request is outstanding
    resolveFetch(byId(media({ id: 'm1' })));
    await flushPromises();

    expect(w.findComponent(MediaDetail).exists()).toBe(false);
    expect(toasts.toasts).toHaveLength(0);
  });
});

describe('MediaDetailPage — resume', () => {
  it('passes the resume position from the player store to MediaDetail', async () => {
    localStorage.setItem('phlix.resume', JSON.stringify({ m1: 500 }));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAt('m1', fetchMock);
    await flushPromises();
    expect(w.findComponent(MediaDetail).props('resumeSeconds')).toBe(500);
  });
});

// --- S-ui-pages-11 / phlix-ui-pages-015: SWR write-back on admin edits ---------
// onMatchApplied / onPosterApplied mutate `item.value` locally and (at the
// parent) never touch the shared cacheMediaItem map — a revisit within the
// 60s TTL re-renders the PRE-EDIT payload the first mount cached. These legs
// apply each edit through the modal stubs, unmount, and REVISIT with a fetch
// stub that would answer with a stale server copy: the revisit must render
// the EDIT (served from the write-back-updated cache, zero by-id refetches).

describe('MediaDetailPage — SWR cache write-back on admin edits (pages-015) [S-ui-pages-11]', () => {
  const MatchModalStub = {
    name: 'MetadataMatchModal',
    props: ['modelValue', 'item'],
    template: '<div class="match-modal-stub" />',
  };
  const PosterPickerStub = {
    name: 'PosterPicker',
    props: ['modelValue', 'item'],
    template: '<div class="poster-picker-stub" />',
  };

  async function mountAdminBoth(id: string, fetchMock: ReturnType<typeof vi.fn>) {
    vi.stubGlobal('fetch', fetchMock);
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    const router = makeRouter();
    router.push(`/app/media/${id}`);
    await router.isReady();
    const w = mount(MediaDetailPage, {
      global: {
        plugins: [router],
        stubs: { MetadataMatchModal: MatchModalStub, PosterPicker: PosterPickerStub },
      },
    });
    return { w, router };
  }

  /** Count calls the page makes to the by-id detail route on a given mock. */
  function byIdCalls(mock: ReturnType<typeof vi.fn>): number {
    return mock.mock.calls.filter((c) => isRoute(String(c[0]), byIdPath('m1'))).length;
  }

  it('a metadata match write-back survives a revisit inside the TTL', async () => {
    const fetchA = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'Dune PRE-EDIT' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAdminBoth('m1', fetchA);
    await flushPromises();
    expect(getMediaItemCacheEntry('m1')?.item.name).toBe('Dune PRE-EDIT');

    w.findComponent({ name: 'MetadataMatchModal' }).vm.$emit(
      'applied',
      media({ id: 'm1', name: 'Dune REMASTERED' }),
    );
    await flushPromises();
    expect(getMediaItemCacheEntry('m1')?.item.name).toBe('Dune REMASTERED'); // parent: PRE-EDIT
    w.unmount();

    // Revisit — even the (deliberately behind) server payload must NOT surface.
    const fetchB = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'SERVER-BEHIND' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const second = await mountAdminBoth('m1', fetchB);
    await flushPromises();
    expect(byIdCalls(fetchB)).toBe(0); // renders from cache, within the TTL
    expect(getMediaItemCacheEntry('m1')?.item.name).toBe('Dune REMASTERED');
    expect((second.w.findComponent(MediaDetail).props('item') as MediaItem).name).toBe(
      'Dune REMASTERED',
    );
    second.w.unmount();
  });

  it('a poster selection write-back survives a revisit inside the TTL', async () => {
    const fetchA = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', poster_url: null })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const { w } = await mountAdminBoth('m1', fetchA);
    await flushPromises();
    expect(getMediaItemCacheEntry('m1')?.item.poster_url).toBeNull();

    w.findComponent({ name: 'PosterPicker' }).vm.$emit(
      'applied',
      media({ id: 'm1', poster_url: '/posters/selected.jpg' }),
    );
    await flushPromises();
    expect(getMediaItemCacheEntry('m1')?.item.poster_url).toBe('/posters/selected.jpg'); // parent: null
    w.unmount();

    const fetchB = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', poster_url: '/posters/server-old.jpg' })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
    const second = await mountAdminBoth('m1', fetchB);
    await flushPromises();
    expect(byIdCalls(fetchB)).toBe(0);
    expect(
      (second.w.findComponent(MediaDetail).props('item') as MediaItem).poster_url,
    ).toBe('/posters/selected.jpg');
    second.w.unmount();
  });
});

// --- S-pages-005 / phlix-ui-pages-005: modals are per-id; cache writes are
// payload-keyed --------------------------------------------------------------
// Two defects, one scenario: the page component is REUSED across `/app/media/:id`
// navigations (same route record), so `matchOpen`/`posterPickerOpen`/`matchTarget`
// survived an A→B change — a match modal opened on A stayed open over B, and
// `matchTarget` still pointed at A. And the pages-015 write-back keyed the cache
// off the ROUTE id, so a match/poster response landing after an A→B navigation
// wrote A's payload under B's key, poisoning B's fresh-cache read.
describe('MediaDetailPage — modal reset on id change + payload-keyed write-back (S-pages-005)', () => {
  const MatchModalStub = {
    name: 'MetadataMatchModal',
    props: ['modelValue', 'item'],
    template:
      '<div class="match-modal-stub" :data-open="String(modelValue)" :data-item-id="item ? item.id : \'\'" />',
  };
  const PosterPickerStub = {
    name: 'PosterPicker',
    props: ['modelValue', 'item'],
    template: '<div class="poster-picker-stub" :data-open="String(modelValue)" />',
  };

  async function mountAdminBoth(id: string, fetchMock: ReturnType<typeof vi.fn>) {
    vi.stubGlobal('fetch', fetchMock);
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    const router = makeRouter();
    router.push(`/app/media/${id}`);
    await router.isReady();
    const w = mount(MediaDetailPage, {
      global: {
        plugins: [router],
        stubs: { MetadataMatchModal: MatchModalStub, PosterPicker: PosterPickerStub },
      },
    });
    return { w, router };
  }

  /** m1 → m2 → back to m1 over the SAME reused component (the bug's habitat).
   *  Both items carry NO genres so load() skips the similar fetch — every mock
   *  leg below is a by-id fetch, keeping the sequential Once chain aligned. */
  function navFetch() {
    return vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1', name: 'First', genres: [] })))
      .mockResolvedValueOnce(byId(media({ id: 'm2', name: 'Second', genres: [] })))
      .mockResolvedValue(jsonResponse({ items: [], total: 0 }));
  }

  it('load() closes match + poster modals on an A→B id change and re-pins matchTarget to B', async () => {
    const fetchMock = navFetch();
    const { w, router } = await mountAdminBoth('m1', fetchMock);
    await flushPromises();

    // Open BOTH modals on A.
    w.findComponent(MediaDetail).vm.$emit('match', media({ id: 'm1' }));
    w.findComponent(MediaDetail).vm.$emit('choose-poster', media({ id: 'm1' }));
    await flushPromises();
    expect(w.find('.match-modal-stub').attributes('data-open')).toBe('true');
    expect(w.find('.poster-picker-stub').attributes('data-open')).toBe('true');

    // A→B: the component is reused, load() re-runs — no modal may ride over.
    await router.push('/app/media/m2');
    await flushPromises();
    const match = () => w.find('.match-modal-stub');
    expect(match().attributes('data-open')).toBe('false');
    expect(w.find('.poster-picker-stub').attributes('data-open')).toBe('false');
    // matchTarget was nulled by load() and re-pinned to the item that LOADED (B).
    expect(match().attributes('data-item-id')).toBe('m2');

    // Back-navigation to A: still no modal over the page.
    router.back();
    await flushPromises();
    await flushPromises();
    expect(match().attributes('data-open')).toBe('false');
    expect(w.find('.poster-picker-stub').attributes('data-open')).toBe('false');
    w.unmount();
  });

  it('a match applied after an A→B navigation caches the payload under updated.id, never under B', async () => {
    const fetchMock = navFetch();
    const { w, router } = await mountAdminBoth('m1', fetchMock);
    await flushPromises();
    await router.push('/app/media/m2');
    await flushPromises();
    // B's own entry is in the cache from its load.
    expect(getMediaItemCacheEntry('m2')?.item.id).toBe('m2');

    // A's modal response lands late: payload carries A's id while the route is B.
    w.findComponent({ name: 'MetadataMatchModal' }).vm.$emit(
      'applied',
      media({ id: 'm1', name: 'First REMASTERED' }),
    );
    await flushPromises();

    // The edit is written under A's key…
    expect(getMediaItemCacheEntry('m1')?.item.name).toBe('First REMASTERED');
    // …and B's entry is NOT overwritten with A's payload.
    expect(getMediaItemCacheEntry('m2')?.item.id).toBe('m2');
    expect(getMediaItemCacheEntry('m2')?.item.name).toBe('Second');
    w.unmount();
  });

  it('a poster applied after an A→B navigation caches the payload under updated.id, never under B', async () => {
    const fetchMock = navFetch();
    const { w, router } = await mountAdminBoth('m1', fetchMock);
    await flushPromises();
    await router.push('/app/media/m2');
    await flushPromises();

    w.findComponent({ name: 'PosterPicker' }).vm.$emit(
      'applied',
      media({ id: 'm1', poster_url: '/posters/a-selected.jpg' }),
    );
    await flushPromises();

    expect(getMediaItemCacheEntry('m1')?.item.poster_url).toBe('/posters/a-selected.jpg');
    expect(getMediaItemCacheEntry('m2')?.item.id).toBe('m2');
    expect(getMediaItemCacheEntry('m2')?.item.poster_url).toBeNull();
    w.unmount();
  });
});

// --- S-pages-012 / ui-pages-013: leaving mid-DELETE must not navigate --------
// confirmRemove's stale() oracle used to compare ONLY its own controller
// against `removeController`, and unmount never touched that controller — so a
// remove that resolved after the user had navigated away toasted and ran
// backOrHome(), yanking them off the page they actually landed on.
describe('MediaDetailPage — unmount mid-remove (S-pages-012)', () => {
  it('a remove that lands after unmount toasts nothing and never calls router.back()/replace()', async () => {
    let resolveDelete!: (r: Response) => void;
    const deletePending = new Promise<Response>((res) => {
      resolveDelete = res;
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(byId(media({ id: 'm1' })))
      .mockResolvedValueOnce(jsonResponse({ items: [], total: 0 }))
      .mockReturnValue(deletePending);
    const { w, router } = await mountAt('m1', fetchMock);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    const toasts = useToastStore();

    // Arm the shared ConfirmDialog (R13-05) and press Remove.
    w.findComponent(MediaDetail).vm.$emit('remove', media({ id: 'm1' }));
    await flushPromises();
    w.findComponent({ name: 'ConfirmDialog' }).vm.$emit('confirm');
    await flushPromises();
    // by-id + similar + the DELETE itself, still outstanding.
    expect(fetchMock).toHaveBeenCalledTimes(3);

    w.unmount(); // leave the page mid-DELETE…
    resolveDelete(jsonResponse({ id: 'm1' })); // …then let it succeed.
    await flushPromises();

    expect(back).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    expect(toasts.toasts.filter((x) => x.tone === 'success')).toHaveLength(0);
  });
});
