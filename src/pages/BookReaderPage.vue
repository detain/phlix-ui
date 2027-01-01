<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
  -->

<script setup lang="ts">
/**
 * BookReaderPage — minimal book reader page.
 *
 * Loaded via `/app/books/:id/read` (Vue router), which is reached either from
 * the book detail page or by redirecting the legacy server-rendered
 * `/books/{id}/read` route to the SPA.
 *
 * Data: `GET /api/v1/books/{id}/read` via {@link ApiClient}.
 *
 * NOTE: This is a basic reader stub. Full EPUB rendering with paginated text
 * flow requires browser-based EPUB.js or similar libraries and is planned
 * for a future release. The current implementation shows book metadata
 * and basic reading progress tracking.
 *
 * S-ui-pages-26 / phlix-ui-pages-023: the toolbar's icon-only controls carry
 * PERMANENT aria-labels beside their titles (tooltip bonus kept), and the
 * light/sepia/dark mode switches mirror the selected theme through
 * aria-pressed — reader mode was previously stateful only as a CSS highlight.
 */
import { ref, computed, onMounted, onBeforeUnmount, watch, inject } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase } from '../composables/useApiBase';
import { ApiClient, defaultTokenStore, resolveTokenStoreMode } from '../api/client';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import type { TokenStore, TokenStoreMode } from '../api/client';
import { useProfileStore } from '../stores/useProfileStore';
import type { BookDetail, BookChapter, BookProgress } from '../types/book';
import Icon from '../components/Icon.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import { usePageTitle } from '../composables/usePageTitle';

const { t } = useMessages();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const route = useRoute();
const router = useRouter();
const apiBase = useMediaApiBase();
const profiles = useProfileStore();

const currentId = computed(() => String(route.params.id ?? ''));

const book = ref<BookDetail | null>(null);
const chapters = ref<BookChapter[]>([]);
const currentPage = ref(1);
const totalPages = ref(0);
const progress = ref<BookProgress | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const theme = ref<'light' | 'sepia' | 'dark'>('light');

// Declared AFTER `book` so the immediate title watcher does not read the ref in
// its temporal dead zone.
usePageTitle(() => book.value?.name);

// Font size control
const fontSize = ref(16);

let saveProgressTimeout: ReturnType<typeof setTimeout> | null = null;

/** The POST body {@link saveProgress} sends to `/api/v1/books/{id}/progress`. */
interface ProgressPayload {
    position_ms: number;
    current_page: number;
    total_pages: number;
    percent_complete: number;
}

/**
 * pages-016: the debounced save's target id AND payload, snapshotted at SCHEDULE
 * time. With in-route reload now live, `book.value` may name a different book by
 * the time a 2-second-old timer fires — every save must be attributed to the book
 * it was scheduled for, and a pending save must be flushable when the pane reloads.
 *
 * phlix-ui-pages-020 adds the EDIT-TIME PROFILE SCOPE to the same snapshot: the
 * bearer token (and custody mode) that authenticated this session when the page
 * turn happened. The server resolves the profile per request from the token's
 * claim and a profile swap re-mints the pair, so a save that read the LIVE store
 * at fire time would write profile A's page state against profile B's context.
 */
interface ScheduledSave {
    bookId: string;
    payload: ProgressPayload;
    token: string | null;
    mode: TokenStoreMode;
}

let pendingSave: ScheduledSave | null = null;

/**
 * phlix-ui-pages-020: the last ATTEMPTED save that failed, kept so the value is
 * not discarded — the next page turn supersedes it (latest wins) or a flush
 * re-sends it. A success clears it.
 */
let failedSave: ScheduledSave | null = null;

/** phlix-ui-pages-020: quiet signal — the LAST attempted save did not land. */
const positionNotSaved = ref(false);

/** Monotonic POST-attempt counter: only the latest attempt owns the signal. */
let attemptSeq = 0;

function getClient(): ApiClient {
    return new ApiClient({ baseUrl: apiBase.value });
}

/**
 * A scope-stamped client for ONE queued save (phlix-ui-pages-020): it authenticates
 * with the bearer captured at edit time instead of whatever the live store holds
 * when the timer fires. Custody WRITES are inert by design — a progress POST must
 * never write tokens through a stale stamp; a dead stamp simply fails into the
 * quiet state and the next page turn re-stamps. In cookie custody the token is
 * null and only the mode rides: a server-side cookie session cannot be frozen
 * client-side, so the request keeps sending cookies as normal.
 */
function scopedClient(save: ScheduledSave): ApiClient {
    const pinned: TokenStore = {
        mode: save.mode,
        getAccessToken: () => save.token,
        getRefreshToken: () => null,
        setAccessToken: () => {},
        setRefreshToken: () => {},
        getUser: () => null,
        setUser: () => {},
        clear: () => {},
    };
    return new ApiClient({ baseUrl: apiBase.value, tokenStore: pinned });
}

/** Snapshot the live custody at save-schedule time (the edit-time scope stamp). */
function stampScope(): { token: string | null; mode: TokenStoreMode } {
    const store = defaultTokenStore();
    return { token: store.getAccessToken(), mode: resolveTokenStoreMode(store) };
}

/**
 * pages-016 — generation guard (SeasonPage / S-ui-pages-01 idiom).
 * `/app/books/:id/read` reuses this component when the id changes, so the mount-only
 * load left the OLD book's text and progress on screen, and an unguarded reload would
 * let the later ARRIVAL (not the later route) win the pane.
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
        const res = await getClient().get<{
            book: BookDetail;
            chapters: BookChapter[];
            current_page: number;
            total_pages: number;
            progress: BookProgress | null;
        }>(`/api/v1/books/${currentId.value}/read`);

        if (gen !== loadGen) return; // superseded — the newer id owns the pane
        book.value = res.book ?? null;
        chapters.value = res.chapters ?? [];
        currentPage.value = res.current_page ?? 1;
        totalPages.value = res.total_pages ?? 0;
        progress.value = res.progress ?? null;

        if (!book.value) {
            error.value = 'Book not found';
        }
    } catch (e) {
        if (gen !== loadGen) return; // a stale failure must not blank a newer pane
        // ui-pages-021 (S-pages-016): the detail page classifies the SAME payload
        // and the reader flattened it to a bare English constant, so a registered
        // wire code (expired session, rate-limit, offline) localized on the detail
        // surface and not on the mid-flow one. The BookDetailPage catch body, verbatim.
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
 * POST one progress snapshot against the book AND the edit-time profile scope it
 * was scheduled for (phlix-ui-pages-020). Failure is no longer discarded: the
 * last attempt owns the quiet "position not saved" signal and the value survives
 * in {@link failedSave} for a retry. A superseded attempt may not light or clear
 * the signal — only the newest one does.
 */
async function postProgress(save: ScheduledSave): Promise<void> {
    const seq = ++attemptSeq;
    // A thrown/failed POST lands false — non-critical to the reading flow, but
    // visible (quiet signal) and kept for a retry on the next turn.
    const landed = await scopedClient(save)
        .post(`/api/v1/books/${save.bookId}/progress`, save.payload)
        .then(() => true)
        .catch(() => false);
    if (seq !== attemptSeq) return; // a newer attempt already owns the signal
    positionNotSaved.value = !landed;
    failedSave = landed ? null : save;
}

/**
 * Save-then-clear: hand every queued progress write to its edit-time stamp and
 * let go of the queue. Used by the `:id` reload, the profile-swap flush, and
 * unmount, so nothing survives a pane/context change un-attributed.
 */
function flushQueuedSaves(): void {
    if (saveProgressTimeout) {
        clearTimeout(saveProgressTimeout);
        saveProgressTimeout = null;
    }
    const saved = pendingSave;
    pendingSave = null;
    if (saved) void postProgress(saved);
    const stranded = failedSave;
    if (stranded) {
        failedSave = null;
        void postProgress(stranded);
    }
}

/**
 * pages-016: re-load on in-route `:id` changes. Before the new book's pane replaces
 * this one, FLUSH any debounced save still waiting — it belongs to the OLD book (id,
 * payload and scope were snapshotted at schedule time), and dropping it would
 * silently lose the reader's last page turns.
 */
watch(currentId, () => {
    flushQueuedSaves();
    void loadBook();
});

/**
 * phlix-ui-pages-020: a profile swap (epoch bumps only on id→different-id — the
 * same law WatchHistoryPage follows) lands a new context under a save that is
 * still debouncing. Flush the queue ON the signal so nothing crosses the switch
 * still queued; the POST rides its own edit-time stamp and attributes correctly.
 */
watch(() => profiles.epoch, () => {
    flushQueuedSaves();
});

onBeforeUnmount(() => {
    loadGen += 1; // nothing in flight may paint into an unmounted shell
    flushQueuedSaves();
    // Save progress on unmount if there are pending changes
    if (book.value && currentPage.value > 1) {
        void saveProgress(true);
    }
});

async function saveProgress(immediate = false): Promise<void> {
    if (!book.value || !progress.value) return;

    // The id, payload AND profile scope are snapshotted HERE, not inside the
    // timer (pages-016 / phlix-ui-pages-020).
    const bookId = book.value.id;
    const payload: ProgressPayload = {
        position_ms: progress.value.position_ms + (currentPage.value - 1) * 60000,
        current_page: currentPage.value,
        total_pages: totalPages.value,
        percent_complete: totalPages.value > 0
            ? (currentPage.value / totalPages.value) * 100
            : 0,
    };
    const save: ScheduledSave = { bookId, payload, ...stampScope() };

    if (failedSave) {
        if (failedSave.bookId === bookId) {
            // Same book: this schedule carries the NEWER state — latest wins,
            // and the failed save is retried as part of it.
            failedSave = null;
        } else {
            // Different book: this save cannot supersede it — retry the
            // stranded value now, under its own stamp.
            const stranded = failedSave;
            failedSave = null;
            void postProgress(stranded);
        }
    }

    if (immediate) {
        await postProgress(save);
        return;
    }

    if (saveProgressTimeout) {
        clearTimeout(saveProgressTimeout);
    }
    pendingSave = save;
    saveProgressTimeout = setTimeout(() => {
        saveProgressTimeout = null;
        const saved = pendingSave;
        pendingSave = null;
        if (saved) void postProgress(saved);
    }, 2000);
}

function goToPreviousPage(): void {
    if (currentPage.value > 1) {
        currentPage.value--;
        void saveProgress();
    }
}

function goToNextPage(): void {
    if (currentPage.value < totalPages.value) {
        currentPage.value++;
        void saveProgress();
    }
}

function setTheme(newTheme: 'light' | 'sepia' | 'dark'): void {
    theme.value = newTheme;
}

function increaseFontSize(): void {
    if (fontSize.value < 24) {
        fontSize.value += 2;
    }
}

function decreaseFontSize(): void {
    if (fontSize.value > 12) {
        fontSize.value -= 2;
    }
}

/**
 * R13-08 [ui-pages-053]: state-aware back. The old unconditional push added a
 * NEW entry per visit, so the reader and the book's detail ping-ponged in the
 * stack. Honor the previous entry vue-router records in web history `state.back`
 * when one exists; on a cold deep link REPLACE into the book's detail (or the
 * books home while the book never loaded) instead, so the deep-linked reader
 * leaves the back stack (MediaDetailPage backOrHome idiom).
 */
function goBack(): void {
    if (router.options.history.state?.back) {
        router.back();
        return;
    }
    if (book.value) {
        void router.replace({ name: 'book-detail', params: { id: book.value.id } });
    } else {
        void router.replace({ name: 'books' });
    }
}

const currentChapter = computed(() => {
    if (chapters.value.length === 0) return null;
    const idx = Math.min(currentPage.value - 1, chapters.value.length - 1);
    return chapters.value[idx] ?? null;
});
</script>

<template>
    <div class="reader-page" :class="`reader-page--theme-${theme}`">
        <!-- Toolbar -->
        <header class="reader-toolbar">
            <button type="button" class="reader-toolbar__back" @click="goBack">
                <Icon name="arrow-left" />
                <span>Back to book</span>
            </button>
            <div class="reader-toolbar__title">
                {{ book?.name ?? '' }}
            </div>
            <div class="reader-toolbar__controls">
                <button
                    type="button"
                    class="reader-btn"
                    :title="t('reader.decreaseFont')"
                    :aria-label="t('reader.decreaseFont')"
                    @click="decreaseFontSize"
                >
                    A-
                </button>
                <button
                    type="button"
                    class="reader-btn"
                    :title="t('reader.increaseFont')"
                    :aria-label="t('reader.increaseFont')"
                    @click="increaseFontSize"
                >
                    A+
                </button>
                <button
                    type="button"
                    class="reader-btn reader-btn--theme"
                    :class="{ 'reader-btn--active': theme === 'light' }"
                    :title="t('reader.lightMode')"
                    :aria-label="t('reader.lightMode')"
                    :aria-pressed="theme === 'light' ? 'true' : 'false'"
                    @click="setTheme('light')"
                >
                    ☀
                </button>
                <button
                    type="button"
                    class="reader-btn reader-btn--theme"
                    :class="{ 'reader-btn--active': theme === 'sepia' }"
                    :title="t('reader.sepiaMode')"
                    :aria-label="t('reader.sepiaMode')"
                    :aria-pressed="theme === 'sepia' ? 'true' : 'false'"
                    @click="setTheme('sepia')"
                >
                    📜
                </button>
                <button
                    type="button"
                    class="reader-btn reader-btn--theme"
                    :class="{ 'reader-btn--active': theme === 'dark' }"
                    :title="t('reader.darkMode')"
                    :aria-label="t('reader.darkMode')"
                    :aria-pressed="theme === 'dark' ? 'true' : 'false'"
                    @click="setTheme('dark')"
                >
                    🌙
                </button>
            </div>
        </header>

        <!-- Loading -->
        <div v-if="loading" class="reader-loading">
            <Skeleton class="reader-loading__content" />
        </div>

        <!-- Error -->
        <div v-else-if="error" class="reader-error" role="alert">
            <Icon name="alert-circle" class="reader-error__icon" />
            <p>{{ error }}</p>
            <Button variant="outline" @click="loadBook">
                {{ t('common.retry') }}
            </Button>
        </div>

        <!-- Content -->
        <div v-else-if="book" class="reader-content">
            <div class="reader-page-content" :style="{ fontSize: `${fontSize}px` }">
                <!-- Current chapter info -->
                <div v-if="currentChapter" class="reader-chapter-info">
                    <span class="reader-chapter-label">{{ currentChapter.title }}</span>
                </div>

                <!-- About this book -->
                <h2>About this book</h2>
                <p v-if="book.metadata?.description" class="reader-description">
                    {{ book.metadata.description }}
                </p>

                <!-- Book info -->
                <h3>Book information</h3>
                <dl class="reader-book-info">
                    <dt>Title</dt>
                    <dd>{{ book.name }}</dd>

                    <template v-if="book.metadata?.author">
                        <dt>Author</dt>
                        <dd>{{ book.metadata.author }}</dd>
                    </template>

                    <template v-if="book.metadata?.publisher">
                        <dt>Publisher</dt>
                        <dd>{{ book.metadata.publisher }}</dd>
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

                <!-- Reader notice -->
                <div class="reader-notice">
                    <p><strong>Reader Notice:</strong> This is a basic reader that displays book metadata. Full paginated EPUB rendering with text flow is planned for a future release.</p>
                    <p>You can download the book to read it in your preferred reader application.</p>
                </div>
            </div>
        </div>

        <!-- Pagination -->
        <footer class="reader-pagination">
            <Button
                variant="outline"
                :disabled="currentPage <= 1"
                @click="goToPreviousPage"
            >
                Previous
            </Button>
            <span class="reader-pagination__indicator">
                Page {{ currentPage }}
                <template v-if="totalPages > 0"> / {{ totalPages }}</template>
            </span>
            <!-- phlix-ui-pages-020: quiet status line while the last progress
                 attempt did not land — polite announcement, never a modal. -->
            <span
                v-if="positionNotSaved"
                class="reader-pagination__unsaved"
                role="status"
            >
                Position not saved
            </span>
            <Button
                variant="outline"
                :disabled="currentPage >= totalPages"
                @click="goToNextPage"
            >
                Next
            </Button>
        </footer>
    </div>
</template>

<style scoped>
.reader-page {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    transition: background var(--dur-normal, 0.3s) var(--ease-out, ease),
                color var(--dur-normal, 0.3s) var(--ease-out, ease);
}

/* Themes */
.reader-page--theme-light {
    --reader-bg: #faf8f5;
    --reader-text: #333;
    --reader-surface: #fff;
    --reader-border: #e5e0d8;
    --reader-muted: #666;
}
.reader-page--theme-sepia {
    --reader-bg: #f4ecd8;
    --reader-text: #5b4636;
    --reader-surface: #f9f1e1;
    --reader-border: #d9cdb8;
    --reader-muted: #7a6652;
}
.reader-page--theme-dark {
    --reader-bg: #1a1a1a;
    --reader-text: #e4e4e7;
    --reader-surface: #27272a;
    --reader-border: #3f3f46;
    --reader-muted: #a1a1aa;
}

/* Toolbar */
.reader-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-3, 12px) var(--space-4, 16px);
    background: var(--reader-surface);
    border-bottom: 1px solid var(--reader-border);
    gap: var(--space-4, 16px);
}
.reader-toolbar__back {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2, 8px);
    padding: var(--space-2, 8px) var(--space-3, 12px);
    border-radius: var(--radius-md, 8px);
    background: transparent;
    border: 1px solid var(--reader-border);
    color: var(--reader-muted);
    font-size: var(--text-sm, 0.875rem);
    cursor: pointer;
    transition: background var(--dur-fast, 0.18s) var(--ease-out, ease);
}
.reader-toolbar__back:hover {
    background: var(--reader-border);
}
.reader-toolbar__title {
    flex: 1;
    text-align: center;
    font-size: var(--text-sm, 0.875rem);
    font-weight: var(--fw-medium, 500);
    color: var(--reader-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.reader-toolbar__controls {
    display: flex;
    align-items: center;
    gap: var(--space-2, 8px);
}

.reader-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-md, 8px);
    background: transparent;
    border: 1px solid var(--reader-border);
    color: var(--reader-muted);
    font-size: var(--text-xs, 0.75rem);
    cursor: pointer;
    transition: background var(--dur-fast, 0.18s) var(--ease-out, ease),
                border-color var(--dur-fast, 0.18s) var(--ease-out, ease);
}
.reader-btn:hover {
    background: var(--reader-border);
}
.reader-btn--theme {
    font-size: var(--text-sm, 0.875rem);
}
.reader-btn--active {
    background: var(--reader-border);
    border-color: var(--accent);
    color: var(--accent);
}

/* Loading */
.reader-loading {
    flex: 1;
    padding: var(--space-8, 32px);
}
.reader-loading__content {
    max-width: 600px;
    margin: 0 auto;
    height: 300px;
    border-radius: var(--radius-lg, 12px);
}

/* Error */
.reader-error {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-4, 16px);
    padding: var(--space-16, 64px) var(--space-4, 16px);
    color: var(--danger, #f87171);
    text-align: center;
}
.reader-error__icon {
    width: 40px;
    height: 40px;
    opacity: 0.7;
}

/* Content */
.reader-content {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-8, 32px) var(--space-4, 16px);
}
.reader-page-content {
    max-width: 600px;
    margin: 0 auto;
    line-height: 1.8;
    color: var(--reader-text);
}

.reader-chapter-info {
    margin-bottom: var(--space-6, 24px);
    padding-bottom: var(--space-4, 16px);
    border-bottom: 1px solid var(--reader-border);
}
.reader-chapter-label {
    font-size: 0.85em;
    font-weight: var(--fw-medium, 500);
    color: var(--reader-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.reader-page-content h2 {
    font-family: var(--font-display, inherit);
    font-size: 1.5em;
    font-weight: var(--fw-semibold, 600);
    margin: 0 0 var(--space-4, 16px);
}
.reader-page-content h3 {
    font-size: 1.2em;
    font-weight: var(--fw-semibold, 600);
    margin: var(--space-6, 24px) 0 var(--space-3, 12px);
}
.reader-description {
    margin: 0 0 var(--space-4, 16px);
}
.reader-book-info {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-2, 8px) var(--space-4, 16px);
    margin: 0;
}
.reader-book-info dt {
    font-size: 0.9em;
    color: var(--reader-muted);
}
.reader-book-info dd {
    font-size: 0.9em;
    margin: 0;
}

.reader-notice {
    margin-top: var(--space-8, 32px);
    padding: var(--space-4, 16px);
    border-radius: var(--radius-md, 8px);
    background: var(--reader-surface);
    border: 1px solid var(--reader-border);
    font-size: 0.9em;
    color: var(--reader-muted);
}
.reader-notice p {
    margin: 0 0 var(--space-2, 8px);
}
.reader-notice p:last-child {
    margin-bottom: 0;
}

/* Pagination */
.reader-pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-4, 16px);
    padding: var(--space-4, 16px);
    background: var(--reader-surface);
    border-top: 1px solid var(--reader-border);
}
.reader-pagination__indicator {
    font-size: var(--text-sm, 0.875rem);
    color: var(--reader-muted);
    min-width: 100px;
    text-align: center;
}

/* phlix-ui-pages-020: quiet "position not saved" status beside the page counter.
   Same muted register as the indicator — a signal, not an alarm. */
.reader-pagination__unsaved {
    font-size: var(--text-sm, 0.875rem);
    color: var(--reader-muted);
    text-align: center;
}
</style>
