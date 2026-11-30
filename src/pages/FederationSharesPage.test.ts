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
  it('Revoke → DELETEs the outgoing share, toasts, and reloads', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const outgoingTab = w.findAll('[role="tab"]').find((t) => t.text().trim().startsWith('Outgoing'))!;
    await outgoingTab.trigger('click');
    await flushPromises();
    await findBtnByLabel(w, 'Revoke share of Shows')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/me/federation/library-shares/outgoing/out1');
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Share revoked.')).toBe(true);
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
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'revoke failed')).toBe(true);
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
    expect(w.text()).toContain('Failed to load outgoing shares.');
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });
});

// S-ui-pages-25 (phlix-ui-pages-022): the widget announces role=tablist/tab with
// panels labelled tab-incoming/tab-outgoing — it must actually BE a tabs widget.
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
    const badge = findBadgeByText(w, 'pending');
    expect(badge, 'unknown offer status folds to "pending", never the raw wire string').toBeTruthy();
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
    expect(findBadgeByText(w, 'accepted')).toBeTruthy();
    expect(findBadgeByText(w, 'pending')).toBeUndefined();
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
