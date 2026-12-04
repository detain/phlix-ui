/**
 * LayerFocusStack — the shared focus-layer stack behind the trap (AD-9 adopt-leg, W115 S534).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * Lane provenance token (AD-9 ui adopt-leg, W115 S534).
 * @internal
 */
export const S534_LAYER_FOCUS_TOKEN = 'S534LAYERFOCX9P1';

/**
 * LIFO focus memory that rides the layer stack: `push` what held focus BEFORE
 * a layer opened, `pop` it when that layer closes, `clear` on teardown. Pure
 * over an opaque node type `T` — this repo stacks focus keys / DOM openers,
 * the tizen client stacks live `Element`s.
 *
 * Shape-match port, NOT an import: the dependency direction is
 * phlix-tizen-client consuming `@phlix/ui`, so ui cannot import the tizen
 * package (AC2 greps this pin). The identical `push/pop/depth/clear` surface
 * keeps the two implementations convergent; folding them into one shared
 * source is a future `@phlix/ui` pin-batch discussion — documented, never
 * pre-built here. This is pure bookkeeping, not a second spatial-nav engine:
 * it decides nothing about geometry or key handling, it only remembers order.
 *
 * `isTop` (CU-106, review ui__webux #1) is the ONE method added ui-side beyond
 * the four-op shared core: stacked overlays need to know whether a layer is
 * the document's frontmost before routing Escape/Tab to it. The tizen twin
 * (`src/remote/backPolicy.ts`, its own local interface) keeps its four-op
 * surface until its re-pin wave adopts the fifth — the core vocabulary stays
 * the convergence contract, and `isTop` rides no DOM knowledge.
 */
export interface LayerFocusStack<T> {
  push(node: T): void;
  pop(): T | null;
  /** Is `node` the most recently pushed entry (identity comparison)? */
  isTop(node: T): boolean;
  depth(): number;
  clear(): void;
}

export function createLayerFocusStack<T>(): LayerFocusStack<T> {
  const stack: T[] = [];
  return {
    push: (node: T): void => {
      stack.push(node);
    },
    pop: (): T | null => (stack.length > 0 ? (stack.pop() as T) : null),
    isTop: (node: T): boolean => stack.length > 0 && stack[stack.length - 1] === node,
    depth: (): number => stack.length,
    clear: (): void => {
      stack.length = 0;
    },
  };
}

/**
 * The one document-wide focus-layer stack (matches the single-document focus
 * model, like `focusableRegistry`). `useFocusTrap` pushes/pops it through the
 * layer lifecycle; the `useSpatialNav` handle exposes it for TV-host
 * introspection and orphan-recovery teardown. Typed `unknown` so this module
 * never touches the DOM — callers store what they like, compare by identity.
 */
export const sharedLayerFocusStack: LayerFocusStack<unknown> = createLayerFocusStack<unknown>();

/**
 * phlix-ui-shell-036 (S-ui-shell-39): the umbrella reset seam for this module's
 * one piece of library-global state — the {@link sharedLayerFocusStack}
 * singleton. The stack is deliberately shared document-wide (single focus
 * model, like `focusableRegistry`), so an app unmount does NOT tear it down: a
 * layer node pushed by a mounted scope (a focus-trap element, an overlay
 * token) can survive an abrupt scope end and mislead the next scope's depth
 * introspection and orphan-recovery paths. Production code NEVER calls this —
 * holders pop their own layers through the normal lifecycle; this is the
 * between-scopes isolation seam for tests and multi-app hosts, deep-imported
 * per module like the other `__resetForTesting` exports. The purity contract
 * this file is pinned to stays intact: the seam holds no reference beyond the
 * stack itself.
 */
export function __resetForTesting(): void {
  sharedLayerFocusStack.clear();
}
