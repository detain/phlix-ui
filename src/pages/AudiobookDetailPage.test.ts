/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, createWebHistory, type Router } from 'vue-router';
import AudiobookDetailPage from './AudiobookDetailPage.vue';
import Button from '../components/ui/Button.vue';
import { isRoute } from '../test/route-match';
import type { AudiobookDetail } from '../types/audiobook';

/**
 * The audiobook every test here mounts against, and the exact detail route
 * `AudiobookDetailPage.vue:56` builds for it.
 *
 * S193: matched with {@link isRoute} (pathname must END WITH this) rather than
 * `u.includes('/api/v1/audiobooks/')`, which cannot tell the real route from a
 * suffix-appended one — `'/api/v1/audiobooks/a1-MUTATED'` contains
 * `'/api/v1/audiobooks/'`, so the stub served a detail payload to a route that
 * would 404. `endsWith`, not `===`, because the media base legitimately prefixes
 * the path on the hub.
 */
const AUDIOBOOK_ID = 'a1';
const DETAIL_PATH = `/api/v1/audiobooks/${AUDIOBOOK_ID}`;

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function detail(over: Partial<AudiobookDetail> = {}): AudiobookDetail {
  return {
    id: 'a1',
    name: 'The Three-Body Problem',
    type: 'audiobook',
    metadata: {
      author: 'Liu Cixin',
      narrator: 'Luke Daniels',
      language: 'English',
      duration_ms: 46800_000,
      description: 'First contact with a doomed civilization.',
    },
    cover_url: null,
    stream_url: '/media/a1/stream',
    chapters: [
      { index: 0, title: 'Prologue', start_ms: 0, end_ms: 600_000, duration_ms: 600_000 },
      { index: 1, title: 'The Madness Years', start_ms: 600_000, end_ms: 1_800_000, duration_ms: 1_200_000 },
    ],
    ...over,
  };
}

function stubFetch(opts: { audiobook?: AudiobookDetail | null; error?: boolean } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isRoute(u, DETAIL_PATH)) {
      if (opts.error) return Promise.reject(new Error('detail down'));
      return Promise.resolve(jsonResponse({ audiobook: opts.audiobook === undefined ? detail() : opts.audiobook }));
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
      { path: '/app/audiobooks', name: 'audiobooks', component: stub },
      { path: '/app/audiobooks/:id', name: 'audiobook-detail', component: stub },
      { path: '/app/audiobooks/:id/read', name: 'audiobook-player', component: stub },
    ],
  });
}

async function mountAt(router: Router, id = 'a1'): Promise<VueWrapper> {
  await router.push(`/app/audiobooks/${id}`);
  await router.isReady();
  return mount(AudiobookDetailPage, {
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
describe('AudiobookDetailPage — load + render', () => {
  it('loads by :id from GET /api/v1/audiobooks/{id} and renders metadata + chapters', async () => {
    const fetchFn = stubFetch();
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(isRoute(fetchFn.mock.calls[0][0], DETAIL_PATH)).toBe(true);
    expect(w.find('.audiobook-title').text()).toBe('The Three-Body Problem');
    expect(w.text()).toContain('Liu Cixin');
    expect(w.text()).toContain('Luke Daniels');
    const chapters = w.findAll('.chapter-item');
    expect(chapters).toHaveLength(2);
    expect(chapters[0].text()).toContain('Prologue');
    w.unmount();
  });

  it('shows the error state when the audiobook is not found', async () => {
    stubFetch({ audiobook: null });
    const w = await mountAt(makeRouter());
    await flushPromises();
    expect(w.find('.audiobook-detail-page__error').text()).toContain('Audiobook not found');
    w.unmount();
  });

  it('shows the error state when the request fails', async () => {
    stubFetch({ error: true });
    const w = await mountAt(makeRouter());
    await flushPromises();
    // S-ui-pages-18: a non-ApiError failure renders its own message (wireErrorLine arm 3).
    expect(w.find('.audiobook-detail-page__error').text()).toContain('detail down');
    w.unmount();
  });

  it('shows the missing-selection guard, not dev jargon, when mounted without an :id (phlix-ui-pages-058)', async () => {
    const fetchFn = stubFetch();
    const router = makeRouter();
    // The id-less sibling route: route.params.id is absent, so the load guard fires.
    await router.push('/app/audiobooks');
    await router.isReady();
    const w = mount(AudiobookDetailPage, {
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
    const err = w.find('.audiobook-detail-page__error');
    expect(err.text()).toContain('No audiobook was selected. Choose one from your library.');
    expect(err.text()).not.toMatch(/Invalid audiobook/i);
    w.unmount();
  });
});

describe('AudiobookDetailPage — actions', () => {
  it('Play navigates to the audiobook-player with the id', async () => {
    stubFetch();
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = await mountAt(router);
    await flushPromises();
    await findBtnByText(w, 'Play')!.trigger('click');
    expect(push).toHaveBeenCalledWith({ name: 'audiobook-player', params: { id: 'a1' } });
    w.unmount();
  });
});

/**
 * S-ui-pages-04 — same reused-component class as the book detail page: a
 * same-route :id change must re-load, and a stale arrival must not repaint.
 */
describe('AudiobookDetailPage — same-route :id change (S-ui-pages-04)', () => {
  it('re-fetches when the route id changes and a stale success cannot repaint', async () => {
    let releaseStale: (r: Response) => void = () => {};
    const stalePromise = new Promise<Response>((resolve) => { releaseStale = resolve; });
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, DETAIL_PATH)) return stalePromise; // a1 parks in flight
      if (isRoute(u, '/api/v1/audiobooks/a2')) {
        return Promise.resolve(jsonResponse({ audiobook: detail({ id: 'a2', name: 'Children of Time' }) }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);

    const router = makeRouter();
    const w = await mountAt(router);
    await flushPromises();

    await router.push('/app/audiobooks/a2'); // same route record — component REUSED
    await flushPromises();
    expect(w.find('.audiobook-title').text()).toBe('Children of Time');

    releaseStale(jsonResponse({ audiobook: detail() })); // late a1 arrival
    await flushPromises();
    expect(w.find('.audiobook-title').text()).toBe('Children of Time');
    expect(w.text()).not.toContain('The Three-Body Problem');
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

describe('S-ui-pages-18: wire-error classification', () => {
  it('a 401 renders the classified error with a retry — distinct from the not-found arm', async () => {
    vi.stubGlobal('fetch', vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, DETAIL_PATH)) return Promise.resolve(authRejected());
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    }));
    const w = await mountAt(makeRouter());
    await flushPromises();
    const err = w.find('.audiobook-detail-page__error');
    expect(err.exists()).toBe(true);
    expect(err.text()).toContain(ERROR_MESSAGES.en['auth.required']);
    expect(err.text()).not.toContain('SQLSTATE');
    expect(err.text()).not.toContain('Audiobook not found');
    expect(w.find('button').exists()).toBe(true);
    w.unmount();
  });
});

/**
 * R13-08 [ui-pages-053]: the back button used to be an unconditional
 * `router.push({ name: 'audiobooks' })`, so detail → list → detail added a NEW
 * history entry on every visit and the two pages ping-ponged in the stack. The
 * page now honors vue-router's recorded previous entry when one exists, and
 * REPLACES into the list on a cold deep link so the stranded detail leaves the
 * back stack — the MediaDetailPage `backOrHome` idiom.
 */
describe('AudiobookDetailPage — R13-08 back navigation', () => {
  /**
   * Two-entry stack over WEB history — only web history records `state.back`
   * (memory history leaves `state` empty), and web history is what every real
   * host runs, so this pins the production branch.
   */
  async function mountWarm(): Promise<{ w: VueWrapper; router: Router }> {
    const router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/app/audiobooks', name: 'audiobooks', component: stub },
        { path: '/app/audiobooks/:id', name: 'audiobook-detail', component: AudiobookDetailPage },
      ],
    });
    await router.push('/app/audiobooks');
    await router.push('/app/audiobooks/a1');
    await router.isReady();
    const w = mount(AudiobookDetailPage, {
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
    await w.find('.audiobook-detail-page__back').trigger('click');
    expect(back).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    w.unmount();
  });

  it('R13-08: cold deep-link (no in-app history) replaces into the list, not a push', async () => {
    stubFetch();
    // mountAt pushes ONE entry over memory history — history.state.back is
    // empty, exactly the typed/pasted-URL case the old push stranded.
    const router = makeRouter();
    const w = await mountAt(router);
    await flushPromises();
    const back = vi.spyOn(router, 'back');
    const replace = vi.spyOn(router, 'replace');
    await w.find('.audiobook-detail-page__back').trigger('click');
    expect(back).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith({ name: 'audiobooks' });
    w.unmount();
  });
});
