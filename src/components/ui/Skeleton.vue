<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Skeleton (R0.4e) — loading placeholder. variant text|rect|circle; `lines` for
 * multi-line text. Decorative (aria-hidden); shimmer disabled under reduced-motion.
 */
withDefaults(
  defineProps<{
    variant?: 'text' | 'rect' | 'circle';
    width?: string;
    height?: string;
    radius?: string;
    lines?: number;
  }>(),
  { variant: 'rect', lines: 1 },
);
</script>

<template>
  <div v-if="variant === 'text'" class="phlix-skel-text" aria-hidden="true">
    <!-- eslint-disable plural/no-hand-rolled-plural -- `lines > 1` is a LAYOUT
         threshold, not a cardinality: the last line of a multi-line text skeleton
         is drawn short to imitate a ragged paragraph edge. '60%' is a CSS length
         and `width` is a prop; neither is a noun, so there is nothing to
         pluralise. The rule flags every `vs 1` comparison that picks a string, by
         design — that is what gives it recall over irregular plurals like
         entry/entries — so the two non-plural sites in this repo carry a reason. -->
    <span
      v-for="n in lines"
      :key="n"
      class="phlix-skel phlix-skel--text"
      :style="{ width: n === lines && lines > 1 ? '60%' : width }"
    />
    <!-- eslint-enable plural/no-hand-rolled-plural -->
  </div>
  <span
    v-else
    class="phlix-skel"
    :class="`phlix-skel--${variant}`"
    aria-hidden="true"
    :style="{ width, height, borderRadius: radius }"
  />
</template>

<style scoped>
.phlix-skel {
  position: relative;
  display: block;
  overflow: hidden;
  background: var(--surface-2);
  border-radius: var(--radius-md);
}
/*
 * Paint-cheap shimmer (phlix-ui-design-024): the highlight rides a pseudo
 * overlay animated with transform only — compositor-driven, no per-frame
 * repaint — instead of sliding a gradient across the base box.
 * `inset` longhands (not the shorthand) keep the Chrome/Edge 85 CSS floor
 * documented in cssFloorFallback.test.ts.
 */
.phlix-skel::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: linear-gradient(90deg, transparent, var(--surface-3), transparent);
  transform: translateX(-100%);
  animation: phlix-skel-shimmer 1.4s ease infinite;
}
.phlix-skel--rect { width: 100%; height: 1rem; }
.phlix-skel--circle { border-radius: var(--radius-full); aspect-ratio: 1; width: 2.5rem; }
.phlix-skel--text { height: 0.85em; border-radius: var(--radius-sm); margin-block: 0.25em; }
.phlix-skel-text { width: 100%; }
@keyframes phlix-skel-shimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) {
  .phlix-skel::before { animation: none; }
}
</style>
