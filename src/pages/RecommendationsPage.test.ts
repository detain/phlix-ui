/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { nextTick } from 'vue';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount, flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import RecommendationsPage from './RecommendationsPage.vue';
import { isRoute } from '../test/route-match';
import MediaGrid from '../components/MediaGrid.vue';
import MetadataMatchModal from '../components/MetadataMatchModal.vue';
import ItemDataInspector from '../components/ItemDataInspector.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useProfileStore } from '../stores/useProfileStore';
import type { MediaItem } from '../types/media-item';
import type { PhlixAppConfig } from '../app/types';

/**
 * The exact route the because-you-watched engine is read through
 * (`api/recommendations.ts:69`).
 *
 * S193: matched with {@link isRoute} (pathname must END WITH this) rather than
 * `u.includes('/recommendations')`, which also matches
 * `/api/v1/me/recommendations-MUTATED` — and, being only a fragment, would
 * equally have matched an unrelated `/recommendations` route on any prefix.
 * `endsWith`, not `===`, because the media base legitimately prefixes the path on
 * the hub.
 */
const RECOMMENDATIONS_PATH = '/api/v1/me/recommendations';

/** User recommendation from the because-you-watched engine (mirrors @phlix/contracts). */
interface UserRecommendation {
  id: string;
  title: string;
  posterUrl: string | null;
  year: number | null;
  score: number;
  reason: 'because_you_watched';
  computedAt: string;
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

function stubFetch(opts: { recommendations?: UserRecommendation[]; error?: boolean } = {}) {
  const recommendations = opts.recommendations ?? [
    { id: 'r1', title: 'Rec Movie 1', posterUrl: null, year: 2024, score: 0.85, reason: 'because_you_watched', computedAt: '2026-07-09T00:00:00Z' },
    { id: 'r2', title: 'Rec Movie 2', posterUrl: null, year: 2023, score: 0.72, reason: 'because_you_watched', computedAt: '2026-07-09T00:00:00Z' },
  ];
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, RECOMMENDATIONS_PATH)) {
      if (opts.error) return Promise.reject(new Error('server error'));
      return Promise.resolve(jsonResponse({ recommendations }));
    }
    return Promise.resolve(jsonResponse({ recommendations: [] }));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

function makeRouter(): Router {
  const stub = { template: '<div />' };
  const routes = [
    { path: '/app', name: 'browse', component: stub },
    { path: '/app/recommendations', name: 'recommendations', component: stub },
    { path: '/app/player/:id', name: 'player', component: stub },
    { path: '/app/media/:id', name: 'media', component: stub },
  ];
  return createRouter({ history: createMemoryHistory(), routes });
}

function mountPage(opts: { config?: Partial<PhlixAppConfig>; router?: Router } = {}) {
  const router = opts.router ?? makeRouter();
  const config: PhlixAppConfig = { app: 'server', apiBase: '', ...opts.config };
  return mount(RecommendationsPage, {
    global: {
      plugins: [router],
      provide: { apiBase: config.apiBase, phlixConfig: config },
    },
  });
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

describe('RecommendationsPage — renders', () => {
  it('shows spinner while loading', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    const w = mountPage();
    await flushPromises();
    expect(w.findComponent(Spinner).exists()).toBe(true);
  });

  it('renders MediaGrid with items when loaded', async () => {
    stubFetch();
    const w = mountPage();
    await flushPromises();
    expect(w.findComponent(MediaGrid).exists()).toBe(true);
    expect(w.findComponent(MediaGrid).props('items').length).toBeGreaterThan(0);
  });

  it('renders empty state when no recommendations', async () => {
    stubFetch({ recommendations: [] });
    const w = mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('No recommendations yet');
  });

  it('renders error state when API fails', async () => {
    stubFetch({ error: true });
    const w = mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe("Couldn’t load recommendations");
  });

  it('renders retry button on error', async () => {
    stubFetch({ error: true });
    const w = mountPage();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.find('button').exists()).toBe(true);
  });
});

describe('RecommendationsPage — converts UserRecommendation to MediaItem', () => {
  it('maps UserRecommendation fields correctly', async () => {
    const recommendations: UserRecommendation[] = [
      { id: 'r1', title: 'Test Rec', posterUrl: 'https://img.jpg', year: 2024, score: 0.9, reason: 'because_you_watched', computedAt: '2026-07-09T00:00:00Z' },
    ];
    stubFetch({ recommendations });
    const w = mountPage();
    await flushPromises();
    const gridItems = w.findComponent(MediaGrid).props('items') as Array<{ id: string; name: string; poster_url: string | null; year: number | null }>;
    expect(gridItems[0].id).toBe('r1');
    expect(gridItems[0].name).toBe('Test Rec');
    expect(gridItems[0].poster_url).toBe('https://img.jpg');
    expect(gridItems[0].year).toBe(2024);
  });
});

// S15 — the admin ⋯-menu "Edit metadata" / "Explore item data" actions must
// produce visible UI here too (this page previously had NO metadata modal wired).
describe('RecommendationsPage — Edit metadata / Explore item data (S15)', () => {
  async function mountAdmin() {
    const auth = useAuthStore();
    auth.user = { id: 'admin', is_admin: true } as unknown as (typeof auth)['user'];
    stubFetch();
    const w = mountPage();
    await flushPromises();
    return w;
  }

  it('@edit-metadata from the grid → opens the MetadataMatchModal', async () => {
    const w = await mountAdmin();
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    expect(modal.props('modelValue')).toBe(false);

    w.findComponent(MediaGrid).vm.$emit('edit-metadata', { id: 'r1', name: 'Rec Movie 1' } as MediaItem);
    await flushPromises();
    expect(modal.props('modelValue')).toBe(true);
    expect((modal.props('item') as MediaItem).id).toBe('r1');
  });

  it('@refresh from the grid (⋯-menu "Match metadata") → opens the MetadataMatchModal', async () => {
    const w = await mountAdmin();
    const modal = w.findComponent(MetadataMatchModal);
    expect(modal.exists()).toBe(true);
    expect(modal.props('modelValue')).toBe(false);

    w.findComponent(MediaGrid).vm.$emit('refresh', { id: 'r1', name: 'Rec Movie 1' } as MediaItem);
    await flushPromises();
    expect(modal.props('modelValue')).toBe(true);
    expect((modal.props('item') as MediaItem).id).toBe('r1');
  });

  it('@explore-data from the grid → opens the read-only ItemDataInspector', async () => {
    const w = await mountAdmin();
    const inspector = w.findComponent(ItemDataInspector);
    expect(inspector.exists()).toBe(true);
    expect(inspector.props('modelValue')).toBe(false);

    // Non-inertness control: nothing is teleported before the action, so the
    // post-action DOM assertion below cannot be satisfied by a leftover mount.
    expect(document.body.querySelectorAll('[data-test="item-json"]').length).toBe(0);

    w.findComponent(MediaGrid).vm.$emit('explore-data', { id: 'r1', name: 'Rec Movie 1' } as MediaItem);
    await flushPromises();
    expect(inspector.props('modelValue')).toBe(true);
    expect((inspector.props('item') as MediaItem).id).toBe('r1');
    // The AC is "produces VISIBLE UI", not "sets a prop": assert the inspector's
    // teleported JSON pane actually rendered the item. Measured 2026-08-02 —
    // emptying that <pre> left this host's prop-only assertions GREEN.
    const panes = document.body.querySelectorAll('[data-test="item-json"]');
    expect(panes.length).toBe(1);
    expect(panes[0].textContent).toContain('"id": "r1"');
  });
});

/**
 * Review 2026-11-04 ui__copywriter F1 — same-class sweep law for THIS page.
 *
 * Mirror of the ExplorePage pin: 89686327 left both onPlay toast sites here raw
 * while routing the WatchHistory/Browse/MediaDetail siblings. Both are routed
 * to library.nothingToPlay now; a re-inline reddens these pins (measured on the
 * pre-fix source: 0 routed / literal present).
 *
 * S-ui-pages-08 (phlix-ui-pages-048) re-pinned the count: an EMPTY resolution
 * keeps the info copy, but a THROWN transport error now routes through
 * wireErrorLine with the generic library.unknownError copy. Measured-from-red
 * 2026-12-03 at this lane's tip.
 */
describe('RecommendationsPage — nothingToPlay catalog routing (review ui__copywriter F1)', () => {
  const src = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), './RecommendationsPage.vue'),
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

/**
 * S-ui-pages-07 — phlix-ui-pages-032: RecommendationsPage's onPlay gains the same
 * real A→B supersede + wire-abort control as its BrowsePage donor (now shared via
 * usePlaySupersedator). Series cards resolve through the wire (children load), so
 * the race is observable: fire A, fire B, release B first and A last — B wins the
 * navigation, A's stale resolve must be discarded. And a play still in flight when
 * the page unmounts is aborted at the wire; its late arrival navigates nothing,
 * swallowed through the isAbort arm (live, not theater).
 */
describe('RecommendationsPage — play supersede + abort control (phlix-ui-pages-032)', () => {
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

  /** Children loads latch per parentId; an aborted fetch rejects AbortError. */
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
      if (isRoute(u, RECOMMENDATIONS_PATH)) {
        return Promise.resolve(
          jsonResponse({
            recommendations: [
              { id: 'r1', title: 'Rec Movie 1', posterUrl: null, year: 2024, score: 0.85, reason: 'because_you_watched', computedAt: '2026-07-09T00:00:00Z' },
              { id: 'r2', title: 'Rec Movie 2', posterUrl: null, year: 2023, score: 0.72, reason: 'because_you_watched', computedAt: '2026-07-09T00:00:00Z' },
            ],
          }),
        );
      }
      return Promise.resolve(jsonResponse({ recommendations: [] }));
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
    const w = mountPage({ router });
    await flushPromises();
    const grid = w.findComponent(MediaGrid);

    grid.vm.$emit('play', seriesItem('sA'));
    await flushPromises();
    grid.vm.$emit('play', seriesItem('sB'));
    await flushPromises();

    harness.release('sB', [episodeItem('eB')]);
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'eB' } });

    harness.release('sA', [episodeItem('eA')]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'eA' } });
  });

  it('a play in flight at unmount is aborted at the wire (isAbort arm is live)', async () => {
    const harness = gatedFetch();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
    await flushPromises();

    w.findComponent(MediaGrid).vm.$emit('play', seriesItem('sA'));
    await flushPromises();
    w.unmount();
    await flushPromises();

    harness.release('sA', [episodeItem('eA')]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'eA' } });

    // Nothing supersedes A after unmount (stale() is false) — the swallow is the
    // isAbort arm's doing; a theater-free proof the arm is a real path.
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });
});

/**
 * S-ui-pages-08 / phlix-ui-pages-048: companion to the ExplorePage legs — a
 * THROWN play resolve (server failure, offline) no longer borrows the empty
 * resolve's "nothing to play" info copy. Empty keeps info; thrown errors
 * classify through `wireErrorLine` (unregistered ApiError body → generic
 * catalog line with raw server text dropped; NetworkError → its friendly
 * offline copy), matching the page's toasts.error(wireErrorLine(...)) catch.
 */
describe('RecommendationsPage — play transport errors classify (S-ui-pages-08)', () => {
  function seriesItem(id: string): MediaItem {
    return { id, name: `Series ${id}`, type: 'series', poster_url: null } as MediaItem;
  }

  /** parentId children fetch fails per `mode`; the recommendations rail loads. */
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
      if (isRoute(u, RECOMMENDATIONS_PATH)) {
        return Promise.resolve(
          jsonResponse({
            recommendations: [
              { id: 'r1', title: 'Rec Movie 1', posterUrl: null, year: 2024, score: 0.85, reason: 'because_you_watched', computedAt: '2026-07-09T00:00:00Z' },
            ],
          }),
        );
      }
      return Promise.resolve(jsonResponse({ recommendations: [] }));
    });
    vi.stubGlobal('fetch', fn);
    return fn;
  }

  async function playSeries(mode: 'server' | 'network' | 'empty') {
    failChildrenFetch(mode);
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ router });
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

// --- S-pages-034 (ui-pages-043): epoch watcher + loadGen on the recommendations
// load. /api/v1/me/recommendations is derived from the ACTIVE PROFILE's watch
// history (S79-S81), yet this page had no epoch watcher at all and its load()
// had no generation guard: a UserMenu-gate switch kept painting the previous
// member's "Because you watched" cards until remount, and the mount-era request
// could settle AFTER the switch's reload and repaint it (last-settle-wins).

function recRow(id: string, title: string): UserRecommendation {
  return { id, title, posterUrl: null, year: 2024, score: 0.9, reason: 'because_you_watched', computedAt: '2026-07-09T00:00:00Z' };
}

describe('RecommendationsPage — profile switch re-reads the grid [S-pages-034]', () => {
  it('a profile switch drops the old rows and refetches under the new scope', async () => {
    let call = 0;
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (!isRoute(u, RECOMMENDATIONS_PATH)) return Promise.resolve(jsonResponse({ recommendations: [] }));
      call += 1;
      return Promise.resolve(
        jsonResponse({ recommendations: call === 1 ? [recRow('a', 'P1 Rec')] : [recRow('b', 'P2 Rec')] }),
      );
    });
    vi.stubGlobal('fetch', fn);
    const w = mountPage();
    await flushPromises();
    expect((w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.name)).toEqual(['P1 Rec']);

    const profiles = useProfileStore();
    // Boot adoption (null → id) never bumps the epoch (useProfileStore law).
    profiles.activeProfileId = 'p1';
    await nextTick();
    expect(call).toBe(1);
    // A real id → different-id switch bumps it.
    profiles.activeProfileId = 'p2';
    await flushPromises();

    expect(call).toBe(2);
    // No stale card survives the switch.
    expect((w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.name)).toEqual(['P2 Rec']);
    w.unmount();
  });

  it('a late old-profile response cannot repaint the grid after the switch (loadGen)', async () => {
    let releaseFirst: (body: unknown) => void = () => {};
    let call = 0;
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (!isRoute(u, RECOMMENDATIONS_PATH)) return Promise.resolve(jsonResponse({ recommendations: [] }));
      call += 1;
      if (call === 1) {
        return new Promise((resolve) => {
          releaseFirst = resolve;
        });
      }
      return Promise.resolve(jsonResponse({ recommendations: [recRow('b', 'P2 Rec')] }));
    });
    vi.stubGlobal('fetch', fn);
    const w = mountPage();
    await flushPromises();

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();
    expect((w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.name)).toEqual(['P2 Rec']);

    // The mount-era (p1) request settles LAST: the generation stamp must discard
    // it, so the previous profile's card never reaches the grid.
    releaseFirst(jsonResponse({ recommendations: [recRow('a', 'P1 Rec')] }));
    await flushPromises();
    expect((w.findComponent(MediaGrid).props('items') as MediaItem[]).map((i) => i.name)).toEqual(['P2 Rec']);
    w.unmount();
  });

  it('a same-profile re-activation does NOT refetch (no needless scope wipe)', async () => {
    const fn = stubFetch();
    const w = mountPage();
    await flushPromises();
    const before = fn.mock.calls.length;

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    // No second, different id — epoch stays put, so no reload fires.
    expect(fn.mock.calls.length).toBe(before);
    w.unmount();
  });
});
