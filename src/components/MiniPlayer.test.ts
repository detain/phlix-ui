/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import { setActivePinia, createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import MiniPlayer from './MiniPlayer.vue';
import { usePlayerStore } from '../stores/usePlayerStore';
import type { AttachHlsOptions } from './player/hls-playback';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { focusableRegistry, setSpatialStampsEnabled } from '../directives/focusable';
import { useSpatialNav } from '../composables/useSpatialNav';
import type { MediaItem } from '../types/media-item';

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune: Part Two',
    type: 'movie',
    poster_url: 'https://img/dune.jpg',
    genres: ['Sci-Fi'],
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

/** jsdom has no <video> playback — stub play/pause + readable/writable props. */
function stubVideo(el: HTMLVideoElement, props: Partial<Record<'currentTime' | 'duration' | 'volume' | 'muted' | 'playbackRate' | 'paused', number | boolean>> = {}) {
  const state = { currentTime: 0, duration: 0, volume: 1, muted: false, playbackRate: 1, paused: true, ...props } as Record<string, number | boolean>;
  stubStates.set(el, state);
  for (const k of Object.keys(state)) {
    Object.defineProperty(el, k, { configurable: true, get: () => state[k], set: (v) => (state[k] = v as number | boolean) });
  }
  el.play = vi.fn(() => {
    state.paused = false;
    return Promise.resolve();
  }) as unknown as HTMLVideoElement['play'];
  el.pause = vi.fn(() => {
    state.paused = true;
  }) as unknown as HTMLVideoElement['pause'];
  return state;
}

const mounted: VueWrapper[] = [];
function mountMini() {
  const w = mount(MiniPlayer, { attachTo: document.body, global: { stubs: { transition: true } } });
  mounted.push(w);
  return w;
}

/** Activate the dock (current + streamUrl + miniPlayer) then mount + stub the video. */
function mountActive(over: Partial<MediaItem> = {}) {
  const store = usePlayerStore();
  store.setCurrent(media(over), { streamUrl: 'http://x/stream' });
  store.showMiniPlayer();
  const w = mountMini();
  const video = w.find('video').element as HTMLVideoElement;
  const state = stubVideo(video);
  return { w, store, video, state };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  while (mounted.length) mounted.pop()?.unmount();
  vi.restoreAllMocks();
});

describe('MiniPlayer — visibility', () => {
  it('renders nothing until activated', () => {
    const w = mountMini();
    expect(w.find('.mini').exists()).toBe(false);
  });

  it('stays hidden when there is a current media but no streamUrl', async () => {
    const store = usePlayerStore();
    store.setCurrent(media()); // no streamUrl
    store.showMiniPlayer();
    const w = mountMini();
    await nextTick();
    expect(w.find('.mini').exists()).toBe(false);
  });

  it('docks with the title + stream/poster when activated', () => {
    const { w } = mountActive();
    expect(w.find('.mini').exists()).toBe(true);
    expect(w.find('.mini__title').text()).toBe('Dune: Part Two');
    const v = w.find('video');
    expect(v.attributes('src')).toBe('http://x/stream');
    expect(v.attributes('poster')).toBe('https://img/dune.jpg');
  });
});

describe('MiniPlayer — continuity (survives navigation)', () => {
  it('resumes the stored position + selections on loadedmetadata', async () => {
    const { store, video, state } = mountActive();
    store.updateProgress(42, 200);
    store.setVolume(0.6);
    store.setRate(1.25);
    await nextTick();
    state.duration = 200;
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(state.currentTime).toBe(42); // continues where the full player left off
    expect(state.volume).toBeCloseTo(0.6);
    expect(state.playbackRate).toBe(1.25);
  });

  it('auto-plays on load when the store is already playing', async () => {
    const { store, video } = mountActive();
    store.play();
    await nextTick();
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(video.play).toHaveBeenCalled();
  });

  it('mirrors a store play/pause (e.g. OS media keys) onto the element', async () => {
    const { store, video } = mountActive();
    store.play();
    await nextTick();
    expect(video.play).toHaveBeenCalled();
    store.pause();
    await nextTick();
    expect(video.pause).toHaveBeenCalled();
  });
});

describe('MiniPlayer — transport + store sync', () => {
  it('toggles playback via the button and reflects element events into the store', async () => {
    const { w, store, video, state } = mountActive();
    state.paused = true;
    await w.find('.mini__btn').trigger('click'); // first btn = play/pause
    expect(video.play).toHaveBeenCalled();
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(store.playing).toBe(true);
    // clicking again while playing pauses the element
    await w.find('.mini__btn').trigger('click');
    expect(video.pause).toHaveBeenCalled();
    video.dispatchEvent(new Event('pause'));
    await nextTick();
    expect(store.playing).toBe(false);
  });

  it('syncs timeupdate into the store progress', async () => {
    const { store, video, state } = mountActive();
    state.currentTime = 30;
    state.duration = 120;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(store.position).toBe(30);
    expect(store.duration).toBe(120);
  });

  it('reflects store progress in the progress fill', async () => {
    const { w, store } = mountActive();
    store.updateProgress(60, 120); // 50%
    await nextTick();
    expect(w.find('.mini__progress-fill').attributes('style')).toContain('scaleX(0.5)');
  });
});

// ── S-player-017: the dock adopts the quantization law (ui-player-025) ────────
//
// The dock is mounted ONCE at the shell, so a raw progress binding re-patches it
// over every route for the life of the session — the cost phlix-ui-player-030
// quantized away in the full player. `player.progress` rides the raw store
// position, which `onTimeUpdate` rewrites on every `timeupdate` (~4 Hz). The
// fill now rides the 2%-step/1-Hz computed, so between display steps the
// computed holds its identity, Vue queues nothing, and no patch reaches the
// element. These specs count what a raw binding cannot fake: the fill's rendered
// style, read after every real tick.
describe('MiniPlayer — quantized progress patch rate (phlix-ui__player::S-player-017)', () => {
  /** Drive a REAL `timeupdate` (the house idiom) at the element's current
   *  position and report the style the fill rendered afterwards. A changed
   *  string is a patch, and a patch means the render effect ran. */
  async function tick(w: VueWrapper, video: HTMLVideoElement): Promise<string> {
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    return w.find('.mini__progress-fill').attributes('style') ?? '';
  }

  it('a 4 Hz tick stream over 2 s patches the fill at most twice a second', async () => {
    // A 4 s clip is the WORST case for a 2%-only step (2% of 4 s is 80 ms), so
    // this is the window where the 1 Hz half of the law is load-bearing: 8 raw
    // ticks must land on at most 4 patches.
    const { w, video, state } = mountActive();
    state.duration = 4;
    state.currentTime = 0;
    await tick(w, video); // settle: the fill renders once at the seed position

    let patches = 0;
    let last = await tick(w, video);
    for (let i = 2; i <= 8; i++) {
      state.currentTime = i * 0.25; // 4 Hz for two seconds
      const style = await tick(w, video);
      if (style !== last) patches++;
      last = style;
    }
    expect(patches).toBeLessThanOrEqual(4); // ≤ 2 progress-driven patches/s
    expect(patches).toBe(2); // …and it is NOT a frozen bar: 1 s and 2 s edges
    w.unmount();
  });

  it('the fill carries the display step, not the raw ratio', async () => {
    // Conviction: the pre-fix binding was `Math.max(0, Math.min(1,
    // player.progress))`, which at 1.75 s of a 4 s clip renders `scaleX(0.4375)`
    // — a number no bar can show, paid for with a patch every tick. The law
    // renders the step it falls on.
    const { w, video, state } = mountActive();
    state.duration = 4;
    state.currentTime = 1.75;
    const style = await tick(w, video);
    expect(style).toContain('scaleX(0.25)');
    expect(style).not.toContain('0.4375');
    w.unmount();
  });

  it('on long media the step is 2% of the track, so a 2 s window need not patch at all', async () => {
    // 200 s → 50 levels → a 4 s step: the 1 Hz floor is inert here and the 2%
    // half alone decides. The raw binding would have patched 7 times.
    const { w, video, state } = mountActive();
    state.duration = 200;
    state.currentTime = 60; // exactly a level (0.3)
    await tick(w, video);

    let patches = 0;
    let last = w.find('.mini__progress-fill').attributes('style') ?? '';
    for (let i = 1; i <= 8; i++) {
      state.currentTime = 60 + i * 0.25;
      const style = await tick(w, video);
      if (style !== last) patches++;
      last = style;
    }
    expect(patches).toBe(0); // nothing crossed 62 s, so nothing repainted
    expect(last).toContain('scaleX(0.3)');
    w.unmount();
  });

  it('template law: the fill binds the quantized computed, never raw store progress', () => {
    const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './MiniPlayer.vue'), 'utf8');
    const template = source.slice(source.indexOf('<template>'));
    expect(template).toContain(':style="{ transform: `scaleX(${progressPct})` }"');
    // The old shape — a raw clamp of `player.progress` — is what re-rendered 4×/s.
    expect(source).not.toContain('Math.max(0, Math.min(1, player.progress))');
    expect(source).toContain('useQuantizedProgress(');
  });
});

describe('MiniPlayer — external command bus (seek seam)', () => {
  it('applies an absolute store.seekTo to its element + syncs the store position', async () => {
    const { store, state } = mountActive();
    state.duration = 200;
    store.seekTo(45);
    await nextTick();
    expect(state.currentTime).toBe(45);
    expect(store.position).toBe(45);
  });

  it('applies store.seekBy relative to the current store position', async () => {
    const { store, video, state } = mountActive();
    state.currentTime = 30;
    state.duration = 200;
    video.dispatchEvent(new Event('timeupdate')); // store.position → 30
    await nextTick();
    store.seekBy(10);
    await nextTick();
    expect(state.currentTime).toBe(40);
    expect(store.position).toBe(40);
  });

  it('clamps an over-long seek to the element duration', async () => {
    const { store, state } = mountActive();
    state.duration = 100;
    store.seekTo(999);
    await nextTick();
    expect(state.currentTime).toBe(100);
  });

  it('falls back to the store duration when the element duration is unknown', async () => {
    const { store, state } = mountActive();
    state.duration = 0;
    store.updateProgress(0, 120); // store knows the length
    store.seekTo(150);
    await nextTick();
    expect(state.currentTime).toBe(120); // clamped to store duration
  });
});

describe('MiniPlayer — expand + close', () => {
  it('emits expand with the media id from the video and the expand button', async () => {
    const { w } = mountActive();
    await w.find('video').trigger('click');
    await w.find('[aria-label="Expand to full player"]').trigger('click');
    expect(w.emitted('expand')).toEqual([['m1'], ['m1']]);
  });

  it('closes via the store (clears current + hides the dock)', async () => {
    const { w, store } = mountActive();
    await w.find('[aria-label="Close player"]').trigger('click');
    expect(store.current).toBeNull();
    expect(store.miniPlayer).toBe(false);
    await nextTick();
    expect(w.find('.mini').exists()).toBe(false);
  });

  it('has no emoji glyphs (anti-slop)', () => {
    const { w } = mountActive();
    expect(/[🎬▶❚🔊🔇⤢⤓←↑↓]/u.test(w.html())).toBe(false);
  });
});

describe('MiniPlayer — favorite toggle (Feature 16.2)', () => {
  const FAV = '[aria-label="Add to my list"], [aria-label="Remove from my list"]';

  /** Activate the dock and provide a phlixConfig apiBase via global.provide. */
  function mountActiveWithConfig(apiBase = '/api-host', over: Partial<MediaItem> = {}) {
    const store = usePlayerStore();
    store.setCurrent(media(over), { streamUrl: 'http://x/stream' });
    store.showMiniPlayer();
    const w = mount(MiniPlayer, {
      attachTo: document.body,
      global: { stubs: { transition: true }, provide: { phlixConfig: { apiBase }, apiBase } },
    });
    mounted.push(w);
    stubVideo(w.find('video').element as HTMLVideoElement);
    return { w, store };
  }

  it('renders the favorite button only when there is a current item', async () => {
    // No current item → the whole dock (and the favorite button) is absent.
    const idle = mountMini();
    await nextTick();
    expect(idle.find(FAV).exists()).toBe(false);

    // With a current item docked → the favorite button renders.
    const { w } = mountActiveWithConfig();
    expect(w.find(FAV).exists()).toBe(true);
  });

  it('reflects store.isFavorite via aria-pressed + icon, reactively', async () => {
    const userData = useUserItemDataStore();
    const { w } = mountActiveWithConfig();
    const btn = w.find(FAV);
    // not favorited initially
    expect(btn.attributes('aria-pressed')).toBe('false');
    expect(btn.attributes('aria-label')).toBe('Add to my list');

    // seed the store as favorited → the button reflects it after a tick
    userData.hydrate({ ...media(), user_data: { favorite: true, rating: null } } as MediaItem);
    await nextTick();
    const onBtn = w.find(FAV);
    expect(onBtn.attributes('aria-pressed')).toBe('true');
    expect(onBtn.attributes('aria-label')).toBe('Remove from my list');
  });

  it('calls toggleFavorite(id, apiBase) exactly once on click', async () => {
    const userData = useUserItemDataStore();
    const spy = vi.spyOn(userData, 'toggleFavorite').mockResolvedValue();
    const { w } = mountActiveWithConfig('/api-host');
    await w.find(FAV).trigger('click');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('m1', '/api-host');
  });

  it('threads an empty apiBase when no phlixConfig is provided', async () => {
    const { store } = mountActive(); // mountActive provides no phlixConfig
    const userData = useUserItemDataStore();
    const spy = vi.spyOn(userData, 'toggleFavorite').mockResolvedValue();
    // re-find the dock from the last mounted wrapper
    const w = mounted[mounted.length - 1];
    await w.find(FAV).trigger('click');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('m1', '');
    expect(store.current?.id).toBe('m1');
  });
});

describe('MiniPlayer — HLS support (UI-1.8)', () => {
  /** Build a mock HlsHandle for attachHls to return. */
  function mockHlsHandle(destroy = vi.fn()) {
    return {
      destroy,
      levels: [],
      getCurrentLevel: () => -1,
      setCurrentLevel: vi.fn(),
      setNextLevel: vi.fn(),
      autoLevelEnabled: true,
      bandwidthEstimate: 0,
      onLevelSwitched: () => vi.fn(),
      audioTracks: [],
      getCurrentAudioTrack: () => -1,
      // phlix-ui-player-035: the handle's write-side members answer boolean.
      setAudioTrack: () => true,
      onAudioTrackSwitched: () => () => {},
      onLevelLoaded: () => () => {},
      hasAudio: () => false,
      loadSource: () => true,
    };
  }

  /**
   * Activate the dock the way PRODUCTION does for a transcoded session
   * (phlix-ui-player-002 rewrite of a hand-fabricated fixture).
   *
   * Production truth: PlayerPage.setCurrent ALWAYS carries a direct streamUrl
   * (its streamUrlFor yields one for every playable item), and
   * useHlsTranscode.start PERSISTS the master URL over the store afterwards
   * (useHlsTranscode.ts:451 `playerStore.hlsMasterUrl = masterUrl.value!;`)
   * WITHOUT touching streamUrl — so a live HLS dock has BOTH set. The old
   * fixture fabricated `store.setCurrent(media(), { streamUrl: '' })` next to a
   * master: a state no production path can reach. That fiction is exactly what
   * let the broken `hlsMasterUrl && !streamUrl` attach-gate pass every test —
   * in production the gate could never fire and the `:src` ternary blanked the
   * element to a black frame for every HLS session. The fixture now mirrors the
   * real pair (direct URL + persisted master); every law in this block stays.
   * attachHls is spied so tests can assert it was called with the right URL.
   */
  function mountTranscoded(attachHlsSpy: ReturnType<typeof vi.spyOn>, masterUrl = 'http://h:8096/hls/job-1/master.m3u8') {
    const store = usePlayerStore();
    store.setCurrent(media(), { streamUrl: 'http://x/stream' });
    store.hlsMasterUrl = masterUrl;
    store.showMiniPlayer();
    const w = mount(MiniPlayer, {
      attachTo: document.body,
      global: { stubs: { transition: true } },
    });
    mounted.push(w);
    return { w, store, attachHlsSpy };
  }

  /**
   * Activate the dock with a direct-play streamUrl and no hlsMasterUrl.
   * attachHls should NOT be called.
   */
  function mountDirectPlay() {
    const store = usePlayerStore();
    store.setCurrent(media(), { streamUrl: 'http://x/stream' });
    store.hlsMasterUrl = '';
    store.showMiniPlayer();
    const w = mount(MiniPlayer, {
      attachTo: document.body,
      global: { stubs: { transition: true } },
    });
    mounted.push(w);
    return { w, store };
  }

  it('visible shows the dock for the production transcoded state (master persisted over a direct URL)', async () => {
    // Title re-honesty (002): the old name recited the fabricated state
    // ('even if streamUrl is empty'); the production shape this fixture now
    // mounts carries BOTH — `visible`'s master alternative stays a live law.
    const attachHls = vi.fn(async () => mockHlsHandle());
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { w } = mountTranscoded(attachHls);
    await nextTick();
    expect(w.find('.mini').exists()).toBe(true);
    expect(w.find('.mini__title').text()).toBe('Dune: Part Two');
  });

  it('attachHls is called with the correct URL when the dock becomes visible with hlsMasterUrl', async () => {
    const attachHls = vi.fn(async (_video: HTMLVideoElement, _url: string) => mockHlsHandle());
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    mountTranscoded(attachHls);
    await nextTick();
    // attachHls should have been called on mount (onMounted hook in MiniPlayer.vue).
    expect(attachHls).toHaveBeenCalledTimes(1);
    expect(attachHls.mock.calls[0][1]).toBe('http://h:8096/hls/job-1/master.m3u8');
  });

  it('attachHls is NOT called when hlsMasterUrl is empty (direct play) and raw video src is used', async () => {
    const attachHls = vi.fn(async () => mockHlsHandle());
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { w } = mountDirectPlay();
    await nextTick();
    expect(attachHls).not.toHaveBeenCalled();
    // Raw video src should be set.
    const v = w.find('video');
    expect(v.attributes('src')).toBe('http://x/stream');
  });

  it('HLS handle is destroyed when the dock is hidden', async () => {
    const destroy = vi.fn();
    const attachHls = vi.fn(async () => mockHlsHandle(destroy));
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { store } = mountTranscoded(attachHls);
    await nextTick();
    expect(destroy).not.toHaveBeenCalled();
    // Hide the dock.
    store.hideMiniPlayer();
    await nextTick();
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it('HLS handle is destroyed on unmount', async () => {
    const destroy = vi.fn();
    const attachHls = vi.fn(async () => mockHlsHandle(destroy));
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { w } = mountTranscoded(attachHls);
    await nextTick();
    expect(destroy).not.toHaveBeenCalled();
    // Unmount the component.
    w.unmount();
    await nextTick();
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it('hide→show with two attaches in flight leaves exactly one live handle (setup generation guard)', async () => {
    // Held-promise attachHls: every call parks its resolver so the test controls
    // the settle ORDER of the overlapping runs (the concurrent window R-2 flags).
    type Handle = ReturnType<typeof mockHlsHandle>;
    const handles: Handle[] = [];
    const resolvers: Array<(h: Handle) => void> = [];
    const attachHls = vi.fn(
      () =>
        new Promise<Handle>((resolve) => {
          const h = mockHlsHandle(vi.fn());
          handles.push(h);
          resolvers.push(resolve);
        }),
    );
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { w, store } = mountTranscoded(attachHls);
    await nextTick();
    expect(attachHls).toHaveBeenCalledTimes(1); // mount-time setup #1 is in flight

    // Hide (destroys nothing — #1 has not installed yet) then re-show: setup #2
    // spawns and overtakes #1 in the generation counter.
    store.hideMiniPlayer();
    await nextTick();
    store.showMiniPlayer();
    await nextTick();
    expect(attachHls).toHaveBeenCalledTimes(2);

    // Both manifests resolve. Pre-fix, #1 passed the (visible, same-URL) re-check
    // and installed, then #2 overwrote `hlsHandle` — orphaning #1 alive forever.
    resolvers.forEach((resolve, i) => resolve(handles[i]));
    await flushPromises();

    expect(handles[0].destroy).toHaveBeenCalledTimes(1); // superseded run self-destroyed
    expect(handles[1].destroy).not.toHaveBeenCalled(); // newest run owns the live handle

    // …and #2 is genuinely the handle the dock holds: hiding now tears IT down.
    store.hideMiniPlayer();
    await nextTick();
    expect(handles[1].destroy).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('an attach still in flight at unmount destroys its own handle instead of installing', async () => {
    type Handle = ReturnType<typeof mockHlsHandle>;
    let resolveAttach!: (h: Handle) => void;
    const handle = mockHlsHandle(vi.fn());
    const attachHls = vi.fn(
      () =>
        new Promise<Handle>((resolve) => {
          resolveAttach = resolve;
        }),
    );
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { w } = mountTranscoded(attachHls);
    await nextTick();
    expect(attachHls).toHaveBeenCalledTimes(1);

    // Teardown fires while the manifest load is pending; the store keeps `visible`
    // true, so the old re-check would happily install onto the dead dock.
    w.unmount();
    resolveAttach(handle);
    await flushPromises();

    expect(handle.destroy).toHaveBeenCalledTimes(1); // stale run discarded its own handle
  });

  it('catches a rejected attach instead of leaking an unhandled rejection (phlix-ui-player-051)', async () => {
    // Red-first pin: setupHls() awaited attachHls WITHOUT a catch, so a rejection
    // (hls-playback.ts:269 rejects when the browser has neither MSE nor native
    // HLS) escaped the async watch/onMounted callbacks as an UNHANDLED promise
    // rejection. The caught path must settle silently: the attach is attempted
    // exactly once, zero unhandled rejections surface, and the dock stays mounted.
    const unhandled: unknown[] = [];
    const onWindowRejection = (event: PromiseRejectionEvent) => unhandled.push(event.reason);
    const onNodeRejection = (reason: unknown) => unhandled.push(reason);
    window.addEventListener('unhandledrejection', onWindowRejection);
    process.on('unhandledRejection', onNodeRejection);
    try {
      const attachHls = vi.fn(async (): Promise<never> => {
        throw new Error('HLS is not supported on this browser');
      });
      vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
      const { w } = mountTranscoded(attachHls);
      await nextTick();
      await flushPromises();
      await new Promise<void>((resolve) => setTimeout(resolve, 0)); // let the host-check for unhandled rejections fire

      expect(attachHls).toHaveBeenCalledTimes(1);
      expect(unhandled).toEqual([]);
      expect(w.find('.mini').exists()).toBe(true);
    } finally {
      window.removeEventListener('unhandledrejection', onWindowRejection);
      process.off('unhandledRejection', onNodeRejection);
    }
  });

  it('the raw video binding KEEPS the direct URL while HLS attaches — never forced to src="" (phlix-ui-player-002)', async () => {
    // Red-first (002): the old ternary `:src="player.hlsMasterUrl ? '' :
    // player.streamUrl"` blanked the element the instant a master existed — a
    // dead black dock even had the gate ever fired, and no fallback when the
    // attach is rejected or degraded. Single-src-owner law: the raw binding
    // stays the honest direct URL; hls.js takes over the element itself.
    const attachHls = vi.fn(async () => mockHlsHandle());
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { w } = mountTranscoded(attachHls);
    await nextTick();
    expect(attachHls).toHaveBeenCalledTimes(1); // attach really happened (002 gate)
    expect(w.find('video').attributes('src')).toBe('http://x/stream'); // src never blanked
  });

  it('queue advance tears the live handle down and does NOT re-attach the previous item master (phlix-ui-player-003)', async () => {
    // Red-first compound (003 only became observable once 002 makes the dock
    // genuinely attach on the production pair): next() with a failed/absent
    // resolver changes the media id with no fresh URL. The store now clears the
    // stale master (setCurrent id-change law), and the dock watcher — keyed on
    // the master ITSELF, not just `visible` — must destroy the live handle and
    // spawn no new attach. Old code: watcher never re-fired (visible unchanged),
    // so a stale segment-fetcher bled across the queue advance.
    const destroy = vi.fn();
    const attachHls = vi.fn(async () => mockHlsHandle(destroy));
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { store } = mountTranscoded(attachHls);
    await nextTick();
    expect(attachHls).toHaveBeenCalledTimes(1);
    expect(destroy).not.toHaveBeenCalled();

    store.setQueue([media({ id: 'm2', name: 'Interstellar' })]);
    store.next(); // no resolver — the 003 stale-master bleed path
    await nextTick();

    expect(store.hlsMasterUrl).toBe(''); // store leg: the id change cleared the bleed
    expect(store.streamUrl).toBe(''); //  no fresh URL resolved for m2
    expect(destroy).toHaveBeenCalledTimes(1); // dock leg: the live handle is gone
    expect(attachHls).toHaveBeenCalledTimes(1); // and nothing re-attached the old master
  });

  /**
   * phlix-ui__player::S-player-034 (finding ui-player-069) — at most ONE
   * attacher per master.
   *
   * The hazard is the dock↔full handoff: on expand BOTH elements exist for a
   * tick, because Player's own onMounted runs BEFORE PlayerPage.load() calls
   * `hideMiniPlayer()` (a child mounts before its parent's route hook), so
   * `miniPlayer` is still true when the Player takes the stream. Two hls.js
   * instances pointed at one master is a transient double fetch/decode — audio
   * doubling on some engines until the dock's element goes away.
   *
   * The cure is the store's `fullPlayerMounted` bit, which the dock gates its
   * attach on. `Player.test.ts` pins that bit to the Player's real mount
   * lifecycle; these pins hold the dock's half of the law, and the attach-count
   * spy is the proof: while the bit is up the dock issues ZERO attaches, and a
   * flip mid-session tears the handle it already owns.
   */
  it('issues no attach while the full Player owns the master, even with the dock visible (ui-player-069)', async () => {
    const attachHls = vi.fn(async () => mockHlsHandle());
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const store = usePlayerStore();
    // The bit is raised BEFORE the dock mounts — the Player is already up.
    store.fullPlayerMounted = true;
    const { w } = mountTranscoded(attachHls);
    await nextTick();
    await flushPromises();

    expect(w.find('.mini').exists()).toBe(true); // the dock still renders (it shows, it just does not take the stream)
    expect(attachHls).not.toHaveBeenCalled(); // and it attached nothing
    w.unmount();
  });

  it('tears the live handle down the moment the full Player mounts — the handoff never leaves two attachers (ui-player-069)', async () => {
    const destroy = vi.fn();
    const attachHls = vi.fn(async () => mockHlsHandle(destroy));
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { store } = mountTranscoded(attachHls);
    await nextTick();
    await flushPromises();

    // Dock owns it: exactly one attach, nothing destroyed.
    expect(attachHls).toHaveBeenCalledTimes(1);
    expect(destroy).not.toHaveBeenCalled();

    // Expand: the Player mounts (its onMounted raises the bit) while `miniPlayer`
    // is STILL true — the exact overlap window the finding describes.
    store.fullPlayerMounted = true;
    await nextTick();
    await flushPromises();

    expect(destroy).toHaveBeenCalledTimes(1); // the dock released the master
    expect(attachHls).toHaveBeenCalledTimes(1); // and no second attach ever ran: at most one attacher
  });

  it('an attach in flight when the Player mounts discards its own handle instead of installing (ui-player-069)', async () => {
    type Handle = ReturnType<typeof mockHlsHandle>;
    let resolveAttach!: (h: Handle) => void;
    const handle = mockHlsHandle(vi.fn());
    const attachHls = vi.fn(
      () =>
        new Promise<Handle>((resolve) => {
          resolveAttach = resolve;
        }),
    );
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const { store } = mountTranscoded(attachHls);
    await nextTick();
    expect(attachHls).toHaveBeenCalledTimes(1); // manifest load parked

    // The Player takes ownership mid-flight, then the dock's run resolves.
    store.fullPlayerMounted = true;
    await nextTick();
    resolveAttach(handle);
    await flushPromises();

    expect(handle.destroy).toHaveBeenCalledTimes(1); // stale run self-destroyed, never installed
  });

  it('the dock takes the master back when the Player unmounts into the dock (route-leave handoff)', async () => {
    const destroy = vi.fn();
    // The two params are load-bearing for the typecheck: a zero-arg spy types
    // `mock.calls[0]` as the empty tuple, so asserting the URL below would not
    // compile. Same shape as the sibling pin above.
    const attachHls = vi.fn(async (_video: HTMLVideoElement, _url: string) => mockHlsHandle(destroy));
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    // The Player owns the master BEFORE the dock mounts: the dock renders and waits.
    usePlayerStore().fullPlayerMounted = true;
    const { w, store } = mountTranscoded(attachHls);
    await nextTick();
    await flushPromises();
    expect(attachHls).not.toHaveBeenCalled();

    // Player leaves the route WITHOUT closePlayer (the ui-player-067 handoff):
    // its onBeforeUnmount lowers the bit, and `miniPlayer` is already true.
    store.fullPlayerMounted = false;
    await nextTick();
    await flushPromises();

    expect(attachHls).toHaveBeenCalledTimes(1); // the dock picks the session up
    expect(attachHls.mock.calls[0][1]).toBe('http://h:8096/hls/job-1/master.m3u8');
    w.unmount();
  });
});

describe('MiniPlayer — finish signal (S30)', () => {
  /**
   * Activate the dock and provide the shared resume reporter via global.provide.
   * `reportFinal` snapshots `store.current` at the INSTANT it is invoked (into
   * `flushSawLive`) so a test can pin the ORDER of the dock's close: the flush must
   * read a still-live item (before `closePlayer()` nulls it), not a cleared store.
   */
  function mountActiveWithReporter(
    finish = vi.fn().mockResolvedValue(undefined),
    over: Partial<MediaItem> = {},
  ) {
    const store = usePlayerStore();
    store.setCurrent(media(over), { streamUrl: 'http://x/stream' });
    store.showMiniPlayer();
    // Order-sensitive capture: push the live `current` at call time. The reporter's own
    // retained fallback would post a valid payload whether or not the store is already
    // cleared, so call-count / final-state asserts cannot detect a flush-vs-close swap —
    // only what the store held at the exact moment `reportFinal` ran can.
    const flushSawLive: Array<MediaItem | null> = [];
    const reportFinal = vi.fn(async () => {
      flushSawLive.push(store.current);
    });
    const w = mount(MiniPlayer, {
      attachTo: document.body,
      global: { stubs: { transition: true }, provide: { resumeReporter: { report: vi.fn(), finish, reportFinal } } },
    });
    mounted.push(w);
    const video = w.find('video').element as HTMLVideoElement;
    stubVideo(video);
    return { w, store, video, finish, reportFinal, flushSawLive };
  }

  it('calls the resume reporter finish() once when the dock video ends', async () => {
    const { video, finish } = mountActiveWithReporter();
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(finish).toHaveBeenCalledTimes(1);
    // A re-dispatched `ended` on the same item must NOT double-finish.
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(finish).toHaveBeenCalledTimes(1);
  });

  it('re-arms the finish latch when the docked item changes', async () => {
    const { store, video, finish } = mountActiveWithReporter();
    video.dispatchEvent(new Event('ended'));
    await nextTick();
    expect(finish).toHaveBeenCalledTimes(1);
    // Swap the docked item (replay / another title) → latch re-arms so the new item finishes.
    store.setCurrent(media({ id: 'm2', name: 'Arrival' }), { streamUrl: 'http://x/stream2' });
    await nextTick();
    video.dispatchEvent(new Event('ended')); // <video> is reused (no :key) — same element
    await nextTick();
    expect(finish).toHaveBeenCalledTimes(2);
  });

  it('does not crash on end when no resume reporter is provided', async () => {
    const { video } = mountActive(); // mountActive provides no resumeReporter
    expect(() => video.dispatchEvent(new Event('ended'))).not.toThrow();
  });

  // ---- reportFinal() flush on quit / teardown (W109 S506) ---------------------
  it('flushes on close reading a LIVE store — order-sensitive pin (S506)', async () => {
    const { w, store, reportFinal, flushSawLive } = mountActiveWithReporter();
    await w.find('.mini__btn--close').trigger('click'); // the quit affordance
    await nextTick();
    // ORDER TRIPWIRE: MiniPlayer.close() calls reportFinal() THEN closePlayer(). At the
    // instant the flush fired the store was still populated. If close() were reordered
    // (closePlayer() first, then flush) `flushSawLive[0]` would be null and this reddens —
    // the previous final-state-only assertions could not see the swap because the reporter
    // falls back to a retained checkpoint when the store is already nulled.
    expect(reportFinal).toHaveBeenCalledTimes(1);
    expect(flushSawLive).toHaveLength(1);
    expect(flushSawLive[0]).not.toBeNull();
    expect(flushSawLive[0]?.id).toBe('m1');
    // ...and the close still completes its original contract afterwards.
    expect(store.current).toBeNull();
  });

  it('flushes the final position when the dock component unmounts (app teardown)', async () => {
    const { w, reportFinal } = mountActiveWithReporter();
    w.unmount();
    expect(reportFinal).toHaveBeenCalledTimes(1);
  });

  it('does not crash on close/unmount when no resume reporter is provided', async () => {
    const { w } = mountActive(); // no provider → resumeReporter is null
    expect(() => w.find('.mini__btn--close').trigger('click')).not.toThrow();
    expect(() => w.unmount()).not.toThrow();
  });
});

// ── S-ui-player-05 — the dock is a live SyncPlay surface (phlix-ui-player-007) ──
// When Player unmounts behind the dock, room membership and the 5s report timer
// stay alive — but nothing fed the dock's <video> position into the store and
// nothing applied inbound commands, so the group saw a frozen anchor and remote
// play/pause/seek never reached the visible element. The dock must FEED and APPLY.

const stubStates = new WeakMap<HTMLVideoElement, Record<string, number | boolean>>();
function state_of(el: HTMLVideoElement): Record<string, number | boolean> {
  const s = stubStates.get(el);
  if (!s) throw new Error('video element was never stubbed by stubVideo()');
  return s;
}

describe('MiniPlayer — SyncPlay dock liveness (S-ui-player-05)', () => {
  /** Mirror of Player.test's U-I1 session shape (jsdom can't join a real room). */
  function syncSession(over: Partial<{ state: 'playing' | 'paused' | 'waiting'; playbackPosition: number; playbackRate: number }> = {}) {
    return {
      id: 'sess-1',
      roomId: 'room-1',
      createdBy: 'user-1',
      createdAt: '2026-07-12T00:00:00Z',
      state: over.state ?? 'playing',
      currentMediaId: null,
      playbackPosition: over.playbackPosition ?? 500,
      playbackRate: over.playbackRate ?? 1,
      serverTime: 0,
      lastSync: '2026-07-12T00:00:00Z',
      activeUsers: [],
      roles: {},
    } as unknown as import('../types/syncplay').SyncPlaySession;
  }

  it('feeds the SyncPlay store its local position on timeupdate — while in a room', async () => {
    const { video, store } = mountActive();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = syncSession({ state: 'playing', playbackPosition: 30 });
    expect(syncPlay.isInRoom).toBe(true);
    void store;

    state_of(video).currentTime = 30;
    state_of(video).duration = 1000;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();

    // Before the cure the dock fed ONLY usePlayerStore — the report timer then
    // broadcast a frozen anchor for the rest of the session (finding 007).
    expect(syncPlay.localPlaybackPosition).toBe(30);

    // And it must KEEP following: the watcher's one-shot apply could mask a
    // dead feed for the first tick, but the finding is about the timer running
    // for minutes against a frozen anchor.
    state_of(video).currentTime = 45;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();
    expect(syncPlay.localPlaybackPosition, 'the feed is continuous, not one-shot').toBe(45);
  });

  it('CONTROL — does NOT feed the SyncPlay store while not in a room', async () => {
    const { video } = mountActive();
    const syncPlay = useSyncPlayStore();
    expect(syncPlay.isInRoom).toBe(false);

    state_of(video).currentTime = 30;
    state_of(video).duration = 1000;
    video.dispatchEvent(new Event('timeupdate'));
    await nextTick();

    expect(syncPlay.localPlaybackPosition).toBe(0);
    expect(usePlayerStore().position).toBe(30); // the ordinary feed still happens
  });

  it('applies an inbound PLAY command to the dock element (drift-corrected seek included)', async () => {
    const { state, store } = mountActive();
    const syncPlay = useSyncPlayStore();

    // Group is playing far ahead of the parked dock element.
    syncPlay.currentSession = syncSession({ state: 'playing', playbackPosition: 500 });
    state.currentTime = 120;
    state.duration = 1000;
    await nextTick(); // session watcher run: dock must seek + play

    expect(state.currentTime, 'drift beyond threshold corrects onto the group anchor').toBe(500);
    expect(state.paused, 'playing group plays the dock element').toBe(false);
    expect(store.playing).toBe(true); // mirrored into the shared player store
  });

  it('applies an inbound PAUSE command to the dock element', async () => {
    const { state } = mountActive();
    const syncPlay = useSyncPlayStore();
    state.paused = false;

    syncPlay.currentSession = syncSession({ state: 'paused', playbackPosition: 500 });
    await nextTick();

    expect(state.paused, 'paused group pauses the dock element').toBe(true);
  });

  it('a dock-local user pause while in a room attempts a group broadcast (delivery attempt is observable)', async () => {
    const { video, state } = mountActive();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = syncSession({ state: 'playing', playbackPosition: 100 });
    state.paused = false;
    await nextTick();

    // No realtime connection exists in jsdom: sendSyncPlayCommand returns false,
    // so a BROADCAST ATTEMPT surfaces exactly one observable — the delivery error
    // the store records (never thrown at the transport handler). Silence here
    // means the dock is deaf to the room (the finding); the attempt means live.
    video.dispatchEvent(new Event('pause'));
    await nextTick();

    expect(syncPlay.error).toBe('Couldn’t deliver the SyncPlay command to the group.');
  });

  it('CONTROL — a dock pause outside any room records no syncplay error', async () => {
    const { video, state } = mountActive();
    const syncPlay = useSyncPlayStore();
    state.paused = false;

    video.dispatchEvent(new Event('pause'));
    await nextTick();

    expect(syncPlay.isInRoom).toBe(false);
    expect(syncPlay.error).toBeNull();
  });

  it('a command-bus seek while in a room notifies the room exactly once (S-player-006 store-spy)', async () => {
    const { store } = mountActive();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = syncSession({ state: 'playing', playbackPosition: 30 });
    const spy = vi.spyOn(syncPlay, 'notifyTransportCommand');

    store.seekTo(45);
    await nextTick();

    // ui-player-015: before the cure the dock applied the bus seek locally and
    // the room never heard it — the 5 s re-pull then drift-corrected the user's
    // seek back toward the stale anchor. The store-spy pins the broadcast arm.
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('', 'seek', { position: 45 });
  });

  it('echo-suppressed pair — a bus seek onto the committed anchor stays silent, a genuine move attempts delivery', async () => {
    const { store } = mountActive();
    const syncPlay = useSyncPlayStore();
    syncPlay.currentSession = syncSession({ state: 'playing', playbackPosition: 30 });

    store.seekTo(30); // lands ON the group anchor — the echo guard must swallow it
    await nextTick();
    expect(syncPlay.error, 'a seek onto the committed anchor must not hit the wire').toBeNull();

    store.seekTo(45); // a real move — broadcast attempted (no socket → the delivery error is the observable)
    await nextTick();
    expect(syncPlay.error).toBe('Couldn’t deliver the SyncPlay command to the group.');
  });
});

/**
 * phlix-ui-player-035 — static glass, no live blur.
 *
 * Same measured rule as the `UpNext.test.ts` / `ResumePrompt.test.ts` blocks:
 * the dock is mounted while its own <video> AND the page behind it can be
 * animating, and a `backdrop-filter` there is a compositor readback re-blurred
 * every frame — the cost this repo refuses (`Player.vue` hidden-chrome frost
 * drop, `ambient.ts` GLOW_BOX static proxy). jsdom has no compositor, so the
 * guards pin the source decisions the way `MediaBackdropRow.test.ts` pins its
 * scrims: no backdrop readback, static gradient scrim on the chip, theme glass
 * token kept as the base layer.
 */
const GLASS_SOURCE = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), './MiniPlayer.vue'),
  'utf8',
);

/** The scoped stylesheet with comments stripped (rules quote the values they retire). */
const GLASS_STYLE_BLOCK = (/<style[^>]*>([\s\S]*?)<\/style>/.exec(GLASS_SOURCE)?.[1] ?? '').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** The declaration block of the `.mini {` chip rule in that stylesheet. */
function miniChipRule(): string {
  const at = GLASS_STYLE_BLOCK.indexOf('.mini {');
  expect(at, 'expected a `.mini` rule in MiniPlayer.vue').toBeGreaterThan(-1);
  return GLASS_STYLE_BLOCK.slice(at, GLASS_STYLE_BLOCK.indexOf('}', at));
}

describe('MiniPlayer — static glass (phlix-ui-player-035)', () => {
  it('never asks the compositor for a backdrop readback (no backdrop-filter)', () => {
    expect(
      GLASS_STYLE_BLOCK,
      'a `backdrop-filter` here re-samples and re-blurs the region behind the dock on ' +
        'every repaint for the whole session — the rule this family no longer breaks',
    ).not.toContain('backdrop-filter');
  });

  it('carries the separation on a static gradient scrim over the theme glass token', () => {
    const rule = miniChipRule();
    expect(rule).toContain('linear-gradient('); // the static proxy does the frost's job
    expect(rule).toContain('var(--surface-glass-strong'); // theme overrides still honored
  });
});

// ── S-player-004 (finding ui-player-012) — the dock is a D-pad surface on EVERY
// route. The dock is shell-mounted (PhlixApp.vue, sibling of <RouterView>) while
// the Player's own shortcut map mounts on exactly one route, so on Browse the
// corner video responded to no key at all: its four controls were @click-only and
// never entered `focusableRegistry`, which is what `useSpatialNav.liveCandidates()`
// draws from — the engine was not rejecting the dock, it could not SEE it. The cure
// is registration (`v-focusable`), not a key handler: a focused <button> activates
// natively on Enter/Space. These pins are the seat's acceptance — registry
// membership + the `data-focus-order` stamps, and a real engine walk that lands on
// each of the four.

/** Stub `getBoundingClientRect` (jsdom answers zero-size, which the engine skips). */
function stubDockRect(el: HTMLElement, x: number, y: number, w = 34, h = 34): void {
  el.getBoundingClientRect = () =>
    ({ left: x, top: y, right: x + w, bottom: y + h, width: w, height: h, x, y, toJSON() {} }) as DOMRect;
}

/**
 * Mount the dock under a host that runs the real `useSpatialNav` engine with the
 * gate ON (what `createPhlixApp` wires from the host's `spatialNav` config / the
 * live `prefs.tv`), plus one plain "page" control standing in for a Browse rail —
 * the origin the viewer is actually focused on when they press toward the dock.
 */
function mountDockOnSpatialHost() {
  setSpatialStampsEnabled(true);
  focusableRegistry.clear();
  const store = usePlayerStore();
  store.setCurrent(media(), { streamUrl: 'http://x/stream' });
  store.showMiniPlayer();

  const page = document.createElement('button');
  page.type = 'button';
  page.textContent = 'Continue Watching rail';
  document.body.appendChild(page);

  let nav!: ReturnType<typeof useSpatialNav>;
  const Host = defineComponent({
    setup() {
      nav = useSpatialNav({ enabled: true });
      return () => h(MiniPlayer);
    },
  });
  const w = mount(Host, { attachTo: document.body, global: { stubs: { transition: true } } });
  mounted.push(w);
  stubVideo(w.find('video').element as HTMLVideoElement);

  // The page control is a registry member the dock must be reachable FROM; the
  // manual add mirrors the engine tests (useSpatialNav.test.ts:57).
  focusableRegistry.add(page);
  stubDockRect(page, 0, 0, 200, 60);
  // The dock's real geometry: a fixed chip at the bottom-right, its four buttons
  // in one row (the CSS lays them out left-to-right at 34px each).
  const [play, favorite, expand, close] = (w.findAll('.mini__btn') as unknown as VueWrapper[]).map(
    (b) => b.element as HTMLElement,
  );
  stubDockRect(play, 600, 500);
  stubDockRect(favorite, 638, 500);
  stubDockRect(expand, 676, 500);
  stubDockRect(close, 714, 500);
  return { w, nav, store, page, buttons: { play, favorite, expand, close } };
}

/** A bubbling keydown FROM the focused element — the path a real remote produces. */
function press(key: string, el: HTMLElement): KeyboardEvent {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  el.dispatchEvent(e);
  return e;
}

describe('MiniPlayer — D-pad reachability on a browse route (S-player-004 / ui-player-012)', () => {
  let page: HTMLElement | null = null;
  afterEach(() => {
    page?.remove();
    page = null;
    setSpatialStampsEnabled(false);
    focusableRegistry.clear();
  });

  it('the four dock buttons enter the registry with group + order stamps when the host is on', async () => {
    const h = mountDockOnSpatialHost();
    page = h.page;
    const { play, favorite, expand, close } = h.buttons;

    for (const [el, order] of [
      [play, '90'],
      [favorite, '91'],
      [expand, '92'],
      [close, '93'],
    ] as Array<[HTMLElement, string]>) {
      expect(el.getAttribute('data-focusable')).toBe('');
      expect(el.getAttribute('data-focus-group')).toBe('miniplayer');
      expect(el.getAttribute('data-focus-order')).toBe(order);
      expect(el.getAttribute('tabindex'), 'stamped 0, never the old -1 tab-orphan').toBe('0');
      expect(focusableRegistry.has(el)).toBe(true);
    }

    // Unmount drains (the directive's `unmounted` law) — no leak from a dock that
    // hides when the user logs out.
    h.w.unmount();
    expect(focusableRegistry.has(expand)).toBe(false);
    expect(focusableRegistry.has(close)).toBe(false);
  });

  it('the band sits above the page bands so focusFirst() still lands the viewer in the PAGE', async () => {
    const h = mountDockOnSpatialHost();
    page = h.page;
    // BrowsePage's highest shipped rail band is `20 + i` (BrowsePage.vue) and its
    // Continue-Watching rail is 0; a dock that out-numbered them would steal the
    // route's landing spot, so the dock registers LAST. `focusFirst()` resolves the
    // registry by `data-focus-order` ascending.
    const dockOrders = (el: HTMLElement) => Number(el.getAttribute('data-focus-order'));
    expect(Math.max(...Object.values(h.buttons).map(dockOrders))).toBeGreaterThan(20);
    // With a page control stamped in the rail band, entering the route lands there.
    h.page.setAttribute('data-focus-order', '0');
    h.nav.focusFirst();
    await nextTick();
    expect(document.activeElement).toBe(h.page);
  });

  it('a D-pad walk from a rail lands on play/pause, then visits favorite/expand/close', async () => {
    const h = mountDockOnSpatialHost();
    page = h.page;
    const { play, favorite, expand, close } = h.buttons;

    // The viewer is standing on the Browse rail; the dock is the only thing below.
    h.page.focus();
    const down = press('ArrowDown', h.page);
    expect(document.activeElement, 'the first press toward the dock reaches it at all').toBe(play);
    expect(down.defaultPrevented, 'a consumed press never scrolls the page').toBe(true);

    // Walking right along the chip hits every control in visual order.
    press('ArrowRight', play);
    expect(document.activeElement).toBe(favorite);
    press('ArrowRight', favorite);
    expect(document.activeElement).toBe(expand);
    press('ArrowRight', expand);
    expect(document.activeElement).toBe(close);
    // …and back left.
    press('ArrowLeft', close);
    expect(document.activeElement).toBe(expand);
  });

  it('activating the focused dock button performs its action (Enter/Space on a <button> is native .click())', async () => {
    const h = mountDockOnSpatialHost();
    page = h.page;
    const { play, favorite, expand, close } = h.buttons;
    const userData = useUserItemDataStore();
    const favSpy = vi.spyOn(userData, 'toggleFavorite').mockResolvedValue();

    // jsdom's stubbed <video> never fires its own events, so each activation is
    // followed by the element event the browser would have produced (the idiom of
    // the transport test at the top of this file).
    const video = h.w.find('video').element as HTMLVideoElement;
    h.page.focus();
    press('ArrowDown', h.page);
    expect(document.activeElement, 'the walk lands on the transport control').toBe(play);
    // Enter/Space on a focused <button> is a native click — jsdom does not
    // synthesize it from a keydown, so `.click()` stands for that activation.
    (document.activeElement as HTMLElement).click();
    video.dispatchEvent(new Event('play'));
    await nextTick();
    expect(h.store.playing, 'the remote can start the dock').toBe(true);

    // …and the same control again pauses it: the toggle is reachable, not one-shot.
    play.click();
    video.dispatchEvent(new Event('pause'));
    await nextTick();
    expect(h.store.playing).toBe(false);

    // expand emits the media id for the host to navigate to the full player.
    expand.click();
    expect(h.w.findComponent(MiniPlayer).emitted('expand')).toEqual([['m1']]);

    // favorite reaches the store's single write.
    favorite.click();
    expect(favSpy).toHaveBeenCalledWith('m1', '');

    // close clears the dock through the store.
    close.click();
    await nextTick();
    expect(h.store.current).toBeNull();
    expect(h.store.miniPlayer).toBe(false);
  });

  it('web default (host off): the dock DOM carries NO focusable attributes and the registry stays empty', async () => {
    setSpatialStampsEnabled(false); // the S-ui-pages-24 seam: a plain web host never opted in
    focusableRegistry.clear();
    const store = usePlayerStore();
    store.setCurrent(media(), { streamUrl: 'http://x/stream' });
    store.showMiniPlayer();
    const w = mount(MiniPlayer, { attachTo: document.body, global: { stubs: { transition: true } } });
    mounted.push(w);
    stubVideo(w.find('video').element as HTMLVideoElement);
    await nextTick();

    expect(w.findAll('.mini__btn').length).toBe(4); // the buttons render…
    expect(w.find('[data-focusable]').exists()).toBe(false); // …but the directive is inert
    expect(w.find('[data-focus-order]').exists()).toBe(false);
    expect(w.findAll('.mini__btn').every((b) => !b.attributes('tabindex'))).toBe(true);
    expect(focusableRegistry.size).toBe(0);
    w.unmount();
  });
});

/**
 * phlix-ui__player::S-player-005 (finding ui-player-004) — the dock's failure ladder.
 *
 * The dock persisted across routes carrying watch-time-minted signed URLs and died
 * SILENTLY on any stream failure: `attachHls` got no `onError`, the <video> bound no
 * `@error`, and a frozen element fires no `pause`, so `store.playing` stayed true and
 * the chip kept looking live. These pins prove the three rungs now present:
 *   - a <video> MediaError logs the code, flips playing=false, and raises the
 *     'unavailable' affordance offering open-full-player;
 *   - a fatal HLS error gets ONE bounded re-resolve via the store mint (never a
 *     transcode POST — the dock has no transcode machinery);
 *   - a spent/failed re-resolve terminates in the same affordance;
 *   - the latches re-arm on a docked-item change (a fresh title earns a fresh chance).
 */
describe('MiniPlayer — failure ladder (S-player-005 / ui-player-004)', () => {
  /** Minimal JSON Response for the re-mint fetch stub. */
  function jsonResponse(body: unknown): Response {
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => body,
      text: async () => JSON.stringify(body),
    } as unknown as Response;
  }
  function errorResponse(status = 500): Response {
    return {
      ok: false,
      status,
      headers: { get: () => 'application/json' },
      json: async () => ({ error: 'mint failed' }),
      text: async () => '{"error":"mint failed"}',
    } as unknown as Response;
  }

  /** A mock HlsHandle (same shape as the sibling HLS block's). */
  function mockHlsHandle(destroy = vi.fn()) {
    return {
      destroy,
      levels: [],
      getCurrentLevel: () => -1,
      setCurrentLevel: vi.fn(),
      setNextLevel: vi.fn(),
      autoLevelEnabled: true,
      bandwidthEstimate: 0,
      onLevelSwitched: () => vi.fn(),
      audioTracks: [],
      getCurrentAudioTrack: () => -1,
      setAudioTrack: () => true,
      onAudioTrackSwitched: () => () => {},
      onLevelLoaded: () => () => {},
      hasAudio: () => false,
      loadSource: () => true,
    };
  }

  /**
   * Mount the dock the way production does for a LIVE HLS session (direct streamUrl
   * + persisted master), with `attachHls` spied so the test can fire the fatal error
   * the dock now handles. `fireFatal` is handed the captured `opts.onError`.
   *
   * r1 options:
   *  - `provide`: the media bases, so the DIRECT-FIRST prefix law can be pinned on a
   *    mount where the two bases genuinely differ (both resolve to `''` otherwise,
   *    which is why the original specs could not see a flipped `||`).
   *  - `nativeDestroy`: reproduce the NATIVE branch of `attachHls`, whose `destroy()`
   *    is a real element teardown (`hls-playback.ts:371-377`: `removeAttribute('src')`
   *    + `load()`), not the instance-only release the hls.js branch does.
   */
  async function mountHlsDock(
    fireFatal: (fire: () => void) => void,
    r1: { provide?: Record<string, unknown>; nativeDestroy?: boolean } = {},
  ) {
    const store = usePlayerStore();
    store.setCurrent(media(), { streamUrl: 'http://x/stream' });
    store.hlsMasterUrl = 'http://h:8096/hls/job-1/master.m3u8';
    store.showMiniPlayer();
    const attachHls = vi.fn(
      async (v: HTMLVideoElement, _url: string, opts: AttachHlsOptions = {}) => {
        fireFatal(() => opts.onError?.('fatal network error'));
        return mockHlsHandle(
          r1.nativeDestroy
            ? vi.fn(() => {
                v.removeAttribute('src');
                v.load(); // jsdom's HTMLMediaElement.load() is a no-op stub
              })
            : vi.fn(),
        );
      },
    );
    vi.spyOn(await import('../components/player/hls-playback'), 'attachHls').mockImplementation(attachHls);
    const w = mount(MiniPlayer, {
      attachTo: document.body,
      global: { stubs: { transition: true }, provide: r1.provide ?? {} },
    });
    mounted.push(w);
    stubVideo(w.find('video').element as HTMLVideoElement);
    await nextTick();
    await flushPromises();
    return { w, store, attachHls };
  }

  /** Plant a `MediaError` on jsdom's <video> the way a real fatal would. */
  function plantMediaError(video: HTMLVideoElement, code: number): void {
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code }) });
    vi.spyOn(console, 'debug').mockImplementation(() => {});
  }

  it('a <video> MediaError logs the code, flips playing=false, and shows the open-full-player affordance', async () => {
    const { w, store, video } = mountActive();
    store.play();
    await nextTick();
    expect(store.playing).toBe(true);

    // jsdom's <video> has no MediaError; plant code 3 (decode) the way the browser would.
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 3 }) });
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});

    video.dispatchEvent(new Event('error'));
    await nextTick();

    // Rung 2 of the ladder: the code is surfaced (the finding's zero-feedback defect) …
    expect(debug).toHaveBeenCalledWith(expect.stringContaining('MiniPlayer'), 3);
    // … playing is forced false (a frozen element fires no pause, so this is the fix) …
    expect(store.playing).toBe(false);
    // … and the 'unavailable' affordance is up, offering the full player.
    expect(w.find('.mini__unavailable').exists()).toBe(true);
    const open = w.find('[data-testid="mini-open-full"]');
    expect(open.exists()).toBe(true);
    open.trigger('click');
    expect(w.emitted('expand')).toEqual([['m1']]);
  });

  it('a fatal HLS error re-resolves the signed URL once via the store mint and never starts a transcode', async () => {
    let fire: () => void = () => {};
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(jsonResponse({ item: { stream_url: '/media/m1/stream?exp=2&sig=fresh' } })));
    vi.stubGlobal('fetch', fetchMock);
    const { w, store, attachHls } = await mountHlsDock((f) => (fire = f));
    expect(attachHls).toHaveBeenCalledTimes(1);

    fire(); // the dock's attachHls onError arm
    await flushPromises();

    // Exactly one re-resolve against the media detail endpoint …
    const detailCalls = fetchMock.mock.calls.filter(([u]) => String(u).includes('/api/v1/media/m1'));
    expect(detailCalls).toHaveLength(1);
    // … and NO transcode POST anywhere — the dock never escalates to a job (acceptance:
    // "never sets transcodeNeeded"; it has no such ref, so the wire is the proof).
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes('/transcode'))).toBe(false);
    // The store carries the freshly-minted direct URL and dropped the dead master.
    expect(store.streamUrl).toBe('/media/m1/stream?exp=2&sig=fresh');
    expect(store.hlsMasterUrl).toBe('');
    // A SUCCESSFUL recovery does not raise the affordance — the dock reloaded.
    expect(w.find('.mini__unavailable').exists()).toBe(false);
    w.unmount();
    vi.unstubAllGlobals();
  });

  it('a fatal whose re-resolve FAILS raises the affordance, and a second fatal never re-fetches (one bounded)', async () => {
    let fire: () => void = () => {};
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(errorResponse(500)));
    vi.stubGlobal('fetch', fetchMock);
    const { w, store } = await mountHlsDock((f) => (fire = f));

    fire();
    await flushPromises();

    // The recovery attempt spent itself; the ladder terminates in the affordance.
    expect(store.playing).toBe(false);
    expect(w.find('.mini__unavailable').exists()).toBe(true);
    const detailCalls = () => fetchMock.mock.calls.filter(([u]) => String(u).includes('/api/v1/media/m1')).length;
    expect(detailCalls()).toBe(1);

    // A second fatal on the still-owned master hits the spent gate: NO second fetch.
    fire();
    await flushPromises();
    expect(detailCalls()).toBe(1);
    w.unmount();
    vi.unstubAllGlobals();
  });

  it('the ladder re-arms on a docked-item change — a fresh title clears the unavailable state', async () => {
    const { w, store, video } = mountActive();
    Object.defineProperty(video, 'error', { configurable: true, get: () => ({ code: 4 }) });
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    video.dispatchEvent(new Event('error'));
    await nextTick();
    expect(w.find('.mini__unavailable').exists()).toBe(true);

    // A new title in the dock (fresh stream, fresh signed URL) resets the per-source latch.
    store.setCurrent(media({ id: 'm2', name: 'Interstellar' }), { streamUrl: 'http://x/s2' });
    await nextTick();
    expect(w.find('.mini__unavailable').exists()).toBe(false);
    expect(w.find('.mini__body').exists()).toBe(true);
  });

  /**
   * r1 cure (major): the leg-1 re-mint on the NATIVE-HLS attach path (Safari/iOS —
   * `hls-playback.ts:337`). One element `error` reaches BOTH listeners the dock
   * shares with that branch: Vue's `@error` (registered first, at render) and the
   * handle's `onErr` (registered later, at the post-flush attach). Before the cure,
   * the same fatal therefore (a) raised the terminal affordance through
   * `onVideoError` before the re-resolve even started, and (b) let the master
   * watcher's teardown — the native `destroy()` is `removeAttribute('src')` +
   * `load()` (`hls-playback.ts:371-377`), and `flush: 'post'` means it runs AFTER
   * Vue patched the fresh `:src`) — erase the freshly-minted URL. A successful
   * re-mint on that path ended with the affordance up over a source-less element:
   * the one bounded re-resolve spent its gate and recovered nothing.
   */
  it('r1: on the native-HLS path one element fatal cannot both raise the affordance and erase its own fresh src', async () => {
    let fire: () => void = () => {};
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(jsonResponse({ item: { stream_url: '/media/m1/stream?exp=2&sig=fresh' } })));
    vi.stubGlobal('fetch', fetchMock);
    const { w, store } = await mountHlsDock((f) => (fire = f), {
      nativeDestroy: true,
      provide: { mediaDirectBase: 'https://server.test', mediaApiBase: '/api/v1/servers/srv-1/proxy' },
    });
    const video = w.find('video').element as HTMLVideoElement;

    // The native dispatch order: Vue's @error listener first, then the handle's onErr.
    plantMediaError(video, 4);
    video.dispatchEvent(new Event('error'));
    fire();
    await flushPromises();
    await nextTick();

    // The recovery ran once and WON: the store carries the direct-first minted URL …
    expect(store.streamUrl).toBe('https://server.test/media/m1/stream?exp=2&sig=fresh');
    expect(store.hlsMasterUrl).toBe('');
    // … the element STILL carries it (the pre-swap handle release means the
    // watcher's teardown found no handle and could not removeAttribute('src')), …
    expect(video.getAttribute('src')).toBe('https://server.test/media/m1/stream?exp=2&sig=fresh');
    // … and the terminal affordance is down: a successful re-mint is not the dead state.
    expect(w.find('.mini__unavailable').exists()).toBe(false);
    expect(w.find('.mini__body').exists()).toBe(true);
    expect(store.playing).toBe(false);
    w.unmount();
    vi.unstubAllGlobals();
  });

  /**
   * r1 cure (minor): the ⚠ DIRECT-FIRST IS LOAD-BEARING law (`PlayerPage.vue:268-272`)
   * is copied into the dock at `remintStreamUrl`; PlayerPage's copy is pinned by
   * `PlayerPage.test.ts`, this one had no pin — every existing spec resolved both
   * bases to `''` outside a provided app, so flipping the `||` operands or dropping
   * the prefix kept the suite green. These two are the matched pair mirroring
   * PlayerPage's S247 tests: they differ in exactly one input (whether a direct
   * origin exists) and assert opposite prefixes.
   */
  it('r1: the re-minted URL is prefixed DIRECT-FIRST when the server advertised an origin', async () => {
    let fire: () => void = () => {};
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(jsonResponse({ item: { stream_url: '/media/m1/stream?exp=2&sig=fresh' } })));
    vi.stubGlobal('fetch', fetchMock);
    const { w, store } = await mountHlsDock((f) => (fire = f), {
      provide: { mediaDirectBase: 'https://server.test', mediaApiBase: '/api/v1/servers/srv-1/proxy' },
    });

    fire();
    await flushPromises();

    // Direct wins over the relay: the whole file's bytes must not move through the hub.
    expect(store.streamUrl).toBe('https://server.test/media/m1/stream?exp=2&sig=fresh');
    w.unmount();
    vi.unstubAllGlobals();
  });

  it('r1: the re-minted URL falls back to the RELAY base when no direct origin exists', async () => {
    let fire: () => void = () => {};
    const fetchMock = vi.fn((_url: unknown) => Promise.resolve(jsonResponse({ item: { stream_url: '/media/m1/stream?exp=2&sig=fresh' } })));
    vi.stubGlobal('fetch', fetchMock);
    const { w, store } = await mountHlsDock((f) => (fire = f), {
      provide: { mediaDirectBase: '', mediaApiBase: '/api/v1/servers/srv-1/proxy' },
    });

    fire();
    await flushPromises();

    // The control for the test above: with no reachable origin the relay is correct
    // (S247). Either spec alone is ambiguous; read together they pin the ordering.
    expect(store.streamUrl).toBe('/api/v1/servers/srv-1/proxy/media/m1/stream?exp=2&sig=fresh');
    w.unmount();
    vi.unstubAllGlobals();
  });
});
