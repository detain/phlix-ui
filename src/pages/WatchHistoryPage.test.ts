/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import WatchHistoryPage from './WatchHistoryPage.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import { useProfileStore } from '../stores/useProfileStore';
import { useToastStore } from '../stores/useToastStore';
import type { PhlixAppConfig } from '../app/types';
import type { MediaItem } from '../types/media-item';
import type { ApiClient } from '../api/client';
import { ApiError, NetworkError } from '../api/errors';
import { DE_MESSAGES } from '../i18n/locales/de';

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

interface ProgressItem {
  id: string;
  progress: number;
  updated_at: string;
  media: MediaItem;
}

interface HistoryItem {
  id: string;
  media: MediaItem;
  progress: number;
  updated_at: string;
}

function makeClient(overrides: {
  historyItems?: HistoryItem[];
  progressItems?: ProgressItem[];
  error?: boolean;
} = {}) {
  const { historyItems = [], progressItems = [], error = false } = overrides;

  const get = vi.fn(async (endpoint: string) => {
    if (error) {
      throw new Error('server error');
    }
    if (endpoint.startsWith('/api/v1/me/history')) {
      return { items: historyItems };
    }
    if (endpoint.startsWith('/api/v1/me/progress')) {
      return { items: progressItems };
    }
    throw new Error(`unexpected GET ${endpoint}`);
  });

  const client = {
    get,
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  } as unknown as ApiClient;

  return { client, get };
}

function makeRouter(): Router {
  const stub = { template: '<div />' };
  const routes = [
    { path: '/app', name: 'browse', component: stub },
    { path: '/app/history', name: 'history', component: stub },
    { path: '/app/player/:id', name: 'player', component: stub },
    { path: '/app/media/:id', name: 'media', component: stub },
  ];
  return createRouter({ history: createMemoryHistory(), routes });
}

function mountPage(opts: {
  client?: ApiClient;
  config?: Partial<PhlixAppConfig>;
  router?: Router;
} = {}) {
  const router = opts.router ?? makeRouter();
  const config: PhlixAppConfig = { app: 'server', apiBase: '', ...opts.config };
  return mount(WatchHistoryPage, {
    props: { client: opts.client },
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

describe('WatchHistoryPage — renders', () => {
  it('shows spinner while loading', async () => {
    const get = vi.fn(() => new Promise(() => {}));
    const client = { get } as unknown as ApiClient;
    const w = mountPage({ client });
    await flushPromises();
    expect(w.findComponent(Spinner).exists()).toBe(true);
  });

  it('renders empty state when no history', async () => {
    const { client } = makeClient({ historyItems: [] });
    const w = mountPage({ client });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe('No watch history yet');
  });

  it('renders error state when API fails', async () => {
    const { client } = makeClient({ error: true });
    const w = mountPage({ client });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe("Couldn’t load watch history");
  });

  it('renders retry button on error', async () => {
    const { client } = makeClient({ error: true });
    const w = mountPage({ client });
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.find('button').exists()).toBe(true);
  });
});

describe('WatchHistoryPage — runtime minutes label (S-ui-pages-44)', () => {
  function historyRow(over: Partial<MediaItem> = {}): HistoryItem {
    return { id: 'h1', media: media(over), progress: 0, updated_at: '2026-07-09T10:00:00Z' };
  }
  async function metaText(client: ApiClient): Promise<string> {
    const w = mountPage({ client });
    await flushPromises();
    return w.find('.history-item__meta').text();
  }

  it('renders the spaced localized unit, not the bare "120m"', async () => {
    const { client } = makeClient({ historyItems: [historyRow()] });
    const text = await metaText(client);
    expect(text).toContain('120 min');
    expect(text).not.toContain('120m');
    expect(text).toContain('2024'); // year · unit separator leg still renders
  });

  it('resolves the one-category branch for a single-minute runtime', async () => {
    const { client } = makeClient({ historyItems: [historyRow({ runtime: 1 })] });
    expect(await metaText(client)).toContain('1 min');
  });

  it('omits the runtime segment when the source has no runtime', async () => {
    const { client } = makeClient({ historyItems: [historyRow({ runtime: null })] });
    const text = await metaText(client);
    expect(text).toBe('2024');
    expect(text).not.toContain('·');
  });

  it('localizes the unit through a host-supplied bundle (de: "Min.")', async () => {
    const { client } = makeClient({ historyItems: [historyRow()] });
    const w = mountPage({ client, config: { messages: DE_MESSAGES } });
    await flushPromises();
    expect(w.find('.history-item__meta').text()).toContain('120 Min.');
  });
});

describe('WatchHistoryPage — groups by date', () => {
  it('falls back to progress endpoint when history returns error', async () => {
    const progressItems: ProgressItem[] = [
      { id: 'p1', progress: 0.5, updated_at: '2026-07-09T10:00:00Z', media: media({ id: 'm1', name: 'Movie 1' }) },
      { id: 'p2', progress: 0.3, updated_at: '2026-07-08T10:00:00Z', media: media({ id: 'm2', name: 'Movie 2' }) },
    ];

    // History endpoint fails, progress succeeds
    const historyGet = vi.fn(async () => {
      throw new Error('server error');
    });
    const progressGet = vi.fn(async () => {
      return { items: progressItems };
    });

    const client = {
      get: vi.fn(async (endpoint: string) => {
        if (endpoint.startsWith('/api/v1/me/history')) return historyGet();
        if (endpoint.startsWith('/api/v1/me/progress')) return progressGet();
        throw new Error(`unexpected GET ${endpoint}`);
      }),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;

    const w = mountPage({ client });
    await flushPromises();

    // Should have called progress endpoint as fallback
    expect(progressGet).toHaveBeenCalled();
    // Should show items
    expect(w.findAll('.history-group')).toHaveLength(2);
  });

  it('filters progress > 0 items only', async () => {
    const progressItems: ProgressItem[] = [
      { id: 'p1', progress: 0.5, updated_at: '2026-07-09T10:00:00Z', media: media({ id: 'm1' }) },
      { id: 'p2', progress: 0, updated_at: '2026-07-09T11:00:00Z', media: media({ id: 'm2' }) }, // should be filtered
    ];
    // Create a client that throws for history (forcing fallback to progress)
    const historyGet = vi.fn(async () => {
      throw new Error('server error');
    });
    const progressGet = vi.fn(async () => {
      return { items: progressItems };
    });
    const client = {
      get: vi.fn(async (endpoint: string) => {
        if (endpoint.startsWith('/api/v1/me/history')) return historyGet();
        if (endpoint.startsWith('/api/v1/me/progress')) return progressGet();
        throw new Error(`unexpected GET ${endpoint}`);
      }),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mountPage({ client });
    await flushPromises();
    const items = w.findAll('.history-item');
    expect(items).toHaveLength(1);
  });

  it('displays Today and Yesterday labels correctly', async () => {
    // Use fixed dates that fall within the test execution
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const progressItems: ProgressItem[] = [
      { id: 'p1', progress: 0.5, updated_at: `${today}T10:00:00Z`, media: media({ id: 'm1' }) },
      { id: 'p2', progress: 0.3, updated_at: `${yesterday}T10:00:00Z`, media: media({ id: 'm2' }) },
    ];

    // Force the history endpoint to fail so we use the progress fallback
    const historyGet = vi.fn(async () => {
      throw new Error('server error');
    });
    const progressGet = vi.fn(async () => {
      return { items: progressItems };
    });

    const client = {
      get: vi.fn(async (endpoint: string) => {
        if (endpoint.startsWith('/api/v1/me/history')) return historyGet();
        if (endpoint.startsWith('/api/v1/me/progress')) return progressGet();
        throw new Error(`unexpected GET ${endpoint}`);
      }),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;

    const w = mountPage({ client });
    await flushPromises();

    const dates = w.findAll('.history-group__date').map((el) => el.text());
    expect(dates).toContain('Today');
    expect(dates).toContain('Yesterday');
  });
});

// S82 — watch history is scoped server-side to the ACTIVE PROFILE (the profile
// claim in the JWT filters /me/history + /me/progress). A real profile swap
// (epoch bump — id→different-id only, per useProfileStore) must drop the rows
// and re-read under the new scope; the previous profile's history never lingers.
describe('WatchHistoryPage — profile switch re-reads history (S82)', () => {
  function histItem(id: string, name: string): HistoryItem {
    return {
      id,
      media: media({ id, name }),
      progress: 0.5,
      updated_at: '2026-07-09T10:00:00Z',
    };
  }

  it('refetches history when the active profile changes', async () => {
    let read = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (!endpoint.startsWith('/api/v1/me/history')) throw new Error(`unexpected GET ${endpoint}`);
      read += 1;
      return { items: read === 1 ? [histItem('h1', 'P1 Row')] : [histItem('h9', 'P2 Row')] };
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage({ client });
    await flushPromises();
    expect(w.findAll('.history-item').map((n) => n.text().includes('P1 Row'))).toEqual([true]);

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2'; // a confirmed swap — epoch bumps
    await flushPromises();

    expect(get.mock.calls.filter(([e]) => String(e).startsWith('/api/v1/me/history'))).toHaveLength(2);
    const rows = w.findAll('.history-item');
    expect(rows).toHaveLength(1);
    expect(rows[0].text()).toContain('P2 Row'); // P1's row is gone
  });

  it('a same-profile re-activation does NOT refetch (no needless scope wipe)', async () => {
    const { client, get } = makeClient({ historyItems: [histItem('h1', 'Only Row')] });
    mountPage({ client });
    await flushPromises();
    const before = get.mock.calls.length;

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    // No second, different id — epoch stays put, so no reload fires.
    expect(get.mock.calls.length).toBe(before);
  });
});

/**
 * S-ui-pages-07 — phlix-ui-pages-032: WatchHistoryPage's onPlay gains the same
 * real A→B supersede + wire-abort control as the BrowsePage donor (now shared via
 * usePlaySupersedator). History rows carry SERIES media here, so Play resolves
 * through the wire (children load) — the fake client gates each parentId fetch
 * and honours the caller signal as its third argument, exactly as ApiClient
 * forwards it. Fire A, fire B, release B first and A last: only B navigates; A's
 * stale resolve is discarded. A play still in flight at unmount is aborted at the
 * wire — its late arrival navigates nothing, swallowed through the isAbort arm
 * (a live path, not theater).
 */
describe('WatchHistoryPage — play supersede + abort control (phlix-ui-pages-032)', () => {
  function seriesItem(id: string): MediaItem {
    return media({ id, name: `Series ${id}`, type: 'series' });
  }
  function episodeItem(id: string): MediaItem {
    return media({ id, name: `Episode ${id}`, type: 'episode', season_number: 1, episode_number: 1 });
  }
  function histRow(id: string, mediaItem: MediaItem): HistoryItem {
    return { id, media: mediaItem, progress: 0.5, updated_at: '2026-07-09T10:00:00Z' };
  }

  /** Fake client: history rows immediately, children loads gated per parentId. */
  function gatedClient(historyItems: HistoryItem[]) {
    const gates = new Map<string, { promise: Promise<MediaItem[]>; release: (eps: MediaItem[]) => void }>();
    const get = vi.fn((endpoint: string, _params?: unknown, signal?: AbortSignal) => {
      const parentId = /[?&]parentId=([^&]+)/.exec(endpoint)?.[1];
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
        return new Promise<unknown>((resolve, reject) => {
          promise.then((eps) => resolve({ items: eps, total: eps.length }));
          if (signal) {
            const onAbort = (): void =>
              reject(Object.assign(new Error('The user aborted a request.'), { name: 'AbortError' }));
            if (signal.aborted) onAbort();
            else signal.addEventListener('abort', onAbort, { once: true });
          }
        });
      }
      if (endpoint.startsWith('/api/v1/me/history')) {
        return Promise.resolve({ items: historyItems });
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    return {
      client,
      release(parentId: string, eps: MediaItem[]): void {
        const gate = gates.get(parentId);
        if (!gate) throw new Error(`gatedClient: no pending children load for parentId=${parentId}`);
        gate.release(eps);
      },
    };
  }

  function playButton(w: ReturnType<typeof mountPage>, row: number) {
    // Each history row renders [Play, Info]; the Play button is the first.
    return w.findAll('.history-item')[row].findAll('.history-item__btn')[0];
  }

  it('a stale card-A resolve cannot navigate after card-B won', async () => {
    const harness = gatedClient([histRow('ha', seriesItem('sA')), histRow('hb', seriesItem('sB'))]);
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ client: harness.client, router });
    await flushPromises();

    await playButton(w, 0).trigger('click'); // series A — children load stays pending
    await flushPromises();
    await playButton(w, 1).trigger('click'); // series B — supersedes A

    harness.release('sB', [episodeItem('eB')]);
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'eB' } });

    harness.release('sA', [episodeItem('eA')]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'eA' } });
  });

  it('a play in flight at unmount is aborted at the wire (isAbort arm is live)', async () => {
    const harness = gatedClient([histRow('ha', seriesItem('sA'))]);
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ client: harness.client, router });
    await flushPromises();

    await playButton(w, 0).trigger('click');
    await flushPromises();
    w.unmount();
    await flushPromises();

    // Late arrival after the page died: must not yank the user to the player.
    harness.release('sA', [episodeItem('eA')]);
    await flushPromises();
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'eA' } });

    // Nothing superseded A post-unmount (stale() is false) — the silent swallow
    // IS the isAbort arm executing on a real wire cancellation.
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });
});

/**
 * S-ui-pages-34 — phlix-ui-pages-046: the page must pass an explicit limit +
 * offset and offer a "load more" control, so history beyond the server's
 * default 50-row page is reachable. limit ships as 100 — the server's hard
 * PageLimit::MAX ceiling (the finding's "e.g. 200" would arrive CLAMPED to
 * 100 while a 200-step skipped every second block of rows unseen). The
 * history route echoes no total and its server-side pruning (deleted media,
 * rating cap) can shorten a full raw page, so exhaustion is decided by the
 * only honest signal that wire can carry: a page that adds nothing new.
 */
describe('WatchHistoryPage — limit + offset load-more (phlix-ui-pages-046)', () => {
  function histRow(id: string): HistoryItem {
    return {
      id,
      media: media({ id, name: `History ${id}` }),
      progress: 0.5,
      updated_at: '2026-07-09T10:00:00Z',
    };
  }

  /** Fake history endpoint keyed by the REQUESTED offset param; records the
   *  params map each call rode, so the stepping law is observable. A call
   *  WITHOUT params (the pre-fix shape) lands on the 'default' key — empty —
   *  which is exactly how these legs convict the parent's 50-cap. */
  function pagedClient(pages: Record<string, HistoryItem[]>) {
    const calls: Array<{ endpoint: string; params?: Record<string, string> }> = [];
    const get = vi.fn((endpoint: string, params?: Record<string, string>) => {
      if (!endpoint.startsWith('/api/v1/me/history')) {
        throw new Error(`unexpected GET ${endpoint}`);
      }
      calls.push({ endpoint, params });
      return Promise.resolve({ items: pages[params?.offset ?? 'default'] ?? [] });
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    return { client, calls };
  }

  function pagerButton(w: ReturnType<typeof mountPage>) {
    return w.find('.history-pager button');
  }

  const rowTitles = (w: ReturnType<typeof mountPage>) =>
    w.findAll('.history-item__title').map((n) => n.text());

  it('requests the first page with explicit limit + offset (wire no longer defaults to 50)', async () => {
    const { client, calls } = pagedClient({
      '0': [histRow('a1'), histRow('a2')],
      '100': [histRow('b1')],
      '200': [],
    });
    const w = mountPage({ client });
    await flushPromises();
    expect(calls).toHaveLength(1);
    expect(calls[0]!.params).toEqual({ limit: '100', offset: '0' });

    const btn = pagerButton(w);
    expect(btn.exists()).toBe(true);
    await btn.trigger('click');
    await flushPromises();
    expect(calls).toHaveLength(2);
    expect(calls[1]!.params).toEqual({ limit: '100', offset: '100' });

    // History beyond the first server page is now on screen.
    const titles = rowTitles(w);
    expect(titles).toContain('History a1');
    expect(titles).toContain('History b1');
  });

  it('load-more appends with NO duplicates when the server repeats a seen row', async () => {
    const { client } = pagedClient({
      '0': [histRow('a1'), histRow('a2')],
      // window overlap: a1 comes back already on screen next to one new row
      '100': [histRow('a1'), histRow('b1')],
      '200': [],
    });
    const w = mountPage({ client });
    await flushPromises();
    await pagerButton(w).trigger('click');
    await flushPromises();
    expect(rowTitles(w)).toEqual(['History a1', 'History a2', 'History b1']);
  });

  it('exhausted state shows the no-more note and fires no third request', async () => {
    const { client, calls } = pagedClient({ '0': [histRow('a1')], '100': [] });
    const w = mountPage({ client });
    await flushPromises();
    await pagerButton(w).trigger('click'); // the terminal page adds nothing new
    await flushPromises();

    expect(calls.map((c) => c.params?.offset)).toEqual(['0', '100']);
    expect(w.find('.history-pager__done').exists()).toBe(true);
    expect(pagerButton(w).exists()).toBe(false); // no control left to fire with
    expect(calls).toHaveLength(2); // and no third request was made
  });

  it('a profile swap resets the window: refetch at offset 0, rows replaced not appended', async () => {
    const { client, calls } = pagedClient({
      '0': [histRow('a1'), histRow('a2')],
      '100': [histRow('b1')],
      '200': [],
    });
    const w = mountPage({ client });
    await flushPromises();
    await pagerButton(w).trigger('click');
    await flushPromises();
    expect(w.findAll('.history-item')).toHaveLength(3);

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2'; // confirmed swap ⇒ the full-reset load()
    await flushPromises();

    expect(calls[calls.length - 1]!.params).toEqual({ limit: '100', offset: '0' });
    expect(rowTitles(w)).toEqual(['History a1', 'History a2']); // b1 dropped with the old scope
  });

  it('a failed page keeps the shown rows and retries the SAME window', async () => {
    const pages: Record<string, HistoryItem[]> = {
      '0': [histRow('a1')],
      '100': [histRow('b1')],
      '200': [],
    };
    let failNext = true;
    const calls: Array<{ params?: Record<string, string> }> = [];
    const get = vi.fn((endpoint: string, params?: Record<string, string>) => {
      if (!endpoint.startsWith('/api/v1/me/history')) {
        throw new Error(`unexpected GET ${endpoint}`);
      }
      calls.push({ params });
      if (params?.offset === '100' && failNext) {
        failNext = false;
        return Promise.reject(new Error('page 2 dropped'));
      }
      return Promise.resolve({ items: pages[params?.offset ?? 'default'] ?? [] });
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;

    const w = mountPage({ client });
    await flushPromises();
    await pagerButton(w).trigger('click');
    await flushPromises();

    // The rows survive the failed page; the error is inline, the control live.
    expect(rowTitles(w)).toEqual(['History a1']);
    expect(w.find('.history-pager__error').text()).toContain('page 2 dropped');
    expect(pagerButton(w).exists()).toBe(true);

    await pagerButton(w).trigger('click'); // retry ⇒ the SAME offset, not the next
    await flushPromises();
    expect(calls.map((c) => c.params?.offset)).toEqual(['0', '100', '100']);
    expect(rowTitles(w)).toEqual(['History a1', 'History b1']);
    expect(w.find('.history-pager__error').exists()).toBe(false);
  });
});

/**
 * S-ui-pages-08 / phlix-ui-pages-048 — the history rows resolve through the
 * injected client, so the failure arrives there directly as the typed client
 * error ApiClient throws for it (the same objects the fetch-level pages'
 * catches see). A failed children fetch must not borrow the empty-resolve
 * "nothing to play" info toast: errors classify through wireErrorLine into an
 * error toast (unregistered ApiError body → generic catalog line, raw server
 * text dropped; NetworkError → its friendly offline copy).
 */
describe('WatchHistoryPage — play transport errors classify (S-ui-pages-08)', () => {
  function seriesItem(id: string): MediaItem {
    return media({ id, name: `Series ${id}`, type: 'series' });
  }
  function histRow(id: string, mediaItem: MediaItem): HistoryItem {
    return { id, media: mediaItem, progress: 0.5, updated_at: '2026-07-09T10:00:00Z' };
  }

  /** Fake client: the history list loads; parentId children fetch per mode. */
  function childrenClient(mode: 'server' | 'network' | 'empty'): ApiClient {
    const get = vi.fn((endpoint: string) => {
      if (/[?&]parentId=/.test(endpoint)) {
        if (mode === 'server') {
          return Promise.reject(
            new ApiError('SQLSTATE[HY000] base table exploded', 500, {
              error: 'SQLSTATE[HY000] base table exploded',
            }),
          );
        }
        if (mode === 'network') return Promise.reject(new NetworkError());
        return Promise.resolve({ items: [], total: 0 });
      }
      if (endpoint.startsWith('/api/v1/me/history')) {
        return Promise.resolve({ items: [histRow('ha', seriesItem('sA'))] });
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    return {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
  }

  function playButton(w: ReturnType<typeof mountPage>) {
    // Each history row renders [Play, Info]; the Play button is the first.
    return w.findAll('.history-item')[0].findAll('.history-item__btn')[0];
  }

  async function playSeries(mode: 'server' | 'network' | 'empty') {
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage({ client: childrenClient(mode), router });
    await flushPromises();
    await playButton(w).trigger('click');
    await flushPromises();
    return { push, toasts: useToastStore() };
  }

  it('server failure toasts the generic error line, never raw text or "nothing to play"', async () => {
    const { push, toasts } = await playSeries('server');
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sA' } });
    const errs = toasts.toasts.filter((t) => t.tone === 'error');
    expect(errs).toHaveLength(1);
    expect(errs[0].message).toMatch(/something went wrong/i);
    expect(errs[0].message).not.toContain('SQLSTATE');
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('offline failure toasts the friendly network copy as an error', async () => {
    const { push, toasts } = await playSeries('network');
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sA' } });
    expect(toasts.toasts.some((t) => t.tone === 'error' && /offline/i.test(t.message))).toBe(true);
    expect(toasts.toasts.some((t) => /nothing to play/i.test(t.message))).toBe(false);
  });

  it('an empty children resolve still routes the info "nothing to play" copy', async () => {
    const { push, toasts } = await playSeries('empty');
    expect(push).not.toHaveBeenCalledWith({ name: 'player', params: { id: 'sA' } });
    expect(toasts.toasts.some((t) => t.tone === 'info' && /nothing to play/i.test(t.message))).toBe(true);
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(false);
  });
});
