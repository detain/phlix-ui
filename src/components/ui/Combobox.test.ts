/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import Combobox from './Combobox.vue';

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
    await w.findAll('.phlix-combobox__option')[1].trigger('click');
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
    const selected = w.findAll('.phlix-combobox__option').filter((o) => o.attributes('aria-selected') === 'true');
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
 * and Escape while closed blurs the control instead of doing nothing.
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

  it('Escape while closed blurs the input (pin d — the key exits the widget)', async () => {
    const w = mount(Combobox, { props: { modelValue: 'name', options: opts }, attachTo: document.body });
    const input = w.find<HTMLInputElement>('input[role="combobox"]');
    input.element.focus(); // real DOM focus so activeElement is meaningful; opens the list
    await nextTick();
    expect(input.attributes('aria-expanded')).toBe('true');
    await rawKeydown(input.element, 'Escape'); // first Escape closes, focus stays
    expect(input.attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(input.element);
    const esc = await rawKeydown(input.element, 'Escape'); // closed — Escape now releases focus
    expect(esc.defaultPrevented).toBe(true);
    expect(document.activeElement).not.toBe(input.element);
    w.unmount();
  });
});
