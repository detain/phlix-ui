/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import BookReaderPage from './BookReaderPage.vue';
import Button from '../components/ui/Button.vue';
import { isRoute } from '../test/route-match';
import type { BookDetail, BookProgress } from '../types/book';

/**
 * The book every test here mounts against, and the two exact routes the page
 * builds for it: `BookReaderPage.vue:77` (read) and `:128` (progress).
 *
 * S193: matched with {@link isRoute} (pathname must END WITH the route) rather
 * than `u.includes('/read')`, which also matches `/api/v1/books/b1/read-MUTATED`
 * — and, being only a fragment, would equally have matched a request to an
 * unrelated `/read` route. `endsWith`, not `===`, because the media base
 * legitimately prefixes the path on the hub.
 */
const BOOK_ID = 'b1';
const READ_PATH = `/api/v1/books/${BOOK_ID}/read`;
const PROGRESS_PATH = `/api/v1/books/${BOOK_ID}/progress`;

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function bookDetail(): BookDetail {
  return {
    id: 'b1',
    name: 'Hyperion',
    type: 'book',
    metadata: { author: 'Dan Simmons', publisher: 'Doubleday', page_count: 482, isbn: '111', description: 'Pilgrims.' },
    cover_url: null,
  };
}

function progress(): BookProgress {
  return {
    book_id: 'b1',
    user_id: 'u1',
    position_ms: 0,
    current_page: 1,
    total_pages: 5,
    percent_complete: 20,
    last_read_at: null,
  };
}

interface ReadOpts {
  totalPages?: number;
  currentPage?: number;
  withProgress?: boolean;
  error?: boolean;
}

function stubFetch(opts: ReadOpts = {}) {
  const post = vi.fn((_url: unknown, _init: RequestInit) => Promise.resolve(jsonResponse({ progress: progress() })));
  const fn = vi.fn((url: unknown, init?: RequestInit) => {
    const u = typeof url === 'string' ? url : '';
    if (init && init.method === 'POST') return post(url, init);
    if (isRoute(u, READ_PATH)) {
      if (opts.error) return Promise.reject(new Error('reader down'));
      return Promise.resolve(jsonResponse({
        book: bookDetail(),
        chapters: [
          { index: 0, title: 'Chapter One', start_ms: 0, end_ms: 1000, href: '' },
          { index: 1, title: 'Chapter Two', start_ms: 1000, end_ms: 2000, href: '' },
        ],
        current_page: opts.currentPage ?? 1,
        total_pages: opts.totalPages ?? 5,
        progress: opts.withProgress === false ? null : progress(),
      }));
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return { fn, post };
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
  await router.push(`/app/books/${id}/read`);
  await router.isReady();
  return mount(BookReaderPage, {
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
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}
function findCtrlByTitle(w: VueWrapper, title: string) {
  return w.findAll('button').find((b) => b.attributes('title') === title)!;
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('BookReaderPage — load', () => {
  it('loads via GET /api/v1/books/{id}/read and renders the book', async () => {
    const { fn } = stubFetch();
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(isRoute(fn.mock.calls[0][0], READ_PATH)).toBe(true);
    expect(w.find('.reader-toolbar__title').text()).toBe('Hyperion');
    expect(w.text()).toContain('About this Book');
    w.unmount();
  });

  it('shows the error state when the load fails', async () => {
    stubFetch({ error: true });
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(w.find('.reader-error').text()).toContain('Could not load book');
    w.unmount();
  });
});

describe('BookReaderPage — pagination', () => {
  it('disables Previous on the first page and advances with Next', async () => {
    stubFetch({ currentPage: 1, totalPages: 5 });
    const w = await mountAt(makeRouter());
    await flushPromises();

    expect(w.find('.reader-pagination__indicator').text()).toContain('Page 1');
    expect(w.find('.reader-pagination__indicator').text()).toContain('/ 5');
    expect(findBtnByText(w, 'Previous')!.props('disabled')).toBe(true);

    await findBtnByText(w, 'Next')!.trigger('click');
    await flushPromises();
    expect(w.find('.reader-pagination__indicator').text()).toContain('Page 2');
    expect(findBtnByText(w, 'Previous')!.props('disabled')).toBe(false);
    w.unmount();
  });

  it('disables Next on the last page', async () => {
    stubFetch({ currentPage: 5, totalPages: 5 });
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(findBtnByText(w, 'Next')!.props('disabled')).toBe(true);
    w.unmount();
  });
});

describe('BookReaderPage — reader controls', () => {
  it('increases and decreases the font size within bounds', async () => {
    stubFetch();
    const w = await mountAt(makeRouter());
    await flushPromises();
    const content = () => w.find('.reader-page-content');
    expect(content().attributes('style')).toContain('font-size: 16px');

    await findCtrlByTitle(w, 'Increase font size').trigger('click');
    expect(content().attributes('style')).toContain('font-size: 18px');

    await findCtrlByTitle(w, 'Decrease font size').trigger('click');
    await findCtrlByTitle(w, 'Decrease font size').trigger('click');
    expect(content().attributes('style')).toContain('font-size: 14px');
    w.unmount();
  });

  it('switches the reader theme between light, sepia and dark', async () => {
    stubFetch();
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(w.find('.reader-page').classes()).toContain('reader-page--theme-light');

    await findCtrlByTitle(w, 'Sepia mode').trigger('click');
    expect(w.find('.reader-page').classes()).toContain('reader-page--theme-sepia');
    expect(findCtrlByTitle(w, 'Sepia mode').classes()).toContain('reader-btn--active');

    await findCtrlByTitle(w, 'Dark mode').trigger('click');
    expect(w.find('.reader-page').classes()).toContain('reader-page--theme-dark');
    w.unmount();
  });
});

describe('BookReaderPage — progress persistence', () => {
  it('POSTs progress (debounced) after turning the page', async () => {
    vi.useFakeTimers();
    const { post } = stubFetch({ currentPage: 1, totalPages: 5 });
    const w = await mountAt(makeRouter());
    await flushPromises();

    await findBtnByText(w, 'Next')!.trigger('click');
    expect(post).not.toHaveBeenCalled(); // debounced, not immediate
    await vi.advanceTimersByTimeAsync(2000);

    expect(post).toHaveBeenCalledTimes(1);
    const [url, init] = post.mock.calls[0];
    expect(isRoute(String(url), PROGRESS_PATH)).toBe(true);
    const body = JSON.parse(init.body as string);
    expect(body.current_page).toBe(2);
    expect(body.total_pages).toBe(5);
    w.unmount();
  });
});

/**
 * S-ui-pages-04 — the reader is the sharpest case of the reused-component
 * class: a page turn debounces a progress save, and a same-route :id change
 * used to leave the pane on the old book while the pending save eventually
 * fired with whatever state refs had become. The page now watches currentId,
 * snapshots book id + payload at SCHEDULE time, flushes the pending save
 * against the ORIGINAL book, cancels the stale timer, and re-loads guarded.
 */
describe('BookReaderPage — same-route :id change (S-ui-pages-04)', () => {
  it('a pending page turn is saved to the ORIGINAL book, and the new book loads', async () => {
    vi.useFakeTimers();
    const post = vi.fn((_url: unknown, _init: RequestInit) => Promise.resolve(jsonResponse({ progress: progress() })));
    const readB2 = {
      book: { ...bookDetail(), id: 'b2', name: 'Dune' },
      chapters: [{ index: 0, title: 'Chapter One', start_ms: 0, end_ms: 1000, href: '' }],
      current_page: 1,
      total_pages: 8,
      progress: progress(),
    };
    const fn = vi.fn((url: unknown, init?: RequestInit) => {
      const u = typeof url === 'string' ? url : '';
      if (init && init.method === 'POST') return post(url, init);
      if (isRoute(u, READ_PATH)) {
        return Promise.resolve(jsonResponse({
          book: bookDetail(),
          chapters: [{ index: 0, title: 'Chapter One', start_ms: 0, end_ms: 1000, href: '' }],
          current_page: 1,
          total_pages: 5,
          progress: progress(),
        }));
      }
      if (isRoute(u, '/api/v1/books/b2/read')) return Promise.resolve(jsonResponse(readB2));
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);

    const router = makeRouter();
    const w = await mountAt(router);
    await flushPromises();
    expect(w.find('.reader-toolbar__title').text()).toBe('Hyperion');

    await findBtnByText(w, 'Next')!.trigger('click'); // schedules the b1 page-2 save
    expect(post).not.toHaveBeenCalled(); // debounced

    await router.push('/app/books/b2/read'); // same route record — component REUSED
    await vi.advanceTimersByTimeAsync(0); // drain the navigation→watcher→reload chain
    await flushPromises();

    // The turn made in b1 must be persisted against b1 — never dropped, never
    // misattributed to b2 — with the payload snapshotted at schedule time.
    expect(post).toHaveBeenCalledTimes(1);
    const [saveUrl, saveInit] = post.mock.calls[0]!;
    expect(isRoute(String(saveUrl), PROGRESS_PATH)).toBe(true);
    const body = JSON.parse(saveInit.body as string);
    expect(body.current_page).toBe(2);
    expect(body.total_pages).toBe(5);
    expect(body.position_ms).toBe(60000);

    // And the pane now belongs to the NEW book.
    expect(w.find('.reader-toolbar__title').text()).toBe('Dune');
    expect(w.find('.reader-pagination__indicator').text()).toContain('/ 8');

    await vi.advanceTimersByTimeAsync(2500); // the cancelled debounce never refires
    expect(post).toHaveBeenCalledTimes(1);
    w.unmount();
  });
});
