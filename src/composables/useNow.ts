/**
 * useNow — the shared ticking clock behind every relative "X ago" label.
 *
 * A label computed from `Date.now()` at render time is a photograph: the audit
 * row that read "5s ago" when the page loaded still reads "5s ago" an hour
 * later, because nothing tells the render to happen again. The obvious answer
 * — a `setInterval` per page — buys a second problem: every admin surface that
 * shows ages grows its own timer, and the timers tick out of step with each
 * other, each re-rendering its own subtree on its own schedule.
 *
 * So the clock lives here, once. Every consumer reads the SAME ref; ONE
 * module-level interval advances it a second at a time while at least one
 * consumer is alive, and the interval is gone the moment the last one is
 * unmounted. Labels advance because the render effect now depends on a value
 * that changes — no page-level poll, no refetch, no per-page timer.
 *
 * A one-second period is what keeps the sites honest at the precision they
 * already print: `HubDashboardPage` and `UpdateAvailableBanner` both have a
 * seconds bucket (`5s ago`), so a coarser tick would leave those digits lying.
 * The cost is one re-render a second of a handful of text nodes on an
 * operator-facing page — cheap enough not to need a knob.
 *
 * `@copyright 2026 Joe Huss <detain@interserver.net>`
 * `@license MIT`
 */

import { getCurrentScope, onScopeDispose, ref, type Ref } from 'vue';

/** How often the shared clock advances. One second: the finest precision any consumer displays. */
export const NOW_TICK_MS = 1_000;

/** The one clock, created on first read. `null` only before anything has asked for it. */
let clock: Ref<number> | null = null;
/** The single live interval, or `null` when no consumer holds the clock. */
let timer: ReturnType<typeof setInterval> | null = null;
/** How many mounted consumers are keeping `timer` alive. */
let subscribers = 0;

function tick(): void {
  if (clock !== null) clock.value = Date.now();
}

/**
 * Read the shared clock as epoch milliseconds.
 *
 * The value is re-read on every call, so a consumer that mounts long after the
 * first one (or after a test moved the system time) never inherits a stale
 * "now". Inside a component (or any `effectScope`) the call also subscribes:
 * the shared interval starts if it is not already running and stops when the
 * LAST subscriber disposes. Called outside a scope — or during SSR, where
 * `window` does not exist — it returns the same ref without holding a
 * subscription, so nothing schedules a server-side timer.
 *
 * @example
 * const now = useNow();
 * // template renders `relativeTime(ts)`, which reads `now.value`; the row
 * // repaints on the tick without any fetch of its own.
 */
export function useNow(): Readonly<Ref<number>> {
  if (clock === null) clock = ref(Date.now());
  clock.value = Date.now();

  if (getCurrentScope() !== undefined && typeof window !== 'undefined') {
    subscribers += 1;
    if (timer === null) timer = setInterval(tick, NOW_TICK_MS);
    onScopeDispose(() => {
      subscribers -= 1;
      if (subscribers === 0 && timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    });
  }

  return clock;
}
