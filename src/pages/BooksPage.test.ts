/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import BooksPage from './BooksPage.vue';
import { isRoute } from '../test/route-match';
import type { BookListItem } from '../types/book';

/**
 * The exact list route `BooksPage.vue:38` requests.
 *
 * S193: matched with {@link isRoute} — pathname (query stripped) must END WITH
 * this — because `u.includes('/api/v1/books')` also matches
 * `/api/v1/books-MUTATED`, so the stub answered a route that would 404 and the
 * endpoint assertion agreed. `endsWith`, not `===`: the media base legitimately
 * prefixes the path on the hub.
 */
const LIST_PATH = '/api/v1/books';

// ---------------------------------------------------------------------------
// The page constructs `new ApiClient({ baseUrl })` internally and calls
// `GET /api/v1/books` through the browser `fetch`. We stub global fetch (the
// same seam MusicLibraryPage/ExplorePage tests use) and route by URL.
// ---------------------------------------------------------------------------

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function book(over: Partial<BookListItem> = {}): BookListItem {
  return {
    id: 'b1',
    name: 'The Left Hand of Darkness',
    type: 'book',
    metadata: { author: 'Ursula K. Le Guin', page_count: 304 },
    cover_url: null,
    ...over,
  };
}

function stubFetch(opts: { books?: BookListItem[]; error?: boolean; hang?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (opts.hang) return new Promise<Response>(() => {});
    if (isRoute(u, LIST_PATH)) {
      if (opts.error) return Promise.reject(new Error('books down'));
      return Promise.resolve(jsonResponse({ books: opts.books ?? [book()] }));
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
      { path: '/app/books', name: 'books', component: stub },
      { path: '/app/books/:id', name: 'book-detail', component: stub },
    ],
  });
}

function mountPage(router: Router): VueWrapper {
  return mount(BooksPage, {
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
describe('BooksPage — states', () => {
  it('loads books on mount from GET /api/v1/books and renders a card', async () => {
    const fetchFn = stubFetch({ books: [book({ name: 'Dune' })] });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(isRoute(fetchFn.mock.calls[0][0], LIST_PATH)).toBe(true);
    const cards = w.findAll('.book-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].text()).toContain('Dune');
    w.unmount();
  });

  it('shows the loading skeleton while the request is in flight', async () => {
    stubFetch({ hang: true });
    const w = mountPage(makeRouter());
    // onMounted set loading=true synchronously before the promise resolves.
    await Promise.resolve();
    expect(w.find('.books-page__loading').exists()).toBe(true);
    expect(w.find('.book-card').exists()).toBe(false);
    w.unmount();
  });

  it('shows the empty state when the library has no books', async () => {
    stubFetch({ books: [] });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.books-page__empty').exists()).toBe(true);
    expect(w.text()).toContain('No books found');
    w.unmount();
  });

  it('shows the error state when the load fails', async () => {
    stubFetch({ error: true });
    const w = mountPage(makeRouter());
    await flushPromises();
    const err = w.find('.books-page__error');
    expect(err.exists()).toBe(true);
    // S-ui-pages-18: a non-ApiError failure renders its own message (wireErrorLine arm 3).
    expect(err.text()).toContain('books down');
    w.unmount();
  });
});

/**
 * S-pages-041 (finding ui-pages-056): the card used to hardcode the noun —
 * `{{ page_count }} pages` — so a one-page book rendered "1 pages". The count
 * now rides `books.pagesCount`; these pins prove the call site passes `count`
 * and the singular arm reaches the card.
 */
describe('S-pages-041: card page count through books.pagesCount', () => {
  it('agrees with a one-page book: "1 page", never "1 pages"', async () => {
    stubFetch({ books: [book({ metadata: { author: 'A N. Other', page_count: 1 } })] });
    const w = mountPage(makeRouter());
    await flushPromises();
    const pages = w.find('.book-card__pages');
    expect(pages.exists()).toBe(true);
    expect(pages.text()).toBe('1 page');
    w.unmount();
  });

  it('takes the plural arm for a multi-page book', async () => {
    stubFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.book-card__pages').text()).toBe('304 pages');
    w.unmount();
  });
});

describe('BooksPage — navigation', () => {
  it('navigates to book-detail with the id when a card is clicked', async () => {
    stubFetch({ books: [book({ id: 'b42', name: 'Neuromancer' })] });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage(router);
    await flushPromises();
    await w.find('.book-card').trigger('click');
    expect(push).toHaveBeenCalledWith({ name: 'book-detail', params: { id: 'b42' } });
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// S-ui-pages-33 (phlix-ui-pages-025) — the grid pages the `library_id` form of
// the endpoint with a working pager. Additive block only; the describe groups
// above pin the pre-existing (legacy-fallback) behavior byte-for-byte. The
// fetch-order contract they rely on — the books route being called BEFORE the
// libraries route — is itself re-pinned below and by bootstrap() in the page.
// ---------------------------------------------------------------------------

/** Page size the endpoint clamps at — MUSIC_PAGE_SIZE (= server PageLimit::MAX). */
const UP_G33_PAGE = 100;

/** A book-type library row as GET /api/v1/libraries ships it. */
function upG33Lib(id: string, name: string, itemCount: number) {
  return { id, name, type: 'book', item_count: itemCount };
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
 * Stub answering BOTH routes: the paged books form (library_id+limit+offset)
 * serving a 250-row 'lib1' / 40-row 'lib2' fixture, and the libraries listing.
 * The unscoped probe (no library_id — the legacy branch) answers one row so the
 * degrade pin can show exactly what the fallback renders.
 */
function stubPagedFetch(opts: UpG33Opts = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, '/api/v1/libraries')) {
      if (opts.librariesFail) return Promise.reject(new Error('libraries down'));
      return Promise.resolve(jsonResponse({ libraries: opts.libraries ?? [upG33Lib('lib1', 'Fiction', 250)] }));
    }
    if (isRoute(u, LIST_PATH)) {
      const params = upG33SearchParams(u);
      const off = params.get('offset') ?? '0';
      if (opts.failOffset !== undefined && off === opts.failOffset && params.get('library_id') !== null) {
        return Promise.reject(new Error('page down'));
      }
      const libId = params.get('library_id');
      if (libId === null) {
        return Promise.resolve(jsonResponse({ books: [book({ id: 'x1', name: 'Legacy Probe' })], limit: UP_G33_PAGE, offset: 0 }));
      }
      const totalRows = libId === 'lib2' ? 40 : 250;
      const count = Math.max(0, Math.min(UP_G33_PAGE, totalRows - Number(off)));
      return Promise.resolve(jsonResponse({
        books: Array.from({ length: count }, (_, i) => book({ id: `${libId}-b${Number(off) + i}`, name: `Book ${libId} ${Number(off) + i}` })),
        limit: UP_G33_PAGE,
        offset: Number(off),
      }));
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/** The books-route fetch calls, in issue order. */
function upG33BookCalls(fetchFn: ReturnType<typeof stubPagedFetch>): unknown[][] {
  return fetchFn.mock.calls.filter((c: unknown[]) => isRoute(c[0], LIST_PATH));
}

describe('BooksPage — S-ui-pages-33: paged library_id listing + pager', () => {
  it('issues the books probe before the libraries listing (fetch-order contract)', async () => {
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
    expect(w.find('[data-pager="books"]').exists()).toBe(true);
    w.unmount();
  });

  it('initial DOM is bounded by the page size (the unscoped dump never renders)', async () => {
    const fetchFn = stubPagedFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    // lib1 holds 250 rows; the legacy probe answers 1 — the grid must show
    // exactly ONE paged page (100), proving the scoped page-1 payload (not the
    // probe, not the whole library) is what rendered.
    expect(w.findAll('.book-card')).toHaveLength(UP_G33_PAGE);
    void fetchFn;
    w.unmount();
  });

  it('next/prev drive scoped offset requests and stay inside range', async () => {
    const fetchFn = stubPagedFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    await w.find('[data-pager="books"] [data-nav="next"]').trigger('click');
    await flushPromises();
    let calls = upG33BookCalls(fetchFn);
    expect(upG33SearchParams(calls[calls.length - 1][0]).get('offset')).toBe('100');
    expect(w.findAll('.book-card')).toHaveLength(UP_G33_PAGE);
    await w.find('[data-pager="books"] [data-nav="last"]').trigger('click');
    await flushPromises();
    calls = upG33BookCalls(fetchFn);
    expect(upG33SearchParams(calls[calls.length - 1][0]).get('offset')).toBe('200');
    expect(w.findAll('.book-card')).toHaveLength(50);
    await w.find('[data-pager="books"] [data-nav="prev"]').trigger('click');
    await flushPromises();
    calls = upG33BookCalls(fetchFn);
    expect(upG33SearchParams(calls[calls.length - 1][0]).get('offset')).toBe('100');
    w.unmount();
  });

  it('the library selector re-pages at offset 0 of the chosen library', async () => {
    const fetchFn = stubPagedFetch({ libraries: [upG33Lib('lib1', 'Fiction', 250), upG33Lib('lib2', 'Nonfiction', 40)] });
    const w = mountPage(makeRouter());
    await flushPromises();
    const select = w.find('[data-testid="books-library"]');
    expect(select.exists()).toBe(true);
    await select.setValue('lib2');
    await flushPromises();
    const calls = upG33BookCalls(fetchFn);
    const last = upG33SearchParams(calls[calls.length - 1][0]);
    expect(last.get('library_id')).toBe('lib2');
    expect(last.get('offset')).toBe('0');
    expect(w.findAll('.book-card')).toHaveLength(40);
    w.unmount();
  });

  it('a failed page keeps the shown rows and the pager (donor discipline)', async () => {
    const fetchFn = stubPagedFetch({ failOffset: '100' });
    const w = mountPage(makeRouter());
    await flushPromises();
    await w.find('[data-pager="books"] [data-nav="next"]').trigger('click');
    await flushPromises();
    expect(w.findAll('.book-card')).toHaveLength(UP_G33_PAGE);
    expect(w.find('[data-pager="books"]').exists()).toBe(true);
    const banner = w.findAll('.books-page__error');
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
    expect(w.findAll('.book-card')).toHaveLength(1);
    expect(w.text()).toContain('Legacy Probe');
    expect(w.find('[data-pager="books"]').exists()).toBe(false);
    expect(w.find('[data-testid="books-library"]').exists()).toBe(false);
    w.unmount();
  });
});

/** S-ui-pages-18: a 401 carrying a registered wire code — ApiClient rejects with an ApiError. */
function authRejected(): Response {
  return {
    ok: false,
    status: 401,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => ({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
    text: async () => JSON.stringify({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
  } as unknown as Response;
}

describe('S-ui-pages-18: wire-error classification + retry affordance', () => {
  it('a 401 on the list renders the classified error with a retry — a failed list is never the empty shelf', async () => {
    vi.stubGlobal('fetch', vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, '/api/v1/libraries')) return Promise.resolve(jsonResponse({ libraries: [] }));
      if (isRoute(u, LIST_PATH)) return Promise.resolve(authRejected());
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    }));
    const w = mountPage(makeRouter());
    await flushPromises();
    const err = w.find('.books-page__error');
    expect(err.exists()).toBe(true);
    expect(err.attributes('role')).toBe('alert');
    expect(err.text()).toContain(ERROR_MESSAGES.en['auth.required']);
    expect(err.text()).not.toContain('SQLSTATE');
    expect(w.find('[data-testid="books-retry"]').exists()).toBe(true);
    expect(w.find('.books-page__empty').exists()).toBe(false);
    w.unmount();
  });

  it('the banner retry re-issues the FAILED page offset, not page one', async () => {
    const fetchFn = stubPagedFetch({ failOffset: '100' });
    const w = mountPage(makeRouter());
    await flushPromises();
    await w.find('[data-pager="books"] [data-nav="next"]').trigger('click');
    await flushPromises();
    expect(w.find('.books-page__error').exists()).toBe(true);
    const before = upG33BookCalls(fetchFn).length;
    await w.find('.books-page__error').find('[data-testid="books-retry"]').trigger('click');
    await flushPromises();
    const calls = upG33BookCalls(fetchFn);
    // The retry re-issued the FAILED page (not page one), and the stub keeps that
    // offset failing — so the signal stays visible (failed != silent truncation).
    expect(calls.length).toBe(before + 1);
    const params = upG33SearchParams(calls[calls.length - 1]![0]);
    expect(params.get('offset')).toBe('100');
    expect(params.get('library_id')).toBe('lib1');
    expect(w.find('.books-page__error').text()).toContain('page down');
    w.unmount();
  });
});
