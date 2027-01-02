type __VLS_Props = {
    /** Current playback position in seconds (from parent player). */
    position: number;
    /** Current playback duration in seconds (from parent player). */
    duration: number;
    /** Whether the local video is currently playing. */
    isPlaying: boolean;
    /** Whether the local video is buffering. */
    isBuffering?: boolean;
    /**
     * Optional API base URL override, kept for the published component shape.
     *
     * S-player-046 (finding phlix-ui-player-040): nothing reads it any more, and
     * nothing ever used it correctly. Every synced leg this control sends is a
     * WebSocket frame, and the wire has no base — the store's `sendCommand` took
     * an `apiBase` it forwarded nowhere, so the value computed here was discarded
     * one argument later. The prop stays OPTIONAL and accepted (removing it would
     * break the type contract of every hosted page that passes it) but it is now
     * honestly inert: the REST legs live in the store and the overlay, which take
     * their base from the caller.
     */
    apiBase?: string;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    play: () => any;
    pause: () => any;
    seek: (position: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onPlay?: (() => any) | undefined;
    onPause?: (() => any) | undefined;
    onSeek?: ((position: number) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
