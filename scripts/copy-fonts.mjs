/**
 * Copy self-hosted fonts (woff2 + fonts.css) into dist/fonts/ after the Vite
 * build. Vite lib mode base64-inlines any asset referenced from the bundled CSS
 * graph, so the @font-face stylesheet is kept OUT of that graph and shipped
 * verbatim here instead — keeping dist/style.css lean and the woff2 cacheable.
 *
 * FAIL-LOUD (S-once-040 / ui-once-063): the original copy step filtered the
 * src listing to `.woff2`/`.css` and silently DROPPED anything else — a new
 * .woff/.ttf/.otf asset, or a fonts.css @font-face pointing at one, yielded a
 * silent fallback render with no gate reddening anywhere. The copy is now
 * every non-.md file, and the gate asserts and exits non-zero on:
 *   - an unknown font extension (anything outside KNOWN_FONT_EXTS) — adopting a
 *     new format must be a deliberate, reviewed edit, never an accident the
 *     build swallows;
 *   - dist/fonts not matching the src font set exactly (set equality — neither
 *     a dropped asset nor a stale leftover can hide in the published tree);
 *   - a fonts.css url() reference to a filtered (.md) or missing file.
 *
 * Lane token (single code home): SONCE040FONTSFAILLOUDT2M — carried by
 * src/test/ci-fonts-gate.test.ts.
 *
 * Runs in the package build script (see package.json). Node-only, no deps.
 * Optional argv overrides exist for the gate test:
 *   node scripts/copy-fonts.mjs [srcDir] [destDir]
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const EXIT_OK = 0;
export const EXIT_VIOLATION = 1;

/** Extensions the published font set recognizes today: the woff2 + the stylesheet. */
export const KNOWN_FONT_EXTS = ['.woff2', '.css'];
/** Documentation that may live beside the fonts but must never ship. */
export const DOC_EXTS = ['.md'];

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultSrc = join(root, 'src', 'assets', 'fonts');
const defaultDest = join(root, 'dist', 'fonts');

/**
 * Classify a src listing. `copy` is every non-.md file (unknown formats ship —
 * they are named and reddened below, never silently dropped); `known` is the
 * subset with recognized extensions; `unknown` and `docs` partition the rest.
 */
export function classifyFiles(files) {
  const known = [];
  const docs = [];
  const unknown = [];
  for (const f of files) {
    const ext = extname(f).toLowerCase();
    if (DOC_EXTS.includes(ext)) docs.push(f);
    else if (KNOWN_FONT_EXTS.includes(ext)) known.push(f);
    else unknown.push(f);
  }
  return { copy: [...known, ...unknown], known, docs, unknown };
}

/** Basenames of every url() reference in a stylesheet (local() and data: URIs are not files). */
export function cssUrlRefs(cssText) {
  const refs = [];
  const re = /url\(\s*['"]?([^'")\s]+)['"]?\s*\)/g;
  let m;
  while ((m = re.exec(cssText)) !== null) {
    const raw = m[1];
    if (raw.startsWith('data:')) continue;
    refs.push(basename(raw.split('#')[0].split('?')[0]));
  }
  return refs;
}

/**
 * Copy every non-.md font asset into destDir, then assert the three fail-loud
 * faces above. Returns an EXIT_* code; prints every problem it finds.
 */
export function run(srcDir, destDir) {
  const problems = [];
  const { copy, unknown } = classifyFiles(readdirSync(srcDir));

  mkdirSync(destDir, { recursive: true });
  for (const f of copy) {
    copyFileSync(join(srcDir, f), join(destDir, f));
  }

  if (unknown.length > 0) {
    problems.push(
      `unknown font asset extension(s) in ${srcDir}: ${unknown.join(', ')} — copied, but not a ` +
        'recognized font format; add the extension to KNOWN_FONT_EXTS deliberately or remove the file.',
    );
  }

  const cssPath = join(srcDir, 'fonts.css');
  if (existsSync(cssPath)) {
    const shipped = new Set(copy);
    const dropped = cssUrlRefs(readFileSync(cssPath, 'utf8')).filter((r) => !shipped.has(r));
    if (dropped.length > 0) {
      problems.push(
        `fonts.css references filtered or missing asset(s): ${dropped.join(', ')} — the browser ` +
          'would silently fall back; ship the asset or fix the reference.',
      );
    }
  } else {
    problems.push(
      `fonts.css is missing from ${srcDir} — the @font-face stylesheet is the reason this script exists.`,
    );
  }

  const distFiles = readdirSync(destDir);
  const missing = copy.filter((f) => !distFiles.includes(f));
  const stale = distFiles.filter((f) => !copy.includes(f));
  if (missing.length > 0 || stale.length > 0) {
    problems.push(
      `dist/fonts is not set-equal to the src font set — missing: [${missing.join(', ')}], ` +
        `stale: [${stale.join(', ')}]`,
    );
  }

  for (const p of problems) {
    console.error(`[copy-fonts] ERROR: ${p}`);
  }
  if (problems.length > 0) return EXIT_VIOLATION;
  console.log(`[copy-fonts] copied ${copy.length} file(s) to ${destDir}: ${copy.join(', ')}`);
  return EXIT_OK;
}

// Main guard: importing this module (src/test/ci-fonts-gate.test.ts does) never
// touches dist — only `node scripts/copy-fonts.mjs` runs the copy.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [srcArg, destArg] = process.argv.slice(2);
  process.exitCode = run(srcArg ? resolve(srcArg) : defaultSrc, destArg ? resolve(destArg) : defaultDest);
}
