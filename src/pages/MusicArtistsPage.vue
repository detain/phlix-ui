<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
  -->

<script setup lang="ts">
/**
 * MusicArtistsPage — artists grid listing.
 *
 * Loaded directly via `/app/music/artists` (Vue router `props: true`),
 * which is reached either from the music library drill-down or by redirecting
 * the legacy server-rendered `/music/artists` route to the SPA.
 *
 * Data: `GET /api/v1/music/artists?limit&offset` via {@link ApiClient#listArtists}.
 * Clicking an artist navigates to `/app/music/artist/{name}`.
 *
 * The endpoint serves a bounded page (`?limit=` clamped to `MUSIC_PAGE_SIZE`), so
 * this listing is offset-paged and shows the server's TRUE `total` (S110). Without
 * that, a 2,197-artist library looked like a 100-artist library.
 */
import { ref, computed, inject, onMounted } from 'vue';
import { RouterLink, type RouteLocationRaw } from 'vue-router';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { ApiClient, MUSIC_PAGE_SIZE } from '../api/client';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import Button from '../components/ui/Button.vue';
import Icon from '../components/Icon.vue';
import MusicPager from '../components/MusicPager.vue';
import type { MusicArtist } from '../types/music';

const { t } = useMessages();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();

// --- data ---
const artists = ref<MusicArtist[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

// --- paging (server-reported; it clamps `limit`) ---
const total = ref(0);
const limit = ref(MUSIC_PAGE_SIZE);
const offset = ref(0);

function getClient(): ApiClient {
    return new ApiClient({ baseUrl: apiBase.value });
}

/**
 * **Shared PAGE-failure policy — identical in all four music listings** (canonical
 * note: `MusicLibraryPage.loadArtists`): a failed page keeps the rows, the `total` and
 * the `offset`, so the pager survives and the user stays where they were. Discarding
 * them removed the pager and left a false "No artists" with no way back — a dead end
 * that was new with S110's pager.
 *
 * FIRST-load failure is NOT uniform across the four pages (three shapes, all
 * deliberate — see the canonical note). THIS page has its own shape: with nothing to
 * keep it renders the error INSIDE the listing area and with a different message
 * (`music.artistsNotFound`, not `music.pageLoadFailed`), because this page is a whole
 * route rather than one panel of a drill-down. The empty state still yields to it.
 */
async function loadArtists(nextOffset: number): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
        const page = await getClient().listArtists({ limit: MUSIC_PAGE_SIZE, offset: nextOffset });
        artists.value = page.artists;
        total.value = page.total;
        limit.value = page.limit;
        offset.value = page.offset;
    } catch (e) {
        error.value = artists.value.length > 0
            ? wireErrorLine(e, t('music.pageLoadFailed'), config?.locale)
            : wireErrorLine(e, t('music.artistsNotFound'), config?.locale);
    } finally {
        loading.value = false;
    }
}

onMounted(() => {
    void loadArtists(0);
});

/** "2,197 artists" — the DB count, not the length of this page. */
const totalLabel = computed(() =>
    t('music.artistsTotal', { count: total.value, total: total.value.toLocaleString() }),
);

/**
 * Per-card album count, through the i18n catalog with thousands separators — NOT the
 * hardcoded `count === 1 ? 'album' : 'albums'` this card used to inline. Four music
 * surfaces carried that same untranslatable, unformatted pattern; all four now share
 * these keys.
 */
function artistAlbumLabel(artist: MusicArtist): string {
    const count = artist.albumCount ?? 0;
    return t('music.albumsTotal', { count, total: count.toLocaleString() });
}

async function goToOffset(next: number): Promise<void> {
    if (next === offset.value) return;
    await loadArtists(next);
}

/**
 * CU-115 (review ui__webux): the tiles used to be `<button @click=push(...)>` —
 * navigation with no URL. They are anchors now (MediaCard's custom-RouterLink
 * pattern): middle-click, "copy link address" and drag-to-bookmark work, and
 * `navigate` still SPA-intercepts a plain left click (and only that —
 * ctrl/cmd/shift/middle fall through to the native href). A page component is
 * ONLY ever rendered inside the installed router, so there is no
 * router-less branch to model here (unlike embeddable MediaCard).
 */
function artistLocation(artist: MusicArtist): RouteLocationRaw {
    return { name: 'music-artist', params: { name: artist.name } };
}
</script>

<template>
    <div class="artists-page">
        <!-- Page header -->
        <header class="artists-page__header">
            <h1 class="artists-page__title">{{ t('music.artists') }}</h1>
            <p class="artists-page__description">
                {{ t('music.artistsDescription') }}
            </p>
            <p v-if="total > 0" class="artists-page__count" data-count="artists" role="status">
                {{ totalLabel }}
            </p>
        </header>

        <!-- A failed page keeps its rows and its pager, so this is a banner above the
             listing. It only appears when rows ARE loaded; with none, the error takes
             the listing area instead (see the chain below). -->
        <div v-if="error && artists.length > 0" class="artists-page__error" role="alert">
            <Icon name="alert-circle" class="artists-page__error-icon" />
            <p>{{ error }}</p>
        </div>

        <!-- The pager's `aria-controls` IDREF lives on THIS wrapper, which is always
             rendered, not on the grid inside the v-if chain. Otherwise the IDREF
             dangles during every `loading` transition — i.e. on every page change,
             exactly when an AT user is listening (axe `aria-valid-attr-value`). -->
        <div id="music-artists-list">
            <!-- Loading skeleton -->
            <div v-if="loading" class="artists-page__loading" role="status" aria-busy="true">
                <div v-for="n in 12" :key="n" class="artist-skel">
                    <div class="artist-skel__art" />
                    <div class="artist-skel__name" />
                    <div class="artist-skel__meta" />
                </div>
            </div>

            <!-- Error state. Takes over the listing area ONLY when there is nothing
                 left to show; with rows loaded it is the banner above (see below), so
                 a failed page never renders as "No artists". -->
            <div v-else-if="error && artists.length === 0" class="artists-page__error" role="alert">
                <Icon name="alert-circle" class="artists-page__error-icon" />
                <p>{{ error }}</p>
                <!-- ui__webux CU-110 (mirrors the album page's m21 cure): the
                     message used to be a dead end. Retry re-runs loadArtists()
                     at the failed page's offset (the loader resets error
                     itself), so a transient failure no longer strands the
                     listing. -->
                <Button variant="outline" size="sm" data-testid="artists-retry" @click="loadArtists(offset)">
                    {{ t('common.retry') }}
                </Button>
            </div>

            <!-- Empty state -->
            <div v-else-if="artists.length === 0" class="artists-page__empty" role="status">
                <Icon name="music" class="artists-page__empty-icon" />
                <p>{{ t('music.noArtists') }}</p>
            </div>

            <!-- Artists grid -->
            <div v-else class="artists-page__grid">
                <RouterLink
                    v-for="artist in artists"
                    :key="artist.id"
                    :to="artistLocation(artist)"
                    custom
                    v-slot="{ href, navigate }"
                >
                <!-- M-UI-11 sink census — EXPLICITLY TRUSTED, no safeHref: `href` is
                     vue-router's own resolution of the app-declared music-artist
                     location ({name, params}); no wire-supplied URL reaches here. -->
                <a :href="href" class="artist-card" @click="navigate">
                    <div class="artist-card__art">
                        <svg v-if="!artist.imageUrl" viewBox="0 0 100 100" class="artist-card__placeholder">
                            <rect x="10" y="10" width="80" height="80" rx="40" fill="#3b2d5c"/>
                            <rect x="25" y="25" width="50" height="50" rx="25" fill="#6b4d8a"/>
                            <circle cx="50" cy="42" r="15" fill="#9b6dcc"/>
                            <path d="M30 70 Q50 55 70 70" stroke="#9b6dcc" stroke-width="4" fill="none" stroke-linecap="round"/>
                        </svg>
                        <img
                            v-else
                            :src="imgSrc(artist.imageUrl)"
                            :alt="artist.name"
                            class="artist-card__img"
                            loading="lazy"
                            decoding="async"
                        >
                    </div>
                    <div class="artist-card__info">
                        <h3 class="artist-card__name">{{ artist.name }}</h3>
                        <span class="artist-card__meta" data-count="albums">{{ artistAlbumLabel(artist) }}</span>
                    </div>
                </a>
                </RouterLink>
            </div>
        </div>

        <!-- Pager: OUTSIDE the grid's v-if chain, so a page that legitimately comes
             back empty (an offset past the end) is still navigable — and NOT gated on
             `error` any more, because a failed page must stay navigable too. `total`
             is preserved on failure, and the pager's own `v-if="pages > 1"` already
             hides it when there is genuinely nothing to page (e.g. a first-load
             failure, where `total` is still 0). -->
        <MusicPager
            :offset="offset"
            :limit="limit"
            :total="total"
            :disabled="loading"
            :label="t('music.artists')"
            controls="music-artists-list"
            @go="goToOffset"
        />
    </div>
</template>

<style scoped>
.artists-page {
    padding: var(--space-6, 24px) var(--space-4, 16px) var(--space-16, 64px);
    max-width: 1200px;
    margin: 0 auto;
}

.artists-page__count {
    margin-top: var(--space-2, 8px);
    font-size: var(--text-sm, 0.875rem);
    color: var(--text-muted, #a1a1aa);
    font-variant-numeric: tabular-nums;
}

/* Header */
.artists-page__header {
    margin-bottom: var(--space-8, 32px);
}
.artists-page__title {
    font-family: var(--font-display, inherit);
    font-weight: var(--fw-semibold, 600);
    font-size: var(--text-3xl, 1.875rem);
    letter-spacing: var(--tracking-tight, -0.02em);
    color: var(--text, #e4e4e7);
    margin: 0 0 var(--space-2, 8px);
}
.artists-page__description {
    font-size: var(--text-sm, 0.875rem);
    color: var(--text-muted, #a1a1aa);
    margin: 0;
}

/* Grid */
.artists-page__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: var(--space-5, 20px);
}

/* Artist card */
.artist-card {
    /* CU-115: the tile is an <a> now — inherit the type/color treatment the
       button used to get from defaults (no underline, no link blue). */
    display: flex;
    flex-direction: column;
    gap: var(--space-3, 12px);
    padding: var(--space-4, 16px);
    border-radius: var(--radius-lg, 12px);
    background: var(--surface-2, #27272a);
    border: 1px solid var(--border, #3f3f46);
    cursor: pointer;
    text-align: left;
    text-decoration: none;
    color: inherit;
    transition: transform var(--dur-fast, 0.18s) var(--ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)),
                border-color var(--dur-fast, 0.18s) var(--ease-out, ease),
                background var(--dur-fast, 0.18s) var(--ease-out, ease);
}
.artist-card:hover {
    transform: scale(1.03);
    border-color: var(--accent, #f5a524);
    background: var(--surface-3, #3f3f46);
}
.artist-card:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--accent-ring, rgba(245, 165, 36, 0.4));
}
.artist-card__art {
    aspect-ratio: 1;
    border-radius: var(--radius-md, 8px);
    overflow: hidden;
    background: var(--surface-3, #3f3f46);
}
.artist-card__placeholder {
    width: 100%;
    height: 100%;
}
.artist-card__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.artist-card__info {
    display: flex;
    flex-direction: column;
    gap: var(--space-1, 4px);
}
.artist-card__name {
    font-size: var(--text-sm, 0.875rem);
    font-weight: var(--fw-medium, 500);
    color: var(--text, #e4e4e7);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.artist-card__meta {
    font-size: var(--text-xs, 0.75rem);
    color: var(--text-muted, #a1a1aa);
}

/* Loading skeleton */
.artists-page__loading {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: var(--space-5, 20px);
}
.artist-skel {
    display: flex;
    flex-direction: column;
    gap: var(--space-3, 12px);
    padding: var(--space-4, 16px);
    border-radius: var(--radius-lg, 12px);
    background: var(--surface-2, #27272a);
    border: 1px solid var(--border, #3f3f46);
}
.artist-skel__art {
    aspect-ratio: 1;
    border-radius: var(--radius-md, 8px);
    background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
    background-size: 400% 100%;
    animation: shimmer 1.4s ease infinite;
}
.artist-skel__name {
    height: 0.85em;
    width: 75%;
    border-radius: var(--radius-sm, 6px);
    background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
    background-size: 400% 100%;
    animation: shimmer 1.4s ease infinite;
}
.artist-skel__meta {
    height: 0.7em;
    width: 45%;
    border-radius: var(--radius-sm, 6px);
    background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
    background-size: 400% 100%;
    animation: shimmer 1.4s ease infinite;
}

/* Error state */
.artists-page__error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2, 8px);
    padding: var(--space-16, 64px) var(--space-4, 16px);
    color: var(--danger, #f87171);
    text-align: center;
}
.artists-page__error-icon {
    width: 40px;
    height: 40px;
    opacity: 0.7;
    margin-bottom: var(--space-2, 8px);
}

/* Empty state */
.artists-page__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2, 8px);
    padding: var(--space-16, 64px) var(--space-4, 16px);
    color: var(--text-muted, #a1a1aa);
    text-align: center;
}
.artists-page__empty-icon {
    width: 40px;
    height: 40px;
    opacity: 0.5;
    margin-bottom: var(--space-2, 8px);
}

@keyframes shimmer {
    0% { background-position: 100% 50%; }
    100% { background-position: 0 50%; }
}
@media (prefers-reduced-motion: reduce) {
    .artist-skel__art,
    .artist-skel__name,
    .artist-skel__meta {
        animation: none;
    }
}
</style>
