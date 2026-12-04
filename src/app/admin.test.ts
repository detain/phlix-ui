/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { createRouter, createMemoryHistory, type RouteRecordRaw } from 'vue-router';
import {
  buildAdminRoutes,
  buildServerAdminRoutes,
  buildHubAdminRoutes,
  adminMenu,
  adminPageLabel,
  commonAdminPages,
  serverAdminPages,
  hubAdminPages,
  type AdminPage,
} from './admin';
import { adminLabelFor } from './admin-registry';
import { DE_MESSAGES } from '../i18n/locales/de';

/** name → URL segment under `<base>/admin/`. Locks every server page's name + URL
 *  in its historical sidebar order (the byte-identical server default). */
const SERVER_PAGES: ReadonlyArray<readonly [string, string]> = [
  ['admin-dashboard', 'dashboard'],
  ['admin-metrics', 'metrics'],
  ['admin-users', 'users'],
  ['admin-logs', 'logs'],
  ['admin-webhooks', 'webhooks'],
  ['admin-webhook-logs', 'webhook-logs'],
  ['admin-services', 'services'],
  ['admin-integrations', 'integrations'],
  ['admin-backup', 'backup'],
  ['admin-cast', 'cast-devices'],
  ['admin-dlna', 'dlna'],
  ['admin-remote-access', 'remote-access'],
  ['admin-livetv', 'livetv'],
  ['admin-collections', 'collections'],
  ['admin-history', 'history'],
  ['admin-syncplay', 'syncplay'],
  ['admin-libraries', 'libraries'],
  ['admin-duplicates', 'duplicates'],
  ['admin-plugins', 'plugins'],
  ['admin-transcoding', 'transcoding'],
  ['admin-tasks', 'tasks'],
  ['admin-settings', 'settings'],
];

/** name → URL segment for the hub admin set (Hub Dashboard, common, Audit Logs, Request Queue). */
const HUB_PAGES: ReadonlyArray<readonly [string, string]> = [
  ['admin-hub-dashboard', 'dashboard'],
  ['admin-metrics', 'metrics'],
  ['admin-users', 'users'],
  ['admin-logs', 'logs'],
  ['admin-settings', 'settings'],
  ['admin-audit-logs', 'audit-logs'],
  ['admin-requests', 'requests'],
];

function childrenOf(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  return (routes[0].children ?? []) as RouteRecordRaw[];
}

/** The named (non-redirect) children of an admin route set, in order. */
function namedChildren(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  return childrenOf(routes).filter((c) => c.name);
}

describe('buildAdminRoutes — nested AdminLayout shape (default = legacy server set)', () => {
  it('returns a single admin parent route rendering a lazily-loaded layout', () => {
    const routes = buildAdminRoutes();
    expect(routes).toHaveLength(1);
    expect(routes[0].path).toBe('/app/admin');
    expect(typeof routes[0].component).toBe('function'); // lazy AdminLayout chunk
  });

  it('passes the router base AND the page list to the layout as props', () => {
    const def = buildAdminRoutes()[0] as RouteRecordRaw & { props?: { base?: string; pages?: AdminPage[] } };
    expect(def.props?.base).toBe('/app');
    expect(def.props?.pages?.map((p) => p.name)).toEqual(SERVER_PAGES.map(([n]) => n));
    const portal = buildAdminRoutes('/portal')[0] as RouteRecordRaw & { props?: { base?: string } };
    expect(portal.path).toBe('/portal/admin');
    expect(portal.props?.base).toBe('/portal');
  });

  it('nests every server page as a relatively-pathed, named, lazily-imported child in legacy order', () => {
    const named = namedChildren(buildAdminRoutes());
    expect(named.map((c) => [c.name, c.path])).toEqual(SERVER_PAGES.map(([n, s]) => [n, s]));
    for (const c of named) {
      expect(typeof c.component, `child "${String(c.name)}" is a lazy loader`).toBe('function');
    }
  });

  it('keeps the dashboard first and redirects the bare /admin index to it', () => {
    const children = childrenOf(buildAdminRoutes());
    const index = children.find((c) => c.path === '');
    expect(index?.redirect).toEqual({ name: 'admin-dashboard' });
    expect(namedChildren(buildAdminRoutes())[0].name).toBe('admin-dashboard');
  });

  it('exposes exactly the 22 server pages (17 historical + Plugins (U6) + Duplicates (1.7) + Metrics (S3) + Transcoding (S7) + Tasks (S78) + Webhook Logs (S30))', () => {
    expect(namedChildren(buildAdminRoutes())).toHaveLength(22);
  });

  it('buildServerAdminRoutes is the explicit synonym for the default', () => {
    const a = namedChildren(buildAdminRoutes()).map((c) => [c.name, c.path]);
    const b = namedChildren(buildServerAdminRoutes()).map((c) => [c.name, c.path]);
    expect(b).toEqual(a);
    expect(buildServerAdminRoutes('/portal')[0].path).toBe('/portal/admin');
  });

  it('marks the admin section parent route as admin-only (meta.requiresAdmin) so the router guard gates every child', () => {
    const meta = buildAdminRoutes()[0].meta as { requiresAdmin?: unknown } | undefined;
    expect(meta?.requiresAdmin).toBe(true);
    const hubMeta = buildHubAdminRoutes()[0].meta as { requiresAdmin?: unknown } | undefined;
    expect(hubMeta?.requiresAdmin).toBe(true);
  });
});

// Real navigations here are legitimately slow, so they get an explicit timeout
// rather than being made "fast" (S118).
//
// `router.push` makes vue-router resolve the matched records' components, and
// those are real lazy loaders — admin.ts:63 is
// `() => import('../pages/admin/DashboardPage.vue')` (733 lines) under
// AdminLayout.vue. Vitest transforms that chain on first use, inside a suite
// that runs 214 files in parallel. Measured on this box: the first navigating
// test spent 1223 ms of its 1245 ms inside `push`, while a second `push` through
// a freshly built router took 2 ms — i.e. the whole cost is the one-time module
// load, not the assertion. Under the full parallel suite that first push was
// observed at 4558 ms against Vitest's 5000 ms default `testTimeout`: 442 ms of
// headroom, which is the intermittent failure S118 exists to stop.
//
// There is no timer to fake and no wall-clock wait to shorten here, so raising
// the budget is the honest fix; it still fails fast on a genuinely hung
// navigation. Applied per-describe so a newly added navigating test inherits it.
//
// S118 (audit 2026-08-02) — the literal was `30_000`, and 39092c5d had since
// raised `vite.config.ts`'s GLOBAL `testTimeout` to exactly 30 000 ms. A global
// default raised to an override's own value silently DELETES that override: the
// literal still reads as deliberate and grants nothing at all. Verified live
// rather than assumed — dropping this same describe option to `{ timeout: 1 }`
// times out all three of its tests, so the option IS honoured and a value equal
// to the global therefore buys exactly zero. Restored to a real budget at twice
// the global, which is 27x the 2 227 ms this describe's slowest test measured
// under the full parallel suite. `src/__tests__/vitest-timeout-budgets.test.ts`
// now fails if any override is ever swallowed this way again.
describe('buildAdminRoutes — resolved URLs + redirect (real router)', { timeout: 60_000 }, () => {
  function routerFor(base?: string) {
    return createRouter({ history: createMemoryHistory(), routes: buildAdminRoutes(base) });
  }

  it('resolves every server page name to its unchanged /app/admin/<segment> URL', () => {
    const router = routerFor();
    for (const [name, segment] of SERVER_PAGES) {
      expect(router.resolve({ name }).href).toBe(`/app/admin/${segment}`);
    }
  });

  it('redirects the bare /app/admin to the dashboard (navigation follows the redirect)', async () => {
    const router = routerFor();
    await router.push('/app/admin');
    expect(router.currentRoute.value.name).toBe('admin-dashboard');
  });

  it('honors a custom base in resolved URLs', async () => {
    const router = routerFor('/portal');
    expect(router.resolve({ name: 'admin-cast' }).href).toBe('/portal/admin/cast-devices');
    await router.push('/portal/admin');
    expect(router.currentRoute.value.name).toBe('admin-dashboard');
  });
});

// Same reason as the describe above: the test at "redirects the bare /app/admin
// to the hub dashboard" performs a real `router.push`, so it pays the lazy-import
// cost for whichever hub page loads first. Measured at 550 ms when S118 landed and
// at 527 ms on the 2026-08-02 audit run — lower than the server set, but the same
// failure mode, and it carried the same neutralised `30_000` for the same reason.
describe('buildHubAdminRoutes — the hub admin set', { timeout: 60_000 }, () => {
  it('mounts exactly Hub Dashboard, Metrics, Users, Logs, Settings, Audit Logs, Request Queue', () => {
    const named = namedChildren(buildHubAdminRoutes());
    expect(named.map((c) => [c.name, c.path])).toEqual(HUB_PAGES.map(([n, s]) => [n, s]));
  });

  it('passes the hub page list to the layout props', () => {
    const def = buildHubAdminRoutes()[0] as RouteRecordRaw & { props?: { pages?: AdminPage[] } };
    expect(def.props?.pages?.map((p) => p.name)).toEqual(HUB_PAGES.map(([n]) => n));
  });

  it('redirects the bare /app/admin to the hub dashboard (its first page)', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes: buildHubAdminRoutes() });
    await router.push('/app/admin');
    expect(router.currentRoute.value.name).toBe('admin-hub-dashboard');
  });

  it('resolves every hub page name to its /app/admin/<segment> URL', () => {
    const router = createRouter({ history: createMemoryHistory(), routes: buildHubAdminRoutes() });
    for (const [name, segment] of HUB_PAGES) {
      expect(router.resolve({ name }).href).toBe(`/app/admin/${segment}`);
    }
  });

  it('honors a custom base', () => {
    const router = createRouter({ history: createMemoryHistory(), routes: buildHubAdminRoutes('/portal') });
    expect(router.resolve({ name: 'admin-audit-logs' }).href).toBe('/portal/admin/audit-logs');
  });
});

describe('page-group registries', () => {
  it('commonAdminPages = Users, Logs, Settings', () => {
    expect(commonAdminPages.map((p) => p.name)).toEqual(['admin-users', 'admin-logs', 'admin-settings']);
  });

  it('serverAdminPages = the 19 media-server pages incl. Plugins + Duplicates + Metrics + Transcoding + Tasks + Webhook Logs (Dashboard first, no common pages)', () => {
    expect(serverAdminPages).toHaveLength(19);
    expect(serverAdminPages[0].name).toBe('admin-dashboard');
    const names = serverAdminPages.map((p) => p.name);
    expect(names).toContain('admin-plugins');
    expect(names).toContain('admin-duplicates');
    expect(names).toContain('admin-metrics');
    expect(names).toContain('admin-tasks');
    expect(names).not.toContain('admin-users');
    expect(names).not.toContain('admin-logs');
    expect(names).not.toContain('admin-settings');
  });

  it('hubAdminPages = Hub Dashboard + Metrics + Audit Logs + Request Queue', () => {
    expect(hubAdminPages.map((p) => p.name)).toEqual([
      'admin-hub-dashboard',
      'admin-metrics',
      'admin-audit-logs',
      'admin-requests',
    ]);
  });

  it('every page descriptor carries a name, segment, label, icon and a lazy loader', () => {
    for (const p of [...commonAdminPages, ...serverAdminPages, ...hubAdminPages]) {
      expect(p.name).toMatch(/^admin-/);
      expect(p.path.length).toBeGreaterThan(0);
      expect(p.label.length).toBeGreaterThan(0);
      expect(p.icon.length).toBeGreaterThan(0);
      expect(typeof p.component).toBe('function');
    }
  });

  it('default server set is the same pages as common ∪ server', () => {
    const defaultNames = new Set(namedChildren(buildAdminRoutes()).map((c) => c.name));
    const unionNames = new Set([...commonAdminPages, ...serverAdminPages].map((p) => p.name));
    expect(defaultNames).toEqual(unionNames);
  });
});

describe('adminMenu', () => {
  it('returns an Admin group whose children point at the (default) admin routes', () => {
    const [group] = adminMenu();
    expect(group.id).toBe('admin');
    expect(group.label).toBe('Admin');
    expect(group.children?.find((c) => c.id === 'admin-logs')?.to).toBe('/app/admin/logs');
  });

  it('honors a custom base in the child links', () => {
    const [group] = adminMenu('/portal');
    expect(group.children?.find((c) => c.id === 'admin-logs')?.to).toBe('/portal/admin/logs');
  });

  it('exposes a labelled, linked, icon-bearing child for every default admin page', () => {
    const [group] = adminMenu();
    const expected: Record<string, { label: string; to: string }> = {
      'admin-dashboard': { label: 'Dashboard', to: '/app/admin/dashboard' },
      'admin-metrics': { label: 'Server Traffic', to: '/app/admin/metrics' },
      'admin-users': { label: 'Users', to: '/app/admin/users' },
      'admin-logs': { label: 'Logs', to: '/app/admin/logs' },
      'admin-webhooks': { label: 'Webhooks', to: '/app/admin/webhooks' },
      'admin-webhook-logs': { label: 'Webhook Logs', to: '/app/admin/webhook-logs' },
      'admin-services': { label: 'Services', to: '/app/admin/services' },
      'admin-integrations': { label: 'Integrations', to: '/app/admin/integrations' },
      'admin-backup': { label: 'Backup', to: '/app/admin/backup' },
      'admin-cast': { label: 'Cast Devices', to: '/app/admin/cast-devices' },
      'admin-dlna': { label: 'DLNA Server', to: '/app/admin/dlna' },
      'admin-remote-access': { label: 'Remote Access', to: '/app/admin/remote-access' },
      'admin-livetv': { label: 'Live TV / DVR', to: '/app/admin/livetv' },
      'admin-collections': { label: 'Collections', to: '/app/admin/collections' },
      'admin-history': { label: 'Watch history', to: '/app/admin/history' },
      'admin-syncplay': { label: 'SyncPlay', to: '/app/admin/syncplay' },
      'admin-libraries': { label: 'Libraries', to: '/app/admin/libraries' },
      'admin-duplicates': { label: 'Duplicates', to: '/app/admin/duplicates' },
      'admin-plugins': { label: 'Plugins', to: '/app/admin/plugins' },
      'admin-transcoding': { label: 'Transcoding', to: '/app/admin/transcoding' },
      'admin-tasks': { label: 'Tasks', to: '/app/admin/tasks' },
      'admin-settings': { label: 'Settings', to: '/app/admin/settings' },
    };
    for (const [id, { label, to }] of Object.entries(expected)) {
      const child = group.children?.find((c) => c.id === id);
      expect(child?.label, `${id} label`).toBe(label);
      expect(child?.to, `${id} link`).toBe(to);
      expect(child?.icon, `${id} has an icon`).toBeTruthy();
    }
  });

  it('exposes exactly the 22 default admin pages as children (incl. Plugins (U6) + Duplicates (1.7) + Metrics (S3) + Transcoding (S7) + Tasks (S78) + Webhook Logs (S30))', () => {
    const [group] = adminMenu();
    expect(group.children).toHaveLength(22);
  });

  it('builds a menu from an arbitrary page set (the hub set)', () => {
    const [group] = adminMenu('/app', hubAdminPages);
    expect(group.children?.map((c) => c.id)).toEqual([
      'admin-hub-dashboard',
      'admin-metrics',
      'admin-audit-logs',
      'admin-requests',
    ]);
    expect(group.children?.find((c) => c.id === 'admin-hub-dashboard')?.to).toBe('/app/admin/dashboard');
  });
});

describe('S-ui-shell-16 — nav labels are i18n keys resolved through the bundle (phlix-ui-shell-025/026)', () => {
  it('page descriptors store nav.* message keys, not display text', () => {
    for (const p of [...commonAdminPages, ...serverAdminPages, ...hubAdminPages]) {
      expect(p.label, `${p.name} label is a nav.* key`).toMatch(/^nav\.[A-Za-z][A-Za-z0-9]*$/);
    }
  });

  it('the DEFAULT bundle resolves every key back to its historical display string', () => {
    // Frozen-pin law: t('nav.*') over the English defaults is byte-identical to
    // the literals this step replaced, so AdminLayout/mount suites stay green.
    const routes = buildAdminRoutes();
    const props = routes[0] as unknown as { props?: { pages?: AdminPage[] } };
    const pages = props.props?.pages ?? [];
    const labelOf = (name: string) => pages.find((p) => p.name === name)?.label;
    expect(labelOf('admin-dashboard')).toBe('Dashboard');
    expect(labelOf('admin-metrics')).toBe('Server Traffic');
    expect(labelOf('admin-cast')).toBe('Cast Devices');
    expect(labelOf('admin-livetv')).toBe('Live TV / DVR');
    expect(labelOf('admin-history')).toBe('Watch history');
    expect(labelOf('admin-syncplay')).toBe('SyncPlay');
    expect(labelOf('admin-transcoding')).toBe('Transcoding');
  });

  it('adminMenu resolves the group label + children through a DE bundle', () => {
    const [group] = adminMenu('/app', undefined, DE_MESSAGES);
    expect(group.label).toBe('Verwaltung');
    expect(group.children?.find((c) => c.id === 'admin-users')?.label).toBe('Benutzer');
    expect(group.children?.find((c) => c.id === 'admin-metrics')?.label).toBe('Server-Auslastung');
    expect(group.children?.find((c) => c.id === 'admin-dashboard')?.label).toBe('Übersicht');
    // No raw keys may leak into rendered menu chrome.
    expect(group.children?.every((c) => !String(c.label).startsWith('nav.'))).toBe(true);
  });

  it('buildAdminRoutes binds the shell title seam to the bundle it was given', () => {
    buildAdminRoutes('/app', undefined, DE_MESSAGES);
    expect(adminLabelFor('admin-users')).toBe('Benutzer');
    // Restore the default-English resolver so later suites see legacy behavior.
    buildAdminRoutes();
    expect(adminLabelFor('admin-users')).toBe('Users');
  });

  it('adminPageLabel takes an optional bundle; the default stays English', () => {
    expect(adminPageLabel('admin-settings')).toBe('Settings');
    expect(adminPageLabel('admin-settings', DE_MESSAGES)).toBe('Einstellungen');
    expect(adminPageLabel('admin-nope')).toBeNull();
  });
});
