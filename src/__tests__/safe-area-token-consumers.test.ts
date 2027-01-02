/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * phlix-ui__design::S-design-035 — safe-area insets are read THROUGH the token
 * layer, never raw.
 *
 * Finding ui-design-049: shell-056 declared the four `--safe-area-*` device
 * metrics and player-010 declared the four `[data-tv]` overscan vars beside
 * them in the repo token layer (src/tokens/tv.css), but the overlay rules kept
 * calling `env(safe-area-inset-*)` directly. The tokens were inert: a skin or a
 * firmware profile could retune them and nothing on screen moved, and a
 * consumer had no themed value to read — exactly the "declared but composed
 * into nothing" complaint. The cure moved the last raw readers (the base
 * `.player__controls` row and the base `.scrubber` track) onto the belt form
 * every other overlay already used, which is a no-op in values — the token
 * declares precisely `env(safe-area-inset-X, 0px)` — and turns the inset into a
 * themed metric.
 *
 * THE LAW: in any shipped stylesheet, every `env(safe-area-inset-*)` sits in one
 * of exactly two positions —
 *   1. the right-hand side of a token DECLARATION, which belongs to the token
 *      layer alone (src/tokens/tv.css), or
 *   2. the fallback half of a belt lookup `var(--<token>, env(...))`,
 * and nowhere else. A bare `env()` in a consumer rule is the defect this finding
 * named: it works today and silently skips the token layer tomorrow (the shape
 * AppLayout.test.ts calls the anti-ungirded law).
 *
 * PROOF SHAPE follows admin-logical-properties.test.ts (S-admin-030): a
 * SOURCE-FORM census, because jsdom computes `env()` to empty and never applies
 * an SFC `<style>` — a behavioural assertion here would be vacuous. The teeth:
 *  - comments are BLANKED before matching (line numbers preserved), so the
 *    rationale prose that QUOTES `env(safe-area-inset-X, 0px)` in several files
 *    can never convict, and a commented-out consumer can never launder a hit;
 *  - the corpus is DISCOVERED by walking `src/` for shipped stylesheets (`.vue`
 *    + `.css`), never hardcoded, so a new component that reaches for a raw
 *    `env()` lands INSIDE the census instead of outside it;
 *  - the census floors are asserted, so a detector that silently stopped
 *    reading files cannot score green;
 *  - BOTH allowed positions must be exercised, so the classifier's two branches
 *    are proven live rather than one of them being dead code that flatters the
 *    zero.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, '..');
/** The repo token layer — the only file allowed to DECLARE an env() inset. */
const TOKEN_SHEET = join(SRC, 'tokens', 'tv.css');

/** Replace every matched run with the same number of newlines: comments stop
 * counting as CSS, line numbers keep matching the original file. */
function blankRuns(text: string, re: RegExp): string {
  return text.replace(re, (m) => m.replace(/[^\n]/g, ''));
}

/** Blank CSS block comments, HTML comments and line comments before matching. */
function stripComments(source: string): string {
  return blankRuns(
    blankRuns(blankRuns(source, /\/\*[\s\S]*?\*\//g), /<!--[\s\S]*?-->/g),
    /\/\/[^\n]*/g,
  );
}

/** Every shipped stylesheet under src/: SFCs and CSS, specs excluded (a spec
 * quotes the banned forms on purpose, as regexes and failure messages). */
function shippedStylesheets(dir: string, found: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) shippedStylesheets(p, found);
    else if (/\.(vue|css)$/.test(entry) && !/\.(test|spec)\./.test(entry)) found.push(p);
  }
  return found.sort();
}

/** One `env(safe-area-inset-*)` occurrence, classified by what precedes it. */
type Hit = { file: string; line: number; side: string; kind: 'decl' | 'belt' | 'bare' };

const ENV_RE = /env\(safe-area-inset-(top|right|bottom|left),\s*0px\)/g;
/** `var(--anything, ` immediately before → the belt form's fallback half. */
const BELT_RE = /var\(\s*--[a-zA-Z0-9-]+\s*,\s*$/;
/** `--…safe-area…: ` (optionally inside the `[data-tv]` `calc(max(` wrapper)
 * immediately before → a token declaration. */
const DECL_RE = /--[a-zA-Z0-9-]*safe-area[a-zA-Z0-9-]*\s*:\s*(?:calc\(\s*max\(\s*)?$/;

function census(): Hit[] {
  const hits: Hit[] = [];
  for (const file of shippedStylesheets(SRC)) {
    const src = stripComments(readFileSync(file, 'utf8'));
    for (const m of src.matchAll(ENV_RE)) {
      const before = src.slice(0, m.index);
      const kind: Hit['kind'] = DECL_RE.test(before)
        ? 'decl'
        : BELT_RE.test(before)
          ? 'belt'
          : 'bare';
      hits.push({ file: relative(SRC, file), line: before.split('\n').length, side: m[1], kind });
    }
  }
  return hits;
}

const HITS = census();
const BARE = HITS.filter((h) => h.kind === 'bare');
const DECL = HITS.filter((h) => h.kind === 'decl');
const BELT = HITS.filter((h) => h.kind === 'belt');
const where = (h: Hit) => `${h.file}:${h.line} (${h.side})`;

describe('safe-area insets reach consumers only through the token layer (ui-design-049 / S-design-035)', () => {
  it('the census really reads the corpus (anti-vacuity floors)', () => {
    // A detector that stopped walking src/ would report a clean zero; these
    // floors make that impossible. Measured at the step: 4 shipped sheets hold
    // inset uses across the shell, the player chrome, the scrubber and two
    // pages, and the token layer declares all eight vars from env().
    expect(HITS.length, 'the census must find the inset uses in src/').toBeGreaterThanOrEqual(30);
    expect(new Set(HITS.map((h) => h.file)).size).toBeGreaterThanOrEqual(5);
    // Both allowed positions are exercised, so neither classifier branch is
    // dead code propping up the zero below.
    expect(DECL.length, 'the token layer must declare the insets from env()').toBe(8);
    expect(BELT.length, 'belt consumers must exist').toBeGreaterThanOrEqual(20);
  });

  it('no consumer rule reads a raw env(safe-area-inset-*): every use is token-first', () => {
    expect(
      BARE.map(where),
      'a bare env() in a consumer skips the token layer — compose it as var(--<token>, env(...))',
    ).toEqual([]);
  });

  it('the token layer is the ONLY declaration site of an env() inset', () => {
    const offenders = DECL.filter((h) => join(SRC, h.file) !== TOKEN_SHEET).map(where);
    expect(offenders, 'an env() inset declared outside src/tokens/tv.css forks the metric').toEqual([]);
  });

  it('the four device metrics and the four overscan vars all ship (the tokens are not inert)', () => {
    // The finding's other half: the vars exist to be READ. Pin the declaration
    // text here too so a cure that deleted the tokens to reach a green bare-
    // count could not pass — AppLayout.test.ts pins the same eight from the
    // shell's side, and this file is the estate-wide one.
    const tv = stripComments(readFileSync(TOKEN_SHEET, 'utf8'));
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      expect(tv, `--safe-area-${side} must be declared`).toMatch(
        new RegExp(`--safe-area-${side}:\\s*env\\(safe-area-inset-${side},\\s*0px\\)`),
      );
      expect(tv, `--tv-safe-area-${side} must be declared`).toMatch(
        new RegExp(
          `--tv-safe-area-${side}:\\s*calc\\(max\\(env\\(safe-area-inset-${side},\\s*0px\\),\\s*var\\(--tv-safe-area\\)\\)\\)`,
        ),
      );
    }
  });

  it('the player chrome and the scrubber track consume the tokens, not the device readout', () => {
    // The two rules this step moved. Pinned by declaration so a future edit
    // that re-bare' them reddens by name rather than only through the census.
    const player = stripComments(readFileSync(join(SRC, 'components', 'Player.vue'), 'utf8'));
    const scrubber = stripComments(
      readFileSync(join(SRC, 'components', 'player', 'Scrubber.vue'), 'utf8'),
    );
    const belt = (side: string) => `var(--safe-area-${side}, env(safe-area-inset-${side}, 0px))`;
    const controls = /\.player__controls \{([\s\S]*?)\n\}/.exec(player)?.[1] ?? '';
    expect(controls, '.player__controls base rule exists').not.toBe('');
    expect(controls).toContain(`inset-inline: calc(var(--space-6) + ${belt('left')}) calc(var(--space-6) + ${belt('right')})`);
    expect(controls).toContain(`bottom: calc(var(--space-5) + ${belt('bottom')})`);
    const track = /\.scrubber \{([\s\S]*?)\n\}/.exec(scrubber)?.[1] ?? '';
    expect(track, '.scrubber base rule exists').not.toBe('');
    expect(track).toContain(`padding-inline: ${belt('left')} ${belt('right')}`);
  });

  it('the belt reaches the BUILT stylesheet (S232: a source pin alone is blind to the artifact)', () => {
    // dist/style.css is what the estate's tag-installed consumers ship, and a
    // scoped rule that never reached it would satisfy every pin above. Assert
    // membership by declaration head (the minifier normalises whitespace inside
    // var()/env()), the shell-056 / S-pages-019 precedent.
    const built = readFileSync(join(HERE, '..', '..', 'dist', 'style.css'), 'utf8');
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      expect(built, `--safe-area-${side} must ship`).toMatch(
        new RegExp(`--safe-area-${side}:\\s*env\\(safe-area-inset-${side},\\s*0px\\)`),
      );
    }
    expect(
      built,
      'the belted player controls must ship',
    ).toMatch(/\.player__controls\[data-v-[0-9a-f]+\]\{[^}]*bottom:calc\(var\(--space-5\) \+ var\(--safe-area-bottom,/);
    expect(
      built,
      'the belted scrubber track must ship',
    ).toMatch(/\.scrubber\[data-v-[0-9a-f]+\]\{[^}]*padding-inline:var\(--safe-area-left,/);
  });
});
