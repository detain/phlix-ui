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
import { createRouter, createMemoryHistory, createWebHistory, type Router } from 'vue-router';
import { nextTick } from 'vue';
import PhotoViewPage from './PhotoViewPage.vue';
import { isRoute } from '../test/route-match';

/**
 * The photo and album every test here deep-links to, and the exact routes
 * `photoApi.getPhoto` / `getAlbum` build for them (`api/photos.ts:82`/`:52`).
 *
 * S193: matched with {@link isRoute} — the pathname (query stripped) must END WITH
 * the route — rather than the bare prefixes `'/api/v1/photo/photos/'` and
 * `'/api/v1/photo/albums/'`, which cannot tell the real route from a
 * suffix-appended one. `endsWith`, not `===`: the media base legitimately prefixes
 * the path on the hub.
 */
const PHOTO_ID = 'p2';
const ALBUM_ID = 'alb1';
const PHOTO_PATH = `/api/v1/photo/photos/${PHOTO_ID}`;
const ALBUM_PATH = `/api/v1/photo/albums/${ALBUM_ID}`;
import type { PhotoDetail, PhotoExif, Photo, PhotoAlbum } from '../types/photo';

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function exif(over: Partial<PhotoExif> = {}): PhotoExif {
  return {
    camera_make: 'Canon',
    camera_model: 'EOS R5',
    lens: 'RF 24-70mm',
    aperture: 'f/2.8',
    iso: 400,
    shutter_speed: '1/250s',
    focal_length: '50mm',
    width: 8192,
    height: 5464,
    orientation: 1,
    orientation_name: 'normal',
    date_taken_unix: 1700000000,
    date_taken_formatted: 'March 15, 2024',
    date_taken_year: '2024',
    date_taken_month: '03',
    gps_lat: 37.77,
    gps_lng: -122.41,
    gps_alt: 10,
    gps_display: '37.77, -122.41',
    ...over,
  };
}

function photoDetail(over: Partial<PhotoDetail> = {}): PhotoDetail {
  const ex = over.exif ?? exif();
  return {
    id: 'p2',
    name: 'sunset.jpg',
    path: '/sunset.jpg',
    metadata: ex,
    exif: ex,
    thumbnail_url: 'thumb.jpg',
    full_url: 'https://cdn.example/full.jpg?sig=abc',
    ...over,
  };
}

function albumPhoto(id: string): Photo {
  return { id, name: `${id}.jpg`, path: `/${id}.jpg`, thumbnail_url: 't.jpg', full_url: 'f.jpg' };
}

function albumWith(ids: string[]): PhotoAlbum {
  return {
    id: 'alb1',
    date: '2024-03-15',
    photo_count: ids.length,
    photos: ids.map(albumPhoto),
  };
}

function stubFetch(opts: { photo?: PhotoDetail; album?: PhotoAlbum; error?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, PHOTO_PATH)) {
      if (opts.error) return Promise.reject(new Error('photo down'));
      return Promise.resolve(jsonResponse({ photo: opts.photo ?? photoDetail() }));
    }
    if (isRoute(u, ALBUM_PATH)) {
      return Promise.resolve(jsonResponse({ album: opts.album ?? albumWith(['p1', 'p2', 'p3']) }));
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
  id = 'p2',
  query: Record<string, string> = { library_id: 'lib1', album_id: 'alb1' },
): Promise<VueWrapper> {
  await router.push({ path: `/app/photo/photo/${id}`, query });
  await router.isReady();
  return mount(PhotoViewPage, {
    props: { id },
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

describe('PhotoViewPage', () => {
  it('loads the photo and renders the full image', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const img = w.find('.image-wrapper img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe('https://cdn.example/full.jpg?sig=abc');
    w.unmount();
  });

  it('renders the EXIF camera-info fields the component surfaces', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();

    const lines = w.findAll('.exif-list li').map((li) => li.text());
    // formatExifSummary order: camera, lens, dimensions, aperture, ISO, shutter, focal, date, GPS.
    expect(lines).toContain('Canon EOS R5');
    expect(lines).toContain('RF 24-70mm');
    expect(lines).toContain('8192×5464');
    expect(lines).toContain('f/2.8');
    expect(lines).toContain('ISO 400');
    expect(lines).toContain('1/250s');
    expect(lines).toContain('50mm');
    expect(lines).toContain('March 15, 2024');
    expect(lines).toContain('37.77, -122.41');

    // File-info sidebar shows resolution from the dedicated width/height fields.
    expect(w.find('.metadata-list').text()).toContain('8192 × 5464');
    w.unmount();
  });

  it('exposes a Download Full Size link pointing at the signed full_url', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const link = w.find('a.download-link');
    expect(link.exists()).toBe(true);
    expect(link.attributes('href')).toBe('https://cdn.example/full.jpg?sig=abc');
    expect(link.attributes('download')).toBeDefined();
    w.unmount();
  });

  it('renders prev/next nav for a middle photo and replaces route on click', async () => {
    // Current photo p2 sits between p1 and p3 in the album → both arrows show.
    stubFetch({ photo: photoDetail({ id: 'p2' }), album: albumWith(['p1', 'p2', 'p3']) });
    const router = makeRouter();
    const replace = vi.spyOn(router, 'replace');
    const w = await mountPage(router);
    await flushPromises();

    expect(w.find('.nav-prev').exists()).toBe(true);
    expect(w.find('.nav-next').exists()).toBe(true);
    expect(w.find('.nav-info').text()).toContain('Photo 2 of 3');

    await w.find('.nav-next').trigger('click');
    expect(replace).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/photo/p3' }),
    );

    await w.find('.nav-prev').trigger('click');
    expect(replace).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/photo/p1' }),
    );
    w.unmount();
  });

  it('toggles zoom when the toggle-zoom button is clicked', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.image-container').classes()).not.toContain('zoomed');
    // First header-actions button is the zoom toggle.
    await w.find('.header-actions button').trigger('click');
    expect(w.find('.image-container').classes()).toContain('zoomed');
    w.unmount();
  });

  it('shows the error state when the photo fails to load', async () => {
    stubFetch({ error: true });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.text()).toContain('photo down');
    w.unmount();
  });
});

// M-UI-11 [review ui__seceng MAJ-1] — photo.full_url is server metadata wire
// data; the Download anchor must never carry a script-y scheme.
describe('PhotoViewPage — hostile full_url (M-UI-11)', () => {
  it('renders the download anchor inert when full_url is a javascript: URL', async () => {
    stubFetch({ photo: photoDetail({ full_url: 'javascript:alert(document.cookie)' }) });
    const w = await mountPage(makeRouter());
    await flushPromises();
    const link = w.find('a.download-link');
    expect(link.exists()).toBe(true);
    expect(link.attributes('href')).toBeUndefined();
    w.unmount();
  });

  it('renders the download anchor inert for control-char-obfuscated schemes (L6)', async () => {
    stubFetch({ photo: photoDetail({ full_url: 'java\tscript:alert(1)' }) });
    const w = await mountPage(makeRouter());
    await flushPromises();
    expect(w.find('a.download-link').attributes('href')).toBeUndefined();
    w.unmount();
  });
});


/**
 * phlix-ui-pages-030 — the window-level key handler must honor consumed keys.
 *
 * The spatial engine (composables/useSpatialNav.ts) listens on `document` and
 * calls e.preventDefault() only when a D-pad move succeeds (:154) — strictly
 * upstream of this page's `window` keydown listener. Unguarded, one press
 * moved focus AND paged the photo (or toggled zoom on 'z'). A consumed event
 * belongs to whoever consumed it: handleKeydown now bails on
 * e.defaultPrevented, sitting with the house guard trio; these pins are its
 * teeth. The 'z' pin documents the post-cure posture truthfully — a consumed
 * 'z' is ignored outright, not deferred.
 */
describe('PhotoViewPage — consumed keys (phlix-ui-pages-030)', () => {
  /** The spy is installed BEFORE mount so a real navigation attempt is
   *  visible even when the handler bails (nothing was replaced). */
  function connectedRouter() {
    const router = makeRouter();
    const replace = vi.spyOn(router, 'replace');
    return { router, replace };
  }

  /** Connected mount: the page listens on WINDOW, so events must bubble. */
  async function mountConnected(router: Router): Promise<VueWrapper> {
    await router.push({ path: `/app/photo/photo/${PHOTO_ID}`, query: { library_id: 'lib1', album_id: 'alb1' } });
    await router.isReady();
    return mount(PhotoViewPage, {
      attachTo: document.body,
      props: { id: PHOTO_ID },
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
   * preventDefaults the named key, so the page's window handler sees the event
   * already consumed, exactly as on a real device.
   */
  function consumeKey(key: string): () => void {
    const handler = (ev: Event) => {
      if ((ev as KeyboardEvent).key === key) (ev as KeyboardEvent).preventDefault();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }

  function keyEvent(key: string): KeyboardEvent {
    return new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  }

  // Default stub fetch: photo p2 inside album [p1, p2, p3] — both arrows land
  // on a real hasPrev/hasNext arm and 'z' on the zoom arm, so an unguarded
  // handler genuinely acts (the consumed pins are red drivers, not vacuous).

  it('a consumed ArrowRight does not navigate', async () => {
    stubFetch();
    const { router, replace } = connectedRouter();
    const w = await mountConnected(router);
    await flushPromises();

    const ev = keyEvent('ArrowRight');
    const release = consumeKey('ArrowRight');
    try {
      document.body.dispatchEvent(ev);
      await nextTick();
    } finally {
      release();
    }

    expect(ev.defaultPrevented).toBe(true);
    expect(replace).not.toHaveBeenCalled(); // RED at anchor: replace(p3) fired
    w.unmount();
  });

  it('a consumed ArrowLeft does not navigate', async () => {
    stubFetch();
    const { router, replace } = connectedRouter();
    const w = await mountConnected(router);
    await flushPromises();

    const ev = keyEvent('ArrowLeft');
    const release = consumeKey('ArrowLeft');
    try {
      document.body.dispatchEvent(ev);
      await nextTick();
    } finally {
      release();
    }

    expect(ev.defaultPrevented).toBe(true);
    expect(replace).not.toHaveBeenCalled(); // RED at anchor: replace(p1) fired
    w.unmount();
  });

  it('a consumed z does not toggle zoom', async () => {
    stubFetch();
    const { router } = connectedRouter();
    const w = await mountConnected(router);
    await flushPromises();
    expect(w.find('.image-container').classes()).not.toContain('zoomed');

    const ev = keyEvent('z');
    const release = consumeKey('z');
    try {
      document.body.dispatchEvent(ev);
      await nextTick();
    } finally {
      release();
    }

    expect(ev.defaultPrevented).toBe(true);
    expect(w.find('.image-container').classes()).not.toContain('zoomed'); // RED at anchor: zoomed
    w.unmount();
  });

  it('unconsumed arrows still navigate', async () => {
    stubFetch();
    const { router, replace } = connectedRouter();
    const w = await mountConnected(router);
    await flushPromises();

    const right = keyEvent('ArrowRight');
    document.body.dispatchEvent(right);
    await nextTick();
    expect(right.defaultPrevented).toBe(false);
    expect(replace).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/photo/p3' }),
    );

    const left = keyEvent('ArrowLeft');
    document.body.dispatchEvent(left);
    await nextTick();
    expect(left.defaultPrevented).toBe(false);
    expect(replace).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/app/photo/photo/p1' }),
    );
    // Green at anchor — accumulation guard for the unfaked half of the cure.
    w.unmount();
  });

  it('unconsumed z still toggles zoom', async () => {
    stubFetch();
    const { router } = connectedRouter();
    const w = await mountConnected(router);
    await flushPromises();

    const ev = keyEvent('z');
    document.body.dispatchEvent(ev);
    await nextTick();
    expect(ev.defaultPrevented).toBe(false);
    expect(w.find('.image-container').classes()).toContain('zoomed');
    // Green at anchor — accumulation guard for the unfaked half of the cure.
    w.unmount();
  });
});

/**
 * phlix-ui-pages-059 — the zoom affordance pointer.
 *
 * `toggleZoom` is bound directly on the <img> (mouse-only surface on the
 * image itself); the focusable equivalents are the header Button and the Z
 * key. The cure keeps the bare click (belt) and adds a title/aria pointer
 * from the image to those controls; the first pin is its teeth (RED at
 * anchor 8ae262e4: neither attribute exists), the second guards the belt.
 * Zero new i18n keys: the literal matches this page's documented pre-sweep
 * copy idiom (outside the catalogRouting SCOPED_FILES roster).
 */
describe('PhotoViewPage — zoom affordance pointer (phlix-ui-pages-059)', () => {
  it('the zoom image points non-mouse users at the header control and Z key', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const img = w.find('.image-wrapper img');
    expect(img.exists()).toBe(true);

    // title tooltip route for pointer+announcer users
    expect(img.attributes('title')).toContain('zoom button');
    // aria description route: the named-by-id key-hints block (arrows/Z/Esc)
    expect(img.attributes('aria-describedby')).toBe('photo-view-key-hints');
    const hints = w.find('#photo-view-key-hints');
    expect(hints.exists()).toBe(true);
    expect(hints.text()).toContain('Zoom');
    w.unmount();
  });

  it('the bare click-to-zoom belt is preserved', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    // Green at anchor — accumulation guard for the kept affordance.
    await w.find('.image-wrapper img').trigger('click');
    expect(w.find('.image-container').classes()).toContain('zoomed');
    w.unmount();
  });
});

/**
 * R13-08 [ui-pages-053]: the back button used to be an unconditional
 * `router.push` to the album, so photo-view → album → photo-view added a NEW
 * history entry on every visit and the two pages ping-ponged in the stack. The
 * page now honors vue-router's recorded previous entry when one exists, and
 * REPLACES into the album home on a cold deep link so the stranded view leaves
 * the back stack — the MediaDetailPage `backOrHome` idiom.
 */
describe('PhotoViewPage — R13-08 back navigation', () => {
  /**
   * Two-entry stack over WEB history — only web history records `state.back`
   * (memory history leaves `state` empty), and web history is what every real
   * host runs, so this pins the production branch.
   */
  async function mountWarm(): Promise<{ w: VueWrapper; router: Router }> {
    const router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/app/photo/albums', name: 'photo-albums', component: stub },
        { path: '/app/photo/album/:id', name: 'photo-album', component: stub },
        { path: '/app/photo/photo/:id', name: 'photo-view', component: PhotoViewPage },
      ],
    });
    await router.push('/app/photo/albums');
    await router.push({ path: '/app/photo/photo/p2', query: { library_id: 'lib1', album_id: 'alb1' } });
    await router.isReady();
    const w = mount(PhotoViewPage, {
      props: { id: 'p2' },
      global: {
        plugins: [router],
        provide: { apiBase: '' },
        stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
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
    await w.find('.back-button').trigger('click');
    expect(back).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    w.unmount();
  });

  it('R13-08: cold deep-link (no in-app history) replaces into the album, not a push', async () => {
    stubFetch();
    // mountPage pushes ONE entry over memory history — history.state.back is
    // empty, exactly the typed/pasted-URL case the old push stranded.
    const router = makeRouter();
    const w = await mountPage(router);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    await w.find('.back-button').trigger('click');
    expect(back).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith({
      path: '/app/photo/album/alb1',
      query: { library_id: 'lib1' },
    });
    w.unmount();
  });

  it('R13-08: a cold deep link with no album_id lands on the albums home', async () => {
    stubFetch();
    const router = makeRouter();
    const w = await mountPage(router, 'p2', { library_id: 'lib1' });
    await flushPromises();
    const replace = vi.spyOn(router, 'replace');
    await w.find('.back-button').trigger('click');
    expect(replace).toHaveBeenCalledWith({ path: '/app/photo/albums', query: { library_id: 'lib1' } });
    w.unmount();
  });
});

/**
 * phlix-ui__pages::S-pages-009 (finding ui-pages-063) — the main photo surface
 * decodes off the main thread. PhotoViewPage's full-res <img> carried no
 * `decoding` attr, so a big JPEG's synchronous decode landed on the main
 * thread on the weakest hosts. The in-repo idiom already exists (SeasonPage,
 * MediaCard, ambientBackdrop.ts); this pins the page joined it.
 */
describe('PhotoViewPage — async decode on the main image [S-pages-009]', () => {
  it('the main <img> carries decoding="async"', async () => {
    stubFetch();
    const w = await mountPage(makeRouter());
    await flushPromises();
    const img = w.find('.image-wrapper img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('decoding')).toBe('async');
    w.unmount();
  });

  it('structural pin: the attr sits on the img branch itself, not one fixture path', () => {
    // The img is v-if="photo.full_url && !imageError" — the attr must ride the
    // branch so EVERY photo that re-mounts it keeps the cure.
    const source = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), './PhotoViewPage.vue'),
      'utf8',
    );
    expect(source).toMatch(/<img[\s\S]*?full_url[\s\S]*?decoding="async"[\s\S]*?\/>/);
  });
});
