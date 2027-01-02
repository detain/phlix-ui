/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import FederationSharesPage from './FederationSharesPage.vue';
import Button from '../components/ui/Button.vue';
import Badge from '../components/ui/Badge.vue';
import { useToastStore } from '../stores/useToastStore';
import type { ApiClient } from '../api/client';
import { ApiError } from '../api/errors';
import { ERROR_MESSAGES } from '../i18n/errors';

const incomingOffer = {
  id: 'in1',
  peer_id: 'peer-a',
  library_id: 'lib-1',
  library_name: 'Movies',
  permission: 'read',
  status: 'pending',
  offered_at: 1746057600,
  responded_at: null,
  accepted_by: null,
};
const outgoingShare = {
  id: 'out1',
  library_id: 'lib-9',
  library_name: 'Shows',
  peer_id: 'peer-b',
  permission: 'readwrite',
  // Real federation_library_shares.status ENUM member (pending|active|revoked).
  status: 'active',
  shared_at: 1746057600,
  revoked_at: null,
};

interface Overrides {
  incoming?: unknown[];
  outgoing?: unknown[];
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint.endsWith('/incoming')) return { incoming_offers: over.incoming ?? [incomingOffer] };
    if (endpoint.endsWith('/outgoing')) return { outgoing_shares: over.outgoing ?? [outgoingShare] };
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async () => ({}));
  const del = vi.fn(async () => ({}));
  const client = { get, post, delete: del } as unknown as ApiClient;
  return { client, get, post, del };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(FederationSharesPage, { props: { client }, attachTo: document.body });
}

function findBtnByLabel(w: VueWrapper, label: string) {
  return w.findAllComponents(Button).find((b) => b.attributes('aria-label') === label);
}

/** Find the Badge whose rendered text matches `label` (e.g. the status badge). */
function findBadgeByText(w: VueWrapper, label: string) {
  return w.findAllComponents(Badge).find((b) => b.text().trim() === label);
}

/** Switch to the Outgoing tab and settle. */
async function openOutgoingTab(w: VueWrapper): Promise<void> {
  const outgoingTab = w.findAll('[role="tab"]').find((t) => t.text().trim().startsWith('Outgoing'))!;
  await outgoingTab.trigger('click');
  await flushPromises();
}

/**
 * S-pages-014 (ui-pages-018): the row Revoke button now ARMS the shared
 * ConfirmDialog, which renders inside a teleported `<Modal>` — reach its
 * affirmative through document.body, the same way ManageSharesPage.test does.
 */
function affirmConfirmDialog(): void {
  const btn = document.body.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-affirmative"]');
  if (!btn) throw new Error('ConfirmDialog affirmative not found');
  btn.click();
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('FederationSharesPage — load + tabs', () => {
  it('loads both incoming and outgoing on mount', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/federation/library-shares/incoming');
    expect(get).toHaveBeenCalledWith('/api/v1/me/federation/library-shares/outgoing');
    expect(w.text()).toContain('Movies'); // incoming (default tab)
    w.unmount();
  });

  it('switching to the Outgoing tab shows outgoing shares + peer', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const outgoingTab = w.findAll('[role="tab"]').find((t) => t.text().trim().startsWith('Outgoing'))!;
    await outgoingTab.trigger('click');
    await flushPromises();
    expect(outgoingTab.attributes('aria-selected')).toBe('true');
    expect(w.text()).toContain('Shows');
    expect(w.text()).toContain('peer-b');
    w.unmount();
  });

  it('shows the incoming empty state when there are no offers', async () => {
    const { client } = makeClient({ incoming: [], outgoing: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No incoming library share offers');
    w.unmount();
  });

  it('shows an incoming error EmptyState + toasts on failure', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/incoming')) throw new Error('incoming down');
      return { outgoing_shares: [] };
    });
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load incoming offers");
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'incoming down')).toBe(true);
    w.unmount();
  });
});

describe('FederationSharesPage — accept / reject', () => {
  it('Accept → POSTs the accept endpoint, toasts, and reloads', async () => {
    const { client, post, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;
    await findBtnByLabel(w, 'Accept share of Movies')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/me/federation/library-shares/incoming/in1/accept');
    expect(get.mock.calls.length).toBeGreaterThan(before);
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Share offer accepted.')).toBe(true);
    w.unmount();
  });

  it('Reject → POSTs the reject endpoint and toasts', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByLabel(w, 'Reject share of Movies')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/me/federation/library-shares/incoming/in1/reject');
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Share offer rejected.')).toBe(true);
    w.unmount();
  });

  it('toasts an error when accept fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('accept failed'));
    const w = mountPage(client);
    await flushPromises();
    await findBtnByLabel(w, 'Accept share of Movies')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'accept failed')).toBe(true);
    w.unmount();
  });

  it('disables the row buttons while an accept is in flight (per-row processing)', async () => {
    let resolvePost: (v: unknown) => void = () => {};
    const post = vi.fn(() => new Promise((r) => (resolvePost = r)));
    const get = vi.fn(async (endpoint: string) =>
      endpoint.endsWith('/incoming') ? { incoming_offers: [incomingOffer] } : { outgoing_shares: [] },
    );
    const w = mountPage({ get, post, delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    await findBtnByLabel(w, 'Accept share of Movies')!.trigger('click');
    await w.vm.$nextTick();
    expect(findBtnByLabel(w, 'Accept share of Movies')!.attributes('disabled')).toBeDefined();
    expect(findBtnByLabel(w, 'Reject share of Movies')!.attributes('disabled')).toBeDefined();
    resolvePost({});
    await flushPromises();
    w.unmount();
  });
});

describe('FederationSharesPage — revoke (outgoing)', () => {
  it('Revoke → DELETEs the outgoing share, toasts, and reloads — once the confirm gate is affirmed', async () => {
    const { client, del, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);
    const before = get.mock.calls.length;
    await findBtnByLabel(w, 'Revoke share of Shows')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog(); // S-pages-014: the DELETE only runs after the gate is affirmed
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/me/federation/library-shares/outgoing/out1');
    expect(get.mock.calls.length).toBeGreaterThan(before);
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Share revoked.')).toBe(true);
    w.unmount();
  });

  it('arming the gate sends nothing — a mis-click is not a revocation (ui-pages-018)', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);
    await findBtnByLabel(w, 'Revoke share of Shows')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    // The gate speaks with the shares surfaces' own copy (ui-pages-018 named
    // the existing itemActions/shares keys as the source of that voice).
    expect(document.body.textContent).toContain('This person loses access immediately.');
    expect(document.body.textContent).toContain('Remove');
    w.unmount();
  });

  it('a double-click on the gate affirmative issues exactly ONE DELETE (ui-pages-018)', async () => {
    let resolveDel: (v: unknown) => void = () => {};
    const del = vi.fn(() => new Promise((r) => (resolveDel = r)));
    const get = vi.fn(async (endpoint: string) =>
      endpoint.endsWith('/incoming') ? { incoming_offers: [] } : { outgoing_shares: [outgoingShare] },
    );
    const w = mountPage({ get, post: vi.fn(), delete: del } as unknown as ApiClient);
    await flushPromises();
    await openOutgoingTab(w);
    await findBtnByLabel(w, 'Revoke share of Shows')!.trigger('click');
    await flushPromises();
    // Two activations in one tick — the shape of a double-click.
    affirmConfirmDialog();
    affirmConfirmDialog();
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    resolveDel({});
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('shows the outgoing empty state when there are no shares', async () => {
    const { client } = makeClient({ incoming: [], outgoing: [] });
    const w = mountPage(client);
    await flushPromises();
    const outgoingTab = w.findAll('[role="tab"]').find((t) => t.text().trim().startsWith('Outgoing'))!;
    await outgoingTab.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('No outgoing library shares');
    w.unmount();
  });

  it('toasts an error when revoke fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('revoke failed'));
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);
    await findBtnByLabel(w, 'Revoke share of Shows')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'revoke failed')).toBe(true);
    // A failed revoke must not leave the gate standing over the list.
    expect(document.querySelector('.phlix-modal')).toBeNull();
    w.unmount();
  });
});

describe('FederationSharesPage — outgoing status vocabulary (real DB enum)', () => {
  it('renders an ACTIVE share with the proper "Active" label and a success tone', async () => {
    const { client } = makeClient({ outgoing: [{ ...outgoingShare, status: 'active' }] });
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);

    // The proper word is rendered, NOT the raw lowercase enum value.
    const badge = findBadgeByText(w, 'Active');
    expect(badge, 'status badge should read "Active", not raw "active"').toBeTruthy();
    expect(findBadgeByText(w, 'active')).toBeUndefined();
    // Correct tone: active → success (not the warning fall-through).
    expect(badge!.classes()).toContain('phlix-badge--success');
    expect(badge!.classes()).not.toContain('phlix-badge--warning');
    w.unmount();
  });

  it('renders a REVOKED share with a "Revoked" label, neutral tone, and NO Revoke button', async () => {
    const { client } = makeClient({ outgoing: [{ ...outgoingShare, status: 'revoked' }] });
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);

    const badge = findBadgeByText(w, 'Revoked');
    expect(badge, 'status badge should read "Revoked", not raw "revoked"').toBeTruthy();
    expect(findBadgeByText(w, 'revoked')).toBeUndefined();
    expect(badge!.classes()).toContain('phlix-badge--neutral');
    // Terminal state: a revoked share must NOT offer a Revoke action.
    expect(findBtnByLabel(w, 'Revoke share of Shows')).toBeUndefined();
    w.unmount();
  });

  it('still offers a Revoke button for a non-terminal (active) share', async () => {
    const { client } = makeClient({ outgoing: [{ ...outgoingShare, status: 'active' }] });
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);
    expect(findBtnByLabel(w, 'Revoke share of Shows')).toBeTruthy();
    w.unmount();
  });
});

// Wire-error survivor law (review ui__webux): both loaders rendered raw
// server `error` text; codes now localize, raw text never survives.
describe('FederationSharesPage — wire-error survivor law', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  it('localizes a code-carrying incoming ApiError through the catalog', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/incoming')) throw new ApiError(RAW, 503, { error: RAW, code: 'server.offline' });
      return { outgoing_shares: [] };
    });
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain(ERROR_MESSAGES.en['server.offline']);
    expect(w.text()).not.toContain('SQLSTATE');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === ERROR_MESSAGES.en['server.offline'])).toBe(true);
    w.unmount();
  });

  it('drops raw server text for a code-less outgoing ApiError (generic line)', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/incoming')) return { incoming_offers: [] };
      if (endpoint.endsWith('/outgoing')) throw new ApiError(RAW, 500, { error: RAW });
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    await openOutgoingTab(w);
    expect(w.text()).toContain('Couldn’t load outgoing shares');
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });
});

// S-ui-pages-25 (phlix-ui-pages-022): the widget announces role=tablist/tab with
// panels labeled tab-incoming/tab-outgoing — it must actually BE a tabs widget.
// Law pins: every referenced ID exists; roving tabindex (active=0, inactive=-1);
// Arrow/Down-Up/Home/End move selection AND focus together; unrelated keys stay
// unclaimed (phlix-ui-design-008 release law); click and keyboard agree.
describe('FederationSharesPage — tab keyboard model (pages-022)', () => {
  function tabs(w: VueWrapper) {
    return { incoming: w.get('#tab-incoming'), outgoing: w.get('#tab-outgoing') };
  }
  function panels(w: VueWrapper) {
    return { incoming: w.get('#panel-incoming'), outgoing: w.get('#panel-outgoing') };
  }

  it('every aria-labelledby / aria-controls reference resolves to a real element', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const panelEls = w.findAll('[role="tabpanel"]');
    expect(panelEls.length).toBe(2);
    for (const panel of panelEls) {
      const labelId = panel.attributes('aria-labelledby');
      expect(labelId, 'panels must declare an aria-labelledby target').toBeTruthy();
      expect(document.getElementById(labelId!), `aria-labelledby="${labelId}" target exists`).not.toBeNull();
    }
    for (const tab of w.findAll('[role="tab"]')) {
      const controlsId = tab.attributes('aria-controls');
      expect(controlsId, 'tabs must declare an aria-controls target').toBeTruthy();
      expect(document.getElementById(controlsId!), `aria-controls="${controlsId}" target exists`).not.toBeNull();
    }
    w.unmount();
  });

  it('roving tabindex: only the active tab is tabbable, and it follows selection', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(tabs(w).incoming.attributes('tabindex')).toBe('0');
    expect(tabs(w).outgoing.attributes('tabindex')).toBe('-1');
    await openOutgoingTab(w);
    expect(tabs(w).incoming.attributes('tabindex')).toBe('-1');
    expect(tabs(w).outgoing.attributes('tabindex')).toBe('0');
    w.unmount();
  });

  it('ArrowRight moves selection, focus, and panel visibility together (incoming → outgoing)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const t = tabs(w);
    (t.incoming.element as HTMLElement).focus();
    await t.incoming.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    const t2 = tabs(w);
    expect(t2.outgoing.attributes('aria-selected')).toBe('true');
    expect(t2.incoming.attributes('aria-selected')).toBe('false');
    expect(document.activeElement).toBe(t2.outgoing.element);
    const p = panels(w);
    expect(p.outgoing.isVisible()).toBe(true);
    expect(p.incoming.isVisible()).toBe(false);
    w.unmount();
  });

  it('ArrowLeft returns (outgoing → incoming); Down/Up are the same axis per ui/Tabs', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);
    await tabs(w).outgoing.trigger('keydown', { key: 'ArrowLeft' });
    await flushPromises();
    expect(document.activeElement).toBe(tabs(w).incoming.element);
    expect(tabs(w).incoming.attributes('aria-selected')).toBe('true');
    await tabs(w).incoming.trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    expect(tabs(w).outgoing.attributes('aria-selected')).toBe('true');
    await tabs(w).outgoing.trigger('keydown', { key: 'ArrowUp' });
    await flushPromises();
    expect(tabs(w).incoming.attributes('aria-selected')).toBe('true');
    w.unmount();
  });

  it('arrows wrap at both ends; Home/End jump to first/last tab', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // Wrap forward off the last tab.
    await openOutgoingTab(w);
    await tabs(w).outgoing.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(tabs(w).incoming.attributes('aria-selected')).toBe('true');
    // Home on the first tab is a no-op that must NOT swallow the key or move focus
    // (phlix-ui-design-008: a move landing where we already are releases the key).
    const before = tabs(w).incoming.element;
    (before as HTMLElement).focus();
    await tabs(w).incoming.trigger('keydown', { key: 'Home' });
    await flushPromises();
    expect(tabs(w).incoming.attributes('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(before);
    // End jumps to the last tab.
    await tabs(w).incoming.trigger('keydown', { key: 'End' });
    await flushPromises();
    expect(tabs(w).outgoing.attributes('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tabs(w).outgoing.element);
    w.unmount();
  });

  it('unrelated keys stay unclaimed: selection and focus do not move', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const start = tabs(w).incoming.element;
    (start as HTMLElement).focus();
    await tabs(w).incoming.trigger('keydown', { key: 'a' });
    await tabs(w).incoming.trigger('keydown', { key: 'Tab' });
    await flushPromises();
    expect(tabs(w).incoming.attributes('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(start);
    w.unmount();
  });

  it('click selection and keyboard selection share one state (tabindex rots with both)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w); // click path
    expect(tabs(w).outgoing.attributes('tabindex')).toBe('0');
    // Keyboard path from there returns to incoming.
    await tabs(w).outgoing.trigger('keydown', { key: 'ArrowLeft' });
    await flushPromises();
    expect(tabs(w).incoming.attributes('tabindex')).toBe('0');
    expect(tabs(w).incoming.attributes('aria-selected')).toBe('true');
    w.unmount();
  });
});

// S-ui-pages-52 (phlix-ui-pages-037): wire `status` is an unchecked string;
// the loaders now fold anything outside the known vocabulary to 'pending' as
// an explicit decision (previously the raw value flowed through behind a
// type-lie cast). Known values must render exactly as before.
describe('FederationSharesPage — wire status fold is a decision (pages-037)', () => {
  it('folds an unknown incoming wire status to pending (badge, actions, tab count)', async () => {
    const { client } = makeClient({ incoming: [{ ...incomingOffer, status: 'withdrawn' }] });
    const w = mountPage(client);
    await flushPromises();
    const badge = findBadgeByText(w, 'Pending');
    expect(badge, 'unknown offer status folds to the labeled "Pending", never the raw wire string').toBeTruthy();
    expect(findBadgeByText(w, 'withdrawn')).toBeUndefined();
    expect(badge!.classes()).toContain('phlix-badge--warning');
    // 'pending' is the actionable state: Accept/Reject are offered (on the
    // parent the raw 'withdrawn' value hid them and showed 'Rejected' text).
    expect(findBtnByLabel(w, 'Accept share of Movies')).toBeTruthy();
    expect(findBtnByLabel(w, 'Reject share of Movies')).toBeTruthy();
    expect(w.find('.fed-shares__tab-badge').text()).toBe('1');
    w.unmount();
  });

  it('passes a known incoming status through unchanged (accepted: own badge, no actions, no pending count)', async () => {
    const { client } = makeClient({
      incoming: [{ ...incomingOffer, status: 'accepted', responded_at: 1746061200 }],
    });
    const w = mountPage(client);
    await flushPromises();
    // S-pages-027: the accepted arm now renders through the label map too —
    // the fold decision (accepted badge, no actions) is unchanged.
    expect(findBadgeByText(w, 'Accepted')).toBeTruthy();
    expect(findBadgeByText(w, 'Pending')).toBeUndefined();
    expect(findBadgeByText(w, 'accepted')).toBeUndefined();
    expect(findBtnByLabel(w, 'Accept share of Movies')).toBeUndefined();
    expect(w.text()).toContain('Accepted');
    expect(w.find('.fed-shares__tab-badge').exists()).toBe(false);
    w.unmount();
  });

  it('folds an unknown outgoing wire status to Pending (label, warning tone, Revoke offered)', async () => {
    const { client } = makeClient({ outgoing: [{ ...outgoingShare, status: 'expired' }] });
    const w = mountPage(client);
    await flushPromises();
    await openOutgoingTab(w);
    const badge = findBadgeByText(w, 'Pending');
    expect(badge, 'unknown share status folds to "Pending", never the raw wire string').toBeTruthy();
    expect(findBadgeByText(w, 'expired')).toBeUndefined();
    expect(badge!.classes()).toContain('phlix-badge--warning');
    expect(findBtnByLabel(w, 'Revoke share of Shows')).toBeTruthy();
    w.unmount();
  });
});

/* ------------------------------------------------------------------ *
 * phlix-ui__pages::S-pages-027 (ui-pages-034) — wire enums never reach
 * the member DOM as raw values. Executed-prove for the label maps: every
 * arm of every enum renders its catalog label (non-empty, resolved
 * through t()) and the raw wire literal appears nowhere in the rendered
 * member UI. The negative assertions are exact-badge-text checks, not
 * substring sweeps: the LOADERS still fold wire strings to the enum
 * VALUES (that is the API contract, untouched) — only the DOM is under
 * test here.
 * ------------------------------------------------------------------ */
describe('FederationSharesPage — enum label maps render localized copy, raw wire values never reach the DOM [S-pages-027]', () => {
  const PERMISSIONS = ['read', 'readwrite'] as const;
  const PERMISSION_LABELS: Record<(typeof PERMISSIONS)[number], string> = {
    read: 'Read',
    readwrite: 'Read and write',
  };
  const INCOMING_STATUSES = ['pending', 'accepted', 'rejected'] as const;
  const INCOMING_LABELS: Record<(typeof INCOMING_STATUSES)[number], string> = {
    pending: 'Pending',
    accepted: 'Accepted',
    rejected: 'Rejected',
  };
  const OUTGOING_STATUSES = ['pending', 'active', 'revoked'] as const;
  const OUTGOING_LABELS: Record<(typeof OUTGOING_STATUSES)[number], string> = {
    pending: 'Pending',
    active: 'Active',
    revoked: 'Revoked',
  };

  it('incoming: every permission arm renders a non-empty label badge, never the raw wire value', async () => {
    for (const permission of PERMISSIONS) {
      const { client } = makeClient({ incoming: [{ ...incomingOffer, permission }] });
      const w = mountPage(client);
      await flushPromises();
      const badge = findBadgeByText(w, PERMISSION_LABELS[permission]);
      expect(badge, `permission "${permission}" renders its label`).toBeTruthy();
      expect(badge!.text().trim().length, 'the label is non-empty').toBeGreaterThan(0);
      expect(findBadgeByText(w, permission), `no badge echoes the raw wire value`).toBeUndefined();
      w.unmount();
    }
  });

  it('incoming: every status arm renders its label badge and the responded sub-line, never the raw value', async () => {
    for (const status of INCOMING_STATUSES) {
      const { client } = makeClient({ incoming: [{ ...incomingOffer, status, responded_at: 1746061200 }] });
      const w = mountPage(client);
      await flushPromises();
      const badge = findBadgeByText(w, INCOMING_LABELS[status]);
      expect(badge, `status "${status}" renders its label`).toBeTruthy();
      expect(findBadgeByText(w, status)).toBeUndefined();
      if (status !== 'pending') {
        const responded = w.find('.fed-shares__responded');
        expect(responded.exists(), 'the terminal row shows the responded sub-line').toBe(true);
        expect(responded.text()).toContain(INCOMING_LABELS[status]);
        // Case-sensitive: the wire literal itself must not sit in the DOM —
        // 'Accepted' is the label, 'accepted' is the value it replaced.
        expect(responded.text()).not.toContain(status);
      }
      // Whole-DOM echo sweep: no badge on the page prints a raw enum value
      // (both tables are in the DOM — v-show hides, it does not unmount).
      for (const b of w.findAllComponents(Badge)) {
        const txt = b.text().trim();
        const raw = [...PERMISSIONS, ...INCOMING_STATUSES, ...OUTGOING_STATUSES];
        expect(raw, `badge text "${txt}" is not a raw wire value`).not.toContain(txt);
      }
      w.unmount();
    }
  });

  it('outgoing: every status and permission arm renders its label, never the raw value', async () => {
    for (const permission of PERMISSIONS) {
      for (const status of OUTGOING_STATUSES) {
        const { client } = makeClient({ outgoing: [{ ...outgoingShare, permission, status }] });
        const w = mountPage(client);
        await flushPromises();
        await openOutgoingTab(w);
        expect(findBadgeByText(w, PERMISSION_LABELS[permission]), `permission ${permission}`).toBeTruthy();
        expect(findBadgeByText(w, permission)).toBeUndefined();
        const badge = findBadgeByText(w, OUTGOING_LABELS[status]);
        expect(badge, `status ${status}`).toBeTruthy();
        expect(findBadgeByText(w, status)).toBeUndefined();
        w.unmount();
      }
    }
  });

  it('the maps ride t(): a consumer messages override reaches the rendered badges', async () => {
    const { client } = makeClient();
    const w = mount(FederationSharesPage, {
      props: { client },
      attachTo: document.body,
      global: { provide: { phlixConfig: { messages: { shares: { permRead: 'Lesezugriff' } } } } },
    });
    await flushPromises();
    expect(findBadgeByText(w, 'Lesezugriff'), 'the override replaces the EN label').toBeTruthy();
    expect(findBadgeByText(w, 'Read')).toBeUndefined();
    w.unmount();
  });
});
