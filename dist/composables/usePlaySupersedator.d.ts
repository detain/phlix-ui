/**
 * usePlaySupersedator — one shared A→B supersede + wire-cancel control for the
 * card Play handlers (finding phlix-ui-pages-032, step S-ui-pages-07).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * One started Play. Hand {@link signal} to `resolvePlayable` so a supersede (or
 * the host page's disposal) cancels the underlying fetch at the wire, and check
 * {@link stale} before acting on whatever eventually comes back.
 */
export interface PlayAttempt {
    /** Wire-cancellation handle for this attempt's fetches (undefined only on a runtime without AbortController). */
    readonly signal: AbortSignal | undefined;
    /** True once a newer {@link usePlaySupersedator.begin} replaced this attempt — its result must never navigate. */
    stale: () => boolean;
}
/**
 * Lifts BrowsePage's playController idiom (abort-previous + stale()-before-
 * navigate) out of the per-page copies so Explore, Recommendations and
 * WatchHistory share ONE supersede discipline for their Play paths.
 *
 * Two honesty legs, both exercised by the page tests (phlix-ui-pages-032 named
 * the dead `isAbort` catch arm these replace):
 *
 * - Supersede: `begin()` aborts the previous attempt's controller, so a fast
 *   card-A→card-B click can never let A's late resolve navigate after B won —
 *   A's wire work is cancelled AND the `stale()` guard discards any result that
 *   still manages to land.
 * - Real cancellation: disposing the host scope aborts the live attempt without
 *   replacing it, so `stale()` stays FALSE for that rejection and the page's
 *   `isAbort` catch arm is what actually swallows it — the arm is a live path,
 *   not defensive theater, and a play cannot navigate onto a page the user has
 *   already left.
 */
export declare function usePlaySupersedator(): {
    begin: () => PlayAttempt;
};
