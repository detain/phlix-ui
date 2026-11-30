/**
 * useSequencedFetch — request-generation sequencing for async loads.
 *
 * A page that fires the same request repeatedly (switching a modal from
 * plugin A to plugin B, changing a library filter) can receive A's response
 * AFTER B's. Writing that late payload into page state silently corrupts the
 * fresh view: the form shows A's settings while the header names B, and a
 * late rejection runs A's error path against B's open modal.
 *
 * The fix is a generation counter. Every `run()` takes the next ticket
 * synchronously at entry; when its promise lands, the continuation checks its
 * ticket against the current one and discards itself if a newer run has
 * started. A stale continuation never touches state, never fires its error
 * toast, and never clears the spinner — the newest run owns all of it.
 *
 * This mirrors the identity-snapshot discipline in LiveTvPage (capture what
 * you act on; refuse to act on behalf of a superseded target), expressed as
 * a reusable closure instead of hand-rolled per page.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/** What a sequenced `run()` resolved to. */
export type SequencedOutcome = 'applied' | 'failed' | 'stale';

/** Per-run callbacks, each invoked only while the run is the latest generation. */
export interface SequencedHandlers<T> {
  /** Receives the value when the run is current. A throw routes to `fail`. */
  apply: (value: T) => void;
  /** Receives a task rejection or an `apply` throw while the run is current. */
  fail?: (error: unknown) => void;
  /** Runs once after apply/fail while the run is current (spinner release). */
  settle?: () => void;
}

/** A single sequenced-request lane. */
export interface SequencedFetch {
  /**
   * Start a run: takes the next generation ticket, awaits `task`, then lets
   * the continuation fire only if no newer run has started. Resolves to the
   * outcome; if `apply` throws and no `fail` handler was given, the error
   * propagates (after `settle`) rather than being swallowed.
   */
  run<T>(task: () => Promise<T>, handlers: SequencedHandlers<T>): Promise<SequencedOutcome>;
}

export function useSequencedFetch(): SequencedFetch {
  let generation = 0;

  async function run<T>(
    task: () => Promise<T>,
    handlers: SequencedHandlers<T>,
  ): Promise<SequencedOutcome> {
    const ticket = ++generation;

    let settled: { ok: true; value: T } | { ok: false; error: unknown };
    try {
      settled = { ok: true, value: await task() };
    } catch (error) {
      settled = { ok: false, error };
    }

    const current = ticket === generation;
    try {
      if (!current) return 'stale';
      if (settled.ok) {
        try {
          handlers.apply(settled.value);
          return 'applied';
        } catch (error) {
          if (!handlers.fail) throw error;
          handlers.fail(error);
          return 'failed';
        }
      }
      handlers.fail?.(settled.error);
      return 'failed';
    } finally {
      if (current) handlers.settle?.();
    }
  }

  return { run };
}
