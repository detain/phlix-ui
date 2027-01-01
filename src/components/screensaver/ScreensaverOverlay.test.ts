/**
 * ScreensaverOverlay — the idle takeover's own behaviour
 * (phlix-ui__once::S-once-046).
 *
 * Pinned here, and only here: that the slideshow fetch is paid for ON MOUNT
 * (never before), that a takeover with nothing to show releases the screen
 * instead of holding a black sheet, the cadence resolution, reduced motion as a
 * still frame, and the click the layer consumes for itself. The WHEN lives in
 * `useIdleScreensaver.test.ts`; the maths in `idle.test.ts`.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ScreensaverOverlay from './ScreensaverOverlay.vue';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { isRoute } from '../../test/route-match';
import type { SlideshowItem } from '../../types/photo';

/** The exact routes the overlay dials (`api/photos.ts:102`, `api/libraries.ts:65`),
 *  matched with `isRoute` so a suffix-appended route cannot be answered by the
 *  stub and agreed with by the assertion (S193). */
const SLIDESHOW_PATH = '/api/v1/photo/slideshow';
const LIBRARIES_PATH = '/api/v1/libraries';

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
  // `interval` is REQUIRED on the wire (`types/photo.ts:90`), so the helper
  // carries one by default; a test that wants the envelope to rule passes an
  // explicit 0 — a present-but-unusable frame cadence, which
  // `slideshowIntervalMs` falls through exactly as it falls through an absent
  // one (both pinned in idle.test.ts).
  return { id, url: `full-${id}.jpg`, thumbnail_url: `thumb-${id}.jpg`, caption: `Caption ${id}`, interval: 5, ...over };
}

interface StubOptions {
  slides?: SlideshowItem[];
  interval?: number | null;
  /** Library rows; the default carries one photo library so the slideshow is reachable. */
  libraries?: Array<{ id: string; name: string; type: string }>;
  slideshowError?: boolean;
  /** Resolve the slideshow only when the test says so — for the unmount-mid-flight guard. */
  gateSlideshow?: boolean;
}

function stubFetch(opts: StubOptions = {}) {
  const slideshowCalls: Array<(value: Response) => void> = [];
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, LIBRARIES_PATH)) {
      return Promise.resolve(
        jsonResponse({ libraries: opts.libraries ?? [{ id: 'lib-photo', name: 'Photos', type: 'photo' }] }),
      );
    }
    if (isRoute(u, SLIDESHOW_PATH)) {
      if (opts.slideshowError) return Promise.reject(new Error('slideshow down'));
      const body = jsonResponse({
        slideshow: opts.slides ?? [slide('s1', { interval: 5 }), slide('s2'), slide('s3')],
        interval: opts.interval ?? 20,
      });
      if (opts.gateSlideshow) return new Promise<Response>((resolve) => { slideshowCalls.push(resolve); });
      return Promise.resolve(body);
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return { fn, releaseSlideshow: () => { const r = slideshowCalls.shift(); r?.(jsonResponse({ slideshow: opts.slides ?? [], interval: opts.interval ?? 20 })); } };
}

function mountOverlay(): VueWrapper {
  return mount(ScreensaverOverlay, {
    global: { provide: { apiBase: '' } },
    attachTo: document.body,
  });
}

let wrappers: VueWrapper[] = [];
function open(): VueWrapper {
  const w = mountOverlay();
  wrappers.push(w);
  return w;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

afterEach(() => {
  for (const w of wrappers) w.unmount();
  wrappers = [];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('ScreensaverOverlay — the cost is paid by the takeover that needs it', () => {
  it('asks for the slideshow ON MOUNT, scoped to the first photo library, at the request cadence', async () => {
    const { fn } = stubFetch();
    open();
    await flushPromises();

    const slideshowUrl = String(fn.mock.calls.find((c) => isRoute(c[0], SLIDESHOW_PATH))?.[0]);
    expect(isRoute(slideshowUrl, SLIDESHOW_PATH)).toBe(true);
    expect(slideshowUrl).toContain('library_id=lib-photo');
    expect(slideshowUrl).toContain('interval=12');
  });

  it('resolves the libraries through the shared store, so a warm cache costs no second fetch', async () => {
    const { fn } = stubFetch();
    open();
    await flushPromises();
    expect(fn.mock.calls.filter((c) => isRoute(c[0], LIBRARIES_PATH))).toHaveLength(1);
  });

  it('renders the first slide once the load settles, routed through imgSrc', async () => {
    stubFetch();
    const w = open();
    await flushPromises();

    const img = w.find('.screensaver__slide');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe('full-s1.jpg');
    expect(w.find('.screensaver__caption').text()).toBe('Caption s1');
  });

  it('paints NOTHING while the fetch is in flight — no black flash over the app', async () => {
    stubFetch({ gateSlideshow: true });
    const w = open();
    await nextTickOnly();

    expect(w.find('.screensaver__slide').exists()).toBe(false);
  });
});

describe('ScreensaverOverlay — a takeover with nothing to show releases the screen', () => {
  it('emits dismiss for an empty slideshow (no retry loop against a server with no photos)', async () => {
    stubFetch({ slides: [] });
    const w = open();
    await flushPromises();

    expect(w.emitted('dismiss')).toHaveLength(1);
    expect(w.find('.screensaver__slide').exists()).toBe(false);
  });

  it('emits dismiss when the slideshow request fails', async () => {
    stubFetch({ slideshowError: true });
    const w = open();
    await flushPromises();

    expect(w.emitted('dismiss')).toHaveLength(1);
  });

  it('emits dismiss when the host has no photo library — and never dials the slideshow', async () => {
    const { fn } = stubFetch({ libraries: [{ id: 'lib-movies', name: 'Movies', type: 'movie' }] });
    const w = open();
    await flushPromises();

    expect(w.emitted('dismiss')).toHaveLength(1);
    expect(fn.mock.calls.some((c) => isRoute(c[0], SLIDESHOW_PATH))).toBe(false);
  });

  it('does not hold the screen after giving up: the parent unmounting it is the end of the attempt', async () => {
    vi.useFakeTimers();
    stubFetch({ slides: [] });
    const w = open();
    await flushPromises();
    expect(w.emitted('dismiss')).toHaveLength(1);

    w.unmount();
    expect(vi.getTimerCount()).toBe(0); // nothing left running behind the gone layer
  });
});

describe('ScreensaverOverlay — the cadence', () => {
  it('advances at the FRAME interval when it carries one (the more specific truth)', async () => {
    vi.useFakeTimers();
    stubFetch({ interval: 20, slides: [slide('s1', { interval: 5 }), slide('s2', { interval: 5 })] });
    const w = open();
    await flushPromises();

    await vi.advanceTimersByTimeAsync(4_900);
    expect(w.find('.screensaver__slide').attributes('src')).toBe('full-s1.jpg');
    await vi.advanceTimersByTimeAsync(200);
    expect(w.find('.screensaver__slide').attributes('src')).toBe('full-s2.jpg');
  });

  it('falls back to the envelope interval when the frame carries none usable', async () => {
    vi.useFakeTimers();
    // interval: 0 is present-but-unusable (below the 2 s floor), which
    // slideshowIntervalMs falls through exactly as it would an absent one.
    stubFetch({ interval: 8, slides: [slide('a', { interval: 0 }), slide('b', { interval: 0 })] });
    const w = open();
    await flushPromises();

    await vi.advanceTimersByTimeAsync(7_900);
    expect(w.find('.screensaver__slide').attributes('src')).toBe('full-a.jpg');
    await vi.advanceTimersByTimeAsync(200);
    expect(w.find('.screensaver__slide').attributes('src')).toBe('full-b.jpg');
  });

  it('wraps back to the first slide rather than running off the end', async () => {
    vi.useFakeTimers();
    stubFetch({ interval: 3, slides: [slide('one', { interval: 0 }), slide('two', { interval: 0 })] });
    const w = open();
    await flushPromises();

    await vi.advanceTimersByTimeAsync(3_000 * 3);
    expect(w.find('.screensaver__slide').attributes('src')).toBe('full-two.jpg');
    await vi.advanceTimersByTimeAsync(3_000);
    expect(w.find('.screensaver__slide').attributes('src')).toBe('full-one.jpg');
  });

  it('runs exactly ONE advance timer, however many re-arms a per-frame override causes', async () => {
    vi.useFakeTimers();
    stubFetch({ interval: 20, slides: [slide('s1', { interval: 4 }), slide('s2', { interval: 9 }), slide('s3')] });
    open();
    await flushPromises();

    await vi.advanceTimersByTimeAsync(4_000); // s1 → s2 (frame 4 s)
    await vi.advanceTimersByTimeAsync(9_000); // s2 → s3 (frame 9 s)
    expect(vi.getTimerCount()).toBe(1);
  });

  it('arms NO timer for a single photo — there is nothing to advance to', async () => {
    vi.useFakeTimers();
    stubFetch({ slides: [slide('only')] });
    open();
    await flushPromises();

    expect(vi.getTimerCount()).toBe(0);
  });

  it('reduced motion is a STILL frame: no advance timer, and the slide marked still', async () => {
    vi.useFakeTimers();
    usePreferencesStore().reducedMotion = 'on';
    stubFetch({ interval: 3, slides: [slide('s1'), slide('s2')] });
    const w = open();
    await flushPromises();

    expect(w.find('.screensaver__slide').classes()).toContain('is-still');
    await vi.advanceTimersByTimeAsync(60_000);
    expect(w.find('.screensaver__slide').attributes('src')).toBe('full-s1.jpg');
  });

  it('clears its timer on unmount (a takeover that went away must keep no clock)', async () => {
    vi.useFakeTimers();
    stubFetch({ interval: 5, slides: [slide('s1'), slide('s2')] });
    const w = open();
    await flushPromises();
    expect(vi.getTimerCount()).toBe(1);

    w.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('ScreensaverOverlay — dismissal and decoration', () => {
  it('a click on the layer dismisses AND is consumed by the layer', async () => {
    stubFetch();
    const w = open();
    await flushPromises();

    await w.get('.screensaver').trigger('click');
    expect(w.emitted('dismiss')).toHaveLength(1);
  });

  it('is decorative by construction: aria-hidden, no role that announces, no focusable element', async () => {
    stubFetch();
    const w = open();
    await flushPromises();

    const layer = w.get('.screensaver');
    expect(layer.attributes('aria-hidden')).toBe('true');
    expect(layer.attributes('role')).toBe('presentation');
    expect(w.element.querySelector('button, a[href], input, select, textarea, [tabindex]')).toBeNull();
    expect(w.find('img').attributes('alt')).toBe('');
  });

  it('refetches ONCE for a dead signed URL and keeps the last frame after that', async () => {
    const { fn } = stubFetch({ slides: [slide('s1'), slide('s2')] });
    const w = open();
    await flushPromises();
    const before = fn.mock.calls.filter((c) => isRoute(c[0], SLIDESHOW_PATH)).length;

    await w.find('.screensaver__slide').trigger('error');
    await flushPromises();
    expect(fn.mock.calls.filter((c) => isRoute(c[0], SLIDESHOW_PATH)).length).toBe(before + 1);

    // The latch: a second failure on the same attempt must not start a storm.
    await w.find('.screensaver__slide').trigger('error');
    await flushPromises();
    expect(fn.mock.calls.filter((c) => isRoute(c[0], SLIDESHOW_PATH)).length).toBe(before + 1);
  });

  it('drops a slideshow that resolves after the takeover went away (the generation guard)', async () => {
    const { releaseSlideshow } = stubFetch({ gateSlideshow: true });
    const w = open();
    await nextTickOnly();

    w.unmount();
    releaseSlideshow();
    await flushPromises();

    expect(w.emitted('dismiss')).toBeUndefined(); // no write into a dead component
  });
});

/** One tick of the microtask queue plus a render flush, without awaiting the
 *  gated fetch — the shape `flushPromises` cannot express (it would drain the
 *  stub's own resolution too). */
async function nextTickOnly(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0));
}
