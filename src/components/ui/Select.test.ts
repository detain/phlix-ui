/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, DOMWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import Select from './Select.vue';
import Combobox from './Combobox.vue';
import { normalizeOptions, nextEnabledIndex, edgeEnabledIndex } from './listbox';
// phlix-ui-design-016: teleported lists live on document.body. @vue/test-utils
// (v2) has no `screen` export, so bind document-scope queries through DOMWrapper —
// same chain API (text/classes/attributes/trigger/exists) works on body-level nodes.
type ScreenFn = ((sel: string) => DOMWrapper<Element>) & { findAll: (sel: string) => DOMWrapper<Element>[] };
const screen = ((sel: string) =>
  new DOMWrapper(document.querySelector(sel) ?? document.body)) as ScreenFn;
screen.findAll = (sel: string) =>
  Array.from(document.querySelectorAll(sel)).map((el) => new DOMWrapper(el));

const opts = [
  { value: 'name', label: 'Name' },
  { value: 'year', label: 'Year' },
  { value: 'rating', label: 'Rating', disabled: true },
  { value: 'runtime', label: 'Runtime' },
];

/** A click VTU's `trigger()` refuses to deliver to a disabled control (S320 pins). */
async function rawClick(el: Element): Promise<void> {
  el.dispatchEvent(new Event('click'));
  await nextTick();
}

/** Cancelable raw keydown; returned so callers can read `defaultPrevented`. */
async function rawKeydown(el: Element, key: string): Promise<KeyboardEvent> {
  const ev = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true });
  el.dispatchEvent(ev);
  await nextTick();
  return ev;
}

/**
 * phlix-ui-design-016: the listbox teleports to <body>, so option/listbox queries
 * must run at document level. Every test that queries the list mounts exactly one
 * instance, and each instance's option ids carry its own useId prefix, so the
 * body-wide lookups stay unambiguous.
 */
const bodyListbox = () => screen('[role="listbox"]');
const bodyOptions = () => screen.findAll('[role="option"]');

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

describe('listbox helpers', () => {
  it('normalizes strings/numbers to options', () => {
    expect(normalizeOptions(['a', 2])).toEqual([
      { value: 'a', label: 'a' },
      { value: 2, label: '2' },
    ]);
  });
  it('nextEnabledIndex skips disabled and wraps', () => {
    expect(nextEnabledIndex(opts, 1, 1)).toBe(3); // year -> (skip rating) -> runtime
    expect(nextEnabledIndex(opts, 0, -1)).toBe(3); // name -> wrap -> runtime
  });
  it('nextEnabledIndex keys off `disabled` ONLY — a muted-but-not-disabled option stays reachable (S24)', () => {
    // The Tabs `muted` flag is purely visual and must NOT block nav. It is not
    // part of SelectOption, so a muted option carries no `disabled` and must be
    // landed on, exactly like a normal enabled option.
    const muted = [
      { value: 'a', label: 'A' },
      { value: 'm', label: 'M', muted: true } as unknown as (typeof opts)[number],
      { value: 'c', label: 'C' },
    ];
    expect(nextEnabledIndex(muted, 0, 1)).toBe(1); // a -> lands ON muted m (not skipped)
    expect(nextEnabledIndex(muted, 2, -1)).toBe(1); // c -> lands ON muted m
  });
  it('edgeEnabledIndex finds first/last enabled', () => {
    expect(edgeEnabledIndex(opts, 'first')).toBe(0);
    expect(edgeEnabledIndex(opts, 'last')).toBe(3);
  });
});

describe('Select', () => {
  it('shows placeholder when nothing selected and the label when selected', () => {
    const empty = mount(Select, { props: { modelValue: null, options: opts, placeholder: 'Sort…' } });
    expect(empty.find('.phlix-select__value').text()).toBe('Sort…');
    const sel = mount(Select, { props: { modelValue: 'year', options: opts } });
    expect(sel.find('.phlix-select__value').text()).toBe('Year');
  });

  it('defaults to the app tone (no is-glass) and opts into glass only when asked', () => {
    const def = mount(Select, { props: { modelValue: 'year', options: opts } });
    expect(def.classes()).not.toContain('is-glass'); // unchanged everywhere else
    const glass = mount(Select, { props: { modelValue: 'year', options: opts, tone: 'glass' } });
    expect(glass.classes()).toContain('is-glass');
  });

  it('is a select-only combobox: role=combobox so aria-activedescendant/-controls are valid ARIA', async () => {
    // Regression guard (axe aria-allowed-attr): the trigger sets aria-activedescendant
    // + aria-controls when open, which are only allowed on a combobox-role element, not
    // a plain button. Surfaced by the QualityMenu open-state a11y harness (E4).
    const w = mount(Select, { props: { modelValue: 'year', options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    expect(trigger.attributes('role')).toBe('combobox');
    expect(trigger.attributes('aria-haspopup')).toBe('listbox');
    await trigger.trigger('click');
    expect(trigger.attributes('aria-activedescendant')).toBeTruthy();
    expect(trigger.attributes('aria-controls')).toBeTruthy();
  });

  it('opens on click with listbox + aria-expanded', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    await trigger.trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('true');
    expect(bodyListbox().exists()).toBe(true);
    expect(bodyOptions().length).toBe(4);
  });

  it('selects an option on click and emits value + change', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await bodyOptions()[1].trigger('click');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['year']);
    expect(w.emitted('change')!.at(-1)).toEqual(['year']);
  });

  it('keyboard: ArrowDown opens, moves past disabled, Enter selects', async () => {
    const w = mount(Select, { props: { modelValue: 'name', options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('keydown', { key: 'ArrowDown' }); // open, active=name(0)
    await trigger.trigger('keydown', { key: 'ArrowDown' }); // -> year(1)
    await trigger.trigger('keydown', { key: 'ArrowDown' }); // skip rating(2,disabled) -> runtime(3)
    await trigger.trigger('keydown', { key: 'Enter' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['runtime']);
  });

  it('aria-activedescendant points at the active option id after ArrowDown', async () => {
    const w = mount(Select, { props: { modelValue: 'name', options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('keydown', { key: 'ArrowDown' }); // open, active=name(0)
    await trigger.trigger('keydown', { key: 'ArrowDown' }); // -> year(1)
    const activeId = trigger.attributes('aria-activedescendant');
    expect(activeId).toBeTruthy();
    expect(screen(`#${activeId}`).classes()).toContain('is-active');
    expect(screen(`#${activeId}`).text()).toContain('Year');
  });

  it('type-to-jump highlights the matching option', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('click');
    await trigger.trigger('keydown', { key: 'r' }); // -> "Runtime" (rating is disabled)
    const activeId = trigger.attributes('aria-activedescendant');
    expect(screen(`#${activeId}`).text()).toContain('Runtime');
  });

  it('typeahead: a no-match keystroke resets the buffer — the next search runs from the typed suffix (design-036)', async () => {
    // RED at the unguarded base: 'z' misses but stays in the buffer, so the
    // follow-up 'y' searches 'zy', matches nothing, and active stays on Name.
    // Cure (S-ui-design-28): a match < 0 keystroke clears the buffer at once,
    // so 'y' searches alone and lands 'Year' — no stale-character bias.
    const w = mount(Select, { props: { modelValue: 'name', options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('click'); // open, active=Name(0)
    await trigger.trigger('keydown', { key: 'z' }); // miss — no option starts with 'z'
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Name'); // miss moves nothing
    await trigger.trigger('keydown', { key: 'y' }); // fresh search: only 'Year' starts with 'y'
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Year');
  });

  it('typeahead: the reset fires on a miss mid-prefix and the suffix search starts fresh (design-036)', async () => {
    // RED at the unguarded base: after 'a','p' match Apple, the 'q' keystroke
    // leaves 'apq' in the buffer, so 'b' searches 'apqb' — no match — and
    // active stays Apple. With the reset cure, 'b' searches 'b' alone → Banana.
    const fruits = [
      { value: 'apple', label: 'Apple' },
      { value: 'apricot', label: 'Apricot' },
      { value: 'banana', label: 'Banana' },
    ];
    const w = mount(Select, { props: { modelValue: null, options: fruits } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('click'); // open, active=Apple(0)
    await trigger.trigger('keydown', { key: 'a' }); // 'a'  -> Apple(0)
    await trigger.trigger('keydown', { key: 'p' }); // 'ap' -> still Apple(0)
    await trigger.trigger('keydown', { key: 'q' }); // 'apq' -> miss, buffer resets
    await trigger.trigger('keydown', { key: 'b' }); // fresh 'b' -> Banana(2)
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Banana');
  });

  it('typeahead: a matching multi-char prefix still accumulates — the reset is miss-only (design-036 companion guard)', async () => {
    // EXPECTED-PASS-ON-BASE: this guard pins behavior the cure must NOT break.
    // It is green at the unguarded base by design and stays green after the
    // fix: the buffer reset applies only to keystrokes that leave the buffer
    // matching nothing, so normal prefix typing keeps working ('a' → Apple,
    // 'ap' → Apple, 'apr' → Apricot, 'apri' → Apricot).
    const fruits = [
      { value: 'apple', label: 'Apple' },
      { value: 'apricot', label: 'Apricot' },
      { value: 'banana', label: 'Banana' },
    ];
    const w = mount(Select, { props: { modelValue: null, options: fruits } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('click');
    await trigger.trigger('keydown', { key: 'a' }); // 'a' -> Apple(0)
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apple');
    await trigger.trigger('keydown', { key: 'p' }); // 'ap' -> still Apple(0)
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apple');
    await trigger.trigger('keydown', { key: 'r' }); // 'apr' -> Apricot(1)
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apricot');
    await trigger.trigger('keydown', { key: 'i' }); // 'apri' -> still Apricot(1)
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apricot');
  });

  it('Tab closes the listbox', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await w.find('.phlix-select__trigger').trigger('keydown', { key: 'Tab' });
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false');
  });

  it('Escape closes without selecting', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await w.find('.phlix-select__trigger').trigger('keydown', { key: 'Escape' });
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false');
    expect(w.emitted('update:modelValue')).toBeFalsy();
  });

  it('raw click on the ENABLED trigger opens — the raw route is not inert (S320)', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await rawClick(w.find('.phlix-select__trigger').element);
    // If this is ever `false`, the disabled pin below proves nothing.
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('true');
    // The raw KEYDOWN route is live too (control for the onTriggerKeydown pin):
    // enabled + open, Escape claims the key and closes.
    const esc = await rawKeydown(w.find('.phlix-select__trigger').element, 'Escape');
    expect(esc.defaultPrevented).toBe(true);
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false');
  });

  it('does not open when disabled — raw pin on openList()\'s guard (S320)', async () => {
    // The old version used `trigger('click')`, which VTU short-circuits on a
    // disabled BUTTON — a green no-op (post-mortem: `MusicPager.test.ts`).
    // Deleting `if (props.disabled || open.value) return;` from Select.vue's
    // openList() reddens this.
    const w = mount(Select, { props: { modelValue: null, options: opts, disabled: true } });
    await rawClick(w.find('.phlix-select__trigger').element);
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false');
  });

  it('keydown on the disabled-open trigger moves, closes and claims nothing — pins onTriggerKeydown() (S320)', async () => {
    // openList()'s guard already blocks every OPEN path while disabled, so the
    // only way to reach onTriggerKeydown inside a live dropdown is a Select
    // disabled AFTER opening. From there Escape/Tab/Arrow reach state directly —
    // guarded solely by this handler's own `props.disabled` early-return, so
    // deleting just that line reddens this (not the openList pin, and vice versa).
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await rawClick(trigger.element); // open while ENABLED
    expect(trigger.attributes('aria-expanded')).toBe('true');
    await w.setProps({ disabled: true });
    const before = trigger.attributes('aria-activedescendant');

    // ArrowDown: `move(1)` must not run and the handler must not claim the key.
    const down = await rawKeydown(trigger.element, 'ArrowDown');
    expect(down.defaultPrevented).toBe(false);
    expect(trigger.attributes('aria-activedescendant')).toBe(before);

    // Escape: `closeList()` must not run.
    const esc = await rawKeydown(trigger.element, 'Escape');
    expect(esc.defaultPrevented).toBe(false);
    expect(trigger.attributes('aria-expanded')).toBe('true');
  });

  it('Space opens; Home/End move to first/last enabled; pointermove sets active', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('keydown', { key: ' ' }); // open
    expect(trigger.attributes('aria-expanded')).toBe('true');
    await trigger.trigger('keydown', { key: 'End' });
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Runtime');
    await trigger.trigger('keydown', { key: 'Home' });
    expect(screen(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Name');
    await bodyOptions()[3].trigger('pointermove');
    expect(bodyOptions()[3].classes()).toContain('is-active');
  });

  // phlix-ui__design::S-design-032 (ui-design-044) — the pointer arm moved the
  // highlight but never scrolled its row into view, so hovering a row below the
  // fold of an already-scrolled list highlighted something the user could not
  // see. move()/Home/End/typeahead all carried the row into view; this pins the
  // pointer to the same law.
  it('pointermove scrolls the highlighted option into view (S-design-032)', async () => {
    const { spy, restore } = spyScrollIntoView();
    try {
      const w = mount(Select, { props: { modelValue: null, options: opts } });
      await w.find('.phlix-select__trigger').trigger('click'); // open
      await nextTick();
      spy.mockClear();
      await bodyOptions()[3].trigger('pointermove');
      await nextTick();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ block: 'nearest' });
      // The scrolled row IS the highlighted row, not merely "some element".
      expect(spy.mock.instances[0]).toBe(bodyOptions()[3].element);
      expect(bodyOptions()[3].classes()).toContain('is-active');
      w.unmount();
    } finally {
      restore();
    }
  });

  it('pointermove over a DISABLED option highlights nothing and scrolls nothing (S-design-032 guard)', async () => {
    const { spy, restore } = spyScrollIntoView();
    try {
      const w = mount(Select, { props: { modelValue: null, options: opts } });
      await w.find('.phlix-select__trigger').trigger('click'); // open
      await nextTick();
      spy.mockClear();
      await bodyOptions()[2].trigger('pointermove'); // rating (disabled)
      await nextTick();
      expect(bodyOptions()[2].classes()).not.toContain('is-active');
      expect(spy).not.toHaveBeenCalled();
      w.unmount();
    } finally {
      restore();
    }
  });

  it('clicking a disabled option does not select', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await bodyOptions()[2].trigger('click'); // rating (disabled)
    expect(w.emitted('update:modelValue')).toBeFalsy();
  });

  it('click outside closes the listbox', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts }, attachTo: document.body });
    await w.find('.phlix-select__trigger').trigger('click');
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('true');
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await w.vm.$nextTick();
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false');
    w.unmount();
  });
});

/**
 * phlix-ui-design-010 — `v-model:open` must be a LIVE two-way seam.
 *
 * RED-FIRST pins: at the dead-seam base (anchor 5f83d14c) openList()/closeList()
 * mutate only the local `isOpen` and never write back to the model, so every
 * child→parent assertion below (the consumer ref after a user interaction) is
 * genuinely RED. The parent→child arm (the `watch(openModel)` guard pair) was
 * always live; the last test pins it so the cure cannot silently drop it.
 * Cure shape: choke-point write-back — openList() sets the model true and
 * closeList() sets it false (they are the ONLY `isOpen.value =` mutators), the
 * watch guards stay, and the echo is a no-op because each guard re-tests the
 * state the choke point just set.
 */
import { defineComponent, h, ref } from 'vue';

/** Mount Select under a live parent holding `v-model:open` in a ref. */
function mountWithOpenModel(initial: boolean) {
  const open = ref(initial);
  const Host = defineComponent({
    setup() {
      return () =>
        h(Select, {
          modelValue: null,
          options: opts,
          open: open.value,
          'onUpdate:open': (v: unknown) => {
            open.value = v as boolean;
          },
        });
    },
  });
  return { open, w: mount(Host) };
}

describe('Select — v-model:open write-back (phlix-ui-design-010)', () => {
  it('user click-open writes true back to the consumer model (RED at base)', async () => {
    const { open, w } = mountWithOpenModel(false);
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('true'); // control: local open works at base too
    expect(open.value).toBe(true); // dead seam: ref never flips at base
  });

  it('user Escape-close writes false back to the consumer model (RED at base)', async () => {
    const { open, w } = mountWithOpenModel(true); // parent-driven open — live at base
    await nextTick();
    await nextTick();
    expect(open.value).toBe(true);
    const trigger = w.find('.phlix-select__trigger');
    expect(trigger.attributes('aria-expanded')).toBe('true');
    await trigger.trigger('keydown', { key: 'Escape' });
    expect(trigger.attributes('aria-expanded')).toBe('false'); // control
    expect(open.value).toBe(false); // dead seam: ref stays true at base
  });

  it('user selection-close writes false back to the consumer model (RED at base)', async () => {
    const { open, w } = mountWithOpenModel(true);
    await nextTick();
    await nextTick();
    expect(open.value).toBe(true);
    await bodyOptions()[1].trigger('click'); // select Year
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false'); // control
    expect(open.value).toBe(false); // dead seam: ref stays true at base
  });

  it('exposed toggleMenu writes BOTH directions back to the consumer model (RED at base)', async () => {
    // toggleMenu funnels through openList/closeList, so with the choke-point
    // cure the exposed seam propagates too — the finding's bypass complaint
    // dies with the same two assignments.
    const { open, w } = mountWithOpenModel(false);
    const exposed = w.findComponent(Select).vm as unknown as { toggleMenu: () => void };
    exposed.toggleMenu(); // open via the exposed seam
    await nextTick();
    expect(open.value).toBe(true); // dead seam at base
    exposed.toggleMenu(); // close via the exposed seam
    await nextTick();
    expect(open.value).toBe(false); // dead seam at base
  });

  it('parent model still drives the list both ways — true opens, false closes (kept watch arms)', async () => {
    const { open, w } = mountWithOpenModel(false);
    const trigger = w.find('.phlix-select__trigger');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    open.value = true;
    await nextTick();
    await nextTick();
    expect(trigger.attributes('aria-expanded')).toBe('true');
    open.value = false;
    await nextTick();
    await nextTick();
    expect(trigger.attributes('aria-expanded')).toBe('false');
  });
});

describe('Combobox — keyboard + dismissal', () => {
  it('ArrowDown opens when closed; ArrowDown/Up move skipping disabled; Enter selects', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('keydown', { key: 'ArrowDown' }); // opens
    expect(input.attributes('aria-expanded')).toBe('true');
    await input.trigger('keydown', { key: 'ArrowDown' }); // move down (skips disabled)
    await input.trigger('keydown', { key: 'ArrowUp' }); // move up
    await input.trigger('keydown', { key: 'Enter' }); // select active
    expect(w.emitted('update:modelValue')).toBeTruthy();
  });

  it('Tab reverts the query and closes', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('zz');
    await input.trigger('keydown', { key: 'Tab' });
    expect((input.element as HTMLInputElement).value).toBe('Name');
    expect(input.attributes('aria-expanded')).toBe('false');
  });

  it('click outside reverts + closes', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts }, attachTo: document.body });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('zz');
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await w.vm.$nextTick();
    expect((input.element as HTMLInputElement).value).toBe('Name');
    expect(input.attributes('aria-expanded')).toBe('false');
    w.unmount();
  });
});

describe('Combobox', () => {
  it('opens on focus and lists all options', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    expect(input.attributes('aria-expanded')).toBe('true');
    expect(bodyOptions().length).toBe(4);
  });

  it('filters options as the user types', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('ru');
    const labels = bodyOptions().map((o) => o.text());
    expect(labels).toEqual(['Runtime']);
  });

  it('selects a filtered option and reflects the label', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('year');
    await bodyOptions()[0].trigger('click');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['year']);
    expect((input.element as HTMLInputElement).value).toBe('Year');
  });

  it('shows an empty state when nothing matches', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('zzz');
    expect(bodyOptions().length).toBe(0);
    expect(screen('.phlix-combobox__empty').exists()).toBe(true); // design-016: the empty row rides the teleported list
  });

  it('Escape reverts the query to the selected label', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('zzz');
    await input.trigger('keydown', { key: 'Escape' });
    expect((input.element as HTMLInputElement).value).toBe('Name');
    expect(input.attributes('aria-expanded')).toBe('false');
  });
});

/**
 * phlix-ui-design-008 — the leave-the-widget arrow rule (pin a / pin d).
 * The trigger is a focusable BUTTON, so a released edge arrow lets the
 * spatial engine carry focus onward; the list collapses through closeList()
 * (the design-010 write-back choke point) to avoid a ghost-open dropdown.
 * Escape while the list is closed keeps focus ON the trigger — phlix-ui__design::S-design-017
 * rotated pin d: the key still exits the widget (cancelled, the list stays
 * shut) but the arm must never park focus on <body>.
 */
describe('Select — arrows release at the list edges (S-ui-design-06 / design-008)', () => {
  it('ArrowDown at the last enabled option collapses the list and releases the key', async () => {
    const w = mount(Select, { props: { modelValue: 'name', options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await rawClick(trigger.element); // open, active=Name(0)
    await rawKeydown(trigger.element, 'ArrowDown'); // -> Year(1)
    await rawKeydown(trigger.element, 'ArrowDown'); // skips Rating -> Runtime(3) = last enabled
    const ev = await rawKeydown(trigger.element, 'ArrowDown'); // at edge — RELEASE
    expect(ev.defaultPrevented).toBe(false);
    expect(trigger.attributes('aria-expanded')).toBe('false'); // no ghost list behind released focus
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('ArrowUp at the first enabled option collapses and releases', async () => {
    const w = mount(Select, { props: { modelValue: 'name', options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await rawClick(trigger.element); // open, active=Name(0) = first enabled
    const ev = await rawKeydown(trigger.element, 'ArrowUp');
    expect(ev.defaultPrevented).toBe(false);
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('control — a mid-list arrow is still swallowed and the list stays open (EXPECTED-PASS-AT-ANCHOR)', async () => {
    const w = mount(Select, { props: { modelValue: 'name', options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await rawClick(trigger.element);
    const ev = await rawKeydown(trigger.element, 'ArrowDown'); // 0 -> 1, interior
    expect(ev.defaultPrevented).toBe(true);
    expect(trigger.attributes('aria-expanded')).toBe('true');
  });

  it('Escape while closed keeps focus on the trigger (pin d rotated by S-design-017 — the key exits without a body park)', async () => {
    const w = mount(Select, { props: { modelValue: 'name', options: opts }, attachTo: document.body });
    const trigger = w.find<HTMLButtonElement>('.phlix-select__trigger');
    trigger.element.focus(); // real DOM focus; the list stays CLOSED (button focus does not open it)
    await nextTick();
    expect(trigger.attributes('aria-expanded')).toBe('false');
    const ev = await rawKeydown(trigger.element, 'Escape');
    // Preserved halves of the old pin d: the key is swallowed (it exits the
    // widget's interaction model rather than leaking to the page) and the
    // list does not open.
    expect(ev.defaultPrevented).toBe(true);
    expect(trigger.attributes('aria-expanded')).toBe('false');
    // Rotated half (phlix-ui__design::S-design-017): the arm RE-ANCHORS focus
    // on the trigger instead of blurring it away — focus must never park on
    // <body>. The explicit body assertion is the bug-class tripwire: a
    // reintroduced blur() reddens here even if the toBe above is weakened.
    expect(document.activeElement).toBe(trigger.element);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });
});

/**
 * phlix-ui-design-016 (S-ui-design-14) — the listbox teleports to <body>.
 *
 * RED at the un-teleported base: there the <ul> lives INSIDE the component root,
 * so a scrolling/overflow:hidden ancestor (the modal body, the canonical victim)
 * clips it, and the body-level assertions below cannot see it at all. The cure:
 * `<Teleport to="body">` + shared useAnchoredPlacement (flip-aware fixed
 * positioning) + a zero-weight teleport trap-zone for the S-07 membership law.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { layerFocusDepth } from './useFocusTrap';

const selectSfc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'Select.vue'), 'utf8');
const modalSfc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'Modal.vue'), 'utf8');

/** Numeric z-index of a selector's rule body (handles `var(--token, N)` — same
 *  extraction shape as the Menu.test.ts z-scale trio pin). */
function zIndex(sfc: string, selector: string): number {
  const rule = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([\\s\\S]*?)\\}`);
  const body = rule.exec(sfc)?.[1];
  if (!body) throw new Error(`no rule for ${selector}`);
  const m = /z-index:\s*(?:var\([^,]+,\s*)?(\d+)/.exec(body);
  if (!m) throw new Error(`no z-index on ${selector}`);
  return Number(m[1]);
}

describe('Select — teleported listbox (phlix-ui-design-016)', () => {
  it('the open list mounts on <body>, OUTSIDE any ancestor subtree', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const w = mount(Select, { props: { modelValue: null, options: opts }, attachTo: host });
    await w.find('.phlix-select__trigger').trigger('click');
    // The list is no longer inside the component root…
    expect(w.find('[role="listbox"]').exists()).toBe(false);
    // …it is a direct child of <body> — an ancestor's overflow can never clip it.
    const list = document.body.querySelector('.phlix-select__list');
    expect(list).not.toBeNull();
    expect(list!.parentElement).toBe(document.body);
    expect(host.contains(list!)).toBe(false);
    w.unmount();
    host.remove();
  });

  it('the open list is a trap-zone member and the slot releases on close (S-07 law)', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await nextTick(); // the zone re-asserts one tick after (open) mount
    expect(bodyListbox().attributes('data-focus-trap')).toBeDefined();
    const trigger = w.find('.phlix-select__trigger');
    await rawKeydown(trigger.element, 'Escape');
    // ROTATED by phlix-ui__design::S-design-019: the list is `v-if` now, so
    // "released" means the panel node is GONE — assert that first, because the
    // screen() helper falls back to <body> on a miss and a bare attribute read
    // would pass vacuously. The stack-depth half of the law stays pinned below.
    expect(document.querySelector('.phlix-select__list')).toBeNull();
    expect(bodyListbox().attributes('data-focus-trap')).toBeUndefined();
    w.unmount();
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

    it('a trigger near the viewport bottom flips the list ABOVE it', async () => {
    // jsdom knows no layout — drive the pure seam by stubbing the trigger's
    // geometry: bottom edge at y=740 of a 768-high viewport leaves 28px below,
    // far under the panel's fallback height (280 + 4 gap), so the panel flips:
    // top = max(8, rect.top - panelH - gap) = 700 - 280 - 4 = 416.
    const proto = HTMLElement.prototype;
    const original = proto.getBoundingClientRect;
    proto.getBoundingClientRect = function () {
      return {
        x: 16, y: 700, top: 700, left: 16, bottom: 740, right: 136, width: 120, height: 40,
        toJSON: () => ({}),
      } as DOMRect;
    };
    const restoreMetrics = stubPanelMetrics();
    try {
      const w = mount(Select, { props: { modelValue: null, options: opts } });
      await w.find('.phlix-select__trigger').trigger('click');
      await nextTick();
      await nextTick();
      const list = bodyListbox();
      expect(list.classes()).toContain('is-flipped');
      expect(list.attributes('style')).toContain('top: 416px');
      // The old min-width:100% contract survives the teleport as an inline
      // measurement of the trigger box.
      expect(list.attributes('style')).toContain('min-width: 120px');
      w.unmount();
    } finally {
      proto.getBoundingClientRect = original;
      restoreMetrics();
    }
  });

  it('the listbox tier floats above the modal overlay it escapes (z-scale)', () => {
    const listZ = zIndex(selectSfc, '.phlix-select__list');
    const modalZ = zIndex(modalSfc, '.phlix-modal');
    expect(listZ, `listbox (${listZ}) must sit above the modal overlay (${modalZ})`).toBeGreaterThan(modalZ);
    expect(listZ).toBeLessThan(1100); // stays below the command palette (Menu.test.ts trio pin)
  });

  it('glass tone marks the teleported list itself (descendant rules need the class on-body)', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts, tone: 'glass' } });
    await w.find('.phlix-select__trigger').trigger('click');
    expect(bodyListbox().classes()).toContain('is-glass');
    expect(w.classes()).toContain('is-glass'); // trigger styling keeps the root class
    w.unmount();
  });

  it('an option click on the BODY-LEVEL list is not an outside click', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    const opt = bodyOptions()[1]!;
    opt.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await nextTick();
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('true');
    await opt.trigger('click');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['year']);
    w.unmount();
  });

  it('the layer-focus stack returns to its resting depth after close', async () => {
    const before = layerFocusDepth();
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await nextTick();
    expect(layerFocusDepth()).toBe(before + 1);
    await rawKeydown(w.find('.phlix-select__trigger').element, 'Escape');
    expect(layerFocusDepth()).toBe(before);
    w.unmount();
  });
});

// phlix-ui-design-039 (S-ui-design-31): 'last' used to delegate to
// nextEnabledIndex(options, 0, -1), which returns `from` (0) when EVERY option
// is disabled — a bogus "last" row. Both edges must agree on -1.
describe('listbox — edgeEnabledIndex on a closed list (phlix-ui-design-039)', () => {
  const allOff = [
    { value: 'a', label: 'A', disabled: true },
    { value: 'b', label: 'B', disabled: true },
  ];
  it('returns -1 for BOTH edges when nothing is selectable', () => {
    expect(edgeEnabledIndex(allOff, 'first')).toBe(-1);
    expect(edgeEnabledIndex(allOff, 'last')).toBe(-1);
    expect(edgeEnabledIndex([], 'first')).toBe(-1);
    expect(edgeEnabledIndex([], 'last')).toBe(-1);
  });
});

// phlix-ui__design::S-design-016 (finding ui-design-020) — an empty options
// list must not open onto nothing. Before this step, `options: []` rendered a
// blank floating panel: the listbox existed, carried zero rows, and said
// nothing. The fallback row follows the sibling Combobox vocabulary
// (`common.noMatches` on a filter miss); an option list that never had any
// entries is a different fact and gets its own key, `common.noOptions`.
describe('Select — empty options list shows a fallback label (design-016)', () => {
  // The list teleports to <body> and the panel itself is v-show'd (always
  // mounted once rendered), so query the fallback row directly — the `screen`
  // helper above falls back to document.body on a miss, which would make a
  // negative `.exists()` vacuous.
  const emptyRow = () => document.querySelector('.phlix-select__empty');

  it('an empty options list renders the fallback row, not a blank dropdown', async () => {
    const w = mount(Select, { props: { modelValue: null, options: [] } });
    await w.find('.phlix-select__trigger').trigger('click');
    expect(bodyOptions().length).toBe(0);
    expect(emptyRow(), 'an empty list must carry a fallback label').not.toBeNull();
    expect(emptyRow()!.textContent?.trim()).toBe('No options');
    w.unmount();
  });

  it('routes the fallback label through the catalog (common.noOptions)', async () => {
    const w = mount(Select, {
      props: { modelValue: null, options: [] },
      global: {
        provide: { phlixConfig: { messages: { common: { noOptions: 'SENTINEL-NO-OPTIONS' } } } },
      },
    });
    await w.find('.phlix-select__trigger').trigger('click');
    expect(emptyRow(), 'the fallback row must exist for its copy to route').not.toBeNull();
    expect(emptyRow()!.textContent?.trim()).toBe('SENTINEL-NO-OPTIONS');
    w.unmount();
  });

  it('CONTROL: a non-empty list renders options and no fallback row', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    expect(bodyOptions().length).toBe(4);
    expect(emptyRow()).toBeNull();
    w.unmount();
  });
});

// phlix-ui-design-039 (S-ui-design-31): the public seam — toggleMenu was already
// exposed; `flipped` ports the retired local dropUp signal (anchored placement)
// so callers can adapt to an upward-open panel.
describe('Select — public seam', () => {
  it('exposes toggleMenu and the anchored `flipped` signal', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts }, attachTo: document.body });
    const vm = w.vm as unknown as { toggleMenu: () => void; flipped: boolean };
    expect(typeof vm.toggleMenu).toBe('function');
    expect(typeof vm.flipped).toBe('boolean');
    vm.toggleMenu();
    await nextTick();
    await nextTick();
    expect(document.querySelector('.phlix-select__list')).not.toBeNull();
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('true');
    vm.toggleMenu();
    await nextTick();
    await nextTick();
    // The Select list is lazy-mounted (S-design-019): after a close the panel is
    // unmounted, so closed-ness is read through the trigger's combobox contract,
    // like the close pins above.
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false');
    w.unmount();
  });
});

/**
 * phlix-ui__design::S-design-019 (finding ui-design-024) — the Select listbox is
 * a lazy-mounted panel: before the FIRST open, the teleported list does not
 * exist on <body> at all, so a widget that is never opened pays zero option-node
 * cost. This is the Select half of the "closed panel shouldn't mount its whole
 * list" cure; Combobox is deliberately EXCLUDED (its closed list is a pinned
 * consumer contract — see Combobox.test.ts). The companion FilterBar census lives
 * in FilterBar.test.ts.
 */
describe('Select — teleported list lazy-mounts (S-design-019)', () => {
  it('before first open, <body> carries ZERO option nodes and no list for the widget', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts }, attachTo: document.body });
    await nextTick();
    // The contract: a never-opened Select renders none of its option rows.
    expect(document.querySelectorAll('.phlix-select__option')).toHaveLength(0);
    expect(document.querySelector('.phlix-select__list')).toBeNull();
    // …while the trigger is fully present (this is a mount-strategy change, not
    // a render failure — the control still exists and is closed).
    expect(w.find('.phlix-select__trigger').exists()).toBe(true);
    expect(w.find('.phlix-select__trigger').attributes('aria-expanded')).toBe('false');
    w.unmount();
  });

  it('open mounts the option rows, close unmounts them again (no leave-behind)', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts }, attachTo: document.body });
    expect(document.querySelectorAll('.phlix-select__option')).toHaveLength(0);
    await w.find('.phlix-select__trigger').trigger('click'); // first open
    await nextTick();
    expect(document.querySelector('.phlix-select__list')).not.toBeNull();
    expect(document.querySelectorAll('.phlix-select__option')).toHaveLength(opts.length);
    await w.find('.phlix-select__trigger').trigger('click'); // close
    await nextTick();
    // Lazy-mount is symmetric: a closed panel leaves no option nodes behind.
    expect(document.querySelector('.phlix-select__list')).toBeNull();
    expect(document.querySelectorAll('.phlix-select__option')).toHaveLength(0);
    w.unmount();
  });
});

/**
 * phlix-ui__design::S-design-041 (finding ui-design-057) — RTL honesty at the
 * Select seat. `.phlix-select__value` truncated its label toward a physical
 * `text-align: left`, which pins the ellipsis to the visual left under a
 * right-to-left writing mode; the value must be direction-relative (`start`)
 * so it truncates toward the inline end in BOTH directions.
 *
 * The proof is the repo-proven dir-flip snapshot (UserMenu.test.ts / S-shell-049
 * and scrub-rtl.test.ts / S-player-051 precedent). jsdom does NOT inject a
 * scoped SFC `<style>`, so this suite injects the block itself (the raw source
 * carries the UNSCOPED selectors, which match the mounted nodes) and flips
 * `dir` on the mounted root, exactly the reflow a real dir change triggers.
 *
 * Why the teeth are "not `left`", not a physical-edge flip: `text-align`'s
 * initial value is `start`, so a bare element reads `start` regardless — the
 * assertion is only load-bearing because the SHIPPED rule is in the cascade.
 * With the real rule injected, a physical `left` computes to `left` (jsdom does
 * not map it to the logical keyword) and reddens the `start` expectation; the
 * correct `start` computes to `start` in both directions, which is precisely
 * the direction-relative promise a physical `left` cannot keep. The source-form
 * census below is the belt-and-suspenders arm that survives any jsdom quirk.
 */
describe('Select — dir=rtl mirror snapshot (S-design-041)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const src = readFileSync(join(here, 'Select.vue'), 'utf8');
  const styleText = /<style scoped>([\s\S]*?)<\/style>/.exec(src)?.[1] ?? '';

  let styleEl: HTMLStyleElement | null = null;
  afterEach(() => {
    styleEl?.remove();
    styleEl = null;
    document.body.innerHTML = '';
  });

  function inject() {
    styleEl = document.createElement('style');
    styleEl.textContent = styleText;
    document.head.appendChild(styleEl);
  }

  it('the trigger value keeps a direction-relative start edge across a dir flip', async () => {
    inject();
    const w = mount(Select, { props: { modelValue: 'year', options: opts }, attachTo: document.body });
    const root = w.element;
    const value = w.get('.phlix-select__value').element;

    root.setAttribute('dir', 'ltr');
    expect(getComputedStyle(value).textAlign, 'ltr: value aligns to the inline start').toBe('start');
    root.setAttribute('dir', 'rtl');
    expect(getComputedStyle(value).textAlign, 'rtl: still inline start, never the pinned left').toBe('start');
    w.unmount();
  });

  it('the shipped rule carries the logical keyword, not a physical left (census)', () => {
    const body = /\.phlix-select__value\s*\{([^}]*)\}/.exec(styleText)?.[1] ?? '';
    expect(body, 'value rule must be present').not.toBe('');
    expect(body).toMatch(/text-align:\s*start/);
    expect(body).not.toMatch(/text-align:\s*left/);
  });

  it('the teleported listbox anchor stays physical (allowlisted: useAnchoredPlacement writes an inline left)', () => {
    // S-design-041 allowlist. `.phlix-select__list` is positioned by an INLINE
    // physical `left` from useAnchoredPlacement (getBoundingClientRect), so its
    // CSS `left: 0` is the fixed-overlay origin, NOT a direction edge — turning
    // it logical would leave both edges constrained under rtl and stretch the
    // panel. Pinned here so a future sweep cannot "fix" it into a regression.
    const body = /\.phlix-select__list\s*\{([^}]*)\}/.exec(styleText)?.[1] ?? '';
    expect(body).toMatch(/(^|[;{\s])left:\s*0/);
    expect(body).not.toMatch(/inset-inline/);
  });
});
