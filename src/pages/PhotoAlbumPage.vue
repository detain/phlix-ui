<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
-->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * PhotoAlbumPage (`/app/photo/album/{id}`) — single album view.
 *
 * Shows a grid of photo thumbnails within an album. Clicking a photo
 * opens the photo detail view at `/app/photo/photo/{id}`.
 *
 * Data: `GET /api/v1/photo/albums/{id}?library_id=` via photoApi.getAlbum.
 */
import { inject, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import type { PhlixAppConfig } from '../app/types';
import { wireErrorLine } from '../utils/wireErrors';

import { useRoute, useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { photoApi } from '../api/photos';
import type { PhotoAlbum } from '../types/photo';
import { albumTitle } from '../types/photo';
import Icon from '../components/Icon.vue';
import Button from '../components/ui/Button.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
// S-ui-pages-24 (phlix-ui-pages-011): the vFocusable binding below
// auto-resolves `v-focusable` in this template (<script setup> convention);
// stamping is gated app-wide so a plain web host sees no DOM change. See
// PhotoAlbumsPage.vue for the full contract note.
import { focusable as vFocusable } from '../directives/focusable';
import { pluralize } from '../utils/plural';

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const props = defineProps<{
    /** Album id (md5 hash of date) */
    id: string;
}>();

const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();
const route = useRoute();
const router = useRouter();

const libraryId = computed<string | null>(() => {
    const q = route.query.library_id;
    return typeof q === 'string' && q ? q : null;
});

const album = ref<PhotoAlbum | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const imageErrors = ref<Set<string>>(new Set());

/**
 * phlix-ui__pages::S-pages-028 (ui-pages-035): the EmptyState headline was
 * `:title="error"` — the classified-but-still-variable wire line promoted to a
 * heading, which is what made this the one page that skipped the group's
 * const-title pattern. The title is now the stable classified const and
 * `wireErrorLine`'s output rides in the description slot, hidden when it would
 * only echo the title (the LibraryScanPage `LIBRARY_SCAN_LOAD_ERROR` idiom).
 */
const PHOTO_ALBUM_LOAD_ERROR = 'Couldn’t load album';

/** Generation stamp for loadAlbum (S-ui-pages-01 / phlix-ui-pages-005). */
let loadGen = 0;

async function loadAlbum(): Promise<void> {
    if (!props.id || !libraryId.value) return;
    // S-ui-pages-01 / phlix-ui-pages-005 — supersede guard: navigating to a
    // different album (or library) fires the watcher while the previous
    // album's detail may still be in flight; without a generation stamp the
    // slower response repaints the OLD album under the NEW album's URL.
    // Repo idiom (RequestsPage `seq`, MusicLibraryPage `navGen`): stamp at
    // entry, apply only while current. Unmount bumps it so a late arrival
    // writes nothing.
    const gen = ++loadGen;
    loading.value = true;
    error.value = null;
    try {
        const fetched = await photoApi.getAlbum(apiBase.value, props.id, libraryId.value);
        if (gen !== loadGen) return; // superseded — discard the late arrival
        album.value = fetched;
    } catch (e) {
        if (gen !== loadGen) return; // a newer load owns the UI now — don't surface a stale error
        error.value = wireErrorLine(e, PHOTO_ALBUM_LOAD_ERROR, config?.locale);
        album.value = null;
    } finally {
        if (gen === loadGen) loading.value = false;
    }
}

/**
 * Sole action wiring for a photo card (phlix-ui-pages-001): the card is a
 * native `<button type="button">` — mouse click and browser-native
 * Enter/Space activation both land here. The template's explicit
 * `@keydown.enter/.space.prevent` arms re-bind this same function for
 * jsdom (which synthesizes no activation behavior for keydown); the
 * `.prevent` suppresses native activation so a real browser opens exactly
 * once.
 */
function openPhoto(photoId: string): void {
    router.push({
        path: `/app/photo/photo/${photoId}`,
        query: libraryId.value ? { library_id: libraryId.value, album_id: props.id } : { album_id: props.id },
    });
}

function handleImageError(photoId: string): void {
    imageErrors.value.add(photoId);
}

function goBack(): void {
    router.push({
        path: '/app/photo/albums',
        query: libraryId.value ? { library_id: libraryId.value } : {},
    });
}

function startSlideshow(): void {
    router.push({
        path: '/app/photo/slideshow',
        query: libraryId.value ? { library_id: libraryId.value, album: props.id } : { album: props.id },
    });
}

onMounted(() => {
    if (libraryId.value) {
        void loadAlbum();
    }
});

watch([() => props.id, libraryId], () => {
    if (props.id && libraryId.value) {
        void loadAlbum();
    }
});

// Leaving the page mid-load supersedes the in-flight request — its late
// arrival must write nothing (see loadGen note above).
onBeforeUnmount(() => {
    loadGen += 1;
});
</script>

<template>
    <div class="photo-album-page">
        <header class="page-header">
            <div class="header-content">
                <Button v-focusable="{ group: 'actions', order: 0 }" variant="ghost" class="back-button" @click="goBack">
                    <Icon name="arrow-left" />
                    Back to albums
                </Button>
                <div class="title-section">
                    <h1 class="page-title">{{ album ? albumTitle(album) : 'Album' }}</h1>
                    <p v-if="album" class="photo-count">
                        {{ album.photo_count }} {{ pluralize(album.photo_count, 'photo', 'photos') }}
                    </p>
                </div>
                <Button
                    v-if="album && album.photos.length > 0"
                    v-focusable="{ group: 'actions', order: 1 }"
                    variant="subtle"
                    class="slideshow-button"
                    @click="startSlideshow"
                >
                    <Icon name="play" />
                    Slideshow
                </Button>
            </div>
        </header>

        <!-- Loading state -->
        <div v-if="loading" class="loading-state">
            <Spinner size="md" />
            <p>Loading album…</p>
        </div>

        <!-- Error state — ui-pages-035: a const headline, the classified wire
             line as its description; no raw fetch error is ever a title. The
             Retry rides #actions (the sibling PhotoAlbumsPage:209 idiom) so it
             does not shadow the description slot. -->
        <EmptyState
            v-else-if="error"
            icon="alert-circle"
            :title="PHOTO_ALBUM_LOAD_ERROR"
            :description="error && error !== PHOTO_ALBUM_LOAD_ERROR ? error : undefined"
            role="alert"
        >
            <template #actions>
                <Button variant="solid" @click="loadAlbum">Retry</Button>
            </template>
        </EmptyState>

        <!-- No library selected -->
        <EmptyState v-else-if="!libraryId" icon="image" title="No library selected">
            <p>Open this page from your photo libraries.</p>
            <Button variant="subtle" @click="goBack">Go to albums</Button>
        </EmptyState>

        <!-- No album found -->
        <EmptyState v-else-if="!album" icon="image" title="Album not found">
            <p>This album could not be found.</p>
            <Button variant="subtle" @click="goBack">Go to albums</Button>
        </EmptyState>

        <!-- No photos in album -->
        <EmptyState v-else-if="album.photos.length === 0" icon="image" title="No photos">
            <p>This album is empty.</p>
        </EmptyState>

        <!-- Photo grid — S-ui-pages-19 (phlix-ui-pages-001): cards are real
             focusable buttons (BooksPage pattern), not click-only articles. -->
        <div v-else class="photo-grid">
            <button
                v-for="(photo, i) in album.photos"
                :key="photo.id"
                v-focusable="{ group: 'photos', order: i }"
                type="button"
                class="photo-card"
                @click="openPhoto(photo.id)"
                @keydown.enter.prevent="openPhoto(photo.id)"
                @keydown.space.prevent="openPhoto(photo.id)"
            >
                <div class="photo-thumbnail">
                    <img
                        v-if="photo.thumbnail_url && !imageErrors.has(photo.id)"
                        :src="imgSrc(photo.thumbnail_url)"
                        :alt="photo.name"
                        loading="lazy"
                        @error="handleImageError(photo.id)"
                    />
                    <div v-else class="photo-placeholder">
                        <Icon name="image" />
                    </div>
                </div>
                <div class="photo-info">
                    <p class="photo-name" :title="photo.name">{{ photo.name }}</p>
                </div>
            </button>
        </div>
    </div>
</template>

<style scoped>
.photo-album-page {
    padding: var(--space-6);
    max-width: 1600px;
    margin: 0 auto;
}

.page-header {
    margin-bottom: var(--space-6);
}

.header-content {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    flex-wrap: wrap;
}

.back-button {
    flex-shrink: 0;
}

.title-section {
    flex: 1;
    min-width: 200px;
}

.page-title {
    font-size: var(--text-2xl);
    font-weight: var(--fw-bold);
    color: var(--color-text);
    margin: 0;
}

.photo-count {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    margin: var(--space-1) 0 0;
}

.slideshow-button {
    flex-shrink: 0;
}

.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: var(--space-16);
    gap: var(--space-4);
    color: var(--color-text-muted);
}

.photo-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--space-4);
}

/* S-ui-pages-19 (phlix-ui-pages-001): the card is a native <button> now —
   BooksPage pattern: reset the UA box (padding/margin/font/alignment) so
   the layout is identical to the old article, and give the keyboard ring
   the same accent-shadow treatment as .book-card:focus-visible. */
.photo-card {
    display: flex;
    flex-direction: column;
    background: var(--color-surface);
    border-radius: var(--radius-lg);
    overflow: hidden;
    cursor: pointer;
    transition: transform var(--transition-fast), box-shadow var(--transition-fast);
    border: 1px solid var(--color-border);
    padding: 0;
    margin: 0;
    font: inherit;
    color: inherit;
    text-align: left;
}

.photo-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg);
}

.photo-card:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--accent-ring);
}

.photo-thumbnail {
    aspect-ratio: 1;
    overflow: hidden;
    background: var(--color-bg);
}

.photo-thumbnail img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--transition-normal);
}

.photo-card:hover .photo-thumbnail img {
    transform: scale(1.05);
}

.photo-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-text-muted);
}

.photo-placeholder :deep(svg) {
    width: 48px;
    height: 48px;
}

.photo-info {
    padding: var(--space-3);
}

.photo-name {
    font-size: var(--text-sm);
    color: var(--color-text);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
</style>