/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AdminWebhookLogsApi,
  AdminWebhooksApi,
  SUBSCRIBABLE_EVENTS,
  WEBHOOK_EVENT_CATEGORIES,
  type WebhookDelivery,
} from './webhooks';
import type { ApiClient } from '../client';

// ── M-UI-21: the picker pinned to the wire contract ─────────────────────────
//
// The picker used to be a hand-maintained mirror: `webhooks.ts` froze 10
// events / 6 groups and the only test asserted its OWN list self-referentially
// (count 10, group labels) — a server-side catalog change reached neither the
// picker nor a red test. The fix pins the picker against the vendored wire
// contract: `src/api/test/webhook-events.json`, a byte-identical copy of
// phlix-shared `schemas/webhook-events.json` (the schema the server's
// `WebhookEventCatalog` is itself documented to carry). Vendoring follows the
// sanctioned interim pattern of `server-route-manifest.json` in the same
// directory: ui has no dependency edge to the PHP package, so bytes are
// copied, md5-pinned, and rotated by re-vendoring — never re-typed.

const SCHEMA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'test', 'webhook-events.json');

/** md5 of the vendored bytes == phlix-shared schemas/webhook-events.json at bb291122… (origin-master-verified). */
const SCHEMA_MD5 = '248eff91be7b01021755484b220ef33e';

interface SchemaEvent {
  type: string;
  group: string;
  label: string;
}

const schemaBytes = readFileSync(SCHEMA_FILE);
const schema = JSON.parse(schemaBytes.toString('utf8')) as {
  events: SchemaEvent[];
  reserved: Array<{ type: string; internal?: boolean }>;
};

describe('AdminWebhooksApi — shared schema pin (M-UI-21)', () => {
  it('the vendored schema is byte-identical to the phlix-shared artifact', () => {
    expect(createHash('md5').update(schemaBytes).digest('hex')).toBe(SCHEMA_MD5);
  });

  it('the five schema groups mirror schema.events exactly — type, label and per-group membership', () => {
    const mirrored = WEBHOOK_EVENT_CATEGORIES.filter((c) => c.label !== 'User');
    expect(mirrored.map((c) => c.label)).toEqual(['Playback', 'Library', 'Downloads', 'Recordings', 'System']);
    let consumed = 0;
    for (const group of mirrored) {
      const expected = schema.events.filter((e) => e.group === group.label.toLowerCase());
      consumed += expected.length;
      expect(
        group.events.map((e) => ({ type: e.id, label: e.label })),
        `picker group ${group.label}`,
      ).toEqual(expected.map((e) => ({ type: e.type, label: e.label })));
    }
    // Anti-vacuity both ways: the picker consumed the WHOLE schema — a schema
    // addition that skips the picker reddens here, not silently.
    expect(consumed).toBe(schema.events.length);
  });

  it('the User group is the declared ahead-of-schema superset, each id absent from the schema', () => {
    // Documented in webhooks.ts: these user-dot events are already EMITTED by
    // the server (its WebhookEventCatalog::EVENTS names all 10) but not yet in
    // the shared schema; widening that file is the phlix-shared cascade's job.
    // When the schema absorbs them, THIS reddens and the group folds into the
    // mirror law above — drift becomes a test signal, not a silent skew.
    const userGroup = WEBHOOK_EVENT_CATEGORIES.find((c) => c.label === 'User');
    expect(userGroup?.events.map((e) => e.id)).toEqual(['user.login', 'user.logout', 'user.created']);
    const schemaTypes = new Set(schema.events.map((e) => e.type));
    for (const ev of userGroup?.events ?? []) {
      expect(schemaTypes.has(ev.id), `schema already names ${ev.id} — re-partition the mirror`).toBe(false);
    }
  });

  it('every schema-reserved event is internal and not user-subscribable', () => {
    expect(schema.reserved.length).toBeGreaterThan(0);
    for (const r of schema.reserved) {
      expect(r.internal, r.type).toBe(true);
      expect(SUBSCRIBABLE_EVENTS).not.toContain(r.type);
    }
  });
});

/** A mock ApiClient whose verbs are vi.fn()s the test can assert on. */
function makeClient() {
  const get = vi.fn();
  const post = vi.fn();
  const put = vi.fn();
  const patch = vi.fn();
  const del = vi.fn();
  const client = { get, post, put, patch, delete: del } as unknown as ApiClient;
  return { api: new AdminWebhooksApi(client), get, post, put, patch, del };
}

const sampleWebhook = {
  id: 'wh-1',
  name: 'My Webhook',
  url: 'https://example.com/webhook',
  events: ['playback.started', 'library.updated'],
  created_at: '2026-05-27T00:00:00Z',
};

describe('AdminWebhooksApi — event catalog', () => {
  it('exposes 10 subscribable events (excludes webhook.test)', () => {
    expect(SUBSCRIBABLE_EVENTS).toHaveLength(10);
    expect(SUBSCRIBABLE_EVENTS).not.toContain('webhook.test');
  });

  it('groups events into 6 categories', () => {
    expect(WEBHOOK_EVENT_CATEGORIES).toHaveLength(6);
    expect(WEBHOOK_EVENT_CATEGORIES.map((c) => c.label)).toEqual([
      'Playback',
      'Library',
      'Downloads',
      'Recordings',
      'System',
      'User',
    ]);
  });
});

describe('AdminWebhooksApi — list', () => {
  it('GETs /api/v1/admin/webhooks and unwraps { webhooks }', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ webhooks: [sampleWebhook] });
    const res = await api.list();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/webhooks');
    expect(res).toEqual([sampleWebhook]);
  });

  it('returns empty array when no webhooks', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({ webhooks: [] });
    expect(await api.list()).toEqual([]);
  });

  it('degrades to [] when webhooks is not an array', async () => {
    const { api, get } = makeClient();
    get.mockResolvedValue({});
    expect(await api.list()).toEqual([]);
  });
});

describe('AdminWebhooksApi — create', () => {
  it('POSTs to /api/v1/admin/webhooks with the body and unwraps { webhook }', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({
      webhook: {
        id: 'wh-new',
        name: 'New',
        url: 'https://x.com/wh',
        events: ['playback.started'],
      },
    });
    const res = await api.create({
      name: 'New',
      url: 'https://x.com/wh',
      secret: 's3cr3t',
      events: ['playback.started'],
    });
    expect(post).toHaveBeenCalledWith('/api/v1/admin/webhooks', {
      name: 'New',
      url: 'https://x.com/wh',
      secret: 's3cr3t',
      events: ['playback.started'],
    });
    expect(res.name).toBe('New');
  });

  it('propagates a rejection from the client (e.g. 400 invalid URL)', async () => {
    const { api, post } = makeClient();
    post.mockRejectedValue(new Error('URL is not a valid webhook URL'));
    await expect(
      api.create({ name: 'X', url: 'not-a-url', secret: 'x', events: [] }),
    ).rejects.toThrow('URL is not a valid webhook URL');
  });
});

describe('AdminWebhooksApi — update', () => {
  it('PUTs to /api/v1/admin/webhooks/{id} with the body and unwraps { webhook }', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({
      webhook: { id: 'wh-1', name: 'Updated', url: 'https://x.com/wh2', events: ['alert'] },
    });
    const res = await api.update('wh-1', {
      name: 'Updated',
      url: 'https://x.com/wh2',
      events: ['alert'],
    });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/webhooks/wh-1', {
      name: 'Updated',
      url: 'https://x.com/wh2',
      events: ['alert'],
    });
    // secret must NOT be in the forwarded body when omitted
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('secret');
    expect(res.name).toBe('Updated');
  });

  it('forwards the secret when provided', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({
      webhook: { id: 'wh-1', name: 'X', url: 'https://x.com', events: [] },
    });
    await api.update('wh-1', {
      name: 'X',
      url: 'https://x.com',
      secret: 'new-secret',
      events: [],
    });
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body.secret).toBe('new-secret');
  });

  it('encodes the id segment', async () => {
    const { api, put } = makeClient();
    put.mockResolvedValue({ webhook: sampleWebhook });
    await api.update('a/b', { name: 'X', url: 'https://x.com', events: [] });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/webhooks/a%2Fb', {
      name: 'X',
      url: 'https://x.com',
      events: [],
    });
  });

  it('propagates a rejection from the client (e.g. 404)', async () => {
    const { api, put } = makeClient();
    put.mockRejectedValue(new Error('Webhook not found'));
    await expect(
      api.update('nope', { name: 'X', url: 'https://x.com', events: [] }),
    ).rejects.toThrow('Webhook not found');
  });
});

describe('AdminWebhooksApi — remove', () => {
  it('DELETEs /api/v1/admin/webhooks/{id} and returns { message }', async () => {
    const { api, del } = makeClient();
    del.mockResolvedValue({ message: 'Webhook deleted' });
    const res = await api.remove('wh-1');
    expect(del).toHaveBeenCalledWith('/api/v1/admin/webhooks/wh-1');
    expect(res).toEqual({ message: 'Webhook deleted' });
  });

  it('synthesizes a message on 204 No Content (null body)', async () => {
    const { api, del } = makeClient();
    del.mockResolvedValue(null);
    expect(await api.remove('wh-1')).toEqual({ message: 'Webhook deleted' });
  });

  it('synthesizes a message on an undefined body', async () => {
    const { api, del } = makeClient();
    del.mockResolvedValue(undefined);
    expect(await api.remove('wh-1')).toEqual({ message: 'Webhook deleted' });
  });

  it('propagates a rejection from the client (e.g. 404)', async () => {
    const { api, del } = makeClient();
    del.mockRejectedValue(new Error('Webhook not found'));
    await expect(api.remove('nope')).rejects.toThrow('Webhook not found');
  });
});

describe('AdminWebhooksApi — test', () => {
  it('POSTs /api/v1/admin/webhooks/{id}/test and returns the dispatch result', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({ success: true, success_count: 1, failure_count: 0, failures: [] });
    const res = await api.test('wh-1');
    expect(post).toHaveBeenCalledWith('/api/v1/admin/webhooks/wh-1/test');
    expect(res).toEqual({ success: true, success_count: 1, failure_count: 0, failures: [] });
  });

  it('returns the failure summary when delivery fails', async () => {
    const { api, post } = makeClient();
    post.mockResolvedValue({
      success: false,
      success_count: 0,
      failure_count: 1,
      failures: ['Connection refused'],
    });
    const res = await api.test('wh-1');
    expect(res.success).toBe(false);
    expect(res.failure_count).toBe(1);
    expect(res.failures[0]).toBe('Connection refused');
  });

  it('propagates a rejection from the client (e.g. 404)', async () => {
    const { api, post } = makeClient();
    post.mockRejectedValue(new Error('Webhook not found'));
    await expect(api.test('nope')).rejects.toThrow('Webhook not found');
  });
});

// ── AdminWebhookLogsApi — the real-shape deliveries read (phlix-ui-admin-029) ─
//
// The module used to expose list/retry/deleteLog against three endpoints the
// server never registered. S-ui-admin-30 rewrote the half to the one served
// read; these pins hold the wire shape (params, envelope unwrap, degradation)
// and keep the phantom methods dead — re-queue and pruning are a SERVER
// CHANGE REQUEST, not invented client calls.

describe('AdminWebhookLogsApi — deliveries', () => {
  function makeLogsClient() {
    const get = vi.fn();
    const client = { get } as unknown as ApiClient;
    return { api: new AdminWebhookLogsApi(client), get };
  }

  const sampleDelivery: WebhookDelivery = {
    id: 91,
    event_id: 7,
    webhook_url: 'https://example.com/hook',
    attempt: 2,
    status: 'failed',
    response_code: 500,
    response_body: 'boom',
    next_retry_at: '2026-11-06T10:30:00+00:00',
    created_at: '2026-11-06T09:00:00+00:00',
    delivered_at: null,
  };

  it('GETs the served url with no params for the backlog view', async () => {
    const { api, get } = makeLogsClient();
    get.mockResolvedValue({ success: true, data: { deliveries: [sampleDelivery], total: 1 } });
    const res = await api.list();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/webhooks/deliveries', undefined);
    expect(res.deliveries).toEqual([sampleDelivery]);
    expect(res.total).toBe(1);
  });

  it('forwards a string event_id as the only query param', async () => {
    const { api, get } = makeLogsClient();
    get.mockResolvedValue({ success: true, data: { deliveries: [], total: 0 } });
    await api.list({ event_id: '7' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/webhooks/deliveries', { event_id: '7' });
  });

  it('coerces a numeric event_id to its string form', async () => {
    const { api, get } = makeLogsClient();
    get.mockResolvedValue({ success: true, data: { deliveries: [], total: 0 } });
    await api.list({ event_id: 12 });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/webhooks/deliveries', { event_id: '12' });
  });

  it('omits the param for a blank event_id (server default branch)', async () => {
    const { api, get } = makeLogsClient();
    get.mockResolvedValue({ success: true, data: { deliveries: [], total: 0 } });
    await api.list({ event_id: '  ' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/webhooks/deliveries', undefined);
  });

  it('degrades a body without data to an empty page instead of throwing', async () => {
    const { api, get } = makeLogsClient();
    get.mockResolvedValue({});
    await expect(api.list()).resolves.toEqual({ deliveries: [], total: 0 });
    get.mockResolvedValue({ success: true, data: { deliveries: 'nope', total: 5 } });
    // total is the server's own disclosure; the rows array is the view. A numeric
    // total passes through even when the rows are malformed — the page renders
    // zero rows above it and the count line discloses both numbers honestly.
    await expect(api.list()).resolves.toEqual({ deliveries: [], total: 5 });
  });

  it('falls back to the row count when total is missing', async () => {
    const { api, get } = makeLogsClient();
    get.mockResolvedValue({ success: true, data: { deliveries: [sampleDelivery] } });
    const res = await api.list();
    expect(res.total).toBe(1);
  });

  it('keeps the phantom retry/deleteLog methods dead (server change request)', () => {
    const { api } = makeLogsClient();
    const phantom = api as unknown as Record<string, unknown>;
    expect(phantom.retry).toBeUndefined();
    expect(phantom.deleteLog).toBeUndefined();
  });
});

/**
 * S-admin-010 (phlix-ui-admin-010 / -011) — per-row validation at the
 * webhook boundaries.
 *
 * Both boundaries in this module guarded the CONTAINER and then raw-cast the
 * rows: `list()` ended in `Array.isArray(webhooks) ? webhooks : []` and
 * `AdminWebhookLogsApi.list()` in `deliveries as WebhookDelivery[]`. Neither
 * proved anything about an ELEMENT, so the module docblock's promise that a
 * malformed payload "degrades to [] rather than throwing mid-render" was
 * false for the shape it was written about — a `null` row (which
 * `json_encode` emits for a gapped PHP list) reached a per-row deref and
 * threw a `TypeError` out of the boundary designed to prevent exactly that.
 *
 * The two coercion targets were live at the one consumer:
 *  - `WebhookDelivery.status` feeds `WebhookLogsPage.statusTone`, a `switch`
 *    over the union whose `default` arm renders "neutral"/PENDING. An
 *    unrecognised wire string therefore displayed as PENDING — the UI
 *    claiming a delivery is queued when the server named something else.
 *  - `response_code` is rendered behind `!== null`, so the string `'0'` a PHP
 *    driver emits for a connect failure printed as a real HTTP code.
 */
describe('AdminWebhookLogsApi — per-row boundary validation (S-admin-010)', () => {
  function logsApi(body: unknown) {
    const get = vi.fn(async () => body);
    return new AdminWebhookLogsApi({ get } as unknown as ApiClient);
  }

  const goodRow = {
    id: 91, event_id: 7, webhook_url: 'https://example.com/hook', attempt: 2,
    status: 'failed', response_code: 500, response_body: 'boom',
    next_retry_at: null, created_at: '2026-08-07T10:00:00+00:00', delivered_at: null,
  };

  it('a legal null row no longer throws — it is dropped', async () => {
    const res = await logsApi({
      success: true,
      data: { deliveries: [goodRow, null, 'junk', [1, 2]] },
    }).list();
    expect(res.deliveries).toHaveLength(1);
    expect(res.deliveries[0]!.id).toBe(91);
  });

  it('whitelists `status`: a value outside the union drops the row', async () => {
    // The named wrong answer: a drifted status rendered under statusTone's
    // `default` arm as PENDING rather than being refused at the boundary.
    for (const status of ['drifted', 'PENDING', '', 0, true, null]) {
      const res = await logsApi({
        success: true, data: { deliveries: [{ ...goodRow, status }] },
      }).list();
      expect(res.deliveries, `status ${JSON.stringify(status)} must not cross`).toEqual([]);
    }
  });

  it('carries every union member through, including the transient `processing`', async () => {
    for (const status of ['pending', 'processing', 'delivered', 'failed']) {
      const res = await logsApi({
        success: true, data: { deliveries: [{ ...goodRow, status }] },
      }).list();
      expect(res.deliveries.map((d) => d.status)).toEqual([status]);
    }
  });

  it('coerces response_code and the int columns from numeric strings', async () => {
    const res = await logsApi({
      success: true,
      data: {
        deliveries: [{
          ...goodRow, id: '91', event_id: '7', attempt: '3',
          response_code: '200', next_retry_at: '', delivered_at: '2026-08-07T10:05:00+00:00',
        }],
      },
    }).list();
    const row = res.deliveries[0]!;
    expect(row.id).toBe(91);
    expect(row.event_id).toBe(7);
    expect(row.attempt).toBe(3);
    expect(row.response_code).toBe(200);
    // A null-ish column stays NULL, never 0: `0` is a code the page prints.
    expect(row.next_retry_at).toBeNull();
    expect(row.delivered_at).toBe('2026-08-07T10:05:00+00:00');
  });

  it('maps a connect-failure `response_code: 0` to the number 0, not null', async () => {
    // The pair to the test above: 0 IS a real value here (the server writes it
    // when the POST never got a response), so it must survive the coercion.
    const res = await logsApi({
      success: true, data: { deliveries: [{ ...goodRow, response_code: 0 }] },
    }).list();
    expect(res.deliveries[0]!.response_code).toBe(0);
  });

  it('recomputes `total` from the surviving rows when the wire count is absent', async () => {
    const res = await logsApi({
      success: true, data: { deliveries: [goodRow, null] },
    }).list();
    expect(res.total).toBe(1);
    const explicit = await logsApi({
      success: true, data: { deliveries: [goodRow], total: '42' },
    }).list();
    expect(explicit.total).toBe(42);
  });
});

describe('AdminWebhooksApi — subscription row boundary (S-admin-010)', () => {
  function hooksApi(body: unknown) {
    const get = vi.fn(async () => body);
    const post = vi.fn(async () => body);
    return new AdminWebhooksApi({ get, post } as unknown as ApiClient);
  }

  it('list() drops non-record rows instead of emitting them', async () => {
    const res = await hooksApi({
      webhooks: [{ id: 'w1', name: 'A', url: 'https://a', events: ['alert'] }, null, 7],
    }).list();
    expect(res).toHaveLength(1);
    expect(res[0]!.id).toBe('w1');
  });

  it('coerces `events` to a string list — the checkbox map cannot throw', async () => {
    const res = await hooksApi({
      webhooks: [{ id: 'w1', name: 'A', url: 'https://a', events: ['alert', null, 3, 'user.login'] }],
    }).list();
    expect(res[0]!.events).toEqual(['alert', 'user.login']);
    const junk = await hooksApi({
      webhooks: [{ id: 'w1', name: 'A', url: 'https://a', events: 'alert' }],
    }).list();
    expect(junk[0]!.events).toEqual([]);
  });

  it('drops a row with no usable id — it can be neither updated nor deleted', async () => {
    const res = await hooksApi({ webhooks: [{ name: 'ghost', url: 'https://a', events: [] }] }).list();
    expect(res).toEqual([]);
  });

  it('create() degrades a malformed { webhook } to an empty row, not undefined', async () => {
    const api = hooksApi({});
    const created = await api.create({ name: 'n', url: 'https://u', secret: 's', events: [] });
    expect(created).toEqual({ id: '', name: '', url: '', events: [] });
  });
});
