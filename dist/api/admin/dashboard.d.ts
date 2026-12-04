/**
 * Admin dashboard endpoints — now-playing, top users/media, storage summary and activity feed shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { ApiClient } from '../client';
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
export declare const ACTIVITY_LIMIT_CAP = 100;
export declare class AdminDashboardApi {
    private readonly client;
    constructor(client: ApiClient);
    /** `GET /api/v1/admin/dashboard/now-playing` → unwraps `{ success, data }`. */
    getNowPlaying(): Promise<NowPlayingItem[]>;
    /**
     * `GET /api/v1/admin/dashboard/top-users?limit=&days=` → `{ success, data }`.
     * @param limit Max results (server default 10).
     * @param days Lookback window in days (server default 30).
     */
    getTopUsers(limit?: number, days?: number): Promise<TopUser[]>;
    /**
     * `GET /api/v1/admin/dashboard/top-media?limit=&days=` → `{ success, data }`.
     * @param limit Max results (server default 10).
     * @param days Lookback window in days (server default 30).
     */
    getTopMedia(limit?: number, days?: number): Promise<TopMedia[]>;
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
    getStorage(): Promise<StorageSummary[]>;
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
    getActivity(limit?: number): Promise<ActivityEvent[]>;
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
