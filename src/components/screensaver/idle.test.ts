/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, expect, it } from 'vitest';
import {
  clampScreensaverDelay,
  elapsedSince,
  formatIdleDelay,
  hasPlayingMedia,
  IDLE_ACTIVITY_EVENTS,
  isEditableFocusTarget,
  nextSlideIndex,
  SCREENSAVER_DEFAULT_DELAY_SECONDS,
  SCREENSAVER_DEFAULT_SLIDE_MS,
  SCREENSAVER_MAX_DELAY_SECONDS,
  SCREENSAVER_MIN_DELAY_SECONDS,
  SCREENSAVER_MIN_SLIDE_MS,
  SCREENSAVER_MAX_SLIDE_MS,
  screensaverHostEnabled,
  shouldEngage,
  slideshowIntervalMs,
  type IdleEngageGate,
  type MediaQueryDocumentLike,
} from './idle';

/**
 * The gate, tested as the truth table the header promises. `passingGate()` is
 * the one configuration in which the takeover fires; every case below flips
 * exactly ONE clause, so a dropped or inverted clause cannot hide behind a
 * sibling that happens to block the same run.
 */
function passingGate(overrides: Partial<IdleEngageGate> = {}): IdleEngageGate {
  return {
    enabled: true,
    visible: true,
    mediaPlaying: false,
    layerDepth: 0,
    fieldFocused: false,
    elapsedMs: 60_000,
    delayMs: 300_000,
    ...overrides,
  };
}

describe('shouldEngage — the kiosk-safety conjunction', () => {
  it('engages when every clause holds', () => {
    expect(shouldEngage(passingGate({ elapsedMs: 300_000 }))).toBe(true);
    // Non-inertness: the passing case is not passing because a blocker is
    // permanently true.
    expect(shouldEngage(passingGate({ elapsedMs: 299_999 }))).toBe(false);
  });

  it('never engages without the opt-in', () => {
    expect(shouldEngage(passingGate({ enabled: false, elapsedMs: 300_000 }))).toBe(false);
  });

  it('never engages for a hidden tab', () => {
    expect(shouldEngage(passingGate({ visible: false, elapsedMs: 300_000 }))).toBe(false);
  });

  it('never engages over live media', () => {
    expect(shouldEngage(passingGate({ mediaPlaying: true, elapsedMs: 300_000 }))).toBe(false);
  });

  it('never engages over an open focus layer', () => {
    expect(shouldEngage(passingGate({ layerDepth: 1, elapsedMs: 300_000 }))).toBe(false);
  });

  it('never engages while a field holds the caret', () => {
    expect(shouldEngage(passingGate({ fieldFocused: true, elapsedMs: 300_000 }))).toBe(false);
  });

  it('treats a NEGATIVE layer depth as "a layer is open" (fails closed)', () => {
    // A host feeding a garbage depth must not get a takeover through the hole.
    expect(shouldEngage(passingGate({ layerDepth: -1, elapsedMs: 300_000 }))).toBe(false);
  });

  it('engages AT the boundary (elapsed === delay) and not one ms before', () => {
    expect(shouldEngage(passingGate({ elapsedMs: 300_000, delayMs: 300_000 }))).toBe(true);
    expect(shouldEngage(passingGate({ elapsedMs: 299_999, delayMs: 300_000 }))).toBe(false);
  });

  it('engages with a zero delay when idle at all (the clamp, not the predicate, owns the floor)', () => {
    expect(shouldEngage(passingGate({ elapsedMs: 0, delayMs: 0 }))).toBe(true);
  });
});

describe('clampScreensaverDelay', () => {
  it('keeps an in-band value verbatim (whole numbers)', () => {
    expect(clampScreensaverDelay(60)).toBe(60);
    expect(clampScreensaverDelay(SCREENSAVER_MIN_DELAY_SECONDS)).toBe(SCREENSAVER_MIN_DELAY_SECONDS);
    expect(clampScreensaverDelay(SCREENSAVER_MAX_DELAY_SECONDS)).toBe(SCREENSAVER_MAX_DELAY_SECONDS);
  });

  it('rounds a fractional value', () => {
    expect(clampScreensaverDelay(64.6)).toBe(65);
  });

  it('clamps both ends into the band', () => {
    expect(clampScreensaverDelay(1)).toBe(SCREENSAVER_MIN_DELAY_SECONDS);
    expect(clampScreensaverDelay(0)).toBe(SCREENSAVER_MIN_DELAY_SECONDS);
    expect(clampScreensaverDelay(-30)).toBe(SCREENSAVER_MIN_DELAY_SECONDS);
    expect(clampScreensaverDelay(999_999)).toBe(SCREENSAVER_MAX_DELAY_SECONDS);
  });

  it('falls back to the DEFAULT (never the floor) for junk — a junk value must not make the takeover aggressive', () => {
    expect(clampScreensaverDelay(Number.NaN)).toBe(SCREENSAVER_DEFAULT_DELAY_SECONDS);
    expect(clampScreensaverDelay(Number.POSITIVE_INFINITY)).toBe(SCREENSAVER_DEFAULT_DELAY_SECONDS);
    expect(clampScreensaverDelay('300')).toBe(SCREENSAVER_DEFAULT_DELAY_SECONDS);
    expect(clampScreensaverDelay(null)).toBe(SCREENSAVER_DEFAULT_DELAY_SECONDS);
    expect(clampScreensaverDelay(undefined)).toBe(SCREENSAVER_DEFAULT_DELAY_SECONDS);
    expect(clampScreensaverDelay({})).toBe(SCREENSAVER_DEFAULT_DELAY_SECONDS);
  });

  it('the band is sane: floor below default below ceiling', () => {
    expect(SCREENSAVER_MIN_DELAY_SECONDS).toBeLessThan(SCREENSAVER_DEFAULT_DELAY_SECONDS);
    expect(SCREENSAVER_DEFAULT_DELAY_SECONDS).toBeLessThan(SCREENSAVER_MAX_DELAY_SECONDS);
  });
});

describe('elapsedSince', () => {
  it('is the forward difference', () => {
    expect(elapsedSince(10_000, 4_000)).toBe(6_000);
    expect(elapsedSince(10_000, 10_000)).toBe(0);
  });

  it('floors a backwards clock step at 0 (an NTP correction must not read as idle)', () => {
    expect(elapsedSince(10_000, 40_000)).toBe(0);
  });
});

describe('hasPlayingMedia', () => {
  /** A fake document whose querySelectorAll returns the given media fakes —
   *  the `GlowContext`/`BatteryLike` minimal-surface idiom of this family. */
  function fakeDoc(elements: Array<{ paused: boolean; ended: boolean } | null>): MediaQueryDocumentLike & { seen: string[] } {
    const seen: string[] = [];
    return {
      seen,
      querySelectorAll(selector: string) {
        seen.push(selector);
        return elements;
      },
    };
  }

  it('is true for a running element', () => {
    expect(hasPlayingMedia(fakeDoc([{ paused: false, ended: false }]))).toBe(true);
  });

  it('is false for a PAUSED or ENDED element — a film paused mid-scene leaves the screensaver free to come on', () => {
    expect(hasPlayingMedia(fakeDoc([{ paused: true, ended: false }]))).toBe(false);
    expect(hasPlayingMedia(fakeDoc([{ paused: false, ended: true }]))).toBe(false);
  });

  it('is true if ANY of several elements is running (mini-player + full player)', () => {
    expect(hasPlayingMedia(fakeDoc([{ paused: true, ended: false }, { paused: false, ended: false }]))).toBe(true);
  });

  it('is false for an empty list, a null document, and a list containing nulls', () => {
    expect(hasPlayingMedia(fakeDoc([]))).toBe(false);
    expect(hasPlayingMedia(null)).toBe(false);
    expect(hasPlayingMedia(undefined)).toBe(false);
    expect(hasPlayingMedia(fakeDoc([null]))).toBe(false);
  });

  it('asks the DOM for audio AND video (the question is document-wide, not store-scoped)', () => {
    const doc = fakeDoc([]);
    hasPlayingMedia(doc);
    expect(doc.seen).toEqual(['video, audio']);
  });
});

describe('isEditableFocusTarget', () => {
  it('convicts the typing surfaces', () => {
    for (const tag of ['INPUT', 'TEXTAREA', 'SELECT', 'input', 'textarea']) {
      expect(isEditableFocusTarget({ tagName: tag }), tag).toBe(true);
    }
  });

  it('convicts a contenteditable node', () => {
    expect(isEditableFocusTarget({ tagName: 'DIV', isContentEditable: true })).toBe(true);
  });

  it('acquits ordinary chrome and the absence of focus', () => {
    expect(isEditableFocusTarget({ tagName: 'DIV' })).toBe(false);
    expect(isEditableFocusTarget({ tagName: 'BUTTON' })).toBe(false);
    expect(isEditableFocusTarget({ tagName: 'BODY' })).toBe(false);
    expect(isEditableFocusTarget(null)).toBe(false);
    expect(isEditableFocusTarget(undefined)).toBe(false);
    expect(isEditableFocusTarget({})).toBe(false);
  });
});

describe('screensaverHostEnabled — the kiosk kill-switch', () => {
  it('blocks ONLY on an explicit false (absent means the user decides)', () => {
    expect(screensaverHostEnabled({ screensaver: false })).toBe(false);
    expect(screensaverHostEnabled({ screensaver: true })).toBe(true);
    expect(screensaverHostEnabled({})).toBe(true);
    expect(screensaverHostEnabled(undefined)).toBe(true);
  });

  it('ignores unrelated flags', () => {
    expect(screensaverHostEnabled({ resumeSync: false })).toBe(true);
    expect(screensaverHostEnabled({ resumeSync: false, screensaver: false })).toBe(false);
  });
});

describe('slideshowIntervalMs', () => {
  it('prefers the frame override over the envelope', () => {
    expect(slideshowIntervalMs(20, 5)).toBe(5_000);
  });

  it('falls back to the envelope when the frame carries nothing usable', () => {
    expect(slideshowIntervalMs(20, undefined)).toBe(20_000);
    expect(slideshowIntervalMs(20, null)).toBe(20_000);
    expect(slideshowIntervalMs(20, Number.NaN)).toBe(20_000);
  });

  it('falls back to the default when neither is usable', () => {
    expect(slideshowIntervalMs(undefined, undefined)).toBe(SCREENSAVER_DEFAULT_SLIDE_MS);
    expect(slideshowIntervalMs(0, 0)).toBe(SCREENSAVER_DEFAULT_SLIDE_MS);
    expect(slideshowIntervalMs(-4, 'x')).toBe(SCREENSAVER_DEFAULT_SLIDE_MS);
  });

  it('falls THROUGH an out-of-band value rather than clamping it — a malformed 0 must not become a 2 s strobe', () => {
    // 1 s is below the floor; with a valid envelope present the envelope wins.
    expect(slideshowIntervalMs(30, 1)).toBe(30_000);
    // And an over-ceiling frame falls to the envelope too.
    expect(slideshowIntervalMs(30, 600)).toBe(30_000);
  });

  it('honours the band edges exactly', () => {
    expect(slideshowIntervalMs(SCREENSAVER_MIN_SLIDE_MS / 1000, undefined)).toBe(SCREENSAVER_MIN_SLIDE_MS);
    expect(slideshowIntervalMs(SCREENSAVER_MAX_SLIDE_MS / 1000, undefined)).toBe(SCREENSAVER_MAX_SLIDE_MS);
  });
});

describe('nextSlideIndex', () => {
  it('advances and wraps', () => {
    expect(nextSlideIndex(0, 3)).toBe(1);
    expect(nextSlideIndex(1, 3)).toBe(2);
    expect(nextSlideIndex(2, 3)).toBe(0);
  });

  it('wraps a long session modulo rather than drifting past the end', () => {
    expect(nextSlideIndex(97, 5)).toBe(3);
  });

  it('reads 0 for an empty or negative list, and for a corrupt index', () => {
    expect(nextSlideIndex(0, 0)).toBe(0);
    expect(nextSlideIndex(4, -1)).toBe(0);
    expect(nextSlideIndex(-2, 5)).toBe(0);
    expect(nextSlideIndex(Number.NaN, 5)).toBe(0);
    expect(nextSlideIndex(1.5, 5)).toBe(2);
  });
});

describe('formatIdleDelay', () => {
  it('formats under a minute in seconds', () => {
    expect(formatIdleDelay(45)).toBe('45 s');
    expect(formatIdleDelay(15)).toBe('15 s');
  });

  it('formats minutes', () => {
    expect(formatIdleDelay(300)).toBe('5 min');
    expect(formatIdleDelay(90)).toBe('2 min');
    expect(formatIdleDelay(1_800)).toBe('30 min');
  });

  it('formats hours, and drops a zero-minute remainder', () => {
    expect(formatIdleDelay(3_600)).toBe('1 h');
    expect(formatIdleDelay(5_400)).toBe('1 h 30 min');
    expect(formatIdleDelay(7_200)).toBe('2 h');
  });

  it('formats junk as the default rather than as NaN', () => {
    expect(formatIdleDelay('nonsense')).toBe('5 min');
    expect(formatIdleDelay(undefined)).toBe('5 min');
  });
});

describe('IDLE_ACTIVITY_EVENTS', () => {
  it('covers pointer, key and touch input', () => {
    expect(IDLE_ACTIVITY_EVENTS).toEqual(
      expect.arrayContaining(['pointerdown', 'pointermove', 'keydown', 'touchstart', 'click']),
    );
  });

  it('carries NO scroll/wheel — a non-passive wheel listener on window is the scroll-jank footgun this family refuses', () => {
    expect(IDLE_ACTIVITY_EVENTS).not.toContain('scroll');
    expect(IDLE_ACTIVITY_EVENTS).not.toContain('wheel');
  });

  it('has no duplicates (the composable attaches one listener per entry)', () => {
    expect(new Set(IDLE_ACTIVITY_EVENTS).size).toBe(IDLE_ACTIVITY_EVENTS.length);
  });
});
