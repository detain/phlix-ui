<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * WatchHistoryPage — shows the user's watch history grouped by date.
 * Route: /app/history
 * Reads GET /api/v1/me/history. A host that does not register that alias twin
 * (a 404-class miss, and ONLY that) is re-read from GET
 * /api/v1/users/me/history — the canonical path phlix-server serves from the
 * same handler with the same row shape (WebPortalRouter:394 + :399). Every
 * other failure surfaces as itself; see load().
 */
import { onMounted, computed, ref, watch, inject } from 'vue';
import { useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { useMessages } from '../composables/useMessages';
import { ApiClient, ApiError } from '../api/client';
import type { ApiClient as ApiClientType } from '../api/client';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import Button from '../components/ui/Button.vue';
import Icon from '../components/Icon.vue';
import { useToastStore } from '../stores/useToastStore';
import { useProfileStore } from '../stores/useProfileStore';
import { resolvePlayable } from '../composables/useResolvePlayable';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import { usePlaySupersedator } from '../composables/usePlaySupersedator';
import { usePlayerStore } from '../stores/usePlayerStore';
import type { MediaItem } from '../types/media-item';
import { mediaTypeIcon } from '../utils/mediaTypeIcon';

const props = withDefaults(
  // fedev m6: the generic-typed form every other SFC in the file set uses —
  // the runtime object form was the only one among the pages. `client` is an
  // optional API client for testing: when provided it is used instead of a
  // freshly built ApiClient, same pattern as the other pages.
  defineProps<{ client?: ApiClientType | null }>(),
  { client: null },
);

const router = useRouter();
const injectedClient = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();
const toasts = useToastStore();
const { t } = useMessages();
const player = usePlayerStore();
const supersede = usePlaySupersedator();
// Locale seam for the wire-error classifier (same idiom as BrowsePage/SearchPage).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
// phlix-ui-pages-34 composes WITH the S-ui-pages-07 play supersede, it does
// not merge into it: the list pager runs on its OWN control, so pressing
// "load more" can never abort a Play resolve in flight (that would break the
// phlix-ui-pages-032 contract) and a late card click can never abort a page.
// Each seam cancels only its own kind — both under the same begin()/stale()
// /dispose-aborts discipline the shared composable carries.
const loadControl = usePlaySupersedator();
const profiles = useProfileStore();

/** Returns the provided client prop or creates a new ApiClient from the injected apiBase. */
function getClient(): ApiClient {
  if (props.client) return props.client;
  return new ApiClient({ baseUrl: injectedClient.value });
}

interface HistoryItem {
  id: string;
  media: MediaItem;
  progress: number; // 0.0 - 1.0
  updated_at: string; // ISO 8601
}

interface GroupedHistory {
  date: string; // YYYY-MM-DD formatted for display
  items: HistoryItem[];
}

const allItems = ref<HistoryItem[]>([]);
const loading = ref(false);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title.
 * S-pages-023 (ui-pages-029): was the module-scope const
 * `WATCH_HISTORY_LOAD_ERROR`, whose English built at import and froze the
 * locale with it — a computed re-reads the catalog every render. */
const loadErrorTitle = computed(() => t('history.loadErrorTitle'));
const error = ref<string | null>(null);

/**
 * phlix-ui-pages-046: the history route serves a bounded RAW-ROW page. The
 * server clamps `limit` to PageLimit::MAX = 100 (WebPortalRouter
 * ::getWatchHistory + Http/Request::queryPageSize — the finding's suggested
 * "e.g. 200" is impossible on the wire: it would silently arrive as 100 rows
 * while a 200-advance would skip half the next window), and the response
 * echoes NO total. The pager therefore steps by the REQUESTED raw page size
 * and treats only a page that adds nothing new as the end (see loadMore).
 */
const HISTORY_PAGE_SIZE = 100;
/** Raw rows consumed from the server so far — advances by HISTORY_PAGE_SIZE
 *  per FETCHED page, never by rendered-item count: server-side pruning
 *  (deleted media, rating cap) can shorten a full raw page, and stepping by
 *  the display count would then re-offer or skip rows. */
let nextOffset = 0;
const loadingMore = ref(false);
/** Load-more failure keeps the shown rows and the offset (the
 *  MusicLibraryPage page-failure law): this ref renders the error NEXT TO
 *  the pager instead of replacing the list with the first-load error state. */
const moreError = ref<string | null>(null);
/** True once a fetched page added NOTHING new — the only exhaustion signal
 *  the total-less wire can carry honestly without losing rows (loadMore
 *  docblock), at the cost of one cheap empty GET at the true end. */
const exhausted = ref(false);
/** Ids already rendered — offset paging can re-offer a row whose
 *  last_watched_at moved between requests (or a legacy server that ignores
 *  offset and returns the same set); a repeated row must never render twice. */
const seenIds = new Set<string>();
/** Which endpoint the active page-run reads — decided once per load()
 *  (history first, the 404-class canonical-path re-read only after a 404)
 *  and REUSED by every load-more so a page 2 cannot silently switch endpoints
 *  and re-number the offsets. */
let pageSource: 'history' | 'history-canonical' | null = null;

/** Group history items by date string (YYYY-MM-DD). */
const groupedHistory = computed<GroupedHistory[]>(() => {
  const map = new Map<string, HistoryItem[]>();
  for (const item of allItems.value) {
    const d = new Date(item.updated_at);
    const dateStr = d.toISOString().split('T')[0];
    if (!map.has(dateStr)) map.set(dateStr, []);
    map.get(dateStr)!.push(item);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a)) // newest first
    .map(([date, items]) => ({ date, items }));
});

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateStr === today.toISOString().split('T')[0]) return 'Today';
  if (dateStr === yesterday.toISOString().split('T')[0]) return 'Yesterday';

  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

/**
 * Fetch one raw page of the ACTIVE listing ({@link pageSource}) at `offset`.
 * limit/offset ride the wire as ApiClient.get's string params map, and the
 * attempt signal reaches the fetch layer so supersede/dispose can cancel it
 * — the same three-arg call shape the play path uses.
 *
 * ui-once-007: both legs read the history family. The ghost progress fallback
 * is gone — that route exists in no server manifest, no hub golden and no
 * contracts export, so every history-leg failure used to convert into a
 * guaranteed-404 second request whose ApiError replaced the true cause in
 * `error.value`. The canonical leg below is the same server handler on its
 * registered canonical path (WebPortalRouter registers getWatchHistory on
 * both), so the rows are the identical HistoryItem shape — no mapping needed.
 */
async function fetchPage(offset: number, signal?: AbortSignal): Promise<HistoryItem[]> {
  const client = getClient();
  const params = { limit: String(HISTORY_PAGE_SIZE), offset: String(offset) };

  if (pageSource === 'history-canonical') {
    // 404-class fallback leg (decided by load(), reused by every load-more).
    const data = await client.get<{ items: HistoryItem[] }>(
      '/api/v1/users/me/history',
      params,
      signal,
    );
    return data.items ?? [];
  }

  // Dedicated history endpoint (the pageSource default chosen by load()).
  const data = await client.get<{ items: HistoryItem[] }>(
    '/api/v1/me/history',
    params,
    signal,
  );
  return data.items ?? [];
}

/** Merge one page into the list: advance the RAW window by the requested
 *  page size (whatever the server chose to render), dedupe by id, and let a
 *  page that adds NOTHING new mark the end. */
function appendPage(page: HistoryItem[]): void {
  nextOffset += HISTORY_PAGE_SIZE;
  const fresh = page.filter((item) => !seenIds.has(item.id));
  for (const item of fresh) seenIds.add(item.id);
  if (fresh.length > 0) allItems.value = [...allItems.value, ...fresh];
  if (fresh.length === 0) exhausted.value = true;
}

/**
 * First page / full reset: drop everything — rows, dedupe set, offset,
 * exhaustion — and re-read at offset 0 under the history-first, 404-class
 * canonical-path-fallback law (ui-once-007). Mount, retry and profile swaps
 * all come through here, so reset semantics live in exactly one place.
 * One supersede attempt covers both endpoint legs: a newer load() aborts the
 * whole old attempt at the wire and its late arrival writes nothing.
 */
async function load(): Promise<void> {
  const attempt = loadControl.begin();
  loading.value = true;
  error.value = null;
  moreError.value = null;
  allItems.value = [];
  seenIds.clear();
  exhausted.value = false;
  nextOffset = 0;
  pageSource = null;
  try {
    let page: HistoryItem[];
    // Try the dedicated history endpoint first
    pageSource = 'history';
    let historyError: unknown = null;
    try {
      page = await fetchPage(0, attempt.signal);
    } catch (e) {
      if (attempt.stale() || isAbort(e)) return;
      if (!is404(e)) {
        // ui-once-007: the fallback is a ROUTE-MISSING recovery, not a
        // general retry. Anything that is not a 404-class answer (offline,
        // timeout, 5xx) is the real cause and reaches the card directly —
        // the old blanket catch re-fetched the ghost /me/progress route,
        // whose guaranteed-404 ApiError replaced that cause in error.value.
        throw e;
      }
      // 404-class miss on the alias twin: re-read the canonical path the same
      // server handler serves, keeping the history-leg cause for the card.
      historyError = e;
      pageSource = 'history-canonical';
      try {
        page = await fetchPage(0, attempt.signal);
      } catch (e2) {
        // The canonical leg failed too: report the ORIGINAL history-leg
        // failure (its classification survives in error.value), not the
        // second leg's noise.
        throw historyError ?? e2;
      }
    }
    if (attempt.stale()) return;
    appendPage(page);
  } catch (e) {
    if (attempt.stale() || isAbort(e)) return;
    error.value = wireErrorLine(e, loadErrorTitle.value, config?.locale);
  } finally {
    // Generation-gated clear (MusicLibraryPage law): a superseded attempt
    // never takes the NEWER load's skeleton down mid-flight.
    if (!attempt.stale()) loading.value = false;
  }
}

/**
 * Append the next page — the finding's "load more". Two wire realities
 * shape the exhaustion rule (both read off phlix-server
 * WebPortalRouter::getWatchHistory): the route echoes no total, and its
 * deleted-media/rating-cap pruning means a page SHORTER than the limit does
 * NOT prove the end — stopping there would recreate the silent truncation
 * this step cures, just with a new cap. The only honest client-side end
 * signal is a page that adds nothing new: raw-offset stepping makes rows
 * provably visited-once, so repeats can only mean the data ran out (or a
 * legacy server ignored the paging params — same convergence). Cost: one
 * cheap empty GET when the user clicks past the final partial page.
 */
async function loadMore(): Promise<void> {
  if (loading.value || loadingMore.value || exhausted.value) return;
  const attempt = loadControl.begin();
  loadingMore.value = true;
  moreError.value = null;
  try {
    const page = await fetchPage(nextOffset, attempt.signal);
    if (attempt.stale()) return;
    appendPage(page);
  } catch (e) {
    if (attempt.stale() || isAbort(e)) return;
    // Page-failure policy: keep the rows AND the offset — the control below
    // then retries the exact window that failed, never a skipped one.
    moreError.value = wireErrorLine(e, 'Couldn’t load more history', config?.locale);
  } finally {
    if (!attempt.stale()) loadingMore.value = false;
  }
}

// --- card actions ------------------------------------------------------------
function go(name: string, id: string): void {
  router?.push({ name, params: { id } }).catch(() => {});
}

function isAbort(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/**
 * ui-once-007 — the fallback trigger: a 404-class answer is the only proof
 * the ROUTE IS MISSING (an old host without the /api/v1/me/history alias
 * twin). ApiError carries the HTTP status; a bare 404 TypeError is what a
 * hand-rolled fetch wrapper surfaces for the same miss. Anything else —
 * NetworkError, TimeoutError, 5xx — is a transient or server-side cause and
 * must reach the card unmasksed, never behind a second request.
 */
function is404(e: unknown): boolean {
  if (e instanceof ApiError) return e.status === 404;
  return e instanceof TypeError && e.message.includes('404');
}

/**
 * Play a row (phlix-ui-pages-032): a series resolve may still be in flight when
 * a second card is pressed, so begin() aborts the previous attempt at the wire
 * and the stale() guard before navigation discards any late arrival — a superseded
 * A can never navigate after B won. The isAbort arm is a live path: leaving the
 * page mid-play aborts the request without superseding it (usePlaySupersedator's
 * dispose leg), so the AbortError it raises is swallowed here rather than
 * toast-noise onto the page the user already left. S-ui-pages-08 (phlix-ui-pages-048):
 * a THROWN resolve is not "nothing to play" — it surfaces as an error-classified
 * toast via `wireErrorLine`; only the empty/null resolution keeps the info copy.
 */
async function onPlay(item: MediaItem): Promise<void> {
  const attempt = supersede.begin();
  try {
    const client = getClient();
    const resolved = await resolvePlayable(
      client,
      injectedClient.value,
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
    toasts.error(wireErrorLine(e, t('library.unknownError'), config?.locale));
  }
}

function onInfo(item: MediaItem): void {
  if (router?.hasRoute('media')) go('media', item.id);
  else toasts.info(t('common.detailsUnavailable', { name: item.name }));
}

/**
 * S-ui-pages-44 — the meta-line runtime label: catalog `history.minutesWatched`
 * puts a space before the unit and runs the plural machinery (EN surface form is
 * invariant; the bundles localize). Runtime is nullable — the template's v-if
 * guards every visible call, the null arm exists only for the type.
 */
function runtimeMinutesLabel(runtime: number | null): string {
  if (runtime == null) return '';
  return t('history.minutesWatched', { minutes: runtime, count: runtime });
}

function retry(): void {
  void load();
}

onMounted(() => {
  void load();
});

// S82 — watch history is scoped server-side to the ACTIVE PROFILE (S79-S81: the
// profile claim in the JWT filters /me/history and /me/progress). On a real
// profile swap (`epoch` bumps only on id→different-id, see useProfileStore) the
// list drops and refetches under the new token — the old profile's rows must not
// linger.
watch(
  () => profiles.epoch,
  () => {
    allItems.value = [];
    void load();
  },
);
</script>

<template>
  <div class="history-page">
    <div class="history-header">
      <h1 class="history-title">Watch history</h1>
    </div>

    <Spinner v-if="loading && allItems.length === 0" label="Loading watch history" />

    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="loadErrorTitle"
      :description="error && error !== loadErrorTitle ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="retry">Retry</Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="!loading && allItems.length === 0"
      icon="film"
      title="No watch history yet"
      description="Titles you watch will appear here so you can easily pick up where you left off."
    />

    <div v-else class="history-groups">
      <section
        v-for="group in groupedHistory"
        :key="group.date"
        class="history-group"
      >
        <h2 class="history-group__date">{{ formatDate(group.date) }}</h2>
        <div class="history-group__items">
          <article
            v-for="historyItem in group.items"
            :key="historyItem.id"
            class="history-item"
          >
            <!-- M-UI-11 [review ui__seceng] sink census: the literal relative
                 `/app/media/` prefix pins the scheme, so the wire media.id can
                 never introduce javascript:/data: — explicitly trusted. -->
            <a
              :href="`/app/media/${historyItem.media.id}`"
              class="history-item__poster"
              :aria-label="historyItem.media.name"
            >
              <img
                v-if="historyItem.media.poster_url"
                :src="imgSrc(historyItem.media.poster_url)"
                :alt="historyItem.media.name"
                loading="lazy"
                decoding="async"
              />
              <div v-else class="history-item__fallback">
                <Icon :name="mediaTypeIcon(historyItem.media.type)" />
              </div>
              <!-- Progress bar -->
              <div
                v-if="historyItem.progress > 0"
                class="history-item__progress"
                role="progressbar"
                :aria-valuenow="Math.round(historyItem.progress * 100)"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <i :style="{ width: `${historyItem.progress * 100}%` }" />
              </div>
            </a>
            <div class="history-item__info">
              <h3 class="history-item__title">{{ historyItem.media.name }}</h3>
              <p class="history-item__meta numeric">
                <template v-if="historyItem.media.year">{{ historyItem.media.year }}</template>
                <template v-if="historyItem.media.year && historyItem.media.runtime"> · </template>
                <template v-if="historyItem.media.runtime">{{ runtimeMinutesLabel(historyItem.media.runtime) }}</template>
              </p>
              <div class="history-item__actions">
                <button
                  type="button"
                  class="history-item__btn"
                  :aria-label="`Play ${historyItem.media.name}`"
                  @click.prevent="onPlay(historyItem.media)"
                >
                  <Icon name="play" />
                </button>
                <button
                  type="button"
                  class="history-item__btn"
                  :aria-label="`Info for ${historyItem.media.name}`"
                  @click.prevent="onInfo(historyItem.media)"
                >
                  <Icon name="info" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- phlix-ui-pages-046: load-more pager. Copy here is literal English
           to match this page's template posture (every string above is a
           literal — partial i18n adoption); ZERO new i18n keys minted. -->
      <div class="history-pager">
        <Spinner v-if="loadingMore" label="Loading more" />
        <template v-else-if="!exhausted">
          <p v-if="moreError" class="history-pager__error">{{ moreError }}</p>
          <Button variant="outline" size="sm" @click="loadMore">Load more</Button>
        </template>
        <p v-else class="history-pager__done">No more history to load.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.history-page {
  padding: var(--space-6);
  max-width: none;
  margin: 0 auto;
}

.history-header {
  margin-bottom: var(--space-6);
}

.history-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--fw-semibold);
  letter-spacing: var(--tracking-snug);
  color: var(--text);
}

.history-groups {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.history-group__date {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: var(--fw-semibold);
  color: var(--text);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--border-subtle);
}

.history-group__items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: var(--space-5) var(--space-4);
}

.history-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.history-item__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--surface-2);
  display: block;
  text-decoration: none;
}

.history-item__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.history-item__fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--text-subtle);
  font-size: 2rem;
}

.history-item__progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.22);
}

.history-item__progress > i {
  display: block;
  height: 100%;
  background: var(--accent);
  border-radius: inherit;
}

.history-item__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 var(--space-1);
}

.history-item__title {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: var(--fw-medium);
  letter-spacing: var(--tracking-snug);
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-item__meta {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}

.history-item__actions {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-1);
}

.history-item__btn {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-full);
  background: var(--surface-2);
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.history-item__btn:hover {
  background: var(--accent);
  color: var(--accent-contrast);
}

/* phlix-ui-pages-046 pager seam. --error is the DEFINED theme token
   (--danger/--red-400 are undefined-token folklore flagged by the design
   review — not copied here). */
.history-pager {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-top: var(--space-2);
}

.history-pager__error {
  font-size: var(--text-sm);
  color: var(--error);
  margin: 0;
}

.history-pager__done {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}
</style>
