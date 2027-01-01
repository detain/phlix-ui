<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * PlaylistDetailPage (R13-01) — one playlist and its titles.
 * Route: /app/playlists/:id
 *
 * Wire truth (server `CollectionController::show`): the `{collection, items,
 * total}` envelope's `items` are RAW hydrated DB rows — no `poster_url`, no
 * signed artwork, no playback fields (`MediaItemShaper` only runs on the media
 * routes). This page therefore resolves each row through
 * `GET /api/v1/media/{id}` with bounded concurrency, riding the shared
 * `useMediaItemCache` SWR singleton so revisits and browse→detail hops cost
 * zero requests. Since phlix-ui-pages-008 that resolution (and the DOM) is
 * bounded to a scroll-revealed WINDOW of the list, not the whole list: a
 * 10,000-row playlist no longer mounts 10,000 cards or issues 10,000 GETs on
 * open — the window grows as the curator scrolls, and rows outside it stay
 * three-field raw tiles until revealed. A row whose detail fetch fails still renders from its raw
 * `{id, name, type}` (poster-less tile) — an item vanished from the library
 * between list and detail fetch, so the remove affordance stays reachable.
 *
 * That half-filled reality is TYPED (phlix-ui-pages-014): grid state is
 * `PlaylistTile` — the three fields the wire vouches for are required and
 * every enrichment field is optional — and MediaCard's full-`MediaItem`
 * prop is satisfied at the render boundary by `cardItemFor`, which fills
 * absent fields with the wire's own absence markers. No unsafe cast.
 */
import { computed, onMounted, onBeforeUnmount, ref, watch, inject } from 'vue';
import { useMessages } from '../composables/useMessages';
import { useRoute, useRouter } from 'vue-router';
import { ApiClient, type PlaylistMediaRow, type PlaylistSummary } from '../api/client';
import type { MediaItem, MediaType } from '../types/media-item';
import { useMediaApiBase } from '../composables/useApiBase';
import {
  cacheMediaItem,
  getMediaItemCacheEntry,
  isMediaItemCacheFresh,
} from '../composables/useMediaItemCache';
import { usePageTitle } from '../composables/usePageTitle';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useProfileStore } from '../stores/useProfileStore';
import { usePlayerStore } from '../stores/usePlayerStore';
import { resolvePlayable } from '../composables/useResolvePlayable';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import { canManagePlaylist } from '../utils/playlistPermissions';
import MediaCard from '../components/MediaCard.vue';
import Button from '../components/ui/Button.vue';
import Modal from '../components/ui/Modal.vue';
import Spinner from '../components/ui/Spinner.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Icon from '../components/Icon.vue';
import { mapLimit, useGridSelection } from '../composables/useGridSelection';
import BulkActionBar from '../components/ui/BulkActionBar.vue';
import { computeWindow } from '../components/virtual-grid';

const { t } = useMessages();
const props = defineProps<{
  /** Test seam — defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

/** Client for the collection endpoints — same seam + base convention as the
 *  sibling member pages (WatchHistoryPage): injected client wins, otherwise a
 *  fresh client on the CURRENT media API base (tracks hub server switches). */
function getClient(): ApiClient {
  return props.client ?? new ApiClient({ baseUrl: apiBase.value });
}

const route = useRoute();
const router = useRouter();
const apiBase = useMediaApiBase();
const toasts = useToastStore();
const auth = useAuthStore();
const userItemData = useUserItemDataStore();
const profiles = useProfileStore();
const player = usePlayerStore();
// Locale seam for the wire-error classifier (same idiom as BrowsePage/SearchPage).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);

/**
 * Server Option-A law (utils/playlistPermissions): visibility ≠ manageability.
 * Legacy NULL-owner and (admin-visible) foreign rows open read-only — the
 * DELETE/update endpoints 404 for anyone but the owner or an admin, so the
 * delete and item-remove affordances must not be offered at all.
 */
const canManage = computed(() =>
  collection.value
    ? canManagePlaylist(collection.value.created_by, auth.user?.id ?? null, auth.isAdmin)
    : false,
);

const playlistId = computed(() => String(route.params.id ?? ''));

const collection = ref<PlaylistSummary | null>(null);
const items = ref<PlaylistTile[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const removingIds = ref<Set<string>>(new Set());
const deleteOpen = ref(false);
const deleting = ref(false);

/**
 * S-ui-once-18 (finding phlix-ui-once-022) — multi-select + bulk actions for the
 * playlist grid. The library page documents the shared model; here the bar adds
 * the remove-from-playlist command for manageable playlists. The local
 * mapLimit helper was promoted to ../composables/useGridSelection (the bulk
 * paths and the enrichment fan-out now share one bounded runner).
 *
 * Bounded choice: BULK removal intentionally carries no Undo affordance — the
 * per-item remove keeps its undo toast (the machinery exists for one tile);
 * bulk paths report counts instead. Recorded as a follow-on row.
 */
const selection = useGridSelection();
const selectionBusy = ref(false);
const visibleIds = computed(() => items.value.map((tile) => tile.id));
const selectionActions = computed(() =>
  canManage.value ? (['mark-watched', 'remove-from-playlist'] as const) : (['mark-watched'] as const),
);
watch(visibleIds, (ids) => selection.prune(ids), { flush: 'post' });

/** Checkbox click in a cell (shift extends the range from the anchor). */
function onSelectCell(id: string, index: number, event: Event): void {
  selection.toggle(id, index, event instanceof MouseEvent && event.shiftKey, visibleIds.value);
}

/** Mark every UNwatched selected tile watched (see the library page notes: the
 *  store write never rejects; the post-flight flag is the success oracle). */
async function bulkMarkWatched(): Promise<void> {
  if (selectionBusy.value) return;
  const targets = selection.order(visibleIds.value).filter((id) => !userItemData.isWatched(id));
  if (targets.length === 0) {
    toasts.info(t('bulk.alreadyWatched'));
    return;
  }
  selectionBusy.value = true;
  try {
    await mapLimit(targets, DETAIL_CONCURRENCY, (id) => userItemData.toggleWatched(id, apiBase.value));
  } finally {
    selectionBusy.value = false;
  }
  const done = targets.filter((id) => userItemData.isWatched(id)).length;
  const failed = targets.length - done;
  if (done > 0) toasts.success(t('bulk.markWatchedCount', { count: done, total: String(done) }));
  if (failed > 0) toasts.error(t('bulk.failedCount', { count: failed, total: String(failed) }));
  // Completion exits selection entirely — the bar retires with the checkboxes.
  if (selection.mode.value) {
    selection.toggleMode();
  } else {
    selection.clear();
  }
}

/** Remove every selected tile from THIS playlist through the client seam. */
async function bulkRemove(): Promise<void> {
  if (selectionBusy.value) return;
  const playlist = collection.value;
  if (!playlist || !canManage.value) return;
  const targets = selection.order(visibleIds.value);
  if (targets.length === 0) return;
  selectionBusy.value = true;
  const client = getClient();
  const removedOk = new Set<string>();
  let failed = 0;
  try {
    await mapLimit(targets, DETAIL_CONCURRENCY, async (id) => {
      try {
        await client.removeFromPlaylist(playlist.id, id);
        removedOk.add(id);
      } catch {
        failed += 1;
      }
    });
  } finally {
    selectionBusy.value = false;
  }
  if (removedOk.size > 0) {
    const frontierBefore = enrichedTo;
    let droppedBelowFrontier = 0;
    items.value = items.value.filter((tile, idx) => {
      if (!removedOk.has(tile.id)) return true;
      if (idx < frontierBefore) droppedBelowFrontier += 1;
      return false;
    });
    // Frontier law (phlix-ui-pages-008): every removed row below the claimed
    // watermark drags one never-claimed row INTO the claimed band, where the
    // old pass could never reach it. Retract the watermark by that count and
    // run the pass — already-fetched survivors re-enter as fresh cache hits
    // (zero GETs), the shifted-in tail row gets the detail it was owed.
    enrichedTo = frontierBefore - droppedBelowFrontier;
    if (droppedBelowFrontier > 0) void ensureWindowEnriched(getClient(), loadGen);
    toasts.success(t('bulk.removedCount', { count: removedOk.size, total: String(removedOk.size) }));
  }
  if (failed > 0) toasts.error(t('bulk.failedCount', { count: failed, total: String(failed) }));
  if (selection.mode.value) {
    selection.toggleMode();
  } else {
    selection.clear();
  }
}

usePageTitle(() => (collection.value ? `${collection.value.name} · Playlists` : null));

/** Up to six in-flight detail fetches; the rest queue. Keeps a 500-item
 *  playlist from opening 500 parallel connections on one page load. */
const DETAIL_CONCURRENCY = 6;

/**
 * Structural truth for grid state (phlix-ui-pages-014). A raw playlist row
 * carries only `{id, name, type}` until its detail fetch lands; the page
 * used to paper over that with a double assertion through `unknown` to
 * `MediaItem[]`, which lied to the type system about every pre-enrichment
 * tile. `PlaylistTile` says what is actually there: the three fields the
 * wire vouches for are required, every enrichment field is optional, and
 * absent data stays absent.
 */
type PlaylistTile = Pick<MediaItem, 'id' | 'name' | 'type'> & Partial<MediaItem>;

/**
 * Runtime membership for {@link MediaType}, used to narrow the boundary-
 * widened `PlaylistMediaRow.type` string WITHOUT a cast. The coverage
 * constant below breaks `npm run typecheck` if a union member is ever
 * missing from this list, so it cannot rot the way the stale copies did in
 * phlix-server#527 (media-item.ts's SSOT note forbids a silent re-declared
 * copy — a checked mirror of the union is the other half of that law).
 */
const MEDIA_TYPE_VALUES = [
  'movie',
  'series',
  'season',
  'episode',
  'track',
  'music',
  'album',
  'artist',
  'video',
  'audio',
  'book',
  'photo',
  'audiobook',
] as const;

/**
 * The collapse target for out-of-contract type strings, and — by its conditional
 * type — the coverage assertion for the mirror above: if `@phlix/contracts`
 * grows a `MediaType` member that `MEDIA_TYPE_VALUES` lacks, this type becomes
 * the tuple below and `'movie'` stops being assignable to it, so
 * `npm run typecheck` fails on the drift instead of the list rotting silently.
 */
const UNRECOGNIZED_MEDIA_TYPE: [Exclude<MediaType, (typeof MEDIA_TYPE_VALUES)[number]>] extends [never]
  ? 'movie'
  : ['contracts media_items.type members missing from MEDIA_TYPE_VALUES', Exclude<MediaType, (typeof MEDIA_TYPE_VALUES)[number]>] =
    'movie';

/**
 * Narrow a wire type string to a genuine `MediaType`. A value outside the
 * union is a contract violation (server enum ahead of the pinned union); it
 * collapses to `'movie'` exactly as the client boundary parser collapses a
 * non-string type (`parsePlaylistMediaRow`, api/client.ts) — precedent the
 * tile inherits rather than invents.
 */
function toMediaType(value: string): MediaType {
  for (const known of MEDIA_TYPE_VALUES) {
    if (known === value) return known;
  }
  return UNRECOGNIZED_MEDIA_TYPE;
}

/** The raw row's honest tile: only what the list endpoint vouches for. */
function rawTileFromRow(row: PlaylistMediaRow): PlaylistTile {
  return { id: row.id, name: row.name, type: toMediaType(row.type) };
}

/**
 * Presentation seam: `MediaCard`'s `item` prop requires the full
 * `MediaItem`. An un-enriched tile is presented with the wire's OWN absence
 * markers — `null` for "no value", `[]` for "empty set" — never invented
 * data. Every consumer is absence-safe, verified for this file:
 *  - the card reads `id`/`name`/`type` for actions and icons, gates
 *    `poster_url` behind v-if, and optional-chains `poster_srcset`,
 *    `runtime` and `genres` — null/undefined/[] render identically;
 *  - `resolvePlayable` (the play path) reads only `id` and `type`, and the
 *    player route opened by that `id` refetches its own truth;
 *  - this page's handlers use `id` (routes, remove) and `name` (toasts,
 *    aria-labels) only.
 * Enriched tiles carry the real detail fields and the spread lets them
 * override every default, so a completed row shows its true poster/year.
 */
function cardItemFor(tile: PlaylistTile): MediaItem {
  return {
    poster_url: null,
    genres: [],
    year: null,
    rating: null,
    runtime: null,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    ...tile,
  };
}

/* ── Scroll-revealed window (phlix-ui-pages-008, high) ──────────────────────
 * The page used to render EVERY row of a playlist that the server allows up
 * to 10,000 rows long, AND to fan out one `GET /api/v1/media/{id}` per row on
 * open. Both are now bounded to a window that grows with scrolling — the
 * plan's "slice to a visible window + show-more", with scroll as the
 * show-more so no extra chrome or copy enters the surface.
 *
 * The window reuses the estate's one pure windowing helper, `computeWindow`
 * (MediaGrid and the pages-30 strip consume the same arithmetic), fed with
 * FIXED conservative geometry rather than measurement: these cells are page
 * CSS (`auto-fill minmax(150px, 1fr)`), the same reason jsdom can never see
 * MediaGrid virtualize (a zero-width container degrades it to render-all,
 * which is exactly the shape this finding is about). 12 columns is about the
 * widest auto-fill the 1400px shell produces at the 150px minimum, and 250px
 * UNDER-states a poster row (min-width card ≈ 225px poster + caption + gap),
 * so the two errors cancel in the safe direction: the window over-reveals
 * rows rather than showing a blank band, and the DOM stays bounded by scroll
 * depth no matter the constants. Overscan front-runs the scroll by two rows.
 *
 * The window is TOP-ANCHORED and monotonic per load (`windowCap` never
 * shrinks while the list stands): the curator's order starts at row 0,
 * scrolling back is free, and skipping bands out of the front (a sliding
 * window) would strand `playPlaylist`'s first tile, shift the selection
 * range-anchor indices, and need pad-top spacers this page's grid CSS does
 * not have. Raw tiles for ALL rows still exist after one list GET — they are
 * three-field objects; only mounted DOM and detail fan-out are windowed.
 */
const WINDOW_COLUMNS = 12;
const WINDOW_ROW_HEIGHT = 250;
const WINDOW_OVERSCAN_ROWS = 2;

/** Exclusive upper index of the revealed window (render slice length AND the
 *  enrichment frontier). Reset by `load()`; grows on scroll/resize. */
const windowCap = ref(0);
/** Rows claimed by an enrichment pass for the CURRENT load generation
 *  (landed, cache-hit, failed, or superseded — one claim per row per load).
 *  A plain let: never rendered, only read when scheduling the next pass. */
let enrichedTo = 0;
let windowScrollTop = 0;
let windowViewportHeight = 0;

function measureWindowViewport(): void {
  windowViewportHeight = typeof window !== 'undefined' ? window.innerHeight : 0;
  windowScrollTop = typeof window !== 'undefined' ? window.scrollY : 0;
}

/** The revealed end for the CURRENT scroll position and list length. */
function computeRevealEnd(): number {
  return computeWindow({
    scrollTop: windowScrollTop,
    viewportHeight: windowViewportHeight,
    rowHeight: WINDOW_ROW_HEIGHT,
    columns: WINDOW_COLUMNS,
    itemCount: items.value.length,
    overscan: WINDOW_OVERSCAN_ROWS,
  }).endIndex;
}

/**
 * Fetch details for the window rows claimed since the last pass. The slice is
 * CLAIMED (`enrichedTo` moved) BEFORE the first await, so overlapping grow
 * ticks — a scroll landing while the load pass is still in flight — can never
 * enqueue a row twice; the cache short-circuit keeps a re-claim after a splice
 * (below) at most one extra cache read. Supersede law unchanged
 * (S-ui-pages-01/12): every response is gated on `myGen`, so a late arrival
 * from a dead generation writes nothing.
 */
async function ensureWindowEnriched(client: ApiClient, myGen: number): Promise<void> {
  const to = windowCap.value;
  const from = Math.min(enrichedTo, to);
  if (from >= to) return;
  enrichedTo = to;
  await mapLimit(items.value.slice(from, to), DETAIL_CONCURRENCY, async (tile) => {
    if (myGen !== loadGen) return;
    const entry = getMediaItemCacheEntry(tile.id);
    if (entry && isMediaItemCacheFresh(entry)) {
      replaceItem(tile.id, entry.item);
      userItemData.hydrate(entry.item);
      return;
    }
    try {
      const res = await client.get<{ item: MediaItem }>(
        `/api/v1/media/${encodeURIComponent(tile.id)}`,
      );
      if (myGen !== loadGen) return;
      cacheMediaItem(tile.id, res.item);
      replaceItem(tile.id, res.item);
      userItemData.hydrate(res.item);
    } catch {
      /* raw tile stands — see header truth note */
    }
  });
}

/** Grow the reveal window to the current scroll position and enrich the
 *  newly revealed rows (no-op when nothing new is revealed). */
function growWindow(): void {
  const end = computeRevealEnd();
  if (end > windowCap.value) {
    windowCap.value = end;
    void ensureWindowEnriched(getClient(), loadGen);
  }
}

function onWindowScroll(): void {
  windowScrollTop = typeof window !== 'undefined' ? window.scrollY : 0;
  growWindow();
}

function onWindowResize(): void {
  measureWindowViewport();
  growWindow();
}

/** One template row per tile: the state tile plus its card-facing adapter.
 *  A computed keeps card identity stable across `removingIds` churn.
 *  phlix-ui-pages-008: only the revealed window mounts — the slice, not the
 *  list, is the DOM bound; raw tiles for every row exist well before this. */
const grid = computed(() =>
  items.value.slice(0, windowCap.value).map((tile) => ({ tile, card: cardItemFor(tile) })),
);

/** S-ui-pages-12 / phlix-ui-pages-040: profile-scope generation. An epoch
 *  reload (or rapid id change) supersedes the previous load; every write in
 *  the in-flight body below — tiles AND the bounded enrichments — is gated on
 *  being current, so an old-profile response can neither paint stale tiles nor
 *  repopulate the cache the epoch watcher just cleared. */
let loadGen = 0;

async function load(): Promise<void> {
  const id = playlistId.value;
  if (!id) return;
  const myGen = ++loadGen;
  loading.value = true;
  error.value = null;
  windowCap.value = 0;
  enrichedTo = 0;
  try {
    const client = getClient();
    const detail = await client.getPlaylist(id);
    if (myGen !== loadGen) return;
    collection.value = detail.collection;
    // Paint names immediately from the raw rows; posters/years fill in as the
    // bounded detail fetches land — for the revealed window only
    // (phlix-ui-pages-008; rows beyond it stay cheap raw tiles).
    items.value = detail.items.map(rawTileFromRow);
    loading.value = false;

    // Re-read scroll position: navigating into this page can land mid-document
    // (or restore a saved position), and the window must cover what the user
    // can actually see at that moment, not just the top band.
    windowScrollTop = typeof window !== 'undefined' ? window.scrollY : 0;
    windowCap.value = computeRevealEnd();
    await ensureWindowEnriched(client, myGen);
  } catch (e) {
    if (myGen === loadGen && loading.value) {
      error.value = wireErrorLine(e, t('playlist.loadError'), config?.locale);
      loading.value = false;
    }
  }
}

/** Swap the placeholder tile for `id` in place (order is the curator's). */
function replaceItem(id: string, item: MediaItem): void {
  const index = items.value.findIndex((i) => i.id === id);
  if (index >= 0) items.value.splice(index, 1, item);
}

// CU-090 (ui__enduser #2): the grid tiles were bare `<MediaCard :item>` — the
// card's own Play/info/watchlist/watched affordances rendered but evaporated,
// because a MediaCard event without a host listener is a no-op. The playlist
// detail page is a first-class watching surface; it now answers the member
// protocol with BrowsePage's semantics (resolve-then-play, store-state toasts;
// the card already persisted favorite/watched before re-emitting, so these
// handlers must NOT toggle again).
function go(name: string, id: string): void {
  void router?.push({ name, params: { id } }).catch(() => {});
}

let playController: AbortController | null = null;
function isAbort(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/**
 * Resolve-then-play with BrowsePage's semantics. Nothing playable (a series with
 * no episodes) toasts the info copy; S-ui-pages-08 (phlix-ui-pages-048): a THROWN
 * resolve (ApiError/NetworkError/TimeoutError) is not "nothing to play" — it
 * surfaces as an error-classified toast via `wireErrorLine`.
 */
async function onPlay(item: MediaItem): Promise<void> {
  playController?.abort();
  const myController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  playController = myController;
  const stale = (): boolean => myController !== playController;
  try {
    const client = getClient();
    const resolved = await resolvePlayable(
      client,
      apiBase.value,
      item,
      player.resumeMap,
      myController?.signal,
    );
    if (stale()) return;
    if (!resolved) {
      toasts.info(t('library.nothingToPlay'));
      return;
    }
    go('player', resolved.id);
  } catch (e) {
    if (stale() || isAbort(e)) return;
    toasts.error(wireErrorLine(e, t('library.unknownError'), config?.locale));
  }
}

function onInfo(item: MediaItem): void {
  if (router?.hasRoute('media')) go('media', item.id);
  else toasts.info(t('common.detailsUnavailable', { name: item.name }));
}

/**
 * CU-091 (ui__enduser #6): the header offered only "Delete playlist" — the
 * thing users assemble for a viewing sequence could not be STARTED from its
 * own page in one tap. "Play" begins the list at its first title through the
 * exact same resolve path as a card Play (a series tile resolves to the
 * next-up/resume episode, not blindly to episode 1), so the button promises
 * nothing the per-card action does not deliver. Sequential intent = curator
 * order; the player's own up-next chain continues from the opened title.
 */
function playPlaylist(): void {
  const first = grid.value[0];
  if (first) void onPlay(first.card);
}

function onWatchlist(item: MediaItem): void {
  if (userItemData.isFavorite(item.id)) {
    toasts.success(t('itemActions.addedToList', { name: item.name }));
  } else {
    toasts.info(t('itemActions.removedFromList', { name: item.name }));
  }
}
function onMarkWatched(item: MediaItem): void {
  if (userItemData.isWatched(item.id)) {
    toasts.success(t('library.markedWatched', { name: item.name }));
  } else {
    toasts.info(t('library.markedUnwatched', { name: item.name }));
  }
}

async function removeItem(item: PlaylistTile): Promise<void> {
  const playlist = collection.value;
  if (!playlist || !canManage.value || removingIds.value.has(item.id)) return;
  removingIds.value = new Set(removingIds.value).add(item.id);
  try {
    await getClient().removeFromPlaylist(playlist.id, item.id);
    const index = items.value.findIndex((i) => i.id === item.id);
    items.value = items.value.filter((i) => i.id !== item.id);
    // Frontier shift (phlix-ui-pages-008): a removal inside the claimed band
    // drags one never-claimed row into it — retract, then let the pass
    // re-enter the shifted rows (fresh-cache hits cost zero GETs).
    if (index >= 0 && index < enrichedTo) {
      enrichedTo -= 1;
      void ensureWindowEnriched(getClient(), loadGen);
    }
    // UI-56: single-item removal is one tap with no confirm dialog; the toast
    // carries an Undo that re-adds through the same add path (addToPlaylist)
    // and puts the tile back at its old position.
    toasts.success(t('playlist.removed', { name: item.name }), {
      action: { label: t('playlist.undo'), onClick: () => void undoRemove(playlist.id, item, index) },
    });
  } catch (e) {
    toasts.error(t('playlist.removeFailed'), { message: wireErrorLine(e, t('playlist.removeFailed'), config?.locale) });
  } finally {
    const next = new Set(removingIds.value);
    next.delete(item.id);
    removingIds.value = next;
  }
}

async function undoRemove(playlistId: string, item: PlaylistTile, index: number): Promise<void> {
  try {
    await getClient().addToPlaylist(playlistId, item.id);
    if (collection.value?.id !== playlistId || items.value.some((i) => i.id === item.id)) return;
    const next = items.value.slice();
    const at = Math.min(Math.max(index, 0), next.length);
    next.splice(at, 0, item);
    items.value = next;
    // Mirror of the removal-side frontier shift (phlix-ui-pages-008): the
    // re-inserted tile object arrives already enriched, so it re-claims its
    // band slot with no pass needed — rows above it were never de-claimed.
    if (at < enrichedTo) enrichedTo += 1;
  } catch (e) {
    toasts.error(t('playlist.restoreFailed'), { message: wireErrorLine(e, t('playlist.restoreFailed'), config?.locale) });
  }
}

async function confirmDeletePlaylist(): Promise<void> {
  const playlist = collection.value;
  if (!playlist || !canManage.value || deleting.value) return;
  deleting.value = true;
  // S-pages-012 (ui-pages-014): capture the generation this DELETE was armed
  // under. `loadGen` is bumped by unmount AND by any superseding load (an id
  // change or a profile epoch switch), so a run that lands after the user has
  // left writes nothing: no success toast, no `router.replace()` yanking them
  // off wherever they navigated to, no error toast onto a page that never
  // asked. The refs below die with the instance, but the toast store and the
  // router are GLOBAL — they are what a late arrival actually corrupts.
  const myGen = loadGen;
  const stale = (): boolean => myGen !== loadGen;
  try {
    await getClient().deletePlaylist(playlist.id);
    if (stale()) return;
    toasts.success(t('playlist.deleted', { name: playlist.name }));
    deleteOpen.value = false;
    if (router?.hasRoute('playlists')) void router.replace({ name: 'playlists' });
  } catch (e) {
    if (!stale()) {
      toasts.error(t('playlist.deleteFailed'), { message: wireErrorLine(e, t('playlist.deleteFailed'), config?.locale) });
    }
  } finally {
    // Unconditional: a superseded (not unmounted) run must still release the
    // button's loading latch, or the next delete on the live instance is dead.
    deleting.value = false;
  }
}

watch(playlistId, () => void load());
// S-ui-pages-12 / phlix-ui-pages-040: playlist visibility is per-actor
// (server Option A), so a real profile switch (epoch bumps only on id →
// different id) re-reads the collection and re-enriches every row under the
// new token. The S-ui-pages-11 module watcher already cleared the shared
// media-item cache on the same bump, so nothing new-profile is skipped.
watch(() => profiles.epoch, () => void load());
onMounted(() => {
  measureWindowViewport();
  window.addEventListener('scroll', onWindowScroll, { passive: true });
  window.addEventListener('resize', onWindowResize);
  void load();
});
// S-ui-pages-01 / phlix-ui-pages-005 — leaving the page mid-load supersedes the
// in-flight detail fetch AND its bounded enrichment fan-out: the generation
// checks in load()/ensureWindowEnriched make every late arrival (state writes
// and per-item cache / tile patches alike) write nothing. The window listeners
// die with the page, so a background scroll can never grow a dead instance.
onBeforeUnmount(() => {
  loadGen += 1;
  window.removeEventListener('scroll', onWindowScroll);
  window.removeEventListener('resize', onWindowResize);
});
</script>

<template>
  <div class="playlist-detail">
    <Spinner v-if="loading" :label="t('playlist.loading')" />

    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="t('playlist.loadErrorTitle')"
      :description="error"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="refresh" @click="load">{{ t('common.retry') }}</Button>
      </template>
    </EmptyState>

    <template v-else-if="collection">
      <header class="playlist-detail__head">
        <div>
          <h1 class="playlist-detail__title">{{ collection.name }}</h1>
          <p class="playlist-detail__count">
            {{ t('playlist.itemsCount', { count: items.length }) }}
          </p>
        </div>
        <div class="playlist-detail__actions">
          <Button v-if="items.length" size="sm" variant="ghost" @click="selection.toggleMode()">{{
            selection.mode.value ? t('bulk.done') : t('bulk.selectMode')
          }}</Button>
          <Button v-if="items.length" variant="solid" size="sm" left-icon="play" @click="playPlaylist">{{ t('playlist.play') }}</Button>
          <Button v-if="canManage" variant="ghost" size="sm" @click="deleteOpen = true">{{ t('playlist.delete') }}</Button>
          <p v-else class="playlist-detail__readonly">{{ t('playlist.readOnly') }}</p>
        </div>
      </header>

      <EmptyState
        v-if="items.length === 0"
        icon="list"
        :title="t('playlist.emptyTitle')"
        :description="
          canManage
            ? t('playlist.emptyHintManage')
            : t('playlist.emptyHintReadOnly')
        "
      />

      <ul v-else class="playlist-detail__grid">
        <li v-for="(row, idx) in grid" :key="row.tile.id" class="playlist-detail__cell">
          <input
            v-if="selection.active.value"
            type="checkbox"
            class="playlist-detail__select"
            :checked="selection.has(row.tile.id)"
            :aria-label="
              selection.has(row.tile.id)
                ? t('bulk.deselectItem', { name: row.tile.name })
                : t('bulk.selectItem', { name: row.tile.name })
            "
            @click.stop="onSelectCell(row.tile.id, idx, $event)"
          />
          <MediaCard
            :item="row.card"
            @play="onPlay"
            @info="onInfo"
            @watchlist="onWatchlist"
            @mark-watched="onMarkWatched"
          />
          <button
            v-if="canManage"
            type="button"
            class="playlist-detail__remove"
            :aria-label="t('playlist.removeAria', { name: row.tile.name })"
            :disabled="removingIds.has(row.tile.id)"
            @click="removeItem(row.tile)"
          >
            <Icon name="x" />
            <span>{{ t('itemActions.remove') }}</span>
          </button>
        </li>
      </ul>

      <BulkActionBar
        v-if="selection.active.value"
        :count="selection.count.value"
        :total="items.length"
        :busy="selectionBusy"
        :actions="selectionActions"
        @select-all="selection.selectAll(visibleIds)"
        @clear="selection.clear()"
        @mark-watched="bulkMarkWatched"
        @remove-from-playlist="bulkRemove"
      />
    </template>

    <!-- Delete-playlist confirm (UsersPage inline-modal precedent). Owner/admin
         only — same manageability gate as the button that arms it. -->
    <Modal
      v-if="canManage"
      :model-value="deleteOpen"
      :title="t('playlist.delete')"
      size="sm"
      @update:model-value="deleteOpen = $event"
    >
      <p>
        {{ t('playlist.deleteConfirm', { name: collection?.name ?? '', items: t('playlist.itemsCount', { count: items.length }) }) }}
      </p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="deleteOpen = false">{{ t('confirm.cancel') }}</Button>
        <Button variant="danger" size="sm" :loading="deleting" @click="confirmDeletePlaylist">
          {{ t('playlist.confirmDelete') }}
        </Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.playlist-detail {
  padding: var(--space-6, 1.5rem) var(--space-4, 1rem);
  max-width: var(--shell-max-width, 1400px);
  margin: 0 auto;
}
.playlist-detail__head {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-5, 1.25rem);
  gap: var(--space-3, 0.75rem);
}
.playlist-detail__title {
  font-size: var(--text-2xl, 1.5rem);
  margin: 0;
}
.playlist-detail__count {
  color: var(--text-muted);
  font-size: var(--text-sm, 0.875rem);
  margin: var(--space-1, 0.25rem) 0 0;
}
.playlist-detail__readonly {
  color: var(--text-muted);
  font-size: var(--text-xs, 0.75rem);
  margin: 0;
  text-align: right;
}
.playlist-detail__grid {
  display: grid;
  gap: var(--space-4, 1rem);
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  list-style: none;
  margin: 0;
  padding: 0;
}
.playlist-detail__cell {
  display: flex;
  flex-direction: column;
  gap: var(--space-1, 0.25rem);
}
/* S-ui-once-18: overlay checkbox anchored to the cell corner (was position-static). */
.playlist-detail__cell {
  position: relative;
}
.playlist-detail__select {
  position: absolute;
  top: var(--space-2, 8px);
  left: var(--space-2, 8px);
  z-index: 15;
  width: 18px;
  height: 18px;
  margin: 0;
  cursor: pointer;
}
.playlist-detail__remove {
  align-items: center;
  align-self: flex-start;
  appearance: none;
  background: none;
  border: 0;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: var(--text-xs, 0.75rem);
  gap: var(--space-1, 0.25rem);
  padding: var(--space-1, 0.25rem);
}
.playlist-detail__remove:hover:not(:disabled) {
  color: var(--danger, #dc2626);
}
.playlist-detail__remove:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
