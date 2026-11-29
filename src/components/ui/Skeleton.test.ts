/**
 * S-ui-design-20 (phlix-ui-design-024) — the Skeleton shimmer must be
 * paint-cheap: a compositor-driven TRANSFORM slide on a pseudo-overlay, never
 * a background-position repaint (which dirties paint every animation frame).
 *
 * Per the S232 doctrine (src/test/builtCss.ts) the behavioural pins read the
 * SHIPPED stylesheet — the bytes consumers install — while the step's grep
 * acceptance ("no background-position keyframes remain in the two files") is
 * pinned at the source level too. The reduced-motion law (animation disabled)
 * and the public API (variant classes, aria-hidden, sizing props) are pinned
 * so the cure cannot silently trade them away.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readBuiltCss, scopedRuleBodies } from '../../test/builtCss';
import Skeleton from './Skeleton.vue';

const HERE = dirname(fileURLToPath(import.meta.url));
const skelSource = readFileSync(join(HERE, 'Skeleton.vue'), 'utf8');
const builtCss = readBuiltCss('style.css');

/** Full body text of every `@keyframes` block whose header matches `nameRe`. */
function keyframesBodies(css: string, nameRe: RegExp): string[] {
  const out: string[] = [];
  const re = /@keyframes\s+[A-Za-z0-9_-]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    if (!nameRe.test(m[0])) continue;
    let i = m.index + m[0].length;
    while (i < css.length && css[i] !== '{') i++;
    let depth = 0;
    const open = i;
    for (; i < css.length; i++) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    out.push(css.slice(open + 1, i));
  }
  return out;
}

/** Bodies of every `@media (prefers-reduced-motion: reduce)` block in `css`. */
function reducedMotionBodies(css: string): string[] {
  const out: string[] = [];
  const re = /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    let depth = 1;
    let i = m.index + m[0].length;
    while (i < css.length && depth > 0) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') depth--;
      i++;
    }
    out.push(css.slice(m.index + m[0].length, i - 1));
  }
  return out;
}

describe('S-ui-design-20 — shimmer is transform-driven (compositor), not background-position (paint)', () => {
  it('source pin: Skeleton.vue carries no background-position at all', () => {
    expect(skelSource).not.toMatch(/background-position/);
  });

  it('source pin: the shimmer keyframes keep their name through the cure', () => {
    expect(skelSource).toMatch(/@keyframes\s+phlix-skel-shimmer\s*\{/);
  });

  it('built pin: the shipped phlix-skel-shimmer keyframes animate transform', () => {
    const blocks = keyframesBodies(builtCss, /^@keyframes\s+phlix-skel-shimmer/);
    expect(blocks.length, 'dist/style.css must ship a phlix-skel-shimmer keyframes').toBe(1);
    expect(blocks[0]).toMatch(/transform:\s*translate/);
    expect(blocks[0]).not.toMatch(/background-position/);
  });

  it('built pin: the animation rides a pseudo/overlay layer, not the base box', () => {
    expect(builtCss).toMatch(
      /\.phlix-skel\[data-v-[0-9a-f]+\]::?(?:before|after)\{[^}]*animation:[^;}]*phlix-skel-shimmer/,
    );
    // The base element must no longer animate: every rule whose selector is
    // exactly `.phlix-skel[data-v-*]` carries no animation declaration.
    const bodies = scopedRuleBodies(builtCss, '.phlix-skel');
    expect(bodies.length).toBeGreaterThan(0);
    for (const body of bodies) {
      expect(body).not.toMatch(/animation/);
    }
  });

  it('built pin: reduced-motion still disables the shimmer, on the layer that animates', () => {
    const killed = reducedMotionBodies(builtCss).some((b) =>
      /\.phlix-skel\[data-v-[0-9a-f]+\]::?(?:before|after)[^{]*\{[^}]*animation:\s*none/.test(b),
    );
    expect(killed, 'prefers-reduced-motion must set animation:none on the shimmer overlay').toBe(true);
  });
});

describe('Skeleton public API unchanged (variant classes, aria-hidden, sizing props)', () => {
  it('default rect variant: phlix-skel + phlix-skel--rect, aria-hidden', () => {
    const w = mount(Skeleton);
    const root = w.find('.phlix-skel');
    expect(root.exists()).toBe(true);
    expect(root.classes()).toContain('phlix-skel--rect');
    expect(root.attributes('aria-hidden')).toBe('true');
  });

  it('rect honours width/height/radius props as inline sizing', () => {
    const w = mount(Skeleton, { props: { width: '120px', height: '40px', radius: '9px' } });
    const style = w.find('.phlix-skel').attributes('style') ?? '';
    expect(style).toContain('width: 120px');
    expect(style).toContain('height: 40px');
    expect(style).toContain('border-radius: 9px');
  });

  it('text variant: lines spans with the ragged last line, wrapper aria-hidden', () => {
    const w = mount(Skeleton, { props: { variant: 'text', lines: 3, width: '80%' } });
    const lines = w.findAll('.phlix-skel--text');
    expect(lines).toHaveLength(3);
    expect(w.find('.phlix-skel-text').attributes('aria-hidden')).toBe('true');
    expect(lines[2].attributes('style')).toContain('width: 60%');
    expect(lines[0].attributes('style')).toContain('width: 80%');
  });

  it('circle variant keeps phlix-skel--circle', () => {
    const w = mount(Skeleton, { props: { variant: 'circle' } });
    expect(w.find('.phlix-skel--circle').exists()).toBe(true);
  });
});
