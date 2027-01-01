/**
 * useSpatialNav — the TV/remote D-pad navigation engine; a no-op while gated off.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { onMounted, onBeforeUnmount, toValue, type MaybeRefOrGetter } from 'vue';
import { bestCandidate, type Candidate, type Dir, type Rect } from './spatial-nav';
import { sharedLayerFocusStack } from './layerFocusStack';
import { focusableRegistry } from '../directives/focusable';
import { isTypingTarget } from '../components/player/shortcuts';
import { focusablesWithin } from '../components/ui/useFocusTrap';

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

const DEFAULT_KEYMAP: Record<Dir, string[]> = {
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
};

function toRect(r: DOMRect): Rect {
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}

function isZeroSize(r: DOMRect): boolean {
  return r.width <= 0 && r.height <= 0;
}

/**
 * ui-shell-029: does the rect share any area with the viewport? Partial
 * visibility (clipped under a header or the fold) counts — only a fully
 * off-screen rect fails.
 */
function intersectsViewport(r: Rect): boolean {
  if (typeof window === 'undefined') return false;
  return r.left < window.innerWidth && r.right > 0 && r.top < window.innerHeight && r.bottom > 0;
}

/** Order: explicit `data-focus-order` (asc) wins, then current registry/DOM order. */
function orderedRegistry(): HTMLElement[] {
  const els = Array.from(focusableRegistry);
  // A missing `data-focus-order` sorts last (Infinity) — NOT 0. `getAttribute`
  // returns null when absent and `Number(null) === 0`, so parse explicitly.
  const orderOf = (el: HTMLElement): number => {
    const raw = el.getAttribute('data-focus-order');
    if (raw === null || raw === '') return Infinity;
    const n = Number(raw);
    return Number.isFinite(n) ? n : Infinity;
  };
  return els
    .map((el, i) => ({ el, i, order: orderOf(el) }))
    .sort((a, b) => a.order - b.order || a.i - b.i)
    .map((x) => x.el);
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
export function useSpatialNav(opts: SpatialNavOptions = {}): SpatialNavHandle {
  const keymap = { ...DEFAULT_KEYMAP, ...opts.keymap };

  /* ------------------------------------------------------------------ *
   * ui-shell-030 — per-frame geometry cache                             *
   *                                                                     *
   * A held D-pad key REPEATS at ~30 Hz, and every repeat re-ran a full  *
   * getBoundingClientRect sweep of the candidate pool — a per-keystroke *
   * forced layout on the TV remote path. Rects are now measured once    *
   * per burst and reused while no geometry-mover fires: within a frame  *
   * of key events the pool is adjudicated from one pass. `scroll` and   *
   * `resize` are the geometry movers on this path (focusing an          *
   * off-screen control makes the browser scroll it into view, so even   *
   * the focus moves land on the scroll arm); each invalidates the cache *
   * with a generation bump — passive listeners, the useHeaderHideOnScroll *
   * posture, detached on unmount.                                       *
   *                                                                     *
   * The cache is PER INSTANCE and WeakMap-backed: a fresh engine always *
   * measures fresh (no verdict crosses an activation boundary — the     *
   * S-design-018 lifecycle lesson), and elements that leave the         *
   * registry never pin memory through it.                               *
   * ------------------------------------------------------------------ */
  const rectCache = new WeakMap<HTMLElement, { gen: number; rect: DOMRect }>();
  let rectGen = 0;

  /** Cached `getBoundingClientRect`: one measurement per element per generation. */
  function rectOf(el: HTMLElement): DOMRect {
    const hit = rectCache.get(el);
    if (hit !== undefined && hit.gen === rectGen) return hit.rect;
    const rect = el.getBoundingClientRect();
    rectCache.set(el, { gen: rectGen, rect });
    return rect;
  }

  /** Scroll/resize: every cached verdict is stale — the next burst re-measures. */
  function invalidateRects(): void {
    rectGen += 1;
  }

  function liveCandidates(): { candidates: Candidate[]; byId: Map<string, HTMLElement> } {
    const candidates: Candidate[] = [];
    const byId = new Map<string, HTMLElement>();
    let i = 0;
    for (const el of focusableRegistry) {
      const r = rectOf(el);
      if (isZeroSize(r)) continue;
      const id = String(i++);
      candidates.push({ id, rect: toRect(r) });
      byId.set(id, el);
    }
    return { candidates, byId };
  }

  /**
   * phlix-ui-design-002 (Crit): the candidate pool of ONE trap layer.
   *
   * A trap's controls are its own focusable DOM (Modal close, ConfirmDialog
   * footer, …) — library dialog chrome never self-registers with `v-focusable`,
   * so a registry-only pool would keep the dead zone exactly where the finding
   * has it. The pool is therefore trap-complete: every registry member under
   * the subtree UNION the trap's focusables list (`focusablesWithin`, shared
   * with the trap itself so its hidden/aria-hidden/CSS-hidden filters —
   * phlix-ui-design-016/018 — hold on this path too; a CSS-hidden control can
   * never be a landing target).
   */
  function trapCandidates(root: HTMLElement): { candidates: Candidate[]; byId: Map<string, HTMLElement> } {
    const inTrap = new Set<HTMLElement>();
    for (const el of focusableRegistry) if (root.contains(el)) inTrap.add(el);
    for (const el of focusablesWithin(root)) inTrap.add(el);
    const candidates: Candidate[] = [];
    const byId = new Map<string, HTMLElement>();
    let i = 0;
    for (const el of inTrap) {
      const r = rectOf(el);
      if (isZeroSize(r)) continue;
      const id = String(i++);
      candidates.push({ id, rect: toRect(r) });
      byId.set(id, el);
    }
    return { candidates, byId };
  }

  /**
   * Origin rect. In trap scope (`scope` non-null) the focused control INSIDE
   * the trap is the origin even when it is plain (unregistered) dialog chrome —
   * the geometry then walks within the layer. A registered active element
   * keeps its pre-existing path untouched.
   *
   * phlix-ui-shell-029 (ui-shell-029): when focus sits on something the
   * registry never saw (an unregistered text input, a focused image), the OLD
   * code fell back to `candidates[0]` — visually the page corner, not where
   * the user is looking, so the first arrow jumped unexpectedly. The cure
   * measures the REAL activeElement: a visible, viewport-intersecting active
   * is the origin whatever its registration. When the position is
   * unresolvable instead (body / documentElement / zero-size / fully
   * off-viewport), the press is an honest MISS (`null` → onEdge), never an
   * arbitrary corner jump.
   */
  function originRect(scope: HTMLElement | null = null): Rect | null {
    const active = typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
    if (scope && active && scope.contains(active)) {
      const r = rectOf(active);
      if (!isZeroSize(r)) return toRect(r);
    }
    if (active && focusableRegistry.has(active)) {
      const r = rectOf(active);
      if (!isZeroSize(r)) return toRect(r);
    }
    if (active && active !== document.body && active !== document.documentElement) {
      const r = rectOf(active);
      if (!isZeroSize(r) && intersectsViewport(toRect(r))) return toRect(r);
    }
    return null;
  }

  /**
   * `scope` (internal, phlix-ui-design-002): the [data-focus-trap] subtree the
   * move must stay inside; null = the whole page registry map (every existing
   * caller — the public handle included — lands on the byte-identical path).
   */
  function move(dir: Dir, scope: HTMLElement | null = null): boolean {
    const { candidates, byId } = scope ? trapCandidates(scope) : liveCandidates();
    if (candidates.length === 0) {
      opts.onEdge?.(dir);
      return false;
    }
    const origin = originRect(scope);
    if (!origin) {
      opts.onEdge?.(dir);
      return false;
    }
    // Exclude the origin element itself (it shares its own rect) by removing the
    // active element's candidate, so we never "move" onto ourselves.
    const active = typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
    const pool = active
      ? candidates.filter((c) => byId.get(c.id) !== active)
      : candidates;

    const winner = bestCandidate(origin, dir, pool);
    if (winner) {
      byId.get(winner.id)?.focus();
      return true;
    }
    opts.onEdge?.(dir);
    return false;
  }

  function dirForKey(key: string): Dir | null {
    for (const d of ['up', 'down', 'left', 'right'] as Dir[]) {
      if (keymap[d]?.includes(key)) return d;
    }
    return null;
  }

  function onKeydown(e: KeyboardEvent): void {
    if (!toValue(opts.enabled ?? false)) return; // gate every event — reactive toggle, no remount
    // phlix-ui-design-007 (High): one press, one action. Widgets that own
    // arrow keys (Select/Menu/Tabs/Slider) preventDefault them; their handlers
    // run on the event TARGET — strictly before this document-level BUBBLE
    // listener — so the flag is already set here and the engine stays out.
    if (e.defaultPrevented) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    // phlix-ui-design-002 (Crit): arrows inside a modal focus-trap used to be a
    // dead zone — the engine bailed on any trap membership, so a TV remote could
    // not reach a dialog's footer controls at all. The map is now SCOPED to the
    // innermost trap subtree (containment holds: no move crosses the boundary
    // either way). A miss inside the trap behaves exactly like a page miss:
    // onEdge fires and the default is left alone.
    const active = document.activeElement as Element | null;
    const trap =
      (active?.closest('[data-focus-trap]') as HTMLElement | null) ??
      ((e.target as Element | null)?.closest?.('[data-focus-trap]') as HTMLElement | null);

    const dir = dirForKey(e.key);
    if (!dir) return;
    if (move(dir, trap)) e.preventDefault(); // miss → leave default (page scroll / player shortcuts)
  }

  function focus(target: HTMLElement | string | null): void {
    if (!target) return;
    if (typeof target === 'string') {
      if (typeof document === 'undefined') return;
      document.querySelector<HTMLElement>(target)?.focus();
      return;
    }
    target.focus();
  }

  function focusFirst(): void {
    orderedRegistry()[0]?.focus();
  }

  // Additive AD-9 seam (S534): pure pass-through to the shared layer memory —
  // no key handling, no focus movement, desktop posture untouched.
  const layerDepth = (): number => sharedLayerFocusStack.depth();
  const clearLayerFocus = (): void => sharedLayerFocusStack.clear();

  onMounted(() => {
    if (typeof document !== 'undefined') document.addEventListener('keydown', onKeydown);
    // ui-shell-030: the geometry movers invalidate the rect cache. Passive
    // listeners (useHeaderHideOnScroll precedent) — this path never prevents
    // a scroll, it only drops stale measurements.
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', invalidateRects, { passive: true });
      window.addEventListener('resize', invalidateRects, { passive: true });
    }
  });
  onBeforeUnmount(() => {
    if (typeof document !== 'undefined') document.removeEventListener('keydown', onKeydown);
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', invalidateRects);
      window.removeEventListener('resize', invalidateRects);
    }
  });

  return { focus, move, focusFirst, layerDepth, clearLayerFocus, registry: focusableRegistry };
}

/* ------------------------------------------------------------------ *
 * Focus tokens — S-ui-shell-21 (phlix-ui-shell-029), identity-reshaped *
 * by phlix-ui__shell::S-shell-005 (findings ui-shell-005/053)         *
 *                                                                     *
 * Scroll position alone does not restore a TV session: after a pop,   *
 * focus lands on <body> and the D-pad arrows scroll the window         *
 * instead of moving between tiles. `createPhlixApp` captures a token  *
 * on every push and replays it on the matching pop, so the walk        *
 * resumes exactly where the viewer left it.                            *
 *                                                                     *
 * ui-shell-005 is the OTHER half of that sentence. The token this     *
 * seam shipped with was a `tag:nth-of-type(k)` chain, and in a        *
 * virtualized grid `k` is a SLOT IN THE CURRENT WINDOW, not the item  *
 * the viewer stood on: the grid re-windows on scroll, so the pop      *
 * resolved to a DIFFERENT card (or to nothing, and focus went to      *
 * <body>). A wrong card is worse than a miss — it silently moves the  *
 * remote to a title the viewer never chose. The token is therefore    *
 * IDENTITY-FIRST: a host's `data-focus-id` stamp names the item, and  *
 * the positional chain survives only as the last resort for DOM that  *
 * carries no identity at all. The restore is additionally deferred    *
 * one animation frame, because `createPhlixApp` asks for it from      *
 * inside `scrollBehavior`, whose return value is the scroll the router *
 * applies NEXT — restoring there ran before the window had moved.     *
 * ------------------------------------------------------------------ */

/** Valid CSS identifier for the `#id` shortcut (documented selector syntax). */
const ID_TOKEN_RE = /^[A-Za-z][A-Za-z0-9_-]*$/;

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
export const FOCUS_ID_ATTR = 'data-focus-id';

/**
 * A control that can actually take focus. A virtualized card's root is an
 * `<article>` — `focus()` on it is a SILENT no-op — so an identity that
 * names a container has to be entered through its first real control.
 */
const RESTORE_FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** True when `v` holds a control byte, which no quoted CSS string can carry. */
function hasControlByte(v: string): boolean {
  for (let i = 0; i < v.length; i += 1) {
    const c = v.charCodeAt(i);
    if (c <= 0x1f || c === 0x7f) return true;
  }
  return false;
}

/**
 * The `[data-focus-id="…"]` selector naming `value`, or null when the value
 * cannot be one. `\` and `"` are escaped because they are the only two
 * characters a double-quoted CSS attribute value cannot carry verbatim; the
 * value itself is NOT trimmed, because the selector has to match the
 * attribute the host actually wrote, whitespace included.
 */
function focusIdToken(value: string): string | null {
  if (value.trim() === '' || hasControlByte(value)) return null;
  const escaped = value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `[${FOCUS_ID_ATTR}="${escaped}"]`;
}

/** One `tag:nth-of-type(k)` segment; `k` only when the parent has tag twins. */
function pathSegment(node: Element): string {
  const tag = node.tagName.toLowerCase();
  const parent = node.parentElement;
  if (!parent) return tag;
  let twins = 0;
  let index = 0;
  for (const sibling of parent.children) {
    if (sibling.tagName === node.tagName) {
      twins += 1;
      if (sibling === node) index = twins;
    }
  }
  // `twins > 1` is CSS-selector arithmetic (emit an :nth-of-type qualifier only
  // when the tag is ambiguous), not a user-visible plural; no noun is inflected.
  // eslint-disable-next-line plural/no-hand-rolled-plural -- false positive on selector build
  return twins > 1 ? `${tag}:nth-of-type(${index})` : tag;
}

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
export function captureFocusToken(): string | null {
  if (typeof document === 'undefined') return null;
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || active === document.body || active === document.documentElement) {
    return null;
  }
  // ui-shell-005 — IDENTITY FIRST. Walk from the focused control up toward
  // <body> and stop at the nearest `data-focus-id`: that names the ITEM, which
  // survives a virtualized re-window, whereas a positional chain names a SLOT IN
  // THE CURRENT WINDOW and re-resolves to a different card after the band
  // slides. The `pathSegment` tail from the identity anchor down to `active`
  // keeps sub-card precision (which control inside the card held focus), and a
  // card's OWN internals never re-window, so that tail is stable. Only when
  // nothing on the chain carries an identity does the walk fall through to the
  // pre-existing `#id` shortcut and the body-anchored nth-of-type chain — the
  // last-resort address for DOM a host never stamped.
  const segments: string[] = [];
  let node: Element | null = active;
  while (node && node !== document.body) {
    segments.unshift(pathSegment(node));
    const focusId = node.getAttribute(FOCUS_ID_ATTR);
    if (focusId !== null) {
      const idToken = focusIdToken(focusId);
      if (idToken !== null) {
        // The `segments.length > 1` test chooses between two CONNECTOR shapes of
        // a CSS path (with/without a descendant tail) — no noun, no plural.
        // eslint-disable-next-line plural/no-hand-rolled-plural -- false positive on selector build
        return idToken + (segments.length > 1 ? ' > ' + segments.slice(1).join(' > ') : '');
      }
      // An unusable stamp (empty / control byte) must NOT anchor the chain —
      // keep climbing so a real identity, an id, or the positional fallback
      // still produces a resolvable token.
    }
    if (node.id && ID_TOKEN_RE.test(node.id)) {
      // Anchor the rest of the chain at the nearest stable ancestor id. The
      // `segments.length > 1` test chooses between two CONNECTOR shapes of a CSS
      // path (with/without a descendant tail) — no noun, no plural.
      // eslint-disable-next-line plural/no-hand-rolled-plural -- false positive on selector build
      return '#' + node.id + (segments.length > 1 ? ' > ' + segments.slice(1).join(' > ') : '');
    }
    node = node.parentElement;
  }
  return segments.length > 0 ? segments.join(' > ') : null;
}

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
export function restoreFocusToken(token: string): boolean {
  if (typeof document === 'undefined') return false;
  let el: HTMLElement | null;
  try {
    el = document.querySelector<HTMLElement>(token);
  } catch {
    return false; // malformed token (older DOM) → honest miss, never throw in a router hook
  }
  if (!el) return false;
  // ui-shell-005: an identity token names the CARD, whose root is normally a
  // non-focusable `<article>` — `.focus()` there is a SILENT no-op, so the pop
  // would land on nothing. Enter the container through its first real control.
  // A token that already names a focusable element (every pre-existing `#id` /
  // positional case) takes the direct branch, byte-identical to before.
  const inner = el.matches(RESTORE_FOCUSABLE) ? el : el.querySelector<HTMLElement>(RESTORE_FOCUSABLE);
  const target = inner ?? el;
  target.focus();
  const maybeLegacy = target as HTMLElement & { scrollIntoViewIfNeeded?: (centerIfNeeded?: boolean) => void };
  if (typeof maybeLegacy.scrollIntoViewIfNeeded === 'function') {
    maybeLegacy.scrollIntoViewIfNeeded(true);
  } else if (typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  return true;
}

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
export function restoreFocusTokenAfterScroll(token: string): Promise<boolean> {
  if (typeof requestAnimationFrame !== 'function') {
    return Promise.resolve(restoreFocusToken(token));
  }
  return new Promise<boolean>((resolve) => {
    requestAnimationFrame(() => resolve(restoreFocusToken(token)));
  });
}
