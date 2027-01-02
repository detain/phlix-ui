/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';
import {
  focusable,
  focusableRegistry,
  installFocusable,
  setSpatialStampsEnabled,
  spatialStampsEnabled,
  createFocusBindingCache,
  __resetForTesting,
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

/* ---------------------------------------------------------------------------
 * S-ui-shell-39 (phlix-ui-shell-036) — the module-global reset seam. The
 * directive's `unmounted` hook deletes what it tracked, but the registry is
 * library-global and NOTHING drained residue outside the unmount path (an
 * entry added directly, or one whose component died without a clean unmount);
 * `stampsEnabled` likewise leaked ON into the next app scope on a multi-app
 * page. This seam is the documented explicit drain for both halves.
 * ------------------------------------------------------------------------- */
describe('S-ui-shell-39 __resetForTesting seam', () => {
  afterEach(() => __resetForTesting());

  it('drains the registry INCLUDING a never-unmounted orphan entry', () => {
    setSpatialStampsEnabled(true);
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable>hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    // The finding's leak shape: an entry with no component lifecycle left to
    // clean it — added outside the directive's unmount path entirely.
    const orphan = document.createElement('div');
    focusableRegistry.add(orphan);
    w.unmount();
    expect(focusableRegistry.has(el)).toBe(false); // landed unmount-delete law
    expect(focusableRegistry.has(orphan)).toBe(true); // unmount never reaches it
    __resetForTesting();
    expect(focusableRegistry.size).toBe(0);
    expect(focusableRegistry.has(orphan)).toBe(false);
  });

  it('returns the stamp flag to the inert boot default (fresh mounts stamp nothing)', () => {
    setSpatialStampsEnabled(true);
    expect(spatialStampsEnabled()).toBe(true);
    __resetForTesting();
    expect(spatialStampsEnabled()).toBe(false);
    const w = mount({
      directives: { focusable },
      template: `<button v-focusable="{ group: 'rail' }">hi</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    expect(el.hasAttribute('data-focusable')).toBe(false);
    expect(el.hasAttribute('tabindex')).toBe(false);
    expect(focusableRegistry.size).toBe(0);
    w.unmount();
  });

  it('two sequential scopes with the seam between start isolated', () => {
    // Scope A: TV-shaped boot — stamps ON, an entry that outlives the unmount.
    setSpatialStampsEnabled(true);
    const a = mount({
      directives: { focusable },
      template: `<button v-focusable>a</button>`,
    });
    expect(focusableRegistry.has(a.find('button').element as HTMLElement)).toBe(true);
    a.unmount();
    focusableRegistry.add(document.createElement('div')); // residue A leaves behind
    __resetForTesting();
    // Scope B: web-shaped boot (host never turns the flag on) — pristine module.
    expect(spatialStampsEnabled()).toBe(false);
    expect(focusableRegistry.size).toBe(0);
    const b = mount({
      directives: { focusable },
      template: `<button v-focusable>b</button>`,
    });
    expect((b.find('button').element as HTMLElement).hasAttribute('data-focusable')).toBe(false);
    b.unmount();
    expect(focusableRegistry.size).toBe(0);
  });
});

/**
 * phlix-ui__pages::S-pages-009 (finding ui-pages-025) — the per-card binding
 * hoist. A `v-for` card that writes `v-focusable="{ group, order: i }"` builds a
 * fresh object literal per card per render; the factory hands out ONE stable
 * object per (group, order, disabled) triple. The render allocates nothing, and
 * the identity only moves when the binding MEANING moves — the transition the
 * directive's `updated` hook must see to re-run `apply` (registry add/drop)
 * when a scroll window flips a card's `disabled`.
 */
describe('createFocusBindingCache — stable per-card bindings [S-pages-009]', () => {
  beforeEach(() => focusableRegistry.clear());
  afterEach(() => setSpatialStampsEnabled(false));

  it('the same (group, order) triple returns the SAME object across calls', () => {
    const binding = createFocusBindingCache();
    const a = binding('photos', 7);
    const b = binding('photos', 7);
    expect(a).toBe(b);
    expect(a).toEqual({ group: 'photos', order: 7 });
  });

  it('a different order or group is a different object', () => {
    const binding = createFocusBindingCache();
    expect(binding('photos', 1)).not.toBe(binding('photos', 2));
    expect(binding('photos', 1)).not.toBe(binding('albums', 1));
  });

  it('flipping disabled changes the identity (the directive must see it) and back', () => {
    const binding = createFocusBindingCache();
    const on = binding('photos', 3, true);
    const off = binding('photos', 3);
    expect(on).not.toBe(off);
    expect(on).toEqual({ group: 'photos', order: 3, disabled: true });
    // The disabled arm is cached too: re-flipping returns the stable objects.
    expect(binding('photos', 3, true)).toBe(on);
    expect(binding('photos', 3)).toBe(off);
  });

  it('a second cache is independent of the first', () => {
    const one = createFocusBindingCache();
    const two = createFocusBindingCache();
    expect(one('photos', 0)).not.toBe(two('photos', 0));
  });

  it('the hoisted binding drives the directive: disabled drops, enabled re-adds on update', async () => {
    // The factory is not decoration: this is the exact lifecycle the windowed
    // photo grid relies on. A card whose band state flips is re-bound to the
    // OTHER cached triple; the identity change is what makes the directive's
    // `updated` hook re-run `apply`, and `apply` is what adds/drops the live
    // registry entry — so the spatial-nav pool stays bounded by the band.
    setSpatialStampsEnabled(true);
    const binding = createFocusBindingCache();
    const inBand = ref(true);
    const w = mount({
      directives: { focusable },
      setup: () => ({ inBand, binding }),
      template: `<button v-focusable="binding('photos', 5, !inBand)">x</button>`,
    });
    const el = w.find('button').element as HTMLElement;
    expect(focusableRegistry.has(el)).toBe(true);

    inBand.value = false; // leaves the band → the disabled arm
    await nextTick();
    expect(focusableRegistry.has(el)).toBe(false);

    inBand.value = true; // re-enters → the enabled arm
    await nextTick();
    expect(focusableRegistry.has(el)).toBe(true);
    w.unmount();
    expect(focusableRegistry.has(el)).toBe(false);
  });
});
