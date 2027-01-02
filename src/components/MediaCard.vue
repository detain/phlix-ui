<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script lang="ts">
/* ============================================================================
 * phlix-ui-design-050 / S-design-021 — ONE shared (hover: none) MediaQueryList.
 *
 * The card used to allocate its own MQL *and* its own `change` listener in
 * setup, so a 40-card windowed rail cost 40 MediaQueryList objects and 40
 * listener registrations for a single device fact that cannot differ between
 * two cards on the same page (WEBPERF-003). Module scope is the repo's answer
 * for exactly this shape — ToastHost's `hostCount` is the same hoist, made for
 * the same reason: the fact is per-document, not per-instance.
 *
 * The shared object still needs per-instance reaction (a hybrid device that
 * flips touch mode must re-reveal every mounted card without a remount — the
 * law UI-S28 pinned), so this is a channel, not just a cached value: one MQL,
 * one `change` listener armed while at least one card is subscribed, and a Set
 * of card sinks the event fans out to. The listener is *armed*, not permanent:
 * when the last card unsubscribes it comes off the MQL, so a page that scrolls
 * every card away stops paying for a signal nobody reads.
 *
 * The channel is keyed on the `matchMedia` FUNCTION that produced it. An MQL
 * belongs to the window that made it, and a host that swaps the matcher (an
 * SSR→client transition; a test stub) is handing us a different document's
 * signal — inheriting the cached list across that swap would read a stale
 * `matches` forever. Cards already subscribed to the previous channel keep
 * following it, which is the honest behaviour: they are watching the query
 * their own document answered.
 * ==================================================================*/
const HOVER_NONE_QUERY = '(hover: none)';

type CoarseSink = (matches: boolean) => void;

interface CoarseChannel {
  mql: MediaQueryList;
  sinks: Set<CoarseSink>;
  onChange: (e: MediaQueryListEvent) => void;
  armed: boolean;
}

let coarseChannel: CoarseChannel | null = null;
let coarseMatcher: typeof window.matchMedia | null = null;

/** The shared channel for the CURRENT matcher, or null where there is no
 *  `matchMedia` at all (SSR, and the jsdom-less environments this card ships
 *  into) — a card with no signal simply never takes the coarse-pointer arm. */
function sharedCoarseChannel(): CoarseChannel | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  if (coarseChannel && coarseMatcher === window.matchMedia) return coarseChannel;
  const mql = window.matchMedia(HOVER_NONE_QUERY);
  const sinks = new Set<CoarseSink>();
  coarseChannel = {
    mql,
    sinks,
    armed: false,
    onChange: (e: MediaQueryListEvent) => {
      for (const sink of sinks) sink(e.matches);
    },
  };
  coarseMatcher = window.matchMedia;
  return coarseChannel;
}

/**
 * Subscribe one card to the shared signal. The sink is seeded synchronously
 * with the current state — the original code read `matches` at setup for the
 * same reason, and a card whose first render disagreed with the device would
 * flash the wrong overlay — and the returned function is what the component
 * hands to `onBeforeUnmount`.
 */
function subscribeCoarsePointer(sink: CoarseSink): () => void {
  const channel = sharedCoarseChannel();
  if (!channel) return () => {};
  channel.sinks.add(sink);
  sink(channel.mql.matches);
  if (!channel.armed) {
    channel.mql.addEventListener?.('change', channel.onChange);
    channel.armed = true;
  }
  return () => {
    channel.sinks.delete(sink);
    if (channel.sinks.size === 0 && channel.armed) {
      channel.mql.removeEventListener?.('change', channel.onChange);
      channel.armed = false;
    }
  };
}
</script>

<script setup lang="ts">
/**
 * MediaCard (R2.1) — the poster card for the Browse surface.
 *
 * Ports the locked R0 art direction (`src/dev/mockups/poster-card.html`): a 2:3
 * blur-up poster (LQIP gradient under a fade-in image — aspect-ratio reserved so
 * there is no CLS; optionally served responsively via `srcset`/`sizes` when sized
 * URLs are supplied, R6.2b), a top badge stack (NEW · quality), a resume-progress bar
 * sourced from `usePlayerStore`, and a cinematic hover/focus overlay with title,
 * cert/meta, genre chips and amber quick-actions (Play / +Watchlist / Info).
 *
 * The whole poster is a stretched link (`to`, default the player route); the
 * quick-action buttons sit above it and emit `play`/`watchlist`/`info` so the
 * host page wires navigation/watchlist. `#badges` and `#actions` slots allow
 * app-specific adornment. Keyboard-activatable (Enter on the link) and
 * reduced-motion safe.
 */
import { computed, ref, onMounted, onBeforeUnmount, inject } from 'vue';
import { RouterLink, routerKey } from 'vue-router';
import Icon from './Icon.vue';
import ThumbRating from './ThumbRating.vue';
import Menu from './ui/Menu.vue';
import Tooltip from './ui/Tooltip.vue';
import type { MediaItem, PosterSrcsetInput } from '../types/media-item';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase } from '../composables/useApiBase';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { usePrefetch } from '../composables/usePrefetch';
import { resolvePosterSources } from './media-poster';
import { mediaTypeIcon } from '../utils/mediaTypeIcon';
import { buildMediaItemMenu, MENU_KEYS } from './mediaItemMenu';
import PlaylistPickerModal from './PlaylistPickerModal.vue';
import { ApiClient } from '../api/client';
import { safeHref } from '../utils/safeHref';
import { useImageSrc } from '../composables/useImageSrc';

/** S241: image URLs in a media payload are ROOT-RELATIVE server paths (`/api/v1/artwork/…`),
 *  so bound verbatim they resolve against the HUB origin instead of the selected server's
 *  relay-proxy base. Resolve every image binding through this seam; absolute CDN URLs and
 *  `blob:`/`data:` values pass through byte-for-byte. */
const { imgSrc, imgSrcset } = useImageSrc();

const props = withDefaults(
  defineProps<{
    item: MediaItem;
    /** Primary link target for the poster (default: the player route). */
    to?: string;
    /** Optional quality tag rendered as a badge, e.g. "4K · HDR" (not on MediaItem). */
    quality?: string;
    /** Days within which a freshly-added item shows the NEW badge. */
    newWithinDays?: number;
    /**
     * Opt-in responsive poster sources for `srcset` (R6.2b) — a ready-made
     * `srcset` string or an array of sized candidates. Overrides the item's own
     * `poster_srcset`; absent → the card uses the single `poster_url`.
     */
    posterSrcset?: PosterSrcsetInput;
    /**
     * `sizes` hint paired with a width-descriptor `srcset`. Defaults to the
     * poster's rendered width when omitted; ignored without responsive sources.
     */
    posterSizes?: string;
    /**
     * Hint to the browser about the relative loading priority of this poster
     * (maps directly to the HTML `fetchpriority` attribute). `high` is
     * appropriate for above-the-fold or first-row posters to improve LCP.
     */
    fetchPriority?: 'high' | 'low' | 'auto';
    /**
     * Admin opt-in (U5): render a "Match" quick-action that emits `match` so the
     * host can open the interactive metadata-match modal for this item. Off by
     * default; the host gates it on `isAdmin`. Keeps the card layout intact.
     */
    canMatch?: boolean;
    /**
     * Suppress the hover action row (Play/Watched/Favorite/Rating/Info/Menu).
     * Used when the card is purely navigational — e.g. the season grid on the
     * series page, where per-item favorite/rating/watched don't apply and the
     * card just links to the season. The poster, badges, hover-lift, title
     * overlay and caption are unchanged, so it stays visually the library card.
     */
    hideActions?: boolean;
    /**
     * Render ONLY the Play quick-action in the hover row (no rating/favorite/
     * watched/info/menu). Used by the season grid on the series page: the card
     * stays purely navigational (poster → season page) but gains a Play button
     * that starts whole-season playback via the `play` emit. Ignored when
     * `hideActions` is set (that suppresses the row entirely).
     */
    playOnly?: boolean;
    /**
     * Override the caption sub-line (defaults to year · runtime). Used by the
     * season grid to show "N episodes" while reusing this exact card design.
     */
    subtitle?: string | null;
    /**
     * Suppress the title/meta this card would print for a host that already
     * renders them itself: BOTH the caption block under the poster (title +
     * sub-line) AND the hover overlay's title / year·cert·runtime / genre chips.
     * The poster, badges, resume bar, stretched link and the overlay's ACTION
     * row are untouched.
     *
     * Used by `MediaListRow` (S68), which composes this card as its poster column
     * and owns the title/meta in the row body. The overlay half matters for more
     * than tidiness: the overlay is hidden only by `opacity: 0` +
     * `pointer-events: none`, and NEITHER removes content from the accessibility
     * tree — so leaving it in place emitted a second `<h3>` (plus a duplicate
     * meta strip) per row, and a screen-reader user navigating a 200-item list by
     * heading heard every title twice. Dropping it also frees the whole overlay
     * content box for the wrapped action rows at a narrow fixed poster width (see
     * `LIST_ROW_POSTER_WIDTH` in `virtual-grid.ts` for that arithmetic).
     * Sibling of `hideActions`/`playOnly`.
     */
    hideCaption?: boolean;
    /**
     * Apply the native `loading="lazy"` attribute to the poster `<img>`.
     * Default `true` — and as of S223 **no host in this repo overrides it**.
     *
     * S35 introduced this prop so `MediaGrid` could pass `false`, on the stated
     * rationale that "native lazy-load over cards repositioned via `transform` in
     * the same reactive flush is a known browser-timing stall trigger". S35's own
     * acceptance criterion required a live-browser Network/Performance repro before
     * that shipped; only a jsdom repro was ever run, and **jsdom ignores the
     * `loading` attribute entirely**, so the claim was never observed.
     *
     * S223 ran the capture (headless chromium 1280x800 over the real `LibraryPage`,
     * `src/dev/visual/library-lazy.ts`; 400-item catalogue, distinct poster URLs, a
     * 250 ms-throttled image origin, a continuous 60 px/frame scroll to y=8000).
     * The timeline blames the `loading` attribute for **nothing**, and the opt-out
     * measurably COSTS requests. First-paint poster requests, `:lazy="false"` vs
     * the native default, 4 runs each, zero variance:
     *
     *   list view      24 → 7    table view     24 → 7
     *   backdrop view  48 → 12   grid view      25 → 25
     *
     * The cause is `MediaGrid.vue`'s own non-virtualized first render (`virtualized`
     * is `containerWidth > 0 && effectiveRowHeight > 0`, so it is FALSE until the
     * ResizeObserver fires, and `visibleItems` then returns EVERY loaded item). With
     * the native attribute the browser skips the off-screen ones; without it every
     * poster of the first page is fetched. Grid view ties only because 25 poster
     * cells still fall inside Chrome's lazy-load distance threshold.
     *
     * Against that cost there was no measured benefit: over 134 sampled animation
     * frames per run the count of in-viewport-but-unpainted posters was
     * indistinguishable (grid 5 vs 4 frames, list 63±1 vs 63±1, table 62±1 vs 62±1,
     * backdrop 23 vs 26; worst-case blank count identical in every view), and the
     * post-scroll request total was identical (48/24/24/48) — native lazy DEFERS
     * work, it never drops work that is needed.
     *
     * The prop is kept because it is part of a published component's API, but
     * setting it `false` needs a fresh measurement, not this history.
     */
    lazy?: boolean;
  }>(),
  {
    newWithinDays: 30,
    canMatch: false,
    hideActions: false,
    playOnly: false,
    subtitle: null,
    hideCaption: false,
    lazy: true,
  },
);

const emit = defineEmits<{
  (e: 'play', item: MediaItem): void;
  (e: 'watchlist', item: MediaItem): void;
  (e: 'info', item: MediaItem): void;
  (e: 'match', item: MediaItem): void;
  (e: 'mark-watched', item: MediaItem): void;
  (e: 'refresh', item: MediaItem): void;
  (e: 'choose-poster', item: MediaItem): void;
  (e: 'remove', item: MediaItem): void;
  (e: 'edit-metadata', item: MediaItem): void;
  /**
   * Admin ⋯-menu "Explore item data" — request the host open its raw
   * item-data / metadata inspector for this item. The card already holds the
   * full `MediaItem` (all metadata is client-side), so it emits the item to the
   * host rather than owning an inspector UI itself — mirroring the
   * `edit-metadata` host-event pattern. The host (admin surfaces) wires this to
   * its data-inspector panel/modal.
   */
  (e: 'explore-data', item: MediaItem): void;
}>();

const player = usePlayerStore();
const auth = useAuthStore();

// Per-user favorite/rating/love state (Feature 17). The bookmark/favorite button
// flips this store optimistically; the host page's `watchlist` handler still runs
// for back-compat. The base threaded into the store's `toggleFavorite(id, apiBase)`
// is the MEDIA-scoped one (M-UI-10): server-scoped user-item data rides the same
// base as the media it annotates (the store keeps no global apiBase).
const userItemData = useUserItemDataStore();
const mediaApiBase = useMediaApiBase();

// Media-scoped menu calls (download / missing-episodes / shuffle) go through a
// re-based client (M-UI-10) instead of the raw `api` singleton — the singleton's
// baseUrl is '' and never re-based, so on a hub-hosted mount these media paths
// would hit the hub origin, where they are only reachable through the
// `/api/v1/servers/{id}/proxy` prefix the media base tracks.
let mediaClient: ApiClient | null = null;
function mediaScopedClient(): ApiClient {
  if (!mediaClient) mediaClient = new ApiClient({ baseUrl: mediaApiBase.value });
  else mediaClient.setBaseUrl(mediaApiBase.value);
  return mediaClient;
}

// Router instance for SPA navigation (null when router unavailable, e.g. standalone mounts).
const router = inject(routerKey, null);
const { t } = useMessages();

/** Whether THIS item is currently favorited per the store (false when unknown). */
const isFavorited = computed(() => userItemData.isFavorite(props.item.id));

/** Current −2..2 thumbs rating for THIS item per the store (0 when unknown). */
const loveLevel = computed(() => userItemData.likeLevel(props.item.id));

/** Whether the current user is an admin. */
const isAdmin = computed(() => auth.isAdmin);

/** Whether this item is marked watched by the user (drives the eye toggle). */
const isWatched = computed(() => userItemData.isWatched(props.item.id));

const menuOpen = ref(false);
/** R13-01 — "Add to playlist" picker (pick existing or create new). */
const playlistPickerOpen = ref(false);

const isSeriesOrSeason = computed(() => props.item.type === 'series' || props.item.type === 'season');

/**
 * Menu items built lazily — computed ONLY when menuOpen is true (Menu mounts).
 * A 40-card window was eagerly building ~400 Menu instances (10 buttons each)
 * even though only a handful are ever opened; this defers the build until the
 * user actually clicks ⋯ on a card. The void isAdmin.value forces Vue to track
 * isAdmin as a dependency so the menu refreshes if admin status changes mid-open.
 */
const menuItems = computed(() => {
  void isAdmin.value;
  if (!menuOpen.value) return [] as ReturnType<typeof buildMediaItemMenu>;
  return buildMediaItemMenu(props.item, {
    isAdmin: isAdmin.value,
    isWatched: isWatched.value,
    isSeriesOrSeason: isSeriesOrSeason.value,
    canChoosePoster: isAdmin.value,
  }, t);
});

function onMenuSelect(menuItem: { key?: string; label: string }): void {
  const L = MENU_KEYS;
  const toasts = useToastStore();
  switch (menuItem.key) {
    case L.markWatched:
    case L.markUnwatched:
      onWatched();
      break;
    case L.addToPlaylist: {
      // R13-01: pick-existing-or-create modal replaces window.prompt-create-new
      // (which could never add to a playlist you already had, and blocked the
      // page). The library_id fail-loud law + the two-leg create/add contract
      // (including the R13-10 leg-2 undo) now live in PlaylistPickerModal.
      playlistPickerOpen.value = true;
      break;
    }
    case L.download:
      toasts.info(t('itemActions.downloadPreparing'));
      mediaScopedClient()
        .getDownloadUrl(props.item.id)
        .then(({ url }) => {
          // M-UI-11 [review ui__seceng]: the download URL is server-supplied
          // wire data; a compromised/MITM'd response must not open a script-y
          // destination. Fail loud instead of lying with 'Download started'.
          const safe = safeHref(url);
          if (!safe) {
            toasts.error(t('itemActions.downloadUnsafe'));
            return;
          }
          window.open(safe, '_blank', 'noopener');
          toasts.success(t('itemActions.downloadStarted'));
        })
        .catch((err) => {
          toasts.error(t('itemActions.downloadFailed'), {
            message: err instanceof Error ? err.message : String(err),
          });
        });
      break;
    case L.missingEpisodes:
      toasts.info(t('itemActions.missingLoading'));
      mediaScopedClient()
        .getMissingEpisodes(props.item.id)
        .then((report) => {
          // The server returns an envelope { total_expected, total_existing,
          // missing_episodes: [...] } \u2014 NOT a bare array. The canonical count is
          // the length of missing_episodes (robust even when the item has extra
          // episodes beyond episode_count, where total_expected - total_existing
          // would under-count). Previously read `.length` off the envelope object,
          // so the count was always `undefined` and the zero-missing branch never
          // fired (the toast read "undefined episodes missing").
          const count = report.missing_episodes.length;
          if (count === 0) {
            toasts.success(t('itemActions.noMissingEpisodes'));
          } else {
            toasts.warning(t('itemActions.missingEpisodesCount', { count }));
          }
        })
        .catch((err) => {
          toasts.error(t('itemActions.missingEpisodesFailed'), {
            message: err instanceof Error ? err.message : String(err),
          });
        });
      break;
    case L.shuffle:
      mediaScopedClient()
        .shufflePlay(props.item.id)
        // CU-092 (ui__enduser #4): the old handler toasted "Shuffle play
        // started." while playing NOTHING — a false-completion signal on a
        // primary playback verb. The endpoint is a pure picker (it returns
        // {shuffled_ids, mode} and stores no session), so keeping the promise
        // means opening the player at the first shuffled id when the host
        // mounted the route. Without a player route nothing can start locally —
        // say only that the order was queued (the server's honest half-truth),
        // never that playback started.
        .then((res) => {
          const first = Array.isArray(res?.shuffled_ids) ? res.shuffled_ids[0] : undefined;
          if (!first) {
            toasts.info(t('itemActions.shuffleNothing'));
            return;
          }
          if (router?.hasRoute('player')) {
            void router.push({ name: 'player', params: { id: first } }).catch(() => {});
          } else {
            toasts.success(t('itemActions.shuffleQueued'));
          }
        })
        .catch((err) => {
          toasts.error(t('itemActions.shuffleFailed'), {
            message: err instanceof Error ? err.message : String(err),
          });
        });
      break;
    case L.editMetadata:
      emit('edit-metadata', props.item);
      break;
    case L.exploreData:
      // "Explore item data" — open the host's item-data inspector for this item
      // (the full MediaItem is already client-side). Emits the item to the host,
      // mirroring `edit-metadata`; NOT a dead "isn't available yet" toast.
      emit('explore-data', props.item);
      break;
    case L.matchMetadata:
      emit('refresh', props.item);
      break;
    case L.editImages:
      emit('choose-poster', props.item);
      break;
    case L.remove:
      emit('remove', props.item);
      break;
    default:
      toasts.info(`${menuItem.label} isn’t available yet.`);
  }
}

/**
 * Persist the thumbs rating for this item in the store (optimistic + rollback +
 * one PUT there). Bound to ThumbRating's `@cycle` ONLY (not `@update:level`) so a
 * single thumb click triggers exactly one store write + one PUT. The widget hands
 * us the already-computed NEXT level on the −2..2 axis.
 */
function onLove(next: number): void {
  void userItemData.setLike(props.item.id, next, mediaApiBase.value);
}

/**
 * Bookmark/favorite quick-action handler. Flips the favorite flag in the store
 * (optimistic + rollback there) AND re-emits `watchlist` so existing host wiring
 * (BrowsePage/MediaDetailPage) keeps working — the store wiring is additive.
 */
function onFavorite(): void {
  void userItemData.toggleFavorite(props.item.id, mediaApiBase.value);
  emit('watchlist', props.item);
}

/**
 * Watched (eye) quick-action handler. Flips the watched flag in the store
 * (optimistic + rollback + one markWatched/markUnwatched write there) AND
 * re-emits `mark-watched` so the host page's toast wiring runs. Mirrors
 * `onFavorite` exactly — the host handler must NOT toggle again, only report the
 * resulting state. Also invoked by the ⋯ menu's Mark watched/unwatched item.
 */
function onWatched(): void {
  void userItemData.toggleWatched(props.item.id, mediaApiBase.value);
  emit('mark-watched', props.item);
}

// Clicking a card's poster opens its info/detail page by default — for every
// type, including movies and episodes — so browsing never starts playback by
// surprise. Direct playback is the overlay "Play" button's job (it emits
// `play`). An explicit `to` prop still wins (e.g. a rail that wants the player).
// M-UI-11 [review ui__seceng] sink census — EXPLICITLY TRUSTED, no safeHref:
// the default carries a literal `/app/media/` relative prefix, so the wire
// item.id can never introduce a URL scheme; `to` is the integrator's own
// route-path API surface (same trust class as MenuItem.to), not remote data.
const href = computed(() => props.to ?? `/app/media/${props.item.id}`);

// Warm the destination route's lazy chunk on hover/focus (R6.1c) so navigating
// from the card is instant. Idempotent + best-effort; no-ops without a router.
const { prefetch } = usePrefetch();
function prefetchTarget(): void {
  prefetch(href.value);
}

/**
 * UI-2.5 [U-R2] — lazy-MOUNT the overlay action row only while the card is
 * hovered or keyboard-focused (it is CSS-hidden until then anyway). A 40-card
 * windowed grid was eagerly mounting ~400 invisible Play/Rating/Favorite/
 * Watched/Info/⋯-Menu/Match instances every time a row scrolled into the
 * window; deferring the mount keeps them out of the component tree until the
 * user actually reaches the card.
 *
 * Keyboard accessibility is PRESERVED: the stretched `.media-card__link`
 * anchor is a real focusable entry point, so tabbing onto the card fires
 * `focusin` and reveals the action row BEFORE the user can tab into the
 * buttons. `focusout` only collapses the row when focus truly leaves the card
 * (relatedTarget is outside), so moving focus link → Play never yanks the row.
 *
 * Coarse-pointer (touch) devices have no hover, so the reveal cannot ride a
 * pointer at all. ui-design-026 / S-design-021 retired the OLD cure there —
 * `@media (hover: none)` pinned the overlay open on EVERY card forever, which
 * is the visual noise the finding convicts — and replaced it with a
 * focus-driven reveal (`:focus-visible` on the stretched link, with the
 * ungated `:focus-within` arm covering a tap that lands focus). The actions
 * row STAYS mounted on coarse pointers, because the row has to exist the
 * instant focus arrives: a card that mounts its buttons only when the CSS
 * reveals them is a card whose first tap falls straight through to the info
 * link, which is the bug this block has carried since UI-2.5.
 */
const hovered = ref(false);
const focused = ref(false);
// Reactive: hybrid (touch-mode toggling) devices flip without a remount. The
// state comes from the SHARED channel (ui-design-050) rather than a per-card
// `matchMedia`, and is seeded here at setup exactly where the old per-instance
// read ran — so the first render already agrees with the device and no card
// ever paints an overlay it is about to take away.
const coarsePointer = ref(sharedCoarseChannel()?.mql.matches ?? false);
let offCoarseSignal: (() => void) | null = null;
onMounted(() => {
  offCoarseSignal = subscribeCoarsePointer((matches) => {
    coarsePointer.value = matches;
  });
});
onBeforeUnmount(() => {
  offCoarseSignal?.();
  offCoarseSignal = null;
});
const actionsVisible = computed(
  () => !props.hideActions && (hovered.value || focused.value || coarsePointer.value),
);

function onPointerEnter(): void {
  hovered.value = true;
  prefetchTarget();
}
function onPointerLeave(): void {
  hovered.value = false;
}
function onFocusIn(): void {
  focused.value = true;
  prefetchTarget();
}
function onFocusOut(e: FocusEvent): void {
  // Collapse only when focus actually LEFT the card. Moving focus from the
  // stretched link INTO a just-revealed action button keeps focus within the
  // card (relatedTarget is a descendant), so the row must stay mounted.
  const next = e.relatedTarget as Node | null;
  const root = e.currentTarget as HTMLElement | null;
  if (!next || !root || !root.contains(next)) {
    focused.value = false;
  }
}

const loaded = ref(false);
const imgEl = ref<HTMLImageElement | null>(null);
function onLoad() {
  loaded.value = true;
}
onMounted(() => {
  // Cached images may already be complete before the load listener attaches.
  if (imgEl.value?.complete) loaded.value = true;
});

// Responsive poster sources (R6.2b). Prop wins over the item field; with neither
// supplied this resolves to {} so the <img> renders single-src exactly as before.
const posterSources = computed(() =>
  resolvePosterSources(props.posterSrcset ?? props.item.poster_srcset, props.posterSizes),
);

const isNew = computed(() => {
  const created = props.item.created_at;
  if (!created) return false;
  const t = Date.parse(created);
  if (Number.isNaN(t)) return false;
  return Date.now() - t <= props.newWithinDays * 24 * 60 * 60 * 1000;
});

/** Resume fraction (0–1) = persisted resume seconds ÷ runtime seconds. */
const resumeRatio = computed(() => {
  const secs = player.resumePositionFor(props.item.id);
  const runtime = props.item.runtime;
  if (!secs || !runtime || runtime <= 0) return 0;
  return Math.min(1, Math.max(0, secs / (runtime * 60)));
});

const genres = computed(() => props.item.genres?.slice(0, 3) ?? []);
</script>

<template>
  <article
    class="media-card"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <div class="media-card__poster">
      <!-- SPA navigation via RouterLink (intercepts left-click for ~100ms SPA nav);
           falls back to plain anchor when router is unavailable (standalone mounts).
           The raw anchor href is preserved so middle-click/SEO/copy-link work. -->
      <RouterLink v-if="router" :to="href" custom v-slot="{ navigate }">
        <!-- @click (NOT @click.prevent): vue-router's navigate calls preventDefault
             itself only when it actually SPA-navigates, and lets ctrl/cmd/shift/middle
             clicks fall through to the native href for new-tab. A .prevent here would
             set defaultPrevented before navigate, making guardEvent bail → dead click. -->
        <a :href="href" class="media-card__link" :aria-label="item.name" @click="navigate">
          <span class="visually-hidden">{{ item.name }}</span>
        </a>
      </RouterLink>
      <a v-else :href="href" class="media-card__link" :aria-label="item.name">
        <span class="visually-hidden">{{ item.name }}</span>
      </a>

      <img
        v-if="item.poster_url"
        ref="imgEl"
        class="media-card__img"
        :class="{ 'is-loaded': loaded }"
        :src="imgSrc(item.poster_url)"
        :srcset="imgSrcset(posterSources.srcset)"
        :sizes="posterSources.sizes"
        :alt="item.name"
        :loading="lazy ? 'lazy' : undefined"
        decoding="async"
        :fetchpriority="fetchPriority"
        @load="onLoad"
      />
      <div v-else class="media-card__fallback" aria-hidden="true">
        <Icon :name="mediaTypeIcon(item.type)" />
      </div>

      <div class="media-card__badges">
        <span v-if="isNew" class="media-card__badge media-card__badge--new">{{ t('media.new') }}</span>
        <slot name="badges" :item="item" />
        <span v-if="quality" class="media-card__badge media-card__badge--quality">{{ quality }}</span>
      </div>

      <div
        v-if="resumeRatio > 0"
        class="media-card__progress"
        role="progressbar"
        :aria-valuenow="Math.round(resumeRatio * 100)"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="t('itemActions.resumeProgress', { name: item.name })"
      >
        <i :style="{ width: `${resumeRatio * 100}%` }" />
      </div>

      <div class="media-card__overlay">
        <!-- The overlay's title/meta/genres are the caption's twin, so
             `hideCaption` drops them too. This is a `v-if`, NOT a visual hide, on
             purpose: the overlay is idle-hidden with `opacity: 0` +
             `pointer-events: none`, neither of which takes content out of the
             accessibility tree, so a host that renders its own heading
             (`MediaListRow`, S68) would otherwise ship TWO `<h3>` per item — 400
             headings on a 200-item list, every title announced twice. The action
             row below is never suppressed by `hideCaption`. -->
        <template v-if="!hideCaption">
          <h3 class="media-card__title">{{ item.name }}</h3>
          <div class="media-card__meta">
            <span v-if="item.year" class="numeric">{{ item.year }}</span>
            <span v-if="item.year && (item.rating || item.runtime)" class="media-card__dot" />
            <span v-if="item.rating" class="media-card__cert">{{ item.rating }}</span>
            <span v-if="item.rating && item.runtime" class="media-card__dot" />
            <span v-if="item.runtime" class="numeric">{{ item.runtime }}m</span>
          </div>
          <div v-if="genres.length" class="media-card__genres">
            <span v-for="g in genres" :key="g">{{ g }}</span>
          </div>
        </template>
        <!--
          CANONICAL action-row order (locked cross-wave per plan_missing.md §2 —
          every later W1/W2 card edit must PRESERVE this sequence):
            [ Play ] [ Love(placeholder) ] [ Favorite/Bookmark ] [ Info ]
            [ ⋯ Menu(placeholder) ] [ Match(admin) ]
          Love (10.5/10.6) and the ⋯ menu (W2) are reserved SLOTS here so those
          steps drop their button into the correct position WITHOUT reflowing the
          row. Every button uses @click.stop.prevent so it never falls through to
          the card's stretched info link.
        -->
        <!-- Lazy-mounted (UI-2.5 [U-R2]): only present while hovered/focused
             (or on touch). CSS reveal still animates opacity/pointer-events. -->
        <div v-if="actionsVisible" class="media-card__actions">
          <!-- [ Play ] -->
          <Tooltip :text="t('player.play')">
            <button
              type="button"
              class="media-card__iconbtn media-card__iconbtn--play"
              :aria-label="t('player.play')"
              @click.stop.prevent="emit('play', item)"
            >
              <Icon name="play" />
            </button>
          </Tooltip>

          <!-- Everything past Play is suppressed in `playOnly` mode (season
               cards: navigational + whole-season Play, nothing else). -->
          <template v-if="!playOnly">
          <!-- [ Rating ] — thumbs up/down (−2..2 like_level). Only `@cycle` is
               bound (NOT `@update:level`) so each thumb click triggers exactly ONE
               store write + ONE PUT. `.stop.prevent` keeps the click off the
               stretched link. -->
          <ThumbRating
            :level="loveLevel"
            @cycle="onLove"
            @click.stop.prevent
          />

          <!-- [ Favorite/Bookmark ] -->
          <Tooltip :text="isFavorited ? t('itemActions.removeFavorite') : t('itemActions.addFavorite')">
            <button
              type="button"
              class="media-card__iconbtn"
              :class="{ 'is-active': isFavorited }"
              :aria-label="isFavorited ? t('itemActions.removeFavorite') : t('itemActions.addFavorite')"
              :aria-pressed="isFavorited ? 'true' : 'false'"
              @click.stop.prevent="onFavorite"
            >
              <Icon :name="isFavorited ? 'bookmark' : 'bookmark-plus'" />
            </button>
          </Tooltip>

          <!-- [ Watched ] — eye toggle. Open eye = watched, closed (slashed) eye =
               not watched. Click flips the per-user watched flag (store optimistic
               + one write). -->
          <Tooltip :text="isWatched ? t('itemActions.markUnwatchedAria') : t('itemActions.markWatchedAria')">
            <button
              type="button"
              class="media-card__iconbtn media-card__iconbtn--watched"
              :class="{ 'is-active': isWatched }"
              :aria-label="isWatched ? t('itemActions.markUnwatchedAria') : t('itemActions.markWatchedAria')"
              :aria-pressed="isWatched ? 'true' : 'false'"
              @click.stop.prevent="onWatched"
            >
              <Icon :name="isWatched ? 'eye' : 'eye-off'" />
            </button>
          </Tooltip>

          <!-- [ Info ] -->
          <Tooltip :text="t('itemActions.moreInfo')">
            <button
              type="button"
              class="media-card__iconbtn"
              :aria-label="t('itemActions.moreInfo')"
              @click.stop.prevent="emit('info', item)"
            >
              <Icon name="info" />
            </button>
          </Tooltip>

          <!-- [ ⋯ Menu ] — the trigger MUST call the Menu's own `toggle` (from
               the slot): `@click.stop.prevent` keeps the click off the card's
               stretched link, but `.stop` also prevents it bubbling to the Menu
               wrapper's own click handler, so without calling `toggle` here the
               menu would never open. -->
          <Menu v-model:open="menuOpen" :items="menuItems" @select="onMenuSelect">
            <template #default="{ toggle }">
              <Tooltip :text="t('itemActions.moreActions')">
                <button
                  type="button"
                  class="media-card__iconbtn"
                  :aria-label="t('itemActions.moreActions')"
                  :aria-expanded="menuOpen ? 'true' : 'false'"
                  aria-haspopup="menu"
                  @click.stop.prevent="toggle"
                >
                  <Icon name="more" />
                </button>
              </Tooltip>
            </template>
          </Menu>

          <!-- [ Match(admin) ] -->
          <Tooltip v-if="canMatch" :text="t('itemActions.matchMetadata')">
            <button
              type="button"
              class="media-card__iconbtn"
              :aria-label="t('itemActions.matchMetadata')"
              @click.stop.prevent="emit('match', item)"
            >
              <Icon name="search" />
            </button>
          </Tooltip>
          <slot name="actions" :item="item" />
          </template>
        </div>
      </div>
    </div>

    <div v-if="!hideCaption" class="media-card__caption">
      <div class="media-card__caption-title" :title="item.name">{{ item.name }}</div>
      <div class="media-card__caption-sub numeric">
        <template v-if="subtitle != null">{{ subtitle }}</template>
        <template v-else>
          <template v-if="item.year">{{ item.year }}</template>
          <template v-if="item.year && item.runtime"> · </template>
          <template v-if="item.runtime">{{ item.runtime }}m</template>
        </template>
      </div>
    </div>

    <!-- R13-01: mounted only while open (grid-scale: dozens of cards never
         pay for the picker tree). Closes itself via update:modelValue=false. -->
    <PlaylistPickerModal
      v-if="playlistPickerOpen"
      :model-value="true"
      :item="item"
      @update:model-value="playlistPickerOpen = false"
    />
  </article>
</template>

<style scoped>
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
}

.media-card {
  position: relative;
  width: 100%;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  isolation: isolate;
  transition: transform var(--dur-slow) var(--ease-out);
}
/* Shadow layer: box-shadow lives here; only opacity is animated (compositor-only,
   avoids per-frame paint on hover). pointer-events: none ensures clicks pass through. */
.media-card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  opacity: 0;
  transition: opacity var(--dur-slow) var(--ease-out);
  box-shadow: var(--shadow-4);
  pointer-events: none;
  z-index: -1;
}
/* CU-079 (ui__crossfe #4): every :hover arm below lives inside `@media (hover:
   hover)` while the keyboard's :focus-within arm stays ungated. On D-pad
   devices a pointer is never physically over the card — the browser keeps a
   SYNTHETIC hover where focus moved the pointer, so hover-styled state latched
   onto the last card the user stepped off. Lift/ring/overlay are then sticky
   forever. Coarse pointers get their reveal from the `@media (hover: none)`
   block further down and from :focus-within; true pointer hover is the only
   thing (hover: hover) admits here. */
.media-card:focus-within {
  transform: translateY(-8px) scale(1.025);
}
@media (hover: hover) {
  .media-card:hover {
    transform: translateY(-8px) scale(1.025);
  }
}
.media-card:focus-within::after {
  opacity: 1;
}
@media (hover: hover) {
  .media-card:hover::after {
    opacity: 1;
  }
}
/* Focus ring: additive on top of shadow for :focus-within */
.media-card:focus-within::after {
  box-shadow: var(--shadow-4), 0 0 0 3px var(--accent-ring);
}

.media-card__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: linear-gradient(145deg, var(--surface-3), var(--surface));
  box-shadow: var(--shadow-2);
}
/* LQIP tint sits beneath the poster while it loads (blur-up). */
.media-card__poster::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  background: radial-gradient(120% 80% at 30% 20%, var(--amber-900), var(--surface) 70%);
}

.media-card__link {
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: var(--radius-lg);
  outline: none;
}
.media-card__link:focus-visible {
  box-shadow: inset 0 0 0 3px var(--accent-ring);
}

.media-card__img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.04);
  transition: opacity var(--dur-slow) var(--ease-out),
    transform var(--dur-slower) var(--ease-out);
}
.media-card__img.is-loaded {
  opacity: 1;
  transform: scale(1);
}
.media-card:focus-within .media-card__img.is-loaded {
  transform: scale(1.06);
}
@media (hover: hover) {
  .media-card:hover .media-card__img.is-loaded {
    transform: scale(1.06);
  }
}

.media-card__fallback {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  height: 100%;
  font-size: 2.4rem;
  color: var(--text-subtle);
}

.media-card__badges {
  position: absolute;
  z-index: 3;
  top: var(--space-3);
  left: var(--space-3);
  right: var(--space-3);
  display: flex;
  gap: var(--space-2);
  align-items: flex-start;
  pointer-events: none;
}
.media-card__badge {
  font-size: var(--text-2xs);
  font-weight: var(--fw-bold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  padding: 3px var(--space-2);
  border-radius: var(--radius-sm);
  line-height: 1.4;
}
.media-card__badge--new {
  background: var(--accent);
  color: var(--accent-contrast);
  box-shadow: var(--shadow-1);
}
.media-card__badge--quality {
  margin-left: auto;
  background: var(--surface-glass-strong);
  color: var(--text);
  border: 1px solid var(--border-strong);
  font-family: var(--font-mono);
  /* Translucent glass only: the blur is load-bearing here and wasted GPU on
   * the opaque --new fill, so it lives on this variant, not the base rule.
   * design-035 / S-design-027: the radius reads the --blur-sm rung of the
   * backdrop-blur ladder (src/tokens/tv.css) with the original 8px as its own
   * fallback, so the seat paints an identical blur whether or not the token
   * layer loaded, and the [data-tv] low-power carve-out retires it from ONE
   * declaration instead of hunting this literal. */
  backdrop-filter: blur(var(--blur-sm, 8px));
}

.media-card__progress {
  position: absolute;
  z-index: 3;
  left: var(--space-3);
  right: var(--space-3);
  bottom: var(--space-3);
  height: 4px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.22);
  overflow: hidden;
  transition: opacity var(--dur-base) var(--ease-out);
}
.media-card__progress > i {
  display: block;
  height: 100%;
  background: var(--accent);
  border-radius: inherit;
  box-shadow: 0 0 8px var(--accent);
}
/* ui-design-048 / S-design-021 (TV-016) — the resume bar stays VISIBLE under
   focus. It used to hide on the same arm that reveals the overlay, so the bar
   disappeared at exactly the moment a TV user reaches the card to decide
   whether to keep watching — the resume position is the input to that
   decision, not decoration to clear out of the way. The pointer arm below
   keeps its hide (a mouse user is shown the overlay's own action row, and the
   hover state is transient), and the bar rides ABOVE the revealed gradient so
   the overlay cannot swallow it. */
.media-card:focus-within .media-card__progress {
  opacity: 1;
  z-index: 5;
}
@media (hover: hover) {
  .media-card:hover .media-card__progress {
    opacity: 0;
  }
}

.media-card__overlay {
  position: absolute;
  z-index: 4;
  inset: 0;
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: var(--space-4);
  background: linear-gradient(
    to top,
    rgba(8, 6, 3, 0.96) 0%,
    rgba(8, 6, 3, 0.78) 32%,
    rgba(8, 6, 3, 0.15) 64%,
    transparent 100%
  );
  opacity: 0;
  transform: translateY(8px);
  transition: opacity var(--dur-slow) var(--ease-out), transform var(--dur-slow) var(--ease-out);
  pointer-events: none;
}
:global([data-theme='daylight']) .media-card__overlay {
  background: linear-gradient(
    to top,
    rgba(20, 14, 4, 0.94) 0%,
    rgba(20, 14, 4, 0.72) 34%,
    rgba(20, 14, 4, 0.1) 66%,
    transparent 100%
  );
}
.media-card:focus-within .media-card__overlay {
  opacity: 1;
  transform: translateY(0);
}
@media (hover: hover) {
  .media-card:hover .media-card__overlay {
    opacity: 1;
    transform: translateY(0);
  }
}
.media-card__title {
  font-family: var(--font-display);
  font-weight: var(--fw-semibold);
  font-size: var(--text-md);
  line-height: var(--leading-snug);
  letter-spacing: var(--tracking-snug);
  color: #fff;
}
.media-card__meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-1);
  font-size: var(--text-xs);
  color: rgba(255, 255, 255, 0.72);
}
.media-card__dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.6;
}
.media-card__cert {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-weight: var(--fw-semibold);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 3px;
  padding: 0 4px;
  line-height: 1.5;
}
.media-card__genres {
  margin-top: var(--space-2);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}
.media-card__genres span {
  font-size: var(--text-2xs);
  color: rgba(255, 255, 255, 0.62);
  background: rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-sm);
  padding: 2px var(--space-2);
}
.media-card__actions {
  margin-top: var(--space-3);
  display: flex;
  align-items: center;
  /* WRAP so the full set of quick-actions (Play/Rating/Favorite/Watched/Info/
     Menu/Match) never overflows the clipped poster and gets cut off on narrow
     cards — the old nowrap row shrank buttons to unusable slivers or clipped
     them past the poster's right edge. */
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-1);
  /* Reclaim part of the overlay's --space-4 side padding for the action row only
     (title/meta keep the full inset) so all 8 quick-actions fit 2 rows of 4 even
     on the narrower Browse-rail cards (160–180px vs the ≥200px library grid).
     8px still separates the outermost buttons from the poster edge. */
  margin-inline: calc(-1 * var(--space-2));
  /* Cap each row at four 32px buttons (the thumbs widget is one flex item holding
     two of them: 32+4+32=68 ⇒ both row compositions come to 140px), so the full
     8-button set lays out as 2 rows of 4 on EVERY card width — the rail cards
     stop wrapping into 3 ragged rows and the wider library cards can't stretch
     to 5-per-row either. */
  max-width: calc(4 * 32px + 3 * var(--space-1));
  /* Off by default so an idle (opacity:0) overlay never swallows clicks meant
     for the stretched link; enabled once the overlay is actually shown. */
  pointer-events: none;
}
.media-card:focus-within .media-card__actions {
  pointer-events: auto;
}
@media (hover: hover) {
  .media-card:hover .media-card__actions {
    pointer-events: auto;
  }
}
/* The thumbs widget defaults to `var(--text)` (near-black on daylight) — force it
   WHITE + non-shrinking + slightly smaller in the (always-dark) card overlay, and
   give it the same legibility drop-shadow as the icon buttons. Scoped to the card
   so ThumbRating on the light detail page keeps its themed colour. */
.media-card__actions :deep(.thumb-rating) {
  flex: 0 0 auto;
  gap: var(--space-1);
}
/* Each icon-only action is now wrapped in <Tooltip>, whose root is a
   `.phlix-tooltip-wrap` (display: inline-flex) that becomes the flex item in
   place of the bare button. Pin it to the SAME `flex: 0 0 auto` the buttons
   used so the row still lays out as four 32px items — keeping the
   `max-width: calc(4 * 32px + 3 * var(--space-1))` 4-across math intact. */
.media-card__actions :deep(.phlix-tooltip-wrap) {
  flex: 0 0 auto;
}
.media-card__actions :deep(.thumb-rating__btn) {
  /* 2rem — matches .media-card__iconbtn so a row of four fits the rail cards. */
  width: 32px;
  height: 32px;
  font-size: 1.2rem;
  color: #fff;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.65));
}
.media-card__actions :deep(.thumb-rating__btn.is-blue) {
  /* The blanket white above retires the themed glyph ink, so the ±2 state has
     to be re-declared from OUTSIDE ThumbRating's subtree — which is why this
     rule exists at all, and why its token must not be a child component's
     private property. --thumb-blue is declared in the repo token layer
     (src/tokens/tv.css :root), so this read is a theme lookup; it used to
     resolve only because ThumbRating wrote the name on `.thumb-rating`, an
     ANCESTOR of this selector, and custom properties inherit downward
     (ui-design-041 / S-design-029). Same #3b82f6 belt as the child wears, so
     the paint is byte-identical with or without the token layer. */
  color: var(--thumb-blue, #3b82f6);
}

/* ui-design-026 / S-design-021 (TV-004 + TV-005) — on a device with no hover
   the overlay reveals on the DELIBERATE cursor, not forever.
   The old arm here pinned `opacity: 1` + `pointer-events: auto` on EVERY card
   at once, which is what a 10-foot panel actually rendered: a wall of
   half-darkened posters wearing the same title/meta/action chrome, because a
   TV browser is a coarse-pointer browser and there is no pointer to move away
   from. The cure is the same reveal the keyboard already gets, expressed on the
   arm a remote drives: `:focus-visible` on the stretched link (the card's own
   entry point — the article is not focusable), with the ungated
   `:focus-within` arm above covering a focus that lands on an action button.
   `~` and the descendant combinator are deliberate: legacy TV WebKit predates
   `:has()`/`:is()` (the same engine law tv.css states for its ring list), so
   the selector must stay parseable there. */
@media (hover: none) {
  .media-card__link:focus-visible ~ .media-card__overlay {
    opacity: 1;
    transform: translateY(0);
  }
  .media-card__link:focus-visible ~ .media-card__overlay .media-card__actions {
    pointer-events: auto;
  }
}
.media-card__iconbtn {
  flex: 0 0 auto;
  /* 2rem touch target — small enough that four buttons + gaps fit the 160–180px
     rail cards (2 rows of 4), no smaller. */
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-full);
  /* ALWAYS-white wireframe icons over the (always-dark) overlay gradient — the
     old `var(--text)` was near-black on the daylight theme, so the buttons were
     invisible on light mode. A drop-shadow keeps them legible over bright poster
     areas too. No button chrome, so the overlay reads as icons over the poster. */
  color: #fff;
  background: transparent;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.65));
  transition: transform var(--dur-fast) var(--ease-spring), color var(--dur-base) var(--ease-out);
}
/* Hover feedback without a background: tint amber + a small scale. CU-079:
   (hover: hover) only — the synthetic latched hover on D-pad pointers would
   otherwise permanently tint the stale card (the focus-visible ring below is
   the keyboard's own affordance). */
@media (hover: hover) {
  .media-card__iconbtn:hover {
    transform: scale(1.12);
    color: var(--accent);
  }
}
.media-card__iconbtn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
/* Active (saved/watched) state tints amber. */
.media-card__iconbtn.is-active {
  color: var(--accent);
}
/* Favorited: the bookmark renders FILLED + amber so it reads as "saved". The
   watched eye only tints (a filled eyeball reads poorly), so it's excluded. */
.media-card__iconbtn.is-active:not(.media-card__iconbtn--watched) :deep(svg) {
  fill: currentColor;
}
/* The Play button is styled EXACTLY like its siblings — white idle glyph, amber
   only on hover/focus/active (the old permanently-amber 40px special case made it
   the odd one out and overflowed the rail cards' 2×4 action layout). The modifier
   class is kept as a stable hook for tests/hosts. */

/* ============================================================================
   ui-design-026 / S-design-021 (TV-005) — the quick-actions join the TV tier.

   The card's whole action row was hand-pinned at 32px (2rem) while the panel it
   renders on scales every other control to 52px: tv.css's `[data-tv]`
   --control-h, which is what Button/Chip/IconButton and the IndexRail pills all
   resolve through. A D-pad user therefore aimed at a 2rem island in a field of
   3.25rem targets — the finding's "raw 32px vs the 52px TV tier".

   The size DERIVES from --tv-control-min (filed in tv.css by this same step) and
   falls through the same chain IndexRail.vue:117 already uses, so one token owns
   the 10-foot control floor for both seats and the row's 4-across cap re-derives
   off the same number instead of the 32px literal. Belt shape as always in this
   repo: fallback = the pre-cure value, so a bundle without the token layer
   paints byte-identical pixels.

   Component-local `[data-tv]` is allowed here: the prohibition is RING-only
   (the ring is token-owned, see tv.css's elevation map), and IndexRail.vue
   S-design-034 is the repo-first precedent for a local hit-box floor.

   Zero-leak: every declaration below is scoped to `[data-tv]`. Pointer and
   phone hosts keep the untouched 32px base rules above verbatim — the
   `max-width: calc(4 * 32px + …)` and `width: 32px` pins in
   MediaCard.test.ts stay green precisely because nothing leaked out of the
   marker.
   ============================================================================ */
[data-tv] .media-card__iconbtn,
[data-tv] .media-card__actions :deep(.thumb-rating__btn) {
  width: var(--tv-control-min, var(--control-h, 3.25rem));
  height: var(--tv-control-min, var(--control-h, 3.25rem));
  /* The glyph grows with the target, or a 52px button holding a 1rem icon is
     just a 32px button with more air around it. */
  font-size: 1.35rem;
}
[data-tv] .media-card__actions {
  max-width: calc(4 * var(--tv-control-min, var(--control-h, 3.25rem)) + 3 * var(--space-1));
}

.media-card__caption {
  padding: var(--space-3) var(--space-1) 0;
}
.media-card__caption-title {
  font-family: var(--font-display);
  font-weight: var(--fw-medium);
  font-size: var(--text-base);
  letter-spacing: var(--tracking-snug);
  line-height: var(--leading-snug);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.media-card__caption-sub {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  margin-top: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .media-card,
  .media-card__img,
  .media-card__overlay,
  .media-card__progress,
  .media-card__iconbtn {
    transition: none;
  }
  .media-card:hover,
  .media-card:focus-within {
    transform: none;
  }
  .media-card__img {
    filter: none;
    transform: none;
  }
}
:global([data-reduced-motion='true']) .media-card,
:global([data-reduced-motion='true']) .media-card__img,
:global([data-reduced-motion='true']) .media-card__overlay {
  transition: none;
}
:global([data-reduced-motion='true']) .media-card:hover,
:global([data-reduced-motion='true']) .media-card:focus-within {
  transform: none;
}
</style>
