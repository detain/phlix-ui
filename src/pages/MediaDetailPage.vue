<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * MediaDetailPage (R2.5) — route container for `/app/media/:id`.
 *
 * Fetches the title by id (`GET /api/v1/media/:id`). A SERIES renders
 * `SeriesDetail` (info + a grid of season cards, each linking to its own
 * per-season page — U3); a movie/episode renders `MediaDetail` + a genre-scoped
 * "More like this" rail. Resolves the resume position from `usePlayerStore` and
 * wires the detail actions (Play / Resume → player route, Watchlist → toast,
 * similar/info card → navigate). Deep-links work and re-fetch when the route id
 * changes. Loading → Skeleton; error → EmptyState + retry.
 */
import { ref, computed, inject, onMounted, watch, onBeforeUnmount, defineAsyncComponent } from 'vue';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import { useRoute, useRouter } from 'vue-router';
import type { MediaItem } from '../types/media-item';
import { ApiClient } from '../api/client';
import { useMediaApiBase } from '../composables/useApiBase';
import { useMessages } from '../composables/useMessages';
import { buildMediaUrl } from '../api/media-query';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import MediaDetail from '../components/MediaDetail.vue';
import SeriesDetail from '../components/SeriesDetail.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import { useItemInspector } from '../composables/useItemInspector';
// S-ui-pages-24 (phlix-ui-pages-011): the vFocusable binding below
// auto-resolves `v-focusable` in this template (<script setup> convention);
// stamping is gated app-wide so a plain web host sees no DOM change. See
// PhotoAlbumsPage.vue for the full contract note.
import { focusable as vFocusable } from '../directives/focusable';
import { type SeasonGroup } from '../components/series-grouping';
import { loadSeriesSeasons } from '../composables/useSeriesSeasons';
import { pickPlayableEpisode, pickSeasonPlayable } from '../composables/useResolvePlayable';
import EmptyState from '../components/ui/EmptyState.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import { usePageTitle } from '../composables/usePageTitle';
// Stale-while-revalidate item cache (UI-2.1, U-N2). A genuine module-level singleton
// SHARED with PlayerPage — so browse→detail→player→back all hit one cache within the
// 60s TTL. (It must NOT live inside <script setup>: that would recreate it per mount and
// cache nothing across route navigations — see the module docblock.)
import {
  getMediaItemCacheEntry,
  isMediaItemCacheFresh,
  cacheMediaItem,
} from '../composables/useMediaItemCache';

// S-pages-020 (ui-pages-026): the admin-only modal trio rides `defineAsyncComponent`
// — the CommandPalette/MiniPlayer law already in PhlixApp.vue and the barrel's own
// MetadataMatchModal export. Every open is admin-gated, so its ~1,280 source lines
// must not ride this page's static chunk graph. Template tags are unchanged.
const MetadataMatchModal = defineAsyncComponent(() => import('../components/MetadataMatchModal.vue'));
const PosterPicker = defineAsyncComponent(() => import('../components/PosterPicker.vue'));
const ItemDataInspector = defineAsyncComponent(() => import('../components/ItemDataInspector.vue'));

interface MediaListResponse {
  items: MediaItem[];
  total: number;
}

// On the hub this is the relay-proxy base for the selected server (so the detail
// view + "More like this" rail browse that paired server inline); on the media
// server it is the app's own base.
const apiBase = useMediaApiBase();
// The `/app` router base so the season grid's links carry the right prefix.
const phlixConfig = inject<PhlixAppConfig | undefined>('phlixConfig', undefined);
const routerBase = computed(() => phlixConfig?.routerBase || '/app');
const route = useRoute();
const router = useRouter();
const player = usePlayerStore();
const toasts = useToastStore();
const { t } = useMessages();
const auth = useAuthStore();
const userItemData = useUserItemDataStore();

const item = ref<MediaItem | null>(null);
const similar = ref<MediaItem[]>([]);
const seasons = ref<SeasonGroup[]>([]);
const loading = ref(true);
const similarLoading = ref(false);
const seasonsLoading = ref(false);
const error = ref<string | null>(null);

const currentId = computed(() => String(route.params.id ?? ''));
const resumeSeconds = computed(() => player.resumePositionFor(currentId.value));
const isSeries = computed(() => item.value?.type === 'series');

// Title reflects the actual title/series name once it loads (e.g. "Assassination
// Classroom · Phlix"); until then the route default (set by afterEach) stands.
usePageTitle(() => item.value?.name);

let controller: AbortController | null = null;
let disposed = false;

function isAbort(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

async function loadSimilar(client: ApiClient, base: MediaItem): Promise<void> {
  const genre = base.genres?.[0];
  if (!genre) {
    similar.value = [];
    return;
  }
  // Pin the controller for THIS load so a superseded similar fetch (rapid
  // detail→detail navigation) can't clobber the newer one's state/loading flag.
  const myController = controller;
  const stale = () => disposed || myController !== controller;
  similarLoading.value = true;
  try {
    const url = buildMediaUrl(apiBase.value, { genres: [genre], limit: 13, sort: 'rating', order: 'desc' });
    const res = await client.get<MediaListResponse>(url, undefined, myController?.signal);
    if (stale()) return;
    similar.value = (res.items ?? []).filter((m) => m.id !== base.id).slice(0, 12);
  } catch (e) {
    if (stale() || isAbort(e)) return;
    similar.value = []; // a missing similar list is non-fatal
  } finally {
    if (!stale()) similarLoading.value = false;
  }
}

async function loadSeasons(client: ApiClient, series: MediaItem): Promise<void> {
  const myController = controller;
  const stale = () => disposed || myController !== controller;
  seasonsLoading.value = true;
  seasons.value = [];
  try {
    // The shared routine fetches the series' children once (flattening any
    // server-modelled `type: 'season'` container rows to their episodes) and
    // groups them by season number — the season grid + per-season page share it.
    const groups = await loadSeriesSeasons(client, apiBase.value, series.id, myController?.signal);
    if (stale()) return;
    seasons.value = groups;
  } catch (e) {
    if (stale() || isAbort(e)) return;
    seasons.value = []; // a missing season tree is non-fatal — the hero still renders
  } finally {
    if (!stale()) seasonsLoading.value = false;
  }
}

async function load(): Promise<void> {
  const id = currentId.value;
  controller?.abort();
  controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  // Pin this run's controller so a superseded load (rapid detail→detail navigation that
  // re-enters load() and swaps `controller`) can bail instead of clobbering newer state.
  const myController = controller;
  loading.value = true;
  error.value = null;
  similar.value = [];
  seasons.value = [];
  // S-pages-005 (ui-pages-005): a new id is a DIFFERENT title, so the metadata
  // modals must not ride over with it. Neither open flag is route-scoped, so a
  // match modal opened on A stayed open over B, and `matchTarget` — which BOTH
  // MetadataMatchModal and PosterPicker read as `:item` — still pointed at A.
  // Reset all three alongside the rest of the per-id state; the branches below
  // re-pin `matchTarget` to the item that actually loaded.
  matchOpen.value = false;
  posterPickerOpen.value = false;
  matchTarget.value = null;
  if (!id) {
    error.value = t('common.missingMediaId');
    loading.value = false;
    return;
  }

  // Check stale-while-revalidate cache first.
  // Fresh cache (< TTL): render immediately, no network request.
  // Stale/expired or absent: show skeleton and fetch.
  const cached = getMediaItemCacheEntry(id);
  const now = Date.now();
  const isCacheFresh = isMediaItemCacheFresh(cached, now);

  if (cached && isCacheFresh) {
    // Fresh cache hit — render immediately without any loading state (bail if superseded).
    if (disposed || myController !== controller) return;
    item.value = cached.item;
    matchTarget.value = cached.item;
    loading.value = false;
    userItemData.hydrate(cached.item);
    // Seasons/similar are NOT cached (they change with user state) — load them.
    if (cached.item.type === 'series') {
      const client = new ApiClient({ baseUrl: apiBase.value });
      void loadSeasons(client, cached.item);
    } else {
      const client = new ApiClient({ baseUrl: apiBase.value });
      void loadSimilar(client, cached.item);
    }
    return;
  }

  // Cache miss or stale — fetch fresh data.
  try {
    const client = new ApiClient({ baseUrl: apiBase.value });
    // The server wraps the item as { item } (matches getMediaItem / WebPortalRouter).
    const response = await client.get<{ item: MediaItem }>(
      `/api/v1/media/${encodeURIComponent(id)}`,
      undefined,
      controller?.signal,
    );
    if (disposed) return;
    const data = response.item;
    item.value = data;
    matchTarget.value = data;
    // Update cache for next visit (stale-while-revalidate: even stale cached
    // data was shown immediately above; this refreshes it for the next request).
    cacheMediaItem(id, data, now);
    loading.value = false;
    // Seed the per-user favorite/love state from the server `user_data` block so
    // the heart/bookmark (on the detail hero + any card rendered from this item)
    // reflects the real persisted state the moment the page opens. Safe + idempotent
    // — `hydrate` no-ops on a null item and defaults missing `user_data` to neutral.
    userItemData.hydrate(data);
    // A series drills into its season/episode tree; everything else shows the
    // genre-based "More like this" rail. (Mutually exclusive so the tree isn't
    // buried under a similar rail.)
    if (data.type === 'series') {
      void loadSeasons(client, data);
    } else {
      void loadSimilar(client, data);
    }
  } catch (e) {
    if (disposed || isAbort(e)) return;
    // If we had a stale cache, show it even if the refresh fetch failed.
    if (cached) {
      item.value = cached.item;
      matchTarget.value = cached.item;
      loading.value = false;
      userItemData.hydrate(cached.item);
      if (cached.item.type === 'series') {
        const client = new ApiClient({ baseUrl: apiBase.value });
        void loadSeasons(client, cached.item);
      } else {
        const client = new ApiClient({ baseUrl: apiBase.value });
        void loadSimilar(client, cached.item);
      }
      return;
    }
    error.value = wireErrorLine(e, 'Couldn’t load title', phlixConfig?.locale);
    loading.value = false;
  }
}

onMounted(load);
watch(currentId, load);
onBeforeUnmount(() => {
  disposed = true;
  controller?.abort();
  controller = null;
  // S-pages-012 (ui-pages-013): the remove DELETE has its own controller and
  // outlives the by-id load's abort — leaving mid-DELETE used to let its late
  // resolution toast and `backOrHome()` on a dead page, yanking the user off
  // wherever they navigated to. Abort + null it so `confirmRemove`'s stale()
  // oracle is false-forbidden: `disposed` covers the no-AbortController host
  // and the nulled comparison covers every supersession shape.
  removeController?.abort();
  removeController = null;
});

function go(name: string, id: string): void {
  router?.push({ name, params: { id } }).catch(() => {});
}
function onPlay(m: MediaItem): void {
  // A series itself isn't directly playable — "Play" starts the viewer's
  // resume-in-progress / next-up episode (the furthest-along in-progress episode
  // in whole-series playback order), or the very first episode when they've never
  // watched it. The season tree is already loaded for the detail view, so reuse it
  // via the pure `pickPlayableEpisode` (no redundant fetch). null (no playable
  // episodes — incl. a Specials-only tree) toasts rather than navigating to an
  // unplayable series id.
  if (m.type === 'series') {
    const next = pickPlayableEpisode(seasons.value, player.resumeMap);
    if (next) go('player', next.id);
    else toasts.info(t('library.nothingToPlay'));
    return;
  }
  go('player', m.id);
}
/**
 * Play pressed on a SEASON card in the series' season grid — start whole-season
 * playback: the season's resume-in-progress episode, else its first episode
 * (Specials play their first special). Auto-advance across the following
 * episodes is the player's existing series chain (PlayerPage rebuilds the
 * ordered episode list for any episode id).
 */
function onPlaySeason(group: SeasonGroup): void {
  const next = pickSeasonPlayable(group, player.resumeMap);
  if (next) go('player', next.id);
  else toasts.info(t('library.nothingToPlay'));
}
// State-aware toast for the `watchlist` action. EVERY `watchlist` emitter that
// reaches this handler has ALREADY toggled the favorite store + persisted the
// change before re-emitting: the "More like this" rail cards via MediaCard's
// `onFavorite` (Step 17.3) AND the detail hero's own favorite button via
// MediaDetail's `onFavorite` (Step 17.4). So this handler must NOT toggle again
// (a second toggle would flip it straight back) — it only reports the resulting
// persisted state from the store, which is now correct for both paths.
function onWatchlist(m: MediaItem): void {
  if (userItemData.isFavorite(m.id)) {
    toasts.success(t('itemActions.addedToList', { name: m.name }));
  } else {
    toasts.info(t('itemActions.removedFromList', { name: m.name }));
  }
}
function onInfo(m: MediaItem): void {
  go('media', m.id); // navigate to that title's detail (re-fetches via the id watch)
}
/**
 * R13-08: safe back-navigation. A bare `router.back()` on a cold deep-link
 * (typed/pasted URL, app restart landing straight on a title) has no in-app
 * history entry to return to — the user either sticks on the page or falls out
 * of the SPA entirely. vue-router tracks the previous entry in its history
 * `state.back` (web history reads window.state; memory history keeps its own
 * record, so tests exercise the same branch), so when one exists we honor it,
 * otherwise we land on the browse home.
 */
function backOrHome(): void {
  if (!router) return;
  const hasInAppHistory = Boolean(router.options.history.state?.back);
  if (hasInAppHistory) {
    router.back();
    return;
  }
  if (router.hasRoute('browse')) void router.replace({ name: 'browse' });
  else void router.replace('/');
}
function onBack(): void {
  backOrHome();
}
/** A cast member was clicked — open that title's library, filtered to the actor,
 *  so "all the matching media with that actor" shows. Needs the item's owning
 *  library (present on the detail shape); a no-op if it's absent. */
function onActor(name: string): void {
  const libId = item.value?.library_id;
  if (libId && router?.hasRoute('library')) {
    void router.push({ name: 'library', params: { id: libId }, query: { actors: name } });
  }
}

/** R13-12 — the SAME condition every chip handler guards on, lifted to a
 *  computed so the chips stop rendering as clickable when the navigation would
 *  be a silent no-op (native TV/embedded shells can lack the library route, and
 *  relay-shaped items can lack `library_id`). */
const chipsClickable = computed(
  () => item.value?.library_id != null && router?.hasRoute('library') === true,
);

/** A genre chip was clicked — open the owning library filtered to that genre. */
function onGenre(genre: string): void {
  const libId = item.value?.library_id;
  if (libId && router?.hasRoute('library')) {
    void router.push({ name: 'library', params: { id: libId }, query: { genres: genre } });
  }
}
/** A studio / production-company chip was clicked — open the owning library
 *  filtered to that company. */
function onCompany(name: string): void {
  const libId = item.value?.library_id;
  if (libId && router?.hasRoute('library')) {
    void router.push({ name: 'library', params: { id: libId }, query: { companies: name } });
  }
}

// Interactive metadata match (U5) — admin-only. "Match metadata" opens the modal
// for the current item; a successful apply swaps in the server's re-shaped item
// (instant poster/metadata refresh) and re-pulls the season tree for a series so
// the enriched children show too.
const matchTarget = ref<MediaItem | null>(null);
const matchOpen = ref(false);

// Poster picker state — opened from the "Choose poster…" card/detail action.
const posterPickerOpen = ref(false);

// S15: "Explore item data" opens a read-only client-side inspector for the item
// (no network call). "Edit metadata" routes to the SAME onMatch/MetadataMatchModal
// as "Match metadata" — there is no separate metadata-editing API surface.
const { inspectorItem, inspectorOpen, openInspector } = useItemInspector();

// S02: single metadata-match handler. Both the hero "Match metadata" button
// (emits `match` with the item) and the ⋯-menu "Match metadata" entry (emits
// `refresh` with the item) route here — they open the same MetadataMatchModal.
// Falls back to the page's current item when no payload is supplied.
function onMatch(m?: MediaItem): void {
  const target = m ?? item.value;
  if (target) {
    matchTarget.value = target;
    matchOpen.value = true;
  }
}
function onMatchApplied(updated: MediaItem): void {
  item.value = updated;
  matchTarget.value = updated;
  // pages-015 (S-ui-pages-11): write the edited payload back into the shared SWR
  // cache so a revisit inside the TTL renders the EDIT, not the pre-edit item.
  // S-pages-005 (ui-pages-005): key the write off the PAYLOAD's id, not the
  // route's — a response that lands after an A→B navigation carries A's item,
  // and writing it under B's key would poison B's cache entry with A's data.
  cacheMediaItem(updated.id, updated);
  toasts.success(t('library.metadataUpdated', { name: updated.name }));
  if (updated.type === 'series') {
    const client = new ApiClient({ baseUrl: apiBase.value });
    void loadSeasons(client, updated);
  }
}

// MediaDetail/MediaCard already toggled the watched store + persisted before
// re-emitting `mark-watched`, so only report the resulting state here (mirrors
// `onWatchlist`) — a second toggle would flip it straight back.
function onMarkWatched(m: MediaItem): void {
  if (userItemData.isWatched(m.id)) {
    toasts.success(t('library.markedWatched', { name: m.name }));
  } else {
    toasts.info(t('library.markedUnwatched', { name: m.name }));
  }
}

function onChoosePoster(m: MediaItem): void {
  matchTarget.value = m;
  posterPickerOpen.value = true;
}

function onPosterApplied(updated: MediaItem): void {
  item.value = updated;
  matchTarget.value = updated;
  // pages-015 (S-ui-pages-11): same write-back law as onMatchApplied — the poster
  // edit must survive a revisit within the cache TTL.
  // S-pages-005 (ui-pages-005): payload-keyed for the same cross-key reason.
  cacheMediaItem(updated.id, updated);
  toasts.success(t('library.posterUpdated', { name: updated.name }));
}

let removeController: AbortController | null = null;
/** R13-05: the item pending removal — non-null arms the shared ConfirmDialog. */
const removeTarget = ref<MediaItem | null>(null);
function onRemove(item: MediaItem): void {
  removeTarget.value = item;
}
async function confirmRemove(): Promise<void> {
  const m = removeTarget.value;
  removeTarget.value = null;
  if (!m) return;
  removeController?.abort();
  const myController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  removeController = myController;
  // S-pages-012 (ui-pages-013): OR in `disposed` — unmount nulls
  // `removeController` too, but a run that captured a NULL controller (no
  // AbortController host) would compare null===null and sail past the
  // inequality alone.
  const stale = (): boolean => disposed || myController !== removeController;
  try {
    const client = new ApiClient({ baseUrl: apiBase.value });
    await client.deleteMediaItem(m.id);
    if (stale()) return;
    item.value = null;
    toasts.success(t('library.itemRemoved', { name: m.name }));
    backOrHome(); // R13-08: deleting from a cold deep-link needs a home, not a dead back
  } catch (e) {
    if (stale() || isAbort(e)) return;
    toasts.error(t('library.itemRemoveFailed', { name: m.name }), {
      message: wireErrorLine(e, 'Unknown error', phlixConfig?.locale),
    });
  }
}
</script>

<template>
  <div class="media-detail-page">
    <div v-if="loading" class="media-detail-page__loading" role="status" aria-busy="true" aria-label="Loading title">
      <div class="media-detail-page__loading-hero">
        <Skeleton variant="rect" radius="var(--radius-lg)" height="420px" />
        <div class="media-detail-page__loading-info">
          <Skeleton variant="text" width="60%" height="2rem" />
          <Skeleton variant="text" :lines="4" />
          <Skeleton variant="rect" width="9rem" height="2.5rem" radius="var(--radius-md)" />
        </div>
      </div>
    </div>

    <EmptyState
      v-else-if="error"
      icon="alert"
      title="Couldn’t load this title"
      :description="error"
      role="alert">
      <template #actions>
        <Button v-focusable="{ group: 'actions', order: 0 }" variant="solid" @click="load">Retry</Button>
        <Button v-focusable="{ group: 'actions', order: 1 }" variant="ghost" @click="onBack">Back</Button>
      </template>
    </EmptyState>

    <template v-else-if="item">
      <!-- A series shows its info + a grid of SEASON cards (each linking to its
           own per-season page); a movie/episode keeps the detail + similar rail. -->
      <SeriesDetail
        v-if="isSeries"
        :item="item"
        :seasons="seasons"
        :loading="seasonsLoading"
        :resume-seconds="resumeSeconds"
        :router-base="routerBase"
        :can-match="auth.isAdmin"
        @play="onPlay"
        @resume="onPlay"
        @play-season="onPlaySeason"
        @watchlist="onWatchlist"
        @info="onInfo"
        @match="onMatch"
        @mark-watched="onMarkWatched"
        @refresh="onMatch"
        @edit-metadata="onMatch"
        @explore-data="openInspector"
        @choose-poster="onChoosePoster"
        @remove="onRemove"
        @back="onBack"
      />

      <MediaDetail
        v-else
        :item="item"
        :chips-clickable="chipsClickable"
        :resume-seconds="resumeSeconds"
        :similar="similar"
        :similar-loading="similarLoading"
        :can-match="auth.isAdmin"
        @play="onPlay"
        @resume="onPlay"
        @watchlist="onWatchlist"
        @info="onInfo"
        @match="onMatch"
        @actor="onActor"
        @genre="onGenre"
        @company="onCompany"
        @mark-watched="onMarkWatched"
        @refresh="onMatch"
        @edit-metadata="onMatch"
        @explore-data="openInspector"
        @choose-poster="onChoosePoster"
        @remove="onRemove"
        @back="onBack"
      />
    </template>

    <MetadataMatchModal
      v-if="auth.isAdmin"
      v-model="matchOpen"
      :item="matchTarget"
      @applied="onMatchApplied"
    />

    <PosterPicker
      v-if="auth.isAdmin"
      v-model="posterPickerOpen"
      :item="matchTarget"
      @applied="onPosterApplied"
    />


    <!-- R13-05: shared in-app confirm replacing window.confirm -->
    <ConfirmDialog
      :open="removeTarget !== null"
      :message="removeTarget
        ? `Remove “${removeTarget.name}” from the library? This cannot be undone.`
        : ''"
      confirm-label="Remove"
      danger
      @update:open="(v: boolean) => { if (!v) removeTarget = null; }"
      @confirm="confirmRemove"
    />
    <ItemDataInspector v-if="auth.isAdmin" v-model="inspectorOpen" :item="inspectorItem" />
  </div>
</template>

<style scoped>
.media-detail-page {
  width: 100%;
}
.media-detail-page__loading {
  max-width: none;
  margin: 0 auto;
  padding: var(--space-6);
}
.media-detail-page__loading-hero {
  display: grid;
  grid-template-columns: minmax(0, 280px) 1fr;
  gap: var(--space-8);
  align-items: start;
}
.media-detail-page__loading-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
@media (max-width: 720px) {
  .media-detail-page__loading-hero {
    grid-template-columns: 1fr;
  }
}
</style>
