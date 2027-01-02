<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
-->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * PhotoViewPage (`/app/photo/photo/{id}`) — single photo view.
 *
 * Displays a full-size photo with navigation prev/next, zoom capability,
 * metadata sidebar (filename, date, camera info), and download button.
 *
 * Data: `GET /api/v1/photo/photos/{id}` via photoApi.getPhoto.
 * Also fetches album photos for prev/next navigation.
 * Note: `full_url` is a signed URL that can expire — handle by re-fetching.
 */
import { inject, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import type { PhlixAppConfig } from '../app/types';
import { wireErrorLine } from '../utils/wireErrors';

import { useRoute, useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { photoApi } from '../api/photos';
import type { PhotoDetail, Photo } from '../types/photo';
import { formatExifSummary } from '../types/photo';
import Icon from '../components/Icon.vue';
import Button from '../components/ui/Button.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import { isTypingTarget } from '../components/player/shortcuts';
import { layerFocusDepth } from '../components/ui/useFocusTrap';
import { safeHref } from '../utils/safeHref';

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const props = defineProps<{
    /** Photo id */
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

const albumId = computed<string | null>(() => {
    const q = route.query.album_id;
    return typeof q === 'string' && q ? q : null;
});

// Photo data
const photo = ref<PhotoDetail | null>(null);
const albumPhotos = ref<Photo[]>([]);
const loading = ref(false);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const PHOTO_VIEW_LOAD_ERROR = "Couldn’t load photo";
const error = ref<string | null>(null);
const imageError = ref(false);

// Zoom state
const zoomLevel = ref(1);
const isZoomed = ref(false);

// Current photo index in album for navigation
const currentIndex = computed(() => {
    if (!photo.value) return -1;
    return albumPhotos.value.findIndex((p) => p.id === photo.value!.id);
});

const hasPrev = computed(() => currentIndex.value > 0);
const hasNext = computed(() => currentIndex.value < albumPhotos.value.length - 1);

const prevPhoto = computed(() => hasPrev.value ? albumPhotos.value[currentIndex.value - 1] : null);
const nextPhoto = computed(() => hasNext.value ? albumPhotos.value[currentIndex.value + 1] : null);

// EXIF data formatted for display
const exifLines = computed<string[]>(() => {
    if (!photo.value?.exif) return [];
    return formatExifSummary(photo.value.exif);
});

// Monotonic token for stale-response suppression (M2): an arrow-key flurry
// fires overlapping loads, and responses may settle out of order — a late
// reply for a photo the viewer already left must never paint over the newest
// one, nor may its `finally` clear the newer call's loading flag.
let loadSeq = 0;

async function loadPhoto(): Promise<void> {
    if (!props.id) return;
    const seq = ++loadSeq;
    loading.value = true;
    error.value = null;
    imageError.value = false;
    try {
        const detail = await photoApi.getPhoto(apiBase.value, props.id);
        if (seq !== loadSeq) return; // superseded mid-flight by a newer navigation
        photo.value = detail;
        // Load album photos for navigation if we have an album id
        if (albumId.value && libraryId.value) {
            const album = await photoApi.getAlbum(apiBase.value, albumId.value, libraryId.value);
            if (seq !== loadSeq) return;
            albumPhotos.value = album.photos;
        } else {
            albumPhotos.value = [];
        }
    } catch (e) {
        if (seq !== loadSeq) return;
        error.value = wireErrorLine(e, PHOTO_VIEW_LOAD_ERROR, config?.locale);
        photo.value = null;
    } finally {
        if (seq === loadSeq) loading.value = false;
    }
}

function navigatePrev(): void {
    if (prevPhoto.value) {
        router.replace({
            path: `/app/photo/photo/${prevPhoto.value.id}`,
            query: { ...route.query },
        });
    }
}

function navigateNext(): void {
    if (nextPhoto.value) {
        router.replace({
            path: `/app/photo/photo/${nextPhoto.value.id}`,
            query: { ...route.query },
        });
    }
}

function toggleZoom(): void {
    if (isZoomed.value) {
        zoomLevel.value = 1;
        isZoomed.value = false;
    } else {
        zoomLevel.value = 2;
        isZoomed.value = true;
    }
}

function resetZoom(): void {
    zoomLevel.value = 1;
    isZoomed.value = false;
}

/**
 * R13-08 [ui-pages-053]: state-aware back. The old unconditional push added a
 * NEW entry per visit, so the photo view and its album ping-ponged in the stack.
 * Honor the previous entry vue-router records in web history `state.back` when
 * one exists; on a cold deep link (typed/pasted URL) there is none, so REPLACE
 * into the album (or the albums home) and leave the deep-linked view out of the
 * back stack. Same idiom as MediaDetailPage's backOrHome.
 */
function goBack(): void {
    if (router.options.history.state?.back) {
        router.back();
        return;
    }
    if (albumId.value) {
        void router.replace({
            path: `/app/photo/album/${albumId.value}`,
            query: libraryId.value ? { library_id: libraryId.value } : {},
        });
    } else {
        void router.replace({
            path: '/app/photo/albums',
            query: libraryId.value ? { library_id: libraryId.value } : {},
        });
    }
}

function handleImageLoadError(): void {
    imageError.value = true;
}

// Keyboard navigation — house guard (see PhotoSlideshowPage / player shortcuts):
// modifier chords, typing targets, open focus layers (Command Palette…) and
// keys the spatial engine already consumed upstream (it preventDefaults a
// successful D-pad move on its document listener, strictly ahead of this
// window one) keep their owners' semantics; unguarded, 'z' zoomed the photo
// while the user typed into the palette, Space/Esc leaked through the overlay,
// and one D-pad press both moved focus and paged the photo.
function handleKeydown(e: KeyboardEvent): void {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (layerFocusDepth() > 0) return;
    // phlix-ui-pages-030: a consumed event belongs to whoever consumed it —
    // acting here too would make one D-pad press page/zoom as well.
    if (e.defaultPrevented) return;
    if (e.key === 'ArrowLeft' && hasPrev.value) {
        navigatePrev();
    } else if (e.key === 'ArrowRight' && hasNext.value) {
        navigateNext();
    } else if (e.key === 'Escape' && isZoomed.value) {
        resetZoom();
    } else if (e.key === 'z' || e.key === 'Z') {
        toggleZoom();
    }
}

onMounted(() => {
    void loadPhoto();
    window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
});

watch(() => props.id, () => {
    void loadPhoto();
});
</script>

<template>
    <div class="photo-view-page">
        <header class="page-header">
            <div class="header-content">
                <Button variant="ghost" class="back-button" @click="goBack">
                    <Icon name="arrow-left" />
                    Back
                </Button>
                <h1 v-if="photo" class="photo-name">{{ photo.name }}</h1>
                <div class="header-actions">
                    <Button
                        v-if="photo"
                        variant="subtle"
                        title="Toggle zoom (Z)"
                        @click="toggleZoom"
                    >
                        <Icon :name="isZoomed ? 'fullscreen-exit' : 'expand'" />
                    </Button>
                    <a
                        v-if="photo?.full_url"
                        :href="safeHref(imgSrc(photo.full_url))"
                        download
                        class="download-link"
                        target="_blank"
                        rel="noopener"
                    >
                        <Button variant="subtle" title="Download">
                            <Icon name="arrow-down" />
                        </Button>
                    </a>
                </div>
            </div>
        </header>

        <!-- Loading state -->
        <div v-if="loading" class="loading-state">
            <Spinner size="md" />
            <p>Loading photo…</p>
        </div>

        <!-- Error state -->
        <EmptyState v-else-if="error" icon="alert-circle" :title="PHOTO_VIEW_LOAD_ERROR" :description="error && error !== PHOTO_VIEW_LOAD_ERROR ? error : undefined" role="alert">
            <template #actions>
                <Button variant="solid" @click="loadPhoto">Retry</Button>
            </template>
        </EmptyState>

        <!-- Photo view -->
        <div v-else-if="photo" class="photo-view">
            <!-- Main image area -->
            <div class="image-container" :class="{ zoomed: isZoomed }">
                <div class="image-wrapper" :style="{ transform: `scale(${zoomLevel})` }">
                    <!-- phlix-ui-pages-059: the click-to-zoom belt stays; the
                         title/aria pointer routes non-mouse (and screen-reader)
                         users to the focusable equivalents — the header zoom
                         Button and the Z key. Literal copy matches this page's
                         documented pre-sweep idiom (PhotoViewPage is outside
                         the catalogRouting SCOPED_FILES roster — zero new
                         i18n keys). -->
                    <img
                        v-if="photo.full_url && !imageError"
                        :src="imgSrc(photo.full_url)"
                        :alt="photo.name"
                        title="Zoom: click here, use the header zoom button, or press Z"
                        aria-describedby="photo-view-key-hints"
                        decoding="async"
                        @error="handleImageLoadError"
                        @click="toggleZoom"
                    />
                    <div v-else class="image-placeholder">
                        <Icon name="image" />
                        <p>Couldn’t load image</p>
                    </div>
                </div>

                <!-- Navigation arrows -->
                <Button
                    v-if="hasPrev"
                    variant="ghost"
                    class="nav-button nav-prev"
                    @click="navigatePrev"
                >
                    <Icon name="chevron-left" />
                </Button>
                <Button
                    v-if="hasNext"
                    variant="ghost"
                    class="nav-button nav-next"
                    @click="navigateNext"
                >
                    <Icon name="chevron-right" />
                </Button>
            </div>

            <!-- Metadata sidebar -->
            <aside class="metadata-sidebar">
                <div class="sidebar-section">
                    <h3 class="section-title">File info</h3>
                    <dl class="metadata-list">
                        <div class="metadata-item">
                            <dt>Filename</dt>
                            <dd>{{ photo.name }}</dd>
                        </div>
                        <div class="metadata-item">
                            <dt>Resolution</dt>
                            <dd v-if="photo.exif.width && photo.exif.height">
                                {{ photo.exif.width }} × {{ photo.exif.height }}
                            </dd>
                            <dd v-else>Unknown</dd>
                        </div>
                    </dl>
                </div>

                <div v-if="exifLines.length > 0" class="sidebar-section">
                    <h3 class="section-title">Camera info</h3>
                    <ul class="exif-list">
                        <li v-for="(line, idx) in exifLines" :key="idx">{{ line }}</li>
                    </ul>
                </div>

                <div class="sidebar-section">
                    <h3 class="section-title">Navigation</h3>
                    <div class="nav-info">
                        <p v-if="albumPhotos.length > 0">
                            Photo {{ currentIndex + 1 }} of {{ albumPhotos.length }}
                        </p>
                        <div id="photo-view-key-hints" class="nav-hints">
                            <kbd>←</kbd> Previous
                            <kbd>→</kbd> Next
                            <kbd>Z</kbd> Zoom
                            <kbd>Esc</kbd> Reset
                        </div>
                    </div>
                </div>
            </aside>
        </div>

        <!-- Photo not found -->
        <EmptyState v-else icon="image" title="Photo not found">
            <p>This photo could not be found.</p>
            <Button variant="subtle" @click="goBack">Go back</Button>
        </EmptyState>
    </div>
</template>

<style scoped>
.photo-view-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
}

.page-header {
    flex-shrink: 0;
    padding: var(--space-4) var(--space-6);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
}

.header-content {
    display: flex;
    align-items: center;
    gap: var(--space-4);
}

.back-button {
    flex-shrink: 0;
}

.photo-name {
    flex: 1;
    font-size: var(--text-lg);
    font-weight: var(--fw-semibold);
    color: var(--color-text);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.header-actions {
    display: flex;
    gap: var(--space-2);
    flex-shrink: 0;
}

.download-link {
    text-decoration: none;
}

.loading-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-4);
    color: var(--color-text-muted);
}

.photo-view {
    flex: 1;
    display: flex;
    min-height: 0;
    overflow: hidden;
}

.image-container {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    background: var(--color-bg);
}

.image-wrapper {
    max-width: 100%;
    max-height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform var(--transition-normal);
    cursor: zoom-in;
}

.image-wrapper.zoomed {
    cursor: zoom-out;
}

.image-wrapper img {
    max-width: 100%;
    max-height: calc(100vh - 200px);
    object-fit: contain;
}

.image-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-4);
    color: var(--color-text-muted);
    padding: var(--space-8);
}

.image-placeholder :deep(svg) {
    width: 64px;
    height: 64px;
}

.nav-button {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    box-shadow: var(--shadow-md);
}

.nav-prev {
    left: var(--space-4);
}

.nav-next {
    right: var(--space-4);
}

.metadata-sidebar {
    width: 280px;
    flex-shrink: 0;
    padding: var(--space-6);
    overflow-y: auto;
    border-left: 1px solid var(--color-border);
    background: var(--color-surface);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
}

.sidebar-section {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
}

.section-title {
    font-size: var(--text-sm);
    font-weight: var(--fw-semibold);
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 0;
}

.metadata-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin: 0;
}

.metadata-item {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
}

.metadata-item dt {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
}

.metadata-item dd {
    font-size: var(--text-sm);
    color: var(--color-text);
    margin: 0;
    word-break: break-all;
}

.exif-list {
    margin: 0;
    padding-left: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
}

.exif-list li {
    font-size: var(--text-sm);
    color: var(--color-text);
}

.nav-info {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
}

.nav-info p {
    font-size: var(--text-sm);
    color: var(--color-text);
    margin: 0;
}

.nav-hints {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    font-size: var(--text-xs);
    color: var(--color-text-muted);
}

.nav-hints kbd {
    display: inline-block;
    padding: 2px 6px;
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-family: monospace;
    font-size: var(--text-xs);
}
</style>