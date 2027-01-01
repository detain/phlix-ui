/**
 * useSpatialNav — the TV/remote D-pad navigation engine; a no-op while gated off.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type MaybeRefOrGetter } from 'vue';
import { type Dir } from './spatial-nav';
export interface SpatialNavOptions {
    /** Gate — the engine is a NO-OP (no listener side effects) while falsy. DEFAULT false. */
    enabled?: MaybeRefOrGetter<boolean>;
    /** Key → direction map; defaults to the four Arrow keys (D-pad maps to these). */
    keymap?: Partial<Record<Dir, string[]>>;
    /** Called when there is no candidate in `dir` (host can scroll/page). */
    onEdge?: (dir: Dir) => void;
}
export interface SpatialNavHandle {
    /** Focus an element (or the first match of a selector). No-op if absent. */
    focus(el: HTMLElement | string | null): void;
    /** Move focus in `dir`; returns true when focus moved. */
    move(dir: Dir): boolean;
    /** Focus the first registry element (by `data-focus-order` then DOM order). */
    focusFirst(): void;
    /** AD-9 focus-layer memory: how many overlay/modal layers are open (0 = base). */
    layerDepth(): number;
    /** AD-9 orphan-recovery teardown: forget every remembered layer opener at once. */
    clearLayerFocus(): void;
    registry: ReadonlySet<HTMLElement>;
}
/**
 * useSpatialNav — TV/remote D-pad spatial focus engine (impure wiring around the
 * pure geometry in `./spatial-nav`).
 *
 * Strictly opt-in: the keydown listener is attached once on mount but gates on
 * `toValue(enabled)` (DEFAULT false) on every event, so on desktop it is a no-op
 * and never calls `preventDefault`. It also yields to text-entry targets, to
 * modifier chords (Ctrl/Meta/Alt), and to any keydown an earlier handler already
 * prevented (phlix-ui-design-007: one press, one action — a widget that consumes
 * its own arrows keeps the key to itself). Inside an active modal focus-trap
 * (`[data-focus-trap]`) the engine no longer dies on the arrows: its map is
 * SCOPED to the trap subtree (phlix-ui-design-002), so D-pad moves walk that
 * layer's own controls and can never cross the layer boundary in either
 * direction. It never prevents default on a miss — so page scroll and the
 * player's own Arrow shortcuts keep working.
 */
export declare function useSpatialNav(opts?: SpatialNavOptions): SpatialNavHandle;
/**
 * The DOM-contract attribute a host stamps with a STABLE ITEM IDENTITY —
 * a media id, a library id, anything that names the same thing before and
 * after a re-render. `captureFocusToken` prefers it over any positional
 * address, which is what makes a restore survive a virtualized grid
 * (ui-shell-005). Deliberately NOT stamped by `v-focusable`: registration
 * ("can the D-pad reach this") and identity ("which item is this") are
 * different questions, and a host that has no item id to publish simply
 * stamps nothing and keeps the positional fallback.
 */
export declare const FOCUS_ID_ATTR = "data-focus-id";
/**
 * Snapshot of what currently holds focus, as a CSS selector resolvable after a
 * re-render. ui-shell-005 made this IDENTITY-FIRST: a host's `data-focus-id`
 * stamp on the focused control (or the card that contains it) wins, because it
 * names the ITEM and survives a virtualized re-window. Only DOM that carries no
 * identity at all falls back to the `#id` shortcut or a `body`-anchored
 * nth-of-type path. Returns null when nothing meaningful is focused (body /
 * documentElement / absent) or in SSR. Deliberately element-generic: text
 * fields included, since restoring focus is the point of the pop.
 */
export declare function captureFocusToken(): string | null;
/**
 * Re-focus the element `captureFocusToken` recorded. Returns true when the
 * target still resolves (mounted or not). An identity token that names a
 * NON-focusable container (a card's `<article>` root) is entered through its
 * first focusable control, since `.focus()` on the container is a no-op. The
 * companion scroll follows the element that actually took focus: WebKit's
 * `scrollIntoViewIfNeeded` when present (Tizen/older engines), else standard
 * `scrollIntoView` — both feature-guarded so engines without them (jsdom)
 * still restore focus. For a router pop, prefer {@link
 * restoreFocusTokenAfterScroll}, which runs this after the scroll settles.
 */
export declare function restoreFocusToken(token: string): boolean;
/**
 * ui-shell-005: run {@link restoreFocusToken} AFTER the scroll settles.
 *
 * `createPhlixApp` asks for its pop restore from INSIDE `scrollBehavior`, whose
 * return value is the offset the router applies NEXT — so a synchronous restore
 * there ran against the pre-scroll window, and the virtualized band had not
 * yet re-windowed to the position the token names. Waiting one animation frame
 * lets the router scroll first, then the restore resolves the identity against
 * the settled DOM. An engine with no `requestAnimationFrame` (SSR) restores
 * immediately rather than never. Resolves with the inner verdict so a caller
 * (or a test) can await whether the target landed.
 */
export declare function restoreFocusTokenAfterScroll(token: string): Promise<boolean>;
