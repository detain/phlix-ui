/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect, vi } from 'vitest';
import { mount, DOMWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import Combobox from './Combobox.vue';
import { layerFocusDepth } from './useFocusTrap';
// phlix-ui-design-016: teleported lists live on document.body. @vue/test-utils
// (v2) has no `screen` export, so bind document-scope queries through DOMWrapper —
// same chain API (text/classes/attributes/trigger/exists) works on body-level nodes.
type ScreenFn = ((sel: string) => DOMWrapper<Element>) & { findAll: (sel: string) => DOMWrapper<Element>[] };
const screen = ((sel: string) =>
  new DOMWrapper(document.querySelector(sel) ?? document.body)) as ScreenFn;
screen.findAll = (sel: string) =>
  Array.from(document.querySelectorAll(sel)).map((el) => new DOMWrapper(el));

/** Component style text, comments stripped — same source-structure read as media-card-hover-guards.test.ts (the house precedent for this shape). */
const comboboxCss = (() => {
  const here = dirname(fileURLToPath(import.meta.url));
  const sfc = readFileSync(join(here, 'Combobox.vue'), 'utf8');
  const style = sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/);
  if (!style) throw new Error('Combobox.vue: no <style> block found');
  return style[1].replace(/\/\*[\s\S]*?\*\//g, '');
})();

const opts = [
  { value: 'name', label: 'Name' },
  { value: 'year', label: 'Year' },
  { value: 'rating', label: 'Rating', disabled: true },
  { value: 'runtime', label: 'Runtime' },
];

/**
 * Disabled-guard pins (S320).
 *
 * Post-mortem lives in `MusicPager.test.ts`: VTU's `trigger()` short-circuits on
 * disabled controls, so trigger-driven "nothing happens when disabled" tests
 * pin nothing. Every disabled drive below dispatches RAW.
 *
 * Combobox carries TWO guards and they must be pinned independently — deleting
 * only one of them still leaves real behaviour intact, so a test that merely
 * asserts "the list does not open" cannot see the `onKeydown` guard (its
 * ArrowDown would be caught by `openList`'s own guard). The `onKeydown` pin
 * therefore reaches the handler with the list ALREADY open on a component that
 * was disabled afterwards — the Escape/Enter arms of the switch never re-enter
 * `openList`, and `move()` mutates `active` directly, so only the `props.disabled`
 * early-return at the top of `onKeydown` stands between that event and state.
 */

/** A focus event VTU's `trigger()` refuses to deliver to a disabled control. */
async function rawFocus(el: Element): Promise<void> {
  el.dispatchEvent(new Event('focus'));
  await nextTick();
}

/** Dispatches a cancelable keydown RAW; returns it so callers can read defaultPrevented. */
async function rawKeydown(el: Element, key: string): Promise<KeyboardEvent> {
  const ev = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true });
  el.dispatchEvent(ev);
  await nextTick();
  return ev;
}

/**
 * phlix-ui__design::S-design-032 (ui-design-044) — jsdom ships NO `scrollIntoView`
 * at all (`spatial-nav.test.ts:214` pins that fact), so a component's scroll call
 * is unobservable unless the test installs the method first. This writes a spy onto
 * the prototype and hands back a restore, which every caller runs in a `finally` so
 * a red assertion cannot leak the method into the next test. It must NOT go in
 * `src/test/setup.ts`: that file is global, and `spatial-nav.test.ts` asserts the
 * method is absent.
 */
function spyScrollIntoView() {
  const proto = Element.prototype as unknown as Record<string, unknown>;
  const prev = proto.scrollIntoView;
  const spy = vi.fn();
  proto.scrollIntoView = spy;
  return {
    spy,
    restore: () => {
      if (prev === undefined) delete proto.scrollIntoView;
      else proto.scrollIntoView = prev;
    },
  };
}

describe('Combobox — disabled guards (S320)', () => {
  it('raw focus on the ENABLED input opens — the raw route is not inert', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await rawFocus(input.element);
    // If this is ever silent, the openList pin below proves nothing.
    expect(input.attributes('aria-expanded')).toBe('true');
  });

  it('raw focus on the disabled input does not open — pins openList()', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts, disabled: true } });
    const input = w.find('input[role="combobox"]');
    expect(input.attributes('disabled')).toBeDefined();
    await rawFocus(input.element);
    expect(input.attributes('aria-expanded')).toBe('false');
  });

  it('raw keydown on the ENABLED open list still acts — control for the onKeydown pin', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus'); // open, enabled
    const before = input.attributes('aria-activedescendant');
    const ev = await rawKeydown(input.element, 'ArrowDown');
    expect(ev.defaultPrevented).toBe(true);
    expect(input.attributes('aria-activedescendant')).not.toBe(before);
  });

  it('raw keydown while disabled-open moves, selects and closes nothing — pins onKeydown()', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus'); // open while ENABLED (openList's own guard stays intact)
    await w.setProps({ disabled: true }); // disabled AFTER opening — the only route to an open+disabled listbox
    const before = input.attributes('aria-activedescendant');

    // ArrowDown: `move(1)` must not run and the switch must not even claim the key.
    const down = await rawKeydown(input.element, 'ArrowDown');
    expect(down.defaultPrevented).toBe(false);
    expect(input.attributes('aria-activedescendant')).toBe(before);

    // Enter: `selectIndex()` must not emit.
    const enter = await rawKeydown(input.element, 'Enter');
    expect(enter.defaultPrevented).toBe(false);
    expect(w.emitted('update:modelValue')).toBeUndefined();
    expect(w.emitted('change')).toBeUndefined();

    // Escape: `revertAndClose()` must not run; the list stays open.
    const esc = await rawKeydown(input.element, 'Escape');
    expect(esc.defaultPrevented).toBe(false);
    expect(input.attributes('aria-expanded')).toBe('true');
  });
});

/**
 * Focus-ring keyboard-gating pin (S-ui-design-43).
 *
 * The input ring must ride `:focus-visible`, not `:focus`. The element is a
 * `type="text"` input, and per the Selectors-4 focus-visible heuristic focused
 * text inputs ALWAYS match `:focus-visible` — so click-to-type keeps its ring
 * exactly as before, while pointer-only focus on non-text interactions (and
 * any future arm sharing this selector) no longer paints the accent ring.
 * This mirrors the estate convention already shipped on the admin surfaces
 * (`.admin-settings__input`, `.admin-plugins__input`, `.admin-syncplay__input`
 * all key their identical `--accent-ring`/`--accent-soft` rule on
 * `:focus-visible`). Pinned as a source-structure read because jsdom applies
 * no style resolution — the media-card hover-gate is the house precedent.
 */
describe('Combobox — input ring is :focus-visible (S-ui-design-43)', () => {
  it('the ring rule keys on :focus-visible with its exact declarations', () => {
    expect(comboboxCss).toMatch(
      /\.phlix-combobox__input:focus-visible\s*\{\s*border-color:\s*var\(--accent-ring\);\s*box-shadow:\s*0 0 0 3px var\(--accent-soft\);\s*\}/,
    );
  });

  it('no bare :focus ring rule remains on the input (reverting the selector reddens this)', () => {
    expect(comboboxCss).not.toMatch(/\.phlix-combobox__input:focus\s*[,{]/);
  });
});

/**
 * Ghost-query heal pins (S-ui-design-29, phlix-ui-design-037).
 *
 * `dirty` encodes query OWNERSHIP: while false, the input text is a mirror of
 * the committed selection; while true, it is the user's in-flight typed filter.
 * The modelValue watcher used to defer healing for the entire time the list was
 * open (`if (!open.value)`), so an external revert landing between a reopen
 * (focus) and the user's next keystroke left a ghost echo: the input displayed
 * the earlier, already-rejected label while the committed value disagreed.
 *
 * The cure narrows the deferral to exactly the user-owned state
 * (`!open || !dirty`): a mirroring query heals immediately even while open; an
 * in-flight filter is never clobbered and reconciles on settle (select / Esc /
 * revert-and-close all re-sync query to the committed label).
 */
describe('Combobox — external model change heals the query while open (S-ui-design-29)', () => {
  it('heals a non-dirty query when the model is reverted externally while the list is open', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');

    // Select 'Year' from the list: emits, commits query 'Year', closes.
    await input.trigger('focus');
    await screen.findAll('.phlix-combobox__option')[1].trigger('click');
    expect((input.element as HTMLInputElement).value).toBe('Year');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['year']);
    // The parent v-model adopts the emit (VTU does not wire it, so mirror it).
    await w.setProps({ modelValue: 'year' });

    // Reopen by focus: list is open and the query still MIRRORS the selection (dirty=false).
    await input.trigger('focus');
    expect(input.attributes('aria-expanded')).toBe('true');

    // The parent externally reverts the model to 'name' WHILE the list stays open.
    await w.setProps({ modelValue: 'name' });
    await nextTick();

    // Ghost-echo bug: base leaves 'Year' on screen against committed 'name'.
    // The input text must heal to the committed label — query and value agree after settle.
    expect((input.element as HTMLInputElement).value).toBe('Name');
    // And the listbox check-mark follows the same committed value (no split state).
    const selected = screen.findAll('.phlix-combobox__option').filter((o) => o.attributes('aria-selected') === 'true');
    expect(selected).toHaveLength(1);
    expect(selected[0].text()).toContain('Name');
  });

  it('EXPECTED-PASS-ON-BASE (semantics pin, NOT red-first evidence): an in-flight typed filter survives an external commit — the cure must never clobber user input', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');

    // User focuses and types a filter: open + dirty (user owns the query text).
    await input.trigger('focus');
    (input.element as HTMLInputElement).value = 'ru';
    await input.trigger('input');
    expect(input.attributes('aria-expanded')).toBe('true');
    expect((input.element as HTMLInputElement).value).toBe('ru');

    // External commit lands mid-filtering: the typed text must NOT be overwritten.
    await w.setProps({ modelValue: 'year' });
    await nextTick();
    expect((input.element as HTMLInputElement).value).toBe('ru');

    // Settle: committing via Enter adopts the filtered choice and re-syncs the label.
    await rawKeydown(input.element, 'ArrowDown');
    await rawKeydown(input.element, 'Enter');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['runtime']);
    expect((input.element as HTMLInputElement).value).toBe('Runtime');
    expect(input.attributes('aria-expanded')).toBe('false');
  });
});

/**
 * phlix-ui-design-008 — the leave-the-widget arrow rule.
 *
 * An outward arrow that has nowhere to go inside the open list must stop
 * swallowing its key event (no preventDefault) so the spatial engine / Tab /
 * the page's own arrow defaults survive; the list itself stays open for
 * pointer use. Arrows while closed keep their entry behavior (APG combobox),
 * and Escape while closed keeps focus ON the control — phlix-ui__design::S-design-017
 * rotated pin d: the key still exits the widget (cancelled, the list stays
 * shut) but the arm must never park focus on <body>.
 */
describe('Combobox — arrows release at the list edges (S-ui-design-06 / design-008)', () => {
  it('ArrowDown at the last enabled option releases, list stays open, active unchanged', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus'); // open, active=Name(0)
    await rawKeydown(input.element, 'ArrowDown'); // -> Year(1)
    await rawKeydown(input.element, 'ArrowDown'); // skips Rating -> Runtime(3) = last enabled
    const descBefore = input.attributes('aria-activedescendant');
    const ev = await rawKeydown(input.element, 'ArrowDown'); // at edge — RELEASE
    expect(ev.defaultPrevented).toBe(false);
    expect(input.attributes('aria-expanded')).toBe('true');
    expect(input.attributes('aria-activedescendant')).toBe(descBefore);
  });

  it('ArrowUp at the first enabled option releases and the list stays open', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus'); // open, active=Name(0) = first enabled
    const ev = await rawKeydown(input.element, 'ArrowUp');
    expect(ev.defaultPrevented).toBe(false);
    expect(input.attributes('aria-expanded')).toBe('true');
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('arrows release over an empty filter too (nothing inside can consume them)', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('zzz'); // open, filtered=[]
    const down = await rawKeydown(input.element, 'ArrowDown');
    const up = await rawKeydown(input.element, 'ArrowUp');
    expect(down.defaultPrevented).toBe(false);
    expect(up.defaultPrevented).toBe(false);
    expect(input.attributes('aria-expanded')).toBe('true');
  });

  it('control — a mid-list arrow is still swallowed (EXPECTED-PASS-AT-ANCHOR)', async () => {
    // The release-at-edge rule must not loosen interior navigation.
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    const before = input.attributes('aria-activedescendant');
    const ev = await rawKeydown(input.element, 'ArrowDown'); // 0 -> 1, interior
    expect(ev.defaultPrevented).toBe(true);
    expect(input.attributes('aria-activedescendant')).not.toBe(before);
  });

  it('Escape while closed keeps focus on the input (pin d rotated by S-design-017 — the key exits without a body park)', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts }, attachTo: document.body });
    const input = w.find<HTMLInputElement>('input[role="combobox"]');
    input.element.focus(); // real DOM focus so activeElement is meaningful; opens the list
    await nextTick();
    expect(input.attributes('aria-expanded')).toBe('true');
    await rawKeydown(input.element, 'Escape'); // first Escape closes, focus stays
    expect(input.attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(input.element);
    const esc = await rawKeydown(input.element, 'Escape'); // closed — Escape now re-anchors focus
    // Preserved halves of the old pin d: the key is swallowed (it exits the
    // widget's interaction model rather than leaking to the page) and the
    // list does not reopen.
    expect(esc.defaultPrevented).toBe(true);
    expect(input.attributes('aria-expanded')).toBe('false');
    // Rotated half (phlix-ui__design::S-design-017): the arm RE-FOCUSES the
    // input instead of blurring it away — focus must never park on <body>.
    // The explicit body assertion is the bug-class tripwire: a reintroduced
    // blur() reddens here even if the toBe above is weakened.
    expect(document.activeElement).toBe(input.element);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });
});

/**
 * phlix-ui-design-016 — the Combobox listbox teleports to <body> (S-ui-design-14).
 *
 * Same clipping cure as Select: a combobox inside a scrollable/modal container used
 * to render its absolute list inside that overflow ancestor, so the list was clipped
 * (and z-ordered under) the panel. The list now lives on document.body, `position:
 * fixed`, anchored to the root via the shared useAnchoredPlacement helper, flips near
 * the viewport bottom, and joins the S-07 focus-trap layer as a zero-weight zone.
 * The Combobox keeps v-show (NOT v-if): PlaylistPickerModal queries the CLOSED list
 * off the document ("the list stays in the DOM while closed") — that contract is
 * pinned below in its post-teleport shape.
 */
describe('Combobox — teleported listbox (phlix-ui-design-016)', () => {
  it('the rendered list lives on document.body, outside the component tree', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    await rawFocus(w.find('input[role="combobox"]').element);
    const list = document.querySelector('.phlix-combobox__list');
    expect(list).not.toBeNull();
    expect(list!.parentElement).toBe(document.body);
    expect(w.element.contains(list!)).toBe(false);
    // Scroll-clipping is now structurally impossible: no ancestor between the list
    // and <body> can carry an overflow that would cut the panel.
  });

  it('the CLOSED combobox keeps its options in the document (PlaylistPickerModal contract, post-teleport shape)', async () => {
    mount(Combobox, { props: { modelValue: null, options: opts } });
    // Never opened — v-show keeps the teleported list mounted on body, hidden.
    // RE-AFFIRMED by phlix-ui__design::S-design-019: Select's list was rotated
    // to `v-if` there and Combobox was deliberately EXCLUDED — this is the pin
    // that reddens if anyone v-ifs it. The consumer read it protects is
    // PlaylistPickerModal.test.ts `renderedOptions()`, which queries
    // `.phlix-combobox__option` without opening the widget.
    expect(document.querySelectorAll('.phlix-combobox__option')).toHaveLength(4);
  });

  it('the open list is a focus-trap zone member; closing releases the slot', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');
    const before = layerFocusDepth();
    await rawFocus(input.element);
    expect(document.querySelector('.phlix-combobox__list')!.hasAttribute('data-focus-trap')).toBe(true);
    expect(layerFocusDepth()).toBe(before + 1);
    await rawKeydown(input.element, 'Escape'); // revert + close
    await nextTick();
    expect(document.querySelector('.phlix-combobox__list')!.hasAttribute('data-focus-trap')).toBe(false);
    expect(layerFocusDepth()).toBe(before);
  });

function stubPanelMetrics(): () => void {
    // jsdom reports layout metrics as 0, and useAnchoredPlacement's
    // `?? fallback` only fires on null — stub what a real browser measures
    // (a 280px-max-height panel at the trigger's 120px width).
    const oh = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
    const ow = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { value: 280, configurable: true });
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { value: 120, configurable: true });
    return () => {
      if (oh) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', oh);
      if (ow) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', ow);
    };
  }

    it('flip-aware placement near the viewport bottom, trigger-width min sizing (shared helper)', async () => {
    const proto = HTMLElement.prototype as unknown as { getBoundingClientRect: () => DOMRect };
    const original = proto.getBoundingClientRect;
    proto.getBoundingClientRect = () =>
      ({ top: 700, bottom: 740, left: 16, width: 120, height: 40, x: 16, y: 700, right: 136, toJSON: () => ({}) }) as DOMRect;
    const ih = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true, writable: true });
    const restoreMetrics = stubPanelMetrics();
    try {
      const w = mount(Combobox, { props: { modelValue: null, options: opts } });
      await rawFocus(w.find('input[role="combobox"]').element);
      await nextTick();
      const list = document.querySelector('.phlix-combobox__list')!;
      expect(list.className).toContain('is-flipped');
      expect(list.getAttribute('style')).toContain('top: 416px');
      expect(list.getAttribute('style')).toContain('min-width: 120px');
    } finally {
      proto.getBoundingClientRect = original;
      restoreMetrics();
      Object.defineProperty(window, 'innerHeight', { value: ih, configurable: true, writable: true });
    }
  });

  it('the listbox tier floats above modal surfaces and below the palette (source pin)', () => {
    const zIndex = (css: string, selector: string): number => {
      const rule = css.match(new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{[^}]*z-index:\\s*(?:var\\([^,]+,\\s*)?(\\d+)'));
      if (!rule) throw new Error(`no z-index for ${selector}`);
      return Number(rule[1]);
    };
    expect(comboboxCss).toContain('position: fixed');
    expect(zIndex(comboboxCss, '.phlix-combobox__list')).toBe(1060);
  });

  it('a pointerdown on the teleported option is not "outside" — the list survives it and the click selects', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await rawFocus(input.element);
    const year = screen.findAll('.phlix-combobox__option')[1]; // "Year"
    year.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await nextTick();
    expect(input.attributes('aria-expanded')).toBe('true');
    await year.trigger('click');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['year']);
  });
});

// phlix-ui-design-035 / S-ui-design-27 — open-side init law. As of
// phlix-ui-design-039 (S-ui-design-31) `open` is a defineModel, so a
// mounted-open Combobox IS constructible — the behavioral pins live in the
// describe appended below; this one keeps the STRUCTURE law: immediate + the
// init body extracted once, no per-caller copies.
describe('Combobox — open-side init is watcher-driven (phlix-ui-design-035)', () => {
  const sfc = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'Combobox.vue'),
    'utf8',
  );

  it('the open watcher is immediate and owns the extracted init body', () => {
    expect(sfc, 'open watcher must run its body at mount (immediate: true)').toMatch(
      /watch\(open,[^\n]*\{ immediate: true \}\);/,
    );
    const initBody = sfc.slice(
      sfc.indexOf('function initOpenList'),
      sfc.indexOf('}', sfc.indexOf('function initOpenList')),
    );
    expect(initBody).toContain("document.addEventListener('pointerdown', onDocPointer, true)");
    expect(initBody).toContain('syncPlacement()');
    expect(initBody).toContain('scrollActiveIntoView()');
    // openList is a pure state transition now: no listener/placement copy of
    // its own — that is what makes the mount-open path equivalent to a
    // toggle-open path.
    const openListBody = sfc.slice(
      sfc.indexOf('function openList'),
      sfc.indexOf('\n}', sfc.indexOf('function openList')),
    );
    expect(openListBody).not.toContain('addEventListener');
    expect(openListBody).not.toContain('nextTick');
  });
});

// phlix-ui-design-039 (S-ui-design-31) + the index-space cure it exposed.
// Combobox's seed/select path used to translate between FILTERED rows and
// MASTER options through `options.indexOf(o)` / master indices — a different
// index space while a query is active. Reproduced while wiring the a11y suite:
// a narrowing query + reopen left a phantom active row and Enter selected
// nothing. All row addressing now speaks filtered space.
describe('Combobox — scoped filtering keeps row addressing in visible space (S-ui-once-06 follow-up)', () => {
  it('model-driven reopen after a narrowing query keeps the highlight in visible space', async () => {
    const w = mount(Combobox, { props: { modelValue: 'runtime', options: opts }, attachTo: document.body });
    const input = w.find('input');
    await input.trigger('focus'); // open, master list
    (input.element as HTMLInputElement).value = 'na';
    await input.trigger('input'); // filtered -> ['Name'], active seeded at the first visible row
    await w.setProps({ open: false }); // external close: revert is a USER-abandonment semantic, not model-driven
    await nextTick();
    expect(w.find('input').element.value).toBe('na');
    await w.setProps({ open: true });
    await nextTick();
    const active = document.querySelector('.phlix-combobox__option.is-active');
    expect(active, 'active must resolve to a visible row, never a master-index phantom').not.toBeNull();
    expect(active?.textContent).toContain('Name');
    await w.find('input').trigger('keydown', { key: 'Enter' });
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['name']);
    w.unmount();
  });

  it('outside pointer still reverts an abandoned query (dismissal law)', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts }, attachTo: document.body });
    await w.find('input').trigger('focus');
    const el = w.find('input').element as HTMLInputElement;
    el.value = 'ye';
    await w.find('input').trigger('input');
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await nextTick();
    expect(w.find('input').element.value).toBe('Name'); // reverted — dismissal abandons
    expect(w.find('input').attributes('aria-expanded')).toBe('false');
    w.unmount();
  });
});

describe('Combobox — v-model:open and the public seam (phlix-ui-design-039)', () => {
  it('a parent-driven open initializes at mount and closes through the model', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts, open: true }, attachTo: document.body });
    await nextTick();
    expect(document.querySelector('.phlix-combobox__list')).not.toBeNull();
    expect(w.find('input').attributes('aria-expanded')).toBe('true');
    await w.setProps({ open: false });
    await nextTick();
    expect(w.find('input').attributes('aria-expanded')).toBe('false');
    w.unmount();
  });

  it('internal closes emit update:open(false)', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts }, attachTo: document.body });
    await w.find('input').trigger('focus');
    expect(w.emitted('update:open')?.at(-1)).toEqual([true]);
    await w.find('input').trigger('keydown', { key: 'Escape' });
    expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
    w.unmount();
  });

  it('exposes toggleList and the anchored `flipped` signal', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts }, attachTo: document.body });
    const vm = w.vm as unknown as { toggleList: () => void; flipped: boolean };
    expect(typeof vm.toggleList).toBe('function');
    expect(typeof vm.flipped).toBe('boolean');
    vm.toggleList();
    await nextTick();
    expect(document.querySelector('.phlix-combobox__list')).not.toBeNull();
    vm.toggleList();
    await nextTick();
    expect(w.find('input').attributes('aria-expanded')).toBe('false');
    w.unmount();
  });
});

/**
 * phlix-ui__design::S-design-032 (ui-design-044) — the pointer arm moved the
 * highlight but never scrolled its row into view, so hovering a row below the
 * fold of an already-scrolled list highlighted something the user could not
 * see. move() and the open-side init had always carried their row into view;
 * this pins the pointer to the same law.
 */
describe('Combobox — pointermove scrolls the highlighted option into view (S-design-032)', () => {
  it('hovering an option calls scrollIntoView({block:"nearest"}) on that row', async () => {
    const { spy, restore } = spyScrollIntoView();
    try {
      const w = mount(Combobox, { props: { modelValue: null, options: opts }, attachTo: document.body });
      await rawFocus(w.find('input[role="combobox"]').element); // open
      await nextTick();
      spy.mockClear();
      const rows = screen.findAll('.phlix-combobox__option');
      await rows[3].trigger('pointermove');
      await nextTick();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ block: 'nearest' });
      // The scrolled row IS the highlighted row, not merely "some element".
      expect(spy.mock.instances[0]).toBe(screen.findAll('.phlix-combobox__option')[3].element);
      expect(screen.findAll('.phlix-combobox__option')[3].classes()).toContain('is-active');
      w.unmount();
    } finally {
      restore();
    }
  });

  it('hovering a DISABLED option highlights nothing and scrolls nothing (guard)', async () => {
    const { spy, restore } = spyScrollIntoView();
    try {
      const w = mount(Combobox, { props: { modelValue: null, options: opts }, attachTo: document.body });
      await rawFocus(w.find('input[role="combobox"]').element); // open
      await nextTick();
      spy.mockClear();
      await screen.findAll('.phlix-combobox__option')[2].trigger('pointermove'); // rating (disabled)
      await nextTick();
      expect(screen.findAll('.phlix-combobox__option')[2].classes()).not.toContain('is-active');
      expect(spy).not.toHaveBeenCalled();
      w.unmount();
    } finally {
      restore();
    }
  });
});
