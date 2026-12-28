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
 * S-ui-design-11 (phlix-ui-design-013) appends the IN-GROUP accent-ink consumer
 * lock at the bottom of this file: the shipped components that paint
 * `--accent-contrast` ink on accent fills are enumerated, their hex fallbacks are
 * banned (the token is defined in the pinned @phlix/tokens v0.2.1 release), and
 * the resolved ink is AA-checked against each site's per-theme accent fill.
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
 * raw token value within a theme body. The `(?![-\w])` boundary stops a prefix
 * token (`--accent`) from greedily matching a longer one (`--accent-text`) if the
 * CSS declaration order ever changes; legacy `--color-*` aliases never collide
 * (they're preceded by a single dash, not `--`).
 */
function rawToken(body: string, name: string): string {
  const m = body.match(new RegExp(name.replace(/[-]/g, '\\-') + '(?![-\\w]):\\s*([^;]+);'));
  if (!m) throw new Error(`token ${name} not found in theme body`);
  return m[1].trim();
}
/** resolve a token to a hex string, following a single var(--amber-N) indirection */
function tokenHex(body: string, name: string): string {
  const v = rawToken(body, name);
  const vm = v.match(/var\(--amber-(\d+)\)/);
  if (vm) {
    const hex = ramp[vm[1]];
    if (!hex) throw new Error(`unknown amber ramp step in ${name}: ${v}`);
    return hex;
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(v)) throw new Error(`token ${name} is not a hex: ${v}`);
  return v;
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

/* ---------------- S-ui-design-11 — in-group --accent-contrast consumer lock ---------------- */

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * The shipped in-group consumers (S-ui-design-11 / phlix-ui-design-013): every
 * rule that puts `--accent-contrast` ink (or its package alias
 * `--text-on-accent`) on an accent fill. This table IS the census — the
 * use-count arm below reddens if a consumer appears or disappears without an
 * entry here. Button's solid variant rides `--text-on-accent`, which the pinned
 * token package itself declares as `var(--accent-contrast)` (alias identity
 * pinned below), so it is the same resolved ink, not a fallback.
 */
interface AccentInkSite {
  file: string;
  selector: string;
  /** the accent-vocabulary background token this site's ink is designed for */
  bgToken: string;
}
const IN_GROUP_SITES: AccentInkSite[] = [
  { file: 'components/ui/Button.vue', selector: '.phlix-btn--solid', bgToken: '--accent' },
  { file: 'components/ui/Tabs.vue', selector: '.phlix-tabs__badge', bgToken: '--accent' },
  { file: 'components/MediaCard.vue', selector: '.media-card__badge--new', bgToken: '--accent' },
  { file: 'components/SeriesSeasons.vue', selector: '.series-seasons__play', bgToken: '--accent' },
  { file: 'components/MusicTrackList.vue', selector: '.track-row__play', bgToken: '--accent' },
  { file: 'components/FilterBar.vue', selector: '.filterbar__preset-confirm', bgToken: '--accent' },
];
const IN_GROUP_FILES = [...new Set(IN_GROUP_SITES.map((s) => s.file))];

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

type AccentInk =
  | { kind: 'token' }
  | { kind: 'fallback'; hex: string }
  | { kind: 'hardcoded'; hex: string };

function classifyAccentInk(value: string): AccentInk {
  if (value === 'var(--accent-contrast)' || value === 'var(--text-on-accent)') return { kind: 'token' };
  const fb = value.match(/^var\(--accent-contrast\s*,\s*(#[0-9a-fA-F]{3,6})\)$/);
  if (fb) return { kind: 'fallback', hex: fb[1] };
  if (/^#[0-9a-fA-F]{3,6}$/.test(value)) return { kind: 'hardcoded', hex: value };
  throw new Error(`unrecognized accent-ink declaration: ${value}`);
}

describe('S-ui-design-11 — in-group --accent-contrast consumers (ship-state lock)', () => {
  it('--text-on-accent is the token package alias of --accent-contrast (Button solid law)', () => {
    expect(css).toContain('--text-on-accent: var(--accent-contrast)');
  });

  it('no in-group consumer carries a hex fallback on --accent-contrast', () => {
    const offenders: string[] = [];
    for (const rel of IN_GROUP_FILES) {
      const src = readFileSync(join(SRC, rel), 'utf8');
      for (const m of src.matchAll(/var\(--accent-contrast\s*,[^)]*\)/g)) offenders.push(`${rel}: ${m[0]}`);
    }
    expect(offenders, `fallbacks on a now-defined token: ${offenders.join(' | ')}`).toEqual([]);
  });

  it('the in-group --accent-contrast use-census equals the shipped table (five raw uses)', () => {
    let uses = 0;
    for (const rel of IN_GROUP_FILES) {
      const src = readFileSync(join(SRC, rel), 'utf8');
      uses += (src.match(/var\(--accent-contrast\s*[,)]/g) ?? []).length;
    }
    expect(uses).toBe(5); // Button solid rides the alias, not the raw token
  });

  for (const site of IN_GROUP_SITES) {
    describe(`${site.file} ${site.selector}`, () => {
      const src = readFileSync(join(SRC, site.file), 'utf8');
      const block = accentRuleBlock(src, site.selector);
      const ink = classifyAccentInk(declaration(block, 'color'));
      const label = ink.kind === 'token' ? 'shipped token ink' : `${ink.kind} ${ink.hex}`;

      it(`background is the accent fill the contrast ink is designed for (${site.bgToken})`, () => {
        expect(declaration(block, 'background')).toMatch(new RegExp('^var\\(' + site.bgToken + '\\s*[,)]'));
      });

      for (const theme of THEMES) {
        it(`[${theme}] ${label} ≥ 4.5:1 on ${site.bgToken}`, () => {
          const fillHex = tokenHex(bodies[theme], site.bgToken);
          const inkHex = ink.kind === 'token' ? accentContrastHex! : ink.hex;
          expect(contrast(hexToRgb(inkHex), hexToRgb(fillHex))).toBeGreaterThanOrEqual(AA_TEXT);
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
