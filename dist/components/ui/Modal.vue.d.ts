import { type InitialFocusTarget } from './useFocusTrap';
type __VLS_Props = {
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
};
declare const __VLS_template: () => {
    __VLS_Slots: {
        default?: (props: {}) => any;
    } & {
        footer?: (props: {}) => any;
    };
};
type __VLS_Slots = ReturnType<typeof __VLS_template>['__VLS_Slots'];
declare const __VLS_base: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    close: () => any;
    "update:modelValue": (v: boolean) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClose?: (() => any) | undefined;
    "onUpdate:modelValue"?: ((v: boolean) => any) | undefined;
}>, {
    size: "sm" | "md" | "lg" | "xl";
    dismissible: boolean;
    hideClose: boolean;
    initialFocus: InitialFocusTarget;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
