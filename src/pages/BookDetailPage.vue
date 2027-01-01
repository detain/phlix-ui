<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
  -->

<script setup lang="ts">
/**
 * BookDetailPage — book detail page with metadata and reading actions.
 *
 * Loaded via `/app/books/:id` (Vue router), which is reached either from the
 * books listing or by redirecting the legacy server-rendered `/books/{id}` route to the SPA.
 *
 * Data: `GET /api/v1/books/{id}` via {@link ApiClient}.
 */
import { ref, computed, onMounted, onBeforeUnmount, watch, inject } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { safeHref } from '../utils/safeHref';
import { ApiClient } from '../api/client';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import type { BookDetail } from '../types/book';
import Icon from '../components/Icon.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import { usePageTitle } from '../composables/usePageTitle';

const { t } = useMessages();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const route = useRoute();
const router = useRouter();
const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();

const currentId = computed(() => String(route.params.id ?? ''));

const book = ref<BookDetail | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

// Page title reflects the book name once it loads. Declared AFTER `book` so the
// immediate title watcher does not read the ref in its temporal dead zone.
usePageTitle(() => book.value?.name);

function getClient(): ApiClient {
    return new ApiClient({ baseUrl: apiBase.value });
}

/**
 * pages-016 — generation guard (SeasonPage / S-ui-pages-01 idiom). `/app/books/:id`
 * reuses this component when the id changes (book-to-book navigation from related
 * lists leaves the OLD book's metadata permanently on screen — the mount load never
 * re-runs), and a guard-less reload would then let the two in-flight fetches paint in
 * whatever order the network returns: the last ARRIVAL would win, not the last route.
 */
let loadGen = 0;

async function loadBook(): Promise<void> {
    if (!currentId.value) {
        loadGen += 1; // the key is gone — nothing in flight may paint
        error.value = t('books.missingBookId');
        book.value = null;
        loading.value = false;
        return;
    }

    const gen = ++loadGen;
    loading.value = true;
    error.value = null;
    try {
        const res = await getClient().get<{ book: BookDetail }>(`/api/v1/books/${currentId.value}`);
        if (gen !== loadGen) return; // superseded — the newer id owns the pane
        book.value = res.book ?? null;
        if (!book.value) {
            error.value = t('books.notFound');
        }
    } catch (e) {
        if (gen !== loadGen) return; // a stale failure must not blank a newer pane
        error.value = wireErrorLine(e, t('books.loadFailed'), config?.locale);
        book.value = null;
    } finally {
        if (gen === loadGen) loading.value = false;
    }
}

onMounted(() => {
    void loadBook();
});

/**
 * pages-016: re-load on in-route `:id` changes — the whole point of this fix.
 */
watch(currentId, () => {
    void loadBook();
});

onBeforeUnmount(() => {
    loadGen += 1; // nothing in flight may paint into an unmounted shell
});

function goToReader(): void {
    if (book.value) {
        void router.push({ name: 'book-reader', params: { id: book.value.id } });
    }
}

function downloadBook(): void {
    // M-UI-11 [review ui__seceng MIN-1 class]: download_url is server wire data.
    const safe = book.value?.download_url ? safeHref(book.value.download_url) : undefined;
    if (safe) {
        window.open(safe, '_blank', 'noopener,noreferrer');
    }
}

/**
 * R13-08 [ui-pages-053]: state-aware back. The old unconditional push added a
 * NEW entry per visit, so the detail page and the books home ping-ponged in the
 * stack. Honor the previous entry vue-router records in web history
 * `state.back` when one exists; on a cold deep link REPLACE into the books home
 * instead, so the deep-linked detail leaves the back stack (MediaDetailPage
 * backOrHome idiom).
 */
function goBack(): void {
    if (router.options.history.state?.back) {
        router.back();
        return;
    }
    void router.replace({ name: 'books' });
}
</script>

<template>
    <div class="book-detail-page">
        <!-- Back button -->
        <button type="button" class="book-detail-page__back" @click="goBack">
            <Icon name="arrow-left" />
            <span>Back to library</span>
        </button>

        <!-- Loading state -->
        <div v-if="loading" class="book-detail-page__loading">
            <div class="book-detail-loading">
                <Skeleton class="book-detail-loading__cover" />
                <div class="book-detail-loading__info">
                    <Skeleton class="book-detail-loading__title" />
                    <Skeleton class="book-detail-loading__author" />
                    <Skeleton class="book-detail-loading__meta" />
                    <Skeleton class="book-detail-loading__desc" />
                    <Skeleton class="book-detail-loading__desc" />
                </div>
            </div>
        </div>

        <!-- Error state -->
        <div v-else-if="error" class="book-detail-page__error" role="alert">
            <Icon name="alert-circle" class="book-detail-page__error-icon" />
            <p>{{ error }}</p>
            <Button variant="outline" @click="loadBook">
                {{ t('common.retry') }}
            </Button>
        </div>

        <!-- Book detail -->
        <div v-else-if="book" class="book-detail">
            <div class="book-detail__container">
                <!-- Cover section -->
                <div class="book-detail__cover-section">
                    <div class="book-cover-large">
                        <img
                            v-if="book.cover_url"
                            :src="imgSrc(book.cover_url)"
                            :alt="book.name"
                            class="book-cover-large__img"
                        >
                        <div v-else class="book-cover-large__placeholder">
                            <Icon name="bookmark" class="book-cover-large__placeholder-icon" />
                        </div>
                    </div>
                </div>

                <!-- Info section -->
                <div class="book-detail__info-section">
                    <h1 class="book-title">{{ book.name }}</h1>

                    <p v-if="book.metadata?.author" class="book-author">
                        by {{ book.metadata.author }}
                    </p>

                    <!-- Metadata list -->
                    <dl class="book-metadata">
                        <template v-if="book.metadata?.publisher">
                            <dt>Publisher</dt>
                            <dd>{{ book.metadata.publisher }}</dd>
                        </template>
                        <template v-if="book.metadata?.language">
                            <dt>Language</dt>
                            <dd>{{ book.metadata.language }}</dd>
                        </template>
                        <template v-if="book.metadata?.pub_date">
                            <dt>Published</dt>
                            <dd>{{ book.metadata.pub_date }}</dd>
                        </template>
                        <template v-if="book.metadata?.page_count">
                            <dt>Pages</dt>
                            <dd>{{ book.metadata.page_count }}</dd>
                        </template>
                        <template v-if="book.metadata?.isbn">
                            <dt>ISBN</dt>
                            <dd>{{ book.metadata.isbn }}</dd>
                        </template>
                    </dl>

                    <!-- Description -->
                    <div v-if="book.metadata?.description" class="book-description">
                        <h3>Description</h3>
                        <p>{{ book.metadata.description }}</p>
                    </div>

                    <!-- Reading progress -->
                    <div v-if="book.progress" class="book-progress">
                        <h3>Reading progress</h3>
                        <div class="book-progress__bar">
                            <div
                                class="book-progress__fill"
                                :style="{ width: `${book.progress.percent_complete}%` }"
                            />
                        </div>
                        <p class="book-progress__text">
                            {{ book.progress.percent_complete.toFixed(0) }}% complete
                            <!-- ui-pages-056 (S-pages-041): the noun agreed with the
                                 TOTAL, so a one-page book read "1 pages". The count
                                 rides the pipe-plural catalog key; `count` drives
                                 Intl.PluralRules selection in createTranslator. -->
                            ({{ book.progress.current_page }} / {{ t('books.pagesCount', { count: book.progress.total_pages }) }})
                        </p>
                    </div>

                    <!-- Action buttons -->
                    <div class="book-actions">
                        <Button variant="solid" @click="goToReader">
                            <Icon name="film" />
                            <!-- eslint-disable plural/no-hand-rolled-plural -- `current_page > 1`
                                 asks "has the reader moved past page one", i.e. resume-vs-start.
                                 The two labels are different verbs, not two number forms of one
                                 noun, so there is no plural to route through the helper. -->
                            {{ book.progress?.current_page && book.progress.current_page > 1
                                ? 'Continue Reading'
                                : 'Start Reading' }}
                            <!-- eslint-enable plural/no-hand-rolled-plural -->
                        </Button>
                        <Button variant="outline" @click="downloadBook">
                            <Icon name="arrow-down" />
                            Download
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.book-detail-page {
    padding: var(--space-6, 24px) var(--space-4, 16px) var(--space-16, 64px);
    max-width: 1000px;
    margin: 0 auto;
}

/* Back button */
.book-detail-page__back {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2, 8px);
    padding: var(--space-2, 8px) var(--space-3, 12px);
    margin-bottom: var(--space-6, 24px);
    border-radius: var(--radius-md, 8px);
    background: transparent;
    border: 1px solid var(--border, #3f3f46);
    color: var(--text-muted);
    font-size: var(--text-sm, 0.875rem);
    cursor: pointer;
    transition: background var(--dur-fast, 0.18s) var(--ease-out, ease),
                border-color var(--dur-fast, 0.18s) var(--ease-out, ease),
                color var(--dur-fast, 0.18s) var(--ease-out, ease);
}
.book-detail-page__back:hover {
    background: var(--surface-2, #27272a);
    border-color: var(--accent);
    color: var(--text, #e4e4e7);
}

/* Loading */
.book-detail-loading {
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: var(--space-8, 32px);
}
.book-detail-loading__cover {
    aspect-ratio: 2 / 3;
    width: 200px;
    border-radius: var(--radius-lg, 12px);
}
.book-detail-loading__info {
    display: flex;
    flex-direction: column;
    gap: var(--space-3, 12px);
}
.book-detail-loading__title {
    height: 2.5rem;
    width: 60%;
    border-radius: var(--radius-md, 8px);
}
.book-detail-loading__author {
    height: 1.25rem;
    width: 30%;
    border-radius: var(--radius-md, 8px);
}
.book-detail-loading__meta {
    height: 1rem;
    width: 80%;
    border-radius: var(--radius-sm, 6px);
}
.book-detail-loading__desc {
    height: 1rem;
    width: 100%;
    border-radius: var(--radius-sm, 6px);
}

/* Error */
.book-detail-page__error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-4, 16px);
    padding: var(--space-16, 64px) var(--space-4, 16px);
    color: var(--danger, #f87171);
    text-align: center;
}
.book-detail-page__error-icon {
    width: 40px;
    height: 40px;
    opacity: 0.7;
}

/* Detail layout */
.book-detail__container {
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: var(--space-8, 32px);
}

@media (max-width: 640px) {
    .book-detail__container {
        grid-template-columns: 1fr;
    }
}

/* Cover */
.book-cover-large {
    width: 200px;
    border-radius: var(--radius-lg, 12px);
    overflow: hidden;
    background: var(--surface-2, #27272a);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}
.book-cover-large__img {
    width: 100%;
    height: auto;
    display: block;
}
.book-cover-large__placeholder {
    aspect-ratio: 2 / 3;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--surface-3, #3f3f46);
}
.book-cover-large__placeholder-icon {
    width: 48px;
    height: 48px;
    opacity: 0.5;
}

/* Info */
.book-detail__info-section {
    display: flex;
    flex-direction: column;
    gap: var(--space-4, 16px);
}
.book-title {
    font-family: var(--font-display, inherit);
    font-weight: var(--fw-semibold, 600);
    font-size: var(--text-3xl, 1.875rem);
    letter-spacing: var(--tracking-tight, -0.02em);
    color: var(--text, #e4e4e7);
    margin: 0;
}
.book-author {
    font-size: var(--text-lg, 1.125rem);
    color: var(--text-muted);
    margin: 0;
}

/* Metadata */
.book-metadata {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-2, 8px) var(--space-4, 16px);
    margin: 0;
}
.book-metadata dt {
    font-size: var(--text-sm, 0.875rem);
    color: var(--text-muted);
}
.book-metadata dd {
    font-size: var(--text-sm, 0.875rem);
    color: var(--text, #e4e4e7);
    margin: 0;
}

/* Description */
.book-description {
    margin-top: var(--space-4, 16px);
}
.book-description h3 {
    font-size: var(--text-lg, 1.125rem);
    font-weight: var(--fw-semibold, 600);
    color: var(--text, #e4e4e7);
    margin: 0 0 var(--space-2, 8px);
}
.book-description p {
    font-size: var(--text-sm, 0.875rem);
    color: var(--text-muted);
    line-height: 1.6;
    margin: 0;
}

/* Progress */
.book-progress {
    margin-top: var(--space-4, 16px);
}
.book-progress h3 {
    font-size: var(--text-lg, 1.125rem);
    font-weight: var(--fw-semibold, 600);
    color: var(--text, #e4e4e7);
    margin: 0 0 var(--space-2, 8px);
}
.book-progress__bar {
    height: 8px;
    border-radius: 4px;
    background: var(--surface-3, #3f3f46);
    overflow: hidden;
}
.book-progress__fill {
    height: 100%;
    border-radius: 4px;
    background: var(--accent);
    transition: width var(--dur-normal, 0.3s) var(--ease-out, ease);
}
.book-progress__text {
    font-size: var(--text-sm, 0.875rem);
    color: var(--text-muted);
    margin: var(--space-2, 8px) 0 0;
}

/* Actions */
.book-actions {
    display: flex;
    gap: var(--space-3, 12px);
    margin-top: var(--space-6, 24px);
    flex-wrap: wrap;
}
</style>
