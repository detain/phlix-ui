/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { usePlayerStore, RESUME_MIN_SECONDS, RESUME_MAX_ENTRIES, RESUME_LOCAL_LIVE_WINDOW_MS } from './usePlayerStore';
import { usePreferencesStore } from './usePreferencesStore';
import { useAuthStore } from './useAuthStore';
import type { MediaItem } from '../types/media-item';

function media(id: string, over: Partial<MediaItem> = {}): MediaItem {
  return {
    id,
    name: `Movie ${id}`,
    type: 'movie',
    poster_url: `https://x/${id}.jpg`,
    genres: ['Sci-Fi'],
    year: 2024,
    rating: 'PG-13',
    runtime: 120,
    overview: null,
    actors: [],
    director: 'D',
    created_at: null,
    updated_at: null,
    ...over,
  };
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn((q: string) => ({
    matches: false, media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  })));
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('usePlayerStore — transport + seeding', () => {
  it('seeds volume/quality/subtitle from preferences', () => {
    const prefs = usePreferencesStore();
    prefs.defaultVolume = 0.4;
    prefs.defaultQuality = '1080p';
    prefs.defaultSubtitleLang = 'en';
    const p = usePlayerStore();
    p.seedFromPreferences();
    expect(p.volume).toBe(0.4);
    expect(p.quality).toBe('1080p');
    expect(p.subtitleLang).toBe('en');
  });

  it('setCurrent resets transport + setVolume clamps and unmutes', () => {
    const p = usePlayerStore();
    p.position = 50; p.duration = 100;
    p.setCurrent(media('a'));
    expect(p.current?.id).toBe('a');
    expect(p.position).toBe(0);
    p.muted = true;
    p.setVolume(1.5);
    expect(p.volume).toBe(1);
    expect(p.muted).toBe(false);
    p.setVolume(-1);
    expect(p.volume).toBe(0);
    p.toggleMute();
    expect(p.muted).toBe(true);
  });

  it('setCurrent seeds duration from the server-probed media.duration (seconds)', () => {
    const p = usePlayerStore();
    p.setCurrent(media('seed', { duration: 7200 }));
    expect(p.duration).toBe(7200);
  });

  it('setCurrent resets duration to 0 when media.duration is absent/invalid', () => {
    const p = usePlayerStore();
    p.duration = 999;
    p.setCurrent(media('a', { duration: null }));
    expect(p.duration).toBe(0);
    p.duration = 999;
    p.setCurrent(media('b', { duration: 0 }));
    expect(p.duration).toBe(0);
    p.duration = 999;
    p.setCurrent(media('c', { duration: Infinity }));
    expect(p.duration).toBe(0);
  });

  it('updateProgress never shrinks a seeded duration but adopts a larger element duration', () => {
    const p = usePlayerStore();
    p.setCurrent(media('seed', { duration: 7200 }));
    // a small/growing element duration (transcode/HLS still loading) must not shrink it
    p.updateProgress(10, 30);
    expect(p.duration).toBe(7200);
    // an element duration LARGER than the seed is adopted (probe was an underestimate)
    p.updateProgress(20, 7300);
    expect(p.duration).toBe(7300);
    // a non-finite element duration is ignored
    p.updateProgress(30, Infinity);
    expect(p.duration).toBe(7300);
  });

  it('updateProgress without a seed adopts the first element duration (no shrink below 0)', () => {
    const p = usePlayerStore();
    p.setCurrent(media('noseed', { duration: null }));
    expect(p.duration).toBe(0);
    // with no seed the FIRST element duration is adopted as-is (original behavior)
    p.updateProgress(5, 30);
    expect(p.duration).toBe(30);
    // thereafter a known length is never shrunk by a smaller element duration
    // (the same no-shrink guard now protects an element-derived total too)
    p.updateProgress(6, 25);
    expect(p.duration).toBe(30);
    // but a larger element duration is still adopted
    p.updateProgress(7, 35);
    expect(p.duration).toBe(35);
  });

  it('progress + play/pause flags', () => {
    const p = usePlayerStore();
    p.updateProgress(30, 120);
    expect(p.progress).toBeCloseTo(0.25);
    p.play();
    expect(p.playing).toBe(true);
    p.pause();
    expect(p.playing).toBe(false);
  });
});

describe('usePlayerStore — command bus (external transport seam)', () => {
  it('seekTo records an absolute seekTo command with a fresh seq', () => {
    const p = usePlayerStore();
    expect(p.lastCommand).toBeNull();
    p.seekTo(30);
    expect(p.lastCommand).toEqual({ type: 'seekTo', value: 30, seq: expect.any(Number) });
    expect(p.lastCommand?.type).toBe('seekTo');
    expect(p.lastCommand?.value).toBe(30);
  });

  it('seekBy records a relative seekBy command', () => {
    const p = usePlayerStore();
    p.seekBy(10);
    expect(p.lastCommand?.type).toBe('seekBy');
    expect(p.lastCommand?.value).toBe(10);
  });

  it('seq strictly increments across calls (identical successive commands differ)', () => {
    const p = usePlayerStore();
    p.seekBy(10);
    const first = p.lastCommand!.seq;
    p.seekBy(10); // same type+value, must still re-trigger
    const second = p.lastCommand!.seq;
    expect(second).toBeGreaterThan(first);
    p.seekTo(5);
    expect(p.lastCommand!.seq).toBeGreaterThan(second);
  });

  it('playLocalFile sets current + streamUrl and clears the queue', () => {
    const p = usePlayerStore();
    p.setQueue([media('q1'), media('q2')]);
    p.playLocalFile('file:///movies/My%20Film.mkv');
    // S-ui-player-18: the synthetic id is per-file unique, no longer the shared 'local'
    expect(p.current?.id).not.toBe('local');
    expect(p.current?.id.startsWith('local-')).toBe(true);
    expect(p.current?.name).toBe('My Film.mkv'); // url basename, decoded
    expect(p.current?.type).toBe('movie');
    expect(p.streamUrl).toBe('file:///movies/My%20Film.mkv');
    expect(p.position).toBe(0);
    expect(p.queue).toEqual([]);
  });

  it('playLocalFile honours a provided title/meta override', () => {
    const p = usePlayerStore();
    p.playLocalFile('http://x/clip.mp4', { name: 'Custom Title' });
    expect(p.current?.name).toBe('Custom Title');
    expect(p.streamUrl).toBe('http://x/clip.mp4');
  });
});

describe('usePlayerStore — resume map', () => {
  it('saves a resume position only inside the 30s–95% band', () => {
    const p = usePlayerStore();
    p.saveResume('a', RESUME_MIN_SECONDS - 1, 120); // too early
    expect(p.resumePositionFor('a')).toBeNull();
    p.saveResume('a', 60, 120); // in band
    expect(p.resumePositionFor('a')).toBe(60);
    p.saveResume('a', 119, 120); // > 95% → finished, cleared
    expect(p.resumePositionFor('a')).toBeNull();
  });

  it('inResumeBand boundary logic', () => {
    const p = usePlayerStore();
    expect(p.inResumeBand(31, 120)).toBe(true);
    expect(p.inResumeBand(30, 120)).toBe(false); // not strictly >30
    expect(p.inResumeBand(114, 120)).toBe(false); // == 95%
    expect(p.inResumeBand(50, 0)).toBe(false); // unknown duration
  });

  it('updateProgress records resume for the current media; clearResume removes it', () => {
    const p = usePlayerStore();
    p.setCurrent(media('b'));
    p.updateProgress(70, 120);
    expect(p.resumePositionFor('b')).toBe(70);
    p.clearResume('b');
    expect(p.resumePositionFor('b')).toBeNull();
  });

  it('persists the resume map (throttled) and reloads it', () => {
    vi.useFakeTimers();
    const p = usePlayerStore();
    p.setCurrent(media('c'));
    p.updateProgress(80, 120); // first write is immediate (lastPersist=0)
    expect(JSON.parse(localStorage.getItem('phlix.resume')!).c).toBe(80);
    // a fresh store reloads from storage
    setActivePinia(createPinia());
    const p2 = usePlayerStore();
    expect(p2.resumePositionFor('c')).toBe(80);
  });

  it('pause forces an immediate persist', () => {
    const p = usePlayerStore();
    p.setCurrent(media('d'));
    p.position = 65; p.duration = 120;
    p.pause();
    expect(JSON.parse(localStorage.getItem('phlix.resume')!).d).toBe(65);
  });
});

describe('usePlayerStore — queue + mini-player', () => {
  it('setQueue/enqueue/upNext/next advance the queue', () => {
    const p = usePlayerStore();
    p.setQueue([media('q1'), media('q2')]);
    expect(p.upNext?.id).toBe('q1');
    const n = p.next();
    expect(n?.id).toBe('q1');
    expect(p.current?.id).toBe('q1');
    expect(p.upNext?.id).toBe('q2');
    p.enqueue(media('q3'));
    expect(p.queue.map((m) => m.id)).toEqual(['q2', 'q3']);
    p.next(); p.next();
    expect(p.next()).toBeNull(); // empty
  });

  it('mini-player show/hide + closePlayer clears + persists resume', () => {
    const p = usePlayerStore();
    p.setCurrent(media('e'));
    p.updateProgress(50, 120);
    p.showMiniPlayer();
    expect(p.miniPlayer).toBe(true);
    p.hideMiniPlayer();
    expect(p.miniPlayer).toBe(false);
    p.closePlayer();
    expect(p.current).toBeNull();
    expect(p.playing).toBe(false);
    expect(JSON.parse(localStorage.getItem('phlix.resume')!).e).toBe(50);
  });

  it('setCurrent stores the streamUrl (so a mini-player can continue it) and closePlayer clears it', () => {
    const p = usePlayerStore();
    p.setCurrent(media('e'), { streamUrl: 'http://x/e/stream' });
    expect(p.streamUrl).toBe('http://x/e/stream');
    // a setCurrent without a streamUrl leaves the existing one untouched
    p.setCurrent(media('e'), { resetPosition: false });
    expect(p.streamUrl).toBe('http://x/e/stream');
    p.closePlayer();
    expect(p.streamUrl).toBe('');
  });

  it('setCurrent on a DIFFERENT media id clears the stale streamUrl + hlsMasterUrl (phlix-ui-player-002/003)', () => {
    // Red-first (003): an advance to a new item through the failed/absent
    // resolver path used to leave the PREVIOUS item's URLs on the store —
    // next() then handed current forward with a stale hlsMasterUrl (and, on
    // the bare setCurrent path, a stale streamUrl) bleeding into the next
    // session. The single-src-owner law: media-id change invalidates both.
    const p = usePlayerStore();
    p.setCurrent(media('e1'), { streamUrl: 'http://x/e1/stream' });
    p.hlsMasterUrl = 'http://h:8096/hls/job-1/master.m3u8';
    p.setCurrent(media('e2')); // no opts at all — the retention hazard
    expect(p.current?.id).toBe('e2');
    expect(p.streamUrl).toBe(''); // not the stale e1 URL
    expect(p.hlsMasterUrl).toBe(''); // not the previous item's master
  });

  it('setCurrent on the SAME media id preserves streamUrl + hlsMasterUrl (in-place re-set)', () => {
    // The other half of the law: an in-place re-set (Player.vue keeps the
    // dock/live-session state warm across props churn for the same item) must
    // NOT blank a URL the host deliberately omitted from opts.
    const p = usePlayerStore();
    p.setCurrent(media('e1'), { streamUrl: 'http://x/e1/stream' });
    p.hlsMasterUrl = 'http://h:8096/hls/job-1/master.m3u8';
    p.setCurrent(media('e1'), { resetPosition: false });
    expect(p.streamUrl).toBe('http://x/e1/stream');
    expect(p.hlsMasterUrl).toBe('http://h:8096/hls/job-1/master.m3u8');
  });

  it('an explicit streamUrl on an id change still wins (applied after the clear)', () => {
    // Order of operations: clear-first, opts-second — so next(resolver) keeps
    // threading the fresh URL (its pin above) while the master never survives.
    const p = usePlayerStore();
    p.setCurrent(media('e1'), { streamUrl: 'http://x/e1/stream' });
    p.hlsMasterUrl = 'http://h:8096/hls/job-1/master.m3u8';
    p.setCurrent(media('e2'), { streamUrl: 'http://x/e2/stream' });
    expect(p.streamUrl).toBe('http://x/e2/stream');
    expect(p.hlsMasterUrl).toBe('');
  });

  it('next(resolver) threads a fresh stream URL for the advanced item and resets position', () => {
    const p = usePlayerStore();
    p.setCurrent(media('q1'), { streamUrl: 'http://x/q1/stream' });
    p.updateProgress(40, 120);
    p.setQueue([media('q2')]);
    const n = p.next((m) => `http://x/${m.id}/stream`);
    expect(n?.id).toBe('q2');
    expect(p.streamUrl).toBe('http://x/q2/stream');
    expect(p.position).toBe(0); // setCurrent resets for the new item
  });

  it('next() without a resolver CLEARS the stream URL (never leaves a stale one)', () => {
    const p = usePlayerStore();
    p.setCurrent(media('q1'), { streamUrl: 'http://x/q1/stream' });
    p.setQueue([media('q2')]);
    p.next(); // no resolver
    expect(p.current?.id).toBe('q2');
    expect(p.streamUrl).toBe(''); // not the stale q1 URL
  });

  it('next() on an empty queue returns null and leaves current + streamUrl intact', () => {
    const p = usePlayerStore();
    p.setCurrent(media('q1'), { streamUrl: 'http://x/q1/stream' });
    expect(p.next()).toBeNull();
    expect(p.current?.id).toBe('q1');
    expect(p.streamUrl).toBe('http://x/q1/stream');
  });
});

describe('usePlayerStore — Media Session', () => {
  it('no-ops gracefully when mediaSession is unavailable', () => {
    const p = usePlayerStore();
    expect(() => p.setMediaSessionMetadata(media('a'))).not.toThrow();
    const teardown = p.bindMediaSession({ onPlay: vi.fn() });
    expect(typeof teardown).toBe('function');
    expect(() => teardown()).not.toThrow();
  });

  it('sets metadata + wires handlers when mediaSession exists', () => {
    const setActionHandler = vi.fn();
    const ms: { metadata: unknown; playbackState: string; setActionHandler: typeof setActionHandler } = {
      metadata: null,
      playbackState: 'none',
      setActionHandler,
    };
    vi.stubGlobal('navigator', { mediaSession: ms });
    class MM {
      constructor(public init: unknown) {}
    }
    vi.stubGlobal('MediaMetadata', MM);
    const p = usePlayerStore();
    p.setCurrent(media('a', { name: 'Dune' }));
    expect(ms.metadata).toBeInstanceOf(MM);
    const onPlay = vi.fn();
    const onNext = vi.fn();
    p.bindMediaSession({ onPlay, onNext, onSeek: vi.fn() });
    const actions = setActionHandler.mock.calls.map((c) => c[0]);
    expect(actions).toContain('play');
    expect(actions).toContain('nexttrack');
    expect(actions).toContain('seekto');
    p.play();
    expect(ms.playbackState).toBe('playing');
    p.pause();
    expect(ms.playbackState).toBe('paused');
  });

  /** Stub a minimal mediaSession and return the setActionHandler spy plus a
   *  reader that pulls the handler bound for one action out of its call log. */
  function fakeMediaSession(): { setActionHandler: ReturnType<typeof vi.fn>; handlerFor: (action: string) => ((d: never) => void) | null } {
    const setActionHandler = vi.fn();
    vi.stubGlobal('navigator', { mediaSession: { metadata: null, playbackState: 'none', setActionHandler } });
    const handlerFor = (action: string) => {
      const calls = setActionHandler.mock.calls.filter((c) => c[0] === action);
      return (calls[calls.length - 1]?.[1] ?? null) as ((d: never) => void) | null;
    };
    return { setActionHandler, handlerFor };
  }

  it('binds seven seek-capable arms and clears all seven on teardown (S-player-010)', () => {
    const { setActionHandler } = fakeMediaSession();
    const p = usePlayerStore();
    const teardown = p.bindMediaSession({
      onPlay: vi.fn(), onPause: vi.fn(), onNext: vi.fn(), onPrevious: vi.fn(), onSeek: vi.fn(),
    });
    const SEVEN = ['nexttrack', 'pause', 'play', 'previoustrack', 'seekbackward', 'seekforward', 'seekto'];
    // Registration leg: exactly seven distinct actions bound with a handler.
    const registered = [...new Set(
      setActionHandler.mock.calls.filter((c) => c[1] !== null).map((c) => c[0]),
    )].sort();
    expect(registered).toEqual(SEVEN);
    teardown();
    // Teardown leg: the same seven cleared (set to null), nothing else touched.
    const cleared = [...new Set(
      setActionHandler.mock.calls.filter((c) => c[1] === null).map((c) => c[0]),
    )].sort();
    expect(cleared).toEqual(SEVEN);
  });

  it('seekto with only seekDelta seeks position + delta, clamped to the window (S-player-010)', () => {
    const { handlerFor } = fakeMediaSession();
    const p = usePlayerStore();
    const onSeek = vi.fn();
    p.bindMediaSession({ onSeek });
    p.updateProgress(40, 200);
    const seekto = handlerFor('seekto') as (d: { seekTime?: number; seekDelta?: number }) => void;
    seekto({ seekDelta: 10 });
    expect(onSeek).toHaveBeenLastCalledWith(50); // plain delta off live position
    seekto({ seekDelta: 170 });
    expect(onSeek).toHaveBeenLastCalledWith(200); // upper clamp at duration
    seekto({ seekDelta: -60 });
    expect(onSeek).toHaveBeenLastCalledWith(0); // lower clamp at start
    seekto({ seekTime: 10, seekDelta: 5 });
    expect(onSeek).toHaveBeenLastCalledWith(10); // absolute seekTime still wins
  });

  it('seekto with neither seekTime nor seekDelta is a no-op (S-player-010)', () => {
    const { handlerFor } = fakeMediaSession();
    const p = usePlayerStore();
    const onSeek = vi.fn();
    p.bindMediaSession({ onSeek });
    p.updateProgress(40, 200);
    const seekto = handlerFor('seekto') as (d: Record<string, never>) => void;
    seekto({});
    expect(onSeek).not.toHaveBeenCalled();
  });

  it('seekbackward/seekforward skip via seekOffset, defaulting to ±10s, clamped (S-player-010)', () => {
    const { handlerFor } = fakeMediaSession();
    const p = usePlayerStore();
    const onSeek = vi.fn();
    p.bindMediaSession({ onSeek });
    p.updateProgress(40, 200);
    const back = handlerFor('seekbackward') as (d: { seekOffset?: number }) => void;
    const fwd = handlerFor('seekforward') as (d: { seekOffset?: number }) => void;
    back({ seekOffset: -30 });
    expect(onSeek).toHaveBeenLastCalledWith(10); // signed offset honoured
    fwd({ seekOffset: 30 });
    expect(onSeek).toHaveBeenLastCalledWith(70);
    back({});
    expect(onSeek).toHaveBeenLastCalledWith(30); // platform default −10
    fwd({ seekOffset: 500 });
    expect(onSeek).toHaveBeenLastCalledWith(200); // upper clamp
  });

  it('setMediaPositionState pushes duration/position/rate to the OS scrubber', () => {
    const setPositionState = vi.fn();
    vi.stubGlobal('navigator', {
      mediaSession: { metadata: null, playbackState: 'none', setActionHandler: vi.fn(), setPositionState },
    });
    const p = usePlayerStore();
    p.updateProgress(40, 200);
    p.setRate(1.5);
    p.setMediaPositionState();
    expect(setPositionState).toHaveBeenCalledWith({ duration: 200, position: 40, playbackRate: 1.5 });
  });

  it('setMediaPositionState no-ops when the duration is unknown', () => {
    const setPositionState = vi.fn();
    vi.stubGlobal('navigator', {
      mediaSession: { metadata: null, playbackState: 'none', setActionHandler: vi.fn(), setPositionState },
    });
    const p = usePlayerStore();
    p.updateProgress(10, 0); // duration 0 → nothing to report
    p.setMediaPositionState();
    expect(setPositionState).not.toHaveBeenCalled();
  });

  it('closePlayer clears the metadata so a stale lock-screen title never outlives playback', () => {
    const ms: { metadata: unknown; playbackState: string; setActionHandler: ReturnType<typeof vi.fn> } = {
      metadata: null,
      playbackState: 'none',
      setActionHandler: vi.fn(),
    };
    vi.stubGlobal('navigator', { mediaSession: ms });
    class MM {
      constructor(public init: unknown) {}
    }
    vi.stubGlobal('MediaMetadata', MM);
    const p = usePlayerStore();
    p.setCurrent(media('a', { name: 'Dune' }));
    expect(ms.metadata).toBeInstanceOf(MM); // metadata rides the item into the OS layer…
    p.closePlayer();
    expect(ms.metadata).toBeNull(); // …and must die with the session (player-047)
  });
});

describe('usePlayerStore — setRate normalization (S-ui-player-26)', () => {
  it('clamps out-of-range rates onto the 0.25–4 window (the setVolume clamp idiom)', () => {
    const p = usePlayerStore();
    p.setRate(0.1);
    expect(p.rate).toBe(0.25);
    p.setRate(8);
    expect(p.rate).toBe(4);
    p.setRate(1.5);
    expect(p.rate).toBe(1.5); // in-window values pass through verbatim
  });

  it('refuses NaN/±Infinity and holds the last good rate (the setVolume refuse idiom)', () => {
    const p = usePlayerStore();
    p.setRate(2);
    p.setRate(Number.NaN);
    expect(p.rate).toBe(2);
    p.setRate(Number.POSITIVE_INFINITY);
    expect(p.rate).toBe(2);
    p.setRate(Number.NEGATIVE_INFINITY);
    expect(p.rate).toBe(2);
  });
});

describe('usePlayerStore — mergeServerResume (cross-device read sync)', () => {
  it('fills gaps from the server map but never overwrites a local position', () => {
    const p = usePlayerStore();
    p.saveResume('local-1', 120, 600); // a local position from this device
    expect(p.resumePositionFor('local-1')).toBe(120);

    p.mergeServerResume({ 'local-1': 999, 'server-1': 300 });

    expect(p.resumePositionFor('local-1')).toBe(120); // local wins
    expect(p.resumePositionFor('server-1')).toBe(300); // server fills the gap
  });

  it('ignores non-positive server positions', () => {
    const p = usePlayerStore();
    p.mergeServerResume({ a: 0, b: -5, c: 42 });
    expect(p.resumePositionFor('a')).toBeNull();
    expect(p.resumePositionFor('b')).toBeNull();
    expect(p.resumePositionFor('c')).toBe(42);
  });

  it('persists the merged positions to localStorage', () => {
    const p = usePlayerStore();
    p.mergeServerResume({ x: 77 });
    expect(JSON.parse(localStorage.getItem('phlix.resume') ?? '{}')).toEqual({ x: 77 });
  });
});

describe('usePlayerStore — bounded resume map (LRU + quota retry)', () => {
  // saveResume uses Date.now() to stamp last-touched; advance a fake clock so each
  // write has a strictly increasing timestamp (and thus a deterministic LRU order).
  function saveSequential(p: ReturnType<typeof usePlayerStore>, ids: string[]): void {
    vi.useFakeTimers();
    let t = 1_700_000_000_000;
    for (const id of ids) {
      vi.setSystemTime(t);
      p.saveResume(id, 60, 120); // in-band → recorded + touched
      t += 1000;
    }
    // saveResume persists THROTTLED; flush the pending write so storage reflects the
    // final bounded map (a forced clearResume of an absent id triggers persist(true)).
    p.clearResume('__flush__');
    vi.useRealTimers();
  }

  it('caps the resume map at RESUME_MAX_ENTRIES, retaining the most-recently-touched ids', () => {
    const p = usePlayerStore();
    const total = RESUME_MAX_ENTRIES + 5; // write 5 over the cap
    const ids = Array.from({ length: total }, (_, i) => `m${i}`);
    saveSequential(p, ids);

    expect(Object.keys(p.resumeMap).length).toBe(RESUME_MAX_ENTRIES);
    // the 5 OLDEST ids (m0..m4) are evicted
    for (let i = 0; i < 5; i++) expect(p.resumePositionFor(`m${i}`)).toBeNull();
    // the cap most-recently-touched ids survive (m5..m{total-1})
    for (let i = 5; i < total; i++) expect(p.resumePositionFor(`m${i}`)).toBe(60);
  });

  it('persists exactly the cap most-recently-touched ids (a fresh store reloads them)', () => {
    const p = usePlayerStore();
    const total = RESUME_MAX_ENTRIES + 3;
    const ids = Array.from({ length: total }, (_, i) => `k${i}`);
    saveSequential(p, ids);

    const persisted = JSON.parse(localStorage.getItem('phlix.resume')!) as Record<string, number>;
    expect(Object.keys(persisted).length).toBe(RESUME_MAX_ENTRIES);
    expect(persisted.k0).toBeUndefined(); // oldest evicted from storage too

    setActivePinia(createPinia());
    const p2 = usePlayerStore();
    expect(Object.keys(p2.resumeMap).length).toBe(RESUME_MAX_ENTRIES);
    expect(p2.resumePositionFor('k0')).toBeNull();
    expect(p2.resumePositionFor(`k${total - 1}`)).toBe(60);
  });

  it('re-touching an old id keeps it from being evicted at the cap', () => {
    const p = usePlayerStore();
    vi.useFakeTimers();
    let t = 1_700_000_000_000;
    // Fill exactly to the cap.
    for (let i = 0; i < RESUME_MAX_ENTRIES; i++) {
      vi.setSystemTime(t);
      p.saveResume(`f${i}`, 60, 120);
      t += 1000;
    }
    // Re-touch the OLDEST (f0) so it becomes the most-recently-touched.
    vi.setSystemTime(t);
    p.saveResume('f0', 90, 120);
    t += 1000;
    // One new id pushes over the cap — f1 (now the oldest) should be evicted, NOT f0.
    vi.setSystemTime(t);
    p.saveResume('new', 60, 120);
    vi.useRealTimers();

    expect(Object.keys(p.resumeMap).length).toBe(RESUME_MAX_ENTRIES);
    expect(p.resumePositionFor('f0')).toBe(90); // survived (re-touched)
    expect(p.resumePositionFor('f1')).toBeNull(); // evicted (now oldest)
    expect(p.resumePositionFor('new')).toBe(60);
  });

  it('mergeServerResume respects the cap (evicting oldest local entries)', () => {
    const p = usePlayerStore();
    // Seed the cap with local entries first.
    const ids = Array.from({ length: RESUME_MAX_ENTRIES }, (_, i) => `g${i}`);
    saveSequential(p, ids);
    expect(Object.keys(p.resumeMap).length).toBe(RESUME_MAX_ENTRIES);

    // Merge 3 new server ids — total would be cap+3, must evict back to the cap.
    p.mergeServerResume({ s0: 100, s1: 200, s2: 300 });

    expect(Object.keys(p.resumeMap).length).toBe(RESUME_MAX_ENTRIES);
    // the 3 freshly-merged (most-recently-touched) ids are retained …
    expect(p.resumePositionFor('s0')).toBe(100);
    expect(p.resumePositionFor('s1')).toBe(200);
    expect(p.resumePositionFor('s2')).toBe(300);
    // … at the expense of the 3 oldest local entries (g0..g2)
    expect(p.resumePositionFor('g0')).toBeNull();
    expect(p.resumePositionFor('g1')).toBeNull();
    expect(p.resumePositionFor('g2')).toBeNull();
  });

  it('persists a companion phlix.resume.touched map and reloads it (LRU survives reload)', () => {
    const p = usePlayerStore();
    saveSequential(p, ['t-old', 't-new']);
    const touched = JSON.parse(localStorage.getItem('phlix.resume.touched')!) as Record<string, number>;
    expect(touched['t-old']).toBeLessThan(touched['t-new']);

    // After reload + filling to the cap, the previously-OLDER id evicts first.
    setActivePinia(createPinia());
    const p2 = usePlayerStore();
    vi.useFakeTimers();
    let t = 1_700_000_500_000;
    for (let i = 0; i < RESUME_MAX_ENTRIES - 1; i++) {
      vi.setSystemTime(t);
      p2.saveResume(`r${i}`, 60, 120); // pushes total to cap+1 → one eviction
      t += 1000;
    }
    vi.useRealTimers();
    expect(Object.keys(p2.resumeMap).length).toBe(RESUME_MAX_ENTRIES);
    expect(p2.resumePositionFor('t-old')).toBeNull(); // evicted first (older touch)
    expect(p2.resumePositionFor('t-new')).toBe(60); // survived
  });

  it('a QuotaExceededError on persist triggers eviction + retry and never throws', () => {
    const p = usePlayerStore();
    // Fill the map (well under the cap so the cap-eviction path is NOT the trigger).
    vi.useFakeTimers();
    let t = 1_700_000_000_000;
    for (let i = 0; i < 50; i++) {
      vi.setSystemTime(t);
      p.saveResume(`q${i}`, 60, 120);
      t += 1000;
    }
    vi.useRealTimers();
    expect(Object.keys(p.resumeMap).length).toBe(50);

    // Make setItem throw once (quota), then succeed on the retry write.
    const real = Storage.prototype.setItem;
    let calls = 0;
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      calls += 1;
      if (calls === 1) {
        const err = new DOMException('quota', 'QuotaExceededError');
        throw err;
      }
      return real.call(this, key, value);
    });

    // A forced persist (via clearResume of an absent id → persistResume(true)).
    expect(() => p.clearResume('absent')).not.toThrow();

    // Eviction dropped the oldest ~25% (50 → 37) and the retry persisted them.
    expect(Object.keys(p.resumeMap).length).toBe(37);
    expect(p.resumePositionFor('q0')).toBeNull(); // oldest dropped by quota eviction
    expect(p.resumePositionFor('q49')).toBe(60); // newest retained
    const persisted = JSON.parse(localStorage.getItem('phlix.resume')!) as Record<string, number>;
    expect(Object.keys(persisted).length).toBe(37);
    expect(calls).toBeGreaterThanOrEqual(2); // initial failed write + retry

    spy.mockRestore();
  });

  it('a persistent QuotaExceededError is swallowed (retry also fails, no throw)', () => {
    const p = usePlayerStore();
    p.saveResume('z', 60, 120);
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError');
    });
    expect(() => p.clearResume('z')).not.toThrow();
    spy.mockRestore();
  });
});

describe('audit #14 — corrupt resume blob cannot poison the store', () => {
  it('survives a stored "null" payload and still writes/resumes', () => {
    // JSON.parse("null") is null — the old readResumeMap returned it verbatim,
    // so resumeMap.value became null and the next saveResume threw
    // "Cannot set properties of null". Mirror readTouchedMap's object guard.
    localStorage.setItem('phlix.resume', 'null');
    const p = usePlayerStore();
    expect(() => p.saveResume('z', 60, 120)).not.toThrow();
    expect(p.resumePositionFor('z')).toBe(60);
  });

  it('survives a stored scalar payload ("42") the same way', () => {
    localStorage.setItem('phlix.resume', '42');
    const p = usePlayerStore();
    expect(() => p.saveResume('y', 60, 120)).not.toThrow();
    expect(p.resumePositionFor('y')).toBe(60);
  });

  it('refuses a stored ARRAY payload in both the resume and touched maps (phlix-ui-player-051)', () => {
    // JSON.parse("[7,8,9]") is an OBJECT, and the bare `typeof parsed === 'object'`
    // guard let it through: the resume map became the array itself, so
    // resumePositionFor('0') read a numeric-index "position" (7) and every later
    // index/touched bookkeeping corrupted the state. Arrays must be refused
    // exactly like the null/scalar payloads audit #14 pinned.
    localStorage.setItem('phlix.resume', JSON.stringify([7, 8, 9]));
    localStorage.setItem('phlix.resume.touched', JSON.stringify([5, 6]));
    const p = usePlayerStore();
    expect(p.resumeMap).toEqual({});
    expect(p.resumePositionFor('0')).toBeNull();
    expect(() => p.saveResume('z', 60, 120)).not.toThrow(); // state never poisoned → writes stay clean
    expect(p.resumePositionFor('z')).toBe(60);

    // Companion pin: a corrupt touched store must not poison a VALID resume map —
    // rejection is per-map, not all-or-nothing (green pre-change too; the teeth
    // are on the array-resume assertions above).
    localStorage.clear();
    localStorage.setItem('phlix.resume', JSON.stringify({ a: 60 }));
    localStorage.setItem('phlix.resume.touched', JSON.stringify([5, 6]));
    setActivePinia(createPinia());
    const q = usePlayerStore();
    expect(q.resumeMap).toEqual({ a: 60 });
    expect(q.resumePositionFor('a')).toBe(60);
  });
});

describe('ui-min2w — a corrupted volume can never poison the player store', () => {
  // Volume twin of audit #14's resume-blob law and of setCurrent's duration
  // guard (:267): Math.min/max PROPAGATE NaN, so the 0-1 clamp alone cannot
  // stop a non-finite value. A poisoned `volume` reaches <video>.volume raw
  // (Player.vue :1301/:1496) where real browsers throw IndexSizeError, and
  // VolumeControl's watch persists it back to prefs.
  it('setVolume refuses NaN — the previous volume survives', () => {
    const p = usePlayerStore();
    p.setVolume(0.4);
    p.setVolume(NaN);
    expect(p.volume).toBe(0.4);
  });

  it('setVolume refuses ±Infinity (same Number.isFinite law)', () => {
    const p = usePlayerStore();
    p.setVolume(0.4);
    p.setVolume(Infinity);
    expect(p.volume).toBe(0.4);
    p.setVolume(-Infinity);
    expect(p.volume).toBe(0.4);
  });

  it('the 0-1 clamp law still holds for finite input (pin)', () => {
    const p = usePlayerStore();
    p.setVolume(5);
    expect(p.volume).toBe(1);
    p.setVolume(-2);
    expect(p.volume).toBe(0);
    p.setVolume(0.25);
    expect(p.volume).toBe(0.25);
  });

  it('seedFromPreferences refuses a non-finite persisted defaultVolume', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setVolume(0.25);
    prefs.defaultVolume = NaN; // what a corrupt 'phlix.prefs' blob hydrates verbatim
    p.seedFromPreferences();
    expect(p.volume).toBe(0.25);
  });

  it('seedFromPreferences clamps an out-of-range persisted defaultVolume', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setVolume(0.25);
    prefs.defaultVolume = 5; // readStoredPreferences shallow-spreads the blob verbatim
    p.seedFromPreferences();
    expect(p.volume).toBe(1);
  });

  // ui__webux trio review (Info): the persisted blob is foreign JSON — its
  // defaultVolume can arrive as a string or null even though the store's own
  // type says number. normalizeVolume's `typeof v !== 'number'` branch is the
  // refusal for exactly that shape; these two pins cover the branch the
  // d6420130 NaN/±Infinity pair could not reach (both are typeof number).
  it('seedFromPreferences refuses a STRING persisted defaultVolume', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setVolume(0.25);
    // '0.7' is what a hand-edited localStorage blob or a 0–100-era extension stores.
    prefs.defaultVolume = '0.7' as unknown as number;
    p.seedFromPreferences();
    expect(p.volume).toBe(0.25); // refused whole — never coerced to 0.7, never NaN-poisoned
  });

  it('seedFromPreferences refuses a NULL persisted defaultVolume', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setVolume(0.25);
    prefs.defaultVolume = null as unknown as number; // JSON null from a key-cleared prefs write
    p.seedFromPreferences();
    expect(p.volume).toBe(0.25);
  });

  it('seedFromPreferences still seeds well-formed values (no behavior drift)', () => {
    const prefs = usePreferencesStore();
    prefs.defaultVolume = 0.5;
    const p = usePlayerStore();
    p.setVolume(0.25);
    p.seedFromPreferences();
    expect(p.volume).toBe(0.5);
  });
});

// S-ui-once-16 (r1 Minor): seedFromPreferences' two offset re-seed arms mirror
// the defaultVolume discipline pinned above — the persisted 'phlix.prefs' blob
// is foreign JSON hydrated verbatim, so garbage (NaN, out-of-range, string,
// null) must refuse whole and keep the last good store value; a well-formed
// value re-seeds. One pin per arm, per channel.
describe('usePlayerStore — seedFromPreferences offset re-seed arms (S-ui-once-16)', () => {
  it('refuses a non-finite persisted subtitleOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setSubtitleOffset(0.3);
    prefs.subtitleOffsetSeconds = NaN; // what a corrupt blob hydrates verbatim
    p.seedFromPreferences();
    expect(p.subtitleOffset).toBe(0.3); // refused whole — the last good value stands
  });

  it('clamps an out-of-range persisted subtitleOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setSubtitleOffset(0.3);
    prefs.subtitleOffsetSeconds = 50; // readStoredPreferences shallow-spreads verbatim
    p.seedFromPreferences();
    expect(p.subtitleOffset).toBe(10); // normalizeMediaOffset's ±10 clamp on accept
  });

  it('refuses a STRING persisted subtitleOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setSubtitleOffset(0.3);
    // '1.5' is what a hand-edited localStorage blob stores; the typeof branch refuses it.
    prefs.subtitleOffsetSeconds = '1.5' as unknown as number;
    p.seedFromPreferences();
    expect(p.subtitleOffset).toBe(0.3); // refused — never coerced to 1.5, never poisoned
  });

  it('refuses a NULL persisted subtitleOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setSubtitleOffset(0.3);
    prefs.subtitleOffsetSeconds = null as unknown as number; // JSON null from a key-cleared write
    p.seedFromPreferences();
    expect(p.subtitleOffset).toBe(0.3);
  });

  it('still re-seeds a well-formed subtitleOffsetSeconds (no behavior drift)', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setSubtitleOffset(0.3);
    prefs.subtitleOffsetSeconds = 2.5; // direct hydrate, bypassing the action mirror
    p.seedFromPreferences();
    expect(p.subtitleOffset).toBe(2.5);
  });

  it('refuses a non-finite persisted audioOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setAudioOffset(0.5);
    prefs.audioOffsetSeconds = Infinity;
    p.seedFromPreferences();
    expect(p.audioOffset).toBe(0.5);
  });

  it('clamps an out-of-range persisted audioOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setAudioOffset(0.5);
    prefs.audioOffsetSeconds = -50;
    p.seedFromPreferences();
    expect(p.audioOffset).toBe(-10);
  });

  it('refuses a STRING persisted audioOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setAudioOffset(0.5);
    prefs.audioOffsetSeconds = '0.7' as unknown as number;
    p.seedFromPreferences();
    expect(p.audioOffset).toBe(0.5);
  });

  it('refuses a NULL persisted audioOffsetSeconds', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setAudioOffset(0.5);
    prefs.audioOffsetSeconds = null as unknown as number;
    p.seedFromPreferences();
    expect(p.audioOffset).toBe(0.5);
  });

  it('still re-seeds a well-formed audioOffsetSeconds (no behavior drift)', () => {
    const prefs = usePreferencesStore();
    const p = usePlayerStore();
    p.setAudioOffset(0.5);
    prefs.audioOffsetSeconds = -1.2; // direct hydrate, bypassing the action mirror
    p.seedFromPreferences();
    expect(p.audioOffset).toBe(-1.2);
  });
});

// The two mutes are different state: what the autoplay fallback forces belongs
// to its source; what the user chooses outlives every media change. These pins
// redden if the singleton `muted` stickiness is ever reintroduced.
describe('usePlayerStore — autoplay-forced vs user mute (per-source law)', () => {
  it('setCurrent releases an autoplay-forced mute', () => {
    const p = usePlayerStore();
    p.muteForAutoplay();
    expect(p.muted).toBe(true);
    expect(p.autoplayMuted).toBe(true);
    p.setCurrent(media('next')); // new item loads…
    expect(p.muted).toBe(false); // …at the user's preferred loudness
    expect(p.autoplayMuted).toBe(false);
  });

  it('setCurrent never releases a user mute', () => {
    const p = usePlayerStore();
    p.toggleMute(); // explicit user mute on item 1
    p.setCurrent(media('item2'));
    expect(p.muted).toBe(true); // user choice persists across items
    expect(p.autoplayMuted).toBe(false);
  });

  it('muteForAutoplay forces nothing when the user already muted', () => {
    const p = usePlayerStore();
    p.toggleMute();
    p.muteForAutoplay(); // the fallback adds nothing to an already-muted element
    expect(p.muted).toBe(true);
    expect(p.autoplayMuted).toBe(false); // nothing forced → nothing releasable later
    p.setCurrent(media('b'));
    expect(p.muted).toBe(true); // the per-media release must skip this user mute
  });

  it('a user unmute (toggle or volume-up) clears the forced state', () => {
    const p = usePlayerStore();
    p.muteForAutoplay();
    p.toggleMute(); // click unmute after a forced mute — user intent wins
    expect(p.muted).toBe(false);
    expect(p.autoplayMuted).toBe(false);
    p.muteForAutoplay(); // forced again (a later rejected attempt)…
    p.setVolume(0.6); // …and raising the volume is likewise a user unmute
    expect(p.muted).toBe(false);
    expect(p.autoplayMuted).toBe(false);
    // invariant: the flag never outlives `muted` — releasing on load is a no-op here
    p.setCurrent(media('c'));
    expect(p.muted).toBe(false);
    expect(p.autoplayMuted).toBe(false);
  });

  it('muteForAutoplay is the fallback, not a one-way door — it re-applies per source', () => {
    const p = usePlayerStore();
    p.muteForAutoplay();
    p.setCurrent(media('d')); // release
    p.muteForAutoplay(); // this source rejected too → forced again, correctly
    expect(p.muted).toBe(true);
    expect(p.autoplayMuted).toBe(true);
  });
});

// S-ui-player-18 (phlix-ui-player-022): local files used to share the synthetic
// id 'local', so resumeMap/lastTouched bled across different files — pausing
// Alpha silenced B's fresh start and made B's progress overwrite A's. Each file
// now gets a deterministic unique id derived from its URL path.
describe('usePlayerStore — S-ui-player-18 unique local-file ids', () => {
  it('two different local files yield two DIFFERENT non-\'local\' synthetic ids', () => {
    const p = usePlayerStore();
    p.playLocalFile('file:///movies/Alpha.mkv');
    const idA = p.current!.id;
    p.playLocalFile('file:///movies/Beta.mkv');
    const idB = p.current!.id;
    expect(idA).not.toBe('local');
    expect(idB).not.toBe('local');
    expect(idA).not.toBe(idB);
  });

  it('two files sharing a basename but different paths never collide', () => {
    const p = usePlayerStore();
    p.playLocalFile('file:///movies/one/movie.mkv');
    const idOne = p.current!.id;
    p.playLocalFile('file:///movies/two/movie.mkv');
    expect(p.current!.id).not.toBe(idOne);
  });

  it('resume state saved for file A is NOT read back for file B', () => {
    const p = usePlayerStore();
    p.playLocalFile('file:///movies/Alpha.mkv');
    const idA = p.current!.id;
    p.updateProgress(60, 120); // in band → saved under A's id
    expect(p.resumePositionFor(idA)).toBe(60);
    p.playLocalFile('file:///movies/Beta.mkv');
    const idB = p.current!.id;
    expect(p.resumePositionFor(idB)).toBeNull(); // B starts fresh, no bleed from A
    p.updateProgress(90, 120); // B's own progress…
    expect(p.resumePositionFor(idB)).toBe(90);
    expect(p.resumePositionFor(idA)).toBe(60); // …never clobbers A's
  });

  it('the same file re-loaded yields the SAME id (stable across reloads)', () => {
    const p = usePlayerStore();
    p.playLocalFile('file:///movies/Alpha.mkv');
    const idA = p.current!.id;
    p.playLocalFile('file:///movies/Beta.mkv'); // interleave another file
    p.playLocalFile('file:///movies/Alpha.mkv'); // back to A → same id
    expect(p.current!.id).toBe(idA);
    // a fresh store instance (page reload) derives the same id for the same file
    setActivePinia(createPinia());
    const p2 = usePlayerStore();
    p2.playLocalFile('file:///movies/Alpha.mkv');
    expect(p2.current!.id).toBe(idA);
  });

  it('query/hash noise on the same path does not fork the id', () => {
    const p = usePlayerStore();
    p.playLocalFile('file:///movies/Alpha.mkv?ts=1');
    const idQ1 = p.current!.id;
    p.playLocalFile('file:///movies/Alpha.mkv?ts=2#frag');
    expect(p.current!.id).toBe(idQ1); // cache-buster ≠ a different file
  });

  it('a host-supplied meta.id still overrides the derived id (law preserved)', () => {
    const p = usePlayerStore();
    p.playLocalFile('file:///movies/Alpha.mkv', { id: 'host-given' });
    expect(p.current!.id).toBe('host-given');
  });
});

// S-ui-player-24 (phlix-ui-player-031): resume persistence off the hot path.
// The ~4Hz updateProgress tick must behave like useResumeReporter's
// Math.floor(position) watch: a tick that leaves the whole-second resume state
// untouched may not write localStorage nor churn the persist timer, and one
// armed flush coalesces every change in its window into ONE setItem per key.
describe('usePlayerStore — S-ui-player-24 hot-path resume persistence (player-031)', () => {
  const T0 = 1_700_000_000_000;

  function watchStorage() {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const arm = vi.spyOn(globalThis, 'setTimeout');
    return {
      setItem,
      arm,
      writesFor: (key: string) => setItem.mock.calls.filter((call) => call[0] === key).length,
      restore: () => {
        setItem.mockRestore();
        arm.mockRestore();
      },
    };
  }

  it('sub-second ticks inside the same whole second cause no writes and no timer churn', () => {
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.setCurrent(media('p1'));
    p.updateProgress(40, 120); // first in-band tick persists (immediate — lastPersist=0)
    const w = watchStorage();
    const timersBefore = vi.getTimerCount();
    for (const pos of [40.25, 40.5, 40.75, 40.9]) p.updateProgress(pos, 120);
    expect(w.setItem.mock.calls.length).toBe(0); // zero setItem — not "was called", ZERO
    expect(w.arm.mock.calls.length).toBe(0); // zero timer re-arms (parent churns 4)
    expect(vi.getTimerCount()).toBe(timersBefore); // no timer left armed or swapped
    expect(p.resumePositionFor('p1')).toBe(40); // value law: the whole second stands
    w.restore();
  });

  it('4Hz ticks over ~6s coalesce to one armed timer per window and one write per key per flush', () => {
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.setCurrent(media('p2'));
    const w = watchStorage();
    for (let t = 0; t <= 5700; t += 300) {
      if (t > 0) vi.advanceTimersByTime(300);
      p.updateProgress(60 + t / 1000, 120);
    }
    // Six whole-second changes fire inside the window but only the window's
    // FIRST change arms a timer (t=1200 → fires at 5000; after that flush the
    // t=5100 change arms once). Parent churns one re-arm per tick (~18).
    expect(w.arm.mock.calls.length).toBe(2);
    // Each flush writes each map exactly once: t=0 immediate + t=5000 pending fire.
    expect(w.writesFor('phlix.resume')).toBe(2);
    expect(w.writesFor('phlix.resume.touched')).toBe(2);
    // The pending flush serialises the live map AS OF ITS FIRE TIME (64, not the
    // raw-every-tick 65 nor a per-change write) ...
    expect((JSON.parse(localStorage.getItem('phlix.resume')!) as Record<string, number>).p2).toBe(64);
    // ... and a forced flush (pause) lands the latest coalesced second.
    p.pause();
    expect(w.writesFor('phlix.resume')).toBe(3); // +1, again one setItem per key
    expect(w.writesFor('phlix.resume.touched')).toBe(3);
    expect((JSON.parse(localStorage.getItem('phlix.resume')!) as Record<string, number>).p2).toBe(65);
    setActivePinia(createPinia());
    expect(usePlayerStore().resumePositionFor('p2')).toBe(65); // reload round-trip
    w.restore();
  });

  it('keeps the whole-second law per media id — a second item at the same second is recorded', () => {
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.setCurrent(media('a3'));
    p.updateProgress(60, 120);
    p.updateProgress(60.5, 120); // same whole second for a3 → suppressed
    p.setCurrent(media('b3'));
    p.updateProgress(60.5, 120); // a DIFFERENT id at the same second must record
    expect(p.resumePositionFor('a3')).toBe(60);
    expect(p.resumePositionFor('b3')).toBe(60); // an id-blind guard would lose b3
  });

  it('the map read re-arms the tick path after clearResume and a same-id out-of-band seek still heals', () => {
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.setCurrent(media('a4'));
    p.updateProgress(60, 120);
    p.clearResume('a4'); // an external mutation must not be invisible to the guard
    expect(p.resumePositionFor('a4')).toBeNull();
    p.updateProgress(60.4, 120); // same whole second, entry gone → the next tick re-records
    expect(p.resumePositionFor('a4')).toBe(60);
    p.setCurrent(media('d4'));
    p.updateProgress(45, 120);
    p.updateProgress(10, 120); // same id, changed second → proceeds into the delete path
    expect(p.resumePositionFor('d4')).toBeNull();
  });
});

// S-player-028 (ui-player-072 / ui-player-076 / ui-player-032) — micro-hardening.
describe('usePlayerStore — S-player-028 micro-hardening', () => {
  it('playLocalFile survives a malformed percent-escape: raw-path fallback, no URIError', () => {
    const p = usePlayerStore();
    // ui-player-072: '50%.mp4' is not a valid percent-escape and the old bare
    // decodeURIComponent threw URIError right out of the play action.
    expect(() => p.playLocalFile('file:///x/50%.mp4')).not.toThrow();
    expect(p.current?.name).toBe('50%.mp4'); // raw segment kept as the title
    expect(p.streamUrl).toBe('file:///x/50%.mp4');
    expect(p.current?.id.startsWith('local-')).toBe(true);
    // the well-formed decode path is untouched
    p.playLocalFile('file:///x/My%20Film.mkv');
    expect(p.current?.name).toBe('My Film.mkv');
  });

  it('closePlayer nulls lastCommand (the command bus clears with the rest of the session)', () => {
    const p = usePlayerStore();
    p.setCurrent(media('cmd'));
    p.seekTo(42);
    expect(p.lastCommand).not.toBeNull();
    // ui-player-076: closePlayer already cleared media/url/hls but left the
    // last queued remote command on the bus — an asymmetric teardown any
    // future immediate watcher would replay. closePlayer IS the store's
    // teardown (it has never had a separate reset()); this pins the contract.
    p.closePlayer();
    expect(p.lastCommand).toBeNull();
    // and the bus still works after the teardown
    p.seekBy(5);
    expect(p.lastCommand?.type).toBe('seekBy');
  });

  it('the metadata leg corrects a wrong-too-long seed; pre-metadata legs stay grow-only', () => {
    const p = usePlayerStore();
    p.setCurrent(media('seed2', { duration: 7200 }));
    expect(p.duration).toBe(7200);
    // ui-player-032: BEFORE metadata a smaller element estimate must not
    // shrink the seed (transcode/HLS partial loads — the old grow-only law).
    p.updateProgress(10, 3600);
    expect(p.duration).toBe(7200);
    // The loadedmetadata leg (fromMetadata=true): the element's own finite
    // duration IS the length and corrects a wrong-too-long probe downward.
    p.updateProgress(10, 5400, undefined, true);
    expect(p.duration).toBe(5400);
    // a non-finite metadata duration never overwrites anything
    p.updateProgress(11, Infinity, undefined, true);
    expect(p.duration).toBe(5400);
    // after the correction, ordinary ticks still cannot shrink the known length
    p.updateProgress(12, 100);
    expect(p.duration).toBe(5400);
    // …but a later larger estimate is still adopted (grow-only upward intact)
    p.updateProgress(13, 5500);
    expect(p.duration).toBe(5500);
  });
});

// S-player-026 (finding ui-player-022) — account-scoped resume state. The three
// Acceptance arms: (1) account B on a shared browser sees none of A's positions
// (namespaced key + isLoggedIn=false clears resumeMap), (2) merge prefers
// touched-recency over fill-gaps, (3) store tests cover both — this block is (3).
//
// The auth seam is the REAL useAuthStore (not a mock) so these pins exercise the
// exact accountEpoch/isLoggedIn/user transitions production runs: setTokens mints
// a session, `user` lands the account id, logout() flips both null + bumps the
// epoch in one synchronous block. logout() owns a hard navigation, so it is
// neutralised the way useCommandStore.test.ts does for the same reason.
describe('usePlayerStore — S-player-026 account-scoped resume bucket', () => {
  function neutralizeNavigation(): ReturnType<typeof vi.spyOn> {
    const locationObj = { href: '' };
    return vi.spyOn(window, 'location', 'get').mockReturnValue(locationObj as Location);
  }
  const bucket = (suffix: string) => JSON.parse(localStorage.getItem(suffix) ?? 'null') as Record<string, number> | null;

  it('keeps the bare keys as the logged-out bucket (backward compat)', () => {
    // The ~20 specs that seed the literal `phlix.resume` with no auth user present
    // must stay green: logged-out scope reads AND writes the un-suffixed pair.
    localStorage.setItem('phlix.resume', JSON.stringify({ legacy: 300 }));
    const p = usePlayerStore();
    expect(p.resumePositionFor('legacy')).toBe(300);
    p.saveResume('fresh', 60, 120);
    expect(bucket('phlix.resume')!.fresh).toBe(60);
    expect(p.resumeScope).toBe('');
  });

  it('persists an authenticated account under its namespaced bucket, never the guest key', () => {
    const auth = useAuthStore();
    const p = usePlayerStore();
    auth.setTokens('at-A', 'rt-A');
    auth.user = { id: 'userA' } as never;
    p.saveResume('m1', 60, 120);
    expect(p.resumeScope).toBe('userA');
    expect(bucket('phlix.resume#userA')!.m1).toBe(60);
    expect(bucket('phlix.resume.touched#userA')!.m1).toBeTypeOf('number');
    // No authenticated session ever writes the shared/guest pair.
    expect(localStorage.getItem('phlix.resume')).toBeNull();
    expect(localStorage.getItem('phlix.resume.touched')).toBeNull();
  });

  it('account B on a shared browser sees none of account A positions (no reload)', () => {
    const auth = useAuthStore();
    const p = usePlayerStore();
    // A signs in on this browser and records a position.
    auth.setTokens('at-A', 'rt-A');
    auth.user = { id: 'userA' } as never;
    p.saveResume('secretA', 60, 120);
    expect(p.resumePositionFor('secretA')).toBe(60);
    // B signs in on the SAME document (SPA path — no window.location reload).
    auth.user = null;
    auth.setTokens('at-B', 'rt-B');
    auth.user = { id: 'userB' } as never;
    expect(p.resumeScope).toBe('userB');
    expect(p.resumePositionFor('secretA')).toBeNull();
    expect(p.resumeMap).toEqual({});
    // A's own bucket is untouched — that is the whole point of namespacing.
    expect(bucket('phlix.resume#userA')!.secretA).toBe(60);
  });

  it('logout clears resumeMap and force-persists the emptied guest bucket', async () => {
    const navSpy = neutralizeNavigation();
    try {
      const auth = useAuthStore();
      const p = usePlayerStore();
      auth.setTokens('at-A', 'rt-A');
      auth.user = { id: 'userA' } as never;
      p.saveResume('m1', 60, 120);
      // Seed a guest position too, so we can prove logout WIRES the guest pair to
      // empty (the seat's "isLoggedIn=false clears resumeMap" arm) rather than
      // merely leaving whatever the previous account had in memory.
      await auth.logout();
      expect(p.resumeScope).toBe('');
      expect(p.resumeMap).toEqual({});
      expect(p.resumePositionFor('m1')).toBeNull();
      // The guest pair now reads empty; A's namespaced bucket survives intact.
      expect(bucket('phlix.resume')).toEqual({});
      expect(bucket('phlix.resume#userA')!.m1).toBe(60);
    } finally {
      navSpy.mockRestore();
    }
  });

  it('a boot that restored a token before /auth/me reads no bucket until the id lands', () => {
    // PENDING scope: token present (isLoggedIn true) but user not yet resolved.
    // Reading the guest pair here would leak it into the account's session, and
    // writing it would corrupt the guest bucket — so the maps start empty and
    // persistence is skipped.
    localStorage.setItem('access_token', 'tok');
    localStorage.setItem('phlix.resume', JSON.stringify({ guest: 500 }));
    const p = usePlayerStore();
    expect(p.resumeScope).toBe('?');
    expect(p.resumeMap).toEqual({}); // guest blob NOT read into the account session
    p.saveResume('during-pending', 60, 120);
    // Nothing written while the owner is unknown.
    expect(bucket('phlix.resume')).toEqual({ guest: 500 }); // unchanged
    expect(localStorage.getItem('phlix.resume#')).toBeNull();
  });
});

describe('usePlayerStore — S-player-026 mergeServerResume touched-recency', () => {
  const T0 = 1_700_000_000_000;

  it('fills a gap id the local map does not track (unchanged arm)', () => {
    const p = usePlayerStore();
    p.mergeServerResume({ 'new-id': 300 });
    expect(p.resumePositionFor('new-id')).toBe(300);
  });

  it('a server row newer than a STALE local touch overwrites it', () => {
    // The old fill-gaps law is what this arm replaces: once this browser had
    // recorded an id, a strictly newer server position never landed. Recency now
    // decides, so a title restarted on the phone surfaces here.
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.saveResume('m1', 100, 600); // local touch = T0
    vi.advanceTimersByTime(RESUME_LOCAL_LIVE_WINDOW_MS + 1000); // now outside the window
    p.mergeServerResume({ m1: 400 }, { m1: Date.now() }); // server stamp is newer
    expect(p.resumePositionFor('m1')).toBe(400);
    vi.useRealTimers();
  });

  it('a local touch inside the live window is immune to the server row', () => {
    // The tab-refocus re-sync fires WHILE the user is watching, and the server's
    // last checkpoint is throttled to 15s — an unstamped comparison would rewind
    // the scrubber under a live playhead.
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.saveResume('m1', 100, 600);
    vi.advanceTimersByTime(1000); // still live
    p.mergeServerResume({ m1: 400 }, { m1: Date.now() });
    expect(p.resumePositionFor('m1')).toBe(100);
    vi.useRealTimers();
  });

  it('a server row no newer than the local touch does not overwrite', () => {
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.saveResume('m1', 100, 600); // local touch = T0
    vi.advanceTimersByTime(RESUME_LOCAL_LIVE_WINDOW_MS + 1000);
    p.mergeServerResume({ m1: 400 }, { m1: T0 }); // stamp EQUAL to local → local wins
    expect(p.resumePositionFor('m1')).toBe(100);
    vi.useRealTimers();
  });

  it('an UNTIMED server row keeps the conservative fill-gaps behavior', () => {
    // A row whose updated_at the wire did not carry (or carried unreadably) has no
    // way to demonstrate freshness, so it must never overwrite a local position.
    vi.useFakeTimers({ now: T0 });
    const p = usePlayerStore();
    p.saveResume('m1', 100, 600);
    vi.advanceTimersByTime(RESUME_LOCAL_LIVE_WINDOW_MS + 1000);
    p.mergeServerResume({ m1: 400 }); // no stamps at all
    expect(p.resumePositionFor('m1')).toBe(100);
    vi.useRealTimers();
  });

  it('a server row takes an id with NO recorded local touch (treated as oldest)', () => {
    // An id seeded straight into the map (no touch) is the same "absent → oldest"
    // law evictToCapacity applies; a stamped server row takes it.
    const p = usePlayerStore();
    p.resumeMap.untouched = 10; // a local id that carries no lastTouched stamp
    p.mergeServerResume({ untouched: 500 }, { untouched: Date.now() });
    expect(p.resumePositionFor('untouched')).toBe(500);
  });
});
