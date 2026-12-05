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
 * Snapshot of what currently holds focus, as a CSS selector resolvable after a
 * re-render (`#id` where one exists, else a `body`-anchored nth-of-type path).
 * Returns null when nothing meaningful is focused (body / documentElement /
 * absent) or in SSR. Deliberately element-generic: text fields included, since
 * restoring focus is the point of the pop.
 */
export declare function captureFocusToken(): string | null;
/**
 * Re-focus the element `captureFocusToken` recorded. Returns true when the
 * target still resolves (mounted or not). The companion scroll follows the
 * focused node: WebKit's `scrollIntoViewIfNeeded` when present (Tizen/older
 * engines), else standard `scrollIntoView` — both feature-guarded so engines
 * without them (jsdom) still restore focus.
 */
export declare function restoreFocusToken(token: string): boolean;
