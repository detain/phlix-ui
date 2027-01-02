interface TranscodeNoticeProps {
    /** Title of the media that can't be played (for a more specific message). */
    title?: string;
    /**
     * Localized copy for a server-declared HARD BLOCK (ui-player-021), resolved by
     * the host through `playbackBlockingMessage` — never raw server text, which the
     * error-code doctrine bars from a `role="alert"` surface. Non-empty means the
     * refusal is by policy: it replaces the generic body AND suppresses Retry,
     * because the job cannot be retried into a different answer. Absent / empty /
     * null is the pre-existing transient-failure arm: generic body with Retry,
     * exactly as before.
     */
    blockingMessage?: string | null;
}
declare const __VLS_export: import("vue").DefineComponent<TranscodeNoticeProps, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    retry: () => any;
    back: () => any;
}, string, import("vue").PublicProps, Readonly<TranscodeNoticeProps> & Readonly<{
    onRetry?: (() => any) | undefined;
    onBack?: (() => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
