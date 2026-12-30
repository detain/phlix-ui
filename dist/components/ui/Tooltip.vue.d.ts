type __VLS_Props = {
    text?: string;
    placement?: 'top' | 'bottom' | 'left' | 'right';
    delay?: number;
    disabled?: boolean;
    /**
     * `'inline'` (default) is the historic tip: one nowrap line, clamped by
     * S190 only when a clipping ancestor forces it. `'panel'` is for
     * multi-line bodies: the text's own `\n` breaks render and long lines
     * wrap inside a capped width. Default value keeps every existing
     * consumer byte-identical.
     */
    variant?: 'inline' | 'panel';
};
declare const __VLS_template: () => {
    __VLS_Slots: {
        default?: (props: {}) => any;
    } & {
        content?: (props: {}) => any;
    };
};
type __VLS_Slots = ReturnType<typeof __VLS_template>['__VLS_Slots'];
declare const __VLS_base: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    variant: "inline" | "panel";
    disabled: boolean;
    placement: "bottom" | "left" | "right" | "top";
    delay: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
