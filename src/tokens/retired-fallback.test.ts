/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * S-design-023 (ui-design-029) — retired-palette fallback guard.
 *
 * The sweep deleted ~180 `var(--token, GHOST)` fallbacks whose second argument
 * encoded the OLD palette: `#f5a524` (solid — and the pre-retune accent ghost),
 * `#f5c518` (the older amber), `#a1a1aa` (zinc ink — the real inks are
 * `--text-muted: #b8ab98` / `--text-subtle: #9a8c79`), `#1a1205` (the old
 * on-accent ink) with its player-chrome near-copy `#1a1206` (the live ink is
 * `--accent-contrast: #2a1804`), the zinc glass `rgba(20, 20, 28, .85)` /
 * `rgba(20, 20, 20, .85)` (the real `--surface-glass-strong` is
 * `rgba(20, 16, 11, 0.82)`), the pre-retune focus ring alpha `.4` (the real
 * `--accent-ring` is `.55`), `--leading-normal` falling back to `1.5` (the
 * token is `1.55`) and `46px` field heights in fallback position. A fallback
 * that disagrees with its token is a ghost: whenever the token fails to
 * resolve (theme retune, missing layer) the retired color silently paints
 * instead of failing loudly. The cure is fallback-less `var()`.
 *
 * This is the acceptance's second bullet — the lint that blocks
 * reintroduction. Posture follows the S-design-003 phantom-ink census in
 * `contrast.test.ts`: enumerate shipped sources from disk, anti-vacuity arms
 * (minimum corpus size + self-conviction probes so a typo'd regex cannot pass
 * by matching nothing), and `.test.ts` is excluded so this guard's own regex
 * literals cannot self-convict.
 */

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Every shipped `.vue`/`.ts`/`.css` source file under `src/` (tests excluded). */
function shippedSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      shippedSources(full, out);
    } else if (/\.(vue|css|ts)$/.test(entry) && !entry.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
}

/** Retired palette ghosts in var() fallback position (whitespace-tolerant). */
const RETIRED_GHOST =
  /var\(\s*--[A-Za-z0-9-]+\s*,\s*(?:#f5a524|#f5c518|#a1a1aa|#1a1205|#1a1206|rgba\(\s*20\s*,\s*20\s*,\s*(?:28|20)\s*,\s*0?\.85\s*\)|rgba\(\s*245\s*,\s*165\s*,\s*36\s*,\s*0?\.4\s*\))\s*\)/gi;

/** `--leading-normal` must never fall back to the retired 1.5 (token: 1.55). */
const RETIRED_LEADING = /var\(\s*--leading-normal\s*,\s*1\.5\s*\)/gi;

/** No retired 46px field-height ghost in fallback position on any token. */
const RETIRED_FIELD_H = /var\(\s*--[A-Za-z0-9-]+\s*,\s*46px\s*\)/gi;

describe('S-design-023 — retired-palette var() fallbacks are extinct in src (ui-design-029)', () => {
  const files = shippedSources(SRC);

  it('the census corpus is large enough to be meaningful', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('zero retired palette ghosts ship in var() fallback position', () => {
    const offenders: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const re of [RETIRED_GHOST, RETIRED_LEADING, RETIRED_FIELD_H]) {
        re.lastIndex = 0;
        for (const m of text.matchAll(re)) {
          offenders.push(`${file.slice(SRC.length + 1)}: ${m[0]}`);
        }
      }
    }
    expect(offenders, `retired-palette fallbacks: ${offenders.join(' | ')}`).toEqual([]);
  });

  // Anti-vacuity: the patterns must convict the exact shapes the sweep removed
  // and spare the fallback-less cure — a silently-broadened or narrowed regex
  // fails here instead of passing the census by matching nothing.
  it('the guard patterns convict ghosts and spare fallback-less var()', () => {
    for (const ghost of [
      'color: var(--text-muted, #a1a1aa);',
      'border-color: var(--accent-ring, #f5a524);',
      'border-bottom-color: var(--accent,#f5c518);',
      'color: var(--accent-contrast, #1a1205);',
      'color: var(--accent-contrast, #1a1206);',
      'background: var(--surface-glass-strong, rgba(20, 20, 28, 0.85));',
      'background: var(--surface-glass-strong, rgba(20,20,20,.85));',
      'box-shadow: 0 0 0 3px var(--accent-ring, rgba(245, 165, 36, 0.4));',
    ]) {
      RETIRED_GHOST.lastIndex = 0;
      expect(RETIRED_GHOST.test(ghost), ghost).toBe(true);
    }
    RETIRED_LEADING.lastIndex = 0;
    expect(RETIRED_LEADING.test('line-height: var(--leading-normal, 1.5);')).toBe(true);
    RETIRED_FIELD_H.lastIndex = 0;
    expect(RETIRED_FIELD_H.test('height: var(--field-height, 46px);')).toBe(true);

    for (const clean of [
      'color: var(--text-muted);',
      'background: var(--surface-glass-strong, rgba(20, 16, 11, 0.82));',
      'line-height: var(--leading-normal);',
      'height: 46px;', // direct declaration — the guard polices fallbacks only
      'color: var(--text-muted, #b8ab98);',
    ]) {
      RETIRED_GHOST.lastIndex = 0;
      RETIRED_LEADING.lastIndex = 0;
      RETIRED_FIELD_H.lastIndex = 0;
      expect(
        RETIRED_GHOST.test(clean) || RETIRED_LEADING.test(clean) || RETIRED_FIELD_H.test(clean),
        `false positive: ${clean}`,
      ).toBe(false);
    }
  });
});
