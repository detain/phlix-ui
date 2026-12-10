export interface MenuItem {
    /** Stable dispatch id — consumers switch on this, never on the (translated) label. */
    key?: string;
    label: string;
    disabled?: boolean;
    danger?: boolean;
    onClick?: () => void;
}
type __VLS_Props = {
    items: readonly MenuItem[];
};
declare function openMenu(): void;
declare function toggleMenu(): void;
type __VLS_ModelProps = {
    'open'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_template: () => {
    __VLS_Slots: {
        default?: (props: {
            open: boolean;
            toggle: typeof toggleMenu;
            openMenu: typeof openMenu;
        }) => any;
    } & {
        item?: (props: {
            item: MenuItem;
            index: number;
        }) => any;
    };
};
type __VLS_Slots = ReturnType<typeof __VLS_template>['__VLS_Slots'];
declare const __VLS_base: import("vue").DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
} & {
    select: (item: MenuItem, index: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSelect?: ((item: MenuItem, index: number) => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
