/**
 * syncStatusView — the ONE status-chip mapping behind every syncplay surface.
 *
 * phlix-ui__player::S-player-043 (review ui-player-085, "doctrine divergence").
 * Two hand-rolled switches read the same store field and answered an
 * UNRECOGNIZED state in opposite directions:
 *
 *   - `src/components/syncplay/SyncPlayOverlay.vue:50-77` at the anchor was
 *     already honest (landed by phlix-ui-player-050): unknown → `alert` +
 *     `syncplay.outOfSync`.
 *   - `src/pages/SyncPlayPage.vue:107-131` at the anchor fell through to
 *     `check` + `syncplay.synced` — the GREEN chip for a state nothing
 *     recognizes. Measured, not assumed: injecting `'re-resolving'` into the
 *     store seam printed `Synced` with class
 *     `syncplay-page__status-badge--re-resolving` before this step changed
 *     anything, and prints `Out of sync` now.
 *
 * Correcting only the page would leave two maps free to drift apart again, so
 * the mapping lives HERE and the page imports it: one function, two consumers,
 * and the divergence is unrepresentable rather than merely untested. The seat
 * designates this file "(shared status helper)"
 * (`reviews/seats/phlix-ui__player/S-player-043.md:5`); no shared helper
 * existed at the anchor — this block creates the only one. A module-scope
 * `<script>` beside `<script setup>` is the repo's own shape for a value an
 * SFC exports (`ToastHost.vue:6-9`, `player/CaptionOverlay.vue:6-13`).
 *
 * The unknown arm fails CONSERVATIVE: a surface may claim `synced` only when
 * the store affirmatively says so. `outOfSync` is the honest reading of "I do
 * not know" — it is the state a member can act on — and inventing a fourth
 * label would need a catalog key, which is outside this seat's `Files:` list.
 */
import type { IconName } from '../Icon.vue';
import type { MessageKey } from '../../i18n/messages';
/** The palette modifier a status chip is allowed to wear. */
export type SyncPlayStatusTone = 'synced' | 're-syncing' | 'outOfSync';
/** Everything a syncplay surface renders for one `syncStatus` value. */
export interface SyncPlayStatusView {
    /** Glyph handed to `<Icon :name>`. */
    icon: IconName;
    /** Catalog key the chip's text resolves through. */
    labelKey: MessageKey;
    /** Modifier driving the chip's palette class. */
    tone: SyncPlayStatusTone;
}
/**
 * Map a store `syncStatus` onto the chip that states it.
 *
 * `status` is typed `unknown` ON PURPOSE. The store computed is total over the
 * three values today (`useSyncPlayStore.ts:491-498` — no session → `outOfSync`,
 * `waiting` → `re-syncing`, else drift past the threshold), so a parameter
 * typed as that union would let the compiler certify the switch complete while
 * the runtime kept feeding it whatever a future widening, a wire frame or a
 * `null` actually produced. The three affirmative arms are what a member is
 * told; everything else is the unknown arm below.
 */
export declare function syncStatusView(status: unknown): SyncPlayStatusView;
declare const _default: typeof __VLS_export;
export default _default;
declare const __VLS_export: import("vue").DefineComponent<{
    /** Optional API base URL override; falls back to useMediaApiBase(). */
    apiBase?: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    /** Optional API base URL override; falls back to useMediaApiBase(). */
    apiBase?: string;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
