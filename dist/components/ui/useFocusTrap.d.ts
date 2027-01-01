/**
 * Focus-trap composable — focus-layer accounting for dialogs and modal overlays.
 *
 * ## Exported DOM contract (S-ui-once-13 / phlix-ui-once-017)
 *
 * `phlix-tizen-client`'s TV back-button closes the topmost ui overlay by
 * locating the live trap surface (`document.querySelector('[data-focus-trap]')`)
 * and dispatching a synthetic bubbling `keydown` with `key === 'Escape'` at it.
 * That event reaches this file's capture-phase document listener, whose CU-106
 * top-layer gate routes it to exactly the innermost live layer's `onEscape`.
 * The attribute name is therefore CROSS-REPO WIRE TRUTH, not a private detail:
 * it ships as `FOCUS_TRAP_ATTR` (re-exported at the package-root barrel) so
 * consumers import the name instead of re-declaring a copy a rename here would
 * silently orphan. Every attribute write in this file goes through the
 * constant; its value is pinned by `useFocusTrap.test.ts` from BOTH the module
 * export and the barrel leg.
 *
 * A `closeTopmostModal()` seam was considered and adjudicated NOT cheap (the
 * step body's condition): the close vocabulary is PER-INSTANCE — each real
 * trap's Escape handling lives inside its `useFocusTrap` closure (`onKeydown`
 * + the CU-106 gate), while a teleport trap-zone (phlix-ui-design-009) has NO
 * ui-side close callback at all — key handling stays the widget's own contract
 * by the phlix-ui-design-017 no-yank law. A module-level seam would reach
 * either only half the live stack (Modal/Sheet) or re-implement the
 * synthetic-Escape dispatch inside the package: new machinery creating a
 * second close path that diverges from real key input. The consumer's existing
 * query + dispatch flow is the honest single seam; the constant removes the
 * drift risk that motivated the ask.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type Ref } from 'vue';
/**
 * The trap-surface DOM attribute (S-ui-once-13 / phlix-ui-once-017). Written
 * by `useFocusTrap` (activate/deactivate/unmount) and `useTeleportTrapZone`
 * (engage/release); read externally by the spatial engine's trap-scope
 * `closest()` and by host apps — tizen's back-button among them (see the
 * module-header contract note). The string is wire truth pinned in
 * `useFocusTrap.test.ts` (module + package-root barrel legs).
 */
export declare const FOCUS_TRAP_ATTR = "data-focus-trap";
/**
 * S-design-009 / phlix-ui-design-009 — the overlay's OWN dismiss affordance.
 *
 * A Modal/Sheet/HelpPopover header carries a close ✕, and it is the FIRST
 * focusable in DOM order, so the trap's landing (`items[0]`) was that ✕ on
 * every open: one Enter — or one TV OK — dismissed the dialog instead of
 * acting on it, and on a ConfirmDialog the accidental target sitting one Tab
 * away is the destructive affirmative. The marker tells the trap which control
 * is the dismiss affordance so the DEFAULT landing can step over it.
 *
 * It is opt-in per surface, which is what keeps the behavior change scoped:
 * the other `useFocusTrap` users in this package (CommandPalette, UserMenu,
 * the player menus) declare no marker, so their landing stays exactly
 * `items[0]`. The Tab RING is untouched either way — the ✕ remains a
 * focusable in the wrap-around and remains clickable; only the element that
 * owns focus WHEN THE LAYER OPENS changes.
 *
 * Like `FOCUS_TRAP_ATTR` this is CROSS-REPO WIRE TRUTH: it ships as a constant
 * re-exported at the package root so a host that marks its own dismiss control
 * imports the name instead of hand-rolling a string a rename would orphan.
 */
export declare const OVERLAY_CLOSE_ATTR = "data-phlix-overlay-close";
/**
 * What a caller may pass as `initialFocus` on an overlay component:
 *  - a CSS selector, resolved INSIDE the overlay surface (never outside it),
 *  - an element, used as given (and likewise required to live in the surface),
 *  - a function returning either — the shape for a target that does not exist
 *    until the open transition runs (a lazily rendered first field, a control
 *    chosen per scenario).
 *
 * `null`/`undefined`/an empty-or-unmatched selector all mean "no opinion":
 * the trap falls back to the default landing. Resolution happens AT OPEN, so a
 * function target is re-read every time the layer opens.
 */
export type InitialFocusTarget = string | HTMLElement | (() => HTMLElement | string | null | undefined);
/**
 * The trap's focusable selector — what its Tab ring walks.
 *
 * EXPORTED FOR INTERNAL REUSE ONLY (phlix-ui__design::S-design-017):
 * Menu.vue's close-restore searches the trigger subtree with THIS selector so
 * the restore and the trap can never disagree on what counts as focusable
 * (its old hardcoded `button,[contenteditable]` twin missed `a[href]` and
 * `div[role=button]` triggers, stranding focus on <body>). Deliberately NOT
 * re-exported at `src/index.ts` or `src/components/ui/index.ts`: growing the
 * published package surface is pair-review territory, and this is plumbing.
 */
export declare const FOCUSABLE: string;
/** How many focus layers are currently open (0 = base screen). */
export declare function layerFocusDepth(): number;
/** Orphan-recovery teardown: forget all remembered openers at once. */
export declare function clearLayerFocus(): void;
/**
 * The focusables inside a subtree, trap rules applied (hidden/aria-hidden out; CSS-hidden out — phlix-ui-design-018).
 *
 * EXPORTED for `useSpatialNav`'s trap-scope mode (phlix-ui-design-002): the
 * spatial engine's map inside a [data-focus-trap] is built from THIS list, so
 * the filters above are single-sourced — a control the trap will not Tab to is
 * never an arrow landing target either. Mechanics untouched; additive only.
 */
export declare function focusablesWithin(root: HTMLElement): HTMLElement[];
/**
 * S-design-009: the ONE open-landing resolver, shared by the trap's `activate()`
 * and by any overlay that moves focus itself before the trap's tick lands
 * (HelpPopover's `openPopover()`), so the two paths cannot state the rule
 * differently and disagree on screen — that disagreement is visible: whichever
 * tick runs LAST owns the focus ring.
 *
 * Order: the caller's `initialFocus` (resolved inside `root`, containment
 * enforced) wins; otherwise the default landing steps over the
 * {@link OVERLAY_CLOSE_ATTR}-marked control. Returns `null` only when the
 * surface has nothing focusable at all, which the callers read as "park on the
 * container" — the pre-existing posture.
 *
 * The tabindex fix-up for a caller-named non-focusable target (a heading, a
 * summary paragraph) happens HERE, not at either call site, so both paths give
 * the same input the same treatment. It is idempotent — running the resolver
 * twice resolves the same element — which is what makes it safe to share: a
 * resolver whose answer depended on which overlay tick ran first would be the
 * exact disagreement this seam exists to remove.
 */
export declare function resolveOverlayLanding(root: HTMLElement, target: InitialFocusTarget | null | undefined): HTMLElement | null;
/**
 * Focus-trap + scroll-lock + Escape for overlay surfaces (Modal/Sheet, R0.4d).
 *
 * While `active`, it: remembers the previously-focused element, optionally locks
 * body scroll (refcounted for stacking), moves focus into `container`, traps
 * Tab/Shift+Tab inside it, and calls `onEscape` on Esc. `onEscape` returns truthy
 * when it handled the key — only then is the default prevented, so a non-handling
 * (e.g. non-dismissible) overlay doesn't swallow Esc from outer handlers.
 *
 * OPEN LANDING (S-design-009): `opts.initialFocus` (a getter over the caller's
 * prop) names where focus goes when the layer opens — selector inside the
 * surface, element, or a function returning either. With no target the default
 * skips the control marked {@link OVERLAY_CLOSE_ATTR} (the header close ✕) and
 * lands on the first real control. Surfaces that declare no marker keep the
 * pre-fix `items[0]` landing byte-for-byte.
 *
 * CLOSE CONTRACT (S-ui-design-10, phlix-ui-design-012; the restore step of
 * deactivate(), in precedence order):
 *  1. HAND-OFF — if the closing layer was NOT the top of the focus stack (an
 *     inner layer stayed live above it), focus belongs to the stack, never to
 *     this layer's remembered opener: focus already inside a surviving layer
 *     stays untouched; focus stranded outside them (removed node, `body`, or
 *     inside the closing layer itself) parks on the innermost live layer's
 *     first focusable.
 *  2. RESTORE — else a real opener (non-null, in the DOM, and not
 *     `document.body` — the degenerate roots are not restore targets) gets
 *     focus back.
 *  3. PARK — else, at depth 0 with the opener orphaned/absent OR focus already
 *     on the degenerate root, `resolveParkTarget()` (anchor → spatially-first
 *     registry element) decides, so focus never silently lands on `body`.
 * At depth 0 an empty park (no anchor, empty registry) is the documented
 * desktop no-op, exactly the pre-S534 posture. The keydown listener is
 * capture-phase on document.
 */
export declare function useFocusTrap(container: Ref<HTMLElement | null>, active: Ref<boolean>, opts?: {
    onEscape?: () => boolean | void;
    lockScroll?: boolean;
    /**
     * S-design-009: a GETTER for the caller's `initialFocus` prop, read at open
     * time (never captured when setup ran) so a layer that opens twice — or a
     * target that only exists after the open transition — resolves fresh. A
     * getter rather than a value because every caller is a component whose prop
     * can change between opens.
     */
    initialFocus?: () => InitialFocusTarget | null | undefined;
}): void;
/**
 * Trap-ZONE seam for teleported panels (phlix-ui-design-009, S-ui-design-07).
 *
 * A `<Teleport to="body">` panel (Menu's list, any future mount point) leaves
 * the DOM subtree of the `[data-focus-trap]` surface that opened it. Two
 * consequences, both measured at anchor:
 *  - an outer trap's Tab-wrap (`!container.contains(activeElement)` → pull-in)
 *    treats the mounted panel as "outside" and yanks focus onto its own first
 *    focusable while the panel is OPEN; and its Escape/Tab capture runs before
 *    the panel's own handler, so one key collapses BOTH layers;
 *  - the spatial engine resolves trap scope via
 *    `closest('[data-focus-trap]')` (S-02), which teleported nodes miss — so
 *    arrows walk the page BEHIND the modal hosting the panel.
 *
 * This seam gives such a panel the IDENTITY of a trap layer without the
 * WEIGHT: while `active`, it occupies one slot on the shared focus-layer stack
 * (outer traps then CU-106-gate themselves silent — a key belongs to the TOP
 * layer alone) and marks the container `[data-focus-trap]` so trap-scope
 * spatial routing includes it. It never locks scroll and NEVER moves focus —
 * not on engage, not on release (phlix-ui-design-017: closing a menu must not
 * yank). Key handling and refocus stay entirely the widget's own contract —
 * including for the ONE listener this seam installs (S-design-001 /
 * phlix-ui__design::S-design-001): a capture-phase Escape arm that fires ONLY
 * while the zone owns the top layer AND only for a press whose target lies
 * OUTSIDE the zone. That is the tizen TV-BACK shape — `createFocusTrapLayer`
 * dispatches a bubbling Escape at the FIRST body-order `[data-focus-trap]`
 * (the modal panel, when a menu teleports outside it), which without this arm
 * dies silently at the outer trap's CU-106 gate. The arm closes nothing
 * itself: it RETARGETS a non-bubbling Escape at the zone root so the widget's
 * own handler decides what closing means, and prevents the original only when
 * the widget consumed it. A real keypress inside the zone is never doubled
 * (target-inside guard), and `bubbles: false` keeps the document-level bubble
 * listeners (player shortcuts, spatial nav, command palette) from seeing a
 * second Escape per press.
 */
export declare function useTeleportTrapZone(container: Ref<HTMLElement | null>, active: Ref<boolean>): void;
