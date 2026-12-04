type __VLS_Props = {
    /** Server origin the family endpoints are dialed against (Player-threaded). */
    apiBase?: string;
    /** The Player's resolved signed stream URL — the take-over `media_url`. */
    mediaUrl: string;
    /** Media item id (required by the DLNA launch leg; the others take the URL). */
    mediaItemId: string;
    /** Title handed to Chromecast/Roku launch bodies (server default ''). */
    title?: string;
    /** Duration in seconds (Chromecast/AirPlay bodies); 0 = omit from body. */
    durationSeconds?: number;
    /** Popover open state (v-model:open). */
    open?: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    "update:open": (v: boolean) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    "onUpdate:open"?: ((v: boolean) => any) | undefined;
}>, {
    title: string;
    open: boolean;
    apiBase: string;
    durationSeconds: number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
