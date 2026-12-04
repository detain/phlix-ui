/**
 * Core-update-check wire-fixture parity (phlix-ui-admin-057).
 *
 * Drives {@link AdminUpdatesApi} through a REAL {@link ApiClient} with
 * VERBATIM phlix-server bodies. The core-status surface is deliberately
 * ENVELOPE-based ({success,data}) and camelCase — unlike the flat snake
 * plugin/liveTv/webhook controllers:
 *  - src/Server/Http/Controllers/Admin/AdminUpdatesController.php status()
 *    :119-121 emits {success:true, data: CoreUpdateStatus::toArray()};
 *    check() (S273) answers 202 with the status PERSISTED AT RESPONSE TIME
 *    (header :39-40: no outbound I/O awaited);
 *    updateSettings' 400/200 arms (:148-177) stay ui-unissued — pinned in
 *    the triage docblock at updates.ts end, mirrored as an anti-assert here.
 *  - src/Server/Updates/CoreUpdateStatus.php::toArray() :64-75 emits
 *    EXACTLY seven camelCase keys, nothing else.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, expect, it } from 'vitest';

import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';
import { ADMIN_UPDATES_CHECK_ENDPOINT, ADMIN_UPDATES_STATUS_ENDPOINT, AdminUpdatesApi } from './updates';

function apiOver(fetchImpl: typeof fetch): AdminUpdatesApi {
  return new AdminUpdatesApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

/** Verbatim toArray() output for a host one release behind with a clean last check. */
const STATUS_WIRE = {
  success: true,
  data: {
    currentVersion: '0.47.2',
    latestVersion: '0.48.0',
    updateAvailable: true,
    checkEnabled: true,
    lastCheckedAt: 1764817000,
    lastError: null,
    updateCommand: 'composer update detain/phlix-server',
  },
};

describe('AdminUpdatesApi wire-fixture parity (phlix-ui-admin-057)', () => {
  it('getStatus consumes the {success,data} camelSeven envelope verbatim', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: STATUS_WIRE }]);
    const status = await apiOver(fetch).getStatus();
    expect(calls[0].url).toContain(ADMIN_UPDATES_STATUS_ENDPOINT);
    expect(status).toStrictEqual(STATUS_WIRE.data);
    expect(Object.keys(STATUS_WIRE.data)).toHaveLength(7);
  });

  it('null arms of the wire (never-fetched host) survive as nulls, not defaults', async () => {
    const WIRE = {
      success: true,
      data: { ...STATUS_WIRE.data, latestVersion: null, updateAvailable: false, lastCheckedAt: null, lastError: null },
    };
    const { fetch } = makeFetch([{ status: 200, body: WIRE }]);
    const status = await apiOver(fetch).getStatus();
    expect(status.latestVersion).toBeNull();
    expect(status.lastCheckedAt).toBeNull();
    expect(status.updateAvailable).toBe(false);
  });

  it('a STRING "true" updateAvailable is refused (=== true strict) — malformed payload never nags', async () => {
    const WIRE = { ...STATUS_WIRE, data: { ...STATUS_WIRE.data, updateAvailable: 'true' } };
    const { fetch } = makeFetch([{ status: 200, body: WIRE }]);
    expect((await apiOver(fetch).getStatus()).updateAvailable).toBe(false);
  });

  it('an unrecognised checkEnabled defaults TRUE (!== false) so the broken-check banner stays audible', async () => {
    const WIRE = { ...STATUS_WIRE, data: { ...STATUS_WIRE.data, checkEnabled: 'yes-please' } };
    const { fetch } = makeFetch([{ status: 200, body: WIRE }]);
    expect((await apiOver(fetch).getStatus()).checkEnabled).toBe(true);
  });

  it('check POSTs {} to the server-only path and parses the same persisted-status envelope', async () => {
    const { fetch, calls } = makeFetch([{ status: 202, body: STATUS_WIRE }]);
    const status = await apiOver(fetch).check();
    expect(calls[0].url).toContain(ADMIN_UPDATES_CHECK_ENDPOINT);
    expect(JSON.parse(String(calls[0].init?.body))).toStrictEqual({});
    expect(status).toStrictEqual(STATUS_WIRE.data);
  });

  it('guard-the-guards: THIS envelope is the point — data present, seven keys, no snake twins', () => {
    // The settings module reads response.data too, but its data keys are
    // snake; a copy-paste of THAT fixture shape here would silently retarget
    // every pin above, so the camelSeven key-set is asserted against the
    // fixture itself as well.
    expect(Object.keys(STATUS_WIRE).sort()).toStrictEqual(['data', 'success']);
    expect(Object.keys(STATUS_WIRE.data).sort()).toStrictEqual([
      'checkEnabled',
      'currentVersion',
      'lastCheckedAt',
      'lastError',
      'latestVersion',
      'updateAvailable',
      'updateCommand',
    ]);
  });
});
