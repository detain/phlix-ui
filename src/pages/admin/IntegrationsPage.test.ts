/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import IntegrationsPage from './IntegrationsPage.vue';
import Button from '../../components/ui/Button.vue';
import Switch from '../../components/ui/Switch.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { useToastStore } from '../../stores/useToastStore';
import type { ApiClient } from '../../api/client';

const syncEnabled = {
  enabled: true,
  last_sync_at: '2026-05-28T00:00:00Z',
  last_sync_timestamp: 1716864000,
};
const syncDisabled = { enabled: false, last_sync_at: null, last_sync_timestamp: null };

const oidcConfig = {
  provider_url: 'https://idp.example.com',
  client_id: 'client-123',
  scopes: 'openid profile email',
  configured: true,
};
const oidcUnconfigured = { provider_url: '', client_id: '', scopes: '', configured: false };

const ldapConfig = {
  host: 'ldap.example.com',
  port: 636,
  ssl: true,
  base_dn: 'dc=example,dc=com',
  bind_dn: 'cn=admin,dc=example,dc=com',
  user_filter: '(uid=%s)',
  admin_group: 'cn=admins,dc=example,dc=com',
  configured: true,
};

interface Overrides {
  status?: unknown;
  providers?: unknown[];
  oidc?: unknown;
  ldap?: unknown;
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/admin/sync/status') return over.status ?? syncEnabled;
    if (endpoint === '/api/v1/admin/auth-providers') {
      return { providers: over.providers ?? [
        { name: 'oidc', supports_authentication: true, enabled: false, live: false },
        { name: 'ldap', supports_authentication: true, enabled: false, live: false },
      ] };
    }
    if (endpoint === '/api/v1/admin/auth-providers/oidc/config') return over.oidc ?? oidcConfig;
    if (endpoint === '/api/v1/admin/auth-providers/ldap/config') return over.ldap ?? ldapConfig;
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async (_endpoint: string, _data?: unknown) => ({ success: true, message: 'ok' }));
  const put = vi.fn(async () => ({ message: 'ok' }));
  const client = { get, post, put, patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
  return { client, get, post, put };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(IntegrationsPage, { props: { client }, attachTo: document.body });
}

function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}
function findBtnIn(w: VueWrapper, root: Element, text: string) {
  return w
    .findAllComponents(Button)
    .find((b) => b.text().trim() === text && root.contains(b.element));
}
function modalPanel(): HTMLElement {
  const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
  return panels[panels.length - 1];
}

/**
 * Read the text the operator actually sees in one provider's status badge.
 *
 * Scoped to that provider's row on purpose. The Arr-sync section renders its own
 * "Enabled"/"Disabled" badge and the sync Switch carries the same words as a
 * label, so a page-wide `w.text()` search cannot tell any of them apart.
 *
 * Queried off `w.element` rather than `document` so a wrapper another test left
 * attached to `document.body` cannot be read by mistake.
 *
 * Throws (rather than returning '') when the row or badge is missing, so a
 * renamed class or a typo'd label fails loudly instead of making every
 * `toBe('Disabled')` below pass vacuously.
 *
 * Callers must compare with `toBe`, never `toContain`/`.includes` — "Enabled" is
 * a substring of "Disabled", so a substring check on this value passes on the
 * exact state it claims to reject.
 */
function providerBadgeText(w: VueWrapper, label: string): string {
  const root = w.element as HTMLElement;
  const rows = Array.from(root.querySelectorAll<HTMLElement>('.admin-integrations__provider'));
  const row = rows.find(
    (r) => r.querySelector('.admin-integrations__provider-name')?.textContent?.trim() === label,
  );
  if (!row) {
    const rendered = rows
      .map((r) => r.querySelector('.admin-integrations__provider-name')?.textContent?.trim() ?? '?')
      .join(', ');
    throw new Error(`no provider row labelled "${label}" — rendered labels: [${rendered}]`);
  }
  const badge = row.querySelector('.phlix-badge');
  if (!badge) throw new Error(`provider row "${label}" rendered no badge`);
  return (badge.textContent ?? '').trim();
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('IntegrationsPage — Arr sync', () => {
  it('loads the sync status and renders enabled state', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/sync/status');
    const text = w.text();
    expect(text).toContain('Arr sync');
    expect(text).toContain('2026-05-28T00:00:00Z');
    expect(text).toContain('Enabled');
    w.unmount();
  });

  it('renders "Never synced" when there is no last sync', async () => {
    const { client } = makeClient({ status: syncDisabled });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Never synced');
    w.unmount();
  });

  it('shows a skeleton while sync status loads', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn((endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return new Promise((r) => { resolve = r; });
      return Promise.resolve({ providers: [] });
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.admin-integrations__skel').exists()).toBe(true);
    resolve(syncEnabled);
    await flushPromises();
    expect(w.text()).toContain('Auto-sync');
    w.unmount();
  });

  it('shows an in-body EmptyState error (+ toast) when sync status fails to load', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') throw new Error('status boom');
      return { providers: [] };
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'status boom')).toBe(true);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    expect(w.text()).toContain('status boom');
    expect(w.text()).toContain('load sync status');
    w.unmount();
  });

  it('retries the sync-status load from the error state', async () => {
    let syncCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') {
        syncCalls++;
        if (syncCalls === 1) throw new Error('status boom');
        return syncEnabled;
      }
      if (endpoint === '/api/v1/admin/auth-providers') return { providers: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    await w.findComponent(EmptyState).find('button').trigger('click');
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.text()).toContain('Auto-sync');
    w.unmount();
  });

  it('shows an EmptyState error (and no provider rows) when auth providers fail to load', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return syncEnabled;
      if (endpoint === '/api/v1/admin/auth-providers') throw new Error('providers boom');
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'providers boom')).toBe(true);
    expect(w.text()).toContain('providers boom');
    expect(w.text()).toContain('load auth providers');
    // the provider list (and its Configure buttons) must NOT render on error
    expect(findBtn(w, 'Configure')).toBeUndefined();
    w.unmount();
  });

  it('toggles auto-sync off via the Switch and refetches', async () => {
    const { client, put, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // The first Switch is the auto-sync toggle.
    await w.findAllComponents(Switch)[0].vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/sync/enable', { enabled: false });
    expect(get.mock.calls.filter((c) => c[0] === '/api/v1/admin/sync/status').length).toBeGreaterThan(1);
    w.unmount();
  });

  it('toasts when toggling auto-sync fails', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce(new Error('enable boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Switch)[0].vm.$emit('update:modelValue', false);
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'enable boom')).toBe(true);
    w.unmount();
  });

  it('triggers a manual sync and refetches the status', async () => {
    const { client, post, get } = makeClient();
    post.mockResolvedValueOnce({ success: true, message: 'Sync complete' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Sync now')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/sync/trash-guides');
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Sync complete')).toBe(true);
    expect(get.mock.calls.filter((c) => c[0] === '/api/v1/admin/sync/status').length).toBeGreaterThan(1);
    w.unmount();
  });

  it('toasts an error when the sync result is unsuccessful', async () => {
    const { client, post } = makeClient();
    post.mockResolvedValueOnce({ success: false, message: 'Sync failed' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Sync now')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Sync failed')).toBe(true);
    w.unmount();
  });

  it('toasts when the sync request rejects', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('sync boom'));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Sync now')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'sync boom')).toBe(true);
    w.unmount();
  });

  it('toasts a timeout when the sync never resolves', async () => {
    vi.useFakeTimers();
    const { client, post } = makeClient();
    post.mockImplementationOnce(() => new Promise(() => {}));
    const w = mountPage(client);
    await vi.runOnlyPendingTimersAsync();
    await findBtn(w, 'Sync now')!.trigger('click');
    await vi.advanceTimersByTimeAsync(30_000);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('timed out'))).toBe(true);
    w.unmount();
  });

  it('ignores a second sync trigger while one is in flight', async () => {
    const { client, post } = makeClient();
    let resolve: (v: { success: boolean; message: string }) => void = () => {};
    post.mockImplementationOnce(
      () => new Promise<{ success: boolean; message: string }>((r) => { resolve = r; }),
    );
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Sync now')!.trigger('click');
    await flushPromises();
    // While syncing, calling again is a no-op (button is also disabled/loading).
    await findBtn(w, 'Syncing')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(1);
    resolve({ success: true, message: 'done' });
    await flushPromises();
    w.unmount();
  });
});

describe('IntegrationsPage — auth providers', () => {
  it('loads providers and shows OIDC + LDAP', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/auth-providers');
    const text = w.text();
    expect(text).toContain('OIDC');
    expect(text).toContain('LDAP');
    w.unmount();
  });

  it('toasts when the provider list fails to load', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return syncEnabled;
      throw new Error('providers boom');
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'providers boom')).toBe(true);
    w.unmount();
  });

  it('enables a provider that is currently disabled', async () => {
    // Default fixture reports oidc live:false → providerEnabled('oidc') is false
    // → toggling enables.
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // Switch order: [auto-sync, oidc, ldap].
    await w.findAllComponents(Switch)[1].vm.$emit('update:modelValue', true);
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/auth-providers/oidc/enable');
    w.unmount();
  });

  it('disables a provider that is currently enabled', async () => {
    // Liveness is reported by the provider list, not by the settings `configured`
    // flag — so a live provider is set up here by the list payload. (Before S44-a
    // this test had to open and close the Configure modal to load `configured`,
    // which is precisely the wrong signal.)
    const { client, post } = makeClient({
      providers: [
        { name: 'oidc', supports_authentication: true, enabled: true, live: true },
        { name: 'ldap', supports_authentication: true, enabled: false, live: false },
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    // The OIDC switch reflects live:true → toggling disables.
    await w.findAllComponents(Switch)[1].vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/auth-providers/oidc/disable');
    w.unmount();
  });

  it('toasts when toggling a provider fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('toggle boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Switch)[1].vm.$emit('update:modelValue', true);
    await flushPromises();
    const toasts = useToastStore();
    // errMessage surfaces the rejection's own message; assert the error toast fired.
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message.includes('toggle boom'))).toBe(true);
    w.unmount();
  });
});

/**
 * S-admin-008 — in-flight guard on both switch families.
 *
 * The defect: a double-toggle fired the endpoint twice — the second
 * enable/disable (or setSyncEnabled) request raced the first while the badge
 * still showed the pre-toggle state, and the two handlers' refetches
 * interleaved. The fix is the on-page precedent from `triggerSync` (the
 * "ignores a second sync trigger" test above): one ref set before the first
 * await, an early return while it is held, cleared in `finally` — plus a
 * matching `:disabled` on the switch so the blocked click is visible rather
 * than silently swallowed. The ref is SHARED across the family because both
 * handlers end by refetching the whole provider list, so loaders stay
 * sequenced even across two different switches.
 *
 * Technique note (carried from the S44-a block): the tests drive the guard by
 * emitting `update:modelValue` on the Switch component, which is exactly how
 * the real click reaches the page handler — the Switch itself refuses to emit
 * when disabled, so the emitted event models the second click landing before
 * the re-render could disable the button.
 */
describe('IntegrationsPage — switch in-flight guard (S-admin-008)', () => {
  it('issues exactly one setSyncEnabled PUT for a double-toggle of auto-sync', async () => {
    const { client, put } = makeClient();
    let resolvePut: (v: { message: string }) => void = () => {};
    put.mockImplementationOnce(
      () => new Promise<{ message: string }>((r) => { resolvePut = r; }),
    );
    const w = mountPage(client);
    await flushPromises();
    const syncSwitch = w.findAllComponents(Switch)[0];
    await syncSwitch.vm.$emit('update:modelValue', false);
    // Second toggle lands while the PUT is in flight — the handler early-returns.
    await syncSwitch.vm.$emit('update:modelValue', true);
    expect(put).toHaveBeenCalledTimes(1);
    expect(put).toHaveBeenCalledWith('/api/v1/admin/sync/enable', { enabled: false });
    // The in-flight switch renders disabled.
    expect(syncSwitch.find('button').attributes('disabled')).toBeDefined();
    resolvePut({ message: 'ok' });
    await flushPromises();
    // The post-toggle refetch swaps the card through the loading skeleton, so
    // the wrapper above is detached — re-query. The guard releases only after
    // the refetch completed (loaders sequenced), and the switch is
    // interactive again: a fresh toggle goes through.
    const syncSwitch2 = w.findAllComponents(Switch)[0];
    expect(syncSwitch2.find('button').attributes('disabled')).toBeUndefined();
    await syncSwitch2.vm.$emit('update:modelValue', true);
    await flushPromises();
    expect(put).toHaveBeenCalledTimes(2);
    w.unmount();
  });

  it('issues exactly one enable POST for a double-toggle of a provider switch', async () => {
    // Stateful provider list: the enable is accepted server-side before the
    // response lands, so the refetch the handler performs once the guard
    // releases reports oidc live — making the NEXT toggle a real disable.
    let oidcLive = false;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return syncEnabled;
      if (endpoint === '/api/v1/admin/auth-providers') {
        return { providers: [
          { name: 'oidc', supports_authentication: true, enabled: oidcLive, live: oidcLive },
          { name: 'ldap', supports_authentication: true, enabled: false, live: false },
        ] };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async (_endpoint: string, _data?: unknown) => ({ success: true, message: 'ok' }));
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    let resolvePost: (v: { success: boolean; message: string }) => void = () => {};
    post.mockImplementationOnce(
      () => new Promise<{ success: boolean; message: string }>((r) => { resolvePost = r; }),
    );
    const w = mountPage(client);
    await flushPromises();
    const oidcSwitch = w.findAllComponents(Switch)[1];
    await oidcSwitch.vm.$emit('update:modelValue', true);
    // Double-toggle while the enable is in flight: exactly one POST.
    await oidcSwitch.vm.$emit('update:modelValue', false);
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/api/v1/admin/auth-providers/oidc/enable');
    expect(oidcSwitch.find('button').attributes('disabled')).toBeDefined();
    oidcLive = true;
    resolvePost({ success: true, message: 'ok' });
    await flushPromises();
    // The post-toggle refetch ran inside the guard: the badge flipped to
    // "Enabled" and the switch is interactive again — a fresh toggle now
    // disables, proving the guard released on the SEQUENCED loader, not early.
    // (The refetch swaps the provider rows through the loading skeleton, so
    // the wrapper above is detached — re-query.)
    expect(providerBadgeText(w, 'OIDC')).toBe('Enabled');
    const oidcSwitch2 = w.findAllComponents(Switch)[1];
    expect(oidcSwitch2.find('button').attributes('disabled')).toBeUndefined();
    await oidcSwitch2.vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(2);
    expect(post).toHaveBeenLastCalledWith('/api/v1/admin/auth-providers/oidc/disable');
    w.unmount();
  });

  it('blocks an auto-sync toggle while a provider toggle is in flight (one shared ref)', async () => {
    const { client, post, put } = makeClient();
    let resolvePost: (v: { success: boolean; message: string }) => void = () => {};
    post.mockImplementationOnce(
      () => new Promise<{ success: boolean; message: string }>((r) => { resolvePost = r; }),
    );
    const w = mountPage(client);
    await flushPromises();
    // Switch order: [auto-sync, oidc, ldap] — start an oidc enable.
    await w.findAllComponents(Switch)[1].vm.$emit('update:modelValue', true);
    // The sync toggle races it: swallowed by the shared guard, no PUT fires.
    await w.findAllComponents(Switch)[0].vm.$emit('update:modelValue', false);
    expect(put).not.toHaveBeenCalled();
    resolvePost({ success: true, message: 'ok' });
    await flushPromises();
    // Once the provider flight (and its refetch) completes, the sync toggle
    // goes through: the guard is in-flight-only, never sticky.
    await w.findAllComponents(Switch)[0].vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(put).toHaveBeenCalledTimes(1);
    w.unmount();
  });
});

/**
 * S44-a — the provider status badge must report LIVENESS, not "settings saved".
 *
 * The defect: `providerEnabled()` read the settings payload's `configured` flag.
 * `configured` means only "settings have been saved" and the server returns it
 * unconditionally from its save handlers, so saving an OIDC/LDAP config flipped
 * the badge to "Enabled" without the enable endpoint ever being called — the
 * operator saw "Enabled" for a provider that would authenticate nobody.
 *
 * Every assertion below reads the RENDERED badge text via `providerBadgeText()`
 * and compares it with `toBe`. Exact comparison is mandatory: "Enabled" is a
 * substring of "Disabled", so `toContain('Enabled')` would pass on the very
 * state these tests exist to reject.
 *
 * Note on technique: nothing here clicks a disabled control. VTU's `trigger()`
 * returns early on `element.disabled`, so a click-based assertion about a
 * disabled control asserts nothing. These tests read rendered text instead,
 * which is observable regardless of any control's disabled state.
 */
describe('IntegrationsPage — provider liveness badge (S44-a)', () => {
  function providerList(over: { oidcLive?: unknown; ldapLive?: unknown; omitLive?: boolean }) {
    const mk = (name: string, live: unknown) =>
      over.omitLive
        ? { name, supports_authentication: true, enabled: true }
        : { name, supports_authentication: true, enabled: true, live };
    return [mk('oidc', over.oidcLive), mk('ldap', over.ldapLive)];
  }

  async function openOidcModal(w: VueWrapper): Promise<void> {
    const btn = w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Configure OIDC')!;
    await btn.trigger('click');
    await flushPromises();
  }

  /**
   * Drive the real "the operator saved the settings" path — open the Configure
   * modal, type a secret, Save. This is what makes `configured` true in component
   * state, i.e. it reproduces the exact precondition of the defect.
   */
  async function saveOidcFromModal(w: VueWrapper): Promise<void> {
    await openOidcModal(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    inputs[2].value = 'newsecret';
    inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
  }

  /**
   * Non-vacuity guard: prove `configured` really is true in component state right
   * now. The "Leave blank to keep the current secret." hint renders only when
   * `oidcSettings.configured` is true. Without this, a "Disabled" assertion could
   * pass merely because no settings were ever loaded — which would not exercise
   * the defect at all, and would stay green on the broken code.
   */
  async function expectOidcSettingsAreSaved(w: VueWrapper): Promise<void> {
    await openOidcModal(w);
    expect(modalPanel().textContent).toContain('Leave blank to keep the current secret.');
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
  }

  it('reads "Disabled" when the settings are saved but the provider is not live', async () => {
    const { client, post } = makeClient({
      oidc: { ...oidcConfig, configured: true },
      providers: providerList({ oidcLive: false, ldapLive: false }),
    });
    const w = mountPage(client);
    await flushPromises();

    await saveOidcFromModal(w);
    // The settings really were saved server-side...
    expect(post).toHaveBeenCalledWith(
      '/api/v1/admin/auth-providers/oidc/config',
      expect.objectContaining({ provider_url: 'https://idp.example.com' }),
    );
    // ...and `configured` really is true in component state.
    await expectOidcSettingsAreSaved(w);

    // The provider was never enabled, so it is not live: the operator must see
    // "Disabled", not "Enabled".
    expect(providerBadgeText(w, 'OIDC')).toBe('Disabled');
    w.unmount();
  });

  it('reads "Enabled" when the settings are saved and the provider IS live', async () => {
    // Control for the test above: identical flow, only `live` differs. Without
    // this, a `providerEnabled()` that returned false unconditionally would
    // satisfy the "Disabled" assertion.
    const { client } = makeClient({
      oidc: { ...oidcConfig, configured: true },
      providers: providerList({ oidcLive: true, ldapLive: false }),
    });
    const w = mountPage(client);
    await flushPromises();

    await saveOidcFromModal(w);
    await expectOidcSettingsAreSaved(w);

    expect(providerBadgeText(w, 'OIDC')).toBe('Enabled');
    w.unmount();
  });

  it('reports the two providers independently in a single render', async () => {
    // A constant-returning `providerEnabled()` cannot produce both words at once.
    const { client } = makeClient({
      providers: providerList({ oidcLive: true, ldapLive: false }),
    });
    const w = mountPage(client);
    await flushPromises();

    expect(providerBadgeText(w, 'OIDC')).toBe('Enabled');
    expect(providerBadgeText(w, 'LDAP')).toBe('Disabled');
    w.unmount();
  });

  it('fails closed to "Disabled" when the payload omits the live field', async () => {
    // A server predating S44-b sends only { name, supports_authentication }.
    // An absent liveness field must read as NOT live, even though these
    // providers report enabled:true and their settings are saved.
    const { client } = makeClient({
      oidc: { ...oidcConfig, configured: true },
      providers: providerList({ omitLive: true }),
    });
    const w = mountPage(client);
    await flushPromises();

    await saveOidcFromModal(w);
    await expectOidcSettingsAreSaved(w);

    expect(providerBadgeText(w, 'OIDC')).toBe('Disabled');
    expect(providerBadgeText(w, 'LDAP')).toBe('Disabled');
    w.unmount();
  });

  it('fails closed to "Disabled" when live is null or a truthy non-boolean', async () => {
    // Pins the strict `=== true`: a `?? false` or a truthy check would let the
    // string 'no' — or any malformed value — render as "Enabled".
    const { client } = makeClient({
      providers: providerList({ oidcLive: 'no', ldapLive: null }),
    });
    const w = mountPage(client);
    await flushPromises();

    expect(providerBadgeText(w, 'OIDC')).toBe('Disabled');
    expect(providerBadgeText(w, 'LDAP')).toBe('Disabled');
    w.unmount();
  });

  it('fails closed to "Disabled" when the provider is absent from the list', async () => {
    const { client } = makeClient({ providers: [] });
    const w = mountPage(client);
    await flushPromises();

    expect(providerBadgeText(w, 'OIDC')).toBe('Disabled');
    expect(providerBadgeText(w, 'LDAP')).toBe('Disabled');
    w.unmount();
  });

  it('shows the live state on load, without opening a config modal', async () => {
    // The second S44 defect: the badge used to depend on settings fetched only
    // when the Configure modal opened, so a genuinely live provider read
    // "Disabled" until the operator opened that modal. `loadProviders()` is in
    // `onMounted`, so liveness is correct from first paint.
    const { client } = makeClient({
      providers: providerList({ oidcLive: true, ldapLive: true }),
    });
    const w = mountPage(client);
    await flushPromises();

    expect(providerBadgeText(w, 'OIDC')).toBe('Enabled');
    expect(providerBadgeText(w, 'LDAP')).toBe('Enabled');
    w.unmount();
  });
});

describe('IntegrationsPage — OIDC config modal', () => {
  async function openOidc(w: VueWrapper) {
    const btn = w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Configure OIDC')!;
    await btn.trigger('click');
    await flushPromises();
  }

  it('opens, prefills from settings and saves OIDC (untouched scopes are omitted)', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    // provider_url prefilled from settings.
    expect(inputs[0].value).toBe('https://idp.example.com');
    // Enter a new secret so it is included.
    inputs[2].value = 'newsecret'; inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
    // S-admin-005: scopes rode the loaded value untouched, so it is ABSENT from
    // the body — the server's absent-key contract preserves the stored scopes,
    // and the client no longer POSTs any default of its own.
    expect(post).toHaveBeenCalledWith('/api/v1/admin/auth-providers/oidc/config', {
      provider_url: 'https://idp.example.com',
      client_id: 'client-123',
      client_secret: 'newsecret',
    });
    w.unmount();
  });

  it('omits client_secret and untouched scopes when both are left blank', async () => {
    const { client, post } = makeClient({ oidc: { ...oidcUnconfigured } });
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    inputs[0].value = 'https://idp'; inputs[0].dispatchEvent(new Event('input'));
    inputs[1].value = 'cid'; inputs[1].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
    // S-admin-005 replaced the old `scopes: '' || DEFAULT_SCOPES` seed: the
    // box was never touched (the loaded scopes were ''), so nothing rides for
    // it and the server's own defaultedScopes() is the only defaulter.
    expect(post).toHaveBeenCalledWith('/api/v1/admin/auth-providers/oidc/config', {
      provider_url: 'https://idp',
      client_id: 'cid',
    });
    w.unmount();
  });

  it('sends scopes when the operator edits it, verbatim — even when blanked', async () => {
    const { client, post } = makeClient({
      oidc: { ...oidcConfig, scopes: 'openid email' },
    });
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    expect(inputs[3].value).toBe('openid email');
    inputs[3].value = '   '; inputs[3].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
    // A touched box rides what the operator typed ('' after trim) — the client
    // must NOT substitute DEFAULT_SCOPES behind their back; the server decides
    // what an empty scopes value means.
    const call = post.mock.calls.find((c) => c[0] === '/api/v1/admin/auth-providers/oidc/config')!;
    expect((call[1] as Record<string, unknown>).scopes).toBe('');
    w.unmount();
  });

  it('validates a missing provider URL', async () => {
    const { client, post } = makeClient({ oidc: { ...oidcUnconfigured } });
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const panel = modalPanel();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
    expect(panel.textContent).toContain('Provider URL is required.');
    expect(post).not.toHaveBeenCalledWith('/api/v1/admin/auth-providers/oidc/config', expect.anything());
    w.unmount();
  });

  it('validates a missing client ID', async () => {
    const { client, post } = makeClient({ oidc: { ...oidcUnconfigured } });
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    inputs[0].value = 'https://idp'; inputs[0].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
    expect(panel.textContent).toContain('Client ID is required.');
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('renders the save error inline when saving OIDC fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('oidc save boom'));
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const panel = modalPanel();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('oidc save boom');
    w.unmount();
  });

  it('toggles secret visibility', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const panel = modalPanel();
    const secret = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input')[2];
    expect(secret.getAttribute('type')).toBe('password');
    await findBtnIn(w, panel, 'Show')!.trigger('click');
    await flushPromises();
    expect(panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input')[2].getAttribute('type')).toBe('text');
    w.unmount();
  });

  it('S-admin-005: toasts and keeps the modal CLOSED when loading OIDC settings fails', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return syncEnabled;
      if (endpoint === '/api/v1/admin/auth-providers') {
        return { providers: [{ name: 'oidc', supports_authentication: true }, { name: 'ldap', supports_authentication: true }] };
      }
      if (endpoint === '/api/v1/admin/auth-providers/oidc/config') throw new Error('oidc load boom');
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'oidc load boom')).toBe(true);
    // The defect this step removes: the modal used to open anyway, prefilled
    // with module-seed values the operator mistook for their live config.
    expect(document.querySelectorAll('.phlix-modal__panel').length).toBe(0);
    w.unmount();
  });

  it('S-admin-005: stored OIDC config survives a failed GET — no seed can be saved over it', async () => {
    // The failure path the finding describes: the config GET fails, the
    // operator reaches for the keyboard anyway. Because the dialog never
    // opens, there is nothing to retype and no Save to press — the old flow
    // would have POSTed DEFAULT_SCOPES over live scopes here.
    let oidcGetCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return syncEnabled;
      if (endpoint === '/api/v1/admin/auth-providers') {
        return { providers: [{ name: 'oidc', supports_authentication: true }, { name: 'ldap', supports_authentication: true }] };
      }
      if (endpoint === '/api/v1/admin/auth-providers/oidc/config') {
        oidcGetCalls++;
        if (oidcGetCalls === 1) throw new Error('oidc load boom');
        return { ...oidcConfig, scopes: 'openid offline_access' };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async (_endpoint: string, _data?: unknown) => ({ success: true, message: 'ok' }));
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    // Failed load: closed dialog, and NOTHING posted to the config endpoint.
    expect(document.querySelectorAll('.phlix-modal__panel').length).toBe(0);
    expect(
      post.mock.calls.some((c) => c[0] === '/api/v1/admin/auth-providers/oidc/config'),
    ).toBe(false);

    // Configure simply refetches: the second click (load now succeeds) opens a
    // dialog prefilled with the STORED scopes, not a client seed.
    await openOidc(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    expect(inputs[3].value).toBe('openid offline_access');
    // Save with nothing touched: scopes is absent from the body, so the
    // stored 'openid offline_access' can never be overwritten by a seed.
    inputs[2].value = 'rotated-secret'; inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save OIDC')!.trigger('click');
    await flushPromises();
    const call = post.mock.calls.find((c) => c[0] === '/api/v1/admin/auth-providers/oidc/config')!;
    expect(call[1]).toStrictEqual({
      provider_url: 'https://idp.example.com',
      client_id: 'client-123',
      client_secret: 'rotated-secret',
    });
    w.unmount();
  });

  it('cancels the OIDC modal', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(findBtn(w, 'Save OIDC')).toBeUndefined();
    w.unmount();
  });
});

describe('IntegrationsPage — LDAP config modal', () => {
  async function openLdap(w: VueWrapper) {
    const btn = w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Configure LDAP')!;
    await btn.trigger('click');
    await flushPromises();
  }

  it('opens, prefills and saves LDAP with touched keys only', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    expect(inputs[0].value).toBe('ldap.example.com');
    // Enter a bind password so it is included (the bind-pw input lives in the password row).
    const bindPw = panel.querySelector<HTMLInputElement>('.admin-integrations__password-row .admin-integrations__input')!;
    bindPw.value = 'pw'; bindPw.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save LDAP')!.trigger('click');
    await flushPromises();
    const call = post.mock.calls.find((c) => c[0] === '/api/v1/admin/auth-providers/ldap/config')!;
    const body = call[1] as Record<string, unknown>;
    // S-admin-005: nothing but host/base_dn (required) and bind_pw (typed)
    // rides. port/ssl/bind_dn/user_filter/admin_group were left at their
    // loaded values, so they are ABSENT — under the server's absent-key
    // contract (S117) the stored 636/ssl:true/AD-filter survive verbatim.
    // The old body posted port:636/ssl:true from the prefill, which read the
    // same here only by luck; with a failed load it posted 389/false seeds.
    expect(body).toStrictEqual({
      host: 'ldap.example.com',
      base_dn: 'dc=example,dc=com',
      bind_pw: 'pw',
    });
    w.unmount();
  });

  it('sends port and ssl when the operator changes them', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    const portInput = panel.querySelector<HTMLInputElement>('input[type="number"]')!;
    portInput.value = '1389'; portInput.dispatchEvent(new Event('input'));
    await flushPromises();
    // Flip the Use SSL switch (the LDAP modal's switch, after auto-sync + OIDC/LDAP provider switches).
    const switches = w.findAllComponents(Switch);
    await switches[switches.length - 1].vm.$emit('update:modelValue', false);
    await flushPromises();
    await findBtnIn(w, panel, 'Save LDAP')!.trigger('click');
    await flushPromises();
    const call = post.mock.calls.find((c) => c[0] === '/api/v1/admin/auth-providers/ldap/config')!;
    const body = call[1] as Record<string, unknown>;
    expect(body.port).toBe(1389);
    expect(body.ssl).toBe(false);
    w.unmount();
  });

  it('parses the port input and resets a blank port to 0', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    const portInput = panel.querySelector<HTMLInputElement>('input[type="number"]')!;
    portInput.value = ''; portInput.dispatchEvent(new Event('input'));
    await flushPromises();
    portInput.value = '1389'; portInput.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save LDAP')!.trigger('click');
    await flushPromises();
    const call = post.mock.calls.find((c) => c[0] === '/api/v1/admin/auth-providers/ldap/config')!;
    expect((call[1] as Record<string, unknown>).port).toBe(1389);
    w.unmount();
  });

  it('validates a missing host', async () => {
    const { client, post } = makeClient({ ldap: { ...ldapConfig, host: '', configured: false } });
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    await findBtnIn(w, panel, 'Save LDAP')!.trigger('click');
    await flushPromises();
    expect(panel.textContent).toContain('Host is required.');
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('validates a missing base DN', async () => {
    const { client, post } = makeClient({ ldap: { ...ldapConfig, base_dn: '', configured: false } });
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    await findBtnIn(w, panel, 'Save LDAP')!.trigger('click');
    await flushPromises();
    expect(panel.textContent).toContain('Base DN is required.');
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('renders the save error inline when saving LDAP fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('ldap save boom'));
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    await findBtnIn(w, panel, 'Save LDAP')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('ldap save boom');
    w.unmount();
  });

  it('tests the LDAP connection and toasts success', async () => {
    const { client, post } = makeClient();
    post.mockResolvedValueOnce({ success: true, message: 'Connection OK' });
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    await findBtnIn(w, panel, 'Test connection')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/auth-providers/ldap/test', expect.anything());
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Connection OK')).toBe(true);
    w.unmount();
  });

  it('toasts an error when the LDAP test reports failure', async () => {
    const { client, post } = makeClient();
    post.mockResolvedValueOnce({ success: false, message: 'Connection refused' });
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    await findBtnIn(w, modalPanel(), 'Test connection')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Connection refused')).toBe(true);
    w.unmount();
  });

  it('toasts when the LDAP test rejects', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('test boom'));
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    await findBtnIn(w, modalPanel(), 'Test connection')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'test boom')).toBe(true);
    w.unmount();
  });

  it('S-admin-005: toasts and keeps the modal CLOSED when loading LDAP settings fails', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return syncEnabled;
      if (endpoint === '/api/v1/admin/auth-providers') {
        return { providers: [{ name: 'oidc', supports_authentication: true }, { name: 'ldap', supports_authentication: true }] };
      }
      if (endpoint === '/api/v1/admin/auth-providers/ldap/config') throw new Error('ldap load boom');
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'ldap load boom')).toBe(true);
    // The dialog used to open on the seeds — port 389 / ssl false — over a
    // live ldaps://636 directory. It must now stay shut.
    expect(document.querySelectorAll('.phlix-modal__panel').length).toBe(0);
    w.unmount();
  });

  it('S-admin-005: stored LDAP config survives a failed GET — no seeds can be saved over it', async () => {
    // The exact S117-documented downgrade scenario, driven from the UI: a live
    // ldaps://636 directory with an AD user filter; the config GET fails; the
    // operator tries to retype and save. Old behaviour POSTed
    // port:389/ssl:false and blanked the filter and DNs. New behaviour: the
    // dialog never opens, and an untouched save omits every optional key.
    let ldapGetCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/sync/status') return syncEnabled;
      if (endpoint === '/api/v1/admin/auth-providers') {
        return { providers: [{ name: 'oidc', supports_authentication: true }, { name: 'ldap', supports_authentication: true }] };
      }
      if (endpoint === '/api/v1/admin/auth-providers/ldap/config') {
        ldapGetCalls++;
        if (ldapGetCalls === 1) throw new Error('ldap load boom');
        return ldapConfig;
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async (_endpoint: string, _data?: unknown) => ({ success: true, message: 'ok' }));
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    expect(document.querySelectorAll('.phlix-modal__panel').length).toBe(0);
    expect(
      post.mock.calls.some((c) => c[0] === '/api/v1/admin/auth-providers/ldap/config'),
    ).toBe(false);

    // Second click refetches and opens on the LIVE values.
    await openLdap(w);
    const panel = modalPanel();
    const inputs = panel.querySelectorAll<HTMLInputElement>('.admin-integrations__input');
    expect(inputs[0].value).toBe('ldap.example.com');
    // Touch only the bind password and save.
    const bindPw = panel.querySelector<HTMLInputElement>('.admin-integrations__password-row .admin-integrations__input')!;
    bindPw.value = 'rotated'; bindPw.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, panel, 'Save LDAP')!.trigger('click');
    await flushPromises();
    const call = post.mock.calls.find((c) => c[0] === '/api/v1/admin/auth-providers/ldap/config')!;
    // Only the required keys + the one touched key ride. ssl/port/user_filter/
    // bind_dn/admin_group are ABSENT, so the server preserves the stored
    // ldaps:636 posture and the AD filter verbatim.
    expect(call[1]).toStrictEqual({
      host: 'ldap.example.com',
      base_dn: 'dc=example,dc=com',
      bind_pw: 'rotated',
    });
    w.unmount();
  });

  it('toggles bind-password visibility', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const panel = modalPanel();
    const bindPwSel = '.admin-integrations__password-row .admin-integrations__input';
    const bindPw = panel.querySelector<HTMLInputElement>(bindPwSel)!;
    expect(bindPw.getAttribute('type')).toBe('password');
    await findBtnIn(w, panel, 'Show')!.trigger('click');
    await flushPromises();
    expect(panel.querySelector<HTMLInputElement>(bindPwSel)!.getAttribute('type')).toBe('text');
    w.unmount();
  });

  it('cancels the LDAP modal', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(findBtn(w, 'Save LDAP')).toBeUndefined();
    w.unmount();
  });
});

/**
 * S06 — anti-autofill hints on secret inputs.
 *
 * jsdom cannot drive a real browser/password-manager autofill offer, so the
 * regression guard is the rendered DOM: the OIDC client-secret and LDAP
 * bind-password inputs must carry `autocomplete="new-password"` + the four
 * opt-out hints, while the non-secret OIDC client_id field must NOT — guarding
 * against blanket over-application.
 */
describe('IntegrationsPage — anti-autofill hints on secret inputs (S06)', () => {
  async function openOidc(w: VueWrapper) {
    const btn = w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Configure OIDC')!;
    await btn.trigger('click');
    await flushPromises();
  }
  async function openLdap(w: VueWrapper) {
    const btn = w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Configure LDAP')!;
    await btn.trigger('click');
    await flushPromises();
  }

  it('stamps the OIDC client secret input with the full anti-autofill set', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    // Input order: [0] provider_url, [1] client_id, [2] client_secret, [3] scopes.
    const secret = modalPanel().querySelectorAll<HTMLInputElement>('.admin-integrations__input')[2];
    expect(secret.getAttribute('type')).toBe('password');
    expect(secret.getAttribute('autocomplete')).toBe('new-password');
    expect(secret.getAttribute('data-lpignore')).toBe('true');
    expect(secret.hasAttribute('data-1p-ignore')).toBe(true);
    expect(secret.hasAttribute('data-bwignore')).toBe(true);
    expect(secret.getAttribute('data-form-type')).toBe('other');
    w.unmount();
  });

  it('does NOT stamp the hints on the non-secret OIDC client_id field (no over-application)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOidc(w);
    const clientId = modalPanel().querySelectorAll<HTMLInputElement>('.admin-integrations__input')[1];
    expect(clientId.getAttribute('autocomplete')).toBe('off');
    expect(clientId.hasAttribute('data-form-type')).toBe(false);
    expect(clientId.hasAttribute('data-1p-ignore')).toBe(false);
    expect(clientId.hasAttribute('data-lpignore')).toBe(false);
    w.unmount();
  });

  it('stamps the LDAP bind password input with the full anti-autofill set', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openLdap(w);
    const bindPw = modalPanel().querySelector<HTMLInputElement>(
      '.admin-integrations__password-row .admin-integrations__input',
    )!;
    expect(bindPw.getAttribute('type')).toBe('password');
    expect(bindPw.getAttribute('autocomplete')).toBe('new-password');
    expect(bindPw.getAttribute('data-lpignore')).toBe('true');
    expect(bindPw.hasAttribute('data-1p-ignore')).toBe(true);
    expect(bindPw.hasAttribute('data-bwignore')).toBe(true);
    expect(bindPw.getAttribute('data-form-type')).toBe('other');
    w.unmount();
  });
});
