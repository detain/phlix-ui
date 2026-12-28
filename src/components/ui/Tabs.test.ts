/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import Tabs from './Tabs.vue';
import Skeleton from './Skeleton.vue';
import Spinner from './Spinner.vue';
import EmptyState from './EmptyState.vue';
import Kbd from './Kbd.vue';

const tabs = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Gamma' },
];

/** A click VTU's `trigger()` refuses to deliver to a disabled control (S320 pins). */
async function rawClick(el: Element): Promise<void> {
  el.dispatchEvent(new Event('click'));
  await nextTick();
}

describe('Tabs', () => {
  it('renders a count badge pill when a tab carries one (R13-02 support)', () => {
    const w = mount(Tabs, {
      props: {
        modelValue: 'a',
        tabs: [
          { value: 'a', label: 'Alpha', badge: 2 },
          { value: 'b', label: 'Beta' },
        ],
      },
      slots: { a: 'Panel A' },
    });
    const tabEls = w.findAll('[role="tab"]');
    expect(tabEls[0].find('.phlix-tabs__badge').text()).toBe('2');
    // The badge rides the accessible name; the tab stays a plain tab.
    expect(tabEls[0].text()).toContain('Alpha 2');
    expect(tabEls[1].find('.phlix-tabs__badge').exists()).toBe(false);
  });

  it('renders a tablist with roving tabindex and the active panel', () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs }, slots: { a: 'Panel A', c: 'Panel C' } });
    expect(w.find('[role="tablist"]').exists()).toBe(true);
    const tabEls = w.findAll('[role="tab"]');
    expect(tabEls).toHaveLength(3);
    expect(tabEls[0].attributes('aria-selected')).toBe('true');
    expect(tabEls[0].attributes('tabindex')).toBe('0');
    expect(tabEls[2].attributes('tabindex')).toBe('-1');
    const panel = w.find('[role="tabpanel"]');
    expect(panel.text()).toContain('Panel A');
    expect(panel.attributes('aria-labelledby')).toBe(tabEls[0].attributes('id'));
  });

  it('selects on click and emits update:modelValue', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    await w.findAll('[role="tab"]')[2].trigger('click');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['c']);
  });

  it('raw click on an ENABLED tab emits — the raw route is not inert (S320)', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    await rawClick(w.findAll('[role="tab"]')[2].element);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['c']);
  });

  it('does not select a disabled tab — raw pin on select()\'s guard (S320)', async () => {
    // The old version used `trigger('click')`, which VTU short-circuits on a
    // disabled BUTTON — it pinned nothing (post-mortem: `MusicPager.test.ts`).
    // Deleting `if (!t || t.disabled) return;` from Tabs.vue reddens this.
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    await rawClick(w.findAll('[role="tab"]')[1].element);
    expect(w.emitted('update:modelValue')).toBeFalsy();
  });

  it('ArrowRight skips disabled and wraps; Home/End jump', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    const list = w.find('[role="tablist"]');
    await list.trigger('keydown', { key: 'ArrowRight' }); // a -> (skip b) -> c
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['c']);
    await w.setProps({ modelValue: 'c' });
    await list.trigger('keydown', { key: 'ArrowRight' }); // c -> wrap -> a
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['a']);
    await w.setProps({ modelValue: 'c' });
    await list.trigger('keydown', { key: 'Home' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['a']);
  });

  it('ArrowUp/ArrowDown also move, End jumps to last, unrelated keys are no-ops', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    const list = w.find('[role="tablist"]');
    await list.trigger('keydown', { key: 'ArrowDown' }); // a -> c (skip disabled b)
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['c']);
    await w.setProps({ modelValue: 'c' });
    await list.trigger('keydown', { key: 'ArrowUp' }); // c -> a
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['a']);
    await w.setProps({ modelValue: 'a' });
    await list.trigger('keydown', { key: 'End' }); // -> last enabled (c)
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['c']);
    const before = w.emitted('update:modelValue')!.length;
    await list.trigger('keydown', { key: 'x' }); // no-op
    expect(w.emitted('update:modelValue')!.length).toBe(before);
  });

  it('renders the default slot when no per-value panel slot exists', () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs }, slots: { default: 'fallback panel' } });
    expect(w.find('[role="tabpanel"]').text()).toContain('fallback panel');
  });
});

describe('Tabs — tab row wrapping (S23)', () => {
  const sfcSource = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'Tabs.vue'),
    'utf8',
  );

  it('the tablist wraps to a second row instead of overflowing horizontally', () => {
    // A wide set of tabs must wrap, not push its row (and the sibling Advanced
    // switch on the Settings page) off-screen. jsdom does not apply scoped CSS,
    // so assert the declaration is present in the component's <style> source.
    const flat = sfcSource.replace(/\s+/g, ' ');
    const start = flat.indexOf('.phlix-tabs__list {');
    expect(start).toBeGreaterThanOrEqual(0);
    const block = flat.slice(start, flat.indexOf('}', start) + 1);
    expect(block).toContain('display: flex');
    expect(block).toContain('flex-wrap: wrap');
  });
});

describe('Tabs — scrollable panel keeps a focus indicator (CU-119)', () => {
  const sfcSource = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'Tabs.vue'),
    'utf8',
  );

  it('the panel is keyboard-scrollable and its focus-visible rule paints a ring (WCAG 2.4.7)', () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    // tabindex=0 is the (correct, preserved) half of the finding: keyboard
    // users must be able to scroll the panel.
    expect(w.get('[role="tabpanel"]').attributes('tabindex')).toBe('0');
    // The cure half: focusability without a VISIBLE indicator strands keyboard
    // users (the rule used to be `outline: none` with nothing behind it).
    // jsdom does not apply scoped CSS, so assert the declaration in the
    // component's <style> source (same venue law as the S23 pin above).
    const flat = sfcSource.replace(/\s+/g, ' ');
    const start = flat.indexOf('.phlix-tabs__panel:focus-visible {');
    expect(start).toBeGreaterThanOrEqual(0);
    const block = flat.slice(start, flat.indexOf('}', start) + 1);
    expect(block).toContain('box-shadow');
    expect(block).toMatch(/inset 0 0 0 \d+px var\(--accent-ring\)/);
  });
});

describe('Tabs — aria-controls resolves to a rendered panel (phlix-ui-design-045)', () => {
  it('every emitted aria-controls id exists in the document; unrendered panels are never referenced', () => {
    // The panel div (v-if="modelValue") exists ONLY for the active tab, so at
    // most that one tab may carry aria-controls — and its target must resolve
    // through the document (finding phlix-ui-design-045: the base component
    // emitted aria-controls for every tab, dangling at absent panel ids).
    const w = mount(Tabs, {
      props: { modelValue: 'a', tabs },
      slots: { a: 'Panel A', c: 'Panel C' },
      attachTo: document.body,
    });
    const tabEls = w.findAll('[role="tab"]');
    expect(tabEls).toHaveLength(3);
    // Law: every aria-controls value present at all must resolve to an id in
    // the document.
    for (const tab of tabEls) {
      const controls = tab.attributes('aria-controls');
      if (controls === undefined) continue;
      expect(document.getElementById(controls)).not.toBeNull();
    }
    // The active tab keeps its (valid) control→panel relationship…
    expect(tabEls[0].attributes('aria-controls')).toBeDefined();
    expect(document.getElementById(tabEls[0].attributes('aria-controls')!)).toBe(
      w.find('[role="tabpanel"]').element,
    );
    // …and the inactive tabs (panels not rendered) emit no reference at all.
    expect(tabEls[1].attributes('aria-controls')).toBeUndefined();
    expect(tabEls[2].attributes('aria-controls')).toBeUndefined();
    w.unmount();
    // Nothing selected (panel v-if falsy): no tab may reference the absent panel.
    const bare = mount(Tabs, { props: { modelValue: '', tabs }, attachTo: document.body });
    for (const tab of bare.findAll('[role="tab"]')) {
      expect(tab.attributes('aria-controls')).toBeUndefined();
    }
    bare.unmount();
  });
});

describe('Tabs — muted (not disabled) tab (S24)', () => {
  const mutedTabs = [
    { value: 'a', label: 'Alpha' },
    { value: 'm', label: 'Muted', muted: true },
    { value: 'c', label: 'Gamma' },
  ];

  it('dims the muted tab (is-muted) with NO disabled/aria-disabled and NO extra tabindex change', () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs: mutedTabs } });
    const mutedEl = w.findAll('[role="tab"]')[1];
    expect(mutedEl.classes()).toContain('is-muted');
    // NOT disabled — the tab stays fully interactive.
    expect(mutedEl.attributes('disabled')).toBeUndefined();
    expect(mutedEl.attributes('aria-disabled')).toBeUndefined();
    // Roving tabindex ONLY: an inactive muted tab is -1, exactly like a normal
    // inactive tab — muted introduces no tabindex change of its own.
    expect(mutedEl.attributes('tabindex')).toBe('-1');
  });

  it('the muted tab is focusable (tabindex 0) once selected — still not disabled', () => {
    const w = mount(Tabs, { props: { modelValue: 'm', tabs: mutedTabs } });
    const mutedEl = w.findAll('[role="tab"]')[1];
    expect(mutedEl.attributes('tabindex')).toBe('0');
    expect(mutedEl.attributes('disabled')).toBeUndefined();
  });

  it('a muted tab is still selectable by click', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs: mutedTabs } });
    await w.findAll('[role="tab"]')[1].trigger('click');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['m']);
  });

  it('a muted tab is still reachable by keyboard nav (ArrowRight lands on it, not skipped like disabled)', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs: mutedTabs } });
    await w.find('[role="tablist"]').trigger('keydown', { key: 'ArrowRight' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['m']);
  });

  it('the is-muted rule adds ONLY opacity — no pointer-events, no cursor, no disabled', () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'Tabs.vue'), 'utf8');
    const flat = src.replace(/\s+/g, ' ');
    const start = flat.indexOf('.phlix-tabs__tab.is-muted {');
    expect(start).toBeGreaterThanOrEqual(0);
    const block = flat.slice(start, flat.indexOf('}', start) + 1);
    expect(block).toContain('opacity: 0.5');
    expect(block).not.toContain('pointer-events');
    expect(block).not.toContain('cursor');
  });
});

describe('Skeleton / Spinner / EmptyState / Kbd', () => {
  it('Skeleton text renders N lines and is decorative', () => {
    const w = mount(Skeleton, { props: { variant: 'text', lines: 3 } });
    expect(w.findAll('.phlix-skel--text')).toHaveLength(3);
    expect(w.find('.phlix-skel-text').attributes('aria-hidden')).toBe('true');
  });

  it('Skeleton rect/circle apply variant class + inline size', () => {
    const r = mount(Skeleton, { props: { variant: 'rect', width: '120px', height: '20px' } });
    expect(r.find('.phlix-skel--rect').attributes('style')).toContain('width: 120px');
    const c = mount(Skeleton, { props: { variant: 'circle' } });
    expect(c.find('.phlix-skel--circle').exists()).toBe(true);
  });

  it('Spinner is a labelled status', () => {
    const w = mount(Spinner, { props: { label: 'Fetching' } });
    expect(w.find('[role="status"]').attributes('aria-label')).toBe('Fetching');
    expect(w.find('svg').exists()).toBe(true);
  });

  it('Spinner sizes: number→px, string verbatim, none→no inline size', () => {
    expect(mount(Spinner, { props: { size: 24 } }).find('[role="status"]').attributes('style')).toContain('font-size: 24px');
    expect(mount(Spinner, { props: { size: '2rem' } }).find('[role="status"]').attributes('style')).toContain('font-size: 2rem');
    expect(mount(Spinner, { props: { size: 'xs' } }).find('[role="status"]').attributes('style')).toContain('font-size: 0.75rem');
    expect(mount(Spinner, { props: { size: 'sm' } }).find('[role="status"]').attributes('style')).toContain('font-size: 1rem');
    expect(mount(Spinner, { props: { size: 'md' } }).find('[role="status"]').attributes('style')).toContain('font-size: 1.5rem');
    const none = mount(Spinner).find('[role="status"]').attributes('style');
    expect(none === undefined || !none.includes('font-size')).toBe(true);
  });

  it('EmptyState renders the default slot as description and omits desc/actions when absent', () => {
    const slotted = mount(EmptyState, { props: { title: 'Empty' }, slots: { default: 'slot copy' } });
    expect(slotted.find('.phlix-empty__desc').text()).toBe('slot copy');
    const bare = mount(EmptyState, { props: { title: 'Empty' } });
    expect(bare.find('.phlix-empty__desc').exists()).toBe(false);
    expect(bare.find('.phlix-empty__actions').exists()).toBe(false);
  });

  it('EmptyState renders icon + title + description + actions slot', () => {
    const w = mount(EmptyState, {
      props: { icon: 'search', title: 'No results', description: 'Try another search' },
      slots: { actions: '<button>Reset</button>' },
    });
    expect(w.find('.phlix-empty__title').text()).toBe('No results');
    expect(w.find('.phlix-empty__desc').text()).toBe('Try another search');
    expect(w.find('.phlix-empty__actions').text()).toContain('Reset');
    expect(w.find('svg').exists()).toBe(true);
  });

  it('Kbd renders keys from prop and from slot', () => {
    const arr = mount(Kbd, { props: { keys: ['Ctrl', 'K'] } });
    expect(arr.findAll('.phlix-kbd__key').map((k) => k.text())).toEqual(['Ctrl', 'K']);
    const slot = mount(Kbd, { slots: { default: 'Esc' } });
    expect(slot.find('.phlix-kbd__key').text()).toBe('Esc');
  });
});

/** Cancelable raw keydown; returned so callers can read `defaultPrevented` (design-008 pins). */
async function rawKeydown(el: Element, key: string): Promise<KeyboardEvent> {
  const ev = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true });
  el.dispatchEvent(ev);
  await nextTick();
  return ev;
}

/**
 * phlix-ui-design-008 — the leave-the-widget arrow rule (pin b).
 * A tab list with nowhere to move (a lone tab, an edge Home/End, every
 * sibling disabled) must not swallow the arrow keys: the event escapes so
 * spatial nav / the page defaults can carry focus onward. A move that DOES
 * change tabs is still claimed.
 */
describe('Tabs — arrows release when there is nowhere to move (S-ui-design-06 / design-008)', () => {
  it('a single-tab list does not swallow ArrowRight/ArrowLeft/Home/End', async () => {
    const w = mount(Tabs, { props: { modelValue: 'only', tabs: [{ value: 'only', label: 'Only' }] } });
    const list = w.find('[role="tablist"]');
    const right = await rawKeydown(list.element, 'ArrowRight');
    const left = await rawKeydown(list.element, 'ArrowLeft');
    const home = await rawKeydown(list.element, 'Home');
    const end = await rawKeydown(list.element, 'End');
    expect(right.defaultPrevented).toBe(false);
    expect(left.defaultPrevented).toBe(false);
    expect(home.defaultPrevented).toBe(false);
    expect(end.defaultPrevented).toBe(false);
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('Home while already on the first enabled tab releases; no phantom re-select', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    const list = w.find('[role="tablist"]');
    const home = await rawKeydown(list.element, 'Home'); // a is already first enabled
    expect(home.defaultPrevented).toBe(false);
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('End while already on the last enabled tab releases', async () => {
    const w = mount(Tabs, { props: { modelValue: 'c', tabs } });
    const list = w.find('[role="tablist"]');
    const end = await rawKeydown(list.element, 'End'); // c is already last enabled
    expect(end.defaultPrevented).toBe(false);
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('control — a real tab change is still claimed and emitted (EXPECTED-PASS-AT-ANCHOR)', async () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    const list = w.find('[role="tablist"]');
    const ev = await rawKeydown(list.element, 'ArrowRight'); // a -> c (skips disabled b)
    expect(ev.defaultPrevented).toBe(true);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['c']);
  });
});

/**
 * ui-design-058 (phlix-ui-design-042) — the two halves of the Tabs naming
 * contract: the tablist is never unnamed (an omitted `label` prop used to
 * emit no aria-label at all; it now resolves `tabs.defaultLabel` through the
 * catalog, same posture as help.defaultTitle), and the panel's label relation
 * is match-guarded (a stale modelValue renders the fallback panel but no tab
 * carries its id, so the old `aria-labelledby="tabId(modelValue)"` dangled at
 * a nonexistent element).
 */
describe('Tabs — catalog-default tablist label; match-guarded labelledby (phlix-ui-design-042)', () => {
  const sfcSource = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'Tabs.vue'),
    'utf8',
  );

  it('an omitted label prop yields the English catalog default, not an unnamed tablist', () => {
    const w = mount(Tabs, { props: { modelValue: 'a', tabs } });
    expect(w.find('[role="tablist"]').attributes('aria-label')).toBe('Tabs');
  });

  it('the default moves with the consumer catalog — localized, never a baked literal', () => {
    const w = mount(Tabs, {
      props: { modelValue: 'a', tabs },
      global: { provide: { phlixConfig: { messages: { tabs: { defaultLabel: 'Registerkarten' } } } } },
    });
    expect(w.find('[role="tablist"]').attributes('aria-label')).toBe('Registerkarten');
  });

  it('an explicit label prop still wins over the catalog default', () => {
    const w = mount(Tabs, {
      props: { modelValue: 'a', tabs, label: 'Seasons' },
      global: { provide: { phlixConfig: { messages: { tabs: { defaultLabel: 'Registerkarten' } } } } },
    });
    expect(w.find('[role="tablist"]').attributes('aria-label')).toBe('Seasons');
  });

  it('a stale modelValue renders the panel WITHOUT a dangling aria-labelledby', () => {
    // modelValue is a free string: v-if renders the fallback panel for a value
    // absent from `tabs` (a filtered-out tab, a not-yet-hydration route). The
    // old binding labelled it after `${baseId}-tab-ghost` — an id never
    // emitted, so the screen-reader name resolved to nothing.
    const w = mount(Tabs, {
      props: { modelValue: 'ghost', tabs },
      slots: { default: 'orphan panel' },
      attachTo: document.body,
    });
    const panel = w.find('[role="tabpanel"]');
    expect(panel.exists()).toBe(true);
    expect(panel.text()).toContain('orphan panel');
    expect(panel.attributes('aria-labelledby')).toBeUndefined();
    w.unmount();
  });

  it('control — a matched modelValue still labels the panel through a real tab id', () => {
    const w = mount(Tabs, {
      props: { modelValue: 'a', tabs },
      slots: { a: 'Panel A' },
      attachTo: document.body,
    });
    const labelledby = w.find('[role="tabpanel"]').attributes('aria-labelledby');
    expect(labelledby).toBeDefined();
    expect(document.getElementById(labelledby!)).toBe(w.findAll('[role="tab"]')[0].element);
    w.unmount();
  });

  it('the SFC binds the guarded computeds, not the raw props (source pin)', () => {
    const flat = sfcSource.replace(/\s+/g, ' ');
    // The tablist label routes through the catalog-defaulting computed…
    expect(flat).toContain(':aria-label="listLabel"');
    // …and the panel label target exists only when a tab matches.
    expect(flat).toContain(':aria-labelledby="activeTab ? tabId(activeTab.value) : undefined"');
  });
});
