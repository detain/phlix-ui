/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import Menu from './Menu.vue';
import Modal from './Modal.vue';
import { nextTick, defineComponent, h, ref } from 'vue';
import { layerFocusDepth, clearLayerFocus } from './useFocusTrap';

const items = [
  { label: 'Watched' },
  { label: 'Unwatched' },
  { label: 'Refresh', disabled: true },
  { label: 'Remove', danger: true },
];

function getMenuEl() {
  return document.querySelector('[role="menu"]');
}

function getMenuItems() {
  return Array.from(document.querySelectorAll('[role="menuitem"]'));
}

function cleanMenu() {
  const el = document.querySelector('[role="menu"]');
  el?.remove();
}

/**
 * phlix-ui__design::S-design-032 (ui-design-044) — jsdom ships NO `scrollIntoView`
 * at all (`spatial-nav.test.ts:214` pins that fact), so a component's scroll call
 * is unobservable unless the test installs the method first. This writes a spy onto
 * the prototype and hands back a restore, which every caller runs in a `finally` so
 * a red assertion cannot leak the method into the next test.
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

afterEach(() => {
  cleanMenu();
});

describe('Menu', () => {
  it('does not render the menu list when closed', () => {
    mount(Menu, { props: { items, open: false } });
    expect(getMenuEl()).toBeNull();
  });

  it('renders the menu list when open', async () => {
    mount(Menu, {
      props: { items, open: true },
      attachTo: document.body,
    });
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).not.toBeNull();
    expect(getMenuItems().length).toBe(4);
  });

  it('opens on trigger click', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).not.toBeNull();
    expect(getMenuItems().length).toBe(4);
    w.unmount();
  });

  it('closes on outside click', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).not.toBeNull();
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('closes on Escape', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).not.toBeNull();
    await w.find('.phlix-menu').trigger('keydown', { key: 'Escape' });
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('ArrowDown opens at first and navigates, skipping disabled', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Watched');

    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Unwatched');

    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Remove');

    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Watched');
    w.unmount();
  });

  it('ArrowUp opens at last and navigates, wrapping', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowUp' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Remove');
    w.unmount();
  });

  it('Home goes to first enabled, End to last enabled', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowUp' });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'Home' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Watched');

    await w.find('.phlix-menu').trigger('keydown', { key: 'End' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Remove');
    w.unmount();
  });

  it('Enter selects the active item and emits select', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    await nextTick();
    expect(w.emitted('select')![0]).toMatchObject([{ label: 'Watched' }, 0]);
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('Space selects the active item', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: ' ' });
    await flushPromises();
    await nextTick();
    expect(w.emitted('select')![0]).toMatchObject([{ label: 'Watched' }, 0]);
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('clicking a menuitem selects it', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    getMenuItems()[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(w.emitted('select')![0]).toMatchObject([{ label: 'Unwatched' }, 1]);
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('disabled item is skipped in keyboard navigation', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Watched');

    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Unwatched');

    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    expect(getMenuItems().find((el) => el.getAttribute('tabindex') === '0')?.textContent?.trim()).toBe('Remove');
    w.unmount();
  });

  it('clicking a disabled item does not select', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    getMenuItems()[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(w.emitted('select')).toBeFalsy();
    expect(getMenuEl()).not.toBeNull();
    w.unmount();
  });

  it('danger item has is-danger class', async () => {
    const w = mount(Menu, {
      props: { items, open: true },
      attachTo: document.body,
    });
    await flushPromises();
    await nextTick();
    const dangerItem = getMenuItems()[3];
    expect(dangerItem.classList.contains('is-danger')).toBe(true);
    expect(dangerItem.classList.contains('is-disabled')).toBe(false);
    w.unmount();
  });

  it('disabled item has aria-disabled and is-disabled class', async () => {
    const w = mount(Menu, {
      props: { items, open: true },
      attachTo: document.body,
    });
    await flushPromises();
    await nextTick();
    const disabledItem = getMenuItems()[2];
    expect(disabledItem.classList.contains('is-disabled')).toBe(true);
    expect(disabledItem.getAttribute('aria-disabled')).toBe('true');
    w.unmount();
  });

  it('only active item has tabindex=0 (roving tabindex)', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await nextTick();
    const tabindex0 = getMenuItems().filter((el) => el.getAttribute('tabindex') === '0');
    const tabindexNeg1 = getMenuItems().filter((el) => el.getAttribute('tabindex') === '-1');
    expect(tabindex0.length).toBe(1);
    expect(tabindexNeg1.length).toBe(3);
    w.unmount();
  });

  it('pointermove sets active item', async () => {
    const w = mount(Menu, {
      props: { items, open: true },
      attachTo: document.body,
    });
    await flushPromises();
    await nextTick();
    const removeItem = getMenuItems()[3];
    removeItem.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(removeItem.getAttribute('tabindex')).toBe('0');
    w.unmount();
  });

  // phlix-ui__design::S-design-032 (ui-design-044) — the pointer arm had always
  // moved the highlight but never scrolled its row into view, so hovering a row
  // below the fold of an already-scrolled list highlighted something the user
  // could not see. The keyboard arms (navigate/Home/End/typeahead) all carried
  // the row into view; this pins the pointer to the same law.
  it('pointermove scrolls the highlighted row into view (S-design-032)', async () => {
    const { spy, restore } = spyScrollIntoView();
    try {
      const w = mount(Menu, {
        props: { items, open: true },
        attachTo: document.body,
      });
      await flushPromises();
      await nextTick();
      spy.mockClear();
      const removeItem = getMenuItems()[3];
      removeItem.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await flushPromises();
      await nextTick();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ block: 'nearest' });
      // The scrolled row is the highlighted row — the tabindex-0 element the
      // seam queries for, not merely "some element".
      expect(spy.mock.instances[0]).toBe(getMenuItems()[3]);
      w.unmount();
    } finally {
      restore();
    }
  });

  it('pointermove over a DISABLED row highlights nothing and scrolls nothing (S-design-032 guard)', async () => {
    const { spy, restore } = spyScrollIntoView();
    try {
      const w = mount(Menu, {
        props: { items, open: true },
        attachTo: document.body,
      });
      await flushPromises();
      await nextTick();
      spy.mockClear();
      const disabled = getMenuItems()[2]; // 'Refresh', disabled
      disabled.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await flushPromises();
      await nextTick();
      expect(disabled.getAttribute('tabindex')).toBe('-1');
      expect(spy).not.toHaveBeenCalled();
      w.unmount();
    } finally {
      restore();
    }
  });

  it('v-model:open emits update:open(true) on open', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    expect(w.emitted('update:open')![0]).toEqual([true]);
    w.unmount();
  });

  it('emits select with item and index', async () => {
    const w = mount(Menu, {
      props: { items, open: true },
      attachTo: document.body,
    });
    await flushPromises();
    await nextTick();
    getMenuItems()[3].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    const [item, index] = w.emitted('select')![0] as [{ label: string }, number];
    expect(item.label).toBe('Remove');
    expect(index).toBe(3);
    w.unmount();
  });

  it('item with onClick calls it on select', async () => {
    const onClick = vi.fn();
    const w = mount(Menu, {
      props: { items: [{ label: 'Action', onClick }], open: true },
      attachTo: document.body,
    });
    await flushPromises();
    await nextTick();
    getMenuItems()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(onClick).toHaveBeenCalled();
    w.unmount();
  });

  it('Tab closes the menu without selecting', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).not.toBeNull();
    await w.find('.phlix-menu').trigger('keydown', { key: 'Tab' });
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    expect(w.emitted('select')).toBeFalsy();
    w.unmount();
  });

  it('gives every instance a distinct non-empty menu id', async () => {
    // Guards the per-instance id property (S-ui-design-01): two Menus in ONE
    // render (one app tree — useId uniqueness is app-scoped, as in the real
    // SPAs) must never collide on the teleported list id.
    const TwoMenus = defineComponent({
      setup() {
        return () =>
          h('div', [
            h(Menu, { items, open: true }),
            h(Menu, { items, open: true }),
          ]);
      },
    });
    const w = mount(TwoMenus, { attachTo: document.body });
    await flushPromises();
    await nextTick();
    const menus = Array.from(document.querySelectorAll('[role="menu"]'));
    expect(menus.length).toBe(2);
    const ids = menus.map((el) => el.id);
    expect(ids.every((id) => id !== '')).toBe(true);
    expect(new Set(ids).size).toBe(2);
    w.unmount();
  });
});

/**
 * Printable-key typeahead (ui-design-059 / S-design-043): Menu jumps from the
 * SAME listbox arm Select's suite pins — prefix accumulation, the miss-clears-
 * the-buffer law (phlix-ui-design-036), disabled rows never matching. The
 * legs mirror Select.test.ts one-for-one; the one deliberate divergence is
 * the closed-panel leg: Select opens on a typed key, Menu does not (a typed
 * key acts on an already-open panel — Menu's trigger contract is arrows-
 * only entry).
 */
describe('Menu — printable-key typeahead from the shared listbox arm (ui-design-059)', () => {
  function activeItemText() {
    const el = document.querySelector('[role="menuitem"][tabindex="0"]');
    return el?.textContent?.trim() ?? '';
  }

  it('type-to-jump highlights the matching item', async () => {
    const w = mount(Menu, { props: { items, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'r' });
    // 'Refresh' also starts with r but is disabled — the arm skips it.
    expect(activeItemText()).toBe('Remove');
    w.unmount();
  });

  it('typeahead: a no-match keystroke resets the buffer — the next search runs fresh (design-036 law)', async () => {
    const w = mount(Menu, { props: { items, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'z' }); // miss — nothing starts with 'z'
    expect(activeItemText()).toBe('Watched'); // miss moves nothing
    await w.find('.phlix-menu').trigger('keydown', { key: 'u' }); // fresh 'u' -> 'Unwatched'
    expect(activeItemText()).toBe('Unwatched');
    w.unmount();
  });

  it('typeahead: the reset fires on a miss mid-prefix and the suffix search starts fresh (design-036)', async () => {
    const fruits = [{ label: 'Apple' }, { label: 'Apricot' }, { label: 'Banana' }];
    const w = mount(Menu, { props: { items: fruits, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'a' }); // 'a'  -> Apple(0)
    await w.find('.phlix-menu').trigger('keydown', { key: 'p' }); // 'ap' -> still Apple(0)
    await w.find('.phlix-menu').trigger('keydown', { key: 'q' }); // 'apq' -> miss, buffer resets
    await w.find('.phlix-menu').trigger('keydown', { key: 'b' }); // fresh 'b' -> Banana(2)
    expect(activeItemText()).toBe('Banana');
    w.unmount();
  });

  it('typeahead: a matching multi-char prefix still accumulates — the reset is miss-only (design-036 companion guard)', async () => {
    const fruits = [{ label: 'Apple' }, { label: 'Apricot' }, { label: 'Banana' }];
    const w = mount(Menu, { props: { items: fruits, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'a' }); // 'a' -> Apple(0)
    expect(activeItemText()).toBe('Apple');
    await w.find('.phlix-menu').trigger('keydown', { key: 'p' }); // 'ap' -> still Apple(0)
    expect(activeItemText()).toBe('Apple');
    await w.find('.phlix-menu').trigger('keydown', { key: 'r' }); // 'apr' -> Apricot(1)
    expect(activeItemText()).toBe('Apricot');
    await w.find('.phlix-menu').trigger('keydown', { key: 'i' }); // 'apri' -> still Apricot(1)
    expect(activeItemText()).toBe('Apricot');
    w.unmount();
  });

  it('typeahead: modifier chords never feed the buffer (Ctrl/Cmd/Meta guarded)', async () => {
    const w = mount(Menu, { props: { items, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'r', ctrlKey: true });
    expect(activeItemText()).toBe('Watched'); // untouched
    await w.find('.phlix-menu').trigger('keydown', { key: 'r' }); // plain 'r' still jumps
    expect(activeItemText()).toBe('Remove');
    w.unmount();
  });

  it('typeahead: a typed key does NOT open a closed menu (Menu entry stays arrows-only)', async () => {
    const w = mount(Menu, { props: { items, open: false }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'r' });
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('typeahead: closing resets the buffer — a reopen types from scratch', async () => {
    const w = mount(Menu, { props: { items, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'u' }); // 'u' -> Unwatched
    expect(activeItemText()).toBe('Unwatched');
    await w.find('.phlix-menu').trigger('keydown', { key: 'Escape' }); // close, buffer disposed
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'ArrowDown' }); // reopen at first
    await flushPromises();
    await nextTick();
    await w.find('.phlix-menu').trigger('keydown', { key: 'w' }); // fresh 'w' -> Watched
    expect(activeItemText()).toBe('Watched');
    w.unmount();
  });
});

/**
 * CSS-contract pin (phlix-ui-design-044 / S-ui-design-36): the flipped-menu
 * transition offset must use a COMPOUND selector. Vue's <Transition
 * name="phlix-menu"> classes (phlix-menu-enter-from / phlix-menu-leave-to)
 * land on the same teleported element that carries `is-flipped`, so the old
 * space-combinator ancestor form was structurally unable to match — a dead
 * rule jsdom never executes. Same source-structure read as
 * Combobox.test.ts (the house precedent for this shape).
 */
describe('Menu — flipped transition offset uses a live selector (phlix-ui-design-044)', () => {
  const menuCss = (() => {
    const here = dirname(fileURLToPath(import.meta.url));
    const sfc = readFileSync(join(here, 'Menu.vue'), 'utf8');
    const style = sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/);
    if (!style) throw new Error('Menu.vue: no <style> block found');
    return style[1].replace(/\/\*[\s\S]*?\*\//g, '');
  })();

  it('carries the compound flipped enter-from/leave-to forms and no descendant form', () => {
    // phlix-ui-design-044: transition classes land ON the `.is-flipped`
    // element, so the compound selector is the only live shape.
    expect(menuCss).toContain('.phlix-menu.is-flipped.phlix-menu-enter-from');
    expect(menuCss).toContain('.phlix-menu.is-flipped.phlix-menu-leave-to');
    expect(menuCss).not.toMatch(/\.phlix-menu\.is-flipped\s+\./);
  });
});

/**
 * phlix-ui-design-015 [medium] — Overlay z-index scale: Menu teleports to
 * <body> and must float over the layers it is opened from. At base it declared
 * `z-index: 500`, UNDERNEATH Modal (`.phlix-modal`, 1000) and CommandPalette
 * (`.phlix-cmdk`, 1100): any menu opened from within a dialog rendered below it.
 *
 * Cure: a documented three-tier teleported-layer scale, Modal < Menu < Palette
 * (palette stays the top-most overlay). jsdom never applies an SFC's compiled
 * `<style scoped>`, so getComputedStyle would be tautological — these pins read
 * the REAL declared z-index number from each component's own stylesheet and
 * assert the ordering between the parsed values (the house `?raw`/readFileSync
 * source-census idiom), so a wrong number in any file reddens the suite.
 */
describe('Menu — teleported overlay z-index scale (phlix-ui-design-015)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const read = (rel: string) => readFileSync(join(here, rel), 'utf8');

  // Extract the numeric z-index declared on a top-level selector inside a rule
  // block (handles both bare `z-index: N` and the SSOT form
  // `z-index: var(--phlix-z-*, N)` — the fallback literal is always last).
  function zIndex(sfc: string, selector: string): number {
    const rule = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([\\s\\S]*?)\\}`);
    const body = rule.exec(sfc)?.[1];
    if (!body) throw new Error(`no rule for ${selector}`);
    const m = /z-index:\s*(?:var\([^,]+,\s*)?(\d+)/.exec(body);
    if (!m) throw new Error(`no z-index on ${selector}`);
    return Number(m[1]);
  }

  // Menu panel (`.phlix-menu__list`), Modal overlay scrim (`.phlix-modal`),
  // CommandPalette scrim (`.phlix-cmdk`).
  const menuZ = zIndex(read('./Menu.vue'), '.phlix-menu__list');
  const modalZ = zIndex(read('./Modal.vue'), '.phlix-modal');
  const paletteZ = zIndex(read('../CommandPalette.vue'), '.phlix-cmdk');

  it('floats the Menu panel above the Modal overlay (RED-AT-BASE)', () => {
    // The load-bearing ordering: 500 < 1000 at base → this reddens honestly.
    expect(menuZ, `Menu (${menuZ}) must sit above the Modal overlay (${modalZ})`).toBeGreaterThan(modalZ);
  });

  it('keeps the CommandPalette the top-most teleported layer (EXPECTED-PASS-ON-BASE)', () => {
    // Guards the cure from over-raising Menu past the palette; palette must beat
    // BOTH the menu and the modal. Passes at base (1100 > 500 and > 1000), which
    // is why it is loud-labeled EXPECTED-PASS-ON-BASE per the red-first rule.
    expect(paletteZ, `Palette (${paletteZ}) must sit above Menu (${menuZ})`).toBeGreaterThan(menuZ);
    expect(paletteZ, `Palette (${paletteZ}) must sit above Modal (${modalZ})`).toBeGreaterThan(modalZ);
  });

  it('all three layers are mounted — both-open scenario is real (EXPECTED-PASS-ON-BASE)', async () => {
    // Meaningful, non-tautological mount leg: proves a Menu opened while a Modal
    // is present — the exact both-mounted case the ordering pin protects — is a
    // supported composition, so the numeric pin above is not guarding a fiction.
    const modal = mount(Modal, { props: { modelValue: true }, attachTo: document.body });
    const menu = mount(Menu, { props: { items, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
    expect(getMenuEl()).not.toBeNull();
    modal.unmount();
    menu.unmount();
    cleanMenu();
  });
});

/**
 * phlix-ui-design-017 / S-ui-design-15 — Menu Tab must LEAVE, not refocus the
 * trigger. At the anchor the open-menu Tab handler both cancelled the event
 * (e.preventDefault()) and yanked focus back to the trigger button, so a
 * keyboard user could never Tab forward out of the menu. Cure: Tab closes the
 * menu and lets the event proceed (no preventDefault, no forced refocus —
 * focus continues in document order). Escape and click-outside keep their
 * dialog semantics EXACTLY: cancelled close + trigger restore. Tests (a)/(b)
 * are the red-drivers at the anchor; (c)/(d) are both-sides-green accumulation
 * guards (they pass before AND after the cure) proving the differentiation was
 * not bought by stripping restore from the paths that own it.
 */
describe('Menu — Tab leaves, Escape/click-outside restore the trigger (phlix-ui-design-017)', () => {
  function openMenuViaTrigger() {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    return w;
  }

  it('Tab keydown on the open menu is NOT cancelled, closes without selecting [RED-AT-ANCHOR]', async () => {
    const w = openMenuViaTrigger();
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    const menu = getMenuEl();
    expect(menu).not.toBeNull();
    // Real cancelable KeyboardEvent dispatched directly on the menu element:
    // defaultPrevented is the load-bearing assertion (a).
    const ev = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    (menu as HTMLElement).dispatchEvent(ev);
    await flushPromises();
    await nextTick();
    expect(ev.defaultPrevented, 'Tab must leave the event to the browser (phlix-ui-design-017)').toBe(false);
    expect(getMenuEl()).toBeNull();
    expect(w.emitted('select')).toBeFalsy();
    w.unmount();
  });

  it('Tab-close does NOT yank focus back to the trigger button [RED-AT-ANCHOR]', async () => {
    const w = openMenuViaTrigger();
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    const triggerBtn = w.find('button').element;
    const menu = getMenuEl() as HTMLElement;
    expect(menu).not.toBeNull();
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    // At the anchor closeMenu() focuses the trigger synchronously here → red.
    expect(document.activeElement, 'Tab-close must not refocus the trigger (phlix-ui-design-017)').not.toBe(
      triggerBtn,
    );
    w.unmount();
  });

  it('Escape-close STILL refocuses the trigger — differentiation regression guard [EXPECTED-PASS-AT-ANCHOR]', async () => {
    const w = openMenuViaTrigger();
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    const triggerBtn = w.find('button').element;
    const ev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    (getMenuEl() as HTMLElement).dispatchEvent(ev);
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    expect(ev.defaultPrevented, 'Escape keeps preventDefault (dialog-escape semantics)').toBe(true);
    expect(document.activeElement).toBe(triggerBtn);
    w.unmount();
  });

  it('click-outside close STILL refocuses the trigger — regression guard [EXPECTED-PASS-AT-ANCHOR]', async () => {
    const w = openMenuViaTrigger();
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    const triggerBtn = w.find('button').element;
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    expect(document.activeElement).toBe(triggerBtn);
    w.unmount();
  });
});

// ─────────────────────────────────────────────────────────────────────────
// phlix-ui-design-009 (S-ui-design-07): a Menu teleported to <body> escapes
// the [data-focus-trap] subtree of any Modal hosting it. Measured at anchor
// b81acbc5 (probe ud07b-probe.test.ts): Tab on a focused item with the Modal
// trap live → defaultPrevented TRUE and focus YANKED to .phlix-modal__close
// (panel also self-closed via its own design-017 leave path); Escape collapsed
// BOTH layers; layerFocusDepth() stayed 0 with the panel open, so the spatial
// engine resolved no trap scope and arrows walked the page BEHIND the modal.
// Cure: a zero-weight trap-zone seam (useTeleportTrapZone) marks the panel and
// occupies a layer while open; Tab then cycles within the panel ONLY under an
// outer trap (depth > 1) — the page-context design-017 leave semantics are
// byte-identical (depth === 1 falls through to the original branch).
// ─────────────────────────────────────────────────────────────────────────
describe('Menu — teleported panel owns its layer under an outer trap (phlix-ui-design-009)', () => {
  beforeEach(() => {
    clearLayerFocus();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    clearLayerFocus();
  });

  function mountModalMenu() {
    const modalOpen = ref(true);
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            Modal,
            {
              modelValue: modalOpen.value,
              'onUpdate:modelValue': (v: unknown) => {
                modalOpen.value = v as boolean;
              },
            },
            {
              default: () =>
                h(Menu, { items }, { default: () => h('button', 'Trigger') }),
            },
          );
      },
    });
    const w = mount(Host, { attachTo: document.body });
    return { w, modalOpen };
  }

  async function openNestedMenu() {
    const ctx = mountModalMenu();
    await flushPromises();
    await nextTick();
    await nextTick();
    (document.body.querySelector('.phlix-menu') as HTMLElement).click();
    await flushPromises();
    await nextTick();
    return ctx;
  }

  it('Tab inside a Modal cycles WITHIN the panel — no yank, no self-close [RED-AT-ANCHOR]', async () => {
    const { w, modalOpen } = await openNestedMenu();
    const menu = getMenuEl();
    expect(menu, 'nested menu should be open').not.toBeNull();
    const evt = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    (menu as HTMLElement).dispatchEvent(evt);
    await flushPromises();
    await nextTick();
    expect(evt.defaultPrevented).toBe(true);
    const still = getMenuEl();
    expect(
      still,
      'outer Modal trap must not yank focus out and the panel must not self-close on Tab under an outer trap',
    ).not.toBeNull();
    expect(still!.contains(document.activeElement as Node)).toBe(true);
    expect((document.activeElement as HTMLElement).textContent?.trim()).toBe(
      'Unwatched',
    );
    expect(modalOpen.value).toBe(true);
    w.unmount();
  });

  it('Shift+Tab from the first item wraps to the last ENABLED item [RED-AT-ANCHOR]', async () => {
    const { w } = await openNestedMenu();
    const menu = getMenuEl();
    expect(menu, 'nested menu should be open').not.toBeNull();
    (menu as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await flushPromises();
    await nextTick();
    const still = getMenuEl();
    expect(still, 'panel must stay open on Shift+Tab under an outer trap').not.toBeNull();
    expect((document.activeElement as HTMLElement).textContent?.trim()).toBe(
      'Remove',
    );
    w.unmount();
  });

  it('Escape closes ONLY the menu — Modal stays open, focus lands on the trigger [RED-AT-ANCHOR]', async () => {
    const { w, modalOpen } = await openNestedMenu();
    const menu = getMenuEl();
    expect(menu, 'nested menu should be open').not.toBeNull();
    const triggerBtn = document.querySelector('.phlix-menu button') as HTMLElement;
    const evt = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    menu!.dispatchEvent(evt);
    await flushPromises();
    await nextTick();
    expect(evt.defaultPrevented).toBe(true);
    expect(getMenuEl()).toBeNull();
    expect(
      modalOpen.value,
      'outer Modal must survive Escape while the teleported menu is open',
    ).toBe(true);
    expect(document.body.querySelector('.phlix-modal__panel')).not.toBeNull();
    expect(document.activeElement).toBe(triggerBtn);
    w.unmount();
  });

  /**
   * phlix-ui__design::S-design-001 — the TV-BACK leg the seat's Acceptance
   * names. The pin above dispatches Escape on the MENU node, which the panel's
   * own `@keydown` already handles; it proves nothing about the tizen shape.
   * The real TV path (`phlix-tizen-client/src/tizenBridge.ts`
   * `createFocusTrapLayer().close()`) rings the bell on the FIRST body-order
   * `[data-focus-trap]` — the modal panel, because a menu open inside a modal
   * teleports its list to <body> OUTSIDE that panel, so `trap.contains(
   * activeElement)` is false and the target is the panel itself. Without the
   * topmost-zone Escape arm that press died silently at the modal's CU-106
   * gate (the menu zone owns the top slot): D-pad BACK was a dead end.
   */
  it('tizen TV BACK: bubbling Escape on the FIRST body-order [data-focus-trap] (the modal panel) closes the menu, modal stays open [S-design-001]', async () => {
    const { w, modalOpen } = await openNestedMenu();
    const menu = getMenuEl();
    expect(menu, 'nested menu should be open').not.toBeNull();
    // The TV state: D-pad focus sits on a menu ROW, which lives in the
    // teleported list — a body-order SIBLING of the modal panel, not inside it.
    const row = menu!.querySelector<HTMLElement>('[tabindex="0"]');
    row!.focus();
    expect(document.activeElement).toBe(row);

    // Replicate the bridge verbatim: querySelector of the first trap, retarget
    // to activeElement only if the trap contains it (it does not → the panel).
    const trap = document.querySelector('[data-focus-trap]') as HTMLElement;
    expect(trap, 'first body-order trap is the modal panel, not the teleported menu').not.toBeNull();
    expect(trap.classList.contains('phlix-modal__panel')).toBe(true);
    expect(
      trap.contains(document.activeElement as Node),
      'the focused row is teleported outside the modal panel subtree',
    ).toBe(false);
    const target = trap.contains(document.activeElement as Node)
      ? (document.activeElement as HTMLElement)
      : trap;
    const evt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    target.dispatchEvent(evt);
    await flushPromises();
    await nextTick();

    expect(getMenuEl(), 'TV BACK on a Menu inside a Modal must close the menu').toBeNull();
    expect(modalOpen.value, 'the modal underneath must stay open').toBe(true);
    expect(document.body.querySelector('.phlix-modal__panel'), 'modal panel still mounted').not.toBeNull();
    expect(evt.defaultPrevented, 'the widget consumed the retarget, so the original press is marked handled').toBe(true);
    w.unmount();
  });

  /**
   * phlix-ui-design-043 (S-design-031): the design-009 pins above measure ONE
   * Tab press. The auditor's finding is about the PERMANENT property — the
   * nested panel is a cage that never opens — so the seat's acceptance names
   * that aspect explicitly ("document the intent (trap-owner choice) or add
   * an exit affordance beyond Escape"). This pin holds the documented choice:
   * repeated Tab is swallowed forever (more presses than there are enabled
   * rows, so a leak would show as the panel closing or focus leaving), the
   * layer count never grows or shrinks, and Escape remains the ONLY exit —
   * closing the panel alone while the outer trap survives.
   */
  it('repeated Tab NEVER escapes the nested panel; Escape is the only exit [design-043 cage leg]', async () => {
    const { w, modalOpen } = await openNestedMenu();
    const menu = getMenuEl();
    expect(menu, 'nested menu should be open').not.toBeNull();
    expect(layerFocusDepth(), 'Modal trap + panel zone = two layers').toBe(2);

    const enabledLabels = items.filter((i) => !i.disabled).map((i) => i.label);
    expect(enabledLabels).toEqual(['Watched', 'Unwatched', 'Remove']);

    // Two full cycles plus one: 3 enabled rows × 2 + 1. A single leak (a Tab
    // that closes the panel or hands focus to the outer trap) would surface
    // as a null panel, an escaped focus, or a swallowed-default flip.
    const presses = enabledLabels.length * 2 + 1;
    for (let i = 0; i < presses; i++) {
      const evt = new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true,
      });
      (getMenuEl() as HTMLElement).dispatchEvent(evt);
      await flushPromises();
      await nextTick();
      expect(evt.defaultPrevented, `Tab #${i + 1} must be swallowed`).toBe(true);
      const open = getMenuEl();
      expect(open, `panel must still be open after Tab #${i + 1}`).not.toBeNull();
      expect(
        open!.contains(document.activeElement as Node),
        `focus must stay inside the panel after Tab #${i + 1}`,
      ).toBe(true);
      expect(
        enabledLabels,
        `Tab #${i + 1} must land on an ENABLED row, never a disabled one`,
      ).toContain((document.activeElement as HTMLElement).textContent?.trim());
      expect(layerFocusDepth(), `layer count must be stable across Tab #${i + 1}`).toBe(2);
    }

    // The cycle is a ring, not a walk off the end: presses ≡ 1 (mod 3) from
    // the Watched start lands back on Unwatched — the same row a single press
    // reaches, proving the ring never drifts out.
    expect((document.activeElement as HTMLElement).textContent?.trim()).toBe('Unwatched');

    // And the cage has exactly one door.
    const esc = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    (getMenuEl() as HTMLElement).dispatchEvent(esc);
    await flushPromises();
    await nextTick();
    expect(esc.defaultPrevented).toBe(true);
    expect(getMenuEl(), 'Escape must be the exit the cage does not deny').toBeNull();
    expect(modalOpen.value, 'outer Modal must survive the escape').toBe(true);
    expect(document.body.querySelector('.phlix-modal__panel')).not.toBeNull();
    expect(layerFocusDepth(), 'the released zone must leave the outer trap standing').toBe(1);
    w.unmount();
  });

  it('standalone: the zone occupies one layer; Tab still LEAVES via the page path [RED-AT-ANCHOR depth leg]', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    expect(layerFocusDepth()).toBe(0);
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    expect(layerFocusDepth(), 'open panel must occupy exactly one trap layer').toBe(1);
    const menu = getMenuEl() as HTMLElement;
    const evt = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    menu.dispatchEvent(evt);
    await flushPromises();
    await nextTick();
    expect(
      evt.defaultPrevented,
      'page-context Tab must stay uncancelled (design-017 leave law, S-15 pin)',
    ).toBe(false);
    expect(getMenuEl()).toBeNull();
    expect(layerFocusDepth(), 'zone must release with the panel').toBe(0);
    w.unmount();
  });
});

/**
 * phlix-ui-design-030 / S-ui-design-24 — the widget side of the TV ring.
 *
 * tv.css keys the 10-foot focus ring on the roving-tabindex active marker
 * (`.phlix-menu__item.is-active`), not on aria-activedescendant — measured:
 * the spatial path never sets AAD on this component (tv.css docblock carries
 * the grep evidence). These pins bind Menu to that contract: it must keep
 * emitting exactly one is-active row whose tabindex follows activeIndex, and
 * must not fork the ring into a component-local [data-tv] rule (the ring is
 * token-owned; scoping to [data-tv] keeps non-TV surfaces zero-affected).
 */
describe('Menu — active-row marker feeds the TV focus ring (phlix-ui-design-030)', () => {
  const menuSrc = (() => {
    const here = dirname(fileURLToPath(import.meta.url));
    return readFileSync(join(here, 'Menu.vue'), 'utf8');
  })();

  it('binds .is-active + roving tabindex to the activeIndex (the selector tv.css keys the ring on)', () => {
    expect(menuSrc).toContain("'is-active': i === activeIndex");
    expect(menuSrc).toContain(':tabindex="i === activeIndex ? 0 : -1"');
  });

  it('ships no [data-tv] rule in its own stylesheet — the ring stays token-owned (negative pin)', () => {
    // A component-local TV ring would fork the shared tokens out of tv.css and
    // risk restyling any subtree a host marks data-tv; tv.css owns the ring.
    const style = menuSrc.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? '';
    expect(style).not.toContain('[data-tv]');
  });

  it('renders exactly one is-active/tabindex=0 row and ArrowDown moves the marker with it', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    const active0 = document.querySelectorAll('.phlix-menu__item.is-active');
    expect(active0, 'open must mark exactly one row (the tv ring anchor)').toHaveLength(1);
    expect(active0[0]?.getAttribute('tabindex')).toBe('0');
    const menu = getMenuEl() as HTMLElement;
    menu.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    );
    await flushPromises();
    await nextTick();
    const active1 = document.querySelectorAll('.phlix-menu__item.is-active');
    expect(active1, 'navigate must move the marker to exactly one row').toHaveLength(1);
    expect(active1[0]?.getAttribute('tabindex')).toBe('0');
    expect(active1[0]?.textContent).toContain('Unwatched');
    expect(document.querySelectorAll('.phlix-menu__item[tabindex="0"]')).toHaveLength(1);
    w.unmount();
  });
});

// ─────────────────────────────────────────────────────────────────────────
// phlix-ui-design-014 / S-ui-design-12 — the teleported panel is `position:
// fixed` and was anchored ONCE on open: scrolling the hosting Modal body or
// resizing the window afterwards left it stranded away from its trigger.
// Cure: useAnchoredPlacement re-measures on scroll/resize while open and
// detaches on close/unmount. The harness follows the conventions documented
// in HelpPopover.test.ts: jsdom rects are all-zero without stubs, mount
// needs `attachTo: document.body` for window-capture dispatch to reach, and
// scroll does NOT bubble — only the capture phase carries it to `window`.
// ─────────────────────────────────────────────────────────────────────────
describe('Menu — anchored panel tracks scroll/resize while open (phlix-ui-design-014)', () => {
  const restore: Array<() => void> = [];

  afterEach(() => {
    while (restore.length) restore.pop()!();
    document.body.innerHTML = '';
  });

  /** Stub everything `updatePosition()` measures (trigger rect, panel box, viewport). */
  function stubMetrics(opts: {
    rect?: Partial<DOMRect>;
    panelW?: number;
    panelH?: number;
    innerWidth?: number;
    innerHeight?: number;
  }) {
    const rect = { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, ...opts.rect };
    const realRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      return { ...rect, x: rect.left, y: rect.top, toJSON: () => rect } as DOMRect;
    };
    restore.push(() => {
      Element.prototype.getBoundingClientRect = realRect;
    });

    for (const [prop, val] of [
      ['offsetWidth', opts.panelW],
      ['offsetHeight', opts.panelH],
    ] as const) {
      if (val === undefined) continue;
      const prev = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
      Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get: () => val });
      restore.push(() => {
        if (prev) Object.defineProperty(HTMLElement.prototype, prop, prev);
        else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[prop];
      });
    }

    for (const [prop, val] of [
      ['innerWidth', opts.innerWidth],
      ['innerHeight', opts.innerHeight],
    ] as const) {
      if (val === undefined) continue;
      const prev = window[prop];
      Object.defineProperty(window, prop, { configurable: true, writable: true, value: val });
      restore.push(() => {
        Object.defineProperty(window, prop, { configurable: true, writable: true, value: prev });
      });
    }
  }

  async function openMounted(rect: Partial<DOMRect>) {
    stubMetrics({ rect, panelW: 180, panelH: 120, innerWidth: 1024, innerHeight: 768 });
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    return w;
  }

  it('re-anchors when a scroll on the hosting container moves the trigger', async () => {
    const w = await openMounted({ top: 100, bottom: 130, left: 200 });
    const menu = getMenuEl() as HTMLElement;
    // Control: anchored below the trigger, gap 4.
    expect(menu.style.top).toBe('134px');
    expect(menu.style.left).toBe('200px');

    // The scroll moved the trigger (page/Modal-body motion): re-measure fires.
    stubMetrics({ rect: { top: 20, bottom: 50, left: 200 } });
    const modalBody = document.createElement('div');
    document.body.appendChild(modalBody);
    modalBody.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(menu.style.top, 'scroll must reposition the panel, not leave it stranded').toBe('54px');
    expect(menu.style.left).toBe('200px');
    w.unmount();
  });

  it('re-anchors on window resize, flipping when the space below disappears', async () => {
    // Open with room below (vh 900: spaceBelow 200 ≥ 124 → no flip, top 704).
    stubMetrics({
      rect: { top: 670, bottom: 700, left: 300 },
      panelW: 180,
      panelH: 120,
      innerWidth: 1024,
      innerHeight: 900,
    });
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    const menu = getMenuEl() as HTMLElement;
    expect(menu.style.top).toBe('704px'); // control
    expect(menu.classList.contains('is-flipped')).toBe(false); // control

    // Window shrinks: spaceBelow 0 < 124 and r.top 670 > 0 → flip above.
    stubMetrics({ rect: { top: 670, bottom: 700, left: 300 }, innerHeight: 700 });
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(menu.style.top).toBe('546px'); // 670 - 120 - 4
    expect(menu.classList.contains('is-flipped')).toBe(true);
    w.unmount();
  });

  type Tracked = { type: string; handler: EventListener; capture: boolean };
  function trackedViewportCalls(spy: { mock: { calls: unknown[][] } }): Tracked[] {
    const out: Tracked[] = [];
    for (const call of spy.mock.calls as [
      string,
      EventListener | { handleEvent: (e: Event) => void } | null,
      (boolean | AddEventListenerOptions | undefined)?,
    ][]) {
      const [type, handler, opts] = call;
      if ((type !== 'scroll' && type !== 'resize') || !handler) continue;
      out.push({
        type,
        handler: handler as EventListener,
        capture: typeof opts === 'object' && opts !== null ? !!opts.capture : !!opts,
      });
    }
    return out;
  }

  it('subscribes scroll(capture)+resize on open and removes the SAME handlers on close', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    try {
      stubMetrics({ rect: { top: 100, bottom: 130, left: 200 }, panelW: 180, panelH: 120 });
      const w = mount(Menu, {
        props: { items, open: false },
        slots: { default: '<button>Trigger</button>' },
        attachTo: document.body,
      });
      await nextTick();
      // Two-sided control: a closed mount must not subscribe at all, so the
      // post-open counts below cannot be satisfied by mount-time noise.
      expect(trackedViewportCalls(addSpy)).toHaveLength(0);

      await w.find('.phlix-menu').trigger('click');
      await flushPromises();
      await nextTick();
      const added = trackedViewportCalls(addSpy);
      expect(added.map((e) => e.type).sort()).toEqual(['resize', 'scroll']);
      expect(added.find((e) => e.type === 'scroll')?.capture, 'scroll does not bubble — capture is load-bearing').toBe(true);

      await w.find('.phlix-menu').trigger('keydown', { key: 'Escape' });
      await flushPromises();
      await nextTick();
      const removed = trackedViewportCalls(removeSpy);
      for (const e of added) {
        expect(
          removed.some((r) => r.type === e.type && r.handler === e.handler && r.capture === e.capture),
          `close must detach ${e.type}`,
        ).toBe(true);
      }
      expect(removed).toHaveLength(2);
      w.unmount();
    } finally {
      addSpy.mockRestore();
      removeSpy.mockRestore();
    }
  });

  it('detaches the viewport listeners when unmounted while OPEN (S178 leak class)', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    try {
      const w = await openMounted({ top: 100, bottom: 130, left: 200 });
      const added = trackedViewportCalls(addSpy);
      expect(added).toHaveLength(2); // subscription control

      // Unmount while open: `watch(isOpen)` never fires — only the
      // onBeforeUnmount cleanup inside useAnchoredPlacement can detach.
      w.unmount();
      const removed = trackedViewportCalls(removeSpy);
      for (const e of added) {
        expect(removed.some((r) => r.type === e.type && r.handler === e.handler)).toBe(true);
      }

      // And the detached handler must be inert: a late scroll throws nothing.
      expect(() => document.body.dispatchEvent(new Event('scroll'))).not.toThrow();
    } finally {
      addSpy.mockRestore();
      removeSpy.mockRestore();
    }
  });

  // phlix-ui-design-035 / S-ui-design-27: the open-side init (listener arm +
  // roving-tabindex seed + placement measure) lives in an `immediate` watcher,
  // so a panel mounted already-open (deep link, restored state) is initialized
  // without waiting for a toggle cycle. Red at base: the old watcher was
  // change-only and the init body sat in openMenu/openMenuAtEdge.
  it('initializes a mounted-already-open panel without a toggle cycle (phlix-ui-design-035)', async () => {
    stubMetrics({ rect: { top: 100, bottom: 130, left: 200 }, panelW: 180, panelH: 120, innerWidth: 1024, innerHeight: 768 });
    const w = mount(Menu, {
      props: { items, open: true },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await flushPromises();
    await nextTick();
    const menu = getMenuEl() as HTMLElement;
    // placement init: anchored at the trigger, NOT left at the CSS `top: 0;
    // left: 0` default a fixed teleported panel without a measurement shows.
    expect(menu.style.top, 'mounted-open panel must be measured, not stranded at 0/0').toBe('134px');
    expect(menu.style.left).toBe('200px');
    expect(menu.classList.contains('is-flipped')).toBe(false);
    // aria/keyboard init: exactly one tabbable row — the first enabled item
    // (index 0; 'Refresh' is disabled and must never be seeded).
    const tabbable = getMenuItems().filter((el) => el.getAttribute('tabindex') === '0');
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]?.textContent).toContain('Watched');
    // focus discipline: a mount-open panel must not steal focus (the panel is
    // teleported into <body>, so ask whether focus is INSIDE the panel —
    // activeElement itself containing the panel would be true of <body>).
    expect(menu.contains(document.activeElement)).toBe(false);
    // listener init: outside pointerdown closes without any prior toggle.
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('recomputes placement through the shared pure box math (helper is not a parallel implementation)', () => {
    const menuSrc = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'Menu.vue'),
      'utf8',
    );
    expect(menuSrc).toContain("from './useAnchoredPlacement'");
    // The flip/clamp numbers live in exactly one place now (the shared
    // helper), not forked back into the SFC.
    expect(menuSrc).not.toMatch(/spaceBelow = vh - r\.bottom/);
    expect(menuSrc).not.toMatch(/spaceBelow = viewportH - rect\.bottom/);
  });
});

// ui-design-017 (S-design-013): the row-index math below the panel. Menu kept
// nextMenuIndex/edgeMenuIndex as verbatim twins of listbox.ts's helpers and the
// pair had already drifted twice — the same fork-the-shared-helper failure the
// placement test above polices, one seam further down.
describe('Menu — navigation index math is the shared listbox helper (ui-design-017)', () => {
  it('imports the helpers and keeps no local twin', () => {
    const menuSrc = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'Menu.vue'),
      'utf8',
    );
    expect(menuSrc).toContain("from './listbox'");
    expect(menuSrc).toContain('nextEnabledIndex(props.items');
    expect(menuSrc).toContain("edgeEnabledIndex(props.items, 'first')");
    expect(menuSrc).toContain("edgeEnabledIndex(props.items, 'last')");
    expect(menuSrc).not.toMatch(/function\s+nextMenuIndex/);
    expect(menuSrc).not.toMatch(/function\s+edgeMenuIndex/);
  });
});

// phlix-ui-design-039 (S-ui-design-31): the open state is now a defineModel —
// the contract is byte-identical (every mount above already drives `open`/
// `update:open` through it), and the public seam gains the `flipped` port.
describe('Menu — defineModel seam (phlix-ui-design-039)', () => {
  it('exposes toggleMenu and the anchored `flipped` signal', async () => {
    const w = mount(Menu, {
      props: { items, open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    const vm = w.vm as unknown as { toggleMenu: () => void; flipped: boolean };
    expect(typeof vm.toggleMenu).toBe('function');
    expect(typeof vm.flipped).toBe('boolean');
    vm.toggleMenu();
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).not.toBeNull();
    vm.toggleMenu();
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    w.unmount();
  });

  it('ArrowUp on a fully disabled menu does NOT focus row 0 (edgeMenuIndex -1 law)', async () => {
    // The local edgeMenuIndex twin had the same all-disabled 'last' bug as
    // listbox.ts: nextMenuIndex(items, 0, -1) returns `from` (0) when nothing
    // is enabled — a bogus "last" that put a tabindex on a disabled row.
    const closed = mount(Menu, {
      props: { items: [{ label: 'X', disabled: true }, { label: 'Y', disabled: true }], open: false },
      slots: { default: '<button>Trigger</button>' },
      attachTo: document.body,
    });
    await closed.find('.phlix-menu').trigger('keydown', { key: 'ArrowUp' });
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).not.toBeNull();
    expect(getMenuItems().every((el) => el.getAttribute('tabindex') === '-1')).toBe(true);
    closed.unmount();
  });
});

// ─────────────────────────────────────────────────────────────────────────
// phlix-ui__design::S-design-017 (findings ui-design-021 / ui-design-027) —
// close-restore must work for NON-BUTTON triggers. At the anchor closeMenu()
// searched the trigger subtree with the hardcoded 'button,[contenteditable]'
// selector, so an `a[href]` or `div[role=button]` trigger never regained
// focus: the Escape-close destroyed the focused menu item and focus parked on
// <body>. Cure: search with the focus trap's own FOCUSABLE selector, exported
// from useFocusTrap.ts for internal reuse (module-local-public — deliberately
// NOT re-exported at any barrel, so the published surface is unchanged).
// ─────────────────────────────────────────────────────────────────────────
describe('Menu — close-restore covers non-button triggers (phlix-ui__design::S-design-017)', () => {
  function openMenuWithSlot(html: string) {
    return mount(Menu, {
      props: { items, open: false },
      slots: { default: html },
      attachTo: document.body,
    });
  }

  /** Open via the real trigger-click path, then Escape-close through the
   *  panel's own keydown handler — the arm the cure lives on. */
  async function escapeClose(w: ReturnType<typeof openMenuWithSlot>) {
    await w.find('.phlix-menu').trigger('click');
    await flushPromises();
    await nextTick();
    const menu = getMenuEl() as HTMLElement;
    expect(menu, 'panel must be open before the Escape drive').not.toBeNull();
    const ev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    menu.dispatchEvent(ev);
    await flushPromises();
    await nextTick();
    expect(getMenuEl()).toBeNull();
    expect(ev.defaultPrevented, 'Escape keeps preventDefault (dialog-escape semantics)').toBe(true);
  }

  it('an `a[href]` trigger regains focus on Escape-close — never a body park', async () => {
    const w = openMenuWithSlot('<a href="#menu-target">Trigger</a>');
    await escapeClose(w);
    const link = w.find('a[href]').element;
    expect(document.activeElement, 'Escape-close must refocus the anchor trigger').toBe(link);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });

  it('a `div[role=button]` trigger regains focus on Escape-close — never a body park', async () => {
    const w = openMenuWithSlot('<div role="button" tabindex="0">Trigger</div>');
    await escapeClose(w);
    const div = w.find('[role="button"]').element;
    expect(document.activeElement, 'Escape-close must refocus the div trigger').toBe(div);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });

  it('a bare `div[contenteditable]` trigger regains focus on Escape-close — never a body park (r1 minor)', async () => {
    // S-design-017 r1 minor: the switch to the trap's FOCUSABLE silently
    // dropped the old twin's `[contenteditable]` term — FOCUSABLE has no such
    // clause (it walks the Tab ring, where browsers reach editable regions
    // through their own rules), so a contenteditable trigger WITHOUT a
    // tabindex regressed to a body park. Cure: the refocus lookup searches
    // FOCUSABLE plus [contenteditable]; the shared trap selector stays
    // untouched so every Modal/Sheet/palette ring is byte-identical.
    const w = openMenuWithSlot('<div contenteditable="true">Trigger</div>');
    await escapeClose(w);
    const editable = w.find('[contenteditable]').element;
    expect(document.activeElement, 'Escape-close must refocus the contenteditable trigger').toBe(editable);
    expect(document.activeElement).not.toBe(document.body);
    w.unmount();
  });

  it('close-restore is driven by the shared FOCUSABLE selector, not a hardcoded twin (source-form, shell-017 law)', () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'Menu.vue'), 'utf8');
    // Strip HTML, block and line comments FIRST — a commented-out copy of the
    // old literal must not satisfy the not.toMatch below (shell-017: no
    // byte-identical hardcoded equivalents, live or revived).
    const code = src
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/['"`]button,\[contenteditable\]['"`]/);
    expect(code).toMatch(/querySelector<HTMLElement>\(\s*FOCUSABLE\s*\)/);
    expect(code).toMatch(/import[^;]*\bFOCUSABLE\b[^;]*from '\.\/useFocusTrap'/);
  });
});

/**
 * phlix-ui__design::S-design-041 (finding ui-design-057) — RTL honesty at the
 * Menu seat. `.phlix-menu__item` pinned its copy to a physical `text-align:
 * left`; under a right-to-left writing mode the label must sit at the inline
 * start, so the declaration is now `start`.
 *
 * Same repo-proven dir-flip snapshot as UserMenu.test.ts (S-shell-049) and
 * Select.test.ts (this step): jsdom does not inject the scoped SFC `<style>`,
 * so the block is injected from the raw source and `dir` is flipped on the
 * teleported list subtree after mount (the list lives on <body>). With the
 * shipped rule in the cascade, a physical `left` computes to `left` and
 * reddens the `start` expectation; `start` holds in both directions.
 */
describe('Menu — dir=rtl mirror snapshot (S-design-041)', () => {
  const menuSrc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'Menu.vue'), 'utf8');
  const menuStyle = /<style scoped>([\s\S]*?)<\/style>/.exec(menuSrc)?.[1] ?? '';

  let rtlStyleEl: HTMLStyleElement | null = null;
  afterEach(() => {
    rtlStyleEl?.remove();
    rtlStyleEl = null;
  });

  it('the item copy keeps a direction-relative start edge across a dir flip', async () => {
    rtlStyleEl = document.createElement('style');
    rtlStyleEl.textContent = menuStyle;
    document.head.appendChild(rtlStyleEl);

    const w = mount(Menu, { props: { items, open: true }, attachTo: document.body });
    await flushPromises();
    await nextTick();
    const list = document.querySelector('.phlix-menu__list');
    expect(list, 'open menu teleports its list to <body>').not.toBeNull();
    const item = document.querySelector('.phlix-menu__item');
    expect(item).not.toBeNull();

    (list as Element).setAttribute('dir', 'ltr');
    expect(getComputedStyle(item!).textAlign, 'ltr: copy at the inline start').toBe('start');
    (list as Element).setAttribute('dir', 'rtl');
    expect(getComputedStyle(item!).textAlign, 'rtl: still inline start, never the pinned left').toBe('start');
    w.unmount();
  });

  it('the shipped rule carries the logical keyword, not a physical left (census)', () => {
    const body = /\.phlix-menu__item\s*\{([^}]*)\}/.exec(menuStyle)?.[1] ?? '';
    expect(body, 'item rule must be present').not.toBe('');
    expect(body).toMatch(/text-align:\s*start/);
    expect(body).not.toMatch(/text-align:\s*left/);
  });

  it('the teleported list anchor stays physical (allowlisted: updatePosition writes an inline left)', () => {
    // S-design-041 allowlist — the twin of the Select listbox entry.
    // `.phlix-menu__list` is positioned by an INLINE physical `left` set from
    // the trigger rect (the rule's own comment says so), so its CSS `left: 0`
    // is the fixed-overlay origin, not a direction edge. Logical there would
    // constrain both edges under rtl and stretch the panel.
    const body = /\.phlix-menu__list\s*\{([^}]*)\}/.exec(menuStyle)?.[1] ?? '';
    expect(body).toMatch(/(^|[;{\s])left:\s*0/);
    expect(body).not.toMatch(/inset-inline/);
  });
});
