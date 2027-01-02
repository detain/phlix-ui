/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createRouter, createWebHistory, type RouteLocationNormalized, type Router, type RouteRecordRaw } from 'vue-router';
import { createPhlixApp, buildRoutes, authGuard, connectGuard, mediaApiBaseFor, mediaDirectBaseFor, musicLibraryRedirect, mcpTokensMenuItem, MCP_TOKENS_ROUTE_NAME, PUBLIC_ROUTE_NAMES, isChunkLoadFailure } from './createPhlixApp';
import { useToastStore } from '../stores/useToastStore';
import type { Pinia } from 'pinia';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { DE_MESSAGES } from '../i18n/locales/de';
import { isRoute } from '../test/route-match';
import { setSpatialStampsEnabled, spatialStampsEnabled } from '../directives/focusable';
import { readSocketHint } from '../api/socketHint';
import { getHubRelaySocket, closeHubRelayConnection, type HubRelayConfig } from '../api/hubRelay';
import { useAuthStore, PHLIX_AUTH_INJECTION_KEY, type AuthInjectView } from '../stores/useAuthStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useConnectionStore } from '../stores/useConnectionStore';
import { setDefaultTokenStore, resetCookieSessionProbe } from '../api/client';
import { CookieTokenStore } from '../api/tokenStore';
import { isRef, nextTick, type ComputedRef } from 'vue';

/**
 * The exact routes the bootstrap reads: the session probe
 * (`api/client.ts:964`) and the library list (`api/libraries.ts:69`).
 *
 * S193: matched with {@link isRoute} — the pathname must END WITH the route —
 * because `url.includes('/api/v1/auth/me')` also matches
 * `/api/v1/auth/me-MUTATED`, so the stub answered a route that would 404 and the
 * "background validation was kicked off" assertion agreed with it. `endsWith`, not
 * `===`: a base legitimately prefixes the path on the hub.
 */
const AUTH_ME_PATH = '/api/v1/auth/me';
const LIBRARIES_PATH = '/api/v1/libraries';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-density');
  document.documentElement.removeAttribute('data-tv');
  // phlix-ui-shell-020 — lang/dir are boot-written too; reset them for
  // deterministic pins (additive hygiene, mirrors the data-* lines above).
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  delete (window as { __PHLIX__?: unknown }).__PHLIX__;
  vi.stubGlobal(
    'matchMedia',
    vi.fn((q: string) => ({
      matches: false,
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

// Mock all the page components to avoid actual file system imports in jsdom.
// vi.mock() is hoisted to the top of the file, so it lives at module top level.
vi.mock('../pages/BrowsePage.vue', () => ({ default: { name: 'BrowsePage' } }));
vi.mock('../pages/MediaDetailPage.vue', () => ({ default: { name: 'MediaDetailPage' } }));
vi.mock('../pages/SeasonPage.vue', () => ({ default: { name: 'SeasonPage' } }));
vi.mock('../pages/LibraryPage.vue', () => ({ default: { name: 'LibraryPage' } }));
vi.mock('../pages/PlayerPage.vue', () => ({ default: { name: 'PlayerPage' } }));
vi.mock('../pages/LoginPage.vue', () => ({ default: { name: 'LoginPage' } }));
vi.mock('../pages/SignupPage.vue', () => ({ default: { name: 'SignupPage' } }));
vi.mock('../pages/ConnectPage.vue', () => ({ default: { name: 'ConnectPage' } }));
vi.mock('../pages/SettingsPage.vue', () => ({ default: { name: 'SettingsPage' } }));
vi.mock('../pages/ExplorePage.vue', () => ({ default: { name: 'ExplorePage' } }));
vi.mock('../pages/RecommendationsPage.vue', () => ({ default: { name: 'RecommendationsPage' } }));
vi.mock('../pages/WatchHistoryPage.vue', () => ({ default: { name: 'WatchHistoryPage' } }));
vi.mock('../pages/SyncPlayPage.vue', () => ({ default: { name: 'SyncPlayPage' } }));
vi.mock('../pages/MusicLibraryPage.vue', () => ({ default: { name: 'MusicLibraryPage' } }));
vi.mock('../pages/ParentalControlsPage.vue', () => ({ default: { name: 'ParentalControlsPage' } }));
vi.mock('../pages/SearchPage.vue', () => ({ default: { name: 'SearchPage' } }));

describe('createPhlixApp', () => {
  it('returns a mountable Vue app', () => {
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(typeof app.mount).toBe('function');
    expect(typeof app.unmount).toBe('function');
  });

  it('applies the persisted theme to <html> before mount (no flash)', () => {
    localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'midnight', density: 'compact' }));
    createPhlixApp({ apiBase: '' });
    expect(document.documentElement.getAttribute('data-theme')).toBe('midnight');
    expect(document.documentElement.getAttribute('data-density')).toBe('compact');
  });

  it('mounts the browse route and the extra routes from config', async () => {
    const Extra = { template: '<div class="extra-page">extra</div>' };
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createPhlixApp({
      apiBase: '',
      routerBase: '/app',
      extraRoutes: [{ path: '/app/extra', name: 'extra', component: Extra }],
    });
    app.mount(host);
    await new Promise((r) => setTimeout(r, 0));
    // app mounted without throwing; the router + pinia are installed
    expect(host.querySelector('*')).not.toBeNull();
    app.unmount();
  });

  it('reads window.__PHLIX__ when no config is passed', () => {
    (window as { __PHLIX__?: unknown }).__PHLIX__ = { app: 'hub', apiBase: '/hubapi', routerBase: '/app' };
    const app = createPhlixApp();
    expect(typeof app.mount).toBe('function');
    app.unmount?.();
  });

  it('seeds the per-app defaultTheme onto <html> for first-time visitors, and keeps it after mount (R1.5)', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createPhlixApp({ apiBase: '', routerBase: '/app', defaultTheme: 'midnight' });
    // applied pre-mount (no flash)…
    expect(document.documentElement.getAttribute('data-theme')).toBe('midnight');
    app.mount(host);
    await new Promise((r) => setTimeout(r, 0));
    // …and the store was seeded too, so the reactive theme does not snap back to the nocturne default.
    expect(document.documentElement.getAttribute('data-theme')).toBe('midnight');
    app.unmount();
  });

  it('does not let defaultTheme override a stored user preference (R1.5)', () => {
    localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'daylight' }));
    createPhlixApp({ apiBase: '', defaultTheme: 'midnight' });
    expect(document.documentElement.getAttribute('data-theme')).toBe('daylight');
  });

  it('seeds defaultTv onto <html> for a first-time visitor (TV mode)', () => {
    createPhlixApp({ apiBase: '', defaultTv: true });
    expect(document.documentElement.getAttribute('data-tv')).toBe('true');
  });

  it('does not let defaultTv override a stored user preference', () => {
    localStorage.setItem('phlix.prefs', JSON.stringify({ tv: false }));
    createPhlixApp({ apiBase: '', defaultTv: true });
    expect(document.documentElement.hasAttribute('data-tv')).toBe(false);
  });

  it('registers the v-focusable directive globally', () => {
    const app = createPhlixApp({ apiBase: '' });
    expect(app._context.directives.focusable).toBeDefined();
    app.unmount?.();
  });

  // S-ui-pages-24 (phlix-ui-pages-011) — the factory owns the opt-in decision:
  // a host WITHOUT `spatialNav` leaves the stamping flag off (web is
  // byte-identical); a host WITH it turns stamping on before any mount.
  it('enables v-focusable stamping only for spatialNav hosts', () => {
    setSpatialStampsEnabled(false);
    const plain = createPhlixApp({ apiBase: '' });
    expect(spatialStampsEnabled()).toBe(false);
    plain.unmount?.();

    const tv = createPhlixApp({ apiBase: '', spatialNav: {} });
    expect(spatialStampsEnabled()).toBe(true);
    tv.unmount?.();

    setSpatialStampsEnabled(false); // leave module state as the web default
  });
});

// S-ui-shell-21 (phlix-ui-shell-007 + phlix-ui-shell-029) — the factory turns
// the spatial layer ON when TV mode is active at boot, keeps host ownership of
// an explicit `spatialNav` field, and replays focus tokens on back/forward pops.
describe('S-ui-shell-21 — TV spatial activation + focus-token restore', () => {
  /** A minimal fetch `Response` stand-in the ApiClient can parse (mirrors the
   *  optimistic-guard describe's helper; this file keeps them per-describe). */
  function jsonResponse(status: number, body: unknown): Response {
    return {
      status,
      ok: status >= 200 && status < 300,
      headers: { get: (k: string) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
      json: async () => body,
      text: async () => JSON.stringify(body),
    } as unknown as Response;
  }

  function routerOf(app: ReturnType<typeof createPhlixApp>): Router {
    const r = (app.config.globalProperties as { $router?: Router }).$router;
    if (!r) throw new Error('vue-router did not install $router on the app');
    return r;
  }

  function resolvedConfig(app: ReturnType<typeof createPhlixApp>): { spatialNav?: unknown } {
    return (app._context.provides as { phlixConfig?: { spatialNav?: unknown } }).phlixConfig!;
  }

  beforeEach(() => {
    window.history.replaceState({}, '', '/app/login');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(jsonResponse(200, {}))));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    setSpatialStampsEnabled(false);
    Reflect.deleteProperty(window.history, 'scrollRestoration');
  });

  it('defaultTv synthesizes the spatial host: stamp seam ON + reactive engine gate present', () => {
    setSpatialStampsEnabled(false);
    const app = createPhlixApp({ apiBase: '', defaultTv: true });
    // The mount path lights up in-repo: PhlixApp.vue mounts useSpatialNav for a
    // PRESENT config field, and the directive starts stamping v-focusable hosts.
    expect(spatialStampsEnabled()).toBe(true);
    // S-shell-045 (ui-shell-056): the synthesized host is no longer the inert
    // `{}` boot latch — it carries a reactive `enabled` gate bound to the
    // factory's tvSpatialActive ref, which the prefs.tv watcher mirrors, so a
    // runtime TV toggle arms/disarms the engine without a reload.
    const synth = resolvedConfig(app).spatialNav as { enabled?: unknown };
    expect(typeof synth.enabled).toBe('function');
    app.unmount?.();
  });

  it('an explicit spatialNav field passes through untouched — the host owns the opt-out', () => {
    setSpatialStampsEnabled(false);
    const hostNav = { enabled: false };
    const app = createPhlixApp({ apiBase: '', defaultTv: true, spatialNav: hostNav });
    // Same object identity: TV activation must not overwrite a host decision
    // (`{ enabled: false }` keeps the engine mounted-but-gated, pages-24 law).
    expect(resolvedConfig(app).spatialNav).toBe(hostNav);
    expect(spatialStampsEnabled()).toBe(true);
    app.unmount?.();
  });

  it('web default (no TV, no field) stays fully inert and un-synthesized', () => {
    setSpatialStampsEnabled(false);
    const app = createPhlixApp({ apiBase: '' });
    expect(spatialStampsEnabled()).toBe(false);
    expect(resolvedConfig(app).spatialNav).toBeUndefined();
    app.unmount?.();
  });

  it('a STORED tv preference activates the spatial layer without defaultTv', () => {
    localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true }));
    setSpatialStampsEnabled(false);
    const app = createPhlixApp({ apiBase: '' });
    expect(spatialStampsEnabled()).toBe(true);
    app.unmount?.();
  });

  it('a stored tv:false still wins over defaultTv — no spatial activation', () => {
    localStorage.setItem('phlix.prefs', JSON.stringify({ tv: false }));
    setSpatialStampsEnabled(false);
    const app = createPhlixApp({ apiBase: '', defaultTv: true });
    expect(spatialStampsEnabled()).toBe(false);
    expect(resolvedConfig(app).spatialNav).toBeUndefined();
    app.unmount?.();
  });

  // phlix-ui__shell::S-shell-045 (finding ui-shell-056) — the boot-latch is
  // retired: a first-run browser-on-TV session has NO stored prefs, so it boots
  // with the spatial layer OFF and the ONLY way to arm it was a reload — which
  // the remote could not reach (the finding's compounding with ui-shell-004).
  // The factory now mirrors the live `prefs.tv` into the seam, so arming TV
  // mode in Settings arms the engine for the rest of the session with no
  // reload. This drives the whole runtime path end-to-end: web-default boot
  // (inert), flip the pref, then walk the D-pad onto the Settings link.
  it('flipping prefs.tv AT RUNTIME arms the layer — a remote reaches Settings without a reload', async () => {
    setSpatialStampsEnabled(false);
    const host = document.createElement('div');
    document.body.appendChild(host);
    // Web-default boot: no stored prefs, no defaultTv, no host spatialNav.
    const app = createPhlixApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'browse', label: 'Browse', to: '/app' },
        { id: 'settings', label: 'Settings', to: '/app/settings' },
      ],
    });
    // Inert at boot — byte-identical to the pre-spatial web default.
    expect(spatialStampsEnabled()).toBe(false);

    app.mount(host);
    const router = routerOf(app);
    await router.push('/app');
    await flushPromises();

    // The chrome is mounted but UNS stamped (registry empty): the D-pad has
    // nothing to walk yet.
    expect(focusableRegistrySize(host)).toBe(0);

    // The viewer turns TV mode ON in Settings — the runtime pref flip.
    const prefs = usePreferencesStore(
      (app.config.globalProperties as { $pinia?: Pinia }).$pinia!,
    );
    prefs.tv = true;
    await nextTick();
    await flushPromises();

    // …the seam armed WITHOUT a reload, and the mounted chrome re-stamped.
    expect(spatialStampsEnabled()).toBe(true);
    const links = Array.from(host.querySelectorAll<HTMLElement>('.nav-link'));
    expect(links.length).toBeGreaterThanOrEqual(2);
    expect(links.every((el) => el.hasAttribute('data-focusable'))).toBe(true);

    // Now the remote walk reaches Settings: give the links real geometry
    // (jsdom rects are all-zero, which the engine treats as invisible), park
    // focus on the first, and press Right — the engine must move to Settings.
    links.forEach((el, i) => {
      el.getBoundingClientRect = () =>
        ({
          left: i * 100, top: 0, right: i * 100 + 90, bottom: 40, width: 90, height: 40,
          x: i * 100, y: 0, toJSON() {},
        }) as DOMRect;
    });
    links[0].focus();
    expect(document.activeElement).toBe(links[0]);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(links[links.length - 1]);

    app.unmount?.();
    host.remove();
    // Disarm restores the inert boot default (the unmount duty).
    expect(spatialStampsEnabled()).toBe(false);
  });

  /** Count of registry members currently mounted inside `host`. */
  function focusableRegistrySize(host: HTMLElement): number {
    return host.querySelectorAll('[data-focusable]').length;
  }

  it('push captures the leaving focus, pop restores it through scrollBehavior', async () => {
    // The production pop pipeline (routerHistory -> popstate -> finalize ->
    // scrollBehavior(to, from, SAVED)) is driven here in its two contracts:
    // beforeEach must RECORD the token on push, and the installed scrollBehavior
    // must RESTORE focus when the platform hands it a saved position. A real
    // popstate is deliberately not fired: this file creates many app factories
    // whose routers stay installed (unmounted apps never tear down their history
    // listener), and jsdom broadcasts popstate to ALL of them — whichever runs
    // first consumes the module-global saved-position entry (getSavedScrollPosition
    // deletes on read), so the assertion becomes an execution-order lottery
    // (proven: this pin passes in isolation, reddens file-wide). Vue-router's own
    // popstate plumbing is vue-router's tested surface; ours is capture + restore.
    const tile = document.createElement('button');
    tile.id = 'shell21-viewer-tile';
    tile.textContent = 'continue watching';
    document.body.appendChild(tile);

    const app = createPhlixApp({ apiBase: '', defaultTv: true });
    const router = routerOf(app);
    await router.push('/app/login');

    // The viewer stands on a tile of the login view, then navigates deeper.
    tile.focus();
    expect(document.activeElement).toBe(tile);
    await router.push('/app/signup');
    // A re-render (or anything else) moved focus off the tile — the pop must
    // bring it back without the viewer re-walking the grid.
    tile.blur();
    expect(document.activeElement).not.toBe(tile);

    // Push arm first: a FRESH navigation (saved === null) must not yank focus.
    const scrollBehavior = router.options.scrollBehavior;
    if (!scrollBehavior) throw new Error('factory did not install a scrollBehavior');
    const login = router.resolve('/app/login') as RouteLocationNormalized;
    expect(await scrollBehavior(login, router.currentRoute.value, null)).toEqual({ top: 0 });
    expect(document.activeElement).not.toBe(tile);

    // S-shell-005 (ui-shell-005): the pop restore is now DEFERRED one animation
    // frame so it runs AFTER the router applies its scroll. Run that frame inline
    // here so the wiring assertion below is deterministic; the deferral itself is
    // pinned in spatial-nav.test.ts (`restoreFocusTokenAfterScroll`).
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });

    // Pop arm: the platform hands us the entry's saved position (vue-router
    // records {left, top} when leaving a page; jsdom's scroll is the origin).
    // Focus must land back on the captured tile once the deferred frame runs.
    expect(await scrollBehavior(login, router.currentRoute.value, { left: 0, top: 0 })).toEqual({ left: 0, top: 0 });
    expect(document.activeElement).toBe(tile);

    app.unmount?.();
    tile.remove();
  });

  it('re-capturing a hot route refreshes its recency so the cap evicts the stale route first', async () => {
    // ui-shell-053: the token map is FIFO-capped, and the OLD code only pruned
    // when the key was ABSENT, so a `Map.set` on an existing key kept that key's
    // ORIGINAL insertion slot. A route the viewer returns to over and over (a
    // hot route) therefore stayed the oldest entry and was the FIRST evicted at
    // the cap — exactly backwards. The fix is delete-then-set, so a re-capture
    // re-inserts the route as the most-recent.
    //
    // Drive it through the observable contract: `scrollBehavior` restores focus
    // only for a fullPath still present in the map. Distinct query strings on the
    // public login route give unlimited distinct fullPaths that all navigate.
    const tile = document.createElement('button');
    tile.id = 'shell53-viewer-tile';
    document.body.appendChild(tile);

    const app = createPhlixApp({ apiBase: '', defaultTv: true });
    const router = routerOf(app);
    const scrollBehavior = router.options.scrollBehavior;
    if (!scrollBehavior) throw new Error('factory did not install a scrollBehavior');
    // Run the deferred pop restore inline so the assertion is deterministic.
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });

    const path = (k: number): string => `/app/login?n=${k}`;
    const resolve = (k: number): RouteLocationNormalized => router.resolve(path(k)) as RouteLocationNormalized;
    // Focus the tile then push — the push captures the LEAVING route's token.
    const pushCaptured = async (k: number): Promise<void> => {
      tile.focus();
      await router.push(path(k));
    };

    await router.push(path(0)); // landing: from = START_LOCATION, nothing captured
    await pushCaptured(1); // capture hot (route 0) — inserted first
    await pushCaptured(0); // capture route 1; now standing on hot again
    await pushCaptured(2); // RE-CAPTURE hot. Old code: hot keeps slot 0 (oldest).
    //                          New code: hot moves to most-recent, so route 1 is
    //                          now the oldest entry.

    // Fill to exactly the cap (50) then push ONE more capture to trigger a single
    // eviction. After this the map holds 50 entries and one victim has dropped.
    for (let k = 3; k <= 51; k += 1) {
      await pushCaptured(k);
    }

    // The discriminator: the hot route was re-captured, so it must SURVIVE the
    // eviction. Under the old insertion-slot-preserving code it was the oldest
    // and would have been the one dropped.
    tile.blur();
    expect(await scrollBehavior(resolve(0), router.currentRoute.value, { left: 0, top: 0 })).toEqual({ left: 0, top: 0 });
    expect(document.activeElement, 're-captured hot route must survive the cap').toBe(tile);

    // And the route that WAS oldest after the refresh (route 1, never re-captured)
    // is the eviction victim: no token, no restore.
    tile.blur();
    expect(await scrollBehavior(resolve(1), router.currentRoute.value, { left: 0, top: 0 })).toEqual({ left: 0, top: 0 });
    expect(document.activeElement, 'stale route is the one the cap evicts').not.toBe(tile);

    app.unmount?.();
    tile.remove();
  });
});

describe('buildRoutes — R6.1a lazy route chunks', () => {
  const BUILTIN_PAGES = ['browse', 'media', 'library', 'player', 'login', 'signup', 'connect', 'settings', 'search'] as const;

  /** Pull a route's `component` field across the RouteRecordRaw union (redirect
   *  records have no `component`). A lazy `() => import()` loader is a function;
   *  a static SFC import would be a plain component object. */
  function componentOf(routes: unknown[], name: string): unknown {
    const route = routes.find((r) => (r as { name?: string }).name === name) as
      | { component?: unknown }
      | undefined;
    return route?.component;
  }

  it('mounts the built-in pages as lazy () => import() chunks, not static components', () => {
    const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });
    for (const name of BUILTIN_PAGES) {
      expect(typeof componentOf(routes, name), `route "${name}" is a lazy loader`).toBe('function');
    }
  });

  it('registers the playlists routes at the nav/menu/palette target paths (UI-S25)', () => {
    const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });
    const list = routes.find((r) => r.name === 'playlists');
    expect(list?.path).toBe('/app/playlists');
  });

  it('each built-in lazy loader resolves to a real SFC module (default export)', async () => {
    // The page components are mocked at module top level (see the vi.mock block above).

    const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });
    for (const name of BUILTIN_PAGES) {
      const loader = componentOf(routes, name) as () => Promise<{ default?: unknown }>;
      const mod = await loader();
      expect(mod.default, `route "${name}" resolves to an SFC default export`).toBeTruthy();
    }
  });

  it('honours routerBase, appends extraRoutes, and keeps the catch-all last', () => {
    const Extra = { template: '<div class="x" />' };
    const routes = buildRoutes({
      app: 'hub',
      apiBase: '',
      routerBase: '/app',
      extraRoutes: [{ path: '/app/extra', name: 'extra', component: Extra }],
    });
    expect(routes.some((r) => r.name === 'extra')).toBe(true);
    // catch-all is appended AFTER extraRoutes so a consumer route can override it.
    expect(routes[routes.length - 1].name).toBe('catchall');
    expect(routes.find((r) => r.name === 'browse')?.path).toBe('/app');
    expect(routes.find((r) => r.name === 'player')?.path).toBe('/app/player/:id');
    expect(routes.find((r) => r.name === 'library')?.path).toBe('/app/library/:id');
  });

  it('defaults routerBase to /app when omitted', () => {
    const routes = buildRoutes({ app: 'server', apiBase: '' });
    expect(routes.find((r) => r.name === 'browse')?.path).toBe('/app');
    expect(routes.find((r) => r.name === 'settings')?.path).toBe('/app/settings');
  });

  it('treats an explicit empty routerBase as a document-root mount (ui__webux CU-112)', () => {
    // The `||` law used to silently coerce '' back to '/app' while loginPath's
    // `??` law honored it — the pair disagreed about what '/' means. buildRoutes
    // now uses `??`: '' really means the routes live at the root.
    const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: '' });
    expect(routes.find((r) => r.name === 'browse')?.path).toBe('/');
    expect(routes.find((r) => r.name === 'settings')?.path).toBe('/settings');
    expect(routes.find((r) => r.name === 'login')?.path).toBe('/login');
    expect(routes.find((r) => r.name === 'media')?.path).toBe('/media/:id');
  });

  it('registers the MCP token manager for the hub — and NOT for the media server', () => {
    // S243. The paired assertions are the point: a "the route exists" test alone
    // would also pass if the route were registered unconditionally, which is the
    // thing being ruled out (`/api/v1/me/mcp-tokens` is a hub-only endpoint).
    const hub = buildRoutes({ app: 'hub', apiBase: '', routerBase: '/app' });
    const server = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });

    const route = hub.find((r) => r.name === MCP_TOKENS_ROUTE_NAME);
    expect(route, 'hub must mount the MCP token manager').toBeTruthy();
    expect(route!.path).toBe('/app/mcp-tokens');
    expect(typeof route!.component, 'must be a lazy () => import() chunk').toBe('function');
    // L4: the title travels as an i18n key (resolveRouteTitle translates it);
    // pin BOTH the key and what the catalog resolves it to.
    expect(route!.meta?.title).toBe('mcpTokens.title');
    expect(DEFAULT_MESSAGES.mcpTokens.title).toBe('MCP tokens');

    expect(
      server.some((r) => r.name === MCP_TOKENS_ROUTE_NAME),
      'the media server has no /api/v1/me/mcp-tokens endpoint',
    ).toBe(false);
  });

  it('route totals match the README enumeration — hub 21 / server 20 including the catch-all', () => {
    // The README prose states twenty hub + nineteen server named routes
    // "plus a named 404 catch-all (twenty-one and twenty in total)". Any route
    // added or removed without rotating that sentence reddens here. The
    // catch-all's NAME and last position are already pinned above.
    //
    // phlix-ui__once::S-once-003 (ui-once-004) is the increment: `search` moved
    // from each host's extraRoutes into the built-in table, so the shell itself
    // now answers the name on every consumer.
    const hub = buildRoutes({ app: 'hub', apiBase: '', routerBase: '/app' });
    const server = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(hub.length).toBe(21);
    expect(server.length).toBe(20);
  });

  it('registers `search` as a host-agnostic built-in route (phlix-ui__once::S-once-003)', () => {
    // The finding: the shell route table answered nothing for `search`, so
    // windows deleted its nav item and tizen never had one, while server/hub
    // only worked because each host re-registered the page by hand. The route
    // rides the built-ins for BOTH app kinds — SearchPage speaks only through
    // `useMediaApiBase()`, which every kind resolves (the media server's own
    // base, or the hub's relay-proxy base for the selected server), so there is
    // nothing host-specific to opt out of.
    for (const app of ['server', 'hub'] as const) {
      const routes = buildRoutes({ app, apiBase: '', routerBase: '/app' });
      const search = routes.find((r) => r.name === 'search');
      expect(search, `${app}: the shell must mount the search route`).toBeTruthy();
      expect(search!.path).toBe('/app/search');
      // Lazy like every other built-in page (R6.1a) — a static import here
      // would pull the search chunk graph into the boot bundle.
      expect(typeof search!.component, `${app}: search is a lazy () => import() chunk`).toBe('function');
      // The title travels as an i18n key (resolveRouteTitle runs meta.title
      // through t()), and the catalog value is the page's own heading copy.
      expect(search!.meta?.title).toBe('search.title');
      expect(DEFAULT_MESSAGES.search.title).toBe('Search');
    }
  });

  it('the built-in search route honours routerBase', () => {
    for (const base of ['/app', '/console', '']) {
      const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: base });
      expect(routes.find((r) => r.name === 'search')?.path).toBe(`${base}/search`);
    }
  });

  it('search is NOT a public route: a logged-out visit is bounced to login', () => {
    // Search reads the signed-in user's library, so it belongs to authGuard's
    // login redirect exactly like settings/history. Pinned against the
    // PUBLIC_ROUTE_NAMES list AND through the real guard.
    expect(PUBLIC_ROUTE_NAMES).not.toContain('search');
    const to = { name: 'search', meta: { title: 'search.title' }, fullPath: '/app/search?q=dune' } as unknown as RouteLocationNormalized;
    expect(authGuard(to, false)).toEqual({ name: 'login', query: { redirect: '/app/search?q=dune' } });
    expect(authGuard(to, true)).toBe(true);
  });

  it('a host-supplied `search` extraRoute still wins over the built-in (S-once-003 rider)', () => {
    // The server and hub web-ui still register their own `search` record (they
    // did before the shell owned the name). vue-router keeps the LAST record
    // registered for a duplicated name, and extraRoutes are appended after the
    // built-ins — so those hosts keep resolving their own component and this
    // step cannot silently re-point them. Same page either way today, but the
    // hosts are separate repos and land on a pinned tag, so the precedence is
    // the contract being held here.
    const HostSearch = { template: '<div class="host-search" />' };
    const routes = buildRoutes({
      app: 'hub',
      apiBase: '',
      routerBase: '/app',
      extraRoutes: [{ path: '/app/search', name: 'search', component: HostSearch }],
    });
    const router = createRouter({ history: createWebHistory(), routes });
    expect(router.resolve('/app/search').matched.at(-1)?.components?.default).toBe(HostSearch);
    // The built-in is not duplicated into a second matcher entry: one record
    // answers the name, and the catch-all is still last.
    expect(router.resolve('/app/search').matched).toHaveLength(1);
    expect(routes[routes.length - 1].name).toBe('catchall');
  });

  it('the MCP token route is per-USER, not admin-gated', () => {
    // The endpoints are `/me/…` and are gated on `$request->userId` alone, so a
    // `requiresAdmin` here would lock ordinary hub users out of their own
    // credentials. Asserted through the real guard, not by reading `meta`.
    const route = buildRoutes({ app: 'hub', apiBase: '', routerBase: '/app' }).find(
      (r) => r.name === MCP_TOKENS_ROUTE_NAME,
    )!;
    expect(route.meta?.requiresAdmin).toBeUndefined();
    const to = { name: MCP_TOKENS_ROUTE_NAME, meta: route.meta ?? {}, fullPath: '/app/mcp-tokens' } as unknown as RouteLocationNormalized;
    // A logged-in NON-admin is allowed through…
    expect(authGuard(to, true, false, { name: 'browse' })).toBe(true);
    // …while an unauthenticated visitor is still bounced to login (the control:
    // without it, an `authGuard` that returned `true` for everything would pass
    // the assertion above).
    expect(authGuard(to, false, false, { name: 'browse' })).toEqual({
      name: 'login',
      query: { redirect: '/app/mcp-tokens' },
    });
  });

  it('honours routerBase for the MCP token route', () => {
    const routes = buildRoutes({ app: 'hub', apiBase: '', routerBase: '/console' });
    expect(routes.find((r) => r.name === MCP_TOKENS_ROUTE_NAME)?.path).toBe('/console/mcp-tokens');
  });

  it('mcpTokensMenuItem points at the route the hub actually mounts', () => {
    // The menu lives in each host's main.ts, so this is the only place that can
    // catch the label/path pair drifting away from the registered route.
    for (const base of ['/app', '/console']) {
      const item = mcpTokensMenuItem(base);
      const route = buildRoutes({ app: 'hub', apiBase: '', routerBase: base }).find(
        (r) => r.name === MCP_TOKENS_ROUTE_NAME,
      );
      expect(item.to).toBe(route?.path);
      expect(item.id).toBe(MCP_TOKENS_ROUTE_NAME);
      expect(item.label).toBe('MCP tokens');
    }
    // Default base matches the default `routerBase`.
    expect(mcpTokensMenuItem().to).toBe('/app/mcp-tokens');
  });

  it('mcpTokensMenuItem resolves its label through the bundle (S-ui-shell-16 / shell-026)', () => {
    // One key (nav.mcpTokens) now backs BOTH the menu chrome and the page title;
    // the English default is byte-identical to the retired literal.
    expect(mcpTokensMenuItem().label).toBe('MCP tokens');
    expect(mcpTokensMenuItem('/app', DE_MESSAGES).label).toBe('MCP-Token');
  });

  it('resolves /app/mcp-tokens through a real hub router', () => {
    const r = createRouter({
      history: createWebHistory(),
      routes: buildRoutes({ app: 'hub', apiBase: '', routerBase: '/app' }),
    });
    expect(r.resolve('/app/mcp-tokens').name).toBe(MCP_TOKENS_ROUTE_NAME);
    expect(r.resolve({ name: MCP_TOKENS_ROUTE_NAME }).href).toBe('/app/mcp-tokens');
    // Control: on the media server the same URL falls through to the catch-all.
    const s = createRouter({
      history: createWebHistory(),
      routes: buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' }),
    });
    expect(s.resolve('/app/mcp-tokens').name).toBe('catchall');
  });

  it('no longer emits the self-referential trailing-slash redirect (recursion source)', () => {
    const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });
    // The old `{ path: '/app/', redirect: '/app' }` record ping-ponged with the
    // '/app' browse record under non-strict matching → "too much recursion".
    expect(routes.some((r) => 'redirect' in r && r.path === '/app/')).toBe(false);
  });
});

/**
 * Regression suite for the base-doubling + redirect-recursion bug. The route
 * records carry the full `/app` prefix AND the history base is '/', so a link to
 * `login` must resolve to `/app/login` — never `/app/app/login` — and resolving
 * the base must not loop. We build the router exactly as createPhlixApp does.
 */
describe('router base handling (regression: /app/app doubling + redirect loop)', () => {
  function makeRouter(routerBase = '/app') {
    return createRouter({
      history: createWebHistory(),
      routes: buildRoutes({ app: 'server', apiBase: '', routerBase }),
    });
  }

  it('resolves the base path to browse — no empty landing at /app', () => {
    const r = makeRouter();
    expect(r.resolve('/app').name).toBe('browse');
    // Trailing slash still lands on browse without the old redirect record.
    expect(r.resolve('/app/').name).toBe('browse');
  });

  it('generates single-prefix hrefs — never /app/app/* (the doubling bug)', () => {
    const r = makeRouter();
    expect(r.resolve({ name: 'browse' }).href).toBe('/app');
    expect(r.resolve({ name: 'login' }).href).toBe('/app/login');
    expect(r.resolve({ name: 'settings' }).href).toBe('/app/settings');
    expect(r.resolve({ name: 'login' }).href).not.toContain('/app/app');
  });

  it('resolving the base does not blow the stack (redirect-loop regression)', () => {
    const r = makeRouter();
    expect(() => r.resolve('/app')).not.toThrow();
    expect(r.resolve('/app').redirectedFrom).toBeUndefined();
  });

  it('honours a non-/app routerBase consistently (hub)', () => {
    const r = makeRouter('/hub');
    expect(r.resolve('/hub').name).toBe('browse');
    expect(r.resolve({ name: 'login' }).href).toBe('/hub/login');
  });
});

describe('mediaApiBaseFor', () => {
  it('returns the host base unchanged on the media server', () => {
    expect(mediaApiBaseFor('server', 'https://server.test', null)).toBe('https://server.test');
    expect(mediaApiBaseFor('server', 'https://server.test', 'srv-1')).toBe('https://server.test');
  });

  it('returns the host base on the hub when no server is selected', () => {
    expect(mediaApiBaseFor('hub', '', null)).toBe('');
    expect(mediaApiBaseFor('hub', 'https://hub.test', null)).toBe('https://hub.test');
  });

  it('returns the selected server relay-proxy base on the hub', () => {
    expect(mediaApiBaseFor('hub', '', 'srv-1')).toBe('/api/v1/servers/srv-1/proxy');
    expect(mediaApiBaseFor('hub', 'https://hub.test', 'fbac1210')).toBe(
      'https://hub.test/api/v1/servers/fbac1210/proxy',
    );
  });
});

describe('mediaDirectBaseFor', () => {
  it('returns "" on the media server even when a url is given (page origin serves bytes)', () => {
    expect(mediaDirectBaseFor('server', null)).toBe('');
    expect(mediaDirectBaseFor('server', 'https://s.test')).toBe('');
  });

  it('returns "" on the hub when no server url is selected (null or empty)', () => {
    expect(mediaDirectBaseFor('hub', null)).toBe('');
    expect(mediaDirectBaseFor('hub', '')).toBe('');
  });

  it('returns the selected server origin on the hub', () => {
    expect(mediaDirectBaseFor('hub', 'https://s.test')).toBe('https://s.test');
  });

  it('trims trailing slashes from the origin so a root-relative path concatenates cleanly', () => {
    expect(mediaDirectBaseFor('hub', 'https://s.test/')).toBe('https://s.test');
    expect(mediaDirectBaseFor('hub', 'https://s.test///')).toBe('https://s.test');
  });

  // S-ui-shell-20 (phlix-ui-shell-044): the hub-supplied/persisted
  // currentServerUrl used to flow through with only a trailing-slash trim, so a
  // scheme-less value like 'evil.example/x' reached media-direct URL
  // construction. The fix parses + allowlists the scheme and falls back to ''
  // (the callers' direct-first `||` order turns '' into the api-base) with a
  // dev-facing warn naming the finding and the rejected value.

  it('rejects a scheme-less value with "" + a warn naming phlix-ui-shell-044 and the value', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(mediaDirectBaseFor('hub', 'evil.example/x')).toBe('');
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('phlix-ui-shell-044');
      expect(warn.mock.calls[0][0]).toContain('evil.example/x');
    } finally {
      warn.mockRestore();
    }
  });

  it('keeps the trim law intact for an accepted https value', () => {
    expect(mediaDirectBaseFor('hub', 'https://cdn.example/phlix/')).toBe(
      'https://cdn.example/phlix',
    );
  });

  it('accepts same-origin dev http (allowlist law: https: and http: only)', () => {
    expect(mediaDirectBaseFor('hub', 'http://localhost:8090')).toBe('http://localhost:8090');
  });

  it.each([
    ['file scheme', 'file:///etc/passwd'],
    ['data scheme', 'data:text/html,x'],
    ['javascript scheme', 'javascript:alert(1)'],
    ['ws scheme', 'ws://hub.example'],
  ])('rejects a non-http(s) %s with "" + a warn', (_label, value) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(mediaDirectBaseFor('hub', value)).toBe('');
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('phlix-ui-shell-044');
      expect(warn.mock.calls[0][0]).toContain(value);
    } finally {
      warn.mockRestore();
    }
  });

  it('leaves the non-hub / null / empty early-return legs untouched (no warn)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(mediaDirectBaseFor('server', null)).toBe('');
      expect(mediaDirectBaseFor('server', 'https://s.test')).toBe('');
      expect(mediaDirectBaseFor('hub', null)).toBe('');
      expect(mediaDirectBaseFor('hub', '')).toBe('');
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
});

describe('authGuard', () => {
  function route(
    name: string,
    opts: { meta?: Record<string, unknown>; fullPath?: string } = {},
  ): RouteLocationNormalized {
    return {
      name,
      meta: opts.meta ?? {},
      fullPath: opts.fullPath ?? `/app/${name}`,
    } as unknown as RouteLocationNormalized;
  }

  it('redirects an unauthenticated visit to a protected route to login (with redirect query)', () => {
    expect(authGuard(route('settings'), false)).toMatchObject({
      name: 'login',
      query: { redirect: '/app/settings' },
    });
  });

  it('lets an authenticated user through to a protected route', () => {
    expect(authGuard(route('settings'), true)).toBe(true);
  });

  it.each([...PUBLIC_ROUTE_NAMES])('lets an unauthenticated user reach the public route "%s"', (name) => {
    expect(authGuard(route(name), false)).toBe(true);
  });

  it('honours meta.public to allow an unauthenticated visit', () => {
    expect(authGuard(route('browse', { meta: { public: true } }), false)).toBe(true);
  });

  it('still gates a protected route even when logged out and meta.public is false', () => {
    expect(authGuard(route('my-servers', { meta: { public: false } }), false)).toMatchObject({
      name: 'login',
    });
  });

  // --- admin-only routes (meta.requiresAdmin) ---

  it('redirects a logged-in NON-admin away from a requiresAdmin route to browse (NOT login → no re-auth loop)', () => {
    expect(authGuard(route('admin-users', { meta: { requiresAdmin: true } }), true, false)).toEqual({
      name: 'browse',
    });
  });

  it('lets a logged-in admin through to a requiresAdmin route', () => {
    expect(authGuard(route('admin-users', { meta: { requiresAdmin: true } }), true, true)).toBe(true);
  });

  it('sends an unauthenticated visitor on a requiresAdmin route to login (auth check precedes the admin check)', () => {
    expect(authGuard(route('admin-users', { meta: { requiresAdmin: true } }), false, false)).toMatchObject({
      name: 'login',
      query: { redirect: '/app/admin-users' },
    });
  });

  it('does not block a logged-in non-admin from a normal (non-admin) protected route', () => {
    // Regression: the new isAdmin arg must only gate requiresAdmin routes.
    expect(authGuard(route('settings'), true, false)).toBe(true);
  });

  it('bounces a non-admin to the provided home when one is passed (hub: /app/servers)', () => {
    // The hub passes { path: '/app/servers' } so the bounce never lands on the
    // media-server Browse page (server-only endpoints 404 on the hub).
    expect(
      authGuard(route('admin-users', { meta: { requiresAdmin: true } }), true, false, {
        path: '/app/servers',
      }),
    ).toEqual({ path: '/app/servers' });
  });

  it('defaults the non-admin bounce to the browse route when no home is passed', () => {
    expect(authGuard(route('admin-users', { meta: { requiresAdmin: true } }), true, false)).toEqual({
      name: 'browse',
    });
  });

  // NOTE: the optimistic-guard behavior (a present token resolves a non-admin
  // route WITHOUT awaiting /auth/me; admin routes keep the strict await; a bad
  // token redirects on the next nav) is verified by DRIVING the real installed
  // router.beforeEach guard in the "router.beforeEach — optimistic auth guard"
  // suite below — not by calling this pure helper (which cannot observe timing).
});

/**
 * UI-3.2 [U-B1] — drive the REAL `router.beforeEach` guard that `createPhlixApp`
 * installs (NOT the pure `authGuard` helper). These assert the optimistic boot
 * behavior end-to-end: a present token renders a protected route WITHOUT awaiting
 * `/auth/me`, an invalid token is corrected (redirect to login) on the next
 * navigation once background validation clears it, and — since ui-shell-060 —
 * admin routes mount on the same optimistic footing and are redirected
 * POST-validation instead of blocking first paint on the round trip.
 *
 * The auth store's `ApiClient` binds `globalThis.fetch` at construction, so the
 * `/auth/me` fetch is stubbed BEFORE `createPhlixApp` (which creates the store).
 * A deferred controls exactly when `/auth/me` settles — the whole point is to
 * observe the guard's behavior while it is still pending.
 */
describe('router.beforeEach — optimistic auth guard (UI-3.2 / U-B1)', () => {
  interface Deferred<T> {
    promise: Promise<T>;
    resolve: (v: T) => void;
    reject: (e?: unknown) => void;
  }
  function deferred<T>(): Deferred<T> {
    let resolve!: (v: T) => void;
    let reject!: (e?: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  }

  /** A minimal fetch `Response` stand-in the ApiClient can parse. */
  function jsonResponse(status: number, body: unknown): Response {
    return {
      status,
      ok: status >= 200 && status < 300,
      headers: { get: (k: string) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
      json: async () => body,
      text: async () => JSON.stringify(body),
    } as unknown as Response;
  }

  /** An admin-only route the server app doesn't register by default (admin
   *  routes arrive via the consumer's `extraRoutes`/`buildAdminRoutes` seam). */
  const adminRoute: RouteRecordRaw = {
    path: '/app/admin/users',
    name: 'admin-users',
    meta: { requiresAdmin: true },
    component: { template: '<div class="admin-users-page" />' },
  };

  function routerOf(app: ReturnType<typeof createPhlixApp>): Router {
    const r = (app.config.globalProperties as { $router?: Router }).$router;
    if (!r) throw new Error('vue-router did not install $router on the app');
    return r;
  }

  async function waitUntil(cond: () => boolean, tries = 50): Promise<void> {
    for (let i = 0; i < tries && !cond(); i++) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  beforeEach(() => {
    // Normalise the history so the router's initial navigation lands on a known
    // route (browse) regardless of where a prior test left window.location.
    window.history.replaceState({}, '', '/app');
  });

  it('renders a non-admin route on token PRESENCE without awaiting /auth/me (optimistic first paint)', async () => {
    const me = deferred<Response>();
    let meSettled = false;
    me.promise.then(
      () => {
        meSettled = true;
      },
      () => {
        meSettled = true;
      },
    );
    const fetchSpy = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (isRoute(url, AUTH_ME_PATH)) return me.promise;
      return Promise.resolve(jsonResponse(200, {}));
    });
    vi.stubGlobal('fetch', fetchSpy);

    // Token present in storage BEFORE the app (and its auth store/client) exist.
    localStorage.setItem('access_token', 'present-token');

    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    // Navigate to a NON-admin protected route. If the guard AWAITED /auth/me
    // (never resolved here) this push would hang forever and the test would time
    // out — so the fact that it resolves at all IS the optimistic assertion.
    await router.push('/app/settings');

    expect(router.currentRoute.value.name).toBe('settings');
    // Background validation WAS kicked off (fire-and-forget) …
    expect(fetchSpy.mock.calls.some(([u]) => isRoute(u, AUTH_ME_PATH))).toBe(true);
    // … but the route resolved BEFORE /auth/me settled — the guard did not block
    // first paint on the round trip.
    expect(meSettled).toBe(false);

    // Cleanup: settle /auth/me so the client's request timeout timer clears.
    me.resolve(jsonResponse(200, { user: { id: 'u1', is_admin: false } }));
    await flushPromises();
  });

  it('mounts an admin route on token PRESENCE while /auth/me is pending, then bounces a confirmed NON-admin to home post-validation (ui-shell-060)', async () => {
    // ui-shell-060: the admin arm used to `await auth.init()` BEFORE resolving,
    // so an admin first paint paid the whole `/auth/me` round trip while the
    // non-admin arm mounted optimistically. Now both mount optimistically and
    // the admin bounce happens AFTER the route has rendered.
    const me = deferred<Response>();
    let meSettled = false;
    me.promise.then(
      () => {
        meSettled = true;
      },
      () => {
        meSettled = true;
      },
    );
    const fetchSpy = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (isRoute(url, AUTH_ME_PATH)) return me.promise;
      return Promise.resolve(jsonResponse(200, {}));
    });
    vi.stubGlobal('fetch', fetchSpy);
    localStorage.setItem('access_token', 'present-token');

    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', extraRoutes: [adminRoute] });
    const router = routerOf(app);

    // THE ACCEPTANCE PIN: this push settles at all while `/auth/me` is still
    // pending. Under the old strict admin arm it would hang forever here, so
    // resolution + `meSettled === false` together ARE the proof that first paint
    // does not serialize behind the network.
    await router.push('/app/admin/users');
    expect(router.currentRoute.value.name).toBe('admin-users');
    expect(meSettled).toBe(false);
    // Background validation WAS kicked off from the guard (fire-and-forget) …
    expect(fetchSpy.mock.calls.some(([u]) => isRoute(u, AUTH_ME_PATH))).toBe(true);

    // … and its NON-admin answer now redirects post-validation. The viewer saw
    // the admin shell for the duration of one RTT; the server authorized every
    // endpoint regardless, so nothing privileged was exposed by the paint.
    me.resolve(jsonResponse(200, { user: { id: 'u1', is_admin: false } }));
    await waitUntil(() => router.currentRoute.value.name === 'browse');
    expect(router.currentRoute.value.name).toBe('browse');
  });

  it('keeps a confirmed admin on the admin route once /auth/me resolves is_admin=true (optimistic mount, no bounce)', async () => {
    const me = deferred<Response>();
    const fetchSpy = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (isRoute(url, AUTH_ME_PATH)) return me.promise;
      return Promise.resolve(jsonResponse(200, {}));
    });
    vi.stubGlobal('fetch', fetchSpy);
    localStorage.setItem('access_token', 'present-token');

    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', extraRoutes: [adminRoute] });
    const router = routerOf(app);

    // First paint again precedes the answer — same optimistic arm as the bounce
    // test above; the difference is only what the server says next.
    await router.push('/app/admin/users');
    expect(router.currentRoute.value.name).toBe('admin-users');

    me.resolve(jsonResponse(200, { user: { id: 'u1', is_admin: true } }));
    // Pump until the background validation has actually COMPLETED, so the
    // "no redirect" assertion below proves the guard declined to bounce rather
    // than merely having been slow to bounce.
    await waitUntil(() => authStoreOf(app).user?.is_admin === true);
    for (let i = 0; i < 10; i++) await flushPromises();

    expect(router.currentRoute.value.name).toBe('admin-users');
  });

  it('bounces an ALREADY-VALIDATED non-admin synchronously — the strict path is kept when init() is settled (ui-shell-060 carve-out)', async () => {
    // The optimistic mount exists to buy back the RTT, and it can only buy what
    // is still owed. Once the session is validated (`user` loaded), the admin
    // decision is LOCAL: awaiting the settled memo is instant, so the guard
    // keeps its pre-render bounce instead of painting admin chrome at a viewer
    // it already knows it must send home — the flash the optimistic path trades
    // for speed would here be pure cost.
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (isRoute(url, AUTH_ME_PATH)) {
          return Promise.resolve(jsonResponse(200, { user: { id: 'u1', username: 'member', is_admin: false } }));
        }
        return Promise.resolve(jsonResponse(200, {}));
      }),
    );
    localStorage.setItem('access_token', 'present-token');

    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', extraRoutes: [adminRoute] });
    const router = routerOf(app);

    // Warm the session through a non-admin route (optimistic arm kicks init()).
    await router.push('/app/settings');
    await waitUntil(() => authStoreOf(app).user !== null);
    expect(authStoreOf(app).isAdmin).toBe(false);

    // Admin navigation: the answer is local, so the bounce happens DURING the
    // guard — the admin route is never the current route, not even for a tick.
    await router.push('/app/admin/users');
    expect(router.currentRoute.value.name).toBe('browse');
  });

  it('keeps the strict await for a cookie-custody admin boot — no optimistic paint without a locally observable token (ui-shell-060 carve-out)', async () => {
    // Cookie custody's normal boot is an EMPTY bearer store, so `isLoggedIn`
    // (mere token presence) cannot decide anything locally and there is nothing
    // to mount optimistically ON. ui-shell-060 deliberately leaves this arm
    // strict: it is not a serialized first paint, it is the only paint that can
    // be correct. S-ui-once-35's hydration path stays untouched.
    resetCookieSessionProbe();
    const me = deferred<Response>();
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (isRoute(url, AUTH_ME_PATH)) return me.promise;
        return Promise.resolve(jsonResponse(200, {}));
      }),
    );

    try {
      // Deliberately NO access_token in localStorage.
      const app = createPhlixApp({
        app: 'server',
        apiBase: '',
        routerBase: '/app',
        extraRoutes: [adminRoute],
        tokenStore: new CookieTokenStore(),
      });
      const router = routerOf(app);

      let navResolved = false;
      const nav = router.push('/app/admin/users').then(() => {
        navResolved = true;
      });
      await flushPromises();
      // STILL strict here — the other half of the acceptance: the optimistic
      // mount is scoped to the case that had a round trip to hide.
      expect(navResolved).toBe(false);
      expect(router.currentRoute.value.name).not.toBe('admin-users');

      me.resolve(jsonResponse(200, { user: { id: 'u-c', username: 'cookie', is_admin: true } }));
      await nav;
      expect(router.currentRoute.value.name).toBe('admin-users');
    } finally {
      setDefaultTokenStore(null);
      resetCookieSessionProbe();
    }
  });

  it('optimistically renders first, then redirects to login on the NEXT nav after a bad token clears', async () => {
    // Control /auth/me so first paint happens while it is still pending, then
    // settle it as 401 to drive the background token-clear. No refresh_token is
    // stored, so the 401 is not retried and fetchUser() clears the session.
    const me = deferred<Response>();
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (isRoute(url, AUTH_ME_PATH)) return me.promise;
        return Promise.resolve(jsonResponse(200, {}));
      }),
    );
    localStorage.setItem('access_token', 'stale-token');

    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    // First navigation: optimistic — renders even though the token is stale,
    // because /auth/me has not yet come back to invalidate it.
    await router.push('/app/settings');
    expect(router.currentRoute.value.name).toBe('settings');
    expect(localStorage.getItem('access_token')).toBe('stale-token');

    // Background validation now fails → fetchUser() clears the token.
    me.resolve(jsonResponse(401, { error: 'unauthorized' }));
    await waitUntil(() => localStorage.getItem('access_token') === null);
    expect(localStorage.getItem('access_token')).toBeNull();

    // The NEXT navigation to a protected route now sees isLoggedIn=false and is
    // corrected to login (with the intended destination preserved).
    await router.push('/app/parental');
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query).toMatchObject({ redirect: '/app/parental' });
  });

  it('the optimistic fire-and-forget init cannot leak an unhandled rejection (phlix-ui-shell-014)', async () => {
    // ui-shell-014, call-site half: the optimistic arm ran `auth.init();` with
    // no owner, so a REJECTING boot promise escaped as an unhandled rejection
    // (and the latched memo poisoned every later strict await — pinned in
    // useAuthStore.test.ts). The guard itself must never abort on it, and the
    // rejection must be handled at the call site (`void … .catch(…)`, the
    // libraries.load idiom). Red at base: the orphan below reaches the trap.
    //
    // The double is a PLAIN property assignment, NOT vi.spyOn: the vitest mock
    // machinery attaches its own handler to mocked results (measured — a
    // spy-returning-reject never fires unhandledRejection), which would blind
    // exactly the escape this pin exists to catch.
    const unhandled: unknown[] = [];
    const onWindowRejection = (event: PromiseRejectionEvent) => unhandled.push(event.reason);
    const onNodeRejection = (reason: unknown) => unhandled.push(reason);
    window.addEventListener('unhandledrejection', onWindowRejection);
    process.on('unhandledRejection', onNodeRejection);
    try {
      // /auth/me answers VALID: any boot-time init the guard runs BEFORE the
      // double is installed must hydrate cleanly and KEEP the token, so the
      // push below lands on the OPTIMISTIC arm — the call site under test.
      vi.stubGlobal(
        'fetch',
        vi.fn((input: RequestInfo | URL) => {
          const url = String(input);
          if (isRoute(url, AUTH_ME_PATH)) {
            return Promise.resolve(
              jsonResponse(200, { user: { id: 'u-boot', username: 'boot', is_admin: false } }),
            );
          }
          return Promise.resolve(jsonResponse(200, {}));
        }),
      );
      localStorage.setItem('access_token', 'present-token');

      const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
      const router = routerOf(app);
      // The guard shares this exact store instance (same pinia), so it calls
      // whatever `init` holds at navigation time — here, a boot that THROWS.
      const store = authStoreOf(app);
      const realInit = store.init;
      let initCalls = 0;
      store.init = () => {
        initCalls += 1;
        return Promise.reject(new Error('boot exploded'));
      };
      try {
        await router.push('/app/settings');
        expect(router.currentRoute.value.name).toBe('settings'); // navigation NOT aborted
        expect(initCalls).toBeGreaterThanOrEqual(1); // the optimistic arm really ran

        await flushPromises();
        await new Promise((r) => setTimeout(r, 0)); // let the host fire unhandled rejections
        expect(unhandled).toEqual([]); // red at base: the orphaned rejection lands here
      } finally {
        store.init = realInit;
      }
    } finally {
      window.removeEventListener('unhandledrejection', onWindowRejection);
      process.off('unhandledRejection', onNodeRejection);
    }
  });

  it('cookie-custody boot: a live HttpOnly session hydrates through the guard and renders the protected route (S-ui-once-35 acceptance (a))', async () => {
    // The finding's headline consumer path: an EMPTY bearer store is the NORMAL
    // cookie-custody state, so the guard's null-token branch must NOT settle
    // logged-out — it awaits auth.init(), whose hydrateSession() probe decides.
    // Custody rides the config seam (createPhlixApp re-registers the default
    // token store from it). Stub the wire BEFORE createPhlixApp: the store's
    // ApiClient binds global fetch at construction.
    resetCookieSessionProbe();
    let meLegs = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (isRoute(url, AUTH_ME_PATH)) {
          meLegs += 1;
          return Promise.resolve(
            jsonResponse(200, { user: { id: 'u-9', username: 'booty', email: 'b@example.com', is_admin: false } }),
          );
        }
        return Promise.resolve(jsonResponse(200, {}));
      }),
    );

    try {
      // No access_token in localStorage — pre-cure this boot rendered LOGIN.
      const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', tokenStore: new CookieTokenStore() });
      const router = routerOf(app);

      await router.push('/app/settings');

      expect(router.currentRoute.value.name).toBe('settings'); // signed-in render
      expect(meLegs).toBeGreaterThanOrEqual(2); // probe leg + fetchUser hydrate read
    } finally {
      setDefaultTokenStore(null);
      resetCookieSessionProbe();
    }
  });

  it('cookie-custody boot: a conclusive 401 probe still redirects to login — hydration is one-way (S-ui-once-35)', async () => {
    resetCookieSessionProbe();
    let meLegs = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (isRoute(url, AUTH_ME_PATH)) {
          meLegs += 1;
          return Promise.resolve(jsonResponse(401, { error: 'no session', code: 'auth.invalid_token' }));
        }
        return Promise.resolve(jsonResponse(200, {}));
      }),
    );

    try {
      const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', tokenStore: new CookieTokenStore() });
      const router = routerOf(app);

      await router.push('/app/settings');

      expect(router.currentRoute.value.name).toBe('login');
      expect(meLegs).toBe(1); // 'none' short-circuits before any hydrate read (B2 law)
    } finally {
      setDefaultTokenStore(null);
      resetCookieSessionProbe();
    }
  });
});

/**
 * S-shell-051 (ui-shell-063) — the 404 surface is reachable LOGGED OUT. The
 * catch-all used to sit behind authGuard's no-token redirect: a mistyped URL
 * landed a signed-out visitor on the login form and the app never showed its
 * own 404 page. The carve-out is STRUCTURAL — `meta: { public: true }` on the
 * catch-all route record (the documented opt-out in the PUBLIC_ROUTE_NAMES
 * docblock) — not a new name in the auth-surface list.
 *
 * BOTH arms are pinned (the shell-017 law): a guard that returned `true` for
 * everything would satisfy the 404 arm alone, so the protected-route redirect
 * is asserted in the same breath — through the pure helper AND the real
 * installed guard.
 */
describe('S-shell-051 — unmatched routes render NotFoundPage when logged out (ui-shell-063)', () => {
  /** A minimal fetch `Response` stand-in the ApiClient can parse (per-describe
   *  helper — the convention this file already keeps). */
  function jsonResponse(status: number, body: unknown): Response {
    return {
      status,
      ok: status >= 200 && status < 300,
      headers: { get: (k: string) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
      json: async () => body,
      text: async () => JSON.stringify(body),
    } as unknown as Response;
  }

  function routerOf(app: ReturnType<typeof createPhlixApp>): Router {
    const r = (app.config.globalProperties as { $router?: Router }).$router;
    if (!r) throw new Error('vue-router did not install $router on the app');
    return r;
  }

  beforeEach(() => {
    // Normalise the history so the router's initial navigation lands on a known
    // location regardless of where a prior test left window.location.
    window.history.replaceState({}, '', '/app');
    // Conclusive logged-out boot: NO bearer token (the outer beforeEach cleared
    // storage — this line states the load-bearing precondition at the site that
    // depends on it). init() then settles through fetchUser's 'skipped' arm
    // (ui-shell-052): a zero-network no-op, so the guard's verdict is fully
    // local. The 401 stub only catches a stray fetch, which would itself be a
    // behavior change worth failing over.
    localStorage.removeItem('access_token');
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(jsonResponse(401, { error: 'unauthorized' }))));
  });

  it('the catch-all record carries the structural public carve-out', () => {
    // Pinned on the ROUTE RECORD buildRoutes emits, not on the guard's reading
    // of it: a future edit that deletes the carve-out — or moves it into
    // PUBLIC_ROUTE_NAMES, widening the exported auth-surface list — reddens here.
    const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });
    const catchall = routes[routes.length - 1];
    expect(catchall.name).toBe('catchall');
    expect(catchall.meta?.public).toBe(true);
  });

  it('authGuard passes the catch-all logged out AND still redirects a matched protected route', () => {
    const routes = buildRoutes({ app: 'server', apiBase: '', routerBase: '/app' });
    const catchall = routes[routes.length - 1];
    const to404 = {
      name: 'catchall',
      meta: catchall.meta ?? {},
      fullPath: '/app/typoed-url',
    } as unknown as RouteLocationNormalized;
    // Arm 1: unmatched + logged out → NO redirect; the 404 terminal renders.
    expect(authGuard(to404, false)).toBe(true);
    // Arm 2 (control): matched + protected + logged out → still bounced to
    // login with the destination preserved.
    const toSettings = {
      name: 'settings',
      meta: {},
      fullPath: '/app/settings',
    } as unknown as RouteLocationNormalized;
    expect(authGuard(toSettings, false)).toEqual({ name: 'login', query: { redirect: '/app/settings' } });
  });

  it('logged-out navigation to an unknown URL renders the real NotFoundPage through the installed guard', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    await router.push('/app/definitely-not-a-page');
    app.mount(host);
    await flushPromises();

    // Navigation settled on the 404 terminal, not the login redirect.
    expect(router.currentRoute.value.name).toBe('catchall');
    // Discriminating render proof: NotFoundPage is NOT among the module-mocked
    // page components, so `.phlix-not-found` carrying the catalog copy can only
    // come from a REAL NotFoundPage render — a login redirect (LoginPage is a
    // template-less mock) or an empty mount cannot produce either signal.
    const notFound = host.querySelector('.phlix-not-found');
    expect(notFound, 'unknown route must render NotFoundPage when logged out').not.toBeNull();
    expect(notFound!.textContent).toContain(DEFAULT_MESSAGES.notFound.title);

    app.unmount();
    host.remove();
  });

  it('logged-out navigation to a matched protected route STILL redirects to login (control)', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    await router.push('/app/settings');
    app.mount(host);
    await flushPromises();

    // The carve-out is scoped to the catch-all: a matched-but-protected route
    // keeps the redirect AND the preserved destination — a fix that made
    // everything 404 would flip these two lines red.
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query).toMatchObject({ redirect: '/app/settings' });
    expect(host.querySelector('.phlix-not-found')).toBeNull();

    app.unmount();
    host.remove();
  });
});

describe('connectGuard', () => {
  function route(
    name: string,
    opts: { fullPath?: string } = {},
  ): RouteLocationNormalized {
    return {
      name,
      meta: {},
      fullPath: opts.fullPath ?? `/app/${name}`,
    } as unknown as RouteLocationNormalized;
  }

  it('does not apply when requireConnection is false (web-hosted app)', () => {
    expect(connectGuard(route('browse'), false, false)).toBeNull();
  });

  it('does not apply once a base is resolved', () => {
    expect(connectGuard(route('browse'), true, true)).toBeNull();
  });

  it('redirects to connect (preserving destination) when required and no base', () => {
    expect(connectGuard(route('media', { fullPath: '/app/media/42' }), true, false)).toEqual({
      name: 'connect',
      query: { redirect: '/app/media/42' },
    });
  });

  it('lets the connect route itself render while unconnected', () => {
    expect(connectGuard(route('connect'), true, false)).toBe(true);
  });

  it('is a public route name (reachable unauthenticated)', () => {
    expect(PUBLIC_ROUTE_NAMES).toContain('connect');
  });
});

/**
 * S-shell-030 (ui-shell-040) — the `as const` pin. The literal-type
 * assignment below compiles ONLY while PUBLIC_ROUTE_NAMES keeps its literal
 * element types; the widened `readonly string[]` cast is the membership
 * typecheck probe `authGuard` uses to test arbitrary route names.
 */
describe('PUBLIC_ROUTE_NAMES as-const pin (S-shell-030)', () => {
  it('keeps literal element types and a compiling membership probe', () => {
    const first: 'login' | 'signup' | 'connect' = PUBLIC_ROUTE_NAMES[0];
    const membership: boolean = (PUBLIC_ROUTE_NAMES as readonly string[]).includes('any-string');
    expect(first).toBe('login');
    expect(membership).toBe(false);
  });
});

/**
 * S97 — the pure half of the music-library redirect. `/app/library/:id` renders a
 * flat `media_items` dump for a music library (artist + album + track rows sorted
 * by a JSON path that is NULL for all of them), so a music library belongs on the
 * dedicated `/app/music` surface, which reads the `music_*` hierarchy.
 *
 * Every "fall through" case below is load-bearing: returning `null` means the
 * EXISTING behaviour (the generic grid) renders, which is what an unknown or
 * failed type lookup must do — never a blank page and never a bounce loop.
 */
describe('musicLibraryRedirect (S97)', () => {
  function route(name: string, id = 'lib-1'): RouteLocationNormalized {
    return {
      name,
      meta: {},
      params: { id },
      fullPath: `/app/library/${id}`,
    } as unknown as RouteLocationNormalized;
  }

  it('sends a music library to the dedicated music page', () => {
    expect(musicLibraryRedirect(route('library'), 'music')).toEqual({ name: 'music' });
  });

  it('leaves every NON-music library type on the generic grid', () => {
    for (const type of ['movie', 'series', 'photo', 'video', 'book', 'audiobook']) {
      expect(musicLibraryRedirect(route('library'), type)).toBeNull();
    }
  });

  it('falls through when the type is unknown (list not loaded, or the lookup failed)', () => {
    expect(musicLibraryRedirect(route('library'), undefined)).toBeNull();
    expect(musicLibraryRedirect(route('library'), null)).toBeNull();
    expect(musicLibraryRedirect(route('library'), '')).toBeNull();
  });

  it('never redirects its own destination — explicit loop guard', () => {
    expect(musicLibraryRedirect(route('music'), 'music')).toBeNull();
  });

  it('fires on the library route ONLY', () => {
    for (const name of ['browse', 'media', 'season', 'player', 'settings', 'catchall']) {
      expect(musicLibraryRedirect(route(name), 'music')).toBeNull();
    }
  });

  it('keeps the generic grid when the consumer registered no music route', () => {
    expect(musicLibraryRedirect(route('library'), 'music', false)).toBeNull();
  });
});

/**
 * S97 — the same redirect through the REAL router, which is what proves it is a
 * router-level guard: on the WARM path the decision happens during
 * `beforeEach`, so `LibraryPage` never mounts and the wrong grid is never
 * painted-then-bounced.
 *
 * phlix-ui-shell-022 narrowed the COLD path: the guard resolves on local
 * decision-state only and never awaits the libraries fetch inside navigation.
 * The load is kicked off fire-and-forget for the page side to join (the
 * store-load-in-setup pattern `LibraryPage` already runs); the first deep link
 * renders the generic grid and every later `library` navigation bounces.
 */
describe('router.beforeEach — music library redirect (S97, wired)', () => {
  const MUSIC_LIB = { id: 'edb235ae-197f-4d68-9d95-8362e23cd18e', name: 'Music', type: 'music' };
  const MOVIE_LIB = { id: 'c374163e-0000-4000-8000-000000000001', name: 'Movies', type: 'movie' };

  interface Deferred<T> {
    promise: Promise<T>;
    resolve: (v: T) => void;
  }
  function deferred<T>(): Deferred<T> {
    let resolve!: (v: T) => void;
    const promise = new Promise<T>((res) => {
      resolve = res;
    });
    return { promise, resolve };
  }

  /** Let every in-flight microtask chain (router + fetch) drain. */
  async function waitUntil(cond: () => boolean, tries = 50): Promise<void> {
    for (let i = 0; i < tries && !cond(); i++) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  /** A minimal fetch `Response` stand-in the ApiClient can parse. */
  function jsonResponse(status: number, body: unknown): Response {
    return {
      status,
      ok: status >= 200 && status < 300,
      headers: { get: (k: string) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
      json: async () => body,
      text: async () => JSON.stringify(body),
    } as unknown as Response;
  }

  function routerOf(app: ReturnType<typeof createPhlixApp>): Router {
    const r = (app.config.globalProperties as { $router?: Router }).$router;
    if (!r) throw new Error('vue-router did not install $router on the app');
    return r;
  }

  /** `librariesStatus` drives the `/api/v1/libraries` reply so the failure path is testable. */
  function stubFetch(librariesStatus = 200): ReturnType<typeof vi.fn> {
    const spy = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (isRoute(url, AUTH_ME_PATH)) {
        return Promise.resolve(jsonResponse(200, { user: { id: 'u1', is_admin: false } }));
      }
      if (isRoute(url, LIBRARIES_PATH)) {
        return Promise.resolve(
          librariesStatus === 200
            ? jsonResponse(200, { libraries: [MUSIC_LIB, MOVIE_LIB] })
            : jsonResponse(librariesStatus, { error: 'boom' }),
        );
      }
      return Promise.resolve(jsonResponse(200, {}));
    });
    vi.stubGlobal('fetch', spy);
    return spy;
  }

  const libraryCalls = (spy: ReturnType<typeof vi.fn>): number =>
    spy.mock.calls.filter(([u]) => isRoute(u, LIBRARIES_PATH)).length;

  beforeEach(() => {
    window.history.replaceState({}, '', '/app');
    // A token must exist BEFORE the app (and its auth store) are created, or the
    // auth guard bounces to login before the music gate is ever consulted.
    localStorage.setItem('access_token', 'present-token');
  });

  // phlix-ui-shell-022: the awaited-fetch cold path this test used to pin is
  // retired — deep links resolve on local decision-state. The bounce law
  // survives on the warm path (list already local).
  it('bounces a MUSIC library navigation to /app/music when the list is already local (warm path)', async () => {
    stubFetch();
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    // Cold link first: resolves immediately (new law) and the kick-off load
    // settles during these awaits, latching `loaded`.
    await router.push(`/app/library/${MOVIE_LIB.id}`);
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('library');

    // Warm: the decision is local, so the guard still redirects DURING
    // `beforeEach` — the wrong grid is never painted and bounced (S97).
    await router.push(`/app/library/${MUSIC_LIB.id}`);

    expect(router.currentRoute.value.name).toBe('music');
    expect(router.currentRoute.value.path).toBe('/app/music');
  });

  // THE phlix-ui-shell-022 pin: navigation must resolve while the libraries
  // fetch is STILL in flight. Red at the parent commit, where the gate awaited
  // the pending response inside beforeEach and `router.push` never settled.
  it('resolves a deep-link navigation on local state WITHOUT awaiting the libraries fetch', async () => {
    const libs = deferred<Response>();
    const spy = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (isRoute(url, AUTH_ME_PATH)) {
        return Promise.resolve(jsonResponse(200, { user: { id: 'u1', is_admin: false } }));
      }
      if (isRoute(url, LIBRARIES_PATH)) {
        return libs.promise; // never settles until WE release it, below
      }
      return Promise.resolve(jsonResponse(200, {}));
    });
    vi.stubGlobal('fetch', spy);
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    let navigationSettled = false;
    const pushed = router
      .push(`/app/library/${MUSIC_LIB.id}`)
      .finally(() => {
        navigationSettled = true;
      });

    await waitUntil(() => navigationSettled);

    // The navigation resolved while the list was STILL in flight — no
    // serialization behind the fetch (this is the whole finding).
    expect(navigationSettled).toBe(true);
    // The cold link lands on the generic grid: `music` was not locally
    // knowable, and the guard decides on local state only.
    expect(router.currentRoute.value.name).toBe('library');
    // It did kick off the shared load the page side joins (idempotent,
    // in-flight dedupe) — the navigation is not allowed to lose the fetch.
    expect(libraryCalls(spy)).toBe(1);

    libs.resolve(jsonResponse(200, { libraries: [MUSIC_LIB, MOVIE_LIB] }));
    await pushed;
    await flushPromises();

    // The settled list does NOT retroactively bounce the cold navigation: the
    // redirect law is local-state-at-navigation-time; the page owns the await.
    expect(router.currentRoute.value.name).toBe('library');

    // Warm path holds from here: with the type local, the next library
    // navigation bounces during beforeEach, and the session still paid ONE
    // libraries round trip.
    await router.push('/app/settings');
    await router.push(`/app/library/${MUSIC_LIB.id}`);
    expect(router.currentRoute.value.name).toBe('music');
    expect(libraryCalls(spy)).toBe(1);
  });

  // This one holds BOTH before and after the change — it is the no-regression
  // pin for the generic grid, not evidence of the new behaviour.
  it('still renders the generic grid for a NON-music library', async () => {
    stubFetch();
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    await router.push(`/app/library/${MOVIE_LIB.id}`);

    expect(router.currentRoute.value.name).toBe('library');
    expect(router.currentRoute.value.params.id).toBe(MOVIE_LIB.id);
  });

  it('loads the library list at most once per session, not once per navigation', async () => {
    const spy = stubFetch();
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    await router.push(`/app/library/${MOVIE_LIB.id}`);
    await router.push('/app/settings');
    await router.push(`/app/library/${MOVIE_LIB.id}`);

    expect(router.currentRoute.value.name).toBe('library');
    expect(libraryCalls(spy)).toBe(1);
  });

  it('falls through to the generic grid when the library list fails to load', async () => {
    stubFetch(500);
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    await router.push(`/app/library/${MUSIC_LIB.id}`);

    // Degrades to the EXISTING behaviour — not a blank page, not a bounce.
    expect(router.currentRoute.value.name).toBe('library');
    expect(router.currentRoute.value.params.id).toBe(MUSIC_LIB.id);
  });

  it('does not consult the library list for routes other than the grid', async () => {
    const spy = stubFetch();
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    await router.push('/app/settings');

    expect(router.currentRoute.value.name).toBe('settings');
    expect(libraryCalls(spy)).toBe(0);
  });

  it('resolves /app/music itself without redirecting (no loop)', async () => {
    stubFetch();
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const router = routerOf(app);

    await router.push('/app/music');

    expect(router.currentRoute.value.name).toBe('music');
    expect(router.currentRoute.value.redirectedFrom).toBeUndefined();
  });
});

// r1 M-1 (phlix-ui-player-032): the store's TV-host signal (tvHostDeclared) reads
// `window.__PHLIX__.defaultTv`, but createPhlixApp consumed the config ARGUMENT
// channel only — the mirror below is what makes the declared default observable.
describe('createPhlixApp — merged config mirrored onto window.__PHLIX__ (phlix-ui-player-032 r1 M-1)', () => {
  const asGlobal = () => (window as { __PHLIX__?: Record<string, unknown> }).__PHLIX__;

  it('(i) an argument defaultTv:true reaches window.__PHLIX__.defaultTv', () => {
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', defaultTv: true });
    expect(asGlobal()?.defaultTv).toBe(true);
    app.unmount?.();
  });

  it('(ii) host-injected wsUrl/wsPath members survive the mirror (preserving spread)', () => {
    (window as { __PHLIX__?: unknown }).__PHLIX__ = {
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      wsUrl: 'wss://relay.example.com:9443',
      wsPath: '/syncplay',
    };
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', defaultTv: true });
    expect(asGlobal()?.wsUrl).toBe('wss://relay.example.com:9443');
    expect(asGlobal()?.wsPath).toBe('/syncplay');
    expect(asGlobal()?.defaultTv).toBe(true);
    app.unmount?.();
  });

  it('(iii) a socketHint-style seed AFTER boot still lands (spread-order law)', () => {
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', defaultTv: true });
    // The Tizen widget's committed seed shape (package bundle `jl`): rebuild the
    // global as { ...current, wsUrl, wsPath } — the mirrored members must ride.
    (window as { __PHLIX__?: unknown }).__PHLIX__ = {
      ...asGlobal(),
      wsUrl: 'wss://relay.example.com:9443',
      wsPath: '/syncplay',
    };
    expect(readSocketHint()).toEqual({ wsUrl: 'wss://relay.example.com:9443', wsPath: '/syncplay' });
    expect(asGlobal()?.defaultTv).toBe(true);
    app.unmount?.();
  });
});

// Ordering law for the mirror (r1 M-1): it must run BEFORE the store is
// constructed at boot, or a first-visit TV shell would hydrate atmosphere from
// the pre-mirror global. Authored after the src edit (sanctioned substitute:
// conviction via the MUT-J position-swap below, disclosed in the report).
describe('createPhlixApp — TV default reaches boot-time store hydration (phlix-ui-player-032 r1 M-1)', () => {
  it('(iv) first-visit TV boot persists the conservative atmosphere default', async () => {
    // S-ui-once-042 conversion (orchestrator-adjudicated): the 350 ms wall-clock
    // sleep raced the store's 250 ms debounced persist; the fake clock makes the
    // race deterministic — same intent (flush lands), same assertions, no clock
    // dependency. Idiom copied from useTheme.serverThemes.test.ts.
    vi.useFakeTimers();
    try {
      const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', defaultTv: true });
      // The boot seed writes prefs.tv (first-visit only) → the store's debounced
      // persist flushes the WHOLE snapshot ~300ms later, including the atmosphere
      // default the store read at CONSTRUCTION time.
      await vi.advanceTimersByTimeAsync(350);
      const raw = localStorage.getItem('phlix.prefs');
      expect(raw, 'boot-time seed write should have persisted').not.toBeNull();
      const stored = JSON.parse(raw as string) as Record<string, unknown>;
      expect(stored.tv).toBe(true);
      expect(stored.atmosphere).toBe(false);
      app.unmount?.();
    } finally {
      vi.useRealTimers();
    }
  });
});

/* ------------------------------------------------------------------------- *
 * phlix-ui-shell-020 — boot wiring conviction: createPhlixApp() ITSELF must
 * publish the DOM language pair (before any component mounts), so hosted SPA
 * shells get a correct <html lang> on first paint. Mirrors the synchronous
 * documentElement-probe idiom of the theme/density pins in this file — the
 * app is not mounted here, which is exactly the point: boot does the write.
 * ------------------------------------------------------------------------- */
describe('createPhlixApp — <html lang>/dir boot sync (phlix-ui-shell-020)', () => {
  it('defaults <html lang> to English when config.locale is absent', () => {
    createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
  });

  it('flips <html lang> to the configured locale at boot', () => {
    createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', locale: 'de' });
    expect(document.documentElement.getAttribute('lang')).toBe('de');
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
  });

  it('emits the BCP-47 hyphen form for pt_BR at boot', () => {
    createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', locale: 'pt_BR' });
    expect(document.documentElement.getAttribute('lang')).toBe('pt-BR');
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
  });

  it('reads a window.__PHLIX__ locale through the same boot seam', () => {
    (window as { __PHLIX__?: unknown }).__PHLIX__ = {
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      locale: 'ja',
    };
    createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(document.documentElement.getAttribute('lang')).toBe('ja');
    delete (window as { __PHLIX__?: unknown }).__PHLIX__;
  });

  it('is idempotent across boots — a second boot with the same locale writes nothing', () => {
    createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', locale: 'fr' });
    expect(document.documentElement.getAttribute('lang')).toBe('fr');
    const spy = vi.spyOn(document.documentElement, 'setAttribute');
    try {
      createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', locale: 'fr' });
      const writes = spy.mock.calls.filter(([name]) => name === 'lang' || name === 'dir');
      expect(writes).toHaveLength(0);
    } finally {
      spy.mockRestore();
    }
  });
});

// S-ui-shell-15 (phlix-ui-shell-016) — the bind site, pinned at the mirror the
// sibling block above documents: the typed wsUrl/wsPath pair is now PRE-RESOLVED
// into fullConfig with host-seed precedence, so the wholesale mirror spread can
// neither drop a config-only value nor clobber a host-seeded one. The hint-level
// observations (readSocketHint / buildHubRelayUrl / the :8097 dial) live in
// src/api/socketHint.test.ts; these pins hold the global-mirror mechanism itself.
describe('createPhlixApp — config wsUrl/wsPath bind into the mirrored global (S-ui-shell-15)', () => {
  const asGlobal = () => (window as { __PHLIX__?: Record<string, unknown> }).__PHLIX__;

  it('a config-only pair lands on window.__PHLIX__ (the hint store readSocketHint reads)', () => {
    const app = createPhlixApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      wsUrl: 'wss://cfg.example.com:9443',
      wsPath: '/ws/sync',
    });
    expect(asGlobal()?.wsUrl).toBe('wss://cfg.example.com:9443');
    expect(asGlobal()?.wsPath).toBe('/ws/sync');
    expect(readSocketHint()).toEqual({ wsUrl: 'wss://cfg.example.com:9443', wsPath: '/ws/sync' });
    app.unmount?.();
  });

  it('a host-seeded pair survives the mirror even when the config object carries values (host wins)', () => {
    (window as { __PHLIX__?: unknown }).__PHLIX__ = {
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      wsUrl: 'wss://host-seeded.example.com:9443',
      wsPath: '/syncplay',
    };
    const app = createPhlixApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      wsUrl: 'wss://config-loser.example.com:9097',
      wsPath: '/config-path',
    });
    expect(asGlobal()?.wsUrl).toBe('wss://host-seeded.example.com:9443');
    expect(asGlobal()?.wsPath).toBe('/syncplay');
    expect(readSocketHint()).toEqual({
      wsUrl: 'wss://host-seeded.example.com:9443',
      wsPath: '/syncplay',
    });
    app.unmount?.();
  });

  it('a config-only pair lands BEFORE mount — the first socket of the app sees it', () => {
    // The mirror runs before every store/component construction (player-032
    // ordering law); the bind rides that ordering, so a socket dialed straight
    // after createPhlixApp returns (no mount, no navigation) already sees the
    // config endpoint.
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', wsUrl: 'wss://early.example.com:9097' });
    expect(readSocketHint()).toEqual({ wsUrl: 'wss://early.example.com:9097', wsPath: null });
    app.unmount?.();
  });
});

/**
 * S-ui-shell-17 (phlix-ui-shell-019) — chunk-load failure surfacing. The
 * classification half is pure (no app, no router); the wiring half drives the
 * REAL router through a component factory that rejects with the engine's
 * dynamic-import wording and asserts the two laws the finding asked for:
 * warn EXACTLY ONCE (never silence, never spam) and ONE sticky reload toast
 * whose copy rides the catalog seam (never hardcoded).
 */
describe('isChunkLoadFailure — chunk-failure classification (S-ui-shell-17)', () => {
  it('matches the dynamic-import failure wording of every engine', () => {
    expect(isChunkLoadFailure(new Error('Failed to fetch dynamically imported module: http://localhost/app/assets/Late-abc123.js'))).toBe(true);
    expect(isChunkLoadFailure(new Error('error loading dynamically imported module: http://localhost/app/assets/Late-abc123.js'))).toBe(true);
    expect(isChunkLoadFailure(new Error('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadFailure(new Error('Unable to preload CSS for /assets/Late-abc123.css'))).toBe(true);
    expect(isChunkLoadFailure(new Error('Loading chunk 7 failed.\n(error: /assets/7.js)'))).toBe(true);
    expect(isChunkLoadFailure('ChunkLoadError: Loading chunk 3 failed')).toBe(true);
  });

  it('declines unrelated rejections — they are not this failure class', () => {
    expect(isChunkLoadFailure(new Error('user rejected the form'))).toBe(false);
    expect(isChunkLoadFailure(new TypeError('Cannot read properties of undefined'))).toBe(false);
    expect(isChunkLoadFailure({ to: '/app/settings', from: '/', failure: undefined })).toBe(false);
    expect(isChunkLoadFailure(undefined)).toBe(false);
    expect(isChunkLoadFailure(null)).toBe(false);
    expect(isChunkLoadFailure(42)).toBe(false);
  });
});

describe('router.onError — chunk-load failure surfacing (phlix-ui-shell-019 / S-ui-shell-17)', () => {
  /** A route whose lazy chunk never lands: the deploy-hash-rotation class the
   *  finding is about, simulated with the engine-accurate rejection wording. */
  const chunkFailureRoute: RouteRecordRaw = {
    path: '/app/late',
    name: 'late',
    meta: { public: true },
    component: () => Promise.reject(new Error('Failed to fetch dynamically imported module: http://localhost/app/assets/Late-abc123.js')),
  };
  /** A route that rejects with something that is NOT a chunk failure — the
   *  handler must leave it exactly as silent (or as loudly owned elsewhere) as
   *  it was before this step. */
  const genericFailureRoute: RouteRecordRaw = {
    path: '/app/boom',
    name: 'boom',
    meta: { public: true },
    component: () => Promise.reject(new Error('something exploded during setup')),
  };

  function routerOf(app: ReturnType<typeof createPhlixApp>): Router {
    const r = (app.config.globalProperties as { $router?: Router }).$router;
    if (!r) throw new Error('vue-router did not install $router on the app');
    return r;
  }

  function toastStoreOf(app: ReturnType<typeof createPhlixApp>) {
    const pinia = (app.config.globalProperties as { $pinia?: Pinia }).$pinia;
    if (!pinia) throw new Error('pinia did not install $pinia on the app');
    return useToastStore(pinia);
  }

  function shellWarns(warnSpy: { mock: { calls: readonly (readonly unknown[])[] } }): readonly (readonly unknown[])[] {
    return warnSpy.mock.calls.filter(([first]) => typeof first === 'string' && first.includes('[phlix-ui] Route chunk failed to load'));
  }

  beforeEach(() => {
    // Normalise the history so the initial navigation lands on a known route
    // regardless of where a prior test left window.location (shared-tree law).
    window.history.replaceState({}, '', '/app');
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          status: 200,
          ok: true,
          headers: { get: (k: string) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
          json: async () => ({}),
          text: async () => '{}',
        } as unknown as Response),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a dynamic-import failure warns ONCE across repeated failures and raises one sticky catalog-keyed reload toast', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', extraRoutes: [chunkFailureRoute] });
    const router = routerOf(app);

    // Both navigations reject — the router contract. The finding's defect was
    // that nothing AT ALL happened besides that rejection.
    await expect(router.push('/app/late')).rejects.toThrow('dynamically imported module');
    await expect(router.push('/app/late')).rejects.toThrow('dynamically imported module');

    expect(shellWarns(warnSpy), 'console attribution must fire exactly once across two failures').toHaveLength(1);

    const toasts = toastStoreOf(app);
    expect(toasts.toasts).toHaveLength(1); // deduped — a second failure never stacks a twin
    const toast = toasts.toasts[0];
    expect(toast?.message).toBe(DEFAULT_MESSAGES.shell.chunkLoadFailed);
    expect(toast?.tone).toBe('warning');
    expect(toast?.duration).toBe(0); // sticky: the actionable button must not evaporate
    expect(toast?.action?.label).toBe(DEFAULT_MESSAGES.shell.reload);

    // One-tap recovery: pressing the action reloads the app so it re-fetches
    // the CURRENT manifest and lands on the chunks this deploy actually ships.
    // jsdom's Location owns `reload` non-configurably, so the affordance is
    // exercised through the repo's established whole-location stub (the socket
    // tests' idiom) — the handler reads window.location lazily at click time.
    const reloadSpy = vi.fn();
    vi.stubGlobal('location', { href: 'http://localhost/app', reload: reloadSpy });
    toast?.action?.onClick();
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  });

  it('non-chunk navigation errors stay untouched — no shell warn, no toast', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const app = createPhlixApp({ app: 'server', apiBase: '', routerBase: '/app', extraRoutes: [genericFailureRoute] });
    const router = routerOf(app);

    await expect(router.push('/app/boom')).rejects.toThrow('something exploded');

    expect(shellWarns(warnSpy)).toHaveLength(0);
    expect(toastStoreOf(app).toasts).toHaveLength(0);
  });

  it('the toast copy rides the messages override seam — consumers re-word it like any other catalog key', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const app = createPhlixApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      extraRoutes: [chunkFailureRoute],
      messages: { shell: { chunkLoadFailed: 'Custom stale copy', reload: 'Custom button' } },
    });
    const router = routerOf(app);

    await expect(router.push('/app/late')).rejects.toThrow('dynamically imported module');

    // Same console law applies with overridden copy: attributed once, never
    // silent, never per-tap spam.
    expect(shellWarns(warnSpy)).toHaveLength(1);

    const toast = toastStoreOf(app).toasts[0];
    expect(toast?.message).toBe('Custom stale copy');
    expect(toast?.action?.label).toBe('Custom button');
  });
});

// ── S-ui-shell-01 — hub-relay boot safety + lifecycle ownership ───────────────
//
// phlix-ui-shell-010: a typo'd hubBaseUrl used to abort createPhlixApp()
// entirely (HubRelayConfigError thrown through the unguarded boot open). The
// module now validates at the open entry (warn + skip) and the boot site adds
// a belt so ANY open-time throw degrades instead of killing the SPA.
//
// phlix-ui-shell-001/017: the relay was fire-and-forget — open at boot, never
// closed, never re-armed. The factory now OWNS the lifecycle: a watcher on the
// auth store's accessToken closes on logout (token → null), re-opens whenever
// the socket is down and a session exists (login, or a post-401-ladder refresh
// landing on a fresh token), and app.unmount() stops the watcher + closes the
// socket so no timer outlives the app. These pins convict the ABSENCE of that
// wiring — every one of them is red until the lifecycle exists.

class FakeRelaySocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static instances: FakeRelaySocket[] = [];

  readyState = FakeRelaySocket.OPEN;
  closeCalls = 0;
  onopen: (() => void) | null = null;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;

  constructor(
    readonly url: string,
    readonly protocols?: string | string[],
  ) {
    FakeRelaySocket.instances.push(this);
  }

  send(): void {}

  close(): void {
    this.closeCalls++;
    this.readyState = FakeRelaySocket.CLOSED;
  }

  connect(): void {
    this.readyState = FakeRelaySocket.OPEN;
    this.onopen?.();
  }
}

function relaySocket(): FakeRelaySocket {
  const s = FakeRelaySocket.instances.at(-1);
  if (!s) throw new Error('no relay socket was constructed');
  return s;
}

function relayConfig(over: Partial<HubRelayConfig> = {}): HubRelayConfig {
  return {
    serverId: 'srv-relay-1',
    tokenProvider: () => 'tok-boot',
    hubBaseUrl: 'http://hub.test.local',
    onPendingCommand: () => {},
    ...over,
  };
}

function authStoreOf(app: ReturnType<typeof createPhlixApp>) {
  const pinia = (app.config.globalProperties as { $pinia?: Pinia }).$pinia;
  if (!pinia) throw new Error('pinia did not install $pinia on the app');
  return useAuthStore(pinia);
}

describe('createPhlixApp — hub-relay boot safety and lifecycle (S-ui-shell-01)', () => {
  beforeEach(() => {
    FakeRelaySocket.instances = [];
    vi.stubGlobal('WebSocket', FakeRelaySocket as unknown as typeof WebSocket);
  });

  afterEach(() => {
    vi.useRealTimers();
    closeHubRelayConnection(); // reset the module singleton between tests
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a schemeless hubBaseUrl degrades at boot — no throw, no dial, warning names it (phlix-ui-shell-010)', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const make = () =>
      createPhlixApp({ apiBase: '', app: 'server', hubRelay: relayConfig({ hubBaseUrl: 'hub.example.com' }) });
    expect(make).not.toThrow();
    expect(FakeRelaySocket.instances).toHaveLength(0);
    expect(getHubRelaySocket()).toBeNull();
    expect(
      warnSpy.mock.calls.some(([first]) => typeof first === 'string' && first.includes('hub.example.com')),
    ).toBe(true);
    make().unmount();
  });

  it('a throwing tokenProvider is caught by the boot belt — app survives, no dial', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const make = () =>
      createPhlixApp({
        apiBase: '',
        app: 'server',
        hubRelay: relayConfig({
          tokenProvider: () => {
            throw new Error('token store exploded');
          },
        }),
      });
    expect(make).not.toThrow();
    expect(FakeRelaySocket.instances).toHaveLength(0);
    expect(
      warnSpy.mock.calls.some(
        ([first]) => typeof first === 'string' && first.includes('hub relay bootstrap failed'),
      ),
    ).toBe(true);
    make().unmount();
  });

  it('arms the relay on login after an anonymous boot, and a live socket adopts without a second dial (phlix-ui-shell-001)', async () => {
    const statuses: string[] = [];
    let token: string | null = null;
    const app = createPhlixApp({
      apiBase: '',
      app: 'server',
      hubRelay: relayConfig({ tokenProvider: () => token, onStatusChange: (s) => statuses.push(s) }),
    });
    // Anonymous boot: nothing to dial with; the module reports its closed state.
    expect(FakeRelaySocket.instances).toHaveLength(0);
    expect(statuses).toEqual(['closed']);
    // Login — the previously-dead relay must come alive on the fresh token.
    token = 'tok-login';
    authStoreOf(app).setTokens('tok-login', 'refresh-1');
    await flushPromises();
    expect(FakeRelaySocket.instances).toHaveLength(1);
    expect(relaySocket().protocols).toEqual(['bearer', 'tok-login']);
    expect(statuses.at(-1)).toBe('connecting');
    // Another token change while a socket is LIVE: adopt, never redial
    // (audit #9 law asserted at the app level).
    token = 'tok-refresh';
    authStoreOf(app).setTokens('tok-refresh', 'refresh-2');
    await flushPromises();
    expect(FakeRelaySocket.instances).toHaveLength(1);
    app.unmount();
  });

  it('an auth-expired logout closes the live socket and the host sees closed (phlix-ui-shell-001/017)', async () => {
    const statuses: string[] = [];
    const app = createPhlixApp({
      apiBase: '',
      app: 'server',
      hubRelay: relayConfig({ tokenProvider: () => 'tok-1', onStatusChange: (s) => statuses.push(s) }),
    });
    relaySocket().connect();
    expect(statuses.at(-1)).toBe('open');
    authStoreOf(app).setTokens('tok-1', 'r-1'); // sync the store with the live session
    await flushPromises();
    expect(FakeRelaySocket.instances).toHaveLength(1); // live socket → adopt, no redial
    // The auth store's public logout signal nulls accessToken; the lifecycle
    // owner must turn that into a real socket close + terminal 'closed'.
    window.dispatchEvent(new Event('phlix:auth-expired'));
    await flushPromises();
    expect(relaySocket().closeCalls).toBe(1);
    expect(getHubRelaySocket()).toBeNull();
    expect(statuses.at(-1)).toBe('closed');
    app.unmount();
  });

  it('after the capped ladder gives up, a refresh-minted token re-opens a fresh session (post-ladder re-open, phlix-ui-shell-001)', async () => {
    vi.useFakeTimers();
    const statuses: string[] = [];
    let token: string | null = 'tok-1';
    const app = createPhlixApp({
      apiBase: '',
      app: 'server',
      hubRelay: relayConfig({ tokenProvider: () => token, onStatusChange: (s) => statuses.push(s) }),
    });
    expect(FakeRelaySocket.instances).toHaveLength(1);
    for (let attempt = 1; attempt <= 5; attempt++) {
      relaySocket().onclose?.();
      vi.advanceTimersByTime(1000 * 2 ** (attempt - 1));
    }
    relaySocket().onclose?.();
    vi.advanceTimersByTime(64_000);
    expect(FakeRelaySocket.instances).toHaveLength(6); // capped ladder gave up
    expect(statuses.at(-1)).toBe('closed');
    // A 401 lands; client.ts's ladder mints a new token into the store.
    token = 'tok-2';
    authStoreOf(app).setTokens('tok-2', 'r-2');
    await nextTick(); // the watcher runs on Vue's microtask queue, not setTimeout
    expect(FakeRelaySocket.instances).toHaveLength(7); // re-armed, not a silent no-op
    expect(relaySocket().protocols).toEqual(['bearer', 'tok-2']);
    expect(statuses.at(-1)).toBe('connecting');
    app.unmount();
  });

  it('unmount stops the watcher and closes the relay — no reconnect after teardown (phlix-ui-shell-001)', () => {
    vi.useFakeTimers();
    const statuses: string[] = [];
    const app = createPhlixApp({
      apiBase: '',
      app: 'server',
      hubRelay: relayConfig({ tokenProvider: () => 'tok-1', onStatusChange: (s) => statuses.push(s) }),
    });
    expect(FakeRelaySocket.instances).toHaveLength(1);
    relaySocket().onclose?.(); // arm the ladder right before teardown
    app.unmount();
    expect(getHubRelaySocket()).toBeNull();
    expect(statuses.at(-1)).toBe('closed');
    vi.advanceTimersByTime(60_000);
    expect(FakeRelaySocket.instances).toHaveLength(1); // dead app dials nothing
  });
});

/**
 * S-ui-admin-17 (phlix-ui-admin-009) — the shape of the provided `apiBase`,
 * complementary to the census in src/__tests__/api-base-snapshot-contract.test.ts:
 * the computed IS live for consumers that dereference on read, and a snapshot
 * of `.value` taken at setup (what every admin page does) is exactly as frozen
 * as the provide-site contract now says it is.
 */
describe('provided apiBase — reactive reads vs the admin snapshot convention (S-ui-admin-17)', () => {
  function providedApiBase(app: ReturnType<typeof createPhlixApp>): ComputedRef<string> {
    const ctx = (app as unknown as { _context: { provides: Record<PropertyKey, unknown> } })._context;
    const value = ctx.provides['apiBase'];
    if (!isRef(value)) throw new Error(`provided apiBase is not a ref (contract changed?): ${String(value)}`);
    return value as ComputedRef<string>;
  }

  function connectionOf(app: ReturnType<typeof createPhlixApp>) {
    const pinia = (app.config.globalProperties as { $pinia?: Pinia }).$pinia;
    if (!pinia) throw new Error('pinia did not install $pinia on the app');
    return useConnectionStore(pinia);
  }

  it('is a ComputedRef tracking the connection store for read-time dereferencers', () => {
    const app = createPhlixApp({ app: 'server', apiBase: 'http://cfg.example:8096', routerBase: '/app' });
    const provided = providedApiBase(app);
    expect(provided.value).toBe('http://cfg.example:8096');

    // Same store instance the app's effectiveBase() closes over (the boot's
    // pinia): a committed connection moves the PROVIDED ref — the half of the
    // contract the admin snapshot convention opts out of, kept honest.
    connectionOf(app).setApiBase('http://live.example:8096');
    expect(provided.value).toBe('http://live.example:8096');
  });

  it('a `.value` snapshot taken at setup keeps the pre-commit base — the documented convention', () => {
    const app = createPhlixApp({ app: 'server', apiBase: 'http://cfg.example:8096', routerBase: '/app' });
    const provided = providedApiBase(app);
    // What `new ApiClient({ baseUrl: apiBase.value })` in an admin setup()
    // effectively is: read once, bake in. Pin the consequence the old comment
    // denied, so any future "make it live" step must move this pin on purpose.
    const snapshot = provided.value;
    connectionOf(app).setApiBase('http://live.example:8096');
    expect(snapshot).toBe('http://cfg.example:8096');
    expect(provided.value).toBe('http://live.example:8096');
  });
});

/**
 * ui-design-034 (phlix-ui__design::S-design-026) — the PROVIDE half of the typed
 * auth key, pinned at the factory.
 *
 * The consumer seam (SeriesSeasons) dual-reads symbol-then-string, so the app is
 * the one place that must satisfy BOTH legs: the symbol is what a component in
 * this package now compiles against, and the legacy `'auth'` string is what the
 * dev/visual harnesses, existing specs and hosts outside this package provide and
 * inject. If either leg ever stops being provided, the dual read silently
 * degrades every non-admin viewer's UI — so both are asserted here, and asserted
 * to be the SAME store instance (a second `useAuthStore(pinia)` call would be a
 * second session, which is exactly what the pinia-scoped store forbids).
 */
describe('provided auth — typed symbol + legacy string, one store instance (ui-design-034)', () => {
  function providesOf(app: ReturnType<typeof createPhlixApp>): Record<PropertyKey, unknown> {
    return (app as unknown as { _context: { provides: Record<PropertyKey, unknown> } })._context
      .provides;
  }

  it('provides the store under PHLIX_AUTH_INJECTION_KEY and under the legacy "auth" string, identically', () => {
    const app = createPhlixApp({ app: 'server', apiBase: 'http://cfg.example:8096', routerBase: '/app' });
    const provides = providesOf(app);
    const typed = provides[PHLIX_AUTH_INJECTION_KEY];
    const legacy = provides['auth'];

    expect(typed, 'nothing provided under the typed symbol key').toBeDefined();
    expect(legacy, 'the legacy string leg was dropped — external providers break').toBeDefined();
    // ONE instance, not two store constructions.
    expect(typed).toBe(legacy);
    // And it is the app's own pinia store: the view contract holds.
    const pinia = (app.config.globalProperties as { $pinia?: Pinia }).$pinia;
    if (!pinia) throw new Error('pinia did not install $pinia on the app');
    expect(typed).toBe(useAuthStore(pinia));
    expect(typeof (typed as AuthInjectView).isAdmin).toBe('boolean');
  });
});
