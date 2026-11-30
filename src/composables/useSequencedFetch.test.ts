/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, expect, it, vi } from 'vitest';
import { useSequencedFetch } from './useSequencedFetch';

/** A promise whose resolution the test controls. */
function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Let queued microtasks drain. */
async function flush(): Promise<void> {
  for (let i = 0; i < 8; i++) {
    await Promise.resolve();
  }
}

describe('useSequencedFetch', () => {
  it('a lone success applies the value and settles', async () => {
    const seq = useSequencedFetch();
    const apply = vi.fn();
    const settle = vi.fn();

    const outcome = await seq.run(async () => 'payload', { apply, settle });

    expect(outcome).toBe('applied');
    expect(apply).toHaveBeenCalledWith('payload');
    expect(settle).toHaveBeenCalledTimes(1);
  });

  it('a current failure routes to fail and still settles', async () => {
    const seq = useSequencedFetch();
    const apply = vi.fn();
    const fail = vi.fn();
    const settle = vi.fn();
    const boom = new Error('boom');

    const outcome = await seq.run(async () => {
      throw boom;
    }, { apply, fail, settle });

    expect(outcome).toBe('failed');
    expect(apply).not.toHaveBeenCalled();
    expect(fail).toHaveBeenCalledWith(boom);
    expect(settle).toHaveBeenCalledTimes(1);
  });

  it('a rejected task with no fail handler is declared-ignore: settles, no throw', async () => {
    const seq = useSequencedFetch();
    const settle = vi.fn();

    const outcome = await seq.run(async () => {
      throw new Error('ignored');
    }, { apply: vi.fn(), settle });

    expect(outcome).toBe('failed');
    expect(settle).toHaveBeenCalledTimes(1);
  });

  it('slow-A/fast-B: the stale continuation touches nothing — not state, not fail, not the spinner', async () => {
    const seq = useSequencedFetch();
    const a = deferred<string>();
    const b = deferred<string>();

    const applyA = vi.fn();
    const failA = vi.fn();
    const settleA = vi.fn();
    const applyB = vi.fn();
    const settleB = vi.fn();

    const runA = seq.run(() => a.promise, { apply: applyA, fail: failA, settle: settleA });
    await flush();
    const runB = seq.run(() => b.promise, { apply: applyB, settle: settleB });

    // B lands first while A is still in flight.
    b.resolve('fresh');
    expect(await runB).toBe('applied');
    expect(applyB).toHaveBeenCalledWith('fresh');

    // A lands late: its whole continuation must be discarded.
    a.resolve('stale-payload');
    expect(await runA).toBe('stale');
    expect(applyA).not.toHaveBeenCalled();
    expect(failA).not.toHaveBeenCalled();
    // Spinner-ownership: A's stale completion must not release B's loading flag.
    expect(settleA).not.toHaveBeenCalled();
    expect(settleB).toHaveBeenCalledTimes(1);
  });

  it('a stale rejection does not fire fail (no toast/modal-slam from a superseded run)', async () => {
    const seq = useSequencedFetch();
    const a = deferred<string>();
    const failA = vi.fn();
    const settleA = vi.fn();

    const runA = seq.run(() => a.promise, { apply: vi.fn(), fail: failA, settle: settleA });
    await flush();
    // A newer run starts and finishes quickly.
    expect(await seq.run(async () => 'fresh', { apply: vi.fn() })).toBe('applied');

    a.reject(new Error('late stale boom'));
    expect(await runA).toBe('stale');
    expect(failA).not.toHaveBeenCalled();
    expect(settleA).not.toHaveBeenCalled();
  });

  it('ordered runs (A fully lands before B starts) both apply — no false staleness', async () => {
    const seq = useSequencedFetch();
    const applyA = vi.fn();
    const applyB = vi.fn();

    expect(await seq.run(async () => 'A', { apply: applyA })).toBe('applied');
    expect(await seq.run(async () => 'B', { apply: applyB })).toBe('applied');
    expect(applyA).toHaveBeenCalledWith('A');
    expect(applyB).toHaveBeenCalledWith('B');
  });

  it('three overlapping runs: only the newest generation lands', async () => {
    const seq = useSequencedFetch();
    const a = deferred<number>();
    const b = deferred<number>();
    const c = deferred<number>();
    const applyA = vi.fn();
    const applyB = vi.fn();
    const applyC = vi.fn();

    const runA = seq.run(() => a.promise, { apply: applyA });
    const runB = seq.run(() => b.promise, { apply: applyB });
    const runC = seq.run(() => c.promise, { apply: applyC });
    await flush();

    c.resolve(3);
    b.resolve(2);
    a.resolve(1);

    expect(await runC).toBe('applied');
    expect(await runB).toBe('stale');
    expect(await runA).toBe('stale');
    expect(applyC).toHaveBeenCalledWith(3);
    expect(applyB).not.toHaveBeenCalled();
    expect(applyA).not.toHaveBeenCalled();
  });

  it('an apply throw on a current run routes to fail and settles (parent try/catch equivalence)', async () => {
    const seq = useSequencedFetch();
    const kaboom = new Error('write-side kaboom');
    const apply = vi.fn(() => {
      throw kaboom;
    });
    const fail = vi.fn();
    const settle = vi.fn();

    const outcome = await seq.run(async () => 'value', { apply, fail, settle });

    expect(outcome).toBe('failed');
    expect(fail).toHaveBeenCalledWith(kaboom);
    expect(settle).toHaveBeenCalledTimes(1);
  });

  it('an apply throw with no fail handler propagates (fail-fast) after settling', async () => {
    const seq = useSequencedFetch();
    const kaboom = new Error('propagate me');
    const settle = vi.fn();

    await expect(
      seq.run(async () => 'value', {
        apply: () => {
          throw kaboom;
        },
        settle,
      }),
    ).rejects.toBe(kaboom);
    expect(settle).toHaveBeenCalledTimes(1);
  });

  it('a stale run does not mark a later run stale (counter monotonicity)', async () => {
    const seq = useSequencedFetch();
    const a = deferred<string>();
    const applyA = vi.fn();
    const applyB = vi.fn();
    const applyC = vi.fn();

    const runA = seq.run(() => a.promise, { apply: applyA });
    await flush();
    expect(await seq.run(async () => 'B', { apply: applyB })).toBe('applied');
    // A is still in flight; C starts and must still be current when it lands.
    const runC = seq.run(async () => 'C', { apply: applyC });
    expect(await runC).toBe('applied');

    a.resolve('late-A');
    expect(await runA).toBe('stale');
    expect(applyA).not.toHaveBeenCalled();
    expect(applyC).toHaveBeenCalledWith('C');
  });
});
