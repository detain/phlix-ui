/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readBuiltCss, builtCssSelectorTokens, findOrphanSelectorTokens } from '../test/builtCss';

/**
 * UI-3.3 [U-B2] — shipped-CSS bundle guard.
 *
 * phlix-ui is a LIBRARY that commits its prebuilt `dist/`. Its two production
 * consumers (`phlix-server/web-ui`, `phlix-hub/web-ui`) resolve `@phlix/ui`
 * to the prebuilt `dist/phlix-ui.js` and import EXACTLY ONE stylesheet —
 * `@phlix/ui/style.css` (→ `dist/style.css`) — plus `@phlix/ui/fonts.css`.
 *
 * In Vite *library* mode, async-chunk CSS is NOT injected at runtime: split
 * chunks get inert "empty css" markers and no dist JS references them. So any
 * code-split CSS (`cssCodeSplit: true`) is INERT in the consumers — admin AND
 * every lazy page would render UNSTYLED. That was the UI-3.3 regression: the
 * shipped `style.css` shrank to ~35 KB and ~70 orphaned `*.css` chunks (incl.
 * `admin.css`) were emitted that nothing loads.
 *
 * This test locks the fix: the ONE stylesheet the consumers load must contain
 * ALL of the app's CSS (base + every page + admin), and the build must NOT emit
 * orphaned per-page CSS chunks. It also guards the `npm run build` output
 * completeness (the player build must not wipe the main entry).
 */

const distDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');
const styleCssPath = join(distDir, 'style.css');

describe('UI-3.3 shipped CSS bundle (dist/style.css)', () => {
  it('ships the single aggregated stylesheet the consumers import', () => {
    expect(existsSync(styleCssPath)).toBe(true);
  });

  const css = existsSync(styleCssPath) ? readFileSync(styleCssPath, 'utf8') : '';

  it('is a real monolith, not the shrunken split-out stub (regression guard)', () => {
    // Post-split-regression style.css was ~35 KB; the correct aggregate is ~283 KB.
    // Anything under 150 KB means CSS was code-split back out into inert chunks.
    expect(css.length).toBeGreaterThan(150_000);
  });

  it('contains the ADMIN styles the consumers would otherwise never load', () => {
    // AdminLayout shell + an admin page (DashboardPage → `.admin-dash`).
    expect(css).toContain('admin__sidebar');
    expect(css).toContain('admin-dash');
  });

  it('contains the core app + lazy-page styles (not just base tokens)', () => {
    for (const sel of [
      'media-card',
      'media-grid',
      'browse',
      'modal',
      'login',
      'metrics',
      'webhook',
      'admin-livetv',
    ]) {
      expect(css, `expected "${sel}" styles in dist/style.css`).toContain(sel);
    }
  });

  it('emits NO orphaned per-page CSS chunks (cssCodeSplit must stay off)', () => {
    // The only CSS files in dist/ should be the aggregate `style.css`, the
    // separate player-entry `player.css` (cssFileName pinned in
    // vite.player.config.ts), and the copied `fonts/fonts.css`.
    const stray = readdirSync(distDir).filter(
      (f) => f.endsWith('.css') && f !== 'style.css' && f !== 'player.css',
    );
    expect(stray, `unexpected split CSS chunks: ${stray.join(', ')}`).toEqual([]);
  });

  it('ships a complete build: main entry survives the player build', () => {
    // The player build (2nd in `npm run build`) must not empty dist/ and wipe
    // the main entry + its stylesheet.
    for (const f of ['phlix-ui.js', 'phlix-ui.umd.cjs', 'style.css']) {
      expect(existsSync(join(distDir, f)), `missing dist/${f}`).toBe(true);
    }
  });
});

/**
 * S-ui-once-30 (phlix-ui-once-040) — player.css subset invariant + byte budget.
 *
 * `cssCodeSplit:false` (main build) and the pinned single-entry player build
 * make `dist/player.css`'s selector set a SUBSET of `dist/style.css`'s BY
 * CONSTRUCTION: every component the player entry compiles, the full library
 * also compiles, with the same `data-v-*` scope ids (both builds hash the same
 * SFC sources). Consumers rely on that — a future per-entry split or a
 * player-only import silently breaks the assumption while both files keep
 * building green. This guard turns the construction into a TESTED invariant:
 * context-qualified selector tokens from player.css must all appear among
 * style.css's tokens (parser: src/test/builtCss.ts, tokenizes comma groups,
 * at-rule contexts, and rejects naive substring matches).
 *
 * The byte budget is SOFT by design: 150% of the bytes measured at landing
 * (2026-11-30: dist/style.css = 462,196 B → budget 693,294 B; dist/player.css
 * = 74,126 B → budget 111,189 B). Legitimate growth passes; a silent
 * explosion (e.g. an entire second app bundled into player.css) fails loud
 * with measured + limit + rationale in the message. Re-measure and re-pin the
 * two constants when a real increase lands.
 */

// 150% of 2026-11-30 measurements (see block comment above). Integers are
// exact: 462196 * 1.5 = 693294; 74126 * 1.5 = 111189.
const STYLE_CSS_BYTE_BUDGET = 693_294;
const PLAYER_CSS_BYTE_BUDGET = 111_189;

describe('S-ui-once-30 player.css selector containment + byte budget', () => {
  it('every player.css selector token appears in style.css (subset invariant)', () => {
    const styleCss = readBuiltCss('style.css');
    const playerCss = readBuiltCss('player.css');
    // Sanity on the parser itself at real inputs: both sides tokenize
    // non-empty, and player.css is strictly the smaller selector set.
    expect(builtCssSelectorTokens(styleCss).length).toBeGreaterThan(0);
    const playerTokens = builtCssSelectorTokens(playerCss);
    expect(playerTokens.length).toBeGreaterThan(0);
    const orphans = findOrphanSelectorTokens(styleCss, playerCss);
    expect(
      orphans,
      `player-only selectors (${orphans.length}) — player.css must stay a selector subset of style.css: ${orphans.slice(0, 10).join(' | ')}`,
    ).toEqual([]);
  });

  it('detector REJECTS a planted player-only selector (synthetic-superset teeth)', () => {
    // Teeth without touching dist: style.css + one planted selector used as the
    // PLAYER side is a synthetic superset; the guard must convict exactly the
    // planted orphan and nothing else.
    const styleCss = readBuiltCss('style.css');
    const planted = '.uo30-planted-orphan[data-v-01234567]';
    const syntheticPlayer = `${planted}{color:red}${styleCss}`;
    expect(findOrphanSelectorTokens(styleCss, syntheticPlayer)).toEqual([planted]);
    // And the same bytes with the plant removed must pass (the rejection is
    // attributable to the orphan, not to the injection perturbing the parse).
    expect(findOrphanSelectorTokens(styleCss, styleCss)).toEqual([]);
  });

  it('detector REJECTS a context-divergent plant (at-rule qualification teeth)', () => {
    // Same selector text at top level exists in style.css; wrapped in a query
    // that does not, it must be an orphan — proving @media context is part of
    // the compared identity, not just the selector string.
    const styleCss = readBuiltCss('style.css');
    const real = builtCssSelectorTokens(styleCss).find((t) => !t.includes(' >>> '));
    expect(real, 'style.css must contain at least one top-level selector').toBeTruthy();
    const syntheticPlayer = `@media screen and (min-width:0.01px){${real}{color:red}}${styleCss}`;
    const orphans = findOrphanSelectorTokens(styleCss, syntheticPlayer);
    expect(orphans).toEqual([`@media screen and (min-width:0.01px) >>> ${real}`]);
  });

  it('detector does not false-PASS a prefix collision (anti-substring teeth)', () => {
    // Synthetic micro-pair (no dist bytes involved): '.alpha' is a literal
    // substring of '.alpha-beta', which a `css.includes(selector)` guard would
    // answer "contained" to. Token containment must convict it.
    const base = '.alpha-beta[data-v-00000000]{color:red}';
    const extra = '.alpha[data-v-00000000]{color:red}';
    expect(base.startsWith('.alpha')).toBe(true); // the prefix trap this parser exists to avoid
    expect(findOrphanSelectorTokens(base, extra)).toEqual(['.alpha[data-v-00000000]']);
  });

  it('dist/style.css stays within its soft 150% byte budget', () => {
    const bytes = readFileSync(join(distDir, 'style.css')).byteLength;
    expect(
      bytes,
      `dist/style.css is ${bytes} B — over the ${STYLE_CSS_BYTE_BUDGET} B soft budget (150% of 462,196 B measured at S-ui-once-30 landing 2026-11-30). Growth is allowed; a silent explosion is not. If this increase is legitimate, re-measure and re-pin STYLE_CSS_BYTE_BUDGET.`,
    ).toBeLessThanOrEqual(STYLE_CSS_BYTE_BUDGET);
  });

  it('dist/player.css stays within its soft 150% byte budget', () => {
    const bytes = readFileSync(join(distDir, 'player.css')).byteLength;
    expect(
      bytes,
      `dist/player.css is ${bytes} B — over the ${PLAYER_CSS_BYTE_BUDGET} B soft budget (150% of 74,126 B measured at S-ui-once-30 landing 2026-11-30). Growth is allowed; a silent explosion is not. If this increase is legitimate, re-measure and re-pin PLAYER_CSS_BYTE_BUDGET.`,
    ).toBeLessThanOrEqual(PLAYER_CSS_BYTE_BUDGET);
  });
});
