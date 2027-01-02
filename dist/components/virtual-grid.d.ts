/**
 * virtual-grid (R2.2) — pure windowing math for `MediaGrid.vue` (and, since
 * S-ui-pages-30, the `PhotoSlideshowPage` thumbnail strip).
 *
 * These helpers contain no DOM access so they can be unit-tested directly
 * (jsdom has no layout, so the component gates measurement and delegates the
 * arithmetic here). The component feeds them measured pixel values and renders
 * only the rows the window selects.
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * Layout constants mirrored from `MediaGrid.vue`'s scoped CSS (px).
 *
 * These MUST be absolute px, not a token reference: the windowing math is pure
 * arithmetic that runs before (and without) layout — jsdom has no layout, SSR has
 * no CSSOM, and the first paint has no measured gap — so `computeWindow` needs a
 * number at module scope. There is no way to make it read `var(--space-6)`.
 *
 * That means the CSS side has to agree with THESE numbers rather than the other
 * way round (S69 review, finding 7). `--space-6`/`--space-5` are `1.5rem`/`1.25rem`,
 * so a viewer whose browser root font-size is not 16px used to get a real gap of
 * e.g. 30px/25px against an assumed 24/20 — a per-row error that ACCUMULATES
 * through `padTop`/`totalHeight` (≈1200px of drift over 200 rows at a 20px root)
 * and is worst for the fixed-height renderers, whose entire row height is
 * constants. `.media-grid` therefore now writes these same px literals instead of
 * the rem tokens, and `virtual-grid.test.ts` reads EVERY `.media-grid` gap
 * declaration in `src/` back (base rule, `@media` arms and `:deep()` overrides
 * alike) and asserts each one still equals these numbers, so the pair cannot drift
 * again.
 *
 * ⚠ THE DELIBERATE TRADE THIS MAKES (S69 review r2, finding 2b). Pinning px means
 * the grid gap no longer follows `--space-5`/`--space-6`, so:
 *   - it does NOT grow with a viewer's larger browser root font size, and
 *   - a host or theme that overrides `--space-5`/`--space-6` no longer changes it.
 * That reaches every `MediaGrid` mount — `LibraryPage`, `ExplorePage`,
 * `RecommendationsPage`, `SearchPage`, the `--skeleton` grid and every downstream
 * consumer of the public `MediaGrid` export. It is accepted rather than accidental:
 * the arithmetic already assumed 24/20 unconditionally, so the token form did not
 * really give a host a working override — it gave a gap the windowing math was
 * wrong about. The supported way to change the grid gap is now to change THESE
 * constants (the stylesheet-readback test then forces the CSS to move with them),
 * and the durable way to give the tokens back is to measure the gap once via
 * `getComputedStyle` at mount and feed the measurement into
 * `computeColumns`/`computeRowHeight`.
 *
 * The label block, which is the OTHER root-font-size input to `computeRowHeight`,
 * is handled the other way round — it stays rem-valued and is SCALED at runtime,
 * see {@link labelHeightForRootFontSize}.
 */
export declare const COL_GAP = 20;
export declare const ROW_GAP = 24;
/** Poster is 2:3, so its height is the card width × this factor. */
export declare const POSTER_RATIO: number;
/**
 * Title + meta block under the poster (px), at the default 16px root font size.
 *
 * DERIVED, not guessed — `MediaCard.vue`'s `.media-card__caption` block is exactly
 * two single-line rows and its vertical metrics are all tokens:
 *   - `.media-card__caption` `padding: var(--space-3) … 0`   → 0.75rem   = 12.0px
 *   - `.media-card__caption-title` `var(--text-base)` × `var(--leading-snug)`
 *                                                          → 0.9375rem × 1.3 = 19.5px
 *   - `.media-card__caption-sub` `var(--text-xs)` × inherited `var(--leading-normal)`
 *                                                          → 0.75rem × 1.55  = 18.6px
 *   - `.media-card__caption-sub` `margin-top: 2px`          → {@link LABEL_HEIGHT_FIXED_PX}
 * = 52.1px, so this constant carries ~4px of deliberate slack. Over-reserving is the
 * safe direction (a hair of extra room under the caption); UNDER-reserving is what
 * overlaps rows. `virtual-grid.test.ts` reads those caption rules back and fails if
 * any of the four inputs changes, so a restyle cannot silently invalidate the number.
 *
 * ⚠ Only {@link LABEL_HEIGHT_FIXED_PX} of this is real px — the rest is rem, so it
 * GROWS with the viewer's root font size. Do not consume this constant directly in
 * a rendered path; call {@link labelHeightForRootFontSize} (`MediaGrid` does).
 *
 * ⚠ THE ONE INPUT THIS ARITHMETIC CANNOT SEE (S69 review r3, LOW-3): a browser
 * MINIMUM FONT SIZE setting raises `--text-xs`/`--text-base` INDEPENDENTLY of the
 * root, so the caption is then taller than any function of the root font size can
 * predict. Measured with `minimumFontSize=12`: at a 12px root the real caption is
 * 45.19px against 42.5 reserved, i.e. −2.7px per row (≈540px of `padTop`/
 * `totalHeight` drift over 200 rows), in the UNSAFE direction. The class is
 * pre-existing and axis-independent — the flat 56 fails the same way at a 16px root
 * with `minimumFontSize=16` (real 56.6–59.6 vs 56) — and the bound is ≤ ~3px/row,
 * so it is recorded rather than compensated: padding the arithmetic to cover it
 * would trade this small under-reserve for a permanent over-reserve at every normal
 * setting. The real fix is the same one named above and in
 * {@link labelHeightForRootFontSize} — measure the rendered caption once at mount —
 * because a measurement sees the minimum-font-size floor and a derivation never can.
 */
export declare const LABEL_HEIGHT = 56;
/**
 * The px basis every rem-valued token above is quoted against — i.e. the browser
 * default root font size that {@link LABEL_HEIGHT} was derived at.
 */
export declare const REM_BASIS_PX = 16;
/**
 * The only part of {@link LABEL_HEIGHT} that is real px and therefore does NOT
 * scale with the root font size: `.media-card__caption-sub`'s `margin-top: 2px`.
 */
export declare const LABEL_HEIGHT_FIXED_PX = 2;
/**
 * The part of {@link LABEL_HEIGHT}'s rem half that is the caption's TEXT — the
 * title line (`var(--text-base)` × `var(--leading-snug)` = 19.5px at the 16px
 * basis) plus the sub line (`var(--text-xs)` × `var(--leading-normal)` =
 * 18.6px) = 38.1px — i.e. the part a TYPE-RAMP multiplier grows.
 *
 * This exists because the root font size is not the only input to those two
 * lines: `src/tokens/tv.css` re-declares every `--text-*` token as
 * `calc(<literal> * var(--tv-type-scale))` under `[data-tv]` (phlix-ui-shell-030),
 * so a TV caption's text is 1.3× taller at a perfectly ordinary 16px root —
 * a second axis the {@link labelHeightForRootFontSize} root-scaling alone could
 * not see (phlix-ui-design-006). The rest of the rem half — the `--space-3`
 * padding (12px) and the ~4px of derived slack — rides the DENSITY tokens,
 * which `[data-tv]` does not touch, and stays on the root axis only.
 *
 * `virtual-grid.test.ts` reads the scale token back out of `tv.css` and asserts
 * the reserve still covers the measured caption at that scale, so this split
 * cannot silently rot.
 */
export declare const LABEL_HEIGHT_TEXT_PX = 38.1;
/**
 * {@link LABEL_HEIGHT} corrected for the viewer's actual root font size (S69 review
 * r2, finding 2a).
 *
 * The gap constants above solved their half of the root-font-size problem by pinning
 * px in the stylesheet. The label block cannot be solved that way: it is TEXT, and
 * pinning its height would clip a viewer's larger type while pinning its font sizes
 * would opt card captions out of font scaling altogether — a worse trade than a
 * spacing value. So the caption stays rem-valued and the MATH scales instead: the
 * rem-derived part moves with the root font size, the one px part does not.
 *
 * At the default 16px root this returns exactly `LABEL_HEIGHT`, so nothing about the
 * default rendering or the existing arithmetic changes. At a 20px root it returns
 * `54 × 1.25 + 2` = 69.5px instead of 56px, which is what stops the POSTER GRID (the
 * default view mode, and the one renderer whose row height is not caller-pinned)
 * under-reserving ~8px per row and accumulating that through
 * `padTop`/`totalHeight`.
 *
 * Non-finite / non-positive input (jsdom reports the root font size as `"medium"`,
 * SSR has no CSSOM at all) falls back to `LABEL_HEIGHT` unchanged.
 *
 * `typeScale` is the SECOND axis (phlix-ui-design-006): the `[data-tv]` block in
 * `src/tokens/tv.css` re-declares every `--text-*` token as
 * `calc(<literal> * var(--tv-type-scale))` (1.3), so a TV caption's TEXT grows
 * while the root font size stays 16px — invisible to root-scaling alone, and it
 * under-reserved ≈7.5px/row (real caption 63.5px against a 56px reserve). The
 * factor therefore multiplies ONLY {@link LABEL_HEIGHT_TEXT_PX}: the density
 * padding and the px margin do not ride the type ramp. Absent / non-finite /
 * non-positive input (jsdom does not cascade a stylesheet-declared custom
 * property, so every non-TV and every jsdom read is "unset") means 1, which
 * returns the root-only arithmetic byte-identically. At scale 1.3 this reserves
 * `56 + 38.1 × 0.3` = 67.43px against the measured 63.53px — over-reserved
 * in the safe direction, the same slack discipline as the root axis.
 *
 * ⚠ BOUND OF THE MODEL, deliberately not compensated (S69 review r3, LOW-3): the
 * result over-reserves at every root size — measured 12→32px in Chrome, slack a
 * constant +7.5% (+2.9px at a 12px root, +7.8px at 32px), monotonic, never clipping —
 * EXCEPT under a browser minimum-font-size setting, which raises the caption's type
 * without touching the root and is therefore invisible to this function (−2.7px/row
 * at `minimumFontSize=12` + a 12px root). Do not "fix" that by inflating the
 * arithmetic: it converts a harmless over-reserve at every ordinary setting into
 * guaranteed slack nobody asked for, and the honest fix is to measure the caption at
 * mount instead — see {@link LABEL_HEIGHT}'s docblock for the full derivation and the
 * measured table.
 */
export declare function labelHeightForRootFontSize(rootFontSizePx?: number | null, typeScale?: number | null): number;
/**
 * Width (px) of the `list` view mode's poster column (S68). FIXED — unlike the
 * poster grid, a list row's thumbnail does not grow with the row width.
 *
 * What 120px actually does to the composed `MediaCard`'s hover overlay. This is
 * arithmetic against `MediaCard.vue`'s stylesheet, not a rendered observation
 * (jsdom has no layout and the visual suite is out of bounds here) — re-do the
 * sums if either stylesheet changes:
 *   - The overlay's content box is `120 - 2 * var(--space-4)` = 88px, which the
 *     action row alone widens to 104px via its `margin-inline: -8px`.
 *   - `.media-card__actions`' `max-width: calc(4 * 32px + 3 * var(--space-1))` =
 *     140px therefore NEVER binds at this width, so the 8 quick-actions do NOT
 *     lay out as the "2 rows of 4" that cap was written for: they pack 2-3 per
 *     row and wrap to 3 rows = `3 * 32 + 2 * 8` = 112px, +12px `margin-top` =
 *     ~124px.
 *   - ~124px fits the `180 - 2 * var(--space-4)` = 148px of overlay content box,
 *     but ONLY because a list row also passes `hide-caption`, which suppresses
 *     the overlay's title + meta + genre chips (~124px more at this width). With
 *     that block present the overlay wants ~248px and, being
 *     `justify-content: flex-end`, overflows the TOP — where
 *     `.media-card__poster { overflow: hidden }` slices it mid-glyph. (The
 *     buttons themselves survive: they are the last flex child.)
 * So for any new fixed-thumbnail renderer (S69/S70): pass `hide-caption`, and do
 * not shrink this below ~120px without redoing the sums above — the WRAPPED
 * action rows set the floor, not the (inert here) 4-per-row cap.
 */
export declare const LIST_ROW_POSTER_WIDTH = 120;
/**
 * Height (px) of one `list` view mode row, EXCLUDING the row gap beneath it
 * (S68). A list row is exactly as tall as its fixed-width 2:3 poster, so the
 * ratio applies to `LIST_ROW_POSTER_WIDTH` — never to the full row width.
 * `MediaListRow.vue` writes this onto the DOM as an inline height read from this
 * same constant, so the rendered row and the windowing math cannot drift.
 */
export declare const LIST_ROW_HEIGHT: number;
/**
 * Width (px) of the `backdrop` view mode's poster column (S69). FIXED, exactly
 * like `LIST_ROW_POSTER_WIDTH` — a hero strip's poster does not grow with the row
 * width either; the WIDE part of the strip is the backdrop image behind it.
 *
 * 200px, i.e. the poster-grid `cardSize` default. Two things fall out of that
 * choice, and both are the reason it is not simply "bigger than the list row":
 *   - It re-does the `LIST_ROW_POSTER_WIDTH` arithmetic in the composed
 *     `MediaCard`'s favour instead of merely inheriting it. The overlay content
 *     box is `200 - 2 * var(--space-4)` = 168px, which the action row widens to
 *     184px via its `margin-inline: calc(-1 * var(--space-2))`. So
 *     `.media-card__actions`' `max-width: calc(4 * 32px + 3 * var(--space-1))` =
 *     140px DOES bind here (unlike at 120px), and the 8 quick-actions lay out as
 *     the designed 2 rows of 4: `2 * 32 + var(--space-2)` = 72px, +12px
 *     `margin-top` = 84px — comfortably inside the `300 - 2 * var(--space-4)` =
 *     268px of overlay content box. A hero strip still passes `hide-caption`
 *     (the strip body owns the title), so nothing competes for that room.
 *   - It matches `DEFAULT_POSTER_SIZES`' desktop hint (`200px`) exactly, so the
 *     composed card's responsive `srcset` picks the right candidate rather than
 *     over-fetching. `MediaBackdropRow` still passes `poster-sizes` explicitly
 *     so the two cannot drift.
 * As with the list row: this is stylesheet arithmetic, not a rendered
 * observation (jsdom has no layout and the visual suite is out of bounds) —
 * re-do the sums if `MediaCard.vue`'s overlay CSS changes.
 */
export declare const BACKDROP_ROW_POSTER_WIDTH = 200;
/**
 * Width (px) of the `backdrop` strip's poster column on a NARROW viewport (S69
 * review, finding 2) — below `MediaBackdropRow`'s 720px arm, which is the same
 * breakpoint the visual reference (`MediaDetail`'s hero) collapses at.
 *
 * At a 360px viewport the grid content box is 320px, so a 200px poster track left
 * the strip body `320 − 200 − gap − padding` ≈ 76px: the title ellipsised to a
 * 2-3 character stub and the overview was unreadable. Dropping the track to the
 * LIST row's width restores ≈168px of body.
 *
 * Deliberately `LIST_ROW_POSTER_WIDTH` rather than a third number: that width's
 * effect on the composed `MediaCard`'s hover overlay is already worked out above
 * (it needs `hide-caption`, which this renderer already passes), so the narrow
 * arm inherits a known-good poster width instead of inventing an unaudited one.
 * The strip HEIGHT does not change with it — see the note on
 * `BACKDROP_ROW_HEIGHT`: a viewport-dependent row height would desync the
 * windowing math, so the narrower poster simply renders 180px tall inside the
 * still-pinned 300px strip.
 */
export declare const BACKDROP_ROW_NARROW_POSTER_WIDTH = 120;
/**
 * Height (px) of one `backdrop` view mode hero strip, EXCLUDING the row gap
 * beneath it (S69). Derived from the FIXED poster width via the 2:3 ratio, so the
 * composed `MediaCard`'s poster fills the strip's full height and the strip never
 * scales with the viewport. `MediaBackdropRow.vue` writes this onto the DOM as an
 * inline height read from this same constant, and `LibraryPage` feeds
 * `computeFixedRowHeight(BACKDROP_ROW_HEIGHT)` to `MediaGrid`'s `rowHeight` prop,
 * so the rendered strip and the windowing arithmetic cannot drift.
 *
 * NOTE the ratio is applied to the POSTER WIDTH, never to the row width: a
 * `backdrop` row is one full-width column, so `computeRowHeight()` would reserve
 * ~2100px for a 300px strip. See `computeFixedRowHeight()` below.
 *
 * NOTE ALSO that this height is VIEWPORT-INDEPENDENT and must stay that way. The
 * narrow-viewport arm (`BACKDROP_ROW_NARROW_POSTER_WIDTH`) narrows the poster
 * COLUMN from CSS only; it deliberately does not derive a second height from that
 * width, because the height is what `MediaGrid`'s windowing math is fed. Any
 * renderer that genuinely needs a different height per breakpoint has to route it
 * through the `rowHeight` prop (so the math changes with it), never through CSS.
 */
export declare const BACKDROP_ROW_HEIGHT: number;
/**
 * Width (px) of the `table` view mode's poster column (S70).
 *
 * Deliberately `LIST_ROW_POSTER_WIDTH` rather than a fourth number, and — unlike
 * `BACKDROP_ROW_NARROW_POSTER_WIDTH`, which reuses it for room — reused here
 * because 120px is the audited FLOOR for a renderer that composes a full-action
 * `MediaCard`, and S70's row does. Read `LIST_ROW_POSTER_WIDTH`'s docblock: the
 * wrapped action rows need ≈124px of overlay content box, which only a ≥180px-tall
 * poster provides, and the overlay is `position: absolute; inset: 0` on
 * `.media-card__poster` (which is `overflow: hidden`) so it cannot spill out of a
 * shorter one.
 *
 * ⚠ THIS IS WHY THE TABLE ROW IS NOT SHORTER THAN THE LIST ROW, and the constraint
 * is real rather than conservative. At a 64px poster the same arithmetic wraps the
 * eight quick-actions into eight ~32px rows (≈312px) inside ~64px of content box:
 * `justify-content: flex-end` keeps the row pinned to the bottom, so the viewer
 * would see roughly the last two of eight actions and the rest would be clipped
 * away. A genuinely SHORTER compact row therefore cannot compose a full-action
 * card — it would need `MediaCard`'s ~90-line ⋯-menu dispatcher lifted out of
 * `MediaCard`/`MediaDetail` into a shared composable so the row could own a
 * compact actions cell. That refactor is out of S70's scope; until it happens the
 * table view's density comes from its COLUMNS (aligned tracks under a real header,
 * no overview paragraph), not from a shorter row.
 *
 * As with the other two: this is stylesheet arithmetic, not a rendered observation
 * (jsdom has no layout and the visual suite is out of bounds in this program), so
 * do not shrink it without redoing the sums in `LIST_ROW_POSTER_WIDTH`.
 */
export declare const TABLE_ROW_POSTER_WIDTH = 120;
/**
 * Height (px) of one `table` view mode row, EXCLUDING the row gap beneath it
 * (S70). Derived from the FIXED poster width via the 2:3 ratio exactly like
 * `LIST_ROW_HEIGHT`/`BACKDROP_ROW_HEIGHT` — never from the row width, which is one
 * full-width column and would reserve a row several times too tall.
 * `MediaTableRow.vue` writes this onto the DOM as an inline height read from this
 * same constant, and `LibraryPage` feeds `computeFixedRowHeight(TABLE_ROW_HEIGHT)`
 * to `MediaGrid`'s `rowHeight` prop, so the rendered row and the windowing
 * arithmetic cannot drift.
 */
export declare const TABLE_ROW_HEIGHT: number;
/** One column of the `table` view mode (S70). */
export interface TableColumn {
    /**
     * The column's header text — and, for the poster column, its VISUALLY HIDDEN
     * accessible name. Every `role="columnheader"` needs a name; an empty one is a
     * bare `role="columnheader"` that announces nothing.
     */
    readonly label: string;
    /** The column's CSS grid track. */
    readonly track: string;
}
/**
 * The `table` view's columns, in DOM order — the SINGLE source for both the header
 * row (`LibraryPage.vue`, rendered OUTSIDE the grid) and the body rows
 * (`MediaTableRow.vue`, rendered one per `#card` slot invocation).
 *
 * They have to share one definition because they are two SEPARATE grids: the
 * `#card` slot yields one detached cell per item inside `MediaGrid`'s
 * `display: grid` container, so the header physically cannot be a sibling row of
 * the body rows and can only be kept in alignment by writing the identical
 * `grid-template-columns` in both places. `MediaTableRow.test.ts` asserts the row
 * renders exactly `TABLE_COLUMNS.length` cells, so adding a column here without
 * adding its cell to the row (which would silently shear every row against the
 * header) fails.
 */
export declare const TABLE_COLUMNS: readonly TableColumn[];
/**
 * `grid-template-columns` for BOTH the table header row and every table body row,
 * DERIVED from {@link TABLE_COLUMNS} so the two can never be edited apart.
 *
 * Written as an inline style in both places, like the other renderers' geometry:
 * `MediaGrid` writes an INLINE `grid-template-columns` on `.media-grid` itself, so
 * a stylesheet rule for the row's own tracks would sit in the same specificity
 * conversation as that inline style — and, for the header, the two would then be
 * two independent declarations that drift.
 */
export declare const TABLE_ROW_TEMPLATE_COLUMNS: string;
/**
 * Number of auto-fit columns for a container width — mirrors CSS
 * `repeat(auto-fill, minmax(cardSize, 1fr))`, which packs
 * `floor((width + gap) / (cardSize + gap))` tracks. Always ≥ 1.
 */
export declare function computeColumns(containerWidth: number, cardSize: number, gap?: number): number;
/** Rendered width (px) of a single card once `columns` share the row. */
export declare function computeCardWidth(containerWidth: number, columns: number, gap?: number): number;
/**
 * Height (px) of one grid row including the row gap beneath it: poster (2:3) +
 * label block + row gap. Used to map scroll offset → row index.
 *
 * `labelHeight` defaults to {@link LABEL_HEIGHT}, which is only correct at a 16px
 * root font size — a rendered caller should pass
 * `labelHeightForRootFontSize(<measured root font size>)` instead (`MediaGrid`
 * does). The default is kept so pure unit tests and any non-DOM caller stay on the
 * documented 16px-root arithmetic.
 */
export declare function computeRowHeight(cardWidth: number, labelHeight?: number, rowGap?: number): number;
/**
 * Row height (px) for a renderer whose rows are a FIXED height — the row's own
 * content height plus the row gap beneath it. Feed the result to `MediaGrid`'s
 * `rowHeight` prop.
 *
 * `computeRowHeight()` above derives its height from the CARD WIDTH because a
 * poster grid's 2:3 posters grow with the column width. A list row (S68) or a
 * backdrop hero strip (S69) is not a poster: its height is intrinsic, and applying
 * `POSTER_RATIO` to the full row width would compute a row several times too
 * tall — which, once virtualization is on, mis-computes
 * `startIndex`/`endIndex`/`padTop`/`totalHeight` (blank bands, mis-positioned rows
 * and wrong `need-range` pages). Parameterizing the
 * height here is the sanctioned way to keep the rendered layout and the
 * windowing math on the same numbers; a CSS override is not (`MediaGrid` writes
 * an INLINE `grid-template-columns` from the same `columns` value it windows on).
 *
 * The row gap is deliberately NOT a parameter: `.media-grid`'s CSS gap is fixed
 * at `var(--space-6)` (mirrored by `ROW_GAP` above) and `MediaGrid` has to
 * SUBTRACT that same value again to size its row tracks and placeholder cells
 * (`fixedRowContentHeight()` below). A caller-supplied gap could therefore only
 * ever disagree with the CSS — it would return a plausible `rowHeight` with
 * mis-sized cells. One gap constant, added in one place and removed in one place.
 */
export declare function computeFixedRowHeight(contentHeight: number): number;
/**
 * Exact inverse of `computeFixedRowHeight()`: the CELL height inside a pinned
 * row, i.e. the row height minus the gap beneath it. `MediaGrid` uses this for
 * BOTH its `grid-auto-rows` track height and its not-yet-loaded placeholder
 * cells, so no consumer re-derives the gap and the two cannot drift.
 */
export declare function fixedRowContentHeight(rowHeight: number): number;
export interface WindowInput {
    /** How far the grid's top has scrolled above the viewport top (≥ 0). */
    scrollTop: number;
    /** Visible viewport height (px). */
    viewportHeight: number;
    /** Height of one row including its gap (px). */
    rowHeight: number;
    /** Columns per row (≥ 1). */
    columns: number;
    /** Total item count. */
    itemCount: number;
    /** Extra rows rendered above and below the visible band. */
    overscan: number;
}
export interface WindowResult {
    /** First rendered row (inclusive). */
    startRow: number;
    /** Last rendered row (exclusive). */
    endRow: number;
    /** First rendered item index (inclusive). */
    startIndex: number;
    /** Last rendered item index (exclusive). */
    endIndex: number;
    /** Total rows for the full item set. */
    rowCount: number;
    /** Spacer height above the rendered rows (px). */
    padTop: number;
    /** Full scrollable content height (px). */
    totalHeight: number;
}
/**
 * The item count the grid should size itself to. When a server `total` is known
 * it wins (so the page is the FINAL length up front and the scrollbar is
 * accurate before every page has loaded); otherwise we fall back to the loaded
 * count. Never returns less than what's already loaded.
 */
export declare function effectiveItemCount(loadedCount: number, total?: number | null): number;
/**
 * Whether the grid should request the next page. True once the rendered window
 * reaches (or passes) the loaded edge — i.e. it wants items that haven't been
 * fetched yet — and no fetch is already in flight. Drives on-demand paging when
 * the grid is pre-sized to `total`, since the bottom sentinel then sits at the
 * full height and can't fire until the very end.
 */
export declare function shouldLoadMore(endIndex: number, loadedCount: number, state: {
    hasMore: boolean;
    loading: boolean;
    loadingMore: boolean;
}): boolean;
/** One paging snapshot fed into {@link createLoadMoreLimiter}. */
export interface LoadMoreState {
    loadingMore: boolean;
    loadedCount: number;
    hasMore: boolean;
}
/**
 * The re-arm law for `MediaGrid`'s `load-more` seam (phlix-ui-design-020).
 *
 * `shouldLoadMore` above is correct for any GIVEN snapshot: at the loaded edge,
 * nothing in flight, more claimed. The defect it cannot see is a STATE one: a
 * host whose append FAILED clears `loadingMore` without growing `items` while
 * `hasMore` still claims more — which re-passes the predicate on the very flip
 * the failure produced, then the next request fails the same way, and the next:
 * an unbounded retry loop driven by the endpoint's own failures.
 *
 * This limiter closes the loop at the EMISSION seam. It starts armed; every
 * paging-state transition goes through {@link LoadMoreLimiter.noteAppend}, and
 * a concluded append (loadingMore true→false) that delivered NOTHING while more
 * are still claimed DISARMS the seam. Re-arming happens only through doors that
 * are genuinely new evidence:
 *   - {@link LoadMoreLimiter.noteScroll} — the user moved the viewport (explicit
 *     input: asking for more is what scrolling means here),
 *   - a loaded-count change — items arriving from ANYWHERE (a healthy append, a
 *     `need-range` fill, a query reset) prove the endpoint lives again,
 *   - a `hasMore` claim change — the stream ending (false), or a fresh paging
 *     session starting (true again), releases the old verdict.
 * The bare flag flip never re-arms: that flip IS the loop.
 *
 * Pure closure (no DOM, no Vue) so the transitions are unit-testable exactly as
 * `MediaGrid` wires them (props watcher → noteAppend, scroll handler →
 * noteScroll, both emitters → allowsEmission).
 */
export interface LoadMoreLimiter {
    /** Observe the paging state after every change; judges each transition. */
    noteAppend(next: LoadMoreState): void;
    /** The user genuinely scrolled — explicit intent, re-arms the seam. */
    noteScroll(): void;
    /**
     * Whether a `load-more` emission may pass right now. `paused` (the host's
     * throttle, phlix-ui-design-019) blocks emission WITHOUT touching the latch:
     * pausing is not user intent either way.
     */
    allowsEmission(paused: boolean): boolean;
    /**
     * Whether the append that concluded LAST failed — the same verdict that
     * disarmed the seam, surfaced so a host can SHOW it instead of going silent
     * (phlix-ui__design::S-design-016: a failed load-more page must look
     * different from "there is nothing more").
     *
     * Its lifetime is deliberately NOT the latch's: `noteScroll()` re-arms the
     * seam (new user intent) while the failure is still unresolved, so the
     * verdict survives a scroll until real evidence arrives — a new attempt
     * (`loadingMore` true), a delivered page, or a moved `hasMore` claim.
     */
    appendFailed(): boolean;
}
export declare function createLoadMoreLimiter(): LoadMoreLimiter;
/**
 * Select the slice of rows to render for the current scroll position. With a
 * fixed `rowHeight` this is O(1): only the rows intersecting the viewport (plus
 * `overscan` above/below) are returned, so the DOM never holds more than a
 * windowful regardless of `itemCount`.
 *
 * `input` is the {@link WindowInput} of measured pixel values: `scrollTop` (how
 * far the grid top has scrolled above the viewport; negative counts as 0),
 * `viewportHeight`, `rowHeight` (one row including its gap), `columns` (clamped
 * to at least 1), `itemCount`, and `overscan` (extra rows rendered above and
 * below the visible band). Returns a {@link WindowResult} with the inclusive
 * `startRow` / exclusive `endRow` row band, the matching inclusive `startIndex`
 * / exclusive `endIndex` item band (`endIndex` clamped to `itemCount`), the
 * total `rowCount`, the `padTop` spacer height above the rendered rows, and the
 * full scrollable `totalHeight`. When the set is empty or `rowHeight` is not
 * positive, the window degrades to the full item range with `padTop` 0.
 */
export declare function computeWindow(input: WindowInput): WindowResult;
/**
 * The exclusive item index at which the RENDERED band's on-screen part ends —
 * the "fold" of the window: everything from here to {@link WindowResult.endIndex}
 * is the overscan tail, mounted so a scroll has pixels ready but sitting BELOW
 * the viewport. This is the same arithmetic {@link computeWindow} already does,
 * with `overscan` dropped from `endRow` and the identical degrade for a grid
 * that cannot virtualize (`rowHeight` ≤ 0 / an empty set), so the two never
 * disagree about what the viewer can see.
 *
 * The restore seam needs it because "restore to the LAST VISIBLE row" is a
 * promise about the VIEWPORT, not about the DOM: clamping the landing here keeps
 * a below-band restore from focusing an off-screen overscan row, which
 * `focus()` would then scroll into view — a viewport jump the viewer never asked
 * for (phlix-ui__design::S-design-005 review r2, minor).
 */
export declare function visibleEndIndexForWindow(input: WindowInput): number;
/**
 * Input to {@link restoreIndexForWindow}: the absolute item index that holds
 * focus and the item band a windowed render is about to show.
 */
export interface FocusRestoreInput {
    /** The absolute index that holds (or held) focus inside the grid, or null
     *  when the grid does not hold focus. */
    focusIndex: number | null;
    /** First rendered item index (inclusive) of the NEW window. */
    startIndex: number;
    /** Last rendered item index (exclusive) of the NEW window. */
    endIndex: number;
    /**
     * Optional exclusive item index of the last ON-SCREEN item of the new window —
     * {@link visibleEndIndexForWindow}. It only ever moves the below-band landing
     * UP (never past `endIndex - 1`, never out of the band) and is ignored when
     * absent or non-finite, so a caller that has no viewport measurement keeps the
     * band-edge behaviour it already had.
     */
    visibleEndIndex?: number;
}
/**
 * Clamp a focused item index into a rendered window band — the
 * restore-to-last-visible seam (ui-design-005, phlix-ui__design::S-design-005).
 *
 * {@link computeWindow} decides which rows exist in the DOM: everything outside
 * the band is unmounted. A scroll jump that slides the window past the row
 * holding focus therefore destroys the focused element out from under the
 * viewer — on a TV the D-pad then presses arrow keys into `<body>` and the
 * session is dead until focus is found again by luck. The component-side cure
 * needs a verdict it can reach OUTSIDE the DOM, and that verdict is this
 * function: given the index that held focus and the band the window has landed
 * on, where must focus go so it stays inside the grid?
 *
 * - No focus (`null`, or a non-finite index) returns `null`: a session that
 *   never stood on a card is not adopted by the grid.
 * - An empty band (`endIndex <= startIndex`, nothing rendered to restore into)
 *   returns `null`.
 * - A band that still CONTAINS the index returns it unchanged — the row
 *   survived the move and the caller must not touch focus.
 * - Focus scrolled out ABOVE the band lands on `startIndex` (the first row the
 *   new window renders); focus scrolled out BELOW lands on the last row of the
 *   band that is actually ON SCREEN — `min(visibleEndIndex, endIndex) - 1`, the
 *   neighbour nearest the one being destroyed. Without a `visibleEndIndex` the
 *   whole band is taken as visible and the landing is `endIndex - 1`. That is
 *   what makes a downward edge-step and an upward jump symmetric instead of one
 *   of them teleporting the viewer across the viewport, and why the fold is
 *   supplied when the caller knows it: `endIndex` reaches `overscan` rows past
 *   the fold, and focusing one of those makes the browser scroll the viewport
 *   down to a row the viewer could not see (r2 minor).
 */
export declare function restoreIndexForWindow(input: FocusRestoreInput): number | null;
/**
 * Radius (items on each side of the active index) of the sliding strip window
 * {@link computeStripWindow} produces — `STRIP_WINDOW_RADIUS` kept as an
 * exported constant so the consumer (PhotoSlideshowPage) and its test pins
 * quote one number, the same way the grid geometry constants are consumed.
 *
 * 30 per side is the sizing the finding (phlix-ui-pages-007) proposed: at the
 * strip's 60px + gap thumbnails a window of 61 covers a 1080p screen's worth
 * of reachable-by-eye neighbours while bounding the mounted DOM at ≤ 61
 * button+img nodes no matter how many slides the show carries (server ceiling:
 * 10,000).
 */
export declare const STRIP_WINDOW_RADIUS = 30;
export interface StripWindowInput {
    /** Active item index (non-finite / out-of-range input clamps into the set). */
    index: number;
    /** Total item count. */
    itemCount: number;
    /** Items kept rendered on each side of the active index. */
    radius: number;
}
export interface StripWindowResult {
    /** First rendered item index (inclusive). */
    startIndex: number;
    /** Last rendered item index (exclusive). */
    endIndex: number;
}
/**
 * Bounded window over a 1-D list centered on the active index (S-ui-pages-30 /
 * phlix-ui-pages-007).
 *
 * The strip counterpart to {@link computeWindow}: that one windows a vertical
 * pixel-scrolled grid (its input is a `scrollTop`); a slideshow thumbnail strip
 * is driven by the active INDEX, not a scroll offset, and jsdom gives it no
 * measurable geometry at all. So this stays a second, simpler pure helper on
 * the same single-source rule — the component renders what this returns and
 * nothing else.
 *
 * The window is a FIXED size `min(itemCount, 2 * radius + 1)`: centered on the
 * active index whenever it fits, flush to the head or tail at the edges (it
 * never shifts mid-strip just because the set ends), and equals the whole set
 * when the set is smaller than the window. Slides with `index`, so the DOM
 * never grows with the collection.
 *
 * Degenerate inputs are clamped, never thrown: `itemCount <= 0` yields the
 * empty window; `index` NaN / negative / past the end clamps into range (the
 * page can transiently hold an index from a shrinking refetched set — a
 * runaway window past the tail would render empty thumbnails and orphan the
 * active slide); a NaN / negative `radius` clamps to 0, which yields the
 * honest one-item window on the active index.
 */
export declare function computeStripWindow(input: StripWindowInput): StripWindowResult;
/**
 * Geometry of one photo-grid family, transcribed from the page's own CSS.
 *
 * {@link computeWindow} already owns the band arithmetic, but it consumes
 * MEASURED pixels and a page cannot measure anything under jsdom (nor before
 * its first layout pass in a browser). `MediaGrid` answers that by not
 * virtualizing until a width arrives (`MediaGrid.vue`: "Virtualize only once we
 * have real measurements; otherwise render everything") — the right call for a
 * media library, whose count is bounded by the page's own paging, and the wrong
 * one for an album, which ships up to 10 000 photos in ONE payload
 * (ui-pages-010) and must therefore stay bounded with no geometry at all.
 *
 * So the photo band carries a documented fallback width — the page's own CSS
 * `max-width` — and resolves a real band from it whenever measurement is
 * absent. The DOM is then bounded on every host and every tick, which is what
 * makes the acceptance pin ("10k-photo fixture mounts ≤200 buttons") provable
 * in jsdom rather than only observable in Chrome.
 */
export interface PhotoGridGeometry {
    /** The `repeat(auto-fill, minmax(Npx, 1fr))` track — the minimum card width. */
    cardMin: number;
    /** The grid's CSS `gap`, in px (both photo grids set one value for both axes). */
    gap: number;
    /** Cover height as a multiple of the card width: 1 for a square thumbnail, 0.75 for a 4/3 cover. */
    coverRatio: number;
    /** The fixed text block under the cover, in px (its padding + its rem-valued lines at a 16px root). */
    infoHeight: number;
    /** Width to model when the container cannot be measured — the page's CSS `max-width`. */
    fallbackWidth: number;
    /** Rows kept rendered above and below the visible band. */
    overscan: number;
}
/**
 * `.photo-grid` (PhotoAlbumPage): `minmax(220px, 1fr)` tracks, a `var(--space-4)`
 * gap, a `aspect-ratio: 1` thumbnail and a `.photo-info` block of
 * `var(--space-3)` padding (12 + 12) over one `var(--text-sm)` line
 * (13px × `--leading-normal` 1.55 = 20.15) = 44px. The page box is
 * `max-width: 1600px`.
 *
 * 3 rows of overscan is generous against the slideshow strip's 30 ITEMS
 * ({@link STRIP_WINDOW_RADIUS}): a photo card is ~300px tall, so 3 rows is
 * ~900px of ready pixels on each side — more than a TV page-scroll flick.
 */
export declare const PHOTO_GRID_GEOMETRY: PhotoGridGeometry;
/**
 * `.albums-grid` (PhotoAlbumsPage): `minmax(280px, 1fr)` tracks, a
 * `var(--space-5)` gap, a `aspect-ratio: 4 / 3` cover and an `.album-info` block
 * of `var(--space-4)` padding (16 + 16), a `var(--space-1)` gap (4) and two
 * lines — `var(--text-base)` (15 × 1.55 = 23.25) and `var(--text-sm)`
 * (13 × 1.55 = 20.15) = 79px. The page box is `max-width: 1400px`.
 */
export declare const ALBUM_GRID_GEOMETRY: PhotoGridGeometry;
export interface PhotoBandInput extends Partial<PhotoGridGeometry> {
    /** Grid top scrolled above the viewport top (≥ 0). */
    scrollTop: number;
    /** Visible viewport height (px). */
    viewportHeight: number;
    /** Measured grid width in px; ≤ 0 (jsdom, pre-first-layout) falls back to `fallbackWidth`. */
    containerWidth: number;
    /** Total item count. */
    itemCount: number;
}
export interface PhotoBandResult extends WindowResult {
    /** The resolved auto-fill column count (the same number the CSS tracks produce). */
    columns: number;
    /** The resolved row pitch including the row gap — the unit `padTop`/`totalHeight` are counted in. */
    rowHeight: number;
}
/**
 * The bounded render band over a photo/album grid, from either measured or
 * fallback geometry (phlix-ui__pages::S-pages-009, findings ui-pages-010/025).
 *
 * Pure composition: resolve the column count and the row pitch the page's CSS
 * will actually produce, then hand them to {@link computeWindow}, which owns
 * the band + overscan itself. Nothing here re-implements that arithmetic, so
 * the photo band and the media grid can never disagree about what a window is.
 *
 * `rowHeight` is always positive for a non-empty set (a fallback width is
 * supplied), so the {@link computeWindow} "cannot virtualize" degrade — which
 * returns the FULL item range — is unreachable for these pages. That is the
 * point: the unbounded mount is the defect being cured.
 */
export declare function computePhotoBand(input: PhotoBandInput): PhotoBandResult;
/**
 * Height (px) of one `.album-group`'s HEADER BLOCK on PhotoAlbumsPage: the
 * `.group-label` h2 (`var(--text-lg)` 20px × `--leading-normal` 1.55 = 31,
 * + `var(--space-2)` padding-bottom 8 + the 1px bottom border = 40) plus the
 * section's own `var(--space-4)` flex gap to the grid (16) = 56. Pinned by
 * literal like every other geometry number here; it only has to be within an
 * overscan row of the truth — the value sizes the SCROLL MODEL, and the band
 * it feeds is generous by `overscan` rows on each side.
 */
export declare const ALBUM_GROUP_HEADER_HEIGHT = 56;
/** Vertical gap (px) between two `.album-group` sections — the
 *  `.albums-content` flex gap (`var(--space-8)` = 32). */
export declare const ALBUM_GROUP_SEPARATOR = 32;
/**
 * Viewport height (px) a photo band assumes when the host has not measured one
 * yet (first frame, or jsdom, which reports no layout at all). 768 is the
 * conservative TV-class viewport the strip/grid sizing work has used as its
 * reference since phlix-ui-pages-007. This is NOT a "render everything"
 * degrade: the grouped band needs a POSITIVE range or a small library's tail
 * groups would be skipped by a zero-height viewport — with a real fallback the
 * band still bounds the DOM (≤ a few hundred cards at the 10k ceiling) while
 * any library that FITS the page renders whole, in plain flow.
 */
export declare const PHOTO_FALLBACK_VIEWPORT = 768;
export interface GroupedBandInput {
    /** Document scroll offset (px, ≥ 0). */
    scrollTop: number;
    /** Visible viewport height (px). */
    viewportHeight: number;
    /** Item count of each group, in render order. */
    groupSizes: number[];
    /** Cards per grid row — the SAME number `computePhotoBand` resolves at this width. */
    columns: number;
    /** Grid row pitch incl. gap — `computePhotoBand(...).rowHeight` at this width. */
    rowHeight: number;
    /** Header block height of one group (incl. its gap down to the grid). */
    headerHeight: number;
    /** Gap between two group sections. */
    separator: number;
    /** Extra grid rows kept rendered above and below the visible band. */
    overscan: number;
}
export interface GroupedBandGroup {
    /** Index into `groupSizes` (the page renders its own group at this index). */
    groupIndex: number;
    /** Modeled document-space top of this section — where an absolute host parks it. */
    top: number;
    /** First rendered item index of this group (inclusive). */
    startIndex: number;
    /** Last rendered item index of this group (exclusive). */
    endIndex: number;
    /** Offset of the rendered rows inside the group's reserved grid height. */
    padTop: number;
    /** Full reserved height of the group's grid (rows × rowHeight). */
    gridHeight: number;
}
export interface GroupedBandResult {
    /** The groups intersecting the band, in order. Everything else is height, not DOM. */
    groups: GroupedBandGroup[];
    /** Total content height incl. separators (the scroll model the sizer reserves). */
    totalHeight: number;
}
/**
 * The bounded band over a GROUPED grid — one photo album per month, each group
 * header interfixed between card rows (phlix-ui__pages::S-pages-009, finding
 * ui-pages-025: PhotoAlbumsPage grows the focus registry linearly with the
 * library, and the spatial-nav engine re-measures the WHOLE registry per
 * keypress).
 *
 * Per-group windowing alone does NOT cure this: a group entirely below the
 * fold still mounts its head band, so a library of many small groups mounts
 * every group anyway (the first draft of this page proved it against its own
 * registry pin — 10,000 cards with 834 twelve-album months). The band has to
 * be GLOBAL: groups outside it render nothing at all and are replaced by the
 * exact height they would have occupied.
 *
 * The model is two row kinds — a fixed header block and grid rows of
 * `rowHeight` — so the section tops are cumulative sums, searched by binary
 * descent (they ascend with the index) and walked only across the rendered
 * span: O(log n + band), never O(n) per scroll tick. Each intersecting group's
 * own row window is the SAME {@link computeWindow} the ungrouped grids use,
 * fed the group-local scroll offset — so band + overscan arithmetic stays in
 * one place.
 *
 * TOPS ARE MODELED, NEVER MEASURED — the same law MediaGrid's LABEL_HEIGHT
 * lives by (a transcription of the page's own CSS, literal-pinned by tests so a
 * restyle reds the test instead of silently mis-banding): a group outside the
 * band has no DOM to measure, so measured tops are impossible exactly where the
 * model is needed. Width (hence columns and pitch) IS measured when a host can
 * measure it; only the fixed header/separator heights are transcribed.
 */
export declare function computeGroupedBand(input: GroupedBandInput): GroupedBandResult;
