/**
 * Letter index — fetches one A–Z bucket (letter, offset, count) for library navigation.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { LibraryQueryParams } from '../types/library-query';
import { ApiClient } from './client';
import { buildMediaQuery } from './media-query';

/** One bucket of the A-Z jump index: a letter (or `#`), the absolute item
 *  offset of its first title, and how many titles fall under it. */
export interface LetterBucket {
  letter: string;
  offset: number;
  count: number;
}

function toBucket(value: unknown): LetterBucket | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if (typeof v.letter !== 'string') return null;
  return {
    letter: v.letter,
    offset: typeof v.offset === 'number' ? v.offset : 0,
    count: typeof v.count === 'number' ? v.count : 0,
  };
}

/** (apiBase, failure-class) pairs already warned about on this module instance.
 *  Keyed per class so one host's transport failure cannot mask its later
 *  malformed payload (and vice versa) — while REPEATS of the same class on the
 *  same base stay quiet so a retry/poll loop cannot spam the console
 *  (phlix-ui-shell-039: a silently emptied alphabet was indistinguishable from
 *  a genuinely empty one; callers need no changes for this). */
const warnedIndexFailures = new Set<string>();

function warnOnceIndexFailed(apiBase: string, kind: string, detail: string): void {
  const key = `${apiBase}\u0000${kind}`;
  if (warnedIndexFailures.has(key)) return;
  warnedIndexFailures.add(key);
  console.warn(
    `[phlix-ui] letter-index ${kind} for ${apiBase}: ${detail} — the A-Z rail ` +
      'stays hidden. Repeat failures of this class on this base are not logged; ' +
      'a genuinely empty index returns [] WITHOUT any warning.',
  );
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
export async function fetchLetterIndex(
  apiBase: string,
  query: Partial<LibraryQueryParams> = {},
  signal?: AbortSignal,
): Promise<LetterBucket[]> {
  try {
    const client = new ApiClient({ baseUrl: apiBase });
    const data = await client.get<{ letters?: unknown }>(
      `/api/v1/media/letter-index?${buildMediaQuery(query)}`,
      undefined,
      signal,
    );
    const letters = data?.letters;
    if (!Array.isArray(letters)) {
      warnOnceIndexFailed(apiBase, 'malformed-payload', 'response carried a non-array `letters` value');
      return [];
    }
    return letters.map(toBucket).filter((b): b is LetterBucket => b !== null);
  } catch (error) {
    warnOnceIndexFailed(
      apiBase,
      'request-failed',
      error instanceof Error ? error.message : String(error),
    );
    return [];
  }
}
