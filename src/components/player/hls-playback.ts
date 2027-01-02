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

import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { minAutoBitrateForAudioQuality } from './quality';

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

/** localStorage key for the last-seen hls.js bandwidth estimate (bits/sec). */
const BW_EST_KEY = 'phlix-bandwidth-estimate';

/**
 * hls.js's `ErrorTypes.NETWORK_ERROR` value (S-player-007 / finding
 * ui-player-005). Named as a literal rather than imported because the module
 * loads hls.js dynamically — and the unit-test fake mirrors the same string.
 * In hls.js's own wire shape this is the `type` field of an ERROR event's data,
 * the PRIMARY classifier; `details` is only the sub-class inside it.
 */
const HLS_NETWORK_ERROR_TYPE = 'networkError';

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
export const FATAL_NETWORK_RETRY_LIMIT = 3;

/**
 * The subset of an hls.js ERROR payload this module classifies on. hls.js types
 * this as `ErrorData`; it is restated structurally because hls.js is a dynamic
 * import here, so its types are not importable at this boundary.
 */
interface HlsErrorData {
  fatal?: boolean;
  details?: string;
  /** hls.js `ErrorTypes`: 'networkError' | 'mediaError' | 'otherError'. */
  type?: string;
  /** Present on a network failure that got an HTTP answer — the 401/403 arm. */
  response?: { code?: number; text?: string };
}

/**
 * Clamp a bandwidth estimate to a reasonable range so a cold-start doesn't
 * land at the bottom rung on a fast network or blow up on a stale cached value.
 * Range: 100 Kbps – 100 Mbps.
 */
export function clampBandwidth(bw: number): number {
  const MIN = 100_000;
  const MAX = 100_000_000;
  return Math.min(MAX, Math.max(MIN, bw));
}

/** Load and clamp the persisted bandwidth estimate, or 0 if none is stored. */
function loadPersistedBandwidth(): number {
  try {
    const raw = localStorage.getItem(BW_EST_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clampBandwidth(parsed) : 0;
  } catch {
    return 0;
  }
}

/**
 * Resolve the persisted audio-quality tier into an hls.js `minAutoBitrate`
 * floor (S-ui-once-15, finding phlix-ui-once-019 — the setting was stored and
 * displayed but read by nothing). Follows the useHlsTranscode store-access
 * precedent: outside an active Pinia (bare unit tests, pre-boot attaches) the
 * lookup throws and we fall back to the DEFAULT tier rather than failing the
 * attach. Applies to the MSE path only — on the native (Safari/iOS) path the
 * browser owns ABR, exactly like `defaultQuality` seeding.
 */
function audioQualityFloorBps(): number {
  try {
    return usePreferencesStore().audioQualityMinAutoBitrate();
  } catch {
    return minAutoBitrateForAudioQuality(undefined);
  }
}

/**
 * Persist the given bandwidth estimate (bits/sec) to localStorage.
 *
 * Non-positive / non-finite values are refused (phlix-ui-player-012): a
 * destroyed or not-yet-probed instance reads 0, and storing raw '0' would
 * re-seed the next attach at the clamp floor instead of keeping the last
 * good estimate.
 */
function persistBandwidth(bw: number): void {
  if (!Number.isFinite(bw) || bw <= 0) {
    return;
  }
  try {
    localStorage.setItem(BW_EST_KEY, String(bw));
  } catch {
    /* storage quota exceeded or private mode — ignore */
  }
}

/** True when the browser can play HLS natively (Safari / iOS). */
export function isNativeHlsSupported(video: HTMLVideoElement): boolean {
  const t = video.canPlayType('application/vnd.apple.mpegurl');
  return t === 'probably' || t === 'maybe';
}

/**
 * Whether an HLS `CODECS` attribute value names an AUDIO elementary stream:
 * a lone audio string ('mp4a.40.2'), or a combined 'avc1.640029,mp4a.40.2'.
 * The audio prefixes cover what phlix-server's ffmpeg builders can emit —
 * AAC (ISO-14496-3 'mp4a'), raw-AC-3/E-AC-3 in TS containers ('ac-3'/'ec-3'),
 * and Opus in fMP4 ('opus'). Video-only entries ('avc1', 'hvc1', 'vp09',
 * 'av01') carry audio no more than a `-an` rung does.
 */
export function codecStringCarriesAudio(codecs: string | undefined): boolean {
  if (!codecs) return false;
  return codecs
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .some(
      (entry) =>
        entry.startsWith('mp4a') ||
        entry.startsWith('ac-3') ||
        entry.startsWith('ec-3') ||
        entry.startsWith('opus'),
    );
}

/**
 * Attaches an HLS playlist URL to a <video> element.
 *
 * Prefers hls.js (MSE) when supported; otherwise falls back to native HLS.
 * Throws if neither path is available so the caller can surface the
 * "can't play" notice.
 *
 * @param video The target media element.
 * @param url   Absolute master playlist URL.
 * @param opts  Token / error / ready hooks.
 *
 * @returns A handle whose `destroy()` detaches and stops loading.
 */

/**
 * Per-session persistence slots (phlix-ui-player-012).
 *
 * One attach = one slot: the hls instance and ITS interval, registered in a
 * module-wide Set. Overlapping players (e.g. a full Player plus the
 * MiniPlayer) each own a slot, so one handle's destroy() can never clear
 * another's interval or blank its registration. The tick is identity-guarded:
 * it persists only while its slot is still registered, so a released /
 * destroyed instance can never write its post-destroy 0 estimate (the raw '0'
 * that a later attach would clamp into a 100 Kbps ABR seed).
 */
interface HlsPersistenceSlot {
  readonly hls: import('hls.js').default;
  interval: ReturnType<typeof setInterval> | null;
}

/** All live persistence slots (attach registers; every release path removes). */
const _persistenceSlots = new Set<HlsPersistenceSlot>();

/** Saves a session's bandwidth estimate — only while its slot is registered. */
function _saveBandwidth(slot: HlsPersistenceSlot): void {
  if (!_persistenceSlots.has(slot)) {
    return;
  }
  persistBandwidth(slot.hls.bandwidthEstimate);
}

export async function attachHls(
  video: HTMLVideoElement,
  url: string,
  opts: AttachHlsOptions = {},
): Promise<HlsHandle> {
  // Native HLS (Safari/iOS) — set the src directly; cheapest path, no extra JS.
  // hls.js is preferred elsewhere because it gives consistent buffer/error
  // control, but where MSE is unavailable native is the only option.
  // Skip the 641 KB hls.js download when the browser has native HLS but no MSE.
  if (typeof MediaSource === 'undefined' && isNativeHlsSupported(video)) {
    // phlix-ui-player-043: Safari can drop a currentTime write made before the
    // element has metadata, so the resume seek is PARKED and applied once at
    // 'loadedmetadata'. Cached/immediate metadata may never deliver the event
    // — the readyState guard below applies it at attach for that race.
    let pendingSeekSec = opts.startPosition && opts.startPosition > 0 ? opts.startPosition : 0;
    const applyPendingSeek = (): void => {
      if (pendingSeekSec <= 0) {
        return;
      }
      const at = pendingSeekSec;
      pendingSeekSec = 0; // one-shot: a late/duplicate metadata pass never clobbers
      try {
        video.currentTime = at;
      } catch {
        /* element refused the seek */
      }
    };
    const onLoaded = (): void => {
      applyPendingSeek();
      opts.onReady?.();
    };
    const onErr = (): void => opts.onError?.('native hls error');
    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('error', onErr);
    video.src = url;
    if (video.readyState >= 1) {
      applyPendingSeek();
    }
    // phlix-ui-player-035: the same dead latch as the hls.js path — once
    // destroy() has run, the setters no-op and report false instead of
    // re-attaching a source to the element the teardown just cleared.
    let nativeDead = false;
    return {
      destroy(): void {
        nativeDead = true;
        pendingSeekSec = 0; // a destroyed handle never seeks (phlix-ui-player-043)
        video.removeEventListener('loadedmetadata', onLoaded);
        video.removeEventListener('error', onErr);
        video.removeAttribute('src');
        video.load();
      },
      levels: [],
      getCurrentLevel: () => -1,
      // The native browser owns ABR, so these never applied a write — the latch
      // only makes the post-destroy case explicit (and loadSource below).
      setCurrentLevel: () => false,
      setNextLevel: () => false,
      autoLevelEnabled: true,
      bandwidthEstimate: 0,
      onLevelSwitched: () => () => undefined,
      audioTracks: [],
      getCurrentAudioTrack: () => -1,
      setAudioTrack: () => false,
      onAudioTrackSwitched: () => () => undefined,
      loadSource(newUrl: string): boolean {
        if (nativeDead) {
          return false;
        }
        video.src = newUrl;
        return true;
      },
      // Native (Safari/iOS) path: the browser owns manifest parsing and audio,
      // so no level-details tick to subscribe to and audio presence is
      // unknowable from here — the caller treats `false` as "hide the menu".
      onLevelLoaded: () => () => undefined,
      hasAudio: () => false,
    };
  }

  const { default: Hls } = await import('hls.js');

  if (Hls.isSupported()) {
    // Config precedence (left → right, later wins):
    //   1. phlix-ui defaults (enableWorker / lowLatencyMode)
    //   2. consumer `opts.hlsConfig` overrides (e.g. TV RAM tuning) — these win
    //   3. `xhrSetup` LAST and unoverridable — it carries the bearer token, so
    //      spreading it after `hlsConfig` guarantees a consumer can't drop auth.
    // Seed ABR with the persisted bandwidth estimate so fast networks don't
    // cold-start at the lowest rung. Clamped to a reasonable range to handle
    // stale or extreme values gracefully.
    const persistedBw = loadPersistedBandwidth();
    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
      startPosition: opts.startPosition ?? 0,
      // VOD-friendly buffer bounds: 90 s back-buffer (lower RAM on TVs) and
      // 60 s forward buffer. Consumer hlsConfig can override both (TV tuning).
      backBufferLength: 90,
      maxBufferLength: 60,
      // Seed the ABREwma with the clamped persisted estimate; 0 falls through
      // to hls.js's built-in default probe logic.
      abrEwmaDefaultEstimate: persistedBw,
      // S-ui-once-15: honor prefs.preferredAudioQuality by flooring the rungs
      // ABR may auto-select (audio fidelity rides on rung quality; the
      // untouched 'original' copy always clears every floor and stays
      // selectable). Manual QualityMenu pins are unaffected, and living in the
      // defaults this yields to opts.hlsConfig, which spreads below.
      minAutoBitrate: audioQualityFloorBps(),
      // Leave the media element's <track> sidecars alone. Our WebVTT subtitles are
      // EXTERNAL `<track>` elements (extracted server-side, not in the HLS manifest)
      // rendered by our own CaptionOverlay. With native text-track rendering ON
      // (hls.js's default), its subtitle-track controller reacts to every
      // `textTracks` `change` and DISABLES any subtitle track it doesn't own — so
      // the moment CaptionOverlay puts our sidecar in `mode='hidden'`, hls.js flips
      // it back to `disabled` (null activeCues, no `cuechange`) and captions that
      // start enabled render blank until the user toggles them. Turning this off
      // stops hls.js from touching `video.textTracks` at all (it has no manifest
      // subtitles to render here anyway). A consumer can still override it.
      renderTextTracksNatively: false,
      // Phlix serves on-demand HLS by transcoding each segment ON REQUEST and only
      // sending the first byte once the whole segment is encoded — so a fragment's
      // time-to-first-byte equals its encode time. hls.js's stock 10s TTFB budget
      // abandons any segment that's merely slow under load and re-requests it,
      // which (before the server-side dedup/cap) piled on duplicate encodes and
      // cascaded into the "can't start playback right now" overlay. Give segments
      // a generous first-byte budget so a legitimately slow encode completes instead
      // of being abandoned. Retry counts match hls.js defaults. Consumers can still
      // override via opts.hlsConfig (spread below).
      fragLoadPolicy: {
        default: {
          maxTimeToFirstByteMs: 30_000,
          maxLoadTimeMs: 120_000,
          timeoutRetry: { maxNumRetry: 4, retryDelayMs: 0, maxRetryDelayMs: 0 },
          errorRetry: { maxNumRetry: 6, retryDelayMs: 1_000, maxRetryDelayMs: 8_000 },
        },
      },
      ...opts.hlsConfig,
      xhrSetup: (xhr: XMLHttpRequest) => {
        const token = opts.getToken?.();
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
      },
    });

    // Per-session persistence slot (phlix-ui-player-012): registered from
    // creation until released through THE single teardown path below. The
    // interval callback identity-checks the slot every tick, so a released
    // session can never persist its (post-destroy) estimate.
    const slot: HlsPersistenceSlot = { hls, interval: null };
    _persistenceSlots.add(slot);
    slot.interval = setInterval(() => _saveBandwidth(slot), 30_000);

    // phlix-ui-player-035: the handle's dead latch. Set FIRST — before the
    // idempotence early-return — so EVERY release path (explicit destroy() and
    // the fatal-error arm) flips it even when a re-fired error event re-enters.
    // Once set, the level/audio/source setters below refuse to touch the
    // instance: the fatal arm destroys hls.js but useHlsTranscode nulls its
    // handle only in cleanup, so a stale reference used to write straight into
    // a torn-down player.
    let dead = false;

    // THE single release path (explicit destroy() AND fatal-error routing):
    // persist the LIVE estimate, deregister the slot, clear its interval —
    // all before hls.destroy() zeroes the instance. The finding convicted the
    // fatal path skipping this: the zombie tick wrote the destroyed instance's
    // 0 and the next attach clamped that '0' into a 100 Kbps ABR seed.
    // Idempotent: the has-check de-doubles a re-fired error event.
    function releaseSession(): void {
      dead = true;
      if (!_persistenceSlots.has(slot)) {
        return;
      }
      invalidateTrackCaches();
      persistBandwidth(hls.bandwidthEstimate);
      _persistenceSlots.delete(slot);
      if (slot.interval !== null) {
        clearInterval(slot.interval);
      }
    }

    // S-player-007: the fatal ladder's session state. `dead` above is the only
    // other latch it consults.
    //   - `fatalNetworkRecoveries` counts CONSECUTIVE startLoad() recoveries
    //     (cleared by any forward progress: MANIFEST_PARSED / LEVEL_LOADED).
    //   - `authRemintSpent` is the one-shot credential-refresh gate, the MSE
    //     twin of the page's `remintAttempted` for a native element error.
    let fatalNetworkRecoveries = 0;
    let authRemintSpent = false;
    // S-player-007 r1 (MINOR-2): the round trip while it is still unsettled, so
    // a CONCURRENT auth fatal can ride it instead of taking the spent-gate
    // teardown. Cleared by the settle handlers, never by a progress event.
    let authRemintInFlight: Promise<unknown> | null = null;

    /**
     * S-player-007: the ladder's terminal arm — what EVERY fatal used to do.
     * Notify the consumer, then route through the same release destroy() uses
     * (phlix-ui-player-012: the interval and registration must never outlive
     * the instance) and tear the player down.
     */
    function escalateFatal(detail: string): void {
      opts.onError?.(detail);
      releaseSession();
      hls.destroy();
    }

    // phlix-ui-player-057: the levels/audioTracks getters below mapped a FRESH
    // array on every property access, and the consumers' re-publishing watchers
    // read them on each tick (~6s LEVEL_LOADED) — the constant identity churn
    // defeated every downstream memo. The mapped arrays are cached here and
    // invalidated on the real HLS events that can change those lists: a manifest
    // (re-)parse, a level-details load (bitrate/resolution merge), and session
    // release. Repeated reads between events return the SAME array identity.
    let levelsCache: HlsLevel[] | null = null;
    let audioTracksCache: HlsAudioTrack[] | null = null;
    function invalidateTrackCaches(): void {
      levelsCache = null;
      audioTracksCache = null;
    }

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      invalidateTrackCaches();
      // S-player-007: a (re-)parsed manifest is the proof the session is
      // healthy again, so the consecutive-fatal budget restarts. Without this
      // the ceiling would be per-SESSION, and a long watch that blips once an
      // hour would still spend its three recoveries and die on the fourth.
      fatalNetworkRecoveries = 0;
      opts.onReady?.();
    });
    hls.on(Hls.Events.ERROR, (_event: unknown, data: HlsErrorData) => {
      if (!data?.fatal) {
        return;
      }
      const detail = data.details ?? 'fatal hls error';
      // S-player-007 (findings ui-player-005 / ui-player-006): the ladder.
      // Before this, EVERY `data.fatal` was terminal — onError, then the same
      // release destroy() uses, then hls.destroy() — including the two classes
      // hls.js documents as RECOVERABLE:
      //  - a NETWORK_ERROR past the frag retry policy, whose prescribed cure is
      //    `hls.startLoad()` (a retry-threshold blip used to collapse a healthy
      //    session into the generic notice and lose live position);
      //  - a NETWORK_ERROR whose HTTP status is 401/403, which is what an
      //    EXPIRED bearer looks like on the MSE path. The `xhrSetup` above
      //    re-reads `getToken()` per request but nothing in the hls.js
      //    lifecycle ever REFRESHED the pair, so a session longer than the
      //    access-token TTL died unrecoverably while the native (Safari) path
      //    got the page's re-mint.
      // A MEDIA (or unknown-type) fatal keeps the old teardown VERBATIM:
      // `startLoad()` cannot fix a codec hls.js cannot demux, and re-seeking a
      // broken buffer is how a real failure hides behind a green console.
      //
      // Classification keys on `data.type`, hls.js's primary classifier, NEVER
      // on `details` alone — the same detail string can ride either arm, and an
      // event that names no type (a hand-built one) stays terminal, which is
      // what every pre-existing fatal pin in this module asserts.
      if (data.type === HLS_NETWORK_ERROR_TYPE) {
        const status = data.response?.code;
        if (status === 401 || status === 403) {
          // One credential refresh per attach. Spent, or no seam wired, means
          // the retry would carry the same dead token — escalate now rather
          // than guarantee a second failure.
          //
          // But a fatal that arrives while that round trip is STILL IN FLIGHT is
          // not a second expiry, it is the same one: hls.js fails a manifest and
          // a rendition playlist off a single expired bearer in one tick, so the
          // r1 measurement (PROBE-D: seamCalls=1 startLoads=0 destroyed=true)
          // shows the old order destroying the session BEFORE the refresh it had
          // just paid for could retry — the cure defeated by the burst it exists
          // to survive. Estate law for concurrent 401s says the opposite: while
          // the ONE refresh response is unsettled, ZERO protected retries fire
          // and all of them land after it settles (R6b,
          // src/api/cookieAuthFlow.test.ts:239). The single verdict below is
          // what decides for every fatal in the burst.
          if (authRemintInFlight) {
            return;
          }
          if (authRemintSpent || !opts.onAuthExpired) {
            escalateFatal(detail);
            return;
          }
          authRemintSpent = true;
          // The seam is async by nature (the refresh is a round trip) and a
          // throw is a failed refresh, never a licence to keep playing.
          authRemintInFlight = Promise.resolve()
            .then(() => opts.onAuthExpired?.())
            .then(
              (verdict) => {
                authRemintInFlight = null;
                // The session may have died during the round trip (an explicit
                // destroy(), or a later fatal that escalated): a released latch
                // means the caller already owns the failure, so the late verdict
                // must neither re-notify nor revive a torn-down player.
                if (dead) {
                  return;
                }
                // ONLY a literal `false` is a refusal. The published contract
                // sells "resolve `true` (or return void)" as the retry arm, and
                // the shape a caller writes by default —
                // `onAuthExpired: async () => { await refresh(); }` — resolves
                // `undefined` after genuinely rotating the pair. A truthiness
                // test here (`!verdict`) would escalate exactly that caller, so
                // the comparison is strict on purpose and pinned by name in
                // hls-playback.test.ts (r1 MAJOR-1).
                if (verdict === false) {
                  escalateFatal(detail);
                  return;
                }
                // Success: the NEXT request re-reads getToken() through
                // xhrSetup, so it carries the rotated token.
                hls.startLoad();
              },
              () => {
                authRemintInFlight = null;
                if (!dead) {
                  escalateFatal(detail);
                }
              },
            );
          return;
        }
        // An ordinary network fatal: bounded consecutive recoveries first.
        if (fatalNetworkRecoveries >= FATAL_NETWORK_RETRY_LIMIT) {
          escalateFatal(detail);
          return;
        }
        fatalNetworkRecoveries += 1;
        hls.startLoad();
        return;
      }
      escalateFatal(detail);
    });
    // LEVEL_LOADED fan-out for the handle's onLevelLoaded subscribers (the
    // composable's muxed-audio refresh tick). A copy-iteration keeps an
    // unsubscribe that runs DURING a notify from skipping a sibling listener.
    const levelLoadedListeners: Array<() => void> = [];
    hls.on(Hls.Events.LEVEL_LOADED, () => {
      invalidateTrackCaches();
      // S-player-007: a level's media playlist landing is forward progress on
      // the wire, so the consecutive-fatal budget restarts here too. A
      // segment-level recovery (fragLoadError → startLoad) never re-parses the
      // manifest, and a stream that IS loading levels is not a stream to tear
      // down for an old blip.
      fatalNetworkRecoveries = 0;
      for (const notify of [...levelLoadedListeners]) notify();
    });

    hls.loadSource(url);
    hls.attachMedia(video);

    return {
      destroy(): void {
        // Single release path: persists the live estimate (read BEFORE
        // hls.destroy()), deregisters the slot, clears its interval
        // (phlix-ui-player-012). Safe to call twice.
        releaseSession();
        try {
          hls.destroy();
        } catch {
          /* already torn down */
        }
      },
      // phlix-ui-player-057: memoized with the MANIFEST_PARSED/LEVEL_LOADED/
      // release invalidation above — stable identity between real events.
      get levels(): HlsLevel[] {
        if (levelsCache) return levelsCache;
        levelsCache = hls.levels.map((lvl, index) => ({
          index,
          height: lvl.height,
          width: lvl.width,
          bitrate: lvl.bitrate,
          name: lvl.name,
        }));
        return levelsCache;
      },
      getCurrentLevel(): number {
        return hls.currentLevel;
      },
      setCurrentLevel(index: number): boolean {
        if (dead) {
          return false; // phlix-ui-player-035: never write into a released instance
        }
        hls.currentLevel = index;
        return true;
      },
      setNextLevel(index: number): boolean {
        if (dead) {
          return false;
        }
        hls.nextLevel = index;
        return true;
      },
      get autoLevelEnabled(): boolean {
        return hls.autoLevelEnabled;
      },
      get bandwidthEstimate(): number {
        return hls.bandwidthEstimate;
      },
      onLevelSwitched(callback: (levelIndex: number) => void): () => void {
        const listener = (_event: unknown, data: { level: number }): void => callback(data.level);
        hls.on(Hls.Events.LEVEL_SWITCHED, listener);
        return (): void => hls.off(Hls.Events.LEVEL_SWITCHED, listener);
      },
      // phlix-ui-player-057: memoized with the MANIFEST_PARSED/LEVEL_LOADED/
      // release invalidation above — stable identity between real events.
      get audioTracks(): HlsAudioTrack[] {
        if (audioTracksCache) return audioTracksCache;
        audioTracksCache = (hls.audioTracks ?? []).map((t, index) => ({
          index,
          name: t.name ?? '',
          lang: t.lang ?? '',
          default: t.default ?? false,
          autoselect: t.autoselect ?? false,
        }));
        return audioTracksCache;
      },
      getCurrentAudioTrack(): number {
        return hls.audioTrack ?? -1;
      },
      setAudioTrack(index: number): boolean {
        if (dead) {
          return false;
        }
        hls.audioTrack = index;
        return true;
      },
      onAudioTrackSwitched(callback: (trackIndex: number) => void): () => void {
        const listener = (_event: unknown, data: { id: number }): void => callback(data.id);
        hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, listener);
        return (): void => hls.off(Hls.Events.AUDIO_TRACK_SWITCHED, listener);
      },
      onLevelLoaded(callback: () => void): () => void {
        levelLoadedListeners.push(callback);
        return (): void => {
          const at = levelLoadedListeners.indexOf(callback);
          if (at >= 0) levelLoadedListeners.splice(at, 1);
        };
      },
      hasAudio(): boolean {
        // A real rendition group answers unconditionally — the same signal the
        // audio menu already consumes. The muxed case is the codec declaration:
        // hls.js parses the manifest stream-inf `CODECS` attribute onto the
        // Level (its public `audioCodec`), and phlix's per-rung mini-master
        // ALWAYS declares CODECS — for a single-audio source it carries the
        // audio entry ('…,mp4a.40.2') with NO EXT-X-MEDIA group, which is
        // exactly the muxed shape this signal exists for. Manifests that
        // declare nothing stay unknowable → false → menu hidden (conservative;
        // LevelDetails exposes no audio codec in hls.js's public API).
        if ((hls.audioTracks?.length ?? 0) > 0) return true;
        return hls.levels.some((l) => codecStringCarriesAudio(l.audioCodec));
      },
      loadSource(newUrl: string): boolean {
        if (dead) {
          return false; // a released handle never re-points a destroyed player
        }
        hls.loadSource(newUrl);
        return true;
      },
    };
  }

  // Neither MSE (hls.js) nor native HLS is available in this browser.
  throw new Error('HLS is not supported in this browser');
}
