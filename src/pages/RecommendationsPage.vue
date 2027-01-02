<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * RecommendationsPage — personalized recommendations based on watch history.
 * Route: /app/recommendations
 * Calls GET /api/v1/me/recommendations?limit=20 and displays "Because you watched X" cards.
 */
import { onMounted, computed, ref, inject, defineAsyncComponent, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useProfileStore } from '../stores/useProfileStore';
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
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import { usePlaySupersedator } from '../composables/usePlaySupersedator';
import { usePlayerStore } from '../stores/usePlayerStore';
import { fetchRecommendations } from '../api/recommendations';
import type { MediaItem } from '../types/media-item';

// S-pages-020 (ui-pages-026): the admin-only modal pair rides `defineAsyncComponent`
// — the CommandPalette/MiniPlayer law already in PhlixApp.vue and the barrel's own
// MetadataMatchModal export. Every open is admin-gated, so its source lines must
// not ride this page's static chunk graph. Template tags are unchanged.
const MetadataMatchModal = defineAsyncComponent(() => import('../components/MetadataMatchModal.vue'));
const ItemDataInspector = defineAsyncComponent(() => import('../components/ItemDataInspector.vue'));

const router = useRouter();
const apiBase = useMediaApiBase();
const toasts = useToastStore();
const { t } = useMessages();
// Locale seam for the wire-error classifier (same idiom as BrowsePage/SearchPage).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const auth = useAuthStore();
const userItemData = useUserItemDataStore();
const player = usePlayerStore();
const supersede = usePlaySupersedator();
const profiles = useProfileStore();

const items = ref<MediaItem[]>([]);
const loading = ref(false);
const loadingMore = ref(false);
const hasMore = ref(false);
const total = ref<number | null>(null);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title.
 * S-pages-023 (ui-pages-029): was the module-scope const
 * `RECOMMENDATIONS_LOAD_ERROR`, whose English built at import and froze the
 * locale with it — a computed re-reads the catalog every render. */
const loadErrorTitle = computed(() => t('recommendations.loadErrorTitle'));
const error = ref<string | null>(null);

/**
 * S-pages-034 (ui-pages-043): GET /api/v1/me/recommendations is per-actor, and
 * this load had NO generation guard at all — on a profile switch the epoch
 * reload below could settle BEFORE the mount/retry load, and the older
 * previous-profile arrival would then repaint the grid (last-settle-wins).
 * Each call stamps a generation and a resolution is applied ONLY while it is
 * still the latest — the PhotoAlbumPage/MusicAlbumPage `loadGen` idiom,
 * checked before every write including the `finally` arm. */
let loadGen = 0;

async function load(): Promise<void> {
  const gen = ++loadGen;
  loading.value = true;
  error.value = null;
  try {
    const client = new ApiClient({ baseUrl: apiBase.value });
    const rows = await fetchRecommendations(client, { limit: 20 });
    if (gen !== loadGen) return; // superseded by a newer load — discard the late arrival
    items.value = rows;
    total.value = rows.length;
    hasMore.value = false;
  } catch (e) {
    if (gen !== loadGen) return; // a newer load owns the UI now — don't surface a stale error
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
  void load();
});

// S-pages-034 (ui-pages-043): recommendations are derived from the ACTIVE
// PROFILE's watch history server-side (S79-S81), so a real profile switch
// (epoch bumps only on id→different-id, see useProfileStore — the law
// WatchHistoryPage:379 follows) drops the rows and refetches under the new
// token. The old profile's "Because you watched" cards must not linger until
// remount; the loadGen stamp above makes any in-flight old-profile response
// inert.
watch(() => profiles.epoch, () => {
  items.value = [];
  total.value = null;
  void load();
});
</script>

<template>
  <div class="recommendations-page">
    <div class="recommendations-header">
      <h1 class="recommendations-title">For you</h1>
      <p class="recommendations-subtitle">Because you watched…</p>
    </div>

    <Spinner v-if="loading && items.length === 0" label="Loading recommendations" />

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
      v-else-if="!loading && items.length === 0"
      icon="star"
      title="No recommendations yet"
      description="Watch a few titles and we’ll suggest others you’ll love."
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
.recommendations-page {
  padding: var(--space-6);
  max-width: none;
  margin: 0 auto;
}

.recommendations-header {
  margin-bottom: var(--space-6);
}

.recommendations-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--tracking-snug);
  color: var(--text);
}

.recommendations-subtitle {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-top: var(--space-1);
}
</style>
