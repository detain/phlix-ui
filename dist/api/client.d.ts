/**
 * ApiClient — the REST transport: auth headers, token-store custody, error-envelope parsing and refresh.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type TokenStore } from './tokenStore';
import type { MediaItem, PosterCandidatesResponse } from '../types/media-item';
import type { MusicArtist, MusicAlbum, MusicTrack } from '../types/music';
/** Re-exported so `import { ApiError } from '.../api/client'` deep imports keep working. */
export { ApiError } from './errors';
/** Re-exported so `import type { TokenStore } from '.../api/client'` deep imports keep working. */
export type { TokenStore } from './tokenStore';
/** Re-exported for the same deep-import law (CP-014): cookie custody surface. */
export { CookieTokenStore, resolveTokenStoreMode } from './tokenStore';
export type { TokenStoreMode } from './tokenStore';
/**
 * Register the token store every session custody flows through — the seam that
 * lets a host application (e.g. the Windows client's DPAPI vault adapter) own
 * credential storage instead of `localStorage`. Pass `null` to reset to the
 * built-in default. Registration happens at boot, BEFORE any store/component
 * constructs a client, and clients resolve the store dynamically per request,
 * so even the module-singleton {@link api} (constructed at import time) tracks it.
 */
export declare function setDefaultTokenStore(store: TokenStore | null): void;
/**
 * The token store in effect when a client was constructed WITHOUT an explicit
 * `tokenStore`: the boot-registered store if one is configured, else the
 * default — persist + read the session token from `localStorage` in the
 * browser, and a no-op when there is no `window` (SSR / unit construction).
 *
 * Historically the default was a pure no-op, so any `ApiClient` created WITHOUT
 * an explicit `tokenStore` (the exported {@link api} singleton, the media store,
 * the hub's My-Servers / Federation pages, …) silently sent NO `Authorization`
 * header — which read as "unauthorized" against an authed endpoint and left the
 * media listing readable without a token. Defaulting to the real store makes
 * every client send the logged-in user's Bearer token unless one is overridden.
 */
export declare function defaultTokenStore(): TokenStore;
/**
 * The ONE credentials decision for every leg the package issues (CP-014,
 * COOKIE-DESIGN §4.2/§4.3 — "withCredentials:true on same-origin /app builds").
 * Cookie custody on a provably same-origin target sends the HttpOnly session
 * cookie (`'include'`); everything else keeps the pre-existing `'same-origin'`
 * literal byte-identical. The same-origin gate is the SSRF law: a
 * cookie-custody client mis-pointed at a foreign base must never attach the
 * session cookie cross-origin — `'same-origin'` there means "no cookie
 * leaves", and the server answers its normal 401.
 *
 * Exported since CP-016 (fold-in (a), from the CP-014 review BANK): the
 * `claimServer` hub-protocol leg was the last fetch in the package
 * hardcoding the literal outside this seam. Routed here, "the ONE decision"
 * is true package-wide again.
 */
export declare function credentialsPolicy(store: TokenStore, url: string): RequestCredentials;
export interface AuthUser {
    id: string;
    email?: string;
    username?: string;
    name?: string;
    is_admin?: boolean;
    avatar_url?: string | null;
    [key: string]: unknown;
}
export interface ApiClientOptions {
    baseUrl?: string;
    tokenStore?: TokenStore;
    fetchImpl?: typeof fetch;
    /** Per-request timeout in ms before aborting with a `TimeoutError` (default 15000). */
    timeoutMs?: number;
    /** Extra headers merged into every request from THIS instance (e.g. native-device
     *  identity headers). `Content-Type`/`Authorization` always win; a falsy/empty
     *  value is omitted rather than sent as an empty header. */
    headers?: Record<string, string>;
    /**
     * Path (relative or absolute) the {@link ApiClient.logout} redirect target is
     * prepended with. Defaults to `'/login'`. On the hub where the SPA lives under
     * `/app` this would be set to `'/app/login'` so a logout redirect does not 404.
     */
    loginPath?: string;
}
/**
 * Set the headers merged into EVERY `ApiClient` request (e.g. native-device
 * identity). Replaces any previously-set defaults. Falsy/empty values are
 * dropped. Call once early at app boot, before any client is constructed.
 */
export declare function setDefaultApiHeaders(headers: Record<string, string>): void;
/** The current default headers (a copy; mainly for tests/debug). */
export declare function getDefaultApiHeaders(): Record<string, string>;
export declare function normalizeBool(value: unknown): boolean;
/**
 * The page size this client asks for on every music listing, and the largest the
 * server will honour: `PageLimit::MAX` on `phlix-server`
 * (`MusicController::listArtists/listAlbums/listTracks` clamp `?limit=` to it).
 *
 * ⚠ Raising this is NOT how you reach the rest of the library — page instead. The
 * server embeds each album's tracks in its list row and mints ONE HMAC-signed
 * `stream_url` per embedded track on the event loop, so a whole-library album page
 * would carry 29,245 embedded tracks (S99 HIGH-1 at full scale). `offset` is the
 * cheap axis: an artist-filtered album page measured 0.95 ms on production against
 * 134 ms unfiltered.
 */
export declare const MUSIC_PAGE_SIZE = 100;
/** `?limit=`/`?offset=` accepted by every music listing endpoint. */
export interface MusicPageParams {
    limit?: number;
    offset?: number;
}
/**
 * One page of `GET /api/v1/music/artists`. `total` is the server's
 * `SELECT COUNT(*)` over `music_artists` — the TRUE library size, independent of
 * how many rows this page carries — so a UI can both size a pager and show the
 * real count. `limit`/`offset` are the values the server actually APPLIED (it
 * clamps), not the ones requested.
 *
 * Named `…Result`, not `…Page`, for two reasons: it matches the existing
 * {@link FavoritesResult} (the same shape from the same client), and `…Page` would
 * collide with the `MusicArtistsPage` / `MusicTracksPage` *components* the package
 * index already exports — those are public API, so the new types yield the name.
 */
export interface MusicArtistsResult {
    artists: MusicArtist[];
    total: number;
    limit: number;
    offset: number;
}
/**
 * One page of `GET /api/v1/music/albums`. `artist` echoes the server-applied
 * `?artist=` filter (`null` when unfiltered), which is how a client can tell a
 * filtering server from one that silently ignored the parameter; `total` honours
 * the filter.
 */
export interface MusicAlbumsResult {
    albums: MusicAlbum[];
    total: number;
    limit: number;
    offset: number;
    artist: string | null;
}
/** One page of `GET /api/v1/music/tracks`. `total` is the whole-library count. */
export interface MusicTracksResult {
    tracks: MusicTrack[];
    total: number;
    limit: number;
    offset: number;
}
/** TMDB match type — series/season/episode resolve as `tv`, everything else `movie`. */
export type MatchType = 'tv' | 'movie';
/**
 * One TMDB search candidate as shaped by the server's interactive match API
 * (S5: `GET /api/v1/media/{id}/match/search`). The server caps the list at 20
 * and drops entries with no usable `tmdb_id`. `year` is parsed from the TMDB
 * release/first-air date (null when absent); the image URLs are absolute (w500)
 * or null. Exported from the package index so consumers can type the candidate.
 */
export interface MatchCandidate {
    tmdb_id: number | string;
    type: MatchType;
    title: string;
    year: number | null;
    overview: string | null;
    poster_url: string | null;
    backdrop_url: string | null;
    vote_average?: number;
    [key: string]: unknown;
}
/** Context block attached to each match candidate when the server has metadata. */
export interface MatchContext {
    original_filename?: string | null;
    path?: string | null;
    parsed_title?: string | null;
    year?: number | null;
    tags?: Record<string, unknown>;
}
/** Envelope returned by {@link ApiClient.matchSearch}. */
export interface MatchSearchResult {
    results: MatchCandidate[];
    /** The effective query the server searched (the resolved/echoed term). */
    query: string;
    /** The effective TMDB type the server searched. */
    type: MatchType;
    context?: MatchContext;
}
/** Optional manual overrides for {@link ApiClient.matchSearch}. */
export interface MatchSearchParams {
    /** Search term; the server derives it from the item's title when omitted. */
    query?: string;
    /** Release/first-air year filter; derived from the item when omitted. */
    year?: number | string;
    /** Force `tv`/`movie`; the server derives it from the item type when omitted. */
    type?: MatchType;
}
/** Body for {@link ApiClient.matchApply}. */
export interface MatchApplyInput {
    tmdb_id: number | string;
    type?: MatchType;
}
/** Envelope returned by {@link ApiClient.matchApply} — the re-shaped item + a summary. */
export interface MatchApplyResult<TItem = unknown> {
    /** The freshly re-shaped media item (so the UI can refresh the card/detail). */
    item: TItem;
    applied: {
        item_id: string;
        mode: MatchType;
        tmdb_id: number | string;
        matched: boolean;
        children_enriched: number;
        [key: string]: unknown;
    };
}
/**
 * Envelope returned by {@link ApiClient.listFavorites}
 * (`GET /api/v1/users/me/favorites`). Mirrors the server's paginated list shape:
 * fully shaped media items (each carrying its add-only `user_data` block), plus
 * the effective `limit`/`offset` the server applied. `total` is NOT sent by this
 * endpoint (unlike the browse list) so it is intentionally absent here.
 */
export interface FavoritesResult {
    items: MediaItem[];
    limit: number;
    offset: number;
}
/**
 * One playlist as the server's `Collection::toArray()` ships it
 * (R13-01 member playlist surface). Boundary-parsed: unknown/malformed rows
 * are dropped rather than thrown (a fossil row without `id`/`name` cannot be
 * rendered or acted on anyway).
 */
export interface PlaylistSummary {
    id: string;
    name: string;
    /** Owning library; `null` only on rows older than the column's NOT-NULL-ness
     *  was relaxed — treated as "cannot seed a create", never as a filter. */
    library_id: string | null;
    smart_playlist_id: string | null;
    created_at: string | null;
    updated_at: string | null;
    /** Option A ownership (server migration 112): owning user id, or `null`
     *  for pre-migration rows — which stay visible to every member. */
    created_by: string | null;
}
/**
 * A playlist membership row straight off `GET /api/v1/collections/{id}`:
 * RAW hydrated DB columns (id/name/type are what the server's
 * `ItemRepository::findByIds` guarantees), NOT response-shaped `MediaItem`s —
 * see the {@link ApiClient.getPlaylist} truth note.
 */
export interface PlaylistMediaRow {
    id: string;
    name: string;
    type: string;
}
/** `{ collection, items, total }` envelope of one playlist's detail. */
export interface PlaylistDetail {
    collection: PlaylistSummary;
    items: PlaylistMediaRow[];
    total: number;
}
/** The server error `code` returned (422) when no TMDB API key is configured. */
export declare const TMDB_UNCONFIGURED_CODE = "metadata.tmdb_unconfigured";
/**
 * True when a thrown error is the server's `422 metadata.tmdb_unconfigured`
 * response (no TMDB key) — lets the UI show a "configure TMDB" message instead
 * of a generic failure. Reads the parsed `code` off the {@link ApiError} body.
 */
export declare function isTmdbUnconfigured(e: unknown): boolean;
/**
 * One subtitle search candidate from
 * `GET /api/v1/media/{id}/subtitles/search` — mirrors the server contract's
 * ranking signals verbatim (camelCase on the wire). `fps` is null when the
 * provider reports no frame-rate.
 */
export interface SubtitleCandidate {
    provider: string;
    language: string;
    /** Provider-scoped id passed back to the download endpoint. */
    downloadId: string;
    releaseName: string;
    format: string;
    /** How the provider matched (e.g. `hash`, `imdb`, `name`). */
    matchedBy: string;
    /** Provider rating (higher is better); 0 when unknown. */
    rating: number;
    /** Provider download count (popularity); 0 when unknown. */
    downloadCount: number;
    hearingImpaired: boolean;
    /** Frame rate the sub is timed for, or null when unreported. */
    fps: number | null;
}
/** Request body for `POST /api/v1/media/{id}/subtitles/download`. */
export interface SubtitleDownloadPayload {
    provider: string;
    downloadId: string;
    language: string;
    format?: string;
    releaseName?: string;
    hearingImpaired?: boolean;
}
/**
 * The downloaded-track envelope from
 * `POST /api/v1/media/{id}/subtitles/download`. The `track` surfaces through the
 * existing player `subtitle_tracks[]` contract (signed WebVTT url), so callers
 * can feed it straight into `parseSubtitleTracks`.
 */
export interface SubtitleDownloadResult {
    track: Record<string, unknown>;
}
/**
 * One trailer row from `GET /api/v1/media/{id}/trailers` — the exact wire shape
 * of the server's `Phlix\Media\Extras\Trailer::toArray()` (S-ui-once-17,
 * 2026-11-30 blob read of server `src/Media/Extras/Trailer.php` +
 * `src/Server/Http/Controllers/ExtrasController.php::getTrailers`):
 * snake_case on the wire. `source` is `'local' | 'tmdb'`; a local row carries
 * a `file://` url (never browser-playable — `safeHref` refuses it at the sink),
 * a tmdb row carries the provider URL (typically https). `duration`/`quality`
 * are 0 when unknown; `file_path` is '' for tmdb sources.
 */
export interface TrailerEntry {
    id: string;
    media_item_id: string;
    title: string;
    source: 'local' | 'tmdb';
    url: string;
    duration: number;
    quality: number;
    is_local: boolean;
    file_path: string;
}
/** Envelope of `GET /api/v1/media/{id}/trailers` (`{ trailers, count }`). */
export interface TrailersResponse {
    trailers: TrailerEntry[];
    count: number;
}
/**
 * Outcome of the cookie-boot probe (CP-014, COOKIE-DESIGN §4.3: "Bootstrap
 * detection: GET /api/v1/auth/me (credentials:'include') 200 ⇒ cookie
 * session; 401 ⇒ no session"). Three-valued on purpose, mirroring the
 * auth-store `fetchUser` law (M4): `'unreachable'` is NOT a verdict — a
 * timeout/network failure never proves the session absent, so the memo is
 * dropped and a later boot attempt retries.
 */
export type CookieSessionVerdict = 'session' | 'none' | 'unreachable';
/**
 * Drop the cookie-boot probe memo. Login/logout transitions flip the answer
 * server-side (the cookie is minted/revoked), so a boot after either must ask
 * again — and the conclusive-`'none'` evidence keyed to the memo (phlix-ui-
 * shell-040) is dropped with it. Production call sites are the two transition
 * seams (S-ui-once-35, phlix-ui-once-004): the auth store's `setTokens()`
 * adoption path and {@link ApiClient.logout}; tests also call it to restore
 * pristine module state.
 */
export declare function resetCookieSessionProbe(): void;
/**
 * phlix-ui-shell-036 (S-ui-shell-39): the umbrella reset seam for EVERY
 * module-level mutable state this file holds — the boot-registered token store
 * ({@link configuredTokenStore}), the memoised built-in fallback
 * ({@link fallbackTokenStore}), the device/default header bag
 * ({@link defaultHeaders}), and the cookie-boot probe memo
 * ({@link resetCookieSessionProbe}). Library-global state previously survived
 * an app unmount: two sequential `createPhlixApp` scopes in one page (or a
 * test file that boots one app after another) shared a token-store binding and
 * leaked host→host default headers; a stale probe memo even silenced the
 * second scope's custody boot. Production code NEVER calls this — no app
 * lifecycle path uses it; the four seams it covers are each legitimately set by
 * their own boot setters, and host apps get isolation by booting a scope,
 * unmounting it, and calling this between scopes (the documented multi-app
 * contract). Tests deep-import it per-module (the public package surface in
 * `index.ts` is outside this seam). The refresh single-flight map
 * ({@link sharedRefreshInFlight}) is deliberately NOT reset here: it is a
 * WeakMap keyed by store identity, so its entries die together with the store
 * this seam drops — an explicit clear would be theatre over already-collectable
 * state.
 */
export declare function __resetForTesting(): void;
export declare class ApiClient {
    private baseUrl;
    /**
     * Store passed explicitly at construction (tests, `useAuthStore`'s shared
     * writer/reader instance). `null` means "no explicit store": {@link tokens}
     * then resolves the boot-registered default DYNAMICALLY per request — mirroring
     * how the default headers registry is merged at request time — so clients
     * constructed before boot (the module-singleton {@link api}) still custody
     * through a store registered later, while an explicit store stays pinned.
     */
    private readonly explicitTokenStore;
    private readonly doFetch;
    private readonly timeoutMs;
    private readonly instanceHeaders;
    private readonly loginPath;
    constructor(options?: ApiClientOptions);
    /**
     * The store this client custody-flows through: the explicit construction
     * store when one was given, else the boot-registered default resolved NOW
     * (per request), not at construction — see {@link explicitTokenStore}.
     */
    private get tokens();
    /**
     * Re-point this client at a different API base after construction. Lets a
     * long-lived client (e.g. the one held by `useAuthStore`) follow a runtime
     * connection change — the native Connect screen sets the base AFTER the store
     * has already created its client, and consumers hold that same instance, so
     * mutating it in place keeps every reference valid rather than swapping it.
     */
    setBaseUrl(baseUrl: string): void;
    /**
     * The URL `endpoint` actually resolves to on this client — the ONE base-
     * resolution law. {@link ApiClient.request} builds every fetch target here,
     * and a leg that is NOT a fetch (a full-page OAuth hop an admin service
     * hands to its caller) resolves here too, so no consumer can mint a URL
     * that ignores the injected base (phlix-ui__admin::S-admin-034).
     *
     * Guard against a double-prepend: several media helpers (`buildMediaUrl`)
     * bake the base INTO the endpoint and are then fetched through a client
     * whose `baseUrl` is that same base. When `baseUrl` is '' (same-origin
     * media server) the extra prefix is empty and harmless, but on the hub
     * `baseUrl` is the relay-proxy path (`/api/v1/servers/{id}/proxy`), so
     * prepending it again produced
     * `…/proxy/api/v1/servers/{id}/proxy/api/v1/media` → 404. If the endpoint
     * already starts with the (non-empty) base, treat it as resolved.
     */
    resolveUrl(endpoint: string): string;
    request<T = unknown>(method: string, endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T>;
    /**
     * The boot-probe target for this client's base — the exact URL {@link
     * probeCookieSession} asks, shared by the phlix-ui-shell-040 evidence
     * bookkeeping (record, erase, and the ladder guard all key to it).
     */
    private probeTarget;
    /**
     * Does any session ARTIFACT exist for the 401 ladder to spend (phlix-ui-
     * shell-040)? Bearer custody: a stored token of either kind — the refresh
     * may still die, but the attempt is legitimate (the no-refresh-token arm
     * inside the bearer leg stays the one place that expires such a store,
     * pinned by the M-UI-26 direct-`refreshToken()` suite). Cookie custody:
     * legitimate UNLESS a boot probe recorded a conclusive `'none'` for this
     * client's probe target — the visitor-never-had-session case, whose 401
     * must surface as a plain ApiError: no doomed `'{}'` refresh POST, and no
     * `phlix:auth-expired` dispatch (hosts toast/log on that event, and an
     * anonymous browsing 401 has no session to have expired). An unprobed or
     * in-flight verdict is NOT absence evidence — R1 law keeps a pre-probe
     * cookie boot refreshing.
     */
    private hasSessionArtifact;
    /**
     * THE shared response guard — every verb on this class reads a response
     * through exactly this method: {@link request}, {@link postFormData} and
     * {@link deleteAvatar} all route here (phlix-ui-shell-011; the belt the
     * hand-rolled avatar legs used to carry in their own error-only reader is
     * now part of this single path). Contract:
     *
     * - A JSON-advertised body that does not parse surfaces as an {@link
     * ApiError} CARRYING THE HTTP STATUS — never the raw `SyntaxError` that
     * `response.json()` rejects with. This holds on the success leg (a proxy
     * can serve an error page under a 200) exactly as on the failure leg.
     * - Any other body is read as text; non-ok answers go through
     * {@link extractError} into the shared {@link ApiError}.
     * - The read happens UNDER THE LEG'S DEADLINE (ui-shell-009): a server that
     * answers headers and then stalls the stream surfaces as the same {@link
     * TimeoutError} a stalled header earns, and a caller cancellation mid-body
     * still surfaces as the raw `AbortError` the store's supersede logic reads.
     * Settling the leg (clearing its timer, retiring it as the abort relay) is
     * this guard's finally — every caller hands the leg here and nowhere else
     * consumes a body.
     */
    private handleResponse;
    private extractError;
    /**
     * The persisted token pair is provably dead — clear it (nothing downstream
     * should re-send dead credentials) and let the app layer sync. Fires once
     * per determinative failure, inside the single-flighted refresh body.
     */
    private expireSession;
    /**
     * Expire the session unless the store's refresh token has MOVED past the
     * one this attempt consumed (M5 companion — secaudit): a sibling client
     * sharing the store already rotated the pair successfully, so this
     * attempt only LOOKED dead (its POST carried the consumed token). Wiping
     * the fresh pair would be the very spurious logout the single-flight
     * exists to prevent; the survivor's pair stands. A cleared store (null)
     * or the still-consumed token means the pair is really dead — expire.
     */
    private expireSessionUnlessRotated;
    /**
     * Refresh the access token, single-flighted per CREDENTIAL STORE — not per
     * instance (M5). Concurrent callers across every `ApiClient` sharing this
     * store's tokens await ONE in-flight refresh; the memo is dropped in
     * `.finally()` so a later expiry starts a fresh one. Returns `true` on
     * success / `false` on any failure (no refresh token, non-2xx, network
     * error, missing access_token). The single-flight is the TAB lock §4.3(2)
     * demands: the memo is module-scoped, so cookie and bearer custodies alike
     * never run a second refresh in the same document while one is in flight.
     *
     * M-UI-26 (seceng: failed refresh kept the tokens): a DETERMINED failure —
     * no refresh token to try, a determinative non-2xx answer, or (bearer)
     * carries no access_token — means the persisted pair can never authenticate
     * again, so
     * the session expires ({@link expireSessionUnlessRotated} — clear +
     * `phlix:auth-expired` event, which the auth store mirrors into reactive
     * state) UNLESS a sibling caller already rotated the pair out from under
     * this attempt. Neither a NETWORK error nor a 429/5xx refresh answer is
     * determinative (phlix-ui-shell-035): the pair may still be valid
     * server-side, so tokens survive and the next attempt retries.
     */
    refreshToken(): Promise<boolean>;
    /**
     * One refresh round-trip against a pinned store snapshot. Custody is
     * resolved at the single parse point ({@link resolveTokenStoreMode}) and
     * each custody owns its leg: the bearer leg is the pre-CP-016 method
     * moved VERBATIM (pinned byte-identical by the unmodified
     * `client.test.ts` suites), the cookie leg is the CP-016 cure
     * (COOKIE-DESIGN §4.3(2)).
     *
     * M7 (fedev review): BOTH legs carry the same timeout discipline as
     * `request()` (`this.timeoutMs`, own AbortController) — a hung server must
     * not park the single-flighted promise, and every waiter behind it,
     * forever. A fired timeout lands in the leg's catch below: unknown, not
     * rejected, tokens survive.
     */
    private performRefresh;
    /**
     * Cookie-custody refresh leg (CP-016, COOKIE-DESIGN §4.3(2), §5 CD-2a).
     *
     * POSTs an EMPTY JSON object: the HttpOnly refresh cookie IS the
     * credential ("No secret ever crosses JS"), so unlike the bearer leg
     * there is nothing to read from the store, nothing to present in the
     * body, and nothing to parse from the answer. A 2xx response IS the whole
     * verdict (§5 CD-2a: the ui stops reading body tokens day one in cookie
     * mode); the rotation is a `Set-Cookie` header the browser applies with
     * page JS never involved.
     *
     * Feature-detect posture (the server's dual-emit is CP-003, landed and
     * still unreleased at this commit's authoring): a server that predates
     * the cookie path rejects the bodyless POST (400 `refresh_token is
     * required`, or 401). That IS determinative — expire the session (the
     * store clear is a no-op under this custody; the `phlix:auth-expired`
     * event is the substance) and surface the caller's original 401 exactly
     * once: no retry, no storm, no hard dependency. A 429/5xx answer is NOT
     * determinative (phlix-ui-shell-035 — throttling or a hub outage says
     * nothing about the pair: the session survives and the next 401 retries
     * the ladder), and a network-level failure stays unknown, not rejected —
     * the M-UI-26 asymmetry, shared verbatim with the bearer leg.
     */
    private performCookieRefresh;
    /**
     * The bearer leg — body moved verbatim from the pre-CP-016
     * `performRefresh`; behavior is byte-identical on the wire.
     *
     * M-UI-26 (seceng: failed refresh kept the tokens): a DETERMINED failure —
     * no refresh token to try, a determinative (non-transient) non-2xx answer,
     * or a payload that carries no access_token — means the persisted pair can
     * never authenticate again, so the session expires ({@link
     * expireSessionUnlessRotated} — clear + `phlix:auth-expired` event, which
     * the auth store mirrors into reactive state) UNLESS a sibling caller
     * already rotated the pair out from under this attempt. Neither a NETWORK
     * error nor a 429/5xx answer is determinative (phlix-ui-shell-035: the
     * hub sneezing says nothing about the pair): tokens survive, the caller
     * keeps their original 401, and the next 401 retries the ladder.
     */
    private performBearerRefresh;
    get<T = unknown>(endpoint: string, params?: Record<string, string>, signal?: AbortSignal): Promise<T>;
    post<T = unknown>(endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T>;
    put<T = unknown>(endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T>;
    patch<T = unknown>(endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T>;
    delete<T = unknown>(endpoint: string, signal?: AbortSignal): Promise<T>;
    /**
     * Interactive per-item metadata match — search TMDB candidates for one item
     * (S5: `GET /api/v1/media/{id}/match/search`). All params are optional; the
     * server derives the query/year/type from the item itself when omitted. The
     * envelope (`{ results, query, type }`) is returned verbatim, with `results`
     * defended to an array so a malformed payload degrades to empty rather than
     * throwing on `.map`. A `422 metadata.tmdb_unconfigured` surfaces as an
     * `ApiError` the caller can detect with {@link isTmdbUnconfigured}.
     */
    matchSearch(id: string, params?: MatchSearchParams, signal?: AbortSignal): Promise<MatchSearchResult>;
    /**
     * Apply a chosen TMDB match to one item (S5:
     * `POST /api/v1/media/{id}/match/apply`). `type` defaults to the
     * item-derived mode server-side. Returns the re-shaped `{ item, applied }`
     * so the caller can refresh the card/detail in place. Non-2xx (400 bad
     * input, 404, 422 unconfigured/no-match, 502 TMDB unreachable) throw the
     * shared `ApiError`.
     */
    matchApply<TItem = unknown>(id: string, input: MatchApplyInput): Promise<MatchApplyResult<TItem>>;
    /**
     * Mark a media item as a favorite for the authenticated user
     * (`POST /api/v1/media/{id}/favorite`). The backend persists the favorite
     * flag and returns a flat `{ message }`, which we surface verbatim. Non-2xx
     * (401 unauth, 404 unknown id) throw the shared {@link ApiError}.
     */
    addFavorite(id: string): Promise<{
        message: string;
    }>;
    /**
     * Remove a media item from the authenticated user's favorites
     * (`DELETE /api/v1/media/{id}/favorite`). Returns the server's flat
     * `{ message }`. Non-2xx (401, 404) throw the shared {@link ApiError}.
     */
    removeFavorite(id: string): Promise<{
        message: string;
    }>;
    /**
     * Mark a media item as watched for the authenticated user
     * (`POST /api/v1/media/{id}/watched`). The server returns a flat
     * `{ message }`. Non-2xx throw the shared {@link ApiError}.
     */
    markWatched(id: string): Promise<{
        message: string;
    }>;
    /**
     * Mark a media item as unwatched (clear watched state) for the authenticated
     * user (`POST /api/v1/media/{id}/unwatched`). The server returns a flat
     * `{ message }`. Non-2xx throw the shared {@link ApiError}.
     */
    markUnwatched(id: string): Promise<{
        message: string;
    }>;
    /**
     * Delete a media item (`DELETE /api/v1/media/{id}`). Admin-only (server
     * enforces). Returns the deleted item id on success. Non-2xx throw the
     * shared {@link ApiError}.
     */
    deleteMediaItem(id: string): Promise<{
        id: string;
    }>;
    /**
     * Set (or clear) the authenticated user's personal 1-10 rating for a media
     * item (`PUT /api/v1/media/{id}/rating`, body `{ rating }`). Pass `null` to
     * clear the rating. The server returns a flat `{ message }`. A non-integer /
     * out-of-range rating is a 400 → shared {@link ApiError}; 401/404 likewise.
     */
    setRating(id: string, rating: number | null): Promise<{
        message: string;
    }>;
    /**
     * Set the authenticated user's thumbs rating for a media item
     * (`PUT /api/v1/media/{id}/like`, body `{ level }`). `level` is the −2..2
     * thumbs axis (−2 strongly dislike … 0 not set … 2 love), a SEPARATE axis
     * from `rating`/`favorite`. The server returns a flat `{ message }`. A
     * non-integer / out-of-range level is a 400 → shared {@link ApiError};
     * 401/404 likewise.
     */
    setLikeLevel(id: string, level: number): Promise<{
        message: string;
    }>;
    /**
     * List the authenticated user's favorited media items, most-recently
     * favorited first (`GET /api/v1/users/me/favorites`). Each returned item is a
     * fully shaped {@link MediaItem} carrying its add-only `user_data` block.
     * `limit` (default server-side 50, clamped 1-100) and `offset` (default 0)
     * mirror the browse list endpoint. The `{ items, limit, offset }` envelope is
     * returned verbatim, with `items` defended to an array so a malformed payload
     * degrades to empty rather than throwing downstream.
     */
    listFavorites(params?: {
        limit?: number;
        offset?: number;
    }, signal?: AbortSignal): Promise<FavoritesResult>;
    /**
     * List available poster candidates for one media item
     * (`GET /api/v1/media/{id}/posters`). Returns `{ candidates, current_poster_url }`
     * with `candidates` defended to an array so a malformed payload degrades
     * gracefully. A `422 metadata.tmdb_unconfigured` surfaces as an `ApiError`
     * the caller can detect with {@link isTmdbUnconfigured}.
     */
    listPosters(id: string, signal?: AbortSignal): Promise<PosterCandidatesResponse>;
    /**
     * Set (or clear) the poster for one media item
     * (`PUT /api/v1/media/{id}/poster`, body `{ poster_url }`). Pass an empty
     * string to clear the poster. Returns the updated {@link MediaItem}. A
     * `422 metadata.tmdb_unconfigured` surfaces as an `ApiError` the caller
     * can detect with {@link isTmdbUnconfigured}.
     */
    setPoster(id: string, posterUrl: string): Promise<MediaItem>;
    /**
     * Shared 401→refresh→retry arm for the hand-rolled avatar verbs
     * ({@link postFormData} / {@link deleteAvatar}) — phlix-ui-once-035.
     *
     * Mirrors the live 401 arm of {@link request}: fetch once; a 401 runs the
     * central {@link refreshToken} — single-flight and custody-routed (cookie
     * store → {@link performCookieRefresh}, bearer → the token-refresh
     * endpoint) — and a successful refresh re-issues the verb exactly once by
     * RE-INVOKING `buildInit` so the retry picks up the rotated bearer the
     * same way `request()` re-runs its `build()`. A failed refresh, or a
     * second 401, returns the response unchanged for the callers to surface
     * through the shared {@link handleResponse} guard — no loop, no swallowing.
     *
     * Timeout discipline (phlix-ui-shell-012): the arm carries the SAME
     * `timeoutMs` AbortController as {@link request} — a hung upload or delete
     * aborts the in-flight fetch and rejects with {@link TimeoutError} (and a
     * network-level reject maps to {@link NetworkError}, matching the
     * {@link request} contract), so a caller's `uploading` flag is released
     * through its own catch/finally instead of parking forever. The signal is
     * handed to `buildInit` so BOTH the first issue and the post-refresh
     * retry run under one deadline covering the whole arm.
     *
     * Retry legality: FormData bodies are re-serializable (a Request rebuilt
     * from the same FormData carries the same file/field set — pinned in
     * tests, not assumed) and DELETE is idempotent, so both verbs are safe
     * to reissue once.
     */
    private fetchWithRefreshRetry;
    /**
     * POST multipart/form-data to an endpoint. Used for file uploads like avatar
     * images. The Content-Type header is deliberately omitted so the browser
     * sets `Content-Type: multipart/form-data; boundary=...` with the correct
     * boundary automatically. FormData support is EXPLICIT: the body passes
     * through untouched and no Content-Type is asserted client-side — the
     * platform must own the boundary.
     *
     * Expired-token handling (phlix-ui-once-035): routed through {@link
     * fetchWithRefreshRetry} — a 401 runs the central refresh exactly once
     * (shared single-flight, bearer or cookie custody) and the upload is
     * re-issued once from the same re-serializable FormData, now carrying the
     * rotated bearer.
     *
     * Response handling (phlix-ui-shell-011/012): the answer goes through the
     * SAME {@link handleResponse} guard as every JSON verb — a non-ok surface
     * (an HTML 502 included) and a JSON-advertised garbage 200 both surface as
     * an {@link ApiError} carrying the status, never a raw SyntaxError; the
     * arm's timeout aborts a hung upload with {@link TimeoutError} so the
     * caller's uploading flag is always released.
     */
    postFormData(endpoint: string, body: FormData): Promise<unknown>;
    /**
     * Upload the authenticated user's avatar image (`POST /api/v1/users/me/avatar`).
     * The server returns `{ avatar_url }`. Non-2xx throws the shared {@link ApiError};
     * a 2xx whose `avatar_url` is not string-shaped is rejected by the same shared
     * validator ({@link musicStr}) every other boundary in this file narrows
     * through — the declared shape is minted here, never asserted by a cast
     * (phlix-ui-shell-033). Unknown extra fields ride along, as they always did.
     */
    uploadAvatar(file: File): Promise<{
        avatar_url: string;
    }>;
    /**
     * Delete the authenticated user's avatar (`DELETE /api/v1/users/me/avatar`).
     * Expired tokens refresh and retry exactly once through {@link
     * fetchWithRefreshRetry} (phlix-ui-once-035); DELETE is idempotent so the
     * single reissue is safe. The answer is read through the shared {@link
     * handleResponse} guard (phlix-ui-shell-011/012) — non-ok surfaces, a
     * JSON-advertised garbage body, and the timeout abort all reject with the
     * shared typed errors, so the verb shares one contract with every other
     * method on this class.
     */
    deleteAvatar(): Promise<void>;
    /**
     * Cookie-boot session probe (CP-014, COOKIE-DESIGN §4.3(1)). Single flight
     * per resolved target:
     *
     * - Bearer custody (every pre-existing boot, localStorage default included)
     *   short-circuits to `'none'` with ZERO network — the probe adds no
     *   round-trip regression to legacy boots; their session truth stays in
     *   the JS-held token exactly as before.
     * - Cookie custody asks the server once: `GET /api/v1/auth/me` with the
     *   credentials the {@link credentialsPolicy} dictates — `'include'` on
     *   the same-origin base (HttpOnly cookie attaches), and the same-origin
     *   gate double as the SSRF belt for a cookie store mis-pointed abroad.
     *   2xx ⇒ `'session'`; 401/403 ⇒ `'none'`; anything else — other statuses,
     *   our timeout (M7 discipline: a hung server must not park the memo), a
     *   network reject — is `'unreachable'`, which never stands as a verdict.
     */
    probeCookieSession(): Promise<CookieSessionVerdict>;
    /** One probe round-trip; answers the three-valued verdict, never rejects. */
    private performCookieProbe;
    isLoggedIn(): boolean;
    getCurrentUser(): Promise<AuthUser>;
    /**
     * Search for media items with markers near a specific playhead position (P3B-S8).
     *
     * Calls `GET /api/v1/media/search/by-marker?type={type}&around={around}&position={position}&limit={limit}`.
     * Returns media items that have a marker of the specified type within the
     * `around` window (seconds) of the given position, excluding already-watched items.
     *
     * @param type       Marker type: 'intro' | 'outro' | 'credits' | 'ad'
     * @param positionMs Current playhead position in milliseconds
     * @param aroundSec  Search window in seconds (default: 30)
     * @param limit      Maximum results (default: 20)
     * @param signal     Optional AbortSignal to cancel the request
     */
    searchByMarker(type: 'intro' | 'outro' | 'credits' | 'ad', positionMs: number, aroundSec?: number, limit?: number, signal?: AbortSignal): Promise<{
        items: MediaItem[];
        marker_type: string;
        around: number;
        position: number;
    }>;
    /**
     * Get trickplay (sprite preview) data for a media item.
     *
     * Calls `GET /api/v1/media/{id}/trickplay`. Returns the sprite sheet URL and
     * timeline mapping for thumbnail previews during scrubbing.
     *
     * @param id Media item ID
     * @param signal Optional AbortSignal to cancel the request
     */
    getTrickplay(id: string, signal?: AbortSignal): Promise<{
        sprite_url: string | null;
        timeline: Array<{
            seconds: number;
            frame: number;
        }>;
    }>;
    /**
     * Fetch the trailers the server has resolved for a media item
     * (`GET /api/v1/media/{id}/trailers`). Server truth (phlix-server
     * origin/master `src/Server/Http/Controllers/ExtrasController.php`
     * `getTrailers()`): 200 carries `{ trailers: Trailer[], count: number }`
     * where each row is `Trailer::toArray()` (`id`, `media_item_id`, `title`,
     * `source` 'local'|'tmdb', `url`, `duration`, `quality`, `is_local`,
     * `file_path`); a missing id 400s and a resolver failure 500s with a flat
     * `{ error }` envelope — both surface as {@link ApiError}. Local rows
     * carry a `file://` URL the browser cannot play; callers should filter
     * through {@link safeHref} rather than trust `url` blindly. The defensive
     * `Array.isArray` envelope guard follows the {@link listPosters} precedent.
     */
    getTrailers(id: string, signal?: AbortSignal): Promise<TrailersResponse>;
    /**
     * Create a new playlist (`POST /api/v1/playlists`, body
     * `{ name: string, library_id: string }`). Returns the created playlist
     * (`{ id, name }`) UNWRAPPED from the server's `{ collection: {...} }` 201
     * envelope. Non-2xx throws the shared {@link ApiError}; a malformed 2xx
     * throws an {@link ApiError} carrying status 200 — the same fail-loud
     * boundary {@link getCurrentUser} uses for a relay-answered `{}`.
     *
     * ⚠ 2026-10-02 contract fix: the server's create handler
     * (`CollectionController::create`) REQUIRES a non-empty `library_id` (it
     * 400s `library_id is required` without one) and NEVER reads `media_id` —
     * the old `{ name, media_id? }` body therefore 400ed for every role, and
     * even a fixed create adds no item: landing the media item is a SECOND leg
     * through {@link addToPlaylist} with the id returned here.
     */
    createPlaylist(name: string, libraryId: string): Promise<{
        id: string;
        name: string;
    }>;
    /**
     * Add a media item to an existing playlist
     * (`POST /api/v1/collections/{id}/items/{mediaItemId}`).
     *
     * ⚠ S280: the server's playlist alias is `POST /api/v1/playlists`
     * (`CollectionController::create` — a playlist IS a collection), and
     * `createPlaylist` returns the collection id. Item-add is therefore the
     * collection route; the old `POST /api/v1/playlists/{playlistId}/items` was
     * never registered anywhere and 404ed against every real server (the S280
     * route gate caught it).
     */
    addToPlaylist(playlistId: string, mediaId: string): Promise<{
        message: string;
    }>;
    /**
     * R13-01 — the member-facing playlist surface (a playlist IS a collection;
     * server `CollectionController`, routes grouped under `[AuthMiddleware]`
     * since the Option-A ownership model). Visibility: `GET /api/v1/collections`
     * returns rows the actor owns plus legacy `created_by = NULL` rows; the
     * write handlers enforce `created_by === actor` (or admin) with a
     * byte-identical 404 on a miss.
     */
    getPlaylists(signal?: AbortSignal): Promise<PlaylistSummary[]>;
    /**
     * One playlist with its member rows
     * (`GET /api/v1/collections/{id}` → `{ collection, items, total }`).
     *
     * ⚠ Truth note: `items` are RAW hydrated DB rows (`SELECT *` + decoded
     * `metadata`), NOT response-shaped wire items — they carry no `poster_url`
     * or signed artwork (shaping happens only in `MediaItemShaper`). Consumers
     * that need poster/playback fields must resolve each id through
     * `GET /api/v1/media/{id}` (see `useMediaItemCache`), which is what
     * `PlaylistDetailPage` does.
     */
    getPlaylist(id: string, signal?: AbortSignal): Promise<PlaylistDetail>;
    /**
     * Remove one media item from a playlist the actor manages
     * (`DELETE /api/v1/collections/{id}/items/{mediaItemId}`).
     * Non-2xx throws the shared {@link ApiError}.
     */
    removeFromPlaylist(playlistId: string, mediaId: string): Promise<{
        message: string;
    }>;
    /**
     * Delete an entire playlist the actor manages
     * (`DELETE /api/v1/collections/{id}`). R13-10: this is also the UNDO leg of
     * the two-leg create-and-add flow — when leg 2 (`addToPlaylist`) fails the
     * freshly created empty playlist is a stray artifact the picker offers to
     * clean up through this call. Non-2xx throws the shared {@link ApiError}.
     */
    deletePlaylist(id: string): Promise<{
        message?: string;
    }>;
    /**
     * Get a download URL for a media item (`GET /api/v1/media/{id}/download`).
     * Returns `{ url: string }`. Non-2xx throws the shared {@link ApiError}.
     */
    getDownloadUrl(id: string): Promise<{
        url: string;
    }>;
    /**
     * Get the missing-episode report for a series media item
     * (`GET /api/v1/media/{id}/missing-episodes`).
     *
     * The server returns an ENVELOPE (snake_case, matching
     * `MediaItemController::getMissingEpisodes`), NOT a bare array:
     *   `{ total_expected, total_existing, missing_episodes: [{ episode_number }] }`.
     * `total_expected`/`total_existing` are omitted on the degraded branches
     * (item has no `metadata_json` or no positive `episode_count`), which still
     * return `{ missing_episodes: [] }` — hence both totals are optional and the
     * canonical count is always `missing_episodes.length`. Non-2xx throws the
     * shared {@link ApiError}.
     */
    getMissingEpisodes(id: string): Promise<{
        total_expected?: number;
        total_existing?: number;
        missing_episodes: Array<{
            episode_number: number;
        }>;
    }>;
    /**
     * Shuffle-play a media item (`POST /api/v1/shuffle`, body `{ media_id: string }`).
     *
     * Wire truth (server `MediaItemController::shufflePlay`): the response is
     * `{ shuffled_ids: string[], mode: 'single' | 'shuffle' }` — the ordered ids
     * to play, decided server-side (a container's children shuffled; a childless
     * playable item returns just itself; music containers resolve to track ids).
     * The endpoint is a pure picker — it stores nothing, so whoever wants the
     * shuffle to actually PLAY must hand the first id to a player surface.
     * (The earlier docblock/type claimed `{ message: string }`; no such field
     * exists on the wire — the stale claim let the caller toast a fiction.)
     * Empty/unplayable containers answer 404; non-2xx throws the shared {@link ApiError}.
     */
    shufflePlay(id: string): Promise<{
        shuffled_ids: string[];
        mode: 'single' | 'shuffle';
    }>;
    /**
     * Update metadata fields for a media item
     * (`PATCH /api/v1/media/{id}/metadata`, body is a partial media item).
     * Returns the updated media item. Non-2xx throws the shared {@link ApiError}.
     */
    updateMetadata(id: string, metadata: Record<string, unknown>): Promise<MediaItem>;
    /**
     * Search external subtitle providers for a media item (Wave 3 F3).
     *
     * Calls `GET /api/v1/media/{id}/subtitles/search?lang=en[,es]`. `langs` is a
     * list of BCP-47 codes joined into the `lang` query param; an empty list omits
     * it (server default). The server returns `{ candidates: [...] }` (empty when
     * the registry is empty or nothing matched) — each row is normalized to a typed
     * {@link SubtitleCandidate}. A malformed payload degrades to an empty array.
     * Non-2xx throws the shared {@link ApiError}.
     */
    searchSubtitles(id: string, langs: string[], signal?: AbortSignal): Promise<SubtitleCandidate[]>;
    /**
     * Download a chosen subtitle candidate and attach it as an external track
     * (Wave 3 F3).
     *
     * Calls `POST /api/v1/media/{id}/subtitles/download` with the candidate's
     * `{ provider, downloadId, language, format?, releaseName?, hearingImpaired? }`.
     * Returns `{ track }` on `200` — the track surfaces through the existing player
     * `subtitle_tracks[]` contract on the item's next fetch. Non-2xx throws the
     * shared {@link ApiError}: `400` missing fields, `404` unknown item/provider,
     * `429` quota exhausted (body carries `downloadsRemaining`/`resetTimeUtc`),
     * `502` other provider failure. The caller inspects `ApiError.status`/`.body`.
     */
    downloadSubtitle(id: string, payload: SubtitleDownloadPayload): Promise<SubtitleDownloadResult>;
    /**
     * List ONE PAGE of music artists (`GET /api/v1/music/artists`), newest server
     * contract: `{ artists, total, limit, offset }` in snake_case, each row
     * normalized to a camelCase {@link MusicArtist} (the display `name` doubles as
     * the drill-down key). A malformed payload degrades to an empty page.
     *
     * ⚠ This is a PAGE, not the library. The endpoint clamps `?limit=` to
     * {@link MUSIC_PAGE_SIZE}, so a caller that ignores `total` shows the first 100
     * of 2,197 artists with no hint the rest exist — which is exactly the S110 bug
     * this signature exists to make impossible to write by accident.
     */
    listArtists(params?: MusicPageParams, signal?: AbortSignal): Promise<MusicArtistsResult>;
    /**
     * Fetch one artist by name (`GET /api/v1/music/artist?name=` — the server
     * keys artists by name, so `mbid` here is the artist name; S240 promoted this
     * to a query-param rail alongside the legacy `/music/artists/{mbid}` path).
     * Returns a normalized {@link MusicArtist}. A non-2xx (404 unknown artist)
     * throws the shared {@link ApiError}.
     */
    getArtist(mbid: string, signal?: AbortSignal): Promise<MusicArtist>;
    /**
     * List ONE PAGE of albums (`GET /api/v1/music/albums`), optionally filtered to
     * one artist SERVER-SIDE via `?artist=` (exact, case-insensitive, trimmed —
     * S99). Returns `{ albums, total, limit, offset, artist }`; `total` and the
     * `artist` echo both honour the filter. Each album carries its embedded
     * (normalized) track list, capped and flagged — see
     * {@link MusicAlbum.tracksTruncated}.
     *
     * ⚠ Do NOT filter by artist client-side over this page. `/albums` is ordered
     * globally by artist then title, so its first 100 rows span only ~23 of the
     * library's 2,197 artists: filtering page 1 in the browser made 77 of the 100
     * visible artists drill down to an EMPTY album list (the S110 bug). The
     * server-side filter is also ~140× cheaper (0.95 ms vs 134 ms, measured on
     * production) because it resolves through `music_albums.idx_artist`.
     */
    listAlbums(params?: MusicPageParams & {
        artist?: string;
    }, signal?: AbortSignal): Promise<MusicAlbumsResult>;
    /**
     * Fetch one album by name (`GET /api/v1/music/album?name=` — the server keys
     * albums by name, so `title` is the album name; S240 promoted this to a
     * query-param rail alongside the legacy `/music/albums/{mbid}` path), with the
     * whole track list embedded (the detail route exempts itself from the list
     * route's per-album track cap). Pass `artist` to disambiguate: 2,622 of
     * production's 5,091 album titles are shared by more than one artist, while
     * ZERO titles repeat WITHIN an artist — so `&artist=` makes this lookup exact
     * instead of "first by artist name, then lowest id". A non-2xx (404 unknown
     * album) throws {@link ApiError}.
     */
    getAlbum(title: string, artist?: string, signal?: AbortSignal): Promise<MusicAlbum>;
    /**
     * List ONE PAGE of tracks (`GET /api/v1/music/tracks`) → `{ tracks, total,
     * limit, offset }`, each row a formatted {@link MusicTrack} carrying a signed
     * `stream_url`. A malformed payload degrades to an empty page.
     *
     * ⚠ There is deliberately no `album` argument. The endpoint has NO server-side
     * album filter, and filtering a 100-row page of 29,245 tracks in the browser
     * returns nothing for any album outside page 1 — the same defect as the album
     * drill-down. Use {@link getAlbum} (which embeds the album's whole track list)
     * to get one album's tracks.
     */
    listTracks(params?: MusicPageParams, signal?: AbortSignal): Promise<MusicTracksResult>;
    /**
     * Fetch one track by id (`GET /api/v1/music/tracks/{id}` → `{ track }`).
     * Unlike the raw items embedded in an album, this formatted track carries a
     * server-minted signed `stream_url`, so `useMusicPlayer` calls it to resolve
     * a playable URL for tracks browsed via the album fast-path. Returns a
     * normalized {@link MusicTrack}; a non-2xx (404 unknown track) throws the
     * shared {@link ApiError}.
     */
    getTrack(id: string, signal?: AbortSignal): Promise<MusicTrack>;
    /**
     * End the session.
     *
     * Local teardown comes FIRST and never waits on the network — the
     * pre-CP-016 law, preserved exactly for bearer boots: the store is cleared
     * synchronously, and on a bearer store the optional redirect fires
     * synchronously too (the existing `client.test.ts` suite pins that
     * timing, unmodified).
     *
     * Every browser boot then tells the SERVER. `POST /api/v1/auth/logout`
     * performs the real teardown (M-1): a per-user JWT revocation watermark
     * and `endAllUserSessions` — the device-session rows — plus the
     * `phlix_session`/`phlix_refresh` Set-Cookie expiry whenever an identity
     * attaches, via the carried bearer token or the cookie fallback the
     * server's authenticator applies (CP-016, COOKIE-DESIGN §4.3(5): the
     * HttpOnly pair is unreachable to JS, so only that server answer ends a
     * cookie session). The old bearer docclaim that there was "nothing to
     * revoke server-side" was false to that reality: the vanished JS token
     * stops NEW bearer calls, but the device rows, the rotatable refresh,
     * and — where cookieMode minted the pair alongside the JSON login
     * response — the cookies themselves survived, so a "logged out" bearer
     * boot kept authenticating same-origin fetches (finding ui-once-002,
     * cured here; L4 re-pins the new shape).
     *
     * The two custody shapes differ in DELIVERY only, never in whether the
     * leg is asked:
     * - Cookie custody: the leg is AWAITED before the redirect, because the
     *   pair IS the credential and a navigation would abort it. It travels
     *   with the credentials {@link credentialsPolicy} dictates so the pair
     *   actually rides, its 302 answer is NEVER parsed, and it is
     *   best-effort: a too-old or unreachable server must not strand the user
     *   on a page that still looks logged-in (the cookies die with their own
     *   TTL; the local teardown already happened — L2 pins).
     * - Bearer custody (S-once-002): the leg is fired WITHOUT await so the
     *   pinned synchronous-redirect timing stays byte-identical; what carries
     *   it across the navigation that follows is `keepalive: true` — the
     *   browser's own promise for requests in flight during unload. It rides
     *   the token captured BEFORE the store clear, so the endpoint knows
     *   whose session to end.
     *
     * Browsers can abort in-flight requests the instant a hard navigation
     * starts, so callers that own navigation MUST await the returned promise
     * before redirecting — `useAuthStore.logout()` does, and remains the one
     * navigation owner (CU-118). L3 convicts the old sync shape: at 9a2fdc13
     * there was no leg to deliver at all.
     */
    logout(redirect?: boolean): Promise<void>;
    /**
     * The bearer-custody logout leg (S-once-002, finding ui-once-002).
     *
     * The same `POST /api/v1/auth/logout` the cookie arm delivers, fired
     * best-effort and never awaited: the server's endpoint answers the
     * carried bearer identity with the M-1 teardown — the per-user JWT
     * revocation watermark and `endAllUserSessions`' device-row expiry —
     * which the vanished JS token alone never performed, so a "logged out"
     * bearer boot previously left both rotatable and re-authenticating
     * same-origin fetches (the cookieMode pair minted alongside the JSON
     * login response rides this request too: `'same-origin'` sends it on a
     * same-origin base).
     *
     * Delivery across the synchronous redirect that follows is `keepalive:
     * true` — the browser's own promise for requests in flight during
     * unload — which is why this arm needs neither the M7 timer nor an
     * await: nothing parks on it. No signal at all: an abort timer that
     * outlived the navigation could kill the very leg it cannot wait for.
     *
     * The answer is never parsed (the endpoint 302s to /login; the verdict
     * is irrelevant — L1's law, shared) and a rejection is ANNOUNCED once,
     * per the ui-shell-011 fail-loud precedent: a server that never learned
     * of the logout leaves the watermark un-raised and the device rows
     * live. Surfacing must never reach the caller: the teardown already
     * happened and the redirect already fired, so every failure mode here —
     * even a fetch seam that throws synchronously — is contained.
     */
    private fireBearerLogoutLeg;
    /**
     * The cookie-clearing POST (CP-016 §4.3(5)).
     *
     * Best-effort, never a blocker: it resolves whatever the leg does, so the
     * caller's local teardown and redirect always land (the L2/L6 pins in
     * `cookieAuthFlow.test.ts`). But a failure is no longer SILENT
     * (ui-shell-011): the catch voices ONE `console.error` saying the server
     * session may still be active, per the package-wide fail-loud law (precedent:
     * `syncplay.ts` S-ui-once-44 custody-starve announcer, `hubRelay.ts`
     * config-degrade warn) — deliberately `console.error`, not a host-silenceable
     * seam, because a diagnostic a host can mute is the same silence with extra
     * steps. Surfacing the fact is not the same as stranding the user: the
     * redirect posture is UNCHANGED — a too-old or unreachable server must not
     * hold someone on a page that still looks logged-in.
     */
    private postLogoutClear;
}
/**
 * Build a fresh, fully host-configured {@link ApiClient} (phlix-ui-shell-033).
 *
 * Preferred seam for new code: every option — `baseUrl` included — is read at
 * CALL time, so a host that only learns its server address after boot still
 * configures the client it actually uses. Nothing here is pinned to the moment
 * this module was first evaluated (unlike the module-level {@link api}).
 *
 * @param config Options forwarded verbatim to the {@link ApiClient} constructor.
 */
export declare function getApi(config?: ApiClientOptions): ApiClient;
/**
 * Module-level {@link ApiClient} singleton, constructed when THIS module is
 * first evaluated: its `baseUrl` is frozen to `window.location.origin` at
 * import time — before any host configuration exists — so it cannot carry a
 * configured API base (token custody is the one dynamic leg: a store
 * registered later is still honoured per request). Pages in this package use
 * it as a same-origin convenience; a host importing it from outside gets a
 * silently origin-pinned client. Prefer {@link getApi} (or `new ApiClient(...)`)
 * with an explicit `baseUrl` for anything that is not same-origin.
 *
 * @deprecated Use {@link getApi} for new code; the singleton is scheduled for
 * removal at the next major (phlix-ui-shell-033).
 */
export declare const api: ApiClient;
