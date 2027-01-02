/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALBUM_GRID_GEOMETRY,
  ALBUM_GROUP_HEADER_HEIGHT,
  ALBUM_GROUP_SEPARATOR,
  BACKDROP_ROW_NARROW_POSTER_WIDTH,
  COL_GAP,
  computeCardWidth,
  computeColumns,
  computeFixedRowHeight,
  computeGroupedBand,
  computePhotoBand,
  computeRowHeight,
  computeWindow,
  createLoadMoreLimiter,
  effectiveItemCount,
  fixedRowContentHeight,
  labelHeightForRootFontSize,
  BACKDROP_ROW_HEIGHT,
  BACKDROP_ROW_POSTER_WIDTH,
  LABEL_HEIGHT,
  PHOTO_FALLBACK_VIEWPORT,
  PHOTO_GRID_GEOMETRY,
  LABEL_HEIGHT_FIXED_PX,
  LABEL_HEIGHT_TEXT_PX,
  LIST_ROW_HEIGHT,
  LIST_ROW_POSTER_WIDTH,
  POSTER_RATIO,
  REM_BASIS_PX,
  restoreIndexForWindow,
  ROW_GAP,
  shouldLoadMore,
  TABLE_COLUMNS,
  TABLE_ROW_HEIGHT,
  TABLE_ROW_POSTER_WIDTH,
  TABLE_ROW_TEMPLATE_COLUMNS,
  visibleEndIndexForWindow,
} from './virtual-grid';

const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Every `<style>` block of an SFC, or the whole file for a plain stylesheet. */
function styleSheetsOf(source: string, file: string): string[] {
  const sheets = file.endsWith('.css')
    ? [source]
    : [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  // Comments out: several rules carry explanatory comments that quote the very
  // tokens/values they deliberately do not use.
  return sheets.map((s) => s.replace(/\/\*[\s\S]*?\*\//g, ''));
}

/**
 * Every gap declaration that applies to the `.media-grid` CONTAINER itself, from
 * anywhere in a stylesheet — the base rule, a `@media` arm, a `:deep()` override.
 *
 * S69 review r2, finding 3: the first version of this guard matched
 * `/\n\.media-grid \{([^}]*)\}/`, anchored on a newline plus zero indentation, so it
 * could only ever see the top-level rule. An indented `@media`-arm override (the very
 * pattern this step just established for row renderers) or a host `:deep(.media-grid)`
 * rule evaded it completely while desyncing the windowing math.
 *
 * Matches the INNERMOST `selector { … }` rules (a body containing `{` is skipped, so
 * an `@media` wrapper is never mistaken for a selector) and keeps only those whose
 * selector list has a part ENDING in `.media-grid` / `.media-grid--modifier`, i.e.
 * the container and not a descendant of it. `.media-grid-root` / `-sizer` are
 * different blocks and correctly excluded (single dash, not a BEM modifier).
 */
function mediaGridGapDeclarations(
  source: string,
  file = 'x.vue',
): { selector: string; property: string; value: string }[] {
  const out: { selector: string; property: string; value: string }[] = [];
  for (const sheet of styleSheetsOf(source, file)) {
    for (const rule of sheet.matchAll(/([^{}@;]+)\{([^{}]*)\}/g)) {
      const selector = rule[1].trim().replace(/\s+/g, ' ');
      const targetsContainer = selector.split(',').some((part) =>
        // unwrap Vue's :deep()/::v-deep()/:global()/::slotted() so the inner
        // selector is judged, then require the part to END at .media-grid
        /\.media-grid(?:--[\w-]+)?(?::{1,2}[\w-]+(?:\([^)]*\))?)*$/.test(
          part.replace(/:{1,2}(?:deep|v-deep|global|slotted)\(([^)]*)\)/g, '$1').trim(),
        ),
      );
      if (!targetsContainer) continue;
      for (const decl of rule[2].matchAll(/(?:^|[;{])\s*(gap|row-gap|column-gap)\s*:\s*([^;}]+)/g)) {
        out.push({ selector, property: decl[1], value: decl[2].trim() });
      }
    }
  }
  return out;
}

/**
 * S69 review, finding 7 — the ONE input that can change a fixed renderer's row
 * pitch. `ROW_GAP`/`COL_GAP` have to be absolute px (the windowing math runs before
 * layout exists), so `.media-grid`'s stylesheet has to agree with them rather than
 * the reverse. It used to declare `var(--space-6) var(--space-5)` = `1.5rem 1.25rem`,
 * so any root font-size other than 16px gave a real gap the math did not know about —
 * a per-row error that accumulates through `padTop`/`totalHeight` (~1200px over 200
 * rows at a 20px root) and is worst for the pinned-row renderers, whose whole row
 * height is constants. This reads the declaration back so the pair cannot drift again.
 */
describe('virtual-grid — the gap constants match MediaGrid’s stylesheet', () => {
  const mediaGridSfc = readFileSync(join(SRC_DIR, 'components/MediaGrid.vue'), 'utf8');

  it('declares the row/column gap as the SAME px the windowing math assumes', () => {
    const decls = mediaGridGapDeclarations(mediaGridSfc, 'MediaGrid.vue');
    expect(decls, 'could not find a .media-grid gap declaration in MediaGrid.vue').toHaveLength(1);
    expect(decls[0].property).toBe('gap');
    expect(decls[0].value).toBe(`${ROW_GAP}px ${COL_GAP}px`);
  });

  /**
   * The broadened half of the guard (S69 review r2, finding 3). A gap override does
   * not have to live in MediaGrid.vue's base rule to desync the windowing math — an
   * `@media` arm in the same file, or a `:deep(.media-grid)` rule in ANY component
   * that hosts a grid, does it just as well. So the whole of `src/` is swept, and
   * every declaration that reaches the container has to be the pinned px pair.
   */
  it('has no OTHER .media-grid gap anywhere in src/ — no @media arm, no :deep() override', () => {
    const files = readdirSync(SRC_DIR, { recursive: true, encoding: 'utf8' }).filter(
      (f) => (f.endsWith('.vue') || f.endsWith('.css')) && !f.endsWith('.d.ts'),
    );
    const found = files.flatMap((f) =>
      mediaGridGapDeclarations(readFileSync(join(SRC_DIR, f), 'utf8'), f).map((d) => ({
        ...d,
        file: f,
      })),
    );
    expect(found.length, 'expected at least MediaGrid.vue’s own declaration').toBeGreaterThan(0);
    for (const d of found) {
      const expected =
        d.property === 'gap'
          ? `${ROW_GAP}px ${COL_GAP}px`
          : `${d.property === 'row-gap' ? ROW_GAP : COL_GAP}px`;
      expect(
        d.value,
        `${d.file} declares \`${d.property}: ${d.value}\` for \`${d.selector}\`, which the ` +
          'windowing math does not know about — it assumes ROW_GAP/COL_GAP',
      ).toBe(expected);
      // --space-6 / --space-5 are 1.5rem / 1.25rem: correct spacing tokens, wrong tool
      // for a value a pure arithmetic module has to know as a number.
      expect(d.value).not.toContain('var(--space-');
    }
  });

  /**
   * The extractor is the guard, so it gets its own tests — otherwise "no override
   * found" is indistinguishable from "cannot see overrides", which is exactly how the
   * narrow version passed while an `@media` arm could slip through. S70 copies this
   * pattern, so the holes have to be closed here.
   */
  describe('the extractor itself', () => {
    const pinned = `<style scoped>\n.media-grid {\n  gap: ${ROW_GAP}px ${COL_GAP}px;\n}\n</style>`;

    it('sees a gap override hidden inside a @media arm', () => {
      const withArm = `${pinned.replace('</style>', '')}
@media (max-width: 720px) {
  .media-grid {
    gap: 30px 25px;
  }
}
</style>`;
      const values = mediaGridGapDeclarations(withArm).map((d) => d.value);
      expect(values, 'an indented @media-arm override must not evade the guard').toContain(
        '30px 25px',
      );
      expect(values).toHaveLength(2);
    });

    it('sees a host `:deep(.media-grid)` override and a single-axis one', () => {
      const host = `<style scoped>
.library :deep(.media-grid) {
  row-gap: 40px;
}
.wrap :deep(.media-grid--skeleton) { column-gap: 8px; }
</style>`;
      expect(mediaGridGapDeclarations(host)).toEqual([
        { selector: '.library :deep(.media-grid)', property: 'row-gap', value: '40px' },
        { selector: '.wrap :deep(.media-grid--skeleton)', property: 'column-gap', value: '8px' },
      ]);
    });

    it('ignores gaps that are NOT on the grid container', () => {
      const noise = `<style scoped>
/* a comment quoting gap: 99px 99px must not count */
.media-grid-root { gap: 1px; }
.media-grid-sizer { gap: 2px; }
.media-grid .media-grid-empty { gap: 3px; }
.media-grid > .cell { gap: 4px; }
.media-grid { width: 100%; }
</style>`;
      expect(mediaGridGapDeclarations(noise)).toEqual([]);
    });

    it('reads only <style> blocks, so prose and script strings cannot trip it', () => {
      const sfc = `<script setup lang="ts">
// \`.media-grid { gap: 99px 99px }\` in a comment is documentation, not CSS
const css = '.media-grid { gap: 77px 77px }';
</script>
${pinned}`;
      expect(mediaGridGapDeclarations(sfc).map((d) => d.value)).toEqual([
        `${ROW_GAP}px ${COL_GAP}px`,
      ]);
    });
  });
});

/**
 * The OTHER root-font-size input to `computeRowHeight` (S69 review r2, finding 2a).
 * The gap was fixed by pinning px in the stylesheet; the label block cannot be,
 * because it is text — pinning its height clips a viewer's larger type and pinning
 * its font sizes opts card captions out of font scaling. So the caption stays
 * rem-valued and the MATH scales. These tests pin both halves: the scaling function,
 * and the four `MediaCard.vue` declarations LABEL_HEIGHT is derived from (the same
 * stylesheet-readback style as the gap guard above, so a caption restyle cannot
 * silently invalidate the constant).
 */
describe('virtual-grid — labelHeightForRootFontSize', () => {
  it('is exactly LABEL_HEIGHT at the 16px root the constant was derived at', () => {
    expect(labelHeightForRootFontSize(REM_BASIS_PX)).toBe(LABEL_HEIGHT);
  });

  it('scales the rem-derived part and leaves the one px part alone', () => {
    // (56 - 2) * 20/16 + 2 = 69.5 — the caption is really ~64.6px at a 20px root, so
    // the ~4px of slack the constant carries at 16px stays proportional.
    expect(labelHeightForRootFontSize(20)).toBeCloseTo(
      (LABEL_HEIGHT - LABEL_HEIGHT_FIXED_PX) * (20 / REM_BASIS_PX) + LABEL_HEIGHT_FIXED_PX,
      6,
    );
    expect(labelHeightForRootFontSize(20)).toBeCloseTo(69.5, 6);
    // and it is strictly monotonic, so a bigger root can never reserve LESS
    expect(labelHeightForRootFontSize(12)).toBeLessThan(LABEL_HEIGHT);
    expect(labelHeightForRootFontSize(24)).toBeGreaterThan(LABEL_HEIGHT);
  });

  it('falls back to LABEL_HEIGHT for the values jsdom/SSR actually produce', () => {
    // jsdom reports the root font size as "medium" → NaN; SSR has no CSSOM at all.
    expect(labelHeightForRootFontSize(Number.NaN)).toBe(LABEL_HEIGHT);
    expect(labelHeightForRootFontSize(0)).toBe(LABEL_HEIGHT);
    expect(labelHeightForRootFontSize(-16)).toBe(LABEL_HEIGHT);
    expect(labelHeightForRootFontSize(Number.POSITIVE_INFINITY)).toBe(LABEL_HEIGHT);
    expect(labelHeightForRootFontSize(null)).toBe(LABEL_HEIGHT);
    expect(labelHeightForRootFontSize(undefined)).toBe(LABEL_HEIGHT);
  });

  it('still matches the MediaCard caption rules LABEL_HEIGHT is derived from', () => {
    const card = readFileSync(join(SRC_DIR, 'components/MediaCard.vue'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '');
    const ruleOf = (selector: string): string =>
      new RegExp(`\\.media-card__${selector} \\{([^}]*)\\}`).exec(card)?.[1] ?? '';
    const caption = ruleOf('caption');
    const title = ruleOf('caption-title');
    const sub = ruleOf('caption-sub');
    // 0.75rem top padding + (0.9375rem x 1.3) + (0.75rem x 1.55) + 2px = 52.1px at a
    // 16px root, which is what the 56 (and the rem/px split) is derived from. Change
    // any of these four and LABEL_HEIGHT / LABEL_HEIGHT_FIXED_PX must be re-derived.
    expect(caption, 'the caption block must still be two single lines').toContain(
      'padding: var(--space-3) var(--space-1) 0;',
    );
    expect(title).toContain('font-size: var(--text-base);');
    expect(title).toContain('line-height: var(--leading-snug);');
    expect(sub).toContain('font-size: var(--text-xs);');
    expect(sub).toContain(`margin-top: ${LABEL_HEIGHT_FIXED_PX}px;`);
    // …and nothing in there may be px-valued except that margin, or the rem/px split
    // labelHeightForRootFontSize() applies would be wrong.
    expect(`${caption}${title}`).not.toMatch(/\d+px/);
  });
});

/**
 * phlix-ui-design-006 — the `[data-tv]` TYPE RAMP is a second axis under the
 * caption's height. `src/tokens/tv.css` re-declares every `--text-*` token as
 * `calc(<literal> * var(--tv-type-scale))` (phlix-ui-shell-030), so a TV caption's
 * TEXT grows 1.3× at a perfectly ordinary 16px root — invisible to the root
 * scaling above, which only knows the root font size. Measured against the real
 * ramp, the flat `LABEL_HEIGHT` under-reserved 7.53px/row (real caption 63.53px),
 * accumulating through `padTop`/`totalHeight` exactly like the gap once did.
 *
 * The fix splits the rem half of `LABEL_HEIGHT` so only the TEXT lines
 * ({@link LABEL_HEIGHT_TEXT_PX}: title 19.5 + sub 18.6 at the 16px basis) ride the
 * ramp; the `--space-3` padding and the px margin do not, because `[data-tv]`
 * scales neither. EVERY number below is READ from disk, not remembered — the
 * scale factor from `tv.css`, the ramp literals from its `calc()` forms, the
 * leading ratios and `--space-3` from the @phlix/tokens package — so a restyle or
 * a re-tuned scale moves the expectation with it and a stale reserve reddens the
 * geometry assertion instead of rotting silently.
 */
const requirePkg = createRequire(import.meta.url);
function resolveTokenCss(name: string): string {
  try {
    return requirePkg.resolve(`@phlix/tokens/css/${name}`);
  } catch {
    return join(dirname(requirePkg.resolve('@phlix/tokens/package.json')), 'src/css', name);
  }
}

describe('virtual-grid — the [data-tv] type ramp feeds the label reserve (phlix-ui-design-006)', () => {
  const tvCss = readFileSync(join(SRC_DIR, 'tokens/tv.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  const pkgTypography = readFileSync(resolveTokenCss('typography.css'), 'utf8');
  const pkgSpacing = readFileSync(resolveTokenCss('spacing.css'), 'utf8');

  const decl = (source: string, token: string): string =>
    new RegExp(`${token}:\\s*([^;]+);`).exec(source)?.[1].trim() ?? '';

  // tv.css writes the ramp as `calc(0.9375rem * var(--tv-type-scale))`, so pull
  // the rem literal out of whatever form the declaration is in.
  const remLiteral = (source: string, token: string): number => {
    const value = decl(source, token);
    const m = /([0-9]*\.?[0-9]+)rem/.exec(value);
    return Number.parseFloat(m ? m[1] : value);
  };

  // The scale factor as it STANDS in tv.css today — never hardcoded from memory.
  const tvScale = Number.parseFloat(decl(tvCss, '--tv-type-scale'));
  // The ramp literals mirrored inside tv.css's own calc() forms.
  const textBaseRem = remLiteral(tvCss, '--text-base');
  const textXsRem = remLiteral(tvCss, '--text-xs');
  // Unitless line-height ratios: the package owns them and tv.css deliberately
  // does NOT override them (overriding would stack a second factor).
  const leadingSnug = Number.parseFloat(decl(pkgTypography, '--leading-snug'));
  const leadingNormal = Number.parseFloat(decl(pkgTypography, '--leading-normal'));
  const space3Rem = remLiteral(pkgSpacing, '--space-3');

  it('reads a real ramp from tv.css (the guard has something to guard)', () => {
    expect(Number.isFinite(tvScale) && tvScale > 1).toBe(true);
    expect(textBaseRem).toBeGreaterThan(0);
    expect(textXsRem).toBeGreaterThan(0);
  });

  it('LABEL_HEIGHT_TEXT_PX is still the caption’s two text lines at the 16px basis', () => {
    // title: --text-base × --leading-snug; sub: --text-xs × --leading-normal
    // (the sub line inherits --leading-normal — MediaCard sets no line-height).
    const measured =
      textBaseRem * REM_BASIS_PX * leadingSnug + textXsRem * REM_BASIS_PX * leadingNormal;
    expect(LABEL_HEIGHT_TEXT_PX).toBeCloseTo(measured, 6);
  });

  it('scale 1 is byte-identical to the root-only arithmetic (non-TV zero-regression)', () => {
    for (const root of [12, 16, 20, 32]) {
      expect(labelHeightForRootFontSize(root, 1)).toBe(labelHeightForRootFontSize(root));
      expect(labelHeightForRootFontSize(root, undefined)).toBe(labelHeightForRootFontSize(root));
      expect(labelHeightForRootFontSize(root, Number.NaN)).toBe(labelHeightForRootFontSize(root));
      expect(labelHeightForRootFontSize(root, 0)).toBe(labelHeightForRootFontSize(root));
    }
  });

  it('at the TV ramp the reserve covers the measured caption — no ~7px/row deficit', () => {
    // The REAL caption height under [data-tv] at the default root: padding
    // (--space-3, unscaled) + title × tv scale + sub × tv scale + the 2px margin.
    const measuredTvCaption =
      space3Rem * REM_BASIS_PX +
      textBaseRem * REM_BASIS_PX * tvScale * leadingSnug +
      textXsRem * REM_BASIS_PX * tvScale * leadingNormal +
      LABEL_HEIGHT_FIXED_PX;
    const reserve = labelHeightForRootFontSize(REM_BASIS_PX, tvScale);

    // The defect this step retired: the flat constant UNDER-reserved, in the
    // unsafe direction. Asserting it stays red keeps the guard honest — if the
    // ramp ever dropped below the slack the flat number carries, this half
    // would (correctly) stop applying and the pin above is the live one.
    expect(LABEL_HEIGHT).toBeLessThan(measuredTvCaption);

    expect(
      reserve,
      `reserve ${reserve} vs measured TV caption ${measuredTvCaption}: the grid would ` +
        'under-reserve every row and accumulate the error through padTop/totalHeight',
    ).toBeGreaterThanOrEqual(measuredTvCaption);
    // …and it stays an over-reserve, not a razor clamp: slack, in the safe direction.
    expect(reserve - measuredTvCaption).toBeGreaterThan(0);
  });

  it('the ramp composes multiplicatively with the root axis, never once-corrected', () => {
    // A 20px root AND data-tv: both factors reach the text lines; the padding
    // rides the root only. Monotonic in k, so a bigger ramp can never reserve less.
    expect(labelHeightForRootFontSize(20, tvScale)).toBeGreaterThan(
      labelHeightForRootFontSize(20, 1),
    );
    expect(labelHeightForRootFontSize(16, tvScale)).toBeGreaterThan(
      labelHeightForRootFontSize(16, 1),
    );
    // The text part scales by BOTH; the density part by the root alone.
    const text = LABEL_HEIGHT_TEXT_PX;
    const density = LABEL_HEIGHT - LABEL_HEIGHT_FIXED_PX - text;
    expect(labelHeightForRootFontSize(20, tvScale)).toBeCloseTo(
      (density + text * tvScale) * (20 / REM_BASIS_PX) + LABEL_HEIGHT_FIXED_PX,
      6,
    );
  });
});

describe('virtual-grid — computeColumns', () => {
  it('mirrors CSS auto-fill: floor((width + gap) / (cardSize + gap))', () => {
    // (1000 + 20) / (180 + 20) = 5.1 → 5 columns
    expect(computeColumns(1000, 180, 20)).toBe(5);
    // (1280 + 20) / (200 + 20) = 5.9 → 5 columns
    expect(computeColumns(1280, 200, 20)).toBe(5);
    // exactly fits 6 tracks
    expect(computeColumns(1340, 200, 20)).toBe(6);
  });

  it('never returns fewer than one column even for tiny / zero widths', () => {
    expect(computeColumns(100, 180, 20)).toBe(1);
    expect(computeColumns(0, 180, 20)).toBe(1);
    expect(computeColumns(-50, 180, 20)).toBe(1);
    expect(computeColumns(1000, 0, 20)).toBe(1);
  });

  it('defaults the gap to COL_GAP', () => {
    expect(computeColumns(1000, 180)).toBe(computeColumns(1000, 180, COL_GAP));
  });
});

describe('virtual-grid — computeCardWidth', () => {
  it('divides the remaining width after inter-card gaps', () => {
    // (1000 - 20*4) / 5 = 184
    expect(computeCardWidth(1000, 5, 20)).toBe(184);
    // single column = full width
    expect(computeCardWidth(800, 1, 20)).toBe(800);
  });

  it('returns 0 for degenerate inputs', () => {
    expect(computeCardWidth(1000, 0, 20)).toBe(0);
    expect(computeCardWidth(0, 5, 20)).toBe(0);
  });
});

describe('virtual-grid — computeRowHeight', () => {
  it('is poster (2:3) + label block + row gap', () => {
    // 184 * 1.5 + 56 + 24 = 356
    expect(computeRowHeight(184, LABEL_HEIGHT, ROW_GAP)).toBe(184 * 1.5 + LABEL_HEIGHT + ROW_GAP);
    expect(computeRowHeight(184)).toBe(356);
  });

  it('returns 0 for a zero-width card', () => {
    expect(computeRowHeight(0)).toBe(0);
  });
});

// S68 — the list renderer's rows are a FIXED height, so the 2:3 poster ratio must
// NOT be applied to the (full-width) row. These guard exactly that.
describe('virtual-grid — computeFixedRowHeight (S68 non-poster rows)', () => {
  it('is the row content height plus the row gap beneath it', () => {
    expect(computeFixedRowHeight(180)).toBe(204);
    expect(computeFixedRowHeight(180)).toBe(180 + ROW_GAP);
  });

  /**
   * The gap is a single constant, added here and removed by
   * `fixedRowContentHeight()` (which is what MediaGrid uses for BOTH its
   * `grid-auto-rows` track height and its placeholder cells). It is deliberately
   * NOT a parameter: `.media-grid`'s CSS gap is fixed, so a caller-supplied gap
   * could only ever disagree with the layout — a correct row height with
   * mis-sized cells (S68 review, LOW-5).
   */
  it('round-trips exactly with fixedRowContentHeight (one gap, one place)', () => {
    for (const content of [1, 60, 180, LIST_ROW_HEIGHT, 999]) {
      expect(fixedRowContentHeight(computeFixedRowHeight(content))).toBe(content);
    }
    expect(fixedRowContentHeight(204)).toBe(180);
    expect(fixedRowContentHeight(204)).toBe(204 - ROW_GAP);
    // never negative, so a nonsense row height can't produce a negative cell
    expect(fixedRowContentHeight(0)).toBe(0);
    expect(fixedRowContentHeight(10)).toBe(0);
  });

  it('returns 0 for a zero/negative content height', () => {
    expect(computeFixedRowHeight(0)).toBe(0);
    expect(computeFixedRowHeight(-40)).toBe(0);
  });

  it('does NOT scale with the row width, unlike computeRowHeight', () => {
    // A one-column list row IS the container width (computeCardWidth(W, 1)).
    const rowWidth = computeCardWidth(1400, 1, COL_GAP); // 1400
    const posterDerived = computeRowHeight(rowWidth); // 1400 * 1.5 + 56 + 24
    const listRow = computeFixedRowHeight(LIST_ROW_HEIGHT);
    expect(posterDerived).toBe(1400 * POSTER_RATIO + LABEL_HEIGHT + ROW_GAP);
    expect(listRow).toBe(LIST_ROW_HEIGHT + ROW_GAP);
    // the whole point: the poster formula would reserve a ~10x too tall row
    expect(posterDerived).toBeGreaterThan(listRow * 10);
  });

  it('derives LIST_ROW_HEIGHT from the FIXED poster column width, not the row width', () => {
    expect(LIST_ROW_POSTER_WIDTH).toBeGreaterThan(0);
    expect(LIST_ROW_HEIGHT).toBe(LIST_ROW_POSTER_WIDTH * POSTER_RATIO);
    // stays constant however wide the viewport gets
    expect(computeFixedRowHeight(LIST_ROW_HEIGHT)).toBe(
      computeFixedRowHeight(LIST_ROW_POSTER_WIDTH * POSTER_RATIO),
    );
  });

  it('windows a one-column list correctly (row index == item index)', () => {
    const rowHeight = computeFixedRowHeight(LIST_ROW_HEIGHT); // 204
    const r = computeWindow({
      scrollTop: 20 * rowHeight,
      viewportHeight: 768,
      rowHeight,
      columns: 1,
      itemCount: 5000,
      overscan: 2,
    });
    expect(r.rowCount).toBe(5000);
    expect(r.totalHeight).toBe(5000 * rowHeight);
    // firstVisible = 20 → startRow 18; visibleRows = ceil(768/204)+1 = 5
    expect(r.startRow).toBe(18);
    expect(r.startIndex).toBe(18); // one column → index == row
    expect(r.endRow).toBe(20 + 5 + 2);
    expect(r.endIndex).toBe(27);
    expect(r.padTop).toBe(18 * rowHeight);
  });
});

// S69 — the backdrop hero strip is the SECOND fixed-height renderer. Same
// constraint as the list row, at a different size: the 2:3 ratio applies to the
// strip's FIXED poster column, never to the full-width row.
describe('virtual-grid — backdrop hero strip geometry (S69)', () => {
  it('derives BACKDROP_ROW_HEIGHT from the FIXED poster column width', () => {
    expect(BACKDROP_ROW_POSTER_WIDTH).toBe(200);
    expect(BACKDROP_ROW_HEIGHT).toBe(BACKDROP_ROW_POSTER_WIDTH * POSTER_RATIO);
    expect(BACKDROP_ROW_HEIGHT).toBe(300);
  });

  it('is a taller strip than a list row, but still nowhere near a full-width poster', () => {
    // The two fixed-height renderers must not accidentally collapse to one size…
    expect(BACKDROP_ROW_HEIGHT).toBeGreaterThan(LIST_ROW_HEIGHT);
    // …and the strip height must NOT be the poster formula applied to the row: at
    // a 1400px-wide one-column row that reserves ~2100px per item, so a 5000-item
    // library would size its sizer ~7x too tall and every padTop would be wrong.
    const posterDerived = computeRowHeight(computeCardWidth(1400, 1, COL_GAP));
    expect(posterDerived).toBeGreaterThan(computeFixedRowHeight(BACKDROP_ROW_HEIGHT) * 6);
  });

  it('feeds MediaGrid a row height of exactly the strip plus one row gap', () => {
    expect(computeFixedRowHeight(BACKDROP_ROW_HEIGHT)).toBe(BACKDROP_ROW_HEIGHT + ROW_GAP);
    expect(computeFixedRowHeight(BACKDROP_ROW_HEIGHT)).toBe(324);
    // the cell inside the pinned row track is the strip height again (no drift)
    expect(fixedRowContentHeight(computeFixedRowHeight(BACKDROP_ROW_HEIGHT))).toBe(
      BACKDROP_ROW_HEIGHT,
    );
  });

  /**
   * S69 review, finding 2. The narrow arm changes the poster TRACK only. If it ever
   * derived a second height from that width, the rendered row pitch would become
   * viewport-dependent while `MediaGrid` is still fed one constant — the exact
   * layout/windowing desync the fixed-height renderers exist to avoid.
   */
  it('narrows the poster column for small viewports WITHOUT changing the row height', () => {
    expect(BACKDROP_ROW_NARROW_POSTER_WIDTH).toBe(LIST_ROW_POSTER_WIDTH);
    expect(BACKDROP_ROW_NARROW_POSTER_WIDTH).toBeLessThan(BACKDROP_ROW_POSTER_WIDTH);
    // the strip height is NOT re-derived from the narrow width…
    expect(BACKDROP_ROW_HEIGHT).not.toBe(BACKDROP_ROW_NARROW_POSTER_WIDTH * POSTER_RATIO);
    // …so the number MediaGrid windows on is the same at every viewport
    expect(computeFixedRowHeight(BACKDROP_ROW_HEIGHT)).toBe(324);
  });

  it('windows a one-column backdrop list correctly (row index == item index)', () => {
    const rowHeight = computeFixedRowHeight(BACKDROP_ROW_HEIGHT); // 324
    const r = computeWindow({
      scrollTop: 10 * rowHeight,
      viewportHeight: 900,
      rowHeight,
      columns: 1,
      itemCount: 2000,
      overscan: 2,
    });
    expect(r.rowCount).toBe(2000);
    expect(r.totalHeight).toBe(2000 * 324); // 648000, NOT the poster-derived height
    // firstVisible = 10 → startRow 8; visibleRows = ceil(900/324)+1 = 4
    expect(r.startRow).toBe(8);
    expect(r.startIndex).toBe(8); // one column → index == row
    expect(r.endRow).toBe(10 + 4 + 2);
    expect(r.endIndex).toBe(16);
    expect(r.padTop).toBe(8 * 324);
  });
});

/**
 * S70 — the table/compact row is the THIRD fixed-height renderer, and the first
 * one whose COLUMN SET is also a shared contract (the header row in
 * `LibraryPage.vue` and every `MediaTableRow.vue` are two SEPARATE CSS grids, kept
 * aligned only by `TABLE_ROW_TEMPLATE_COLUMNS`).
 *
 * ⚠ EVERY NUMBER BELOW IS ASSERTED AS A LITERAL, deliberately. The consumers
 * (`MediaTableRow.test.ts`, `LibraryPage.test.ts`) all compare the rendered output
 * against these same exported constants, which is right for THEM — it proves the
 * DOM and the windowing math read one source — but it means none of them can
 * detect the constant itself changing value: the expectation moves with the
 * subject. Mutation-verified during S70: changing `TABLE_ROW_HEIGHT`'s value with
 * this block absent turned exactly ONE assertion in the whole suite red. This is
 * the block that pins the values.
 */
describe('virtual-grid — table/compact row geometry (S70)', () => {
  it('derives TABLE_ROW_HEIGHT from the FIXED poster column width, at a pinned value', () => {
    expect(TABLE_ROW_POSTER_WIDTH).toBe(120);
    expect(TABLE_ROW_HEIGHT).toBe(TABLE_ROW_POSTER_WIDTH * POSTER_RATIO);
    // The literal. Not `LIST_ROW_HEIGHT`, not `× POSTER_RATIO` — a value.
    expect(TABLE_ROW_HEIGHT).toBe(180);
  });

  it('is INTENTIONALLY the same height as a list row (not an accident to "fix")', () => {
    // 120px is the audited floor for a renderer that composes a full-action
    // MediaCard — the wrapped action rows need ~124px of overlay content box, and
    // `.media-card__poster` is `overflow: hidden`. See TABLE_ROW_POSTER_WIDTH.
    // The table view's density comes from its COLUMNS, not from a shorter row.
    expect(TABLE_ROW_POSTER_WIDTH).toBe(LIST_ROW_POSTER_WIDTH);
    expect(TABLE_ROW_HEIGHT).toBe(LIST_ROW_HEIGHT);
    // ...and it is still nowhere near the backdrop strip.
    expect(TABLE_ROW_HEIGHT).toBeLessThan(BACKDROP_ROW_HEIGHT);
  });

  it('feeds MediaGrid a row height of exactly the row plus one row gap', () => {
    expect(computeFixedRowHeight(TABLE_ROW_HEIGHT)).toBe(TABLE_ROW_HEIGHT + ROW_GAP);
    expect(computeFixedRowHeight(TABLE_ROW_HEIGHT)).toBe(204);
    // the cell inside the pinned row track is the row height again (no drift)
    expect(fixedRowContentHeight(computeFixedRowHeight(TABLE_ROW_HEIGHT))).toBe(TABLE_ROW_HEIGHT);
  });

  it('must NOT be the poster formula applied to the full-width row', () => {
    // A table row IS one full-width column, so `computeRowHeight()` would reserve
    // ~2100px per item at a 1400px viewport — a 5000-title sizer ~10x too tall.
    const posterDerived = computeRowHeight(computeCardWidth(1400, 1, COL_GAP));
    expect(posterDerived).toBeGreaterThan(computeFixedRowHeight(TABLE_ROW_HEIGHT) * 10);
  });

  it('declares the column set as a LITERAL contract — labels and tracks both', () => {
    // The header row and the body rows are two separate CSS grids; TABLE_COLUMNS is
    // the only thing keeping them aligned, so both halves are pinned here rather
    // than derived. A column added/removed/renamed/re-tracked fails this.
    expect(TABLE_COLUMNS.map((c) => c.label)).toEqual([
      'Poster',
      'Title',
      'Year',
      // 'Cert', not 'Rating': the column renders the parental certificate
      // (`item.rating`), never the per-user 1-10 `user_data.rating` score.
      'Cert',
      'Runtime',
      'Genres',
    ]);
    expect(TABLE_COLUMNS.map((c) => c.track)).toEqual([
      '120px',
      'minmax(0, 3fr)',
      '80px',
      '88px',
      '88px',
      'minmax(0, 2fr)',
    ]);
    expect(TABLE_COLUMNS).toHaveLength(6);
  });

  it('every column is NAMED — a bare columnheader announces nothing', () => {
    for (const col of TABLE_COLUMNS) {
      expect(col.label.trim().length, `column "${col.track}" has no label`).toBeGreaterThan(0);
      expect(col.track.trim().length).toBeGreaterThan(0);
    }
  });

  it('the poster column track is exactly the poster width the row renders', () => {
    // If these two ever disagree the composed MediaCard is scaled away from the
    // 2:3 arithmetic TABLE_ROW_HEIGHT is derived from, and the row stops being the
    // height MediaGrid windows on.
    expect(TABLE_COLUMNS[0].track).toBe(`${TABLE_ROW_POSTER_WIDTH}px`);
  });

  it('TABLE_ROW_TEMPLATE_COLUMNS is the joined tracks, as a literal string', () => {
    expect(TABLE_ROW_TEMPLATE_COLUMNS).toBe(TABLE_COLUMNS.map((c) => c.track).join(' '));
    expect(TABLE_ROW_TEMPLATE_COLUMNS).toBe(
      '120px minmax(0, 3fr) 80px 88px 88px minmax(0, 2fr)',
    );
  });

  it('windows a one-column table correctly (row index == item index)', () => {
    const rowHeight = computeFixedRowHeight(TABLE_ROW_HEIGHT); // 204
    const r = computeWindow({
      scrollTop: 30 * rowHeight,
      viewportHeight: 800,
      rowHeight,
      columns: 1,
      itemCount: 4000,
      overscan: 2,
    });
    expect(r.rowCount).toBe(4000);
    expect(r.totalHeight).toBe(4000 * 204); // 816000, NOT the poster-derived height
    // firstVisible = 30 → startRow 28; visibleRows = ceil(800/204)+1 = 5
    expect(r.startRow).toBe(28);
    expect(r.startIndex).toBe(28); // one column → index == row
    expect(r.endRow).toBe(30 + 5 + 2);
    expect(r.endIndex).toBe(37);
    expect(r.padTop).toBe(28 * 204);
    // the point of virtualizing this view: 4000 titles, 9 rows in the DOM
    expect(r.endIndex - r.startIndex).toBe(9);
  });
});

describe('virtual-grid — computeWindow', () => {
  const base = {
    viewportHeight: 768,
    rowHeight: 356,
    columns: 5,
    overscan: 2,
  };

  it('windows only the visible rows (plus overscan) at the top of a huge list', () => {
    const r = computeWindow({ ...base, scrollTop: 0, itemCount: 5000 });
    // 5000 items / 5 cols = 1000 rows; total height = 1000 * 356
    expect(r.rowCount).toBe(1000);
    expect(r.totalHeight).toBe(1000 * 356);
    // firstVisible = 0; visibleRows = ceil(768/356)+1 = 4; +overscan 2 = rows [0,6)
    expect(r.startRow).toBe(0);
    expect(r.endRow).toBe(6);
    expect(r.startIndex).toBe(0);
    expect(r.endIndex).toBe(30); // 6 rows * 5 cols
    expect(r.padTop).toBe(0);
    // the key invariant: a tiny window regardless of item count
    expect(r.endIndex - r.startIndex).toBeLessThanOrEqual(30);
  });

  it('slides the window and offsets padTop when scrolled into the middle', () => {
    // scroll 100 rows down: scrollTop = 100 * 356 = 35600
    const r = computeWindow({ ...base, scrollTop: 100 * 356, itemCount: 5000 });
    // firstVisible = 100; startRow = 98 (overscan), endRow = 100 + 4 + 2 = 106
    expect(r.startRow).toBe(98);
    expect(r.endRow).toBe(106);
    expect(r.startIndex).toBe(98 * 5);
    expect(r.endIndex).toBe(106 * 5);
    expect(r.padTop).toBe(98 * 356);
    // still a constant-size window
    expect(r.endIndex - r.startIndex).toBe(8 * 5);
  });

  it('clamps the window to the last row near the end of the list', () => {
    // scroll to the very bottom
    const r = computeWindow({ ...base, scrollTop: 999 * 356, itemCount: 5000 });
    expect(r.endRow).toBe(1000); // never past rowCount
    expect(r.endIndex).toBe(5000); // never past itemCount
  });

  it('handles a partial final row (itemCount not divisible by columns)', () => {
    const r = computeWindow({ ...base, scrollTop: 1_000_000, itemCount: 5002 });
    expect(r.rowCount).toBe(Math.ceil(5002 / 5)); // 1001 rows
    expect(r.endIndex).toBe(5002); // clamped to itemCount, not 1001*5
  });

  it('returns the whole set as a no-op window when rowHeight is unknown (0)', () => {
    const r = computeWindow({ ...base, rowHeight: 0, scrollTop: 0, itemCount: 40 });
    expect(r.startIndex).toBe(0);
    expect(r.endIndex).toBe(40);
    expect(r.padTop).toBe(0);
    expect(r.totalHeight).toBe(0);
  });

  it('handles an empty list', () => {
    const r = computeWindow({ ...base, scrollTop: 0, itemCount: 0 });
    expect(r.rowCount).toBe(0);
    expect(r.startIndex).toBe(0);
    expect(r.endIndex).toBe(0);
    expect(r.totalHeight).toBe(0);
  });

  it('treats columns < 1 as a single column', () => {
    const r = computeWindow({ ...base, columns: 0, scrollTop: 0, itemCount: 10 });
    expect(r.rowCount).toBe(10); // 10 items, 1 col
  });
});

/**
 * phlix-ui__design::S-design-005 (ui-design-005) — the restore-to-last-visible
 * seam. `computeWindow` unmounts every row outside the band, so the component
 * needs a DOM-free verdict on where focus must go when the row holding it is
 * destroyed. This is that verdict; the wiring lives in `MediaGrid.vue`.
 */
describe('virtual-grid — restoreIndexForWindow (phlix-ui__design::S-design-005)', () => {
  it('returns null for a grid that does not hold focus', () => {
    expect(restoreIndexForWindow({ focusIndex: null, startIndex: 15, endIndex: 50 })).toBeNull();
  });

  it('returns null for a non-finite index instead of inventing a landing', () => {
    expect(restoreIndexForWindow({ focusIndex: Number.NaN, startIndex: 0, endIndex: 30 })).toBeNull();
  });

  it('returns null for an empty band — nothing is rendered to restore into', () => {
    expect(restoreIndexForWindow({ focusIndex: 4, startIndex: 10, endIndex: 10 })).toBeNull();
    expect(restoreIndexForWindow({ focusIndex: 4, startIndex: 10, endIndex: 7 })).toBeNull();
  });

  it('leaves the index alone when the band still contains it (the row survived)', () => {
    expect(restoreIndexForWindow({ focusIndex: 15, startIndex: 15, endIndex: 50 })).toBe(15);
    expect(restoreIndexForWindow({ focusIndex: 49, startIndex: 15, endIndex: 50 })).toBe(49);
    expect(restoreIndexForWindow({ focusIndex: 32, startIndex: 15, endIndex: 50 })).toBe(32);
  });

  it('lands on the band start when focus scrolled out ABOVE the window', () => {
    // The A-Z rail jumped far above the focused card.
    expect(restoreIndexForWindow({ focusIndex: 3, startIndex: 90, endIndex: 130 })).toBe(90);
  });

  it('lands on the LAST VISIBLE row when focus scrolled out BELOW the window', () => {
    // restore-to-last-visible: the neighbour nearest the destroyed row, so an
    // upward jump does not teleport the viewer across the viewport. With no
    // fold supplied the band IS the visible band, so endIndex-1 stays right.
    expect(restoreIndexForWindow({ focusIndex: 140, startIndex: 15, endIndex: 50 })).toBe(49);
  });

  it('clamps the below-band landing to the visible fold — not the overscan tail (r2 minor)', () => {
    // Band [15,50) is RENDERED, but only up to item 30 is on-screen: 30..49 is
    // overscan. "Last visible" must mean last visible, not last in the DOM.
    expect(
      restoreIndexForWindow({ focusIndex: 140, startIndex: 15, endIndex: 50, visibleEndIndex: 30 }),
    ).toBe(29);
  });

  it('ignores a fold at or past the band end (bottom of the list clamps there)', () => {
    expect(
      restoreIndexForWindow({ focusIndex: 140, startIndex: 15, endIndex: 50, visibleEndIndex: 60 }),
    ).toBe(49);
  });

  it('never clamps the landing out of a band smaller than the fold says', () => {
    expect(
      restoreIndexForWindow({ focusIndex: 140, startIndex: 15, endIndex: 50, visibleEndIndex: 3 }),
    ).toBe(15);
  });

  it('a non-finite fold is no fold — the landing falls back to the band end', () => {
    expect(
      restoreIndexForWindow({ focusIndex: 140, startIndex: 15, endIndex: 50, visibleEndIndex: NaN }),
    ).toBe(49);
  });

  it('pairs with computeWindow: an index just past the exclusive end lands inside it', () => {
    const w = computeWindow({
      scrollTop: 100 * 356,
      viewportHeight: 768,
      rowHeight: 356,
      columns: 5,
      itemCount: 5000,
      overscan: 2,
    });
    // A D-pad step one row down past the band's last row (row 105 → index 530).
    const stepped = w.endIndex;
    expect(restoreIndexForWindow({ focusIndex: stepped, ...w })).toBe(w.endIndex - 1);
    // And one row up past its first row lands on the band start.
    expect(restoreIndexForWindow({ focusIndex: w.startIndex - 1, ...w })).toBe(w.startIndex);
  });
});

describe('virtual-grid — visibleEndIndexForWindow (r2 minor: the fold the restore clamps to)', () => {
  it('is computeWindow\'s band end minus exactly the overscan tail', () => {
    const input = {
      scrollTop: 100 * 356,
      viewportHeight: 768,
      rowHeight: 356,
      columns: 5,
      itemCount: 5000,
      overscan: 2,
    };
    const w = computeWindow(input);
    const fold = visibleEndIndexForWindow(input);
    // firstVisible = floor(35600/356) = 100; visibleRows = ceil(768/356)+1 = 4;
    // fold row 104 → item index 520. The rendered band ends at 530 (row 106):
    // the 10 items past the fold are exactly the 2 overscan rows.
    expect(fold).toBe(520);
    expect(w.endIndex).toBe(530);
    expect(w.endIndex - fold).toBe(input.overscan * input.columns);
  });

  it('clamps to itemCount at the bottom of the list (there is no fold past the end)', () => {
    expect(
      visibleEndIndexForWindow({
        scrollTop: 400000, // past the 1000-row × 356px total height
        viewportHeight: 768,
        rowHeight: 356,
        columns: 5,
        itemCount: 5000,
        overscan: 2,
      }),
    ).toBe(5000);
  });

  it('degrades like computeWindow: full range when the grid cannot virtualize', () => {
    expect(
      visibleEndIndexForWindow({
        scrollTop: 0,
        viewportHeight: 768,
        rowHeight: 0,
        columns: 3,
        itemCount: 9,
        overscan: 2,
      }),
    ).toBe(9);
    expect(
      visibleEndIndexForWindow({
        scrollTop: 0,
        viewportHeight: 768,
        rowHeight: 100,
        columns: 3,
        itemCount: 0,
        overscan: 2,
      }),
    ).toBe(0);
  });
});

describe('virtual-grid — flat memory (R6.3)', () => {
  // R6.3 AC: the virtual scroller's memory stays flat — only a windowful of rows
  // is ever rendered, regardless of how far you scroll or how large the library is.
  const cfg = { viewportHeight: 768, rowHeight: 356, columns: 5, overscan: 2 };
  // Rows ever rendered = the rows intersecting the viewport (+1 partial) plus the
  // overscan band above AND below — a constant, independent of the item count.
  const visibleRows = Math.ceil(cfg.viewportHeight / cfg.rowHeight) + 1; // 4
  const maxWindowItems = (visibleRows + 2 * cfg.overscan) * cfg.columns; // 8 rows × 5 = 40

  it('never renders more than (visibleRows + 2·overscan)·columns items anywhere in a 5000-item list', () => {
    const itemCount = 5000;
    const totalHeight = Math.ceil(itemCount / cfg.columns) * cfg.rowHeight;
    let maxSeen = 0;
    // sweep the entire scrollable range (fine-grained — catches any row boundary)
    for (let step = 0; step <= 400; step++) {
      const scrollTop = (totalHeight * step) / 400;
      const { startIndex, endIndex } = computeWindow({ ...cfg, scrollTop, itemCount });
      const windowSize = endIndex - startIndex;
      expect(windowSize).toBeGreaterThan(0); // always renders the visible band
      expect(windowSize).toBeLessThanOrEqual(maxWindowItems); // never grows unbounded
      maxSeen = Math.max(maxSeen, windowSize);
    }
    // the window genuinely reaches the cap mid-list (the bound isn't trivially loose)
    expect(maxSeen).toBe(maxWindowItems);
  });

  it('renders the same-size window for a 5k and a 500k library at the same scroll position', () => {
    const scrollTop = cfg.rowHeight * 100; // 100 rows down — well inside both
    const small = computeWindow({ ...cfg, scrollTop, itemCount: 5_000 });
    const huge = computeWindow({ ...cfg, scrollTop, itemCount: 500_000 });
    // identical DOM footprint — memory does not grow with the library size
    expect(huge.endIndex - huge.startIndex).toBe(small.endIndex - small.startIndex);
    // only the spacer height (totalHeight) scales with the library, not the slice
    expect(huge.totalHeight).toBeGreaterThan(small.totalHeight);
  });
});

describe('virtual-grid — effectiveItemCount', () => {
  it('uses the server total when it exceeds the loaded count (pre-sizes the page)', () => {
    expect(effectiveItemCount(50, 1200)).toBe(1200);
  });
  it('never returns less than what is already loaded', () => {
    expect(effectiveItemCount(80, 50)).toBe(80);
    expect(effectiveItemCount(80, 80)).toBe(80);
  });
  it('falls back to the loaded count when total is absent/invalid', () => {
    expect(effectiveItemCount(40)).toBe(40);
    expect(effectiveItemCount(40, null)).toBe(40);
    expect(effectiveItemCount(40, Number.NaN)).toBe(40);
  });
  it('truncates a fractional total', () => {
    expect(effectiveItemCount(0, 99.9)).toBe(99);
  });
});

describe('virtual-grid — shouldLoadMore', () => {
  const base = { hasMore: true, loading: false, loadingMore: false };
  it('loads when the window reaches the loaded edge and more remain', () => {
    expect(shouldLoadMore(50, 50, base)).toBe(true);
    expect(shouldLoadMore(60, 50, base)).toBe(true);
  });
  it('does not load while the window is still within loaded items', () => {
    expect(shouldLoadMore(40, 50, base)).toBe(false);
  });
  it('does not load when nothing remains or a fetch is in flight', () => {
    expect(shouldLoadMore(50, 50, { ...base, hasMore: false })).toBe(false);
    expect(shouldLoadMore(50, 50, { ...base, loading: true })).toBe(false);
    expect(shouldLoadMore(50, 50, { ...base, loadingMore: true })).toBe(false);
  });
});

/**
 * S-ui-design-17 (phlix-ui-design-020) — the re-arm law as a pure state machine.
 *
 * `shouldLoadMore` is correct for any GIVEN snapshot: at the loaded edge, nothing
 * in flight, more claimed. The bug it cannot see is a STATE one: a host whose
 * append FAILED clears `loadingMore` without growing `items`, which re-passes the
 * predicate forever. `createLoadMoreLimiter` closes that at the emission seam.
 * `MediaGrid` wires noteAppend to the prop watcher, noteScroll to the scroll
 * handler, and allowsEmission in front of BOTH load-more emitters; the component
 * paths are pinned in MediaGrid.test.ts. This block pins the transitions.
 */
describe('createLoadMoreLimiter — the re-arm law (phlix-ui-design-020)', () => {
  it('disarms when a concluded append delivered nothing while more are still claimed', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // mount prime
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true }); // request in flight
    expect(l.allowsEmission(false), 'the bare false→true flip disarms nothing').toBe(true);
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // concluded, ZERO delivered
    expect(
      l.allowsEmission(false),
      'a failed append must latch the seam closed — the flag flip alone used to ' +
        're-fire load-more forever (phlix-ui-design-020)',
    ).toBe(false);
  });

  it('stays disarmed across repeat failed attempts with zero user input (the named loop)', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true }); // the retry the old code re-emitted…
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // …and fails again
    expect(l.allowsEmission(false), 'a dead endpoint must not generate unbounded retries').toBe(false);
  });

  it('a delivered append keeps the seam armed (healthy pagination untouched)', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 36, hasMore: true });
    expect(l.allowsEmission(false)).toBe(true);
  });

  it('a loaded-set change re-arms a failed seam (progress from anywhere — e.g. a need-range fill)', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // failed
    expect(l.allowsEmission(false)).toBe(false);
    l.noteAppend({ loadingMore: false, loadedCount: 30, hasMore: true });
    expect(l.allowsEmission(false), 'delivered items are proof the endpoint lives again').toBe(true);
  });

  it('noteScroll re-arms (the explicit-user-input door)', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // failed
    l.noteScroll();
    expect(l.allowsEmission(false)).toBe(true);
  });

  it('a hasMore claim change releases the hold in BOTH directions (stream end / fresh session)', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // failed
    expect(l.allowsEmission(false)).toBe(false);
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: false }); // host closed the stream
    expect(l.allowsEmission(false)).toBe(true);
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // fresh paging session
    expect(l.allowsEmission(false), 'the new session must not inherit the old failure').toBe(true);
  });

  it('paused blocks an ARMED seam without touching the latch', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    expect(l.allowsEmission(true), 'paused stops emission').toBe(false);
    expect(l.allowsEmission(false), 'un-pausing an armed seam emits again').toBe(true);
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // failed while unpaused
    expect(l.allowsEmission(true)).toBe(false);
    l.noteScroll();
    expect(l.allowsEmission(true), 'scroll re-arms the latch but paused still holds emission').toBe(false);
    expect(l.allowsEmission(false)).toBe(true);
  });

  it('the first observation only primes state (a mount never disarms)', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 0, hasMore: true });
    expect(l.allowsEmission(false)).toBe(true);
  });

  /* phlix-ui__design::S-design-016 — the SAME transition judge now also
   * carries the user-facing verdict: `appendFailed()` is what MediaGrid's
   * retry row reads. Its lifetime is deliberately NOT the latch's — the latch
   * opens on user intent (noteScroll) while the failure is still unresolved —
   * so the verdict resets only on real evidence: a new attempt, a delivered
   * page, or a moved `hasMore` claim. */
  it('appendFailed: false until an append concludes with zero delivered, then true', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // prime
    expect(l.appendFailed(), 'a mount is never a failure').toBe(false);
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true }); // in flight
    expect(l.appendFailed(), 'an in-flight append has not failed yet').toBe(false);
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // concluded, ZERO delivered
    expect(l.appendFailed(), 'the disarm transition IS the failure — one judge').toBe(true);
  });

  it('appendFailed: a healthy append never reports failure', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 36, hasMore: true }); // delivered
    expect(l.appendFailed()).toBe(false);
  });

  it('appendFailed: a new attempt clears a stale verdict; a re-fail sets it again', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // failed
    l.noteScroll(); // the retry door — verdict survives until evidence
    expect(l.appendFailed(), 'a scroll re-arms the seam but the last append still failed').toBe(true);
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true }); // retry IN FLIGHT
    expect(l.appendFailed(), 'a request being made is not a failed request').toBe(false);
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // fails again
    expect(l.appendFailed()).toBe(true);
  });

  it('appendFailed: delivery and a moved hasMore claim clear the verdict', () => {
    const l = createLoadMoreLimiter();
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: true, loadedCount: 24, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 24, hasMore: true }); // failed
    l.noteAppend({ loadingMore: false, loadedCount: 30, hasMore: true }); // a fill from anywhere
    expect(l.appendFailed(), 'delivered items are proof the endpoint lives again').toBe(false);
    l.noteAppend({ loadingMore: true, loadedCount: 30, hasMore: true });
    l.noteAppend({ loadingMore: false, loadedCount: 30, hasMore: true }); // failed
    l.noteAppend({ loadingMore: false, loadedCount: 30, hasMore: false }); // stream ends
    expect(l.appendFailed(), 'a closed claim ends the old failure too').toBe(false);
  });
});

/**
 * phlix-ui__pages::S-pages-009 (ui-pages-010 / ui-pages-025) — the photo band.
 *
 * `computePhotoBand` is a composition, not a second windowing engine: it turns
 * the page's CSS geometry into `computeWindow` inputs (and falls back to the
 * page's own `max-width` when the container cannot be measured — the law that
 * keeps a 10k-photo album bounded under jsdom, where MediaGrid's "wait for a
 * measurement" degrade would mount all 10,000 cards). The band arithmetic
 * itself is already pinned above; these pins hold the GEOMETRY transcription
 * with literals (the repo's pin-with-literals law: an expectation derived from
 * the constant under test cannot see the constant change) and the composition.
 */
describe('computePhotoBand — photo-grid band from CSS geometry [S-pages-009]', () => {
  it('the .photo-grid geometry is the page CSS transcribed, pinned by literals', () => {
    expect(PHOTO_GRID_GEOMETRY).toEqual({
      cardMin: 220, // grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))
      gap: 16, // gap: var(--space-4)
      coverRatio: 1, // .photo-thumbnail { aspect-ratio: 1 }
      infoHeight: 44, // .photo-info: 2 × var(--space-3) padding + one var(--text-sm) line
      fallbackWidth: 1600, // .photo-album-page { max-width: 1600px }
      overscan: 3,
    });
  });

  it('the .albums-grid geometry is the page CSS transcribed, pinned by literals', () => {
    expect(ALBUM_GRID_GEOMETRY).toEqual({
      cardMin: 280, // repeat(auto-fill, minmax(280px, 1fr))
      gap: 20, // gap: var(--space-5)
      coverRatio: 3 / 4, // .album-cover { aspect-ratio: 4 / 3 }
      infoHeight: 79, // .album-info: 2 × var(--space-4) + var(--space-1) + base + sm lines
      fallbackWidth: 1400, // .photo-albums-page { max-width: 1400px }
      overscan: 2,
    });
  });

  it('an UNMEASURED container (jsdom, pre-first-layout) still bands off the fallback width', () => {
    // The acceptance law lives here: at the 1600px page box the photo grid is
    // 6 columns × (1 nominal visible row + 3 overscan below) = 4 rows = 24
    // slots max at the head — bounded with NO geometry at all, so the page
    // never pays MediaGrid's "render everything until measured" fallback.
    const band = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 0,
      viewportHeight: 0,
      containerWidth: 0,
      itemCount: 10_000,
    });
    expect(band.columns).toBe(6);
    expect(band.rowHeight).toBeCloseTo(313.3333, 3); // (1600-80)/6 + 44 + 16
    expect(band.startIndex).toBe(0);
    expect(band.endIndex).toBe(24);
    expect(band.padTop).toBe(0);
    // 10,000 items at 6 columns = 1667 rows; the sizer must reserve them all.
    expect(band.rowCount).toBe(1667);
    expect(band.totalHeight).toBeCloseTo(1667 * ((1600 - 80) / 6 + 44 + 16), 1);
    // The mount ceiling the acceptance names, with room for the page chrome.
    expect(band.endIndex - band.startIndex).toBeLessThanOrEqual(200);
  });

  it('a measured container re-derives columns and pitch from the REAL width', () => {
    const band = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 0,
      viewportHeight: 800,
      containerWidth: 1000,
      itemCount: 100,
    });
    expect(band.columns).toBe(4); // floor((1000+16)/(220+16))
    expect(band.rowHeight).toBe(298); // (1000-48)/4 + 44 + 16 — exact
    expect(band.startIndex).toBe(0);
    expect(band.endIndex).toBe(28); // rows 0..6 (firstVisible 0, +1, overscan 3)
  });

  it('scrolling slides the band; the pitch is the unit the offset is counted in', () => {
    const band = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 1000,
      viewportHeight: 800,
      containerWidth: 1000,
      itemCount: 100,
    });
    // firstVisible = floor(1000/298) = 3; startRow = 3-3 = 0; endRow = 3+4+3 = 10.
    expect(band.startIndex).toBe(0);
    expect(band.endIndex).toBe(40);
    expect(band.padTop).toBe(0);
    const deep = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 5000,
      viewportHeight: 800,
      containerWidth: 1000,
      itemCount: 100,
    });
    // firstVisible = floor(5000/298) = 16 → startRow 13, endRow 23 (100 items =
    // 25 rows): the band moved, padTop reserves the 13 unmounted rows above it.
    expect(deep.startIndex).toBe(52);
    expect(deep.endIndex).toBe(92);
    expect(deep.padTop).toBe(13 * 298);
  });

  it('the tail band stays flush: the last item is always inside the window', () => {
    const band = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 73700, // totalHeight(1000) - viewport(800)
      viewportHeight: 800,
      containerWidth: 1000,
      itemCount: 1000,
    });
    expect(band.endIndex).toBe(1000);
    expect(band.startIndex).toBe(976); // 244..250 rows
    expect(band.padTop).toBe(244 * 298);
  });

  it('a set smaller than the window renders whole (band == items)', () => {
    const band = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 0,
      viewportHeight: 800,
      containerWidth: 1000,
      itemCount: 3,
    });
    expect(band.startIndex).toBe(0);
    expect(band.endIndex).toBe(3);
  });

  it('the album geometry bands a 10k-album library at the same ceiling', () => {
    const band = computePhotoBand({
      ...ALBUM_GRID_GEOMETRY,
      scrollTop: 0,
      viewportHeight: 0,
      containerWidth: 0,
      itemCount: 10_000,
    });
    expect(band.columns).toBe(4); // floor((1400+20)/(280+20))
    expect(band.rowHeight).toBeCloseTo(350.25, 2); // (1400-60)/4 × 3/4 + 79 + 20
    expect(band.endIndex - band.startIndex).toBe(12); // 3 rows × 4 columns
    expect(band.endIndex - band.startIndex).toBeLessThanOrEqual(200);
  });

  it('degenerate inputs degrade honestly, never NaN and never a blank grid', () => {
    const empty = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: 0,
      viewportHeight: 0,
      containerWidth: 0,
      itemCount: 0,
    });
    expect(empty.startIndex).toBe(0);
    expect(empty.endIndex).toBe(0);

    const nan = computePhotoBand({
      ...PHOTO_GRID_GEOMETRY,
      scrollTop: NaN,
      viewportHeight: NaN,
      containerWidth: NaN,
      itemCount: NaN,
    });
    expect(nan.startIndex).toBe(0);
    expect(nan.endIndex).toBe(0);
    expect(Number.isFinite(nan.rowHeight)).toBe(true);
    expect(Number.isFinite(nan.padTop)).toBe(true);
    expect(Number.isFinite(nan.totalHeight)).toBe(true);

    // A non-finite fallback width cannot poison the pitch either: the band
    // still resolves from the documented 1600 box.
    const broken = computePhotoBand({
      cardMin: 220,
      gap: 16,
      coverRatio: 1,
      infoHeight: 44,
      fallbackWidth: 0, // a caller that forgot its box
      overscan: 3,
      scrollTop: 0,
      viewportHeight: 0,
      containerWidth: 0,
      itemCount: 100,
    });
    // computeColumns(width<=0) = 1 column; pitch stays finite and positive, so
    // the window is bounded (rows 0..4), not the whole set and not NaN.
    expect(broken.columns).toBe(1);
    expect(Number.isFinite(broken.rowHeight)).toBe(true);
    expect(broken.endIndex).toBeLessThanOrEqual(5);
  });
});

/**
 * phlix-ui__pages::S-pages-009 (ui-pages-025) — the GROUPED band behind
 * PhotoAlbumsPage. The law it exists to enforce: a per-group window does NOT
 * bound the DOM (every below-fold group still mounts its head), so the band is
 * global — groups outside it are height, not DOM. The arithmetic below uses
 * LITERALS (the repo's pin-with-literals law): ALBUM_GRID_GEOMETRY's own
 * transcription is pinned separately above, and deriving these expectations
 * from the constants would let a restyle move the pins with it.
 */
describe('computeGroupedBand — global band over month groups [S-pages-009]', () => {
  // The album grid at the page's CSS max-width (1400px): 4 columns of 335px,
  // pitch 335×3/4 + 79 + 20 = 350.25. Header block 56, separator 32, overscan 2.
  const COLS = 4;
  const PITCH = 350.25;
  const HEADER = 56;
  const SEP = 32;
  const OVERSCAN = 2;
  const VIEW = 768;

  function band(sizes: number[], scrollTop = 0, viewportHeight = VIEW) {
    return computeGroupedBand({
      scrollTop,
      viewportHeight,
      groupSizes: sizes,
      columns: COLS,
      rowHeight: PITCH,
      headerHeight: HEADER,
      separator: SEP,
      overscan: OVERSCAN,
    });
  }

  it('the grouped constants are the page CSS transcribed, pinned by literals', () => {
    expect(ALBUM_GROUP_HEADER_HEIGHT).toBe(56); // .group-label 31 + pad 8 + border 1 + gap 16
    expect(ALBUM_GROUP_SEPARATOR).toBe(32); // .albums-content gap var(--space-8)
    expect(PHOTO_FALLBACK_VIEWPORT).toBe(768); // the conservative TV-class viewport
  });

  it('an empty set is an empty band, not a throw', () => {
    const r = band([]);
    expect(r.groups).toEqual([]);
    expect(r.totalHeight).toBe(0);
  });

  it('a library that fits the range renders WHOLE: every group, every card', () => {
    // 3 month groups of 1 card: tops 0 / 438.25 / 876.5, all under the
    // range end (768 + 2×350.25 overscan) — the page's plain-flow switch
    // depends on this: no band skipping until something genuinely is skipped.
    const r = band([1, 1, 1]);
    expect(r.groups).toHaveLength(3);
    expect(r.groups.map((g) => g.groupIndex)).toEqual([0, 1, 2]);
    for (const g of r.groups) {
      expect(g.startIndex).toBe(0);
      expect(g.endIndex).toBe(1);
    }
    expect(r.groups[1].top).toBeCloseTo(438.25, 2);
    expect(r.groups[2].top).toBeCloseTo(876.5, 1);
    // totalHeight = 3 blocks minus the trailing separator.
    expect(r.totalHeight).toBeCloseTo(3 * (HEADER + PITCH + SEP) - SEP, 1);
  });

  it('the head of a 10k library mounts a BOUNDED set: below-fold groups are skipped entirely', () => {
    // 834 groups of 12 (10,004 albums): block height 56 + 3×350.25 + 32 =
    // 1138.75. At the head only groups 0 and 1 reach rangeEnd 1468.5 — group 2
    // starts at 2277.5 and is height, not DOM. 24 cards, not 10,004.
    const sizes = Array.from({ length: 834 }, () => 12);
    const r = band(sizes);
    expect(r.groups.map((g) => g.groupIndex)).toEqual([0, 1]);
    const mounted = r.groups.reduce((n, g) => n + (g.endIndex - g.startIndex), 0);
    expect(mounted).toBe(24);
    expect(mounted).toBeLessThanOrEqual(200);
    expect(r.totalHeight).toBeCloseTo(834 * 1138.75 - 32, 0);
  });

  it('scrolling slides the global band: whole groups leave, later groups arrive', () => {
    const sizes = Array.from({ length: 834 }, () => 12);
    const deep = band(sizes, 100_000);
    // tops[i] = i × 1138.75; rangeStart 99,299.5, rangeEnd 101,468.5 → the
    // binary descent lands on group 87 and walks to 89.
    expect(deep.groups.map((g) => g.groupIndex)).toEqual([87, 88, 89]);
    const mounted = deep.groups.reduce((n, g) => n + (g.endIndex - g.startIndex), 0);
    expect(mounted).toBe(36); // each 3-row group is fully inside the band
    // The section tops the page parks its absolute sections at.
    expect(deep.groups[0].top).toBeCloseTo(87 * 1138.75, 0);
  });

  it('the tail is flush: the last group is reachable and fully mounted', () => {
    const sizes = Array.from({ length: 834 }, () => 12);
    const total = 834 * 1138.75 - 32;
    const r = band(sizes, total - VIEW);
    const last = r.groups[r.groups.length - 1];
    expect(last.groupIndex).toBe(833);
    expect(last.endIndex).toBe(12);
    expect(last.startIndex).toBe(0);
  });

  it('a giant single group bands inside itself: the ceiling holds for one month too', () => {
    // 10,000 albums in ONE month: rows = 2500; the head band is rows 0..5
    // (firstVisible 0, visibleRows ceil(768/350.25)+1 = 4, +2 overscan) → 24
    // cards. The band is the same computeWindow the ungrouped grids use, so a
    // pathological grouping cannot re-open the mount.
    const r = band([10_000]);
    expect(r.groups).toHaveLength(1);
    expect(r.groups[0].startIndex).toBe(0);
    expect(r.groups[0].endIndex).toBe(24);
  });

  it('a zero viewport falls back — never a band that hides the whole library', () => {
    // The grouped range is TWO-sided: with viewportHeight 0 (an unmeasured
    // host) a naive rangeEnd of 0 + overscan would still cover group 0, but
    // the fallback is what keeps the model honest for the tail.
    const r = band([1, 1, 1], 0, 0);
    expect(r.groups).toHaveLength(3);
    expect(r.groups[2].endIndex).toBe(1);
  });

  it('degenerate inputs stay finite and bounded, never NaN', () => {
    const nan = computeGroupedBand({
      scrollTop: NaN,
      viewportHeight: NaN,
      groupSizes: [NaN, 12, -5, 1.7],
      columns: NaN,
      rowHeight: NaN,
      headerHeight: NaN,
      separator: NaN,
      overscan: NaN,
    });
    expect(Number.isFinite(nan.totalHeight)).toBe(true);
    // pitch NaN → 0 → rows 0 → each group's band is EMPTY (height, not DOM)
    // rather than the whole set: a broken model must never re-open the mount.
    for (const g of nan.groups) {
      expect(g.startIndex).toBe(0);
      expect(g.endIndex).toBe(0);
    }
    // A negative scroll clamps to 0; a fractional size truncates (1.7 → 1 card).
    const clamp = computeGroupedBand({
      scrollTop: -500,
      viewportHeight: 768,
      groupSizes: [1],
      columns: 4,
      rowHeight: 350.25,
      headerHeight: 56,
      separator: 32,
      overscan: 2,
    });
    expect(clamp.groups[0].endIndex).toBe(1);
  });
});

/**
 * phlix-ui__pages::S-pages-009 r1 [minor] — the OTHER half of the LABEL_HEIGHT law.
 *
 * The literal pins above catch someone editing the CONSTANT; they are blind to a
 * CSS restyle, which is the drift the transcriptions exist to survive (mutation
 * (e) of the review: `minmax(220px, 1fr)` → `minmax(240px, 1fr)` left every suite
 * green). So this block reads the two pages' own `<style>` blocks back from disk
 * — the same readback style as the MediaCard caption guard — and RE-DERIVES each
 * constant from what the stylesheet actually says, with the rem values read from
 * the @phlix/tokens package rather than remembered. Restyle `.photo-grid`,
 * `.albums-grid`, `.group-label` or `.albums-content` and a test here reddens
 * instead of the scroll model silently mis-banding.
 *
 * The derivation is at the 16px root and type-scale 1 (REM_BASIS_PX), i.e. how
 * the constants were transcribed: `[data-tv]` ramps `--text-*` (r1 info), which
 * under-reserves ~6px/row INSIDE an overscan of 2–3 rows (~700–940px). The photo
 * bands have no exact placeholder-height consumer the way MediaGrid's pitch does,
 * so no `labelHeightForRootFontSize` correction is wired here — deliberately, and
 * now on the record in this file.
 */
describe('virtual-grid — the photo transcriptions are read back off the page CSS [S-pages-009]', () => {
  const pkgTypography = readFileSync(resolveTokenCss('typography.css'), 'utf8');
  const pkgSpacing = readFileSync(resolveTokenCss('spacing.css'), 'utf8');

  const albumPageCss = styleSheetsOf(
    readFileSync(join(SRC_DIR, 'pages/PhotoAlbumPage.vue'), 'utf8'),
    'PhotoAlbumPage.vue',
  ).join('\n');
  const albumsPageCss = styleSheetsOf(
    readFileSync(join(SRC_DIR, 'pages/PhotoAlbumsPage.vue'), 'utf8'),
    'PhotoAlbumsPage.vue',
  ).join('\n');

  const decl = (source: string, token: string): string =>
    new RegExp(`${token}:\\s*([^;]+);`).exec(source)?.[1].trim() ?? '';
  const remPx = (source: string, token: string): number => {
    const m = /([0-9]*\.?[0-9]+)rem/.exec(decl(source, token));
    expect(m, `${token} must still be rem-valued where the transcription reads it`).not.toBeNull();
    return Number.parseFloat(m![1]) * REM_BASIS_PX;
  };
  /** The body of one top-level rule of an SFC stylesheet ('' = selector renamed). */
  const rule = (css: string, selector: string): string => {
    const body = new RegExp(`\\.${selector} \\{([^}]*)\\}`).exec(css)?.[1] ?? '';
    expect(body, `. ${selector} { … } must still exist — the constants are transcribed from it`).not.toBe('');
    return body;
  };
  /** `minmax(Npx, 1fr)` of an auto-fill template. */
  const minTrackPx = (css: string, selector: string): number => {
    const m = /repeat\(auto-fill,\s*minmax\(([0-9.]+)px/.exec(rule(css, selector));
    expect(m, `${selector} must keep an auto-fill minmax(Npx, 1fr) template`).not.toBeNull();
    return Number.parseFloat(m![1]);
  };
  /** A `var(--token)` declaration resolved to px through the package. */
  const varPx = (css: string, selector: string, property: string): number => {
    const m = new RegExp(`${property}:\\s*var\\((--[a-z0-9-]+)\\)`).exec(rule(css, selector));
    expect(m, `${selector} must still set ${property} from a single token`).not.toBeNull();
    return remPx(pkgSpacing, m![1]);
  };
  /** Cover height as a multiple of the width: CSS `aspect-ratio: a / b` → b/a. */
  const aspectRatio = (css: string, selector: string): number => {
    const m = /aspect-ratio:\s*([0-9.]+)(?:\s*\/\s*([0-9.]+))?/.exec(rule(css, selector));
    expect(m, `${selector} must keep an aspect-ratio`).not.toBeNull();
    const w = Number.parseFloat(m![1]);
    const h = m![2] ? Number.parseFloat(m![2]) : w;
    return h / w;
  };
  const textPx = (token: string): number => remPx(pkgTypography, token) * Number.parseFloat(decl(pkgTypography, '--leading-normal'));

  it('PHOTO_GRID_GEOMETRY.cardMin / .gap / .coverRatio / .fallbackWidth are the .photo-grid CSS', () => {
    expect(PHOTO_GRID_GEOMETRY.cardMin).toBe(minTrackPx(albumPageCss, 'photo-grid'));
    expect(PHOTO_GRID_GEOMETRY.gap).toBe(varPx(albumPageCss, 'photo-grid', 'gap'));
    expect(PHOTO_GRID_GEOMETRY.coverRatio).toBe(aspectRatio(albumPageCss, 'photo-thumbnail'));
    const maxW = /max-width:\s*([0-9.]+)px/.exec(rule(albumPageCss, 'photo-album-page'));
    expect(maxW, '.photo-album-page must keep a px max-width — it is the fallback width').not.toBeNull();
    expect(PHOTO_GRID_GEOMETRY.fallbackWidth).toBe(Number.parseFloat(maxW![1]));
  });

  it('PHOTO_GRID_GEOMETRY.infoHeight is still .photo-info padding + one .photo-name line', () => {
    const pad = varPx(albumPageCss, 'photo-info', 'padding');
    const name = rule(albumPageCss, 'photo-name');
    expect(name).toContain('font-size: var(--text-sm);');
    // The transcription floors (44 from 44.15): it may never round UP, or the
    // model would claim more height than the rows really take.
    const derived = 2 * pad + textPx('--text-sm');
    expect(PHOTO_GRID_GEOMETRY.infoHeight).toBe(Math.floor(derived));
    expect(derived - PHOTO_GRID_GEOMETRY.infoHeight).toBeGreaterThanOrEqual(0);
    expect(derived - PHOTO_GRID_GEOMETRY.infoHeight).toBeLessThan(1);
  });

  it('ALBUM_GRID_GEOMETRY is the .albums-grid CSS read back', () => {
    expect(ALBUM_GRID_GEOMETRY.cardMin).toBe(minTrackPx(albumsPageCss, 'albums-grid'));
    expect(ALBUM_GRID_GEOMETRY.gap).toBe(varPx(albumsPageCss, 'albums-grid', 'gap'));
    expect(ALBUM_GRID_GEOMETRY.coverRatio).toBe(aspectRatio(albumsPageCss, 'album-cover'));
    const maxW = /max-width:\s*([0-9.]+)px/.exec(rule(albumsPageCss, 'photo-albums-page'));
    expect(maxW, '.photo-albums-page must keep a px max-width').not.toBeNull();
    expect(ALBUM_GRID_GEOMETRY.fallbackWidth).toBe(Number.parseFloat(maxW![1]));
  });

  it('ALBUM_GRID_GEOMETRY.infoHeight is still .album-info padding + gap + two text lines', () => {
    const pad = varPx(albumsPageCss, 'album-info', 'padding');
    const gap = varPx(albumsPageCss, 'album-info', 'gap');
    const title = rule(albumsPageCss, 'album-title');
    const count = rule(albumsPageCss, 'album-count');
    expect(title).toContain('font-size: var(--text-base);');
    expect(count).toContain('font-size: var(--text-sm);');
    const derived = 2 * pad + gap + textPx('--text-base') + textPx('--text-sm');
    expect(ALBUM_GRID_GEOMETRY.infoHeight).toBe(Math.floor(derived));
    expect(derived - ALBUM_GRID_GEOMETRY.infoHeight).toBeLessThan(1);
  });

  it('ALBUM_GROUP_HEADER_HEIGHT is still .group-label + the .album-group gap', () => {
    const label = rule(albumsPageCss, 'group-label');
    expect(label).toContain('font-size: var(--text-lg);');
    const border = /border-bottom:\s*([0-9.]+)px/.exec(label);
    expect(border, '.group-label keeps a px hairline the model must count').not.toBeNull();
    const derived =
      textPx('--text-lg') +
      varPx(albumsPageCss, 'group-label', 'padding-bottom') +
      Number.parseFloat(border![1]) +
      varPx(albumsPageCss, 'album-group', 'gap');
    expect(ALBUM_GROUP_HEADER_HEIGHT).toBe(derived);
  });

  it('ALBUM_GROUP_SEPARATOR is still the .albums-content flex gap', () => {
    expect(ALBUM_GROUP_SEPARATOR).toBe(varPx(albumsPageCss, 'albums-content', 'gap'));
  });
});
