/**
 * Index buckets — cache-keyed fetch of the A–Z jump-index buckets for a library field/order.
 *
 * The module cache is BOUNDED (phlix-ui-pages-041, cured in S-ui-pages-13): every write sweeps
 * TTL-expired entries and enforces MAX_CACHE_ENTRIES by evicting the oldest
 * `ts` first. The cache key includes the request's `apiBase` as its first
 * element, so two servers that collide on a `libraryId` string can never
 * cross-serve bucket data. Failures are DISCRETE outcomes, never the old
 * empty-masquerade: a fetch failure returns a signature-compatible result
 * carrying `error: true` (a retryable marker — `buckets: []` under it does
 * NOT mean "genuinely empty library"), and a caller cancellation carries
 * `aborted: true`. Neither marker is ever written to the cache, so a bad
 * answer cannot poison a TTL window; the next call retries.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ApiClient } from './client';

export interface IndexBucket {
  key: string;
  label: string;
  offset: number;
  count: number;
  ariaLabel?: string;
}

export interface MediaIndexResponse {
  field: string;
  buckets: IndexBucket[];
  total: number;
}

/**
 * Result of {@link fetchIndexBuckets}. On success `error`/`aborted` are
 * absent. The optional flags make failure and cancellation DISCRIMINABLE
 * from a genuinely empty library (phlix-ui-pages-041) while keeping every
 * existing field access (`result.buckets`, `result.total`, `result.field`)
 * signature-compatible — a page that ignores the flags behaves exactly as
 * before, a page that cares can surface a retry affordance.
 */
export interface IndexBucketsResult {
  field: string;
  buckets: IndexBucket[];
  total: number;
  /**
   * The fetch failed (network / HTTP status / timeout). `buckets: []` here
   * is a retryable marker, NOT an empty library. Never cached.
   */
  error?: true;
  /**
   * The caller's signal aborted this request (a superseded query — the
   * caller has since issued a newer one). Neither a failure nor an answer;
   * never cached.
   */
  aborted?: true;
}

interface CacheEntry {
  data: { field: string; buckets: IndexBucket[]; total: number };
  ts: number;
}

const CACHE_TTL = 300_000;

export { CACHE_TTL };

/**
 * Hard ceiling on live cache entries (phlix-ui-pages-041). The key space is
 * combinatorial — libraryId × field × order × search × genres × actors ×
 * studios × ratings × year-range × match × topLevel — so a long hub session
 * touching new filter permutations regenerates fresh keys faster than the
 * 5-minute TTL can reclaim them; a sweep-only design is NOT a bound. The cap
 * makes growth bounded by construction: an active jump-rail working set is
 * (current library × ~6 indexable fields × a few live filter combos) — well
 * under 64 — while every superseded permutation beyond that is evicted
 * oldest-`ts`-first. Sized generously above that estimate at negligible cost
 * (each entry is a small bucket array).
 */
const MAX_CACHE_ENTRIES = 64;

export { MAX_CACHE_ENTRIES };

const cache = new Map<string, CacheEntry>();
export { cache };

/**
 * Write-time prune: drop TTL-expired entries, then evict the OLDEST `ts`
 * (earliest completed fetch; ties fall to insertion order via Map iteration)
 * until room remains for one more set. Runs before every `cache.set`, so the
 * map never exceeds MAX_CACHE_ENTRIES.
 */
function pruneCache(now: number): void {
  for (const [key, entry] of cache) {
    if (now - entry.ts >= CACHE_TTL) {
      cache.delete(key);
    }
  }
  while (cache.size >= MAX_CACHE_ENTRIES) {
    let oldestKey: string | null = null;
    let oldestTs = Number.POSITIVE_INFINITY;
    for (const [key, entry] of cache) {
      if (entry.ts < oldestTs) {
        oldestTs = entry.ts;
        oldestKey = key;
      }
    }
    if (oldestKey === null) {
      break;
    }
    cache.delete(oldestKey);
  }
}

/**
 * Cache key MUST include every param that changes the returned buckets —
 * most importantly the `apiBase` the buckets were fetched FROM (two servers
 * colliding on a `libraryId` string must never cross-serve, phlix-ui-pages-
 * 041), then `field` and `order`, plus the active filters. Keying on
 * `libraryId` alone (the old bug) meant changing the sort (name → year → genre…)
 * returned the previously-cached buckets, so the jump rail never updated.
 */
function cacheKey(apiBase: string, params: {
  field: string;
  order?: string;
  libraryId?: string;
  query?: string;
  genres?: string[];
  yearMin?: number;
  yearMax?: number;
  ratings?: number[];
  actors?: string[];
  studios?: string[];
  match?: string;
  topLevel?: boolean;
}): string {
  return JSON.stringify([
    apiBase,
    params.libraryId ?? '',
    params.field,
    params.order ?? '',
    params.query ?? '',
    params.genres ?? [],
    params.ratings ?? [],
    params.actors ?? [],
    params.studios ?? [],
    params.yearMin ?? '',
    params.yearMax ?? '',
    params.match ?? '',
    params.topLevel ? 1 : 0,
  ]);
}

/**
 * Duck-typed AbortError check: DOMException is not reliably `instanceof
 * Error` across engines, so match the web-standard `name` tag rather than
 * the class. Only inspects — never throws.
 */
function isAbortError(err: unknown): boolean {
  return (
    typeof err === 'object'
    && err !== null
    && 'name' in err
    && (err as { name?: unknown }).name === 'AbortError'
  );
}

async function apiFetch(
  apiBase: string,
  params: {
    field: string;
    order?: string;
    libraryId?: string;
    query?: string;
    genres?: string[];
    yearMin?: number;
    yearMax?: number;
    ratings?: number[];
    actors?: string[];
    studios?: string[];
    match?: string;
    topLevel?: boolean;
  },
  signal?: AbortSignal,
): Promise<{ field: string; buckets: IndexBucket[]; total: number }> {
  const client = new ApiClient({ baseUrl: apiBase });

  // Multi-value filters are appended with `sp.append`, NOT written into a
  // `Record<string, string>`: `forEach((g) => query['genres[]'] = g)` collapses
  // a list to its LAST value — the exact trap `media-query.ts` warns about
  // ("a bare repeated genres= collapses to the last value (a string) and the
  // server drops it"). The jump rail must be bucketed over the SAME
  // intersection query the grid shows, so serialize like `buildMediaQuery`.
  const sp = new URLSearchParams();
  sp.set('field', params.field);
  if (params.order) sp.set('order', params.order);
  if (params.libraryId) sp.set('libraryId', params.libraryId);
  if (params.query) sp.set('search', params.query);
  if (params.topLevel) sp.set('topLevel', '1');
  if (params.yearMin !== undefined) sp.set('yearFrom', String(params.yearMin));
  if (params.yearMax !== undefined) sp.set('yearTo', String(params.yearMax));
  if (params.match) sp.set('match', params.match);
  params.genres?.forEach((g) => sp.append('genres[]', g));
  params.ratings?.forEach((r) => sp.append('ratings[]', String(r)));
  params.actors?.forEach((a) => sp.append('actors[]', a));
  params.studios?.forEach((s) => sp.append('companies[]', s));

  const data = await client.get<MediaIndexResponse>(`/api/v1/media/index?${sp.toString()}`, undefined, signal);
  return {
    field: data.field ?? params.field,
    buckets: Array.isArray(data.buckets) ? data.buckets : [],
    total: typeof data.total === 'number' ? data.total : 0,
  };
}

export async function fetchIndexBuckets(
  apiBase: string,
  params: {
    field: string;
    order?: string;
    libraryId?: string;
    query?: string;
    genres?: string[];
    yearMin?: number;
    yearMax?: number;
    ratings?: number[];
    actors?: string[];
    studios?: string[];
    match?: string;
    topLevel?: boolean;
  },
  signal?: AbortSignal,
): Promise<IndexBucketsResult> {
  const key = cacheKey(apiBase, params);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.data;
  }

  try {
    const data = await apiFetch(apiBase, params, signal);
    pruneCache(Date.now());
    cache.set(key, { data, ts: Date.now() });
    return data;
  } catch (e) {
    // No empty-masquerade (phlix-ui-pages-041): cancellation and failure
    // return discrete, discriminable markers and NEVER touch the cache — a
    // bad answer must not pin a whole TTL window, so the next call retries.
    // The aborted arm wins over the error arm on purpose: in the supersede
    // pattern (LibraryPage aborts the previous rail query on every filter
    // change) an in-flight abort can surface as a generic rejection — that
    // result is superseded either way, never a truth the caller should show.
    if (signal?.aborted || isAbortError(e)) {
      return { field: params.field, buckets: [], total: 0, aborted: true };
    }
    return { field: params.field, buckets: [], total: 0, error: true };
  }
}
