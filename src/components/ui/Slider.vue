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
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    label?: string;
    /** Maps the value to a spoken/aria string (e.g. percent, timecode). */
    formatValue?: (v: number) => string;
  }>(),
  { min: 0, max: 100, step: 1, disabled: false },
);

const emit = defineEmits<{
  (e: 'update:modelValue', v: number): void;
  (e: 'change', v: number): void;
}>();

const trackEl = ref<HTMLElement | null>(null);
const dragging = ref(false);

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
  <div
    class="phlix-slider"
    :class="{ 'is-disabled': disabled }"
    role="slider"
    :tabindex="disabled ? -1 : 0"
    :aria-label="label"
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
  display: flex;
  align-items: center;
  padding-block: var(--space-2);
  touch-action: none;
}
.phlix-slider:focus-visible { outline: none; }
.phlix-slider.is-disabled { opacity: 0.5; pointer-events: none; }
.phlix-slider__track {
  position: relative;
  width: 100%;
  height: var(--_track);
  border-radius: var(--radius-full);
  background: var(--surface-3);
  cursor: pointer;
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
.phlix-slider:hover .phlix-slider__thumb { transform: translate(-50%, -50%) scale(1.1); }
.phlix-slider:focus-visible .phlix-slider__thumb {
  box-shadow: 0 0 0 4px var(--accent-ring), var(--shadow-2);
}
@media (prefers-reduced-motion: reduce) {
  .phlix-slider__thumb { transition: none; }
  .phlix-slider:hover .phlix-slider__thumb { transform: translate(-50%, -50%); }
}
</style>
