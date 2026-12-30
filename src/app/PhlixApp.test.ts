/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { computed, nextTick } from 'vue';
import { setActivePinia, createPinia, type Pinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import PhlixApp from './PhlixApp.vue';
import MiniPlayer from '../components/MiniPlayer.vue';
import NetworkHealthIndicator from '../components/NetworkHealthIndicator.vue';
import { useCommandStore } from '../stores/useCommandStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useLibrariesStore } from '../stores/useLibrariesStore';
import { useServerStore } from '../stores/useServerStore';
import { usePlayerUiStore } from '../stores/usePlayerUiStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useToastStore } from '../stores/useToastStore';
import { mediaApiBaseFor } from './createPhlixApp';
import { focusableRegistry, setSpatialStampsEnabled, __resetForTesting } from '../directives/focusable';
import { isRoute } from '../test/route-match';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import type { PhlixAppConfig } from './types';

/**
 * The exact routes the app shell reads: the library list
 * (`stores/useLibrariesStore` → `api/libraries.ts:69`) and the resume sync
 * (`composables/useResumeSync.ts:104`).
 *
 * S193: POSITIVE matchers and assertions use {@link isRoute} — the pathname must
 * END WITH the route — because `u.includes('/api/v1/libraries')` also matches
 * `/api/v1/libraries-MUTATED`, so a stub answered a route that would 404.
 * `endsWith`, not `===`: a base legitimately prefixes the path on the hub.
 * NEGATIVE assertions deliberately keep substring matching — see the note at each.
 */
const LIBRARIES_PATH = '/api/v1/libraries';
const CONTINUE_WATCHING_PATH = '/api/v1/users/me/continue-watching';

function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app', name: 'browse', component: { template: '<div class="browse" />' } },
      { path: '/app/settings', name: 'settings', component: { template: '<div />' } },
      { path: '/app/movies', name: 'movies', component: { template: '<div />' } },
      { path: '/app/library/:id', name: 'library', component: { template: '<div />' } },
      { path: '/app/player/:id', name: 'player', meta: { fullBleed: true }, component: { template: '<div class="player-route" />' } },
      { path: '/app/login', name: 'login', meta: { public: true }, component: { template: '<div class="login-route" />' } },
    ],
  });
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

let pinia: Pinia;
let router: Router;
let wrapper: VueWrapper | null = null;

async function mountApp(
  config: Partial<PhlixAppConfig> | null,
  extraProvide: Record<string, unknown> = {},
  attachTo?: HTMLElement,
) {
  const w = mount(PhlixApp, {
    ...(attachTo ? { attachTo } : {}),
    global: {
      plugins: [pinia, router],
      provide: {
        phlixConfig: config,
        phlixCommands: [],
        apiBase: '',
        ...extraProvide,
      },
    },
  });
  await router.isReady();
  await flushPromises();
  return w;
}

/**
 * S-shell-046 (finding ui-shell-058): the shell's MiniPlayer and player-store
 * edges are now `defineAsyncComponent`/dynamic-import lazy. A test that needs
 * them mounted/resolved must settle the import hop deterministically — the same
 * `dynamicImportSettled` + flush cadence the CommandPalette precedent test uses.
 */
async function settleLazy(): Promise<void> {
  await vi.dynamicImportSettled();
  await flushPromises();
  await nextTick();
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  pinia = createPinia();
  setActivePinia(pinia);
  router = makeRouter();
  void router.push('/app');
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
  wrapper?.unmount();
  wrapper = null;
  vi.unstubAllGlobals();
});

describe('PhlixApp — branding from config', () => {
  it('renders the default "Phlix" wordmark when no branding is configured', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(wrapper.find('.brand-wordmark').text()).toContain('Phlix'); // + amber dot
    expect(wrapper.find('.brand-dot').exists()).toBe(true);
    expect(wrapper.find('.brand-logo').exists()).toBe(false);
    expect(wrapper.find('.brand-tagline').exists()).toBe(false);
  });

  it('renders a custom wordmark, tagline and logo from branding config', async () => {
    wrapper = await mountApp({
      app: 'hub',
      apiBase: '',
      routerBase: '/app',
      branding: { wordmark: 'Phlix Hub', tagline: 'your servers', logoSrc: '/logo.svg', logoAlt: 'Hub logo' },
    });
    expect(wrapper.find('.brand-wordmark').text()).toContain('Phlix Hub');
    expect(wrapper.find('.brand-tagline').text()).toBe('your servers');
    const logo = wrapper.find('.brand-logo');
    expect(logo.attributes('src')).toBe('/logo.svg');
    expect(logo.attributes('alt')).toBe('Hub logo');
  });
});

describe('PhlixApp — menu from config', () => {
  it('renders configured menu items (router links and external hrefs)', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'movies', label: 'Movies', to: '/app/movies', icon: 'film' },
        { id: 'docs', label: 'Docs', href: 'https://example.com/docs' },
      ],
    });
    const links = wrapper.findAll('.nav-link');
    const labels = links.map((l) => l.text());
    expect(labels).toContain('Movies');
    expect(labels).toContain('Docs');
    const external = links.find((l) => l.text() === 'Docs')!;
    expect(external.attributes('href')).toBe('https://example.com/docs');
    // the icon for Movies rendered (real SVG, not emoji)
    expect(wrapper.find('.nav-link-icon').exists()).toBe(true);
  });

  it('sanitizes a script-scheme href and wires rel for new-tab links', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'bad', label: 'Bad', href: 'javascript:alert(1)' },
        { id: 'ext', label: 'External', href: 'https://example.com', target: '_blank' },
      ],
    });
    const links = wrapper.findAll('.nav-link');
    const bad = links.find((l) => l.text() === 'Bad')!;
    expect(bad.attributes('href')).toBeUndefined(); // script scheme dropped
    const ext = links.find((l) => l.text() === 'External')!;
    expect(ext.attributes('href')).toBe('https://example.com');
    expect(ext.attributes('target')).toBe('_blank');
    expect(ext.attributes('rel')).toBe('noopener noreferrer');
  });

  it('falls back to Browse/Settings when no menu is configured', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const labels = wrapper.findAll('.nav-link').map((l) => l.text());
    // Default menu includes Browse, For you, Explore, SyncPlay, Music, Settings
    expect(labels).toEqual(['Browse', 'For you', 'Explore', 'SyncPlay', 'Music', 'Playlists', 'Settings']);
  });

  it('fallback section links hang off routerBase while brand/Browse keep `home` (phlix-ui-shell-006)', async () => {
    // Hub shape: home '/app/servers' (the brand/login-land surface) and route
    // base '/app'. The six section routes live under the BASE; deriving their
    // strings from home minted '/app/servers/settings'-style dead paths.
    wrapper = await mountApp({ app: 'hub', apiBase: '', routerBase: '/app', home: '/app/servers' });
    const links = wrapper.findAll('.nav-link');
    expect(links.map((l) => l.text())).toEqual(['Browse', 'For you', 'Explore', 'SyncPlay', 'Music', 'Playlists', 'Settings']);
    expect(links[0].attributes('href')).toBe('/app/servers'); // Browse IS the home destination
    expect(links[1].attributes('href')).toBe('/app/recommendations');
    expect(links[4].attributes('href')).toBe('/app/music');
    expect(links[6].attributes('href')).toBe('/app/settings');
    expect(wrapper.get('.brand').attributes('href')).toBe('/app/servers'); // brand follows home too
  });

  it('marks the active nav link with aria-current="page" (R6.5a — exact-active only)', async () => {
    // RouterLink applies aria-current="page" on the exact-active link. Locks that AT
    // users get a current-page cue and that a future nav refactor doesn't strip it.
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await router.push('/app'); // beforeEach's un-awaited push settles at '/'; navigate explicitly
    await flushPromises();
    const [browse, settings] = wrapper.findAll('.nav-link');
    expect(browse.text()).toBe('Browse');
    expect(browse.attributes('aria-current')).toBe('page'); // '/app' is exact-active
    expect(settings.attributes('aria-current')).toBeUndefined(); // '/app/settings' is not
  });

  it('tolerates a missing config injection', async () => {
    wrapper = await mountApp(null);
    expect(wrapper.find('.brand-wordmark').text()).toContain('Phlix');
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toEqual(['Browse', 'For you', 'Explore', 'SyncPlay', 'Music', 'Playlists', 'Settings']);
  });
});

describe('PhlixApp — admin menu gating (F1)', () => {
  it('hides a requiresAdmin item from a non-admin while keeping normal items', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'movies', label: 'Movies', to: '/app/movies' },
        { id: 'admin', label: 'Admin', to: '/app/admin/dashboard', requiresAdmin: true },
      ],
    });
    const labels = wrapper.findAll('.nav-link').map((l) => l.text());
    expect(labels).toContain('Movies');
    expect(labels).not.toContain('Admin'); // user is null → not admin
  });

  it('reveals the requiresAdmin item once the user is an admin', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [{ id: 'admin', label: 'Admin', to: '/app/admin/dashboard', requiresAdmin: true }],
    });
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).not.toContain('Admin');
    // The shell already instantiated the auth store during mount; flip the user to an admin.
    useAuthStore().user = { id: 'u1', is_admin: true };
    await nextTick();
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toContain('Admin');
  });
});

describe('PhlixApp — dynamic library nav (libraryLinks)', () => {
  it('expands a libraryLinks item into one link per library when signed in', async () => {
    localStorage.setItem('access_token', 'tok'); // isLoggedIn = token presence
    const fetchMock = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, LIBRARIES_PATH)) {
        return Promise.resolve(
          jsonResponse({
            libraries: [
              { id: 'mv', name: 'Movies', type: 'movie', display_order: 0 },
              { id: 'tv', name: 'TV', type: 'series', display_order: 1 },
            ],
          }),
        );
      }
      return Promise.resolve(jsonResponse({}));
    });
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'browse', label: 'Browse', to: '/app', libraryLinks: true },
        { id: 'settings', label: 'Settings', to: '/app/settings' },
      ],
    });
    await flushPromises();

    const labels = wrapper.findAll('.nav-link').map((l) => l.text());
    expect(labels).toEqual(['Browse', 'Movies', 'TV', 'Settings']);
    // the library links carry the per-library route path
    const movies = wrapper.findAll('a.nav-link').find((a) => a.text() === 'Movies');
    expect(movies?.attributes('href')).toBe('/app/library/mv');
  });

  it('does not fetch libraries or add links when no item opts in (hub)', async () => {
    localStorage.setItem('access_token', 'tok');
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(jsonResponse({})));
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({
      app: 'hub',
      apiBase: '',
      routerBase: '/app',
      menu: [{ id: 'servers', label: 'My Servers', to: '/app/servers' }],
    });
    await flushPromises();

    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toEqual(['My Servers']);
    // NB: substring, NOT `isRoute`, on purpose. For a NEGATIVE assertion the
    // LOOSER test is the STRONGER one: `.includes` also fails if the shell fetched
    // `/api/v1/libraries-typo`, whereas a suffix-exact matcher would quietly accept
    // that as "no library fetch". Deliberately left as substring (S193).
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes(LIBRARIES_PATH))).toBe(false);
  });
});

/**
 * S-ui-shell-07 / finding phlix-ui-shell-027: the shell's library load must key
 * on the RESOLVED EFFECTIVE MEDIA BASE (the same reactive input the media layer
 * and the pages use via `useMediaApiBase`), not a boolean over a boot-frozen
 * `config.apiBase`. A hub server switch keeps the boolean true, so the old watch
 * never re-fired and the nav kept rendering the OLD server's listing.
 */
describe('PhlixApp — libraries nav keyed on the effective media base (S-ui-shell-07)', () => {
  it('loads libraries through the provided reactive media base, not the boot-frozen config.apiBase', async () => {
    localStorage.setItem('access_token', 'tok'); // isLoggedIn = token presence
    const fetchMock = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (u.startsWith('/media') && isRoute(u, LIBRARIES_PATH)) {
        return Promise.resolve(
          jsonResponse({ libraries: [{ id: 'mv', name: 'Movies', type: 'movie', display_order: 0 }] }),
        );
      }
      return Promise.resolve(jsonResponse({}));
    });
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp(
      {
        app: 'server',
        apiBase: '/boot-frozen',
        routerBase: '/app',
        menu: [
          { id: 'browse', label: 'Browse', to: '/app', libraryLinks: true },
          { id: 'settings', label: 'Settings', to: '/app/settings' },
        ],
      },
      // The reactive media layer's base — what the pages key through; the shell
      // must use the SAME input (mirrors the createPhlixApp provides).
      { mediaApiBase: computed(() => '/media') },
    );
    await flushPromises();

    expect(
      fetchMock.mock.calls.some(([u]) => String(u).startsWith('/media') && isRoute(u, LIBRARIES_PATH)),
    ).toBe(true);
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toEqual(['Browse', 'Movies', 'Settings']);
  });

  it('refetches libraries against the newly selected server on a mid-session switch', async () => {
    localStorage.setItem('access_token', 'tok');
    const serverStore = useServerStore();
    serverStore.setCurrent('A', 'Server A');
    // Exactly what createPhlixApp provides on the hub: the relay-proxy base of
    // the selected server, computed over useServerStore.
    const mediaBase = computed(() => mediaApiBaseFor('hub', '/hub', serverStore.currentServerId));
    const fetchMock = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (!isRoute(u, LIBRARIES_PATH)) return Promise.resolve(jsonResponse({}));
      // Different datasets per proxied server — a stale nav renders the old one.
      const libraries = u.startsWith('/hub/api/v1/servers/B/proxy')
        ? [{ id: 'sh', name: 'Shows', type: 'series', display_order: 0 }]
        : [{ id: 'mv', name: 'Movies', type: 'movie', display_order: 0 }];
      return Promise.resolve(jsonResponse({ libraries }));
    });
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp(
      {
        app: 'hub',
        apiBase: '/hub',
        routerBase: '/app',
        menu: [{ id: 'browse', label: 'Browse', to: '/app', libraryLinks: true }],
      },
      { mediaApiBase: mediaBase },
    );
    await flushPromises();
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toEqual(['Browse', 'Movies']);

    // Pick a DIFFERENT server while staying logged in: `isLoggedIn &&
    // needsLibraries` never flips, but the effective base does — the store's
    // epoch watcher (S-ui-shell-06) resets the latch and the keyed watch
    // re-enters load() against server B's proxy base.
    serverStore.setCurrent('B', 'Server B');
    await flushPromises();

    expect(
      fetchMock.mock.calls.some(([u]) => String(u).startsWith('/hub/api/v1/servers/B/proxy') && isRoute(u, LIBRARIES_PATH)),
    ).toBe(true);
    const store = useLibrariesStore();
    expect(store.loaded).toBe(true); // re-resolved for the new scope, not stale-cached
    expect(store.items.map((l) => l.id)).toEqual(['sh']);
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toEqual(['Browse', 'Shows']);
  });
});

describe('PhlixApp — requiresLibraryType menu gating (S25)', () => {
  function librariesResponse(libs: Array<{ id: string; name: string; type: string }>): Response {
    return jsonResponse({ libraries: libs });
  }

  it('hides a requiresLibraryType item when no library of that type exists', async () => {
    localStorage.setItem('access_token', 'tok');
    // Only movie/series libraries exist — no `book` library.
    const fetchMock = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, LIBRARIES_PATH)) {
        return Promise.resolve(
          librariesResponse([
            { id: 'mv', name: 'Movies', type: 'movie' },
            { id: 'tv', name: 'TV', type: 'series' },
          ]),
        );
      }
      return Promise.resolve(jsonResponse({}));
    });
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'browse', label: 'Browse', to: '/app' },
        { id: 'books', label: 'Books', to: '/app/books', requiresLibraryType: 'book' },
      ],
    });
    await flushPromises();

    expect(useLibrariesStore().loaded).toBe(true); // list resolved…
    const labels = wrapper.findAll('.nav-link').map((l) => l.text());
    expect(labels).toContain('Browse');
    expect(labels).not.toContain('Books'); // …but no `book` library → hidden
  });

  it('keeps a requiresLibraryType item hidden until the library list resolves, then reveals it on a match (fail-closed)', async () => {
    localStorage.setItem('access_token', 'tok');
    // Hold the libraries fetch pending so we can assert the fail-closed (unresolved) state.
    let resolveLibraries!: (r: Response) => void;
    const pending = new Promise<Response>((res) => {
      resolveLibraries = res;
    });
    const fetchMock = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, LIBRARIES_PATH)) return pending;
      return Promise.resolve(jsonResponse({}));
    });
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'browse', label: 'Browse', to: '/app' },
        { id: 'books', label: 'Books', to: '/app/books', requiresLibraryType: 'book' },
      ],
    });

    // The list is still in-flight → fail-closed: Books must NOT be shown yet.
    expect(useLibrariesStore().loaded).toBe(false);
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).not.toContain('Books');

    // Resolve with a matching `book` library → Books appears.
    resolveLibraries(librariesResponse([{ id: 'bk', name: 'Library', type: 'book' }]));
    await flushPromises();
    expect(useLibrariesStore().loaded).toBe(true);
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toContain('Books');
  });

  it('shows a requiresLibraryType item when any of an array of types matches, and loads libraries even without a libraryLinks item', async () => {
    localStorage.setItem('access_token', 'tok');
    const fetchMock = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, LIBRARIES_PATH)) {
        return Promise.resolve(librariesResponse([{ id: 'ab', name: 'Audiobooks', type: 'audiobook' }]));
      }
      return Promise.resolve(jsonResponse({}));
    });
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      // NB: no `libraryLinks` item anywhere — the load must still fire off the
      // `requiresLibraryType` filter alone.
      menu: [
        { id: 'settings', label: 'Settings', to: '/app/settings' },
        { id: 'listen', label: 'Listen', to: '/app/audiobooks', requiresLibraryType: ['book', 'audiobook'] },
      ],
    });
    await flushPromises();

    // The filter's need for library data triggered the fetch on its own.
    expect(fetchMock.mock.calls.some(([u]) => isRoute(u, LIBRARIES_PATH))).toBe(true);
    expect(wrapper.findAll('.nav-link').map((l) => l.text())).toContain('Listen'); // `audiobook` matches the array
  });
});

describe('PhlixApp — resume sync gating', () => {
  it('does NOT fetch continue-watching on the hub (server-only endpoint)', async () => {
    localStorage.setItem('access_token', 'tok'); // isLoggedIn = token presence
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(jsonResponse({})));
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({ app: 'hub', apiBase: '', routerBase: '/app', home: '/app/servers' });
    // S-shell-046: settle the lazy resume edge first — the negative must hold AFTER
    // the subsystem has armed, not merely because its chunk never landed.
    await vi.dynamicImportSettled();
    await flushPromises();

    // Substring, NOT `isRoute` — see the negative-assertion note above.
    expect(
      fetchMock.mock.calls.some(([u]) => String(u).includes(CONTINUE_WATCHING_PATH)),
    ).toBe(false);
  });

  it('DOES fetch continue-watching on the media server', async () => {
    localStorage.setItem('access_token', 'tok');
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(jsonResponse({ items: [] })));
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    // S-shell-046: the resume subsystem is now a lazy edge (it pulls the player
    // store), so the shell arms it through a dynamic import on login — settle that
    // hop before asserting the continue-watching fetch it performs.
    await vi.dynamicImportSettled();
    await flushPromises();

    expect(fetchMock.mock.calls.some(([u]) => isRoute(u, CONTINUE_WATCHING_PATH))).toBe(true);
  });
});

describe('PhlixApp — command palette trigger', () => {
  it('the ⌘K button opens the command palette', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const store = useCommandStore();
    expect(store.open).toBe(false);
    await wrapper.find('[aria-label="Open command palette (Ctrl+K)"]').trigger('click');
    expect(store.open).toBe(true);
  });

  it('lazy-loads the palette UI only after it is first opened (R6.1b)', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    // The CommandPalette chunk is not mounted on initial shell render…
    expect(document.body.querySelector('.phlix-cmdk')).toBeNull();
    const store = useCommandStore();
    store.openPalette();
    // …opening flips `commands.open`, the v-if that fetches + mounts the lazy
    // `defineAsyncComponent`: run the re-render
    // (which invokes the dynamic import) → wait for that import to settle
    // (deterministic — avoids racing a fixed flush count) → re-render to mount.
    await nextTick();
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    await nextTick();
    // …then it is mounted (and rendered, since the store is open).
    expect(document.body.querySelector('.phlix-cmdk')).not.toBeNull();
  });
});

describe('PhlixApp — persistent mini-player', () => {
  it('mounts the mini-player in the shell and expand navigates to the player route', async () => {
    // MiniPlayer is gated on auth.isLoggedIn — set a token so it mounts
    localStorage.setItem('access_token', 'test-token');
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    // S-shell-046: the mini-player chunk is fetched + mounted on the login v-if —
    // settle the async hop, then the shell-level component is findable as before.
    await settleLazy();
    const mini = wrapper.findComponent(MiniPlayer);
    expect(mini.exists()).toBe(true); // lives at the shell level, surviving route changes
    mini.vm.$emit('expand', 'm1');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/app/player/m1');
  });

  it('expands through the ROUTE TABLE — a host `home` outside the route base still lands on /player/:id (phlix-ui-shell-006)', async () => {
    // Hub shape: home '/app/servers' is an extraRoute surface while every app
    // route (player included) lives under routerBase '/app'. The old string
    // composition minted '/app/servers/player/m1' — a path no route answers,
    // landing on the host's catchall. Named resolution ignores `home`.
    localStorage.setItem('access_token', 'test-token');
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ profiles: [] })));
    wrapper = await mountApp({ app: 'hub', apiBase: '', routerBase: '/app', home: '/app/servers' });
    await settleLazy(); // S-shell-046: resolve the lazy mini-player chunk first
    const mini = wrapper.findComponent(MiniPlayer);
    expect(mini.exists()).toBe(true);
    mini.vm.$emit('expand', 'm1');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/app/player/m1');
    expect(router.currentRoute.value.path.startsWith('/app/servers')).toBe(false);
  });

  it('does NOT mount the MiniPlayer or NetworkHealthIndicator for a logged-out non-admin (U-B5/U-N1)', async () => {
    // No access token and no admin user → the login-page shell must not spin up the
    // persistent mini-player (isLoggedIn) nor the admin health poller (isAdmin).
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    // S-shell-046: settle any lazy hop first — the negative must hold even after
    // the chunk COULD have loaded, not merely because it hadn't yet.
    await settleLazy();
    expect(wrapper.findComponent(MiniPlayer).exists()).toBe(false);
    expect(wrapper.findComponent(NetworkHealthIndicator).exists()).toBe(false);
  });
});

describe('PhlixApp — full-bleed theater shell (S34)', () => {
  // The chrome-removing `shell--flush` is gated on BOTH the route (`meta.fullBleed`,
  // the scoping guard) AND the shared theater-active state — the same trigger as the
  // player's 100dvh growth. So it appears ONLY on the player route AND only once the
  // user enters theater; the default (non-theater) player view keeps its header +
  // padding exactly like master. PlayerPage mirrors the player's `@theater` toggle
  // into usePlayerUiStore; the test router stubs the player route, so we set the
  // shared state directly to stand in for that mirror.

  it('does NOT add `shell--flush` on the player route while theater is OFF — header + padding render (regression guard)', async () => {
    localStorage.setItem('access_token', 'tok'); // so the mini-player mounts too
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await router.push('/app/player/m1');
    await flushPromises();

    // Theater not entered → the shell keeps its chrome, exactly like master's player view.
    const shell = wrapper.find('.shell');
    expect(shell.exists()).toBe(true);
    expect(shell.classes()).not.toContain('shell--flush');
    expect(wrapper.find('.shell__bar').exists()).toBe(true);
    expect(wrapper.find('.shell__nav').exists()).toBe(true);
  });

  it('adds `shell--flush` on the player route only once theater is ACTIVE', async () => {
    localStorage.setItem('access_token', 'tok');
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await router.push('/app/player/m1');
    await flushPromises();
    // S-shell-046: the shell resolves usePlayerUiStore lazily off the full-bleed
    // route; settle that import so the shared store instance is live before the
    // theater toggle below flips it (same pinia store id → same instance).
    await settleLazy();
    // Not flushed until theater is entered…
    expect(wrapper.find('.shell').classes()).not.toContain('shell--flush');

    // Enter theater (mirrors the player's @theater toggle via the shared store).
    usePlayerUiStore().setTheaterActive(true);
    await nextTick();

    const shell = wrapper.find('.shell');
    expect(shell.classes()).toContain('shell--flush');
    // The chrome elements remain in the DOM (display:none is CSS) — only the class flips.
    expect(wrapper.find('.shell__bar').exists()).toBe(true);
    expect(wrapper.find('.shell__main').exists()).toBe(true);
  });

  it('never adds `shell--flush` off the player route — even with theater active (no leak)', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    // Force theater ON but stay on a normal route: the `meta.fullBleed` route guard
    // must keep the flush impossible anywhere but the player route.
    usePlayerUiStore().setTheaterActive(true);
    await router.push('/app'); // browse — no fullBleed meta
    await flushPromises();

    const shell = wrapper.find('.shell');
    expect(shell.exists()).toBe(true);
    expect(shell.classes()).not.toContain('shell--flush');
    // The default shell renders its bar + nav normally.
    expect(wrapper.find('.shell__bar').exists()).toBe(true);
    expect(wrapper.find('.shell__nav').exists()).toBe(true);
  });

  it('un-flushes on theater exit and keeps a later non-theater visit un-flushed (reset on leave)', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const playerUi = usePlayerUiStore();
    await router.push('/app/player/m1');
    await settleLazy(); // S-shell-046: lazy playerUi store must be live before flush
    playerUi.setTheaterActive(true);
    await flushPromises();
    expect(wrapper.find('.shell').classes()).toContain('shell--flush');

    // Leaving the player route unmounts PlayerPage, which resets the shared state
    // (asserted against the real component in PlayerPage.test.ts). Emulate that reset here.
    await router.push('/app'); // back to browse
    playerUi.reset();
    await flushPromises();
    expect(wrapper.find('.shell').classes()).not.toContain('shell--flush');

    // A later visit to the player route starts NON-theater → no stale flush.
    await router.push('/app/player/m2');
    await settleLazy();
    await flushPromises();
    expect(wrapper.find('.shell').classes()).not.toContain('shell--flush');
  });

  it('keeps the mini-player and command palette mounted under `shell--flush` (theater active)', async () => {
    localStorage.setItem('access_token', 'tok'); // MiniPlayer is gated on isLoggedIn
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await router.push('/app/player/m1');
    await settleLazy(); // S-shell-046: lazy playerUi store + lazy MiniPlayer chunk
    usePlayerUiStore().setTheaterActive(true);
    await flushPromises();

    expect(wrapper.find('.shell').classes()).toContain('shell--flush');
    // MiniPlayer (fixed overlay) survives the flush layout.
    expect(wrapper.findComponent(MiniPlayer).exists()).toBe(true);
    // The command palette still activates + renders while flush.
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    await nextTick();
    expect(document.body.querySelector('.phlix-cmdk')).not.toBeNull();
  });
});

describe('PhlixApp — image-origin preconnect (R6.2c)', () => {
  function originsFor(rel: string): string[] {
    return Array.from(document.head.querySelectorAll<HTMLLinkElement>(`link[rel~="${rel}"]`)).map(
      (l) => new URL(l.href).origin,
    );
  }

  it('preconnects a cross-origin image host from config.imageOrigin', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      imageOrigin: 'https://cdn.example.com',
    });
    expect(originsFor('preconnect')).toContain('https://cdn.example.com');
    expect(originsFor('dns-prefetch')).toContain('https://cdn.example.com');
    // posters are plain no-cors <img> → the preconnect carries no crossorigin
    const pc = Array.from(
      document.head.querySelectorAll<HTMLLinkElement>('link[rel~="preconnect"]'),
    ).find((l) => new URL(l.href).origin === 'https://cdn.example.com')!;
    expect(pc.getAttribute('crossorigin')).toBeNull();
  });

  it('removes the injected hints when the shell unmounts', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      imageOrigin: 'https://cdn.example.com',
    });
    expect(originsFor('preconnect')).toContain('https://cdn.example.com');
    wrapper.unmount();
    wrapper = null;
    expect(originsFor('preconnect')).not.toContain('https://cdn.example.com');
    expect(originsFor('dns-prefetch')).not.toContain('https://cdn.example.com');
  });

  it('adds no preconnect for a same-origin (relative apiBase) config', async () => {
    const before = originsFor('preconnect').length;
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(originsFor('preconnect').length).toBe(before); // nothing cross-origin to warm
  });
});

// S82 AC-1 — the Who's-watching gate lives in the SHELL, not in any page, so it
// appears the moment the post-login list read completes, over whatever route is
// mounted. One-profile accounts must land directly in the app; signed-out and
// hub sessions never hit the profiles endpoint at all (profiles are a phlix-server
// surface; config.features.profiles overrides for consumers that opt in).
describe('PhlixApp — Who’s-watching gate after login (S82)', () => {
  const PROFILES_PATH = '/api/v1/profiles';

  function profileRow(id: string, name: string, isActive: boolean) {
    return { id, user_id: 'u1', name, avatar_url: null, is_active: isActive, is_admin: false };
  }

  function stubProfilesFetch(rows: Array<ReturnType<typeof profileRow>>) {
    const fetchMock = vi.fn((u: unknown) => {
      const url = String(u);
      if (isRoute(url, PROFILES_PATH)) {
        return Promise.resolve(jsonResponse({ profiles: rows }));
      }
      return Promise.resolve(jsonResponse({ items: [] }));
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  }

  it('opens the gate over the mounted route for a multi-profile account', async () => {
    localStorage.setItem('access_token', 'tok');
    stubProfilesFetch([profileRow('p1', 'Alice', true), profileRow('p2', 'Kids', false)]);
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await flushPromises();

    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);
    expect(dialog.text()).toContain("Who’s watching?");
    expect(dialog.find('[data-testid="whos-tile-p1"]').exists()).toBe(true);
    expect(dialog.find('[data-testid="whos-tile-p2"]').exists()).toBe(true);
    // The shell (bar + nav + main) stays mounted underneath — this is an overlay,
    // not a route swap. (Assert the shell frame, not the RouterView slot: the
    // catch-all stub component does not always paint in this harness.)
    expect(wrapper.find('.shell__bar').exists()).toBe(true);
    expect(wrapper.find('.shell__main').exists()).toBe(true);
  });

  it('single-profile accounts go straight into the app — no gate', async () => {
    localStorage.setItem('access_token', 'tok');
    const fetchMock = stubProfilesFetch([profileRow('p1', 'Solo', true)]);
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await flushPromises();

    // The list read DID happen (the gate decision needs the >1 fact)…
    expect(fetchMock.mock.calls.some(([u]) => isRoute(String(u), PROFILES_PATH))).toBe(true);
    // …but with one profile the store never opens the gate, so nothing blocks the app.
    expect(wrapper.findAll('[role="dialog"]')).toHaveLength(0);
    expect(wrapper.find('.shell__main').exists()).toBe(true);
  });

  it('signed-out sessions never read the profiles endpoint', async () => {
    const fetchMock = stubProfilesFetch([profileRow('p1', 'A', true), profileRow('p2', 'B', false)]);
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await flushPromises();
    // Substring on purpose — a NEGATIVE assertion (see the note at the top).
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes(PROFILES_PATH))).toBe(false);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it('the hub does not load profiles by default (account-level surface, no profile scope)', async () => {
    localStorage.setItem('access_token', 'tok');
    const fetchMock = stubProfilesFetch([profileRow('p1', 'A', true), profileRow('p2', 'B', false)]);
    wrapper = await mountApp({ app: 'hub', apiBase: '', routerBase: '/app', home: '/app/servers' });
    await flushPromises();
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes(PROFILES_PATH))).toBe(false);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  // S82 fix r1 (M1) — the screen's loading/error+Retry panes were unreachable for
  // accounts whose PASSIVE boot read failed (gateOpen requires loaded), which made
  // "Switch profile" a dead click precisely on the accounts needing recovery. The
  // `arming` flag now mounts the surface on explicit demand even while !loaded.
  it('arms the recovery surface after a failed boot read — Switch profile shows error + Retry', async () => {
    localStorage.setItem('access_token', 'tok');
    let profilesOnline = false;
    const fetchMock = vi.fn((u: unknown, init?: { method?: string }) => {
      const url = String(u);
      if (isRoute(url, PROFILES_PATH) && (init?.method ?? 'GET') === 'GET') {
        if (profilesOnline) {
          return Promise.resolve(
            jsonResponse({ profiles: [profileRow('p1', 'Alice', true), profileRow('p2', 'Kids', false)] }),
          );
        }
        return Promise.resolve({
          ok: false,
          status: 500,
          headers: { get: () => 'application/json' },
          json: async () => ({ message: 'profiles offline' }),
          text: async () => '{"message":"profiles offline"}',
        } as unknown as Response);
      }
      return Promise.resolve(jsonResponse({ items: [] }));
    });
    vi.stubGlobal('fetch', fetchMock);

    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await flushPromises();

    // A FAILED PASSIVE read must not lock anyone out: no gate, app as-is…
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);

    // …but the user can explicitly ask for the picker.
    await wrapper.get('.usermenu__trigger').trigger('click');
    await wrapper.get('[data-testid="usermenu-switch-profile"]').trigger('click');
    await flushPromises();

    // M1 proof: the surface is mounted even though nothing ever loaded, and it
    // carries the error with a Retry button — before the fix this click was dead.
    const dialog = wrapper.get('[role="dialog"]');
    const errorPane = dialog.get('[data-testid="whos-error"]');
    // Currency (S-ui-shell-32): phlix-ui-shell-002 (2fc3de26) retired the raw
    // server-debug passthrough — the pane now carries the localized failure
    // copy, exactly as the sibling law pins it in WhoIsWatching.test.ts. The
    // recovery law itself is untouched: error + working Retry over a failed boot.
    expect(errorPane.text()).toContain(DEFAULT_MESSAGES.profiles.loadError);
    expect(errorPane.text()).not.toContain('profiles offline');
    expect(errorPane.find('button').text()).toContain('Retry');

    // Retry is not decorative: with the endpoint back, the SAME surface becomes
    // the picker (loaded + >1 profiles + no choice yet → gateOpen holds).
    profilesOnline = true;
    await errorPane.find('button').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="whos-error"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="whos-tile-p1"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="whos-tile-p2"]').exists()).toBe(true);
  });
});

describe('PhlixApp — toast host (review ui__webux C1)', () => {
  it('mounts ToastHost so store toasts reach the DOM on production surfaces', async () => {
    // Every useToastStore() caller in the library (copy proofs, success
    // confirmations, failure reasons, the R13-10 playlist-undo action) writes
    // to a store only <ToastHost> renders. Before C1 the host was mounted in
    // the dev Gallery alone — this asserts the SHELL owns it and the store→DOM
    // wiring actually lands (the host Teleports to <body>, outside the shell,
    // hence document.body queries rather than wrapper.html()).
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    // The region exists even with an empty store — the runtime contract the
    // store API previously lacked.
    expect(document.body.querySelector('.phlix-toasts')).not.toBeNull();
    // And a pushed toast renders through it, tone class and message included.
    useToastStore().success('Invite link created and copied to clipboard.');
    await nextTick();
    const toast = document.body.querySelector('.phlix-toast--success');
    expect(toast).not.toBeNull();
    expect(toast?.querySelector('.phlix-toast__message')?.textContent).toBe(
      'Invite link created and copied to clipboard.',
    );
  });
});

describe('PhlixApp — session-expiry broadcast (CU-107)', () => {
  it('toasts and routes to sign-in carrying the interrupted path back', async () => {
    // The API client's expireSession nulls the token store and dispatches the
    // window 'phlix:auth-expired' event; useAuthStore (M-UI-26) mirrors it by
    // nulling its own state but deliberately owns no UX — its docblock hands
    // UX to "router guards/pages", and until CU-107 nobody picked it up: a
    // mid-session expiry silently degraded the shell to logged-out chrome.
    // The shell now toasts why and forwards to sign-in with the SAME
    // { name: 'login', query: { redirect } } shape authGuard produces, so a
    // completed sign-in can land the member back where they were.
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await router.push('/app/settings');
    await flushPromises();
    window.dispatchEvent(new Event('phlix:auth-expired'));
    await nextTick();
    await flushPromises();

    const toast = document.body.querySelector('.phlix-toast--warning');
    expect(toast).not.toBeNull();
    expect(toast?.querySelector('.phlix-toast__message')?.textContent).toBe(
      'Session expired. Please sign in again.',
    );
    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query.redirect).toBe('/app/settings');
  });

  it('does not re-navigate when the member is already on sign-in', async () => {
    // Login itself can expire (a stale form left open). Redirecting to login
    // again would drop the redirect the user may already be carrying; the
    // guard condition keeps the current route untouched.
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    await router.push('/app/login');
    await flushPromises();
    window.dispatchEvent(new Event('phlix:auth-expired'));
    await nextTick();
    await flushPromises();

    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query.redirect).toBeUndefined();
  });
});

describe('PhlixApp — MenuItem.children renders one nesting level (S-ui-shell-36 / phlix-ui-shell-052)', () => {
  /** The dropdown rides the shipped Menu primitive, whose panel teleports to
   *  <body> — query it through the document, exactly like Menu.test.ts. */
  async function openDropdown(w: VueWrapper): Promise<void> {
    w.find('.phlix-menu').trigger('click');
    await nextTick();
    await flushPromises();
  }
  function dropdownItems(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]'));
  }

  it('renders a `children` item as a dropdown trigger — the parent `to` is unused, the child is never flat-dropped', async () => {
    // Before this step `children` was a typed config field NO renderer consumed:
    // a group like `adminMenu()`'s rendered its label as a dead flat link (when
    // it had a `to`) or simply vanished its children (when it had none — the
    // exact adminMenu shape rendered an "Admin" link that dropped nowhere).
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        {
          id: 'g',
          label: 'Group',
          to: '/app/settings', // deliberately ignored once children render
          children: [{ id: 'c1', label: 'Child one', to: '/app/movies' }],
        },
      ],
    });
    const trigger = wrapper.find('.nav-link--group');
    expect(trigger.exists()).toBe(true);
    expect((trigger.element as HTMLElement).tagName).toBe('BUTTON');
    expect(trigger.attributes('aria-haspopup')).toBe('menu');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(trigger.text()).toContain('Group');
    // the parent renders as the trigger, never as an anchor…
    expect(wrapper.findAll('a.nav-link').map((a) => a.text())).not.toContain('Group');
    // …and the child is not silently flattened onto the bar (the 052 symptom).
    expect(wrapper.text()).not.toContain('Child one');

    await openDropdown(wrapper);
    expect(trigger.attributes('aria-expanded')).toBe('true');
    expect(dropdownItems().map((el) => el.textContent?.trim())).toEqual(['Child one']);
  });

  it('navigates a `to` child on selection and closes the panel', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [{ id: 'g', label: 'Group', children: [{ id: 'c1', label: 'Child one', to: '/app/movies' }] }],
    });
    await openDropdown(wrapper);
    dropdownItems()[0]?.click();
    await nextTick();
    await flushPromises();

    expect(router.currentRoute.value.fullPath).toBe('/app/movies');
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(wrapper.find('.nav-link--group').attributes('aria-expanded')).toBe('false');
  });

  it('gates children through the same fail-closed rules; a group whose children are all gated out renders nothing', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        {
          id: 'g',
          label: 'Group',
          children: [{ id: 'c', label: 'Admin child', to: '/app/movies', requiresAdmin: true }],
        },
      ],
    });
    // Non-admin: the only child is gated out — the declared group renders NEITHER
    // a trigger nor a dead flat fallback.
    expect(wrapper.find('.nav-link--group').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Group');

    useAuthStore().user = { id: 'u1', is_admin: true };
    await nextTick();
    expect(wrapper.find('.nav-link--group').exists()).toBe(true);
    await openDropdown(wrapper);
    expect(dropdownItems().map((el) => el.textContent?.trim())).toEqual(['Admin child']);
  });

  it('renders one level only — a child’s own `children` never appear', async () => {
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        {
          id: 'g',
          label: 'Group',
          children: [
            {
              id: 'c',
              label: 'Child',
              to: '/app/movies',
              children: [{ id: 'gc', label: 'Grandchild', to: '/app/settings' }],
            },
          ],
        },
      ],
    });
    await openDropdown(wrapper);
    expect(dropdownItems().map((el) => el.textContent?.trim())).toEqual(['Child']);
    // the panel is teleported to <body> — check the whole document, not just the shell
    expect(document.body.textContent).not.toContain('Grandchild');
  });

  it('keeps unsafe/target-less children inert and honors the safe-href noopener law for href children', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        {
          id: 'g',
          label: 'Group',
          children: [
            { id: 'bad', label: 'Unsafe', href: 'javascript:alert(1)' },
            { id: 'noway', label: 'No target' },
            { id: 'ok', label: 'Docs', href: 'https://example.com', target: '_blank' },
          ],
        },
      ],
    });
    // Pin the baseline explicitly (the beforeEach push is not awaited through
    // isReady) so "the disabled click navigates nowhere" is a real assertion.
    await router.push('/app');
    await flushPromises();
    await openDropdown(wrapper);
    const items = dropdownItems();
    expect(items.map((el) => el.textContent?.trim())).toEqual(['Unsafe', 'No target', 'Docs']);
    expect(items[0]?.classList.contains('is-disabled')).toBe(true);
    expect(items[0]?.getAttribute('aria-disabled')).toBe('true');
    expect(items[1]?.classList.contains('is-disabled')).toBe(true);
    expect(items[2]?.classList.contains('is-disabled')).toBe(false);

    // A disabled entry is inert even when clicked programmatically: Menu's
    // selectItem guard must hold, and the panel stays open.
    items[0]?.click();
    await nextTick();
    expect(router.currentRoute.value.fullPath).toBe('/app');
    expect(openSpy).not.toHaveBeenCalled();
    expect(document.querySelector('[role="menu"]')).not.toBeNull();

    items[2]?.click();
    await nextTick();
    await flushPromises();
    expect(openSpy).toHaveBeenCalledWith('https://example.com', '_blank', 'noopener,noreferrer');
    expect(document.querySelector('[role="menu"]')).toBeNull();
    openSpy.mockRestore();
  });
});

// S-ui-pages-24 (phlix-ui-pages-011) — the shell's optional spatial host. A
// config that carries `spatialNav` must mount the engine in PhlixApp itself
// (that is the only wiring the TV/remote story has). The "absent host" case
// asserts BEHAVIORAL inertness (arrows move nothing, consume nothing) — a full
// `keydown`-absence spy is not sound here because the ⌘K hotkey listener also
// attaches.
//
// phlix-ui__shell::S-shell-045 (finding ui-shell-056) updated the rationale:
// since the boot-latch retired, an ABSENT host still mounts the engine, gated on
// the live `prefs.tv` pref (false by default), so it stays inert on web. The
// third case below pins the NEW behavior — an absent host whose TV pref flips
// ON at runtime becomes a live engine without a reload.
describe('PhlixApp spatial host (config.spatialNav)', () => {
  it('present host: the engine listens — an arrow with an empty registry reaches onEdge', async () => {
    const onEdge = vi.fn();
    const w = await mountApp({ spatialNav: { onEdge } });
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    expect(onEdge).toHaveBeenCalledWith('right');
    w.unmount();
  });

  it('absent host: no spatial engine — arrow keydowns produce no edge/no-op observable', async () => {
    const w = await mountApp({});
    const before = document.activeElement;
    const e = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    document.dispatchEvent(e);
    expect(document.activeElement).toBe(before);
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });

  // S-shell-045: the retired boot-latch, proven on the shell seam. An absent
  // host boots inert (TV pref false), then flipping `prefs.tv` arms the SAME
  // mounted engine — a D-pad arrow moves focus with no reload. The stamp seam is
  // flipped explicitly (as the S-shell-004 chrome tests do) to simulate what
  // createPhlixApp's runtime watcher drives on a real boot; this isolates the
  // PhlixApp.vue `enabled: () => prefs.tv` gate.
  it('absent host + runtime prefs.tv flip: the mounted engine arms without a reload', async () => {
    setSpatialStampsEnabled(true);
    const stubRect = (el: Element | null | undefined, x: number, y: number): void => {
      if (!(el instanceof HTMLElement)) return;
      el.getBoundingClientRect = () =>
        ({ left: x, top: y, right: x + 50, bottom: y + 50, width: 50, height: 50, x, y, toJSON() {} }) as DOMRect;
    };
    const host = document.createElement('div');
    document.body.appendChild(host);
    const w = await mountApp(
      { app: 'server', apiBase: '', routerBase: '/app', menu: [{ id: 'movies', label: 'Movies', to: '/app/movies' }] },
      {},
      host,
    );
    await flushPromises();

    const brand = w.find('.brand').element;
    const movies = w.findAll('a.nav-link')[0]!.element;
    stubRect(brand, 0, 0);
    stubRect(movies, 100, 0);

    // TV pref FALSE: the absent host's engine is mounted but gated inert — the
    // arrow moves nothing and consumes nothing (byte-identical web default).
    (brand as HTMLElement).focus();
    const inert = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    brand.dispatchEvent(inert);
    expect(inert.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(brand);

    // Flip the live pref — the per-event gate re-reads it, no reload.
    usePreferencesStore().tv = true;
    await nextTick();
    (brand as HTMLElement).focus();
    const armed = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    brand.dispatchEvent(armed);
    expect(armed.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(movies);

    w.unmount();
    host.remove();
    setSpatialStampsEnabled(false);
    focusableRegistry.clear();
  });
});

// phlix-ui__once::S-once-042 (finding ui-once-067) — the shell wiring of the
// custody-starve banner. The condition and its store mirror are proved in
// `CustodyStarveBanner.test.ts`; what lives here is the SHELL claim the finding
// makes: a cookie-class user who never opens the watch-group controls — on any
// in-shell page — sees the fact, because the announcer was console.error-only
// and a TV shell has no devtools to read it in. The second case holds the
// theater law: the flush shell gives the player the WHOLE viewport, so the
// banner steps out of it there.
describe('PhlixApp custody-starve banner (S-once-042 / ui-once-067)', () => {
  it('surfaces the starve on an ordinary route, above the routed page', async () => {
    const w = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(w.find('.custody-starve').exists()).toBe(false);

    const store = useSyncPlayStore();
    store.hubRelayCustodyStarved = true; // the relay half alone is enough
    await flushPromises();

    const main = w.get('.shell__main').element as HTMLElement;
    const banner = main.firstElementChild;
    expect(banner?.classList.contains('custody-starve')).toBe(true);
    // In-flow, at the TOP of `<main>` (the call site precedes `<RouterView/>`;
    // the routed page itself is not asserted — the catch-all stub component
    // does not always paint in this harness, per the note at the profiles-gate
    // tests). The user meets it on whatever in-shell page they are on.
    expect(w.get('.custody-starve').text()).toContain(
      'unavailable under cookie sign-in.',
    );
    w.unmount();
  });

  it('stays out of the theater shell (flush layout owns the whole viewport)', async () => {
    await router.push({ name: 'player', params: { id: '7' } });
    const w = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const playerUi = usePlayerUiStore();
    playerUi.setTheaterActive(true);
    await flushPromises();
    expect(w.find('.shell--flush').exists()).toBe(true); // the flush arm is live

    const store = useSyncPlayStore();
    store.syncPlayCustodyStarved = true;
    await flushPromises();
    expect(w.find('.custody-starve').exists()).toBe(false);

    // Leaving theater brings it back — the condition, not the route, decides.
    playerUi.setTheaterActive(false);
    await flushPromises();
    expect(w.find('.custody-starve').exists()).toBe(true);
    w.unmount();
  });
});

// phlix-ui__shell::S-shell-004 (findings ui-shell-004 + ui-shell-057) — the
// shell chrome must be a candidate pool the TV D-pad engine can see, and the
// palette must not keep a hidden tree mounted after the first open.
//
// ui-shell-004: `liveCandidates()` draws exclusively from `focusableRegistry`,
// so every chrome control named in the finding (brand link, Menu group
// trigger, nav components, fallback links, search button) now carries
// `v-focusable`. The stamps ride the S-ui-pages-24 seam: with the flag OFF
// (every web-hosted SPA) the directive touches nothing and the registry stays
// empty; tests flip it explicitly, exactly like createPhlixApp would.
describe('PhlixApp — shell chrome spatial registration (S-shell-004 / ui-shell-004)', () => {
  afterEach(() => {
    // Truthful module state for the next file-local test: drain the registry
    // and return stamps to the inert boot default (the S-ui-pages-24 duty).
    __resetForTesting();
  });

  function stubRect(el: Element | null | undefined, x: number, y: number, w = 50, h = 50): void {
    if (!(el instanceof HTMLElement)) return;
    el.getBoundingClientRect = () =>
      ({ left: x, top: y, right: x + w, bottom: y + h, width: w, height: h, x, y, toJSON() {} }) as DOMRect;
  }

  it('flag OFF (web default): chrome carries no stamp and the registry stays empty', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    expect(focusableRegistry.size).toBe(0);
    expect(wrapper.get('.brand').attributes('tabindex')).toBeUndefined();
    expect(wrapper.get('.brand').attributes('data-focusable')).toBeUndefined();
    expect(wrapper.find('.nav-link').attributes('data-focusable')).toBeUndefined();
  });

  it('flag ON: brand, group trigger, flat nav, library sub-links, fallback links and the search button all register', async () => {
    localStorage.setItem('access_token', 'tok'); // libraryLinks expand on login
    const fetchMock = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isRoute(u, LIBRARIES_PATH)) {
        return Promise.resolve(jsonResponse({ libraries: [{ id: 'mv', name: 'Movies', type: 'movie', display_order: 0 }] }));
      }
      return Promise.resolve(jsonResponse({}));
    });
    vi.stubGlobal('fetch', fetchMock);
    setSpatialStampsEnabled(true);
    wrapper = await mountApp({
      app: 'server',
      apiBase: '',
      routerBase: '/app',
      menu: [
        { id: 'browse', label: 'Browse', to: '/app', libraryLinks: true },
        { id: 'g', label: 'Group', children: [{ id: 'c1', label: 'Child one', to: '/app/movies' }] },
      ],
    });
    await flushPromises();

    const registered = (sel: string) => {
      const el = wrapper!.find(sel).element;
      return focusableRegistry.has(el as HTMLElement);
    };
    expect(registered('.brand')).toBe(true); // brand RouterLink
    expect(registered('.nav-link--group')).toBe(true); // Menu trigger button
    expect(registered('a.nav-link')).toBe(true); // flat nav component
    expect(registered('a.nav-link--sub')).toBe(true); // libraryLinks expansion
    expect(registered('.phlix-iconbtn')).toBe(true); // search IconButton (actions cluster)
    // The stamp is additive: tabindex 0 (never the old -1 trap-orphan) + marker.
    const brand = wrapper.get('.brand').element as HTMLElement;
    expect(brand.getAttribute('tabindex')).toBe('0');
    expect(brand.getAttribute('data-focusable')).toBe('');
  });

  it('flag ON: the fallback nav links register too', async () => {
    setSpatialStampsEnabled(true);
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const links = wrapper.findAll('.nav-link');
    expect(links).toHaveLength(7); // Browse…Settings fallback set
    for (const link of links) {
      expect(focusableRegistry.has(link.element as HTMLElement)).toBe(true);
    }
  });

  it('arrow-on-chrome no-scroll regression: the engine moves focus and preventDefaults (liveCandidates sees the chrome)', async () => {
    setSpatialStampsEnabled(true);
    const host = document.createElement('div');
    document.body.appendChild(host);
    const w = await mountApp(
      { app: 'server', apiBase: '', routerBase: '/app', spatialNav: {}, menu: [
        { id: 'movies', label: 'Movies', to: '/app/movies' },
      ] },
      {},
      host,
    );
    await flushPromises();

    // Give the chrome geometry jsdom cannot compute: brand | Movies | search,
    // one row left-to-right. (Zero-size candidates are skipped by design.)
    const brand = w.find('.brand').element;
    const movies = w.findAll('a.nav-link')[0]!.element;
    const search = w.find('.phlix-iconbtn').element;
    stubRect(brand, 0, 0);
    stubRect(movies, 100, 0);
    stubRect(search, 200, 0);

    (brand as HTMLElement).focus();
    const e = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    brand.dispatchEvent(e); // realistic path: from the focused control, bubbling to the document engine

    // A HIT: focus moved off the brand into the chrome row, and the engine
    // preventDefaulted — the old invisible-chrome bug fell through to page
    // scroll instead (ui-shell-004's exact symptom).
    expect(e.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(movies);
    expect(document.activeElement).not.toBe(brand);

    w.unmount();
    host.remove();
  });
});

// ui-shell-057 (same step): the palette's mount used to key off a one-way
// `paletteActivated` latch, so the hidden tree (instance + watchers + Teleport)
// persisted forever after the first open. It now keys off `commands.open`:
// closing UNMOUNTS, reopening re-mounts, and the command registration +
// recents survive in the store — the palette's own onMounted/onBeforeUnmount
// pair rebuilds the registration each cycle.
describe('PhlixApp — command palette mount scoped to the open state (S-shell-004 / ui-shell-057)', () => {
  it('closing the palette unmounts the tree; reopening re-mounts it', async () => {
    wrapper = await mountApp({ app: 'server', apiBase: '', routerBase: '/app' });
    const store = useCommandStore();

    store.openPalette();
    await nextTick();
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    await nextTick();
    expect(document.body.querySelector('.phlix-cmdk')).not.toBeNull();

    store.closePalette();
    await nextTick();
    await flushPromises();
    // The latch era left the (null-rendering) component mounted here; now the
    // tree is gone entirely — proved by the palette's own teardown: its
    // onBeforeUnmount disposes the built-in command registration.
    expect(document.body.querySelector('.phlix-cmdk')).toBeNull();
    expect(store.all.some((c) => c.id === 'nav.browse')).toBe(false);

    // Re-arm: the lazy chunk is cached, so a second open lands without the
    // import settle dance, and the registration rebuilds on remount.
    store.openPalette();
    await flushPromises();
    await nextTick();
    expect(document.body.querySelector('.phlix-cmdk')).not.toBeNull();
    expect(store.all.some((c) => c.id === 'nav.browse')).toBe(true);
  });
});
