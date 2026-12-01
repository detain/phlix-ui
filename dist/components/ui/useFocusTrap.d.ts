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
 * Focus-trap + scroll-lock + Escape for overlay surfaces (Modal/Sheet, R0.4d).
 *
 * While `active`, it: remembers the previously-focused element, optionally locks
 * body scroll (refcounted for stacking), moves focus into `container`, traps
 * Tab/Shift+Tab inside it, and calls `onEscape` on Esc. `onEscape` returns truthy
 * when it handled the key — only then is the default prevented, so a non-handling
 * (e.g. non-dismissible) overlay doesn't swallow Esc from outer handlers.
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
 * spatial routing includes it. It never installs a keydown listener, never
 * locks scroll, and NEVER moves focus — not on engage, not on release
 * (phlix-ui-design-017: closing a menu must not yank). Key handling and
 * refocus stay entirely the widget's own contract.
 */
export declare function useTeleportTrapZone(container: Ref<HTMLElement | null>, active: Ref<boolean>): void;
