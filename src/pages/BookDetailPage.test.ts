/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, createWebHistory, type Router } from 'vue-router';
import BookDetailPage from './BookDetailPage.vue';
import Button from '../components/ui/Button.vue';
import { isRoute } from '../test/route-match';
import type { BookDetail } from '../types/book';

/**
 * The book every test here mounts against, and the exact detail route
 * `BookDetailPage.vue:55` builds for it.
 *
 * S193: matched with {@link isRoute} (pathname must END WITH this) rather than
 * `u.includes('/api/v1/books/')`, which cannot tell the real route from a
 * suffix-appended one — `'/api/v1/books/b1-MUTATED'` contains `'/api/v1/books/'`,
 * so the stub served a detail payload to a route that would 404. `endsWith`, not
 * `===`, because the media base legitimately prefixes the path on the hub.
 */
const BOOK_ID = 'b1';
const DETAIL_PATH = `/api/v1/books/${BOOK_ID}`;

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function bookDetail(over: Partial<BookDetail> = {}): BookDetail {
  return {
    id: 'b1',
    name: 'Snow Crash',
    type: 'book',
    metadata: {
      author: 'Neal Stephenson',
      publisher: 'Bantam Books',
      language: 'English',
      pub_date: '1992',
      page_count: 480,
      isbn: '978-0553380958',
      description: 'A pizza-delivering hacker in a cyberpunk future.',
    },
    cover_url: null,
    download_url: 'https://dl/snow-crash.epub',
    ...over,
  };
}

function stubFetch(opts: { book?: BookDetail | null; error?: boolean; hang?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (opts.hang) return new Promise<Response>(() => {});
    if (isRoute(u, DETAIL_PATH)) {
      if (opts.error) return Promise.reject(new Error('detail down'));
      return Promise.resolve(jsonResponse({ book: opts.book === undefined ? bookDetail() : opts.book }));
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
      { path: '/app/books/:id/read', name: 'book-reader', component: stub },
    ],
  });
}

async function mountAt(router: Router, id = 'b1'): Promise<VueWrapper> {
  await router.push(`/app/books/${id}`);
  await router.isReady();
  return mount(BookDetailPage, {
    global: {
      plugins: [router],
      provide: { apiBase: '' },
      stubs: {
        Icon: { template: '<span class="icon" />' },
        Skeleton: { template: '<div class="skeleton" />' },
      },
    },
  });
}

function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim().includes(text));
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

import { ERROR_MESSAGES } from '../i18n/errors';
describe('BookDetailPage — load + render', () => {
  it('loads by :id from GET /api/v1/books/{id} and renders metadata', async () => {
    const fetchFn = stubFetch();
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(isRoute(fetchFn.mock.calls[0][0], DETAIL_PATH)).toBe(true);
    expect(w.find('.book-title').text()).toBe('Snow Crash');
    expect(w.text()).toContain('Neal Stephenson');
    expect(w.text()).toContain('Bantam Books');
    expect(w.text()).toContain('978-0553380958');
    expect(w.text()).toContain('480');
    w.unmount();
  });

  it('shows the error state when the book is not found (null book)', async () => {
    stubFetch({ book: null });
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(w.find('.book-detail-page__error').text()).toContain('Book not found');
    w.unmount();
  });

  it('shows the error state when the request fails', async () => {
    stubFetch({ error: true });
    const w = await mountAt(makeRouter());
    await flushPromises();
    // S-ui-pages-18: a non-ApiError failure renders its own message (wireErrorLine arm 3).
    expect(w.find('.book-detail-page__error').text()).toContain('detail down');
    w.unmount();
  });

  it('shows the missing-selection guard, not dev jargon, when mounted without an :id (phlix-ui-pages-058)', async () => {
    const fetchFn = stubFetch();
    const router = makeRouter();
    // The id-less sibling route: route.params.id is absent, so the load guard fires.
    await router.push('/app/books');
    await router.isReady();
    const w = mount(BookDetailPage, {
      global: {
        plugins: [router],
        provide: { apiBase: '' },
        stubs: {
          Icon: { template: '<span class="icon" />' },
          Skeleton: { template: '<div class="skeleton" />' },
        },
      },
    });
    await flushPromises();
    expect(fetchFn).not.toHaveBeenCalled(); // the guard returns before any request
    const err = w.find('.book-detail-page__error');
    expect(err.text()).toContain('No book was selected. Choose one from your library.');
    expect(err.text()).not.toMatch(/Invalid .* ID/i);
    w.unmount();
  });
});

describe('BookDetailPage — actions', () => {
  it('Read button navigates to book-reader with the book id', async () => {
    stubFetch();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountAt(router);
    await flushPromises();
    await findBtnByText(w, 'Start Reading')!.trigger('click');
    expect(push).toHaveBeenCalledWith({ name: 'book-reader', params: { id: 'b1' } });
    w.unmount();
  });

  it('Download opens the book download_url in a new tab', async () => {
    stubFetch({ book: bookDetail({ download_url: 'https://dl/x.epub' }) });
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const w = await mountAt(makeRouter());
    await flushPromises();
    await findBtnByText(w, 'Download')!.trigger('click');
    // CU-101 [review ui__secaudit #1]: the opened page must never hold a
    // window.opener handle back to this tab (reverse tabnabbing). Every other
    // window.open sink in src/ passes the features argument; this site now
    // matches the house form. Pinned here, and census-pinned estate-wide by
    // src/__tests__/window-open-noopener.test.ts.
    expect(open).toHaveBeenCalledWith('https://dl/x.epub', '_blank', 'noopener,noreferrer');
    w.unmount();
  });
});

// M-UI-11 [review ui__seceng MIN-1 class] — download_url is server wire data;
// window.open must never receive a script-y destination.
describe('BookDetailPage — hostile download_url (M-UI-11)', () => {
  it('does not open a tab when download_url is a javascript: URL', async () => {
    stubFetch({ book: bookDetail({ download_url: 'javascript:alert(document.cookie)' }) });
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    const w = await mountAt(makeRouter());
    await flushPromises();
    await findBtnByText(w, 'Download')!.trigger('click');
    await flushPromises();
    expect(openSpy).not.toHaveBeenCalled();
    w.unmount();
  });

  it('still opens benign download_url values', async () => {
    stubFetch({ book: bookDetail({ download_url: 'https://dl/x.epub' }) });
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    const w = await mountAt(makeRouter());
    await flushPromises();
    await findBtnByText(w, 'Download')!.trigger('click');
    await flushPromises();
    // CU-101: same features-argument law as the action test above — the hostile
    // guard must not be cured by re-opening the leak it protects.
    expect(openSpy).toHaveBeenCalledWith('https://dl/x.epub', '_blank', 'noopener,noreferrer');
    w.unmount();
  });
});

/**
 * S-ui-pages-04 — the router reuses this component across same-route :id
 * changes (book → book), so the old mount-only load left the pane showing the
 * abandoned book forever. The page now watches currentId and guards writes by
 * load generation; a late response for the previous id can never paint.
 */
describe('BookDetailPage — same-route :id change (S-ui-pages-04)', () => {
  it('re-fetches when the route id changes and a stale success cannot repaint', async () => {
    let releaseStale: (r: Response) => void = () => {};
    const stalePromise = new Promise<Response>((resolve) => { releaseStale = resolve; });
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, DETAIL_PATH)) return stalePromise; // b1 parks in flight
      if (isRoute(u, '/api/v1/books/b2')) {
        return Promise.resolve(jsonResponse({ book: bookDetail({ id: 'b2', name: 'Dune' }) }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);

    const router = makeRouter();
    const w = await mountAt(router);
    await flushPromises();

    await router.push('/app/books/b2'); // same route record — component REUSED
    await flushPromises();
    expect(w.find('.book-title').text()).toBe('Dune');

    releaseStale(jsonResponse({ book: bookDetail() })); // late b1 arrival
    await flushPromises();
    expect(w.find('.book-title').text()).toBe('Dune');
    expect(w.text()).not.toContain('Snow Crash');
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

/**
 * S-pages-041 (finding ui-pages-056): the progress line used to render the noun
 * as template text — `({{ current }} / {{ total }} pages)` — so a one-page book
 * read "1 pages" in every locale. The count now rides `books.pagesCount` through
 * the pipe-plural machinery; these pins prove the call site passes `count` and
 * that the singular arm actually reaches the screen.
 */
describe('S-pages-041: progress page count through books.pagesCount', () => {
  function withProgress(current: number, total: number): BookDetail {
    return bookDetail({
      progress: {
        book_id: 'b1',
        user_id: 'u1',
        position_ms: 0,
        current_page: current,
        total_pages: total,
        percent_complete: Math.round((current / total) * 100),
        last_read_at: null,
      },
    });
  }

  it('agrees with a one-page total: "1 page", never "1 pages"', async () => {
    stubFetch({ book: withProgress(1, 1) });
    const w = await mountAt(makeRouter());
    await flushPromises();
    const line = w.find('.book-progress__text');
    expect(line.exists()).toBe(true);
    expect(line.text()).toContain('(1 / 1 page)');
    expect(line.text()).not.toContain('pages');
    w.unmount();
  });

  it('takes the plural arm for a multi-page total', async () => {
    stubFetch({ book: withProgress(12, 480) });
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(w.find('.book-progress__text').text()).toContain('(12 / 480 pages)');
    w.unmount();
  });
});

describe('S-ui-pages-18: wire-error classification', () => {
  it('a 401 renders the classified error with a retry — distinct from the not-found arm', async () => {
    vi.stubGlobal('fetch', vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, DETAIL_PATH)) return Promise.resolve(authRejected());
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    }));
    const w = await mountAt(makeRouter());
    await flushPromises();
    const err = w.find('.book-detail-page__error');
    expect(err.exists()).toBe(true);
    expect(err.text()).toContain(ERROR_MESSAGES.en['auth.required']);
    expect(err.text()).not.toContain('SQLSTATE');
    expect(err.text()).not.toContain('Book not found');
    expect(w.find('button').exists()).toBe(true);
    w.unmount();
  });
});

/**
 * R13-08 [ui-pages-053]: the back button used to be an unconditional
 * `router.push({ name: 'books' })`, so detail → books home → detail added a NEW
 * history entry on every visit and the two pages ping-ponged in the stack. The
 * page now honors vue-router's recorded previous entry when one exists, and
 * REPLACES into the books home on a cold deep link so the stranded detail
 * leaves the back stack — the MediaDetailPage `backOrHome` idiom.
 */
describe('BookDetailPage — R13-08 back navigation', () => {
  /**
   * Two-entry stack over WEB history — only web history records `state.back`
   * (memory history leaves `state` empty), and web history is what every real
   * host runs, so this pins the production branch.
   */
  async function mountWarm(): Promise<{ w: VueWrapper; router: Router }> {
    const router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/app/books', name: 'books', component: stub },
        { path: '/app/books/:id', name: 'book-detail', component: BookDetailPage },
      ],
    });
    await router.push('/app/books');
    await router.push('/app/books/b1');
    await router.isReady();
    const w = mount(BookDetailPage, {
      global: {
        plugins: [router],
        provide: { apiBase: '' },
        stubs: {
          Icon: { template: '<span class="icon" />' },
          Skeleton: { template: '<div class="skeleton" />' },
        },
      },
    });
    return { w, router };
  }

  it('goes back via router.back when there IS in-app history', async () => {
    stubFetch();
    const { w, router } = await mountWarm();
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    await w.find('.book-detail-page__back').trigger('click');
    expect(back).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    w.unmount();
  });

  it('R13-08: cold deep-link (no in-app history) replaces into the books home, not a push', async () => {
    stubFetch();
    // mountAt pushes ONE entry over memory history — history.state.back is
    // empty, exactly the typed/pasted-URL case the old push stranded.
    const router = makeRouter();
    const w = await mountAt(router);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    await w.find('.book-detail-page__back').trigger('click');
    expect(back).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith({ name: 'books' });
    w.unmount();
  });
});
