<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Button — token-driven action button (R0.4a).
 *
 * Variants: solid (accent) · ghost · outline · subtle · danger.
 * Sizes: sm · md · lg (height from the density scale).
 * Loading shows a spinner + sets aria-busy and blocks interaction — but NOT via
 * the native `disabled` attribute: a native-disabled button is dropped from the
 * sequential focus order, so focus on a submit-as-you-save button vanishes to
 * <body> the moment `loading` flips true (ui review webux #13, CU-117). While
 * loading the element stays focusable and announces `aria-disabled="true"`;
 * activation is blocked by the click/submit guards below. The explicit
 * `disabled` prop still maps to the native attribute (unchanged contract).
 * Optional leftIcon / rightIcon (Lucide names). Keyboard + :focus-visible ring,
 * reduced-motion aware.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import Icon, { type IconName } from '../Icon.vue';

const props = withDefaults(
  defineProps<{
    variant?: 'solid' | 'ghost' | 'outline' | 'subtle' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
    leftIcon?: IconName;
    rightIcon?: IconName;
  }>(),
  { variant: 'solid', size: 'md', type: 'button', loading: false, disabled: false, block: false },
);

const rootEl = ref<HTMLButtonElement | null>(null);

/**
 * Click guard for the loading state (CU-117): the element is no longer
 * native-disabled while loading, so consumer click listeners (fallthrough
 * `@click`) would fire. This listener is bound in the component's own
 * template, so Vue attaches it before merged fallthrough listeners —
 * stopImmediatePropagation() here keeps the activation from reaching them.
 */
function onActivationGuard(event: MouseEvent): void {
  if (!props.loading) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

/**
 * A <button type="submit" loading> must not submit its form: with the native
 * attribute gone, the browser would honor Enter/click submission. Capture-phase
 * listener on the closest owning form; only submissions this button originates
 * (SubmitEvent.submitter === us) are blocked — other controls in the same form
 * keep working.
 */
function onFormSubmitGuard(event: Event): void {
  if (!props.loading) return;
  // Shape-narrowing, not a cast (design-040): an event without a `submitter`
  // property (synthetic plain `Event('submit')`) is — as the cast version
  // already behaved — not a submission this button originates.
  if (!('submitter' in event) || event.submitter !== rootEl.value) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

let boundForm: HTMLFormElement | null = null;

onMounted(() => {
  const form = rootEl.value?.closest('form');
  if (!form) return;
  form.addEventListener('submit', onFormSubmitGuard, true);
  boundForm = form;
});

onBeforeUnmount(() => {
  boundForm?.removeEventListener('submit', onFormSubmitGuard, true);
  boundForm = null;
});
</script>

<template>
  <button
    ref="rootEl"
    :type="type"
    class="phlix-btn"
    :class="[`phlix-btn--${variant}`, `phlix-btn--${size}`, { 'phlix-btn--block': block, 'is-loading': loading }]"
    :disabled="disabled || undefined"
    :aria-disabled="loading || undefined"
    :aria-busy="loading || undefined"
    @click="onActivationGuard"
  >
    <span v-if="loading" class="phlix-btn__spinner"><Icon name="spinner" /></span>
    <Icon v-if="leftIcon && !loading" :name="leftIcon" class="phlix-btn__icon" />
    <span class="phlix-btn__label"><slot /></span>
    <Icon v-if="rightIcon" :name="rightIcon" class="phlix-btn__icon" />
  </button>
</template>

<style scoped>
.phlix-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: var(--control-h);
  padding-inline: var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  font-family: var(--font-sans);
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  letter-spacing: var(--tracking-snug);
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-spring),
    box-shadow var(--dur-base) var(--ease-out);
}
.phlix-btn:active:not(:disabled):not(.is-loading) { transform: scale(0.97); }
.phlix-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.phlix-btn:disabled { opacity: 0.55; cursor: not-allowed; }
/* Loading keeps the element focusable (CU-117), so it wears the disabled
   look through the class rather than the native attribute. */
.phlix-btn.is-loading { opacity: 0.55; cursor: not-allowed; }
.phlix-btn--block { width: 100%; }

/* sizes */
.phlix-btn--sm { height: calc(var(--control-h) - 6px); font-size: var(--text-xs); padding-inline: var(--space-3); }
.phlix-btn--lg { height: calc(var(--control-h) + 6px); font-size: var(--text-base); padding-inline: var(--space-5); }

/* variants */
.phlix-btn--solid {
  background: var(--accent);
  color: var(--text-on-accent);
  box-shadow: var(--shadow-1);
}
.phlix-btn--solid:hover:not(:disabled):not(.is-loading) { background: var(--accent-hover); box-shadow: var(--glow-amber); }
.phlix-btn--solid:active:not(:disabled):not(.is-loading) { background: var(--accent-active); }

.phlix-btn--ghost { background: transparent; color: var(--text-muted); }
.phlix-btn--ghost:hover:not(:disabled):not(.is-loading) { background: var(--surface-2); color: var(--text); }

.phlix-btn--outline { background: transparent; color: var(--text); border-color: var(--border-strong); }
.phlix-btn--outline:hover:not(:disabled):not(.is-loading) { border-color: var(--accent-ring); color: var(--accent-text); }

.phlix-btn--subtle { background: var(--surface-2); color: var(--text); }
.phlix-btn--subtle:hover:not(:disabled):not(.is-loading) { background: var(--surface-3); }

/* phlix-tokens-016 / S-tokens-17: the old var(--danger*) fallbacks baked
   Tailwind red-600/700/800 forks that no theme ever defined (--danger* is
   undefined estate-wide), silently forking the danger surface off the
   package ramp. Canonical: --error (theme-aware).
   ui-design-002 / S-design-002: the INK was a flat #fff. That is legible on
   Daylight's deep red (--error #ad3530 → 6.31:1) but not on the light coral
   Nocturne and Midnight ship in the same seat (#ef5e57 → 3.28:1, under AA).
   --error is a package token this repo must not fork, so the ink follows the
   fill's polarity exactly as the solid variant already does: the dark themes
   wear the estate's certified contrast ink (--text-on-accent = --accent-contrast,
   5.21:1 on the coral) and Daylight keeps white. The shade ladder steps AWAY
   from the ink it has to clear, toward --shade-toward, because a toward-black
   ladder is arithmetically impossible for the coral: its 70% step (L 0.124) is
   too dark for any dark ink and too light for white. Measured rest/hover/active
   — nocturne and midnight 5.21 / 6.15 / 7.38, daylight 6.31 / 7.93 / 10.00,
   every state of every theme over 4.5:1, pinned by src/tokens/contrast.test.ts.
   Per the CU-076 doctrine (review ui__crossfe; the dvh block in Player.vue is
   the origin) the modern color-mix() rule stands alone and its static fallback
   lives in the @supports-not block below — a duplicate declaration pair is what
   CU-076 explicitly rejects, since minification may collapse it and leave floor
   engines with no background at all. The floor paint is the flat theme-aware
   --error, which clears AA in all three themes against the per-theme ink, so
   no engine is left below the threshold. */
.phlix-btn--danger { background: var(--error); color: var(--text-on-accent); --shade-toward: #fff; box-shadow: var(--shadow-1); }
[data-theme='daylight'] .phlix-btn--danger { color: #fff; --shade-toward: #000; }
.phlix-btn--danger:hover:not(:disabled):not(.is-loading) { background: color-mix(in srgb, var(--error) 85%, var(--shade-toward)); }
.phlix-btn--danger:active:not(:disabled):not(.is-loading) { background: color-mix(in srgb, var(--error) 70%, var(--shade-toward)); }
/* CU-076 fallback: engines below the declared floor that cannot parse
   color-mix() (Tizen 6.5's Chromium) keep the flat theme-aware --error on
   hover/active. Unlike the rgba-literal approximations sibling sites use,
   var(--error) stays palette-correct for every theme — it is a plain color
   any floor engine resolves. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .phlix-btn--danger:hover:not(:disabled):not(.is-loading) { background: var(--error); }
  .phlix-btn--danger:active:not(:disabled):not(.is-loading) { background: var(--error); }
}

.phlix-btn__icon { font-size: 1.15em; }
.phlix-btn__spinner { display: inline-flex; font-size: 1.15em; animation: phlix-btn-spin 0.7s linear infinite; }
.phlix-btn.is-loading .phlix-btn__label { opacity: 0.85; }

@keyframes phlix-btn-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .phlix-btn { transition: none; }
  .phlix-btn:active:not(:disabled) { transform: none; }
  .phlix-btn__spinner { animation-duration: 1.4s; }
}
</style>
