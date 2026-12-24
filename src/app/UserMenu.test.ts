/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import UserMenu from './UserMenu.vue';
import { useAuthStore } from '../stores/useAuthStore';
import { useProfileStore } from '../stores/useProfileStore';

const stub = { template: '<div />' };
function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/app', component: stub }, { path: '/:rest(.*)*', component: stub }],
  });
}

const wrappers: VueWrapper[] = [];
function mountMenu(
  loggedIn = false,
  user: Record<string, unknown> = { id: '1', username: 'Ada' },
  attach = false,
  config: Record<string, unknown> = { routerBase: '/app' },
) {
  if (loggedIn) localStorage.setItem('access_token', 'TOKEN');
  const router = makeRouter();
  const auth = useAuthStore();
  if (loggedIn) auth.user = user as never;
  const push = vi.spyOn(router, 'push');
  const w = mount(UserMenu, {
    ...(attach ? { attachTo: document.body } : {}),
    global: { plugins: [router], provide: { phlixConfig: config } },
  });
  wrappers.push(w);
  return { w, auth, router, push };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.restoreAllMocks();
});

describe('UserMenu — signed out', () => {
  it('shows a user icon and a Sign in action that routes to login', async () => {
    const { w, push } = mountMenu(false);
    expect(w.find('.usermenu__avatar').exists()).toBe(false);
    expect(w.find('.usermenu__panel').exists()).toBe(false);
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    expect(panel.text()).toContain('Sign in');
    await panel.find('.usermenu__item').trigger('click');
    expect(push).toHaveBeenCalledWith('/app/login');
  });
});

describe('UserMenu — signed in', () => {
  it('shows the avatar initial + name and a Settings link', async () => {
    const { w, push } = mountMenu(true);
    expect(w.get('.usermenu__trigger .usermenu__avatar .usermenu__avatar-initials').attributes('data-initials')).toBe('AD');
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    expect(panel.text()).toContain('Ada');
    expect(panel.text()).toContain('Settings');
    expect(panel.text()).toContain('Sign out');
    // Menu order (S82 + UI-S25): History, Playlists, Switch profile, Manage profiles, Settings, Sign out.
    await panel.findAll('.usermenu__item')[4].trigger('click');
    expect(push).toHaveBeenCalledWith('/app/settings');
  });

  it('signs out with ONE navigation owner: the store logout, not a competing router.push (CU-118)', async () => {
    // useAuthStore.logout() already ends in a hard window.location.href to the
    // login path (client-loginPath parity, useAuthStore.ts:255-265). The old
    // UserMenu code ALSO called router.push('/app/login') right after — a
    // second, doomed navigation that can never take effect over the full-page
    // redirect and flashes the wrong route while the reload is slow
    // (ui__webux #14). The sign-out arm must leave the destination to logout.
    const { w, auth, push } = mountMenu(true);
    expect(auth.isLoggedIn).toBe(true);
    await w.get('.usermenu__trigger').trigger('click');
    const items = w.get('.usermenu__panel').findAll('.usermenu__item');
    await items[items.length - 1].trigger('click'); // Sign out
    expect(auth.isLoggedIn).toBe(false);
    expect(push).not.toHaveBeenCalled();
  });

  it('toggles the menu closed when the trigger is clicked again', async () => {
    const { w } = mountMenu(true);
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.find('.usermenu__panel').exists()).toBe(true);
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.find('.usermenu__panel').exists()).toBe(false);
  });

  it('reflects aria-expanded on the trigger', async () => {
    const { w } = mountMenu(true);
    const trigger = w.get('.usermenu__trigger');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    await trigger.trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('true');
  });

  it('falls back to the name then email for the display name', async () => {
    const byName = mountMenu(true, { id: '2', name: 'Bob Bobson' });
    expect(byName.w.get('.usermenu__trigger .usermenu__avatar .usermenu__avatar-initials').attributes('data-initials')).toBe('BB');
    await byName.w.get('.usermenu__trigger').trigger('click');
    expect(byName.w.get('.usermenu__panel').text()).toContain('Bob Bobson');

    const byEmail = mountMenu(true, { id: '3', email: 'eve@example.com' });
    await byEmail.w.get('.usermenu__trigger').trigger('click');
    expect(byEmail.w.get('.usermenu__panel').text()).toContain('eve@example.com');
  });

  it('closes when a pointerdown happens outside the menu', async () => {
    const { w } = mountMenu(true, { id: '1', username: 'Ada' }, true);
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.find('.usermenu__panel').exists()).toBe(true);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await flushPromises();
    expect(w.find('.usermenu__panel').exists()).toBe(false);
  });
});

// S82 — the two new profile entries. They live in the signed-in panel alongside
// History / Settings / Sign out: "Switch profile" re-arms the Who's-watching
// gate (and closes the menu), "Manage profiles" routes to <base>/profiles.
describe('UserMenu — profile entries (S82)', () => {
  beforeEach(() => {
    // The profile store lazily reads the list; answer with one honest row so
    // openGate()'s user-initiated retry never hits the network.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        ({
          ok: true,
          status: 200,
          headers: { get: () => 'application/json' },
          json: async () => ({ profiles: [] }),
          text: async () => '{"profiles":[]}',
        }) as unknown as Response,
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('offers Switch profile and Manage profiles in the signed-in panel', async () => {
    const { w } = mountMenu(true);
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    expect(panel.find('[data-testid="usermenu-switch-profile"]').exists()).toBe(true);
    expect(panel.find('[data-testid="usermenu-manage-profiles"]').exists()).toBe(true);
    expect(panel.text()).toContain('Switch profile');
    expect(panel.text()).toContain('Manage profiles');
  });

  it('Switch profile re-opens the Who’s-watching gate and closes the menu', async () => {
    const { w } = mountMenu(true);
    const profiles = useProfileStore();
    profiles.acknowledgeChoice();
    expect(profiles.choiceMade).toBe(true);
    await w.get('.usermenu__trigger').trigger('click');
    await w.get('[data-testid="usermenu-switch-profile"]').trigger('click');
    expect(profiles.choiceMade).toBe(false); // gate re-armed
    expect(w.find('.usermenu__panel').exists()).toBe(false); // menu closed on pick
  });

  it('Manage profiles routes to the profiles page under the router base', async () => {
    const { w, push } = mountMenu(true);
    await w.get('.usermenu__trigger').trigger('click');
    await w.get('[data-testid="usermenu-manage-profiles"]').trigger('click');
    expect(push).toHaveBeenCalledWith('/app/profiles');
  });

  it('Playlists entry routes to the playlists page under the router base (UI-S25)', async () => {
    const { w, push } = mountMenu(true);
    await w.get('.usermenu__trigger').trigger('click');
    await w.get('[data-testid="usermenu-playlists"]').trigger('click');
    expect(push).toHaveBeenCalledWith('/app/playlists');
  });

  it('does not render the profile entries when signed out', async () => {
    const { w } = mountMenu(false);
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.find('[data-testid="usermenu-switch-profile"]').exists()).toBe(false);
    expect(w.find('[data-testid="usermenu-manage-profiles"]').exists()).toBe(false);
  });
});

// S462 — the profile arms must respect the profiles feature flag, the same rule
// PhlixApp uses to mount the Who's-watching gate. Hosts opt out via
// `features: { profiles: false }` or by being the hub (`app: 'hub'`); with the
// flag off the arms must not render at all (and nothing else in the menu moves).
describe('UserMenu — profile arms respect the feature flag (S462)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        ({
          ok: true,
          status: 200,
          headers: { get: () => 'application/json' },
          json: async () => ({ profiles: [] }),
          text: async () => '{"profiles":[]}',
        }) as unknown as Response,
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('hides both arms when features.profiles is false', async () => {
    const { w } = mountMenu(true, { id: '1', username: 'Ada' }, false, {
      routerBase: '/app',
      app: 'server',
      features: { profiles: false },
    });
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    expect(panel.find('[data-testid="usermenu-switch-profile"]').exists()).toBe(false);
    expect(panel.find('[data-testid="usermenu-manage-profiles"]').exists()).toBe(false);
    expect(panel.text()).not.toContain('Switch profile');
    expect(panel.text()).not.toContain('Manage profiles');
    // Collateral check: the rest of the menu is the plain signed-in list.
    const items = panel.findAll('.usermenu__item');
    expect(items).toHaveLength(4);
    expect(items.map((i) => i.text())).toEqual(['Watch history', 'Playlists', 'Settings', 'Sign out']);
  });

  it('hides both arms on the hub (app: hub, no explicit features flag)', async () => {
    const { w } = mountMenu(true, { id: '1', username: 'Ada' }, false, {
      routerBase: '/app',
      app: 'hub',
    });
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.get('.usermenu__panel').find('[data-testid="usermenu-switch-profile"]').exists()).toBe(false);
    expect(w.find('[data-testid="usermenu-manage-profiles"]').exists()).toBe(false);
  });

  it('shows both arms when the flag is explicitly on (enabled behavior unchanged)', async () => {
    const { w } = mountMenu(true, { id: '1', username: 'Ada' }, false, {
      routerBase: '/app',
      app: 'server',
      features: { profiles: true },
    });
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    expect(panel.find('[data-testid="usermenu-switch-profile"]').exists()).toBe(true);
    expect(panel.find('[data-testid="usermenu-manage-profiles"]').exists()).toBe(true);
  });

  it('defaults the flag on for a config without app/features (S82 behavior pinned)', async () => {
    // The default mountMenu() config ({ routerBase: '/app' }) predates S462 and
    // every S82 test above relies on the arms being present with it. This is the
    // explicit pin: a host that declares nothing keeps the S82 menu exactly.
    const { w } = mountMenu(true);
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    expect(panel.find('[data-testid="usermenu-switch-profile"]').exists()).toBe(true);
    expect(panel.find('[data-testid="usermenu-manage-profiles"]').exists()).toBe(true);
  });
});

// S-ui-once-19 (phlix-ui-once-023) — the orphan /parental route gains its
// nav arm for admins here. ParentalControlsPage serves admin-gated APIs only and
// its docblock requires the `?profile=<id>` handoff (without an id it renders
// the no-profile empty state), so the arm shows for an ADMIN with a resolved
// active-profile id and nowhere else. Route path is routerBase-aware like every
// other go() arm; the full token (/parental?profile=) is pinned, not a prefix.
describe('UserMenu — parental controls arm (S-ui-once-19)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        ({
          ok: true,
          status: 200,
          headers: { get: () => 'application/json' },
          json: async () => ({ profiles: [] }),
          text: async () => '{"profiles":[]}',
        }) as unknown as Response,
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('routes an admin with an active profile to the parental page with the ?profile= handoff', async () => {
    const { w, push } = mountMenu(true, { id: '1', username: 'Ada', is_admin: true });
    useProfileStore().activeProfileId = 'pid-7';
    await w.get('.usermenu__trigger').trigger('click');
    const arm = w.get('[data-testid="usermenu-parental"]');
    expect(arm.text()).toContain('Parental controls');
    await arm.trigger('click');
    expect(push).toHaveBeenCalledWith('/app/parental?profile=pid-7');
    expect(w.find('.usermenu__panel').exists()).toBe(false); // menu closes on pick
  });

  it('stays hidden for a signed-in NON-admin (the page APIs would 403)', async () => {
    const { w, push } = mountMenu(true, { id: '1', username: 'Ada' });
    useProfileStore().activeProfileId = 'pid-7';
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.find('[data-testid="usermenu-parental"]').exists()).toBe(false);
    expect(push).not.toHaveBeenCalledWith(expect.stringContaining('/parental'));
  });

  it('stays hidden for an admin while no active profile id is known', async () => {
    const { w, push } = mountMenu(true, { id: '1', username: 'Ada', is_admin: true });
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.find('[data-testid="usermenu-parental"]').exists()).toBe(false);
    expect(push).not.toHaveBeenCalledWith(expect.stringContaining('/parental'));
  });

  it('stays hidden when the profiles feature flag is off (arm rides the flag)', async () => {
    const { w } = mountMenu(
      true,
      { id: '1', username: 'Ada', is_admin: true },
      false,
      { routerBase: '/app', app: 'server', features: { profiles: false } },
    );
    useProfileStore().activeProfileId = 'pid-7';
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.find('[data-testid="usermenu-parental"]').exists()).toBe(false);
  });
});

// S-ui-shell-32 (phlix-ui-shell-048) — "Switch profile" with a RESOLVED read of
// exactly one profile was an inert arm: openGate() could never surface a screen
// whose condition needs >1 profile. It is now HIDDEN for that state, while the
// unresolved-read case keeps rendering it — that is the failed-boot recovery
// entry the S82 fix r1 law depends on (click → error + Retry pane). "Manage
// profiles" is independent of the profile count.
describe('UserMenu — switch-profile visibility (phlix-ui-shell-048)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        ({
          ok: true,
          status: 200,
          headers: { get: () => 'application/json' },
          json: async () => ({ profiles: [] }),
          text: async () => '{"profiles":[]}',
        }) as unknown as Response,
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function profileRow(id: string, name: string, isActive = false) {
    return { id, user_id: 'u1', name, avatar_url: null, is_active: isActive, is_admin: false };
  }

  it('hides "Switch profile" once a loaded read shows exactly one profile', async () => {
    // Store mutations happen AFTER mountMenu: useProfileStore() eagerly
    // instantiates useAuthStore (useProfileStore.ts:130) and that auth boot
    // reads the token from localStorage — touching the profile store before
    // mountMenu sets the token would freeze it logged-out (the file's existing
    // profile-state tests all mount first for this reason).
    const { w } = mountMenu(true);
    const profiles = useProfileStore();
    profiles.profiles = [profileRow('p1', 'Solo', true)] as never;
    profiles.loaded = true;
    await flushPromises();
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    expect(panel.find('[data-testid="usermenu-switch-profile"]').exists()).toBe(false);
    expect(panel.text()).not.toContain('Switch profile');
    // The management arm is about the account's profile SET, not the switch
    // ceremony — it stays even with a single profile.
    expect(panel.find('[data-testid="usermenu-manage-profiles"]').exists()).toBe(true);
  });

  it('keeps the arm for a loaded multi-profile account and the click re-arms the gate', async () => {
    const { w } = mountMenu(true);
    const profiles = useProfileStore();
    profiles.profiles = [profileRow('p1', 'Alice', true), profileRow('p2', 'Kids')] as never;
    profiles.loaded = true;
    profiles.acknowledgeChoice(); // gate already answered → choiceMade true
    await flushPromises();
    await w.get('.usermenu__trigger').trigger('click');
    await w.get('[data-testid="usermenu-switch-profile"]').trigger('click');
    expect(profiles.choiceMade).toBe(false); // gate re-armed, not inert
  });

  it('renders the arm while the boot read is unresolved — the recovery entry stays', async () => {
    // Fresh store: loaded=false (nothing read yet / a failed read keeps it
    // false). Hiding in THIS state would strand the S82 failed-boot retry.
    const { w } = mountMenu(true);
    const profiles = useProfileStore();
    profiles.profiles = [profileRow('p1', 'Solo', true)] as never; // even with a row staged
    expect(profiles.loaded).toBe(false);
    await flushPromises();
    await w.get('.usermenu__trigger').trigger('click');
    expect(w.get('.usermenu__panel').find('[data-testid="usermenu-switch-profile"]').exists()).toBe(true);
  });
});

// S-ui-shell-32 (phlix-ui-shell-006) — UserMenu's arms must resolve off the
// ROUTE-TABLE base (shared shellBase helper), never off `home`: on a host that
// sets a home outside the base, `${home}/settings` composes a path no route
// answers. The server app carrying a hub-style `home` pins the split.
describe('UserMenu — arms hang off routerBase, not home (phlix-ui-shell-006)', () => {
  it('routes arms under routerBase when a host sets home elsewhere', async () => {
    const { w, push } = mountMenu(true, { id: '1', username: 'Ada' }, false, {
      routerBase: '/app',
      app: 'server',
      home: '/app/servers',
    });
    await w.get('.usermenu__trigger').trigger('click');
    const panel = w.get('.usermenu__panel');
    await panel.findAll('.usermenu__item')[0].trigger('click'); // Watch history
    expect(push).toHaveBeenCalledWith('/app/history');
    await w.get('.usermenu__trigger').trigger('click');
    const items = w.get('.usermenu__panel').findAll('.usermenu__item');
    await items[4].trigger('click'); // Settings — order: History, Playlists, Switch, Manage, Settings, Sign out
    expect(push).toHaveBeenLastCalledWith('/app/settings');
    expect(push).not.toHaveBeenCalledWith(expect.stringContaining('/app/servers'));
  });
});

// phlix-ui__shell::S-shell-049 (ui-shell-061) — RTL placement. The account panel
// was pinned to the PHYSICAL right edge (`right: 0`) and its items were
// `text-align: left`, while the shell ships RTL machinery (htmlDirectionFor
// maps ar/he/fa/ur to dir=rtl — useMessages.test.ts pins it). Under RTL the
// popover overhangs the edge the trigger text now starts on. The fix is logical
// properties; the proof is a dir=rtl snapshot of the RESOLVED physical edges:
// jsdom's getComputedStyle maps inset-inline-end per direction (probe-verified
// on this jsdom version), so the same rule must land right:0 under ltr and
// left:0 under rtl — the mirror a physical `right: 0` could never do.
describe('UserMenu — RTL logical placement (phlix-ui__shell::S-shell-049)', () => {
  // `import.meta.glob(..., {query:'?raw'})` is the repo-proven way to read SFC
  // source as text under vitest (LoginPage.test.ts precedent). Vitest's jsdom
  // environment does NOT inject the SFC's <style> into the document, so this
  // suite injects the block itself — the raw source carries the UNSCOPED
  // selectors, which match the mounted elements.
  const source = Object.values(
    import.meta.glob('./UserMenu.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0];
  const styleBlock = /<style scoped>([\s\S]*?)<\/style>/.exec(source)?.[1] ?? '';
  const ruleBody = (selector: string): string => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(styleBlock);
    expect(m, `UserMenu.vue <style> must declare ${selector}`).not.toBeNull();
    return m![1];
  };

  let styleEl: HTMLStyleElement;
  beforeEach(() => {
    styleEl = document.createElement('style');
    styleEl.textContent = styleBlock;
    document.head.appendChild(styleEl);
  });
  afterEach(() => {
    styleEl.remove();
  });

  it('panel/item placement is declared with logical properties, not physical edges', () => {
    const panel = ruleBody('.usermenu__panel');
    expect(panel).toMatch(/inset-inline-end:\s*0/);
    expect(panel).not.toMatch(/(^|[;{\s])right\s*:/);
    expect(panel).not.toMatch(/(^|[;{\s])left\s*:/);
    const item = ruleBody('.usermenu__item');
    expect(item).toMatch(/text-align:\s*start/);
    expect(item).not.toMatch(/text-align\s*:\s*(left|right)/);
  });

  // `dir` is set AFTER mount: UserMenu's setup runs useMessages() →
  // syncHtmlLocaleAttributes(), which rewrites <html dir> from the config
  // locale on every mount (phlix-ui-shell-020). Setting it before mount would
  // be clobbered back to ltr — the shell ships no RTL bundle yet, so every
  // resolvable locale is ltr. Setting it after the panel is open lets
  // jsdom re-evaluate the inherited direction at getComputedStyle time, which
  // is exactly the reflow a real dir flip triggers in a browser.
  async function placementSnapshot(dir: 'ltr' | 'rtl') {
    const { w } = mountMenu(true, { id: '1', username: 'Ada' }, true);
    await w.get('.usermenu__trigger').trigger('click');
    const root = w.get('.usermenu').element;
    // Scope the flip to the mounted subtree so it cannot leak across tests.
    root.setAttribute('dir', dir);
    const panelCs = getComputedStyle(w.get('.usermenu__panel').element);
    const itemCs = getComputedStyle(w.findAll('.usermenu__item')[0].element);
    return {
      dir,
      insetInlineEnd: panelCs.insetInlineEnd,
      left: panelCs.left,
      right: panelCs.right,
      textAlign: itemCs.textAlign,
    };
  }

  it('dir=rtl snapshot proves mirrored placement', async () => {
    const ltr = await placementSnapshot('ltr');
    const rtl = await placementSnapshot('rtl');
    // Same shipped CSS, opposite physical edges: the panel hangs off the
    // trigger's inline end in both directions, and the item copy keeps the
    // direction-relative `start` (never the physical `left`).
    expect(ltr).toEqual({ dir: 'ltr', insetInlineEnd: '0px', left: 'auto', right: '0px', textAlign: 'start' });
    expect(rtl).toEqual({ dir: 'rtl', insetInlineEnd: '0px', left: '0px', right: 'auto', textAlign: 'start' });
  });
});
