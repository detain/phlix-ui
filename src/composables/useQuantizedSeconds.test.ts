/**
 * useQuantizedSeconds — the quantization law (phlix-ui__player::S-player-017,
 * findings ui-player-025 / ui-player-065).
 *
 * The law has two halves and both are load-bearing: the 2% step is what makes a
 * coarse bar cheap, and the 1 Hz floor is what stops that SAME 2% step from
 * being FINE-grained on a short clip — 2% of a 10-second track is 0.2 s, i.e.
 * five display changes a second, which is the storm the law exists to end. A
 * ratio form that only knew 2% passes the long-media spec and fails the short
 * one, so both are pinned here.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { ref } from 'vue';
import {
  DISPLAY_LEVELS,
  displayLevels,
  quantizeRatio,
  quantizeSeconds,
  useQuantizedProgress,
  useQuantizedSeconds,
} from './useQuantizedSeconds';

describe('quantizeSeconds — the seconds half of the law', () => {
  it('floors to whole seconds, the displayPosition shape', () => {
    expect(quantizeSeconds(10.25)).toBe(10);
    expect(quantizeSeconds(10.999)).toBe(10);
    expect(quantizeSeconds(11)).toBe(11);
    expect(quantizeSeconds(0)).toBe(0);
  });

  it('lands unknown and negative input on 0 rather than NaN', () => {
    // A NaN here reaches a template as `scaleX(NaN)` / `0:NaN` — an invisible
    // bar, not a rounding note. An unstarted media element reports a NaN
    // duration, so this is the live path, not a hypothetical.
    expect(quantizeSeconds(Number.NaN)).toBe(0);
    expect(quantizeSeconds(Number.POSITIVE_INFINITY)).toBe(0);
    expect(quantizeSeconds(-3.5)).toBe(0);
  });
});

describe('displayLevels — the two halves reconciled', () => {
  it('caps at 2% of the media on anything 50 s or longer', () => {
    expect(displayLevels(50)).toBe(DISPLAY_LEVELS);
    expect(displayLevels(200)).toBe(DISPLAY_LEVELS);
    expect(displayLevels(3600)).toBe(DISPLAY_LEVELS);
  });

  it('drops to one level per second on a short clip', () => {
    // The 1 Hz floor convicting a 2%-only implementation: 2% of 10 s is 0.2 s.
    expect(displayLevels(10)).toBe(10);
    expect(displayLevels(4)).toBe(4);
    expect(displayLevels(0.5)).toBe(1); // never 0: a level count of 0 divides
  });

  it('keeps the 2% shape while the duration is still unknown', () => {
    expect(displayLevels(0)).toBe(DISPLAY_LEVELS);
    expect(displayLevels(Number.NaN)).toBe(DISPLAY_LEVELS);
  });
});

describe('quantizeRatio — the ratio half of the law', () => {
  it('floors a 0..1 progress value to the display step', () => {
    expect(quantizeRatio(0.05875, 200)).toBe(0.04); // 50 levels → 0.02 grid
    expect(quantizeRatio(0.04, 200)).toBe(0.04);
    expect(quantizeRatio(0.5, 120)).toBe(0.5);
  });

  it('never emits a ratio above 1, whatever the arithmetic did', () => {
    // The clamp is not decoration: `scaleX(1.0000000000000002)` overflows the
    // bar, and the raw store progress can exceed 1 while the element's duration
    // grows past the value the position was measured against.
    expect(quantizeRatio(1, 200)).toBe(1);
    expect(quantizeRatio(1.4, 200)).toBe(1);
  });

  it('lands unknown and negative input on 0', () => {
    expect(quantizeRatio(Number.NaN, 200)).toBe(0);
    expect(quantizeRatio(-0.1, 200)).toBe(0);
  });

  it('is exact on the grid — no floating-point drift into the template', () => {
    // Every level must print as a short decimal: the value goes straight into
    // `scaleX(${progressPct})`, so 0.28000000000000003 would be a byte-diff in
    // the committed dist/ for a number nothing renders differently.
    const levels = displayLevels(200);
    for (let level = 0; level <= levels; level++) {
      const raw = level / levels;
      expect(quantizeRatio(raw, 200)).toBe(raw);
    }
  });
});

describe('useQuantizedSeconds — identity across raw ticks', () => {
  it('holds identity between second edges and advances exactly on the edge', () => {
    const position = ref(10.25);
    const display = useQuantizedSeconds(position);
    const first = display.value;
    expect(first).toBe(10);
    position.value = 10.9; // raw in-second tick
    expect(display.value).toBe(first); // Vue sees no change → no render queued
    position.value = 11.05; // second edge
    expect(display.value).toBe(11);
  });

  it('a 4 Hz raw stream yields at most one second-edge per second', () => {
    // 8 ticks at 250 ms = a 2 s window; a 1 Hz line crosses at most 2 edges.
    let changes = 0;
    let last = quantizeSeconds(60);
    for (let i = 1; i <= 8; i++) {
      const v = quantizeSeconds(60 + i * 0.25);
      if (v !== last) changes++;
      last = v;
    }
    expect(changes).toBe(2);
  });
});

describe('useQuantizedProgress — the dock line', () => {
  it('reads both inputs at use time (the duration arrives later)', () => {
    const position = ref(0);
    const duration = ref(0);
    const progress = useQuantizedProgress(
      () => (duration.value > 0 ? position.value / duration.value : 0),
      () => duration.value,
    );
    expect(progress.value).toBe(0); // unknown duration: nothing to show
    duration.value = 120;
    position.value = 60;
    expect(progress.value).toBe(0.5); // 50% lands on the grid
  });

  it('a 4 Hz raw stream produces at most 2 progress-driven changes per second', () => {
    // The acceptance bound, measured on the seam across the durations the dock
    // actually sees: a short clip (floor-bound), a mid one and a feature.
    for (const duration of [10, 200, 3600]) {
      let changes = 0;
      let last: number | undefined;
      for (let i = 0; i < 8; i++) {
        const position = duration * 0.25 + i * 0.25; // 4 Hz, mid-media
        const v = quantizeRatio(position / duration, duration);
        if (last !== undefined && v !== last) changes++;
        last = v;
      }
      expect(changes).toBeLessThanOrEqual(2); // ≤ 2/s over the 2 s window
    }
  });
});
