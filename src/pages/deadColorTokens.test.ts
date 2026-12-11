/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEME_TOKEN_ALLOWLIST } from '../composables/themeTokens';

/**
 * S-ui-pages-48 (phlix-ui-pages-004) — the dead-token gate for the five
 * photo / parental pages.
 *
 * Those pages referenced a `--color-*` family (`--color-fg`, `--color-muted`,
 * `--color-accent`, `--color-error-subtle`) that NO theme block in the shipped
 * `colors.css` ever declared. A `var()` on an undeclared property resolves to
 * nothing at computed-value time, so every one of those declarations was dead
 * ink: the two accent seats only painted anything because of a hardcoded
 * `#e50914` fallback, which silently froze the user/plugin theme's accent out
 * of the progress bar and the active thumbnail border. The cure renamed each
 * seat to the canonical name the 53-token family actually ships
 * (`THEME_TOKEN_ALLOWLIST`, transcribed 1:1 from colors.css and pinned by
 * `../composables/themeTokens.test.ts`).
 *
 * 2026-12-11 DATED CORRECTION (S-ui-design-42, tokens v0.2.4 adoption): the
 * package alias table (phlix-tokens-034 / S-tokens-13) re-declared
 * `--color-muted` and `--surface-1` INSIDE every built-in theme block as live
 * near-miss aliases, and the roster is now 57 tokens. For those two names the
 * "no theme block ever declared" premise flipped; the 1:1 transcription law
 * this header itself names as the anchor now REQUIRES them in the allowlist,
 * so they moved to the LIVE_ALIASES cohort below — still banned from the five
 * pages, because a live alias must not re-admit the near-miss ink the pages
 * were cured off. The three names colors.css still never declares stay pinned
 * out of the allowlist. Historical prose above describes the cure's era.
 *
 * This gate keeps the bug class out:
 *  (a) every `var(--x)` referenced by the five files must resolve to a name the
 *      shipped token universe actually declares (theme allowlist ∪ every
 *      declaration in the `@phlix/tokens` stylesheet directory ∪ the repo's own
 *      token layer `src/tokens/*.css` — tv.css ships in the SAME dist/style.css
 *      bundle via the barrel's side-effect import, so its `--safe-area-*`
 *      metrics (shell-056) are live at computed-value time, exactly like the
 *      upstream ramps) — with one explicitly QUEUED cohort below;
 *  (b) the four dead `--color-*` names, the `--surface-1` phantom (same
 *      adjudication as `ItemDataInspector.test.ts` — S-ui-design-26), and the
 *      `#e50914` hardcode are all pinned to zero occurrences.
 *
 * QUEUED cohort: `--transition-fast` / `--transition-normal` are motion-
 * shorthand references that also resolve to nothing today, but they belong to
 * no theme-colour family — the 53-token set names no counterpart, and rewriting
 * a `transition:` line into `var(--dur-*) var(--ease-*)` composition is a
 * timing-semantics decision outside pages-004. They are named here so this law
 * stays TRUE for everything it covers, and dropping an entry from QUEUED_DEAD
 * is the follow-up step's deliverable: until then any NEW dead name reddens
 * this gate by-name.
 */

const nodeRequire = createRequire(import.meta.url);

/** Same resolve pattern as `../composables/themeTokens.test.ts`. */
function resolveTokenCss(name: string): string {
  try {
    return nodeRequire.resolve(`@phlix/tokens/css/${name}`);
  } catch {
    return join(dirname(nodeRequire.resolve('@phlix/tokens/package.json')), 'src/css', name);
  }
}

const colorsCssPath = resolveTokenCss('colors.css');

/**
 * Every custom property the shipped token stylesheets DECLARE (in any block,
 * including the theme-invariant `:root` ramp and the layout siblings
 * spacing/typography/radius/shadow/motion/density).
 */
function declaredUniverse(): Set<string> {
  const dir = dirname(colorsCssPath);
  const names = new Set<string>();
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.css')) continue;
    const css = readFileSync(join(dir, file), 'utf8');
    for (const m of css.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) names.add(m[1]);
  }
  // The allowlist is a transcription of colors.css, so it must be ⊆ the scan —
  // fold it in anyway so the law is anchored to the pinned module, not only to
  // whatever happens to parse out of disk.
  for (const token of THEME_TOKEN_ALLOWLIST) names.add(token);
  // Repo token layer: src/tokens/*.css (tv.css) ships in the SAME dist/style.css
  // bundle via the barrel's side-effect CSS import, so its declarations are live
  // at computed-value time exactly like the upstream ramps — e.g. the
  // --safe-area-* metrics (shell-056) consumed belt-and-braces by the pages
  // (S-ui-pages-38). The upstream-package scan alone cannot see them.
  const repoTokensDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'tokens');
  for (const file of readdirSync(repoTokensDir)) {
    if (!file.endsWith('.css')) continue;
    const css = readFileSync(join(repoTokensDir, file), 'utf8');
    for (const m of css.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) names.add(m[1]);
  }
  return names;
}

const DECLARED = declaredUniverse();

/** Files under this gate (measured at the anchor: 28 dead seats + 1 phantom). */
const PAGES = [
  'PhotoSlideshowPage.vue',
  'PhotoAlbumsPage.vue',
  'PhotoAlbumPage.vue',
  'PhotoViewPage.vue',
  'ParentalControlsPage.vue',
] as const;

/** Dead names pages-004 removed; none of them may ever reappear — and colors.css
 *  still declares none of them (re-verified at the v0.2.4 adoption). */
const DEAD_NAMES = [
  '--color-fg',
  '--color-accent',
  '--color-error-subtle',
] as const;

/**
 * Near-miss aliases that @phlix/tokens v0.2.4 declares per theme block
 * (S-tokens-13 alias table) — live at computed-value time, so the 1:1
 * transcription pins them IN the allowlist; the pages law still bans them
 * from the five files (canonical names stay canonical).
 */
const LIVE_ALIASES = ['--color-muted', '--surface-1'] as const;

/** All five names remain banned from the five pages' sources. */
const BANNED_IN_PAGES: readonly string[] = [...DEAD_NAMES, ...LIVE_ALIASES];

/** Adjudicated-dead cohort deferred to a follow-up step (see header). */
const QUEUED_DEAD = ['--transition-fast', '--transition-normal'] as const;

/**
 * The cures, pinned as positive shape — so the law cannot be satisfied by
 * deleting the declarations wholesale (the precedent style of
 * `ItemDataInspector.test.ts`'s "paints with the real --surface token").
 */
const CURE_COUNTS: Record<(typeof PAGES)[number], Record<string, number>> = {
  'PhotoSlideshowPage.vue': { 'var(--color-text-muted)': 2, 'var(--color-primary)': 2 },
  'PhotoAlbumsPage.vue': { 'var(--color-text)': 3, 'var(--color-text-muted)': 4, 'var(--color-primary)': 1 },
  'PhotoAlbumPage.vue': { 'var(--color-text)': 2, 'var(--color-text-muted)': 3 },
  'PhotoViewPage.vue': { 'var(--color-text)': 4, 'var(--color-text-muted)': 5 },
  'ParentalControlsPage.vue': { 'var(--color-error-bg)': 2, 'var(--surface)': 1 },
};

function pageSource(file: string): string {
  return readFileSync(join(dirname(fileURLToPath(import.meta.url)), file), 'utf8');
}

function varReferences(src: string): string[] {
  return [...src.matchAll(/var\((--[a-zA-Z0-9-]+)/g)].map((m) => m[1]);
}

describe('deadColorTokens — the five photo/parental pages (S-ui-pages-48)', () => {
  it('covers exactly the five files of the finding', () => {
    expect(PAGES).toHaveLength(5);
    for (const file of PAGES) expect(pageSource(file).length, file).toBeGreaterThan(0);
  });

  it('the token universe really declares the canonical counterparts', () => {
    // Guards this test against a broken parse silently making every check
    // vacuous: the names the cure maps TO must be in the scanned universe.
    // `--safe-area-top` pins the REPO token-layer fold-in above: without the
    // src/tokens scan this name is absent from the universe, so a future edit
    // that drops the fold-in reddens here rather than silently re-deadening the
    // pages' belt-and-braces safe-area seats (shell-056 / S-ui-pages-38).
    for (const token of ['--color-text', '--color-text-muted', '--color-primary', '--color-error-bg', '--surface', '--safe-area-top']) {
      expect(DECLARED.has(token), token).toBe(true);
    }
    // ...and the three names colors.css still never declares are absent from
    // the transcription; the two v0.2.4 aliases are present in BOTH the scanned
    // universe and the allowlist (1:1 transcription law — see header).
    for (const token of DEAD_NAMES) {
      expect(THEME_TOKEN_ALLOWLIST).not.toContain(token);
    }
    for (const token of LIVE_ALIASES) {
      expect(DECLARED.has(token), token).toBe(true);
      expect(THEME_TOKEN_ALLOWLIST).toContain(token);
    }
  });

  for (const file of PAGES) {
    describe(file, () => {
      const src = pageSource(file);

      it('references only custom properties the shipped tokens declare', () => {
        for (const name of varReferences(src)) {
          if (QUEUED_DEAD.includes(name as (typeof QUEUED_DEAD)[number])) continue;
          expect(DECLARED.has(name), `${file} references undeclared ${name}`).toBe(true);
        }
      });

      it('has none of the dead pages-004 names or the live near-miss aliases', () => {
        for (const dead of BANNED_IN_PAGES) {
          expect(src, `${file} reintroduced ${dead}`).not.toContain(dead);
        }
      });

      it('has no hardcoded #e50914 accent fallback', () => {
        expect(src.toLowerCase()).not.toContain('#e50914');
      });

      it('still carries the cure in canonical shape', () => {
        for (const [seat, count] of Object.entries(CURE_COUNTS[file])) {
          expect([...src.matchAll(new RegExp(seat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))].length, seat).toBe(count);
        }
      });
    });
  }
});
