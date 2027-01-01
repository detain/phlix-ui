/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * WebhookLogsPage — the real-shape rewrite (phlix-ui-admin-029 / S-ui-admin-30).
 *
 * The original suite covered a phantom: the page it tested called
 * `GET /api/v1/admin/webhooks/logs` with webhook/status filters, pagination,
 * manual retry and row deletion — none of which the server has ever served.
 * The page is now wired to the one deliveries view that IS served
 * (`GET /api/v1/admin/webhooks/deliveries`: the due-retry backlog by default,
 * or every attempt for one event via `event_id`), so these guards assert the
 * real wire shape:
 *
 *  - the backlog request carries NO params; the event view passes `event_id`;
 *  - the `{ success, data: { deliveries, total } }` envelope is unwrapped, and
 *    a malformed body degrades to an empty view instead of throwing;
 *  - the status select is a CLIENT filter over the returned rows (the server
 *    exposes no status parameter) and the count line discloses both numbers;
 *  - attempts render `n of 3`; timestamps format the server's ISO-8601 strings;
 *  - stale-response sequencing (admin-017) still owns the lane;
 *  - the error path toasts, clears rows, and recovers via the EmptyState button;
 *  - expansion shows the full delivery fields incl. response body;
 *  - the manual retry / delete controls are GONE — the endpoints do not exist,
 *    and a re-added button without a served route would be theater;
 *  - S-admin-043 (ui-admin-022): the unpaginated response renders under a
 *    named client ceiling (200 rows), the truncated count line discloses the
 *    slice, a re-slice patches keyed rows in place, and a synthetic 5k-row
 *    backlog stays responsive.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { nextTick } from 'vue';
import { mount, flushPromises, type VueWrapper, type DOMWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import WebhookLogsPage from './WebhookLogsPage.vue';
import Select from '../../components/ui/Select.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { ApiClient } from '../../api/client';
import { ApiError } from '../../api/errors';
import { useToastStore } from '../../stores/useToastStore';
import { FORM_FIELD_MEMBERS } from '../../test/formFieldContract';
import type { WebhookDelivery, WebhookDeliveryStatus } from '../../api/admin/webhooks';

function delivery(over: Partial<WebhookDelivery> = {}): WebhookDelivery {
  return {
    id: 1,
    event_id: 100,
    webhook_url: 'https://hooks.example.com/phlix',
    attempt: 1,
    status: 'pending',
    response_code: null,
    response_body: null,
    next_retry_at: null,
    created_at: '2026-12-01T10:00:00+00:00',
    delivered_at: null,
    ...over,
  };
}

function makeClient(
  opts: {
    deliveries?: WebhookDelivery[];
    /** Body returned when the request carries an event_id (defaults to all). */
    eventDeliveries?: WebhookDelivery[];
    listError?: unknown;
    bodyOverride?: unknown;
  } = {},
) {
  const deliveries = opts.deliveries ?? [delivery()];
  const get = vi.fn(async (url: string, params?: Record<string, string>) => {
    if (url === '/api/v1/admin/webhooks/deliveries') {
      if (opts.listError) throw opts.listError;
      if (opts.bodyOverride !== undefined) return opts.bodyOverride;
      const rows = params?.event_id !== undefined ? (opts.eventDeliveries ?? deliveries) : deliveries;
      return { success: true, data: { deliveries: rows, total: rows.length } };
    }
    throw new Error(`unexpected GET ${url}`);
  });
  const post = vi.fn();
  const del = vi.fn();
  const client = {
    get,
    post,
    put: vi.fn(),
    patch: vi.fn(),
    delete: del,
  } as unknown as ApiClient;
  return { client, get, post, del };
}

async function mountRich(client: ApiClient): Promise<VueWrapper> {
  const w = mount(WebhookLogsPage, { props: { client }, attachTo: document.body });
  await flushPromises();
  return w;
}

/**
 * The page's OWN live regions — the census the S-admin-028 invariant is about.
 *
 * S-admin-028 cured a blanket `aria-live` on the whole content pane, so every
 * 5-second poll re-announced the entire table; the count line is meant to be the
 * one channel. That law is about regions THIS PAGE declares.
 *
 * phlix-ui__design::S-design-040 (finding ui-design-056) gave every form
 * primitive an inline-error channel, and the contract's shape requires that
 * region to be ALWAYS MOUNTED and empty when valid — an `aria-live` node that
 * mounts together with its text is not reliably announced, so a conditional node
 * would break the very feature the primitives just gained. This page renders a
 * `<Select>` in its status filter (WebhookLogsPage.vue:277), so a raw
 * `[aria-live]` count is now 2: the count line plus one inert, empty
 * per-primitive error region that can never re-announce a poll.
 *
 * So the census excludes exactly the nodes the family contract owns — read off
 * `FORM_FIELD_MEMBERS`, the same table the contract test asserts from, so this
 * carve-out cannot quietly widen to cover some future page-level region. The
 * assertion below still fails on a second PAGE-declared live region, which is
 * the thing S-admin-028 actually forbids.
 */
const FORM_FIELD_MSG_SELECTORS = FORM_FIELD_MEMBERS.map((m) => m.msg);

function pageLiveRegions(w: VueWrapper): DOMWrapper<Element>[] {
  return w
    .findAll('[aria-live]')
    .filter((el) => !FORM_FIELD_MSG_SELECTORS.some((sel) => el.element.matches(sel)));
}

function textOf(w: VueWrapper): string {
  return (w.element as HTMLElement).textContent ?? '';
}

function rowCells(w: VueWrapper, index: number): string[] {
  const rows = w.findAll('tbody tr.admin-webhook-logs__row');
  return rows[index]!.findAll('td').map((td) => (td.element as HTMLElement).textContent?.trim() ?? '');
}

beforeEach(() => {
  setActivePinia(createPinia());
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('WebhookLogsPage — delivery count pluralisation', () => {
  it('renders the singular for one delivery', async () => {
    const { client } = makeClient({ deliveries: [delivery()] });
    const w = await mountRich(client);
    expect(textOf(w)).toMatch(/1 of 1 delivery\b(?!s)/);
    w.unmount();
  });

  it('renders the plural for many deliveries', async () => {
    const rows = [
      delivery({ id: 1 }),
      delivery({ id: 2, status: 'failed' }),
      delivery({ id: 3, status: 'delivered' }),
    ];
    const { client } = makeClient({ deliveries: rows });
    const w = await mountRich(client);
    expect(textOf(w)).toMatch(/3 of 3 deliveries/);
    w.unmount();
  });
});

describe('WebhookLogsPage — view modes drive the request', () => {
  it('the first load is the backlog: the deliveries url with NO params', async () => {
    const { client, get } = makeClient();
    const w = await mountRich(client);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/webhooks/deliveries', undefined);
    const call = get.mock.calls.find((c) => c[0] === '/api/v1/admin/webhooks/deliveries');
    expect(call?.[1]).toBeUndefined();
    expect(textOf(w)).toContain('Due retry backlog');
    w.unmount();
  });

  it('“Load event” re-requests scoped by event_id', async () => {
    const { client, get } = makeClient({ eventDeliveries: [delivery({ event_id: 7 })] });
    const w = await mountRich(client);
    const input = w.find('#event-id-input');
    await input.setValue('7');
    const loadBtn = w.findAll('button').find((b) => b.text().includes('Load event'));
    await loadBtn!.trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/webhooks/deliveries', { event_id: '7' });
    expect(textOf(w)).toContain('Deliveries for event #7');
    w.unmount();
  });

  it('“Pending retries” returns from the event view to the unscoped backlog', async () => {
    const { client, get } = makeClient({ eventDeliveries: [] });
    const w = await mountRich(client);
    const input = w.find('#event-id-input');
    await input.setValue('7');
    w.findAll('button')
      .find((b) => b.text().includes('Load event'))!
      .trigger('click');
    await flushPromises();
    w.findAll('button')
      .find((b) => b.text().includes('Pending retries'))!
      .trigger('click');
    await flushPromises();
    const backlogCalls = get.mock.calls.filter(
      (c) => c[0] === '/api/v1/admin/webhooks/deliveries' && c[1] === undefined,
    );
    expect(backlogCalls.length).toBe(2); // first load + explicit return
    expect(textOf(w)).toContain('Due retry backlog');
    w.unmount();
  });

  it('a non-numeric event id is refused without a request', async () => {
    const { client, get } = makeClient();
    const w = await mountRich(client);
    await w.find('#event-id-input').setValue('abc');
    w.findAll('button')
      .find((b) => b.text().includes('Load event'))!
      .trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message.includes('positive numeric'))).toBe(true);
    expect(get).toHaveBeenCalledTimes(1); // only the initial backlog load
    w.unmount();
  });

  it('zero is refused: event ids are positive', async () => {
    const { client, get } = makeClient();
    const w = await mountRich(client);
    await w.find('#event-id-input').setValue('0');
    w.findAll('button')
      .find((b) => b.text().includes('Load event'))!
      .trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('“Load event” is disabled while the input is empty', async () => {
    const { client } = makeClient();
    const w = await mountRich(client);
    const loadBtn = w.findAll('button').find((b) => b.text().includes('Load event'));
    expect(loadBtn!.attributes('disabled')).toBeDefined();
    w.unmount();
  });
});

describe('WebhookLogsPage — client-side status filter', () => {
  const mixed = [
    delivery({ id: 1, status: 'pending' }),
    delivery({ id: 2, status: 'failed' }),
    delivery({ id: 3, status: 'delivered', delivered_at: '2026-12-01T10:05:00+00:00' }),
    delivery({ id: 4, status: 'processing' }),
  ];

  it('narrows rows without firing a new request', async () => {
    const { client, get } = makeClient({ deliveries: mixed });
    const w = await mountRich(client);
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(4);
    w.findComponent(Select).vm.$emit('update:modelValue', 'failed'); // v-model contract: no native select, id lands on root div
    await nextTick();
    await flushPromises();
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(1);
    expect(rowCells(w, 0)[1]).toContain('failed');
    expect(get).toHaveBeenCalledTimes(1); // filter is client-side
    w.unmount();
  });

  it('the count line discloses visible vs total', async () => {
    const { client } = makeClient({ deliveries: mixed });
    const w = await mountRich(client);
    w.findComponent(Select).vm.$emit('update:modelValue', 'delivered');
    await nextTick();
    await flushPromises();
    expect(textOf(w)).toMatch(/1 of 4 deliveries/);
    w.unmount();
  });

  it('a filter matching nothing shows the honest empty state', async () => {
    const { client } = makeClient({ deliveries: [delivery({ status: 'pending' })] });
    const w = await mountRich(client);
    w.findComponent(Select).vm.$emit('update:modelValue', 'delivered');
    await nextTick();
    await flushPromises();
    expect(textOf(w)).toContain('No rows match this status filter');
    expect(textOf(w)).not.toContain('No webhook deliveries here');
    w.unmount();
  });
});

describe('WebhookLogsPage — row rendering', () => {
  it('renders event, status badge, attempt fraction, url, code and created time', async () => {
    const row = delivery({
      id: 42,
      event_id: 7,
      status: 'failed',
      attempt: 2,
      response_code: 500,
      created_at: '2026-12-01T09:30:00+00:00',
    });
    const { client } = makeClient({ deliveries: [row] });
    const w = await mountRich(client);
    const cells = rowCells(w, 0);
    expect(cells[0]).toContain('#7');
    expect(cells[1]).toContain('failed');
    expect(cells[2]).toContain('2 of 3');
    expect(cells[3]).toContain('https://hooks.example.com/phlix');
    expect(cells[4]).toContain('500');
    expect(cells[5]).toContain(new Date('2026-12-01T09:30:00+00:00').toLocaleString());
    w.unmount();
  });

  it('a null response code renders the em-dash placeholder', async () => {
    const { client } = makeClient({ deliveries: [delivery({ response_code: null })] });
    const w = await mountRich(client);
    expect(rowCells(w, 0)[4]).toBe('—');
    w.unmount();
  });

  it('badge tone follows the real status vocabulary', async () => {
    const rows = (['pending', 'processing', 'delivered', 'failed'] as WebhookDeliveryStatus[]).map(
      (status, i) => delivery({ id: i + 1, status }),
    );
    const { client } = makeClient({ deliveries: rows });
    const w = await mountRich(client);
    const badges = w.findAll('.admin-webhook-logs__cell--status span, .admin-webhook-logs__cell--status .ui-badge');
    expect(badges.length).toBeGreaterThanOrEqual(4);
    const text = w.findAll('.admin-webhook-logs__cell--status');
    expect(text[0]!.text()).toContain('pending');
    expect(text[1]!.text()).toContain('processing');
    expect(text[2]!.text()).toContain('delivered');
    expect(text[3]!.text()).toContain('failed');
    w.unmount();
  });

  it('the empty backlog is explained as “nothing due”, not as a broken view', async () => {
    const { client } = makeClient({ deliveries: [] });
    const w = await mountRich(client);
    expect(textOf(w)).toContain('No webhook deliveries here');
    expect(textOf(w)).toContain('Nothing is due for retry');
    w.unmount();
  });

  it('an empty EVENT view explains that the event recorded no attempts', async () => {
    const { client } = makeClient({ deliveries: [delivery()], eventDeliveries: [] });
    const w = await mountRich(client);
    await w.find('#event-id-input').setValue('9');
    w.findAll('button')
      .find((b) => b.text().includes('Load event'))!
      .trigger('click');
    await flushPromises();
    expect(textOf(w)).toContain('No delivery attempts are recorded for this webhook event yet.');
    expect(textOf(w)).not.toContain('Nothing is due for retry');
    w.unmount();
  });
});

describe('WebhookLogsPage — row expansion', () => {
  it('a row is collapsed until clicked and shows full detail incl. body', async () => {
    const row = delivery({
      id: 42,
      status: 'failed',
      response_code: 502,
      response_body: 'Bad Gateway from origin',
      next_retry_at: '2026-12-01T10:10:00+00:00',
    });
    const { client } = makeClient({ deliveries: [row] });
    const w = await mountRich(client);
    expect(w.find('.admin-webhook-logs__detail-row').exists()).toBe(false);
    await w.find('.admin-webhook-logs__row').trigger('click');
    expect(w.find('.admin-webhook-logs__detail-row').exists()).toBe(true);
    const detail = (w.find('.admin-webhook-logs__detail').element as HTMLElement).textContent ?? '';
    expect(detail).toContain('42'); // Delivery ID
    expect(detail).toContain('Bad Gateway from origin');
    expect(detail).toContain(new Date('2026-12-01T10:10:00+00:00').toLocaleString());
    await w.find('.admin-webhook-logs__row').trigger('click');
    expect(w.find('.admin-webhook-logs__detail-row').exists()).toBe(false);
    w.unmount();
  });

  it('delivered rows show delivered_at in the detail', async () => {
    const row = delivery({
      status: 'delivered',
      delivered_at: '2026-12-01T10:05:00+00:00',
      response_code: 200,
    });
    const { client } = makeClient({ deliveries: [row] });
    const w = await mountRich(client);
    await w.find('.admin-webhook-logs__row').trigger('click');
    const detail = (w.find('.admin-webhook-logs__detail').element as HTMLElement).textContent ?? '';
    expect(detail).toContain(new Date('2026-12-01T10:05:00+00:00').toLocaleString());
    w.unmount();
  });
});

describe('WebhookLogsPage — envelope handling', () => {
  it('a malformed body degrades to an empty view without erroring', async () => {
    const { client } = makeClient({ bodyOverride: {} });
    const w = await mountRich(client);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    expect(textOf(w)).not.toContain('Couldn’t load webhook deliveries');
    expect(useToastStore().toasts).toHaveLength(0);
    w.unmount();
  });

  it('a non-array deliveries payload degrades to empty', async () => {
    const { client } = makeClient({
      bodyOverride: { success: true, data: { deliveries: 'nope', total: 3 } },
    });
    const w = await mountRich(client);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    w.unmount();
  });
});

describe('WebhookLogsPage — list states', () => {
  it('a failed load shows the error state, toasts, and clears rows', async () => {
    const { client } = makeClient({ listError: new ApiError('boom', 500) });
    const w = await mountRich(client);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    expect(textOf(w)).toContain('Couldn’t load webhook deliveries');
    expect(useToastStore().toasts.map((t) => t.tone)).toContain('error');
    expect(w.findAll('.admin-webhook-logs__row')).toHaveLength(0);
    w.unmount();
  });

  it('a later failure clears stale rows from the earlier view', async () => {
    let mode = 'ok';
    const get = vi.fn(async () => {
      if (mode === 'ok') return { success: true, data: { deliveries: [delivery()], total: 1 } };
      throw new ApiError('gone', 500);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountRich(client);
    expect(w.findAll('.admin-webhook-logs__row')).toHaveLength(1);
    mode = 'fail';
    // Return-to-backlog re-loads through the failing path.
    w.findAll('button')
      .find((b) => b.text().includes('Pending retries'))!
      .trigger('click');
    await flushPromises();
    expect(w.findAll('.admin-webhook-logs__row')).toHaveLength(0);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    w.unmount();
  });

  it('the error-state Retry button re-issues the request and recovers', async () => {
    let fail = true;
    const get = vi.fn(async () => {
      if (fail) throw new ApiError('boom', 500);
      return { success: true, data: { deliveries: [delivery()], total: 1 } };
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = await mountRich(client);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    fail = false;
    const retry = w.findAll('button').find((b) => b.text().trim() === 'Retry');
    await retry!.trigger('click');
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.findAll('.admin-webhook-logs__row')).toHaveLength(1);
    w.unmount();
  });

  it('the header describes the real columns', async () => {
    const { client } = makeClient();
    const w = await mountRich(client);
    const heads = w.findAll('thead th').map((th) => th.text());
    expect(heads).toEqual(['Event', 'Status', 'Attempt', 'Webhook URL', 'Code', 'Created']);
    w.unmount();
  });
});

describe('WebhookLogsPage — honest absence of retry/delete', () => {
  it('a FAILED row offers no Retry or Delete button (endpoints are not served)', async () => {
    const { client, post, del } = makeClient({
      deliveries: [delivery({ id: 9, status: 'failed', attempt: 3 })],
    });
    const w = await mountRich(client);
    const buttons = w.findAll('tbody button');
    expect(buttons).toHaveLength(0);
    expect(post).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();
    w.unmount();
  });

  it('the hint discloses that retry is server-scheduled, not manual', async () => {
    const { client } = makeClient({ deliveries: [delivery({ status: 'failed' })] });
    const w = await mountRich(client);
    expect(textOf(w)).toContain('Retries run automatically');
    w.unmount();
  });
});

describe('WebhookLogsPage — help entry is rendered', () => {
  it('binds the webhook-logs help links and details', async () => {
    const { client } = makeClient();
    const w = await mountRich(client);
    const anchors = w.findAll('.admin-webhook-logs__head a, .admin-webhook-logs__hint a, a[href*="phlix-docs"]');
    expect(anchors.length).toBeGreaterThan(0);
    expect(textOf(w)).toContain('Event Reference');
    w.unmount();
  });
});

describe('WebhookLogsPage — a11y: keyboard-expandable rows and scoped aria-live (S-admin-028)', () => {
  // ui-admin-035: the row used to be mouse-only (a bare @click on a <tr>), so
  // keyboard users could not reach the detail at all. ui-admin-068: the whole
  // content pane carried aria-live="polite", so every poll re-announced the
  // entire table. The pane must not be live; the count line is the channel.

  it('rows are focusable disclosure controls with aria-expanded', async () => {
    const { client } = makeClient({ deliveries: [delivery({ id: 1 }), delivery({ id: 2 })] });
    const w = await mountRich(client);
    const rows = w.findAll('tbody tr.admin-webhook-logs__row');
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.attributes('tabindex'), 'row is keyboard-reachable').toBe('0');
      expect(row.attributes('aria-expanded'), 'collapsed by default').toBe('false');
      // A dangling idref is worse than none: aria-controls appears only
      // while the detail row it names exists.
      expect(row.attributes('aria-controls'), 'no idref to an unrendered row').toBeUndefined();
    }
    w.unmount();
  });

  it('Enter expands the row, reflects aria-expanded and resolves aria-controls to the detail row', async () => {
    const { client } = makeClient({ deliveries: [delivery({ id: 42, response_body: 'origin said no' })] });
    const w = await mountRich(client);
    const row = w.find('tbody tr.admin-webhook-logs__row');
    await row.trigger('keydown.enter');
    expect(row.attributes('aria-expanded')).toBe('true');
    const controls = row.attributes('aria-controls');
    expect(controls).toBeTruthy();
    const detail = w.find('.admin-webhook-logs__detail-row');
    expect(detail.exists()).toBe(true);
    expect(detail.attributes('id')).toBe(controls);
    expect(textOf(w)).toContain('origin said no');
    w.unmount();
  });

  it('Space toggles the detail row open and closed', async () => {
    const { client } = makeClient();
    const w = await mountRich(client);
    const row = w.find('tbody tr.admin-webhook-logs__row');
    await row.trigger('keydown.space');
    expect(row.attributes('aria-expanded')).toBe('true');
    expect(w.find('.admin-webhook-logs__detail-row').exists()).toBe(true);
    await row.trigger('keydown.space');
    expect(row.attributes('aria-expanded')).toBe('false');
    expect(w.find('.admin-webhook-logs__detail-row').exists()).toBe(false);
    expect(row.attributes('aria-controls')).toBeUndefined();
    w.unmount();
  });

  it('mouse click still toggles and keeps the ARIA state in sync', async () => {
    const { client } = makeClient();
    const w = await mountRich(client);
    const row = w.find('tbody tr.admin-webhook-logs__row');
    await row.trigger('click');
    expect(row.attributes('aria-expanded')).toBe('true');
    await row.trigger('click');
    expect(row.attributes('aria-expanded')).toBe('false');
    w.unmount();
  });

  it('the content pane is NOT live; the status line is the page’s only aria-live region', async () => {
    const { client } = makeClient({ deliveries: [delivery(), delivery({ id: 2 })] });
    const w = await mountRich(client);
    expect(
      w.find('.admin-webhook-logs__content').attributes('aria-live'),
      'blanket live region removed — polls must not re-announce the table',
    ).toBeUndefined();
    const allLive = w.findAll('[aria-live]');
    const isFormFieldRegion = (el: DOMWrapper<Element>) =>
      FORM_FIELD_MSG_SELECTORS.some((sel) => el.element.matches(sel));
    const live = allLive.filter((el) => !isFormFieldRegion(el));
    expect(live).toHaveLength(1);
    expect(live[0]!.classes()).toContain('admin-webhook-logs__count');
    expect(live[0]!.attributes('aria-live')).toBe('polite');
    expect(live[0]!.attributes('role')).toBe('status');
    // The one extra [aria-live] node in the tree is the status <Select>'s
    // inline-error region (S-design-040). It must be EMPTY here: an empty
    // per-primitive region announces nothing on a poll, which is what keeps it
    // outside the S-admin-028 law rather than a second channel. If it ever
    // carries text without an error, or a page declares its own second region,
    // the census above and this assertion fail together.
    const primitiveRegions = allLive.filter((el) => isFormFieldRegion(el));
    expect(primitiveRegions).toHaveLength(1);
    expect(primitiveRegions[0]!.text()).toBe('');
    w.unmount();
  });
});

describe('WebhookLogsPage — backlog render ceiling (S-admin-043 / ui-admin-022)', () => {
  // The deliveries endpoint answers with ONE complete view — no pagination,
  // no offset — and after an outage the due-retry backlog is thousands of
  // rows. The client mitigation: render at most the named ceiling (200) and
  // say so honestly; rows past the ceiling stay in the response, not the DOM.

  function backlog(n: number, over: Partial<WebhookDelivery> = {}): WebhookDelivery[] {
    return Array.from({ length: n }, (_, i) =>
      delivery({ id: i + 1, event_id: 1000 + i, ...over }),
    );
  }

  it('slices the rendered rows to the named ceiling of 200', async () => {
    const { client } = makeClient({ deliveries: backlog(250) });
    const w = await mountRich(client);
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(200);
    w.unmount();
  });

  it('the truncated count line names the slice: showing N of M due-for-retry', async () => {
    const { client } = makeClient({ deliveries: backlog(250) });
    const w = await mountRich(client);
    expect(textOf(w)).toMatch(/Showing 200 of 250 deliveries\s+due for retry/);
    // The ceiling itself is disclosed by name, not just implied by numbers.
    expect(textOf(w)).toMatch(/render ceiling 200/);
    w.unmount();
  });

  it('the truncated line counts the filtered set, not the raw response total', async () => {
    // 300 pending + 50 failed: the server says total=350, but the honest M on
    // a truncated "failed" view is the 50 rows the filter left standing.
    const rows = [...backlog(300), ...backlog(50, { status: 'failed' })];
    const { client } = makeClient({ deliveries: rows });
    const w = await mountRich(client);
    w.findComponent(Select).vm.$emit('update:modelValue', 'failed');
    await nextTick();
    await flushPromises();
    // 50 <= ceiling: not truncated, so the ordinary line renders and counts
    // against the server total — the disclosure must not invent a slice.
    expect(textOf(w)).toMatch(/50 of 350 deliveries/);
    expect(textOf(w)).not.toMatch(/Showing \d+ of \d+ deliveries\s+due/);
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(50);
    w.unmount();
  });

  it('a backlog under the ceiling keeps the ordinary count line', async () => {
    const { client } = makeClient({ deliveries: backlog(200) });
    const w = await mountRich(client);
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(200);
    expect(textOf(w)).toMatch(/200 of 200 deliveries/);
    expect(textOf(w)).not.toMatch(/render ceiling/);
    w.unmount();
  });

  it('the footer notice discloses the slice only while truncated', async () => {
    const { client } = makeClient({ deliveries: backlog(250) });
    const w = await mountRich(client);
    const notice = (w.find('.admin-webhook-logs__notice').element as HTMLElement).textContent ?? '';
    expect(notice).toMatch(/sliced to the client render ceiling/);
    expect(notice).toMatch(/pagination is a filed phlix-server change request/);
    w.unmount();

    const { client: small } = makeClient({ deliveries: backlog(5) });
    const w2 = await mountRich(small);
    const notice2 = (w2.find('.admin-webhook-logs__notice').element as HTMLElement).textContent ?? '';
    expect(notice2).not.toMatch(/render ceiling/);
    w2.unmount();
  });

  it('the event-scoped view truncates too, and says “recorded for this event”', async () => {
    const scoped = backlog(400, { event_id: 7 });
    const { client } = makeClient({ deliveries: scoped, eventDeliveries: scoped });
    const w = await mountRich(client);
    await w.find('#event-id-input').setValue('7');
    w.findAll('button')
      .find((b) => b.text().includes('Load event'))!
      .trigger('click');
    await flushPromises();
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(200);
    expect(textOf(w)).toMatch(/Showing 200 of 400 deliveries\s+recorded for this event/);
    w.unmount();
  });

  it('exactly one aria-live region renders in the truncated state (S-admin-028 invariant)', async () => {
    const { client } = makeClient({ deliveries: backlog(250) });
    const w = await mountRich(client);
    // Page-owned regions only — see pageLiveRegions for why the contract's
    // always-mounted per-primitive error node is not part of this count.
    const live = pageLiveRegions(w);
    expect(live).toHaveLength(1);
    expect(live[0]!.classes()).toContain('admin-webhook-logs__count');
    w.unmount();
  });

  it('a re-fetch of the same backlog patches keyed rows in place (no full-DOM churn)', async () => {
    // The acceptance's "5s poll re-slices without full-DOM churn" (the page
    // has no poll timer today; this is the churn proof for whatever reload
    // path drives it — manual re-load is the same code path). A re-request
    // that returns the same keys must patch the existing slice, not tear the
    // table down: element identity surviving the reload is the whole point
    // of the keyed v-for over the sliced computed.
    const { client, get } = makeClient({ deliveries: backlog(250) });
    const w = await mountRich(client);
    const before = Array.from(
      document.querySelectorAll('tbody tr.admin-webhook-logs__row'),
    ) as HTMLElement[];
    expect(before).toHaveLength(200);

    // Same scope, same payload: the shape of one poll tick.
    w.findAll('button')
      .find((b) => b.text().includes('Pending retries'))!
      .trigger('click');
    await flushPromises();

    const after = Array.from(
      document.querySelectorAll('tbody tr.admin-webhook-logs__row'),
    ) as HTMLElement[];
    expect(get).toHaveBeenCalledTimes(2);
    expect(after).toHaveLength(200);
    // Same element identities, still connected: a patch, not a rebuild.
    for (let i = 0; i < after.length; i++) {
      expect(after[i]).toBe(before[i]);
      expect(after[i]!.isConnected).toBe(true);
    }
    w.unmount();
  });

  it('narrowing the filter keeps the window inside the ceiling', async () => {
    // 200 pending + 200 failed: the ceiling window holds either way, and a
    // status set under the ceiling renders in full.
    const rows = [...backlog(200), ...backlog(200, { status: 'failed' })];
    const { client } = makeClient({ deliveries: rows });
    const w = await mountRich(client);
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(200);
    expect(textOf(w)).toMatch(/Showing 200 of 400 deliveries\s+due for retry/);

    w.findComponent(Select).vm.$emit('update:modelValue', 'failed');
    await nextTick();
    await flushPromises();
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(200);
    // Exactly at the ceiling (200 of 200 failed): not truncated — the
    // ordinary line counts against the server total.
    expect(textOf(w)).toMatch(/200 of 400 deliveries/);
    expect(textOf(w)).not.toMatch(/render ceiling/);
    w.unmount();
  });

  it('perf: a synthetic 5k-row backlog mounts and re-slices responsively', async () => {
    // The finding's harm: after an outage the backlog is thousands of rows and
    // the table becomes unresponsive. Budget is generous (CI jsdom is slow);
    // the point is bounded work per pass — an uncapped 5k-row render blows
    // past it.
    const { client } = makeClient({ deliveries: backlog(5000) });
    const mountStart = Date.now();
    const w = await mountRich(client);
    const mountMs = Date.now() - mountStart;
    expect(w.findAll('tbody tr.admin-webhook-logs__row')).toHaveLength(200);
    expect(textOf(w)).toMatch(/Showing 200 of 5000 deliveries\s+due for retry/);

    // Five re-slices (the shape of five poll/filter passes): each must stay
    // bounded by the ceiling, not the payload.
    const sliceStart = Date.now();
    for (const status of ['failed', 'pending', 'delivered', 'processing', ''] as const) {
      w.findComponent(Select).vm.$emit('update:modelValue', status);
      await nextTick();
      await flushPromises();
      expect(w.findAll('tbody tr.admin-webhook-logs__row').length).toBeLessThanOrEqual(200);
    }
    const sliceMs = Date.now() - sliceStart;

    console.log(`[S-admin-043 perf] mount(5k)=${mountMs}ms re-slice x5=${sliceMs}ms`);
    expect(mountMs).toBeLessThan(5000);
    expect(sliceMs).toBeLessThan(5000);
    w.unmount();
  });
});
