/**
 * useQuantizedSeconds — the quantization law as one shared seam
 * (phlix-ui__player::S-player-017, findings ui-player-025 / ui-player-065).
 *
 * A media element fires `timeupdate` about four times a second, and every one of
 * those writes used to invalidate whatever display binding rode the raw
 * position. Nothing RENDERS that often: a time readout floors to whole seconds,
 * and a progress bar is a handful of pixels. `Player.vue` fixed this for the
 * full player with `displayPosition = computed(() => Math.floor(player.position))`
 * (phlix-ui-player-030); the dock and the two audio pages never adopted the law,
 * so the dock — mounted once at the shell, over every route — patched app-wide
 * four times a second for the life of the session (ui-player-025), and the music
 * and audiobook pages re-rendered their bars and readouts off raw ticks
 * (ui-player-065).
 *
 * THE LAW, in the two shapes the surfaces need:
 *
 *  - seconds in, seconds out: floor to a whole second. That is the
 *    displayPosition shape, and it feeds the elapsed readouts, the range-input
 *    echo and the Scrubber's `:position`.
 *  - a 0..1 ratio in, a 0..1 ratio out (the dock's `scaleX` fill): floor to the
 *    COARSER of 2% of the media and one second. 2% is the resolution a bar can
 *    show; the one-second half is the rate bound that stops a 10-second clip
 *    stepping five times a second. Expressed as levels — `min(50, duration)`
 *    steps across the media — the time per step is `max(duration/50, 1)` seconds,
 *    so the fill can never change more than once per second whatever plays.
 *
 * WHAT STAYS RAW, and why that is not a hole in the law: seek math, resume
 * persistence, drift correction and chapter projection all read the untouched
 * position — quantizing those would move the playhead the user aimed at. Only a
 * value about to be FLOORED by a formatter or SCALED onto a few pixels takes the
 * quantized line. The scrub DRAG path never does either: while a pointer owns
 * the thumb, the drag-local value is the truth and the echo is suspended
 * (MusicPlayerPage's `scrubbing`, `Scrubber.vue`'s own `dragRatio`).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue';

/** The rate bound of the law: one display step per second, i.e. 1 Hz. The raw
 *  4 Hz tick stream has nothing to say below a second that a `m:ss` readout or a
 *  progress fill can render. */
export const DISPLAY_STEP_SECONDS = 1;

/** The coarsest a bar cares about: 2% of the media — 50 levels across its
 *  length. Below that a `scaleX` patch moves the fill less than it is worth
 *  repainting. */
export const DISPLAY_LEVELS = 50;

/**
 * The seconds half of the law: floor a playhead position to a whole second.
 * Non-finite and negative input land on 0 rather than `NaN`, because a `NaN`
 * here reaches a template as `scaleX(NaN)` / `0:NaN`.
 */
export function quantizeSeconds(positionSeconds: number): number {
  if (!isFinite(positionSeconds) || positionSeconds <= 0) return 0;
  return Math.floor(positionSeconds / DISPLAY_STEP_SECONDS) * DISPLAY_STEP_SECONDS;
}

/**
 * How many steps a progress fill of `durationSeconds` is allowed to have:
 * 2% of the media, but never finer than one step per second (a 10-second clip
 * gets 10 levels, not 50). An unknown duration has no second to measure, so the
 * 2% shape stands on its own.
 */
export function displayLevels(durationSeconds: number): number {
  if (!isFinite(durationSeconds) || durationSeconds <= 0) return DISPLAY_LEVELS;
  // A step must last at least a second, so levels ≤ whole seconds of media:
  // FLOOR (not round) is what honours the bound on a 4.2 s clip (4 levels =
  // 1.05 s each; 5 would be 0.84 s). `max(1, …)` keeps a sub-second clip at one
  // level instead of the divide-by-zero of 0.
  return Math.min(DISPLAY_LEVELS, Math.max(1, Math.floor(durationSeconds)));
}

/**
 * The ratio half of the law: floor a 0..1 progress value to
 * {@link displayLevels}. Clamped at both ends — a fill at
 * `scaleX(1.0000000000000002)` is an overflow of the bar, not a rounding note.
 */
export function quantizeRatio(ratio: number, durationSeconds: number): number {
  if (!isFinite(ratio) || ratio <= 0) return 0;
  const levels = displayLevels(durationSeconds);
  const clamped = Math.min(1, ratio);
  // Snap the product to 9 decimals BEFORE flooring. Without it the grid is not
  // reachable at its own points: 0.58 × 50 is 28.999999999999996 in binary
  // floating point, which floors to level 28 and prints `scaleX(0.56)` for a
  // bar that is genuinely at 58%. The value goes straight into a template
  // binding, so the drift is a shipped byte, not an internal rounding note.
  const level = Math.min(levels, Math.floor(Number((clamped * levels).toFixed(9))));
  return level / levels;
}

/**
 * A whole-second display position as a computed. Vue compares computed output by
 * identity, so raw writes between second edges never re-render the readout nor
 * re-feed a child prop — one invalidation per second instead of one per tick.
 */
export function useQuantizedSeconds(position: MaybeRefOrGetter<number>): ComputedRef<number> {
  return computed(() => quantizeSeconds(toValue(position)));
}

/**
 * The dock's quantized 0..1 progress as a computed. Both inputs are read at use
 * time: the duration is still unknown when a component first evaluates.
 */
export function useQuantizedProgress(
  progress: MaybeRefOrGetter<number>,
  duration: MaybeRefOrGetter<number>,
): ComputedRef<number> {
  return computed(() => quantizeRatio(toValue(progress), toValue(duration)));
}
