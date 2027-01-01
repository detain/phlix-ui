/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import AudiobooksPage from './AudiobooksPage.vue';
import { isRoute } from '../test/route-match';
import type { AudiobookListItem } from '../types/audiobook';

/**
 * The exact list route `AudiobooksPage.vue:38` requests.
 *
 * S193: matched with {@link isRoute} — pathname (query stripped) must END WITH
 * this — because `u.includes('/api/v1/audiobooks')` also matches
 * `/api/v1/audiobooks-MUTATED`, so the stub answered a route that would 404 and
 * the endpoint assertion agreed. `endsWith`, not `===`: the media base
 * legitimately prefixes the path on the hub.
 */
const LIST_PATH = '/api/v1/audiobooks';

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function audiobook(over: Partial<AudiobookListItem> = {}): AudiobookListItem {
  return {
    id: 'a1',
    name: 'Project Hail Mary',
    type: 'audiobook',
    metadata: { author: 'Andy Weir', narrator: 'Ray Porter', duration_ms: 3600_000 },
    cover_url: null,
    ...over,
  };
}

function stubFetch(opts: { audiobooks?: AudiobookListItem[]; error?: boolean; hang?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (opts.hang) return new Promise<Response>(() => {});
    if (isRoute(u, LIST_PATH)) {
      if (opts.error) return Promise.reject(new Error('audiobooks down'));
      return Promise.resolve(jsonResponse({ audiobooks: opts.audiobooks ?? [audiobook()] }));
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
      { path: '/app/audiobooks', name: 'audiobooks', component: stub },
      { path: '/app/audiobooks/:id', name: 'audiobook-detail', component: stub },
    ],
  });
}

function mountPage(router: Router): VueWrapper {
  return mount(AudiobooksPage, {
    global: {
      plugins: [router],
      provide: { apiBase: '' },
      stubs: { Icon: { template: '<span class="icon" />' } },
    },
  });
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

import { ERROR_MESSAGES } from '../i18n/errors';

describe('AudiobooksPage — states', () => {
  it('loads audiobooks on mount from GET /api/v1/audiobooks and renders a card', async () => {
    const fetchFn = stubFetch({ audiobooks: [audiobook({ name: 'The Martian' })] });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(isRoute(fetchFn.mock.calls[0][0], LIST_PATH)).toBe(true);
    const cards = w.findAll('.audiobook-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].text()).toContain('The Martian');
    w.unmount();
  });

  it('shows the loading skeleton while the request is in flight', async () => {
    stubFetch({ hang: true });
    const w = mountPage(makeRouter());
    await Promise.resolve();
    expect(w.find('.audiobooks-page__loading').exists()).toBe(true);
    expect(w.find('.audiobook-card').exists()).toBe(false);
    w.unmount();
  });

  it('shows the empty state when there are no audiobooks', async () => {
    stubFetch({ audiobooks: [] });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.audiobooks-page__empty').exists()).toBe(true);
    expect(w.text()).toContain('No audiobooks found');
    w.unmount();
  });

  it('shows the error state when the load fails', async () => {
    stubFetch({ error: true });
    const w = mountPage(makeRouter());
    await flushPromises();
    const err = w.find('.audiobooks-page__error');
    expect(err.exists()).toBe(true);
    // S-pages-016 (ui-pages-020): a non-ApiError failure now renders its own
    // message through wireErrorLine (arm 3) instead of the flattened constant —
    // the same shape the BooksPage twin pins.
    expect(err.text()).toContain('audiobooks down');
    w.unmount();
  });
});

describe('AudiobooksPage — navigation', () => {
  it('navigates to audiobook-detail with the id when a card is clicked', async () => {
    stubFetch({ audiobooks: [audiobook({ id: 'a42', name: 'Recursion' })] });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage(router);
    await flushPromises();
    await w.find('.audiobook-card').trigger('click');
    expect(push).toHaveBeenCalledWith({ name: 'audiobook-detail', params: { id: 'a42' } });
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// S-ui-pages-33 (phlix-ui-pages-025) — the grid pages the `library_id` form of
// the endpoint with a working pager. Additive block only; the describe groups
// above pin the pre-existing (legacy-fallback) behavior byte-for-byte. The
// fetch-order contract they rely on — the audiobooks route being called BEFORE
// the libraries route — is itself re-pinned below and by bootstrap() in the page.
// ---------------------------------------------------------------------------

/** Page size the endpoint clamps at — MUSIC_PAGE_SIZE (= server PageLimit::MAX). */
const UP_G33_PAGE = 100;

/** An audiobook-type library row as GET /api/v1/libraries ships it. */
function upG33Lib(id: string, name: string, itemCount: number) {
  return { id, name, type: 'audiobook', item_count: itemCount };
}

function upG33SearchParams(url: unknown): URLSearchParams {
  return new URL(String(url), 'http://localhost').searchParams;
}

interface UpG33Opts {
  libraries?: ReturnType<typeof upG33Lib>[];
  librariesFail?: boolean;
  /** Offset whose paged request rejects (simulates one failed page). */
  failOffset?: string;
}

/**
 * Stub answering BOTH routes: the paged audiobooks form (library_id+limit+offset)
 * serving a 250-row 'lib1' / 40-row 'lib2' fixture, and the libraries listing.
 * The unscoped probe (no library_id — the legacy branch) answers one row so the
 * degrade pin can show exactly what the fallback renders.
 */
function stubPagedFetch(opts: UpG33Opts = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, '/api/v1/libraries')) {
      if (opts.librariesFail) return Promise.reject(new Error('libraries down'));
      return Promise.resolve(jsonResponse({ libraries: opts.libraries ?? [upG33Lib('lib1', 'Audiobooks A', 250)] }));
    }
    if (isRoute(u, LIST_PATH)) {
      const params = upG33SearchParams(u);
      const off = params.get('offset') ?? '0';
      if (opts.failOffset !== undefined && off === opts.failOffset && params.get('library_id') !== null) {
        return Promise.reject(new Error('page down'));
      }
      const libId = params.get('library_id');
      if (libId === null) {
        return Promise.resolve(jsonResponse({ audiobooks: [audiobook({ id: 'x1', name: 'Legacy Probe' })], limit: UP_G33_PAGE, offset: 0 }));
      }
      const totalRows = libId === 'lib2' ? 40 : 250;
      const count = Math.max(0, Math.min(UP_G33_PAGE, totalRows - Number(off)));
      return Promise.resolve(jsonResponse({
        audiobooks: Array.from({ length: count }, (_, i) => audiobook({ id: `${libId}-a${Number(off) + i}`, name: `Audiobook ${libId} ${Number(off) + i}` })),
        limit: UP_G33_PAGE,
        offset: Number(off),
      }));
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/** The audiobooks-route fetch calls, in issue order. */
function upG33BookCalls(fetchFn: ReturnType<typeof stubPagedFetch>): unknown[][] {
  return fetchFn.mock.calls.filter((c: unknown[]) => isRoute(c[0], LIST_PATH));
}

describe('AudiobooksPage — S-ui-pages-33: paged library_id listing + pager', () => {
  it('issues the audiobooks probe before the libraries listing (fetch-order contract)', async () => {
    const fetchFn = stubPagedFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(isRoute(fetchFn.mock.calls[0][0], LIST_PATH)).toBe(true);
    expect(isRoute(fetchFn.mock.calls[1][0], '/api/v1/libraries')).toBe(true);
    w.unmount();
  });

  it('the rendered grid request carries library_id + limit + offset', async () => {
    const fetchFn = stubPagedFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    const calls = upG33BookCalls(fetchFn);
    const last = upG33SearchParams(calls[calls.length - 1][0]);
    expect(last.get('library_id')).toBe('lib1');
    expect(last.get('limit')).toBe(String(UP_G33_PAGE));
    expect(last.get('offset')).toBe('0');
    expect(w.find('[data-pager="audiobooks"]').exists()).toBe(true);
    w.unmount();
  });

  it('initial DOM is bounded by the page size (the unscoped dump never renders)', async () => {
    const fetchFn = stubPagedFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.findAll('.audiobook-card')).toHaveLength(UP_G33_PAGE);
    void fetchFn;
    w.unmount();
  });

  it('next/prev drive scoped offset requests and stay inside range', async () => {
    const fetchFn = stubPagedFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    await w.find('[data-pager="audiobooks"] [data-nav="next"]').trigger('click');
    await flushPromises();
    let calls = upG33BookCalls(fetchFn);
    expect(upG33SearchParams(calls[calls.length - 1][0]).get('offset')).toBe('100');
    expect(w.findAll('.audiobook-card')).toHaveLength(UP_G33_PAGE);
    await w.find('[data-pager="audiobooks"] [data-nav="last"]').trigger('click');
    await flushPromises();
    calls = upG33BookCalls(fetchFn);
    expect(upG33SearchParams(calls[calls.length - 1][0]).get('offset')).toBe('200');
    expect(w.findAll('.audiobook-card')).toHaveLength(50);
    await w.find('[data-pager="audiobooks"] [data-nav="prev"]').trigger('click');
    await flushPromises();
    calls = upG33BookCalls(fetchFn);
    expect(upG33SearchParams(calls[calls.length - 1][0]).get('offset')).toBe('100');
    w.unmount();
  });

  it('the library selector re-pages at offset 0 of the chosen library', async () => {
    const fetchFn = stubPagedFetch({ libraries: [upG33Lib('lib1', 'Audiobooks A', 250), upG33Lib('lib2', 'Audiobooks B', 40)] });
    const w = mountPage(makeRouter());
    await flushPromises();
    const select = w.find('[data-testid="audiobooks-library"]');
    expect(select.exists()).toBe(true);
    await select.setValue('lib2');
    await flushPromises();
    const calls = upG33BookCalls(fetchFn);
    const last = upG33SearchParams(calls[calls.length - 1][0]);
    expect(last.get('library_id')).toBe('lib2');
    expect(last.get('offset')).toBe('0');
    expect(w.findAll('.audiobook-card')).toHaveLength(40);
    w.unmount();
  });

  it('a failed page keeps the shown rows and the pager (donor discipline)', async () => {
    const fetchFn = stubPagedFetch({ failOffset: '100' });
    const w = mountPage(makeRouter());
    await flushPromises();
    await w.find('[data-pager="audiobooks"] [data-nav="next"]').trigger('click');
    await flushPromises();
    expect(w.findAll('.audiobook-card')).toHaveLength(UP_G33_PAGE);
    expect(w.find('[data-pager="audiobooks"]').exists()).toBe(true);
    const banner = w.findAll('.audiobooks-page__error');
    expect(banner.some((b) => b.text().includes('page down'))).toBe(true);
    void fetchFn;
    w.unmount();
  });

  it('degrades to the legacy unscoped listing when the libraries endpoint fails', async () => {
    const fetchFn = stubPagedFetch({ librariesFail: true });
    const w = mountPage(makeRouter());
    await flushPromises();
    const calls = upG33BookCalls(fetchFn);
    expect(calls).toHaveLength(1);
    expect(upG33SearchParams(calls[0][0]).get('library_id')).toBeNull();
    expect(w.findAll('.audiobook-card')).toHaveLength(1);
    expect(w.text()).toContain('Legacy Probe');
    expect(w.find('[data-pager="audiobooks"]').exists()).toBe(false);
    expect(w.find('[data-testid="audiobooks-library"]').exists()).toBe(false);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// S-pages-016 (phlix-ui__pages::S-pages-016, findings ui-pages-020) — the
// wire-error classification + retry pair the BooksPage twin ships (its
// S-ui-pages-18 block): a registered wire code localizes instead of the raw
// server text, BOTH failure arms carry a retry Button, and the banner retry
// re-issues the FAILED page offset (goToOffset's equal-offset guard makes the
// re-fetch path otherwise unreachable — the docblock promised a retry the
// page never shipped).
// ---------------------------------------------------------------------------

/** A 401 carrying a registered wire code — ApiClient rejects with an ApiError. */
function authRejected(): Response {
  return {
    ok: false,
    status: 401,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => ({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
    text: async () => JSON.stringify({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
  } as unknown as Response;
}

describe('S-pages-016: wire-error classification + retry affordance (ui-pages-020)', () => {
  it('a 401 on the bootstrap probe renders the classified line with a retry — a failed list is never the empty shelf', async () => {
    vi.stubGlobal('fetch', vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, '/api/v1/libraries')) return Promise.resolve(jsonResponse({ libraries: [] }));
      if (isRoute(u, LIST_PATH)) return Promise.resolve(authRejected());
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    }));
    const w = mountPage(makeRouter());
    await flushPromises();
    const err = w.find('.audiobooks-page__error');
    expect(err.exists()).toBe(true);
    expect(err.attributes('role')).toBe('alert');
    expect(err.text()).toContain(ERROR_MESSAGES.en['auth.required']);
    expect(err.text()).not.toContain('SQLSTATE');
    // The takeover arm (nothing loaded) carries the retry Button.
    expect(w.find('[data-testid="audiobooks-retry"]').exists()).toBe(true);
    expect(w.find('.audiobooks-page__empty').exists()).toBe(false);
    w.unmount();
  });

  it('the banner retry re-issues the FAILED page offset, not page one', async () => {
    const fetchFn = stubPagedFetch({ failOffset: '100' });
    const w = mountPage(makeRouter());
    await flushPromises();
    await w.find('[data-pager="audiobooks"] [data-nav="next"]').trigger('click');
    await flushPromises();
    // The banner arm (rows already shown) carries its own retry Button.
    const banner = w.find('.audiobooks-page__error');
    expect(banner.exists()).toBe(true);
    const before = upG33BookCalls(fetchFn).length;
    await banner.find('[data-testid="audiobooks-retry"]').trigger('click');
    await flushPromises();
    const calls = upG33BookCalls(fetchFn);
    // The retry re-issued the FAILED page (not page one) — the stub keeps that
    // offset failing, so the signal stays visible (failed != silent truncation).
    expect(calls.length).toBe(before + 1);
    const params = upG33SearchParams(calls[calls.length - 1]![0]);
    expect(params.get('offset')).toBe('100');
    expect(params.get('library_id')).toBe('lib1');
    expect(w.find('.audiobooks-page__error').text()).toContain('page down');
    w.unmount();
  });
});
