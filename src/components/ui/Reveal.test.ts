/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import Reveal from './Reveal.vue';
import PageTransition from './PageTransition.vue';

function setReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduce && q.includes('reduce'),
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));

describe('Reveal', () => {
  beforeEach(() => setReducedMotion(false));
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders slot content and applies delay/y CSS vars', () => {
    const w = mount(Reveal, { props: { delay: 120, y: 20 }, slots: { default: 'Hi' } });
    expect(w.text()).toContain('Hi');
    const style = w.find('.phlix-reveal').attributes('style') ?? '';
    expect(style).toContain('--reveal-delay: 120ms');
    expect(style).toContain('--reveal-y: 20px');
  });

  it('starts hidden then reveals after a frame', async () => {
    const w = mount(Reveal, { slots: { default: 'X' }, attachTo: document.body });
    expect(w.find('.phlix-reveal').classes()).not.toContain('is-revealed');
    await raf();
    expect(w.find('.phlix-reveal').classes()).toContain('is-revealed');
    w.unmount();
  });

  it('reveals immediately under reduced-motion (no frame wait)', async () => {
    setReducedMotion(true);
    const w = mount(Reveal, { slots: { default: 'X' } });
    await w.vm.$nextTick();
    expect(w.find('.phlix-reveal').classes()).toContain('is-revealed');
  });

  it('whenVisible defers to IntersectionObserver and reveals on intersect', async () => {
    let cb: (e: Array<{ isIntersecting: boolean }>) => void = () => {};
    const observe = vi.fn();
    const disconnect = vi.fn();
    class IOStub {
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
      takeRecords = vi.fn();
      root = null;
      rootMargin = '';
      thresholds = [];
      constructor(c: (e: Array<{ isIntersecting: boolean }>) => void) {
        cb = c;
      }
    }
    (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IOStub;
    const w = mount(Reveal, { props: { whenVisible: true }, slots: { default: 'X' }, attachTo: document.body });
    expect(w.find('.phlix-reveal').classes()).not.toContain('is-revealed');
    expect(observe).toHaveBeenCalled();
    cb([{ isIntersecting: true }]);
    await w.vm.$nextTick();
    expect(w.find('.phlix-reveal').classes()).toContain('is-revealed');
    expect(disconnect).toHaveBeenCalled();
    w.unmount();
    delete (globalThis as unknown as { IntersectionObserver?: unknown }).IntersectionObserver;
  });

  it('honors the tag prop', () => {
    const w = mount(Reveal, { props: { tag: 'section' }, slots: { default: 'X' } });
    expect(w.find('section.phlix-reveal').exists()).toBe(true);
  });
});

describe('PageTransition', () => {
  it('wraps content in a Transition with the mode-specific name', () => {
    const w = mount(PageTransition, { props: { mode: 'slide' }, slots: { default: '<p>page</p>' } });
    expect(w.html()).toContain('page');
  });
});

// S-ui-design-39 / phlix-ui-design-048: the compositing hint must live ONLY
// around the reveal transition. jsdom never applies an SFC's scoped <style>,
// so the CSS contract is pinned off the raw source (repo-proven idiom: see
// CommandPalette.test.ts's import.meta.glob '?raw'), and the reveal BEHAVIOR
// is pinned unchanged at the DOM level.
describe('Reveal — will-change lifetime (phlix-ui-design-048)', () => {
  beforeEach(() => setReducedMotion(false));
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const revealSource = Object.values(
    import.meta.glob('./Reveal.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0];
  const styleBlock = [...revealSource.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
    .map((m) => m[1])
    .join('\n');

  it('pre-intersection base rule carries NO will-change declaration', () => {
    // The finding: every un-revealed element keeps a promoted layer from mount.
    // The resting (pre-intersection) state is the bare .phlix-reveal rule — it
    // must not declare the hint at all.
    const baseRule = /\.phlix-reveal\s*\{[^}]*\}/.exec(styleBlock);
    expect(baseRule, 'expected a .phlix-reveal base style rule in Reveal.vue').toBeTruthy();
    expect(baseRule![0]).not.toMatch(/will-change/);
  });

  it('transition-start class carries the will-change hint', () => {
    // Positive half of the cure: the hint rides the class the IntersectionObserver
    // toggles at intersect time (delay + transition window), so the promotion is
    // in place exactly when the transition is about to run.
    const revealedRule = /\.phlix-reveal\.is-revealed\s*\{[^}]*\}/.exec(styleBlock);
    expect(revealedRule, 'expected a .phlix-reveal.is-revealed style rule in Reveal.vue').toBeTruthy();
    expect(revealedRule![0]).toMatch(/will-change:\s*opacity,\s*transform/);
  });

  it('settled class retires the hint and cascades after the hint rule', () => {
    // EXPECTED-PASS-ON-BASE (guard): the transitionend → settled removal pattern
    // predates this step; pinned so the cure keeps it working — at equal class
    // specificity the later auto rule must win.
    const settledRule = /\.phlix-reveal\.is-settled\s*\{[^}]*\}/.exec(styleBlock);
    expect(settledRule, 'expected a .phlix-reveal.is-settled style rule in Reveal.vue').toBeTruthy();
    expect(settledRule![0]).toMatch(/will-change:\s*auto/);
    expect(styleBlock.indexOf('.phlix-reveal.is-revealed')).toBeLessThan(
      styleBlock.indexOf('.phlix-reveal.is-settled'),
    );
  });

  it('reduced-motion block neutralizes the hint on the class it actually applies', () => {
    // Under prefers-reduced-motion the component sets is-revealed immediately and
    // transitionend never fires (transition: none), so settled is never added.
    // A media override aimed only at the base selector would LOSE to the 0-2-0
    // compound hint rule — the block must reach the same compound selector,
    // else the hint would leak permanently and re-introduce this finding.
    const mediaStart = styleBlock.indexOf('@media (prefers-reduced-motion: reduce)');
    expect(mediaStart).toBeGreaterThanOrEqual(0);
    const mediaBlock = styleBlock.slice(mediaStart);
    expect(mediaBlock).toContain('transition: none');
    expect(mediaBlock).toMatch(/\.phlix-reveal\.is-revealed\s*\{[^}]*will-change:\s*auto/);
  });

  it('every long-lived hint declaration targets the transition-start class', () => {
    // Source-census belt: the promoted declaration exists exactly once (the
    // is-revealed rule) and the retired auto form exactly twice (is-settled +
    // reduced-motion override). Rotating the cure to a different mechanism must
    // re-derive this pin from a measured red, never silently.
    expect((styleBlock.match(/will-change:\s*opacity/g) ?? []).length).toBe(1);
    expect((styleBlock.match(/\.phlix-reveal\.is-revealed\s*\{/g) ?? []).length).toBe(2);
    expect((styleBlock.match(/\.phlix-reveal\s*\{/g) ?? []).length).toBe(2);
  });

  it('DOM behavior unchanged: hint class lands at intersect, retires on transitionend', async () => {
    // EXPECTED-PASS-ON-BASE (guard): the class mechanism itself is untouched by
    // the CSS restructure — resting state carries neither class, intersect adds
    // the hint carrier, transitionend adds the retirement carrier.
    let cb: (e: Array<{ isIntersecting: boolean }>) => void = () => {};
    const observe = vi.fn();
    const disconnect = vi.fn();
    class IOStub {
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
      takeRecords = vi.fn();
      root = null;
      rootMargin = '';
      thresholds = [];
      constructor(c: (e: Array<{ isIntersecting: boolean }>) => void) {
        cb = c;
      }
    }
    (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IOStub;
    const w = mount(Reveal, { props: { whenVisible: true }, slots: { default: 'X' }, attachTo: document.body });
    expect(w.find('.phlix-reveal').classes()).not.toContain('is-revealed');
    expect(w.find('.phlix-reveal').classes()).not.toContain('is-settled');
    expect(observe).toHaveBeenCalled();
    cb([{ isIntersecting: true }]);
    await w.vm.$nextTick();
    expect(w.find('.phlix-reveal').classes()).toContain('is-revealed');
    await w.find('.phlix-reveal').trigger('transitionend');
    expect(w.find('.phlix-reveal').classes()).toContain('is-settled');
    w.unmount();
    delete (globalThis as unknown as { IntersectionObserver?: unknown }).IntersectionObserver;
  });
});
