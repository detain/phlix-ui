import { type FormFieldProps } from './formField';
type __VLS_Props = FormFieldProps & {
    modelValue: string | number;
    placeholder?: string;
    type?: string;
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
    type: string;
    disabled: boolean;
    labelVisible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
