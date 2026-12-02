/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { effectScope, nextTick, ref, type Ref } from 'vue';
import { setActivePinia, createPinia, disposePinia, type Pinia } from 'pinia';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import {
  attachLoudnessNormalization,
  buildLoudnessNormalizationOptions,
  loudnessMediaIsAttachable,
  useLoudnessNormalization,
  type AudioContextLike,
} from './useLoudnessNormalization';

/**
 * Recording fake over the Web-Audio surface. Edges are recorded as
 * 'from->to' strings and every disconnect() names its node, so a test can pin
 * the EXACT graph the preference builds (the acceptance requirement: the
 * emitted option shape must be asserted, not assumed) and the exact reroute a
 * bypass performs.
 */
function recordingContext() {
  const edges: string[] = [];
  const disconnects: string[] = [];
  const mk = (name: string) => ({
    __name: name,
    connect: (target: { __name: string }) => {
      edges.push(`${name}->${target.__name}`);
    },
    disconnect: () => {
      disconnects.push(name);
    },
  });
  const destination = mk('destination');
  const source = mk('source');
  const compressor = {
    ...mk('compressor'),
    threshold: { value: 0 },
    knee: { value: 0 },
    ratio: { value: 0 },
    attack: { value: 0 },
    release: { value: 0 },
  };
  const makeup = { ...mk('makeup'), gain: { value: 1 } };
  const resume = vi.fn(() => Promise.resolve());
  const close = vi.fn(() => Promise.resolve());
  const context = {
    destination,
    source,
    compressor,
    makeup,
    edges,
    disconnects,
    resume,
    close,
    createMediaElementSource: vi.fn(() => source),
    createDynamicsCompressor: vi.fn(() => compressor),
    createGain: vi.fn(() => makeup),
    connect: () => undefined,
    disconnect: () => undefined,
  };
  return context;
}

// Helper lives outside so the cast reads once, not at every call site.
function asAudioContextLike(fake: ReturnType<typeof recordingContext>): AudioContextLike {
  return fake as unknown as AudioContextLike;
}

/** Minimal HTMLMediaElement stand-in with observable play listeners. */
function fakeVideo() {
  const listeners = new Map<string, EventListener>();
  const element = {
    src: '',
    addEventListener: (type: string, fn: EventListener) => {
      listeners.set(type, fn);
    },
    removeEventListener: (type: string) => {
      listeners.delete(type);
    },
    hasPlayListener: () => listeners.has('play'),
    firePlay: () => listeners.get('play')?.({ type: 'play' } as Event),
  };
  return element as unknown as HTMLMediaElement & {
    hasPlayListener(): boolean;
    firePlay(): void;
  };
}

describe('buildLoudnessNormalizationOptions — emitted payload shape', () => {
  it('disabled emits null: no payload, no graph, no hijack', () => {
    expect(buildLoudnessNormalizationOptions(false)).toBeNull();
  });

  it('enabled emits the byte-pinned client-compressor payload (S-ui-once-40 acceptance pin)', () => {
    expect(buildLoudnessNormalizationOptions(true)).toStrictEqual({
      mode: 'client-compressor',
      source: 'preferences',
      thresholdDb: -18,
      kneeDb: 8,
      ratio: 3,
      attackSeconds: 0.01,
      releaseSeconds: 0.25,
      makeupGain: 1.35,
    });
  });
});

describe('loudnessMediaIsAttachable — cross-origin silence guard', () => {
  it('accepts blob: (hls.js MSE) and same-origin media', () => {
    expect(loudnessMediaIsAttachable('blob:https://app.example/uuid')).toBe(true);
    expect(loudnessMediaIsAttachable(`${window.location.origin}/media/a.mp4`)).toBe(true);
    expect(loudnessMediaIsAttachable('/relative/a.mp4')).toBe(true);
  });

  it('refuses empty src, foreign origins, and garbage', () => {
    expect(loudnessMediaIsAttachable('')).toBe(false);
    expect(loudnessMediaIsAttachable('https://other.example:9443/media/a.mp4')).toBe(false);
    expect(loudnessMediaIsAttachable('not-a-url-at-all:;<>')).toBe(false);
  });
});

describe('attachLoudnessNormalization — the audio graph', () => {
  it('builds source→compressor→makeup→destination with the preset parameters', () => {
    const fake = recordingContext();
    const video = fakeVideo();
    const controller = attachLoudnessNormalization(video, buildLoudnessNormalizationOptions(true)!, asAudioContextLike(fake));
    expect(controller).not.toBeNull();
    expect(fake.edges).toEqual(['source->compressor', 'compressor->makeup', 'makeup->destination']);
    expect(fake.compressor.threshold.value).toBe(-18);
    expect(fake.compressor.knee.value).toBe(8);
    expect(fake.compressor.ratio.value).toBe(3);
    expect(fake.compressor.attack.value).toBe(0.01);
    expect(fake.compressor.release.value).toBe(0.25);
    expect(fake.makeup.gain.value).toBe(1.35);
    expect(fake.resume).toHaveBeenCalled();
    controller!.dispose();
  });

  it('disable is a BYPASS re-route (source→destination), re-enable restores the chain', () => {
    const fake = recordingContext();
    const controller = attachLoudnessNormalization(fakeVideo(), buildLoudnessNormalizationOptions(true)!, asAudioContextLike(fake))!;
    fake.edges.length = 0;
    controller.setEnabled(false);
    expect(fake.edges).toEqual(['source->destination']);
    expect(fake.disconnects).toContain('compressor');
    fake.edges.length = 0;
    controller.setEnabled(true);
    expect(fake.edges).toEqual(['source->compressor', 'compressor->makeup', 'makeup->destination']);
    controller.dispose();
  });

  it('registers a play listener that resumes the context, and dispose unplugs + closes + removes it', () => {
    const fake = recordingContext();
    const video = fakeVideo();
    const controller = attachLoudnessNormalization(video, buildLoudnessNormalizationOptions(true)!, asAudioContextLike(fake))!;
    expect(video.hasPlayListener()).toBe(true);
    fake.resume.mockClear();
    video.firePlay();
    expect(fake.resume).toHaveBeenCalledTimes(1);
    controller.dispose();
    expect(video.hasPlayListener()).toBe(false);
    expect(fake.close).toHaveBeenCalledTimes(1);
    expect(fake.disconnects).toEqual(expect.arrayContaining(['source', 'compressor', 'makeup']));
  });

  it('dispose is idempotent and a disposed controller ignores setEnabled', () => {
    const fake = recordingContext();
    const controller = attachLoudnessNormalization(fakeVideo(), buildLoudnessNormalizationOptions(true)!, asAudioContextLike(fake))!;
    controller.dispose();
    expect(() => controller.dispose()).not.toThrow();
    expect(() => controller.setEnabled(true)).not.toThrow();
    expect(fake.close).toHaveBeenCalledTimes(1);
    expect(fake.edges).toEqual(['source->compressor', 'compressor->makeup', 'makeup->destination']);
  });

  it('a half-built graph closes the context and refuses (no dangling reroute)', () => {
    const fake = recordingContext();
    fake.createDynamicsCompressor = vi.fn(() => {
      throw new Error('no compressor on this engine');
    });
    const controller = attachLoudnessNormalization(fakeVideo(), buildLoudnessNormalizationOptions(true)!, asAudioContextLike(fake));
    expect(controller).toBeNull();
    expect(fake.close).toHaveBeenCalledTimes(1);
  });

  it('without an injectable context and no host AudioContext the attach fails CLOSED', () => {
    const had = (window as unknown as { AudioContext?: unknown }).AudioContext;
    delete (window as unknown as { AudioContext?: unknown }).AudioContext;
    try {
      expect(attachLoudnessNormalization(fakeVideo(), buildLoudnessNormalizationOptions(true)!)).toBeNull();
    } finally {
      (window as unknown as { AudioContext?: unknown }).AudioContext = had;
    }
  });
});

describe('useLoudnessNormalization — preference wiring + status', () => {
  let pinia: Pinia;
  let audioStub: (new () => AudioContextLike) | undefined;
  const originalAudio = (window as unknown as { AudioContext?: new () => AudioContextLike }).AudioContext;
  const contexts: ReturnType<typeof recordingContext>[] = [];

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    contexts.length = 0;
    audioStub = undefined;
  });
  afterEach(() => {
    disposePinia(pinia);
    (window as unknown as { AudioContext?: new () => AudioContextLike }).AudioContext = originalAudio;
  });

  function stubHostAudioContext() {
    audioStub = class {
      constructor() {
        const fake = recordingContext();
        contexts.push(fake);
        return fake as unknown as AudioContextLike;
      }
    } as unknown as new () => AudioContextLike;
    (window as unknown as { AudioContext?: new () => AudioContextLike }).AudioContext = audioStub;
  }

  function elementWithSrc(src: string): HTMLVideoElement {
    const el = document.createElement('video');
    el.src = src;
    return el;
  }

  it('default-off never builds a graph and reports off', async () => {
    const scope = effectScope();
    let result!: { status: Ref<'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin'> };
    const videoRef = ref<HTMLVideoElement | null>(elementWithSrc('blob:phlix/1'));
    scope.run(() => {
      result = useLoudnessNormalization(videoRef);
    });
    await nextTick();
    expect(result.status.value).toBe('off');
    expect(contexts).toHaveLength(0);
    scope.stop();
  });

  it('enabled with a host context attaches the chain; toggling off bypasses; toggling back re-attaches on the SAME context', async () => {
    stubHostAudioContext();
    const scope = effectScope();
    let result!: { status: Ref<'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin'> };
    const prefs = usePreferencesStore();
    const videoRef = ref<HTMLVideoElement | null>(elementWithSrc('blob:phlix/1'));
    scope.run(() => {
      result = useLoudnessNormalization(videoRef);
    });
    prefs.loudnessNormalization = true;
    await nextTick();
    expect(result.status.value).toBe('attached');
    expect(contexts).toHaveLength(1);
    expect(contexts[0].edges).toEqual(['source->compressor', 'compressor->makeup', 'makeup->destination']);

    prefs.loudnessNormalization = false;
    await nextTick();
    expect(result.status.value).toBe('bypassed');
    expect(contexts).toHaveLength(1);
    // Edges accumulate across the controller's life; read the bypass-phase slice.
    expect(contexts[0].edges.slice(3)).toEqual(['source->destination']);

    prefs.loudnessNormalization = true;
    await nextTick();
    expect(result.status.value).toBe('attached');
    expect(contexts).toHaveLength(1);
    expect(contexts[0].edges.slice(4)).toEqual(['source->compressor', 'compressor->makeup', 'makeup->destination']);
    scope.stop();
  });

  it('swapping the element disposes the old controller and attaches the new one', async () => {
    stubHostAudioContext();
    const scope = effectScope();
    let result!: { status: Ref<'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin'> };
    const prefs = usePreferencesStore();
    prefs.loudnessNormalization = true;
    const first = elementWithSrc('blob:phlix/1');
    const videoRef = ref<HTMLVideoElement | null>(first);
    scope.run(() => {
      result = useLoudnessNormalization(videoRef);
    });
    await nextTick();
    expect(result.status.value).toBe('attached');
    expect(contexts).toHaveLength(1);

    videoRef.value = elementWithSrc('blob:phlix/2');
    await nextTick();
    expect(result.status.value).toBe('attached');
    expect(contexts).toHaveLength(2);
    expect(contexts[0].close).toHaveBeenCalledTimes(1);
    expect(contexts[1].close).not.toHaveBeenCalled();
    scope.stop();
    expect(contexts[1].close).toHaveBeenCalledTimes(1);
  });

  it('enabled against a cross-origin element refuses instead of hijacking into silence', async () => {
    stubHostAudioContext();
    const scope = effectScope();
    let result!: { status: Ref<'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin'> };
    const prefs = usePreferencesStore();
    prefs.loudnessNormalization = true;
    const videoRef = ref<HTMLVideoElement | null>(elementWithSrc('https://cdn.other.example/a.mp4'));
    scope.run(() => {
      result = useLoudnessNormalization(videoRef);
    });
    await nextTick();
    expect(result.status.value).toBe('refused-cross-origin');
    expect(contexts).toHaveLength(0);
    scope.stop();
  });

  it('enabled on a host with no AudioContext reports unsupported (fails closed, never throws)', async () => {
    delete (window as unknown as { AudioContext?: unknown }).AudioContext;
    const scope = effectScope();
    let result!: { status: Ref<'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin'> };
    const prefs = usePreferencesStore();
    prefs.loudnessNormalization = true;
    const videoRef = ref<HTMLVideoElement | null>(elementWithSrc('blob:phlix/1'));
    scope.run(() => {
      result = useLoudnessNormalization(videoRef);
    });
    await nextTick();
    expect(result.status.value).toBe('unsupported');
    scope.stop();
  });

  it('a null element while enabled reports off and attaches nothing until the element appears', async () => {
    stubHostAudioContext();
    const scope = effectScope();
    let result!: { status: Ref<'off' | 'attached' | 'bypassed' | 'unsupported' | 'refused-cross-origin'> };
    const prefs = usePreferencesStore();
    prefs.loudnessNormalization = true;
    const videoRef = ref<HTMLVideoElement | null>(null);
    scope.run(() => {
      result = useLoudnessNormalization(videoRef);
    });
    await nextTick();
    expect(result.status.value).toBe('off');
    expect(contexts).toHaveLength(0);
    videoRef.value = elementWithSrc('blob:phlix/late');
    await nextTick();
    expect(result.status.value).toBe('attached');
    expect(contexts).toHaveLength(1);
    scope.stop();
  });
});
