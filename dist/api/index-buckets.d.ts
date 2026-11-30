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
    data: {
        field: string;
        buckets: IndexBucket[];
        total: number;
    };
    ts: number;
}
declare const CACHE_TTL = 300000;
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
declare const MAX_CACHE_ENTRIES = 64;
export { MAX_CACHE_ENTRIES };
declare const cache: Map<string, CacheEntry>;
export { cache };
export declare function fetchIndexBuckets(apiBase: string, params: {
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
}, signal?: AbortSignal): Promise<IndexBucketsResult>;
