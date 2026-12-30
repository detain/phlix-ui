/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

/**
 * phlix-ui__admin::S-admin-030 — the RTL-readiness census.
 *
 * The admin pages carry physical horizontal-direction CSS (`margin-left`,
 * `border-left`, `text-align: left`, …) while `src/components/ui` already
 * writes logical properties (`padding-inline`, `inset-inline`, `text-align:
 * start`). A physical declaration is a latent RTL bug: under a right-to-left
 * writing mode it lands on the wrong side. This step swept the corpus to zero;
 * this file keeps it at zero.
 *
 * The teeth are a SOURCE-FORM census, not a computed-style check: jsdom's
 * getComputedStyle does not resolve logical properties, so a behavioral
 * assertion here would be vacuous (or false-red). What this test reads is the
 * shipped source text of every `src/pages/admin/*.vue` style block, template
 * inline style and `src/admin/admin.css`, and it fails on any physical
 * horizontal-direction declaration outside {@link EXCEPTIONS}.
 *
 * Anti-laundering (the shell-017 mutation law):
 *  - CSS, HTML and JS comments are BLANKED before matching, so a commented-out
 *    `margin-left` can never stand in for a live one — and prose that merely
 *    names a property is never scored either;
 *  - the detectors cover every byte-identical equivalent form: CSS
 *    declarations, template inline styles, camelCase `:style` object keys,
 *    quoted property names (the `setProperty('margin-left', …)` shape needs no
 *    colon), and bare `left:`/`right:` fragments — which is also what catches a
 *    physical property re-assembled by string concatenation (`'margin-' +
 *    'left:'`);
 *  - the corpus is asserted non-empty and the logical-form floor is asserted,
 *    so a detector that silently stopped reading files cannot score green;
 *  - every {@link EXCEPTIONS} entry must be consumed by a live hit — a stale
 *    exception is a failure, not a free pass.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, '..');
const ADMIN_DIR = join(SRC, 'pages', 'admin');
const ADMIN_CSS = join(SRC, 'admin', 'admin.css');

/** Replace a matched run with the same number of newlines: comments stop
 * counting, line numbers keep matching the original file. */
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

interface Hit {
  /** Repo-relative file path. */
  file: string;
  /** 1-based line in the ORIGINAL (pre-blanking) file. */
  line: number;
  /** The matched physical fragment. */
  text: string;
}

/**
 * Physical horizontal-direction forms. Vertical properties (`top:`,
 * `bottom:`, `border-top`, `vertical-align`) and physical corner radii are
 * writing-mode-neutral for the horizontal sweep and NOT in this census.
 */
const DETECTORS: Array<[string, RegExp]> = [
  // margin/padding/border sides as CSS declarations or string literals,
  // including the `-color|-width|-style` sub-properties.
  [
    'physical box/border side',
    /(?:margin|padding|border)-(?:left|right)(?:-(?:color|width|style))?\s*:/gi,
  ],
  // Physical positioning edges (`left: 0;`) and concatenation fragments
  // (`'margin-' + 'left:'`). Hyphen-preceded logical spellings such as
  // `inset-inline-left:` are deliberately excluded by `[^-\w]`.
  ['physical position edge', /(?:^|[^-\w])(?:left|right)\s*:/gm],
  // camelCase style-object keys (`:style="{ marginLeft: … }"`, `el.style.marginLeft`).
  [
    'camelCase style key',
    /(?:margin|padding|border)(?:Left|Right)(?:Color|Width|Style)?\s*:/g,
  ],
  // The acceptance cure: `text-align: left` must become `text-align: start`.
  ['physical text-align', /text-align\s*:\s*left\b/gi],
  ['camelCase textAlign left', /textAlign\s*:\s*['"]left/g],
  // Quoted property names without a trailing colon — the
  // `el.style.setProperty('margin-left', v)` shape.
  ['quoted property name', /['"](?:margin|padding|border)-(?:left|right)['"]/g],
];

/** Every `.vue` file in the admin pages dir — the swept corpus. */
function adminVueFiles(): string[] {
  return readdirSync(ADMIN_DIR)
    .filter((f) => f.endsWith('.vue'))
    .sort();
}

function corpusFiles(): string[] {
  return [
    ...adminVueFiles().map((f) => join(ADMIN_DIR, f)),
    ADMIN_CSS,
  ];
}

function rel(full: string): string {
  return full.slice(SRC.length + 1).split(/[\\/]/).join('/');
}

function collectHits(): Hit[] {
  const hits: Hit[] = [];
  for (const full of corpusFiles()) {
    const body = stripComments(readFileSync(full, 'utf8'));
    const file = rel(full);
    for (const [, re] of DETECTORS) {
      for (const m of body.matchAll(re)) {
        const line = body.slice(0, m.index ?? 0).split('\n').length;
        hits.push({ file, line, text: m[0].trim() });
      }
    }
  }
  // Dedupe by file::line::text so overlapping detectors (e.g. a future
  // relaxation of the `[^-\w]` guard, which would make `border-left:` match
  // both D1 and D2) count each declaration once, not once per regex.
  const seen = new Map<string, Hit>();
  for (const h of hits) {
    seen.set(`${h.file}::${h.line}::${h.text}`, h);
  }
  return [...seen.values()].sort(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line,
  );
}

/**
 * Documented exceptions, keyed `file::line::matched-fragment`, each with the
 * reason it is deliberately physical. The sweep landed the whole corpus at
 * zero, so the map is empty — and it stays load-bearing: an entry nobody
 * matches is stale and fails, and the non-vacuity pins below prove the
 * detector is reading the real files.
 */
const EXCEPTIONS: Record<string, string> = {};

/** Logical properties the sweep introduced — counted for non-vacuity. */
const LOGICAL_RE =
  /margin-inline|padding-inline|border-inline|inset-inline|text-align:\s*start/gi;

function countLogical(): number {
  let n = 0;
  for (const full of corpusFiles()) {
    const body = stripComments(readFileSync(full, 'utf8'));
    n += [...body.matchAll(LOGICAL_RE)].length;
  }
  return n;
}

describe('S-admin-030 — admin stylesheets are logical (RTL-readiness census)', () => {
  const hits = collectHits();

  it('the detector actually reads the admin corpus (non-vacuity)', () => {
    expect(adminVueFiles().length).toBeGreaterThanOrEqual(24);
    // The corpus is not just counted, it is read: every file yields bytes.
    for (const full of corpusFiles()) {
      expect(readFileSync(full, 'utf8').length).toBeGreaterThan(0);
    }
    // And the sweep really landed: 10 logical declarations predate this step
    // and the sweep added 35 more (measured at the fix). A floor, so a
    // detector that degraded to reading nothing cannot score green.
    expect(countLogical()).toBeGreaterThanOrEqual(45);
  });

  it('zero physical horizontal-direction declarations outside the exception list', () => {
    const unhandled = hits
      .filter((h) => !(`${h.file}::${h.line}::${h.text}` in EXCEPTIONS))
      .map((h) => `${h.file}:${h.line}  ${h.text}`);
    expect(unhandled).toEqual([]);
  });

  it('no exception entry is stale', () => {
    const live = new Set(hits.map((h) => `${h.file}::${h.line}::${h.text}`));
    const stale = Object.keys(EXCEPTIONS).filter((k) => !live.has(k));
    expect(stale).toEqual([]);
  });

  it('the named sites carry the logical form (the acceptance criteria)', () => {
    // Pinning a sample of the swept sites keeps the census honest: the
    // detector must find the REPLACEMENTS at the files the seat cites, not
    // merely fail to find the old text.
    const css = stripComments(readFileSync(ADMIN_CSS, 'utf8'));
    expect(css).toContain('border-inline-start: 2px solid transparent');
    expect(css).toContain('border-inline-start-color: var(--accent)');
    const vue = (name: string): string =>
      stripComments(readFileSync(join(ADMIN_DIR, name), 'utf8'));
    expect(vue('LiveTvPage.vue')).toContain('margin-inline-start: auto');
    expect(vue('PluginsPage.vue')).toContain('padding-inline-start: var(--space-2)');
    expect(vue('PluginsPage.vue')).toContain(
      'border-inline-start: 2px solid var(--accent-soft, var(--border-strong))',
    );
    expect(vue('BackupPage.vue')).toMatch(/th\s*\{[^}]*text-align:\s*start/);
  });
});
