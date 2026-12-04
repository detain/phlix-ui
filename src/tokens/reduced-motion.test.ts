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

  it('keeps both shipped :focus selectors on the ring block (no regression of the 10-foot law)', () => {
    expect(ring.selectors).toContain('[data-tv] :focus');
    expect(ring.selectors).toContain('[data-tv] [data-focusable]:focus');
  });

  it('shares the ring block with the roving active-row marker (phlix-ui-design-030)', () => {
    // One selector list = one declaration block: the referenced row carries the
    // EXACT tokens :focus carries, by construction. (No AAD setter exists on
    // the spatial path — the equivalent marker law is what ships.)
    expect(ring.selectors).toContain('[data-tv] .phlix-menu__item.is-active');
  });

  it('carries the exact ring tokens with outline:none consistency', () => {
    expect(ring.body).toContain('outline: none');
    expect(ring.body).toContain(
      'box-shadow: 0 0 0 3px var(--accent, #f5a524), 0 0 0 5px rgba(0, 0, 0, 0.6);'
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
