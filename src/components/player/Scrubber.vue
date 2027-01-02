<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Scrubber (R3.2) — the player's rich seek bar.
 *
 * Ports the locked R0 art direction (`player-chrome.html`): a buffered range
 * behind the played fill, a draggable head, chapter ticks, and a hover/drag
 * **scrub preview** (a thumbnail when the host supplies one, else a formatted
 * timestamp bubble). Pointer-events based so mouse + touch drag identically.
 *
 * Driven purely by props (position/duration/buffered/chapters/thumbnailAt) and
 * emits `seek` (seconds) on drag-end and keyboard navigation, plus `scrub-start`/`scrub-end`
 * so the host can suspend chrome auto-hide. The slider owns its own keyboard contract
 * (arrows ±5s, Home/End); the global player shortcut map is R3.3. Keyboard seeks
 * arm a brief preview too (finding phlix-ui-player-056) so arrow-navigation is not blind.
 */
import { ref, computed, onBeforeUnmount } from 'vue';
import { formatTime } from './format-time';
import { useMessages } from '../../composables/useMessages';
import { TRICKPLAY_SPRITE_COLUMNS, type TrickplayParts } from '../../composables/useTrickplay';

// Aliased to avoid colliding with the `t` chapter-tick loop variable in the template.
const { t: translate } = useMessages();

export interface Chapter {
  /** Chapter start, in seconds. */
  start: number;
  /** Chapter end, in seconds (used for duration display in chapter list). */
  end?: number;
  title?: string;
}

const props = withDefaults(
  defineProps<{
    position: number;
    duration: number;
    buffered?: number;
    /** Chapter markers — rendered as ticks when present. */
    chapters?: Chapter[];
    /**
     * Optional preview-thumbnail source for a given time. A plain string is a
     * single image (cover-scaled, legacy host path); a {@link TrickplayParts}
     * object is a sprite-sheet cell composed into valid CSS here from the
     * server-advertised grid (finding phlix-ui-player-001).
     */
    thumbnailAt?: (seconds: number) => string | TrickplayParts | null | undefined;
    /** Seconds the arrow keys nudge by. */
    step?: number;
  }>(),
  { buffered: 0, chapters: () => [], step: 5 },
);

const emit = defineEmits<{
  (e: 'seek', seconds: number): void;
  (e: 'scrub-start'): void;
  (e: 'scrub-end'): void;
}>();

const trackEl = ref<HTMLElement | null>(null);
const dragging = ref(false);
const hovering = ref(false);
const dragRatio = ref(0);
const hoverRatio = ref(0);
/** Position fraction armed by the last keyboard seek, or null when hidden (056). */
const keyboardRatio = ref<number | null>(null);
/** How long a keyboard-armed preview stays up after the last seek key. */
const KEYBOARD_PREVIEW_HIDE_MS = 1600;
let keyboardHideTimer: ReturnType<typeof setTimeout> | null = null;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Arm (or re-arm on a successive key) the transient keyboard seek preview. */
function showKeyboardPreview(ratio: number): void {
  keyboardRatio.value = clamp01(ratio);
  if (keyboardHideTimer !== null) {
    clearTimeout(keyboardHideTimer);
  }
  keyboardHideTimer = setTimeout(() => {
    keyboardHideTimer = null;
    keyboardRatio.value = null;
  }, KEYBOARD_PREVIEW_HIDE_MS);
}
/** Drop the keyboard preview and its pending hide timer (pointer takeover / unmount). */
function clearKeyboardPreview(): void {
  if (keyboardHideTimer !== null) {
    clearTimeout(keyboardHideTimer);
    keyboardHideTimer = null;
  }
  keyboardRatio.value = null;
}
onBeforeUnmount(clearKeyboardPreview);

const playedRatio = computed(() =>
  dragging.value
    ? dragRatio.value
    : props.duration > 0
      ? clamp01(props.position / props.duration)
      : 0,
);
const bufferedRatio = computed(() => (props.duration > 0 ? clamp01(props.buffered / props.duration) : 0));

const previewActive = computed(
  () => (dragging.value || hovering.value || keyboardRatio.value !== null) && props.duration > 0,
);
const previewRatio = computed(() =>
  dragging.value ? dragRatio.value : hovering.value ? hoverRatio.value : keyboardRatio.value ?? 0,
);
const previewTime = computed(() => previewRatio.value * props.duration);
const previewThumb = computed(() => (previewActive.value ? props.thumbnailAt?.(previewTime.value) ?? null : null));
/** Quote + escape a (possibly server-supplied) thumbnail URL so it can't break
 *  out of the CSS `url()` declaration. */
const thumbCssUrl = (raw: string): string => `url("${raw.replace(/[\\"]/g, '\\$&').replace(/[\r\n]/g, '')}")`;
/**
 * Inline style for the preview thumb. Sprite PARTS compose a position + size
 * over the sheet (drawn TRICKPLAY_SPRITE_COLUMNS * 100% wide so one cell fills
 * the box and the percent position selects the cell); a legacy plain string
 * keeps the class-provided cover behaviour untouched (finding phlix-ui-player-001(b)).
 */
const previewThumbStyle = computed((): Record<string, string> => {
  const thumb = previewThumb.value;
  if (thumb === null) return {};
  if (typeof thumb === 'string') return { backgroundImage: thumbCssUrl(thumb) };
  return {
    backgroundImage: thumbCssUrl(thumb.url),
    backgroundPosition: `${thumb.x}% ${thumb.y}%`,
    backgroundSize: `${TRICKPLAY_SPRITE_COLUMNS * 100}% auto`,
  };
});
/** Keep the bubble within the track so the 152px thumb doesn't overflow the ends. */
const previewLeft = computed(() => `${Math.min(96, Math.max(4, previewRatio.value * 100))}%`);

const ticks = computed(() =>
  props.duration > 0
    ? props.chapters.filter((c) => c.start > 0 && c.start < props.duration).map((c) => ({ ...c, ratio: c.start / props.duration }))
    : [],
);

function ratioFromEvent(e: PointerEvent): number {
  const el = trackEl.value;
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0) return 0;
  return clamp01((e.clientX - rect.left) / rect.width);
}

function onPointerDown(e: PointerEvent): void {
  if (props.duration <= 0) return;
  clearKeyboardPreview();
  dragging.value = true;
  try {
    trackEl.value?.setPointerCapture?.(e.pointerId);
  } catch {
    /* jsdom / unsupported — ignore */
  }
  const r = ratioFromEvent(e);
  dragRatio.value = r;
  emit('scrub-start');
  // NOTE: no emit('seek') here — preview renders from dragRatio without
  // issuing a seek.  A single seek fires on scrub-end/release (X1: removes
  // the load at source before server SV-4.2 and hub HB-4.9 wire the
  // scrub→encode→cancel chain).
  e.preventDefault();
}
function onPointerMove(e: PointerEvent): void {
  const r = ratioFromEvent(e);
  hoverRatio.value = r;
  if (dragging.value) {
    dragRatio.value = r;
    // NOTE: no emit('seek') here — preview updates instantly from dragRatio
    // (compositor-only scaleX).  Seek fires only once on drag release (endDrag).
  }
}
function endDrag(e: PointerEvent): void {
  if (!dragging.value) return;
  dragging.value = false;
  try {
    trackEl.value?.releasePointerCapture?.(e.pointerId);
  } catch {
    /* ignore */
  }
  // Emit exactly one seek on release — this is the client end of the
  // scrub→encode→cancel chain (X1).  Removing per-pointermove seeks removes
  // the load at source before server SV-4.2 and hub HB-4.9 implement the
  // backend cancellation.
  emit('seek', dragRatio.value * props.duration);
  emit('scrub-end');
}
function onPointerEnter(): void {
  clearKeyboardPreview();
  hovering.value = true;
}
function onPointerLeave(): void {
  hovering.value = false;
}

function onKeydown(e: KeyboardEvent): void {
  const dur = props.duration;
  if (dur <= 0) return;
  let next: number | null;
  switch (e.key) {
    case 'ArrowLeft':
      next = Math.max(0, props.position - props.step);
      break;
    case 'ArrowRight':
      next = Math.min(dur, props.position + props.step);
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = dur;
      break;
    default:
      return;
  }
  emit('seek', next);
  showKeyboardPreview(next / dur);
  e.preventDefault();
}

defineExpose({ playedRatio, previewActive });
</script>

<template>
  <div
    ref="trackEl"
    class="scrubber"
    role="slider"
    tabindex="0"
    aria-orientation="horizontal"
    :aria-valuemin="0"
    :aria-valuemax="Math.round(duration)"
    :aria-valuenow="Math.round(position)"
    :aria-valuetext="formatTime(position)"
    :aria-label="translate('player.seek')"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="endDrag"
    @pointercancel="endDrag"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @keydown="onKeydown"
  >
    <div class="scrubber__track">
      <!-- Fills are driven by a compositor-only `transform: scaleX()` (origin
           inline-start) rather than `width`, so the per-frame playback/drag
           updates don't trigger layout/paint (R6.3). The 14px head keeps a
           position binding (a single out-of-flow element — isolated, negligible
           layout).
           ui-player-086 / S-player-051: every percentage anchor below is
           `inset-inline-start`, not physical `left` — identical under ltr,
           mirrored under rtl. The self-centring `translate(-50%, …)` in the
           style block stays physical (it is a size-relative nudge, not an
           edge); a real RTL locale must revisit it. -->
      <div class="scrubber__buffered" :style="{ transform: `scaleX(${bufferedRatio})` }" />
      <div class="scrubber__played" :style="{ transform: `scaleX(${playedRatio})` }" />
      <span
        v-for="(t, i) in ticks"
        :key="i"
        class="scrubber__tick"
        :style="{ insetInlineStart: `${t.ratio * 100}%` }"
        :title="t.title"
      />
      <div class="scrubber__head" :class="{ 'is-dragging': dragging }" :style="{ insetInlineStart: `${playedRatio * 100}%` }" />
    </div>

    <div
      v-if="previewActive"
      class="scrubber__preview"
      :style="{ insetInlineStart: previewLeft }"
      aria-hidden="true"
    >
      <div v-if="previewThumb" class="scrubber__thumb" :style="previewThumbStyle" />
      <span class="scrubber__time numeric">{{ formatTime(previewTime) }}</span>
    </div>
  </div>
</template>

<style scoped>
.scrubber {
  position: relative;
  height: 24px;
  display: flex;
  align-items: center;
  cursor: pointer;
  touch-action: none;
  /* exposed ends clear the device insets (phlix-ui-player-055) through the
     token layer in the belt form (shell-056 / S-design-035): the token IS
     `env(safe-area-inset-X, 0px)` on :root, so the track computes unchanged
     (env() is 0px on normal hosts) but now reads a themed metric instead of a
     raw device readout, and off the token sheet the belt reproduces the old
     rule byte-for-byte. */
  padding-inline: var(--safe-area-left, env(safe-area-inset-left, 0px)) var(--safe-area-right, env(safe-area-inset-right, 0px));
}
/* TV overscan (phlix-ui-player-010 / S-player-011): on data-tv the track
   ends clear max(device inset, 3% floor) via the --tv-safe-area token, so a
   cropped panel never eats the scrub head's travel at 0/100%. Belt form —
   off the marker (or without the token sheet) the fallback reproduces the
   base rule byte-for-byte. */
[data-tv] .scrubber {
  padding-inline: var(--tv-safe-area-left, env(safe-area-inset-left, 0px)) var(--tv-safe-area-right, env(safe-area-inset-right, 0px));
}
/* D-pad/touch hit-pad (phlix-ui-player-055): the visible bar stays 24px, but
   an invisible 10px vertical / 8px horizontal overhang belongs to the host
   element, so pointer/keyboard events near the bar land on the slider.
   Hit box = 24 + 2*10 = 44px tall (min-target rule); the horizontal overshoot
   is safe because ratioFromEvent clamps the ratio to 0..1. */
.scrubber::before {
  content: '';
  position: absolute;
  inset: -10px -8px;
  z-index: -1; /* paint behind sibling controls so the pad never steals a click that lands on a real button */
}
.scrubber:focus-visible {
  outline: none;
}
.scrubber:focus-visible .scrubber__track {
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.scrubber__track {
  position: relative;
  width: 100%;
  height: 5px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.22);
}
/* Fills span the full track (inset:0) and are scaled horizontally from the
   inline-start edge — `transform: scaleX(ratio)` composites, so per-frame
   timeupdate/drag updates skip layout + paint (R6.3).
   ui-player-086 / S-player-051: the origin is declared twice on purpose. The
   physical `left` is the fallback (identical LTR rendering in every browser,
   including one that does not resolve a logical origin keyword); the logical
   `inline-start` is the enhancement that mirrors the fill under a right-to-left
   writing mode where supported. LTR lands on the left edge either way. */
.scrubber__buffered {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgba(255, 255, 255, 0.34);
  transform-origin: left center;
  transform-origin: inline-start center;
}
.scrubber__played {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--accent);
  box-shadow: 0 0 10px var(--accent);
  transform-origin: left center;
  transform-origin: inline-start center;
}
.scrubber__tick {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 9px;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.5);
  border-radius: 1px;
}
.scrubber__head {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent);
  transform: translate(-50%, -50%);
  box-shadow: 0 0 0 4px rgba(245, 165, 36, 0.3), var(--shadow-2);
  transition: transform var(--dur-fast) var(--ease-out);
}
.scrubber__head.is-dragging {
  transform: translate(-50%, -50%) scale(1.2);
}

/* hover / drag preview bubble */
.scrubber__preview {
  position: absolute;
  bottom: 26px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  pointer-events: none;
}
.scrubber__thumb {
  width: 152px;
  aspect-ratio: 16 / 9;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow: var(--shadow-3);
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}
.scrubber__time {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: #fff;
  background: rgba(0, 0, 0, 0.8);
  padding: 2px var(--space-2);
  border-radius: var(--radius-sm);
}

@media (prefers-reduced-motion: reduce) {
  .scrubber__head {
    transition: none;
  }
}
</style>
