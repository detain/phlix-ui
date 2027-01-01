/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import {
  useFocusTrap,
  focusablesWithin,
  layerFocusDepth,
  clearLayerFocus,
  useTeleportTrapZone,
  FOCUS_TRAP_ATTR,
  type InitialFocusTarget,
} from './useFocusTrap';
import { focusableRegistry } from '../../directives/focusable';
import Modal from './Modal.vue';
import { THEME_TV_ATTR } from '../../composables/useTheme';
import {
  FOCUS_TRAP_ATTR as RootFocusTrapAttr,
  THEME_TV_ATTR as RootThemeTvAttr,
} from '../../index';

function makeHarness(startActive = false) {
  const active = ref(startActive);
  const Host = defineComponent({
    setup() {
      const container = ref<HTMLElement | null>(null);
      useFocusTrap(container, active, { lockScroll: false });
      return () => h('div', { ref: container, class: 'trap' }, [h('button', 'ok')]);
    },
  });
  const w = mount(Host, { attachTo: document.body });
  return { w, active, el: () => w.find('.trap').element as HTMLElement };
}

describe('useFocusTrap data-focus-trap attribute', () => {
  it('adds data-focus-trap on activate and removes on deactivate', async () => {
    const { w, active, el } = makeHarness(false);
    expect(el().hasAttribute('data-focus-trap')).toBe(false);
    active.value = true;
    await w.vm.$nextTick();
    expect(el().hasAttribute('data-focus-trap')).toBe(true);
    active.value = false;
    await w.vm.$nextTick();
    expect(el().hasAttribute('data-focus-trap')).toBe(false);
    w.unmount();
  });

  it('is present when mounted already active', async () => {
    const { w, el } = makeHarness(true);
    await w.vm.$nextTick();
    expect(el().hasAttribute('data-focus-trap')).toBe(true);
    w.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * S534 — AD-9 layer focus memory: stacked layers remember their own opener,
 * outer memory survives inner closes, and an orphaned-opener close parks on a
 * defined spatial anchor instead of leaking focus to `document.body`.
 * Single-layer restore above stays byte-identical (AC2).
 * ------------------------------------------------------------------------- */

const mk = (cls: string, label: string) => {
  const el = document.createElement('button');
  el.className = cls;
  el.textContent = label;
  return el;
};

function layer(cls: string) {
  const active = ref(false);
  const Host = defineComponent({
    setup() {
      const container = ref<HTMLElement | null>(null);
      useFocusTrap(container, active, { lockScroll: false });
      return () =>
        h('div', { ref: container, class: cls }, [h('button', { class: `${cls}__a` }, 'a')]);
    },
  });
  const w = mount(Host, { attachTo: document.body });
  return { w, active, inner: () => w.find(`.${cls}__a`).element as HTMLElement };
}

describe('S534 layer focus memory — stacked push/pop', () => {
  beforeEach(() => clearLayerFocus());
  afterEach(() => {
    focusableRegistry.clear();
    document.body.innerHTML = '';
    clearLayerFocus();
  });

  it('push on open, pop on close — depth tracks the layer lifecycle', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const sheet = layer('sheet');
    expect(layerFocusDepth()).toBe(0);
    sheet.active.value = true;
    await nextTick();
    expect(layerFocusDepth()).toBe(1);
    sheet.active.value = false;
    await nextTick();
    expect(layerFocusDepth()).toBe(0);
    sheet.w.unmount();
  });

  it('body opener keeps the pre-S534 restore path (park must not fire for a live body)', async () => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    const sheet = layer('sheet0');
    sheet.active.value = true;
    await nextTick();
    const anchor = mk('anchor', 'topbar');
    anchor.setAttribute('data-focus-anchor', '');
    document.body.appendChild(anchor);
    sheet.active.value = false;
    await nextTick();
    // prevFocus was <body> (still in the DOM): restore runs, park stays silent.
    expect(document.activeElement).not.toBe(anchor);
    sheet.w.unmount();
  });

  it('Modal-over-Sheet: inner close restores the INNER layer opener; outer memory intact (depth + restore)', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();

    const sheet = layer('sheet');
    sheet.active.value = true;
    await nextTick();
    sheet.inner().focus(); // focus sits inside the sheet when the modal opens
    expect(layerFocusDepth()).toBe(1);

    const modal = mount(Modal, { props: { modelValue: true, title: 'Over' }, attachTo: document.body });
    await nextTick();
    expect(layerFocusDepth()).toBe(2);

    modal.setProps({ modelValue: false });
    await modal.vm.$nextTick();
    // Inner layer restored ITS opener — the sheet's button, not the page opener.
    expect(document.activeElement).toBe(sheet.inner());
    // Outer layer's memory survived the inner close — closing the sheet now
    // still walks focus back to the page opener.
    expect(layerFocusDepth()).toBe(1);
    sheet.active.value = false;
    await nextTick();
    expect(document.activeElement).toBe(opener);
    expect(layerFocusDepth()).toBe(0);
    modal.unmount();
    sheet.w.unmount();
  });

  it('outer layer unmounting under a still-open inner one leaves the inner slot intact; inner orphan parks', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const anchor = mk('anchor', 'topbar');
    anchor.setAttribute('data-focus-anchor', '');
    document.body.appendChild(anchor);

    const sheet = layer('sheet');
    sheet.active.value = true;
    await nextTick();
    sheet.inner().focus();
    const top = layer('top');
    top.active.value = true;
    await nextTick();
    await nextTick(); // activate() re-asserts focus inside its own nextTick — two flushes
    expect(layerFocusDepth()).toBe(2);

    sheet.w.unmount(); // non-LIFO: outer dies first, WITHOUT stealing focus
    expect(layerFocusDepth()).toBe(1); // inner slot survived untouched
    expect(document.activeElement).toBe(top.inner());

    top.active.value = false; // its opener lived inside the removed sheet → orphaned
    await nextTick();
    expect(layerFocusDepth()).toBe(0);
    expect(document.activeElement).toBe(anchor); // parked, not dangling on body
    top.w.unmount();
  });

  it('orphaned opener on the LAST layer parks on [data-focus-anchor] — never dangles on body', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const anchor = mk('anchor', 'topbar');
    anchor.setAttribute('data-focus-anchor', '');
    document.body.appendChild(anchor);

    const sheet = layer('sheet');
    sheet.active.value = true;
    await nextTick();

    opener.remove(); // the opener is yanked out from under the layer
    sheet.active.value = false;
    await nextTick();
    expect(document.activeElement).toBe(anchor);
    expect(document.activeElement).not.toBe(document.body);
    sheet.w.unmount();
  });

  it('no explicit anchor → parks on the first live focusable in the spatial registry', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const parkA = mk('park-a', 'A');
    const parkB = mk('park-b', 'B');
    document.body.append(parkA, parkB);
    focusableRegistry.add(parkB); // insertion order: B first
    focusableRegistry.add(parkA);

    const sheet = layer('sheet');
    sheet.active.value = true;
    await nextTick();
    opener.remove();
    sheet.active.value = false;
    await nextTick();
    expect(document.activeElement).toBe(parkB);
    sheet.w.unmount();
  });

  it('desktop posture: no anchor, empty registry → orphan close changes nothing (pre-S534 byte-identical)', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const sheet = layer('sheet');
    sheet.active.value = true;
    await nextTick();
    await nextTick();
    opener.remove();
    sheet.active.value = false;
    await nextTick();
    // Park is SILENT with no anchor and an empty registry: the close performs no
    // focus op at all (focus sits where the trap left it until the DOM itself
    // drops it on unmount) — exactly the pre-S534 posture, byte for byte.
    expect(document.activeElement).toBe(sheet.inner());
    sheet.w.unmount();
    expect(document.activeElement).toBe(document.body);
  });

  it('in-DOM opener restore wins over the anchor (single-layer flow unchanged)', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const anchor = mk('anchor', 'topbar');
    anchor.setAttribute('data-focus-anchor', '');
    document.body.appendChild(anchor);

    const sheet = layer('sheet');
    sheet.active.value = true;
    await nextTick();
    sheet.active.value = false;
    await nextTick();
    expect(document.activeElement).toBe(opener);
    sheet.w.unmount();
  });

  it('clearLayerFocus tears the whole stack down without breaking close-time restore', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const sheet = layer('sheet');
    sheet.active.value = true;
    await nextTick();
    clearLayerFocus();
    expect(layerFocusDepth()).toBe(0);
    sheet.active.value = false;
    await nextTick();
    // Per-instance memory still restores its live opener after a global clear.
    expect(document.activeElement).toBe(opener);
    sheet.w.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * CU-106 (review ui__webux #1) — keyboard ROUTING with two live traps. The
 * S534 pins above prove focus MEMORY across stacked layers; nothing here
 * before this block proved which layer a key belongs to. Repro from the
 * review: Ctrl+K palette (z1100) over the PluginsPage install modal (z1000) —
 * one Escape collapsed the whole stack, and Tab double-routed between the
 * two capture-phase listeners. The gate: only the top of the shared focus
 * stack handles Escape/Tab; a deliberately cleared stack falls through.
 * ------------------------------------------------------------------------- */

describe('CU-106 stacked-layer keyboard routing', () => {
  const escapeLog: string[] = [];

  function routedLayer(cls: string) {
    const active = ref(false);
    const Host = defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null);
        useFocusTrap(container, active, {
          lockScroll: false,
          onEscape: () => {
            escapeLog.push(cls);
            return true;
          },
        });
        return () =>
          h('div', { ref: container, class: cls }, [
            h('button', { class: `${cls}__a` }, 'a'),
            h('button', { class: `${cls}__b` }, 'b'),
          ]);
      },
    });
    const w = mount(Host, { attachTo: document.body });
    return {
      w,
      active,
      a: () => w.find(`.${cls}__a`).element as HTMLElement,
      b: () => w.find(`.${cls}__b`).element as HTMLElement,
    };
  }

  const pressKey = (init: KeyboardEventInit) =>
    document.dispatchEvent(new KeyboardEvent('keydown', { cancelable: true, ...init }));

  beforeEach(() => {
    escapeLog.length = 0;
    clearLayerFocus();
  });
  afterEach(() => {
    focusableRegistry.clear();
    document.body.innerHTML = '';
    clearLayerFocus();
  });

  async function openStacked() {
    const outer = routedLayer('outer');
    outer.active.value = true;
    await nextTick();
    await nextTick(); // activate() focuses its first item on its own nextTick
    outer.b().focus(); // palette opens over the modal's focused control
    const inner = routedLayer('inner');
    inner.active.value = true;
    await nextTick();
    await nextTick();
    expect(layerFocusDepth()).toBe(2);
    return { outer, inner };
  }

  it('ONE Escape reaches ONLY the top layer — the outer trap never fires', async () => {
    const { inner } = await openStacked();
    expect(document.activeElement).toBe(inner.a());
    pressKey({ key: 'Escape' });
    expect(escapeLog).toEqual(['inner']); // exactly one handler ran
  });

  it('two layers that captured the SAME opener element still route to the top only', async () => {
    // Both traps record document.body as their restore target (the opener was
    // unfocused when each activated). If the stack tokens are the raw elements,
    // the two entries are indistinguishable and Escape collapses BOTH layers —
    // the exact CU-106 defect — so each trap's layer handle must be its own.
    (document.activeElement as HTMLElement | null)?.blur();
    const outer = routedLayer('outer');
    outer.active.value = true;
    await nextTick();
    await nextTick();
    (document.activeElement as HTMLElement | null)?.blur();
    const inner = routedLayer('inner');
    inner.active.value = true;
    await nextTick();
    await nextTick();
    expect(layerFocusDepth()).toBe(2);
    pressKey({ key: 'Escape' });
    expect(escapeLog).toEqual(['inner']);
  });

  it('with the top gone, the NEXT Escape falls through to the layer below', async () => {
    const { inner } = await openStacked();
    pressKey({ key: 'Escape' });
    inner.active.value = false; // palette closes; focus memory walks back
    await nextTick();
    expect(layerFocusDepth()).toBe(1);
    pressKey({ key: 'Escape' });
    expect(escapeLog).toEqual(['inner', 'outer']);
  });

  it('Tab wrap stays INSIDE the top layer — the buried trap never steals focus', async () => {
    const { outer, inner } = await openStacked();
    let outerSToleFocus = 0;
    outer.a().addEventListener('focus', () => outerSToleFocus++);
    inner.b().focus(); // last focusable of the top layer
    pressKey({ key: 'Tab' });
    expect(document.activeElement).toBe(inner.a()); // one wrap, to the top's own first
    expect(outerSToleFocus).toBe(0); // the pre-fix outer hijack would land here
  });

  it('Shift+Tab on the top layer’s FIRST control wraps back within the top layer', async () => {
    const { outer, inner } = await openStacked();
    let outerSToleFocus = 0;
    outer.b().addEventListener('focus', () => outerSToleFocus++);
    inner.a().focus();
    pressKey({ key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(inner.b());
    expect(outerSToleFocus).toBe(0);
  });

  it('cleared stack (orphan-recovery teardown) falls through: a live trap still handles', async () => {
    const { inner } = await openStacked();
    clearLayerFocus(); // host-driven full teardown: no layer accounting exists
    expect(layerFocusDepth()).toBe(0);
    inner.active.value = false; // inner goes away by its own normal teardown
    await nextTick();
    pressKey({ key: 'Escape' });
    expect(escapeLog).toEqual(['outer']); // documented empty-stack fallback:
    // a still-mounted trap is NOT silenced by the stack being gone — that
    // would strand the last overlay with no keyboard close path.
  });
});

/* ---------------------------------------------------------------------------
 * S-ui-design-10 (phlix-ui-design-012 / 062 / 063) — the close contract for
 * stacked traps:
 *  012 (Medi): an OUTER layer closing while a deeper layer is still live hands
 *      focus to the innermost surviving layer — it must NEVER yank focus back
 *      to the outer's remembered opener; and a degenerate opener (body, or the
 *      simulated-null activeElement) at a depth-0 close parks on
 *      resolveParkTarget instead of letting focus land on `document.body`.
 *  062 (Low): the depth-0 park resolves the spatial registry in SPATIAL order
 *      (`data-focus-order` ascending, missing attrs last — the comparator the
 *      useSpatialNav engine sorts by), not Set-insertion order.
 *  063 (Low): the Escape ladder over two stacked traps closes the top layer
 *      first and the dialog second (GUARD WITH TEETH — see its docblock).
 * ------------------------------------------------------------------------- */

describe('S-ui-design-10 — trap hand-off, ordered park, Esc ladder (phlix-ui-design-012/062/063)', () => {
  function design10Layer(cls: string, onEscape?: () => boolean | void) {
    const active = ref(false);
    const Host = defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null);
        useFocusTrap(container, active, { lockScroll: false, onEscape });
        return () =>
          h('div', { ref: container, class: cls }, [h('button', { class: `${cls}__a` }, 'a')]);
      },
    });
    const w = mount(Host, { attachTo: document.body });
    return {
      w,
      active,
      box: () => w.find(`.${cls}`).element as HTMLElement,
      a: () => w.find(`.${cls}__a`).element as HTMLElement,
    };
  }

  const pressEscape = () =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));

  const focusInside = (box: HTMLElement): boolean =>
    box.contains(document.activeElement) && document.activeElement !== document.body;

  beforeEach(() => clearLayerFocus());
  afterEach(() => {
    focusableRegistry.clear();
    document.body.innerHTML = '';
    clearLayerFocus();
  });

  /* phlix-ui-design-012 hand-off leg (pin a): closing an outer layer under a
     live inner one belongs to the stack, not to the outer's opener. RED at the
     anchor base: deactivate() restores prevFocus unconditionally. */
  it('phlix-ui-design-012(a1): outer close under a live inner layer never pulls focus to the outer opener — it stays inside the survivor', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const outer = design10Layer('d10-outer');
    outer.active.value = true;
    await nextTick();
    await nextTick();
    outer.a().focus();
    const inner = design10Layer('d10-inner');
    inner.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(inner.a());
    expect(layerFocusDepth()).toBe(2);

    outer.active.value = false;
    await nextTick();
    expect(layerFocusDepth()).toBe(1);
    expect(document.activeElement).not.toBe(opener); // the yank the finding names
    expect(focusInside(inner.box())).toBe(true); // hand-off contract: focus stays in the survivor

    inner.active.value = false;
    await nextTick();
    inner.w.unmount();
    outer.w.unmount();
  });

  it('phlix-ui-design-012(a2): focus stranded on the closing outer control parks into the innermost live layer', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const outer = design10Layer('d10-outer2');
    outer.active.value = true;
    await nextTick();
    await nextTick();
    outer.a().focus();
    const inner = design10Layer('d10-inner2');
    inner.active.value = true;
    await nextTick();
    await nextTick();
    outer.a().focus(); // focus sits inside the layer that is about to close

    outer.active.value = false;
    await nextTick();
    expect(document.activeElement).not.toBe(opener);
    expect(document.activeElement).toBe(inner.a()); // parked on the survivor's first focusable

    inner.active.value = false;
    await nextTick();
    inner.w.unmount();
    outer.w.unmount();
  });

  /* phlix-ui-design-012 degenerate-opener leg (pin b): a body/null opener is
     not a restore target — at depth 0 the close must park. RED at base:
     prevFocus===body passes the in-DOM probe (body.focus() is a silent no-op
     leaving focus on <body>), and the park branch never fires for a null
     opener at all (the old `prevFocus &&` gate). */
  it('phlix-ui-design-012(b1): body-opener close with focus already dropped to body parks on the anchor — never lands on body', async () => {
    (document.activeElement as HTMLElement | null)?.blur?.(); // opener = <body>
    const anchor = mk('anchor', 'topbar');
    anchor.setAttribute('data-focus-anchor', '');
    document.body.appendChild(anchor);
    const sheet = design10Layer('d10-body');
    sheet.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(sheet.a());
    sheet.a().remove(); // the focused node vanishes → focus falls to <body> under the live trap
    expect(document.activeElement).toBe(document.body);
    sheet.active.value = false;
    await nextTick();
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(anchor);
    sheet.w.unmount();
  });

  it('phlix-ui-design-012(b2): SIMULATED null activeElement — depth-0 close still parks (no prevFocus requirement)', async () => {
    // Own-property read-shadow on document.activeElement: the honest way to
    // exercise the `prevFocus === null` leg under jsdom (detached documents and
    // some UA states do read null). Only what the trap READS at activate time
    // is forced null; focus itself still runs through the live DOM.
    const anchor = mk('anchor', 'topbar');
    anchor.setAttribute('data-focus-anchor', '');
    document.body.appendChild(anchor);
    const sheet = design10Layer('d10-null');
    Object.defineProperty(document, 'activeElement', { configurable: true, get: () => null });
    sheet.active.value = true;
    await nextTick();
    await nextTick();
    Reflect.deleteProperty(document, 'activeElement');
    expect(document.activeElement).toBe(sheet.a()); // the shadow did not break real focus
    sheet.a().remove(); // focus falls to <body>
    expect(document.activeElement).toBe(document.body);
    sheet.active.value = false;
    await nextTick();
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(anchor);
    sheet.w.unmount();
  });

  /* phlix-ui-design-062 (pin c): RED at base — resolveParkTarget took
     focusableRegistry.values().next() (Set insertion order). With the
     registry-first element deliberately UNORDERED (sorts last) and the
     spatially-first element registered last, the base parks wrong. */
  it('phlix-ui-design-062(c): depth-0 park resolves the registry by data-focus-order, not Set insertion order', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const un = mk('park-un', 'U'); // no data-focus-order → Infinity (sorts last)
    const hi = mk('park-hi', 'H');
    hi.setAttribute('data-focus-order', '2');
    const lo = mk('park-lo', 'L');
    lo.setAttribute('data-focus-order', '1');
    document.body.append(un, hi, lo); // DOM order: U, H, L
    focusableRegistry.add(un); // registry order: U, H, L — insertion-first is the WRONG park
    focusableRegistry.add(hi);
    focusableRegistry.add(lo);

    const sheet = design10Layer('d10-ordered');
    sheet.active.value = true;
    await nextTick();
    await nextTick();
    opener.remove(); // orphaned opener → the depth-0 park path
    sheet.active.value = false;
    await nextTick();
    // spatial order: lo(1) < hi(2) < un(Infinity)
    expect(document.activeElement).toBe(lo);
    sheet.w.unmount();
  });

  /* phlix-ui-design-063 (pin d): ACCUMULATION GUARD WITH TEETH. The CU-106
     isTop gate already routes Escape to the frontmost layer, so this ladder
     is GREEN at the base; what was never pinned before is the ladder THROUGH
     ACTUAL CLOSING (each press deactivates exactly one layer and the focus
     walk-back rides with it). Teeth proof: ud10 teeth arm4 (strip the isTop
     gate from onKeydown) reddens this test — see REPORT §7. */
  it('phlix-ui-design-063(d): GUARD WITH TEETH — one Escape closes the top layer only, the next Escape closes the dialog', async () => {
    const opener = mk('page-opener', 'open');
    document.body.appendChild(opener);
    opener.focus();
    const dialog = design10Layer('d10-dialog', () => {
      dialog.active.value = false; // a real close, not a log push
      return true;
    });
    dialog.active.value = true;
    await nextTick();
    await nextTick();
    dialog.a().focus();
    const menu = design10Layer('d10-menu', () => {
      menu.active.value = false;
      return true;
    });
    menu.active.value = true;
    await nextTick();
    await nextTick();
    expect(layerFocusDepth()).toBe(2);

    pressEscape();
    await nextTick();
    expect(layerFocusDepth()).toBe(1); // the menu layer closed…
    expect(dialog.active.value).toBe(true); // …the dialog did NOT
    expect(document.activeElement).toBe(dialog.a()); // walked back into the dialog

    pressEscape();
    await nextTick();
    expect(layerFocusDepth()).toBe(0);
    expect(document.activeElement).toBe(opener); // dialog last, opener first — the ladder

    menu.w.unmount();
    dialog.w.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * S-ui-design-16 — phlix-ui-design-018: focusables() must filter CSS-hidden
 * elements (display:none / visibility:hidden, including via an ancestor — the
 * v-show'd-row / collapsed-section shapes). Attribute-hidden filtering
 * ([hidden] / aria-hidden) semantics are UNCHANGED, pinned as regression (d).
 * ------------------------------------------------------------------------ */
describe('focusables — CSS-hidden controls excluded (phlix-ui-design-018)', () => {
  function cssTrap(cls: string) {
    const active = ref(false);
    const Host = defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null);
        useFocusTrap(container, active, { lockScroll: false });
        return () => h('div', { ref: container, class: cls }, []);
      },
    });
    const w = mount(Host, { attachTo: document.body });
    return { w, active, box: () => w.find(`.${cls}`).element as HTMLElement };
  }

  const cssBtn = (label: string, decorate?: (el: HTMLElement) => void): HTMLElement => {
    const el = document.createElement('button');
    el.textContent = label;
    decorate?.(el);
    return el;
  };

  const pressTab = (shiftKey = false): boolean =>
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true }),
    );

  beforeEach(() => clearLayerFocus());
  afterEach(() => {
    focusableRegistry.clear();
    document.body.innerHTML = '';
    clearLayerFocus();
  });

  // (a1) RED-at-anchor driver: a trailing display:none control used to make the
  // LAST visible control think it was mid-list — Tab neither wrapped nor moved.
  it('design-018(a1): Tab wraps from the last VISIBLE control when a display:none control trails it', async () => {
    const t = cssTrap('d18-a1');
    const v1 = cssBtn('v1');
    const v2 = cssBtn('v2');
    const dn = cssBtn('dn', (el) => {
      el.style.display = 'none';
    });
    t.box().append(v1, v2, dn);
    t.active.value = true;
    await nextTick();
    await nextTick();
    v2.focus();
    const prevented = !pressTab();
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(v1);
    t.w.unmount();
  });

  // (a2) RED-at-anchor driver: a leading display:none control stole `first`,
  // so Shift+Tab from the first visible control did nothing.
  it('design-018(a2): Shift+Tab wraps to the last control when a display:none control leads the list', async () => {
    const t = cssTrap('d18-a2');
    const dn = cssBtn('dn', (el) => {
      el.style.display = 'none';
    });
    const v1 = cssBtn('v1');
    const v2 = cssBtn('v2');
    t.box().append(dn, v1, v2);
    t.active.value = true;
    await nextTick();
    await nextTick();
    v1.focus();
    const prevented = !pressTab(true);
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(v2);
    t.w.unmount();
  });

  // (b1) RED-at-anchor driver: visibility:hidden leading control was wrapped
  // ONTO (jsdom honours focus() on invisible elements; browsers refuse it —
  // either way the trap must not send focus there).
  it('design-018(b1): Tab wraps to a visibility:hidden control never — it is excluded from the list', async () => {
    const t = cssTrap('d18-b1');
    const vh = cssBtn('vh', (el) => {
      el.style.visibility = 'hidden';
    });
    const v1 = cssBtn('v1');
    const v2 = cssBtn('v2');
    t.box().append(vh, v1, v2);
    t.active.value = true;
    await nextTick();
    await nextTick();
    v2.focus();
    const prevented = !pressTab();
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(v1);
    t.w.unmount();
  });

  // (c) RED-at-anchor driver: ancestor display:none (the v-show shape) — the
  // element itself computes display:inline-block, so only the ancestor walk
  // excludes it.
  it('design-018(c): a control inside a display:none wrapper (v-show shape) is excluded from rotation', async () => {
    const t = cssTrap('d18-c');
    const wrapper = document.createElement('div');
    wrapper.style.display = 'none';
    const bH = cssBtn('hidden-in-wrapper');
    wrapper.append(bH);
    const v1 = cssBtn('v1');
    const v2 = cssBtn('v2');
    t.box().append(wrapper, v1, v2);
    t.active.value = true;
    await nextTick();
    await nextTick();
    v1.focus();
    const prevented = !pressTab(true);
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(v2);
    expect(document.activeElement).not.toBe(bH);
    t.w.unmount();
  });

  // (d1/d2) LOUD-LABELLED GREEN-at-anchor: attribute-hidden semantics stay
  // byte-identical — the filter was not touched. Regression guards, not drivers.
  it('design-018(d1) [green-at-anchor, regression]: [hidden]-attribute filtering is UNCHANGED', async () => {
    const t = cssTrap('d18-d1');
    const hidden = cssBtn('hid', (el) => el.setAttribute('hidden', ''));
    const v1 = cssBtn('v1');
    t.box().append(hidden, v1);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(v1);
    const prevented = !pressTab();
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(v1);
    expect(document.activeElement).not.toBe(hidden);
    t.w.unmount();
  });

  it('design-018(d2) [green-at-anchor, regression]: aria-hidden filtering is UNCHANGED (CSS-visible control)', async () => {
    const t = cssTrap('d18-d2');
    const aria = cssBtn('aria', (el) => el.setAttribute('aria-hidden', 'true'));
    const v1 = cssBtn('v1');
    t.box().append(aria, v1);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(v1);
    const prevented = !pressTab();
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(v1);
    expect(document.activeElement).not.toBe(aria);
    t.w.unmount();
  });

  // (e1) RED-at-anchor driver: the FIRST-focus-on-activate arm used to pick the
  // leading display:none control and land nowhere.
  it('design-018(e1): first focus on activate lands on the first VISIBLE control (display:none first)', async () => {
    const opener = cssBtn('opener');
    document.body.append(opener);
    opener.focus();
    const t = cssTrap('d18-e1');
    const dn = cssBtn('dn', (el) => {
      el.style.display = 'none';
    });
    const v1 = cssBtn('v1');
    t.box().append(dn, v1);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(v1);
    t.w.unmount();
  });

  // (e2) RED-at-anchor driver: same arm, ancestor-hidden first control.
  it('design-018(e2): first focus on activate lands on the first VISIBLE control (ancestor-hidden first)', async () => {
    const opener = cssBtn('opener');
    document.body.append(opener);
    opener.focus();
    const t = cssTrap('d18-e2');
    const wrapper = document.createElement('div');
    wrapper.style.display = 'none';
    const bH = cssBtn('hidden-in-wrapper');
    wrapper.append(bH);
    const v1 = cssBtn('v1');
    t.box().append(wrapper, v1);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(v1);
    t.w.unmount();
  });

  // (f) RED-at-anchor driver: an all-invisible container must not park focus
  // on an invisible control (zero-visible arm → container fallback, opener kept).
  it('design-018(f): visibility:hidden-only trap does not steal focus onto the invisible control', async () => {
    const opener = cssBtn('opener');
    document.body.append(opener);
    opener.focus();
    const t = cssTrap('d18-f');
    const vh = cssBtn('vh', (el) => {
      el.style.visibility = 'hidden';
    });
    t.box().append(vh);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).not.toBe(vh);
    t.w.unmount();
  });

  // (g) RED-at-anchor driver: the d10 CLOSE-CONTRACT hand-off parks on the
  // survivor's first focusable — that first must skip CSS-hidden controls
  // (parking on an invisible control strands focus on the closing layer).
  it('design-018(g): close-contract hand-off parks on the survivor FIRST VISIBLE control', async () => {
    const opener = cssBtn('opener');
    document.body.append(opener);
    opener.focus();
    const outer = cssTrap('d18-g-outer');
    const oa = cssBtn('oa');
    outer.box().append(oa);
    const inner = cssTrap('d18-g-inner');
    const dn = cssBtn('dn', (el) => {
      el.style.display = 'none';
    });
    const s1 = cssBtn('s1');
    inner.box().append(dn, s1);
    outer.active.value = true;
    await nextTick();
    await nextTick();
    inner.active.value = true;
    await nextTick();
    await nextTick();
    oa.focus(); // sit OUTSIDE the survivor so the hand-off park arm decides
    outer.active.value = false;
    await nextTick();
    expect(document.activeElement).toBe(s1);
    inner.w.unmount();
    outer.w.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * phlix-ui-design-009 / S-ui-design-07 — the TRAP-ZONE seam. A teleported
 * panel (Menu list, HelpPopover body) lives OUTSIDE the DOM subtree of the
 * trap that opened it, yet must OWN its focus layer: the outer trap's Tab-wrap
 * must not yank focus out of the buried panel and its capture-phase Escape
 * must not collapse the modal underneath an open panel. The seam grants trap
 * IDENTITY without trap weight: one real layer-stack slot + the
 * [data-focus-trap] mark, NO scroll lock, and NO focus operations, ever
 * (phlix-ui-design-017 law: a zone close must not yank). Its ONE listener is
 * the S-design-001 TV-BACK arm: a capture-phase Escape that fires only while
 * the zone owns the top layer AND only for a press whose target lies OUTSIDE
 * the zone, retargeting a non-bubbling Escape at the zone root so the widget's
 * own handler closes it — closing and refocus stay the widget's contract.
 * While the zone is the top layer, the outer trap's CU-106 gate falls silent
 * and the spatial engine scopes its candidate pool to the panel subtree.
 * NOTE [RED-AT-ANCHOR: seam not exported] — at the anchor this whole block
 * reddens as a module load error; the behavioral anchor truths ride on the
 * Menu.test.ts design-009 pins (probe-measured: yank to .phlix-modal__close +
 * two-layer Escape collapse + ArrowLeft landing on a background button).
 * ------------------------------------------------------------------------- */

describe('teleport trap zone seam (phlix-ui-design-009)', () => {
  function makeZoneHarness(startZone = false) {
    const zoneActive = ref(startZone);
    const escapeCalls: number[] = [];
    const Host = defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null);
        const zone = ref<HTMLElement | null>(null);
        const trapActive = ref(true);
        useFocusTrap(container, trapActive, {
          lockScroll: false,
          onEscape: () => {
            escapeCalls.push(1);
            return true;
          },
        });
        useTeleportTrapZone(zone, zoneActive);
        return () =>
          h('div', { class: 'root' }, [
            h('div', { ref: container, class: 'outer-trap' }, [
              h('button', { class: 'oa' }, 'a'),
              h('button', { class: 'ob' }, 'b'),
            ]),
            // Deliberately NOT inside .outer-trap: stands in for a
            // Teleport-to-body panel — the same containment shape production
            // mounts (jsdom-honesty: same-component sibling, not a real body
            // teleport; every assertion below only depends on containment).
            h('div', { ref: zone, class: 'zone-panel' }, [h('button', { class: 'z1' }, 'z1')]),
          ]);
      },
    });
    const w = mount(Host, { attachTo: document.body });
    return {
      w,
      zoneActive,
      escapeCalls,
      panel: () => w.find('.zone-panel').element as HTMLElement,
      z1: () => w.find('.z1').element as HTMLElement,
      oa: () => w.find('.oa').element as HTMLElement,
    };
  }

  beforeEach(() => clearLayerFocus());
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    focusableRegistry.clear();
    clearLayerFocus();
  });

  it('marks the zone panel [data-focus-trap] and holds exactly one stack slot while active', async () => {
    const { w, zoneActive, panel } = makeZoneHarness(false);
    await nextTick();
    await nextTick(); // outer trap activate re-assert
    expect(layerFocusDepth()).toBe(1); // outer trap only
    expect(panel().hasAttribute('data-focus-trap')).toBe(false);
    zoneActive.value = true;
    await nextTick();
    await nextTick(); // zone re-assert once the ref is bound
    expect(panel().hasAttribute('data-focus-trap'), 'spatial-scope seam for the panel').toBe(true);
    expect(layerFocusDepth()).toBe(2);
    zoneActive.value = false;
    await nextTick();
    expect(layerFocusDepth()).toBe(1);
    expect(panel().hasAttribute('data-focus-trap')).toBe(false);
    w.unmount();
  });

  it('while the zone is top, the outer trap stays silent on Tab/Escape (CU-106 gate)', async () => {
    const { w, z1, escapeCalls } = makeZoneHarness(true);
    await nextTick();
    await nextTick();
    z1().focus();
    expect(document.activeElement).toBe(z1());
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    z1().dispatchEvent(tab);
    expect(tab.defaultPrevented, 'Tab inside a live zone belongs to the panel, not the burying trap').toBe(false);
    expect(document.activeElement).toBe(z1());
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    z1().dispatchEvent(esc);
    expect(escapeCalls, 'outer onEscape must not fire while a zone owns the top layer').toEqual([]);
    expect(esc.defaultPrevented).toBe(false);
    w.unmount();
  });

  it('zone release never moves focus; the outer trap resumes owning Tab and Escape', async () => {
    const { w, zoneActive, z1, oa, escapeCalls } = makeZoneHarness(true);
    await nextTick();
    await nextTick();
    z1().focus();
    zoneActive.value = false;
    await nextTick();
    expect(document.activeElement, 'design-017 law: a zone close must never yank focus').toBe(z1());
    // Outer trap is top again: Tab with focus OUTSIDE its container takes the
    // pre-existing pull-in wrap path (:251-253), Escape reaches onEscape.
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    z1().dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(oa());
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    z1().dispatchEvent(esc);
    expect(escapeCalls.length).toBe(1);
    expect(esc.defaultPrevented).toBe(true);
    w.unmount();
  });

  /**
   * phlix-ui__design::S-design-001 — the second half of the seat's Acceptance:
   * "trap suite pins a live keydown arm on the topmost zone".
   *
   * The zone used to be identity-only: it held a layer slot and the
   * `[data-focus-trap]` mark but installed NO listener, so a tizen TV-BACK
   * press (which rings the bell on the FIRST body-order trap — the modal panel
   * a teleported menu lives outside) died silently at the outer trap's CU-106
   * gate. The arm now installed by `useTeleportTrapZone` must satisfy three
   * properties, each pinned below:
   *  1. LIVE on an EXTERNAL press — an Escape whose target is outside the zone
   *     is RETARGETED at the zone root, so the widget's own handler closes it;
   *  2. NON-BUBBLING retarget — document-level bubble listeners (player
   *     shortcuts, spatial nav, command palette) must not see a second Escape
   *     per press;
   *  3. TOPMOST-gated — a zone buried under a newer layer stays silent, exactly
   *     the CU-106 law the real traps obey.
   * Plus the verdict-consumption mirror: the original press is prevented ONLY
   * when the widget consumed the retarget.
   */
  it('S-design-001: an EXTERNAL bubbling Escape is retargeted NON-bubbling onto the zone root; the outer trap stays silent', async () => {
    const { w, z1, escapeCalls, panel, oa } = makeZoneHarness(true);
    await nextTick();
    await nextTick();
    expect(layerFocusDepth()).toBe(2);

    // Stand in for the widget's own `@keydown` (Menu's panel-local arm): a
    // listener on the ZONE ROOT. It records what it was handed and consumes it.
    const seen: Array<{ key: string; bubbles: boolean; atRoot: boolean }> = [];
    const rootHandler = (e: KeyboardEvent) => {
      seen.push({ key: e.key, bubbles: e.bubbles, atRoot: e.target === panel() });
      e.preventDefault();
    };
    panel().addEventListener('keydown', rootHandler);

    // The tizen shape: the press is aimed at the trap that is FIRST in body
    // order — the outer surface — because the focused row is teleported
    // outside it. So the event target is NOT inside the zone.
    oa().focus();
    expect(panel().contains(document.activeElement as Node)).toBe(false);
    const evt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    oa().dispatchEvent(evt);

    expect(seen, 'the zone root must be handed the Escape').toEqual([
      { key: 'Escape', bubbles: false, atRoot: true },
    ]);
    expect(
      escapeCalls,
      'the outer trap must never see the press — the topmost zone owns it',
    ).toEqual([]);
    expect(
      evt.defaultPrevented,
      'the widget consumed the retarget, so the original press is marked handled',
    ).toBe(true);

    panel().removeEventListener('keydown', rootHandler);
    void z1;
    w.unmount();
  });

  it('S-design-001: an unconsumed retarget leaves the original press UN-prevented (a non-dismissible widget must not swallow BACK)', async () => {
    const { w, escapeCalls, panel, oa } = makeZoneHarness(true);
    await nextTick();
    await nextTick();
    const seen: number[] = [];
    // A widget that declines to close: it does NOT preventDefault.
    const rootHandler = () => {
      seen.push(1);
    };
    panel().addEventListener('keydown', rootHandler);
    oa().focus();
    const evt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    oa().dispatchEvent(evt);
    expect(seen.length, 'the widget was still asked').toBe(1);
    expect(
      evt.defaultPrevented,
      'a non-handling zone must not report the press as consumed',
    ).toBe(false);
    expect(escapeCalls).toEqual([]);
    panel().removeEventListener('keydown', rootHandler);
    w.unmount();
  });

  it('S-design-001: a zone BURIED under a newer layer stays silent — the topmost gate holds for the arm too', async () => {
    // Two independent zone harnesses over the module-global stack: the second
    // zone engages ON TOP of the first, so the first is no longer the key owner.
    const a = makeZoneHarness(true);
    await nextTick();
    await nextTick();
    const b = makeZoneHarness(true);
    await nextTick();
    await nextTick();
    expect(layerFocusDepth(), 'outer-a + zone-a + outer-b + zone-b').toBe(4);

    const hitA: number[] = [];
    const hitB: number[] = [];
    const ha = () => hitA.push(1);
    const hb = () => hitB.push(1);
    a.panel().addEventListener('keydown', ha);
    b.panel().addEventListener('keydown', hb);

    // Dispatch at <body>: outside BOTH zones, so neither target-guard exempts it.
    const evt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(evt);

    expect(hitB, 'the TOPMOST zone owns the press').toEqual([1]);
    expect(hitA.length, 'a buried zone must not close under a live layer above it').toBe(0);
    expect(
      [...a.escapeCalls, ...b.escapeCalls],
      'no outer trap takes the key while any zone owns the top slot',
    ).toEqual([]);

    a.panel().removeEventListener('keydown', ha);
    b.panel().removeEventListener('keydown', hb);
    a.w.unmount();
    b.w.unmount();
  });

  it('S-design-001: a real keypress INSIDE the zone is never doubled — the arm defers to normal propagation', async () => {
    const { w, z1, panel, escapeCalls } = makeZoneHarness(true);
    await nextTick();
    await nextTick();
    const seen: number[] = [];
    const rootHandler = (e: KeyboardEvent) => {
      seen.push(1);
      e.preventDefault();
    };
    panel().addEventListener('keydown', rootHandler);
    z1().focus();
    // Focus sits inside the zone, so the tizen bridge retargets to activeElement
    // and the event's target IS within the zone: the widget's handler runs ONCE,
    // by ordinary propagation, with no second retarget stacked on it.
    const evt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    z1().dispatchEvent(evt);
    expect(seen.length, 'exactly one Escape reaches the widget — no doubling').toBe(1);
    expect(escapeCalls).toEqual([]);
    panel().removeEventListener('keydown', rootHandler);
    w.unmount();
  });
});

/* ---------------------------------------------------------------------------
 * S-ui-once-13 / phlix-ui-once-017 — the EXPORTED DOM CONTRACT. tizen's TV
 * back-button locates the closeable surface by the trap attribute (then
 * dispatches its synthetic Escape — see the module-header contract note in
 * useFocusTrap.ts); its 10-foot typography layer keys off the theme module's
 * tv attribute. Both names ship as constants so the consumer IMPORTS wire
 * truth instead of re-declaring a private detail a rename could silently
 * orphan. The pins convict from both sides of the seam:
 *  - value equality against the literal (the constant IS the wire value);
 *  - a live trap matched through a selector built FROM the constant (a rename
 *    of the write-side string without the constant reddens this AND the
 *    literal-based DOM assertions above — which deliberately stay literals:
 *    they are the wire-level truth the constant is pinned against);
 *  - the package-root barrel leg: drop either export line from src/index.ts
 *    and these bindings resolve `undefined` (this leg reddens, everything
 *    above stays green — the leg isolates a barrel regression exactly) and
 *    vue-tsc fails at typecheck.
 * ------------------------------------------------------------------------- */
describe('exported DOM contract (S-ui-once-13 / phlix-ui-once-017)', () => {
  it('FOCUS_TRAP_ATTR is exported and is the attribute the trap actually writes', async () => {
    expect(FOCUS_TRAP_ATTR).toBe('data-focus-trap');
    const { w, active, el } = makeHarness(false);
    active.value = true;
    await w.vm.$nextTick();
    expect(el().hasAttribute(FOCUS_TRAP_ATTR)).toBe(true);
    // The consumer-side shapes: attribute-name match + selector construction.
    expect(el().matches(`[${FOCUS_TRAP_ATTR}]`)).toBe(true);
    expect(document.querySelector(`[${FOCUS_TRAP_ATTR}]`)).not.toBeNull();
    active.value = false;
    await w.vm.$nextTick();
    expect(el().hasAttribute(FOCUS_TRAP_ATTR)).toBe(false);
    w.unmount();
  });

  it('THEME_TV_ATTR is exported as the tv-mode flag name useTheme owns', () => {
    expect(THEME_TV_ATTR).toBe('data-tv');
  });

  it('the package root barrel re-exports both contract constants', () => {
    expect(RootFocusTrapAttr).toBe('data-focus-trap');
    expect(RootThemeTvAttr).toBe('data-tv');
    expect(RootFocusTrapAttr).toBe(FOCUS_TRAP_ATTR);
    expect(RootThemeTvAttr).toBe(THEME_TV_ATTR);
  });
});

/* ---------------------------------------------------------------------------
 * S-design-009 / phlix-ui-design-009 — `initialFocus` and the DEFAULT landing.
 *
 * Two arms on one seam:
 *  (1) a layer can be TOLD where to start — the trap resolves a caller-named
 *      target at activate time (selector inside the surface, element, or a
 *      function returning either), and
 *  (2) when nothing is told, the landing is no longer `items[0]`. The built-in
 *      dismiss affordance carries `data-phlix-overlay-close` and the default
 *      steps over it to the first real control — a form field when the body has
 *      one, else the first footer action.
 *
 * What did NOT move: the Tab ring. The ✕ is still `items[0]` for wrap-around
 * (pin k) and still clickable; only the element that owns focus WHEN THE LAYER
 * OPENS changed. That distinction is the whole safety argument for a confirm
 * surface, so it is pinned from both sides.
 *
 * The DOM literals below are deliberate, exactly as in the FOCUS_TRAP_ATTR
 * block above: these assertions are the wire truth the exported constants are
 * pinned AGAINST, so they must not import the constant they convict. The
 * constant + barrel legs therefore read the names through a DYNAMIC import —
 * which is a red assertion before the export exists, not a module-link error
 * that would darken this file's 40-odd unrelated pins.
 * ------------------------------------------------------------------------- */
describe('useFocusTrap — initialFocus and the default landing (S-design-009)', () => {
  beforeEach(() => clearLayerFocus());
  afterEach(() => {
    focusableRegistry.clear();
    document.body.innerHTML = '';
    clearLayerFocus();
  });

  /** A trap over a hand-built surface; `getTarget` stands in for the component prop. */
  function sTrap(
    cls: string,
    getTarget: () => InitialFocusTarget | null | undefined = () => undefined,
  ) {
    const active = ref(false);
    const Host = defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null);
        useFocusTrap(container, active, { lockScroll: false, initialFocus: getTarget });
        return () => h('div', { ref: container, class: cls, tabindex: '-1' }, []);
      },
    });
    const w = mount(Host, { attachTo: document.body });
    return { w, active, box: () => w.find(`.${cls}`).element as HTMLElement };
  }

  const ctl = (label: string, className = ''): HTMLElement => {
    const el = document.createElement('button');
    el.textContent = label;
    if (className) el.className = className;
    return el;
  };

  /** The overlay's own dismiss button, marked the way Modal/Sheet mark theirs. */
  const closeX = (): HTMLElement => {
    const el = ctl('x');
    el.setAttribute('data-phlix-overlay-close', '');
    return el;
  };

  it('S-design-009(a): an explicit selector target is honored on open', async () => {
    const t = sTrap('s09-a', () => '.named');
    // `first` is the DEFAULT landing, so naming a LATER control is what makes
    // this a honoring test rather than a duplicate of (e): under a build that
    // ignores the prop, focus lands on `first` and this reddens.
    const first = ctl('first', 'first');
    const named = ctl('named', 'named');
    t.box().append(closeX(), first, named);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(named);
    expect(document.activeElement).not.toBe(first);
    t.w.unmount();
  });

  it('S-design-009(b): an explicit element target is honored on open', async () => {
    const decoy = ctl('decoy', 'decoy');
    const field = ctl('field', 'field');
    const t = sTrap('s09-b', () => field);
    t.box().append(closeX(), decoy, field);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(field);
    expect(document.activeElement).not.toBe(decoy);
    t.w.unmount();
  });

  it('S-design-009(c): a function target is honored on open', async () => {
    const decoy = ctl('decoy', 'decoy');
    const late = ctl('late', 'late');
    const t = sTrap('s09-c', () => () => late);
    t.box().append(closeX(), decoy, late);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(late);
    expect(document.activeElement).not.toBe(decoy);
    t.w.unmount();
  });

  it('S-design-009(d): a function target that yields nothing falls back to the default landing', async () => {
    const t = sTrap('s09-d', () => () => null);
    const field = ctl('field', 'field');
    t.box().append(closeX(), field);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(field);
    t.w.unmount();
  });

  it('S-design-009(e): with no target the landing skips the close ✕ to the first real control', async () => {
    const t = sTrap('s09-e');
    const x = closeX();
    const field = ctl('field', 'field');
    const action = ctl('action', 'action');
    t.box().append(x, field, action);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(field);
    expect(document.activeElement).not.toBe(x);
    t.w.unmount();
  });

  it('S-design-009(f): the target is read at OPEN time, not captured when setup ran', async () => {
    let target: InitialFocusTarget | undefined = undefined;
    const t = sTrap('s09-f', () => target);
    const later = ctl('later', 'later');
    t.box().append(closeX(), later);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(later); // default landing: nothing named yet
    t.active.value = false;
    await nextTick();

    const named = ctl('named', 'named-later');
    t.box().append(named);
    target = '.named-later'; // armed BETWEEN the two opens
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(named);
    t.w.unmount();
  });

  it('S-design-009(g): a target OUTSIDE the trap surface is ignored — the landing stays contained', async () => {
    const outside = ctl('outside', 'outside');
    document.body.append(outside);
    const t = sTrap('s09-g', () => outside);
    const field = ctl('field', 'field');
    t.box().append(closeX(), field);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(outside.hasAttribute('data-phlix-overlay-close')).toBe(false); // control: not the skip arm
    expect(document.activeElement).toBe(field);
    expect(t.box().contains(document.activeElement)).toBe(true);
    t.w.unmount();
  });

  it('S-design-009(g2): a NON-focusable target outside the surface is ignored too — containment covers the tabindex arm', async () => {
    // The two arms of resolveOverlayLanding interlock: containment is checked
    // BEFORE the tabindex fix-up, so an outside node must not be marked up and
    // focused. Order the arms the other way and this reddens.
    const outside = document.createElement('p');
    outside.className = 'outside-copy';
    outside.textContent = 'page chrome';
    document.body.append(outside);
    const t = sTrap('s09-g2', () => outside);
    const field = ctl('field', 'field');
    t.box().append(closeX(), field);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(field);
    expect(outside.hasAttribute('tabindex')).toBe(false); // never marked up
    t.w.unmount();
  });

  it('S-design-009(h): a named target that is not natively focusable is made programmatically focusable', async () => {
    const copy = document.createElement('p');
    copy.className = 'copy';
    copy.textContent = 'read me first';
    const t = sTrap('s09-h', () => '.copy');
    t.box().append(closeX(), copy);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(copy);
    expect(copy.getAttribute('tabindex')).toBe('-1');
    t.w.unmount();
  });

  it('S-design-009(i): an unresolvable or blank selector falls back to the default landing', async () => {
    const blank = sTrap('s09-i1', () => '   ');
    const field = ctl('field', 'field');
    blank.box().append(closeX(), field);
    blank.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(field);
    blank.w.unmount();

    const miss = sTrap('s09-i2', () => '.nothing-here');
    const field2 = ctl('field2', 'field2');
    miss.box().append(closeX(), field2);
    miss.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(field2);
    miss.w.unmount();
  });

  it('S-design-009(j): a malformed selector is a caller mistake, not a crash — default landing stands', async () => {
    const t = sTrap('s09-j', () => 'button[');
    const field = ctl('field', 'field');
    t.box().append(closeX(), field);
    t.active.value = true;
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(field);
    t.w.unmount();
  });

  // GREEN-at-anchor regression guards: these two pin what S-design-009 must
  // NOT have changed. They hold at the pre-fix base by design — the cure moves
  // the LANDING, never the ring, and never strands a surface whose only
  // control is the ✕.
  it('S-design-009(k) [green-at-anchor, regression]: the close ✕ stays in the Tab ring — only the landing moved', async () => {
    const t = sTrap('s09-k');
    const x = closeX();
    const a = ctl('a', 'a');
    const b = ctl('b', 'b');
    t.box().append(x, a, b);
    t.active.value = true;
    await nextTick();
    await nextTick();
    b.focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(x); // wrap last → first still lands on the ✕
    t.w.unmount();
  });

  it('S-design-009(l) [green-at-anchor, regression]: a surface whose ONLY control is the ✕ still lands somewhere', async () => {
    const t = sTrap('s09-l');
    const x = closeX();
    t.box().append(x);
    t.active.value = true;
    await nextTick();
    await nextTick();
    // There is nothing else to land on: falling through to the ✕ beats leaving
    // focus on the opener (or on <body>) inside an open dialog.
    expect(document.activeElement).toBe(x);
    t.w.unmount();
  });

  it('S-design-009(m): OVERLAY_CLOSE_ATTR is exported from the module and the package-root barrel', async () => {
    const mod = (await import('./useFocusTrap')) as unknown as Record<string, unknown>;
    const root = (await import('../../index')) as unknown as Record<string, unknown>;
    expect(mod.OVERLAY_CLOSE_ATTR).toBe('data-phlix-overlay-close');
    expect(root.OVERLAY_CLOSE_ATTR).toBe('data-phlix-overlay-close');
  });
});

/* ---------------------------------------------------------------------------
 * phlix-ui__design::S-design-018 (finding ui-design-023): the visibility walk
 * (`isCssHidden`) paid one `getComputedStyle` per candidate per chain hop —
 * O(candidates x depth) per adjudication, re-run on every Tab keystroke, which
 * low-power TV/box browsers feel as Tab jank. The cure caches the
 * display-chain verdict per node for the lifetime of ONE `focusablesWithin`
 * pass. These pins hold BOTH halves of the contract: the call-count bound (the
 * perf) and the pass boundary (the invalidation — a cache that outlives its
 * pass would serve a stale "visible" and re-admit a hidden control into the
 * Tab ring, or a stale "hidden" and drop a live one).
 * ------------------------------------------------------------------------- */
describe('S-design-018 — visibility cache per adjudication pass (ui-design-023)', () => {
  function cacheTrap(cls: string) {
    const active = ref(false);
    const Host = defineComponent({
      setup() {
        const container = ref<HTMLElement | null>(null);
        useFocusTrap(container, active, { lockScroll: false });
        return () => h('div', { ref: container, class: cls }, []);
      },
    });
    const w = mount(Host, { attachTo: document.body });
    return { w, active, box: () => w.find(`.${cls}`).element as HTMLElement };
  }

  const btn = (label: string): HTMLElement => {
    const el = document.createElement('button');
    el.textContent = label;
    return el;
  };

  const pressTab = (shiftKey = false): boolean =>
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true }),
    );

  beforeEach(() => clearLayerFocus());
  afterEach(() => {
    focusableRegistry.clear();
    document.body.innerHTML = '';
    clearLayerFocus();
  });

  // (a) THE CALL-COUNT SPY. 12 flat candidates: pre-fix this is 12 * (own +
  // self/container/body/html walk) = 60 getComputedStyle calls; cached it is
  // candidates + the shared chain, each node computed ONCE for the pass. The
  // lower bound proves the spy measured real work (it cannot pass vacuously).
  it('S-018(a): getComputedStyle runs once per candidate per pass, not once per chain hop', () => {
    const t = cacheTrap('d1818-a');
    const CANDIDATES = 12;
    for (let i = 0; i < CANDIDATES; i++) t.box().append(btn(`b${i}`));
    // Non-candidate ancestors every button shares: container, the VTU
    // attachTo wrapper, body, html.
    const CHAIN = 4;

    const spy = vi.spyOn(window, 'getComputedStyle');
    const ring = focusablesWithin(t.box());
    const calls = spy.mock.calls.length;
    spy.mockRestore();

    expect(ring).toHaveLength(CANDIDATES);
    expect(calls).toBeGreaterThanOrEqual(CANDIDATES);
    expect(calls).toBeLessThanOrEqual(CANDIDATES + CHAIN);
    t.w.unmount();
  });

  // (b) The deep shape the spy must also convict: nesting is where the
  // x-depth cost lives — 6 candidates behind 4 wrappers.
  it('S-018(b): deep nesting costs the chain once per pass, not once per candidate', () => {
    const t = cacheTrap('d1818-b');
    const DEPTH = 4;
    let node: HTMLElement = t.box();
    for (let d = 0; d < DEPTH; d++) {
      const wrap = document.createElement('div');
      node.append(wrap);
      node = wrap;
    }
    const CANDIDATES = 6;
    for (let i = 0; i < CANDIDATES; i++) node.append(btn(`b${i}`));
    const CHAIN = DEPTH + 4; // wrappers + container + VTU wrapper + body + html

    const spy = vi.spyOn(window, 'getComputedStyle');
    const ring = focusablesWithin(t.box());
    const calls = spy.mock.calls.length;
    spy.mockRestore();

    expect(ring).toHaveLength(CANDIDATES);
    expect(calls).toBeLessThanOrEqual(CANDIDATES + CHAIN);
    t.w.unmount();
  });

  // (c) INVALIDATION — stale "visible" must not re-admit a hidden control.
  it('S-018(c): a control hidden mid-activation is OUT of the next Tab pass', async () => {
    const t = cacheTrap('d1818-c');
    const a = btn('a');
    const b = btn('b');
    const c = btn('c');
    t.box().append(a, b, c);
    t.active.value = true;
    await nextTick();
    await nextTick();
    a.focus();
    pressTab(); // pass 1 — a cache that survived this would fill here
    c.style.display = 'none'; // hidden AFTER the pass that judged it visible
    b.focus();
    const prevented = !pressTab();
    // Ring is now [a, b]: Tab from the LAST visible control wraps to the first.
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(a);
    t.w.unmount();
  });

  // (d) INVALIDATION — stale "hidden" must not drop a shown control.
  it('S-018(d): a control shown mid-activation is IN of the next Tab pass', async () => {
    const t = cacheTrap('d1818-d');
    const a = btn('a');
    const b = btn('b');
    const c = btn('c');
    c.style.display = 'none';
    t.box().append(a, b, c);
    t.active.value = true;
    await nextTick();
    await nextTick();
    c.style.display = ''; // shown AFTER the pass that judged it hidden
    // Observable through the WRAP arm: Tab from the LAST control is prevented
    // and lands on the first only if c is IN the ring — a stale "hidden"
    // leaves the ring [a, b], where Tab from c (outside it) does nothing.
    c.focus();
    const prevented = !pressTab();
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(a);
    t.w.unmount();
  });

  // (e) The activation boundary itself: deactivate + RE-ACTIVATE after hiding
  // a control — the new activation must re-judge every candidate.
  it('S-018(e): re-activation re-judges — a control hidden across activations cannot be re-admitted', async () => {
    const t = cacheTrap('d1818-e');
    const a = btn('a');
    const b = btn('b');
    t.box().append(a, b);
    t.active.value = true;
    await nextTick();
    await nextTick();
    pressTab(); // fill any cache that would leak
    t.active.value = false;
    await nextTick();
    b.style.display = 'none';
    a.focus();
    t.active.value = true;
    await nextTick();
    await nextTick();
    // Ring is [a] only: Tab from the last (a) wraps to the first (a).
    const prevented = !pressTab();
    expect(prevented).toBe(true);
    expect(document.activeElement).toBe(a);
    t.w.unmount();
  });
});
