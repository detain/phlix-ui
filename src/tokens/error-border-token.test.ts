/**
 * S-design-029 (phlix-ui-design-041) — one `--error-border` token, and the
 * `--thumb-blue` coupling made theme-visible.
 *
 * Two halves, one finding.
 *
 * (1) THE ERROR BORDER. CU-076 cured the CSS feature floor by giving every
 * `color-mix()` site a static approximation inside an
 * `@supports not (color: color-mix(…))` block — the shape an engine that
 * cannot parse the function still applies. That cure shipped the SAME
 * approximation as a bare literal in each seat: `rgb(160, 71, 62)` in
 * `ui/Input.vue` and `auth/AuthField.vue`. One value, hand-copied, with no
 * name: it could not be re-tuned, could not be censused, and copies had already
 * appeared in `ui/Combobox.vue` and `ui/Select.vue` (outside this step's seats —
 * see the census note below). The acceptance's first clause is "both literal
 * error borders read `--error-border`", so the token layer now holds the value
 * ONCE and each seat reads `var(--error-border, rgb(160, 71, 62))` — the belt
 * idiom `--blur-{sm,md,lg}`, `--safe-area-*` and `--marquee-backdrop-filter`
 * already wear, so a bundle that never loads the token layer paints
 * byte-identical ink.
 *
 * (2) THE RATING BLUE. `ThumbRating.vue` declared `--thumb-blue` on its OWN
 * root (the amber theme set has no blue). `MediaCard.vue` then reaches into
 * that subtree with `.media-card__actions :deep(.thumb-rating__btn.is-blue)`
 * to restore the blue its own blanket white override had removed — and reads
 * `var(--thumb-blue)` from OUTSIDE. Custom properties inherit DOWNWARD, so
 * that read resolved only by the accident that ThumbRating writes the name on
 * an ANCESTOR of the element the card styles. The acceptance offers "defined in
 * the theme layer OR the :deep removed"; the `:deep` cannot go (a scoped style
 * must use it to override a child's glyph colour at all), so the name moved to
 * the repo token layer, where both readers resolve against `:root` instead of
 * against a private descendant scope.
 *
 * SCOPE DISCIPLINE: the census in (1) is over the two seats this step names.
 * `Combobox.vue` and `Select.vue` still hold the bare literal — the finding
 * lists four sites, the seat's Files line names two, and the other two files
 * belong to other design rows. Converting them here would edit outside the
 * lock; the token exists so those steps move onto a home instead of writing a
 * fresh literal. `OUT_OF_SEAT_LITERALS` pins the count, so a silent FIFTH copy
 * reddens this file by-name.
 *
 * Both tokens are deliberately repo-layer and NOT plugin-theme members:
 * `THEME_TOKEN_ALLOWLIST` is a 1:1 transcription of
 * `@phlix/tokens/src/css/colors.css` mirrored by the server's
 * `ThemeTokenAllowlist`, so declaring either here changes no colour contract
 * across repos. The last block pins that they stayed out.
 *
 * Source-level pins are the convicting shape (jsdom does not resolve scoped SFC
 * `<style>` — the probe note in FilterBar.test.ts, S-ui-design-21, and the
 * same-directory precedent in blur-ladder.test.ts). Every assertion binds a
 * SPECIFIC selector or declaration, and the detector arms carry anti-vacuity
 * plants so a silently-narrowed regex cannot pass the census by matching
 * nothing.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readBuiltCss } from '../test/builtCss';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '..');

/** tv.css with its comment blocks removed: the rationale prose in this file
 *  names the literals, and a naive regex would read a comment as a
 *  declaration. */
const tvCss = readFileSync(join(here, 'tv.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The two tokens as the finding describes them, at the value each belt
 *  carries. A seat whose belt disagrees with its token is a retired-palette
 *  ghost (S-design-023) — these pairs are what both halves must agree on. */
const TOKENS: Readonly<Record<string, string>> = {
  '--error-border': 'rgb(160, 71, 62)',
  '--thumb-blue': '#3b82f6',
};

/** The seats this step's Files line names for the error-border half. */
const ERROR_BORDER_SEATS = ['../components/ui/Input.vue', '../components/auth/AuthField.vue'];

/** The two readers of the rating blue: the owner of the state, and the card
 *  that reaches into it. */
const THUMB_SEAT = '../components/ThumbRating.vue';
const COUPLING_SEAT = '../components/MediaCard.vue';

/** Files still holding a bare error-border literal, measured at this commit.
 *  Outside the seat's lock; the count is pinned so NEW copies cannot creep in
 *  unnoticed while the seat's own two files go token-clean. */
const OUT_OF_SEAT_LITERALS: Readonly<Record<string, number>> = {
  'components/ui/Combobox.vue': 1,
  'components/ui/Select.vue': 1,
};

/** The hand-copied shape: a `border-color` writing the literal DIRECTLY.
 *  `border-color: var(--error-border, rgb(160, 71, 62))` is NOT this — the
 *  literal there is a belt inside var(), which is the idiom this step ships. */
const HAND_COPIED_BORDER = /border-color:\s*rgb\(\s*160\s*,\s*71\s*,\s*62\s*\)/;

/** Escape a CSS value for use inside a RegExp. */
function rx(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Concatenated `<style>` text of an SFC, comments stripped. */
function styleText(rel: string): string {
  const src = readFileSync(join(here, rel), 'utf8');
  const style = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  return style.replace(/\/\*[\s\S]*?\*\//g, '');
}

/** The bodies of every `@supports not (color: color-mix(…))` block in an SFC's
 *  style text — brace-walked, because the block wraps rules and a non-greedy
 *  regex truncates at the first inner `}`. */
function colorMixFloorBlocks(style: string): string[] {
  const bodies: string[] = [];
  const opener = '@supports not (color: color-mix';
  let from = 0;
  for (;;) {
    const at = style.indexOf(opener, from);
    if (at === -1) break;
    const bodyStart = style.indexOf('{', at) + 1;
    let depth = 1;
    let i = bodyStart;
    while (i < style.length && depth > 0) {
      if (style[i] === '{') depth++;
      else if (style[i] === '}') depth--;
      i++;
    }
    bodies.push(style.slice(bodyStart, i - 1));
    from = i;
  }
  return bodies;
}

function isDirectory(p: string): boolean {
  try {
    readdirSync(p);
    return true;
  } catch {
    return false;
  }
}

/** Every shipped stylesheet-bearing source under `dir` (`.vue`/`.css`), tests
 *  and `.d.ts` excluded, `node_modules` never entered. */
function walkSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules') continue;
    const full = join(dir, entry);
    if (isDirectory(full)) walkSources(full, out);
    else if (/\.(vue|css)$/.test(entry)) out.push(full);
  }
  return out;
}

describe('S-design-029 — the token layer declares both names once (ui-design-041)', () => {
  it.each(Object.entries(TOKENS))(':root declares %s at the value its belts carry', (token, value) => {
    const re = new RegExp(`:root\\s*\\{[^}]*${rx(token)}:\\s*${rx(value)}\\s*;`);
    expect(tvCss, `tv.css :root must declare ${token}: ${value}`).toMatch(re);
  });

  it('the detector convicts a planted disagreement and spares the real declaration', () => {
    // Anti-vacuity: the :root pin above must be able to fail. A widened
    // pattern that matched the name ANYWHERE would let a component-local
    // declaration pass as "the token layer owns it" — the exact fork this step
    // exists to prevent.
    const planted = tvCss.replace(/--error-border:\s*rgb\(160, 71, 62\)/, '--error-border: rgb(1, 2, 3)');
    expect(
      /:root\s*\{[^}]*--error-border:\s*rgb\(160, 71, 62\)\s*;/.test(planted),
      'a re-valued :root declaration must NOT satisfy the pin',
    ).toBe(false);
    // And the pin is not passing because the block vanished.
    expect(/:root\s*\{[^}]*--error-border:\s*rgb\(160, 71, 62\)\s*;/.test(tvCss)).toBe(true);
  });

  it('neither token is re-declared under [data-tv] (these are not a mode flag)', () => {
    // tv.css's own header law: sizing that must not leak to non-TV users is
    // scoped [data-tv]. A colour token is not sizing — collapsing the rating
    // blue on a 10-foot panel would be a silent palette fork.
    const arms = [...tvCss.matchAll(/\[data-tv\]\s*\{([^}]*)\}/g)].map((m) => m[1]).join('\n');
    for (const token of Object.keys(TOKENS)) {
      expect(arms, `${token} must not be re-declared in a [data-tv] arm`).not.toContain(`${token}:`);
    }
  });
});

describe('S-design-029 — both literal error borders read --error-border (acceptance, clause 1)', () => {
  it.each(ERROR_BORDER_SEATS)('%s writes its floor border through the token, belted', (rel) => {
    expect(styleText(rel)).toMatch(
      /border-color:\s*var\(\s*--error-border\s*,\s*rgb\(\s*160\s*,\s*71\s*,\s*62\s*\)\s*\)/,
    );
  });

  it('the token read sits INSIDE the @supports-not floor block, not beside it', () => {
    // CU-076's whole cure is the conditional block: an engine that cannot parse
    // color-mix() DROPS the modern declaration, so the floor value must live in
    // a block it can parse. Moving the token read out onto the base rule would
    // leave old engines with no error border at all.
    for (const rel of ERROR_BORDER_SEATS) {
      const blocks = colorMixFloorBlocks(styleText(rel));
      expect(blocks.length, `${rel} must still carry its @supports-not floor block`).toBeGreaterThan(0);
      expect(
        blocks.join('\n'),
        `${rel}: the --error-border read must be inside the floor block`,
      ).toMatch(/border-color:\s*var\(\s*--error-border\s*,/);
    }
  });

  it('zero hand-copied rgb(160, 71, 62) borders remain in the named seats', () => {
    const offenders: string[] = [];
    for (const rel of ERROR_BORDER_SEATS) {
      for (const m of styleText(rel).matchAll(new RegExp(HAND_COPIED_BORDER.source, 'g'))) {
        offenders.push(`${rel}: ${m[0]}`);
      }
    }
    expect(offenders, `hand-copied error borders: ${offenders.join(' | ')}`).toEqual([]);
  });

  it('the detector convicts the planted literal and spares the belt', () => {
    expect(HAND_COPIED_BORDER.test('border-color: rgb(160, 71, 62);')).toBe(true);
    expect(HAND_COPIED_BORDER.test('border-color:rgb(160,71,62);')).toBe(true);
    expect(HAND_COPIED_BORDER.test('border-color: var(--error-border, rgb(160, 71, 62));')).toBe(false);
    expect(HAND_COPIED_BORDER.test('color: rgb(160, 71, 62);')).toBe(false); // different property
  });

  it('the out-of-seat copies are counted, so a new one reddens here by-name', () => {
    // Combobox.vue / Select.vue keep their literals: outside this seat's lock.
    // The census is over shipped stylesheets, so an uncounted FIFTH copy —
    // including one in a file that never held it — fails here rather than
    // silently widening the split the finding names.
    const counts: Record<string, number> = {};
    for (const file of walkSources(SRC)) {
      const rel = file.slice(SRC.length + 1).split('\\').join('/');
      const n = (readFileSync(file, 'utf8').match(new RegExp(HAND_COPIED_BORDER.source, 'g')) ?? []).length;
      if (n > 0) counts[rel] = n;
    }
    expect(counts).toEqual(OUT_OF_SEAT_LITERALS);
    // Anti-vacuity: the two cured seats must still be legible to the corpus
    // reader, or an empty `counts` would pass for the wrong reason — they carry
    // the same digits inside their belts.
    const seatTexts = ERROR_BORDER_SEATS.map((rel) => readFileSync(join(here, rel), 'utf8')).join('\n');
    expect(seatTexts.match(/160,\s*71,\s*62/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  });
});

describe('S-design-029 — the rating blue is defined in the theme layer (acceptance, clause 2)', () => {
  it('ThumbRating no longer declares --thumb-blue on its own root', () => {
    // The local declaration IS the coupling: it is what made MediaCard's
    // outside read resolve, and only by inheritance downward.
    expect(styleText(THUMB_SEAT)).not.toMatch(/--thumb-blue\s*:/);
  });

  it('ThumbRating still paints the ±2 state, reading the token with its belt', () => {
    expect(styleText(THUMB_SEAT)).toMatch(
      /\.thumb-rating__btn\.is-blue\s*\{[^}]*color:\s*var\(\s*--thumb-blue\s*,\s*#3b82f6\s*\)/,
    );
  });

  it("MediaCard's cross-subtree :deep read names the SAME token and belt", () => {
    // Both readers now resolve against :root. The rule itself stays (a scoped
    // style cannot override a child's colour without :deep) — what ends is the
    // dependency on a child component's private property.
    expect(styleText(COUPLING_SEAT)).toMatch(
      /\.media-card__actions\s+:deep\(\.thumb-rating__btn\.is-blue\)\s*\{[^}]*color:\s*var\(\s*--thumb-blue\s*,\s*#3b82f6\s*\)/,
    );
  });

  it('the two belts agree with each other and with the token value', () => {
    // A belt that disagrees with its token is the S-design-023 ghost class:
    // whenever the token stops resolving, the retired ink paints silently.
    const belts = [THUMB_SEAT, COUPLING_SEAT].map((rel) => {
      const m = /var\(\s*--thumb-blue\s*,\s*([^)]+)\)/.exec(styleText(rel));
      expect(m, `${rel} must carry a --thumb-blue belt`).not.toBeNull();
      return m![1].trim();
    });
    expect(new Set(belts).size, 'the two seats must not carry different fallbacks').toBe(1);
    expect(belts[0].replace(/\s+/g, '')).toBe(TOKENS['--thumb-blue']);
  });

  it('the blanket white override the is-blue rule answers is untouched', () => {
    // Deleting it would make the coupling "resolved" by removing the reason it
    // exists — and would strip the card overlay of its legibility override.
    expect(styleText(COUPLING_SEAT)).toMatch(
      /\.media-card__actions\s+:deep\(\.thumb-rating__btn\)\s*\{[^}]*color:\s*#fff/,
    );
  });
});

describe('S-design-029 — both tokens ship, and neither joins the plugin-theme contract', () => {
  it('the built bundle consumers install declares both names', () => {
    const built = readBuiltCss('style.css');
    for (const token of Object.keys(TOKENS)) {
      // lightningcss rewrites rgb()/hex in its own normalised spelling, so the
      // pin is that the DECLARATION exists with a non-empty value rather than
      // byte equality with the source literal.
      const decl = new RegExp(`${rx(token)}:\\s*([^;}]+)`).exec(built);
      expect(decl, `dist/style.css must declare ${token}`).not.toBeNull();
      expect(decl![1].trim(), `${token} declared empty in the built bundle`).not.toBe('');
    }
  });

  it('the floor block survives minification and carries the token reads', () => {
    const built = readBuiltCss('style.css');
    // The @supports block is why CU-076 chose it over a duplicate declaration
    // pair: the minifier cannot collapse it away.
    expect(built).toMatch(/@supports not \(color:color-mix\(in srgb, red, blue\)\)/);
    // Both cured seats read the border token, and both blue readers survive.
    expect(built.match(/var\(--error-border/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(built.match(/var\(--thumb-blue/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  it('neither token is in the plugin-theme allowlist (a colour fork needs an owner, not a step)', () => {
    // THEME_TOKEN_ALLOWLIST is a 1:1 transcription of @phlix/tokens colors.css
    // (pinned by themeTokens.allowlist.test.ts and mirrored server-side). A
    // theme that could rewrite --error-border would set an invalid-field border
    // with no per-theme floor to match it, and --thumb-blue is not in the amber
    // set at all. Adding either is a cross-repo contract change.
    const allowlist = readFileSync(join(SRC, 'composables/themeTokens.ts'), 'utf8');
    const listBody = /THEME_TOKEN_ALLOWLIST\s*=\s*\[([\s\S]*?)\]\s*as const/.exec(allowlist);
    expect(listBody, 'THEME_TOKEN_ALLOWLIST must still be enumerable').not.toBeNull();
    for (const token of Object.keys(TOKENS)) {
      expect(listBody![1], `${token} must stay outside the plugin-theme allowlist`).not.toContain(token);
    }
    expect(listBody![1]).toContain('--error'); // the status family stays in
  });
});
