/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * R6.5b — static WCAG 2.1 color-contrast lock for the Nocturne token system.
 *
 * Reads the SHIPPED `colors.css` (the single source of truth — same fs-read
 * pattern as `reduced-motion.test.ts`, because `?raw` is swallowed by the CSS
 * plugin under vitest) and asserts the audited foreground/background token pairs
 * meet WCAG AA across all three themes:
 *   - body/label text (`--text-subtle`, `--accent-text`): ≥ 4.5:1 vs `--bg` + `--surface`
 *   - status tones used as Badge text: ≥ 4.5:1 vs `--bg`, `--surface`, AND their own
 *     translucent `*-bg` tile composited over each (the real `.phlix-badge--<tone>`
 *     pattern: `background: var(--<tone>-bg); color: var(--<tone>)`)
 *   - the focus ring `--accent-ring` (non-text UI component, 1.4.11): ≥ 3:1 vs
 *     `--bg`, `--surface`, `--surface-2`
 *   - the on-accent ink (`--accent-contrast` on the `--accent` fill): ≥ 4.5:1
 *
 * Thresholds are bound to the RESTING content backgrounds (`--bg`, `--surface`,
 * `--surface-2` — text/badges/captions rest on all three; surface-2 binding was
 * added after a real-Chromium pass found MediaCard meta captions render on it).
 * Glass/atmosphere and the transient `--surface-3` (active/pressed) borderlines are
 * verified in a real browser (chrome-devtools MCP) as the R6.5b spec directs —
 * out of scope for this static lock. `--text-faint` (placeholder/disabled,
 * WCAG-exempt) and `--border*` (decorative) are NOT tested.
 *
 * If any token hex regresses below AA this test fails — every other unit test
 * would still pass, so this is the only guard against a silent contrast regression.
 *
 * S-ui-design-11 (phlix-ui-design-013) appended the accent-ink consumer lock at
 * the bottom of this file. S-design-002 (phlix-ui-design-030) replaced its
 * hand-written six-file table with a census DERIVED from a grep of every
 * shipped `.vue` under `src/`, because
 * a table only ever checked the files written into it — every consumer outside
 * it, including the danger pairing of phlix-ui-design-002 that the same section
 * now locks, was unchecked while the lock stayed green.
 */

// Tokens now live in the standalone @phlix/tokens package (single source of truth);
// resolve its installed colors.css rather than a sibling file. Prefer the package's
// `./css/*` export; fall back to its `src/css/` if a `.css` subpath can't be resolved
// under the test runner's node resolution.
const require = createRequire(import.meta.url);
function resolveTokenCss(name: string): string {
  try {
    return require.resolve(`@phlix/tokens/css/${name}`);
  } catch {
    return join(dirname(require.resolve('@phlix/tokens/package.json')), 'src/css', name);
  }
}
const css = readFileSync(resolveTokenCss('colors.css'), 'utf8');

/* ----------------------------- WCAG 2.1 math ----------------------------- */
type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function relativeLuminance(rgb: Rgb): number {
  return 0.2126 * srgbToLinear(rgb[0]) + 0.7152 * srgbToLinear(rgb[1]) + 0.0722 * srgbToLinear(rgb[2]);
}
function contrast(a: Rgb, b: Rgb): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}
/** alpha-composite an rgba color literal over an opaque background (sRGB, gamma-naive — matches browser <img>/box compositing well enough for contrast) */
function compositeOver(fg: Rgb, alpha: number, bg: Rgb): Rgb {
  return [
    fg[0] * alpha + bg[0] * (1 - alpha),
    fg[1] * alpha + bg[1] * (1 - alpha),
    fg[2] * alpha + bg[2] * (1 - alpha),
  ];
}

/* ----------------------------- colors.css parser ----------------------------- */
// theme-invariant amber ramp (declared once in the top :root block)
const ramp: Record<string, string> = {};
for (const m of css.matchAll(/--amber-(\d+):\s*(#[0-9a-fA-F]{6})/g)) ramp[m[1]] = m[2];
const accentContrastHex = css.match(/--accent-contrast:\s*(#[0-9a-fA-F]{6})/)?.[1];

/** slice a theme block's declaration body via brace-depth (robust if a nested @media/:is() is ever added) */
function themeBody(selector: string): string {
  const at = css.indexOf(selector);
  if (at < 0) throw new Error(`theme selector not found: ${selector}`);
  const open = css.indexOf('{', at);
  let depth = 1;
  let i = open + 1;
  while (i < css.length && depth > 0) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') depth--;
    i++;
  }
  if (depth !== 0) throw new Error(`unclosed block for: ${selector}`);
  return css.slice(open + 1, i - 1);
}
const bodies: Record<string, string> = {
  nocturne: themeBody("[data-theme='nocturne']"),
  daylight: themeBody("[data-theme='daylight']"),
  midnight: themeBody("[data-theme='midnight']"),
};
/**
 * the standalone `:root` block — the theme-INVARIANT declarations the cascade
 * still resolves (`--accent-contrast`, the amber ramp). Anchored at line start
 * because `:root` also appears in the file's header prose.
 */
function rootBlock(): string {
  const at = css.search(/^:root\s*\{$/m);
  if (at < 0) throw new Error('standalone :root block not found');
  const open = css.indexOf('{', at);
  let depth = 1;
  let i = open + 1;
  while (i < css.length && depth > 0) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') depth--;
    i++;
  }
  if (depth !== 0) throw new Error('unclosed :root block');
  return css.slice(open + 1, i - 1);
}
const rootBody = rootBlock();

/**
 * raw token value within a theme body. The `(?![-\w])` boundary stops a prefix
 * token (`--accent`) from greedily matching a longer one (`--accent-text`) if the
 * CSS declaration order ever changes; legacy `--color-*` aliases never collide
 * (they're preceded by a single dash, not `--`).
 */
function rawTokenOpt(body: string, name: string): string | null {
  const m = body.match(new RegExp(name.replace(/[-]/g, '\\-') + '(?![-\\w]):\\s*([^;]+);'));
  return m ? m[1].trim() : null;
}
function rawToken(body: string, name: string): string {
  const v = rawTokenOpt(body, name);
  if (v === null) throw new Error(`token ${name} not found in theme body`);
  return v;
}
/**
 * resolve a token to a hex string, following var() indirection: the amber ramp,
 * and (S-design-002) any single-name chain — `--text-on-accent:
 * var(--accent-contrast)` — whose target the theme body may not re-declare, in
 * which case the invariant `:root` block answers. A name the parse cannot
 * resolve THROWS: a silently-dropped token is the vacuous-green this lock
 * exists to close (pinned by the census section at the bottom of the file).
 */
function tokenHex(body: string, name: string, depth = 0): string {
  if (depth > 8) throw new Error(`token var() chain too deep at ${name}`);
  const v = rawToken(body, name);
  const vm = v.match(/var\(--amber-(\d+)\)/);
  if (vm) {
    const hex = ramp[vm[1]];
    if (!hex) throw new Error(`unknown amber ramp step in ${name}: ${v}`);
    return hex;
  }
  const chain = v.match(/^var\((--[a-z0-9-]+)\)$/);
  if (chain) {
    const next = rawTokenOpt(body, chain[1]) !== null ? body : rootBody;
    return tokenHex(next, chain[1], depth + 1);
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(v)) throw new Error(`token ${name} is not a hex: ${v}`);
  return v;
}
/** final hex of a token for a theme: the theme block first, the invariant :root after it */
function resolveTokenHex(theme: string, name: string): string {
  const body = rawTokenOpt(bodies[theme], name) !== null ? bodies[theme] : rootBody;
  return tokenHex(body, name);
}
/** parse an rgba()/rgb() token to { rgb, a } */
function tokenRgba(body: string, name: string): { rgb: Rgb; a: number } {
  const v = rawToken(body, name);
  const nums = v.match(/rgba?\(([^)]+)\)/)?.[1].split(',').map((x) => parseFloat(x.trim()));
  if (!nums || nums.length < 3) throw new Error(`token ${name} is not rgba: ${v}`);
  return { rgb: [nums[0], nums[1], nums[2]], a: nums[3] ?? 1 };
}

const THEMES = ['nocturne', 'daylight', 'midnight'] as const;
const TONES = ['error', 'success', 'warning', 'info'] as const;
const AA_TEXT = 4.5;
const AA_UI = 3.0;

/* --------------------------------- specs --------------------------------- */
describe('WCAG AA color-contrast lock (@phlix/tokens colors.css)', () => {
  it('parses the amber ramp and three theme blocks', () => {
    expect(ramp['500']).toBe('#f5a524');
    expect(ramp['800']).toBeDefined();
    expect(accentContrastHex).toMatch(/^#[0-9a-fA-F]{6}$/);
    for (const t of THEMES) expect(bodies[t].length).toBeGreaterThan(100);
  });

  for (const theme of THEMES) {
    describe(`[${theme}]`, () => {
      const body = bodies[theme];
      const bg = () => hexToRgb(tokenHex(body, '--bg'));
      const surface = () => hexToRgb(tokenHex(body, '--surface'));
      const surface2 = () => hexToRgb(tokenHex(body, '--surface-2'));

      it('--text-subtle ≥ 4.5:1 on --bg, --surface, --surface-2', () => {
        // surface-2 is a RESTING content surface (e.g. the MediaCard meta caption sits on it,
        // confirmed in real Chromium), so subtle text must clear AA there too — not just bg/surface.
        const fg = hexToRgb(tokenHex(body, '--text-subtle'));
        for (const b of [bg(), surface(), surface2()]) {
          expect(contrast(fg, b)).toBeGreaterThanOrEqual(AA_TEXT);
        }
      });

      it('--accent-text ≥ 4.5:1 on --bg, --surface, --surface-2 (amber as foreground)', () => {
        const fg = hexToRgb(tokenHex(body, '--accent-text'));
        for (const b of [bg(), surface(), surface2()]) {
          expect(contrast(fg, b)).toBeGreaterThanOrEqual(AA_TEXT);
        }
      });

      for (const tone of TONES) {
        it(`--${tone} ≥ 4.5:1 as Badge text on --bg, --surface, and its --${tone}-bg tile`, () => {
          const fg = hexToRgb(tokenHex(body, `--${tone}`));
          const tile = tokenRgba(body, `--${tone}-bg`);
          const tileOverBg = compositeOver(tile.rgb, tile.a, bg());
          const tileOverSurface = compositeOver(tile.rgb, tile.a, surface());
          for (const b of [bg(), surface(), tileOverBg, tileOverSurface]) {
            expect(contrast(fg, b)).toBeGreaterThanOrEqual(AA_TEXT);
          }
        });
      }

      it('--accent-ring ≥ 3:1 (non-text UI) on --bg, --surface, --surface-2', () => {
        const ring = tokenRgba(body, '--accent-ring');
        for (const b of [bg(), surface(), surface2()]) {
          expect(contrast(compositeOver(ring.rgb, ring.a, b), b)).toBeGreaterThanOrEqual(AA_UI);
        }
      });

      it('--accent fill carries readable ink (--accent-contrast ≥ 4.5:1)', () => {
        const fill = hexToRgb(tokenHex(body, '--accent'));
        const ink = hexToRgb(accentContrastHex!);
        expect(contrast(ink, fill)).toBeGreaterThanOrEqual(AA_TEXT);
      });
    });
  }
});

/* ---------------- S-design-002 — derived repo-wide ink-on-fill census ---------------- */

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * phlix-ui-design-030 — the accent-ink consumer lock S-ui-design-11 appended
 * here enumerated its sites in a hand-written six-file table, so every consumer
 * OUTSIDE the table was unchecked while the lock stayed green — the named
 * example is the phlix-ui-design-002 danger pairing (white ink on the
 * nocturne/midnight coral --error #ef5e57 computes 3.28:1, under AA; the cure
 * paints the estate contrast ink on the dark themes and keeps white on
 * Daylight's deep red). This section replaces that table: the site list is
 * DERIVED from a grep of every shipped `.vue` under `src/` — every file on
 * disk is read,
 * every rule that pairs an audited fill token with a contrast ink is a site,
 * and every site is AA-checked against each theme's resolved fill. A new
 * consumer is locked the day it ships; a consumer whose usage is deleted
 * shrinks the frozen cohorts below, which reddens them; a revert to a literal
 * list convicts against the source-form pin at the bottom of this section.
 *
 * Mechanism honesty (the acceptance's other tooth): fills and inks resolve
 * through the SAME colors.css parse as the token lock — theme block first, the
 * invariant `:root` for theme-invariant names like --accent-contrast — and a
 * renamed or removed token THROWS out of the parse (pinned), never resolves
 * away. Per-theme ink overrides are honoured only in the narrow shipped shape
 * `[data-theme='<theme>'] <base-selector>` (the danger cure's daylight rule);
 * any contrast-ink rule that matches no derived site lands in the orphan
 * ledger, so it cannot hide either.
 */

/** fill tokens whose ink this census locks (opaque, theme-resolvable fills) */
const AUDITED_FILLS = ['--accent', '--accent-hover', '--accent-active', '--error'] as const;
/** the estate's contrast-ink vocabulary: the token and its package alias */
const CONTRAST_INK_TOKENS = ['--accent-contrast', '--text-on-accent'] as const;

interface InkOnFillSite {
  /** src-relative file path */
  file: string;
  /** the rule header that paints the fill */
  selector: string;
  fillToken: string;
  /** the color: value the site paints — own declaration, or its base rule's */
  inkDecl: string;
  /** per-theme override declarations, `[data-theme='T'] <base>` shape */
  themeInk: Record<string, string>;
}

/** every shipped .vue under src/ — the census corpus ui-design-030 demands */
function vueSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) vueSources(full, out);
    else if (entry.endsWith('.vue')) out.push(full);
  }
  return out;
}

/** the file's <style> blocks concatenated, comments stripped (the parser must not read prose) */
function styleText(src: string): string {
  let text = '';
  for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    text += m[1].replace(/\/\*[\s\S]*?\*\//g, '') + '\n';
  }
  return text;
}

/** flat (non-nested) rules of a style body; the header's last line is the selector */
function flatRules(text: string): { selector: string; body: string }[] {
  const out: { selector: string; body: string }[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push({ selector: m[1].trim().split('\n').pop()!.trim(), body: m[2] });
  return out;
}

/** strip interaction/state tails: `.x:hover` → `.x` (ink inheritance matches the base rule exactly) */
function baseSelector(sel: string): string {
  return sel.replace(/:hover|:active|:focus-visible|:focus(?![a-z-])|\.is-[a-z-]+/g, '').trim();
}

/** value of `prop:` at line start or after `;` — null when absent. `background`
 *  never matches `background-color:` (the regex needs the colon right after). */
function declValue(body: string, prop: string): string | null {
  const m = body.match(new RegExp('(?:^|[;\\n])\\s*' + prop + ':\\s*([^;\\n]+)'));
  return m ? m[1].trim() : null;
}

/** the `--x` of a WHOLE-VALUE `var(--x)` / `var(--x, fallback)` — else null */
function wholeVarName(value: string): string | null {
  return value.match(/^var\((--[a-z0-9-]+)(?:\s*,[^)]*)?\)$/)?.[1] ?? null;
}

/** whether a color: value is in the contrast-ink vocabulary (token, alias, or bare hex) */
function isContrastInk(decl: string): boolean {
  const v = decl.match(/^var\((--[a-z0-9-]+)(?:\s*,\s*#[0-9a-fA-F]{3,6})?\)$/);
  if (v && (CONTRAST_INK_TOKENS as readonly string[]).includes(v[1])) return true;
  return /^#[0-9a-fA-F]{3,6}$/.test(decl);
}

/** theme-ink rules that matched no derived site — must stay empty (orphan ledger) */
const ORPHAN_THEME_INK: string[] = [];

/** the grep ui-design-030 asks for: every audited-fill rule in the corpus that carries (or inherits) an ink */
function deriveInkOnFillSites(files: string[]): InkOnFillSite[] {
  const sites: InkOnFillSite[] = [];
  for (const file of files) {
    const rel = file.slice(SRC.length + 1);
    const rules = flatRules(styleText(readFileSync(file, 'utf8')));
    for (const rule of rules) {
      const bg = declValue(rule.body, 'background') ?? declValue(rule.body, 'background-color');
      const fill = bg === null ? null : wholeVarName(bg);
      if (fill === null || !(AUDITED_FILLS as readonly string[]).includes(fill)) continue;
      let ink = declValue(rule.body, 'color');
      if (ink === null) {
        const src = rules.find((o) => o.selector === baseSelector(rule.selector) && declValue(o.body, 'color') !== null);
        if (src === undefined) continue; // fill-only rule (bars, dots, scrims): no ink to lock
        ink = declValue(src.body, 'color')!;
      }
      sites.push({ file: rel, selector: rule.selector, fillToken: fill, inkDecl: ink, themeInk: {} });
    }
    for (const rule of rules) {
      const ov = rule.selector.match(/^\[data-theme='([a-z]+)'\]\s+(.+)$/);
      const ink = ov === null ? null : declValue(rule.body, 'color');
      if (ov === null || ink === null) continue;
      let attached = false;
      for (const site of sites) {
        if (site.file === rel && baseSelector(ov[2]) === baseSelector(site.selector)) {
          site.themeInk[ov[1]] = ink;
          attached = true;
        }
      }
      if (!attached) ORPHAN_THEME_INK.push(`${rel} ${rule.selector} -> ${ink}`);
    }
  }
  return sites;
}

/** final hex of a census ink declaration for a theme (token/alias resolve; a bare hex is itself) */
function resolveCensusInk(decl: string, theme: string): string {
  const v = decl.match(/^var\((--[a-z0-9-]+)(?:\s*,\s*#[0-9a-fA-F]{3,6})?\)$/);
  if (v && (CONTRAST_INK_TOKENS as readonly string[]).includes(v[1])) return resolveTokenHex(theme, v[1]);
  if (/^#[0-9a-fA-F]{3,6}$/.test(decl)) return decl;
  throw new Error(`not a census contrast ink: ${decl}`);
}

/** all brace-bodies whose rule header ends with `selector` (matches grouped selectors too) */
function ruleBodiesFor(src: string, selector: string): string[] {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(esc + '\\s*\\{', 'g');
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const open = m.index + m[0].length - 1;
    let depth = 0;
    let i = open;
    for (; i < src.length; i++) {
      if (src[i] === '{') depth++;
      else if (src[i] === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    if (depth !== 0) throw new Error(`unclosed rule for ${selector}`);
    out.push(src.slice(open + 1, i));
  }
  return out;
}
/** exactly one colour-bearing rule per pinned site (FilterBar's grouped shared rule has none) */
function accentRuleBlock(src: string, selector: string): string {
  const blocks = ruleBodiesFor(src, selector).filter((b) => /(?:^|[\n;])\s*color:/.test(b));
  if (blocks.length !== 1) {
    throw new Error(`${selector}: expected exactly one color-bearing rule, found ${blocks.length}`);
  }
  return blocks[0];
}
function declaration(block: string, prop: string): string {
  const m = block.match(new RegExp('(?:^|[\\n;])\\s*' + prop + ':\\s*([^;\\n]+)'));
  if (!m) throw new Error(`no ${prop}: declaration in block`);
  return m[1].trim();
}

const CENSUS_FILES = vueSources(SRC);
const CENSUS_SITES = deriveInkOnFillSites(CENSUS_FILES);
const CONTRAST_SITES = CENSUS_SITES.filter((s) => isContrastInk(s.inkDecl));
const NONCONTRAST_SITES = CENSUS_SITES.filter((s) => !isContrastInk(s.inkDecl));

/**
 * Frozen ship-state ledgers — the census's anti-vacuity pair. The derived sets
 * must equal these lists, so a site appearing, disappearing or changing class
 * is a loud review, never a silent scope shift. NONCONTRAST_INK_SITES names the
 * audited-fill rules whose ink is NOT in the contrast vocabulary (a different
 * finding's cohort — tone-on-tone, listed so it cannot grow unnoticed).
 * HEX_FALLBACK_SITES is the S-design-029 cohort: sites still carrying a hex
 * fallback on the now-defined contrast token. S-design-023 swept the cohort
 * empty (10 `#1a1205` ghosts + 4 player `#1a1206` near-copies; the live ink is
 * `--accent-contrast: #2a1804`); the ledger stays as the growth guard — any new
 * hex fallback on a contrast ink reddens the census. DANGER_INK_SITES is the
 * ui-design-002 pairing the acceptance names.
 */
const NONCONTRAST_INK_SITES = [
  'components/syncplay/SyncPlayControls.vue .syncplay-controls__btn--primary',
];
const HEX_FALLBACK_SITES: string[] = [];
const DANGER_INK_SITES = [
  'components/ui/Button.vue .phlix-btn--danger',
  'components/ui/IconButton.vue .phlix-iconbtn--danger',
];

describe('S-design-002 — derived repo-wide ink-on-fill census (src/**/*.vue grep)', () => {
  it('--text-on-accent is the token package alias of --accent-contrast (census resolution law)', () => {
    expect(css).toContain('--text-on-accent: var(--accent-contrast)');
    expect(resolveTokenHex('nocturne', '--text-on-accent')).toBe(accentContrastHex);
  });

  it('the corpus is the whole shipped .vue tree, read from disk', () => {
    expect(CENSUS_FILES.length).toBeGreaterThanOrEqual(150);
  });

  it('the derived ledgers match ship state exactly (no silent growth or shrink)', () => {
    expect(NONCONTRAST_SITES.map((s) => `${s.file} ${s.selector}`).sort()).toEqual([...NONCONTRAST_INK_SITES].sort());
    expect(
      CONTRAST_SITES.filter((s) => /,\s*#/.test(s.inkDecl)).map((s) => `${s.file} ${s.selector}`).sort(),
    ).toEqual([...HEX_FALLBACK_SITES].sort());
    expect(
      CONTRAST_SITES.filter((s) => s.fillToken === '--error').map((s) => `${s.file} ${s.selector}`).sort(),
    ).toEqual([...DANGER_INK_SITES].sort());
    expect(ORPHAN_THEME_INK, `unmatched theme-ink rules: ${ORPHAN_THEME_INK.join(' | ')}`).toEqual([]);
  });

  it('phlix-ui-design-002 by name: the cured danger pairs hold AA; the old white ink could not', () => {
    const dark = resolveTokenHex('nocturne', '--error');
    const cure = resolveTokenHex('nocturne', '--text-on-accent');
    expect(contrast(hexToRgb(cure), hexToRgb(dark)), 'dark ink on the coral').toBeGreaterThanOrEqual(AA_TEXT);
    // the disease, pinned extinct: #fff on the nocturne/midnight coral is the 3.28:1 this step cured
    expect(contrast(hexToRgb('#ffffff'), hexToRgb(dark))).toBeLessThan(AA_TEXT);
    // Daylight's deep red keeps white — the override rule, not a special case
    expect(contrast(hexToRgb('#ffffff'), hexToRgb(resolveTokenHex('daylight', '--error')))).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('the WCAG math matches hand-verified known values (sRGB linearization, not channel sums)', () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 4); // black/white
    // the published AA boundary pair: #767676 on white is 4.54:1 (pass), #777777 is 4.48:1 (fail)
    expect(contrast(hexToRgb('#767676'), [255, 255, 255])).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast(hexToRgb('#777777'), [255, 255, 255])).toBeLessThan(AA_TEXT);
  });

  it('a renamed or removed token THROWS out of the parse (silent token-drop is the vacuous-green class)', () => {
    expect(() => resolveTokenHex('nocturne', '--error-renamed')).toThrow(/not found/);
    expect(() => resolveTokenHex('midnight', '--text-on-accent-renamed')).toThrow(/not found/);
    // A DEFINED non-ink token, not a made-up one: phlix-tokens'
    // check-consumer-refs.mjs scans consumer trees including *.ts, so a bare
    // invented `var(--nope)` here is convicted as a NEW-VIOLATION and reddens
    // that repo's whole suite. --space-4 is canonical, is not in
    // CONTRAST_INK_TOKENS and is not on the deferred roster, and
    // resolveCensusInk still throws for it — same negative case, one fewer
    // false alarm estate-wide.
    expect(() => resolveCensusInk('var(--space-4)', 'nocturne')).toThrow(/not a census contrast ink/);
  });

  it('the census is derived from the repo, not a hand-written table (source-form pin)', () => {
    const self = readFileSync(join(SRC, 'tokens/contrast.test.ts'), 'utf8');
    expect(self).toContain('deriveInkOnFillSites(CENSUS_FILES)');
    expect(self).toContain('vueSources(SRC)');
    // the retired literal table's identifier, split so this pin's own text
    // cannot self-convict; a revert to the table re-introduces it and reddens
    const BANNED_TABLE = ['IN_GROUP_', 'SITES'].join('');
    expect(self).not.toContain(BANNED_TABLE);
  });

  for (const site of CONTRAST_SITES) {
    describe(`${site.file} ${site.selector} (${site.fillToken})`, () => {
      for (const theme of THEMES) {
        it(`[${theme}] ink ≥ 4.5:1 on ${site.fillToken}`, () => {
          const decl = site.themeInk[theme] ?? site.inkDecl;
          const inkHex = resolveCensusInk(decl, theme);
          const fillHex = resolveTokenHex(theme, site.fillToken);
          expect(contrast(hexToRgb(inkHex), hexToRgb(fillHex)), `${decl} on ${fillHex}`).toBeGreaterThanOrEqual(AA_TEXT);
        });
      }
    });
  }
});

/* ---------------- S-design-003 — BulkActionBar real-ink lock ---------------- */

/**
 * phlix-ui-design-003 — the bar's count and hint rules read
 * `var(--text-1, #e4e4e7)` / `var(--text-2, #a1a1aa)`. Neither name is
 * declared by any theme of the pinned @phlix/tokens package, so the light-zinc
 * fallback was PERMANENT ink: on the daylight `--surface-glass-strong`
 * (rgba(255, 253, 248, 0.90)) it computes ~1.2:1 — bar text effectively
 * invisible on a light theme. The cure consumes the real ink tokens
 * (`--text`, `--text-muted`) with theme-correct fallbacks. This section is the
 * lock the acceptance names:
 *   1. undefined-token census — the phantom names may never ship again in any
 *      source file (anti-vacuity: the corpus is enumerated from disk with a
 *      minimum size, same posture as the UI-m19 escape gate; `.test.ts` is
 *      excluded so this lock's own regex literals cannot self-convict);
 *   2. the shipped rules consume the real tokens, and each hex fallback is
 *      pinned to the NOCTURNE (`:root` default) value of that token — a
 *      token-less bundle paints the dark glass fallback and must stay legible
 *      there;
 *   3. WCAG AA of the resolved ink on the glass composited over each resting
 *      content surface, all three themes (same binding set as the main lock).
 */

/** Every shipped `.vue`/`.ts`/`.css` source file under `src/` (tests excluded). */
function shippedSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      shippedSources(full, out);
    } else if (/\.(vue|ts|css)$/.test(entry) && !entry.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
}

/** Phantom ink use: `var(--text-1` / `var(--text-2` with a name boundary (the
 *  `(?![-\w])` keeps the REAL ramp tokens `--text-2xs` / `--text-2xl` out). */
const PHANTOM_INK = /var\(\s*--text-[12](?![-\w])/g;

describe('S-design-003 — phantom --text-1/--text-2 ink is extinct in src (token census)', () => {
  const files = shippedSources(SRC);

  it('the census corpus is large enough to be meaningful', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('zero var(--text-1/--text-2) uses ship (the names exist in no theme)', () => {
    const offenders: string[] = [];
    for (const file of files) {
      for (const m of readFileSync(file, 'utf8').matchAll(PHANTOM_INK)) {
        offenders.push(`${file.slice(SRC.length + 1)}: ${m[0]}`);
      }
    }
    expect(offenders, `phantom ink tokens: ${offenders.join(' | ')}`).toEqual([]);
  });
});

describe('S-design-003 — BulkActionBar text on --surface-glass-strong (AA lock)', () => {
  const bar = readFileSync(join(SRC, 'components/ui/BulkActionBar.vue'), 'utf8');

  /** the ink declaration of a bar rule (reuses the accent lock's extractors) */
  function barInk(selector: string): string {
    return declaration(accentRuleBlock(bar, selector), 'color');
  }

  it('the count consumes the real --text ink with the nocturne-default fallback', () => {
    expect(barInk('.bulk-action-bar__count')).toBe(
      `var(--text, ${tokenHex(bodies.nocturne, '--text')})`,
    );
  });

  it('the no-playlists hint consumes the real --text-muted ink with the nocturne-default fallback', () => {
    expect(barInk('.bulk-action-bar__empty')).toBe(
      `var(--text-muted, ${tokenHex(bodies.nocturne, '--text-muted')})`,
    );
  });

  for (const theme of THEMES) {
    describe(`[${theme}] ink ≥ 4.5:1 on --surface-glass-strong over the resting surfaces`, () => {
      const glass = tokenRgba(bodies[theme], '--surface-glass-strong');
      const bases = ['--bg', '--surface', '--surface-2'].map(
        (name) => [name, hexToRgb(tokenHex(bodies[theme], name))] as const,
      );
      for (const token of ['--text', '--text-muted'] as const) {
        it(`${token} passes AA on the glass over ${bases.map(([n]) => n).join('/')}`, () => {
          const ink = hexToRgb(tokenHex(bodies[theme], token));
          for (const [, base] of bases) {
            expect(contrast(ink, compositeOver(glass.rgb, glass.a, base))).toBeGreaterThanOrEqual(AA_TEXT);
          }
        });
      }
    });
  }
});

/* ---------------- S-admin-025 — LogsPage severity badges + json ink ---------------- */

/**
 * phlix-ui__admin::S-admin-025 (ui-admin-032) — LogsPage's five level badges
 * and five json syntax inks shipped as raw Tailwind hexes: the critical pair
 * (#991b1b ink on rgba(153,27,27,.2)) measured ~2.0:1 on the Nocturne output
 * pane, and json-key #60a5fa / json-string #34d399 / json-number #fbbf24
 * collapse on the Daylight light surfaces. The cure rides the Badge.vue
 * token idiom (tone ink on the tone's tile) with two deviations the real
 * resting base forces: the badges/json inks sit on the output pane
 * (--surface-1 = --surface-2), and --error ink on its 0.14-alpha tile over
 * the Nocturne surface-2 computes 4.30:1 — below AA — so the error/critical
 * badges drop the tile and paint bare --error ink (5.16:1+ on every resting
 * surface, border carries the tone); the debug seat takes the Badge neutral
 * pattern (--text on --surface-glass-strong, same binding set as the
 * BulkActionBar glass lock above). This section is the acceptance's census:
 * the six cured hexes are extinct in the file, the shipped rules consume the
 * named tokens, and every cured pair is AA on the surfaces it renders on.
 * The channel badge keeps its violet identity hex (no purple counterpart in
 * the pinned token universe; it is neither a level tone nor a json token).
 */

const logsPage = readFileSync(join(SRC, 'pages/admin/LogsPage.vue'), 'utf8');

describe('S-admin-025 — LogsPage severity badges + json ink (ship-state + AA lock)', () => {
  it('ships none of the cured hardcoded hexes', () => {
    for (const hex of ['#991b1b', '#60a5fa', '#34d399', '#fbbf24', '#f472b6', '#a78bfa']) {
      expect(logsPage.toLowerCase(), hex).not.toContain(hex);
    }
  });

  it('the shipped rules consume the mapped theme tokens', () => {
    expect(logsPage).toContain('background: var(--info-bg);');
    expect(logsPage).toContain('background: var(--warning-bg);');
    expect(logsPage).toContain('background: var(--surface-glass-strong);');
    expect(logsPage).toContain('border: 1px solid var(--error);'); // critical badge, full-strength tone border
    for (const ink of [
      'color: var(--info);',
      'color: var(--success);',
      'color: var(--warning);',
      'color: var(--error);',
      'color: var(--text-subtle);',
      'color: var(--text);',
    ]) {
      expect(logsPage).toContain(ink);
    }
  });

  for (const theme of THEMES) {
    describe(`[${theme}]`, () => {
      const body = bodies[theme];
      const bases = ['--bg', '--surface', '--surface-2'].map(
        (name) => [name, hexToRgb(tokenHex(body, name))] as const,
      );

      it('the critical/error ink ≥ 4.5:1 bare on every resting surface', () => {
        const ink = hexToRgb(tokenHex(body, '--error'));
        for (const [name, base] of bases) {
          expect(contrast(ink, base), name).toBeGreaterThanOrEqual(AA_TEXT);
        }
      });

      it('the info/warning tiles hold AA over the output pane (--surface-2)', () => {
        for (const tone of ['info', 'warning'] as const) {
          const ink = hexToRgb(tokenHex(body, `--${tone}`));
          const tile = tokenRgba(body, `--${tone}-bg`);
          expect(contrast(ink, compositeOver(tile.rgb, tile.a, hexToRgb(tokenHex(body, '--surface-2')))), tone)
            .toBeGreaterThanOrEqual(AA_TEXT);
        }
      });

      it('the debug badge ink ≥ 4.5:1 on --surface-glass-strong over the resting surfaces', () => {
        const glass = tokenRgba(body, '--surface-glass-strong');
        const ink = hexToRgb(tokenHex(body, '--text'));
        for (const [name, base] of bases) {
          expect(contrast(ink, compositeOver(glass.rgb, glass.a, base)), name).toBeGreaterThanOrEqual(AA_TEXT);
        }
      });

      it('every json ink ≥ 4.5:1 on the output pane --surface-2', () => {
        const pane = hexToRgb(tokenHex(body, '--surface-2'));
        for (const token of ['--info', '--success', '--warning', '--error', '--text-subtle']) {
          expect(contrast(hexToRgb(tokenHex(body, token)), pane), token).toBeGreaterThanOrEqual(AA_TEXT);
        }
      });
    });
  }
});

/* ---------------- S-design-044 — accent-dot per-swatch ink lock ---------------- */

/**
 * phlix-ui-design-061 / S-design-044 (DSYS-011) — the AppearanceSettings accent
 * picker paints a `check` glyph inside a solid colour swatch to mark the active
 * accent. The dot shipped a flat `color: #fff`, which is legible on the dark
 * swatches but collapses to ~2.0:1 on the amber (#f5a524) and ~2.3:1 on the
 * lime (#6cc04a) — the selected state was near-invisible on exactly the two
 * lightest presets. The cure gives every preset its own `ink` (the
 * higher-contrast of white / black for that fill).
 *
 * The check is a GRAPHICAL OBJECT that conveys state (WCAG 1.4.11 non-text
 * contrast), so the floor is the same 3:1 `AA_UI` this file already binds the
 * focus ring to — NOT the 4.5:1 text floor. The lock reads the shipped ACCENTS
 * array from AppearanceSettings.vue, recomputes each ratio from the swatch, and
 * pins three things: the roster is the seven presets it knows (a new swatch
 * cannot ship an illegible ink unnoticed), every (ink, swatch) clears 3:1, and
 * the chosen ink is the WINNER of white-vs-black on that swatch (the choice is
 * principled, not a hand-picked hex). The old flat #fff is pinned extinct in the
 * stylesheet, and the disease is pinned by name: white on amber/lime is < 3:1.
 */
describe('S-design-044 — AppearanceSettings accent-dot ink ≥ AA (3:1) on every swatch', () => {
  const appearance = readFileSync(join(SRC, 'components/AppearanceSettings.vue'), 'utf8');

  /** resolve a swatch value to a 6-digit hex: literal `#rgb`/`#rrggbb`, or the amber ramp var. */
  function swatchHex(value: string): string {
    const varM = value.match(/^var\(--amber-(\d+)\)$/);
    if (varM) {
      const hex = ramp[varM[1]];
      if (!hex) throw new Error(`unknown amber ramp step in swatch: ${value}`);
      return hex;
    }
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)) return value;
    throw new Error(`swatch is neither a hex nor an amber-ramp var: ${value}`);
  }

  /** the parsed presets: label + swatch + ink, straight from the shipped array. */
  const presets = [...appearance.matchAll(/label:\s*'([^']+)',\s*swatch:\s*'([^']+)',\s*ink:\s*'([^']+)'/g)]
    .map((m) => ({ label: m[1], swatch: m[2], ink: m[3] }));

  it('the roster is the seven presets this lock knows (a new swatch reddens here)', () => {
    expect(presets.map((p) => p.label)).toEqual([
      'Amber', 'Crimson', 'Magenta', 'Violet', 'Azure', 'Teal', 'Lime',
    ]);
  });

  for (const p of presets) {
    it(`[${p.label}] ink ≥ 3:1 on its swatch, and is the higher-contrast of white/black`, () => {
      const fill = hexToRgb(swatchHex(p.swatch));
      const white = contrast(hexToRgb('#fff'), fill);
      const black = contrast(hexToRgb('#000'), fill);
      const chosen = contrast(hexToRgb(p.ink), fill);
      expect(chosen, `${p.ink} on ${p.swatch}`).toBeGreaterThanOrEqual(AA_UI);
      // the ink is the winner, not a coin flip: its ratio is the max of the two.
      expect(chosen, `${p.label}: ink is not the higher-contrast of white/black`).toBeCloseTo(
        Math.max(white, black),
        6,
      );
    });
  }

  it('the flat #fff dot colour is extinct in the stylesheet (the disease)', () => {
    // the dot rule must not re-hardcode white ink; the inline per-swatch ink owns it.
    const dotRule = appearance.slice(
      appearance.indexOf('.aps__accent-dot {'),
      appearance.indexOf('}', appearance.indexOf('.aps__accent-dot {')),
    );
    expect(dotRule).not.toMatch(/color:\s*#fff/);
    // and the disease, by name: the old flat white could not clear 3:1 on the lightest two.
    expect(contrast(hexToRgb('#fff'), hexToRgb(swatchHex('var(--amber-500)')))).toBeLessThan(AA_UI);
    expect(contrast(hexToRgb('#fff'), hexToRgb(swatchHex('#6cc04a')))).toBeLessThan(AA_UI);
  });
});
