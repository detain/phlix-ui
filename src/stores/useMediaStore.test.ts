/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { nextTick } from 'vue';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { useMediaStore } from './useMediaStore';
import { useServerStore } from './useServerStore';
import { useAuthStore } from './useAuthStore';
import { useToastStore } from './useToastStore';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import type { MediaItem } from '../types/media-item';
import { isRoute } from '../test/route-match';

/**
 * The facets route the store reads (`useMediaStore.ts:416`).
 *
 * S193: matched with {@link isRoute} — the pathname (query stripped) must END WITH
 * this — rather than `url.includes('/media/facets')`, which also matches
 * `/api/v1/media/facets-MUTATED`, so the counter below would keep counting a route
 * that would 404. `endsWith`, not `===`: a base legitimately prefixes the path.
 */
const FACETS_PATH = '/api/v1/media/facets';

function makeItems(prefix: string, n: number): MediaItem[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `${prefix}-${i}`,
    name: `${prefix} ${i}`,
    type: 'movie',
    poster_url: null,
    genres: [],
    year: 2000 + i,
    rating: null,
    runtime: null,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
  }));
}

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}

let fetchMock: any;
let signals: AbortSignal[];

beforeEach(() => {
  setActivePinia(createPinia());
  signals = [];
  fetchMock = vi.fn((_url: string, init?: RequestInit) => {
    if (init?.signal) signals.push(init.signal);
    return Promise.resolve(jsonResponse({ items: makeItems('a', 3), total: 30, limit: 24, offset: 0 }));
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('useMediaStore — fetch + cache', () => {
  it('fetches and populates items/total', async () => {
    const s = useMediaStore();
    await s.fetchMedia('');
    expect(s.items).toHaveLength(3);
    expect(s.total).toBe(30);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('serves an identical query from cache (no second network call)', async () => {
    const s = useMediaStore();
    await s.fetchMedia('');
    await s.fetchMedia('');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('refetches when a filter changes (different cache key)', async () => {
    const s = useMediaStore();
    await s.fetchMedia('');
    s.setGenres(['Sci-Fi']);
    await s.fetchMedia('');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('expires the cache after TTL', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const s = useMediaStore();
    await s.fetchMedia('');
    vi.setSystemTime(61_000); // > 60s TTL
    await s.fetchMedia('');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('clearCache forces a refetch', async () => {
    const s = useMediaStore();
    await s.fetchMedia('');
    s.clearCache();
    await s.fetchMedia('');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('useMediaStore — dedupe + abort', () => {
  it('dedupes concurrent identical queries into one network call', async () => {
    const s = useMediaStore();
    await Promise.all([s.fetchMedia(''), s.fetchMedia('')]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('aborts a superseded query and keeps the latest result', async () => {
    // first call hangs; second (different filter) supersedes + resolves
    let resolveFirst: (r: Response) => void = () => {};
    fetchMock.mockImplementationOnce((_url: string, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      return new Promise<Response>((res) => (resolveFirst = res));
    });
    const s = useMediaStore();
    const p1 = s.fetchMedia(''); // hangs, tracked as active
    s.setGenres(['Drama']);
    const p2 = s.fetchMedia(''); // supersedes → aborts the first
    await p2;
    expect(signals[0].aborted).toBe(true); // first was aborted
    expect(s.items.map((i) => i.id)).toEqual(['a-0', 'a-1', 'a-2']);
    resolveFirst(jsonResponse({ items: makeItems('STALE', 5), total: 5, limit: 24, offset: 0 }));
    await p1;
    // stale resolution must NOT clobber the latest state
    expect(s.total).toBe(30);
  });
});

describe('useMediaStore — debounce + prefetch + loadMore', () => {
  it('scheduleFetch debounces to one call per pause', async () => {
    vi.useFakeTimers();
    const s = useMediaStore();
    s.setSearch('a'); s.scheduleFetch('', 250);
    s.setSearch('ab'); s.scheduleFetch('', 250);
    s.setSearch('abc'); s.scheduleFetch('', 250);
    expect(fetchMock).toHaveBeenCalledTimes(0);
    await vi.advanceTimersByTimeAsync(250);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('a fetch that dedupes onto an in-flight prefetch still applies + clears loading', async () => {
    // prefetch holds the request open; the click-fetch arrives for the SAME key
    let resolveIt: (r: Response) => void = () => {};
    fetchMock.mockImplementationOnce((_url: string, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      return new Promise<Response>((res) => (resolveIt = res));
    });
    const s = useMediaStore();
    const pf = s.prefetch(''); // track=false, registers inflight
    const main = s.fetchMedia(''); // dedupes onto the prefetch, but must adopt active
    resolveIt(jsonResponse({ items: makeItems('z', 4), total: 12, limit: 24, offset: 0 }));
    await Promise.all([pf, main]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(s.items).toHaveLength(4);
    expect(s.loading).toBe(false); // not stuck
  });

  it('loadMore serves a prefetched next page from cache (no extra call)', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ items: makeItems('p1', 3), total: 6, limit: 3, offset: 0 }))
      .mockResolvedValueOnce(jsonResponse({ items: makeItems('p2', 3), total: 6, limit: 3, offset: 3 }));
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia('');
    await s.prefetch('', { offset: 3 }); // warm page 2
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await s.loadMore(''); // from cache
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(s.items).toHaveLength(6);
  });

  it('prefetch warms the cache so the next fetch is free', async () => {
    const s = useMediaStore();
    await s.prefetch('', { offset: 24 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    s.offset = 24;
    await s.fetchMedia(''); // served from the prefetched cache
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('loadMore appends the next page', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ items: makeItems('p1', 3), total: 6, limit: 3, offset: 0 }))
      .mockResolvedValueOnce(jsonResponse({ items: makeItems('p2', 3), total: 6, limit: 3, offset: 3 }));
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia('');
    expect(s.hasMore).toBe(true);
    await s.loadMore('');
    expect(s.items).toHaveLength(6);
    expect(s.hasMore).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('useMediaStore — URL sync', () => {
  it('toQuery / applyQuery round-trip filters (paging omitted)', () => {
    const s = useMediaStore();
    s.setSearch('dune');
    s.setGenres(['Sci-Fi', 'Drama']);
    s.setRatings(['PG-13']);
    s.setYearRange(2000, 2024);
    s.setSort('year', 'desc');
    const q = s.toQuery();
    expect(q).toEqual({
      search: 'dune',
      genres: ['Sci-Fi', 'Drama'],
      ratings: ['PG-13'],
      yearFrom: '2000',
      yearTo: '2024',
      sort: 'year',
      order: 'desc',
    });
    // apply onto a fresh store in a new pinia
    setActivePinia(createPinia());
    const s3 = useMediaStore();
    s3.applyQuery(q);
    expect(s3.search).toBe('dune');
    expect(s3.selectedGenres).toEqual(['Sci-Fi', 'Drama']);
    expect(s3.selectedRatings).toEqual(['PG-13']);
    expect(s3.yearFrom).toBe(2000);
    expect(s3.yearTo).toBe(2024);
    expect(s3.sort).toBe('year');
    expect(s3.order).toBe('desc');
  });

  it('applyQuery normalizes a single-value query param into an array', () => {
    const s = useMediaStore();
    s.applyQuery({ genres: 'Action' });
    expect(s.selectedGenres).toEqual(['Action']);
  });

  it('round-trips match status + actors through toQuery/applyQuery and queryParams', () => {
    const s = useMediaStore();
    s.setMatchStatus('unmatched');
    s.setActors(['Tom Hanks']);
    expect(s.queryParams.match).toBe('unmatched');
    expect(s.queryParams.actors).toEqual(['Tom Hanks']);
    const q = s.toQuery();
    expect(q.match).toBe('unmatched');
    expect(q.actors).toEqual(['Tom Hanks']);

    setActivePinia(createPinia());
    const s2 = useMediaStore();
    s2.applyQuery({ match: 'matched', actors: 'Sigourney Weaver' });
    expect(s2.matchStatus).toBe('matched');
    expect(s2.selectedActors).toEqual(['Sigourney Weaver']);
    expect(s2.queryParams.match).toBe('matched');
  });

  it('round-trips companies through setCompanies/queryParams/toQuery/applyQuery and the URL', async () => {
    const s = useMediaStore();
    s.setCompanies(['Legendary']);
    expect(s.selectedCompanies).toEqual(['Legendary']);
    expect(s.queryParams.companies).toEqual(['Legendary']);
    const q = s.toQuery();
    expect(q.companies).toEqual(['Legendary']);

    setActivePinia(createPinia());
    const s2 = useMediaStore();
    s2.applyQuery({ companies: 'A24' });
    expect(s2.selectedCompanies).toEqual(['A24']);
    expect(s2.queryParams.companies).toEqual(['A24']);

    // and it reaches the request URL as `companies[]=`
    await s2.fetchMedia('');
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toMatch(/companies(\[\]|%5B%5D)=A24/);
  });

  it('ignores an invalid match value', () => {
    const s = useMediaStore();
    s.applyQuery({ match: 'bogus' });
    expect(s.matchStatus).toBe('');
    expect(s.queryParams.match).toBeUndefined();
  });

  it('sends match + actors in the request URL — not just in queryParams', async () => {
    // Regression: the store serialized requests with a duplicated local builder
    // that dropped `match` and `actors`, so the grid query never carried them
    // (server returned the full, unfiltered set) even though queryParams had them.
    const s = useMediaStore();
    s.setMatchStatus('unmatched');
    s.setActors(['Tom Hanks']);
    await s.fetchMedia('');
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain('match=unmatched');
    expect(url).toMatch(/actors(\[\]|%5B%5D)=Tom/);
  });

  it('gives matched vs unmatched DIFFERENT cache keys (a toggle refetches)', async () => {
    const s = useMediaStore();
    s.setMatchStatus('unmatched');
    await s.fetchMedia('');
    s.setMatchStatus('matched');
    await s.fetchMedia('');
    // Distinct match values must hit the network distinctly (no cache collision).
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toContain('match=unmatched');
    expect(String(fetchMock.mock.calls[1][0])).toContain('match=matched');
  });
});

describe('useMediaStore — topLevel scope', () => {
  it('adds topLevel=1 to the request URL when set', async () => {
    const s = useMediaStore();
    s.setTopLevel(true);
    await s.fetchMedia('');
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain('topLevel=1');
  });

  it('omits topLevel from the URL by default', async () => {
    const s = useMediaStore();
    await s.fetchMedia('');
    expect(String(fetchMock.mock.calls[0][0])).not.toContain('topLevel');
  });

  it('exposes topLevel in queryParams only when true', () => {
    const s = useMediaStore();
    expect(s.queryParams.topLevel).toBeUndefined();
    s.setTopLevel(true);
    expect(s.queryParams.topLevel).toBe(true);
  });

  it('setTopLevel resets paging and changes the cache key (forces a refetch)', async () => {
    const s = useMediaStore();
    s.offset = 24;
    await s.fetchMedia('');
    s.setTopLevel(true);
    expect(s.offset).toBe(0);
    await s.fetchMedia('');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('setTopLevel is a no-op when the value is unchanged', () => {
    const s = useMediaStore();
    s.offset = 12;
    s.setTopLevel(false); // already false
    expect(s.offset).toBe(12); // paging untouched
  });
});

describe('useMediaStore — ensureRange (random-access paging / A-Z jump)', () => {
  /** A fetch mock that tags returned items with the requested offset, so a page
   *  placed at an absolute index can be identified. */
  function offsetAware() {
    return vi.fn((url: string) => {
      const off = Number(/[?&]offset=(\d+)/.exec(url)?.[1] ?? 0);
      return Promise.resolve(jsonResponse({ items: makeItems(`o${off}`, 3), total: 30, limit: 3, offset: off }));
    });
  }

  it('fetches the page AT the jumped-to offset and places it at the absolute index', async () => {
    fetchMock = offsetAware();
    vi.stubGlobal('fetch', fetchMock);
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia(''); // page 0 → items[0..2]
    expect(s.items[0]?.id).toBe('o0-0');

    await s.ensureRange('', 9, 12); // "jump" to index 9 → page at offset 9
    expect(s.items[9]?.id).toBe('o9-0'); // placed at its ABSOLUTE index, not appended
    expect(s.items[11]?.id).toBe('o9-2');
    expect(s.items[3]).toBeUndefined(); // the un-scrolled gap stays a skeleton
  });

  it('skips pages already loaded — no duplicate network calls', async () => {
    fetchMock = offsetAware();
    vi.stubGlobal('fetch', fetchMock);
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia(''); // 1 call (page 0)
    await s.ensureRange('', 0, 3); // page 0 already loaded → no fetch
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await s.ensureRange('', 9, 12); // page 9 → 1 fetch
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await s.ensureRange('', 9, 12); // already present → no fetch
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not exceed total when the window runs past the end', async () => {
    fetchMock = offsetAware();
    vi.stubGlobal('fetch', fetchMock);
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia(''); // total = 30
    await s.ensureRange('', 28, 60); // clamps to the last page (offset 27)
    expect(s.items[27]?.id).toBe('o27-0');
    // never requested an offset >= total (30)
    const requested = fetchMock.mock.calls.map((c: [string]) => Number(/[?&]offset=(\d+)/.exec(c[0])?.[1] ?? 0));
    expect(Math.max(...requested)).toBeLessThan(30);
  });

  // S35: the old catch swallowed a failed random-access page fetch, stranding
  // those grid slots as skeletons forever. It now retries (bounded) and, only
  // once every attempt is exhausted, surfaces a single toast.
  it('retries a failed page fetch (bounded) and fills the slots on a later attempt', async () => {
    vi.useFakeTimers();
    let attemptsAt9 = 0;
    fetchMock = vi.fn((url: string) => {
      const off = Number(/[?&]offset=(\d+)/.exec(url)?.[1] ?? 0);
      if (off === 9) {
        attemptsAt9++;
        if (attemptsAt9 < 2) return Promise.reject(new Error('network'));
      }
      return Promise.resolve(jsonResponse({ items: makeItems(`o${off}`, 3), total: 30, limit: 3, offset: off }));
    });
    vi.stubGlobal('fetch', fetchMock);
    const errSpy = vi.spyOn(useToastStore(), 'error');
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia(''); // page 0
    const p = s.ensureRange('', 9, 12); // page 9 fails once, then is retried
    await vi.runAllTimersAsync();
    await p;
    expect(attemptsAt9).toBe(2); // exactly one retry — bounded
    expect(s.items[9]?.id).toBe('o9-0'); // slot filled after the retry
    expect(errSpy).not.toHaveBeenCalled(); // recovered → no failure toast
  });

  it('surfaces a single toast after a page exhausts its bounded retries', async () => {
    vi.useFakeTimers();
    fetchMock = vi.fn((url: string) => {
      const off = Number(/[?&]offset=(\d+)/.exec(url)?.[1] ?? 0);
      if (off === 9) return Promise.reject(new Error('down'));
      return Promise.resolve(jsonResponse({ items: makeItems(`o${off}`, 3), total: 30, limit: 3, offset: off }));
    });
    vi.stubGlobal('fetch', fetchMock);
    const errSpy = vi.spyOn(useToastStore(), 'error');
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia('');
    const p = s.ensureRange('', 9, 12);
    await vi.runAllTimersAsync();
    await p;
    const at9 = fetchMock.mock.calls.filter((c: [string]) => /offset=9/.test(c[0])).length;
    expect(at9).toBe(3); // ENSURE_RANGE_MAX_ATTEMPTS — bounded, never infinite
    expect(s.items[9]).toBeUndefined(); // still a skeleton (nothing loaded)
    expect(errSpy).toHaveBeenCalledTimes(1);
    // S-ui-shell-03: payload, not just count — the toast must carry the exact
    // catalog copy, so reverting t('media.titlesLoadFailed') to raw English reddens BY NAME.
    expect(errSpy).toHaveBeenCalledWith(DEFAULT_MESSAGES.media.titlesLoadFailed);
  });

  // ── S224 ────────────────────────────────────────────────────────────────
  // An ABORTED range fetch is a deliberate cancellation, not a network failure.
  //
  // The shape (reproduced, not reasoned): a range job covering offset 0 dedupes
  // onto the ALREADY IN-FLIGHT tracked page-0 promise (`networkFetch` returns the
  // cached promise for the same cache key). A filter change then calls
  // `activeController.abort()` on that very promise. `generation` is bumped only
  // by `applyResult` on a SUCCESSFUL replace load, so while the replacement query
  // is still in flight `gen === generation` still holds and the generation guards
  // cannot see the supersession.
  //
  // Both tests below FAIL on the pre-S224 code: the first shows the abandoned
  // query being re-issued and its rows spliced into the list the user moved to,
  // the second shows the "Some titles failed to load." toast for a query the user
  // has already left.

  /** A fetch double whose first call hangs until its AbortSignal fires. */
  function abortAwareFetch(after: (url: string) => Promise<Response>) {
    let calls = 0;
    return vi.fn((url: string, init?: RequestInit) => {
      calls++;
      if (calls <= 2) {
        // call 1 = the tracked page-0 load; call 2 = the replacement query after
        // the filter change. Both stay in flight, so `generation` never bumps —
        // which is precisely the window the bug lives in.
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('The operation was aborted.');
            err.name = 'AbortError';
            reject(err);
          });
        });
      }
      return after(url);
    });
  }

  it('does not retry a range job whose deduped page-0 fetch was ABORTED by a filter change (S224)', async () => {
    vi.useFakeTimers();
    fetchMock = abortAwareFetch((url) => {
      const off = Number(/[?&]offset=(\d+)/.exec(url)?.[1] ?? 0);
      return Promise.resolve(jsonResponse({ items: makeItems(`STALE${off}`, 3), total: 30, limit: 3, offset: off }));
    });
    vi.stubGlobal('fetch', fetchMock);
    const s = useMediaStore();
    s.limit = 3;

    const tracked = s.fetchMedia(''); // call 1 — page 0, in flight
    const ranged = s.ensureRange('', 0, 3); // dedupes onto call 1 (no new request)
    expect(fetchMock).toHaveBeenCalledTimes(1);

    s.search = 'zzz'; // the user changes the filter…
    const replacement = s.fetchMedia(''); // call 2 — aborts call 1

    await vi.runAllTimersAsync();
    await ranged;

    // Exactly the two requests the user asked for. A third call would be the
    // ABANDONED query being re-issued.
    expect(fetchMock).toHaveBeenCalledTimes(2);
    // …and nothing from the abandoned query reached the list.
    expect(s.items[0]).toBeUndefined();

    void tracked;
    void replacement;
  });

  it('raises no failure toast when a range job is aborted rather than failing (S224)', async () => {
    vi.useFakeTimers();
    fetchMock = abortAwareFetch(() => Promise.reject(new Error('down')));
    vi.stubGlobal('fetch', fetchMock);
    const errSpy = vi.spyOn(useToastStore(), 'error');
    const s = useMediaStore();
    s.limit = 3;

    const tracked = s.fetchMedia('');
    const ranged = s.ensureRange('', 0, 3);
    s.search = 'zzz';
    const replacement = s.fetchMedia('');

    await vi.runAllTimersAsync();
    await ranged;

    expect(errSpy).not.toHaveBeenCalled();
    void tracked;
    void replacement;
  });

  it('shows the failure toast only once across repeated failing passes', async () => {
    vi.useFakeTimers();
    fetchMock = vi.fn((url: string) => {
      const off = Number(/[?&]offset=(\d+)/.exec(url)?.[1] ?? 0);
      if (off === 9) return Promise.reject(new Error('down'));
      return Promise.resolve(jsonResponse({ items: makeItems(`o${off}`, 3), total: 30, limit: 3, offset: off }));
    });
    vi.stubGlobal('fetch', fetchMock);
    const errSpy = vi.spyOn(useToastStore(), 'error');
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia('');

    const p1 = s.ensureRange('', 9, 12);
    await vi.runAllTimersAsync();
    await p1;
    expect(errSpy).toHaveBeenCalledTimes(1);

    const p2 = s.ensureRange('', 9, 12); // still down → must NOT toast again
    await vi.runAllTimersAsync();
    await p2;
    expect(errSpy).toHaveBeenCalledTimes(1);
  });
});

describe('useMediaStore — facets', () => {
  it('loadFacets populates serverFacets and availableGenres from the server', async () => {
    // Build the mock so first call (media items) returns items, second (facets) returns facets
    let callCount = 0;
    fetchMock.mockImplementation((_url: string) => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(jsonResponse({ items: makeItems('a', 3), total: 30, limit: 24, offset: 0 }));
      }
      return Promise.resolve(jsonResponse({ genres: ['Sci-Fi', 'Drama', 'Comedy', 'Horror'] }));
    });
    const s = useMediaStore();
    s.reset();
    expect(s.serverFacets).toBeNull(); // Initial state
    await s.fetchMedia('');
    await s.loadFacets('');
    expect(callCount).toBe(2);
    expect(s.serverFacets).toEqual({ genres: ['Sci-Fi', 'Drama', 'Comedy', 'Horror'] });
    expect(s.availableGenres).toEqual(['Comedy', 'Drama', 'Horror', 'Sci-Fi']);
  });

  it('availableGenres falls back to derived genres when facets endpoint is absent (404)', async () => {
    let callCount = 0;
    fetchMock.mockImplementation((_url: string) => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(jsonResponse({ items: makeItems('a', 3), total: 30, limit: 24, offset: 0 }));
      }
      return Promise.resolve(new Response(null, { status: 404 }));
    });
    const s = useMediaStore();
    s.reset();
    await s.fetchMedia('');
    // Simulate items with genres in the loaded items
    s.items[0] = { ...s.items[0], genres: ['Action', 'Thriller'] };
    s.items[1] = { ...s.items[1], genres: ['Comedy'] };
    s.items[2] = { ...s.items[2], genres: ['Drama'] };
    await s.loadFacets('');
    expect(s.serverFacets).toBeNull();
    expect(s.availableGenres).toEqual(['Action', 'Comedy', 'Drama', 'Thriller']);
  });

  it('loadFacets caches results and does not re-fetch within TTL', async () => {
    let facetsCalls = 0;
    fetchMock.mockImplementation((url: string) => {
      if (isRoute(url, FACETS_PATH)) facetsCalls++;
      return Promise.resolve(jsonResponse({ genres: ['Sci-Fi'] }));
    });
    const s = useMediaStore();
    s.reset();
    await s.fetchMedia('');
    await s.loadFacets('');
    await s.loadFacets('');
    expect(facetsCalls).toBe(1);
  });

  it('loadFacets includes libraryId in the request when set', async () => {
    let capturedUrl: string | undefined;
    fetchMock.mockImplementation((url: string) => {
      if (isRoute(url, FACETS_PATH)) capturedUrl = url;
      return Promise.resolve(jsonResponse({ genres: ['Sci-Fi'] }));
    });
    const s = useMediaStore();
    s.reset();
    s.setLibraryId('lib-123');
    await s.loadFacets('');
    expect(capturedUrl).toContain('libraryId=lib-123');
  });
});

describe('useMediaStore — setSort per-field defaults', () => {
  it('sets name→asc by default', () => {
    const store = useMediaStore();
    store.setSort('name');
    expect(store.sort).toBe('name');
    expect(store.order).toBe('asc');
  });

  it('sets year→desc by default', () => {
    const store = useMediaStore();
    store.setSort('year');
    expect(store.sort).toBe('year');
    expect(store.order).toBe('desc');
  });

  it('sets rating→desc by default', () => {
    const store = useMediaStore();
    store.setSort('rating');
    expect(store.order).toBe('desc');
  });

  it('sets runtime→desc by default', () => {
    const store = useMediaStore();
    store.setSort('runtime');
    expect(store.order).toBe('desc');
  });

  it('sets date_added→desc by default', () => {
    const store = useMediaStore();
    store.setSort('date_added');
    expect(store.order).toBe('desc');
  });

  it('honors explicit order', () => {
    const store = useMediaStore();
    store.setSort('name', 'desc');
    expect(store.order).toBe('desc');
  });

  it('resets offset', () => {
    const store = useMediaStore();
    store.offset = 50;
    store.setSort('year');
    expect(store.offset).toBe(0);
  });
});

describe('useMediaStore — insertion-order (FIFO) cache eviction', () => {
  it('cache size stays at 100 after adding 101+ entries', async () => {
    const store = useMediaStore();
    store.limit = 3;

    // Set up mock that returns unique content per call (by checking call order)
    let callCount = 0;
    fetchMock.mockImplementation((_url: string) => {
      const i = callCount++;
      return Promise.resolve(jsonResponse({ items: makeItems(`offset${i}`, 3), total: 303, limit: 3, offset: i * 3 }));
    });

    // Fill cache with 101 entries via prefetch (each with a unique offset → unique cache key)
    for (let i = 0; i < 101; i++) {
      await store.prefetch('', { offset: i * 3 });
    }

    expect(store.cache.size).toBe(100);
  });

  it('oldest entry (first inserted) is evicted when cache exceeds max capacity', async () => {
    const store = useMediaStore();
    store.limit = 3;

    // Capture the first cache key that will be inserted (offset=0)
    const firstKey = store.cacheKey({ ...store.queryParams, offset: 0 });

    // Set up mock that returns unique content per call
    let callCount = 0;
    fetchMock.mockImplementation((_url: string) => {
      const i = callCount++;
      return Promise.resolve(jsonResponse({ items: makeItems(`offset${i}`, 3), total: 303, limit: 3, offset: i * 3 }));
    });

    // Fill cache with 101 entries
    for (let i = 0; i < 101; i++) {
      await store.prefetch('', { offset: i * 3 });
    }

    // The first-inserted key must have been evicted (FIFO: earliest insertion removed)
    expect(store.cache.has(firstKey)).toBe(false);

    // The most recent entry (offset=300) should still be in cache
    const lastKey = store.cacheKey({ ...store.queryParams, offset: 300 });
    expect(store.cache.has(lastKey)).toBe(true);
  });

  it('a cache hit does NOT promote the entry — eviction is insertion-order FIFO, not LRU (S-ui-shell-09 semantics pin)', async () => {
    // phlix-ui-shell-013: the docblock/comments used to promise LRU while the
    // implementation is hit-blind FIFO. The two eviction tests above pass
    // under BOTH policies (they never touch an entry between insert and
    // evict), so they cannot tell the models apart. This test does: it
    // accesses the oldest entry through the store's own hit path immediately
    // before the eviction, so an LRU (delete-then-set on hit) would promote
    // it past the cut while the real FIFO drops it anyway.
    const store = useMediaStore();
    store.limit = 3;

    let callCount = 0;
    fetchMock.mockImplementation((_url: string) => {
      const i = callCount++;
      return Promise.resolve(jsonResponse({ items: makeItems(`offset${i}`, 3), total: 303, limit: 3, offset: i * 3 }));
    });

    // Fill the cache to exactly CACHE_MAX (100) entries; offset=0 is first-inserted.
    for (let i = 0; i < 100; i++) {
      await store.prefetch('', { offset: i * 3 });
    }
    const oldestKey = store.cacheKey({ ...store.queryParams, offset: 0 });
    const secondOldestKey = store.cacheKey({ ...store.queryParams, offset: 3 });
    expect(store.cache.size).toBe(100);
    expect(store.cache.has(oldestKey)).toBe(true);

    // Access the oldest entry through the store's hit path (prefetch
    // short-circuits on a fresh entry WITHOUT re-inserting) — a recency hit.
    await store.prefetch('', { offset: 0 });
    expect(callCount).toBe(100); // the hit never reached the network
    expect(store.cache.has(oldestKey)).toBe(true); // ...and the entry is still there

    // The 101st insert evicts exactly one entry.
    await store.prefetch('', { offset: 300 });
    expect(store.cache.size).toBe(100);

    // FIFO law: the victim is the first-inserted key even though it was just
    // accessed. Under true LRU the hit above would have moved it to the tail
    // and the victim would instead be the offset=3 entry — the two asserts
    // below fail by name on any implementation that adds re-insert-on-hit.
    expect(store.cache.has(oldestKey)).toBe(false);
    expect(store.cache.has(secondOldestKey)).toBe(true);
  });
});

describe('useMediaStore — a superseded append is dropped (audit #4)', () => {
  it('does not splice an in-flight append rows onto the newer query', async () => {
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia(''); // page 0 of query #1 → a-0..a-2
    expect(s.items.map((i) => i.id)).toEqual(['a-0', 'a-1', 'a-2']);

    // Route by URL so the assertions never depend on which call wins the race:
    // the append (offset=3) stays in flight; the page-0 refetch resolves now.
    let resolveAppend!: (r: Response) => void;
    fetchMock.mockImplementation((url: string) => {
      if (url.includes('offset=3')) {
        return new Promise<Response>((res) => {
          resolveAppend = res;
        });
      }
      return Promise.resolve(
        jsonResponse({ items: makeItems('c', 3), total: 6, limit: 3, offset: 0 }),
      );
    });

    const appendP = s.loadMore('');
    s.setSearch('q2');
    await s.fetchMedia(''); // query #2 takes over while the append is open
    expect(s.items.map((i) => i.id)).toEqual(['c-0', 'c-1', 'c-2']);

    // The old query's page-1 body lands LATE. Pre-fix, appends were untracked
    // and `key === activeKey` can never hold for one, so these stale rows were
    // spliced onto q2's result.
    resolveAppend(jsonResponse({ items: makeItems('b', 3), total: 6, limit: 3, offset: 3 }));
    await appendP;

    expect(s.items.map((i) => i.id)).toEqual(['c-0', 'c-1', 'c-2']); // no b-* rows
    expect(s.loading).toBe(false);
    expect(s.error).toBeNull();
  });

  it('still applies an append when its query is NOT superseded (positive control)', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ items: makeItems('p1', 3), total: 6, limit: 3, offset: 0 }))
      .mockResolvedValueOnce(jsonResponse({ items: makeItems('p2', 3), total: 6, limit: 3, offset: 3 }));
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia('');
    await s.loadMore('');
    expect(s.items).toHaveLength(6);
    expect(s.items.map((i) => i.id)).toEqual([
      'p1-0', 'p1-1', 'p1-2', 'p2-0', 'p2-1', 'p2-2',
    ]);
    expect(s.loading).toBe(false);
  });
});

// ── S-ui-shell-03 fix ─────────────────────────────────────────────────────
// The store's failure copy is catalog-backed, not raw English. Runtime pins
// assert the EXACT DEFAULT_MESSAGES value on the message-less reject path
// (an Error with an empty message → errMessage() returns the t() fallback);
// the source pins mirror the catalogRouting ROUTING_PINS idiom so a re-inline
// that happens to reuse the catalog string verbatim still reddens BY NAME.
describe('useMediaStore — localized failure copy (S-ui-shell-03)', () => {
  it('surfaces the exact catalog copy when a reject carries no message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('')));
    const s = useMediaStore();
    await s.fetchMedia('');
    expect(s.error).toBe(DEFAULT_MESSAGES.media.loadFailed);
  });

  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'useMediaStore.ts'), 'utf8');

  it('routes the load-failure fallback through t(\'media.loadFailed\')', () => {
    expect((source.match(/t\('media\.loadFailed'\)/g) ?? []).length).toBeGreaterThanOrEqual(1);
  });

  it('routes the range-exhaustion toast through t(\'media.titlesLoadFailed\')', () => {
    expect((source.match(/t\('media\.titlesLoadFailed'\)/g) ?? []).length).toBeGreaterThanOrEqual(1);
  });
});

// ---- server-scope invalidation (finding phlix-ui-shell-005, step S-ui-shell-06) ----

describe('useMediaStore — server-scope invalidation', () => {
  beforeEach(() => {
    // the persisted selection must not leak between these cases (the server
    // store rehydrates from localStorage when the fresh pinia creates it)
    localStorage.clear();
    setActivePinia(createPinia());
  });

  function perServerItems(prefixOnB: boolean) {
    fetchMock.mockImplementation((url: string, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      const p = prefixOnB && String(url).includes('srv-b') ? 'b' : 'a';
      return Promise.resolve(jsonResponse({ items: makeItems(p, 3), total: 30, limit: 24, offset: 0 }));
    });
  }

  it('switching servers wipes the grid and cache-hits nothing from the old server', async () => {
    perServerItems(true);
    const server = useServerStore();
    const s = useMediaStore();

    server.setCurrent('srv-a', 'A');
    await s.fetchMedia('/api/v1/servers/srv-a/proxy');
    expect(s.items.map((i) => i.id)).toEqual(['a-0', 'a-1', 'a-2']);

    server.setCurrent('srv-b', 'B');
    await nextTick();
    // server A's rows must not linger as server B's grid
    expect(s.items).toEqual([]);
    expect(s.total).toBe(0);

    await s.fetchMedia('/api/v1/servers/srv-b/proxy');
    // the switch must NOT serve A's cached page for B's identical query
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(s.items.map((i) => i.id)).toEqual(['b-0', 'b-1', 'b-2']);
  });

  it('scoped retention — switching back to A serves A from cache (no third call)', async () => {
    perServerItems(true);
    const server = useServerStore();
    const s = useMediaStore();

    server.setCurrent('srv-a', 'A');
    await s.fetchMedia('/api/v1/servers/srv-a/proxy');
    server.setCurrent('srv-b', 'B');
    await nextTick(); // settle the switch's epoch flush before the next load (production: store watchers flush first)
    await s.fetchMedia('/api/v1/servers/srv-b/proxy');
    server.setCurrent('srv-a', 'A');
    await nextTick(); // settle the switch's epoch flush before the next load (production: store watchers flush first)
    await s.fetchMedia('/api/v1/servers/srv-a/proxy');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(s.items.map((i) => i.id)).toEqual(['a-0', 'a-1', 'a-2']);
  });

  it('null -> server is a scope change: the unscoped page is not served under a server', async () => {
    const server = useServerStore();
    const s = useMediaStore();

    await s.fetchMedia(''); // server-less (media-app) scope
    expect(fetchMock).toHaveBeenCalledTimes(1);

    server.setCurrent('srv-a', 'A');
    await s.fetchMedia('');
    // the hub just re-pointed at srv-a's proxy — the old unscoped rows are a
    // different dataset and must not be replayed from cache
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('drops an in-flight old-server result that resolves after a switch', async () => {
    perServerItems(true);
    let resolveA: (r: Response) => void = () => {};
    fetchMock.mockImplementation(
      () => new Promise<Response>((res) => (resolveA = res)),
    );
    const server = useServerStore();
    const s = useMediaStore();

    server.setCurrent('srv-a', 'A');
    const p = s.fetchMedia('/api/v1/servers/srv-a/proxy');
    server.setCurrent('srv-b', 'B');
    await nextTick();
    resolveA(jsonResponse({ items: makeItems('a', 3), total: 30, limit: 24, offset: 0 }));
    await p;
    // the late A payload must be dropped by the scope guard, not spliced in
    expect(s.items).toEqual([]);
    expect(s.total).toBe(0);
  });

  it('facets are server-scoped: wiped on switch, retained per server', async () => {
    let facetCalls = 0;
    fetchMock.mockImplementation((url: string) => {
      if (isRoute(String(url), FACETS_PATH)) {
        facetCalls += 1;
        const g = String(url).includes('srv-b') ? 'B-genre' : 'A-genre';
        return Promise.resolve(jsonResponse({ genres: [g] }));
      }
      return Promise.resolve(jsonResponse({ items: [], total: 0, limit: 24, offset: 0 }));
    });
    const server = useServerStore();
    const s = useMediaStore();

    server.setCurrent('srv-a', 'A');
    await s.loadFacets('/api/v1/servers/srv-a/proxy');
    expect(s.serverFacets).toEqual({ genres: ['A-genre'] });
    await s.loadFacets('/api/v1/servers/srv-a/proxy');
    expect(facetCalls).toBe(1); // cached within scope

    server.setCurrent('srv-b', 'B');
    await nextTick();
    expect(s.serverFacets).toBeNull(); // A's facets must not advertise under B

    await s.loadFacets('/api/v1/servers/srv-b/proxy');
    expect(s.serverFacets).toEqual({ genres: ['B-genre'] });

    server.setCurrent('srv-a', 'A');
    await nextTick(); // settle the switch's epoch flush before the next load (production: store watchers flush first)
    await s.loadFacets('/api/v1/servers/srv-a/proxy');
    expect(s.serverFacets).toEqual({ genres: ['A-genre'] }); // scoped retention
    expect(facetCalls).toBe(2);
  });
});

// phlix-ui-shell-015 (S-ui-shell-08) — the account epoch. The media cache is
// keyed by SERVER scope only: on the plain-server host every account shares
// byte-identical keys, so the logout/login transition must wipe the grid AND
// every cache, and a late old-account payload must neither apply nor
// repopulate them (in-flight requests die on arrival, not on abort).
describe('useMediaStore — account-scope reset (phlix-ui-shell-015, S-ui-shell-08)', () => {
  it('an account epoch bump wipes the grid and drops the cache + facets cache', async () => {
    const auth = useAuthStore();
    const s = useMediaStore();
    await s.fetchMedia('');
    await s.loadFacets('');
    expect(s.items).toHaveLength(3);
    expect(s.serverFacets).not.toBeNull();
    expect(s.cache.size).toBe(1);

    auth.resetAllForAccount();
    await nextTick(); // settle the account watcher (production: flushes before the next render)

    expect(s.items).toEqual([]);
    expect(s.total).toBe(0);
    expect(s.serverFacets).toBeNull();
    expect(s.cache.size).toBe(0);

    await s.fetchMedia(''); // 3rd call: the grid cache died with the account
    await s.loadFacets(''); // 4th call: the facets cache died too
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('a late in-flight response neither applies to the grid nor repopulates the cache', async () => {
    const auth = useAuthStore();
    let resolveA: (r: Response) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise<Response>((res) => (resolveA = res)));
    const s = useMediaStore();
    const p = s.fetchMedia(''); // A's request, in flight

    auth.resetAllForAccount();
    await nextTick();

    // B's identical query must NOT dedupe onto A's in-flight promise...
    await s.fetchMedia('');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(s.total).toBe(30); // B's own response is the applied one

    resolveA(jsonResponse({ items: makeItems('stale', 3), total: 99 }));
    await p;
    // A's late result dies at the account supersede arm and its cache write is
    // refused (epoch moved on): B's rows stand and B's cache entry stays the
    // readable one — a third identical query serves from B's cache.
    expect(s.total).toBe(30);
    await s.fetchMedia('');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(s.items[0]).toMatchObject({ id: 'a-0' });
  });

  it('a late facets response after the bump cannot resurrect the wiped serverFacets', async () => {
    const auth = useAuthStore();
    let resolveF: (r: Response) => void = () => {};
    fetchMock.mockImplementationOnce((url: string) =>
      isRoute(String(url), FACETS_PATH)
        ? new Promise<Response>((res) => (resolveF = res))
        : Promise.resolve(jsonResponse({ items: makeItems('a', 3), total: 30 })),
    );
    const s = useMediaStore();
    const p = s.loadFacets('');
    auth.resetAllForAccount();
    await nextTick();
    resolveF(jsonResponse({ genres: ['A-genre'] }));
    await p;
    expect(s.serverFacets).toBeNull(); // A's facets never repopulate B's UI
  });
});
