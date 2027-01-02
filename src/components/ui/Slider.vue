<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Slider — accessible range control (R0.4b).
 *
 * Used for volume, card-size, and as the base interaction for the player
 * scrubber. Full keyboard (Arrow keys step, PageUp/Down jump by 10%, Home/End),
 * pointer drag, role="slider" with aria-valuemin/max/now/valuetext.
 *
 *   <Slider v-model="volume" :min="0" :max="1" :step="0.05" label="Volume" />
 */
import { computed, ref, useId } from 'vue';
import { errorAria, fieldIds, isInvalid, nameAria, type FormFieldProps } from './formField';

const props = withDefaults(
  // ui-design-056 — `label`, `error` and `labelVisible` are the family contract's
  // props (src/components/ui/formField.ts). `labelVisible` defaults false: a
  // Slider has always been named, not captioned, and its consumers paint their
  // own caption (AppearanceSettings' `.aps__label` span passes the SAME string
  // twice on purpose — once to show, once to name). Defaulting true would print
  // the row's label twice.
  defineProps<
    FormFieldProps & {
      modelValue: number;
      min?: number;
      max?: number;
      step?: number;
      disabled?: boolean;
      /** Maps the value to a spoken/aria string (e.g. percent, timecode). */
      formatValue?: (v: number) => string;
    }
  >(),
  { min: 0, max: 100, step: 1, disabled: false, error: null, labelVisible: false },
);

const emit = defineEmits<{
  (e: 'update:modelValue', v: number): void;
  (e: 'change', v: number): void;
}>();

const trackEl = ref<HTMLElement | null>(null);
const dragging = ref(false);

// ui-design-056 — the contract's ids + accessible-name wiring (see formField.ts).
const { labelId, msgId } = fieldIds(useId());
const nameAttrs = computed(() => nameAria(props.label, labelId.value, props.labelVisible));

const percent = computed(() => {
  const span = props.max - props.min || 1;
  return Math.min(100, Math.max(0, ((props.modelValue - props.min) / span) * 100));
});

const valueText = computed(() =>
  props.formatValue ? props.formatValue(props.modelValue) : String(props.modelValue),
);

function clampStep(v: number): number {
  const clamped = Math.min(props.max, Math.max(props.min, v));
  const steps = Math.round((clamped - props.min) / props.step);
  const snapped = props.min + steps * props.step;
  // avoid float drift
  return Math.round(snapped * 1e6) / 1e6;
}

function setValue(v: number, fireChange = false): boolean {
  const next = clampStep(v);
  if (next === props.modelValue) return false; // no-op (e.g. arrow/End pressed at a rail)
  emit('update:modelValue', next);
  if (fireChange) emit('change', next);
  return true;
}

function valueFromClientX(clientX: number): number {
  const el = trackEl.value;
  if (!el) return props.modelValue;
  const rect = el.getBoundingClientRect();
  const ratio = rect.width ? (clientX - rect.left) / rect.width : 0;
  return props.min + ratio * (props.max - props.min);
}

function onPointerdown(e: PointerEvent) {
  if (props.disabled) return;
  // design-040: narrow `currentTarget` by shape (the cast version assumed it
  // non-null); the optional call stays — hosts without pointer capture exist.
  const el = e.currentTarget;
  if (el instanceof HTMLElement) el.setPointerCapture?.(e.pointerId);
  dragging.value = true;
  setValue(valueFromClientX(e.clientX));
}
function onPointermove(e: PointerEvent) {
  if (!dragging.value) return;
  setValue(valueFromClientX(e.clientX));
}
// Ends a drag from EITHER source: pointerup (normal release) or pointercancel
// (the browser took the gesture over — e.g. a touch-scroll/zoom takeover). Without
// the cancel path `dragging` stays true forever after a takeover, so the value
// keeps chasing a dead pointer. Mirrors player/Scrubber.vue's endDrag. The capture
// is already implicitly released on cancel, hence the defensive try/catch.
function onPointerup(e: PointerEvent) {
  if (!dragging.value) return;
  dragging.value = false;
  // design-040: shape-narrowed `currentTarget`; when the event has already
  // been redispatched off-node (null target) the cast version threw straight
  // into this same catch, so the continue-and-emit outcome is unchanged.
  const el = e.currentTarget;
  if (el instanceof HTMLElement) {
    try {
      el.releasePointerCapture?.(e.pointerId);
    } catch {
      /* capture already gone (pointercancel path) */
    }
  }
  emit('change', props.modelValue);
}

function onKeydown(e: KeyboardEvent) {
  if (props.disabled) return;
  const big = (props.max - props.min) / 10;
  // phlix-ui-design-008: `handled` now follows whether the value ACTUALLY
  // moved. At a rail end the outward key is a no-op → release it (the spatial
  // engine carries focus past the slider); the opposite direction still moves
  // and is claimed. PageUp/PageDown/Home/End share the same rail rule.
  let handled: boolean;
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowUp': handled = setValue(props.modelValue + props.step, true); break;
    case 'ArrowLeft':
    case 'ArrowDown': handled = setValue(props.modelValue - props.step, true); break;
    case 'PageUp': handled = setValue(props.modelValue + big, true); break;
    case 'PageDown': handled = setValue(props.modelValue - big, true); break;
    case 'Home': handled = setValue(props.min, true); break;
    case 'End': handled = setValue(props.max, true); break;
    default: handled = false;
  }
  if (handled) e.preventDefault();
}
</script>

<template>
  <div class="phlix-slider" :class="{ 'is-invalid': isInvalid(error) }">
    <!-- ui-design-056 — the ROOT is now the field column (label + control + error
         line), the same shape Input/Select/Combobox ship, because a slider has no
         native `<label for>` target to point at: `for` only addresses labelable
         elements and a `role="slider"` host is a div. The control therefore takes
         its name from `aria-labelledby` when the caption paints and from
         `aria-label` when it does not — exactly one of the two, never both.
         Geometry tokens stay declared here so they inherit to the control. -->
    <span v-if="label && labelVisible" :id="labelId" class="phlix-slider__label">{{ label }}</span>
    <div
      class="phlix-slider__control"
      :class="{ 'is-disabled': disabled }"
      role="slider"
      :tabindex="disabled ? -1 : 0"
      :aria-label="nameAttrs['aria-label']"
      :aria-labelledby="nameAttrs['aria-labelledby']"
      v-bind="errorAria(error, msgId)"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="modelValue"
      :aria-valuetext="valueText"
      :aria-disabled="disabled || undefined"
      aria-orientation="horizontal"
      @keydown="onKeydown"
    >
      <div
        ref="trackEl"
        class="phlix-slider__track"
        @pointerdown="onPointerdown"
        @pointermove="onPointermove"
        @pointerup="onPointerup"
        @pointercancel="onPointerup"
      >
        <div class="phlix-slider__fill" :style="{ width: percent + '%' }"></div>
        <div class="phlix-slider__thumb" :style="{ left: percent + '%' }"></div>
      </div>
    </div>
    <p :id="msgId" class="phlix-slider__error" aria-live="polite">{{ error || '' }}</p>
  </div>
</template>

<style scoped>
.phlix-slider {
  /* phlix-ui-design-061 / S-ui-design-45 — geometry is token-driven. The
     component-local aliases read --thumb-size / --track-height with the ORIGINAL
     literals as fallbacks, so a non-TV host renders byte-identical pixels to the
     pre-token rule; the 10-foot bump is owned by tokens/tv.css (this stylesheet
     must never grow its own TV selector — same token-ownership law Menu.test.ts
     pins for the focus ring). */
  --_thumb: var(--thumb-size, 14px);
  --_track: var(--track-height, 5px);
  /* S-design-020 (ui-design-025) — invisible hit band. The visible rail is
     --_track tall (5px on a non-TV host: far below anything a thumb or a D-pad
     can land on), so the TRACK owns a --_hit-tall transparent band centered on
     itself. --_hit-pad is the overhang past the rail; --_hit is that overhang
     doubled, floored at the 24px minimum-target rule so a host that shrinks
     the rail still cannot shrink the band below 24px. Deriving the band from
     --_track is what makes it grow with the rail on a TV host — the bump
     stays token-owned, exactly like the thumb/track aliases above. */
  --_hit-pad: 10px;
  --_hit: max(24px, calc(var(--_track) + 2 * var(--_hit-pad)));
  /* ui-design-056 — the root is the field COLUMN (caption, control, error line),
     matching Input/Select/Combobox; the geometry aliases stay here so they
     inherit into the control below. */
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
/* ui-design-056 — the interactive box. Everything that used to hang off the root
   (focus ring, disabled dimming, hover/focus thumb scaling) moved here with it,
   so the 5px rail, the >=24px hit band and the 14px thumb keep their old pixels. */
.phlix-slider__control {
  display: flex;
  align-items: center;
  padding-block: var(--space-2);
  touch-action: none;
}
.phlix-slider__label { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--text); }
.phlix-slider__error {
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.2;
  color: var(--error);
}
/* Height is reserved ONLY while the line carries text: the node must stay
   mounted-but-zero-height when valid, because an aria-live region that mounts
   with its content is not reliably announced. */
.phlix-slider__error:not(:empty) { min-height: 1em; }
/* ui-design-056 — the invalid read. Plain var(--error), deliberately NOT a
   color-mix interpolation: the rail has no border to tint, so the accent
   itself carries the state, and that keeps this rule out of the CU-076
   @supports-not dance the bordered members need. */
.phlix-slider.is-invalid .phlix-slider__fill { background: var(--error); }
.phlix-slider.is-invalid .phlix-slider__thumb { background: var(--error); }
.phlix-slider__control:focus-visible { outline: none; }
.phlix-slider__control.is-disabled { opacity: 0.5; pointer-events: none; }
.phlix-slider__track {
  position: relative;
  /* S-design-020: the band below is z-index:-1, and a negative child without a
     stacking context here would be promoted to an ANCESTOR context, where that
     ancestor's own background paints over the band and swallows the very
     pointerdown it exists to catch. `isolate` keeps the -1 local to the track. */
  isolation: isolate;
  width: 100%;
  height: var(--_track);
  border-radius: var(--radius-full);
  background: var(--surface-3);
  cursor: pointer;
}
/* S-design-020 (ui-design-025) — the invisible >=24px hit band. Pseudo-elements
   are hit-tested as part of their originating element, so a pointerdown anywhere
   in the band runs the track's own onPointerdown and the existing
   clientX→value mapping scrubs unchanged. Paint-neutral: no background, and
   z-index:-1 so the band can never steal a click that lands on a real control.
   inset-inline stays 0 — the band is exactly the rail's width, so the rails at
   0% and 100% keep their old geometry (clampStep would absorb an overshoot, but
   there is none to absorb). */
.phlix-slider__track::before {
  content: '';
  position: absolute;
  inset-block: calc((var(--_track) - var(--_hit)) / 2);
  inset-inline: 0;
  z-index: -1;
}
.phlix-slider__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--accent);
}
.phlix-slider__thumb {
  position: absolute;
  top: 50%;
  width: var(--_thumb);
  height: var(--_thumb);
  border-radius: 50%;
  background: var(--accent);
  transform: translate(-50%, -50%);
  box-shadow: var(--shadow-2);
  transition: transform var(--dur-fast) var(--ease-spring), box-shadow var(--dur-base) var(--ease-out);
}
.phlix-slider__control:hover .phlix-slider__thumb { transform: translate(-50%, -50%) scale(1.1); }
.phlix-slider__control:focus-visible .phlix-slider__thumb {
  box-shadow: 0 0 0 4px var(--accent-ring), var(--shadow-2);
}
@media (prefers-reduced-motion: reduce) {
  .phlix-slider__thumb { transition: none; }
  .phlix-slider__control:hover .phlix-slider__thumb { transform: translate(-50%, -50%); }
}
</style>
