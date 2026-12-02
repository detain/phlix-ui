/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ref } from 'vue';
import { mount, type VueWrapper } from '@vue/test-utils';
import MusicPlayerPage from './MusicPlayerPage.vue';
import type { MusicTrack } from '../types/music';

// The full-page player is a pure consumer of the shared useMusicPlayer store,
// so mock the composable and drive the page from a fake player instance.
const holder = vi.hoisted(() => ({ player: null as unknown }));
vi.mock('../composables/useMusicPlayer', () => ({
  useMusicPlayer: () => holder.player,
}));

function track(id: string, title: string): MusicTrack {
  return { id, title, durationSecs: 200, trackNumber: 1, streamUrl: null };
}

function makeFakePlayer(over: Record<string, unknown> = {}) {
  return {
    queue: ref<MusicTrack[]>([]),
    currentTrack: ref<MusicTrack | null>(null),
    currentIndex: ref(-1),
    playing: ref(false),
    position: ref(0),
    duration: ref(0),
    loading: ref(false),
    error: ref<string | null>(null),
    crossfading: ref(false),
    volume: ref(0.8),
    muted: ref(false),
    repeatMode: ref<'off' | 'all' | 'one'>('off'),
    hasNext: ref(false),
    hasPrev: ref(false),
    loadTracks: vi.fn(),
    play: vi.fn(),
    pause: vi.fn(),
    toggle: vi.fn(),
    stop: vi.fn(),
    next: vi.fn(),
    previous: vi.fn(),
    removeTrack: vi.fn(),
    seek: vi.fn(),
    setVolume: vi.fn(),
    toggleMute: vi.fn(),
    setRepeatMode: vi.fn(),
    dispose: vi.fn(),
    ...over,
  };
}

function mountPage(): VueWrapper {
  return mount(MusicPlayerPage, {
    global: {
      provide: { apiBase: '' },
      stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
    },
  });
}

beforeEach(() => {
  holder.player = makeFakePlayer();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('MusicPlayerPage', () => {
  it('shows the empty-queue state and a select-track prompt when nothing is loaded', () => {
    const w = mountPage();
    expect(w.find('.player-queue__empty').exists()).toBe(true);
    expect(w.find('.player-track-name').text().length).toBeGreaterThan(0);
    w.unmount();
  });

  it('renders the now-playing track title and the queue list', () => {
    holder.player = makeFakePlayer({
      currentTrack: ref(track('t1', 'Karma Police')),
      currentIndex: ref(0),
      playing: ref(true),
      queue: ref([track('t1', 'Karma Police'), track('t2', 'No Surprises')]),
    });
    const w = mountPage();
    expect(w.find('.player-track-name').text()).toBe('Karma Police');
    const items = w.findAll('.queue-item');
    expect(items).toHaveLength(2);
    expect(items[0].classes()).toContain('is-current');
    expect(items[0].classes()).toContain('is-playing');
    w.unmount();
  });

  it('toggles playback via the primary transport button', async () => {
    const w = mountPage();
    await w.find('.control-btn--play').trigger('click');
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    expect(player.toggle).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('drives next/previous through the player', async () => {
    holder.player = makeFakePlayer({ hasNext: ref(true), hasPrev: ref(true) });
    const w = mountPage();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;

    // Controls order: shuffle, prev, play, next, repeat.
    const btns = w.findAll('.player-controls .control-btn');
    await btns[1].trigger('click');
    expect(player.previous).toHaveBeenCalledTimes(1);
    await btns[3].trigger('click');
    expect(player.next).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('reflects the play/pause icon from the player playing state', () => {
    holder.player = makeFakePlayer({ playing: ref(true) });
    const w = mountPage();
    expect(w.find('.control-btn--play .icon').attributes('data-icon')).toBe('pause');
    w.unmount();
  });

  it('surfaces the stream error banner when the player reports an error', () => {
    holder.player = makeFakePlayer({ error: ref('stream-unavailable') });
    const w = mountPage();
    expect(w.find('.player-error').exists()).toBe(true);
    w.unmount();
  });

  it('shows the loading overlay while the player is loading', () => {
    holder.player = makeFakePlayer({ loading: ref(true) });
    const w = mountPage();
    expect(w.find('.player-loading').exists()).toBe(true);
    w.unmount();
  });

  // ── S-ui-player-03: controls drive the composable, not DOM fiction ──────────

  it('volume slider is controlled by the player ref and drives setVolume', async () => {
    holder.player = makeFakePlayer({ volume: ref(0.8) });
    const w = mountPage();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    expect((w.find('.volume-slider').element as HTMLInputElement).value).toBe('80');
    await w.find('.volume-slider').setValue('42');
    expect(player.setVolume).toHaveBeenCalledWith(0.42);
    w.unmount();
  });

  it('mute button toggles the player and reflects the muted state', async () => {
    holder.player = makeFakePlayer({ muted: ref(true), volume: ref(0.5) });
    const w = mountPage();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    expect(w.find('.volume-btn').attributes('aria-label')).toBe('Unmute');
    expect(w.find('.volume-btn .icon').attributes('data-icon')).toBe('mute');
    await w.find('.volume-btn').trigger('click');
    expect(player.toggleMute).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('volume icon reflects the level when unmuted (full and low)', () => {
    holder.player = makeFakePlayer({ volume: ref(0.8), muted: ref(false) });
    const w = mountPage();
    expect(w.find('.volume-btn .icon').attributes('data-icon')).toBe('volume');
    expect(w.find('.volume-btn').attributes('aria-label')).toBe('Mute');
    w.unmount();

    holder.player = makeFakePlayer({ volume: ref(0.2), muted: ref(false) });
    const low = mountPage();
    expect(low.find('.volume-btn .icon').attributes('data-icon')).toBe('volume-low');
    low.unmount();
  });

  it('repeat button cycles off → all → one through the composable', async () => {
    holder.player = makeFakePlayer();
    const w = mountPage();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    const repeatBtn = w.findAll('.player-controls .control-btn')[4];

    await repeatBtn.trigger('click');
    expect(player.setRepeatMode).toHaveBeenLastCalledWith('all');
    player.repeatMode.value = 'all';
    await w.vm.$nextTick();
    expect(repeatBtn.classes()).toContain('is-active');

    await repeatBtn.trigger('click');
    expect(player.setRepeatMode).toHaveBeenLastCalledWith('one');
    player.repeatMode.value = 'one';
    await w.vm.$nextTick();
    expect(repeatBtn.find('.icon').attributes('data-icon')).toBe('repeat-1');

    await repeatBtn.trigger('click');
    expect(player.setRepeatMode).toHaveBeenLastCalledWith('off');
    w.unmount();
  });

  it('queue remove button calls removeTrack with the track id', async () => {
    holder.player = makeFakePlayer({
      queue: ref([track('t1', 'A'), track('t2', 'B')]),
    });
    const w = mountPage();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    const removes = w.findAll('.queue-item__remove');
    expect(removes).toHaveLength(2);
    await removes[1].trigger('click');
    expect(player.removeTrack).toHaveBeenCalledWith('t2');
    w.unmount();
  });

  it('shuffle keeps the current track first and resumes a playing queue', async () => {
    holder.player = makeFakePlayer({
      currentTrack: ref(track('t1', 'A')),
      currentIndex: ref(0),
      playing: ref(true),
      queue: ref([track('t1', 'A'), track('t2', 'B')]),
    });
    const w = mountPage();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    await w.findAll('.player-controls .control-btn')[0].trigger('click');
    expect(player.loadTracks).toHaveBeenCalledTimes(1);
    const loaded = (player.loadTracks as ReturnType<typeof vi.fn>).mock.calls[0][0] as MusicTrack[];
    expect(loaded[0].id).toBe('t1');
    expect(player.play).toHaveBeenCalledTimes(1); // was playing → shuffle must not pause
    w.unmount();
  });

  it('shuffle while paused does not start playback', async () => {
    holder.player = makeFakePlayer({
      currentTrack: ref(track('t1', 'A')),
      currentIndex: ref(0),
      playing: ref(false),
      queue: ref([track('t1', 'A'), track('t2', 'B')]),
    });
    const w = mountPage();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    await w.findAll('.player-controls .control-btn')[0].trigger('click');
    expect(player.loadTracks).toHaveBeenCalledTimes(1);
    expect(player.play).not.toHaveBeenCalled();
    w.unmount();
  });
});
