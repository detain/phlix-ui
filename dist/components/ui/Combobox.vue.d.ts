import { type SelectOptionInput } from './listbox';
type __VLS_Props = {
    modelValue: string | number | null;
    options: readonly SelectOptionInput[];
    placeholder?: string;
    label?: string;
    disabled?: boolean;
};
/**
 * phlix-ui-design-039 (S-ui-design-31): public seam parity with Select/Menu —
 * `toggleList` drives the widget; `flipped` ports the retired local dropUp
 * signal (anchored placement, see the phlix-ui CHANGELOG) so callers can adapt
 * to an upward-open panel.
 */
declare function toggleList(): void;
type __VLS_ModelProps = {
    /**
     * phlix-ui-design-039 (S-ui-design-31): open state is a defineModel, matching
     * Select.vue's openModel — the widget accepts `v-model:open`, and external
     * flips run the SAME lifecycle (listener/seed/anchor via the immediate watcher
     * below) as internal ones. Uncontrolled use keeps working via the default.
     */
    'open'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import("vue").DefineComponent<__VLS_PublicProps, {
    toggleList: typeof toggleList;
    flipped: import("vue").Ref<boolean, boolean>;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
} & {
    change: (v: string | number | null) => any;
    "update:modelValue": (v: string | number | null) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onChange?: ((v: string | number | null) => any) | undefined;
    "onUpdate:modelValue"?: ((v: string | number | null) => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    disabled: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
