/**
 * Tests for useMusicPlayer — signed-stream_url playback + client-side
 * crossfade/gapless (UI-3.6 / X8).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { useMusicPlayer } from './useMusicPlayer';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import type { MusicTrack } from '../types/music';

// --- Fake <audio> element (distinct instance per `new Audio()`) --------------
// The `src` accessor MIMICS a real HTMLMediaElement: the getter returns the
// RESOLVED ABSOLUTE URL (relative assignments are resolved against a base),
// while the raw assigned string is only kept internally. A prior test double
// stored the raw string, which HID the relative-vs-absolute gapless-reuse bug
// (reading `.src` back matched the relative resolveSrc() output in jsdom but
// never would in a real browser). With normalization, any code that decides
// reuse by reading `.src` (relative-vs-absolute) regresses RED.
const FAKE_DOC_BASE = 'http://localhost/';
class FakeAudioElement {
  private _src = '';
  get src(): string {
    if (this._src === '') return '';
    if (/^https?:\/\//.test(this._src)) return this._src;
    return new URL(this._src, FAKE_DOC_BASE).href;
  }
  set src(v: string) { this._src = v; }
  preload = 'none';
  currentTime = 0;
  duration = 100;
  paused = true;
  volume = 1;
  play = vi.fn(async () => { this.paused = false; });
  pause = vi.fn(() => { this.paused = true; });
  load = vi.fn();
  addEventListener = vi.fn();
  removeEventListener = vi.fn();
}

let created: FakeAudioElement[] = [];

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function mkTrack(id: string, streamUrl: string | null): MusicTrack {
  return { id, title: id.toUpperCase(), durationSecs: 100, trackNumber: 1, streamUrl };
}

function makePlayer() {
  return useMusicPlayer({ apiBase: () => '', streamBase: () => '' });
}

/** Invoke the listener the composable registered on `el` for `event`. */
function fire(el: FakeAudioElement, event: string): void {
  const call = el.addEventListener.mock.calls.find(([name]) => name === event);
  expect(call, `registered listener for '${event}'`).toBeTruthy();
  (call as unknown as [string, () => void])[1]();
}

describe('useMusicPlayer', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    created = [];
    // `new Audio()` needs a real constructor (a vi.fn arrow cannot be `new`-ed).
    function AudioMock(this: unknown) {
      const el = new FakeAudioElement();
      created.push(el);
      return el;
    }
    vi.stubGlobal('Audio', AudioMock as unknown as typeof Audio);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('play(track) points the active <audio> at the signed stream_url and starts', async () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1'), mkTrack('b', '/media/b/stream?sig=2')]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    expect(created[0].src).toBe('http://localhost/media/a/stream?sig=1');
    expect(created[0].play).toHaveBeenCalled();
    expect(player.playing.value).toBe(true);
    expect(player.currentTrack.value?.id).toBe('a');
  });

  it('prefixes a relative stream_url with the stream base', async () => {
    const player = useMusicPlayer({ apiBase: () => '', streamBase: () => 'https://srv.example' });
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1')]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    expect(created[0].src).toBe('https://srv.example/media/a/stream?sig=1');
  });

  it('pause() stops the active element and clears playing', async () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1')]);
    await player.play(player.queue.value[0]);
    await flushPromises();

    player.pause();
    expect(created[0].pause).toHaveBeenCalled();
    expect(player.playing.value).toBe(false);
  });

  it('seek() sets currentTime on the active element and updates position', async () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1')]);
    await player.play(player.queue.value[0]);
    await flushPromises();

    player.seek(42);
    expect(created[0].currentTime).toBe(42);
    expect(player.position.value).toBe(42);
  });

  it('next()/previous() advance and rewind the queue (no crossfade)', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 0;
    prefs.gaplessEnabled = false;

    const player = makePlayer();
    player.loadTracks([
      mkTrack('a', '/media/a/stream?sig=1'),
      mkTrack('b', '/media/b/stream?sig=2'),
      mkTrack('c', '/media/c/stream?sig=3'),
    ]);

    await player.play(player.queue.value[0]);
    await flushPromises();
    expect(player.currentIndex.value).toBe(0);

    await player.next();
    await flushPromises();
    expect(player.currentTrack.value?.id).toBe('b');
    expect(player.currentIndex.value).toBe(1);

    await player.previous();
    await flushPromises();
    expect(player.currentTrack.value?.id).toBe('a');
    expect(player.currentIndex.value).toBe(0);
  });

  it('gapless: preloads the next track onto the idle element', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = true;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1'), mkTrack('b', '/media/b/stream?sig=2')]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    // A second element was created (the idle one) and pre-loaded with track b.
    expect(created.length).toBe(2);
    expect(created[1].src).toBe('http://localhost/media/b/stream?sig=2');
    expect(created[1].preload).toBe('auto');
    // Preload does NOT start playback on the idle element.
    expect(created[1].play).not.toHaveBeenCalled();
  });

  it('crossfade: next() overlaps both elements with a volume fade', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1'), mkTrack('b', '/media/b/stream?sig=2')]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    await player.next();
    await flushPromises();

    // A crossfade is in progress: the idle element was created, pointed at the
    // next track, started at volume 0, and is playing WHILE the outgoing element
    // is still playing (the two overlap-fade).
    expect(player.crossfading.value).toBe(true);
    expect(created.length).toBe(2);
    expect(created[1].src).toBe('http://localhost/media/b/stream?sig=2');
    expect(created[1].play).toHaveBeenCalled();
    expect(created[1].volume).toBe(0);
    expect(created[0].play).toHaveBeenCalled();
    expect(player.currentTrack.value?.id).toBe('b');

    player.dispose(); // clear the fade interval
  });

  it('gapless: advance CONSUMES the preloaded idle element (no reload of a new src)', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = true;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1'), mkTrack('b', '/media/b/stream?sig=2')]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    // Track b was preloaded onto the idle element (created[1]) — loaded exactly once.
    // NOTE: `.src` reads back the ABSOLUTE resolved URL (as a real element would),
    // even though resolveSrc() returned the RELATIVE '/media/b/stream?sig=2' on
    // this same-origin (`streamBase()===''`) player — the very mismatch that would
    // break a `.src`-based reuse guard. Reuse below must still hold.
    expect(created.length).toBe(2);
    expect(created[1].src).toBe('http://localhost/media/b/stream?sig=2');
    expect(created[1].src).not.toBe('/media/b/stream?sig=2');
    expect(created[1].load).toHaveBeenCalledTimes(1);

    await player.next();
    await flushPromises();

    // The gapless advance SWAPPED IN the already-preloaded element (played it),
    // rather than reloading the active element with a fresh src.
    expect(player.currentTrack.value?.id).toBe('b');
    expect(created[1].play).toHaveBeenCalled();
    // Not reloaded: the preload's single load() is the only one — the feature the
    // step exists to deliver (no load/decode gap at the boundary).
    expect(created[1].load).toHaveBeenCalledTimes(1);
    // The outgoing element was paused, and no fresh third element was created.
    expect(created[0].pause).toHaveBeenCalled();
    expect(created.length).toBe(2);
  });

  it('duration reflects the NEW track after a crossfade (seek slider max not stuck at 0)', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1'), mkTrack('b', '/media/b/stream?sig=2')]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    await player.next();
    await flushPromises();

    // After the crossfade begins, the transport bar reads the fade-in track's
    // duration (FakeAudioElement default 100), NOT 0.
    expect(player.crossfading.value).toBe(true);
    expect(player.currentTrack.value?.id).toBe('b');
    expect(player.duration.value).toBe(100);

    player.dispose(); // clear the fade interval
  });

  it('concurrent near-end triggers start only ONE crossfade (no orphaned interval)', async () => {
    // Track b has no streamUrl → resolved via a network getTrack, the slow path
    // where the pre-fix guard-after-await allowed re-entrant crossfades.
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({
      track: { id: 'b', name: 'B', duration_secs: 100, track_number: 2, stream_url: '/media/b/stream?sig=2' },
    })));

    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1'), mkTrack('b', null)]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    // Two near-simultaneous advances (as two near-end timeupdate events would do).
    const p1 = player.next();
    const p2 = player.next();
    await Promise.all([p1, p2]);
    await flushPromises();

    // Only one crossfade ran: the single idle element was played exactly once
    // (pre-fix: two concurrent crossfades → play called twice + a leaked interval).
    expect(created.length).toBe(2);
    expect(created[1].play).toHaveBeenCalledTimes(1);
    expect(player.crossfading.value).toBe(true);

    player.dispose();
  });

  it('resolves stream_url via getTrack when a track has none (album fast-path)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({
      track: { id: 'z', name: 'Z', duration_secs: 50, track_number: 1, stream_url: '/media/z/stream?sig=zz' },
    })));

    const player = makePlayer();
    player.loadTracks([mkTrack('z', null)]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    expect(created[0].src).toBe('http://localhost/media/z/stream?sig=zz');
    expect(created[0].play).toHaveBeenCalled();
  });

  it('gapless (same-origin/relative): reuses the preloaded idle element even though .src is absolute (relative-vs-absolute regression guard)', async () => {
    // Same-origin media-server deployment: streamBase()==='' so resolveSrc()
    // returns a RELATIVE path. A real <audio>.src getter (and our fake) reports
    // the RESOLVED ABSOLUTE URL, which is NOT equal to that relative string.
    // Reuse must be decided on the tracked assigned value, not `.src` — otherwise
    // the idle element is re-load()ed on every gapless swap and the pre-buffer
    // (the whole point of gapless) is discarded. This test goes RED if the reuse
    // guard regresses to comparing `incoming.src` against resolveSrc()'s output.
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = true;
    prefs.crossfadeDuration = 0;

    const player = useMusicPlayer({ apiBase: () => '', streamBase: () => '' });
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1'), mkTrack('b', '/media/b/stream?sig=2')]);

    await player.play(player.queue.value[0]);
    await flushPromises();

    // Idle element preloaded with track b, loaded exactly once. Its `.src` getter
    // is ABSOLUTE and deliberately differs from the relative resolveSrc() output.
    expect(created.length).toBe(2);
    expect(created[1].src).toBe('http://localhost/media/b/stream?sig=2');
    expect(created[1].src).not.toBe('/media/b/stream?sig=2');
    expect(created[1].load).toHaveBeenCalledTimes(1);

    await player.next();
    await flushPromises();

    // The idle element was PLAYED (swapped in) and NOT re-loaded — reuse held
    // despite the absolute-vs-relative `.src` mismatch. No third element created.
    expect(player.currentTrack.value?.id).toBe('b');
    expect(created[1].play).toHaveBeenCalled();
    expect(created[1].load).toHaveBeenCalledTimes(1);
    expect(created.length).toBe(2);
  });
});

// ── audit #10: `playing` must mirror ACTUAL play() success, never assume it ──

describe('audit #10 — play() rejection / supersession', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    created = [];
    function AudioMock(this: unknown) {
      const el = new FakeAudioElement();
      created.push(el);
      return el;
    }
    vi.stubGlobal('Audio', AudioMock as unknown as typeof Audio);
  });

  it('a rejected play() leaves playing=false (autoplay-blocked UI stays paused)', async () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1')]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    expect(player.playing.value).toBe(true);

    player.pause();
    created[0].play = vi.fn(async () => {
      throw new Error('NotAllowedError: autoplay blocked');
    });

    await player.play(player.queue.value[0]); // resume path, now blocked
    expect(player.playing.value).toBe(false);
  });

  it('a play intent superseded by pause() cannot resurrect playing when it late resolves', async () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', '/media/a/stream?sig=1')]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    player.pause();

    let resolveSlow!: () => void;
    created[0].play = vi.fn(
      () =>
        new Promise<void>((res) => {
          resolveSlow = res;
        }),
    );

    const pending = player.play(); // resume intent now in flight…
    player.pause(); // …superseded before it resolves (bumps the generation)
    resolveSlow();
    await pending;

    // Pre-fix the trailing unconditional `playing.value = true` flipped the UI
    // back to playing although the user had just paused.
    expect(player.playing.value).toBe(false);
    expect(created[0].paused).toBe(true);
  });
});

// ── S-ui-player-03: live volume/mute/repeat + generation-guarded transitions ──

describe('useMusicPlayer — controls & transitions (S-ui-player-03)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    created = [];
    function AudioMock(this: unknown) {
      const el = new FakeAudioElement();
      created.push(el);
      return el;
    }
    vi.stubGlobal('Audio', AudioMock as unknown as typeof Audio);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const A = '/media/a/stream?sig=1';
  const B = '/media/b/stream?sig=2';
  const C = '/media/c/stream?sig=3';

  it('exposes live volume/mute/repeat refs with honest defaults', () => {
    const player = makePlayer();
    expect(player.volume.value).toBe(0.8);
    expect(player.muted.value).toBe(false);
    expect(player.repeatMode.value).toBe('off');
  });

  it('setVolume() clamps and applies the level to every live element', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = true;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    expect(created.length).toBe(2); // active + preloaded idle — both live

    player.setVolume(0.4);
    expect(player.volume.value).toBe(0.4);
    expect(created[0].volume).toBe(0.4);
    expect(created[1].volume).toBe(0.4);

    player.setVolume(5);
    expect(player.volume.value).toBe(1);
    player.setVolume(-2);
    expect(player.volume.value).toBe(0);
    expect(created[0].volume).toBe(0);
    expect(created[1].volume).toBe(0);
  });

  it('toggleMute() silences both live elements and restores the level on unmute', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = true;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();

    player.setVolume(0.4);
    player.toggleMute();
    expect(player.muted.value).toBe(true);
    expect(created[0].volume).toBe(0);
    expect(created[1].volume).toBe(0);

    player.toggleMute();
    expect(player.muted.value).toBe(false);
    expect(created[0].volume).toBe(0.4);
    expect(created[1].volume).toBe(0.4);
    expect(player.volume.value).toBe(0.4); // the level was never lost
  });

  it('a fresh playback starts at the stored level, not full scale', async () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', A)]);
    player.setVolume(0.25);
    await player.play(player.queue.value[0]);
    await flushPromises();
    expect(created[0].volume).toBe(0.25);
  });

  it('mute before play keeps the element silent; unmuting restores the level', async () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', A)]);
    player.setVolume(0.3);
    player.toggleMute();
    await player.play(player.queue.value[0]);
    await flushPromises();
    expect(created[0].volume).toBe(0);
    player.toggleMute();
    expect(created[0].volume).toBe(0.3);
  });

  it('crossfade ramps scale with the level and settle at it (not at 1)', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;
    vi.useFakeTimers();

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    player.setVolume(0.5);
    await player.play(player.queue.value[0]);
    await flushPromises();

    await player.next();
    await flushPromises();
    expect(player.crossfading.value).toBe(true);

    vi.advanceTimersByTime(2500); // halfway (20 steps × 250 ms)
    expect(created[0].volume).toBeCloseTo(0.25); // 0.5 × (1 − 0.5)
    expect(created[1].volume).toBeCloseTo(0.25); // 0.5 × 0.5

    vi.advanceTimersByTime(2500); // completes the ramp
    expect(player.crossfading.value).toBe(false);
    expect(player.currentTrack.value?.id).toBe('b');
    expect(created[1].volume).toBeCloseTo(0.5); // active side sits at the level
    expect(created[0].volume).toBeCloseTo(0.5); // settled side too (was pinned 1)
    expect(created[0].pause).toHaveBeenCalled();
  });

  it('seek() during a crossfade targets the logical (fade-in) element — thumb does not snap back (ui-player-024)', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;
    vi.useFakeTimers();

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();

    await player.next();
    await flushPromises();
    expect(player.crossfading.value).toBe(true);
    // Mid-fade the ACTIVE slot still holds the outgoing element (a) — the swap
    // happens only when the ramp completes — while `onTimeUpdate` follows the
    // INCOMING (idle-slot) element (b) as the logical current track.
    const outgoing = created[0];
    const incoming = created[1];

    // Pre-fix, seek() wrote `activeEl().currentTime` unconditionally — the
    // DYING outgoing element — so the position ref and the element the display
    // follows disagreed, and the next fade-in timeupdate rubber-banded the
    // thumb back to the incoming track's old position.
    player.seek(30);
    expect(incoming.currentTime).toBe(30); // the logical element received the seek
    expect(outgoing.currentTime).toBe(0);  // the dying element was NOT written
    expect(player.position.value).toBe(30);

    // The thumb does not snap back: the next fade-in timeupdate — the very
    // element `onTimeUpdate` tracks mid-fade — carries the seeked position.
    fire(incoming, 'timeupdate');
    expect(player.position.value).toBe(30);

    player.dispose(); // clear the fade interval
  });

  it('pause() during a crossfade silences BOTH elements — no audible ghost', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;
    vi.useFakeTimers();

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    await player.next();
    await flushPromises();
    expect(created[1].play).toHaveBeenCalled(); // fade-in is live

    player.pause();
    expect(created[0].pause).toHaveBeenCalled(); // outgoing
    expect(created[1].pause).toHaveBeenCalled(); // incoming — the old ghost
    expect(player.crossfading.value).toBe(false);
    expect(player.playing.value).toBe(false);

    // The retired interval must never write volumes again.
    const ghostVolume = created[1].volume;
    vi.advanceTimersByTime(5000);
    expect(created[1].volume).toBe(ghostVolume);
    expect(player.crossfading.value).toBe(false);
  });

  it('loadTracks() / stop() during a crossfade silence the fade-in too', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    await player.next();
    await flushPromises();

    player.loadTracks([]);
    expect(created[0].pause).toHaveBeenCalled();
    expect(created[1].pause).toHaveBeenCalled(); // (finding 005) the ghost side
    expect(player.crossfading.value).toBe(false);
    expect(player.loading.value).toBe(false); // retired intent must not strand the spinner
    player.dispose();

    const player2 = makePlayer();
    created = [];
    player2.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player2.play(player2.queue.value[0]);
    await flushPromises();
    await player2.next();
    await flushPromises();
    player2.stop();
    expect(created[1].pause).toHaveBeenCalled();
    expect(created[1].src).toBe('');
    player2.dispose();
  });

  it('a late-resolving play intent that was superseded cannot write state (generation guard)', async () => {
    // Track b resolves via a DEFERRED fetch — the play intent hangs mid-await
    // while a newer intent (loadTracks) retires it.
    let resolveFetch!: (r: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((res) => {
            resolveFetch = res;
          }),
      ),
    );
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = false;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', null)]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    expect(player.currentTrack.value?.id).toBe('a');

    const pendingPlay = player.play(player.queue.value[1]); // stuck on the fetch
    player.loadTracks([mkTrack('a', A)]); // supersedes it mid-await
    resolveFetch(
      jsonResponse({
        track: { id: 'b', name: 'B', duration_secs: 100, track_number: 2, stream_url: B },
      }),
    );
    await pendingPlay;
    await flushPromises();

    // Pre-fix the stale intent wrote src + currentTrack + playing onto the
    // retired run: the queue pointer and the element must stay as loadTracks
    // left them, and nothing may auto-start.
    expect(player.currentTrack.value).toBeNull();
    expect(created[0].src).not.toContain('media/b');
    expect(created.length).toBe(1);
    expect(player.playing.value).toBe(false);
  });

  it('a crossfade interval self-cancels once a newer generation supersedes it', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;
    vi.useFakeTimers();

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    await player.next();
    await flushPromises();
    expect(player.crossfading.value).toBe(true);

    // A newer generation WITHOUT an explicit fade teardown: resume the current
    // (already-advanced) track bumps the token, retiring the ramp.
    await player.play(player.queue.value[1]);
    await flushPromises();

    vi.advanceTimersByTime(1000); // the stale ramp ticks — its first must cancel
    expect(player.crossfading.value).toBe(false);
    expect(created[1].volume).toBe(0); // no ramp writes after the cancel
    expect(created[1].pause).toHaveBeenCalled(); // cancel-and-pause-BOTH (finding 005)
  });

  it('a new track selection during a crossfade silences the old fade-in', async () => {
    const prefs = usePreferencesStore();
    prefs.crossfadeDuration = 5;
    prefs.gaplessEnabled = false;
    vi.useFakeTimers();

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();
    await player.next();
    await flushPromises();
    expect(player.crossfading.value).toBe(true);
    expect(created[1].play).toHaveBeenCalled(); // the fade-in is live

    // Mid-fade, the user picks track a again (current is b → hard-switch).
    await player.play(player.queue.value[0]);
    await flushPromises();

    expect(created[1].pause).toHaveBeenCalled(); // (finding 005) no ghost behind the switch
    expect(player.crossfading.value).toBe(false);
    expect(player.currentTrack.value?.id).toBe('a');
    expect(created[0].play).toHaveBeenCalledTimes(2);
  });

  it('repeat one replays the current track at the boundary (no crossfade, no advance)', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = false;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[0]);
    await flushPromises();

    player.setRepeatMode('one');
    expect(player.repeatMode.value).toBe('one');

    // Near-end timeupdate must NOT start a crossfade under repeat-one.
    prefs.crossfadeDuration = 5;
    created[0].currentTime = 98;
    fire(created[0], 'timeupdate');
    expect(player.crossfading.value).toBe(false);
    expect(created.length).toBe(1);

    created[0].currentTime = 100;
    fire(created[0], 'ended');
    await flushPromises();
    expect(created[0].currentTime).toBe(0);
    expect(created[0].play).toHaveBeenCalledTimes(2); // initial + replay
    expect(player.currentTrack.value?.id).toBe('a');
    expect(player.currentIndex.value).toBe(0);
    expect(player.playing.value).toBe(true);
  });

  it('repeat all wraps to the top when the last track ends', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = false;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[1]); // start on the LAST track
    await flushPromises();
    expect(player.currentIndex.value).toBe(1);

    player.setRepeatMode('all');
    fire(created[0], 'ended');
    await flushPromises();

    // Pre-fix: end of queue → playing=false. Repeat-all must wrap instead.
    expect(player.currentTrack.value?.id).toBe('a');
    expect(player.currentIndex.value).toBe(0);
    expect(player.playing.value).toBe(true);
  });

  it('repeat off stops at the end of the queue (regression pin)', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = false;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);
    await player.play(player.queue.value[1]);
    await flushPromises();

    fire(created[0], 'ended');
    expect(player.playing.value).toBe(false);
    expect(player.currentTrack.value?.id).toBe('b'); // unchanged
  });

  it('removeTrack() drops queued items and advances when the CURRENT one goes', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = false;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B), mkTrack('c', C)]);
    await player.play(player.queue.value[1]); // playing b
    await flushPromises();

    player.removeTrack('a'); // not current — just shrinks + shifts the pointer
    expect(player.queue.value.map((t) => t.id)).toEqual(['b', 'c']);
    expect(player.currentIndex.value).toBe(0);
    expect(created[0].play).toHaveBeenCalledTimes(1); // playback untouched
    expect(player.currentTrack.value?.id).toBe('b');

    player.removeTrack('b'); // current — retire + advance into the freed slot
    await flushPromises();
    expect(created[0].pause).toHaveBeenCalled();
    expect(player.queue.value.map((t) => t.id)).toEqual(['c']);
    expect(player.currentTrack.value?.id).toBe('c');
    expect(player.playing.value).toBe(true);

    player.removeTrack('nope'); // unknown id — no-op
    expect(player.queue.value).toHaveLength(1);

    player.removeTrack('c'); // empties the queue — full stop
    await flushPromises();
    expect(player.currentTrack.value).toBeNull();
    expect(player.currentIndex.value).toBe(-1);
    expect(player.playing.value).toBe(false);
    expect(player.queue.value).toHaveLength(0);
  });

  // ── S-player-045 / ui-player-083: reorder is queue state, so it lives here ──

  it('moveTrack() reorders the queue and leaves playback alone', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = false;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B), mkTrack('c', C)]);
    await player.play(player.queue.value[1]); // playing b
    await flushPromises();
    const playCalls = created[0].play.mock.calls.length;

    player.moveTrack('c', -1); // c swaps places with the current track
    expect(player.queue.value.map((t) => t.id)).toEqual(['a', 'c', 'b']);
    // currentIndex names a SLOT, and the move put b one slot later — the pointer
    // must follow the track, not stay where it was.
    expect(player.currentIndex.value).toBe(2);
    expect(player.currentTrack.value?.id).toBe('b');
    expect(created[0].play).toHaveBeenCalledTimes(playCalls); // no restart
    expect(created[0].pause).not.toHaveBeenCalled(); // no retirement either
  });

  it('moveTrack() keeps a moved-away current track pointed at itself', async () => {
    const prefs = usePreferencesStore();
    prefs.gaplessEnabled = false;
    prefs.crossfadeDuration = 0;

    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B), mkTrack('c', C)]);
    await player.play(player.queue.value[0]); // playing a
    await flushPromises();

    player.moveTrack('a', 1); // the current track moves down the queue
    expect(player.queue.value.map((t) => t.id)).toEqual(['b', 'a', 'c']);
    expect(player.currentIndex.value).toBe(1);
    expect(player.currentTrack.value?.id).toBe('a');
    expect(player.playing.value).toBe(true);
  });

  it('moveTrack() clamps at the queue edges and ignores unknown ids', () => {
    const player = makePlayer();
    player.loadTracks([mkTrack('a', A), mkTrack('b', B)]);

    player.moveTrack('a', -1); // already first
    expect(player.queue.value.map((t) => t.id)).toEqual(['a', 'b']);
    player.moveTrack('b', 1); // already last
    expect(player.queue.value.map((t) => t.id)).toEqual(['a', 'b']);
    player.moveTrack('nope', 1); // unknown id
    expect(player.queue.value).toHaveLength(2);
    player.moveTrack('a', 0); // a no-op delta must not touch the list
    expect(player.queue.value.map((t) => t.id)).toEqual(['a', 'b']);
  });
});
