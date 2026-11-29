/**
 * Shared admin boundary helpers — pure pins.
 *
 * Additive coverage for the hoisted `isRecord` / `asArray` (finding
 * phlix-ui-admin-037). These assert the exact accept/reject contract every
 * pre-hoist local copy enforced, so the canonical pair can never silently
 * drift from the eleven duplicates it replaced.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { isRecord, asArray } from './boundaries';

describe('isRecord', () => {
  it('accepts plain objects, including the empty one', () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord({ a: 1 })).toBe(true);
    expect(isRecord({ '0': 'array-ish keys are fine, class is not' })).toBe(true);
  });

  it('rejects null — typeof null === "object" is the classic trap', () => {
    expect(isRecord(null)).toBe(false);
  });

  it('rejects arrays — JSON.parse of [..] must not masquerade as a record', () => {
    expect(isRecord([])).toBe(false);
    expect(isRecord([1, 2])).toBe(false);
  });

  it('rejects every non-object primitive and nullish form', () => {
    expect(isRecord(undefined)).toBe(false);
    expect(isRecord('string')).toBe(false);
    expect(isRecord(42)).toBe(false);
    expect(isRecord(true)).toBe(false);
    expect(isRecord(() => undefined)).toBe(false);
    expect(isRecord(Symbol('s'))).toBe(false);
  });

  it('narrows so property access type-checks (compile-time contract)', () => {
    const value: unknown = { connected: true };
    if (!isRecord(value)) {
      throw new Error('narrowing arm not taken');
    }
    // Reaching this line at compile time proves the predicate exposes
    // `Record<string, unknown>` narrowing to call sites.
    expect(value['connected']).toBe(true);
  });
});

describe('asArray', () => {
  it('passes an array through unchanged — same reference, all elements kept', () => {
    const mixed = [{ a: 1 }, 'string', null, 7];
    const result = asArray(mixed);
    expect(result).toBe(mixed);
    expect(result).toHaveLength(4);
  });

  it('coerces every non-array to the empty view', () => {
    expect(asArray(undefined)).toEqual([]);
    expect(asArray(null)).toEqual([]);
    expect(asArray({ 0: 'not an array', length: 1 })).toEqual([]);
    expect(asArray('nope')).toEqual([]);
    expect(asArray(42)).toEqual([]);
  });

  it('returns an empty array for the empty array', () => {
    expect(asArray([])).toEqual([]);
  });
});
