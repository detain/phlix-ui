/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import IndexRail from './IndexRail.vue';
import type { IndexBucket } from '../api/index-buckets';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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
