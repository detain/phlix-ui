<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * SeasonPage (U3) — route container for `/app/media/:id/season/:season`.
 *
 * Renders a single season of a series: the series + its children are fetched
 * once (`GET /api/v1/media/:id` + the shared `loadSeriesSeasons` parentId fetch),
 * grouped by season, and the requested `:season` (the season number; `0` =
 * Specials) is selected. Shows a season header (poster/name/overview + a
 * back-link to the series) and the season's episode list (reusing
 * SeriesSeasons' episode rows). Play an episode → the player route. An invalid /
 * missing season number shows an empty state with a link back to the series.
 */
import { inject, ref, computed, onMounted, watch, onBeforeUnmount } from 'vue';
import type { PhlixAppConfig } from '../app/types';
import { wireErrorLine } from '../utils/wireErrors';

import { useRoute, useRouter } from 'vue-router';
import type { MediaItem } from '../types/media-item';
import { ApiClient } from '../api/client';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { loadSeriesSeasons } from '../composables/useSeriesSeasons';
import { pickSeasonPlayable } from '../composables/useResolvePlayable';
import { findSeasonByParam, type SeasonGroup } from '../components/series-grouping';
import SeriesSeasons from '../components/SeriesSeasons.vue';
import ThumbRating from '../components/ThumbRating.vue';
import Icon from '../components/Icon.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import { usePageTitle } from '../composables/usePageTitle';
import { useMessages } from '../composables/useMessages';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { pluralize } from '../utils/plural';

// On the hub this is the relay-proxy base for the selected server; on the media
// server it is the app's own base.
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();
const route = useRoute();
const router = useRouter();
const { t } = useMessages();
const player = usePlayerStore();
const toasts = useToastStore();
const userItemData = useUserItemDataStore();

const series = ref<MediaItem | null>(null);
const season = ref<SeasonGroup | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const seriesId = computed(() => String(route.params.id ?? ''));
const seasonParam = computed(() => String(route.params.season ?? ''));

// Title: "<Series> · Season N" (Specials when the bucket is null). Until the
// data loads the route default (afterEach) stands.
usePageTitle(() => {
    if (!series.value) return undefined;
    if (!season.value) return series.value.name;
    return `${series.value.name} · ${season.value.label}`;
});

const seasonGroups = computed<SeasonGroup[]>(() => (season.value ? [season.value] : []));

let controller: AbortController | null = null;
let disposed = false;

function isAbort(e: unknown): boolean {
    return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

async function load(): Promise<void> {
    const id = seriesId.value;
    controller?.abort();
    controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const myController = controller;
    const stale = (): boolean => disposed || myController !== controller;
    loading.value = true;
    error.value = null;
    series.value = null;
    season.value = null;
    if (!id) {
        error.value = t('common.missingSeasonId');
        loading.value = false;
        return;
    }
    try {
        const client = new ApiClient({ baseUrl: apiBase.value });
        const response = await client.get<{ item: MediaItem }>(
            `/api/v1/media/${encodeURIComponent(id)}`,
            undefined,
            myController?.signal,
        );
        if (stale()) return;
        series.value = response.item;
        const groups = await loadSeriesSeasons(client, apiBase.value, id, myController?.signal);
        if (stale()) return;
        season.value = findSeasonByParam(groups, seasonParam.value);
        // Seed the per-user favorite/watched/like state for the REAL season row
        // (when the server models one) so the top actions reflect persisted state.
        if (season.value?.seasonItem) userItemData.hydrate(season.value.seasonItem);
        loading.value = false;
    } catch (e) {
        if (stale() || isAbort(e)) return;
        error.value = wireErrorLine(e, 'Couldn’t load season', config?.locale);
        loading.value = false;
    }
}

onMounted(load);
// Re-fetch when the series id OR the season number changes (navigating between
// seasons of the same series, or to a different series).
watch([seriesId, seasonParam], load);
onBeforeUnmount(() => {
    disposed = true;
    controller?.abort();
    controller = null;
});

function go(name: string, params: Record<string, string>): void {
    router?.push({ name, params }).catch(() => {});
}
function onPlayEpisode(ep: MediaItem): void {
    go('player', { id: ep.id });
}
/** Clicking an episode row opens its detail/info page (like a movie); the row's
 *  explicit play button still starts playback via onPlayEpisode. */
function onOpenEpisode(ep: MediaItem): void {
    go('media', { id: ep.id });
}
function onBackToSeries(): void {
    if (seriesId.value) go('media', { id: seriesId.value });
    else router?.back();
}

const seasonPoster = computed(() => season.value?.seasonPoster ?? series.value?.poster_url ?? null);
const seasonOverview = computed(() => season.value?.seasonItem?.overview ?? null);

/**
 * Play the WHOLE season: the season's resume-in-progress episode, else its first
 * episode (Specials play their first special). From there the player's existing
 * up-next auto-advance chain continues through the following episodes.
 */
function onPlaySeason(): void {
    if (!season.value) return;
    const next = pickSeasonPlayable(season.value, player.resumeMap);
    if (next) go('player', { id: next.id });
    else toasts.info(t('season.noEpisodes'));
}

// Per-user favorite / watched / thumbs state for the season CONTAINER. These are
// wired ONLY when the server models the season as its own media row
// (`season.seasonItem`) — the user-data endpoints are per-media-row (item must
// exist → 404 otherwise), exactly like the series hero's own buttons. A
// synthesised season bucket (no server row) gets no user-data actions, and no
// container semantics are invented client-side.
const seasonItemId = computed(() => season.value?.seasonItem?.id ?? null);
const isFavorited = computed(() => (seasonItemId.value ? userItemData.isFavorite(seasonItemId.value) : false));
const isWatched = computed(() => (seasonItemId.value ? userItemData.isWatched(seasonItemId.value) : false));
const loveLevel = computed(() => (seasonItemId.value ? userItemData.likeLevel(seasonItemId.value) : 0));

function onFavorite(): void {
    if (seasonItemId.value) void userItemData.toggleFavorite(seasonItemId.value, apiBase.value);
}
function onWatched(): void {
    if (seasonItemId.value) void userItemData.toggleWatched(seasonItemId.value, apiBase.value);
}
function onLove(next: number): void {
    if (seasonItemId.value) void userItemData.setLike(seasonItemId.value, next, apiBase.value);
}
</script>

<template>
    <div class="season-page">
        <div
            v-if="loading"
            class="season-page__loading"
            role="status"
            aria-busy="true"
            :aria-label="t('season.loadingAria')"
        >
            <Skeleton variant="text" width="40%" height="1.6rem" />
            <Skeleton variant="text" :lines="3" />
        </div>

        <EmptyState
            v-else-if="error"
            icon="alert"
            :title="t('season.loadErrorTitle')"
            :description="error"
            role="alert">
            <template #actions>
                <Button variant="solid" @click="load">{{ t('common.retry') }}</Button>
                <Button variant="ghost" @click="onBackToSeries">{{ t('season.backToSeries') }}</Button>
            </template>
        </EmptyState>

        <template v-else-if="series && season">
            <header class="season-page__header">
                <button type="button" class="season-page__back" @click="onBackToSeries">
                    <Icon name="arrow-left" />
                    <span>{{ series.name }}</span>
                </button>

                <div class="season-page__hero">
                    <div class="season-page__poster">
                        <img
                            v-if="seasonPoster"
                            class="season-page__img"
                            :src="imgSrc(seasonPoster)"
                            :alt="`${series.name} ${season.label}`"
                            decoding="async"
                        />
                        <div v-else class="season-page__fallback" aria-hidden="true"><Icon name="tv" /></div>
                    </div>
                    <div class="season-page__info">
                        <p class="season-page__series-name">{{ series.name }}</p>
                        <h1 class="season-page__title">{{ season.label }}</h1>
                        <p class="season-page__count numeric">
                            {{ season.episodes.length }}
                            {{ pluralize(season.episodes.length, 'episode', 'episodes') }}
                        </p>
                        <!-- Top action row: prominent whole-season Play, plus the
                             per-season-row user-data actions (favorite / watched /
                             thumbs) when the server models this season as a real
                             media row. Resume is intentionally absent — Play is
                             already resume-aware, and a season container has no
                             resume position of its own. -->
                        <div class="season-page__actions">
                            <Button variant="solid" left-icon="play" @click="onPlaySeason">
                                {{ t('season.play') }}
                            </Button>
                            <template v-if="seasonItemId">
                                <Button
                                    variant="ghost"
                                    class="season-page__favorite"
                                    :class="{ 'is-active': isFavorited }"
                                    :left-icon="isFavorited ? 'bookmark' : 'bookmark-plus'"
                                    :aria-label="isFavorited ? t('season.removeFavorite') : t('season.addFavorite')"
                                    :aria-pressed="isFavorited ? 'true' : 'false'"
                                    @click="onFavorite"
                                >
                                    {{ isFavorited ? t('season.inFavorites') : t('season.watchlist') }}
                                </Button>
                                <Button
                                    variant="ghost"
                                    class="season-page__watched"
                                    :class="{ 'is-active': isWatched }"
                                    :left-icon="isWatched ? 'eye' : 'eye-off'"
                                    :aria-label="isWatched ? t('season.markUnwatchedAria') : t('season.markWatchedAria')"
                                    :aria-pressed="isWatched ? 'true' : 'false'"
                                    @click="onWatched"
                                >
                                    {{ isWatched ? t('season.watched') : t('season.markWatched') }}
                                </Button>
                                <!-- Only `@cycle` is bound (not `@update:level`) so one
                                     thumb click = exactly one store write + one PUT. -->
                                <ThumbRating :level="loveLevel" @cycle="onLove" />
                            </template>
                        </div>
                        <p v-if="seasonOverview" class="season-page__overview">{{ seasonOverview }}</p>
                    </div>
                </div>
            </header>

            <section class="season-page__episodes" :aria-label="t('season.episodes')">
                <SeriesSeasons
                    v-if="season.episodes.length"
                    :seasons="seasonGroups"
                    :open-first-only="false"
                    :api-base="apiBase"
                    @play="onPlayEpisode"
                    @open="onOpenEpisode"
                />
                <EmptyState
                    v-else
                    icon="tv"
                    title="No episodes yet"
                    description="This season has no episodes available to watch."
                />
            </section>
        </template>

        <EmptyState
            v-else-if="series"
            icon="tv"
            :title="t('season.notFound')"
            :description="t('season.notFoundDescription', { series: series.name })"
        >
            <template #actions>
                <Button variant="solid" @click="onBackToSeries">{{ t('season.backToSeries') }}</Button>
            </template>
        </EmptyState>
    </div>
</template>

<style scoped>
.season-page {
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: var(--space-6);
}

.season-page__loading {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

.season-page__back {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--text-muted);
    font-size: var(--text-sm);
    background: none;
    margin-bottom: var(--space-4);
    cursor: pointer;
}
.season-page__back:hover {
    color: var(--text);
}
.season-page__back:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--accent-ring);
    border-radius: var(--radius-sm);
}

.season-page__hero {
    display: grid;
    grid-template-columns: minmax(0, 200px) 1fr;
    gap: var(--space-6);
    align-items: start;
    margin-bottom: var(--space-6);
}
.season-page__poster {
    position: relative;
    aspect-ratio: 2 / 3;
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: linear-gradient(145deg, var(--surface-3), var(--surface));
    box-shadow: var(--shadow-4);
}
.season-page__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.season-page__fallback {
    display: grid;
    place-items: center;
    height: 100%;
    font-size: 2.6rem;
    color: var(--text-subtle);
}

.season-page__series-name {
    color: var(--text-subtle);
    font-size: var(--text-sm);
    margin-bottom: var(--space-1);
}
.season-page__title {
    font-family: var(--font-display);
    font-weight: var(--font-bold);
    font-size: var(--text-2xl);
    letter-spacing: var(--tracking-tight);
    color: var(--text);
}
.season-page__count {
    color: var(--text-muted);
    font-size: var(--text-sm);
    margin-top: var(--space-1);
}
/* Top action row — mirrors the detail hero's action row (MediaDetail). */
.season-page__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    margin-top: var(--space-4);
}
/* Favorited/watched states read amber like the detail hero's buttons. */
.season-page__favorite.is-active,
.season-page__watched.is-active {
    color: var(--accent);
}
.season-page__favorite.is-active :deep(svg) {
    fill: currentColor;
}

.season-page__overview {
    max-width: 60ch;
    color: var(--text-muted);
    line-height: var(--leading-relaxed, 1.6);
    margin-top: var(--space-3);
}

@media (max-width: 720px) {
    .season-page__hero {
        grid-template-columns: 1fr;
    }
    .season-page__poster {
        max-width: 180px;
    }
}
</style>
