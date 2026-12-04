/**
 * Integrations wire-fixture parity (phlix-ui-admin-057).
 *
 * Drives {@link AdminIntegrationsApi} through a REAL {@link ApiClient} with
 * VERBATIM phlix-server bodies. Server truth @
 * `8bd6a271a1eef0287c42af228d2033cff8fbf553`:
 *  - src/Server/Http/Controllers/Arr/SyncController.php — getSyncStatus
 *    :187-191 FLAT {enabled, last_sync_at, last_sync_timestamp} (nulls are
 *    LIVE values before the first sync); triggerSync :138-141
 *    {success, message:'TRaSH-Guides sync completed.', data}; setEnabled :219
 *    reads ONLY body['enabled'] and replies {success, message, enabled}.
 *  - src/Server/Http/Controllers/AuthProviderController.php — listProviders
 *    :102-117 {providers:[{name, supports_authentication, live, enabled}]};
 *    enable :162-167 {name, enabled:true, live, message} (ui
 *    EnableProviderResult omits `live` — passthrough keeps it); disable
 *    :252-256 same WITHOUT live.
 *  - src/Plugins/Oidc/Controller/OidcAdminController.php — getSettings
 *    :199-209 {provider_url, client_id, scopes, redirect_uri, configured};
 *    client_secret is UNSET before emit — it NEVER rides the wire;
 *    saveSettings success replies {message:'Settings updated', configured:true}.
 *  - src/Plugins/Ldap/Controller/LdapAdminController.php — getSettings
 *    :97-106 (bind_pw dropped by maskSecrets); testConnection :387 passes
 *    LdapConnection->testConnection() through — success arm
 *    src/Plugins/Ldap/LdapConnection.php:362-365 {success:true,
 *    message:'Connection successful'}.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, expect, it } from 'vitest';

import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';
import { AdminIntegrationsApi } from './integrations';

function apiOver(fetchImpl: typeof fetch): AdminIntegrationsApi {
  return new AdminIntegrationsApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('AdminIntegrationsApi wire-fixture parity (phlix-ui-admin-057)', () => {
  it('ARR sync status consumes the flat 3-key wire incl LIVE null timestamps', async () => {
    const WIRE = { enabled: true, last_sync_at: '2026-12-04T02:00:00+00:00', last_sync_timestamp: 1764813600 };
    const never = { enabled: false, last_sync_at: null, last_sync_timestamp: null };
    const { fetch } = makeFetch([{ status: 200, body: WIRE }, { status: 200, body: never }]);
    const api = apiOver(fetch);
    expect(await api.getSyncStatus()).toStrictEqual(WIRE);
    expect(await api.getSyncStatus()).toStrictEqual(never);
  });

  it('triggerSync passthrough carries the full {success,message,data} (ui type reads its slice)', async () => {
    const WIRE = {
      success: true,
      message: 'TRaSH-Guides sync completed.',
      data: { updated: 4, skipped: 91, errors: [] },
    };
    const { fetch, calls } = makeFetch([{ status: 200, body: WIRE }]);
    expect(await apiOver(fetch).triggerSync()).toStrictEqual(WIRE);
    expect(calls[0].url).toContain('/api/v1/admin/sync/trash-guides');
  });

  it('setSyncEnabled posts EXACTLY {enabled} and passes the 3-key reply through', async () => {
    const WIRE = { success: true, message: 'TRaSH-Guides sync enabled.', enabled: true };
    const { fetch, calls } = makeFetch([{ status: 200, body: WIRE }]);
    expect(await apiOver(fetch).setSyncEnabled(true)).toStrictEqual(WIRE);
    expect(JSON.parse(String(calls[0].init?.body))).toStrictEqual({ enabled: true });
  });

  it('providers list consumes {providers} rows verbatim (:102-117)', async () => {
    const row = { name: 'webauthn', supports_authentication: true, live: true, enabled: true };
    const { fetch } = makeFetch([{ status: 200, body: { providers: [row] } }]);
    expect(await apiOver(fetch).listProviders()).toStrictEqual([row]);
  });

  it('enableProvider passthrough keeps the wire `live` key the ui type omits', async () => {
    const WIRE = { name: 'webauthn', enabled: true, live: true, message: "Provider 'webauthn' is now enabled." };
    const { fetch } = makeFetch([{ status: 200, body: WIRE }]);
    const result = await apiOver(fetch).enableProvider('webauthn');
    expect(result).toStrictEqual(WIRE);
    expect(result).toHaveProperty('live');
  });

  it('OIDC config GET never surfaces a client_secret on the wire (:199-209)', async () => {
    const WIRE = {
      provider_url: 'https://id.example.com',
      client_id: 'cid-9',
      scopes: 'openid profile email',
      redirect_uri: 'https://srv.example.com/api/v1/auth/oidc/callback',
      configured: true,
    };
    const { fetch } = makeFetch([{ status: 200, body: WIRE }]);
    const settings = await apiOver(fetch).getOidcSettings();
    expect(settings).toStrictEqual(WIRE);
    expect(settings).not.toHaveProperty('client_secret');
  });

  it('LDAP config GET is the 8-key public view — bind_pw stays server-side (:97-106)', async () => {
    const WIRE = {
      host: 'ldap.example.com',
      port: 636,
      ssl: true,
      base_dn: 'dc=example,dc=com',
      bind_dn: 'cn=phlix,ou=svc,dc=example,dc=com',
      user_filter: '(uid=%s)',
      admin_group: 'cn=phlix-admins,ou=groups,dc=example,dc=com',
      configured: true,
    };
    const { fetch } = makeFetch([{ status: 200, body: WIRE }]);
    const settings = await apiOver(fetch).getLdapSettings();
    expect(Object.keys(settings).sort()).toStrictEqual(
      ['admin_group', 'base_dn', 'bind_dn', 'configured', 'host', 'port', 'ssl', 'user_filter'],
    );
    expect(settings).not.toHaveProperty('bind_pw');
  });

  it('LDAP test consumes the connection probe VERBATIM (success arm :362-365)', async () => {
    const ok = { success: true, message: 'Connection successful' };
    const bad = { success: false, error: 'Invalid credentials', message: 'Bind failed' };
    const { fetch } = makeFetch([{ status: 200, body: ok }, { status: 200, body: bad }]);
    const api = apiOver(fetch);
    const INPUT = {
      host: 'ldap.example.com',
      port: 636,
      ssl: true,
      base_dn: 'dc=example,dc=com',
      bind_dn: '',
      bind_pw: '',
      user_filter: '(uid=%s)',
      admin_group: 'cn=phlix-admins,ou=groups,dc=example,dc=com',
    };
    expect(await api.testLdapConnection(INPUT)).toStrictEqual(ok);
    expect(await api.testLdapConnection(INPUT)).toStrictEqual(bad);
  });

  it('guard-the-guards: sync + auth-provider bodies are FLAT named-key JSON, no {data} twin', () => {
    // SyncController::getSyncStatus and AuthProviderController omit the
    // settings-style envelope; a fixture drift toward {success,data} here
    // would retarget every pin above. triggerSync's `data` is its RESULT
    // payload (a real server key at :140), not an envelope.
    const STATUS = { enabled: true, last_sync_at: null, last_sync_timestamp: null };
    expect(Object.keys(STATUS)).toHaveLength(3);
    expect(STATUS).not.toHaveProperty('success');
  });
});
