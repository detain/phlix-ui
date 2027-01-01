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

import { onBeforeUnmount, watch, nextTick, type Ref } from 'vue';
import { sharedLayerFocusStack } from '../../composables/layerFocusStack';
import { focusableRegistry } from '../../directives/focusable';

/**
 * The trap-surface DOM attribute (S-ui-once-13 / phlix-ui-once-017). Written
 * by `useFocusTrap` (activate/deactivate/unmount) and `useTeleportTrapZone`
 * (engage/release); read externally by the spatial engine's trap-scope
 * `closest()` and by host apps — tizen's back-button among them (see the
 * module-header contract note). The string is wire truth pinned in
 * `useFocusTrap.test.ts` (module + package-root barrel legs).
 */
export const FOCUS_TRAP_ATTR = 'data-focus-trap';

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
export const OVERLAY_CLOSE_ATTR = 'data-phlix-overlay-close';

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
export type InitialFocusTarget =
  | string
  | HTMLElement
  | (() => HTMLElement | string | null | undefined);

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
export const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/* Module-level scroll-lock refcount so stacked overlays (Modal + Sheet) don't
   clobber each other's saved body overflow on non-LIFO close. */
let scrollLocks = 0;
let savedOverflow = '';
function lockBodyScroll() {
  if (scrollLocks === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  scrollLocks++;
}
function unlockBodyScroll() {
  if (scrollLocks === 0) return;
  scrollLocks--;
  if (scrollLocks === 0) document.body.style.overflow = savedOverflow;
}

/* AD-9 layer focus memory (S534): every active trap holds ONE slot on this
   shared LIFO stack — the element that held focus when that layer opened.
   Closing an inner layer restores its own opener while outer layers' slots
   survive untouched; `clear` resets everything (orphan-recovery teardown). */
const layerStack = sharedLayerFocusStack;

/** How many focus layers are currently open (0 = base screen). */
export function layerFocusDepth(): number {
  return layerStack.depth();
}

/** Orphan-recovery teardown: forget all remembered openers at once. */
export function clearLayerFocus(): void {
  layerStack.clear();
}

/**
 * Where focus parks when the LAST layer closes and its remembered opener is
 * gone from the DOM (or was never a real opener at all — `body`/null): a
 * defined spatial anchor, never a silent leak to `document.body`. Resolution
 * order: explicit `[data-focus-anchor]` (hosts mark their top bar with it),
 * else the FIRST element of the live focusable registry in SPATIAL ORDER
 * (`data-focus-order` ascending, missing attrs last — the same comparator
 * `useSpatialNav`'s `orderedRegistry()` sorts by; S-ui-design-10 /
 * phlix-ui-design-062). Both sources are TV-opt-in, so a desktop app that
 * registers neither gets exactly the pre-S534 behavior (no-op park).
 */
function resolveParkTarget(): HTMLElement | null {
  const anchor = document.querySelector<HTMLElement>('[data-focus-anchor]');
  if (anchor && document.contains(anchor)) return anchor;
  const first = orderedRegistryFirst();
  return first && document.contains(first) ? first : null;
}

/**
 * First live registry element by spatial order. READ-ONLY MIRROR of
 * `useSpatialNav`'s module-local `orderedRegistry()`: that comparator is not
 * exported, and `useSpatialNav.ts` is another lane's write surface (S-02), so
 * the rule is replicated here instead of imported — the shared-read law. If
 * the engine's ordering ever changes, this mirror and its pin
 * (phlix-ui-design-062(c)) are the tripwire.
 * Same semantics as the engine: explicit `data-focus-order` (asc) wins, then
 * registry/DOM order; a missing/empty/non-finite attr sorts LAST (Infinity —
 * NOT 0: `Number(null) === 0` is the trap the engine's comment names).
 */
function orderedRegistryFirst(): HTMLElement | null {
  const orderOf = (el: HTMLElement): number => {
    const raw = el.getAttribute('data-focus-order');
    if (raw === null || raw === '') return Infinity;
    const n = Number(raw);
    return Number.isFinite(n) ? n : Infinity;
  };
  const ranked = Array.from(focusableRegistry)
    .map((el, i) => ({ el, i, order: orderOf(el) }))
    .sort((a, b) => a.order - b.order || a.i - b.i);
  return ranked.length > 0 ? ranked[0].el : null;
}

/**
 * phlix-ui-design-018: a control hidden by CSS (display:none / visibility:hidden,
 * including via an ANCESTOR — the v-show'd-row / collapsed-section shapes) is not
 * hidden by any ATTRIBUTE, so the [hidden]/aria-hidden filter let it into the
 * focus list and Tab landed on invisible controls (focus appeared to vanish).
 *
 * Mechanism, jsdom-honestly: `Element.checkVisibility()` is absent under jsdom
 * (measured: undefined on Element.prototype) and `offsetParent` is always null
 * there, so the arm is explicit `getComputedStyle`: own computed `visibility`
 * (hidden/collapse) covers self- AND ancestor-hidden controls because CSS
 * visibility INHERITS — identical in jsdom and browsers; an explicit
 * visibility:visible re-enable under a hidden ancestor computes 'visible' and is
 * kept, again matching the browser. `display` does NOT inherit, so display:none
 * (and the v-show shape) is caught by walking the element plus its ancestor
 * chain. Browsers already skip CSS-hidden focusables natively; this makes the
 * trap's list agree in every environment.
 *
 * phlix-ui__design::S-design-018 (finding ui-design-023) PERFORMANCE: the
 * chain walk is now memoized per node for the lifetime of ONE
 * `focusablesWithin` pass (the `chain` map: "this node or an ancestor of it
 * is display:none"), so the pass costs one `getComputedStyle` per candidate
 * plus one per SHARED ancestor — not one per candidate per chain hop. The
 * verdict logic above is byte-for-byte unchanged; only the call count moved.
 * The map is deliberately pass-scoped, never module- or activation-scoped:
 * visibility is always read fresh from the candidate's own style (it is the
 * one arm that cannot be inherited from a cached ancestor's verdict under
 * jsdom), and a display-chain verdict that outlived its pass could re-admit
 * a hidden control into the Tab ring or drop a shown one — the exact
 * behavior change this refactor is forbidden to make.
 */
function isCssHidden(el: HTMLElement, chain: Map<HTMLElement, boolean>): boolean {
  const own = getComputedStyle(el);
  if (own.visibility === 'hidden' || own.visibility === 'collapse') return true;
  const known = chain.get(el);
  if (known !== undefined) return known;
  if (own.display === 'none') {
    chain.set(el, true);
    return true;
  }
  // Walk up until a node is already judged this pass; every node visited on
  // the way shares the verdict we settle on (none of them is display:none —
  // each was checked before being pushed — so the break-point answer IS each
  // of their answers). Reaching the document root with nothing found: false.
  let hidden = false;
  const seen: HTMLElement[] = [];
  for (let node: HTMLElement | null = el.parentElement; node !== null; node = node.parentElement) {
    const cached = chain.get(node);
    if (cached !== undefined) {
      hidden = cached;
      break;
    }
    seen.push(node);
    if (getComputedStyle(node).display === 'none') {
      hidden = true;
      break;
    }
  }
  for (const node of seen) chain.set(node, hidden);
  chain.set(el, hidden);
  return hidden;
}

/**
 * The focusables inside a subtree, trap rules applied (hidden/aria-hidden out; CSS-hidden out — phlix-ui-design-018).
 *
 * EXPORTED for `useSpatialNav`'s trap-scope mode (phlix-ui-design-002): the
 * spatial engine's map inside a [data-focus-trap] is built from THIS list, so
 * the filters above are single-sourced — a control the trap will not Tab to is
 * never an arrow landing target either. Mechanics untouched; additive only.
 */
export function focusablesWithin(root: HTMLElement): HTMLElement[] {
  // S-design-018: the cache is born and dies inside this call. One
  // getComputedStyle per node per adjudication pass, and NO verdict ever
  // crosses a pass boundary — the next Tab keystroke, re-adjudication or
  // re-activation walks fresh, so a control hidden or shown since the last
  // pass is judged by its CURRENT style (invalidation pinned by the
  // S-018(c/d/e) tests).
  const chain = new Map<HTMLElement, boolean>();
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute('hidden') && el.getAttribute('aria-hidden') !== 'true' && !isCssHidden(el, chain),
  );
}

/**
 * S-design-009: resolve one caller-named `initialFocus` target to an element
 * INSIDE the overlay surface, or `null` for "no opinion" (the caller named
 * nothing, named a selector that matches nothing, or named an element that is
 * not part of this surface).
 *
 * Containment is the security half of this seam, not tidiness: an overlay that
 * teleports to `<body>` must not be talked into parking focus on a page control
 * BEHIND itself, which would leave the trap's own container and hand the next
 * Tab/Enter to the content underneath. An element outside the surface is
 * therefore treated exactly like an unmatched selector.
 *
 * A malformed selector is a caller mistake the DOM throws on; catching it and
 * falling back is the honest posture for a focus hint — the alternative is an
 * open that renders a dialog with focus nowhere.
 */
function resolveInitialFocus(
  root: HTMLElement,
  target: InitialFocusTarget | null | undefined,
): HTMLElement | null {
  const value = typeof target === 'function' ? target() : target;
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') {
    const selector = value.trim();
    if (selector === '') return null;
    let found: HTMLElement | null;
    try {
      found = root.querySelector<HTMLElement>(selector);
    } catch {
      return null;
    }
    return found && root.contains(found) ? found : null;
  }
  return root.contains(value) ? value : null;
}

/**
 * S-design-009: where focus lands when a surface opens with NO explicit target.
 *
 * The pre-fix landing was `items[0]`, and in every one of these overlays
 * `items[0]` is the header close ✕ — so opening a dialog put the keyboard (and
 * a TV remote's OK) on the dismiss affordance. This steps over the control
 * marked {@link OVERLAY_CLOSE_ATTR} to the first real one — a form field when
 * the body has one, else the first footer action — which in ConfirmDialog is
 * the CANCEL button: the affirmative stops being one Enter from the open
 * transition.
 *
 * Two things deliberately did NOT change: the Tab ring still begins at the ✕
 * (it is still `items[0]` for wrap-around), and a surface whose ONLY control is
 * the ✕ still lands on it — falling through beats leaving focus stranded on the
 * opener inside an open dialog.
 */
function defaultOverlayLanding(items: HTMLElement[]): HTMLElement | null {
  return items.find((el) => !el.hasAttribute(OVERLAY_CLOSE_ATTR)) ?? items[0] ?? null;
}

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
export function resolveOverlayLanding(
  root: HTMLElement,
  target: InitialFocusTarget | null | undefined,
): HTMLElement | null {
  const named = resolveInitialFocus(root, target);
  const landing = named ?? defaultOverlayLanding(focusablesWithin(root));
  if (named && !named.matches(FOCUSABLE)) named.setAttribute('tabindex', '-1');
  return landing;
}

/**
 * Per-trap stack token. `opener` is what held focus at activation (restore
 * candidate); `container` is the trap's live ref, so a SURVIVING layer can be
 * found as a hand-off target when an outer one closes (phlix-ui-design-012).
 */
interface TrapHandle {
  readonly opener: HTMLElement | null;
  readonly container: Ref<HTMLElement | null>;
}

/**
 * Every currently-live trap handle, in activation order. Set insertion order
 * equals the shared stack's order for handles (push/pop flow through the same
 * lifecycle), so the LAST member is the innermost live layer. Kept here, not
 * in `layerFocusStack`, because the stack is a locked pure four+one-op core
 * with no peek accessor (S534 convergence contract).
 */
const liveTrapHandles = new Set<TrapHandle>();

function innermostLiveTrapHandle(): TrapHandle | null {
  let top: TrapHandle | null = null;
  for (const handle of liveTrapHandles) top = handle;
  return top;
}

/**
 * Remove `handle` from the shared layer stack wherever it sits, restoring every
 * slot above it untouched. LIFO fast path: mine is on top. Non-LIFO (an outer
 * layer releasing under a still-open inner one): pop & stash until my slot is
 * found, then re-push the inner slots in order — pop/push/depth are the whole
 * vocabulary here. Shared by trap `removeMyLayer` and the teleport trap-zone
 * seam below (phlix-ui-design-009) so both flows cannot drift.
 */
function popHandleAndRestoreAbove(handle: TrapHandle | null): void {
  const held: unknown[] = [];
  while (layerStack.depth() > 0) {
    const top = layerStack.pop();
    if (top === handle) break;
    held.push(top);
  }
  for (let i = held.length - 1; i >= 0; i--) layerStack.push(held[i]);
}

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
export function useFocusTrap(
  container: Ref<HTMLElement | null>,
  active: Ref<boolean>,
  opts: {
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
  } = {},
) {
  const lockScroll = opts.lockScroll ?? true;
  let prevFocus: HTMLElement | null = null;
  // The stack token is a PER-TRAP handle, never the raw opener element: two
  // layers activated while the same element (e.g. body) held focus must stay
  // distinguishable, or `isTop` is true for both and one Escape collapses the
  // whole stack again — the CU-106 defect through its degenerate door.
  let myHandle: TrapHandle | null = null;
  let locked = false;
  let layerPushed = false;

  function removeMyLayer() {
    if (!layerPushed) return;
    layerPushed = false;
    if (myHandle !== null) liveTrapHandles.delete(myHandle);
    popHandleAndRestoreAbove(myHandle);
  }

  function focusables(): HTMLElement[] {
    const root = container.value;
    if (!root) return [];
    return focusablesWithin(root);
  }

  function onKeydown(e: KeyboardEvent) {
    if (!active.value || !container.value) return;
    // CU-106 (review ui__webux #1): a key belongs to the TOP layer of the focus
    // stack, and to it alone. Every mounted trap keeps a capture-phase listener
    // on document, so without this gate ONE Escape runs `onEscape` in every open
    // layer (palette z1100 + modal z1000 collapse together), and the outer
    // trap's Tab-wrap sees focus outside its container and yanks it into the
    // buried layer while the inner trap yanks it back — a double focus move per
    // Tab. A deliberately cleared stack (clearLayerFocus, orphan-recovery) means
    // no layer accounting exists, so an empty stack falls through: a live trap
    // keeps handling its own keys exactly as pre-CU-106.
    if (layerStack.depth() > 0 && !(myHandle !== null && layerStack.isTop(myHandle))) return;
    if (e.key === 'Escape') {
      if (opts.onEscape?.()) e.preventDefault();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (items.length === 0) {
      e.preventDefault();
      container.value.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const act = document.activeElement as HTMLElement | null;
    if (!container.value.contains(act)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && act === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && act === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function activate() {
    if (!layerPushed) {
      prevFocus = document.activeElement as HTMLElement | null;
      myHandle = { opener: prevFocus, container };
      layerStack.push(myHandle);
      liveTrapHandles.add(myHandle);
      layerPushed = true;
    }
    container.value?.setAttribute(FOCUS_TRAP_ATTR, '');
    if (lockScroll) {
      lockBodyScroll();
      locked = true;
    }
    document.addEventListener('keydown', onKeydown, true);
    nextTick(() => {
      // Re-assert once the container ref is bound (e.g. mounted already-active,
      // where it was still null synchronously above) so the spatial-nav engine
      // can detect the active trap.
      container.value?.setAttribute(FOCUS_TRAP_ATTR, '');
      const root = container.value;
      if (!root) return;
      // S-design-009 landing order: the caller's named target wins, else the
      // default steps over the surface's own dismiss ✕. `items[0]` (the ✕ in
      // every header-close overlay) is now only the LAST resort — a surface
      // that offers nothing else. An empty surface still parks on the
      // container, the pre-existing posture.
      (resolveOverlayLanding(root, opts.initialFocus?.()) ?? root).focus();
    });
  }

  function deactivate() {
    container.value?.removeAttribute(FOCUS_TRAP_ATTR);
    document.removeEventListener('keydown', onKeydown, true);
    if (locked) {
      unlockBodyScroll();
      locked = false;
    }
    // CLOSE CONTRACT (see class docblock; S-ui-design-10 / phlix-ui-design-012).
    // The stack decision is made while my slot is still present: `wasTop` asks
    // whether an inner layer lives ABOVE me BEFORE removal, so an outer close
    // can no longer yank focus to the outer's opener while survivors are live.
    const hadLayer = layerPushed;
    const wasTop = hadLayer && myHandle !== null && layerStack.isTop(myHandle);
    removeMyLayer();
    myHandle = null;
    if (!hadLayer) {
      prevFocus = null;
      return;
    }
    const act = document.activeElement as HTMLElement | null;
    if (!wasTop && layerStack.depth() > 0) {
      // 1. HAND-OFF — inner layers stayed live: focus belongs to the stack,
      // never to this layer's opener. Already inside a surviving container?
      // Stay put. Stranded outside every survivor (removed node, `body`, or
      // the closing layer's own control)? Park on the innermost live layer's
      // first focusable.
      const survivor = innermostLiveTrapHandle();
      const box = survivor?.container.value ?? null;
      if (box && !box.contains(act)) (focusablesWithin(box)[0] ?? box).focus?.();
    } else if (prevFocus && prevFocus !== document.body && document.contains(prevFocus)) {
      // 2. RESTORE — a real opener wins. `document.body` is a degenerate root,
      // not a restore target: restoring to it was the silent-leak leg (and a
      // live-body focus simply stays where it already is).
      prevFocus.focus?.();
    } else if (layerStack.depth() === 0) {
      // 3. PARK — last layer gone and no real opener (null/body — the
      // opener-is-body / no-opener leak), or focus already on the degenerate
      // root (orphaned opener fell to body): resolve the anchor/ordered-
      // registry park so close never strands focus on `body`. An empty park
      // (no anchor, empty registry) is the documented desktop no-op.
      const orphaned = prevFocus !== null && !document.contains(prevFocus);
      const degenerate = !act || act === document.body || act === document.documentElement;
      if (orphaned || degenerate) resolveParkTarget()?.focus?.();
    }
    prevFocus = null;
  }

  watch(active, (v) => (v ? activate() : deactivate()), { immediate: true });
  onBeforeUnmount(() => {
    container.value?.removeAttribute(FOCUS_TRAP_ATTR);
    document.removeEventListener('keydown', onKeydown, true);
    if (locked) {
      unlockBodyScroll();
      locked = false;
    }
    // Stack hygiene: an active trap that unmounts must release its layer slot
    // without stealing focus (pre-existing posture — restore stays close-only).
    removeMyLayer();
  });
}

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
export function useTeleportTrapZone(
  container: Ref<HTMLElement | null>,
  active: Ref<boolean>,
): void {
  let myHandle: TrapHandle | null = null;
  let zoneEl: HTMLElement | null = null;

  // S-design-001 / phlix-ui__design::S-design-001 — the TV-BACK arm. tizen's
  // `createFocusTrapLayer` dispatches a bubbling Escape at the FIRST body-order
  // `[data-focus-trap]`. When a panel teleports OUT of the modal hosting it
  // (Menu's list → <body>), that first trap is the modal panel, not this zone,
  // so the press lands on a sibling surface and the modal's own CU-106 gate
  // swallows it (this zone owns the top slot). Without an arm here the press
  // dies silently and D-pad BACK is a dead end. This listener catches exactly
  // that external press and hands it to the widget: a NON-bubbling Escape
  // retargeted at the zone root, which the widget's own `@keydown` closes. It
  // never closes anything itself and never moves focus (phlix-ui-design-017
  // no-yank law) — closing and refocus stay the widget's contract.
  function onZoneEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    // Same top-layer law as useFocusTrap's CU-106 gate: a key belongs to the
    // TOP layer alone. A zone buried under a newer layer stays silent. An
    // empty stack (clearLayerFocus orphan-recovery) has no accounting, so fall
    // through exactly as the real trap does.
    if (myHandle !== null && layerStack.depth() > 0 && !layerStack.isTop(myHandle)) return;
    const root = container.value ?? zoneEl;
    if (!root) return;
    // A press whose target is already inside the zone needs no retarget — it
    // reaches the widget's own handler by normal propagation. Doubling it here
    // would run the widget's close twice; the retargeted event itself lands on
    // this guard (root contains root) and stops, so there is no loop. Only an
    // EXTERNAL press — the tizen shape aimed at a sibling trap — is redirected.
    if (root.contains(e.target as Node | null)) return;
    // bubbles:false is deliberate: document-level BUBBLE listeners exist
    // (player/shortcuts.ts, useSpatialNav.ts, useCommandPaletteHotkey.ts,
    // Player.vue) and a bubbling retarget would hand them a second Escape per
    // press. Dispatched AT the root it still fires the root's own @keydown.
    const retarget = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: false,
      cancelable: true,
    });
    root.dispatchEvent(retarget);
    // Mirror the widget's verdict onto the original press so the host sees it
    // was consumed — but only when it actually was.
    if (retarget.defaultPrevented) e.preventDefault();
  }

  function engage() {
    if (myHandle !== null) return;
    myHandle = { opener: document.activeElement as HTMLElement | null, container };
    layerStack.push(myHandle);
    liveTrapHandles.add(myHandle);
    document.addEventListener('keydown', onZoneEscape, true);
    const el = container.value;
    if (el) {
      zoneEl = el;
      el.setAttribute(FOCUS_TRAP_ATTR, '');
    }
    // v-if/Teleport mount timing: re-assert on the post-flush tick, mirroring
    // trap activate()'s nextTick re-assert, so a container swapped between the
    // open transition and commit still carries the mark.
    nextTick(() => {
      if (myHandle === null) return;
      const cur = container.value ?? zoneEl;
      if (cur) {
        zoneEl = cur;
        cur.setAttribute(FOCUS_TRAP_ATTR, '');
      }
    });
  }

  function release() {
    document.removeEventListener('keydown', onZoneEscape, true);
    (zoneEl ?? container.value)?.removeAttribute(FOCUS_TRAP_ATTR);
    zoneEl = null;
    if (myHandle !== null) liveTrapHandles.delete(myHandle);
    popHandleAndRestoreAbove(myHandle);
    myHandle = null;
  }

  watch(active, (v) => (v ? engage() : release()), { immediate: true });
  onBeforeUnmount(release);
}
