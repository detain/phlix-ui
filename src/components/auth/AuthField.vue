<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * AuthField (R4.1) — a labelled text/email/password input for the auth cards.
 *
 * Token-driven + accessible: a real <label>, `aria-invalid` + `aria-describedby`
 * wiring to an `aria-live` message line, and (for `type="password"`) an in-field
 * `eye`/`eye-off` reveal toggle exposed as a real button with `aria-pressed` +
 * a dynamic `aria-label`. Two-way bound via v-model. Icon-only (no emoji).
 *
 * S-design-012 (findings ui-design-016/022) adds the ONE public seam the auth
 * forms need: `focus()`, so a rejected submit can move the caret to the first
 * invalid control instead of leaving the message unfocused below the footer.
 */
import { computed, ref } from 'vue';
import Icon from '../Icon.vue';
import { useMessages } from '../../composables/useMessages';
import { errorAria, isInvalid, nameLabel, useFormField, type FormFieldProps, type InputType } from '../ui/formField';

const { t } = useMessages();

const props = withDefaults(
  // ui-design-056 — `label`/`error`/`labelVisible` come from the family contract
  // (src/components/ui/formField.ts). `label` stays REQUIRED here: an auth field
  // without a name is not a valid state, so the intersection narrows it back
  // from the contract's optional `string | undefined`.
  defineProps<
    FormFieldProps & {
      modelValue: string;
      label: string;
      /**
       * ui-design-034 (S-design-026) — the auth card's narrower set is now an
       * EXTRACT of the family's `InputType` rather than a separately spelled
       * literal, so the two same-named props on sibling primitives cannot drift
       * apart again (the finding's point: `Input` had `type?: string` while this
       * file restricted the same prop to a union). `password` is what the
       * reveal toggle keys off (`isPassword`), and the other three are the
       * shapes the auth forms actually use.
       */
      type?: Extract<InputType, 'text' | 'email' | 'password'>;
      id?: string;
      name?: string;
      placeholder?: string;
      autocomplete?: string;
      inputmode?: 'text' | 'email' | 'numeric' | 'tel' | 'url' | 'none';
      required?: boolean;
      minlength?: number;
      disabled?: boolean;
    }
  >(),
  { type: 'text', error: null, required: false, disabled: false, labelVisible: true },
);

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>();

// `prefix` keeps the published id shape (`authfield-…-msg`) exactly as it was
// before the contract existed — see formField.ts.
const { fieldId, msgId } = useFormField({ override: () => props.id, prefix: 'authfield' });

const inputEl = ref<HTMLInputElement | null>(null);
const revealed = ref(false);
const isPassword = computed(() => props.type === 'password');
const inputType = computed(() =>
  isPassword.value ? (revealed.value ? 'text' : 'password') : props.type,
);

function onInput(e: Event): void {
  emit('update:modelValue', (e.target as HTMLInputElement).value);
}
function toggleReveal(): void {
  revealed.value = !revealed.value;
}

/**
 * S-design-012 — the public seam. `focus()` moves the caret into THIS field's
 * input, which is what lets an auth form send the user to the first invalid
 * control after a rejected submit. The wrapper <div> is the component root, so
 * without this the parent could only focus a non-focusable container (the
 * browser falls back to the body) and the invalid field stayed unfocused.
 */
defineExpose({ focus: () => inputEl.value?.focus() });
</script>

<template>
  <div class="authfield" :class="{ 'is-invalid': isInvalid(error), 'has-toggle': isPassword }">
    <label v-if="labelVisible" class="authfield__label" :for="fieldId">{{ label }}</label>
    <div class="authfield__wrap">
      <input
        ref="inputEl"
        :id="fieldId"
        class="authfield__input"
        :name="name"
        :type="inputType"
        :value="modelValue"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :required="required"
        :minlength="minlength"
        :disabled="disabled"
        :aria-label="nameLabel(label, labelVisible)"
        v-bind="errorAria(error, msgId)"
        @input="onInput"
      />
      <button
        v-if="isPassword"
        type="button"
        class="authfield__toggle"
        :aria-label="revealed ? t('auth.hidePassword') : t('auth.showPassword')"
        :aria-pressed="revealed"
        :disabled="disabled"
        @click="toggleReveal"
      >
        <Icon :name="revealed ? 'eye-off' : 'eye'" />
      </button>
    </div>
    <p :id="msgId" class="authfield__msg" aria-live="polite">{{ error || '' }}</p>
  </div>
</template>

<style scoped>
.authfield {
  display: grid;
  gap: var(--space-2);
}
.authfield__label {
  font-size: var(--text-2xs);
  font-weight: var(--fw-semibold, 600);
  letter-spacing: var(--tracking-caps);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.authfield__wrap {
  position: relative;
}
.authfield__input {
  width: 100%;
  height: 46px;
  padding: 0 var(--space-4);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  border: 1px solid var(--border);
  color: var(--text);
  font: inherit;
  font-size: var(--text-base);
  transition: border-color var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out), background var(--dur-base) var(--ease-out);
}
.authfield__input::placeholder {
  color: var(--text-subtle);
}
.authfield__input:hover:not(:disabled) {
  border-color: var(--border-strong);
}
.authfield__input:focus {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
  background: color-mix(in srgb, var(--surface) 95%, transparent);
}
.authfield__input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.has-toggle .authfield__input {
  padding-right: 46px;
}
.is-invalid .authfield__input {
  border-color: color-mix(in srgb, var(--error) 60%, var(--border));
}
.is-invalid .authfield__input:focus {
  box-shadow: 0 0 0 3px var(--error-bg);
}

.authfield__toggle {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-sm);
  color: var(--text-subtle);
  font-size: 1.18em;
  transition: color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
}
.authfield__toggle:hover:not(:disabled) {
  color: var(--text);
  background: var(--surface-2);
}
.authfield__toggle:focus-visible {
  outline: none;
  color: var(--accent-text);
  box-shadow: 0 0 0 2px var(--accent-ring);
}
.authfield__toggle:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.authfield__msg {
  min-height: 1em;
  font-size: var(--text-xs);
  line-height: 1.2;
  color: var(--error);
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines.
     ui-design-041 / S-design-029: the invalid-border approximation now reads
     the --error-border token (src/tokens/tv.css) with this seat's original
     literal as the belt, so Input.vue and this file share ONE floor value
     instead of two hand-copied rgb() literals. Pixel-identical. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .authfield__input { background: rgba(22, 19, 15, 0.8); }
  .authfield__input:focus { background: rgba(22, 19, 15, 0.95); }
  .is-invalid .authfield__input { border-color: var(--error-border, rgb(160, 71, 62)); }
}

</style>
