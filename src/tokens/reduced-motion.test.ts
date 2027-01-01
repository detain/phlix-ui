/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Read the shipped token CSS as a string. (`?raw` is swallowed by the CSS plugin
// under vitest, so read the file directly.) Tokens now live in the standalone
// @phlix/tokens package (single source of truth); resolve its installed index.css.
// Prefer the package's `./css/*` export; fall back to its `src/css/` if a `.css`
// subpath can't be resolved under the test runner's node resolution.
const require = createRequire(import.meta.url);
function resolveTokenCss(name: string): string {
  try {
    return require.resolve(`@phlix/tokens/css/${name}`);
  } catch {
    return join(dirname(require.resolve('@phlix/tokens/package.json')), 'src/css', name);
  }
}
const css = readFileSync(resolveTokenCss('index.css'), 'utf8');

/**
 * R6.5a — lock the GLOBAL reduced-motion kill-switch.
 *
 * `[data-reduced-motion='true'] *` (the attribute is set on <html> by useTheme
 * when the effective motion preference is reduced — OS `prefers-reduced-motion`
 * via the store's 'auto' default, or an explicit 'on') is the load-bearing guard
 * the WHOLE library leans on: it neutralizes every CSS `animation`/`transition`
 * and programmatic smooth-scroll with `!important`, so per-component
 * `@media (prefers-reduced-motion)` blocks are only belt-and-suspenders. If this
 * rule is ever removed or weakened the entire reduced-motion path silently
 * regresses, yet every other unit test would still pass. This test reads the
 * shipped token CSS and fails on that regression.
 *
 * S-ui-shell-22 erratum: @phlix/tokens v0.2.3 re-scoped the rule ELEMENT-side
 * (selector `[data-reduced-motion='true'] *` — no `html` prefix; documented as
 * deliberate in the package). On <html> the selector still matches every
 * element in the document (`*` is descendant-only, so the attribute carrier
 * itself is the single uncovered element — inert for app chrome). The pins
 * below track the shipped text; the negative pin keeps a silent re-widening to
 * a `html[...]`-prefixed rule from passing as "just a refactor".
 */
const flat = css.replace(/\s+/g, ' ');

describe('reduced-motion global kill-switch (@phlix/tokens index.css)', () => {
  it('targets every element + pseudo-element under [data-reduced-motion="true"]', () => {
    expect(flat).toContain("[data-reduced-motion='true'] *");
    expect(flat).toContain("[data-reduced-motion='true'] *::before");
    expect(flat).toContain("[data-reduced-motion='true'] *::after");
    expect(flat).not.toContain("html[data-reduced-motion='true']");
  });

  it('neutralizes animation, transition and smooth-scroll with !important', () => {
    // isolate the rule body so a stray duration elsewhere can't satisfy these
    const start = css.indexOf("[data-reduced-motion='true']");
    expect(start).toBeGreaterThanOrEqual(0);
    const body = css.slice(start, css.indexOf('}', start) + 1).replace(/\s+/g, ' ');

    expect(body).toMatch(/animation-duration:\s*0\.001ms\s*!important/);
    expect(body).toMatch(/animation-iteration-count:\s*1\s*!important/);
    expect(body).toMatch(/transition-duration:\s*0\.001ms\s*!important/);
    expect(body).toMatch(/scroll-behavior:\s*auto\s*!important/);
  });
});

/**
 * phlix-ui-design-030 / S-ui-design-24 — TV active-row ring contract.
 *
 * The 10-foot focus ring must render on the Menu option row the spatial cursor
 * sits on. Measured truth, not assumption: the TV path never sets
 * aria-activedescendant (grep: zero hits in src/composables/, src/directives/
 * and Menu.vue — the engine moves real DOM focus; the repo's AAD users are the
 * combobox-pattern widgets), so Menu's active marker is the roving-tabindex
 * class `.phlix-menu__item.is-active`. jsdom cannot compute a scoped-CSS
 * cascade, so this is the house file-level style-contract idiom (same shape as
 * the kill-switch pins above): read the shipped tv.css and pin the rule.
 */
describe('tv.css — [data-tv] focus ring covers the Menu active row (S-ui-design-24)', () => {
  const tvRaw = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tv.css'), 'utf8');
  // Strip /* */ comments, then split the sheet into "selector { body }" rules.
  const tv = tvRaw.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = tv
    .split('}')
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.includes('{'));

  function ringRule(): { selectors: string[]; body: string } {
    for (const chunk of rules) {
      const brace = chunk.indexOf('{');
      const selectorText = chunk.slice(0, brace);
      const body = chunk.slice(brace + 1);
      if (body.includes('box-shadow')) {
        return {
          selectors: selectorText.split(',').map((s) => s.replace(/\s+/g, ' ').trim()),
          body: body.replace(/\s+/g, ' ').trim(),
        };
      }
    }
    throw new Error('tv.css: no box-shadow rule — the [data-tv] focus ring was removed');
  }
  const ring = ringRule();

  it('rings the interactive set — bare [data-tv] :focus is retired (phlix-ui-shell-055)', () => {
    // The bare arm rang whatever the browser deemed focusable; Firefox makes a
    // scrollable container focusable (AppLayout's <main id="main">), so one
    // focus beat drew a 5px frame around the whole page. The arms now enumerate
    // the interactive set + opt-in tabindex holders (+ the directive tag).
    expect(ring.selectors).not.toContain('[data-tv] :focus');
    for (const arm of [
      '[data-tv] a:focus',
      '[data-tv] button:focus',
      '[data-tv] input:focus',
      '[data-tv] select:focus',
      '[data-tv] textarea:focus',
      '[data-tv] [tabindex]:not([tabindex="-1"]):focus',
      '[data-tv] [data-focusable]:focus',
    ]) {
      expect(ring.selectors, `ring arm missing: ${arm}`).toContain(arm);
    }
  });

  it('structural arms ring interactive nodes and refuse page containers (phlix-ui-shell-055)', () => {
    // jsdom cannot fake :focus user-state, so the contract under test is each
    // :focus arm's STRUCTURAL prefix: an element the structural arms match is
    // exactly an element the shipped selector list can ring on focus.
    const structural = ring.selectors
      .filter((sel) => sel.endsWith(':focus'))
      .map((sel) => sel.slice(0, sel.length - ':focus'.length).trim());
    const host = document.createElement('div');
    host.setAttribute('data-tv', '');
    host.innerHTML = `
      <main id="main"></main>
      <div id="roving" tabindex="-1"></div>
      <div id="tabzero" tabindex="0"></div>
      <div id="spaced" data-focusable></div>
      <a id="link" href="#">x</a>
      <button id="btn">x</button>
      <input id="inp" />
      <select id="sel"></select>
      <textarea id="ta"></textarea>
      <span id="plain">x</span>`;
    document.body.appendChild(host);
    function node(id: string): HTMLElement {
      const el = host.querySelector(`#${id}`);
      if (!(el instanceof HTMLElement)) {
        throw new Error(`fixture node #${id} missing`);
      }
      return el;
    }
    const ringable = (el: HTMLElement): boolean =>
      structural.some((arm) => el.matches(arm));
    try {
      // The bug class: page containers and programmatic-only holders stay dark.
      expect(ringable(node('main'))).toBe(false);
      expect(ringable(node('roving'))).toBe(false);
      expect(ringable(node('plain'))).toBe(false);
      // The law: interactive, opt-in and directive nodes all ring.
      for (const id of ['link', 'btn', 'inp', 'sel', 'ta', 'tabzero', 'spaced']) {
        expect(ringable(node(id)), `expected #${id} to be ringable`).toBe(true);
      }
    } finally {
      host.remove();
    }
  });

  it('shares the ring block with the roving active-row marker (phlix-ui-design-030)', () => {
    // One selector list = one declaration block: the referenced row carries the
    // EXACT tokens :focus carries, by construction. (No AAD setter exists on
    // the spatial path — the equivalent marker law is what ships.)
    expect(ring.selectors).toContain('[data-tv] .phlix-menu__item.is-active');
  });

  it('carries the exact ring tokens with outline:none consistency', () => {
    expect(ring.body).toContain('outline: none');
    // S-design-023 (ui-design-029): the #f5a524 ghost fallback left with the
    // retired-palette sweep. S-design-044 (ui-design-061): the ring COLOUR
    // moved from the raw `var(--accent)` fill to the theme's OWN ring token
    // `--accent-ring`, so a plugin retune reaches the TV cursor like every
    // desktop seat — the WIDTH (3px) and the black underlay are unchanged.
    expect(ring.body).toContain(
      'box-shadow: 0 0 0 3px var(--accent-ring), 0 0 0 5px rgba(0, 0, 0, 0.6);'
    );
  });

  it('never widens a Menu-item selector beyond [data-tv] scope (negative pin)', () => {
    // A bare `.phlix-menu__item.is-active` box-shadow would restyle desktop
    // menus; every rule naming the item must stay TV-scoped.
    for (const chunk of rules) {
      const selectorText = chunk.slice(0, chunk.indexOf('{'));
      for (const sel of selectorText.split(',')) {
        if (sel.includes('.phlix-menu__item')) {
          expect(sel.trim(), `menu-item selector escaped [data-tv]: "${sel.trim()}"`).toContain('[data-tv]');
        }
      }
    }
  });
});

/**
 * phlix-ui-shell-030 / S-ui-shell-22 — [data-tv] TYPE RAMP contract.
 *
 * TV mode re-sized the CONTROLS (--control-h 3.25rem vs comfortable 2.5rem)
 * but left the @phlix/tokens ramp at desktop px — UI body rendered ~15px on
 * the couch next to a 52px button. The fix scales the whole ramp by
 * --tv-type-scale, DERIVED from that same density ratio, with every override
 * written as calc(<package literal> * var(--tv-type-scale)).
 *
 * jsdom cannot compute a custom-property cascade, so these are file-text
 * contract pins (the same house idiom as the ring + kill-switch blocks
 * above): the tv.css overrides are parsed, the installed package literals are
 * parsed, and the ratio itself is RECOMPUTED here from both density sources —
 * a real derived check, never a restated constant.
 */
describe('tv.css — [data-tv] type ramp scales the package literals (S-ui-shell-22)', () => {
  const tvTypeRaw = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tv.css'), 'utf8');

  /** First rule (comment-stripped) whose selector list contains `needle` → normalized body. */
  function ruleBody(src: string, needle: string): string {
    const stripped = src.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const chunk of stripped.split('}')) {
      const brace = chunk.indexOf('{');
      if (brace === -1) {
        continue;
      }
      if (chunk.slice(0, brace).includes(needle)) {
        return chunk.slice(brace + 1).replace(/\s+/g, ' ').trim();
      }
    }
    throw new Error(`no rule with a selector containing "${needle}"`);
  }

  /** Every `--text-*` custom property in a normalized rule body, value trimmed. */
  function textProps(body: string): Map<string, string> {
    const out = new Map<string, string>();
    for (const m of body.matchAll(/(--text-[a-z0-9]+)\s*:\s*([^;]+)/g)) {
      const name = m[1];
      const value = m[2];
      if (name !== undefined && value !== undefined) {
        out.set(name, value.trim());
      }
    }
    return out;
  }

  /** A plain numeric custom property in a normalized rule body (throws if absent). */
  function numberToken(body: string, prop: string, unit: string): number {
    const m = body.match(new RegExp(`--${prop}\\s*:\\s*([0-9.]+)${unit}`));
    if (m === null || m[1] === undefined) {
      throw new Error(`--${prop} not found as a ${unit === '' ? 'unitless' : unit} number`);
    }
    return Number.parseFloat(m[1]);
  }

  const tvBlock = ruleBody(tvTypeRaw, '[data-tv]');
  const pkgRamp = textProps(
    ruleBody(readFileSync(resolveTokenCss('typography.css'), 'utf8'), ':root')
  );
  const comfyBlock = ruleBody(
    readFileSync(resolveTokenCss('density.css'), 'utf8'),
    'comfortable'
  );

  it('covers exactly the package --text-* ramp — no orphan, no fork', () => {
    expect(pkgRamp.size).toBeGreaterThanOrEqual(12);
    const tvRamp = textProps(tvBlock);
    expect([...tvRamp.keys()].sort()).toEqual([...pkgRamp.keys()].sort());
  });

  it('derives --tv-type-scale from the density ratio (REAL math, not a restated constant)', () => {
    const scale = numberToken(tvBlock, 'tv-type-scale', '');
    // Tripwire pins: if either control height drifts, the ratio law changes
    // and the scale must be RE-DERIVED here — a drift can never be silently
    // absorbed by the --tv-type-scale constant.
    expect(numberToken(tvBlock, 'control-h', 'rem')).toBe(3.25);
    expect(numberToken(comfyBlock, 'control-h', 'rem')).toBe(2.5);
    expect(scale).toBeGreaterThan(1);
    expect(scale).toBeCloseTo(3.25 / 2.5, 12);
  });

  it('writes every override as calc(<package literal> * var(--tv-type-scale))', () => {
    const tvRamp = textProps(tvBlock);
    for (const [token, pkgValue] of pkgRamp) {
      expect(
        tvRamp.get(token),
        `${token} forked from the package literal — hand-tuned TV value`
      ).toBe(`calc(${pkgValue} * var(--tv-type-scale))`);
    }
  });

  it('lifts couch body text over the readable floor (finding measured ~15px)', () => {
    const scale = numberToken(tvBlock, 'tv-type-scale', '');
    const basePkg = pkgRamp.get('--text-base');
    if (basePkg === undefined) {
      throw new Error('--text-base missing from the package ramp');
    }
    // Assumes a plain-rem literal at the 16px default root; if the package
    // ever moves --text-base into a clamp(), parseFloat yields NaN and this
    // pin reddens honestly for re-derivation (floor chosen above the ~15px
    // the finding measured, below the derived 19.5px — a margin, not the law).
    expect(Number.parseFloat(basePkg) * scale * 16).toBeGreaterThanOrEqual(18);
  });

  it('does NOT re-scale --leading-* — unitless ratios self-scale with font-size', () => {
    // --leading-* are plain numbers applied per font-size; overriding them on
    // [data-tv] would stack a SECOND factor on already-scaled text.
    expect(tvBlock).not.toMatch(/--leading-[a-z0-9-]+\s*:/);
  });
});
