/**
 * Pinia media store — the browse query state: filters, sort and pagination.
 * Genre options are DERIVED from the loaded items (see availableGenres).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { MediaItem, MediaType } from '../types/media-item';
import type { LibraryQueryParams } from '../types/library-query';
import { ApiClient } from '../api/client';
import { errMessage } from '../api/errors';
import { buildMediaQuery, buildMediaUrl } from '../api/media-query';
import { useMessages } from '../composables/useMessages';
import { useServerStore } from './useServerStore';
import { useAuthStore } from './useAuthStore';
import { useProfileStore } from './useProfileStore';
import { useToastStore } from './useToastStore';

export type SortField = 'name' | 'year' | 'rating' | 'date_added' | 'runtime' | 'genre' | 'artist';
export type SortOrder = 'asc' | 'desc';

interface MediaResponse {
    items: MediaItem[];
    total: number;
    limit: number;
    offset: number;
}

interface CacheEntry {
    items: MediaItem[];
    total: number;
    ts: number;
}

/** Cache TTL (ms). A query re-issued within this window is served from memory. */
const CACHE_TTL = 60_000;
/** Max cache entries — eviction fires once the map grows past this, dropping
 *  the LEAST-RECENTLY-ACCESSED entry. Every hit path below reads through
 *  `cacheHit`, which re-inserts the entry it serves so it lands at the tail of
 *  the Map's iteration order: a page that keeps being revisited can no longer
 *  age out in pure insertion order and take its neighbours with it, the way the
 *  hit-blind FIFO this replaces did (finding ui-shell-064). */
const CACHE_MAX = 100;
/** Debounce for search-driven refetch (ms). */
const SEARCH_DEBOUNCE = 250;
/**
 * ensureRange page-fetch retry policy (S35). A random-access page fetch that
 * fails used to be swallowed silently, stranding those grid slots as skeletons
 * forever. We now retry a small, FIXED number of times with a short backoff
 * (bounded — never an infinite loop, never event-loop hammering) and, only if
 * every attempt is exhausted, surface a single toast so the failure is visible.
 */
const ENSURE_RANGE_MAX_ATTEMPTS = 3;
const ENSURE_RANGE_RETRY_DELAY_MS = 500;

/**
 * The sortable columns and the order each one defaults to. Declared at module
 * scope (it was inside the setup body until phlix-ui__shell::S-shell-017) so
 * `applyQuery` — which validates an untrusted `sort` against THIS key set — can
 * read it without a forward reference, and so the table has exactly one owner.
 * A new sortable column is added here and nowhere else.
 */
const FIELD_DEFAULTS: Record<SortField, SortOrder> = {
    name: 'asc',
    year: 'desc',
    rating: 'desc',
    runtime: 'desc',
    date_added: 'desc',
    genre: 'asc',
    artist: 'asc',
};

/** The orders a route may ask for — the two members of `SortOrder`. */
const SORT_ORDERS: readonly SortOrder[] = ['asc', 'desc'];

function isAbort(e: unknown): boolean {
    return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/** Non-blocking delay for the bounded ensureRange retry backoff. */
function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * useMediaStore (rewritten R1.2) — same public API as 0.7.0 plus:
 *   · query-keyed in-memory cache (TTL) — instant back/forward + revisited pages
 *   · in-flight dedupe + AbortController (superseded filter queries are cancelled)
 *   · debounced search refetch (scheduleFetch)
 *   · prefetch(params) to warm the cache (hover / next page)
 *   · URL-sync helpers (toQuery / applyQuery) — wire with bindMediaStoreToRouter
 */
export const useMediaStore = defineStore('media', () => {
    /**
     * The grid buffer, laid out at ABSOLUTE index = server offset.
     *
     * `undefined` is a first-class member of this array, not an accident of it
     * being short: the grid is sized to `total` up front and only the pages that
     * have been fetched (or scrolled to) hold a row, so the rest are skeleton
     * slots (finding ui-shell-019). Typing the buffer `MediaItem[]` made that
     * deliberate hole a lie every consumer read through — `items[i]` claimed a
     * `MediaItem` and handed back `undefined`. The element type now says what the
     * buffer actually holds, so each access site is written with the skeleton in
     * mind (see `availableGenres` below, `ensureRange`'s skip, and the guards in
     * `MediaGrid.vue` / `LibraryPage.vue`).
     */
    const items = ref<(MediaItem | undefined)[]>([]);
    const total = ref(0);
    const loading = ref(false);
    const error = ref<string | null>(null);

    // Failure copy resolves through the same PhlixAppConfig.messages seam
    // useAuthStore/useUserItemDataStore adopted — honored inside an app
    // context, English DEFAULT_MESSAGES fallbacks outside one.
    const { t } = useMessages();

    // Server selection scope (finding phlix-ui-shell-005): on the hub every
    // request this store makes is served by the CURRENT paired server, so a
    // server switch is a cache-invalidation event for everything holding the
    // old server's rows. The epoch is bumped by `useServerStore` itself;
    // this store never writes it.
    const serverStore = useServerStore();
    // phlix-ui-shell-015 (S-ui-shell-08): the account epoch. Cache keys carry
    // SERVER scope only — on a plain (non-hub) server currentServerId stays
    // null across accounts, so a new account's queries hit byte-identical
    // keys. Every cache/facet a dead account warmed is refused read and
    // refused write; the watcher below drops the displayed state outright.
    const authStore = useAuthStore();
    // phlix-ui__shell::S-shell-006: the PROFILE epoch. A profile switch
    // re-mints the JWT (the profile claim scopes favorites/history/watched
    // server-side) but does NOT move `accountEpoch` — the account is alive and
    // unchanged — so every arm of the account watcher below is blind to it,
    // and the cache keys carry no profile fragment. Until this watcher landed
    // the invalidation on switch lived ONLY in each consuming page's own
    // `watch(() => profiles.epoch, … store.clearCache())`; any consumer that
    // reads the store without installing that watcher (a prefetch, a future
    // page) served the previous profile's rows — including their per-profile
    // watched-state — under byte-identical keys. The useProfileStore docblock
    // has always advertised "the media grid cache watches profiles.epoch";
    // this makes the claim shipped behavior instead of a page-level courtesy.
    const profileStore = useProfileStore();

    /** Lazily-constructed, long-lived ApiClient — reused across all fetch calls.
     *  When apiBase changes between calls we call setBaseUrl() instead of
     *  allocating a fresh client, so the token store (default: localStorage) is
     *  preserved and the instance-level refresh promise stays valid. */
    let apiClient: ApiClient | null = null;

    const search = ref('');
    const selectedGenres = ref<string[]>([]);
    const yearFrom = ref<number | undefined>(undefined);
    const yearTo = ref<number | undefined>(undefined);
    const selectedRatings = ref<string[]>([]);
    const selectedTypes = ref<MediaType[]>([]);
    const matchStatus = ref<'' | 'matched' | 'unmatched'>('');
    const selectedActors = ref<string[]>([]);
    const selectedCompanies = ref<string[]>([]);
    const sort = ref<SortField>('name');
    const order = ref<SortOrder>('asc');
    const limit = ref(24);
    const offset = ref(0);
    // When set, every fetch is scoped to this one library (the dedicated library
    // page). It is identified by the route, NOT the FilterBar, so it is kept out
    // of toQuery()/applyQuery() (the filter URL-sync) and set via setLibraryId().
    const libraryId = ref<string | undefined>(undefined);
    // When true, the grid requests top-level items only (movies + series),
    // hiding seasons/episodes so a series library shows shows rather than a flat
    // dump of every episode. Like libraryId it is a route/page concern (set via
    // setTopLevel), so it's kept out of the FilterBar URL-sync. The server
    // ignores it while a search is active, so search still spans the library.
    const topLevel = ref(false);
    // Minimum and maximum aggregate rating filters (0.0 - 10.0 scale).
    const minRating = ref<number | undefined>(undefined);
    const maxRating = ref<number | undefined>(undefined);

    const hasMore = computed(() => items.value.length < total.value);

    const queryParams = computed<LibraryQueryParams>(() => {
        const p: LibraryQueryParams = {};
        if (libraryId.value) p.libraryId = libraryId.value;
        if (topLevel.value) p.topLevel = true;
        if (search.value) p.search = search.value;
        if (selectedGenres.value.length) p.genres = selectedGenres.value;
        if (yearFrom.value !== undefined) p.yearFrom = yearFrom.value;
        if (yearTo.value !== undefined) p.yearTo = yearTo.value;
        if (selectedRatings.value.length) p.ratings = selectedRatings.value;
        if (selectedTypes.value.length) p.types = selectedTypes.value;
        if (matchStatus.value) p.match = matchStatus.value;
        if (selectedActors.value.length) p.actors = selectedActors.value;
        if (selectedCompanies.value.length) p.companies = selectedCompanies.value;
        if (minRating.value !== undefined) p.minRating = minRating.value;
        if (maxRating.value !== undefined) p.maxRating = maxRating.value;
        p.sort = sort.value;
        p.order = order.value;
        p.limit = limit.value;
        p.offset = offset.value;
        return p;
    });

    // availableGenres is DERIVED from the loaded items. The store advertises no
    // server-facets seam: the loadFacets/serverFacets pair was exported with
    // zero production callers (finding phlix-ui-shell-028) and retired here.
    // (The server may still implement GET /api/v1/media/facets; consuming it
    // would mean adding a real caller plus a FilterBar change — until that
    // lands, this derived list is the only truth the UI shows.)
    // Memoized — only recomputes when items changes.
    const availableGenres = computed(() => {
        if (!items.value || items.value.length === 0) return [];
        const genres = new Set<string>();
        // `item?.` is load-bearing, not defensive padding: the buffer carries
        // skeleton slots (see `items` above), and a forEach over a sparse
        // pre-sized grid hands this callback `undefined` for every page the user
        // has not scrolled to yet.
        items.value.forEach((item) => item?.genres?.forEach((g) => genres.add(g)));
        return Array.from(genres).sort();
    });

    const availableRatings = ['G', 'PG', 'PG-13', 'R', 'NC-17', 'X', 'UNRATED'];
    // Filter-bar type chips. Must be real `media_items.type` ENUM values or the
    // chip matches nothing: `image` used to sit here and was permanently dead
    // (the photo kind is `photo`), while photo/book/audiobook/music/track rows
    // were unfilterable because their types were missing entirely.
    // `season` is intentionally omitted — seasons are reached by drilling into a
    // series, not filtered for in the flat grid.
    const availableTypes: MediaType[] = [
        'movie',
        'series',
        'episode',
        'video',
        'music',
        'album',
        'artist',
        'track',
        'audio',
        'book',
        'audiobook',
        'photo',
    ];

    // ---- query (de)serialization --------------------------------------------
    // Serialize via the SHARED buildMediaQuery so the store's request URL AND its
    // cache key can never drift from it. They previously did: a duplicated local
    // serializer silently dropped `match` and `actors`, so the matched/unmatched
    // and actor filters reached neither the server (the grid stayed at the full,
    // unfiltered count) nor the cache key (so a toggle re-served the cached
    // unfiltered page). One source of truth prevents that whole class of bug.
    function buildApiQuery(apiBase: string, params: LibraryQueryParams): string {
        return buildMediaUrl(apiBase, params);
    }
    function cacheKey(params: LibraryQueryParams): string {
        // Server-scope the key (finding phlix-ui-shell-005): the identical query
        // against two paired servers is two different datasets — without the
        // scope, server B's first page was served from server A's cache. A NUL
        // separator cannot occur in a server id (UUID) or in the URL-encoded
        // query buildMediaQuery emits, so the composite is collision-free.
        return `${serverStore.currentServerId ?? ''}\u0000${buildMediaQuery(params)}`;
    }

    // ---- cache + in-flight --------------------------------------------------
    const cache = new Map<string, CacheEntry>();
    const inflight = new Map<string, { promise: Promise<MediaResponse>; controller: AbortController; epoch: number; profileEpoch: number }>();
    let activeKey: string | null = null;
    let activeController: AbortController | null = null;
    let debounceTimer: ReturnType<typeof setTimeout> | undefined;
    // Bumped on every fresh (page-0) load so a late random-access page fetch from
    // a SUPERSEDED query (filters changed mid-flight) can't splice stale rows into
    // the new list. ensureRange() captures it and drops a result if it changed.
    let generation = 0;
    // S35: guards the one-time ensureRange failure toast. Set when we surface a
    // failure, cleared the moment any page loads successfully again, so a
    // persistently-down backend shows the toast once (not once per scroll) yet a
    // later recovery re-arms it if it ever fails again.
    let rangeErrorNotified = false;

    // Server switch (finding phlix-ui-shell-005): drop the displayed grid
    // and counters so no previous-server state survives to mislead the user, and
    // bump the generation so in-flight random-access pages are discarded. We do
    // NOT touch activeKey/activeController/inflight here: the page that triggered
    // the switch issues its own reload, and aborting from the store could race
    // that new request's key. Late old-scope payloads die at the superseded()
    // scope guard plus the generation guard above.
    watch(
        () => serverStore.epoch,
        () => {
            items.value = [];
            total.value = 0;
            offset.value = 0;
            loading.value = false;
            error.value = null;
            cancelScheduled();
            generation += 1;
            rangeErrorNotified = false;
        },
    );

    // Account transition (finding phlix-ui-shell-015): everything the server
    // watcher above drops, PLUS the cache it deliberately KEEPS. A server
    // switch may retain scoped entries because their keys name the other
    // server; account keys carry no such scope, so nothing warmed by the
    // previous account survives — the grid and the media cache die with it.
    watch(
        () => authStore.accountEpoch,
        () => {
            items.value = [];
            total.value = 0;
            offset.value = 0;
            loading.value = false;
            error.value = null;
            cancelScheduled();
            generation += 1;
            rangeErrorNotified = false;
            cache.clear();
        },
    );

    // Profile transition (finding phlix-ui__shell::S-shell-006): same shape as
    // the account watcher — the grid and the whole cache die with the scope
    // that wrote them. `profiles.epoch` bumps only on a real id → different-id
    // swap (and the S463 delete-heal adoption), so the acknowledged same-profile
    // no-op never refetches. The clear is what makes the store's own docblock
    // claim true; the write/dedupe guards in networkFetch below close the
    // in-flight half (a switch WHILE a page is loading must not let the old
    // profile's payload repopulate the cache the watcher just wiped).
    watch(
        () => profileStore.epoch,
        () => {
            items.value = [];
            total.value = 0;
            offset.value = 0;
            loading.value = false;
            error.value = null;
            cancelScheduled();
            generation += 1;
            rangeErrorNotified = false;
            cache.clear();
        },
    );

    function fresh(entry: CacheEntry | undefined): entry is CacheEntry {
        return !!entry && Date.now() - entry.ts < CACHE_TTL;
    }

    /**
     * The store's only cache read. A fresh entry is a hit, and a hit is a
     * recency signal, so the entry is deleted and re-set: Map iteration order is
     * insertion order, which means it moves to the tail — the end eviction never
     * removes from, since the victim is `cache.keys().next().value` (the head).
     * That single reorder is what turns the eviction order from
     * least-recently-INSERTED into least-recently-USED.
     *
     * Promotion renews eviction recency ONLY: the entry is re-inserted as it
     * was, `ts` untouched, so a hit never extends the CACHE_TTL window an entry
     * must still age out under. A STALE read is refused here and left in place,
     * unpromoted, for the fetch that re-validates it. Delete-then-set cannot
     * change `cache.size`, so a hit can never itself trigger an eviction.
     */
    function cacheHit(key: string): CacheEntry | undefined {
        const entry = cache.get(key);
        if (!fresh(entry)) return undefined;
        cache.delete(key);
        cache.set(key, entry);
        return entry;
    }

    function networkFetch(apiBase: string, params: LibraryQueryParams, key: string, track: boolean): Promise<MediaResponse> {
        // A tracked fetch always becomes the active query — even when it dedupes
        // onto an in-flight prefetch — so its result is applied + loading clears.
        if (track) {
            if (activeController && key !== activeKey) activeController.abort(); // cancel superseded
            activeKey = key;
        }

        // phlix-ui-shell-015: the epoch this request was ISSUED under. A
        // response landing after an account bump belongs to the dead account —
        // it is refused its cache write below and re-checked at dedupe time.
        // S-shell-006 adds the profile epoch beside it: the account survives a
        // switch, so the account arm alone would let the previous profile's
        // payload enter the cache the profile watcher just wiped.
        const epochAtStart = authStore.accountEpoch;
        const profileEpochAtStart = profileStore.epoch;

        const existing = inflight.get(key);
        // An in-flight promise only dedupes for the SAME account AND the same
        // profile scope: the kid's request must never resolve from the adult's
        // half-finished call under the shared key (the rows carry per-profile
        // watched-state).
        if (existing && existing.epoch === authStore.accountEpoch && existing.profileEpoch === profileStore.epoch) {
            if (track) activeController = existing.controller;
            return existing.promise;
        }

        const controller = new AbortController();
        if (track) activeController = controller;
        if (!apiClient) {
            apiClient = new ApiClient({ baseUrl: apiBase });
        } else {
            apiClient.setBaseUrl(apiBase);
        }
        const promise = apiClient
            .get<MediaResponse>(buildApiQuery(apiBase, params), undefined, controller.signal)
            .then((res) => {
                // Write-time epoch check: the account died or the profile
                // switched mid-flight, so the payload never enters the
                // (already wiped) cache.
                if (authStore.accountEpoch === epochAtStart && profileStore.epoch === profileEpochAtStart) {
                    // Re-insert even when the key is already in the map: Map.set on
                    // an EXISTING key overwrites in place and KEEPS its position, so
                    // a page that expired and was refetched would otherwise carry the
                    // eviction rank of the fetch that first inserted it — fresh in
                    // content, stale in rank. Same recency bug as the hit path.
                    cache.delete(key);
                    cache.set(key, { items: res.items, total: res.total, ts: Date.now() });
                    // Access-recency eviction: cap at CACHE_MAX by dropping the head
                    // of Map iteration order. cacheHit() and the re-insert above keep
                    // that order meaning least-recently-used FIRST — pinned by the
                    // semantics test in useMediaStore.test.ts.
                    if (cache.size > CACHE_MAX) {
                        const victimKey = cache.keys().next().value;
                        if (victimKey !== undefined) cache.delete(victimKey);
                    }
                }
                return res;
            })
            .finally(() => {
                // Only the fetch that OWNS the key removes it: after an account
                // bump the next request re-issues under the same key, and the
                // dead account's late finally must not delete that newer entry.
                if (inflight.get(key)?.controller === controller) inflight.delete(key);
            });
        inflight.set(key, { promise, controller, epoch: epochAtStart, profileEpoch: profileEpochAtStart });
        return promise;
    }

    function applyResult(res: { items: MediaItem[]; total: number }, append: boolean): void {
        items.value = append ? [...items.value, ...res.items] : res.items;
        total.value = res.total;
        // A fresh (replace) load starts a new generation — invalidates any
        // in-flight random-access page fetch from the previous query.
        if (!append) generation += 1;
    }

    /**
     * Write a fetched page into `items` at its ABSOLUTE offset (random access).
     * The grid is pre-sized to `total`, so a page placed at e.g. index 5000 fills
     * those skeleton slots without disturbing the rows already loaded elsewhere.
     *
     * MUTATED IN PLACE (finding ui-shell-018). The first version copied the whole
     * buffer (`items.value.slice()`), wrote the page into the copy and reassigned,
     * which costs O(total) per page — on a pre-sized 5 000-slot library that is a
     * full array copy plus a deep reactive walk for every 24-row page, i.e. during
     * exactly the scroll that pages, on TV-class hardware. `Array.prototype.splice`
     * is no cheaper here: with a tail past the page it still shifts every element
     * after it, so the O(total) copy just moves inside the engine. Writing the
     * page's own indexes instead is O(pageItems) and invalidates only the slots
     * that changed.
     *
     * The consequence consumers must know: `items.value` keeps its IDENTITY across
     * a fill. `MediaGrid.vue` used to bust its window cache on the new array
     * reference (the S35 stall fix); it now also compares the visible band's
     * entries, since identity never moves. Pinned by the mutation-strategy test in
     * useMediaStore.test.ts.
     */
    function placePage(pageOffset: number, pageItems: MediaItem[]): void {
        if (pageItems.length === 0) return;
        const buffer = items.value;
        // Direct index assignment past the current end grows the buffer and leaves
        // the slots in between untouched — the same skeleton shape the old
        // slice-copy produced, so `items.length` (which `hasMore` reads) and every
        // consumer's view of the loaded edge are unchanged.
        for (let k = 0; k < pageItems.length; k++) buffer[pageOffset + k] = pageItems[k];
    }

    /**
     * Ensure every page covering the absolute index window [startIndex, endIndex)
     * is loaded into `items`. This is what makes the A-Z jump rail work: jumping
     * to "S" (offset ~5000) fetches the page AT that offset instead of only
     * appending at the end, so the skeleton slots fill with the right titles.
     * Also drives normal scrolling (the grid emits its visible window). Pages
     * already present are skipped; concurrent identical fetches dedupe via the
     * in-flight map; results from a superseded query are dropped.
     */
    /**
     * Fetch a single page for ensureRange with a BOUNDED retry (S35). Returns
     * true once the page is placed (or the query was superseded — nothing to do),
     * false only after every attempt failed. A superseded generation short-
     * circuits at every check so a stale page never splices into a newer list.
     *
     * S224 — an ABORT is a supersession, not a failure, and the generation guard
     * cannot see it. A range job covering offset 0 dedupes onto the already
     * in-flight TRACKED page-0 promise ({@link networkFetch} hands back the
     * promise cached under the same key), so a filter change aborting
     * `activeController` rejects the very promise this job is awaiting. But
     * `generation` is bumped only by {@link applyResult} on a SUCCESSFUL replace
     * load, so while the replacement query is still in flight `gen ===
     * generation` still holds and every `gen !== generation` check below passes.
     *
     * Measured on the pre-fix code with a deduped page-0 job: the abandoned query
     * was RE-ISSUED (3 requests where the user asked for 2) and its rows were
     * spliced into `items[0]` of the query the user had already moved to; with
     * the retries failing instead, it toasted "Some titles failed to load." for
     * that same abandoned query. Hence the explicit {@link isAbort} check —
     * mirroring what {@link fetchMedia} already did.
     */
    async function fetchPageWithRetry(
        apiBase: string,
        params: LibraryQueryParams,
        key: string,
        off: number,
        gen: number,
    ): Promise<boolean> {
        for (let attempt = 1; attempt <= ENSURE_RANGE_MAX_ATTEMPTS; attempt++) {
            if (gen !== generation) return true; // superseded — drop silently
            try {
                const res = await networkFetch(apiBase, params, key, false);
                if (gen !== generation) return true; // filters changed mid-flight — drop
                placePage(off, res.items);
                if (!total.value) total.value = res.total;
                rangeErrorNotified = false; // a good load re-arms the failure toast
                return true;
            } catch (e) {
                // S224: a deliberate cancellation — the request this job awaited
                // was aborted because the user left the query. Nothing to retry,
                // nothing to report. MUST precede the generation check, which is
                // blind to an abort that lands before the replacement resolves.
                if (isAbort(e)) return true;
                if (gen !== generation) return true; // superseded during the failed attempt
                if (attempt < ENSURE_RANGE_MAX_ATTEMPTS) {
                    await delay(ENSURE_RANGE_RETRY_DELAY_MS);
                    continue;
                }
                return false; // attempts exhausted for this page
            }
        }
        return false;
    }

    async function ensureRange(apiBase: string, startIndex: number, endIndex: number): Promise<void> {
        const size = Math.max(1, limit.value);
        const cap = total.value > 0 ? total.value : Math.max(endIndex, 1);
        const first = Math.max(0, Math.floor(Math.max(0, startIndex) / size) * size);
        const lastIdx = Math.min(cap - 1, Math.max(first, endIndex - 1));
        const gen = generation;
        const jobs: Promise<boolean>[] = [];
        for (let off = first; off <= lastIdx; off += size) {
            if (items.value[off] !== undefined) continue; // page already loaded
            const params = { ...queryParams.value, offset: off };
            const key = cacheKey(params);
            const cached = cacheHit(key);
            if (cached) {
                if (gen === generation) {
                    placePage(off, cached.items);
                    rangeErrorNotified = false; // a good load re-arms the failure toast
                }
                if (!total.value) total.value = cached.total;
                continue;
            }
            jobs.push(fetchPageWithRetry(apiBase, params, key, off, gen));
        }
        if (!jobs.length) return;
        const results = await Promise.all(jobs);
        // Surface once (not once per page, not once per scroll) when a page could
        // not be loaded after its bounded retries — instead of silently leaving a
        // stranded skeleton. Only while this query is still the active one.
        if (gen === generation && results.some((ok) => !ok) && !rangeErrorNotified) {
            rangeErrorNotified = true;
            useToastStore().error(t('media.titlesLoadFailed'));
        }
    }

    async function fetchMedia(apiBase: string, append = false): Promise<void> {
        const params = { ...queryParams.value };
        const key = cacheKey(params);

        // Serve from cache on both the first page and appended pages (e.g. a
        // page warmed by prefetch) without hitting the network. The read goes
        // through cacheHit, so being served also promotes the page.
        const cached = cacheHit(key);
        if (cached) {
            applyResult(cached, append);
            error.value = null;
            return;
        }

        loading.value = true;
        error.value = null;
        // Appends are UNTRACKED (networkFetch `track=false` leaves activeKey
        // alone), so `key === activeKey` can never be true for one — track the
        // active query at start instead and drop the result if a new query took
        // over while this append was in flight, or its rows would splice onto
        // the fresh result of the superseding query.
        const activeAtStart = activeKey;
        // Capture the server scope alongside the key: a switch mid-flight must drop
        // even a still-active key's result — it belongs to the previous server.
        const scopeAtStart = serverStore.currentServerId;
        // phlix-ui-shell-015: an account swap mid-flight makes the result
        // belong to the dead account's view even when key + server scope are
        // unchanged (on a plain server they never differ between accounts).
        // S-shell-006: the same law one level down — a profile swap mid-flight
        // makes the result belong to the previous profile's view (watched-state
        // is per-profile), even though key/account/server never moved.
        const accountAtStart = authStore.accountEpoch;
        const profileAtStart = profileStore.epoch;
        const superseded = () =>
            (append ? activeAtStart !== activeKey : key !== activeKey) ||
            scopeAtStart !== serverStore.currentServerId ||
            accountAtStart !== authStore.accountEpoch ||
            profileAtStart !== profileStore.epoch;
        try {
            const res = await networkFetch(apiBase, params, key, !append);
            // drop a superseded result even if its request resolved late un-aborted
            if (superseded()) return;
            applyResult(res, append);
        } catch (e) {
            if (isAbort(e)) return; // superseded — newer request owns the state
            if (!superseded()) error.value = errMessage(e, t('media.loadFailed'));
        } finally {
            if (!superseded()) loading.value = false;
        }
    }

    /** Debounced refetch (page 0) — for search/filter typing (≤1 call per pause). */
    function scheduleFetch(apiBase: string, delay = SEARCH_DEBOUNCE): void {
        offset.value = 0;
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => fetchMedia(apiBase, false), delay);
    }

    async function loadMore(apiBase: string): Promise<void> {
        if (loading.value || !hasMore.value) return;
        offset.value = items.value.length;
        await fetchMedia(apiBase, true);
    }

    /** Warm the cache for a param override (next page / hovered filter) without touching visible state. */
    async function prefetch(apiBase: string, overrides: Partial<LibraryQueryParams> = {}): Promise<void> {
        const params = { ...queryParams.value, ...overrides };
        const key = cacheKey(params);
        if (cacheHit(key)) return;
        try {
            await networkFetch(apiBase, params, key, false);
        } catch {
            /* prefetch failures are silent */
        }
    }

    function clearCache(): void {
        cache.clear();
    }

    /** Cancel a pending debounced fetch (call on teardown — see bindMediaStoreToRouter). */
    function cancelScheduled(): void {
        clearTimeout(debounceTimer);
    }

    /**
     * Abort the ACTIVE in-flight page fetch (teardown companion to
     * {@link cancelScheduled}, phlix-ui__shell::S-shell-038). cancelScheduled
     * only clears the debounce timer, so a request already on the wire
     * survived the page that issued it (finding ui-shell-048) — its payload
     * landed on a store nobody was showing any more.
     *
     * The scope is the ACTIVE (tracked) query on purpose. Untracked in-flight
     * fetches — a prefetch, a random-access page from ensureRange — are left
     * alone: this store is a shared singleton and LibraryPage/other consumers
     * can own those, so a departing browse page must not cancel a request it
     * never issued.
     *
     * `activeKey` is deliberately NOT cleared. {@link fetchMedia}'s supersede
     * check for a non-append load is `key !== activeKey`; nulling the key here
     * would make the aborted request's own `finally` read it as superseded and
     * SKIP `loading.value = false`, stranding the grid in a permanent loading
     * state. The catch arm already swallows the AbortError, so the abort is
     * silent — clearing the controller (not the key) is what makes teardown
     * both effective and honest.
     */
    function abortInflight(): void {
        if (activeController) {
            activeController.abort();
            activeController = null;
        }
    }

    // ---- URL sync -----------------------------------------------------------
    /** Current filters as a flat query object (paging omitted — it's transient). */
    function toQuery(): Record<string, string | string[]> {
        const q: Record<string, string | string[]> = {};
        if (search.value) q.search = search.value;
        if (selectedGenres.value.length) q.genres = [...selectedGenres.value];
        if (yearFrom.value !== undefined) q.yearFrom = String(yearFrom.value);
        if (yearTo.value !== undefined) q.yearTo = String(yearTo.value);
        if (selectedRatings.value.length) q.ratings = [...selectedRatings.value];
        if (selectedTypes.value.length) q.types = [...selectedTypes.value];
        if (matchStatus.value) q.match = matchStatus.value;
        if (selectedActors.value.length) q.actors = [...selectedActors.value];
        if (selectedCompanies.value.length) q.companies = [...selectedCompanies.value];
        if (sort.value !== 'name') q.sort = sort.value;
        if (order.value !== 'asc') q.order = order.value;
        return q;
    }
    function asArray(v: string | string[] | undefined | null): string[] {
        if (v == null) return [];
        return Array.isArray(v) ? v.filter((x): x is string => x != null) : [v];
    }
    /** Parse a route year param into a number the request may carry. A blank or
     *  whitespace value is "unset" (Number('  ') is 0, which would silently
     *  filter the grid to yearTo=0), and anything that does not parse to a
     *  finite number is dropped rather than forwarded as `yearFrom=NaN`. */
    function parseYearParam(v: string | string[] | null | undefined): number | undefined {
        const raw = Array.isArray(v) ? v[0] : v;
        if (raw == null || raw.trim() === '') return undefined;
        const n = Number(raw);
        return Number.isFinite(n) ? n : undefined;
    }
    /** Restore filters from a route query object (back/forward, deep links).
     *
     *  The query is UNTRUSTED input (phlix-ui__shell::S-shell-017): a typed or
     *  bookmarked URL, a shared deep link, and the same shape read back out of
     *  localStorage by FilterBar's saved presets. Everything written here flows
     *  into `queryParams`, into the cache key (buildMediaQuery) and into the
     *  request URL, so each leg is membership-checked against the store's OWN
     *  sets before it lands — `types` against availableTypes, `sort` against the
     *  FIELD_DEFAULTS keys, `order` against SORT_ORDERS, the year pair through
     *  Number.isFinite. A junk value falls back to its default; it is never
     *  shipped to the server. (match already had this shape; the rest did not.) */
    function applyQuery(q: Record<string, string | string[] | null | undefined>): void {
        search.value = (Array.isArray(q.search) ? q.search[0] : q.search) ?? '';
        selectedGenres.value = asArray(q.genres);
        selectedRatings.value = asArray(q.ratings);
        selectedTypes.value = asArray(q.types).filter(
            (t): t is MediaType => (availableTypes as string[]).includes(t),
        );
        const m = Array.isArray(q.match) ? q.match[0] : q.match;
        matchStatus.value = m === 'matched' || m === 'unmatched' ? m : '';
        selectedActors.value = asArray(q.actors);
        selectedCompanies.value = asArray(q.companies);
        yearFrom.value = parseYearParam(q.yearFrom);
        yearTo.value = parseYearParam(q.yearTo);
        const s = Array.isArray(q.sort) ? q.sort[0] : q.sort;
        const o = Array.isArray(q.order) ? q.order[0] : q.order;
        // hasOwnProperty on FIELD_DEFAULTS: the key set IS the sortable-column
        // list, so a column added there is accepted here with no second list to
        // keep in sync (a duplicated whitelist would silently reject a filter
        // the UI offers the moment either side drifts).
        sort.value =
            s !== undefined && s !== null && Object.prototype.hasOwnProperty.call(FIELD_DEFAULTS, s)
                ? (s as SortField)
                : 'name';
        order.value =
            o !== undefined && o !== null && (SORT_ORDERS as readonly string[]).includes(o)
                ? (o as SortOrder)
                : 'asc';
        offset.value = 0;
    }

    function reset(): void {
        items.value = [];
        total.value = 0;
        offset.value = 0;
        error.value = null;
        // Discard this instance's lazily-built ApiClient so the next fetch
        // allocates a fresh one in a clean state. The variable lives in the
        // defineStore setup scope (see the declaration above) — one per store
        // instance; there is no module-level client shared across Pinia
        // instances.
        apiClient = null;
    }
    function setSearch(v: string): void {
        search.value = v;
        offset.value = 0;
    }
    function setGenres(v: string[]): void {
        selectedGenres.value = v;
        offset.value = 0;
    }
    function setYearRange(from: number | undefined, to: number | undefined): void {
        yearFrom.value = from;
        yearTo.value = to;
        offset.value = 0;
    }
    function setRatings(v: string[]): void {
        selectedRatings.value = v;
        offset.value = 0;
    }
    function setTypes(v: MediaType[]): void {
        selectedTypes.value = v;
        offset.value = 0;
    }
    function setMatchStatus(v: '' | 'matched' | 'unmatched'): void {
        matchStatus.value = v;
        offset.value = 0;
    }
    function setActors(v: string[]): void {
        selectedActors.value = v;
        offset.value = 0;
    }
    function setCompanies(v: string[]): void {
        selectedCompanies.value = v;
        offset.value = 0;
    }
    // FIELD_DEFAULTS moved to module scope (S-shell-017) so applyQuery can
    // validate against it; setSort below reads the same table.
    function setSort(field: SortField, ord?: SortOrder): void {
        sort.value = field;
        order.value = ord ?? FIELD_DEFAULTS[field];
        offset.value = 0;
    }
    /** Scope every subsequent fetch to one library (or clear with `undefined`).
     *  The library page sets this from its route param before loading; passing a
     *  different id resets paging so the grid restarts from page 0. */
    function setLibraryId(id: string | undefined): void {
        if (libraryId.value !== id) {
            libraryId.value = id;
            offset.value = 0;
        }
    }
    /** Restrict (or stop restricting) the grid to top-level items only (movies +
     *  series), hiding seasons/episodes. The library page sets this so a series
     *  library shows shows; toggling it resets paging. */
    function setTopLevel(v: boolean): void {
        if (topLevel.value !== v) {
            topLevel.value = v;
            offset.value = 0;
        }
    }
    /** Clear every FilterBar field back to its default (paging too). The library
     *  page calls this when entering/switching a library and on teardown so the
     *  shared singleton's filter state never bleeds across libraries or into a
     *  later unscoped consumer. Does NOT touch `libraryId` (the caller owns the
     *  scope) or `limit`. */
    function clearFilters(): void {
        search.value = '';
        selectedGenres.value = [];
        yearFrom.value = undefined;
        yearTo.value = undefined;
        selectedRatings.value = [];
        selectedTypes.value = [];
        matchStatus.value = '';
        selectedActors.value = [];
        selectedCompanies.value = [];
        minRating.value = undefined;
        maxRating.value = undefined;
        sort.value = 'name';
        order.value = 'asc';
        offset.value = 0;
    }

    function setMinRating(v: number | undefined): void {
        minRating.value = v;
        offset.value = 0;
    }

    function setMaxRating(v: number | undefined): void {
        maxRating.value = v;
        offset.value = 0;
    }

    return {
        items,
        total,
        loading,
        error,
        search,
        selectedGenres,
        yearFrom,
        yearTo,
        selectedRatings,
        selectedTypes,
        matchStatus,
        selectedActors,
        selectedCompanies,
        minRating,
        maxRating,
        sort,
        order,
        limit,
        offset,
        libraryId,
        topLevel,
        hasMore,
        queryParams,
        availableGenres,
        availableRatings,
        availableTypes,
        fetchMedia,
        scheduleFetch,
        loadMore,
        ensureRange,
        prefetch,
        clearCache,
        cancelScheduled,
        abortInflight,
        toQuery,
        applyQuery,
        reset,
        setSearch,
        setGenres,
        setYearRange,
        setRatings,
        setTypes,
        setMatchStatus,
        setActors,
        setCompanies,
        setMinRating,
        setMaxRating,
        setSort,
        setLibraryId,
        setTopLevel,
        clearFilters,
        // test helpers — not for production use
        /** Exposes the internal cache Map for testing access-recency eviction semantics. */
        get cache() { return cache; },
        /** Exposes cacheKey for testing. */
        cacheKey,
    };
});
