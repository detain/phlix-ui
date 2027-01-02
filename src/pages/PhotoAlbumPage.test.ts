/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import PhotoAlbumPage from './PhotoAlbumPage.vue';
import { isRoute } from '../test/route-match';
import { ApiError } from '../api/errors';
import {
  focusableRegistry,
  setSpatialStampsEnabled,
  __resetForTesting,
} from '../directives/focusable';
import { computePhotoBand, PHOTO_GRID_GEOMETRY } from '../components/virtual-grid';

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

/**
 * phlix-ui__pages::S-pages-009 (findings ui-pages-010 / ui-pages-025 /
 * ui-pages-063) — the windowed album grid.
 *
 * The pre-fix template was a plain `v-for="(photo, i) in album.photos"`: the
 * server ships up to 10,000 photos in ONE payload, so every one mounted a
 * `<button>` + `<img>` + three keydown arms + a fresh per-card `v-focusable`
 * literal, and `loading=lazy` deferred only the fetch — the DOM/directive/
 * registry cost landed on the TV SoC in full. These pins hold the cure: the
 * mounted set is bounded by the computePhotoBand window NO MATTER the fixture
 * size (jsdom supplies no layout, which is exactly why the band runs on the
 * page's CSS max-width as its fallback — see virtual-grid.ts), the band slides
 * with scroll, the sizer reserves the unmounted rows, and the spatial-nav
 * registry (ui-pages-025's per-keypress O(n) rect scan) is bounded by the band.
 * RED at anchor: every bound below blows up against the old all-photos render.
 */
describe('PhotoAlbumPage — windowed photo grid [S-pages-009]', () => {
  function manyPhotos(n: number): Photo[] {
    return Array.from({ length: n }, (_, i) => photo({ id: `p${i}`, name: `p${i}.jpg` }));
  }

  beforeEach(() => {
    // jsdom's scrollY is pinned by these tests (the MediaGrid harness idiom);
    // normalize on entry so a sibling file's fake value cannot leak in.
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });
  afterEach(() => {
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    __resetForTesting();
  });

  async function mountedWith(n: number): Promise<VueWrapper> {
    stubFetch({ album: album({ photo_count: n, photos: manyPhotos(n) }) });
    const w = await mountPage(makeRouter());
    await flushPromises();
    return w;
  }

  it('a 10,000-photo album mounts ≤200 card buttons — the acceptance ceiling', async () => {
    const w = await mountedWith(10_000);
    // The counter still speaks the WHOLE album: windowing the DOM must not
    // window the data (photo_count is the server's number, not the band's).
    expect(w.find('.photo-count').text()).toBe('10000 photos');
    const cards = w.findAll('button.photo-card');
    // jsdom's innerHeight is 768: visibleRows = ceil(768/313.33)+1 = 4, plus
    // the 3-row overscan below = 7 rows × 6 columns = 42 mounted at the head.
    expect(cards).toHaveLength(42);
    expect(cards.length).toBeLessThanOrEqual(200);
    // At the head the band sits flush: photo 0 is mounted, the first
    // off-band photo is not.
    expect(cards[0].text()).toContain('p0.jpg');
    expect(cards[cards.length - 1].text()).toContain('p41.jpg');
    expect(w.text()).not.toContain('p42.jpg');
    w.unmount();
  });

  it('the band slides with scroll and stays bounded deep in the album', async () => {
    const w = await mountedWith(10_000);
    // Deep scroll: firstVisible = floor(5000 / 313.33) = 15, startRow = 15-3
    // = 12 → startIndex 72; the head photo leaves the DOM entirely.
    Object.defineProperty(window, 'scrollY', { value: 5000, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    const cards = w.findAll('button.photo-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(200);
    expect(cards[0].text()).toContain('p72.jpg');
    expect(w.text()).not.toContain('p0.jpg');
    w.unmount();
  });

  it('the sizer reserves the FULL album height and the band rides it at padTop', async () => {
    const w = await mountedWith(10_000);
    const band = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 0,
      viewportHeight: window.innerHeight,
      containerWidth: 0,
      itemCount: 10_000,
    });
    const sizer = w.find('.photo-grid-sizer');
    expect(sizer.exists()).toBe(true);
    // jsdom's CSSOM rounds px on serialization; compare the NUMBER, not the string.
    const heightMatch = /height:\s*([0-9.]+)px/.exec(sizer.attributes('style') ?? '');
    expect(heightMatch, sizer.attributes('style')).not.toBeNull();
    expect(Number.parseFloat(heightMatch![1])).toBeCloseTo(band.totalHeight, 0);
    expect(sizer.attributes('style')).toContain('position: relative');
    const translateOf = (style: string | undefined): number => {
      const m = /translateY\(([0-9.]+)px\)/.exec(style ?? '');
      return m ? Number.parseFloat(m[1]) : NaN;
    };
    expect(translateOf(w.find('.photo-grid').attributes('style'))).toBeCloseTo(band.padTop, 0);

    // Scrolled: the band's padTop moves the inner grid down inside the sizer —
    // the scrollbar position a real browser shows is the UNMOUNTED rows' height.
    Object.defineProperty(window, 'scrollY', { value: 5000, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    const deep = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 5000,
      viewportHeight: window.innerHeight,
      containerWidth: 0,
      itemCount: 10_000,
    });
    expect(deep.padTop).toBeGreaterThan(band.padTop);
    expect(translateOf(w.find('.photo-grid').attributes('style'))).toBeCloseTo(deep.padTop, 0);
    w.unmount();
  });

  it('a small album is NOT windowed: no sizer reservation, every card mounts', async () => {
    // The 2-card fixtures every other test here uses must keep rendering whole
    // (the window is a ceiling, never a truncation of a set that fits).
    const w = await mountedWith(2);
    const cards = w.findAll('button.photo-card');
    expect(cards).toHaveLength(2);
    const sizer = w.find('.photo-grid-sizer');
    expect(sizer.attributes('style') ?? '').toBe('');
    w.unmount();
  });

  it('the focus registry stays bounded by the band, not the album (ui-pages-025)', async () => {
    // TV boot: stamps ON. The pre-fix page grew the registry to 10,002 entries
    // and useSpatialNav's liveCandidates() re-measured every one per keypress.
    setSpatialStampsEnabled(true);
    const w = await mountedWith(10_000);
    // 42 band cards (see the ceiling test's arithmetic) + the 2 header action
    // buttons — the cards OUTSIDE the band never mounted, so the directive
    // never saw them at all. Pre-fix this was 10,002.
    expect(focusableRegistry.size).toBeLessThanOrEqual(200);
    expect(focusableRegistry.size).toBe(44);
    w.unmount();
  });

  it('the per-card binding comes from the cached factory — no inline literal (ui-pages-025)', () => {
    // Structural pin: the render must ask the factory, never re-build the
    // object. (The factory's own identity law is pinned in
    // directives/focusable.test.ts.)
    const src = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'PhotoAlbumPage.vue'),
      'utf8',
    );
    expect(src).toContain("v-focusable=\"focusBinding('photos', entry.index)\"");
    expect(src).not.toContain("{ group: 'photos', order: i }");
  });

  /**
   * r1 [major] — the measured/observed box must be the UNTRANSFORMED sizer.
   *
   * `.photo-grid` rides `.photo-grid-sizer` at `translateY(padTop)`, and a
   * browser's `getBoundingClientRect()` includes the element's own transform, so
   * caching the scroll origin off the inner grid folds `padTop` into `sizerTop`
   * on every re-measure: deep in a large album the band stops following the
   * scroll and the viewport paints an empty grid. jsdom has no layout at all,
   * which is why the MediaGrid harness mocks the rect (`mockLayout`) — these two
   * pins put that mock on this page.
   */
  function mockGridRects(sizer: HTMLElement, inner: HTMLElement, docTop: number, width: number): void {
    const rectOf = (el: HTMLElement, translated: boolean): DOMRect => {
      const m = translated ? /translateY\(([-0-9.]+)px\)/.exec(el.getAttribute('style') ?? '') : null;
      const top = docTop - window.scrollY + (m ? Number.parseFloat(m[1]) : 0);
      return {
        top,
        left: 0,
        right: width,
        bottom: top + 1000,
        width,
        height: 1000,
        x: 0,
        y: top,
        toJSON: () => ({}),
      } as DOMRect;
    };
    vi.spyOn(sizer, 'getBoundingClientRect').mockImplementation(() => rectOf(sizer, false));
    vi.spyOn(inner, 'getBoundingClientRect').mockImplementation(() => rectOf(inner, true));
  }

  it('a re-measure while windowed keeps the band on the scroll — the sizer is measured, not the translated grid (r1 major)', async () => {
    const DOC_TOP = 300; // the page header + padding above the grid
    const WIDTH = PHOTO_GRID_GEOMETRY.fallbackWidth; // == the fallback: sizerTop is the ONLY variable
    const SCROLL = 500_000; // deep in the 10k fixture, where padTop is ~499k
    // scheduleMeasure() goes through rAF; run it inline so the re-measure is
    // deterministic (the MediaGrid harness idiom).
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    const w = await mountedWith(10_000);
    const sizer = w.find('.photo-grid-sizer').element as HTMLElement;
    const inner = w.find('.photo-grid').element as HTMLElement;
    mockGridRects(sizer, inner, DOC_TOP, WIDTH);

    // Park deep, then re-measure (a window resize — the ResizeObserver's browser
    // twin on the same path) and scroll again on the same tick.
    Object.defineProperty(window, 'scrollY', { value: SCROLL, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    window.dispatchEvent(new Event('resize'));
    await flushPromises();
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();

    const expected = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: SCROLL - DOC_TOP,
      viewportHeight: window.innerHeight,
      containerWidth: WIDTH,
      itemCount: 10_000,
    });
    // Non-vacuity: the correct band is deep in the album, and a sizerTop
    // inflated by padTop re-parks it at the head (scrollTop ≈ 879 → row 0).
    expect(expected.startIndex).toBeGreaterThan(0);
    const cards = w.findAll('button.photo-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(200);
    expect(cards[0].text()).toContain(`p${expected.startIndex}.jpg`);
    w.unmount();
  });

  it('the ResizeObserver observes the sizer, never the translated inner grid (r1 major)', async () => {
    // The observed box is what decides WHEN the origin is re-cached. On the inner
    // grid the band's own height changes fire it (the tail clamp 10 rows → 9 →
    // …), which is how the corruption above gets produced without any resize.
    const observed: Element[] = [];
    class ROStub {
      constructor(_cb: ResizeObserverCallback) {}
      observe(el: Element): void {
        observed.push(el);
      }
      unobserve(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal('ResizeObserver', ROStub);
    const w = await mountedWith(10_000);
    expect(observed).toContain(w.find('.photo-grid-sizer').element);
    expect(observed).not.toContain(w.find('.photo-grid').element);
    w.unmount();
  });

  it('the main grid cards keep loading=lazy and the band never re-mounts on a scroll tick that does not move it', async () => {
    const w = await mountedWith(10_000);
    const first = w.findAll('button.photo-card')[0].element;
    // A scroll event that lands on the SAME row band must not churn the DOM:
    // the computed re-runs but the band is identical, so the element survives.
    Object.defineProperty(window, 'scrollY', { value: 5, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    expect(w.findAll('button.photo-card')[0].element).toBe(first);
    const img = w.find('.photo-card img');
    expect(img.attributes('loading')).toBe('lazy');
    w.unmount();
  });
});
