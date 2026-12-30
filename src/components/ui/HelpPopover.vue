<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * HelpPopover — a (?) icon button that reveals help text in a small popover (R0.4).
 *
 *   <HelpPopover help-text="Choose a strong password" title="Password help" />
 *   <HelpPopover v-model:open="showHelp" help-text="…" />
 *
 * The popover is dismissible by: Escape key, clicking outside, or the close button.
 * On open it traps focus inside the panel; on close focus returns to the trigger.
 * Uses `useFocusTrap` for accessibility. Reduced-motion aware.
 *
 * phlix-ui-design-042 (S-design-030): `open` is a `defineModel` — the same
 * shape Menu/Select/Combobox unified on. It stays fully self-driven when
 * unbound, and `update:open` is now emitted on every internal open/close, so a
 * parent can hold the state (and force it) through `v-model:open`.
 */
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import Icon from '../Icon.vue';
import IconButton from './IconButton.vue';
import HelpText, { type HelpLink } from './HelpText.vue';
import {
  OVERLAY_CLOSE_ATTR,
  resolveOverlayLanding,
  useFocusTrap,
  type InitialFocusTarget,
} from './useFocusTrap';
import { useAnchoredPlacement } from './useAnchoredPlacement';
import { useMessages } from '../../composables/useMessages';

const { t } = useMessages();

const props = withDefaults(
  defineProps<{
    /** The help text to display inside the popover. */
    helpText: string;
    /** Optional reference links shown below the help text. */
    helpLinks?: readonly HelpLink[];
    /** Optional label for the popover header. */
    title?: string;
    /**
     * Name of the field this help belongs to. Used to build a distinct
     * accessible name for the trigger ("Help for Discovery port") so a screen
     * reader user on a tab with a dozen fields can tell the (?) buttons apart.
     */
    fieldLabel?: string;
    /**
     * S-design-009: where focus lands when the popover opens — a CSS selector
     * matched inside the panel, an element, or a function returning either
     * (re-read on every open). Optional. The default no longer lands on the
     * header close ✕: it steps over it to the first real control, which for a
     * help popover is its first reference link. A link-less popover has no
     * other control, so the step-over falls back to the ✕ rather than leaving
     * focus outside the open panel.
     */
    initialFocus?: InitialFocusTarget;
  }>(),
  { helpLinks: undefined, title: undefined, fieldLabel: undefined, initialFocus: undefined },
);

const id = `phlix-help-popover-${useId()}`;

/** Accessible name for the (?) trigger — names its field whenever we know it. */
const triggerLabel = computed(() =>
  props.fieldLabel ? t('common.helpFor', { field: props.fieldLabel }) : t('common.help'),
);

// phlix-ui-design-042 (S-design-030): local `ref(false)` was the last holdout
// of the open-state family — Menu.vue/Select.vue/Combobox.vue all drive it
// through defineModel. Contract note: `update:open` is now emitted.
const open = defineModel<boolean>('open', { default: false });
const triggerEl = ref<HTMLButtonElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);
/**
 * Anchored placement (phlix-ui-design-014 / S-ui-design-12): measure on
 * open, re-anchor on scroll/resize while open, detach on close — the same
 * shape Menu.vue uses, shared through {@see useAnchoredPlacement}.
 */
const { style: panelStyle, updatePosition } = useAnchoredPlacement(
  triggerEl,
  panelEl,
  { gap: 6, fallbackWidth: 320, fallbackHeight: 200 },
  open,
);

function openPopover() {
  if (open.value) return;
  open.value = true;
  nextTick(() => {
    updatePosition();
    // S-design-009: the shared landing resolver, NOT a `querySelector('button')`
    // that grabs the header close ✕. The trap's own activate tick runs after
    // this and re-applies the same resolver, so both paths must agree or the
    // component yanks to one control and the trap to another. The resolver is
    // the single source of that rule.
    const root = panelEl.value;
    if (root) resolveOverlayLanding(root, props.initialFocus)?.focus?.();
  });
}

function closePopover() {
  open.value = false;
  triggerEl.value?.focus();
}

function togglePopover() {
  open.value ? closePopover() : openPopover();
}

function onDocPointer(e: PointerEvent) {
  if (open.value && triggerEl.value && panelEl.value &&
    !triggerEl.value.contains(e.target as Node) &&
    !panelEl.value.contains(e.target as Node)) {
    closePopover();
  }
}

// `immediate` because the model can now be born `true`: a parent that mounts
// `<HelpPopover :open="showHelp" />` with the flag already set never produces a
// transition for this watcher to observe, so without it the outside-pointerdown
// arm would stay detached for the life of an open popover. Same law as
// useAnchoredPlacement.ts's own `immediate` watch on the same ref.
watch(
  open,
  (v) => {
    if (v) {
      document.addEventListener('pointerdown', onDocPointer, true);
    } else {
      document.removeEventListener('pointerdown', onDocPointer, true);
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointer, true);
});

// phlix-ui-design-004: this popover declares aria-modal="false" — it is NOT a
// blocking dialog, so it must not lock body scroll. The trap's default is the
// modal posture (lockScroll: true); opt out explicitly, as the other four
// non-modal overlays (ShortcutsHelp, ChapterList, CaptionsMenu, UserMenu) do.
useFocusTrap(panelEl, open, {
  lockScroll: false,
  onEscape: () => {
    closePopover();
    return true;
  },
  /* S-design-009: a getter over the prop — see the identical note in Modal.vue. */
  initialFocus: () => props.initialFocus,
});
</script>

<template>
  <span class="phlix-help-popover">
    <button
      ref="triggerEl"
      type="button"
      class="phlix-help-popover__trigger"
      :aria-expanded="open"
      :aria-controls="open ? id : undefined"
      :aria-label="triggerLabel"
      @click="togglePopover"
    >
      <Icon name="info" :size="0.9" />
      <span class="phlix-help-popover__badge">?</span>
    </button>

    <Teleport to="body">
      <Transition name="phlix-help-popover">
        <div
          v-if="open"
          :id="id"
          ref="panelEl"
          class="phlix-help-popover__panel"
          :style="panelStyle"
          role="dialog"
          aria-modal="false"
        >
          <header class="phlix-help-popover__header">
            <span class="phlix-help-popover__title">{{ title ?? t('help.defaultTitle') }}</span>
            <IconButton
              name="x"
              :label="t('common.close')"
              size="sm"
              class="phlix-help-popover__close"
              v-bind="{ [OVERLAY_CLOSE_ATTR]: '' }"
              @click="closePopover"
            />
          </header>
          <div class="phlix-help-popover__body">
            <HelpText :text="helpText" :links="helpLinks" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </span>
</template>

<style scoped>
.phlix-help-popover {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.phlix-help-popover__trigger {
  display: inline-flex;
  align-items: center;
  gap: 0;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-subtle);
  border-radius: var(--radius-sm);
  transition: color var(--dur-fast) var(--ease-out);
  position: relative;
}

.phlix-help-popover__trigger:hover {
  color: var(--text-muted);
}

.phlix-help-popover__trigger:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--accent-ring);
}

.phlix-help-popover__badge {
  position: absolute;
  top: -4px;
  right: -6px;
  font-size: 0.6rem;
  font-weight: var(--font-bold);
  line-height: 1;
  color: var(--text-muted);
  pointer-events: none;
}

.phlix-help-popover__panel {
  position: fixed;
  z-index: 500;
  width: 320px;
  max-width: calc(100vw - 16px);
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-4);
  overflow: hidden;
}

.phlix-help-popover__header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
}

.phlix-help-popover__title {
  flex: 1;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text);
}

.phlix-help-popover__close {
  margin: calc(-1 * var(--space-1));
}

.phlix-help-popover__body {
  padding: var(--space-4);
}

/* Transition */
.phlix-help-popover-enter-active,
.phlix-help-popover-leave-active {
  transition: opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out);
}
.phlix-help-popover-enter-from,
.phlix-help-popover-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .phlix-help-popover__trigger,
  .phlix-help-popover-enter-active,
  .phlix-help-popover-leave-active {
    transition: none;
  }
  .phlix-help-popover-enter-from,
  .phlix-help-popover-leave-to {
    transform: none;
  }
}
</style>
