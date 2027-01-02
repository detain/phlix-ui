<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * MediaGrid (R2.2) — virtualized poster grid for the Browse surface.
 *
 * Ports the locked R0 art direction (`src/dev/mockups/browse-grid.html`): an
 * auto-fit poster grid whose column count is driven by the user's `cardSize`
 * preference, with a 2:3 rhythm and the Nocturne gaps.
 *
 * Virtualization: only the rows intersecting the viewport (plus an overscan
 * band) are ever in the DOM, so a library of thousands of items stays at 60fps.
 * The windowing arithmetic lives in `./virtual-grid.ts` (pure, unit-tested);
 * this component only measures (guarded — jsdom has no layout) and renders the
 * selected slice, offsetting it with a `translateY` spacer inside a full-height
 * sizer so the native scrollbar stays accurate.
 *
 * D-pad focus: because the window UNMOUNTS rows, a scroll jump (or a D-pad
 * edge step the browser answered by scrolling) used to destroy the focused
 * card and drop `document.activeElement` to `<body>` — every later remote
 * press then went nowhere (phlix-ui__design::S-design-005). The grid now
 * tracks `focusIndex`, exposes it, and on every window move restores focus to
 * the surviving row nearest the lost one (`restoreIndexForWindow` in
 * `./virtual-grid.ts`), so activeElement stays inside the grid.
 *
 * When measurement is unavailable (SSR / jsdom / zero-width container) it
 * degrades gracefully to rendering every item — virtualization is a pure
 * progressive enhancement.
 *
 * Infinite scroll: an `IntersectionObserver` sentinel near the end emits
 * `load-more`; a "back to top" affordance appears once scrolled well past the
 * fold. Skeleton rows on the initial load match the final layout (no shift).
 * A FAILED append (loadingMore true→false with no items delivered while hasMore
 * still claims more) DISARMS the seam until the user scrolls, the loaded set
 * changes, or the hasMore claim moves — the bare flag flip never re-fires it
 * (`createLoadMoreLimiter` in `./virtual-grid.ts`, phlix-ui-design-020). The
 * same verdict now ALSO surfaces to the user (phlix-ui__design::S-design-016):
 * silence made a failed page indistinguishable from "nothing more to load",
 * so a latched failure renders a RETRY row whose click re-arms the seam
 * (explicit user intent — the same door `noteScroll` opens) and re-emits
 * `load-more` for the page that failed.
 * `paused` prop is the host's throttle over this seam: it blocks BOTH emitters
 * AND lands the `.paused` class on the skeleton grid where the scoped CSS
 * freezes the shimmer — a prop because scoped hashing makes an externally
 * injected class structurally impossible (phlix-ui-design-019).
 */
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick } from 'vue';
import type { MediaItem } from '../types/media-item';
import MediaCard from './MediaCard.vue';
import Icon from './Icon.vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useMessages } from '../composables/useMessages';
import {
  COL_GAP,
  REM_BASIS_PX,
  computeCardWidth,
  computeColumns,
  computeRowHeight,
  computeWindow,
  createLoadMoreLimiter,
  effectiveItemCount,
  fixedRowContentHeight,
  labelHeightForRootFontSize,
  restoreIndexForWindow,
  shouldLoadMore,
  visibleEndIndexForWindow,
} from './virtual-grid';

const props = withDefaults(
  defineProps<{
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
  }>(),
  { loading: false, loadingMore: false, hasMore: false, paused: false, skeletonCount: 18, overscan: 2, canMatch: false },
);

const emit = defineEmits<{
  (e: 'load-more'): void;
  /** The absolute index window now in view (incl. overscan). The host loads any
   *  pages covering it — this is what fills the pre-sized grid after an A-Z jump,
   *  where `load-more` (append-at-end) can't reach the jumped-to offset. */
  (e: 'need-range', startIndex: number, endIndex: number): void;
  (e: 'play', item: MediaItem): void;
  (e: 'watchlist', item: MediaItem): void;
  (e: 'info', item: MediaItem): void;
  (e: 'match', item: MediaItem): void;
  (e: 'mark-watched', item: MediaItem): void;
  (e: 'refresh', item: MediaItem): void;
  (e: 'choose-poster', item: MediaItem): void;
  (e: 'remove', item: MediaItem): void;
  /** Admin ⋯-menu "Edit metadata" — host opens the metadata-match modal. */
  (e: 'edit-metadata', item: MediaItem): void;
  /** Admin ⋯-menu "Explore item data" — host opens the read-only inspector. */
  (e: 'explore-data', item: MediaItem): void;
}>();

defineSlots<{
  /** Override the per-item card. Receives the item + its absolute index. */
  card?: (props: { item: MediaItem; index: number }) => unknown;
  /** Replace the empty state. */
  empty?: () => unknown;
}>();

const prefs = usePreferencesStore();
const { t } = useMessages();
const cardSize = computed(() => props.cardSize ?? prefs.cardSize ?? 200);

const sizerEl = ref<HTMLElement | null>(null);
const sentinelEl = ref<HTMLElement | null>(null);

// --- measurement (all guarded; stays at defaults under jsdom/SSR) ---
const containerWidth = ref(0);
const viewportHeight = ref(0);
const scrollTop = ref(0); // grid-top scrolled above viewport top (≥ 0)
/**
 * The viewer's actual root font size (px) — the second input the poster grid's row
 * height depends on (S69 review r2, finding 2a). `.media-card__caption` is entirely
 * rem-valued, so at a 20px root it is ~64px tall against an assumed 56 and every row
 * under-reserves; `labelHeightForRootFontSize()` corrects for that. Read in
 * `measure()` (mount + ResizeObserver only, never per scroll tick) and defaulted to
 * the 16px basis so jsdom/SSR keep the documented arithmetic exactly.
 *
 * ⚠ HOW LIVE THIS ACTUALLY IS (S69 review r3, LOW-2): it is refreshed only when
 * `measure()` runs, i.e. on mount, on `window.resize`, and when the OBSERVED BOX
 * (`.media-grid-sizer`) changes size. A root font-size change is not itself a resize
 * of that box — inside the app shell it happens to become one, because
 * `.shell__main`'s padding is rem-valued (`AppLayout.vue`, `padding: var(--space-6)
 * var(--space-5)`), so the grid's content width moves ~10px per 4px of root and the
 * ResizeObserver delivers (measured in Chrome: 1 delivery for a 16→20px root change,
 * versus 0 with the same tree px-padded). `MediaGrid` is a PUBLIC export, though, so a
 * consumer that mounts it in a root-font-size-independent container AND offers a
 * font-size control keeps the previous `labelHeight` until the next genuine resize.
 * Not a regression — the pre-fix constant was wrong at every non-16px root,
 * permanently — and a fresh load always reads the right value on mount. The durable
 * fix is the same one the gap half already names: measure the caption (and the gap)
 * once at mount and feed the measurement in, rather than deriving both from the root.
 */
const rootFontSize = ref(REM_BASIS_PX);

/**
 * The `[data-tv]` type-ramp factor (phlix-ui-design-006) — the SECOND axis the
 * caption's height rides. `src/tokens/tv.css` scales every `--text-*` token by
 * `var(--tv-type-scale)` (1.3), so a TV caption's TEXT grows ~11.4px while the
 * root font size stays a perfectly ordinary 16px, and the root-only math
 * under-reserved ≈7.5px/row. Read from the document root next to the font size
 * (the flag lives on `<html>`, so a global read is the right one); unset — every
 * non-TV viewer, and jsdom, which does not cascade a stylesheet-declared custom
 * property — keeps 1, i.e. the pre-existing arithmetic byte-identically. Same
 * liveness bound as `rootFontSize`: refreshed on `measure()`, not per scroll tick.
 */
const tvTypeScale = ref(1);

/**
 * Cached offset of the sizer element's top edge from the document top (px).
 * Invalidated by the ResizeObserver (layout changes) and recomputed in measure().
 * Using this instead of getBoundingClientRect() per scroll tick eliminates a
 * forced layout read on every scroll event — critical on low-end devices.
 */
let sizerTop = 0;

// Throttle scroll measurements to avoid measuring on every scroll tick
// (scroll can fire hundreds of times per second). We use a timestamp check
// rather than rAF because Firefox aggressively throttles rAF during
// scrolling, causing the window position to "freeze" visually.
let lastScrollMeasureTime = 0;
const SCROLL_MEASURE_THROTTLE_MS = 16;

function measure(): void {
  const el = sizerEl.value;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 0;
  if (vh > 0) viewportHeight.value = vh;
  // getBoundingClientRect is only called here (on mount and ResizeObserver),
  // NOT on every scroll tick — scrollTop is derived from window.scrollY instead.
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0) containerWidth.value = rect.width;
    sizerTop = typeof window !== 'undefined' ? window.scrollY + rect.top : 0;
  }
  // One computed-style read per measure (mount + layout change), not per scroll
  // tick. jsdom reports `"medium"` → NaN → the 16px basis is kept. Note this is as
  // live as the OBSERVED BOX, not as live as the root font size itself — see the
  // `rootFontSize` docblock for the one downstream shape where that differs.
  if (
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    typeof window.getComputedStyle === 'function'
  ) {
    const cs = window.getComputedStyle(document.documentElement);
    const px = Number.parseFloat(cs.fontSize);
    if (Number.isFinite(px) && px > 0) rootFontSize.value = px;
    // phlix-ui-design-006 — the [data-tv] type ramp on the SAME axis-less read:
    // an unset custom property (every non-TV viewer; a browser without the
    // token) yields NaN and the ref stays 1, i.e. the pre-fix arithmetic.
    const scale = Number.parseFloat(cs.getPropertyValue('--tv-type-scale'));
    tvTypeScale.value = Number.isFinite(scale) && scale > 0 ? scale : 1;
  }
}

/**
 * Scroll handler: reads window.scrollY directly (no getBoundingClientRect).
 * sizerTop is cached and updated only by measure() (ResizeObserver fires on
 * layout changes, keeping the cache valid for the scroll-driven case).
 * measure() is NOT called here — containerWidth/viewportHeight are stable
 * after layout and are updated by the ResizeObserver on any size change.
 */
function throttledMeasure(): void {
  const now = performance.now();
  if (now - lastScrollMeasureTime >= SCROLL_MEASURE_THROTTLE_MS) {
    lastScrollMeasureTime = now;
    // scrollTop derived from cached sizerTop — no layout read needed.
    const nextScrollTop =
      typeof window !== 'undefined' ? Math.max(0, window.scrollY - sizerTop) : 0;
    if (nextScrollTop !== scrollTop.value) {
      scrollTop.value = nextScrollTop;
      // GENUINE viewport movement is the explicit-user-input door of the
      // load-more re-arm law (phlix-ui-design-020): a latched seam re-arms
      // here — and only here, never on the bare loadingMore flag flip.
      loadMoreLimiter.noteScroll();
    }
  }
}

// rAF-coalesced scroll/resize so we measure at most once per frame.
let frame: number | ReturnType<typeof setTimeout> = 0;
function scheduleMeasure(): void {
  if (frame) return;
  const raf: (cb: FrameRequestCallback) => number | ReturnType<typeof setTimeout> =
    typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (cb) => setTimeout(() => cb(0), 16);
  frame = raf(() => {
    frame = 0;
    measure();
  });
}

// --- derived layout ---
/**
 * Guards visibleItems recompute: only re-slice when the window band or the source
 * `items` array actually change. Uses a plain closure variable (not reactive) to
 * avoid vue/no-side-effects in computed. Each component instance gets its own
 * closure, so no cross-instance pollution.
 *
 * `source` is part of the cache key (S35): on-demand paging fills skeleton slots
 * WITHOUT moving the scroll window, and keying only on start/end would then keep
 * returning the previously-cached slice — still holding `null` for the just-loaded
 * indices, so those posters stayed stuck as skeletons until a scroll shifted the
 * band and incidentally busted the cache.
 *
 * `band` joins the key because the shape of a fill changed underneath this guard
 * (phlix-ui__shell::S-shell-018): `useMediaStore.placePage` now writes the page
 * into the EXISTING array instead of replacing it, precisely so a 5 000-slot
 * library stops paying an O(total) copy per 24-row page. Array identity therefore
 * never moves on a fill, and `source === source` alone would keep every cached
 * window stale forever. `band` is the snapshot of exactly the source entries this
 * window read, so the comparison costs O(visible rows) — the same order as the
 * re-slice it avoids — and a pure scroll tick (same band, same values) still skips
 * the work.
 */
type WindowCache = {
  startIndex: number;
  endIndex: number;
  source: readonly (MediaItem | undefined)[];
  /** The source values behind [startIndex, endIndex) at cache time. */
  band: readonly (MediaItem | undefined)[];
  items: { item: MediaItem | null; index: number }[];
};
let windowCache: WindowCache | null = null;

/** A caller-forced count wins over the measured auto-fit one (see the prop). */
const forcedColumns = computed(() => {
  const n = props.columns;
  return typeof n === 'number' && Number.isFinite(n) && n >= 1 ? Math.trunc(n) : null;
});
/** A caller-forced row height wins over the poster-derived one (see the prop). */
const forcedRowHeight = computed(() => {
  const h = props.rowHeight;
  return typeof h === 'number' && Number.isFinite(h) && h > 0 ? h : null;
});
/** True while the rows are a caller-pinned fixed height (non-poster renderer). */
const fixedRows = computed(() => forcedRowHeight.value !== null);

// Named `effective*` (like `effectiveCount` below) rather than `columns`/`rowHeight`
// so they never shadow the same-named props above.
const effectiveColumns = computed(
  () => forcedColumns.value ?? computeColumns(containerWidth.value, cardSize.value, COL_GAP),
);
const effectiveRowHeight = computed(
  () =>
    forcedRowHeight.value ??
    computeRowHeight(
      computeCardWidth(containerWidth.value, effectiveColumns.value, COL_GAP),
      // The caption block is rem-valued, so its height follows the root font size
      // even though the gap above it no longer does (S69 review r2, finding 2a) —
      // and its TEXT lines additionally ride the [data-tv] type ramp, which leaves
      // the root alone entirely (phlix-ui-design-006).
      labelHeightForRootFontSize(rootFontSize.value, tvTypeScale.value),
    ),
);

/** Virtualize only once we have real measurements; otherwise render everything. */
const virtualized = computed(() => containerWidth.value > 0 && effectiveRowHeight.value > 0);

/** Sizing count: the server `total` when known (so the page is its final length
 *  up front), else the loaded count. */
const effectiveCount = computed(() => effectiveItemCount(props.items.length, props.total));

/**
 * The one window input: {@link computeWindow} and the focus-restore seam below
 * both read it, so the fold the restore clamps to can never be computed from
 * different numbers than the band it is clamping into.
 */
const windowInput = computed(() => ({
  scrollTop: scrollTop.value,
  viewportHeight: viewportHeight.value,
  rowHeight: effectiveRowHeight.value,
  columns: effectiveColumns.value,
  itemCount: effectiveCount.value,
  overscan: props.overscan,
}));

const windowResult = computed(() => computeWindow(windowInput.value));

/**
 * The card window: entries past the loaded set are skeleton slots (`item:
 * null`). The non-virtualized branch yields real items; the boundary type is
 * stated ONCE as an annotation instead of cast per entry (design-040).
 *
 * `item ?? null` is the guard this window owes the sparse buffer (finding
 * ui-shell-019, shipped by S-shell-018): a `MediaItem[]` prop typed every
 * unloaded slot as a card, and the non-virtualized branch iterates the WHOLE
 * buffer — `map` visits a hole too, calling its callback with `undefined`
 * there — so before this guard a hole reached `MediaCard`'s `item` prop as a
 * phantom `undefined` the types swore was a card. Now the skeleton is
 * explicit on both branches.
 */
const visibleItems = computed<{ item: MediaItem | null; index: number }[]>(() => {
  if (!virtualized.value) {
    return props.items.map((item, index) => ({ item: item ?? null, index }));
  }
  // Read `items` up-front so the computed ALWAYS tracks it as a reactive
  // dependency — even on a cache hit. Without this read the cache-hit early
  // return never touches `props.items`, so a later on-demand fill (a new array)
  // would not invalidate the computed and the freshly-loaded posters would stay
  // skeletons until a scroll happened to change the window band (S35).
  const source = props.items;
  const { startIndex, endIndex } = windowResult.value;
  // Gating: skip recompute when neither the window band NOR the values behind it
  // moved. The scrollTop ref updates on every tick, but startIndex/endIndex only
  // change when the row band actually shifts, and the band values only change when
  // a page is placed — so a pure scroll tick still avoids re-slicing. `source`
  // identity is checked first as the cheap pre-filter it is (a host swapping the
  // whole array busts the cache without walking the band); it can no longer catch a
  // fill on its own, since placePage mutates in place (see the WindowCache note).
  if (
    windowCache &&
    windowCache.startIndex === startIndex &&
    windowCache.endIndex === endIndex &&
    windowCache.source === source &&
    bandUnchanged(windowCache.band, source, startIndex, endIndex)
  ) {
    return windowCache.items;
  }
  const out: { item: MediaItem | null; index: number }[] = [];
  const band: (MediaItem | undefined)[] = [];
  // Indices past the loaded set render as skeletons (pre-sized grid); they fill
  // in once on-demand paging fetches them.
  for (let i = startIndex; i < endIndex; i++) {
    const item = source[i];
    band.push(item);
    out.push({ item: item ?? null, index: i });
  }
  windowCache = { startIndex, endIndex, source, band, items: out };
  return out;
});

/**
 * True when every source entry behind [from, to) is the value cached in `band`.
 * Identity-compares (the store hands back the same object per row), so it costs a
 * pointer check per visible row and nothing else. A short `source` (the buffer
 * has not grown to `to` yet) reads `undefined` on both sides of each pair, which
 * compares equal — the band is skeleton, exactly as cached.
 */
function bandUnchanged(
  band: readonly (MediaItem | undefined)[],
  source: readonly (MediaItem | undefined)[],
  from: number,
  to: number,
): boolean {
  for (let i = from; i < to; i++) {
    if (band[i - from] !== source[i]) return false;
  }
  return true;
}

// --- D-pad focus across window moves (phlix-ui__design::S-design-005) ---
/**
 * ui-design-005: rows outside the {@link computeWindow} band are unmounted,
 * and this component used to contain ZERO focus handling — an edge D-pad step
 * or any programmatic jump (the A-Z rail's `scrollToIndex`) destroyed the
 * focused element and `document.activeElement` fell to `<body>`, so the remote
 * pressed arrows into nothing until the viewer re-entered by luck. The seam is
 * three parts, all local to this component:
 *
 *  1. `focusIndex` — the absolute index of the card inside THIS grid that
 *     holds focus, fed by `focusin` and cleared when focus truly leaves the
 *     grid. Exposed so a host (and the viewer's session) can read where the
 *     D-pad stands.
 *  2. When the rendered band slides such that `focusIndex` is no longer in it,
 *     the pure verdict {@link restoreIndexForWindow} names the surviving row
 *     nearest the lost one — the band's first row when focus went out above,
 *     the LAST VISIBLE row when it went out below — and focus moves there
 *     after the patch. "Visible" is literal: the landing is clamped to
 *     {@link visibleEndIndexForWindow}, not to the rendered band's end, which
 *     reaches `overscan` rows past the fold and would otherwise be an off-screen
 *     row the browser then scrolls to. This is what makes `scrollToIndex` safe:
 *     a far jump still unmounts the row the viewer stood on (that is
 *     virtualization working), but it can no longer do so SILENTLY — the jump
 *     lands the viewer on the destination window's edge row instead of on
 *     `<body>`.
 *  3. A destination whose edge row is still a skeleton (random-access paging
 *     has not delivered it yet) keeps the restore PENDING; the fill watcher
 *     completes it the moment a real card exists at that index, so a jump into
 *     unfetched territory still ends with focus inside the grid.
 */
const rootEl = ref<HTMLElement | null>(null);
/** The rendered cell container — the element whose children ARE the card window. */
const gridEl = ref<HTMLElement | null>(null);
const focusIndex = ref<number | null>(null);
/** Index awaiting a focus landing because its card is not rendered/focusable yet. */
let pendingFocusRestore: number | null = null;

/**
 * The grid index a focus event's target belongs to, or null.
 *
 * Two sources, in that order:
 *
 *  1. The `data-grid-index` marker MediaGrid binds on its OWN rendered output —
 *     the default `MediaCard` and the skeleton slot.
 *  2. POSITION, for a host that owns the card. A host filling `#card` replaces
 *     the default content wholesale, and the slot gives it no attribute to bind
 *     (review r2, major: with the marker as the only index source the seam was
 *     inert on `LibraryPage` — the one production surface that calls
 *     `scrollToIndex` — so the finding it is supposed to cure stayed live there).
 *     The slot renders one cell per {@link visibleItems} entry into the grid
 *     container, so the cell's position among that container's children is the
 *     entry, and the entry carries the absolute index. Deriving it here keeps the
 *     seam host-agnostic instead of making every host remember an attribute.
 *
 * A host whose slot renders more than one root element per item desynchronises
 * (2) — the same assumption the grid's own CSS layout already makes.
 */
function gridIndexOf(node: EventTarget | null): number | null {
  const el = node instanceof Element ? node : null;
  if (!el) return null;
  const holder = el.closest('[data-grid-index]');
  if (holder) {
    const n = Number.parseInt(holder.getAttribute('data-grid-index') ?? '', 10);
    if (Number.isFinite(n)) return n;
  }
  const grid = gridEl.value;
  if (!grid || !grid.contains(el)) return null;
  let cell: Element | null = el;
  while (cell && cell.parentElement !== grid) cell = cell.parentElement;
  if (!cell) return null;
  const pos = Array.from(grid.children).indexOf(cell);
  return pos >= 0 ? (visibleItems.value[pos]?.index ?? null) : null;
}

function onGridFocusIn(e: FocusEvent): void {
  const idx = gridIndexOf(e.target);
  if (idx === null) return;
  focusIndex.value = idx;
  // The viewer moved focus themselves — a queued skeleton restore is stale
  // the moment a real focus lands anywhere in the grid.
  pendingFocusRestore = null;
}

function onGridFocusOut(e: FocusEvent): void {
  // Clear ONLY when focus truly LEFT the grid: link → action button inside one
  // card (or card → card) keeps the viewer's position. The unmount case
  // arrives here with a null relatedTarget; the band watcher's restore
  // re-focuses afterwards and `focusin` re-arms `focusIndex`.
  const next = e.relatedTarget as Element | null;
  if (next && rootEl.value?.contains(next)) return;
  focusIndex.value = null;
  // A move to a KNOWN destination outside the grid retires a queued landing: the
  // viewer is somewhere now, so the grid has no claim left on their position.
  // (A null `relatedTarget` is the unmount case — nothing went anywhere — and
  // part 3 of the seam must keep its request armed.)
  if (next) pendingFocusRestore = null;
}

/**
 * Any focus that lands OUTSIDE this grid ends the grid's claim on the viewer's
 * position (review r2, minor: a restore pending against a skeleton used to fire
 * on delivery no matter where the viewer had got to, stealing focus out from
 * under them). This has to watch the DOCUMENT, not the root: once the band has
 * unmounted the focused row, `activeElement` is `<body>` and the viewer moving to
 * the sidebar fires no focusout HERE at all — only a focusin over there, and the
 * detached card cannot report its own departure either. So both halves of the
 * claim are retired from this one listener: the queued landing, and the stale
 * `focusIndex` a later band slide would otherwise restore from.
 *
 * The law is the one this step's own round-1 test states: once the grid no longer
 * holds the viewer's position it must stop claiming it.
 */
function onDocumentFocusIn(e: Event): void {
  const root = rootEl.value;
  if (!root) return;
  const target = e.target instanceof Node ? e.target : null;
  if (target && root.contains(target)) return;
  pendingFocusRestore = null;
  focusIndex.value = null;
}

const FOCUSABLE_SELECTOR = 'a[href], button, [tabindex]:not([tabindex="-1"])';

/**
 * The rendered cell holding absolute `index` — marker first (MediaGrid's own
 * default card and skeleton slots), then position for a host-owned `#card`.
 * The inverse of {@link gridIndexOf}; both must agree or a restore lands on the
 * row it just read focus from.
 */
function cellForIndex(index: number): HTMLElement | null {
  const grid = gridEl.value;
  const marked = grid?.querySelector<HTMLElement>(`[data-grid-index="${index}"]`);
  if (marked) return marked;
  if (!grid) return null;
  const pos = visibleItems.value.findIndex((entry) => entry.index === index);
  return pos >= 0 ? (Array.from(grid.children)[pos] as HTMLElement | undefined) ?? null : null;
}

/**
 * Focus the card at `index` — its first focusable control. False when the slot
 * is not rendered at all or is still a skeleton placeholder (nothing focusable
 * mounts there YET — part 3 of the seam keeps the request pending).
 *
 * `preventScroll` because the landing must not move the viewport: the row the
 * seam picks is inside the fold the viewer is looking at, and if it ever is not,
 * yanking the screen is worse than a focus the viewer can see at the edge.
 */
function focusCardAt(index: number): boolean {
  const holder = cellForIndex(index);
  if (!holder) return false;
  const target =
    holder.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ??
    (holder.matches(FOCUSABLE_SELECTOR) ? holder : null);
  if (!target) return false;
  target.focus({ preventScroll: true });
  return true;
}

/**
 * Attempt the queued landing AFTER the patch. Both watchers below are pre-flush
 * — they run before the DOM the restore needs exists — so neither may call
 * `focusCardAt` inline; the landing is always tested against the post-render
 * tree, and stays pending (harmlessly re-queued) while the slot is a skeleton.
 */
function queueRestore(): void {
  nextTick(() => {
    if (pendingFocusRestore !== null && focusCardAt(pendingFocusRestore)) {
      pendingFocusRestore = null;
    }
  });
}

watch(
  () => [windowResult.value.startIndex, windowResult.value.endIndex] as const,
  ([startIndex, endIndex]) => {
    const restore = restoreIndexForWindow({
      focusIndex: focusIndex.value,
      startIndex,
      endIndex,
      visibleEndIndex: visibleEndIndexForWindow(windowInput.value),
    });
    if (restore === null || restore === focusIndex.value) return;
    pendingFocusRestore = restore;
    queueRestore();
  },
);

// A page delivered into the window completes a restore that was queued
// against a skeleton slot (part 3 of the seam above).
watch(
  () => visibleItems.value,
  () => {
    if (pendingFocusRestore !== null) queueRestore();
  },
);

/**
 * The load-more re-arm law (phlix-ui-design-020), in place.
 *
 * Every paging-state transition is fed to the limiter through this watcher,
 * declared BEFORE the loaded-edge watcher below so a same-tick flip disarms the
 * seam in the very flush that used to re-emit it. It watches the raw props
 * (`loadingMore`, `items.length`, `hasMore`) rather than window output — the
 * failure verdict is about what the APPEND delivered, which scroll churn has no
 * bearing on. `immediate` only primes the comparison state; a mount never
 * disarms.
 */
const loadMoreLimiter = createLoadMoreLimiter();
/**
 * Reactive mirror of the limiter's "last append failed" verdict
 * (phlix-ui__design::S-design-016). The limiter is a pure closure — the
 * verdict becomes observable by the template only through this ref, written in
 * the SAME watcher that feeds every paging transition to the limiter, so the
 * retry row and the emission latch can never disagree.
 */
const loadMoreFailed = ref(false);
watch(
  () => [props.loadingMore, props.items.length, props.hasMore] as const,
  ([loadingMore, loadedCount, hasMore]) => {
    loadMoreLimiter.noteAppend({ loadingMore, loadedCount, hasMore });
    loadMoreFailed.value = loadMoreLimiter.appendFailed();
  },
  { immediate: true },
);

/**
 * The retry row's click: re-arm the seam (a click on a button that says
 * "Retry" is explicit user intent — the same class of evidence `noteScroll`
 * documents) and re-emit `load-more` for the page that failed. The row itself
 * disappears when the host flips `loadingMore` true (the verdict resets on the
 * in-flight snapshot) and stays gone when the retry delivers.
 */
function retryLoadMore(): void {
  loadMoreLimiter.noteScroll();
  emit('load-more');
}

// On-demand paging for the pre-sized grid: when the rendered window reaches the
// loaded edge, ask the host for the next page. The bottom sentinel can't drive
// this once the sizer is the full `total` height (it only fires at the very end).
// `paused` is part of the source so un-pausing RE-EVALUATES the edge (a clean
// latch resumes the request the pause held off); `allowsEmission` carries the
// failed-append latch — the same edge the old predicate passed on every failure
// flip is exactly the loop (phlix-ui-design-020).
watch(
  () =>
    [windowResult.value.endIndex, props.items.length, props.hasMore, props.loading, props.loadingMore, props.paused] as const,
  ([endIndex, loaded, hasMore, loading, loadingMore, paused]) => {
    if (
      virtualized.value &&
      loadMoreLimiter.allowsEmission(paused) &&
      shouldLoadMore(endIndex, loaded, { hasMore, loading, loadingMore })
    ) {
      emit('load-more');
    }
  },
);

// Random-access paging: emit the visible window so the host can load whatever
// pages it covers — works for both scrolling AND the A-Z jump (load-more only
// appends at the end and can't fill a jumped-to offset). Debounced so a fast
// scroll/jump fetches the SETTLED window, not every page flown past.
let needRangeTimer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => [virtualized.value, windowResult.value.startIndex, windowResult.value.endIndex] as const,
  ([isVirtual, startIndex, endIndex]) => {
    if (!isVirtual || endIndex <= startIndex) return;
    clearTimeout(needRangeTimer);
    needRangeTimer = setTimeout(() => emit('need-range', startIndex, endIndex), 120);
  },
  { immediate: true },
);

/**
 * Cell height (px) inside a pinned row — the row height minus the gap the prop
 * includes — or `null` when the rows are poster-derived. `null` (not 0) so every
 * consumer below spreads an EMPTY style object for the poster grid and its markup
 * stays byte-identical.
 */
const fixedCellHeight = computed(() =>
  fixedRows.value ? fixedRowContentHeight(forcedRowHeight.value ?? 0) : null,
);

/**
 * `grid-auto-rows` for a pinned-row renderer: the grid CONTAINER enforces the row
 * height that the windowing math assumes, instead of trusting each `#card`
 * renderer to pin itself (S68 review, finding 3). Every row here is implicit (no
 * `grid-template-rows`), so this applies to all of them. Renderers should still
 * clip their own content (`overflow: hidden`), but they can no longer desync
 * `padTop`/`totalHeight` from the layout by growing taller than their track.
 */
const fixedRowsStyle = computed(() =>
  fixedCellHeight.value === null ? {} : { gridAutoRows: `${fixedCellHeight.value}px` },
);

// A forced column count is a LAYOUT decision, so it applies even before the
// container is measured (jsdom / SSR / first paint) — otherwise a list view would
// flash as an auto-fit poster grid, and its rows would be laid out at a different
// column count than the windowing math assumes.
const gridStyle = computed(() => ({
  gridTemplateColumns:
    virtualized.value || forcedColumns.value !== null
      ? `repeat(${effectiveColumns.value}, minmax(0, 1fr))`
      : `repeat(auto-fill, minmax(${cardSize.value}px, 1fr))`,
  ...fixedRowsStyle.value,
}));

const sizerStyle = computed(() =>
  virtualized.value ? { height: `${windowResult.value.totalHeight}px` } : {},
);

const innerStyle = computed(() =>
  virtualized.value
    ? { position: 'absolute' as const, top: '0', left: '0', right: '0', transform: `translateY(${windowResult.value.padTop}px)` }
    : {},
);

const skeletonStyle = computed(() => ({
  gridTemplateColumns:
    forcedColumns.value !== null
      ? `repeat(${effectiveColumns.value}, minmax(0, 1fr))`
      : `repeat(auto-fill, minmax(${cardSize.value}px, 1fr))`,
  ...fixedRowsStyle.value,
}));

/**
 * Placeholder-cell sizing. With a pinned `rowHeight` the cell is given the exact
 * cell height (`fixedCellHeight`) so a not-yet-loaded index in the pre-sized grid
 * can never render taller than the row the windowing math reserved for it — a
 * full-width 2:3 poster skeleton in a one-column list view would otherwise be
 * ~1000px tall and shove every following row out of position. Belt to
 * `grid-auto-rows`' braces: this keeps working if the cell is ever taken out of
 * the grid's own row flow.
 */
const skeletonCellStyle = computed(() =>
  fixedCellHeight.value === null ? {} : { height: `${fixedCellHeight.value}px` },
);

/**
 * `role="presentation"` for `.media-grid-root` and `.media-grid-sizer` while a host
 * owns the composite structure, else `undefined` so NO role attribute is rendered
 * at all (see the `gridRole` prop for why flattening these two is what makes the
 * host's `role="table"` own the rowgroup).
 */
const wrapperRole = computed(() => (props.gridRole ? 'presentation' : undefined));

// --- back to top ---
const showBackToTop = computed(() => virtualized.value && scrollTop.value > viewportHeight.value * 1.5);
function backToTop(): void {
  if (typeof window === 'undefined') return;
  const reduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo?.({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}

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
function scrollToIndex(index: number): void {
  if (typeof window === 'undefined') return;
  const cols = Math.max(1, effectiveColumns.value);
  const rowY = Math.floor(Math.max(0, index) / cols) * effectiveRowHeight.value;
  // Instant, not smooth: an A-Z jump can span thousands of rows — animating
  // through them is janky and would fetch every page flown past. Jump straight
  // to the target so a single settled-window `need-range` loads that letter.
  window.scrollTo?.({ top: Math.max(0, sizerTop + rowY), behavior: 'auto' });
}
defineExpose({ scrollToIndex, focusIndex });

// --- infinite scroll ---
let io: IntersectionObserver | null = null;
function attachSentinel(): void {
  if (io || typeof IntersectionObserver === 'undefined') return;
  io = new IntersectionObserver(
    (entries) => {
      // The sentinel's re-observe (it unmounts with `loadingMore` and remounts
      // when the flag clears) used to re-fire for the still-intersecting
      // element after every FAILED append — the observer half of the loop.
      // Same seam law as the loaded-edge watcher (phlix-ui-design-020), same
      // paused block (phlix-ui-design-019).
      if (
        entries.some((e) => e.isIntersecting) &&
        props.hasMore &&
        !props.loading &&
        !props.loadingMore &&
        loadMoreLimiter.allowsEmission(props.paused)
      ) {
        emit('load-more');
      }
    },
    { rootMargin: '400px 0px' },
  );
  if (sentinelEl.value) io.observe(sentinelEl.value);
}
function detachSentinel(): void {
  io?.disconnect();
  io = null;
}

// Re-observe when the sentinel mounts/unmounts (it only exists while hasMore).
watch(
  () => sentinelEl.value,
  (el) => {
    detachSentinel();
    if (el) {
      attachSentinel();
      scheduleMeasure();
    }
  },
);

/**
 * phlix-ui-design-047 / S-design-021 (TV-015 + WEBPERF-004) — the load-more
 * spinner is a 0.7s infinite rotation on a row that sits at the BOTTOM of a
 * virtualised grid, i.e. usually below the fold while the page it announces is
 * in flight. Two carve-outs it used to escape:
 *
 *  - the host's low-power seam: `paused` (phlix-ui-design-019) already freezes
 *    the skeleton shimmer for exactly this reason, but the class was bound on
 *    the skeleton grid ONLY, so a TV host that had said "throttle me" kept
 *    paying for a spinner it asked not to run;
 *  - the viewport: nothing ever stopped the animation when the row scrolled
 *    out of sight, which is the state it is in for most of an append.
 *
 * Both are cured on `animation-play-state`, not by unmounting the row: the row
 * is a `role="status" aria-live="polite"` announcement, and a paused ring is a
 * truthful "still loading, not currently visible to you" — removing the node
 * would take the announcement out of the accessibility tree mid-flight.
 *
 * The observer is ATTACH-ON-MOUNT like the sentinel and the sizer (the row only
 * exists while `loadingMore`), and an absent `IntersectionObserver` (SSR, an
 * old engine) leaves `moreOffscreen` false — the spinner runs, which is the
 * pre-cure behaviour, not a hidden loader.
 */
const moreEl = ref<HTMLElement | null>(null);
const moreOffscreen = ref(false);
let moreIo: IntersectionObserver | null = null;
function attachMoreRow(): void {
  if (moreIo || typeof IntersectionObserver === 'undefined' || !moreEl.value) return;
  moreIo = new IntersectionObserver(
    (entries) => {
      moreOffscreen.value = !entries.some((e) => e.isIntersecting);
    },
    { rootMargin: '0px' },
  );
  moreIo.observe(moreEl.value);
}
function detachMoreRow(): void {
  moreIo?.disconnect();
  moreIo = null;
}
watch(
  () => moreEl.value,
  (el) => {
    detachMoreRow();
    // Fresh mount = fresh assumption: the row just entered the document at the
    // bottom of the grid, and an observer that has not reported yet must not
    // inherit the previous page's verdict.
    moreOffscreen.value = false;
    if (el) attachMoreRow();
  },
);

// --- ResizeObserver on the sizer (re-attached when it mounts) ---
let ro: ResizeObserver | null = null;
function attachResizeObserver(): void {
  if (ro || typeof ResizeObserver === 'undefined' || !sizerEl.value) return;
  ro = new ResizeObserver(scheduleMeasure);
  ro.observe(sizerEl.value);
}
function detachResizeObserver(): void {
  ro?.disconnect();
  ro = null;
}

// The sizer only exists once items render (the skeleton/empty branches have
// none), so re-attach the RO + remeasure whenever it mounts — without this a
// container-width change that isn't a window resize would never re-window.
watch(
  () => sizerEl.value,
  (el) => {
    detachResizeObserver();
    if (el) {
      attachResizeObserver();
      scheduleMeasure();
    }
  },
);

onMounted(() => {
  measure();
  if (typeof window !== 'undefined') {
    // Throttle scroll measurements to avoid calling getBoundingClientRect on
    // every scroll event. The throttle uses a timestamp (not rAF) because
    // Firefox aggressively throttles rAF during scrolling, which caused the
    // window to visually "freeze". Resize stays rAF-coalesced (it can fire in
    // bursts and isn't latency-critical).
    window.addEventListener('scroll', throttledMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    // Focus anywhere in the document can retire a queued restore — see
    // `onDocumentFocusIn`. `focusin` bubbles, so one document listener covers it.
    document.addEventListener('focusin', onDocumentFocusIn);
  }
  attachResizeObserver();
  attachSentinel();
  attachMoreRow();
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', throttledMeasure);
    window.removeEventListener('resize', scheduleMeasure);
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('focusin', onDocumentFocusIn);
  }
  if (frame) {
    if (typeof frame === 'number') cancelAnimationFrame(frame);
    else clearTimeout(frame);
    frame = 0;
  }
  clearTimeout(needRangeTimer);
  detachResizeObserver();
  detachSentinel();
  detachMoreRow();
});

// Item-count changes (a new page appended) can shift total height — remeasure.
watch(
  () => props.items.length,
  () => nextTick(scheduleMeasure),
);

/**
 * A `gridRole` change means the HOST restructured around us — remeasure (S70 review).
 *
 * `sizerTop` caches a POSITION, but the ResizeObserver above only ever sees a SIZE.
 * Everything else that moves the sizer also resizes it, so the observer has always
 * been enough — except for exactly one transition, which S70 created: switching
 * `LibraryPage` between `list` and `table`. Both modes pass `columns: 1` and the same
 * `rowHeight` (`TABLE_ROW_HEIGHT === LIST_ROW_HEIGHT`, deliberately — see
 * `virtual-grid.ts`), so `totalHeight` and therefore the sizer's own box are
 * byte-identical; `items` is the same array and the sizer element does not remount.
 * Nothing fires, yet the host's column-header row has just appeared ABOVE us and
 * pushed the sizer down by its height. The cached `sizerTop` is then short by that
 * much until the next window resize or page append: `throttledMeasure` overstates
 * `scrollTop` (sub-visual — overscan absorbs it, and `padTop` stays consistent with
 * `startIndex`, so there is no shear), and `scrollToIndex` lands an A-Z jump that far
 * off, which is visible.
 *
 * Keyed on `gridRole` ALONE, and not on `columns`/`rowHeight` as well: those two
 * always change the sizer's height with them, so the observer already covers them,
 * and `gridRole` is the only prop by which a host announces that it has changed the
 * composite structure it wraps us in. Cheap either way — `scheduleMeasure` is
 * rAF-coalesced and props change on user action, not per frame — but keying it here
 * says what the signal MEANS.
 */
watch(
  () => props.gridRole,
  () => nextTick(scheduleMeasure),
);
</script>

<template>
  <!-- `role="presentation"` ONLY when a host has claimed the composite structure
       (see the `gridRole` prop). It flattens this box out of the accessibility tree
       so the host's `role="table"` directly owns the rowgroup below. Neither this
       element nor the sizer is focusable or carries an aria-* attribute, so the
       presentational role is honoured rather than resolved back. -->
  <div
    ref="rootEl"
    class="media-grid-root"
    :role="wrapperRole"
    @focusin="onGridFocusIn"
    @focusout="onGridFocusOut"
  >
    <!-- initial load -->
    <div
      v-if="loading && items.length === 0"
      class="media-grid media-grid--skeleton"
      :class="{ paused }"
      :style="skeletonStyle"
      role="status"
      aria-busy="true"
      :aria-label="t('media.loadingMedia')"
    >
      <div
        v-for="n in skeletonCount"
        :key="n"
        class="skel-card"
        :style="skeletonCellStyle"
        aria-hidden="true"
      >
        <!-- Pinned-row renderers get one block at the exact row height; the poster
             grid keeps the poster/title/sub rhythm so there is no layout shift. -->
        <div v-if="fixedRows" class="skel-block" />
        <template v-else>
          <div class="skel-poster" />
          <div class="skel-title" />
          <div class="skel-sub" />
        </template>
      </div>
    </div>

    <!-- empty -->
    <div v-else-if="items.length === 0" class="media-grid-empty" role="status">
      <slot name="empty">
        <!-- CU-093 (review ui__enduser): this pair and the BrowsePage rails were
             English-only literals shipped to consumers with seven locales;
             they now ride the catalog like every other surface. -->
        <Icon name="film" class="media-grid-empty__icon" />
        <p class="media-grid-empty__title">{{ t('library.noMediaTitle') }}</p>
        <p class="media-grid-empty__hint">{{ t('library.noMediaHint') }}</p>
      </slot>
    </div>

    <!-- virtualized grid -->
    <template v-else>
      <div ref="sizerEl" class="media-grid-sizer" :style="sizerStyle" :role="wrapperRole">
        <div ref="gridEl" class="media-grid" :style="[gridStyle, innerStyle]" :role="gridRole">
          <template v-for="entry in visibleItems" :key="entry.item?.id ?? `skel-${entry.index}`">
            <slot v-if="entry.item" name="card" :item="entry.item" :index="entry.index">
              <!-- S223: the S35 `:lazy="false"` opt-out is GONE. Its "native lazy over
                   transform-repositioned cells stalls" rationale was never observed in a
                   browser (jsdom ignores `loading`), and a real capture measured it costing
                   requests with no benefit — see the `lazy` prop docblock in MediaCard.vue
                   for the numbers. The native default is what ships. -->
              <MediaCard
                :item="entry.item"
                :data-grid-index="entry.index"
                :can-match="canMatch"
                @play="emit('play', entry.item)"
                @watchlist="emit('watchlist', entry.item)"
                @info="emit('info', entry.item)"
                @match="emit('match', entry.item)"
                @mark-watched="emit('mark-watched', entry.item)"
                @refresh="emit('refresh', entry.item)"
                @choose-poster="emit('choose-poster', entry.item)"
                @remove="emit('remove', entry.item)"
                @edit-metadata="emit('edit-metadata', entry.item)"
                @explore-data="emit('explore-data', entry.item)"
              />
            </slot>
            <!-- not-yet-loaded index in the pre-sized grid -->
            <div
              v-else
              class="skel-card"
              :data-grid-index="entry.index"
              :style="skeletonCellStyle"
              aria-hidden="true"
            >
              <div v-if="fixedRows" class="skel-block" />
              <template v-else>
                <div class="skel-poster" />
                <div class="skel-title" />
                <div class="skel-sub" />
              </template>
            </div>
          </template>
        </div>
      </div>

      <div
        v-if="loadingMore"
        ref="moreEl"
        class="media-grid-more"
        :class="{ paused, 'is-offscreen': moreOffscreen }"
        role="status"
        aria-live="polite"
      >
        <span class="media-grid-more__spinner" aria-hidden="true" />
        {{ t('media.loadingMore') }}
      </div>

      <!-- design-016: the ERROR arm of the append seam — distinct from the
           spinner above (loading) and from the empty state below the grid
           (nothing more). `role="alert"`, not `status`: a failure is assertive. -->
      <div
        v-else-if="loadMoreFailed"
        class="media-grid-more media-grid-more--failed"
        role="alert"
      >
        <Icon name="alert-circle" class="media-grid-more__failed-icon" aria-hidden="true" />
        <span>{{ t('media.loadMoreFailed') }}</span>
        <button type="button" class="media-grid-retry" @click="retryLoadMore">
          {{ t('common.retry') }}
        </button>
      </div>

      <div v-if="hasMore && !loadingMore" ref="sentinelEl" class="media-grid-sentinel" aria-hidden="true" />
    </template>

    <Transition name="media-grid-fade">
      <button
        v-if="showBackToTop"
        type="button"
        class="media-grid-top"
        :aria-label="t('media.backToTop')"
        @click="backToTop"
      >
        <Icon name="arrow-up" />
      </button>
    </Transition>
  </div>
</template>

<style scoped>
.media-grid-root {
  position: relative;
  width: 100%;
}

.media-grid-sizer {
  position: relative;
  width: 100%;
}

.media-grid {
  display: grid;
  /* ABSOLUTE px on purpose, NOT var(--space-6)/var(--space-5) — this is the one
     CSS value the windowing math also has to know (ROW_GAP / COL_GAP in
     virtual-grid.ts), and it has to know it as a NUMBER before layout exists
     (jsdom/SSR/first paint), so it cannot read a token. Those tokens are
     1.5rem/1.25rem, so at any root font-size other than 16px the real gap used to
     diverge from the assumed 24/20 and the error accumulated through
     padTop/totalHeight — worst for the pinned-row renderers, whose entire row
     height is constants (S69 review, finding 7). virtual-grid.test.ts reads EVERY
     .media-grid gap declaration in src/ back — this one, any @media arm, any
     :deep() override — and asserts each equals ROW_GAP/COL_GAP.

     ⚠ DELIBERATE TRADE, recorded here so a future theming bug is not a mystery
     (S69 review r2, finding 2b): because this is px, the grid gap no longer follows
     --space-5/--space-6. It does not grow with a larger browser root font size, and
     a host or theme overriding those tokens no longer changes it — on all three
     view modes, the --skeleton grid, four pages (Library / Explore /
     Recommendations / Search) and every downstream consumer of the public MediaGrid
     export. Accepted because the arithmetic already assumed 24/20 unconditionally:
     the token form did not give a host a working override, it gave a gap the
     windowing math was wrong about. To change the grid gap, change ROW_GAP/COL_GAP
     (the readback test then forces this declaration to move with them). Giving the
     tokens back for real means measuring the gap via getComputedStyle at mount and
     feeding the measurement into computeColumns/computeRowHeight — the same
     treatment the rem-valued LABEL_HEIGHT already gets via
     labelHeightForRootFontSize(). */
  gap: 24px 20px;
  width: 100%;
}

/* --- skeleton rows: same rhythm as real cards, no layout shift --- */
.skel-card {
  display: block;
}
/* Shimmer via transform (compositor-only) instead of background-position
   (which triggers per-frame paint). The pseudo-element slides across. */
.skel-poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-lg, 12px);
  background: var(--surface-2);
  overflow: hidden;
}
.skel-poster::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--surface-3), transparent);
  transform: translateX(-100%);
  animation: media-grid-shimmer 1.4s ease-in-out infinite;
}
.skel-title,
.skel-sub {
  position: relative;
  height: 0.85em;
  margin-top: var(--space-3, 12px);
  border-radius: var(--radius-sm, 6px);
  background: var(--surface-2);
  overflow: hidden;
}
.skel-title::before,
.skel-sub::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--surface-3), transparent);
  transform: translateX(-100%);
  animation: media-grid-shimmer 1.4s ease-in-out infinite;
}
.skel-title { width: 75%; }
.skel-sub { width: 45%; margin-top: var(--space-2, 8px); height: 0.7em; }

/* Pinned-row placeholder (a `rowHeight` prop is set — S68 list view and any later
   fixed-height renderer): one block filling the cell's inline height, so the
   placeholder occupies EXACTLY the row the windowing math reserved. */
.skel-block {
  position: relative;
  height: 100%;
  border-radius: var(--radius-lg, 12px);
  background: var(--surface-2);
  overflow: hidden;
}
.skel-block::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--surface-3), transparent);
  transform: translateX(-100%);
  animation: media-grid-shimmer 1.4s ease-in-out infinite;
}

@keyframes media-grid-shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}

/* Pause the shimmer on low-power hosts (TVs) via the `paused` PROP — bound
   onto this very element in the template. It has to be the prop: scoped CSS
   hashes these selectors onto this component's own elements, so a class
   injected from outside could structurally never reach them
   (phlix-ui-design-019 retired the old "set it on the grid root" promise). */
.media-grid--skeleton.paused .skel-poster::before,
.media-grid--skeleton.paused .skel-title::before,
.media-grid--skeleton.paused .skel-sub::before,
.media-grid--skeleton.paused .skel-block::before {
  animation-play-state: paused;
}

/* --- empty state --- */
.media-grid-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2, 8px);
  padding: var(--space-16, 64px) var(--space-6, 24px);
  color: var(--text-subtle);
  text-align: center;
}
.media-grid-empty__icon {
  width: 40px;
  height: 40px;
  opacity: 0.5;
  margin-bottom: var(--space-2, 8px);
}
.media-grid-empty__title {
  font-family: var(--font-display, inherit);
  font-weight: var(--fw-semibold);
  font-size: var(--text-md, 1.05rem);
  color: var(--text-muted, #cbd5e1);
}
.media-grid-empty__hint {
  font-size: var(--text-sm, 0.875rem);
  opacity: 0.8;
}

/* --- load-more row --- */
.media-grid-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2, 8px);
  padding: var(--space-6, 24px);
  color: var(--text-subtle);
  font-size: var(--text-sm, 0.875rem);
}
.media-grid-more__spinner {
  width: 16px;
  height: 16px;
  border-radius: var(--radius-full, 999px);
  border: 2px solid var(--border, #27272a);
  border-top-color: var(--accent);
  animation: media-grid-spin 0.7s linear infinite;
}
/* design-016 — the failed-append arm reads as a failure, not a spinner: the
   theme-aware --error token (no literal fallback — phlix-tokens-016 retired
   the baked-red forks) for the copy, a real button for the action. Deliberately
   free of the CU-076 gated function (cssFloorFallback law scans for it as a
   substring, so this note avoids naming it with its parenthesis). */
.media-grid-more--failed {
  color: var(--error);
}
.media-grid-more__failed-icon {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
}
.media-grid-retry {
  font: inherit;
  color: var(--error);
  background: none;
  border: 1px solid var(--error);
  border-radius: var(--radius-md, 10px);
  padding: var(--space-1, 4px) var(--space-3, 12px);
  cursor: pointer;
}
.media-grid-retry:hover {
  text-decoration: underline;
}
.media-grid-retry:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
@keyframes media-grid-spin {
  to { transform: rotate(360deg); }
}

/* ui-design-047 / S-design-021 — the two carve-outs the ring used to escape:
   the host's `paused` low-power seam (the same prop that freezes the skeleton
   shimmer, phlix-ui-design-019) and the row's own visibility. Both bind from
   the TEMPLATE onto this element, because scoped hashing makes a class a host
   injects from outside structurally unable to reach it — the exact law that
   retired the old "set .paused on the grid root" promise. */
.media-grid-more.paused .media-grid-more__spinner,
.media-grid-more.is-offscreen .media-grid-more__spinner {
  animation-play-state: paused;
}

.media-grid-sentinel {
  height: 1px;
  width: 100%;
}

/* --- back to top --- */
.media-grid-top {
  position: fixed;
  /* S-design-041 (ui-design-057): the FAB hugs the inline-end bottom corner,
     so it mirrors under dir=rtl (identical LTR: inset-inline-end === right). */
  inset-inline-end: var(--space-6, 24px);
  bottom: var(--space-6, 24px);
  z-index: 30;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-full, 999px);
  background: var(--surface-glass-strong);
  /* design-035 / S-design-027: --blur-md from the backdrop-blur ladder
   * (src/tokens/tv.css), original 12px kept as the belt fallback. */
  backdrop-filter: blur(var(--blur-md, 12px));
  border: 1px solid var(--border-strong, #3f3f46);
  color: var(--text, #e4e4e7);
  box-shadow: var(--shadow-3, 0 8px 24px rgba(0, 0, 0, 0.4));
  cursor: pointer;
  transition: transform var(--dur-base, 0.18s) var(--ease-out, ease), background var(--dur-base, 0.18s);
}
.media-grid-top:hover {
  background: var(--accent);
  color: var(--accent-contrast);
  transform: translateY(-2px);
}
.media-grid-top:focus-visible {
  outline: none;
  box-shadow: var(--shadow-3, 0 8px 24px rgba(0, 0, 0, 0.4)), 0 0 0 3px var(--accent-ring);
}
.media-grid-top :deep(svg) {
  width: 20px;
  height: 20px;
}

.media-grid-fade-enter-active,
.media-grid-fade-leave-active {
  transition: opacity var(--dur-base, 0.18s) var(--ease-out, ease), transform var(--dur-base, 0.18s);
}
.media-grid-fade-enter-from,
.media-grid-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .skel-poster,
  .skel-title,
  .skel-sub,
  .skel-block,
  .media-grid-more__spinner {
    animation: none;
  }
  .media-grid-fade-enter-active,
  .media-grid-fade-leave-active {
    transition: none;
  }
}
</style>
