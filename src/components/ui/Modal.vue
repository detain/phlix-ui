<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Modal — accessible centered dialog (R0.4d).
 *
 *   <Modal v-model="open" title="Confirm">…<template #footer>…</template></Modal>
 *
 * role="dialog" aria-modal; focus-trap + scroll-lock + Esc + backdrop-click to
 * close (Teleported to <body>). Focus returns to the opener on close. Title wires
 * aria-labelledby; an optional close button is built in. Reduced-motion aware.
 *
 * S-design-009: the built-in close button carries `OVERLAY_CLOSE_ATTR`, so the
 * trap's OPEN LANDING steps over it onto the first real control instead of
 * starting on the dismiss affordance; `initialFocus` overrides the landing
 * outright. The ✕ stays in the Tab ring and stays clickable either way.
 */
import { computed, ref, useId } from 'vue';
import IconButton from './IconButton.vue';
import { OVERLAY_CLOSE_ATTR, useFocusTrap, type InitialFocusTarget } from './useFocusTrap';
import { useMessages } from '../../composables/useMessages';

const { t } = useMessages();

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title?: string;
    /** Allow closing via Esc / backdrop. Default true. */
    dismissible?: boolean;
    /** Hide the built-in close button. */
    hideClose?: boolean;
    /**
     * Panel max-width. `sm` 24rem · `md` 32rem (default) · `lg` 48rem · `xl` min(90vw, 72rem).
     * `xl` is used by the admin plugin Configure modal for its wide schema-driven form.
     */
    size?: 'sm' | 'md' | 'lg' | 'xl';
    /**
     * S-design-009: where focus lands when the dialog opens — a CSS selector
     * matched INSIDE the panel, an element, or a function returning either
     * (re-read on every open). Optional: with nothing passed the default
     * landing skips the header close ✕ and takes the first real control, a
     * form field when the body has one, else the first footer action.
     */
    initialFocus?: InitialFocusTarget;
  }>(),
  { dismissible: true, hideClose: false, size: 'md', initialFocus: undefined },
);

const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void; (e: 'close'): void }>();

/* phlix-ui-design-011: the focus trap + scroll lock react to the SAME
 * reactive source the template renders below (`v-if="modelValue"`), not a
 * local `ref` echoed from the prop. The old two-way mirror gave one dialog
 * two sources of truth: whenever the echo and the prop parted ways — a
 * lagged echo, any future local writer — the trap half-deactivated over a
 * still-rendered panel (focus escapes the dialog, body scroll-lock releases
 * early) or the reverse (a lock left held on an unmounted one). Single
 * truth: the trap is active exactly while the dialog renders, and internal
 * closes (Esc / backdrop / built-in button) flip it only through the
 * `update:modelValue` emit. */
const isOpen = computed(() => props.modelValue);

const panelEl = ref<HTMLElement | null>(null);
const titleId = useId();

function close() {
  emit('update:modelValue', false);
  emit('close');
}
function onBackdrop() {
  if (props.dismissible) close();
}

useFocusTrap(panelEl, isOpen, {
  onEscape: () => {
    if (!props.dismissible) return false;
    close();
    return true;
  },
  /* S-design-009: a getter, not the value — the prop can change between opens
   * and a function target must be re-read at open time. */
  initialFocus: () => props.initialFocus,
});
</script>

<template>
  <Teleport to="body">
    <Transition name="phlix-modal">
      <div v-if="modelValue" class="phlix-modal" @pointerdown.self="onBackdrop">
        <div
          ref="panelEl"
          class="phlix-modal__panel"
          :class="`phlix-modal__panel--${size}`"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="title ? titleId : undefined"
          tabindex="-1"
        >
          <header v-if="title || !hideClose" class="phlix-modal__header">
            <h2 v-if="title" :id="titleId" class="phlix-modal__title">{{ title }}</h2>
            <IconButton
              v-if="!hideClose"
              name="x"
              :label="t('common.close')"
              size="sm"
              class="phlix-modal__close"
              v-bind="{ [OVERLAY_CLOSE_ATTR]: '' }"
              @click="close"
            />
          </header>
          <div class="phlix-modal__body"><slot /></div>
          <footer v-if="$slots.footer" class="phlix-modal__footer"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.phlix-modal {
  position: fixed;
  inset: 0;
  /* Overlay z-scale SSOT, phlix-ui-design-015: modal 1000 < menu 1050 <
     palette 1100. Each teleported layer declares its tier as a named token
     with a literal fallback, so the ordering holds even when a host app
     defines no tokens. Keep the three tiers in sync across Menu.vue,
     Modal.vue and CommandPalette.vue (pinned by Menu.test.ts). */
  z-index: var(--phlix-z-modal, 1000);
  display: grid;
  place-items: center;
  padding: var(--space-6);
  /* S-ui-design-42 / phlix-ui-design-058: theme-tuned scrim — the pair is
     declared in every built-in block of @phlix/tokens colors.css; NO literal
     fallback here (a kept literal is the divergence that regrows). */
  background: var(--scrim);
  backdrop-filter: blur(var(--scrim-blur));
}
.phlix-modal__panel {
  width: 100%;
  max-width: 32rem;
  /* dvh tracks the dynamic viewport on mobile (URL-bar collapse); the
     preceding vh declaration is the fallback for browsers without dvh
     support (phlix-ui-design-042; cf. the Menu.vue dvh gutter idiom). */
  max-height: calc(100vh - 2 * var(--space-6));
  max-height: calc(100dvh - 2 * var(--space-6));
  display: flex;
  flex-direction: column;
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-4);
  outline: none;
}
.phlix-modal__panel--sm { max-width: 24rem; }
.phlix-modal__panel--lg { max-width: 48rem; }
.phlix-modal__panel--xl { max-width: min(90vw, 72rem); }
.phlix-modal__header {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--border-subtle);
}
.phlix-modal__title {
  flex: 1;
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-tight);
}
.phlix-modal__close { margin: calc(-1 * var(--space-2)) calc(-1 * var(--space-2)) calc(-1 * var(--space-2)) auto; }
.phlix-modal__body { padding: var(--space-6); overflow-y: auto; color: var(--text-muted); }
.phlix-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--border-subtle);
}

.phlix-modal-enter-active, .phlix-modal-leave-active { transition: opacity var(--dur-base) var(--ease-out); }
.phlix-modal-enter-active .phlix-modal__panel, .phlix-modal-leave-active .phlix-modal__panel {
  transition: transform var(--dur-slow) var(--ease-spring), opacity var(--dur-base) var(--ease-out);
}
.phlix-modal-enter-from, .phlix-modal-leave-to { opacity: 0; }
.phlix-modal-enter-from .phlix-modal__panel, .phlix-modal-leave-to .phlix-modal__panel {
  transform: translateY(12px) scale(0.97);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .phlix-modal-enter-active, .phlix-modal-leave-active,
  .phlix-modal-enter-active .phlix-modal__panel, .phlix-modal-leave-active .phlix-modal__panel { transition: none; }
  .phlix-modal-enter-from .phlix-modal__panel, .phlix-modal-leave-to .phlix-modal__panel { transform: none; }
}
</style>
