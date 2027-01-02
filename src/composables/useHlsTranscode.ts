/**
 * useHlsTranscode — orchestrates the on-demand HLS transcode → playback flow.
 *
 * Given a <video> element and a media id, it asks the server to transcode the
 * file (POST /api/v1/media/:id/transcode), polls readiness
 * (GET /api/v1/transcode/:jobId/status) until the variant playlist has segments,
 * then attaches the HLS master playlist to the element via hls.js
 * ({@link attachHls}). It exposes a small reactive state machine the player uses
 * to show a "preparing" overlay, then the normal chrome once `ready` (or the
 * "can't play" notice on `error`).
 *
 * Everything external (the HTTP client, the hls attach, the inter-poll sleep) is
 * injectable so the flow can be unit-tested without a network or a real browser.
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { ref, type Ref } from 'vue';
import { ApiClient, defaultTokenStore } from '../api/client';
import { ApiError } from '../api/errors';
import { usePlayerStore } from '../stores/usePlayerStore';
import { attachHls as defaultAttach, type AttachHlsOptions, type HlsAudioTrack, type HlsHandle, type HlsLevel } from '../components/player/hls-playback';
import {
  isFailedStatus,
  isPlayable,
  parseTranscodeStart,
  parseTranscodeStatus,
  resolveStreamUrl,
  transcodeStartPath,
  transcodeStatusPath,
  type SubtitleTrack,
  type Variant,
} from '../components/player/transcode';

/** State machine for the transcode-to-play flow. */
export type TranscodeState = 'idle' | 'preparing' | 'ready' | 'error';

/**
 * Suffix of the per-rung MINI-MASTER index the client loads for a pinned
 * quality — full name `media_v{id}_master.m3u8`. Contract authority:
 * phlix-server `src/Media/Transcoding/TranscodeManager.php`,
 * `writeVodPlaylists()`, which ships beside each bare `media_v{id}.m3u8` rung
 * a master-shaped index carrying the `#EXT-X-MEDIA:TYPE=AUDIO` group plus a
 * single `EXT-X-STREAM-INF` with `AUDIO="aud"` pointing at that rung. Since
 * the f4f01949 URL contract the server also SIGNS that index and hands it on
 * the wire as each variant's `playlist_url` — the name built from this suffix
 * is only the fallback derivation ({@link derivedRungIndexUrl}) for a rung
 * the ladder never advertised.
 *
 * Why not the bare rung playlist: hls.js parses `EXT-X-MEDIA` only from
 * master-shaped playlists. Multi-audio titles have video-only (`-an`) rungs,
 * so loading the bare playlist yields ZERO audio tracks — silent playback
 * and a dormant audio menu (the 2026-11-06 incident). The id→name form here
 * is the wire contract: underscore before the suffix, never a hyphen (the
 * server's playlist-name regex `media_(v\w+|a\d+|0)\.m3u8` only admits \w).
 */
const RUNG_MINI_MASTER_SUFFIX = '_master.m3u8';

/** ui-player-057: ceiling for one rung-index probe. A hung HEAD must never
 *  stall a pinned-quality switch: at this deadline the in-flight request is
 *  aborted, the verdict becomes `'unknown'` (NEVER `'absent'` — a dead probe
 *  may not silently degrade a working stream to the bare rung), the rung
 *  loads anyway, and a `console.debug` records the missing verdict. */
export const RUNG_PROBE_TIMEOUT_MS = 5000;

/**
 * S-player-013 (finding ui-player-014): ceiling for the S513 constraint leg a
 * caller hands to {@link HlsTranscodeController.start} before the transcode
 * POST is issued.
 *
 * The leg is best-effort by design — the browser has already failed on the
 * direct source, and a hung or slow `playback-info` retry must never hold the
 * actual recovery (the transcode) hostage. So past this deadline the POST goes
 * out UNWAITED and the run proceeds exactly as it did before the barrier.
 *
 * Deliberately the SAME scale as {@link RUNG_PROBE_TIMEOUT_MS}: five seconds of
 * extra "preparing your stream" on a stream that is already unplayable is cheap
 * against the alternative of a ladder built without the just-proven
 * constraints.
 */
export const CONSTRAINT_LEG_BARRIER_MS = 5000;

/** Minimal HTTP surface this composable needs (ApiClient-compatible). */
export interface TranscodeHttpClient {
  post<T = unknown>(endpoint: string, data?: unknown, signal?: AbortSignal): Promise<T>;
  get<T = unknown>(endpoint: string, params?: Record<string, string>, signal?: AbortSignal): Promise<T>;
  /**
   * S-player-007 (finding ui-player-006): OPTIONAL credential-refresh seam,
   * called when the attached stream dies on a 401/403 network fatal — an
   * expired bearer, which on the MSE path hls.js reports as a network error and
   * NOTHING else in this flow ever re-authenticated. The real {@link ApiClient}
   * implements it (its refresh is module-single-flighted per token store, so
   * building a throwaway client to reach it can never race a sibling into a
   * consumed refresh token). A test double that omits the member degrades an
   * auth fatal to the pre-existing escalate, so the seam is additive, never a
   * new dependency.
   */
  refreshToken?(): Promise<boolean>;
}

/** Options for {@link useHlsTranscode}. */
export interface UseHlsTranscodeOptions {
  /** Resolver for the API base (PlayerPage injects the app's base). */
  apiBase: () => string;
  /** Injectable HTTP client (defaults to a token-aware ApiClient). */
  client?: TranscodeHttpClient;
  /** Injectable hls attach (defaults to the real {@link attachHls}). */
  attach?: (video: HTMLVideoElement, url: string, opts?: AttachHlsOptions) => Promise<HlsHandle>;
  /** Bearer-token getter for segment requests. */
  getToken?: () => string | null;
  /** Poll interval between status checks (ms). */
  pollIntervalMs?: number;
  /** Give up after this long (ms). */
  maxWaitMs?: number;
  /** phlix-ui-player-013: how many CONSECUTIVE status-poll request failures
   *  end the job. One HTTP blip is never fatal — the loop re-polls with
   *  backoff and only goes terminal at this streak length (a good answer
   *  clears the streak). A server-VERDICT failure status is immediately
   *  terminal regardless; this covers the transport layer. Default 3. */
  maxConsecutivePollFailures?: number;
  /** phlix-ui-player-013: base backoff (ms) before re-polling after a failed
   *  status request; doubles with each consecutive failure (base, 2×base,
   *  …) and restarts from base once the streak clears. Default 500. */
  pollRetryBackoffMs?: number;
  /** Injectable delay (defaults to setTimeout) — overridden in tests. */
  sleep?: (ms: number) => Promise<void>;
  /** Optional per-app hls.js config overrides threaded down to {@link attachHls}
   *  (e.g. a constrained TV tuning buffer lengths down to cap RAM). Merged OVER
   *  phlix-ui's defaults; never overrides the auth `xhrSetup` (see hls-playback). */
  hlsConfig?: Partial<import('hls.js').HlsConfig>;
  /** Injectable availability probe for a rung's mini-master index, used by
   *  {@link HlsTranscodeController.loadVariantPlaylist} (L1 forward-compat: a
   *  server predating the index, or a rung dir whose self-heal regeneration
   *  raced). `'absent'` (an explicit HTTP 404) is the ONLY outcome that falls
   *  back to the legacy bare rung playlist; `'available'` and `'unknown'`
   *  (5xx / network throw) load the mini-master unchanged so a transient
   *  failure can never silently degrade a working stream. Defaults to a HEAD
   *  request carrying the same bearer header hls.js uses. The probe receives
   *  its attempt's `AbortSignal` (ui-player-036): cleanup/reset and a
   *  superseding pick abort the in-flight HEAD, and the {@link
   *  RUNG_PROBE_TIMEOUT_MS} deadline aborts a hung one (ui-player-057) — the
   *  caller races the verdict against that deadline, so a probe that ignores
   *  the signal can still never stall the switch. Overridden in tests. */
  probeRungPlaylist?: (url: string, signal: AbortSignal) => Promise<RungPlaylistProbe>;
}

/** Outcome of a rung-playlist availability probe — see
 *  {@link UseHlsTranscodeOptions.probeRungPlaylist}. */
export type RungPlaylistProbe = 'available' | 'absent' | 'unknown';

/**
 * S-player-013 (finding ui-player-014): the caller's in-flight S513 CONSTRAINT
 * LEG handed to {@link HlsTranscodeController.start} so the transcode POST can
 * be ordered behind it.
 *
 * The player fires a constrained `playback-info` retry (forceTranscode, plus
 * excludeHevc on a HEVC-origin source) at exactly the moment it decides the
 * direct source is unplayable, and then immediately starts the transcode. Both
 * requests leave the same client with no ordering between them, so the POST
 * could reach the server FIRST — and the ladder would then be built without the
 * constraints the browser had just proven it needs. This type is the seam that
 * restores the order: the caller hands the leg's promise in, and `start()`
 * waits for it (bounded) before it issues the POST.
 *
 * Purely additive: a `start()` call that passes no barrier behaves byte-for-byte
 * as it did before (the first-load path has no constraint leg at all).
 */
export interface TranscodeStartBarrier {
  /** The constraint leg in flight. Its SETTLEMENT is the fact that matters —
   *  a rejected leg still means the constrained request reached the server and
   *  was answered (or failed) there — so the promise's value and its error are
   *  both swallowed by {@link HlsTranscodeController.start}. */
  leg: Promise<unknown>;
  /** Override the {@link CONSTRAINT_LEG_BARRIER_MS} ceiling (ms). Injectable so
   *  the timeout arm is unit-testable without a five-second wait. */
  timeoutMs?: number;
}

/**
 * A subtitle sidecar track exposed to the player, with its `url` already
 * resolved against the API base (an absolute URL ready for a `<track src>`).
 */
export type ResolvedSubtitleTrack = SubtitleTrack;

/**
 * ui-player-021 (S-player-025): the detail behind a TERMINAL transcode failure.
 *
 * Before this the flow had nowhere to put that detail. `start()`'s outer catch
 * declared no error parameter and the attach `onError` callback accepted none
 * either, so the server's 403/429 hard-block envelope, the `transcode start
 * returned no job` verdict, the exhausted poll streak, the timeout deadline and
 * every hls.js fatal string were discarded on the way to `state = 'error'`. The
 * viewer then got ONE generic notice for a policy block and for a dead socket,
 * and Retry kept re-POSTing a request the server had refused by policy.
 *
 * Field law:
 *  - `message` is the DEVELOPER channel — the raw detail, echoed to
 *    `console.error` when the failure lands. It is never what a member reads:
 *    an `ApiError.message` carries the server's own text verbatim, which the
 *    error-code doctrine makes ineligible for a `role="alert"` surface
 *    (phlix-ui-player-015).
 *  - `code` is the HTTP status the server answered with (an `ApiError`'s
 *    status), or `null` when the failure was not an HTTP answer at all — a
 *    synthesized verdict, an hls.js fatal, a plain network throw.
 *  - `body` is the raw wire envelope of that answer, kept so the display layer
 *    can classify a registered hard block through `playbackBlockingMessage` in
 *    `src/pages/playerErrors.ts` — the ONE place that knows which codes block
 *    playback. Render the copy THAT returns, never this.
 *
 * A failure from an injected `client` that throws something other than
 * {@link ApiError} degrades to `{message, code: null, body: null}`, the same
 * additive-seam law the S-player-007 `refreshToken` member follows: a double or
 * an older client that does not carry the shape loses the classification, never
 * the flow.
 */
export interface TranscodeFailure {
  message: string;
  code: number | null;
  body: unknown;
}

/** The reactive handle returned by {@link useHlsTranscode}. */
export interface HlsTranscodeController {
  state: Ref<TranscodeState>;
  progress: Ref<number>;
  /** The last TERMINAL transcode failure, or `null` while nothing has failed.
   *  Cleared by {@link HlsTranscodeController.start} and
   *  {@link HlsTranscodeController.reset}. See {@link TranscodeFailure} for the
   *  fields and why the notice needs them: `state === 'error'` on its own
   *  cannot tell a viewer whose schedule ended from a socket that broke. */
  lastError: Ref<TranscodeFailure | null>;
  /** Server-provided WebVTT subtitle tracks (absolute URLs). May arrive late on
   *  a status poll once extraction completes; empty for sources with no embedded
   *  text subtitles. The Player renders a `<track>` per entry. */
  subtitleTracks: Ref<ResolvedSubtitleTrack[]>;
  /** The selectable quality rungs of the attached stream, highest-first (mirrors
   *  {@link HlsHandle.levels}). Empty until the manifest is parsed, and always
   *  empty on the native-HLS (Safari) path where the browser owns ABR. */
  levels: Ref<HlsLevel[]>;
  /** The pinned level index, or `-1` when ABR ("Auto") is choosing. Reflects the
   *  user's {@link setLevel} choice and any ABR/manual switch. */
  currentLevel: Ref<number>;
  /** True while ABR ("Auto") is picking the level; stays `true` on native HLS. */
  autoEnabled: Ref<boolean>;
  /** Height (px) of whichever level is currently playing — useful for an
   *  "Auto (→720p)" label — or `null` when unknown / no levels (e.g. native HLS
   *  or before the first level switch settles). */
  activeLevelHeight: Ref<number | null>;
  /** Server-provided quality ladder ({@link Variant}[]) from the transcode
   *  start/status response. Used as fallback when hls.js levels are insufficient
   *  (e.g. manifest only has one quality) to populate the quality selector.
   *  Null on a legacy pre-ABR job. */
  variants: Ref<Variant[] | null>;
  /** The available audio tracks from the attached stream (P3B-S3 multi-audio).
   *  Mirrors {@link HlsHandle.audioTracks} live: re-read on manifest parse
   *  (including every rung reload), on each LEVEL_LOADED tick, and on settled
   *  track switches — so a playlist reload that empties or refills the group
   *  (hls.js fires only AUDIO_TRACKS_UPDATED there) can never leave stale
   *  renditions in the menu. Empty when the manifest has no
   *  #EXT-X-MEDIA:TYPE=AUDIO groups or on the native-HLS (Safari) path where
   *  audio tracks come from video.audioTracks. */
  audioTracks: Ref<HlsAudioTrack[]>;
  /** The currently selected audio track index, or `-1` when no audio track
   *  is active (e.g. native HLS path or a manifest with no audio groups). */
  currentAudioTrack: Ref<number>;
  /** True when the attached stream carries audio at all — a selectable
   *  rendition group OR audio muxed into the video segments (the rung's
   *  manifest `CODECS` declares an audio elementary stream). The
   *  player renders its single synthesized 'Original' audio track entry from
   *  this when {@link audioTracks} is empty but audio plays; a source with
   *  no audio (or the native-HLS path, where presence is unknowable here)
   *  keeps the menu hidden. Re-evaluated on manifest parse, LEVEL_LOADED
   *  (the codec reconciliation for a newly loaded level lands there), settled
   *  switches, and rung reloads. */
  hasAudio: Ref<boolean>;
  /** Pin a quality rung by level index for an IMMEDIATE switch, or pass `'auto'`
    *  to hand the choice back to ABR. Safe no-op before a stream is attached or on
    *  the native-HLS path. Updates {@link currentLevel}/{@link autoEnabled}
    *  optimistically; a later switch event reconciles the exact active level. */
  setLevel(level: number | 'auto'): void;
  /** Like {@link setLevel} but schedules the switch for the NEXT fragment load
    *  (non-flushing). Use for automatic/pref-seeded quality pins where you do
    *  NOT want to interrupt the in-flight buffer. User-initiated quality changes
    *  should still use {@link setLevel} (buffer-flushing is correct there). */
  setNextLevel(level: number | 'auto'): void;
  /** Switch to a different audio track by index (P3B-S3). Safe no-op before a
   *  stream is attached, when there are no audio tracks, or on the native-HLS
   *  path. Updates {@link currentAudioTrack} optimistically; a later
   *  AUDIO_TRACK_SWITCHED event reconciles the exact active track. */
  setAudioTrack(track: number): void;
  /** The transcode job ID, set once the start response arrives. Used to
   *  construct variant playlist URLs for non-ABR quality selection (e.g. "Original"). */
  jobId: Ref<string | null>;
  /** The master playlist URL, set once the start response arrives. Used to
   *  construct variant playlist URLs for non-ABR quality selection. */
  masterUrl: Ref<string | null>;
  /** Load a specific variant playlist directly (e.g. the rung's
   *  `media_voriginal_master.m3u8`) instead of using ABR level switching. This
   *  is used for the "Original" quality option when the original variant is
   *  not in the ABR ladder. The URL comes from the server's advertised
   *  `playlist_url` when the ladder carries one (URL-contract law — consume it
   *  VERBATIM); only a rung the ladder never advertises falls back to a
   *  PATH-scoped derivation from the master URL.
   *  The chosen index is probed first; only an explicit 404 falls
   *  back to the legacy bare rung playlist (L1 forward-compat — see
   *  {@link UseHlsTranscodeOptions.probeRungPlaylist}). The probe is bounded:
   *  cleanup/reset or a superseding pick aborts the in-flight HEAD, and a
   *  hung probe times out at ~5 s — the rung then loads anyway with an
   *  'unknown' verdict and a console.debug (ui-player-036 / ui-player-057).
   *  Calling this will clear the buffer and restart playback. */
  loadVariantPlaylist(variantId: string): void;
  /** Start (or restart) the transcode-to-play flow. `profile` is OPTIONAL: when
   *  omitted the start request sends NO `?profile=` query, letting the server map
   *  the quality profile from the request's `X-Phlix-Device-Type` header (a TV
   *  identifies itself → gets >1080p). Pass an explicit profile to pin it.
   *  `startPosition` is the playback position in seconds to resume from on the
   *  transcode path (preserves position when falling back from direct play).
   *  `barrier` is OPTIONAL and carries the caller's in-flight S513 constraint
   *  leg (S-player-013 / ui-player-014): when given, the transcode POST is
   *  issued only AFTER that leg settles or the bounded
   *  {@link CONSTRAINT_LEG_BARRIER_MS} deadline passes — so the server has
   *  already seen the just-proven constraints by the time the job is asked for.
   *  Omitted (every first-load path) the request is byte-identical to before. */
  start(
    video: HTMLVideoElement,
    mediaId: string,
    profile?: string,
    startPosition?: number,
    barrier?: TranscodeStartBarrier,
  ): Promise<void>;
  cleanup(): void;
  reset(): void;
}

export function useHlsTranscode(opts: UseHlsTranscodeOptions): HlsTranscodeController {
  const state = ref<TranscodeState>('idle');
  const progress = ref(0);
  const subtitleTracks = ref<ResolvedSubtitleTrack[]>([]);
  const levels = ref<HlsLevel[]>([]);
  const currentLevel = ref<number>(-1);
  const autoEnabled = ref<boolean>(true);
  const activeLevelHeight = ref<number | null>(null);
  const variants = ref<Variant[] | null>(null);
  const audioTracks = ref<HlsAudioTrack[]>([]);
  const currentAudioTrack = ref<number>(-1);
  /** Audio-carrying signal for the synthesized 'Original' menu entry — see
   *  {@link HlsTranscodeController.hasAudio}. Synced from the handle
   *  (`hasAudio()`), false while nothing is attached. */
  const hasAudio = ref<boolean>(false);
  /** The transcode job ID, set once the start response arrives. */
  const jobId = ref<string | null>(null);
  /** The master playlist URL, set once the start response arrives. */
  const masterUrl = ref<string | null>(null);
  /** ui-player-021: the detail of the last terminal failure — see
   *  {@link TranscodeFailure}. Owned by {@link recordFailure}, the single place
   *  a failure is published, so the console echo can never drift away from the
   *  ref the notice classifies against. */
  const lastError = ref<TranscodeFailure | null>(null);

  /** Publish a terminal transcode failure: on {@link lastError} for the notice
   *  to classify, and to `console.error` for the developer. That second half is
   *  what ui-player-021 found missing — a bare `catch {}` dropped the detail on
   *  the floor, so a failed transcode was invisible outside the one line of
   *  generic copy the viewer was handed. */
  function recordFailure(failure: TranscodeFailure): void {
    lastError.value = failure;
    console.error(
      `[phlix-ui] transcode failed${failure.code === null ? '' : ` (HTTP ${failure.code})`}: ${failure.message}`,
    );
  }

  /** Pull the live level getters off the attached handle into reactive state.
   *  Called on manifest-parse (`onReady`) and on every settled level switch —
   *  the two moments hls.js's live `levels`/`autoLevelEnabled` getters change.
   *  `activeIndex`, when given (from the switch event), names the level that is
   *  actually playing; otherwise we fall back to the pinned level. */
  function syncLevelState(activeIndex?: number): void {
    if (!handle) return;
    levels.value = handle.levels;
    currentLevel.value = handle.getCurrentLevel();
    autoEnabled.value = handle.autoLevelEnabled;
    const active = activeIndex ?? handle.getCurrentLevel();
    const match = active >= 0 ? levels.value.find((l) => l.index === active) : undefined;
    activeLevelHeight.value = match ? match.height : null;
  }

  /** Return the level refs to their Auto/empty defaults (no handle attached). */
  function resetLevelState(): void {
    levels.value = [];
    currentLevel.value = -1;
    autoEnabled.value = true;
    activeLevelHeight.value = null;
    variants.value = null;
  }

  /** Pull audio track state from the attached handle. Called on manifest-parse
   *  (including a rung reload's re-parse), on every LEVEL_LOADED tick, and on
   *  every settled audio track switch. hls.js's playlist reloads can clear or
   *  refill the group with only an AUDIO_TRACKS_UPDATED event (never
   *  AUDIO_TRACK_SWITCHED), so the ticks we DO subscribe to must re-read the
   *  live list — otherwise the menu serves the previous playlist's stale
   *  renditions over a stream that no longer has them. `activeIndex`, when given
   *  (from the switch event), names the track that is actually playing. */
  function syncAudioTrackState(activeIndex?: number): void {
    if (!handle) return;
    audioTracks.value = handle.audioTracks;
    currentAudioTrack.value = activeIndex ?? handle.getCurrentAudioTrack();
  }

  /** Re-read the handle's audio-presence signal (rendition group OR muxed
   *  segment audio). Called wherever the tracks/levels are re-read: the answer
   *  only changes with a (re)parsed manifest or a level load. */
  function syncAudioPresence(): void {
    if (!handle) return;
    hasAudio.value = handle.hasAudio();
  }

  /** Return the audio track refs to their defaults (no handle attached). */
  function resetAudioTrackState(): void {
    audioTracks.value = [];
    currentAudioTrack.value = -1;
    hasAudio.value = false;
  }

  /** Replace the exposed variants list. Overwrites only when non-empty so a
   *  later poll never clobbers variants the start response already surfaced.
   *  Boundary resolution (same law as {@link setSubtitleTracks}): the wire's
   *  signed rung URLs are server-relative, so `url`/`playlistUrl` are joined
   *  against the API base ONCE here — every downstream use then holds a fully
   *  formed, fully signed absolute URL it may consume VERBATIM (URL-contract
   *  law, phlix-server f4f01949). The internal {@link advertisedVariants}
   *  mirror records the same resolved list; it survives the post-load
   *  {@link resetLevelState} so consecutive pinned picks keep finding their
   *  exact server-minted URLs (the public ref is level-state and clears). */
  function setVariants(v: Variant[] | null): void {
    if (!v || v.length === 0) return;
    const base = opts.apiBase();
    const resolved = v.map((entry) => ({
      ...entry,
      ...(entry.url ? { url: resolveStreamUrl(base, entry.url) } : {}),
      ...(entry.playlistUrl ? { playlistUrl: resolveStreamUrl(base, entry.playlistUrl) } : {}),
    }));
    advertisedVariants = resolved;
    variants.value = resolved;
  }

  /** Replace the exposed track list, resolving each sidecar URL against the API
   *  base exactly like the master playlist URL. A later poll only overwrites the
   *  list when it actually carries tracks, so an empty poll never clobbers tracks
   *  the start response already surfaced. */
  function setSubtitleTracks(tracks: SubtitleTrack[]): void {
    if (tracks.length === 0) return;
    const base = opts.apiBase();
    subtitleTracks.value = tracks.map((t) => ({ ...t, url: resolveStreamUrl(base, t.url) }));
  }

  const attach = opts.attach ?? defaultAttach;
  const pollIntervalMs = opts.pollIntervalMs ?? 1000;
  const maxWaitMs = opts.maxWaitMs ?? 120000;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const maxAttempts = Math.max(1, Math.ceil(maxWaitMs / Math.max(1, pollIntervalMs)));
  // phlix-ui-player-013: transient tolerance for the status poll (below 1 is
  // meaningless — a zero-length streak could never even be reached).
  const maxConsecutivePollFailures = Math.max(1, opts.maxConsecutivePollFailures ?? 3);
  const pollRetryBackoffMs = Math.max(1, opts.pollRetryBackoffMs ?? 500);

  // R-UI-10: the bearer comes from the boot-registered custody store, resolved
  // at every use (segment xhrSetup fires long after boot), never a hardcoded
  // localStorage instance.
  const getToken = opts.getToken ?? safeToken;
  // The rung-index probe rides the SAME bearer custody as the playlist itself,
  // so a hub-proxied or token-gated server answers it exactly as it answers hls.
  const probeRungPlaylist =
    opts.probeRungPlaylist ??
    ((url: string, signal: AbortSignal) => defaultProbeRungPlaylist(url, getToken, signal));

  let handle: HlsHandle | null = null;
  let unsubscribeLevelSwitched: (() => void) | null = null;
  let unsubscribeAudioTrackSwitched: (() => void) | null = null;
  let unsubscribeLevelLoaded: (() => void) | null = null;
  let cancelled = false;
  // Server-advertised quality ladder (resolved URLs), owned by setVariants:
  // loadVariantPlaylist consults it for each rung's signed `playlist_url`/
  // `url`. The public `variants` ref is part of level state and clears after a
  // rung load (resetLevelState); this mirror lives for the transcode session
  // and is dropped by cleanup() with the rest of the session's URLs.
  let advertisedVariants: Variant[] = [];
  // Per-attempt token for loadVariantPlaylist's async probe: cleanup/reset
  // (which bump `cancelled`) and superseding rung picks invalidate a probe that
  // resolved late — a stale verdict must never load a source into a session
  // that has moved on (mirrors the `runSeq` discipline in start()).
  let rungProbeSeq = 0;
  // ui-player-036: the LIVE probe attempt's abort handle. The seq token only
  // discarded the verdict and orphaned the request; cleanup()/reset() and a
  // superseding pick now abort the in-flight HEAD itself, and the timeout arm
  // in loadVariantPlaylist aborts a hung one.
  let rungProbeController: AbortController | null = null;
  let abortController: AbortController | null = null;
  // Per-run generation token: a new start() resets `cancelled`, so the flag
  // alone cannot tell an OLD run's post-`await` guards that it has been
  // superseded — the old run would sail past `if (cancelled)` and clobber the
  // global handle/state of the newer one. Every guard checks BOTH.
  let runSeq = 0;

  // ui-player-026: README law "Page Visibility API for Polling" — while the tab
  // is hidden the preparing poll PARKS: no status round advances until the next
  // visibilitychange reports the page visible again (in-repo pattern:
  // useResumeSync.ts's scoped attach/remove pair). The listener is lazy — it
  // exists exactly while a round is parked, so a visible page never pays for
  // one — and cleanup() both removes it and releases the parked round: the
  // released run then dies at its own isStale() guard, so a torn-down session
  // can never dangle on visibility. Parking consumes no attempt, so a
  // backgrounded tab never erodes the maxWaitMs budget either.
  let visibilityListener: (() => void) | null = null;
  let parkedRelease: (() => void) | null = null;

  /** Resolves immediately when the page is visible; while hidden, parks until
   *  a visibilitychange reports it visible or the session is torn down. */
  function whenVisible(): Promise<void> {
    if (typeof document === 'undefined' || !document.hidden) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const finish = (): void => {
        if (visibilityListener) {
          document.removeEventListener('visibilitychange', visibilityListener);
          visibilityListener = null;
        }
        parkedRelease = null;
        resolve();
      };
      visibilityListener = (): void => {
        if (!document.hidden) finish();
      };
      parkedRelease = finish;
      document.addEventListener('visibilitychange', visibilityListener);
    });
  }

  /** Remove any live visibility listener and release a parked poll round. */
  function dropVisibilityPark(): void {
    if (parkedRelease) {
      const finish = parkedRelease;
      parkedRelease = null;
      finish();
      return;
    }
    if (visibilityListener) {
      document.removeEventListener('visibilitychange', visibilityListener);
      visibilityListener = null;
    }
  }

  function makeClient(): TranscodeHttpClient {
    return opts.client ?? new ApiClient({ baseUrl: opts.apiBase(), timeoutMs: 60000 });
  }

  async function start(
    video: HTMLVideoElement,
    mediaId: string,
    profile?: string,
    startPosition?: number,
    barrier?: TranscodeStartBarrier,
  ): Promise<void> {
    cleanup();
    cancelled = false;
    const run = ++runSeq;
    const isStale = (): boolean => cancelled || run !== runSeq;
    abortController = new AbortController();
    state.value = 'preparing';
    progress.value = 0;
    // ui-player-021: a fresh run owns a fresh verdict. Retry suppression reads
    // `lastError`, so a block left over from the PREVIOUS attempt must not
    // hide Retry on a run that dies for some other reason — nor keep it hidden
    // after the policy that blocked it lifted.
    lastError.value = null;
    subtitleTracks.value = [];
    resetLevelState();
    // ui-player-068: cleanup() above nulled the handle, so the sync helpers
    // early-return until the next attach seeds them — anything start() does
    // not clear here survives a failed re-attach as stale menu state. The
    // audio refs join levels/subtitles in the up-front reset.
    resetAudioTrackState();

    try {
      // S-player-013 (finding ui-player-014): the ordering barrier. A caller
      // that has just proven this browser cannot play the direct source fires a
      // CONSTRAINED playback-info retry (forceTranscode, and excludeHevc on a
      // HEVC-origin source) and then starts this transcode. Issued unordered,
      // the POST can win the race and the server builds the rung ladder without
      // the constraints the browser just proved it needs — and with
      // transcodeNeeded already flipped, the direct-play error path never runs
      // again, so there is no second fallback to catch the mistake. Wait for the
      // leg BEFORE the POST, bounded: the leg is best-effort, so a hung one
      // releases at the deadline and the recovery proceeds anyway rather than
      // stalling behind a request that will never answer. No barrier (every
      // first-load path) means no wait and a byte-identical request.
      if (barrier) {
        const verdict = await settleConstraintLeg(
          barrier.leg,
          Math.max(1, barrier.timeoutMs ?? CONSTRAINT_LEG_BARRIER_MS),
        );
        if (verdict === 'timed_out') {
          console.debug(
            `[phlix-ui] S513 constraint leg did not settle within ${Math.max(
              1,
              barrier.timeoutMs ?? CONSTRAINT_LEG_BARRIER_MS,
            )} ms — issuing the transcode start without it; the constrained playback-info request is still in flight and its answer is the server's to apply.`,
          );
        }
        if (isStale()) return;
      }
      const client = makeClient();
      const startRes = parseTranscodeStart(await client.post(transcodeStartPath(mediaId, profile), undefined, abortController.signal));
      if (isStale()) return;
      if (!startRes.jobId || !startRes.masterUrl) {
        throw new Error('transcode start returned no job');
      }
      // Tracks may already be present on the start response (a reused job that
      // already finished extracting); otherwise they arrive on a later poll.
      setSubtitleTracks(startRes.subtitles);
      // Variants (the quality ladder) may also be present on the start response.
      setVariants(startRes.variants);

      // Store jobId and masterUrl for variant playlist construction (e.g. "Original").
      jobId.value = startRes.jobId;
      masterUrl.value = resolveStreamUrl(opts.apiBase(), startRes.masterUrl);

      let ready = startRes.status === 'completed';
      // phlix-ui-player-013: the request itself rides a per-poll retry with
      // exponential backoff. Before this, ANY throw inside the loop (a blip,
      // a stalled socket) hit the outer catch and marked the job dead — one
      // transient failure ended a perfectly live transcode. Now consecutive
      // REQUEST failures accumulate into a streak that must reach
      // `maxConsecutivePollFailures` before it is terminal; every good
      // response clears the streak. The server's own verdict (a failed
      // status below) stays immediately terminal — tolerance is for the
      // transport, never for the job's answer.
      let consecutivePollFailures = 0;
      for (let attempt = 0; !ready && attempt < maxAttempts; attempt++) {
        // ui-player-026: park while the tab is hidden — zero polls advance
        // until visibilitychange reports the page visible again.
        await whenVisible();
        if (isStale()) return;
        let payload: unknown;
        try {
          payload = await client.get(transcodeStatusPath(startRes.jobId), undefined, abortController.signal);
        } catch (err) {
          if (isStale()) return;
          consecutivePollFailures += 1;
          if (consecutivePollFailures >= maxConsecutivePollFailures) {
            // ui-player-021: the streak message is what the developer needs to
            // read, so it stays the message — but the transport error
            // underneath may be a hard-block ANSWER (the access-schedule and
            // stream-limit middlewares gate the status route like any other),
            // and discarding it here would strand the notice on generic copy.
            // It rides along as `cause`, which {@link describeFailure} unwraps
            // for the code/body classification.
            throw new Error(
              `transcode status poll failed ${consecutivePollFailures} times in a row`,
              { cause: err },
            );
          }
          await sleep(pollRetryBackoffMs * 2 ** (consecutivePollFailures - 1));
          if (isStale()) return;
          continue;
        }
        if (isStale()) return;
        // Payload parsing stays OUTSIDE the transport retry: a malformed
        // answer never rides the backoff, but it is also NOT terminal — the
        // total, tolerant parser degrades it to 'running' (its pre-retry
        // behavior, unchanged) and polling continues. What ends a run on
        // arrival is the SERVER VERDICT thrown below (failed/cancelled);
        // transport death ends it only at the consecutive-failure threshold.
        const status = parseTranscodeStatus(payload);
        consecutivePollFailures = 0;
        progress.value = status.progress;
        // Late-arriving tracks (extraction completes after the playlist is ready)
        // update the exposed list reactively → the Player adds the <track>s.
        setSubtitleTracks(status.subtitles);
        // Late-arriving variants update the quality ladder if the start response
        // had none (e.g. a reused job where variants arrived after initial response).
        setVariants(status.variants);
        if (isFailedStatus(status.status)) {
          throw new Error(`transcode ${status.status}`);
        }
        if (isPlayable(status)) {
          ready = true;
          break;
        }
        await sleep(pollIntervalMs);
        if (isStale()) return;
      }

      if (!ready) {
        throw new Error('transcode timed out');
      }

      const attached = await attach(video, masterUrl.value, {
        getToken,
        hlsConfig: opts.hlsConfig,
        startPosition,
        // MANIFEST_PARSED also re-fires when loadVariantPlaylist re-points the
        // SAME instance at a rung playlist — this closure is therefore the
        // per-rung refresh tick for levels, audio TRACKS and audio presence (an
        // emptied or filled group is only knowable once ITS manifest parses, and
        // hls.js's master→bare reload announces it via AUDIO_TRACKS_UPDATED
        // alone — never AUDIO_TRACK_SWITCHED — so the subscribed ticks must
        // re-read the live track list).
        onReady: () => {
          syncLevelState();
          syncAudioTrackState();
          syncAudioPresence();
        },
        onError: (detail: string) => {
          if (!isStale()) {
            // ui-player-021: the callback used to declare NO parameter, so the
            // detail hls-playback hands it — the hls.js `details` string the
            // fatal ladder escalated on, after its own bounded startLoad()
            // retries and (for a 401/403) the S-player-007 remint — stopped at
            // this boundary. An hls.js fatal is not an HTTP answer as far as
            // this controller is concerned: no status, no wire body, so the
            // classification rails degrade to the generic notice with Retry,
            // exactly as they did before this step.
            recordFailure({ message: detail, code: null, body: null });
            state.value = 'error';
          }
        },
        // S-player-007 (finding ui-player-006): the MSE twin of the page's
        // signed-URL re-mint. hls.js reports an expired bearer as a FATAL
        // network error with a 401/403 status, and an hls.js fatal never
        // dispatches an element 'error' event — so the page's capture-phase
        // re-mint ladder (PlayerPage.onStageMediaError) can never see it, and
        // Chromium MSE sessions died at the token TTL while Safari/native got
        // recovery. Hand the credential refresh to hls-playback's ladder: it
        // runs it AT MOST ONCE per attach, then calls startLoad() so the next
        // request re-reads getToken() through xhrSetup — which resolves the
        // boot-registered default store, the same store ApiClient.refreshToken
        // rotates. A refresh the client cannot even attempt (no seam) or that
        // answers false answers the ladder `false`, and the fatal escalates to
        // `onError` exactly as it did before this step.
        onAuthExpired: async () => {
          if (isStale()) return false;
          const client = makeClient();
          if (typeof client.refreshToken !== 'function') return false;
          return client.refreshToken();
        },
      });
      if (isStale()) {
        // Superseded while attaching: tear down THIS handle locally — the
        // global `handle` belongs to the newer run and must not be touched.
        try {
          attached.destroy();
        } catch {
          /* already torn down */
        }
        return;
      }
      handle = attached;
      unsubscribeLevelSwitched = handle.onLevelSwitched((index) => syncLevelState(index));
      unsubscribeAudioTrackSwitched = handle.onAudioTrackSwitched((index) => syncAudioTrackState(index));
      // A MUXED-audio level's codec answer is reconciled as its playlist
      // loads — LEVEL_LOADED is the tick that turns `hasAudio` on for
      // single-audio rungs (and re-answers it after a rung switch). The track
      // list rides the same tick: an AUDIO_TRACKS_UPDATED-only transition
      // (master→bare, or bare→master) never fires AUDIO_TRACK_SWITCHED, so
      // without this the menu would keep the previous playlist's renditions.
      unsubscribeLevelLoaded = handle.onLevelLoaded(() => {
        syncAudioTrackState();
        syncAudioPresence();
      });
      // Seed from the handle now: covers the native/degraded shape (empty levels,
      // Auto) and a manifest that parsed before this point.
      syncLevelState();
      syncAudioTrackState();
      syncAudioPresence();
      // Persist the resolved HLS master URL so the mini-player can continue
      // a transcoded title when the user docks away from the full player.
      try {
        const playerStore = usePlayerStore();
        playerStore.hlsMasterUrl = masterUrl.value!;
      } catch {
        /* store not available (e.g. test environment without Pinia) — ignore */
      }
      state.value = 'ready';
    } catch (err) {
      // ui-player-021: this catch used to swallow its argument whole. Every
      // detail the flow had worked to learn — the server's hard-block envelope
      // on the start POST, the `transcode start returned no job` verdict, the
      // exhausted poll streak, the `transcode timed out` deadline, the job's own
      // `failed`/`cancelled` answer — died here with zero console output, and a
      // policy refusal rendered the same as a broken socket. A SUPERSEDED run
      // still stays silent and still leaves `state` alone: the newer run owns
      // what the user is watching, and echoing its predecessor's death would
      // only misattribute it.
      if (!isStale()) {
        recordFailure(describeFailure(err));
        state.value = 'error';
      }
    }
  }

  function setLevel(level: number | 'auto'): void {
    if (!handle) return;
    // Immediate (buffer-flushing) switch: a user clicking "480p" expects the
    // picture to change now, not on the next fragment. The optimistic sync below
    // updates the label instantly; the settled LEVEL_SWITCHED event reconciles it.
    handle.setCurrentLevel(level === 'auto' ? -1 : level);
    syncLevelState();
  }

  function setNextLevel(level: number | 'auto'): void {
    if (!handle) return;
    // Non-flushing switch: schedules the level change for the next fragment.
    // Safe for automatic pref-seeding where interrupting the buffer is unwanted.
    handle.setNextLevel(level === 'auto' ? -1 : level);
    syncLevelState();
  }

  function setAudioTrack(track: number): void {
    if (!handle) return;
    handle.setAudioTrack(track);
    syncAudioTrackState();
  }

  /** Load a specific rung's MINI-MASTER index directly (e.g.
   *  `media_voriginal_master.m3u8`) instead of using ABR level switching. This
   *  is used for the "Original" quality option when the original variant is
   *  not in the ABR ladder. Master-shaped on purpose: hls.js attaches the
   *  EXT-X-MEDIA audio group from it (see {@link RUNG_MINI_MASTER_SUFFIX});
   *  the bare rung playlist would play silent on multi-audio titles.
   *
   *  URL-contract law (2026-11-06, phlix-server f4f01949): the start/status
   *  wire advertises each rung's signed index as `playlist_url` (and its
   *  signed bare rung as `url`), already resolved here by {@link setVariants}.
   *  When the rung IS advertised, those values are consumed VERBATIM — each
   *  carries its own prefix-scoped signature, and no client-side string
   *  surgery may touch a signed URL. The v0.99.19 defect proved why: the
   *  index name was appended to the SIGNED master URL's whole string,
   *  landing `_master.m3u8` inside the `sig=` query VALUE — an extension-less
   *  path, 404 on every server shape (hub.phlix "can't play" incident).
   *  Only a rung the ladder never advertises (older server, or an id off the
   *  wire list) falls back to {@link derivedRungIndexUrl}: the rename runs on
   *  the PATH alone and the master's query re-attaches verbatim, which the
   *  prefix-scoped signer authorises.
   *
   *  L1 forward-compat (2026-11-06): a server predating the index (e.g. one
   *  pinned behind a hub proxy), or a rung dir whose self-heal regeneration
   *  raced, 404s the index. PROBE it first — one HEAD per attempt — and only
   *  an explicit 'absent' loads the legacy bare rung playlist instead, exactly
   *  once, with a console.warn. That restores pre-RUNGMASTER playback instead
   *  of hard-failing (silent on multi-audio — the known shape of an old
   *  server; correct on muxed-audio). An 'unknown' probe outcome (5xx, or a
   *  throwing probe) loads the mini-master unchanged: hls.js's fatal path
   *  stays the loud failure, so a transient blip can never silently degrade a
   *  working stream. Exactly ONE `handle.loadSource` call runs per attempt —
   *  the existing session lifecycle, never a parallel half-loaded one. A
   *  cleanup/reset or a superseding rung pick while the probe is in flight
   *  discards the late verdict AND aborts its in-flight HEAD (ui-player-036 —
   *  no orphan request per media switch); a probe that answers nothing at all
   *  times out at {@link RUNG_PROBE_TIMEOUT_MS}, counts as 'unknown' (never
   *  the silent legacy fallback — a timeout is not a 404), aborts the request
   *  and loads the rung anyway with a console.debug (ui-player-057). Calling
   *  this clears the buffer and restarts playback. */
  function loadVariantPlaylist(variantId: string): void {
    if (!handle || !masterUrl.value) return;
    // Advertised URLs win; the PATH-scoped derivation is the un-advertised
    // fallback (see the law above). Both candidates exist for every rung:
    // the index is what loads, the bare playlist is what the L1 'absent'
    // verdict degrades to.
    const advertised = advertisedVariants.find((v) => v.id === variantId);
    const miniMasterUrl = advertised?.playlistUrl ?? derivedRungIndexUrl(masterUrl.value, variantId);
    const legacyPlaylistUrl = advertised?.url ?? derivedRungLegacyUrl(masterUrl.value, variantId);
    const attempt = ++rungProbeSeq;
    // ui-player-036: one abortable controller per attempt. Aborting the
    // predecessor here is safe even once settled (abort on a spent controller
    // is a no-op); cleanup() aborts whatever is live when the session dies.
    if (rungProbeController) {
      try {
        rungProbeController.abort();
      } catch {
        /* already aborted */
      }
    }
    const controller = new AbortController();
    rungProbeController = controller;
    // ui-player-057: a hung server must not stall a pinned-quality switch
    // forever. At the deadline the request is aborted and the probe RACE
    // loses — the verdict becomes 'unknown' (a timeout is never 'absent':
    // only an explicit 404 may degrade to the silent bare rung), the rung
    // loads anyway, and a console.debug records the missing verdict. The
    // race, not just the signal, owns the deadline: an injected probe that
    // ignores the signal still cannot hang the switch.
    let timedOut = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<null>((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        try {
          controller.abort();
        } catch {
          /* already aborted */
        }
        resolve(null);
      }, RUNG_PROBE_TIMEOUT_MS);
    });
    void (async () => {
      let outcome: RungPlaylistProbe;
      try {
        const verdict = await Promise.race([probeRungPlaylist(miniMasterUrl, controller.signal), deadline]);
        outcome = verdict === null ? 'unknown' : verdict;
      } catch {
        // A throwing probe is unknowable, not absent — the loud path decides.
        outcome = 'unknown';
      } finally {
        if (timer !== undefined) clearTimeout(timer);
      }
      // The probe may resolve after cleanup()/reset() tore the session down,
      // or after a newer rung pick — a stale verdict must never load a source
      // into (or clobber the state of) the moved-on session.
      if (cancelled || attempt !== rungProbeSeq || !handle) return;
      if (timedOut) {
        console.debug(
          `[phlix-ui] rung mini-master probe timed out after ${RUNG_PROBE_TIMEOUT_MS} ms (${miniMasterUrl}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`,
        );
      }
      // ui-player-056: snapshot the level refs this switch is about to clear,
      // then run BOTH handle calls inside one guarded try. Before the guard a
      // throw from hls.js's loadSource (or from the reset) escaped the voided
      // IIFE as an UNHANDLED rejection: the pinned-quality switch died
      // silently, nothing was surfaced, and the UI kept whatever the
      // half-finished reset had left behind. Now a throw restores the prior
      // level state verbatim — the old stream is what keeps playing — and the
      // failure lands on console.error.
      const priorLevels = levels.value;
      const priorCurrentLevel = currentLevel.value;
      const priorAutoEnabled = autoEnabled.value;
      const priorActiveLevelHeight = activeLevelHeight.value;
      const priorVariants = variants.value;
      try {
        if (outcome === 'absent') {
          console.warn(
            `[phlix-ui] rung mini-master unavailable (${miniMasterUrl}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${legacyPlaylistUrl}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`,
          );
          handle.loadSource(legacyPlaylistUrl);
        } else {
          handle.loadSource(miniMasterUrl);
        }
        // Reset level state since the variant playlist has different levels
        resetLevelState();
      } catch (err) {
        console.error(
          `[phlix-ui] pinned-quality switch to rung "${variantId}" failed to load (${outcome === 'absent' ? legacyPlaylistUrl : miniMasterUrl}): ${String(err)} — the previous stream keeps playing and its quality state is restored.`,
        );
        levels.value = priorLevels;
        currentLevel.value = priorCurrentLevel;
        autoEnabled.value = priorAutoEnabled;
        activeLevelHeight.value = priorActiveLevelHeight;
        variants.value = priorVariants;
      }
    })();
  }

  function cleanup(): void {
    cancelled = true;
    // ui-player-026: the visibility park belongs to this session — remove the
    // listener and release a parked round (it exits at its isStale() guard).
    dropVisibilityPark();
    // Invalidate any in-flight rung probe (it checks the token before load)
    // AND kill its request — ui-player-036: the discarded probe's HEAD is
    // aborted here, never orphaned.
    rungProbeSeq++;
    if (rungProbeController) {
      try {
        rungProbeController.abort();
      } catch {
        /* already aborted */
      }
      rungProbeController = null;
    }
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    if (unsubscribeLevelSwitched) {
      try {
        unsubscribeLevelSwitched();
      } catch {
        /* already unsubscribed */
      }
      unsubscribeLevelSwitched = null;
    }
    if (unsubscribeAudioTrackSwitched) {
      try {
        unsubscribeAudioTrackSwitched();
      } catch {
        /* already unsubscribed */
      }
      unsubscribeAudioTrackSwitched = null;
    }
    if (unsubscribeLevelLoaded) {
      try {
        unsubscribeLevelLoaded();
      } catch {
        /* already unsubscribed */
      }
      unsubscribeLevelLoaded = null;
    }
    if (handle) {
      try {
        handle.destroy();
      } catch {
        /* already torn down */
      }
      handle = null;
    }
    // Clear job tracking since this session's stream is done.
    advertisedVariants = [];
    jobId.value = null;
    masterUrl.value = null;
  }

  function reset(): void {
    cleanup();
    state.value = 'idle';
    progress.value = 0;
    // ui-player-021: the session is over, so is its verdict — a carried-over
    // hard block would suppress Retry on the next title's notice.
    lastError.value = null;
    subtitleTracks.value = [];
    resetLevelState();
    resetAudioTrackState();
    // The transcode session is over — drop the persisted master URL too, or the
    // mini-player keeps aiming at a dead stream (start() persists it post-attach).
    try {
      usePlayerStore().hlsMasterUrl = '';
    } catch {
      /* store not available (e.g. test environment without Pinia) — ignore */
    }
  }

  return {
    state,
    progress,
    lastError,
    subtitleTracks,
    levels,
    currentLevel,
    autoEnabled,
    activeLevelHeight,
    variants,
    audioTracks,
    currentAudioTrack,
    hasAudio,
    setLevel,
    setNextLevel,
    setAudioTrack,
    jobId,
    masterUrl,
    loadVariantPlaylist,
    start,
    cleanup,
    reset,
  };
}

/**
 * ui-player-021 (S-player-025): normalize whatever `start()` caught into the
 * record the controller keeps. The three arms are the three ways this flow
 * actually dies:
 *  - an {@link ApiError} — the start POST or a status poll was ANSWERED with a
 *    non-2xx. Its `status` is the HTTP code and its `body` is the envelope the
 *    hard-block rail decodes: phlix-server's `AccessScheduleMiddleware` and
 *    `StreamLimitMiddleware` gate the transcode route like any other, so a
 *    scheduled-access block and a stream-limit block land here as
 *    `{error, code}` at 403 / 429.
 *  - an `Error` — a verdict this file synthesized (`transcode start returned no
 *    job`, `transcode timed out`, the poll-streak message, `transcode failed`)
 *    or a throw from `attach`. No HTTP answer is involved, so there is no code.
 *  - anything else — a non-Error throw from an injected client. `String()`
 *    keeps it readable instead of echoing `undefined`.
 */
function describeFailure(err: unknown): TranscodeFailure {
  if (err instanceof ApiError) {
    return { message: err.message, code: err.status, body: err.body };
  }
  if (err instanceof Error) {
    // A failure this flow synthesized OVER a transport error (the terminal
    // poll-streak throw) keeps its own message, but the wire answer underneath
    // is the part the notice can classify — so the code/body come off the cause.
    const underlying = err.cause;
    if (underlying instanceof ApiError) {
      return { message: err.message, code: underlying.status, body: underlying.body };
    }
    return { message: err.message, code: null, body: null };
  }
  return { message: String(err), code: null, body: null };
}

function safeToken(): string | null {
  try {
    return defaultTokenStore().getAccessToken();
  } catch {
    return null;
  }
}

/**
 * S-player-013 (finding ui-player-014): bounded wait for a caller's constraint
 * leg — resolves `'resolved'` the moment the leg SETTLES (either way) and
 * `'timed_out'` if {@link CONSTRAINT_LEG_BARRIER_MS} passes first.
 *
 * Two deliberate shapes:
 *  - BOTH outcomes of the leg count as settled. The fact the barrier cares
 *    about is that the constrained request was made and answered (or failed) at
 *    the server, not what it returned; swallowing the rejection also means a
 *    failed retry can neither surface here nor escape as an unhandled
 *    rejection.
 *  - the deadline is a raw `setTimeout`, not the injectable `sleep`. Same
 *    discipline as the rung-probe deadline in
 *    {@link HlsTranscodeController.loadVariantPlaylist}: a wall-clock ceiling
 *    must be owned by the race itself, so an injected sleep can never be the
 *    thing that decides how long the recovery waits.
 */
async function settleConstraintLeg(leg: Promise<unknown>, timeoutMs: number): Promise<'resolved' | 'timed_out'> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), timeoutMs);
  });
  try {
    const settled = leg.then(
      () => 'settled' as const,
      () => 'settled' as const,
    );
    const verdict = await Promise.race([settled, deadline]);
    return verdict === null ? 'timed_out' : 'resolved';
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** Splits a stream URL into its path and its query — the query keeps its
 *  leading `?` (absent query splits to `''`), so `${path}${query}` rejoins
 *  verbatim. Exists so the rung-URL derivations below can never mutate a
 *  signed URL's PATH with query material or vice versa. */
function splitMasterUrl(url: string): [path: string, query: string] {
  const q = url.indexOf('?');
  return q === -1 ? [url, ''] : [url.slice(0, q), url.slice(q)];
}

/**
 * Derive a rung's mini-master INDEX URL from the master URL — the fallback
 * for a rung the server never advertised (older ladder shape or an id off the
 * wire list; the URL-contract law prefers the advertised `playlist_url`).
 * The rename runs on the PATH only: production master URLs are signed
 * (phlix-server `TranscodeController::start` mints `master_url` with the
 * prefix-scoped `?exp=&sig=` token), and a whole-URL replace would strand the
 * suffix inside the sig query value — an extension-less path that 404s on
 * every server shape (the 2026-11-06 hub.phlix "can't play" incident). The
 * master's query re-attaches verbatim: `SignedUrl::canonicalResource` binds
 * the sig to the `/hls/{job}` prefix, so the master's token is exactly the
 * token every file under the job dir validates against. Pure; same inputs,
 * same URL out.
 */
function derivedRungIndexUrl(masterUrl: string, variantId: string): string {
  const [masterPath, masterQuery] = splitMasterUrl(masterUrl);
  return `${masterPath.replace('master.m3u8', `media_v${variantId}`)}${RUNG_MINI_MASTER_SUFFIX}${masterQuery}`;
}

/** Derive a rung's LEGACY bare playlist URL — {@link derivedRungIndexUrl}'s
 *  sibling for the L1 'absent' verdict (same PATH-only law, same query
 *  re-attach). Wire contract: phlix-server `TranscodeManager::writeVodPlaylists()`. */
function derivedRungLegacyUrl(masterUrl: string, variantId: string): string {
  const [masterPath, masterQuery] = splitMasterUrl(masterUrl);
  return `${masterPath.replace('master.m3u8', `media_v${variantId}`)}.m3u8${masterQuery}`;
}

/**
 * Default rung-mini-master probe: one HEAD request carrying the SAME bearer
 * header hls.js attaches to the playlist itself, riding the caller's abort
 * signal (ui-player-036) so cleanup, a superseding pick, or the timeout arm
 * kill the in-flight request instead of orphaning it. Only an explicit HTTP
 * 404 is decisive ('absent'); 2xx is 'available'; any other status, an abort
 * or a network throw is 'unknown' — which never triggers the fallback (see
 * the law documented on {@link UseHlsTranscodeOptions.probeRungPlaylist}).
 * Exported so the shipped fetch shape (HEAD / bearer / signal / status
 * mapping) is pinned directly, not only through the injected test seam.
 */
export async function defaultProbeRungPlaylist(
  url: string,
  getToken: () => string | null,
  signal?: AbortSignal,
): Promise<RungPlaylistProbe> {
  try {
    const token = getToken();
    const res = await fetch(url, {
      method: 'HEAD',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal,
    });
    if (res.status === 404) return 'absent';
    return res.ok ? 'available' : 'unknown';
  } catch {
    return 'unknown';
  }
}
