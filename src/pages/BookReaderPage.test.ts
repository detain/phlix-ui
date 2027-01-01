/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, createWebHistory, type Router } from 'vue-router';
import { setActivePinia, createPinia } from 'pinia';
import BookReaderPage from './BookReaderPage.vue';
import Button from '../components/ui/Button.vue';
import { isRoute } from '../test/route-match';
import { useProfileStore } from '../stores/useProfileStore';
import { ERROR_MESSAGES } from '../i18n/errors';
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
  /** phlix-ui-pages-020: reject the FIRST N progress POSTs, succeed after. */
  postRejectsFirst?: number;
}

function stubFetch(opts: ReadOpts = {}) {
  let postCalls = 0;
  const post = vi.fn((_url: unknown, _init: RequestInit) => {
    postCalls += 1;
    if (postCalls <= (opts.postRejectsFirst ?? 0)) {
      return Promise.reject(new Error('progress save failed'));
    }
    return Promise.resolve(jsonResponse({ progress: progress() }));
  });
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
  // S-ui-pages-55: the page reads the profile store (epoch signal); give every
  // mount a fresh one — the same idiom WatchHistoryPage.test.ts uses.
  setActivePinia(createPinia());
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
    expect(w.text()).toContain('About this book');
    w.unmount();
  });

  it('shows the error state when the load fails', async () => {
    stubFetch({ error: true });
    const w = await mountAt(makeRouter());
    await flushPromises();
    // S-pages-016 (ui-pages-021): the raw error is no longer discarded — a
    // non-ApiError failure renders its own message through wireErrorLine arm 3,
    // exactly as BookDetailPage.test.ts pins for the same payload.
    expect(w.find('.reader-error').text()).toContain('reader down');
    w.unmount();
  });

  it('shows the missing-selection guard, not dev jargon, when mounted without an :id (phlix-ui-pages-058)', async () => {
    const { fn } = stubFetch();
    const router = makeRouter();
    // The id-less sibling route: route.params.id is absent, so the load guard fires.
    await router.push('/app/books');
    await router.isReady();
    const w = mount(BookReaderPage, {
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
    expect(fn).not.toHaveBeenCalled(); // the guard returns before any request
    const err = w.find('.reader-error');
    expect(err.text()).toContain('No book was selected. Choose one from your library.');
    expect(err.text()).not.toMatch(/Invalid .* ID/i);
    w.unmount();
  });
});

/**
 * S-pages-016 (finding ui-pages-021): the reader used to flatten every load
 * failure to the raw constant 'Couldn’t load book' while its detail-page sibling
 * classified the SAME payload — registered wire codes (expired session,
 * rate-limit, offline) localized on the detail surface and not on the mid-flow
 * one. The catch now rides wireErrorLine exactly like BookDetailPage; this pins
 * the registered-code arm reaches the pane.
 */
describe('BookReaderPage — registered wire code localizes on the reader (S-pages-016)', () => {
  it('a 401 carrying auth.required renders the catalog message, never the raw server text', async () => {
    vi.stubGlobal('fetch', vi.fn((url: unknown, init?: RequestInit) => {
      const u = typeof url === 'string' ? url : '';
      if (init && init.method === 'POST') return Promise.reject(new Error('unexpected POST'));
      if (isRoute(u, READ_PATH)) {
        return Promise.resolve({
          ok: false,
          status: 401,
          headers: { get: () => 'application/json' } as unknown as Headers,
          json: async () => ({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
          text: async () => JSON.stringify({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
        } as unknown as Response);
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    }));
    const w = await mountAt(makeRouter());
    await flushPromises();
    const err = w.find('.reader-error');
    expect(err.exists()).toBe(true);
    expect(err.text()).toContain(ERROR_MESSAGES.en['auth.required']);
    expect(err.text()).not.toContain('SQLSTATE');
    expect(err.text()).not.toContain('Couldn’t load book');
    // The retry Button the error arm already carried stays wired to loadBook.
    expect(findBtnByText(w, 'Retry')).toBeDefined();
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

/**
 * S-ui-pages-55 (phlix-ui-pages-020) — progress POST failures used to vanish:
 * no retry, no signal, and a profile swap landing between the debounce arm and
 * the fire mis-attributed profile A's page turns to profile B (the server keys
 * the write off the request's token claim, and the swap re-mints the pair).
 * Now: failed values are KEPT and retried on the next turn (latest wins), a
 * quiet "Position not saved" state marks the last-attempt failure, and both the
 * profile epoch and the route change flush the queue SAVE-THEN-CLEAR through a
 * scope-stamped client carrying the bearer captured at EDIT time.
 */
describe('BookReaderPage — progress failure retry and profile scope (S-ui-pages-55)', () => {
  it('retries a failed save on the next page turn (latest wins) with a quiet unsaved state between', async () => {
    vi.useFakeTimers();
    const { post } = stubFetch({ currentPage: 1, totalPages: 5, postRejectsFirst: 1 });
    const w = await mountAt(makeRouter());
    await flushPromises();

    await findBtnByText(w, 'Next')!.trigger('click'); // page 2
    await vi.advanceTimersByTimeAsync(2000);
    expect(post).toHaveBeenCalledTimes(1);
    await flushPromises(); // the rejection lands the quiet state

    expect(w.find('.reader-pagination__unsaved').exists()).toBe(true);
    expect(w.find('.reader-pagination__unsaved').text()).toContain('Position not saved');
    expect(w.find('.reader-pagination__unsaved').attributes('role')).toBe('status');

    await findBtnByText(w, 'Next')!.trigger('click'); // page 3 — the retry vehicle
    expect(post).toHaveBeenCalledTimes(1); // coalesced behind the debounce, not re-sent alone
    await vi.advanceTimersByTimeAsync(2000);
    await flushPromises();

    expect(post).toHaveBeenCalledTimes(2);
    const retryBody = JSON.parse(post.mock.calls[1]![1].body as string);
    expect(retryBody.current_page).toBe(3); // LATEST wins — the failed page 2 is superseded, not replayed
    expect(w.find('.reader-pagination__unsaved').exists()).toBe(false); // landed → signal clears
    w.unmount();
  });

  it('a profile swap flushes the pending save through the EDIT-TIME scope stamp, before the debounce fires', async () => {
    vi.useFakeTimers();
    localStorage.setItem('access_token', 'tok-A'); // profile A's bearer at edit time
    const { post } = stubFetch({ currentPage: 1, totalPages: 5 });
    const w = await mountAt(makeRouter());
    await flushPromises();

    await findBtnByText(w, 'Next')!.trigger('click'); // schedules the page-2 save under tok-A
    expect(post).not.toHaveBeenCalled();

    // The swap lands mid-debounce: custody re-mints to tok-B, the store bumps
    // epoch. The store's own law only bumps on id→DIFFERENT-id (null→id is boot
    // adoption, :511), so a real swap is a seeded profile followed by a switch.
    const profiles = useProfileStore();
    localStorage.setItem('access_token', 'tok-B');
    profiles.activeProfileId = 'p1';
    await vi.advanceTimersByTimeAsync(0);
    await flushPromises();
    profiles.activeProfileId = 'p2';
    await vi.advanceTimersByTimeAsync(0);
    await flushPromises();

    // Epoch-driven flush: the save went out WITHOUT waiting for its 2s timer,
    // authenticated as the profile that made the turn — not the one now live.
    expect(post).toHaveBeenCalledTimes(1);
    const [url, init] = post.mock.calls[0]!;
    expect(isRoute(String(url), PROGRESS_PATH)).toBe(true);
    expect(JSON.parse(init.body as string).current_page).toBe(2);
    expect((init.headers as Record<string, string>)['Authorization']).toBe('Bearer tok-A');

    await vi.advanceTimersByTimeAsync(2500); // save-then-clear: nothing refires
    expect(post).toHaveBeenCalledTimes(1);

    // A turn AFTER the swap stamps the NEW scope.
    await findBtnByText(w, 'Next')!.trigger('click'); // page 3
    await vi.advanceTimersByTimeAsync(2000);
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(2);
    const [url2, init2] = post.mock.calls[1]!;
    expect(isRoute(String(url2), PROGRESS_PATH)).toBe(true);
    expect(JSON.parse(init2.body as string).current_page).toBe(3);
    expect((init2.headers as Record<string, string>)['Authorization']).toBe('Bearer tok-B');
    w.unmount();
  });
});

/**
 * S-ui-pages-26 / phlix-ui-pages-023 — the reader's mode switches exposed
 * nothing: the theme toggles were title-only with no pressed state, so an SR
 * user could neither name them nor perceive the current reader mode, and the
 * font controls were named only by a tooltip. These pins demand permanent
 * labels beside the titles and an aria-pressed mirror that follows `theme`.
 */
describe('BookReaderPage — control names and mode state (S-ui-pages-26)', () => {
  const MODE_TITLES = ['Light mode', 'Sepia mode', 'Dark mode'] as const;

  it('toolbar buttons carry permanent aria-labels alongside their titles', async () => {
    stubFetch();
    const w = await mountAt(makeRouter());
    await flushPromises();
    for (const title of ['Increase font size', 'Decrease font size', ...MODE_TITLES]) {
      expect(findCtrlByTitle(w, title).attributes('aria-label')).toBe(title);
    }
    w.unmount();
  });

  it('exactly one mode toggle is pressed, and it follows the theme', async () => {
    stubFetch();
    const w = await mountAt(makeRouter());
    await flushPromises();
    const pressed = () => MODE_TITLES.map((t) => findCtrlByTitle(w, t).attributes('aria-pressed'));
    expect(pressed()).toEqual(['true', 'false', 'false']); // light is the initial theme

    await findCtrlByTitle(w, 'Sepia mode').trigger('click');
    expect(pressed()).toEqual(['false', 'true', 'false']);

    await findCtrlByTitle(w, 'Dark mode').trigger('click');
    expect(pressed()).toEqual(['false', 'false', 'true']);
    w.unmount();
  });

  it('every rendered button — including the native-disabled pagination pair — has a non-empty accessible name', async () => {
    stubFetch({ currentPage: 1, totalPages: 3 });
    const w = await mountAt(makeRouter());
    await flushPromises();
    for (const b of w.findAll('button')) {
      const name = b.attributes('aria-label') ?? b.text().trim();
      expect(name).not.toBe('');
    }
    const prev = findBtnByText(w, 'Previous')!;
    expect(prev.attributes('disabled')).toBeDefined();
    expect(prev.text().trim()).toBe('Previous');
    w.unmount();
  });
});

/**
 * R13-08 [ui-pages-053]: the back button used to be an unconditional
 * `router.push` to the book's detail, so reader → detail → reader added a NEW
 * history entry on every visit and the two pages ping-ponged in the stack. The
 * page now honors vue-router's recorded previous entry when one exists, and
 * REPLACES into the detail (or the books home while the book never loaded) on a
 * cold deep link so the stranded reader leaves the back stack — the
 * MediaDetailPage `backOrHome` idiom.
 */
describe('BookReaderPage — R13-08 back navigation', () => {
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
        { path: '/app/books/:id', name: 'book-detail', component: stub },
        { path: '/app/books/:id/read', name: 'book-reader', component: BookReaderPage },
      ],
    });
    await router.push('/app/books');
    await router.push('/app/books/b1/read');
    await router.isReady();
    const w = mount(BookReaderPage, {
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
    await w.find('.reader-toolbar__back').trigger('click');
    expect(back).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    w.unmount();
  });

  it('R13-08: cold deep-link (no in-app history) replaces into the book detail, not a push', async () => {
    stubFetch();
    // mountAt pushes ONE entry over memory history — history.state.back is
    // empty, exactly the typed/pasted-URL case the old push stranded.
    const router = makeRouter();
    const w = await mountAt(router);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    await w.find('.reader-toolbar__back').trigger('click');
    expect(back).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith({ name: 'book-detail', params: { id: 'b1' } });
    w.unmount();
  });

  it('R13-08: a cold deep link whose book never loads lands on the books home', async () => {
    stubFetch({ error: true });
    const router = makeRouter();
    const w = await mountAt(router);
    await flushPromises();
    const replace = vi.spyOn(router, 'replace');
    await w.find('.reader-toolbar__back').trigger('click');
    expect(replace).toHaveBeenCalledWith({ name: 'books' });
    w.unmount();
  });
});
