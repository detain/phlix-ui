/**
 * useGridSelection unit pins (S-ui-once-18): the selection model behind the
 * bulk-action grids — plain toggle, the shift-range law with its surviving
 * anchor, select-all, prune on visible-list churn, and grid-order fan-out.
 * No component mount: the model takes the visible id list as a parameter, so
 * the whole contract is testable as data.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, it, expect } from 'vitest';
import { useGridSelection, mapLimit } from './useGridSelection';

const IDS = ['a', 'b', 'c', 'd', 'e'];

describe('useGridSelection', () => {
  it('starts inactive with an empty selection', () => {
    const s = useGridSelection();
    expect(s.mode.value).toBe(false);
    expect(s.active.value).toBe(false);
    expect(s.count.value).toBe(0);
  });

  it('toggleMode enters and exits; exiting clears', () => {
    const s = useGridSelection();
    s.toggleMode();
    expect(s.mode.value).toBe(true);
    s.toggle('a', 0, false, IDS);
    expect(s.count.value).toBe(1);
    s.toggleMode();
    expect(s.mode.value).toBe(false);
    expect(s.count.value).toBe(0);
  });

  it('active stays true while a carry-over selection exists after exiting mode', () => {
    const s = useGridSelection();
    s.toggle('a', 0, false, IDS);
    // Selection without mode (e.g. the toggle button hidden mid-state) still
    // surfaces the bar — count, not mode, is the truth of "something is picked".
    expect(s.active.value).toBe(true);
    expect(s.mode.value).toBe(false);
    s.clear();
    expect(s.active.value).toBe(false);
  });

  it('plain clicks add and remove; the last click seeds the range anchor', () => {
    const s = useGridSelection();
    s.toggle('a', 0, false, IDS);
    s.toggle('c', 2, false, IDS);
    expect(s.has('a')).toBe(true);
    expect(s.has('c')).toBe(true);
    s.toggle('a', 0, false, IDS);
    expect(s.has('a')).toBe(false);
    expect(s.count.value).toBe(1);
  });

  it('shift extends from the anchor over the visible list', () => {
    const s = useGridSelection();
    s.toggle('b', 1, false, IDS);
    s.toggle('d', 3, true, IDS);
    expect(s.order(IDS)).toEqual(['b', 'c', 'd']);
  });

  it('shift works upward too (anchor above the click)', () => {
    const s = useGridSelection();
    s.toggle('d', 3, false, IDS);
    s.toggle('a', 0, true, IDS);
    expect(s.order(IDS)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('the anchor survives chained shift-clicks (ranges stack)', () => {
    const s = useGridSelection();
    s.toggle('a', 0, false, IDS);
    s.toggle('b', 1, true, IDS);
    expect(s.order(IDS)).toEqual(['a', 'b']);
    s.toggle('e', 4, true, IDS);
    expect(s.order(IDS)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('shift without an anchor behaves as a plain toggle', () => {
    const s = useGridSelection();
    s.toggle('c', 2, true, IDS);
    expect(s.order(IDS)).toEqual(['c']);
  });

  it('a shift range walks past the end of the list and stops (no ghost selects)', () => {
    const s = useGridSelection();
    s.toggle('a', 0, false, IDS);
    // A stale index from a longer list (filter narrowed underneath) must clamp.
    s.toggle('e', 9, true, IDS);
    expect(s.order(IDS)).toEqual(['a', 'b', 'c', 'd', 'e']);
    s.clear();
    s.toggle('a', 0, false, ['a']);
    s.toggle('x', 4, true, ['a']);
    expect(s.count.value).toBe(1);
  });

  it('selectAll takes the whole list; clear empties it', () => {
    const s = useGridSelection();
    s.selectAll(IDS);
    expect(s.count.value).toBe(5);
    s.selectAll(IDS);
    expect(s.count.value).toBe(5);
    s.clear();
    expect(s.count.value).toBe(0);
  });

  it('selectAll resets the anchor: a following shift is a plain toggle', () => {
    const s = useGridSelection();
    s.selectAll(IDS);
    s.clear();
    s.toggle('c', 2, true, IDS);
    expect(s.order(IDS)).toEqual(['c']);
  });

  it('prune drops ids no longer visible and keeps the rest', () => {
    const s = useGridSelection();
    s.toggle('a', 0, false, IDS);
    s.toggle('c', 2, false, IDS);
    s.prune(['b', 'c']);
    expect(s.has('a')).toBe(false);
    expect(s.has('c')).toBe(true);
    expect(s.count.value).toBe(1);
  });

  it('order returns selected ids in GRID order, not click order', () => {
    const s = useGridSelection();
    s.toggle('d', 3, false, IDS);
    s.toggle('a', 0, false, IDS);
    expect(s.order(IDS)).toEqual(['a', 'd']);
  });

  it('order ignores ids off the current list', () => {
    const s = useGridSelection();
    s.toggle('a', 0, false, IDS);
    expect(s.order(['z', 'a'])).toEqual(['a']);
  });
});

describe('mapLimit', () => {
  it('visits every value exactly once', async () => {
    const seen: number[] = [];
    await mapLimit([1, 2, 3, 4, 5], 2, async (v) => {
      seen.push(v);
    });
    expect(seen.sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 5]);
  });

  it('never exceeds the concurrency ceiling', async () => {
    let inFlight = 0;
    let peak = 0;
    await mapLimit(Array.from({ length: 12 }, (_, i) => i), 3, async () => {
      inFlight++;
      peak = Math.max(peak, inFlight);
      // once-042 class conversion: a microtask yield holds the worker open long
      // enough to overlap peers without a raw wall-clock sleep (phlix-ui's
      // budget policy converts rather than shelters).
      await new Promise<void>((res) => queueMicrotask(res));
      inFlight--;
    });
    expect(peak).toBeLessThanOrEqual(3);
    expect(peak).toBeGreaterThan(1);
  });

  it('an empty list runs nothing', async () => {
    let calls = 0;
    await mapLimit([], 4, async () => {
      calls++;
    });
    expect(calls).toBe(0);
  });

  it('propagates a rejecting worker (callers catch per item when they count)', async () => {
    await expect(
      mapLimit([1, 2], 2, async (v) => {
        if (v === 2) throw new Error('boom');
      }),
    ).rejects.toThrow('boom');
  });
});
