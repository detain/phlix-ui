export interface GridSelection {
    /** Selection mode is on (checkboxes rendered, toggle button reads “Done”). */
    readonly mode: {
        readonly value: boolean;
    };
    /** Mode on OR something selected — drives bar visibility and the checkbox layer. */
    readonly active: {
        readonly value: boolean;
    };
    /** Selected id count. */
    readonly count: {
        readonly value: number;
    };
    has(id: string): boolean;
    /** Enter selection mode; exiting clears the selection (no hidden carry-over). */
    toggleMode(): void;
    /**
     * Click an item's checkbox. `index` is its position in the CURRENT visible
     * id list and `ids` is that list — shift ranges materialize over it.
     */
    toggle(id: string, index: number, shiftKey: boolean, ids: readonly string[]): void;
    /** Select every id in the list (the bar's “Select all”). */
    selectAll(ids: readonly string[]): void;
    /** Drop the selection and the range anchor. */
    clear(): void;
    /** Forget selected ids that are no longer in `ids` (visible-list churn). */
    prune(ids: readonly string[]): void;
    /** Selected ids in grid order — the fan-out list for every bulk action. */
    order(ids: readonly string[]): string[];
}
export declare function useGridSelection(): GridSelection;
/**
 * Bounded-concurrency fan-out: run `worker` over `values` with at most
 * `limit` in flight. Bulk actions ride per-item endpoints (the wire has no
 * batch routes and contracts are frozen), so a 200-title selection must not
 * open 200 parallel connections — the same ceiling `PlaylistDetailPage`
 * already holds for its enrichment fan-out, promoted here so both grids and
 * the new bulk paths share one runner. A rejecting worker REJECTS the whole
 * call site's promise — callers that need per-item accounting pass workers
 * that catch (see the bulk handlers on the grid pages).
 */
export declare function mapLimit<T>(values: T[], limit: number, worker: (value: T) => Promise<void>): Promise<void>;
