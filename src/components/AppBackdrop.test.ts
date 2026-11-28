/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import AppBackdrop from './AppBackdrop.vue';

function setMedia(reduceMotion = false, reduceData = false) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: (reduceMotion && q.includes('reduced-motion')) || (reduceData && q.includes('reduced-data')),
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe('AppBackdrop', () => {
  beforeEach(() => setMedia(false, false));
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders grain + vignette by default, ambient only when requested', async () => {
    const w = mount(AppBackdrop);
    await w.vm.$nextTick();
    expect(w.find('.phlix-backdrop__grain').exists()).toBe(true);
    expect(w.find('.phlix-backdrop__vignette').exists()).toBe(true);
    expect(w.find('.phlix-backdrop__ambient').exists()).toBe(false);
  });

  it('renders ambient color glow when ambient + ambientColor given', async () => {
    const w = mount(AppBackdrop, { props: { ambient: true, ambientColor: '#f5a524' } });
    await w.vm.$nextTick();
    const amb = w.find('.phlix-backdrop__ambient');
    expect(amb.exists()).toBe(true);
    // browsers normalize #f5a524 → rgb(245, 165, 36)
    expect(amb.attributes('style')).toMatch(/radial-gradient/);
    expect(amb.attributes('style')).toContain('245, 165, 36');
  });

  it('uses a blurred poster image for ambient when ambientImage given', async () => {
    const w = mount(AppBackdrop, { props: { ambient: true, ambientImage: 'https://x/p.jpg' } });
    await w.vm.$nextTick();
    const amb = w.find('.phlix-backdrop__ambient');
    expect(amb.classes()).toContain('is-image');
    expect(amb.attributes('style')).toContain('p.jpg');
  });

  it('renders nothing when disabled', async () => {
    const w = mount(AppBackdrop, { props: { enabled: false, ambient: true, ambientColor: '#fff' } });
    await w.vm.$nextTick();
    expect(w.find('.phlix-backdrop__grain').exists()).toBe(false);
    expect(w.find('.phlix-backdrop__vignette').exists()).toBe(false);
    expect(w.find('.phlix-backdrop__ambient').exists()).toBe(false);
  });

  it('auto-disables under prefers-reduced-motion', async () => {
    setMedia(true, false);
    const w = mount(AppBackdrop, { props: { ambient: true, ambientColor: '#fff' } });
    await w.vm.$nextTick();
    expect(w.find('.phlix-backdrop__grain').exists()).toBe(false);
    expect(w.find('.phlix-backdrop__ambient').exists()).toBe(false);
  });

  it('auto-disables under prefers-reduced-data', async () => {
    setMedia(false, true);
    const w = mount(AppBackdrop);
    await w.vm.$nextTick();
    expect(w.find('.phlix-backdrop__grain').exists()).toBe(false);
  });

  it('is decorative (aria-hidden on each rendered layer)', async () => {
    const w = mount(AppBackdrop, { props: { ambient: true, ambientColor: '#fff' } });
    await w.vm.$nextTick();
    expect(w.find('.phlix-backdrop__grain').attributes('aria-hidden')).toBe('true');
    expect(w.find('.phlix-backdrop__vignette').attributes('aria-hidden')).toBe('true');
    expect(w.find('.phlix-backdrop__ambient').attributes('aria-hidden')).toBe('true');
  });

  it('sanitizes a malicious ambientImage URL (no url() breakout)', async () => {
    const w = mount(AppBackdrop, {
      props: { ambient: true, ambientImage: 'x.jpg") ; background: red; --x:url("y' },
    });
    await w.vm.$nextTick();
    const style = w.find('.phlix-backdrop__ambient').attributes('style') ?? '';
    // the injected quote/paren are percent-encoded → no breakout out of url(...)
    expect(style).not.toContain('background: red'); // not a real declaration
    expect(style).toContain('%22'); // encoded "
    expect(style).toContain('%29'); // encoded )
  });

  it('scales grain opacity by intensity', async () => {
    const w = mount(AppBackdrop, { props: { intensity: 0.5 } });
    await w.vm.$nextTick();
    expect(w.find('.phlix-backdrop__grain').attributes('style')).toContain('* 0.5');
  });
});

// phlix-ui-design-049 (Low): the grain layer declared `mix-blend-mode: overlay`
// across the fixed viewport, forcing everything beneath it out of the fast
// compositing path continuously. The grain is a static texture — it composites
// through the existing inline opacity binding (var(--grain-opacity) × intensity)
// alone. Source-census pins follow the Reveal.test.ts (design-048) idiom: the
// raw SFC is read, the scoped style block extracted, and the grain rule grepped.
describe('AppBackdrop — grain compositing (phlix-ui-design-049)', () => {
  const backdropSource = Object.values(
    import.meta.glob('./AppBackdrop.vue', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  )[0];
  const styleBlock = [...backdropSource.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
    .map((m) => m[1])
    .join('\n');

  // The selector appears in two rules (the shared position/containment group
  // and the grain declaration) — join every body so the census covers both,
  // independent of rule order.
  const grainRules = [...styleBlock.matchAll(/\.phlix-backdrop__grain\s*\{[^}]*\}/g)]
    .map((m) => m[0])
    .join('\n');

  it('grain rule composites opacity-only — no blend-mode declaration anywhere in the style block', () => {
    // The finding's own location: a viewport-wide blend on the grain rule.
    expect(grainRules, 'expected a .phlix-backdrop__grain style rule in AppBackdrop.vue').toBeTruthy();
    expect(grainRules).not.toMatch(/mix-blend-mode\s*:/);
    // Census belt: no surviving blend declaration in any backdrop rule.
    expect(styleBlock).not.toMatch(/mix-blend-mode\s*:/);
  });

  it('grain texture is pre-blended neutral noise (no color cast under plain opacity)', () => {
    // feTurbulence emits colorful RGBA static — cheap to hide under `overlay`,
    // but under plain opacity it would tint the page. The cure pre-blends the
    // neutral grain INTO the SVG (the finding's named alternative: "plain
    // opacity (or pre-blend into the SVG/PNG)"), so the desaturated filter
    // step must be present in the data URI the grain rule paints.
    expect(grainRules).toMatch(/feColorMatrix[^"]*saturate/);
  });
});
