/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import RequestsPage from './RequestsPage.vue';
import Button from '../../components/ui/Button.vue';
import { useToastStore } from '../../stores/useToastStore';
import { api, type ApiClient } from '../../api/client';

const pendingRow = {
  id: 'a1',
  user_id: 'u1',
  type: 'movie',
  tmdb_id: 550,
  title: 'Fight Club',
  poster_url: null,
  season: null,
  episode: null,
  status: 'pending',
  rejection_reason: null,
  created_at: '2026-05-01T00:00:00Z',
  updated_at: '2026-05-01T00:00:00Z',
};

function makeClient(rows: unknown[] = [pendingRow]) {
  const get = vi.fn(async () => ({ requests: rows, count: rows.length }));
  const post = vi.fn(async () => ({ message: 'ok', request_id: 'a1' }));
  const client = { get, post } as unknown as ApiClient;
  return { client, get, post };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(RequestsPage, { props: { client }, attachTo: document.body });
}

function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

/** The currently-open modal panel teleported to body (null = no modal). */
function modalPanel(): HTMLElement | null {
  const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
  return panels.length ? panels[panels.length - 1]! : null;
}

/** Find a Button component whose element lives inside `root` (teleported modals included). */
function findBtnIn(w: VueWrapper, root: Element, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text && root.contains(b.element));
}

/** Open the deny modal for the first (pending) row. */
async function openDenyModal(w: VueWrapper): Promise<HTMLElement> {
  await findBtnByText(w, 'Deny')!.trigger('click');
  await flushPromises();
  const panel = modalPanel();
  expect(panel).not.toBeNull();
  return panel!;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('admin/RequestsPage — list + states', () => {
  it('loads the pending queue on mount with ?status=pending', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/requests', { status: 'pending' });
    expect(w.text()).toContain('Fight Club');
    w.unmount();
  });

  it('shows the empty state when the queue is empty', async () => {
    const { client } = makeClient([]);
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No requests');
    w.unmount();
  });

  it('shows an error EmptyState + toasts on a load failure', async () => {
    const get = vi.fn().mockRejectedValue(new Error('queue down'));
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load requests");
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'queue down')).toBe(true);
    w.unmount();
  });

  it('falls back to the shared api singleton when no client prop is given', async () => {
    const spy = vi.spyOn(api, 'get').mockResolvedValue({ requests: [], count: 0 } as never);
    const w = mount(RequestsPage, { attachTo: document.body });
    await flushPromises();
    expect(spy).toHaveBeenCalledWith('/api/v1/admin/requests', { status: 'pending' });
    w.unmount();
  });
});

describe('admin/RequestsPage — tab switch', () => {
  it('clicking Available re-queries with ?status=available and hides the action buttons', async () => {
    const { client, get } = makeClient([
      { ...pendingRow, status: 'available' },
    ]);
    const w = mountPage(client);
    await flushPromises();

    const availableTab = w.findAll('[role="tab"]').find((t) => t.text().trim() === 'Available')!;
    await availableTab.trigger('click');
    await flushPromises();

    expect(get).toHaveBeenLastCalledWith('/api/v1/admin/requests', { status: 'available' });
    // On the available tab there are no Approve/Deny buttons.
    expect(findBtnByText(w, 'Approve')).toBeFalsy();
    expect(findBtnByText(w, 'Deny')).toBeFalsy();
    w.unmount();
  });
});

describe('admin/RequestsPage — tab wiring (phlix-ui-admin-044)', () => {
  it('active tab owns the panel: roving tabindex + aria-controls/labelledby resolve', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    const tabs = w.findAll('[role="tab"]');
    expect(tabs).toHaveLength(2);
    const pending = tabs[0]!;
    const available = tabs[1]!;

    expect(pending.attributes('aria-selected')).toBe('true');
    expect(pending.attributes('tabindex')).toBe('0');
    expect(available.attributes('aria-selected')).toBe('false');
    expect(available.attributes('tabindex')).toBe('-1');

    // Exactly one panel is rendered, so only the active tab carries
    // aria-controls (phlix-ui-design-045); the inactive tab drops the attribute.
    const controls = pending.attributes('aria-controls');
    expect(controls).toBeTruthy();
    expect(available.attributes('aria-controls')).toBeUndefined();

    const panel = w.find('[role="tabpanel"]');
    expect(panel.exists()).toBe(true);
    expect(panel.attributes('id')).toBe(controls);
    expect(panel.attributes('aria-labelledby')).toBe(pending.attributes('id'));
    expect(document.getElementById(controls!)).not.toBeNull();
    w.unmount();
  });

  it('ArrowRight moves activation + focus to Available, re-queries, and swaps the panel ids', async () => {
    const { client, get } = makeClient([{ ...pendingRow, status: 'available' }]);
    const w = mountPage(client);
    await flushPromises();
    const tabs = w.findAll('[role="tab"]');

    await tabs[0]!.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();

    expect(get).toHaveBeenLastCalledWith('/api/v1/admin/requests', { status: 'available' });
    expect(document.activeElement).toBe(tabs[1]!.element);
    expect(tabs[1]!.attributes('aria-selected')).toBe('true');
    expect(tabs[1]!.attributes('tabindex')).toBe('0');
    expect(tabs[0]!.attributes('tabindex')).toBe('-1');

    const panel = w.find('[role="tabpanel"]');
    expect(panel.attributes('id')).toBe('requests-panel-available');
    expect(panel.attributes('aria-labelledby')).toBe('requests-tab-available');
    w.unmount();
  });

  it('Home jumps to the first tab and End to the last, wrapping via roving focus', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const tabs = w.findAll('[role="tab"]');

    await tabs[0]!.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    await tabs[1]!.trigger('keydown', { key: 'Home' });
    await flushPromises();
    expect(document.activeElement).toBe(tabs[0]!.element);
    expect(tabs[0]!.attributes('aria-selected')).toBe('true');

    await tabs[0]!.trigger('keydown', { key: 'End' });
    await flushPromises();
    expect(document.activeElement).toBe(tabs[1]!.element);
    expect(tabs[1]!.attributes('aria-selected')).toBe('true');
    w.unmount();
  });
});

describe('admin/RequestsPage — approve', () => {
  it('Approve → POSTs the approve endpoint, toasts, and reloads', async () => {
    const { client, post, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;
    await findBtnByText(w, 'Approve')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/requests/a1/approve');
    expect(get.mock.calls.length).toBeGreaterThan(before);
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Request approved.')).toBe(true);
    w.unmount();
  });

  it('toasts a 403 error message when approve is forbidden', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('Forbidden'));
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'Approve')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'Forbidden')).toBe(true);
    w.unmount();
  });
});

describe('admin/RequestsPage — deny with reason (in-app modal, phlix-ui-admin-021)', () => {
  it('Deny opens a modal instead of window.prompt, and a typed reason is POSTed', async () => {
    const promptSpy = vi.spyOn(window, 'prompt');
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    const panel = await openDenyModal(w);
    expect(promptSpy).not.toHaveBeenCalled();

    const text = panel.textContent ?? '';
    expect(text).toContain('Deny request');
    expect(text).toContain('Fight Club');
    expect(text).toContain('Rejection reason');

    const field = panel.querySelector('input')!;
    field.value = 'Not available anywhere';
    field.dispatchEvent(new Event('input'));
    await flushPromises();

    await findBtnIn(w, panel, 'Deny')!.trigger('click');
    await flushPromises();

    expect(post).toHaveBeenCalledWith('/api/v1/admin/requests/a1/deny', { reason: 'Not available anywhere' });
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Request denied.')).toBe(true);
    // Modal dismissed on confirm; nothing left blocking the queue.
    expect(findBtnByText(w, 'Cancel')).toBeUndefined();
    expect(modalPanel()).toBeNull();
    w.unmount();
  });

  it('confirming with an empty reason POSTs an empty body', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const panel = await openDenyModal(w);
    await findBtnIn(w, panel, 'Deny')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/requests/a1/deny', {});
    w.unmount();
  });

  it('the modal names the series episode being denied', async () => {
    const { client } = makeClient([
      { ...pendingRow, type: 'series', title: 'Hellsing', season: 1, episode: 3 },
    ]);
    const w = mountPage(client);
    await flushPromises();
    const panel = await openDenyModal(w);
    expect(panel.textContent).toContain('Hellsing');
    expect(panel.textContent).toContain('S1E3');
    w.unmount();
  });

  it('Cancel closes the modal without POSTing', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const panel = await openDenyModal(w);
    await findBtnIn(w, panel, 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(findBtnByText(w, 'Cancel')).toBeUndefined();
    w.unmount();
  });

  it('Escape closes the modal without POSTing', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openDenyModal(w);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flushPromises();

    expect(post).not.toHaveBeenCalled();
    expect(findBtnByText(w, 'Cancel')).toBeUndefined();
    w.unmount();
  });
});
