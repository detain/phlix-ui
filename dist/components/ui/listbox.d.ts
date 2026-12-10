/** Shared option model + helpers for Select / Combobox (R0.4c).
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
export interface SelectOption {
    value: string | number;
    label: string;
    disabled?: boolean;
}
export type SelectOptionInput = SelectOption | string | number;
/** Normalize string/number/option inputs to SelectOption[]. */
export declare function normalizeOptions(input: readonly SelectOptionInput[]): SelectOption[];
/** Next selectable index in `dir` (+1/-1), skipping disabled, wrapping. */
export declare function nextEnabledIndex(options: SelectOption[], from: number, dir: 1 | -1): number;
/**
 * First / last enabled index. The 'last' arm scans backward EXPLICITLY
 * rather than delegating to nextEnabledIndex(options, 0, -1): the delegation
 * returned `from` (0) when EVERY option was disabled — a bogus "last" that
 * contradicted 'first''s -1 and let callers focus a disabled row.
 * phlix-ui-design-039 (S-ui-design-31) — pinned in Select.test.ts.
 */
export declare function edgeEnabledIndex(options: SelectOption[], edge: 'first' | 'last'): number;
