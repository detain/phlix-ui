/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchIndexBuckets, cache, CACHE_TTL, MAX_CACHE_ENTRIES } from './index-buckets';
import { isRoute } from '../test/route-match';

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

describe('fetchIndexBuckets', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: false });
    vi.setSystemTime(0);
    cache.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    cache.clear();
  });

  it('parses response correctly', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        field: 'name',
        buckets: [
          { key: 'A', label: 'A', offset: 0, count: 3 },
          { key: 'B', label: 'B', offset: 3, count: 1 },
        ],
        total: 4,
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-1' });

    expect(result).toEqual({
      field: 'name',
      buckets: [
        { key: 'A', label: 'A', offset: 0, count: 3 },
        { key: 'B', label: 'B', offset: 3, count: 1 },
      ],
      total: 4,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = fetchMock.mock.calls[0][0] as string;
    // S193: suffix-exact on the PATHNAME (query stripped), so `/api/v1/media/index-MUTATED`
    // no longer satisfies it; the query params are asserted separately below.
    expect(isRoute(url, '/api/v1/media/index')).toBe(true);
    expect(url).toContain('field=name');
    expect(url).toContain('libraryId=lib-1');
    expect(CACHE_TTL).toBe(300_000);
  });

  // [S-ui-pages-13 inversion] This pin encoded the masquerade (404 collapsed
  // to a plain empty answer). phlix-ui-pages-041: an HTTP failure is a
  // RETRYABLE error, not "no buckets" — the rail must be able to tell.
  it('marks a 404 as a retryable error, not an empty library', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}, false, 404));
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchIndexBuckets('http://x', { field: 'year' });

    expect(result).toEqual({ field: 'year', buckets: [], total: 0, error: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  // [S-ui-pages-13 inversion] Was: network failure returned plain empty —
  // indistinguishable from a genuinely empty library (the masquerade).
  it('marks a network error as a retryable error, not empty', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('network failure'));
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchIndexBuckets('http://x', { field: 'rating' });

    expect(result).toEqual({ field: 'rating', buckets: [], total: 0, error: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('uses cache — second call within TTL does not fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'A', label: 'A', offset: 0, count: 5 }], total: 5 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const r1 = await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-1' });
    expect(r1.total).toBe(5);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const r2 = await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-1' });
    expect(r2.total).toBe(5);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('cache miss on different libraryId', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'A', label: 'A', offset: 0, count: 2 }], total: 2 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const fetchMock2 = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'B', label: 'B', offset: 0, count: 7 }], total: 7 }),
    );
    vi.stubGlobal('fetch', fetchMock2);

    await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-2' });
    expect(fetchMock2).toHaveBeenCalledTimes(1);
  });

  it('cache miss on different sort field (rail updates when sort changes)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'A', label: 'A', offset: 0, count: 2 }], total: 2 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const fetchMock2 = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'year', buckets: [{ key: '2024', label: '2024', offset: 0, count: 7 }], total: 7 }),
    );
    vi.stubGlobal('fetch', fetchMock2);
    // Same library, DIFFERENT field → must re-fetch (not serve the cached name buckets).
    const r = await fetchIndexBuckets('http://x', { field: 'year', libraryId: 'lib-1' });
    expect(fetchMock2).toHaveBeenCalledTimes(1);
    expect(r.field).toBe('year');
  });

  it('cache expires after TTL', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'A', label: 'A', offset: 0, count: 3 }], total: 3 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(300_000);

    const fetchMock2 = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'A', label: 'A', offset: 0, count: 9 }], total: 9 }),
    );
    vi.stubGlobal('fetch', fetchMock2);

    await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-1' });
    expect(fetchMock2).toHaveBeenCalledTimes(1);
  });

  // Regression [audit #1]: multi-value filters must serialize as REPEATED query
  // params. The old Record-based builder overwrote `query['genres[]']` on each
  // iteration, silently collapsing ['Action','Comedy'] to only 'Comedy' — the
  // exact footgun media-query.ts:30-32 warns about. Buckets must match the
  // grid's intersection query, so every value survives.
  it('serializes every genre/rating/actor/studio value as a repeated param', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'genre', buckets: [], total: 0 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await fetchIndexBuckets('http://x', {
      field: 'genre',
      genres: ['Action', 'Comedy', 'Drama'],
      ratings: [5, 8.5],
      actors: ['Ada', 'Grace'],
      studios: ['Warner', 'Universal'],
    });

    const url = new URL(fetchMock.mock.calls[0][0] as string);
    expect(url.searchParams.getAll('genres[]')).toEqual(['Action', 'Comedy', 'Drama']);
    expect(url.searchParams.getAll('ratings[]')).toEqual(['5', '8.5']);
    expect(url.searchParams.getAll('actors[]')).toEqual(['Ada', 'Grace']);
    // Studios map to the wire's companies[] facet (media-query.ts convention).
    expect(url.searchParams.getAll('companies[]')).toEqual(['Warner', 'Universal']);
    // Single-valued params still present.
    expect(url.searchParams.get('field')).toBe('genre');
  });

  // ── phlix-ui-pages-041 (S-ui-pages-13) ────────────────────────────────────

  it('bounded cache: cap+1 inserts keep size <= cap, evicting the oldest ts first', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [], total: 0 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    expect(MAX_CACHE_ENTRIES).toBe(64);

    // Fresh distinct-timestamp entries — none are TTL-expired during the
    // loop, so ONLY the cap can bound growth (the finding's point: a
    // session regenerating keys faster than the 5-min TTL reclaims them).
    for (let i = 0; i <= MAX_CACHE_ENTRIES; i++) {
      vi.setSystemTime(i * 1_000);
      await fetchIndexBuckets('http://base-cap', { field: 'name', libraryId: `lib-${i}` });
    }
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHE_ENTRIES + 1);
    expect(cache.size).toBeLessThanOrEqual(MAX_CACHE_ENTRIES);

    // Eviction order is named: the OLDEST ts (lib-0) is gone → its re-fetch hits
    // the network again; the NEWEST (lib-MAX) survives → its re-read hits cache.
    await fetchIndexBuckets('http://base-cap', { field: 'name', libraryId: 'lib-0' });
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHE_ENTRIES + 2);

    await fetchIndexBuckets('http://base-cap', { field: 'name', libraryId: `lib-${MAX_CACHE_ENTRIES}` });
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHE_ENTRIES + 2);
  });

  it('two apiBases with the same params never cross-serve', async () => {
    const fetchA = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'A', label: 'A', offset: 0, count: 5 }], total: 5 }),
    );
    vi.stubGlobal('fetch', fetchA);
    const ra = await fetchIndexBuckets('http://server-a', { field: 'name', libraryId: 'same-lib' });
    expect(ra.total).toBe(5);

    // Same libraryId string on a DIFFERENT base: pre-fix the key omitted
    // apiBase and server-a's buckets would be served to server-b's query.
    const fetchB = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'Z', label: 'Z', offset: 0, count: 2 }], total: 2 }),
    );
    vi.stubGlobal('fetch', fetchB);
    const rb = await fetchIndexBuckets('http://server-b', { field: 'name', libraryId: 'same-lib' });
    expect(fetchB).toHaveBeenCalledTimes(1);
    expect(rb.total).toBe(2);
    expect(fetchB.mock.calls[0][0] as string).toMatch(/^http:\/\/server-b\//);

    // Both bases now hold independent entries: re-reads hit their OWN cache
    // (no fetch) and still disagree — the proof they never collided.
    const fetchC = vi.fn();
    vi.stubGlobal('fetch', fetchC);
    const ra2 = await fetchIndexBuckets('http://server-a', { field: 'name', libraryId: 'same-lib' });
    const rb2 = await fetchIndexBuckets('http://server-b', { field: 'name', libraryId: 'same-lib' });
    expect(fetchC).toHaveBeenCalledTimes(0);
    expect(ra2.total).toBe(5);
    expect(rb2.total).toBe(2);
  });

  it('failure is distinct from empty AND never cached — the next call retries', async () => {
    const failMock = vi.fn().mockRejectedValue(new TypeError('down'));
    vi.stubGlobal('fetch', failMock);

    const bad = await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-f' });
    expect(bad.error).toBe(true);
    expect(bad.buckets).toEqual([]);
    // Discriminable from a genuinely-empty answer (the masquerade):
    expect(bad).not.toEqual({ field: 'name', buckets: [], total: 0 });
    // Not poison for a TTL window — nothing was cached:
    expect(cache.size).toBe(0);

    const okMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [{ key: 'A', label: 'A', offset: 0, count: 1 }], total: 1 }),
    );
    vi.stubGlobal('fetch', okMock);
    const good = await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-f' });
    expect(okMock).toHaveBeenCalledTimes(1); // retried, not replayed-as-empty
    expect(good.error).toBeUndefined();
    expect(good.total).toBe(1);
    expect(cache.size).toBe(1);
  });

  it('caller abort propagates as an aborted marker, distinct from error and from empty', async () => {
    const ctrl = new AbortController();
    const fetchMock = vi.fn().mockImplementation(() => {
      ctrl.abort();
      return Promise.reject(new DOMException('aborted', 'AbortError'));
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-abort' }, ctrl.signal);

    expect(result.aborted).toBe(true);
    expect(result.error).toBeUndefined();
    // A cancellation is not an answer either — never cached:
    expect(cache.size).toBe(0);
  });

  it('a genuinely-empty 200 stays unmarked (no error/aborted leakage into success)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ field: 'name', buckets: [], total: 0 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchIndexBuckets('http://x', { field: 'name', libraryId: 'lib-real-empty' });

    expect(result).toEqual({ field: 'name', buckets: [], total: 0 });
    expect(result.error).toBeUndefined();
    expect(result.aborted).toBeUndefined();
  });
});
