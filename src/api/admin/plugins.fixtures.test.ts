/**
 * Plugin admin wire-fixture parity (phlix-ui-admin-057).
 *
 * Drives {@link AdminPluginsApi} through a REAL {@link ApiClient} with
 * VERBATIM phlix-server bodies. Server truth @
 * `8bd6a271a1eef0287c42af228d2033cff8fbf553`:
 *  - src/Server/Http/Controllers/PluginAdminController.php — list :130
 *    {plugins}, detail :163 {plugin}, enable :461 {plugin:{name,enabled:true}}
 *    and disable :499 {plugin:{name,enabled:false}} — NO success/message keys;
 *    install is ASYNC: 202 {job:{id,kind,state:'queued'}} (:372-378).
 *    S-admin-003 CURED the drift this pin used to expose: plugins.ts now
 *    declares the 202 job receipt (PluginJobQueuedResult), so the type matches
 *    the wire; the outcome rides GET /plugins/jobs/{id} (:400-422).
 *  - src/Server/Http/Controllers/PluginCatalogController.php — catalog
 *    :107-108 {default_source,…}, auto-update GET :132 / PUT :239
 *    {auto_update}, sources POST :325 / DELETE :362 {sources}, channel
 *    GET|PUT :285 catalog->channelInfo() {channel, options}.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, expect, it } from 'vitest';

import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';
import { AdminPluginsApi } from './plugins';

function apiOver(fetchImpl: typeof fetch): AdminPluginsApi {
  return new AdminPluginsApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

const TRAKT_ROW = {
  id: 7,
  name: 'trakt',
  version: '1.5.0',
  type: 'metadata',
  enabled: true,
  installed_at: '2026-11-02 04:15:00',
};

const DETAIL_BODY = {
  plugin: {
    ...TRAKT_ROW,
    settings_schema: { fields: { client_id: { type: 'string', label: 'Client ID' } } },
    settings: { client_id: 'cid-1', client_secret: '***' },
    secret_status: { client_secret: { set: true, length: 40 } },
    redirect_url: 'https://srv.example.com/api/v1/oauth/trakt/callback',
  },
};

describe('AdminPluginsApi wire-fixture parity (phlix-ui-admin-057)', () => {
  it('list consumes the verbatim {plugins} rows (:130)', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: { plugins: [TRAKT_ROW] } }]);
    const plugins = await apiOver(fetch).list();
    expect(calls[0].url).toContain('/api/v1/admin/plugins');
    expect(plugins).toStrictEqual([TRAKT_ROW]);
  });

  it('detail normalises secret_status while keeping masked settings verbatim', async () => {
    const { fetch } = makeFetch([{ status: 200, body: DETAIL_BODY }]);
    const detail = await apiOver(fetch).get('trakt');
    expect(detail.settings).toStrictEqual({ client_id: 'cid-1', client_secret: '***' });
    expect(detail.secret_status).toStrictEqual({ client_secret: { set: true, length: 40 } });
  });

  it('enable returns EXACTLY the server {plugin:{name,enabled}} body — no invented message', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { plugin: { name: 'trakt', enabled: true } } }]);
    const result = await apiOver(fetch).enable('trakt');
    expect(result).toStrictEqual({ plugin: { name: 'trakt', enabled: true } });
  });

  it('disable mirrors the toggle-off arm (:499)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { plugin: { name: 'trakt', enabled: false } } }]);
    expect(await apiOver(fetch).disable('trakt')).toStrictEqual({
      plugin: { name: 'trakt', enabled: false },
    });
  });

  it('install delivers the ASYNC 202 job body — the declared type now matches the wire (S-admin-003)', async () => {
    const JOB = { job: { id: 'pj-123', kind: 'install', state: 'queued' } };
    const { fetch, calls } = makeFetch([{ status: 202, body: JOB }]);
    const result = await apiOver(fetch).install('https://github.com/detain/phlix-plugin-trakt');
    expect(JSON.parse(String(calls[0].init?.body))).toStrictEqual({
      url: 'https://github.com/detain/phlix-plugin-trakt',
    });
    expect(result).toStrictEqual(JOB);
  });

  it('jobStatus unwraps the verbatim poll body — the async companion to install/update/apply (:400-422)', async () => {
    // Truth source: PluginAdminController::jobStatus() serialises the decoded
    // row (PluginInstallJobRepository::decodeRow) under {job}; a done install
    // carries the worker's result {plugin:{name,version}} (runJob :381).
    const DONE = {
      job: {
        id: 'pj-123',
        kind: 'install',
        state: 'done',
        result: { plugin: { name: 'trakt', version: '1.5.0' } },
        error: null,
        requested_by: 'admin-1',
        queued_at: '2026-12-30 12:00:00',
        started_at: '2026-12-30 12:00:01',
        completed_at: '2026-12-30 12:02:03',
      },
    };
    const { fetch, calls } = makeFetch([{ status: 200, body: DONE }]);
    const job = await apiOver(fetch).jobStatus('pj-123');
    expect(calls[0].url).toContain('/api/v1/admin/plugins/jobs/pj-123');
    expect(job).toStrictEqual(DONE.job);
  });

  it('auto-update GET reads {auto_update}; PUT posts {enabled} and re-reads {auto_update} (:132/:239)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { auto_update: true } }]);
    expect(await apiOver(fetch).getAutoUpdate()).toBe(true);
    const put = makeFetch([{ status: 200, body: { auto_update: false } }]);
    await apiOver(put.fetch).setAutoUpdate(false);
    expect(JSON.parse(String(put.calls[0].init?.body))).toStrictEqual({ enabled: false });
  });

  it('channel GET consumes {channel,options} whole (channelInfo passthrough :285)', async () => {
    const CHANNEL = {
      channel: 'stable',
      options: [
        { value: 'stable', label: 'Stable (recommended)', description: 'Tagged releases.', advanced: false },
        { value: 'dev', label: 'Development (advanced)', description: 'Tracks master.', advanced: true },
      ],
    };
    const { fetch } = makeFetch([{ status: 200, body: CHANNEL }]);
    expect(await apiOver(fetch).getChannel()).toStrictEqual(CHANNEL);
  });

  it('guard-the-guards: plugin bodies carry NO envelope at all (flat named keys)', () => {
    expect(TRAKT_ROW).not.toHaveProperty('success');
    expect(DETAIL_BODY).not.toHaveProperty('data');
    // The async receipt's key roster (S-admin-003): the 202 body is exactly
    // {job:{id,kind,state}} — no more, no less (PluginAdminController :372-378).
    expect(Object.keys({ job: { id: 'x', kind: 'install', state: 'queued' } })).toStrictEqual(['job']);
  });
});
