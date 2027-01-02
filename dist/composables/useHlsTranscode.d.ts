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
import { type Ref } from 'vue';
import { type AttachHlsOptions, type HlsAudioTrack, type HlsHandle, type HlsLevel } from '../components/player/hls-playback';
import { type SubtitleTrack, type Variant } from '../components/player/transcode';
/** State machine for the transcode-to-play flow. */
export type TranscodeState = 'idle' | 'preparing' | 'ready' | 'error';
/** ui-player-057: ceiling for one rung-index probe. A hung HEAD must never
 *  stall a pinned-quality switch: at this deadline the in-flight request is
 *  aborted, the verdict becomes `'unknown'` (NEVER `'absent'` — a dead probe
 *  may not silently degrade a working stream to the bare rung), the rung
 *  loads anyway, and a `console.debug` records the missing verdict. */
export declare const RUNG_PROBE_TIMEOUT_MS = 5000;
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
export declare const CONSTRAINT_LEG_BARRIER_MS = 5000;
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
    start(video: HTMLVideoElement, mediaId: string, profile?: string, startPosition?: number, barrier?: TranscodeStartBarrier): Promise<void>;
    cleanup(): void;
    reset(): void;
}
export declare function useHlsTranscode(opts: UseHlsTranscodeOptions): HlsTranscodeController;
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
export declare function defaultProbeRungPlaylist(url: string, getToken: () => string | null, signal?: AbortSignal): Promise<RungPlaylistProbe>;
