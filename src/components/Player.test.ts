/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { nextTick, reactive } from 'vue';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { setActivePinia, createPinia } from 'pinia';
import { readBuiltCss, supportsBlockBodies } from '../test/builtCss';
import Player from './Player.vue';
import Scrubber from './player/Scrubber.vue';
import MarkerTimeline from './player/MarkerTimeline.vue';
import Modal from './ui/Modal.vue';
import { ApiClient } from '../api/client';
import AmbientCanvas from './player/AmbientCanvas.vue';
import SkipButton from './player/SkipButton.vue';
import SkipControls from './player/SkipControls.vue';
import ThumbRating from './ThumbRating.vue';
import Icon from './Icon.vue';
import QualityMenu from './player/QualityMenu.vue';
import SubtitleSearch from './player/SubtitleSearch.vue';
import Select from './ui/Select.vue';
import { usePlayerStore } from '../stores/usePlayerStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useToastStore } from '../stores/useToastStore';
import SyncPlayModal from './syncplay/SyncPlayModal.vue';
import type { MediaItem } from '../types/media-item';
import { isRoute, hasQuery } from '../test/route-match';
import type { SyncPlaySession, SyncPlayPlaybackCommand } from '../types/syncplay';
import * as hlsTranscodeMod from '../composables/useHlsTranscode';
import { routerKey } from 'vue-router';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { ERROR_MESSAGES, loadErrorCatalog } from '../i18n/errors';

// The real useHlsTranscode hits the network + hls.js; mock it so tests can flip
// its reactive state by hand and assert the player's preparing/ready/error chrome.
vi.mock('../composables/useHlsTranscode', async () => {
  const { ref } = await import('vue');
  const state = ref('idle');
  const progress = ref(0);
  // ui-player-021: the real controller publishes the terminal failure detail on
  // `lastError` and Player classifies it for the notice, so the double must carry
  // the ref — an absent member makes every error-state render throw on `.value`.
  const lastError = ref<{ message: string; code: number | null; body: unknown } | null>(null);
  const subtitleTracks = ref<unknown[]>([]);
  // E2 level state — the QualityMenu binds these; tests drive them by hand.
  const levels = ref<Array<{ index: number; height: number; width: number; bitrate: number; name?: string }>>([]);
  const currentLevel = ref(-1);
  const autoEnabled = ref(true);
  const activeLevelHeight = ref<number | null>(null);
  const variants = ref<unknown[] | null>(null);
  const audioTracks = ref<Array<{ index: number; name: string; lang: string; default: boolean; autoselect: boolean }>>([]);
  const currentAudioTrack = ref(-1);
  // L2: the composable's muxed-audio presence signal (player synthesizes the
  // single 'Original' entry from it when no selectable list exists).
  const hasAudio = ref(false);
  const ctrl = {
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
    setLevel: vi.fn(),
    setNextLevel: vi.fn(),
    setAudioTrack: vi.fn(),
    loadVariantPlaylist: vi.fn(),
    start: vi.fn(),
    cleanup: vi.fn(),
    reset: vi.fn(() => {
      state.value = 'idle';
      progress.value = 0;
      lastError.value = null;
      subtitleTracks.value = [];
      levels.value = [];
      currentLevel.value = -1;
      autoEnabled.value = true;
      activeLevelHeight.value = null;
      variants.value = null;
      audioTracks.value = [];
      currentAudioTrack.value = -1;
      hasAudio.value = false;
    }),
  };
  return { useHlsTranscode: () => ctrl, __ctrl: ctrl };
});

interface MockLevel {
  index: number;
  height: number;
  width: number;
  bitrate: number;
  name?: string;
}

/** The singleton mocked transcode controller (state/progress/level refs + spies). */
function tc(): {
  state: { value: string };
  progress: { value: number };
  lastError: { value: { message: string; code: number | null; body: unknown } | null };
  subtitleTracks: { value: Array<{ index: number; language: string; label: string; default: boolean; url: string }> };
  levels: { value: MockLevel[] };
  currentLevel: { value: number };
  autoEnabled: { value: boolean };
  activeLevelHeight: { value: number | null };
  variants: { value: unknown[] | null };
  audioTracks: { value: Array<{ index: number; name: string; lang: string; default: boolean; autoselect: boolean }> };
  currentAudioTrack: { value: number };
  hasAudio: { value: boolean };
  setLevel: ReturnType<typeof vi.fn>;
  setNextLevel: ReturnType<typeof vi.fn>;
  setAudioTrack: ReturnType<typeof vi.fn>;
  loadVariantPlaylist: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  cleanup: ReturnType<typeof vi.fn>;
  reset: ReturnType<typeof vi.fn>;
} {
  return (hlsTranscodeMod as unknown as { __ctrl: ReturnType<typeof tc> }).__ctrl;
}

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune: Part Two',
    type: 'movie',
    poster_url: 'https://img/dune.jpg',
    genres: ['Sci-Fi', 'Adventure'],
    year: 2024,
    rating: 'PG-13',
    runtime: 166,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    ...over,
  };
}

/** jsdom doesn't implement <video> playback — stub play/pause + readable props. */
function stubVideo(el: HTMLVideoElement, props: Partial<Record<'currentTime' | 'duration' | 'volume' | 'muted' | 'playbackRate' | 'paused', number | boolean>> = {}) {
  const state = { currentTime: 0, duration: 0, volume: 1, muted: false, playbackRate: 1, paused: true, ...props } as Record<string, number | boolean>;
  for (const k of Object.keys(state)) {
    Object.defineProperty(el, k, {
      configurable: true,
      get: () => state[k],
      set: (v) => {
        state[k] = v as number | boolean;
      },
    });
  }
  Object.defineProperty(el, 'buffered', {
    configurable: true,
    get: () => ({ length: 1, end: () => 50 }),
  });
  el.play = vi.fn(() => {
    state.paused = false;
    return Promise.resolve();
  }) as unknown as HTMLVideoElement['play'];
  el.pause = vi.fn(() => {
    state.paused = true;
  }) as unknown as HTMLVideoElement['pause'];
  return state;
}

const mounted: ReturnType<typeof mount>[] = [];
function mountPlayer(
  props: Partial<{
    media: MediaItem;
    streamUrl: string;
    idleTimeout: number;
    chapters: { start: number; title?: string }[];
    introMarker: { start: number; end: number } | null;
    outroMarker: { start: number; end: number } | null;
    prevEpisode: MediaItem | null;
    nextEpisode: MediaItem | null;
    autoplay: boolean;
    playbackAudioTracks: Array<{ index: number; streamIndex: number; language: string; label: string; default: boolean; codec?: string }>;
    playbackSubtitleTracks: Array<{ index: number; language: string; label: string; default: boolean; url: string }>;
    apiBase: string;
    markers: Array<{ id: string; type: 'intro' | 'outro' | 'credits' | 'ad'; startMs: number; endMs: number; label: string }>;
    resolvePendingMedia: (command: { mediaId: string; title: string }) => Promise<MediaItem | null> | MediaItem | null;
  }> = {},
  provide: Record<string, unknown> = {},
) {
  const w = mount(Player, {
    props: { media: media(), streamUrl: 'http://x/stream', ...props },
    attachTo: document.body,
    global: { provide },
  });
  mounted.push(w);
  const video = w.find('video').element as HTMLVideoElement;
  const state = stubVideo(video);
  return { w, video, state };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  // Reset the shared mocked transcode controller between tests.
  const ctrl = tc();
  ctrl.state.value = 'idle';
  ctrl.progress.value = 0;
  ctrl.lastError.value = null;
  ctrl.subtitleTracks.value = [];
  ctrl.levels.value = [];
  ctrl.currentLevel.value = -1;
  ctrl.autoEnabled.value = true;
  ctrl.activeLevelHeight.value = null;
  ctrl.variants.value = null;
  ctrl.audioTracks.value = [];
  ctrl.currentAudioTrack.value = -1;
  ctrl.hasAudio.value = false;
  ctrl.setLevel.mockClear();
  ctrl.setNextLevel.mockClear();
  ctrl.setAudioTrack.mockClear();
  ctrl.loadVariantPlaylist.mockClear();
  ctrl.start.mockClear();
  ctrl.cleanup.mockClear();
  ctrl.reset.mockClear();
});
afterEach(() => {
  // unmount so the document-level keyboard listener is removed (no cross-test bleed)
  while (mounted.length) mounted.pop()?.unmount();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Player — rendering & anti-slop', () => {
  it('renders metadata (eyebrow, title, cert, sub parts) and no emoji glyphs', () => {
    const { w } = mountPlayer();
    expect(w.find('.player__eyebrow').text()).toBe('Now playing');
    expect(w.find('.player__title').text()).toBe('Dune: Part Two');
    expect(w.find('.player__cert').text()).toBe('PG-13');
    const sub = w.find('.player__sub').text();
    expect(sub).toContain('2024');
    expect(sub).toContain('166m');
    expect(sub).toContain('Sci-Fi');
    expect(/[🎬▶❚🔊🔇⤢⤓←↑↓]/u.test(w.html())).toBe(false);
  });

  it('orders the sub-row year · cert · runtime · genre (cert hugs the year, per the locked mockup)', () => {
    const { w } = mountPlayer();
    const segs = w.find('.player__sub').findAll('span').map((s) => s.text());
    // first non-dot segment is the year, the cert follows it (no dot between)
    expect(segs[0]).toBe('2024');
    expect(w.find('.player__sub .player__cert').text()).toBe('PG-13');
    const text = w.find('.player__sub').text().replace(/\s+/g, ' ');
    expect(text.indexOf('2024')).toBeLessThan(text.indexOf('PG-13'));
    expect(text.indexOf('PG-13')).toBeLessThan(text.indexOf('166m'));
  });

  it('binds the stream url and poster to the <video>', () => {
    const { w } = mountPlayer();
    const v = w.find('video');
    expect(v.attributes('src')).toBe('http://x/stream');
    expect(v.attributes('poster')).toBe('https://img/dune.jpg');
  });

  it('registers the current media with the store on mount', () => {
    const { w } = mountPlayer();
    expect(usePlayerStore().current?.id).toBe('m1');
    w.unmount();
  });
});

describe('Player — transport ↔ store', () => {
  it('reflects video play/pause into the store', async () => {
    const { video } = mountPlayer();
    const store = usePlayerStore();
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(store.playing).toBe(true);
    video.dispatchEvent(new Event('pause'));
    await nextTick();
    expect(store.playing).toBe(false);
  });

  it('syncs position/duration/buffered on timeupdate', async () => {
    const { video, state } = mountPlayer();
    const store = usePlayerStore();
    state.currentTime = 30;
    state.duration = 100;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(store.position).toBe(30);
    expect(store.duration).toBe(100);
    expect(store.buffered).toBe(50);
  });

  /**
   * S287 — `timeupdate` is the LOCAL half of position reporting.
   *
   * The SyncPlay store's `localPlaybackPosition` used to move only when a REMOTE
   * session update arrived (the `currentSession` watcher). It is one of the two
   * inputs to `driftAmount` and it is the number the periodic position report
   * puts on the wire, so a position that stops advancing the moment playback
   * settles makes both meaningless. The fix feeds it here, where it costs a ref
   * write and no I/O; the WIRE cadence stays fixed at
   * `POSITION_REPORT_INTERVAL_MS` in the store.
   */
  it('feeds the SyncPlay store its local position on timeupdate — while in a room', async () => {
    const { video, state } = mountPlayer();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = { id: 'sp_1', state: 'playing' } as unknown as SyncPlaySession;
    expect(syncPlay.isInRoom).toBe(true);

    state.currentTime = 30;
    state.duration = 100;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(syncPlay.localPlaybackPosition).toBe(30);

    // Tracks: a one-shot write or a constant would survive the check above.
    state.currentTime = 47.5;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(syncPlay.localPlaybackPosition).toBe(47.5);
  });

  it('CONTROL — does NOT feed the SyncPlay store while not in a room', async () => {
    const { video, state } = mountPlayer();
    const syncPlay = useSyncPlayStore();
    expect(syncPlay.isInRoom).toBe(false);

    state.currentTime = 30;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    // Beside the passing in-a-room case above, this 0 is not a vacuous one: the
    // only difference between the two is the session.
    expect(syncPlay.localPlaybackPosition).toBe(0);
    // …and the ordinary player store still got the update, so `timeupdate` did
    // fire and this is not "the event never reached the handler".
    expect(usePlayerStore().position).toBe(30);
  });

  it('pushes the store selections onto the element at loadedmetadata', async () => {
    const { video, state } = mountPlayer();
    const store = usePlayerStore();
    store.setVolume(0.4);
    store.setRate(1.5);
    await nextTick();
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(state.volume).toBeCloseTo(0.4);
    expect(state.playbackRate).toBe(1.5);
  });

  it('toggles play via the center button (calls video.play when paused)', async () => {
    const { w, video, state } = mountPlayer();
    state.paused = true;
    await w.find('.player__bigplay').trigger('click');
    expect(video.play).toHaveBeenCalled();
  });

  it('toggles mute through the store, mirrored onto the element', async () => {
    const { w, video } = mountPlayer();
    const store = usePlayerStore();
    await w.find('.volume__btn').trigger('click'); // VolumeControl mute button
    expect(store.muted).toBe(true);
    await nextTick();
    expect(video.muted).toBe(true);
  });
});

describe('Player — store → video sync', () => {
  it('applies a store volume/rate change onto the element', async () => {
    const { video } = mountPlayer();
    const store = usePlayerStore();
    store.setVolume(0.3);
    store.setRate(2);
    await nextTick();
    expect(video.volume).toBeCloseTo(0.3);
    expect(video.playbackRate).toBe(2);
  });

  it('mirrors a store mute change onto the element', async () => {
    const { video } = mountPlayer();
    const store = usePlayerStore();
    store.toggleMute();
    await nextTick();
    expect(video.muted).toBe(true);
  });

  it('syncs a native volumechange (muted + volume) back into the store', async () => {
    const { video, state } = mountPlayer();
    const store = usePlayerStore();
    state.muted = true;
    state.volume = 0.5;
    video.dispatchEvent(new Event('volumechange'));
    await nextTick();
    expect(store.muted).toBe(true);
    expect(store.volume).toBeCloseTo(0.5);
  });

  it('updates buffered on the progress event', async () => {
    const { video, state } = mountPlayer();
    const store = usePlayerStore();
    state.duration = 100;
    video.dispatchEvent(new Event('progress'));
    await nextTick();
    expect(store.buffered).toBe(50);
  });

  it('pauses the video when toggling play while playing', async () => {
    const { w, video, state } = mountPlayer();
    state.paused = false;
    await w.find('.player__bigplay').trigger('click');
    expect(video.pause).toHaveBeenCalled();
  });

  it('syncs a native ratechange back into the store', async () => {
    const { video, state } = mountPlayer();
    const store = usePlayerStore();
    state.playbackRate = 1.5;
    video.dispatchEvent(new Event('ratechange'));
    await nextTick();
    expect(store.rate).toBe(1.5);
  });
});

describe('Player — Scrubber integration', () => {
  it('applies a Scrubber seek to video.currentTime (and never toggles play)', async () => {
    const { w, video, state } = mountPlayer();
    state.duration = 200;
    video.dispatchEvent(new Event('timeupdate')); // propagate duration to store
    await nextTick();
    w.findComponent(Scrubber).vm.$emit('seek', 50);
    expect(state.currentTime).toBe(50);
    expect(video.play).not.toHaveBeenCalled();
  });

  it('passes store transport + props through to the Scrubber', async () => {
    const chapters = [{ start: 30 }, { start: 90 }];
    const { w, video, state } = mountPlayer({ chapters });
    state.currentTime = 40;
    state.duration = 200;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    const scrub = w.findComponent(Scrubber);
    expect(scrub.props('position')).toBe(40);
    expect(scrub.props('duration')).toBe(200);
    expect(scrub.props('chapters')).toEqual(chapters);
  });

  it('shows "Skip intro" only inside the intro marker and seeks to its end on click', async () => {
    const { w, video, state } = mountPlayer({ introMarker: { start: 5, end: 35 } });
    state.duration = 600;
    state.currentTime = 2; // before the window
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(w.findComponent(SkipButton).find('button').exists()).toBe(false);
    state.currentTime = 10; // inside the window
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    const btn = w.findComponent(SkipButton).find('button');
    expect(btn.exists()).toBe(true);
    expect(btn.text()).toContain('Skip intro');
    await btn.trigger('click');
    expect(state.currentTime).toBe(35); // seeked to the marker end
  });

  it('shows "Skip end credits" inside the outro marker and seeks to its end on click', async () => {
    const { w, video, state } = mountPlayer({ outroMarker: { start: 540, end: 600 } });
    state.duration = 600;
    state.currentTime = 560;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    const btn = w.findComponent(SkipButton).find('button');
    expect(btn.text()).toContain('Skip end credits');
    await btn.trigger('click');
    expect(state.currentTime).toBe(600);
  });

  it('renders no skip button when the title has no markers', async () => {
    const { w, video, state } = mountPlayer();
    state.duration = 600;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(w.findComponent(SkipButton).find('button').exists()).toBe(false);
  });

  it('suspends chrome auto-hide while scrubbing', async () => {
    vi.useFakeTimers();
    const { w, video } = mountPlayer({ idleTimeout: 500 });
    video.dispatchEvent(new Event('play'));
    await nextTick();
    const scrub = w.findComponent(Scrubber);
    scrub.vm.$emit('scrub-start');
    await nextTick();
    vi.advanceTimersByTime(1000); // would normally hide
    await nextTick();
    expect(w.classes()).not.toContain('is-chrome-hidden'); // held open while scrubbing
    scrub.vm.$emit('scrub-end');
    await nextTick();
    vi.advanceTimersByTime(600);
    await nextTick();
    expect(w.classes()).toContain('is-chrome-hidden'); // hides again after scrub ends
  });
});

describe('Player — external command bus (seek seam)', () => {
  it('applies an absolute store.seekTo to the element when duration is known', async () => {
    const store = usePlayerStore();
    const { state } = mountPlayer();
    state.duration = 200;
    store.seekTo(30);
    await nextTick();
    expect(state.currentTime).toBe(30);
  });

  it('applies store.seekBy relative to the current store position', async () => {
    const store = usePlayerStore();
    const { video, state } = mountPlayer();
    state.currentTime = 50;
    state.duration = 200;
    video.dispatchEvent(new Event('timeupdate')); // sync store.position to 50
    await nextTick();
    store.seekBy(10);
    await nextTick();
    expect(state.currentTime).toBe(60);
  });

  /**
   * S-player-028 (ui-player-032): the server's probed total is a guess, and
   * the store's grow-only law let a wrong-too-long guess pin the scrubber
   * scale for the whole source. The `loadedmetadata` leg is flagged
   * metadata-sourced store-side, so the element's finite duration corrects
   * the seed downward — while every other leg (this one included) stays
   * grow-only before metadata.
   */
  it('corrects a wrong-too-long server seed at loadedmetadata, but stays grow-only before it', async () => {
    const store = usePlayerStore();
    const { video, state } = mountPlayer();
    // mount setCurrent runs with resetPosition:false, so seed the probed total
    // the way the server-driven path does (a store write, not a mount prop).
    store.duration = 7200;
    // pre-metadata: a smaller timeupdate estimate must not shrink the seed
    state.duration = 3600;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(store.duration).toBe(7200);
    // the metadata leg corrects it downward to the element's finite duration
    state.duration = 5400;
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(store.duration).toBe(5400);
  });

  it('defers an external seek issued before metadata (duration unknown) until loadedmetadata', async () => {
    const store = usePlayerStore();
    const { video, state } = mountPlayer();
    state.duration = 0; // not loaded yet
    store.seekTo(90);
    await nextTick();
    expect(state.currentTime).toBe(0); // deferred via pendingSeek
    state.duration = 300;
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(state.currentTime).toBe(90); // applied on metadata
  });

  it('clamps an over-long absolute seek to the duration', async () => {
    const store = usePlayerStore();
    const { state } = mountPlayer();
    state.duration = 100;
    store.seekTo(999);
    await nextTick();
    expect(state.currentTime).toBe(100);
  });
});

// ── U-I1: SyncPlay drift correction ─────────────────────────────────────────────
// The session watcher (Player.vue) applies remote play/pause AND, when the store's
// driftAmount exceeds the threshold, seeks the local <video> to the server's
// playbackPosition. We drive the REAL useSyncPlayStore with a stubbed clock so the
// extrapolated drift is exact, then assert the seek effect on video.currentTime.
describe('Player — SyncPlay drift correction (U-I1)', () => {
  const T0 = 1_700_000_000_000;

  /** A full SyncPlay session anchored at position/rate/state. */
  function syncSession(position: number, rate: number, state: SyncPlaySession['state']): SyncPlaySession {
    return {
      id: 'sess-1',
      roomId: 'room-1',
      createdBy: 'user-1',
      createdAt: '2026-07-12T00:00:00Z',
      state,
      currentMediaId: null,
      playbackPosition: position,
      playbackRate: rate,
      serverTime: T0,
      lastSync: '2026-07-12T00:00:00Z',
      activeUsers: [],
      roles: {},
    };
  }

  /**
   * Put the store into a PLAYING session anchored NOW (elapsed = 0), with the local
   * <video> parked at `localPos`. Because the clock is frozen at T0 and the capture
   * timestamp is stamped at T0 by the 'seek' command, drift == localPos − serverPos.
   */
  async function primeSession(
    video: HTMLVideoElement,
    state: Record<string, number | boolean>,
    syncPlay: ReturnType<typeof useSyncPlayStore>,
    opts: { serverPos: number; rate: number; localPos: number; state?: SyncPlaySession['state'] },
  ): Promise<void> {
    vi.setSystemTime(T0);
    // Park the local player position (fed into the store as localPlaybackPosition by the watcher).
    state.duration = 1000;
    state.currentTime = opts.localPos;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick(); // store.position = localPos
    // Anchor a playing session with capture timestamp == T0 (elapsedSec becomes 0).
    syncPlay.currentSession = syncSession(opts.serverPos, opts.rate, opts.state ?? 'playing');
    const cmd: SyncPlayPlaybackCommand = { type: 'seek', position: opts.serverPos, issuedBy: 'u1', issuedAt: '2026-07-12T00:00:00Z' };
    syncPlay.onRemoteStateUpdate(cmd); // stamps _lastDriftCaptureMs = Date.now() == T0
    await nextTick(); // flush the session watcher
  }

  it('seeks the local video to the server position when drift exceeds the threshold', async () => {
    vi.useFakeTimers();
    const { video, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    const syncPlay = useSyncPlayStore();
    // local 500 vs server 200 at rate 1, elapsed 0 → drift = +300 (>> 2s).
    await primeSession(video, state, syncPlay, { serverPos: 200, rate: 1, localPos: 500 });
    expect(Math.abs(syncPlay.driftAmount)).toBeGreaterThan(2); // guard: the store agrees it's out of sync
    expect(state.currentTime).toBe(200); // seeked to the server's playbackPosition
    expect(video.play).toHaveBeenCalled(); // playing state also applied
  });

  it('does NOT seek when drift is within the threshold', async () => {
    vi.useFakeTimers();
    const { video, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    const syncPlay = useSyncPlayStore();
    // local 201 vs server 200 at rate 1, elapsed 0 → drift = +1 (< 2s).
    await primeSession(video, state, syncPlay, { serverPos: 200, rate: 1, localPos: 201 });
    expect(Math.abs(syncPlay.driftAmount)).toBeLessThanOrEqual(2);
    expect(state.currentTime).toBe(201); // untouched — no drift correction issued
  });

  it('applies a remote PAUSE without seeking (drift is undefined while paused → 0)', async () => {
    vi.useFakeTimers();
    const { video, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    const syncPlay = useSyncPlayStore();
    // Even with a wildly divergent local position, a paused session must not seek.
    await primeSession(video, state, syncPlay, { serverPos: 200, rate: 1, localPos: 500, state: 'paused' });
    expect(syncPlay.driftAmount).toBe(0); // paused → drift not computed
    expect(video.pause).toHaveBeenCalled(); // pause applied
    expect(state.currentTime).toBe(500); // no seek
  });
});

// ── S285: the Player CONSUMES the modal's `joined` event ──────────────────────
//
// `<SyncPlayModal v-model="showSyncPlayModal" />` had no `@joined` listener, so
// the event S283 made reachable died here. The modal is mounted for real (closed,
// so its `loadPublicRooms()` watcher never fires) and the event is emitted off the
// real child component — not off a stub that would prove only that stubs emit.
describe('Player — consuming SyncPlayModal `joined` (S285)', () => {
  const joinedRoom = { id: 'room-xyz', name: 'Movie Night', isPublic: true, memberCount: 3 };

  function modal(w: ReturnType<typeof mountPlayer>['w']) {
    return w.findComponent(SyncPlayModal);
  }

  it('mounts the modal WITH a `joined` listener', () => {
    const { w } = mountPlayer();
    expect(modal(w).exists()).toBe(true);
    expect(modal(w).vm.$.vnode.props?.['onJoined']).toBeTypeOf('function');
  });

  it('announces the room by name when the modal reports a join', async () => {
    const { w } = mountPlayer();
    const toasts = useToastStore();
    expect(toasts.toasts).toHaveLength(0);

    modal(w).vm.$emit('joined', joinedRoom);
    await nextTick();

    expect(toasts.toasts).toHaveLength(1);
    expect(toasts.toasts[0]!.message).toBe('Joined Movie Night.');
    expect(toasts.toasts[0]!.tone).toBe('success');
  });

  it('CONTROL — the name comes from the payload, not a constant', async () => {
    const { w } = mountPlayer();
    modal(w).vm.$emit('joined', { ...joinedRoom, name: 'Book Club' });
    await nextTick();
    expect(useToastStore().toasts[0]!.message).toBe('Joined Book Club.');
  });

  it('says nothing until a join is actually reported', async () => {
    // The negative half: opening/closing the modal must not announce anything,
    // so the assertions above cannot be passing off some unrelated player toast.
    const { w } = mountPlayer();
    modal(w).vm.$emit('update:modelValue', true);
    modal(w).vm.$emit('update:modelValue', false);
    await nextTick();
    expect(useToastStore().toasts).toHaveLength(0);
  });
});

describe('Player — chrome auto-hide', () => {
  it('hides the chrome after the idle timeout while playing, reveals on pointer move', async () => {
    vi.useFakeTimers();
    const { w, video } = mountPlayer({ idleTimeout: 1000 });
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(w.classes()).not.toContain('is-chrome-hidden');
    vi.advanceTimersByTime(1100);
    await nextTick();
    expect(w.classes()).toContain('is-chrome-hidden');

    await w.trigger('pointermove');
    expect(w.classes()).not.toContain('is-chrome-hidden');
  });

  it('always shows the chrome while paused (never hides)', async () => {
    vi.useFakeTimers();
    const { w, video } = mountPlayer({ idleTimeout: 500 });
    video.dispatchEvent(new Event('pause'));
    await nextTick();
    vi.advanceTimersByTime(2000);
    await nextTick();
    expect(w.classes()).not.toContain('is-chrome-hidden');
  });

  it('pins the chrome open when the video ends without a pause event (Safari quirk)', async () => {
    // Safari fires `ended` but NOT `pause`, so `playing` stays true and the
    // idle-hide scheduled during playback would blank the end-of-video chrome
    // (and the bottom-right up-next card) until a mouse move. onEnded() must
    // cancel that hide and keep the chrome visible.
    vi.useFakeTimers();
    const { w, video } = mountPlayer({ idleTimeout: 1000 });
    video.dispatchEvent(new Event('play'));
    await nextTick();
    video.dispatchEvent(new Event('ended')); // no preceding `pause`
    await nextTick();
    vi.advanceTimersByTime(2000); // the pending idle-hide would have fired by now
    await nextTick();
    expect(w.classes()).not.toContain('is-chrome-hidden');
  });
});

describe('Player — center transport ±10s (AD-14 / W109 S505)', () => {
  /** Seed the store to a known position/duration via a real `timeupdate`. */
  async function seed(video: HTMLVideoElement, state: Record<string, number | boolean>, position: number, duration: number) {
    state.duration = duration;
    state.currentTime = position;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
  }
  function skips(w: ReturnType<typeof mount>) {
    return w.findAll('.player__center-skip');
  }

  it('renders a replay-10 and a forward-10 button flanking the center play/pause when the chrome is up', () => {
    const { w } = mountPlayer();
    const [back, fwd] = skips(w);
    expect(skips(w)).toHaveLength(2);
    expect(back!.attributes('aria-label')).toBe('Back 10 seconds');
    expect(fwd!.attributes('aria-label')).toBe('Forward 10 seconds');
    // the play/pause stays in the middle of the trio
    expect(w.find('.player__bigplay').exists()).toBe(true);
    // and the numeric badge carries the step
    expect(back!.text()).toContain('10');
    expect(fwd!.text()).toContain('10');
  });

  it('forward/backward skip move the playhead by exactly +10 / −10 seconds', async () => {
    const { w, video, state } = mountPlayer();
    await seed(video, state, 100, 300);
    expect(usePlayerStore().position).toBe(100);
    const [back, fwd] = skips(w);
    await fwd!.trigger('click');
    expect(state.currentTime).toBe(110); // +10 from the store position
    // playback would now report 110 to the store; propagate it so the next skip
    // is measured from the new position (each skip is relative to `player.position`).
    await seed(video, state, 110, 300);
    await back!.trigger('click');
    expect(state.currentTime).toBe(100); // −10 back to the start
  });

  it('clamps the skip at both media boundaries (never negative, never past duration)', async () => {
    const { w, video, state } = mountPlayer();
    await seed(video, state, 5, 300);
    const [back] = skips(w);
    await back!.trigger('click');
    expect(state.currentTime).toBe(0); // max(0, 5−10)
    await seed(video, state, 295, 300);
    const [, fwd] = skips(w);
    await fwd!.trigger('click');
    expect(state.currentTime).toBe(300); // min(300, 295+10)
  });

  it('drives the SAME relative-skip action as the keyboard L/J chord (a shared seekBy)', async () => {
    // The center forward button and the `L` shortcut must be behaviorally identical
    // — both are the one `seekBy(+10)` action, not a re-implementation.
    // Keyboard leg runs while its player is the ONLY one mounted: the global keymap honors
    // `defaultPrevented` (UI-S1), so with two players bound the first-bound one consumes the key
    // and the second correctly ignores it — one keystroke drives one player.
    const b = mountPlayer();
    await seed(b.video, b.state, 100, 600);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'l', bubbles: true, cancelable: true }));
    await nextTick();
    const viaKeyboard = b.state.currentTime;

    const a = mountPlayer();
    await seed(a.video, a.state, 100, 600);
    await a.w.findAll('.player__center-skip')[1]!.trigger('click');
    const viaButton = a.state.currentTime;

    expect(viaButton).toBe(110);
    expect(viaKeyboard).toBe(viaButton);
  });

  it('drops both skip targets from the DOM once the chrome auto-hides, so a hidden cluster is not focus-reachable (AD-11)', async () => {
    vi.useFakeTimers();
    const { w } = mountPlayer({ idleTimeout: 1000 });
    // Control — visible (and therefore focusable) while the chrome is up.
    expect(skips(w)).toHaveLength(2);
    w.find('video').element.dispatchEvent(new Event('play'));
    await nextTick();
    vi.advanceTimersByTime(1100);
    await nextTick();
    expect(w.classes()).toContain('is-chrome-hidden');
    // Hidden ≠ focusable: the buttons are gone, not merely faded.
    expect(skips(w)).toHaveLength(0);
  });
});

describe('Player — hidden-chrome focus containment (AD-11 / W110 S512)', () => {
  async function hideChrome(w: ReturnType<typeof mount>) {
    // Play (reveals + schedules the idle hide), then let the idle timeout elapse so
    // `showChrome` flips false through the real auto-hide path — not by hand.
    w.find('video').element.dispatchEvent(new Event('play'));
    await nextTick();
    vi.advanceTimersByTime(1100);
    await nextTick();
    expect(w.classes()).toContain('is-chrome-hidden');
  }

  it('blurs a focused surviving control when the chrome auto-hides', async () => {
    vi.useFakeTimers();
    const { w } = mountPlayer({ idleTimeout: 1000 });
    // `attachTo: document.body` — jsdom tracks real focus, so this is the genuine
    // focus model a D-pad would drive (not a stub).
    const back = w.find('.player__back').element as HTMLElement;
    back.focus();
    // focusing bubbles a `focusin` the container answers by revealing chrome —
    // that is correct; hide again through the timer the reveal re-armed.
    await hideChrome(w);
    // Focus moved OUT of the now-invisible control (blur, not inert: inert is Chrome 102).
    expect(document.activeElement).not.toBe(back);
  });

  it('removes the surviving chrome clusters from the tab order while hidden', async () => {
    vi.useFakeTimers();
    const { w } = mountPlayer({ idleTimeout: 1000 });
    const back = w.find('.player__back');
    const bigplay = w.find('.player__bigplay');
    // Control — focusable (no tabindex) while the chrome is up.
    expect(back.attributes('tabindex')).toBeUndefined();
    expect(bigplay.attributes('tabindex')).toBeUndefined();
    await hideChrome(w);
    // Hidden ≠ focus-reachable: both faded clusters are pulled out of the tab order.
    expect(w.find('.player__back').attributes('tabindex')).toBe('-1');
    expect(w.find('.player__bigplay').attributes('tabindex')).toBe('-1');
  });

  it('restores tab order when the chrome shows again', async () => {
    vi.useFakeTimers();
    const { w } = mountPlayer({ idleTimeout: 1000 });
    await hideChrome(w);
    expect(w.find('.player__back').attributes('tabindex')).toBe('-1');
    // Any reveal gesture brings the chrome back and re-focuses the same controls.
    w.find('.player').trigger('pointermove');
    await nextTick();
    expect(w.classes()).not.toContain('is-chrome-hidden');
    expect(w.find('.player__back').attributes('tabindex')).toBeUndefined();
    expect(w.find('.player__bigplay').attributes('tabindex')).toBeUndefined();
  });
});

describe('Player — final-position flush on teardown (W109 S506)', () => {
  it('flushes the final playback position via the shared reporter on unmount', async () => {
    const reportFinal = vi.fn().mockResolvedValue(undefined);
    const { w } = mountPlayer({}, { resumeReporter: { report: vi.fn(), finish: vi.fn(), reportFinal } });
    // Not called while mounted — only on teardown.
    expect(reportFinal).not.toHaveBeenCalled();
    w.unmount();
    expect(reportFinal).toHaveBeenCalledTimes(1);
  });

  it('does not crash on unmount when no resume reporter is provided', () => {
    // Default mount passes no provider → `resumeReporter` is null; the optional-chained
    // flush must be a silent no-op, never a teardown throw.
    const { w } = mountPlayer();
    expect(() => w.unmount()).not.toThrow();
  });
});

describe('Player — keyboard shortcuts', () => {
  function key(k: string, target: EventTarget = document) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }

  it('toggles play with the k key (global, while mounted)', async () => {
    const { video, state } = mountPlayer();
    state.paused = true;
    key('k');
    await nextTick();
    expect(video.play).toHaveBeenCalled();
  });

  it('opens the help overlay with ?', async () => {
    const { w } = mountPlayer();
    expect(w.find('[role="dialog"]').exists()).toBe(false);
    key('?');
    await nextTick();
    expect(w.find('[role="dialog"]').exists()).toBe(true);
  });

  it('emits captions/theater/pip for c/t/p', async () => {
    const { w } = mountPlayer();
    key('c');
    key('t');
    key('p');
    await nextTick();
    expect(w.emitted('captions')).toHaveLength(1);
    expect(w.emitted('theater')).toHaveLength(1);
    expect(w.emitted('pip')).toHaveLength(1);
  });

  it('steps playback speed up the ladder with >', async () => {
    const { video } = mountPlayer();
    const store = usePlayerStore();
    expect(store.rate).toBe(1);
    key('>');
    await nextTick();
    expect(store.rate).toBe(1.25);
    expect(video.playbackRate).toBe(1.25); // mirrored onto the element
  });

  it('does not fire shortcuts while typing in an input', async () => {
    const { video } = mountPlayer();
    const input = document.createElement('input');
    document.body.appendChild(input);
    key('k', input);
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
    input.remove();
  });

  it('seeks ±5s with the arrow keys and to % with a digit', async () => {
    const { video, state } = mountPlayer();
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate')); // store.position = 100
    await nextTick();
    key('ArrowLeft');
    expect(state.currentTime).toBe(95);
    key('5'); // 50% of 200
    expect(state.currentTime).toBe(100);
  });

  it('frame-steps only while paused', async () => {
    const { video, state } = mountPlayer();
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    key(','); // paused by default → steps back ~1/30s
    expect(state.currentTime).toBeCloseTo(100 - 1 / 30, 4);

    video.dispatchEvent(new Event('play')); // now playing
    await nextTick();
    const before = state.currentTime;
    key('.');
    expect(state.currentTime).toBe(before); // no frame-step while playing
  });

  it('nudges volume with the up arrow', async () => {
    const { video } = mountPlayer();
    const store = usePlayerStore();
    store.setVolume(0.5);
    await nextTick();
    key('ArrowUp');
    await nextTick();
    expect(store.volume).toBeCloseTo(0.55);
    expect(video.volume).toBeCloseTo(0.55);
  });

  it('suppresses player shortcuts while the help overlay is open', async () => {
    const { w, video, state } = mountPlayer();
    state.paused = true;
    key('?'); // open help
    await nextTick();
    expect(w.find('[role="dialog"]').exists()).toBe(true);
    key('k'); // should be ignored while the modal is open
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
  });

  it('opens the help overlay from the control-bar button too', async () => {
    const { w } = mountPlayer();
    const helpBtn = w.findAll('.player__btnrow .player__iconbtn').find((b) => b.attributes('aria-label') === 'Keyboard shortcuts');
    expect(helpBtn).toBeTruthy();
    await helpBtn!.trigger('click');
    expect(w.find('[role="dialog"]').exists()).toBe(true);
  });

  // R6.4c GAP-1 (cross-cutting): the player must NOT act on modifier-chord keys, so the global
  // ⌘K/Ctrl-K command-palette hotkey and OS/browser chords pass through without hijacking playback.
  // The guard (`shortcuts.ts`: `if (e.ctrlKey || e.metaKey || e.altKey) return`) was otherwise untested —
  // removing it would still pass every other test yet make ⌘K both open the palette AND toggle play.
  function keyWith(k: string, init: KeyboardEventInit, target: EventTarget = document) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
  }

  it('ignores modifier-chord keys (⌘K / Ctrl / Alt) so the command palette + OS shortcuts pass through', async () => {
    const { w, video, state } = mountPlayer();
    state.paused = true;
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate')); // store.position = 100
    await nextTick();

    keyWith('k', { metaKey: true }); // ⌘K belongs to the palette, not the player
    keyWith('k', { ctrlKey: true }); // Ctrl-K likewise
    keyWith('ArrowRight', { ctrlKey: true }); // OS word-skip chord must not seek
    keyWith('?', { altKey: true }); // must not open the help overlay
    await nextTick();

    expect(video.play).not.toHaveBeenCalled(); // play never toggled
    expect(state.currentTime).toBe(100); // never seeked
    expect(w.find('[role="dialog"]').exists()).toBe(false); // help never opened

    // sanity: the SAME keys WITHOUT a modifier still work (the guard is modifier-specific, not a blanket off)
    key('k');
    await nextTick();
    expect(video.play).toHaveBeenCalled();
  });

  // UI-S1 (UI-2): event arbitration. The global keymap listens on `document`, so a focused control sees
  // the key first. When that control consumes it (`preventDefault()`), the player must NOT act on the same
  // keystroke — otherwise ArrowLeft on a focused slider/button seeks twice (or seeks when it shouldn't).
  it('ignores a keydown already preventDefaulted by a focused control (no double-consume)', async () => {
    const { video, state } = mountPlayer();
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate')); // store.position = 100
    await nextTick();

    const btn = document.createElement('button');
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') e.preventDefault(); // the control handles its own arrow
    });
    document.body.appendChild(btn);
    btn.focus();
    key('ArrowLeft', btn);
    await nextTick();
    expect(state.currentTime).toBe(100); // the global seek did not fire

    // sanity: an UN-prevented arrow (ArrowRight) from the same focused button still seeks (guard is not a blanket off)
    key('ArrowRight', btn);
    expect(state.currentTime).toBe(105);
    btn.remove();
  });

  it('seeks exactly once when ArrowLeft lands on the focused Scrubber (slider consumes the key)', async () => {
    const { w, video, state } = mountPlayer();
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate')); // store.position = 100
    await nextTick();

    // Count seeks applied to the element: both the Scrubber's own step and a stray global seekBy(-5) read
    // the same (not-yet-updated) store position, so the end value alone can't tell one seek from two.
    let seeks = 0;
    Object.defineProperty(video, 'currentTime', {
      configurable: true,
      get: () => state.currentTime,
      set: (v) => {
        seeks++;
        state.currentTime = v as number;
      },
    });

    const scrub = w.findComponent(Scrubber).element as HTMLElement;
    scrub.focus();
    key('ArrowLeft', scrub);
    await nextTick();
    // Scrubber's own 5s step applied exactly once; without the defaultPrevented guard the global map
    // would seekBy(-5) a second time for the same keystroke.
    expect(seeks).toBe(1);
    expect(state.currentTime).toBe(95);
  });

  // R6.4c GAP-2: the global keydown listener is bound on the document; it must be UNBOUND on unmount so a
  // route-leave leaves no leaked listener (a stray key would otherwise drive a torn-down player). The suite's
  // afterEach unmounts for hygiene but never asserts the teardown. NB a post-unmount `key()` dispatch can't
  // lock this — the player's internal video ref is null after unmount, so a leaked handler no-ops anyway —
  // so we assert the lifecycle contract directly: every document `keydown` handler bound on mount is removed
  // on unmount (skipping the `onBeforeUnmount` removeEventListener makes this fail).
  it('unbinds its global keydown listener on unmount (no leaked document listener)', () => {
    const add = vi.spyOn(document, 'addEventListener');
    const remove = vi.spyOn(document, 'removeEventListener');
    // Mount inline (NOT via mountPlayer) so this test owns its single unmount — mountPlayer pushes to the
    // shared `mounted[]` registry that afterEach also unmounts, and the double-unmount would emit a [Vue warn].
    const w = mount(Player, { props: { media: media(), streamUrl: 'http://x/stream' }, attachTo: document.body });
    const bound = add.mock.calls.filter(([type]) => type === 'keydown').map(([, fn]) => fn);
    expect(bound.length).toBeGreaterThanOrEqual(1); // the player binds the global keymap on mount
    w.unmount();
    // Each keydown handler bound on mount must be removed on unmount. (`unbound` may be a SUPERSET: a
    // focus-trap's onBeforeUnmount fires a capture-phase keydown removal even though its trap was never
    // activated here — harmless, and `toContain` only requires that each mount-bound handler is removed.)
    const unbound = remove.mock.calls.filter(([type]) => type === 'keydown').map(([, fn]) => fn);
    for (const fn of bound) expect(unbound).toContain(fn);
  });
});

describe('Player — captions (R3.5)', () => {
  function key(k: string, target: EventTarget = document) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }

  /** Shadow the real (empty) jsdom textTracks with a fake subtitle list. */
  function injectSubtitleTracks(video: HTMLVideoElement, defs: { lang: string; label: string }[]) {
    const tracks = defs.map((d) => ({
      kind: 'subtitles',
      language: d.lang,
      label: d.label,
      mode: 'disabled',
      activeCues: null as { text: string }[] | null,
      addEventListener() {},
      removeEventListener() {},
    }));
    const list: Record<number, unknown> & { length: number } = { length: tracks.length };
    tracks.forEach((t, i) => (list[i] = t));
    Object.defineProperty(video, 'textTracks', { configurable: true, get: () => list });
    return tracks;
  }

  /** Shadow the real jsdom audioTracks with a fake list of enable-able tracks. */
  function injectAudioTracks(video: HTMLVideoElement, count: number) {
    const tracks = Array.from({ length: count }, (_, i) => ({ language: `a${i}`, label: `Audio ${i + 1}`, id: `a${i}`, enabled: i === 0 }));
    const list: Record<number, unknown> & { length: number } = { length: count };
    tracks.forEach((t, i) => (list[i] = t));
    Object.defineProperty(video, 'audioTracks', { configurable: true, get: () => list });
    return tracks;
  }

  it('renders the captions menu button in the control row', () => {
    const { w } = mountPlayer();
    expect(w.find('.capmenu__btn').exists()).toBe(true);
  });

  it('captions are ON at load when defaultSubtitleLang matches an available track', async () => {
    usePreferencesStore().defaultSubtitleLang = 'en'; // before the player store seeds from it
    const { w, video } = mountPlayer();
    const tracks = injectSubtitleTracks(video, [{ lang: 'en', label: 'English' }]);
    tracks[0].activeCues = [{ text: 'Fear is the mind-killer' }];
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBe('en'); // seeded from the default
    expect(w.find('.capmenu__btn').attributes('aria-label')).toBe('Captions (on)');
    expect(w.find('.player__caption-line').text()).toBe('Fear is the mind-killer');
  });

  it('captions stay OFF at load when the default matches no track', async () => {
    // default is null (storage cleared in beforeEach) → off even though a track exists
    const { w, video } = mountPlayer();
    injectSubtitleTracks(video, [{ lang: 'en', label: 'English' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBeNull();
    expect(w.find('.capmenu__btn').attributes('aria-label')).toBe('Captions (off)');
    expect(w.find('.player__captions').exists()).toBe(false);
  });

  it('the c key toggles captions on/off when a track is available', async () => {
    const { video } = mountPlayer();
    const store = usePlayerStore();
    injectSubtitleTracks(video, [{ lang: 'en', label: 'English' }]);
    video.dispatchEvent(new Event('loadedmetadata')); // refreshes the track list
    await nextTick();
    expect(store.subtitleLang).toBeNull(); // off by default (no defaultSubtitleLang)
    key('c');
    await nextTick();
    expect(store.subtitleLang).toBe('en'); // turned on (first/only track)
    key('c');
    await nextTick();
    expect(store.subtitleLang).toBeNull(); // toggled back off
  });

  it('the c key is a no-op (still emits) when there are no tracks', async () => {
    const { w } = mountPlayer();
    const store = usePlayerStore();
    key('c');
    await nextTick();
    expect(store.subtitleLang).toBeNull();
    expect(w.emitted('captions')).toHaveLength(1); // host hook still fires
  });

  it('suppresses transport shortcuts while the captions menu is open', async () => {
    const { w, video, state } = mountPlayer();
    state.paused = true;
    await w.find('.capmenu__btn').trigger('click'); // v-model:open → captionsMenuOpen = true
    await nextTick();
    expect(w.find('.capmenu__panel').exists()).toBe(true);
    key('k'); // would normally toggle play
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
  });

  // UI-S2 / UI-1: the shortcut gate must cover EVERY overlay the Player mounts, not
  // just help/captions/chapters. Otherwise a keystroke typed into (or a D-pad arrow
  // pressed inside) the join dialog / subtitle-search modal also drives playback
  // behind it — the Tizen D-pad leak class. One pin per overlay, each with a
  // close-it-again CONTROL so the gate is proven to re-arm, not to stick off.
  it('suppresses transport shortcuts while the SyncPlay join dialog is open (re-arms on close)', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline')))); // opening lists rooms; keep it off the wire
    const { w, video, state } = mountPlayer();
    state.paused = true;
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate')); // store.position = 100
    await w.find('.player__syncplay').trigger('click'); // the real trigger → showSyncPlayModal = true
    await flushPromises();
    expect(w.findComponent(SyncPlayModal).props('modelValue')).toBe(true);
    key('k'); // would normally toggle play
    key('ArrowRight'); // would normally seek +5s (the D-pad leak)
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
    expect(state.currentTime).toBe(100);

    // CONTROL: closing the dialog re-arms the global keymap
    w.findComponent(SyncPlayModal).vm.$emit('update:modelValue', false);
    await nextTick();
    key('k');
    key('ArrowRight');
    await nextTick();
    expect(video.play).toHaveBeenCalledTimes(1);
    expect(state.currentTime).toBe(105);
  });

  it('suppresses transport shortcuts while the subtitle-search modal is open (re-arms on close)', async () => {
    const { w, video, state } = mountPlayer();
    state.paused = true;
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate')); // store.position = 100
    await w.find('.capmenu__btn').trigger('click'); // open the captions menu…
    await nextTick();
    await w.find('.capmenu__add').trigger('click'); // …"Add subtitles" closes it and opens SubtitleSearch
    await nextTick();
    expect(w.find('.capmenu__panel').exists()).toBe(false); // the captions-menu leg is NOT what gates here
    expect(w.findComponent(SubtitleSearch).props('open')).toBe(true);
    key('k');
    key('ArrowRight');
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
    expect(state.currentTime).toBe(100);

    // CONTROL: closing the modal re-arms the global keymap
    w.findComponent(SubtitleSearch).vm.$emit('update:open', false);
    await nextTick();
    key('k');
    key('ArrowRight');
    await nextTick();
    expect(video.play).toHaveBeenCalledTimes(1);
    expect(state.currentTime).toBe(105);
  });

  it('suppresses transport shortcuts while the similar-by-marker modal is open (re-arms on close; UI-S2)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ items: [], marker_type: 'intro', around: 30, position: 5000 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
    const { w, video, state } = mountPlayer({ markers: [{ id: 'mk1', type: 'intro' as const, startMs: 5000, endMs: 35000, label: 'Intro' }] });
    state.paused = true;
    state.duration = 200;
    state.currentTime = 100;
    video.dispatchEvent(new Event('timeupdate'));
    w.findComponent(MarkerTimeline).vm.$emit('similar', 'intro', 5000);
    await nextTick();
    key('k');
    key('ArrowRight');
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
    expect(state.currentTime).toBe(100);

    // CONTROL: closing the modal re-arms the global keymap
    await w.findAllComponents({ name: 'Modal' }).find((m) => m.props('modelValue') === true)?.vm.$emit('update:modelValue', false);
    await nextTick();
    key('k');
    key('ArrowRight');
    await nextTick();
    expect(video.play).toHaveBeenCalledTimes(1);
    expect(state.currentTime).toBe(105);
  });

  it('renders caption cues in the overlay for the active track', async () => {
    const { w, video } = mountPlayer();
    const store = usePlayerStore();
    const tracks = injectSubtitleTracks(video, [{ lang: 'en', label: 'English' }]);
    tracks[0].activeCues = [{ text: 'Spice flows' }];
    video.dispatchEvent(new Event('loadedmetadata'));
    store.setSubtitle('en');
    await nextTick();
    expect(w.find('.player__captions').exists()).toBe(true);
    expect(w.find('.player__caption-line').text()).toBe('Spice flows');
  });

  it('switches the audio track via the menu (applyAudioTrack + activeAudio)', async () => {
    const { w, video } = mountPlayer();
    const audio = injectAudioTracks(video, 2);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    await w.find('.capmenu__btn').trigger('click'); // open the menu
    await nextTick();
    const group = w.find('[aria-label="Audio track"]');
    expect(group.exists()).toBe(true); // shown only because there are 2 audio tracks
    await group.findAll('[role="radio"]')[1].trigger('click');
    await nextTick();
    expect(audio[1].enabled).toBe(true);
    expect(audio[0].enabled).toBe(false);
  });
});

describe('Player — server subtitle sidecars (U4)', () => {
  type Track = { index: number; language: string; label: string; default: boolean; url: string };
  function srvTrack(over: Partial<Track> = {}): Track {
    return { index: 0, language: 'eng', label: 'English', default: false, url: 'http://x/hls/j/sub-0.vtt', ...over };
  }

  /** Shadow jsdom's (empty) textTracks with a fake subtitle list so the default
   *  selection can resolve a native track by its key (== language/label). */
  function injectSubtitleTracks(video: HTMLVideoElement, defs: { lang: string; label: string }[]) {
    const tracks = defs.map((d) => ({
      kind: 'subtitles',
      language: d.lang,
      label: d.label,
      mode: 'disabled',
      activeCues: null as { text: string }[] | null,
      addEventListener() {},
      removeEventListener() {},
    }));
    const list: Record<number, unknown> & { length: number } = { length: tracks.length };
    tracks.forEach((t, i) => (list[i] = t));
    Object.defineProperty(video, 'textTracks', { configurable: true, get: () => list });
    return tracks;
  }

  /** Flush ONE macrotask so `CaptionOverlay`'s `setTimeout(0)` deferred mode
   *  re-check (S13) actually runs — under REAL timers, exactly as it does in a
   *  browser. `nextTick()` only drains the microtask/render queue and will never
   *  fire it, so a test that omits this asserts on the pre-re-check state. */
  async function flushDeferredRecheck(): Promise<void> {
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
  }

  it('renders a <track> per server subtitle track with the right src/srclang/label (no native default attr)', async () => {
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'eng', label: 'English 1', default: true, url: 'http://x/hls/j/sub-0.vtt' }),
      srvTrack({ index: 1, language: 'jpn', label: 'Japanese', default: false, url: 'http://x/hls/j/sub-1.vtt' }),
    ];
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    await nextTick();
    const tracks = w.findAll('video track');
    expect(tracks).toHaveLength(2);
    expect(tracks[0].attributes('src')).toBe('http://x/hls/j/sub-0.vtt');
    expect(tracks[0].attributes('srclang')).toBe('eng');
    expect(tracks[0].attributes('label')).toBe('English 1');
    // S13: the native `:default` binding was removed — even a server-default track
    // (default:true) must NOT carry the native `default` attribute, so it cannot
    // fight the JS mode management. `maybeApplyServerDefault`/`applyTrackModes` are
    // the sole owners of each track's mode (see the "selects the server default
    // track…" test below for the JS path that actually applies it on load).
    expect(tracks[0].attributes('default')).toBeUndefined();
    expect(tracks[1].attributes('src')).toBe('http://x/hls/j/sub-1.vtt');
    expect(tracks[1].attributes('default')).toBeUndefined();
  });

  it('renders no <track> for a direct-play source (no server sidecars)', () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    expect(w.findAll('video track')).toHaveLength(0);
  });

  it('adds the <track> elements reactively when tracks arrive late on a poll', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    expect(w.findAll('video track')).toHaveLength(0);
    tc().subtitleTracks.value = [srvTrack({ url: 'http://x/hls/j/sub-0.vtt' })];
    await nextTick();
    const tracks = w.findAll('video track');
    expect(tracks).toHaveLength(1);
    expect(tracks[0].attributes('src')).toBe('http://x/hls/j/sub-0.vtt');
  });

  it('selects the server default track when the user has no persisted caption preference', async () => {
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'eng', label: 'English', default: false }),
      srvTrack({ index: 1, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j/sub-1.vtt' }),
    ];
    const { w, video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    injectSubtitleTracks(video, [{ lang: 'eng', label: 'English' }, { lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata')); // refreshTracks → maybeApplyServerDefault
    tc().state.value = 'ready'; // reveal the chrome so the menu button renders
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBe('jpn'); // honored the server default
    expect(w.find('.capmenu__btn').attributes('aria-label')).toBe('Captions (on)');
  });

  // ---- S13 acceptance: the server default must PAINT, not merely be selected ----
  // The test above proves the SELECTION half (store + menu label) and the
  // CaptionOverlay unit tests prove the PAINT half in isolation; neither joins
  // them, so nothing asserted the step's actual sentence — "a title with a
  // server-flagged default subtitle shows captions without a manual toggle".
  // These two do, end-to-end through the real Player → CaptionOverlay tree with
  // ZERO user interaction (no click, no keypress, no store.setSubtitle()).
  //
  // ⚠️ MEASURED LIMIT (2026-08-02, jsdom 29.1.1): jsdom never loads media, so on a
  // REAL <video>/<track> in this environment `video.readyState === 0`,
  // `trackEl.readyState === 0` (never 1/2), `video.textTracks.length === 0` even
  // with <track> children, and `trackEl.track` is `undefined` (unimplemented).
  // That is why every caption test here shadows `textTracks` with a double: the
  // overlay's `trackElementFor` identity match (`el.track === track`) can never
  // succeed against a real jsdom <track>, so the `<track>` `load`-listener branch
  // is unreachable from a Player mount and only the S13 deferred re-check runs.
  // The browser half of the AC is therefore NOT provable here — see the worklog.

  it('paints the server-default subtitle in the overlay on load, with no user interaction (S13)', async () => {
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'eng', label: 'English', default: false }),
      srvTrack({ index: 1, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j/sub-1.vtt' }),
    ];
    const { w, video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    const tracks = injectSubtitleTracks(video, [{ lang: 'eng', label: 'English' }, { lang: 'jpn', label: 'Japanese' }]);
    // The server default already has a cue active at t=0 — the case that used to
    // stay blank because the engine fires no `cuechange` for it.
    tracks[1].activeCues = [{ text: 'The sleeper must awaken' }];
    video.dispatchEvent(new Event('loadedmetadata')); // the ONLY input
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBe('jpn'); // selection half
    expect(w.find('.player__captions').exists()).toBe(true); // …and it actually paints
    expect(w.find('.player__caption-line').text()).toBe('The sleeper must awaken');
    expect(tracks[1].mode).toBe('hidden'); // parsed for our overlay, not painted natively
    expect(tracks[0].mode).toBe('disabled');
  });

  it('re-settles the server-default track and paints after a competing owner stamps on its mode (S13 deferred re-check, real timers)', async () => {
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j/sub-0.vtt' }),
    ];
    const { w, video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    const tracks = injectSubtitleTracks(video, [{ lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBe('jpn');
    expect(tracks[0].mode).toBe('hidden'); // the overlay bound and set the mode
    expect(w.find('.player__captions').exists()).toBe(false); // cues not surfaced yet → blank
    // A THIRD owner stamps on the mode after the overlay bound. In a browser this
    // is either the native `default` attribute (→ 'showing', the binding S13
    // removed) or hls.js's subtitle-track controller (→ 'disabled', which is why
    // hls-playback.ts pins `renderTextTracksNatively: false`). The sidecar's cue
    // becomes active with no `cuechange` — the blank-until-toggle state.
    tracks[0].mode = 'disabled';
    tracks[0].activeCues = [{ text: 'Fear is the mind-killer' }];
    await flushDeferredRecheck();
    expect(tracks[0].mode).toBe('hidden'); // re-asserted by the deferred applyTrackModes
    expect(w.find('.player__caption-line').text()).toBe('Fear is the mind-killer');
  });

  it('does NOT override an explicit persisted user caption choice with the server default', async () => {
    const prefs = usePreferencesStore();
    prefs.defaultSubtitleLang = 'eng'; // the user previously chose English
    prefs.subtitlePreferenceSet = true; // …explicitly (the signal the player now keys on)
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'eng', label: 'English', default: false }),
      srvTrack({ index: 1, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j/sub-1.vtt' }),
    ];
    const { video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    injectSubtitleTracks(video, [{ lang: 'eng', label: 'English' }, { lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBe('eng'); // the user's choice, NOT the server default 'jpn'
  });

  it('does NOT re-enable captions (server default) after the user explicitly turned them Off, even on a late poll', async () => {
    // Regression for the HIGH precedence bug: explicit "Off" (defaultSubtitleLang=null
    // + subtitlePreferenceSet=true) must be distinguishable from "no preference".
    const prefs = usePreferencesStore();
    prefs.defaultSubtitleLang = null; // the user chose Off …
    prefs.subtitlePreferenceSet = true; // … explicitly (an Off choice, not the unset state)
    const { video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    injectSubtitleTracks(video, [{ lang: 'eng', label: 'English' }, { lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBeNull(); // still off — no default applied yet (no tracks)
    // A track with default:true arrives late on a status poll → the deep watcher
    // re-runs refreshTracks → maybeApplyServerDefault. It must NOT flip captions on.
    tc().subtitleTracks.value = [
      srvTrack({ index: 1, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j/sub-1.vtt' }),
    ];
    await nextTick();
    await nextTick(); // the watcher schedules refreshTracks on nextTick
    expect(usePlayerStore().subtitleLang).toBeNull(); // captions stay OFF (user's explicit choice wins)
  });

  it('does NOT re-enable captions after an explicit Off when the source/episode switches', async () => {
    // The signal is persisted (global), so an explicit Off carries across episodes:
    // switching the media prop (which resets the per-source serverDefaultApplied flag)
    // must still not adopt the new source's server default.
    const prefs = usePreferencesStore();
    prefs.defaultSubtitleLang = null;
    prefs.subtitlePreferenceSet = true; // explicit Off
    const { w, video } = mountPlayer({ media: media({ id: 'ep1' }), streamUrl: 'http://x/Ep1.mkv' });
    injectSubtitleTracks(video, [{ lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBeNull();
    // Switch episode — fresh source with its own default:true track.
    await w.setProps({ media: media({ id: 'ep2' }), streamUrl: 'http://x/Ep2.mkv' });
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j2/sub-0.vtt' }),
    ];
    const video2 = w.find('video').element as HTMLVideoElement;
    injectSubtitleTracks(video2, [{ lang: 'jpn', label: 'Japanese' }]);
    video2.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBeNull(); // still off across the episode switch
  });

  it('does NOT override a manual language pick made BEFORE the server default first lands', async () => {
    // The user picks a caption (which sets subtitlePreferenceSet via CaptionsMenu)
    // before the default:true track arrives; a later poll must not override it.
    const { w, video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    injectSubtitleTracks(video, [{ lang: 'eng', label: 'English' }, { lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    tc().state.value = 'ready';
    await nextTick();
    // User picks English via the menu.
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    const engOpt = w.findAll('[aria-label="Subtitle track"] .capmenu__opt').find((n) => n.text().includes('English'));
    await engOpt!.trigger('click');
    expect(usePlayerStore().subtitleLang).toBe('eng');
    expect(usePreferencesStore().subtitlePreferenceSet).toBe(true);
    // A different default:true track arrives late.
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'eng', label: 'English', default: false }),
      srvTrack({ index: 1, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j/sub-1.vtt' }),
    ];
    await nextTick();
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBe('eng'); // user's pick survives the poll
  });

  it('applies the server default for a fresh source when the user has made NO choice', async () => {
    // Existing behavior preserved: no preference set → adopt the server default,
    // including after switching to a fresh source.
    const { w, video } = mountPlayer({ media: media({ id: 'ep1' }), streamUrl: 'http://x/Ep1.mkv' });
    expect(usePreferencesStore().subtitlePreferenceSet).toBe(false);
    injectSubtitleTracks(video, [{ lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    // Switch to a fresh episode whose server default is Japanese.
    await w.setProps({ media: media({ id: 'ep2' }), streamUrl: 'http://x/Ep2.mkv' });
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'jpn', label: 'Japanese', default: true, url: 'http://x/hls/j2/sub-0.vtt' }),
    ];
    const video2 = w.find('video').element as HTMLVideoElement;
    injectSubtitleTracks(video2, [{ lang: 'jpn', label: 'Japanese' }]);
    video2.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBe('jpn'); // fresh source adopts its server default
  });

  it('leaves captions off (no server default) when no track is flagged default and no preference is stored', async () => {
    tc().subtitleTracks.value = [srvTrack({ index: 0, language: 'eng', label: 'English', default: false })];
    const { video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    injectSubtitleTracks(video, [{ lang: 'eng', label: 'English' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(usePlayerStore().subtitleLang).toBeNull();
  });

  it('lists the server subtitle tracks in the CaptionsMenu (Off + each track)', async () => {
    tc().subtitleTracks.value = [
      srvTrack({ index: 0, language: 'eng', label: 'English' }),
      srvTrack({ index: 1, language: 'jpn', label: 'Japanese', url: 'http://x/hls/j/sub-1.vtt' }),
    ];
    const { w, video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    injectSubtitleTracks(video, [{ lang: 'eng', label: 'English' }, { lang: 'jpn', label: 'Japanese' }]);
    video.dispatchEvent(new Event('loadedmetadata'));
    tc().state.value = 'ready'; // reveal the chrome so the menu button is in the DOM
    await nextTick();
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    const group = w.find('[aria-label="Subtitle track"]');
    const labels = group.findAll('.capmenu__optlabel').map((n) => n.text());
    expect(labels).toEqual(['Off', 'English', 'Japanese']);
  });
});

describe('Player — direct-play playback-info tracks (audio menu + signed subtitle sidecars)', () => {
  /** A parsed playback-info audio_tracks entry (audio-relative `index`). */
  function paTrack(over: Partial<{ index: number; streamIndex: number; language: string; label: string; default: boolean }> = {}) {
    return { index: 0, streamIndex: 1, language: 'eng', label: 'English 5.1', default: true, ...over };
  }
  const twoAudio = [paTrack(), paTrack({ index: 1, streamIndex: 2, language: 'jpn', label: 'Japanese', default: false })];

  it('renders a <track> per playback-info subtitle on DIRECT play (signed VTT urls)', async () => {
    const { w } = mountPlayer({
      streamUrl: 'http://x/movie.mp4', // direct-playable → no transcode job/sidecars
      playbackSubtitleTracks: [
        { index: 0, language: 'eng', label: 'English', default: false, url: 'http://x/media/m1/subtitles/0.vtt?exp=1&sig=abc' },
        { index: 1, language: 'jpn', label: 'Japanese', default: false, url: 'http://x/media/m1/subtitles/1.vtt?exp=1&sig=def' },
      ],
    });
    await nextTick();
    const tracks = w.findAll('video track');
    expect(tracks).toHaveLength(2);
    expect(tracks[0].attributes('src')).toBe('http://x/media/m1/subtitles/0.vtt?exp=1&sig=abc');
    expect(tracks[0].attributes('srclang')).toBe('eng');
    expect(tracks[0].attributes('label')).toBe('English');
    expect(tracks[1].attributes('src')).toBe('http://x/media/m1/subtitles/1.vtt?exp=1&sig=def');
  });

  it('collapses a downloaded sidecar and its playback-info refresh (same path, fresh signed url) to ONE track', async () => {
    // FIX 1: the server re-mints a fresh signed URL (new exp/sig) on every
    // playback-info call, so the SAME external subtitle arrives with a different
    // full URL on refresh. Dedup keys on the URL PATH (query stripped), so it must
    // render exactly once — not twice.
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackSubtitleTracks: [] });
    // A subtitle is downloaded on-demand (signed url #1).
    const search = w.findComponent(SubtitleSearch);
    search.vm.$emit('added', {
      index: 5,
      language: 'fre',
      label: 'French',
      default: false,
      url: 'http://x/media/m1/subtitles/5.vtt?exp=1&sig=aaa',
    });
    await nextTick();
    expect(w.findAll('video track')).toHaveLength(1); // just the downloaded one
    // A playback-info refresh now advertises the SAME sidecar, freshly signed (#2).
    await w.setProps({
      playbackSubtitleTracks: [
        { index: 5, language: 'fre', label: 'French', default: false, url: 'http://x/media/m1/subtitles/5.vtt?exp=2&sig=bbb' },
      ],
    });
    await nextTick();
    const tracks = w.findAll('video track');
    expect(tracks).toHaveLength(1); // deduped on the stable path — NOT two urls
    expect(tracks[0].attributes('src')).toBe('http://x/media/m1/subtitles/5.vtt?exp=2&sig=bbb'); // the base (refresh) copy wins
  });

  it('de-dupes a RE-ADDED download by URL path, not the full signed url (ui-player-034)', async () => {
    // The merge leg above keys on the URL path — but `onSubtitleAdded` compared
    // the FULL url, so re-adding the same sidecar with a fresh `exp`/`sig` (the
    // server re-signs on every download) pushed a second entry into
    // `downloadedSubtitleTracks`. The merge's `seen` set is keyed off the BASE
    // tracks only, so both survive into `extra` and list two identical captions.
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackSubtitleTracks: [] });
    const search = w.findComponent(SubtitleSearch);
    search.vm.$emit('added', {
      index: 5,
      language: 'fre',
      label: 'French',
      default: false,
      url: 'http://x/media/m1/subtitles/5.vtt?exp=1&sig=aaa',
    });
    await nextTick();
    expect(w.findAll('video track')).toHaveLength(1); // just the first download
    // Re-adding the SAME sidecar, freshly signed, must not list a second entry.
    search.vm.$emit('added', {
      index: 5,
      language: 'fre',
      label: 'French',
      default: false,
      url: 'http://x/media/m1/subtitles/5.vtt?exp=2&sig=bbb',
    });
    await nextTick();
    const tracks = w.findAll('video track');
    expect(tracks).toHaveLength(1); // de-duped on the stable path — NOT two urls
    expect(tracks[0].attributes('src')).toBe('http://x/media/m1/subtitles/5.vtt?exp=1&sig=aaa'); // the first copy wins
    // CONTROL: a genuinely DIFFERENT path still adds.
    search.vm.$emit('added', {
      index: 6,
      language: 'spa',
      label: 'Spanish',
      default: false,
      url: 'http://x/media/m1/subtitles/6.vtt?exp=1&sig=ccc',
    });
    await nextTick();
    expect(w.findAll('video track')).toHaveLength(2);
  });

  it('does NOT render playback-info subtitles on the transcode path (the job sidecars own it)', () => {
    const { w } = mountPlayer({
      streamUrl: 'http://x/Dune.mkv', // transcode path
      playbackSubtitleTracks: [{ index: 0, language: 'eng', label: 'English', default: false, url: 'http://x/signed-0.vtt' }],
    });
    expect(w.findAll('video track')).toHaveLength(0); // tc.subtitleTracks is empty
  });

  it('shows the playback-info audio list in the CaptionsMenu on direct play (no native audioTracks)', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackAudioTracks: twoAudio });
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    const group = w.find('[aria-label="Audio track"]');
    expect(group.exists()).toBe(true); // menu shown even though video.audioTracks is unavailable
    const radios = group.findAll('[role="radio"]');
    expect(radios.map((r) => r.text())).toEqual(['English 5.1', 'Japanese']);
    expect(radios[0].attributes('aria-checked')).toBe('true'); // the server default is active
    expect(radios[1].attributes('aria-checked')).toBe('false');
  });

  it('shows ONE synthesized Original entry when playback-info advertises a single (muxed) track', async () => {
    // L2 (owner ruling 2026-11-06): audio exists but nothing is selectable —
    // the menu shows exactly one highlighted 'Original' entry instead of the
    // old hidden-empty state. The entry is Player-synthesized: the server's
    // stream label never reaches the menu here.
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackAudioTracks: [paTrack()] });
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    const group = w.find('[aria-label="Audio track"]');
    expect(group.exists()).toBe(true);
    const radios = group.findAll('[role="radio"]');
    expect(radios).toHaveLength(1);
    expect(radios[0].text()).toBe('Original');
    expect(radios[0].attributes('aria-checked')).toBe('true');
    // Clicking the synthesized entry must not fire any real branch — above all
    // the direct-play transcode fall-over (there is nothing to fall over for).
    await radios[0].trigger('click');
    await nextTick();
    expect(tc().start).not.toHaveBeenCalled();
    expect(tc().setAudioTrack).not.toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(false);
  });

  it('falls over to the HLS transcode on a non-default pick, then selects the hls.js track by index', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackAudioTracks: twoAudio });
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    await w.find('[aria-label="Audio track"]').findAll('[role="radio"]')[1].trigger('click');
    await nextTick();
    // The pick triggered the same fallback path as an undecodable codec…
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(w.find('.prep').exists()).toBe(true);
    // …and once the HLS session exposes its audio tracks, the matching one is picked
    // (audio-relative playback-info index == hls.js audioTracks order).
    tc().state.value = 'ready';
    tc().audioTracks.value = [
      { index: 0, name: 'English 5.1', lang: 'eng', default: true, autoselect: true },
      { index: 1, name: 'Japanese', lang: 'jpn', default: false, autoselect: false },
    ];
    await nextTick();
    expect(tc().setAudioTrack).toHaveBeenCalledWith(1);
  });

  it('picking the already-active (default) playback-info track is a no-op (no transcode)', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackAudioTracks: twoAudio });
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    await w.find('[aria-label="Audio track"]').findAll('[role="radio"]')[0].trigger('click');
    await nextTick();
    expect(tc().start).not.toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(false);
  });
});

describe('Player — prefs.defaultAudioLang auto-apply (ui-player-008)', () => {
  /** The two renditions an HLS (MSE) session exposes, in menu order. */
  function hlsPair() {
    return [
      { index: 0, name: 'English 5.1', lang: 'eng', default: true, autoselect: true },
      { index: 1, name: 'Japanese', lang: 'jpn', default: false, autoselect: false },
    ];
  }

  /** Shadow the real jsdom audioTracks with a fake enable-able native list
   *  (Safari-style enumeration; mirrors the captions describe's helper). */
  function injectNativeAudio(video: HTMLVideoElement, count: number) {
    const tracks = Array.from({ length: count }, (_, i) => ({ language: `a${i}`, label: `Audio ${i + 1}`, id: `a${i}`, enabled: i === 0 }));
    const list: Record<number, unknown> & { length: number } = { length: count };
    tracks.forEach((t, i) => (list[i] = t));
    Object.defineProperty(video, 'audioTracks', { configurable: true, get: () => list });
    return tracks;
  }

  it('applies the preferred language on the HLS path even though a rendition is already active', async () => {
    // ui-player-008: hls.js auto-selects its default rendition, so an active
    // index (0) always exists on the MSE path — the old `current >= 0` guard
    // read that as "explicit selection already active" and the preference was
    // dead for every Chrome/Firefox user.
    usePreferencesStore().defaultAudioLang = 'jpn';
    const { video } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    tc().state.value = 'ready';
    tc().audioTracks.value = hlsPair();
    // Establish the condition the name claims (the file's beforeEach resets the
    // index to -1, which would leave this spec green even with the old guard
    // back): on the MSE path an active rendition ALWAYS exists, so only the
    // flag may gate the auto-apply — never an index probe.
    tc().currentAudioTrack.value = 0; // hls.js settles the DEFAULT rendition
    video.dispatchEvent(new Event('loadedmetadata')); // refreshTracks → maybeApplyDefaultAudioLang
    await nextTick();
    expect(tc().setAudioTrack).toHaveBeenCalledTimes(1);
    expect(tc().setAudioTrack).toHaveBeenCalledWith(1); // the jpn rendition, by list position
    // Once per source: a later track-listing must not re-apply over the pick.
    // Re-asserted because the mocked controller never moves the index itself —
    // without this the second leg would run at -1, not on an active rendition.
    tc().currentAudioTrack.value = 0;
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(tc().setAudioTrack).toHaveBeenCalledTimes(1);
  });

  it('applies the preferred language on the native (Safari) path where track 0 is already enabled', async () => {
    // The rare pre-fix case was activeAudioIndex === -1; with a normal list
    // (track 0 enabled) the old guard bailed here too.
    usePreferencesStore().defaultAudioLang = 'a1';
    const { video } = mountPlayer();
    const audio = injectNativeAudio(video, 2);
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(audio[1].enabled).toBe(true);
    expect(audio[0].enabled).toBe(false);
  });

  it('a manual pick marks the preference applied, so a later track-listing cannot override it', async () => {
    // The Acceptance's second clause: onSelectAudio sets the flag itself (the
    // docblock once claimed a watch on effectiveActiveAudio did this — no such
    // watch ever existed), so a deliberate choice survives re-enumeration.
    usePreferencesStore().defaultAudioLang = 'jpn';
    const { w, video } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    tc().state.value = 'ready';
    tc().audioTracks.value = hlsPair();
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    // Deliberate pick of English (the already-active rendition) BEFORE any
    // enumeration-driven auto-apply has run (no loadedmetadata yet).
    await w.find('[aria-label="Audio track"]').findAll('[role="radio"]')[0].trigger('click');
    await nextTick();
    expect(tc().setAudioTrack).toHaveBeenCalledTimes(1);
    expect(tc().setAudioTrack).toHaveBeenCalledWith(0);
    // A later track-listing must NOT auto-apply jpn over the manual pick.
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(tc().setAudioTrack).toHaveBeenCalledTimes(1);
  });

  it('does NOT auto-apply on the playback-info branch: the transcode fall-over stays a human decision', async () => {
    // Deliberate info-branch posture (the finding's third clause): a pick on
    // the direct-play info list falls the session over to the on-demand HLS
    // transcode — a server job and a session restart — so the preference is
    // never auto-applied there.
    usePreferencesStore().defaultAudioLang = 'jpn';
    const { w, video } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackAudioTracks: [
      { index: 0, streamIndex: 1, language: 'eng', label: 'English 5.1', default: true },
      { index: 1, streamIndex: 2, language: 'jpn', label: 'Japanese', default: false },
    ] });
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(tc().start).not.toHaveBeenCalled(); // no transcode fired on the viewer's behalf
    expect(w.find('.prep').exists()).toBe(false);
    expect(tc().setAudioTrack).not.toHaveBeenCalled();
    // And the flag is NOT burned on this branch: once the session lands on
    // HLS (for any reason), the cheap rendition switch still honors the pref.
    tc().state.value = 'ready';
    tc().audioTracks.value = hlsPair();
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    expect(tc().setAudioTrack).toHaveBeenCalledWith(1);
  });
});

/** jsdom has no Fullscreen API (`document.fullscreenEnabled` is undefined) — opt in per test. */
function stubFullscreenEnabled(): void {
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: () => true });
}
function unstubFullscreenEnabled(): void {
  delete (document as { fullscreenEnabled?: unknown }).fullscreenEnabled;
}
const fullscreenBtn = (w: ReturnType<typeof mountPlayer>['w']) =>
  w.findAll('.player__btnrow .player__iconbtn').find((b) => (b.attributes('aria-label') ?? '').toLowerCase().includes('fullscreen'));

describe('Player — fullscreen & back', () => {
  beforeEach(stubFullscreenEnabled);
  afterEach(unstubFullscreenEnabled);

  it('emits back from the back button', async () => {
    const { w } = mountPlayer();
    await w.find('.player__back').trigger('click');
    expect(w.emitted('back')).toHaveLength(1);
  });

  it('requests fullscreen on the container', async () => {
    const req = vi.fn(() => Promise.resolve());
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: req });
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => null });
    const { w } = mountPlayer();
    await nextTick(); // fullscreenSupported is set in onMounted → button renders next tick
    await w.findAll('.player__btnrow .player__iconbtn').at(-1)!.trigger('click'); // fullscreen button
    expect(req).toHaveBeenCalled();
    expect(w.emitted('theater')).toBeUndefined();
  });

  it('tracks the fullscreenchange event into the button label', async () => {
    let fsEl: Element | null = null;
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => fsEl });
    const { w } = mountPlayer();
    await nextTick();
    const fsBtn = () => w.findAll('.player__btnrow .player__iconbtn').at(-1)!;
    expect(fsBtn().attributes('aria-label')).toBe('Fullscreen');
    fsEl = document.body;
    document.dispatchEvent(new Event('fullscreenchange'));
    await nextTick();
    expect(fsBtn().attributes('aria-label')).toBe('Exit fullscreen');
  });

  it('the f key requests fullscreen where the API is enabled (no theater fallback)', async () => {
    const req = vi.fn(() => Promise.resolve());
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: req });
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => null });
    const { w } = mountPlayer();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true, cancelable: true }));
    await nextTick();
    expect(req).toHaveBeenCalled();
    expect(w.emitted('theater')).toBeUndefined();
  });
});

describe('Player — fullscreen unsupported (UI-S3)', () => {
  it('hides the fullscreen control where document.fullscreenEnabled is not true (gated like PiP)', async () => {
    const { w } = mountPlayer(); // jsdom: document.fullscreenEnabled is undefined
    await nextTick();
    expect(fullscreenBtn(w)).toBeFalsy();
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: () => false });
    try {
      const { w: w2 } = mountPlayer();
      await nextTick();
      expect(fullscreenBtn(w2)).toBeFalsy();
    } finally {
      unstubFullscreenEnabled();
    }
  });

  it('the f key falls back to theater mode (TV webview) instead of a dead no-op', async () => {
    const req = vi.fn(() => Promise.resolve());
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: req });
    const { w } = mountPlayer();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true, cancelable: true }));
    await nextTick();
    expect(req).not.toHaveBeenCalled();
    expect(w.classes()).toContain('is-theater');
    expect(w.emitted('theater')).toEqual([[true]]);
  });
});

describe('Player — ambient & theater (R3.6)', () => {
  function key(k: string, target: EventTarget = document) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }
  const theaterBtn = (w: ReturnType<typeof mountPlayer>['w']) =>
    w.findAll('.player__btnrow .player__iconbtn').find((b) => (b.attributes('aria-label') ?? '').toLowerCase().includes('theater'));

  it('renders the ambient layer behind a framed stage', () => {
    const { w } = mountPlayer();
    expect(w.find('.player__stage').exists()).toBe(true);
    expect(w.findComponent(AmbientCanvas).exists()).toBe(true);
    // the stage holds the video; the ambient layer is its sibling (behind it)
    expect(w.find('.player__stage video').exists()).toBe(true);
  });

  it('drives the ambient from prefs.atmosphere, reduced-motion and playing', async () => {
    const { w, video } = mountPlayer();
    const amb = w.findComponent(AmbientCanvas);
    expect(amb.props('enabled')).toBe(true); // atmosphere defaults on
    expect(amb.props('playing')).toBe(false);
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(amb.props('playing')).toBe(true);
    usePreferencesStore().atmosphere = false;
    await nextTick();
    expect(amb.props('enabled')).toBe(false); // fully disable-able via the pref
  });

  it('toggles theater via the control-bar button (class + aria-pressed + emit payload)', async () => {
    const { w } = mountPlayer();
    const btn = theaterBtn(w)!;
    expect(btn).toBeTruthy();
    expect(btn.attributes('aria-pressed')).toBe('false');
    expect(w.classes()).not.toContain('is-theater');

    await btn.trigger('click');
    expect(w.classes()).toContain('is-theater');
    expect(btn.attributes('aria-pressed')).toBe('true');
    expect(btn.attributes('aria-label')).toBe('Exit theater mode');
    expect(w.emitted('theater')).toEqual([[true]]);

    await btn.trigger('click');
    expect(w.classes()).not.toContain('is-theater');
    expect(w.emitted('theater')).toEqual([[true], [false]]);
  });

  it('the t key toggles theater and boosts the ambient intensity', async () => {
    const { w } = mountPlayer();
    const amb = w.findComponent(AmbientCanvas);
    expect(amb.props('intensity')).toBe(1);
    key('t');
    await nextTick();
    expect(w.classes()).toContain('is-theater');
    expect(w.emitted('theater')!.at(-1)).toEqual([true]);
    expect(amb.props('intensity')).toBeCloseTo(1.35);
  });

  it('keeps the fullscreen button last in the control row (after theater)', async () => {
    stubFullscreenEnabled();
    try {
      const { w } = mountPlayer();
      await nextTick();
      const last = w.findAll('.player__btnrow .player__iconbtn').at(-1)!;
      expect(last.attributes('aria-label')).toBe('Fullscreen');
    } finally {
      unstubFullscreenEnabled();
    }
  });
});

describe('Player — PiP & Media Session (R3.7)', () => {
  function key(k: string, target: EventTarget = document) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }
  const pipBtn = (w: ReturnType<typeof mountPlayer>['w']) =>
    w.findAll('.player__btnrow .player__iconbtn').find((b) => (b.attributes('aria-label') ?? '').toLowerCase().includes('picture'));

  it('hides the PiP button where PiP is unsupported', () => {
    const { w } = mountPlayer(); // jsdom: document.pictureInPictureEnabled is undefined
    expect(pipBtn(w)).toBeFalsy();
  });

  it('shows the PiP button where supported and requests/exits PiP (button stays before fullscreen)', async () => {
    Object.defineProperty(document, 'pictureInPictureEnabled', { configurable: true, get: () => true });
    stubFullscreenEnabled();
    let pipEl: Element | null = null;
    Object.defineProperty(document, 'pictureInPictureElement', { configurable: true, get: () => pipEl });
    const exit = vi.fn(() => {
      pipEl = null;
      return Promise.resolve();
    });
    Object.defineProperty(document, 'exitPictureInPicture', { configurable: true, value: exit });
    const { w, video } = mountPlayer();
    const req = vi.fn(() => {
      pipEl = video;
      return Promise.resolve();
    });
    (video as unknown as { requestPictureInPicture: unknown }).requestPictureInPicture = req;

    await nextTick(); // pipSupported is set in onMounted → button renders next tick
    expect(pipBtn(w)).toBeTruthy();
    expect(w.findAll('.player__btnrow .player__iconbtn').at(-1)!.attributes('aria-label')).toBe('Fullscreen'); // still last
    await pipBtn(w)!.trigger('click');
    expect(req).toHaveBeenCalled();

    // a leave event flips the label back; an enter event sets it
    video.dispatchEvent(new Event('enterpictureinpicture'));
    await nextTick();
    expect(pipBtn(w)!.attributes('aria-label')).toBe('Exit picture-in-picture');
    video.dispatchEvent(new Event('leavepictureinpicture'));
    await nextTick();
    expect(pipBtn(w)!.attributes('aria-label')).toBe('Picture-in-picture');
    delete (document as { pictureInPictureEnabled?: unknown }).pictureInPictureEnabled;
    unstubFullscreenEnabled();
  });

  it('the p key emits pip for host hooks', async () => {
    const { w } = mountPlayer();
    key('p');
    await nextTick();
    expect(w.emitted('pip')).toHaveLength(1);
  });

  it('binds OS media-session handlers on mount and reports position state on state-change events (not timeupdate)', async () => {
    const setActionHandler = vi.fn();
    const setPositionState = vi.fn();
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: { metadata: null, playbackState: 'none', setActionHandler, setPositionState },
    });
    const { video, state } = mountPlayer();
    const actions = setActionHandler.mock.calls.map((c) => c[0]);
    expect(actions).toContain('play');
    expect(actions).toContain('pause');
    expect(actions).toContain('seekto');

    // timeupdate must NOT call setPositionState (UI-1.6 optimization)
    state.currentTime = 40;
    state.duration = 200;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(setPositionState).not.toHaveBeenCalled();

    // state-change events MUST call setPositionState
    setPositionState.mockClear();
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(setPositionState).toHaveBeenCalledTimes(1);

    setPositionState.mockClear();
    video.dispatchEvent(new Event('pause'));
    await nextTick();
    expect(setPositionState).toHaveBeenCalledTimes(1);

    setPositionState.mockClear();
    state.currentTime = 50;
    video.dispatchEvent(new Event('seeked'));
    await nextTick();
    expect(setPositionState).toHaveBeenCalledTimes(1);

    setPositionState.mockClear();
    state.playbackRate = 1.5;
    video.dispatchEvent(new Event('ratechange'));
    await nextTick();
    expect(setPositionState).toHaveBeenCalledTimes(1);

    setPositionState.mockClear();
    state.duration = 300;
    video.dispatchEvent(new Event('durationchange'));
    await nextTick();
    expect(setPositionState).toHaveBeenCalledTimes(1);

    // the registered handlers drive the element (OS media keys)
    const reg = Object.fromEntries(setActionHandler.mock.calls.filter((c) => typeof c[1] === 'function')) as Record<
      string,
      (d?: { seekTime?: number }) => void
    >;
    reg.play();
    expect(video.play).toHaveBeenCalled();
    reg.pause();
    expect(video.pause).toHaveBeenCalled();
    reg.seekto({ seekTime: 30 }); // store.duration is 200 from the timeupdate above
    expect(state.currentTime).toBe(30);
    delete (navigator as { mediaSession?: unknown }).mediaSession;
  });

  it('re-registers the current media (with its stream url) when the media prop changes', async () => {
    const { w } = mountPlayer();
    const store = usePlayerStore();
    expect(store.current?.id).toBe('m1');
    await w.setProps({ media: media({ id: 'm2', name: 'Arrival' }), streamUrl: 'http://x/m2' });
    expect(store.current?.id).toBe('m2');
    expect(store.streamUrl).toBe('http://x/m2');
  });

  it('resets the reused <video> currentTime to 0 when the media changes (next episode starts at the beginning)', async () => {
    // The element is reused across episode nav (no :key); on the transcode path the
    // browser never resets currentTime, so hls.js would re-attach at the previous
    // episode's position. Simulate being 75% into ep1, then switch to ep2.
    const { w, state } = mountPlayer({ media: media({ id: 'ep1', path: '/lib/Ep1.mkv' }), streamUrl: 'http://x/media/ep1/stream' });
    state.currentTime = 1350;
    await w.setProps({ media: media({ id: 'ep2', path: '/lib/Ep2.mkv' }), streamUrl: 'http://x/media/ep2/stream' });
    expect(state.currentTime).toBe(0);
  });

  it('tears down the media-session handlers on unmount', () => {
    const setActionHandler = vi.fn();
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: { metadata: null, playbackState: 'none', setActionHandler },
    });
    const { w } = mountPlayer();
    setActionHandler.mockClear();
    w.unmount();
    const clearedToNull = setActionHandler.mock.calls.filter((c) => c[1] === null).map((c) => c[0]);
    expect(clearedToNull).toContain('play');
    expect(clearedToNull).toContain('pause');
    delete (navigator as { mediaSession?: unknown }).mediaSession;
  });

  it('binds nexttrack/previoustrack on mount and routes them to queue advance / skip-back (player-033)', async () => {
    const setActionHandler = vi.fn();
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: { metadata: null, playbackState: 'none', setActionHandler },
    });
    const store = usePlayerStore();
    store.setQueue([media({ id: 'm2', name: 'Arrival' })]);
    const { w } = mountPlayer({ prevEpisode: media({ id: 'm0', name: 'Pilot' }) });
    const actions = setActionHandler.mock.calls.map((c) => c[0]);
    expect(actions).toContain('nexttrack');
    expect(actions).toContain('previoustrack');

    const reg = Object.fromEntries(setActionHandler.mock.calls.filter((c) => typeof c[1] === 'function')) as Record<
      string,
      () => void
    >;

    reg.previoustrack();
    expect(w.emitted('play-episode')?.[0]?.[0]).toMatchObject({ id: 'm0' });
    expect(store.current?.id).toBe('m1'); // prev is host-navigated (the Skip-back button's own path)

    reg.nexttrack();
    expect(store.current?.id).toBe('m2'); // advanced through store.next() — the up-next/Play-now path
    expect(w.emitted('play-next')?.[0]?.[0]).toMatchObject({ id: 'm2' });
    delete (navigator as { mediaSession?: unknown }).mediaSession;
  });

  it('nexttrack on an empty queue advances nothing and emits nothing (meaningless arm)', () => {
    const setActionHandler = vi.fn();
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: { metadata: null, playbackState: 'none', setActionHandler },
    });
    const store = usePlayerStore();
    const { w } = mountPlayer(); // queue empty — current is the only item
    const reg = Object.fromEntries(setActionHandler.mock.calls.filter((c) => typeof c[1] === 'function')) as Record<
      string,
      () => void
    >;
    reg.nexttrack();
    expect(store.current?.id).toBe('m1');
    expect(w.emitted('play-next')).toBeUndefined();
    delete (navigator as { mediaSession?: unknown }).mediaSession;
  });

  it('previoustrack without a prevEpisode prop emits nothing (meaningless arm)', () => {
    const setActionHandler = vi.fn();
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: { metadata: null, playbackState: 'none', setActionHandler },
    });
    const { w } = mountPlayer(); // no prevEpisode → the Skip-back affordance doesn't exist
    const reg = Object.fromEntries(setActionHandler.mock.calls.filter((c) => typeof c[1] === 'function')) as Record<
      string,
      () => void
    >;
    reg.previoustrack();
    expect(w.emitted('play-episode')).toBeUndefined();
    delete (navigator as { mediaSession?: unknown }).mediaSession;
  });
});

describe('Player — resume / up-next / transcode (R3.8)', () => {
  // ---- resume prompt --------------------------------------------------------
  it('shows the resume prompt on open when an in-band position is stored', () => {
    setActivePinia(createPinia());
    const store = usePlayerStore();
    store.saveResume('m1', 60, 200); // in the 30s–95% band
    const { w } = mountPlayer();
    expect(w.find('.resume').exists()).toBe(true);
    expect(w.find('.resume__time').text()).toBe('1:00');
  });

  it('does NOT show the resume prompt with no stored position', () => {
    const { w } = mountPlayer();
    expect(w.find('.resume').exists()).toBe(false);
  });

  it('Resume seeks to the stored position and plays, then hides the prompt', async () => {
    setActivePinia(createPinia());
    usePlayerStore().saveResume('m1', 60, 200);
    const { w, video, state } = mountPlayer();
    state.duration = 200; // duration known → seek applies immediately
    await w.find('.resume__btn--amber').trigger('click');
    expect(state.currentTime).toBe(60);
    expect(video.play).toHaveBeenCalled();
    expect(w.find('.resume').exists()).toBe(false);
  });

  it('defers the resume seek until loadedmetadata when the duration is unknown', async () => {
    setActivePinia(createPinia());
    usePlayerStore().saveResume('m1', 90, 300);
    const { w, video, state } = mountPlayer();
    state.duration = 0; // not loaded yet
    await w.find('.resume__btn--amber').trigger('click');
    expect(state.currentTime).toBe(0); // deferred
    state.duration = 300;
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(state.currentTime).toBe(90); // applied on metadata
  });

  it('Start over seeks to 0, clears the stored resume, and plays', async () => {
    setActivePinia(createPinia());
    const store = usePlayerStore();
    store.saveResume('m1', 60, 200);
    const { w, video, state } = mountPlayer();
    state.duration = 200;
    state.currentTime = 60;
    await w.find('.resume__btn--ghost').trigger('click');
    expect(state.currentTime).toBe(0);
    expect(store.resumePositionFor('m1')).toBeNull();
    expect(video.play).toHaveBeenCalled();
    expect(w.find('.resume').exists()).toBe(false);
  });

  it('dismisses the resume prompt once playback starts by other means', async () => {
    setActivePinia(createPinia());
    usePlayerStore().saveResume('m1', 60, 200);
    const { w, video } = mountPlayer();
    expect(w.find('.resume').exists()).toBe(true);
    video.dispatchEvent(new Event('play')); // e.g. the center button / OS key
    await nextTick();
    expect(w.find('.resume').exists()).toBe(false);
  });

  // ---- saveResume / evictToCapacity (UI-1.6) ---------------------------------
  // saveResume calls evictToCapacity ONLY when the id is NEW to the map.
  // This prevents redundant eviction runs when merely updating position on an
  // existing entry (which would otherwise cause unnecessary localStorage writes).
  it('saveResume with an EXISTING id does NOT increase map size (no eviction)', () => {
    setActivePinia(createPinia());
    const store = usePlayerStore();
    // Add several entries
    store.saveResume('id1', 60, 120);
    store.saveResume('id2', 60, 120);
    store.saveResume('id3', 60, 120);
    expect(Object.keys(store.resumeMap).length).toBe(3);

    // Updating an EXISTING id should NOT trigger eviction (no new entry added)
    store.saveResume('id1', 90, 120); // same id, updated position
    expect(Object.keys(store.resumeMap).length).toBe(3); // still 3, no eviction occurred
  });

  it('saveResume with a NEW id triggers evictToCapacity when at capacity (oldest LRU entry evicted)', () => {
    setActivePinia(createPinia());
    const store = usePlayerStore();
    // Add 200 entries via saveResume so lastTouched is set in order (id0=oldest, id199=newest)
    for (let i = 0; i < 200; i++) {
      store.saveResume(`id-${i}`, 60, 120);
    }

    // Adding a NEW id triggers evictToCapacity(200), evicting the oldest (id-0)
    store.saveResume('brand-new-id', 60, 120);

    // id-0 (oldest by lastTouched) was evicted, brand-new-id was added, id-1 through id-199 remain
    expect(store.resumeMap['brand-new-id']).toBe(60);
    expect(store.resumeMap['id-0']).toBeUndefined(); // evicted (oldest)
    expect(store.resumeMap['id-1']).toBe(60); // still present
    expect(Object.keys(store.resumeMap).length).toBe(200); // capped at 200
  });

  // ---- up-next + autoplay ---------------------------------------------------
  it('autoplay ON: shows the up-next card on end, counts down, and auto-advances via next()', async () => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    const store = usePlayerStore();
    store.setQueue([media({ id: 'm2', name: 'Arrival' })]);
    const { w, video } = mountPlayer();
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(w.find('.upnext').exists()).toBe(true);
    expect(w.find('.upnext__title').text()).toBe('Arrival');
    expect(w.find('.upnext__cd').text()).toBe('Starts in 8 seconds');

    vi.advanceTimersByTime(1000);
    await nextTick();
    expect(w.find('.upnext__cd').text()).toBe('Starts in 7 seconds');

    vi.advanceTimersByTime(7000); // reaches 0 → playNext()
    await nextTick();
    expect(store.current?.id).toBe('m2');
    expect(w.emitted('play-next')?.[0]?.[0]).toMatchObject({ id: 'm2' });
    expect(w.find('.upnext').exists()).toBe(false);
  });

  it('autoplay OFF: shows a static up-next card (no countdown/ring) that only advances on Play now', async () => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    const store = usePlayerStore();
    usePreferencesStore().autoplay = false;
    store.setQueue([media({ id: 'm2', name: 'Arrival' })]);
    const { w, video } = mountPlayer();
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(w.find('.upnext').exists()).toBe(true);
    expect(w.find('.upnext__cd').exists()).toBe(false);
    expect(w.find('svg.upnext__ring').exists()).toBe(false);

    vi.advanceTimersByTime(20000); // no countdown → no auto-advance
    await nextTick();
    expect(store.current?.id).toBe('m1');

    await w.find('.upnext__btn--amber').trigger('click'); // Play now
    expect(store.current?.id).toBe('m2');
    expect(w.find('.upnext').exists()).toBe(false);
  });

  it('Cancel stops the countdown and hides the card without advancing', async () => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    const store = usePlayerStore();
    store.setQueue([media({ id: 'm2' })]);
    const { w, video } = mountPlayer();
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    await w.find('.upnext__btn--ghost').trigger('click'); // Cancel
    expect(w.find('.upnext').exists()).toBe(false);
    vi.advanceTimersByTime(20000);
    await nextTick();
    expect(store.current?.id).toBe('m1'); // never advanced
  });

  it('dismisses the up-next card + stops the countdown when the video is replayed', async () => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    const store = usePlayerStore();
    store.setQueue([media({ id: 'm2' })]);
    const { w, video } = mountPlayer();
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(w.find('.upnext').exists()).toBe(true);
    // the user replays the just-ended video (center button / k / OS key) → store.play()
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(w.find('.upnext').exists()).toBe(false);
    vi.advanceTimersByTime(20000); // the (stopped) countdown must not advance the queue
    await nextTick();
    expect(store.current?.id).toBe('m1');
    expect(w.emitted('play-next')).toBeUndefined();
  });

  it('does not show the up-next card on end when the queue is empty', async () => {
    const { w, video } = mountPlayer();
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(w.find('.upnext').exists()).toBe(false);
  });

  // ---- explicit finish signal (S30) -----------------------------------------
  it('calls the resume reporter finish() once on end and still surfaces up-next (S30)', async () => {
    setActivePinia(createPinia());
    usePreferencesStore().autoplay = false; // static up-next card → no countdown timer to leak
    const store = usePlayerStore();
    store.setQueue([media({ id: 'm2', name: 'Arrival' })]);
    const finish = vi.fn().mockResolvedValue(undefined);
    const w = mount(Player, {
      props: { media: media(), streamUrl: 'http://x/stream' },
      global: { provide: { resumeReporter: { report: vi.fn(), finish } } },
      attachTo: document.body,
    });
    mounted.push(w);
    const video = w.find('video').element as HTMLVideoElement;
    stubVideo(video);

    video.dispatchEvent(new Event('ended'));
    await nextTick();

    // Finish fired exactly once, and the existing S12 auto-play-next surface is intact.
    expect(finish).toHaveBeenCalledTimes(1);
    expect(w.find('.upnext').exists()).toBe(true);

    // A re-dispatched `ended` (some browsers/HLS paths do) must NOT double-finish.
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(finish).toHaveBeenCalledTimes(1);
  });

  it('re-arms the finish latch on media change so a new item finishes again (S30)', async () => {
    setActivePinia(createPinia());
    usePreferencesStore().autoplay = false; // no up-next countdown timer to leak
    const finish = vi.fn().mockResolvedValue(undefined);
    const w = mount(Player, {
      props: { media: media(), streamUrl: 'http://x/stream' },
      global: { provide: { resumeReporter: { report: vi.fn(), finish } } },
      attachTo: document.body,
    });
    mounted.push(w);
    stubVideo(w.find('video').element as HTMLVideoElement);

    // First item reaches its end → finish fires once, latch now set.
    w.find('video').element.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(finish).toHaveBeenCalledTimes(1);

    // Navigate to a NEW item (next episode / replay). The media watch runs
    // evaluateForCurrentMedia(), which resets the single-fire latch.
    await w.setProps({ media: media({ id: 'm2', name: 'Arrival' }), streamUrl: 'http://x/stream2' });
    await nextTick();

    // The <video> is reused across navigation (no :key) — re-find it and stub the
    // fresh element state, then end the new item: finish must fire AGAIN (1 → 2).
    const video2 = w.find('video').element as HTMLVideoElement;
    stubVideo(video2);
    video2.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(finish).toHaveBeenCalledTimes(2);
  });

  it('does not crash on end when no resume reporter is provided (S30)', async () => {
    const { w, video } = mountPlayer(); // no reporter injected → finish is skipped
    expect(() => video.dispatchEvent(new Event('ended'))).not.toThrow();
    await nextTick();
    expect(w.exists()).toBe(true);
  });

  // ---- transcode -> on-demand HLS -------------------------------------------
  it('starts a transcode and shows the preparing overlay (hiding center/controls) for a .mkv stream URL', () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    expect(tc().start).toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(true);
    expect(w.find('.player__center').exists()).toBe(false);
    expect(w.find('.player__controls').exists()).toBe(false);
  });

  it('detects a transcode container from the library path when the stream URL is extensionless', () => {
    const { w } = mountPlayer({ media: media({ path: '/lib/Dune.mkv' }), streamUrl: 'http://x/media/m1/stream' });
    expect(w.find('.prep').exists()).toBe(true);
    expect(tc().start).toHaveBeenCalled();
  });

  it('clears the direct <video> src while transcoding so hls.js owns the element', () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    expect(w.find('video').attributes('src')).toBeUndefined();
  });

  it('does not transcode a direct-playable mp4', () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    expect(w.find('.prep').exists()).toBe(false);
    expect(w.find('.transcode').exists()).toBe(false);
    expect(w.find('.player__controls').exists()).toBe(true);
    expect(tc().start).not.toHaveBeenCalled();
  });

  it('reveals the player chrome once the transcode is ready (HLS playing)', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().state.value = 'ready';
    await nextTick();
    expect(w.find('.prep').exists()).toBe(false);
    expect(w.find('.transcode').exists()).toBe(false);
    expect(w.find('.player__controls').exists()).toBe(true);
  });

  it('shows the failure notice only when the transcode errors', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    expect(w.find('.transcode').exists()).toBe(false); // preparing, not failed
    tc().state.value = 'error';
    await nextTick();
    expect(w.find('.prep').exists()).toBe(false);
    expect(w.find('.transcode').exists()).toBe(true);
  });

  it('starts a transcode reactively on a fatal media error (e.g. HEVC the browser cannot decode)', async () => {
    const { w, video } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    expect(w.find('.prep').exists()).toBe(false);
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 4 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(true);
  });

  it('starts a transcode on a NETWORK error before any playback progress (unreachable direct origin, hub P3)', async () => {
    // On the hub the direct-play src points at the paired server's own origin; if that
    // origin is unreachable the <video> errors with MEDIA_ERR_NETWORK (2) before any
    // frame — fall back to the HLS transcode over the relay proxy.
    const { w, video, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    state.currentTime = 0; // no playback progress yet
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 2 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(true);
  });

  it('ignores a mid-playback NETWORK error (currentTime > 0 — a transient blip, not an unreachable origin)', async () => {
    const { w, video, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    state.currentTime = 42; // already playing — a network blip must not tear it down
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 2 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).not.toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(false);
  });

  it('ignores ABORTED (1) media errors (not a transcode trigger)', async () => {
    const { w, video } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 1 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).not.toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(false);
  });

  it('still starts a transcode on a fatal SRC_NOT_SUPPORTED (3) error regardless of currentTime (decode path unchanged)', async () => {
    const { w, video, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    state.currentTime = 99; // a fatal decode/format error is independent of progress
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(true);
  });

  // UI-1.1: recovering from a decode error mid-film resumes at the same position.
  it('passes the current playback position as startPosition on a decode-error fallback (resume, not 0:00)', async () => {
    const { video, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4' });
    state.currentTime = 99; // already 99 s into the direct-play source when it fails
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).toHaveBeenCalledTimes(1);
    // 4th positional arg is startPosition — must be the captured 99, NOT 0.
    expect(tc().start.mock.calls[0][3]).toBe(99);
  });

  it('passes the current playback position as startPosition when switching audio language (resume, not 0:00)', async () => {
    const twoAudio = [
      { index: 0, streamIndex: 1, language: 'eng', label: 'English 5.1', default: true },
      { index: 1, streamIndex: 2, language: 'jpn', label: 'Japanese', default: false },
    ];
    const { w, state } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackAudioTracks: twoAudio });
    state.currentTime = 42; // mid-film when the viewer switches to the Japanese track
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    await w.find('[aria-label="Audio track"]').findAll('[role="radio"]')[1].trigger('click');
    await nextTick();
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(tc().start.mock.calls[0][3]).toBe(42);
  });

  it('early-returns on a media error once already transcoding (no double start)', async () => {
    // mkv → transcode from the start (one start). A subsequent <video> error must not
    // kick off a second transcode (onVideoError early-returns when transcodeNeeded).
    const { video } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    expect(tc().start).toHaveBeenCalledTimes(1);
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 2 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).toHaveBeenCalledTimes(1); // unchanged — already on HLS
  });

  it('suppresses the resume prompt while preparing a transcode', () => {
    usePlayerStore().saveResume('m1', 60, 200);
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    expect(w.find('.prep').exists()).toBe(true);
    expect(w.find('.resume').exists()).toBe(false);
  });

  it('the preparing overlay Back button emits back', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    await w.find('.prep__back').trigger('click');
    expect(w.emitted('back')).toHaveLength(1);
  });

  it('the failure notice Back button emits back', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().state.value = 'error';
    await nextTick();
    await w.find('.transcode__back').trigger('click');
    expect(w.emitted('back')).toHaveLength(1);
  });

  // ── ui-player-021 (S-player-025) — the transcode path reaches playerErrors ──
  // `playbackBlockingMessage` decoded the 403/429 envelope for the PAGE's media
  // load only, so a server that refused the TRANSCODE by policy rendered the
  // same generic card as a broken socket and kept offering Retry. These pin the
  // whole rail end to end: the composable's `lastError` → Player's classifier →
  // the notice's copy and its Retry suppression.
  describe('transcode hard blocks route through playerErrors (ui-player-021)', () => {
    it('a scheduled-access 403 renders the catalog block copy with no Retry', async () => {
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = {
        message: 'AccessScheduled',
        code: 403,
        body: { error: 'AccessScheduled', code: 'access.scheduled' },
      };
      await nextTick();
      expect(w.find('.transcode__body').text()).toBe(ERROR_MESSAGES.en['access.scheduled']);
      expect(w.find('.transcode__retry').exists()).toBe(false);
      expect(w.find('.transcode__back').exists()).toBe(true);
    });

    it('a stream-limit 429 renders the catalog block copy with no Retry', async () => {
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = {
        message: 'StreamLimitExceeded',
        code: 429,
        body: { error: 'StreamLimitExceeded', code: 'stream.limit_exceeded' },
      };
      await nextTick();
      expect(w.find('.transcode__body').text()).toBe(ERROR_MESSAGES.en['stream.limit_exceeded']);
      expect(w.find('.transcode__retry').exists()).toBe(false);
    });

    it('the legacy pseudo-code TEXT still blocks, pre-W2 server shape', async () => {
      // A server predating the machine `code` field carries only
      // `error: 'AccessScheduled'`; the rail matches it and localizes.
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = { message: 'AccessScheduled', code: 403, body: { error: 'AccessScheduled' } };
      await nextTick();
      expect(w.find('.transcode__body').text()).toBe(ERROR_MESSAGES.en['access.scheduled']);
      expect(w.find('.transcode__retry').exists()).toBe(false);
    });

    it('the raw server text never reaches the card — the catalog copy does', async () => {
      // Error-code doctrine (phlix-ui-player-015): a member reads localized text,
      // never the server's debug string, even when the block is real.
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = {
        message: 'debug: schedule gate denied profile 7',
        code: 403,
        body: { error: 'debug: schedule gate denied profile 7', code: 'access.scheduled' },
      };
      await nextTick();
      const body = w.find('.transcode__body').text();
      expect(body).toBe(ERROR_MESSAGES.en['access.scheduled']);
      expect(body).not.toContain('debug');
    });

    it('a 403 whose body names NO registered code keeps the generic card and Retry', async () => {
      // The decisive non-block arm: a transient refusal is still retryable, and
      // `playbackBlockingMessage` degrades an unknown code to null by design.
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = {
        message: 'nope',
        code: 403,
        body: { error: 'nope', code: 'not.a.registered.code' },
      };
      await nextTick();
      expect(w.find('.transcode__retry').exists()).toBe(true);
      expect(w.find('.transcode__body').text()).toContain('Dune');
    });

    it('a registered code on a 404 is NOT treated as a block (status gate)', async () => {
      // phlix-server's parental-cap re-check answers the status poll with a bare
      // 404 'Job not found'; the gate lives on the HTTP status, not on the body
      // alone, or an unrelated 404 would silently lose its Retry.
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = {
        message: 'Job not found',
        code: 404,
        body: { error: 'Job not found', code: 'access.scheduled' },
      };
      await nextTick();
      expect(w.find('.transcode__retry').exists()).toBe(true);
    });

    it('a non-HTTP death (no code) keeps the generic card and Retry', async () => {
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = { message: 'transcode timed out', code: null, body: null };
      await nextTick();
      expect(w.find('.transcode__retry').exists()).toBe(true);
      expect(w.find('.transcode__body').text()).toContain('Dune');
    });

    it('an error state with NO detail recorded still renders the retryable card', async () => {
      // The pre-existing shape every other Player.test drives: state alone.
      // Nothing may regress for a failure that never carried a verdict.
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      await nextTick();
      expect(w.find('.transcode').exists()).toBe(true);
      expect(w.find('.transcode__retry').exists()).toBe(true);
    });

    it('Retry stays wired on the transient arm', async () => {
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
      tc().state.value = 'error';
      tc().lastError.value = { message: 'fragLoadError', code: null, body: null };
      await nextTick();
      await w.find('.transcode__retry').trigger('click');
      expect(tc().start).toHaveBeenCalledTimes(2); // the mount's first start + the retry
    });

    it('the block copy follows the app locale', async () => {
      // `phlixConfig.locale` is threaded to the classifier, so a French member
      // gets the French sentence rather than an English one under a block.
      await loadErrorCatalog('fr');
      const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' }, { phlixConfig: { locale: 'fr' } });
      tc().state.value = 'error';
      tc().lastError.value = {
        message: 'AccessScheduled',
        code: 403,
        body: { error: 'AccessScheduled', code: 'access.scheduled' },
      };
      await nextTick();
      expect(w.find('.transcode__body').text()).toBe(ERROR_MESSAGES.fr['access.scheduled']);
      expect(w.find('.transcode__retry').exists()).toBe(false);
    });
  });

  // ---- the HEVC capability guard reads the item's REAL video codec -------------
  // jsdom has no navigator.mediaCapabilities and its canPlayType() returns '', so
  // this environment IS a "browser that cannot decode HEVC" — exactly the Chromium/
  // Linux case measured live. Playback-info carries no video stream info, so the
  // codec comes from the media DETAIL response's `streams[]` (stream_type 'video').
  /** One playback-info audio track, codec-less like the real parser's output when
   *  the server sends no codec — so the AUDIO probe is skipped and the assertions
   *  isolate the HEVC/video-codec branch. */
  const infoAudio = [{ index: 0, streamIndex: 1, language: 'eng', label: 'English', default: true }];

  /**
   * Applies Chrome 150's MEASURED `canPlayType` to jsdom's `<video>` prototype.
   * Needed by any assertion that has to tell a REAL container MIME from a bogus
   * one: jsdom's own implementation answers `''` for absolutely everything, so
   * `video/mp4` and `video/m4v` look identical to it and a `.m4v` regression could
   * not be detected. Decodable pairs below are the probed cross product; the
   * global afterEach's `vi.restoreAllMocks()` puts jsdom's version back.
   */
  function stubMeasuredCanPlayType(): void {
    const decodable: Record<string, ReadonlySet<string>> = {
      'video/mp4': new Set(['mp4a.40.2', 'opus', 'flac', 'av01.0.08M.08', 'av01.0.05M.08', 'vp09.00.10.08']),
      'video/webm': new Set(['opus', 'vorbis', 'av01.0.08M.08', 'av01.0.05M.08', 'vp09.00.10.08', 'vp9', 'vp8']),
      'video/ogg': new Set(['opus', 'vorbis', 'flac', 'vp8']),
    };
    vi.spyOn(window.HTMLMediaElement.prototype, 'canPlayType').mockImplementation((mime: string) => {
      const parsed = /^\s*([^;]+?)\s*(?:;\s*codecs="([^"]*)")?\s*$/.exec(mime);
      if (!parsed) return '';
      const set = decodable[parsed[1].toLowerCase()];
      if (!set) return ''; // video/m4v, video/mov, video/ogv, video/quicktime, …
      if (parsed[2] === undefined) return 'maybe';
      return set.has(parsed[2]) ? 'probably' : '';
    });
  }

  /** An mp4 item whose video stream is `codec`, plus one AAC audio stream. */
  function mp4With(codec: string): MediaItem {
    return media({
      path: '/lib/movie.mp4',
      streams: [
        { stream_index: '0', stream_type: 'video', codec, width: '1920', height: '1080' },
        { stream_index: '1', stream_type: 'audio', codec: 'aac' },
      ],
    });
  }

  it('keeps direct play for an H.264 mp4 when playback-info arrives (no HEVC in the file)', async () => {
    const { w } = mountPlayer({ media: mp4With('h264'), streamUrl: 'http://x/movie.mp4' });
    // playback-info resolves AFTER mount — this is what triggers the codec probe.
    await w.setProps({ playbackAudioTracks: infoAudio });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(false);      // no "Preparing your stream…"
    expect(tc().start).not.toHaveBeenCalled();          // no transcode job
    expect(w.find('video').attributes('src')).toBe('http://x/movie.mp4');
  });

  it('flips to the transcode path for an HEVC mp4 the browser cannot decode', async () => {
    const { w } = mountPlayer({ media: mp4With('hevc'), streamUrl: 'http://x/movie.mp4' });
    await w.setProps({ playbackAudioTracks: infoAudio });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(true);
    // …and the job is actually STARTED. Flipping the flag without starting the
    // transcode parks the viewer on the "preparing" overlay forever, because the
    // synchronous starts in onMounted / evaluateForCurrentMedia have already run by
    // the time this async probe resolves.
    expect(tc().start).toHaveBeenCalled();
  });

  it('flips to the transcode path for an mp4 whose codec is undecodable but NOT HEVC', async () => {
    // MPEG-4 Part 2 in an mp4 (1 such item on prod): Chromium plays the audio and
    // renders nothing, with no `error` event — an HEVC-only guard let it through.
    const { w } = mountPlayer({ media: mp4With('mpeg4'), streamUrl: 'http://x/movie.mp4' });
    await w.setProps({ playbackAudioTracks: infoAudio });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(true);
    expect(tc().start).toHaveBeenCalled();
  });

  it('keeps direct play for an H.264 .m4v (the container MIME must not be video/m4v)', async () => {
    // 112 of prod's 117 `.m4v` items are plain h264.
    stubMeasuredCanPlayType(); // AAC decodes under video/mp4, nothing under video/m4v
    const item = media({
      path: '/lib/movie.m4v',
      streams: [
        { stream_index: '0', stream_type: 'video', codec: 'h264' },
        { stream_index: '1', stream_type: 'audio', codec: 'aac' },
      ],
    });
    const { w } = mountPlayer({ media: item, streamUrl: 'http://x/movie.m4v' });
    await w.setProps({
      playbackAudioTracks: [
        { index: 0, streamIndex: 1, language: 'eng', label: 'English', default: true, codec: 'aac' },
      ],
    });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(false);
    expect(tc().start).not.toHaveBeenCalled();
  });

  it('keeps direct play when the item carries no stream rows (codec unknown)', async () => {
    // Unknown codec must NOT force a transcode: that was the original regression.
    // NOT because anything downstream would rescue a bad source — measured, an
    // undecodable video stream with a decodable audio stream fires no `error`
    // event at all, so `onVideoError` never runs.
    const { w } = mountPlayer({ media: media({ path: '/lib/movie.mp4' }), streamUrl: 'http://x/movie.mp4' });
    await w.setProps({ playbackAudioTracks: infoAudio });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(false);
    expect(tc().start).not.toHaveBeenCalled();
  });

  // ---- the probe must actually RUN, on whatever data has arrived --------------

  it('runs the capability probe on MOUNT when playback-info won the race', async () => {
    // PlayerPage dispatches the item and playback-info requests concurrently, so
    // `playbackAudioTracks` is often already populated when <Player> mounts. A
    // non-immediate watch never fires in that ordering and the guard never runs.
    const { w } = mountPlayer({
      media: mp4With('hevc'),
      streamUrl: 'http://x/movie.mp4',
      playbackAudioTracks: infoAudio,
    });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(true);
    expect(tc().start).toHaveBeenCalled();
  });

  it('runs the capability probe on MOUNT with no playback-info at all', async () => {
    // The video decision needs only the detail response's `streams[]`, so it must
    // not wait on playback-info — which may be slow, or fail outright.
    const { w } = mountPlayer({ media: mp4With('hevc'), streamUrl: 'http://x/movie.mp4' });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(true);
    expect(tc().start).toHaveBeenCalled();
  });

  it('re-evaluates when the stream rows arrive LATE on the same item', async () => {
    // `playback-info` runs StreamProbeBackfill::ensureFor(), which ffprobes and
    // WRITES the media_streams rows, while the concurrently dispatched detail
    // request reads them as they stand — so `streams: []` can arrive alongside a
    // populated `audio_tracks`, and the codec only becomes known later. Deciding
    // once on the empty array would leave an HEVC file black-screening.
    const item = reactive(media({ path: '/lib/movie.mp4', streams: [] })) as MediaItem;
    const { w } = mountPlayer({ media: item, streamUrl: 'http://x/movie.mp4', playbackAudioTracks: infoAudio });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(false); // unknown codec → direct play so far

    item.streams = [{ stream_index: '0', stream_type: 'video', codec: 'hevc' }];
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(true);
    expect(tc().start).toHaveBeenCalled();
  });

  it('re-evaluates when a LATER item object carries the stream rows', async () => {
    // The stale-while-revalidate path: PlayerPage mounts the cached item, then
    // replaces it with the freshly fetched one (`applyItem` assigns `item.value`).
    const { w } = mountPlayer({
      media: media({ path: '/lib/movie.mp4' }),
      streamUrl: 'http://x/movie.mp4',
      playbackAudioTracks: infoAudio,
    });
    await flushPromises();
    await nextTick();
    expect(tc().start).not.toHaveBeenCalled();

    await w.setProps({ media: mp4With('hevc') });
    await flushPromises();
    await nextTick();
    expect(w.find('.prep').exists()).toBe(true);
    expect(tc().start).toHaveBeenCalled();
  });

  it('still forces a transcode for undecodable audio (E-AC-3 / AC-3 / DTS)', async () => {
    // Under the MEASURED browser — so this is a real veto, not jsdom saying no to
    // everything. The control case first: the same mount with AAC direct-plays.
    stubMeasuredCanPlayType();
    const aac = [{ index: 0, streamIndex: 1, language: 'eng', label: 'English', default: true, codec: 'aac' }];
    const control = mountPlayer({ media: mp4With('h264'), streamUrl: 'http://x/movie.mp4' });
    await control.w.setProps({ playbackAudioTracks: aac });
    await flushPromises();
    await nextTick();
    expect(control.w.find('.prep').exists()).toBe(false);
    expect(tc().start).not.toHaveBeenCalled();

    for (const codec of ['eac3', 'ac3', 'dts']) {
      const { w } = mountPlayer({ media: mp4With('h264'), streamUrl: 'http://x/movie.mp4' });
      await w.setProps({
        playbackAudioTracks: [
          { index: 0, streamIndex: 1, language: 'eng', label: 'English', default: true, codec },
        ],
      });
      await flushPromises();
      await nextTick();
      expect(w.find('.prep').exists()).toBe(true);
      expect(tc().start).toHaveBeenCalled();
      tc().start.mockClear();
    }
  });

  // ---- the transcode job must start EXACTLY ONCE ------------------------------
  //
  // Two guards in `evaluateTranscodeWithCapabilities` hold that line:
  //
  //   (A) `if (token !== capabilityProbeToken) return;`   — a superseded probe never
  //       applies its verdict to the source that replaced the one it measured.
  //   (B) `|| transcodeNeeded.value` in the post-await re-check — something else may
  //       have flipped the flag AND started the job while we were awaiting.
  //
  // Under a plain item change each guard MASKS the other (remove either alone and the
  // suite stays green; remove both and `tc.start` fires twice), so a test that only
  // swaps the item cannot pin either one. Both tests below therefore hold a capability
  // probe IN FLIGHT across another state change, which means owning when
  // `decodingInfo` resolves. Every other transcode assertion in this file is
  // `toHaveBeenCalled()`, which a double start satisfies — hence the COUNTS here.

  /** A `navigator.mediaCapabilities` whose `decodingInfo` never settles by itself:
   *  the test resolves the queued calls by hand, so a probe can be suspended across a
   *  prop change or a `<video>` error. `language` is stubbed because Player reads
   *  `navigator.language` for the subtitle-language preference; `mediaSession` is
   *  deliberately ABSENT so `bindMediaSession` no-ops (it guards on `in navigator`). */
  function deferredMediaCapabilities(): {
    pending: () => number;
    settle: (supported: boolean) => Promise<void>;
  } {
    const resolvers: Array<(value: { supported: boolean }) => void> = [];
    const decodingInfo = vi.fn(
      () =>
        new Promise<{ supported: boolean }>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    vi.stubGlobal('navigator', { language: 'en-US', mediaCapabilities: { decodingInfo } });
    return {
      pending: () => resolvers.length,
      settle: async (supported: boolean) => {
        for (const resolve of resolvers.splice(0)) resolve({ supported });
        await flushPromises();
        await nextTick();
      },
    };
  }

  it('does not start a transcode when a STALE probe verdict lands after the item changed (guard A)', async () => {
    const mc = deferredMediaCapabilities();
    // HEVC → policy `probe` → exactly one decodingInfo call, held in flight.
    const { w } = mountPlayer({
      media: mp4With('hevc'),
      streamUrl: 'http://x/movie.mp4',
      playbackAudioTracks: infoAudio,
    });
    await nextTick();
    expect(mc.pending()).toBe(1);

    // The item is replaced by a plain H.264 mp4 while that probe is still open. h264
    // is on the direct-play allowlist, so its own evaluation needs no probe at all.
    await w.setProps({ media: mp4With('h264') });
    await flushPromises();
    await nextTick();

    // Only now does the HEVC probe answer "cannot decode" — a true verdict, but about
    // the PREVIOUS source. Applying it would transcode a plain H.264 file, i.e. exactly
    // the bug this branch fixes, arrived at from the other direction.
    await mc.settle(false);

    expect(tc().start).not.toHaveBeenCalled();
    expect(w.find('.prep').exists()).toBe(false);
    expect(w.find('video').attributes('src')).toBe('http://x/movie.mp4');
  });

  it('does not start a SECOND transcode when a fatal <video> error beats the probe to it (guard B)', async () => {
    const mc = deferredMediaCapabilities();
    const { w, video } = mountPlayer({
      media: mp4With('hevc'),
      streamUrl: 'http://x/movie.mp4',
      playbackAudioTracks: infoAudio,
    });
    await nextTick();
    expect(mc.pending()).toBe(1); // the HEVC probe is open

    // A fatal decode error on the direct source gets there first: `onVideoError`
    // flips `transcodeNeeded` and starts the job. It does NOT bump the probe token,
    // so guard A cannot help here — only the post-await `transcodeNeeded` re-check can.
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(tc().start).toHaveBeenCalledTimes(1);

    // The probe now returns the same verdict that has already been acted on.
    await mc.settle(false);

    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(w.find('.prep').exists()).toBe(true);
  });

  it('starts the transcode exactly once across mount + late streams[] + an item change', async () => {
    const item = reactive(media({ path: '/lib/movie.mp4', streams: [] })) as MediaItem;
    const { w } = mountPlayer({
      media: item,
      streamUrl: 'http://x/movie.mp4',
      playbackAudioTracks: infoAudio,
    });
    await flushPromises();
    await nextTick();
    expect(tc().start).not.toHaveBeenCalled(); // unknown codec → direct play

    // The rows land late and say HEVC: ONE job, not one per watcher that fired.
    item.streams = [{ stream_index: '0', stream_type: 'video', codec: 'hevc' }];
    await flushPromises();
    await nextTick();
    expect(tc().start).toHaveBeenCalledTimes(1);

    // A replacement item that does NOT need transcoding must not add a second start —
    // the capability watch and the `props.media` watch both fire in this flush.
    await w.setProps({ media: mp4With('h264') });
    await flushPromises();
    await nextTick();
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(w.find('.prep').exists()).toBe(false);
  });
});

describe('Player — autoplay on load (U2)', () => {
  function episode(over: Partial<MediaItem> = {}): MediaItem {
    return media({ id: 'e1', name: 'Pilot', type: 'episode', season_number: 1, episode_number: 1, ...over });
  }

  it('attempts play() on canplay when autoplay is enabled', async () => {
    const { w, video } = mountPlayer({ autoplay: true });
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    expect(video.play).toHaveBeenCalled();
    w.unmount();
  });

  it('does NOT autoplay when the prop is not set (default behavior unchanged)', async () => {
    const { w, video } = mountPlayer();
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
    w.unmount();
  });

  it('attempts play() at most once across repeated canplay events', async () => {
    const { w, video } = mountPlayer({ autoplay: true });
    video.dispatchEvent(new Event('canplay'));
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    expect((video.play as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('does NOT autoplay while a resume prompt is showing', async () => {
    setActivePinia(createPinia());
    usePlayerStore().saveResume('m1', 60, 200);
    const { w, video } = mountPlayer({ autoplay: true });
    expect(w.find('.resume').exists()).toBe(true);
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    expect(video.play).not.toHaveBeenCalled();
    w.unmount();
  });

  it('falls back to a muted retry when play() rejects with NotAllowedError (no unhandled rejection)', async () => {
    const { w, video, state } = mountPlayer({ autoplay: true });
    let call = 0;
    (video as unknown as { play: () => Promise<void> }).play = vi.fn(() => {
      call += 1;
      if (call === 1) return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
      state.paused = false;
      return Promise.resolve();
    }) as unknown as HTMLVideoElement['play'];
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    await Promise.resolve(); // let the rejection handler run
    await nextTick();
    expect(state.muted).toBe(true); // retried muted
    expect((video.play as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2);
    w.unmount();
  });

  // ---- the no-audio regression: forced mute must die with its source -------
  /** Mounts a player whose play() obeys real autoplay policy: unmuted attempts
   *  reject with NotAllowedError, a muted attempt resolves and "plays". */
  function policyVideo(video: HTMLVideoElement, state: Record<string, number | boolean>) {
    const mutedAt: boolean[] = [];
    (video as unknown as { play: () => Promise<void> }).play = vi.fn(() => {
      mutedAt.push(state.muted === true);
      if (state.muted === true) {
        state.paused = false;
        return Promise.resolve();
      }
      return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
    }) as unknown as HTMLVideoElement['play'];
    return mutedAt;
  }
  const settle = async () => {
    await nextTick();
    await Promise.resolve(); // let the play() rejection handler run
    await nextTick();
  };

  it('an autoplay-forced mute does not leak: the next item retries play() UNMUTED', async () => {
    const { w, video, state } = mountPlayer({ autoplay: true });
    const store = usePlayerStore();
    const mutedAt: boolean[] = [];
    let call = 0;
    // A cold deep link has no carried gesture (first unmuted attempt blocked);
    // once anything has played, the session autoplays unmuted — the production
    // case the stickiness bug stole: every LATER item did have sound available.
    (video as unknown as { play: () => Promise<void> }).play = vi.fn(() => {
      call += 1;
      mutedAt.push(state.muted === true);
      if (call === 1) return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
      state.paused = false;
      return Promise.resolve();
    }) as unknown as HTMLVideoElement['play'];
    video.dispatchEvent(new Event('canplay'));
    await settle();
    expect(store.muted).toBe(true); // item 1 is force-muted (browser's law)
    expect(store.autoplayMuted).toBe(true);
    await w.setProps({ media: episode({ id: 'e2', name: 'Episode 2', episode_number: 2 }), streamUrl: 'http://x/e2' });
    await nextTick();
    expect(store.muted).toBe(false); // the forced mute died with item 1
    expect(store.autoplayMuted).toBe(false);
    expect(video.muted).toBe(false); // mirrored onto the live element
    state.paused = true; // a fresh source starts paused
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    expect(mutedAt).toEqual([false, true, false]); // item 2's FIRST attempt was unmuted…
    expect(store.muted).toBe(false); // …and it played with sound
    w.unmount();
  });

  it('item 2 force-mutes again when its own unmuted attempt is rejected', async () => {
    const { w, video, state } = mountPlayer({ autoplay: true });
    const store = usePlayerStore();
    const mutedAt = policyVideo(video, state);
    video.dispatchEvent(new Event('canplay'));
    await settle();
    expect(store.autoplayMuted).toBe(true); // item 1 forced
    await w.setProps({ media: episode({ id: 'e2', name: 'Episode 2', episode_number: 2 }), streamUrl: 'http://x/e2' });
    await nextTick();
    state.paused = true;
    video.dispatchEvent(new Event('canplay'));
    await settle();
    expect(mutedAt).toEqual([false, true, false, true]); // every source: unmuted first, then forced
    expect(store.muted).toBe(true); // the muted-retry fallback still works
    expect(store.autoplayMuted).toBe(true);
    w.unmount();
  });

  it('a user mute survives media changes (only the forced one is released)', async () => {
    const { w, video, state } = mountPlayer({ autoplay: true });
    const store = usePlayerStore();
    store.toggleMute(); // explicit user mute on item 1 — never a forced transition
    await nextTick();
    expect(video.muted).toBe(true); // mirrored onto the element
    await w.setProps({ media: episode({ id: 'e2', name: 'Episode 2', episode_number: 2 }), streamUrl: 'http://x/e2' });
    await nextTick();
    expect(store.muted).toBe(true); // the per-media release skipped this mute
    expect(store.autoplayMuted).toBe(false);
    expect(video.muted).toBe(true);
    state.paused = true;
    video.dispatchEvent(new Event('canplay'));
    await settle();
    expect(store.muted).toBe(true); // and the new source respects it too
    w.unmount();
  });

  it('a mute the user already chose is never recorded as autoplay-forced', async () => {
    const { w, video, state } = mountPlayer({ autoplay: true });
    const store = usePlayerStore();
    store.toggleMute(); // user muted BEFORE the attempt
    let call = 0;
    (video as unknown as { play: () => Promise<void> }).play = vi.fn(() => {
      call += 1;
      if (call === 1) return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
      state.paused = false;
      return Promise.resolve();
    }) as unknown as HTMLVideoElement['play'];
    video.dispatchEvent(new Event('canplay'));
    await settle();
    expect(state.muted).toBe(true); // the element retried muted (browser law obeyed)
    expect(store.muted).toBe(true); // store agrees…
    expect(store.autoplayMuted).toBe(false); // …but the fallback FORCED nothing
    await w.setProps({ media: episode({ id: 'e2', name: 'Episode 2', episode_number: 2 }), streamUrl: 'http://x/e2' });
    await nextTick();
    expect(store.muted).toBe(true); // so the next item stays muted (the user's choice)
    w.unmount();
  });

  it('re-arms autoplay when the media changes', async () => {
    const { w, video, state } = mountPlayer({ autoplay: true });
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    expect((video.play as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(1);
    await w.setProps({ media: episode({ id: 'e2', name: 'Episode 2', episode_number: 2 }), streamUrl: 'http://x/e2' });
    state.paused = true; // a fresh source starts paused
    video.dispatchEvent(new Event('canplay'));
    await nextTick();
    expect((video.play as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(2);
    w.unmount();
  });
});

describe('Player — prev/next episode (U2)', () => {
  function episode(over: Partial<MediaItem> = {}): MediaItem {
    return media({ id: 'e1', name: 'Pilot', type: 'episode', season_number: 1, episode_number: 1, ...over });
  }
  const prevBtn = (w: ReturnType<typeof mountPlayer>['w']) =>
    w.findAll('.player__btnrow .player__iconbtn').find((b) => b.attributes('aria-label') === 'Previous episode');
  const nextBtn = (w: ReturnType<typeof mountPlayer>['w']) =>
    w.findAll('.player__btnrow .player__iconbtn').find((b) => b.attributes('aria-label') === 'Next episode');

  it('shows no prev/next buttons for a movie (no neighbours)', () => {
    const { w } = mountPlayer();
    expect(prevBtn(w)).toBeFalsy();
    expect(nextBtn(w)).toBeFalsy();
  });

  it('renders both buttons for an episode in the middle of the series', () => {
    const { w } = mountPlayer({
      media: episode({ id: 'e2', episode_number: 2 }),
      prevEpisode: episode({ id: 'e1' }),
      nextEpisode: episode({ id: 'e3', episode_number: 3 }),
    });
    expect(prevBtn(w)).toBeTruthy();
    expect(nextBtn(w)).toBeTruthy();
  });

  it('hides Prev on the first episode and Next on the last', () => {
    const first = mountPlayer({ media: episode(), prevEpisode: null, nextEpisode: episode({ id: 'e2', episode_number: 2 }) });
    expect(prevBtn(first.w)).toBeFalsy();
    expect(nextBtn(first.w)).toBeTruthy();
    const last = mountPlayer({ media: episode({ id: 'e9', episode_number: 9 }), prevEpisode: episode({ id: 'e8', episode_number: 8 }), nextEpisode: null });
    expect(nextBtn(last.w)).toBeFalsy();
    expect(prevBtn(last.w)).toBeTruthy();
  });

  it('emits play-episode with the adjacent episode on click', async () => {
    const prev = episode({ id: 'e1' });
    const next = episode({ id: 'e3', episode_number: 3 });
    const { w } = mountPlayer({ media: episode({ id: 'e2', episode_number: 2 }), prevEpisode: prev, nextEpisode: next });
    await nextBtn(w)!.trigger('click');
    expect(w.emitted('play-episode')?.[0]?.[0]).toMatchObject({ id: 'e3' });
    await prevBtn(w)!.trigger('click');
    expect(w.emitted('play-episode')?.[1]?.[0]).toMatchObject({ id: 'e1' });
  });
});

describe('Player — favorite + rating controls (Feature 16.1)', () => {
  // Locate the favorite/bookmark + thumbs rating controls in the right-hand cluster.
  const favBtn = (w: ReturnType<typeof mountPlayer>['w']) => w.find('.player__btnrow .player__favorite');
  const love = (w: ReturnType<typeof mountPlayer>['w']) => w.findComponent(ThumbRating);

  it('renders both controls in the control cluster (default: not favorited, rating level 0)', () => {
    const { w } = mountPlayer();
    const fav = favBtn(w);
    expect(fav.exists()).toBe(true);
    expect(fav.attributes('aria-pressed')).toBe('false');
    expect(fav.attributes('aria-label')).toBe('Add to my list');
    // outline bookmark when not favorited
    expect(fav.findComponent(Icon).props('name')).toBe('bookmark-plus');
    const lb = love(w);
    expect(lb.exists()).toBe(true);
    expect(lb.props('level')).toBe(0);
  });

  it('reflects the store: favorite aria-pressed from isFavorite, rating level from likeLevel', async () => {
    const { w } = mountPlayer();
    const store = useUserItemDataStore();
    // seed the store entry for the played item and assert the controls reflect it
    store.entries.set('m1', { favorite: true, rating: null, like_level: 2, watched: false });
    await nextTick();
    const fav = favBtn(w);
    expect(fav.attributes('aria-pressed')).toBe('true');
    expect(fav.attributes('aria-label')).toBe('Remove from my list');
    expect(fav.findComponent(Icon).props('name')).toBe('bookmark'); // filled bookmark
    expect(love(w).props('level')).toBe(2);
  });

  it('clicking the favorite button calls toggleFavorite(id, apiBase) exactly once', async () => {
    const { w } = mountPlayer();
    const store = useUserItemDataStore();
    const spy = vi.spyOn(store, 'toggleFavorite').mockResolvedValue();
    await favBtn(w).trigger('click');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('m1', ''); // empty apiBase fallback (no phlixConfig in test mount)
  });

  it('clicking thumbs-up calls setLike(id, 1, apiBase) exactly once per click (single-write guard)', async () => {
    const { w } = mountPlayer();
    const store = useUserItemDataStore();
    const spy = vi.spyOn(store, 'setLike').mockResolvedValue();
    // a single activate emits BOTH cycle + update:level from ThumbRating; only @cycle
    // is bound, so exactly ONE setLike must fire (no double-write / double-PUT).
    await love(w).find('.thumb-rating__btn--up').trigger('click');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('m1', 1, '');
  });

  it('fires exactly ONE favorite write per click (non-vacuous: real fetch spy)', async () => {
    const fetchMock = vi.fn(
      (_url: RequestInfo | URL, _init?: RequestInit) =>
        Promise.resolve(new Response(JSON.stringify({ message: 'Added to favorites' }), { status: 200 })),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { w } = mountPlayer();
    await favBtn(w).trigger('click');
    await nextTick();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    // S193: suffix-exact on the PATHNAME, so `/api/v1/media/m1/favorite-MUTATED` no
    // longer satisfies it. `endsWith`, not `===`: the media base may prefix the path.
    expect(isRoute(url, '/api/v1/media/m1/favorite')).toBe(true);
    expect(init?.method).toBe('POST');
    // optimistic flip already reflected in the control
    expect(favBtn(w).attributes('aria-pressed')).toBe('true');
    vi.unstubAllGlobals();
  });

  it('fires exactly ONE rating PUT per click (non-vacuous: real fetch spy — proves the single-write binding)', async () => {
    const fetchMock = vi.fn(
      (_url: RequestInfo | URL, _init?: RequestInit) =>
        Promise.resolve(new Response(JSON.stringify({ message: 'Saved' }), { status: 200 })),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { w } = mountPlayer();
    await love(w).find('.thumb-rating__btn--up').trigger('click');
    await nextTick();
    // If @update:level were ALSO bound this would be 2 (double-PUT) — assert ONE.
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(isRoute(url, '/api/v1/media/m1/like')).toBe(true); // setLikeLevel endpoint (S193: suffix-exact)
    expect(init?.method).toBe('PUT');
    expect(love(w).props('level')).toBe(1); // optimistic 0→1
    vi.unstubAllGlobals();
  });

  it('hydrates the store from props.media.user_data on mount', () => {
    const store = useUserItemDataStore();
    const spy = vi.spyOn(store, 'hydrate');
    mountPlayer({ media: media({ id: 'm1', user_data: { favorite: true, rating: 7, like_level: 2 } }) });
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'm1' }));
    // the controls reflect the hydrated server state
    expect(store.isFavorite('m1')).toBe(true);
    expect(store.likeLevel('m1')).toBe(2);
  });

  it('re-hydrates when the media id changes', async () => {
    const { w } = mountPlayer({ media: media({ id: 'm1', user_data: { favorite: false, rating: null, like_level: 0 } }) });
    const store = useUserItemDataStore();
    const spy = vi.spyOn(store, 'hydrate');
    await w.setProps({ media: media({ id: 'm2', name: 'Arrival', user_data: { favorite: true, rating: null, like_level: 1 } }), streamUrl: 'http://x/m2' });
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: 'm2' }));
    expect(store.isFavorite('m2')).toBe(true);
    expect(store.likeLevel('m2')).toBe(1);
    // the player chrome now reflects the new item
    expect(w.find('.player__btnrow .player__favorite').attributes('aria-pressed')).toBe('true');
    expect(w.findComponent(ThumbRating).props('level')).toBe(1);
  });
});

describe('Player — quality menu wiring (R3.9)', () => {
  const ladder = [
    { index: 0, height: 1080, width: 1920, bitrate: 5_000_000, name: '1080p' },
    { index: 1, height: 720, width: 1280, bitrate: 2_800_000, name: '720p' },
    { index: 2, height: 480, width: 854, bitrate: 1_400_000, name: '480p' },
  ];

  it('hides the quality menu until there are ≥2 switchable levels', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().state.value = 'ready'; // reveal the chrome
    await nextTick();
    expect(w.findComponent(QualityMenu).findComponent(Select).exists()).toBe(false);
    tc().levels.value = ladder; // the ladder is parsed
    await nextTick();
    expect(w.findComponent(QualityMenu).findComponent(Select).exists()).toBe(true);
  });

  it('threads a rung selection to the controller setLevel as an hls.js index', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().state.value = 'ready';
    tc().levels.value = ladder;
    await nextTick();
    w.findComponent(QualityMenu).findComponent(Select).vm.$emit('update:modelValue', '720p');
    expect(tc().setLevel).toHaveBeenCalledWith(1);
  });

  it('hands the choice back to ABR when Auto is picked', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().state.value = 'ready';
    tc().levels.value = ladder;
    tc().autoEnabled.value = false;
    tc().currentLevel.value = 0;
    await nextTick();
    w.findComponent(QualityMenu).findComponent(Select).vm.$emit('update:modelValue', 'auto');
    expect(tc().setLevel).toHaveBeenCalledWith('auto');
  });

  it('seeds the pinned rung from prefs.defaultQuality once the ladder is known', async () => {
    usePreferencesStore().defaultQuality = '720p'; // a prior pinned choice
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().levels.value = ladder; // hls.js parses the manifest → levels populate
    await nextTick();
    expect(tc().setNextLevel).toHaveBeenCalledWith(1); // 720p → index 1
  });

  it('does NOT seed a level when the stored preference is Auto', async () => {
    usePreferencesStore().defaultQuality = 'auto';
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().levels.value = ladder;
    await nextTick();
    expect(tc().setNextLevel).not.toHaveBeenCalled();
  });

  it('seeds the default quality at most once per source', async () => {
    usePreferencesStore().defaultQuality = '480p';
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().levels.value = ladder;
    await nextTick();
    expect(tc().setNextLevel).toHaveBeenCalledTimes(1);
    tc().levels.value = [...ladder]; // a later re-read must NOT re-seed
    await nextTick();
    expect(tc().setNextLevel).toHaveBeenCalledTimes(1);
  });

  it('re-seeds the stored preference when the media source switches (qualitySeeded resets per source)', async () => {
    usePreferencesStore().defaultQuality = '480p';
    const { w } = mountPlayer({ media: media({ id: 'm1' }), streamUrl: 'http://x/Dune.mkv' });
    tc().levels.value = ladder;
    await nextTick();
    expect(tc().setNextLevel).toHaveBeenCalledTimes(1);
    expect(tc().setNextLevel).toHaveBeenLastCalledWith(2); // 480p → index 2

    // A new source resets the transcode session (levels go back to empty) and
    // presents a FRESH ladder — evaluateForCurrentMedia must have re-armed the
    // one-shot seed guard so the stored pref is re-applied to the new levels.
    tc().levels.value = [];
    await w.setProps({ media: media({ id: 'm2', name: 'Arrival' }), streamUrl: 'http://x/Arrival.mkv' });
    await nextTick();
    const newLadder = [
      { index: 0, height: 1080, width: 1920, bitrate: 5_000_000, name: '1080p' },
      { index: 1, height: 480, width: 854, bitrate: 1_400_000, name: '480p' },
    ];
    tc().levels.value = newLadder;
    await nextTick();
    expect(tc().setNextLevel).toHaveBeenCalledTimes(2);
    expect(tc().setNextLevel).toHaveBeenLastCalledWith(1); // 480p → index 1 in the NEW ladder
  });

  // Regression: a stale `defaultQuality === 'original'` (persisted from a prior
  // "Original" pick) must NOT blindly seed loadVariantPlaylist('original') — the
  // v7 ABR ladder FOLDS the original rung on many items, so media_voriginal_master.m3u8
  // 404s → fatal hls.js error + no quality menu.
  it("seeds the original variant playlist when the item ADVERTISES original", async () => {
    usePreferencesStore().defaultQuality = 'original';
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    // Server advertises an original rendition that resolves to the top level.
    tc().variants.value = [
      { id: 'original', height: 1080, width: 1920, bitrate: 5_000_000, label: 'Original' },
    ];
    tc().levels.value = ladder; // 1080p level exists → original resolves
    await nextTick();
    expect(tc().loadVariantPlaylist).toHaveBeenCalledWith('original');
    expect(tc().setNextLevel).not.toHaveBeenCalled();
    // A genuinely available pref is left intact.
    expect(usePreferencesStore().defaultQuality).toBe('original');
  });

  it("does NOT seed original when the item's ladder FOLDED it — falls back to the top rung and self-heals the pref to auto", async () => {
    usePreferencesStore().defaultQuality = 'original';
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    // Folded ladder: variants advertise only transcoded rungs, NO id:'original'.
    tc().variants.value = [
      { id: 'v0', height: 1080, width: 1920, bitrate: 5_000_000, label: '1080p' },
      { id: 'v1', height: 720, width: 1280, bitrate: 2_800_000, label: '720p' },
    ];
    tc().levels.value = ladder;
    await nextTick();
    // Never requests the non-existent media_voriginal_master.m3u8.
    expect(tc().loadVariantPlaylist).not.toHaveBeenCalled();
    // Falls back to the highest available rung (1080p → index 0) rather than 404ing.
    expect(tc().setNextLevel).toHaveBeenCalledWith(0);
    // Self-heals so the stale pref stops breaking every future item.
    expect(usePreferencesStore().defaultQuality).toBe('auto');
  });

  it('does NOT request a variant playlist for a persisted rung absent from the ladder — falls back to auto + self-heals', async () => {
    usePreferencesStore().defaultQuality = '1440p'; // not present in `ladder` (max 1080p)
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    tc().levels.value = ladder;
    await nextTick();
    expect(tc().loadVariantPlaylist).not.toHaveBeenCalled();
    expect(tc().setNextLevel).not.toHaveBeenCalled();
    expect(usePreferencesStore().defaultQuality).toBe('auto');
  });

  it('threads the live controller state through to the menu (pinned rung, then Auto restores ABR with a live label)', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    const sel = () => w.findComponent(QualityMenu).findComponent(Select);
    tc().state.value = 'ready';
    tc().levels.value = ladder;

    // A rung is pinned (ABR off) — Player must reflect currentLevel/autoEnabled so
    // the menu shows the pinned rung, not "auto".
    tc().autoEnabled.value = false;
    tc().currentLevel.value = 2; // 480p
    tc().activeLevelHeight.value = 480;
    await nextTick();
    expect(sel().props('modelValue')).toBe('480p');
    // The Auto label always mirrors the level ABR is playing, even while pinned.
    expect((sel().props('options') as ReadonlyArray<{ label: string }>)[0].label).toBe('Auto (480p)');

    // ABR is handed back the choice and climbs to 720p — Player must thread the
    // live activeLevelHeight into the Auto label ("Auto (720p)") and reflect that
    // "auto" is once again the selection, all without a prop change on Player.
    tc().autoEnabled.value = true;
    tc().currentLevel.value = 1; // ABR is currently at 720p
    tc().activeLevelHeight.value = 720;
    await nextTick();
    expect(sel().props('modelValue')).toBe('auto');
    expect((sel().props('options') as ReadonlyArray<{ label: string }>)[0].label).toBe('Auto (720p)');
  });
});

describe('Player — fade timer ownership (UI-1.7)', () => {
  // UI-1.7: fadeTimer is stored at module/component scope (not a local variable),
  // onBeforeUnmount clears it if component unmounts mid-fade, and fadeOutAndPause
  // clears any existing timer before starting a new one. These tests verify that
  // unmounting mid-fade does NOT leave an interval mutating a detached element.
  //
  // S-ui-once-07 (phlix-ui-once-013/014): the originals rode real clocks — the
  // unmount test awaited 1.2s and asserted NOTHING (vacuous), and the idempotency
  // test finished with ~16-20% headroom under load (flake by design). Both now
  // drive vi.useFakeTimers(): the fade is 0.05/50ms and fake time is exact, and
  // each test asserts the ELEMENT-SIDE mutation counts, so a leaked interval
  // cannot pass. The global afterEach restores real timers.

  /** Wrap the stub's element `volume` accessor with a write counter — the
   *  observable that proves no interval callback mutates a detached element. */
  function countVolumeWrites(video: HTMLVideoElement): () => number {
    const desc = Object.getOwnPropertyDescriptor(video, 'volume')!;
    let writes = 0;
    Object.defineProperty(video, 'volume', {
      configurable: true,
      get: desc.get,
      set: (v: number) => {
        writes += 1;
        (desc.set as (val: number) => void)(v);
      },
    });
    return () => writes;
  }

  it('clears the fade timer on unmount so no interval runs against a detached element', async () => {
    vi.useFakeTimers();
    const { w, video, state } = mountPlayer();
    // fadeOutAndPause is a <script setup> binding (not exposed via defineExpose),
    // so it is reachable on the runtime vm but not on the typed public instance.
    const fade = (w.vm as unknown as { fadeOutAndPause: () => void }).fadeOutAndPause;
    const volumeWrites = countVolumeWrites(video);
    const pauseMock = video.pause as unknown as ReturnType<typeof vi.fn>;

    // Start a fade and run it PART WAY: 0.05/50ms for 300ms ⇒ six ducking
    // writes, element volume 1.0 -> 0.7. The counter also pins that nothing
    // else in mount/first-tick touched the element volume.
    fade();
    vi.advanceTimersByTime(300);
    expect(volumeWrites()).toBe(6);
    expect(state.volume).toBeCloseTo(0.7, 5);
    expect(pauseMock).not.toHaveBeenCalled();

    // Unmount mid-fade — onBeforeUnmount must clear the interval.
    expect(() => w.unmount()).not.toThrow();

    // Advance WELL PAST where the fade would have completed (full fade ≈1s):
    // with the clear in place the detached element is frozen exactly as it
    // was at unmount. Without it, the leaked callback keeps ducking volume
    // (more writes, driven to 0) and completes (v.pause()) — this is the
    // tooth that made the old 1.2s-asserts-nothing test vacuous.
    vi.advanceTimersByTime(2000);
    expect(volumeWrites()).toBe(6);
    expect(state.volume).toBeCloseTo(0.7, 5);
    expect(pauseMock).not.toHaveBeenCalled();
  });

  it('fadeOutAndPause clears any pre-existing timer before starting a new one (idempotent)', async () => {
    vi.useFakeTimers();
    const { w, video, state } = mountPlayer();
    const fade = (w.vm as unknown as { fadeOutAndPause: () => void }).fadeOutAndPause;
    // video.pause was replaced with a vi.fn() in stubVideo() but is typed as the
    // native HTMLVideoElement['pause'] (() => void), so reach .mock through a cast.
    const pauseMock = video.pause as unknown as ReturnType<typeof vi.fn>;

    // First fade, advanced deterministically half way: 1.0 -> 0.5 in ten
    // exact 50ms ticks (the old test waited a real 200ms and merely hoped).
    fade();
    vi.advanceTimersByTime(500);
    expect(state.volume).toBeLessThan(1);
    expect(state.volume).toBeCloseTo(0.5, 5);
    expect(pauseMock).not.toHaveBeenCalled();

    // Second fade WHILE the first is in progress — the pre-existing-timer
    // clear must retire the first interval before the new one starts. If it
    // didn't, both intervals tick the same element and BOTH reach the
    // completion branch: v.pause() fires more than once — observed 18 under
    // the leaked-first-timer mutant — while the correct code pauses exactly once.
    fade();
    vi.advanceTimersByTime(1100); // restart fades 0.5 -> 0 in 500ms; + margin

    expect(pauseMock).toHaveBeenCalledTimes(1);
    expect(state.volume).toBe(0); // completed on the element, once
  });
});

describe('Player — sleep fade keeps volume coherent (S-ui-player-31)', () => {
  // phlix-ui-player-048: fadeOutAndPause drove the ELEMENT volume to 0 and
  // paused — the store mirror (what the UI slider shows and what
  // VolumeControl persists) never heard about it, so a later resume played at
  // element volume 0 behind a full-volume UI. The fade is transient element
  // ducking, not a user volume choice: the store must keep the user's value
  // through the fade, and the next play must re-mirror it onto the element.

  it('resumed playback after a completed sleep fade re-mirrors the store volume (not silent)', async () => {
    vi.useFakeTimers();
    const { w, video, state } = mountPlayer();
    const store = usePlayerStore();
    store.setVolume(0.8);
    await nextTick();
    expect(state.volume).toBeCloseTo(0.8); // in sync before the fade
    (w.vm as unknown as { fadeOutAndPause: () => void }).fadeOutAndPause();
    // Fake timers, per the fade-ownership tests above (S-ui-once-07): 0.8 → 0
    // at 0.05/50ms completes at 800ms exactly; 1100ms advances past it with margin.
    vi.advanceTimersByTime(1100);
    expect(state.volume).toBe(0); // fade completed on the element…
    expect(store.volume).toBeCloseTo(0.8); // …while the user's store volume survives
    // Resume the way a browser does: play() fires the element's 'play' event
    // (the stub never dispatches it itself).
    void video.play();
    video.dispatchEvent(new Event('play'));
    await nextTick();
    // Observable contract: playback is audible at the level the UI shows.
    expect(state.volume).toBeCloseTo(0.8);
    expect(store.volume).toBeCloseTo(0.8);
  });

  it('a volumechange fired BY THE FADE is not mirrored into the store (user volume survives)', async () => {
    vi.useFakeTimers();
    const { w, video, state } = mountPlayer();
    const store = usePlayerStore();
    store.setVolume(0.8);
    await nextTick();
    (w.vm as unknown as { fadeOutAndPause: () => void }).fadeOutAndPause();
    vi.advanceTimersByTime(120); // two exact fade steps ran (0.8 → 0.7)
    expect(state.volume).toBeLessThan(0.8); // fade in progress on the element
    // In a real browser every programmatic v.volume write fires volumechange on
    // the element; the stub does not synthesize it, so dispatch the element-side
    // truth exactly as the browser would.
    video.dispatchEvent(new Event('volumechange'));
    await nextTick();
    // A transient duck is not the user turning the volume down — mirroring it
    // would strand the store (and VolumeControl's persisted default) at the
    // faded value, so the resume path would "restore" silence.
    expect(store.volume).toBeCloseTo(0.8);
    // And resuming mid-fade re-mirrors the store onto the element.
    void video.play();
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(state.volume).toBeCloseTo(0.8);
  });
});

describe('Player — trickplay prefetch on first mount (UI-0.5)', () => {
  it('fetches trickplay exactly once for the current media on first mount (deferred macrotask)', async () => {
    // UI-0.5: the seekbar sprite preview must load on the FIRST opened title, not
    // only after navigating to a second. prefetchTrickplay() is scheduled in
    // onMounted via setTimeout(0) (off the mount critical path). Spy the real
    // fetch the composable makes so we assert the deferred prefetch actually fires.
    const spy = vi
      .spyOn(ApiClient.prototype, 'getTrickplay')
      .mockResolvedValue({ sprite_url: null, timeline: [] });
    vi.useFakeTimers();
    mountPlayer({ media: media({ id: 'm1' }) });
    // Not fired synchronously on mount — it is deferred to a macrotask.
    expect(spy).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(0); // run the setTimeout(0)
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toBe('m1'); // fetched for the current media id
    // And it does NOT double-fire for the same media on subsequent ticks.
    await vi.advanceTimersByTimeAsync(50);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('Player — marker-search routes through apiBase (UI-0.6, U-P6/U-P11)', () => {
  const HUB_BASE = 'https://hub.example/api/v1/servers/S1/proxy';
  const markerFixture = [{ id: 'mk1', type: 'intro' as const, startMs: 5000, endMs: 35000, label: 'Intro' }];

  it('sends the marker-search request to props.apiBase (relay proxy), not the page origin', async () => {
    // U-P6: on hub-proxied playback the marker-search must hit the relay proxy base.
    // The global `api` singleton is pinned to the page origin and would 404 there.
    const fetchSpy = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ items: [], marker_type: 'intro', around: 30, position: 5000 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    vi.stubGlobal('fetch', fetchSpy);
    const { w } = mountPlayer({ apiBase: HUB_BASE, markers: markerFixture });
    w.findComponent(MarkerTimeline).vm.$emit('similar', 'intro', 5000);
    await new Promise((r) => setTimeout(r, 0));
    // Isolate the marker-search request (the deferred trickplay prefetch also fetches).
    const markerCalls = fetchSpy.mock.calls.filter((c) => String(c[0]).includes('by-marker'));
    expect(markerCalls).toHaveLength(1);
    const url = String(markerCalls[0][0]);
    expect(url.startsWith(HUB_BASE)).toBe(true); // hits the relay proxy base, not page origin
    expect(url).not.toContain(window.location.origin + '/api/v1/media/search/by-marker');
    // S193: suffix-exact on the PATHNAME — and note this url IS base-prefixed
    // (`HUB_BASE` above), which is exactly why the rule is `endsWith` and not `===`.
    expect(isRoute(url, '/api/v1/media/search/by-marker')).toBe(true);
  });

  it('aborts the in-flight marker-search when the similar modal closes', async () => {
    // U-P11: the per-search AbortController must be aborted on close so a torn-down
    // search never lands results into a closed modal.
    let capturedSignal: AbortSignal | undefined;
    vi.spyOn(ApiClient.prototype, 'searchByMarker').mockImplementation(
      (_type, _pos, _around, _limit, signal) => {
        capturedSignal = signal;
        return new Promise(() => {}); // never resolves — stays in-flight
      },
    );
    const { w } = mountPlayer({ apiBase: HUB_BASE, markers: markerFixture });
    w.findComponent(MarkerTimeline).vm.$emit('similar', 'intro', 5000);
    await nextTick();
    expect(capturedSignal).toBeDefined();
    expect(capturedSignal!.aborted).toBe(false);
    // Closing the modal must abort the in-flight search.
    w.findComponent(Modal).vm.$emit('close');
    await nextTick();
    expect(capturedSignal!.aborted).toBe(true);
  });

  it('unmounting the Player aborts the in-flight marker-search (ui-player-075)', async () => {
    // ui-player-075: the controller was aborted only at run start and modal
    // close — a slow search kept running against a destroyed surface (inert
    // writes in Vue 3, wasted request). onBeforeUnmount must abort it too.
    let capturedSignal: AbortSignal | undefined;
    vi.spyOn(ApiClient.prototype, 'searchByMarker').mockImplementation(
      (_type, _pos, _around, _limit, signal) => {
        capturedSignal = signal;
        return new Promise(() => {}); // never resolves — stays in-flight
      },
    );
    const { w } = mountPlayer({ apiBase: HUB_BASE, markers: markerFixture });
    w.findComponent(MarkerTimeline).vm.$emit('similar', 'intro', 5000);
    await nextTick();
    expect(capturedSignal).toBeDefined();
    expect(capturedSignal!.aborted).toBe(false);
    w.unmount();
    expect(capturedSignal!.aborted).toBe(true);
  });

  it('the aborted legacy run cannot clear the newer run\'s spinner (ui-player-019)', async () => {
    // ui-player-019: starting search B aborts A; A's await rejects, its catch
    // early-returns, and its finally used to clear similarLoading UNCONDITIONALLY
    // — B's spinner vanished while B was still in flight and the template dropped
    // to the "no results" empty state. The finally must be identity-gated.
    type SearchResult = Awaited<ReturnType<typeof ApiClient.prototype.searchByMarker>>;
    interface Run {
      signal?: AbortSignal;
      promise: Promise<SearchResult>;
      resolve: (v: SearchResult) => void;
    }
    const runs: Run[] = [];
    vi.spyOn(ApiClient.prototype, 'searchByMarker').mockImplementation(
      (_type, _pos, _around, _limit, signal) => {
        let resolve!: (v: SearchResult) => void;
        let reject!: (e: unknown) => void;
        const promise = new Promise<SearchResult>((res, rej) => {
          resolve = res;
          reject = rej;
        });
        // Mirror the real fetch rejection shape the component's catch inspects
        // (instanceof Error + name === 'AbortError').
        signal?.addEventListener('abort', () =>
          reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
        );
        runs.push({ signal, promise, resolve });
        return promise;
      },
    );
    // The Modal teleports its slot content to <body>, so the state nodes are
    // queried from document, the way the e2e block below does.
    const loadingEl = () => document.querySelector('.similar-modal__loading');
    const emptyEl = () => document.querySelector('.similar-modal__state[role="status"]');
    const { w } = mountPlayer({ apiBase: HUB_BASE, markers: markerFixture });

    // Run A in flight: the spinner is up.
    w.findComponent(MarkerTimeline).vm.$emit('similar', 'intro', 5000);
    await nextTick();
    expect(loadingEl()).not.toBeNull();

    // Run B supersedes A mid-flight: A aborts, B raises the spinner again.
    w.findComponent(MarkerTimeline).vm.$emit('similar', 'intro', 9000);
    await nextTick();
    expect(runs).toHaveLength(2);
    expect(runs[0].signal!.aborted).toBe(true);

    // Let the rejected legacy run A unwind fully through its finally while B
    // is still pending. Before the fix, A's finally cleared similarLoading here.
    await flushPromises();
    expect(loadingEl()).not.toBeNull();
    // The empty state must NOT be showing while the real fetch is in flight.
    expect(emptyEl()).toBeNull();

    // B landing normally still clears the spinner — the gate is identity, not a ban.
    runs[1].resolve({ items: [], marker_type: 'intro', around: 30, position: 9000 });
    await flushPromises();
    expect(loadingEl()).toBeNull();
    expect(emptyEl()).not.toBeNull(); // honest empty state now
  });
});

describe('Player — similar-marker path is live end-to-end (S-ui-player-04)', () => {
  // player-006: the old tick nested the "Find similar" button INSIDE the tick
  // <button> within a pointer-events:none overlay — invalid interactive nesting
  // and unreachable by a real mouse; every old test bypassed the DOM with raw
  // $emit. These pins walk the real path: click the visible control, see the
  // modal, click a result row, see navigation.
  const timelineSrc = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), './player/MarkerTimeline.vue'),
    'utf8',
  );

  const searchFixture = (items: MediaItem[], type = 'credits', positionMs = 5000) => ({
    items,
    marker_type: type,
    around: 30,
    position: positionMs,
  });

  const SIM_ITEMS = [
    { id: 'sim1', name: 'Similar Show', year: 2024, runtime: 120, poster_url: null },
    { id: 'sim2', name: 'Another Similar', year: 2025, runtime: null, poster_url: null },
  ] as unknown as MediaItem[];

  it('keeps the tick button empty — the tooltip is a sibling overlay with a live island', () => {
    const template = timelineSrc.slice(
      timelineSrc.indexOf('<template>'),
      timelineSrc.indexOf('</template>'),
    );
    const tickBlock = template.match(/<button[^>]*class="marker-timeline__tick"[\s\S]*?<\/button>/);
    expect(tickBlock, 'tick button block in the MarkerTimeline template').toBeTruthy();
    expect(tickBlock![0]).toContain('></button>'); // pip renders EMPTY — nothing nested
    expect(tickBlock![0]).not.toContain('marker-timeline__similar-btn');
    // The hidden overlay itself stays mouse-dead; only the Find-similar island
    // re-enables the pointer (so the tooltip never blocks its own pip).
    expect(timelineSrc).toMatch(/\.marker-timeline__tooltip\s*\{[^}]*pointer-events:\s*none/);
    expect(timelineSrc).toMatch(/\.marker-timeline__similar-btn\s*\{[^}]*pointer-events:\s*auto/);
  });

  it('clicking the visible Find-similar control opens the modal with a catalog title (per marker type)', async () => {
    vi.spyOn(ApiClient.prototype, 'searchByMarker').mockResolvedValue(searchFixture(SIM_ITEMS));
    const { w, video, state } = mountPlayer({
      markers: [
        { id: 'a', type: 'intro' as const, startMs: 5000, endMs: 30000, label: 'Intro' },
        { id: 'b', type: 'outro' as const, startMs: 10000, endMs: 40000, label: 'Outro' },
        { id: 'c', type: 'credits' as const, startMs: 15000, endMs: 45000, label: 'Credits' },
        { id: 'd', type: 'ad' as const, startMs: 20000, endMs: 25000, label: 'Ad' },
      ],
    });
    state.duration = 120;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    const btns = w.findAll('.marker-timeline__similar-btn');
    expect(btns).toHaveLength(4);
    // Real DOM containment law: the control is NOT inside the tick button.
    expect(w.find('.marker-timeline__tick').element.contains(btns[0].element)).toBe(false);

    const EXPECTED: Record<'intro' | 'outro' | 'credits' | 'ad', string> = {
      intro: DEFAULT_MESSAGES.player.similarIntro,
      outro: DEFAULT_MESSAGES.player.similarOutro,
      credits: DEFAULT_MESSAGES.player.similarCredits,
      ad: DEFAULT_MESSAGES.player.similarAd,
    };
    const types = ['intro', 'outro', 'credits', 'ad'] as const;
    for (const [i, type] of types.entries()) {
      await btns[i].trigger('click');
      await flushPromises();
      const modal = w.findComponent(Modal);
      expect(modal.props('modelValue'), `modal opens for ${type}`).toBe(true);
      // player-024: the title must come from the catalog for EVERY type. For
      // intro/outro/ad the naive `Similar ${type}s` template happens to
      // collide with the catalog copy, so the discriminating pin is
      // 'credits': the raw template renders 'Similar creditss' — the catalog
      // says 'Similar end credits' (M2 mutation-red by exactly this row).
      expect(modal.props('title')).toBe(EXPECTED[type]);
      if (type === 'credits') {
        expect(modal.props('title')).not.toBe(`Similar ${type}s`);
      }
      modal.vm.$emit('close');
      await nextTick();
      expect(w.findComponent(Modal).props('modelValue')).toBe(false);
    }
  });

  it('a similar-control click does not also seek the playhead', async () => {
    vi.spyOn(ApiClient.prototype, 'searchByMarker').mockResolvedValue(searchFixture(SIM_ITEMS));
    const { w, state, video } = mountPlayer({
      markers: [{ id: 'a', type: 'intro' as const, startMs: 5000, endMs: 30000, label: 'Intro' }],
    });
    state.duration = 120;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    await w.find('.marker-timeline__similar-btn').trigger('click');
    await flushPromises();
    expect(state.currentTime).toBe(0); // a pip click would have seeked to 5s
    expect(w.findComponent(Modal).props('modelValue')).toBe(true);
  });

  it('renders results as real focusable buttons and navigates the player route on pick', async () => {
    vi.spyOn(ApiClient.prototype, 'searchByMarker').mockResolvedValue(searchFixture(SIM_ITEMS));
    const push = vi.fn().mockResolvedValue(undefined);
    const { w, video, state } = mountPlayer(
      {
        markers: [{ id: 'a', type: 'credits' as const, startMs: 5000, endMs: 30000, label: 'Credits' }],
      },
      { [routerKey]: { hasRoute: vi.fn(() => true), push } } as unknown as Record<string, unknown>,
    );
    state.duration = 120;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    await w.find('.marker-timeline__similar-btn').trigger('click');
    await flushPromises();

    // Modal is <Teleport to="body"> — the nodes live OUTSIDE the wrapper's own
    // root, so the repo idiom for dialog content is a document-level query
    // (S178 auto-unmount guarantees no leaked panes from earlier tests).
    const rowEls = Array.from(document.querySelectorAll<HTMLButtonElement>('.similar-modal__result-btn'));
    expect(rowEls).toHaveLength(2);
    for (const el of rowEls) {
      expect(el.tagName).toBe('BUTTON'); // keyboard-reachable rows (player-024)
    }

    rowEls[0].click();
    await flushPromises();
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'sim1' } });
    expect(w.findComponent(Modal).props('modelValue')).toBe(false); // pick closes the modal
  });

  it('is keyboard-reachable: focus enters the dialog and returns to the opener on close', async () => {
    vi.spyOn(ApiClient.prototype, 'searchByMarker').mockResolvedValue(searchFixture(SIM_ITEMS));
    const { w, video, state } = mountPlayer({
      markers: [{ id: 'a', type: 'credits' as const, startMs: 5000, endMs: 30000, label: 'Credits' }],
    }, { [routerKey]: { hasRoute: vi.fn(() => true), push: vi.fn().mockResolvedValue(undefined) } } as unknown as Record<string, unknown>);
    state.duration = 120;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    const similar = w.find('.marker-timeline__similar-btn');
    (similar.element as HTMLElement).focus();
    expect(document.activeElement).toBe(similar.element); // the island is tabbable

    await similar.trigger('click');
    await flushPromises();
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    // Modal's focus trap moves the caret into the dialog on open.
    expect(dialog!.contains(document.activeElement)).toBe(true);

    const row = document.querySelectorAll('.similar-modal__result-btn')[0] as HTMLElement;
    expect(row.tagName).toBe('BUTTON');
    row.focus();
    expect(document.activeElement).toBe(row); // the row itself is tabbable
    row.click();
    await flushPromises();
    expect(w.findComponent(Modal).props('modelValue')).toBe(false);
    // Close returns focus to the opener (Modal useFocusTrap restore law).
    expect(document.activeElement).toBe(similar.element);
  });

  it('error row carries a Retry button that re-invokes the same search (S-player-023)', async () => {
    // ui-player-079: the failure card must retry in place — no close, no
    // re-reveal of the chrome, no second pip click. First search fails, the
    // error row renders its Retry, and clicking it re-issues the SAME marker
    // search and lands results.
    const spy = vi
      .spyOn(ApiClient.prototype, 'searchByMarker')
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(searchFixture(SIM_ITEMS));
    const { w, video, state } = mountPlayer({
      markers: [{ id: 'a', type: 'credits' as const, startMs: 5000, endMs: 30000, label: 'Credits' }],
    });
    state.duration = 120;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    await w.find('.marker-timeline__similar-btn').trigger('click');
    await flushPromises();

    // Error row is up (role=alert) and carries the Retry affordance.
    const alert = document.querySelector('.similar-modal__state[role="alert"]');
    expect(alert).toBeTruthy();
    expect(alert!.textContent).toContain(DEFAULT_MESSAGES.player.similarFailed);
    const retry = alert!.querySelector('.similar-modal__retry') as HTMLButtonElement | null;
    expect(retry, 'Retry button on the similar-marker error row').toBeTruthy();
    expect(retry!.tagName).toBe('BUTTON');
    expect(retry!.textContent).toBe(DEFAULT_MESSAGES.common.retry);

    // Clicking Retry re-invokes the search for the SAME marker (credits @ 5000).
    retry!.click();
    await flushPromises();
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls[1][0]).toBe('credits');
    expect(spy.mock.calls[1][1]).toBe(5000);
    // And the retry landed: the error row is gone, results render instead.
    expect(document.querySelector('.similar-modal__state[role="alert"]')).toBeNull();
    expect(document.querySelectorAll('.similar-modal__result-btn')).toHaveLength(2);
  });
});

describe('Player — theater full-bleed sizing (S34, S232)', () => {
  // jsdom does not apply an SFC's compiled <style>, so pin the sizing CONTRACT off
  // the raw source: the DEFAULT `.player` keeps the 16:9 / 90vh cap; the
  // `.player.is-theater` state releases both and grows to 100dvh, while
  // `object-fit: contain` keeps the frame letterboxed.
  //
  // S232: the no-`dvh` fallback is asserted against the BUILT stylesheet as well,
  // because the source-only version of that assertion was green for a fallback
  // the minifier had deleted from every shipped artifact. See src/test/builtCss.ts.
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Player.vue'), 'utf8');

  it('keeps the 16:9 + 90vh cap as the default (non-theater) frame', () => {
    expect(src).toMatch(/\.player\s*\{[\s\S]*?aspect-ratio:\s*16\s*\/\s*9;[\s\S]*?max-height:\s*90vh;/);
  });

  it('grows `.player.is-theater` to 100dvh and drops the aspect/height cap', () => {
    const rule = src.match(/\.player\.is-theater\s*\{([\s\S]*?)\}/);
    expect(rule, 'a .player.is-theater rule exists').toBeTruthy();
    const body = rule![1];
    expect(body).toMatch(/aspect-ratio:\s*auto;/); // 16:9 lock released
    expect(body).toMatch(/height:\s*100dvh;/); // fills the dynamic viewport
    expect(body).toMatch(/max-height:\s*100dvh;/); // 90vh cap lifted
    // The fallback must NOT come back as a duplicate-property pair: lightningcss
    // collapses those, so a `height: 100vh` line here would ship as nothing.
    expect(body, 'the vh fallback belongs in @supports, not a duplicate pair').not.toMatch(/100vh/);
  });

  it('declares the no-`dvh` fallback in an @supports block the minifier cannot collapse (S232)', () => {
    const block = src.match(/@supports not \(height: 100dvh\)\s*\{\s*\.player\.is-theater\s*\{([\s\S]*?)\}/);
    expect(block, 'an @supports not (height: 100dvh) block wraps .player.is-theater').toBeTruthy();
    expect(block![1]).toMatch(/height:\s*100vh;/);
    expect(block![1]).toMatch(/max-height:\s*100vh;/);
  });

  it('SHIPS that fallback in the built dist/style.css and dist/player.css (S232)', () => {
    // The bug this replaces: `100vh` was absent from BOTH artifacts while three
    // source-text assertions claimed it existed.
    for (const sheet of ['style.css', 'player.css'] as const) {
      const css = readBuiltCss(sheet);
      const bodies = supportsBlockBodies(css, 'not (height:100dvh)', '.player.is-theater[data-v-');
      expect(bodies.length, `dist/${sheet} carries the theater dvh fallback`).toBe(1);
      expect(bodies[0]).toContain('height:100vh');
      expect(bodies[0]).toContain('max-height:100vh');
    }
  });

  it('keeps `object-fit: contain` on the video (no crop/stretch in theater)', () => {
    expect(src).toMatch(/\.player__video\s*\{[\s\S]*?object-fit:\s*contain;/);
  });
});

// ── S298: the hub-relay pending_command load-a-new-title path ─────────────────

describe('Player — hub-relay pending_command load path (S298)', () => {
  function hubCommand(mediaId: string, title: string) {
    return {
      type: 'pending_command' as const,
      command: 'play_media' as const,
      serverId: 'srv-1',
      mediaId,
      title,
      issuedAt: 1_700_000_000,
      source: 'alexa',
    };
  }

  it('loads and plays the resolved title when a resolver is wired', async () => {
    const pendingItem = media({ id: 'media-pending-1', name: 'Inception' });
    const resolver = vi.fn(async () => pendingItem);
    const { video } = mountPlayer({ resolvePendingMedia: resolver });
    const syncPlay = useSyncPlayStore();
    const player = usePlayerStore();

    syncPlay.applyPendingPlayMedia(hubCommand('media-pending-1', 'Inception'));
    await flushPromises();

    // The resolver was consulted with the carried id + title.
    expect(resolver).toHaveBeenCalledWith({ mediaId: 'media-pending-1', title: 'Inception' });
    // The player LOADED the new title — the load-a-new-title path, not
    // transport-control on the already-loaded element.
    expect(player.current?.id).toBe('media-pending-1');
    expect(player.position).toBe(0); // resetPosition — a fresh start, not a seek
    // … and started playback.
    expect(video.play).toHaveBeenCalled();
    expect(player.playing).toBe(true);
    // The store slot is consumed so a later session update cannot re-trigger.
    expect(syncPlay.pendingPlayMedia).toBeNull();
  });

  it('surfaces the command via the pending-media event (once) when NO resolver is wired', async () => {
    const { w } = mountPlayer();
    const syncPlay = useSyncPlayStore();

    syncPlay.applyPendingPlayMedia(hubCommand('media-pending-2', 'Dune'));
    await nextTick();
    expect(w.emitted('pending-media')).toEqual([['media-pending-2', 'Dune']]);

    // The slot is NOT auto-consumed — the host may still pick it up.
    expect(syncPlay.pendingPlayMedia).not.toBeNull();

    // A second delivery of the SAME command must not re-emit (guarded).
    syncPlay.applyPendingPlayMedia(hubCommand('media-pending-2', 'Dune'));
    await nextTick();
    expect(w.emitted('pending-media')).toHaveLength(1);
  });

  it('falls back to the event when the resolver returns null', async () => {
    const { w } = mountPlayer({ resolvePendingMedia: vi.fn(async () => null) });
    const syncPlay = useSyncPlayStore();

    syncPlay.applyPendingPlayMedia(hubCommand('media-pending-3', 'Alien'));
    await flushPromises();
    expect(w.emitted('pending-media')).toEqual([['media-pending-3', 'Alien']]);
    expect(usePlayerStore().current?.id).toBe('m1'); // untouched
  });

  it('falls back to the event when the resolver REJECTS — no unhandled rejection', async () => {
    const rejectSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { w } = mountPlayer({ resolvePendingMedia: vi.fn(async () => Promise.reject(new Error('boom'))) });
    const syncPlay = useSyncPlayStore();

    syncPlay.applyPendingPlayMedia(hubCommand('media-pending-4', 'Arrival'));
    await flushPromises();
    expect(w.emitted('pending-media')).toEqual([['media-pending-4', 'Arrival']]);
    expect(usePlayerStore().current?.id).toBe('m1');
    rejectSpy.mockRestore();
  });

  it('does NOT apply a STALE resolution when a newer command replaced the first', async () => {
    // Each command's resolution is deferred and resolved by hand, so the order
    // of arrival and the order of resolution are controlled independently.
    const resolvers: Record<string, (item: MediaItem | null) => void> = {};
    const resolver = vi.fn(
      ({ mediaId }: { mediaId: string }) =>
        new Promise<MediaItem | null>((resolve) => (resolvers[mediaId] = resolve)),
    );
    const { video } = mountPlayer({ resolvePendingMedia: resolver });
    const syncPlay = useSyncPlayStore();
    const player = usePlayerStore();

    // Command A arrives and its watcher run STARTS the resolution…
    syncPlay.applyPendingPlayMedia(hubCommand('media-pending-a', 'Old Title'));
    await nextTick();
    expect(resolvers['media-pending-a']).toBeTypeOf('function');
    // …and B arrives while A's resolver is still in flight (separate ticks —
    // this is the reachable race, not a same-tick batch).
    syncPlay.applyPendingPlayMedia(hubCommand('media-pending-b', 'New Title'));
    await nextTick();
    expect(resolvers['media-pending-b']).toBeTypeOf('function');

    // B's resolution lands FIRST: B loads, plays, and the slot is consumed.
    resolvers['media-pending-b']!(media({ id: 'media-pending-b', name: 'New Title' }));
    await flushPromises();
    expect(player.current?.id).toBe('media-pending-b');
    expect(video.play).toHaveBeenCalled();
    expect(syncPlay.pendingPlayMedia).toBeNull();

    // A's STALE resolution lands afterwards — it must be discarded, not applied.
    resolvers['media-pending-a']!(media({ id: 'media-pending-a', name: 'Old Title' }));
    await flushPromises();
    expect(player.current?.id).toBe('media-pending-b');
    expect(player.current?.name).toBe('New Title');
  });
});

// ---- playback fallback leg (W110 S513 / AD-2b+2c client side) -----------------
describe('Player — constrained playback-info retry on fatal/stall (W110 S513)', () => {
  /** An mp4 item whose only video stream is `codec`. */
  function mp4WithVideoCodec(codec: string): MediaItem {
    return media({
      path: '/lib/movie.mp4',
      streams: [
        { stream_index: '0', stream_type: 'video', codec, width: '1920', height: '1080' },
        { stream_index: '1', stream_type: 'audio', codec: 'aac' },
      ],
    });
  }

  /** A fetch double that records every URL and always answers 200 with `{}`. */
  function captureFetch() {
    const calls: unknown[] = [];
    const fetchMock = vi.fn((url: unknown) => {
      calls.push(url);
      return Promise.resolve(new Response(JSON.stringify({}), { status: 200 }));
    });
    vi.stubGlobal('fetch', fetchMock);
    return { calls, fetchMock };
  }

  const playbackInfoUrls = (calls: unknown[]) =>
    calls.filter((u) => isRoute(u, '/api/v1/media/m1/playback-info'));

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('a fatal HEVC-origin decode error retries playback-info with forceTranscode AND excludeHevc', async () => {
    const { calls } = captureFetch();
    const { video } = mountPlayer({ media: mp4WithVideoCodec('hevc'), streamUrl: 'http://x/movie.mp4' });
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    const legs = playbackInfoUrls(calls);
    expect(legs).toHaveLength(1);
    expect(hasQuery(legs[0], 'forceTranscode', '1')).toBe(true);
    expect(hasQuery(legs[0], 'excludeHevc', '1')).toBe(true);
    // The existing recovery is preserved alongside the new leg.
    expect(tc().start).toHaveBeenCalled();
  });

  it('a fatal non-HEVC decode error retries with forceTranscode only (no excludeHevc)', async () => {
    const { calls } = captureFetch();
    const { video } = mountPlayer({ media: mp4WithVideoCodec('h264'), streamUrl: 'http://x/movie.mp4' });
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 4 }) });
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    const legs = playbackInfoUrls(calls);
    expect(legs).toHaveLength(1);
    expect(hasQuery(legs[0], 'forceTranscode', '1')).toBe(true);
    expect(hasQuery(legs[0], 'excludeHevc')).toBe(false);
  });

  it('fires the constrained retry at most once per media (idempotent across two errors)', async () => {
    const { calls } = captureFetch();
    const { video } = mountPlayer({ media: mp4WithVideoCodec('hevc'), streamUrl: 'http://x/movie.mp4' });
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    // A second error after we are already transcoding early-returns in onVideoError,
    // so no second leg is possible — this pins the once-per-media contract.
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    expect(playbackInfoUrls(calls)).toHaveLength(1);
  });

  it('a started-but-stalled source fires exactly one constrained retry once the 30s budget elapses', async () => {
    vi.useFakeTimers();
    const { calls } = captureFetch();
    const { video, state } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    expect(playbackInfoUrls(calls)).toHaveLength(0); // not before play
    // Playback starts but never advances (currentTime stays 0).
    state.paused = false;
    video.dispatchEvent(new Event('play'));
    await flushPromises();
    expect(playbackInfoUrls(calls)).toHaveLength(0); // armed, budget not yet spent
    vi.advanceTimersByTime(30_000);
    await flushPromises();
    const legs = playbackInfoUrls(calls);
    expect(legs).toHaveLength(1);
    expect(hasQuery(legs[0], 'forceTranscode', '1')).toBe(true);
    expect(tc().start).toHaveBeenCalledTimes(1); // stall escalates to transcode
  });

  it('advancing playback never escalates — a healthy start fires no fallback leg', async () => {
    vi.useFakeTimers();
    const { calls } = captureFetch();
    const { video, state } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    state.paused = false;
    video.dispatchEvent(new Event('play')); // arms the watchdog at currentTime 0
    await flushPromises();
    // Frames render: time advances past the armed position, so the source is healthy.
    state.currentTime = 0.5;
    video.dispatchEvent(new Event('timeupdate'));
    await flushPromises();
    vi.advanceTimersByTime(30_000);
    await flushPromises();
    expect(playbackInfoUrls(calls)).toHaveLength(0); // no spurious constrained retry
    expect(tc().start).not.toHaveBeenCalled(); // no spurious transcode
  });

  it('repeated play events do NOT stack watchdogs — one stalled source fires one leg (AC2)', async () => {
    vi.useFakeTimers();
    const { calls } = captureFetch();
    const { video, state } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    state.paused = false;
    // A real player can fire `play` several times (seek, resume, gesture). The
    // `stallWatchTimer !== null` guard must keep this to ONE armed watchdog, so the
    // escalation runs exactly once rather than once per play event.
    video.dispatchEvent(new Event('play'));
    video.dispatchEvent(new Event('play'));
    video.dispatchEvent(new Event('play'));
    await flushPromises();
    vi.advanceTimersByTime(30_000);
    await flushPromises();
    expect(playbackInfoUrls(calls)).toHaveLength(1); // not three
    expect(tc().start).toHaveBeenCalledTimes(1); // not three
  });

  // ── phlix-ui__player::S-player-008 (finding ui-player-007) ─────────────────
  // The watchdog used to belong to onPlay alone: it was cancelled permanently at
  // the first advanced frame, and a mid-play death (signed URL expires → the
  // buffered tail drains → `waiting`, then a network `error` code 2) left nothing
  // watching. onVideoError ignores code 2 once currentTime > 0 — correctly, that
  // is the blip gate — so the shape ended as a permanent spinner until the user
  // manually paused and played again. `waiting` on a DIRECT source that has
  // already progressed now re-arms the same watchdog; isPlaybackStalled keeps the
  // blip/ death distinction, so a refill that advances cancels the re-arm.
  it('a mid-play waiting+error death escalates to the fallback ladder with no manual pause/play', async () => {
    vi.useFakeTimers();
    const { calls } = captureFetch();
    const { video, state } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    // Playback starts and frames flow: the onPlay watchdog is armed, then
    // cancelled by the first advance — exactly the healthy state the finding
    // says left the player unprotected.
    state.paused = false;
    state.currentTime = 120;
    video.dispatchEvent(new Event('play'));
    await flushPromises();
    state.currentTime = 125;
    video.dispatchEvent(new Event('timeupdate'));
    await flushPromises();
    // Signed URL dies mid-play: buffer ran dry, then a network error at a
    // position > 0 (the gate onVideoError honours — a blip must not escalate).
    video.dispatchEvent(new Event('waiting'));
    await flushPromises();
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 2 }) });
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    expect(playbackInfoUrls(calls), 'the error alone still does not tear the session down')
      .toHaveLength(0);
    // The re-armed watchdog: 30 s with no frame past 125 is a persistent death.
    vi.advanceTimersByTime(30_000);
    await flushPromises();
    const legs = playbackInfoUrls(calls);
    expect(legs, 'waiting re-armed the fallback watchdog').toHaveLength(1);
    expect(hasQuery(legs[0], 'forceTranscode', '1')).toBe(true);
    expect(tc().start).toHaveBeenCalledTimes(1);
    // Position discipline: the transcode takes over where playback died.
    expect(tc().start.mock.calls[0][3]).toBe(125);
  });

  it('a waiting blip that refills cancels the re-arm — no spurious fallback leg', async () => {
    vi.useFakeTimers();
    const { calls } = captureFetch();
    const { video, state } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    state.paused = false;
    state.currentTime = 120;
    video.dispatchEvent(new Event('play'));
    await flushPromises();
    state.currentTime = 125;
    video.dispatchEvent(new Event('timeupdate')); // first cancel (healthy start)
    await flushPromises();
    video.dispatchEvent(new Event('waiting')); // re-arm at 125
    await flushPromises();
    // The buffer refills within the budget and frames move again: isPlaybackStalled's
    // "no frame advanced" leg must never hold, so the watchdog cancels itself.
    state.currentTime = 130;
    video.dispatchEvent(new Event('timeupdate'));
    await flushPromises();
    vi.advanceTimersByTime(30_000);
    await flushPromises();
    expect(playbackInfoUrls(calls), 'a transient stall is not a playback fault').toHaveLength(0);
    expect(tc().start).not.toHaveBeenCalled();
  });

  it('waiting before the first frame adds no second watchdog — one stalled source still fires one leg', async () => {
    vi.useFakeTimers();
    const { calls } = captureFetch();
    const { video, state } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    // A `waiting` at currentTime === 0 is the pre-first-frame path onPlay owns —
    // the re-arm gate must skip it, and the outstanding-timer guard must keep the
    // whole ladder to one watchdog however many stalls arrive.
    video.dispatchEvent(new Event('waiting'));
    state.paused = false;
    video.dispatchEvent(new Event('play')); // arms at currentTime 0
    video.dispatchEvent(new Event('waiting')); // timer already outstanding
    video.dispatchEvent(new Event('waiting'));
    await flushPromises();
    vi.advanceTimersByTime(30_000);
    await flushPromises();
    expect(playbackInfoUrls(calls), 'not one per waiting event').toHaveLength(1);
    expect(tc().start).toHaveBeenCalledTimes(1);
  });

  // ── phlix-ui__player::S-player-036 (finding ui-player-055) ─────────────────
  // togglePlay used to swallow EVERY play() rejection with `.catch(() => {})`,
  // but the documented silence covers the autoplay policy (NotAllowedError)
  // only. Any other rejection — an AbortError from a load()/pause() race, a
  // NotSupportedError the element may never mirror via its error event — is a
  // real signal: it must reach console.debug AND the playback fallback leg
  // (the once-per-media constrained playback-info retry). Both legs pinned.
  describe('togglePlay narrows the blind catch to NotAllowedError (S-ui-player-055)', () => {
    it('an AbortError rejection is console.debugged and routed to the fallback leg', async () => {
      const { calls } = captureFetch();
      const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
      const { w, video } = mountPlayer({
        media: mp4WithVideoCodec('h264'),
        streamUrl: 'http://x/movie.mp4',
        autoplay: false,
      });
      video.play = vi.fn(() =>
        Promise.reject(new DOMException('interrupted by load', 'AbortError')),
      ) as unknown as HTMLVideoElement['play'];

      await w.find('.player__bigplay').trigger('click');
      await flushPromises();

      expect(video.play).toHaveBeenCalledTimes(1); // the click really reached togglePlay
      expect(debug).toHaveBeenCalledTimes(1);
      expect(debug.mock.calls[0][0]).toContain('togglePlay');
      const legs = playbackInfoUrls(calls);
      expect(legs, 'rejection routes to the error/fallback arm').toHaveLength(1);
      expect(hasQuery(legs[0], 'forceTranscode', '1')).toBe(true);
      debug.mockRestore();
    });

    it('a NotAllowedError rejection stays silent — no debug line, no fallback leg', async () => {
      const { calls } = captureFetch();
      const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
      const { w, video } = mountPlayer({
        media: mp4WithVideoCodec('h264'),
        streamUrl: 'http://x/movie.mp4',
        autoplay: false,
      });
      video.play = vi.fn(() =>
        Promise.reject(new DOMException('blocked by autoplay policy', 'NotAllowedError')),
      ) as unknown as HTMLVideoElement['play'];

      await w.find('.player__bigplay').trigger('click');
      await flushPromises();

      expect(video.play).toHaveBeenCalledTimes(1);
      expect(debug, 'NotAllowedError keeps the documented silent posture').not.toHaveBeenCalled();
      expect(playbackInfoUrls(calls), 'autoplay policy is not a playback fault').toHaveLength(0);
      debug.mockRestore();
    });
  });
});

// ---- downlink-based initial profile cap (W110 S514 / AD-6) --------------------
describe('Player — downlinkMax seeds the transcode ?profile= hint (W110 S514)', () => {
  afterEach(() => {
    // Remove any navigator.connection override so siblings see the pristine jsdom navigator.
    Reflect.deleteProperty(navigator, 'connection');
  });

  function stubDownlink(downlinkMax: number | undefined): void {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: downlinkMax === undefined ? undefined : { downlinkMax },
    });
  }

  it('passes the capped profile as tc.start() argument 3 on a constrained downlink', async () => {
    // 8 Mbps → 5.6M cap → fits mobile-high (4M) but not web (10M).
    stubDownlink(8);
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' }); // mkv → transcode immediately
    await flushPromises();
    expect(tc().start).toHaveBeenCalled();
    expect(tc().start.mock.calls[0][2]).toBe('mobile-high');
  });

  it('sends NO profile hint when the downlink API is absent (byte-identical today)', async () => {
    stubDownlink(undefined);
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    await flushPromises();
    expect(tc().start).toHaveBeenCalled();
    expect(tc().start.mock.calls[0][2]).toBeUndefined();
  });

  it('sends NO profile hint on a fast/unbounded link (cap never raises above web)', async () => {
    stubDownlink(Number.POSITIVE_INFINITY);
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    await flushPromises();
    expect(tc().start).toHaveBeenCalled();
    expect(tc().start.mock.calls[0][2]).toBeUndefined();
  });
});

// ---- constraint-leg ordering barrier (S-player-013 / finding ui-player-014) --
// The S513 retry and the transcode it exists to inform both leave THIS client,
// and until this step nothing ordered them: `firePlaybackFallbackLeg()` was
// called for effect and `beginTranscode()` ran straight on, so the POST could
// reach the server before the constrained playback-info request did. The server
// then built the ladder without the constraints the browser had just proven it
// needs — and because `transcodeNeeded` is already flipped by then, onVideoError
// early-returns forever after and there is no second fallback to catch it.
// The barrier lives in the composable that owns the POST (see the pins in
// useHlsTranscode.test.ts); these pins hold the PLAYER to its half: hand the
// in-flight leg over on the escalation paths, and hand over nothing on the paths
// that never fired a leg.
describe('Player — S513 constraint leg is threaded into the transcode start (S-player-013)', () => {
  /** An mp4 item whose only video stream is `codec`. */
  function mp4WithVideoCodec(codec: string): MediaItem {
    return media({
      path: '/lib/movie.mp4',
      streams: [
        { stream_index: '0', stream_type: 'video', codec, width: '1920', height: '1080' },
        { stream_index: '1', stream_type: 'audio', codec: 'aac' },
      ],
    });
  }

  function captureFetchAnswering200() {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({}), { status: 200 }))),
    );
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  /** The 5th positional arg of tc.start is the barrier; undefined = no wait. */
  const barrierOf = (call: unknown[]) => call[4] as { leg?: Promise<unknown> } | undefined;

  it('a fatal decode error hands the in-flight constrained leg to tc.start', async () => {
    captureFetchAnswering200();
    const { video } = mountPlayer({ media: mp4WithVideoCodec('hevc'), streamUrl: 'http://x/movie.mp4' });
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    expect(tc().start).toHaveBeenCalledTimes(1);
    const barrier = barrierOf(tc().start.mock.calls[0]);
    expect(barrier, 'the escalation carries the leg it was built on').toBeDefined();
    expect(barrier?.leg).toBeInstanceOf(Promise);
  });

  it('the stall watchdog escalation carries its leg too', async () => {
    vi.useFakeTimers();
    captureFetchAnswering200();
    const { video, state } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    state.paused = false;
    video.dispatchEvent(new Event('play'));
    await flushPromises();
    vi.advanceTimersByTime(30_000);
    await flushPromises();
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(barrierOf(tc().start.mock.calls[0])?.leg).toBeInstanceOf(Promise);
  });

  it('a leg first raised by a play() rejection is still threaded when the fatal error escalates', async () => {
    // The once-per-media law means the SECOND trigger cannot fire a new request —
    // so if the memoized leg were not returned, this escalation would start its
    // transcode with NO barrier and re-open the exact race this step closes.
    // h264 (not hevc) on purpose: an HEVC-origin mp4 is already routed to the
    // transcode path by the mount-time codec probe, which would muddy the
    // "exactly one start" assertion below with a call that predates this flow.
    captureFetchAnswering200();
    const { w, video } = mountPlayer({
      media: mp4WithVideoCodec('h264'),
      streamUrl: 'http://x/movie.mp4',
      autoplay: false,
    });
    video.play = vi.fn(() =>
      Promise.reject(new DOMException('interrupted by load', 'AbortError')),
    ) as unknown as HTMLVideoElement['play'];
    await w.find('.player__bigplay').trigger('click');
    await flushPromises();
    expect(tc().start, 'the rejection alone informs, it does not transcode').not.toHaveBeenCalled();
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    video.dispatchEvent(new Event('error'));
    await flushPromises();
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(barrierOf(tc().start.mock.calls[0])?.leg, 'the carried leg, not a silent no-barrier start')
      .toBeInstanceOf(Promise);
  });

  it('a first-load transcode starts with NO barrier (no leg was ever fired)', async () => {
    captureFetchAnswering200();
    mountPlayer({ streamUrl: 'http://x/Dune.mkv' }); // mkv → transcode immediately
    await flushPromises();
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(barrierOf(tc().start.mock.calls[0])).toBeUndefined();
  });

  it('an audio-track fall-over starts with NO barrier (a choice, not a playback fault)', async () => {
    captureFetchAnswering200();
    const twoAudio = [
      { index: 0, streamIndex: 1, language: 'eng', label: 'English 5.1', default: true },
      { index: 1, streamIndex: 2, language: 'jpn', label: 'Japanese', default: false },
    ];
    const { w } = mountPlayer({ streamUrl: 'http://x/movie.mp4', playbackAudioTracks: twoAudio });
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    await w.find('[aria-label="Audio track"]').findAll('[role="radio"]')[1].trigger('click');
    await flushPromises();
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(barrierOf(tc().start.mock.calls[0])).toBeUndefined();
  });

  it('the manual Retry after a failed transcode starts with NO barrier', async () => {
    captureFetchAnswering200();
    const { w } = mountPlayer({ streamUrl: 'http://x/Dune.mkv' });
    await flushPromises();
    tc().start.mockClear();
    tc().state.value = 'error'; // the "can't play" notice is up
    await nextTick();
    await w.find('.transcode__retry').trigger('click');
    await flushPromises();
    expect(tc().start).toHaveBeenCalledTimes(1);
    expect(barrierOf(tc().start.mock.calls[0]), 'a retry re-informs nothing').toBeUndefined();
  });
});

describe('webux M1 — buffering cue', () => {
  it('shows a role=status cue on `waiting` and hides it on `playing`', async () => {
    const { w, video } = mountPlayer();
    expect(w.find('.player__buffering').exists()).toBe(false);
    video.dispatchEvent(new Event('play')); // store mirror: playing
    await nextTick();
    video.dispatchEvent(new Event('waiting'));
    await nextTick();
    const cue = w.find('.player__buffering');
    expect(cue.exists()).toBe(true);
    expect(cue.find('[role="status"]').exists()).toBe(true);
    expect(cue.text()).toContain('Buffering…');
    video.dispatchEvent(new Event('playing'));
    await nextTick();
    expect(w.find('.player__buffering').exists()).toBe(false);
  });

  it('`stalled` arms the cue; an explicit pause clears it', async () => {
    const { w, video } = mountPlayer();
    video.dispatchEvent(new Event('play'));
    await nextTick();
    video.dispatchEvent(new Event('stalled'));
    await nextTick();
    expect(w.find('.player__buffering').exists()).toBe(true);
    video.dispatchEvent(new Event('pause'));
    await nextTick();
    expect(w.find('.player__buffering').exists()).toBe(false);
  });

  it('keeps the chrome visible through a stall that outlives the idle timer', async () => {
    vi.useFakeTimers();
    try {
      const { w, video } = mountPlayer({ idleTimeout: 3000 });
      video.dispatchEvent(new Event('play'));
      await w.trigger('pointermove');
      vi.advanceTimersByTime(3001);
      await nextTick();
      expect(w.classes()).toContain('is-chrome-hidden');
      video.dispatchEvent(new Event('waiting'));
      await nextTick();
      expect(w.classes()).not.toContain('is-chrome-hidden');
    } finally {
      vi.useRealTimers();
    }
  });
});

// ── L2 — synthesized single 'Original' audio entry (muxed-audio sessions) ───
// Owner ruling 2026-11-06: a video that HAS audio but offers no selectable
// track list shows exactly one highlighted 'Original' entry; a video with no
// audio keeps the section hidden entirely. The composable's `hasAudio` signal
// (mini-master CODECS names audio, no EXT-X-MEDIA group) drives the HLS case.
describe('Player — synthesized Original audio entry (L2)', () => {
  function openAudioGroup(w: ReturnType<typeof mountPlayer>['w']) {
    return w.find('[aria-label="Audio track"]');
  }

  it('a muxed-audio HLS session shows exactly one highlighted Original entry', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/stream' });
    tc().state.value = 'ready'; // attached transcode session
    tc().hasAudio.value = true; // mini-master declares mp4a in CODECS, no group
    await nextTick();
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    const group = openAudioGroup(w);
    expect(group.exists()).toBe(true);
    const radios = group.findAll('[role="radio"]');
    expect(radios).toHaveLength(1);
    expect(radios[0].text()).toBe('Original');
    expect(radios[0].attributes('aria-checked')).toBe('true');
  });

  it('clicking the Original entry is a highlighted no-op (no rendition switch, no transcode)', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/stream' });
    tc().state.value = 'ready';
    tc().hasAudio.value = true;
    await nextTick();
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    await openAudioGroup(w).findAll('[role="radio"]')[0].trigger('click');
    await nextTick();
    expect(tc().setAudioTrack).not.toHaveBeenCalled();
    expect(tc().start).not.toHaveBeenCalled();
    // Still highlighted exactly once — nothing changed to select.
    const radios = openAudioGroup(w).findAll('[role="radio"]');
    expect(radios).toHaveLength(1);
    expect(radios[0].attributes('aria-checked')).toBe('true');
  });

  it('a silent (-an) attached session keeps the audio section hidden', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/stream' });
    tc().state.value = 'ready';
    tc().hasAudio.value = false; // video-only rungs answer false
    await nextTick();
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    expect(openAudioGroup(w).exists()).toBe(false);
  });

  it('real rendition tracks win over the synthesis (multi-audio path byte-unchanged)', async () => {
    const { w } = mountPlayer({ streamUrl: 'http://x/stream' });
    tc().state.value = 'ready';
    tc().hasAudio.value = true;
    tc().audioTracks.value = [
      { index: 0, name: 'English', lang: 'eng', default: true, autoselect: true },
      { index: 1, name: 'Japanese', lang: 'jpn', default: false, autoselect: false },
    ];
    tc().currentAudioTrack.value = 0; // hls.js settles the DEFAULT rendition
    await nextTick();
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    const radios = openAudioGroup(w).findAll('[role="radio"]');
    expect(radios).toHaveLength(2);
    expect(radios.map((r) => r.text())).toEqual(['English', 'Japanese']);
    expect(radios[0].attributes('aria-checked')).toBe('true');
  });

  it('the native video.audioTracks enumeration outranks the synthesis', async () => {
    const { w, video } = mountPlayer({ streamUrl: 'http://x/stream' });
    tc().state.value = 'ready';
    tc().hasAudio.value = true;
    // Chrome has no audioTracks API (hence the synthesis); Safari-style
    // enumeration is REAL data and must render as itself, never 'Original'.
    const tracks = [{ language: 'en', label: 'Audio 1', id: 'a0', enabled: true }];
    const list: Record<number, unknown> & { length: number } = { length: 1 };
    tracks.forEach((t, i) => (list[i] = t));
    Object.defineProperty(video, 'audioTracks', { configurable: true, get: () => list });
    video.dispatchEvent(new Event('loadedmetadata'));
    await nextTick();
    await w.find('.capmenu__btn').trigger('click');
    await nextTick();
    const radios = openAudioGroup(w).findAll('[role="radio"]');
    expect(radios).toHaveLength(1);
    expect(radios[0].text()).toBe('Audio 1'); // native label, not synthesized
    expect(radios[0].text()).not.toBe('Original');
  });
});

// ── S-ui-player-05 — Player-local transport drives the room (phlix-ui-player-008) ──
// togglePlay/@play/@pause/seek shortcuts used to move ONLY the local element;
// remote members watched a member who was visibly in control yet silent on the
// wire. While in a room, every transport event now goes through
// useSyncPlayStore.notifyTransportCommand (echo-suppressed broadcast; the pure
// guard + wire matrix are pinned store-side in useSyncPlayStore.actions.test.ts).
// jsdom never auto-fires media events from programmatic play()/pause(), so the
// user paths are exercised with explicit dispatches, mirroring the S264 feed
// tests above. With no realtime socket, a BROADCAST ATTEMPT is observable as the
// delivery error sendCommand records — silence there means deaf-to-the-room.
describe('Player — SyncPlay transport broadcast (S-ui-player-05)', () => {
  function sess(over: Partial<{ state: 'playing' | 'paused' | 'waiting'; playbackPosition: number }>): SyncPlaySession {
    return {
      id: 'sess-1',
      roomId: 'room-1',
      createdBy: 'user-1',
      createdAt: '2026-07-12T00:00:00Z',
      state: over.state ?? 'playing',
      currentMediaId: null,
      playbackPosition: over.playbackPosition ?? 100,
      playbackRate: 1,
      serverTime: 0,
      lastSync: '2026-07-12T00:00:00Z',
      activeUsers: [],
      roles: {},
    } as unknown as SyncPlaySession;
  }

  it('a user-initiated PLAY while in a room broadcasts to the group (attempt observable)', async () => {
    const { video } = mountPlayer();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = sess({ state: 'paused' });

    video.dispatchEvent(new Event('play'));
    await nextTick();

    expect(syncPlay.error).toBe('Couldn’t deliver the SyncPlay command to the group.');
  });

  it('a user-initiated PAUSE while in a room broadcasts to the group', async () => {
    const { video } = mountPlayer();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = sess({ state: 'playing' });

    video.dispatchEvent(new Event('pause'));
    await nextTick();

    expect(syncPlay.error).toBe('Couldn’t deliver the SyncPlay command to the group.');
  });

  it('CONTROL — transport events outside any room are purely local (no attempt, no error)', async () => {
    const { video } = mountPlayer();
    const syncPlay = useSyncPlayStore();
    expect(syncPlay.isInRoom).toBe(false);

    video.dispatchEvent(new Event('play'));
    video.dispatchEvent(new Event('pause'));
    await nextTick();

    expect(syncPlay.error).toBeNull();
  });

  it('an inbound command commits the session BEFORE the reacting event re-enters — echo suppressed (preservation pair of the broadcast pins)', async () => {
    const { video } = mountPlayer();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = sess({ state: 'playing' });

    // Remote pause: the store commits 'paused'; the element event that follows
    // must NOT attempt a redundant broadcast back at the group.
    syncPlay.onRemoteStateUpdate({ type: 'pause', issuedBy: 'other', issuedAt: '2026-07-12T00:00:00Z' } as SyncPlayPlaybackCommand);
    await nextTick();
    expect(syncPlay.currentSession!.state).toBe('paused');

    video.dispatchEvent(new Event('pause')); // the @pause echo path
    await nextTick();

    expect(syncPlay.error, 'suppressed by the committed-state guard — never attempted').toBeNull();
  });

  it('consumes a pending play command that was staged while Player was unmounted (phlix-ui-player-007 remount path)', async () => {
    // The dock era left a pendingPlayMedia in the slot; a DEFAULT watch never
    // fires for an already-set value, so before the cure the command sat there
    // forever even though the store still says the member is in the room.
    const syncPlay = useSyncPlayStore();
    syncPlay.applyPendingPlayMedia({
      type: 'pending_command',
      command: 'play_media',
      serverId: 'srv-1',
      mediaId: 'media-remount-1',
      title: 'Interstellar',
      issuedAt: 1_700_000_000,
      source: 'alexa',
    });

    const { w } = mountPlayer();
    await nextTick();

    expect(w.emitted('pending-media')).toEqual([['media-remount-1', 'Interstellar']]);
  });
});

// ── S-ui-player-23: quantized tick render isolation (phlix-ui-player-030) ────
//
// The media element fires timeupdate ~4Hz; every raw store write used to
// invalidate the WHOLE root template (chrome, menus, overlays) plus all five
// :position child bindings — precision nothing renders at (formatTime floors;
// skip windows are second-granular). Player now feeds displayPosition =
// Math.floor(position): between second edges the computed holds its identity,
// Vue never queues the root render, and children see the same prop. These pins
// hold the quantized line; raw transport math (seeks, drift) stays on the
// store's untouched raw position.
describe('Player — quantized tick render isolation (phlix-ui-player-030)', () => {
  const mkMarkers = () => [
    { id: 'a', type: 'intro' as const, startMs: 5000, endMs: 35000, label: 'Intro' },
    { id: 'ad', type: 'ad' as const, startMs: 10000, endMs: 12000, label: 'Ad' },
    { id: 'c', type: 'outro' as const, startMs: 200000, endMs: 215000, label: 'Outro' },
  ];

  /** Seed the store position via a REAL timeupdate (house idiom, cf. center-transport). */
  async function seed(video: HTMLVideoElement, state: Record<string, number | boolean>, position: number, duration = 1000) {
    state.duration = duration;
    state.currentTime = position;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
  }

  it('every rendered :position child binding receives the second-quantized value, not raw ticks', async () => {
    const { w, video, state } = mountPlayer({ markers: mkMarkers() });
    await seed(video, state, 10.25);
    expect(w.findComponent(Scrubber).props('position')).toBe(10);
    expect(w.findComponent(MarkerTimeline).props('position')).toBe(10);
    expect(w.findComponent(SkipButton).props('position')).toBe(10);
    expect(w.findComponent(SkipControls).props('position')).toBe(10);
    await seed(video, state, 10.9); // raw in-second tick
    expect(w.findComponent(Scrubber).props('position')).toBe(10); // child props unchanged
    expect(w.findComponent(SkipControls).props('position')).toBe(10);
    await seed(video, state, 11.05); // second edge
    expect(w.findComponent(Scrubber).props('position')).toBe(11); // advances exactly once
  });

  it('the ticking readout + root template render are NOT invalidated by raw in-second ticks', async () => {
    const { w, video, state } = mountPlayer();
    await seed(video, state, 10.25);
    expect(w.find('.player__time').text()).toContain('0:10');
    const rendered = w.vm.$.subTree; // the root render's vdom: identity proves NO re-render ran
    await seed(video, state, 10.55); // same-second raw store write
    expect(w.vm.$.subTree).toBe(rendered); // no render invalidation reached the root
    expect(w.find('.player__time').text()).toContain('0:10');
    await seed(video, state, 11.25); // second edge
    expect(w.vm.$.subTree).not.toBe(rendered); // the edge DOES re-render (once)
    expect(w.find('.player__time').text()).toContain('0:11');
  });

  it('template law: all FIVE position bindings read the shared displayPosition computed', () => {
    const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Player.vue'), 'utf8');
    const template = source.slice(source.indexOf('<template>'));
    expect((template.match(/:position="displayPosition"/g) ?? []).length).toBe(5);
    expect(template.includes(':position="player.position"')).toBe(false);
  });
});

// ── S-ui-player-23: edge-triggered chrome hide-timer (phlix-ui-player-057) ────
describe('Player — edge-triggered chrome hide-timer re-arm (phlix-ui-player-057)', () => {
  it('pointer moves never clear+re-arm per event: one re-arm per activity window, same deadline', async () => {
    vi.useFakeTimers();
    const { w, video } = mountPlayer({ idleTimeout: 1000 });
    video.dispatchEvent(new Event('play')); // playing edge arms the first window
    await nextTick();
    expect(w.classes()).not.toContain('is-chrome-hidden');

    // Count fresh setTimeout ARMS — but only in the SYNCHRONOUS dispatch window
    // of each move (background timer chains unrelated to the idle path may arm
    // during advance() and would pollute a global counter). The old handler
    // cleared+armed inside the pointermove handler itself.
    const realSetTimeout = globalThis.setTimeout;
    let arms = 0;
    globalThis.setTimeout = ((...args: Parameters<typeof realSetTimeout>) => {
      arms++;
      return realSetTimeout(...args);
    }) as typeof globalThis.setTimeout;
    try {
      let mark = arms;
      w.vm.$el.dispatchEvent(new Event('pointermove')); // @0: shown + timer live → stamp only
      expect(arms - mark).toBe(0); // old code re-armed INSIDE the handler (delta 1)
      vi.advanceTimersByTime(500);
      mark = arms;
      w.vm.$el.dispatchEvent(new Event('pointermove')); // @500: stamp only again
      expect(arms - mark).toBe(0); // old code: one clear+arm PER move
      // Window end @1000: the timer must NOT hide (recent activity) — it
      // reschedules for the remainder. Deadline assertions convict an
      // implementation that hides at the ORIGINAL window end regardless.
      vi.advanceTimersByTime(500); // @1000: window fires, sees idleFor=500<1000 → reschedules @1500
      await nextTick();
      expect(w.classes()).not.toContain('is-chrome-hidden');
      vi.advanceTimersByTime(499);
      await nextTick();
      expect(w.classes()).not.toContain('is-chrome-hidden'); // 1499: still within last-move+1000
      vi.advanceTimersByTime(1); // hides at 1500 = 500 (last activity) + 1000 (idleTimeout)
      await nextTick();
      expect(w.classes()).toContain('is-chrome-hidden'); // identical deadline to the old clear+arm law
    } finally {
      globalThis.setTimeout = realSetTimeout;
    }
  });
});

// ── S-ui-player-23: SkipControls position-independent projection (phlix-ui-player-030) ──
describe('SkipControls — position-independent skipable projection (phlix-ui-player-030)', () => {
  const fixture = [
    { id: 'a', type: 'intro' as const, startMs: 5000, endMs: 35000, label: 'Intro' },
    { id: 'ad', type: 'ad' as const, startMs: 10000, endMs: 12000, label: 'Ad' },
    { id: 'b', type: 'outro' as const, startMs: 200000, endMs: 215000, label: 'Outro' },
  ];
  function mountSkip(position: number) {
    const w = mount(SkipControls, { props: { position, markers: fixture } });
    mounted.push(w);
    return w;
  }
  // script-setup internals ride instance.setupState (proxyRefs-unwrapped) without a public seam.
  const setup = (w: ReturnType<typeof mountSkip>) =>
    (w.vm.$ as unknown as {
      setupState: {
        skipableMarkers: typeof fixture;
        visibleMarkers: typeof fixture;
      };
    }).setupState;

  it('hoists the skipable filter+sort: stable projection identity across every raw position tick', async () => {
    const w = mountSkip(2.5);
    const projected = setup(w).skipableMarkers;
    expect(projected.map((m) => m.id)).toEqual(['a', 'b']); // ad dropped, sorted by start — old code had NO such binding (conviction)
    await w.setProps({ position: 2.9 }); // raw in-second tick
    expect(setup(w).skipableMarkers).toBe(projected); // projection did not recompute
    await w.setProps({ position: 36 }); // crosses the intro window end — visibility flips…
    expect(setup(w).skipableMarkers).toBe(projected); // …but the projection itself never touched
    expect(setup(w).visibleMarkers.map((m) => m.id)).toEqual([]);
  });

  it('visibleMarkers keeps array identity for in-second ticks and re-derives on second edges', async () => {
    const w = mountSkip(2.5);
    const first = setup(w).visibleMarkers;
    expect(first.map((m) => m.id)).toEqual(['a']);
    await w.setProps({ position: 2.8 }); // same quantized second
    expect(setup(w).visibleMarkers).toBe(first); // old code rebuilt (filter+sort) every raw tick — NEW array (conviction)
    await w.setProps({ position: 100 }); // edge past the window
    expect(setup(w).visibleMarkers).not.toBe(first);
    expect(setup(w).visibleMarkers.map((m) => m.id)).toEqual([]);
  });

  it('renders the same skip buttons the quantization feeds (behavior preserved at second granularity)', async () => {
    const w = mountSkip(3); // intro window [0,35)
    expect(w.findAll('.skip-controls__btn').length).toBe(1);
    expect(w.text()).toContain('Skip intro');
  });
});

/**
 * phlix-ui-player-010 / S-player-011 — TV OVERSCAN-SAFE INSETS under data-tv.
 *
 * Finding ui-player-010: the player chrome cleared only the DEVICE inset
 * (phlix-ui-player-055), and on a TV that inset is empty — `env(safe-area-inset-*)`
 * reports 0px there — while the panel still crops its own frame (legacy CRT
 * overscan ate ~3% of every edge and the habit survived into fixed-panel
 * firmware). The bottom row and the center badges therefore sat under the crop.
 *
 * Fix: the token layer declares `--tv-safe-area` (a 3% floor) plus four
 * per-edge vars computing `max(device inset, floor)` on `[data-tv]`
 * (src/tokens/tv.css), and the three exposed player surfaces consume them in
 * the belt form `var(--tv-safe-area-X, env(safe-area-inset-X, 0px))` — off the
 * marker the fallback reproduces the 055 rule exactly (zero-leak law).
 *
 * Proof shape follows the S-shell-026 / S-pages-019 precedent: source pins over
 * the authored CSS, membership pins over the BUILT stylesheets (S232 — jsdom
 * never applies an SFC <style> in the plain mount, and a rule that fails to
 * reach dist is invisible to source pins), plus a computed-style OVERSCAN MOCK
 * that mounts the real player with the token sheets + the SFC block injected,
 * so the assertion discriminates: under the pre-fix rule the overscan strip is
 * invisible to the computed value.
 *
 * What the mock does and does not prove: jsdom resolves neither `env()` nor a
 * percentage inside `calc(max(...))`, so the mock sets the token to the
 * RESOLVED 5% figures (what the max() yields for that frame) and asserts the
 * chrome absorbs them. The max() ARITHMETIC itself — floor vs. device inset —
 * is pinned as declaration text in
 * src/components/player/shortcuts.test.ts.
 */
describe('Player — TV overscan-safe insets under data-tv (phlix-ui__player::S-player-011)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  // Raw authored bytes of the SFC style block — the injected sheet must be the
  // stylesheet as shipped, not a comment-stripped copy (this is the jsdom text).
  const playerStyle =
    /<style scoped>([\s\S]*?)<\/style>/.exec(readFileSync(join(here, './Player.vue'), 'utf8'))?.[1] ?? '';
  const tvTokens = readFileSync(join(here, '../tokens/tv.css'), 'utf8');

  // The gutter tokens resolved from the real package (AppLayout S-shell-026
  // precedent), then the repo token layer, then the component block — the
  // cascade order the app loads (src/tokens/index.ts).
  const nodeRequire = createRequire(import.meta.url);
  function resolveTokensStylesheet(): string {
    try {
      return nodeRequire.resolve('@phlix/tokens/style.css');
    } catch {
      return join(dirname(nodeRequire.resolve('@phlix/tokens/package.json')), 'dist/style.css');
    }
  }
  const scrubberStyle =
    /<style scoped>([\s\S]*?)<\/style>/.exec(readFileSync(join(here, './player/Scrubber.vue'), 'utf8'))?.[1] ?? '';
  const sheets = [readFileSync(resolveTokensStylesheet(), 'utf8'), tvTokens, playerStyle, scrubberStyle];

  let styleEls: HTMLStyleElement[] = [];
  beforeEach(() => {
    styleEls = sheets.map((text) => {
      const el = document.createElement('style');
      el.textContent = text;
      document.head.appendChild(el);
      return el;
    });
  });
  afterEach(() => {
    // A global token sheet — or the TV marker — left on the shared jsdom
    // document is a booby trap for the next test in the file.
    styleEls.forEach((el) => el.remove());
    styleEls = [];
    document.documentElement.removeAttribute('data-tv');
  });

  /**
   * The 5% overscan mock: a 1280x720 frame cropped 5% per edge is 64px inline
   * and 36px block. A real engine hands the consumer `max(env, 3%)` — jsdom
   * resolves neither env() nor a percentage inside max(), so the mock supplies
   * that 5% strip as the token's RESOLVED figure (the number a 5% crop yields)
   * and asserts the chrome absorbs it. The max() arithmetic itself — floor vs.
   * device inset — is pinned as declaration text in shortcuts.test.ts, and the
   * live token string reaching the property is asserted separately below.
   */
  const OVERSCAN_INLINE = 64;
  const OVERSCAN_BLOCK = 36;

  it('the bottom row declares the token belt on all three exposed edges (source pin)', () => {
    const arm = /\[data-tv\] \.player__controls \{([^}]*)\}/.exec(playerStyle)?.[1] ?? '';
    expect(arm).not.toBe('');
    for (const side of ['left', 'right', 'bottom'] as const) {
      expect(arm, `.player__controls TV arm must belt-consume --tv-safe-area-${side}`).toContain(
        `var(--tv-safe-area-${side}, env(safe-area-inset-${side}, 0px))`,
      );
    }
    // The gutter is preserved, not replaced: the crop is ADDED to the design
    // inset, the same law the 055 rule states for the device inset.
    expect(arm).toMatch(/inset-inline: calc\(var\(--space-6\) \+ var\(--tv-safe-area-left/);
    expect(arm).toMatch(/bottom: calc\(var\(--space-5\) \+ var\(--tv-safe-area-bottom/);
  });

  it('the center badge box declares the belt on all four edges (source pin)', () => {
    const arm = /\[data-tv\] \.player__center \{([^}]*)\}/.exec(playerStyle)?.[1] ?? '';
    expect(arm).not.toBe('');
    // One shorthand, four sides — no per-side follow-up pair for the minifier
    // to collapse (S232 anti-pair law).
    expect((arm.match(/padding:/g) || []).length).toBe(1);
    expect(arm).not.toMatch(/padding-(top|right|bottom|left):/);
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      expect(arm, `--tv-safe-area-${side} must feed the center box`).toContain(
        `var(--tv-safe-area-${side}, env(safe-area-inset-${side}, 0px))`,
      );
    }
  });

  it('the scrubber ends declare the belt on both inline edges (source pin)', () => {
    const arm = /\[data-tv\] \.scrubber \{([^}]*)\}/.exec(scrubberStyle)?.[1] ?? '';
    expect(arm).not.toBe('');
    for (const side of ['left', 'right'] as const) {
      expect(arm, `.scrubber TV arm must belt-consume --tv-safe-area-${side}`).toContain(
        `var(--tv-safe-area-${side}, env(safe-area-inset-${side}, 0px))`,
      );
    }
  });

  it('the three arms ship in dist/style.css AND dist/player.css (S232)', () => {
    // The compound `[data-tv] .x` selector is outside scopedRuleBodies' exact-
    // selector law, so membership is asserted over selector token + declaration
    // (S-pages-019 precedent), and BOTH artifacts are checked because the
    // player graph ships twice.
    for (const sheet of ['style.css', 'player.css'] as const) {
      const css = readBuiltCss(sheet);
      for (const target of ['player__controls', 'player__center'] as const) {
        expect(
          css,
          `dist/${sheet} must carry the [data-tv] .${target} arm`,
        ).toMatch(new RegExp(`\\[data-tv\\] \\.${target}\\[data-v-[0-9a-f]+\\]\\{`));
      }
      expect(
        css,
        `dist/${sheet} must carry the [data-tv] .scrubber arm`,
      ).toMatch(/\[data-tv\] \.scrubber\[data-v-[0-9a-f]+\]\{/);
    }
    // The token BLOCK ships only in style.css — the same posture shell-056's
    // --safe-area-* vars hold (grep-verified: player.css carries zero
    // --safe-area-* declarations). That is why every consumer writes the belt
    // form: a player-only consumer with no token sheet still computes the
    // plain device inset through the env() half.
    expect(readBuiltCss('style.css')).toMatch(/--tv-safe-area:\s*3%/);
    expect(readBuiltCss('style.css')).toMatch(
      /--tv-safe-area-bottom:\s*calc\(max\(env\(safe-area-inset-bottom,\s*0px\),\s*var\(--tv-safe-area\)\)\)/,
    );
  });

  it('under the marker the live 3% floor reaches every exposed property', () => {
    // No hand-set strip: this is the token as declared, resolving through the
    // real cascade. jsdom keeps an unresolved percentage as text, so the
    // computed value literally carries `max(0px, 3%)` — proof the floor is
    // wired to the property, not merely present in the sheet.
    document.documentElement.setAttribute('data-tv', 'true');
    const { w } = mountPlayer();
    const controls = w.get('.player__controls').element as HTMLElement;
    expect(getComputedStyle(controls).bottom).toContain('max(0px, 3%)');
    expect(getComputedStyle(controls).left).toContain('max(0px, 3%)');
    const center = w.get('.player__center').element as HTMLElement;
    expect(getComputedStyle(center).paddingTop).toContain('max(0px, 3%)');
    const scrubber = w.get('.scrubber').element as HTMLElement;
    expect(getComputedStyle(scrubber).paddingLeft).toContain('max(0px, 3%)');
  });

  it('overscan mock: the bottom row lands fully inside a 5% crop of a 1280x720 frame', () => {
    document.documentElement.setAttribute('data-tv', 'true');
    const { w } = mountPlayer();
    const controls = w.get('.player__controls').element as HTMLElement;
    // Feed the 5% strip as the token's resolved figure.
    controls.style.setProperty('--tv-safe-area-bottom', `${OVERSCAN_BLOCK}px`);
    controls.style.setProperty('--tv-safe-area-left', `${OVERSCAN_INLINE}px`);
    controls.style.setProperty('--tv-safe-area-right', `${OVERSCAN_INLINE}px`);
    // Block-end clearance = 20px gutter + 36px strip = 56px, which exceeds the
    // 36px crop line by the whole gutter -> the row is inside the overscan edge.
    expect(getComputedStyle(controls).bottom).toBe(`${20 + OVERSCAN_BLOCK}px`);
    expect(20 + OVERSCAN_BLOCK).toBeGreaterThan(OVERSCAN_BLOCK);
    // Inline clearance = 24px gutter + 64px strip = 88px > the 64px crop.
    expect(getComputedStyle(controls).left).toBe(`${24 + OVERSCAN_INLINE}px`);
    expect(getComputedStyle(controls).right).toBe(`${24 + OVERSCAN_INLINE}px`);
    expect(24 + OVERSCAN_INLINE).toBeGreaterThan(OVERSCAN_INLINE);
  });

  it('overscan mock: the center badge box is inset by the full 5% crop on every edge', () => {
    document.documentElement.setAttribute('data-tv', 'true');
    const { w } = mountPlayer();
    const center = w.get('.player__center').element as HTMLElement;
    center.style.setProperty('--tv-safe-area-top', `${OVERSCAN_BLOCK}px`);
    center.style.setProperty('--tv-safe-area-bottom', `${OVERSCAN_BLOCK}px`);
    center.style.setProperty('--tv-safe-area-left', `${OVERSCAN_INLINE}px`);
    center.style.setProperty('--tv-safe-area-right', `${OVERSCAN_INLINE}px`);
    expect(getComputedStyle(center).paddingTop).toBe(`${OVERSCAN_BLOCK}px`);
    expect(getComputedStyle(center).paddingBottom).toBe(`${OVERSCAN_BLOCK}px`);
    expect(getComputedStyle(center).paddingLeft).toBe(`${OVERSCAN_INLINE}px`);
    expect(getComputedStyle(center).paddingRight).toBe(`${OVERSCAN_INLINE}px`);
    // Symmetric per axis, so the centered badges stay on the true frame center
    // while the region they may occupy is crop-safe.
    expect(getComputedStyle(center).paddingTop).toBe(getComputedStyle(center).paddingBottom);
    expect(getComputedStyle(center).paddingLeft).toBe(getComputedStyle(center).paddingRight);
  });

  it('overscan mock: the scrubber ends clear the 5% crop, so the head travel survives it', () => {
    document.documentElement.setAttribute('data-tv', 'true');
    const { w } = mountPlayer();
    const scrubber = w.get('.scrubber').element as HTMLElement;
    scrubber.style.setProperty('--tv-safe-area-left', `${OVERSCAN_INLINE}px`);
    scrubber.style.setProperty('--tv-safe-area-right', `${OVERSCAN_INLINE}px`);
    // The track is padded (not positioned), so the strip is the whole inset.
    expect(getComputedStyle(scrubber).paddingLeft).toBe(`${OVERSCAN_INLINE}px`);
    expect(getComputedStyle(scrubber).paddingRight).toBe(`${OVERSCAN_INLINE}px`);
  });

  it('off the marker the chrome is byte-identical to the 055 rule (zero-leak pin)', () => {
    // No data-tv on <html>: the TV arm never matches, the token resolves to
    // nothing, and the belt falls through to its env() half — the pre-step
    // layout exactly, which is what makes the cure safe to ship globally.
    const { w } = mountPlayer();
    const controls = w.get('.player__controls').element as HTMLElement;
    expect(getComputedStyle(controls).bottom).toBe('20px');
    expect(getComputedStyle(controls).left).toBe('24px');
    const center = w.get('.player__center').element as HTMLElement;
    expect(getComputedStyle(center).paddingTop).toBe('0px');
    expect(getComputedStyle(center).paddingLeft).toBe('0px');
    const scrubber = w.get('.scrubber').element as HTMLElement;
    expect(getComputedStyle(scrubber).paddingLeft).toBe('0px');
    expect(getComputedStyle(scrubber).paddingRight).toBe('0px');
  });
});

describe('Player — master ownership across the dock handoff (phlix-ui__player::S-player-034)', () => {
  // Findings ui-player-067 + ui-player-069. The Player's teardown is the moment
  // the persisted HLS master either SURVIVES (the dock is taking the session) or
  // DIES (no dock waiting, and a dead signed master must not sit on the store);
  // the mount/unmount pair is what the dock gates its own attach on. The
  // transcode composable is mocked file-wide, so the master is placed on the
  // store by hand exactly where the real start() persists it (post-attach).
  it('raises the full-player bit on mount and lowers it on unmount (the dock attach gate)', () => {
    const store = usePlayerStore();
    expect(store.fullPlayerMounted).toBe(false);
    const { w } = mountPlayer();
    expect(store.fullPlayerMounted).toBe(true);
    w.unmount();
    expect(store.fullPlayerMounted).toBe(false);
  });

  it('keeps the persisted master when the dock takes over (miniPlayer true) — ui-player-067 handoff', () => {
    const store = usePlayerStore();
    const { w } = mountPlayer();
    store.hlsMasterUrl = 'http://h:8096/hls/job-1/master.m3u8';
    store.showMiniPlayer();
    w.unmount();
    expect(store.hlsMasterUrl).toBe('http://h:8096/hls/job-1/master.m3u8');
  });

  it('clears the persisted master when no dock takes over (miniPlayer false) — ui-player-067 dead-master survival', () => {
    const store = usePlayerStore();
    const { w } = mountPlayer();
    store.hlsMasterUrl = 'http://h:8096/hls/job-1/master.m3u8';
    // miniPlayer stays false: the flows that destroy the player WITHOUT
    // closePlayer() — a route leave with no live session to dock, the error
    // path, an account switch. Old code left the dead signed master on the
    // store for MiniPlayer's visible predicate / a PlayerPage remount to aim at.
    w.unmount();
    expect(store.hlsMasterUrl).toBe('');
  });
});
