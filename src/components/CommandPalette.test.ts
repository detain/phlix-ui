/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import { setActivePinia, createPinia, type Pinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import CommandPalette from './CommandPalette.vue';
import { useCommandStore, type Command } from '../stores/useCommandStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';

function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'browse', component: { template: '<div />' } },
      { path: '/settings', name: 'settings', component: { template: '<div />' } },
      // phlix-ui__once::S-once-003 promoted `search` to a shell built-in; the
      // palette's "Search library" item now targets it (S-once-004).
      { path: '/search', name: 'search', component: { template: '<div />' } },
    ],
  });
}

let pinia: Pinia;
let router: Router;
let wrapper: VueWrapper | null = null;

async function mountPalette(commands: Command[] = []) {
  const w = mount(CommandPalette, {
    global: {
      plugins: [pinia, router],
      provide: { phlixCommands: commands },
    },
  });
  await router.isReady();
  await flushPromises();
  return w;
}

function panel() {
  return document.body.querySelector('.phlix-cmdk');
}
function options() {
  return Array.from(document.body.querySelectorAll<HTMLElement>('.phlix-cmdk__option'));
}
function input() {
  return document.body.querySelector<HTMLInputElement>('.phlix-cmdk__input')!;
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  pinia = createPinia();
  setActivePinia(pinia);
  router = makeRouter();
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

describe('CommandPalette — open/close', () => {
  it('is hidden until opened', async () => {
    wrapper = await mountPalette();
    expect(panel()).toBeNull();
  });

  // The global ⌘K / Ctrl-K hotkey moved to the `useCommandPaletteHotkey` composable
  // (R6.1b) so the shell can lazy-load this UI on first open; that hotkey + its
  // modifier guard are covered by useCommandPaletteHotkey.test.ts. Here we just verify
  // the panel renders whenever the store is opened (by any means).
  it('renders the panel when the store opens it', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    expect(panel()).toBeNull();
    store.openPalette();
    await nextTick();
    expect(panel()).not.toBeNull();
  });

  it('closes on Escape', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    expect(panel()).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();
    expect(panel()).toBeNull();
  });

  it('closes on a backdrop pointerdown', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    const backdrop = document.body.querySelector<HTMLElement>('.phlix-cmdk')!;
    backdrop.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    await nextTick();
    expect(panel()).toBeNull();
  });
});

describe('CommandPalette — built-in commands', () => {
  it('registers the built-in commands on mount', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    const ids = store.all.map((c) => c.id);
    expect(ids).toContain('nav.browse');
    expect(ids).toContain('theme.daylight');
    expect(ids).toContain('pref.reset');
  });

  it('runs a theme command and flips the preference', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    const prefs = usePreferencesStore();
    expect(prefs.theme).toBe('nocturne');
    store.openPalette();
    store.setQuery('daylight');
    await nextTick();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushPromises();
    expect(prefs.theme).toBe('daylight');
    expect(panel()).toBeNull(); // running closes the palette
  });

  it('runs a navigation command via mouse click', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    await router.push('/settings');
    store.openPalette();
    store.setQuery('browse');
    await nextTick();
    options()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('browse');
  });

  it('each preference/theme built-in performs its side effect', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    const prefs = usePreferencesStore();

    await store.runId('theme.midnight');
    expect(prefs.theme).toBe('midnight');
    await store.runId('theme.nocturne');
    expect(prefs.theme).toBe('nocturne');

    expect(prefs.density).toBe('comfortable');
    await store.runId('pref.density');
    expect(prefs.density).toBe('compact');

    await store.runId('pref.motion');
    expect(prefs.reducedMotion).toBe('off');

    const atmoBefore = prefs.atmosphere;
    await store.runId('pref.atmosphere');
    expect(prefs.atmosphere).toBe(!atmoBefore);

    prefs.theme = 'daylight';
    await store.runId('pref.reset');
    expect(prefs.theme).toBe('nocturne'); // reset restores defaults
  });

  it('the Settings nav command pushes the settings route', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    await store.runId('nav.settings');
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('settings');
  });

  it.each([
    ['nav.settings.security', 'security'],
    ['nav.settings.sessions', 'sessions'],
  ])('%s pushes the settings route with query.tab=%s (UI-S9)', async (id, tab) => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    await store.runId(id);
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('settings');
    expect(router.currentRoute.value.query.tab).toBe(tab);
  });

  it('the Playlists nav command pushes the playlists route (UI-S25)', async () => {
    router.addRoute({ name: 'playlists', path: '/playlists', component: { template: '<div />' } });
    wrapper = await mountPalette();
    const store = useCommandStore();
    expect(store.all.map((c) => c.id)).toContain('nav.playlists');
    await store.runId('nav.playlists');
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('playlists');
  });

  it('unregisters its commands on unmount', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    expect(store.all.length).toBeGreaterThan(0);
    wrapper.unmount();
    wrapper = null;
    expect(store.all).toHaveLength(0);
  });
});

describe('CommandPalette — injected commands', () => {
  it('surfaces and runs an app-injected command', async () => {
    const run = vi.fn();
    wrapper = await mountPalette([
      { id: 'app.custom', title: 'Frobnicate the widget', group: 'App', run },
    ]);
    const store = useCommandStore();
    expect(store.all.some((c) => c.id === 'app.custom')).toBe(true);
    store.openPalette();
    store.setQuery('frob');
    await nextTick();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushPromises();
    expect(run).toHaveBeenCalledOnce();
  });
});

describe('CommandPalette — keyboard navigation', () => {
  it('Arrow keys move the active option; Enter runs it', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    const before = document.body.querySelector('.phlix-cmdk__option.is-active');
    const firstActiveId = before?.id;
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await nextTick();
    const after = document.body.querySelector('.phlix-cmdk__option.is-active');
    expect(after?.id).not.toBe(firstActiveId);
    expect(input().getAttribute('aria-activedescendant')).toBe(after?.id);
  });

  it('ArrowUp from the top wraps to the last option', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    const total = options().length;
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    await nextTick();
    const active = document.body.querySelector('.phlix-cmdk__option.is-active');
    expect(active?.id).toBe(`${input().getAttribute('aria-controls')}-opt-${total - 1}`);
  });

  it('Home and End jump to the first and last options', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await nextTick();
    const last = options().length - 1;
    const controls = input().getAttribute('aria-controls');
    expect(input().getAttribute('aria-activedescendant')).toBe(`${controls}-opt-${last}`);
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    await nextTick();
    expect(input().getAttribute('aria-activedescendant')).toBe(`${controls}-opt-0`);
  });

  it('typing updates the store query', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    const el = input();
    el.value = 'sett';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(store.query).toBe('sett');
  });
});

/**
 * phlix-ui__design::S-design-032 (ui-design-044) — the pointer arm moved the
 * highlight but never scrolled its row into view, so hovering a row below the
 * fold of an already-scrolled list highlighted something the user could not
 * see. move()/Home/End had always carried their row into view; this pins the
 * pointer to the same law. jsdom ships NO `scrollIntoView` (spatial-nav.test.ts:214
 * pins that), so the spy is installed per-test and restored in a `finally` — it
 * must NOT go in src/test/setup.ts, which is global.
 */
describe('CommandPalette — pointermove scrolls the highlighted option into view (S-design-032)', () => {
  function spyScrollIntoView() {
    const proto = Element.prototype as unknown as Record<string, unknown>;
    const prev = proto.scrollIntoView;
    const spy = vi.fn();
    proto.scrollIntoView = spy;
    return {
      spy,
      restore: () => {
        if (prev === undefined) delete proto.scrollIntoView;
        else proto.scrollIntoView = prev;
      },
    };
  }

  it('hovering an option calls scrollIntoView({block:"nearest"}) on that row', async () => {
    const { spy, restore } = spyScrollIntoView();
    try {
      wrapper = await mountPalette();
      const store = useCommandStore();
      store.openPalette();
      await nextTick();
      spy.mockClear();
      const controls = input().getAttribute('aria-controls');
      options()[3].dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await nextTick();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ block: 'nearest' });
      // The scrolled row IS the highlighted row, not merely "some element".
      expect(spy.mock.instances[0]).toBe(options()[3]);
      expect(options()[3].classList.contains('is-active')).toBe(true);
      expect(input().getAttribute('aria-activedescendant')).toBe(`${controls}-opt-3`);
    } finally {
      restore();
    }
  });
});

describe('CommandPalette — search + sections + empty state', () => {
  it('shows a synthetic "Search library" item while typing', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    store.setQuery('inception');
    await nextTick();
    expect(options()[0].textContent).toContain('Search library');
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushPromises();
    // phlix-ui__once::S-once-004 (ui-once-003): the push must land on the
    // Search page with `q` — SearchPage reads route.query.q (:224), while
    // BrowsePage reads no query param at all, so the old
    // `{name:'browse', query:{search}}` was a silent dead end.
    expect(router.currentRoute.value.name).toBe('search');
    expect(router.currentRoute.value.query.q).toBe('inception');
  });

  it('renders a Recent section header when a command was run before', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.pushRecent('pref.reset');
    store.openPalette();
    await nextTick();
    const headers = Array.from(document.body.querySelectorAll('.phlix-cmdk__group')).map((h) => h.textContent?.trim());
    expect(headers).toContain('Recent');
  });

  it('renders grouped section headers (Navigation, Theme, …)', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    const headers = Array.from(document.body.querySelectorAll('.phlix-cmdk__group')).map((h) => h.textContent?.trim());
    expect(headers).toContain('Navigation');
    expect(headers).toContain('Theme');
  });

  it('shows the empty state when there are no options', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.unregister(store.all.map((c) => c.id));
    store.openPalette();
    await nextTick();
    expect(document.body.querySelector('.phlix-cmdk__empty')).not.toBeNull();
  });
});

/**
 * phlix-ui__once::S-once-004 (ui-once-003) — the "Search library" fallback must
 * route to the Search page with `?q=`, guarded by `router.hasRoute('search')`
 * the way every other optional-route consumer arms (NotFoundPage.vue:26,
 * ThemeToggle.vue:51). On a host whose route table answers nothing for
 * `search`, running the item must be a no-op navigation-wise — it must NOT
 * regress to the dead `{name:'browse', query:{search}}` push and must not
 * throw on the unresolved named route.
 */
describe('CommandPalette — search routing (S-once-004)', () => {
  it('on a host WITHOUT a search route the item closes the palette and pushes nowhere', async () => {
    router.removeRoute('search');
    await router.push({ name: 'settings' });
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    store.setQuery('dune');
    await nextTick();
    expect(options()[0].textContent).toContain('Search library');
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushPromises();
    // No throw, no browse fallback: the route we were on survives untouched.
    expect(router.currentRoute.value.name).toBe('settings');
    expect(router.currentRoute.value.query.search).toBeUndefined();
    expect(panel()).toBeNull(); // closePalette still runs — the affordance closes honestly
  });

  const paletteSource = Object.values(
    import.meta.glob('./CommandPalette.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0];

  it('no push to browse with a search query remains in the component', () => {
    expect(paletteSource).not.toMatch(/name:\s*'browse',\s*query:\s*\{\s*search/);
  });

  it('the push is guarded by hasRoute and carries the query as q', () => {
    expect(paletteSource).toMatch(/hasRoute\(\s*'search'\s*\)/);
    expect(paletteSource).toMatch(/name:\s*'search',\s*query:\s*\{\s*q\s*\}/);
  });

  it('the :22 docblock describes the Search-page routing, not Browse', () => {
    expect(paletteSource).not.toMatch(/routes to Browse/);
    expect(paletteSource).toMatch(/Search page/);
  });
});

// phlix-ui-design-056: blanket `text-transform: uppercase` on palette command
// labels is locale-order-agnostic only by luck of the current catalog (it
// destroys e.g. German ß→SS word shapes once DE/CJK bundles expand). The label
// rule must drop uppercase while keeping its weight/tracking emphasis.
describe('group label typography (phlix-ui-design-056)', () => {
  // `import.meta.glob(..., {query:'?raw'})` is the repo-proven way to read SFC
  // source as text under vitest (see src/test/phantom-tokens.test.ts); a direct
  // `new URL(..., import.meta.url)` read fails here because this module's
  // import.meta.url is not file-scheme under the jsdom transform.
  const paletteSource = Object.values(
    import.meta.glob('./CommandPalette.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0];
  const groupRule = paletteSource.match(/\.phlix-cmdk__group\s*\{[^}]*\}/s);

  it('has no blanket uppercase on the group label rule', () => {
    expect(groupRule, 'expected a .phlix-cmdk__group style rule in CommandPalette.vue').toBeTruthy();
    expect(groupRule![0]).not.toMatch(/text-transform:\s*uppercase/);
  });

  it('keeps typographic emphasis (weight + tracking) on the group label rule', () => {
    expect(groupRule, 'expected a .phlix-cmdk__group style rule in CommandPalette.vue').toBeTruthy();
    expect(groupRule![0]).toMatch(/font-weight:/);
    expect(groupRule![0]).toMatch(/letter-spacing:/);
  });
});

// phlix-ui-design-041: the dialog panel must be programmatically focusable
// (tabindex="-1"). The focus trap parks focus on `container` whenever the
// overlay has no focusable child (search input absent/hidden — error path,
// useFocusTrap Tab fallback and activate fallback `(items[0] ?? container)`).
// On a div without tabindex, focus() is a no-op and focus escapes to body,
// outside the modal overlay.
describe('panel container focusability (phlix-ui-design-041)', () => {
  const paletteSource = Object.values(
    import.meta.glob('./CommandPalette.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0];

  it('Tab with no focusable child parks container.focus() ON the panel', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    await flushPromises();
    // Error path: the search input is hidden — it is no longer a focus target
    // and the trap sees zero focusables inside the panel.
    const el = input();
    el.blur();
    el.setAttribute('hidden', '');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    const panelContainer = document.body.querySelector<HTMLElement>('.phlix-cmdk__panel')!;
    expect(document.activeElement).toBe(panelContainer);
  });

  it('client-only SFC carries no dead `typeof document` SSR guard', () => {
    // The palette Teleports to body and never runs under SSR; the guard in
    // scrollHighlightIntoView() was dead weight (design-041 removal pinned here).
    expect(paletteSource).not.toMatch(/typeof document === 'undefined'/);
  });
});

// phlix-ui-design-043: the input keydown switch swallowed Home/End with a blind
// preventDefault even though the caret lives in that same search input, so the
// caret could never reach the line start/end. The arms keep owning the list
// highlight (pinned by 'Home and End jump to the first and last options'
// above) but must let the browser's native caret action through. Separate
// defect, same Low fix: the combobox input was named only by its placeholder —
// a styling accident is not an accessible name; it must carry a real aria-label.
describe('search input caret passthrough + accessible name (phlix-ui-design-043)', () => {
  it('Home/End dispatched on the focused search input are NOT prevented (caret passthrough)', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    store.openPalette();
    await nextTick();
    const el = input();
    el.focus();
    for (const key of ['Home', 'End'] as const) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      el.dispatchEvent(event);
      expect(event.defaultPrevented, `${key} must stay un-prevented while the search input owns the event`).toBe(false);
    }
  });

  it('the combobox input carries an aria-label accessible name (not placeholder-only)', async () => {
    wrapper = await mountPalette();
    useCommandStore().openPalette();
    await nextTick();
    const el = input();
    expect(el.getAttribute('aria-label')).toBe('Command palette');
    expect(el.getAttribute('aria-label')).not.toBe(el.getAttribute('placeholder'));
  });
});

// phlix-ui-design-038: the command-recents profile persisted in localStorage
// ('phlix.cmd.recents') survived logout — on a shared-device webview the next
// user's palette saw the previous account's command history. The palette now
// subscribes to the auth store's reactive `isLoggedIn` (sync flush) and clears
// recents through the command store's own public `clearRecents()` action, so
// the emptied state persists via the store's regular watch. These pins run the
// genuine paths only: the real `setTokens`/`logout` store actions (the auth
// store flips its refs synchronously inside logout before awaiting the client
// leg) and the real `phlix:auth-expired` window event the client dispatches —
// never the palette's internal helper as a substitute. The window.location
// neutralizer mirrors useAuthStore.cookie.test.ts S1 (the store owns the hard
// navigation after the client leg resolves).
describe('recents cleared on logout (phlix-ui-design-038)', () => {
  it('a genuine auth.logout() empties the persisted phlix.cmd.recents entry', async () => {
    const locationObj = { href: '' };
    const locationSpy = vi
      .spyOn(window, 'location', 'get')
      .mockReturnValue(locationObj as Location);
    try {
      wrapper = await mountPalette();
      const store = useCommandStore();
      const auth = useAuthStore();
      auth.setTokens('AT-ud30b', 'RT-ud30b');
      await store.runId('nav.browse');
      await nextTick();
      const seeded = localStorage.getItem('phlix.cmd.recents');
      expect(seeded, 'seed: recents must persist while logged in').not.toBeNull();
      expect(JSON.parse(seeded!)).toContain('nav.browse');
      await auth.logout();
      await nextTick();
      const after = localStorage.getItem('phlix.cmd.recents');
      expect(after === null || JSON.parse(after).length === 0).toBe(true);
    } finally {
      locationSpy.mockRestore();
    }
  });

  it('the auth-expired teardown empties recents too (same subscription leg)', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    const auth = useAuthStore();
    auth.setTokens('AT-ud30b', 'RT-ud30b');
    await store.runId('nav.settings');
    await nextTick();
    expect(JSON.parse(localStorage.getItem('phlix.cmd.recents')!)).toContain('nav.settings');
    window.dispatchEvent(new Event('phlix:auth-expired'));
    await nextTick();
    const after = localStorage.getItem('phlix.cmd.recents');
    expect(after === null || JSON.parse(after).length === 0).toBe(true);
  });
});

// phlix-ui-design-003: commands rode an untyped string injection key (a typo
// compiled silently) and a rejected command promise was swallowed whole — the
// palette closed and nothing told the user the command failed. The store now
// exports a typed InjectionKey<Command[]>, createPhlixApp provides under it,
// the palette injects it first (legacy string key stays as a fallback for the
// dev harnesses' string provide), and runId catches + records failures the
// palette mirrors into a visible error toast.
describe('phlix-ui-design-003 — typed key, absent key, and visible failures', () => {
  it('registers commands provided under the typed InjectionKey (app-injection path)', async () => {
    const { PHLIX_COMMANDS_INJECTION_KEY } = await import('../stores/useCommandStore');
    expect(PHLIX_COMMANDS_INJECTION_KEY, 'typed key must exist before this pin means anything').toBeDefined();
    const w = mount(CommandPalette, {
      global: {
        plugins: [pinia, router],
        provide: {
          [PHLIX_COMMANDS_INJECTION_KEY as unknown as string]: [
            { id: 'app.typed', title: 'Typed frobnicate', group: 'App', run: vi.fn() },
          ] as Command[],
        },
      },
    });
    wrapper = w;
    await router.isReady();
    await flushPromises();
    const store = useCommandStore();
    expect(store.all.some((c) => c.id === 'app.typed')).toBe(true);
  });

  it('still honors the legacy string provide (dev-harness fallback leg)', async () => {
    wrapper = await mountPalette([
      { id: 'app.legacy', title: 'Legacy frobnicate', group: 'App', run: vi.fn() },
    ]);
    const store = useCommandStore();
    expect(store.all.some((c) => c.id === 'app.legacy')).toBe(true);
  });

  it('mounts with NO injected commands: built-ins only, panel opens, no crash', async () => {
    const w = mount(CommandPalette, { global: { plugins: [pinia, router] } });
    wrapper = w;
    await router.isReady();
    await flushPromises();
    const store = useCommandStore();
    expect(store.all.some((c) => c.id === 'nav.browse')).toBe(true);
    store.openPalette();
    await nextTick();
    expect(panel()).not.toBeNull();
  });

  it('a rejected command surfaces a visible error toast — the palette does not swallow', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    const toasts = useToastStore();
    store.register({
      id: 'app.boom',
      title: 'Frobnicate the widget',
      group: 'App',
      run: () => Promise.reject(new Error('frobnicate exploded')),
    });
    store.openPalette();
    store.setQuery('frob');
    await nextTick();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushPromises();
    const failures = toasts.toasts.filter((toast) => toast.tone === 'error');
    expect(failures).toHaveLength(1);
    expect(failures[0]!.title).toBe('Frobnicate the widget');
    expect(failures[0]!.message).toContain('frobnicate exploded');
    expect(store.open).toBe(false); // close behavior preserved
    expect(store.recentIds[0]).toBe('app.boom'); // recent preserved
  });

  it('a successful command run closes the palette, records recent, and toasts nothing', async () => {
    wrapper = await mountPalette();
    const store = useCommandStore();
    const toasts = useToastStore();
    store.register({ id: 'app.fine', title: 'Frobnicate calmly', group: 'App', run: vi.fn() });
    store.openPalette();
    store.setQuery('calmly');
    await nextTick();
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await flushPromises();
    expect(store.open).toBe(false);
    expect(store.recentIds[0]).toBe('app.fine');
    expect(toasts.toasts).toHaveLength(0);
    expect(store.lastError).toBeNull();
  });
});

/**
 * phlix-ui-design-058 / S-ui-design-42 — the palette scrim was the drift
 * OUTLIER: rgba(0,0,0,0.55) + blur(6px) where Modal and Sheet agreed on
 * rgba(0,0,0,0.6) + blur(4px). Under Nocturne the unification is a deliberate,
 * disclosed move onto the token pair's values (0.60/4px — the estate de-facto
 * scrim per the mint's own docblock); under daylight/midnight the scrim now
 * tracks the theme instead of crushing it. The cross-component census lives in
 * ui/Modal.test.ts; this is the palette-local guard, because a law pinned only
 * in another file regrows the moment someone touches this one without it.
 */
describe('CommandPalette — scrim consumes the token pair (S-ui-design-42)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'CommandPalette.vue'), 'utf8');
  const body = /\.phlix-cmdk\s*\{([\s\S]*?)\}/.exec(src)?.[1];
  if (!body) throw new Error('no .phlix-cmdk rule in CommandPalette.vue');

  it('background is exactly var(--scrim) — no fallback (RED-AT-BASE)', () => {
    expect(/(?:^|[;{\s])background:\s*([^;]+);/.exec(body)?.[1].trim()).toBe('var(--scrim)');
  });

  it('blur is exactly blur(var(--scrim-blur)) (RED-AT-BASE)', () => {
    expect(/backdrop-filter:\s*blur\((.*)\);/.exec(body)?.[1].trim()).toBe('var(--scrim-blur)');
  });
});
