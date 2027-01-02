<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
-->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * PhotoAlbumsPage (`/app/photo/albums`) — photo albums listing.
 *
 * Lists all photo albums for a library, grouped by date (month/year).
 * Each album card shows the cover photo, album name (date), photo count,
 * and date range. Clicking navigates to `/app/photo/album/{id}`.
 *
 * Data: `GET /api/v1/photo/albums?library_id=` via photoApi.getAlbums.
 * Requires a `library_id` query param to identify which library to browse.
 * If no library is selected, prompts user to select one from their libraries.
 */
import { inject, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import type { CSSProperties } from 'vue';
import type { PhlixAppConfig } from '../app/types';
import { wireErrorLine } from '../utils/wireErrors';

import { useRoute, useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { useMessages } from '../composables/useMessages';
import { useLibrariesStore } from '../stores/useLibrariesStore';
import { photoApi } from '../api/photos';
import type { PhotoAlbum } from '../types/photo';
import { albumTitle } from '../types/photo';
import Icon from '../components/Icon.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import Button from '../components/ui/Button.vue';
// S-ui-pages-24 (phlix-ui-pages-011): the vFocusable binding below
// auto-resolves `v-focusable` in this template (<script setup> convention).
// Stamping is gated app-wide (createPhlixApp + the host's `spatialNav`
// config), so on a plain web host the directive renders NOTHING extra — the
// page DOM is byte-identical to before.
import { focusable as vFocusable, createFocusBindingCache } from '../directives/focusable';
import {
    computePhotoBand,
    computeGroupedBand,
    ALBUM_GRID_GEOMETRY,
    ALBUM_GROUP_HEADER_HEIGHT,
    ALBUM_GROUP_SEPARATOR,
} from '../components/virtual-grid';
import { pluralCount } from '../utils/plural';

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const { t } = useMessages();
/** S-ui-pages-40 (phlix-ui-pages-009): the month group headers format in the app's
 *  configured locale. Underscore forms (`pt_BR`) normalize to BCP-47 — a raw
 *  `pt_BR` tag is not valid Intl input (RangeError; same normalization as
 *  player/captions.ts). No config → undefined → host Intl default, matching the
 *  DeviceSessionsPage/SeriesSeasons/WatchHistoryPage date rendering. */
const monthLocale = config?.locale?.replace(/_/g, '-');
const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();
const libraries = useLibrariesStore();
const route = useRoute();
const router = useRouter();

// Find the photo library from the query param or first photo library
const libraryId = computed<string | null>(() => {
    const q = route.query.library_id;
    if (typeof q === 'string' && q) return q;
    // Find first photo library
    const photoLib = libraries.items.find((l) => l.type === 'photo');
    return photoLib?.id ?? null;
});

const library = computed(() => libraryId.value ? libraries.byId(libraryId.value) : null);

// Album data
const albums = ref<PhotoAlbum[]>([]);
const loading = ref(false);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const PHOTO_ALBUMS_LOAD_ERROR = "Couldn’t load albums";
const error = ref<string | null>(null);
/** Generation stamp for loadAlbums — see the phlix-ui-pages-005 note there. */
let loadGen = 0;

// Group albums by month/year for section headers
interface AlbumGroup {
    label: string;
    albums: PhotoAlbum[];
}

const groupedAlbums = computed<AlbumGroup[]>(() => {
    const groups: Map<string, PhotoAlbum[]> = new Map();

    for (const album of albums.value) {
        // Parse YYYY-MM-DD to get year/month for grouping
        const parts = album.date.split('-');
        if (parts.length >= 2) {
            const year = parts[0];
            const month = parts[1];
            const label = new Date(parseInt(year), parseInt(month) - 1, 1)
                .toLocaleDateString(monthLocale, { year: 'numeric', month: 'long' });
            if (!groups.has(label)) {
                groups.set(label, []);
            }
            groups.get(label)!.push(album);
        } else {
            // Unknown date goes in its own group. S-ui-pages-40
            // (phlix-ui-pages-009): the label is catalog text, not a hardcode.
            const label = t('photos.undated');
            if (!groups.has(label)) {
                groups.set(label, []);
            }
            groups.get(label)!.push(album);
        }
    }

    return Array.from(groups.entries()).map(([label, albs]) => ({ label, albums: albs }));
});

async function loadAlbums(): Promise<void> {
    if (!libraryId.value) return;
    // S-ui-pages-01 / phlix-ui-pages-005 — supersede guard: switching photo
    // libraries fires the watcher while the previous library's list may still
    // be in flight; without a generation stamp the slower response repaints the
    // OLD library's albums under the NEW library's URL. Repo idiom
    // (RequestsPage `seq`, MusicLibraryPage `navGen`): stamp at entry, apply
    // only while current — success, failure and the loading flag alike.
    // Unmount bumps the generation so a late arrival writes nothing.
    const gen = ++loadGen;
    loading.value = true;
    error.value = null;
    try {
        const fetched = await photoApi.getAlbums(apiBase.value, libraryId.value);
        if (gen !== loadGen) return; // superseded — discard the late arrival
        albums.value = fetched;
    } catch (e) {
        if (gen !== loadGen) return; // a newer load owns the UI now — don't surface a stale error
        error.value = wireErrorLine(e, PHOTO_ALBUMS_LOAD_ERROR, config?.locale);
        albums.value = [];
    } finally {
        if (gen === loadGen) loading.value = false;
    }
}

/**
 * Sole action wiring for an album card (phlix-ui-pages-001): the card is a
 * native `<button type="button">` — mouse click and browser-native
 * Enter/Space activation both land here. The template's explicit
 * `@keydown.enter/.space.prevent` arms re-bind this same function for
 * jsdom (which synthesizes no activation behavior for keydown); the
 * `.prevent` suppresses native activation so a real browser opens exactly
 * once.
 */
function openAlbum(album: PhotoAlbum): void {
    router.push({
        path: `/app/photo/album/${album.id}`,
        query: libraryId.value ? { library_id: libraryId.value } : {},
    });
}

function formatPhotoCount(count: number): string {
    return pluralCount(count, 'photo', 'photos');
}

// Load libraries first, then albums
onMounted(async () => {
    await libraries.load(apiBase.value);
    if (libraryId.value) {
        void loadAlbums();
    }
});

// Reload when library changes
watch(libraryId, () => {
    if (libraryId.value) {
        void loadAlbums();
    }
});

// Leaving the page mid-load supersedes the in-flight request — its late
// arrival must write nothing (see loadGen note above).
onBeforeUnmount(() => {
    loadGen += 1;
});

// If no library selected, show library picker
const showLibraryPicker = computed(() => !libraryId.value && libraries.items.length > 0);
const photoLibraries = computed(() => libraries.items.filter((l) => l.type === 'photo'));

function selectLibrary(id: string): void {
    router.replace({ query: { library_id: id } });
}

/**
 * phlix-ui__pages::S-pages-009 (ui-pages-025; the ui-pages-010 band law applied
 * across the WHOLE listing) — the albums grid is windowed.
 * `getPhotosGroupedByDate` ships one album per date, so a long-lived library
 * is a linearly growing set of `v-focusable` album cards, and the spatial-nav
 * engine's per-keypress `liveCandidates()` scan (useSpatialNav) is
 * O(registry). The band is `computeGroupedBand` over ALBUM_GRID_GEOMETRY — a
 * GLOBAL band, because a per-group window mounts every group's head anyway:
 * the first draft of this cure windowed each month separately and the page's
 * own registry pin caught it (834 twelve-album months still painted 10,000
 * cards). Groups outside the band are height, not DOM: each intersecting
 * section rides the shared `computeWindow` arithmetic for its own card rows.
 *
 * The picker buttons and the album cards take their `v-focusable` object from
 * ONE cached factory (ui-pages-025's "fresh literal per card per render" arm):
 * the album-card order keeps the PRE-EXISTING per-group index semantics.
 */
const focusBinding = createFocusBindingCache();

const contentEl = ref<HTMLElement | null>(null);
const scrollTop = ref(0);
const viewportHeight = ref(0);
const containerWidth = ref(0);
/** Cached offset of the content box's top edge from the document top (px).
 *  r1 minor (S-pages-009): `computeGroupedBand`'s modeled tops run from the TOP
 *  OF THE CONTENT BOX, so feeding the raw document scrollY made the band lead
 *  the viewport by the page header + padding. The offset is cached in measure()
 *  (the PhotoAlbumPage/MediaGrid idiom — no rect read on the scroll path), and
 *  only when the box is actually laid out: jsdom reports width 0, the cache
 *  stays 0 and the band degrades to the old document-relative arithmetic, which
 *  is what keeps the mount-ceiling pins provable here. */
let contentTop = 0;

function measure(): void {
    const el = contentEl.value;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 0;
    if (vh > 0) viewportHeight.value = vh;
    if (el && typeof el.getBoundingClientRect === 'function') {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0) {
            containerWidth.value = rect.width;
            // rect.top is VIEWPORT-relative: scrollY + rect.top is the document
            // offset. The measured element is the UNTRANSFORMED content box, so
            // this cannot absorb a band transform (the PhotoAlbumPage r1 major).
            contentTop = typeof window !== 'undefined' ? window.scrollY + rect.top : 0;
        }
    }
    if (typeof window !== 'undefined') {
        scrollTop.value = Math.max(0, window.scrollY - contentTop);
    }
}

function onScroll(): void {
    const next = typeof window !== 'undefined' ? Math.max(0, window.scrollY - contentTop) : 0;
    if (next !== scrollTop.value) scrollTop.value = next;
}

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

interface AlbumView {
    label: string;
    entries: { album: PhotoAlbum; index: number }[];
    sectionStyle: CSSProperties;
    sizerStyle: CSSProperties;
    innerStyle: CSSProperties;
}

/**
 * One geometry pass resolves the columns + pitch at the current width, then
 * `computeGroupedBand` picks the sections and each section's card band.
 * `windowed` is the switch: while the band covers everything the page stays in
 * PLAIN FLOW with zero style overrides (a small library renders exactly as it
 * always did — and `computeGroupedBand` is never trusted to "degrade to all
 * items" the way a raw `computeWindow` would on a zero pitch: an empty band is
 * what a bound must fall back to here, never the whole library); only once
 * something is skipped do the sections go absolute at their modeled tops and
 * the sizers reserve the unmounted rows.
 */
const albumsBand = computed(() => {
    const groups = groupedAlbums.value;
    const geom = computePhotoBand({
        ...ALBUM_GRID_GEOMETRY,
        scrollTop: 0,
        viewportHeight: 0,
        containerWidth: containerWidth.value,
        itemCount: 0,
    });
    const band = computeGroupedBand({
        scrollTop: scrollTop.value,
        viewportHeight: viewportHeight.value,
        groupSizes: groups.map((g) => g.albums.length),
        columns: geom.columns,
        rowHeight: geom.rowHeight,
        headerHeight: ALBUM_GROUP_HEADER_HEIGHT,
        separator: ALBUM_GROUP_SEPARATOR,
        overscan: ALBUM_GRID_GEOMETRY.overscan,
    });
    const windowed =
        band.groups.length < groups.length ||
        band.groups.some((b) => {
            const g = groups[b.groupIndex];
            return b.startIndex > 0 || b.endIndex < g.albums.length;
        });
    const views: AlbumView[] = band.groups.map((b) => {
        const group = groups[b.groupIndex];
        const entries: { album: PhotoAlbum; index: number }[] = [];
        for (let i = b.startIndex; i < b.endIndex; i++) {
            const album = group.albums[i];
            if (album) entries.push({ album, index: i });
        }
        return {
            label: group.label,
            entries,
            sectionStyle: windowed
                ? { position: 'absolute', top: `${b.top}px`, left: '0', right: '0' }
                : {},
            sizerStyle: windowed ? { height: `${b.gridHeight}px`, position: 'relative' } : {},
            innerStyle: windowed
                ? {
                      position: 'absolute',
                      top: '0',
                      left: '0',
                      right: '0',
                      transform: `translateY(${b.padTop}px)`,
                  }
                : {},
        };
    });
    return { views, windowed, totalHeight: band.totalHeight };
});

const groupViews = computed(() => albumsBand.value.views);
const contentStyle = computed<CSSProperties>(() =>
    albumsBand.value.windowed
        ? { height: `${albumsBand.value.totalHeight}px`, position: 'relative' }
        : {},
);

let ro: ResizeObserver | null = null;
function attachResizeObserver(): void {
    if (ro || typeof ResizeObserver === 'undefined' || !contentEl.value) return;
    ro = new ResizeObserver(() => scheduleMeasure());
    ro.observe(contentEl.value);
}

onMounted(() => {
    if (typeof window !== 'undefined') {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', scheduleMeasure);
    }
    scheduleMeasure();
    attachResizeObserver();
});

// Re-measure when the groups themselves change (a library switch rebuilds the
// sections and the content box can change size with them). POST-flush: the
// fresh DOM is the one worth measuring.
watch(groupedAlbums, () => scheduleMeasure(), { flush: 'post' });

// The content branch mounts after onMounted (the albums land async), so the
// observer and the first real measurement attach on the tick the element
// exists — and re-attach, never left on a detached node, when it remounts.
watch(
    contentEl,
    (el) => {
        if (el) {
            ro?.disconnect();
            ro = null;
            attachResizeObserver();
            scheduleMeasure();
        }
    },
    { flush: 'post' },
);

onBeforeUnmount(() => {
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
    <div class="photo-albums-page">
        <header class="page-header">
            <div class="header-content">
                <h1 class="page-title">
                    <Icon name="image" class="title-icon" />
                    Photo albums
                </h1>
                <p v-if="library" class="library-name">{{ library.name }}</p>
            </div>
        </header>

        <!-- Loading state -->
        <div v-if="loading" class="loading-state">
            <Spinner size="md" />
            <p>Loading albums…</p>
        </div>

        <!-- Error state -->
        <EmptyState v-else-if="error" icon="alert-circle" :title="PHOTO_ALBUMS_LOAD_ERROR" :description="error && error !== PHOTO_ALBUMS_LOAD_ERROR ? error : undefined" role="alert">
            <template #actions>
                <Button variant="solid" @click="loadAlbums">Retry</Button>
            </template>
        </EmptyState>

        <!-- No library selected -->
        <EmptyState v-else-if="showLibraryPicker" icon="image" title="Select a photo library">
            <p>Choose a photo library to browse:</p>
            <div class="library-picker">
                <Button
                    v-for="(lib, i) in photoLibraries"
                    :key="lib.id"
                    v-focusable="focusBinding('picker', i)"
                    variant="subtle"
                    @click="selectLibrary(lib.id)"
                >
                    {{ lib.name }}
                </Button>
            </div>
        </EmptyState>

        <!-- No photo libraries -->
        <EmptyState v-else-if="!loading && photoLibraries.length === 0" icon="image" title="No photo libraries">
            <p>You don’t have any photo libraries configured.</p>
        </EmptyState>

        <!-- No albums -->
        <EmptyState v-else-if="!loading && albums.length === 0" icon="image" title="No albums yet">
            <p>This library has no photos.</p>
        </EmptyState>

        <!-- Albums grid — phlix-ui__pages::S-pages-009 (ui-pages-025): ONE
             global computeGroupedBand over every month group; groups outside
             the band are height, not DOM, and each rendered section rides the
             shared computeWindow arithmetic for its own card rows. While the
             band covers everything the page stays in plain flow (no styles at
             all). Cards take their v-focusable object from the cached factory
             (no fresh literal per card per render). -->
        <div v-else ref="contentEl" class="albums-content" :style="contentStyle">
            <section
                v-for="group in groupViews"
                :key="group.label"
                :style="group.sectionStyle"
                class="album-group"
            >
                <h2 class="group-label">{{ group.label }}</h2>
                <div class="albums-grid-sizer" :style="group.sizerStyle">
                    <div class="albums-grid" :style="group.innerStyle">
                        <!-- S-ui-pages-19 (phlix-ui-pages-001): album cards are real
                             focusable buttons (BooksPage pattern), not click-only articles. -->
                        <button
                            v-for="entry in group.entries"
                            :key="entry.album.id"
                            v-focusable="focusBinding('albums', entry.index)"
                            type="button"
                            class="album-card"
                            @click="openAlbum(entry.album)"
                            @keydown.enter.prevent="openAlbum(entry.album)"
                            @keydown.space.prevent="openAlbum(entry.album)"
                        >
                            <div class="album-cover">
                                <img
                                    v-if="entry.album.cover_photo?.thumbnail_url"
                                    :src="imgSrc(entry.album.cover_photo.thumbnail_url)"
                                    :alt="albumTitle(entry.album)"
                                    loading="lazy"
                                />
                                <div v-else class="album-cover-placeholder">
                                    <Icon name="image" />
                                </div>
                            </div>
                            <div class="album-info">
                                <h3 class="album-title">{{ albumTitle(entry.album) }}</h3>
                                <p class="album-count">{{ formatPhotoCount(entry.album.photo_count) }}</p>
                            </div>
                        </button>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>

<style scoped>
.photo-albums-page {
    padding: var(--space-6);
    max-width: 1400px;
    margin: 0 auto;
}

.page-header {
    margin-bottom: var(--space-8);
}

.header-content {
    display: flex;
    align-items: baseline;
    gap: var(--space-4);
    flex-wrap: wrap;
}

.page-title {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    font-size: var(--text-2xl);
    font-weight: var(--fw-bold);
    color: var(--color-text);
    margin: 0;
}

.title-icon {
    color: var(--color-primary);
}

.library-name {
    color: var(--color-text-muted);
    font-size: var(--text-lg);
    margin: 0;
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

.library-picker {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin-top: var(--space-4);
    justify-content: center;
}

.albums-content {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
}

.album-group {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

.group-label {
    font-size: var(--text-lg);
    font-weight: var(--fw-semibold);
    color: var(--color-text);
    margin: 0;
    padding-bottom: var(--space-2);
    border-bottom: 1px solid var(--color-border);
}

.albums-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-5);
}

/* S-ui-pages-19 (phlix-ui-pages-001): the card is a native <button> now —
   BooksPage pattern: reset the UA box (padding/margin/font/alignment) so
   the layout is identical to the old article, and give the keyboard ring
   the same accent-shadow treatment as .book-card:focus-visible. */
.album-card {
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

.album-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg);
}

.album-card:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--accent-ring);
}

.album-cover {
    aspect-ratio: 4 / 3;
    overflow: hidden;
    background: var(--color-bg);
}

.album-cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.album-cover-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-text-muted);
}

.album-cover-placeholder :deep(svg) {
    width: 48px;
    height: 48px;
}

.album-info {
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
}

.album-title {
    font-size: var(--text-base);
    font-weight: var(--fw-semibold);
    color: var(--color-text);
    margin: 0;
}

.album-count {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
    margin: 0;
}
</style>