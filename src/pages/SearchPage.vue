<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * SearchPage (`/app/search`) — full search surface replacing the legacy Smarty
 * `/search` page (D-SRV-1). Renders a search input (auto-focused, pre-filled from
 * `?q=` URL param on mount), a virtualized results grid, loading skeleton on
 * initial search, and an empty state when no results are found.
 */
import { onMounted, watch, ref, computed, inject, defineAsyncComponent } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useProfileStore } from '../stores/useProfileStore';
import MediaGrid from '../components/MediaGrid.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Button from '../components/ui/Button.vue';
import Spinner from '../components/ui/Spinner.vue';
import { useItemInspector } from '../composables/useItemInspector';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import { usePlayerStore } from '../stores/usePlayerStore';
import { resolvePlayable } from '../composables/useResolvePlayable';
import { usePlaySupersedator } from '../composables/usePlaySupersedator';
import { wireErrorLine } from '../utils/wireErrors';
import { ApiClient } from '../api/client';
import { useMessages } from '../composables/useMessages';
import { debounce } from '../utils/debounce';
import { searchErrorCode, searchErrorInfo } from './searchErrors';
// S-ui-pages-24 (phlix-ui-pages-011): the vFocusable binding below
// auto-resolves `v-focusable` in this template (<script setup> convention);
// stamping is gated app-wide so a plain web host sees no DOM change. See
// PhotoAlbumsPage.vue for the full contract note.
import { focusable as vFocusable } from '../directives/focusable';
import type { PhlixAppConfig } from '../app/types';
import type { MediaItem, MediaType } from '../types/media-item';

// S-pages-020 (ui-pages-026): the admin-only modal trio rides `defineAsyncComponent`
// — the CommandPalette/MiniPlayer law already in PhlixApp.vue and the barrel's own
// MetadataMatchModal export. Every open is admin-gated, so its ~1,280 source lines
// must not ride this page's static chunk graph. Template tags are unchanged.
const MetadataMatchModal = defineAsyncComponent(() => import('../components/MetadataMatchModal.vue'));
const ItemDataInspector = defineAsyncComponent(() => import('../components/ItemDataInspector.vue'));
const PosterPicker = defineAsyncComponent(() => import('../components/PosterPicker.vue'));

const route = useRoute();
const router = useRouter();
const apiBase = useMediaApiBase();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const userItemData = useUserItemDataStore();
const toasts = useToastStore();
const auth = useAuthStore();
const profiles = useProfileStore();
const player = usePlayerStore();
const { t } = useMessages();
// S-pages-004: the abort-previous + stale()-before-navigate pin copied from
// BrowsePage is replaced by the shared composable the estate converged on.
const supersede = usePlaySupersedator();

// phlix-ui-pages-010 — hardware posture read. The SAME queries
// hostHasKeyboardInput() evaluates (components/player/shortcuts.ts:66):
// pointer:fine OR any-pointer:fine is a keyboard/pointer host; unknown
// environments (no matchMedia, SSR) are conservatively treated as one, so
// desktop behavior is byte-for-byte today's. On spatial (TV) hosts the
// mount-time focus and the input's autofocus attribute are a D-pad focus
// trap: the spatial engine yields to typing targets (useSpatialNav's
// isTypingTarget guard) and a remote has no Tab. A local read mirrors the
// per-component probe precedent (MediaCard.vue hover check, MediaRow.vue
// coarse probe); importing the player helper instead adds a new
// cross-chunk edge that shifts the library emit set (disclosed).
const keyboardHost =
    typeof window === 'undefined' || typeof window.matchMedia !== 'function'
        ? true
        : window.matchMedia('(pointer: fine)').matches || window.matchMedia('(any-pointer: fine)').matches;

// --- search state -------------------------------------------------------
const query = ref<string>('');
const items = ref<MediaItem[]>([]);
/**
 * ui__webux M5 — the FULL server-side match count, separate from the capped
 * page in `items`. Null when the wire carries no usable number (a stale proxy
 * may omit it); the grid then sizes itself off the loaded count, exactly as it
 * did before this ref existed.
 */
const serverTotal = ref<number | null>(null);
const loading = ref(false);
/**
 * ui__webux M6 — the error card is classified through `searchErrors.ts`
 * (contracts error catalog, app locale), not the raw thrown text: a hub-relay
 * 503 carrying `server.offline` renders the localized card in every shipped
 * locale. phlix-ui-pages-049 closed the last leak in this arm: an
 * unregistered-code or code-less `ApiError` now renders the generic card with
 * the localized static `search.requestFailed` line (via `wireErrorLine` +
 * `t()`), never the server's verbatim `{error}` text; only typed client
 * errors (NetworkError etc.) still surface their own client-written message.
 */
const error = ref<{ title: string; description: string } | null>(null);
const hasSearched = ref(false);

// Debounce so we don't hammer the API on every keystroke. S524: the shared
// trailing-fire primitive (src/utils/debounce.ts) replaces the hand-rolled
// clearTimeout/setTimeout pair — same 300 ms window (passed explicitly; the
// module default is not used here), same one-timer supersede shared across
// @input and @submit. The old pair had NO unmount cancel and the S524
// zero-drift law keeps that status quo deliberately (pin: the pending fire
// survives unmount) — adding cancel() would change behavior, not migrate it.
const scheduleSearch = debounce(() => {
    // Update the URL with the new query without full navigation
    if (query.value.trim() === '') {
        router.replace({ query: {} });
    } else {
        router.replace({ query: { q: query.value.trim() } });
    }
    void doSearch();
}, 300);

// phlix-ui-pages-013 — doSearch sequence discipline. The 300 ms debounce
// limits WHEN a search fires, not HOW LATE an older response may land: type
// 'hello' (H in flight), type 'hello world' (W fires); if H resolved AFTER W it
// rewrote items/serverTotal and re-ran the hydrate pass with 'hello' rows while
// input/URL said 'hello world', and its finally closed W's spinner. Supersede,
// not just throttle, in this file's pinned-controller idiom (the shape the
// play flows now share via usePlaySupersedator below): swap the pin, abort the
// previous request at the wire, and gate EVERY state write — items,
// serverTotal, the hydrate pass, the error
// branch — plus the loading-flag finally, behind stale(). The controller pin is
// deliberately chosen over a bare sequence counter: ApiClient honors a caller
// AbortSignal (its request() forwards it to fetch), so one token both
// identifies the current request AND cancels the loser — two mechanisms would
// need to agree; a pin cannot drift. Single finally discipline: only the
// non-stale request lowers the spinner, and every superseding path (a newer
// query AND the cleared-query reset) takes spinner ownership with it. The
// debounce window and its S524 no-unmount-cancel status quo stay untouched.
let searchController: AbortController | null = null;

async function doSearch(): Promise<void> {
    const q = query.value.trim();

    // Supersede FIRST, ahead of the empty-check return too: a cleared input is
    // a state write like any other, and an in-flight older query must not land
    // after it.
    searchController?.abort();
    const myController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    searchController = myController;
    const stale = (): boolean => myController !== searchController;

    // Reset when query is cleared
    if (q === '') {
        items.value = [];
        serverTotal.value = null;
        hasSearched.value = false;
        error.value = null;
        // The superseded request's finally is gated below, so this path owns
        // the spinner it inherited: lower it here or the skeleton sticks on.
        loading.value = false;
        return;
    }

    hasSearched.value = true;
    loading.value = true;
    error.value = null;

    try {
        const client = new ApiClient({ baseUrl: apiBase.value });
        const result = await client.get<{ items: MediaItem[]; query: string; total: number }>(
            '/api/v1/media/search',
            { q },
            myController?.signal,
        );
        // One gate covers the three consecutive writes that follow (items,
        // serverTotal, hydrate): only the pinned request is a legitimate
        // writer.
        if (stale()) return;
        items.value = result.items ?? [];
        // ui__webux M5: trust-but-verify the wire count — a non-number (stale
        // proxy, changed shape) degrades to null instead of rendering "NaN".
        serverTotal.value =
            typeof result.total === 'number' && Number.isFinite(result.total) ? result.total : null;
        // Hydrate user item data so cards show favorite/watched state
        items.value.forEach((item) => userItemData.hydrate(item));
    } catch (e) {
        // A superseded request (including our own abort of the previous one)
        // is not a user-facing failure — the current search is still landing.
        // ui__webux M6: the live failure still classifies through the
        // contracts error catalog (see searchErrors.ts); raw wire/SQL text is
        // never the user's headline.
        if (stale() || isAbort(e)) return;
        // phlix-ui-pages-049 — the fallback description is classified through
        // wireErrorLine with a STATIC localized line, never the raw `errMessage` fallback:
        // an ApiError's message is the server's verbatim `{error}` text (may
        // carry SQLSTATE-style debug prose — the wire-errors doctrine says it
        // must never be user-facing copy). Unregistered/code-less throws get
        // the t() line; typed client errors keep their own client-written
        // message (arm 3); registered codes still win via the catalog arm of
        // searchErrorInfo below.
        // S-pages-023 (ui-pages-036): the card title is the existing catalog key
        // resolved here at call time — searchErrors.ts no longer carries its own
        // 'Search failed' literal, so the fallback arm speaks the package locale.
        error.value = searchErrorInfo(
            searchErrorCode(e),
            wireErrorLine(e, t('search.requestFailed'), config?.locale),
            t('search.failedTitle'),
            config?.locale,
        );
        items.value = [];
        serverTotal.value = null;
    } finally {
        if (!stale()) {
            loading.value = false;
        }
    }
}

// Auto-focus the input on mount — phlix-ui-pages-010: gated on posture below.
const inputRef = ref<HTMLInputElement | null>(null);
const rootRef = ref<HTMLElement | null>(null);

onMounted(() => {
    // Pre-fill query from ?q= URL param. phlix-ui-pages-012: vue-router types
    // query values as LocationQueryValue | LocationQueryValue[] — a repeated
    // `?q=ab&q=cd` yields an array, and the old blind cast let q.trim() throw
    // TypeError (hard mount crash). House normalization (SettingsPage.vue
    // queryTab idiom): first array element wins, non-string falls back to ''.
    const raw = route.query.q;
    const first = Array.isArray(raw) ? raw[0] : raw;
    const q = typeof first === 'string' ? first : '';
    query.value = q;
    if (keyboardHost) {
        inputRef.value?.focus();
    }
    if (q.trim() !== '') {
        void doSearch();
    }
});

// Re-run search when URL query changes (e.g. browser back/forward)
watch(
    () => route.query.q,
    (newQ) => {
        // phlix-ui-pages-012: same array normalization as the mount arm — the
        // watcher receives LocationQueryValue | LocationQueryValue[].
        const first = Array.isArray(newQ) ? newQ[0] : newQ;
        const q = typeof first === 'string' ? first : '';
        if (q !== query.value) {
            query.value = q;
            // phlix-ui-pages-013: BOTH arms route through doSearch. The empty
            // arm used to inline the reset without superseding — an in-flight
            // older query stayed free to repopulate the grid behind the
            // cleared URL (and its finally closed whatever spinner was up).
            // doSearch's empty branch now performs the same reset plus the
            // abort and spinner ownership the inline writes could not express.
            void doSearch();
        }
    },
);

// S-ui-pages-12 / phlix-ui-pages-040: results carry the actor's favorite/
// watched badges (item user_data), so a real profile switch (epoch bumps only
// on id → different id) re-runs the current query under the new token.
// doSearch supersedes-and-aborts its predecessor first, so an in-flight old-
// profile response cannot repopulate the grid; an empty query needs nothing.
watch(
    () => profiles.epoch,
    () => {
        if (query.value.trim() !== '') {
            void doSearch();
        }
    },
);

// Track if we should show the empty "no results" state vs. the prompt to search
const showNoResults = computed(
    () => hasSearched.value && !loading.value && items.value.length === 0 && error.value === null,
);
const showResults = computed(
    () => hasSearched.value && !loading.value && items.value.length > 0,
);
const showPrompt = computed(() => !hasSearched.value && query.value.trim() === '');
const showError = computed(() => hasSearched.value && error.value !== null);

// ui__webux M5 — when the wire knows there are more matches than the capped
// page carries, the list says so out loud: without this line a 25-of-400
// result set reads like the complete answer.
const showCapNotice = computed(
    () => serverTotal.value !== null && items.value.length < serverTotal.value,
);
const capNotice = computed(() =>
    serverTotal.value === null
        ? ''
        : t('search.showingOf', {
              shown: items.value.length.toLocaleString(),
              total: serverTotal.value.toLocaleString(),
          }),
);

// S-ui-once-38 (finding phlix-ui-once-047) — results are grouped by media kind
// under sticky section headers instead of one flat wall. Sections follow the
// canonical MediaType declaration order from @phlix/contracts (NOT the server's
// mixed order), so the page reads the same across queries, locales and
// refreshes. The Record<MediaType, …> title map mirrors mediaTypeIcon.ts: the
// compiler rejects a missing key if the union ever grows, and anything the map
// does not name (unknown wire value) lands in the `Other` catch-all.
const KIND_ORDER: readonly MediaType[] = [
    'movie',
    'series',
    'season',
    'episode',
    'track',
    'music',
    'album',
    'artist',
    'video',
    'audio',
    'book',
    'photo',
    'audiobook',
];
const resultGroups = computed(() => {
    const kindTitles: Record<MediaType, string> = {
        movie: t('search.kindMovie'),
        series: t('search.kindSeries'),
        season: t('search.kindSeason'),
        episode: t('search.kindEpisode'),
        track: t('search.kindTrack'),
        music: t('search.kindMusic'),
        album: t('search.kindAlbum'),
        artist: t('search.kindArtist'),
        video: t('search.kindVideo'),
        audio: t('search.kindAudio'),
        book: t('search.kindBook'),
        photo: t('search.kindPhoto'),
        audiobook: t('search.kindAudiobook'),
    };
    const byKind = new Map<string, MediaItem[]>();
    for (const item of items.value) {
        const bucket = byKind.get(item.type);
        if (bucket) bucket.push(item);
        else byKind.set(item.type, [item]);
    }
    const groups: { key: string; title: string; items: MediaItem[] }[] = [];
    for (const type of KIND_ORDER) {
        const bucket = byKind.get(type);
        if (bucket) {
            groups.push({ key: type, title: kindTitles[type], items: bucket });
            byKind.delete(type);
        }
    }
    const rest = [...byKind.values()].flat();
    if (rest.length > 0) groups.push({ key: 'other', title: t('search.kindOther'), items: rest });
    return groups;
});

// phlix-ui-pages-010 — D-pad escape hatch: with the caret parked in the search
// field on a spatial host, arrow keys never reach the grid (the spatial engine
// yields to the typing target and a remote has no Tab). ArrowDown on the input
// therefore hands focus to the first rendered result card's stretched entry
// link (MediaCard's real focusable point). Enter/submit keeps its existing
// form semantics; modifier chords and the empty-result case leave the key to
// native behavior (page scroll).
function onSearchKeydown(e: KeyboardEvent): void {
    if (keyboardHost || e.key !== 'ArrowDown') {
        return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !showResults.value) {
        return;
    }
    const first = rootRef.value?.querySelector<HTMLElement>('.media-card__link');
    if (!first) {
        return;
    }
    e.preventDefault();
    first.focus();
}

// S324 — admin ⋯-menu metadata actions (S15's "every MediaCard host" AC; this
// host was the one S15's In-scope list omitted). "Edit metadata" opens the shared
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

// CU-089 (ui__enduser #1): the results grid bound ONLY the admin metadata pair
// — every member-visible card action (Play, details, watchlist, watched) was
// dead on search results, the one surface where members actually hunt for
// something to watch. The handlers mirror BrowsePage's card-action protocol:
// resolve-then-navigate with abort-supersede for Play, store-state toasts for
// the self-toggled card actions, and the admin PosterPicker/Remove modals for
// the ⋯-menu's remaining commands.
function go(name: string, id: string): void {
  void router.push({ name, params: { id } }).catch(() => {});
}

function isAbort(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/**
 * Play a result card (BrowsePage Feature-9 protocol): a movie/episode/audio/
 * image plays as-is; a series/season resolves to the viewer's next-up / resume
 * episode via `resolvePlayable`. S-pages-004 (finding ui-pages-004): the
 * hand-rolled `playController` pin (BrowsePage's idiom cloned here) is replaced
 * by the shared {@link usePlaySupersedator}, so supersede has ONE implementation
 * across Browse / Library / Search / Explore / Recommendations / WatchHistory.
 * A rapid second Play still supersedes the first — `begin()` aborts the older
 * attempt at the wire and the `stale()` guard discards a late arrival's
 * navigation — and the composable adds the leg the pin never had: DISPOSE.
 * Leaving the page mid-play aborts the live request without superseding it, so
 * that `AbortError` reaches the `isAbort` arm below (a live path, not defensive
 * theater) and a play can never yank the user onto the player from a page they
 * already left. Nothing playable toasts.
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
    toasts.info(t('library.nothingToPlay'));
  }
}

function onInfo(item: MediaItem): void {
  if (router.hasRoute('media')) go('media', item.id);
  else toasts.info(t('common.detailsUnavailable', { name: item.name }));
}

// The card ALREADY toggled the store optimistically before re-emitting
// (watchlist/mark-watched back-compat relay) — these handlers must NOT toggle
// again, they only report the resulting state (BrowsePage's law, verbatim).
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

const posterPickerOpen = ref(false);
const posterPickerTarget = ref<MediaItem | null>(null);
function onChoosePoster(item: MediaItem): void {
  posterPickerTarget.value = item;
  posterPickerOpen.value = true;
}
function onPosterApplied(updated: MediaItem): void {
  items.value = items.value.map((i) => (i.id === updated.id ? updated : i));
  toasts.success(t('library.posterUpdated', { name: updated.name }));
}

/** R13-05-shape: the item pending removal — non-null arms the shared ConfirmDialog. */
const removeTarget = ref<MediaItem | null>(null);
function onRemove(item: MediaItem): void {
  removeTarget.value = item;
}
async function confirmRemove(): Promise<void> {
  const item = removeTarget.value;
  removeTarget.value = null;
  if (!item) return;
  try {
    const client = new ApiClient({ baseUrl: apiBase.value });
    await client.deleteMediaItem(item.id);
    items.value = items.value.filter((i) => i.id !== item.id);
    toasts.success(t('library.itemRemoved', { name: item.name }));
  } catch (e) {
    toasts.error(t('library.itemRemoveFailed', { name: item.name }), {
      // Wire-error law: catalog copy for registered codes, generic line for
      // raw server text, own message for typed client errors.
      message: wireErrorLine(e, t('library.unknownError'), config?.locale),
    });
  }
}
</script>

<template>
    <div ref="rootRef" class="search-page">
        <header class="search-header">
            <h1 class="search-title">{{ t('search.title') }}</h1>
            <form
                class="search-form"
                @submit.prevent="scheduleSearch"
            >
                <input
                    ref="inputRef"
                    v-model="query"
                    v-focusable="{ group: 'search', order: 0 }"
                    type="search"
                    name="q"
                    dir="auto"
                    :aria-label="t('search.inputLabel')"
                    :placeholder="t('search.inputPlaceholder')"
                    class="search-input"
                    autocomplete="off"
                    :autofocus="keyboardHost"
                    @input="scheduleSearch"
                    @keydown="onSearchKeydown"
                >
                <Button v-focusable="{ group: 'search', order: 1 }" type="submit" variant="solid">
                    {{ t('search.submit') }}
                </Button>
            </form>
        </header>

        <!-- Loading skeleton -->
        <div v-if="loading" class="search-loading">
            <Spinner :label="t('search.searching')" />
        </div>

        <!-- Error state (ui__webux M6: title + description classified via searchErrors.ts) -->
        <EmptyState
            v-else-if="showError"
            icon="alert"
            :title="error?.title ?? t('search.failedTitle')"
            :description="error?.description"
            role="alert">
            <template #actions>
                <Button variant="solid" size="sm" @click="doSearch">{{ t('common.retry') }}</Button>
            </template>
        </EmptyState>

        <!-- No query yet — prompt the user -->
        <EmptyState
            v-else-if="showPrompt"
            icon="search"
            :title="t('search.emptyTitle')"
            :description="t('search.emptyDescription')"
        />

        <!-- No results found -->
        <EmptyState
            v-else-if="showNoResults"
            icon="film"
            :title="t('search.noResultsTitle', { query })"
            :description="t('search.noResultsDescription')"
        />

        <!-- S-ui-once-38 (phlix-ui-once-047): results grouped by kind under
             sticky section headers. The cap notice carries the server total;
             the grids size to their own section (the old pre-sized flat grid
             padded phantom skeleton rows for matches this page never loads). -->
        <template v-else-if="showResults">
            <p v-if="showCapNotice" class="search-cap-notice">{{ capNotice }}</p>
            <section
                v-for="group in resultGroups"
                :key="group.key"
                class="search-section"
                :aria-labelledby="`search-section-${group.key}`"
            >
                <h2 :id="`search-section-${group.key}`" class="search-section__title">
                    {{ group.title }}
                </h2>
                <MediaGrid
                    :items="group.items"
                    :can-match="auth.isAdmin"
                    @play="onPlay"
                    @info="onInfo"
                    @watchlist="onWatchlist"
                    @mark-watched="onMarkWatched"
                    @match="onMatch"
                    @refresh="onMatch"
                    @edit-metadata="onMatch"
                    @explore-data="openInspector"
                    @choose-poster="onChoosePoster"
                    @remove="onRemove"
                />
            </section>
        </template>

        <MetadataMatchModal
            v-if="auth.isAdmin"
            v-model="matchOpen"
            :item="matchTarget"
            @applied="onMatchApplied"
        />

        <ItemDataInspector v-if="auth.isAdmin" v-model="inspectorOpen" :item="inspectorItem" />

        <PosterPicker
            v-if="auth.isAdmin"
            v-model="posterPickerOpen"
            :item="posterPickerTarget"
            @applied="onPosterApplied"
        />

        <ConfirmDialog
            :open="removeTarget !== null"
            :message="removeTarget ? t('browse.removeConfirm', { name: removeTarget.name }) : ''"
            :confirm-label="t('itemActions.remove')"
            danger
            @update:open="(v: boolean) => { if (!v) removeTarget = null; }"
            @confirm="confirmRemove"
        />
    </div>
</template>

<style scoped>
.search-page {
    padding: var(--space-6);
    max-width: var(--content-max-width, 1400px);
    margin: 0 auto;
}

.search-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    margin-bottom: var(--space-8);
}

.search-title {
    font-family: var(--font-display);
    font-size: var(--text-3xl);
    font-weight: var(--font-bold);
    color: var(--text);
    margin: 0;
}

.search-form {
    display: flex;
    gap: var(--space-3);
    align-items: center;
}

.search-input {
    flex: 1;
    height: 2.75rem;
    padding: 0 var(--space-4);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface-1);
    color: var(--text);
    font-family: var(--font-sans);
    font-size: var(--text-base);
    transition: border-color 0.15s, box-shadow 0.15s;
    outline: none;
}

.search-input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-alpha);
}

.search-input::placeholder {
    color: var(--text-muted);
}

/* Hide the native search clear button */
.search-input::-webkit-search-cancel-button {
    -webkit-appearance: none;
}

.search-loading {
    display: flex;
    justify-content: center;
    padding: var(--space-12) 0;
}

/* ui__webux M5 — the cap line sits directly above the grid it qualifies. */
.search-cap-notice {
    margin: 0 0 var(--space-4);
    font-size: var(--text-sm);
    color: var(--text-muted);
}

/* S-ui-once-38 — grouped results: section rhythm + sticky kind header. The
   offset/z-index idiom mirrors FilterBar's sticky row (top 8, z 10) so titles
   park under the z-50 shell bar. */
.search-section {
    margin-bottom: var(--space-8);
}
.search-section:last-child {
    margin-bottom: 0;
}
.search-section__title {
    position: sticky;
    top: var(--space-2, 8px);
    z-index: 10;
    margin: 0 0 var(--space-4);
    font-family: var(--font-display);
    font-size: var(--text-xl);
    font-weight: var(--font-semibold);
    color: var(--text);
    background: var(--surface-glass-strong);
    border-radius: var(--radius-md);
    padding: var(--space-2) var(--space-3);
}
</style>
