/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Sheet from './Sheet.vue';

/**
 * S-ui-design-23 (design-028): the close affordance's accessible name must come
 * from the i18n catalog, not a hard-coded "Close" literal. Sheet teleports its
 * panel to <body> (Modal.test.ts precedent), so assertions query the document.
 */

afterEach(() => {
  document.body.innerHTML = '';
});

function mountSheet(messages: Record<string, unknown> | null = null) {
  return mount(Sheet, {
    props: { modelValue: true, title: 'Panel' },
    slots: { default: 'Body' },
    attachTo: document.body,
    global: { provide: { phlixConfig: messages ? { messages } : null } },
  });
}

describe('Sheet — close button name through the catalog (S-ui-design-23 / design-028)', () => {
  it('close button takes the English catalog value byte-identically', () => {
    mountSheet();
    const close = document.body.querySelector('.phlix-sheet__header button[aria-label]');
    expect(close?.getAttribute('aria-label')).toBe('Close');
  });

  it('a consumer catalog renames the close button (renders through the catalog, not a literal)', () => {
    mountSheet({ common: { close: 'Schließen' } });
    const close = document.body.querySelector('.phlix-sheet__header button[aria-label]');
    expect(close?.getAttribute('aria-label')).toBe('Schließen');
  });

  it('hideClose still removes the affordance entirely (pin unchanged by the routing)', () => {
    mount(Sheet, {
      props: { modelValue: true, title: 'Panel', hideClose: true },
      attachTo: document.body,
      global: { provide: { phlixConfig: null } },
    });
    expect(document.body.querySelector('.phlix-sheet__header button')).toBeNull();
  });
});

/**
 * phlix-ui-design-042 (S-ui-design-34) — dvh viewport sizing with vh fallback.
 *
 * The bottom sheet's max-height must track the mobile dynamic viewport via
 * `dvh`, with the bare-`vh` declaration kept as the preceding fallback for
 * engines without `dvh` support. CSS-contract convention (Modal.test.ts S05
 * precedent): read the raw SFC and assert the declaration pair and its order.
 */
describe('Sheet — bottom panel max-height is a vh→dvh fallback pair (phlix-ui-design-042)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Sheet.vue'), 'utf8');
  const block = src.match(/\.phlix-sheet--bottom \.phlix-sheet__panel\s*\{([\s\S]*?)\}/);
  const body = block ? block[1] : '';

  it('declares both the vh fallback and the dvh max-height on the bottom panel', () => {
    expect(block, '.phlix-sheet--bottom .phlix-sheet__panel rule exists').toBeTruthy();
    expect(body).toMatch(/max-height:\s*85vh;/);
    expect(body).toMatch(/max-height:\s*85dvh;/);
  });

  it('keeps the vh declaration BEFORE the dvh one (fallback precedes override)', () => {
    const vhAt = body.search(/max-height:\s*85vh\b/);
    const dvhAt = body.search(/max-height:\s*85dvh\b/);
    expect(vhAt, 'vh fallback present').toBeGreaterThanOrEqual(0);
    expect(dvhAt, 'dvh override present and after the vh fallback').toBeGreaterThan(vhAt);
  });
});
