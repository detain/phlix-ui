/**
 * Vitest global setup — fetch stub, auto-unmount and wrapper hygiene (S178).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, vi } from 'vitest';
import { enableAutoUnmount } from '@vue/test-utils';

globalThis.fetch = vi.fn();

// S178 — destroy every wrapper `mount()`/`shallowMount()` creates as soon as the
// test that created it ends, for EVERY test file.
//
// Why this is correctness and not tidiness: `mount()` puts a wrapper's own root
// in a detached div, but a component that teleports (`Modal.vue:66` is
// `<Teleport to="body">`, and `ItemDataInspector.vue` / `MetadataMatchModal` render
// through it) writes straight into `document.body`. Without a teardown that DOM
// survives into every later test in the same file, so a later
// `document.body.querySelector(...)` can read a pane a DIFFERENT test opened and
// pass for the wrong reason. Measured during the S15 audit: a 0-panes
// non-inertness control failed on its first run with `expected 2 to be +0`
// because two earlier `LibraryPage.test.ts` tests opened the inspector and never
// unmounted. The full 4 429-test suite was green the whole time.
//
// The same leak also costs time — see the S118 note in `FilterBar.test.ts`, where
// ~24 abandoned instances stayed subscribed to window `scroll` and one dispatched
// event re-rendered all of them (1 506 ms of a 1 585 ms test).
//
// `enableAutoUnmount` throws if called twice, so test files must NOT call it
// themselves now that it lives here. `src/test/auto-unmount.test.ts` is the
// recurrence guard: deleting the line below turns it red.
enableAutoUnmount(afterEach);

// S-shell-050 (finding phlix-ui-shell-062) — the test environment declares NO
// color-scheme preference.
//
// Measured on this checkout: jsdom evaluates `(prefers-color-scheme: light)` as
// a MATCH and `(prefers-color-scheme: dark)` as false (a UA whose user has
// expressed no opinion reports the light scheme — same as Chrome on a machine
// with no theme). The preferences store now seeds its theme DEFAULT from that
// query, so with an un-mocked `matchMedia` EVERY test file that builds the
// store boots in `daylight` instead of the built-in `nocturne`. Ten pins across
// six files were red on exactly that (ThemeToggle's nocturne→daylight→midnight
// cycle, AppearanceSettings' radiogroup selection, AppearanceSettings.themes'
// arrow-key PUT, useThemeSync's echo guard, MetricsPage's chart theme). Those
// pins assert theme *behavior*, not the OS seed, and must not depend on which
// scheme jsdom happens to default to.
//
// Only the color-scheme arm is pinned: every other query still runs through
// jsdom's real evaluator, so existing `(prefers-reduced-motion: reduce)` reads
// are untouched. A test that wants to exercise the light arm replaces
// `window.matchMedia` wholesale (see `usePreferencesStore.test.ts`, which drives
// both arms), and a file's own stub wins over this one because setup.ts runs
// before the file body.
//
// A synthetic MediaQueryList, not a prototype-derived fake: jsdom's MQL keeps
// its state in ES private fields, which are NOT reachable through an
// `Object.create(mql)` proxy — a real one would throw on addEventListener.
//
// Guarded on `window` existing: the `*.browser.test.ts` files run under a pool
// whose setup phase has no `window` at all, and an unguarded read there is a
// `ReferenceError: window is not defined` that fails the whole suite.
{
  const hasWindow = typeof window !== 'undefined' && typeof window.matchMedia === 'function';
  if (hasWindow) {
    const jsdomMatchMedia = window.matchMedia.bind(window);
    const noop = (): void => {};
    window.matchMedia = ((query: string): MediaQueryList => {
      if (/prefers-color-scheme/i.test(query)) {
        return {
          matches: false,
          media: query,
          onchange: null,
          addEventListener: noop,
          removeEventListener: noop,
          addListener: noop,
          removeListener: noop,
          dispatchEvent: () => false,
        } as unknown as MediaQueryList;
      }
      return jsdomMatchMedia(query);
    }) as typeof window.matchMedia;
  }
}

// Ensure real timers are always restored after each test.
// This prevents timer state pollution when tests forget to call
// vi.useRealTimers() in their afterEach/afterAll hooks.
afterEach(() => {
  vi.useRealTimers();
});
