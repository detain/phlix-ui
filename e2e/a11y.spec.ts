import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * R6.5 — Accessibility (axe) conformance for `@phlix/ui`.
 *
 * The R6.5 acceptance criterion is "axe clean; keyboard-only walkthrough of every
 * surface passes." This spec is the committable, reproducible *axe-clean* proof: it
 * runs axe-core (via `@axe-core/playwright`) against the SAME deterministic offline
 * surface harnesses the R6.4b visual suite uses — the REAL shipped SFCs, not mockups
 * — across all three built-in themes, and asserts ZERO WCAG 2.0 / 2.1 A+AA
 * violations. The ONE sanctioned exception is a DATED rule-exclusion
 * (`DATED_EXCLUSIONS` below): a single reviewed wart on a single surface, whose
 * expiry this suite ENFORCES in code — a waiver past its date fails the run
 * instead of quietly outliving its review. (The interactive half of the AC —
 * focus order, focus-ring visibility, skip-link, focus-trap, no keyboard traps —
 * is covered by the live chrome-devtools MCP keyboard walkthrough recorded in a
 * session artifact (not shipped in this repo), plus the gating vitest interaction tests
 * from R6.4c / R6.5a.)
 *
 * Sequenced last in R6.5 (after R6.5a structure/focus rings, R6.5b contrast AA,
 * R6.5c i18n strings) so axe runs against the FINAL colors and strings.
 *
 * LIVE blocking check on push/PR in `.github/workflows/ui-ci.yml` (the `a11y` job)
 * since S-ui-once-06 (2026-12-10) — same promotion law as the visual suite: no
 * `continue-on-error`, no `if:` guard; a violation is fixed in the component, never
 * masked. It needs the bundled, version-pinned Chromium + the Vite dev-harness
 * server, and is NOT part of the vitest / build / vue-tsc gate. The dev server is
 * booted/reused by the `webServer` block. (Before S-ui-once-06 this header claimed
 * ON-DEMAND-only — true at R6.5 authoring, stale after the CI wiring.)
 *
 * Rule scope: the WCAG 2.0 / 2.1 **A + AA** conformance tags — the standard "axe
 * clean" bar, and the bar the R6.5 audit was written against. This deliberately
 * EXCLUDES axe's `best-practice` page-structure rules (`region`,
 * `landmark-one-main`, `page-has-heading-one`, `heading-order`), which would fire as
 * *harness artifacts*: every per-surface harness isolates a single component (the
 * Auth card, the Player, a MediaDetail …) rather than a full page — in the real apps
 * the shell supplies the `<main>` / nav landmarks and the page heading. The one
 * full-page surface, the `shell` harness (AppLayout: skip-link → `<main id="main">`
 * + banner/nav landmarks + an `<h1>`), is additionally asserted clean under those
 * landmark best-practice rules below.
 */

const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const THEMES = ['nocturne', 'daylight', 'midnight'] as const;

interface Surface {
  name: string;
  path: string;
  ready: string;
  /**
   * Optional scroll offset (px). When set, the test scrolls the window to it and
   * waits for the back-to-top control before axe samples — i.e. the surface is
   * asserted in a SCROLLED state, not the first-paint state.
   */
  scrollTo?: number;
  /**
   * Optional selector that must be visible after `scrollTo` before axe runs.
   * Doubles as the proof the scrolled state was actually reached.
   */
  scrolledReady?: string;
}

const SURFACES: Surface[] = [
  { name: 'gallery', path: '/src/dev/gallery.html', ready: '.g-shell' },
  { name: 'browse', path: '/src/dev/visual/browse.html', ready: '.vh-browse' },
  { name: 'media-detail', path: '/src/dev/visual/media-detail.html', ready: '.media-detail' },
  { name: 'player', path: '/src/dev/visual/player.html', ready: '.player' },
  // QualityMenu OPEN — its own harness (the `player` surface has no hls.js levels,
  // so the menu is hidden there). Opened on mount; axe samples the expanded listbox.
  // S-ui-design-14 (3fdc76311) teleports the Select listbox to <body> — wait on the
  // body-level layer node, not a `.quality-menu` descendant.
  { name: 'quality-menu', path: '/src/dev/visual/quality-menu.html', ready: 'body > .phlix-select__list' },
  { name: 'auth', path: '/src/dev/visual/auth.html', ready: '.authcard' },
  { name: 'settings', path: '/src/dev/visual/settings.html', ready: '.vh-settings' },
  { name: 'shell', path: '/src/dev/visual/shell.html', ready: '.shell' },
  // S-once-038 (ui-once-059) — the REAL `LibraryPage` in `table` view mode, driven
  // through the offline `library-lazy` harness (400 synthetic titles, stubbed fetch,
  // same shipped MediaGrid/MediaTableRow SFCs production renders), sampled AFTER a
  // deep scroll. `ready: '.media-table-row'` gates on rows existing, so
  // `tableSemantics` is on (the `role="table"` wrapper is live) before we scroll.
  // The scroll past 1.5 viewports is what raises the back-to-top control — the
  // exact state `.claude/rules/media-grid-view-modes.md` warns will trip the
  // accepted ARIA wart; see DATED_EXCLUSIONS for the exclusion it needs.
  {
    name: 'library-table-scrolled',
    path: '/src/dev/visual/library-lazy.html?view=table',
    ready: '.media-table-row',
    scrollTo: 8000,
    scrolledReady: '.media-grid-top',
  },
];

/**
 * DATED rule-exclusions — the ONLY sanctioned way an axe rule is ever skipped in
 * this suite, and every entry EXPIRES. This replaces nothing: until S-once-038
 * the suite had no per-surface exclusions at all, and the promotion law in
 * `.github/workflows/ui-ci.yml` ("a violation is fixed in the component, never
 * masked") still stands — what makes this entry lawful rather than masking is
 * that it is (a) exactly one rule on exactly one surface, (b) the rule/doc pair
 * already reviewed and ACCEPTED the wart (`.claude/rules/media-grid-view-modes.md`,
 * "KNOWN, REVIEWED AND ACCEPTED ARIA wart — do not re-litigate it"), and (c) the
 * expiry is EXECUTED: a run after `expiry` fails the test instead of quietly
 * honouring a stale waiver. Re-arming means doing the refactor, not editing the
 * date; if the date must move, that is a fresh owner ruling, in the commit body.
 */
const DATED_EXCLUSIONS: {
  rule: string;
  surfaces: string[];
  expiry: string;
  reason: string;
}[] = [
  {
    rule: 'aria-required-children',
    surfaces: ['library-table-scrolled'],
    expiry: '2027-06-30',
    reason:
      'S70 reviewed-and-accepted wart: in table mode `.media-grid-root` is ' +
      'role="presentation", so the back-to-top <button> (and the loadingMore ' +
      'role="status" box) re-parent onto the host\'s role="table" and axe flags a ' +
      'non-row/rowgroup child. Validator violation, not AT breakage: rows are ' +
      'addressed by published aria-rowindex/aria-rowcount and the live region ' +
      'announces regardless of ancestry. The cure is MediaGrid owning its own ' +
      'role="table" box around just the sizer plus a header slot — a breaking ' +
      'change to a public component, tracked as the refactor trigger in ' +
      '.claude/rules/media-grid-view-modes.md and pinned CI-reachable by ' +
      'src/test/a11y-scrolled-table-gate.test.ts.',
  },
];

/** Rules excluded for `surface` right now; throws once an exclusion is past its expiry. */
function activeExclusions(surfaceName: string): string[] {
  const out: string[] = [];
  for (const ex of DATED_EXCLUSIONS) {
    if (!ex.surfaces.includes(surfaceName)) continue;
    // The expiry is load-bearing, not decorative: parse it, compare to now, and
    // fail the RUN (not silently keep honouring) once it has passed.
    const expiryMs = Date.parse(`${ex.expiry}T23:59:59Z`);
    if (Number.isNaN(expiryMs)) {
      throw new Error(`a11y exclusion for rule "${ex.rule}" has an unparseable expiry "${ex.expiry}"`);
    }
    if (Date.now() > expiryMs) {
      throw new Error(
        `a11y DATED exclusion for rule "${ex.rule}" on surface "${surfaceName}" EXPIRED on ` +
          `${ex.expiry}. Do not extend the date — land the refactor it was written against ` +
          `(MediaGrid owning its own role="table" box; see ` +
          `.claude/rules/media-grid-view-modes.md) and delete this exclusion.`,
      );
    }
    out.push(ex.rule);
  }
  return out;
}

/**
 * Pin theme + density on <html>, wait for fonts, then GUARANTEE the entrance
 * animation has settled before axe samples colors. The `Reveal` primitive starts at
 * `opacity:0` and fades in over a staggered delay; a first run flagged `color-contrast`
 * on the gallery's `Reveal` demo badges because axe sampled a last, longest-delayed
 * reveal mid-fade and read a blended (sub-AA) ratio — an animation artifact, not a
 * defect (the badge is ~7.6:1 at rest, identical across themes).
 *
 * The load-bearing guard is the final `waitForFunction`: it blocks until EVERY
 * `.phlix-reveal` is at `opacity:1`, so axe never samples a mid-transition color.
 * (Only the gallery mounts `Reveal`; the six per-surface harnesses have none, so the
 * wait resolves immediately there and the `ready`-selector wait above is their guard.)
 * Playwright's global `reducedMotion:'reduce'` (playwright.config.ts) already makes
 * the gallery's reveals settle synchronously on mount, and `data-reduced-motion='true'`
 * activates the CSS kill-switch besides (matching what the per-surface harnesses set
 * via `mountVisual`) — but the `waitForFunction` is what makes correctness independent
 * of either, so it can't go falsely-green or flaky-red on the animation.
 */
async function settle(page: Page, theme: string, ready: string): Promise<void> {
  await page.locator(ready).first().waitFor({ state: 'visible' });
  await page.evaluate((t) => {
    const el = document.documentElement;
    el.setAttribute('data-theme', t);
    el.setAttribute('data-density', 'comfortable');
    el.setAttribute('data-reduced-motion', 'true');
  }, theme);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.phlix-reveal')].every(
      (el) => getComputedStyle(el).opacity === '1',
    ),
  );
}

/**
 * Compact, triage-friendly view of any axe violations for the failure message.
 * S-ui-once-06: this suite became a BLOCKING ui-ci job; a red job that doesn't say
 * *which* visible text mismatched (or which contrast ratio fell short) forces a
 * local re-run to diagnose, so the per-node axe `failureSummary` is carried in the
 * triage view — axe's own machine-written explanation of the rule violation.
 */
function summarize(violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']) {
  return violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.map((n) => ({
      target: n.target,
      html: n.html.slice(0, 160),
      failureSummary: n.failureSummary,
    })),
  }));
}

test.describe('a11y — WCAG 2.1 AA (axe)', () => {
  for (const surface of SURFACES) {
    for (const theme of THEMES) {
      test(`${surface.name} · ${theme}`, async ({ page }) => {
        // `path` may already carry a query (the library-lazy harness selects its
        // view mode with `?view=`); append the theme with the right separator so
        // the existing query-less surfaces keep the exact URL they always had.
        const sep = surface.path.includes('?') ? '&' : '?';
        await page.goto(`${surface.path}${sep}theme=${theme}`, { waitUntil: 'load' });
        await settle(page, theme, surface.ready);
        if (surface.scrollTo !== undefined) {
          // Same window-scroll mechanism the S223 driver
          // (`src/dev/visual/measure-poster-loading.mjs`) proved against this
          // harness. The `scrolledReady` wait is what makes the state ASSERTED
          // rather than hoped for: the back-to-top control only exists past
          // 1.5 viewports, so its visibility proves axe is sampling a genuinely
          // scrolled table — the only state in which the waived wart is on screen.
          await page.evaluate((y) => window.scrollTo(0, y), surface.scrollTo);
          await page.locator(surface.scrolledReady ?? 'body').first().waitFor({ state: 'visible' });
        }
        let axe = new AxeBuilder({ page }).withTags(WCAG_AA_TAGS);
        for (const rule of activeExclusions(surface.name)) axe = axe.disableRules(rule);
        const results = await axe.analyze();
        const summary = summarize(results.violations);
        expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
      });
    }
  }
});

/**
 * The shell is the one harness that renders a full page (AppLayout). Assert it is
 * ALSO clean under axe's page-structure landmark best-practice rules, which ARE
 * meaningful here: exactly one main, all content within a landmark, a level-one
 * heading, and a logical heading order.
 */
test.describe('a11y — shell landmarks (best-practice)', () => {
  for (const theme of THEMES) {
    test(`shell landmarks · ${theme}`, async ({ page }) => {
      await page.goto(`/src/dev/visual/shell.html?theme=${theme}`, { waitUntil: 'load' });
      await settle(page, theme, '.shell');
      const results = await new AxeBuilder({ page })
        .withRules(['region', 'landmark-one-main', 'page-has-heading-one', 'heading-order'])
        .analyze();
      const summary = summarize(results.violations);
      expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
    });
  }
});
