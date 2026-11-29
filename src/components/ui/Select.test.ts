/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import Select from './Select.vue';
import Combobox from './Combobox.vue';
import { normalizeOptions, nextEnabledIndex, edgeEnabledIndex } from './listbox';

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
    expect(w.find('[role="listbox"]').exists()).toBe(true);
    expect(w.findAll('[role="option"]').length).toBe(4);
  });

  it('selects an option on click and emits value + change', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await w.findAll('[role="option"]')[1].trigger('click');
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
    expect(w.find(`#${activeId}`).classes()).toContain('is-active');
    expect(w.find(`#${activeId}`).text()).toContain('Year');
  });

  it('type-to-jump highlights the matching option', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    const trigger = w.find('.phlix-select__trigger');
    await trigger.trigger('click');
    await trigger.trigger('keydown', { key: 'r' }); // -> "Runtime" (rating is disabled)
    const activeId = trigger.attributes('aria-activedescendant');
    expect(w.find(`#${activeId}`).text()).toContain('Runtime');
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
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Name'); // miss moves nothing
    await trigger.trigger('keydown', { key: 'y' }); // fresh search: only 'Year' starts with 'y'
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Year');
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
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Banana');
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
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apple');
    await trigger.trigger('keydown', { key: 'p' }); // 'ap' -> still Apple(0)
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apple');
    await trigger.trigger('keydown', { key: 'r' }); // 'apr' -> Apricot(1)
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apricot');
    await trigger.trigger('keydown', { key: 'i' }); // 'apri' -> still Apricot(1)
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Apricot');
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
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Runtime');
    await trigger.trigger('keydown', { key: 'Home' });
    expect(w.find(`#${trigger.attributes('aria-activedescendant')}`).text()).toContain('Name');
    await w.findAll('[role="option"]')[3].trigger('pointermove');
    expect(w.findAll('[role="option"]')[3].classes()).toContain('is-active');
  });

  it('clicking a disabled option does not select', async () => {
    const w = mount(Select, { props: { modelValue: null, options: opts } });
    await w.find('.phlix-select__trigger').trigger('click');
    await w.findAll('[role="option"]')[2].trigger('click'); // rating (disabled)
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
    await w.findAll('[role="option"]')[1].trigger('click'); // select Year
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
    expect(w.findAll('[role="option"]').length).toBe(4);
  });

  it('filters options as the user types', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('ru');
    const labels = w.findAll('[role="option"]').map((o) => o.text());
    expect(labels).toEqual(['Runtime']);
  });

  it('selects a filtered option and reflects the label', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('year');
    await w.findAll('[role="option"]')[0].trigger('click');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['year']);
    expect((input.element as HTMLInputElement).value).toBe('Year');
  });

  it('shows an empty state when nothing matches', async () => {
    const w = mount(Combobox, { props: { modelValue: null, options: opts } });
    const input = w.find('input[role="combobox"]');
    await input.trigger('focus');
    await input.setValue('zzz');
    expect(w.findAll('[role="option"]').length).toBe(0);
    expect(w.find('.phlix-combobox__empty').exists()).toBe(true);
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
 * Escape while the list is closed blurs the trigger instead of dead-ending.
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

  it('Escape while closed blurs the trigger (pin d — the key exits the widget)', async () => {
    const w = mount(Select, { props: { modelValue: 'name', options: opts }, attachTo: document.body });
    const trigger = w.find<HTMLButtonElement>('.phlix-select__trigger');
    trigger.element.focus(); // real DOM focus; the list stays CLOSED (button focus does not open it)
    await nextTick();
    expect(trigger.attributes('aria-expanded')).toBe('false');
    const ev = await rawKeydown(trigger.element, 'Escape');
    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).not.toBe(trigger.element);
    w.unmount();
  });
});
