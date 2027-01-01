import type { MediaItem } from '../types/media-item';
type __VLS_Props = {
    /**
     * Items to render — the buffer laid out at ABSOLUTE index = server offset.
     *
     * `undefined` is a real element, not a missing one: the store pre-sizes this
     * buffer to `total` and fills a slot only once its page has been fetched, so
     * every not-yet-loaded index is a skeleton (phlix-ui__shell::S-shell-018). The
     * prop says so instead of pretending each row is a card; the renderer's guard
     * is `visibleItems`' `item: MediaItem | null` narrowing below.
     */
    items: (MediaItem | undefined)[];
    /** Full server result count. When set, the grid is sized to this up front so
     *  the page length is final immediately and not-yet-loaded rows render as
     *  skeletons until scrolled into view (on-demand paging fills them in). */
    total?: number | null;
    /** Initial load — show skeleton rows instead of cards. */
    loading?: boolean;
    /** Appending a further page (controls the bottom loading row). */
    loadingMore?: boolean;
    /** More items remain — enables the infinite-scroll sentinel. */
    hasMore?: boolean;
    /**
     * Host throttle for the load-more seam (phlix-ui-design-019/020). While
     * true, NO `load-more` emission passes — neither the loaded-edge watcher
     * nor the sentinel observer. `need-range` (random-access paging) stays
     * live: pausing the append chain must not starve an A-Z jump.
     *
     * It also lands the `.paused` class on the initial-load skeleton grid —
     * the very element the scoped `.media-grid--skeleton.paused` rules style,
     * freezing the shimmer's `animation-play-state` on low-power hosts (TVs).
     * This is a PROP, not a class a host may inject from outside, because that
     * is what made the old seam dead: scoped CSS hashes these selectors onto
     * THIS component's elements, so an external `class="paused"` could only
     * ever land on `.media-grid-root` and never reach the skeleton.
     *
     * Pausing is NOT a re-arm: un-pausing after a failed append resumes where
     * the re-arm law left the seam (still latched closed until the user
     * scrolls, items arrive, or the `hasMore` claim moves), it does not unlock
     * it.
     */
    paused?: boolean;
    /** Min card width (px). Overrides the `cardSize` preference when set. */
    cardSize?: number;
    /**
     * Force the column count, overriding the `cardSize`-derived auto-fit count.
     *
     * This is the ONLY correct way for a `#card`-slot renderer to change the
     * column count (S68's list view pins it to 1): the same value feeds BOTH the
     * inline `grid-template-columns` and the windowing arithmetic, so layout and
     * virtualization stay on the same numbers. A CSS `grid-template-columns`
     * override would need `!important` to beat that inline style and would then
     * desync the two — blank bands, mis-positioned rows and wrong `need-range`
     * pages. Values < 1 (or non-finite) are ignored.
     */
    columns?: number;
    /**
     * Force the row height in px, INCLUDING the row gap beneath it — build it
     * with `computeFixedRowHeight()`.
     *
     * Required by any `#card`-slot renderer whose rows are not 2:3 posters:
     * `computeRowHeight()` scales `POSTER_RATIO` with the card width, which for a
     * single full-width list row computes a row several times too tall.
     *
     * Setting this also makes the GRID ENFORCE the contract rather than trusting
     * each renderer to honour it: the row tracks get `grid-auto-rows` at exactly
     * `rowHeight - ROW_GAP`, and the not-yet-loaded placeholder cells get the same
     * height. So a renderer (or a later MediaCard restyle) whose content outgrows
     * the row is clipped by its own `overflow`, never allowed to push the next row
     * out of the position `padTop` reserved for it.
     */
    rowHeight?: number;
    /**
     * ARIA role for the inner `.media-grid` container, for a host that owns a
     * composite structure this grid is only PART of (S70's `table` view).
     *
     * The problem it solves is ownership, not labelling. ARIA's `table` must OWN
     * its rows — directly, through a `rowgroup`, or via `aria-owns` — but this
     * component's DOM chain is `.media-grid-root` > `.media-grid-sizer` >
     * `.media-grid` > the slot cell, and a plain `<div>` maps to `generic` in the
     * accessibility tree rather than disappearing from it. So a `role="table"`
     * wrapper placed around this component by a host ends up with two generic
     * boxes between itself and its `role="row"` cells, and the relationship is
     * broken. Setting this prop marks BOTH intermediate boxes `role="presentation"`
     * — which re-parents their children onto the host's wrapper — and puts this
     * role on `.media-grid` itself, so the host's table owns a real rowgroup whose
     * children are the rendered rows.
     *
     * `aria-owns` is the alternative and is deliberately not used: the cell set is
     * virtualized and remounts on every scroll tick, so an id list would have to be
     * rewritten continuously.
     *
     * Only the VIRTUALIZED grid takes it. The skeleton grid and the empty state
     * keep their own `role="status"` (they are not rows, and a rowgroup with no
     * rows is invalid), which is also why a host should only assert its table role
     * while there are items — see `LibraryPage.vue`.
     *
     * Absent (the default) leaves every role in this component exactly as it was:
     * no attribute is emitted at all, so the poster grid, the list view and the
     * backdrop view are byte-identical to before.
     */
    gridRole?: 'rowgroup';
    /** Skeleton cards shown during the initial load. */
    skeletonCount?: number;
    /** Extra rows rendered above/below the visible band. */
    overscan?: number;
    /** Admin opt-in (U5): render each card's "Match" action + forward `match`. */
    canMatch?: boolean;
};
type __VLS_Slots = {
    /** Override the per-item card. Receives the item + its absolute index. */
    card?: (props: {
        item: MediaItem;
        index: number;
    }) => unknown;
    /** Replace the empty state. */
    empty?: () => unknown;
};
/**
 * Scroll the window so the row containing `index` sits at the top — the A-Z
 * jump rail drives this with a letter's offset. Works for any index in the
 * pre-sized grid (on-demand paging fills the destination once it's in view).
 *
 * Focus-safe by construction (phlix-ui__design::S-design-005): the jump moves
 * the rendered window, and the band watcher above restores the viewer's focus
 * to the destination window's edge row when this jump unmounts the row they
 * stood on — the rail can no longer drop the D-pad onto `<body>`.
 */
declare function scrollToIndex(index: number): void;
declare const __VLS_base: import("vue").DefineComponent<__VLS_Props, {
    scrollToIndex: typeof scrollToIndex;
    focusIndex: import("vue").Ref<number | null, number | null>;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    match: (item: import("../types/media-item").MediaDetail) => any;
    play: (item: import("../types/media-item").MediaDetail) => any;
    info: (item: import("../types/media-item").MediaDetail) => any;
    refresh: (item: import("../types/media-item").MediaDetail) => any;
    remove: (item: import("../types/media-item").MediaDetail) => any;
    watchlist: (item: import("../types/media-item").MediaDetail) => any;
    "mark-watched": (item: import("../types/media-item").MediaDetail) => any;
    "choose-poster": (item: import("../types/media-item").MediaDetail) => any;
    "edit-metadata": (item: import("../types/media-item").MediaDetail) => any;
    "explore-data": (item: import("../types/media-item").MediaDetail) => any;
    "load-more": () => any;
    "need-range": (startIndex: number, endIndex: number) => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onMatch?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    onPlay?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    onInfo?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    onRefresh?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    onRemove?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    onWatchlist?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    "onMark-watched"?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    "onChoose-poster"?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    "onEdit-metadata"?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    "onExplore-data"?: ((item: import("../types/media-item").MediaDetail) => any) | undefined;
    "onLoad-more"?: (() => any) | undefined;
    "onNeed-range"?: ((startIndex: number, endIndex: number) => any) | undefined;
}>, {
    loading: boolean;
    loadingMore: boolean;
    paused: boolean;
    canMatch: boolean;
    skeletonCount: number;
    overscan: number;
    hasMore: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
