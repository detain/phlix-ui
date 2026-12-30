<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * ConfirmDialog (R13-05) — the shared yes/no gate for destructive or
 * consequential actions, replacing scattered `window.confirm()` calls.
 *
 * Built on the same `<Modal>` every other dialog in this library uses, so it
 * inherits focus trapping, backdrop dismissal, ESC handling and the house
 * look. Unlike `window.confirm` it is non-blocking (no frozen event loop),
 * styleable, and testable.
 *
 * Generic chrome copy (title fallback, the two button captions) is t()-driven
 * from the `confirm.*` message keys; the SCENARIO copy — what is about to
 * happen and what it costs — is the caller's job via `message`, because only
 * the caller knows it. Pass `danger` when the action cannot be undone, so the
 * affirmative button wears the danger treatment.
 *
 * Usage:
 *   <ConfirmDialog
 *     v-model:open="askOpen"
 *     :message="`Remove “${item.name}” from the library? This cannot be undone.`"
 *     confirm-label="Remove"
 *     danger
 *     @confirm="doRemove"
 *   />
 *
 * Async arm (ui-design-054 / S-design-039): pass `:action` instead of
 * `@confirm` when the confirmed work can FAIL and the user must be able to
 * retry. The dialog then stays open while the promise is pending (affirmative
 * shows its loading state, every close path is ignored), closes only when the
 * promise resolves, and on rejection stays open with the affirmative clickable
 * again — the retry. The rejection is exposed through the scoped `error` slot
 * (`{ error, retry }`) so the caller renders its own failure copy; without a
 * listener the retry affordance is the re-armed button itself. Two contract
 * notes: with `action` set the `confirm` event does NOT fire (the action IS
 * the confirmation), and the action must REJECT to signal failure — a handler
 * that catches its own error is indistinguishable from success and closes.
 *
 *   <ConfirmDialog
 *     v-model:open="askOpen"
 *     :message="`Revoke this session?`"
 *     danger
 *     :action="() => revoke(sessionId)"
 *   >
 *     <template #error="{ error }">Revoke failed: {{ error.message }}. Try again.</template>
 *   </ConfirmDialog>
 *
 * Callers without `action` keep the original synchronous contract byte-for-
 * byte, including the load-bearing emit order pinned in ConfirmDialog.test.ts.
 */
import { computed, ref, watch } from 'vue';
import Modal from './Modal.vue';
import Button from './Button.vue';
import type { InitialFocusTarget } from './useFocusTrap';
import { useMessages } from '../../composables/useMessages';

const props = withDefaults(
  defineProps<{
    /** Dialog visibility (v-model:open). */
    open: boolean;
    /** Dialog title; defaults to the generic "Are you sure?" caption. */
    title?: string;
    /** The scenario text — REQUIRED: a confirm with nothing to confirm is theater. */
    message: string;
    /** Affirmative caption; defaults to "Confirm". */
    confirmLabel?: string;
    /** Style the affirmative button as destructive (R13-13 pairs this with truth). */
    danger?: boolean;
    /**
     * Async arm (ui-design-054): when set, confirming runs this instead of
     * emitting `confirm`. While its promise is pending the dialog stays open
     * and every close path is ignored; it resolves → close, rejects → stays
     * open with the affirmative re-armed (the retry) and the rejection
     * published to the scoped `error` slot.
     */
    action?: () => unknown;
    /**
     * S-design-009: forwarded to the underlying Modal — a CSS selector matched
     * inside the panel, an element, or a function returning either (re-read on
     * every open). Optional. The DEFAULT here is the safety change: focus lands
     * on the first real control — the CANCEL button — not the header close ✕,
     * so the open dialog is never one Enter from the destructive affirmative.
     * Name a target only if you mean it; naming the affirmative re-arms the
     * hazard this component exists to remove.
     */
    initialFocus?: InitialFocusTarget;
  }>(),
  { title: undefined, confirmLabel: undefined, danger: false, action: undefined, initialFocus: undefined },
);

const emit = defineEmits<{
  (e: 'update:open', v: boolean): void;
  /** Sync arm only — with `action` set the action IS the confirmation. */
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

defineSlots<{
  /** Failure chrome for the async arm; rendered only while a rejection stands. */
  error?: (props: { error: unknown; retry: () => void }) => unknown;
}>();

const { t } = useMessages();

const resolvedTitle = computed(() => props.title ?? t('confirm.title'));
const resolvedConfirm = computed(() => props.confirmLabel ?? t('confirm.confirm'));
const cancelLabel = computed(() => t('confirm.cancel'));

/** True while an `action` promise is in flight (affirmative shows loading). */
const pending = ref(false);
/** The standing rejection, boxed so a falsy `reject(undefined)` still shows. */
const failure = ref<{ error: unknown } | null>(null);

/**
 * Invalidation token: closing the dialog (or starting a newer run) bumps it,
 * so a promise that settles late — after the caller closed the dialog or
 * re-armed it for a different target — can neither close the new dialog nor
 * strand `pending` on the old one.
 */
let runId = 0;

watch(
  () => props.open,
  (open) => {
    if (!open) {
      runId += 1;
      pending.value = false;
      failure.value = null;
    }
  },
);

async function runAction(): Promise<void> {
  const action = props.action;
  if (!action || pending.value) return;
  const myRun = ++runId;
  failure.value = null;
  pending.value = true;
  try {
    await action();
    if (myRun !== runId) return;
    emit('update:open', false);
  } catch (error) {
    if (myRun !== runId) return;
    // Rejection is the caller's retry surface, not an unhandled error: keep
    // it, publish it to the slot, leave the dialog open.
    failure.value = { error };
  } finally {
    if (myRun === runId) pending.value = false;
  }
}

function onDismiss(): void {
  // Async arm: while work is in flight there is no cancel — the outcome is
  // unknown and a dismiss would strand it. ESC/backdrop/close-X all funnel
  // through here and are ignored until the promise settles.
  if (pending.value) return;
  emit('update:open', false);
  emit('cancel');
}

function onConfirm(): void {
  if (props.action) {
    // runAction swallows its own rejection into `failure`, so nothing here
    // floats; the void names that intent for the no-floating-promises law.
    void runAction();
    return;
  }
  // Order is load-bearing: callers snapshot the armed target inside @confirm,
  // so the update:open (which pages commonly use to clear that target) must
  // fire LAST — a confirm handler that runs after the close would see nothing.
  emit('confirm');
  emit('update:open', false);
}
</script>

<template>
  <Modal
    :model-value="open"
    :title="resolvedTitle"
    :initial-focus="props.initialFocus"
    @update:model-value="(v: boolean) => { if (!v) onDismiss(); }"
  >
    <p class="phlix-confirm__message">{{ message }}</p>
    <div v-if="failure && $slots.error" class="phlix-confirm__error" role="alert">
      <slot name="error" :error="failure.error" :retry="onConfirm" />
    </div>
    <template #footer>
      <Button variant="ghost" size="sm" @click="onDismiss">{{ cancelLabel }}</Button>
      <Button
        :variant="danger ? 'danger' : 'solid'"
        size="sm"
        :loading="pending"
        data-testid="confirm-dialog-affirmative"
        @click="onConfirm"
      >
        {{ resolvedConfirm }}
      </Button>
    </template>
  </Modal>
</template>

<style scoped>
.phlix-confirm__message {
  margin: 0;
  line-height: var(--leading-normal, 1.5);
  max-width: 42rem;
}
/* Async-arm rejection chrome (ui-design-054): the caller's slot copy sits
   under the message in the theme-aware error ink. Plain var(--error) — a
   static token every floor engine resolves, no derived mix, so no
   @supports floor is owed here. */
.phlix-confirm__error {
  margin-top: var(--space-3);
  color: var(--error);
  font-size: var(--text-sm);
  line-height: var(--leading-normal, 1.5);
}
</style>
