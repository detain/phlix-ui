/**
 * usePlaySupersedator — one shared A→B supersede + wire-cancel control for the
 * card Play handlers (finding phlix-ui-pages-032, step S-ui-pages-07).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { getCurrentScope, onScopeDispose } from 'vue';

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
export function usePlaySupersedator(): { begin: () => PlayAttempt } {
  let active: AbortController | null = null;

  function begin(): PlayAttempt {
    // Cancel the superseded card at the wire before handing the page to the new
    // attempt (typeof guard mirrors the donor's older-runtime parity check).
    active?.abort();
    const mine = typeof AbortController !== 'undefined' ? new AbortController() : null;
    active = mine;
    return {
      signal: mine?.signal,
      stale: () => mine !== active,
    };
  }

  // Leaving the page cancels the play still in flight. `active` deliberately
  // KEEPS pointing at the aborted controller: the rejection then reaches the
  // page's catch with stale() false, making `isAbort` — not the supersede
  // guard — the deciding arm (see the class docblock).
  if (getCurrentScope()) {
    onScopeDispose(() => {
      active?.abort();
    });
  }

  return { begin };
}
