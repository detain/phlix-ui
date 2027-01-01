/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ref, type Ref } from 'vue';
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
    moveTrack: vi.fn(),
    seek: vi.fn(),
    setVolume: vi.fn(),
    toggleMute: vi.fn(),
    setRepeatMode: vi.fn(),
    dispose: vi.fn(),
    ...over,
  };
}

function mountPage(options: { attachTo?: HTMLElement } = {}): VueWrapper {
  return mount(MusicPlayerPage, {
    ...options,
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

  // ── S-player-015 / ui-player-030: drag-local value, commit on release ──────

  describe('scrubber', () => {
    function mountPlaying(over: Record<string, unknown> = {}): VueWrapper {
      // The real composable's seek() writes position.value synchronously
      // (useMusicPlayer.ts:655-660), so the fake must too — otherwise the
      // thumb would snap back to a stale echo and the trailing `change` would
      // report a value the browser never sends.
      const position = ref(50);
      holder.player = makeFakePlayer({
        currentTrack: ref(track('t1', 'A')),
        currentIndex: ref(0),
        playing: ref(true),
        position,
        duration: ref(200),
        seek: vi.fn((secs: number) => {
          position.value = secs;
        }),
        ...over,
      });
      return mountPage();
    }

    // A browser fires `input` on every drag tick and `change` only on release;
    // setValue() fires both at once, so ticks are dispatched as raw input
    // events to keep the seek count faithful to the real gesture.
    function dragTick(w: VueWrapper, seconds: string): void {
      const seek = w.find('.progress-seek');
      (seek.element as HTMLInputElement).value = seconds;
      void seek.trigger('input');
    }

    it('issues no seek per drag tick and exactly one seek on release', async () => {
      const w = mountPlaying();
      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const seek = w.find('.progress-seek');

      await seek.trigger('pointerdown');
      dragTick(w, '120');
      await w.vm.$nextTick();
      dragTick(w, '130');
      await w.vm.$nextTick();
      expect(player.seek).not.toHaveBeenCalled(); // per-tick seeks were the defect

      await seek.trigger('pointerup');
      await w.vm.$nextTick();
      expect(player.seek).toHaveBeenCalledTimes(1);
      expect(player.seek).toHaveBeenCalledWith(130);

      // The native trailing `change` that follows pointerup must not double-commit.
      await seek.trigger('change');
      expect(player.seek).toHaveBeenCalledTimes(1);
      w.unmount();
    });

    it('stops echoing timeupdate while the pointer is down', async () => {
      const w = mountPlaying();
      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const seek = w.find('.progress-seek');

      await seek.trigger('pointerdown');
      dragTick(w, '130');
      await w.vm.$nextTick();
      // A timeupdate lands mid-drag: the raw `:value="position"` echo used to
      // yank the thumb off the pointer here.
      player.position.value = 175;
      await w.vm.$nextTick();
      expect((seek.element as HTMLInputElement).value).toBe('130');
      // The elapsed readout follows the drag, not the echo.
      expect(w.findAll('.progress-time')[0].text()).toBe('2:10');
      w.unmount();
    });

    it('resumes the position echo after the gesture commits', async () => {
      const w = mountPlaying();
      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const seek = w.find('.progress-seek');

      await seek.trigger('pointerdown');
      dragTick(w, '130');
      await seek.trigger('pointerup');
      await w.vm.$nextTick();
      expect(player.seek).toHaveBeenCalledWith(130);

      // Post-release timeupdate drives the thumb again.
      player.position.value = 175;
      await w.vm.$nextTick();
      expect((seek.element as HTMLInputElement).value).toBe('175');
      w.unmount();
    });

    it('keyboard and click seeks (no pointerdown) still commit, once each', async () => {
      const w = mountPlaying();
      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const seek = w.find('.progress-seek');

      // Arrow-key nudge: `input` then `change`, with no pointer gesture arming
      // the drag — the page must not swallow keyboard seeks.
      (seek.element as HTMLInputElement).value = '80';
      await seek.trigger('input');
      expect(player.seek).toHaveBeenCalledTimes(1);
      expect(player.seek).toHaveBeenCalledWith(80);
      await seek.trigger('change'); // same value → deduped
      expect(player.seek).toHaveBeenCalledTimes(1);
      w.unmount();
    });

    it('a cancelled drag commits nothing and drops the drag-local value', async () => {
      const w = mountPlaying();
      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const seek = w.find('.progress-seek');

      await seek.trigger('pointerdown');
      dragTick(w, '120');
      await seek.trigger('pointercancel');
      await w.vm.$nextTick();
      expect(player.seek).not.toHaveBeenCalled();
      // The thumb returns to the live position, not the abandoned drag value.
      expect((seek.element as HTMLInputElement).value).toBe('50');
      w.unmount();
    });

    it('renders a disabled affordance when the duration is unknown', async () => {
      const w = mountPlaying({ duration: ref(0), position: ref(0) });
      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const seek = w.find('.progress-seek');
      expect(seek.attributes('disabled')).toBeDefined();

      // A dead slider must not seek even if a gesture reaches it.
      await seek.trigger('pointerdown');
      dragTick(w, '10');
      await seek.trigger('pointerup');
      expect(player.seek).not.toHaveBeenCalled();

      // The fill collapses to zero rather than dividing by the unknown duration.
      expect(w.find('.progress-fill').attributes('style')).toContain('width: 0%');
      w.unmount();
    });
  });

  // ── S-player-017 / ui-player-065: the display line is quantized ─────────────

  describe('quantized display bindings (ui-player-065)', () => {
    /** Mount with a LIVE position ref, so a test can write the ticks the real
     *  `useMusicPlayer` timeupdate handler would write. */
    function mountTicking(position: Ref<number>, duration = 200): VueWrapper {
      holder.player = makeFakePlayer({
        currentTrack: ref(track('t1', 'A')),
        currentIndex: ref(0),
        playing: ref(true),
        position,
        duration: ref(duration),
      });
      return mountPage();
    }

    it('the elapsed text, the fill and the thumb all read the whole-second line', async () => {
      const w = mountTicking(ref(10.25));
      await w.vm.$nextTick();
      // formatTime floors, so the TEXT alone cannot convict — the fill and the
      // thumb can: 10 s of 200 is 5%, where the raw tick rendered 5.125% and a
      // thumb value of 10.25 that no second-granular control can sit on.
      expect(w.findAll('.progress-time')[0].text()).toBe('0:10');
      expect(w.find('.progress-fill').attributes('style')).toContain('width: 5%');
      expect((w.find('.progress-seek').element as HTMLInputElement).value).toBe('10');
      w.unmount();
    });

    it('a 4 Hz raw stream over 2 s patches the bar no more than twice a second', async () => {
      // The page-level half of the acceptance bound: 8 store writes, and only a
      // crossed second may repaint. Raw, every one of these eight wrote a new
      // width (60.25 → 30.125%, 60.5 → 30.25%, …) — eight patches for a bar
      // that cannot show a quarter of a second.
      const position = ref(60.25);
      const w = mountTicking(position);
      await w.vm.$nextTick();

      let patches = 0;
      let last = w.find('.progress-fill').attributes('style') ?? '';
      for (let i = 1; i <= 8; i++) {
        position.value = 60.25 + i * 0.25; // 4 Hz for two seconds
        await w.vm.$nextTick();
        const style = w.find('.progress-fill').attributes('style') ?? '';
        if (style !== last) patches++;
        last = style;
      }
      expect(patches).toBeLessThanOrEqual(2); // the 1 Hz line, twice in two seconds
      expect(patches).toBe(2); // …and the bar still advances (61 s, 62 s)
      expect(last).toContain('width: 31%');
      w.unmount();
    });

    it('the step still advances on the display edge — the bar is not frozen', async () => {
      const position = ref(10.25);
      const w = mountTicking(position);
      await w.vm.$nextTick();
      position.value = 11.05; // second edge
      await w.vm.$nextTick();
      expect(w.find('.progress-fill').attributes('style')).toContain('width: 5.5%');
      expect(w.findAll('.progress-time')[0].text()).toBe('0:11');
      w.unmount();
    });

    it('quantization is display-only: the raw position survives for seek math', async () => {
      // The law's other clause. A commit carries the value the pointer was on,
      // and a keyboard/click seek is never floored by the display line —
      // flooring a seek would move the playhead for a rendering convenience.
      const position = ref(10.25);
      const w = mountTicking(position);
      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const seek = w.find('.progress-seek');

      (seek.element as HTMLInputElement).value = '80.75';
      await seek.trigger('input'); // no pointerdown → the input IS the commit
      expect(player.seek).toHaveBeenCalledWith(80.75);
      expect(position.value).toBe(10.25); // untouched by the display line
      w.unmount();
    });

    it('template law: the display bindings funnel through the quantized line', () => {
      const source = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), './MusicPlayerPage.vue'),
        'utf8',
      );
      expect(source).toContain('useQuantizedSeconds(');
      // Thumb, fill and text all read the one scrubbing-aware computed, and that
      // computed's non-drag branch is the quantized value.
      expect(source).toContain('scrubbing.value ? scrubValue.value : displayPosition.value');
      expect(source).not.toContain('scrubbing.value ? scrubValue.value : player.position.value');
    });
  });

  // ── S-player-045 / ui-player-084: no permanent em-dash rows ──────────────────

  describe('now-playing info (ui-player-084)', () => {
    it('renders no artist/album placeholder rows', () => {
      holder.player = makeFakePlayer({
        currentTrack: ref(track('t1', 'Karma Police')),
        currentIndex: ref(0),
      });
      const w = mountPage();
      // MusicTrack carries no artist/album field, so these slots could never
      // fill — the cure is their removal, not a v-if over a lying literal.
      expect(w.find('.player-artist-name').exists()).toBe(false);
      expect(w.find('.player-album-name').exists()).toBe(false);
      const info = w.find('.player-info');
      expect(info.text()).toBe('Karma Police');
      expect(info.text()).not.toContain('—');
      w.unmount();
    });

    it('the page source no longer hardwires the em-dash rows', () => {
      const src = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), 'MusicPlayerPage.vue'),
        'utf8',
      );
      expect(src).not.toContain('player-artist-name');
      expect(src).not.toContain('player-album-name');
    });
  });

  // ── S-player-045 / ui-player-083: the queue survives below 768 px ───────────

  describe('mobile queue sheet (ui-player-083)', () => {
    // jsdom applies no CSS, so the breakpoint itself is proven by a source pin
    // on the stylesheet (the same posture Sheet.test.ts takes for its dvh
    // pair); the sheet machinery is proven by driving the affordance.
    const pageSrc = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'MusicPlayerPage.vue'),
      'utf8',
    );

    it('the media block that hides the sidebar shows the queue affordance', () => {
      const block = pageSrc.match(/@media \(max-width: 768px\) \{([\s\S]*?)\n\}/);
      expect(block, 'the 768 px block must exist').not.toBeNull();
      expect(block![1]).toContain('.player-queue {\n    display: none;');
      // ui-player-083 was exactly this rule with nothing replacing it.
      expect(block![1]).toContain('.player-queue-fab {\n    display: inline-grid;');

      // Typing the declaration is not the same as winning the cascade, and a
      // media query adds no specificity: the media rule and its base rule
      // compile to the identical `.x[data-v-scope]` selector, so the LATER one
      // in source order is what the browser applies. A base rule declared
      // below the block silently outvotes the override (r1 major — the FAB was
      // `display: none` at every width while this pin stayed green). So pin the
      // ordering the override depends on: every base rule it touches must sit
      // above the block.
      const mediaAt = pageSrc.indexOf('@media (max-width: 768px)');
      for (const baseRule of [
        '.player-layout {\n  display: grid;',
        '.player-queue {\n  display: flex;',
        '.player-queue-fab {\n  display: none;',
      ]) {
        const baseAt = pageSrc.indexOf(baseRule);
        expect(baseAt, `${baseRule.split(' {')[0]} base rule must exist`).toBeGreaterThan(-1);
        expect(
          baseAt,
          `${baseRule.split(' {')[0]} base rule must be declared ABOVE the 768 px block, ` +
            'or its override is outranked by its own base rule',
        ).toBeLessThan(mediaAt);
      }
    });

    it('a queue affordance opens a sheet carrying reorder, remove and repeat', async () => {
      document.body.innerHTML = '';
      holder.player = makeFakePlayer({
        queue: ref([track('t1', 'A'), track('t2', 'B')]),
        currentIndex: ref(0),
      });
      const w = mountPage({ attachTo: document.body });

      const fab = w.find('.player-queue-fab button');
      expect(fab.exists(), 'the sheet needs an opener below the breakpoint').toBe(true);
      expect(fab.attributes('aria-label')).toBe('Open queue');
      await fab.trigger('click');
      await w.vm.$nextTick();

      // The Sheet teleports to <body>, so the assertions read from there.
      const sheet = document.body.querySelector('.phlix-sheet');
      expect(sheet, 'the affordance opens the queue sheet').not.toBeNull();
      expect(sheet!.querySelectorAll('.queue-item')).toHaveLength(2);
      // Reorder: both arrows per row (row 0's up is the queue edge → disabled).
      expect(sheet!.querySelectorAll('.queue-item__move')).toHaveLength(4);
      // Remove: one per row, and it reaches the composable.
      const removes = sheet!.querySelectorAll<HTMLButtonElement>('.queue-item__remove');
      expect(removes).toHaveLength(2);
      // Repeat: the footer echo of the transport-row control.
      expect(sheet!.querySelector('[aria-label="Repeat"]')).not.toBeNull();

      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      removes[1].click();
      expect(player.removeTrack).toHaveBeenCalledWith('t2');
      w.unmount();
    });

    it('the resize guard closes the sheet on the WIDE transition only', async () => {
      document.body.innerHTML = '';
      // The guard exists because the sheet's opener is CSS-hidden above the
      // breakpoint, so a resize can leave the sheet up over a returning
      // full-size queue. r1 major: the predicate was inverted — it closed the
      // sheet when the phone got NARROWER and let it linger when the window got
      // wide, which is the one case the guard is for. Capture the listener the
      // page registers so both directions can be fired.
      let onChange: ((e: { matches: boolean }) => void) | null = null;
      vi.stubGlobal(
        'matchMedia',
        vi.fn(() => ({
          matches: false,
          media: '(min-width: 769px)',
          addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => {
            onChange = cb;
          },
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      );

      holder.player = makeFakePlayer({
        queue: ref([track('t1', 'A'), track('t2', 'B')]),
      });
      const w = mountPage({ attachTo: document.body });
      expect(onChange, 'the page must register a breakpoint listener').not.toBeNull();

      await w.find('.player-queue-fab button').trigger('click');
      await w.vm.$nextTick();
      expect(document.body.querySelector('.phlix-sheet'), 'open').not.toBeNull();

      // Narrower still: the sheet IS the queue down here — it must not be shut.
      onChange!({ matches: false });
      await w.vm.$nextTick();
      expect(
        document.body.querySelector('.phlix-sheet'),
        'a narrow transition must not yank the sheet shut',
      ).not.toBeNull();

      // Wider: the sidebar is back, so the scrim + focus trap must step aside
      // rather than sit over a second live copy of the list.
      onChange!({ matches: true });
      await w.vm.$nextTick();
      await w.vm.$nextTick();
      expect(
        document.body.querySelector('.phlix-sheet'),
        'crossing the breakpoint upward closes the sheet',
      ).toBeNull();

      w.unmount();
      vi.unstubAllGlobals();
    });

    it('the sheet reorder arrows drive moveTrack with the right delta', async () => {
      document.body.innerHTML = '';
      holder.player = makeFakePlayer({
        queue: ref([track('t1', 'A'), track('t2', 'B'), track('t3', 'C')]),
      });
      const w = mountPage({ attachTo: document.body });
      await w.find('.player-queue-fab button').trigger('click');
      await w.vm.$nextTick();

      const player = holder.player as ReturnType<typeof makeFakePlayer>;
      const rows = Array.from(document.body.querySelectorAll('.queue-item'));
      const moves = (row: Element) => row.querySelectorAll<HTMLButtonElement>('.queue-item__move');

      // Row 0 sits at the queue top: up is disabled, down moves it.
      expect(moves(rows[0])[0].disabled).toBe(true);
      moves(rows[0])[1].click();
      expect(player.moveTrack).toHaveBeenLastCalledWith('t1', 1);
      // Middle row: both directions live.
      moves(rows[1])[0].click();
      expect(player.moveTrack).toHaveBeenLastCalledWith('t2', -1);
      // Last row: down is the edge.
      expect(moves(rows[2])[1].disabled).toBe(true);
      moves(rows[2])[0].click();
      expect(player.moveTrack).toHaveBeenLastCalledWith('t3', -1);
      w.unmount();
    });

    it('the sidebar list reaches the same controls, so nothing is mobile-only', () => {
      holder.player = makeFakePlayer({
        queue: ref([track('t1', 'A'), track('t2', 'B')]),
      });
      const w = mountPage();
      expect(w.findAll('.queue-item__move')).toHaveLength(4);
      expect(w.findAll('.queue-item__remove')).toHaveLength(2);
      // The row actions are no longer hover-gated: `opacity: 0` until :hover is
      // invisible on a touch screen, and touch is who needed this list back.
      const listSrc = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), '../components/player/QueueList.vue'),
        'utf8',
      );
      expect(listSrc).not.toMatch(/\.queue-item__remove \{[^}]*opacity: 0/);
      w.unmount();
    });
  });
});
