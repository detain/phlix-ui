/**
 * Client-side loudness-normalization stopgap (S-ui-once-40, finding
 * phlix-ui-once-049).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 *
 * THE GATE, DISCLOSED IN FULL. This plan row gates its server-side leg: the
 * preference must NOT flow into a server playback option before the transcode
 * ladder ships a real per-request `loudnorm` BS.1771 wire field — a toggle the
 * server ignores is exactly the once-019 dead-control class. Disk truth at
 * ship time: phlix-server's SV-3.3 loudnorm is an OPERATOR GLOBAL switch
 * (`config/ffmpeg.php` → `loudness.enabled`, default false) threaded via
 * TranscodeServicesProvider → TranscodeManager → FfmpegRunner re-encode paths;
 * neither server, hub, nor contracts carries a user-facing loudness field on
 * any request shape. The step's explicitly-recorded alternative therefore
 * ships: a `DynamicsCompressorNode` leveler inside the browser's audio graph.
 * The toggle is LIVE on this path — it verifiably changes what the player
 * outputs — rather than aspirational. It is an approximation: one compressor
 * stage evens the loudness jumps between catalog items; it is not two-pass
 * EBU R128 measurement, and the help copy says so. When the server wire field
 * lands, a follow-up swaps the emitted payload's `mode` to the server-backed
 * path; until then this module IS the feature.
 *
 * WHY LAZY-HIJACK (the silent-audio footgun, handled deliberately): creating
 * a `MediaElementAudioSourceNode` reroutes the element's audible output
 * through the AudioContext permanently for that element — on some engines the
 * native path cannot be restored afterwards. A user who never enables
 * normalization must therefore never have their element hijacked: the graph
 * is built on FIRST ENABLE only. A later enable→disable→enable cycle cannot
 * un-hijack, so disable is an honest BYPASS (source reconnected straight to
 * destination, compressor out of the loop) — a spec-defined passthrough, not
 * a silence trick.
 *
 * WHY THE ORIGIN GUARD: per the MediaElementAudioSourceNode contract, a
 * CROSS-ORIGIN media element without CORS taints the graph and its audio
 * comes out SILENT. Direct-play can legitimately point at another origin
 * (LAN-hosted streams from a widget shell, signed URLs from a different API
 * base), so `attach` refuses to hijack anything but `blob:` (hls.js MSE) or
 * same-origin media and reports the refusal via the status ref instead of
 * killing sound on a toggle meant to improve it.
 */
import { onScopeDispose, shallowRef, watch, type Ref } from 'vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';

/**
 * The playback-option payload the preference emits. It is the SINGLE source of
 * truth for what "normalization on" means, shaped so the eventual server-leg
 * swap only changes `mode`/`source` (asserted byte-exactly by
 * `useLoudnessNormalization.test.ts`).
 */
export interface LoudnessNormalizationOptions {
  /** Which engine realizes the preference. Client stopgap until the server
   *  `loudnorm` wire field lands; the server-leg follow-up flips this to a
   *  wire-backed mode and forwards the same numeric targets. */
  readonly mode: 'client-compressor';
  /** The payload's provenance — user preference, not a per-item server hint. */
  readonly source: 'preferences';
  /** DynamicsCompressor threshold in dBFS: program peaks above it are
   *  compressed; quiet items riding under it are lifted by the makeup gain. */
  readonly thresholdDb: number;
  /** Soft-knee width in dB around the threshold (easier onset than a hard knee). */
  readonly kneeDb: number;
  /** Steady-state compression ratio — 3:1 is leveler-gentle, not a limiter. */
  readonly ratio: number;
  /** Envelope attack in seconds — 10 ms ducks hot onsets without clipping them. */
  readonly attackSeconds: number;
  /** Envelope release in seconds — 250 ms recovers gain between phrases. */
  readonly releaseSeconds: number;
  /** Post-compressor makeup gain (linear). +2.6 dB recovers the loudness the
   *  compression takes from material that sat above the threshold. */
  readonly makeupGain: number;
}

/** The numeric targets (see the fields on {@link LoudnessNormalizationOptions}
 *  for what each one does and why this value). */
export const LOUDNESS_STOPGAP_PRESET: Omit<LoudnessNormalizationOptions, 'mode' | 'source'> = {
  thresholdDb: -18,
  kneeDb: 8,
  ratio: 3,
  attackSeconds: 0.01,
  releaseSeconds: 0.25,
  makeupGain: 1.35,
};

/**
 * Build the playback-option payload from the preference. Disabled → `null`:
 * no payload, no graph, no hijack — the element keeps its native output path.
 */
export function buildLoudnessNormalizationOptions(enabled: boolean): LoudnessNormalizationOptions | null {
  if (!enabled) return null;
  return { mode: 'client-compressor', source: 'preferences', ...LOUDNESS_STOPGAP_PRESET };
}

/** Observable outcome of the preference against the live element — kept as a
 *  ref so tests (and a later Settings disclosure) can read WHY a toggle is or
 *  is not doing something on this host instead of guessing. */
export type LoudnessStatus = 'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin';

// ---------------------------------------------------------------------------
// Minimal structural types over the Web-Audio surface we actually touch, so
// tests inject a recording fake and engines lacking any piece fail CLOSED
// (status 'unsupported') instead of throwing mid-playback.
// ---------------------------------------------------------------------------
interface AudioParamLike {
  value: number;
}
interface AudioNodeLike {
  connect(target: AudioNodeLike): void;
  disconnect(): void;
}
interface CompressorNodeLike extends AudioNodeLike {
  readonly threshold: AudioParamLike;
  readonly knee: AudioParamLike;
  readonly ratio: AudioParamLike;
  readonly attack: AudioParamLike;
  readonly release: AudioParamLike;
}
interface GainNodeLike extends AudioNodeLike {
  readonly gain: AudioParamLike;
}
export interface AudioContextLike extends AudioNodeLike {
  readonly destination: AudioNodeLike;
  createMediaElementSource(element: HTMLMediaElement): AudioNodeLike;
  createDynamicsCompressor(): CompressorNodeLike;
  createGain(): GainNodeLike;
  resume(): Promise<void> | void;
  close(): Promise<void> | void;
}

/** True only for media the Web-Audio hijack can feed without going silent:
 *  `blob:` (hls.js MSE playback — the common path) and same-origin URLs. An
 *  unparseable src (mid-load) or any foreign origin REFUSES. SSR-safe. */
export function loudnessMediaIsAttachable(src: string): boolean {
  if (src === '') return false;
  if (src.startsWith('blob:')) return true;
  if (typeof window === 'undefined') return false;
  try {
    return new URL(src, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}

/** Construct the ambient AudioContext when the host has one; null otherwise. */
function createContext(): AudioContextLike | null {
  if (typeof window === 'undefined') return null;
  const globals = window as unknown as {
    AudioContext?: new () => AudioContextLike;
    webkitAudioContext?: new () => AudioContextLike;
  };
  const Ctor = globals.AudioContext ?? globals.webkitAudioContext;
  if (typeof Ctor !== 'function') return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

/**
 * Owns one element's normalization graph. Created lazily on first enable and
 * kept for the element's lifetime (see the lazy-hijack note above); `setEnabled`
 * routes through the compressor or bypasses it; `dispose` unplugs everything.
 */
export interface LoudnessController {
  setEnabled(enabled: boolean): void;
  dispose(): void;
}

export function attachLoudnessNormalization(
  video: HTMLMediaElement,
  options: LoudnessNormalizationOptions,
  injectedContext?: AudioContextLike,
): LoudnessController | null {
  const context = injectedContext ?? createContext();
  if (context === null) return null;
  let source: AudioNodeLike;
  let compressor: CompressorNodeLike;
  let makeup: GainNodeLike;
  try {
    source = context.createMediaElementSource(video);
    compressor = context.createDynamicsCompressor();
    compressor.threshold.value = options.thresholdDb;
    compressor.knee.value = options.kneeDb;
    compressor.ratio.value = options.ratio;
    compressor.attack.value = options.attackSeconds;
    compressor.release.value = options.releaseSeconds;
    makeup = context.createGain();
    makeup.gain.value = options.makeupGain;
  } catch {
    // Half-built graph means the element may already be rerouted; unplug what
    // exists and drop the context rather than leave it feeding nowhere.
    try {
      void context.close();
    } catch {
      /* nothing further to release */
    }
    return null;
  }

  /** Re-wire the element's audio. `enabled` routes source→compressor→makeup→
   *  destination; disable is the honest BYPASS — a direct source→destination
   *  wire leaving the compressor chain idle (see the lazy-hijack note: the
   *  element cannot be un-hijacked, only re-routed). disconnect() on every
   *  stage first keeps enable/disable cycles idempotent. */
  const applyEnabled = (enabled: boolean) => {
    try {
      source.disconnect();
      compressor.disconnect();
      makeup.disconnect();
    } catch {
      /* not connected yet */
    }
    if (enabled) {
      source.connect(compressor);
      compressor.connect(makeup);
      makeup.connect(context.destination);
    } else {
      source.connect(context.destination);
    }
    void Promise.resolve(context.resume()).catch(() => {
      /* suspended until the next user gesture; the play listener retries */
    });
  };

  const onPlay = () => {
    void Promise.resolve(context.resume()).catch(() => {
      /* autoplay policy — the graph resumes when the host gesture allows */
    });
  };
  video.addEventListener('play', onPlay);

  applyEnabled(true);

  let disposed = false;
  return {
    setEnabled(enabled: boolean) {
      if (disposed) return;
      applyEnabled(enabled);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      video.removeEventListener('play', onPlay);
      try {
        source.disconnect();
        compressor.disconnect();
        makeup.disconnect();
        void context.close();
      } catch {
        /* already unplugged / closed */
      }
    },
  };
}

/**
 * The Player-side wiring: watch the preference + the video ref, lazily build
 * the controller on first enable, bypass/disable after that, dispose with the
 * component scope. Mounted once in `Player.vue`; safe standalone (no element →
 * status stays 'off', nothing is hijacked).
 */
export function useLoudnessNormalization(
  videoRef: Ref<HTMLVideoElement | null>,
): { readonly status: Ref<LoudnessStatus> } {
  const prefs = usePreferencesStore();
  const status = shallowRef<LoudnessStatus>('off');
  let controller: LoudnessController | null = null;
  let ownedElement: HTMLMediaElement | null = null;

  const sync = (element: HTMLVideoElement | null, enabled: boolean) => {
    if (controller !== null && element !== ownedElement) {
      controller.dispose();
      controller = null;
      ownedElement = null;
    }
    if (!enabled) {
      controller?.setEnabled(false);
      if (controller === null) status.value = 'off';
      else status.value = 'bypassed';
      return;
    }
    if (element === null) {
      status.value = 'off';
      return;
    }
    if (controller === null) {
      if (!loudnessMediaIsAttachable(element.src)) {
        status.value = 'refused-cross-origin';
        return;
      }
      const options = buildLoudnessNormalizationOptions(true);
      if (options === null) return;
      controller = attachLoudnessNormalization(element, options);
      if (controller === null) {
        status.value = 'unsupported';
        return;
      }
      ownedElement = element;
    } else {
      controller.setEnabled(true);
    }
    status.value = 'attached';
  };

  watch([videoRef, () => prefs.loudnessNormalization], ([element, enabled]) => sync(element, enabled === true), {
    immediate: true,
  });

  onScopeDispose(() => {
    controller?.dispose();
    controller = null;
    ownedElement = null;
  });

  return { status };
}
