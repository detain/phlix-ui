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
import { useProfileStore } from './useProfileStore';
import { useToastStore } from './useToastStore';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import type { MediaItem } from '../types/media-item';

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
    expect(s.items.map((i) => i?.id)).toEqual(['a-0', 'a-1', 'a-2']);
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

// ---- untrusted route query (finding phlix-ui-shell-017, step S-shell-017) ----
//
// applyQuery is the one place a string the visitor controls — a typed or
// bookmarked URL, a shared deep link, and the same shape read back out of
// localStorage by FilterBar's saved presets (applyPreset calls applyQuery) —
// becomes store state. Everything it writes flows into `queryParams`, into the
// cache key (buildMediaQuery) and into the request URL, so an unvalidated value
// is shipped to the server rather than dropped locally.
describe('useMediaStore — applyQuery validates the untrusted route query (phlix-ui__shell::S-shell-017)', () => {
  it('drops a type the filter bar does not offer instead of sending types[]=junk', () => {
    const s = useMediaStore();
    // `season` is the real-world case: a genuine media_items.type that the
    // filter bar deliberately never offers (it is reachable by drilling into a
    // series), so a hand-written link asking for it must not go out as a filter.
    s.applyQuery({ types: ['movie', 'not-a-type', 'season'] });
    expect(s.selectedTypes).toEqual(['movie']);
    expect(s.queryParams.types).toEqual(['movie']);
  });

  it('accepts exactly the types the store advertises (availableTypes is the filter set)', () => {
    const s = useMediaStore();
    const all = [...s.availableTypes];
    s.applyQuery({ types: [...all, 'image', 'bogus'] });
    // nothing of the valid set is over-filtered away…
    expect(s.selectedTypes).toEqual(all);
    // …and the junk is what did not survive.
    expect(all).toContain('photo');
    expect(s.selectedTypes).not.toContain('image');
  });

  it.each(['name', 'year', 'rating', 'runtime', 'date_added', 'genre', 'artist'])(
    'accepts the real sort field %s',
    (f) => {
      const s = useMediaStore();
      s.applyQuery({ sort: f, order: 'desc' });
      expect(s.sort).toBe(f);
      expect(s.order).toBe('desc');
    },
  );

  it('refuses a sort field outside the FIELD_DEFAULTS key set', () => {
    const s = useMediaStore();
    s.applyQuery({ sort: 'password' });
    expect(s.sort).toBe('name');
    expect(s.queryParams.sort).toBe('name');
  });

  it('refuses a repeated junk sort instead of taking its tail', () => {
    const s = useMediaStore();
    s.applyQuery({ sort: ['year', 'password'] });
    expect(s.sort).toBe('year');
    s.applyQuery({ sort: ['password', 'year'] });
    expect(s.sort).toBe('name');
  });

  it('refuses an order that is not asc/desc, and keeps a valid one beside a junk sort', () => {
    const s = useMediaStore();
    s.applyQuery({ order: 'ascending' });
    expect(s.order).toBe('asc');
    // a junk sort must not silently rewrite a legitimate order
    s.applyQuery({ sort: 'DROP TABLE media_items', order: 'desc' });
    expect(s.sort).toBe('name');
    expect(s.order).toBe('desc');
  });

  it.each([
    // [yearFrom, yearTo, expected yearFrom, expected yearTo]
    ['abc', 'NaN', undefined, undefined],
    ['1998abc', '2024', undefined, 2024],
    ['Infinity', '-Infinity', undefined, undefined],
    ['2000', '  ', 2000, undefined],
  ])('drops the unparseable year leg instead of sending it (%s, %s)', (from, to, expFrom, expTo) => {
    const s = useMediaStore();
    s.applyQuery({ yearFrom: from, yearTo: to });
    expect(s.yearFrom).toBe(expFrom);
    expect(s.yearTo).toBe(expTo);
    expect(s.queryParams.yearFrom).toBe(expFrom);
    expect(s.queryParams.yearTo).toBe(expTo);
  });

  it('keeps a well-formed year range untouched', () => {
    const s = useMediaStore();
    s.applyQuery({ yearFrom: '1998', yearTo: '2024' });
    expect(s.yearFrom).toBe(1998);
    expect(s.yearTo).toBe(2024);
    expect(s.queryParams.yearFrom).toBe(1998);
    expect(s.queryParams.yearTo).toBe(2024);
  });

  it('REGRESSION: a junk/NaN route query never reaches the request URL', async () => {
    const s = useMediaStore();
    s.applyQuery({
      types: ['garbage'],
      sort: 'password',
      order: 'sideways',
      yearFrom: 'not-a-year',
      yearTo: 'NaN',
    });
    await s.fetchMedia('');
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).not.toContain('garbage');
    expect(url).not.toContain('password');
    expect(url).not.toContain('sideways');
    expect(url).not.toContain('not-a-year');
    expect(url).not.toContain('NaN');
    expect(url).not.toMatch(/types(\[\]|%5B%5D)=/);
    expect(url).not.toMatch(/yearFrom=/);
    expect(url).not.toMatch(/yearTo=/);
    // and the legs it does carry are the validated defaults
    expect(url).toContain('sort=name');
    expect(url).toContain('order=asc');
  });

  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'useMediaStore.ts'), 'utf8');
  const applyQueryCode = source
    .slice(source.indexOf('function applyQuery('), source.indexOf('function reset('))
    // Comments MUST be stripped before these assertions. Measured during this
    // step: with them in place, replacing the FIELD_DEFAULTS membership test
    // with a duplicated hardcoded list still passed, because the surrounding
    // prose names the table — a check that matches a comment is decoration.
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  it('applyQuery membership-tests types against availableTypes and sort against FIELD_DEFAULTS (no duplicated list)', () => {
    // These two legs are the whole point of the step, and both must read the
    // store's OWN sets: a second hardcoded whitelist here would drift the moment
    // a chip or a sortable column is added, and the drift would be a silent
    // rejection of a filter the UI offers.
    expect(applyQueryCode).toContain('availableTypes');
    expect(applyQueryCode).toContain('FIELD_DEFAULTS');
    expect(applyQueryCode).toContain('SORT_ORDERS');
    expect(applyQueryCode).toMatch(/parseYearParam\(q\.yearFrom\)/);
    expect(applyQueryCode).toMatch(/parseYearParam\(q\.yearTo\)/);
    // …and the leg must not be re-declaring the column list locally.
    expect(applyQueryCode).not.toMatch(/'name'\s*,\s*'year'/);
  });

  it('parseYearParam guards with Number.isFinite and treats a blank value as unset', () => {
    const parseYearCode = source
      .slice(source.indexOf('function parseYearParam('), source.indexOf('function applyQuery('))
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');
    expect(parseYearCode).toContain('Number.isFinite');
    expect(parseYearCode).toMatch(/trim\(\) === ''/);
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

  // phlix-ui__shell::S-shell-018 (finding ui-shell-018): the fill must not copy
  // the whole pre-sized buffer per page. On a virtualized scroll the grid is
  // sized to `total` (thousands of slots), and every page fetched during the
  // scroll used to pay an O(total) `slice()` + reassign + deep reactive walk —
  // on TV-class hardware, during exactly the paging that scrolls.
  it('placePage mutates the buffer IN PLACE — no full-array copy per page (ui-shell-018)', async () => {
    fetchMock = offsetAware();
    vi.stubGlobal('fetch', fetchMock);
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia(''); // page 0 → items[0..2]
    const buffer = s.items;
    const row0 = s.items[0];

    await s.ensureRange('', 9, 12); // fills the page at absolute offset 9

    // Same array object — the fill wrote INTO it. The pre-fix implementation
    // built a copy and reassigned, so this identity check is the strategy pin:
    // a re-slice of the total-length buffer per page is what must not come back.
    expect(s.items).toBe(buffer);
    // The page landed at its absolute index; the untouched row kept its identity.
    expect(s.items[9]?.id).toBe('o9-0');
    expect(s.items[0]).toBe(row0);
    // The buffer grew to cover the page, and the gap in between is still
    // skeleton — the shape the copy-and-reassign produced, byte-for-byte.
    expect(s.items).toHaveLength(12);
    expect(s.items[3]).toBeUndefined();
    expect(s.items[8]).toBeUndefined();
  });

  it('placePage source carries no slice-copy and no buffer reassignment (ui-shell-018)', () => {
    // The behavioral identity pin above can be satisfied by an implementation
    // that copies once and mutates after; this reads the function's own body
    // (comments stripped — prose naming the strategy must not make a check pass,
    // same law as the applyQuery source pin above).
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'useMediaStore.ts'), 'utf8');
    const placePageCode = src
      .slice(src.indexOf('function placePage('), src.indexOf('async function fetchPageWithRetry('))
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');
    expect(placePageCode).not.toContain('.slice('); // no full-array copy
    expect(placePageCode).not.toMatch(/items\.value\s*=/); // no reassign of the buffer
    expect(placePageCode).toMatch(/buffer\[pageOffset \+ k\]/); // direct in-place index write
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

describe('useMediaStore — availableGenres (derived)', () => {
  // S-ui-shell-10 (phlix-ui-shell-028): the store consumes no server facets —
  // the exported-but-zero-caller loadFacets/serverFacets seam was retired, so
  // these pins document that the genre list is derived from the loaded items.
  it('derives the sorted unique genre set from the loaded items', async () => {
    const s = useMediaStore();
    s.reset();
    await s.fetchMedia('');
    // The buffer is sparse by contract now (`(MediaItem | undefined)[]`,
    // phlix-ui__shell::S-shell-018), so the slots this test rewrites are read with
    // a guard and the skeleton branch is asserted rather than assumed: index 5 is
    // past the 3-item page and must contribute no genre.
    s.items[0] = { ...s.items[0]!, genres: ['Action', 'Thriller'] };
    s.items[1] = { ...s.items[1]!, genres: ['Comedy', 'Action'] };
    s.items[2] = { ...s.items[2]!, genres: ['Drama'] };
    expect(s.items[5]).toBeUndefined();
    expect(s.availableGenres).toEqual(['Action', 'Comedy', 'Drama', 'Thriller']);
  });

  it('is empty while no items are loaded', () => {
    const s = useMediaStore();
    s.reset();
    expect(s.availableGenres).toEqual([]);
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

describe('useMediaStore — access-recency cache eviction', () => {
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

    // Nothing was read between the inserts, so no entry has any recency claim
    // and the eviction order collapses onto insertion order: the first key goes.
    expect(store.cache.has(firstKey)).toBe(false);

    // The most recent entry (offset=300) should still be in cache
    const lastKey = store.cacheKey({ ...store.queryParams, offset: 300 });
    expect(store.cache.has(lastKey)).toBe(true);
  });

  it('a cache hit DOES promote the entry — eviction is access-recency, not insertion order (ui-shell-064)', async () => {
    // phlix-ui-shell-013 pinned the opposite law: the comments promised LRU while
    // the implementation was hit-blind FIFO, and the two eviction tests above
    // could not tell the models apart because they never touch an entry between
    // insert and evict. This test is the discriminator: it accesses the oldest
    // entry through the store's own hit path immediately before the eviction, so
    // a hit-blind FIFO drops it while a recency-aware cache must spare it and
    // take the next-oldest instead. Measured both ways on this checkout: with the
    // promotion removed from cacheHit() and the write path, the two asserts at the
    // bottom are the only failures in the file.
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
    // short-circuits on a fresh entry) — a recency hit that must re-order it.
    await store.prefetch('', { offset: 0 });
    expect(callCount).toBe(100); // the hit never reached the network
    expect(store.cache.has(oldestKey)).toBe(true); // ...and the entry is still there

    // The 101st insert evicts exactly one entry.
    await store.prefetch('', { offset: 300 });
    expect(store.cache.size).toBe(100);

    // Recency law: the hit moved offset=0 to the tail, so it survives the cut and
    // the victim is the entry that has now been least-recently-used the longest —
    // offset=3. Under the old hit-blind FIFO the two asserts below are exactly the
    // pair that flips, so neither model can pass both directions.
    expect(store.cache.has(oldestKey)).toBe(true);
    expect(store.cache.has(secondOldestKey)).toBe(false);
  });

  it('promotion renews eviction recency but NOT the TTL clock', async () => {
    // The other half of the law: a hit is allowed to change an entry's eviction
    // rank and nothing else. If cacheHit() re-stamped `ts`, a page scrolled back
    // over every 59s would live forever and the TTL would stop bounding staleness
    // at all — so this asserts the age survives promotion.
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const store = useMediaStore();
    store.limit = 3;

    let callCount = 0;
    fetchMock.mockImplementation((_url: string) => {
      const i = callCount++;
      return Promise.resolve(jsonResponse({ items: makeItems(`offset${i}`, 3), total: 303, limit: 3, offset: i * 3 }));
    });

    await store.prefetch('', { offset: 0 });
    expect(callCount).toBe(1);
    const key = store.cacheKey({ ...store.queryParams, offset: 0 });

    // Halfway through its life, hit the entry: served from cache, and its stored
    // timestamp must be the ORIGINAL insert, not the moment of the hit.
    vi.setSystemTime(30_000);
    await store.prefetch('', { offset: 0 });
    expect(callCount).toBe(1); // the hit was served from cache
    expect(store.cache.get(key)!.ts).toBe(0); // promotion did not renew the age

    // 61s after the insert — past TTL from the original write, so the hit at t=30s
    // bought it no extra life. It refetches.
    vi.setSystemTime(61_000);
    await store.prefetch('', { offset: 0 });
    expect(callCount).toBe(2);
  });

  it('a refetch of an expired entry re-ranks it at the tail, not at its original slot', async () => {
    // Map.set on an EXISTING key overwrites in place and KEEPS its iteration
    // position, so a write path that skipped the delete would hand a page refreshed
    // 100 fetches later the eviction rank of the fetch that first inserted it —
    // fresh content, stale rank, evicted next. This pins the delete-then-set.
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const store = useMediaStore();
    store.limit = 3;

    let callCount = 0;
    fetchMock.mockImplementation((_url: string) => {
      const i = callCount++;
      return Promise.resolve(jsonResponse({ items: makeItems(`offset${i}`, 3), total: 303, limit: 3, offset: i * 3 }));
    });

    // offset=0 is first-inserted; fill the rest of the cache up to CACHE_MAX.
    await store.prefetch('', { offset: 0 });
    for (let i = 1; i < 100; i++) {
      await store.prefetch('', { offset: i * 3 });
    }
    const oldestKey = store.cacheKey({ ...store.queryParams, offset: 0 });
    const secondOldestKey = store.cacheKey({ ...store.queryParams, offset: 3 });

    // Let offset=0 expire, then refetch it. Nothing else is touched, so a
    // position-preserving write would leave it at the head as the eviction victim.
    vi.setSystemTime(61_000);
    await store.prefetch('', { offset: 0 });
    expect(store.cache.get(oldestKey)!.ts).toBe(61_000);

    // One new entry tips the cap; the victim must be the genuinely least-recently-
    // used page (offset=3), not the one that was just rewritten.
    await store.prefetch('', { offset: 300 });
    expect(store.cache.size).toBe(100);
    expect(store.cache.has(oldestKey)).toBe(true);
    expect(store.cache.has(secondOldestKey)).toBe(false);
  });
});

describe('useMediaStore — a superseded append is dropped (audit #4)', () => {
  it('does not splice an in-flight append rows onto the newer query', async () => {
    const s = useMediaStore();
    s.limit = 3;
    await s.fetchMedia(''); // page 0 of query #1 → a-0..a-2
    expect(s.items.map((i) => i?.id)).toEqual(['a-0', 'a-1', 'a-2']);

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
    expect(s.items.map((i) => i?.id)).toEqual(['c-0', 'c-1', 'c-2']);

    // The old query's page-1 body lands LATE. Pre-fix, appends were untracked
    // and `key === activeKey` can never hold for one, so these stale rows were
    // spliced onto q2's result.
    resolveAppend(jsonResponse({ items: makeItems('b', 3), total: 6, limit: 3, offset: 3 }));
    await appendP;

    expect(s.items.map((i) => i?.id)).toEqual(['c-0', 'c-1', 'c-2']); // no b-* rows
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
    expect(s.items.map((i) => i?.id)).toEqual([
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
    expect(s.items.map((i) => i?.id)).toEqual(['a-0', 'a-1', 'a-2']);

    server.setCurrent('srv-b', 'B');
    await nextTick();
    // server A's rows must not linger as server B's grid
    expect(s.items).toEqual([]);
    expect(s.total).toBe(0);

    await s.fetchMedia('/api/v1/servers/srv-b/proxy');
    // the switch must NOT serve A's cached page for B's identical query
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(s.items.map((i) => i?.id)).toEqual(['b-0', 'b-1', 'b-2']);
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
    expect(s.items.map((i) => i?.id)).toEqual(['a-0', 'a-1', 'a-2']);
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
});

// phlix-ui-shell-015 (S-ui-shell-08) — the account epoch. The media cache is
// keyed by SERVER scope only: on the plain-server host every account shares
// byte-identical keys, so the logout/login transition must wipe the grid AND
// every cache, and a late old-account payload must neither apply nor
// repopulate them (in-flight requests die on arrival, not on abort).
describe('useMediaStore — account-scope reset (phlix-ui-shell-015, S-ui-shell-08)', () => {
  it('an account epoch bump wipes the grid and drops the media cache', async () => {
    const auth = useAuthStore();
    const s = useMediaStore();
    await s.fetchMedia('');
    expect(s.items).toHaveLength(3);
    expect(s.cache.size).toBe(1);

    auth.resetAllForAccount();
    await nextTick(); // settle the account watcher (production: flushes before the next render)

    expect(s.items).toEqual([]);
    expect(s.total).toBe(0);
    expect(s.cache.size).toBe(0);

    await s.fetchMedia(''); // 2nd call: the grid cache died with the account
    expect(fetchMock).toHaveBeenCalledTimes(2);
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
});

// phlix-ui__shell::S-shell-006 — the PROFILE epoch. The useProfileStore.ts:14
// docblock advertises that "the media grid cache ... watches profiles.epoch";
// before this landed the claim was a page-level courtesy (LibraryPage/BrowsePage
// each called store.clearCache() from their OWN watcher) and the store itself
// was blind to a switch — its keys carry server scope only and `accountEpoch`
// does not move when the account stays alive and only the profile changes. So
// any consumer that read the store without installing that page watcher served
// the previous profile's rows — including their per-profile watched-state —
// under byte-identical keys. These cases pin the STORE-level invalidation as
// shipped behavior, and they assert the OBSERVABLE consequence (the cache entry
// is dropped, the kid's re-issued query goes to the network and comes back
// kid-scoped), never merely "epoch changed value" — the vacuous-green this
// finding exists to prevent.
describe('useMediaStore — profile-switch invalidation (phlix-ui__shell::S-shell-006)', () => {
  const ADULT_TOKEN = 'AT-ADULT';
  const KID_TOKEN = 'AT-KID';

  /** A media row carrying per-profile watched-state, exactly as the server
   *  shapes it (user_data.watched is the per-profile eye toggle). */
  function watchedItem(id: string, watched: boolean): MediaItem {
    return {
      id,
      name: id,
      type: 'movie',
      poster_url: null,
      genres: [],
      year: 2000,
      rating: null,
      runtime: null,
      overview: null,
      actors: [],
      director: null,
      created_at: null,
      updated_at: null,
      user_data: { favorite: false, rating: null, watched },
    };
  }

  function profileRow(id: string, isActive: boolean): Record<string, unknown> {
    return {
      id,
      user_id: 'u1',
      name: id,
      avatar_url: null,
      is_active: isActive,
      is_admin: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
  }

  /**
   * Fake the server's per-profile scoping: `GET /api/v1/media` answers with the
   * ADULT's watched=true rows under the adult bearer and the KID's watched=false
   * rows under the kid bearer — the JWT profile claim that
   * `ProfilesController::switchProfile` re-mints. Records each media request's
   * Authorization header so a test can prove the kid's call carried the NEW
   * token (a real scope change, not a same-token replay).
   */
  function stubProfileScopedBackend(): { mediaAuth: string[]; mediaCalls: () => number } {
    const mediaAuth: string[] = [];
    let mediaCount = 0;
    fetchMock.mockImplementation((url: unknown, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      const u = String(url);
      const method = (init?.method ?? 'GET').toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      if (method === 'GET' && /\/api\/v1\/profiles$/.test(u)) {
        return Promise.resolve(jsonResponse({ profiles: [profileRow('p1', true), profileRow('p2', false)] }));
      }
      if (method === 'POST' && /\/api\/v1\/profiles\/p2\/switch$/.test(u)) {
        return Promise.resolve(jsonResponse({
          access_token: KID_TOKEN,
          refresh_token: 'RT-KID',
          profile_id: 'p2',
          token_type: 'Bearer',
          expires_in: 3600,
          user: { id: 'u1', email: 'a@b.c', is_admin: false },
        }));
      }
      if (method === 'GET' && /\/api\/v1\/media/.test(u)) {
        const auth = headers['Authorization'] ?? '';
        mediaAuth.push(auth);
        mediaCount += 1;
        const isKid = auth.includes(KID_TOKEN);
        const items = isKid ? [watchedItem('kid-1', false)] : [watchedItem('adult-1', true)];
        return Promise.resolve(jsonResponse({ items, total: items.length, limit: 24, offset: 0 }));
      }
      throw new Error(`unstubbed route: ${method} ${u}`);
    });
    return { mediaAuth, mediaCalls: () => mediaCount };
  }

  function loginAsAdult(): void {
    localStorage.clear();
    localStorage.setItem('access_token', ADULT_TOKEN);
    localStorage.setItem('refresh_token', 'RT-ADULT');
    useAuthStore().user = { id: 'u1', email: 'a@b.c', is_admin: false } as never;
  }

  it('switchTo drops the cached adult rows; the kid refetches kid-scoped data and never reads the adult watched-state from cache', async () => {
    const { mediaAuth, mediaCalls } = stubProfileScopedBackend();
    loginAsAdult();
    const profiles = useProfileStore();
    const s = useMediaStore();

    await profiles.load(); // boot adoption: activeProfileId null → p1 (no epoch bump)
    expect(profiles.activeProfileId).toBe('p1');
    expect(profiles.epoch).toBe(0);

    await s.fetchMedia(''); // adult's query, cached under the shared (profile-blind) key
    expect(s.items.map((i) => i?.id)).toEqual(['adult-1']);
    expect(s.items[0]!.user_data?.watched).toBe(true);
    expect(s.cache.size).toBe(1);
    expect(mediaCalls()).toBe(1);

    expect(await profiles.switchTo('p2')).toBe(true); // p1 → p2: a real scope change
    expect(profiles.epoch).toBe(1);
    await nextTick(); // settle the id→epoch watcher and the store's epoch→clear watcher

    // OBSERVABLE invalidation: the entry the adult wrote is GONE and the grid is
    // wiped — not merely "epoch incremented". A store that ignored the epoch
    // would still hold the adult's watched=true row here.
    expect(s.cache.size).toBe(0);
    expect(s.items).toEqual([]);
    expect(s.total).toBe(0);

    // The kid's re-issued IDENTICAL query must go to the NETWORK (no cache hit)
    // and come back kid-scoped: watched=false. This is the load-bearing arm —
    // it is exactly the leak the docblock claims is closed.
    await s.fetchMedia('');
    expect(mediaCalls()).toBe(2);
    expect(s.items.map((i) => i?.id)).toEqual(['kid-1']);
    expect(s.items[0]!.user_data?.watched).toBe(false);
    // And the kid's request carried the re-minted kid bearer, proving the
    // server-side scope actually moved (not a same-token replay of the adult).
    expect(mediaAuth[mediaAuth.length - 1]).toBe(`Bearer ${KID_TOKEN}`);
  });

  it('an adult response in flight across the switch neither applies to the kid grid nor repopulates the cache', async () => {
    // The in-flight half: networkFetch's write-time and dedupe guards must carry
    // the PROFILE epoch (not only the account epoch), so an adult payload that
    // lands AFTER the switch cannot re-enter the cache the profile watcher just
    // wiped, and the kid's identical query does not dedupe onto the adult's
    // half-finished call.
    loginAsAdult();
    let resolveAdult: (r: Response) => void = () => {};
    let mediaCount = 0;
    fetchMock.mockImplementation((url: unknown, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      const u = String(url);
      const method = (init?.method ?? 'GET').toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      if (method === 'GET' && /\/api\/v1\/profiles$/.test(u)) {
        return Promise.resolve(jsonResponse({ profiles: [profileRow('p1', true), profileRow('p2', false)] }));
      }
      if (method === 'POST' && /\/api\/v1\/profiles\/p2\/switch$/.test(u)) {
        return Promise.resolve(jsonResponse({
          access_token: KID_TOKEN,
          refresh_token: 'RT-KID',
          profile_id: 'p2',
          token_type: 'Bearer',
          expires_in: 3600,
          user: { id: 'u1', email: 'a@b.c', is_admin: false },
        }));
      }
      if (method === 'GET' && /\/api\/v1\/media/.test(u)) {
        mediaCount += 1;
        if ((headers['Authorization'] ?? '').includes(KID_TOKEN)) {
          return Promise.resolve(jsonResponse({ items: [watchedItem('kid-1', false)], total: 1, limit: 24, offset: 0 }));
        }
        // adult's request: held open so the switch lands mid-flight
        return new Promise<Response>((res) => (resolveAdult = res));
      }
      throw new Error(`unstubbed route: ${method} ${u}`);
    });

    const profiles = useProfileStore();
    const s = useMediaStore();
    await profiles.load();
    const p = s.fetchMedia(''); // adult's request, in flight (held)
    await nextTick(); // let networkFetch register the in-flight entry

    expect(await profiles.switchTo('p2')).toBe(true);
    await nextTick(); // settle the profile watcher's cache clear

    // The kid's identical query must NOT dedupe onto the adult's in-flight
    // promise — it issues its own request.
    await s.fetchMedia('');
    expect(mediaCount).toBe(2);
    expect(s.items.map((i) => i?.id)).toEqual(['kid-1']);
    expect(s.items[0]!.user_data?.watched).toBe(false);

    // The adult's late payload now resolves: it is dropped by the supersede arm
    // and its cache write is refused (profile epoch moved on). A third identical
    // kid query still serves from the KID's cache entry — the adult payload never
    // poisoned it.
    resolveAdult(jsonResponse({ items: [watchedItem('adult-1', true)], total: 1, limit: 24, offset: 0 }));
    await p;
    expect(s.items.map((i) => i?.id)).toEqual(['kid-1']);
    expect(s.items[0]!.user_data?.watched).toBe(false);
    await s.fetchMedia('');
    expect(mediaCount).toBe(2); // cache hit — no third network call, and it is the kid's entry
  });

  it('a post-switch adult payload is refused its cache write by the write-time arm ALONE', async () => {
    // The test above cannot pin networkFetch's write-time check: it asks a
    // question the DEDUPE arm answers first (the kid's query is issued while the
    // adult's promise is still in flight, so :353 refuses the merge and the kid
    // re-issues), and its last assertion only counts calls — which stay at 2
    // whether the refused write was refused or not, because the kid's own entry
    // is already there. Deleting ONLY the profile term at :371 left every test in
    // this file green while the kid's grid served the adult's watched=true row out
    // of cache. This case is built so no other arm can answer for it:
    //   · the adult leg is `prefetch`, which is UNTRACKED — it never sets
    //     activeKey, so fetchMedia's supersede guard (:550-554) is not on the path;
    //   · the kid issues its request only AFTER the adult response has landed, so
    //     the in-flight entry is gone and the dedupe guard is never consulted;
    //   · the store watcher has already fired, on a cache the adult had not yet
    //     reached — a clear of nothing.
    // What remains between the late adult payload and a cache entry keyed by a
    // string byte-identical to the kid's own is :371 and nothing else.
    //
    // Production shape — and why the arm is NOT redundant belt-and-braces: the
    // untracked leg is the one LibraryPage's virtual scroll actually drives
    // (`store.ensureRange`, LibraryPage.vue:495 → fetchPageWithRetry →
    // networkFetch with track=false). Scroll a page in, switch profile while that
    // fetch is in flight: the watcher's generation bump does stop
    // fetchPageWithRetry splicing the rows into the visible grid, but the CACHE
    // WRITE has already happened — inside networkFetch's .then, before any
    // generation check runs. The kid's later read of that page offset then hits
    // the adult's entry, and watched-state is per-profile, so the kid gets the
    // adult's eye toggle with no network call at all. Nothing else on that path
    // can refuse the write: :353 answers only a request issued DURING the flight,
    // and :550-554 is fetchMedia's own guard, which this leg never enters. (The
    // store's public `prefetch` is the same leg and is what this case drives —
    // cheaply, since it needs no grid geometry.)
    loginAsAdult();
    let resolveAdult: (r: Response) => void = () => {};
    let mediaCount = 0;
    const mediaAuth: string[] = [];
    fetchMock.mockImplementation((url: unknown, init?: RequestInit) => {
      if (init?.signal) signals.push(init.signal);
      const u = String(url);
      const method = (init?.method ?? 'GET').toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      if (method === 'GET' && /\/api\/v1\/profiles$/.test(u)) {
        return Promise.resolve(jsonResponse({ profiles: [profileRow('p1', true), profileRow('p2', false)] }));
      }
      if (method === 'POST' && /\/api\/v1\/profiles\/p2\/switch$/.test(u)) {
        return Promise.resolve(jsonResponse({
          access_token: KID_TOKEN,
          refresh_token: 'RT-KID',
          profile_id: 'p2',
          token_type: 'Bearer',
          expires_in: 3600,
          user: { id: 'u1', email: 'a@b.c', is_admin: false },
        }));
      }
      if (method === 'GET' && /\/api\/v1\/media/.test(u)) {
        const auth = headers['Authorization'] ?? '';
        mediaAuth.push(auth);
        mediaCount += 1;
        if (auth.includes(KID_TOKEN)) {
          return Promise.resolve(jsonResponse({ items: [watchedItem('kid-1', false)], total: 1, limit: 24, offset: 0 }));
        }
        // adult's prefetch: held open so it lands after the switch AND after the
        // kid's cache read has been refused a hit — no other request dedupes it.
        return new Promise<Response>((res) => (resolveAdult = res));
      }
      throw new Error(`unstubbed route: ${method} ${u}`);
    });

    const profiles = useProfileStore();
    const s = useMediaStore();
    await profiles.load();

    // The key carries server scope + query and NO profile fragment (that is the
    // defect this seat cures), so the adult's write and the kid's read address one
    // and the same string — asserted, not assumed.
    const sharedKey = s.cacheKey({ ...s.queryParams });

    const pf = s.prefetch('');
    // Flush past the microtask chain that dispatches the request, so the adult
    // call is verifiably in flight before the switch is asked to matter.
    await new Promise((r) => setTimeout(r, 0));
    expect(mediaCount).toBe(1);
    expect(mediaAuth[0]).toBe(`Bearer ${ADULT_TOKEN}`);

    expect(await profiles.switchTo('p2')).toBe(true);
    await nextTick(); // settle the profile watcher: it clears a cache that is still empty
    expect(s.cache.size).toBe(0);

    resolveAdult(jsonResponse({ items: [watchedItem('adult-1', true)], total: 1, limit: 24, offset: 0 }));
    await pf; // the adult payload lands AFTER the switch

    // THE LOAD-BEARING ASSERT: the write is refused. Remove ONLY :371's profile
    // term and this flips to `true` — the adult's watched=true row is now the
    // entry sitting under the kid's own key.
    expect(s.cache.has(sharedKey)).toBe(false);
    expect(s.cache.size).toBe(0);

    // And the observable consequence for the kid: its first read of that page
    // goes to the NETWORK (no hit on a poisoned entry) and comes back
    // kid-scoped, carrying the re-minted kid bearer.
    await s.fetchMedia('');
    expect(mediaCount).toBe(2);
    expect(mediaAuth[mediaAuth.length - 1]).toBe(`Bearer ${KID_TOKEN}`);
    expect(s.items.map((i) => i?.id)).toEqual(['kid-1']);
    expect(s.items[0]!.user_data?.watched).toBe(false);
    // What stands under the key afterwards is the kid's row, not a repopulated
    // adult one.
    expect(s.cache.get(sharedKey)?.items.map((i) => i.id)).toEqual(['kid-1']);
  });
});
