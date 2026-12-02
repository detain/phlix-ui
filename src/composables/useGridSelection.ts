/**
 * Grid selection state for the bulk-action surfaces (S-ui-once-18, finding
 * phlix-ui-once-022): which media ids a library/playlist grid currently has
 * selected, plus the anchor that makes shift-click range selection work.
 *
 * The store is deliberately mount-free plain refs — the pages own WHERE the
 * ids come from (they already have the visible list in grid order), so the
 * whole model is unit-testable without a component, and the shift-range law
 * is testable by handing `toggle()` the same id list the grid renders.
 *
 * Law of the surface:
 * - selection is keyed by media id; the index is only ever a RANGE COORDINATE
 *   into the list the caller passes, never stored across list churn;
 * - shift extends from the LAST non-shift anchor (Excel semantics: the anchor
 *   survives successive shift-clicks so ranges stack from the original item);
 * - a range that walks past the end of the current visible list stops there —
 *   virtualized grids only see a slice, and selecting ghosts is theater;
 * - `prune()` keeps the set honest when the visible list changes underneath
 *   (filter change, page reset, an item removed elsewhere).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { computed, ref } from 'vue';

export interface GridSelection {
    /** Selection mode is on (checkboxes rendered, toggle button reads “Done”). */
    readonly mode: { readonly value: boolean };
    /** Mode on OR something selected — drives bar visibility and the checkbox layer. */
    readonly active: { readonly value: boolean };
    /** Selected id count. */
    readonly count: { readonly value: number };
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

export function useGridSelection(): GridSelection {
    const mode = ref(false);
    // Copy-on-write Set (same discipline as PlaylistDetailPage's removingIds):
    // reassigning the ref is the reactive event; mutating the Set is not.
    const selected = ref<Set<string>>(new Set());
    const anchorIndex = ref<number | null>(null);

    const count = computed(() => selected.value.size);
    const active = computed(() => mode.value || count.value > 0);

    function has(id: string): boolean {
        return selected.value.has(id);
    }

    function clear(): void {
        selected.value = new Set();
        anchorIndex.value = null;
    }

    function toggleMode(): void {
        if (mode.value) {
            mode.value = false;
            clear();
        } else {
            mode.value = true;
        }
    }

    function toggle(id: string, index: number, shiftKey: boolean, ids: readonly string[]): void {
        if (shiftKey && anchorIndex.value !== null) {
            const start = Math.min(anchorIndex.value, index);
            const end = Math.min(Math.max(anchorIndex.value, index), ids.length - 1);
            const next = new Set(selected.value);
            for (let i = start; i <= end; i++) {
                const visible = ids[i];
                if (visible !== undefined) next.add(visible);
            }
            selected.value = next;
            // Anchor deliberately NOT moved: chained shift-clicks keep stacking
            // ranges from the item the pointer first landed on.
            return;
        }
        const next = new Set(selected.value);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        selected.value = next;
        anchorIndex.value = index;
    }

    function selectAll(ids: readonly string[]): void {
        selected.value = new Set(ids);
        // No anchor after select-all: the next plain click re-seeds one, and a
        // shift-click without an anchor falls back to a plain toggle by design.
        anchorIndex.value = null;
    }

    function prune(ids: readonly string[]): void {
        const visible = new Set(ids);
        const next = new Set<string>();
        for (const id of selected.value) {
            if (visible.has(id)) next.add(id);
        }
        if (next.size !== selected.value.size) selected.value = next;
    }

    function order(ids: readonly string[]): string[] {
        return ids.filter((id) => selected.value.has(id));
    }

    return { mode, active, count, has, toggleMode, toggle, selectAll, clear, prune, order };
}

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
export async function mapLimit<T>(
    values: T[],
    limit: number,
    worker: (value: T) => Promise<void>,
): Promise<void> {
    let next = 0;
    const runners = Array.from({ length: Math.min(limit, values.length) }, async () => {
        while (next < values.length) {
            const index = next++;
            await worker(values[index]);
        }
    });
    await Promise.all(runners);
}
