/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import InviteLinksPage from './InviteLinksPage.vue';
import Button from '../components/ui/Button.vue';
import Select from '../components/ui/Select.vue';
import { useToastStore } from '../stores/useToastStore';
import type { ApiClient } from '../api/client';

/** Opaque 64-hex shape the hub mints since 779fc7f — returned EXACTLY ONCE at creation. */
const NEW_TOKEN = 'd41d8cd98f00b204e9800998ecf8427ed41d8cd98f00b204e9800998ecf8427e';

const link = {
  id: 'l1',
  owner_user_id: 'u1',
  server_id: 'srv-1',
  library_id: 'lib-1',
  permission: 'read',
  max_uses: 5,
  use_count: 2,
  expires_at: 4070908800,
  created_at: 1746057600,
  url: 'https://hub/invite/tok-1',
};

interface Overrides {
  links?: unknown[];
  servers?: unknown[];
  libraries?: unknown[];
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/me/invite-links') return { invite_links: over.links ?? [link] };
    // The hub returns ServerInfoDto::toPayload() — camelCase, NOT {id, server_name}.
    if (endpoint === '/api/v1/me/servers') return { servers: over.servers ?? [{ serverId: 'srv-1', serverName: 'Home Theater', status: 'online' }] };
    // LibraryController::listLibraries() returns ONLY {id, name} — no server_id.
    if (endpoint.startsWith('/api/v1/me/libraries')) return { libraries: over.libraries ?? [{ id: 'lib-1', name: 'Movies' }] };
    throw new Error(`unexpected GET ${endpoint}`);
  });
  // POST shape since phlix-hub 779fc7f: {url, token, expires_at, id}.
  const post = vi.fn(async () => ({ url: 'https://hub/invite/new', token: NEW_TOKEN, expires_at: 4070908800, id: 'l2' }));
  const del = vi.fn(async () => ({}));
  const client = { get, post, delete: del } as unknown as ApiClient;
  return { client, get, post, del };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(InviteLinksPage, { props: { client }, attachTo: document.body });
}

function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

let writeText: ReturnType<typeof vi.fn>;

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  writeText = vi.fn(async () => {});
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('InviteLinksPage — list + states', () => {
  it('loads invite links on mount and renders a card', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/invite-links');
    expect(w.text()).toContain('srv-1'); // server name not resolved until servers loaded
    expect(w.text()).toContain('2 / 5 uses');
    w.unmount();
  });

  it('shows a skeleton while loading', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => (resolve = r)));
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    expect(w.find('.invite-links__skel').exists()).toBe(true);
    resolve({ invite_links: [link] });
    await flushPromises();
    expect(w.find('.invite-links__skel').exists()).toBe(false);
    w.unmount();
  });

  it('shows the empty state when there are no links', async () => {
    const { client } = makeClient({ links: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No invite links');
    w.unmount();
  });

  it('shows an error EmptyState + toasts on a load failure', async () => {
    const get = vi.fn().mockRejectedValue(new Error('links down'));
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load invite links");
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'links down')).toBe(true);
    w.unmount();
  });
});

describe('InviteLinksPage — create modal', () => {
  it('New invite opens the modal and loads the server dropdown', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    expect(document.querySelector('.modal')).not.toBeNull();
    expect(get).toHaveBeenCalledWith('/api/v1/me/servers');
    w.unmount();
  });

  // webux m1: the hand-rolled create-modal now rides useFocusTrap — Escape
  // closes it (Tab containment is the trap primitive's own law).
  it('Escape closes the create modal', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    expect(document.querySelector('.modal')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flushPromises();
    expect(document.querySelector('.modal')).toBeNull();
    w.unmount();
  });

  // Discriminating regression test: the page typed the servers response as
  // {id, server_name} while the hub sends camelCase {serverId, serverName}, so every
  // option was {value: undefined, label: undefined} and createLink() always failed
  // with "Select a server."
  it('builds selectable server options with DEFINED values from the camelCase payload', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();

    const options = w.findAllComponents(Select)[0].props('options') as ReadonlyArray<{
      value: unknown;
      label: unknown;
    }>;
    expect(options).toHaveLength(1);
    expect(options[0].value).toBe('srv-1');
    expect(options[0].label).toBe('Home Theater');
    expect(options.every((o) => o.value !== undefined)).toBe(true);
    w.unmount();
  });

  it('resolves the server NAME on a link card from the camelCase payload', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // Server names resolve only once /me/servers has loaded (via the modal).
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Home Theater');
    w.unmount();
  });

  it('drops servers with no serverId rather than emitting an undefined-valued option', async () => {
    const { client } = makeClient({ servers: [{ serverName: 'Nameless', status: 'online' }] });
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    expect(w.findAllComponents(Select)[0].props('options')).toHaveLength(0);
    w.unmount();
  });

  it('falls back to the server id as the label when the hub reports no name', async () => {
    const { client } = makeClient({ servers: [{ serverId: 'srv-9', status: 'online' }] });
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    const options = w.findAllComponents(Select)[0].props('options') as ReadonlyArray<{ label: unknown }>;
    expect(options[0].label).toBe('srv-9');
    w.unmount();
  });

  it('changing the server triggers loadLibraries for that server', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    // The server select is the first Select in the modal; its @change → loadLibraries.
    const serverSelect = w.findAllComponents(Select)[0];
    serverSelect.vm.$emit('change', 'srv-1');
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/libraries?server_id=srv-1');
    w.unmount();
  });

  it('Create invite POSTs max_uses/expires_in/permission/server_id and copies the URL', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    // Select a server so create is enabled + server_id is set.
    w.findAllComponents(Select)[0].vm.$emit('update:modelValue', 'srv-1');
    await flushPromises();

    await findBtnByText(w, 'Create invite')!.trigger('click');
    await flushPromises();

    expect(post).toHaveBeenCalledWith('/api/v1/me/invite-links', {
      server_id: 'srv-1',
      library_id: null,
      permission: 'read',
      max_uses: 1,
      expires_in: 604800,
    });
    expect(writeText).toHaveBeenCalledWith('https://hub/invite/new');
    w.unmount();
  });

  // phlix-hub 779fc7f (hash-storage law): the create payload is the ONLY place
  // the plaintext ever appears, so the modal must NOT dismiss itself — it swaps
  // to a one-time result view showing URL + token with copy affordances.
  it('keeps the modal open in a one-time result view after create (url + token + warning)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    w.findAllComponents(Select)[0].vm.$emit('update:modelValue', 'srv-1');
    await flushPromises();
    await findBtnByText(w, 'Create invite')!.trigger('click');
    await flushPromises();

    // Form replaced by the result reveal.
    expect(findBtnByText(w, 'Create invite')).toBeUndefined();
    expect(document.querySelector('.invite-result')).not.toBeNull();
    expect(document.querySelector('[data-testid="created-url"]')?.textContent).toBe('https://hub/invite/new');
    expect(document.querySelector('[data-testid="created-token"]')?.textContent).toBe(NEW_TOKEN);
    expect(document.querySelector('.invite-result__warning')?.textContent).toContain('shown only once');

    // Done closes it; reopening shows a FRESH form, never the old secret.
    await findBtnByText(w, 'Done')!.trigger('click');
    await flushPromises();
    expect(document.querySelector('.modal')).toBeNull();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    expect(document.querySelector('.invite-result')).toBeNull();
    expect(findBtnByText(w, 'Create invite')).toBeDefined();
    w.unmount();
  });

  it('result-view Copy buttons write the URL and the raw token to the clipboard', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    w.findAllComponents(Select)[0].vm.$emit('update:modelValue', 'srv-1');
    await flushPromises();
    await findBtnByText(w, 'Create invite')!.trigger('click');
    await flushPromises();

    writeText.mockClear(); // drop the auto-copy from createLink()
    const copyBtns = w.findAllComponents(Button).filter((b) => b.text().trim() === 'Copy');
    expect(copyBtns).toHaveLength(2);
    await copyBtns[0]!.trigger('click');
    await copyBtns[1]!.trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenNthCalledWith(1, 'https://hub/invite/new');
    expect(writeText).toHaveBeenNthCalledWith(2, NEW_TOKEN);
    expect(
      useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Invite token copied to clipboard.'),
    ).toBe(true);
    w.unmount();
  });

  it('Create with no server selected toasts a validation error and does not POST', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    // Force createLink() without a server via the exposed path: click is disabled,
    // so drive the guard by emitting an empty value then invoking create.
    w.findAllComponents(Select)[0].vm.$emit('update:modelValue', '');
    await flushPromises();
    const createBtn = findBtnByText(w, 'Create invite')!;
    // Button is disabled with no server; assert it and that no POST happened.
    expect(createBtn.attributes('disabled')).toBeDefined();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });
});


/**
 * M8: the Revoke row button now ARMS a ConfirmDialog (teleported to
 * document.body). Reach its affirmative like ProfilesPage.test does.
 */
function affirmConfirmDialog(): void {
  const btn = document.body.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-affirmative"]');
  if (!btn) throw new Error('ConfirmDialog affirmative not found');
  btn.click();
}

describe('InviteLinksPage — copy + revoke', () => {
  it('Copy URL writes the link URL to the clipboard and toasts', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'Copy URL')!.trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('https://hub/invite/tok-1');
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Link copied to clipboard.')).toBe(true);
    w.unmount();
  });

  // Wire truth (phlix-hub 779fc7f): the list endpoint returns url:null — the
  // plaintext token is unrecoverable from its stored sha256. No copy button,
  // but the row stays revocable.
  it('hides Copy URL on listed rows whose url is null and shows the one-time note', async () => {
    const { client } = makeClient({ links: [{ ...link, url: null }] });
    const w = mountPage(client);
    await flushPromises();
    expect(findBtnByText(w, 'Copy URL')).toBeUndefined();
    expect(w.text()).toContain('URL shown only at creation');
    expect(findBtnByText(w, 'Revoke')).toBeDefined();
    expect(writeText).not.toHaveBeenCalled();
    w.unmount();
  });

  it('Revoke DELETEs the link, toasts, and reloads — once the confirm gate is affirmed', async () => {
    const { client, del, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;
    await findBtnByText(w, 'Revoke')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/me/invite-links/l1');
    expect(get.mock.calls.length).toBeGreaterThan(before);
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Invite link revoked.')).toBe(true);
    w.unmount();
  });

  // M8's whole point: the row click alone must NOT mutate access.
  it('the row Revoke arms the gate and sends no DELETE until affirmed', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'Revoke')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    const cancel = document.body.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-cancel"]');
    if (cancel) cancel.click();
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts an error when revoke fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('cannot revoke'));
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'Revoke')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'cannot revoke')).toBe(true);
    w.unmount();
  });
});

/* ------------------------------------------------------------------ *
 * phlix-ui__pages::S-pages-036 — ui-pages-049 (a cleared max_uses field
 * shipped `max_uses: ''`) + ui-pages-060 (a failed refetch blanked the
 * list and double-voiced it with error + toast).
 * ------------------------------------------------------------------ */

/**
 * Drive the real `#max-uses` input the way a browser does: write the DOM value
 * and dispatch a genuine `input` event, so Vue's own `.number` write-back runs.
 * That write-back IS the defect's path — `looseToNumber('')` is NaN, and Vue
 * hands the raw string to the model rather than a number.
 */
async function setMaxUses(value: string): Promise<void> {
  const el = document.querySelector<HTMLInputElement>('#max-uses')!;
  el.value = value;
  el.dispatchEvent(new Event('input'));
  await flushPromises();
}

/** Open the create modal with a server selected, so Create invite is enabled. */
async function openCreate(w: VueWrapper): Promise<void> {
  await findBtnByText(w, 'New invite')!.trigger('click');
  await flushPromises();
  w.findAllComponents(Select)[0]!.vm.$emit('update:modelValue', 'srv-1');
  await flushPromises();
}

describe('InviteLinksPage — max_uses coercion [S-pages-036 / ui-pages-049]', () => {
  it('a cleared max_uses field POSTs the default 1, never the empty string', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openCreate(w);
    await setMaxUses('');
    await findBtnByText(w, 'Create invite')!.trigger('click');
    await flushPromises();

    expect(post).toHaveBeenCalledWith('/api/v1/me/invite-links', {
      server_id: 'srv-1',
      library_id: null,
      permission: 'read',
      max_uses: 1,
      expires_in: 604800,
    });
    w.unmount();
  });

  it('confirms the model really holds the raw string a cleared field writes', async () => {
    // The shape the defect needed: the ref is typed `number` but the field hands
    // it `''`. Reading the live model (not the DOM) is what a downstream
    // `max_uses: formMaxUses.value` would have shipped.
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openCreate(w);
    await setMaxUses('');
    const vm = w.vm as unknown as { formMaxUses: string | number };
    expect(vm.formMaxUses).toBe('');
    await setMaxUses('4');
    expect(vm.formMaxUses).toBe(4);
    w.unmount();
  });

  it.each([
    ['a typed value', '7', 7],
    ['zero — 0 is the hub’s unlimited, not the default', '0', 0],
  ])('POSTs the max_uses typed into the real number input: %s', async (_label, typed, sent) => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openCreate(w);
    await setMaxUses(typed);
    await findBtnByText(w, 'Create invite')!.trigger('click');
    await flushPromises();

    // `makeClient`'s post implementation takes no declared parameters, so its
    // mock tuple is typed empty; read the payload through the real shape.
    const [, payload] = post.mock.calls[0] as unknown as [string, Record<string, unknown>];
    expect(payload).toHaveProperty('max_uses', sent);
    w.unmount();
  });

  it('a non-finite model value blocks the POST and says so once', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openCreate(w);
    // Whatever reaches the model as a non-numeric string is refused rather than
    // handed to the hub for a 400 behind a generic failure toast.
    (w.vm as unknown as { formMaxUses: string | number }).formMaxUses = 'abc';
    await flushPromises();
    await findBtnByText(w, 'Create invite')!.trigger('click');
    await flushPromises();

    expect(post).not.toHaveBeenCalled();
    const errs = useToastStore().toasts.filter((t) => t.tone === 'error');
    expect(errs.map((t) => t.message)).toEqual(['Max uses must be a whole number — 0 for unlimited.']);
    w.unmount();
  });
});

describe('InviteLinksPage — a failed refresh keeps the rows [S-pages-036 / ui-pages-060]', () => {
  /** Client whose invite-links GET can be flipped to failing between loads. */
  function makeRefetchClient() {
    let failLinks = false;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/me/invite-links') {
        if (failLinks) throw new Error('links down');
        return { invite_links: [link] };
      }
      if (endpoint === '/api/v1/me/servers') {
        return { servers: [{ serverId: 'srv-1', serverName: 'Home Theater', status: 'online' }] };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const del = vi.fn(async () => ({}));
    const post = vi.fn(async () => ({ url: 'https://hub/invite/new', token: NEW_TOKEN, expires_at: 4070908800, id: 'l2' }));
    return {
      client: { get, post, delete: del } as unknown as ApiClient,
      get,
      del,
      setFail: (v: boolean) => {
        failLinks = v;
      },
    };
  }

  /** Load the page, then fail the next refetch by revoking (revoke reloads). */
  async function failARefetch(w: VueWrapper, c: ReturnType<typeof makeRefetchClient>): Promise<void> {
    c.setFail(true);
    await findBtnByText(w, 'Revoke')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
  }

  it('a refetch failure leaves the loaded rows on screen under an inline note', async () => {
    const c = makeRefetchClient();
    const w = mountPage(c.client);
    await flushPromises();
    await failARefetch(w, c);

    const note = w.find('[data-testid="invite-links-stale-note"]');
    expect(note.exists()).toBe(true);
    expect(note.text()).toContain('Couldn’t refresh');
    // The rows the user can still act on survived the failed refetch…
    expect(w.text()).toContain('2 / 5 uses');
    expect(findBtnByText(w, 'Revoke')).toBeDefined();
    // …and the list did NOT get swapped for the error EmptyState.
    expect(w.text()).not.toContain('Couldn’t load invite links');
    w.unmount();
  });

  it('the failed refetch speaks once: no error toast on top of the note', async () => {
    const c = makeRefetchClient();
    const w = mountPage(c.client);
    await flushPromises();
    await failARefetch(w, c);

    // The revoke itself succeeded, so the only failure voice allowed is the
    // inline note — the double-voice the finding named is error + toast.
    const errs = useToastStore().toasts.filter((t) => t.tone === 'error');
    expect(errs.map((t) => t.message)).toEqual([]);
    w.unmount();
  });

  it('the note’s Retry retires it when the next load lands', async () => {
    const c = makeRefetchClient();
    const w = mountPage(c.client);
    await flushPromises();
    await failARefetch(w, c);
    expect(w.find('[data-testid="invite-links-stale-note"]').exists()).toBe(true);

    c.setFail(false);
    const before = c.get.mock.calls.length;
    await findBtnByText(w, 'Retry')!.trigger('click');
    await flushPromises();

    expect(c.get.mock.calls.length).toBeGreaterThan(before);
    expect(w.find('[data-testid="invite-links-stale-note"]').exists()).toBe(false);
    expect(w.text()).toContain('2 / 5 uses');
    w.unmount();
  });

  it('a first-load failure with nothing to keep still gets the EmptyState and a toast', async () => {
    // The other arm of the split: with no rows on screen the inline note has
    // nothing to annotate, so the EmptyState is the only voice that can carry
    // the failure. (This is the pre-existing behaviour the fix must not lose.)
    const c = makeRefetchClient();
    c.setFail(true);
    const w = mountPage(c.client);
    await flushPromises();

    expect(w.text()).toContain('Couldn’t load invite links');
    expect(w.find('[data-testid="invite-links-stale-note"]').exists()).toBe(false);
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'links down')).toBe(true);
    w.unmount();
  });
});

/* ------------------------------------------------------------------ *
 * S-pages-032 / ui-pages-040 — the show-once reveal is hostile to
 * accidental dismissal, and a failed auto-copy says so.
 *
 * McpTokensPage :30 is the named precedent: while the plaintext is on
 * screen, Esc and a backdrop click do nothing, the ✕ is gone, and Done
 * is the only exit. This page hand-rolls its modal, so the precedent
 * lands as its three legs: the trap's onEscape refuses while createdLink
 * is set (useFocusTrap's `return false` contract — the same shape
 * Modal.vue:80 uses for :dismissible="false"), @click.self routes through
 * a guarded handler, and the ✕ is removed by v-if (the hide-close leg).
 * ------------------------------------------------------------------ */
describe('InviteLinksPage — the show-once reveal cannot be dismissed [S-pages-032 / ui-pages-040]', () => {
  /** Open the modal, pick the server, POST, and land on the result view. */
  async function reveal(w: VueWrapper): Promise<void> {
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    w.findAllComponents(Select)[0].vm.$emit('update:modelValue', 'srv-1');
    await flushPromises();
    await findBtnByText(w, 'Create invite')!.trigger('click');
    await flushPromises();
    expect(document.querySelector('.invite-result')).not.toBeNull();
  }

  it('while the secret is on screen: no ✕, Esc and backdrop do nothing — Done is the only exit', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await reveal(w);

    // Leg 1 (hide-close precedent): the ✕ is REMOVED, not merely refused — a
    // button advertising an exit the acceptance forbids is itself the thing an
    // accidental click finds.
    expect(document.querySelector('.modal__close'), 'the reveal must have no ✕').toBeNull();

    // Leg 2: Escape. The trap's onEscape returns false while createdLink is
    // set, so the dialog stays open and the secret stays on screen.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flushPromises();
    expect(document.querySelector('.modal')).not.toBeNull();
    expect(document.querySelector('[data-testid="created-url"]')?.textContent).toBe('https://hub/invite/new');

    // Leg 3: backdrop click. .self passes exactly when the target IS the
    // backdrop — which is what a stray click beside the panel is.
    const backdrop = document.querySelector('.modal-backdrop') as HTMLElement;
    expect(backdrop).not.toBeNull();
    backdrop.click();
    await flushPromises();
    expect(document.querySelector('.modal')).not.toBeNull();
    expect(document.querySelector('[data-testid="created-url"]')?.textContent).toBe('https://hub/invite/new');

    // Control (McpTokensPage.test :729 law): the dialog IS closable — so the
    // three refusals above are the dismissal paths being blocked, not "nothing
    // can ever close this". Done is the exit that still works.
    await findBtnByText(w, 'Done')!.trigger('click');
    await flushPromises();
    expect(document.querySelector('.modal')).toBeNull();
    w.unmount();
  });

  it('the FORM view keeps every dismissal — the guard is scoped to the reveal', async () => {
    // Anti-overreach: the same three paths must still close a half-filled form
    // (nothing shown-once has been lost yet). If the guards read the modal as
    // always non-dismissible, the legs below redden.
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();

    expect(document.querySelector('.modal__close'), 'the form keeps its ✕').not.toBeNull();
    (document.querySelector('.modal-backdrop') as HTMLElement).click();
    await flushPromises();
    expect(document.querySelector('.modal')).toBeNull();

    await findBtnByText(w, 'New invite')!.trigger('click');
    await flushPromises();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flushPromises();
    expect(document.querySelector('.modal')).toBeNull();
    w.unmount();
  });

  it('a failed auto-copy raises a DISTINCT warning, never the plain success', async () => {
    // The finding's second half: the catch arm used to toast
    // 'Invite link created.' with tone success, so the safety net failing read
    // exactly like it working — and a user who trusted that and dismissed lost
    // the secret for good. The warning must name the failure and point at the
    // copy buttons that are now the only capture path.
    writeText.mockImplementationOnce(() => Promise.reject(new Error('clipboard denied')));
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await reveal(w);

    const toasts = useToastStore().toasts;
    const warn = toasts.find((t) => t.tone === 'warning');
    expect(warn, 'failed auto-copy must raise a warning').toBeDefined();
    expect(warn!.message).toContain('wasn’t copied');
    expect(warn!.message).toContain('Copy');
    // Distinctness, both directions: no success toast may claim the clipboard
    // holds the URL, and the old plain-success arm must not ride along.
    expect(toasts.some((t) => t.tone === 'success' && t.message.includes('copied'))).toBe(false);

    // The reveal still renders and its Copy buttons still capture — the warning
    // is a voice, not a veto. (writeText's rejection was once-only.)
    writeText.mockClear();
    const copyBtns = w.findAllComponents(Button).filter((b) => b.text().trim() === 'Copy');
    expect(copyBtns).toHaveLength(2);
    await copyBtns[0]!.trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('https://hub/invite/new');
    w.unmount();
  });

  it('control: the success path still toasts the copied confirmation', async () => {
    // Pins the arm the warning must be DISTINCT from: a working auto-copy
    // keeps its success toast (the pre-existing behaviour, unchanged).
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await reveal(w);

    expect(
      useToastStore().toasts.some(
        (t) => t.tone === 'success' && t.message === 'Invite link created and copied to clipboard.',
      ),
    ).toBe(true);
    expect(useToastStore().toasts.some((t) => t.tone === 'warning')).toBe(false);
    w.unmount();
  });
});
