/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { defineComponent, ref } from 'vue';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { setActivePinia, createPinia } from 'pinia';
import { bindMediaStoreToRouter } from './useMediaUrlSync';
import { useMediaStore } from '../stores/useMediaStore';

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}

function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/app', name: 'browse', component: { template: '<div />' } }],
  });
}

let fetchMock: ReturnType<typeof vi.fn>;
let signals: AbortSignal[];
let urls: string[];

beforeEach(() => {
  setActivePinia(createPinia());
  signals = [];
  urls = [];
  fetchMock = vi.fn((url: string, init?: RequestInit) => {
    urls.push(String(url));
    if (init?.signal) signals.push(init.signal);
    return Promise.resolve(jsonResponse({ items: [], total: 0, limit: 24, offset: 0 }));
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('bindMediaStoreToRouter', () => {
  it('hydrates store filters from the initial URL and fetches', async () => {
    const router = makeRouter();
    await router.push({ path: '/app', query: { search: 'dune', genres: ['Sci-Fi', 'Drama'] } });
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    await flushPromises();

    const store = useMediaStore();
    expect(store.search).toBe('dune');
    expect(store.selectedGenres).toEqual(['Sci-Fi', 'Drama']);
    expect(fetchMock).toHaveBeenCalled();
    stop();
  });

  it('pushes filter changes into the URL', async () => {
    const router = makeRouter();
    await router.push('/app');
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    const store = useMediaStore();

    store.setSearch('blade');
    await flushPromises();
    expect(router.currentRoute.value.query.search).toBe('blade');
    stop();
  });

  it('applies external route changes (back/forward) onto the store', async () => {
    const router = makeRouter();
    await router.push('/app');
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    const store = useMediaStore();

    await router.push({ path: '/app', query: { ratings: 'R' } });
    await flushPromises();
    expect(store.selectedRatings).toEqual(['R']);
    stop();
  });

  it('the returned teardown stops syncing in both directions', async () => {
    const router = makeRouter();
    await router.push('/app');
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    const store = useMediaStore();
    stop();

    // store → URL watcher is detached: a filter change no longer pushes to the URL
    store.setSearch('after-stop');
    await flushPromises();
    expect(router.currentRoute.value.query.search).toBeUndefined();

    // R6.4c (matrix B4): URL → store watcher is detached too — an external route change (back/forward,
    // deep link) after stop() must no longer mutate the store, else a watcher leaks onto a navigated-away
    // page. `stopRoute()` in the returned teardown is what prevents it.
    await router.push({ path: '/app', query: { ratings: 'R' } });
    await flushPromises();
    expect(store.selectedRatings).toEqual([]); // unchanged — the route watcher was detached
  });
});

describe('bindMediaStoreToRouter — departure skips the fetch (ui-shell-048)', () => {
  function makeTwoRouteRouter(): Router {
    return createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/app', name: 'browse', component: { template: '<div />' } },
        { path: '/elsewhere', name: 'elsewhere', component: { template: '<div />' } },
      ],
    });
  }

  it('navigating AWAY from the bound route fires no fetch and does not clobber filters', async () => {
    const router = makeTwoRouteRouter();
    await router.push({ path: '/app', query: { search: 'keepme' } });
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    await flushPromises();

    const store = useMediaStore();
    const callsBefore = fetchMock.mock.calls.length;
    expect(store.search).toBe('keepme');

    // A departure whose destination carries a query the browse page never asked
    // for. Pre-fix, the route-query watcher fired here with `{ search: 'gone' }`,
    // applyQuery'd the browse filters away and refetched — the very request the
    // user did not want, for a page they had already left.
    await router.push({ path: '/elsewhere', query: { search: 'gone' } });
    await flushPromises();

    expect(fetchMock.mock.calls.length).toBe(callsBefore); // NO fetch on departure
    expect(store.search).toBe('keepme'); // destination query never applied
    stop();
  });

  it('a query change on the bound route STILL applies + fetches (guard is not a blanket skip)', async () => {
    // Teeth companion: the departure skip must not silently disable the
    // legitimate back/forward path. Same watcher, same store — only the route
    // differs. If the guard were `return` unconditionally, this would go red.
    const router = makeTwoRouteRouter();
    await router.push('/app');
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    await flushPromises();

    const store = useMediaStore();
    const callsBefore = fetchMock.mock.calls.length;
    await router.push({ path: '/app', query: { ratings: 'R' } }); // same route, new query
    await flushPromises();

    expect(store.selectedRatings).toEqual(['R']); // applied
    expect(fetchMock.mock.calls.length).toBeGreaterThan(callsBefore); // and fetched
    stop();
  });
});

describe('bindMediaStoreToRouter — unbind aborts the in-flight fetch (ui-shell-048)', () => {
  it('teardown aborts a request that is already on the wire', async () => {
    // A fetch that never settles, so it is genuinely in flight at stop() time.
    let resolveHeld: (r: Response) => void = () => {};
    fetchMock.mockImplementationOnce((_url: string, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      return new Promise<Response>((res) => (resolveHeld = res));
    });

    const router = makeRouter();
    await router.push('/app');
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    await flushPromises();

    expect(signals.length).toBe(1);
    expect(signals[0].aborted).toBe(false); // still in flight before teardown

    stop();
    expect(signals[0].aborted).toBe(true); // abortInflight cancelled it

    resolveHeld(jsonResponse({ items: [], total: 0, limit: 24, offset: 0 })); // let it settle
  });
});

describe('bindMediaStoreToRouter — apiBase accepts the reactive form (ui-shell-048)', () => {
  it('reads apiBase at every fetch, not once at bind', async () => {
    const router = makeRouter();
    await router.push('/app');
    await router.isReady();

    const apiBase = ref('/first');
    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, apiBase);
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    await flushPromises();

    // The bind-time fetch used the value current at bind.
    expect(urls[0]).toContain('/first/api/v1/media');

    // Move the base, then drive a fetch through the route watcher. A string
    // captured at bind time would still hit /first; toValue-at-use hits /second.
    apiBase.value = '/second';
    await router.push({ path: '/app', query: { ratings: 'R' } });
    await flushPromises();

    expect(urls.some((u) => u.includes('/second/api/v1/media'))).toBe(true);
    stop();
  });

  it('a plain string apiBase keeps working (additive widening, not a break)', async () => {
    const router = makeRouter();
    await router.push('/app');
    await router.isReady();

    let stop = () => {};
    const Host = defineComponent({
      setup() {
        stop = bindMediaStoreToRouter(router, '/plain');
        return () => null;
      },
    });
    mount(Host, { global: { plugins: [router] } });
    await flushPromises();

    expect(urls[0]).toContain('/plain/api/v1/media');
    stop();
  });
});

describe('bindMediaStoreToRouter — source-form pins (review law, S-shell-017/033)', () => {
  // Behavioral pins are blind to a behavior-identical swap: the departure guard
  // could be rewritten as a hardcoded `r.name === 'browse'` (passes every test
  // here because the fixture route is named browse) and would silently break the
  // next consumer on a differently-named route. These read the comment-stripped
  // source so such a swap convicts itself.
  const raw = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'useMediaUrlSync.ts'), 'utf8');
  const code = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

  it('the bound route is captured from currentRoute at bind, never hardcoded', () => {
    // The guard must follow whichever route called us…
    expect(code).toMatch(/const boundName = router\.currentRoute\.value\.name/);
    expect(code).toMatch(/const boundPath = router\.currentRoute\.value\.path/);
    // …so it must NOT name a specific route literal. A hardcoded 'browse'/'/app'
    // comparison would be behavior-identical under the fixture and wrong in prod.
    expect(code).not.toMatch(/name\s*===\s*['"]browse['"]/);
    expect(code).not.toMatch(/path\s*===\s*['"]\/app['"]/);
    // The departure leg is the guard itself, in the route watcher.
    expect(code).toMatch(/if \(!onBoundRoute\(\)\) return;/);
  });

  it('apiBase is read through toValue at every fetch, never passed raw', () => {
    // Three fetch sites: initial, scheduleFetch, and the route watcher's
    // fetchMedia. Each must call toValue(apiBase); a raw `fetchMedia(apiBase)`
    // would compile for a string and silently ignore a Ref.
    expect(code).toMatch(/store\.fetchMedia\(toValue\(apiBase\)\)/);
    expect(code).toMatch(/store\.scheduleFetch\(toValue\(apiBase\)\)/);
    expect(code).not.toMatch(/store\.fetchMedia\(apiBase\)/);
    expect(code).not.toMatch(/store\.scheduleFetch\(apiBase\)/);
    // The signature is widened, not replaced — string callers stay valid.
    expect(code).toMatch(/apiBase: MaybeRefOrGetter<string>/);
  });

  it('teardown aborts the active fetch, not just the debounce timer', () => {
    // cancelScheduled() alone is the original defect; abortInflight() is the fix.
    // Both must be present in the returned teardown.
    expect(code).toMatch(/store\.cancelScheduled\(\)/);
    expect(code).toMatch(/store\.abortInflight\(\)/);
  });
});
