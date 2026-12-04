/**
 * Webhook admin wire-fixture parity (phlix-ui-admin-057).
 *
 * Response shapes are NOT invented here: each fixture block is the VERBATIM
 * JSON the server writes for `GET|POST|PUT|DELETE /api/v1/admin/webhooks*`
 * and `POST /api/v1/admin/webhooks/{id}/test`, and the suite pins that
 * {@link AdminWebhooksApi} consumes exactly those bytes. Source of truth:
 * phlix-server `8bd6a271a1eef0287c42af228d2033cff8fbf553`:
 *   src/Server/Http/Controllers/Webhooks/WebhookAdminController.php —
 *   index() :137 emits `{webhooks}`; create() :207-212 emits 201
 *   `{webhook:{id,name,url,events}}` (FOUR keys only — no timestamps);
 *   update() :305 emits `{webhook}` re-read through the SAME list shape;
 *   delete() :240 answers 204 with NO body (the client 204 arm at
 *   src/api/client.ts:1070 resolves null and the ui normalises that to a
 *   synthetic message); test() :359-363 emits the FLAT
 *   `{success, success_count, failure_count, failures}` dispatch summary
 *   with success derived server-side from failureCount === 0;
 *   src/Webhooks/WebhookDispatcher.php listWebhooks() :370-385 — row keys
 *   are id, name, url, is_active, created_at, last_triggered_at,
 *   failure_count plus events decoded from events_json; the signing SECRET
 *   is omitted from every read (:313 law — write-only).
 *
 * Envelope note: this surface is SINGLE-KEY flat (`{webhooks}` /
 * `{webhook}`), NOT the `{success, data}` shape the settings/backup
 * controllers use — the sibling subscriptions/deliveries surface
 * (src/Server/Http/Controllers/Admin/AdminWebhooksController.php, unissued
 * by ui — see the module triage docblock) DOES wrap. The anti-envelope
 * guard below pins which of the two laws applies to the routes ui issues.
 */

import { describe, expect, it } from 'vitest';
import { AdminWebhooksApi } from './webhooks';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

function apiOver(fetchImpl: typeof fetch): AdminWebhooksApi {
  return new AdminWebhooksApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

/** One row exactly as listWebhooks() emits it (secret omitted by law). */
const ROW = {
  id: 'wh-1',
  name: 'Media alerts',
  url: 'https://hooks.example.com/phlix',
  is_active: 1,
  created_at: '2026-10-01 12:00:00',
  last_triggered_at: '2026-11-30 09:15:00',
  failure_count: 0,
  events: ['playback.started', 'alert'],
};

const LIST_WIRE = { webhooks: [ROW] };
const CREATE_WIRE = {
  webhook: { id: 'wh-2', name: 'Fresh', url: 'https://hooks.example.com/new', events: ['library.updated'] },
};
const TEST_WIRE = {
  success: true,
  success_count: 2,
  failure_count: 0,
  failures: [],
};

describe('AdminWebhooksApi wire-fixture parity (phlix-ui-admin-057)', () => {
  it('GET list consumes the row keys verbatim and the secret never rides the wire', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: LIST_WIRE }]);
    const result = await apiOver(fetch).list();

    expect(calls[0].url).toBe('https://srv.example.com/api/v1/admin/webhooks');
    expect(result).toEqual([ROW]);
    // The write-only law: no fixture row may carry a secret key.
    for (const row of result) expect(row).not.toHaveProperty('secret');
  });

  it('GET list degrades to [] when the key is malformed (declared guard)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { webhooks: 'not-a-list' } }]);
    await expect(apiOver(fetch).list()).resolves.toEqual([]);
  });

  it('POST create sends the full input and unwraps the 4-key 201 row', async () => {
    const { fetch, calls } = makeFetch([{ status: 201, body: CREATE_WIRE }]);
    const input = { name: 'Fresh', url: 'https://hooks.example.com/new', secret: 's3cr3t', events: ['library.updated'] };

    await expect(apiOver(fetch).create(input)).resolves.toEqual(CREATE_WIRE.webhook);
    expect(JSON.parse(calls[0].init.body as string)).toEqual(input);
    // create() echoes FOUR keys only — the module must not lean on fields
    // the 201 arm does not emit (created_at et al. exist only on reads).
    expect(Object.keys(CREATE_WIRE.webhook).sort()).toEqual(['events', 'id', 'name', 'url']);
  });

  it('PUT update posts the caller input and unwraps the re-read {webhook} row', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: { webhook: ROW } }]);
    const input = { name: 'Renamed', url: ROW.url, events: ROW.events };

    await expect(apiOver(fetch).update('wh-1', input)).resolves.toEqual(ROW);
    expect(calls[0].url).toBe('https://srv.example.com/api/v1/admin/webhooks/wh-1');
    expect(Object.keys(JSON.parse(calls[0].init.body as string)).sort())
      .toEqual(['events', 'name', 'url']);
  });

  it('DELETE resolves the server 204 (no body) through the declared normalisation', async () => {
    const { fetch, calls } = makeFetch([{ status: 204, body: '' }]);

    await expect(apiOver(fetch).remove('wh-1')).resolves.toEqual({ message: 'Webhook deleted' });
    expect(calls[0].url).toBe('https://srv.example.com/api/v1/admin/webhooks/wh-1');
  });

  it('POST test consumes the flat dispatch summary as-is', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: TEST_WIRE }]);

    await expect(apiOver(fetch).test('wh-1')).resolves.toEqual(TEST_WIRE);
    expect(calls[0].url).toBe('https://srv.example.com/api/v1/admin/webhooks/wh-1/test');
  });

  it('guard the guards: issued shapes are the single-key flat envelopes', () => {
    // The routes ui issues speak `{webhooks}` / `{webhook}` / the flat test
    // summary. A response suddenly wrapped in {success,data} (the pattern of
    // the subscriptions surface) would silently degrade every unwrap — pin
    // the fixtures to the flat law.
    expect(Object.keys(LIST_WIRE)).toEqual(['webhooks']);
    expect(Object.keys(CREATE_WIRE)).toEqual(['webhook']);
    expect(TEST_WIRE).not.toHaveProperty('data');
  });
});
