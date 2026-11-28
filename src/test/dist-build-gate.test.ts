/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

/**
 * S176 — the anti-neutering layer for the committed-`dist/` gate.
 *
 * Why this file exists: the gate itself lives in CI
 * (`.github/workflows/ui-ci.yml` → `npm run dist:check`), and a CI step is
 * trivially removable by the same PR it would have blocked. Nothing in the repo
 * would notice. This estate has already been bitten by a runtime guard that sat
 * **one deletable line** away from passing silently with exit 0, so the gate is
 * deliberately two-layered:
 *
 *   layer 1 — `scripts/check-dist-clean.mjs` fails closed. It refuses to exit 0
 *             unless `dist/` is tracked AND not gitignored AND every published
 *             entry point exists AND all five of its REQUIRED_CHECKS recorded
 *             that they ran.
 *   layer 2 — this test file, which fails if layer 1 is unwired, skipped,
 *             softened with `continue-on-error`/`|| true`, or hollowed out.
 *
 * The stakes: `@phlix/ui` ships by GitHub tag with `files: ["dist"]` and no
 * `prepare` script, so npm never builds on install and consumers install exactly
 * the committed `dist/`. On master @ 2b636e71 that output was 55 `git status`
 * entries behind its own source, and the drift included `dist/index.d.ts` — the
 * public type contract. Four in-estate consumers pin by tag.
 *
 * ⚠ These assertions read the workflow as TEXT rather than parsed YAML on
 * purpose: adding a YAML parser dependency to assert on CI wiring is a worse
 * trade than a handful of literal matches, and the strings asserted here
 * (`npm run dist:check`, `continue-on-error`) are the exact tokens a neutering
 * edit would have to touch.
 */
const root = resolve(__dirname, '../..');
const workflowPath = resolve(root, '.github/workflows/ui-ci.yml');
const scriptPath = resolve(root, 'scripts/check-dist-clean.mjs');

/** The `test:` job block only — so a match inside `visual:` cannot satisfy these. */
function testJobBlock(): string {
    const workflow = readFileSync(workflowPath, 'utf8');
    const start = workflow.indexOf('\n  test:');
    expect(start, 'ui-ci.yml must still define a `test:` job').toBeGreaterThan(-1);
    // The next top-level job key (two-space indent, not a step's `- `).
    const rest = workflow.slice(start + 1);
    const nextJob = rest.search(/\n {2}[a-z][a-z0-9_-]*:\n/);
    return nextJob === -1 ? rest : rest.slice(0, nextJob);
}

describe('S176 dist build gate — wiring', () => {
    it('runs the dist check in the deterministic `test` job', () => {
        expect(testJobBlock()).toContain('npm run dist:check');
    });

    it('runs the dist check AFTER the build, so it observes the build output', () => {
        const job = testJobBlock();
        const buildAt = job.indexOf('npm run build');
        const checkAt = job.indexOf('npm run dist:check');
        expect(buildAt, '`npm run build` must still run in the test job').toBeGreaterThan(-1);
        expect(checkAt, '`npm run dist:check` must still run in the test job').toBeGreaterThan(-1);
        // A check that runs BEFORE the build inspects the pristine checkout and
        // is guaranteed to pass — green, and completely vacuous.
        expect(checkAt).toBeGreaterThan(buildAt);
    });

    it('keeps the dist check able to fail the job', () => {
        const job = testJobBlock();
        // Scoped to the dist-check STEP, not the whole job: the Codacy upload
        // step legitimately carries `continue-on-error: true` (a Codacy outage
        // must not turn CI red), so a job-wide assertion would false-red.
        const stepStart = job.indexOf('- name: Verify committed dist/ matches source');
        expect(stepStart, 'the dist check step must keep its name').toBeGreaterThan(-1);
        const step = job.slice(stepStart, stepStart + 200);
        expect(step).not.toContain('continue-on-error');
        expect(step).not.toContain('|| true');
        expect(step).not.toContain('|| exit 0');
        expect(step).not.toContain('if:');
    });

    it('exposes the check as an npm script pointing at the real gate', () => {
        const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
        expect(pkg.scripts['dist:check']).toBe('node scripts/check-dist-clean.mjs');
        expect(existsSync(scriptPath), 'scripts/check-dist-clean.mjs must exist').toBe(true);
    });

    it('still publishes the committed dist/, which is what makes the gate load-bearing', () => {
        const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
        expect(pkg.files).toContain('dist');
    });
});

describe('S176 dist build gate — cannot be hollowed out', () => {
    it('keeps all five fail-closed checks, each actually invoked', () => {
        const script = readFileSync(scriptPath, 'utf8');
        const required = ['git-available', 'dist-tracked', 'dist-not-ignored', 'published-entrypoints', 'worktree-clean'];
        for (const name of required) {
            // Declared in REQUIRED_CHECKS *and* recorded by a live ran() call.
            expect(script, `REQUIRED_CHECKS must still list ${name}`).toContain(`'${name}'`);
            expect(script, `${name} must still call ran('${name}')`).toContain(`ran('${name}')`);
        }
        // The accounting assertion is what makes a deleted ran() call fatal.
        expect(script).toContain('REQUIRED_CHECKS.filter((c) => !completed.has(c))');
    });

    it('keeps the comparison at whole-tree scope and not narrowed to a subset', () => {
        const script = readFileSync(scriptPath, 'utf8');
        // A detector narrower than its own rule ("the working tree is clean
        // after a build") fakes a zero. `-uall` matters too: the default
        // collapses a wholly-new directory into one entry.
        expect(script).toContain("git(['status', '--porcelain', '--untracked-files=all'])");
    });

    it('still detects the gitignore neutering vector', () => {
        // `.gitignore` ships a commented-out `# dist/`. Uncommenting it makes
        // `git status -- dist` return EMPTY, so a naive gate would pass green
        // forever while shipping stale output. The script must check for it.
        const script = readFileSync(scriptPath, 'utf8');
        // `--no-index` is load-bearing: without it `check-ignore` will not report
        // a TRACKED path as ignored, so the check would answer "not ignored" even
        // with `dist/` in .gitignore and do nothing at all. Asserted explicitly
        // so the flag cannot be "tidied away".
        expect(script).toContain("git(['check-ignore', '--no-index', '-q', 'dist'])");

        // And the vector must not be live right now.
        const gitignore = readFileSync(resolve(root, '.gitignore'), 'utf8');
        const ignoresDist = gitignore
            .split('\n')
            .map((l) => l.trim())
            .some((l) => l === 'dist' || l === 'dist/' || l === '/dist' || l === '/dist/');
        expect(ignoresDist, 'dist/ must stay tracked — an uncommented `dist/` in .gitignore neuters the gate').toBe(
            false,
        );
    });

    it('keeps dist/ tracked in git', () => {
        // Independent of .gitignore: `git rm -r --cached dist` would also make
        // the gate blind while leaving .gitignore untouched. Ask git directly.
        const tracked = execFileSync('git', ['ls-files', 'dist'], { cwd: root, encoding: 'utf8' })
            .split('\n')
            .filter(Boolean);
        expect(tracked.length, 'dist/ must be tracked or the gate can never observe drift').toBeGreaterThan(0);
        expect(tracked, 'the published type contract must be tracked').toContain('dist/index.d.ts');
    });
});

/**
 * S-ui-player-34 — dual-bundle state-split guard (finding phlix-ui-player-053).
 *
 * The package publishes TWO bundles over one source graph: the main entry
 * (`dist/phlix-ui.js`) and the Player secondary entry (`dist/player.js`).
 * The `@phlix/ui` external declared in vite.player.config.ts is ASPIRATIONAL —
 * no src/ module imports it — so the shared pinia stores are INLINED a second
 * time into `dist/player.js` while the main entry graph ships its own copy of
 * each as `use<Name>Store-<hash>.js` chunks. A consumer importing BOTH entries
 * gets two module identities for the same store ids — the duplication recorded
 * in the "DUPPLICATION REALITY" header of src/player.ts.
 *
 * Retiring or consolidating the duplication is an OWNER CALL gated on an
 * estate consumer census. This guard does not retire anything: it pins the
 * CURRENT duplication semantics as machine-checkable fact so they cannot
 * silently SPLIT STATE — a newly-matched shared seam, a vanished copy on
 * either side, or stripped acknowledgement docs all turn this suite red and
 * force a conscious re-baseline in the same change (mutation-convicted at
 * landing; see S-ui-player-34 report).
 *
 * Scope honesty (pinned vs reported): these assertions read the COMMITTED
 * dist/ — the artifact consumers actually install (ui-ci.yml runs
 * `npm run build` + `npm run dist:check` before this suite, so on CI
 * "committed" == "freshly built") — plus a REPO-SIDE import scan. The
 * cross-repo estate census (phlix-server/hub web-ui, tizen, windows) is
 * REPORTED owner-side, not pinned here.
 *
 * Why this file: dist-build-gate.test.ts is the bundle-freshness guard already
 * named in this step's CI gate line, so extending it keeps the dual-bundle
 * law under the exact gate command that runs it instead of a deletable file.
 */
const distDir = resolve(root, 'dist');

/** Package-entry specifier shapes that create the two-copies hazard together. */
const BARE_ENTRY_IMPORT_RE = /from\s*['"]@phlix\/ui['"]/;
const PLAYER_ENTRY_IMPORT_RE = /from\s*['"]@phlix\/ui\/player(?:\.js)?['"]/;

/** Crude but adequate comment strip: doc/prose must not count as imports. */
function stripComments(source: string): string {
    return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

function walkSourceFiles(dir: string, found: string[] = []): string[] {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = resolve(dir, entry.name);
        if (entry.isDirectory()) {
            walkSourceFiles(full, found);
        } else if (entry.name.endsWith('.vue') || (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts'))) {
            // Ambient .d.ts declarations are prose-adjacent (they mirror the
            // public API and may quote specifier examples) — the law targets
            // executable modules.
            found.push(full);
        }
    }
    return found;
}

describe('S-ui-player-34 dual-bundle state-split guard', () => {
    it('player bundle carries its OWN inlined store definitions', () => {
        const playerBundle = readFileSync(resolve(distDir, 'player.js'), 'utf8');
        // defineStore ids are runtime literals: their presence proves the
        // definitions are INLINED (not imported), i.e. the player entry owns a
        // private copy of each store module.
        for (const storeId of ['phlix-player', 'phlix-prefs', 'phlix-syncplay']) {
            expect(
                playerBundle,
                `dist/player.js must still inline its own "${storeId}" store definition — if that changed, the duplication semantics changed and this guard needs a conscious re-baseline`,
            ).toContain(`"${storeId}"`);
        }
    });

    it('main entry graph ships a SEPARATE copy of each duplicated store module', () => {
        const mainEntry = readFileSync(resolve(distDir, 'phlix-ui.js'), 'utf8');
        const chunkFiles = readdirSync(distDir);
        const storeIds: Record<string, string> = {
            usePlayerStore: 'phlix-player',
            usePreferencesStore: 'phlix-prefs',
            useSyncPlayStore: 'phlix-syncplay',
        };
        for (const [storeModule, storeId] of Object.entries(storeIds)) {
            // The main entry must statically reference a hashed chunk for this
            // store module (its own copy in the boot/deferred graph)…
            const re = new RegExp(`\\./${storeModule}-[A-Za-z0-9_-]+\\.js`);
            const ref = mainEntry.match(re);
            expect(ref, `dist/phlix-ui.js must still reference its own ${storeModule}-<hash>.js chunk`).not.toBeNull();
            const chunkName = (ref as RegExpMatchArray)[0].replace('./', '');
            expect(chunkFiles, `referenced chunk ${chunkName} must exist in dist/`).toContain(chunkName);
            // …and that chunk must carry the actual definition, i.e. the copy
            // is a live second module identity, not a re-export shim of the
            // player bundle (impossible across formats, pinned anyway).
            expect(
                readFileSync(resolve(distDir, chunkName), 'utf8'),
                `dist/${chunkName} must contain its own "${storeId}" definition`,
            ).toContain(`"${storeId}"`);
            // The two copies stay separate because dist/player.js keeps its
            // store definitions INLINED (pin 1's own subject). The player
            // bundle's only chunk dependency is the lazy, stateless
            // ./hls-<hash>.js dynamic import — a known non-store exception.
            // If the main graph ever pointed at ./player.js instead, the
            // reference pattern above would miss and redden this leg.
        }
    });

    it('the aspirational @phlix/ui seam is still unmatched in the player bundles', () => {
        // Zero occurrences of the package name anywhere in either player
        // format: no import, no require, no banner. If this token ever
        // APPEARS, a real shared seam emerged (state-sharing semantics) —
        // likewise a conscious re-baseline with the owner retirement decision.
        for (const bundle of ['player.js', 'player.umd.cjs']) {
            const text = readFileSync(resolve(distDir, bundle), 'utf8');
            expect(
                text,
                `dist/${bundle} must not import/reference '@phlix/ui' while the duplication story stands (matched seam = re-baseline guard + census)`,
            ).not.toContain('@phlix/ui');
        }
    });

    it('no repo-side module imports BOTH published entries (split-state consumers)', () => {
        // A file importing '@phlix/ui' AND '@phlix/ui/player' would ship the
        // two-identities hazard live inside our own package surface (dev
        // playgrounds included — they are copied by consumers as examples).
        const violations: string[] = [];
        for (const file of walkSourceFiles(resolve(root, 'src'))) {
            const text = stripComments(readFileSync(file, 'utf8'));
            if (BARE_ENTRY_IMPORT_RE.test(text) && PLAYER_ENTRY_IMPORT_RE.test(text)) {
                violations.push(file.replace(root + '/', ''));
            }
        }
        expect(
            violations,
            'no src/ module may import both @phlix/ui and @phlix/ui/player — the second import silently gets duplicate store state',
        ).toEqual([]);
    });

    it('the duplication + retirement path stays acknowledged in the docs', () => {
        const playerSource = readFileSync(resolve(root, 'src/player.ts'), 'utf8');
        expect(playerSource).toContain('DUPPLICATION REALITY');
        expect(playerSource).toContain('vite.player.config.ts');
        // The guard's own name and the owner-call disposition must live in the
        // header so the pinning cannot be severed doc-side without a red.
        expect(playerSource, 'src/player.ts must record the S-ui-player-34 guard').toContain('S-ui-player-34');
        expect(playerSource, 'src/player.ts must record the OWNER CALL retirement path').toContain('OWNER CALL');

        const playerConfig = readFileSync(resolve(root, 'vite.player.config.ts'), 'utf8');
        expect(playerConfig).toContain('DUAL-ENTRY MODULE-STATE CAVEAT');
        // The aspirational external must STAY declared: deleting it from the
        // external list without fixing the docs is the silent-semantics-change
        // shape this guard exists for.
        expect(playerConfig, 'the aspirational @phlix/ui external must stay declared').toMatch(
            /external:\s*\[[^\]]*'@phlix\/ui'/,
        );
    });
});
