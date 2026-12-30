/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { watch, type WatchStopHandle } from 'vue';
import { getActivePinia } from 'pinia';
import type { MediaItem } from '../types/media-item';
import { useProfileStore } from '../stores/useProfileStore';
import { useServerStore } from '../stores/useServerStore';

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
export const MEDIA_CACHE_TTL_MS = 60_000; // 60 seconds

/**
 * Hard ceiling on live cache entries (finding ui-shell-020). The key space is
 * server-scope × media-id, so a long session browsing across paired servers
 * accumulates entries faster than the 60s TTL can reclaim them; a sweep-only
 * design is NOT a bound. The cap makes growth bounded by construction: a
 * realistic working set (titles open in one session) is well under 128, and
 * every superseded entry beyond that is evicted oldest-`ts`-first. Mirrors the
 * `MAX_CACHE_ENTRIES` write-time prune law of `src/api/index-buckets.ts`.
 */
export const MEDIA_CACHE_MAX_ENTRIES = 128;

const mediaItemCache = new Map<string, CachedMediaItem>();
export { mediaItemCache };

/**
 * Write-time prune: drop TTL-expired entries (relative to the `now` the next
 * write is stamped with), then evict the OLDEST `ts` (ties fall to insertion
 * order via Map iteration) until room remains for one more set. Runs before
 * every `mediaItemCache.set`, so the map never exceeds MEDIA_CACHE_MAX_ENTRIES.
 */
function pruneCache(now: number): void {
  for (const [key, entry] of mediaItemCache) {
    if (now - entry.ts >= MEDIA_CACHE_TTL_MS) {
      mediaItemCache.delete(key);
    }
  }
  while (mediaItemCache.size >= MEDIA_CACHE_MAX_ENTRIES) {
    let oldestKey: string | null = null;
    let oldestTs = Number.POSITIVE_INFINITY;
    for (const [key, entry] of mediaItemCache) {
      if (entry.ts < oldestTs) {
        oldestTs = entry.ts;
        oldestKey = key;
      }
    }
    if (oldestKey === null) {
      break;
    }
    mediaItemCache.delete(oldestKey);
  }
}

/**
 * The profile store instance the epoch watcher is currently attached to, or null while
 * unbound. Re-binding only happens when a DIFFERENT store instance appears (test files
 * create a fresh pinia per suite); the same store reuses the existing watcher.
 */
let boundProfileStore: ReturnType<typeof useProfileStore> | null = null;
/** Stop-handle for the epoch watcher so a re-bind detaches the stale one. */
let stopEpochWatch: WatchStopHandle | null = null;

/**
 * Lazily attach the profile-epoch invalidation watcher (pages-002). Safe outside any
 * pinia context: without an active pinia there is no profile store to watch and no
 * cross-profile state can exist, so the cache simply stays unbound.
 */
function bindProfileScope(): void {
  if (getActivePinia() == null) {
    return;
  }
  const profiles = useProfileStore();
  if (profiles === boundProfileStore) {
    return;
  }
  stopEpochWatch?.();
  boundProfileStore = profiles;
  stopEpochWatch = watch(
    () => profiles.epoch,
    () => {
      mediaItemCache.clear();
    },
  );
}

/** Return the raw cache entry (fresh OR stale) for `id`, or `undefined` if absent. */
/**
 * Server-scope the key (finding phlix-ui-shell-005): the same lookup under two
 * paired servers must not share entries. A NUL separator cannot occur in a
 * server id (UUID) or a media id, so the composite is collision-free; with no
 * active pinia (bare unit context) the scope is the '' bucket. A response that
 * lands after a switch writes under the CURRENT scope rather than the request's
 * own — bounded harm: media ids are per-server UUIDs, so the misplaced entry is
 * simply never read back, and clearMediaItemCache() drops everything.
 */
function scopedKey(id: string): string {
  const scope = getActivePinia() == null ? '' : (useServerStore().currentServerId ?? '');
  return `${scope}\u0000${id}`;
}

export function getMediaItemCacheEntry(id: string): CachedMediaItem | undefined {
  bindProfileScope();
  return mediaItemCache.get(scopedKey(id));
}

/** True when `entry` exists and is younger than the TTL relative to `now`. */
export function isMediaItemCacheFresh(
  entry: CachedMediaItem | undefined,
  now: number = Date.now(),
): boolean {
  return entry !== undefined && now - entry.ts < MEDIA_CACHE_TTL_MS;
}

/**
 * Store/refresh `item` under `id`, stamping the cache time (`ts`). Every write
 * first runs the TTL sweep + cap eviction (`pruneCache`) relative to `ts` — the
 * write's own cache-time, so the sweep agrees with the freshness law the entry
 * will be read under — so expired entries are physically removed at write time
 * and the map never exceeds MEDIA_CACHE_MAX_ENTRIES.
 */
export function cacheMediaItem(id: string, item: MediaItem, ts: number = Date.now()): void {
  bindProfileScope();
  pruneCache(ts);
  mediaItemCache.set(scopedKey(id), { item, ts });
}

/**
 * Clear the entire cache. Primarily for test isolation (the singleton persists across
 * tests in a file) and for explicit invalidation (e.g. on logout / server switch).
 */
export function clearMediaItemCache(): void {
  bindProfileScope();
  mediaItemCache.clear();
}
