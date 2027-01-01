/**
 * PlaylistDetailPage (R13-01) — one playlist over GET /api/v1/collections/{id}.
 *
 * Pins the raw-row truth: the envelope's items are unshaped DB rows, so the
 * page paints {id,name,type} tiles immediately and ENRICHES each through
 * GET /api/v1/media/{id} (bounded); a failed enrichment keeps the raw tile so
 * the remove affordance stays reachable. Also pins remove-item and the
 * delete-playlist confirm (R13-10 cleanup path on the member surface), and the
 * Option-A MANAGEABILITY law: visibility ≠ modifiability — foreign-owned and
 * legacy NULL-owner rows render read-only for members (the write endpoints
 * 404 for them server-side), while admins manage every row.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { setActivePinia, createPinia } from 'pinia';
import PlaylistDetailPage from './PlaylistDetailPage.vue';
import type { ApiClient } from '../api/client';
import { ApiError, NetworkError } from '../api/errors';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useProfileStore } from '../stores/useProfileStore';
import { clearMediaItemCache, getMediaItemCacheEntry } from '../composables/useMediaItemCache';
import type { MediaItem } from '../types/media-item';

function shaped(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune',
    type: 'movie',
    poster_url: null,
    genres: [],
    year: 2021,
    rating: null,
    runtime: 155,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    library_id: 'lib-1',
    ...over,
  };
}

const detail = {
  collection: {
    id: 'pl1',
    name: 'Faves',
    library_id: 'lib-1',
    smart_playlist_id: null,
    created_at: '2026-10-01 10:00:00',
    updated_at: '2026-10-02 10:00:00',
    created_by: 'u1',
  },
  items: [
    { id: 'm1', name: 'Dune', type: 'movie' },
    { id: 'm2', name: 'Arrival', type: 'movie' },
  ],
  total: 2,
};

function fakeClient(
  opts: {
    detailError?: Error;
    detailFetchFails?: boolean;
    createdBy?: string | null;
    /** S-ui-pages-08: how the parentId children fetch (a Play resolve) behaves. */
    children?: { reject?: Error; empty?: boolean };
  } = {},
) {
  const collection =
    'createdBy' in opts
      ? { ...detail.collection, created_by: opts.createdBy }
      : detail.collection;
  return {
    getPlaylist: vi.fn().mockImplementation(() =>
      opts.detailError
        ? Promise.reject(opts.detailError)
        : Promise.resolve({ ...detail, collection }),
    ),
    get: vi.fn().mockImplementation((url: string) => {
      if (opts.detailFetchFails) return Promise.reject(new Error('media down'));
      if (url.includes('parentId=')) {
        if (opts.children?.reject) return Promise.reject(opts.children.reject);
        if (opts.children?.empty) return Promise.resolve({ items: [], total: 0 });
      }
      const id = url.split('/').pop() ?? '';
      return Promise.resolve({ item: shaped({ id, name: id === 'm2' ? 'Arrival' : 'Dune' }) });
    }),
    removeFromPlaylist: vi.fn().mockResolvedValue({ message: 'Item removed from collection' }),
    deletePlaylist: vi.fn().mockResolvedValue({ message: 'ok' }),
    addToPlaylist: vi.fn().mockResolvedValue({ message: 'ok' }),
  } as unknown as ApiClient;
}

const stub = { template: '<div />' };
function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app/playlists', name: 'playlists', component: stub },
      { path: '/app/playlists/:id', name: 'playlist', component: stub },
      { path: '/app/media/:id', name: 'media', component: stub },
      { path: '/app/player/:id', name: 'player', component: stub },
    ],
  });
}

const MediaCardStub = {
  name: 'MediaCard',
  props: ['item'],
  template: '<div class="media-card-stub">{{ item.name }}</div>',
};

async function mountPage(client: ApiClient, router: Router): Promise<VueWrapper> {
  await router.push('/app/playlists/pl1');
  await router.isReady();
  return mount(PlaylistDetailPage, {
    props: { client },
    attachTo: document.body,
    global: {
      plugins: [router],
      provide: { apiBase: '', mediaApiBase: '' },
      stubs: { MediaCard: MediaCardStub },
    },
  });
}

/** Seed the auth session BEFORE mount — the page reads `auth.user?.id` and
 *  `auth.isAdmin` through useAuthStore (pinia must already be active). */
function signIn(user: { id: string; is_admin?: boolean }): void {
  useAuthStore().user = user;
}

describe('PlaylistDetailPage', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    clearMediaItemCache();
    // Default session is the fixture's OWNER (created_by 'u1'): the delete and
    // remove affordances pin the manageable path. The manageability law tests
    // below re-sign-in per case.
    signIn({ id: 'u1' });
  });

  it('paints raw rows instantly, then enriches each through GET /api/v1/media/:id', async () => {
    const client = fakeClient();
    const w = await mountPage(client, makeRouter());
    // While the collection request is in flight the page shows the spinner,
    // not a false-empty grid.
    expect(w.findAll('.media-card-stub').length).toBe(0);
    await flushPromises();

    expect(w.findAll('.media-card-stub').length).toBe(2);
    expect(client.get).toHaveBeenCalledTimes(2);
    expect(String((client.get as ReturnType<typeof vi.fn>).mock.calls[0][0])).toContain(
      '/api/v1/media/',
    );
    // Enriched item carries the shaped year (raw row does not) — tile re-rendered.
    expect(w.text()).toContain('Dune');
    expect(w.text()).toContain('Arrival');
  });

  it('a failed detail fetch keeps the raw tile (remove affordance stays reachable)', async () => {
    const client = fakeClient({ detailFetchFails: true });
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    expect(w.findAll('.media-card-stub').length).toBe(2);
    expect(w.findAll('.playlist-detail__remove').length).toBe(2);
  });

  it('remove → DELETE items route, tile drops out, success toast', async () => {
    const client = fakeClient();
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    await w.findAll('.playlist-detail__remove')[0].trigger('click');
    await flushPromises();

    expect(client.removeFromPlaylist).toHaveBeenCalledWith('pl1', 'm1');
    expect(w.findAll('.media-card-stub').length).toBe(1);
  });

  it('remove toast carries Undo that re-adds via addToPlaylist and restores the tile in place (UI-56)', async () => {
    const client = fakeClient();
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    const toasts = useToastStore();

    await w.findAll('.playlist-detail__remove')[0].trigger('click');
    await flushPromises();
    expect(w.findAll('.media-card-stub').length).toBe(1);
    const toast = toasts.toasts.find((x) => x.tone === 'success' && x.action !== undefined);
    expect(toast?.action?.label).toBe('Undo');

    toast?.action?.onClick();
    await flushPromises();
    expect(client.addToPlaylist).toHaveBeenCalledWith('pl1', 'm1');
    expect(w.findAll('.media-card-stub').length).toBe(2);
    expect(w.findAllComponents(MediaCardStub)[0].props('item').id).toBe('m1');
  });

  it('delete playlist → confirm modal names the playlist; confirm hits DELETE and routes back to the list', async () => {
    const client = fakeClient();
    const router = makeRouter();
    const w = await mountPage(client, router);
    await flushPromises();

    await w.findAll('button').find((b) => b.text() === 'Delete playlist')!.trigger('click');
    await flushPromises();
    // Modal teleports to body; the confirm names the target.
    expect(document.body.textContent).toContain('Delete playlist');
    expect(document.body.textContent).toContain('Faves');

    const confirm = Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Delete',
    );
    (confirm as HTMLButtonElement).click();
    await flushPromises();

    expect(client.deletePlaylist).toHaveBeenCalledWith('pl1');
    expect(router.currentRoute.value.name).toBe('playlists');
    expect(w.findAll('.media-card-stub').length).toBe(2); // no optimistic list purge
  });

  it('load failure surfaces the reason instead of an empty playlist', async () => {
    const client = fakeClient({ detailError: new Error('playlist vanished') });
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load this playlist');
    expect(w.text()).toContain('playlist vanished');
  });

  // ── Option-A manageability law (visibility ≠ modifiability) ────────────────
  // Server CollectionController gates update/delete/item-add/item-remove on
  // {created_by = actor} ∪ admin; NULL-owner rows are admin-manage-only. These
  // mount real pages and assert the AFFORDANCES track that law — an ungated
  // Delete/Remove on a row the server would 404 is a guaranteed dead-end click.

  it('NULL-owner (legacy shared) row: member sees no delete, no per-item remove', async () => {
    signIn({ id: 'u1' });
    const client = fakeClient({ createdBy: null });
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    expect(w.text()).toContain('Faves'); // readable — the row still renders
    expect(w.findAll('.playlist-detail__remove').length).toBe(0);
    const deletePlaylistBtn = w.findAll('button').find((b) => b.text() === 'Delete playlist');
    expect(deletePlaylistBtn).toBeUndefined();
    expect(w.text()).toContain('Shared playlist');
  });

  it('foreign-owned row: member sees no delete and no per-item remove', async () => {
    signIn({ id: 'someone-else' });
    const client = fakeClient({ createdBy: 'u1' });
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    expect(w.text()).toContain('Faves');
    expect(w.findAll('.playlist-detail__remove').length).toBe(0);
    const deletePlaylistBtn = w.findAll('button').find((b) => b.text() === 'Delete playlist');
    expect(deletePlaylistBtn).toBeUndefined();
  });

  it('foreign-owned row: ADMIN sees delete + per-item remove and can use them', async () => {
    signIn({ id: 'admin-1', is_admin: true });
    const client = fakeClient({ createdBy: 'u1' });
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    expect(w.findAll('.playlist-detail__remove').length).toBe(2);
    await w.findAll('.playlist-detail__remove')[0].trigger('click');
    await flushPromises();
    expect(client.removeFromPlaylist).toHaveBeenCalledWith('pl1', 'm1');

    const deletePlaylistBtn = w.findAll('button').find((b) => b.text() === 'Delete playlist');
    expect(deletePlaylistBtn).toBeDefined();
  });

  it('own row: owner sees delete + per-item remove (regression pin)', async () => {
    signIn({ id: 'u1' });
    const client = fakeClient({ createdBy: 'u1' });
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    expect(w.findAll('.playlist-detail__remove').length).toBe(2);
    const deletePlaylistBtn = w.findAll('button').find((b) => b.text() === 'Delete playlist');
    expect(deletePlaylistBtn).toBeDefined();
  });

  // CU-090 (ui__enduser #2): the grid rendered a BARE <MediaCard :item> — its
  // Play/info/watchlist/watched affordances emitted into the void. These pins
  // prove the page now answers the member protocol. RED AT PARENT: the stub
  // card's $emit reached no listener; the route never changed.
  it('card Play navigates to the player (movies resolve to themselves)', async () => {
    const client = fakeClient();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(client, router);
    await flushPromises();

    w.findAllComponents(MediaCardStub)[0].vm.$emit('play', shaped({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm1' } });
  });

  it('card Info navigates to the media detail route', async () => {
    const client = fakeClient();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(client, router);
    await flushPromises();

    w.findAllComponents(MediaCardStub)[0].vm.$emit('info', shaped({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'media', params: { id: 'm1' } });
  });

  it('card watchlist re-emit toasts the persisted state without a second toggle', async () => {
    const client = fakeClient();
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    const userItemData = useUserItemDataStore();
    const toasts = useToastStore();
    // The card already flipped the store (favorite ON) before re-emitting.
    userItemData.hydrate(shaped({ id: 'm1', user_data: { favorite: true, rating: null } }));

    w.findAllComponents(MediaCardStub)[0].vm.$emit('watchlist', shaped({ id: 'm1', name: 'Dune' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'success' && t.message.includes('Dune') && /my list/i.test(t.message),
      ),
    ).toBe(true);
    expect(userItemData.isFavorite('m1')).toBe(true); // no double-flip
  });

  it('card mark-watched re-emit reports the resulting watched state', async () => {
    const client = fakeClient();
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    const userItemData = useUserItemDataStore();
    const toasts = useToastStore();
    userItemData.hydrate(
      shaped({ id: 'm1', user_data: { favorite: false, watched: true, rating: null } }),
    );

    w.findAllComponents(MediaCardStub)[0]
      .vm.$emit('mark-watched', shaped({ id: 'm1', name: 'Dune' }));
    expect(
      toasts.toasts.some((t) => t.tone === 'success' && t.message === 'Marked “Dune” as watched.'),
    ).toBe(true);
  });

  // CU-091 (ui__enduser #6): a playlist you assembled for a viewing sequence
  // could not be STARTED from its own page. The header Play begins the list at
  // its first title through the same resolve path as a card Play.
  it('header Play opens the player at the first item (CU-091)', async () => {
    const client = fakeClient();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(client, router);
    await flushPromises();

    const play = w.findAll('button').find((b) => b.text() === 'Play');
    expect(play).toBeDefined();
    await play!.trigger('click');
    await flushPromises();

    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm1' } });
  });

  it('read-only shared playlist still offers header Play — manageability gates writes, not watching (CU-091)', async () => {
    signIn({ id: 'someone-else' });
    const client = fakeClient({ createdBy: 'u1' });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(client, router);
    await flushPromises();

    // The write affordance is gone for members…
    expect(w.findAll('button').find((b) => b.text() === 'Delete playlist')).toBeUndefined();
    // …but the list is still WATCHABLE — hiding Play here would gate reading
    // behavior through a manageability control.
    const play = w.findAll('button').find((b) => b.text() === 'Play');
    expect(play).toBeDefined();
    await play!.trigger('click');
    await flushPromises();

    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm1' } });
  });

  // Banked w11L9 minor: BrowsePage pins the supersede law, but the SAME
  // playController/stale machinery lives on each page — a per-page clone so a
  // regression on THIS page reddens a test on THIS page.
  it('a rapid second Play supersedes the first (stale series resolve is discarded)', async () => {
    let release!: (eps: MediaItem[]) => void;
    const gate = new Promise<MediaItem[]>((res) => {
      release = res;
    });
    const client = fakeClient();
    const get = client.get as unknown as ReturnType<typeof vi.fn>;
    get.mockImplementation((url: string) => {
      // The series child-fetch hangs until the test releases it; a QUERY key,
      // not a path suffix — the enrichment URL has no query.
      if (String(url).includes('parentId=')) {
        return gate.then((eps) => ({ items: eps, total: eps.length }));
      }
      const id = String(url).split('/').pop() ?? '';
      return Promise.resolve({ item: shaped({ id, name: id === 'm2' ? 'Arrival' : 'Dune' }) });
    });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(client, router);
    await flushPromises();

    const card = w.findAllComponents(MediaCardStub)[0].vm;
    card.$emit('play', shaped({ id: 's1', name: 'Slow Series', type: 'series' }));
    await Promise.resolve();
    card.$emit('play', shaped({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm1' } });

    release([shaped({ id: 'e1', name: 'Pilot', type: 'episode', season_number: 1, episode_number: 1 })]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'e1' } });
  });

  // ── S-ui-pages-32 (phlix-ui-pages-014): typed tiles, no unsafe cast ────────
  // The page used to hand the grid `detail.items.map(...)` through a double
  // assertion to MediaItem[]. These pins hold the replacement contract: state
  // is a structural PlaylistTile, and MediaCard's full-prop requirement is
  // met at the render boundary with the wire's own absence markers — never
  // fabricated data. (M1/M2 discrimination partners, see the lane report.)

  it('cards receive genuine fields only — raw tiles carry absence markers, enriched tiles their truth', async () => {
    const client = fakeClient({ detailFetchFails: true });
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    const rawCard = w.findAllComponents(MediaCardStub)[0].props('item');
    // The required three are the wire's own values…
    expect(rawCard.id).toBe('m1');
    expect(rawCard.name).toBe('Dune');
    expect(rawCard.type).toBe('movie');
    // …and every absent enrichment field is the wire's absence marker, not
    // `undefined` smuggled past a cast (the pre-fix raw passthrough).
    expect(rawCard.poster_url).toBe(null);
    expect(rawCard.year).toBe(null);
    expect(rawCard.rating).toBe(null);
    expect(rawCard.runtime).toBe(null);
    expect(rawCard.overview).toBe(null);
    expect(rawCard.director).toBe(null);
    expect(rawCard.created_at).toBe(null);
    expect(rawCard.updated_at).toBe(null);
    expect(rawCard.genres).toEqual([]);
    expect(rawCard.actors).toEqual([]);

    // Enrichment survives the adapter: the tile spreads AFTER the defaults,
    // so a completed row shows its true detail values through the seam.
    const ok = fakeClient();
    const w2 = await mountPage(ok, makeRouter());
    await flushPromises();
    const done = w2.findAllComponents(MediaCardStub)[0].props('item');
    expect(done.year).toBe(2021);
    expect(done.runtime).toBe(155);
    expect(done.library_id).toBe('lib-1');
  });

  it('header Play on an INCOMPLETE tile plays by id — resolves without fetch, no nothingToPlay degrade', async () => {
    const client = fakeClient({ detailFetchFails: true });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(client, router);
    await flushPromises();
    // Both enrichment fetches failed: the tiles are raw {id, name, type}.
    expect(client.get).toHaveBeenCalledTimes(2);

    const play = w.findAll('button').find((b) => b.text() === 'Play');
    expect(play).toBeDefined();
    await play!.trigger('click');
    await flushPromises();

    // The honest behavior the finding sanctions for incomplete tiles: a movie
    // tile resolves to itself from id/type alone (resolvePlayable performs NO
    // client call for non-container types — useResolvePlayable.ts:137-143),
    // and the player route opened by that id refetches its own truth. The
    // tile must NOT degrade to the nothingToPlay toast.
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'm1' } });
    const toasts = useToastStore();
    expect(
      toasts.toasts.some(
        (x) => x.tone === 'info' && /nothing to play/i.test(String(x.message)),
      ),
    ).toBe(false);
  });

  it('tile mapping preserves genuine enum members and collapses out-of-contract types like the boundary parser', async () => {
    const client = fakeClient({ detailFetchFails: true });
    vi.mocked(client.getPlaylist).mockResolvedValue({
      ...detail,
      items: [
        { id: 'a1', name: 'Audiobook', type: 'audiobook' },
        { id: 's1', name: 'Show', type: 'series' },
        { id: 'x1', name: 'Drift', type: 'holodeck' },
      ],
      total: 3,
    });
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    const tiles = w.findAllComponents(MediaCardStub).map((c) => c.props('item'));
    expect(tiles.map((tile) => tile.id)).toEqual(['a1', 's1', 'x1']);
    // Real union members survive the string→MediaType narrowing untouched…
    expect(tiles[0].type).toBe('audiobook');
    expect(tiles[1].type).toBe('series');
    // …and a type string outside the pinned union (server enum drift ahead
    // of contracts) collapses to 'movie' — the documented precedent of
    // parsePlaylistMediaRow (api/client.ts), which coerces a non-string type
    // the same way, not a policy this page invents.
    expect(tiles[2].type).toBe('movie');
  });
});

// --- S-ui-pages-11 / phlix-ui-pages-002: third-consumer invalidation -----------
// PlaylistDetailPage enriches its raw rows through the SAME shared map
// (`PlaylistDetailPage.vue` load(): fresh cache hit skips `client.get`). The
// module-level epoch binding must therefore drop row enrichments on a profile
// switch exactly as it does detail payloads — the page itself changed nothing.

describe('PlaylistDetailPage — profile-scope cache invalidation (pages-002) [S-ui-pages-11]', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    clearMediaItemCache();
    signIn({ id: 'u1' });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('(a3) playlist row enrichments are NOT reused across a profile switch', async () => {
    localStorage.setItem('access_token', 'AT');
    localStorage.setItem('refresh_token', 'RT');
    const profilesFetch = vi.fn(async (rawUrl: unknown): Promise<Response> => {
      const s = String(rawUrl);
      if (s.endsWith('/api/v1/profiles/p2/switch')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'application/json' },
          json: async () => ({
            access_token: 'AT2',
            refresh_token: 'RT2',
            profile_id: 'p2',
            token_type: 'Bearer',
            expires_in: 3600,
            user: { id: 'u1', is_admin: false },
          }),
        } as unknown as Response;
      }
      if (s.endsWith('/api/v1/profiles')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'application/json' },
          json: async () => ({
            profiles: [
              { id: 'p1', name: 'Alice', is_active: true },
              { id: 'p2', name: 'Kids', is_active: false },
            ],
          }),
        } as unknown as Response;
      }
      throw new Error(`profilesFetch: unstubbed URL ${s}`);
    });
    vi.stubGlobal('fetch', profilesFetch);

    const profiles = useProfileStore();
    await profiles.load();
    await nextTick();

    const client1 = fakeClient();
    const w = await mountPage(client1, makeRouter());
    await flushPromises();
    expect(client1.get).toHaveBeenCalledTimes(2); // m1 + m2 enriched under p1, cached
    w.unmount();

    await profiles.switchTo('p2');
    await nextTick();

    const client2 = fakeClient();
    const w2 = await mountPage(client2, makeRouter());
    await flushPromises();
    // Convicted at the parent: p1's entries were still TTL-fresh, so the new
    // profile's mount answered BOTH rows from the stale-profile cache — zero
    // `get` calls (and the OLD profile's user_data silently painted the tiles).
    expect(client2.get).toHaveBeenCalledTimes(2);
    expect(client2.getPlaylist).toHaveBeenCalledTimes(1);
    expect(w2.findAllComponents(MediaCardStub).length).toBe(2);
    w2.unmount();
  });
});

// --- S-ui-pages-12 / phlix-ui-pages-040: subscribe to the profile epoch ---------
// Playlists are per-actor (server Option A), and the page used to re-read only
// on remount or playlistId change. The epoch watcher now reloads ONE mounted
// page on a real switch; the load generation makes every write of a superseded
// load — tiles AND bounded enrichments — inert.

describe('PlaylistDetailPage — profile-switch reload [S-ui-pages-12]', () => {
  beforeEach(() => {
    // Prior suites persist phlix.active_profile ids to localStorage; the store
    // boot-adoption (null → id, no epoch bump) would otherwise mount these
    // tests on a leaked 'p2' scope and turn the first write into a real switch.
    localStorage.clear();
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    // The enrichment cache is module-level — a previous test's rows would make
    // these mounts resolve enrichments from cache and starve the wire counts.
    clearMediaItemCache();
    useAuthStore().user = { id: 'u1' };
  });

  it('a mounted page re-reads the collection and re-enriches under the new profile', async () => {
    const p2detail = {
      collection: { ...detail.collection, name: 'Second Faves' },
      items: [
        { id: 'm3', name: 'Third', type: 'movie' },
        { id: 'm4', name: 'Fourth', type: 'movie' },
      ],
      total: 2,
    };
    let detailCall = 0;
    const client = {
      ...fakeClient(),
      getPlaylist: vi.fn().mockImplementation(() => {
        detailCall += 1;
        return Promise.resolve(detailCall === 1 ? detail : p2detail);
      }),
      get: vi.fn().mockImplementation((url: string) => {
        const id = String(url).split('/').pop() ?? '';
        return Promise.resolve({ item: shaped({ id, name: `ENRICH ${id}` }) });
      }),
    } as unknown as ApiClient;
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    expect(w.text()).toContain('Faves');
    expect(client.getPlaylist).toHaveBeenCalledTimes(1);
    // m1 + m2 enriched under the first profile (and written to the cache).
    expect(client.get).toHaveBeenCalledTimes(2);

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1'; // boot adoption — no epoch bump (store law)
    await nextTick();
    expect(client.getPlaylist).toHaveBeenCalledTimes(1);
    profiles.activeProfileId = 'p2'; // real switch — bumps the epoch
    await flushPromises();

    // The page re-read the collection itself (new-profile rows), and because
    // the S-ui-pages-11 module watcher cleared the enrichment cache on the
    // same bump, both new rows re-enriched from the wire.
    expect(client.getPlaylist).toHaveBeenCalledTimes(2);
    expect(client.get).toHaveBeenCalledTimes(4);
    expect(w.text()).toContain('Second Faves');
    expect(w.text()).toContain('ENRICH m3');
    expect(w.text()).not.toContain('ENRICH m1');
    expect(w.text()).not.toContain('Arrival');
  });

  it('a late old-profile enrichment cannot paint the new profile rows', async () => {
    let releaseStale: (res: { item: MediaItem }) => void = () => {};
    let getCall = 0;
    const client = {
      ...fakeClient(),
      get: vi.fn().mockImplementation((url: string) => {
        getCall += 1;
        const id = String(url).split('/').pop() ?? '';
        if (getCall === 1) {
          // Hold the first load's m1 enrichment across the profile switch.
          return new Promise<{ item: MediaItem }>((resolve) => {
            releaseStale = resolve;
          });
        }
        return Promise.resolve({ item: shaped({ id, name: `NEW ${id}` }) });
      }),
    } as unknown as ApiClient;
    const w = await mountPage(client, makeRouter());
    await flushPromises(); // getCall 1 parked, getCall 2 (m2) landed

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();

    // The switch reloaded (same rows) and re-enriched m1/m2 under the new load.
    expect(client.getPlaylist).toHaveBeenCalledTimes(2);
    expect(getCall).toBe(4);
    expect(w.text()).toContain('NEW m1');

    // The abandoned first-load response for m1 lands late — the generation
    // guard drops its write and keeps it out of the cache.
    releaseStale({ item: shaped({ id: 'm1', name: 'STALE M1' }) });
    await flushPromises();
    expect(w.text()).not.toContain('STALE M1');
    expect(w.text()).toContain('NEW m1');
  });
});

/**
 * S-ui-once-18 — bulk selection on the playlist grid. The fake client's
 * `detail` fixture seeds two tiles (m1, m2) owned by the signed-in user, so
 * the bar offers BOTH mark-watched and remove-from-playlist; the read-only
 * case flips the collection owner and re-checks the action set. English
 * literals below mirror the bulk catalog copy (same precedent as the
 * hardcoded 'Undo' label above).
 */
describe('PlaylistDetailPage bulk selection (S-ui-once-18)', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        document.body.innerHTML = '';
        clearMediaItemCache();
        signIn({ id: 'u1' });
    });

    afterEach(() => {
        document.body.innerHTML = '';
        vi.unstubAllGlobals();
    });

    function btnBar(w: VueWrapper, label: string) {
        return w.findAll('button').find((b) => b.text() === label);
    }

    function toastHas(fragment: string) {
        return useToastStore().toasts.some((x) => x.message.includes(fragment));
    }

    /** Enter selection mode and pick BOTH tiles (second via shift range). */
    async function selectBoth(w: VueWrapper) {
        const toggle = btnBar(w, 'Select');
        expect(toggle).toBeDefined();
        await toggle!.trigger('click');
        const cbs = w.findAll('.playlist-detail__select');
        expect(cbs).toHaveLength(2);
        await cbs[0]!.trigger('click');
        await cbs[1]!.trigger('click', { shiftKey: true });
    }

    it('the Select toggle reveals checkboxes and the bar counts them', async () => {
        const w = await mountPage(fakeClient(), makeRouter());
        await flushPromises();
        await selectBoth(w);
        expect(w.find('.bulk-action-bar').text()).toContain('2 selected');
    });

    it('bulk remove fans DELETEs through the client seam, drops tiles, retires the bar', async () => {
        const client = fakeClient();
        const w = await mountPage(client, makeRouter());
        await flushPromises();
        await selectBoth(w);
        await btnBar(w, 'Remove from playlist')!.trigger('click');
        await flushPromises();
        expect(client.removeFromPlaylist).toHaveBeenCalledWith('pl1', 'm1');
        expect(client.removeFromPlaylist).toHaveBeenCalledWith('pl1', 'm2');
        expect(w.findAll('.media-card-stub')).toHaveLength(0);
        expect(toastHas('Removed 2 titles from the playlist.')).toBe(true);
        expect(w.find('.bulk-action-bar').exists()).toBe(false);
    });

    it('bulk mark-watched fans watched POSTs through the item-data store', async () => {
        const urls: string[] = [];
        vi.stubGlobal(
            'fetch',
            vi.fn((url: unknown) => {
                const u = String(url);
                urls.push(u);
                if (u.endsWith('/watched')) {
                    return Promise.resolve({
                        ok: true,
                        status: 200,
                        headers: { get: () => 'application/json' },
                        json: async () => ({ message: 'ok' }),
                    } as unknown as Response);
                }
                return Promise.reject(new Error('unexpected fetch: ' + u));
            })
        );
        const w = await mountPage(fakeClient(), makeRouter());
        await flushPromises();
        await selectBoth(w);
        await btnBar(w, 'Mark watched')!.trigger('click');
        await flushPromises();
        expect(urls.some((u) => u.includes('/api/v1/media/m1/watched'))).toBe(true);
        expect(urls.some((u) => u.includes('/api/v1/media/m2/watched'))).toBe(true);
        expect(toastHas('Marked 2 titles as watched.')).toBe(true);
    });

    it('read-only playlists keep mark-watched but hide bulk removal', async () => {
        const w = await mountPage(fakeClient({ createdBy: 'u9' }), makeRouter());
        await flushPromises();
        await selectBoth(w);
        expect(w.find('.bulk-action-bar').text()).toContain('2 selected');
        expect(btnBar(w, 'Mark watched')).toBeDefined();
        expect(btnBar(w, 'Remove from playlist')).toBeUndefined();
    });
});

describe('PlaylistDetailPage — id-change supersede [S-ui-pages-01]', () => {
  function detailFor(
    id: string,
    name: string,
    items: Array<{ id: string; name: string; type: string }>,
  ) {
    return {
      collection: {
        id,
        name,
        library_id: 'lib-1',
        smart_playlist_id: null,
        created_at: '2026-10-01 10:00:00',
        updated_at: '2026-10-02 10:00:00',
        created_by: 'u1',
      },
      items,
      total: items.length,
    };
  }

  beforeEach(() => {
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    clearMediaItemCache();
    signIn({ id: 'u1' });
  });

  it('discards a slower pl1 detail after pl2 takes over, and the stale fan-out never starts', async () => {
    let releasePl1: ((d: unknown) => void) | undefined;
    const client = {
      getPlaylist: vi.fn((id: string) => {
        if (id === 'pl2') {
          return Promise.resolve(detailFor('pl2', 'Second Faves', [
            { id: 'n1', name: 'Ninety', type: 'movie' },
            { id: 'n2', name: 'Nova', type: 'movie' },
          ]));
        }
        return new Promise((resolve) => {
          releasePl1 = resolve;
        });
      }),
      get: vi.fn((url: string) => {
        const id = String(url).split('/').pop() ?? '';
        return Promise.resolve({ item: shaped({ id, name: 'B ' + id }) });
      }),
      removeFromPlaylist: vi.fn().mockResolvedValue({}),
      deletePlaylist: vi.fn().mockResolvedValue({}),
      addToPlaylist: vi.fn().mockResolvedValue({}),
    } as unknown as ApiClient;

    const router = makeRouter();
    const w = await mountPage(client, router);
    await flushPromises();
    expect(w.text()).not.toContain('Second Faves');

    await router.push('/app/playlists/pl2');
    await flushPromises();
    expect(w.text()).toContain('Second Faves');
    expect(w.findAll('.media-card-stub').map((n) => n.text())).toEqual(['B n1', 'B n2']);

    // The parked pl1 response now lands — it must not touch title, tiles, or
    // spawn its enrichment fan-out (generation superseded at [S-ui-pages-01]).
    releasePl1?.(detailFor('pl1', 'First Faves', [
      { id: 'm1', name: 'Dune', type: 'movie' },
      { id: 'm2', name: 'Arrival', type: 'movie' },
    ]));
    await flushPromises();
    expect(w.text()).not.toContain('First Faves');
    expect(w.text()).not.toContain('Dune');
    expect(w.findAll('.media-card-stub').map((n) => n.text())).toEqual(['B n1', 'B n2']);
    expect(client.get).toHaveBeenCalledTimes(2); // only pl2's rows were enriched
    w.unmount();
  });

  it('rejects a late enrichment response for an id shared with the newer playlist', async () => {
    let switched = false;
    let releaseStaleM1: ((r: { item: MediaItem }) => void) | undefined;
    const rows = [
      { id: 'm1', name: 'Dune', type: 'movie' },
      { id: 'm2', name: 'Arrival', type: 'movie' },
    ];
    const client = {
      getPlaylist: vi.fn((id: string) =>
        Promise.resolve(detailFor(id, id === 'pl2' ? 'Second Faves' : 'Faves', rows)),
      ),
      get: vi.fn((url: string) => {
        const id = String(url).split('/').pop() ?? '';
        if (id === 'm1' && !switched) {
          return new Promise((resolve) => {
            releaseStaleM1 = resolve;
          });
        }
        return Promise.resolve({ item: shaped({ id, name: 'B ' + id }) });
      }),
      removeFromPlaylist: vi.fn().mockResolvedValue({}),
      deletePlaylist: vi.fn().mockResolvedValue({}),
      addToPlaylist: vi.fn().mockResolvedValue({}),
    } as unknown as ApiClient;

    const router = makeRouter();
    const w = await mountPage(client, router);
    await flushPromises();
    expect(releaseStaleM1).toBeDefined(); // pl1's m1 enrichment is parked

    switched = true;
    await router.push('/app/playlists/pl2');
    await flushPromises();
    // pl2 re-fetches m1 (fresh 'B m1'); the stale pl1 answer is still parked.
    expect(w.findAll('.media-card-stub').map((n) => n.text())).toContain('B m1');

    releaseStaleM1?.({ item: shaped({ id: 'm1', name: 'STALE M1' }) });
    await flushPromises();
    const texts = w.findAll('.media-card-stub').map((n) => n.text());
    expect(texts).not.toContain('STALE M1');
    expect(texts).toContain('B m1');
    // The worker gate also keeps the stale payload out of the shared cache.
    expect(getMediaItemCacheEntry('m1')?.item.name).toBe('B m1');
    w.unmount();
  });
});

/**
 * S-ui-pages-08 / phlix-ui-pages-048 — the playlist tiles resolve through the
 * injected client: a THROWN Play resolve (server failure, offline) must no
 * longer wear the empty-resolve "nothing to play" info copy. Errors classify
 * through wireErrorLine into an error toast (unregistered ApiError body →
 * generic catalog line with raw server text dropped; NetworkError → friendly
 * offline copy); an empty children resolve keeps the info toast.
 */
describe('PlaylistDetailPage — play transport errors classify (S-ui-pages-08)', () => {
  beforeEach(() => {
    // Same activation contract as the main describe: fresh pinia per test and
    // the fixture owner's session (the page reads auth through stores).
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    clearMediaItemCache();
    useAuthStore().user = { id: 'u1' };
  });

  function seriesItem(id: string): MediaItem {
    return { id, name: `Series ${id}`, type: 'series', poster_url: null } as MediaItem;
  }

  async function playSeries(children: { reject?: Error; empty?: boolean }) {
    const client = fakeClient({ children });
    const router = makeRouter();
    const w = await mountPage(client, router);
    const push = vi.spyOn(router, 'push');
    await flushPromises();
    w.findComponent({ name: 'MediaCard' }).vm.$emit('play', seriesItem('sX'));
    await flushPromises();
    return { push, toasts: useToastStore() };
  }

  it('server failure toasts the generic error line, never raw text or "nothing to play"', async () => {
    const { push, toasts } = await playSeries({
      reject: new ApiError('SQLSTATE[HY000] base table exploded', 500, {
        error: 'SQLSTATE[HY000] base table exploded',
      }),
    });
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sX' } });
    const errs = toasts.toasts.filter((t) => t.tone === 'error');
    expect(errs).toHaveLength(1);
    expect(errs[0].message).toMatch(/something went wrong/i);
    expect(errs[0].message).not.toContain('SQLSTATE');
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('offline failure toasts the friendly network copy as an error', async () => {
    const { push, toasts } = await playSeries({ reject: new NetworkError() });
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sX' } });
    expect(toasts.toasts.some((t) => t.tone === 'error' && /offline/i.test(t.message))).toBe(true);
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('an empty children resolve still routes the info "nothing to play" copy', async () => {
    const { push, toasts } = await playSeries({ empty: true });
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sX' } });
    expect(toasts.toasts.some((t) => t.tone === 'info' && /nothing to play/i.test(t.message))).toBe(true);
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(false);
  });
});

describe('S-ui-pages-31 — windowed rendering + visible-range detail fan-out (phlix-ui-pages-008)', () => {
  // The reveal window is viewport-derived: computeWindow({scrollTop: 0,
  // viewportHeight: 768, rowHeight: 250, columns: 12, overscan: 2}) yields
  // ceil(768/250) + 1 = 5 visible rows and end row min(ceil(1000/12), 0 + 5 + 2)
  // = 7, so a 1,000-row playlist reveals 7 * 12 = 84 cards on mount — not 1,000.
  const REVEAL_AT_768 = 84;
  // Deeper scroll: scrollTop 5000 / row 250 puts first visible row at 20,
  // end row min(84, 20 + 5 + 2) = 27 → reveal 27 * 12 = 324.
  const REVEAL_AT_5000 = 324;

  function bigDetail(count: number) {
    return {
      collection: detail.collection,
      items: Array.from({ length: count }, (_, i) => ({
        id: `n${i}`,
        name: `Raw ${i}`,
        type: 'movie',
      })),
      total: count,
    };
  }

  function fakeBigClient(count: number, opts: { hold?: boolean } = {}) {
    const big = bigDetail(count);
    return {
      getPlaylist: vi.fn().mockResolvedValue(big),
      get: vi.fn().mockImplementation((url: string) => {
        const id = url.split('/').pop() ?? '';
        const payload = { item: shaped({ id, name: `Enriched ${id}` }) };
        // `hold` parks every detail answer forever, so the raw paint
        // (progressive hydration) is observable before any enrichment lands.
        return opts.hold ? new Promise(() => undefined) : Promise.resolve(payload);
      }),
      removeFromPlaylist: vi.fn().mockResolvedValue({}),
      deletePlaylist: vi.fn().mockResolvedValue({}),
      addToPlaylist: vi.fn().mockResolvedValue({}),
    } as unknown as ApiClient;
  }

  const mediaIds = (client: ApiClient): string[] =>
    (client.get as ReturnType<typeof vi.fn>).mock.calls
      .map((call) => String(call[0]))
      .filter((url) => url.includes('/api/v1/media/'))
      .map((url) => decodeURIComponent(url.split('/').pop() ?? ''));

  beforeEach(() => {
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    clearMediaItemCache();
    signIn({ id: 'u1' });
    window.innerHeight = 768;
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });

  afterEach(() => {
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });

  it('mounts a BOUNDED card set and fetches details only for the visible range (1,000 rows → 84)', async () => {
    const client = fakeBigClient(1000);
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    const cards = w.findAll('.media-card-stub');
    expect(cards.length).toBe(REVEAL_AT_768);
    const texts = cards.map((card) => card.text());
    expect(texts).toContain('Enriched n0');
    // The row just past the window is not mounted at all — its raw tile lives
    // in state only, so the 916 hidden rows cost no DOM and no GET.
    expect(texts).not.toContain('Raw 84');
    expect(texts).not.toContain('Enriched n84');

    const fetched = mediaIds(client);
    expect(fetched.length).toBe(REVEAL_AT_768);
    expect(new Set(fetched).size).toBe(REVEAL_AT_768);
    expect(fetched).toContain('n0');
    expect(fetched).toContain(`n${REVEAL_AT_768 - 1}`);
    expect(fetched).not.toContain(`n${REVEAL_AT_768}`);
    w.unmount();
  });

  it('paints raw tiles for the whole window while the detail fan-out is in flight (progressive hydration)', async () => {
    const client = fakeBigClient(1000, { hold: true });
    const w = await mountPage(client, makeRouter());
    await flushPromises();

    const texts = w.findAll('.media-card-stub').map((card) => card.text());
    expect(texts.length).toBe(REVEAL_AT_768);
    expect(texts).toContain('Raw 0');
    expect(texts).not.toContain('Enriched n0');
    w.unmount();
  });

  it('scroll grows the window: the new band is fetched once, rows above it are never re-fetched', async () => {
    const client = fakeBigClient(1000);
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    expect(w.findAll('.media-card-stub').length).toBe(REVEAL_AT_768);

    Object.defineProperty(window, 'scrollY', { value: 5000, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();

    const cards = w.findAll('.media-card-stub');
    expect(cards.length).toBe(REVEAL_AT_5000);
    expect(cards.length).toBeLessThan(1000);

    const fetched = mediaIds(client);
    // Claim-before-await watermark: one GET per revealed row, ever.
    expect(fetched.length).toBe(REVEAL_AT_5000);
    expect(new Set(fetched).size).toBe(REVEAL_AT_5000);
    expect(fetched).toContain('n84');
    expect(fetched).toContain(`n${REVEAL_AT_5000 - 1}`);
    expect(fetched).not.toContain(`n${REVEAL_AT_5000}`);
    expect(cards.map((card) => card.text())).toContain('Enriched n200');

    // Scrolling back up does not shrink the reveal (it is monotonic per load)
    // and above all does not re-fire the fan-out for rows already claimed.
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    expect(mediaIds(client).length).toBe(REVEAL_AT_5000);
    expect(w.findAll('.media-card-stub').length).toBe(REVEAL_AT_5000);
    w.unmount();
  });

  it('removing a row below the frontier keeps the window FULL and fetches exactly one replacement', async () => {
    const client = fakeBigClient(200);
    const w = await mountPage(client, makeRouter());
    await flushPromises();
    const firstCount = (client.get as ReturnType<typeof vi.fn>).mock.calls.length;
    expect(w.findAll('.media-card-stub').length).toBe(REVEAL_AT_768);

    // Remove the revealed row n5 → the 199-item list shifts up; the window
    // must refill with n84 (previously unclaimed) and nothing else.
    const removeButtons = w.findAll('.playlist-detail__remove');
    expect(removeButtons.length).toBe(REVEAL_AT_768);
    await removeButtons[5].trigger('click');
    await flushPromises();

    expect(w.findAll('.playlist-detail__remove').length).toBe(REVEAL_AT_768);
    const fetched = mediaIds(client);
    expect(fetched.length).toBe(firstCount + 1);
    expect(fetched[fetched.length - 1]).toBe('n84');
    w.unmount();
  });
});

// --- S-pages-012 / ui-pages-014: leaving mid-delete gates toast + replace ----
// confirmDeletePlaylist used to write straight to the GLOBAL toast store and
// router on resolution, with no generation gate: a delete that landed after
// the user had navigated away toasted a dead page and router.replace()-ed them
// off wherever they actually were. The fix captures gen=loadGen up front and
// gates every post-await write on it (unmount bumps loadGen).
describe('PlaylistDetailPage — unmount mid-delete (S-pages-012)', () => {
  // Top-level describe: the main suite's beforeEach does not reach it, so the
  // fresh-pinia / body-clear / owner-sign-in setup is restated here (same
  // convention as the windowing describe above).
  beforeEach(() => {
    setActivePinia(createPinia());
    document.body.innerHTML = '';
    clearMediaItemCache();
    signIn({ id: 'u1' });
  });

  it('a delete that lands after unmount toasts nothing and never calls router.replace()', async () => {
    let resolveDelete!: (v: { message?: string }) => void;
    const client = fakeClient();
    (client.deletePlaylist as ReturnType<typeof vi.fn>).mockImplementation(
      () => new Promise((res) => {
        resolveDelete = res;
      }),
    );
    const router = makeRouter();
    const w = await mountPage(client, router);
    await flushPromises();
    const replace = vi.spyOn(router, 'replace');
    const toasts = useToastStore();

    // Open the confirm modal and press Delete — the DELETE is now in flight.
    await w.findAll('button').find((b) => b.text() === 'Delete playlist')!.trigger('click');
    await flushPromises();
    const confirm = Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Delete',
    );
    (confirm as HTMLButtonElement).click();
    await flushPromises();
    expect(client.deletePlaylist).toHaveBeenCalledWith('pl1');

    w.unmount(); // leave the page mid-delete…
    resolveDelete({ message: 'ok' }); // …then let it succeed.
    await flushPromises();

    expect(replace).not.toHaveBeenCalled();
    expect(toasts.toasts.filter((x) => x.tone === 'success')).toHaveLength(0);
  });
});
