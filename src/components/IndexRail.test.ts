/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import IndexRail from './IndexRail.vue';
import type { IndexBucket } from '../api/index-buckets';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readBuiltCss } from '../test/builtCss';

describe('IndexRail', () => {
  const make = (buckets: IndexBucket[]) =>
    mount(IndexRail, { props: { buckets } });

  it('renders one button per bucket', () => {
    const w = make([
      { key: 'A', label: 'A', offset: 0, count: 5 },
      { key: 'B', label: 'B', offset: 5, count: 3 },
    ]);
    expect(w.findAll('button')).toHaveLength(2);
  });

  it('disables buttons with count=0', () => {
    const w = make([{ key: 'A', label: 'A', offset: 0, count: 0 }]);
    expect(w.find('button').attributes('disabled')).toBeDefined();
  });

  it('emits jump with offset on click', async () => {
    const w = make([{ key: 'B', label: 'B', offset: 10, count: 2 }]);
    await w.find('button').trigger('click');
    expect(w.emitted('jump')).toEqual([[10]]);
  });

  it('shows label text', () => {
    const w = make([{ key: '1990s', label: '1990s', offset: 0, count: 20 }]);
    expect(w.text()).toContain('1990s');
  });

  it('uses custom ariaLabel when provided', () => {
    const w = make([
      { key: '#', label: '#', offset: 0, count: 0, ariaLabel: 'Jump to non-alphabetic titles (0)' },
    ]);
    expect(w.find('button').attributes('aria-label')).toBe('Jump to non-alphabetic titles (0)');
  });

  it('falls back to label-based aria-label when ariaLabel not provided', () => {
    const w = make([{ key: 'A', label: 'A', offset: 0, count: 5 }]);
    expect(w.find('button').attributes('aria-label')).toBe('Jump to A (5)');
  });
});

/**
 * S-ui-design-21 (phlix-ui-design-025) — WEB-PERF R-003 cure. The rail is
 * `position: fixed` and always mounted beside the bucket grid; a live
 * blur(8px) there repaints the blurred region every frame on the lowest-end
 * estate webviews (tizen/roku-adjacent). The resting rail must use the solid
 * semi-transparent `--surface-glass-strong` token (same cure idiom as the
 * FilterBar sticky bar); blur is permitted only on hover/overlay transient
 * variants — none ship here (the hover pill already rests on --surface-3).
 * Source-level pins are the ratified convicting shape; see the full probe
 * note in FilterBar.test.ts (jsdom does not resolve scoped SFC <style>).
 */
describe('IndexRail — no resting backdrop-filter (S-ui-design-21)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './IndexRail.vue'), 'utf8');

  /** The base `.index-rail { … }` resting rule (media-query twin cannot match:
   *  the lookbehind excludes compound/child shapes and this is the first hit). */
  const base = /(?<![\w.-])\.index-rail\s*\{([^}]*)\}/.exec(src);

  it('carries no backdrop-filter on the resting fixed .index-rail rule', () => {
    expect(base).not.toBeNull();
    expect(base![1]).not.toMatch(/[-\w]*backdrop-filter\s*:/);
  });

  it('backs the resting rail with the solid semi-transparent glass-strong token', () => {
    expect(base![1]).toMatch(/background:\s*var\(--surface-glass-strong/);
  });

  it('ships no backdrop-filter declaration anywhere in the component (no hover/overlay variant needs it)', () => {
    expect(src).not.toMatch(/[-\w]*backdrop-filter\s*:/);
  });
});

/**
 * phlix-ui-design-046 / S-design-034 (TV-014) — the 10-foot hit-box floor.
 *
 * Acceptance: "under data-tv the computed hit box >= --tv-control-min
 * (geometry test)". jsdom computes neither scoped-SFC CSS nor custom-property
 * substitution, so per the ratified Slider geometry doctrine (Slider.test.ts,
 * phlix-ui-design-061) this is the computed-geometry assertion restated at its
 * parseable ground: the two numbers a real [data-tv] host resolves are parsed
 * from the shipped sources and compared — the pill's em geometry against the
 * TV control tier — and the shipped rule is verified in the built stylesheet
 * (S232 built arm).
 *
 * The floor reads `var(--tv-control-min, var(--control-h, 3.25rem))`: the
 * acceptance token FIRST (S-design-021 owns filing it into tv.css and locks
 * that file; this step must not), falling through to tv.css's own TV-tier
 * --control-h, then to its literal mirror for a token-less bundle. So today
 * the chain resolves to the tier, and the day design-021 ships the token the
 * pills adopt it with no edit here — derivation, not a fork.
 */
describe('IndexRail — TV hit-box floor (phlix-ui-design-046)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const sfc = readFileSync(join(here, './IndexRail.vue'), 'utf8');
  const style = sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? '';
  const tvRaw = readFileSync(join(here, '../tokens/tv.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

  /** The [data-tv] floor rule over the jump pills (both selector arms). */
  const floorRule = style.match(
    /\[data-tv\]\s*\.index-rail__btn\s*,\s*\[data-tv\]\s*\[class\$="__btn"\]\s*\{([^}]*)\}/,
  );

  /** One CSS length → px at the 16px root the tv.css arrow figures assume. */
  function px(len: string): number {
    const m = len.trim().match(/^([\d.]+)(rem|px)$/);
    if (!m) throw new Error(`unparseable CSS length: ${len}`);
    return Number(m[1]) * (m[2] === 'rem' ? 16 : 1);
  }

  /** Value of a custom property inside tv.css's [data-tv] block. */
  function tvVar(name: string): string {
    const m = tvRaw.match(new RegExp(`--${name}:\\s*([^;]+);`));
    if (!m) throw new Error(`tv.css [data-tv] block must declare --${name}`);
    return m[1].trim();
  }

  it('ships the floor rule, scoped to [data-tv] on BOTH selector arms', () => {
    expect(floorRule, '[data-tv] floor rule over the jump pills').toBeTruthy();
  });

  it('derives the floor from --tv-control-min first, falling through to the TV tier', () => {
    const chain = 'var(--tv-control-min, var(--control-h, 3.25rem))';
    // Whitespace-tolerant: the authored chain is the contract, minification
    // is pinned separately by the built arm below.
    for (const prop of ['min-width', 'min-height'] as const) {
      const m = new RegExp(`${prop}:\\s*([^;]+);`).exec(floorRule![1]);
      expect(m, `floor rule declares ${prop}`).toBeTruthy();
      expect(m![1].replace(/\s+/g, ' ').trim()).toBe(chain);
    }
  });

  it('mirrors tv.css exactly: the chain terminal equals the [data-tv] --control-h tier', () => {
    // If the tier moves, this reddens and the literal mirror must rotate —
    // the same drift law as the Slider fallback pins.
    const tier = tvVar('control-h');
    expect(px(tier)).toBe(52);
    const terminal = floorRule![1].match(/var\(--control-h,\s*([\d.]+rem)\)/);
    expect(terminal, 'chain carries the tier literal').toBeTruthy();
    expect(terminal![1]).toBe(tier);
  });

  it('convicts the pre-cure geometry: the bare pill is below the TV tier', () => {
    // height 1.4em on the rail's --text-2xs font-size; tv.css scales that
    // ramp by --tv-type-scale. ~20px at the TV type scale — the finding's
    // "~22px pills", i.e. the floor is load-bearing under data-tv.
    const scale = Number(tvVar('tv-type-scale'));
    const text2xsRem = Number(/calc\(([\d.]+)rem\s*\*/.exec(tvVar('text-2xs'))![1]);
    const pillH = 1.4 * text2xsRem * scale * 16;
    expect(pillH).toBeLessThan(px(tvVar('control-h')));
  });

  it('meets the acceptance: resolved TV hit box >= the TV control tier', () => {
    // With --tv-control-min absent (today) the chain resolves to --control-h;
    // min-* beats the 1.4em basis (true floor, S-ui-pages-38 idiom), so the
    // computed hit box is exactly the tier. >= --tv-control-min holds by
    // construction the moment design-021 files the token at or under tier.
    expect(px(tvVar('control-h'))).toBeGreaterThanOrEqual(52);
    expect(px(tvVar('control-h'))).toBeGreaterThanOrEqual(44); // WCAG 2.5.5 target size
  });

  it('leaves pointer hosts byte-identical: base pill rule keeps its original em geometry', () => {
    const base = /\.index-rail__btn,\s*\[class\$="__btn"\]\s*\{([^}]*)\}/.exec(style);
    expect(base, 'base pill rule').toBeTruthy();
    // The pre-cure basis (its own min-width:1.5em included) stands untouched;
    // nothing of the floor chain leaks into the non-scoped rule.
    expect(base![1]).toMatch(/height:\s*1\.4em/);
    expect(base![1]).toMatch(/min-width:\s*1\.5em/);
    expect(base![1]).not.toMatch(/min-height\s*:/);
    expect(base![1]).not.toMatch(/--tv-control-min/);
  });

  it('ships the floor in the built stylesheet (S232 built arm)', () => {
    const css = readBuiltCss('style.css');
    const m = /\[data-tv\][^{]*index-rail__btn[^{]*\{([^}]*)\}/.exec(css);
    expect(m, 'dist/style.css carries the [data-tv] index-rail floor').toBeTruthy();
    expect(m![1]).toMatch(/min-width:var\(--tv-control-min,var\(--control-h,3\.25rem\)\)/);
    expect(m![1]).toMatch(/min-height:var\(--tv-control-min,var\(--control-h,3\.25rem\)\)/);
  });
});

/**
 * phlix-ui__design::S-design-041 (finding ui-design-057) — RTL honesty at the
 * IndexRail seat. The rail docked to a physical `right: var(--space-1)` and its
 * hover/focus full-label pill hung off a physical `right: calc(100% + 4px)`, so
 * under a right-to-left writing mode the rail stayed on the visual right while
 * the page mirrored around it, and the pill slid the wrong way. Both edges are
 * now `inset-inline-end`, byte-identical in LTR (== right) and mirrored under
 * rtl.
 *
 * The proof is the repo-proven dir-flip snapshot (UserMenu.test.ts /
 * S-shell-049, scrub-rtl.test.ts / S-player-051): jsdom's getComputedStyle
 * resolves `inset-inline-end` per inherited direction (probe-verified on this
 * install). The rail edge is `var(--space-1)` with NO fallback, so the token is
 * declared on the test root (the probe's own finding: a declared custom
 * property substitutes fine, so the fallback-less var is measurable); the pill's
 * `calc(100% + 4px)` needs no token. A physical `right:` could never mirror, so
 * the rtl half is the teeth; the ltr half is the identical-rendering guarantee.
 */
describe('IndexRail — dir=rtl mirror snapshot (S-design-041)', () => {
  const railSrc = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), './IndexRail.vue'),
    'utf8',
  );
  const railStyle = /<style scoped>([\s\S]*?)<\/style>/.exec(railSrc)?.[1] ?? '';

  let styleEl: HTMLStyleElement | null = null;
  afterEach(() => {
    styleEl?.remove();
    styleEl = null;
    document.body.innerHTML = '';
  });

  function inject() {
    styleEl = document.createElement('style');
    styleEl.textContent = railStyle;
    document.head.appendChild(styleEl);
  }

  it('the rail docks to the inline-end edge and mirrors across dir', () => {
    inject();
    // --space-1 has no CSS fallback; declare it on the root so jsdom resolves
    // the edge to a deterministic pixel (probe: a declared custom property
    // substitutes correctly under getComputedStyle).
    const root = document.createElement('div');
    root.style.setProperty('--space-1', '4px');
    document.body.appendChild(root);
    const rail = document.createElement('nav');
    rail.className = 'index-rail';
    root.appendChild(rail);

    root.setAttribute('dir', 'ltr');
    expect(getComputedStyle(rail).right, 'ltr: rail at the physical right edge').toBe('4px');
    expect(getComputedStyle(rail).left, 'ltr: no left edge constrained').toBe('auto');
    root.setAttribute('dir', 'rtl');
    expect(getComputedStyle(rail).left, 'rtl: rail mirrors to the left edge').toBe('4px');
    expect(getComputedStyle(rail).right, 'rtl: right edge released').toBe('auto');
  });

  it('the full-label pill hangs off the inline-end edge and mirrors across dir', () => {
    inject();
    const root = document.createElement('div');
    document.body.appendChild(root);
    const btn = document.createElement('button');
    btn.className = 'index-rail__btn';
    const pill = document.createElement('span');
    pill.className = 'index-rail__full';
    btn.appendChild(pill);
    root.appendChild(btn);

    root.setAttribute('dir', 'ltr');
    expect(getComputedStyle(pill).right, 'ltr: pill off the right edge').toBe('calc(100% + 4px)');
    expect(getComputedStyle(pill).left, 'ltr: no left edge constrained').toBe('auto');
    root.setAttribute('dir', 'rtl');
    expect(getComputedStyle(pill).left, 'rtl: pill mirrors to the left edge').toBe('calc(100% + 4px)');
    expect(getComputedStyle(pill).right, 'rtl: right edge released').toBe('auto');
  });

  it('both shipped rules carry the logical edge, not a physical right (census)', () => {
    const railRule = /(?<![\w.-])\.index-rail\s*\{([^}]*)\}/.exec(railStyle)?.[1] ?? '';
    expect(railRule, 'base rail rule must be present').not.toBe('');
    expect(railRule).toMatch(/inset-inline-end:/);
    expect(railRule).not.toMatch(/(^|[;{\s])right\s*:/);

    const pillRule = /\.index-rail__full\s*\{([^}]*)\}/.exec(railStyle)?.[1] ?? '';
    expect(pillRule, 'pill rule must be present').not.toBe('');
    expect(pillRule).toMatch(/inset-inline-end:/);
    expect(pillRule).not.toMatch(/(^|[;{\s])right\s*:/);
  });
});
