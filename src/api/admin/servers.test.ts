/**
 * AdminServersApi tests.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, expect, it } from 'vitest';
import { AdminServersApi } from './servers';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

describe('AdminServersApi', () => {
  function makeTestClient(fetchImpl: typeof fetch): AdminServersApi {
    const client = new ApiClient({
      baseUrl: 'https://hub.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    });
    return new AdminServersApi(client);
  }

  describe('listServers', () => {
    it('GETs /api/v1/servers and returns ServerListItem array', async () => {
      const { fetch, calls } = makeFetch([
        {
          status: 200,
          body: {
            success: true,
            data: [
              {
                id: 'srv-1',
                name: 'Server One',
                hostname: 'srv1.example.com',
                online: true,
                lastSeenAt: 1752334800,
              },
              {
                id: 'srv-2',
                name: 'Server Two',
                hostname: 'srv2.example.com',
                online: false,
                lastSeenAt: null,
              },
            ],
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const servers = await api.listServers();

      expect(calls[0]!.url).toBe('https://hub.example.com/api/v1/servers');
      expect(calls[0]!.init!.method).toBe('GET');
      expect(servers).toHaveLength(2);
      expect(servers[0]!.id).toBe('srv-1');
      expect(servers[0]!.name).toBe('Server One');
      expect(servers[0]!.online).toBe(true);
      // ui-admin-004: asBool(false, true) returns FALSE — an explicit false
      // wire value wins over the fallback (typeof-first tree).
      expect(servers[1]!.online).toBe(false);
      // lastSeenAt: null -> asNumber(null, 0) = 0 -> 0 || null = null
      expect(servers[1]!.lastSeenAt).toBeNull();
    });

    it('returns empty array when data is not an array', async () => {
      const { fetch } = makeFetch([{ status: 200, body: { success: true, data: null } }]);
      const api = makeTestClient(fetch);

      const servers = await api.listServers();

      expect(servers).toEqual([]);
    });

    it('normalizes snake_case fields to camelCase', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            success: true,
            data: [
              {
                serverId: 'srv-snake',
                serverName: 'Snake Case Server',
                hostname: 'snake.example.com',
                online: 1, // number instead of boolean
                last_seen_at: 1752334800,
              },
            ],
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const servers = await api.listServers();

      expect(servers[0]!.id).toBe('srv-snake');
      expect(servers[0]!.name).toBe('Snake Case Server');
      // NOTE: asNumber returns 0 on failure, but then || null converts 0 to null
      // So a timestamp of 0 would become null, but 1752334800 stays as-is
      expect(servers[0]!.lastSeenAt).toBe(1752334800);
    });

    it('uses hostnameCandidates[0] for hostname when hostname is empty', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            success: true,
            data: [
              {
                id: 'srv-1',
                name: 'Server One',
                hostname: '', // empty
                hostnameCandidates: ['candidate1.example.com', 'candidate2.example.com'],
                online: true,
              },
            ],
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const servers = await api.listServers();

      expect(servers[0]!.hostname).toBe('candidate1.example.com');
      expect(servers[0]!.url).toBe('candidate1.example.com');
    });

    it('normalizes online from explicit truthy and falsey wire values', async () => {
      // ui-admin-004: asBool in toServerListItem uses fallback=true, but an
      // explicit falsey wire value (false, 0, '0', 'false') yields false
      // BEFORE the fallback is consulted. Only a MISSING value falls back.
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            success: true,
            data: [
              { id: 'srv-1', name: 'S1', online: true },
              { id: 'srv-2', name: 'S2', online: 1 },
              { id: 'srv-3', name: 'S3', online: '1' },
              { id: 'srv-4', name: 'S4', online: 'true' },
              { id: 'srv-5', name: 'S5', online: false },
              { id: 'srv-6', name: 'S6', online: 0 },
              { id: 'srv-7', name: 'S7', online: '0' },
              { id: 'srv-8', name: 'S8', online: 'false' },
              { id: 'srv-9', name: 'S9' }, // missing -> fallback=true
            ],
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const servers = await api.listServers();

      // true, 1, '1', 'true' match the truthy arms directly
      expect(servers[0]!.online).toBe(true);  // online: true
      expect(servers[1]!.online).toBe(true);  // online: 1
      expect(servers[2]!.online).toBe(true);  // online: '1'
      expect(servers[3]!.online).toBe(true);  // online: 'true'
      // explicit falsey values beat fallback=true — the negative arms
      expect(servers[4]!.online).toBe(false); // online: false
      expect(servers[5]!.online).toBe(false); // online: 0
      expect(servers[6]!.online).toBe(false); // online: '0'
      expect(servers[7]!.online).toBe(false); // online: 'false'
      // missing value -> fallback=true
      expect(servers[8]!.online).toBe(true);  // no online key
    });
  });

  describe('getServerInfo', () => {
    it('GETs /api/v1/servers/:id and returns ServerInfo', async () => {
      const { fetch, calls } = makeFetch([
        {
          status: 200,
          body: {
            success: true,
            data: {
              id: 'srv-detail',
              name: 'Detailed Server',
              hostname: 'detail.example.com',
              version: '1.2.3',
              online: true,
              lastSeenAt: 1752334800,
              activeSessionCount: 10,
              uptimeSeconds: 86400,
              libraryCount: 5,
              totalItemCount: 1000,
              totalStorageBytes: 1_000_000_000_000,
            },
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const info = await api.getServerInfo('srv-detail');

      expect(calls[0]!.url).toBe('https://hub.example.com/api/v1/servers/srv-detail');
      expect(calls[0]!.init!.method).toBe('GET');
      expect(info.id).toBe('srv-detail');
      expect(info.name).toBe('Detailed Server');
      expect(info.version).toBe('1.2.3');
      expect(info.activeSessionCount).toBe(10);
      expect(info.uptimeSeconds).toBe(86400);
      expect(info.libraryCount).toBe(5);
      expect(info.totalItemCount).toBe(1000);
      expect(info.totalStorageBytes).toBe(1_000_000_000_000);
    });

    it('URL-encodes the server ID', async () => {
      const { fetch, calls } = makeFetch([
        { status: 200, body: { success: true, data: { id: 'srv/with/slash' } } },
      ]);
      const api = makeTestClient(fetch);

      await api.getServerInfo('srv/with/slash');

      expect(calls[0]!.url).toBe('https://hub.example.com/api/v1/servers/srv%2Fwith%2Fslash');
    });

    it('normalizes snake_case fields to camelCase', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            success: true,
            data: {
              serverId: 'srv-snake',
              serverName: 'Snake Server',
              last_seen_at: 1752334800,
              active_session_count: 7,
              uptime_seconds: 3600,
              library_count: 3,
              total_item_count: 500,
              total_storage_bytes: 500_000_000,
            },
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const info = await api.getServerInfo('srv-snake');

      expect(info.id).toBe('srv-snake');
      expect(info.name).toBe('Snake Server');
      expect(info.lastSeenAt).toBe(1752334800);
      expect(info.activeSessionCount).toBe(7);
      expect(info.uptimeSeconds).toBe(3600);
      expect(info.libraryCount).toBe(3);
      expect(info.totalItemCount).toBe(500);
      expect(info.totalStorageBytes).toBe(500_000_000);
    });

    it('returns default values when data is malformed', async () => {
      const { fetch } = makeFetch([{ status: 200, body: { success: true, data: null } }]);
      const api = makeTestClient(fetch);

      const info = await api.getServerInfo('srv-none');

      expect(info.id).toBe('');
      expect(info.name).toBe('');
      expect(info.hostname).toBe('');
      expect(info.version).toBe('');
      expect(info.online).toBe(true); // fallback
      expect(info.lastSeenAt).toBeNull();
      expect(info.activeSessionCount).toBe(0);
    });
  });
});

/**
 * S-admin-010 (phlix-ui-admin-010 / -043) — per-row validation of the fleet
 * list, and element-checked `hostnameCandidates`.
 *
 * `listServers()` proved the envelope was an array and then mapped
 * `(data as Raw[]).map(toServerListItem)` — every element raw-cast to `Raw`
 * and dereferenced twice inside the mapper (`r['id']`, `r['name']`). A `null`
 * fleet row, which `json_encode` emits for a PHP list with a removed element,
 * therefore threw a `TypeError` out of the one admin module whose own docblock
 * promises a malformed payload "degrades to zeros / empty values rather than
 * throwing" — the fleet page rendered nothing at all.
 *
 * `hostnameCandidates[0] as string | undefined` was the ui-admin-043 half: the
 * container was checked, the ELEMENT never was, so a server whose first
 * candidate is a number or an object published that value as the row's `url`
 * AND as its `hostname` fallback.
 */
describe('AdminServersApi — fleet row boundary validation (S-admin-010)', () => {
  function clientOver(fetchImpl: typeof fetch): AdminServersApi {
    return new AdminServersApi(
      new ApiClient({
        baseUrl: 'https://hub.example.com',
        tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
        fetchImpl,
      }),
    );
  }

  it('a legal null fleet row no longer throws — the list degrades, the rest survive', async () => {
    const { fetch } = makeFetch([
      {
        status: 200,
        body: {
          success: true,
          data: [
            { id: 'srv-1', name: 'One', hostname: 'a.example.com', online: true },
            null,
            'not-a-row',
            { id: 'srv-2', name: 'Two', hostname: 'b.example.com', online: false },
          ],
        },
      },
    ]);
    const api = clientOver(fetch);
    const servers = await api.listServers();
    expect(servers.map((s) => s.id)).toEqual(['srv-1', 'srv-2']);
  });

  it('element-checks hostnameCandidates: a non-string first candidate is not a url', async () => {
    const { fetch } = makeFetch([
      {
        status: 200,
        body: {
          success: true,
          data: [
            // The drift class: candidate [0] is an OBJECT, so the old cast put
            // a `{}` into `url` and into the `hostname` fallback.
            { id: 'srv-o', name: 'Obj', hostnameCandidates: [{ scheme: 'https' }] },
            { id: 'srv-n', name: 'Num', hostnameCandidates: [443, 'https://ok'] },
            { id: 'srv-s', name: 'Str', hostnameCandidates: 'https://nope' },
          ],
        },
      },
    ]);
    const servers = await clientOver(fetch).listServers();
    expect(servers[0]!.url).toBeUndefined();
    expect(servers[0]!.hostname).toBe('');
    // The surviving STRING is still first-of-what-is-valid, not index 0.
    expect(servers[1]!.url).toBe('https://ok');
    expect(servers[2]!.url).toBeUndefined();
    expect(servers[2]!.hostname).toBe('');
  });

  it('keeps a real first candidate as both url and hostname fallback', async () => {
    const { fetch } = makeFetch([
      { status: 200, body: { success: true, data: [{ id: 's', name: 'S', hostnameCandidates: ['https://home'] }] } },
    ]);
    const [server] = await clientOver(fetch).listServers();
    expect(server.url).toBe('https://home');
    expect(server.hostname).toBe('https://home');
  });
});
