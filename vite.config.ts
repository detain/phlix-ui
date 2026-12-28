import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import Icons from 'unplugin-icons/vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

// Build-time package version (M-UI-23): read from package.json — the single
// truth — and fed into `define` below so every emitted bundle carries a
// literal stamp. Computed at CONFIG LOAD time (build start), so the two
// `vite build` invocations of `npm run build` always agree.
const PHLIX_UI_PKG_VERSION = (JSON.parse(
    readFileSync(new URL('package.json', import.meta.url), 'utf8')
) as { version: string }).version;

export default defineConfig({
    // unplugin-icons resolves the `~icons/lucide/*` virtual modules that Icon.vue
    // imports, compiling each to an inline Vue SFC. Only the icons actually
    // imported get bundled (tree-shaken); no runtime icon font/sprite.
    plugins: [vue(), Icons({ compiler: 'vue3', scale: 1 })],
    build: {
        // M-UI-22 — explicit syntax floor. Vite's default target is the rolling
        // `baseline-widely-available` preset, so a Vite minor-bump can move the
        // committed bundle's syntax floor with ZERO diff in this repo — the
        // opposite of the pin-everything doctrine (the S459 workflow-pin lesson,
        // build side). 'es2021' matches the shipped reality measured at the time
        // of writing (`||=` 281x in dist/phlix-ui.js): the bundle needs
        // Chrome/Edge 85+, Firefox 79+, Safari 14+. Any newer syntax the source
        // produces is DOWNLEVELLED by the build instead of silently raising the
        // floor. CSS is NOT covered by this pin: style.css uses color-mix()
        // (Chrome 111+/Safari 16.2+/Firefox 113+) and esbuild/lightningcss do
        // not transpile it; the true browser baseline is stated in README
        // "Compatibility & notes" and the gap is owned there, not hidden.
        // Guard: src/test/build-pins.test.ts pins this line in BOTH configs.
        target: 'es2021',
        // Emit fonts (and other binary assets) as separate hashed files in
        // dist/assets/ rather than base64-inlining them into style.css — keeps
        // CSS small and lets the self-hosted woff2 be cached + font-display:swap.
        assetsInlineLimit: 0,
        // Keep CSS code-splitting DISABLED (the Vite lib-mode default). This repo
        // is a LIBRARY consumed via its prebuilt `dist/` (phlix-server/phlix-hub
        // `web-ui` resolve `@phlix/ui` → `dist/phlix-ui.js` and import only
        // `@phlix/ui/style.css`). In lib mode Vite does NOT inject async-chunk CSS
        // at runtime — split chunks get `/* empty css */` markers and no dist JS
        // references them — so any code-split CSS would be INERT in the consumers
        // (admin AND every lazy page rendered unstyled: the UI-3.3 `cssCodeSplit`
        // regression). With splitting off, ALL SFC CSS (incl. AdminLayout's
        // admin.css) aggregates into the single `style.css` the consumers load.
        cssCodeSplit: false,
        lib: {
            entry: resolve(__dirname, 'src/index.ts'),
            name: 'PhlixUi',
            formats: ['es', 'cjs'],
            fileName: (format) => `phlix-ui.${format === 'es' ? 'js' : 'umd.cjs'}`,
            // Vite 8 names lib CSS after the package ("ui.css") by default; pin it
            // to style.css to keep the published `@phlix/ui/style.css` export stable.
            cssFileName: 'style',
        },
        rollupOptions: {
            // apexcharts is intentionally NOT external (UI-3.4 [U-B4]). Externalizing
            // it only removed the tiny static `import "apexcharts/core"` from the
            // vue3-apexcharts wrapper while the ~626 KB `apexcharts.ssr.esm-*` SSR
            // chunk still bundled — so apex double-shipped — AND it created a live
            // consumer dependency that survived only via npm transitive hoisting
            // (breaks under pnpm/isolated node_modules; the UI-3.3 consumer-risk
            // class). MetricsPage now imports `vue3-apexcharts/core` (browser build,
            // no SSR copy); bundling the ONE apex copy inside dist keeps @phlix/ui
            // self-contained — consumers do NOT need to provide apexcharts.
            external: ['vue', 'vue-router', 'pinia'],
            output: {
                globals: {
                    vue: 'Vue',
                },
            },
        },
        sourcemap: true,
    },
    // M-UI-23 — version stamp: `process.env`-free bare-identifier define so the
    // substitution survives every emit path (esbuild/oxc define semantics).
    // src/version.ts reads it; the fallback there covers non-Vite consumers.
    define: {
        __PHLIX_UI_VERSION__: JSON.stringify(PHLIX_UI_PKG_VERSION),
    },
    resolve: {
        alias: {
            '@': resolve(__dirname, 'src'),
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./src/test/setup.ts'],
        // ui-once-061 (S-once-039) — config-level mock hygiene. Vitest calls
        // `.mockClear()` on every mock/spy before each test: call history and
        // instances start empty per test, while implementations installed with
        // `mockImplementation`/`vi.fn(impl)` survive. Without this, the global
        // fetch stub (`src/test/setup.ts:11`, one `vi.fn()` per file) carries
        // calls across tests in a file, so negative assertions like the
        // `expect(fetch).not.toHaveBeenCalled()` ones in ConnectPage.test.ts
        // and UserRatingPicker.test.ts pass only because of test order and
        // per-file `afterEach` discipline — the same suite stayed green for
        // the wrong reason until a reorder. Order-fragility is now structurally
        // impossible: every test sees a fresh call log; files that legitimately
        // accumulate calls across tests would have to opt out per test.
        clearMocks: true,
        // Increase timeout for full-suite runs where accumulated jsdom state can
        // slow individual tests. 5 s default is too short when 2 000+ component
        // instances with scroll/ResizeObserver/intersection observers are active.
        // Name the cost: a 30 s budget also HIDES a genuine per-test slowdown of
        // 5–30 s — a leaked subscription re-rendering abandoned instances, a poller
        // spinning — because such a test still finishes green, just slowly. A
        // regression in that band therefore surfaces only through timing triage,
        // never as a failure from this suite.
        testTimeout: 30000,
        hookTimeout: 30000,
        // Keep the Playwright visual specs out of the Vitest run — `e2e/visual.spec.ts`
        // matches Vitest's default `**/*.spec.ts` glob and would throw if executed
        // outside the Playwright runner. (Run them with `npm run test:visual`.)
        exclude: [...configDefaults.exclude, 'e2e/**'],
        coverage: {
            provider: 'v8',
            // `lcov` is REQUIRED, not decorative: it is the only reporter here
            // that writes coverage/lcov.info, which is the file the Codacy
            // upload step in .github/workflows/ui-ci.yml sends. Dropping it
            // does not fail anything locally — the upload just silently
            // becomes a no-op, which is exactly how phlix-windows-client
            // reported coverage to nobody for months.
            reporter: ['text-summary', 'text', 'html', 'lcov'],
            // Measure the WHOLE src/ surface — never an allow-list.
            //
            // This used to be a hand-maintained allow-list that grew one entry
            // per surface as the R2–R5 redo rebuilt it. The list stopped being
            // maintained: by S139 it named 11 of the 45 files directly under
            // src/pages/, matched only *.vue under src/pages/admin/ (missing
            // helpLinks.ts), and had no entry at all for src/utils/,
            // src/directives/ or src/tokens/ — so 38 source files that DO have
            // a colocated *.test.ts were being executed by the suite and then
            // dropped from the report, including all six src/pages/Music*.vue
            // (each has its own Music*.test.ts). Absent files read as
            // "not measured" but are trivially misread as "covered"; an
            // allow-list makes that the DEFAULT outcome for every new file.
            //
            // A whole-tree glob cannot rot: a new file is measured the moment it
            // is added, and a file with no tests shows up honestly as 0%.
            include: ['src/**/*.{ts,vue}'],
            exclude: [
                // Test code and its harness — never the subject of measurement.
                '**/*.test.ts',
                'src/test/**',
                'src/__tests__/**',
                // Dev-only playground: standalone HTML entry points (component
                // gallery, token swatches, perf-grid, and the visual harnesses
                // e2e/visual.spec.ts navigates to) plus static mockups. Nothing
                // outside src/dev/ imports any of it, so none of it reaches
                // the library entry (src/index.ts) or the published bundle.
                // NOTE: src/app/placeholder/Placeholder.vue used to be listed
                // here under the same "not shipped" heading — it IS shipped
                // (src/app/createPhlixApp.ts imports it), so it is measured.
                'src/dev/**',
                // Ambient declarations: no emitted runtime, nothing to cover.
                'src/**/*.d.ts',
            ],
        },
    },
});
