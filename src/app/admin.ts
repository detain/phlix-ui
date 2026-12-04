/**
 * Admin routes + menu seam (RA/H0) — opt-in per-consumer admin page groups, labels and route building.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { RouteRecordRaw } from 'vue-router';
import type { MenuItem } from './types';
import type { IconName } from '../components/Icon.vue';
import { setAdminLabelResolver } from './admin-registry';
import { createTranslator, type MessageKey, type PhlixMessagesConfig, type Translate } from '../i18n/messages';

/**
 * Admin routes + menu seam (RA — admin port; H0 — composable page groups).
 *
 * The shared admin surface is an **opt-in, per-consumer** section: a host app
 * spreads `buildAdminRoutes()` (server) or `buildHubAdminRoutes()` (hub) into its
 * `PhlixAppConfig.extraRoutes`. The pages nest under a single parent route that
 * renders {@link AdminLayout} (a sidebar of the admin links + a `<RouterView>`),
 * so the admin section gets its own navigation chrome without the host shell
 * having to render a nested menu. Every page — and the layout itself — is a
 * lazily-imported chunk, so a consumer that never shows admin doesn't pay for it.
 *
 * **Page groups (H0).** Admin pages are exported as three registries so each app
 * mounts only the surfaces it has a backend for:
 * - {@link commonAdminPages} — portable to BOTH apps: Users, Logs, Settings.
 * - {@link serverAdminPages} — media-server-only (19): Dashboard, Server Traffic,
 *   Webhooks, Webhook Logs, Services, Integrations, Backup, Cast Devices, DLNA,
 *   Remote Access, Live TV, Collections, History, SyncPlay, Libraries,
 *   Duplicates, Plugins, Transcoding, Tasks.
 * - {@link hubAdminPages} — hub-only: Hub Dashboard, Server Traffic, Audit Logs,
 *   Request Queue.
 *
 * `buildAdminRoutes(base)` with no `pages` argument yields the **server pages in
 * their original sidebar order** (Dashboard first), so the server's admin landing
 * page and sidebar ordering are unchanged (U6 adds Plugins after Libraries).
 * `buildServerAdminRoutes` is the explicit synonym for that default;
 * `buildHubAdminRoutes` mounts the hub set (Hub Dashboard, Server Traffic, Users,
 * Logs, Settings, Audit Logs, Request Queue). Each child keeps a stable `admin-*` route name and resolves to
 * `<base>/admin/<segment>`.
 *
 * Building routes here also **self-registers** the label seam
 * (`./admin-registry` ← {@link adminPageLabel}), which is how the shell titles
 * `admin-*` routes without a static import of this module (S528). Consumers that
 * never call a builder never pull the admin page graph into their bundle.
 */
export interface AdminPage {
  /** Route name (and menu-item id), e.g. `admin-users`. Stable across releases. */
  name: string;
  /** URL segment under `<base>/admin/`, e.g. `users`. Relative (no leading slash). */
  path: string;
  /** Sidebar / menu label — a `nav.*` i18n message key (S-ui-shell-16), resolved
   *  to display text by {@link buildAdminRoutes}/{@link adminMenu}/{@link adminPageLabel}. */
  label: string;
  /** Sidebar / menu icon. */
  icon: IconName;
  /** Lazy component loader — keeps each page in its own split chunk. */
  component: () => Promise<unknown>;
}

// ---------------------------------------------------------------------------
// Page descriptors — the single source of truth for every admin page. The
// group arrays + the legacy default below are assembled from these, so a page's
// name/segment/label/icon/loader live in exactly one place.
// ---------------------------------------------------------------------------

const dashboardPage: AdminPage = {
  name: 'admin-dashboard',
  path: 'dashboard',
  label: 'nav.dashboard',
  icon: 'speed',
  component: () => import('../pages/admin/DashboardPage.vue'),
};
const usersPage: AdminPage = {
  name: 'admin-users',
  path: 'users',
  label: 'nav.users',
  icon: 'user',
  component: () => import('../pages/admin/UsersPage.vue'),
};
const logsPage: AdminPage = {
  name: 'admin-logs',
  path: 'logs',
  label: 'nav.logs',
  icon: 'list',
  component: () => import('../pages/admin/LogsPage.vue'),
};
const webhooksPage: AdminPage = {
  name: 'admin-webhooks',
  path: 'webhooks',
  label: 'nav.webhooks',
  icon: 'settings',
  component: () => import('../pages/admin/WebhooksPage.vue'),
};
const webhookLogsPage: AdminPage = {
  name: 'admin-webhook-logs',
  path: 'webhook-logs',
  label: 'nav.webhookLogs',
  icon: 'list',
  component: () => import('../pages/admin/WebhookLogsPage.vue'),
};
const servicesPage: AdminPage = {
  name: 'admin-services',
  path: 'services',
  label: 'nav.services',
  icon: 'star',
  component: () => import('../pages/admin/ServicesPage.vue'),
};
const integrationsPage: AdminPage = {
  name: 'admin-integrations',
  path: 'integrations',
  label: 'nav.integrations',
  icon: 'settings',
  component: () => import('../pages/admin/IntegrationsPage.vue'),
};
const backupPage: AdminPage = {
  name: 'admin-backup',
  path: 'backup',
  label: 'nav.backup',
  icon: 'bookmark',
  component: () => import('../pages/admin/BackupPage.vue'),
};
const castPage: AdminPage = {
  name: 'admin-cast',
  path: 'cast-devices',
  label: 'nav.castDevices',
  icon: 'cast',
  component: () => import('../pages/admin/CastDevicesPage.vue'),
};
const dlnaPage: AdminPage = {
  name: 'admin-dlna',
  path: 'dlna',
  label: 'nav.dlnaServer',
  icon: 'monitor',
  component: () => import('../pages/admin/DlnaServerPage.vue'),
};
const remoteAccessPage: AdminPage = {
  name: 'admin-remote-access',
  path: 'remote-access',
  label: 'nav.remoteAccess',
  icon: 'expand',
  component: () => import('../pages/admin/RemoteAccessPage.vue'),
};
const livetvPage: AdminPage = {
  name: 'admin-livetv',
  path: 'livetv',
  label: 'nav.liveTv',
  icon: 'tv',
  component: () => import('../pages/admin/LiveTvPage.vue'),
};
const collectionsPage: AdminPage = {
  name: 'admin-collections',
  path: 'collections',
  label: 'nav.collections',
  icon: 'list',
  component: () => import('../pages/admin/CollectionsPage.vue'),
};
const historyPage: AdminPage = {
  name: 'admin-history',
  path: 'history',
  label: 'nav.watchHistory',
  icon: 'film',
  component: () => import('../pages/admin/HistoryPage.vue'),
};
const syncplayPage: AdminPage = {
  name: 'admin-syncplay',
  path: 'syncplay',
  label: 'nav.syncPlay',
  icon: 'play',
  component: () => import('../pages/admin/SyncPlayPage.vue'),
};
const librariesPage: AdminPage = {
  name: 'admin-libraries',
  path: 'libraries',
  label: 'nav.libraries',
  icon: 'image',
  component: () => import('../pages/admin/LibrariesPage.vue'),
};
const duplicatesPage: AdminPage = {
  name: 'admin-duplicates',
  path: 'duplicates',
  label: 'nav.duplicates',
  icon: 'filter',
  component: () => import('../pages/admin/DuplicatesPage.vue'),
};
const pluginsPage: AdminPage = {
  name: 'admin-plugins',
  path: 'plugins',
  label: 'nav.plugins',
  icon: 'settings',
  component: () => import('../pages/admin/PluginsPage.vue'),
};
const tasksPage: AdminPage = {
  name: 'admin-tasks',
  path: 'tasks',
  label: 'nav.tasks',
  icon: 'refresh',
  component: () => import('../pages/admin/TasksPage.vue'),
};
const transcodingPage: AdminPage = {
  name: 'admin-transcoding',
  path: 'transcoding',
  label: 'nav.transcoding',
  icon: 'play',
  component: () => import('../pages/admin/TranscodingSettingsPage.vue'),
};
const settingsPage: AdminPage = {
  name: 'admin-settings',
  path: 'settings',
  label: 'nav.settings',
  icon: 'settings',
  component: () => import('../pages/admin/SettingsPage.vue'),
};
const hubDashboardPage: AdminPage = {
  name: 'admin-hub-dashboard',
  path: 'dashboard',
  label: 'nav.dashboard',
  icon: 'speed',
  component: () => import('../pages/admin/HubDashboardPage.vue'),
};
const metricsPage: AdminPage = {
  name: 'admin-metrics',
  path: 'metrics',
  label: 'nav.serverTraffic',
  icon: 'speed',
  component: () => import('../pages/admin/MetricsPage.vue'),
};
const auditLogsPage: AdminPage = {
  name: 'admin-audit-logs',
  path: 'audit-logs',
  label: 'nav.auditLogs',
  icon: 'eye',
  component: () => import('../pages/AuditLogsPage.vue'),
};
const requestsPage: AdminPage = {
  name: 'admin-requests',
  path: 'requests',
  label: 'nav.requestQueue',
  icon: 'list',
  component: () => import('../pages/admin/RequestsPage.vue'),
};

/**
 * Every admin page descriptor, keyed by route name → label. The single source
 * for resolving an `admin-*` route's human label (used by the page-title hook,
 * U1, to build `Admin · <label> · Phlix`). Built from the same descriptors the
 * route/menu builders use, so labels never drift. Both `dashboard` variants
 * (server `admin-dashboard`, hub `admin-hub-dashboard`) are included.
 */
const ALL_ADMIN_PAGES: AdminPage[] = [
  dashboardPage,
  metricsPage,
  usersPage,
  logsPage,
  webhooksPage,
  webhookLogsPage,
  servicesPage,
  integrationsPage,
  backupPage,
  castPage,
  dlnaPage,
  remoteAccessPage,
  livetvPage,
  collectionsPage,
  historyPage,
  syncplayPage,
  librariesPage,
  duplicatesPage,
  pluginsPage,
  transcodingPage,
  tasksPage,
  settingsPage,
  hubDashboardPage,
  auditLogsPage,
  requestsPage,
];

/**
 * Route name → label lookup, built on first use (S528): a module-scope
 * `Object.fromEntries(…)` call is conservatively side-effectful for bundlers,
 * pinning this whole barrel (and every page chunk its descriptors reference)
 * into graphs that merely reach `adminPageLabel`. A lazily memoised map inside
 * the function keeps this module's top level pure literals, so a consumer that
 * drops admin also drops it.
 */
let adminLabels: Record<string, string> | null = null;

/**
 * S-ui-shell-16 (phlix-ui-shell-025) — the descriptors above store `nav.*`
 * message KEYS; the builders resolve them to display text here. The default-
 * bundle translator is LAZY (module-local, first-use memo): calling
 * `createTranslator()` at module top level would violate the S528 purity law
 * this barrel lives under and pin translator machinery into graphs that merely
 * reach {@link adminPageLabel}. A consumer's configured bundle is threaded in
 * explicitly via the builders' optional `messages` parameter.
 */
let navDefaultT: Translate | null = null;

/** Resolve a `nav.*` key to display text, via the default or consumer bundle. */
function resolveNavLabel(key: string, messages?: PhlixMessagesConfig): string {
  const t = messages ? createTranslator(messages) : (navDefaultT ??= createTranslator());
  return t(key as MessageKey);
}

/**
 * Resolve the sidebar label for an `admin-*` route name (e.g. `admin-users` →
 * the `nav.users` entry, `Users` in the default bundle), or `null` when the name
 * is not a known admin page. Lets the page-title hook reuse the canonical labels
 * rather than re-deriving them. The shell reaches this only through the
 * `./admin-registry` seam, installed by {@link buildAdminRoutes} — never via a
 * static import (S528). `messages` (S-ui-shell-16) resolves against the
 * consumer's configured bundle; omit it for the English defaults.
 */
export function adminPageLabel(name: string | null | undefined, messages?: PhlixMessagesConfig): string | null {
  if (!name) return null;
  adminLabels ??= Object.fromEntries(ALL_ADMIN_PAGES.map((page) => [page.name, page.label]));
  const key = adminLabels[name];
  return key === undefined ? null : resolveNavLabel(key, messages);
}

/** Admin pages portable to BOTH apps (they hit endpoints both backends serve). */
export const commonAdminPages: AdminPage[] = [usersPage, logsPage, settingsPage];

/** Media-server-only admin pages (the surfaces that depend on a media backend). */
export const serverAdminPages: AdminPage[] = [
  dashboardPage,
  metricsPage,
  webhooksPage,
  webhookLogsPage,
  servicesPage,
  integrationsPage,
  backupPage,
  castPage,
  dlnaPage,
  remoteAccessPage,
  livetvPage,
  collectionsPage,
  historyPage,
  syncplayPage,
  librariesPage,
  duplicatesPage,
  pluginsPage,
  transcodingPage,
  tasksPage,
];

/** Hub-only admin pages: a hub-scoped dashboard + the re-homed audit log. */
export const hubAdminPages: AdminPage[] = [hubDashboardPage, metricsPage, auditLogsPage, requestsPage];

/**
 * The server's full page set in its original sidebar order. Used as the default
 * for {@link buildAdminRoutes}/{@link adminMenu} so the server admin console —
 * its landing page (Dashboard) and sidebar ordering — stays stable (U6 appends
 * Plugins after Libraries). It is the same set as
 * `[...commonAdminPages, ...serverAdminPages]` (Dashboard + the media pages +
 * Users/Logs/Settings), re-interleaved to preserve the legacy order.
 */
const defaultAdminPages: AdminPage[] = [
  dashboardPage,
  metricsPage,
  usersPage,
  logsPage,
  webhooksPage,
  webhookLogsPage,
  servicesPage,
  integrationsPage,
  backupPage,
  castPage,
  dlnaPage,
  remoteAccessPage,
  livetvPage,
  collectionsPage,
  historyPage,
  syncplayPage,
  librariesPage,
  duplicatesPage,
  pluginsPage,
  transcodingPage,
  tasksPage,
  settingsPage,
];

/** The hub admin set: Hub Dashboard (landing), the common pages, then Audit Logs and Requests. */
const hubAdminSet: AdminPage[] = [hubDashboardPage, metricsPage, ...commonAdminPages, auditLogsPage, requestsPage];

/**
 * Build the nested admin route record for a consumer's `extraRoutes`.
 *
 * @param base  Router base prefix every page lives under (default `/app`).
 * @param pages Ordered admin pages to mount (default = the legacy server set,
 *   keeping the server byte-identical). The bare `<base>/admin` index redirects
 *   to the first page in this list (the dashboard for both shipped apps).
 * @param messages Consumer bundle (S-ui-shell-16): the sidebar prop receives the
 *   page labels RESOLVED from their `nav.*` keys through this bundle; omit it to
 *   resolve against the English defaults (frozen-pin behavior).
 */
export function buildAdminRoutes(
  base = '/app',
  pages: AdminPage[] = defaultAdminPages,
  messages?: PhlixMessagesConfig,
): RouteRecordRaw[] {
  // S528 self-registration: an admin section now exists in this app, so wire the
  // shell's title seam to these canonical labels. Idempotent (last builder
  // wins); every builder variant (server/hub/delegating) passes through here.
  // The resolver is bound to this call's bundle (S-ui-shell-16) so route titles
  // localize with the same messages the sidebar renders.
  setAdminLabelResolver((name) => adminPageLabel(name, messages));
  const root = `${base}/admin`;
  const resolved: AdminPage[] = pages.map((page) => ({ ...page, label: resolveNavLabel(page.label, messages) }));
  const children: RouteRecordRaw[] = pages.map((page) => ({
    path: page.path,
    name: page.name,
    component: page.component,
  }));
  // Bare `<base>/admin` → the first page (Dashboard in both shipped apps).
  if (pages.length > 0) {
    children.unshift({ path: '', redirect: { name: pages[0].name } });
  }
  return [
    {
      path: root,
      // The whole admin section is admin-only. vue-router merges parent `meta`
      // onto every child, so this gates each `/app/admin/*` page via the router
      // guard (`authGuard` redirects a non-admin away). The nav-link filter in the
      // shell is only progressive disclosure; this is the actual client-side gate
      // (the back end authorizes regardless).
      meta: { requiresAdmin: true },
      // Lazy section shell: sidebar + <RouterView>. `base`/`pages` props let the
      // sidebar build its links for whatever router base + page set the host uses.
      // `pages` is the RESOLVED copy (S-ui-shell-16) so the sidebar renders display
      // text — the descriptors themselves keep their `nav.*` keys.
      component: () => import('./AdminLayout.vue'),
      props: { base, pages: resolved },
      children,
    },
  ];
}

/** Server admin routes — the canonical default page set in the legacy sidebar order
 *  (explicit synonym for {@link buildAdminRoutes} with no `pages`). `messages`
 *  (S-ui-shell-16) localizes the sidebar labels + the shell's title seam. */
export function buildServerAdminRoutes(base = '/app', messages?: PhlixMessagesConfig): RouteRecordRaw[] {
  return buildAdminRoutes(base, defaultAdminPages, messages);
}

/** Hub admin routes — Hub Dashboard (landing), Users, Logs, Settings, Audit Logs.
 *  `messages` (S-ui-shell-16) localizes the sidebar labels + the shell's title seam. */
export function buildHubAdminRoutes(base = '/app', messages?: PhlixMessagesConfig): RouteRecordRaw[] {
  return buildAdminRoutes(base, hubAdminSet, messages);
}

/** Admin navigation entries, parented under the `nav.admin` group label
 *  (S-ui-shell-16 — previously a hard-coded 'Admin' literal). Feeds any consumer
 *  that renders a grouped menu (the {@link AdminLayout} sidebar builds its links
 *  directly from the page list it is handed). `pages` defaults to the legacy
 *  server set so existing callers are unaffected. `messages` resolves the group
 *  and child labels from their `nav.*` keys against the consumer bundle; omit it
 *  for the English defaults (frozen-pin behavior). */
export function adminMenu(
  base = '/app',
  pages: AdminPage[] = defaultAdminPages,
  messages?: PhlixMessagesConfig,
): MenuItem[] {
  const root = `${base}/admin`;
  return [
    {
      id: 'admin',
      label: resolveNavLabel('nav.admin', messages),
      icon: 'settings',
      children: pages.map((page) => ({
        id: page.name,
        label: resolveNavLabel(page.label, messages),
        icon: page.icon,
        to: `${root}/${page.path}`,
      })),
    },
  ];
}
