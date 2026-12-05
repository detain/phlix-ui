/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router, type RouteRecordRaw } from 'vue-router';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import AdminLayout from './AdminLayout.vue';
import { buildAdminRoutes, buildHubAdminRoutes, type AdminPage } from './admin';
import { AdminUpdatesApi, parseCoreUpdateStatus } from '../api/admin/updates';

/**
 * Mount the REAL AdminLayout as the parent route of a stub-children router (the
 * children stand in for the heavy lazy admin pages). The layout + its `pages`
 * prop come straight from the production builder so the test exercises the same
 * page list the consumer mounts.
 */
async function mountAdmin(
  build: (base?: string) => RouteRecordRaw[] = buildAdminRoutes,
  base = '/app',
): Promise<{ wrapper: ReturnType<typeof mount>; router: Router; pages: AdminPage[] }> {
  const parent = build(base)[0] as RouteRecordRaw & { props?: { pages?: AdminPage[] } };
  const pages = parent.props?.pages ?? [];
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: `${base}/admin`,
        component: AdminLayout,
        props: { base, pages },
        children: [
          { path: '', redirect: { name: pages[0].name } },
          ...pages.map((p) => ({
            path: p.path,
            name: p.name,
            component: { template: `<div class="stub-page">${p.name}</div>` },
          })),
        ],
      },
    ],
  });
  const wrapper = mount({ template: '<RouterView />' }, { global: { plugins: [router] } });
  await router.push(`${base}/admin/${pages[0].path}`);
  await router.isReady();
  await flushPromises();
  return { wrapper, router, pages };
}

describe('AdminLayout — server set', () => {
  /**
   * The server sidebar, in order. Pinned as an exact ordered list rather than a
   * handful of `toContain` spot-checks, so both a missing page AND a reordered
   * one fail — the count alone would not catch a swap.
   */
  const SERVER_SIDEBAR_LABELS = [
    'Dashboard',
    'Server Traffic',
    'Users',
    'Logs',
    'Webhooks',
    'Webhook Logs',
    'Services',
    'Integrations',
    'Backup',
    'Cast Devices',
    'DLNA Server',
    'Remote Access',
    'Live TV / DVR',
    'Collections',
    'Watch history',
    'SyncPlay',
    'Libraries',
    'Duplicates',
    'Plugins',
    'Transcoding',
    'Tasks',
    'Settings',
  ];

  it('renders a labelled Admin nav landmark with all 22 page links, in order', async () => {
    const { wrapper } = await mountAdmin();
    const nav = wrapper.find('nav.admin__nav');
    expect(nav.exists()).toBe(true);
    expect(nav.attributes('aria-labelledby')).toBe('admin-nav-heading');
    expect(wrapper.find('#admin-nav-heading').text()).toBe('Admin');

    const links = wrapper.findAll('.admin__link');
    expect(links).toHaveLength(SERVER_SIDEBAR_LABELS.length);
    expect(links.map((l) => l.text())).toEqual(SERVER_SIDEBAR_LABELS);
    // The merged-away surface must not reappear as a second plugin entry.
    expect(links.map((l) => l.text())).not.toContain('Plugin Config');
  });

  it('renders a real Icon component for every link (icon-only, never emoji)', async () => {
    const { wrapper } = await mountAdmin();
    expect(wrapper.findAll('.admin__icon')).toHaveLength(SERVER_SIDEBAR_LABELS.length);
  });

  it('points each sidebar link at its admin page URL', async () => {
    const { wrapper } = await mountAdmin();
    const users = wrapper.findAll('.admin__link').find((l) => l.text() === 'Users')!;
    expect(users.attributes('href')).toBe('/app/admin/users');
  });

  it('renders the open admin page in the content RouterView', async () => {
    const { wrapper } = await mountAdmin();
    expect(wrapper.find('.admin__content .stub-page').text()).toBe('admin-dashboard');
  });

  it('marks the open page link active (aria-current="page") and leaves the rest inactive', async () => {
    const { wrapper } = await mountAdmin();
    const dash = wrapper.findAll('.admin__link').find((l) => l.text() === 'Dashboard')!;
    expect(dash.classes()).toContain('router-link-active');
    expect(dash.attributes('aria-current')).toBe('page');
    const users = wrapper.findAll('.admin__link').find((l) => l.text() === 'Users')!;
    expect(users.attributes('aria-current')).toBeUndefined();
  });

  it('redirects the bare base/admin to the dashboard child rendered inside the layout', async () => {
    const { wrapper, router } = await mountAdmin();
    await router.push('/app/admin');
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('admin-dashboard');
    expect(wrapper.find('.admin__content .stub-page').text()).toBe('admin-dashboard');
  });

  it('reacts to navigation — content + active link follow the route', async () => {
    const { wrapper, router } = await mountAdmin();
    await router.push('/app/admin/users');
    await flushPromises();
    expect(wrapper.find('.admin__content .stub-page').text()).toBe('admin-users');
    const users = wrapper.findAll('.admin__link').find((l) => l.text() === 'Users')!;
    expect(users.classes()).toContain('router-link-active');
  });

  it('honors a custom router base in the link targets', async () => {
    const { wrapper } = await mountAdmin(buildAdminRoutes, '/portal');
    const users = wrapper.findAll('.admin__link').find((l) => l.text() === 'Users')!;
    expect(users.attributes('href')).toBe('/portal/admin/users');
  });
});

describe('AdminLayout — hub set', () => {
  it('renders only the 7 hub admin links, in order', async () => {
    const { wrapper } = await mountAdmin(buildHubAdminRoutes);
    const labels = wrapper.findAll('.admin__link').map((l) => l.text());
    expect(labels).toEqual([
      'Dashboard',
      'Server Traffic',
      'Users',
      'Logs',
      'Settings',
      'Audit Logs',
      'Request Queue',
    ]);
  });

  it('links the hub dashboard + audit logs to their /app/admin/* URLs', async () => {
    const { wrapper } = await mountAdmin(buildHubAdminRoutes);
    const audit = wrapper.findAll('.admin__link').find((l) => l.text() === 'Audit Logs')!;
    expect(audit.attributes('href')).toBe('/app/admin/audit-logs');
    const dash = wrapper.findAll('.admin__link').find((l) => l.text() === 'Dashboard')!;
    expect(dash.attributes('href')).toBe('/app/admin/dashboard');
  });

  it('renders the hub dashboard as the bare-/admin landing page', async () => {
    const { wrapper } = await mountAdmin(buildHubAdminRoutes);
    expect(wrapper.find('.admin__content .stub-page').text()).toBe('admin-hub-dashboard');
  });
});

describe('AdminLayout — UpdateAvailableBanner is mounted ONCE (S76)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** A status with an update available, built through the production parser. */
  function updateAvailableStatus(currentVersion: string, latestVersion: string) {
    return parseCoreUpdateStatus({
      success: true,
      data: {
        currentVersion,
        latestVersion,
        updateAvailable: true,
        checkEnabled: true,
        lastCheckedAt: 1770000000,
        lastError: null,
        updateCommand: 'the-command-the-service-supplied',
      },
    });
  }

  it('renders exactly one banner, inside the content column, for the server set', async () => {
    vi.spyOn(AdminUpdatesApi.prototype, 'getStatus').mockResolvedValue(
      updateAvailableStatus('1.2.2', '1.3.0'),
    );

    const { wrapper } = await mountAdmin();

    expect(wrapper.findAll('.update-banner')).toHaveLength(1);
    expect(wrapper.findAll('.admin__content .update-banner')).toHaveLength(1);
    expect(wrapper.find('.update-banner__versions').text()).toBe(
      'Running 1.2.2 — 1.3.0 is available.',
    );
  });

  it('renders exactly one banner for the hub set too — one component, both consoles', async () => {
    vi.spyOn(AdminUpdatesApi.prototype, 'getStatus').mockResolvedValue(
      updateAvailableStatus('0.5.0', '0.6.0'),
    );

    const { wrapper } = await mountAdmin(buildHubAdminRoutes);

    expect(wrapper.findAll('.update-banner')).toHaveLength(1);
    expect(wrapper.find('.update-banner__versions').text()).toBe(
      'Running 0.5.0 — 0.6.0 is available.',
    );
  });

  it('stays out of the way entirely when the service reports no update', async () => {
    vi.spyOn(AdminUpdatesApi.prototype, 'getStatus').mockResolvedValue(
      parseCoreUpdateStatus({
        success: true,
        data: {
          currentVersion: '1.2.2',
          latestVersion: '1.2.2',
          updateAvailable: false,
          checkEnabled: true,
          lastCheckedAt: 1770000000,
          lastError: null,
          updateCommand: 'the-command-the-service-supplied',
        },
      }),
    );

    const { wrapper } = await mountAdmin();

    expect(wrapper.find('.update-banner').exists()).toBe(false);
    // The sidebar and page content are unaffected either way. The 21 is a
    // literal on purpose — deriving it from the page list the layout itself
    // reads would self-adjust and assert nothing. 22 since the Webhook Logs
    // page joined the server sidebar (re-pinned at CI-regreen 2026-12-05).
    expect(wrapper.findAll('.admin__link')).toHaveLength(22);
    expect(wrapper.find('.admin__content .stub-page').exists()).toBe(true);
  });

  it('keeps the banner ahead of the page content in the DOM order', async () => {
    vi.spyOn(AdminUpdatesApi.prototype, 'getStatus').mockResolvedValue(
      updateAvailableStatus('1.2.2', '1.3.0'),
    );

    const { wrapper } = await mountAdmin();

    const html = wrapper.find('.admin__content').html();
    const bannerAt = html.indexOf('update-banner');
    const pageAt = html.indexOf('stub-page');
    // Both must be PRESENT first: a bare `indexOf(a) < indexOf(b)` is satisfied
    // by `-1 < n`, so deleting the banner outright would leave this green.
    expect(bannerAt).toBeGreaterThan(-1);
    expect(pageAt).toBeGreaterThan(-1);
    expect(bannerAt).toBeLessThan(pageAt);
  });
});

describe('admin.css — no dead :deep() rule (S23)', () => {
  const css = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../admin/admin.css'),
    'utf8',
  );

  it('does not contain a :deep() selector', () => {
    // admin.css is a PLAIN stylesheet imported for its side effect (not a Vue
    // <style scoped> block), so Vue's SFC compiler never transforms `:deep()`.
    // In raw CSS `:deep()` is an invalid functional pseudo-class, which makes
    // the whole selector invalid and the rule dead. It must not reappear.
    expect(css).not.toContain(':deep(');
  });
});
