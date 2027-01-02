type __VLS_Props = {
    /** Called when the timer expires — the Player pauses playback. */
    onExpire: () => void;
};
declare function toggleOpen(): void;
type __VLS_ModelProps = {
    /**
     * Toggle the sleep timer open/closed — if already open and active, cancel it.
     * This is the exposed Player-shortcut contract (`toggleOpen`); it must not
     * change without updating `Player.vue`'s sleep-timer key handler.
     *
     * S-player-020 (ui-player-028): open state is a two-way model (v-model:open),
     * mirroring QualityMenu/CaptionsMenu, so the Player's shortcut gate can see
     * the menu open. Every mutator below writes through it, so each open/close
     * path — trigger click, keyboard, pick, click-outside dismiss — is observable
     * by the parent.
     */
    'open'?: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props & __VLS_ModelProps, {
    toggleOpen: typeof toggleOpen;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    "update:open": (value: boolean) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props & __VLS_ModelProps> & Readonly<{
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
}>, {
    open: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
