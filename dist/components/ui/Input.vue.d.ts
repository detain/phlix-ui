type __VLS_Props = {
    modelValue: string | number;
    label?: string;
    placeholder?: string;
    type?: string;
    min?: string | number;
    max?: string | number;
    disabled?: boolean;
    /**
     * ui__webux M19 — inline validation message. When set, the field renders
     * invalid and the message is wired to the input via aria-invalid +
     * aria-describedby and announced through an aria-live region. Same channel
     * AuthField ships; pages can now fail a field in place instead of routing
     * the failure to the toast stack.
     */
    error?: string | null;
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
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
