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
import { setActivePinia, createPinia } from 'pinia';
import PhotoAlbumsPage from './PhotoAlbumsPage.vue';
import { focusable, focusableRegistry, setSpatialStampsEnabled } from '../directives/focusable';
import { ALBUM_GRID_GEOMETRY, computePhotoBand } from '../components/virtual-grid';
import { isRoute } from '../test/route-match';

/**
 * The two exact routes this page reads: the library list (`api/libraries.ts:69`)
 * and the album list (`api/photos.ts:41`).
 *
 * S193: matched with {@link isRoute} — the pathname (query stripped) must END WITH
 * the route — because `u.includes('/api/v1/photo/albums')` also matches
 * `/api/v1/photo/albums-MUTATED` AND the per-album detail route, so the stub
 * answered routes it does not model and both endpoint assertions agreed with it.
 * `endsWith`, not `===`: the media base legitimately prefixes the path on the hub.
 */
const LIBRARIES_PATH = '/api/v1/libraries';
const ALBUMS_PATH = '/api/v1/photo/albums';
import type { PhotoAlbum } from '../types/photo';

// ---------------------------------------------------------------------------
// Test data + fetch stub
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

function album(over: Partial<PhotoAlbum> = {}): PhotoAlbum {
  return {
    id: 'alb1',
    date: '2024-03-15',
    photo_count: 5,
    cover_photo: {
      id: 'p1',
      name: 'p1.jpg',
      path: '/p1.jpg',
      thumbnail_url: 'thumb.jpg',
      full_url: 'full.jpg',
    },
    photos: [],
    ...over,
  };
}

/**
 * Stub fetch for BOTH the libraries read endpoint (the store loads first) and
 * the photo albums endpoint. `error`/`hang` scope the albums response only.
 */
function stubFetch(opts: {
  libraries?: Array<{ id: string; name: string; type: string }>;
  albums?: PhotoAlbum[];
  error?: boolean;
  /** Non-Error rejection: the page's generic fallback line is what renders. */
  errorString?: boolean;
  hang?: boolean;
} = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, LIBRARIES_PATH)) {
      return Promise.resolve(jsonResponse({
        libraries: opts.libraries ?? [{ id: 'lib1', name: 'My Photos', type: 'photo' }],
      }));
    }
    if (isRoute(u, ALBUMS_PATH)) {
      if (opts.hang) return new Promise<Response>(() => {});
      if (opts.error) return Promise.reject(new Error('albums down'));
      if (opts.errorString) return Promise.reject('albums boom');
      return Promise.resolve(jsonResponse({ albums: opts.albums ?? [album()] }));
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
    ],
  });
}

function mountPage(router: Router, attachToBody = false, config?: Record<string, unknown>): VueWrapper {
  return mount(PhotoAlbumsPage, {
    ...(attachToBody ? { attachTo: document.body } : {}),
    global: {
      plugins: [router, createPinia()],
      // S-ui-pages-24: production registers v-focusable globally (createPhlixApp);
      // harness mounts here need the same binding. Flag-off ⇒ directive inert.
      directives: { focusable },
      provide: { apiBase: '', ...(config ? { phlixConfig: config } : {}) },
      stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
    },
  });
}

beforeEach(() => {
  setActivePinia(createPinia());
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('PhotoAlbumsPage', () => {
  it('loads libraries then albums on mount and renders album cards', async () => {
    const fetchFn = stubFetch({ albums: [album({ id: 'a1', date: '2024-03-15' })] });
    const w = mountPage(makeRouter());
    await flushPromises();

    expect(fetchFn.mock.calls.some((c) => isRoute(c[0], LIBRARIES_PATH))).toBe(true);
    expect(fetchFn.mock.calls.some((c) => isRoute(c[0], ALBUMS_PATH))).toBe(true);
    const cards = w.findAll('.album-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].text()).toContain('2024-03-15');
    expect(cards[0].text()).toContain('5 photos');
    w.unmount();
  });

  it('shows the loading spinner while albums are in flight', async () => {
    stubFetch({ hang: true });
    const w = mountPage(makeRouter());
    // Let the libraries load resolve so libraryId is set and loadAlbums starts.
    await flushPromises();
    expect(w.find('.loading-state').exists()).toBe(true);
    expect(w.find('.album-card').exists()).toBe(false);
    w.unmount();
  });

  it('shows the empty state when the library has no albums', async () => {
    stubFetch({ albums: [] });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.text()).toContain('No albums yet');
    expect(w.find('.album-card').exists()).toBe(false);
    w.unmount();
  });

  it('shows the error state when the albums load fails', async () => {
    stubFetch({ error: true });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.text()).toContain('albums down');
    w.unmount();
  });

  it('renders the load failure in ONE voice: the card title, with the echo suppressed off the description', async () => {
    // pages-029: the title used to read "Couldn't load albums" while the
    // description fallback said "Failed to load albums" — one card, two
    // voices. The fallback now IS the title string, and the description
    // channel hides itself whenever it would merely echo the title.
    stubFetch({ errorString: true });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.phlix-empty__title').text()).toBe('Couldn’t load albums');
    expect(w.find('.phlix-empty__desc').exists()).toBe(false);
    expect(w.text().split('Couldn’t load albums').length - 1).toBe(1);
    w.unmount();
  });

  it('navigates to the path-based album route when a card is clicked', async () => {
    stubFetch({ albums: [album({ id: 'alb42', date: '2024-05-01' })] });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage(router);
    await flushPromises();

    await w.find('.album-card').trigger('click');
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/album/alb42' }),
    );
    w.unmount();
  });
});

/**
 * S-ui-pages-19 (phlix-ui-pages-001 CRITICAL) — album cards are REAL
 * focusable buttons following the BooksPage card pattern
 * (`<button type="button">`, :focus-visible ring), and Enter/Space open
 * the album. Explicit keyboard arms for the same reason as the
 * PhotoAlbumPage twin above: jsdom synthesizes no button activation from
 * keydown; the arms bind the SAME openAlbum action and `.prevent` keeps
 * real-browser activation to exactly one open.
 */
describe('PhotoAlbumsPage — album cards are real buttons (S-ui-pages-19 / pages-001)', () => {
  async function mountedWithCards(attachToBody = false) {
    stubFetch({ albums: [album({ id: 'alb7', date: '2024-06-01' }), album({ id: 'alb8', date: '2024-06-02' })] });
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountPage(router, attachToBody);
    await flushPromises();
    return { w, push };
  }

  it('renders every album card as <button type="button"> — no article.album-card remains', async () => {
    const { w } = await mountedWithCards();
    const buttons = w.findAll('button.album-card');
    expect(buttons).toHaveLength(2);
    for (const card of buttons) {
      const el = card.element as HTMLButtonElement;
      expect(el.tagName).toBe('BUTTON');
      expect(el.type).toBe('button');
      expect(el.disabled).toBe(false);
    }
    expect(w.findAll('article.album-card')).toHaveLength(0);
    w.unmount();
  });

  it('an album card receives focus from the keyboard (tabbable — the old article was not)', async () => {
    const { w } = await mountedWithCards(true);
    const buttons = w.findAll('button.album-card');
    expect(buttons).toHaveLength(2);
    const el = buttons[0].element as HTMLButtonElement;
    el.focus();
    expect(document.activeElement).toBe(el);
    w.unmount();
  });

  it('Enter opens the focused album', async () => {
    const { w, push } = await mountedWithCards();
    const buttons = w.findAll('button.album-card');
    expect(buttons).toHaveLength(2);
    await buttons[0].trigger('keydown.enter');
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/album/alb7' }),
    );
    w.unmount();
  });

  it('Space opens the focused album exactly once', async () => {
    const { w, push } = await mountedWithCards();
    const buttons = w.findAll('button.album-card');
    expect(buttons).toHaveLength(2);
    await buttons[1].trigger('keydown.space');
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/album/alb8' }),
    );
    w.unmount();
  });
});

// S-ui-pages-01 / phlix-ui-pages-005 — the libraryId watcher refires loadAlbums
// while the previous library's list may still be in flight; the slower response
// must never repaint the OLD library's albums under the NEW library's URL.
describe('PhotoAlbumsPage — stale album list supersede [S-ui-pages-01]', () => {
  function stubLibraryScopedFetch(
    lib1: Promise<Response> | (() => Promise<Response>),
  ) {
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, LIBRARIES_PATH)) {
        return Promise.resolve(jsonResponse({
          libraries: [
            { id: 'lib1', name: 'Photos A', type: 'photo' },
            { id: 'lib2', name: 'Photos B', type: 'photo' },
          ],
        }));
      }
      if (isRoute(u, ALBUMS_PATH)) {
        if (u.includes('library_id=lib2')) {
          return Promise.resolve(jsonResponse({
            albums: [album({ id: 'b1', date: '2021-06-06', photo_count: 7 })],
          }));
        }
        return typeof lib1 === 'function' ? lib1() : lib1;
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    return fn;
  }

  it('discards a slower library response after the newer library has painted', async () => {
    let releaseStale: (r: Response) => void = () => {};
    const stalePromise = new Promise<Response>((resolve) => { releaseStale = resolve; });
    stubLibraryScopedFetch(stalePromise);

    const router = makeRouter();
    await router.push({ path: '/app/photo/albums', query: { library_id: 'lib1' } });
    const w = mountPage(router);
    await flushPromises(); // libraries land, lib1 albums parked

    await router.push({ path: '/app/photo/albums', query: { library_id: 'lib2' } });
    await flushPromises();
    expect(w.text()).toContain('June 2021');
    expect(w.findAll('.album-card')).toHaveLength(1);

    releaseStale(jsonResponse({ albums: [album({ id: 'a1', date: '2020-01-01', photo_count: 999 })] }));
    await flushPromises();
    // The stale lib1 arrival must not repaint: no January 2020 group, no 999-photo card.
    expect(w.text()).not.toContain('January 2020');
    expect(w.text()).not.toContain('999 photos');
    expect(w.text()).toContain('June 2021');
    w.unmount();
  });

  it('a superseded REJECTION never surfaces an error over the newer library', async () => {
    let rejectStale: (e: Error) => void = () => {};
    const stalePromise = new Promise<Response>((_resolve, reject) => { rejectStale = reject; });
    stubLibraryScopedFetch(stalePromise);

    const router = makeRouter();
    await router.push({ path: '/app/photo/albums', query: { library_id: 'lib1' } });
    const w = mountPage(router);
    await flushPromises();

    await router.push({ path: '/app/photo/albums', query: { library_id: 'lib2' } });
    await flushPromises();
    expect(w.text()).toContain('June 2021');

    rejectStale(new Error('albums down'));
    await flushPromises();
    expect(w.text()).not.toContain('albums down');
    expect(w.text()).toContain('June 2021');
    w.unmount();
  });
});

/**
 * S-ui-pages-40 / phlix-ui-pages-009 — the month/year group headers must format
 * in the app's configured locale (the header used a hardcoded `en-US` tag) and
 * the 'Undated' bucket label must come from the messages catalog, so overrides
 * reach it like every other localized surface.
 */
describe('PhotoAlbumsPage locale-aware group headers (S-ui-pages-40)', () => {
  async function mountWithAlbum(config: Record<string, unknown> | undefined, date: string) {
    stubFetch({ albums: [album({ id: 'a1', date })] });
    const router = makeRouter();
    await router.push({ path: '/app/photo/albums', query: { library_id: 'lib1' } });
    const w = config ? mountPage(router, false, config) : mountPage(router);
    await flushPromises();
    return w;
  }

  it('formats the month header in the configured app locale', async () => {
    const w = await mountWithAlbum({ locale: 'de' }, '2021-06-06');
    // German 'Juni 2021' — the removed en-US hardcode rendered 'June 2021' here.
    expect(w.find('.group-label').text()).toBe('Juni 2021');
    w.unmount();
  });

  it('normalizes underscore locales: raw pt_BR is an invalid Intl tag (RangeError)', async () => {
    const w = await mountWithAlbum({ locale: 'pt_BR' }, '2024-03-15');
    expect(w.find('.group-label').text()).toMatch(/março de 2024/i);
    w.unmount();
  });

  it('renders the Undated group label from the messages catalog (override)', async () => {
    // 'Unknown' has no dash parts — it falls into the undated bucket; the card
    // title is types/photo.ts territory (out of this step's scope), so the
    // assertion targets the group header element itself.
    const w = await mountWithAlbum(
      { locale: 'de', messages: { photos: { undated: 'Ohne Datum' } } },
      'Unknown',
    );
    expect(w.find('.group-label').text()).toBe('Ohne Datum');
    w.unmount();
  });

  it('defaults to the catalog label when no phlixConfig is provided', async () => {
    const w = await mountWithAlbum(undefined, 'Unknown');
    expect(w.find('.group-label').text()).toBe('Undated');
    w.unmount();
  });

  it('tripwire: the page source no longer hardcodes an en-US Intl locale', () => {
    const source = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), './PhotoAlbumsPage.vue'),
      'utf8',
    );
    expect(source).not.toMatch(/toLocaleDateString\(\s*['"]en-US['"]/);
  });
});

// S-ui-pages-24 (phlix-ui-pages-011) — the pilot-stamping proof. The web
// default (flag OFF) keeps the card DOM byte-identical (pinned in the
// directive's own suite); here we flip the host opt-in and demand the REAL
// page's stamped regions enter the engine registry with the right group/order —
// "the registry is provably non-empty on a primary region when a host enables
// the engine" is an AC of the step, and page-shaped fixtures don't prove it.
describe('PhotoAlbumsPage spatial stamping (host enabled)', () => {
  afterEach(() => {
    setSpatialStampsEnabled(false);
    focusableRegistry.clear();
  });

  it('album cards enter the registry with group/order when the host is on', async () => {
    setSpatialStampsEnabled(true);
    stubFetch({ albums: [album({ id: 'a1' }), album({ id: 'a2' })] });
    const w = mountPage(makeRouter());
    await flushPromises();
    const cards = w.findAll('.album-card').map((c) => c.element as HTMLElement);
    expect(cards).toHaveLength(2);
    expect(focusableRegistry.size).toBeGreaterThanOrEqual(2);
    expect(cards.every((el) => focusableRegistry.has(el))).toBe(true);
    expect(cards[0].getAttribute('data-focus-group')).toBe('albums');
    expect(cards[0].getAttribute('data-focus-order')).toBe('0');
    expect(cards[1].getAttribute('data-focus-order')).toBe('1');
    w.unmount();
    expect(cards.every((el) => !focusableRegistry.has(el))).toBe(true);
  });
});

/**
 * phlix-ui__pages::S-pages-009 (finding ui-pages-025; the ui-pages-010 band
 * law applied across the WHOLE listing) — the albums grid is windowed. The
 * server groups one album per date, so a long-lived library is a linearly
 * growing set of `v-focusable` cards, and useSpatialNav's per-keypress
 * `liveCandidates()` re-measures the WHOLE registry. The band is
 * `computeGroupedBand` over ALBUM_GRID_GEOMETRY — a GLOBAL band: a per-group
 * window mounts every group's head anyway (834 twelve-album months would still
 * paint 10,000 cards), so groups outside the band are height, not DOM. jsdom
 * supplies no layout, so the band runs on the page's CSS max-width (1400px) as
 * its fallback — which is what makes the ceiling provable here rather than
 * only observable in Chrome.
 */
describe('PhotoAlbumsPage — windowed albums grid [S-pages-009]', () => {
  function datedAlbums(n: number): PhotoAlbum[] {
    // Spread across distinct months so the GROUPING itself (the global band
    // skipping whole month sections) is what the ceiling pins, not one giant
    // group.
    return Array.from({ length: n }, (_, i) => {
      const year = 2000 + Math.floor(i / 12);
      const month = String((i % 12) + 1).padStart(2, '0');
      return album({ id: `alb${i}`, date: `${year}-${month}-01`, photo_count: 3 + (i % 7) });
    });
  }

  beforeEach(() => {
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });
  afterEach(() => {
    setSpatialStampsEnabled(false);
    focusableRegistry.clear();
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });

  async function mountedWith(n: number): Promise<VueWrapper> {
    stubFetch({ albums: datedAlbums(n) });
    const w = mountPage(makeRouter());
    await flushPromises();
    return w;
  }

  it('the global band is bounded: a 10k-album library mounts ≤200 cards', async () => {
    const w = await mountedWith(10_000);
    const cards = w.findAll('button.album-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(200);
    // Only the intersecting month sections exist at all: the pre-global-band
    // draft mounted every group's head and blew past the ceiling here.
    const labels = w.findAll('.group-label');
    expect(labels.length).toBeGreaterThan(0);
    expect(labels.length).toBeLessThan(100);
    w.unmount();
  });

  it('scrolling slides the global band: whole groups leave, later groups arrive', async () => {
    const w = await mountedWith(10_000);
    const headLabels = w.findAll('.group-label').map((l) => l.text());
    Object.defineProperty(window, 'scrollY', { value: 300_000, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    const cards = w.findAll('button.album-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(200);
    const deepLabels = w.findAll('.group-label').map((l) => l.text());
    expect(deepLabels).not.toEqual(headLabels);
    w.unmount();
  });

  it('a group smaller than the band renders whole (window is a ceiling, not a truncation)', async () => {
    // 3 albums in 3 distinct months: every card mounts and the page keeps its
    // plain flow — no absolute positioning, no reserved heights.
    const w = await mountedWith(3);
    expect(w.findAll('button.album-card')).toHaveLength(3);
    expect(w.find('.albums-content').attributes('style') ?? '').toBe('');
    expect(w.find('.album-group').attributes('style') ?? '').toBe('');
    w.unmount();
  });

  it('each group carries its own sizer that reserves the group height', async () => {
    // One group with 200 albums in the same month: the band mounts a window,
    // the sizer reserves the FULL group height (rows × pitch).
    const many = Array.from({ length: 200 }, (_, i) =>
      album({ id: `x${i}`, date: '2024-05-01', photo_count: 4 }),
    );
    stubFetch({ albums: many });
    const w = mountPage(makeRouter());
    await flushPromises();
    const band = computePhotoBand({
      ...ALBUM_GRID_GEOMETRY,
      scrollTop: 0,
      viewportHeight: window.innerHeight,
      containerWidth: 0,
      itemCount: 200,
    });
    const sizers = w.findAll('.albums-grid-sizer');
    expect(sizers).toHaveLength(1);
    const heightMatch = /height:\s*([0-9.]+)px/.exec(sizers[0].attributes('style') ?? '');
    expect(heightMatch, sizers[0].attributes('style')).not.toBeNull();
    expect(Number.parseFloat(heightMatch![1])).toBeCloseTo(band.totalHeight, 0);
    expect(w.findAll('button.album-card').length).toBeLessThanOrEqual(band.endIndex);
    w.unmount();
  });

  it('the registry stays bounded by the band when the host is on (ui-pages-025)', async () => {
    setSpatialStampsEnabled(true);
    const w = await mountedWith(10_000);
    // Every registry entry is a mounted card (plus the header controls); the
    // unmounted tail never reached the directive at all. Pre-fix the registry
    // grew with the library.
    expect(focusableRegistry.size).toBeLessThanOrEqual(200);
    const cards = w.findAll('button.album-card').map((c) => c.element as HTMLElement);
    for (const el of cards) expect(focusableRegistry.has(el)).toBe(true);
    w.unmount();
  });

  /**
   * r1 [minor] (S-pages-009) — the grouped band must run on the scroll OFFSET
   * FROM THE CONTENT BOX, not the raw document scrollY: `computeGroupedBand`'s
   * modeled tops start at the top of `.albums-content`, so feeding document
   * scroll made the band lead the viewport by the page header + padding. The
   * cure caches `rect.top` in measure(); these pins prove the cache is real by
   * translation invariance — with the content box mocked at a document offset
   * of DOC_TOP, scrolling to DOC_TOP + X must paint exactly what the unoffset
   * page paints at scroll X.
   */
  function mockContentRect(docTop: number, width: number): void {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const isContent = this.classList.contains('albums-content');
      const top = isContent ? docTop - window.scrollY : 0;
      const w = isContent ? width : 0; // 0 width → other readers keep the fallback
      return {
        top,
        left: 0,
        right: w,
        bottom: top + 1000,
        width: w,
        height: 1000,
        x: 0,
        y: top,
        toJSON: () => ({}),
      } as DOMRect;
    });
  }

  it('the band follows the content box, not the document: a header offset cannot lead the scroll (r1 minor)', async () => {
    const WIDTH = ALBUM_GRID_GEOMETRY.fallbackWidth; // keep the pitch identical to the fallback
    const X = 300_000;
    // scheduleMeasure() runs rAF inline so the mount-time measure is deterministic.
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });

    // Baseline: no offset (rect.top ≡ 0) — the band the unoffset page paints.
    mockContentRect(0, WIDTH);
    const plain = await mountedWith(10_000);
    Object.defineProperty(window, 'scrollY', { value: X, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    const baseline = plain.findAll('.group-label').map((l) => l.text());
    expect(baseline.length).toBeGreaterThan(0);
    plain.unmount();

    // Same page, but the content box sits DOC_TOP px down the document: the
    // section tops are modeled from THAT box, so the band has to park where it
    // parked at scroll X without the offset — not 200px earlier.
    const DOC_TOP = 200;
    mockContentRect(DOC_TOP, WIDTH);
    const w = await mountedWith(10_000);
    Object.defineProperty(window, 'scrollY', { value: DOC_TOP + X, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    expect(w.findAll('.group-label').map((l) => l.text())).toEqual(baseline);
    w.unmount();
  });

  it('structural pin: the card binding comes from the factory, not an inline literal', () => {
    const source = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), './PhotoAlbumsPage.vue'),
      'utf8',
    );
    expect(source).toContain("v-focusable=\"focusBinding('albums', entry.index)\"");
    expect(source).not.toContain("{ group: 'albums', order: i }");
  });
});
