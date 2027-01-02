/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper, type DOMWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import PhotoSlideshowPage from './PhotoSlideshowPage.vue';
import { isRoute } from '../test/route-match';
import { computeStripWindow, STRIP_WINDOW_RADIUS } from '../components/virtual-grid';

/**
 * The exact slideshow route `photoApi.getSlideshow` builds (`api/photos.ts:102`).
 *
 * S193: matched with {@link isRoute} — the pathname (query stripped) must END WITH
 * this — because `u.includes('/api/v1/photo/slideshow')` also matches
 * `/api/v1/photo/slideshow-MUTATED`, so the stub answered a route that would 404
 * and the endpoint assertion agreed. `endsWith`, not `===`: the media base
 * legitimately prefixes the path on the hub.
 */
const SLIDESHOW_PATH = '/api/v1/photo/slideshow';
import type { SlideshowItem } from '../types/photo';

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function slide(id: string, over: Partial<SlideshowItem> = {}): SlideshowItem {
  return {
    id,
    url: `full-${id}.jpg`,
    thumbnail_url: `thumb-${id}.jpg`,
    caption: `Caption ${id}`,
    interval: 5,
    ...over,
  };
}

function stubFetch(opts: { slides?: SlideshowItem[]; interval?: number; error?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, SLIDESHOW_PATH)) {
      if (opts.error) return Promise.reject(new Error('slideshow down'));
      return Promise.resolve(jsonResponse({
        slideshow: opts.slides ?? [slide('s1'), slide('s2'), slide('s3')],
        interval: opts.interval ?? 5,
      }));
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
      { path: '/app/photo/slideshow', name: 'photo-slideshow', component: stub },
    ],
  });
}

async function mountPage(
  router: Router,
  query: Record<string, string> = { library_id: 'lib1', album: 'alb1', interval: '5' },
): Promise<VueWrapper> {
  await router.push({ path: '/app/photo/slideshow', query });
  await router.isReady();
  return mount(PhotoSlideshowPage, {
    global: {
      plugins: [router],
      provide: { apiBase: '' },
      stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('PhotoSlideshowPage', () => {
  beforeEach(() => localStorage.clear());

  it('reads the query params and requests the slideshow scoped to the album', async () => {
    const fetchFn = stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const url = String(fetchFn.mock.calls[0][0]);
    expect(isRoute(url, SLIDESHOW_PATH)).toBe(true);
    expect(url).toContain('library_id=lib1');
    expect(url).toContain('album_id=alb1');
    expect(url).toContain('interval=5');
    w.unmount();
  });

  it('renders the counter, the current slide, and the thumbnail strip', async () => {
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')] });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.slide-counter').text()).toContain('1 / 3');
    expect(w.find('.slide-image').attributes('src')).toBe('full-s1.jpg');
    expect(w.findAll('.thumbnail')).toHaveLength(3);
    w.unmount();
  });

  it('advances with the next button and steps back with prev', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();

    await w.findAll('.main-controls button')[2].trigger('click'); // next
    expect(w.find('.slide-counter').text()).toContain('2 / 3');

    await w.findAll('.main-controls button')[0].trigger('click'); // prev
    expect(w.find('.slide-counter').text()).toContain('1 / 3');
    w.unmount();
  });

  it('toggles play/pause via the center transport button', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const playBtn = () => w.findAll('.main-controls button')[1];
    // Starts playing → shows the pause glyph.
    expect(playBtn().find('.icon').attributes('data-icon')).toBe('pause');
    await playBtn().trigger('click');
    expect(playBtn().find('.icon').attributes('data-icon')).toBe('play');
    w.unmount();
  });

  it('exits back to the album when the exit control is clicked', async () => {
    stubFetch();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountPage(router);
    await flushPromises();
    // The exit button is the last control in the row.
    const controls = w.findAll('.controls-row button');
    await controls[controls.length - 1].trigger('click');
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/album/alb1' }),
    );
    w.unmount();
  });

  it('auto-advances on the interval timer while playing', async () => {
    vi.useFakeTimers();
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises(); // resolve the fetch and arm the interval timer
    expect(w.find('.slide-counter').text()).toContain('1 / 3');

    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(w.find('.slide-counter').text()).toContain('2 / 3');

    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(w.find('.slide-counter').text()).toContain('3 / 3');
    w.unmount();
  });

  it('shows the error state and stays interactive on failure', async () => {
    stubFetch({ error: true });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.text()).toContain('slideshow down');
    w.unmount();
  });
});

describe('PhotoSlideshowPage — Space vs focused control (R-1)', () => {
  /**
   * The page listens on WINDOW, so the key events must actually bubble there:
   * mount with `attachTo: document.body` (the default detached root would stop
   * propagation at the fragment and every dispatch would silently no-op).
   */
  async function mountConnected(): Promise<VueWrapper> {
    const router = makeRouter();
    await router.push({ path: '/app/photo/slideshow', query: { library_id: 'lib1', album: 'alb1', interval: '5' } });
    await router.isReady();
    return mount(PhotoSlideshowPage, {
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: { apiBase: '' },
        stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
      },
    });
  }

  function spaceKey(): KeyboardEvent {
    return new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
  }

  /** The center transport button's glyph — 'pause' while playing, 'play' once paused. */
  function transportIcon(w: VueWrapper): string | undefined {
    return w.findAll('.main-controls button')[1].find('.icon').attributes('data-icon');
  }

  it('Space on a <button> thumbnail is left to the control: no preventDefault, no play-toggle', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();
    const thumb = w.findAll('.thumbnail')[0].element;
    expect(transportIcon(w)).toBe('pause'); // playing at the start

    const ev = spaceKey();
    thumb.dispatchEvent(ev);
    await nextTick();

    // The global handler must bail BEFORE preventDefault — cancelling the
    // slideshow's Space killed the button's native keyup activation (R-1).
    expect(ev.defaultPrevented).toBe(false);
    expect(transportIcon(w)).toBe('pause'); // global toggle did not fire
    w.unmount();
  });

  it('Space on bare focus (the body) still preventDefaults and toggles play', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();
    expect(transportIcon(w)).toBe('pause');

    const ev = spaceKey();
    document.body.dispatchEvent(ev);
    await nextTick();

    expect(ev.defaultPrevented).toBe(true);
    expect(transportIcon(w)).toBe('play'); // toggled to paused
    w.unmount();
  });

  it('typing suppression is not regressed by the button guard', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();
    const input = document.createElement('input');
    document.body.appendChild(input);
    try {
      const ev = spaceKey();
      input.dispatchEvent(ev);
      await nextTick();
      expect(ev.defaultPrevented).toBe(false);
      expect(transportIcon(w)).toBe('pause'); // typing Space belongs to the field
    } finally {
      input.remove();
      w.unmount();
    }
  });
});


/**
 * phlix-ui-pages-030 — the window-level key handler must honor consumed keys.
 *
 * The spatial engine (composables/useSpatialNav.ts) listens on `document` and
 * calls e.preventDefault() only when a D-pad move succeeds (:154) — strictly
 * upstream of this page's `window` keydown listener. Unguarded, one press
 * moved focus AND stepped the slide. A consumed event belongs to whoever
 * consumed it: handleKeydown now bails on e.defaultPrevented, sitting with
 * the house guard trio; these pins are its teeth.
 */
describe('PhotoSlideshowPage — consumed keys (phlix-ui-pages-030)', () => {
  /** Same connected-mount discipline as the R-1 group above: the page listens
   *  on WINDOW, so events must genuinely bubble there. */
  async function mountConnected(): Promise<VueWrapper> {
    const router = makeRouter();
    await router.push({ path: '/app/photo/slideshow', query: { library_id: 'lib1', album: 'alb1', interval: '5' } });
    await router.isReady();
    return mount(PhotoSlideshowPage, {
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: { apiBase: '' },
        stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
      },
    });
  }

  /**
   * Stand-in for the engine consuming a press: a bubble-phase keydown listener
   * on `document` — the same node and phase useSpatialNav registers on — that
   * preventDefaults the named key. The event then reaches the page's window
   * handler with defaultPrevented already set, exactly as on a real device.
   */
  function consumeKey(key: string): () => void {
    const handler = (ev: Event) => {
      if ((ev as KeyboardEvent).key === key) (ev as KeyboardEvent).preventDefault();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }

  function arrowEvent(key: 'ArrowLeft' | 'ArrowRight'): KeyboardEvent {
    return new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  }

  function counter(w: VueWrapper): string {
    return w.find('.slide-counter').text();
  }

  it('a consumed ArrowRight does not advance the slide', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();
    expect(counter(w)).toContain('1 / 3');

    const ev = arrowEvent('ArrowRight');
    const release = consumeKey('ArrowRight');
    try {
      document.body.dispatchEvent(ev);
      await nextTick();
    } finally {
      release();
    }

    expect(ev.defaultPrevented).toBe(true); // the stand-in consumed the press
    expect(counter(w)).toContain('1 / 3');  // RED at anchor: page stepped anyway
    expect(w.find('.slide-image').attributes('src')).toBe('full-s1.jpg');
    w.unmount();
  });

  it('a consumed ArrowLeft does not step the slide back', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();
    // goPrev is clamped at index 0, so start from slide 2 to give the key an effect.
    await w.findAll('.main-controls button')[2].trigger('click'); // next
    expect(counter(w)).toContain('2 / 3');

    const ev = arrowEvent('ArrowLeft');
    const release = consumeKey('ArrowLeft');
    try {
      document.body.dispatchEvent(ev);
      await nextTick();
    } finally {
      release();
    }

    expect(ev.defaultPrevented).toBe(true);
    expect(counter(w)).toContain('2 / 3'); // RED at anchor: page stepped back
    w.unmount();
  });

  it('an unconsumed ArrowRight still advances the slide', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();

    const ev = arrowEvent('ArrowRight');
    document.body.dispatchEvent(ev);
    await nextTick();

    // No one consumed this press; it belongs to the page (green at anchor —
    // accumulation guard for the unfaked half of the cure).
    expect(ev.defaultPrevented).toBe(false);
    expect(counter(w)).toContain('2 / 3');
    w.unmount();
  });
});

/**
 * phlix-ui-pages-059 — TV media-transport keys.
 *
 * The Tizen host registers MediaPlay/MediaPause/MediaPlayPause with
 * tizen.tvinputdevice (client remote/registerKeys.ts) so the webview
 * dispatches them as DOM keydowns; the slideshow handler now answers them:
 * MediaPlayPause is the Space-arm alias, MediaPlay/MediaPause are monotone
 * per the bridge mapping (KeyMapping 415/19 are distinct actions). The
 * delivered on-device key names are NOT hardware-verifiable — the risk the
 * finding states and the commit carries; these pins lock the documented
 * bridge contract. RED at anchor (8ae262e4): the three act-on-key pins —
 * the gap was absence, so no existing test encoded it (zero inversions).
 */
describe('PhotoSlideshowPage — media-transport keys (phlix-ui-pages-059)', () => {
  /** Window-listening page → events must genuinely bubble (R-1 discipline). */
  async function mountConnected(): Promise<VueWrapper> {
    const router = makeRouter();
    await router.push({ path: '/app/photo/slideshow', query: { library_id: 'lib1', album: 'alb1', interval: '5' } });
    await router.isReady();
    return mount(PhotoSlideshowPage, {
      attachTo: document.body,
      global: {
        plugins: [router],
        provide: { apiBase: '' },
        stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
      },
    });
  }

  function transportIcon(w: VueWrapper): string | undefined {
    return w.findAll('.main-controls button')[1].find('.icon').attributes('data-icon');
  }

  function mediaKey(key: string): KeyboardEvent {
    return new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  }

  it('MediaPlayPause toggles autoplay from bare focus', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();
    expect(transportIcon(w)).toBe('pause'); // playing at the start

    const ev = mediaKey('MediaPlayPause');
    document.body.dispatchEvent(ev);
    await nextTick();

    expect(ev.defaultPrevented).toBe(true);
    expect(transportIcon(w)).toBe('play'); // RED at anchor: still playing

    const ev2 = mediaKey('MediaPlayPause');
    document.body.dispatchEvent(ev2);
    await nextTick();
    expect(transportIcon(w)).toBe('pause'); // toggled back
    w.unmount();
  });

  it('MediaPlay resumes a paused show and never pauses a playing one', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();

    document.body.dispatchEvent(mediaKey('MediaPlay'));
    await nextTick();
    expect(transportIcon(w)).toBe('pause'); // monotone: playing stays playing

    document.body.dispatchEvent(mediaKey('MediaPause'));
    await nextTick();
    expect(transportIcon(w)).toBe('play'); // paused, so resume has an effect

    document.body.dispatchEvent(mediaKey('MediaPlay'));
    await nextTick();
    expect(transportIcon(w)).toBe('pause'); // RED at anchor: MediaPlay inert
    w.unmount();
  });

  it('MediaPause stops autoplay and never resumes a paused show', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();

    document.body.dispatchEvent(mediaKey('MediaPause'));
    await nextTick();
    expect(transportIcon(w)).toBe('play'); // RED at anchor: MediaPause inert

    document.body.dispatchEvent(mediaKey('MediaPause'));
    await nextTick();
    expect(transportIcon(w)).toBe('play'); // monotone: pause stays pause
    w.unmount();
  });

  it('a consumed MediaPlayPause does not toggle (house guard honored)', async () => {
    stubFetch();
    const w = await mountConnected();
    await flushPromises();
    const handler = (ev: Event) => {
      if ((ev as KeyboardEvent).key === 'MediaPlayPause') (ev as KeyboardEvent).preventDefault();
    };
    document.addEventListener('keydown', handler);
    try {
      document.body.dispatchEvent(mediaKey('MediaPlayPause'));
      await nextTick();
    } finally {
      document.removeEventListener('keydown', handler);
    }
    // Green at anchor (the arm bails on defaultPrevented post-cure too) —
    // accumulation guard: the new arms join the pages-030 consumed-key law.
    expect(transportIcon(w)).toBe('pause');
    w.unmount();
  });
});

// S-ui-pages-01 / phlix-ui-pages-005 — the [libraryId, albumId] watcher refires
// loadSlideshow while the previous show may still be in flight; the slower
// response must never repaint the OLD album's slides (nor start its timer)
// under the NEW route.
describe('PhotoSlideshowPage — stale slideshow supersede [S-ui-pages-01]', () => {
  function dispatchScopedFetch(lib1: Promise<Response>) {
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, SLIDESHOW_PATH)) {
        if (u.includes('library_id=lib2')) {
          return Promise.resolve(jsonResponse({
            slideshow: [slide('t1'), slide('t2'), slide('t3'), slide('t4'), slide('t5')],
            interval: 5,
          }));
        }
        return lib1;
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    return fn;
  }

  it('discards a slower slideshow response after the newer show has painted', async () => {
    let releaseStale: (r: Response) => void = () => {};
    const stalePromise = new Promise<Response>((resolve) => { releaseStale = resolve; });
    dispatchScopedFetch(stalePromise);

    const router = makeRouter();
    const w = await mountPage(router);
    await flushPromises(); // lib1 parked in flight

    await router.push({ path: '/app/photo/slideshow', query: { library_id: 'lib2', album: 'alb2', interval: '5' } });
    await flushPromises();
    expect(w.find('.slide-counter').text()).toBe('1 / 5');
    expect(w.find('.slide-image').attributes('src')).toContain('full-t1.jpg');

    releaseStale(jsonResponse({ slideshow: [slide('s1'), slide('s2')], interval: 5 }));
    await flushPromises();
    // Stale lib1 arrival must not repaint the current show.
    expect(w.find('.slide-counter').text()).toBe('1 / 5');
    expect(w.find('.slide-image').attributes('src')).toContain('full-t1.jpg');
    w.unmount(); // kills the interval timer
  });

  it('a superseded REJECTION never surfaces an error over the newer show', async () => {
    let rejectStale: (e: Error) => void = () => {};
    const stalePromise = new Promise<Response>((_resolve, reject) => { rejectStale = reject; });
    dispatchScopedFetch(stalePromise);

    const router = makeRouter();
    const w = await mountPage(router);
    await flushPromises();

    await router.push({ path: '/app/photo/slideshow', query: { library_id: 'lib2', album: 'alb2', interval: '5' } });
    await flushPromises();
    expect(w.find('.slide-counter').text()).toBe('1 / 5');

    rejectStale(new Error('slideshow down'));
    await flushPromises();
    expect(w.text()).not.toContain('slideshow down');
    expect(w.find('.slide-counter').text()).toBe('1 / 5');
    w.unmount();
  });
});

/**
 * S-ui-pages-36 / phlix-ui-pages-026 — backgrounded-tab burn + poisoned auto-run.
 *
 * (a) document.hidden must tear the auto-advance interval down (the show was
 *     pulling full-size photos with nobody watching); user-driven navigation
 *     stays alive while hidden and the timer re-arms on return. Loads that
 *     LAND while hidden must not arm it either.
 * (b) `urlRefetchAttempted` re-arms per fresh slide (and per tab return) so
 *     consecutive signed-URL expiries each get their own silent refetch —
 *     previously the one-shot latch poisoned every later AUTO slide until a
 *     keypress. At most ONE refetch per slide still holds (no storm).
 *
 * setDocHidden/teardown follow the house idiom (NetworkHealthIndicator.test.ts).
 */
describe('PhotoSlideshowPage — hidden-tab pause + per-slide refetch latch [S-ui-pages-36]', () => {
  function setDocHidden(hidden: boolean): void {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }

  afterEach(() => {
    delete (document as unknown as Record<string, unknown>).hidden;
  });

  function counter(w: VueWrapper): string {
    return w.find('.slide-counter').text();
  }

  it('hidden stops auto-advance, user nav still works, visible resumes', async () => {
    vi.useFakeTimers();
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(counter(w)).toContain('1 / 3');

    setDocHidden(true);
    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(counter(w)).toContain('1 / 3'); // RED at anchor: advanced in the background

    // User-driven navigation stays alive while hidden (finding: keep nav).
    await w.findAll('.main-controls button')[2].trigger('click'); // next
    expect(counter(w)).toContain('2 / 3');

    setDocHidden(false);
    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(counter(w)).toContain('3 / 3'); // timer re-armed on return
    w.unmount();
  });

  it('a slideshow response that lands while hidden does not arm advancement', async () => {
    vi.useFakeTimers();
    let release: (r: Response) => void = () => {};
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, SLIDESHOW_PATH)) {
        return new Promise<Response>((resolve) => { release = resolve; });
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);

    const w = await mountPage(makeRouter()); // initial load parked in flight
    setDocHidden(true);
    release(jsonResponse({ slideshow: [slide('s1'), slide('s2'), slide('s3')], interval: 5 }));
    await flushPromises();
    expect(counter(w)).toContain('1 / 3');

    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(counter(w)).toContain('1 / 3'); // RED at anchor: late arrival armed the timer

    setDocHidden(false);
    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(counter(w)).toContain('2 / 3'); // return arms it
    w.unmount();
  });

  it('each auto-advanced slide gets its own refetch chance (no poisoned run)', async () => {
    vi.useFakeTimers();
    const fetchFn = stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(1); // initial load only

    // Slide 1 expiry: one silent refetch, position kept, no placeholder.
    await w.find('.slide-image').trigger('error');
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(w.find('.slide-image').exists()).toBe(true);

    // AUTO-advance to slide 2 re-arms the latch: its expiry refetches too.
    vi.advanceTimersByTime(5000);
    await flushPromises();
    expect(counter(w)).toContain('2 / 3');
    await w.find('.slide-image').trigger('error');
    await flushPromises();
    // RED at anchor: the spent one-shot latch landed slide 2 on the placeholder
    // instead of refetching — this is the poisoning cure.
    expect(fetchFn).toHaveBeenCalledTimes(3);
    expect(w.find('.slide-image').exists()).toBe(true);
    w.unmount();
  });

  it('two errors on the same slide still produce only one refetch (no storm)', async () => {
    const fetchFn = stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')] });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(1);

    await w.find('.slide-image').trigger('error');
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(2); // the one silent chance fired

    // Same slide failing again = genuinely broken file: placeholder, no storm.
    await w.find('.slide-image').trigger('error');
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(w.text()).toContain('Couldn’t load image');
    w.unmount();
  });

  it('returning to the tab re-arms the current slide (expired-while-hidden recovers unprompted)', async () => {
    const fetchFn = stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')] });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(1);

    await w.find('.slide-image').trigger('error');
    await flushPromises();
    await w.find('.slide-image').trigger('error');
    await flushPromises();
    expect(w.find('.slide-placeholder').exists()).toBe(true); // latch spent this slide

    setDocHidden(true); // walked away
    setDocHidden(false); // came back: fresh URL attempt for the slide on screen
    await flushPromises();
    // RED at anchor: the placeholder stayed until a keypress (the finding's symptom).
    expect(w.find('.slide-image').exists()).toBe(true);

    await w.find('.slide-image').trigger('error'); // URL still dead on this attempt
    await flushPromises();
    expect(fetchFn).toHaveBeenCalledTimes(3); // exactly one more refetch, not a storm
    expect(w.find('.slide-image').exists()).toBe(true); // it landed silent, position kept
    w.unmount();
  });
});

/**
 * S-ui-pages-30 / phlix-ui-pages-007 — bounded thumbnail strip window.
 *
 * The pre-fix template was a plain `v-for="(slide, idx) in slides"`: one
 * button+img mounted per photo in the library (server ceiling: 10,000), all of
 * them re-diffed on every 5-second auto-advance. These pins hold the cure:
 * the mounted count is bounded by the window no matter the fixture size, the
 * window slides with the current index, and it stays flush at the edges so the
 * active thumbnail is always inside the mounted set. RED at anchor: every
 * ≤-window bound below blows up against the old all-slides render.
 */
describe('PhotoSlideshowPage — windowed thumbnail strip [S-ui-pages-30]', () => {
  const WINDOW_MAX = 2 * STRIP_WINDOW_RADIUS + 1; // 61 mounted nodes at most

  function manySlides(n: number): SlideshowItem[] {
    return Array.from({ length: n }, (_, i) => slide(`p${i}`));
  }

  function mountedThumbs(w: VueWrapper) {
    return w.findAll('.thumbnail');
  }

  it('mounts a bounded window of thumbnails, not one per photo (1,000-slide show)', async () => {
    stubFetch({ slides: manySlides(1000) });
    const w = await mountPage(makeRouter());
    await flushPromises();

    expect(w.find('.slide-counter').text()).toContain('1 / 1000');
    const thumbs = mountedThumbs(w);
    expect(thumbs.length).toBeGreaterThan(0);
    expect(thumbs.length).toBeLessThanOrEqual(WINDOW_MAX);
    // Index 0: the window sits flush at the head.
    expect(thumbs[0].attributes('aria-label')).toBe('Photo 1: Caption p0');
    expect(thumbs[thumbs.length - 1].attributes('aria-label')).toBe(
      `Photo ${WINDOW_MAX}: Caption p${WINDOW_MAX - 1}`,
    );
    w.unmount();
  });

  it('the window slides with the current index (no stale head-only strip)', async () => {
    stubFetch({ slides: manySlides(1000) });
    const w = await mountPage(makeRouter());
    await flushPromises();

    // Click the window's last mounted thumb (absolute index 60): centering
    // pushes the start to 30, so photo 1 unmounts, the head label shifts, and
    // the active thumb stays in the set — the strip tracks the show.
    const before = mountedThumbs(w);
    await before[before.length - 1].trigger('click');
    await flushPromises();

    expect(w.find('.slide-counter').text()).toContain('61 / 1000');
    const thumbs = mountedThumbs(w);
    expect(thumbs.length).toBeLessThanOrEqual(WINDOW_MAX);
    expect(thumbs[0].attributes('aria-label')).toBe('Photo 31: Caption p30');
    const active = thumbs.find((t) => t.attributes('aria-current') === 'true');
    expect(active?.attributes('aria-label')).toBe('Photo 61: Caption p60');
    w.unmount();
  });

  it('stays flush at the tail: the last photo is reachable and mounted', async () => {
    stubFetch({ slides: manySlides(100) }); // window size 61 < 100
    const w = await mountPage(makeRouter());
    await flushPromises();

    // Walk right by clicking the window's last thumb each time (60 → 90 → 99):
    // the start clamps at count-size (39), so the tail is flush and every
    // landing is mounted — reaching photo 100 never needs DOM the page will
    // not render.
    for (let hop = 0; hop < 3; hop++) {
      const thumbs = mountedThumbs(w);
      await thumbs[thumbs.length - 1].trigger('click');
      await flushPromises();
    }

    expect(w.find('.slide-counter').text()).toContain('100 / 100');
    const thumbs = mountedThumbs(w);
    expect(thumbs.length).toBeLessThanOrEqual(WINDOW_MAX);
    expect(thumbs[thumbs.length - 1].attributes('aria-current')).toBe('true');
    expect(thumbs[thumbs.length - 1].attributes('aria-label')).toBe('Photo 100: Caption p99');
    expect(thumbs[0].attributes('aria-label')).toBe('Photo 40: Caption p39');
    w.unmount();
  });
});

/**
 * Pure-math pins for {@link computeStripWindow} — the same division the grid
 * tests draw: the mounted-wiring proofs live in the describe above, these lock
 * the arithmetic (centering, edge flushness, degenerate-input clamping) that
 * the component delegates.
 */
describe('computeStripWindow — pure math [S-ui-pages-30]', () => {
  it('centers on the index and sits flush at the head and the tail', () => {
    expect(computeStripWindow({ index: 0, itemCount: 1000, radius: 30 })).toEqual({
      startIndex: 0,
      endIndex: 61,
    });
    expect(computeStripWindow({ index: 500, itemCount: 1000, radius: 30 })).toEqual({
      startIndex: 470,
      endIndex: 531,
    });
    expect(computeStripWindow({ index: 999, itemCount: 1000, radius: 30 })).toEqual({
      startIndex: 939,
      endIndex: 1000,
    });
  });

  it('a set smaller than the window renders whole; an empty set renders none', () => {
    expect(computeStripWindow({ index: 1, itemCount: 3, radius: 30 })).toEqual({
      startIndex: 0,
      endIndex: 3,
    });
    expect(computeStripWindow({ index: 0, itemCount: 0, radius: 30 })).toEqual({
      startIndex: 0,
      endIndex: 0,
    });
  });

  it('out-of-range / non-finite index clamps into the set (never a runaway window)', () => {
    expect(computeStripWindow({ index: 4000, itemCount: 1000, radius: 30 })).toEqual({
      startIndex: 939,
      endIndex: 1000,
    });
    expect(computeStripWindow({ index: -5, itemCount: 1000, radius: 30 })).toEqual({
      startIndex: 0,
      endIndex: 61,
    });
    expect(computeStripWindow({ index: NaN, itemCount: 1000, radius: 30 })).toEqual({
      startIndex: 0,
      endIndex: 61,
    });
  });

  it('radius 0 yields the honest one-item window on the active index', () => {
    expect(computeStripWindow({ index: 7, itemCount: 1000, radius: 0 })).toEqual({
      startIndex: 7,
      endIndex: 8,
    });
  });
});

/**
 * S-ui-pages-37 / phlix-ui-pages-045 — next-slide warm ring + persistent main image.
 *
 * Every settled slide (auto or manual, load/refetch alike) hands its successor
 * to a detached Image so the advance paints from cache instead of starting a
 * cold full-size fetch mid-transition. The ring wraps (tail → head), keeps the
 * S-ui-pages-36 hidden-tab posture (nothing warms in a background tab; the tab
 * return warms the current neighbour), and a single-photo show never warms.
 *
 * The `:key` remount is gone: the same <img> node carries every slide, and the
 * fade now replays through the load event cycling a class (never accumulating).
 *
 * The Image stub captures each `src` assignment in order (the raw imgSrc()
 * value — apiBase '' passes fixtures through). jsdom's real Image never
 * fetches, so existing suites' fetch-call counts are untouched by warms.
 * setDocHidden follows the house idiom (S-ui-pages-36 block).
 */
describe('PhotoSlideshowPage — next-slide warm ring + persistent image [S-ui-pages-37]', () => {
  let warmed: string[] = [];

  class FakeImage {
    #src = '';

    set src(value: string) {
      this.#src = value;
      warmed.push(value);
    }

    get src(): string {
      return this.#src;
    }
  }

  function setDocHidden(hidden: boolean): void {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }

  beforeEach(() => {
    warmed = [];
    vi.stubGlobal('Image', FakeImage);
  });

  afterEach(() => {
    delete (document as unknown as Record<string, unknown>).hidden;
  });

  it('initial load warms the next slide (ring of one)', async () => {
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(warmed).toEqual(['full-s2.jpg']);
    w.unmount();
  });

  it('auto-advance re-arms the ring each slide, wrapping tail to head', async () => {
    vi.useFakeTimers();
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();

    vi.advanceTimersByTime(5000);
    await flushPromises();
    vi.advanceTimersByTime(5000);
    await flushPromises();

    // Load warmed s2's url; advances onto s2 and s3 warm s3 then wrap to s1.
    expect(warmed).toEqual(['full-s2.jpg', 'full-s3.jpg', 'full-s1.jpg']);
    w.unmount();
  });

  it('manual next warms the new neighbour and REUSES the same <img> element', async () => {
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();

    const el0 = w.find('.slide-image').element;
    await w.findAll('.main-controls button')[2].trigger('click'); // next
    await flushPromises();

    // RED at anchor: the old :key="currentSlide.id" swapped the node every slide.
    expect(w.find('.slide-image').element).toBe(el0);
    expect(el0.getAttribute('src')).toBe('full-s2.jpg');
    expect(el0.getAttribute('alt')).toBe('Caption s2');
    expect(warmed).toEqual(['full-s2.jpg', 'full-s3.jpg']);
    w.unmount();
  });

  it('walking back re-warms the neighbour and keeps the element', async () => {
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();

    const el0 = w.find('.slide-image').element;
    await w.findAll('.main-controls button')[2].trigger('click'); // next → s2, warms s3
    await w.findAll('.main-controls button')[0].trigger('click'); // prev → s1, re-warms s2
    await flushPromises();

    expect(w.find('.slide-image').element).toBe(el0);
    expect(el0.getAttribute('src')).toBe('full-s1.jpg');
    // Re-warm of an already-fetched neighbour is a cheap cache hit (documented).
    expect(warmed).toEqual(['full-s2.jpg', 'full-s3.jpg', 'full-s2.jpg']);
    w.unmount();
  });

  it('hidden tabs warm nothing; returning warms the current neighbour', async () => {
    const fetchFn = stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    setDocHidden(true);
    const w = await mountPage(makeRouter());
    await flushPromises();

    // A load landing in a background tab must not pull full-size data (36 law).
    expect(warmed).toEqual([]);

    await w.findAll('.main-controls button')[2].trigger('click'); // next — nav stays alive
    expect(w.find('.slide-counter').text()).toContain('2 / 3');
    expect(warmed).toEqual([]);

    setDocHidden(false);
    expect(warmed).toEqual(['full-s3.jpg']); // visible arm warms where we landed
    expect(fetchFn).toHaveBeenCalledTimes(1); // no refetch storm from the tour
    w.unmount();
  });

  it('a single-photo show warms nothing', async () => {
    stubFetch({ slides: [slide('s1')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(warmed).toEqual([]);
    w.unmount();
  });

  it('load events replay the fade class on the persistent element (cycles, never accumulates)', async () => {
    stubFetch({ slides: [slide('s1'), slide('s2'), slide('s3')], interval: 5 });
    const w = await mountPage(makeRouter());
    await flushPromises();

    const img = w.find('.slide-image');
    await img.trigger('load');
    expect(img.element.classList.contains('slide-fade')).toBe(true);
    await img.trigger('load');
    expect(img.element.className).toBe('slide-image slide-fade');
    w.unmount();
  });
});

/**
 * S-ui-pages-26 / phlix-ui-pages-023 — the prev/next controls used to BLANK
 * their accessible name (`:title="hasPrev ? 'Previous (←)' : ''"`, no
 * aria-label) exactly when they sit disabled at a show's ends — precisely when
 * an SR user is asking "what can't I do here?". Play/pause and Exit were
 * title-only, and `title` is unreliable for touch/SR users. These pins demand
 * PERMANENT labels and prove the name survives the `:disabled` state.
 */
describe('PhotoSlideshowPage — permanent accessible names (S-ui-pages-26)', () => {
  function nameOf(b: DOMWrapper<HTMLButtonElement>): string {
    return b.attributes('aria-label') ?? b.text().trim();
  }

  it('every rendered control has a non-empty accessible name at rest', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    for (const b of w.findAll('button')) {
      expect(nameOf(b)).not.toBe('');
    }
    w.unmount();
  });

  it('prev keeps its name at the head while native-disabled', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const prev = w.findAll('.main-controls button')[0];
    expect(prev.attributes('disabled')).toBeDefined(); // the blanking precondition
    expect(prev.attributes('aria-label')).toBe('Previous photo');
    w.unmount();
  });

  it('next keeps its name at the tail while native-disabled', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    await w.findAll('.main-controls button')[2].trigger('click');
    await w.findAll('.main-controls button')[2].trigger('click');
    const next = w.findAll('.main-controls button')[2];
    expect(next.attributes('disabled')).toBeDefined();
    expect(next.attributes('aria-label')).toBe('Next photo');
    w.unmount();
  });

  it('play/pause names its ACTION and exit is labelled; titles stay as tooltips', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const play = w.findAll('.main-controls button')[1];
    expect(play.attributes('aria-label')).toBe('Pause slideshow'); // isPlaying starts true
    await play.trigger('click');
    expect(play.attributes('aria-label')).toBe('Play slideshow');
    expect(play.attributes('title')).toBe('Play (Space)'); // tooltip bonus kept

    const exit = w.find('.controls-row > button');
    expect(exit.attributes('aria-label')).toBe('Exit slideshow');
    expect(exit.attributes('title')).toBe('Exit (Esc)');
    w.unmount();
  });
});

/**
 * phlix-ui__pages::S-pages-009 (finding ui-pages-063) — the main slide decodes
 * off the main thread. The slideshow's full-res <img> carried no `decoding`
 * attr while the fade `@load` replay fires after the decode commits, so a big
 * JPEG's synchronous decode landed inside the transition window on the
 * weakest hosts. This pins the attr on the mounted slide (the @load/@error
 * arms already prove the element identity in this file).
 */
describe('PhotoSlideshowPage — async decode on the main slide [S-pages-009]', () => {
  it('the main <img> carries decoding="async"', async () => {
    stubFetch({ slides: [slide('s1'), slide('s2')] });
    const w = await mountPage(makeRouter());
    await flushPromises();
    const img = w.find('.slide-image');
    expect(img.exists()).toBe(true);
    expect(img.attributes('decoding')).toBe('async');
    w.unmount();
  });
});
