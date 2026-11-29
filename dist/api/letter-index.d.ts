/**
 * Letter index — fetches one A–Z bucket (letter, offset, count) for library navigation.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { LibraryQueryParams } from '../types/library-query';
/** One bucket of the A-Z jump index: a letter (or `#`), the absolute item
 *  offset of its first title, and how many titles fall under it. */
export interface LetterBucket {
    letter: string;
    offset: number;
    count: number;
}
/**
 * Fetch the A-Z jump index for the media list under the SAME filters as the grid
 * (`GET /api/v1/media/letter-index`). Paging params in `query` are harmless — the
 * server ignores them. Goes through {@link ApiClient} so the logged-in user's
 * Bearer token is sent (the endpoint is auth-gated).
 *
 * Return contract — `Promise<LetterBucket[]>` unchanged: the resolved array is
 * never `null`/`undefined`. An empty `[]` result covers BOTH outcomes:
 *  - a genuinely empty SUCCESS (server answered `letters: []`) returns `[]`
 *    silently — there is nothing to report; and
 *  - EVERY failure also returns `[]` so the rail simply doesn't show:
 *    `request-failed` (anything ApiClient throws — network error, timeout, 401
 *    and other HTTP errors, a caller-cancelled signal included) and
 *    `malformed-payload` (a success whose body carries no `letters` array).
 * The two are distinguished by OBSERVABILITY, not by the return value: the
 * FIRST failure of each class on each apiBase logs one `console.warn`. No warn
 * + empty rail means the library truly has no indexed letters; a warn means the
 * index is broken — callers (LetterRail and pages) never had to change.
 */
export declare function fetchLetterIndex(apiBase: string, query?: Partial<LibraryQueryParams>, signal?: AbortSignal): Promise<LetterBucket[]>;
