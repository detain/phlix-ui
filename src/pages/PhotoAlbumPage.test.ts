/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import PhotoAlbumPage from './PhotoAlbumPage.vue';
import { isRoute } from '../test/route-match';
import { ApiError } from '../api/errors';

/**
 * The album every test here deep-links to, and the exact detail route
 * `photoApi.getAlbum` builds for it (`api/photos.ts:52`).
 *
 * S193: matched with {@link isRoute} — the pathname (query stripped) must END WITH
 * this — rather than `u.includes('/api/v1/photo/albums/')`, which cannot tell the
 * real route from a suffix-appended one and, being a bare prefix, would equally
 * have answered `/api/v1/photo/albums/alb1/anything`. `endsWith`, not `===`: the
 * media base legitimately prefixes the path on the hub.
 */
const ALBUM_ID = 'alb1';
const ALBUM_PATH = `/api/v1/photo/albums/${ALBUM_ID}`;
import type { PhotoAlbum, Photo } from '../types/photo';

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function photo(over: Partial<Photo> = {}): Photo {
  return {
    id: 'p1',
    name: 'p1.jpg',
    path: '/p1.jpg',
    thumbnail_url: 'thumb.jpg',
    full_url: 'full.jpg',
    ...over,
  };
}

function album(over: Partial<PhotoAlbum> = {}): PhotoAlbum {
  return {
    id: 'alb1',
    date: '2024-03-15',
    photo_count: 2,
    photos: [photo({ id: 'p1' }), photo({ id: 'p2', name: 'p2.jpg' })],
    ...over,
  };
}

function stubFetch(opts: { album?: PhotoAlbum; error?: boolean; hang?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, ALBUM_PATH)) {
      if (opts.hang) return new Promise<Response>(() => {});
      if (opts.error) return Promise.reject(new Error('album down'));
      return Promise.resolve(jsonResponse({ album: opts.album ?? album() }));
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
      { path: '/app/photo/albums', name: 'photo-albums', component: stub },
      { path: '/app/photo/album/:id', name: 'photo-album', component: stub },
      { path: '/app/photo/photo/:id', name: 'photo-view', component: stub },
    ],
  });
}

async function mountPage(
  router: Router,
  id = 'alb1',
  query: Record<string, string> = { library_id: 'lib1' },
  attachToBody = false,
): Promise<VueWrapper> {
  await router.push({ path: `/app/photo/album/${id}`, query });
  await router.isReady();
  return mount(PhotoAlbumPage, {
    props: { id },
    ...(attachToBody ? { attachTo: document.body } : {}),
    global: {
      plugins: [router],
      provide: { apiBase: '' },
      stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
    },
  });
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('PhotoAlbumPage', () => {
  it('loads the album by :id (+library_id) and renders a photo grid', async () => {
    const fetchFn = stubFetch({ album: album() });
    const w = await mountPage(makeRouter());
    await flushPromises();

    const url = String(fetchFn.mock.calls[0][0]);
    expect(isRoute(url, ALBUM_PATH)).toBe(true);
    expect(url).toContain('library_id=lib1');
    expect(w.findAll('.photo-card')).toHaveLength(2);
    w.unmount();
  });

  it('shows the loading spinner while the album is in flight', async () => {
    stubFetch({ hang: true });
    const w = await mountPage(makeRouter());
    await Promise.resolve();
    expect(w.find('.loading-state').exists()).toBe(true);
    w.unmount();
  });

  it('shows the empty state for an album with no photos', async () => {
    stubFetch({ album: album({ photos: [], photo_count: 0 }) });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.text()).toContain('No photos');
    w.unmount();
  });

  it('shows the error state when the load fails: the const headline, the classified line as its description (ui-pages-035)', async () => {
    // phlix-ui__pages::S-pages-028: this was `:title="error"` — the one page in
    // the group that promoted the wire line to a heading. The PhotoAlbumsPage
    // twin's shape now holds here: a stable const title, the classified text in
    // the description slot (and hidden there when it would echo the title).
    // A plain Error keeps its own client-written message (wireErrorLine arm 3),
    // so 'album down' still surfaces — as the description, never the headline.
    stubFetch({ error: true });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.phlix-empty__title').text()).toBe('Couldn’t load album');
    expect(w.find('.phlix-empty__desc').text()).toContain('album down');
    w.unmount();
  });

  it('a registered wire code localizes the description and its server text never reaches the headline (ui-pages-035)', async () => {
    // The SQLSTATE-shaped prose the finding names: an ApiError whose body
    // carries a REGISTERED code routes through the catalog, and the server's
    // `error` text is dropped — neither the title nor the description may echo
    // it.
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, ALBUM_PATH)) {
        return Promise.reject(new ApiError('SQLSTATE[HY000]: base table missing', 401, { code: 'auth.required' }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.phlix-empty__title').text()).toBe('Couldn’t load album');
    expect(w.find('.phlix-empty__desc').text()).toBe('Please sign in to continue.');
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });

  it('shows a plain no-library empty state, not the old dev jargon, when opened without library_id (phlix-ui-pages-058)', async () => {
    const fn = stubFetch();
    const w = await mountPage(makeRouter(), 'alb1', {}); // no library_id in the query
    await flushPromises();
    expect(fn).not.toHaveBeenCalled(); // the load guard returns before any request
    expect(w.text()).toContain('No library selected');
    expect(w.text()).toContain('Open this page from your photo libraries.');
    expect(w.text()).not.toMatch(/library\s+context/i);
    w.unmount();
  });

  it('navigates to the photo view when a photo is clicked', async () => {
    stubFetch({ album: album() });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(router);
    await flushPromises();

    await w.findAll('.photo-card')[1].trigger('click');
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/photo/p2' }),
    );
    w.unmount();
  });

  it('the back button returns to the albums listing', async () => {
    stubFetch({ album: album() });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(router);
    await flushPromises();

    await w.find('.back-button').trigger('click');
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/albums' }),
    );
    w.unmount();
  });

  it('the slideshow button navigates to the slideshow scoped to this album', async () => {
    stubFetch({ album: album() });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(router);
    await flushPromises();

    await w.find('.slideshow-button').trigger('click');
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/slideshow' }),
    );
    w.unmount();
  });

  /**
   * S134 — the photo count goes through the shared plural helper.
   *
   * Pinned by mutation: swapping the helper's singular/plural arguments left the
   * whole 244-file suite GREEN before these two tests existed, so this site was
   * migrated but unproven.
   */
  describe('photo count pluralisation (S134)', () => {
    it('renders the SINGULAR noun for exactly one photo', async () => {
      stubFetch({ album: album({ photo_count: 1, photos: [photo({ id: 'p1' })] }) });
      const w = await mountPage(makeRouter());
      await flushPromises();
      expect(w.find('.photo-count').text()).toBe('1 photo');
      w.unmount();
    });

    it('renders the PLURAL noun for two photos and for zero', async () => {
      stubFetch({ album: album({ photo_count: 2 }) });
      const w = await mountPage(makeRouter());
      await flushPromises();
      expect(w.find('.photo-count').text()).toBe('2 photos');
      w.unmount();

      stubFetch({ album: album({ photo_count: 0, photos: [] }) });
      const w2 = await mountPage(makeRouter());
      await flushPromises();
      expect(w2.find('.photo-count').text()).toBe('0 photos');
      w2.unmount();
    });
  });
});

/**
 * S-ui-pages-19 (phlix-ui-pages-001 CRITICAL) — photo cards are REAL
 * focusable buttons following the BooksPage card pattern
 * (`<button type="button">`, :focus-visible ring), and Enter/Space open
 * the photo. The keyboard arms are explicit bindings: the card is a native
 * `<button>` so a real browser activates it on Enter/Space natively, but
 * jsdom synthesizes no activation behavior for keydown — the arms bind the
 * SAME openPhoto action (click stays the action wiring) and their
 * `.prevent` keeps browser activation to exactly one open.
 */
describe('PhotoAlbumPage — photo cards are real buttons (S-ui-pages-19 / pages-001)', () => {
  async function mountedWithCards(attachToBody = false) {
    stubFetch({ album: album() });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(router, 'alb1', { library_id: 'lib1' }, attachToBody);
    await flushPromises();
    push.mockClear(); // the mount-time navigation is not a card activation
    return { w, push };
  }

  it('renders every photo card as <button type="button"> — no article.photo-card remains', async () => {
    const { w } = await mountedWithCards();
    const buttons = w.findAll('button.photo-card');
    expect(buttons).toHaveLength(2);
    for (const card of buttons) {
      const el = card.element as HTMLButtonElement;
      expect(el.tagName).toBe('BUTTON');
      expect(el.type).toBe('button');
      expect(el.disabled).toBe(false);
    }
    expect(w.findAll('article.photo-card')).toHaveLength(0);
    w.unmount();
  });

  it('a photo card receives focus from the keyboard (tabbable — the old article was not)', async () => {
    const { w } = await mountedWithCards(true);
    const buttons = w.findAll('button.photo-card');
    expect(buttons).toHaveLength(2);
    const el = buttons[0].element as HTMLButtonElement;
    el.focus();
    expect(document.activeElement).toBe(el);
    w.unmount();
  });

  it('Enter opens the focused photo', async () => {
    const { w, push } = await mountedWithCards();
    const buttons = w.findAll('button.photo-card');
    expect(buttons).toHaveLength(2);
    await buttons[0].trigger('keydown.enter');
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/photo/p1' }),
    );
    w.unmount();
  });

  it('Space opens the focused photo exactly once', async () => {
    const { w, push } = await mountedWithCards();
    const buttons = w.findAll('button.photo-card');
    expect(buttons).toHaveLength(2);
    await buttons[1].trigger('keydown.space');
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/photo/p2' }),
    );
    w.unmount();
  });
});

// S-ui-pages-01 / phlix-ui-pages-005 — navigating to a different album fires
// the [id, libraryId] watcher while the previous album's detail may still be in
// flight; the slower response must never repaint the OLD album under the NEW
// album's URL.
describe('PhotoAlbumPage — stale album detail supersede [S-ui-pages-01]', () => {
  const ALBUM2_PATH = '/api/v1/photo/albums/alb2';

  function dispatchScopedFetch(alb1: Promise<Response>) {
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, ALBUM_PATH)) return alb1;
      if (isRoute(u, ALBUM2_PATH)) {
        return Promise.resolve(jsonResponse({
          album: album({ id: 'alb2', photos: [photo({ id: 'q1', name: 'q1.jpg' }), photo({ id: 'q2', name: 'q2.jpg' })] }),
        }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    return fn;
  }

  it('discards a slower album response after the newer album has painted', async () => {
    let releaseStale: (r: Response) => void = () => {};
    const stalePromise = new Promise<Response>((resolve) => { releaseStale = resolve; });
    dispatchScopedFetch(stalePromise);

    const w = await mountPage(makeRouter(), 'alb1');
    await flushPromises(); // alb1 parked in flight — nothing has painted

    await w.setProps({ id: 'alb2' });
    await flushPromises();
    expect(w.findAll('.photo-name').map((n) => n.text())).toEqual(['q1.jpg', 'q2.jpg']);

    releaseStale(jsonResponse({ album: album() })); // p1.jpg/p2.jpg
    await flushPromises();
    // The stale alb1 arrival must not repaint the grid.
    expect(w.findAll('.photo-name').map((n) => n.text())).toEqual(['q1.jpg', 'q2.jpg']);
    expect(w.text()).not.toContain('p1.jpg');
    w.unmount();
  });

  it('a superseded REJECTION never surfaces an error over the newer album', async () => {
    let rejectStale: (e: Error) => void = () => {};
    const stalePromise = new Promise<Response>((_resolve, reject) => { rejectStale = reject; });
    dispatchScopedFetch(stalePromise);

    const w = await mountPage(makeRouter(), 'alb1');
    await flushPromises();

    await w.setProps({ id: 'alb2' });
    await flushPromises();
    expect(w.findAll('.photo-card')).toHaveLength(2);

    rejectStale(new Error('album down'));
    await flushPromises();
    expect(w.text()).not.toContain('album down');
    expect(w.findAll('.photo-name').map((n) => n.text())).toEqual(['q1.jpg', 'q2.jpg']);
    w.unmount();
  });
});
