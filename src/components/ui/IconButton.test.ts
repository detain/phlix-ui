/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import IconButton from './IconButton.vue';

const here = dirname(fileURLToPath(import.meta.url));

describe('IconButton — variant contract', () => {
  it('keeps the four legacy variants rendering', () => {
    for (const variant of ['solid', 'ghost', 'outline', 'subtle'] as const) {
      const w = mount(IconButton, { props: { name: 'menu', label: 'Act', variant } });
      expect(w.find('button').classes()).toContain(`phlix-iconbtn--${variant}`);
    }
  });

  // phlix-ui-design-039 (S-ui-design-31): the danger variant Button.vue always
  // had. Token-clean law (phlix-tokens-016): the surface derives from
  // --error directly — a --danger* fork silently leaves floor engines bare.
  it('renders the danger variant with the accessible label intact', () => {
    const w = mount(IconButton, { props: { name: 'menu', label: 'Delete', variant: 'danger' } });
    const btn = w.find('button');
    expect(btn.classes()).toContain('phlix-iconbtn--danger');
    expect(btn.attributes('aria-label')).toBe('Delete');
  });

  it('styles danger as the Button.vue twin: --error, theme-aware AA ink, color-mix steps, @supports fallback', () => {
    const sfc = readFileSync(join(here, 'IconButton.vue'), 'utf8');
    // phlix-ui-design-002 (S-design-002): the ink is theme-aware — the dark
    // themes wear the estate contrast ink on the coral, Daylight keeps white
    // on its deep red; the ladder steps away from the ink via --shade-toward.
    expect(sfc).toMatch(/\.phlix-iconbtn--danger \{ background: var\(--error\); color: var\(--text-on-accent\); --shade-toward: #fff; box-shadow: var\(--shadow-1\); \}/);
    expect(sfc).toMatch(/\[data-theme='daylight'\] \.phlix-iconbtn--danger \{ color: #fff; --shade-toward: #000; \}/);
    expect(sfc).toMatch(/color-mix\(in srgb, var\(--error\) 85%, var\(--shade-toward\)\)/);
    expect(sfc).toMatch(/color-mix\(in srgb, var\(--error\) 70%, var\(--shade-toward\)\)/);
    expect(sfc).toContain('@supports not (color: color-mix(in srgb, red, blue))');
    // The docblock names the retired forks; the CSS itself must not carry any.
    expect(sfc).not.toMatch(/var\(--danger/);
  });
});
