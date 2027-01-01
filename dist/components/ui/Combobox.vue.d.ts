import { type SelectionModel, type SelectionValue, type SelectOptionInput } from './listbox';
import { type FormFieldProps } from './formField';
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
declare const __VLS_export: import("vue").DefineComponent<FormFieldProps & {
    /** ui-design-034 — the family v-model contract (see listbox.ts). */
    modelValue: SelectionModel;
    options: readonly SelectOptionInput[];
    placeholder?: string;
    disabled?: boolean;
} & __VLS_ModelProps, {
    toggleList: typeof toggleList;
    flipped: import("vue").Ref<boolean, boolean>;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
} & {
    change: (v: SelectionValue) => any;
    "update:modelValue": (v: SelectionValue) => any;
}, string, import("vue").PublicProps, Readonly<FormFieldProps & {
    /** ui-design-034 — the family v-model contract (see listbox.ts). */
    modelValue: SelectionModel;
    options: readonly SelectOptionInput[];
    placeholder?: string;
    disabled?: boolean;
} & __VLS_ModelProps> & Readonly<{
    onChange?: ((v: SelectionValue) => any) | undefined;
    "onUpdate:modelValue"?: ((v: SelectionValue) => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    error: string | null;
    disabled: boolean;
    open: boolean;
    labelVisible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
