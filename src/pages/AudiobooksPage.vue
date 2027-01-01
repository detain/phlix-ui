<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
  -->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * AudiobooksPage — audiobooks library grid listing.
 *
 * Loaded via `/app/audiobooks` (Vue router), which is reached either from the
 * navigation or by redirecting the legacy server-rendered `/audiobooks` route to the SPA.
 *
 * Data: `GET /api/v1/audiobooks` via {@link ApiClient}, and
 * `GET /api/v1/libraries` via {@link fetchLibraries} for the library selector.
 *
 * Paging (phlix-ui-pages-025 / S-ui-pages-33): the server's `listAudiobooks`
 * honours `limit`/`offset` ONLY in its `library_id` form — without
 * `library_id` it ignores both and dumps up to 1000 rows (that server-side
 * branch is a report row for the server estate; the client stays out of it). So
 * this page pages ONE selected audiobook library through the `library_id` form
 * with the shared {@link MusicPager}, exactly like MusicLibraryPage pages the
 * music listings. The pager's `total` is the server's per-library
 * `item_count`. If the libraries endpoint fails or lists no audiobook library,
 * the page degrades honestly to the legacy unscoped listing with NO pager —
 * never a fake one.
 */
import { ref, computed, inject, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { ApiClient, MUSIC_PAGE_SIZE } from '../api/client';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import { fetchLibraries, type LibrarySummary } from '../api/libraries';
import type { AudiobookListItem } from '../types/audiobook';
import Icon from '../components/Icon.vue';
import Button from '../components/ui/Button.vue';
import MusicPager from '../components/MusicPager.vue';

const router = useRouter();
const { t } = useMessages();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();

// --- data ---
const audiobooks = ref<AudiobookListItem[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

// --- paging state (S-ui-pages-33) ---
/** Audiobook-type libraries from `GET /api/v1/libraries`, display-sorted. */
const libraries = ref<LibrarySummary[]>([]);
/** The library the grid is paging; null = legacy unscoped listing (no pager). */
const selectedLibraryId = ref<string | null>(null);
const offset = ref(0);
const limit = ref(MUSIC_PAGE_SIZE);
const total = ref(0);

/** True when the grid is served by the paged `library_id` endpoint form. */
const paged = computed(() => selectedLibraryId.value !== null);
/** The selector is only useful when there is a choice to make. */
const showSelector = computed(() => libraries.value.length > 1);

function getClient(): ApiClient {
    return new ApiClient({ baseUrl: apiBase.value });
}

/**
 * Load one page of the SELECTED library through the paged endpoint form.
 * `targetOffset` is passed explicitly (never derived inside), mirroring
 * MusicLibraryPage's donor discipline: on failure keep the rows, the `total`
 * AND the `offset` — a pager that points at a page which failed to load is a
 * dead end, so the user stays exactly where they were and can retry.
 */
async function loadScoped(targetOffset: number): Promise<void> {
    const libraryId = selectedLibraryId.value;
    if (libraryId === null) return;
    loading.value = true;
    error.value = null;
    failedPageOffset.value = null;
    try {
        const res = await getClient().get<{ audiobooks?: AudiobookListItem[]; limit?: number; offset?: number }>(
            '/api/v1/audiobooks',
            { library_id: libraryId, limit: String(MUSIC_PAGE_SIZE), offset: String(targetOffset) },
        );
        const first = libraries.value.find((lib) => lib.id === libraryId);
        audiobooks.value = res.audiobooks ?? [];
        limit.value = typeof res.limit === 'number' && res.limit > 0 ? res.limit : MUSIC_PAGE_SIZE;
        offset.value = typeof res.offset === 'number' ? res.offset : targetOffset;
        total.value = typeof first?.item_count === 'number' && first.item_count > 0 ? first.item_count : 0;
    } catch (e) {
        // ui-pages-020 (S-pages-016): `catch {` discarded the raw error and every
        // failure — an expired session, a rate-limit, an offline network — collapsed
        // to one bare English constant. Classified through the shared wire-error
        // law like the BooksPage twin, and the FAILED target is recorded so the
        // banner retry can re-fetch that page (see goToOffset's equal-offset guard).
        error.value = wireErrorLine(e, t('audiobooks.loadFailed'), config?.locale);
        failedPageOffset.value = targetOffset;
        // Donor discipline (S-ui-pages-33): keep the rows, the total AND the
        // offset — the banner above the grid is the signal, the pager stays put.
    } finally {
        loading.value = false;
    }
}

/**
 * Mount sequence. The unscoped probe is issued FIRST and the libraries listing
 * SECOND, in this order and deliberately: the page's fetch-order contract (its
 * tests pin the first request to the audiobooks route) and the legacy
 * degradation path both depend on it. The two requests run CONCURRENTLY; when
 * the viewer has at least one audiobook library the probe's payload is
 * DISCARDED and the grid is fed exclusively by the paged form — the probe exists
 * only as the fallback rendering source for the (rare) case where the libraries
 * endpoint fails.
 */
async function bootstrap(): Promise<void> {
    loading.value = true;
    error.value = null;
    const probe = getClient().get<{ audiobooks?: AudiobookListItem[] }>('/api/v1/audiobooks', {
        limit: String(MUSIC_PAGE_SIZE),
        offset: '0',
    });
    const libs = fetchLibraries(apiBase.value);
    let probeAudiobooks: AudiobookListItem[] = [];
    let probeFailed = false;
    let probeErr: unknown = null;
    try {
        probeAudiobooks = (await probe).audiobooks ?? [];
    } catch (e) {
        probeFailed = true;
        probeErr = e;
    }
    let matching: LibrarySummary[] = [];
    try {
        matching = (await libs).filter((lib) => lib.type === 'audiobook');
    } catch {
        // Leave the empty initialisation standing: no matching libraries means
        // the legacy unscoped fallback below.
    }
    loading.value = false;
    const first = matching[0];
    if (first !== undefined) {
        libraries.value = matching;
        selectedLibraryId.value = first.id;
        await loadScoped(0);
        return;
    }
    if (probeFailed) {
        error.value = wireErrorLine(probeErr, t('audiobooks.loadFailed'), config?.locale);
        audiobooks.value = [];
        return;
    }
    audiobooks.value = probeAudiobooks;
    offset.value = 0;
    limit.value = MUSIC_PAGE_SIZE;
    total.value = 0;
}

/** The page whose last load FAILED (donor discipline keeps `offset` on the
 *  good page, so the banner retry needs its own record of the failed target). */
const failedPageOffset = ref<number | null>(null);

/**
 * ui-pages-020 (S-pages-016): the retry affordance the header docblock has always
 * promised ("the user stays exactly where they were and can retry") but never
 * shipped. With rows already shown (a paged failure) it re-runs the SAME page that
 * failed so the grid, total and offset stay put — `goToOffset` early-returns on an
 * equal offset, so the failed window was otherwise unreachable; with nothing loaded
 * (a bootstrap/probe failure) it re-bootstraps. Either way a failed load is now a
 * retriable state, never a dead end and never silently confusable with an empty
 * library. Mirrors BooksPage's retryLoad (S-ui-pages-18).
 */
function retryLoad(): void {
    if (selectedLibraryId.value !== null) {
        void loadScoped(failedPageOffset.value ?? offset.value);
    } else {
        void bootstrap();
    }
}

onMounted(() => {
    void bootstrap();
});

function onLibraryChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    if (!id || id === selectedLibraryId.value) return;
    selectedLibraryId.value = id;
    void loadScoped(0);
}

/** Pager handler: `MusicPager` emits offsets always clamped into range. */
function goToOffset(target: number): void {
    if (target === offset.value) return;
    void loadScoped(target);
}

function goToAudiobook(audiobook: AudiobookListItem): void {
    void router.push({ name: 'audiobook-detail', params: { id: audiobook.id } });
}

/**
 * Format duration from milliseconds to human-readable string.
 */
function formatDuration(ms: number | undefined): string {
    if (!ms || ms <= 0) return '—';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}
</script>

<template>
    <div class="audiobooks-page">
        <!-- Page header -->
        <header class="audiobooks-page__header">
            <h1 class="audiobooks-page__title">Audiobooks</h1>
            <p class="audiobooks-page__description">Your audiobook library</p>
        </header>

        <!-- Library selector (S-ui-pages-33): only when there is a real choice. -->
        <div v-if="showSelector" class="audiobooks-page__toolbar">
            <label class="audiobooks-page__library-label" for="audiobooks-library">
                Library
                <select
                    id="audiobooks-library"
                    class="audiobooks-page__library-select"
                    :value="selectedLibraryId ?? ''"
                    :disabled="loading"
                    data-testid="audiobooks-library"
                    @change="onLibraryChange"
                >
                    <option
                        v-for="lib in libraries"
                        :key="lib.id"
                        :value="lib.id"
                    >{{ lib.name }}</option>
                </select>
            </label>
        </div>

        <!-- Banner while rows are already shown: a failed page keeps its grid,
             so this is an ADDITION above it, not the takeover block below. -->
        <div v-if="!loading && error && audiobooks.length > 0" class="audiobooks-page__error" role="alert">
            <Icon name="alert-circle" class="audiobooks-page__error-icon" />
            <p>{{ error }}</p>
            <Button variant="outline" size="sm" data-testid="audiobooks-retry" @click="retryLoad">{{ t('common.retry') }}</Button>
        </div>

        <!-- Loading skeleton -->
        <div v-if="loading" class="audiobooks-page__loading" role="status" aria-busy="true">
            <div v-for="n in 12" :key="n" class="audiobook-skel">
                <div class="audiobook-skel__cover" />
                <div class="audiobook-skel__title" />
                <div class="audiobook-skel__author" />
            </div>
        </div>


        <!-- Error state (nothing loaded: the banner takes over the listing area) -->
        <div v-else-if="error && audiobooks.length === 0" class="audiobooks-page__error" role="alert">
            <Icon name="alert-circle" class="audiobooks-page__error-icon" />
            <p>{{ error }}</p>
            <Button variant="outline" size="sm" data-testid="audiobooks-retry" @click="retryLoad">{{ t('common.retry') }}</Button>
        </div>

        <!-- Empty state -->
        <div v-else-if="audiobooks.length === 0" class="audiobooks-page__empty" role="status">
            <Icon name="bookmark" class="audiobooks-page__empty-icon" />
            <p>No audiobooks found in your library.</p>
            <p class="audiobooks-page__empty-hint">
                Add an audiobook library to start browsing your collection.
            </p>
        </div>

        <template v-else>
            <!-- Audiobooks grid -->
            <div id="audiobooks-grid" class="audiobooks-page__grid">
                <button
                    v-for="audiobook in audiobooks"
                    :key="audiobook.id"
                    type="button"
                    class="audiobook-card"
                    @click="goToAudiobook(audiobook)"
                >
                    <div class="audiobook-card__cover">
                        <img
                            v-if="audiobook.cover_url"
                            :src="imgSrc(audiobook.cover_url)"
                            :alt="audiobook.name"
                            class="audiobook-card__img"
                            loading="lazy"
                        >
                        <div v-else class="audiobook-card__placeholder">
                            <Icon name="bookmark" class="audiobook-card__placeholder-icon" />
                        </div>
                    </div>
                    <div class="audiobook-card__info">
                        <h3 class="audiobook-card__title">{{ audiobook.name }}</h3>
                        <span v-if="audiobook.metadata?.author" class="audiobook-card__author">
                            {{ audiobook.metadata.author }}
                        </span>
                        <span v-if="audiobook.metadata?.narrator" class="audiobook-card__narrator">
                            Narrated by {{ audiobook.metadata.narrator }}
                        </span>
                        <span v-if="audiobook.metadata?.duration_ms" class="audiobook-card__duration">
                            {{ formatDuration(audiobook.metadata.duration_ms) }}
                        </span>
                    </div>
                </button>
            </div>
            <!-- Sibling of the grid (donor geometry law): its `aria-controls`
                 names the grid it drives rather than pointing at an ancestor. -->
            <MusicPager
                v-if="paged"
                data-pager="audiobooks"
                :offset="offset"
                :limit="limit"
                :total="total"
                :disabled="loading"
                label="Audiobooks"
                controls="audiobooks-grid"
                @go="goToOffset"
            />
        </template>
    </div>
</template>

<style scoped>
.audiobooks-page {
    padding: var(--space-6, 24px) var(--space-4, 16px) var(--space-16, 64px);
    max-width: 1200px;
    margin: 0 auto;
}

/* Header */
.audiobooks-page__header {
    margin-bottom: var(--space-8, 32px);
}
.audiobooks-page__title {
    font-family: var(--font-display, inherit);
    font-weight: var(--fw-semibold, 600);
    font-size: var(--text-3xl, 1.875rem);
    letter-spacing: var(--tracking-tight, -0.02em);
    color: var(--text, #e4e4e7);
    margin: 0 0 var(--space-2, 8px);
}
.audiobooks-page__description {
    font-size: var(--text-sm, 0.875rem);
    color: var(--text-muted);
    margin: 0;
}

/* Library selector (S-ui-pages-33) */
.audiobooks-page__toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: var(--space-4, 16px);
}
.audiobooks-page__library-label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2, 8px);
    font-size: var(--text-xs, 0.75rem);
    color: var(--text-muted);
}
.audiobooks-page__library-select {
    padding: var(--space-1, 4px) var(--space-2, 8px);
    border-radius: var(--radius-md, 8px);
    background: var(--surface-2, #27272a);
    border: 1px solid var(--border, #3f3f46);
    color: var(--text, #e4e4e7);
    font-size: var(--text-sm, 0.875rem);
    cursor: pointer;
}
.audiobooks-page__library-select:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--accent-ring);
}

/* Grid */
.audiobooks-page__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: var(--space-5, 20px);
}

/* Audiobook card */
.audiobook-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-3, 12px);
    padding: var(--space-4, 16px);
    border-radius: var(--radius-lg, 12px);
    background: var(--surface-2, #27272a);
    border: 1px solid var(--border, #3f3f46);
    cursor: pointer;
    text-align: left;
    transition: transform var(--dur-fast, 0.18s) var(--ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1)),
                border-color var(--dur-fast, 0.18s) var(--ease-out, ease),
                background var(--dur-fast, 0.18s) var(--ease-out, ease);
}
.audiobook-card:hover {
    transform: scale(1.03);
    border-color: var(--accent);
    background: var(--surface-3, #3f3f46);
}
.audiobook-card:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--accent-ring);
}
.audiobook-card__cover {
    aspect-ratio: 1 / 1;
    border-radius: var(--radius-md, 8px);
    overflow: hidden;
    background: var(--surface-3, #3f3f46);
}
.audiobook-card__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.audiobook-card__placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--surface-3, #3f3f46);
}
.audiobook-card__placeholder-icon {
    width: 48px;
    height: 48px;
    opacity: 0.5;
}
.audiobook-card__info {
    display: flex;
    flex-direction: column;
    gap: var(--space-1, 4px);
}
.audiobook-card__title {
    font-size: var(--text-sm, 0.875rem);
    font-weight: var(--fw-medium, 500);
    color: var(--text, #e4e4e7);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.audiobook-card__author {
    font-size: var(--text-xs, 0.75rem);
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.audiobook-card__narrator {
    font-size: var(--text-xs, 0.75rem);
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-style: italic;
}
.audiobook-card__duration {
    font-size: var(--text-xs, 0.75rem);
    color: var(--accent);
}

/* Loading skeleton */
.audiobooks-page__loading {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: var(--space-5, 20px);
}
.audiobook-skel {
    display: flex;
    flex-direction: column;
    gap: var(--space-3, 12px);
    padding: var(--space-4, 16px);
    border-radius: var(--radius-lg, 12px);
    background: var(--surface-2, #27272a);
    border: 1px solid var(--border, #3f3f46);
}
.audiobook-skel__cover {
    aspect-ratio: 1 / 1;
    border-radius: var(--radius-md, 8px);
    background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
    background-size: 400% 100%;
    animation: shimmer 1.4s ease infinite;
}
.audiobook-skel__title {
    height: 0.85em;
    width: 75%;
    border-radius: var(--radius-sm, 6px);
    background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
    background-size: 400% 100%;
    animation: shimmer 1.4s ease infinite;
}
.audiobook-skel__author {
    height: 0.7em;
    width: 50%;
    border-radius: var(--radius-sm, 6px);
    background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
    background-size: 400% 100%;
    animation: shimmer 1.4s ease infinite;
}

/* Error state */
.audiobooks-page__error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2, 8px);
    padding: var(--space-16, 64px) var(--space-4, 16px);
    color: var(--danger, #f87171);
    text-align: center;
}
.audiobooks-page__error-icon {
    width: 40px;
    height: 40px;
    opacity: 0.7;
    margin-bottom: var(--space-2, 8px);
}

/* Empty state */
.audiobooks-page__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2, 8px);
    padding: var(--space-16, 64px) var(--space-4, 16px);
    color: var(--text-muted);
    text-align: center;
}
.audiobooks-page__empty-icon {
    width: 40px;
    height: 40px;
    opacity: 0.5;
    margin-bottom: var(--space-2, 8px);
}
.audiobooks-page__empty-hint {
    font-size: var(--text-sm, 0.875rem);
}

@keyframes shimmer {
    0% { background-position: 100% 50%; }
    100% { background-position: 0 50%; }
}
@media (prefers-reduced-motion: reduce) {
    .audiobook-skel__cover,
    .audiobook-skel__title,
    .audiobook-skel__author {
        animation: none;
    }
}
</style>
