/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { setActivePinia, createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import FilterBar from './FilterBar.vue';
import Combobox from './ui/Combobox.vue';
import { useMediaStore } from '../stores/useMediaStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';

/**
 * S118 — the leak `enableAutoUnmount(afterEach)` exists to stop, made
 * OBSERVABLE. (S178: that call now lives in the shared `src/test/setup.ts`
 * rather than in this file — see the note above `afterEach` below.)
 *
 * The shipped S118 fix is a single line of test scaffolding, and nothing failed
 * when it was deleted: the suite stayed green (228 files / 4 210 passed) because
 * a leak costs TIME, not correctness. That makes it exactly the kind of fix that
 * survives until the next person tidies an "unused" import — at which point the
 * intermittent 5 s / 30 s timeout comes back and looks like a new bug.
 *
 * `FilterBar.vue:322` subscribes to window `scroll` in `onMounted` and only
 * unsubscribes in `onBeforeUnmount`, so every wrapper this file mounts and never
 * destroys stays subscribed. The one `window.dispatchEvent(new Event('scroll'))`
 * in the sticky test then wakes ALL of them and awaiting the flush re-renders
 * every one.
 *
 * A Set keyed by the handler is used rather than a counter on purpose:
 * `onBeforeUnmount` calls `removeEventListener` UNCONDITIONALLY, including for a
 * `sticky: false` instance that never subscribed, so a naive +1/-1 counter goes
 * negative and masks the leak it is supposed to catch.
 */
type ScrollListener = Parameters<Window['addEventListener']>[1];
const liveScrollHandlers = new Set<ScrollListener>();
let scrollSubscriptionsEverSeen = 0;
const realAddEventListener = window.addEventListener.bind(window);
const realRemoveEventListener = window.removeEventListener.bind(window);
window.addEventListener = ((
  type: string,
  listener: ScrollListener,
  options?: boolean | AddEventListenerOptions,
) => {
  if (type === 'scroll') {
    liveScrollHandlers.add(listener);
    scrollSubscriptionsEverSeen += 1;
  }
  realAddEventListener(type, listener, options);
}) as typeof window.addEventListener;
window.removeEventListener = ((
  type: string,
  listener: ScrollListener,
  options?: boolean | EventListenerOptions,
) => {
  if (type === 'scroll') liveScrollHandlers.delete(listener);
  realRemoveEventListener(type, listener, options);
}) as typeof window.removeEventListener;

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
// Destroy every wrapper this file mounts as soon as its test ends (S118).
//
// 🔴 S178 — the `enableAutoUnmount(afterEach)` call that used to live HERE has
// moved to the shared `src/test/setup.ts`, where it now covers every test file
// in the repo. It is NOT gone, and it must NOT be re-added here:
// `enableAutoUnmount` throws `cannot be called more than once`, so a second call
// makes this whole file fail at COLLECTION time (0 tests run, which is how the
// S178 fallout presented). The recurrence guard for the shared line is
// `src/test/auto-unmount.test.ts`; the guard for THIS file's leak is the last
// describe block below, which still works unchanged.
//
// Why the teardown is required and not just tidy: FilterBar.vue:322 adds a
// `scroll` listener to `window` in onMounted and only removes it in
// onBeforeUnmount (FilterBar.vue:328). This file called `mount` 26 times against
// only 2 explicit `unmount()` calls, so by the time the last describe ran, ~24
// live FilterBar instances were still subscribed to window `scroll`.
//
// The single `window.dispatchEvent(new Event('scroll'))` in the sticky test
// below therefore woke all of them at once, and awaiting the flush re-rendered
// every leaked instance. Measured on this box: that one await cost 1506 ms of
// the sticky test's 1585 ms in a solo run of this file, and the test reached
// 4174 ms against Vitest's 5000 ms default `testTimeout` when the full 214-file
// suite ran in parallel — which is the intermittent failure S118 exists to stop.
// The cost was NOT timer-related: `vi.getTimerCount()` returned 0 both before
// and after the drain, and moving the await from `vi.runAllTimersAsync()` to a
// bare `nextTick()` simply moved the same ~1.3 s with it.
//
// With auto-unmount only the test's own instance is subscribed, so the sticky
// test measures 71 ms solo / ~150 ms under the full parallel suite.
afterEach(() => {
  vi.useRealTimers();
});

function mountBar() {
  return mount(FilterBar);
}

describe('FilterBar — artist sort (music libraries)', () => {
  // ROTATED by phlix-ui__design::S-design-019 (ui-design-024): the sort list is
  // lazy-mounted now, so the option rows only exist once the Select is opened.
  // The assertion this test owns — Artist in / out of the sort list depending on
  // showArtistSort — is unchanged; only the query now opens the widget first.
  it('omits the Artist sort option by default and includes it when showArtistSort', async () => {
    const off = mount(FilterBar, { attachTo: document.body });
    await off.find('.phlix-select__trigger').trigger('click'); // open the lazy list
    await nextTick();
    // The sort listbox (Name / Artist) is teleported to <body>, so the
    // omitted-vs-included contract is measured at document scope.
    expect(off.text()).not.toContain('Artist');
    expect(document.body.textContent).not.toContain('Artist');
    off.unmount();

    const on = mount(FilterBar, { props: { showArtistSort: true }, attachTo: document.body });
    await on.find('.phlix-select__trigger').trigger('click');
    await nextTick();
    expect(document.body.textContent).toContain('Artist');
    on.unmount();
  });
});

describe('FilterBar — search', () => {
  it('debounces the search and emits change once after the pause', async () => {
    vi.useFakeTimers();
    const w = mountBar();
    const store = useMediaStore();
    const input = w.find('.filterbar__search-input');
    await input.setValue('dune');
    // not committed yet
    expect(store.search).toBe('');
    vi.advanceTimersByTime(260);
    expect(store.search).toBe('dune');
    expect(w.emitted('change')).toHaveLength(1);
  });

  it('clears the search via the inline clear button', async () => {
    const w = mountBar();
    const store = useMediaStore();
    store.setSearch('alien');
    await nextTick();
    const clear = w.find('.filterbar__search-clear');
    expect(clear.exists()).toBe(true);
    await clear.trigger('click');
    expect(store.search).toBe('');
    expect(w.emitted('change')).toBeTruthy();
  });
});

describe('FilterBar — advanced panel', () => {
  it('expands/collapses the advanced panel and reflects aria-expanded', async () => {
    const w = mountBar();
    const toggle = w.find('.filterbar__toggle');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-expanded')).toBe('true');
  });

  it('toggles a rating chip and emits change', async () => {
    const w = mountBar();
    const store = useMediaStore();
    await w.find('.filterbar__toggle').trigger('click'); // expand
    const ratingGroup = w.find('[aria-label="Rating"]');
    const firstChip = ratingGroup.find('button.phlix-chip__main');
    await firstChip.trigger('click');
    expect(store.selectedRatings).toContain('G'); // availableRatings[0]
    expect(w.emitted('change')).toBeTruthy();
  });

  it('toggles the metadata match filter and emits change WITHOUT needing search text', async () => {
    const w = mountBar();
    const store = useMediaStore();
    await w.find('.filterbar__toggle').trigger('click'); // expand advanced
    const matchGroup = w.find('[aria-label="Metadata match status"]');
    const chips = matchGroup.findAll('button.phlix-chip__main');
    // MATCH_OPTIONS = [{Matched}, {Unmatched}] — click "Unmatched".
    await chips[1].trigger('click');
    expect(store.matchStatus).toBe('unmatched');
    // change → the page reloads the grid; the filter is applied server-side via
    // queryParams.match with NO search text set (the reported expectation).
    expect(w.emitted('change')).toBeTruthy();
    expect(store.search).toBe('');
    expect(store.queryParams.match).toBe('unmatched');
    // Clicking the same chip again clears it (back to "all").
    await chips[1].trigger('click');
    expect(store.matchStatus).toBe('');
    expect(store.queryParams.match).toBeUndefined();
  });

  it('adds a genre from the Combobox and remounts it (no stale label) so a second add works', async () => {
    const w = mountBar();
    const store = useMediaStore();
    await w.find('.filterbar__toggle').trigger('click');
    // the genre combobox is the first Combobox in the panel
    const inputBefore = w.findComponent(Combobox).find('input').element;
    w.findComponent(Combobox).vm.$emit('update:modelValue', 'Sci-Fi');
    await nextTick();
    expect(store.selectedGenres).toContain('Sci-Fi');
    expect(w.emitted('change')).toBeTruthy();

    // the key bump remounts the combobox → a brand-new input element (fresh, empty)
    const inputAfter = w.findComponent(Combobox).find('input').element;
    expect(inputAfter).not.toBe(inputBefore);

    // a second, distinct add still works (model was reset)
    w.findComponent(Combobox).vm.$emit('update:modelValue', 'Drama');
    await nextTick();
    expect(store.selectedGenres).toEqual(['Sci-Fi', 'Drama']);
  });

  it('the genre Combobox carries the visible "Genres" heading as its accessible name (CU-113)', async () => {
    // [review ui__webux #8] WCAG 4.1.2: the panel's other fields name
    // themselves to AT (Sort by / Year from / Year to / the Type and Rating
    // groups); the genres input was the one nameless edit field on the main
    // browse surface ("blank, edit text"). The house pattern is
    // aria-label == the visible field heading, so that is what is pinned.
    const w = mountBar();
    await w.find('.filterbar__toggle').trigger('click'); // expand
    const genreInput = w.findComponent(Combobox).find('input');
    expect(genreInput.attributes('aria-label')).toBe('Genres');
  });
});

describe('FilterBar — sort + order', () => {
  it('flips the sort order and emits change', async () => {
    const w = mountBar();
    const store = useMediaStore();
    expect(store.order).toBe('asc');
    await w.find('.filterbar__order').trigger('click');
    expect(store.order).toBe('desc');
    expect(w.emitted('change')).toHaveLength(1);
  });
});

describe('FilterBar — view mode (S67)', () => {
  const LABELS = ['Grid view', 'List view', 'Backdrop view', 'Table view'];

  function viewButtons(w: ReturnType<typeof mountBar>) {
    return w.find('[aria-label="View mode"]').findAll('button');
  }

  it('renders one accessibly-named, keyboard-operable button per mode', () => {
    const w = mountBar();
    const group = w.find('[aria-label="View mode"]');
    expect(group.exists()).toBe(true);
    expect(group.attributes('role')).toBe('group');
    const btns = viewButtons(w);
    expect(btns).toHaveLength(4);
    // icon-only → the accessible name must come from aria-label (title mirrors it
    // as the tooltip); real <button type=button>s are keyboard-operable natively.
    expect(btns.map((b) => b.attributes('aria-label'))).toEqual(LABELS);
    expect(btns.map((b) => b.attributes('title'))).toEqual(LABELS);
    btns.forEach((b) => expect(b.attributes('type')).toBe('button'));
  });

  it('marks the active mode pressed (grid by default) and only that one', () => {
    const w = mountBar();
    expect(viewButtons(w).map((b) => b.attributes('aria-pressed'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
  });

  it('clicking a mode updates the preference store and moves the pressed state', async () => {
    const w = mountBar();
    const prefs = usePreferencesStore();
    await viewButtons(w)[1].trigger('click'); // List
    expect(prefs.viewMode).toBe('list');
    expect(viewButtons(w).map((b) => b.attributes('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ]);
    await viewButtons(w)[3].trigger('click'); // Table
    expect(prefs.viewMode).toBe('table');
    await viewButtons(w)[0].trigger('click'); // back to Grid
    expect(prefs.viewMode).toBe('grid');
  });

  it('is a preference, not a filter — switching mode emits no change (no refetch)', async () => {
    const w = mountBar();
    const store = useMediaStore();
    await viewButtons(w)[2].trigger('click'); // Backdrop
    expect(w.emitted('change')).toBeUndefined();
    expect(store.offset).toBe(0);
    expect(store.search).toBe('');
  });

  it('reflects a mode set outside the bar (e.g. hydrated from storage)', async () => {
    const w = mountBar();
    const prefs = usePreferencesStore();
    prefs.viewMode = 'backdrop';
    await nextTick();
    expect(viewButtons(w).map((b) => b.attributes('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
      'false',
    ]);
  });
});

describe('FilterBar — active filter pills', () => {
  it('renders a removable pill per active filter and removes it on demand', async () => {
    const w = mountBar();
    const store = useMediaStore();
    store.setGenres(['Sci-Fi']);
    store.setRatings(['R']);
    store.setYearRange(1990, undefined);
    store.total = 1284;
    await nextTick();

    const pills = w.find('.filterbar__pills');
    expect(pills.text()).toContain('Sci-Fi');
    expect(pills.text()).toContain('R');
    expect(pills.text()).toContain('From 1990');
    // result count formatted with thousands separator
    expect(w.find('.filterbar__count').text()).toContain('1,284');

    // remove the genre pill (find the chip whose label is Sci-Fi)
    const sciFiChip = pills
      .findAll('.phlix-chip')
      .find((c) => c.text().includes('Sci-Fi'));
    await sciFiChip!.find('.phlix-chip__remove').trigger('click');
    expect(store.selectedGenres).toEqual([]);
  });

  it('shows a singular "title" label for a single result', async () => {
    const w = mountBar();
    const store = useMediaStore();
    store.setRatings(['R']);
    store.total = 1;
    await nextTick();
    expect(w.find('.filterbar__count').text()).toContain('1 title');
    expect(w.find('.filterbar__count').text()).not.toContain('titles');
  });

  it('clear all wipes every filter', async () => {
    const w = mountBar();
    const store = useMediaStore();
    store.setSearch('x');
    store.setGenres(['Sci-Fi']);
    store.setRatings(['R']);
    store.setTypes(['movie']);
    store.setYearRange(1990, 2000);
    await nextTick();
    await w.find('.filterbar__clear').trigger('click');
    expect(store.search).toBe('');
    expect(store.selectedGenres).toEqual([]);
    expect(store.selectedRatings).toEqual([]);
    expect(store.selectedTypes).toEqual([]);
    expect(store.yearFrom).toBeUndefined();
    expect(store.yearTo).toBeUndefined();
  });

  it('shows the library count but no pills/clear when no filters are set', () => {
    const w = mountBar();
    // count region persists (so its aria-live updates in place)
    expect(w.find('.filterbar__active').exists()).toBe(true);
    expect(w.find('.filterbar__pills').exists()).toBe(false);
    expect(w.find('.filterbar__clear').exists()).toBe(false);
  });
});

describe('FilterBar — teardown & sync', () => {
  it('reflects external store.search changes in the input (back-sync)', async () => {
    const w = mountBar();
    const store = useMediaStore();
    store.setSearch('neo');
    await nextTick();
    expect((w.find('.filterbar__search-input').element as HTMLInputElement).value).toBe('neo');
  });

  it('does not commit a pending debounced search after unmount', async () => {
    vi.useFakeTimers();
    const w = mountBar();
    const store = useMediaStore();
    await w.find('.filterbar__search-input').setValue('matrix');
    w.unmount();
    vi.advanceTimersByTime(300);
    expect(store.search).toBe('');
  });

  it('removes the scroll listener on unmount', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const w = mountBar();
    w.unmount();
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
  });
});

describe('FilterBar — presets', () => {
  it('save is disabled until there is an active filter', async () => {
    const w = mountBar();
    const store = useMediaStore();
    await w.find('.filterbar__toggle').trigger('click');
    expect(w.find('.filterbar__preset-add').attributes('disabled')).toBeDefined();
    store.setRatings(['R']);
    await nextTick();
    expect(w.find('.filterbar__preset-add').attributes('disabled')).toBeUndefined();
  });

  it('saves the current filters as a named preset', async () => {
    const w = mountBar();
    const store = useMediaStore();
    const prefs = usePreferencesStore();
    store.setGenres(['Sci-Fi']);
    store.setRatings(['R']);
    await w.find('.filterbar__toggle').trigger('click');
    await w.find('.filterbar__preset-add').trigger('click');
    await w.find('.filterbar__preset-input').setValue('My Set');
    await w.find('.filterbar__preset-confirm').trigger('click');
    expect(prefs.filterPresets).toHaveLength(1);
    expect(prefs.filterPresets[0].name).toBe('My Set');
    expect(prefs.filterPresets[0].query).toMatchObject({ genres: ['Sci-Fi'], ratings: ['R'] });
  });

  it('applies a saved preset to the store and removes it', async () => {
    const w = mountBar();
    const store = useMediaStore();
    const prefs = usePreferencesStore();
    prefs.saveFilterPreset('Action', { genres: ['Action'], ratings: ['PG-13'] });
    await w.find('.filterbar__toggle').trigger('click');

    const presetChip = w
      .find('.filterbar__presets')
      .findAll('.phlix-chip')
      .find((c) => c.text().includes('Action'));
    await presetChip!.find('.phlix-chip__main').trigger('click');
    expect(store.selectedGenres).toEqual(['Action']);
    expect(store.selectedRatings).toEqual(['PG-13']);
    expect(w.emitted('change')).toBeTruthy();

    await presetChip!.find('.phlix-chip__remove').trigger('click');
    expect(prefs.filterPresets).toEqual([]);
  });
});

describe('FilterBar — sticky', () => {
  it('adds is-stuck once the window scrolls past the threshold', async () => {
    vi.useFakeTimers();
    try {
      const w = mountBar();
      expect(w.find('.filterbar').classes()).toContain('is-sticky');
      expect(w.find('.filterbar').classes()).not.toContain('is-stuck');
      // jsdom doesn't have window.scrollY, so we must define it
      Object.defineProperty(window, 'scrollY', { value: 100, configurable: true });
      window.dispatchEvent(new Event('scroll'));
      await vi.runAllTimersAsync();
      await nextTick();
      expect(w.find('.filterbar').classes()).toContain('is-stuck');
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not stick when sticky=false', () => {
    const w = mount(FilterBar, { props: { sticky: false } });
    expect(w.find('.filterbar').classes()).not.toContain('is-sticky');
  });
});

/**
 * S08 — the explicit gap below the FilterBar, and the sticky-shadow contract
 * the acceptance criterion asks to be re-checked.
 *
 * S08's third in-scope item was "add one explicit gap element between
 * <FilterBar> and <MediaGrid>" instead of leaning on the bar's own internal
 * padding as an implicit spacer. It shipped as a `margin-bottom` on `.filterbar`
 * itself. jsdom does not apply an SFC's compiled `<style>`, so nothing saw it:
 * measured 2026-08-01, deleting the declaration left the full 4,207-test suite
 * GREEN.
 *
 * The is-stuck half of the AC — "FilterBar's sticky `is-stuck` shadow state
 * still renders correctly" — has two halves too. The class toggle is already
 * covered above ("adds is-stuck once the window scrolls past the threshold");
 * what the toggle is FOR (a heavier shadow than the resting bar) is CSS and was
 * likewise unpinned.
 */
describe('FilterBar — spacing + sticky-shadow CSS contract (S08)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './FilterBar.vue'), 'utf8');

  /** The base `.filterbar { … }` block (not `.filterbar.is-sticky` / `.is-stuck`). */
  const base = /(?<![\w.-])\.filterbar\s*\{([^}]*)\}/.exec(src);

  it('declares the explicit gap below the bar', () => {
    expect(base).not.toBeNull();
    expect(base![1]).toMatch(/margin-bottom:\s*var\(--space-4,\s*16px\);/);
  });

  it('uses margin-BOTTOM, not the grid\'s margin-top, so the gap survives while stuck', () => {
    // A sticky element keeps its own margins; a following sibling's margin-top
    // would collapse under it and let rows touch the bar. This is the reason the
    // shipped fix put the gap here rather than on MediaGrid.
    expect(base![1]).not.toMatch(/margin-top:/);
  });

  it('keeps `is-stuck` a strictly heavier shadow than the resting bar', () => {
    const stuck = /\.filterbar\.is-stuck\s*\{([^}]*)\}/.exec(src);
    expect(stuck).not.toBeNull();
    expect(stuck![1]).toMatch(/box-shadow:\s*var\(--shadow-3/);
    // …and the resting bar must use a DIFFERENT (lighter) shadow, or the stuck
    // state would be indistinguishable and the toggle test above would be
    // pinning a class that changes nothing.
    expect(base![1]).toMatch(/box-shadow:\s*var\(--shadow-2/);
  });
});

/**
 * S118 — the recurrence guard for this file's own fix. Declared LAST because it
 * reads the state every describe above it leaves behind; Vitest runs a file's
 * tests in source order, so by the time this runs every earlier wrapper has been
 * through `enableAutoUnmount`'s `afterEach`.
 */
describe('FilterBar — leaks no mounted instance onto window scroll (S118)', () => {
  it('has actually observed subscriptions, so the check below is not vacuous', () => {
    // Two-sided. If FilterBar ever stops subscribing, the assertion in the next
    // test becomes trivially true and would keep passing forever.
    expect(scrollSubscriptionsEverSeen).toBeGreaterThan(1);
  });

  it('leaves nothing subscribed once every test in this file has finished', () => {
    // Deleting `enableAutoUnmount(afterEach)` makes this the count of abandoned
    // FilterBar instances — each one re-rendered by the single scroll event the
    // sticky test dispatches, which is the 1 506 ms S118 measured and removed.
    expect([...liveScrollHandlers]).toHaveLength(0);
  });
});

/**
 * S-ui-design-26 (phlix-ui-design-032) — search-cluster token contract.
 * The pinned @phlix/tokens scale ships 0,1,2,3,4,5,6,8,10,12,16,20,24 —
 * `--space-9` never existed, so the declaration always computed from its
 * 38px fallback, and the cluster's zinc/catppuccin hex defaults (#141420,
 * #27272a, #e4e4e7, #71717a, #1e1e2e) match no shipped theme surface.
 * The fix swaps onto --space-10 and retires every inline fallback in the
 * cluster. Source-level assertions are the ratified shape here (jsdom does
 * not resolve scoped SFC <style> — the repo's CSS-contract precedent is the
 * S08 block above and the d11 consumer lock in src/tokens/contrast.test.ts).
 */
describe('FilterBar — search cluster token contract (S-ui-design-26)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './FilterBar.vue'), 'utf8');

  it('never names the phantom --space-9', () => {
    expect(src).not.toContain('--space-9');
  });

  it('pads the search input with real scale steps, fallback-free', () => {
    expect(src).toMatch(
      /\.filterbar__search-input\s*\{[^}]*padding:\s*var\(--space-3\)\s+var\(--space-3\)\s+var\(--space-3\)\s+var\(--space-10\);/,
    );
  });

  it('carries no inline var() fallbacks across the search cluster (finding 032 fix)', () => {
    const start = src.indexOf('.filterbar__search-input {');
    const end = src.indexOf('/* sort + order */');
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    expect(src.slice(start, end)).not.toMatch(/var\(--[a-z0-9-]+,\s/);
  });
});

/**
 * S-ui-design-22 (phlix-ui-design-026 part 1) — every FilterBar label, placeholder,
 * aria name, pill template and the result count flow through the central message
 * catalog. Overrides are DEEP-PARTIAL: keys left out here must still render their
 * English catalog values (the fallback pins below prove the merge, the sentinels
 * prove the routing).
 */
describe('FilterBar — copy is catalog-backed (S-ui-design-22)', () => {
  const messages = {
    filter: {
      searchHint: 'HINT-SENTINEL',
      searchAria: 'ARIA-SENTINEL',
      clearSearchAria: 'CLEAR-ARIA-SENTINEL',
      filters: 'TOGGLE-SENTINEL',
      viewModeGroup: 'GROUP-SENTINEL',
      yearFrom: 'YFROM-SENTINEL',
      minRating: 'MINARIA-SENTINEL',
      saveCurrent: 'SAVECUR-SENTINEL',
      noPresets: 'NOPRE-SENTINEL',
      clearAll: 'CLEARALL-SENTINEL',
      matched: 'MATCH-SENTINEL',
      deletePreset: 'DEL {name}!',
      removePill: 'REM {label}!',
    },
    library: { titlesCount: '{total} COUNT-SENTINEL' },
  };
  function mountLocalized() {
    return mount(FilterBar, { global: { provide: { phlixConfig: { messages } } } });
  }

  it('routes the primary row copy through the catalog with English fallbacks', async () => {
    const w = mountLocalized();
    const input = w.find('.filterbar__search-input');
    expect(input.attributes('placeholder')).toBe('HINT-SENTINEL');
    expect(input.attributes('aria-label')).toBe('ARIA-SENTINEL');
    expect(w.find('.filterbar__toggle span').text()).toBe('TOGGLE-SENTINEL');
    expect(w.find('.filterbar__views').attributes('aria-label')).toBe('GROUP-SENTINEL');
    // Non-overridden siblings keep their catalog English values (deep-partial merge).
    const viewBtns = w.find('.filterbar__views').findAll('button');
    expect(viewBtns[0].attributes('aria-label')).toBe('Grid view');
    await w.find('.filterbar__toggle').trigger('click');
    await nextTick();
    expect(w.find('.filterbar__search-clear').exists()).toBe(false);
  });

  it('routes the advanced panel labels and the count line through the catalog', async () => {
    const w = mountLocalized();
    const store = useMediaStore();
    store.total = 1284;
    await w.find('.filterbar__toggle').trigger('click');
    await nextTick();
    expect(w.find('.filterbar__count').text()).toBe('1,284 COUNT-SENTINEL');
    const yearFromInput = w
      .findAllComponents(Combobox)
      .find((c) => (c.find('input').attributes('aria-label') ?? '') === 'YFROM-SENTINEL');
    expect(yearFromInput).toBeTruthy();
    expect(w.find('.filterbar__rating-number').attributes('aria-label')).toBe(
      'MINARIA-SENTINEL',
    );
    expect(w.find('.filterbar__preset-add').text()).toContain('SAVECUR-SENTINEL');
    expect(w.find('.filterbar__presets-empty').text()).toBe('NOPRE-SENTINEL');
    // field-label fallback proves the merge on a site without an override
    expect(w.find('.filterbar__field-label').text()).toBe('Genres');
  });

  it('routes pill templates, remove labels and clear-all through the catalog', async () => {
    const w = mountLocalized();
    const store = useMediaStore();
    const prefs = usePreferencesStore();
    prefs.saveFilterPreset('My Set', { genres: ['Action'] });
    store.setYearRange(1990, undefined);
    store.setMatchStatus('matched');
    store.setSearch('dune');
    await w.find('.filterbar__toggle').trigger('click');
    await nextTick();
    const pills = w.find('.filterbar__pills');
    const labels = pills.findAll('.phlix-chip').map((c) => c.text());
    expect(labels).toContain('“dune”'); // data decoration, catalog-free by design
    expect(labels).toContain('From 1990'); // pillFrom English fallback (not overridden)
    expect(labels).toContain('MATCH-SENTINEL');
    // remove-label interpolates {label}
    const yearPill = pills.findAll('.phlix-chip').find((c) => c.text().includes('From 1990'));
    expect(yearPill!.find('.phlix-chip__remove').attributes('aria-label')).toBe(
      'REM From 1990!',
    );
    const presetChip = w
      .find('.filterbar__presets')
      .findAll('.phlix-chip')
      .find((c) => c.text().includes('My Set'));
    expect(presetChip!.find('.phlix-chip__remove').attributes('aria-label')).toBe('DEL My Set!');
    expect(w.find('.filterbar__clear').text()).toBe('CLEARALL-SENTINEL');
    await w.find('.filterbar__clear').trigger('click');
    expect(store.search).toBe('');
  });
});

/**
 * S-ui-design-21 (phlix-ui-design-025) — WEB-PERF R-003 cure. The bar is
 * mounted on every browse-type page; a live blur(16px) UNDER a sticky surface
 * over a scrolling poster wall repaints the blurred region EVERY frame on the
 * lowest-end estate webviews (tizen/roku-adjacent). The resting bar must use
 * the solid semi-transparent `--surface-glass-strong` token instead; blur is
 * permitted only on hover/overlay transient variants — none ship here, so the
 * component is backdrop-filter-free end to end.
 *
 * CSS-pin honesty: a scratch probe (jsdom, same vitest env) measured
 * getComputedStyle backdropFilter="" / webkitBackdropFilter undefined and
 * ZERO backdrop-filter rules in document.styleSheets at the anchor — scoped
 * SFC <style> is not resolvable in jsdom, so source-level assertions are the
 * convicting shape (repo precedent: the S08 + S-ui-design-26 blocks above and
 * the d11 lock in src/tokens/contrast.test.ts). These pins RED at the anchor.
 */
describe('FilterBar — no resting backdrop-filter (S-ui-design-21)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './FilterBar.vue'), 'utf8');

  /** The base `.filterbar { … }` resting rule (same extractor as the S08 block). */
  const base = /(?<![\w.-])\.filterbar\s*\{([^}]*)\}/.exec(src);

  it('carries no backdrop-filter on the resting .filterbar rule', () => {
    expect(base).not.toBeNull();
    // Declaration form (prose in the cure comment names the mechanism).
    expect(base![1]).not.toMatch(/[-\w]*backdrop-filter\s*:/);
  });

  it('backs the resting bar with the solid semi-transparent glass-strong token', () => {
    expect(base![1]).toMatch(/background:\s*var\(--surface-glass-strong/);
  });

  it('ships no backdrop-filter declaration anywhere in the component (no hover/overlay variant needs it)', () => {
    // Colon form: the mechanism is named in prose comments, but only a
    // `backdrop-filter:` property declaration (or its -webkit- twin) offends.
    expect(src).not.toMatch(/[-\w]*backdrop-filter\s*:/);
  });
});

/**
 * phlix-ui__design::S-design-019 (finding ui-design-024) — a closed FilterBar
 * must not ship its option lists. At base the advanced panel is `v-show`
 * (always mounted while collapsed) and its year Comboboxes each render the full
 * 1900..currentYear list into the teleported DOM, so a bare mount paid ~250
 * hidden option rows (the finding's "252"). The cure is two-sided: the advanced
 * panel lazy-mounts (`v-if`, inside its existing `<Transition>` so the expand
 * animation survives) and the sort `<Select>` list lazy-mounts with its own
 * S-design-019 change. The Comboboxes themselves stay `v-show` — that is the
 * pinned PlaylistPickerModal contract (Combobox.test.ts) — but while the panel
 * is collapsed they are not mounted at all, so the census reads zero.
 */
describe('FilterBar — closed state mounts zero option rows (S-design-019)', () => {
  const closedOptionRows = () =>
    document.querySelectorAll('.phlix-select__option, .phlix-combobox__option').length;

  it('a bare mount renders 0 option rows; expanding mounts the panel rows; the sort list stays lazy', async () => {
    const w = mount(FilterBar, { attachTo: document.body });
    await nextTick();
    // The acceptance census: closed FilterBar = zero option nodes in the document.
    expect(closedOptionRows()).toBe(0);

    // Expand: the advanced panel (and its Comboboxes) now exist.
    await w.find('.filterbar__toggle').trigger('click');
    await nextTick();
    expect(document.querySelectorAll('.phlix-combobox__option').length).toBeGreaterThan(0);
    // …while the sort Select stays lazy until IT is opened.
    expect(document.querySelectorAll('.phlix-select__option')).toHaveLength(0);

    await w.find('.phlix-select__trigger').trigger('click');
    await nextTick();
    expect(document.querySelectorAll('.phlix-select__option').length).toBeGreaterThan(0);

    // Collapse: the panel unmounts and its rows leave the document with it —
    // v-if is symmetric, no hidden-node bequest.
    await w.find('.filterbar__toggle').trigger('click');
    await nextTick();
    expect(document.querySelectorAll('.phlix-combobox__option')).toHaveLength(0);
    w.unmount();
  });
});
