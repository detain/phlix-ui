/**
 * Admin server endpoints — server info and fleet-list shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';
import { asArray, asStringArray, asBool, asNumber, asString, isRecord } from './internal/boundaries';

/** Server info returned by `GET /api/v1/servers/{id}` or the fleet list. */
export interface ServerInfo {
  id: string;
  name: string;
  hostname: string;
  version: string;
  /** Whether the server is reachable and responding. */
  online: boolean;
  /** Unix timestamp (seconds) of the last heartbeat. */
  lastSeenAt: number | null;
  /** Number of currently active playback sessions. */
  activeSessionCount: number;
  /** Server uptime in seconds. */
  uptimeSeconds: number;
  /** Library count. */
  libraryCount: number;
  /** Total item count across all libraries. */
  totalItemCount: number;
  /** Total storage used in bytes. */
  totalStorageBytes: number;
}

/** A server in the fleet list with connection status. */
export interface ServerListItem {
  id: string;
  name: string;
  hostname: string;
  online: boolean;
  lastSeenAt: number | null;
  /** First hostname candidate for the server's public URL. */
  url?: string;
}

type Raw = Record<string, unknown>;

// asString / asNumber / asBool are the canonical copies in
// internal/boundaries.ts (phlix-ui-admin-012 / S-admin-011). The `asBool`
// pinned there is this module's typeof-first tree — the ui-admin-004 cure:
// explicit falsey wire values yield false BEFORE fallback is consulted, so a
// call site passing `fallback = true` (below, for `online`) can never turn an
// offline server into a constant.

function toServerInfo(r: Raw): ServerInfo {
  return {
    id: asString(r['id'] ?? r['serverId']),
    name: asString(r['name'] ?? r['serverName']),
    hostname: asString(r['hostname']),
    version: asString(r['version']),
    online: asBool(r['online'], true),
    lastSeenAt: asNumber(r['lastSeenAt'] ?? r['last_seen_at'], 0) || null,
    activeSessionCount: asNumber(r['activeSessionCount'] ?? r['active_session_count']),
    uptimeSeconds: asNumber(r['uptimeSeconds'] ?? r['uptime_seconds']),
    libraryCount: asNumber(r['libraryCount'] ?? r['library_count']),
    totalItemCount: asNumber(r['totalItemCount'] ?? r['total_item_count']),
    totalStorageBytes: asNumber(r['totalStorageBytes'] ?? r['total_storage_bytes']),
  };
}

function toServerListItem(r: Raw): ServerListItem {
  // Element-checked (ui-admin-043): the old shape proved the CONTAINER was an
  // array and then read `[0] as string | undefined`, so a server whose first
  // candidate is a number or an object published that value as the row's
  // `url` — and `hostname` fell back to it. `asStringArray` keeps only real
  // strings, so `[0]` is a `string | undefined` because it genuinely is one.
  const hostnameCandidates = asStringArray(r['hostnameCandidates']);
  const firstHostname = hostnameCandidates[0];
  return {
    id: asString(r['id'] ?? r['serverId']),
    name: asString(r['name'] ?? r['serverName']),
    hostname: asString(r['hostname']) || firstHostname || '',
    online: asBool(r['online'], true),
    lastSeenAt: asNumber(r['lastSeenAt'] ?? r['last_seen_at'], 0) || null,
    url: firstHostname,
  };
}

/**
 * AdminServersApi — typed wrapper over the admin servers endpoints.
 *
 * `GET /api/v1/servers` → fleet list with online/offline status.
 * `GET /api/v1/servers/{id}` → single server detailed info.
 *
 * Both verbs defensively unwrap the shared `{ success, data }` envelope and
 * normalise field names (camelCase ↔ snake_case), so a malformed or partial
 * payload degrades to zeros / empty values rather than throwing.
 */
export class AdminServersApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * `GET /api/v1/servers` → list of servers in the fleet.
   * Returns the `data` array from `{ success, data: [...] }`.
   */
  async listServers(): Promise<ServerListItem[]> {
    const { data } = await this.client.get<{ success?: boolean; data?: unknown }>(
      '/api/v1/servers',
    );
    // ui-admin-010: this used to be `(data as Raw[]).map(toServerListItem)`,
    // which proved the container and then handed each ELEMENT to a normaliser
    // that dereferences `r['id']` — so a legal `null` row in the fleet array
    // threw a TypeError out of the one module whose docblock promises it
    // "degrades to zeros / empty values rather than throwing". `asArray` now
    // drops non-record elements at the shared boundary, so the promise is the
    // behaviour and the fleet list shortens instead of failing to render.
    return asArray(data).map(toServerListItem);
  }

  /**
   * `GET /api/v1/servers/{id}` → detailed server info.
   * Returns the `data` object from `{ success, data: {...} }`.
   */
  async getServerInfo(id: string): Promise<ServerInfo> {
    const { data } = await this.client.get<{ success?: boolean; data?: Raw }>(
      `/api/v1/servers/${encodeURIComponent(id)}`,
    );
    return toServerInfo(isRecord(data) ? data : {});
  }
}