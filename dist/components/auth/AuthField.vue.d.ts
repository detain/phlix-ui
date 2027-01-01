import { type FormFieldProps, type InputType } from '../ui/formField';
type __VLS_Props = FormFieldProps & {
    modelValue: string;
    label: string;
    /**
     * ui-design-034 (S-design-026) — the auth card's narrower set is now an
     * EXTRACT of the family's `InputType` rather than a separately spelled
     * literal, so the two same-named props on sibling primitives cannot drift
     * apart again (the finding's point: `Input` had `type?: string` while this
     * file restricted the same prop to a union). `password` is what the
     * reveal toggle keys off (`isPassword`), and the other three are the
     * shapes the auth forms actually use.
     */
    type?: Extract<InputType, 'text' | 'email' | 'password'>;
    id?: string;
    name?: string;
    placeholder?: string;
    autocomplete?: string;
    inputmode?: 'text' | 'email' | 'numeric' | 'tel' | 'url' | 'none';
    required?: boolean;
    minlength?: number;
    disabled?: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {
    focus: () => void | undefined;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    "update:modelValue": (v: string) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:modelValue"?: ((v: string) => any) | undefined;
}>, {
    error: string | null;
    type: "text" | "email" | "password";
    disabled: boolean;
    required: boolean;
    labelVisible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
