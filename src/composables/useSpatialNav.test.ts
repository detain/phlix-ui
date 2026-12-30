/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { useSpatialNav } from './useSpatialNav';
import { sharedLayerFocusStack } from './layerFocusStack';
import { focusable, focusableRegistry } from '../directives/focusable';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import Menu from '../components/ui/Menu.vue';
import Modal from '../components/ui/Modal.vue';
import HelpPopover from '../components/ui/HelpPopover.vue';

function stubRect(el: HTMLElement, x: number, y: number, w = 50, h = 50) {
  el.getBoundingClientRect = () =>
    ({ left: x, top: y, right: x + w, bottom: y + h, width: w, height: h, x, y, toJSON() {} }) as DOMRect;
}

/**
 * Layout (each 50x50):
 *   A(0,0)    B(100,0)
 *   C(0,100)  D(100,100)
 */
function makeHost(opts: { enabled?: boolean; onEdge?: (d: string) => void } = {}) {
  const enabled = ref(opts.enabled ?? false);
  let handle: ReturnType<typeof useSpatialNav>;
  const Host = defineComponent({
    directives: { focusable },
    setup() {
      handle = useSpatialNav({ enabled: () => enabled.value, onEdge: opts.onEdge });
      return () =>
        h('div', [
          h('button', { 'data-id': 'A', class: 'A' }),
          h('button', { 'data-id': 'B', class: 'B' }),
          h('button', { 'data-id': 'C', class: 'C' }),
          h('button', { 'data-id': 'D', class: 'D' }),
          h('input', { 'data-id': 'IN', class: 'IN' }),
        ]);
    },
  });
  const w = mount(Host, { attachTo: document.body });
  // apply directive + stub rects manually (mount with attachTo gives live DOM)
  const get = (cls: string) => w.find(`.${cls}`).element as HTMLElement;
  for (const [cls, x, y] of [
    ['A', 0, 0],
    ['B', 100, 0],
    ['C', 0, 100],
    ['D', 100, 100],
    ['IN', 0, 200],
  ] as Array<[string, number, number]>) {
    const el = get(cls);
    focusableRegistry.add(el);
    stubRect(el, x, y);
  }
  return { w, get, enabled, handle: handle! };
}

function fireKey(key: string, target?: HTMLElement) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  if (target) Object.defineProperty(e, 'target', { value: target });
  document.dispatchEvent(e);
  return e;
}

/**
 * Realistic dispatch (S-ui-design-02): keydown fired FROM the focused element,
 * bubbling to the document listeners — the same event path a browser produces,
 * so an element's own bubble handler (the widget pattern) runs BEFORE the
 * engine's document listener.
 */
function fireKeyAt(key: string, el: HTMLElement) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  el.dispatchEvent(e);
  return e;
}

describe('useSpatialNav', () => {
  beforeEach(() => focusableRegistry.clear());

  it('is a no-op while disabled (enabled=false)', () => {
    const { get, w } = makeHost({ enabled: false });
    get('A').focus();
    const e = fireKey('ArrowRight');
    expect(document.activeElement).toBe(get('A'));
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });

  it('enabled: arrow moves focus to the geometrically-correct element', () => {
    const { get, w } = makeHost({ enabled: true });
    get('A').focus();
    const e = fireKey('ArrowRight');
    expect(document.activeElement).toBe(get('B'));
    expect(e.defaultPrevented).toBe(true);
    // from B, down → D
    fireKey('ArrowDown');
    expect(document.activeElement).toBe(get('D'));
    // from D, left → C
    fireKey('ArrowLeft');
    expect(document.activeElement).toBe(get('C'));
    // from C, up → A
    fireKey('ArrowUp');
    expect(document.activeElement).toBe(get('A'));
    w.unmount();
  });

  it('bails on a typing target', () => {
    const { get, w } = makeHost({ enabled: true });
    get('A').focus();
    const input = get('IN');
    const e = fireKey('ArrowRight', input);
    expect(document.activeElement).toBe(get('A'));
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });

  it('bails on modifier chords', () => {
    const { get, w } = makeHost({ enabled: true });
    get('A').focus();
    const e = new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, cancelable: true });
    document.dispatchEvent(e);
    expect(document.activeElement).toBe(get('A'));
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });

  it('calls onEdge and returns false at a boundary', () => {
    const onEdge = vi.fn();
    const { get, w } = makeHost({ enabled: true, onEdge });
    get('B').focus(); // nothing to the right of B
    const e = fireKey('ArrowRight');
    expect(onEdge).toHaveBeenCalledWith('right');
    expect(document.activeElement).toBe(get('B'));
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });

  it('contains the map to a [data-focus-trap] subtree — a single-control trap never lets focus escape to the page', () => {
    // phlix-ui-design-002 reframed this from a YIELD pin to a CONTAINMENT pin:
    // at the anchor the engine bailed on ANY trap membership, so arrows were
    // dead inside dialogs; the cure keeps arrows moving but only WITHIN the
    // trap. A trap holding exactly one control must therefore still not move
    // focus — and, crucially, must not rip it out to page B at (100,0).
    const { get, w } = makeHost({ enabled: true });
    const trap = document.createElement('div');
    trap.setAttribute('data-focus-trap', '');
    document.body.appendChild(trap);
    const inner = get('A');
    trap.appendChild(inner); // move A into the trap
    inner.focus();
    const e = fireKey('ArrowRight');
    expect(document.activeElement).toBe(inner); // unchanged
    expect(e.defaultPrevented).toBe(false);
    trap.remove();
    w.unmount();
  });

  it('removes the listener on unmount', () => {
    const { get, w } = makeHost({ enabled: true });
    get('A').focus();
    w.unmount();
    // registry still has rects but listener is gone → focus unchanged
    const before = document.activeElement;
    fireKey('ArrowRight');
    expect(document.activeElement).toBe(before);
  });

  it('move() works imperatively and focusFirst/focus helpers run', () => {
    const { get, handle, w } = makeHost({ enabled: true });
    get('A').focus();
    expect(handle.move('right')).toBe(true);
    expect(document.activeElement).toBe(get('B'));
    handle.focusFirst();
    expect(document.activeElement).toBe(get('A'));
    handle.focus(get('D'));
    expect(document.activeElement).toBe(get('D'));
    handle.focus(null); // no-op
    expect(document.activeElement).toBe(get('D'));
    expect(handle.registry).toBe(focusableRegistry);
    w.unmount();
  });

  it('S534 layer seam: layerDepth()/clearLayerFocus() pass through the shared focus stack', () => {
    const { handle, w } = makeHost({ enabled: false });
    const base = handle.layerDepth();
    sharedLayerFocusStack.push({}); // opaque slots — the stack never touches them
    sharedLayerFocusStack.push({});
    expect(handle.layerDepth()).toBe(base + 2);
    handle.clearLayerFocus();
    expect(handle.layerDepth()).toBe(0);
    sharedLayerFocusStack.clear();
    w.unmount();
  });
});

describe('S-ui-design-02 — focus trap ⇄ spatial engine key routing (phlix-ui-design-002/007)', () => {
  // Cross-test hygiene: a failing pin throws BEFORE its own w.unmount(), leaking
  // its host's registry members into the next test. Those DEAD nodes keep their
  // stubbed rects, out-rank the fresh candidates on the engine's string-id tie
  // (lexicographic '10' < '5'), and `.focus()` on a detached node is a jsdom
  // no-op — turning a real conviction into an order-dependent false green
  // (measured during this lane's teeth work: pin 007(b) stayed green behind a
  // leaked host). Clear the registry before every pin so each test sees ONLY
  // its own elements, whatever ran (and failed) before it.
  beforeEach(() => focusableRegistry.clear());
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    sharedLayerFocusStack.clear();
  });

  it('phlix-ui-design-002(a): an arrow keydown inside a [data-focus-trap] reaches the engine and moves focus WITHIN the trap', () => {
    const { w } = makeHost({ enabled: true });
    const trap = document.createElement('div');
    trap.setAttribute('data-focus-trap', '');
    const t1 = document.createElement('button');
    const t2 = document.createElement('button');
    trap.append(t1, t2);
    document.body.appendChild(trap);
    // y=500 sits below every page-map control, and t1/t2 are plain buttons the
    // host never registered with v-focusable: focus landing on t2 can only
    // come from the trap-scoped pool — the finding's exact dead-zone shape.
    stubRect(t1, 0, 500);
    stubRect(t2, 100, 500);
    t1.focus();
    expect(document.activeElement).toBe(t1);
    const e = fireKeyAt('ArrowRight', t1);
    expect(document.activeElement).toBe(t2);
    expect(e.defaultPrevented).toBe(true); // the engine acted, so the default is consumed
    trap.remove();
    w.unmount();
  });

  it('phlix-ui-design-007(b): a keydown already prevented by a widget does NOT also move spatial focus (one press, one action)', () => {
    const { get, w } = makeHost({ enabled: true });
    const a = get('A');
    // Widget stand-in for the S-ui-design-06 pattern (Select/Tabs/… consume
    // arrows themselves): the control's OWN bubble handler runs on the event
    // TARGET, strictly before this engine's document-level bubble listener.
    a.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight') ev.preventDefault();
    });
    a.focus();
    fireKeyAt('ArrowRight', a);
    expect(document.activeElement).toBe(a); // engine stayed out of a consumed key
    w.unmount();
  });

  it('phlix-ui-design-002(d): a CSS-hidden control inside a trap is never an arrow landing target (d16 filter holds on the new path)', () => {
    const onEdge = vi.fn();
    const { w } = makeHost({ enabled: true, onEdge });
    const trap = document.createElement('div');
    trap.setAttribute('data-focus-trap', '');
    const t1 = document.createElement('button');
    const tHidden = document.createElement('button');
    tHidden.style.display = 'none';
    const t2 = document.createElement('button');
    trap.append(t1, tHidden, t2);
    document.body.appendChild(trap);
    stubRect(t1, 0, 500);
    stubRect(tHidden, 100, 500); // sits between the visible controls
    stubRect(t2, 200, 500);
    t1.focus();
    fireKeyAt('ArrowRight', t1);
    expect(document.activeElement).toBe(t2); // skipped the invisible neighbour
    fireKeyAt('ArrowRight', t2);
    expect(document.activeElement).toBe(t2); // nothing visible to the right…
    expect(onEdge).toHaveBeenCalledWith('right'); // …an edge, never the hidden control
    trap.remove();
    w.unmount();
  });

  it('phlix-ui-design-002(evidence): ConfirmDialog’s confirm button is arrow-reachable while the trap is open', async () => {
    const onConfirm = vi.fn();
    const open = ref(true);
    const closed: boolean[] = [];
    const Host = defineComponent({
      setup() {
        useSpatialNav({ enabled: true });
        return () =>
          h(ConfirmDialog, {
            open: open.value,
            message: 'Remove it? This cannot be undone.',
            'onUpdate:open': (v: boolean) => {
              open.value = v;
              if (!v) closed.push(v);
            },
            onConfirm,
          });
      },
    });
    const w = mount(Host, { attachTo: document.body });
    await nextTick();
    await nextTick(); // trap activation moves focus to its open landing on its own nextTick

    const panel = document.querySelector<HTMLElement>('[data-focus-trap]')!;
    expect(panel).not.toBeNull();
    const closeX = panel.querySelector<HTMLElement>('.phlix-modal__close')!;
    const footer = Array.from(panel.querySelectorAll<HTMLElement>('.phlix-modal__footer button'));
    const cancel = footer[0]!;
    const confirm = footer[1]!;
    // S-design-009 re-pin: this leg used to open on the close ✕ ("the finding's
    // dead-zone start") because that WAS the trap's landing; the contract change
    // moved the landing off the ✕ onto the first real control — Cancel here. The
    // leg's SUBJECT is untouched (the affirmative stays arrow-reachable), so the
    // ✕ is still the start of the arrow walk, just entered explicitly rather than
    // by accident of the old landing.
    expect(document.activeElement).toBe(cancel);
    expect(document.activeElement).not.toBe(closeX);
    // jsdom lays nothing out: stub a dialog-shaped geometry — X in the header
    // row, cancel + confirm in the footer row (layout stand-in, disclosed).
    stubRect(closeX, 0, 0);
    stubRect(cancel, 0, 100);
    stubRect(confirm, 120, 100);

    closeX.focus(); // start the walk from the header ✕, as this leg always meant to
    fireKeyAt('ArrowDown', closeX); // header → footer-left
    expect(document.activeElement).toBe(cancel);
    fireKeyAt('ArrowRight', cancel); // → the affirmative — the cured unreachability
    expect(document.activeElement).toBe(confirm);
    expect(confirm.getAttribute('data-testid')).toBe('confirm-dialog-affirmative');

    // Enter actuation: a real browser fires `click` on Enter for a focused
    // button; jsdom implements no activation behavior, so the UA half is
    // stood in by the click itself. The DEFECT being cured (focus
    // reachability) is proven by the two arrow moves above.
    confirm.click();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(closed).toEqual([false]); // house order law: confirm first, close last

    w.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * phlix-ui-design-009 / S-ui-design-07 — TELEPORTED-PANEL CONTAINMENT in the
 * spatial map. A Menu/HelpPopover panel is Teleport-ed to <body>, OUTSIDE the
 * [data-focus-trap] subtree that opened it. Without a trap mark on the panel
 * itself, the engine's :208-211 resolution finds NO scope for a focused panel
 * item: the candidate pool falls back to the whole-page registry and an arrow
 * can land on content BEHIND the mounted overlay. The cure rides the seam
 * from useFocusTrap.ts (useTeleportTrapZone): the mounted panel carries
 * [data-focus-trap], so `closest` scopes the pool to the panel and the page
 * behind can never win. The engine needs zero new logic — this block is the
 * proof. jsdom-honesty: the panel items are stubbed into a vertical column
 * (jsdom lays nothing out); the containment claim rides on the SCOPED POOL —
 * the background buttons live outside the panel subtree and are simply never
 * candidates — not on any particular geometric winner.
 * ------------------------------------------------------------------------- */

describe('S-ui-design-07 — teleported panel containment in the spatial map (phlix-ui-design-009)', () => {
  // Same cross-test hygiene as the S-02 block above: red pins throw before
  // their own cleanup; DEAD registry nodes keep stubbed rects and turn real
  // convictions into order-dependent false greens.
  const menuItems = [
    { label: 'Watched' },
    { label: 'Unwatched' },
    { label: 'Refresh', disabled: true },
    { label: 'Remove', danger: true },
  ];

  beforeEach(() => focusableRegistry.clear());
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    sharedLayerFocusStack.clear();
  });

  /** Page-behind pair: bgA is the registry-order fallback origin, bgB sits
   *  LEFT of everything — at the anchor it is exactly where the escape lands. */
  function mountEngineWithBackground(onEdge: (d: string) => void) {
    const Host = defineComponent({
      setup() {
        useSpatialNav({ enabled: true, onEdge });
        return () => h('div');
      },
    });
    const w = mount(Host, { attachTo: document.body });
    const bgA = document.createElement('button');
    const bgB = document.createElement('button');
    document.body.append(bgA, bgB);
    focusableRegistry.add(bgA);
    focusableRegistry.add(bgB);
    stubRect(bgA, 0, 0);
    stubRect(bgB, -200, 0);
    return { w, bgA, bgB };
  }

  it('phlix-ui-design-009(a): ArrowLeft from a modal-hosted Menu item never lands on the page behind [RED-AT-ANCHOR]', async () => {
    const onEdge = vi.fn();
    const { w: ew, bgB } = mountEngineWithBackground(onEdge);
    // Modal (its own trap active) with a Menu in the slot — the Menu panel
    // teleports to <body>, outside the modal subtree: design-009 verbatim.
    const modalOpen = ref(true);
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            Modal,
            {
              modelValue: modalOpen.value,
              'onUpdate:modelValue': (v: boolean) => (modalOpen.value = v),
            },
            { default: () => h(Menu, { items: menuItems }) },
          );
      },
    });
    const w = mount(Host, { attachTo: document.body });
    await flushPromises();
    await nextTick();
    await nextTick();
    (document.body.querySelector('.phlix-menu') as HTMLElement).click();
    await flushPromises();
    await nextTick();
    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
    expect(menu, 'menu mounted by now').not.toBeNull();
    const watched = menu.querySelector<HTMLElement>('[role="menuitem"]')!;
    expect(watched.getAttribute('tabindex')).toBe('0'); // openMenu roved focus target
    stubRect(watched, 0, 500); // column geometry, jsdom-honesty stand-in
    watched.focus();

    fireKeyAt('ArrowLeft', watched);

    // The anchor truth (measured probe): focus jumped to bgB — page BEHIND the
    // mounted teleported panel. The cure scopes the pool to the panel:
    // nothing lives left of x=0 inside it → an edge, never a background win.
    expect(document.activeElement).not.toBe(bgB);
    expect(menu.contains(document.activeElement)).toBe(true);
    expect(onEdge).toHaveBeenCalledWith('left');
    expect(modalOpen.value).toBe(true); // the containment cure changes no layer state
    w.unmount();
    ew.unmount();
  });

  it('phlix-ui-design-009(b): HelpPopover panel containment — accumulation guard [EXPECTED-PASS-AT-ANCHOR]', async () => {
    const onEdge = vi.fn();
    const { w: ew, bgB } = mountEngineWithBackground(onEdge);
    const w = mount(HelpPopover, {
      props: { helpText: 'Explain it', title: 'Help' },
      attachTo: document.body,
    });
    (document.body.querySelector('.phlix-help-popover__trigger') as HTMLElement).click();
    await flushPromises();
    await nextTick();
    await nextTick(); // trap activate re-assert (HelpPopover owns a FULL trap)
    const panel = document.querySelector<HTMLElement>('.phlix-help-popover__panel')!;
    expect(panel).not.toBeNull();
    expect(panel.hasAttribute('data-focus-trap'), 'popover panel is a live trap scope').toBe(true);
    const closeBtn = panel.querySelector<HTMLElement>('.phlix-help-popover__close button, .phlix-help-popover__close')!;
    closeBtn.focus();

    fireKeyAt('ArrowLeft', closeBtn);

    // If the panel ever LOSES its trap mark, this pin reddens exactly like
    // 009(a) reddens today: unscoped pool → bgB wins. It is green at the
    // anchor because HelpPopover already mounts a full useFocusTrap — the
    // accumulation leg proving design-009 containment holds for BOTH
    // teleported surfaces named in the finding.
    expect(document.activeElement).not.toBe(bgB);
    expect(panel.contains(document.activeElement)).toBe(true);
    w.unmount();
    ew.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * phlix-ui__shell::S-shell-027 (finding ui-shell-029) — SPATIAL ORIGIN
 * MEASURES THE REAL ACTIVEELEMENT.
 *
 * At the anchor, `originRect` resolved an active element the registry never
 * saw by falling back to `candidates[0]` — visually the page corner, so the
 * first arrow from a mid-screen, unregistered control jumped to geometry
 * computed from the corner instead of from where the user is looking. The
 * cure: measure the activeElement itself when it is visible and intersects
 * the viewport; when its position is unresolvable (body focus, zero-size,
 * fully off-viewport) the press is an honest MISS (onEdge, default left
 * alone) — never an arbitrary corner jump.
 *
 * jsdom-honesty: rects are stubbed (jsdom lays nothing out), and the keydown
 * rides the house `fireKey` document path — the engine's typing guard reads
 * the EVENT target while the origin resolution reads `document.activeElement`,
 * so these pins exercise exactly the origin contract the finding names.
 * ------------------------------------------------------------------------- */

describe('S-shell-027 — origin measures the real activeElement (ui-shell-029)', () => {
  // Cross-test hygiene as in the blocks above: red pins throw before their own
  // cleanup; DEAD registry nodes keep stubbed rects and turn convictions into
  // order-dependent false greens.
  beforeEach(() => focusableRegistry.clear());
  afterEach(() => {
    document.body.innerHTML = '';
    focusableRegistry.clear();
  });

  /**
   * Registered page map (each 50x50): the corner row A(0,0) B(100,0) with
   * C(0,100) below A, plus NEAR(50,300) sitting immediately RIGHT of the
   * unregistered MID input(0,300) — mid-viewport on jsdom's 1024x768 window.
   * ArrowRight from the corner origin lands on B; from the real input origin
   * it lands on NEAR — the two winners the anchor and the cure must disagree on.
   */
  function makeCornerHost(opts: { onEdge?: (d: string) => void } = {}) {
    const Host = defineComponent({
      setup() {
        useSpatialNav({ enabled: true, onEdge: opts.onEdge });
        return () =>
          h('div', [
            h('button', { class: 'A' }),
            h('button', { class: 'B' }),
            h('button', { class: 'C' }),
            h('input', { class: 'MID' }),
            h('button', { class: 'NEAR' }),
            h('input', { class: 'FAR' }),
          ]);
      },
    });
    const w = mount(Host, { attachTo: document.body });
    const get = (cls: string) => w.find(`.${cls}`).element as HTMLElement;
    focusableRegistry.add(get('A'));
    focusableRegistry.add(get('B'));
    focusableRegistry.add(get('C'));
    focusableRegistry.add(get('NEAR'));
    stubRect(get('A'), 0, 0);
    stubRect(get('B'), 100, 0);
    stubRect(get('C'), 0, 100);
    stubRect(get('NEAR'), 50, 300);
    stubRect(get('MID'), 0, 300); // visible, mid-viewport — NEVER registered
    stubRect(get('FAR'), 0, 5000); // unregistered, fully BELOW the viewport
    return { w, get };
  }

  it('an unregistered focused input in viewport mid-section navigates from ITS rect', () => {
    const { get, w } = makeCornerHost();
    get('MID').focus();
    expect(focusableRegistry.has(get('MID'))).toBe(false); // the finding's precondition
    const e = fireKey('ArrowRight');
    // Cure: origin = input rect (0,300) → NEAR(50,300) is the geometric win.
    // Anchor: origin = candidates[0] = corner A(0,0) → the row-0 B won instead,
    // a corner-jump away from where the viewer actually is.
    expect(document.activeElement).toBe(get('NEAR'));
    expect(e.defaultPrevented).toBe(true);
    w.unmount();
  });

  it('an off-viewport unregistered active treats the press as a miss — no corner jump', () => {
    const onEdge = vi.fn();
    const { get, w } = makeCornerHost({ onEdge });
    get('FAR').focus(); // rect (0,5000) — entirely below the 768px viewport
    const e = fireKey('ArrowDown');
    // Cure: position unresolvable → honest miss. Anchor: candidates[0] (corner
    // A) became the origin and ArrowDown jumped focus to C(0,100).
    expect(document.activeElement).toBe(get('FAR')); // focus never moved
    expect(onEdge).toHaveBeenCalledWith('down');
    expect(e.defaultPrevented).toBe(false); // page scroll keeps the key
    w.unmount();
  });

  it('an unresolvable active (body focus) treats the press as a miss — no corner jump', () => {
    const onEdge = vi.fn();
    const { w } = makeCornerHost({ onEdge });
    expect(document.activeElement).toBe(document.body); // nothing focused at all
    const e = fireKey('ArrowDown');
    // Same shape as above: body is not a position, so the press is an edge
    // call, not a navigation seeded from the page corner.
    expect(document.activeElement).toBe(document.body);
    expect(onEdge).toHaveBeenCalledWith('down');
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });

  it('a registered active still navigates from its own rect (existing path untouched)', () => {
    const onEdge = vi.fn();
    const { get, w } = makeCornerHost({ onEdge });
    get('A').focus();
    const e = fireKey('ArrowRight');
    expect(document.activeElement).toBe(get('B'));
    expect(onEdge).not.toHaveBeenCalled();
    expect(e.defaultPrevented).toBe(true);
    w.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * phlix-ui__shell::S-shell-028 (finding ui-shell-030) — GEOMETRY CACHE
 * ACROSS KEY REPEATS.
 *
 * At the anchor, every arrow-key event — including each REPEAT of a held D-pad
 * key — re-ran a full `getBoundingClientRect` sweep of the candidate pool plus
 * an origin measurement: a per-keystroke forced layout on the TV remote path.
 * The cure measures each element once per burst (a per-frame cache) and
 * invalidates on the geometry movers, `scroll` and `resize` (passive listeners,
 * the useHeaderHideOnScroll posture).
 *
 * Teeth law (S-design-018): a COUNT assertion proves the cache is consulted,
 * and a LIFECYCLE assertion proves it invalidates — a never-invalidating cache
 * passes every count pin while shipping a focus ring on stale geometry, the
 * defect inverted. Both halves are pinned here: counts (registry pool AND trap
 * pool), scroll/resize re-measure, a behavioral staleness-then-freshness pin,
 * and the unmount detach duty.
 * ------------------------------------------------------------------------- */

describe('S-shell-028 — rect cache across arrow-repeat bursts (ui-shell-030)', () => {
  // Cross-test hygiene as in the blocks above: red pins throw before their own
  // cleanup; DEAD registry nodes keep stubbed rects and turn convictions into
  // order-dependent false greens.
  beforeEach(() => focusableRegistry.clear());
  afterEach(() => {
    document.body.innerHTML = '';
    focusableRegistry.clear();
  });

  /** Wrap `getBoundingClientRect` on each element, returning a live call counter. */
  function countRects(els: HTMLElement[]): () => number {
    let calls = 0;
    for (const el of els) {
      const read = el.getBoundingClientRect.bind(el);
      el.getBoundingClientRect = () => {
        calls += 1;
        return read();
      };
    }
    return () => calls;
  }

  /** Hold the key: `n` arrow-keydowns dispatched on the document (the house burst path). */
  function burst(key: string, n: number): void {
    for (let i = 0; i < n; i += 1) fireKey(key);
  }

  // makeHost's pool: A(0,0) B(100,0) C(0,100) D(100,100) IN(0,200) — 5 members.
  // Held ArrowDown from A walks A→C→IN then edges: the burst's ONE pass is
  // exactly 5 measurements (every repeat after the first rides the cache).
  // At the anchor each of the 6 repeats paid pool(5)+origin(1)=6 → 36.
  it('one burst of 6 arrow-repeats pays ONE getBoundingClientRect pass, not six', () => {
    const onEdge = vi.fn();
    const { get, w } = makeHost({ enabled: true, onEdge });
    const els = ['A', 'B', 'C', 'D', 'IN'].map(get);
    const calls = countRects(els);
    get('A').focus();

    burst('ArrowDown', 6);

    expect(calls()).toBe(5); // one pass-worth for the 5-element pool — NOT 6 × 5
    // Behavior untouched: the walk still lands A→C→IN, then honest edges.
    expect(document.activeElement).toBe(get('IN'));
    expect(onEdge).toHaveBeenCalledTimes(4); // presses 3–6 found nothing below IN
    w.unmount();
  });

  it('a scroll between bursts re-measures: the second burst pays a fresh pass', () => {
    const { get, w } = makeHost({ enabled: true });
    const els = ['A', 'B', 'C', 'D', 'IN'].map(get);
    const calls = countRects(els);
    get('A').focus();

    burst('ArrowDown', 2); // A→C→IN: one pass
    expect(calls()).toBe(5);

    window.dispatchEvent(new Event('scroll')); // the geometry moved
    burst('ArrowDown', 1); // edge at IN — but the pool must be RE-measured

    // Without invalidation this stays at 5 (permanent staleness — the defect
    // inverted); the anchor pays 6 per repeat regardless.
    expect(calls()).toBe(10);
    w.unmount();
  });

  it('a resize between bursts re-measures too', () => {
    const { get, w } = makeHost({ enabled: true });
    const els = ['A', 'B', 'C', 'D', 'IN'].map(get);
    const calls = countRects(els);
    get('A').focus();

    burst('ArrowDown', 2); // one pass: 5
    window.dispatchEvent(new Event('resize')); // viewport reflowed
    burst('ArrowDown', 1); // fresh pass: 5 more

    expect(calls()).toBe(10);
    w.unmount();
  });

  it('within a burst the cache IS the geometry (stale until scroll), fresh after it', () => {
    // The behavioral pair the count pins cannot see: a rect that moves WITHOUT
    // a geometry-mover event stays cached for the rest of the burst (proof the
    // cache is actually consulted — the anchor navigates from the NEW rect
    // immediately), and a scroll makes the NEXT burst navigate from the fresh
    // rect (proof invalidation restores truth — a never-invalidating cache
    // navigates from the stale rect forever).
    const onEdge = vi.fn();
    const { get, w } = makeHost({ enabled: true, onEdge });
    get('A').focus();

    fireKey('ArrowRight'); // pool pass; A→B
    expect(document.activeElement).toBe(get('B'));

    stubRect(get('C'), 200, 0); // C teleports RIGHT of B — no scroll/resize fires
    fireKey('ArrowRight'); // cached geometry still says C is at (0,100) → edge
    expect(document.activeElement).toBe(get('B')); // rode the cache (anchor: C wins here)
    expect(onEdge).toHaveBeenCalledWith('right');

    window.dispatchEvent(new Event('scroll')); // invalidate
    fireKey('ArrowRight'); // fresh pass: C(200,0) is the right-of-B winner
    expect(document.activeElement).toBe(get('C'));
    w.unmount();
  });

  it('the trap-scoped pool shares the cache: one pass per trap burst', () => {
    // phlix-ui-design-002's scoped path (plain dialog chrome, NOT in the
    // registry) measures through the same rectOf — two buttons, one burst of
    // two repeats pays 2 measurements; the anchor pays (2 pool + 1 origin) × 2 = 6.
    const onEdge = vi.fn();
    const { w } = makeHost({ enabled: true, onEdge });
    const trap = document.createElement('div');
    trap.setAttribute('data-focus-trap', '');
    const t1 = document.createElement('button');
    const t2 = document.createElement('button');
    trap.append(t1, t2);
    document.body.appendChild(trap);
    stubRect(t1, 0, 500);
    stubRect(t2, 100, 500);
    const calls = countRects([t1, t2]);
    t1.focus();

    fireKeyAt('ArrowRight', t1); // t1→t2: the pool pass
    fireKeyAt('ArrowRight', t1); // repeat: edge at t2 — every rect cached

    expect(calls()).toBe(2); // one pass — NOT 6
    expect(document.activeElement).toBe(t2);
    expect(onEdge).toHaveBeenCalledTimes(1);
    trap.remove();
    w.unmount();
  });

  it('unmount detaches the geometry-mover listeners (no window leak per engine)', () => {
    const seen = { add: [] as string[], remove: [] as string[] };
    const origAdd = window.addEventListener.bind(window);
    const origRemove = window.removeEventListener.bind(window);
    window.addEventListener = ((type: string, ...rest: unknown[]) => {
      seen.add.push(type);
      return origAdd(type, rest[0] as EventListenerOrEventListenerObject, rest[1] as AddEventListenerOptions);
    }) as typeof window.addEventListener;
    window.removeEventListener = ((type: string, ...rest: unknown[]) => {
      seen.remove.push(type);
      return origRemove(type, rest[0] as EventListenerOrEventListenerObject);
    }) as typeof window.removeEventListener;
    try {
      const { w } = makeHost({ enabled: true });
      w.unmount();
    } finally {
      window.addEventListener = origAdd;
      window.removeEventListener = origRemove;
    }
    expect(seen.add.filter((t) => t === 'scroll' || t === 'resize')).toHaveLength(2);
    expect(seen.remove.filter((t) => t === 'scroll' || t === 'resize')).toHaveLength(2);
  });
});
