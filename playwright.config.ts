import { defineConfig } from '@playwright/test';

/**
 * R6.4 — Visual regression suite for `@phlix/ui`.
 *
 * This is an ON-DEMAND suite (`npm run test:visual`), deliberately NOT part of the
 * blocking `build` / `vitest` / `vue-tsc` gate:
 *   - the `.github/workflows/ui-ci.yml` `visual` job is LIVE on push/PR (promoted by
 *     S-ui-once-05, 2026-11-29); it is still its own job, so the `static`/`test` gate
 *     legs are untouched by rasterization drift, and
 *   - PNG baselines are environment-fragile (font hinting / GPU rasterization), so a
 *     visual diff must never be able to go flaky-red inside the deterministic gate.
 *
 * Baselines are committed under `e2e/__screenshots__/` and are reproducible because
 * `@playwright/test@1.65.1` pins Chromium build v1255 (Chrome-for-Testing 159) — run
 * `npx playwright install chromium` and the bundled, version-locked browser is used
 * (no system Chrome, which would auto-update and drift the baselines).
 *
 * Surfaces are rendered from the Vite dev server's dev harness pages (e.g.
 * `src/dev/gallery.html`); R6.4a covers the primitive Gallery, R6.4b adds per-surface
 * harnesses. The dev server is booted/torn-down by Playwright's `webServer` block.
 */

const PORT = 5188;

export default defineConfig({
    testDir: './e2e',
    // Commit baselines under a tidy, project-grouped, platform-tagged path so a Linux
    // baseline can never be silently compared against a macOS/Windows render.
    snapshotPathTemplate: 'e2e/__screenshots__/{projectName}/{arg}-{platform}{ext}',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: 0,
    // One worker keeps screenshots deterministic (no GPU contention between pages) and
    // is plenty for the handful of surface×theme combinations.
    workers: 1,
    reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
    expect: {
        toHaveScreenshot: {
            // Small tolerance absorbs sub-pixel anti-aliasing noise without hiding real
            // regressions; `animations: 'disabled'` freezes CSS animations/transitions
            // (film-grain, Reveal entrances) at a stable frame.
            //
            // This is the FULL-PAGE default. ui-once-024 adds an element-level pass in
            // `e2e/visual.spec.ts` (`ELEMENTS`) that overrides `maxDiffPixelRatio` with a
            // tightened value: 1% of a ~25,000 px page shot is slack enough to swallow a
            // component losing its token colors, while 1% of one card is not.
            maxDiffPixelRatio: 0.01,
            animations: 'disabled',
            caret: 'hide',
            scale: 'css',
        },
    },
    use: {
        baseURL: `http://localhost:${PORT}`,
        reducedMotion: 'reduce',
        colorScheme: 'dark',
        deviceScaleFactor: 1,
        // Explicit `chromium` (NOT a system `channel`) → the bundled, version-pinned
        // v1255 build (@playwright/test 1.65.1), so baselines stay reproducible.
        browserName: 'chromium',
    },
    projects: [
        { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
        { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
    ],
    webServer: {
        command: `npm run dev -- --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}/src/dev/gallery.html`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
        stdout: 'ignore',
        stderr: 'pipe',
    },
});
