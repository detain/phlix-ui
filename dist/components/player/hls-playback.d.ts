/**
 * hls-playback.ts — attach an HLS (`.m3u8`) source to a <video> element.
 *
 * Browsers split two ways on HLS: Safari/iOS play it natively (set `video.src`),
 * everyone else needs Media Source Extensions driven by hls.js. {@link attachHls}
 * picks the right path and returns a handle whose `destroy()` tears the player
 * down (critical: an undestroyed hls.js instance keeps fetching segments).
 *
 * hls.js is imported dynamically so its ~700 KiB chunk (~190 KiB gzipped; the
 * full hls.js build, measured from dist) only loads when a transcode is
 * actually played — direct-play sessions never pull it into the bundle.
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * A single selectable quality rung, mapped from an hls.js {@link https://github.com/video-dev/hls.js Level}.
 *
 * `index` is the position in {@link HlsHandle.levels} — pass it to
 * {@link HlsHandle.setCurrentLevel}/{@link HlsHandle.setNextLevel} to pin that
 * rung. It is the same numbering hls.js uses for `currentLevel`/`nextLevel`
 * (an index of `-1` everywhere means "Auto / ABR").
 */
export interface HlsLevel {
    /** Position in the master playlist / {@link HlsHandle.levels}; the value to pin. */
    index: number;
    /** Encoded height in px (e.g. 720). */
    height: number;
    /** Encoded width in px (e.g. 1280). */
    width: number;
    /** Advertised `BANDWIDTH` in bits/sec. */
    bitrate: number;
    /** hls.js level name (usually the resolution label), if the manifest carried one. */
    name: string | undefined;
}
/**
 * A single selectable audio track, mapped from an hls.js audio track group
 * ({@link https://github.com/video-dev/hls.js/blob/master/docs/API.md#audiotracks}.
 *
 * hls.js exposes `audioTracks` (array) and `audioTrack` (current index) once
 * the manifest is parsed. Each entry has `name`, `lang`, `url` (if external),
 * and `details` (the audio-only playlist).
 *
 * An index of `-1` means no audio track is active (or the native path where
 * hls.js audio track API is unavailable).
 */
export interface HlsAudioTrack {
    /** Position in the audio track list. */
    index: number;
    /** Display name (e.g. "English", "Spanish", "Director's Commentary"). */
    name: string;
    /** BCP 47 language tag (e.g. "en", "es-ES"), or empty string if unknown. */
    lang: string;
    /** True when this track is marked DEFAULT in the manifest. */
    default: boolean;
    /** True when this track is marked AUTOSELECT in the manifest. */
    autoselect: boolean;
}
/**
 * A live HLS attachment.
 *
 * `destroy()` stops loading and detaches (critical: an undestroyed hls.js
 * instance keeps fetching segments). The level API drives manual quality
 * selection; on the native-HLS (Safari/iOS) path the browser owns ABR, so the
 * level members degrade to an Auto-only, no-op shape rather than throwing.
 * The audio-track API drives audio language selection on the hls.js path;
 * on native HLS audio tracks come from `video.audioTracks` instead.
 */
export interface HlsHandle {
    destroy(): void;
    /**
     * The available quality rungs, highest-first as the master lists them.
     *
     * This is a **live getter**: hls.js only populates its levels once the master
     * manifest is parsed, which happens asynchronously AFTER {@link attachHls}
     * resolves — so reads before `MANIFEST_PARSED` (see {@link AttachHlsOptions.onReady})
     * return `[]`. Read it again after `onReady`, or on an
     * {@link HlsHandle.onLevelSwitched} callback, to get the populated ladder.
     * Always `[]` on the native-HLS path.
     */
    readonly levels: HlsLevel[];
    /** Current pinned level index, or `-1` when ABR ("Auto") is choosing. */
    getCurrentLevel(): number;
    /**
     * Pin a level by index, flushing the buffer for an IMMEDIATE switch. Pass `-1`
     * to re-enable Auto/ABR. No-op on the native-HLS path.
     *
     * @returns whether the write was applied: `false` once the handle has been
     * released (phlix-ui-player-035) — after `destroy()` or a fatal error the
     * hls.js instance is gone, so the call touches nothing rather than writing
     * into a torn-down player.
     */
    setCurrentLevel(index: number): boolean;
    /**
     * Queue a level switch that takes effect on the NEXT fragment (no buffer
     * flush) — smoother than {@link setCurrentLevel} but not immediate. Pass `-1`
     * for Auto. No-op on the native-HLS path.
     *
     * @returns `true` when queued, `false` when the handle is released (see
     * {@link HlsHandle.setCurrentLevel} for the latch law).
     */
    setNextLevel(index: number): boolean;
    /** True while ABR ("Auto") is picking the level. Always `true` on native HLS. */
    readonly autoLevelEnabled: boolean;
    /** hls.js's rolling bandwidth estimate in bits/sec (0 on the native path). */
    readonly bandwidthEstimate: number;
    /**
     * Subscribe to hls.js `LEVEL_SWITCHED` — fires with the newly-active level
     * index after a switch settles. Returns an unsubscribe function. On the
     * native-HLS path this never fires and returns a no-op unsubscribe.
     */
    onLevelSwitched(callback: (levelIndex: number) => void): () => void;
    /**
     * The available audio tracks parsed from the manifest (P3B-S3 multi-audio).
     * Empty when the manifest has no #EXT-X-MEDIA:TYPE=AUDIO entries, and always
     * empty on the native-HLS path where audio tracks come from `video.audioTracks`.
     */
    readonly audioTracks: HlsAudioTrack[];
    /**
     * The current audio track index, or `-1` when no audio track is active
     * (native HLS path or a manifest with no audio groups).
     */
    getCurrentAudioTrack(): number;
    /**
     * Switch to a different audio track by index. The index maps into
     * {@link HlsHandle.audioTracks}. No-op on the native-HLS path.
     *
     * @returns `true` when the switch was applied, `false` when the handle is
     * released (see {@link HlsHandle.setCurrentLevel} for the latch law).
     */
    setAudioTrack(index: number): boolean;
    /**
     * Subscribe to hls.js `AUDIO_TRACK_SWITCHED` — fires when the active audio
     * track changes. Returns an unsubscribe function. On the native-HLS path this
     * never fires and returns a no-op unsubscribe.
     */
    onAudioTrackSwitched(callback: (trackIndex: number) => void): () => void;
    /**
     * Load a different HLS playlist URL (e.g. a specific rung's mini-master
     * index like `media_voriginal_master.m3u8`). This switches the hls.js
     * source, which will clear the buffer and restart playback from the
     * beginning of the new playlist. Use this for non-ABR variant selection
     * (e.g. "Original" quality).
     *
     * @returns `true` when the new playlist was handed to the player, `false`
     * when the handle is released — post-destroy / post-fatal the call touches
     * nothing (phlix-ui-player-035).
     */
    loadSource(url: string): boolean;
    /**
     * Subscribe to hls.js `LEVEL_LOADED` — fires each time a level's media
     * playlist (and its codec reconciliation) lands, including the FIRST load
     * after {@link HlsHandle.loadSource} re-points the session at another
     * playlist. This is the refresh tick that keeps {@link HlsHandle.hasAudio}
     * honest across rung switches. On the native-HLS path this never fires and
     * returns a no-op unsubscribe.
     */
    onLevelLoaded(callback: () => void): () => void;
    /**
     * True when the attached stream carries audio, either as a selectable
     * rendition group ({@link HlsHandle.audioTracks} non-empty) or MUXED into
     * the video segments (the level's manifest `CODECS` declaration names an
     * audio elementary stream). Phlix's per-rung mini-master always declares
     * CODECS, so a muxed single-audio rung answers at manifest parse. False for
     * `-an` video-only rungs AND for manifests that declare nothing
     * (unknowable — the caller hides the menu), and always false on the
     * native-HLS path where the browser owns the element.
     */
    hasAudio(): boolean;
}
/** Options for {@link attachHls}. */
export interface AttachHlsOptions {
    /** Optional bearer token to attach to segment/playlist requests. */
    getToken?: () => string | null;
    /** Called on a fatal playback error (after hls.js gives up recovering). */
    onError?: (detail: string) => void;
    /**
     * S-player-007 (finding ui-player-006): the credential-refresh seam, called AT
     * MOST ONCE per attach when a fatal NETWORK error carries an HTTP 401/403 —
     * which is what an expired bearer token looks like on the MSE path. The
     * `xhrSetup` above re-reads {@link AttachHlsOptions.getToken} per request, but
     * nothing in the hls.js lifecycle ever REFRESHES the pair, so a session longer
     * than the access-token TTL used to die unrecoverably while the native
     * (Safari) path got the page's re-mint.
     *
     * Resolve `true` (or return void) and the module calls `hls.startLoad()` so
     * the next request carries the fresh token; resolve `false` or throw and the
     * fatal escalates to {@link AttachHlsOptions.onError} at once — retrying with
     * a credential that could not be renewed is a guaranteed second failure.
     *
     * VOID IS SUCCESS, not a refusal. The acceptance for this arm is "one refresh
     * + `startLoad()` before escalate", and the shape a caller writes by default
     * (`onAuthExpired: async () => { await refresh(); }`) resolves `undefined`
     * after doing exactly that refresh — so only a LITERAL `false` (or a throw)
     * says the credential could not be renewed.
     *
     * The seam is spent by the ROUND TRIP, not by its outcome. Once it has
     * settled, a later 401/403 escalates too, so the ladder can never loop on the
     * refresh. While it is still IN FLIGHT, a concurrent 401/403 is the SAME
     * expired bearer (hls.js fails a manifest and a rendition playlist off one
     * token in one tick), so it rides that one verdict instead of destroying the
     * session the refresh exists to save — the estate's own rule for concurrent
     * 401s, R6b in `src/api/cookieAuthFlow.test.ts`.
     *
     * OMITTING the seam escalates an auth fatal AT ONCE, with ZERO `startLoad()`:
     * with no refresh there is nothing to retry on, and the bounded network
     * retries below would only delay the notice. A consumer that owns its own
     * re-mint ladder relies on that — `MiniPlayer.vue` attaches WITHOUT this seam
     * and routes the fatal straight into `remintStreamUrl()`, which it must reach
     * immediately rather than after three doomed restarts.
     */
    onAuthExpired?: () => boolean | void | Promise<boolean | void>;
    /** Called once media is attached and the manifest is parsed (ready to play). */
    onReady?: () => void;
    /** Optional per-app hls.js config overrides (e.g. a constrained TV tuning
     *  `maxBufferLength` / `backBufferLength` down to cap RAM). Shallow-merged
     *  OVER phlix-ui's defaults (`enableWorker` / `lowLatencyMode`), so a consumer
     *  key wins — EXCEPT `xhrSetup`, which is always re-applied last so a consumer
     *  can never accidentally drop the bearer-token auth header (see {@link attachHls}). */
    hlsConfig?: Partial<import('hls.js').HlsConfig>;
    /** Playback position in seconds to resume from (e.g. when falling back from
     *  direct play to HLS transcode). For MSE/hls.js this goes into hls.js config;
     *  for native HLS it is set on video.currentTime after src is assigned. */
    startPosition?: number;
}
/**
 * S-player-007 (finding ui-player-005): how many CONSECUTIVE `startLoad()`
 * recoveries a fatal network error earns before the session escalates.
 *
 * Three, not a bigger number, because it is the SAME transient tolerance the
 * estate already spends on the transport elsewhere (phlix-ui-player-013's
 * `maxConsecutivePollFailures` for the transcode status poll) — a fourth blip
 * in a row is not a network jitter, it is a stream that is not coming back, and
 * the notice is the honest answer. The count is CONSECUTIVE: a manifest re-parse
 * or a level load clears it, so a healthy long watch that blips once an hour
 * never spends its budget.
 */
export declare const FATAL_NETWORK_RETRY_LIMIT = 3;
/**
 * Clamp a bandwidth estimate to a reasonable range so a cold-start doesn't
 * land at the bottom rung on a fast network or blow up on a stale cached value.
 * Range: 100 Kbps – 100 Mbps.
 */
export declare function clampBandwidth(bw: number): number;
/** True when the browser can play HLS natively (Safari / iOS). */
export declare function isNativeHlsSupported(video: HTMLVideoElement): boolean;
/**
 * Whether an HLS `CODECS` attribute value names an AUDIO elementary stream:
 * a lone audio string ('mp4a.40.2'), or a combined 'avc1.640029,mp4a.40.2'.
 * The audio prefixes cover what phlix-server's ffmpeg builders can emit —
 * AAC (ISO-14496-3 'mp4a'), raw-AC-3/E-AC-3 in TS containers ('ac-3'/'ec-3'),
 * and Opus in fMP4 ('opus'). Video-only entries ('avc1', 'hvc1', 'vp09',
 * 'av01') carry audio no more than a `-an` rung does.
 */
export declare function codecStringCarriesAudio(codecs: string | undefined): boolean;
export declare function attachHls(video: HTMLVideoElement, url: string, opts?: AttachHlsOptions): Promise<HlsHandle>;
