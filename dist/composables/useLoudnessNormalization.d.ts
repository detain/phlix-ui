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
import { type Ref } from 'vue';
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
export declare const LOUDNESS_STOPGAP_PRESET: Omit<LoudnessNormalizationOptions, 'mode' | 'source'>;
/**
 * Build the playback-option payload from the preference. Disabled → `null`:
 * no payload, no graph, no hijack — the element keeps its native output path.
 */
export declare function buildLoudnessNormalizationOptions(enabled: boolean): LoudnessNormalizationOptions | null;
/** Observable outcome of the preference against the live element — kept as a
 *  ref so tests (and a later Settings disclosure) can read WHY a toggle is or
 *  is not doing something on this host instead of guessing. */
export type LoudnessStatus = 'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin';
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
export declare function loudnessMediaIsAttachable(src: string): boolean;
/**
 * Owns one element's normalization graph. Created lazily on first enable and
 * kept for the element's lifetime (see the lazy-hijack note above); `setEnabled`
 * routes through the compressor or bypasses it; `dispose` unplugs everything.
 */
export interface LoudnessController {
    setEnabled(enabled: boolean): void;
    dispose(): void;
}
export declare function attachLoudnessNormalization(video: HTMLMediaElement, options: LoudnessNormalizationOptions, injectedContext?: AudioContextLike): LoudnessController | null;
/**
 * The Player-side wiring: watch the preference + the video ref, lazily build
 * the controller on first enable, bypass/disable after that, dispose with the
 * component scope. Mounted once in `Player.vue`; safe standalone (no element →
 * status stays 'off', nothing is hijacked).
 */
export declare function useLoudnessNormalization(videoRef: Ref<HTMLVideoElement | null>): {
    readonly status: Ref<LoudnessStatus>;
};
export {};
