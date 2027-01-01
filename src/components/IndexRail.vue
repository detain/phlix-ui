<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
import type { IndexBucket } from '../api/index-buckets';

withDefaults(
  defineProps<{
    buckets: IndexBucket[];
    cssPrefix?: string;
    navLabel?: string;
  }>(),
  {
    cssPrefix: 'index-rail',
    navLabel: 'Jump to a bucket',
  },
);
const emit = defineEmits<{ (e: 'jump', offset: number): void }>();
</script>

<template>
  <nav class="index-rail" :aria-label="navLabel">
    <button
      v-for="b in buckets"
      :key="b.key"
      type="button"
      :class="[`${cssPrefix}__btn`, { 'is-empty': b.count === 0 }]"
      :disabled="b.count === 0"
      :aria-label="b.ariaLabel ?? `Jump to ${b.label} (${b.count})`"
      @click="emit('jump', b.offset)"
    >
      <span class="index-rail__label">{{ b.label }}</span>
      <!-- Revealed on hover/focus: the FULL label as a pill sliding out to the
           inline-start side (left in LTR, right under dir=rtl), so labels wider
           than the rail (years, genres, runtime ranges) are readable without
           permanently widening the rail. -->
      <span class="index-rail__full" aria-hidden="true">{{ b.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.index-rail {
  position: fixed;
  /* S-design-041 (ui-design-057): inline-end gutter — the rail docks to the
     reading edge, mirroring under dir=rtl (identical LTR: === right). */
  inset-inline-end: var(--space-1);
  top: 50%;
  transform: translateY(-50%);
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
  padding: var(--space-2) 2px;
  border-radius: var(--radius-lg);
  /* phlix-ui-design-025 (S-ui-design-21) — NO live backdrop-filter here. This
     rail is position:fixed and always mounted beside the bucket grid; a
     blur(8px) there repaints the blurred region EVERY frame over a scrolling
     poster wall on the lowest-end estate webviews (tizen/roku-adjacent). The
     solid semi-transparent glass-strong token keeps labels readable instead
     (same idiom as the FilterBar sticky cure); the hover/focus label pill
     already rests on --surface-3 — no transient blur variant ships here. */
  background: var(--surface-glass-strong);
  font-size: var(--text-2xs, 0.7rem);
  font-weight: var(--font-semibold);
  font-variant-numeric: tabular-nums;
  user-select: none;
  max-height: 80vh;
  overflow-y: auto;
  overflow-x: visible;
}
.index-rail__btn,
[class$="__btn"] {
  position: relative;
  min-width: 1.5em;
  /* Fit short labels (letters, 4-digit years, ratings) fully; longer labels
     (genres, "1-30min") truncate here and reveal in full on hover/focus. */
  max-width: 5em;
  height: 1.4em;
  padding: 0 3px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  transition:
    color var(--dur-fast) var(--ease-out),
    background var(--dur-fast) var(--ease-out);
}
.index-rail__label {
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* phlix-ui-design-046 / S-design-034 (TV-014) — 10-foot hit-box floor. The
   jump pills ride the rail's em sizing (height 1.4em on a --text-2xs root),
   which the TV type ramp still leaves ~20-22px — under the TV control tier
   this repo itself defines (tv.css [data-tv] --control-h: 3.25rem ≈ 52px),
   so a remote pointer could barely acquire a bucket. min-* is a true floor
   (it beats the em basis exactly like the S-ui-pages-38 thumbnail floor —
   the repo-first component-local [data-tv] precedent; the no-local-[data-tv]
   prohibition is ring-only, and the ring is untouched here). The value
   DERIVES rather than forks: --tv-control-min is the acceptance token and
   the future owner of this floor (S-design-021 files it into tv.css, which
   this step does not lock); until it exists the chain falls through to
   --control-h — the same token tv.css scales under the same flag — with the
   literal mirrored as the token-less last resort (Slider design-061
   var-read idiom: fallback = the pre-cure value, so pointer hosts and any
   host without the token layer compute byte-identical pixels; the floor
   rule is [data-tv]-scoped and never applies to them). */
[data-tv] .index-rail__btn,
[data-tv] [class$="__btn"] {
  min-width: var(--tv-control-min, var(--control-h, 3.25rem));
  min-height: var(--tv-control-min, var(--control-h, 3.25rem));
}
.index-rail__btn:hover:not(:disabled),
[class$="__btn"]:hover:not(:disabled) {
  color: var(--accent-text);
  background: var(--surface-2, rgba(255, 255, 255, 0.08));
}
.index-rail__btn:focus-visible,
[class$="__btn"]:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--accent-ring);
}
.index-rail__btn.is-empty,
[class$="__btn"].is-empty {
  color: var(--text-faint, rgba(255, 255, 255, 0.25));
  cursor: default;
}

/* The full-label pill: hidden by default, slides out to the inline-start side
   on hover/focus so the complete text is readable even when the button clips
   it. S-design-041 (ui-design-057): logical end edge — under dir=rtl the rail
   docks left and the pill slides out to the right; LTR is unchanged. */
.index-rail__full {
  position: absolute;
  inset-inline-end: calc(100% + 4px);
  top: 50%;
  transform: translateY(-50%);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: var(--surface-3, rgba(20, 20, 20, 0.92));
  color: var(--text);
  white-space: nowrap;
  box-shadow: var(--shadow-2);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease-out);
}
.index-rail__btn:hover:not(:disabled) .index-rail__full,
.index-rail__btn:focus-visible .index-rail__full {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .index-rail__btn,
  [class$="__btn"],
  .index-rail__full {
    transition: none;
  }
}
@media (max-width: 640px) {
  .index-rail {
    display: none;
  }
}
</style>
