import { type FormFieldProps } from '../ui/formField';
type __VLS_Props = FormFieldProps & {
    modelValue: string;
    label: string;
    type?: 'text' | 'email' | 'password';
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
