/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import {
  focusable,
  focusableRegistry,
  installFocusable,
  setSpatialStampsEnabled,
  spatialStampsEnabled,
} from './focusable';

describe('v-focusable directive', () => {
  beforeEach(() => {
    focusableRegistry.clear();
    setSpatialStampsEnabled(true);
  });
  afterEach(() => setSpatialStampsEnabled(false));

  it('mounted: adds to registry, sets tabindex 0 and data-focusable; unmount removes', () => {
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable>hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    // S-ui-shell-21 (phlix-ui-shell-007): `0`, not `-1` — a v-focusable element
    // must join the sequential Tab walk, not just the D-pad registry.
    expect(el.getAttribute('tabindex')).toBe('0');
    expect(el.hasAttribute('data-focusable')).toBe(true);
    expect(focusableRegistry.has(el)).toBe(true);
    w.unmount();
    expect(focusableRegistry.has(el)).toBe(false);
  });

  it('does not clobber an existing tabindex', () => {
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable tabindex="0">hi</button>`,
    });
    expect((w.find('button').element as HTMLElement).getAttribute('tabindex')).toBe('0');
    w.unmount();
    // A host that deliberately keeps elements OUT of the tab order (explicit
    // `-1`, roving tabIndex) still wins over the directive's default `0`.
    const w2 = mount({
      directives: { focusable },
      template: `<button v-focusable tabindex="-1">hi</button>`,
    });
    expect((w2.find('button').element as HTMLElement).getAttribute('tabindex')).toBe('-1');
    w2.unmount();
  });

  it('disabled: tagged but excluded from the registry, and toggles on update', async () => {
    const w = mount({
      directives: { focusable },
      data: () => ({ disabled: true }),
      template: `<button v-focusable="{ disabled }">hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    expect(el.hasAttribute('data-focusable')).toBe(true);
    expect(focusableRegistry.has(el)).toBe(false);
    await w.setData({ disabled: false });
    expect(focusableRegistry.has(el)).toBe(true);
    await w.setData({ disabled: true });
    expect(focusableRegistry.has(el)).toBe(false);
    w.unmount();
  });

  it('stashes group/order as data-attrs', () => {
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable="{ group: 'rail', order: 3 }">hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    expect(el.getAttribute('data-focus-group')).toBe('rail');
    expect(el.getAttribute('data-focus-order')).toBe('3');
    w.unmount();
  });

  it('installFocusable registers the global directive', () => {
    const calls: Array<[string, unknown]> = [];
    const fakeApp = { directive: (name: string, def: unknown) => calls.push([name, def]) } as never;
    installFocusable(fakeApp);
    expect(calls[0][0]).toBe('focusable');
    expect(calls[0][1]).toBe(focusable);
  });
});

// S-ui-pages-24 (phlix-ui-pages-011) — the opt-in law. With the spatial host
// absent (the web server/hub default; the flag is module-false unless a host
// turns it on), the directive must be FULLY INERT: no attribute written, no
// registry membership — the byte-identical web DOM is a hard acceptance bar,
// so this is pinned here, not merely asserted in a review comment.
describe('v-focusable opt-in gate', () => {
  beforeEach(() => {
    focusableRegistry.clear();
    setSpatialStampsEnabled(false);
  });
  afterEach(() => setSpatialStampsEnabled(false));

  it('defaults OFF: stamps nothing, registers nothing', () => {
    expect(spatialStampsEnabled()).toBe(false);
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable="{ group: 'rail', order: 1 }">hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    expect(el.hasAttribute('tabindex')).toBe(false);
    expect(el.hasAttribute('data-focusable')).toBe(false);
    expect(el.hasAttribute('data-focus-group')).toBe(false);
    expect(el.hasAttribute('data-focus-order')).toBe(false);
    expect(focusableRegistry.size).toBe(0);
    w.unmount();
  });

  it('existing tabindex is left untouched while OFF', () => {
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable tabindex="0">hi</button>`,
    });
    expect((w.find('button').element as HTMLElement).getAttribute('tabindex')).toBe('0');
    expect(focusableRegistry.size).toBe(0);
    w.unmount();
  });

  it('the seam flips the behavior both ways', () => {
    expect(spatialStampsEnabled()).toBe(false);
    setSpatialStampsEnabled(true);
    expect(spatialStampsEnabled()).toBe(true);
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable>hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    expect(el.hasAttribute('data-focusable')).toBe(true);
    expect(focusableRegistry.has(el)).toBe(true);
    w.unmount();
    setSpatialStampsEnabled(false);
    expect(spatialStampsEnabled()).toBe(false);
  });

  // r1 MINOR-2 — the flip-OFF unmount leak pin: an element registered while
  // stamps were ON must NOT survive unmount after the flag flips OFF (the
  // module-level Set would otherwise hold a detached node forever).
  it('mount-while-ON -> flip OFF -> unmount leaves the registry EMPTY', () => {
    setSpatialStampsEnabled(true);
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable="{ group: 'rail', order: 1 }">hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    expect(focusableRegistry.has(el)).toBe(true);
    setSpatialStampsEnabled(false);
    w.unmount();
    expect(focusableRegistry.has(el)).toBe(false);
    expect(focusableRegistry.size).toBe(0);
  });
});
