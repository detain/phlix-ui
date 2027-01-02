<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * ExplorePage — shows similar items for a selected media item.
 * Route: /app/explore?item={mediaId}
 * Calls GET /api/v1/media/{id}/similar?limit=20 and displays as a MediaGrid.
 */
import { onMounted, onBeforeUnmount, watch, computed, ref, inject, defineAsyncComponent } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useMessages } from '../composables/useMessages';
import { ApiClient } from '../api/client';
import MediaGrid from '../components/MediaGrid.vue';
import { useItemInspector } from '../composables/useItemInspector';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import Button from '../components/ui/Button.vue';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { resolvePlayable } from '../composables/useResolvePlayable';
import { usePlaySupersedator } from '../composables/usePlaySupersedator';
import { usePlayerStore } from '../stores/usePlayerStore';
import type { MediaItem } from '../types/media-item';
import type { PhlixAppConfig } from '../app/types';
import { wireErrorLine } from '../utils/wireErrors';

// S-pages-020 (ui-pages-026): the admin-only modal pair rides `defineAsyncComponent`
// — the CommandPalette/MiniPlayer law already in PhlixApp.vue and the barrel's own
// MetadataMatchModal export. Every open is admin-gated, so its source lines must
// not ride this page's static chunk graph. Template tags are unchanged.
const MetadataMatchModal = defineAsyncComponent(() => import('../components/MetadataMatchModal.vue'));
const ItemDataInspector = defineAsyncComponent(() => import('../components/ItemDataInspector.vue'));

/** Similar item from the similar-items engine (P4-S1). */
interface SimilarItem {
  id: string;
  title: string;
  posterUrl: string | null;
  year: number | null;
  score: number;
  reason: 'genre' | 'actor' | 'director' | 'rating' | 'year';
}

const route = useRoute();
const router = useRouter();
const apiBase = useMediaApiBase();
const toasts = useToastStore();
const { t } = useMessages();
const auth = useAuthStore();
const userItemData = useUserItemDataStore();
// Locale seam for the wire-error classifier (same idiom as BrowsePage/SearchPage).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const player = usePlayerStore();
const supersede = usePlaySupersedator();

// The selected media item id — from route query `?item=xxx`
const selectedId = computed(() => {
  if (typeof route.query.item === 'string') return route.query.item;
  return null;
});

const items = ref<MediaItem[]>([]);
const loading = ref(false);
const loadingMore = ref(false);
const hasMore = ref(false);
const total = ref<number | null>(null);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title.
 * S-pages-023 (ui-pages-029): was the module-scope const
 * `EXPLORE_LOAD_ERROR`, whose English built at import and froze the locale with
 * it — a computed re-reads the catalog every render. */
const loadErrorTitle = computed(() => t('explore.loadErrorTitle'));
const error = ref<string | null>(null);

/** Convert a SimilarItem (from @phlix/contracts) to a MediaItem for MediaCard. */
function similarToMediaItem(s: SimilarItem): MediaItem {
  return {
    id: s.id,
    name: s.title,
    type: 'movie',
    poster_url: s.posterUrl ?? null,
    genres: [],
    year: s.year ?? null,
    rating: null,
    runtime: null,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    sort_title: s.title,
    poster_srcset: null,
  };
}

/**
 * S-ui-pages-01 / phlix-ui-pages-005 — supersede guard on the watch-triggered
 * loader. Clicking related cards quickly re-runs `load()` for a new `?item=`
 * while the previous similar-items request is still in flight; without a stamp
 * the slower A response lands after B's and unconditionally overwrites the
 * grid the user navigated to. Repo idiom (RequestsPage `seq`,
 * MusicLibraryPage `navGen`/`isCurrent`): every call stamps a generation and
 * EVERY write below — success, failure, and the loading flag — is applied only
 * while it is still the latest. Unmount bumps the generation so an in-flight
 * response can never write into a torn-down page.
 */
let loadGen = 0;

async function load(): Promise<void> {
  const id = selectedId.value;
  if (!id) return;

  const gen = ++loadGen;
  loading.value = true;
  error.value = null;
  try {
    const client = new ApiClient({ baseUrl: apiBase.value });
    const data = await client.get<{ items: SimilarItem[] }>(
      `/api/v1/media/${encodeURIComponent(id)}/similar`,
      { limit: '20' },
    );
    if (gen !== loadGen) return; // superseded by a newer selection — discard the late arrival
    items.value = (data.items ?? []).map(similarToMediaItem);
    total.value = items.value.length;
    hasMore.value = false;
  } catch (e) {
    if (gen !== loadGen) return; // a newer load owns the UI now — don't surface a stale error
    // Wire-error law (review ui__webux survivor class): registered codes
    // localize through the contracts catalog, raw server text never renders.
    error.value = wireErrorLine(e, loadErrorTitle.value, config?.locale);
  } finally {
    if (gen === loadGen) loading.value = false;
  }
}

// --- card actions ------------------------------------------------------------
function go(name: string, id: string): void {
  router?.push({ name, params: { id } }).catch(() => {});
}

function isAbort(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/**
 * Play a card (phlix-ui-pages-032): a series resolve may still be in flight when
 * a second card is pressed, so begin() aborts the previous attempt at the wire
 * and the stale() guard before navigation discards any late arrival — a superseded
 * A can never navigate after B won. The isAbort arm is a live path: leaving the
 * page mid-play aborts the request without superseding it (usePlaySupersedator's
 * dispose leg), so the AbortError it raises is swallowed here rather than
 * toast-noise onto the page the user already left. S-ui-pages-08 (phlix-ui-pages-048):
 * a THROWN resolve is not "nothing to play" — it surfaces as an error-classified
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

function onInfo(item: MediaItem): void {
  if (router?.hasRoute('media')) go('media', item.id);
  else toasts.info(t('common.detailsUnavailable', { name: item.name }));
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

// S15 — admin ⋯-menu metadata actions. "Edit metadata" opens the shared
// MetadataMatchModal (the same surface "Match metadata" uses — there is no
// separate editing API); "Explore item data" opens the read-only client-side
// inspector. Both produce visible UI here just like the other MediaCard hosts.
const matchTarget = ref<MediaItem | null>(null);
const matchOpen = ref(false);
const { inspectorItem, inspectorOpen, openInspector } = useItemInspector();

function onMatch(item: MediaItem): void {
  matchTarget.value = item;
  matchOpen.value = true;
}
function onMatchApplied(updated: MediaItem): void {
  items.value = items.value.map((i) => (i.id === updated.id ? updated : i));
  toasts.success(t('library.metadataUpdated', { name: updated.name }));
}

function retry(): void {
  void load();
}

onMounted(() => {
  if (selectedId.value) void load();
});

watch(selectedId, (id) => {
  if (id) void load();
});

// phlix-ui-pages-005: leaving the page mid-load supersedes the in-flight
// request — its late arrival must write nothing (see loadGen note above).
onBeforeUnmount(() => {
  loadGen += 1;
});
</script>

<template>
  <div class="explore-page">
    <div class="explore-header">
      <!-- M-UI-13: this heading rides the same `explore.title` key the document
           title resolver uses (createPhlixApp meta) — one seam renames both the
           tab and the page; a hardcoded h1 let a consumer override move one
           without the other. -->
      <h1 class="explore-title">{{ t('explore.title') }}</h1>
    </div>

    <Spinner v-if="loading && items.length === 0" label="Loading similar items" />

    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="loadErrorTitle"
      :description="error && error !== loadErrorTitle ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="retry">Retry</Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="!loading && items.length === 0 && selectedId"
      icon="film"
      title="No similar items found"
      description="We couldn’t find any similar items for this title."
    />

    <EmptyState
      v-else-if="!selectedId"
      icon="search"
      title="Select an item to explore"
      description="Choose a title from your library to see similar recommendations."
    />

    <MediaGrid
      v-else
      :items="items"
      :total="total"
      :loading="loading"
      :loading-more="loadingMore"
      :has-more="hasMore"
      :can-match="auth.isAdmin"
      @play="onPlay"
      @watchlist="onWatchlist"
      @info="onInfo"
      @mark-watched="onMarkWatched"
      @edit-metadata="onMatch"
      @refresh="onMatch"
      @explore-data="openInspector"
    />

    <MetadataMatchModal
      v-if="auth.isAdmin"
      v-model="matchOpen"
      :item="matchTarget"
      @applied="onMatchApplied"
    />

    <ItemDataInspector v-if="auth.isAdmin" v-model="inspectorOpen" :item="inspectorItem" />
  </div>
</template>

<style scoped>
.explore-page {
  padding: var(--space-6);
  max-width: none;
  margin: 0 auto;
}

.explore-header {
  margin-bottom: var(--space-6);
}

.explore-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--tracking-snug);
  color: var(--text);
}
</style>
