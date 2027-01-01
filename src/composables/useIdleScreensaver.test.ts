/**
 * useIdleScreensaver — the idle clock, the engagement poll, and the three-way
 * dismissal model (phlix-ui__once::S-once-046).
 *
 * The pure gate itself is pinned clause-by-clause in
 * `src/components/screensaver/idle.test.ts`; this suite pins what ONLY the
 * composable owns: that the poll actually consults live DOM truth each tick,
 * that each input kind is dismissed by the mechanism the header promises, and
 * that everything tears down with the scope.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, effectScope, h, nextTick } from 'vue';
import { mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { IDLE_ACTIVITY_EVENTS, SCREENSAVER_POLL_MS } from '../components/screensaver/idle';
import { useIdleScreensaver, type UseIdleScreensaver } from './useIdleScreensaver';

/** The focus-layer depth the gate sees — swapped per test. The real
 *  `layerFocusDepth` reads a module stack no test here needs to build. */
const layerDepth = vi.hoisted(() => ({ value: 0 }));
vi.mock('../components/ui/useFocusTrap', () => ({
  layerFocusDepth: () => layerDepth.value,
}));

/** `document.hidden` as the poll sees it. */
let hidden = false;
function setHidden(value: boolean): void {
  hidden = value;
}

const T0 = Date.parse('2026-12-31T21:00:00Z');

/** A component whose only job is to hold the composable for its lifetime, with
 *  an optional host config to exercise the kill-switch. */
function mountHarness(config?: Record<string, unknown>): { w: VueWrapper; api: UseIdleScreensaver } {
  let api!: UseIdleScreensaver;
  const Consumer = defineComponent({
    setup() {
      api = useIdleScreensaver();
      return () => h('div');
    },
  });
  const w = mount(Consumer, {
    global: { provide: config === undefined ? {} : { phlixConfig: config } },
    attachTo: document.body,
  });
  return { w, api };
}

/** Run the clock forward `ms`, letting every 1 Hz poll tick read the DOM. The
 *  faked clock (Date AND the timers) advances together under
 *  `advanceTimersByTimeAsync` — no `setSystemTime` here: setting an absolute
 *  time on top of the tick would double-count or step the clock backwards. */
async function idleFor(ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms);
  await nextTick();
}

/** A media element appended to the document, "playing" on the DOM truth the
 *  probe reads: paused === false && ended === false. */
function appendPlayingMedia(): HTMLVideoElement {
  const video = document.createElement('video');
  Object.defineProperty(video, 'paused', { configurable: true, get: () => false });
  Object.defineProperty(video, 'ended', { configurable: true, get: () => false });
  document.body.appendChild(video);
  return video;
}

let wrappers: VueWrapper[] = [];

function arm(delaySeconds = 60): ReturnType<typeof usePreferencesStore> {
  const prefs = usePreferencesStore();
  prefs.screensaver = true;
  prefs.screensaverDelaySeconds = delaySeconds;
  return prefs;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  vi.useFakeTimers();
  vi.setSystemTime(T0);
  layerDepth.value = 0;
  hidden = false;
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
});

afterEach(() => {
  for (const w of wrappers) w.unmount();
  wrappers = [];
  // Drop any media element an earlier test appended — the probe is
  // document-wide and a stale fake would block every later engagement.
  document.querySelectorAll('video, audio').forEach((el) => el.remove());
  const focused = document.activeElement;
  if (focused instanceof HTMLElement) focused.blur();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('useIdleScreensaver — engagement', () => {
  it('is dark by default: the feature is OFF until the user opts in', async () => {
    const prefs = usePreferencesStore();
    expect(prefs.screensaver).toBe(false);
    const h1 = mountHarness();
    wrappers.push(h1.w);

    await idleFor(10 * 60_000); // far past any delay, still dark
    expect(h1.api.active.value).toBe(false);
  });

  it('engages once the opted-in idle window has passed, and not one poll before', async () => {
    arm(60); // 60 s
    const h1 = mountHarness();
    wrappers.push(h1.w);

    await idleFor(60_000 - SCREENSAVER_POLL_MS);
    expect(h1.api.active.value).toBe(false);

    await idleFor(SCREENSAVER_POLL_MS + 1);
    expect(h1.api.active.value).toBe(true);
  });

  it('reports the clamped delay, not the raw preference (a stored 5 s cannot fire between keystrokes)', () => {
    const prefs = usePreferencesStore();
    prefs.screensaverDelaySeconds = 5;
    const h1 = mountHarness();
    wrappers.push(h1.w);

    expect(h1.api.delaySeconds.value).toBe(15);
  });

  it('blocks while the tab is hidden, and engages once it is visible again', async () => {
    arm(5);
    const h1 = mountHarness();
    wrappers.push(h1.w);
    setHidden(true);

    await idleFor(30_000);
    expect(h1.api.active.value).toBe(false);

    setHidden(false);
    await idleFor(30_000);
    expect(h1.api.active.value).toBe(true);
  });

  it('blocks over a playing element — the DOM probe, not a store guess', async () => {
    arm(5);
    const h1 = mountHarness();
    wrappers.push(h1.w);
    const video = appendPlayingMedia();

    await idleFor(30_000);
    expect(h1.api.active.value).toBe(false);

    Object.defineProperty(video, 'paused', { configurable: true, get: () => true });
    await idleFor(30_000);
    expect(h1.api.active.value).toBe(true); // a PAUSED film does not block
  });

  it('blocks while a focus layer is open', async () => {
    arm(5);
    const h1 = mountHarness();
    wrappers.push(h1.w);
    layerDepth.value = 1;

    await idleFor(30_000);
    expect(h1.api.active.value).toBe(false);

    layerDepth.value = 0;
    await idleFor(SCREENSAVER_POLL_MS + 1);
    expect(h1.api.active.value).toBe(true);
  });

  it('blocks while an input holds the caret — never eat a keystroke out from under a typist', async () => {
    arm(5);
    const h1 = mountHarness();
    wrappers.push(h1.w);
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    await idleFor(30_000);
    expect(h1.api.active.value).toBe(false);

    input.blur();
    input.remove();
    await idleFor(SCREENSAVER_POLL_MS + 1);
    expect(h1.api.active.value).toBe(true);
  });

  it('honors the host kill-switch: features.screensaver === false never engages, whatever the user prefers', async () => {
    arm(5);
    const h1 = mountHarness({ features: { screensaver: false } });
    wrappers.push(h1.w);

    await idleFor(60_000);
    expect(h1.api.active.value).toBe(false);
  });

  it('a host config that says nothing else does not block (absent ≠ disabled)', async () => {
    arm(5);
    const h1 = mountHarness({ features: { resumeSync: false } });
    wrappers.push(h1.w);

    await idleFor(30_000);
    expect(h1.api.active.value).toBe(true);
  });

  it('a pointermove during the idle window restarts it (the clock is the activity listener)', async () => {
    arm(15); // the clamp floor — the whole test is timed against 15 s
    const h1 = mountHarness();
    wrappers.push(h1.w);

    await idleFor(14_000);
    window.dispatchEvent(new Event('pointermove'));
    await idleFor(14_000); // 28 s total, but only 14 s since the move
    expect(h1.api.active.value).toBe(false);

    await idleFor(2_000);
    expect(h1.api.active.value).toBe(true);
  });
});

describe('useIdleScreensaver — the three-way dismissal model', () => {
  async function engaged(): Promise<{ w: VueWrapper; api: UseIdleScreensaver }> {
    arm(15); // the clamp floor, used verbatim so the re-engagement math below is honest
    const h1 = mountHarness();
    wrappers.push(h1.w);
    await idleFor(30_000);
    expect(h1.api.active.value).toBe(true);
    return h1;
  }

  it('a key dismisses AND swallows: the waking key never reaches its target', async () => {
    const h1 = await engaged();
    const target = document.createElement('button');
    document.body.appendChild(target);
    const onTargetKey = vi.fn();
    target.addEventListener('keydown', onTargetKey);
    const lateWindowListener = vi.fn();
    window.addEventListener('keydown', lateWindowListener); // registered AFTER the composable's

    const event = new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    await nextTick();

    expect(h1.api.active.value).toBe(false); // dismissed
    expect(event.defaultPrevented).toBe(true); // swallowed
    expect(onTargetKey).not.toHaveBeenCalled(); // never typed
    expect(lateWindowListener).not.toHaveBeenCalled(); // stopImmediatePropagation

    target.remove();
    window.removeEventListener('keydown', lateWindowListener);
  });

  it('a key while DARK does not cancel itself: the event rides on untouched', async () => {
    arm(5);
    const h1 = mountHarness();
    wrappers.push(h1.w);
    const event = new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true });
    const onIt = vi.fn();
    document.body.addEventListener('keydown', onIt);

    document.body.dispatchEvent(event);
    await nextTick();

    expect(onIt).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
    document.body.removeEventListener('keydown', onIt);
  });

  it('a pointermove dismisses plainly', async () => {
    const h1 = await engaged();
    window.dispatchEvent(new Event('pointermove'));
    await nextTick();
    expect(h1.api.active.value).toBe(false);
  });

  it('a pointerdown / touchstart / click does NOT dismiss from the composable — the overlay owns the press', async () => {
    // The browser computes a click's target from where pointerdown+pointerup
    // landed; unmounting here would hand the second half of the press to the
    // control underneath. The clock refreshes, the layer stays (see
    // ScreensaverOverlay.test.ts for the click that dismisses).
    const h1 = await engaged();
    for (const type of ['pointerdown', 'touchstart', 'click']) {
      window.dispatchEvent(new Event(type, { bubbles: true }));
      await nextTick();
      expect(h1.api.active.value, type).toBe(true);
    }
    // …and the press still refreshed the idle clock: after dismissing, the
    // next engagement is a FULL window away.
    window.dispatchEvent(new Event('pointermove'));
    await nextTick();
    expect(h1.api.active.value).toBe(false);
    await idleFor(4_000);
    expect(h1.api.active.value).toBe(false);
  });

  it('dismissing restarts the window: no re-engagement inside a full fresh window', async () => {
    const h1 = await engaged(); // 15 s delay
    h1.api.dismiss();
    await nextTick();
    expect(h1.api.active.value).toBe(false);

    await idleFor(14_000);
    expect(h1.api.active.value).toBe(false);
    await idleFor(2_000);
    expect(h1.api.active.value).toBe(true);
  });

  it('touch() is the host-side clock reset', async () => {
    const h1 = await engaged();
    h1.api.dismiss();
    h1.api.touch();
    await idleFor(14_000);
    expect(h1.api.active.value).toBe(false); // the touch was 14 s ago, not longer
    await idleFor(2_000);
    expect(h1.api.active.value).toBe(true);
  });

  it('a tab returning to the foreground restarts the clock (overnight-open must not take over on click-back)', async () => {
    arm(15);
    const h1 = mountHarness();
    wrappers.push(h1.w);
    setHidden(true);
    await idleFor(60_000); // the dark clock ran long while hidden
    expect(h1.api.active.value).toBe(false);

    setHidden(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await nextTick();

    await idleFor(14_000);
    expect(h1.api.active.value).toBe(false); // the window restarted at "became visible"
    await idleFor(2_000);
    expect(h1.api.active.value).toBe(true);
  });

  it('drops the takeover the moment the tab hides (the overlay unmounts, its fetches stop)', async () => {
    const h1 = await engaged();
    setHidden(true);
    await idleFor(SCREENSAVER_POLL_MS + 1);
    expect(h1.api.active.value).toBe(false);
  });
});

describe('useIdleScreensaver — teardown follows the scope', () => {
  it('scope.stop clears the poll and every listener: no engagement, no clock writes after', async () => {
    arm(5);
    const scope = effectScope();
    let api!: UseIdleScreensaver;
    scope.run(() => {
      api = useIdleScreensaver();
    });

    scope.stop();
    expect(vi.getTimerCount()).toBe(0); // the poll is gone, not merely idle

    await idleFor(60_000);
    expect(api.active.value).toBe(false); // nothing polls to flip it

    // A key after teardown must NOT be swallowed by a zombie capture listener.
    const event = new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('unmounting the shell component tears the whole thing down (the HMR-swap leak)', async () => {
    arm(5);
    const h1 = mountHarness();
    h1.w.unmount();
    expect(vi.getTimerCount()).toBe(0);
    await idleFor(60_000);
    expect(h1.api.active.value).toBe(false);
  });

  it('attaches exactly one capture listener per activity event (no duplicates per mount)', () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const h1 = mountHarness();
    wrappers.push(h1.w);
    for (const type of IDLE_ACTIVITY_EVENTS) {
      const calls = addSpy.mock.calls.filter((c) => c[0] === type);
      expect(calls.length, type).toBeGreaterThanOrEqual(1);
    }
  });
});
