<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * PlayerPage (R3.9) — route container for `/app/player/:id`, the final R3 step.
 *
 * Wires the redesigned <Player> (R3.1–R3.8) to the real backend + the singleton
 * usePlayerStore:
 *  - resolves the playable URL (the deterministic direct-stream /media/:id/stream
 *    endpoint) and supplies a SYNCHRONOUS `streamUrlFor` resolver so the player's
 *    up-next auto-advance threads a fresh URL into usePlayerStore.next();
 *  - reads GET /api/v1/media/:id/playback-info for intro/outro skip markers + chapter
 *    ticks (best-effort enrichment — absent markers just disable those affordances);
 *  - builds a genre-scoped "up next" queue (usePlayerStore.setQueue) so the R3.8
 *    up-next card + autoplay actually have something to advance to;
 *  - handles `play-next` by navigating the route to the new id (URL stays correct;
 *    the id watch re-loads the title + a fresh queue);
 *  - supplies the Player's hub-relay load-a-new-title contract: a default
 *    `resolvePendingMedia` (fetch the bare id by detail route) plus a visible
 *    `@pending-media` prompt for a command that cannot be resolved, which consumes
 *    the store slot so it can never resurface on a later mount (S-player-024);
 *  - hands playback off to the persistent <MiniPlayer> on route-leave
 *    (store.showMiniPlayer()) and reclaims it on enter/reload (store.hideMiniPlayer()),
 *    so audio/video continues across navigation and expanding the dock returns here;
 *  - paints a poster-derived ambient backdrop + loading / error / skeleton states.
 *
 * Resume restoration + the mkv/hevc transcode notice live INSIDE <Player> (R3.8);
 * this page just feeds it real data. Deep-links work and re-fetch when the id changes.
 */
import { ref, computed, inject, onMounted, watch, onBeforeUnmount, nextTick } from 'vue';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router';
import type { MediaItem } from '../types/media-item';
import { ApiClient, ApiError } from '../api/client';
import { useMediaApiBase, useMediaDirectBase } from '../composables/useApiBase';
import { useMessages } from '../composables/useMessages';
import { useImageSrc } from '../composables/useImageSrc';
import { buildMediaUrl } from '../api/media-query';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { usePlayerUiStore } from '../stores/usePlayerUiStore';
import { playbackBlockingMessage, mediaLoadErrorMessage } from './playerErrors';
import type { PhlixAppConfig } from '../app/types';
import Player from '../components/Player.vue';
import type { Chapter } from '../components/player/Scrubber.vue';
import { parsePlaybackAudioTracks, isStreamAuthRecoverableMediaError, type PlaybackAudioTrack, type TimeMarker } from '../components/player/playback';
import { parseSubtitleTracks, type SubtitleTrack } from '../components/player/transcode';
import { hasSeasonRows } from '../components/series-grouping';
import { orderEpisodesForPlayback, previousEpisode, nextEpisode } from '../components/player/episode-order';
import EmptyState from '../components/ui/EmptyState.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import Modal from '../components/ui/Modal.vue';
import { usePageTitle } from '../composables/usePageTitle';
import { preblurImage } from './ambientBackdrop';
// Stale-while-revalidate item cache (UI-2.1, U-N2) — the SAME module-level singleton the
// MediaDetailPage uses, so a browse→detail→player→back round trip reuses one cached item
// within the 60s TTL instead of re-fetching /media/:id on every visit.
import {
  getMediaItemCacheEntry,
  isMediaItemCacheFresh,
  cacheMediaItem,
} from '../composables/useMediaItemCache';

interface MediaListResponse {
  items: MediaItem[];
  total: number;
}

/**
 * Per-session cache of the ordered (playback) episode list for a whole series,
 * keyed by the resolved series-root id. Binge navigation (Next, Next, Next…)
 * walks the same series, so once it's fetched + ordered we reuse it and just
 * recompute prev/next from the current id — no parent-hop walk, no root-children
 * fetch, no N season-children fetches per episode click. Module-level so it
 * survives the page's own remount on each player→player route change; lifetime =
 * the SPA session (a small Map, one entry per series watched — bounded by how
 * many distinct series the user opens in a session). */
const seriesEpisodeCache = new Map<string, MediaItem[]>();

/** Server playback-info contract (GET /api/v1/media/:id/playback-info): intro/outro
 *  skip markers + chapter ticks. Times are in seconds. There is NO stream url —
 *  playback uses the deterministic /media/:id/stream endpoint (streamUrlFor). */
interface ServerMarker {
  start_seconds: number;
  end_seconds: number;
}
interface PlaybackInfo {
  intro_marker: ServerMarker | null;
  outro_marker: ServerMarker | null;
  chapters: { start_seconds: number; end_seconds?: number; title?: string | null }[];
  /** The source's audio streams — drives the direct-play audio menu (parsed
   *  leniently via parsePlaybackAudioTracks; absent on older servers). */
  audio_tracks?: unknown;
  /** Embedded text subtitles with SIGNED WebVTT urls usable directly in a
   *  `<track>` — drives direct-play captions (absent on older servers). */
  subtitle_tracks?: unknown;
}

// On the hub this is the relay-proxy base for the selected server, so the
// player's metadata/playback-info fetches hit that paired server inline; on the
// media server it is the app's own base. It is ALSO the byte-stream fallback:
// `streamUrlFor()` uses `directBase || apiBase`, and since S247 the relay
// genuinely serves `/media/{id}/stream` (anchored, Range/206 carried), so a
// server with no reachable public origin direct-plays over the tunnel.
const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();
// The paired server's own public origin on the hub (else ''). The player PREFERS
// to stream media bytes from here directly (native Range) so neither the bytes
// nor their egress cost traverse the hub; when the server advertised no reachable
// URL this is '' and `streamUrlFor()` falls back to the relay, which since S247
// routes the byte stream and carries Range/206. Transcode/HLS always go over
// `apiBase` (the proxy).
const directBase = useMediaDirectBase();
const route = useRoute();
const router = useRouter();
const { t } = useMessages();
// W4: the configured error-catalog locale (config-time, like `messages`).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const player = usePlayerStore();
/** S-player-024 (ui-player-020): the hub-relay `pending_command` slot the Player
 *  watches, and the toast queue the fallback prompt is surfaced through. The
 *  Player owns the load path; this page supplies the resolver it lacks. */
const syncPlay = useSyncPlayStore();
const toasts = useToastStore();
// Per-user favorite/love state (Feature 16). The by-id fetch below resolves the
// MediaDetail — the AUTHORITATIVE source of `user_data` — so the page seeds the
// store from it as soon as the item loads. <Player> also hydrates from
// `props.media` on mount/media-change, but `hydrate` is idempotent (it `set()`s
// the entry keyed by id from the item's `user_data`), so the page seeding the
// SAME item is the source of truth and the Player's redundant re-hydrate is a
// harmless no-op. This guarantees the favorite + Love controls pre-fill from the
// server the moment the player opens.
const userItemData = useUserItemDataStore();
// S34: the shared channel that surfaces the player's theater state to the app
// shell (PhlixApp reads it to gate the chrome-removing `shell--flush`). The
// `@theater` toggle below is the single source of truth; we just mirror it here.
const playerUi = usePlayerUiStore();

const item = ref<MediaItem | null>(null);
const streamUrl = ref('');
/** Root element of this page — carries the CAPTURE-phase media-error listener
 *  (phlix-ui-player-044; template ref below). */
const pageEl = ref<HTMLElement | null>(null);
const chapters = ref<Chapter[]>([]);
const introMarker = ref<TimeMarker | null>(null);
const outroMarker = ref<TimeMarker | null>(null);
/** Playback-info audio_tracks / subtitle_tracks — the Player's direct-play audio
 *  menu + captions sources (empty when the server doesn't send them). */
const playbackAudioTracks = ref<PlaybackAudioTrack[]>([]);
const playbackSubtitleTracks = ref<SubtitleTrack[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const theater = ref(false);
/** P5-S5: AccessScheduled (403) or StreamLimitExceeded (429) — shown in a modal, not the error state. */
const blockingError = ref<string | null>(null);
const blockingErrorVisible = ref(false);
/** Prev/Next episode in the whole-series order (U2) — null for movies or at the
 *  ends of the series. Drives the Player's prev/next-episode buttons. */
const prevEp = ref<MediaItem | null>(null);
const nextEp = ref<MediaItem | null>(null);

const currentId = computed(() => String(route.params.id ?? ''));

/**
 * The id of the title that is ACTUALLY on screen: the page's item once one is loaded,
 * and the route param before that. These are the same thing for every route-driven
 * load, but the S-player-024 relay resolver moves `item` onto a new title with NO
 * navigation, so `currentId` keeps naming the title the user was on. Anything that
 * re-fetches for the LIVE stream (the player-044 URL re-mint) must ask this instead —
 * see {@link onStageMediaError}.
 */
const playingId = computed(() => item.value?.id ?? currentId.value);

// The playing item's title becomes the page title once it loads (and updates on
// up-next advance, since the id watch reloads `item`); until then the route
// default stands.
usePageTitle(() => item.value?.name);

/** Poster-derived ambient backdrop. The url() value is escaped (backslash/quote
 *  escaped, CR/LF stripped) like Scrubber.previewThumbCss so a poster URL containing
 *  `)`/`"` can't break out of the declaration (the R3.2-hardened CSS pattern). */
const ambientPosterUrl = computed(() => imgSrc(item.value?.poster_url) || '');
/** One-time pre-blurred copy of the poster (see ./ambientBackdrop) — when set,
 *  the layer drops its live CSS filter, which is what starved the compositor. */
const ambientPreblurred = ref<string | null>(null);
watch(
  ambientPosterUrl,
  (url) => {
    ambientPreblurred.value = null;
    if (!url) return;
    const aspect = typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
    void preblurImage(url, document, aspect).then((dataUrl) => {
      if (ambientPosterUrl.value === url) ambientPreblurred.value = dataUrl;
    });
  },
  { immediate: true },
);
const ambientStyle = computed(() => {
  const url = ambientPreblurred.value ?? ambientPosterUrl.value;
  if (!url) return undefined;
  const safe = url.replace(/[\\"]/g, '\\$&').replace(/[\r\n]/g, '');
  return { backgroundImage: `url("${safe}")` };
});

let controller: AbortController | null = null;
let disposed = false;
/** phlix-ui-player-044 — ONE signed-URL re-resolve per loaded item; reset in load()
 *  AND when the S-player-024 resolver commits a relayed title — a relay load is a NEW
 *  item without a route change, so it must own its recovery chance too (r1 major). */
let remintAttempted = false;

/**
 * Monotonic id of the newest `load()` run (S172).
 *
 * `load()` does NOT await `applyItem()`, and `applyItem` itself awaits
 * (`loadEpisodeNeighbours`) before it fires the genre fallback — so a whole second
 * `load()` can complete inside that await. The staleness token therefore has to belong to
 * the RUN, captured once when the run starts and carried down (see {@link LoadRun}), not
 * re-read from module scope by each writer: `loadQueue` used to read `controller` at CALL
 * time, which for a resuming superseded run is already the NEW run's controller, so
 * `myController !== controller` compared the new controller with itself and could never
 * trip. Item A's genre rows then landed in item B's up-next queue.
 *
 * Why a counter and not just the controller identity: `load()` sets `controller = null`
 * where `AbortController` is undefined (see below), and in that configuration every
 * `myController !== controller` test degrades to `null !== null` — false — so no run is
 * ever considered superseded AND no request is ever aborted. An integer is immune to that.
 */
let generation = 0;

/**
 * The identity of ONE `load()` run: its generation and its abort controller.
 *
 * Both must travel together. The generation decides whether a write may still commit; the
 * controller is the signal the run's own requests were issued with, so a superseded run
 * keeps cancelling ITS OWN fetches rather than picking up whatever controller happens to
 * be current when it resumes.
 */
interface LoadRun {
  readonly generation: number;
  readonly controller: AbortController | null;
}

/** Whether `run` has been superseded by a newer `load()` — or the page is gone. */
function isStale(run: LoadRun): boolean {
  return disposed || run.generation !== generation;
}

function isAbort(e: unknown): boolean {
  return typeof e === 'object' && e !== null && (e as { name?: string }).name === 'AbortError';
}

/** Direct-stream URL for any media id — synchronous, so the player's up-next advance
 *  (which can't await playback-info) always threads a fresh URL via player.next().
 *
 *  Prefers the server-minted **signed** `stream_url` (`/media/:id/stream?exp&sig`)
 *  when present: `/media/:id/stream` is no longer world-readable and a `<video src>`
 *  can't attach a Bearer header, so a bare path would 401 for SPA sessions (which
 *  hold a localStorage token, not a cookie). Only the single-item detail shape
 *  carries `stream_url`; queue/up-next rows (from the list endpoint) fall back to
 *  the bare path, which is fine because advancing navigates the route and re-fetches
 *  the detail (and thus a fresh signed URL) before that item actually plays. The
 *  signed path is root-relative, so prefix a base for cross-origin hosts.
 *
 *  On the hub the signed path is prefixed with the paired server's OWN public
 *  origin (`directBase`) so the `<video>` streams the bytes straight from the
 *  server with native Range. The signature authenticates the request cross-origin
 *  (no cookie needed). On the media server `directBase` is '' so this is unchanged
 *  (the page origin serves the bytes).
 *
 *  ## The fallback is the relay, and since S247 it WORKS
 *
 *  If the server reported no reachable origin, `directBase` is '' and the `||`
 *  falls through to `apiBase` — the relay-proxy base
 *  (`{hub}/api/v1/servers/{id}/proxy`). That was always what this line did; the
 *  docblock used to claim the opposite ("the relay proxy does not route
 *  /media/:id/stream"), which was wrong about the hub and made the real
 *  behavior invisible. S247 made it correct AND deliberate: the hub admits
 *  `/media/{id}/stream` as an anchored pattern, forwards `Range` verbatim,
 *  returns the server's `206` + `Content-Range` untouched, and answers a HEAD
 *  probe with the real `Content-Length` and no body — so a server with no
 *  reachable public URL can direct-play, seek included.
 *
 *  ⚠ DIRECT-FIRST IS LOAD-BEARING. Relaying moves every byte onto the hub, so
 *  the ordering of this `||` is a bandwidth decision, not a style choice: when a
 *  reachable origin exists it must be used. Pinned by
 *  `PlayerPage.test.ts` ("prefers the direct base…" / "falls back to the relay
 *  base…"), so flipping the operands reddens a named test.
 *
 *  An unreachable-but-advertised origin still surfaces as a `<video>` error that
 *  flips the player to an HLS transcode over the proxy (see
 *  Player.onVideoError). */
function streamUrlFor(m: MediaItem): string {
  const base = directBase.value || apiBase.value;
  if (m.stream_url) {
    return /^https?:\/\//.test(m.stream_url) ? m.stream_url : `${base}${m.stream_url}`;
  }
  return `${base}/media/${encodeURIComponent(m.id)}/stream`;
}

/** Map a server marker ({start_seconds,end_seconds}) to a client TimeMarker, or null. */
function toMarker(m: ServerMarker | null | undefined): TimeMarker | null {
  return m ? { start: m.start_seconds, end: m.end_seconds } : null;
}

/** The ONE definition of "this item is an episode", shared by `applyItem` (which decides
 *  whether to await the authoritative episode-ordered path) and `loadEpisodeNeighbours`
 *  (which decides whether to resolve neighbours at all). These two MUST agree: if
 *  `applyItem` used a narrower test it would skip the episode path for an item
 *  `loadEpisodeNeighbours` would happily have handled, and — since S12 removed the
 *  duplicate cache lookup from `loadQueue` — such an item would silently fall through to
 *  the genre-similar queue instead of the next episode.
 *
 *  `episode_number` alone is NOT sufficient: the server shapes it from `metadata.episode`
 *  and emits null whenever the scanner/provider parsed no episode number
 *  (phlix-server `MediaItemShaper.php:279`), while `type` comes from the DB enum
 *  independently. `series-grouping.episodesOf()` uses this same union, so such rows DO
 *  appear in the ordered playback list. */
function isEpisodeItem(m: MediaItem): boolean {
  return m.type === 'episode' || (m.episode_number ?? null) !== null;
}

/** Genre-similar "up next" fallback queue for MOVIES — and for an episode ONLY when
 *  the awaited episode-ordered path (loadEpisodeNeighbours, run first in applyItem)
 *  resolved NO next neighbour (last episode / cache miss / failed series-tree fetch).
 *  The episode-ordered queue is the authoritative writer; this runs afterwards/otherwise
 *  so the two never race. Non-fatal: a missing queue just disables up-next.
 *
 *  `run` is the identity of the `applyItem` run that asked for this queue — NOT whatever
 *  is current when this function is entered (S172). Reading the controller at call time
 *  was the bug: a superseded run resuming from `await loadEpisodeNeighbours` picked up the
 *  NEW run's controller and so compared it with itself, never tripping, and wrote the old
 *  item's rows into the new item's queue. */
async function loadQueue(client: ApiClient, base: MediaItem, run: LoadRun): Promise<void> {
  const stale = () => isStale(run);

  // Genre-scoped fallback queue (movies, or an episode with no resolved next neighbour).
  const genre = base.genres?.[0];
  if (!genre) {
    player.setQueue([]);
    return;
  }
  try {
    const url = buildMediaUrl(apiBase.value, { genres: [genre], limit: 13, sort: 'rating', order: 'desc' });
    const res = await client.get<MediaListResponse>(url, undefined, run.controller?.signal);
    if (stale()) return;
    player.setQueue((res.items ?? []).filter((m) => m.id !== base.id).slice(0, 12));
  } catch (e) {
    if (stale() || isAbort(e)) return;
    player.setQueue([]); // a missing up-next list is non-fatal
  }
}

/** Fetch a parent's direct children (seasons/episodes), high limit so a full
 *  series arrives in one page — mirrors MediaDetailPage.fetchChildren. */
async function fetchChildren(client: ApiClient, parentId: string, signal?: AbortSignal): Promise<MediaItem[]> {
  const url = buildMediaUrl(apiBase.value, { parentId, limit: 100, sort: 'name', order: 'asc' });
  const res = await client.get<MediaListResponse>(url, undefined, signal);
  return res.items ?? [];
}

/** Walk parent_id up from an episode to its series root (episode → season →
 *  series). Best-effort: returns the highest ancestor reached (or the item
 *  itself) so a partial chain still yields a usable grouping root. Bounded to a
 *  few hops to avoid a pathological cycle. */
async function resolveSeriesRoot(client: ApiClient, item: MediaItem, signal?: AbortSignal): Promise<MediaItem> {
  let node = item;
  for (let hops = 0; hops < 4 && node.parent_id; hops += 1) {
    const res = await client.get<{ item: MediaItem }>(
      `/api/v1/media/${encodeURIComponent(node.parent_id)}`,
      undefined,
      signal,
    );
    const parent = res.item;
    if (!parent) break;
    node = parent;
    if (parent.type === 'series') break;
  }
  return node;
}

/** Set the prev/next refs AND seed the up-next queue from an already-ordered
 *  whole-series playback list. Seeding the queue HERE (rather than in a separate,
 *  racing writer) makes the episode-ordered list the single authoritative source
 *  for both the fresh-fetch and the binge cache-hit paths; the genre fallback in
 *  loadQueue only runs when this resolves NO next episode. */
function applyNeighbours(ordered: MediaItem[], currentEpId: string): void {
  prevEp.value = previousEpisode(ordered, currentEpId);
  nextEp.value = nextEpisode(ordered, currentEpId);
  // UI-0.7: the up-next queue is the remaining episodes AFTER the current one, in
  // playback order. When empty (last episode) we leave the queue untouched so the
  // genre fallback that applyItem fires can populate it.
  const idx = ordered.findIndex((e) => e.id === currentEpId);
  const remaining = idx >= 0 ? ordered.slice(idx + 1) : [];
  if (remaining.length) player.setQueue(remaining);
}

/** Find a cached ordered playback list that already contains `episodeId`, or
 *  null. Binge nav stays within one series, so the next sibling is almost always
 *  in a list we fetched a click ago — a cache hit skips ALL series-tree fetches. */
function cachedOrderedFor(episodeId: string): MediaItem[] | null {
  for (const ordered of seriesEpisodeCache.values()) {
    if (ordered.some((e) => e.id === episodeId)) return ordered;
  }
  return null;
}

/** Build the whole-series ordered episode list and resolve the prev/next
 *  neighbours of the currently-playing episode (U2). Non-fatal: any failure just
 *  leaves the buttons hidden. Only runs for episode content; movies clear them.
 *  Caches the ordered list per series-root id so repeated (binge) navigation
 *  within the same series reuses it and skips the parent-hop walk + children
 *  fetches entirely (Finding 1). Uses the PLAYBACK ordering (numbered seasons
 *  only; Specials excluded from the auto-advance chain — Finding 2). */
async function loadEpisodeNeighbours(client: ApiClient, base: MediaItem, run: LoadRun): Promise<void> {
  prevEp.value = null;
  nextEp.value = null;
  if (!isEpisodeItem(base)) return;
  // Cache hit: this episode is already in a fetched series order — just recompute
  // prev/next, no fetches.
  const cached = cachedOrderedFor(base.id);
  if (cached) {
    applyNeighbours(cached, base.id);
    return;
  }
  // S172: the run's own token, not the current one — see loadQueue.
  const stale = () => isStale(run);
  try {
    const root = await resolveSeriesRoot(client, base, run.controller?.signal);
    if (stale()) return;
    let children = await fetchChildren(client, root.id, run.controller?.signal);
    if (stale()) return;
    // Flatten season-container rows to their episodes (uniform season grouping).
    if (hasSeasonRows(children)) {
      const seasonRows = children.filter((c) => c.type === 'season');
      const lists = await Promise.all(
        seasonRows.map((s) => fetchChildren(client, s.id, run.controller?.signal).catch(() => [] as MediaItem[])),
      );
      if (stale()) return;
      children = [...children.filter((c) => c.type !== 'season'), ...lists.flat()];
    }
    const ordered = orderEpisodesForPlayback(children);
    if (ordered.length) seriesEpisodeCache.set(root.id, ordered);
    // Sets prev/next AND seeds the authoritative episode-ordered up-next queue.
    applyNeighbours(ordered, base.id);
  } catch (e) {
    if (stale() || isAbort(e)) return;
    prevEp.value = null;
    nextEp.value = null;
  }
}

/**
 * Drop every piece of PER-TITLE chrome the page binds to `<Player>`: chapters, the
 * intro/outro markers, the direct-play audio/subtitle track lists and the prev/next
 * episode neighbours. `load()` clears them before a route fetch so a new title can
 * never be presented with the title the user just left; the S-player-024 relay
 * resolver needs the identical reset (it moves the page onto a title with NO route
 * change, so none of `load()`'s resets run for it).
 *
 * The up-next queue is deliberately NOT part of this: `load()` never cleared it
 * either (its writers — `applyNeighbours` / `loadQueue` — own it), so a caller that
 * wants it gone says so explicitly.
 */
function clearItemChrome(): void {
  chapters.value = [];
  introMarker.value = null;
  outroMarker.value = null;
  playbackAudioTracks.value = [];
  playbackSubtitleTracks.value = [];
  prevEp.value = null;
  nextEp.value = null;
}

/**
 * Best-effort per-title chrome fetch — chapters, the intro/outro markers and the
 * direct-play audio/subtitle track lists — from `GET /api/v1/media/:id/playback-info`.
 *
 * Two callers, and they MUST stay in step: `load()` fires it alongside the item fetch,
 * and the S-player-024 relay resolver fires it for the title it just moved the page
 * onto. That second call site is the whole point of extracting it — a relayed title
 * that never asked for its own chrome would keep showing the previous title's chapter
 * list and skip-intro seconds (the r1 minor). A failure degrades to empty chrome (no
 * skip buttons, no chapter ticks), exactly as on the route path; the S172 `run` token
 * keeps a superseded fetch from writing over the item the user is on.
 */
function loadChrome(client: ApiClient, id: string, run: LoadRun): void {
  client
    .get<PlaybackInfo>(`/api/v1/media/${encodeURIComponent(id)}/playback-info`, undefined, run.controller?.signal)
    .then((info) => {
      // S172: a superseded run's markers/chapters/tracks belong to the item the user left,
      // and this `.then` outlives its run exactly like the queue writers do.
      if (isStale(run)) return;
      chapters.value = (info?.chapters ?? []).map((c) => ({ start: c.start_seconds, end: c.end_seconds, title: c.title ?? undefined }));
      introMarker.value = toMarker(info?.intro_marker);
      outroMarker.value = toMarker(info?.outro_marker);
      playbackAudioTracks.value = parsePlaybackAudioTracks(info?.audio_tracks);
      playbackSubtitleTracks.value = parseSubtitleTracks(info?.subtitle_tracks);
    })
    .catch(() => null);
}

async function load(): Promise<void> {
  const id = currentId.value;
  controller?.abort();
  controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  // S172: claim a new generation and carry THIS run's identity into every async writer, so
  // a run that is superseded while awaiting cannot commit an item, its neighbours or its
  // up-next queue over the newer item's.
  generation += 1;
  const run: LoadRun = { generation, controller };
  remintAttempted = false; // fresh item (or retry) gets its own one-shot recovery chance
  loading.value = true;
  error.value = null;
  clearItemChrome();
  player.hideMiniPlayer(); // the full player owns playback while we're on this route
  if (!id) {
    error.value = t('common.missingMediaId');
    loading.value = false;
    return;
  }
  const client = new ApiClient({ baseUrl: apiBase.value });
  // Fire item + playback-info concurrently — BOTH requests are dispatched before we
  // await either, so total marker latency is max(item, playback-info) rather than the
  // sum of two serial round trips. The item is critical (errors propagate) and gates
  // `loading`; playback-info is best-effort — markers/tracks populate reactively when it
  // resolves, and the Player `serverSubtitleTracks` watch handles late-arriving server
  // subtitle tracks the same way. See {@link loadChrome} for that half.
  loadChrome(client, id, run);

  // UI-2.1 stale-while-revalidate item cache (shared singleton with MediaDetailPage).
  // A fresh cached item mounts the player instantly with NO by-id round trip; playback-info
  // is STILL fetched fresh above (best-effort markers). A stale/absent entry falls through
  // to the fetch below and, on failure, is served as a fallback.
  const cached = getMediaItemCacheEntry(id);
  const now = Date.now();
  if (cached && isMediaItemCacheFresh(cached, now)) {
    applyItem(client, cached.item, run);
    return;
  }

  // Loading clears after the item resolves so the player mounts as soon as possible,
  // without waiting for playback-info (which may be slow/missing).
  let mediaItem: MediaItem | null;
  try {
    const itemResponse = await client.get<{ item: MediaItem }>(
      `/api/v1/media/${encodeURIComponent(id)}`,
      undefined,
      run.controller?.signal,
    );
    mediaItem = itemResponse.item;
  } catch (e) {
    // S172: `isStale` rather than `disposed` — a newer load() has already taken over the
    // page, so neither this run's error state nor its SWR fallback may be applied.
    if (isStale(run) || isAbort(e)) return;
    if (e instanceof ApiError && (e.status === 403 || e.status === 429)) {
      // W4 (error-code doctrine): prefer the machine `code` the W2 server wave
      // adds and localize it through the contracts catalog; until then the
      // legacy `error` pseudo-code texts still match (see ./playerErrors.ts).
      const blockingMessage = playbackBlockingMessage(e.body, config?.locale);
      if (blockingMessage !== null) {
        // A hard access block must NOT be masked by a stale cache — surface it.
        blockingError.value = blockingMessage;
        blockingErrorVisible.value = true;
        loading.value = false;
        return;
      }
    }
    // SWR fallback: a transient refresh failure (network blip / 5xx) still lets a
    // previously-cached title play. Mirrors MediaDetailPage's stale-on-failure behavior.
    if (cached) {
      applyItem(client, cached.item, run);
      return;
    }
    error.value = mediaLoadErrorMessage(e, config?.locale);
    loading.value = false;
    return;
  }
  if (isStale(run)) return;
  // Guard: if mediaItem is falsy despite a resolved promise, treat as a load failure
  // rather than propagating undefined into streamUrlFor (Fail Fast). A stale cache, if
  // present, still beats erroring out.
  if (!mediaItem) {
    if (cached) {
      applyItem(client, cached.item, run);
      return;
    }
    error.value = t('player.transcodeBodyUntitled');
    loading.value = false;
    return;
  }
  // Refresh the shared cache for the next visit (browse→detail→player→back reuse).
  cacheMediaItem(id, mediaItem, now);
  applyItem(client, mediaItem, run);
}

/**
 * Mount the player from a resolved (freshly-fetched OR cached) item: seed the per-user
 * favorite/love controls from the server `user_data` (Feature 16; <Player> also hydrates
 * on mount but `hydrate` is idempotent), resolve the deterministic direct-stream URL
 * up front (synchronous, so up-next auto-advance can reuse the resolver), clear loading,
 * and kick off the best-effort up-next queue.
 *
 * Up-next is populated by a SINGLE writer to kill the previous two-racer bug (S12): an
 * unawaited genre queue and an unawaited episode-neighbour lookup both wrote the queue,
 * so a slow genre fetch could resolve LAST and clobber the authoritative episode order.
 * Now, for an episode we AWAIT loadEpisodeNeighbours FIRST; when it resolves a next
 * episode it has already seeded the episode-ordered queue (via applyNeighbours), so we
 * RETURN EARLY and never fire the genre queue. Only a non-episode — or an episode with no
 * next neighbour (last episode / cache miss / failed series-tree fetch) — falls through
 * to the genre-similar fallback queue. This also guarantees player.upNext is populated
 * before auto-play checks it when onEnded() fires (Issue 8).
 *
 * `run` is the identity of the `load()` (or, since S-player-024, the relay resolve) that
 * produced `mediaItem`. This function is NOT awaited by its caller, and it awaits
 * internally, so `run` is what keeps a superseded run from committing (S172).
 *
 * There is deliberately NO staleness check on ENTRY, because `run` is current at every
 * call site and a check here could therefore never fire — an unfalsifiable guard, which
 * this repo treats as a defect in its own right. The four call sites in `load()`: the
 * fresh-cache fast path runs in the same synchronous turn as `generation += 1` (the
 * first `await` in `load()` comes after it), and the other three are each preceded by an
 * `isStale(run)` return with no `await` in between. The fifth, in
 * {@link resolvePendingMedia}, sits behind an `await`, so it bumps `generation` and
 * builds its token at the call site — same synchronous turn, same guarantee, and the
 * bump is what retires the route run it supersedes. Add a call site behind a new `await`
 * and that invariant breaks — guard it there, or restore the entry check.
 *
 * The check that IS needed is after `await loadEpisodeNeighbours`, because a whole newer
 * `load()` can start AND finish inside that await. It is what stops the genre fallback:
 * the fetch it fires would otherwise be issued under the new run's controller and its rows
 * written over the new item's up-next queue.
 */
async function applyItem(client: ApiClient, mediaItem: MediaItem, run: LoadRun): Promise<void> {
  item.value = mediaItem;
  userItemData.hydrate(mediaItem);
  streamUrl.value = streamUrlFor(mediaItem);
  loading.value = false;

  // Episode: resolve the authoritative episode-ordered neighbours + queue FIRST, and
  // when a next episode exists RETURN EARLY. loadEpisodeNeighbours has already seeded the
  // episode-ordered queue, so the genre queue must NOT run — that removes the race.
  // The predicate is shared with loadEpisodeNeighbours (isEpisodeItem) — see the note
  // there: a narrower test here would strand `type:'episode'` rows that carry no parsed
  // episode_number on the genre queue.
  if (isEpisodeItem(mediaItem)) {
    await loadEpisodeNeighbours(client, mediaItem, run);
    // A newer load() may have completed entirely inside that await. `nextEp` then belongs
    // to the NEW item, so neither the early return nor the fallback below may be decided
    // from it — this run is finished (S172).
    if (isStale(run)) return;
    if (nextEp.value) return;
  }

  // Non-episode, or an episode with no next neighbour (last episode / cache miss / failed
  // series-tree fetch): genre-similar fallback queue (background, non-fatal).
  void loadQueue(client, mediaItem, run);
}

/**
 * S-player-024 (ui-player-020) — the page's default resolver for the Player's
 * hub-relay load-a-new-title path.
 *
 * A relay `pending_command` ("Alexa, play X") carries ONLY a media id + title.
 * <Player> owns the load path (setCurrent + play + slot consumption) but cannot
 * turn an id into a MediaItem, so it asks its host through `resolvePendingMedia`.
 * Before this step PlayerPage bound neither that prop nor `@pending-media`, so on
 * the server/hub hosted web — which renders THIS page — the command was silently
 * swallowed and its store slot sat unconsumed, resurfacing on some later mount.
 *
 * Fetching by id reuses the page's own detail route (`/api/v1/media/:id`, the
 * shape that carries the server-minted signed `stream_url`), then commits through
 * the SAME path a route load uses — {@link applyItem} for the item, its
 * favorite/love seeds, `streamUrl`, neighbours and up-next queue, plus
 * {@link loadChrome} for chapters, markers and the track lists — so the page's
 * bindings and the Player's props agree with the store the Player just wrote AND
 * nothing still describes the title the command replaced. The page's
 * `streamUrlFor` is what the Player threads into `setCurrent`, so the resolved item
 * direct-plays from the same base the route path uses.
 *
 * Returning null is a real outcome, not a failure: the Player then emits
 * `pending-media` and {@link onPendingMedia} surfaces it. The post-await staleness
 * check keeps a superseded command from rewriting the page's refs — without it,
 * two queued commands would leave the chrome showing whichever fetch finished
 * last, not the one the Player applies.
 */
async function resolvePendingMedia(command: { mediaId: string; title: string }): Promise<MediaItem | null> {
  if (disposed) return null;
  const client = new ApiClient({ baseUrl: apiBase.value });
  let res: { item?: MediaItem };
  try {
    res = await client.get<{ item: MediaItem }>(`/api/v1/media/${encodeURIComponent(command.mediaId)}`);
  } catch {
    return null; // unresolvable → the Player falls back to the pending-media event
  }
  const resolved = res?.item ?? null;
  if (!resolved || disposed) return null;
  // A newer command may have landed while this fetch was in flight; the Player
  // bails on the same test after awaiting, so neither side may commit here.
  if (syncPlay.pendingPlayMedia?.mediaId !== command.mediaId) return null;
  cacheMediaItem(resolved.id, resolved, Date.now());
  // A relayed title is a NEW item that arrives with NO route change, so it owes every
  // reset a route load would have made (r1 major/minor): its own one-shot signed-URL
  // recovery chance, none of the previous title's chrome or up-next queue, and a run
  // token that retires whatever route fetch is still in flight. Without the gate reset
  // a relayed item could inherit a spent `remintAttempted` and get zero re-mints;
  // without the chrome reset the chapter menu and skip-intro seconds kept naming the
  // title the user was watching when the command landed. Claiming a new generation is
  // what makes an in-flight `load()` for the OLD title bail at its own `isStale` check
  // instead of writing that item back over this one.
  remintAttempted = false;
  clearItemChrome();
  player.setQueue([]); // up-next must not fire the previous title's remaining episodes
  generation += 1;
  const run: LoadRun = { generation, controller };
  // The SAME commit path a route load uses: `item`, `streamUrl` and the favorite/love
  // seeds move synchronously (applyItem's first `await` is the neighbour walk), then
  // prev/next and the up-next queue re-seed for the NEW title. Not awaited — the Player
  // needs the resolved item back now to `setCurrent` + play. This call site sits behind
  // an `await`, so the run token is built HERE, at the call site, which is what keeps
  // the "current on entry" invariant in the `applyItem` docblock true.
  void applyItem(client, resolved, run);
  loadChrome(client, resolved.id, run);
  return resolved;
}

/**
 * S-player-024 (ui-player-020) — the visible half of the contract: a relay
 * command the resolver could not load is NAMED on screen instead of vanishing,
 * and the store slot is consumed in the same breath. Consuming is what makes the
 * handling one-shot: <Player> deliberately leaves the slot set on this path (a
 * host may still route the id itself), so an unhandled slot would fire again on
 * the next mount, long after the user asked for the title.
 */
function onPendingMedia(_mediaId: string, title: string): void {
  toasts.warning(t('player.pendingPlayFailed', { title }));
  syncPlay.consumePendingPlayMedia();
}

/**
 * phlix-ui-player-044 — a fatal <video> error (decode 3 / unsupported 4, or a
 * network 2 before the first frame) is also what an EXPIRED signed stream URL
 * looks like from the client side. The page used to resolve streamUrlFor()
 * once per load and never re-mint, so such an item was dead until reload.
 * This CAPTURE-phase listener intercepts the first qualifying error, asks the
 * API for the item once more (fresh stream_url), and swaps only the URL — the
 * item data / cache are left untouched. If the re-resolve itself fails (or the
 * gate is already spent), the error proceeds untouched to Player.vue's legacy
 * fallback, so recovery can never loop or swallow the escalation path.
 *
 * It re-mints for the PLAYING item, not for the route param (r1 major). The two are
 * the same on every route load, but a hub-relay "play X" moves the page onto a new
 * title without navigating, so keying this off `currentId` would fetch the title the
 * user had been watching and point the live `<video>` at ITS signed URL while the
 * chrome and `player.current` named the relayed one.
 */
function onStageMediaError(event: Event): void {
  const target = event.target;
  if (!(target instanceof HTMLVideoElement)) return;
  if (!isStreamAuthRecoverableMediaError(target)) return;
  if (remintAttempted || disposed) return;
  remintAttempted = true;
  event.stopPropagation(); // defer the Player fallback — one re-resolve comes first
  const id = playingId.value;
  void (async () => {
    try {
      const client = new ApiClient({ baseUrl: apiBase.value });
      const res = await client.get<{ item: MediaItem }>(`/api/v1/media/${encodeURIComponent(id)}`);
      // Same value re-read after the await: if the page moved on to another title
      // (route change OR a newer relay command) while this was in flight, the URL we
      // just minted belongs to nothing that is playing — drop it.
      if (disposed || playingId.value !== id || !res || !res.item) {
        throw new Error('stream re-resolve unavailable');
      }
      streamUrl.value = streamUrlFor(res.item); // reactive swap → <video> reloads
    } catch {
      // The attempt is spent; re-dispatch so Player.vue's at-target handler sees
      // it and runs the legacy transcode fallback (gate spent → not intercepted).
      // Defer one render tick and target the LIVE element, not the captured node:
      // the loading→loaded patch may still be queued and can replace the <video>
      // while the re-resolve is in flight.
      await nextTick();
      if (disposed) return;
      const live = pageEl.value?.querySelector('video');
      const sink = live ?? target;
      if (sink.isConnected) sink.dispatchEvent(new Event('error'));
    }
  })();
}

onMounted(() => {
  load();
  // Capture phase on purpose: media 'error' events do NOT bubble, but capture
  // ancestors still sit on the dispatch path, so the page can try the URL
  // recovery before the player's own at-target fallback handler runs.
  pageEl.value?.addEventListener('error', onStageMediaError, true);
});
watch(currentId, load);

// Hand playback off to the persistent mini-player when navigating AWAY from the player
// route (param changes between player items fire onBeforeRouteUpdate, NOT leave, so a
// binge-advance keeps the full player). Only when there's a live session to continue.
onBeforeRouteLeave(() => {
  if (player.current && player.streamUrl) player.showMiniPlayer();
});

onBeforeUnmount(() => {
  disposed = true;
  pageEl.value?.removeEventListener('error', onStageMediaError, true);
  controller?.abort();
  controller = null;
  // Leaving the player route (this page unmounts) clears the shared theater state
  // so a later non-theater visit can't inherit a stale `true` and flush the shell.
  // Binge/up-next navigation reuses this component instance (param change, not a
  // remount), so theater persists across auto-advance — only a true route-leave resets.
  playerUi.reset();
});

function onBack(): void {
  router?.back();
}
/** Player advanced the queue (up-next countdown or "Play now"); the store is already
 *  on the new item — sync the route so the URL + :id match (the id watch re-loads). */
function onPlayNext(next: MediaItem): void {
  router?.push({ name: 'player', params: { id: next.id } }).catch(() => {});
}
/** Prev/Next episode button (U2) — navigate to the adjacent episode's player
 *  route; the id watch re-loads the item, queue, and neighbours. */
function onPlayEpisode(ep: MediaItem): void {
  router?.push({ name: 'player', params: { id: ep.id } }).catch(() => {});
}
function onTheater(active: boolean): void {
  theater.value = active;
  // Surface the SAME toggle state to the shell so PhlixApp removes the chrome
  // (`shell--flush`) in lock-step with this page's 100dvh stage growth.
  playerUi.setTheaterActive(active);
}
/** P5-S5: dismiss the blocking-error modal and return to browse. */
function onBlockingErrorOk(): void {
  blockingErrorVisible.value = false;
  onBack();
}
</script>

<template>
  <div ref="pageEl" class="player-page" :class="{ 'is-theater': theater }">
    <div
      v-if="ambientStyle && !loading && !error"
      class="player-page__ambient"
      :class="{ 'is-preblurred': ambientPreblurred }"
      :style="ambientStyle"
      aria-hidden="true"
    />

    <div class="player-page__stage">
      <div
        v-if="loading"
        class="player-page__skeleton"
        role="status"
        aria-busy="true"
        :aria-label="t('common.loading')"
      >
        <Skeleton variant="rect" radius="var(--radius-xl)" height="100%" />
      </div>

      <EmptyState
        v-else-if="error"
        class="player-page__error"
        icon="alert"
        :title="t('player.transcodeHeading')"
        :description="error"
        role="alert">
        <template #actions>
          <Button variant="solid" @click="load">{{ t('common.retry') }}</Button>
          <Button variant="ghost" @click="onBack">{{ t('player.goBack') }}</Button>
        </template>
      </EmptyState>

      <Player
        v-else-if="item"
        :media="item"
        :stream-url="streamUrl"
        :stream-url-for="streamUrlFor"
        :resolve-pending-media="resolvePendingMedia"
        :api-base="apiBase"
        :chapters="chapters"
        :intro-marker="introMarker"
        :outro-marker="outroMarker"
        :playback-audio-tracks="playbackAudioTracks"
        :playback-subtitle-tracks="playbackSubtitleTracks"
        :prev-episode="prevEp"
        :next-episode="nextEp"
        :autoplay="true"
        @back="onBack"
        @play-next="onPlayNext"
        @play-episode="onPlayEpisode"
        @pending-media="onPendingMedia"
        @theater="onTheater"
      />
    </div>

    <!-- P5-S5: AccessScheduled / StreamLimitExceeded blocking-error modal -->
    <Modal v-model="blockingErrorVisible" :title="t('player.transcodeHeading')" size="sm" :dismissible="false" hide-close>
      <p class="player-page__blocking-error">{{ blockingError }}</p>
      <template #footer>
        <Button variant="solid" @click="onBlockingErrorOk">{{ t('player.goBack') }}</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.player-page {
  position: relative;
  width: 100%;
  min-height: 100%;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* poster-derived ambient glow behind the stage */
.player-page__ambient {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-size: cover;
  background-position: center;
  opacity: 0.16;
  filter: blur(80px) saturate(1.35);
  pointer-events: none;
  -webkit-mask-image: radial-gradient(ellipse at center, #000 0%, transparent 75%);
  mask-image: radial-gradient(ellipse at center, #000 0%, transparent 75%);
}
/* The pre-blurred bitmap already carries the blur, saturate AND radial fade: no
   live filter or mask,
   so the compositor never re-blurs this full-page layer per video frame. */
.player-page__ambient.is-preblurred {
  filter: none;
  -webkit-mask-image: none;
  mask-image: none;
  background-size: 100% 100%;
}

.player-page__stage {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: none;
  margin: 0 auto;
  padding: var(--space-6);
}

/* loading skeleton occupies the player's 16:9 footprint */
.player-page__skeleton {
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: 90vh;
}

.player-page__error {
  min-height: 50vh;
}

/* P5-S5: blocking-error modal message */
.player-page__blocking-error {
  font-size: var(--text-base);
  color: var(--text-muted);
  line-height: 1.6;
  margin: 0;
}

/* theater mode (driven by <Player>'s @theater) — go full-bleed + dim the surround.
   S34: with the shell chrome gone (the player route is `fullBleed`), let the stage
   fill the whole viewport height so <Player>'s 100dvh frame is unclipped. `dvh`
   tracks the mobile dynamic viewport; the `@supports` block is the fallback.

   S232: written as `@supports not (height: 100dvh)` and NOT as a duplicate
   `height: 100vh; height: 100dvh;` pair, because the production minifier
   (lightningcss, via Vite) collapses duplicate declarations and deleted the vh
   line from `dist/style.css` entirely. Pinned by `PlayerPage.test.ts` against
   both the SFC source and the built `dist/style.css`. */
.player-page.is-theater {
  background: #05070b;
}
.player-page.is-theater .player-page__stage {
  max-width: none;
  padding: 0;
  height: 100dvh;
}
@supports not (height: 100dvh) {
  .player-page.is-theater .player-page__stage {
    height: 100vh;
  }
}
.player-page.is-theater .player-page__ambient {
  opacity: 0.05;
}

@media (prefers-reduced-motion: reduce) {
  .player-page__ambient {
    transition: none;
  }
}
</style>
