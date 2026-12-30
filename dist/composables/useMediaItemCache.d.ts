/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { MediaItem } from '../types/media-item';
/**
 * Shared stale-while-revalidate (SWR) cache for single media items (UI-2.1, finding U-N2).
 *
 * A genuinely module-level `Map<id, { item, ts }>` that survives page remounts across the
 * whole SPA session, so `browse → detail → player → back → detail` all hit ONE cache.
 *
 * IMPORTANT: this lives in its own module (not inside a component's `<script setup>`).
 * A `const map = new Map()` written at the top of `<script setup>` is compiled into the
 * component's `setup()` function and is therefore recreated on every mount — it is
 * per-instance, NOT module-level, so it caches nothing across route navigations (each
 * route change remounts the page with a fresh empty map). Extracting the cache here makes
 * it a real process-lifetime singleton shared by MediaDetailPage and PlayerPage.
 *
 * Semantics (identical for every consumer):
 *  - Fresh entry (age < TTL): render it instantly, NO network request.
 *  - Miss / stale entry: fetch, then re-cache (a stale entry may still be shown first).
 *  - Refresh fetch fails: serve the stale entry as a fallback (don't error out).
 *
 * Lifetime = the SPA session, but growth is bounded BY CONSTRUCTION (finding
 * ui-shell-020, step S-shell-019): every write first sweeps TTL-expired entries and,
 * if the map is still at the cap, evicts the oldest-`ts` entries — the same write-time
 * prune law as `src/api/index-buckets.ts`. A sweep-only design is NOT a bound (a long
 * session opening new titles regenerates fresh keys faster than the 60s TTL reclaims
 * them), so the hard ceiling MEDIA_CACHE_MAX_ENTRIES makes growth bounded. UI-2.2
 * covers unbounded-growth concerns for the separate list-store cache.
 *
 * Profile scope (finding phlix-ui-pages-002, step S-ui-pages-11): `user_data` inside each
 * cached item is PER-PROFILE state (favorite / rating / like_level / watched), so the
 * cache must never outlive a profile switch. This module mirrors the S82 epoch law of
 * `useUserItemDataStore`: the first cache touch (bind-on-use, lazy because the pinia
 * instance may not exist at import time) attaches a watcher on `useProfileStore().epoch`
 * that clears the whole map whenever the active profile changes. Binding at module scope
 * covers every consumer — MediaDetailPage, PlayerPage and PlaylistDetailPage alike —
 * without any page having to remember to invalidate, and without changing the exported
 * function signatures (source-compatible for all call sites).
 */
export interface CachedMediaItem {
    /** The cached media item payload as returned by `GET /api/v1/media/:id`. */
    item: MediaItem;
    /** `Date.now()` at cache time — used to compute freshness against the TTL. */
    ts: number;
}
/** How long a cached item is considered fresh (no background refresh needed). */
export declare const MEDIA_CACHE_TTL_MS = 60000;
/**
 * Hard ceiling on live cache entries (finding ui-shell-020). The key space is
 * server-scope × media-id, so a long session browsing across paired servers
 * accumulates entries faster than the 60s TTL can reclaim them; a sweep-only
 * design is NOT a bound. The cap makes growth bounded by construction: a
 * realistic working set (titles open in one session) is well under 128, and
 * every superseded entry beyond that is evicted oldest-`ts`-first. Mirrors the
 * `MAX_CACHE_ENTRIES` write-time prune law of `src/api/index-buckets.ts`.
 */
export declare const MEDIA_CACHE_MAX_ENTRIES = 128;
declare const mediaItemCache: Map<string, CachedMediaItem>;
export { mediaItemCache };
export declare function getMediaItemCacheEntry(id: string): CachedMediaItem | undefined;
/** True when `entry` exists and is younger than the TTL relative to `now`. */
export declare function isMediaItemCacheFresh(entry: CachedMediaItem | undefined, now?: number): boolean;
/**
 * Store/refresh `item` under `id`, stamping the cache time (`ts`). Every write
 * first runs the TTL sweep + cap eviction (`pruneCache`) relative to `ts` — the
 * write's own cache-time, so the sweep agrees with the freshness law the entry
 * will be read under — so expired entries are physically removed at write time
 * and the map never exceeds MEDIA_CACHE_MAX_ENTRIES.
 */
export declare function cacheMediaItem(id: string, item: MediaItem, ts?: number): void;
/**
 * Clear the entire cache. Primarily for test isolation (the singleton persists across
 * tests in a file) and for explicit invalidation (e.g. on logout / server switch).
 */
export declare function clearMediaItemCache(): void;
