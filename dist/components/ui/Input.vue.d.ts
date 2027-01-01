import { type FormFieldProps, type InputType } from './formField';
type __VLS_Props = FormFieldProps & {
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
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    "update:modelValue": (v: string | number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((v: string | number) => any) | undefined;
}>, {
    error: string | null;
    type: InputType;
    disabled: boolean;
    labelVisible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
