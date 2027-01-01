/**
 * QueueList — the up-next list with its row actions.
 *
 * S-player-045 / ui-player-083: this markup used to live inline in
 * `MusicPlayerPage.vue`, where `@media (max-width: 768px) { .player-queue {
 * display: none } }` deleted the queue's ONLY surface on a phone — remove went
 * with it, and there was no reorder anywhere. The page now renders the list
 * twice (the desktop sidebar and the mobile queue sheet), which is exactly why
 * it is a component: two copies of 40 lines of row markup is a drift waiting to
 * happen, not a fix.
 *
 * Reorder is ±1 arrow steps rather than drag-to-sort: the queue is
 * `useMusicPlayer`'s own state and its preloading is INDEX-addressed
 * (`preloadNext` → `queue[currentIndex + 1]`), so a pointer-capture drag inside
 * a scrollable sheet would need the composable to re-key its preloaded element.
 * Two arrows per row reach every permutation without touching playback.
 *
 * The row controls are never hover-gated: `opacity: 0` until `:hover` is fine on
 * a mouse and invisible on a touch screen, and this list's mobile half is the
 * reason it exists.
 */
import type { MusicTrack } from '../../types/music';
type __VLS_Props = {
    /** The queue, in play order. */
    tracks: MusicTrack[];
    /** Index of the current track in `tracks`, or -1. */
    currentIndex: number;
    /** Whether the current track is actually playing (drives the row glyph). */
    playing: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    remove: (id: string) => any;
    move: (id: string, delta: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onRemove?: ((id: string) => any) | undefined;
    onMove?: ((id: string, delta: number) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
