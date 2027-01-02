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
import type { PhotoAlbum, Photo } from '../types/photo';
import { albumTitle } from '../types/photo';
import Icon from '../components/Icon.vue';
import Button from '../components/ui/Button.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import { computePhotoBand, PHOTO_GRID_GEOMETRY } from '../components/virtual-grid';
// S-ui-pages-24 (phlix-ui-pages-011): the vFocusable binding below
// auto-resolves `v-focusable` in this template (<script setup> convention);
// stamping is gated app-wide so a plain web host sees no DOM change. See
// PhotoAlbumsPage.vue for the full contract note.
// phlix-ui__pages::S-pages-009 (ui-pages-025): the per-card binding object is
// hoisted out of the render through createFocusBindingCache below.
import { focusable as vFocusable, createFocusBindingCache } from '../directives/focusable';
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
 * phlix-ui__pages::S-pages-009 (ui-pages-010 / ui-pages-025) — windowed album
 * grid. The old template was a plain `v-for="(photo, i) in album.photos"`: the
 * server ships up to 10,000 photos in ONE payload, so every one of them mounted
 * a `<button>` + `<img>` + three @keydown arms + a fresh per-card
 * `v-focusable` object literal, and `loading=lazy` defers only the fetch — the
 * DOM/watcher/directive cost is exactly what the repo's MediaGrid windowing
 * rule exists to avoid, and Tizen-class clients paid it in full.
 *
 * The band is the shared `computePhotoBand` (a `computeWindow` composition over
 * the page's own CSS geometry, with the page's `max-width` as the fallback the
 * virtualization runs on when measurement is absent — see virtual-grid.ts for
 * why the MediaGrid "wait for a measurement" degrade is the wrong law for a
 * single-payload 10k album). Cards outside the band are UNMOUNTED, so the
 * spatial-nav registry (ui-pages-025: a per-keypress O(n) rect scan) is bounded
 * by the band, not by the album.
 */
/** The UNTRANSFORMED outer box (r1 major, S-pages-009): the measured/observed
 *  element. `.photo-grid` below rides it at translateY(padTop), and a browser's
 *  getBoundingClientRect() includes the element's OWN transform — caching the
 *  scroll origin off the inner grid folds padTop into sizerTop on every
 *  re-measure, so the band stops following the scroll deep in a large album.
 *  MediaGrid measures and observes its sizer for exactly this reason. */
const sizerEl = ref<HTMLElement | null>(null);
const scrollTop = ref(0);
const viewportHeight = ref(0);
const containerWidth = ref(0);
/** Cached offset of the SIZER's top edge from the document top (px). Updated by
 *  measure() only (mount + resize + ResizeObserver), never per scroll tick —
 *  the MediaGrid idiom that keeps a forced layout read off the scroll path. */
let sizerTop = 0;

/** One stable binding object per (group, order) — see createFocusBindingCache. */
const focusBinding = createFocusBindingCache();

function measure(): void {
    const el = sizerEl.value;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 0;
    if (vh > 0) viewportHeight.value = vh;
    if (el && typeof el.getBoundingClientRect === 'function') {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0) containerWidth.value = rect.width;
        sizerTop = typeof window !== 'undefined' ? window.scrollY + rect.top : 0;
    }
}

/** Scroll handler: reads window.scrollY against the cached sizerTop — no
 *  getBoundingClientRect on the scroll path. */
function onScroll(): void {
    const next = typeof window !== 'undefined' ? Math.max(0, window.scrollY - sizerTop) : 0;
    if (next !== scrollTop.value) scrollTop.value = next;
}

// rAF-coalesced re-measure so resize/layout changes cost at most one pass per
// frame (the fallback width keeps the band bounded even before this delivers).
let frame: number | ReturnType<typeof setTimeout> = 0;
function scheduleMeasure(): void {
    if (frame) return;
    const raf: (cb: FrameRequestCallback) => number | ReturnType<typeof setTimeout> =
        typeof requestAnimationFrame === 'function'
            ? requestAnimationFrame
            : (cb) => setTimeout(() => cb(0), 16);
    frame = raf(() => {
        frame = 0;
        measure();
    });
}

const band = computed(() =>
    computePhotoBand({
        ...PHOTO_GRID_GEOMETRY,
        scrollTop: scrollTop.value,
        viewportHeight: viewportHeight.value,
        containerWidth: containerWidth.value,
        itemCount: album.value?.photos.length ?? 0,
    }),
);

/** The photo window with absolute indices — aria, the focus order and
 *  openPhoto all keep speaking global photo numbers (the slideshow strip
 *  precedent, PhotoSlideshowPage:147-159). */
const visiblePhotos = computed<{ photo: Photo; index: number }[]>(() => {
    const photos = album.value?.photos ?? [];
    const entries: { photo: Photo; index: number }[] = [];
    for (let i = band.value.startIndex; i < band.value.endIndex; i++) {
        const photo = photos[i];
        if (photo) entries.push({ photo, index: i });
    }
    return entries;
});

/** True while the band is a strict subset of the album — the only state in
 *  which the sizer needs to reserve the unmounted rows' height. */
const windowed = computed(
    () => band.value.startIndex > 0 || band.value.endIndex < (album.value?.photos.length ?? 0),
);

const sizerStyle = computed(() =>
    windowed.value ? { height: `${band.value.totalHeight}px`, position: 'relative' as const } : {},
);
const innerGridStyle = computed(() =>
    windowed.value
        ? {
              position: 'absolute' as const,
              top: '0',
              left: '0',
              right: '0',
              transform: `translateY(${band.value.padTop}px)`,
          }
        : {},
);

let ro: ResizeObserver | null = null;
function attachResizeObserver(): void {
    // The sizer, not the inner grid (r1 major): the inner box's height is the
    // BAND's height, so observing it lets the windowed rows themselves (the
    // tail clamp 10 rows → 9 → …) re-fire the re-measure that corrupts the
    // origin. The sizer is reserved at totalHeight and only layout moves it.
    if (ro || typeof ResizeObserver === 'undefined' || !sizerEl.value) return;
    ro = new ResizeObserver(() => scheduleMeasure());
    ro.observe(sizerEl.value);
}

onMounted(() => {
    if (libraryId.value) {
        void loadAlbum();
    }
    if (typeof window !== 'undefined') {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', scheduleMeasure);
    }
    measure();
    attachResizeObserver();
});

// The grid mounts after the album arrives (v-else branch), so the observer and
// the geometry are attached on the tick the element exists — and RE-attached,
// not left on a detached node, when the branch remounts (a reload back through
// the loading state).
watch(
    sizerEl,
    (el) => {
        if (el) {
            ro?.disconnect();
            ro = null;
            measure();
            attachResizeObserver();
        }
    },
    { flush: 'post' },
);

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

watch([() => props.id, libraryId], () => {
    if (props.id && libraryId.value) {
        void loadAlbum();
    }
});

// Leaving the page mid-load supersedes the in-flight request — its late
// arrival must write nothing (see loadGen note above). The scroll/resize
// listeners and the ResizeObserver are the window's own: torn down here so a
// remount re-measures from scratch (S-pages-009).
onBeforeUnmount(() => {
    loadGen += 1;
    if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', scheduleMeasure);
    }
    if (frame) {
        if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame as number);
        else clearTimeout(frame as ReturnType<typeof setTimeout>);
        frame = 0;
    }
    ro?.disconnect();
    ro = null;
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
             focusable buttons (BooksPage pattern), not click-only articles.
             phlix-ui__pages::S-pages-009 (ui-pages-010/025): only the
             computePhotoBand window + overscan mounts; the sizer reserves the
             FULL album height (totalHeight) and the band rides it at
             translateY(padTop), so the scrollbar and the unmounted rows stay
             honest. The per-card v-focusable object comes from the cached
             factory — no fresh literal per card per render. -->
        <div v-else ref="sizerEl" class="photo-grid-sizer" :style="sizerStyle">
            <div class="photo-grid" :style="innerGridStyle">
                <button
                    v-for="entry in visiblePhotos"
                    :key="entry.photo.id"
                    v-focusable="focusBinding('photos', entry.index)"
                    type="button"
                    class="photo-card"
                    @click="openPhoto(entry.photo.id)"
                    @keydown.enter.prevent="openPhoto(entry.photo.id)"
                    @keydown.space.prevent="openPhoto(entry.photo.id)"
                >
                    <div class="photo-thumbnail">
                        <img
                            v-if="entry.photo.thumbnail_url && !imageErrors.has(entry.photo.id)"
                            :src="imgSrc(entry.photo.thumbnail_url)"
                            :alt="entry.photo.name"
                            loading="lazy"
                            @error="handleImageError(entry.photo.id)"
                        />
                        <div v-else class="photo-placeholder">
                            <Icon name="image" />
                        </div>
                    </div>
                    <div class="photo-info">
                        <p class="photo-name" :title="entry.photo.name">{{ entry.photo.name }}</p>
                    </div>
                </button>
            </div>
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