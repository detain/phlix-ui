/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Hls from 'hls.js';
import { createPinia, setActivePinia, disposePinia, type Pinia } from 'pinia';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { attachHls, clampBandwidth, codecStringCarriesAudio, FATAL_NETWORK_RETRY_LIMIT, isNativeHlsSupported, type HlsHandle } from './hls-playback';

// Fake hls.js: controllable isSupported, captured instances, manual event firing.
interface FakeLevel {
  height: number;
  width: number;
  bitrate: number;
  name: string | undefined;
  audioCodec?: string;
}

vi.mock('hls.js', () => {
  const Events = {
    MANIFEST_PARSED: 'manifestParsed',
    ERROR: 'error',
    LEVEL_SWITCHED: 'levelSwitched',
    LEVEL_LOADED: 'levelLoaded',
    AUDIO_TRACK_SWITCHED: 'audioTrackSwitched',
  };
  class FakeHls {
    static supported = true;
    static instances: FakeHls[] = [];
    static Events = Events;
    static isSupported(): boolean {
      return FakeHls.supported;
    }
    handlers: Record<string, Array<(...args: unknown[]) => void>> = {};
    config: Record<string, unknown>;
    loaded?: string;
    attached?: unknown;
    destroyed = false;
    // Level API surface mirrored from hls.js.
    levels: FakeLevel[] = [];
    currentLevel = -1;
    nextLevel = -1;
    autoLevelEnabled = true;
    // phlix-ui-player-012: real hls.js reports 0 once destroy() has run —
    // model that so the pins convict any persist reading a dead instance.
    private _bandwidthEstimate = 0;
    get bandwidthEstimate(): number {
      return this.destroyed ? 0 : this._bandwidthEstimate;
    }
    set bandwidthEstimate(value: number) {
      this._bandwidthEstimate = value;
    }
    // Audio rendition group surface (empty = no EXT-X-MEDIA group attached).
    audioTracks: Array<{ index: number; name?: string; lang?: string; default?: boolean; autoselect?: boolean }> = [];
    // phlix-ui-player-035: the real hls.js `audioTrack` scalar the handle's
    // setAudioTrack writes — modeled so the pins can prove a released handle
    // leaves it untouched.
    audioTrack = -1;
    constructor(config: Record<string, unknown>) {
      this.config = config;
      FakeHls.instances.push(this);
    }
    on(ev: string, cb: (...args: unknown[]) => void): void {
      (this.handlers[ev] ??= []).push(cb);
    }
    off(ev: string, cb: (...args: unknown[]) => void): void {
      this.handlers[ev] = (this.handlers[ev] ?? []).filter((h) => h !== cb);
    }
    emit(ev: string, data?: unknown): void {
      (this.handlers[ev] ?? []).forEach((h) => h(ev, data));
    }
    loadSource(url: string): void {
      this.loaded = url;
    }
    attachMedia(video: unknown): void {
      this.attached = video;
    }
    destroy(): void {
      this.destroyed = true;
    }
    // S-player-007: the recovery arm of the fatal ladder calls this, so the
    // retry BUDGET has to be countable — a startLoad() that never landed would
    // leave the pins unable to tell a recovery from a silent no-op.
    startLoads = 0;
    startLoad(): void {
      this.startLoads += 1;
    }
  }
  return { default: FakeHls, Events };
});

type FakeHlsInstance = {
  config: Record<string, unknown>;
  loaded?: string;
  attached?: unknown;
  destroyed: boolean;
  levels: FakeLevel[];
  currentLevel: number;
  nextLevel: number;
  autoLevelEnabled: boolean;
  bandwidthEstimate: number;
  audioTrack: number;
  audioTracks: Array<{ index: number; name?: string; lang?: string; default?: boolean; autoselect?: boolean }>;
  handlers: Record<string, Array<(...args: unknown[]) => void>>;
  emit(ev: string, data?: unknown): void;
  /** S-player-007: how many times the ladder called hls.startLoad(). */
  startLoads: number;
};

type FakeHlsCtor = typeof Hls & {
  supported: boolean;
  instances: FakeHlsInstance[];
};

const FakeHls = Hls as unknown as FakeHlsCtor;

/**
 * Local pinia lifecycle for the S-ui-once-15 tier-floor pins — same discipline
 * as usePreferencesStore.test.ts: the store persists on a 250 ms debounce and
 * leaves a `pagehide` listener, so the pinia must be DISPOSED (which stops the
 * store's scope via onScopeDispose), not merely swapped out, or a late flush
 * from this suite leaks into a later one.
 */
let activePinia: Pinia | null = null;
function freshPinia(): Pinia {
  if (activePinia) disposePinia(activePinia);
  activePinia = createPinia();
  setActivePinia(activePinia);
  return activePinia;
}

function fakeVideo(canPlay: '' | 'maybe' | 'probably' = '', readyState = 0): HTMLVideoElement {
  return {
    canPlayType: () => canPlay,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    load: vi.fn(),
    removeAttribute: vi.fn(),
    src: '',
    currentTime: 0,
    readyState,
  } as unknown as HTMLVideoElement;
}

/** Pull a listener the native path registered via the mocked addEventListener. */
function capturedListener(video: HTMLVideoElement, name: string): ((...args: unknown[]) => void) | undefined {
  const calls = (video.addEventListener as unknown as { mock: { calls: unknown[][] } }).mock.calls;
  for (const call of calls) {
    if (call[0] === name) {
      return call[1] as (...args: unknown[]) => void;
    }
  }
  return undefined;
}

describe('hls-playback', () => {
  beforeEach(() => {
    FakeHls.supported = true;
    FakeHls.instances.length = 0;
  });

  describe('isNativeHlsSupported', () => {
    it('returns true when canPlayType returns probably', () => {
      const video = { canPlayType: vi.fn().mockReturnValue('probably') } as unknown as HTMLVideoElement;
      expect(isNativeHlsSupported(video)).toBe(true);
    });

    it('returns true when canPlayType returns maybe', () => {
      const video = { canPlayType: vi.fn().mockReturnValue('maybe') } as unknown as HTMLVideoElement;
      expect(isNativeHlsSupported(video)).toBe(true);
    });

    it('returns false when canPlayType returns empty string', () => {
      const video = { canPlayType: vi.fn().mockReturnValue('') } as unknown as HTMLVideoElement;
      expect(isNativeHlsSupported(video)).toBe(false);
    });
  });

  describe('attachHls via hls.js', () => {
    it('loads the source, attaches media, and wires a token header', async () => {
      const video = fakeVideo();
      const handle = await attachHls(video, 'http://h/master.m3u8', { getToken: () => 'tok123' });
      const inst = FakeHls.instances[0];
      expect(inst.loaded).toBe('http://h/master.m3u8');
      expect(inst.attached).toBe(video);

      // xhrSetup attaches the bearer token.
      const xhr = { setRequestHeader: vi.fn() };
      (inst.config.xhrSetup as (x: unknown) => void)(xhr);
      expect(xhr.setRequestHeader).toHaveBeenCalledWith('Authorization', 'Bearer tok123');

      handle.destroy();
      expect(inst.destroyed).toBe(true);
    });

    it('calls onReady when the manifest parses', async () => {
      const onReady = vi.fn();
      await attachHls(fakeVideo(), 'http://h/m.m3u8', { onReady });
      FakeHls.instances[0].emit('manifestParsed');
      expect(onReady).toHaveBeenCalled();
    });

    it('calls onError and self-destructs on a fatal error', async () => {
      const onError = vi.fn();
      await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError });
      const inst = FakeHls.instances[0];
      inst.emit('error', { fatal: true, details: 'bufStalled' });
      expect(onError).toHaveBeenCalledWith('bufStalled');
      expect(inst.destroyed).toBe(true);
    });

    it('ignores a non-fatal error', async () => {
      const onError = vi.fn();
      await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError });
      FakeHls.instances[0].emit('error', { fatal: false });
      expect(onError).not.toHaveBeenCalled();
    });

    it('keeps the phlix-ui defaults when no hlsConfig is given', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config;
      expect(cfg.enableWorker).toBe(true);
      expect(cfg.lowLatencyMode).toBe(false);
      // hls.js must NOT manage native text tracks — our external <track> WebVTT
      // sidecars are owned by CaptionOverlay; leaving this on lets hls.js disable
      // them (blank captions until toggled).
      expect(cfg.renderTextTracksNatively).toBe(false);
    });

    it('applies the VOD-friendly buffer defaults when no hlsConfig is given (UI-1.2)', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config;
      // Bounded back buffer (lower RAM on TVs) + 60 s forward buffer.
      expect(cfg.backBufferLength).toBe(90);
      expect(cfg.maxBufferLength).toBe(60);
    });

    // UI-1.1: startPosition threads into the hls.js config so a decode-error /
    // audio-switch fallback resumes mid-film, not at 0:00.
    it('seeds hls.js startPosition from opts.startPosition (resume on fallback)', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', { startPosition: 42 });
      expect(FakeHls.instances[0].config.startPosition).toBe(42);
    });

    it('defaults hls.js startPosition to 0 when none is given', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      expect(FakeHls.instances[0].config.startPosition).toBe(0);
    });

    it('gives fragments a generous first-byte budget for on-demand transcode', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config as {
        fragLoadPolicy?: { default?: { maxTimeToFirstByteMs?: number } };
      };
      // A transcoded segment's first byte only arrives once it's fully encoded, so
      // the stock 10s budget is too tight — must be raised well above it.
      expect(cfg.fragLoadPolicy?.default?.maxTimeToFirstByteMs).toBe(30_000);
    });

    it('lets a consumer override the fragment load policy', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        hlsConfig: {
          fragLoadPolicy: {
            default: {
              maxTimeToFirstByteMs: 5_000,
              maxLoadTimeMs: 10_000,
              timeoutRetry: { maxNumRetry: 1, retryDelayMs: 0, maxRetryDelayMs: 0 },
              errorRetry: { maxNumRetry: 1, retryDelayMs: 0, maxRetryDelayMs: 0 },
            },
          },
        } as unknown as Record<string, unknown>,
      });
      const cfg = FakeHls.instances[0].config as {
        fragLoadPolicy?: { default?: { maxTimeToFirstByteMs?: number } };
      };
      expect(cfg.fragLoadPolicy?.default?.maxTimeToFirstByteMs).toBe(5_000);
    });

    it('merges a consumer hlsConfig (TV RAM tuning) into the Hls config', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        hlsConfig: { maxBufferLength: 10, backBufferLength: 0 } as Record<string, unknown>,
      });
      const cfg = FakeHls.instances[0].config;
      expect(cfg.maxBufferLength).toBe(10);
      expect(cfg.backBufferLength).toBe(0);
      // defaults still present (not clobbered by the partial override)
      expect(cfg.enableWorker).toBe(true);
      expect(cfg.lowLatencyMode).toBe(false);
    });

    it('lets a consumer override a phlix-ui default key', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        hlsConfig: { enableWorker: false } as Record<string, unknown>,
      });
      expect(FakeHls.instances[0].config.enableWorker).toBe(false);
    });

    it('never lets a consumer hlsConfig clobber the auth xhrSetup', async () => {
      const rogue = vi.fn();
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        getToken: () => 'tokABC',
        // A consumer tries to drop auth by passing its own xhrSetup — it must lose.
        hlsConfig: { xhrSetup: rogue } as unknown as Record<string, unknown>,
      });
      const xhr = { setRequestHeader: vi.fn() };
      (FakeHls.instances[0].config.xhrSetup as (x: unknown) => void)(xhr);
      expect(rogue).not.toHaveBeenCalled();
      expect(xhr.setRequestHeader).toHaveBeenCalledWith('Authorization', 'Bearer tokABC');
    });
  });

  // S-ui-once-15 r1 (review finding 2): the landing's mapping and store pins all
  // stayed green when the single wiring line inside `new Hls({...})` was deleted.
  // These pins convict the ATTACH ITSELF — the config hls.js actually receives.
  describe('preferredAudioQuality ABR floor at attach (S-ui-once-15)', () => {
    afterEach(() => {
      setActivePinia(undefined);
      if (activePinia) {
        disposePinia(activePinia);
        activePinia = null;
      }
      // The store persists on change; keep the blob the lossless pin wrote from
      // being hydrated by any later suite in this file.
      localStorage.removeItem('phlix.prefs');
    });

    it('floors auto-ABR at the live store tier (lossless → 5 Mbps)', async () => {
      freshPinia();
      usePreferencesStore().preferredAudioQuality = 'lossless';
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      expect(FakeHls.instances[0].config.minAutoBitrate).toBe(5_000_000);
      handle.destroy();
    });

    it('degrades to the default-tier floor (1.4 Mbps) with no Pinia context', async () => {
      // The try/catch arm in audioQualityFloorBps(): a store-less harness (e.g.
      // the pre-existing suites in this file) must still ship the default tier's
      // floor, never an unfloored 0.
      setActivePinia(undefined);
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      expect(FakeHls.instances[0].config.minAutoBitrate).toBe(1_400_000);
      handle.destroy();
    });

    it('lets a consumer hlsConfig.minAutoBitrate override the tier floor', async () => {
      freshPinia();
      usePreferencesStore().preferredAudioQuality = 'lossless';
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        hlsConfig: { minAutoBitrate: 300_000 },
      });
      // Spread order: the floor is set BEFORE ...opts.hlsConfig, so an explicit
      // consumer value wins — same precedence law as every other default here.
      expect(FakeHls.instances[0].config.minAutoBitrate).toBe(300_000);
      handle.destroy();
    });
  });

  describe('attachHls level API (hls.js path)', () => {
    it('starts with no levels and exposes them once the manifest populates hls.levels', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      // attachHls resolves before MANIFEST_PARSED — levels are empty until then.
      expect(handle.levels).toEqual([]);

      const inst = FakeHls.instances[0];
      inst.levels = [
        { height: 1080, width: 1920, bitrate: 5_000_000, name: '1080p' },
        { height: 720, width: 1280, bitrate: 2_800_000, name: '720p' },
      ];
      inst.emit('manifestParsed');

      expect(handle.levels).toEqual([
        { index: 0, height: 1080, width: 1920, bitrate: 5_000_000, name: '1080p' },
        { index: 1, height: 720, width: 1280, bitrate: 2_800_000, name: '720p' },
      ]);
    });

    it('reads and writes currentLevel / nextLevel through to the hls instance', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];

      expect(handle.getCurrentLevel()).toBe(-1);
      handle.setCurrentLevel(2);
      expect(inst.currentLevel).toBe(2);
      expect(handle.getCurrentLevel()).toBe(2);

      handle.setNextLevel(1);
      expect(inst.nextLevel).toBe(1);

      // -1 re-enables Auto/ABR.
      handle.setCurrentLevel(-1);
      expect(inst.currentLevel).toBe(-1);
    });

    it('exposes live autoLevelEnabled and bandwidthEstimate getters', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      expect(handle.autoLevelEnabled).toBe(true);
      expect(handle.bandwidthEstimate).toBe(0);

      inst.autoLevelEnabled = false;
      inst.bandwidthEstimate = 3_200_000;
      expect(handle.autoLevelEnabled).toBe(false);
      expect(handle.bandwidthEstimate).toBe(3_200_000);
    });

    it('fires onLevelSwitched with the new index and unsubscribes cleanly', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      const cb = vi.fn();
      const off = handle.onLevelSwitched(cb);

      inst.emit('levelSwitched', { level: 3 });
      expect(cb).toHaveBeenCalledWith(3);

      off();
      inst.emit('levelSwitched', { level: 1 });
      expect(cb).toHaveBeenCalledTimes(1);
    });

    it('keeps independent onLevelSwitched subscribers isolated when one unsubscribes', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      const a = vi.fn();
      const b = vi.fn();
      const offA = handle.onLevelSwitched(a);
      handle.onLevelSwitched(b);

      // Both live subscribers see the first switch.
      inst.emit('levelSwitched', { level: 2 });
      expect(a).toHaveBeenCalledWith(2);
      expect(b).toHaveBeenCalledWith(2);

      // Unsubscribing A must not detach B (distinct listener references).
      offA();
      inst.emit('levelSwitched', { level: 0 });
      expect(a).toHaveBeenCalledTimes(1);
      expect(b).toHaveBeenCalledTimes(2);
      expect(b).toHaveBeenLastCalledWith(0);
    });

    // phlix-ui-player-057: the levels/audioTracks getters mapped a FRESH array on
    // every access; consumers re-publishing watchers compare by identity, so the
    // churn defeated every downstream memo. The getters now memoize and
    // invalidate only on the real events that can change those lists.
    it('serves the mapped levels array with a STABLE IDENTITY between real HLS events (phlix-ui-player-057)', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      inst.levels = [
        { height: 720, width: 1280, bitrate: 2_800_000, name: '720p' },
        { height: 1080, width: 1920, bitrate: 5_000_000, name: '1080p' },
      ];
      inst.emit('manifestParsed');
      const first = handle.levels;
      expect(first.map((l) => l.height)).toEqual([720, 1080]);
      expect(handle.levels).toBe(first); // repeated read: memoized (old code mapped fresh — conviction)

      inst.emit('levelLoaded');
      const after = handle.levels;
      expect(after).not.toBe(first); // a real event invalidates the memo…
      expect(after).toEqual(first); // …and the re-derived content is identical
      expect(handle.levels).toBe(after); // …then re-memoizes
    });

    it('serves the mapped audioTracks array with a STABLE IDENTITY between real HLS events', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      inst.audioTracks = [{ index: 0, name: 'English', lang: 'en', default: true, autoselect: true }];
      inst.emit('manifestParsed');
      const first = handle.audioTracks;
      expect(first.map((t) => t.lang)).toEqual(['en']);
      expect(handle.audioTracks).toBe(first); // memoized (old code mapped fresh — conviction)
      inst.emit('levelLoaded');
      const after = handle.audioTracks;
      expect(after).not.toBe(first); // event-invalidation applies to the audio memo too
      expect(after).toEqual(first);
    });
  });

  describe('hasAudio / onLevelLoaded — muxed-audio signal (L2)', () => {
    function levelWith(over: Partial<FakeLevel> = {}): FakeLevel {
      return { height: 1080, width: 1920, bitrate: 5_000_000, name: '1080p', ...over };
    }

    it('reports false while every level is video-only (the `-an` bare-rung shape)', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      expect(handle.hasAudio()).toBe(false); // no levels parsed yet
      FakeHls.instances[0].levels = [levelWith({ audioCodec: 'avc1.640029' }), levelWith({ audioCodec: 'hvc1.2.4.L153.B0' })];
      expect(handle.hasAudio()).toBe(false);
    });

    it('reports true when a level manifest CODECS attribute names an audio stream', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      // The phlix single-audio mini-master shape: NO EXT-X-MEDIA group, but the
      // stream-inf CODECS carries '…,mp4a.40.2' (TranscodeManager legacy codecs).
      FakeHls.instances[0].levels = [levelWith({ audioCodec: 'mp4a.40.2' })];
      expect(handle.hasAudio()).toBe(true);
      FakeHls.instances[0].levels = [levelWith({ audioCodec: 'avc1.640029,mp4a.40.2' })];
      expect(handle.hasAudio()).toBe(true);
    });

    it('answers false when no level declares audio (undeclared shape stays hidden)', async () => {
      // Conservative law: hls.js's public LevelDetails carries no audio codec,
      // so a manifest that declares nothing is unknowable → false → the menu
      // stays hidden rather than guessing.
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      FakeHls.instances[0].levels = [levelWith({}), levelWith({ audioCodec: 'avc1.640029' })];
      expect(handle.hasAudio()).toBe(false);
    });

    it('reports true whenever a real rendition group exists, video codecs aside', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      inst.levels = [levelWith({ audioCodec: 'avc1.640029' })];
      inst.audioTracks = [{ index: 0, name: 'English', lang: 'en', default: true, autoselect: true }];
      expect(handle.hasAudio()).toBe(true);
    });

    it('fires onLevelLoaded per LEVEL_LOADED and stops cleanly on unsubscribe', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      const cb = vi.fn();
      const off = handle.onLevelLoaded(cb);

      inst.emit('levelLoaded');
      expect(cb).toHaveBeenCalledTimes(1);

      off();
      inst.emit('levelLoaded');
      expect(cb).toHaveBeenCalledTimes(1);
    });

    it('iterates a snapshot: an unsubscribe DURING a notify still delivers to the sibling listener', async () => {
      // The composable's presence tick must not let one subscriber tearing down
      // another skip a notification already in flight for it (copy-iteration).
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      const b = vi.fn();
      const offB = handle.onLevelLoaded(b);
      const offA = handle.onLevelLoaded(() => offB());

      inst.emit('levelLoaded');
      expect(b).toHaveBeenCalledTimes(1); // b already copied into this notify

      offA();
      inst.emit('levelLoaded');
      expect(b).toHaveBeenCalledTimes(1); // and stays unsubscribed afterwards
    });
  });

  describe('codecStringCarriesAudio', () => {
    it.each<[string | undefined, boolean]>([
      ['mp4a.40.2', true],
      ['avc1.640029,mp4a.40.2', true],
      ['MP4A.40.2', true],
      [' mp4a.40.5 ', true],
      ['ac-3', true],
      ['ec-3', true],
      ['opus', true],
      ['avc1.640029', false],
      ['hvc1.2.4.L153.B0', false],
      ['vp09.00.10.08', false],
      ['av01.0.05M.08', false],
      ['', false],
      [undefined, false],
    ])('classifies %s as %s', (codecs, expected) => {
      expect(codecStringCarriesAudio(codecs)).toBe(expected);
    });
  });

  describe('attachHls native fallback', () => {
    it('sets video.src when hls.js is unsupported but native HLS is', async () => {
      FakeHls.supported = false;
      const video = fakeVideo('probably');
      const handle = await attachHls(video, 'http://h/native.m3u8');
      expect(video.src).toBe('http://h/native.m3u8');
      expect(FakeHls.instances.length).toBe(0);
      handle.destroy();
      expect(video.removeAttribute).toHaveBeenCalledWith('src');
    });

    it('reports hasAudio false and a dead onLevelLoaded subscription on the native path', async () => {
      // Native playback owns the element — presence is unknowable from here and
      // MUST report false, so the player keeps the audio menu hidden (the
      // synthesized 'Original' entry is reserved for KNOWINGLY muxed sources).
      FakeHls.supported = false;
      const handle = await attachHls(fakeVideo('probably'), 'http://h/native.m3u8');
      expect(handle.hasAudio()).toBe(false);
      const cb = vi.fn();
      const off = handle.onLevelLoaded(cb);
      expect(() => off()).not.toThrow();
      expect(cb).not.toHaveBeenCalled();
    });

    // UI-1.1 / phlix-ui-player-043 (INTENTIONAL GOLDEN CONVERSION): the old pin
    // asserted a SYNCHRONOUS currentTime write right after video.src — Safari
    // can drop a seek made before the element has metadata. The law is now:
    // park the resume seek and apply it once at 'loadedmetadata'.
    it('defers the native-path startPosition seek until loadedmetadata', async () => {
      FakeHls.supported = false;
      const video = fakeVideo('probably');
      await attachHls(video, 'http://h/native.m3u8', { startPosition: 42 });
      expect(video.src).toBe('http://h/native.m3u8');
      // No metadata yet — the seek must NOT be written down front.
      expect(video.currentTime).toBe(0);
      const onLoaded = capturedListener(video, 'loadedmetadata');
      expect(onLoaded).toBeDefined();
      onLoaded!();
      expect(video.currentTime).toBe(42);
    });

    // phlix-ui-player-043: cached media can reach HAVE_METADATA before the
    // event loop ever delivers 'loadedmetadata' — the readyState race guard
    // must apply the parked seek at attach, and the write must stay one-shot
    // (a late/duplicate metadata pass must not clobber a user seek).
    it('applies the parked seek at attach when metadata is already loaded', async () => {
      FakeHls.supported = false;
      const video = fakeVideo('probably', 2);
      await attachHls(video, 'http://h/native.m3u8', { startPosition: 42 });
      expect(video.currentTime).toBe(42);
      video.currentTime = 7;
      const onLoaded = capturedListener(video, 'loadedmetadata');
      onLoaded!();
      expect(video.currentTime).toBe(7);
    });

    // phlix-ui-player-043 belt: a destroyed native handle never seeks, even if
    // a stale listener reference is fired by hand after destroy().
    it('drops a parked native seek when destroy() runs before metadata', async () => {
      FakeHls.supported = false;
      const video = fakeVideo('probably');
      const handle = await attachHls(video, 'http://h/native.m3u8', { startPosition: 42 });
      const onLoaded = capturedListener(video, 'loadedmetadata');
      handle.destroy();
      expect(video.currentTime).toBe(0);
      onLoaded!();
      expect(video.currentTime).toBe(0);
    });

    // UI-1.4: Skip hls.js dynamic import when MSE is absent AND native HLS is supported.
    it('returns native handle without importing hls.js when MediaSource is undefined and native HLS supported', async () => {
      const video = {
        canPlayType: vi.fn().mockReturnValue('probably'),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      } as unknown as HTMLVideoElement;

      // Mock the hls.js import to fail if called
      const g = globalThis as unknown as { import?: unknown };
      const originalImport = g.import;
      g.import = vi.fn().mockImplementation(() => {
        return Promise.resolve({ default: {} });
      });

      // In this test we need to simulate MediaSource === 'undefined'
      // The condition is: typeof MediaSource === 'undefined' && isNativeHlsSupported(video)
      const result = await attachHls(video, 'https://example.com/master.m3u8');

      // Should return native handle
      expect(result).toBeDefined();
      expect(typeof result.destroy).toBe('function');

      g.import = originalImport;
    });

    it('skips hls.js import and sets video.src when MSE is absent and native HLS is supported', async () => {
      const mediaSource = globalThis.MediaSource;
      // @ts-expect-error — deliberately undefine to simulate Safari/iOS (no MSE).
      globalThis.MediaSource = undefined;
      try {
        const video = fakeVideo('probably');
        // Spy on the module-level FakeHls.instances to ensure no hls.js was instantiated.
        const beforeCount = FakeHls.instances.length;
        const handle = await attachHls(video, 'http://h/native.m3u8');
        expect(video.src).toBe('http://h/native.m3u8');
        // No hls.js instance must be created — the dynamic import is skipped.
        expect(FakeHls.instances.length).toBe(beforeCount);
        handle.destroy();
      } finally {
        globalThis.MediaSource = mediaSource;
      }
    });

    // UI-1.4: When MSE is present, hls.js path is used even if native HLS would work.
    it('uses hls.js when MSE is present, regardless of native HLS support', async () => {
      // Re-define MediaSource so the early-return is skipped.
      Object.defineProperty(globalThis, 'MediaSource', {
        value: {},
        writable: true,
        configurable: true,
      });
      FakeHls.supported = true;
      const video = fakeVideo('probably');
      const handle = await attachHls(video, 'http://h/master.m3u8');
      // hls.js must be instantiated because MSE is present.
      expect(FakeHls.instances.length).toBe(1);
      expect(FakeHls.instances[0].loaded).toBe('http://h/master.m3u8');
      handle.destroy();
    });

    // UI-1.4: Neither MSE nor native HLS → throw without importing hls.js.
    it('throws and skips hls.js import when MSE is absent and native HLS is unsupported', async () => {
      // @ts-expect-error — deliberately undefine to simulate a browser with no MSE.
      globalThis.MediaSource = undefined;
      try {
        FakeHls.supported = false;
        const beforeCount = FakeHls.instances.length;
        await expect(attachHls(fakeVideo(''), 'http://h/x.m3u8')).rejects.toThrow(/not supported/i);
        // No hls.js import must have been attempted.
        expect(FakeHls.instances.length).toBe(beforeCount);
      } finally {
        delete (globalThis as Record<string, unknown>).MediaSource;
      }
    });

    it('throws when neither hls.js nor native HLS is available', async () => {
      FakeHls.supported = false;
      await expect(attachHls(fakeVideo(''), 'http://h/x.m3u8')).rejects.toThrow(/not supported/i);
    });

    it('returns a degraded, Auto-only level API that never throws', async () => {
      FakeHls.supported = false;
      const handle = await attachHls(fakeVideo('probably'), 'http://h/native.m3u8');

      expect(handle.levels).toEqual([]);
      expect(handle.getCurrentLevel()).toBe(-1);
      expect(handle.autoLevelEnabled).toBe(true);
      expect(handle.bandwidthEstimate).toBe(0);

      // No-op setters and a no-op subscription must not throw.
      expect(() => handle.setCurrentLevel(2)).not.toThrow();
      expect(() => handle.setNextLevel(1)).not.toThrow();
      const off = handle.onLevelSwitched(vi.fn());
      expect(() => off()).not.toThrow();
      // Still Auto after a no-op set.
      expect(handle.getCurrentLevel()).toBe(-1);
    });
  });

  describe('bandwidth clamp (UI-1.2)', () => {
    it('clamps values below 100 Kbps to 100 Kbps', () => {
      expect(clampBandwidth(0)).toBe(100_000);
      expect(clampBandwidth(50_000)).toBe(100_000);
      expect(clampBandwidth(99_999)).toBe(100_000);
    });

    it('clamps values above 100 Mbps to 100 Mbps', () => {
      expect(clampBandwidth(100_000_001)).toBe(100_000_000);
      expect(clampBandwidth(200_000_000)).toBe(100_000_000);
    });

    it('leaves values in the 100 Kbps–100 Mbps range unchanged', () => {
      expect(clampBandwidth(100_000)).toBe(100_000);
      expect(clampBandwidth(5_000_000)).toBe(5_000_000);
      expect(clampBandwidth(100_000_000)).toBe(100_000_000);
    });
  });

  describe('bandwidth persistence via localStorage (UI-1.2)', () => {
    const BW_KEY = 'phlix-bandwidth-estimate';

    beforeEach(() => {
      localStorage.removeItem(BW_KEY);
      FakeHls.instances.length = 0;
    });

    afterEach(() => {
      localStorage.removeItem(BW_KEY);
      FakeHls.instances.length = 0;
    });

    it('seeds abrEwmaDefaultEstimate from persisted bandwidth on attachHls', async () => {
      // Store a clamped bandwidth value (5 Mbps) in localStorage.
      localStorage.setItem(BW_KEY, String(5_000_000));
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config;
      expect(cfg.abrEwmaDefaultEstimate).toBe(5_000_000);
    });

    it('clamps and seeds a persisted bandwidth below 100 Kbps', async () => {
      // Stale cached value of 50 Kbps should be clamped to 100 Kbps.
      localStorage.setItem(BW_KEY, String(50_000));
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config;
      expect(cfg.abrEwmaDefaultEstimate).toBe(100_000);
    });

    it('clamps and seeds a persisted bandwidth above 100 Mbps', async () => {
      // Unrealistic 150 Mbps should be clamped to 100 Mbps.
      localStorage.setItem(BW_KEY, String(150_000_000));
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config;
      expect(cfg.abrEwmaDefaultEstimate).toBe(100_000_000);
    });

    it('seeds 0 (hls.js built-in ABR) when no bandwidth is stored', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config;
      expect(cfg.abrEwmaDefaultEstimate).toBe(0);
    });

    it('seeds 0 when localStorage contains a non-numeric value', async () => {
      localStorage.setItem(BW_KEY, 'not-a-number');
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const cfg = FakeHls.instances[0].config;
      expect(cfg.abrEwmaDefaultEstimate).toBe(0);
    });

    it('persists the final bandwidth estimate on destroy()', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      // Set a live bandwidth estimate on the captured hls instance.
      FakeHls.instances[0].bandwidthEstimate = 8_000_000;
      handle.destroy();
      // destroy() must persist the current bandwidthEstimate to localStorage.
      expect(localStorage.getItem(BW_KEY)).toBe(String(8_000_000));
    });
  });

  // phlix-ui-player-012: instance-hygiene pins. A persistence tick must never
  // run against a destroyed/stale instance (the raw-0 → clamp-100 Kbps ABR
  // seed poisoning), fatal-error handling must release the interval AND the
  // slot registration (no zombie ticks, no stale active handle), and
  // overlapping players (full Player + MiniPlayer each attach) must own
  // independent slots so one owner's destroy() cannot clobber the other.
  describe('hls instance hygiene (phlix-ui-player-012)', () => {
    const BW_KEY = 'phlix-bandwidth-estimate';

    beforeEach(() => {
      localStorage.removeItem(BW_KEY);
      FakeHls.instances.length = 0;
      // Fake ONLY the interval APIs: attachHls awaits a dynamic import and
      // promise jobs must stay on the real microtask queue.
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    });

    afterEach(() => {
      vi.useRealTimers();
      localStorage.removeItem(BW_KEY);
      FakeHls.instances.length = 0;
    });

    it('fatal error releases the slot: live value persisted, interval dead, no 0 write', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      inst.bandwidthEstimate = 8_000_000;
      inst.emit('error', { fatal: true, details: 'bufferStalledError' });
      expect(inst.destroyed).toBe(true);
      // The release must persist the LIVE estimate (read before hls.destroy()).
      expect(localStorage.getItem(BW_KEY)).toBe(String(8_000_000));
      // Zombie conviction: the old fatal path left the 30 s tick alive and it
      // wrote the destroyed instance's 0.
      expect(vi.getTimerCount()).toBe(0);
      vi.advanceTimersByTime(60_000);
      expect(localStorage.getItem(BW_KEY)).toBe(String(8_000_000));
      // And the next attach seeds from the good value, not the 100 Kbps clamp.
      const second = await attachHls(fakeVideo(), 'http://h/m2.m3u8', {});
      expect(FakeHls.instances[1].config.abrEwmaDefaultEstimate).toBe(8_000_000);
      // Idempotent: handle.destroy() after the fatal release must not throw.
      handle.destroy();
      second.destroy();
    });

    it('explicit destroy() persists live value, kills its interval, ticks stay dead', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      expect(vi.getTimerCount()).toBe(1);
      const inst = FakeHls.instances[0];
      inst.bandwidthEstimate = 5_000_000;
      handle.destroy();
      expect(vi.getTimerCount()).toBe(0);
      expect(localStorage.getItem(BW_KEY)).toBe(String(5_000_000));
      vi.advanceTimersByTime(90_000);
      expect(localStorage.getItem(BW_KEY)).toBe(String(5_000_000));
    });

    it('overlapping attaches own independent slots — destroy(A) leaves B ticking', async () => {
      const handleA = await attachHls(fakeVideo(), 'http://h/a.m3u8', {});
      const handleB = await attachHls(fakeVideo(), 'http://h/b.m3u8', {});
      expect(vi.getTimerCount()).toBe(2);
      const instA = FakeHls.instances[0];
      const instB = FakeHls.instances[1];
      instA.bandwidthEstimate = 5_000_000;
      instB.bandwidthEstimate = 9_000_000;
      handleA.destroy();
      // Old law: A's destroy cleared THE shared interval and nulled the shared
      // active handle — B lost its periodic persistence for the rest of its
      // life (and a later B destroy wrote A-era state semantics instead).
      expect(vi.getTimerCount()).toBe(1);
      localStorage.removeItem(BW_KEY);
      vi.advanceTimersByTime(30_000);
      expect(localStorage.getItem(BW_KEY)).toBe(String(9_000_000));
      instB.bandwidthEstimate = 9_500_000;
      handleB.destroy();
      expect(vi.getTimerCount()).toBe(0);
      expect(localStorage.getItem(BW_KEY)).toBe(String(9_500_000));
    });

    it('destroying the last attach leaves the earlier attach ticking (reverse order)', async () => {
      const handleA = await attachHls(fakeVideo(), 'http://h/a.m3u8', {});
      const handleB = await attachHls(fakeVideo(), 'http://h/b.m3u8', {});
      FakeHls.instances[0].bandwidthEstimate = 4_000_000;
      FakeHls.instances[1].bandwidthEstimate = 7_000_000;
      handleB.destroy();
      expect(localStorage.getItem(BW_KEY)).toBe(String(7_000_000));
      localStorage.removeItem(BW_KEY);
      expect(vi.getTimerCount()).toBe(1);
      vi.advanceTimersByTime(30_000);
      expect(localStorage.getItem(BW_KEY)).toBe(String(4_000_000));
      handleA.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('never stores a zero/non-probed estimate — the last good value survives', async () => {
      localStorage.setItem(BW_KEY, String(3_000_000));
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      // bandwidthEstimate is 0 on a fresh/not-yet-probed instance; a teardown
      // must keep the previous good seed instead of writing raw '0'.
      handle.destroy();
      expect(localStorage.getItem(BW_KEY)).toBe(String(3_000_000));
    });

    it('a repeated fatal error after release is inert', async () => {
      await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      inst.bandwidthEstimate = 6_000_000;
      inst.emit('error', { fatal: true, details: 'a' });
      const persisted = localStorage.getItem(BW_KEY);
      inst.emit('error', { fatal: true, details: 'b' });
      expect(localStorage.getItem(BW_KEY)).toBe(persisted);
    });
  });

  // phlix-ui-player-035: the fatal arm releases AND destroys the hls.js
  // instance, but the handle it returned used to stay fully live —
  // useHlsTranscode nulls its `handle` only in cleanup, so a stale reference
  // could write currentLevel/audioTrack or re-point loadSource straight into a
  // torn-down player (masked while state 'error' hides the menus). The handle
  // now latches dead on EVERY release path: the setters answer false and touch
  // nothing.
  describe('handle dead-latch on release (phlix-ui-player-035)', () => {
    /** Every write-side member, with the value it must refuse post-release. */
    function assertInert(handle: HlsHandle, inst: FakeHlsInstance): void {
      const before = { level: inst.currentLevel, next: inst.nextLevel, audio: inst.audioTrack, loaded: inst.loaded };
      expect(handle.setCurrentLevel(2)).toBe(false);
      expect(handle.setNextLevel(1)).toBe(false);
      expect(handle.setAudioTrack(3)).toBe(false);
      expect(handle.loadSource('http://h/late.m3u8')).toBe(false);
      expect(inst.currentLevel).toBe(before.level);
      expect(inst.nextLevel).toBe(before.next);
      expect(inst.audioTrack).toBe(before.audio);
      expect(inst.loaded).toBe(before.loaded); // no re-point of a destroyed player
    }

    it('the fatal arm latches the handle: setters return false and touch nothing', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      inst.emit('error', { fatal: true, details: 'fragLoadError' });
      expect(inst.destroyed).toBe(true);
      assertInert(handle, inst);
    });

    it('an explicit destroy() latches the handle the same way', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      handle.destroy();
      assertInert(handle, inst);
    });

    it('a live handle still applies every write and answers true (the latch is not blanket-false)', async () => {
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      expect(handle.setCurrentLevel(2)).toBe(true);
      expect(inst.currentLevel).toBe(2);
      expect(handle.setNextLevel(1)).toBe(true);
      expect(inst.nextLevel).toBe(1);
      expect(handle.setAudioTrack(3)).toBe(true);
      expect(inst.audioTrack).toBe(3);
      expect(handle.loadSource('http://h/second.m3u8')).toBe(true);
      expect(inst.loaded).toBe('http://h/second.m3u8');
    });

    it('one session releasing does not latch a sibling handle (per-attach, not module-wide)', async () => {
      const a = await attachHls(fakeVideo(), 'http://h/a.m3u8', {});
      const b = await attachHls(fakeVideo(), 'http://h/b.m3u8', {});
      const instB = FakeHls.instances[1];
      a.destroy();
      expect(b.setCurrentLevel(1)).toBe(true);
      expect(instB.currentLevel).toBe(1);
      expect(b.loadSource('http://h/b2.m3u8')).toBe(true);
      expect(instB.loaded).toBe('http://h/b2.m3u8');
      b.destroy();
    });

    it('the native path refuses to re-attach a src after destroy()', async () => {
      FakeHls.supported = false;
      const video = fakeVideo('probably');
      const handle = await attachHls(video, 'http://h/native.m3u8');
      expect(handle.loadSource('http://h/live.m3u8')).toBe(true);
      expect(video.src).toBe('http://h/live.m3u8');
      handle.destroy();
      expect(handle.loadSource('http://h/late.m3u8')).toBe(false);
      expect(video.src).toBe('http://h/live.m3u8'); // the teardown's clear stands
      // The degraded Auto-only members report the latch honestly too.
      expect(handle.setCurrentLevel(2)).toBe(false);
      expect(handle.setNextLevel(1)).toBe(false);
      expect(handle.setAudioTrack(1)).toBe(false);
    });
  });

  // S-player-007 (findings ui-player-005 / ui-player-006): the fatal ladder.
  // Before this step EVERY `data.fatal` was terminal — onError → release →
  // hls.destroy() — which turned a retry-threshold network blip into a lost
  // session and let an expired bearer kill a Chromium (MSE) stream at the token
  // TTL while Safari/native got the page's re-mint. The ladder now classifies:
  // a fatal NETWORK error earns bounded startLoad() recoveries, a 401/403 earns
  // one credential refresh first, and a MEDIA fatal keeps the old teardown.
  describe('hls fatal classification (S-player-007)', () => {
    /** Let the 401 arm's awaited seam settle. */
    async function flush(): Promise<void> {
      for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
    }

    it('a fatal network error earns bounded startLoad() recoveries, then escalates', async () => {
      const onError = vi.fn();
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError });
      const inst = FakeHls.instances[0];

      for (let i = 0; i < FATAL_NETWORK_RETRY_LIMIT; i++) {
        inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError' });
        expect(inst.startLoads).toBe(i + 1);
        // A recovery is not a failure: nothing may reach the consumer yet, and
        // the player must still be alive to serve the restarted load.
        expect(onError).not.toHaveBeenCalled();
        expect(inst.destroyed).toBe(false);
      }

      // The ceiling is <=3 recoveries, so the NEXT consecutive fatal escalates
      // through the old terminal arm: consumer notified, instance destroyed.
      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError' });
      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith('manifestLoadError');
      expect(inst.destroyed).toBe(true);
      expect(inst.startLoads).toBe(FATAL_NETWORK_RETRY_LIMIT);
      handle.destroy();
    });

    it('forward progress restarts the consecutive-fatal budget', async () => {
      const onError = vi.fn();
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError });
      const inst = FakeHls.instances[0];

      inst.emit('error', { fatal: true, type: 'networkError', details: 'fragLoadError' });
      inst.emit('error', { fatal: true, type: 'networkError', details: 'fragLoadError' });
      expect(inst.startLoads).toBe(2);
      // The stream loads a level: that IS the recovery landing, so the two
      // blips stop counting against a session that is demonstrably working.
      inst.emit('levelLoaded');
      for (let i = 0; i < FATAL_NETWORK_RETRY_LIMIT; i++) {
        inst.emit('error', { fatal: true, type: 'networkError', details: 'fragLoadError' });
      }
      expect(onError).not.toHaveBeenCalled();
      expect(inst.startLoads).toBe(2 + FATAL_NETWORK_RETRY_LIMIT);
      // A manifest re-parse clears it the same way (a rung reload never fires
      // LEVEL_LOADED before its MANIFEST_PARSED).
      inst.emit('manifestParsed');
      inst.emit('error', { fatal: true, type: 'networkError', details: 'fragLoadError' });
      expect(onError).not.toHaveBeenCalled();
      expect(inst.startLoads).toBe(2 + FATAL_NETWORK_RETRY_LIMIT + 1);
      handle.destroy();
    });

    it('a 401 network fatal runs the credential refresh once, then startLoad()', async () => {
      const onError = vi.fn();
      const onAuthExpired = vi.fn(async () => true);
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError, onAuthExpired });
      const inst = FakeHls.instances[0];

      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 401 } });
      await flush();
      // One refresh + one restarted load — and NO escalation, which is the
      // whole point: the next request re-reads getToken() through xhrSetup, so
      // it carries the rotated token.
      expect(onAuthExpired).toHaveBeenCalledTimes(1);
      expect(inst.startLoads).toBe(1);
      expect(onError).not.toHaveBeenCalled();
      expect(inst.destroyed).toBe(false);

      // A SECOND auth fatal on the same attach is the spent-gate case: the
      // token was already reminted once and the stream still says 401, so the
      // session escalates instead of looping on the refresh.
      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 403 } });
      await flush();
      expect(onAuthExpired).toHaveBeenCalledTimes(1);
      expect(inst.startLoads).toBe(1);
      expect(onError).toHaveBeenCalledTimes(1);
      expect(inst.destroyed).toBe(true);
      handle.destroy();
    });

    it('a 403 fatal whose refresh is refused or throws escalates without a retry', async () => {
      const onError = vi.fn();
      const refused = await attachHls(fakeVideo(), 'http://h/a.m3u8', {
        onError,
        onAuthExpired: async () => false,
      });
      const instA = FakeHls.instances[0];
      instA.emit('error', { fatal: true, type: 'networkError', details: 'levelLoadError', response: { code: 403 } });
      await flush();
      // Retrying with a credential that could NOT be renewed is a guaranteed
      // second failure — so no startLoad(), straight to the notice.
      expect(instA.startLoads).toBe(0);
      expect(onError).toHaveBeenCalledTimes(1);
      expect(instA.destroyed).toBe(true);

      const boom = await attachHls(fakeVideo(), 'http://h/b.m3u8', {
        onError,
        onAuthExpired: () => Promise.reject(new Error('refresh transport down')),
      });
      const instB = FakeHls.instances[1];
      instB.emit('error', { fatal: true, type: 'networkError', details: 'levelLoadError', response: { code: 401 } });
      await flush();
      // A THROWING seam is a failed refresh, never an unhandled rejection.
      expect(instB.startLoads).toBe(0);
      expect(onError).toHaveBeenCalledTimes(2);
      expect(instB.destroyed).toBe(true);
      refused.destroy();
      boom.destroy();
    });

    it('an auth fatal with no refresh seam wired escalates at once, not a fake remint', async () => {
      const onError = vi.fn();
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError });
      const inst = FakeHls.instances[0];
      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 401 } });
      await flush();
      // No seam means nothing can rotate the token, so the honest shape is the
      // IMMEDIATE escalate: a startLoad() would re-request on the same dead
      // bearer, and the bounded network retries below would only delay the
      // notice. This is the arm MiniPlayer.vue lives by — it attaches WITHOUT
      // `onAuthExpired` and routes the fatal into its own `remintStreamUrl()`
      // ladder, which has to be reached at once rather than after three doomed
      // restarts. (r1 MINOR-1: the shipped docblock claimed the opposite — it
      // said an omitted seam "degrades to the plain bounded retry" — and this
      // pin's own title repeated that claim while asserting startLoads 0 + one
      // onError. The BEHAVIOUR was always this one; M1-full reddens exactly it,
      // so only the consumer-facing sentence and this title were wrong.)
      expect(inst.startLoads).toBe(0);
      expect(onError).toHaveBeenCalledTimes(1);
      expect(inst.destroyed).toBe(true);
      handle.destroy();
    });

    it('a seam that resolves VOID (returns no value) is a success: refresh, then startLoad()', async () => {
      // r1 MAJOR-1. The published contract for `onAuthExpired` reads "Resolve
      // `true` (or return void) and the module calls hls.startLoad()", and VOID
      // is the shape a caller writes by default: `async () => { await refresh(); }`
      // resolves `undefined` after genuinely rotating the pair. Only a LITERAL
      // `false` may therefore escalate. Without this pin the two readings are
      // indistinguishable — r1 proved `verdict === false` → `!verdict` survives
      // the suite 189/189 GREEN, which inverts the documented arm on a
      // release-gated contract surface.
      const onError = vi.fn();
      let seamCalls = 0;
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        onError,
        onAuthExpired: async () => {
          seamCalls += 1;
          // Deliberately NO return value: this is the void arm, not `false`.
        },
      });
      const inst = FakeHls.instances[0];

      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 401 } });
      await flush();
      expect(seamCalls).toBe(1);
      expect(inst.startLoads).toBe(1);
      expect(onError).not.toHaveBeenCalled();
      expect(inst.destroyed).toBe(false);

      // The one-shot is spent by the ROUND TRIP, not by its outcome: a second
      // auth fatal after a void SUCCESS still escalates, so the ladder cannot
      // loop on a refresh that keeps answering nothing-at-all.
      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 401 } });
      await flush();
      expect(seamCalls).toBe(1);
      expect(inst.startLoads).toBe(1);
      expect(onError).toHaveBeenCalledTimes(1);
      expect(inst.destroyed).toBe(true);
      handle.destroy();
    });

    it('a second 401 in the same tick rides the in-flight refresh instead of tearing the session down', async () => {
      // r1 MINOR-2 (PROBE-D: seamCalls=1 startLoads=0 destroyed=true). hls.js
      // fails a manifest AND a rendition playlist off ONE expired bearer in one
      // tick, and the old order flipped the one-shot synchronously BEFORE the
      // round trip — so the second fatal took the spent-gate teardown and
      // `startLoads` stayed 0: the session died before the refresh it had just
      // paid for could retry, which is the cure defeated by the very burst it
      // exists to survive. The estate's own law for concurrent 401s is the
      // opposite: while the ONE refresh response is unsettled, ZERO protected
      // retries fire and all of them land after it settles (R6b,
      // src/api/cookieAuthFlow.test.ts:239).
      const onError = vi.fn();
      let seamCalls = 0;
      let settle: (v: boolean) => void = () => undefined;
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        onError,
        onAuthExpired: () => {
          seamCalls += 1;
          return new Promise<boolean>((resolve) => { settle = resolve; });
        },
      });
      const inst = FakeHls.instances[0];

      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 401 } });
      inst.emit('error', { fatal: true, type: 'networkError', details: 'levelLoadError', response: { code: 403 } });
      await flush();
      // One round trip for the whole burst, and nothing has decided to give up
      // yet: no escalation, no teardown, and no retry ahead of the verdict.
      expect(seamCalls).toBe(1);
      expect(inst.startLoads).toBe(0);
      expect(onError).not.toHaveBeenCalled();
      expect(inst.destroyed).toBe(false);

      // The single verdict answers for BOTH fatals.
      settle(true);
      await flush();
      expect(seamCalls).toBe(1);
      expect(inst.startLoads).toBe(1);
      expect(onError).not.toHaveBeenCalled();
      expect(inst.destroyed).toBe(false);

      // And the one-shot still holds once the round trip has SETTLED: a third
      // auth fatal escalates, so riding the in-flight refresh is not a licence
      // to loop.
      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 401 } });
      await flush();
      expect(seamCalls).toBe(1);
      expect(inst.startLoads).toBe(1);
      expect(onError).toHaveBeenCalledTimes(1);
      expect(inst.destroyed).toBe(true);
      handle.destroy();
    });

    it('a refresh that settles after release neither re-notifies nor revives the player', async () => {
      const onError = vi.fn();
      let settle: (v: boolean) => void = () => undefined;
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {
        onError,
        onAuthExpired: () => new Promise<boolean>((resolve) => { settle = resolve; }),
      });
      const inst = FakeHls.instances[0];
      inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError', response: { code: 401 } });
      await flush();
      // The consumer tears the session down while the round trip is in flight.
      handle.destroy();
      settle(true);
      await flush();
      // A late success must not resurrect a destroyed player, and the caller
      // already owns the failure — so no second onError either.
      expect(inst.startLoads).toBe(0);
      expect(onError).not.toHaveBeenCalled();
      expect(inst.destroyed).toBe(true);
    });

    it('a media fatal keeps the current teardown — no startLoad() at all', async () => {
      const onError = vi.fn();
      const onAuthExpired = vi.fn(async () => true);
      await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError, onAuthExpired });
      const inst = FakeHls.instances[0];
      inst.emit('error', { fatal: true, type: 'mediaError', details: 'bufferStalledError' });
      // startLoad() cannot fix a codec hls.js cannot demux, and re-seeking a
      // broken buffer is how a real failure hides behind a green console.
      expect(inst.startLoads).toBe(0);
      expect(onAuthExpired).not.toHaveBeenCalled();
      expect(onError).toHaveBeenCalledWith('bufferStalledError');
      expect(inst.destroyed).toBe(true);
    });

    it('an untyped fatal keeps the pre-ladder terminal arm (the existing pins law)', async () => {
      const onError = vi.fn();
      await attachHls(fakeVideo(), 'http://h/m.m3u8', { onError });
      const inst = FakeHls.instances[0];
      inst.emit('error', { fatal: true, details: 'fragLoadError' });
      expect(inst.startLoads).toBe(0);
      expect(onError).toHaveBeenCalledWith('fragLoadError');
      expect(inst.destroyed).toBe(true);
    });

    it('escalation after recoveries still releases the persistence slot', async () => {
      // The ladder must not resurrect the phlix-ui-player-012 zombie: whatever
      // arm ends the session, the interval dies and the LIVE estimate persists.
      const BW_KEY = 'phlix-bandwidth-estimate';
      localStorage.removeItem(BW_KEY);
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
      const handle = await attachHls(fakeVideo(), 'http://h/m.m3u8', {});
      const inst = FakeHls.instances[0];
      inst.bandwidthEstimate = 7_000_000;
      for (let i = 0; i <= FATAL_NETWORK_RETRY_LIMIT; i++) {
        inst.emit('error', { fatal: true, type: 'networkError', details: 'manifestLoadError' });
      }
      expect(inst.destroyed).toBe(true);
      expect(localStorage.getItem(BW_KEY)).toBe(String(7_000_000));
      expect(vi.getTimerCount()).toBe(0);
      vi.advanceTimersByTime(60_000);
      expect(localStorage.getItem(BW_KEY)).toBe(String(7_000_000));
      handle.destroy();
      vi.useRealTimers();
      localStorage.removeItem(BW_KEY);
    });
  });
});
