import { type FormFieldProps } from './formField';
type __VLS_Props = FormFieldProps & {
    modelValue: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    /** Maps the value to a spoken/aria string (e.g. percent, timecode). */
    formatValue?: (v: number) => string;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    change: (v: number) => any;
    "update:modelValue": (v: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onChange?: ((v: number) => any) | undefined;
    "onUpdate:modelValue"?: ((v: number) => any) | undefined;
}>, {
    error: string | null;
    disabled: boolean;
    min: number;
    max: number;
    step: number;
    labelVisible: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
