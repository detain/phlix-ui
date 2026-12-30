import { ApiClient } from '../../api/client';
type LogLevel = 'debug' | 'info' | 'notice' | 'warning' | 'error' | 'critical' | 'alert' | 'emergency';
export interface ProcessedLine {
    level: LogLevel | null;
    content: string;
    /**
     * The row's visible text with no markup (see {@link plainLine}) — what the
     * client-side text filter searches. Carried per row rather than re-derived:
     * a 5s tick re-runs the narrowing over the whole window and must not pay for
     * a second strip of every row.
     */
    text: string;
    /**
     * Stable v-for render key (ui-admin-028): a content fingerprint, with an
     * ordinal suffix only when two identical rows collide in the same pass.
     * Content-derived, so a row keeps its key across polls even after the
     * tail window slides — the keyed diff reuses DOM nodes instead of
     * re-patching every v-html row on every 5s refresh.
     */
    key: string;
}
type __VLS_Props = {
    /** Inject a pre-built API for tests; otherwise one is built from `apiBase`. */
    client?: ApiClient;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
