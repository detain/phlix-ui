import { type SelectionModel, type SelectionValue, type SelectOptionInput } from './listbox';
import { type FormFieldProps } from './formField';
/** Toggle the dropdown open/closed — exposed for programmatic control (e.g. QualityMenu Q-key). */
declare function toggleMenu(): void;
type __VLS_ModelProps = {
    /** Optional external open control — lets a parent (e.g. QualityMenu) open the list programmatically via v-open. */
    'open'?: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<FormFieldProps & {
    /** ui-design-034 — the family v-model contract (see listbox.ts). */
    modelValue: SelectionModel;
    options: readonly SelectOptionInput[];
    placeholder?: string;
    disabled?: boolean;
    /**
     * Visual tone. `default` uses the app surface tokens (opaque light surfaces).
     * `glass` (opt-in) overrides the surface/text/border tokens for a translucent
     * dark, white-text treatment that matches the transparent player chrome — used
     * by the in-player menus (SpeedMenu / QualityMenu / CaptionsMenu). The variant
     * is class-only (a scoped `is-glass` modifier) so `Select` is unchanged
     * everywhere else it's used.
     */
    tone?: "default" | "glass";
} & __VLS_ModelProps, {
    toggleMenu: typeof toggleMenu;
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
    /**
     * Visual tone. `default` uses the app surface tokens (opaque light surfaces).
     * `glass` (opt-in) overrides the surface/text/border tokens for a translucent
     * dark, white-text treatment that matches the transparent player chrome — used
     * by the in-player menus (SpeedMenu / QualityMenu / CaptionsMenu). The variant
     * is class-only (a scoped `is-glass` modifier) so `Select` is unchanged
     * everywhere else it's used.
     */
    tone?: "default" | "glass";
} & __VLS_ModelProps> & Readonly<{
    onChange?: ((v: SelectionValue) => any) | undefined;
    "onUpdate:modelValue"?: ((v: SelectionValue) => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    error: string | null;
    disabled: boolean;
    open: boolean;
    tone: "default" | "glass";
    labelVisible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
