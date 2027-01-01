<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * MediaDetail (R2.5) — the title detail surface (`/app/media/:id`).
 *
 * Presentational: a poster-derived ambient glow behind a hero (poster + title,
 * meta, genre/cast chips, overview) with Play / Resume / +Watchlist actions, and
 * a "More like this" rail below. Driven purely by props so it is easy to test;
 * the page container (`MediaDetailPage.vue`) fetches the item + similar list and
 * wires navigation. Degrades gracefully when metadata is sparse (missing poster,
 * overview, cast, runtime…). Keyboard-operable, reduced-motion safe, no emoji.
 */
import { computed, ref, onMounted, onBeforeUnmount, watch, inject, nextTick } from 'vue';
import { routerKey } from 'vue-router';
import type { MediaItem, MediaType } from '../types/media-item';
import type { PhlixAppConfig } from '../app/types';
import { mediaTypeIcon } from '../utils/mediaTypeIcon';
import { useMediaApiBase, useMediaDirectBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import Icon from './Icon.vue';
import ThumbRating from './ThumbRating.vue';
import Button from './ui/Button.vue';
import IconButton from './ui/IconButton.vue';
import Menu from './ui/Menu.vue';
import Modal from './ui/Modal.vue';
import Chip from './ui/Chip.vue';
import MediaRow from './MediaRow.vue';
import { buildMediaItemMenu, MENU_KEYS } from './mediaItemMenu';
import PlaylistPickerModal from './PlaylistPickerModal.vue';
import { ApiClient, type TrailerEntry } from '../api/client';
import { safeHref } from '../utils/safeHref';
import { safeUrl } from '../utils/safeUrl';
import { useMessages } from '../composables/useMessages';

/** Message seam (L3): the hero action/aria labels adopt the catalog so overrides
 *  reach them; unadopted copy in this component stays inline English. */
const { t } = useMessages();

const props = withDefaults(
  defineProps<{
    item: MediaItem;
    /** Persisted resume position (seconds) — shows the Resume action when set. */
    resumeSeconds?: number | null;
    /** "More like this" items. */
    similar?: MediaItem[];
    /** Similar rail is still loading. */
    similarLoading?: boolean;
    /** Show a back affordance (emits `back`). */
    showBack?: boolean;
    /** Admin opt-in (U5): render a "Match metadata" action that emits `match`. */
    canMatch?: boolean;
    /** R13-12 — whether actor/genre/company chips navigate. The host sets this
     *  FALSE when it cannot honor the click (no owning `library_id` on the item
     *  or no `library` route registered), so the chips stop LOOKING clickable
     *  while doing nothing — a dead affordance is worse than a plain label. */
    chipsClickable?: boolean;
  }>(),
  { resumeSeconds: null, similar: () => [], similarLoading: false, showBack: true, canMatch: false, chipsClickable: true },
);

const emit = defineEmits<{
  (e: 'play', item: MediaItem): void;
  (e: 'resume', item: MediaItem): void;
  (e: 'watchlist', item: MediaItem): void;
  (e: 'info', item: MediaItem): void;
  (e: 'match', item: MediaItem): void;
  /** A cast/crew member was clicked — host navigates to the person-filtered listing.
   *  There is no per-person detail page — recorded as an accepted gap; see
   *  "Known gaps (accepted)" in README.md. */
  (e: 'actor', name: string): void;
  /** A genre chip was clicked — host navigates to the genre-filtered listing. */
  (e: 'genre', name: string): void;
  /** A production-company / studio chip was clicked — host navigates to the
   *  company-filtered listing. */
  (e: 'company', name: string): void;
  (e: 'back'): void;
  (e: 'mark-watched', item: MediaItem): void;
  (e: 'refresh', item: MediaItem): void;
  (e: 'choose-poster', item: MediaItem): void;
  (e: 'remove', item: MediaItem): void;
  (e: 'edit-metadata', item: MediaItem): void;
  /** Admin ⋯-menu "Explore item data" — host opens its raw item-data inspector
   *  for this item (mirrors `edit-metadata`; the full MediaItem is client-side). */
  (e: 'explore-data', item: MediaItem): void;
}>();

// Per-user favorite/rating/love state (Feature 17). The hero "Watchlist"/favorite
// control flips this store optimistically (the SAME contract as MediaCard's
// `onFavorite`, Step 17.3) and persists once; the host page's `watchlist` handler
// still runs for back-compat but does NOT toggle again. The base threaded into the
// store's `toggleFavorite(id, apiBase)` is the MEDIA-scoped one (M-UI-10) —
// server-scoped user-item data rides the same base as the media it annotates (the
// store keeps no global apiBase).
const userItemData = useUserItemDataStore();
const phlixConfig = inject<PhlixAppConfig | null>('phlixConfig', null);
const auth = useAuthStore();

/** Whether THIS item is currently favorited per the store (false when unknown). */
const isFavorited = computed(() => userItemData.isFavorite(props.item.id));

/**
 * Hero favorite/Watchlist handler. Flips the favorite flag in the store
 * (optimistic + rollback there) AND persists via one network call, THEN re-emits
 * `watchlist` so existing host wiring (MediaDetailPage) keeps working — the store
 * wiring is additive and matches MediaCard's `onFavorite` shape exactly so the
 * page handler (which never toggles) reads the correct post-toggle state.
 */
function onFavorite(): void {
  void userItemData.toggleFavorite(props.item.id, mediaApiBase.value);
  emit('watchlist', props.item);
}

/** Current −2..2 thumbs rating for THIS item per the store (0 when unknown). */
const loveLevel = computed(() => userItemData.likeLevel(props.item.id));

/** Whether the current user is an admin. */
const isAdmin = computed(() => auth.isAdmin);

/** Whether this item is marked watched by the user (drives the eye toggle). */
const isWatched = computed(() => userItemData.isWatched(props.item.id));

/**
 * Hero Watched handler. Flips the watched flag in the store (optimistic +
 * rollback + one markWatched/markUnwatched write there) AND re-emits
 * `mark-watched` for the host toast — mirrors `onFavorite`. Also invoked by the
 * ⋯ menu's Mark watched/unwatched item.
 */
function onWatched(): void {
  void userItemData.toggleWatched(props.item.id, mediaApiBase.value);
  emit('mark-watched', props.item);
}

/**
 * Outbound links to the metadata providers this title is matched to, built from
 * `item.external_ids` ({tmdb, imdb, tvdb, anidb, …}). TMDB movies vs. TV use
 * different path segments, so the type drives the tmdb URL. Only providers with
 * a non-empty id render.
 *
 * TMDB only catalogues films and TV, so the tmdb link is emitted ONLY for those
 * kinds. This used to be `type === 'movie' ? 'movie' : 'tv'`, which sent every
 * non-movie kind — including books, audiobooks, music and photos — to a
 * themoviedb.org/tv/ URL that cannot resolve.
 */
const TMDB_KIND: Partial<Record<MediaType, 'movie' | 'tv'>> = {
  movie: 'movie',
  series: 'tv',
  season: 'tv',
  episode: 'tv',
};

/**
 * External provider links (TMDB/IMDb/…). M-UI-11 [review ui__seceng] sink
 * census: the builders are constant `https://` templates with the wire id
 * `encodeURIComponent`-neutralised, so `external_ids` can never place a scheme
 * in position 0 — structurally safe TODAY. The template still binds through
 * `safeHref` as the second law: any future builder edit that starts taking a
 * wire-supplied base URL meets the sanitizer already in place (same guard the
 * HelpText/PageHint/PluginsPage anchors carry), never a silent regression.
 */
const providerLinks = computed<Array<{ key: string; label: string; url: string }>>(() => {
  const ids = props.item.external_ids;
  if (!ids) return [];
  const tmdbKind = TMDB_KIND[props.item.type];
  const builders: Record<string, { label: string; url: (id: string) => string }> = {
    // Omitted entirely for non-film/TV kinds — a book's tmdb id (if any) has no
    // themoviedb.org page, so a link would only 404.
    ...(tmdbKind
      ? { tmdb: { label: 'TMDB', url: (id: string) => `https://www.themoviedb.org/${tmdbKind}/${encodeURIComponent(id)}` } }
      : {}),
    imdb: { label: 'IMDb', url: (id) => `https://www.imdb.com/title/${encodeURIComponent(id)}/` },
    tvdb: { label: 'TheTVDB', url: (id) => `https://thetvdb.com/dereferrer/series/${encodeURIComponent(id)}` },
    anidb: { label: 'AniDB', url: (id) => `https://anidb.net/anime/${encodeURIComponent(id)}` },
    tvmaze: { label: 'TVmaze', url: (id) => `https://www.tvmaze.com/shows/${encodeURIComponent(id)}` },
    trakt: { label: 'Trakt', url: (id) => `https://trakt.tv/search/trakt/${encodeURIComponent(id)}` },
  };
  const links: Array<{ key: string; label: string; url: string }> = [];
  for (const [key, raw] of Object.entries(ids)) {
    const id = typeof raw === 'string' ? raw.trim() : raw != null ? String(raw).trim() : '';
    if (!id) continue;
    const b = builders[key.toLowerCase()];
    if (b) links.push({ key, label: b.label, url: b.url(id) });
  }
  return links;
});

const menuOpen = ref(false);
/** R13-01 — "Add to playlist" picker (pick existing or create new). */
const playlistPickerOpen = ref(false);

const isSeriesOrSeason = computed(() => props.item.type === 'series' || props.item.type === 'season');

const menuItems = computed(() =>
  buildMediaItemMenu(props.item, {
    isAdmin: isAdmin.value,
    isWatched: isWatched.value,
    isSeriesOrSeason: isSeriesOrSeason.value,
    canChoosePoster: isAdmin.value,
  }, t),
);

// CU-092 parity with MediaCard: the shuffle endpoint is a pure picker — the
// honest completion signal is opening the player at the first shuffled id when
// the host mounted a player route; with no route, say only "queued".
const router = inject(routerKey, null);

function onMenuSelect(menuItem: { key?: string; label: string }): void {
  const L = MENU_KEYS;
  const toasts = useToastStore();
  switch (menuItem.key) {
    case L.markWatched:
    case L.markUnwatched:
      onWatched();
      break;
    case L.addToPlaylist: {
      // R13-01: pick-existing-or-create modal replaces window.prompt-create-new.
      // The library_id fail-loud law + two-leg create/add contract (and the
      // R13-10 leg-2 undo) now live in PlaylistPickerModal.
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
          // Envelope { total_expected, total_existing, missing_episodes:[...] } \u2014
          // canonical count is missing_episodes.length (see ApiClient docblock).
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
      // CU-092 (ui__enduser #4, MediaDetail twin of the MediaCard handler):
      // "Shuffle play started." toasted while nothing ever started. The
      // endpoint returns {shuffled_ids, mode} and stores no session — play the
      // first shuffled id when the host has a player route; otherwise the
      // honest local statement is that the order is queued, never started.
      mediaScopedClient()
        .shufflePlay(props.item.id)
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
      // "Explore item data" — emit the item so the host opens its data inspector
      // (NOT a dead "isn't available yet" toast).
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
      toasts.info(t('detail.notYetAvailable', { action: menuItem.label }));
  }
}

/**
 * Persist the thumbs rating in the store (optimistic + rollback + one PUT there).
 * Bound to ThumbRating's `@cycle` ONLY (not `@update:level`) so a single thumb
 * click triggers exactly one store write + one PUT. The widget hands us the
 * already-computed NEXT level on the −2..2 axis.
 */
function onLove(next: number): void {
  void userItemData.setLike(props.item.id, next, mediaApiBase.value);
}

const fallbackIcon = computed(() => mediaTypeIcon(props.item.type));

/** A credited person (cast or crew) for the avatar layout. */
interface Person {
  name: string;
  /** Character (cast) or job (crew) sub-label; null when unknown. */
  sub: string | null;
  profileUrl: string | null;
}

/**
 * Cast for the avatar layout — prefer the rich `item.cast` objects (≤12), else
 * fall back to mapping the flat `item.actors` names (older servers / list-shape).
 */
const cast = computed<Person[]>(() => {
  const rich = props.item.cast;
  if (rich?.length) {
    return rich.slice(0, 12).map((c) => ({ name: c.name, sub: c.role ?? null, profileUrl: c.profile_url ?? null }));
  }
  return (props.item.actors ?? []).slice(0, 12).map((name) => ({ name, sub: null, profileUrl: null }));
});

/**
 * Key crew for the avatar layout — prefer the rich `item.crew` objects (≤8), else
 * fall back to the flat `item.director` as a single "Director" entry.
 */
const crew = computed<Person[]>(() => {
  const rich = props.item.crew;
  if (rich?.length) {
    return rich.slice(0, 8).map((c) => ({ name: c.name, sub: c.job ?? null, profileUrl: c.profile_url ?? null }));
  }
  if (props.item.director) return [{ name: props.item.director, sub: t('detail.director'), profileUrl: null }];
  return [];
});

/**
 * Production companies / studios as clickable chips — prefer the rich
 * `item.production_companies` (name + optional logo), else a single chip for the
 * flat `item.studio` when that's all the server sent.
 */
const companies = computed<Array<{ name: string; logoUrl: string | null }>>(() => {
  const rich = props.item.production_companies;
  if (rich?.length) return rich.map((c) => ({ name: c.name, logoUrl: c.logo_url ?? null }));
  if (props.item.studio) return [{ name: props.item.studio, logoUrl: null }];
  return [];
});

/** 1–2 letter initials for an avatar fallback when there's no profile photo. */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * phlix-ui-once-012 (S-ui-once-06) prereq, WCAG 2.5.3: the person chips'
 * aria-label SWALLOWS the content name ('Show titles with {name}'), so the
 * visible sub-role line ('Director', a character name) was never a contiguous
 * subsequence of the accessible name — axe failed every avatar-less chip.
 * Fold the sub into the label; ' — ' punctuation is stripped by axe's token
 * curation on both sides, and the screen reader gains the detail the visual
 * user already had.
 */
function personAria(p: Person): string | undefined {
  if (!props.chipsClickable) return undefined;
  const base = t('detail.showTitlesWith', { name: p.name });
  return p.sub ? `${base} — ${p.sub}` : base;
}

/** Format the resume seconds as h:mm:ss / m:ss for the Resume label. */
const resumeLabel = computed(() => {
  const s = props.resumeSeconds;
  if (!s || s <= 0) return null;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
});

/** Format bytes as a human-readable size string (e.g. "2.4 GB"). */
function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unitIndex = 0;
  let value = bytes;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }
  if (unitIndex === 0 && bytes >= 960) {
    unitIndex = 1;
    value = bytes / 1024;
  }
  if (unitIndex > 0 && Math.round(value) === 1) return `1 ${units[unitIndex]}`;
  return `${value.toFixed(value < 100 ? 1 : 0)} ${units[unitIndex]}`;
}

const loaded = ref(false);
const imgEl = ref<HTMLImageElement | null>(null);
function onLoad() {
  loaded.value = true;
}
onMounted(() => {
  if (imgEl.value?.complete) loaded.value = true;
});

// ── U3: backdrop as full-bleed page background ──────────────────────────────
/**
 * Backdrop source for the fixed page-background `<img>`: prefer the full-res
 * `/original` (`backdrop_url_large`), fall back to the w500 `backdrop_url`.
 * null when the item has neither — the layer isn't rendered at all (no empty
 * layer, no layout shift, current background unchanged).
 */
const backdropSrc = computed<string | null>(() => props.item.backdrop_url_large || props.item.backdrop_url || null);
/** Responsive `srcset` for the backdrop `<img>`; passed through as-is (already a
 *  ready-made `url w780, url w1280, …` string from the server). */
const backdropSrcset = computed<string | null>(() => props.item.backdrop_srcset || null);
/** Cross-fade the backdrop in once it decodes (respects reduced-motion in CSS). */
const backdropLoaded = ref(false);
function onBackdropLoad(): void {
  backdropLoaded.value = true;
}
// Reset the fade when the backdrop source changes (detail→detail navigation).
watch(backdropSrc, () => {
  backdropLoaded.value = false;
});

// ── Trailer (Play Trailer button + in-app YouTube embed) ────────────────────
/**
 * Trailers the SERVER has resolved for this item (`GET /api/v1/media/{id}/
 * trailers`, S-ui-once-17 / phlix-ui-once-021). The inline `trailer_url` field
 * keeps priority: a row that carries it never hits the endpoint at all, and its
 * behavior (embed modal, sanitized new-tab fallback, M-UI-11) is byte-identical
 * to before. Only rows WITHOUT the inline field fetch on demand (mount or item
 * change) and surface the answer through the same button. Local-store rows come
 * back with a `file://` url (phlix-server `TrailerResolver`) which no browser
 * can play, so they are filtered out at the sink — a `file://`-only answer never
 * lights up a dead "Play Trailer" affordance (R13-12 law). A failed fetch
 * leaves the page exactly as it was: no error surface, no block, no button.
 */
const serverTrailers = ref<TrailerEntry[]>([]);

/** Server rows whose url the {@link safeHref} sink will actually admit. */
const admissibleServerTrailers = computed<TrailerEntry[]>(() =>
  serverTrailers.value.filter(
    (row) => typeof row.url === 'string' && safeHref(row.url) !== undefined,
  ),
);

/** Whether this title has a trailer at all (drives the "Play Trailer" button). */
const hasTrailer = computed<boolean>(
  () => !!props.item.trailer_url || admissibleServerTrailers.value.length > 0,
);

/**
 * A safe in-app YouTube embed URL, or null when we can't build one. We ONLY
 * embed when the site is YouTube AND the key is a plausible video id — the key
 * is validated client-side (`/^[A-Za-z0-9_-]{1,20}$/`) before it is ever placed
 * in the iframe src, so a hostile/garbage key can never break out of the URL.
 * When null the "Play Trailer" button falls back to opening `trailer_url` in a
 * new tab. The URL is bound via `:src` (Vue escapes) — never string-injected.
 */
const YOUTUBE_KEY_RE = /^[A-Za-z0-9_-]{1,20}$/;
const youtubeEmbedUrl = computed<string | null>(() => {
  const site = props.item.trailer_site;
  const key = props.item.trailer_key;
  if (site !== 'YouTube' || !key || !YOUTUBE_KEY_RE.test(key)) return null;
  return `https://www.youtube.com/embed/${key}`;
});

/** Whether the in-app trailer modal is open. */
const trailerOpen = ref(false);

/**
 * Provide-gate: the trailer fetch targets the host's media API, and the host
 * is only configured when the component is mounted inside an app built by
 * `createPhlixApp` — which ALWAYS provides `apiBase` (see its provide block).
 * A bare component mount (unit harnesses without the app factory) therefore
 * has no host to ask and fetches nothing, rendering exactly as a trailer-less
 * row did before this endpoint was wired.
 */
const hasHostApi = inject<unknown>('apiBase', undefined) !== undefined;

/**
 * On-demand server fetch (phlix-ui-once-021). Guarded so inline-field rows
 * make ZERO requests (priority law) and late responses are discarded when the
 * item id changed or an inline field appeared while in flight. Failures are
 * swallowed to an empty list — the detail page must never block on a trailer
 * endpoint (finding recommendation: "fetch on demand, fall back to the inline
 * field"; here the fallback direction is honored by simply never surfacing a
 * failure — the row behaves exactly as a trailer-less row did before).
 */
async function loadServerTrailers(): Promise<void> {
  if (props.item.trailer_url) {
    serverTrailers.value = [];
    return;
  }
  const id = props.item.id;
  if (!id || !hasHostApi) return;
  try {
    const res = await mediaScopedClient().getTrailers(id);
    if (props.item.id !== id || props.item.trailer_url) return;
    serverTrailers.value = res.trailers;
  } catch {
    serverTrailers.value = [];
  }
}

onMounted(loadServerTrailers);
watch(() => [props.item.id, props.item.trailer_url] as const, loadServerTrailers);

/**
 * Play the trailer. Prefer the in-app YouTube embed modal (safe, validated key);
 * otherwise open `trailer_url` — passed through `safeHref` (M-UI-11: it is
 * provider/plugin-supplied wire data) — in a new tab with
 * `noopener,noreferrer`. An unsafe scheme simply does not open. With no inline
 * field (or one the sanitizer refuses), fall through to the first admissible
 * server-resolved trailer from {@link loadServerTrailers}, same sink, same law.
 */
function onPlayTrailer(): void {
  if (youtubeEmbedUrl.value) {
    trailerOpen.value = true;
    return;
  }
  // One sink, two sources (CU-101 keeps the reviewed window.open census
  // intact): the inline field wins; with no inline field — or one the
  // sanitizer refuses — the first admissible server row takes its place.
  const inlineUrl = props.item.trailer_url ? safeHref(props.item.trailer_url) : undefined;
  const serverRow = admissibleServerTrailers.value[0];
  const serverUrl = serverRow ? safeHref(serverRow.url) : undefined;
  const url = inlineUrl ?? serverUrl;
  if (url && typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

// ── Title logo overlay ──────────────────────────────────────────────────────
/** Title-logo URL (signed local PNG or remote SVG); null → plain text title. */
const logoUrl = computed<string | null>(() => props.item.logo_url || null);
/** Set when the logo image fails to load so we fall back to the text title. */
const logoFailed = ref(false);
function onLogoError(): void {
  logoFailed.value = true;
}
/** Show the image logo only when we have a URL and it hasn't failed to load. */
const showLogo = computed<boolean>(() => !!logoUrl.value && !logoFailed.value);
// Reset the error flag when navigating between items (item swapped in place).
watch(logoUrl, () => {
  logoFailed.value = false;
});

// ── U4: theme-music player ──────────────────────────────────────────────────
// Resolve the streamable theme URL against the media base (absolute URLs pass
// through). Injected the same way SeriesDetail does; safe empty-string defaults
// so the component still mounts in tests that don't provide the media bases.
const mediaApiBase = useMediaApiBase();

// Media-scoped menu calls (download / missing-episodes / shuffle) go through a
// re-based client (M-UI-10) instead of the raw `api` singleton — same reasoning as
// MediaCard: on a hub-hosted mount the media paths exist only behind the relay-proxy
// base that `mediaApiBase` tracks, never on the hub's own origin.
let mediaClient: ApiClient | null = null;
function mediaScopedClient(): ApiClient {
  if (!mediaClient) mediaClient = new ApiClient({ baseUrl: mediaApiBase.value });
  else mediaClient.setBaseUrl(mediaApiBase.value);
  return mediaClient;
}
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc, imgSrcset } = useImageSrc();
const mediaDirectBase = useMediaDirectBase();

/** Fully-resolved theme audio URL, or null when the item has no theme. */
const themeAudioUrl = computed<string | null>(() => {
  const url = props.item.theme_audio_url;
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  const base = mediaDirectBase.value || mediaApiBase.value || (phlixConfig?.apiBase ?? '');
  return `${base}${url}`;
});

/** localStorage key for the remembered mute preference (across items/sessions). */
const THEME_MUTED_KEY = 'phlix.theme.muted';
/** Gentle volume when the viewer unmutes the theme. */
const THEME_UNMUTED_VOLUME = 0.35;

function readThemeMuted(): boolean {
  if (typeof localStorage === 'undefined') return true; // default muted
  try {
    // Absent (never chosen) → muted, honoring browser autoplay policy.
    return localStorage.getItem(THEME_MUTED_KEY) !== 'false';
  } catch {
    return true;
  }
}
function writeThemeMuted(muted: boolean): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(THEME_MUTED_KEY, muted ? 'true' : 'false');
  } catch {
    /* quota / private mode — ignore */
  }
}

const themeAudioEl = ref<HTMLAudioElement | null>(null);
/** Viewer's remembered mute preference (persisted). Muted by default. */
const themeMuted = ref(readThemeMuted());
/** True once the viewer explicitly stops the theme this visit (hides the toggle). */
const themeStopped = ref(false);

const themeIcon = computed(() => (themeMuted.value ? 'mute' : 'volume'));
const themeToggleLabel = computed(() =>
  themeMuted.value ? t('player.themeUnmute') : t('player.themeMute'),
);

/** Apply the current muted/volume state to the element. */
function applyThemeVolume(): void {
  const el = themeAudioEl.value;
  if (!el) return;
  el.muted = themeMuted.value;
  el.volume = themeMuted.value ? 0 : THEME_UNMUTED_VOLUME;
}

/** Start muted+looping autoplay (browsers allow muted autoplay without a gesture). */
function startThemeAudio(): void {
  const el = themeAudioEl.value;
  if (!el || themeStopped.value) return;
  applyThemeVolume();
  const p = el.play();
  if (p != null) p.catch(() => {}); // autoplay blocked / not-ready — non-fatal
}

/** Stop + tear down the audio so themes never overlap or leak. */
function stopThemeAudio(): void {
  const el = themeAudioEl.value;
  if (!el) return;
  el.pause();
  el.src = '';
  el.load();
}

/** Toggle mute; raises to a gentle volume when unmuting. Persists the choice. */
function onToggleThemeMute(): void {
  themeMuted.value = !themeMuted.value;
  writeThemeMuted(themeMuted.value);
  applyThemeVolume();
  // Unmuting after a blocked autoplay is a user gesture — (re)start playback.
  if (!themeMuted.value) startThemeAudio();
}

/** Fully stop the theme for this visit and hide the control. */
function onStopTheme(): void {
  themeStopped.value = true;
  stopThemeAudio();
}

onMounted(() => {
  if (themeAudioUrl.value) startThemeAudio();
});

// Re-arm when navigating between items (the page container swaps `item` in place
// rather than remounting): stop the old theme, reset, and start the new one.
// The RESTART must wait for `nextTick` (M1): watchers run pre-flush, i.e. before
// Vue patches the element's `:src`. Playing synchronously here would `play()` on
// the element whose src `stopThemeAudio()` just cleared — a rejection swallowed
// by the autoplay catch, leaving the new theme silent forever. After the tick the
// element carries the NEW url; the guard drops the restart if the url changed
// (or cleared) again in the meantime.
watch(themeAudioUrl, (next, prev) => {
  if (next === prev) return;
  stopThemeAudio();
  themeStopped.value = false;
  if (next) {
    void nextTick(() => {
      if (themeAudioUrl.value) startThemeAudio();
    });
  }
});

onBeforeUnmount(() => {
  stopThemeAudio();
});
</script>

<template>
  <article class="media-detail">
    <!-- U3: full-bleed page backdrop. A fixed layer behind the content holds a
         lazily-loaded <img> (responsive via srcset) + a dim/blur scrim so
         foreground text stays legible in both themes. Rendered only when a
         backdrop exists — no empty layer, no layout shift otherwise. -->
    <div v-if="backdropSrc" class="media-detail__backdrop" aria-hidden="true">
      <img
        class="media-detail__backdrop-img"
        :class="{ 'is-loaded': backdropLoaded }"
        :src="imgSrc(backdropSrc)"
        :srcset="imgSrcset(backdropSrcset) || undefined"
        sizes="100vw"
        alt=""
        loading="lazy"
        decoding="async"
        fetchpriority="high"
        @load="onBackdropLoad"
      />
      <div class="media-detail__backdrop-scrim" />
    </div>

    <!-- U4: theme-music audio. Muted+looping autoplay; the hero control (below)
         unmutes/stops it. Visually hidden + inert; never overlaps between items. -->
    <audio
      v-if="themeAudioUrl"
      ref="themeAudioEl"
      :src="themeAudioUrl"
      class="media-detail__theme-audio"
      loop
      preload="auto"
      aria-hidden="true"
      tabindex="-1"
    />

    <!-- S19: poster-derived ambient wash + its scrim. The ambient is a faint,
         heavily-blurred poster background; on a title with an ambient but NO
         backdrop image it had no darkening overlay, so a bright poster could
         wash out the light hero text. Mirror the backdrop's scrim as a *sibling*
         layer (a child/pseudo would inherit the ambient's opacity:0.18 +
         blur(60px) and be crushed) to restore legibility.

         The scrim is gated on `!backdropSrc` (the SAME source the backdrop layer
         uses to decide whether to render) so it paints ONLY in the backdrop-less
         case. When a backdrop is present its own `.media-detail__backdrop-scrim`
         already darkens the hero, so also painting the ambient scrim would stack
         two scrims and over-darken the hero. -->
    <template v-if="item.poster_url">
      <div
        class="media-detail__ambient"
        :style="{ backgroundImage: `url(&quot;${safeUrl(imgSrc(item.poster_url))}&quot;)` }"
        aria-hidden="true"
      />
      <div v-if="!backdropSrc" class="media-detail__ambient-scrim" aria-hidden="true" />
    </template>

    <div class="media-detail__bar">
      <Button v-if="showBack" variant="ghost" size="sm" left-icon="arrow-left" @click="emit('back')">{{ t('player.back') }}</Button>
    </div>

    <div class="media-detail__hero">
      <div class="media-detail__poster">
        <img
          v-if="item.poster_url"
          ref="imgEl"
          class="media-detail__img"
          :class="{ 'is-loaded': loaded }"
          :src="imgSrc(item.poster_url)"
          :alt="item.name"
          decoding="async"
          fetchpriority="high"
          @load="onLoad"
        />
        <div v-else class="media-detail__fallback" aria-hidden="true"><Icon :name="fallbackIcon" /></div>
      </div>

      <div class="media-detail__info">
        <!-- Title logo overlay: prefer the artwork logo (local PNG or remote
             SVG); a plain <img> handles both. Falls back to the text title when
             absent or on load error. `:src` binding keeps the URL escaped. -->
        <img
          v-if="showLogo"
          class="media-detail__logo"
          :src="imgSrc(logoUrl)!"
          :alt="item.name"
          decoding="async"
          @error="onLogoError"
        />
        <h1 v-else class="media-detail__title">{{ item.name }}</h1>

        <div class="media-detail__meta numeric">
          <span v-if="item.year" class="media-detail__meta-item">
            <Icon name="calendar" class="media-detail__meta-icon" />{{ item.year }}
          </span>
          <span v-if="item.rating" class="media-detail__cert">{{ item.rating }}</span>
          <span v-if="item.runtime" class="media-detail__meta-item">{{ t('media.runtimeMinutes', { minutes: item.runtime }) }}</span>
          <span class="media-detail__type">{{ item.type }}</span>
        </div>

        <div v-if="item.genres?.length" class="media-detail__genres">
          <Chip
            v-for="g in item.genres"
            :key="g"
            size="sm"
            class="media-detail__genre"
            :disabled="!chipsClickable"
            :aria-label="chipsClickable ? t('detail.showNameTitles', { name: g }) : undefined"
            @click="emit('genre', g)"
          >
            {{ g }}
          </Chip>
        </div>

        <div v-if="companies.length" class="media-detail__companies">
          <span class="media-detail__companies-label">{{ t('detail.studios') }}</span>
          <div class="media-detail__company-list">
            <Chip
              v-for="c in companies"
              :key="c.name"
              size="sm"
              class="media-detail__company"
              :disabled="!chipsClickable"
              :aria-label="chipsClickable ? t('detail.showNameTitles', { name: c.name }) : undefined"
              @click="emit('company', c.name)"
            >
              <img
                v-if="c.logoUrl"
                class="media-detail__company-logo"
                :src="imgSrc(c.logoUrl)"
                :alt="c.name"
                loading="lazy"
                decoding="async"
              />
              <span>{{ c.name }}</span>
            </Chip>
          </div>
        </div>

        <p class="media-detail__overview">{{ item.overview || t('detail.noOverview') }}</p>

        <div class="media-detail__actions">
          <Button variant="solid" left-icon="play" @click="emit('play', item)">{{ t('player.play') }}</Button>
          <Button v-if="resumeLabel" variant="outline" left-icon="rewind" @click="emit('resume', item)">
            {{ t('player.resume') }} <span class="media-detail__resume-at numeric">{{ resumeLabel }}</span>
          </Button>
          <!-- [ Play Trailer ] — only when the item has a trailer. Opens the
               in-app YouTube embed modal when we can build a safe embed URL,
               else opens the raw trailer_url in a new tab. -->
          <Button
            v-if="hasTrailer"
            variant="outline"
            left-icon="film"
            class="media-detail__trailer-btn"
            @click="onPlayTrailer"
          >
            {{ t('detail.playTrailer') }}
          </Button>
          <Button
            variant="ghost"
            class="media-detail__favorite"
            :class="{ 'is-active': isFavorited }"
            :left-icon="isFavorited ? 'bookmark' : 'bookmark-plus'"
            :aria-label="isFavorited ? t('itemActions.removeFavorite') : t('itemActions.addFavorite')"
            :aria-pressed="isFavorited ? 'true' : 'false'"
            @click="onFavorite"
          >
            {{ isFavorited ? t('itemActions.inFavorites') : t('itemActions.watchlist') }}
          </Button>
          <!-- phlix-ui-once-012 (S-ui-once-06) prereq, WCAG 2.5.3: this is a
               standard aria-pressed toggle — its visible slot text IS the
               accessible name ('Mark watched' / 'Watched'), and aria-pressed
               announces state. The old aria-label ('Mark as watched') made the
               visible 'Mark watched' a non-contiguous subsequence of the name.
               Favorite keeps its label: it carries icon+text where the label
               resolves the bookmark-phrase ambiguity, and axe did not flag it. -->
          <Button
            variant="ghost"
            class="media-detail__watched"
            :class="{ 'is-active': isWatched }"
            :left-icon="isWatched ? 'eye' : 'eye-off'"
            :aria-pressed="isWatched ? 'true' : 'false'"
            @click="onWatched"
          >
            {{ isWatched ? t('itemActions.watched') : t('itemActions.markWatched') }}
          </Button>
          <!-- [ Rating ] — thumbs up/down (−2..2 like_level). Only `@cycle` is
               bound (NOT `@update:level`) so each thumb click triggers exactly ONE
               store write + ONE PUT. -->
          <ThumbRating :level="loveLevel" @cycle="onLove" />

          <!-- [ Theme music ] — U4. Only when the item has a theme and the viewer
               hasn't stopped it this visit. Mute/unmute toggles the low-volume
               loop; the adjacent stop button tears it down + hides the control. -->
          <div v-if="themeAudioUrl && !themeStopped" class="media-detail__theme">
            <IconButton
              variant="ghost"
              class="media-detail__theme-btn"
              :name="themeIcon"
              :label="themeToggleLabel"
              :pressed="!themeMuted"
              @click="onToggleThemeMute"
            />
            <IconButton
              variant="ghost"
              class="media-detail__theme-btn"
              name="x"
              :label="t('player.themeStop')"
              @click="onStopTheme"
            />
          </div>

          <!-- [ ⋯ Menu ] — bind the trigger to the Menu's own `toggle` (from the
               slot); `.stop` keeps the click off the surrounding actions but also
               stops it reaching the Menu wrapper, so `toggle` must open it. -->
          <Menu v-model:open="menuOpen" :items="menuItems" @select="onMenuSelect">
            <template #default="{ toggle }">
              <IconButton
                variant="ghost"
                name="more"
                :label="t('itemActions.moreActions')"
                :aria-expanded="menuOpen ? 'true' : 'false'"
                aria-haspopup="menu"
                @click.stop.prevent="toggle"
              />
            </template>
          </Menu>

          <Button v-if="canMatch" variant="outline" left-icon="search" @click="emit('match', item)">{{ t('itemActions.matchMetadata') }}</Button>
        </div>

        <div v-if="providerLinks.length" class="media-detail__links">
          <span class="media-detail__links-label">{{ t('detail.links') }}</span>
          <div class="media-detail__links-list">
            <a
              v-for="link in providerLinks"
              :key="link.key"
              class="media-detail__link"
              :href="safeHref(link.url)"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="t('detail.openExternal', { provider: link.label })"
            >
              <span>{{ link.label }}</span>
              <Icon name="arrow-right" class="media-detail__link-icon" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div v-if="crew.length || cast.length" class="media-detail__credits">
          <section v-if="crew.length" class="media-detail__credit-group">
            <h2 class="media-detail__credit-heading">{{ t('detail.crew') }}</h2>
            <ul class="media-detail__people">
              <li v-for="(p, i) in crew" :key="`crew-${i}-${p.name}`">
                <button
                  type="button"
                  class="media-detail__person"
                  :disabled="!chipsClickable"
                  :aria-label="personAria(p)"
                  @click="chipsClickable && emit('actor', p.name)"
                >
                  <span class="media-detail__avatar">
                    <img
                      v-if="p.profileUrl"
                      class="media-detail__avatar-img"
                      :src="imgSrc(p.profileUrl)"
                      :alt="p.name"
                      loading="lazy"
                      decoding="async"
                    />
                    <span
                      v-else
                      class="media-detail__avatar-initials"
                      :data-initials="initials(p.name)"
                      aria-hidden="true"
                    ></span>
                  </span>
                  <span class="media-detail__person-name">{{ p.name }}</span>
                  <!-- phlix-ui-once-012: the {{ ' ' }} expression text node carries a
                       REAL DOM space between the name and sub text nodes. Static
                       whitespace between elements is condensed away by the compiler,
                       and axe's visible-text collector joins child text with '' —
                       'Denis OkonkwoDirector' tokenizes to one fused word that no
                       folded aria-label can contain. A leading normal space is
                       collapsed visually (display:block line-lead or inline-space
                       collapse), so the layout is byte-stable. -->
                  <span v-if="p.sub" class="media-detail__person-sub">{{ ' ' }}{{ p.sub }}</span>
                </button>
              </li>
            </ul>
          </section>

          <section v-if="cast.length" class="media-detail__credit-group">
            <h2 class="media-detail__credit-heading">{{ t('detail.cast') }}</h2>
            <ul class="media-detail__people">
              <li v-for="(p, i) in cast" :key="`cast-${i}-${p.name}`">
                <button
                  type="button"
                  class="media-detail__person"
                  :disabled="!chipsClickable"
                  :aria-label="personAria(p)"
                  @click="chipsClickable && emit('actor', p.name)"
                >
                  <span class="media-detail__avatar">
                    <img
                      v-if="p.profileUrl"
                      class="media-detail__avatar-img"
                      :src="imgSrc(p.profileUrl)"
                      :alt="p.name"
                      loading="lazy"
                      decoding="async"
                    />
                    <span
                      v-else
                      class="media-detail__avatar-initials"
                      :data-initials="initials(p.name)"
                      aria-hidden="true"
                    ></span>
                  </span>
                  <span class="media-detail__person-name">{{ p.name }}</span>
                  <!-- phlix-ui-once-012: expression-space text node (see crew block) —
                       axe joins child text with '' and the fused 'NameRole' token
                       breaks the contained-name check. -->
                  <span v-if="p.sub" class="media-detail__person-sub">{{ ' ' }}{{ p.sub }}</span>
                </button>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>

    <section v-if="item.files?.length" class="media-detail__files">
      <h2 class="media-detail__files-heading">{{ t('detail.files') }}</h2>
      <ul class="media-detail__files-list">
        <li v-for="(file, i) in item.files" :key="i" class="media-detail__file">
          <span class="media-detail__file-path">{{ file.path }}</span>
          <span class="media-detail__file-meta">
            <span v-if="file.container" class="media-detail__file-container">{{ file.container }}</span>
            <span v-if="file.resolution" class="media-detail__file-resolution">{{ file.resolution }}</span>
            <span class="media-detail__file-size">{{ formatBytes(file.size_bytes) }}</span>
          </span>
        </li>
      </ul>
    </section>

    <MediaRow
      v-if="similarLoading || similar.length"
      class="media-detail__similar"
      :title="t('detail.moreLikeThis')"
      :items="similar"
      :loading="similarLoading"
      hide-when-empty
      @play="emit('play', $event)"
      @watchlist="emit('watchlist', $event)"
      @info="emit('info', $event)"
    />

    <!-- In-app trailer embed. Rendered only when we could build a SAFE YouTube
         embed URL (site === YouTube + validated key); the src is bound via
         `:src` so Vue escapes it — the key is never string-injected into HTML.
         The frame is SANDBOXED (S-once-045): the embed needs scripts, its own
         origin, autoplay and the Presentation API to play, and gets nothing
         else — no top-navigation, no forms, no popups — so a trailer_key
         poisoned upstream cannot drive the host page. -->

    <Modal v-if="youtubeEmbedUrl" v-model="trailerOpen" :title="t('detail.trailerModalTitle', { name: item.name })" size="lg">
      <div class="media-detail__trailer-embed">
        <iframe
          class="media-detail__trailer-iframe"
          :src="youtubeEmbedUrl"
          :title="t('detail.trailerFrameTitle', { name: item.name })"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          referrerpolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-autoplay"
        />
      </div>
    </Modal>

    <!-- R13-01 — pick-existing-or-create "Add to playlist" dialog. -->
    <PlaylistPickerModal
      v-if="playlistPickerOpen"
      :model-value="true"
      :item="item"
      @update:model-value="playlistPickerOpen = false"
    />
  </article>
</template>

<style scoped>
.media-detail {
  position: relative;
  max-width: none;
  margin: 0 auto;
  padding: var(--space-6);
}

/* poster-derived ambient glow */
.media-detail__ambient {
  position: absolute;
  inset: 0 0 auto 0;
  height: 60vh;
  z-index: 0;
  background-size: cover;
  background-position: center top;
  opacity: 0.18;
  filter: blur(60px) saturate(1.3);
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, #000, transparent);
  mask-image: linear-gradient(to bottom, #000, transparent);
}

/* S19: mirror .media-detail__backdrop-scrim onto the poster-derived ambient so
   the hero text stays legible when a title has an ambient wash but NO backdrop
   image. The darkening is theme-DERIVED: every stop is a mix of the app surface
   (`--bg`) rather than a fixed black, so the scrim darkens the hero on the dark
   themes (Nocturne/Midnight) and LIGHTENS it toward the page on Daylight —
   matching the theme-following hero text (`--text` / `--text-muted`) instead of
   fighting it. Top→bottom + left→right bias + 2px blur as the backdrop scrim; a
   sibling layer, sized + bottom-masked to the ambient's 60vh band. It must NOT
   be a child/pseudo of .media-detail__ambient — that element's
   opacity:0.18 + filter:blur(60px) would crush and blur the scrim to nothing. */
.media-detail__ambient-scrim {
  position: absolute;
  inset: 0 0 auto 0;
  height: 60vh;
  z-index: 0;
  pointer-events: none;
  -webkit-backdrop-filter: blur(2px) saturate(1.05);
  backdrop-filter: blur(2px) saturate(1.05);
  background:
    linear-gradient(to bottom, color-mix(in srgb, var(--bg, #000) 55%, transparent) 0%, color-mix(in srgb, var(--bg, #000) 35%, transparent) 35%, var(--bg, rgba(0, 0, 0, 0.9)) 100%),
    linear-gradient(to right, color-mix(in srgb, var(--bg, #000) 55%, transparent) 0%, transparent 60%);
  -webkit-mask-image: linear-gradient(to bottom, #000, transparent);
  mask-image: linear-gradient(to bottom, #000, transparent);
}

/* U3: full-bleed page backdrop — a fixed layer behind the content holding a
   responsive <img> + a dim/blur scrim so title/meta/overview stay legible in
   both the dark and daylight themes. Scoped to the detail view; does not touch
   the global/app background. */
.media-detail__backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  /* Fade the whole layer out toward the page bottom so the content region below
     the hero reads on the plain app surface (no hard image edge). */
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0) 70%);
  mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0) 70%);
}
.media-detail__backdrop-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  opacity: 0;
  transition: opacity var(--dur-slow) var(--ease-out);
}
.media-detail__backdrop-img.is-loaded {
  opacity: 1;
}
/* Scrim: a strong theme-derived gradient + slight blur. Every stop mixes the
   app surface color (`--bg`) — the top→bottom + left→right bias DARKENS the
   hero on the dark themes (Nocturne/Midnight, where `--bg` is near-black and
   the hero text is light) and LIGHTENS toward the page on Daylight (where
   `--bg` is near-white and the hero text is dark). The 100% stop bottoms out
   into the real page background rather than a fixed black. This is what keeps
   the hero text readable regardless of the image's own brightness and of the
   theme's text color. */
.media-detail__backdrop-scrim {
  position: absolute;
  inset: 0;
  -webkit-backdrop-filter: blur(2px) saturate(1.05);
  backdrop-filter: blur(2px) saturate(1.05);
  background:
    linear-gradient(to bottom, color-mix(in srgb, var(--bg, #000) 55%, transparent) 0%, color-mix(in srgb, var(--bg, #000) 35%, transparent) 35%, var(--bg, rgba(0, 0, 0, 0.9)) 100%),
    linear-gradient(to right, color-mix(in srgb, var(--bg, #000) 55%, transparent) 0%, transparent 60%);
}

@media (prefers-reduced-motion: reduce) {
  .media-detail__backdrop-img {
    transition: none;
    opacity: 1;
  }
}

/* U4: theme-music audio is inert + visually hidden (the control drives it). */
.media-detail__theme-audio {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.media-detail__bar {
  position: relative;
  z-index: 1;
  margin-bottom: var(--space-4);
}

.media-detail__hero {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 280px) 1fr;
  gap: var(--space-8);
  align-items: start;
}

.media-detail__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: linear-gradient(145deg, var(--surface-3), var(--surface));
  box-shadow: var(--shadow-4);
}
.media-detail__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity var(--dur-slow) var(--ease-out);
}
.media-detail__img.is-loaded {
  opacity: 1;
}
.media-detail__fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 3rem;
  color: var(--text-subtle);
}

.media-detail__title {
  font-family: var(--font-display);
  font-weight: var(--font-bold);
  font-size: var(--text-3xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin-bottom: var(--space-3);
  /* S19: subtle legibility shadow — belt-and-suspenders on top of the ambient
     scrim. On the dark themes (Nocturne/Midnight) the hero text is light and
     this dark halo keeps it readable over a bright poster ambient even where
     the scrim thins; on Daylight the text is dark and its legibility comes from
     the theme-following scrim, so the halo is effectively a no-op there. Soft
     blur, no visible offset ridge → not embossed. */
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

/* Title-logo overlay — a fitted title artwork in place of the text title.
   Transparent PNGs / SVGs sit on the hero; capped so tall logos stay tidy. */
.media-detail__logo {
  display: block;
  max-width: min(100%, 420px);
  max-height: 160px;
  width: auto;
  height: auto;
  object-fit: contain;
  margin-bottom: var(--space-3);
}

.media-detail__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  color: var(--text-muted);
  font-size: var(--text-sm);
  margin-bottom: var(--space-4);
  /* S19: subtle legibility shadow (see .media-detail__title). */
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
}
.media-detail__meta-item {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}
.media-detail__meta-icon {
  font-size: var(--text-sm);
}
.media-detail__cert {
  padding: 1px var(--space-2);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-weight: var(--font-semibold);
  font-size: var(--text-xs);
}
.media-detail__type {
  text-transform: capitalize;
  /* S326: the type chip shares the row's --text-muted class. It used to be
     --text-subtle, which passes its token lock on plain resting surfaces but
     not over the hero scrim — measured 4.18:1 on Daylight (needs ≥4.5:1) in
     src/test/ambient-scrim-contrast.browser.test.ts. */
  color: var(--text-muted);
}

.media-detail__genres {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}
/* Each genre chip filters the listing by that genre (Chip is the single interactive control). */
.media-detail__genre:hover {
  border-color: var(--accent-ring);
  color: var(--text);
}

.media-detail__companies {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin-bottom: var(--space-5);
}
.media-detail__companies-label {
  color: var(--text-subtle);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
}
.media-detail__company-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
/* Each studio chip filters the listing by that company (Chip is the single interactive control). */
.media-detail__company:hover {
  border-color: var(--accent-ring);
  color: var(--text);
}
.media-detail__company-logo {
  height: 1.1em;
  max-width: 4em;
  object-fit: contain;
  vertical-align: middle;
}

.media-detail__overview {
  max-width: 60ch;
  color: var(--text-muted);
  line-height: var(--leading-relaxed, 1.6);
  margin-bottom: var(--space-6);
  /* S19: subtle legibility shadow (see .media-detail__title). */
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.media-detail__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-bottom: var(--space-6);
}
.media-detail__resume-at {
  margin-left: var(--space-1);
  opacity: 0.8;
  font-size: var(--text-xs);
}
/* Favorited state: the hero favorite button reads filled + amber so it matches
   the card's bookmark and signals the item is saved. */
.media-detail__favorite.is-active {
  color: var(--accent);
}
.media-detail__favorite.is-active :deep(svg) {
  fill: currentColor;
}

/* Watched state on the hero eye button reads amber like the favorite button. */
.media-detail__watched.is-active {
  color: var(--accent);
}

/* U4: theme-music control — a small unobtrusive icon pair (mute/unmute + stop)
   built from the shared <IconButton variant="ghost">, matching the ⋯ menu
   trigger's icon-only language. The unmuted state uses IconButton's own pressed
   affordance (via the `pressed` prop); this wrapper just lays the pair out. */
.media-detail__theme {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

/* Outbound provider links (TMDB / IMDb / TVDB / AniDB …). */
.media-detail__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin-bottom: var(--space-6);
}
.media-detail__links-label {
  color: var(--text-subtle);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
}
.media-detail__links-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.media-detail__link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  border: 1px solid var(--border-strong);
  background: var(--surface-2);
  color: var(--text-muted);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  text-decoration: none;
  transition: border-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.media-detail__link:hover {
  border-color: var(--accent-ring);
  color: var(--text);
}
.media-detail__link:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.media-detail__link-icon {
  font-size: 0.85em;
  transform: rotate(-45deg);
  opacity: 0.7;
}

.media-detail__credits {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  margin: 0;
}
.media-detail__credit-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.media-detail__credit-heading {
  color: var(--text-subtle);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
}
/* Cast/crew are a grid of poster-shaped cards — the SAME 2:3 tile + caption as
   the library/season cards (was a wall of small round avatars). */
.media-detail__people {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--space-5);
  list-style: none;
  margin: 0;
  padding: 0;
}
/* Each person is a button that filters the listing by their name. */
.media-detail__person {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-2);
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background: none;
  color: inherit;
  cursor: pointer;
  text-align: left;
  transition: transform var(--dur-slow) var(--ease-out);
}
.media-detail__person:hover .media-detail__avatar {
  transform: translateY(-6px) scale(1.02);
  box-shadow: var(--shadow-4);
}
/* R13-12: a non-clickable chip (no owning library / no route) must not wear
 * the click costume — no lift, no pointer, honest plain-label presentation. */
.media-detail__person:disabled {
  cursor: default;
}
.media-detail__person:disabled:hover .media-detail__avatar {
  transform: none;
  box-shadow: none;
}
.media-detail__person:hover .media-detail__person-name {
  color: var(--text);
}
.media-detail__person:focus-visible {
  outline: none;
}
.media-detail__person:focus-visible .media-detail__avatar {
  box-shadow: var(--shadow-2), 0 0 0 3px var(--accent-ring);
}
.media-detail__avatar {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: linear-gradient(145deg, var(--surface-3), var(--surface));
  box-shadow: var(--shadow-2);
  transition: transform var(--dur-slow) var(--ease-out), box-shadow var(--dur-slow) var(--ease-out);
}
.media-detail__avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.media-detail__avatar-initials {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-muted);
  letter-spacing: var(--tracking-tight);
}
/* Initials ride in via attr() (phlix-ui-once-012): decorative text stays out
   of the DOM text stream the axe contained-name check reads. */
.media-detail__avatar-initials::before {
  content: attr(data-initials);
}
.media-detail__person-name {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--text-muted);
  line-height: var(--leading-tight, 1.2);
}
.media-detail__person-sub {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  line-height: var(--leading-tight, 1.2);
}
@media (prefers-reduced-motion: reduce) {
  .media-detail__person,
  .media-detail__avatar {
    transition: none;
  }
  .media-detail__person:hover .media-detail__avatar {
    transform: none;
  }
}

.media-detail__similar {
  position: relative;
  z-index: 1;
  margin-top: var(--space-10);
}

/* Trailer embed — a responsive 16:9 frame inside the modal body. */
.media-detail__trailer-embed {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  border-radius: var(--radius-md);
  overflow: hidden;
}
.media-detail__trailer-iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.media-detail__files {
  position: relative;
  z-index: 1;
  margin-top: var(--space-8);
  padding-top: var(--space-6);
  border-top: 1px solid var(--border-subtle);
  max-width: 800px;
}
.media-detail__files-heading {
  color: var(--text-subtle);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
  margin-bottom: var(--space-3);
}
.media-detail__files-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.media-detail__file {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-4);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  font-size: var(--text-sm);
}
.media-detail__file-path {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  color: var(--text-muted);
  word-break: break-all;
  flex: 1;
  min-width: 0;
}
.media-detail__file-meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
  color: var(--text-subtle);
  font-size: var(--text-xs);
}
.media-detail__file-container {
  font-family: var(--font-mono, monospace);
  text-transform: uppercase;
}
.media-detail__file-resolution {
  font-family: var(--font-mono, monospace);
}
.media-detail__file-size {
  font-family: var(--font-mono, monospace);
  color: var(--text-muted);
}

@media (max-width: 720px) {
  .media-detail__hero {
    grid-template-columns: 1fr;
  }
  .media-detail__poster {
    max-width: 220px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .media-detail__img {
    transition: none;
  }
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .media-detail__ambient-scrim {
    background:
      linear-gradient(to bottom, rgba(11, 10, 8, 0.55) 0%, rgba(11, 10, 8, 0.35) 35%, var(--bg, rgba(0, 0, 0, 0.9)) 100%),
      linear-gradient(to right, rgba(11, 10, 8, 0.55) 0%, transparent 60%);
  }
  .media-detail__backdrop-scrim {
    background:
      linear-gradient(to bottom, rgba(11, 10, 8, 0.55) 0%, rgba(11, 10, 8, 0.35) 35%, var(--bg, rgba(0, 0, 0, 0.9)) 100%),
      linear-gradient(to right, rgba(11, 10, 8, 0.55) 0%, transparent 60%);
  }
}

</style>
