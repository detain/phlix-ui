/**
 * Admin services endpoints — Trakt/Last.fm status and disconnect shapes, ported from the deleted React admin.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { ApiClient } from '../client';
/**
 * Response shape from `GET /api/v1/admin/services/trakt/status`.
 *
 * Ported 1:1 from the deleted React `TraktStatus`.
 */
export interface TraktStatus {
    connected: boolean;
    username: string | null;
    /**
     * Whether the operator has supplied Trakt application credentials
     * (client_id + client_secret). When false, the Connect button would
     * dead-end on the "not configured" page, so the UI shows setup guidance
     * instead. Optional for backward-compatibility with older server builds.
     */
    configured?: boolean;
}
/** Response shape from `POST /api/v1/admin/services/trakt/disconnect`. */
export interface TraktDisconnectResult {
    message: string;
}
/** Response shape from `GET /api/v1/admin/services/lastfm/status`. */
export interface LastfmStatus {
    connected: boolean;
    username: string | null;
    api_key_set: boolean;
}
/** Response shape from `POST /api/v1/admin/services/lastfm/disconnect`. */
export interface LastfmDisconnectResult {
    message: string;
}
/**
 * AdminServicesApi (RA.5) — typed wrapper over the admin "Services" endpoints
 * (`/api/v1/admin/services/*`), consolidating the deleted React `TraktApi` +
 * `LastfmApi` into one class. Covers Trakt.tv and Last.fm connect/disconnect +
 * status. OAuth connect is a full-page browser redirect the CALLER performs
 * from the URL these builders mint (not a fetch call — and never a `window`
 * write from this layer, ui-admin-041); disconnect/status are real API calls.
 * Status payloads are normalized so a malformed response degrades gracefully
 * rather than throwing.
 */
export declare class AdminServicesApi {
    private readonly client;
    constructor(client: ApiClient);
    /**
     * `GET /api/v1/admin/services/trakt/status` → `{ connected, username, configured? }`.
     */
    getTraktStatus(): Promise<TraktStatus>;
    /** `POST /api/v1/admin/services/trakt/disconnect` → `{ message }`. */
    disconnectTrakt(): Promise<TraktDisconnectResult>;
    /**
     * The Trakt OAuth authorisation URL, resolved against this client's injected
     * `baseUrl` (ui-admin-041 / S-admin-034). OAuth connect is a full-page
     * browser redirect the API layer never performs itself: this builds the
     * target and the caller performs the hop, so a consumer mounted off the
     * API's origin still lands on the API host. This is NOT a fetch call.
     */
    traktAuthorizeUrl(): string;
    /**
     * `GET /api/v1/admin/services/lastfm/status` → `{ connected, username, api_key_set }`.
     */
    getLastfmStatus(): Promise<LastfmStatus>;
    /** `POST /api/v1/admin/services/lastfm/disconnect` → `{ message }`. */
    disconnectLastfm(): Promise<LastfmDisconnectResult>;
    /**
     * The Last.fm OAuth authorisation URL (`/api/v1/oauth/lastfm`), resolved
     * against this client's injected `baseUrl` (ui-admin-041 / S-admin-034).
     * The server either 302s to Last.fm or, when the API key is unset, 302s back
     * to `/app/admin/services?lastfm=not_configured`. The caller performs the
     * full-page hop from this URL; this is NOT a fetch call.
     */
    lastfmConnectUrl(): string;
}
