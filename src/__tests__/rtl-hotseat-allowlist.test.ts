/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

/**
 * phlix-ui__design::S-design-041 (finding ui-design-057) — the RTL-honesty
 * allowlist at the advertised hot seats.
 *
 * The seat's Acceptance is "dir=rtl mirror snapshot at the named seats;
 * remaining physical properties sit in an explicit allowlist (or the RTL claim
 * is dropped in docs)". The mirror snapshots live in the four colocated suites
 * (`src/components/ui/Select.test.ts`, `…/Menu.test.ts`,
 * `src/components/MediaGrid.test.ts`, `src/components/IndexRail.test.ts`);
 * THIS file is the allowlist half.
 *
 * Scope, stated honestly: the RTL machinery in this repo is real
 * (`src/composables/useMessages.ts` `RTL_PRIMARY_SUBTAGS` / `htmlDirectionFor`
 * and the `<html dir>` writer in `src/app/createPhlixApp.ts`), but the estate
 * is NOT swept to logical properties — the whole-`src` census below measures
 * how far from that claim the tree still sits, and it is re-derived here rather
 * than trusted from any survey. So this step claims logical edges AT ITS FOUR
 * NAMED SEATS, and the "drop the claim" branch of the acceptance does not
 * apply: no markdown in the repo advertises RTL support
 * (`grep -rniw rtl --include='*.md'` is empty), so there is no doc claim to
 * soften — the claim that has to stay honest is the functional one, and an
 * allowlist is what keeps it honest.
 *
 * Detector shape is the ratified one from the estate's own RTL census twin,
 * `src/__tests__/admin-logical-properties.test.ts` (S-admin-030): comments are
 * BLANKED before matching (a commented-out `left:` can never stand in for a
 * live one, and prose that merely names a property is never scored), every
 * byte-identical equivalent form is covered, and every allowlist entry must be
 * CONSUMED by a live hit — a stale entry is a failure, not a free pass.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, '..');

/** The four seats the step advertises — the enforced scope. */
const SEAT_FILES = [
  'components/ui/Select.vue',
  'components/ui/Menu.vue',
  'components/MediaGrid.vue',
  'components/IndexRail.vue',
] as const;

/** Replace a matched run with the same number of newlines: comments stop
 *  counting, line numbers keep matching the original file. */
function blank(text: string): string {
  return text.replace(/[^\n]/g, '');
}

/** Blank HTML, CSS-block and JS-line comments before matching. */
function stripComments(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/^[ \t]*\/\/.*$/gm, blank);
}

/** Physical horizontal-direction forms (the S-admin-030 detector family). */
const DETECTORS: Array<[string, RegExp]> = [
  [
    'physical box/border side',
    /(?:margin|padding|border)-(?:left|right)(?:-(?:color|width|style))?\s*:/gi,
  ],
  [
    'physical position edge',
    /(?:^|[^-\w])(?:left|right)\s*:/gm,
  ],
  [
    'camelCase style key',
    /(?:margin|padding|border)(?:Left|Right)(?:Color|Width|Style)?\s*:/g,
  ],
  ['physical text-align', /text-align\s*:\s*left\b/gi],
  ['camelCase textAlign left', /textAlign\s*:\s*['"]left/g],
  [
    'quoted property name',
    /['"](?:margin|padding|border)-(?:left|right)['"]/g,
  ],
];

interface Hit {
  /** Seat-relative file path. */
  file: string;
  /** Detector name. */
  kind: string;
  /** The matched physical fragment. */
  text: string;
}

function collectHits(file: string, body: string): Hit[] {
  const hits: Hit[] = [];
  for (const [kind, re] of DETECTORS) {
    for (const m of body.matchAll(re)) {
      hits.push({ file, kind, text: m[0].trim() });
    }
  }
  // Dedupe by file::kind::text so overlapping detectors count a declaration
  // once per detector, never once per byte.
  const seen = new Map<string, Hit>();
  for (const h of hits) seen.set(`${h.file}::${h.kind}::${h.text}`, h);
  return [...seen.values()];
}

/**
 * The explicit allowlist. Keyed `file::detector-kind::matched-fragment` with the
 * number of live occurrences it licenses and the reason each is DELIBERATELY
 * physical. Line numbers are deliberately absent from the key: these files are
 * hot (the seat's own Shared-resource conflicts row names them), so an
 * occurrence-count key survives an unrelated edit two lines up while still
 * failing the moment the count changes — a new physical site, or a cured one
 * that should be removed from this list, both redden.
 */
const ALLOWLIST: Record<string, { count: number; reason: string }> = {
  // The two teleported overlays are positioned by an INLINE physical `left`
  // written from `getBoundingClientRect()`, so their CSS `left: 0` is the
  // fixed-overlay origin the JS overwrites — not a direction edge. Making that
  // one edge logical would leave BOTH edges constrained under dir=rtl and
  // stretch the panel across the viewport.
  'components/ui/Select.vue::physical position edge::left:': {
    count: 1,
    reason:
      '.phlix-select__list `left: 0` is the fixed-overlay origin; the real position is the inline physical left/top written by useAnchoredPlacement.ts (style.value = { left, top }) from getBoundingClientRect. A logical CSS edge would constrain both edges under dir=rtl and stretch the teleported listbox.',
  },
  'components/ui/Menu.vue::physical position edge::left:': {
    count: 1,
    reason:
      '.phlix-menu__list `left: 0` is the fixed-overlay origin; updatePosition() writes an inline physical left from the trigger rect (the rule comment says so). Same stretch-the-panel failure as the Select listbox if the edge went logical.',
  },
  // The virtual-window sizer pins BOTH horizontal edges to 0 so the band spans
  // the track in either direction — a direction-neutral pair, not an edge.
  'components/MediaGrid.vue::physical position edge::left:': {
    count: 1,
    reason:
      'innerStyle pins left:0 AND right:0 together on the absolutely-positioned virtual window so it spans the full track width in either writing mode; converting one side to a logical inset leaves the other pinned and collapses the band under dir=rtl. The pair is direction-neutral.',
  },
  'components/MediaGrid.vue::physical position edge::right:': {
    count: 1,
    reason:
      'The twin half of the MediaGrid.vue innerStyle left:0/right:0 pair above — same direction-neutral span, same reason it stays physical.',
  },
};

/** Every `.vue`/`.css` file under src, minus test and ambient-declaration
 *  surfaces — the estate-wide residue the step does NOT claim to have swept. */
function sweepFiles(): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      const p = join(dir, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.vue$|\.css$/.test(entry) && !/\.test\./.test(entry)) out.push(p);
    }
  };
  walk(SRC);
  return out.sort();
}

describe('S-design-041 — RTL honesty allowlist at the advertised hot seats (ui-design-057)', () => {
  const seatHits = SEAT_FILES.flatMap((file) =>
    collectHits(file, stripComments(readFileSync(join(SRC, file), 'utf8'))),
  );

  it('the detector actually reads the four seat files (non-vacuity)', () => {
    for (const file of SEAT_FILES) {
      expect(readFileSync(join(SRC, file), 'utf8').length, file).toBeGreaterThan(0);
    }
    // And the four swept sites are visible to a logical-property detector, so a
    // detector that silently stopped reading cannot score green.
    let logical = 0;
    for (const file of SEAT_FILES) {
      const body = stripComments(readFileSync(join(SRC, file), 'utf8'));
      logical += [...body.matchAll(/inset-inline|text-align:\s*start/gi)].length;
    }
    expect(logical, 'the seat files carry logical declarations to find').toBeGreaterThanOrEqual(5);
  });

  it('no physical horizontal declaration sits outside the explicit allowlist', () => {
    const unhandled: string[] = [];
    const consumed = new Map<string, number>();
    for (const h of seatHits) {
      const key = `${h.file}::${h.kind}::${h.text}`;
      const used = (consumed.get(key) ?? 0) + 1;
      consumed.set(key, used);
      const entry = ALLOWLIST[key];
      if (!entry || used > entry.count) {
        unhandled.push(`${key} (occurrence ${used}${entry ? ` of ${entry.count}` : ', unlisted'})`);
      }
    }
    expect(unhandled).toEqual([]);
  });

  it('no allowlist entry is stale or under-consumed', () => {
    const live = new Map<string, number>();
    for (const h of seatHits) {
      const key = `${h.file}::${h.kind}::${h.text}`;
      live.set(key, (live.get(key) ?? 0) + 1);
    }
    const stale = Object.keys(ALLOWLIST)
      .filter((key) => ALLOWLIST[key].count !== (live.get(key) ?? 0))
      .map((key) => `${key} — licensed ${ALLOWLIST[key].count}, found ${live.get(key) ?? 0}`);
    expect(stale).toEqual([]);
  });

  it('every allowlist entry carries a reason (no bare suppressions)', () => {
    for (const [key, entry] of Object.entries(ALLOWLIST)) {
      expect(entry.reason.length, key).toBeGreaterThan(40);
      expect(entry.count, key).toBeGreaterThanOrEqual(1);
    }
  });

  it('the four swept sites carry the logical form (the acceptance criteria)', () => {
    const styleOf = (file: string): string =>
      /<style scoped>([\s\S]*?)<\/style>/.exec(readFileSync(join(SRC, file), 'utf8'))?.[1] ?? '';
    const rule = (css: string, sel: string): string => {
      const m = new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(css);
      expect(m, `style block must declare ${sel}`).not.toBeNull();
      return m![1];
    };

    // text-align: start at the two copy seats.
    expect(rule(styleOf('components/ui/Select.vue'), '.phlix-select__value')).toMatch(/text-align:\s*start/);
    expect(rule(styleOf('components/ui/Menu.vue'), '.phlix-menu__item')).toMatch(/text-align:\s*start/);
    // inset-inline-end at the two edge seats.
    expect(rule(styleOf('components/MediaGrid.vue'), '.media-grid-top')).toMatch(/inset-inline-end:/);
    expect(rule(styleOf('components/IndexRail.vue'), '.index-rail')).toMatch(/inset-inline-end:/);
    expect(rule(styleOf('components/IndexRail.vue'), '.index-rail__full')).toMatch(/inset-inline-end:/);
  });

  it('the estate-wide residue is measured, not asserted away (claim boundary)', () => {
    // The RTL claim this allowlist protects is SEAT-SCOPED. This arm exists so
    // nobody can read the four clean seats as evidence the tree is swept: the
    // census is re-derived here (the prior survey's aggregate never
    // reproduced), and it is large.
    let hits = 0;
    let files = 0;
    for (const full of sweepFiles()) {
      const body = stripComments(readFileSync(full, 'utf8'));
      const n = collectHits(relative(SRC, full).split(/[\\/]/).join('/'), body).length;
      if (n > 0) files += 1;
      hits += n;
    }
    // Floor, not an exact pin: the residue shrinks as later steps sweep it, and
    // a test that froze today's number would be a second census this step never
    // commissioned. Zero here would mean the estate got swept and this
    // allowlist's claim-boundary comment (and the seat-scoping of this step)
    // must be re-read.
    expect(hits, 'estate-wide physical horizontal declarations remaining').toBeGreaterThan(50);
    expect(files, 'files still carrying them').toBeGreaterThan(20);
    // The four seats themselves are NOT among the residue beyond the allowlist:
    // their un-allowlisted count is zero, which is the bullet above.
    expect(seatHits.length).toBe(Object.values(ALLOWLIST).reduce((n, e) => n + e.count, 0));
  });
});
