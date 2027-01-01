/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { beforeAll, describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import SearchPage from './SearchPage.vue';
import { focusable, focusableRegistry, setSpatialStampsEnabled } from '../directives/focusable';
import MediaGrid from '../components/MediaGrid.vue';
import MetadataMatchModal from '../components/MetadataMatchModal.vue';
import ItemDataInspector from '../components/ItemDataInspector.vue';
import PosterPicker from '../components/PosterPicker.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useProfileStore } from '../stores/useProfileStore';
import type { MediaItem, MediaType } from '../types/media-item';
import { isRoute, hasQuery } from '../test/route-match';
import { ERROR_MESSAGES, ERROR_TITLES, loadErrorCatalog } from '../i18n/errors';

// phlix-ui-shell-026: the localized expectation below reads the `de` error
// catalog through the loader seam — prime it before any test runs.
beforeAll(async () => {
  await Promise.all(['de'].map((tag) => loadErrorCatalog(tag)));
});
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { FR_MESSAGES } from '../i18n/locales/fr';

/**
 * The exact search route `SearchPage.vue:70` requests.
 *
 * S193: matched with {@link isRoute} — the pathname (query stripped) must END WITH
 * this — because `u.includes('/api/v1/media/search')` also matches
 * `/api/v1/media/search-MUTATED` (and `/api/v1/media/search/by-marker`), so the stub
 * answered routes it does not model and the endpoint assertion agreed. `endsWith`,
 * not `===`: the media base legitimately prefixes the path on the hub.
 */
const SEARCH_PATH = '/api/v1/media/search';

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune: Part Two',
    type: 'movie',
    poster_url: null,
    genres: ['Sci-Fi'],
    year: 2024,
    rating: null,
    runtime: 166,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    ...over,
  } as MediaItem;
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function stubFetch(opts: { items?: MediaItem[]; total?: number; error?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, SEARCH_PATH)) {
      if (opts.error) return Promise.reject(new Error('search boom'));
      const items = opts.items ?? [media()];
      return Promise.resolve(jsonResponse({ items, query: 'q', total: opts.total ?? items.length }));
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

const stub = { template: '<div />' };
function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app', name: 'browse', component: stub },
      { path: '/app/search', name: 'search', component: stub },
      { path: '/app/media/:id', name: 'media', component: stub },
      { path: '/app/player/:id', name: 'player', component: stub },
    ],
  });
}

async function mountAt(opts: {
  query?: Record<string, string>;
  router?: Router;
  config?: Record<string, unknown>;
} = {}): Promise<VueWrapper> {
  const router = opts.router ?? makeRouter();
  await router.push({ path: '/app/search', query: opts.query ?? {} });
  await router.isReady();
  return mount(SearchPage, {
    global: {
      plugins: [router],
      // S-ui-pages-24: global registration mirrors createPhlixApp (see
      // PhotoAlbumsPage.test.ts); flag-off ⇒ the directive stays inert.
      directives: { focusable },
      provide: { apiBase: '', ...(opts.config ? { phlixConfig: opts.config } : {}) },
    },
  });
}

/** A non-2xx JSON response — the exact shape `ApiClient.handleResponse` throws an `ApiError` from. */
function jsonError(status: number, body: unknown): Response {
  return {
    ok: false,
    status,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function stubFetchErrorBody(status: number, body: unknown) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, SEARCH_PATH)) return Promise.resolve(jsonError(status, body));
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  vi.stubGlobal('IntersectionObserver', undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('SearchPage — states', () => {
  it('shows the search prompt when there is no query', async () => {
    stubFetch();
    const w = await mountAt();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('Search your library');
    expect(w.findComponent(MediaGrid).exists()).toBe(false);
    w.unmount();
  });

  it('runs the search from the ?q= URL param on mount and renders the results grid', async () => {
    const fetchFn = stubFetch({ items: [media({ id: 'x', name: 'Arrival' })] });
    const w = await mountAt({ query: { q: 'arrival' } });
    await flushPromises();
    const calledUrl = String(fetchFn.mock.calls[0][0]);
    expect(isRoute(calledUrl, SEARCH_PATH)).toBe(true);
    expect(calledUrl).toContain('q=arrival');
    const grid = w.findComponent(MediaGrid);
    expect(grid.exists()).toBe(true);
    expect((grid.props('items') as MediaItem[]).length).toBe(1);
    w.unmount();
  });

  it('shows the no-results empty state when the query returns nothing', async () => {
    stubFetch({ items: [] });
    const w = await mountAt({ query: { q: 'zzzzz' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    // S-ui-pages-42 (phlix-ui-pages-052): the quote pair around the query is a
    // catalog contract, not a template detail — `search.noResultsTitle` carries
    // the typographic “ ” the page's toast family already uses (the old
    // hand-coded heading interpolated straight `&quot;` entities). Pin the exact
    // rendered string so a straight-quote regression reddens this render path,
    // not just the catalog data pin in handCodedRails.test.ts.
    expect(empty.props('title')).toBe('No results for “zzzzz”');
    w.unmount();
  });

  it('shows the error empty state when the search request fails', async () => {
    stubFetch({ error: true });
    const w = await mountAt({ query: { q: 'boom' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('Search failed');
    w.unmount();
  });
});

// ui__webux M5 — the wire says `total` matches; the page holds a capped
// slice. Before the cure the grid was bound to `items.length` and the list
// read like the complete answer: 25-of-400 rendered as "25 results".
describe('SearchPage — server total vs capped page (ui__webux M5)', () => {
  it('routes the server total through the cap notice, not the grid [S-ui-once-38 supersede]', async () => {
    // S-ui-once-38 replaced the flat grid with kind-grouped sections. Section
    // grids no longer take a `total` pre-size — each sizes to its own loaded
    // rows (the old max(loaded,total) padding drew phantom skeleton rows for
    // matches the capped page never loads). The total stays honest in the cap.
    stubFetch({ items: [media({ id: 'a' }), media({ id: 'b' })], total: 25 });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    expect(w.findComponent(MediaGrid).props('total')).toBeUndefined();
    expect(w.find('.search-cap-notice').text()).toBe('Showing 2 of 25 results');
    w.unmount();
  });

  it('says the cap out loud when the page holds only part of the matches', async () => {
    stubFetch({ items: [media({ id: 'a' }), media({ id: 'b' })], total: 25 });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    expect(w.find('.search-cap-notice').text()).toBe('Showing 2 of 25 results');
    w.unmount();
  });

  it('stays silent when the page already holds every match', async () => {
    stubFetch({ items: [media()], total: 1 });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    expect(w.find('.search-cap-notice').exists()).toBe(false);
    // S-ui-once-38: the grid is not pre-sized at all anymore.
    expect(w.findComponent(MediaGrid).props('total')).toBeUndefined();
    w.unmount();
  });

  it('degrades to null total when the wire carries no numeric total', async () => {
    // The endpoint TYPE promises `total`; a stale proxy could omit it. Nothing
    // may render NaN and the grid falls back to its loaded-count sizing.
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, SEARCH_PATH)) {
        return Promise.resolve(jsonResponse({ items: [media()], query: 'q' }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    // S-ui-once-38: with the cap line absent (no total), the section grids size
    // to their loaded rows — `total` is not bound to them at all.
    expect(w.find('.search-cap-notice').exists()).toBe(false);
    expect(w.findComponent(MediaGrid).props('total')).toBeUndefined();
    w.unmount();
  });
});

// S-ui-once-38 (finding phlix-ui-once-047) — the flat wall is gone: results
// group by media kind under sticky section headers in canonical contract
// order, whatever interleaving the capped page carries.
describe('SearchPage — grouped by kind [S-ui-once-38]', () => {
  function anyKind(type: string, over: Partial<MediaItem> = {}): MediaItem {
    return { ...media(over), type: type as MediaType };
  }

  const mixed = (): MediaItem[] => [
    anyKind('game', { id: 'g1', name: 'Odd Game' }),
    media({ id: 'e1', name: 'Ep One', type: 'episode' }),
    media({ id: 'm1', name: 'Dune', type: 'movie' }),
    media({ id: 't1', name: 'Track One', type: 'track' }),
    media({ id: 'm2', name: 'Arrival', type: 'movie' }),
    media({ id: 'a1', name: 'Album One', type: 'album' }),
    anyKind('game', { id: 'g2', name: 'Other Game' }),
    media({ id: 'p1', name: 'Photo One', type: 'photo' }),
    media({ id: 'e2', name: 'Ep Two', type: 'episode' }),
  ];

  it('renders one titled section per kind, in canonical order — not server order', async () => {
    stubFetch({ items: mixed() });
    const w = await mountAt({ query: { q: 'x' } });
    await flushPromises();
    expect(w.findAll('.search-section__title').map((h) => h.text())).toEqual([
      'Movies',
      'Episodes',
      'Tracks',
      'Albums',
      'Photos',
      'Other',
    ]);
    w.unmount();
  });

  it('partitions every item into its kind section and keeps server order inside it', async () => {
    stubFetch({ items: mixed() });
    const w = await mountAt({ query: { q: 'x' } });
    await flushPromises();
    const grids = w.findAllComponents(MediaGrid);
    expect(w.findAll('.search-section').length).toBe(grids.length);
    const bySection = grids.map((g) => (g.props('items') as MediaItem[]).map((i) => i.id));
    expect(bySection).toEqual([
      ['m1', 'm2'],
      ['e1', 'e2'],
      ['t1'],
      ['a1'],
      ['p1'],
      ['g1', 'g2'],
    ]);
    // No item is dropped or duplicated across sections.
    expect(bySection.flat().slice().sort()).toEqual(mixed().map((i) => i.id).sort());
    w.unmount();
  });

  it('a single-kind result page still reads as one titled section', async () => {
    stubFetch({ items: [media({ id: 'm1' }), media({ id: 'm2', name: 'Arrival' })] });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    expect(w.findAll('.search-section__title').map((h) => h.text())).toEqual(['Movies']);
    expect(w.findAllComponents(MediaGrid).length).toBe(1);
    w.unmount();
  });

  it('section headings come from the host message catalog (fr override)', async () => {
    stubFetch({ items: mixed() });
    const w = await mountAt({ query: { q: 'x' }, config: { messages: FR_MESSAGES } });
    await flushPromises();
    expect(w.findAll('.search-section__title').map((h) => h.text())).toEqual([
      FR_MESSAGES.search.kindMovie,
      FR_MESSAGES.search.kindEpisode,
      FR_MESSAGES.search.kindTrack,
      FR_MESSAGES.search.kindAlbum,
      FR_MESSAGES.search.kindPhoto,
      FR_MESSAGES.search.kindOther,
    ]);
    w.unmount();
  });

  it('removing the last row of a section drops the section itself', async () => {
    // The Albums section holds exactly one row (a1) — deleting it must dissolve
    // the section, not leave an empty titled shelf.
    const fetchFn = vi.fn((url: unknown, init?: { method?: string }) => {
      const u = typeof url === 'string' ? url : '';
      if (init?.method === 'DELETE' && isRoute(u, '/api/v1/media/a1')) {
        return Promise.resolve(jsonResponse({ id: 'a1' }));
      }
      if (isRoute(u, SEARCH_PATH)) {
        return Promise.resolve(jsonResponse({ items: mixed(), query: 'q', total: mixed().length }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fetchFn);
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    const w = await mountAt({ query: { q: 'x' } });
    await flushPromises();
    expect(w.findAll('.search-section__title').map((h) => h.text())).toContain('Albums');
    const albumGrid = w.findAllComponents(MediaGrid)[3];
    albumGrid.vm.$emit('remove', media({ id: 'a1', name: 'Album One', type: 'album' }));
    await flushPromises();
    const dialog = w.findComponent(ConfirmDialog);
    expect(dialog.props('open')).toBe(true);
    dialog.vm.$emit('confirm');
    await flushPromises();
    const headings = w.findAll('.search-section__title').map((h) => h.text());
    expect(headings).not.toContain('Albums');
    expect(headings).toEqual(['Movies', 'Episodes', 'Tracks', 'Photos', 'Other']);
    expect(
      w.findAllComponents(MediaGrid).map((g) => (g.props('items') as MediaItem[]).length),
    ).toEqual([2, 2, 1, 1, 2]);
    w.unmount();
  });

  it('each section is labelled by its own heading (aria wiring)', async () => {
    stubFetch({ items: mixed() });
    const w = await mountAt({ query: { q: 'x' } });
    await flushPromises();
    for (const section of w.findAll('.search-section')) {
      const heading = section.find('h2');
      expect(heading.exists()).toBe(true);
      expect(section.attributes('aria-labelledby')).toBe(heading.attributes('id'));
    }
    w.unmount();
  });
});

describe('SearchPage — debounced typing', () => {
  it('debounces input, syncs ?q=, and calls the search API', async () => {
    vi.useFakeTimers();
    const router = makeRouter();
    const fetchFn = stubFetch({ items: [media({ name: 'Interstellar' })] });
    const replace = vi.spyOn(router, 'replace');
    const w = await mountAt({ router });
    await flushPromises();

    const input = w.find('input[type="search"]');
    await input.setValue('inter');
    // Debounced — nothing fired yet.
    expect(fetchFn).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();

    expect(replace).toHaveBeenCalledWith({ query: { q: 'inter' } });
    expect(fetchFn).toHaveBeenCalled();
    expect(String(fetchFn.mock.calls[0][0])).toContain('q=inter');
    w.unmount();
  });

  it('clears results and the URL query when the input is emptied', async () => {
    vi.useFakeTimers();
    const router = makeRouter();
    stubFetch({ items: [media()] });
    const replace = vi.spyOn(router, 'replace');
    const w = await mountAt({ query: { q: 'dune' }, router });
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists()).toBe(true);

    const input = w.find('input[type="search"]');
    await input.setValue('');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();

    expect(replace).toHaveBeenCalledWith({ query: {} });
    expect(w.findComponent(MediaGrid).exists()).toBe(false);
    // Back to the search prompt.
    expect(w.findComponent(EmptyState).props('title')).toBe('Search your library');
    w.unmount();
  });
});

// S324 — the admin ⋯-menu "Edit metadata" / "Explore item data" actions must
// produce visible UI on the Search results grid too. This page was the one
// MediaCard host S15's In-scope list omitted: the grid rendered with NO
// @edit-metadata / @explore-data listeners and NEITHER modal mounted, so an
// admin's two ⋯-menu actions were dead on /app/search (the emit chain in
// MediaCard → MediaGrid is live and un-gated, so the menu items showed anyway).
describe('SearchPage — Edit metadata / Explore item data (S324)', () => {
  async function mountAdmin(): Promise<VueWrapper> {
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    stubFetch({ items: [media({ id: 'm1', name: 'Dune' })] });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    return w;
  }

  it('@edit-metadata from the grid → opens the MetadataMatchModal with the item', async () => {
    const w = await mountAdmin();
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    expect(modal.props('modelValue')).toBe(false);

    w.findComponent(MediaGrid).vm.$emit('edit-metadata', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(modal.props('modelValue')).toBe(true);
    expect((modal.props('item') as MediaItem).id).toBe('m1');
    w.unmount();
  });

  it('@refresh from the grid (⋯-menu "Match metadata") → opens the MetadataMatchModal', async () => {
    const w = await mountAdmin();
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    expect(modal.props('modelValue')).toBe(false);

    w.findComponent(MediaGrid).vm.$emit('refresh', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(modal.props('modelValue')).toBe(true);
    expect((modal.props('item') as MediaItem).id).toBe('m1');
    w.unmount();
  });

  it('@explore-data from the grid → opens the read-only ItemDataInspector', async () => {
    const w = await mountAdmin();
    const inspector = w.findComponent(ItemDataInspector);
    expect(inspector.exists()).toBe(true);
    expect(inspector.props('modelValue')).toBe(false);

    // Non-inertness control: nothing is teleported before the action, so the
    // post-action DOM assertion below cannot be satisfied by a leftover mount.
    expect(document.body.querySelectorAll('[data-test="item-json"]').length).toBe(0);

    w.findComponent(MediaGrid).vm.$emit('explore-data', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    expect(inspector.props('modelValue')).toBe(true);
    expect((inspector.props('item') as MediaItem).id).toBe('m1');
    // The AC is "produces VISIBLE UI", not "sets a prop": assert the inspector's
    // teleported JSON pane actually rendered the item. Measured 2026-08-02 —
    // emptying that <pre> left this host's prop-only assertions GREEN.
    const panes = document.body.querySelectorAll('[data-test="item-json"]');
    expect(panes.length).toBe(1);
    expect(panes[0].textContent).toContain('"id": "m1"');
    w.unmount();
  });

  it('mounts neither admin modal for a non-admin user', async () => {
    const auth = useAuthStore();
    auth.user = { id: 'user', is_admin: false } as unknown as (typeof auth)['user'];
    stubFetch({ items: [media()] });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists()).toBe(true);
    // The modals are admin-gated (v-if="auth.isAdmin"), so a non-admin never
    // even mounts them — and with no modal to receive them, the grid's
    // @edit-metadata / @explore-data events are inert. The admin "Match" quick
    // action is gated the same way on the grid (canMatch = auth.isAdmin).
    expect(w.findComponent(MetadataMatchModal).exists()).toBe(false);
    expect(w.findComponent(ItemDataInspector).exists()).toBe(false);
    expect(w.findComponent(MediaGrid).props('canMatch')).toBe(false);
    w.unmount();
  });
});

// ui__webux M6 — the error path must flow through the same classification
// layer Browse uses (`searchErrors.ts` → contracts error catalog), not dump
// raw wire text into the card. A 503 from the hub relay carries the wire code
// in the `{error, code}` envelope; the card shows the localized title + body
// and never the SQLSTATE-style debug text the proxy passes through.
describe('SearchPage — error classification (ui__webux M6)', () => {
  it('localizes a code-carrying ApiError through the error catalog', async () => {
    stubFetchErrorBody(503, {
      error: 'SQLSTATE[HY000] [2002] Connection refused',
      code: 'server.offline',
    });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe(ERROR_TITLES.en['server.offline']);
    expect(empty.props('description')).toBe(ERROR_MESSAGES.en['server.offline']);
    w.unmount();
  });

  it('honors the app-configured locale on the error card', async () => {
    stubFetchErrorBody(503, {
      error: 'SQLSTATE[HY000] [2002] Connection refused',
      code: 'server.no_tunnel',
    });
    const w = await mountAt({ query: { q: 'dune' }, config: { locale: 'de' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.props('title')).toBe(ERROR_TITLES.de['server.no_tunnel']);
    expect(empty.props('description')).toBe(ERROR_MESSAGES.de['server.no_tunnel']);
    w.unmount();
  });

  it('keeps the generic title + own message for code-less failures (no behavior change)', async () => {
    stubFetch({ error: true });
    const w = await mountAt({ query: { q: 'boom' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.props('title')).toBe('Search failed');
    expect(empty.props('description')).toBe('search boom');
    w.unmount();
  });

  // phlix-ui-pages-049 — the generic card's DESCRIPTION was the thrown
  // `errMessage(e)`: for an `ApiError` that is the server's verbatim `{error}`
  // text, which the wire-errors doctrine (src/utils/wireErrors.ts header) says
  // "must never be user-facing copy" — it can carry `SQLSTATE[...]`-style
  // debug prose. The fallback is now a static t() line from the UI catalog;
  // these legs convict the leak at the parent and pin the cure.
  it('renders a localized static line — never the server text — for an unregistered-code ApiError', async () => {
    const serverText = 'SQLSTATE[HY000] [2002] Connection refused on /var/run/mysqld.4711.sock';
    stubFetchErrorBody(500, { error: serverText, code: 'server.brand_new' });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('Search failed');
    expect(empty.props('description')).toBe(DEFAULT_MESSAGES.search.requestFailed);
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });

  it('renders the same static line for an ApiError whose body carries no code', async () => {
    const serverText = 'Fatal error: unknown column “created_by” in field list (trace #8812)';
    stubFetchErrorBody(500, { error: serverText });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.props('title')).toBe('Search failed');
    expect(empty.props('description')).toBe(DEFAULT_MESSAGES.search.requestFailed);
    expect(w.text()).not.toContain('unknown column');
    w.unmount();
  });

  it('the error-card fallback follows the host message catalog (fr override)', async () => {
    const serverText = 'boom from the relay proxy';
    stubFetchErrorBody(503, { error: serverText, code: 'server.brand_new' });
    const w = await mountAt({ query: { q: 'dune' }, config: { messages: FR_MESSAGES } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.props('description')).toBe(FR_MESSAGES.search.requestFailed);
    expect(w.text()).not.toContain('boom from the relay proxy');
    w.unmount();
  });

  it('shows only ONE EmptyState card while an error is set (no-results card must not co-render)', async () => {
    // Pre-existing law: the v-else-if chain + the error-null guard on
    // showNoResults keep the cards mutually exclusive. Pinned (not cured) so
    // the classification rework cannot silently regress it.
    stubFetchErrorBody(500, { error: 'boom', code: 'something.else' });
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    expect(w.findAllComponents(EmptyState)).toHaveLength(1);
    w.unmount();
  });
});

// ui__webux m27 — the primary search field was named only by its placeholder.
// A placeholder is a hint, not an accessible name: assistive tech announced
// the input as unlabelled. The name now flows from the message catalog (all
// seven locales carry the key), so the pin checks the WIRING; the English
// wording is the catalog's own value, not a second copy of it.
describe('SearchPage — input accessible name (ui__webux m27)', () => {
  it('gives the search input an accessible name from the catalog', async () => {
    stubFetch();
    const w = await mountAt();
    await flushPromises();
    const input = w.find('input[type="search"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-label'), 'accessible name exists').toBeTruthy();
    expect(input.attributes('aria-label')).toBe(DEFAULT_MESSAGES.search.inputLabel);
    w.unmount();
  });
});

// CU-089 (ui__enduser #1): the results grid carried only the admin metadata
// bindings — Play, details, watchlist and watched were DEAD on the one surface
// members actually use to find something to watch. These pins exercise the
// BrowsePage card-action protocol now mirrored here. RED AT PARENT: the emits
// below had no listener — findComponent(MediaGrid).vm.$emit('play', …) simply
// evaporated and the route stayed /app/search.
describe('SearchPage — card actions reach the page (CU-089)', () => {
  it('Play on a movie result navigates to the player route', async () => {
    stubFetch();
    const router = makeRouter();
    const w = await mountAt({ query: { q: 'dune' }, router });
    await flushPromises();
    w.findComponent(MediaGrid).vm.$emit('play', media({ id: 'm1' }));
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/app/player/m1');
    w.unmount();
  });

  // Banked w11L9 minor: per-page clone of BrowsePage's supersede pin — the same
  // playController/stale machinery lives HERE, so a regression on this page
  // must redden a test on this page.
  it('a rapid second Play supersedes the first (stale series resolve is discarded)', async () => {
    let release!: (eps: MediaItem[]) => void;
    const gate = new Promise<MediaItem[]>((res) => {
      release = res;
    });
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, SEARCH_PATH)) {
        return Promise.resolve(
          jsonResponse({
            items: [media({ id: 's1', name: 'Slow Series', type: 'series' })],
            query: 'q',
            total: 1,
          }),
        );
      }
      // The series child-fetch hangs until the test releases it. A QUERY key,
      // not a path suffix.
      if (hasQuery(u, 'parentId')) {
        return gate.then((eps) => jsonResponse({ items: eps, total: eps.length }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    const router = makeRouter();
    const w = await mountAt({ query: { q: 'slow' }, router });
    await flushPromises();

    const grid = w.findComponent(MediaGrid);
    grid.vm.$emit('play', media({ id: 's1', name: 'Slow Series', type: 'series' }));
    await Promise.resolve();
    // Second Play (a directly-playable movie) supersedes while the first hangs.
    grid.vm.$emit('play', media({ id: 'm9', name: 'Quick Movie' }));
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/app/player/m9');

    // The superseded series resolve now completes; it must NOT navigate.
    release([media({ id: 'e1', name: 'Pilot', type: 'episode', season_number: 1, episode_number: 1 })]);
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/app/player/m9');
    w.unmount();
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
      if (isRoute(u, SEARCH_PATH)) {
        return Promise.resolve(
          jsonResponse({
            items: [media({ id: 's1', name: 'Slow Series', type: 'series' })],
            query: 'q',
            total: 1,
          }),
        );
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
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountAt({ query: { q: 'slow' }, router });
    await flushPromises();

    w.findComponent(MediaGrid).vm.$emit('play', media({ id: 's1', name: 'Slow Series', type: 'series' }));
    await flushPromises();
    w.unmount();
    await flushPromises();

    // Even a late arrival must not yank the user to the player after the page died.
    release([media({ id: 'e1', name: 'Pilot', type: 'episode', season_number: 1, episode_number: 1 })]);
    await flushPromises();
    // Asserted on the push spy, not currentRoute: unmounting tears the router
    // plugin out of the test app and resets currentRoute to START_LOCATION, so
    // the route object is meaningless after the page dies (every other test in
    // this file unmounts last for the same reason).
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'e1' } });

    // The AbortError rejection is swallowed silently: on THIS page the catch
    // arm that toasts "nothing to play" is the non-abort path, so an unmount
    // abort that toasted would show up here.
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('Info on a result navigates to the media detail route', async () => {
    stubFetch();
    const router = makeRouter();
    const w = await mountAt({ query: { q: 'dune' }, router });
    await flushPromises();
    w.findComponent(MediaGrid).vm.$emit('info', media({ id: 'm1' }));
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/app/media/m1');
    w.unmount();
  });

  it('Info degrades to a toast on hosts without a media route', async () => {
    stubFetch();
    // A consumer mounting the library without the optional detail route (the
    // onInfo contract): the member gets the localized reason, not silence.
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/app', name: 'browse', component: stub },
        { path: '/app/search', name: 'search', component: stub },
        { path: '/app/player/:id', name: 'player', component: stub },
      ],
    });
    const w = await mountAt({ query: { q: 'dune' }, router });
    await flushPromises();
    const toasts = useToastStore();
    w.findComponent(MediaGrid).vm.$emit('info', media({ id: 'm1', name: 'Dune' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'info' && t.message.includes('Dune'),
      ),
    ).toBe(true);
    w.unmount();
  });

  it('watchlist re-emit toasts the persisted state WITHOUT a second toggle', async () => {
    stubFetch();
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    const userItemData = useUserItemDataStore();
    const toasts = useToastStore();
    // The card ALREADY toggled favorite ON (Step 17.3) before re-emitting.
    userItemData.hydrate(media({ id: 'm1', user_data: { favorite: true, rating: null } }));
    w.findComponent(MediaGrid).vm.$emit('watchlist', media({ id: 'm1', name: 'Dune' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'success' && t.message.includes('Dune') && /my list/i.test(t.message),
      ),
    ).toBe(true);
    // No double-flip: the store still reads favorited after the handler ran.
    expect(userItemData.isFavorite('m1')).toBe(true);
    w.unmount();
  });

  it('mark-watched re-emit reports the resulting watched state', async () => {
    stubFetch();
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    const userItemData = useUserItemDataStore();
    const toasts = useToastStore();
    userItemData.hydrate(media({ id: 'm1', user_data: { favorite: false, watched: true, rating: null } }));
    w.findComponent(MediaGrid).vm.$emit('mark-watched', media({ id: 'm1', name: 'Dune' }));
    expect(
      toasts.toasts.some(
        (t) => t.tone === 'success' && t.message === 'Marked “Dune” as watched.',
      ),
    ).toBe(true);
    w.unmount();
  });

  it('admin: Choose poster arms the PosterPicker modal for the picked item', async () => {
    stubFetch();
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    w.findComponent(MediaGrid).vm.$emit('choose-poster', media({ id: 'm1' }));
    await flushPromises();
    const picker = w.findComponent(PosterPicker);
    expect(picker.exists()).toBe(true);
    expect(picker.props('item')?.id).toBe('m1');
    w.unmount();
  });

  it('admin: Remove arms the confirm dialog and deleting drops the row', async () => {
    const fetchFn = vi.fn((url: unknown, init?: { method?: string }) => {
      const u = typeof url === 'string' ? url : '';
      if (init?.method === 'DELETE' && isRoute(u, '/api/v1/media/m1')) {
        return Promise.resolve(jsonResponse({ id: 'm1' }));
      }
      if (isRoute(u, SEARCH_PATH)) {
        return Promise.resolve(jsonResponse({ items: [media({ id: 'm1' })], query: 'q', total: 1 }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fetchFn);
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    w.findComponent(MediaGrid).vm.$emit('remove', media({ id: 'm1', name: 'Dune' }));
    await flushPromises();
    const dialog = w.findComponent(ConfirmDialog);
    expect(dialog.props('open')).toBe(true);
    expect(String(dialog.props('message'))).toContain('Remove “Dune” from the library?');
    dialog.vm.$emit('confirm');
    await flushPromises();
    expect(
      fetchFn.mock.calls.some(([u, i]) => (i as { method?: string })?.method === 'DELETE' && isRoute(u, '/api/v1/media/m1')),
    ).toBe(true);
    // The row leaves: with the last result gone the grid itself unmounts back
    // to the no-results state, and a success toast names the removed title.
    expect(w.findComponent(MediaGrid).exists()).toBe(false);
    expect(
      useToastStore().toasts.some((t) => t.tone === 'success' && t.message.includes('Dune')),
    ).toBe(true);
    w.unmount();
  });
});

// phlix-ui-pages-012 (Medium): vue-router types query values as
// LocationQueryValue | LocationQueryValue[], and `/search?q=ab&q=cd` yields
// route.query.q === ['ab','cd']. The blind casts silenced the compiler, then
// q.trim() threw TypeError: q.trim is not a function — a hard mount crash in
// onMounted and a dead watcher callback on back/forward. These pins hold the
// house normalization (SettingsPage.vue queryTab idiom: first array element
// wins, non-string falls back to ''). (c)/(d) are regression pins, green at
// anchor by design; (a)/(b) are the red-drivers naming the defect arms.
describe('SearchPage — repeated ?q= array normalization (phlix-ui-pages-012)', () => {
  async function mountRaw(
    query: Record<string, string | string[]>,
  ): Promise<{ w: VueWrapper; router: Router }> {
    const router = makeRouter();
    await router.push({ path: '/app/search', query });
    await router.isReady();
    const w = mount(SearchPage, {
      global: { plugins: [router], provide: { apiBase: '' } },
    });
    return { w, router };
  }

  it('mounts with q: ["ab","cd"] — no TypeError, the first value drives the search', async () => {
    const fetchFn = stubFetch({ items: [media({ id: 'ab', name: 'Abcd' })] });
    const { w } = await mountRaw({ q: ['ab', 'cd'] });
    await flushPromises();
    // Anchor: q.trim() threw inside onMounted before doSearch — the search
    // never ran (0 fetch calls) and the grid never rendered.
    expect(w.findComponent(MediaGrid).exists(), 'results grid rendered (search ran)').toBe(true);
    expect(String(fetchFn.mock.calls[0][0])).toContain('q=ab');
    expect((w.find('input[type="search"]').element as HTMLInputElement).value).toBe('ab');
    w.unmount();
  });

  it('updates an array q through the route watcher while mounted — first value used', async () => {
    const fetchFn = stubFetch({ items: [media({ id: 'xy', name: 'Xylo' })] });
    const { w, router } = await mountRaw({ q: 'one' });
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(1);

    await router.replace({ path: '/app/search', query: { q: ['xy', 'zz'] } });
    await flushPromises();
    // Anchor: the watcher's blind cast made q an array, q.trim() threw, and
    // doSearch never ran for the new value (still 1 call; input shows "xy,zz").
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(String(fetchFn.mock.calls[1][0])).toContain('q=xy');
    expect((w.find('input[type="search"]').element as HTMLInputElement).value).toBe('xy');
    w.unmount();
  });

  it('plain string q still prefills and searches (regression pin)', async () => {
    const fetchFn = stubFetch({ items: [media({ id: 'pl', name: 'Plain' })] });
    const { w } = await mountRaw({ q: 'plain' });
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(String(fetchFn.mock.calls[0][0])).toContain('q=plain');
    expect((w.find('input[type="search"]').element as HTMLInputElement).value).toBe('plain');
    w.unmount();
  });

  it('absent q stays an empty query — no search runs on mount (regression pin)', async () => {
    const fetchFn = stubFetch();
    const { w } = await mountRaw({});
    await flushPromises();
    expect(fetchFn).not.toHaveBeenCalled();
    expect((w.find('input[type="search"]').element as HTMLInputElement).value).toBe('');
    expect(w.findComponent(EmptyState).props('title')).toBe('Search your library');
    w.unmount();
  });
});

// phlix-ui-pages-044 (S-ui-pages-28): free-text entry points must carry a text
// direction seam. dir="auto" lets an RTL query (Arabic/Hebrew) align the caret
// and text via the browser's first-strong detection instead of being forced
// into the LTR base. RED at anchor: src/ carried zero dir attributes.
describe('SearchPage — free-text dir seam (phlix-ui-pages-044)', () => {
  it('renders the search input with dir="auto"', async () => {
    stubFetch();
    const w = await mountAt();
    await flushPromises();
    expect(w.find('input[type="search"]').attributes('dir')).toBe('auto');
    w.unmount();
  });
});

// phlix-ui-pages-010 (S-ui-pages-21): the search input's mount-time focus() and its
// bare autofocus attribute are a D-pad focus trap under spatial (TV) posture — the
// spatial engine yields to typing targets (useSpatialNav isTypingTarget guard) and a
// remote has no Tab to escape. Posture is read through the established hardware seam
// hostHasKeyboardInput() (components/player/shortcuts.ts), the same helper
// useSpatialNav imports; pointer:fine hosts keep today's behavior untouched.
// RED at anchor: parent focused unconditionally and carried the bare attribute.
// These tests mount with attachTo (the file-wide mountAt renders detached, and
// focus() on a detached element is a jsdom no-op — the observable is broken).
describe('SearchPage — spatial autofocus gate + D-pad escape hatch (phlix-ui-pages-010)', () => {
  /**
   * Deterministic posture emulator: every `(any-)pointer: fine` query reports
   * `!spatial`, every coarse/hover:none query reports `spatial`, anything else
   * is false. Both arms of hostHasKeyboardInput() and MediaCard's reactive
   * hover check then resolve identically in jsdom.
   */
  function stubPointerPosture(spatial: boolean) {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((queryStr: string) => {
        const wantsFine = /(any-)?pointer:\s*fine/.test(queryStr);
        const wantsCoarse =
          /(any-)?pointer:\s*coarse/.test(queryStr) || /hover:\s*none/.test(queryStr);
        return {
          matches: spatial ? wantsCoarse : wantsFine,
          media: queryStr,
          onchange: null,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        };
      }),
    );
  }

  /** Same mount idiom as mountAt, but attached to the document so focus is observable. */
  async function mountAttached(q: string): Promise<VueWrapper> {
    const router = makeRouter();
    await router.push({ path: '/app/search', query: { q } });
    await router.isReady();
    return mount(SearchPage, {
      attachTo: document.body,
      global: { plugins: [router], provide: { apiBase: '' } },
    });
  }

  it('spatial posture: does NOT autofocus the input on mount (attribute and focus call both gated)', async () => {
    stubPointerPosture(true);
    stubFetch({ items: [media({ id: 'sp1', name: 'Spatial One' })] });
    const w = await mountAttached('spatial');
    await flushPromises();
    const input = w.find('input[type="search"]');
    expect(document.activeElement).not.toBe(input.element);
    expect(input.attributes('autofocus')).toBeUndefined();
    w.unmount();
  });

  it('spatial posture: ArrowDown from the input moves focus into the first result card', async () => {
    stubPointerPosture(true);
    stubFetch({ items: [media({ id: 'e1', name: 'First' }), media({ id: 'e2', name: 'Second' })] });
    const w = await mountAttached('escape');
    await flushPromises();
    const input = w.find('input[type="search"]');
    const links = w.findAll('.media-card__link');
    expect(links.length, 'both result cards rendered their focusable links').toBe(2);
    await input.trigger('keydown', { key: 'ArrowDown' });
    // Real focus move: the anchor is the card's stretched entry link, and it is
    // now the focused element — the D-pad can continue with plain arrows.
    expect(document.activeElement).toBe(links[0].element);
    w.unmount();
  });

  it('spatial posture: ArrowDown with no results is a no-op (key stays native)', async () => {
    stubPointerPosture(true);
    stubFetch({ items: [] });
    const w = await mountAttached('nothing');
    await flushPromises();
    const input = w.find('input[type="search"]');
    await input.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(document.body);
    w.unmount();
  });

  it('spatial posture: modifier chords (Ctrl/Shift + ArrowDown) are not hijacked', async () => {
    stubPointerPosture(true);
    stubFetch({ items: [media({ id: 'mc1', name: 'Chord' })] });
    const w = await mountAttached('chord');
    await flushPromises();
    const input = w.find('input[type="search"]');
    await input.trigger('keydown', { key: 'ArrowDown', ctrlKey: true });
    expect(document.activeElement).toBe(document.body);
    await input.trigger('keydown', { key: 'ArrowDown', shiftKey: true });
    expect(document.activeElement).toBe(document.body);
    w.unmount();
  });

  it('spatial posture: the form submit path stays intact (existing Enter/submit semantics)', async () => {
    stubPointerPosture(true);
    const fetchFn = stubFetch({ items: [media({ id: 'sm1', name: 'Submit' })] });
    vi.useFakeTimers();
    const w = await mountAttached('submit');
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(1);
    await w.find('form.search-form').trigger('submit');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(String(fetchFn.mock.calls[1][0])).toContain('q=submit');
    vi.useRealTimers();
    w.unmount();
  });

  it('pointer:fine posture unchanged: autofocuses on mount and ArrowDown never moves focus', async () => {
    stubPointerPosture(false);
    stubFetch({ items: [media({ id: 'pf1', name: 'Pointer' })] });
    const w = await mountAttached('pointer');
    await flushPromises();
    const input = w.find('input[type="search"]');
    expect(document.activeElement).toBe(input.element);
    expect(input.attributes('autofocus')).toBeDefined();
    await input.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(input.element);
    w.unmount();
  });
});

// phlix-ui-pages-013 (Medium): the 300 ms debounce limits WHEN a search fires,
// not HOW LATE an older response may land. doSearch had zero sequence
// discipline: type 'hello' (H in flight), type 'hello world' (W fires); if H
// resolved AFTER W it rewrote items/serverTotal and re-ran the hydrate pass
// with 'hello' rows while the input/URL said 'hello world', and its finally
// closed W's spinner. The cure mirrors this file's pinned-controller supersede
// idiom (playController / the CU-089 pin above): abort-previous + a stale()
// gate before EVERY state write, with single finally discipline. These tests
// drive the real ApiClient/fetch seam with manually-settled responses, so each
// assertion convicts the exact interleaving the finding names.
describe('SearchPage — doSearch supersede (phlix-ui-pages-013)', () => {
  interface PendingSearch {
    resolve: (res: Response) => void;
    reject: (err: Error) => void;
    signal: AbortSignal | undefined;
  }

  /**
   * fetch stub keyed by the requested `q`, recording each call's init.signal.
   * Nothing settles automatically — the test decides who lands first, and the
   * same handle serves both cure orders: settling AFTER the supersede models a
   * response racing the cancellation reaching the wire.
   */
  function stubGatedFetch() {
    const pending = new Map<string, PendingSearch>();
    const fn = vi.fn((url: unknown, init?: { signal?: AbortSignal }) => {
      const u = typeof url === 'string' ? url : '';
      const q = new URL(u, 'http://localhost').searchParams.get('q') ?? '';
      let resolve!: (res: Response) => void;
      let reject!: (err: Error) => void;
      const promise = new Promise<Response>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      pending.set(q, { resolve, reject, signal: init?.signal });
      return promise;
    });
    vi.stubGlobal('fetch', fn);
    return { fn, pending };
  }

  function settle(
    pending: Map<string, PendingSearch>,
    q: string,
    items: MediaItem[],
    total: number,
  ): void {
    pending.get(q)?.resolve(jsonResponse({ items, query: q, total }));
  }

  it('H fires, W fires, H resolves LAST — grid/URL/input/hydrate stay on W', async () => {
    vi.useFakeTimers();
    const { pending } = stubGatedFetch();
    const router = makeRouter();
    const w = await mountAt({ router });
    await flushPromises();

    const input = w.find('input[type="search"]');
    await input.setValue('hello');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect(pending.has('hello'), 'H request issued').toBe(true);

    await input.setValue('hello world');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect(pending.has('hello world'), 'W request issued').toBe(true);
    // Abort-previous leg: W supersedes H at the network seam the instant it
    // fires (ApiClient forwards the caller signal to fetch, so a real wire
    // cancels — the recorded init.signal is the observable).
    expect(pending.get('hello')?.signal?.aborted, 'H aborted by W').toBe(true);

    const hydrate = vi.spyOn(useUserItemDataStore(), 'hydrate');

    // W lands first — it is the sole legitimate writer.
    settle(pending, 'hello world', [media({ id: 'w1', name: 'Hello World' })], 40);
    await flushPromises();
    const grid = w.findComponent(MediaGrid);
    expect(grid.exists()).toBe(true);
    expect((grid.props('items') as MediaItem[]).map((i) => i.id)).toEqual(['w1']);
    // S-ui-once-38 supersede: the total lands in the cap notice, not the grid.
    expect(w.find('.search-cap-notice').text()).toBe('Showing 1 of 40 results');
    expect(hydrate.mock.calls.map(([i]) => i?.id)).toEqual(['w1']);
    expect(w.find('.search-loading').exists(), 'W owns and closes the spinner').toBe(false);

    // H lands LAST. Nothing of it may reach state: not items, not serverTotal,
    // not the hydrate pass, not the finally.
    settle(pending, 'hello', [media({ id: 'h1', name: 'Hello' })], 1);
    await flushPromises();
    expect(
      (w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.id),
      'stale H rows never land',
    ).toEqual(['w1']);
    // S-ui-once-38 supersede: totals now surface through the cap notice; the
    // stale H total (1) must not rewrite the cap either.
    expect(w.find('.search-cap-notice').text(), 'stale total never lands').toBe(
      'Showing 1 of 40 results',
    );
    expect(hydrate, 'stale hydrate never runs').not.toHaveBeenCalledWith(
      expect.objectContaining({ id: 'h1' }),
    );
    expect(w.find('.search-loading').exists(), 'H cannot re-open or re-close the spinner').toBe(false);
    expect((input.element as HTMLInputElement).value).toBe('hello world');
    expect(router.currentRoute.value.query.q).toBe('hello world');
    w.unmount();
  });

  it('older H settling WHILE W is in flight may not close W spinner or show its grid', async () => {
    vi.useFakeTimers();
    const { pending } = stubGatedFetch();
    const w = await mountAt({ router: makeRouter() });
    await flushPromises();
    const input = w.find('input[type="search"]');

    await input.setValue('hello');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    await input.setValue('hello world');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect(w.find('.search-loading').exists(), 'spinner up for W').toBe(true);

    // H's response races the abort and lands while W is still in flight.
    settle(pending, 'hello', [media({ id: 'h1', name: 'Hello' })], 1);
    await flushPromises();
    expect(w.find('.search-loading').exists(), 'single finally: W still owns the spinner').toBe(true);
    expect(w.findComponent(MediaGrid).exists(), 'stale H grid never appears').toBe(false);

    settle(pending, 'hello world', [media({ id: 'w1', name: 'Hello World' })], 2);
    await flushPromises();
    expect(w.find('.search-loading').exists(), 'W closes its own spinner').toBe(false);
    expect((w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.id)).toEqual(['w1']);
    w.unmount();
  });

  it('older H FAILING while W is in flight may not surface an error card', async () => {
    vi.useFakeTimers();
    const { pending } = stubGatedFetch();
    const w = await mountAt({ router: makeRouter() });
    await flushPromises();
    const input = w.find('input[type="search"]');

    await input.setValue('hello');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    await input.setValue('hello world');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();

    pending.get('hello')?.reject(new Error('boom-after-supersede'));
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(
      empty.exists() && String(empty.props('title')) === 'Search failed',
      'stale H failure never becomes the user’s headline',
    ).toBe(false);
    expect(w.find('.search-loading').exists(), 'spinner still W-owned').toBe(true);

    settle(pending, 'hello world', [media({ id: 'w1', name: 'Hello World' })], 2);
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists(), 'W still lands after stale H failure').toBe(true);
    w.unmount();
  });

  it('clearing the input while H is in flight aborts it, stops the spinner, and H never lands after', async () => {
    vi.useFakeTimers();
    const { pending } = stubGatedFetch();
    const w = await mountAt({ router: makeRouter() });
    await flushPromises();
    const input = w.find('input[type="search"]');

    await input.setValue('hello');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    expect(w.find('.search-loading').exists(), 'spinner up for H').toBe(true);

    await input.setValue('');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    // The cleared query is a superseding state write too: it must cancel the
    // in-flight request and take spinner ownership from it (the gated finally
    // of the aborted request will not close the skeleton).
    expect(pending.get('hello')?.signal?.aborted, 'clear aborts in-flight H').toBe(true);
    expect(w.find('.search-loading').exists(), 'clear owns the spinner').toBe(false);
    expect(w.findComponent(EmptyState).props('title')).toBe('Search your library');

    settle(pending, 'hello', [media({ id: 'h1', name: 'Hello' })], 1);
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists(), 'stale H never repopulates a cleared search').toBe(false);
    expect(w.findComponent(EmptyState).props('title')).toBe('Search your library');
    w.unmount();
  });

  it('external navigation to an empty ?q= while H is in flight supersedes the same way', async () => {
    vi.useFakeTimers();
    const { pending } = stubGatedFetch();
    const router = makeRouter();
    const w = await mountAt({ router });
    await flushPromises();

    await w.find('input[type="search"]').setValue('hello');
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();

    await router.replace({ path: '/app/search', query: {} });
    await flushPromises();
    expect(pending.get('hello')?.signal?.aborted, 'URL clear aborts H').toBe(true);
    expect(w.find('.search-loading').exists(), 'URL clear stops the spinner').toBe(false);

    settle(pending, 'hello', [media({ id: 'h1', name: 'Hello' })], 1);
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists(), 'stale H never lands behind the cleared URL').toBe(false);
    w.unmount();
  });
});

// --- S-ui-pages-12 / phlix-ui-pages-040: subscribe to the profile epoch ---------
// Result rows carry the ACTOR's favorite/watched badges (item user_data), so a
// real profile switch must re-run the current query under the new token.
// doSearch supersedes-and-aborts its predecessor first, which is also what
// keeps an in-flight old-profile response from repopulating the grid.

describe('SearchPage — profile-switch re-search [S-ui-pages-12]', () => {
  it('re-runs the current query on a switch and renders the new profile rows', async () => {
    let call = 0;
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, SEARCH_PATH)) {
        call += 1;
        return Promise.resolve(
          jsonResponse(
            call === 1
              ? { items: [media({ id: 'a', name: 'P1 Match' })], query: 'dune', total: 1 }
              : { items: [media({ id: 'b', name: 'P2 Match' })], query: 'dune', total: 1 },
          ),
        );
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    const w = await mountAt({ query: { q: 'dune' } });
    await flushPromises();
    expect((w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.name)).toEqual([
      'P1 Match',
    ]);

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1'; // boot adoption — no epoch bump (store law)
    await nextTick();
    expect(call).toBe(1);
    profiles.activeProfileId = 'p2'; // real switch — bumps the epoch
    await flushPromises();

    expect(call).toBe(2);
    expect((w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.name)).toEqual([
      'P2 Match',
    ]);
    w.unmount();
  });

  it('an empty prompt state refetches nothing on a switch', async () => {
    const fn = stubFetch();
    const w = await mountAt({});
    await flushPromises();
    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();
    expect(fn).not.toHaveBeenCalled();
    w.unmount();
  });
});

// S-ui-pages-24 (phlix-ui-pages-011) — the pilot-stamping proof for the search
// form. Web default stays byte-identical (pinned in the directive suite); with
// the host opt-in ON the page's primary regions (input + submit) must enter the
// engine registry — the D-pad can land on the field, and the engine's own
// typing-guard (phlix-ui-pages-010's escape hatch) keeps in-field keys local.
describe('SearchPage spatial stamping (host enabled)', () => {
  afterEach(() => {
    setSpatialStampsEnabled(false);
    focusableRegistry.clear();
  });

  it('search input + submit enter the registry with group/order when the host is on', async () => {
    setSpatialStampsEnabled(true);
    const w = await mountAt({});
    const input = w.find('input.search-input').element as HTMLElement;
    const submit = w.find('form button.phlix-btn').element as HTMLElement;
    expect(focusableRegistry.has(input)).toBe(true);
    expect(input.getAttribute('data-focus-group')).toBe('search');
    expect(input.getAttribute('data-focus-order')).toBe('0');
    expect(focusableRegistry.has(submit)).toBe(true);
    expect(submit.getAttribute('data-focus-order')).toBe('1');
    w.unmount();
    expect(focusableRegistry.has(input)).toBe(false);
  });

  it('web default (host off): the stamped page renders NO focusable attributes at all', async () => {
    setSpatialStampsEnabled(false);
    const w = await mountAt({});
    const input = w.find('input.search-input').element as HTMLElement;
    expect(input.hasAttribute('data-focusable')).toBe(false);
    expect(input.hasAttribute('tabindex')).toBe(false);
    expect(focusableRegistry.size).toBe(0);
    w.unmount();
  });
});
