/**
 * useNow — the shared ticking clock.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { defineComponent, effectScope, h, nextTick, type Ref } from 'vue';
import { mount } from '@vue/test-utils';
import { NOW_TICK_MS, useNow } from './useNow';

/** A component whose only job is to hold a subscription for its lifetime. */
const Consumer = defineComponent({
  setup() {
    const now = useNow();
    return () => h('span', String(now.value));
  },
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useNow', () => {
  it('returns the current epoch milliseconds', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-02T12:00:00Z'));

    expect(useNow().value).toBe(Date.parse('2026-06-02T12:00:00Z'));
  });

  it('advances the clock on the shared tick', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-02T12:00:00Z'));
    const scope = effectScope();
    let now!: Readonly<Ref<number>>;
    scope.run(() => {
      now = useNow();
    });

    await vi.advanceTimersByTimeAsync(NOW_TICK_MS * 3);
    expect(now.value).toBe(Date.parse('2026-06-02T12:00:03Z'));
    scope.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('gives every consumer the SAME clock and runs exactly ONE interval', async () => {
    vi.useFakeTimers();
    const a = mount(Consumer);
    const b = mount(Consumer);

    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(NOW_TICK_MS);
    await nextTick();

    expect(a.text()).toBe(b.text());
    a.unmount();
    b.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the interval alive until the LAST consumer goes', async () => {
    vi.useFakeTimers();
    const a = mount(Consumer);
    const b = mount(Consumer);
    await vi.advanceTimersByTimeAsync(NOW_TICK_MS);
    await nextTick();

    a.unmount();
    expect(vi.getTimerCount()).toBe(1);

    const before = b.text();
    await vi.advanceTimersByTimeAsync(NOW_TICK_MS);
    await nextTick();
    expect(b.text()).not.toBe(before); // still ticking with one subscriber left

    b.unmount();
    expect(vi.getTimerCount()).toBe(0); // unmount clears the timer
  });

  it('restarts the tick for a consumer that mounts after the clock went idle', async () => {
    // The dead-holder hazard: if the module remembered an interval that the last
    // dispose already cleared, a later mount would never tick again.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-02T12:00:00Z'));
    const first = mount(Consumer);
    first.unmount();
    expect(vi.getTimerCount()).toBe(0);

    const second = mount(Consumer);
    await vi.advanceTimersByTimeAsync(NOW_TICK_MS * 2);
    await nextTick();

    expect(second.text()).toBe(String(Date.parse('2026-06-02T12:00:02Z')));
    second.unmount();
  });

  it('re-reads the wall clock for a consumer that mounts after time moved', () => {
    // The clock ref outlives every subscription within a module instance; a
    // fresh call must not hand back the value an earlier caller left behind.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-02T12:00:00Z'));
    useNow();
    vi.setSystemTime(new Date('2026-06-02T12:05:00Z'));

    expect(useNow().value).toBe(Date.parse('2026-06-02T12:05:00Z'));
  });

  it('starts no timer when called outside a reactive scope (SSR path)', () => {
    vi.useFakeTimers();

    useNow();

    expect(vi.getTimerCount()).toBe(0);
  });
});
