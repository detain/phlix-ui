/** Shared option model + helpers for Select / Combobox (R0.4c).
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * The minimum shape the navigation helpers below actually read: a list of
 * objects that may carry `disabled`. ui-design-017 (S-design-013) cut the
 * helpers loose from `SelectOption` so a consumer whose model has no `value` /
 * `label` — Menu's `MenuItem` — can share the math instead of forking a
 * private twin. Keyed off `disabled` ONLY (S24): a muted-but-enabled entry
 * stays reachable.
 */
export interface Disableable {
    disabled?: boolean;
}
/**
 * What the two helpers below accept. The `& object` is load-bearing, not
 * decoration: `Disableable` on its own is a WEAK TYPE (every property
 * optional), and TS then refuses any argument whose element type shares no
 * property with it — which is exactly the `{ value, label }` tab shapes
 * Tabs.vue and the admin pages already pass. Intersecting with `object` lifts
 * the weak-type restriction while still rejecting primitives and null, so the
 * signature stays as strict as it was for every existing caller. Do NOT
 * "simplify" this to `readonly Disableable[]`: that reds the typecheck.
 */
type Indexable = readonly (Disableable & object)[];
export interface SelectOption extends Disableable {
    value: string | number;
    label: string;
}
export type SelectOptionInput = SelectOption | string | number;
/** Normalize string/number/option inputs to SelectOption[]. */
export declare function normalizeOptions(input: readonly SelectOptionInput[]): SelectOption[];
/** Next selectable index in `dir` (+1/-1), skipping disabled, wrapping. */
export declare function nextEnabledIndex(options: Indexable, from: number, dir: 1 | -1): number;
/**
 * First / last enabled index. The 'last' arm scans backward EXPLICITLY
 * rather than delegating to nextEnabledIndex(options, 0, -1): the delegation
 * returned `from` (0) when EVERY option was disabled — a bogus "last" that
 * contradicted 'first''s -1 and let callers focus a disabled row.
 * phlix-ui-design-039 (S-ui-design-31) — pinned in Select.test.ts.
 */
export declare function edgeEnabledIndex(options: Indexable, edge: 'first' | 'last'): number;
/**
 * What the typeahead arm can search: the same `disabled` skip rule as the
 * navigation helpers, plus a `label` to prefix-match. Menu's `MenuItem` and
 * the normalized `SelectOption` both satisfy this structurally — which is
 * exactly why the arm is keyed off this shape instead of `SelectOption`
 * (the S-design-013 seam lesson, applied to the jump math).
 */
export interface TypeaheadLabelled extends Disableable {
    label: string;
}
/** Handle returned by {@link createTypeahead}. */
export interface Typeahead {
    /**
     * Feed one printable character. Returns the index of the first ENABLED
     * option whose label starts with the accumulated (lower-cased) buffer, or
     * -1 on a miss. On a miss the buffer is cleared IMMEDIATELY
     * (phlix-ui-design-036: a keystroke that matches nothing must not leave
     * stale prefix chars biasing every following search until the idle timer);
     * the caller's active row stays wherever it last matched.
     */
    jump(options: readonly TypeaheadLabelled[], ch: string): number;
    /** Drop the buffer and the pending idle timer (call on unmount). */
    dispose(): void;
}
/**
 * The shared printable-key typeahead arm (ui-design-059 / S-design-043).
 *
 * This is the machinery that lives INLINE in Select.vue — buffer
 * accumulation, case-insensitive prefix match over the enabled rows, the
 * `idleMs` (600ms default) window before the buffer goes stale, and the
 * miss-clears-buffer law (phlix-ui-design-036) — extracted so Menu.vue can
 * consume it too. Select.vue's own twin is NOT folded into this call in
 * S-design-043 (the seat's file list is Menu.vue + listbox.ts); the
 * behavioral law is identical and Menu.test.ts mirrors the Select suite, so
 * the pair stays honest until a consolidation step unifies the call sites.
 *
 * The arm owns the buffer and its timer and NOTHING else: opening a closed
 * panel, writing the active index and scrolling are caller-side, because the
 * open contracts genuinely differ (Select opens on type from its trigger;
 * Menu's printable keys only act on an already-open panel).
 */
export declare function createTypeahead(idleMs?: number): Typeahead;
export {};
