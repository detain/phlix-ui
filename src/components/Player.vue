<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script lang="ts">
/**
 * W109 S505 — code-resident survival sentinel for the center-cluster ±10s transport
 * (AD-14). Exported so it is a real (used) module binding — it trips neither
 * `noUnusedLocals` (vue-tsc) nor `no-unused-vars` (eslint) — pinning that this
 * Player.vue change reached the shipped artifact. Nothing consumes it at runtime.
 */
export const S505_CENTER_TRANSPORT_TOKEN = 'S505TRANSPORT10X9P3';

/**
 * W110 S512 — code-resident survival sentinel for hide-when-hidden chrome focus
 * containment (AD-11). Exported so it is a real (used) module binding — it trips
 * neither `noUnusedLocals` (vue-tsc) nor `no-unused-vars` (eslint) — pinning that
 * this Player.vue change reached the shipped artifact. Nothing consumes it at runtime.
 */
export const S512_CHROME_FOCUS_TOKEN = 'S512CHROMEX9P6';
</script>

<script setup lang="ts">
/**
 * Player (R3.1 — shell + chrome) — the redo player surface.
 *
 * Rebuilt on `usePlayerStore` (R1.3) and the icon primitives, porting the locked
 * R0 art direction (`src/dev/mockups/player-chrome.html`): gradient scrims, a
 * "Now playing" metadata overlay, a big animated center play/pause, and a basic
 * bottom control bar (click-to-seek progress + time + mute + fullscreen). The
 * `<video>` and the store stay in sync both ways. Chrome auto-hides while playing
 * and reappears on pointer move / focus / tap (always shown while paused).
 *
 * Later steps layered on the rich scrubber (R3.2), keyboard map (R3.3),
 * volume/speed/track menus (R3.4), captions (R3.5), ambient/theater (R3.6),
 * PiP/mini-player (R3.7), and resume/up-next/autoplay + the "needs transcode"
 * guard (R3.8). PlayerPage integration (real stream-URL resolution + the
 * route-leave mini-player toggle) is R3.9.
 */
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount, inject } from 'vue';
import { routerKey } from 'vue-router';
import type { MediaItem } from '../types/media-item';
import type { SyncPlayRoom } from '../types/syncplay';
import type { PhlixAppConfig } from '../app/types';
import { usePlayerStore } from '../stores/usePlayerStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useLoudnessNormalization } from '../composables/useLoudnessNormalization';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useToastStore } from '../stores/useToastStore';
import Icon from './Icon.vue';
import ThumbRating from './ThumbRating.vue';
import Scrubber, { type Chapter } from './player/Scrubber.vue';
import { formatTime } from './player/format-time';
import { useMessages } from '../composables/useMessages';
import type { MessageKey } from '../i18n/messages';
import { useMediaApiBase } from '../composables/useApiBase';
import { useHlsTranscode } from '../composables/useHlsTranscode';
import { playbackBlockingMessage } from '../pages/playerErrors';
import { useTrickplay } from '../composables/useTrickplay';
import type { UseResumeReporter } from '../composables/useResumeReporter';
import ShortcutsHelp from './player/ShortcutsHelp.vue';
import VolumeControl from './player/VolumeControl.vue';
import SpeedMenu from './player/SpeedMenu.vue';
import QualityMenu from './player/QualityMenu.vue';
import CaptionOverlay from './player/CaptionOverlay.vue';
import CaptionsMenu from './player/CaptionsMenu.vue';
import SubtitleSearch from './player/SubtitleSearch.vue';
import AmbientCanvas from './player/AmbientCanvas.vue';
import ResumePrompt from './player/ResumePrompt.vue';
import UpNext from './player/UpNext.vue';
import TranscodeNotice from './player/TranscodeNotice.vue';
import TranscodePreparing from './player/TranscodePreparing.vue';
import SkipButton from './player/SkipButton.vue';
import SkipControls, { type SkipMarker } from './player/SkipControls.vue';
import ChapterList from './player/ChapterList.vue';
import MarkerTimeline from './player/MarkerTimeline.vue';
import SleepTimer from './player/SleepTimer.vue';
import CastMenu from './player/CastMenu.vue';
import Modal from './ui/Modal.vue';
import Spinner from './ui/Spinner.vue';
import { ApiClient } from '../api/client';
import {
  needsTranscode,
  needsTranscodeWithCapabilities,
  videoCodecFromStreams,
  isFatalMediaError,
  isNetworkMediaError,
  playbackFallbackParams,
  isPlaybackStalled,
  PLAYBACK_FALLBACK_STALL_MS,
  UPNEXT_COUNTDOWN_SECONDS,
  type TimeMarker,
  type PlaybackAudioTrack,
} from './player/playback';
import { profileForDownlinkCap } from './player/transcode';
import type { SubtitleTrack } from './player/transcode';
import {
  listSubtitleTracks,
  listAudioTracks,
  activeAudioIndex,
  applyAudioTrack,
  type TextTrackInfo,
} from './player/captions';
import { useKeyboardShortcuts, isRemoteRevealKey, tvHelpRows, type ShortcutActions } from './player/shortcuts';
import { levelIndexForQuality, AUTO_QUALITY, ORIGINAL_QUALITY, originalVariantAvailable, topLevelIndex, isHlsLevelSelection, type QualitySelection } from './player/quality';
import { useSyncPlayStore, SYNC_DRIFT_THRESHOLD_SECONDS } from '../stores/useSyncPlayStore';
import SyncPlayOverlay from './syncplay/SyncPlayOverlay.vue';
import SyncPlayModal from './syncplay/SyncPlayModal.vue';
import SyncPlayControls from './syncplay/SyncPlayControls.vue';
import { useImageSrc } from '../composables/useImageSrc';
import { resolveSubtitleTracks } from '../utils/subtitleSrc';

/** S241: image URLs in a media payload are ROOT-RELATIVE server paths (`/api/v1/artwork/…`),
 *  so bound verbatim they resolve against the HUB origin instead of the selected server's
 *  relay-proxy base. Resolve every image binding through this seam; absolute CDN URLs and
 *  `blob:`/`data:` values pass through byte-for-byte. */
const { imgSrc } = useImageSrc();

const props = defineProps<{
  media: MediaItem;
  streamUrl: string;
  /** Idle ms before the chrome hides while playing. */
  idleTimeout?: number;
  /** Chapter markers for the scrubber (server hint / VTT — optional). */
  chapters?: Chapter[];
  /** Intro range (server playback-info) — shows a "Skip intro" button while in-range. */
  introMarker?: TimeMarker | null;
  /** Outro range (server playback-info) — shows a "Skip outro" button while in-range. */
  outroMarker?: TimeMarker | null;
  /** All skip markers from `GET /api/v1/media/:id/markers` — drives SkipControls. */
  markers?: SkipMarker[];
  /** Preview-thumbnail source for a given time (VTT sprite / server hint — optional). */
  thumbnailAt?: (seconds: number) => string | null | undefined;
  /** Resolve the stream URL for a queued item when auto-advancing to "up next".
   *  R3.9's PlayerPage supplies the real `/media/:id/stream` resolver; without it,
   *  advancing clears the store's stream URL rather than leaving a stale one. */
  streamUrlFor?: (media: MediaItem) => string | undefined;
  /** Resolve a hub-relay `pending_command` media id to a playable item (S298).
   *  "Alexa, play X" lands on the open hub socket with a bare media id; with
   *  this resolver the player LOADS that title (setCurrent) and starts playing
   *  it. Without it, the pending command is surfaced via the `pending-media`
   *  event for the host to route. */
  resolvePendingMedia?: (command: { mediaId: string; title: string }) => Promise<MediaItem | null> | MediaItem | null;
  /** API base for the on-demand transcode endpoints. When a file can't be
   *  direct-played the player POSTs `${apiBase}/api/v1/media/:id/transcode` and
   *  plays the resulting HLS stream via hls.js. Defaults to the page origin. */
  apiBase?: string;
  /** Previous episode in the series order (U2) — drives the Prev button for
   *  series content. null/absent hides the button (movies, or the very first
   *  episode). The host (PlayerPage) resolves it across seasons + navigates. */
  prevEpisode?: MediaItem | null;
  /** Next episode in the series order (U2) — drives the Next button. null/absent
   *  hides the button (movies, or the very last episode). */
  nextEpisode?: MediaItem | null;
  /** Server playback-info `audio_tracks[]` (parsed). On DIRECT play (non-Safari,
   *  where `video.audioTracks` is unavailable) a >1 list surfaces the audio menu;
   *  picking a non-default track falls the session over to the HLS transcode and
   *  selects the matching hls.js audio track by its audio-relative `index`. */
  playbackAudioTracks?: PlaybackAudioTrack[] | null;
  /** Server playback-info `subtitle_tracks[]` (parsed). Each `url` is a SIGNED
   *  WebVTT sidecar usable directly in a `<track>` (no Bearer header needed), so
   *  DIRECT play gets the same captions pipeline as the transcode path. */
  playbackSubtitleTracks?: SubtitleTrack[] | null;
  /** Start playback automatically once the source is ready (U2). The host page
   *  enables this since the player is reached via a Play click (a user gesture),
   *  so unmuted autoplay usually works; a rejected play() falls back to a muted
   *  retry, then surfaces the existing play control. Defaults to false so the
   *  component is unchanged where a host doesn't opt in. */
  autoplay?: boolean;
}>();

const emit = defineEmits<{
  (e: 'back'): void;
  /** Captions toggle (wired in R3.5). */
  (e: 'captions'): void;
  /** Theater-mode toggle (R3.6) — payload is the new on/off state so the host
   *  page (PlayerPage, R3.9) can widen its column + dim the surroundings. */
  (e: 'theater', active: boolean): void;
  /** Picture-in-picture toggle (wired in R3.7). */
  (e: 'pip'): void;
  /** Advanced to the next queued item (up-next countdown elapsed or "Play now").
   *  Payload is the new current item so the host can navigate / swap the source. */
  (e: 'play-next', media: MediaItem): void;
  /** Prev/Next episode button pressed (U2, series content). Payload is the target
   *  episode; the host navigates to its player route. */
  (e: 'play-episode', media: MediaItem): void;
  /** A hub-relay `pending_command` arrived but no `resolvePendingMedia` resolver
   *  is wired (or it failed) — the host routes mediaId → its own player route.
   *  The store slot is NOT auto-consumed here so the host can pick it up. */
  (e: 'pending-media', mediaId: string, title: string): void;
}>();

const player = usePlayerStore();
const prefs = usePreferencesStore();
const { t } = useMessages();
const syncPlay = useSyncPlayStore();

// Per-user favorite/love state (Feature 16). The favorite toggle + 4-state Love
// controls in the player chrome flip this store optimistically (one PUT each),
// mirroring MediaCard's wiring. The store keeps no global apiBase — every action
// is threaded the MEDIA-scoped base (M-UI-10, `useMediaApiBase()` — same law as the
// re-based MediaCard/MediaDetail/MiniPlayer). `props.media` may be a
// MediaListItem or a MediaDetail; `hydrate` tolerates an absent `user_data` and a
// null/undefined item, so the controls seed from server state when the player
// opens / the media changes.
const userItemData = useUserItemDataStore();

/** Whether the currently-playing item is favorited per the store (false when unknown). */
const isFavorited = computed(() => userItemData.isFavorite(props.media.id));

/** Current −2..2 thumbs rating for the currently-playing item per the store (0 when unknown). */
const loveLevel = computed(() => userItemData.likeLevel(props.media.id));

/**
 * Favorite toggle handler — flips the favorite flag in the store (optimistic +
 * rollback + one add/remove write there). Mirrors MediaCard.onFavorite, minus the
 * back-compat `watchlist` re-emit (the player has no such host contract).
 */
function onFavorite(): void {
  void userItemData.toggleFavorite(props.media.id, apiBaseForUserData());
}

/**
 * Persist the thumbs rating in the store (optimistic + rollback + one PUT there).
 * Bound to ThumbRating's `@cycle` ONLY (NOT `@update:level`) — the widget emits
 * BOTH on a single activate, so binding both would double-write / double-PUT. The
 * widget hands us the already-computed NEXT level on the −2..2 axis.
 */
function onLove(next: number): void {
  void userItemData.setLike(props.media.id, next, apiBaseForUserData());
}

/** Playback-speed ladder for the `<`/`>` shortcuts. */
const SPEED_LADDER = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const videoRef = ref<HTMLVideoElement | null>(null);
const containerRef = ref<HTMLElement | null>(null);
/** Ref to the bottom control cluster (scrubber + marker timeline + button row).
 *  Handed to CaptionOverlay so it can ResizeObserver-measure the real height the
 *  captions must clear (S504) instead of a fixed lift. */
const controlsRef = ref<HTMLElement | null>(null);
const showChrome = ref(true);

/**
 * phlix-ui-player-030: the media element fires `timeupdate` ~4Hz and every tick
 * used to invalidate the WHOLE root template (chrome, menus, overlays) plus the
 * five `:position` child bindings, which only ever render at second granularity
 * (formatTime floors; marker windows are second-based). This computed quantizes
 * the playhead to whole seconds: Vue compares computed output by identity, so
 * raw position writes between second edges never re-render the readout nor
 * re-feed the child props — one invalidation per second instead of per tick.
 * The time readout renders from here, and the Scrubber / MarkerTimeline /
 * SkipButton / SkipControls / SyncPlayControls bindings receive this quantized
 * value (the scrubber DRAG path never consumes it — dragRatio drives the thumb
 * — and the store keeps the RAW position for every seek/transport computation).
 */
const displayPosition = computed(() => Math.floor(player.position));
/**
 * webux M1: the media element fires `waiting`/`stalled` when the buffer runs dry
 * mid-playback — but the store's `playing` mirror (play/pause events only) keeps
 * saying "playing", so the frozen frame looked like a live picture while the
 * chrome auto-hid. This flag surfaces a Spinner cue, keeps the chrome visible,
 * and announces through role=status for screen readers.
 */
const buffering = ref(false);
const fullscreen = ref(false);
const scrubbing = ref(false);
const showHelp = ref(false);
// Help rows for the current host (phlix-ui-player-055): keyboard hosts see the
// full map unchanged; a pointerless D-pad host never gets letters advertised.
const helpRows = tvHelpRows();
const theater = ref(false);
const inPip = ref(false);
/** Whether the browser supports Picture-in-Picture (the button hides if not). */
const pipSupported = ref(false);
/**
 * Whether the Fullscreen API is usable here (`document.fullscreenEnabled`) — gated
 * exactly like `pipSupported`: the control hides where it would be a dead button
 * (TV webviews, iPhone Safari, a cross-origin iframe without `allow="fullscreen"`),
 * and the F key falls back to theater mode there (UI-S3).
 */
const fullscreenSupported = ref(false);
/** Ref to the sleep timer component (for keyboard shortcut access). */
const sleepTimerRef = ref<InstanceType<typeof SleepTimer> | null>(null);
/** Ref to the quality menu (for Q-key programmatic open). */
const qualityMenuRef = ref<InstanceType<typeof QualityMenu> | null>(null);
/** Whether the quality menu is programmatically open (Q key). */
const qualityMenuOpen = ref(false);
/** Whether the speed picker's dropdown is open (S-player-020: the letter-chord
 *  gate must see it, so `v-model:open` is lifted here from SpeedMenu). */
const speedMenuOpen = ref(false);
/** Whether the sleep-timer listbox is open (S-player-020: same gate, lifted
 *  from SleepTimer via its new `v-model:open`). */
const sleepTimerOpen = ref(false);
/** Whether the member cast menu is open (S-ui-once-03). */
const castMenuOpen = ref(false);
/** Whole-seconds duration for the cast take-over payload (0 = unknown → omitted). */
const castDuration = computed(() => Math.floor(player.duration || 0));

/** Toast store for transient player messages. */
const toasts = useToastStore();

/** Whether to show the SyncPlay create/join modal. */
const showSyncPlayModal = ref(false);

/**
 * Consume `SyncPlayModal`'s `joined` event (S285).
 *
 * The modal is mounted inside the player chrome, so on a successful join it
 * simply closes and the user is left watching the same frame — the SyncPlay
 * button's `is-on` state and the transport controls appear, but nothing
 * anywhere in the player names the room that was actually joined, which matters
 * when the join came from a pasted `?room=` id the user cannot verify. The
 * event's payload is the only place that name is available at this moment
 * (`syncPlay.currentRoom` is set too, but the point of the event is that the
 * modal has finished and the room in hand is the one it produced).
 */
function onSyncPlayJoined(room: SyncPlayRoom): void {
  toasts.success(t('syncplay.joinedRoom', { name: room.name }));
}

/** Ambient glow brightens in theater mode (the "dim surroundings" cinema feel). */
const ambientIntensity = computed(() => (theater.value ? 1.35 : 1));

// ---- resume / up-next / transcode (R3.8) ------------------------------------
/** True when the current file can't be direct-played (mkv/hevc/… by extension, or
 *  a fatal media error). Instead of dead-ending at a notice, this kicks off an
 *  on-demand server transcode and plays the resulting HLS stream (see `tc`); the
 *  notice now only appears if that transcode itself fails. The extension check is
 *  synchronous so the preparing overlay paints on the first frame (no black
 *  flash); the async codec probe below and a fatal <video> error can flip it later. */
const transcodeNeeded = ref(needsTranscode(props.streamUrl, props.media.path));

/** The source's VIDEO codec (`h264`, `hevc`, …) as the media DETAIL response
 *  reports it: the `streams[]` row whose `stream_type` is `video`. `''` when the
 *  item carries no stream rows (list row / synthetic item / older server, or the
 *  detail request lost the race against playback-info's stream backfill) — i.e.
 *  UNKNOWN, which the capability guard treats as "no reason to transcode".
 *  `playback-info` cannot supply this (it emits audio + subtitle tracks only), so
 *  `props.media` is the only source. The watch below lists this alongside the audio
 *  tracks so a host that DOES hand over a newer item revises the decision — but see
 *  that comment: on `PlayerPage` the detail response is assigned once per route load
 *  and is authoritative for the whole session, so an UNKNOWN stays unknown. */
const sourceVideoCodec = computed(() => videoCodecFromStreams(props.media.streams));

/** Invalidation token for the async capability probe. Bumped on every entry (and
 *  by `evaluateForCurrentMedia` via this function) so a probe that resolves after
 *  the inputs changed — a newer `streams[]`, a newer item — cannot apply a stale
 *  verdict to the current source. */
let capabilityProbeToken = 0;

/** Re-evaluates `transcodeNeeded` using runtime codec probing.
 *
 *  The synchronous extension-based `needsTranscode` handles the container cases;
 *  this augments it with codec support checks — undecodable audio (E-AC-3 / AC-3 /
 *  DTS) and any video codec not on the decodable allowlist (see
 *  `videoCodecPolicy`). Both matter because there is NO runtime recovery for a
 *  codec the browser can't decode: measured, an mp4 whose video is undecodable but
 *  whose audio is fine fires no `error` event, so `onVideoError` never runs and the
 *  viewer would sit on a permanent black screen with sound. Choosing the transcode
 *  path up front is the only thing that prevents it.
 *
 *  Runs with whatever data is available: the video decision needs only the detail
 *  response's `streams[]` (present at mount), while the audio probe is skipped
 *  until playback-info lands. Flipping the flag also STARTS the transcode — the
 *  synchronous starts in `onMounted` / `evaluateForCurrentMedia` have already run
 *  by the time this resolves, so without it the player would sit on the
 *  "preparing" overlay forever. */
async function evaluateTranscodeWithCapabilities(): Promise<void> {
  const token = ++capabilityProbeToken;
  if (transcodeNeeded.value) return; // already flagged — no need to probe
  const needsTc = await needsTranscodeWithCapabilities(
    [props.streamUrl, props.media.path],
    props.playbackAudioTracks ?? [],
    sourceVideoCodec.value,
  );
  // Superseded by a newer probe (late `streams[]`, item change) — that one decides.
  if (token !== capabilityProbeToken) return;
  // Re-check after the await: a <video> error or the extension gate may have
  // flipped it meanwhile, and the transcode must be started exactly once.
  if (!needsTc || transcodeNeeded.value) return;
  transcodeNeeded.value = true;
  // phlix-ui-player-014: the probe can flip AFTER direct playback already
  // established a position (or a resolved resume point is pending) — keep any
  // real progress, otherwise hand the resolved resume to the transcode path.
  const played = videoRef.value?.currentTime ?? 0;
  beginTranscode(played > 0 ? played : resumeSeconds.value);
}

// Probe codec support and flip transcodeNeeded if the browser can't decode the
// primary audio or the video stream.
//
// `immediate: true` because BOTH inputs can already be present at mount and
// neither is guaranteed to change afterwards: `PlayerPage` dispatches the item and
// playback-info requests concurrently, so whenever playback-info wins the race
// `playbackAudioTracks` is already populated when <Player> mounts and a
// non-immediate watch would never fire — the guard would never run at all.
//
// `sourceVideoCodec` is watched alongside it, but ⚠ that half is DEFENSIVE ONLY —
// `{ immediate: true }` is the load-bearing one. On the only production mount site
// the codec cannot change within a session: `PlayerPage.load()` assigns `item.value`
// exactly once per route load on every branch (fresh cache, fetch, and both SWR
// fallbacks) and never re-fetches the detail after playback-info resolves, so
// `props.media.streams` never gains rows in place. The watch source therefore covers
// other/future hosts and the up-next path (which re-enters `load()`), not the race
// below.
//
// So do NOT read this watch as making that race self-healing: `playback-info` runs
// `StreamProbeBackfill::ensureFor()`, which REPLACES the rows (delete-then-reinsert)
// while the concurrently dispatched `GET /api/v1/media/{id}` reads them as they
// stand. A detail response that lands mid-window carries `streams: []`, the codec is
// UNKNOWN for the rest of the session, and nothing here revises it. That has to be
// closed on the server — see `videoCodecPolicy` in ./player/playback for the window
// and the measured prod exposure.
watch(
  [() => props.playbackAudioTracks, sourceVideoCodec],
  () => {
    void evaluateTranscodeWithCapabilities();
  },
  { immediate: true },
);

/** App config (provided by `createPhlixApp`). Read so the Player can thread the
 *  per-app hls.js overrides (`playerHlsConfig`, e.g. a TV's RAM tuning) into the
 *  transcode controller. Absent in standalone/test mounts → defaults apply. */
const phlixConfig = inject<PhlixAppConfig | null>('phlixConfig', null);
const mediaApiBase = useMediaApiBase();

/** The shell-mounted resume reporter (provided by `PhlixApp`). Used at end of
 *  playback to send an explicit finish signal on the SAME server session the
 *  progress reporter already owns — so a finished item leaves continue-watching.
 *  Absent in standalone/test mounts (no provider) → `onEnded` simply skips it. */
const resumeReporter = inject<UseResumeReporter | null>('resumeReporter', null);
/** Guards the finish signal to at most once per playback-end. Reset per source in
 *  `evaluateForCurrentMedia` so replaying / advancing to the next item can finish
 *  again. */
let finishSignaled = false;

/** API base for the favorite/love writes (Feature 16). Read from the app config
 *  (M-UI-10): server-scoped user-item data rides the same base as the media it
 *  annotates — the relay-proxy base on hub mounts, the app-own base on the server.
 *  Empty-string fallback for standalone/test mounts; the store flips optimistically
 *  and the network call uses its lazily-built client. */
function apiBaseForUserData(): string {
  return mediaApiBase.value;
}

/** HLS transcode-to-play controller: starts the server job, polls readiness, and
 *  attaches the resulting playlist to <video> via hls.js. `apiBase` falls back to
 *  the page origin (the SPA is served by phlix-server) when the host omits it.
 *  `hlsConfig` carries the per-app overrides (TV RAM tuning) merged over the
 *  defaults; omitted on the browser/web-ui. */
const tc = useHlsTranscode({
  apiBase: () => props.apiBase ?? '',
  hlsConfig: phlixConfig?.playerHlsConfig,
});

/** Trickplay (sprite preview) controller — fetches sprite + timeline when media loads. */
const trickplay = useTrickplay({ apiBase: () => props.apiBase ?? '' });

/**
 * Pending timer for the deferred trickplay prefetch (see {@link prefetchTrickplay}).
 * Held so a media change can supersede an in-flight schedule and unmount can clear it.
 */
let trickplayPrefetchTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Prefetch trickplay sprites for the current item OFF the mount/media-change
 * critical path. The sprite sheet is a non-critical scrubber-preview enhancement,
 * so kicking its network request synchronously on mount both competes with player
 * startup and makes the item's very first user action look like it issued an extra
 * network call (a real-fetch spy on a favorite/rating write would otherwise count
 * the trickplay GET too). Deferring to a macrotask keeps exactly one network call
 * attributable to a user action while still loading sprites promptly after mount.
 */
function prefetchTrickplay(id: string): void {
  if (trickplayPrefetchTimer !== null) clearTimeout(trickplayPrefetchTimer);
  trickplayPrefetchTimer = setTimeout(() => {
    trickplayPrefetchTimer = null;
    void trickplay.fetch(id);
  }, 0);
}

/**
 * Thumbnail source for the scrubber — uses the host-provided `thumbnailAt` prop when
 * available, otherwise falls back to the trickplay composable's sprite-position function.
 */
const scrubThumbnailAt = computed(() => props.thumbnailAt ?? trickplay.thumbnailAt);

/** Direct-play source for the <video>. Cleared while transcoding so hls.js owns
 *  the element's source instead of a (now-incompatible) direct URL binding. */
const videoSrc = computed(() => (transcodeNeeded.value ? undefined : props.streamUrl));

/** While a transcode is needed and not yet playing, the normal chrome is hidden
 *  behind the preparing/notice overlay. Once HLS is attached (`ready`) the full
 *  player chrome returns and plays the transcoded stream. */
const transcodeBlocking = computed(() => transcodeNeeded.value && tc.state.value !== 'ready');
/** Show the "preparing your stream" overlay while the job spins up. */
const showPreparing = computed(
  () => transcodeNeeded.value && (tc.state.value === 'preparing' || tc.state.value === 'idle'),
);
/** Show the "can't play" notice only when the transcode genuinely failed. */
const showTranscodeNotice = computed(() => transcodeNeeded.value && tc.state.value === 'error');

/** ui-player-021: localized copy for a POLICY hard block that killed the
 *  transcode, or `null` for every other failure class.
 *
 *  The composable keeps the raw answer on `tc.lastError`; the decode lives in
 *  `pages/playerErrors` — the ONE place that knows which codes block playback —
 *  and is reached here exactly as PlayerPage reaches it for a media-load
 *  403/429: gate on the HTTP status first, then let the catalog decide. That
 *  gate matters both ways. A 403/429 whose body carries no registered code is
 *  NOT a block (a transient refusal still deserves Retry), and a 404/5xx body
 *  that happens to name a catalog code is not one either — the server's own
 *  parental-cap re-check answers the status poll with a bare 404. Non-HTTP
 *  deaths (an hls.js fatal, a timeout, a broken socket) carry `code: null` and
 *  fall straight through to the generic notice. */
const transcodeBlockingMessage = computed<string | null>(() => {
  const failure = tc.lastError.value;
  if (failure === null) return null;
  if (failure.code !== 403 && failure.code !== 429) return null;
  return playbackBlockingMessage(failure.body, phlixConfig?.locale);
});

/** Kick off (or restart) the transcode-to-play flow for the current media.
 *  `startPosition` is the playback position (seconds) to resume from.
 *
 *  `constraintLeg` (S-player-013 / finding ui-player-014) is the in-flight S513
 *  constrained playback-info retry this escalation was built on, when there is
 *  one. Handing it to `tc.start` puts an ORDERING BARRIER in front of the
 *  transcode POST: the server sees the just-proven constraints before it is
 *  asked for a ladder, instead of racing the request that carries them. Omitted
 *  (a first-load transcode, a quality/audio pick, a manual Retry) the start
 *  request is exactly what it was before. */
function beginTranscode(startPosition = 0, constraintLeg?: Promise<unknown> | null): void {
  const v = videoRef.value;
  // W110 S514: seed the ladder from the device's reported downlink ceiling. The
  // boundary read (navigator.connection, an optional API) is parsed here into a
  // single number; the cap→profile mapping is the pure helper. When the API is
  // absent or unbounded, profileForDownlinkCap returns undefined and we send NO
  // `?profile=` hint — byte-identical to today's request.
  const downlinkMax = (navigator as Navigator & { connection?: { downlinkMax?: number } }).connection?.downlinkMax;
  const profile = profileForDownlinkCap(downlinkMax);
  if (v) void tc.start(v, props.media.id, profile, startPosition, constraintLeg ? { leg: constraintLeg } : undefined);
}

/** phlix-ui-player-013: the failure notice's Retry action. Re-kicks the whole
 *  transcode flow (fresh start request → poll → attach) instead of leaving a
 *  dead-end overlay: transient server hiccups, a saturated worker, or the
 *  poll's new consecutive-failure ceiling all become recoverable with one
 *  click. Position discipline: anything already played on this element wins,
 *  then the RESOLVED resume point — so retrying never silently restarts a
 *  mid-film title from zero (the phlix-ui-player-014 threading, reused). */
function retryTranscode(): void {
  const played = videoRef.value?.currentTime ?? 0;
  beginTranscode(played > 0 ? played : resumeSeconds.value);
}

/** A quality rung was picked in the menu — pin it (or hand back to ABR) on the
 *  live HLS session. The menu already persisted the choice to prefs.
 *
 *  Special case: when the user explicitly selects "Original" quality, we load
 *  the original variant's mini-master index (media_voriginal_master.m3u8)
 *  instead of using ABR level switching. This is because the Original variant
 *  is filtered from the ABR ladder (SV-4.6) since copy segments may have
 *  drifting boundaries.
 *  Even when levelIndexForVariant finds a height-matched ladder rung, it is a
 *  transcoded version, NOT the original copy the user expects.
 *
 *  When `level` is a string id (not 'auto'), it means the selected variant doesn't
 *  have a matching hls.js level, so we load its playlist directly. */
function onSelectQuality(level: QualitySelection): void {
  // When player.quality is 'original', the user explicitly selected "Original".
  // Load the original variant playlist directly instead of using setLevel with
  // a potentially wrong ladder rung index.
  if (player.quality === ORIGINAL_QUALITY && level !== 'auto') {
    tc.loadVariantPlaylist(ORIGINAL_QUALITY);
    return;
  }
  // A rung index or the 'auto' sentinel belong to the hls.js level API. Positive
  // tests, not a negated string probe: with QualitySelection keeping 'auto' a
  // distinct arm, `string & {}` survives a `!== 'auto'` narrowing, so the arms
  // that ARE legal here are what this branch has to name.
  if (isHlsLevelSelection(level)) {
    tc.setLevel(level);
    return;
  }
  // Anything else is a variant id string (never 'auto' — that arm returned
  // above), so there's no matching hls.js level and we load its playlist directly.
  tc.loadVariantPlaylist(level);
}

/** One-shot guard so the persisted default quality is applied at most once per
 *  source, the first time the ladder is known (reset per source below). */
let qualitySeeded = false;

/** Self-heal a stale/unhonorable persisted quality: reset `prefs.defaultQuality`
 *  to Auto so a rung the server folded (e.g. 'original') stops breaking every
 *  future item's playback. The menu re-persists a real choice on the next pick. */
function healQualityPrefToAuto(): void {
  prefs.defaultQuality = AUTO_QUALITY;
}

/** Seed the initial rung from the stored `prefs.defaultQuality` against the
 *  now-known ladder. Returns `true` once a decision was made (the caller latches
 *  the one-shot guard) or `false` when we still lack the info to decide (only for
 *  an 'original' pref before `variants` have arrived — the variants watch retries).
 *
 *  'auto' (or an unknown/stale pref) leaves ABR in charge. For 'original' we
 *  ONLY load the untouched-source mini-master (media_voriginal_master.m3u8)
 *  when the item ACTUALLY advertises it — the SAME availability check
 *  QualityMenu uses to show/hide the option. The v7 ABR ladder FOLDS the
 *  original rung when it duplicates the top
 *  rung, so an unconditional load would 404 → fatal hls.js error + no quality menu.
 *  When 'original' is folded (or a specific persisted rung is absent from this
 *  ladder), fall back gracefully (top rung, else ABR) and self-heal the pref. */
function seedDefaultQuality(): boolean {
  const levels = tc.levels.value;
  if (levels.length === 0) return false; // ladder not parsed yet — wait
  const pref = prefs.defaultQuality;
  if (!pref || pref === AUTO_QUALITY) return true; // ABR owns it
  if (pref === ORIGINAL_QUALITY) {
    const variants = tc.variants.value;
    // Defer until the server variants list is known — it decides availability.
    if (!variants || variants.length === 0) return false;
    if (originalVariantAvailable(levels, variants)) {
      // Original IS advertised — load its untouched-source playlist directly.
      tc.loadVariantPlaylist(ORIGINAL_QUALITY);
    } else {
      // Folded/absent: prefer the highest available rung, else leave ABR in
      // charge — and self-heal the stale pref so it stops mis-seeding.
      const top = topLevelIndex(levels);
      if (top >= 0) tc.setNextLevel(top);
      healQualityPrefToAuto();
    }
    return true;
  }
  const index = levelIndexForQuality(levels, pref);
  if (index >= 0) {
    tc.setNextLevel(index);
  } else {
    // The persisted rung isn't in this item's ladder (folded/absent) — fall back
    // to ABR (Auto) rather than requesting a non-existent variant, and self-heal.
    healQualityPrefToAuto();
  }
  return true;
}

/** Seed the persisted default quality once hls.js has parsed the ladder (the
 *  "pin this level as soon as levels are known" approach — hls.js's `startLevel`
 *  config takes an index we can't know until parse time, and our pref is a stable
 *  resolution id). Fires only for the transcode/HLS path; the native path reports
 *  no levels, so it correctly no-ops. */
watch(
  () => tc.levels.value,
  (levels) => {
    if (qualitySeeded || levels.length === 0) return;
    if (seedDefaultQuality()) qualitySeeded = true;
  },
);

// Retry quality seeding when variants become available — for an 'original' pref
// the variants list decides availability and may arrive after the levels watch
// fires. seedDefaultQuality() only returns false while it still lacks that info,
// so this latches the guard once the decision can finally be made.
watch(
  () => tc.variants.value,
  (newVariants) => {
    if (qualitySeeded || !newVariants?.length) return;
    void nextTick(() => {
      if (qualitySeeded) return;
      if (seedDefaultQuality()) qualitySeeded = true;
    });
  },
  { deep: true },
);

const resumeSeconds = ref(player.resumePositionFor(props.media.id) ?? 0);
/** Resume prompt — shown on open when an in-band position is stored (the store
 *  only ever persists in-band positions, so a stored value is in-band already). */
const showResume = ref(!transcodeNeeded.value && resumeSeconds.value > 0);
/** A resume seek requested before metadata loaded — applied on loadedmetadata. */
let pendingSeek: number | null = null;

const upNextActive = ref(false);
const upNextRemaining = ref(UPNEXT_COUNTDOWN_SECONDS);
let upNextTimer: ReturnType<typeof setInterval> | undefined;

// ---- P3B-S8: similar-by-marker search -----------------------------------
/** Marker type currently being searched. */
const similarMarkerType = ref<'intro' | 'outro' | 'credits' | 'ad' | null>(null);
/** Position (ms) of the marker that triggered the search. */
const similarPositionMs = ref(0);
/** Whether the similar-media modal is open. */
const similarModalOpen = ref(false);
/** Search results from `searchByMarker`. */
const similarResults = ref<MediaItem[]>([]);
/** Whether a search is in-flight. */
const similarLoading = ref(false);
/** Error message if the search failed. */
const similarError = ref<string | null>(null);

function onSimilarMarker(type: 'intro' | 'outro' | 'credits' | 'ad', startMs: number): void {
  similarMarkerType.value = type;
  similarPositionMs.value = startMs;
  similarResults.value = [];
  similarError.value = null;
  similarModalOpen.value = true;
  void performSimilarSearch(type, startMs);
}

let similarController: AbortController | null = null;

/**
 * Client for marker-search, memoized by `apiBase`. On hub-proxied playback the
 * host threads `props.apiBase` (the relay proxy base); the global `api` singleton
 * is pinned to the page origin and would 404 there. Rebuilt only when apiBase
 * changes (mirrors the per-base client pattern used by useTrickplay/useHlsTranscode).
 */
let markerClientInstance: ApiClient | null = null;
let markerClientBase: string | null = null;
function markerClient(): ApiClient {
  const base = props.apiBase ?? '';
  if (markerClientInstance === null || markerClientBase !== base) {
    markerClientInstance = new ApiClient({ baseUrl: base });
    markerClientBase = base;
  }
  return markerClientInstance;
}

async function performSimilarSearch(
  type: 'intro' | 'outro' | 'credits' | 'ad',
  positionMs: number,
): Promise<void> {
  // Cancel any in-flight search before starting a new one.
  similarController?.abort();
  // ui-player-019: keep this run's controller in a local so the finally can
  // prove it still owns the spinner — a stale aborted run must not clear the
  // similarLoading set by a newer run.
  const my = (similarController = new AbortController());

  similarLoading.value = true;
  similarError.value = null;
  try {
    const res = await markerClient().searchByMarker(type, positionMs, 30, 20, my.signal);
    similarResults.value = Array.isArray(res.items) ? res.items : [];
  } catch (_e) {
    // Silently ignore abort errors — they're expected when the user closes the modal
    // or starts a new search before the previous one completes.
    if (_e instanceof Error && _e.name === 'AbortError') return;
    similarError.value = t('player.similarFailed');
    similarResults.value = [];
  } finally {
    // ui-player-019: identity gate. abort() makes the old await reject, the
    // catch early-returns, and an unconditional finally here would clear the
    // spinner the NEWER run just raised — the template then renders the
    // "no results" empty state while the real fetch is still in flight.
    if (similarController === my) similarLoading.value = false;
  }
}

function closeSimilarModal(): void {
  similarController?.abort();
  similarModalOpen.value = false;
  similarResults.value = [];
  similarError.value = null;
  similarMarkerType.value = null;
}

/** ui-player-079: the error row's Retry re-invokes the same search in place
 *  (house retry-in-place law for failure cards — TranscodeNotice, rooms list),
 *  instead of forcing close → re-reveal chrome → re-click the same pip. */
function retrySimilarSearch(): void {
  if (similarMarkerType.value === null) return;
  void performSimilarSearch(similarMarkerType.value, similarPositionMs.value);
}

/** Router for opening a picked similar result (null when the host app registers no route). */
const router = inject(routerKey, null);

/** Marker-type → modal-title catalog keys (player-024: human labels, never raw enum text). */
const SIMILAR_MODAL_TITLES: Record<'intro' | 'outro' | 'credits' | 'ad', MessageKey> = {
  intro: 'player.similarIntro',
  outro: 'player.similarOutro',
  credits: 'player.similarCredits',
  ad: 'player.similarAd',
};

/** Localized modal title for the marker type being searched. */
const similarModalTitle = computed(() =>
  similarMarkerType.value
    ? t(SIMILAR_MODAL_TITLES[similarMarkerType.value])
    : t('player.similarMedia'),
);

/** Open a picked similar result on its player route, closing the modal first. */
function onOpenSimilarMedia(item: MediaItem): void {
  closeSimilarModal();
  if (router?.hasRoute('player')) {
    void router.push({ name: 'player', params: { id: item.id } }).catch(() => {});
  }
}

/** The next queued item, if any (drives the up-next card). */
const nextItem = computed(() => player.upNext);

/** Recompute the per-media surfaces (transcode guard + resume prompt) and reset
 *  any in-flight up-next — used when the media prop changes. */
function evaluateForCurrentMedia(): void {
  transcodeNeeded.value = needsTranscode(props.streamUrl, props.media.path);
  // Re-evaluate with runtime codec probing (E-AC-3 / AC-3 / HEVC).
  void evaluateTranscodeWithCapabilities();
  resumeSeconds.value = player.resumePositionFor(props.media.id) ?? 0;
  showResume.value = !transcodeNeeded.value && resumeSeconds.value > 0;
  pendingSeek = null;
  autoplayAttempted = false; // a fresh source may autoplay again (U2)
  serverDefaultApplied = false; // re-evaluate the server default for the new source (U4)
  downloadedSubtitleTracks.value = []; // drop the previous source's on-demand subs (F3)
  showSubtitleSearch.value = false;
  audioPrefAutoApplied = false; // re-evaluate the default audio lang for the new source (P3B-S2)
  infoAudioSelected.value = -1; // clear any direct-play audio pick for the new source
  pendingHlsAudioIndex = null; // a queued audio switch belongs to the previous source
  qualitySeeded = false; // re-seed the default quality once the new ladder is known (R3.9)
  finishSignaled = false; // a fresh source can send its own end-of-playback finish (S30)
  // W110 S513: the fallback leg is once-per-media and the stall watchdog belongs to
  // the outgoing source — drop both so a new item can arm and fire its own.
  cancelPlaybackFallbackWatch();
  fallbackLegFired = false;
  fallbackLeg = null; // S-player-013: the carried leg belongs to the outgoing media too
  stallBaseTime = 0;
  stallArmedAtMs = 0;
  stopUpNextCountdown();
  upNextActive.value = false;
  // Tear down any previous HLS session; start a fresh one if the new item needs it.
  tc.reset();
  // The <video> element is REUSED across episode navigation (PlayerPage swaps
  // `media` with no `:key`). Its `currentTime` carries over — and on the transcode
  // path `videoSrc` stays undefined (hls.js drives the element via MSE), so the
  // browser never resets it and hls.js re-attaches at the PREVIOUS episode's
  // position (watch 75% of one, hit Next → the next starts 75% in). Zero it so a
  // new item starts at the beginning; a genuine resume rides the transcode
  // directly now (phlix-ui-player-014 threads the RESOLVED position into
  // beginTranscode — resumeSeconds was just recomputed for the new item above),
  // while the click-prompt stays suppressed behind the transcode overlays.
  if (videoRef.value) videoRef.value.currentTime = 0;
  if (transcodeNeeded.value) beginTranscode(resumeSeconds.value);
  // Fetch trickplay sprite/timeline for the scrubber preview (deferred off the
  // media-change critical path — see prefetchTrickplay).
  prefetchTrickplay(props.media.id);
}

// resume ----------------------------------------------------------------------
function seekTo(seconds: number): void {
  const v = videoRef.value;
  if (!v) return;
  // S-ui-player-05 (phlix-ui-player-008): transport routed through the STORE so
  // the room hears it even while this component is unmounted behind the dock.
  // Intent-level broadcast: the drift-correcting call sites seek TO the committed
  // group anchor, so shouldBroadcastSyncPlayCommand suppresses them; genuine
  // command-bus/resume seeks move the anchor and pass the guard.
  const target = v.duration && v.duration > 0
    ? Math.min(v.duration, Math.max(0, seconds))
    : Math.max(0, seconds);
  if (v.duration && v.duration > 0) v.currentTime = target;
  else pendingSeek = target; // duration unknown — defer to loadedmetadata
  syncPlay.notifyTransportCommand('', 'seek', { position: target });
}
function resumePlayback(): void {
  seekTo(resumeSeconds.value);
  showResume.value = false;
  void videoRef.value?.play()?.catch(() => {});
}
function startOver(): void {
  pendingSeek = null;
  seekTo(0);
  player.clearResume(props.media.id);
  showResume.value = false;
  void videoRef.value?.play()?.catch(() => {});
}

// up-next ---------------------------------------------------------------------
function stopUpNextCountdown(): void {
  if (upNextTimer) {
    clearInterval(upNextTimer);
    upNextTimer = undefined;
  }
}
function startUpNextCountdown(): void {
  upNextRemaining.value = UPNEXT_COUNTDOWN_SECONDS;
  stopUpNextCountdown();
  upNextTimer = setInterval(() => {
    upNextRemaining.value -= 1;
    if (upNextRemaining.value <= 0) {
      stopUpNextCountdown();
      playNext();
    }
  }, 1000);
}
/** End of playback — surface the chrome + up-next card (and count down when autoplay is on). */
function onEnded(): void {
  // Tell the server this item finished so it leaves continue-watching (S30).
  // Guarded to fire once per playback-end — some paths can re-dispatch `ended`;
  // the flag resets per source in `evaluateForCurrentMedia`. Best-effort: the
  // reporter swallows failures, so this never disturbs the up-next flow below.
  if (!finishSignaled) {
    finishSignaled = true;
    void resumeReporter?.finish();
  }
  // Pin the chrome open explicitly: browsers do NOT reliably fire `pause` on
  // `ended` (Safari notably does not), so the play-state watcher that normally
  // reveals the chrome on stop may never run. Without this, the end-of-video
  // surface (controls + the up-next card, both bottom-right) stays hidden
  // behind the idle auto-hide until the user moves the mouse — the reported
  // "box shows nothing until mouseover" bug. clearIdle() also cancels any
  // pending hide scheduled during playback.
  clearIdle();
  showChrome.value = true;
  if (!player.upNext) return; // nothing queued — just surface the chrome and stop
  upNextActive.value = true;
  if (prefs.autoplay) startUpNextCountdown();
}
function playNext(): void {
  stopUpNextCountdown();
  upNextActive.value = false;
  const n = player.next(props.streamUrlFor); // threads a fresh stream URL (R3.9)
  if (n) emit('play-next', n);
}
function cancelUpNext(): void {
  stopUpNextCountdown();
  upNextActive.value = false;
}

// transcode guard -------------------------------------------------------------
function onVideoError(): void {
  // Ignore errors once we're already on HLS — hls.js reports its own fatal errors
  // via tc.onError.
  if (transcodeNeeded.value) return;
  const v = videoRef.value;
  // Flip to the transcode path (which streams HLS over the relay proxy on the hub)
  // when either:
  //   - a fatal decode/format error on the DIRECT source (e.g. HEVC in an mp4 the
  //     extension check passed), OR
  //   - the direct source host was unreachable (network error) before any playback
  //     progress — e.g. a paired server with no reachable public origin on the hub.
  //     Gated on currentTime === 0 so a mid-playback network blip doesn't tear a
  //     healthy session down.
  const unreachableDirect = isNetworkMediaError(v) && (v?.currentTime ?? 0) === 0;
  if (isFatalMediaError(v) || unreachableDirect) {
    // W110 S513: the browser has proven it cannot play this direct source, so before
    // handing over to the transcode rung, re-request playback-info carrying the S508
    // constraint params (forceTranscode, and excludeHevc on a HEVC-origin source).
    // The server honors them on this leg; the client attaches them here. Best-effort
    // — the transcode that follows is the actual recovery, this only informs it.
    // The constraint leg goes to beginTranscode so the transcode POST is issued
    // only AFTER it settles (S-player-013): same escalation, now ordered.
    const leg = firePlaybackFallbackLeg();
    cancelPlaybackFallbackWatch(); // the fatal path escalates now; the stall timer is moot
    transcodeNeeded.value = true;
    beginTranscode(v?.currentTime ?? 0, leg);
  }
}

// ---- playback fallback leg (W110 S513 / AD-2b+2c client side) -----------------
/** One-shot guard: at most one constrained playback-info retry per media, whether
 *  it is triggered by the fatal-error path or the stall watchdog. Reset with the
 *  media in evaluateForCurrentMedia(). */
let fallbackLegFired = false;
/** S-player-013: the one leg this media fired, kept so EVERY escalation orders
 *  its transcode POST behind the same request. A repeat call cannot fire a
 *  second leg (the once-per-media law above), but it must not return nothing
 *  either — otherwise a fallback first raised by `play()` rejection and later
 *  escalated by a fatal error would start its transcode with no barrier and
 *  re-open the very race this step closes. A settled promise is fine to hand
 *  on: awaiting it costs a microtask, not a round trip. */
let fallbackLeg: Promise<unknown> | null = null;
let stallWatchTimer: ReturnType<typeof setTimeout> | null = null;
let stallArmedAtMs = 0;
let stallBaseTime = 0;

/** Attach the S508 params to a playback-info retry (the caller-side consumer). The
 *  response is not consumed here — the value of this step is that the request now
 *  carries the constraints, which the server applies to the ladder it selects.
 *
 *  S-player-013 (finding ui-player-014): the leg's PROMISE is returned (null when
 *  nothing was fired) so the escalation that follows can order its transcode POST
 *  behind it. Until this, the two requests left the same client unordered and the
 *  POST could reach the server first, building a ladder without the constraints
 *  the browser had just proven it needs. */
function firePlaybackFallbackLeg(): Promise<unknown> | null {
  if (fallbackLegFired) return fallbackLeg;
  fallbackLegFired = true;
  const id = props.media?.id;
  if (id === undefined || id === null || id === '') return null;
  fallbackLeg = markerClient()
    .get(
      `/api/v1/media/${encodeURIComponent(id)}/playback-info`,
      playbackFallbackParams({ videoCodec: sourceVideoCodec.value }),
    )
    .catch(() => {
      /* best-effort: a failed retry must never block the transcode recovery below. */
    });
  return fallbackLeg;
}

/** Arm the single stall watchdog when playback (re)starts on a DIRECT source. A
 *  one-shot timer, never a second one (`stallWatchTimer !== null` guard) and never
 *  while already transcoding — so it does not duplicate or fight the 30s budget the
 *  rest of the player already grants a stream. */
function armPlaybackFallbackWatch(): void {
  if (stallWatchTimer !== null || fallbackLegFired) return;
  if (transcodeNeeded.value) return;
  const v = videoRef.value;
  if (!v) return;
  stallArmedAtMs = Date.now();
  stallBaseTime = v.currentTime;
  stallWatchTimer = setTimeout(() => {
    stallWatchTimer = null;
    const cur = videoRef.value;
    if (!cur || transcodeNeeded.value) return;
    // The pure predicate re-checks the two facts that mattered at fire time: the
    // budget is spent AND no frame advanced since arming. A source that began to
    // render was already cancelled out of the timer in onTimeUpdate().
    if (isPlaybackStalled(Date.now(), stallArmedAtMs, cur.currentTime, stallBaseTime)) {
      const leg = firePlaybackFallbackLeg();
      transcodeNeeded.value = true;
      beginTranscode(cur.currentTime, leg);
    }
  }, PLAYBACK_FALLBACK_STALL_MS);
}

/** Cancel + disarm the stall watchdog (playback advanced, media changed, unmount). */
function cancelPlaybackFallbackWatch(): void {
  if (stallWatchTimer !== null) {
    clearTimeout(stallWatchTimer);
    stallWatchTimer = null;
  }
}

// ---- captions / tracks (R3.5) -----------------------------------------------
const textTracks = ref<TextTrackInfo[]>([]);
const audioTracks = ref<TextTrackInfo[]>([]);
const activeAudio = ref(-1);
const captionsMenuOpen = ref(false);

// ---- HLS audio track handling (P3B) -----------------------------------------
/** True when the HLS path is active AND the manifest carries audio tracks. */
const isHlsAudioActive = computed<boolean>(
  () => tc.state.value === 'ready' && tc.audioTracks.value.length > 0,
);

/** HLS audio tracks converted to the TextTrackInfo shape CaptionsMenu expects. */
const hlsAudioTrackList = computed<TextTrackInfo[]>(() =>
  tc.audioTracks.value.map((t) => ({
    index: t.index,
    language: t.lang || `audio-${t.index}`,
    label: t.name || `Audio ${t.index + 1}`,
    kind: 'audio' as const,
  })),
);

/** Playback-info audio tracks converted to the TextTrackInfo shape (direct play
 *  on non-Safari browsers, where `video.audioTracks` is unavailable). */
const infoAudioTrackList = computed<TextTrackInfo[]>(() =>
  (props.playbackAudioTracks ?? []).map((t) => ({
    index: t.index,
    language: t.language || `audio-${t.index}`,
    label: t.label,
    kind: 'audio' as const,
  })),
);

/** User's pick within the playback-info audio list (-1 = none yet → the server
 *  default is shown as active). Reset per source in `evaluateForCurrentMedia`. */
const infoAudioSelected = ref(-1);

/** True when the playback-info list is the audio menu's source: direct play with
 *  >1 server-advertised audio streams and no native/hls list available. */
const isInfoAudioActive = computed<boolean>(
  () =>
    !isHlsAudioActive.value &&
    !transcodeNeeded.value &&
    audioTracks.value.length === 0 &&
    infoAudioTrackList.value.length > 1,
);

/** L2 (owner ruling 2026-11-06): a title that HAS audio but offers no
 *  selectable track list shows exactly one highlighted 'Original' entry in the
 *  audio section; a title with no audio keeps the section hidden entirely.
 *  The two muxed shapes: (a) the attached HLS stream muxes audio into its
 *  segments — the per-rung mini-master declares an audio CODECS entry but
 *  carries no EXT-X-MEDIA group, so hls.js exposes zero audioTracks while the
 *  video plays sound (`tc.hasAudio`); (b) DIRECT play where playback-info
 *  advertises exactly one embedded audio stream (Chrome has no
 *  `video.audioTracks`, so that single muxed stream was invisible). Any real
 *  list — native enumeration, a rendition group, or >1 advertised streams —
 *  outranks the synthesis: those entries are genuinely selectable. Unknown
 *  audio presence (native HLS path) stays hidden — conservative, matches the
 *  pre-ruling behavior. */
const hasOriginalAudio = computed<boolean>(() => {
  if (audioTracks.value.length > 0) return false; // native enumeration is authoritative
  if (tc.state.value === 'ready') return !isHlsAudioActive.value && tc.hasAudio.value;
  return !transcodeNeeded.value && !isInfoAudioActive.value && infoAudioTrackList.value.length === 1;
});

/** The audio track list to show: HLS when active, else native (Safari), else the
 *  server playback-info list on direct play, else the single synthesized
 *  'Original' entry for a muxed-audio source (never for a silent one). */
const effectiveAudioTracks = computed<TextTrackInfo[]>(() => {
  if (isHlsAudioActive.value) return hlsAudioTrackList.value;
  if (isInfoAudioActive.value) return infoAudioTrackList.value;
  if (audioTracks.value.length > 0) return audioTracks.value;
  if (hasOriginalAudio.value) {
    return [{ index: 0, language: '', label: t('player.audioOriginal'), kind: 'audio' as const }];
  }
  return audioTracks.value;
});

/** The active audio track index: HLS currentAudioTrack when active; on the
 *  playback-info path the user's pick, else the server's default stream; the
 *  synthesized 'Original' entry is always the active one. */
const effectiveActiveAudio = computed<number>(() => {
  if (isHlsAudioActive.value) return tc.currentAudioTrack.value;
  if (isInfoAudioActive.value) {
    if (infoAudioSelected.value >= 0) return infoAudioSelected.value;
    const def = (props.playbackAudioTracks ?? []).find((t) => t.default);
    return def ? def.index : (props.playbackAudioTracks?.[0]?.index ?? 0);
  }
  if (audioTracks.value.length === 0 && hasOriginalAudio.value) return 0;
  return activeAudio.value;
});
const chaptersListOpen = ref(false);
/** Last on-language, so the `c` key can restore it after toggling off. */
let lastSubtitleLang: string | null = player.subtitleLang;

// ---- server subtitle sidecars (U4) ------------------------------------------
/** WebVTT subtitle tracks rendered as native `<track>` elements into the
 *  `<video>` so the existing captions.ts enumeration + overlay pick them up
 *  automatically.
 *
 *  S242 — the three sources arrive in DIFFERENT states, verified individually
 *  (a uniform rewrite would be wrong in both directions):
 *
 *   (a) TRANSCODE — `tc.subtitleTracks`: the job's extracted sidecars
 *       (`/hls/{job}/sub-{n}.vtt`). ALREADY resolved: `useHlsTranscode`'s
 *       `setSubtitleTracks()` maps every url through `resolveStreamUrl(apiBase,…)`
 *       with the same `props.apiBase` used here. Re-prefixing would DOUBLE the
 *       relay base (`/api/v1/servers/1/proxy/api/v1/servers/1/proxy/hls/…`), so
 *       this branch is deliberately passed through untouched.
 *   (b) DIRECT PLAY — `props.playbackSubtitleTracks` from playback-info
 *       `subtitle_tracks[]`: signed root-relative paths
 *       (`/api/v1/media/{id}/subtitles/{n}?exp&sig`) usable without a Bearer
 *       header, and NOT resolved anywhere upstream — the defect S242 fixes.
 *   (c) ON-DEMAND — `downloadedSubtitleTracks` (Wave 3 F3): the download
 *       response is shaped by the SAME server helper as (b), so it is
 *       root-relative and unresolved for the same reason.
 *
 *  (b) and (c) are prefixed here rather than at the `<track :src>` binding so
 *  every entry that reaches `stableKey()` below is in the SAME spelling — the
 *  de-dupe compares (b) against (c) and would miss a match if only one side were
 *  based. See `utils/subtitleSrc.ts` for why the base is the relay
 *  `props.apiBase` and NOT `mediaDirectBase`. */
const serverSubtitleTracks = computed<SubtitleTrack[]>(() => {
  const apiBase = props.apiBase ?? '';
  const base = transcodeNeeded.value
    ? tc.subtitleTracks.value
    : resolveSubtitleTracks(apiBase, props.playbackSubtitleTracks ?? []);
  if (downloadedSubtitleTracks.value.length === 0) return base;
  // Merge on-demand-downloaded sidecars (Wave 3 F3), de-duped so a track that
  // later also arrives via a playback-info refresh isn't rendered twice. The key
  // is the URL PATH without its query string: the server mints a FRESH signed URL
  // (new `exp`/`sig` params) on every playback-info call, so the full URL differs
  // for the same sidecar — but the path (`/hls/<job>/sub-<index>.vtt` or the
  // external endpoint) is stable.
  // S242: resolve (c) against the SAME base as (b) BEFORE keying, so a sidecar
  // that arrives both ways collapses to one entry on the hub exactly as it does
  // on the media server. Prefixing adds no `?`, so the query-stripping key is
  // unaffected and a re-mint (fresh `exp`/`sig`) still de-dupes.
  const stableKey = (s: SubtitleTrack): string => s.url.split('?')[0];
  const downloaded = resolveSubtitleTracks(apiBase, downloadedSubtitleTracks.value);
  const seen = new Set(base.map(stableKey));
  const extra = downloaded.filter((s) => !seen.has(stableKey(s)));
  return extra.length === 0 ? base : [...base, ...extra];
});

// ---- on-demand subtitle search / download (Wave 3 F3) -----------------------
/** Subtitle-search modal open state (opened from the captions menu). */
const showSubtitleSearch = ref(false);
/** Tracks downloaded this session via the search modal, merged into
 *  `serverSubtitleTracks` so they render as `<track>`s and become selectable.
 *  Reset per source in `evaluateForCurrentMedia`. */
const downloadedSubtitleTracks = ref<SubtitleTrack[]>([]);

/** Preferred subtitle languages for the picker: the user's saved default, the
 *  browser/UI language, then English — de-duped, short BCP-47 codes. Guessed
 *  source (no explicit UI-locale store in the library); flagged for review. */
const preferredSubtitleLangs = computed<string[]>(() => {
  const out: string[] = [];
  const push = (code: string | null | undefined): void => {
    if (!code) return;
    const short = code.split('-')[0].toLowerCase();
    if (short && !out.includes(short)) out.push(short);
  };
  push(prefs.defaultSubtitleLang);
  push(prefs.defaultAudioLang);
  if (typeof navigator !== 'undefined') push(navigator.language);
  push('en');
  return out;
});

/** A downloaded subtitle was attached — render it, and auto-select it when the
 *  user has no active caption yet (so the reason they searched is honored).
 *
 *  ui-player-034: de-dupe on the URL PATH (query stripped), the SAME shape as
 *  `stableKey()` in `serverSubtitleTracks` above — not the full URL. The server
 *  mints a fresh `exp`/`sig` on every download, so re-adding the same sidecar
 *  used to slip past a raw-URL comparison and push a second entry into
 *  `downloadedSubtitleTracks`. The merge leg's `seen` set keys off the BASE
 *  tracks only, so both downloads survive into `extra` and the menu lists two
 *  identical captions. */
function onSubtitleAdded(track: SubtitleTrack): void {
  const key = track.url.split('?')[0];
  if (!downloadedSubtitleTracks.value.some((s) => s.url.split('?')[0] === key)) {
    downloadedSubtitleTracks.value = [...downloadedSubtitleTracks.value, track];
  }
}

/** One-shot guard so the server default is adopted at most once per source (reset
 *  per source in `evaluateForCurrentMedia`). The user-choice signal
 *  (`prefs.subtitlePreferenceSet`) takes precedence over this: once the user has
 *  chosen a caption state we never auto-apply, on this source or any later poll. */
let serverDefaultApplied = false;
/** One-shot guard so the user's default audio language is applied at most once per
 *  source (reset per source in `evaluateForCurrentMedia`). This flag ALONE is the
 *  once-per-source authority: an active track index is NOT a user pick (hls.js
 *  settles its default rendition, the playback-info list shows the server default,
 *  the synthesized 'Original' entry is always active), so no index probe gates the
 *  auto-apply. It is set by `maybeApplyDefaultAudioLang` AND by every real pick
 *  through `onSelectAudio`. */
let audioPrefAutoApplied = false;

/** Apply the server's default subtitle track once the `<track>`s are enumerated,
 *  unless the user has already made an explicit caption choice. The precedence
 *  signal is `prefs.subtitlePreferenceSet` — set to `true` by CaptionsMenu /
 *  Settings on ANY user selection, INCLUDING "Off" — so an explicit Off (which is
 *  stored as the same `defaultSubtitleLang === null` as the unset state) is no
 *  longer overridden by a late-arriving track poll or an episode switch. This is
 *  persisted, so the user's choice (incl. Off) carries across episodes/sessions;
 *  a fresh source still adopts ITS server default only while the user hasn't
 *  chosen. */
function maybeApplyServerDefault(): void {
  if (serverDefaultApplied) return;
  // The user has explicitly chosen a caption state (a language OR Off) — never
  // override it, neither now nor on any later poll for this or another source.
  if (prefs.subtitlePreferenceSet) {
    serverDefaultApplied = true;
    return;
  }
  const def = serverSubtitleTracks.value.find((s) => s.default);
  if (!def) return; // no server default → leave captions off
  // Match the enumerated native track key (== its language/label) so selection
  // round-trips through captions.ts.
  const match = textTracks.value.find((t) => t.language === (def.language || def.label));
  if (match) {
    player.setSubtitle(match.language);
    lastSubtitleLang = match.language;
    serverDefaultApplied = true;
  }
}

/** Auto-select an audio track matching `prefs.defaultAudioLang` once the track
 *  list is enumerated (P3B-S2, reworked for ui-player-008). Fires at most once
 *  per source — `audioPrefAutoApplied` is set here AND by every real pick
 *  through `onSelectAudio`, so a manual choice can never be overridden by a
 *  later track-listing. The old `current >= 0` guard is GONE: an active index
 *  exists on every enumerated path (hls.js auto-selects its default rendition,
 *  the playback-info list shows the server default, the synthesized 'Original'
 *  entry is always active), so the guard read "nothing picked yet" as "explicit
 *  selection already active" and the preference was dead on the dominant
 *  Chrome/Firefox paths — the finding's whole complaint. Once-per-source
 *  enforcement belongs to the flag, not to an index probe.
 *
 *  Deliberate posture (the finding's third clause): the playback-info branch
 *  (`isInfoAudioActive`) is EXCLUDED from auto-apply. A pick there is not a
 *  cheap rendition switch — it falls the session over to the on-demand HLS
 *  transcode (see `onSelectAudio`), a server-side job and a session restart.
 *  That flip stays a HUMAN decision: the preference is auto-applied only where
 *  switching costs nothing (hls.js renditions on the MSE path, native
 *  `audioTracks` on Safari); direct multi-audio users get the menu with the
 *  server default active and choose the transcode knowingly. The flag is NOT
 *  burned on this branch — if the session later lands on HLS for any reason,
 *  the cheap paths above can still honor the preference. */
function maybeApplyDefaultAudioLang(): void {
  if (audioPrefAutoApplied) return;
  const preferredLang = prefs.defaultAudioLang;
  if (!preferredLang) return; // no preference set
  // Posture above: never auto-fire the direct-play transcode fall-over.
  if (isInfoAudioActive.value) return;
  // Find a track matching the preferred language (case-insensitive BCP-47 match).
  const tracks = effectiveAudioTracks.value;
  if (!tracks.length) return;
  const matchIndex = tracks.findIndex((t) =>
    t.language?.toLowerCase() === preferredLang.toLowerCase(),
  );
  if (matchIndex < 0) return;
  onSelectAudio(matchIndex); // marks the flag itself (ui-player-008); set again for once-per-source clarity
  audioPrefAutoApplied = true;
}

/** Captions are "on" only when the selected language resolves to a real track. */
const captionsOn = computed(() => textTracks.value.some((t) => t.language === player.subtitleLang));

function refreshTracks(): void {
  const v = videoRef.value;
  textTracks.value = listSubtitleTracks(v);
  audioTracks.value = listAudioTracks(v);
  activeAudio.value = activeAudioIndex(v);
  maybeApplyServerDefault();
  maybeApplyDefaultAudioLang();
}

/** `c` shortcut — quick session toggle of captions on/off (the menu persists the
 *  cross-session default). Restores the last language, else the first track. */
function toggleCaptions(): void {
  if (captionsOn.value) {
    lastSubtitleLang = player.subtitleLang;
    player.setSubtitle(null);
  } else {
    const restore =
      lastSubtitleLang && textTracks.value.some((t) => t.language === lastSubtitleLang)
        ? lastSubtitleLang
        : (textTracks.value[0]?.language ?? null);
    player.setSubtitle(restore);
  }
  emit('captions'); // host hook (e.g. PlayerPage, R3.9)
}

/** An audio-relative index to apply on the hls.js session once it attaches —
 *  set when a direct-play audio pick falls the session over to the transcode
 *  path (the playback-info `index` aligns with the transcode master playlist's
 *  hls.js `audioTracks` order). */
let pendingHlsAudioIndex: number | null = null;

function onSelectAudio(index: number): void {
  // The synthesized single 'Original' entry is a highlighted NO-OP by ruling:
  // there is no second stream to switch to, and none of the real branches
  // below (HLS rendition switch / direct-play transcode fall-over / native
  // enable) may fire for it — the menu renders it precisely because the
  // session has nothing to switch.
  if (hasOriginalAudio.value) return;
  // ui-player-008: every real pick — including confirming the already-active
  // track below — marks the preference applied for this source, so a later
  // track-listing can never auto-apply over a deliberate choice. (The
  // synthesized 'Original' entry above is NOT a choice: it exists precisely
  // because the session has nothing to switch.)
  audioPrefAutoApplied = true;
  if (isHlsAudioActive.value) {
    // P3B: route audio track selection through the hls.js controller
    tc.setAudioTrack(index);
  } else if (isInfoAudioActive.value) {
    // Direct play, non-Safari: the browser cannot switch the container's embedded
    // audio streams. Picking a different track reuses the same fallback that
    // handles undecodable codecs — flip to the on-demand HLS transcode (whose
    // master playlist carries every audio rendition) and select the matching
    // hls.js audio track once attached. Picking the already-active track is a no-op.
    if (index === effectiveActiveAudio.value) return;
    infoAudioSelected.value = index;
    pendingHlsAudioIndex = index;
    transcodeNeeded.value = true;
    beginTranscode(videoRef.value?.currentTime ?? 0);
  } else {
    applyAudioTrack(videoRef.value, index);
    activeAudio.value = index;
  }
}

// Apply a direct-play audio pick once the fallback HLS session exposes its audio
// tracks. The playback-info `index` is 0-based among the source's audio streams,
// which is exactly the order the transcode master playlist lists its renditions
// in — so it maps 1:1 onto the hls.js audioTracks index.
watch(isHlsAudioActive, (active) => {
  if (!active || pendingHlsAudioIndex === null) return;
  const target = pendingHlsAudioIndex;
  pendingHlsAudioIndex = null;
  if (target >= 0 && target < tc.audioTracks.value.length) tc.setAudioTrack(target);
});

// When the server subtitle sidecars change (initial list, or a late arrival on a
// status poll), Vue renders/removes the `<track>` elements; re-enumerate on the
// next tick so the menu + overlay see them (belt-and-braces alongside the
// addtrack/removetrack listeners, which jsdom doesn't always fire).
watch(
  serverSubtitleTracks,
  () => {
    void nextTick(() => refreshTracks());
  },
  { deep: true },
);

let trackList: TextTrackList | null = null;

let idleTimer: ReturnType<typeof setTimeout> | undefined;

// Ordered meta segments — year, cert, runtime, first genre (matches the locked
// mockup: a dot precedes every segment except the cert, which hugs the year).
const metaSegments = computed(() => {
  const segs: { text: string; cert?: boolean }[] = [];
  if (props.media.year) segs.push({ text: String(props.media.year) });
  if (props.media.rating) segs.push({ text: props.media.rating, cert: true });
  if (props.media.runtime) segs.push({ text: `${props.media.runtime}m` });
  const g = props.media.genres?.[0];
  if (g) segs.push({ text: g });
  return segs;
});

// ---- autoplay on load (U2) --------------------------------------------------
/** Guard so the autoplay attempt fires at most once per loaded source (a media
 *  change resets it). Avoids re-triggering on every `canplay`/`loadeddata`. */
let autoplayAttempted = false;

/** Try to start playback once the source is ready. Honors the browser autoplay
 *  policy: an unmuted `play()` usually succeeds (the player is reached via a Play
 *  click), but if it rejects with NotAllowedError we retry MUTED (the policy
 *  always permits muted autoplay); if even that rejects we leave the existing
 *  play control / center button as the "tap to play" affordance. Never throws an
 *  unhandled rejection. Skipped while a resume prompt is showing (autoplay applies
 *  after the user resolves resume) or while transcoding (HLS owns readiness).
 *  The fallback mute is recorded on the store as AUTOPLAY-FORCED (not user
 *  choice), so it belongs to this source's attempt alone — `setCurrent` releases
 *  it when new media loads and each item retries unmuted first. */
function attemptAutoplay(): void {
  if (!props.autoplay || autoplayAttempted) return;
  if (showResume.value || transcodeBlocking.value) return;
  const v = videoRef.value;
  if (!v || !v.paused) return;
  autoplayAttempted = true;
  const p = v.play();
  if (p && typeof p.then === 'function') {
    p.catch((err: unknown) => {
      // Gesture not carried through navigation → retry muted (always allowed).
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        // Store truth first (records the mute as autoplay-forced, not user
        // choice, so it releases on the next media load), then the element —
        // the muted retry below must see a muted element in THIS tick.
        player.muteForAutoplay();
        v.muted = true;
        void v.play()?.catch(() => {
          /* still blocked — the play control stays as the tap-to-play affordance */
        });
      }
      // Any other rejection: leave the play control visible; do not rethrow.
    });
  }
}

/** Source is ready to play (canplay) — try autoplay once. */
function onCanPlay(): void {
  attemptAutoplay();
}

// ---- prev/next episode (U2) -------------------------------------------------
function playPrevEpisode(): void {
  if (props.prevEpisode) emit('play-episode', props.prevEpisode);
}
function playNextEpisode(): void {
  if (props.nextEpisode) emit('play-episode', props.nextEpisode);
}

// ---- transport (video → store and store → video) ----------------------------
function togglePlay(): void {
  const v = videoRef.value;
  if (!v) return;
  if (v.paused) {
    // S-ui-player-055 (phlix-ui-player-036): the blind swallow absorbed EVERY
    // rejection, but the documented silence covers the autoplay policy only —
    // NotAllowedError. Anything else (an AbortError from a load()/pause()
    // race, a NotSupportedError the element may or may not mirror via its
    // error event) is a real signal: surface it on the console and route it
    // to the playback fallback leg — the once-per-media constrained
    // playback-info retry that informs the server; best-effort by design.
    void v.play()?.catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'NotAllowedError') return;
      console.debug('[phlix-ui] togglePlay: play() rejected', err);
      // No transcode is started from here, so there is nothing to order behind
      // the leg — the promise it now returns is deliberately not consumed.
      void firePlaybackFallbackLeg();
    });
  } else v.pause();
}

function bufferedEnd(v: HTMLVideoElement): number {
  try {
    return v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0;
  } catch {
    return 0;
  }
}

function onPlay(): void {
  // S-ui-player-31: a resume ends the sleep fade — cancel an in-flight duck and
  // re-mirror the store's (user) volume onto the element, so playback behind the
  // UI's shown level is never silent. Once fadingOut drops the mirrors are live
  // again; a queued volumechange from the restore (or the last fade step) reads
  // the element in agreement with the store and stays a no-op.
  if (fadeTimer !== null) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
  if (fadingOut) {
    fadingOut = false;
    const v = videoRef.value;
    if (v && Math.abs(v.volume - player.volume) > 0.001) v.volume = player.volume;
  }
  player.play();
  player.setMediaPositionState();
  // W110 S513: playback started (or resumed) on the DIRECT source — watch for a
  // started-but-never-advancing stall. onTimeUpdate cancels this the moment real
  // frames move, so a healthy start never fires the fallback leg.
  armPlaybackFallbackWatch();
  // S-ui-player-05 (phlix-ui-player-008): tell the room. Echo-safe — after the
  // session commits 'playing' (inbound command or our own send), this is inert.
  syncPlay.notifyTransportCommand('', 'play');
}
function onPause(): void {
  player.pause();
  player.setMediaPositionState();
  buffering.value = false; // an explicit pause is not "buffering"
  // S-ui-player-05 (phlix-ui-player-008): see onPlay — echo-suppressed broadcast.
  syncPlay.notifyTransportCommand('', 'pause');
}
/** webux M1: buffer ran dry (`waiting`) or data stopped arriving (`stalled`). */
function onWaiting(): void {
  buffering.value = true;
  clearIdle();
  showChrome.value = true; // the idle timer may already have hidden the chrome
  // phlix-ui__player::S-player-008 (finding ui-player-007): the second stage of
  // the fallback ladder. A signed stream URL expires mid-play, the buffered tail
  // drains, and the element reports `waiting` then a network `error` — which
  // onVideoError deliberately ignores at currentTime > 0, because a blip must not
  // tear down a healthy session. The watchdog armed by onPlay was already
  // cancelled at the first advanced frame, so nothing was left watching and the
  // spinner was permanent until a manual pause→play (or a reload). Re-arm here.
  // The mid-play gate keeps the pre-first-frame path exactly as onPlay owned it;
  // armPlaybackFallbackWatch already refuses to arm while transcoding, once the
  // leg has fired, or while a timer is outstanding — so a re-arm costs one
  // pending timer, never a stack. isPlaybackStalled then does the distinguishing:
  // a blip that refills cancels itself in onTimeUpdate, only a position that never
  // advances past the budget escalates to the constrained retry + transcode.
  const v = videoRef.value;
  if (v && v.currentTime > 0) armPlaybackFallbackWatch();
}
/** webux M1: frames are flowing again. */
function onPlaying(): void {
  buffering.value = false;
  revealChrome(); // re-arms the auto-hide that onWaiting suppressed
}
function onTimeUpdate(): void {
  const v = videoRef.value;
  if (v) {
    // W110 S513: a `timeupdate` past the position we armed at means frames are
    // rendering — playback is healthy, so disarm the stall watchdog. Cheap guard
    // (one null check once cancelled); timeupdate is high-rate on purpose.
    if (stallWatchTimer !== null && v.currentTime > stallBaseTime) cancelPlaybackFallbackWatch();
    player.updateProgress(v.currentTime, v.duration, bufferedEnd(v));
    // S287: keep the SyncPlay store's local position fresh. This is the CHEAP
    // half of position reporting — a local ref write, no I/O. The WIRE cadence
    // is fixed separately by the store's own timer
    // (`POSITION_REPORT_INTERVAL_MS`), because the server BROADCASTS every
    // report to the whole group, making a `timeupdate`-rate report quadratic in
    // members. Without this feed `localPlaybackPosition` only moved when a
    // REMOTE update arrived, so both `driftAmount` and the report itself would
    // have carried a position that stopped advancing as soon as playback
    // settled.
    if (syncPlay.isInRoom) syncPlay.updateLocalPosition(v.currentTime);
  }
}
function onLoadedMetadata(): void {
  const v = videoRef.value;
  if (!v) return;
  // push the store's selections onto the freshly-loaded element
  v.volume = player.volume;
  v.muted = player.muted;
  v.playbackRate = player.rate;
  // apply a resume seek requested before the duration was known
  if (pendingSeek !== null) {
    v.currentTime = v.duration ? Math.min(v.duration, pendingSeek) : pendingSeek;
    pendingSeek = null;
  }
  // ui-player-032: the `true` marks this as the metadata leg — the element's
  // finite duration is now trusted to CORRECT a wrong-too-long server seed
  // (store-side; every other caller stays grow-only).
  player.updateProgress(v.currentTime, v.duration, bufferedEnd(v), true);
  player.setMediaPositionState();
  refreshTracks(); // text/audio tracks are known once metadata is in
}
function onProgress(): void {
  const v = videoRef.value;
  if (v) player.updateProgress(v.currentTime, v.duration, bufferedEnd(v));
}
function onVolumeChange(): void {
  const v = videoRef.value;
  if (!v) return;
  // volume first (the store unmutes when volume > 0), then mute — so an explicit
  // mute reported in the same event still wins.
  // S-ui-player-31: writes made by the sleep fade are transient element ducking,
  // not a user volume change — mirroring the volume leg down would strand the
  // store (and VolumeControl's persisted defaultVolume behind it) at the ducked
  // value, so a later resume would "restore" silence. The mute leg stays live.
  if (!fadingOut && Math.abs(v.volume - player.volume) > 0.001) player.setVolume(v.volume);
  if (v.muted !== player.muted) player.toggleMute();
}
function onRateChange(): void {
  const v = videoRef.value;
  if (v && v.playbackRate !== player.rate) player.setRate(v.playbackRate);
  player.setMediaPositionState();
}

function onSeeked(): void {
  player.setMediaPositionState();
}

function onDurationChange(): void {
  player.setMediaPositionState();
}

/** Seek to an absolute time (seconds) — driven by the Scrubber. */
function onSeek(seconds: number): void {
  const v = videoRef.value;
  if (v && player.duration > 0) {
    const target = Math.min(player.duration, Math.max(0, seconds));
    v.currentTime = target;
    // S-ui-player-05 (phlix-ui-player-008): scrubber/J-L/skip/remote seeks
    // broadcast. The SyncPlayControls @seek arm already committed the same
    // intent via sendCommand — the guard mutes that redundant re-send.
    syncPlay.notifyTransportCommand('', 'seek', { position: target });
  }
}
/** The center-cluster (and keyboard J/L) relative-skip step, in seconds (AD-14). */
const CENTER_SKIP_SECONDS = 10;
/** Relative seek by `delta` seconds from the current store position, clamped by `onSeek`.
 *  Shared by the center ±10s skip buttons and the `seekBy` keyboard/remote shortcut. */
function seekBy(delta: number): void {
  onSeek(player.position + delta);
}
function onScrubStart(): void {
  scrubbing.value = true;
  revealChrome();
}
function onScrubEnd(): void {
  scrubbing.value = false;
  revealChrome();
}

// ---- keyboard shortcuts (R3.3) ----------------------------------------------
function speedStep(direction: 1 | -1): void {
  const i = SPEED_LADDER.reduce(
    (best, r, idx) => (Math.abs(r - player.rate) < Math.abs(SPEED_LADDER[best] - player.rate) ? idx : best),
    0,
  );
  const next = SPEED_LADDER[Math.min(SPEED_LADDER.length - 1, Math.max(0, i + direction))];
  player.setRate(next); // the rate watch mirrors it onto the element
}

/** Seek to the start of the next upcoming intro marker (within 60s ahead). */
function skipIntro(): void {
  if (!props.markers) return;
  const nowSec = player.position;
  const windowSec = 60;
  const intro = props.markers
    .filter((m) => m.type === 'intro' && m.startMs / 1000 > nowSec && m.startMs / 1000 - nowSec <= windowSec)
    .sort((a, b) => a.startMs - b.startMs)[0];
  if (intro) onSeek(intro.startMs / 1000);
}

/** Seek to the start of the next upcoming outro/credits marker (within 60s ahead). */
function skipOutro(): void {
  if (!props.markers) return;
  const nowSec = player.position;
  const windowSec = 60;
  const outro = props.markers
    .filter((m) => (m.type === 'outro' || m.type === 'credits') && m.startMs / 1000 > nowSec && m.startMs / 1000 - nowSec <= windowSec)
    .sort((a, b) => a.startMs - b.startMs)[0];
  if (outro) onSeek(outro.startMs / 1000);
}

/** Toggle the sleep timer (cycles through options or cancels). */
function sleepTimer(): void {
  sleepTimerRef.value?.toggleOpen();
}

// Timer reference for fadeOutAndPause — stored at module scope so onBeforeUnmount can clear it.
let fadeTimer: ReturnType<typeof setInterval> | null = null;
/** True while the sleep fade's programmatic element writes are in flight. The
 *  fade is transient DUCKING, not a user volume choice: element `volumechange`
 *  events raised by these writes must not mirror into the store (that would
 *  strand the store — and VolumeControl's persisted defaultVolume — at the
 *  ducked value, so the restore-on-play below would "restore" silence). */
let fadingOut = false;

/**
 * Sleep timer expire handler — fade out volume over ~1 second (0.05 steps every
 * 50ms from full volume), then pause.
 * Replaces a hard pause for a gentler user experience.
 *
 * S-ui-player-31: the duck lives on the ELEMENT only; the store keeps the
 * user's volume (what the UI slider shows) throughout. `onPlay` re-mirrors the
 * store onto the element when playback resumes, so post-timer playback is
 * never silent behind a full-volume UI.
 */
function fadeOutAndPause(): void {
  const v = videoRef.value;
  if (!v) {
    player.pause();
    return;
  }
  // If already muted or volume is near zero, pause immediately.
  if (v.muted || v.volume < 0.05) {
    v.pause();
    player.pause();
    return;
  }
  // Clear any pre-existing fade timer from a previous call.
  if (fadeTimer !== null) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
  fadingOut = true;
  const fadeStep = 0.05;
  const fadeInterval = 50; // ms
  fadeTimer = setInterval(() => {
    if (v.volume > fadeStep) {
      v.volume = Math.max(0, v.volume - fadeStep);
    } else {
      if (fadeTimer !== null) {
        clearInterval(fadeTimer);
      }
      fadeTimer = null;
      v.volume = 0;
      v.pause();
      player.pause();
      // `fadingOut` deliberately STAYS true: browsers queue volumechange as a
      // task, so the event for this final write lands after the callback and
      // must not be mirrored into the store. The flag only drops on the next
      // play (below), once the element has been brought back in line.
    }
  }, fadeInterval);
}

const shortcutActions: ShortcutActions = {
  playPause: togglePlay,
  seekBy,
  frameStep: (dir) => {
    if (!player.playing) onSeek(player.position + dir / 30);
  },
  volumeBy: (delta) => player.setVolume(player.volume + delta),
  toggleMute,
  toggleFullscreen,
  toggleCaptions,
  toggleTheater,
  togglePip,
  skipIntro,
  skipOutro,
  sleepTimer,
  seekToPercent: (frac) => onSeek(frac * player.duration),
  speedStep,
  toggleHelp: () => {
    showHelp.value = !showHelp.value;
  },
  toggleQuality: () => {
    if (transcodeNeeded.value) {
      // Open the quality menu — it may or may not have items depending on ladder
      qualityMenuOpen.value = !qualityMenuOpen.value;
      qualityMenuRef.value?.toggleMenu?.();
    } else {
      // Direct stream — show a toast
      toasts.show({ message: t('player.qualityDirectStream'), tone: 'info', duration: 3000 });
    }
  },
};
// Suppress player shortcuts while any of these Player overlays is open — the help
// modal, captions menu, cast menu, chapter list, SyncPlay join dialog, subtitle-search modal,
// similar-by-marker modal, quality menu, speed picker and sleep-timer listbox
// (their own Esc/close + inner field/arrow keys win; no double-fire, and no TV D-pad
// arrow or typed letter leaking through a dialog into seek/play behind it — UI-S2).
// S-player-020 (ui-player-028): the quality/speed/sleep pickers join the gate, so
// the letter chords m/f/c/n/j/l/? are inert while any control-bar menu is open.
useKeyboardShortcuts(shortcutActions, {
  enabled: () =>
    !showHelp.value &&
    !captionsMenuOpen.value &&
    !chaptersListOpen.value &&
    !showSyncPlayModal.value &&
    !showSubtitleSearch.value &&
    !similarModalOpen.value &&
    !castMenuOpen.value &&
    !qualityMenuOpen.value &&
    !speedMenuOpen.value &&
    !sleepTimerOpen.value,
});

function toggleMute(): void {
  // Drive the store; the `player.muted` watch mirrors it onto the element (which,
  // in a real browser, then fires volumechange — a no-op since they now agree).
  player.toggleMute();
}

/** Theater mode (R3.6) — widen + brighten the ambient surround in-component, and
 *  emit the new state so the host page can widen its column + dim the page. */
function toggleTheater(): void {
  theater.value = !theater.value;
  emit('theater', theater.value);
}

// reflect store selections (e.g. set elsewhere) back onto the element
watch(
  () => player.muted,
  (m) => {
    const v = videoRef.value;
    if (v && v.muted !== m) v.muted = m;
  },
);
watch(
  () => player.volume,
  (vol) => {
    const v = videoRef.value;
    if (v && Math.abs(v.volume - vol) > 0.001) v.volume = vol;
  },
);
watch(
  () => player.rate,
  (r) => {
    const v = videoRef.value;
    if (v && v.playbackRate !== r) v.playbackRate = r;
  },
);

// External transport command bus (R-player-seam) — a host outside the Vue tree
// (Electron tray / media keys, TV remotes) pushes a seek intent onto the store;
// the live element owner applies it here via the internal `seekTo`, which defers
// through `pendingSeek` when duration isn't known yet (seek-before-metadata). The
// element move then drives `updateProgress` via its own events, exactly like the
// user's scrubber seek — so external + user seeks behave identically.
watch(
  () => player.lastCommand,
  (cmd) => {
    if (!cmd) return;
    if (cmd.type === 'seekTo') seekTo(cmd.value);
    else if (cmd.type === 'seekBy') seekTo(player.position + cmd.value);
  },
);

// ---- fullscreen -------------------------------------------------------------
function toggleFullscreen(): void {
  if (typeof document === 'undefined') return;
  // No Fullscreen API (TV webview, iPhone Safari, sandboxed iframe): the control is
  // hidden, and the F key widens to theater mode instead of silently doing nothing.
  if (!fullscreenSupported.value) {
    toggleTheater();
    return;
  }
  const el = containerRef.value;
  if (!el) return;
  if (!document.fullscreenElement) void el.requestFullscreen?.().catch(() => {});
  else void document.exitFullscreen?.().catch(() => {});
}
function onFullscreenChange(): void {
  fullscreen.value = typeof document !== 'undefined' && !!document.fullscreenElement;
}

// ---- picture-in-picture (R3.7) ----------------------------------------------
async function togglePip(): Promise<void> {
  const v = videoRef.value;
  if (typeof document !== 'undefined' && v) {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (typeof v.requestPictureInPicture === 'function') await v.requestPictureInPicture();
    } catch {
      /* no user gesture / disabled / unsupported — ignore */
    }
  }
  emit('pip'); // host hook (e.g. PlayerPage, R3.9)
}
function onEnterPip(): void {
  inPip.value = true;
}
function onLeavePip(): void {
  inPip.value = false;
}

// ---- chrome auto-hide -------------------------------------------------------
// phlix-ui-player-057: the pointermove path used to clear+re-arm the hide timer on
// EVERY movement event. Activity is now an edge-triggered clock: a move only stamps
// `lastActivityMs`, and the armed timer decides at FIRE time — one re-arm for the
// remaining quiet window, then hide. Observable behavior is identical to the old
// per-move reset: chrome still fades exactly idleTimeout ms after the LAST activity
// (old: re-armed to t_move+W; new: fires at window-end and re-arms W-idleFor = the
// same deadline) while steady playback hides after one window from the play edge.
let lastActivityMs = 0;
function clearIdle(): void {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = undefined;
  }
}
function armHide(delay: number): void {
  idleTimer = setTimeout(onIdleTimerFired, delay);
}
function onIdleTimerFired(): void {
  idleTimer = undefined;
  // never hide while paused, scrubbing, or waiting on data (webux M1)
  if (!player.playing || scrubbing.value || buffering.value) return;
  const timeout = props.idleTimeout ?? 3000;
  const idleFor = Date.now() - lastActivityMs;
  if (idleFor < timeout) {
    // A move landed inside the window since this timer was armed: reschedule ONCE
    // for the remaining quiet time instead of the old clear+arm per movement.
    armHide(timeout - idleFor);
    return;
  }
  showChrome.value = false;
}
function scheduleHide(): void {
  clearIdle();
  // never hide while paused, scrubbing, or waiting on data (webux M1)
  if (!player.playing || scrubbing.value || buffering.value) return;
  armHide(props.idleTimeout ?? 3000);
}
function revealChrome(): void {
  lastActivityMs = Date.now();
  showChrome.value = true;
  scheduleHide();
}
/**
 * phlix-ui-player-057: pointer activity while the chrome is shown with a hide timer
 * already in flight only stamps the activity clock. The full reveal path still runs
 * on state transitions — chrome hidden (reveal edge) or no timer armed (paused /
 * buffering / scrub guards) — matching the old handler's behavior at every edge.
 */
function onPointerActivity(): void {
  lastActivityMs = Date.now();
  if (!showChrome.value || idleTimer === undefined) revealChrome();
}
// phlix-ui-player-009: pointerless OSD reveal. The template's @focusin path cannot fire
// for a TV remote: S512's blur-on-hide parks focus on <body> (focusin needs a MOVE into
// the player), and D-pad repeats on an ALREADY-focused control emit keydown with no
// focus change at all. A document keydown listener closes both gaps — directional keys
// and Enter/OK reveal the chrome. The reveal is deliberately PASSIVE (no preventDefault,
// no consumption): the same keystroke still reaches the focused control's native
// activation and the shortcut map, exactly as the finding's sketch prescribes.
function onRemoteRevealKeydown(e: KeyboardEvent): void {
  if (isRemoteRevealKey(e)) revealChrome();
}

// ---- chrome focus containment (S512 / AD-11) ---------------------------------
// When the OSD auto-hides, the faded chrome (`opacity:0; pointer-events:none`) is
// still keyboard/D-pad focus-reachable, so a remote can strand focus on an invisible
// control. Native `inert` needs Chrome 102 — above this app's floor — so the portable
// mechanism is blur-on-hide + `tabindex=-1`: park focus out and take the surviving
// chrome clusters (`.player__meta`, `.player__controls`, `.player__bigplay`) out of the
// tab order while hidden, restoring their prior focusability the instant chrome shows.
// This extends S505's focus-exclusion semantics (its center ±10s buttons are DOM-removed
// via `v-if`) to the remaining chrome that must stay mounted. The skip targets that hide
// with `v-if="showChrome"` never enter the DOM while hidden, so they need no handling here.
const CHROME_FOCUS_CLUSTERS = '.player__meta, .player__controls, .player__bigplay';
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]';
const PREV_TABINDEX = 'data-phlix-prev-tabindex';
const NO_TABINDEX = '__phlix_no_tabindex__';

function setChromeFocusable(focusable: boolean): void {
  const root = containerRef.value;
  if (!root) return;
  for (const cluster of Array.from(root.querySelectorAll<HTMLElement>(CHROME_FOCUS_CLUSTERS))) {
    const targets = cluster.matches(FOCUSABLE)
      ? [cluster]
      : Array.from(cluster.querySelectorAll<HTMLElement>(FOCUSABLE));
    for (const el of targets) {
      if (focusable) {
        const prev = el.getAttribute(PREV_TABINDEX);
        if (prev === null || prev === NO_TABINDEX) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', prev);
        el.removeAttribute(PREV_TABINDEX);
      } else if (el.getAttribute('tabindex') !== '-1') {
        el.setAttribute(PREV_TABINDEX, el.getAttribute('tabindex') ?? NO_TABINDEX);
        el.setAttribute('tabindex', '-1');
      }
    }
  }
}

// Hiding the chrome blurs whatever control held focus so the D-pad cannot stay parked
// on an element the user can no longer see (focus "moves out on hide").
watch(showChrome, (visible) => {
  if (typeof document === 'undefined') return;
  setChromeFocusable(visible);
  if (!visible && document.activeElement instanceof HTMLElement && containerRef.value?.contains(document.activeElement)) {
    document.activeElement.blur();
  }
}, { flush: 'post' });

watch(
  () => player.playing,
  (playing) => {
    if (!playing) {
      clearIdle();
      buffering.value = false; // webux M1: a paused player is not "buffering"
      showChrome.value = true; // always visible when paused
    } else {
      // playback (re)started: a resume choice + a lingering up-next are both moot
      // (e.g. the user replays the just-ended video instead of picking Play now /
      // Cancel — don't let the countdown advance the queue mid-replay).
      showResume.value = false;
      cancelUpNext();
      scheduleHide();
    }
  },
);

// ---- Loudness normalization (S-ui-once-40) — client compressor stopgap -------
useLoudnessNormalization(videoRef);

// ---- Media Session (R3.7) — OS / lock-screen transport ----------------------
let mediaSessionTeardown: (() => void) | null = null;

// ---- lifecycle --------------------------------------------------------------
onMounted(() => {
  // ui-player-069 (S-player-034): raise the single-attacher bit FIRST — a Player
  // mount is what ends the dock's ownership of the persisted master, and child
  // onMounted runs BEFORE PlayerPage.load()'s hideMiniPlayer(), so for that
  // window this bit is the only signal the dock has. While it is true the dock
  // must not attach: two hls.js instances on one master is the transient
  // double fetch/decode (audio doubling) the finding recorded.
  player.fullPlayerMounted = true;
  player.setCurrent(props.media, { resetPosition: false, streamUrl: props.streamUrl });
  // Seed the favorite/love controls from the item's server `user_data` (Feature
  // 16). Tolerant of an absent `user_data` (seeds neutral defaults) and a null
  // item, so this is safe for both MediaListItem and MediaDetail props.
  userItemData.hydrate(props.media);
  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('keydown', onRemoteRevealKeydown);
    pipSupported.value = document.pictureInPictureEnabled === true;
    fullscreenSupported.value = document.fullscreenEnabled === true;
  }
  // OS media keys drive the element; the store's metadata is set by setCurrent.
  // player-033: the track-change keys ride the SAME static-per-session bind as
  // play/pause/seek — meaningfulness is enforced where each action lives, not at
  // bind time. nexttrack routes to playNext() (store.next() no-ops on an empty
  // up-next queue, so a single-item session advances nothing); previoustrack
  // routes to the Skip-back button's own affordance, playPrevEpisode() (emits
  // only when the host supplied a prevEpisode — the store keeps no back-history,
  // so "previous" means exactly what the on-screen skip-back control means).
  mediaSessionTeardown = player.bindMediaSession({
    onPlay: () => void videoRef.value?.play()?.catch(() => {}),
    onPause: () => videoRef.value?.pause(),
    onSeek: (to) => onSeek(to),
    onNext: () => playNext(),
    onPrevious: () => playPrevEpisode(),
  });
  // Re-enumerate when the host adds/removes <track>s (sidecar VTT, R3.9).
  trackList = videoRef.value?.textTracks ?? null;
  trackList?.addEventListener?.('addtrack', refreshTracks);
  trackList?.addEventListener?.('removetrack', refreshTracks);
  refreshTracks();
  // A file flagged as non-direct-playable by extension starts its transcode at
  // the RESOLVED resume position (phlix-ui-player-014) — no stored progress,
  // 0, and the mount path computes resumeSeconds from the store up front.
  if (transcodeNeeded.value) beginTranscode(resumeSeconds.value);
  // Fetch trickplay sprite/timeline for the scrubber preview on first mount,
  // deferred off the mount critical path (see prefetchTrickplay).
  prefetchTrickplay(props.media.id);
});
watch(
  () => props.media,
  (m) => {
    player.setCurrent(m, { resetPosition: false, streamUrl: props.streamUrl });
    evaluateForCurrentMedia();
  },
);
// Re-seed the favorite/love controls whenever the played item changes (Feature
// 16) — keyed on the id so an in-place same-id update doesn't re-hydrate.
watch(
  () => props.media?.id,
  () => {
    userItemData.hydrate(props.media);
  },
);

// SyncPlay: apply remote playback state (play/pause) from other members.
// When drift exceeds the threshold, seek to the server's playbackPosition.
watch(
  () => syncPlay.currentSession,
  (session) => {
    if (!session) return;
    if (session.state === 'playing') {
      // fedev m9: a remote-initiated play is exactly the gesture-less context
      // where NotAllowedError is routine — mirror the catch every other play()
      // site (:721/:728/:1633) already carries.
      void videoRef.value?.play()?.catch(() => {});
      player.play();
    } else if (session.state === 'paused') {
      videoRef.value?.pause();
      player.pause();
    }
    // Feed local position into the store so drift can be computed.
    syncPlay.updateLocalPosition(player.position);
    // Seek to server position when drift is too large (buffering hiccup recovery).
    if (Math.abs(syncPlay.driftAmount) > SYNC_DRIFT_THRESHOLD_SECONDS) {
      seekTo(session.playbackPosition);
    }
  },
);

// S298 — the load-a-new-title path. The hub relay's `pending_command`
// ("Alexa, play X") carries ONLY a media id + title; nothing in the app can
// play that until the player LOADS it. This watcher is that path: with
// `resolvePendingMedia` wired, the id resolves to a MediaItem, setCurrent
// loads it, play() starts it, and the store slot is consumed. Without a
// resolver the command is surfaced via the `pending-media` event (guarded so
// it emits once per command) and the store slot stays for the host.
let lastPendingCommandKey: string | null = null;
watch(
  () => syncPlay.pendingPlayMedia,
  async (command) => {
    if (!command) return;
    let item: MediaItem | null = null;
    if (props.resolvePendingMedia) {
      try {
        item = await props.resolvePendingMedia({ mediaId: command.mediaId, title: command.title });
      } catch {
        item = null; // resolution failure falls back to the event, like null
      }
      // A newer command may have replaced this one while the resolver ran —
      // applying a STALE resolution would load the wrong title.
      if (syncPlay.pendingPlayMedia !== command) return;
    }
    if (item) {
      player.setCurrent(item, {
        resetPosition: true,
        streamUrl: props.streamUrlFor?.(item) ?? '',
      });
      // fedev m9: same gesture-less-remote-play law as the session watcher.
      void videoRef.value?.play()?.catch(() => {});
      player.play();
      syncPlay.consumePendingPlayMedia();
      lastPendingCommandKey = null;
      return;
    }
    const key = `${command.mediaId}@${command.issuedAt}`;
    if (lastPendingCommandKey !== key) {
      lastPendingCommandKey = key;
      emit('pending-media', command.mediaId, command.title);
    }
  },
  // S-ui-player-05 (phlix-ui-player-007): `immediate` so a Player REMOUNT
  // consumes a command the dock era left in the slot. Membership survives
  // unmount; a default watch never fires for an already-set value, so the
  // queued play sat in the store forever with nothing listening.
  { immediate: true },
);
onBeforeUnmount(() => {
  // S506 — flush the final playback position on teardown (route-leave / quit) so the
  // seconds watched since the last throttled checkpoint reach the server before the
  // shared player store is cleared. Uses the LIVE position when still intact and the
  // last RETAINED checkpoint otherwise; no-op when logged out / no session.
  void resumeReporter?.reportFinal?.();
  // ui-player-069: this surface no longer owns the master — lower the bit so
  // the dock may resume attaching (the route-leave handoff raised miniPlayer
  // before any unmount ran, so the dock's watcher re-keys on this flip).
  player.fullPlayerMounted = false;
  clearIdle();
  stopUpNextCountdown();
  tc.cleanup();
  // ui-player-067 (S-player-034): tc.cleanup() deliberately KEEPS the persisted
  // master — it is the dock's lifeline when a session continues there. When NO
  // dock is taking over (route-leave with miniPlayer=false, the error path, an
  // account switch — any flow that destroys the player without closePlayer()),
  // a dead signed master must not survive on the store: MiniPlayer's visible
  // predicate and a PlayerPage remount would aim at it until a fresh probe
  // lands. Keep it only when the dock is the handoff target.
  if (!player.miniPlayer) player.hlsMasterUrl = '';
  if (typeof document !== 'undefined') {
    document.removeEventListener('fullscreenchange', onFullscreenChange);
    document.removeEventListener('keydown', onRemoteRevealKeydown);
  }
  mediaSessionTeardown?.();
  trackList?.removeEventListener?.('addtrack', refreshTracks);
  trackList?.removeEventListener?.('removetrack', refreshTracks);
  if (fadeTimer !== null) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
  if (trickplayPrefetchTimer !== null) {
    clearTimeout(trickplayPrefetchTimer);
    trickplayPrefetchTimer = null;
  }
  cancelPlaybackFallbackWatch(); // W110 S513: never let a stall timer fire after teardown
  // ui-player-075: the similar-search controller was aborted only at run start
  // and modal close — a slow search kept running against a destroyed surface
  // (inert writes in Vue 3, wasted request). Abort it on teardown too.
  similarController?.abort();
});
</script>

<template>
  <div
    ref="containerRef"
    class="player"
    data-player-surface=""
    :class="{ 'is-chrome-hidden': !showChrome, 'is-theater': theater }"
    @pointermove="onPointerActivity"
    @pointerdown="revealChrome"
    @focusin="revealChrome"
  >
    <!-- data-player-surface marks this surface for D-pad input arbitration [S-ui-player-09] -->
    <!-- ambient ("Ambilight") glow — behind the stage, spills beyond the frame.
         `tv-opt-in` (phlix-ui-player-045): the component floors the glow OFF
         under `data-tv` unless the host raises it, because a TV shell that
         hardcodes `enabled` would otherwise run the 4 Hz sampler on the
         weakest SoCs in the estate with no Battery API to stop it. On THIS
         path the raise signal is the pref itself: `prefs.atmosphere` already
         defaults OFF on a declared TV host (`defaultAtmosphere()`,
         phlix-ui-player-032), so a true value here means the user (or a
         desktop session with TV mode switched on) actually chose it. -->
    <AmbientCanvas
      :video="videoRef"
      :enabled="prefs.atmosphere"
      :tv-opt-in="prefs.atmosphere"
      :playing="player.playing"
      :reduced-motion="prefs.effectiveReducedMotion"
      :intensity="ambientIntensity"
    />

    <!-- the framed video box (clips its own chrome; the ambient halo is outside it) -->
    <div class="player__stage">
      <video
        ref="videoRef"
        class="player__video"
        :src="videoSrc"
        :poster="imgSrc(media.poster_url) ?? undefined"
        preload="metadata"
        playsinline
        @play="onPlay"
        @pause="onPause"
        @timeupdate="onTimeUpdate"
        @loadedmetadata="onLoadedMetadata"
        @canplay="onCanPlay"
        @waiting="onWaiting"
        @stalled="onWaiting"
        @playing="onPlaying"
        @progress="onProgress"
        @volumechange="onVolumeChange"
        @ratechange="onRateChange"
        @seeked="onSeeked"
        @durationchange="onDurationChange"
        @ended="onEnded"
        @error="onVideoError"
        @enterpictureinpicture="onEnterPip"
        @leavepictureinpicture="onLeavePip"
        @click="togglePlay"
      >
        <!-- Server-extracted WebVTT subtitle sidecars (U4). Native <track>s so the
             existing captions.ts enumeration + custom overlay pick them up. Keyed
             on the sidecar URL so a late-arriving list updates reactively.
             NOTE (S13): deliberately NO native `default` attribute. The server
             default is applied solely by `maybeApplyServerDefault` /
             `applyTrackModes` (JS owns every track's `mode`). A native `default`
             binding here would set the track to `showing` and fight the JS mode
             management, leaving the default subtitle blank until a manual off/on
             toggle. Do not re-add `:default`.
             NOTE (S242): `st.url` is bound RAW on purpose — every entry in
             `serverSubtitleTracks` is already resolved against the media API base
             by that computed (see its docblock). Wrapping it in a resolver here
             would double-prefix the transcode path's sidecars. -->
        <track
          v-for="st in serverSubtitleTracks"
          :key="st.url"
          kind="subtitles"
          :src="st.url"
          :srclang="st.language || undefined"
          :label="st.label || undefined"
        />
      </video>

      <div class="player__scrim player__scrim--top" aria-hidden="true" />
      <div class="player__scrim player__scrim--bottom" aria-hidden="true" />

      <!-- webux M1: mid-playback stall cue. Spinner carries role=status (its own
           root) and the visible word is aria-hidden to avoid a double read. -->
      <div v-if="buffering" class="player__buffering">
        <Spinner :size="38" :label="t('player.buffering')" />
        <span class="player__buffering-text" aria-hidden="true">{{ t('player.buffering') }}</span>
      </div>

      <!-- metadata -->
      <div class="player__meta">
        <button type="button" class="player__iconbtn player__back" :aria-label="t('player.back')" @click.stop="emit('back')">
          <Icon name="arrow-left" />
        </button>
        <div class="player__meta-text">
          <p class="player__eyebrow">{{ t('player.nowPlaying') }}</p>
          <h2 class="player__title">{{ media.name }}</h2>
          <div class="player__sub numeric">
            <template v-for="(seg, i) in metaSegments" :key="i">
              <span v-if="i > 0 && !seg.cert" class="player__dot" aria-hidden="true">·</span>
              <span :class="{ 'player__cert': seg.cert }">{{ seg.text }}</span>
            </template>
          </div>
        </div>
      </div>

      <!-- center transport (AD-14): replay-10 · play/pause · forward-10. The big
           play/pause keeps its existing chrome-fade behavior. The ±10s skip targets
           render ONLY while the chrome is up (`v-if="showChrome"`) and read the player
           store directly (no MutationObserver) — so when the OSD is hidden they are not
           in the DOM at all and can never strand a D-pad focus stop (AD-11: hidden ≠
           focusable). Each calls the SAME `seekBy` action the keyboard/remote J/L chord
           already drives. These are distinct from the bottom-row skip-back/forward icons,
           which are EPISODE navigation, not ±10s. -->
      <div v-if="!transcodeBlocking" class="player__center">
        <button
          v-if="showChrome"
          type="button"
          class="player__center-skip"
          :aria-label="t('player.seekBackward')"
          @click.stop="seekBy(-CENTER_SKIP_SECONDS)"
        >
          <Icon name="rewind" />
          <span class="player__center-skip-count">{{ CENTER_SKIP_SECONDS }}</span>
        </button>

        <button
          type="button"
          class="player__bigplay"
          :class="{ 'is-playing': player.playing }"
          :aria-label="player.playing ? t('player.pause') : t('player.play')"
          @click.stop="togglePlay"
        >
          <Icon :name="player.playing ? 'pause' : 'play'" />
        </button>

        <button
          v-if="showChrome"
          type="button"
          class="player__center-skip"
          :aria-label="t('player.seekForward')"
          @click.stop="seekBy(CENTER_SKIP_SECONDS)"
        >
          <Icon name="forward" />
          <span class="player__center-skip-count">{{ CENTER_SKIP_SECONDS }}</span>
        </button>
      </div>

      <!-- captions (custom overlay, lifts above the controls while chrome shows) -->
      <CaptionOverlay
        :video="videoRef"
        :language="player.subtitleLang"
        :style-config="prefs.captionStyle"
        :lifted="showChrome"
        :controls-root="controlsRef"
      />

      <!-- controls (hidden when the file can't be direct-played) -->
      <div ref="controlsRef" v-if="!transcodeBlocking" class="player__controls" @click.stop>
        <Scrubber
          :position="displayPosition"
          :duration="player.duration"
          :buffered="player.buffered"
          :chapters="chapters"
          :thumbnail-at="scrubThumbnailAt"
          @seek="onSeek"
          @scrub-start="onScrubStart"
          @scrub-end="onScrubEnd"
        />

        <!-- Marker timeline bar (chapter/ad markers) — visible only when markers exist and user hasn't hidden it -->
        <MarkerTimeline
          v-if="prefs.showMarkerTimeline && markers && markers.length > 0"
          :position="displayPosition"
          :duration="player.duration"
          :markers="markers"
          @seek="onSeek"
          @similar="onSimilarMarker"
        />

        <div class="player__btnrow">
          <button
            v-if="prevEpisode"
            type="button"
            class="player__iconbtn"
            :aria-label="t('player.previousEpisode')"
            @click="playPrevEpisode"
          >
            <Icon name="skip-back" />
          </button>

          <button
            type="button"
            class="player__iconbtn player__iconbtn--lg"
            :aria-label="player.playing ? t('player.pause') : t('player.play')"
            @click="togglePlay"
          >
            <Icon :name="player.playing ? 'pause' : 'play'" />
          </button>

          <button
            v-if="nextEpisode"
            type="button"
            class="player__iconbtn"
            :aria-label="t('player.nextEpisode')"
            @click="playNextEpisode"
          >
            <Icon name="skip-forward" />
          </button>

          <span class="player__time numeric">
            {{ formatTime(displayPosition) }}<span class="player__sep"> / </span>{{ formatTime(player.duration) }}
          </span>

          <span class="player__grow" />

          <!-- Favorite + 4-state Love (Feature 16). Favorite mirrors MediaCard's
               bookmark toggle (filled/amber + aria-pressed from the store). Love
               binds ONLY @cycle (NOT @update:level) so a single activate triggers
               exactly one store cycle + one PUT — the locked single-cycle rule. -->
          <button
            type="button"
            class="player__iconbtn player__favorite"
            :class="{ 'is-on': isFavorited }"
            :aria-label="isFavorited ? t('itemActions.removeFavorite') : t('itemActions.addFavorite')"
            :aria-pressed="isFavorited ? 'true' : 'false'"
            @click="onFavorite"
          >
            <Icon :name="isFavorited ? 'bookmark' : 'bookmark-plus'" />
          </button>

          <ThumbRating :level="loveLevel" @cycle="onLove" />

          <VolumeControl />
          <SpeedMenu v-model:open="speedMenuOpen" />
          <QualityMenu
            ref="qualityMenuRef"
            v-model:open="qualityMenuOpen"
            :levels="tc.levels.value"
            :variants="tc.variants.value"
            :current-level="tc.currentLevel.value"
            :auto-enabled="tc.autoEnabled.value"
            :active-height="tc.activeLevelHeight.value"
            @select="onSelectQuality"
          />
          <!-- Direct stream badge — shown in place of QualityMenu when playing a
               direct (non-transcoded) file so the user knows quality is fixed. -->
          <span v-if="!transcodeNeeded" class="player__direct-badge" :title="t('player.qualityDirectStream')">
            {{ t('player.directStream') }}
          </span>
          <CaptionsMenu
            v-model:open="captionsMenuOpen"
            :tracks="textTracks"
            :audio-tracks="effectiveAudioTracks"
            :active-audio="effectiveActiveAudio"
            @select-audio="onSelectAudio"
            @add-subtitles="showSubtitleSearch = true"
          />

          <ChapterList
            v-model:open="chaptersListOpen"
            :chapters="chapters ?? []"
            @seek="onSeek"
          />

          <SleepTimer
            ref="sleepTimerRef"
            v-model:open="sleepTimerOpen"
            :on-expire="fadeOutAndPause"
          />

          <CastMenu
            v-model:open="castMenuOpen"
            :api-base="apiBase ?? ''"
            :media-url="streamUrl"
            :media-item-id="media.id"
            :title="media.name"
            :duration-seconds="castDuration"
          />

          <button
            type="button"
            class="player__iconbtn player__syncplay"
            :class="{ 'is-on': syncPlay.isInRoom }"
            :aria-label="syncPlay.isInRoom ? t('syncplay.inRoom') : t('syncplay.syncPlay')"
            aria-haspopup="dialog"
            @click="showSyncPlayModal = true"
          >
            <Icon name="user" />
          </button>

          <button
            type="button"
            class="player__iconbtn"
            :aria-label="t('player.keyboardShortcuts')"
            aria-haspopup="dialog"
            @click="showHelp = true"
          >
            <Icon name="info" />
          </button>

          <button
            v-if="pipSupported"
            type="button"
            class="player__iconbtn"
            :class="{ 'is-on': inPip }"
            :aria-label="inPip ? t('player.exitPip') : t('player.pip')"
            :aria-pressed="inPip"
            @click="togglePip"
          >
            <Icon name="pip" />
          </button>

          <button
            type="button"
            class="player__iconbtn"
            :class="{ 'is-on': theater }"
            :aria-label="theater ? t('player.exitTheater') : t('player.theater')"
            :aria-pressed="theater"
            @click="toggleTheater"
          >
            <Icon name="theater" />
          </button>

          <button
            v-if="fullscreenSupported"
            type="button"
            class="player__iconbtn"
            :aria-label="fullscreen ? t('player.exitFullscreen') : t('player.fullscreen')"
            @click="toggleFullscreen"
          >
            <Icon :name="fullscreen ? 'fullscreen-exit' : 'fullscreen'" />
          </button>
        </div>
      </div>

      <!-- skip intro/outro (R3.10) — above the controls, stays visible while chrome hides -->
      <SkipButton
        v-if="!transcodeBlocking"
        :position="displayPosition"
        :intro-marker="introMarker"
        :outro-marker="outroMarker"
        @skip="onSeek"
      />

      <!-- upcoming skip markers (R3.10) — shows skip buttons before markers are reached -->
      <SkipControls
        v-if="!transcodeBlocking"
        :position="displayPosition"
        :markers="markers"
        @skip="onSeek"
      />

      <!-- resume prompt on open (R3.8) -->
      <ResumePrompt
        v-if="showResume && !transcodeBlocking"
        :seconds="resumeSeconds"
        @resume="resumePlayback"
        @restart="startOver"
      />

      <!-- end-of-video up-next card (R3.8) -->
      <UpNext
        v-if="upNextActive && nextItem && !transcodeBlocking"
        :media="nextItem"
        :remaining="upNextRemaining"
        :total="UPNEXT_COUNTDOWN_SECONDS"
        :counting="prefs.autoplay"
        @play-now="playNext"
        @cancel="cancelUpNext"
      />

      <!-- P3B-S8: similar media by marker search -->
      <Modal
        v-model="similarModalOpen"
        :title="similarModalTitle"
        size="lg"
        @close="closeSimilarModal"
      >
        <div class="similar-modal">
          <!-- loading -->
          <div v-if="similarLoading" class="similar-modal__loading" role="status" aria-busy="true">
            <Spinner :label="t('player.similarSearching')" />
          </div>

          <!-- error -->
          <div v-else-if="similarError" class="similar-modal__state" role="alert">
            <Icon name="error" class="similar-modal__state-icon" />
            <p class="similar-modal__state-title">{{ similarError }}</p>
            <!-- ui-player-079: retry in place — re-runs the same marker search
                 instead of trapping the user at close-and-re-click-the-pip. -->
            <button
              type="button"
              class="similar-modal__retry"
              @click="retrySimilarSearch"
            >
              {{ t('common.retry') }}
            </button>
          </div>

          <!-- empty -->
          <div
            v-else-if="!similarLoading && similarResults.length === 0"
            class="similar-modal__state"
            role="status"
          >
            <Icon name="search" class="similar-modal__state-icon" />
            <p class="similar-modal__state-title">{{ t('player.similarEmpty') }}</p>
            <p class="similar-modal__state-hint">{{ t('player.similarEmptyHint') }}</p>
          </div>

          <!-- results -->
          <ul v-else class="similar-modal__results">
            <li
              v-for="item in similarResults"
              :key="item.id"
              class="similar-modal__result"
            >
              <button
                type="button"
                class="similar-modal__result-btn"
                @click="onOpenSimilarMedia(item)"
              >
                <span class="similar-modal__poster">
                  <img
                    v-if="item.poster_url"
                    :src="imgSrc(item.poster_url)"
                    :alt="item.name"
                    loading="lazy"
                    decoding="async"
                  />
                  <span v-else class="similar-modal__poster-fallback" aria-hidden="true">
                    <Icon name="film" />
                  </span>
                </span>
                <span class="similar-modal__result-body">
                  <span class="similar-modal__result-title">{{ item.name }}</span>
                  <span v-if="item.year" class="similar-modal__result-meta numeric">
                    {{ item.year }}
                    <span v-if="item.runtime"> · {{ item.runtime }}m</span>
                  </span>
                </span>
              </button>
            </li>
          </ul>
        </div>
      </Modal>

      <!-- transcode preparing: spinner+progress while the server warms up the HLS job -->
      <TranscodePreparing v-if="showPreparing" :title="media.name" :progress="tc.progress.value" @back="emit('back')" />

      <!-- direct-play guard: opaque notice shown only when the transcode itself failed.
           ui-player-021: a policy hard block swaps in the catalog's own sentence and
           drops Retry, which cannot change that answer. -->
      <TranscodeNotice
        v-if="showTranscodeNotice"
        :title="media.name"
        :blocking-message="transcodeBlockingMessage"
        @back="emit('back')"
        @retry="retryTranscode"
      />

      <!-- SyncPlay controls: synced transport buttons when in a SyncPlay room -->
      <SyncPlayControls
        v-if="syncPlay.isInRoom"
        :position="displayPosition"
        :duration="player.duration"
        :is-playing="player.playing"
        @seek="onSeek"
        @play="void videoRef?.play()?.catch(() => {})"
        @pause="void videoRef?.pause()"
      />

      <!-- SyncPlay overlay: shown below player when in a SyncPlay room -->
      <SyncPlayOverlay v-if="syncPlay.isInRoom" />

      <!-- SyncPlay create/join modal -->
      <SyncPlayModal v-model="showSyncPlayModal" @joined="onSyncPlayJoined" />

      <ShortcutsHelp :open="showHelp" :shortcuts="helpRows" @close="showHelp = false" />

      <!-- On-demand subtitle search / download (Wave 3 F3) -->
      <SubtitleSearch
        v-model:open="showSubtitleSearch"
        :media-id="media.id"
        :api-base="apiBase ?? ''"
        :preferred-langs="preferredSubtitleLangs"
        @added="onSubtitleAdded"
      />
    </div>
  </div>
</template>

<style scoped>
.player {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: 90vh;
  margin: 0 auto;
  isolation: isolate;
  transition: max-height var(--dur-base) var(--ease-out);
}
.player.is-chrome-hidden {
  cursor: none;
}

/* The framed video box. Clips its own chrome (overflow hidden); the ambient
   halo (z 0) sits BEHIND it and is allowed to spill beyond the frame, so the
   root is NOT overflow-hidden. */
.player__stage {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  background: #000;
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-4);
  border: 1px solid var(--border-subtle);
  transition: border-radius var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out);
}

/* Theater mode — widen + go edge-to-edge in-component; the host page dims and
   widens around it (R3.9). The ambient glow also brightens (ambientIntensity).
   S34: release the default 16:9 lock + 90vh cap so the player fills the whole
   viewport height (the host route is `fullBleed`, so no shell chrome eats into
   it). `object-fit: contain` on `.player__video` keeps the frame letterboxed —
   never cropped or stretched. `dvh` tracks the mobile dynamic viewport (URL bar
   in/out); the `@supports` block below is the fallback for engines without `dvh`.

   S232: the fallback used to be written as a duplicate-property pair
   (`height: 100vh; height: 100dvh;`). That is correct CSS and correctly ordered,
   but the production minifier (lightningcss, via Vite) COLLAPSES duplicate
   declarations, so `100vh` was deleted from `dist/style.css` and never shipped —
   leaving a dvh-less engine with `aspect-ratio: auto` and NO height at all.
   `@supports not (height: 100dvh)` survives minification, so DO NOT "tidy" it
   back into a duplicate pair. Pinned by `Player.test.ts` against BOTH the SFC
   source and the built `dist/style.css`. */
.player.is-theater {
  aspect-ratio: auto;
  height: 100dvh;
  max-height: 100dvh;
}
@supports not (height: 100dvh) {
  .player.is-theater {
    height: 100vh;
    max-height: 100vh;
  }
}
.player.is-theater .player__stage {
  border-radius: 0;
  border-color: transparent;
}

.player__video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
}

/* scrims */
.player__scrim {
  position: absolute;
  inset-inline: 0;
  z-index: 2;
  pointer-events: none;
  opacity: 1;
  transition: opacity var(--dur-base) var(--ease-out);
}
.player__scrim--top {
  top: 0;
  height: 35%;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.75), transparent);
}
.player__scrim--bottom {
  bottom: 0;
  height: 55%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.88), transparent);
}

/* metadata */
.player__meta {
  position: absolute;
  z-index: 4;
  top: var(--space-5);
  inset-inline: var(--space-6);
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  transition: opacity var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out);
}
.player__eyebrow {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--amber-300, var(--accent));
}
.player__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-2xl);
  letter-spacing: var(--tracking-tight);
  line-height: var(--leading-tight, 1.1);
  color: #fff;
  margin-top: 2px;
}
.player__sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.72);
}
.player__cert {
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 3px;
  padding: 0 4px;
  margin-right: var(--space-1);
}
.player__dot {
  margin-inline: var(--space-1);
}

/* center play */
.player__center {
  position: absolute;
  z-index: 4;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-5);
  pointer-events: none;
}
/* TV overscan (phlix-ui-player-010 / S-player-011): the center badges sit in
   this full-frame flex box, so shrinking the box shrinks the region they may
   occupy. The padding is symmetric per axis, which keeps the centered badges
   on the true frame center while pinning them inside the overscan-safe rect
   on any frame large enough to hold them. Belt form as above — off the
   marker this computes to the same zero padding the box has today. */
[data-tv] .player__center {
  padding: var(--tv-safe-area-top, env(safe-area-inset-top, 0px)) var(--tv-safe-area-right, env(safe-area-inset-right, 0px)) var(--tv-safe-area-bottom, env(safe-area-inset-bottom, 0px)) var(--tv-safe-area-left, env(safe-area-inset-left, 0px));
}
.player__bigplay {
  pointer-events: auto;
  width: 84px;
  height: 84px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-full);
  background: var(--surface-glass-strong, rgba(20, 20, 20, 0.6));
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px);
  box-shadow: var(--shadow-3);
  color: #fff;
  transition: transform var(--dur-base) var(--ease-spring), opacity var(--dur-base) var(--ease-out);
}
.player__bigplay :deep(svg) {
  width: 36px;
  height: 36px;
}
.player__bigplay:hover {
  transform: scale(1.06);
}
.player__bigplay:focus-visible {
  outline: none;
  box-shadow: var(--shadow-3), 0 0 0 3px var(--accent-ring);
}
/* while playing the center button fades unless the chrome is up */
.player__bigplay.is-playing {
  opacity: 0.85;
}
/* center ±10s skip targets (AD-14) — a smaller sibling of the glass play button,
   shown only while the chrome is up (see the `v-if="showChrome"` in the template) */
.player__center-skip {
  pointer-events: auto;
  position: relative;
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-full);
  background: var(--surface-glass-strong, rgba(20, 20, 20, 0.6));
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px);
  box-shadow: var(--shadow-3);
  color: #fff;
  transition: transform var(--dur-base) var(--ease-spring), opacity var(--dur-base) var(--ease-out);
}
.player__center-skip :deep(svg) {
  width: 26px;
  height: 26px;
}
.player__center-skip:hover {
  transform: scale(1.06);
}
.player__center-skip:focus-visible {
  outline: none;
  box-shadow: var(--shadow-3), 0 0 0 3px var(--accent-ring);
}
.player__center-skip-count {
  position: absolute;
  bottom: 7px;
  font-size: 10px;
  font-weight: var(--font-semibold);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

/* controls */
.player__controls {
  position: absolute;
  z-index: 5;
  /* exposed edges clear the device insets (phlix-ui-player-055), read through
     the token layer in the belt form `var(--safe-area-X, env(...))` every
     other consumer already writes (shell-056 / S-design-035). The token
     declares exactly `env(safe-area-inset-X, 0px)` on `:root`, so nothing
     computes differently — env() is 0px on normal hosts, and off the token
     sheet the belt's own fallback reproduces that same value — but the inset
     is now a themed metric a skin or firmware can retune instead of a raw
     device readout this rule had to be edited to change. */
  inset-inline: calc(var(--space-6) + var(--safe-area-left, env(safe-area-inset-left, 0px))) calc(var(--space-6) + var(--safe-area-right, env(safe-area-inset-right, 0px)));
  bottom: calc(var(--space-5) + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)));
  transition: opacity var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out);
}
/* TV overscan (phlix-ui-player-010 / S-player-011): under the data-tv marker
   the bottom row's edge insets ride the --tv-safe-area token, which computes
   max(device inset, 3% floor) — a TV browser reports env() insets as 0px,
   yet the panel still crops its frame, so the env-only inset above leaves
   the row under the crop. The arm keeps the base rule's gutter and swaps the
   bare env() for the belt form `var(--tv-safe-area-X, env(...))`: off the
   marker (or without the token sheet loaded) the var is undefined and the
   fallback reproduces the base rule byte-for-byte. */
[data-tv] .player__controls {
  inset-inline: calc(var(--space-6) + var(--tv-safe-area-left, env(safe-area-inset-left, 0px))) calc(var(--space-6) + var(--tv-safe-area-right, env(safe-area-inset-right, 0px)));
  bottom: calc(var(--space-5) + var(--tv-safe-area-bottom, env(safe-area-inset-bottom, 0px)));
}

.player__btnrow {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-top: var(--space-2);
}
.player__iconbtn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  color: rgba(255, 255, 255, 0.92);
  transition: background var(--dur-fast) var(--ease-out);
}
.player__iconbtn:hover {
  background: rgba(255, 255, 255, 0.12);
}
.player__iconbtn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
/* active toggle (theater on) — amber tint */
.player__iconbtn.is-on {
  color: var(--accent);
}
/* favorited bookmark reads filled + amber (like MediaCard's is-active state),
   scoped to the favorite button so it does NOT fill the theater/pip glyphs. */
.player__favorite.is-on :deep(svg) {
  fill: currentColor;
}
.player__iconbtn :deep(svg) {
  width: 21px;
  height: 21px;
}
.player__iconbtn--lg :deep(svg) {
  width: 25px;
  height: 25px;
}
.player__syncplay.is-on :deep(svg) {
  color: var(--color-accent);
}
.player__back {
  margin-top: 2px;
}
/* Direct stream badge — replaces QualityMenu on direct-play sources */
.player__direct-badge {
  display: inline-flex;
  align-items: center;
  height: var(--control-h);
  padding-inline: var(--control-pad-x);
  border-radius: var(--radius-md);
  background: rgba(20, 20, 20, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px);
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: rgba(255, 255, 255, 0.72);
  white-space: nowrap;
  cursor: default;
}
.player__time {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.85);
  margin-inline: var(--space-2);
  font-variant-numeric: tabular-nums;
}
.player__sep {
  color: rgba(255, 255, 255, 0.5);
}
.player__grow {
  flex: 1;
}

/* chrome hide */
.player.is-chrome-hidden .player__scrim,
.player.is-chrome-hidden .player__meta,
.player.is-chrome-hidden .player__controls {
  opacity: 0;
  pointer-events: none;
}
.player.is-chrome-hidden .player__meta {
  transform: translateY(-8px);
}
.player.is-chrome-hidden .player__controls {
  transform: translateY(8px);
}
.player.is-chrome-hidden .player__bigplay {
  opacity: 0;
  pointer-events: none;
}
/* Hidden chrome is faded with opacity:0 AND pointer-events:none (the mouse cannot
   reach it), and keyboard focus is contained away from it too (S512: blur-on-hide +
   `tabindex=-1`), so reveal rides the pointer-move/pointer-down path and the
   pointerless D-pad path (phlix-ui-player-009) — never a stray Tab into the dark.
   An invisible backdrop-filter is STILL computed over the playing video every
   frame — Firefox measured a few presented fps lost to it with the controls
   hidden. Drop the frost while hidden; the delay lets the fade-out finish first. */
.player.is-chrome-hidden .player__bigplay,
.player.is-chrome-hidden .player__center-skip,
.player.is-chrome-hidden .player__controls :deep(*),
.player.is-chrome-hidden .player__direct-badge {
  backdrop-filter: none;
}
.player.is-chrome-hidden .player__bigplay {
  transition:
    transform var(--dur-base) var(--ease-spring),
    opacity var(--dur-base) var(--ease-out),
    backdrop-filter 0s linear var(--dur-base);
}

@media (prefers-reduced-motion: reduce) {
  .player,
  .player__stage,
  .player__scrim,
  .player__meta,
  .player__controls,
  .player__bigplay,
  .player__center-skip {
    transition: none;
  }
}

/* P3B-S8: similar-by-marker modal */
.similar-modal {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  color: var(--text);
}

.similar-modal__loading {
  display: flex;
  justify-content: center;
  padding: var(--space-8) 0;
}

.similar-modal__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-8) var(--space-4);
  text-align: center;
  color: var(--text-subtle);
}

.similar-modal__state-icon {
  width: 32px;
  height: 32px;
  opacity: 0.6;
}

.similar-modal__state-title {
  font-weight: var(--font-semibold);
  color: var(--text-muted);
}

.similar-modal__state-hint {
  font-size: var(--text-sm);
}

/* ui-player-079: in-place Retry on the error row. Same card chrome as a
   result row so the dialog keeps one button language. */
.similar-modal__retry {
  margin-top: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  color: var(--text);
  font: inherit;
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.similar-modal__retry:hover {
  border-color: var(--border-strong);
}

.similar-modal__retry:focus-visible {
  outline: none;
  border-color: var(--border-strong);
  box-shadow: 0 0 0 2px var(--accent-ring);
}

.similar-modal__results {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: 60vh;
  overflow-y: auto;
}

.similar-modal__result {
  display: flex;
}

/* Real <button> row (player-024): keyboard-focusable, activates navigation.
   The card chrome lives on the button; inner boxes are phrasing-content spans
   (a <button> may not contain flow content) raised to blocks via CSS. */
.similar-modal__result-btn {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  width: 100%;
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  color: inherit;
  text-align: left;
  font: inherit;
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.similar-modal__result-btn:hover {
  border-color: var(--border-strong);
}

.similar-modal__result-btn:focus-visible {
  outline: none;
  border-color: var(--border-strong);
  box-shadow: 0 0 0 2px var(--accent-ring);
}

.similar-modal__poster {
  display: block;
  flex-shrink: 0;
  width: 48px;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--surface-3);
}

.similar-modal__poster img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.similar-modal__poster-fallback {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: var(--text-subtle);
}

.similar-modal__result-body {
  flex: 1;
  min-width: 0;
}

.similar-modal__result-title {
  display: block;
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.similar-modal__result-meta {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-muted);
  margin-top: var(--space-1);
}
/* webux M1: centered stall pill */
.player__buffering {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: 999px;
  background: rgb(0 0 0 / 65%);
  color: #fff;
  pointer-events: none;
  z-index: 6;
}
.player__buffering-text {
  font-size: var(--text-sm);
  letter-spacing: 0.01em;
}
</style>
