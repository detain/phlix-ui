import type { InitialFocusTarget } from './useFocusTrap';
type __VLS_Props = {
    /** Dialog visibility (v-model:open). */
    open: boolean;
    /** Dialog title; defaults to the generic "Are you sure?" caption. */
    title?: string;
    /** The scenario text — REQUIRED: a confirm with nothing to confirm is theater. */
    message: string;
    /** Affirmative caption; defaults to "Confirm". */
    confirmLabel?: string;
    /** Style the affirmative button as destructive (R13-13 pairs this with truth). */
    danger?: boolean;
    /**
     * Async arm (ui-design-054): when set, confirming runs this instead of
     * emitting `confirm`. While its promise is pending the dialog stays open
     * and every close path is ignored; it resolves → close, rejects → stays
     * open with the affirmative re-armed (the retry) and the rejection
     * published to the scoped `error` slot.
     */
    action?: () => unknown;
    /**
     * S-design-009: forwarded to the underlying Modal — a CSS selector matched
     * inside the panel, an element, or a function returning either (re-read on
     * every open). Optional. The DEFAULT here is the safety change: focus lands
     * on the first real control — the CANCEL button — not the header close ✕,
     * so the open dialog is never one Enter from the destructive affirmative.
     * Name a target only if you mean it; naming the affirmative re-arms the
     * hazard this component exists to remove.
     */
    initialFocus?: InitialFocusTarget;
};
type __VLS_Slots = {
    /** Failure chrome for the async arm; rendered only while a rejection stands. */
    error?: (props: {
        error: unknown;
        retry: () => void;
    }) => unknown;
};
declare const __VLS_base: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    cancel: () => any;
    confirm: () => any;
    "update:open": (v: boolean) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onCancel?: (() => any) | undefined;
    onConfirm?: (() => any) | undefined;
    "onUpdate:open"?: ((v: boolean) => any) | undefined;
}>, {
    title: string;
    danger: boolean;
    initialFocus: InitialFocusTarget;
    action: () => unknown;
    confirmLabel: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
