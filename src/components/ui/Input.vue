<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Input — accessible text/number input field (R0.4).
 *
 *   <Input v-model="name" label="Name" placeholder="e.g. Weekday Evenings" />
 *   <Input v-model="count" type="number" min="1" max="10" />
 */
import { computed, useAttrs } from 'vue';
import {
  errorAria,
  isInvalid,
  nameLabel,
  useFormField,
  type FormFieldProps,
  type InputType,
} from './formField';

/**
 * ui-design-028 (S-design-022) — the native control is the contract surface.
 *
 * OSK intent (`inputmode`, `enterkeyhint`), autofill (`autocomplete`) and form
 * identity (`name`) mean nothing on a DIV, and until now every NON-prop attr a
 * consumer passed (data-*, maxlength, dir, …) fell through onto the wrapper
 * div as well, where it did nothing. `inheritAttrs: false` stops the
 * fallthrough and `fieldAttrs` below re-lands the remainder on the <input>.
 *
 * class/style are NOT exempt from inheritAttrs in Vue 3 (unlike Vue 2), so the
 * split is done explicitly: consumers' layout classes (RequestsPage
 * `.requests__search { flex: 1 1 14rem }`, LogsPage
 * `.admin-logs__filter-field { flex: 1 1 16rem … }`) keep styling the root
 * div — a parent's scoped CSS only reaches a child's ROOT element, so the same
 * class on the inner control would be inert.
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<
    FormFieldProps & {
      modelValue: string | number;
      placeholder?: string;
      /**
       * ui-design-034 (S-design-026) — the prop was `string`, which made the
       * widget's own behavior unreadable from its type: `onInput` branches on
       * `type === 'number'` and `min`/`max` are only meaningful for a number
       * field, yet a typo (`type="numbr"`) compiled and silently degraded the
       * control to a text input at runtime. `AuthField` already restricted its
       * same-named prop to a union (and this file's own `inputmode`/
       * `enterkeyhint` props are unions per ui-design-028); the family now
       * spells the set once as `InputType` in formField.ts.
       */
      type?: InputType;
      min?: string | number;
      max?: string | number;
      disabled?: boolean;
      /**
       * ui-design-028 — on-screen-keyboard hint, bound on the native control.
       * Finite enumerated set per the HTML Living Standard (union idiom per
       * Button.vue's `variant`/`type`).
       */
      inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
      /**
       * ui-design-028 — autofill hint, bound on the native control. Deliberately
       * `string`, not a union: per HTML this is a space-separated token LIST
       * (`autocomplete="name tel"`), so a finite union would reject valid values.
       */
      autocomplete?: string;
      /**
       * ui-design-028 — label for the OSK action key, bound on the native
       * control. Finite enumerated set per the HTML Living Standard.
       */
      enterkeyhint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
      /**
       * ui-design-028 — form field name. Only the control participates in form
       * submission, so it must never land on the wrapper.
       */
      name?: string;
    }
  >(),
  // ui-design-056 — `label`, `error` and `labelVisible` are the family contract's
  // props (see formField.ts); `error` was ui__webux M19's, which put the failure
  // under the field instead of routing it to the toast stack. Input is a
  // labelled-field primitive, so its label paints by default.
  { type: 'text', disabled: false, error: null, labelVisible: true },
);

const emit = defineEmits<{ (e: 'update:modelValue', v: string | number): void }>();

const { fieldId, msgId } = useFormField();

// ui-design-028 — manual fallthrough split (see defineOptions above). Vue 3
// does NOT exempt class/style from inheritAttrs:false, so the split is done by
// hand: class + style stay on the root wrapper (a parent's scoped CSS only
// reaches a child's ROOT element), every OTHER non-prop attr (data-*, dir,
// maxlength, pattern, readonly, required, …) re-lands on the native control
// where it actually functions.
const attrs = useAttrs();
const fieldAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs as Record<string, unknown>;
  // ui-design-056 — the contract's error channel rides the SAME spread, because
  // Vue's compiler refuses two `v-bind` objects on one element. It lands AFTER
  // the fallthrough attrs, so a consumer's hand-written aria-invalid cannot win
  // over the state the component is actually in.
  return { ...rest, ...errorAria(props.error, msgId.value) };
});

function onInput(e: Event) {
  const target = e.target as HTMLInputElement;
  if (props.type !== 'number') {
    emit('update:modelValue', target.value);
    return;
  }
  // UI-m23 — clearing the field must stay "no value": an empty number input
  // emits '' rather than Number('') = 0, so optional caps (bandwidth), the
  // page-side `!== ''` guards and the placeholder all behave as written.
  // Consumers already parse '' as null — see parseNumericInput.
  emit('update:modelValue', target.value === '' ? '' : Number(target.value));
}
</script>

<template>
  <div
    class="phlix-input"
    :class="[{ 'is-disabled': disabled, 'is-invalid': isInvalid(error) }, attrs.class]"
    :style="attrs.style"
  >
    <label v-if="label && labelVisible" :for="fieldId" class="phlix-input__label">{{ label }}</label>
    <input
      v-bind="fieldAttrs"
      :id="fieldId"
      class="phlix-input__field"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :min="min"
      :max="max"
      :disabled="disabled"
      :inputmode="inputmode"
      :autocomplete="autocomplete"
      :enterkeyhint="enterkeyhint"
      :name="name"
      :aria-label="nameLabel(label, labelVisible)"
      @input="onInput"
    />
    <p :id="msgId" class="phlix-input__error" aria-live="polite">{{ error || '' }}</p>
  </div>
</template>

<style scoped>
.phlix-input { display: inline-flex; flex-direction: column; gap: var(--space-1); }
.phlix-input.is-disabled { opacity: 0.5; }
.phlix-input__label { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--text); }
.phlix-input__field {
  display: block;
  width: 100%;
  height: var(--control-h);
  padding-inline: var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
}
.phlix-input__field::placeholder { color: var(--text-subtle); }
.phlix-input__field:hover:not(:disabled) { border-color: var(--border-strong); }
.phlix-input__field:focus-visible { outline: none; border-color: var(--accent-ring); box-shadow: 0 0 0 3px var(--accent-soft); }
.phlix-input__field:disabled { cursor: not-allowed; }
.phlix-input.is-invalid .phlix-input__field { border-color: color-mix(in srgb, var(--error) 60%, var(--border)); }
.phlix-input.is-invalid .phlix-input__field:focus-visible { box-shadow: 0 0 0 3px var(--error-bg); }
.phlix-input__error {
  min-height: 1em;
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.2;
  color: var(--error);
}
/* Suppress number spinners while keeping keyboard arrows functional */
.phlix-input__field[type='number']::-webkit-outer-spin-button,
.phlix-input__field[type='number']::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.phlix-input__field[type='number'] { -moz-appearance: textfield; }
@media (prefers-reduced-motion: reduce) {
  .phlix-input__field { transition: none; }
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines.
     ui-design-041 / S-design-029: that approximation is a TOKEN now —
     --error-border in src/tokens/tv.css, with this seat's original literal as
     the belt, so the floor value has one home instead of a hand-copied hex
     per component. Pixel-identical; the @supports-not shape is untouched. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .phlix-input.is-invalid .phlix-input__field { border-color: var(--error-border, rgb(160, 71, 62)); }
}

</style>
