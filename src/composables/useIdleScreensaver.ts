/**
 * useIdleScreensaver — the idle clock + engagement poll behind the ambient
 * slideshow (phlix-ui__once::S-once-046).
 *
 * The DECISION lives in `components/screensaver/idle.ts` (pure); this module
 * owns only the DOM edges — which inputs count as activity, when the poll runs,
 * how the layer is dismissed, and what tears down with the scope.
 *
 * THE DISMISSAL MODEL, and why each input is handled where it is. A takeover
 * that wakes the screen and then activates whatever sat underneath is the one
 * failure this feature cannot have on a shared machine, so the three input
 * shapes are dismissed by three different mechanisms:
 *
 *  - `pointermove` dismisses HERE, plainly. A hover is not a gesture, so no
 *    follow-on event can leak through to a control once the layer unmounts.
 *  - `click` / `tap` is dismissed BY THE OVERLAY, never here. The browser
 *    computes a `click`'s target from where `pointerdown` and `pointerup`
 *    landed, and unmounting the layer on `pointerdown` would hand the second
 *    half of that press to the button underneath — the wake answers on the
 *    user's behalf. So the capture listener below only refreshes the clock for
 *    pointer-down events, and `ScreensaverOverlay.vue` owns the `@click` that
 *    dismisses: the layer is still mounted when the click resolves, so the
 *    click is consumed by the layer and reaches nothing else. Structurally
 *    airtight, with no grace timer or swallowed event pair.
 *  - `keydown` dismisses HERE and SWALLOWS the key that woke it
 *    (`stopImmediatePropagation` + `preventDefault`, capture phase, so the
 *    event never reaches its target). A key that both dismisses and types is
 *    a keystroke the user did not mean to send.
 *
 * TEARDOWN follows the `usePreferencesStore:637` law: the interval and every
 * window/document listener are released in `onScopeDispose`, so a disposed
 * scope cannot keep polling, keep resetting its own dead clock, or leak a
 * listener per HMR swap.
 *
 * SSR-safe: with no `window` there are no listeners, no poll, and `active`
 * stays false.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { computed, inject, onScopeDispose, readonly, ref, type DeepReadonly, type Ref } from 'vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { layerFocusDepth } from '../components/ui/useFocusTrap';
import {
  clampScreensaverDelay,
  elapsedSince,
  hasPlayingMedia,
  IDLE_ACTIVITY_EVENTS,
  isEditableFocusTarget,
  SCREENSAVER_POLL_MS,
  screensaverHostEnabled,
  shouldEngage,
} from '../components/screensaver/idle';
import type { PhlixAppConfig } from '../app/types';

/** Return shape of {@link useIdleScreensaver}. */
export interface UseIdleScreensaver {
  /** True while the slideshow overlay owns the screen. */
  active: DeepReadonly<Ref<boolean>>;
  /** The idle window in force, in seconds (clamped from the preference). */
  delaySeconds: DeepReadonly<Ref<number>>;
  /** Record activity now — for a host with its own input surface. */
  touch: () => void;
  /** Release the screen now and start a fresh idle window. */
  dismiss: () => void;
}

/**
 * Arm the idle screensaver. Call once from the app shell's setup; the returned
 * `active` ref is what the overlay mounts on.
 */
export function useIdleScreensaver(): UseIdleScreensaver {
  const prefs = usePreferencesStore();
  const config = inject<PhlixAppConfig | null>('phlixConfig', null);

  const active = ref(false);
  /** Plain variable, NOT a ref: it is written on every pointermove and read
   *  once a second. Making it reactive would turn an input storm into a
   *  render storm, which is the cost the poll design exists to avoid. */
  let lastActivityAt = Date.now();

  const delaySeconds = computed(() => clampScreensaverDelay(prefs.screensaverDelaySeconds));

  function touch(): void {
    lastActivityAt = Date.now();
  }

  function dismiss(): void {
    active.value = false;
    touch();
  }

  if (typeof window !== 'undefined') {
    const onActivity = (event: Event): void => {
      lastActivityAt = Date.now();
      if (!active.value) return;
      if (event.type === 'keydown') {
        // Swallow the waking key: it dismisses, it does not also type.
        event.stopImmediatePropagation();
        event.preventDefault();
        active.value = false;
      } else if (event.type === 'pointermove') {
        active.value = false;
      }
      // `pointerdown` / `touchstart` / `click` deliberately do nothing here —
      // the overlay consumes that gesture (see the dismissal model above).
    };
    for (const type of IDLE_ACTIVITY_EVENTS) {
      window.addEventListener(type, onActivity, { capture: true, passive: false });
    }

    // A tab returning to the foreground is NOT activity, but the idle window
    // restarts from that moment: a tab left open overnight must not take the
    // screen over the instant the user clicks back into it.
    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') touch();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const poll = setInterval(() => {
      active.value = shouldEngage({
        enabled: screensaverHostEnabled(config?.features) && prefs.screensaver === true,
        visible: document.hidden !== true,
        mediaPlaying: hasPlayingMedia(document),
        layerDepth: layerFocusDepth(),
        fieldFocused: isEditableFocusTarget(document.activeElement),
        elapsedMs: elapsedSince(Date.now(), lastActivityAt),
        delayMs: delaySeconds.value * 1000,
      });
    }, SCREENSAVER_POLL_MS);

    onScopeDispose(() => {
      clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisibility);
      for (const type of IDLE_ACTIVITY_EVENTS) {
        window.removeEventListener(type, onActivity, { capture: true });
      }
    });
  }

  return { active: readonly(active), delaySeconds: readonly(delaySeconds), touch, dismiss };
}
