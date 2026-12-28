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
 *
 * 2026-12-28 S-admin-001 (phlix-ui__admin::S-admin-001): the roster gains
 * `admin/WebhookLogsPage.vue`. Its title, filter-input, content-panel and
 * payload-pre seats (:391/:430/:446/:554 at the finding anchor) read
 * `var(--color-heading, #1a1a1a)` / `var(--color-background, #ffffff)` — names
 * NO theme block declares, so the declarations were dead ink and the light
 * fallbacks were PERMANENT: on Nocturne the page painted near-white panels
 * under near-black title text. The cure maps the four seats onto the live
 * tokens the acceptance names: `--text` (title ink), `--surface` (content
 * panel) and `--surface-1` over `--surface` (raised input + payload-pre
 * backgrounds), matching the estate-wide admin-page idiom
 * (`BackupPage.vue`, `CastDevicesPage.vue`, …). The near-miss alias ban stays
 * scoped to the original five pages — pages-004 cured THOSE files off
 * `--surface-1`, while S-admin-001's acceptance explicitly routes this page's
 * raised seats through it — so the roster-wide law for the sixth file is (a):
 * every name it references must be declared, and any NEW undeclared `--color-*`
 * (or other) name reddens CI here by-name.
 *
 * 2026-12-28 S-admin-025 (phlix-ui__admin::S-admin-025): the roster gains
 * `admin/LogsPage.vue`. Its five level badges and five json syntax inks shipped
 * as raw Tailwind hexes (#991b1b critical ink ~2.0:1 on the Nocturne pane,
 * #60a5fa/#34d399/#fbbf24 collapsing on the Daylight light surfaces) — the
 * ui-admin-032 cure maps them onto the Badge.vue tone idiom (`--info` over
 * `--info-bg`, `--warning` over `--warning-bg`, bare `--error` ink, `--text` on
 * `--surface-glass-strong` for debug, `--success`/`--text-subtle` json inks),
 * and law (a) now censuses every `var(--*)` name the page references, so any
 * NEW undeclared token there reddens CI by-name — the posture S-admin-001
 * established for WebhookLogsPage. The near-miss alias ban stays scoped to the
 * original five pages: this page deliberately rides the live `--surface-1`
 * alias on its output pane, as both admin roster entries before it do. The AA
 * math of the mapped pairs is locked in `../tokens/contrast.test.ts` — the
 * acceptance's contrast census — not here.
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

/** Files under this gate (measured at the anchors: 28 dead seats + 1 phantom
 *  for pages-004; 4 dead seats for S-admin-001's sixth roster entry; 10
 *  hardcoded-hex seats for S-admin-025's seventh). */
const PAGES = [
  'PhotoSlideshowPage.vue',
  'PhotoAlbumsPage.vue',
  'PhotoAlbumPage.vue',
  'PhotoViewPage.vue',
  'ParentalControlsPage.vue',
  'admin/WebhookLogsPage.vue',
  'admin/LogsPage.vue',
] as const;

/**
 * The pages-004 ban cohort (see header): BANNED_IN_PAGES stays scoped to the
 * original five, because S-admin-001's acceptance deliberately uses the live
 * `--surface-1` alias on the sixth file's raised seats. Undeclared names are
 * still impossible there — law (a) is roster-wide.
 */
const BAN_PAGES: readonly string[] = PAGES.filter((f) => !f.startsWith('admin/'));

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
  // S-admin-001: title ink on --text; the content panel on --surface; the two
  // raised seats (filter input, payload pre) on --surface-1 over --surface.
  'admin/WebhookLogsPage.vue': {
    'var(--text)': 1,
    'background: var(--surface);': 1,
    'var(--surface-1, var(--surface))': 2,
  },
  // S-admin-025: the info/warning badges keep the Badge tile pattern; the
  // error/critical badges ride bare --error ink (the tile fails AA over the
  // surface-2 output pane under Nocturne — see contrast.test.ts); debug is
  // the Badge neutral surface; the critical full-strength border is pinned.
  'admin/LogsPage.vue': {
    'var(--info-bg)': 1,
    'var(--warning-bg)': 1,
    'var(--surface-glass-strong)': 1,
    'border: 1px solid var(--error);': 1,
    'color: var(--info);': 2,
    'color: var(--success);': 1,
    'color: var(--error);': 3,
  },
};

function pageSource(file: string): string {
  return readFileSync(join(dirname(fileURLToPath(import.meta.url)), file), 'utf8');
}

function varReferences(src: string): string[] {
  return [...src.matchAll(/var\((--[a-zA-Z0-9-]+)/g)].map((m) => m[1]);
}

describe('deadColorTokens — the photo/parental pages + admin roster (S-ui-pages-48, S-admin-001, S-admin-025)', () => {
  it('covers exactly the roster files of the findings', () => {
    expect(PAGES).toHaveLength(7);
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
        // The ban cohort is the original five pages (see header): pages-004
        // cured THOSE off --surface-1; S-admin-001's acceptance deliberately
        // routes WebhookLogsPage's raised seats through it.
        if (!BAN_PAGES.includes(file)) return;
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

/**
 * S-admin-001 — the by-name census the acceptance states verbatim: zero hits
 * for `var(--color-heading` / `var(--color-background` in WebhookLogsPage.vue.
 * Law (a) above already reddens these names the moment they are undeclared,
 * but this lock survives any future widening of the declared universe: the
 * names were theme-blind phantoms (a light-zinc/white fallback frozen under
 * every theme), so they may never return to this file regardless of whether
 * some later tokens release happens to declare them.
 */
describe('deadColorTokens — S-admin-001 by-name census on WebhookLogsPage', () => {
  const src = pageSource('admin/WebhookLogsPage.vue');

  for (const phantom of ['var(--color-heading', 'var(--color-background']) {
    it(`has zero ${phantom} hits`, () => {
      expect(src, `${phantom} reintroduced`).not.toContain(phantom);
    });
  }
});
