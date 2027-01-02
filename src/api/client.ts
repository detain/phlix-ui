/**
 * ApiClient — the REST transport: auth headers, token-store custody, error-envelope parsing and refresh.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ApiError, NetworkError, TimeoutError, isOffline } from './errors';
import { isRegisteredErrorCode, ERROR_MESSAGES } from '../i18n/errors';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { LocalStorageTokenStore, resolveTokenStoreMode, type TokenStore } from './tokenStore';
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
 * Boot-time token-store registry (R-UI-10). Set once by `createPhlixApp` from
 * `PhlixAppConfig.tokenStore`; module-level — like {@link setDefaultApiHeaders} —
 * so every `ApiClient` construction path needs no change.
 */
let configuredTokenStore: TokenStore | null = null;

/**
 * Register the token store every session custody flows through — the seam that
 * lets a host application (e.g. the Windows client's DPAPI vault adapter) own
 * credential storage instead of `localStorage`. Pass `null` to reset to the
 * built-in default. Registration happens at boot, BEFORE any store/component
 * constructs a client, and clients resolve the store dynamically per request,
 * so even the module-singleton {@link api} (constructed at import time) tracks it.
 */
export function setDefaultTokenStore(store: TokenStore | null): void {
    configuredTokenStore = store ?? null;
}

/** Memoised built-in fallback (window-less no-op, or the localStorage store). */
let fallbackTokenStore: TokenStore | null = null;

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
export function defaultTokenStore(): TokenStore {
    if (configuredTokenStore !== null) return configuredTokenStore;
    if (fallbackTokenStore === null) {
        fallbackTokenStore = typeof window === 'undefined'
            ? {
                getAccessToken: () => null,
                setAccessToken: () => {},
                getRefreshToken: () => null,
                setRefreshToken: () => {},
                getUser: () => null,
                setUser: () => {},
                clear: () => {},
            }
            : new LocalStorageTokenStore();
    }
    return fallbackTokenStore;
}

/**
 * Is `url` (absolute, or relative-to-this-document) on the browser's own
 * origin? Fail-closed everywhere: no `window` means no cookie jar to attach,
 * and an unparseable URL is never trusted with credentials. Relative bases —
 * `''` or `/api/v1/servers/{id}/proxy`, exactly the vendored `/app` builds on
 * server and hub — resolve against the document and ARE same-origin.
 */
function isSameOriginTarget(url: string): boolean {
    if (typeof window === 'undefined') return false;
    try {
        return new URL(url, window.location.href).origin === window.location.origin;
    } catch {
        return false;
    }
}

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
export function credentialsPolicy(store: TokenStore, url: string): RequestCredentials {
    if (resolveTokenStoreMode(store) !== 'cookie') return 'same-origin';
    return isSameOriginTarget(url) ? 'include' : 'same-origin';
}

/** Default per-request timeout (ms) before the client aborts with a `TimeoutError`. */
const DEFAULT_TIMEOUT_MS = 15000;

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
 * Headers merged into EVERY {@link ApiClient} request, set once at app boot
 * (e.g. the native-client device headers `X-Phlix-Device-*` / `X-Phlix-Session-ID`).
 * Module-level so the ~30 `new ApiClient(...)` call sites need no change — every
 * client constructed AFTER {@link setDefaultApiHeaders} picks these up. Falsy/empty
 * values are dropped on set so a not-yet-known header (e.g. an empty session id)
 * never emits a broken empty header.
 */
let defaultHeaders: Record<string, string> = {};

/** Drop falsy/empty-string header values so they never emit a broken empty header. */
function pruneHeaders(headers: Record<string, string>): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(headers)) {
        if (value) {
            out[key] = value;
        }
    }
    return out;
}

/**
 * Set the headers merged into EVERY `ApiClient` request (e.g. native-device
 * identity). Replaces any previously-set defaults. Falsy/empty values are
 * dropped. Call once early at app boot, before any client is constructed.
 */
export function setDefaultApiHeaders(headers: Record<string, string>): void {
    defaultHeaders = pruneHeaders(headers);
}

/** The current default headers (a copy; mainly for tests/debug). */
export function getDefaultApiHeaders(): Record<string, string> {
    return { ...defaultHeaders };
}

export function normalizeBool(value: unknown): boolean {
    return value === true || value === 1 || value === '1' || value === 'true';
}

/** Narrow an unknown to a trimmed string (numbers stringify), else null. */
function musicStr(value: unknown): string | null {
    if (typeof value === 'string') {
        return value;
    }
    if (typeof value === 'number' && !Number.isNaN(value)) {
        return String(value);
    }
    return null;
}

/** Narrow an unknown to a finite number (numeric strings parse), else null. */
function musicNum(value: unknown): number | null {
    if (typeof value === 'number' && !Number.isNaN(value)) {
        return value;
    }
    if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) {
        return Number(value);
    }
    return null;
}

/**
 * Normalize one raw artist row from `GET /api/v1/music/artists` (snake_case,
 * grouped by artist name — the server has no artist PK, so the display `name`
 * doubles as the drill-down key/`mbid`) into the camelCase {@link MusicArtist}.
 */
function normalizeMusicArtist(raw: unknown): MusicArtist {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const name = musicStr(r['name']) ?? 'Unknown Artist';
    const albumCount = musicNum(r['album_count']);
    // `track_count` is emitted by BOTH the list and detail shapes (`formatArtist()`)
    // and is the artist's TRUE indexed track total. Dropping it forced the artist
    // page to sum the tracks of whichever album page happened to be loaded, which
    // both contradicted the DB and changed as the user paged.
    const trackCount = musicNum(r['track_count']);
    return {
        id: name,
        name,
        imageUrl: musicStr(r['image_url']),
        albumCount: albumCount ?? undefined,
        trackCount: trackCount ?? undefined,
    };
}

/**
 * Normalize one raw track — accepts either the flat formatted shape from
 * `GET /api/v1/music/tracks` (`{ id, name, duration_secs, track_number }`) or a
 * raw scanner item embedded in an album (`{ id, metadata: { title, ... } }`).
 * Track ids are server UUID strings.
 */
function normalizeMusicTrack(raw: unknown): MusicTrack {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const meta = (r['metadata'] && typeof r['metadata'] === 'object'
        ? r['metadata']
        : {}) as Record<string, unknown>;
    const title = musicStr(meta['title']) ?? musicStr(r['name']) ?? musicStr(r['title']) ?? 'Unknown Track';
    return {
        id: musicStr(r['id']) ?? '',
        title,
        durationSecs: musicNum(meta['duration_secs']) ?? musicNum(r['duration_secs']) ?? 0,
        trackNumber: musicNum(meta['track_number']) ?? musicNum(r['track_number']),
        // Signed direct-play URL from `formatTrack` (/tracks[/{id}]). Raw items
        // embedded in an album carry no `stream_url`, so this stays null there —
        // useMusicPlayer resolves it lazily via getTrack at play time.
        streamUrl: musicStr(r['stream_url']),
    };
}

/**
 * Normalize one raw album row from `GET /api/v1/music/albums` (snake_case,
 * grouped by album name with embedded raw track items) into the camelCase
 * {@link MusicAlbum}. The server groups by album `name` (no album PK), so `name`
 * doubles as the drill-down key/`mbid`; embedded `tracks` are normalized so the
 * album carries a ready track list (browse fast-path — no separate track fetch).
 */
function normalizeMusicAlbum(raw: unknown): MusicAlbum {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const title = musicStr(r['name']) ?? musicStr(r['title']) ?? 'Unknown Album';
    const rawTracks = Array.isArray(r['tracks']) ? r['tracks'] : [];
    const totalTracks = musicNum(r['track_count']) ?? rawTracks.length;
    return {
        id: title,
        title,
        artist: musicStr(r['artist']),
        albumArtUrl: musicStr(r['album_art_url']),
        year: musicNum(r['year']),
        totalTracks,
        tracks: rawTracks.map(normalizeMusicTrack),
        // S99 caps the tracks embedded in a LIST row (100 per album, and 2,000 per
        // page shared round-robin) and sets `tracks_truncated` for every album whose
        // embedded count is below its true `track_count`. So this flag — not
        // `tracks.length` — decides whether the embedded list may be played as-is
        // or the album detail route has to be fetched for the whole thing.
        tracksTruncated: normalizeBool(r['tracks_truncated']),
    };
}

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
export const MUSIC_PAGE_SIZE = 100;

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

/**
 * Shared page-envelope reader for the three music listings: defends the row array
 * and echoes back the effective `limit`/`offset`/`total`. A server that omits
 * `total` (pre-S99) degrades to "this page is everything", which is what the
 * pre-paging UI assumed anyway.
 */
function musicPageMeta(
    res: { total?: unknown; limit?: unknown; offset?: unknown },
    rows: number,
    requested: MusicPageParams,
): { total: number; limit: number; offset: number } {
    return {
        total: musicNum(res.total) ?? rows,
        limit: musicNum(res.limit) ?? requested.limit ?? MUSIC_PAGE_SIZE,
        offset: musicNum(res.offset) ?? requested.offset ?? 0,
    };
}

/** Build the `?limit=&offset=` query for a music listing, omitting unset values. */
function musicPageQuery(params: MusicPageParams): Record<string, string> {
    const query: Record<string, string> = {};
    if (params.limit !== undefined) query['limit'] = String(params.limit);
    if (params.offset !== undefined) query['offset'] = String(params.offset);
    return query;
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

/** Boundary parser: one `Collection::toArray()` row → `[PlaylistSummary]` or `[]`. */
function parsePlaylistRow(value: unknown): [PlaylistSummary] | [] {
    if (typeof value !== 'object' || value === null) return [];
    const row = value as Record<string, unknown>;
    if (typeof row.id !== 'string' || row.id === '') return [];
    return [
        {
            id: row.id,
            name: typeof row.name === 'string' ? row.name : row.id,
            library_id: typeof row.library_id === 'string' && row.library_id !== '' ? row.library_id : null,
            smart_playlist_id: typeof row.smart_playlist_id === 'string' ? row.smart_playlist_id : null,
            created_at: typeof row.created_at === 'string' ? row.created_at : null,
            updated_at: typeof row.updated_at === 'string' ? row.updated_at : null,
            created_by: typeof row.created_by === 'string' ? row.created_by : null,
        },
    ];
}

/** Boundary parser: one raw media-item DB row → `[PlaylistMediaRow]` or `[]`. */
function parsePlaylistMediaRow(value: unknown): [PlaylistMediaRow] | [] {
    if (typeof value !== 'object' || value === null) return [];
    const row = value as Record<string, unknown>;
    if (typeof row.id !== 'string' || row.id === '') return [];
    return [
        {
            id: row.id,
            name: typeof row.name === 'string' ? row.name : row.id,
            type: typeof row.type === 'string' ? row.type : 'movie',
        },
    ];
}

/** The server error `code` returned (422) when no TMDB API key is configured. */
export const TMDB_UNCONFIGURED_CODE = 'metadata.tmdb_unconfigured';

/**
 * True when a thrown error is the server's `422 metadata.tmdb_unconfigured`
 * response (no TMDB key) — lets the UI show a "configure TMDB" message instead
 * of a generic failure. Reads the parsed `code` off the {@link ApiError} body.
 */
export function isTmdbUnconfigured(e: unknown): boolean {
    if (!(e instanceof ApiError) || e.status !== 422) return false;
    const body = e.body;
    return (
        typeof body === 'object' &&
        body !== null &&
        (body as { code?: unknown }).code === TMDB_UNCONFIGURED_CODE
    );
}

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

/** Coerce one raw trailer row into a typed {@link TrailerEntry}. */
function normalizeTrailerEntry(raw: unknown): TrailerEntry {
    const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const str = (v: unknown): string => (typeof v === 'string' ? v : '');
    const int = (v: unknown): number =>
        typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : 0;
    return {
        id: str(o['id']),
        media_item_id: str(o['media_item_id']),
        title: str(o['title']),
        // The declared union is enforced here: only the exact wire value 'tmdb'
        // survives — junk, missing or non-string sources coerce to 'local'.
        source: o['source'] === 'tmdb' ? 'tmdb' : 'local',
        url: str(o['url']),
        duration: int(o['duration']),
        quality: int(o['quality']),
        is_local: o['is_local'] === true,
        file_path: str(o['file_path']),
    };
}

/** Coerce one raw search-candidate object into a typed {@link SubtitleCandidate}. */
function normalizeSubtitleCandidate(raw: unknown): SubtitleCandidate {
    const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const str = (v: unknown): string => (typeof v === 'string' ? v : '');
    const n = (v: unknown): number =>
        typeof v === 'number' && Number.isFinite(v)
            ? v
            : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))
              ? Number(v)
              : 0;
    const fpsRaw = o['fps'];
    const fps =
        typeof fpsRaw === 'number' && Number.isFinite(fpsRaw)
            ? fpsRaw
            : typeof fpsRaw === 'string' && fpsRaw.trim() !== '' && Number.isFinite(Number(fpsRaw))
              ? Number(fpsRaw)
              : null;
    return {
        provider: str(o['provider']),
        language: str(o['language'] ?? o['lang']),
        downloadId: str(o['downloadId'] ?? o['download_id']),
        releaseName: str(o['releaseName'] ?? o['release_name']),
        format: str(o['format']),
        matchedBy: str(o['matchedBy'] ?? o['matched_by']),
        rating: n(o['rating']),
        downloadCount: n(o['downloadCount'] ?? o['download_count']),
        hearingImpaired: normalizeBool(o['hearingImpaired'] ?? o['hearing_impaired']),
        fps,
    };
}

/**
 * R12-06 — is this envelope string a MACHINE token rather than display text?
 *
 * The estate's error envelopes disagree about WHERE the human string rides:
 * the contracts-law shape is `{error: <human text>, code: <wire code>}`, but
 * phlix-server's AccountLinkController emits `error: 'missing_identity_id'`
 * style snake_case tokens in the human slot (and SCREAMING_SNAKE appears in
 * legacy lanes), while dotted forms (`auth.required`) are the registry
 * vocabulary. All three shapes share one property no human sentence has: they
 * are bare identifiers — letters/digits/underscores only (plus dots for
 * registry codes) with at least one separator. Spaces, punctuation and
 * camelCase prose therefore never match.
 */
const MACHINE_TOKEN_PATTERN =
    /^(?:[a-z][a-z0-9_]*_[a-z0-9_]*|[A-Z][A-Z0-9_]*_[A-Z0-9_]*|[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)$/;

function isMachineToken(value: string): boolean {
    return MACHINE_TOKEN_PATTERN.test(value);
}

/** English-catalog hit for a registered wire code; `null` for anything else.
 *  Callers that know the UI locale re-localize from `ApiError.body.code` —
 *  this layer is locale-agnostic by construction (no config access here). */
function localizeWireCode(code: string | null): string | null {
    if (code !== null && isRegisteredErrorCode(code)) {
        const english = ERROR_MESSAGES.en[code];
        if (typeof english === 'string' && english !== '') return english;
    }
    return null;
}

/**
 * Module-scoped in-flight refresh, keyed by the resolved `TokenStore` (M5 —
 * fedev + secaudit review). Single-flight MUST live outside the instance: the
 * auth store builds its own `ApiClient`, page components build dozens more
 * (`MediaCard`, `LibraryPage`, `useTrickplay`, …), and all of them custody-flow
 * the SAME store. A boot-time burst of 401s across instances would otherwise
 * let each instance single-flight its OWN refresh: the winner rotates the
 * one-time-use refresh token, every loser's POST carries the consumed token,
 * fails, and cleared the just-rotated pair — a hard logout mid-session despite
 * valid credentials. Keyed by store identity, every client sharing a
 * credential store shares exactly one in-flight refresh. (Keying caveat, on
 * purpose: clients that share a store but differ in baseUrl also share one
 * refresh — in this estate a store belongs to one server's credential space,
 * so the first caller's base is the right one.)
 */
const sharedRefreshInFlight = new WeakMap<TokenStore, Promise<boolean>>();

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
 * In-flight/conclusive probe memo, keyed by the fully-resolved probe URL —
 * the sibling of {@link sharedRefreshInFlight} (keyed by store) because a boot
 * burst hits dozens of client instances with one verdict to hand. A conclusive
 * ('session' | 'none') memo stands for the module's life: the no-blocking-
 * round-trip law says the designed ONE probe per boot never fans out into a
 * probe per client. 'unreachable' memos evict themselves (M4).
 * Growth is BOUNDED (phlix-ui-shell-004): see {@link MAX_COOKIE_PROBE_TARGETS}.
 */
const cookieProbeByTarget = new Map<string, Promise<CookieSessionVerdict>>();

/**
 * phlix-ui-shell-004 (S-ui-shell-05, the probe-map growth half of the memo
 * bound shared with S-ui-shell-39): every distinct resolved base ever probed
 * used to hold a memo entry for the module's life — a long-lived client that
 * roams bases (a Connect screen, a portal that re-points) grew the map without
 * bound, each entry pinning a settled promise forever. An estate boot probes
 * the ONE origin it belongs to; entries past this ceiling are stale roaming
 * residue, never pending verdicts, so the map evicts oldest-insertion-first
 * (Map iteration order) at the bound. Chosen generously above any real
 * estate-host cardinality (server/hub same-origin SPA: one target) while
 * keeping the eviction path outside every normal flow.
 */
const MAX_COOKIE_PROBE_TARGETS = 16;

/** Memo a probe attempt, evicting the oldest target when at the bound. */
function rememberProbeMemo(target: string, attempt: Promise<CookieSessionVerdict>): void {
    if (cookieProbeByTarget.size >= MAX_COOKIE_PROBE_TARGETS) {
        const oldest = cookieProbeByTarget.keys().next();
        if (!oldest.done && oldest.value !== target) {
            cookieProbeByTarget.delete(oldest.value);
        }
    }
    cookieProbeByTarget.set(target, attempt);
}

/**
 * Targets whose boot probe answered a CONCLUSIVE `'none'` (phlix-ui-shell-040):
 * session-ABSENCE evidence feeding the 401-ladder guard in
 * {@link ApiClient.request}. A `'none'` verdict is recorded when the probe
 * settles; a `'session'` verdict, a 200 on the probe target itself (the
 * login→fetchUser path), a successful cookie rotation, and
 * {@link resetCookieSessionProbe} (login/logout doctrine + test pristine) all
 * erase it. An unprobed target is NOT absence evidence — the ladder still
 * runs for a cookie boot that 401s before any probe (R1 law).
 * Growth is BOUNDED (phlix-ui-shell-004): same ceiling and eviction law as
 * the memo map ({@link MAX_COOKIE_PROBE_TARGETS}) — a roamed-past base's stale
 * evidence must not live forever either, and re-establishing it is one probe.
 */
const cookieProbeNoneTargets = new Set<string>();

/** Record conclusive-'none' evidence, evicting the oldest target at the bound. */
function rememberNoneEvidence(target: string): void {
    if (
        cookieProbeNoneTargets.size >= MAX_COOKIE_PROBE_TARGETS &&
        !cookieProbeNoneTargets.has(target)
    ) {
        const oldest = cookieProbeNoneTargets.values().next();
        if (!oldest.done) {
            cookieProbeNoneTargets.delete(oldest.value);
        }
    }
    cookieProbeNoneTargets.add(target);
}

/**
 * Drop the cookie-boot probe memo. Login/logout transitions flip the answer
 * server-side (the cookie is minted/revoked), so a boot after either must ask
 * again — and the conclusive-`'none'` evidence keyed to the memo (phlix-ui-
 * shell-040) is dropped with it. Production call sites are the two transition
 * seams (S-ui-once-35, phlix-ui-once-004): the auth store's `setTokens()`
 * adoption path and {@link ApiClient.logout}; tests also call it to restore
 * pristine module state.
 */
export function resetCookieSessionProbe(): void {
    cookieProbeByTarget.clear();
    cookieProbeNoneTargets.clear();
}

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
export function __resetForTesting(): void {
    configuredTokenStore = null;
    fallbackTokenStore = null;
    defaultHeaders = {};
    resetCookieSessionProbe();
}

/**
 * Is a failed refresh answer NOT a verdict about the session (phlix-ui-shell-
 * 035)? 429 says the server is alive and throttling; 5xx says the hub sneezed.
 * Neither proves the credential dead, so the fetchUser doctrine — "unreachable
 * is not a verdict" — governs the refresh leg too: the session SURVIVES,
 * {@link ApiClient.refreshToken} answers false, the caller's original 401
 * surfaces, and the next 401 retries the ladder naturally. Determinative
 * death stays 4xx-shaped (400/401/403 and friends): the server answered and
 * rejected the credential itself.
 */
function isTransientRefreshFailure(status: number): boolean {
    return status === 429 || status >= 500;
}

/**
 * Is a failure escaping a fetch leg a genuine NETWORK failure — the only kind
 * that earns the friendly {@link NetworkError} relabel (ui-shell-065)?
 *
 * fetch() rejects with a TypeError when a request never reaches the network
 * (DNS, connection refused, offline) — the platform convention — but so does
 * any genuine code TypeError thrown inside the try (a bad property read in
 * header building, in the response handling, …). Relabeling THAT as "you
 * appear to be offline" hides real bugs from users and logs, so the TypeError
 * arm fires only when the message carries the network convention's own
 * vocabulary; anything else propagates unmodified. `isOffline()` stays a
 * standalone arm: the browser REPORTING itself offline is direct evidence
 * about the network, whatever error shape the failed request surfaces — that
 * pairing is pinned by the offline-arm test. One law, both relabel sites
 * ({@link ApiClient.request} and {@link ApiClient.fetchWithRefreshRetry}).
 */
function isNetworkFailure(e: unknown): boolean {
    return (
        (e instanceof TypeError && /fetch|network|Failed to fetch/i.test(e.message)) ||
        isOffline()
    );
}

/**
 * Runs a body read under a fetch leg's deadline (ui-shell-009). The type the
 * leg exposes so {@link ApiClient.handleResponse} never touches the raw
 * response stream outside a window that can still abort it.
 */
type BodyReader = <R>(read: () => Promise<R>) => Promise<R>;

/**
 * A fetch leg whose deadline STILL OWNS the body read (ui-shell-009, S-shell-009).
 * The leg used to END at headers-arrival — `fetchLeg` cleared its timer and
 * detached its controller the moment the status line answered, and only THEN did
 * {@link ApiClient.handleResponse} touch the stream — so a server that answered
 * and then stalled the body kept the caller's promise alive forever, out of reach
 * of both the timeout and the caller's own abort. A leg now carries the abort
 * controller through the body read; the body read arms its OWN deadline window,
 * so the 401 refresh ceremony (which is AROUND the fetch, not part of it —
 * S-ui-shell-13 / phlix-ui-shell-034) never charges against it either.
 */
interface FetchLeg {
    response: Response;
    /** Run a body read under a FRESH deadline window on THIS leg's signal. */
    readBody: BodyReader;
    /** End the leg. Idempotent, and safe after {@link readBody}. */
    settle(): void;
}

/**
 * True for the platform cancellation error — fetch's own (its body stream
 * rejects when the request signal fires) and the one {@link raceBody}
 * synthesizes for transports that do not wire the signal into the stream.
 * Name-checked rather than `instanceof DOMException`: the jsdom and Node realms
 * disagree on the constructor while agreeing on the `name` the store's
 * supersede logic reads.
 */
function isAbortError(e: unknown): boolean {
    return typeof e === 'object' && e !== null && (e as { name?: unknown }).name === 'AbortError';
}

/**
 * Race a body read against the leg's abort signal (ui-shell-009).
 *
 * A real fetch already rejects `json()`/`text()` when the request signal
 * fires, but the deadline must not DEPEND on the transport doing that: a
 * host-injected `fetchImpl` may hand back a stream that ignores the signal.
 * Racing makes the law transport-independent — a deadline that fired mid-body
 * surfaces as the SAME {@link TimeoutError} a stalled header earns, and a
 * caller-initiated cancellation stays the raw `AbortError`.
 */
function raceBody<R>(read: Promise<R>, signal: AbortSignal, timedOut: () => boolean): Promise<R> {
    return new Promise<R>((resolve, reject) => {
        const onAbort = (): void => {
            reject(timedOut() ? new TimeoutError() : new DOMException('Aborted', 'AbortError'));
        };
        if (signal.aborted) {
            onAbort();
            return;
        }
        signal.addEventListener('abort', onAbort, { once: true });
        read.then(
            (value) => {
                signal.removeEventListener('abort', onAbort);
                resolve(value);
            },
            (error) => {
                signal.removeEventListener('abort', onAbort);
                reject(error);
            },
        );
    });
}

/**
 * Bind an answered response to the abort controller that must keep owning it
 * through the body read (ui-shell-009).
 *
 * Two deadline models share this shape:
 *  - {@link ApiClient.request}'s leg passes NO `liveTimer`: its header window
 *    already closed at headers-arrival (so the 401 ladder is never charged —
 *    034), and {@link readBody} arms a FRESH `timeoutMs` window per body read.
 *  - {@link ApiClient.fetchWithRefreshRetry}'s upload leg passes its SPANNING
 *    `liveTimer` (phlix-ui-shell-012: one deadline covers the whole arm,
 *    first issue + refresh + retry), so a stalled upload body is killed by that
 *    same timer rather than a second window.
 *
 * Either way {@link readBody} races the still-live controller, so a deadline
 * that fires mid-body surfaces as the SAME {@link TimeoutError} a stalled header
 * earns and a caller cancellation stays a raw `AbortError`. `settle` releases
 * the controller as the caller's abort relay and clears any live timer; it is
 * idempotent and every path that abandons a leg without reading it calls it.
 */
function makeFetchLeg(
    response: Response,
    controller: AbortController,
    timeoutMs: number,
    releaseRelay: () => void,
    liveTimer: { timer: ReturnType<typeof setTimeout>; timedOut: () => boolean } | null = null,
): FetchLeg {
    let bodyTimer: ReturnType<typeof setTimeout> | null = liveTimer ? liveTimer.timer : null;
    let timedOut: () => boolean = liveTimer ? liveTimer.timedOut : () => false;
    let ownsTimer = liveTimer !== null;
    let settled = false;
    return {
        response,
        readBody: <R>(read: () => Promise<R>): Promise<R> => {
            let armedFresh = false;
            if (bodyTimer === null) {
                const flag = { fired: false };
                timedOut = () => flag.fired;
                ownsTimer = true;
                armedFresh = true;
                bodyTimer = setTimeout(() => {
                    flag.fired = true;
                    controller.abort();
                }, timeoutMs);
            }
            const release = (): void => {
                if (armedFresh && bodyTimer !== null) {
                    clearTimeout(bodyTimer);
                    bodyTimer = null;
                }
            };
            return raceBody(read(), controller.signal, timedOut).then(
                (value) => {
                    release();
                    return value;
                },
                (error) => {
                    release();
                    throw error;
                },
            );
        },
        settle(): void {
            if (settled) return;
            settled = true;
            if (ownsTimer && bodyTimer !== null) {
                clearTimeout(bodyTimer);
                bodyTimer = null;
            }
            releaseRelay();
        },
    };
}

export class ApiClient {
    private baseUrl: string;
    /**
     * Store passed explicitly at construction (tests, `useAuthStore`'s shared
     * writer/reader instance). `null` means "no explicit store": {@link tokens}
     * then resolves the boot-registered default DYNAMICALLY per request — mirroring
     * how the default headers registry is merged at request time — so clients
     * constructed before boot (the module-singleton {@link api}) still custody
     * through a store registered later, while an explicit store stays pinned.
     */
    private readonly explicitTokenStore: TokenStore | null;
    private readonly doFetch: typeof fetch;
    private readonly timeoutMs: number;
    private readonly instanceHeaders: Record<string, string>;
    private readonly loginPath: string;
    constructor(options: ApiClientOptions = {}) {
        this.baseUrl = options.baseUrl ?? (typeof window !== 'undefined' ? window.location.origin : '');
        this.explicitTokenStore = options.tokenStore ?? null;
        this.doFetch = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
        this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
        this.instanceHeaders = pruneHeaders(options.headers ?? {});
        this.loginPath = options.loginPath ?? '/login';
    }

    /**
     * The store this client custody-flows through: the explicit construction
     * store when one was given, else the boot-registered default resolved NOW
     * (per request), not at construction — see {@link explicitTokenStore}.
     */
    private get tokens(): TokenStore {
        return this.explicitTokenStore ?? defaultTokenStore();
    }

    /**
     * Re-point this client at a different API base after construction. Lets a
     * long-lived client (e.g. the one held by `useAuthStore`) follow a runtime
     * connection change — the native Connect screen sets the base AFTER the store
     * has already created its client, and consumers hold that same instance, so
     * mutating it in place keeps every reference valid rather than swapping it.
     */
    setBaseUrl(baseUrl: string): void {
        this.baseUrl = baseUrl;
    }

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
    resolveUrl(endpoint: string): string {
        return this.baseUrl !== '' && endpoint.startsWith(this.baseUrl)
            ? endpoint
            : `${this.baseUrl}${endpoint}`;
    }

    async request<T = unknown>(
        method: string,
        endpoint: string,
        data: unknown = null,
        signal?: AbortSignal,
    ): Promise<T> {
        // Declared BEFORE {@link build} (phlix-ui-shell-042): that closure reads
        // `url` for the credentials decision, and the declaration used to sit 34
        // lines below its body — correct only because `build` is never invoked
        // until after this line runs, a TDZ hazard one call-site edit away. The
        // base-resolution law itself lives in {@link resolveUrl}.
        const url = this.resolveUrl(endpoint);

        const build = (effectiveSignal: AbortSignal): RequestInit => {
            // Merge order: module defaults (device headers) < this instance's
            // headers < the fixed Content-Type — so Content-Type/Authorization
            // always win and a consumer header can never clobber them. `defaultHeaders`
            // and `instanceHeaders` are pre-pruned of falsy/empty values.
            const headers: Record<string, string> = {
                ...defaultHeaders,
                ...this.instanceHeaders,
                'Content-Type': 'application/json',
            };
            const token = this.tokens.getAccessToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            const init: RequestInit = {
                method,
                headers,
                credentials: credentialsPolicy(this.tokens, url),
                signal: effectiveSignal,
            };
            if (data !== null && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
                init.body = JSON.stringify(data);
            }
            return init;
        };

        // Drive every request through our own controller so we can enforce a
        // timeout AND honour a caller's abort signal (e.g. a superseded media
        // request). S-ui-shell-13 (phlix-ui-shell-034): the deadline is now
        // armed PER LEG — the initial fetch and the post-refresh retry each
        // get a FRESH controller and a FULL `timeoutMs` window of their own.
        // The old single controller/timer spanned the whole 401-refresh
        // ceremony: a slow refresh ate the retry's budget (a 9s refresh inside
        // a 10s timeout left the retried fetch of a FAST endpoint aborting
        // instantly), and the abort it produced was ambiguous — the caller
        // saw TimeoutError for an endpoint that never ran slow. The timeout
        // now measures one fetch, not the ladder around it. A caller-initiated
        // cancellation still aborts whichever leg is in flight and still
        // surfaces as the raw AbortError below (supersede logic depends on it).
        let callerAborted = false;
        let activeController: AbortController | null = null;
        const onCallerAbort = (): void => {
            callerAborted = true;
            activeController?.abort();
        };
        if (signal) {
            if (signal.aborted) {
                callerAborted = true;
            } else {
                signal.addEventListener('abort', onCallerAbort, { once: true });
            }
        }

        /**
         * One fetch under its own controller + its own deadline. The HEADER
         * window closes the instant the status line answers (so a 401 refresh
         * ceremony run around this fetch is never charged against it — the 034
         * law); the controller STAYS ALIVE as the caller's abort relay and as
         * the signal the body read races, and {@link makeFetchLeg} arms a fresh
         * deadline for that read (ui-shell-009). A server that answers and then
         * stalls the stream is therefore still inside a window that can abort
         * it, and a caller cancellation mid-body still reaches the read.
         */
        const fetchLeg = async (): Promise<FetchLeg> => {
            const controller = new AbortController();
            let legTimedOut = false;
            const headerTimer = setTimeout(() => {
                legTimedOut = true;
                controller.abort();
            }, this.timeoutMs);
            activeController = controller;
            if (callerAborted) {
                controller.abort();
            }
            let response: Response;
            try {
                response = await this.doFetch(url, build(controller.signal));
            } catch (e) {
                // Headers never answered: there is no body to read, so the leg
                // ends here. The timeout sets its flag before aborting so it is
                // told apart from a caller-initiated cancellation.
                clearTimeout(headerTimer);
                if (activeController === controller) {
                    activeController = null;
                }
                if (legTimedOut) {
                    throw new TimeoutError();
                }
                throw e;
            }
            // Headers arrived: the header window is done — clear it so the
            // body's fresh window (and the 401 ladder around this fetch) never
            // inherit its elapsed time. The controller lives for the body read.
            clearTimeout(headerTimer);
            return makeFetchLeg(response, controller, this.timeoutMs, () => {
                if (activeController === controller) {
                    activeController = null;
                }
            });
        };

        // The leg still owed a settle() if anything throws between headers and
        // the shared guard — the 401 retry replaces its first leg outright, and
        // a caller abort during the ladder would otherwise strand a live body
        // timer + abort relay.
        let activeLeg: FetchLeg | null = null;

        try {
            activeLeg = await fetchLeg();

            if (
                activeLeg.response.ok &&
                resolveTokenStoreMode(this.tokens) === 'cookie' &&
                url === this.probeTarget()
            ) {
                // A 200 on the probe target IS session evidence (phlix-ui-
                // shell-040): a conclusive-'none' record predating it — e.g. a
                // boot probe from before this very login — is stale from here
                // on, and the next 401 must run the ladder again.
                cookieProbeNoneTargets.delete(url);
            }

            if (activeLeg.response.status === 401) {
                // phlix-ui-shell-040: the ladder only runs for a client that
                // holds a session ARTIFACT to spend (see hasSessionArtifact).
                // An anonymous 401 skips the ceremony entirely — no refresh
                // POST that is certain to fail, no `phlix:auth-expired` for a
                // visitor who never had a session — and `handleResponse`
                // below throws the original ApiError unchanged.
                if (this.hasSessionArtifact()) {
                    // The refresh ceremony is AROUND this fetch, not part of it
                    // (S-ui-shell-13 / phlix-ui-shell-034). The header window
                    // already closed at headers-arrival, so a slow/hung refresh
                    // cannot charge this leg — the refresh carries its OWN M7
                    // deadline. A FAILED refresh leaves the original 401 leg
                    // intact and handleResponse reads its body below; a
                    // SUCCESSFUL one replaces the leg, and the retired 401 leg
                    // is settled (relay released) first so the two windows never
                    // overlap.
                    const refreshed = await this.refreshToken();
                    if (refreshed) {
                        activeLeg.settle();
                        // Retry leg gets its OWN fresh deadline (034): the
                        // refresh spent none of this window.
                        activeLeg = await fetchLeg();
                    }
                }
            }

            return await this.handleResponse<T>(activeLeg);
        } catch (e) {
            // Order preserved from the single-timer era: our own TimeoutError
            // outranks every other arm; then the caller's AbortError surfaces
            // raw; then ApiError passes through; network failures wrap.
            if (e instanceof TimeoutError) {
                throw e;
            }
            // A caller-initiated cancellation must stay an AbortError so the
            // store's supersede logic still recognises it.
            if (signal?.aborted) {
                throw e;
            }
            if (e instanceof ApiError) {
                throw e;
            }
            // A genuine network failure (fetch's TypeError convention, gated on
            // the network message, or the browser reporting itself offline)
            // surfaces as a friendly NetworkError; any OTHER error escaping the
            // try — a code TypeError, a hand-thrown Error — propagates
            // unmodified so a real bug is never dressed up as "offline".
            if (isNetworkFailure(e)) {
                throw new NetworkError();
            }
            throw e;
        } finally {
            // Idempotent (makeFetchLeg's `settled` gate): a normal read settles
            // inside handleResponse; this arm exists for the paths that never
            // reach it.
            activeLeg?.settle();
            if (signal) {
                signal.removeEventListener('abort', onCallerAbort);
            }
        }
    }

    /**
     * The boot-probe target for this client's base — the exact URL {@link
     * probeCookieSession} asks, shared by the phlix-ui-shell-040 evidence
     * bookkeeping (record, erase, and the ladder guard all key to it).
     */
    private probeTarget(): string {
        return `${this.baseUrl}/api/v1/auth/me`;
    }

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
    private hasSessionArtifact(): boolean {
        if (resolveTokenStoreMode(this.tokens) === 'cookie') {
            return !cookieProbeNoneTargets.has(this.probeTarget());
        }
        return this.tokens.getAccessToken() !== null || this.tokens.getRefreshToken() !== null;
    }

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
    private async handleResponse<T>(leg: FetchLeg): Promise<T> {
        const response = leg.response;
        try {
            // Empty-body success responses (204 No Content / 205 Reset Content) have
            // no JSON to parse — calling `response.json()` on them throws. Some
            // endpoints (e.g. certain DELETEs) return 204, so short-circuit here so
            // the caller's success path runs instead of surfacing a bogus parse error.
            if (response.status === 204 || response.status === 205) {
                return undefined as T;
            }
            const contentType = response.headers.get('content-type') ?? '';
            const isJson = contentType.includes('application/json');
            let payload: unknown;
            if (isJson) {
                try {
                    payload = await leg.readBody(() => response.json());
                } catch (e) {
                    if (e instanceof TimeoutError || isAbortError(e)) {
                        // The deadline or the caller ended the read — a
                        // transport verdict, not a parse verdict.
                        throw e;
                    }
                    // JSON advertised, garbage delivered: the transport verdict and
                    // the body disagree — fail loud with the typed error carrying
                    // the status so stores' parseErrorCode/telemetry stay intact
                    // (phlix-ui-shell-011). A raw SyntaxError escaping here used to
                    // look like a client bug to every caller.
                    throw new ApiError('Invalid JSON in response body', response.status, null);
                }
            } else {
                payload = await leg.readBody(() => response.text());
            }

            if (!response.ok) {
                const message = this.extractError(payload);
                throw new ApiError(message, response.status, payload);
            }

            return payload as T;
        } finally {
            leg.settle();
        }
    }

    private extractError(payload: unknown): string {
        if (payload && typeof payload === 'object') {
            const obj = payload as Record<string, unknown>;
            const error = typeof obj['error'] === 'string' && obj['error'] !== '' ? obj['error'] : null;
            const message =
                typeof obj['message'] === 'string' && obj['message'] !== '' ? obj['message'] : null;
            const code = typeof obj['code'] === 'string' ? obj['code'] : null;

            if (error !== null && isMachineToken(error)) {
                // R12-06 split-brain: some controllers (phlix-server
                // AccountLinkController is the named offender — 'missing_identity_id',
                // 'last_sign_in_method') park a MACHINE token in the `error` slot.
                // It is never display-friendly: localize through the errors.ts
                // catalog first (the `code` slot wins, then the token itself),
                // then the human `message`, and only as a last resort the raw
                // token — an honest token beats a silent 'Request failed'.
                const localized =
                    localizeWireCode(code) ?? localizeWireCode(error);
                if (localized !== null) return localized;
                return message ?? error;
            }

            // Both human slots present ⇒ `message` wins: the estate envelope law
            // treats `error` as the debug-flavored half. Single-slot cases keep
            // whichever string the server sent.
            if (message !== null) return message;
            if (error !== null) return error;

            // Token-less envelope carrying only a registered `code` still gets
            // localized before degrading to the generic label.
            const codeOnly = localizeWireCode(code);
            if (codeOnly !== null) return codeOnly;
        }
        // S-ui-shell-04 (phlix-ui-shell-014): the generic label is catalog-
        // sourced, not an inline English literal — locale-aware consumers
        // classify by error identity (NetworkError/TimeoutError/ApiError) and
        // re-resolve `errors.*` keys through t(); the English default here stays
        // the raw-message fallback for everything else.
        return DEFAULT_MESSAGES.errors.requestFailed;
    }

    /**
     * The persisted token pair is provably dead — clear it (nothing downstream
     * should re-send dead credentials) and let the app layer sync. Fires once
     * per determinative failure, inside the single-flighted refresh body.
     */
    private expireSession(): void {
        this.tokens.clear();
        if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
            window.dispatchEvent(new CustomEvent('phlix:auth-expired'));
        }
    }

    /**
     * Expire the session unless the store's refresh token has MOVED past the
     * one this attempt consumed (M5 companion — secaudit): a sibling client
     * sharing the store already rotated the pair successfully, so this
     * attempt only LOOKED dead (its POST carried the consumed token). Wiping
     * the fresh pair would be the very spurious logout the single-flight
     * exists to prevent; the survivor's pair stands. A cleared store (null)
     * or the still-consumed token means the pair is really dead — expire.
     */
    private expireSessionUnlessRotated(consumedRefreshToken: string): void {
        const current = this.tokens.getRefreshToken();
        if (current !== null && current !== consumedRefreshToken) {
            return;
        }
        this.expireSession();
    }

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
    async refreshToken(): Promise<boolean> {
        const store = this.tokens;
        const existing = sharedRefreshInFlight.get(store);
        if (existing !== undefined) {
            return existing;
        }
        const attempt = this.performRefresh(store).finally(() => {
            sharedRefreshInFlight.delete(store);
        });
        sharedRefreshInFlight.set(store, attempt);
        return attempt;
    }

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
    private async performRefresh(store: TokenStore): Promise<boolean> {
        return resolveTokenStoreMode(store) === 'cookie'
            ? this.performCookieRefresh(store)
            : this.performBearerRefresh(store);
    }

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
    private async performCookieRefresh(store: TokenStore): Promise<boolean> {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        const refreshUrl = `${this.baseUrl}/api/v1/auth/refresh`;
        try {
            const response = await this.doFetch(refreshUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // M10 pin SHIPPED with this commit (w30L3ui BANK, deferred at
                // 9a2fdc13 as "definable with CP-016"): the leg answers to the
                // credentials policy — cookie custody `'include'` on a
                // same-origin target, never a cross-origin cookie leak.
                // Convicted by R1/R2 of cookieAuthFlow.test.ts.
                credentials: credentialsPolicy(store, refreshUrl),
                body: '{}',
                signal: controller.signal,
            });
            if (!response.ok) {
                // phlix-ui-shell-035: only a determinative answer (the 400/401
                // feature-detect rejection above, or any other 4xx) expires.
                // A 429/5xx means the server is throttling or sneezing — not
                // a verdict about the cookie pair — so the session survives,
                // this answers false, and the caller's original 401 surfaces
                // untouched (the next 401 retries the ladder naturally).
                if (!isTransientRefreshFailure(response.status)) {
                    this.expireSession();
                }
                return false;
            }
            // A rotation success IS session evidence (phlix-ui-shell-040): any
            // stale conclusive-'none' record is contradicted and dropped.
            cookieProbeNoneTargets.delete(this.probeTarget());
            return true;
        } catch {
            return false;
        } finally {
            clearTimeout(timer);
        }
    }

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
    private async performBearerRefresh(store: TokenStore): Promise<boolean> {
        const refreshToken = store.getRefreshToken();
        if (!refreshToken) {
            this.expireSession();
            return false;
        }
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        const refreshUrl = `${this.baseUrl}/api/v1/auth/refresh`;
        try {
            const response = await this.doFetch(refreshUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: credentialsPolicy(store, refreshUrl),
                body: JSON.stringify({ refresh_token: refreshToken }),
                signal: controller.signal,
            });
            if (!response.ok) {
                // phlix-ui-shell-035: 429/5xx is NOT a verdict about the pair
                // — the session survives (no expire, no event), this answers
                // false, and the caller's original 401 surfaces; the next 401
                // retries the ladder. Determinative 4xx deaths keep the
                // sibling-rotation-aware expiry.
                if (!isTransientRefreshFailure(response.status)) {
                    this.expireSessionUnlessRotated(refreshToken);
                }
                return false;
            }
            const data = (await response.json()) as {
                access_token?: string;
                refresh_token?: string;
            };
            if (typeof data.access_token !== 'string') {
                this.expireSessionUnlessRotated(refreshToken);
                return false;
            }
            store.setAccessToken(data.access_token);
            if (typeof data.refresh_token === 'string') {
                store.setRefreshToken(data.refresh_token);
            }
            return true;
        } catch {
            // Network-level failure (or our own abort) is unknown, not rejected —
            // tokens survive (see refreshToken docblock; M-UI-26 asymmetry is
            // deliberate).
            return false;
        } finally {
            clearTimeout(timer);
        }
    }

    async get<T = unknown>(endpoint: string, params?: Record<string, string>, signal?: AbortSignal): Promise<T> {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return this.request<T>('GET', endpoint + query, null, signal);
    }

    async post<T = unknown>(endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T> {
        return this.request<T>('POST', endpoint, data ?? null, signal);
    }

    // m8 (fedev review): the write verbs take the same optional `signal` as
    // get/post — cancellation of a write in flight (unmount, superseded form
    // submit) must be structurally possible, not just a read-path affordance.
    async put<T = unknown>(endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T> {
        return this.request<T>('PUT', endpoint, data ?? null, signal);
    }

    async patch<T = unknown>(endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T> {
        return this.request<T>('PATCH', endpoint, data ?? null, signal);
    }

    async delete<T = unknown>(endpoint: string, signal?: AbortSignal): Promise<T> {
        return this.request<T>('DELETE', endpoint, null, signal);
    }

    /**
     * Interactive per-item metadata match — search TMDB candidates for one item
     * (S5: `GET /api/v1/media/{id}/match/search`). All params are optional; the
     * server derives the query/year/type from the item itself when omitted. The
     * envelope (`{ results, query, type }`) is returned verbatim, with `results`
     * defended to an array so a malformed payload degrades to empty rather than
     * throwing on `.map`. A `422 metadata.tmdb_unconfigured` surfaces as an
     * `ApiError` the caller can detect with {@link isTmdbUnconfigured}.
     */
    async matchSearch(
        id: string,
        params: MatchSearchParams = {},
        signal?: AbortSignal,
    ): Promise<MatchSearchResult> {
        const query: Record<string, string> = {};
        if (params.query !== undefined && params.query !== '') query['query'] = params.query;
        if (params.year !== undefined && params.year !== '') query['year'] = String(params.year);
        if (params.type !== undefined) query['type'] = params.type;
        const res = await this.get<Partial<MatchSearchResult>>(
            `/api/v1/media/${encodeURIComponent(id)}/match/search`,
            Object.keys(query).length ? query : undefined,
            signal,
        );
        return {
            results: Array.isArray(res.results) ? res.results : [],
            query: typeof res.query === 'string' ? res.query : (params.query ?? ''),
            type: res.type === 'tv' || res.type === 'movie' ? res.type : (params.type ?? 'movie'),
            context: res.context,
        };
    }

    /**
     * Apply a chosen TMDB match to one item (S5:
     * `POST /api/v1/media/{id}/match/apply`). `type` defaults to the
     * item-derived mode server-side. Returns the re-shaped `{ item, applied }`
     * so the caller can refresh the card/detail in place. Non-2xx (400 bad
     * input, 404, 422 unconfigured/no-match, 502 TMDB unreachable) throw the
     * shared `ApiError`.
     */
    matchApply<TItem = unknown>(id: string, input: MatchApplyInput): Promise<MatchApplyResult<TItem>> {
        return this.post<MatchApplyResult<TItem>>(
            `/api/v1/media/${encodeURIComponent(id)}/match/apply`,
            input,
        );
    }

    /**
     * Mark a media item as a favorite for the authenticated user
     * (`POST /api/v1/media/{id}/favorite`). The backend persists the favorite
     * flag and returns a flat `{ message }`, which we surface verbatim. Non-2xx
     * (401 unauth, 404 unknown id) throw the shared {@link ApiError}.
     */
    addFavorite(id: string): Promise<{ message: string }> {
        return this.post<{ message: string }>(`/api/v1/media/${encodeURIComponent(id)}/favorite`);
    }

    /**
     * Remove a media item from the authenticated user's favorites
     * (`DELETE /api/v1/media/{id}/favorite`). Returns the server's flat
     * `{ message }`. Non-2xx (401, 404) throw the shared {@link ApiError}.
     */
     removeFavorite(id: string): Promise<{ message: string }> {
        return this.delete<{ message: string }>(`/api/v1/media/${encodeURIComponent(id)}/favorite`);
    }

    /**
     * Mark a media item as watched for the authenticated user
     * (`POST /api/v1/media/{id}/watched`). The server returns a flat
     * `{ message }`. Non-2xx throw the shared {@link ApiError}.
     */
    markWatched(id: string): Promise<{ message: string }> {
        return this.post<{ message: string }>(`/api/v1/media/${encodeURIComponent(id)}/watched`);
    }

    /**
     * Mark a media item as unwatched (clear watched state) for the authenticated
     * user (`POST /api/v1/media/{id}/unwatched`). The server returns a flat
     * `{ message }`. Non-2xx throw the shared {@link ApiError}.
     */
    markUnwatched(id: string): Promise<{ message: string }> {
        return this.post<{ message: string }>(`/api/v1/media/${encodeURIComponent(id)}/unwatched`);
    }

    /**
     * Delete a media item (`DELETE /api/v1/media/{id}`). Admin-only (server
     * enforces). Returns the deleted item id on success. Non-2xx throw the
     * shared {@link ApiError}.
     */
    deleteMediaItem(id: string): Promise<{ id: string }> {
        return this.delete<{ id: string }>(`/api/v1/media/${encodeURIComponent(id)}`);
    }

    /**
     * Set (or clear) the authenticated user's personal 1-10 rating for a media
     * item (`PUT /api/v1/media/{id}/rating`, body `{ rating }`). Pass `null` to
     * clear the rating. The server returns a flat `{ message }`. A non-integer /
     * out-of-range rating is a 400 → shared {@link ApiError}; 401/404 likewise.
     */
    setRating(id: string, rating: number | null): Promise<{ message: string }> {
        return this.put<{ message: string }>(
            `/api/v1/media/${encodeURIComponent(id)}/rating`,
            { rating },
        );
    }

    /**
     * Set the authenticated user's thumbs rating for a media item
     * (`PUT /api/v1/media/{id}/like`, body `{ level }`). `level` is the −2..2
     * thumbs axis (−2 strongly dislike … 0 not set … 2 love), a SEPARATE axis
     * from `rating`/`favorite`. The server returns a flat `{ message }`. A
     * non-integer / out-of-range level is a 400 → shared {@link ApiError};
     * 401/404 likewise.
     */
    setLikeLevel(id: string, level: number): Promise<{ message: string }> {
        return this.put<{ message: string }>(
            `/api/v1/media/${encodeURIComponent(id)}/like`,
            { level },
        );
    }

    /**
     * List the authenticated user's favorited media items, most-recently
     * favorited first (`GET /api/v1/users/me/favorites`). Each returned item is a
     * fully shaped {@link MediaItem} carrying its add-only `user_data` block.
     * `limit` (default server-side 50, clamped 1-100) and `offset` (default 0)
     * mirror the browse list endpoint. The `{ items, limit, offset }` envelope is
     * returned verbatim, with `items` defended to an array so a malformed payload
     * degrades to empty rather than throwing downstream.
     */
    async listFavorites(
        params: { limit?: number; offset?: number } = {},
        signal?: AbortSignal,
    ): Promise<FavoritesResult> {
        const query: Record<string, string> = {};
        if (params.limit !== undefined) query['limit'] = String(params.limit);
        if (params.offset !== undefined) query['offset'] = String(params.offset);
        const res = await this.get<Partial<FavoritesResult>>(
            '/api/v1/users/me/favorites',
            Object.keys(query).length ? query : undefined,
            signal,
        );
        return {
            items: Array.isArray(res.items) ? res.items : [],
            limit: typeof res.limit === 'number' ? res.limit : (params.limit ?? 50),
            offset: typeof res.offset === 'number' ? res.offset : (params.offset ?? 0),
        };
    }

    /**
     * List available poster candidates for one media item
     * (`GET /api/v1/media/{id}/posters`). Returns `{ candidates, current_poster_url }`
     * with `candidates` defended to an array so a malformed payload degrades
     * gracefully. A `422 metadata.tmdb_unconfigured` surfaces as an `ApiError`
     * the caller can detect with {@link isTmdbUnconfigured}.
     */
    async listPosters(id: string, signal?: AbortSignal): Promise<PosterCandidatesResponse> {
        const res = await this.get<Partial<PosterCandidatesResponse>>(
            `/api/v1/media/${encodeURIComponent(id)}/posters`,
            undefined,
            signal,
        );
        return {
            candidates: Array.isArray(res.candidates) ? res.candidates : [],
            current_poster_url:
                typeof res.current_poster_url === 'string' ? res.current_poster_url : null,
        };
    }

    /**
     * Set (or clear) the poster for one media item
     * (`PUT /api/v1/media/{id}/poster`, body `{ poster_url }`). Pass an empty
     * string to clear the poster. Returns the updated {@link MediaItem}. A
     * `422 metadata.tmdb_unconfigured` surfaces as an `ApiError` the caller
     * can detect with {@link isTmdbUnconfigured}.
     */
    setPoster(id: string, posterUrl: string): Promise<MediaItem> {
        return this.put<MediaItem>(`/api/v1/media/${encodeURIComponent(id)}/poster`, {
            poster_url: posterUrl,
        });
    }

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
    private async fetchWithRefreshRetry(
        url: string,
        buildInit: (signal: AbortSignal) => RequestInit,
    ): Promise<FetchLeg> {
        const controller = new AbortController();
        let timedOut = false;
        const timer = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, this.timeoutMs);
        try {
            let response = await this.doFetch(url, buildInit(controller.signal));

            if (response.status === 401) {
                const refreshed = await this.refreshToken();
                if (refreshed) {
                    response = await this.doFetch(url, buildInit(controller.signal));
                }
            }

            // The SPANNING deadline travels with the leg into the body read
            // (ui-shell-009 + phlix-ui-shell-012): the upload's answer is
            // consumed by handleResponse, and a server that answers then stalls
            // the stream is killed by this same timer rather than a second
            // window — so the caller's `uploading` flag is always released.
            return makeFetchLeg(response, controller, this.timeoutMs, () => {}, {
                timer,
                timedOut: () => timedOut,
            });
        } catch (e) {
            // Headers never answered — no body will be read, so the window
            // closes here.
            clearTimeout(timer);
            if (timedOut) {
                throw new TimeoutError();
            }
            // Same law as request(): only a GENUINE network failure — the
            // TypeError carrying fetch's network-message convention, or the
            // browser reporting itself offline — is relabeled NetworkError.
            if (isNetworkFailure(e)) {
                throw new NetworkError();
            }
            throw e;
        }
    }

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
    async postFormData(endpoint: string, body: FormData): Promise<unknown> {
        const uploadUrl = `${this.baseUrl}${endpoint}`;
        const build = (signal: AbortSignal): RequestInit => {
            const headers: Record<string, string> = {
                ...defaultHeaders,
                ...this.instanceHeaders,
            };
            const token = this.tokens.getAccessToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            // NOTE: NOT setting Content-Type — browser must set it with boundary for multipart/form-data
            return {
                method: 'POST',
                headers,
                credentials: credentialsPolicy(this.tokens, uploadUrl),
                body,
                signal,
            };
        };
        const leg = await this.fetchWithRefreshRetry(uploadUrl, build);
        return this.handleResponse<unknown>(leg);
    }

    /**
     * Upload the authenticated user's avatar image (`POST /api/v1/users/me/avatar`).
     * The server returns `{ avatar_url }`. Non-2xx throws the shared {@link ApiError};
     * a 2xx whose `avatar_url` is not string-shaped is rejected by the same shared
     * validator ({@link musicStr}) every other boundary in this file narrows
     * through — the declared shape is minted here, never asserted by a cast
     * (phlix-ui-shell-033). Unknown extra fields ride along, as they always did.
     */
    async uploadAvatar(file: File): Promise<{ avatar_url: string }> {
        const formData = new FormData();
        formData.append('avatar', file);
        const raw = await this.postFormData('/api/v1/users/me/avatar', formData);
        const fields = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
        const avatarUrl = musicStr(fields['avatar_url']);
        if (avatarUrl === null) {
            throw new ApiError('Malformed avatar upload response: missing avatar_url', 200, raw);
        }
        return { ...fields, avatar_url: avatarUrl };
    }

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
    async deleteAvatar(): Promise<void> {
        const avatarUrl = `${this.baseUrl}/api/v1/users/me/avatar`;
        const build = (signal: AbortSignal): RequestInit => {
            const headers: Record<string, string> = {
                ...defaultHeaders,
                ...this.instanceHeaders,
            };
            const token = this.tokens.getAccessToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            return {
                method: 'DELETE',
                headers,
                credentials: credentialsPolicy(this.tokens, avatarUrl),
                signal,
            };
        };
        const leg = await this.fetchWithRefreshRetry(avatarUrl, build);
        await this.handleResponse<void>(leg);
    }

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
    async probeCookieSession(): Promise<CookieSessionVerdict> {
        if (resolveTokenStoreMode(this.tokens) !== 'cookie') {
            return 'none';
        }
        const target = `${this.baseUrl}/api/v1/auth/me`;
        const existing = cookieProbeByTarget.get(target);
        if (existing !== undefined) {
            return existing;
        }
        const attempt = this.performCookieProbe(target).then((verdict) => {
            if (verdict === 'unreachable') {
                cookieProbeByTarget.delete(target);
            } else if (verdict === 'none') {
                // phlix-ui-shell-040: conclusive absence becomes ladder-blocking
                // evidence (a later 'session', a 2xx on the target, a successful
                // rotation, or resetCookieSessionProbe erases it).
                rememberNoneEvidence(target);
            } else {
                cookieProbeNoneTargets.delete(target);
            }
            return verdict;
        });
        rememberProbeMemo(target, attempt);
        return attempt;
    }

    /** One probe round-trip; answers the three-valued verdict, never rejects. */
    private async performCookieProbe(target: string): Promise<CookieSessionVerdict> {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        try {
            const response = await this.doFetch(target, {
                method: 'GET',
                headers: { ...defaultHeaders, ...this.instanceHeaders },
                credentials: credentialsPolicy(this.tokens, target),
                signal: controller.signal,
            });
            if (response.ok) return 'session';
            if (response.status === 401 || response.status === 403) return 'none';
            return 'unreachable';
        } catch {
            return 'unreachable';
        } finally {
            clearTimeout(timer);
        }
    }

    isLoggedIn(): boolean {
        return this.tokens.getAccessToken() !== null;
    }

    async getCurrentUser(): Promise<AuthUser> {
        const raw = await this.get<{ user?: unknown }>('/api/v1/auth/me');
        const user = raw?.user;
        // Fail loud on a non-conforming 200 (a hub-relay proxy can answer `{}` —
        // previously this threw an opaque `TypeError: Cannot read 'is_admin' of
        // undefined`; ApiError keeps the store's parseErrorCode/logout path intact).
        if (!user || typeof user !== 'object') {
            throw new ApiError('Malformed /auth/me response: missing user object', 200, raw);
        }
        const fields = user as Record<string, unknown>;
        // phlix-ui-shell-033: the remaining declared fields go through the SAME
        // shared validators as every other boundary here. `id` is the one required
        // string on AuthUser, so a non-conforming one fails loud exactly like the
        // envelope guard above; the optional ones narrow through musicStr instead
        // of riding the old blind `user as AuthUser` cast. Unknown extra fields
        // still ride along (the index signature is part of the contract).
        const id = musicStr(fields['id']);
        if (id === null) {
            throw new ApiError('Malformed /auth/me response: user.id is not a string', 200, raw);
        }
        return {
            ...fields,
            id,
            email: musicStr(fields['email']) ?? undefined,
            username: musicStr(fields['username']) ?? undefined,
            name: musicStr(fields['name']) ?? undefined,
            avatar_url: musicStr(fields['avatar_url']),
            is_admin: normalizeBool(fields['is_admin']),
        };
    }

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
    async searchByMarker(
        type: 'intro' | 'outro' | 'credits' | 'ad',
        positionMs: number,
        aroundSec = 30,
        limit = 20,
        signal?: AbortSignal,
    ): Promise<{ items: MediaItem[]; marker_type: string; around: number; position: number }> {
        const params: Record<string, string> = {
            type,
            position: String(positionMs),
            around: String(aroundSec),
            limit: String(limit),
        };
        // phlix-ui-shell-033: the old body was a bare `return this.get(...)` — the
        // declared envelope was a contextual type argument, i.e. a blind cast of
        // whatever JSON arrived. The envelope now goes through the same shared
        // validators as every other seam in this file (musicStr/musicNum + an
        // Array.isArray gate on `items`), and a malformed 200 fails loud with an
        // ApiError(…, 200) like {@link getCurrentUser} rather than shipping junk
        // typed as truth. Item rows pass through shaped-by-the-server, exactly as
        // {@link listFavorites} already does for its MediaItem rows.
        const raw = await this.get<Record<string, unknown> | null>(
            '/api/v1/media/search/by-marker',
            params,
            signal,
        );
        const fields = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
        const markerType = musicStr(fields['marker_type']);
        const around = musicNum(fields['around']);
        const position = musicNum(fields['position']);
        if (
            !Array.isArray(fields['items']) ||
            markerType === null ||
            around === null ||
            position === null
        ) {
            throw new ApiError(
                'Malformed /media/search/by-marker response: expected { items, marker_type, around, position }',
                200,
                raw,
            );
        }
        return { items: fields['items'] as MediaItem[], marker_type: markerType, around, position };
    }

    /**
     * Get trickplay (sprite preview) data for a media item.
     *
     * Calls `GET /api/v1/media/{id}/trickplay`. Returns the sprite sheet URL and
     * timeline mapping for thumbnail previews during scrubbing.
     *
     * @param id Media item ID
     * @param signal Optional AbortSignal to cancel the request
     */
    async getTrickplay(id: string, signal?: AbortSignal): Promise<{
        sprite_url: string | null;
        timeline: Array<{ seconds: number; frame: number }>;
    }> {
        return this.get(`/api/v1/media/${encodeURIComponent(id)}/trickplay`, undefined, signal);
    }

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
    async getTrailers(id: string, signal?: AbortSignal): Promise<TrailersResponse> {
        const raw = await this.get<Partial<TrailersResponse>>(
            `/api/v1/media/${encodeURIComponent(id)}/trailers`,
            undefined,
            signal,
        );
        const rows = Array.isArray(raw?.trailers) ? raw.trailers : [];
        return {
            trailers: rows.map((row) => normalizeTrailerEntry(row)),
            count: typeof raw?.count === 'number' ? raw.count : rows.length,
        };
    }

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
    async createPlaylist(name: string, libraryId: string): Promise<{ id: string; name: string }> {
        const raw = await this.post<{ collection?: unknown }>('/api/v1/playlists', {
            name,
            library_id: libraryId,
        });
        const collection = raw?.collection;
        if (!collection || typeof collection !== 'object') {
            throw new ApiError(
                'Malformed /api/v1/playlists response: missing collection object',
                200,
                raw,
            );
        }
        const fields = collection as Record<string, unknown>;
        if (typeof fields['id'] !== 'string' || fields['id'] === '') {
            throw new ApiError(
                'Malformed /api/v1/playlists response: collection has no usable id',
                200,
                raw,
            );
        }
        return { id: fields['id'], name: typeof fields['name'] === 'string' ? fields['name'] : name };
    }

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
     addToPlaylist(playlistId: string, mediaId: string): Promise<{ message: string }> {
         return this.post<{ message: string }>(
             `/api/v1/collections/${encodeURIComponent(playlistId)}/items/${encodeURIComponent(mediaId)}`,
         );
     }

    /**
     * R13-01 — the member-facing playlist surface (a playlist IS a collection;
     * server `CollectionController`, routes grouped under `[AuthMiddleware]`
     * since the Option-A ownership model). Visibility: `GET /api/v1/collections`
     * returns rows the actor owns plus legacy `created_by = NULL` rows; the
     * write handlers enforce `created_by === actor` (or admin) with a
     * byte-identical 404 on a miss.
     */
    getPlaylists(signal?: AbortSignal): Promise<PlaylistSummary[]> {
        return this.get<{ collections?: unknown }>('/api/v1/collections', undefined, signal).then(
            (raw) => (Array.isArray(raw?.collections) ? raw.collections : []).flatMap(parsePlaylistRow),
        );
    }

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
    getPlaylist(id: string, signal?: AbortSignal): Promise<PlaylistDetail> {
        return this.get<{ collection?: unknown; items?: unknown; total?: unknown }>(
            `/api/v1/collections/${encodeURIComponent(id)}`,
            undefined,
            signal,
        ).then((raw) => {
            const collection = parsePlaylistRow(raw?.collection)[0];
            if (!collection) {
                throw new ApiError(
                    'Malformed /api/v1/collections/{id} response: missing collection object',
                    200,
                    raw,
                );
            }
            const items = Array.isArray(raw?.items) ? raw.items.flatMap(parsePlaylistMediaRow) : [];
            return {
                collection,
                items,
                total: typeof raw?.total === 'number' ? raw.total : items.length,
            };
        });
    }

    /**
     * Remove one media item from a playlist the actor manages
     * (`DELETE /api/v1/collections/{id}/items/{mediaItemId}`).
     * Non-2xx throws the shared {@link ApiError}.
     */
    removeFromPlaylist(playlistId: string, mediaId: string): Promise<{ message: string }> {
        return this.delete<{ message: string }>(
            `/api/v1/collections/${encodeURIComponent(playlistId)}/items/${encodeURIComponent(mediaId)}`,
        );
    }

    /**
     * Delete an entire playlist the actor manages
     * (`DELETE /api/v1/collections/{id}`). R13-10: this is also the UNDO leg of
     * the two-leg create-and-add flow — when leg 2 (`addToPlaylist`) fails the
     * freshly created empty playlist is a stray artifact the picker offers to
     * clean up through this call. Non-2xx throws the shared {@link ApiError}.
     */
    deletePlaylist(id: string): Promise<{ message?: string }> {
        return this.delete<{ message?: string }>(`/api/v1/collections/${encodeURIComponent(id)}`);
    }

    /**
     * Get a download URL for a media item (`GET /api/v1/media/{id}/download`).
     * Returns `{ url: string }`. Non-2xx throws the shared {@link ApiError}.
     */
    getDownloadUrl(id: string): Promise<{ url: string }> {
        return this.get<{ url: string }>(`/api/v1/media/${encodeURIComponent(id)}/download`);
    }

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
        missing_episodes: Array<{ episode_number: number }>;
    }> {
        return this.get<{
            total_expected?: number;
            total_existing?: number;
            missing_episodes: Array<{ episode_number: number }>;
        }>(`/api/v1/media/${encodeURIComponent(id)}/missing-episodes`);
    }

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
    shufflePlay(id: string): Promise<{ shuffled_ids: string[]; mode: 'single' | 'shuffle' }> {
        return this.post<{ shuffled_ids: string[]; mode: 'single' | 'shuffle' }>('/api/v1/shuffle', { media_id: id });
    }

    /**
     * Update metadata fields for a media item
     * (`PATCH /api/v1/media/{id}/metadata`, body is a partial media item).
     * Returns the updated media item. Non-2xx throws the shared {@link ApiError}.
     */
    updateMetadata(id: string, metadata: Record<string, unknown>): Promise<MediaItem> {
        return this.patch<MediaItem>(`/api/v1/media/${encodeURIComponent(id)}/metadata`, metadata);
    }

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
    async searchSubtitles(id: string, langs: string[], signal?: AbortSignal): Promise<SubtitleCandidate[]> {
        const lang = langs.filter((l) => l && l.trim() !== '').join(',');
        const params = lang !== '' ? { lang } : undefined;
        const res = await this.get<{ candidates?: unknown }>(
            `/api/v1/media/${encodeURIComponent(id)}/subtitles/search`,
            params,
            signal,
        );
        return Array.isArray(res.candidates) ? res.candidates.map(normalizeSubtitleCandidate) : [];
    }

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
    downloadSubtitle(id: string, payload: SubtitleDownloadPayload): Promise<SubtitleDownloadResult> {
        return this.post<SubtitleDownloadResult>(
            `/api/v1/media/${encodeURIComponent(id)}/subtitles/download`,
            payload,
        );
    }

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
    async listArtists(
        params: MusicPageParams = {},
        signal?: AbortSignal,
    ): Promise<MusicArtistsResult> {
        const query = musicPageQuery(params);
        const res = await this.get<{ artists?: unknown; total?: unknown; limit?: unknown; offset?: unknown }>(
            '/api/v1/music/artists',
            Object.keys(query).length ? query : undefined,
            signal,
        );
        const raw = Array.isArray(res.artists) ? res.artists : [];
        return { artists: raw.map(normalizeMusicArtist), ...musicPageMeta(res, raw.length, params) };
    }

    /**
     * Fetch one artist by name (`GET /api/v1/music/artist?name=` — the server
     * keys artists by name, so `mbid` here is the artist name; S240 promoted this
     * to a query-param rail alongside the legacy `/music/artists/{mbid}` path).
     * Returns a normalized {@link MusicArtist}. A non-2xx (404 unknown artist)
     * throws the shared {@link ApiError}.
     */
    async getArtist(mbid: string, signal?: AbortSignal): Promise<MusicArtist> {
        const res = await this.get<{ artist?: unknown }>(
            `/api/v1/music/artist?name=${encodeURIComponent(mbid)}`,
            undefined,
            signal,
        );
        return normalizeMusicArtist(res.artist);
    }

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
    async listAlbums(
        params: MusicPageParams & { artist?: string } = {},
        signal?: AbortSignal,
    ): Promise<MusicAlbumsResult> {
        const query = musicPageQuery(params);
        if (params.artist !== undefined && params.artist !== '') {
            query['artist'] = params.artist;
        }
        const res = await this.get<{
            albums?: unknown; total?: unknown; limit?: unknown; offset?: unknown; artist?: unknown;
        }>(
            '/api/v1/music/albums',
            Object.keys(query).length ? query : undefined,
            signal,
        );
        const raw = Array.isArray(res.albums) ? res.albums : [];
        return {
            albums: raw.map(normalizeMusicAlbum),
            ...musicPageMeta(res, raw.length, params),
            artist: musicStr(res.artist),
        };
    }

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
    async getAlbum(title: string, artist?: string, signal?: AbortSignal): Promise<MusicAlbum> {
        const disambiguate = artist !== undefined && artist !== '' ? `&artist=${encodeURIComponent(artist)}` : '';
        const res = await this.get<{ album?: unknown }>(
            `/api/v1/music/album?name=${encodeURIComponent(title)}${disambiguate}`,
            undefined,
            signal,
        );
        return normalizeMusicAlbum(res.album);
    }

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
    async listTracks(
        params: MusicPageParams = {},
        signal?: AbortSignal,
    ): Promise<MusicTracksResult> {
        const query = musicPageQuery(params);
        const res = await this.get<{ tracks?: unknown; total?: unknown; limit?: unknown; offset?: unknown }>(
            '/api/v1/music/tracks',
            Object.keys(query).length ? query : undefined,
            signal,
        );
        const raw = Array.isArray(res.tracks) ? res.tracks : [];
        return { tracks: raw.map(normalizeMusicTrack), ...musicPageMeta(res, raw.length, params) };
    }

    /**
     * Fetch one track by id (`GET /api/v1/music/tracks/{id}` → `{ track }`).
     * Unlike the raw items embedded in an album, this formatted track carries a
     * server-minted signed `stream_url`, so `useMusicPlayer` calls it to resolve
     * a playable URL for tracks browsed via the album fast-path. Returns a
     * normalized {@link MusicTrack}; a non-2xx (404 unknown track) throws the
     * shared {@link ApiError}.
     */
    async getTrack(id: string, signal?: AbortSignal): Promise<MusicTrack> {
        const res = await this.get<{ track?: unknown }>(
            `/api/v1/music/tracks/${encodeURIComponent(id)}`,
            undefined,
            signal,
        );
        return normalizeMusicTrack(res.track);
    }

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
    logout(redirect = true): Promise<void> {
        // S-ui-once-35 (phlix-ui-once-004): the boot probe memo (§4.3(1)) is
        // evidence about THIS cookie; the cookie is ending right here, so the
        // evidence dies first — synchronously, before even the local teardown,
        // so no re-entrant probe can ride a verdict learned pre-revocation.
        // Bearer custody pays nothing (the memo is cookie-keyed; clearing an
        // empty map is inert). The login twin of this seam is the store's
        // setTokens(); tests may call resetCookieSessionProbe() directly.
        resetCookieSessionProbe();
        // ui-once-002: the leg must know WHO is logging out, and on a bearer
        // boot the identity IS the access token the clear below erases — so
        // it is captured first and rides the fire-and-forget leg.
        const bearerToken = this.tokens.getAccessToken();
        this.tokens.clear();
        if (resolveTokenStoreMode(this.tokens) !== 'cookie') {
            // Bearer custody: the server leg fires best-effort WITHOUT await —
            // the pinned synchronous-redirect timing is untouched — and
            // `keepalive` is what carries it across the navigation (S-once-002;
            // the old "nothing to revoke server-side" premise is convicted by
            // finding ui-once-002 and corrected in the docblock above).
            this.fireBearerLogoutLeg(bearerToken);
            if (redirect && typeof window !== 'undefined') {
                window.location.href = this.loginPath;
            }
            return Promise.resolve();
        }
        return this.postLogoutClear().then(() => {
            if (redirect && typeof window !== 'undefined') {
                window.location.href = this.loginPath;
            }
        });
    }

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
    private fireBearerLogoutLeg(token: string | null): void {
        const logoutUrl = `${this.baseUrl}/api/v1/auth/logout`;
        const headers: Record<string, string> = { ...defaultHeaders, ...this.instanceHeaders };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        try {
            void Promise.resolve(
                this.doFetch(logoutUrl, {
                    method: 'POST',
                    // No Content-Type — the leg carries no body; the token
                    // captured pre-clear is the credential (§4.3: same
                    // no-body law as the cookie arm).
                    headers,
                    credentials: credentialsPolicy(this.tokens, logoutUrl),
                    // The endpoint answers 302 → /login (unreleased CP-003
                    // shape); chasing it would fetch a login page nobody
                    // renders.
                    redirect: 'manual',
                    keepalive: true,
                }),
            )
                .then((response) => {
                    // The verdict is irrelevant — but a body the platform
                    // hands back must be released, never parsed.
                    void response;
                })
                .catch((err) => {
                    console.error(
                        '[phlix-ui] logout: the bearer session-teardown POST did not land — ' +
                            'the local teardown is complete and the redirect already fired, but ' +
                            'the JWT revocation watermark and the device-session rows may still ' +
                            'be live on a too-old or unreachable server.',
                        err,
                    );
                });
        } catch {
            // A fetch seam that throws SYNCHRONOUSLY (a stubbed global, a
            // dead transport) must not reach the caller's teardown — this
            // leg is fire-and-forget by contract, and `logout()` has already
            // done everything it owes the user.
        }
    }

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
    private async postLogoutClear(): Promise<void> {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        const logoutUrl = `${this.baseUrl}/api/v1/auth/logout`;
        try {
            await this.doFetch(logoutUrl, {
                method: 'POST',
                // Device identity headers ride as on the other auth legs; no
                // Content-Type — the leg carries no body (§4.3: the cookie IS
                // the credential).
                headers: { ...defaultHeaders, ...this.instanceHeaders },
                credentials: credentialsPolicy(this.tokens, logoutUrl),
                // The endpoint answers 302 → /login (unreleased CP-003 shape);
                // chasing the redirect would fetch a login page nobody renders.
                redirect: 'manual',
                signal: controller.signal,
            });
        } catch (err) {
            // ui-shell-011: ANNOUNCED, not swallowed. The local teardown already
            // happened and a too-old or unreachable server simply never learns
            // about the logout — the cookies expire on their own TTL — but
            // "never learns" is precisely the phantom sign-out the finding names
            // (and the cookie session can resurrect on the next boot's probe), so
            // the failure is voiced once. Still resolves: surfacing must never
            // strand the user on a page that looks logged-in.
            console.error(
                '[phlix-ui] logout: the server-side session-clear POST did not land — the ' +
                    'local teardown is complete and the redirect still fires, but the HttpOnly ' +
                    'cookie session may still be active on a too-old or unreachable server ' +
                    'until its own TTL expires.',
                err,
            );
        } finally {
            clearTimeout(timer);
        }
    }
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
export function getApi(config: ApiClientOptions = {}): ApiClient {
    return new ApiClient(config);
}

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
export const api = new ApiClient();
