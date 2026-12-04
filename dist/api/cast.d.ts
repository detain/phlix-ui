/**
 * User-scoped cast client — the member-facing device families phlix-server
 * exposes under auth-only middleware (S-ui-once-03).
 *
 * Four server families, each with its own device-list endpoint and its own
 * transport verb set (verified against the contracts route manifest, the
 * shipped handlers in `phlix-server/src/Server/Http/Controllers/`, and the
 * admin-side twin `src/api/admin/cast.ts`):
 *
 * - Chromecast — `GET /api/v1/cast/devices`, `POST /api/v1/cast/devices/{id}/
 *   cast|play|pause|seek|stop`. Launch body `{media_url, mime_type, title,
 *   duration}`; the server's `CastStreamTargetGuard` rejects any `media_url`
 *   that is not a same-host, key-verified mint — callers hand it the Player's
 *   resolved signed stream URL verbatim.
 * - AirPlay — `GET /api/v1/airplay/devices`, `POST /api/v1/airplay/devices/{id}/
 *   stream|pause|resume|stop`. Launch body `{audio_url, content_type,
 *   duration}`; there is NO seek route (the receiver owns the clock).
 * - Roku — `GET /api/v1/roku/devices`, `POST /api/v1/roku/devices/{id}/send`.
 *   Launch body `{media_url, mime_type, title, thumbnail}`. The manifest
 *   exposes ONLY send/launch/key for Roku — no stop/play/pause/seek routes —
 *   so a Roku take-over has no "send back" leg on the member surface.
 * - DLNA — `GET /api/v1/dlna/renderers`, `POST /api/v1/dlna/renderers/{id}/
 *   play|pause|seek|stop`. Launch body `{media_item_id, uri, metadata?}`;
 *   seek is `position_ticks` (100 ns ticks — the same unit the player store's
 *   resume map uses), Chromecast seek is `position_ms`.
 *
 * Envelopes are parsed AT THE BOUNDARY (deviceSessions law): a 200 whose
 * envelope lacks its device array is MALFORMED, not empty — that rejects
 * with {@link MalformedCastEnvelopeError} instead of rendering a silent
 * "no devices" lie; rows missing an id/name are dropped. Transport/server
 * errors reject untouched so the menu can map them through `wireErrorLine`
 * (never a raw server message).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/** A Chromecast/Roku device row (server keys verbatim). */
export interface CastDevice {
    device_id: string;
    name: string;
    host?: string;
    port?: number;
    model?: string;
    address?: string;
}
/** An AirPlay device row (server keys verbatim; no `address`). */
export interface AirPlayDevice {
    device_id: string;
    name: string;
    host?: string;
    port?: number;
    model?: string;
}
/**
 * A DLNA renderer, normalized from the server row: `udn` is the device id,
 * `friendly_name` the display name, and `has_active_session` (+
 * `session_state`/`session_position` while active) is computed per row by
 * `RendererListController` — it is what the menu uses to offer "Send back"
 * on a renderer already playing something.
 */
export interface DlnaRenderer {
    id: string;
    name: string;
    has_active_session: boolean;
    session_state?: string;
    session_position?: number;
}
/** The launch-session shape all four families answer with. */
export interface CastSession {
    session_id: string | null;
    device_id: string | null;
    state: string | null;
}
/** 200-without-envelope-array (MALFORMED ≠ EMPTY; see module docblock). */
export declare class MalformedCastEnvelopeError extends Error {
    constructor(endpoint: string);
}
/** GET /api/v1/cast/devices — paired Chromecast receivers. */
export declare function listCastDevices(apiBase: string, signal?: AbortSignal): Promise<CastDevice[]>;
/** GET /api/v1/roku/devices — ECP-discovered Roku players. */
export declare function listRokuDevices(apiBase: string, signal?: AbortSignal): Promise<CastDevice[]>;
/** GET /api/v1/airplay/devices — AirPlay receivers. */
export declare function listAirPlayDevices(apiBase: string, signal?: AbortSignal): Promise<AirPlayDevice[]>;
/** GET /api/v1/dlna/renderers — SSDP-registered renderers + session flags. */
export declare function listDlnaRenderers(apiBase: string, signal?: AbortSignal): Promise<DlnaRenderer[]>;
/**
 * POST …/cast — take the current item over on a Chromecast. `mediaUrl` must
 * be the server-minted signed stream URL (the Player's resolved `streamUrl`);
 * the guard-side refusal is a plain 400 and surfaces untouched as an ApiError.
 * `mimeType` is omitted unless the caller knows better: the server defaults
 * it to the HLS type the transcode ladder answers with.
 */
export declare function takeOverCast(apiBase: string, deviceId: string, payload: {
    mediaUrl: string;
    mimeType?: string;
    title?: string;
    durationSeconds?: number;
}, signal?: AbortSignal): Promise<CastSession>;
/** POST …/play — resume the Chromecast session. */
export declare function playCast(apiBase: string, deviceId: string): Promise<void>;
/** POST …/pause */
export declare function pauseCast(apiBase: string, deviceId: string): Promise<void>;
/** POST …/seek — `{position_ms}` (ms; admin twin rounds seconds the same way). */
export declare function seekCast(apiBase: string, deviceId: string, seconds: number): Promise<void>;
/** POST …/stop — "send back": tear the Chromecast session down. */
export declare function stopCast(apiBase: string, deviceId: string): Promise<void>;
/**
 * POST …/send — launch on a Roku. Same minted-URL law as Chromecast; a
 * non-empty `thumbnail` must ALSO be a server-minted URL (the controller
 * refuses anything else with a REFUSAL_THUMBNAIL 400).
 */
export declare function sendToRoku(apiBase: string, deviceId: string, payload: {
    mediaUrl: string;
    mimeType?: string;
    title?: string;
    thumbnail?: string;
}, signal?: AbortSignal): Promise<CastSession>;
/** POST …/stream — launch on an AirPlay receiver (`audio_url` minted URL). */
export declare function startAirPlay(apiBase: string, deviceId: string, payload: {
    audioUrl: string;
    contentType?: string;
    durationSeconds?: number;
}, signal?: AbortSignal): Promise<CastSession>;
/** POST …/resume — AirPlay "play" (the family names its resume verb `resume`). */
export declare function playAirPlay(apiBase: string, deviceId: string): Promise<void>;
/** POST …/pause */
export declare function pauseAirPlay(apiBase: string, deviceId: string): Promise<void>;
/** POST …/stop — "send back" on an AirPlay receiver. */
export declare function stopAirPlay(apiBase: string, deviceId: string): Promise<void>;
/**
 * POST …/play — launch on a DLNA renderer. The server requires BOTH the
 * media item id and the minted `uri`; `metadata` is an optional DIDL string
 * (omitted here — the menu hands the server the ids and lets it build).
 */
export declare function startDlna(apiBase: string, rendererId: string, payload: {
    mediaItemId: string;
    uri: string;
    metadata?: string;
}, signal?: AbortSignal): Promise<CastSession>;
/** POST …/pause */
export declare function pauseDlna(apiBase: string, rendererId: string): Promise<void>;
/** POST …/seek — `{position_ticks}` in 100 ns ticks (controller law: >0). */
export declare function seekDlna(apiBase: string, rendererId: string, seconds: number): Promise<void>;
/** POST …/stop — "send back" on a DLNA renderer. */
export declare function stopDlna(apiBase: string, rendererId: string): Promise<void>;
