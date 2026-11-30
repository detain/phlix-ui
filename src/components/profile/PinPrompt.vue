<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * PinPrompt (S-ui-once-04) — the Profile PIN entry ceremony.
 *
 * BIRTH of this component: until this step no client surface ever called
 * `POST /api/v1/profiles/{id}/pin/verify` (finding phlix-ui-once-006). The
 * prompt asks for a profile's PIN and classifies the outcome through
 * `useProfileStore.verifyPin`:
 *
 *   - 200  → emit `verified` (the parent proceeds with the real switch);
 *   - 403 `profile.pin_mismatch` → inline error, prompt stays open for a retry;
 *   - 409 `profile.no_pin`       → emit `no-pin` (the parent routes to the
 *                                  set-PIN surface — the server says this
 *                                  profile has nothing to verify);
 *   - 429 `rate_limited`         → readable throttle message (the server
 *                                  limiter `rate_limiter.pin_verify` is
 *                                  5 attempts per 300s per profile and owns
 *                                  the throttle outright — NO local attempt
 *                                  counting or backoff is implemented here,
 *                                  per the step's no-extra-gating law).
 *
 * ASYMMETRY, KEPT HONEST (finding phlix-ui-once-006, 2026-11-30): the server's
 * switch route (`POST /profiles/{id}/switch`) does NOT verify the PIN, and the
 * profile list carries no has-PIN flag, so a client cannot know whether a
 * profile is protected before asking. This ceremony therefore guards the UX
 * gate only: it is a pre-step every non-active switch takes, it defends the
 * wire against nothing, and the 409 arm exists precisely because a profile
 * with no PIN configured still passes through the switch endpoint unchanged.
 * Anyone tempted to read this as a security boundary should re-read the
 * server-side asymmetry in `useProfileStore.verifyPin`'s docblock first.
 *
 * Built on the repo's accessible `Modal` (focus trap, aria-modal, Esc/backdrop
 * dismiss = cancel — the picker underneath stays exactly where it was). The
 * input is `type=password inputmode=numeric maxlength=6`: the server policy
 * is 4-or-6 digits (UserProfileManager), so no minlength traps a user mid
 * ceremony; digit-shape mistakes surface as the server's 403 word.
 */
import { computed, nextTick, ref, watch } from 'vue';
import Modal from '../ui/Modal.vue';
import Button from '../ui/Button.vue';
import { useMessages } from '../../composables/useMessages';
import { useProfileStore } from '../../stores/useProfileStore';

const props = defineProps<{
  modelValue: boolean;
  profileId: string;
  profileName: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'verified'): void;
  (e: 'no-pin'): void;
}>();

const profiles = useProfileStore();
const { t } = useMessages();

const pin = ref('');
const verifying = ref(false);
const message = ref('');
const inputEl = ref<HTMLInputElement | null>(null);

const errorId = computed(() => `pin-prompt-error-${props.profileId || 'none'}`);
const canSubmit = computed(() => pin.value.length > 0 && !verifying.value);

// Opening (or re-opening after a dismissal) always starts a clean ceremony.
watch(
  () => props.modelValue,
  (open) => {
    if (!open) return;
    pin.value = '';
    message.value = '';
    verifying.value = false;
    void nextTick(() => inputEl.value?.focus());
  },
  { immediate: true },
);

async function submit(): Promise<void> {
  if (verifying.value || pin.value.length === 0) return;
  verifying.value = true;
  message.value = '';
  const outcome = await profiles.verifyPin(props.profileId, pin.value);
  verifying.value = false;
  switch (outcome.kind) {
    case 'ok':
      pin.value = '';
      // Order matters: announce the outcome BEFORE closing, so the parent can
      // still read its ceremony target in the verified handler.
      emit('verified');
      emit('update:modelValue', false);
      return;
    case 'mismatch':
      // Wrong PIN blocks entry: the prompt stays open, the field clears, and
      // the server's own localized word is shown inline.
      message.value = outcome.message;
      pin.value = '';
      void nextTick(() => inputEl.value?.focus());
      return;
    case 'no-pin':
      // Nothing to verify server-side — hand off to the set-PIN surface.
      pin.value = '';
      // Announce before closing (same ordering law as the 'ok' arm).
      emit('no-pin');
      emit('update:modelValue', false);
      return;
    case 'throttled':
    case 'error':
      message.value = outcome.message;
      return;
  }
}

function cancel(): void {
  if (verifying.value) return;
  pin.value = '';
  message.value = '';
  emit('update:modelValue', false);
}
</script>

<template>
  <Modal
    :model-value="modelValue"
    :title="t('profiles.pinTitle')"
    @update:model-value="(open: boolean) => { if (!open) cancel(); }"
  >
    <form class="pin-prompt" @submit.prevent="submit">
      <p class="pin-prompt__hint">{{ t('profiles.pinHint', { name: profileName }) }}</p>
      <label class="pin-prompt__label" for="pin-prompt-field">{{ t('profiles.pinLabel') }}</label>
      <input
        id="pin-prompt-field"
        ref="inputEl"
        class="pin-prompt__field"
        data-testid="pin-prompt-input"
        type="password"
        inputmode="numeric"
        maxlength="6"
        autocomplete="off"
        :disabled="verifying"
        :aria-describedby="message ? errorId : undefined"
        :aria-invalid="message ? 'true' : undefined"
        :value="pin"
        @input="pin = ($event.target as HTMLInputElement).value"
      />
      <p
        v-if="message"
        :id="errorId"
        class="pin-prompt__error"
        data-testid="pin-prompt-error"
        role="alert"
        aria-live="assertive"
      >
        {{ message }}
      </p>
      <div class="pin-prompt__actions">
        <Button variant="ghost" type="button" :disabled="verifying" @click="cancel">
          {{ t('profiles.cancel') }}
        </Button>
        <Button type="submit" variant="solid" :loading="verifying" :disabled="!canSubmit">
          {{ t('profiles.pinUnlock') }}
        </Button>
      </div>
    </form>
  </Modal>
</template>

<style scoped>
.pin-prompt { display: flex; flex-direction: column; gap: var(--space-3); }
.pin-prompt__hint { margin: 0; color: var(--text-muted); font-size: var(--text-sm); }
.pin-prompt__label { color: var(--text); font-size: var(--text-sm); font-weight: var(--font-semibold); }
.pin-prompt__field {
  width: 100%;
  max-width: 12ch;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background: var(--surface-2);
  color: var(--text);
  font-size: var(--text-lg);
  letter-spacing: 0.4em;
}
.pin-prompt__field:focus-visible { border-color: var(--accent-ring); box-shadow: 0 0 0 3px var(--accent-soft); outline: none; }
.pin-prompt__error { margin: 0; color: var(--error); font-size: var(--text-sm); }
.pin-prompt__actions { display: flex; justify-content: flex-end; gap: var(--space-2); margin-top: var(--space-1); }
</style>
