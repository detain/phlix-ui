import { test, expect, type Page } from '@playwright/test';

/**
 * Visual regression baselines for `@phlix/ui`.
 *
 * R6.4a — the primitive Gallery (every design-system primitive in one page).
 * R6.4b — per-surface harnesses (Browse / MediaDetail / Player / Auth / Settings
 *         / app shell), mounting the REAL SFCs with deterministic offline mock
 *         data. Each harness reads `?theme=` and forces atmosphere + motion off
 *         for a stable capture (see `src/dev/visual/harness.ts`).
 * ui-once-024 — the ADMIN surfaces (Dashboard / Remote Access), which had zero
 *         raster coverage, plus an ELEMENT-level pass over detail-critical
 *         regions at a tightened diff ratio (see `ELEMENTS` below).
 *
 * Every surface is captured at desktop (1280) + mobile (390) via the two
 * Playwright projects, across all three built-in themes. ON-DEMAND only
 * (`npm run test:visual`) — never in the blocking gate (see playwright.config.ts).
 */

const THEMES = ['nocturne', 'daylight', 'midnight'] as const;

/**
 * ui-once-024 — tolerance for the ELEMENT pass. A full-page capture of a
 * 1280×2000 surface is ~25,000 px of slack at the config's 1% ratio, which can
 * swallow a component losing its token colors. An element shot is small enough
 * that 0.2% is a fraction of a card, so a real change inside one cannot hide.
 */
const ELEMENT_MAX_DIFF_PIXEL_RATIO = 0.002;

/** Pin theme + density on <html> and wait for fonts so text metrics are stable. */
async function settle(page: Page, theme: string, ready: string): Promise<void> {
  await page.locator(ready).first().waitFor({ state: 'visible' });
  await page.evaluate((t) => {
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.setAttribute('data-density', 'comfortable');
  }, theme);
  await page.evaluate(() => document.fonts.ready);
}

test.describe('visual — primitive gallery', () => {
  for (const theme of THEMES) {
    test(`gallery · ${theme}`, async ({ page }) => {
      await page.goto(`/src/dev/gallery.html?theme=${theme}`, { waitUntil: 'load' });
      await settle(page, theme, '.g-shell');
      await expect(page).toHaveScreenshot(`gallery-${theme}.png`, { fullPage: true });
    });
  }
});

/**
 * Per-surface harnesses. `ready` is a stable root selector to await before the
 * theme override + screenshot.
 */
const SURFACES: { name: string; path: string; ready: string }[] = [
  { name: 'browse', path: 'browse', ready: '.vh-browse' },
  { name: 'media-detail', path: 'media-detail', ready: '.media-detail' },
  { name: 'player', path: 'player', ready: '.player' },
  // The QualityMenu open state — captured on its own component harness because the
  // `player` surface serves a direct-play stream (no hls.js levels) so the menu is
  // hidden there. The harness opens the listbox on mount; `ready` waits for it.
  // S-ui-design-14 (3fdc76311): Select teleports its listbox to <body>, so the list
  // is NO LONGER a DOM descendant of `.quality-menu` — anchor on the body-level layer
  // node instead (the harness page mounts exactly one Select).
  { name: 'quality-menu', path: 'quality-menu', ready: 'body > .phlix-select__list' },
  { name: 'auth', path: 'auth', ready: '.authcard' },
  { name: 'settings', path: 'settings', ready: '.vh-settings' },
  { name: 'shell', path: 'shell', ready: '.shell' },
  // ui-once-024 — the admin pages had NO raster coverage at all (~26 pages under
  // src/pages/admin). These two harnesses mount the REAL pages against an
  // offline mock transport (`src/dev/visual/admin-fixtures.ts`); their
  // `data-ready="1"` flag is the harness's own "every card left its skeleton"
  // signal, so the baseline captures the loaded state, never a half-painted one.
  { name: 'admin-dashboard', path: 'admin-dashboard', ready: '.vh-admin-dashboard[data-ready="1"]' },
  { name: 'admin-remote-access', path: 'admin-remote-access', ready: '.vh-admin-remote[data-ready="1"]' },
];

test.describe('visual — surfaces', () => {
  for (const surface of SURFACES) {
    for (const theme of THEMES) {
      test(`${surface.name} · ${theme}`, async ({ page }) => {
        await page.goto(`/src/dev/visual/${surface.path}.html?theme=${theme}`, { waitUntil: 'load' });
        await settle(page, theme, surface.ready);
        await expect(page).toHaveScreenshot(`${surface.name}-${theme}.png`, { fullPage: true });
      });
    }
  }
});

/**
 * ui-once-024 — element-level baselines for detail-critical regions.
 *
 * A full-page capture of a tall surface is ~25,000 px of slack at the config's
 * 1% ratio, so a single card can lose its token colors and still pass. These
 * shots are of the regions where that matters most (progress bars, badges, the
 * latency chart, the teleported listbox) and each overrides
 * `maxDiffPixelRatio` with {@link ELEMENT_MAX_DIFF_PIXEL_RATIO} — the ratio is
 * now a fraction of ONE card, which is what makes the tightening real.
 */
const ELEMENTS: { name: string; path: string; ready: string; selector: string }[] = [
  // Admin dashboard: the three card bodies whose pixels ARE the data.
  {
    name: 'admin-dash-now-playing',
    path: 'admin-dashboard',
    ready: '.vh-admin-dashboard[data-ready="1"]',
    selector: '.admin-dash__np-list',
  },
  {
    name: 'admin-dash-top-users',
    path: 'admin-dashboard',
    ready: '.vh-admin-dashboard[data-ready="1"]',
    selector: '.admin-dash__table',
  },
  {
    name: 'admin-dash-storage',
    path: 'admin-dashboard',
    ready: '.vh-admin-dashboard[data-ready="1"]',
    selector: '.admin-dash__storage-grid',
  },
  // Remote access: the relay state badges and the latency history bars.
  {
    name: 'admin-remote-relay-body',
    path: 'admin-remote-access',
    ready: '.vh-admin-remote[data-ready="1"]',
    selector: '#remote-relay-body',
  },
  {
    name: 'admin-remote-latency-graph',
    path: 'admin-remote-access',
    ready: '.vh-admin-remote[data-ready="1"]',
    selector: '.admin-remote__latency-graph',
  },
  // Pre-existing surfaces whose detail is small relative to their page shot.
  { name: 'auth-card', path: 'auth', ready: '.authcard', selector: '.authcard' },
  {
    name: 'quality-menu-list',
    path: 'quality-menu',
    ready: 'body > .phlix-select__list',
    selector: 'body > .phlix-select__list',
  },
];

test.describe('visual — elements (tightened diff ratio)', () => {
  for (const element of ELEMENTS) {
    for (const theme of THEMES) {
      test(`${element.name} · ${theme}`, async ({ page }) => {
        await page.goto(`/src/dev/visual/${element.path}.html?theme=${theme}`, { waitUntil: 'load' });
        await settle(page, theme, element.ready);
        await expect(page.locator(element.selector).first()).toHaveScreenshot(
          `${element.name}-${theme}.png`,
          { maxDiffPixelRatio: ELEMENT_MAX_DIFF_PIXEL_RATIO },
        );
      });
    }
  }
});
