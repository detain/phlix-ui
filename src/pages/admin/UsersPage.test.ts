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
import UsersPage from './UsersPage.vue';
import Button from '../../components/ui/Button.vue';
import Switch from '../../components/ui/Switch.vue';
import Select from '../../components/ui/Select.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { useToastStore } from '../../stores/useToastStore';
import type { ApiClient } from '../../api/client';

const userA = {
  id: 1,
  username: 'alice',
  email: 'alice@example.com',
  is_admin: 1 as const,
  status: 'active' as const,
  created_at: '2026-05-27T00:00:00Z',
  updated_at: '2026-05-27T00:00:00Z',
};
const userB = {
  id: 2,
  username: 'bob',
  email: 'bob@example.com',
  is_admin: 0 as const,
  status: 'active' as const,
  created_at: '2026-05-26T00:00:00Z',
  updated_at: '2026-05-26T00:00:00Z',
};
const userPending = {
  id: 3,
  username: 'carol',
  email: 'carol@example.com',
  is_admin: 0 as const,
  status: 'pending' as const,
  created_at: '2026-05-25T00:00:00Z',
  updated_at: '2026-05-25T00:00:00Z',
};
const userDisabled = {
  id: 4,
  username: 'dave',
  email: 'dave@example.com',
  is_admin: 0 as const,
  status: 'disabled' as const,
  created_at: '2026-05-24T00:00:00Z',
  updated_at: '2026-05-24T00:00:00Z',
};
const profileNoPin = {
  id: 7,
  user_id: 1,
  name: 'Kids',
  pin_hash: null,
  // Honest hydrated wire (phlix-ui-once-001): `rating` is the lossy 0-7 rank
  // (PG → 2); the authoritative string rides in `settings.content_rating`.
  rating: 2,
  settings: {
    content_rating: 'PG',
    pin_required_for_admin: false,
    max_daily_watch_time: 0,
    allow_unrated: false,
  },
  created_at: '2026-05-27T00:00:00Z',
};
const profileWithPin = { ...profileNoPin, id: 8, name: 'Adults', pin_hash: 'x' as unknown as null };

/** A relay bandwidth rollup for user 1 (100 GiB down cap, 3 streams, 5 Mbps throttle). */
const bandwidthA = {
  user_id: 'u-1',
  bytes_in: 2048,
  bytes_out: 512,
  quota_bytes_in: 107374182400, // 100 GiB
  quota_bytes_out: 0,
  max_concurrent_streams: 3,
  throttle_bps: 5000000,
};

interface Overrides {
  users?: unknown[];
  profiles?: unknown[];
  bandwidth?: unknown;
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    // S-ui-admin-28: the page now requests a server-side window
    // (`?limit=&offset=`) and fetches the approval queue by status
    // (`?status=pending`). This double emulates the controller's modes:
    // status filter → matching rows only (legacy envelope); window keys →
    // a slice standing in for the server's ORDER BY username,id window with
    // echoed pagination. The real ORDER BY/total live in the server
    // (phlix-server 7c78e57a); what is under test here is the CLIENT's
    // consumption of both shapes.
    const [path, qs] = endpoint.split('?');
    if (path === '/api/v1/admin/users') {
      const params = new URLSearchParams(qs ?? '');
      const all = (over.users ?? [userA, userB]) as Array<{ status?: string }>;
      const status = params.get('status');
      if (status) return { users: all.filter((u) => u.status === status) };
      if (params.has('limit') || params.has('offset')) {
        const limit = Number(params.get('limit') ?? all.length);
        const offset = Number(params.get('offset') ?? 0);
        const window = all.slice(offset, offset + limit);
        return {
          users: window,
          pagination: { limit, offset, total: all.length, count: window.length },
        };
      }
      return { users: all };
    }
    // `[^/]+`, not `\d+` (S209): `users.id` is `CHAR(36)`, so a mock that only
    // matches digits would throw `unexpected GET` for a real id — the harness
    // itself would then be asserting the numeric assumption this step removed.
    if (/\/api\/v1\/admin\/users\/[^/]+\/profiles$/.test(endpoint)) {
      return { profiles: over.profiles ?? [profileNoPin, profileWithPin] };
    }
    if (/\/api\/v1\/admin\/users\/[^/]+\/bandwidth$/.test(endpoint)) {
      return over.bandwidth ?? bandwidthA;
    }
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async () => ({ message: 'ok', user_id: 99, profile_id: 99, new_password: 'NewPass12' }));
  const put = vi.fn(async () => ({ message: 'ok' }));
  const del = vi.fn(async () => ({ message: 'ok' }));
  const client = { get, post, put, patch: vi.fn(), delete: del } as unknown as ApiClient;
  return { client, get, post, put, del };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(UsersPage, { props: { client }, attachTo: document.body });
}

/** Mount as the HUB app so the hub-only Relay control renders (`phlixConfig.app === 'hub'`). */
function mountHubPage(client: ApiClient): VueWrapper {
  return mount(UsersPage, {
    props: { client },
    attachTo: document.body,
    global: { provide: { phlixConfig: { app: 'hub' } } },
  });
}

/** Find a Button by its (trimmed) text. */
function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

/**
 * Find a Button by its trimmed text but only among those whose root element is
 * inside `root` (a teleported modal panel / subform). Modal content teleports to
 * `document.body`, so several buttons can share the same label (e.g. a row's
 * "Delete" and the confirm modal's "Delete"); scope to the right container.
 */
function findBtnIn(w: VueWrapper, root: Element, text: string) {
  return w
    .findAllComponents(Button)
    .find((b) => b.text().trim() === text && root.contains(b.element));
}

/** The currently-open modal panel teleported to body. */
function modalPanel(): HTMLElement {
  const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
  return panels[panels.length - 1];
}

/** R13-09: texts of the per-field inline validation errors currently rendered. */
function fieldErrorTexts(root: ParentNode = document): string[] {
  return Array.from(root.querySelectorAll('.admin-users__field-error')).map(
    (e) => e.textContent ?? '',
  );
}

/**
 * Fire a form's submit event directly. jsdom 29 enforces native constraint
 * validation on submit-button clicks — this bypasses it to exercise the JS
 * gate itself (the SAME submitUserForm/submitRelay path Enter/Save use).
 */
function submitViaEvent(formId: string): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) throw new Error(`missing form #${formId}`);
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('Admin UsersPage — list', () => {
  it('loads and renders the user rows', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // S-ui-admin-28: the list is a server window (both keys sent — their
    // presence is the server's mode switch) and the approval queue is fetched
    // by status; both requests are part of one load.
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users?limit=50&offset=0');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users?status=pending');
    const text = w.text();
    expect(text).toContain('alice');
    expect(text).toContain('bob@example.com');
    expect(text).toContain('Admin');
    expect(text).toContain('User');
    w.unmount();
  });

  it('shows a skeleton while loading then the table', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn((endpoint: string) =>
      // The status-queue leg resolves immediately; only the WINDOW leg is
      // deferred, so `resolve` controls the table render (S-ui-admin-28:
      // loadUsers now fires both requests per load).
      endpoint.includes('status=')
        ? Promise.resolve({ users: [] })
        : new Promise((r) => { resolve = r; }),
    );
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.admin-users__skel').exists()).toBe(true);
    resolve({ users: [userA] });
    await flushPromises();
    expect(w.find('table').exists()).toBe(true);
    w.unmount();
  });

  it('shows an empty state when there are no users', async () => {
    const { client } = makeClient({ users: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No users yet');
    w.unmount();
  });

  it('shows an in-body error state (+ toast) when the user list fails to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('boom'));
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    // R5.3d.1: the load failure renders an in-body EmptyState (error + Retry)
    // instead of the misleading "No users yet", and still fires a toast.
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toContain('load users');
    expect(w.text()).toContain('boom');
    expect(w.text()).not.toContain('No users yet');
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(true);
    w.unmount();
  });

  it('retries the user list load from the error state', async () => {
    // S-ui-admin-28: one load = window GET + status-queue GET. The window leg
    // fails once (boom), succeeds after; the queue leg always resolves, so the
    // retry click reloads the current page cleanly into the table.
    let first = true;
    const get = vi.fn(async (endpoint: string) => {
      const [path, qs] = endpoint.split('?');
      if (path === '/api/v1/admin/users' && (qs ?? '').includes('limit')) {
        if (first) {
          first = false;
          throw new Error('boom');
        }
        return { users: [userA], pagination: { limit: 50, offset: 0, total: 1, count: 1 } };
      }
      if (path === '/api/v1/admin/users') return { users: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    await w.findComponent(EmptyState).find('button').trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledTimes(4);
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.find('table').exists()).toBe(true);
    expect(w.text()).toContain('alice');
    w.unmount();
  });
});

describe('Admin UsersPage — create / edit / delete', () => {
  it('creates a user via the modal form', async () => {
    const { client, post, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    const inputs = document.querySelectorAll<HTMLInputElement>('.admin-users__input');
    inputs[0].value = 'carol'; inputs[0].dispatchEvent(new Event('input'));
    inputs[1].value = 'carol@example.com'; inputs[1].dispatchEvent(new Event('input'));
    inputs[2].value = 'password1'; inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtn(w, 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users', {
      username: 'carol',
      email: 'carol@example.com',
      password: 'password1',
      is_admin: false,
    });
    // Refetches the list after the mutation.
    expect(get.mock.calls.filter((c) => c[0].split('?')[0] === '/api/v1/admin/users').length).toBeGreaterThan(1);
    w.unmount();
  });

  it('rejects a too-short password on create', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    const inputs = document.querySelectorAll<HTMLInputElement>('.admin-users__input');
    inputs[0].value = 'carol'; inputs[0].dispatchEvent(new Event('input'));
    inputs[1].value = 'carol@example.com'; inputs[1].dispatchEvent(new Event('input'));
    inputs[2].value = 'short'; inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtn(w, 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    // R13-09: the detail renders inline under the field; the toast is the
    // generic summary. (Old law: the detail was toast-only.)
    expect(fieldErrorTexts().some((t) => t.includes('at least 8'))).toBe(true);
    expect(inputs[2].getAttribute('aria-invalid')).toBe('true');
    expect(toasts.toasts.some((t) => t.message.includes('Fix the highlighted'))).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('requires username and email', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    await findBtn(w, 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    // R13-09: per-field inline errors replace the old combined toast.
    const errors = fieldErrorTexts();
    expect(errors).toContain('Username is required.');
    expect(errors).toContain('Email is required.');
    expect(toasts.toasts.some((t) => t.message.includes('Fix the highlighted'))).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  /**
   * ui__webux CU-111 — the per-field errors had no clear path: once
   * validateUserForm() fired them, fixing the field left the message on screen
   * until the next submit. Editing a field now clears its own error, while the
   * untouched fields keep theirs.
   */
  it('editing a field clears its inline error (ui__webux CU-111)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    await findBtn(w, 'Create')!.trigger('click');
    await flushPromises();
    expect(fieldErrorTexts()).toContain('Username is required.');

    const inputs = document.querySelectorAll<HTMLInputElement>('.admin-users__input');
    inputs[0].value = 'dave'; inputs[0].dispatchEvent(new Event('input'));
    await flushPromises();
    expect(fieldErrorTexts(), 'the fixed field no longer lies').not.toContain('Username is required.');
    expect(fieldErrorTexts(), 'untouched fields keep their messages').toContain('Email is required.');
    w.unmount();
  });

  it('rejects a malformed email inline', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    const inputs = document.querySelectorAll<HTMLInputElement>('.admin-users__input');
    inputs[0].value = 'dave'; inputs[0].dispatchEvent(new Event('input'));
    inputs[1].value = 'not-an-email'; inputs[1].dispatchEvent(new Event('input'));
    inputs[2].value = 'longenough1'; inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtn(w, 'Create')!.trigger('click');
    await flushPromises();
    expect(fieldErrorTexts()).toContain('Enter a valid email address.');
    expect(inputs[1].getAttribute('aria-invalid')).toBe('true');
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('edits a user and calls setAdmin when the admin flag changes', async () => {
    const { client, put, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // bob (id 2) is not an admin — edit and promote.
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit bob')!.trigger('click');
    await flushPromises();
    // Toggle the admin switch on.
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/2', { username: 'bob', email: 'bob@example.com' });
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/2/set-admin', { is_admin: true });
    w.unmount();
  });

  it('edit includes a new password only when entered', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit alice')!.trigger('click');
    await flushPromises();
    const inputs = document.querySelectorAll<HTMLInputElement>('.admin-users__input');
    inputs[2].value = 'brandnewpass'; inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/1', {
      username: 'alice',
      email: 'alice@example.com',
      password: 'brandnewpass',
    });
    w.unmount();
  });

  it('deletes a user after confirmation', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete alice')!.trigger('click');
    await flushPromises();
    // Scope to the confirm modal — the row also has a "Delete" button.
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/admin/users/1');
    w.unmount();
  });
});

/**
 * S06 — anti-autofill hints on the password input.
 *
 * jsdom cannot simulate a real password-manager autofill offer, so the
 * regression guard is the rendered DOM: the create/edit password input must
 * carry `autocomplete="new-password"` + the four opt-out hints, while the
 * non-secret username field on the same form must NOT.
 */
describe('Admin UsersPage — anti-autofill hints on the password input (S06)', () => {
  it('stamps the password input with new-password + password-manager ignore hints', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    // Modal input order: [0] username, [1] email, [2] password.
    const password = document.querySelectorAll<HTMLInputElement>('.admin-users__input')[2];
    expect(password.getAttribute('type')).toBe('password');
    expect(password.getAttribute('autocomplete')).toBe('new-password');
    expect(password.getAttribute('data-lpignore')).toBe('true');
    expect(password.hasAttribute('data-1p-ignore')).toBe(true);
    expect(password.hasAttribute('data-bwignore')).toBe(true);
    expect(password.getAttribute('data-form-type')).toBe('other');
    w.unmount();
  });

  it('does NOT stamp the hints on the non-secret username field (no over-application)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    const username = document.querySelectorAll<HTMLInputElement>('.admin-users__input')[0];
    expect(username.getAttribute('autocomplete')).toBe('off');
    expect(username.hasAttribute('data-form-type')).toBe(false);
    expect(username.hasAttribute('data-1p-ignore')).toBe(false);
    expect(username.hasAttribute('data-lpignore')).toBe(false);
    w.unmount();
  });

  // The profile PIN is the page's SECOND secret input and lives behind two
  // clicks (Manage profiles → Set PIN), so the create-user test above never
  // reaches it — it needs its own guard.
  it('stamps the profile Set-PIN input too (the page has two secret inputs)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Manage profiles for alice')!
      .trigger('click');
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Set PIN for Kids')!
      .trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    const pin = subform.querySelector<HTMLInputElement>('.admin-users__input')!;
    expect(pin.getAttribute('type')).toBe('password');
    expect(pin.getAttribute('autocomplete')).toBe('new-password');
    expect(pin.getAttribute('data-lpignore')).toBe('true');
    expect(pin.hasAttribute('data-1p-ignore')).toBe(true);
    expect(pin.hasAttribute('data-bwignore')).toBe(true);
    expect(pin.getAttribute('data-form-type')).toBe('other');
    w.unmount();
  });
});

describe('Admin UsersPage — set admin + reset password', () => {
  it('toggles admin from the row action', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // alice is admin → Demote sends is_admin:false.
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Demote alice')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/1/set-admin', { is_admin: false });
    // bob is not admin → Set admin sends is_admin:true.
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Promote bob')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/2/set-admin', { is_admin: true });
    w.unmount();
  });

  it('computes the row toggle target correctly for every is_admin wire shape', async () => {
    // The list flows through the real AdminUsersApi (normalizeBool), so a row that
    // arrives as `1`/`"1"`/`true` is an admin (label "Demote", target false) and a
    // row that arrives as `0`/`"0"`/`false` is not (label "Set admin", target true).
    // Pre-normalization this compared `0 | 1` against a boolean and mis-toggled.
    const adminNum = { ...userA, id: 11, username: 'an', is_admin: 1 as unknown as boolean };
    const adminStr = { ...userA, id: 12, username: 'as', is_admin: '1' as unknown as boolean };
    const adminBool = { ...userA, id: 13, username: 'ab', is_admin: true };
    const plainNum = { ...userB, id: 21, username: 'pn', is_admin: 0 as unknown as boolean };
    const plainStr = { ...userB, id: 22, username: 'ps', is_admin: '0' as unknown as boolean };
    const plainBool = { ...userB, id: 23, username: 'pb', is_admin: false };
    const { client, post } = makeClient({
      users: [adminNum, adminStr, adminBool, plainNum, plainStr, plainBool],
    });
    const w = mountPage(client);
    await flushPromises();

    // Admins (any wire shape) render a "Demote" action that targets is_admin:false.
    for (const u of [adminNum, adminStr, adminBool]) {
      await w
        .findAllComponents(Button)
        .find((b) => b.attributes('aria-label') === `Demote ${u.username}`)!
        .trigger('click');
      await flushPromises();
      expect(post).toHaveBeenCalledWith(`/api/v1/admin/users/${u.id}/set-admin`, { is_admin: false });
    }
    // Non-admins (any wire shape) render a "Promote" action that targets is_admin:true.
    for (const u of [plainNum, plainStr, plainBool]) {
      await w
        .findAllComponents(Button)
        .find((b) => b.attributes('aria-label') === `Promote ${u.username}`)!
        .trigger('click');
      await flushPromises();
      expect(post).toHaveBeenCalledWith(`/api/v1/admin/users/${u.id}/set-admin`, { is_admin: true });
    }
    w.unmount();
  });

  it('edit form preselects the admin switch from a numeric is_admin wire value', async () => {
    // `is_admin: 1` (numeric wire) must normalize so the edit switch starts ON and
    // saving WITHOUT toggling does NOT spuriously hit set-admin (the latent bug).
    const adminNum = { ...userA, id: 31, username: 'numadmin', is_admin: 1 as unknown as boolean };
    const { client, post, put } = makeClient({ users: [adminNum] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit numadmin')!
      .trigger('click');
    await flushPromises();
    // Switch reflects normalized admin = true.
    expect(w.findComponent(Switch).props('modelValue')).toBe(true);
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/31', {
      username: 'numadmin',
      email: 'alice@example.com',
    });
    // Admin flag unchanged (true → true) → set-admin never hit.
    expect(post).not.toHaveBeenCalledWith('/api/v1/admin/users/31/set-admin', expect.anything());
    w.unmount();
  });

  it('resets a password and reveals the generated value', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Reset password for alice')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/1/reset-password');
    // The generated password renders in a readonly input's value, not text.
    const pwInput = modalPanel().querySelector<HTMLInputElement>('.admin-users__input[readonly]')!;
    expect(pwInput.value).toContain('NewPass12');
    w.unmount();
  });

  it('toasts when reset password fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('reset boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Reset password for alice')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'reset boom')).toBe(true);
    w.unmount();
  });
});

describe('Admin UsersPage — profiles modal', () => {
  async function openProfiles(w: VueWrapper) {
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Manage profiles for alice')!.trigger('click');
    await flushPromises();
  }

  it('loads profiles for the user and renders PIN status', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users/1/profiles');
    expect(document.body.textContent).toContain('Kids');
    expect(document.body.textContent).toContain('Has PIN');
    expect(document.body.textContent).toContain('No PIN');
    w.unmount();
  });

  /**
   * S209 — the profiles modal carries UUID ids end to end.
   *
   * S209 corrected `User.id` and `Profile.id` from `number` to `string`, and the
   * claim attached to that change was that this page has no numeric assumption:
   * it only ever interpolates an id into a URL, never compares, coerces or sorts
   * one. That claim is checked here rather than asserted, because the rest of
   * this file uses `id: 1` / `id: 7` fixtures and so cannot distinguish a page
   * that handles UUIDs from one that happens to work on small integers.
   *
   * The mock is bespoke rather than {@link makeClient} so the ids under test are
   * genuine 36-character UUIDs on BOTH the user and the profile, and every URL is
   * asserted whole — a page that mangled an id (e.g. through a `Number()` round
   * trip, which would yield `/profiles/NaN`) fails here and nowhere else.
   */
  it('S209: routes real UUID user and profile ids through unchanged', async () => {
    const USER_UUID = 'c4d5e6f7-a8b9-4c0d-8e1f-2a3b4c5d6e7f';
    const PROFILE_UUID = 'f1e2d3c4-b5a6-4978-8b6c-5d4e3f2a1b0c';
    const uuidUser = { ...userA, id: USER_UUID };
    // Based on the WITH-pin fixture so the per-profile "Clear PIN" action exists.
    const uuidProfile = { ...profileWithPin, id: PROFILE_UUID, user_id: USER_UUID };

    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.split('?')[0] === '/api/v1/admin/users') return { users: [uuidUser] };
      if (endpoint === `/api/v1/admin/users/${USER_UUID}/profiles`) {
        return { profiles: [uuidProfile] };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const del = vi.fn(async () => ({ message: 'ok' }));
    const client = {
      get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: del,
    } as unknown as ApiClient;

    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);

    // The owner id reached the list URL intact.
    expect(get).toHaveBeenCalledWith(`/api/v1/admin/users/${USER_UUID}/profiles`);
    expect(document.body.textContent).toContain('Adults');

    // And the PROFILE id reaches a per-profile sub-resource intact.
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Clear PIN for Adults')!
      .trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith(`/api/v1/admin/profiles/${PROFILE_UUID}/pin`);
    w.unmount();
  });

  it('shows an empty state with no profiles', async () => {
    const { client } = makeClient({ profiles: [] });
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    expect(document.body.textContent).toContain('No profiles yet');
    w.unmount();
  });

  it('creates a profile', async () => {
    const { client, post } = makeClient({ profiles: [] });
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await findBtn(w, 'Add profile')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-users__subform .admin-users__input')!;
    nameInput.value = 'Guest'; nameInput.dispatchEvent(new Event('input'));
    await flushPromises();
    // Pick a rating via the Select — the model value is a RatingCode string.
    w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', 'PG-13'));
    await flushPromises();
    await findBtn(w, 'Create')!.trigger('click');
    await flushPromises();
    // 'PG-13' is the server's write index 2; the page sends no free integer.
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/1/profiles', { name: 'Guest', rating: 2 });
    w.unmount();
  });

  it('blocks adding a profile beyond the 5-profile limit', async () => {
    const fiveProfiles = Array.from({ length: 5 }, (_, i) => ({ ...profileNoPin, id: 100 + i, name: `P${i}` }));
    const { client } = makeClient({ profiles: fiveProfiles });
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    const addBtn = w.findAllComponents(Button).find((b) => b.text().includes('Add profile'));
    expect(addBtn!.text()).toContain('max 5');
    expect(addBtn!.attributes('disabled')).toBeDefined();
    w.unmount();
  });

  it('edits a profile', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit profile Kids')!.trigger('click');
    await flushPromises();
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    // Kids' authoritative rating is 'PG' (settings) — PG is the server's write
    // index 1. Under the retired rank-as-index bug this same no-op save PUT 2
    // (which the server maps to PG-13 — cap loosened silently). The pin below
    // catches a regression either direction.
    expect(put).toHaveBeenCalledWith('/api/v1/admin/profiles/7', { name: 'Kids', rating: 1 });
    w.unmount();
  });

  it('CRIT phlix-ui-once-001: an R-rated profile shows R and a no-op save keeps the cap', async () => {
    // The read-back rank for R is 4; the OLD numeric label table rendered
    // index 4 as 'PG — Parental Guidance (Movies)' — a child rating on an
    // adult profile — and re-sent 4, which the server maps to NC-17.
    const rProfile = {
      ...profileNoPin,
      id: 9,
      name: 'Movies',
      rating: 4, // lossy rank — must never be read as a label/write index
      settings: { ...profileNoPin.settings!, content_rating: 'R' },
    };
    const { client, put } = makeClient({ profiles: [rProfile] });
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    // Table badge: the CODE label, not the rank's accidental table entry.
    expect(document.body.textContent).toContain('R — Restricted');
    expect(document.body.textContent).not.toContain('PG — Parental Guidance');
    // Open the edit dialog — the picker must be seeded with 'R'.
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit profile Movies')!.trigger('click');
    await flushPromises();
    const dialogSelect = w.findAllComponents(Select).find((s) => s.props('modelValue') === 'R');
    expect(dialogSelect, 'edit dialog Select seeded with R').toBeDefined();
    // No-op save: PUT must carry R's server write index 3 — NOT 4 (NC-17).
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/profiles/9', { name: 'Movies', rating: 3 });
    w.unmount();
  });

  it('deletes a profile after confirmation', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete profile Kids')!.trigger('click');
    await flushPromises();
    // Scope to the confirm subform — each profile row also has a "Delete" button.
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/admin/profiles/7');
    w.unmount();
  });

  it('sets a PIN with a valid 4-digit value', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Set PIN for Kids')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    const pinInput = subform.querySelector<HTMLInputElement>('.admin-users__input')!;
    pinInput.value = '1234'; pinInput.dispatchEvent(new Event('input'));
    await flushPromises();
    // Scope to the subform — each profile row also has a "Set PIN" button.
    await findBtnIn(w, subform, 'Set PIN')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/profiles/7/pin', { pin: '1234' });
    w.unmount();
  });

  it('rejects an invalid PIN', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Set PIN for Kids')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    const pinInput = subform.querySelector<HTMLInputElement>('.admin-users__input')!;
    pinInput.value = '12'; pinInput.dispatchEvent(new Event('input'));
    await flushPromises();
    // Scope to the subform — each profile row also has a "Set PIN" button.
    await findBtnIn(w, subform, 'Set PIN')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    // R13-09: inline error under the PIN field + generic summary toast.
    expect(fieldErrorTexts(subform)).toContain('PIN must be 4 or 6 digits.');
    expect(pinInput.getAttribute('aria-invalid')).toBe('true');
    expect(toasts.toasts.some((t) => t.message.includes('Fix the highlighted'))).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('clears a PIN from a profile that has one', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Clear PIN for Adults')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/admin/profiles/8/pin');
    w.unmount();
  });

  it('toasts when profiles fail to load', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.split('?')[0] === '/api/v1/admin/users') return { users: [userA] };
      throw new Error('profiles boom');
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Manage profiles for alice')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'profiles boom')).toBe(true);
    w.unmount();
  });
});

describe('Admin UsersPage — user mutation error & branch paths', () => {
  it('cancels the add-user form without mutating', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    expect(modalPanel()).toBeTruthy();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    // Modal closed (userFormOpen → false): no Create button remains.
    expect(findBtn(w, 'Create')).toBeUndefined();
    w.unmount();
  });

  it('toasts when create fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('create boom'));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add user')!.trigger('click');
    await flushPromises();
    const inputs = document.querySelectorAll<HTMLInputElement>('.admin-users__input');
    inputs[0].value = 'carol'; inputs[0].dispatchEvent(new Event('input'));
    inputs[1].value = 'carol@example.com'; inputs[1].dispatchEvent(new Event('input'));
    inputs[2].value = 'password1'; inputs[2].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtn(w, 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'create boom')).toBe(true);
    w.unmount();
  });

  it('edits a user without touching admin when the flag is unchanged', async () => {
    const { client, put, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // bob (id 2) is not admin; edit and save without toggling the switch.
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit bob')!.trigger('click');
    await flushPromises();
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/2', { username: 'bob', email: 'bob@example.com' });
    // Admin flag unchanged → setAdmin endpoint never hit.
    expect(post).not.toHaveBeenCalledWith('/api/v1/admin/users/2/set-admin', expect.anything());
    w.unmount();
  });

  it('toasts when an edit (PUT) fails', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce(new Error('update boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit alice')!.trigger('click');
    await flushPromises();
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'update boom')).toBe(true);
    w.unmount();
  });

  it('toasts when deleting a user fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('delete boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete alice')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'delete boom')).toBe(true);
    w.unmount();
  });

  it('cancels the delete-user confirm without deleting', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete alice')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when set-admin from the row action fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('admin boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Demote alice')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'admin boom')).toBe(true);
    w.unmount();
  });
});

describe('Admin UsersPage — reset password modal', () => {
  it('copies the generated password to the clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Reset password for alice')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Copy')!.trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('NewPass12');
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('copied'))).toBe(true);
    vi.unstubAllGlobals();
    w.unmount();
  });

  it('toasts when the clipboard copy rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Reset password for alice')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Copy')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('Couldn’t copy'))).toBe(true);
    vi.unstubAllGlobals();
    w.unmount();
  });

  it('closes the reset-password modal via Close', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Reset password for alice')!.trigger('click');
    await flushPromises();
    // the generated password renders in a readonly input (not text content)
    expect((modalPanel()!.querySelector('.admin-users__input[readonly]') as HTMLInputElement).value).toBe('NewPass12');
    await findBtnIn(w, modalPanel(), 'Close')!.trigger('click');
    await flushPromises();
    // Modal closed → no Copy button left.
    expect(findBtn(w, 'Copy')).toBeUndefined();
    w.unmount();
  });
});

describe('Admin UsersPage — profile mutation error & branch paths', () => {
  async function openProfiles(w: VueWrapper) {
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Manage profiles for alice')!.trigger('click');
    await flushPromises();
  }

  it('renders Unknown (never a guessed rating) for a rank-only row with no settings', async () => {
    // Old behavior: ratingLabel(99) fell through to RATING_LABELS[RATING_MAX],
    // rendering the MOST PERMISSIVE label ('UNRATED — Unrated Content') for a
    // corrupt/absent rating — masking. New law: display derives only from the
    // authoritative settings string; without it the badge says Unknown.
    const oddProfile = {
      ...profileNoPin,
      id: 9,
      name: 'Weird',
      rating: 99,
      settings: undefined,
    };
    const { client } = makeClient({ profiles: [oddProfile] });
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    expect(document.body.textContent).toContain('Unknown');
    expect(document.body.textContent).not.toContain('UNRATED — Unrated Content');
    w.unmount();
  });

  it('cancels the add-profile subform', async () => {
    const { client, post } = makeClient({ profiles: [] });
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await findBtn(w, 'Add profile')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalledWith('/api/v1/admin/users/1/profiles', expect.anything());
    // Subform closed.
    expect(modalPanel().querySelector('.admin-users__subform')).toBeNull();
    w.unmount();
  });

  it('requires a profile name', async () => {
    const { client, post } = makeClient({ profiles: [] });
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await findBtn(w, 'Add profile')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    // R13-09: inline error under the Name field + generic summary toast.
    expect(fieldErrorTexts(subform)).toContain('Profile name is required.');
    expect(toasts.toasts.some((t) => t.message.includes('Fix the highlighted'))).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when creating a profile fails', async () => {
    const { client, post } = makeClient({ profiles: [] });
    post.mockRejectedValueOnce(new Error('profile create boom'));
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await findBtn(w, 'Add profile')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-users__subform .admin-users__input')!;
    nameInput.value = 'Guest'; nameInput.dispatchEvent(new Event('input'));
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'profile create boom')).toBe(true);
    w.unmount();
  });

  it('toasts when editing a profile fails', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce(new Error('profile update boom'));
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit profile Kids')!.trigger('click');
    await flushPromises();
    await findBtn(w, 'Save')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'profile update boom')).toBe(true);
    w.unmount();
  });

  it('toasts when deleting a profile fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('profile delete boom'));
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete profile Kids')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Delete')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'profile delete boom')).toBe(true);
    w.unmount();
  });

  it('cancels the delete-profile confirm without deleting', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete profile Kids')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Cancel')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when setting a PIN fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('pin boom'));
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Set PIN for Kids')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    const pinInput = subform.querySelector<HTMLInputElement>('.admin-users__input')!;
    pinInput.value = '123456'; pinInput.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, subform, 'Set PIN')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'pin boom')).toBe(true);
    w.unmount();
  });

  it('cancels the set-PIN subform', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Set PIN for Kids')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(modalPanel().querySelector('.admin-users__subform')).toBeNull();
    w.unmount();
  });

  it('toasts when clearing a PIN fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('clear boom'));
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Clear PIN for Adults')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'clear boom')).toBe(true);
    w.unmount();
  });

  it('blocks the create submit when already at the 5-profile limit', async () => {
    // Open the add-profile subform while under the limit (Add button enabled),
    // then push the user to the limit via a profiles refetch before submitting
    // so the in-handler `atProfileLimit` guard — not just the disabled button —
    // is exercised. Reopening "Manage profiles" refetches without clearing the
    // already-open create subform.
    const fourProfiles = Array.from({ length: 4 }, (_, i) => ({ ...profileNoPin, id: 200 + i, name: `P${i}` }));
    const fiveProfiles = Array.from({ length: 5 }, (_, i) => ({ ...profileNoPin, id: 200 + i, name: `P${i}` }));
    let profilesPayload: unknown[] = fourProfiles;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.split('?')[0] === '/api/v1/admin/users') return { users: [userA] };
      if (/\/api\/v1\/admin\/users\/\d+\/profiles$/.test(endpoint)) return { profiles: profilesPayload };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async () => ({ message: 'ok', profile_id: 99 }));
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    await findBtn(w, 'Add profile')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-users__subform .admin-users__input')!;
    nameInput.value = 'Sixth'; nameInput.dispatchEvent(new Event('input'));
    await flushPromises();
    // Refetch with five profiles so atProfileLimit becomes true.
    profilesPayload = fiveProfiles;
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Manage profiles for alice')!.trigger('click');
    await flushPromises();
    const subform = modalPanel().querySelector<HTMLElement>('.admin-users__subform')!;
    await findBtnIn(w, subform, 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('A maximum of 5 profiles is allowed.'))).toBe(true);
    expect(post).not.toHaveBeenCalledWith('/api/v1/admin/users/1/profiles', expect.anything());
    w.unmount();
  });
});

describe('Admin UsersPage — status badges + approval queue (S1)', () => {
  it('renders a status badge for each user', async () => {
    const { client } = makeClient({ users: [userA, userPending, userDisabled] });
    const w = mountPage(client);
    await flushPromises();
    const text = w.text();
    expect(text).toContain('Active');
    expect(text).toContain('Pending');
    expect(text).toContain('Disabled');
    w.unmount();
  });

  it('treats a missing status as Active', async () => {
    const noStatus = { ...userA, status: undefined };
    const { client } = makeClient({ users: [noStatus] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Active');
    w.unmount();
  });

  it('shows a prominent Pending approval queue with the count', async () => {
    const { client } = makeClient({ users: [userA, userPending] });
    const w = mountPage(client);
    await flushPromises();
    const pending = w.find('.admin-users__pending');
    expect(pending.exists()).toBe(true);
    expect(pending.text()).toContain('Pending approval');
    expect(pending.text()).toContain('carol');
    w.unmount();
  });

  it('feeds the approval queue from the status fetch, not the window page', async () => {
    // S-ui-admin-28 r1 Info-1: the request pins above prove WHICH calls fire but not which
    // response FEEDS the queue — every fixture so far keeps the pending user inside the
    // first 50-row window, so slicing the queue off the window client-side (the
    // pre-consumption behavior, reviewer mutation M-B2) would survive this suite. Park the
    // pending user at index 51: page 1's window cannot contain them, so a rendered queue row
    // now proves the queue reads the `?status=pending` leg alone.
    const fillers = Array.from({ length: 51 }, (_, i) => ({
      id: 100 + i,
      username: `member${i}`,
      email: `member${i}@example.com`,
      is_admin: 0 as const,
      status: 'active' as const,
      created_at: '2026-05-27T00:00:00Z',
      updated_at: '2026-05-27T00:00:00Z',
    }));
    const { client, get } = makeClient({ users: [...fillers, userPending] });
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users?limit=50&offset=0');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users?status=pending');
    const queue = w.find('.admin-users__pending');
    expect(queue.exists()).toBe(true);
    expect(queue.text()).toContain('carol');
    // The window table legitimately omits her (page 1 of 52 users) — the queue does not.
    expect(w.find('table[aria-label="Users"]').text()).not.toContain('carol');
    w.unmount();
  });

  it('hides the pending queue when there are none', async () => {
    const { client } = makeClient({ users: [userA, userB] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.admin-users__pending').exists()).toBe(false);
    w.unmount();
  });

  it('approves a pending user and refreshes the list', async () => {
    const { client, post, get } = makeClient({ users: [userPending] });
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.filter((c) => c[0].split('?')[0] === '/api/v1/admin/users').length;
    // Two Approve buttons exist (queue + row) — both call approve(3); use the first.
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Approve carol')!
      .trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/3/approve');
    expect(get.mock.calls.filter((c) => c[0].split('?')[0] === '/api/v1/admin/users').length).toBeGreaterThan(before);
    w.unmount();
  });

  it('toasts when approve fails', async () => {
    const { client, post } = makeClient({ users: [userPending] });
    post.mockRejectedValueOnce(new Error('approve boom'));
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Approve carol')!
      .trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'approve boom')).toBe(true);
    w.unmount();
  });

  it('rejects a pending user after confirmation', async () => {
    const { client, post } = makeClient({ users: [userPending] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Reject carol')!
      .trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Reject')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/3/reject');
    w.unmount();
  });

  it('cancels the reject confirm without rejecting', async () => {
    const { client, post } = makeClient({ users: [userPending] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Reject carol')!
      .trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalledWith('/api/v1/admin/users/3/reject');
    w.unmount();
  });

  it('disables an active user after confirmation', async () => {
    const { client, post } = makeClient({ users: [userB] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Disable bob')!
      .trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Disable')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/2/disable');
    w.unmount();
  });

  it('toasts when disable fails', async () => {
    const { client, post } = makeClient({ users: [userB] });
    post.mockRejectedValueOnce(new Error('disable boom'));
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Disable bob')!
      .trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Disable')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'disable boom')).toBe(true);
    w.unmount();
  });

  it('enables a disabled user (calls approve → active)', async () => {
    const { client, post } = makeClient({ users: [userDisabled] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Enable dave')!
      .trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/4/approve');
    w.unmount();
  });
});

/**
 * S41 (deferred follow-up) — the per-user relay quota + bandwidth-throttle admin
 * control. It is HUB-ONLY (the media server does not serve the `/bandwidth`,
 * `/quota`, `/throttle` sub-routes), so the "Relay" row action renders only when
 * the page runs inside the hub app (`phlixConfig.app === 'hub'`).
 */
describe('Admin UsersPage — relay limits (hub-only)', () => {
  const relayBtn = (w: VueWrapper, user: string) =>
    w.findAllComponents(Button).find((b) => b.attributes('aria-label') === `Relay limits for ${user}`);

  /** The number inputs in the relay modal, in order: [0] download, [1] upload, [2] streams. */
  function quotaInputs(): HTMLInputElement[] {
    return Array.from(modalPanel().querySelectorAll<HTMLInputElement>('.admin-users__input'));
  }

  async function openRelay(w: VueWrapper, user = 'alice') {
    await relayBtn(w, user)!.trigger('click');
    await flushPromises();
  }

  it('does NOT render the Relay action on the media server (no hub config)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(relayBtn(w, 'alice')).toBeUndefined();
    w.unmount();
  });

  it('renders the Relay action in the hub and loads the current limits', async () => {
    const { client, get } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    expect(relayBtn(w, 'alice')).toBeDefined();
    await openRelay(w);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users/1/bandwidth');
    // Throttle preselected from the loaded value (5 Mbps).
    expect(w.findComponent(Select).props('modelValue')).toBe(5000000);
    // Quota inputs populated: 100 GiB down, 0 up, 3 streams.
    const [down, up, streams] = quotaInputs();
    expect(down.value).toBe('100');
    expect(up.value).toBe('0');
    expect(streams.value).toBe('3');
    // Current usage is surfaced.
    expect(modalPanel().textContent).toContain('2 KiB');
    w.unmount();
  });

  it('saves a changed throttle via PUT /throttle only (quota untouched)', async () => {
    const { client, put } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    // Bump the throttle to 10 Mbps.
    w.findComponent(Select).vm.$emit('update:modelValue', 10000000);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/1/throttle', { throttle_bps: 10000000 });
    expect(put).not.toHaveBeenCalledWith('/api/v1/admin/users/1/quota', expect.anything());
    w.unmount();
  });

  it('saves changed quota via PUT /quota only (throttle untouched)', async () => {
    const { client, put } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    // Lower the download cap from 100 GiB to 50 GiB.
    const [down] = quotaInputs();
    down.value = '50';
    down.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/1/quota', {
      quota_bytes_in: 53687091200, // 50 GiB
      quota_bytes_out: 0,
      max_concurrent_streams: 3,
    });
    expect(put).not.toHaveBeenCalledWith('/api/v1/admin/users/1/throttle', expect.anything());
    w.unmount();
  });

  it('saves both endpoints when both changed', async () => {
    const { client, put } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    w.findComponent(Select).vm.$emit('update:modelValue', 0); // Unlimited
    const [, , streams] = quotaInputs();
    streams.value = '5';
    streams.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/1/throttle', { throttle_bps: 0 });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/1/quota', {
      quota_bytes_in: 107374182400,
      quota_bytes_out: 0,
      max_concurrent_streams: 5,
    });
    w.unmount();
  });

  it('does not PUT anything when nothing changed', async () => {
    const { client, put } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('No changes'))).toBe(true);
    w.unmount();
  });

  // LOW review finding fix — change detection compares the input STRING against the
  // seed captured when the modal opened (not re-parsed GiB→bytes vs the loaded
  // bytes). A quota byte value set OUTSIDE this UI (e.g. via curl) that is NOT an
  // exact multiple of what the GiB input round-trips (100 GiB + 500 B renders as
  // the trimmed "100") must NOT be flagged "changed" on a no-op Save — the old
  // byte-reparse would give 107374182400 ≠ 107374182900 and fire a spurious PUT.
  it('does NOT fire a spurious quota PUT for a drifted byte cap set outside this UI (no-op Save)', async () => {
    const drifted = { ...bandwidthA, quota_bytes_in: 107374182900 }; // 100 GiB + 500 B
    const { client, put } = makeClient({ bandwidth: drifted });
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    // The drifted cap still renders as the trimmed "100" GiB input.
    const [down] = quotaInputs();
    expect(down.value).toBe('100');
    // Save without touching anything.
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    // No spurious drifted PUT — neither quota nor throttle.
    expect(put).not.toHaveBeenCalledWith('/api/v1/admin/users/1/quota', expect.anything());
    expect(put).not.toHaveBeenCalledWith('/api/v1/admin/users/1/throttle', expect.anything());
    expect(put).not.toHaveBeenCalled();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('No changes'))).toBe(true);
    w.unmount();
  });

  it('changing ONLY the throttle does not drag a drifted quota into a spurious PUT', async () => {
    const drifted = { ...bandwidthA, quota_bytes_in: 107374182900 }; // 100 GiB + 500 B
    const { client, put } = makeClient({ bandwidth: drifted });
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    // Change the throttle only (quota inputs untouched).
    w.findComponent(Select).vm.$emit('update:modelValue', 10000000);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/1/throttle', { throttle_bps: 10000000 });
    // The untouched, drifted quota must NOT be dragged into a spurious PUT.
    expect(put).not.toHaveBeenCalledWith('/api/v1/admin/users/1/quota', expect.anything());
    w.unmount();
  });

  it('rejects an out-of-range quota (over 1 PiB) without PUTing', async () => {
    const { client, put } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    const [down] = quotaInputs();
    down.value = '2000000'; // 2,000,000 GiB > 1 PiB
    down.dispatchEvent(new Event('input'));
    await flushPromises();
    submitViaEvent('admin-relay-form');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    const toasts = useToastStore();
    // R13-09: per-field inline error (the GiB→PiB overflow the input's own
    // constraints cannot express) + generic summary toast.
    expect(fieldErrorTexts().some((t) => t.includes('Non-negative GiB'))).toBe(true);
    expect(down.getAttribute('aria-invalid')).toBe('true');
    expect(toasts.toasts.some((t) => t.message.includes('Fix the highlighted'))).toBe(true);
    w.unmount();
  });

  it('rejects an out-of-range concurrent-stream cap without PUTing', async () => {
    const { client, put } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    const [, , streams] = quotaInputs();
    streams.value = '5000'; // > 1000
    streams.dispatchEvent(new Event('input'));
    await flushPromises();
    // Direct submit-event dispatch: jsdom's native max=1000 constraint would
    // otherwise block the footer's submit-button click before the JS gate runs.
    submitViaEvent('admin-relay-form');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    const toasts = useToastStore();
    // R13-09: inline per-field error + summary toast (old law: toast-only).
    expect(fieldErrorTexts().some((t) => t.includes('whole number 0–1000'))).toBe(true);
    expect(streams.getAttribute('aria-invalid')).toBe('true');
    expect(toasts.toasts.some((t) => t.message.includes('Fix the highlighted'))).toBe(true);
    w.unmount();
  });

  it('toasts and closes when the bandwidth load fails', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.split('?')[0] === '/api/v1/admin/users') return { users: [userA] };
      if (/\/bandwidth$/.test(endpoint)) throw new Error('bw boom');
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'bw boom')).toBe(true);
    // Modal did not stay open (relayUser cleared on load failure).
    expect(w.findComponent(Select).exists()).toBe(false);
    w.unmount();
  });

  it('toasts when a save fails', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce(new Error('save boom'));
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    w.findComponent(Select).vm.$emit('update:modelValue', 20000000);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'save boom')).toBe(true);
    w.unmount();
  });

  it('cancels the relay modal without saving', async () => {
    const { client, put } = makeClient();
    const w = mountHubPage(client);
    await flushPromises();
    await openRelay(w);
    w.findComponent(Select).vm.$emit('update:modelValue', 50000000);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    expect(w.findComponent(Select).exists()).toBe(false);
    w.unmount();
  });
});

// S-ui-once-19 (phlix-ui-once-023) — the admin profile-row handoff to the
// parental-controls editor exactly as ParentalControlsPage's docblock defines
// it: navigate with `?profile=<id>` (opaque ids, S209 law). These mounts install
// a router; every other test in this file keeps mounting WITHOUT one, pinning
// the other half of the contract: the router-less arm must stay a guarded
// no-op, not a crash (same optional-inject law SettingsPage documents).
describe('Admin UsersPage — parental handoff (S-ui-once-19)', () => {
  function mountWithRouter(client: ApiClient): { w: VueWrapper; push: ReturnType<typeof vi.spyOn>; router: Router } {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/app', component: { template: '<div />' } },
        { path: '/:rest(.*)*', component: { template: '<div />' } },
      ],
    });
    const w = mount(UsersPage, {
      props: { client },
      attachTo: document.body,
      global: { plugins: [router], provide: { phlixConfig: { routerBase: '/app' } } },
    });
    return { w, push: vi.spyOn(router, 'push'), router };
  }
  async function openProfiles(w: VueWrapper): Promise<void> {
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Manage profiles for alice')!
      .trigger('click');
    await flushPromises();
  }
  function rowButton(w: VueWrapper, aria: string) {
    return w.findAllComponents(Button).find((b) => b.attributes('aria-label') === aria);
  }

  it('offers a Controls action per profile row and pushes the base-aware ?profile= handoff', async () => {
    const { client, get } = makeClient();
    const { w, push } = mountWithRouter(client);
    await flushPromises();
    await openProfiles(w);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users/1/profiles');
    await rowButton(w, 'Parental controls for Kids')!.trigger('click');
    await flushPromises();
    expect(push).toHaveBeenCalledWith('/app/parental?profile=7');
    await rowButton(w, 'Parental controls for Adults')!.trigger('click');
    await flushPromises();
    expect(push).toHaveBeenCalledWith('/app/parental?profile=8');
    w.unmount();
  });

  it('carries UUID profile ids opaquely through the handoff (S209 law)', async () => {
    const USER_UUID = '2f6a9df2-3a1e-4c6d-9b7a-1c2d3e4f5a6b';
    const PROFILE_UUID = 'b7e2c9d4-5f6a-4b3c-8d9e-0f1a2b3c4d5e';
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.split('?')[0] === '/api/v1/admin/users') return { users: [{ ...userA, id: USER_UUID }] };
      if (endpoint === `/api/v1/admin/users/${USER_UUID}/profiles`) {
        return { profiles: [{ ...profileNoPin, id: PROFILE_UUID, user_id: USER_UUID }] };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const { w, push } = mountWithRouter(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Manage profiles for alice')!
      .trigger('click');
    await flushPromises();
    await rowButton(w, 'Parental controls for Kids')!.trigger('click');
    await flushPromises();
    expect(push).toHaveBeenCalledWith(`/app/parental?profile=${PROFILE_UUID}`);
    w.unmount();
  });

  it('is a guarded no-op when the page mounts without a router (harness law)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openProfiles(w);
    // S-ui-once-19 r1 (verdict C8/M3): the component's `if (!router) return;`
    // guard in openParental must make this click a TRUE no-op — captured on both
    // raise channels (window 'error' for listener-exception paths, 'unhandled-
    // rejection' for deferred ones) so THIS named test — not only a file-level
    // unhandled error — convicts the guard-stripped mutant.
    let raised: unknown;
    const onError = (event: ErrorEvent): void => { raised = event.error ?? event.message; };
    const onRejection = (event: PromiseRejectionEvent): void => { raised = event.reason; };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    // The arm renders; clicking it must not throw on the undefined router.
    await rowButton(w, 'Parental controls for Kids')!.trigger('click');
    await flushPromises();
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
    expect(raised).toBeUndefined();
    expect(w.find('h2, [data-testid="users-heading"]').exists() || document.body.textContent!.includes('alice')).toBe(true);
    w.unmount();
  });
});

/**
 * S-ui-admin-20 (phlix-ui-admin-023): the delete confirm's danger button must
 * not fire a second DELETE while the first is in flight — the old handler kept
 * `deletingUser` set across the await, so a double-click sent two removes and
 * the second (404) raised a false failure toast after the delete succeeded.
 */
describe('Admin UsersPage — delete double-click guard (S-ui-admin-20)', () => {
  it('blocks a second DELETE while the first is pending and re-arms after', async () => {
    const { client, del } = makeClient();
    let settleDelete: ((value: { message: string }) => void) | undefined;
    del.mockImplementationOnce(
      () => new Promise<{ message: string }>((resolve) => { settleDelete = resolve; }),
    );
    const w = mountPage(client);
    await flushPromises();
    const rowDelete = () =>
      w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete alice')!;
    await rowDelete().trigger('click');
    await flushPromises();
    const confirm = findBtnIn(w, modalPanel(), 'Delete')!;
    await confirm.trigger('click');
    await flushPromises();
    // One DELETE is in flight and the button reads as busy.
    expect(del).toHaveBeenCalledTimes(1);
    expect(confirm.attributes('aria-busy')).toBe('true');
    // A second click while pending must not queue another remove.
    await confirm.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    settleDelete!({ message: 'ok' });
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    // The guard released: a fresh confirm flow fires again normally.
    await rowDelete().trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(2);
    w.unmount();
  });
});

/**
 * S-ui-admin-28 (admin-046): the table consumes server-side windows — real
 * `limit`/`offset` requests, page count from `pagination.total` — instead of
 * slicing one full dump client-side.
 */
describe('Admin UsersPage — server-window pagination (S-ui-admin-28)', () => {
  /** Window (limit/offset) GETs only — the status-queue fetch is its own call. */
  function windowCalls(get: ReturnType<typeof vi.fn>): string[] {
    return get.mock.calls
      .map((c: unknown[]) => c[0] as string)
      .filter((u) => u.startsWith('/api/v1/admin/users?') && u.includes('limit'));
  }

  function manyUsers(n: number) {
    return Array.from({ length: n }, (_, i) => ({
      ...userA,
      id: i + 1,
      username: `user${String(i + 1).padStart(2, '0')}`,
    }));
  }

  it('mount requests the window AND the status queue; single window hides the pager', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users?limit=50&offset=0');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/users?status=pending');
    expect(w.find('nav[aria-label="Users pages"]').exists()).toBe(false);
    w.unmount();
  });

  it('pages a 51-user list: page 1 holds 50 rows, Next fetches offset=50', async () => {
    const { client, get } = makeClient({ users: manyUsers(51) });
    const w = mountPage(client);
    await flushPromises();
    const nav = w.find('nav[aria-label="Users pages"]');
    expect(nav.exists()).toBe(true);
    expect(nav.text()).toContain('Page 1 of 2');
    expect(w.find('table[aria-label="Users"]').findAll('tbody tr')).toHaveLength(50);
    await findBtn(w, 'Next')!.trigger('click');
    await flushPromises();
    expect(windowCalls(get)).toContain('/api/v1/admin/users?limit=50&offset=50');
    const table = w.find('table[aria-label="Users"]');
    expect(table.findAll('tbody tr')).toHaveLength(1);
    expect(table.text()).toContain('user51');
    expect(table.text()).not.toContain('user01');
    // Re-find: the loading skeleton v-if detaches the old nav node, so the
    // pre-click wrapper would read a stale textContent.
    expect(w.find('nav[aria-label="Users pages"]').text()).toContain('Page 2 of 2');
    w.unmount();
  });

  it('a mutation on page 2 refetches page 2, never back to page 1', async () => {
    const { client, get, post } = makeClient({ users: manyUsers(51) });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Next')!.trigger('click');
    await flushPromises();
    const row = w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Disable user51')!;
    await row.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Disable')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/users/51/disable');
    // Every window fetch after the first page is still the offset=50 window —
    // the refetch is page-scoped (loadUsers reloads the CURRENT page).
    const after = windowCalls(get).slice(2); // initial page-1 + page-2 fetches
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((u) => u === '/api/v1/admin/users?limit=50&offset=50')).toBe(true);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui__admin::S-admin-014 (ui-admin-015/050) — sequencing adoption for
// the users window. Mount, pager clicks, the Retry button and EVERY mutation
// reload write the same state; two can be in flight when back-to-back
// mutations resolve their POSTs in the same tick. Unsequenced, the OLDER
// window response that lands last repaints the table back to the superseded
// view, and an older rejection toasts and stamps the error state under a view
// that has already reloaded. The ticket makes the newest run the only writer,
// and the banner clears on SUCCESS only — not at fetch time.
// ---------------------------------------------------------------------------
describe('Admin UsersPage — sequenced window loads (S-admin-014)', () => {
  const allUsers = Array.from({ length: 51 }, (_, i) => ({
    ...userA,
    id: i + 1,
    username: `user${String(i + 1).padStart(2, '0')}`,
  }));

  function windowPayload(offset: number) {
    const win = allUsers.slice(offset, offset + 50);
    return {
      users: win,
      pagination: { limit: 50, offset, total: allUsers.length, count: win.length },
    };
  }

  type WindowStep = 'page1' | 'page2' | 'hold' | 'fail';

  /**
   * Window GETs walk `script` (the last step repeats for later loads); the
   * status-queue leg always resolves empty. 'hold' parks a response the test
   * lands by hand — the superseded writer.
   */
  function makeSequencedClient(script: WindowStep[]) {
    const parked: Array<{ resolve: (v: unknown) => void; reject: (e: unknown) => void }> = [];
    let i = 0;
    const get = vi.fn((endpoint: string) => {
      const [path, qs] = endpoint.split('?');
      if (path === '/api/v1/admin/users') {
        const params = new URLSearchParams(qs ?? '');
        if (params.get('status')) return Promise.resolve({ users: [] });
        if (params.has('limit')) {
          const step = script[Math.min(i++, script.length - 1)];
          if (step === 'hold') {
            return new Promise((resolve, reject) => parked.push({ resolve, reject }));
          }
          if (step === 'fail') return Promise.reject(new Error('stale load boom'));
          return Promise.resolve(windowPayload(step === 'page2' ? 50 : 0));
        }
        return Promise.resolve({ users: allUsers });
      }
      return Promise.reject(new Error(`unexpected GET ${endpoint}`));
    });
    const post = vi.fn(async () => ({ message: 'ok' }));
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const landStale = async (offset: number) => {
      parked.shift()!.resolve(windowPayload(offset));
      await flushPromises();
    };
    const rejectStale = async () => {
      parked.shift()!.reject(new Error('stale load boom'));
      await flushPromises();
    };
    return { client, get, post, landStale, rejectStale };
  }

  /** Fire two row admin-toggles in the SAME tick: both POSTs, then both reloads. */
  async function doubleToggle(w: VueWrapper): Promise<void> {
    const rowBtn = (label: string) =>
      w.findAllComponents(Button).find((b) => b.attributes('aria-label') === label)!;
    // Capture BOTH wrappers before either click: the first toggle's reload
    // flips `loading` and the v-if skeleton detaches the table, so a second
    // lookup would find nothing (same re-find law the pager tests document).
    const a = rowBtn('Demote user01');
    const b = rowBtn('Demote user02');
    void a.trigger('click');
    void b.trigger('click');
    await flushPromises(); // POSTs land → reload A parks, reload B applies
  }

  const mainTable = (w: VueWrapper) => w.find('table[aria-label="Users"]').text();

  it('an older reload that lands last cannot repaint the table (S-admin-014)', async () => {
    const { client, landStale } = makeSequencedClient(['page1', 'hold', 'page2']);
    const w = mountPage(client);
    await flushPromises();
    expect(mainTable(w)).toContain('user01');

    await doubleToggle(w);
    expect(mainTable(w)).toContain('user51'); // the newer reload applied

    await landStale(0); // reload A lands late with the pre-mutation page-1 view
    expect(mainTable(w)).toContain('user51');
    expect(mainTable(w)).not.toContain('user01');
    w.unmount();
  });

  it('a superseded rejection cannot toast or replace the reloaded table (S-admin-014)', async () => {
    const { client, rejectStale } = makeSequencedClient(['page1', 'hold', 'page1']);
    const w = mountPage(client);
    await flushPromises();

    await doubleToggle(w);
    expect(w.find('table[aria-label="Users"]').exists()).toBe(true);
    const toasts = useToastStore();
    toasts.toasts.length = 0; // drop the two success toasts from the toggles

    await rejectStale(); // reload A fails late — under a view that already reloaded
    expect(w.find('table[aria-label="Users"]').exists()).toBe(true);
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(false);
    expect(w.text()).not.toContain('Couldn’t load users');
    w.unmount();
  });

  it('the error state clears on a successful reload, not at click time (S-admin-014)', async () => {
    const { client } = makeSequencedClient(['fail', 'page1']);
    const w = mountPage(client);
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toContain('load users');

    await empty.find('button').trigger('click'); // Retry
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.find('table[aria-label="Users"]').exists()).toBe(true);
    w.unmount();
  });
});

/**
 * phlix-ui-admin-007 (S-admin-007): the relay modal's bandwidth load was
 * written into the form and `relaySeed` after the await unconditionally. Open
 * A, switch to B, let A land late: B's header sat over A's seed, and the next
 * Save diffed B's inputs against A's baseline and PUT A's values onto B. The
 * fix routes the GET through a `useSequencedFetch` lane keyed on the entity id
 * (S-shell-006 invalidation law: an async result must belong to the target
 * that started it), so closing the modal invalidates in-flight work.
 */
describe('Admin UsersPage — relay modal fetch sequencing (ui-admin-007)', () => {
  const relayBtn = (w: VueWrapper, user: string) =>
    w.findAllComponents(Button).find((b) => b.attributes('aria-label') === `Relay limits for ${user}`);

  /** The relay modal's number inputs: [0] download GiB, [1] upload GiB, [2] streams. */
  function quotaInputs(): HTMLInputElement[] {
    return Array.from(modalPanel().querySelectorAll<HTMLInputElement>('.admin-users__input'));
  }

  /** The current values of those inputs, as strings. */
  const quotaValues = () => quotaInputs().map((i) => i.value);

  type Bandwidth = typeof bandwidthA;

  /** GET mock whose bandwidth deliveries stay pending until the test resolves/rejects them. */
  function pendingBandwidth() {
    const deliveries: Array<{
      path: string;
      resolve: (v: Bandwidth) => void;
      reject: (e: Error) => void;
    }> = [];
    const get = vi.fn((endpoint: string) => {
      const path = endpoint.split('?')[0];
      if (path === '/api/v1/admin/users') return Promise.resolve({ users: [userA, userB] });
      return new Promise<Bandwidth>((resolve, reject) => {
        deliveries.push({ path, resolve, reject });
      });
    });
    const pendingFor = (path: string, occurrence = 1) =>
      deliveries.filter((d) => d.path === path)[occurrence - 1];
    return { get, pendingFor };
  }

  function mountWith(get: ReturnType<typeof pendingBandwidth>['get']) {
    const put = vi.fn(async () => ({ message: 'ok' }));
    const client = {
      get,
      post: vi.fn(),
      put,
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    return { w: mountHubPage(client), put };
  }

  /** script-setup internals ride instance.setupState (S-admin-018 pin precedent). */
  const relayState = (w: VueWrapper) =>
    (
      w.vm.$ as unknown as {
        setupState: {
          relayBandwidth: Bandwidth | null;
          relaySeed: { quotaInGiB: string; quotaOutGiB: string; maxStreams: string };
        };
      }
    ).setupState;

  it('A-then-B: a late A load cannot reseed B — the Save PUTs B’s diff, never A’s seed', async () => {
    const bwB: Bandwidth = {
      ...bandwidthA,
      user_id: 'u-2',
      quota_bytes_in: 0,
      quota_bytes_out: 549755813888, // 512 GiB
      max_concurrent_streams: 8,
      throttle_bps: 0,
    };
    const { get, pendingFor } = pendingBandwidth();
    const { w, put } = mountWith(get);
    await flushPromises();
    await relayBtn(w, 'alice')!.trigger('click'); // open A (id 1) — GET pending
    await flushPromises();
    await relayBtn(w, 'bob')!.trigger('click'); // switch to B (id 2) while A is in flight
    await flushPromises();
    // B lands first: the form shows B's limits.
    pendingFor('/api/v1/admin/users/2/bandwidth')!.resolve(bwB);
    await flushPromises();
    expect(quotaValues()).toEqual(['0', '512', '8']);
    // A lands LATE: the superseded run must discard itself — no reseed of the
    // inputs, the change baseline, or the throttle under B's header.
    pendingFor('/api/v1/admin/users/1/bandwidth')!.resolve(bandwidthA);
    await flushPromises();
    expect(quotaValues()).toEqual(['0', '512', '8']);
    // The named harm: edit streams, Save — the PUT must diff against B's seed.
    const streams = quotaInputs()[2];
    streams.value = '9';
    streams.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/users/2/quota', {
      quota_bytes_in: 0,
      quota_bytes_out: 549755813888,
      max_concurrent_streams: 9,
    });
    w.unmount();
  });

  it('reopening the same user: the superseded first load cannot clobber the fresh reload', async () => {
    // Same entity id on both runs, so the keying alone cannot separate them —
    // this pin convicts the lane's generation ticket specifically.
    const fresh: Bandwidth = {
      ...bandwidthA,
      quota_bytes_in: 0,
      quota_bytes_out: 0,
      max_concurrent_streams: 8,
      throttle_bps: 0,
    };
    const { get, pendingFor } = pendingBandwidth();
    const { w } = mountWith(get);
    await flushPromises();
    await relayBtn(w, 'alice')!.trigger('click'); // GET #1 pending
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    await relayBtn(w, 'alice')!.trigger('click'); // reopen the SAME id — GET #2 pending
    await flushPromises();
    pendingFor('/api/v1/admin/users/1/bandwidth', 2)!.resolve(fresh);
    await flushPromises();
    expect(quotaValues()[2]).toBe('8');
    // The FIRST load lands late, after the reload it was superseded by.
    pendingFor('/api/v1/admin/users/1/bandwidth', 1)!.resolve(bandwidthA);
    await flushPromises();
    expect(quotaValues()[2]).toBe('8');
    w.unmount();
  });

  it('closing the modal discards a late load failure — no toast for invalidated work', async () => {
    const { get, pendingFor } = pendingBandwidth();
    const { w } = mountWith(get);
    await flushPromises();
    await relayBtn(w, 'alice')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    // No newer run has started, so only the entity-id key (relayUser is null
    // again) can discard this rejection — it must not toast, and it must not
    // touch a modal the admin already closed.
    pendingFor('/api/v1/admin/users/1/bandwidth')!.reject(new Error('bw boom'));
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'bw boom')).toBe(false);
    w.unmount();
  });

  it('closing the modal discards a late load success — no seed behind a closed modal', async () => {
    const { get, pendingFor } = pendingBandwidth();
    const { w } = mountWith(get);
    await flushPromises();
    await relayBtn(w, 'alice')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    pendingFor('/api/v1/admin/users/1/bandwidth')!.resolve(bandwidthA);
    await flushPromises();
    expect(relayState(w).relayBandwidth).toBeNull();
    expect(relayState(w).relaySeed.quotaInGiB).toBe('0');
    w.unmount();
  });
});
