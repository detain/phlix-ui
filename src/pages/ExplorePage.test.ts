/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { beforeAll, describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount, flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import ExplorePage from './ExplorePage.vue';
import { isRoute } from '../test/route-match';
import MediaGrid from '../components/MediaGrid.vue';
import MetadataMatchModal from '../components/MetadataMatchModal.vue';
import ItemDataInspector from '../components/ItemDataInspector.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type { MediaItem } from '../types/media-item';
import type { PhlixAppConfig } from '../app/types';
import { ERROR_MESSAGES, loadErrorCatalog } from '../i18n/errors';

// phlix-ui-shell-026: the localized expectation below reads the `de` error
// catalog through the loader seam — prime it before any test runs.
beforeAll(async () => {
  await Promise.all(['de'].map((tag) => loadErrorCatalog(tag)));
});

/**
 * The seed item every test here explores from (`?item=`), and the exact
 * similar-items route `ExplorePage.vue:91` builds for it.
 *
 * S193: matched with {@link isRoute} (pathname must END WITH this) rather than
 * `u.includes('/similar')`, which also matches `/api/v1/media/m1/similar-MUTATED`
 * — and, being only a fragment, would equally have matched any unrelated
 * `/similar` route. `endsWith`, not `===`, because the media base legitimately
 * prefixes the path on the hub.
 */
const SEED_ID = 'm1';
const SIMILAR_PATH = `/api/v1/media/${SEED_ID}/similar`;

/** Similar item from the similar-items engine (mirrors @phlix/contracts). */
interface SimilarItem {
  id: string;
  title: string;
  posterUrl: string | null;
  year: number | null;
  score: number;
  reason: 'genre' | 'actor' | 'director' | 'rating' | 'year';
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

function stubFetch(opts: { items?: SimilarItem[]; error?: boolean } = {}) {
  const items = opts.items ?? [
    { id: 's1', title: 'Similar Movie 1', posterUrl: null, year: 2024, score: 0.85, reason: 'genre' as const },
    { id: 's2', title: 'Similar Movie 2', posterUrl: null, year: 2023, score: 0.72, reason: 'actor' as const },
  ];
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, SIMILAR_PATH)) {
      if (opts.error) return Promise.reject(new Error('server error'));
      return Promise.resolve(jsonResponse({ items }));
    }
    return Promise.resolve(jsonResponse({ items: [] }));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

function makeRouter(): Router {
  const stub = { template: '<div />' };
  const routes = [
    { path: '/app', name: 'browse', component: stub },
    { path: '/app/explore', name: 'explore', component: stub },
    { path: '/app/player/:id', name: 'player', component: stub },
    { path: '/app/media/:id', name: 'media', component: stub },
  ];
  return createRouter({ history: createMemoryHistory(), routes });
}

async function mountPage(opts: { config?: Partial<PhlixAppConfig>; router?: Router; query?: Record<string, string> } = {}) {
  const router = opts.router ?? makeRouter();
  const config: PhlixAppConfig = { app: 'server', apiBase: '', ...opts.config };
  if (opts.query) {
    // Navigate to explore route first so router.replace doesn't fail on unmatched root
    await router.push({ path: '/app/explore', query: opts.query });
  }
  const page = mount(ExplorePage, {
    global: {
      plugins: [router],
      provide: { apiBase: config.apiBase, phlixConfig: config },
    },
  });
  return page;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  vi.stubGlobal('IntersectionObserver', undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ExplorePage — renders', () => {
  it('shows spinner while loading', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    expect(w.findComponent(Spinner).exists()).toBe(true);
  });

  it('renders MediaGrid with items when loaded', async () => {
    stubFetch();
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists()).toBe(true);
    expect(w.findComponent(MediaGrid).props('items').length).toBeGreaterThan(0);
  });

  it('renders empty state when no item is selected', async () => {
    stubFetch();
    const w = await mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('Select an item to explore');
  });

  it('renders empty state when API returns no items', async () => {
    stubFetch({ items: [] });
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('No similar items found');
  });

  it('renders error state when API fails', async () => {
    stubFetch({ error: true });
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe("Couldn’t load similar items");
  });

  it('renders retry button on error', async () => {
    stubFetch({ error: true });
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.find('button').exists()).toBe(true);
  });
});

describe('ExplorePage — converts SimilarItem to MediaItem', () => {
  it('maps SimilarItem fields correctly', async () => {
    const items: SimilarItem[] = [
      { id: 's1', title: 'Test Title', posterUrl: 'https://img.jpg', year: 2024, score: 0.9, reason: 'genre' },
    ];
    stubFetch({ items });
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    const gridItems = w.findComponent(MediaGrid).props('items') as Array<{ id: string; name: string; poster_url: string | null; year: number | null }>;
    expect(gridItems[0].id).toBe('s1');
    expect(gridItems[0].name).toBe('Test Title');
    expect(gridItems[0].poster_url).toBe('https://img.jpg');
    expect(gridItems[0].year).toBe(2024);
  });
});

// S15 — the admin ⋯-menu "Edit metadata" / "Explore item data" actions must
// produce visible UI here too (this page previously had NO metadata modal wired).
describe('ExplorePage — Edit metadata / Explore item data (S15)', () => {
  async function mountAdmin() {
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    stubFetch();
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    return w;
  }

  it('@edit-metadata from the grid → opens the MetadataMatchModal', async () => {
    const w = await mountAdmin();
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    expect(modal.props('modelValue')).toBe(false);

    w.findComponent(MediaGrid).vm.$emit('edit-metadata', { id: 's1', name: 'Similar Movie 1' } as MediaItem);
    await flushPromises();
    expect(modal.props('modelValue')).toBe(true);
    expect((modal.props('item') as MediaItem).id).toBe('s1');
  });

  it('@refresh from the grid (⋯-menu "Match metadata") → opens the MetadataMatchModal', async () => {
    const w = await mountAdmin();
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    expect(modal.props('modelValue')).toBe(false);

    w.findComponent(MediaGrid).vm.$emit('refresh', { id: 's1', name: 'Similar Movie 1' } as MediaItem);
    await flushPromises();
    expect(modal.props('modelValue')).toBe(true);
    expect((modal.props('item') as MediaItem).id).toBe('s1');
  });

  it('@explore-data from the grid → opens the read-only ItemDataInspector', async () => {
    const w = await mountAdmin();
    const inspector = w.findComponent(ItemDataInspector);
    expect(inspector.exists()).toBe(true);
    expect(inspector.props('modelValue')).toBe(false);

    // Non-inertness control: nothing is teleported before the action, so the
    // post-action DOM assertion below cannot be satisfied by a leftover mount.
    expect(document.body.querySelectorAll('[data-test="item-json"]').length).toBe(0);

    w.findComponent(MediaGrid).vm.$emit('explore-data', { id: 's1', name: 'Similar Movie 1' } as MediaItem);
    await flushPromises();
    expect(inspector.props('modelValue')).toBe(true);
    expect((inspector.props('item') as MediaItem).id).toBe('s1');
    // The AC is "produces VISIBLE UI", not "sets a prop": assert the inspector's
    // teleported JSON pane actually rendered the item. Measured 2026-08-02 —
    // emptying that <pre> left this host's prop-only assertions GREEN.
    const panes = document.body.querySelectorAll('[data-test="item-json"]');
    expect(panes.length).toBe(1);
    expect(panes[0].textContent).toContain('"id": "s1"');
  });
});

/**
 * Review 2026-11-04 ui__copywriter F1 — same-class sweep law for THIS page.
 *
 * The batch 89686327 converted six 'Nothing to play yet.' call-sites to the
 * catalog key library.nothingToPlay but left both onPlay sites here (and in
 * RecommendationsPage) as raw English — three pages routed the toast, two stayed
 * hardcoded. Both sites are routed now; these pins make a re-inline red.
 * Measured-from-red 2026-11-04: run against the pre-fix source, the count pin
 * failed (0 routed of 2) and the literal pin failed (raw sentence present).
 *
 * Source-scan form (house idiom, cf. BrowsePage.test.ts S09 block): the toast
 * fires only when resolvePlayable returns null or the call aborts mid-flight —
 * a mount-driving fixture for both branches would test the composable stub,
 * not the routing. The routing IS a source-level fact.
 *
 * S-ui-pages-08 (phlix-ui-pages-048) re-pinned the count: an EMPTY resolution
 * keeps the info copy, but a THROWN transport error now routes through
 * wireErrorLine with the generic library.unknownError copy — one nothingToPlay
 * site, one unknownError site. Measured-from-red 2026-12-03 at this lane's tip.
 */
describe('ExplorePage — nothingToPlay catalog routing (review ui__copywriter F1)', () => {
  const src = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), './ExplorePage.vue'),
    'utf8',
  );

  it('routes the empty-resolution toast through t(\'library.nothingToPlay\') (S-ui-pages-08 law)', () => {
    const routed = src.split("t('library.nothingToPlay')").length - 1;
    expect(routed).toBe(1);
  });

  it('routes the thrown-error arm through wireErrorLine with the generic catalog copy', () => {
    const errs = src.split("t('library.unknownError')").length - 1;
    expect(errs).toBe(1);
    expect(src).toContain('toasts.error(wireErrorLine(e, t(\'library.unknownError\'), config?.locale))');
  });

  it('carries no raw copy of the catalog sentence', () => {
    expect(src).not.toContain("'Nothing to play yet.'");
  });
});

/** A non-2xx JSON response — the shape `ApiClient.handleResponse` throws an
 *  `ApiError` (with `.body`) from. */
function stubFetchErrorBody(status: number, body: unknown): void {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, SIMILAR_PATH)) {
      return Promise.resolve({
        ok: false,
        status,
        headers: { get: () => 'application/json' } as unknown as Headers,
        json: async () => body,
        text: async () => JSON.stringify(body),
      } as unknown as Response);
    }
    return Promise.resolve(jsonResponse({ items: [] }));
  });
  vi.stubGlobal('fetch', fn);
}

// Wire-error survivor law (review ui__webux): the catch rendered the raw
// server `error` text as the EmptyState description. Registered codes now
// localize through the contracts catalog at the CONFIGURED locale; raw text
// never survives.
describe('ExplorePage — wire-error survivor law', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  it('localizes a code-carrying ApiError through the catalog', async () => {
    stubFetchErrorBody(503, { error: RAW, code: 'server.offline' });
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('description')).toBe(ERROR_MESSAGES.en['server.offline']);
    expect(w.text()).not.toContain('SQLSTATE');
  });

  it('honors the app-configured locale', async () => {
    stubFetchErrorBody(503, { error: RAW, code: 'server.offline' });
    const w = await mountPage({ query: { item: 'm1' }, config: { locale: 'de' } });
    await flushPromises();
    expect(w.findComponent(EmptyState).props('description')).toBe(ERROR_MESSAGES.de['server.offline']);
  });

  it('drops raw server text for a code-less ApiError (generic line)', async () => {
    stubFetchErrorBody(500, { error: RAW });
    const w = await mountPage({ query: { item: 'm1' } });
    await flushPromises();
    expect(w.findComponent(EmptyState).props('description')).toBeUndefined();
    expect(w.findComponent(EmptyState).props('title')).toBe('Couldn’t load similar items');
    expect(w.text()).not.toContain('SQLSTATE');
  });
});

/**
 * S-ui-pages-07 — phlix-ui-pages-032: the onPlay path gains real A→B supersede +
 * wire-abort control (usePlaySupersedator; BrowsePage's playController idiom).
 *
 * Race leg: both plays are SERIES items so resolvePlayable actually hits the wire
 * (GET /api/v1/media?parentId=…); the mock holds each parent's children pending
 * until the test releases them, in a chosen order. Fire A, fire B, let B resolve
 * first and A LAST: B navigates, A must not — the stale resolve loses both the
 * supersede guard and (in a wire-honest mock) its own aborted fetch.
 *
 * Abort leg: leaving the page mid-play aborts the in-flight request at the wire
 * (the composable disposes its controller with the component scope). The late
 * release must navigate nothing, and the swallow happens through the isAbort arm
 * (nothing supersedes it after unmount — stale() is false there), which is what
 * makes that arm a live path rather than the dead defense the finding named.
 */
describe('ExplorePage — play supersede + abort control (phlix-ui-pages-032)', () => {
  function seriesItem(id: string): MediaItem {
    return { id, name: `Series ${id}`, type: 'series', poster_url: null } as MediaItem;
  }
  function episodeItem(id: string): MediaItem {
    return {
      id,
      name: `Episode ${id}`,
      type: 'episode',
      poster_url: null,
      season_number: 1,
      episode_number: 1,
    } as MediaItem;
  }

  /**
   * Fetch stub gating every parentId children-load behind its own latch; the
   * fetch-level signal (the internal controller's, wired by ApiClient from the
   * caller's abort signal) rejects with an AbortError when aborted, mirroring
   * the real fetch contract.
   */
  function gatedFetch() {
    const gates = new Map<string, { promise: Promise<MediaItem[]>; release: (eps: MediaItem[]) => void }>();
    const fn = vi.fn((url: unknown, init?: { signal?: AbortSignal }) => {
      const u = typeof url === 'string' ? url : '';
      const parentId = /[?&]parentId=([^&]+)/.exec(u)?.[1];
      if (parentId) {
        let gate = gates.get(parentId);
        if (!gate) {
          let release!: (eps: MediaItem[]) => void;
          const promise = new Promise<MediaItem[]>((res) => {
            release = res;
          });
          gate = { promise, release };
          gates.set(parentId, gate);
        }
        const { promise } = gate;
        return new Promise<Response>((resolve, reject) => {
          promise.then((eps) => resolve(jsonResponse({ items: eps, total: eps.length })));
          const signal = init?.signal;
          if (signal) {
            const onAbort = (): void =>
              reject(Object.assign(new Error('The user aborted a request.'), { name: 'AbortError' }));
            if (signal.aborted) onAbort();
            else signal.addEventListener('abort', onAbort, { once: true });
          }
        });
      }
      if (isRoute(u, SIMILAR_PATH)) {
        return Promise.resolve(
          jsonResponse({
            items: [
              { id: 's1', title: 'Similar Movie 1', posterUrl: null, year: 2024, score: 0.85, reason: 'genre' },
              { id: 's2', title: 'Similar Movie 2', posterUrl: null, year: 2023, score: 0.72, reason: 'actor' },
            ],
          }),
        );
      }
      return Promise.resolve(jsonResponse({ items: [] }));
    });
    vi.stubGlobal('fetch', fn);
    return {
      release(parentId: string, eps: MediaItem[]): void {
        const gate = gates.get(parentId);
        if (!gate) throw new Error(`gatedFetch: no pending children load for parentId=${parentId}`);
        gate.release(eps);
      },
    };
  }

  it('a stale card-A resolve cannot navigate after card-B won', async () => {
    const harness = gatedFetch();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage({ router, query: { item: 'm1' } });
    await flushPromises();
    const grid = w.findComponent(MediaGrid);

    grid.vm.$emit('play', seriesItem('sA'));
    await flushPromises();
    grid.vm.$emit('play', seriesItem('sB'));
    await flushPromises();

    // B wins the wire first and navigates.
    harness.release('sB', [episodeItem('eB')]);
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'eB' } });

    // A lands LAST — superseded at the wire; its navigation must never fire.
    harness.release('sA', [episodeItem('eA')]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'eA' } });
  });

  it('a play in flight at unmount is aborted at the wire (isAbort arm is live)', async () => {
    const harness = gatedFetch();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage({ router, query: { item: 'm1' } });
    await flushPromises();

    w.findComponent(MediaGrid).vm.$emit('play', seriesItem('sA'));
    await flushPromises();
    w.unmount();
    await flushPromises();

    // Even a late arrival must not yank the user to the player after the page died.
    harness.release('sA', [episodeItem('eA')]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'eA' } });

    // The rejection is swallowed by the isAbort arm — nothing supersedes A after
    // unmount (stale() is false), so an arm that toasted would show up here.
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });
});

/**
 * S-ui-pages-08 / phlix-ui-pages-048: a THROWN play resolve (server failure,
 * offline) used to surface under the empty-resolve "nothing to play" info
 * copy — failures mislabeled as an empty library. The empty resolve keeps its
 * info toast; thrown errors now classify through `wireErrorLine`: an ApiError
 * with no registered `{error, code}` slot renders the generic catalog line
 * (raw server text dropped), a NetworkError renders its own friendly copy.
 */
describe('ExplorePage — play transport errors classify (S-ui-pages-08)', () => {
  function seriesItem(id: string): MediaItem {
    return { id, name: `Series ${id}`, type: 'series', poster_url: null } as MediaItem;
  }

  /** parentId children fetch fails per `mode`; the seed's similar rail loads. */
  function failChildrenFetch(mode: 'server' | 'network' | 'empty') {
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (/[?&]parentId=/.test(u)) {
        if (mode === 'server') {
          return Promise.resolve({
            ok: false,
            status: 500,
            headers: { get: () => 'application/json' },
            json: async () => ({ error: 'SQLSTATE[HY000] base table exploded' }),
            text: async () => 'SQLSTATE[HY000] base table exploded',
          } as unknown as Response);
        }
        if (mode === 'network') return Promise.reject(new TypeError('Failed to fetch'));
        return Promise.resolve(jsonResponse({ items: [], total: 0 }));
      }
      if (isRoute(u, SIMILAR_PATH)) {
        return Promise.resolve(
          jsonResponse({
            items: [
              { id: 's1', title: 'Similar Movie 1', posterUrl: null, year: 2024, score: 0.85, reason: 'genre' },
            ],
          }),
        );
      }
      return Promise.resolve(jsonResponse({ items: [] }));
    });
    vi.stubGlobal('fetch', fn);
    return fn;
  }

  async function playSeries(mode: 'server' | 'network' | 'empty') {
    failChildrenFetch(mode);
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage({ router, query: { item: 'm1' } });
    await flushPromises();
    w.findComponent(MediaGrid).vm.$emit('play', seriesItem('sX'));
    await flushPromises();
    return { push, toasts: useToastStore() };
  }

  it('server failure toasts the generic error line, never raw text or "nothing to play"', async () => {
    const { push, toasts } = await playSeries('server');
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sX' } });
    const errs = toasts.toasts.filter((t) => t.tone === 'error');
    expect(errs).toHaveLength(1);
    expect(errs[0].message).toMatch(/something went wrong/i);
    expect(errs[0].message).not.toContain('SQLSTATE');
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('offline failure toasts the friendly network copy as an error', async () => {
    const { push, toasts } = await playSeries('network');
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sX' } });
    expect(toasts.toasts.some((t) => t.tone === 'error' && /offline/i.test(t.message))).toBe(true);
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('an empty children resolve still routes the info "nothing to play" copy', async () => {
    const { push, toasts } = await playSeries('empty');
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sX' } });
    expect(toasts.toasts.some((t) => t.tone === 'info' && /nothing to play/i.test(t.message))).toBe(true);
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(false);
  });
});

// S-ui-pages-01 / phlix-ui-pages-005 — the `?item=` watcher refires load()
// while a previous selection's similar-items fetch may still be in flight.
// Without a generation stamp the slower response repaints the grid with the
// OLD seed's recommendations under the NEW seed's URL.
describe('ExplorePage — stale similar list supersede [S-ui-pages-01]', () => {
  function similarItem(id: string, title: string): SimilarItem {
    return { id, title, posterUrl: null, year: 2024, score: 0.9, reason: 'genre' };
  }

  it('discards a slower ?item= response after a newer one has painted', async () => {
    let releaseStale: (r: Response) => void = () => {};
    const stalePromise = new Promise<Response>((resolve) => { releaseStale = resolve; });
    vi.stubGlobal('fetch', vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, '/api/v1/media/m1/similar')) return stalePromise;
      if (isRoute(u, '/api/v1/media/m2/similar')) {
        return Promise.resolve(jsonResponse({ items: [similarItem('b1', 'Similar B1')] }));
      }
      return Promise.resolve(jsonResponse({ items: [] }));
    }));
    const router = makeRouter();
    const w = await mountPage({ router, query: { item: 'm1' } });
    await flushPromises(); // m1 parked in flight

    await router.push({ path: '/app/explore', query: { item: 'm2' } });
    await flushPromises();
    expect(w.findComponent(MediaGrid).props('items').map((i: MediaItem | undefined) => i?.name)).toEqual(['Similar B1']);

    releaseStale(jsonResponse({ items: [similarItem('a1', 'Similar A1')] }));
    await flushPromises();
    // The stale m1 arrival must not touch the grid — m2 owns it.
    expect(w.findComponent(MediaGrid).props('items').map((i: MediaItem | undefined) => i?.name)).toEqual(['Similar B1']);
  });

  it('a superseded REJECTION never surfaces an error over the newer result', async () => {
    let rejectStale: (e: Error) => void = () => {};
    const stalePromise = new Promise<Response>((_resolve, reject) => { rejectStale = reject; });
    vi.stubGlobal('fetch', vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, '/api/v1/media/m1/similar')) return stalePromise;
      if (isRoute(u, '/api/v1/media/m2/similar')) {
        return Promise.resolve(jsonResponse({ items: [similarItem('b1', 'Similar B1')] }));
      }
      return Promise.resolve(jsonResponse({ items: [] }));
    }));
    const router = makeRouter();
    const w = await mountPage({ router, query: { item: 'm1' } });
    await flushPromises();

    await router.push({ path: '/app/explore', query: { item: 'm2' } });
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists()).toBe(true);

    rejectStale(new Error('server error'));
    await flushPromises();
    // Grid still there; no wire-error EmptyState replaced it.
    expect(w.findComponent(MediaGrid).exists()).toBe(true);
    expect(w.text()).not.toContain('server error');
  });
});
