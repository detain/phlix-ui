<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * BrowsePage — the Browse home surface. A resume-map "Continue Watching" rail,
 * the app's configured query-scoped home rows, then ONE rail per library
 * ("Movies", "TV", "Anime", …) so each library is its own section rather than a
 * single flat all-libraries grid. Each library rail's "See all" opens that
 * library's dedicated page (`/app/library/:id`) where the full filterable grid
 * lives.
 *
 * Libraries come from `useLibrariesStore` (`GET /api/v1/libraries`, sorted by
 * display order then name). Continue Watching is derived from
 * `usePlayerStore.resumeMap` resolved against a small in-page registry fed by the
 * rails' fetches — no extra API. Card actions route to the player / detail view;
 * a rail fetch failure surfaces inside that rail (HomeRow), and a failure to load
 * the library list surfaces as a canonical EmptyState with Retry.
 */
import { onMounted, onBeforeUnmount, watch, inject, computed, reactive, ref, defineAsyncComponent } from 'vue';
import { useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useMessages } from '../composables/useMessages';
import { useLibrariesStore } from '../stores/useLibrariesStore';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useProfileStore } from '../stores/useProfileStore';
import { useResumeSync } from '../composables/useResumeSync';
import MediaRow from '../components/MediaRow.vue';
import HomeRow from '../components/HomeRow.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import Button from '../components/ui/Button.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
// S-ui-pages-24 r1 (phlix-ui-pages-011): the vFocusable binding below
// auto-resolves `v-focusable` in this template (<script setup> convention);
// stamping is gated app-wide so a plain web host sees no DOM change. Rails
// are stamped at the PAGE level (component root landmark) — per-card D-pad
// targets inside MediaRow/MediaGrid stay the disclosed follow-on.
import { focusable as vFocusable } from '../directives/focusable';
import { useItemInspector } from '../composables/useItemInspector';
import { ApiClient } from '../api/client';
import { fetchRecommendations } from '../api/recommendations';
import { fetchMostWatched } from '../api/mostWatched';
import { fetchNextUp } from '../api/nextUp';
import { libraryLoadErrorInfo } from './browseErrors';
import { wireErrorLine } from '../utils/wireErrors';
import { resolvePlayable } from '../composables/useResolvePlayable';
import { usePlaySupersedator } from '../composables/usePlaySupersedator';
import type { MediaItem } from '../types/media-item';
import type { PhlixAppConfig, HomeRow as HomeRowConfig } from '../app/types';

// S-pages-020 (ui-pages-026): the admin-only modal trio rides `defineAsyncComponent`
// — the CommandPalette/MiniPlayer law already in PhlixApp.vue and the barrel's own
// MetadataMatchModal export. Every open is admin-gated, so its ~1,280 source lines
// must not ride this page's static chunk graph. Template tags are unchanged.
const MetadataMatchModal = defineAsyncComponent(() => import('../components/MetadataMatchModal.vue'));
const PosterPicker = defineAsyncComponent(() => import('../components/PosterPicker.vue'));
const ItemDataInspector = defineAsyncComponent(() => import('../components/ItemDataInspector.vue'));

defineSlots<{
  'toolbar-extra'?: never;
}>();

// On the hub this resolves to the relay-proxy base for the selected server, so
// the library rails browse that paired server inline; on the media server it is
// the app's own base (see useMediaApiBase / createPhlixApp).
const apiBase = useMediaApiBase();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const homeRows = computed<HomeRowConfig[]>(() => config?.homeRows ?? []);

const libraries = useLibrariesStore();
const player = usePlayerStore();
const toasts = useToastStore();
const { t } = useMessages();
const auth = useAuthStore();
const userItemData = useUserItemDataStore();
const profiles = useProfileStore();
const router = useRouter();
const { syncResume, continueWatchingItems } = useResumeSync();
// S-pages-004: this page donated the abort-previous + stale()-before-navigate
// pin; it now runs on the shared composable the estate converged on.
const supersede = usePlaySupersedator();

// Interactive metadata match (U5) — admin-only. A card "Match" action opens the
// modal for that item; on a successful apply we (a) replace the registry entry so
// Continue Watching reflects it AND (b) push the applied item down to EVERY rail
// on the page as the `applied-item` prop — a rail that owns the id reconciles it,
// one that doesn't no-ops. The rails render from their own fetched `items`, not
// the registry, so without (b) the clicked card would stay stale until a full
// reload.
//
// S-pages-035 (finding ui-pages-047) is half of (b) becoming true. The broadcast
// used to reach only the two HomeRow groups (configured shelves + library
// rails); the five page-owned `MediaRow` rails — Continue Watching, Next Up,
// Favorites, Recommended, Most Watched — rendered from their own refs and never
// received it, so an admin poster fix appeared on some rails and not others
// until a remount. HomeRow owns the list it fetched and patches its internal
// `items`; `MediaRow` is presentational, so it reconciles at render instead
// (see its `displayItems`). The five refs here stay the caller's — the page
// does NOT map-patch them, which would fight the loaders' generation discipline
// and, for Continue Watching, mutate a derived computed.
const matchTarget = ref<MediaItem | null>(null);
const matchOpen = ref(false);
/** The most recently applied item, broadcast to every rail to reconcile. */
const appliedItem = ref<MediaItem | null>(null);

// Poster picker state — opened from the "Choose poster…" card action.
const posterPickerOpen = ref(false);
const posterPickerTarget = ref<MediaItem | null>(null);

// S15: "Explore item data" opens the read-only client-side inspector; "Edit
// metadata" routes to the same onMatch/MetadataMatchModal as "Match metadata".
const { inspectorItem, inspectorOpen, openInspector } = useItemInspector();

function onMatch(item: MediaItem): void {
  matchTarget.value = item;
  matchOpen.value = true;
}
function onMatchApplied(item: MediaItem): void {
  registry.set(item.id, item);
  // A fresh object identity each apply so re-applying the SAME id still triggers
  // the rails' watch (a structural-equal value wouldn't re-fire on identity).
  appliedItem.value = { ...item };
  toasts.success(t('library.metadataUpdated', { name: item.name }));
}

/** Patch the item's poster in place after the admin picks a new one (same
 *  reconciliation pattern as onMatchApplied — find in registry + broadcast). */
function onPosterApplied(updated: MediaItem): void {
  registry.set(updated.id, updated);
  appliedItem.value = { ...updated };
  toasts.success(t('library.posterUpdated', { name: updated.name }));
}

// One HomeRow config per library: a library-scoped rail titled by the library
// name, whose "See all" carries the library id (consumed by onSeeAll → page).
const libraryRows = computed<HomeRowConfig[]>(() =>
  libraries.items.map((lib) => ({
    id: `library-${lib.id}`,
    title: lib.name,
    // `topLevel` keeps a series library's rail to shows (not a flat dump of every
    // episode); movie/etc. libraries are unaffected (their items are top-level).
    query: { libraryId: lib.id, topLevel: true },
  })),
);

// --- continue-watching (fed directly from the server payload, U-N4) -----
// Registry still used for metadata-match / poster-pick reconciliation with rails.
const registry = reactive(new Map<string, MediaItem>());
function remember(list: MediaItem[]): void {
  list.forEach((i) => registry.set(i.id, i));
}
// `continueWatchingItems` is the REACTIVE ref from `useResumeSync`, holding the
// full MediaItem payloads returned by `GET /users/me/continue-watching`. Reading
// `.value` inside this computed subscribes to it, so a later `syncResume()`
// (login / tab refocus / BrowsePage mount) that reassigns the shared ref
// propagates here — a title paused on another device shows in Continue Watching
// even if not loaded in any rail (U-N4). Positions are sorted via
// `player.resumeMap`.
const continueItems = computed<MediaItem[]>(() => {
  const map = player.resumeMap;
  return continueWatchingItems.value
    .filter((item) => (map[item.id] ?? 0) > 0)
    .sort((a, b) => (map[b.id] ?? 0) - (map[a.id] ?? 0))
    .slice(0, 12);
});

// --- Next Up rail (S37) ------------------------------------------------------
// A per-user "Next Up" rail surfacing, for each series the active profile has
// STARTED, the NEXT unwatched episode — fed by `GET /api/v1/users/me/next-up`
// (S36) via the shared `api/nextUp` helper. It sits immediately AFTER Continue
// Watching (its natural sibling: CW resumes the in-progress episode, Next Up
// queues the next fresh one). Modeled exactly on the Recommended / Most Watched
// rails: its own loading/error/items refs, a memoized client, and hidden when
// empty (no started series → the section renders nothing, via v-if +
// hideWhenEmpty).
//
// The server shapes each row like `GET /api/v1/media` (superset adds
// `series_id` / `series_name`; `position_ticks` / `duration_ticks` = 0), so items
// arrive already in the `MediaItem` shape. Like Recommended / Most Watched, the
// rows carry NO per-user `user_data` (shapeNextEpisode passes no `user_data` key),
// so we call `remember()` ONLY (registry push for admin match/poster
// reconciliation) and NEVER `userItemData.hydrate()` — hydrate would REPLACE
// existing store entries with all-false defaults, racing the Favorites /
// Continue-Watching loaders and transiently wiping favorite/watched/rating badges
// (the S32 state-wipe lesson).
// S-ui-pages-02 (finding phlix-ui-pages-006) — per-rail load generations.
// The rail loaders used to open with a re-entry guard (`if (xLoading.value)
// return;`). Both scope-change paths — `watch(apiBase, …)` and the S82
// `profiles.epoch` watcher — call the loaders directly, so a busy guard
// SILENTLY SKIPPED the reload while a previous-scope request was still in
// flight; that stale request then landed with no stamp check and wrote the old
// profile's rows into the new profile's rails — defeating S82's invariant in
// exactly the racing window. Replaced by the RequestsPage `loadSeq` discipline:
// the watchers BUMP a rail's generation, each loader CAPTURES it at entry, and
// every write point discards a response whose generation has been superseded —
// the scope-change reload always wins and a late arrival is inert. Two choices
// documented for reviewers: per-rail counters, NOT one shared one (a shared
// bump on the epoch path would strand the global Most-Watched rail — that path
// re-scopes only the three per-user rails and never refetches Most-Watched);
// and plain non-reactive `let` counters exactly like the RequestsPage precedent
// (they are control flow, not render state, so no ref is needed).
let nextUpGen = 0;
const NEXT_UP_LIMIT = 20;
const nextUpItems = ref<MediaItem[]>([]);
const nextUpLoading = ref(false);
const nextUpError = ref<string | null>(null);

let nextUpClient: ApiClient | null = null;
function nextUpClientFor(base: string): ApiClient {
  if (!nextUpClient) nextUpClient = new ApiClient({ baseUrl: base });
  else nextUpClient.setBaseUrl(base);
  return nextUpClient;
}

async function loadNextUp(): Promise<void> {
  const gen = nextUpGen; // scope stamp — see the generation note above the refs
  nextUpLoading.value = true;
  nextUpError.value = null;
  try {
    const items = await fetchNextUp(nextUpClientFor(apiBase.value), { limit: NEXT_UP_LIMIT });
    if (gen !== nextUpGen) return; // superseded by a scope-change reload — discard the late arrival
    nextUpItems.value = items;
    // remember() ONLY — see the block comment above (S32 state-wipe lesson): the
    // rows carry no per-user user_data, so hydrate would wipe favorite/watched/
    // rating badges via an all-false REPLACE that races the other loaders.
    remember(items);
  } catch (e) {
    if (gen !== nextUpGen) return; // a newer load owns the rail now — don't surface a stale error
    // Wire-error law (review ui__webux survivor class): never store the
    // server's raw `error` text in UI state — registered codes localize, the
    // rest keeps the generic line (typed client errors keep their copy).
    nextUpError.value = wireErrorLine(e, t('browse.loadNextUpError'), config?.locale);
  } finally {
    // A superseded loader must not clear the spinner flag the newer load owns.
    if (gen === nextUpGen) nextUpLoading.value = false;
  }
}

const showNextUp = computed(
  () => !nextUpLoading.value && !nextUpError.value && nextUpItems.value.length > 0,
);

// --- Favorites rail (Feature 17.5) -------------------------------------------
// A dedicated "Favorites" rail fed by `GET /api/v1/users/me/favorites`
// (api.listFavorites → { items, limit, offset }; NO total). It is hidden when
// empty (no favorites → the section renders nothing, via v-if + hideWhenEmpty).
//
// Optimistic local-patch: `useUserItemDataStore.toggleFavorite` (called by MediaCard)
// already mutates the store optimistically. The `watchlist` event from the card
// (back-compat relay) is handled by `onWatchlist` which adds/removes the item from
// `favoriteItems` in-place — no refetch. The rail refreshes on page (re)entry via
// `onMounted` → `loadFavorites()`, and (S-pages-035, ui-pages-047) whenever the
// store ROLLS BACK one of those patches — see `favoritesAssertions` below.
const FAVORITES_LIMIT = 24;
let favoritesGen = 0;
const favoriteItems = ref<MediaItem[]>([]);
const favoritesLoading = ref(false);
const favoritesError = ref<string | null>(null);

let favoritesClient: ApiClient | null = null;
function favClient(base: string): ApiClient {
  if (!favoritesClient) favoritesClient = new ApiClient({ baseUrl: base });
  else favoritesClient.setBaseUrl(base);
  return favoritesClient;
}

async function loadFavorites(): Promise<void> {
  const gen = favoritesGen; // scope stamp — see the generation note at loadNextUp
  favoritesLoading.value = true;
  favoritesError.value = null;
  try {
    const { items } = await favClient(apiBase.value).listFavorites({ limit: FAVORITES_LIMIT });
    if (gen !== favoritesGen) return; // superseded by a scope-change reload — discard the late arrival
    favoriteItems.value = items;
    items.forEach((i) => userItemData.hydrate(i));
    remember(items);
    // The server just answered for every row of this rail, so no local patch is
    // owed a verdict any more. Cleaved AFTER the hydrate above: those writes are
    // the truth this rail now renders, and an assertion still standing while they
    // land could read as a revert against data we have just re-loaded.
    favoritesAssertions.clear();
  } catch (e) {
    if (gen !== favoritesGen) return; // a newer load owns the rail now — don't surface a stale error
    favoritesError.value = wireErrorLine(e, t('browse.loadFavoritesError'), config?.locale);
  } finally {
    if (gen === favoritesGen) favoritesLoading.value = false;
  }
}

const showFavorites = computed(
  () => !favoritesLoading.value && !favoritesError.value && favoriteItems.value.length > 0,
);

/**
 * S-pages-035 (finding ui-pages-047) — re-read the server when a store rollback
 * contradicts the rail's optimistic patch.
 *
 * `onWatchlist` patches `favoriteItems` in place (U-N5) from the flag the card
 * just wrote into `useUserItemDataStore`. That store flips optimistically and
 * ROLLS BACK when the `addFavorite`/`removeFavorite` write fails — restoring the
 * last value the server confirmed (its `serverTruth` path) — and that rollback
 * is invisible here: no event reaches the page, so the rail kept showing a
 * favorite the server never recorded, or went on missing one it did, until a
 * remount.
 *
 * So the page records what each local patch ASSERTED — item id → the favorite
 * flag the rail renders for it — and watches the store's flag for exactly those
 * ids. A flag that moves off the asserted value is a revert: the patch is void,
 * so the assertion is dropped FIRST (one refetch per revert; leaving it in
 * would have `loadFavorites`' own hydrate re-trigger it forever) and the rail
 * re-reads the truth. Reading `isFavorite` in the source is what subscribes it:
 * `entries` is a `shallowRef` over a `shallowReactive` Map, so a per-key `set`
 * fires the same per-key trigger every MediaCard's badge computeds use.
 *
 * The map is scope-bound and dies with the scope: `loadFavorites` clears it on
 * every success, and both reload paths below clear it before refetching — the
 * profile/account epoch watchers in the store REPLACE the whole map, which would
 * otherwise read as every assertion reverting at once and start a second fetch
 * behind the one those watchers already fire.
 */
const favoritesAssertions = reactive(new Map<string, boolean>());
const favoritesReverted = computed(() =>
  [...favoritesAssertions].filter(([id, asserted]) => userItemData.isFavorite(id) !== asserted),
);
watch(favoritesReverted, (reverts) => {
  if (reverts.length === 0) return; // a delete inside the handler re-fires this with nothing left
  reverts.forEach(([id]) => favoritesAssertions.delete(id));
  void loadFavorites();
});

// --- Recommended rail (S26) --------------------------------------------------
// A "Recommended" rail surfacing the existing "because you watched" engine on
// Browse, fed by `GET /api/v1/me/recommendations` and mapped via the shared
// `api/recommendations` helper (the SAME fetch RecommendationsPage uses — reused,
// not duplicated; NO backend change). Modeled exactly on the Favorites rail
// above: its own loading/error/items refs, a memoized client, and hidden when
// empty (no recommendations → the section renders nothing, via v-if +
// hideWhenEmpty). Items are pushed into the shared `registry` (remember) so the
// admin metadata-match / poster-pick reconciliation covers this rail too.
const RECOMMENDED_LIMIT = 20;
let recommendationsGen = 0;
const recommendedItems = ref<MediaItem[]>([]);
const recommendationsLoading = ref(false);
const recommendationsError = ref<string | null>(null);

let recommendationsClient: ApiClient | null = null;
function recClient(base: string): ApiClient {
  if (!recommendationsClient) recommendationsClient = new ApiClient({ baseUrl: base });
  else recommendationsClient.setBaseUrl(base);
  return recommendationsClient;
}

async function loadRecommendations(): Promise<void> {
  const gen = recommendationsGen; // scope stamp — see the generation note at loadNextUp
  recommendationsLoading.value = true;
  recommendationsError.value = null;
  try {
    const items = await fetchRecommendations(recClient(apiBase.value), { limit: RECOMMENDED_LIMIT });
    if (gen !== recommendationsGen) return; // superseded by a scope-change reload — discard the late arrival
    recommendedItems.value = items;
    remember(items);
  } catch (e) {
    if (gen !== recommendationsGen) return; // a newer load owns the rail now — don't surface a stale error
    recommendationsError.value = wireErrorLine(e, t('browse.loadRecommendationsError'), config?.locale);
  } finally {
    if (gen === recommendationsGen) recommendationsLoading.value = false;
  }
}

const showRecommended = computed(
  () =>
    !recommendationsLoading.value &&
    !recommendationsError.value &&
    recommendedItems.value.length > 0,
);

// --- Most Watched rail (S32) -------------------------------------------------
// A GLOBAL "Most Watched" trending rail surfacing the existing server-wide
// most-watched aggregate on Browse, fed by `GET /api/v1/media/most-watched`
// (S31) and mapped via the shared `api/mostWatched` helper (the SAME endpoint,
// reused; NO backend change). This is a cross-user "popular on this server" list
// (StatsCollector::getTopMedia), NOT a per-user history. Modeled exactly on the
// Recommended / Favorites rails above: its own loading/error/items refs, a
// memoized client, and hidden when empty (no stats yet → the section renders
// nothing, via v-if + hideWhenEmpty). The server already shapes each row like
// `GET /api/v1/media`, so items are pushed into the shared `registry` (remember)
// so the admin metadata-match / poster-pick reconciliation covers this rail too.
const MOST_WATCHED_LIMIT = 20;
let mostWatchedGen = 0;
const mostWatchedItems = ref<MediaItem[]>([]);
const mostWatchedLoading = ref(false);
const mostWatchedError = ref<string | null>(null);

let mostWatchedClient: ApiClient | null = null;
function mostWatchedClientFor(base: string): ApiClient {
  if (!mostWatchedClient) mostWatchedClient = new ApiClient({ baseUrl: base });
  else mostWatchedClient.setBaseUrl(base);
  return mostWatchedClient;
}

async function loadMostWatched(): Promise<void> {
  const gen = mostWatchedGen; // scope stamp — see the generation note at loadNextUp
  mostWatchedLoading.value = true;
  mostWatchedError.value = null;
  try {
    const items = await fetchMostWatched(mostWatchedClientFor(apiBase.value), {
      limit: MOST_WATCHED_LIMIT,
    });
    if (gen !== mostWatchedGen) return; // superseded by a scope-change reload — discard the late arrival
    mostWatchedItems.value = items;
    // NOTE: unlike loadFavorites, most-watched rows carry NO per-user `user_data`
    // (MostWatchedController shapes rows with no user context — same as Recommended).
    // Calling userItemData.hydrate here would REPLACE existing store entries with
    // all-false defaults, transiently wiping favorite/watched/rating badges for items
    // that are both a favorite AND globally most-watched (state-wipe race). So we only
    // remember() for admin match/poster reconciliation — mirroring loadRecommendations.
    remember(items);
  } catch (e) {
    if (gen !== mostWatchedGen) return; // a newer load owns the rail now — don't surface a stale error
    mostWatchedError.value = wireErrorLine(e, t('browse.loadMostWatchedError'), config?.locale);
  } finally {
    if (gen === mostWatchedGen) mostWatchedLoading.value = false;
  }
}

const showMostWatched = computed(
  () =>
    !mostWatchedLoading.value && !mostWatchedError.value && mostWatchedItems.value.length > 0,
);

// --- library list load -------------------------------------------------------
function load(): void {
  void libraries.load(apiBase.value, true);
  void loadFavorites();
  void loadNextUp();
  void loadRecommendations();
  void loadMostWatched();
}

/**
 * S-pages-021 (finding ui-pages-027) — run `fn` in the browser's first idle
 * period AFTER the current paint, and hand back a cancel for a fan-out that
 * never got its slot.
 *
 * `onMounted` used to fire the library list, the four global rails (favorites /
 * next-up / recommendations / most-watched) and the resume sync on the SAME
 * tick, so on TV-class connections five JSON round-trips competed with the
 * first poster grid for sockets and bandwidth on the landing route (LCP). Only
 * the library list is critical: the per-library HomeRow rails fan out from it
 * and are themselves viewport-gated by IntersectionObserver (HomeRow.vue), so
 * the landing pays for the poster grid and whatever the user scrolls to.
 * Everything else rides here. `requestIdleCallback` where the host has it; a
 * `setTimeout(0)` macrotask otherwise (Safari, jsdom), which still lands after
 * the mount task and its paint rather than inside it.
 */
function afterFirstPaint(fn: () => void): () => void {
  if (typeof requestIdleCallback === 'function') {
    const handle = requestIdleCallback(() => {
      fn();
    });
    // The `typeof` check is re-done at CANCEL time, not captured at schedule
    // time: the vitest auto-unmount teardown order runs `vi.unstubAllGlobals()`
    // before unmounting wrappers, so a file that stubbed the idle pair in
    // `beforeEach` finds `cancelIdleCallback` genuinely undeclared when the
    // `onBeforeUnmount` closure below fires — a bare call there throws
    // ReferenceError and reddens every mount test in the file. A host that had
    // `requestIdleCallback` at schedule time has `cancelIdleCallback` in
    // production; only a test teardown can un-define it mid-lifecycle.
    return () => {
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(handle);
    };
  }
  const handle = setTimeout(fn, 0);
  return () => clearTimeout(handle);
}

/** Cancels the mount fan-out if the page goes away before its idle slot. */
let cancelMountFanOut: (() => void) | null = null;

onMounted(() => {
  // CRITICAL: the library list drives the landing poster grid (one HomeRow per
  // library — `libraryRows`), so it stays on the mount tick (ui-pages-027).
  void libraries.load(apiBase.value);
  // Everything non-critical defers to after first paint.
  cancelMountFanOut = afterFirstPaint(() => {
    cancelMountFanOut = null;
    void loadFavorites();
    void loadNextUp();
    void loadRecommendations();
    void loadMostWatched();
    void syncResume(); // U-N8: re-sync positions when entering BrowsePage
  });
});
onBeforeUnmount(() => {
  // A queued fan-out must not fire against a torn-down page.
  cancelMountFanOut?.();
  cancelMountFanOut = null;
});
watch(apiBase, () => {
  // Switching server (hub) or re-logging (direct) re-scopes EVERY rail — bump
  // all four generations first so the reload below wins over any request still
  // in flight against the previous base, and a stale arrival cannot write
  // (phlix-ui-pages-006; see the generation note at loadNextUp).
  nextUpGen += 1;
  favoritesGen += 1;
  recommendationsGen += 1;
  mostWatchedGen += 1;
  // New scope, new server: no patch made under the old base owes a verdict.
  favoritesAssertions.clear();
  load();
});

// S82 — profile switching re-scopes every PER-USER rail. Favorites, Next Up,
// recommendations and continue-watching are all derived from the active profile's
// token server-side (S79-S81); stale rails would otherwise show the previous
// profile's list under the new name. `epoch` bumps only on a real id→different-id
// swap (see useProfileStore), so the acknowledged same-profile no-op never
// refetches. Most-Watched is deliberately NOT reloaded: it is a global leaderboard
// with no user context (see loadMostWatched comment).
watch(
  () => profiles.epoch,
  () => {
    // phlix-ui-pages-006 — bump the three PER-USER generations first: an
    // in-flight previous-profile response must become inert even though the
    // loaders below were previously marked busy (the old drop-while-busy guard
    // made this reload a silent no-op and then let the stale rows land).
    // Most-Watched is NOT touched: it is global and this path deliberately
    // never refetches it — bumping its counter would strand a live request.
    nextUpGen += 1;
    favoritesGen += 1;
    recommendationsGen += 1;
    // See `watch(apiBase, …)` above: the store drops its whole entry map on this
    // same epoch bump, so clear the assertions before that can read as a revert.
    favoritesAssertions.clear();
    favoriteItems.value = [];
    nextUpItems.value = [];
    recommendedItems.value = [];
    // S-pages-034 (ui-pages-046): the registry is pruned only on a confirmed
    // delete (:696), so remembered items of the previous profile/server used
    // to accumulate for the mount's lifetime and post-match edits never
    // reached them. The loaders below re-remember every rail immediately
    // (remember() at :232/:282/:367/:423), so a clear here costs nothing and
    // the map again holds only what the new scope can actually show.
    registry.clear();
    void loadFavorites();
    void loadNextUp();
    void loadRecommendations();
    void syncResume();
  },
);


// Map the store's failure to an actionable title/description. On the hub, a browse
// of a server whose relay tunnel isn't connected surfaces a `server.*` code (see
// libraryLoadErrorInfo); otherwise this falls back to the generic error with the
// store's own message. S-pages-023 (ui-pages-036): the generic title is resolved
// through t() HERE — inside the computed, so it re-reads the catalog whenever the
// card renders — instead of being a literal frozen into browseErrors.ts at import.
const errorInfo = computed(() =>
  libraryLoadErrorInfo(
    libraries.errorCode ?? null,
    libraries.error ?? '',
    t('browse.loadErrorTitle'),
    config?.locale,
  ),
);

const showEmpty = computed(
  () => libraries.loaded && libraries.items.length === 0 && !libraries.error,
);
const showSpinner = computed(
  () => libraries.loading && libraries.items.length === 0 && !libraries.error,
);

// --- card actions ------------------------------------------------------------
function go(name: string, id: string): void {
  router?.push({ name, params: { id } }).catch(() => {});
}

function isAbort(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/**
 * Play a card immediately (Feature 9). A movie/episode/audio/image plays as-is;
 * a series/season is resolved to the viewer's next-up / resume episode (or its
 * first) via `resolvePlayable`. S-pages-004 (finding ui-pages-004): the
 * hand-rolled `playController` pin this page donated to the estate is replaced
 * by the shared {@link usePlaySupersedator}, so supersede has ONE
 * implementation across Browse / Library / Search / Explore / Recommendations /
 * WatchHistory. A rapid second Play still supersedes the first — `begin()`
 * aborts the older attempt at the wire and the `stale()` guard discards a late
 * arrival's navigation — and the composable adds the leg the pin never had:
 * DISPOSE. Leaving the page mid-play aborts the live request without
 * superseding it, so that `AbortError` reaches the `isAbort` arm below (a live
 * path, not defensive theater) and a play can never yank the user onto the
 * player from a page they already left. Nothing playable (e.g. a series with no
 * episodes) toasts rather than navigating. The poster CLICK still routes to
 * detail — only this Play action resolves-then-plays.
 * S-ui-pages-08 (phlix-ui-pages-048): a THROWN resolve (ApiError/NetworkError/
 * TimeoutError) is not "nothing to play" — it surfaces as an error-classified
 * toast via `wireErrorLine`; only the empty/null resolution keeps the info copy.
 */
async function onPlay(item: MediaItem): Promise<void> {
  const attempt = supersede.begin();
  try {
    const client = new ApiClient({ baseUrl: apiBase.value });
    const resolved = await resolvePlayable(
      client,
      apiBase.value,
      item,
      player.resumeMap,
      attempt.signal,
    );
    if (attempt.stale()) return;
    if (!resolved) {
      toasts.info(t('library.nothingToPlay'));
      return;
    }
    go('player', resolved.id);
  } catch (e) {
    if (attempt.stale() || isAbort(e)) return;
    toasts.error(wireErrorLine(e, t('library.unknownError'), config?.locale));
  }
}
// The card's favorite/bookmark button ALREADY toggled the store optimistically
// (MediaCard.onFavorite → useUserItemDataStore.toggleFavorite, Step 17.3) and then
// re-emits `watchlist` for back-compat. This handler must therefore NOT toggle
// again (a second toggle would flip the favorite right back off). It only surfaces
// a state-aware toast reflecting the NEW persisted state read from the store, so
// favoriting persists across a reload (the single source of truth is the store +
// server, mutated once by the card).
function onWatchlist(item: MediaItem): void {
  // U-N5: patch favoriteItems locally instead of refetching the whole list.
  // The store was already toggled optimistically by MediaCard.
  if (userItemData.isFavorite(item.id)) {
    toasts.success(t('itemActions.addedToList', { name: item.name }));
    if (!favoriteItems.value.some((f) => f.id === item.id)) {
      favoriteItems.value = [...favoriteItems.value, item];
    }
    // S-pages-035 (ui-pages-047): record what this patch asserted, so the store
    // rolling the flag back (a failed write) re-fetches the rail instead of
    // leaving it wrong until remount.
    favoritesAssertions.set(item.id, true);
  } else {
    toasts.info(t('itemActions.removedFromList', { name: item.name }));
    favoriteItems.value = favoriteItems.value.filter((f) => f.id !== item.id);
    favoritesAssertions.set(item.id, false);
  }
}
function onInfo(item: MediaItem): void {
  if (router?.hasRoute('media')) go('media', item.id);
  else toasts.info(t('common.detailsUnavailable', { name: item.name }));
}

// The card/menu already toggled the watched store + persisted the change before
// re-emitting `mark-watched` (MediaCard.onWatched), so this handler must NOT
// toggle again — it only reports the resulting persisted state (mirrors
// `onWatchlist`).
function onMarkWatched(item: MediaItem): void {
  if (userItemData.isWatched(item.id)) {
    toasts.success(t('library.markedWatched', { name: item.name }));
  } else {
    toasts.info(t('library.markedUnwatched', { name: item.name }));
  }
}

function onRefresh(item: MediaItem): void {
  matchTarget.value = item;
  matchOpen.value = true;
}

function onChoosePoster(item: MediaItem): void {
  posterPickerTarget.value = item;
  posterPickerOpen.value = true;
}

let removeController: AbortController | null = null;
/** R13-05: the item pending removal — non-null arms the shared ConfirmDialog. */
const removeTarget = ref<MediaItem | null>(null);
function onRemove(item: MediaItem): void {
  removeTarget.value = item;
}
async function confirmRemove(): Promise<void> {
  const item = removeTarget.value;
  removeTarget.value = null;
  if (!item) return;
  removeController?.abort();
  const myController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  removeController = myController;
  const stale = (): boolean => myController !== removeController;
  try {
    const client = new ApiClient({ baseUrl: apiBase.value });
    await client.deleteMediaItem(item.id);
    if (stale()) return;
    favoriteItems.value = favoriteItems.value.filter((f) => f.id !== item.id);
    registry.delete(item.id);
    toasts.success(t('library.itemRemoved', { name: item.name }));
  } catch (e) {
    if (stale() || isAbort(e)) return;
    toasts.error(t('library.itemRemoveFailed', { name: item.name }), {
      // Wire-error law: catalog copy for registered codes, generic line for
      // raw server text, own message for typed client errors.
      message: wireErrorLine(e, t('library.unknownError'), config?.locale),
    });
  }
}

// --- see-all -----------------------------------------------------------------
// A library rail carries its library id in `query.libraryId` → open that
// library's dedicated page. A configured (non-library) home row has no library
// id; route it to the catch-all browse home (its query lives on the rail).
function onSeeAll(row: HomeRowConfig): void {
  const libraryId = row.query?.libraryId;
  if (libraryId) {
    router?.push({ name: 'library', params: { id: libraryId } }).catch(() => {});
  }
}
</script>

<template>
  <div class="browse-page">
    <div class="browse-toolbar">
      <slot name="toolbar-extra" />
    </div>

    <MediaRow
      v-if="continueItems.length"
      v-focusable="{ group: 'rails', order: 0 }"
      :title="t('browse.continueWatching')"
      :items="continueItems"
      :can-match="auth.isAdmin"
      :applied-item="appliedItem"
      hide-when-empty
      fetch-priority="high"
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @match="onMatch"
      @mark-watched="onMarkWatched"
      @refresh="onRefresh"
      @edit-metadata="onMatch"
      @explore-data="openInspector"
      @choose-poster="onChoosePoster"
      @remove="onRemove"
    />

    <!-- Next Up rail (S37) — surfaces the next unwatched episode per started
         series (GET /api/v1/users/me/next-up, S36); positioned immediately after
         Continue Watching (its natural sibling); hidden when empty, like the
         rails below. Items carry no per-user user_data, so BrowsePage remember()s
         them but never hydrates (S32 state-wipe lesson). -->
    <MediaRow
      v-if="showNextUp"
      v-focusable="{ group: 'rails', order: 1 }"
      :title="t('browse.nextUp')"
      :items="nextUpItems"
      :can-match="auth.isAdmin"
      :applied-item="appliedItem"
      hide-when-empty
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @match="onMatch"
      @mark-watched="onMarkWatched"
      @refresh="onRefresh"
      @edit-metadata="onMatch"
      @explore-data="openInspector"
      @choose-poster="onChoosePoster"
      @remove="onRemove"
    />

    <!-- Favorites rail (Feature 17.5) — fed by api.listFavorites(); hidden when
         empty; patched locally on toggle (U-N5). -->
    <MediaRow
      v-if="showFavorites"
      v-focusable="{ group: 'rails', order: 2 }"
      :title="t('itemActions.watchlist')"
      :items="favoriteItems"
      :can-match="auth.isAdmin"
      :applied-item="appliedItem"
      hide-when-empty
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @match="onMatch"
      @mark-watched="onMarkWatched"
      @refresh="onRefresh"
      @edit-metadata="onMatch"
      @explore-data="openInspector"
      @choose-poster="onChoosePoster"
      @remove="onRemove"
    />

    <!-- Recommended rail (S26) — surfaces the existing because-you-watched engine
         (GET /api/v1/me/recommendations, reused from RecommendationsPage via the
         shared api/recommendations helper); hidden when empty, like the rails
         above. -->
    <MediaRow
      v-if="showRecommended"
      v-focusable="{ group: 'rails', order: 3 }"
      :title="t('browse.recommended')"
      :items="recommendedItems"
      :can-match="auth.isAdmin"
      :applied-item="appliedItem"
      hide-when-empty
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @match="onMatch"
      @mark-watched="onMarkWatched"
      @refresh="onRefresh"
      @edit-metadata="onMatch"
      @explore-data="openInspector"
      @choose-poster="onChoosePoster"
      @remove="onRemove"
    />

    <!-- Most Watched rail (S32) — surfaces the existing server-wide most-watched
         aggregate (GET /api/v1/media/most-watched, S31; GLOBAL trending, NOT a
         per-user history) via the shared api/mostWatched helper; hidden when
         empty, like the rails above. May look sparse until playback stats warm
         up — hide-when-empty handles the empty case gracefully. -->
    <MediaRow
      v-if="showMostWatched"
      v-focusable="{ group: 'rails', order: 4 }"
      :title="t('browse.mostWatched')"
      :items="mostWatchedItems"
      :can-match="auth.isAdmin"
      :applied-item="appliedItem"
      hide-when-empty
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @match="onMatch"
      @mark-watched="onMarkWatched"
      @refresh="onRefresh"
      @edit-metadata="onMatch"
      @explore-data="openInspector"
      @choose-poster="onChoosePoster"
      @remove="onRemove"
    />

    <!-- App-configured, query-scoped shelves (genre/type rails); optional. "See
         all" only shows when the shelf is library-scoped (has a navigable target). -->
    <HomeRow
      v-for="(row, i) in homeRows"
      :key="row.id"
      v-focusable="{ group: 'rails', order: 10 + i }"
      :row="row"
      :api-base="apiBase"
      :show-see-all="!!row.query?.libraryId"
      :can-match="auth.isAdmin"
      :applied-item="appliedItem"
      @items-loaded="remember"
      @see-all="onSeeAll"
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @match="onMatch"
      @mark-watched="onMarkWatched"
      @refresh="onRefresh"
      @edit-metadata="onMatch"
      @explore-data="openInspector"
      @choose-poster="onChoosePoster"
      @remove="onRemove"
    />

    <!-- One section per library — the headline of the Browse surface. -->
    <HomeRow
      v-for="(row, i) in libraryRows"
      :key="row.id"
      v-focusable="{ group: 'rails', order: 20 + i }"
      :row="row"
      :api-base="apiBase"
      :can-match="auth.isAdmin"
      :applied-item="appliedItem"
      @items-loaded="remember"
      @see-all="onSeeAll"
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @match="onMatch"
      @mark-watched="onMarkWatched"
      @refresh="onRefresh"
      @edit-metadata="onMatch"
      @explore-data="openInspector"
      @choose-poster="onChoosePoster"
      @remove="onRemove"
    />

    <div v-if="showSpinner" class="browse-loading">
      <Spinner :label="t('browse.loadingLibraries')" />
    </div>

    <EmptyState
      v-if="libraries.error"
      icon="alert"
      :title="errorInfo.title"
      :description="errorInfo.description"
      role="alert">
      <template #actions>
        <Button v-focusable="{ group: 'actions', order: 0 }" variant="solid" size="sm" left-icon="rewind" @click="load">{{ t('common.retry') }}</Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="showEmpty"
      icon="film"
      :title="t('browse.noLibrariesTitle')"
      :description="t('browse.noLibrariesDescription')"
    />

    <MetadataMatchModal
      v-if="auth.isAdmin"
      v-model="matchOpen"
      :item="matchTarget"
      @applied="onMatchApplied"
    />

    <PosterPicker
      v-if="auth.isAdmin"
      v-model="posterPickerOpen"
      :item="posterPickerTarget"
      @applied="onPosterApplied"
    />


    <!-- R13-05: shared in-app confirm replacing window.confirm -->
    <ConfirmDialog
      :open="removeTarget !== null"
      :message="removeTarget
        ? t('browse.removeConfirm', { name: removeTarget.name })
        : ''"
      :confirm-label="t('itemActions.remove')"
      danger
      @update:open="(v: boolean) => { if (!v) removeTarget = null; }"
      @confirm="confirmRemove"
    />
    <ItemDataInspector v-if="auth.isAdmin" v-model="inspectorOpen" :item="inspectorItem" />
  </div>
</template>

<style scoped>
.browse-page {
  /* No own outer padding — `.shell__main` (AppLayout) already supplies the page
     gutter (var(--space-6) block / var(--space-5) inline). Adding padding here
     double-counted it, holding the home rails away from the edges (updates.md #9).
     Kept page-scoped rather than shrinking the shared `.shell__main` padding, so
     Settings/Admin/Music/Search are unaffected. */
  padding: 0;
  max-width: none;
  margin: 0 auto;
}

.browse-toolbar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
  min-height: 0;
}
.browse-toolbar:empty {
  display: none;
}

.browse-loading {
  display: flex;
  justify-content: center;
  padding: var(--space-8) 0;
}
</style>
