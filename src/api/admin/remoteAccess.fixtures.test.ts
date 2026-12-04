/**
 * Admin remote-access wire-fixture parity (phlix-ui-admin-057, response-shape half).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 *
 * AdminHubController (phlix-server) envelope shapes, blob-verified at
 * `src/Server/Http/Controllers/Admin/AdminHubController.php` @ 8bd6a271 —
 * every body on this surface is camelCase and every ui method below is a raw
 * passthrough (`portForwardCandidates` is the only one that array-guards), so
 * the fixture pins server bytes → ui values with zero normalization in between:
 *  - `hubStatus()` (:115-137) unpaired is exactly `{paired:false}`; paired adds
 *    `{serverId,hubUrl,enrolledAt,lastHeartbeat,consecutiveFailures,
 *    enrollmentExpiresAt,isEnrolled}` — and the 500 catch-arm answers
 *    `{success:false,message:'Failed to load hub status.'}`.
 *  - `hubPair()` (:190) → `{success,serverId:'',hubUrl,claimCode,claimId,expiresIn}`
 *    (serverId is the EMPTY string pre-claim — pin it, do not "fix" it).
 *  - `hubPoll()` (:270-286) success adds `token/hubJwksUrl/serverId/paired`;
 *    expired/pending are **200** `{success:false,message}` — not 4xx.
 *  - `hubComplete()` (:322/:344) / `hubUnenroll()` (:383) / `subdomainRelease()`
 *    (:536) → `{success:true}`. `hubHeartbeat()` (:414) → `{success,receivedAt}`.
 *  - `subdomainStatus()` (:442/:447) `{claimed:false}` | claimed full row.
 *    `subdomainClaim()` (:494) → `{success,subdomain,fqdn}`.
 *  - `relayStatus()` (:584) is the 13-key control-plane snapshot; enable/disable
 *    (:662/:700) answer `{success,disabled,enrolled,takesEffectOnReload,message}`.
 *  - `relayPing()` (:744/:767) success `{success,connected,active,latencyMs,
 *    lastHeartbeatAt,heartbeatStale,latencySource}`; not-connected is a **409**
 *    `{success:false,...,message:'Relay not connected.',lastConnectError,
 *    lastConnectErrorAt}` surfaced to callers through ApiError.
 *  - port-forward `status` (:810) camel `{enabled,method,externalIp,externalPort,
 *    hostname}`; `enable` (:860-870) → `{success,queued}` (+ a warning `message`
 *    when `port_forwarding.auto` is off); `candidates` (:940-963) →
 *    `{candidates:[{hostname,externalIp,port}]}`.
 *
 * A shape drift here used to render the whole Remote Access page from `undefined`
 * behind a 200 (the admin-057 blind spot). backup .fixtures.test.ts is the model;
 * this file is [S-ui-admin-31b] part 2/2.
 */

import { describe, it, expect } from 'vitest';
import { AdminRemoteAccessApi } from './remoteAccess';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

function apiOver(fetchImpl: typeof fetch): AdminRemoteAccessApi {
  return new AdminRemoteAccessApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

const HUB_PAIRED_WIRE = {
  paired: true,
  serverId: 'srv-77',
  hubUrl: 'https://hub.example.net',
  enrolledAt: '2026-11-01T08:00:00+00:00',
  lastHeartbeat: '2026-12-01T09:55:00+00:00',
  consecutiveFailures: 0,
  enrollmentExpiresAt: null,
  isEnrolled: true,
};

const RELAY_STATUS_WIRE = {
  connected: true,
  active: true,
  reconnectAttempts: 0,
  activeSessions: 3,
  lastDisconnectTime: null,
  lastConnectError: null,
  lastConnectErrorAt: null,
  disabled: false,
  enrolled: true,
  stale: false,
  updatedAt: '2026-12-01T10:00:00+00:00',
  endpoint: null,
  establishedAt: '2026-12-01T10:00:00+00:00',
};

describe('remoteAccess wire-fixture parity (phlix-ui-admin-057)', () => {
  it('hubStatus(): unpaired is EXACTLY {paired:false}; paired passes all keys through', async () => {
    const cold = makeFetch([{ status: 200, body: { paired: false } }]);
    expect(await apiOver(cold.fetch).hubStatus()).toStrictEqual({ paired: false });
    expect(cold.calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/remote/hub/status');
    const warm = makeFetch([{ status: 200, body: HUB_PAIRED_WIRE }]);
    expect(await apiOver(warm.fetch).hubStatus()).toStrictEqual(HUB_PAIRED_WIRE);
  });

  it('hubPair(): camelCase body; serverId is the empty string pre-claim', async () => {
    const { fetch, calls } = makeFetch([
      { status: 200, body: { success: true, serverId: '', hubUrl: 'https://hub.example.net', claimCode: 'ABCD-1234', claimId: 'claim-9', expiresIn: 600 } },
    ]);
    const result = await apiOver(fetch).hubPair('https://hub.example.net', 'living-room');
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/remote/hub/pair');
    expect(calls[0]!.init!.method).toBe('POST');
    expect(JSON.parse(calls[0]!.init!.body as string)).toEqual({ hubUrl: 'https://hub.example.net', serverName: 'living-room' });
    expect(result).toStrictEqual({
      success: true,
      serverId: '',
      hubUrl: 'https://hub.example.net',
      claimCode: 'ABCD-1234',
      claimId: 'claim-9',
      expiresIn: 600,
    });
  });

  it('hubPoll(): pending/expired are 200 success:false messages, never 4xx', async () => {
    const pending = { success: false, message: 'Claim is still pending.' } as const;
    const expired = { success: false, message: 'Claim has expired.' } as const;
    const a = makeFetch([{ status: 200, body: pending }]);
    expect(await apiOver(a.fetch).hubPoll('claim-9', 'https://hub.example.net')).toStrictEqual(pending);
    expect(JSON.parse(a.calls[0]!.init!.body as string)).toEqual({ claimId: 'claim-9', hubUrl: 'https://hub.example.net' });
    const b = makeFetch([{ status: 200, body: expired }]);
    expect(await apiOver(b.fetch).hubPoll('claim-9', 'https://hub.example.net')).toStrictEqual(expired);
    const done = makeFetch([
      { status: 200, body: { success: true, paired: true, token: 'jwt.access', hubJwksUrl: 'https://hub.example.net/.well-known/jwks.json', serverId: 'srv-77' } },
    ]);
    expect(await apiOver(done.fetch).hubPoll('claim-9', 'https://hub.example.net')).toStrictEqual({
      success: true,
      paired: true,
      token: 'jwt.access',
      hubJwksUrl: 'https://hub.example.net/.well-known/jwks.json',
      serverId: 'srv-77',
    });
  });

  it('hubComplete()/hubUnenroll(): camelCase claim bodies; both ack {success:true}', async () => {
    const complete = makeFetch([{ status: 200, body: { success: true } }]);
    expect(
      await apiOver(complete.fetch).hubComplete('jwt.enroll', 'https://hub.example.net/.well-known/jwks.json', 'srv-77', 'https://hub.example.net'),
    ).toStrictEqual({ success: true });
    expect(JSON.parse(complete.calls[0]!.init!.body as string)).toEqual({
      enrollmentJwt: 'jwt.enroll',
      hubJwksUrl: 'https://hub.example.net/.well-known/jwks.json',
      serverId: 'srv-77',
      hubUrl: 'https://hub.example.net',
    });
    const unenroll = makeFetch([{ status: 200, body: { success: true } }]);
    expect(await apiOver(unenroll.fetch).hubUnenroll()).toStrictEqual({ success: true });
    expect(unenroll.calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/remote/hub/unenroll');
  });

  it('hubHeartbeat(): {success,receivedAt}', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { success: true, receivedAt: '2026-12-01T10:00:00+00:00' } }]);
    expect(await apiOver(fetch).hubHeartbeat()).toStrictEqual({ success: true, receivedAt: '2026-12-01T10:00:00+00:00' });
  });

  it('subdomain: status claimed/unclaimed, claim prose, release ack', async () => {
    const unclaimed = makeFetch([{ status: 200, body: { claimed: false } }]);
    expect(await apiOver(unclaimed.fetch).subdomainStatus()).toStrictEqual({ claimed: false });
    const claimed = makeFetch([
      { status: 200, body: { claimed: true, subdomain: 'castle', fqdn: 'castle.phlix.app', certPath: '/etc/ssl/castle.crt', keyPath: '/etc/ssl/castle.key' } },
    ]);
    expect(await apiOver(claimed.fetch).subdomainStatus()).toStrictEqual({
      claimed: true,
      subdomain: 'castle',
      fqdn: 'castle.phlix.app',
      certPath: '/etc/ssl/castle.crt',
      keyPath: '/etc/ssl/castle.key',
    });
    const take = makeFetch([{ status: 200, body: { success: true, subdomain: 'castle', fqdn: 'castle.phlix.app' } }]);
    expect(await apiOver(take.fetch).subdomainClaim()).toStrictEqual({ success: true, subdomain: 'castle', fqdn: 'castle.phlix.app' });
    const give = makeFetch([{ status: 200, body: { success: true } }]);
    expect(await apiOver(give.fetch).subdomainRelease()).toStrictEqual({ success: true });
  });

  it('relayStatus(): the full 13-key snapshot passes through unmodified', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: RELAY_STATUS_WIRE }]);
    expect(await apiOver(fetch).relayStatus()).toStrictEqual(RELAY_STATUS_WIRE);
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/remote/relay/status');
  });

  it('relayEnable/Disable(): control answers carry disabled+takesEffectOnReload', async () => {
    const on = makeFetch([
      { status: 200, body: { success: true, disabled: false, enrolled: true, takesEffectOnReload: true, message: 'Relay enabled; the tunnel will (re)connect on the next server reload.' } },
    ]);
    expect(await apiOver(on.fetch).relayEnable()).toStrictEqual({
      success: true,
      disabled: false,
      enrolled: true,
      takesEffectOnReload: true,
      message: 'Relay enabled; the tunnel will (re)connect on the next server reload.',
    });
    const off = makeFetch([
      { status: 200, body: { success: true, disabled: true, enrolled: true, takesEffectOnReload: true, message: 'Relay disabled; the tunnel will disconnect on the next server reload.' } },
    ]);
    expect(await apiOver(off.fetch).relayDisable()).toStrictEqual({
      success: true,
      disabled: true,
      enrolled: true,
      takesEffectOnReload: true,
      message: 'Relay disabled; the tunnel will disconnect on the next server reload.',
    });
  });

  it('relayPing(): success snapshot; not-connected 409 arrives as ApiError prose', async () => {
    const ok = makeFetch([
      { status: 200, body: { success: true, connected: true, active: true, latencyMs: 41, lastHeartbeatAt: '2026-12-01T09:59:00+00:00', heartbeatStale: false, latencySource: 'persisted' } },
    ]);
    expect(await apiOver(ok.fetch).relayPing()).toStrictEqual({
      success: true,
      connected: true,
      active: true,
      latencyMs: 41,
      lastHeartbeatAt: '2026-12-01T09:59:00+00:00',
      heartbeatStale: false,
      latencySource: 'persisted',
    });
    const cold = makeFetch([
      { status: 409, body: { success: false, connected: false, active: false, message: 'Relay not connected.', lastConnectError: 'connection refused', lastConnectErrorAt: '2026-12-01T09:00:00+00:00' } },
    ]);
    await expect(apiOver(cold.fetch).relayPing()).rejects.toThrow('Relay not connected.');
  });

  it('port-forward: status/enable/candidates shapes, candidates garbage degrades to {candidates:[]}', async () => {
    const status = makeFetch([{ status: 200, body: { enabled: true, method: 'upnp', externalIp: '203.0.113.9', externalPort: 32400, hostname: 'router.lan' } }]);
    expect(await apiOver(status.fetch).portForwardStatus()).toStrictEqual({
      enabled: true,
      method: 'upnp',
      externalIp: '203.0.113.9',
      externalPort: 32400,
      hostname: 'router.lan',
    });
    const enable = makeFetch([{ status: 200, body: { success: true, queued: true } }]);
    expect(await apiOver(enable.fetch).portForwardEnable()).toStrictEqual({ success: true, queued: true });
    const rows = makeFetch([
      { status: 200, body: { candidates: [{ hostname: 'http://203.0.113.9:32400', externalIp: '203.0.113.9', port: 32400 }] } },
    ]);
    expect(await apiOver(rows.fetch).portForwardCandidates()).toStrictEqual({
      candidates: [{ hostname: 'http://203.0.113.9:32400', externalIp: '203.0.113.9', port: 32400 }],
    });
    const junk = makeFetch([{ status: 200, body: { candidates: 'nope' } }]);
    expect(await apiOver(junk.fetch).portForwardCandidates()).toStrictEqual({ candidates: [] });
  });

  it('the fixture bodies match the controller envelopes by construction', () => {
    // Guards the guards: relayStatus is the 13-key snapshot; paired hubStatus the 8-key row.
    expect(Object.keys(RELAY_STATUS_WIRE).sort()).toStrictEqual([
      'active',
      'activeSessions',
      'connected',
      'disabled',
      'endpoint',
      'enrolled',
      'establishedAt',
      'lastConnectError',
      'lastConnectErrorAt',
      'lastDisconnectTime',
      'reconnectAttempts',
      'stale',
      'updatedAt',
    ]);
    expect(Object.keys(HUB_PAIRED_WIRE).sort()).toStrictEqual([
      'consecutiveFailures',
      'enrolledAt',
      'enrollmentExpiresAt',
      'hubUrl',
      'isEnrolled',
      'lastHeartbeat',
      'paired',
      'serverId',
    ]);
    expect(RELAY_STATUS_WIRE.establishedAt).toBe(RELAY_STATUS_WIRE.updatedAt);
    expect(RELAY_STATUS_WIRE.endpoint).toBeNull();
  });
});
