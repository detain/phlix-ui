/**
 * Admin dashboard endpoints — now-playing, top users/media, storage summary and activity feed shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';
import { asArray } from './internal/boundaries';

/** A currently-playing playback session. */
export interface NowPlayingItem {
  session_id: string;
  user_id: string;
  user_name: string;
  media_item_id: string;
  media_title: string;
  media_type: string;
  progress_percent: number;
  started_at: string;
}

/** A user leaderboard entry. */
export interface TopUser {
  user_id: string;
  user_name: string;
  total_watch_time_seconds: number;
  play_count: number;
  last_seen: string;
}

/** A media ranking entry. */
export interface TopMedia {
  media_item_id: string;
  media_title: string;
  media_type: string;
  play_count: number;
  total_duration_seconds: number;
  last_played_at: string;
}

/** Storage summary per media type. */
export interface StorageSummary {
  media_type: string;
  item_count: number;
  total_bytes: number;
  transcode_cache_bytes: number;
}

/** An event in the activity feed. */
export interface ActivityEvent {
  id: string;
  event_type: string;
  user_id: string;
  user_name: string;
  media_item_id: string;
  media_title: string;
  created_at: string;
  details: string;
}

// ---------------------------------------------------------------------------
// Server→SPA normalisers
//
// The server (`DashboardService`) and these SPA interfaces drifted on field
// names: `username`↔`user_name`, `title`↔`media_title`, `type`↔`media_type`,
// `total_watch_time`↔`total_watch_time_seconds`, `total_duration`↔
// `total_duration_seconds`, `stream_id`↔`session_id`, `occurred_at`↔
// `created_at`, and activity nests `media_title`/`media_item_id` under
// `details`. Normalise to the exact shape the cards render. Each mapper accepts
// BOTH names, so it keeps working if the server is later aligned.
// ---------------------------------------------------------------------------

type Raw = Record<string, unknown>;

function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

function toNowPlaying(r: Raw): NowPlayingItem {
  return {
    session_id: asString(r['session_id'] ?? r['stream_id']),
    user_id: asString(r['user_id']),
    user_name: asString(r['user_name'] ?? r['username']),
    media_item_id: asString(r['media_item_id']),
    media_title: asString(r['media_title']),
    media_type: asString(r['media_type']),
    progress_percent: asNumber(r['progress_percent']),
    started_at: asString(r['started_at']),
  };
}

function toTopUser(r: Raw): TopUser {
  return {
    user_id: asString(r['user_id']),
    user_name: asString(r['user_name'] ?? r['username']),
    total_watch_time_seconds: asNumber(r['total_watch_time_seconds'] ?? r['total_watch_time']),
    play_count: asNumber(r['play_count']),
    last_seen: asString(r['last_seen']),
  };
}

function toTopMedia(r: Raw): TopMedia {
  return {
    media_item_id: asString(r['media_item_id']),
    media_title: asString(r['media_title'] ?? r['title']),
    media_type: asString(r['media_type'] ?? r['type']),
    play_count: asNumber(r['play_count']),
    total_duration_seconds: asNumber(r['total_duration_seconds'] ?? r['total_duration']),
    last_played_at: asString(r['last_played_at']),
  };
}

function toActivityEvent(r: Raw): ActivityEvent {
  const details: Raw =
    typeof r['details'] === 'object' && r['details'] !== null ? (r['details'] as Raw) : {};
  return {
    id: asString(r['id']),
    event_type: asString(r['event_type']),
    user_id: asString(r['user_id']),
    user_name: asString(r['user_name'] ?? r['username']),
    media_item_id: asString(r['media_item_id'] ?? details['media_item_id']),
    media_title: asString(r['media_title'] ?? details['media_title']),
    created_at: asString(r['created_at'] ?? r['occurred_at']),
    // The SPA renders `details` as a short string; the server sends a
    // structured object, so keep the string form when present, else ''.
    details: typeof r['details'] === 'string' ? r['details'] : '',
  };
}

/**
 * AdminDashboardApi (RA.2) — typed wrapper over the admin dashboard endpoints
 * (`/api/v1/admin/dashboard/*`), ported from the deleted React `DashboardApi`.
 * Wraps now-playing sessions, the top-user leaderboard, top-media ranking, the
 * storage breakdown, and the activity feed — all consumed by `DashboardPage`.
 * Defensively unwraps `{ success, data }` and normalises the server's drifted
 * field names so a malformed payload degrades to empty rather than throwing.
 */
/**
 * Server-side ceiling for `GET /api/v1/admin/dashboard/activity?limit=` —
 * phlix-server `DashboardController::activity()` clamps the requested limit to
 * `max(1, min(limit, 100))` before slicing the merged window
 * (phlix-ui-admin-003; cross-checked against phlix-server 2026-11-29). The
 * endpoint has NO offset parameter: every call returns the top `limit` rows,
 * so `limit` is a WINDOW, and asking past 100 silently returns the same top
 * 100 rows. Normalizing here keeps callers from ever issuing a request the
 * server would clamp behind their back.
 */
export const ACTIVITY_LIMIT_CAP = 100;

/** Normalize an activity window request into the server's 1..100 clamp. */
function clampActivityLimit(limit: number): number {
  const int = Number.isFinite(limit) ? Math.trunc(limit) : 1;
  return Math.min(Math.max(1, int), ACTIVITY_LIMIT_CAP);
}

export class AdminDashboardApi {
  constructor(private readonly client: ApiClient) {}

  /** `GET /api/v1/admin/dashboard/now-playing` → unwraps `{ success, data }`. */
  async getNowPlaying(): Promise<NowPlayingItem[]> {
    const { data } = await this.client.get<{ success: boolean; data: unknown }>(
      '/api/v1/admin/dashboard/now-playing',
    );
    return asArray(data).map(toNowPlaying);
  }

  /**
   * `GET /api/v1/admin/dashboard/top-users?limit=&days=` → `{ success, data }`.
   * @param limit Max results (server default 10).
   * @param days Lookback window in days (server default 30).
   */
  async getTopUsers(limit?: number, days?: number): Promise<TopUser[]> {
    const params: Record<string, string> = {};
    if (limit !== undefined) params['limit'] = String(limit);
    if (days !== undefined) params['days'] = String(days);
    const { data } = await this.client.get<{ success: boolean; data: unknown }>(
      '/api/v1/admin/dashboard/top-users',
      Object.keys(params).length ? params : undefined,
    );
    return asArray(data).map(toTopUser);
  }

  /**
   * `GET /api/v1/admin/dashboard/top-media?limit=&days=` → `{ success, data }`.
   * @param limit Max results (server default 10).
   * @param days Lookback window in days (server default 30).
   */
  async getTopMedia(limit?: number, days?: number): Promise<TopMedia[]> {
    const params: Record<string, string> = {};
    if (limit !== undefined) params['limit'] = String(limit);
    if (days !== undefined) params['days'] = String(days);
    const { data } = await this.client.get<{ success: boolean; data: unknown }>(
      '/api/v1/admin/dashboard/top-media',
      Object.keys(params).length ? params : undefined,
    );
    return asArray(data).map(toTopMedia);
  }

  /**
   * `GET /api/v1/admin/dashboard/storage`.
   *
   * The server's `DashboardService::getStorageSummary()` returns an OBJECT —
   * `{ movie_bytes, …, items: StorageSummary[], formatted_transcode_cache }` —
   * NOT a bare list. The per-media-type rows the UI renders live under
   * `data.items`; unwrap that (and default to `[]`) so callers always get the
   * array they expect. Returning `data` verbatim would hand the page an object
   * and crash the storage card with "items.reduce is not a function".
   */
  async getStorage(): Promise<StorageSummary[]> {
    const { data } = await this.client.get<{
      success: boolean;
      data: { items?: StorageSummary[] } | StorageSummary[];
    }>('/api/v1/admin/dashboard/storage');
    if (Array.isArray(data)) {
      return data;
    }
    return Array.isArray(data?.items) ? data.items : [];
  }

  /**
   * `GET /api/v1/admin/dashboard/activity?limit=` → `{ success, data }`.
   *
   * LIMIT-ONLY wire (phlix-ui-admin-003): the server reads `limit` and nothing
   * else — there is NO `offset` parameter (structurally: three limit-only
   * source queries merged and sliced; never pageable past the 100-row clamp),
   * so none is ever sent here. `limit` is normalized into the server's 1..100
   * window so a caller cannot request a page the server would silently clamp.
   * Omitting `limit` defers to the server default (20).
   *
   * @param limit Window size (server default 20, clamped 1..100).
   */
  async getActivity(limit?: number): Promise<ActivityEvent[]> {
    const params = limit !== undefined ? { limit: String(clampActivityLimit(limit)) } : undefined;
    const { data } = await this.client.get<{ success: boolean; data: unknown }>(
      '/api/v1/admin/dashboard/activity',
      params,
    );
    return asArray(data).map(toActivityEvent);
  }
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). This module's namespace carries these REGISTERED
 * routes it does not yet issue — each maps to a live handler, so ALL are
 * PLANNED; none are dead:
 *   GET /api/v1/admin/stats/{playback,top-users,top-media,storage} → AdminRoutes.php:196-199 (src/Server/Http/Controllers/Stats/StatsController.php:29-32) — the deep-analytics time-series family; this module consumes the /api/v1/admin/dashboard/{...} snapshot twins instead.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
