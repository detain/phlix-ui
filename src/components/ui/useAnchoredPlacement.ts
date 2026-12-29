/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { onBeforeUnmount, ref, watch, type Ref } from 'vue';

/**
 * Shared anchored-panel placement (phlix-ui-design-014 / S-ui-design-12).
 *
 * Menu.vue, HelpPopover.vue, Select.vue and Combobox.vue teleport a
 * `position: fixed` panel to `<body>` and anchor it to their trigger by
 * measuring the trigger rect once on open. Fixed positioning means the panel
 * does NOT move with page
 * or container scroll afterwards: scrolling a Modal body (or resizing the
 * window) while the panel is open strands it at stale coordinates, away
 * from its trigger. This module owns both halves of the cure:
 *
 *  1. `computeAnchoredBox` — the pure flip/clamp math, lifted verbatim from
 *     the two components so the shape stays a single source of truth.
 *  2. `useAnchoredPlacement` — the reactive wrapper: keeps `flipped`/`style`
 *     refs, re-measures on scroll/resize while open, and detaches every
 *     listener on close/unmount (the S178 leak class).
 *
 * S-ui-design-14 builds on the same helper; keep the signature stable.
 */

export interface AnchoredPlacementOptions {
  /** Vertical gap between the trigger edge and the panel (px). */
  gap: number;
  /** Width assumed while the panel is not yet measurable (px). */
  fallbackWidth: number;
  /** Height assumed while the panel is not yet measurable (px). */
  fallbackHeight: number;
}

export interface AnchoredBox {
  left: number;
  top: number;
  flipped: boolean;
}

/**
 * Inline style the teleported panel binds (ui-design-039): the concrete
 * placement shape instead of an open `Record<string, string>`. Properties
 * are optional because the style is empty until the first measurement.
 */
export type AnchoredPlacementStyle = {
  left?: string;
  top?: string;
};

/** Panels keep this much clear space from every viewport edge. */
const VIEWPORT_GUTTER = 8;

/**
 * Pure anchor math: place the panel below the trigger, flipped above when
 * the space below cannot fit it AND the space above is larger; clamp the
 * left edge so the panel stays inside the viewport gutter.
 */
export function computeAnchoredBox(
  rect: Pick<DOMRect, 'top' | 'bottom' | 'left'>,
  panelW: number,
  panelH: number,
  viewportW: number,
  viewportH: number,
  gap: number,
): AnchoredBox {
  const spaceBelow = viewportH - rect.bottom;
  const flipped = spaceBelow < panelH + gap && rect.top > spaceBelow;

  let left = rect.left;
  if (left + panelW > viewportW - VIEWPORT_GUTTER) left = viewportW - panelW - VIEWPORT_GUTTER;
  if (left < VIEWPORT_GUTTER) left = VIEWPORT_GUTTER;

  const top = flipped ? Math.max(VIEWPORT_GUTTER, rect.top - panelH - gap) : rect.bottom + gap;
  return { left: Math.round(left), top: Math.round(top), flipped };
}

/**
 * Reactive anchored placement for a teleported `position: fixed` panel.
 *
 * Returns the refs/components consume directly: `flipped` (class wiring),
 * `style` (the inline `top`/`left` binding) and `updatePosition` (called in
 * the `nextTick` after the panel mounts, exactly as before). While
 * `isOpen` is true, scroll anywhere in the document and window resize
 * re-measure the anchor; both listeners are removed on close and on
 * unmount. Scroll is captured on `window` because scroll events do not
 * bubble — every element's dispatch path still passes through `window`,
 * which is what makes a Modal body's `overflow` scroll visible here.
 *
 * Each tracked event re-measures synchronously: one `getBoundingClientRect`
 * per panel per frame is cheap, and skipping the rAF hop keeps placement
 * (and its tests) free of an extra async layer.
 */
export function useAnchoredPlacement<T extends HTMLElement, P extends HTMLElement>(
  triggerEl: Ref<T | null>,
  panelEl: Ref<P | null>,
  options: AnchoredPlacementOptions,
  isOpen: Ref<boolean>,
): { flipped: Ref<boolean>; style: Ref<AnchoredPlacementStyle>; updatePosition: () => void } {
  const flipped = ref(false);
  const style = ref<AnchoredPlacementStyle>({});

  function updatePosition() {
    if (!triggerEl.value) return;
    const box = computeAnchoredBox(
      triggerEl.value.getBoundingClientRect(),
      panelEl.value?.offsetWidth ?? options.fallbackWidth,
      panelEl.value?.offsetHeight ?? options.fallbackHeight,
      window.innerWidth,
      window.innerHeight,
      options.gap,
    );
    flipped.value = box.flipped;
    style.value = { left: `${box.left}px`, top: `${box.top}px` };
  }

  let bound = false;
  function bindViewportTracking() {
    if (bound) return;
    bound = true;
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
  }
  function unbindViewportTracking() {
    if (!bound) return;
    bound = false;
    window.removeEventListener('scroll', updatePosition, true);
    window.removeEventListener('resize', updatePosition);
  }

  // `immediate` so a panel mounted already-open tracks too; the closed
  // initial state short-circuits inside the unbind guard.
  watch(isOpen, (v) => (v ? bindViewportTracking() : unbindViewportTracking()), { immediate: true });
  onBeforeUnmount(unbindViewportTracking);

  return { flipped, style, updatePosition };
}
