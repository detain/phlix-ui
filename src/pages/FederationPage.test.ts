/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import FederationPage from './FederationPage.vue';
import Button from '../components/ui/Button.vue';
import Badge from '../components/ui/Badge.vue';
import { useToastStore } from '../stores/useToastStore';
import { api, type ApiClient } from '../api/client';
import { ApiError } from '../api/errors';
import { ERROR_MESSAGES } from '../i18n/errors';

// Raw peer shape from GET /api/v1/me/federation/peers (snake_case). The hub
// enriches each peer with shared_library_count; last_sync maps from
// last_connected_at (falling back to last_seen_at).
const hubPeer = {
  id: 'p1',
  name: 'Friend Server',
  url: 'https://friend.example.com',
  status: 'connected',
  shared_library_count: 5,
  last_connected_at: '2026-05-27T00:00:00Z',
};

interface Overrides {
  peers?: unknown[];
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/me/federation/peers') return { peers: over.peers ?? [hubPeer] };
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async (): Promise<Record<string, unknown>> => ({}));
  const del = vi.fn(async (): Promise<Record<string, unknown>> => ({}));
  const client = { get, post, delete: del } as unknown as ApiClient;
  return { client, get, post, del };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(FederationPage, { props: { client }, attachTo: document.body });
}

function findBtn(w: VueWrapper, label: string) {
  return w.findAllComponents(Button).find((b) => b.attributes('aria-label') === label);
}

/**
 * R13-05/06: row actions now arm the shared ConfirmDialog (teleported Modal) —
 * click its affirmative in document.body to let the action run.
 */
function affirmConfirmDialog(): void {
  const btn = document.body.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-affirmative"]');
  if (!btn) throw new Error('ConfirmDialog affirmative not found');
  btn.click();
}
function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

/** Fill the (now three-field) add-peer form. */
async function fillAddPeer(
  w: VueWrapper,
  vals: { name?: string; url?: string; key?: string } = {},
): Promise<void> {
  await w.find('input[aria-label="Peer name"]').setValue(vals.name ?? 'New Peer');
  await w.find('input[aria-label="Peer server URL"]').setValue(vals.url ?? 'https://new-peer.example.com');
  await w.find('input[aria-label="Peer public key"]').setValue(vals.key ?? 'PUBKEY123');
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('FederationPage — list + states', () => {
  it('renders a peer row with name, url, shared libraries, last sync, status', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/federation/peers');
    const text = w.text();
    expect(text).toContain('Friend Server');
    expect(text).toContain('https://friend.example.com');
    expect(text).toContain('5'); // shared_library_count
    expect(w.find('[data-testid="status-p1"]').text()).toContain('Connected');
    w.unmount();
  });

  it('shows a skeleton while loading, then the content', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => (resolve = r)));
    const client = { get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.federation__skel').exists()).toBe(true);
    resolve({ peers: [hubPeer] });
    await flushPromises();
    expect(w.find('.federation__skel').exists()).toBe(false);
    expect(w.find('.federation__table').exists()).toBe(true);
    w.unmount();
  });

  it('shows an empty state but still renders the add-peer form when there are no peers', async () => {
    const { client } = makeClient({ peers: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No federation peers connected');
    expect(w.find('.federation__table').exists()).toBe(false);
    expect(w.find('.federation__form').exists()).toBe(true);
    w.unmount();
  });

  it('treats a response with no `peers` key as empty', async () => {
    const get = vi.fn(async () => ({}));
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain('No federation peers connected');
    w.unmount();
  });

  it('renders "Never" and "—" for a peer with no last_sync / shared count', async () => {
    const { client } = makeClient({
      peers: [{ id: 'p2', name: 'Bare', url: 'https://bare', status: 'pending' }],
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Never');
    expect(w.text()).toContain('—');
    w.unmount();
  });

  it('falls back to the shared api singleton when no client prop is given', async () => {
    const spy = vi.spyOn(api, 'get').mockResolvedValue({ peers: [] } as never);
    const w = mount(FederationPage, { attachTo: document.body });
    await flushPromises();
    expect(spy).toHaveBeenCalledWith('/api/v1/me/federation/peers');
    expect(w.text()).toContain('No federation peers connected');
    w.unmount();
  });
});

describe('FederationPage — load errors', () => {
  it('shows an error EmptyState + toasts when peers fail to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('federation down'));
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load federation peers");
    expect(w.text()).toContain('federation down');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'federation down')).toBe(true);
    w.unmount();
  });

  it('uses a generic message for a non-Error rejection', async () => {
    const get = vi.fn().mockRejectedValue('weird');
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load federation peers');
    w.unmount();
  });

  it('Retry re-loads after a failure', async () => {
    const get = vi
      .fn()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce({ peers: [hubPeer] });
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load federation peers");
    await findBtnByText(w, 'Retry')!.trigger('click');
    await flushPromises();
    expect(w.find('.federation__table').exists()).toBe(true);
    w.unmount();
  });
});

describe('FederationPage — status + remove', () => {
  it.each([
    ['connected', 'Connected'],
    ['disconnected', 'Disconnected'],
    ['suspended', 'Suspended'],
    ['pending', 'Pending'],
    ['blocked', 'blocked'],
  ])('renders the %s status as "%s"', async (status, label) => {
    const { client } = makeClient({ peers: [{ ...hubPeer, status }] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="status-p1"]').text()).toContain(label);
    w.unmount();
  });

  it('renders a SUSPENDED peer with a real "Suspended" label and a non-default tone', async () => {
    const { client } = makeClient({ peers: [{ ...hubPeer, status: 'suspended' }] });
    const w = mountPage(client);
    await flushPromises();
    const cell = w.find('[data-testid="status-p1"]');
    // A real word, not the raw lowercase enum value.
    expect(cell.text()).toContain('Suspended');
    expect(cell.text()).not.toContain('suspended');
    // A distinct, non-default tone (warning), NOT the neutral fall-through.
    const badge = cell.findComponent(Badge);
    expect(badge.classes()).toContain('phlix-badge--warning');
    expect(badge.classes()).not.toContain('phlix-badge--neutral');
    w.unmount();
  });

  it('shows a Remove button for peers of ANY status (delete works regardless)', async () => {
    const { client } = makeClient({
      peers: [
        { ...hubPeer, id: 'c', name: 'Conn', status: 'connected' },
        { ...hubPeer, id: 'd', name: 'Disc', status: 'disconnected' },
        { ...hubPeer, id: 'p', name: 'Pend', status: 'pending' },
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    expect(findBtn(w, 'Remove Conn')).toBeTruthy();
    expect(findBtn(w, 'Remove Disc')).toBeTruthy();
    expect(findBtn(w, 'Remove Pend')).toBeTruthy();
    w.unmount();
  });

  it('remove → DELETEs the peer, toasts, and reloads', async () => {
    const { client, del, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;
    // R13-06: the click only arms the dialog; deletion waits for affirmation.
    await findBtn(w, 'Remove Friend Server')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    affirmConfirmDialog();
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/me/federation/peers/p1');
    expect(get.mock.calls.length).toBeGreaterThan(before);
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Peer removed.')).toBe(true);
    w.unmount();
  });

  it('toasts when remove fails (non-Error fallback)', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce('nope');
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Remove Friend Server')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === 'Couldn’t remove peer.')).toBe(true);
    w.unmount();
  });

  it('the remove dialog names the peer and the re-pairing cost (R13-06)', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Remove Friend Server')!.trigger('click');
    await flushPromises();
    const message = document.body.querySelector('.phlix-confirm__message');
    expect(message?.textContent).toContain('Friend Server');
    expect(message?.textContent).toContain('pairing again');
    expect(message?.textContent).toContain('This cannot be undone.');
    // Dismissing must not delete.
    const cancel = Array.from(document.body.querySelectorAll<HTMLButtonElement>('.phlix-modal__footer button'))
      .find((b) => b.dataset.testid !== 'confirm-dialog-affirmative');
    cancel!.click();
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    w.unmount();
  });
});

describe('FederationPage — add peer (createPeer)', () => {
  it('add peer → POSTs url+name+public_key, toasts, clears the form, and reloads', async () => {
    const { client, post, get } = makeClient({ peers: [] });
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;
    await fillAddPeer(w, { name: 'New Peer', url: 'https://new-peer.example.com', key: 'PUBKEY123' });
    await w.find('.federation__form').trigger('submit');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/me/federation/peers', {
      url: 'https://new-peer.example.com',
      name: 'New Peer',
      public_key: 'PUBKEY123',
    });
    expect((w.find('input[aria-label="Peer server URL"]').element as HTMLInputElement).value).toBe('');
    expect(get.mock.calls.length).toBeGreaterThan(before);
    expect(useToastStore().toasts.some((t) => t.tone === 'success')).toBe(true);
    w.unmount();
  });

  it('does not POST when required fields are missing (guard)', async () => {
    const { client, post } = makeClient({ peers: [] });
    const w = mountPage(client);
    await flushPromises();
    await w.find('input[aria-label="Peer server URL"]').setValue('https://only-url.example.com');
    await w.find('.federation__form').trigger('submit');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('keeps "Add peer" enabled and names every missing field inline on submit (S-pages-031)', async () => {
    const { client, post } = makeClient({ peers: [] });
    const w = mountPage(client);
    await flushPromises();
    const add = findBtnByText(w, 'Add peer')!;
    // The button is NEVER disabled for incomplete fields: a screen-reader
    // user can reach it and is told WHY the submit will not go through.
    expect((add.element as HTMLButtonElement).disabled).toBe(false);

    await w.find('.federation__form').trigger('submit');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();

    // Each empty field announces itself: aria-invalid + aria-describedby
    // pointing at a visible, required-reason message.
    for (const label of ['Peer name', 'Peer server URL', 'Peer public key']) {
      const input = w.find(`input[aria-label="${label}"]`);
      expect(input.attributes('aria-invalid')).toBe('true');
      const msgId = input.attributes('aria-describedby');
      expect(msgId).toBeTruthy();
      const msg = document.getElementById(msgId!);
      expect(msg).not.toBeNull();
      expect(msg!.textContent).toContain('required');
    }

    // Typing into a field clears ITS error while the others stay named.
    await w.find('input[aria-label="Peer server URL"]').setValue('https://new-peer.example.com');
    await flushPromises();
    const url = w.find('input[aria-label="Peer server URL"]');
    expect(url.attributes('aria-invalid')).toBeUndefined();
    expect(url.attributes('aria-describedby')).toBeUndefined();
    expect(w.find('input[aria-label="Peer name"]').attributes('aria-invalid')).toBe('true');

    // Completing the form submits normally.
    await fillAddPeer(w);
    await w.find('.federation__form').trigger('submit');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/me/federation/peers', {
      url: 'https://new-peer.example.com',
      name: 'New Peer',
      public_key: 'PUBKEY123',
    });
    expect(w.find('input[aria-label="Peer name"]').attributes('aria-invalid')).toBeUndefined();
    w.unmount();
  });

  it('toasts when add fails (Error)', async () => {
    const { client, post } = makeClient({ peers: [] });
    post.mockRejectedValueOnce(new Error('handshake failed'));
    const w = mountPage(client);
    await flushPromises();
    await fillAddPeer(w);
    await w.find('.federation__form').trigger('submit');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'handshake failed')).toBe(true);
    w.unmount();
  });

  it('toasts a generic message when add fails (non-Error)', async () => {
    const { client, post } = makeClient({ peers: [] });
    post.mockRejectedValueOnce('nope');
    const w = mountPage(client);
    await flushPromises();
    await fillAddPeer(w);
    await w.find('.federation__form').trigger('submit');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === 'Couldn’t add peer.')).toBe(true);
    w.unmount();
  });
});

// Wire-error survivor law (review ui__webux): the peers loader used to render
// the relay's raw `error` text into the EmptyState + toast. Registered codes
// localize through the contracts catalog; raw text never survives.
describe('FederationPage — wire-error survivor law', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  it('localizes a code-carrying ApiError through the catalog', async () => {
    const get = vi.fn().mockRejectedValue(new ApiError(RAW, 503, { error: RAW, code: 'server.offline' }));
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain(ERROR_MESSAGES.en['server.offline']);
    expect(w.text()).not.toContain('SQLSTATE');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === ERROR_MESSAGES.en['server.offline'])).toBe(true);
    w.unmount();
  });

  it('drops raw server text for a code-less ApiError (generic line)', async () => {
    const get = vi.fn().mockRejectedValue(new ApiError(RAW, 500, { error: RAW }));
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load federation peers');
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });
});

describe('FederationPage — add/remove toasts + Refresh (HUB-14/HUB-50)', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  it('localizes a coded add-peer failure toast and drops raw text', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValue(new ApiError(RAW, 503, { error: RAW, code: 'server.offline' }));
    const w = mountPage(client);
    await flushPromises();
    await fillAddPeer(w);
    await w.find('.federation__form').trigger('submit');
    await flushPromises();
    const msgs = useToastStore().toasts.map((t) => t.message);
    expect(msgs).toContain(ERROR_MESSAGES.en['server.offline']);
    expect(msgs.some((m) => m.includes('SQLSTATE'))).toBe(false);
    w.unmount();
  });

  it('localizes a coded remove-peer failure toast', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValue(new ApiError(RAW, 503, { error: RAW, code: 'server.offline' }));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Remove Friend Server')?.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    const msgs = useToastStore().toasts.map((t) => t.message);
    expect(msgs).toContain(ERROR_MESSAGES.en['server.offline']);
    expect(msgs.some((m) => m.includes('SQLSTATE'))).toBe(false);
    w.unmount();
  });

  it('Refresh re-fetches the peer list', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledTimes(1);
    await w.find('[data-testid="federation-refresh"]').trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledTimes(2);
    w.unmount();
  });
});

// phlix-ui-pages-039: the header docblock formerly recited a fabricated route
// trio (/api/v1/federation/peers, /api/v1/federation/connect,
// /api/v1/federation/peers/:id/disconnect) that never existed in this file's
// call bodies. The pin below reads the SFC source and asserts the header lists
// the THREE real routes with their methods, and that the fabricated non-/me
// forms can never come back.
describe('header docblock route truth (phlix-ui-pages-039)', () => {
  // `import.meta.glob(..., {query:'?raw'})` is the repo-proven way to read SFC
  // source as text under vitest (CommandPalette.test.ts precedent); a direct
  // `new URL(..., import.meta.url)` read fails under the jsdom transform.
  const pageSource = Object.values(
    import.meta.glob('./FederationPage.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0];
  const header = pageSource.slice(0, pageSource.indexOf('import {'));

  it('header lists the three real peer routes with their methods', () => {
    expect(header).toMatch(/GET\s+\/api\/v1\/me\/federation\/peers/);
    expect(header).toMatch(/POST\s+\/api\/v1\/me\/federation\/peers/);
    expect(header).toMatch(/DELETE\s+\/api\/v1\/me\/federation\/peers\/:id/);
  });

  it('header (and the rest of the file) carries no fabricated route forms', () => {
    // Every real call lives under /api/v1/me/federation/ — the bare
    // /api/v1/federation/ prefix, the /connect endpoint, and the
    // /:id/disconnect suffix are the fabricated shapes from the old header.
    expect(pageSource).not.toMatch(/\/api\/v1\/federation\//);
    expect(pageSource).not.toMatch(/federation\/connect/);
    expect(pageSource).not.toMatch(/peers\/:id\/disconnect/);
  });
});

// phlix-ui-pages-044 (S-ui-pages-28): the peer-name field is free-form prose
// (server display names); dir="auto" gives it a bidi seam. Scope control: the
// URL and public-key fields carry structured ASCII values and MUST stay out of
// the seam (dir=auto on non-free-text controls is over-application).
describe('FederationPage — free-text dir seam (phlix-ui-pages-044)', () => {
  it('gives the peer name input dir="auto"', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('input[aria-label="Peer name"]').attributes('dir')).toBe('auto');
    w.unmount();
  });

  it('leaves the structured URL/public-key fields without dir', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('input[aria-label="Peer server URL"]').attributes('dir')).toBeUndefined();
    expect(w.find('input[aria-label="Peer public key"]').attributes('dir')).toBeUndefined();
    w.unmount();
  });
});
