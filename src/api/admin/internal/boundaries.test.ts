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
import { isRecord, asRecord, asArray, asStringArray } from './boundaries';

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
  // 🚨 CONTRACT ROTATION (phlix-ui-admin-010 / S-admin-010). This block used
  // to pin `asArray(mixed) === mixed` — "individual non-record elements are
  // kept as-is, per the pre-hoist contract". That pin was accurate about the
  // code and pinned the defect: every consumer of the returned array
  // dereferences `row['id']`, so a legal `null` element (which `json_encode`
  // of a gapped PHP list emits) threw a `TypeError` out of the module whose
  // own docblock promises it "degrades rather than throwing". Non-records are
  // now DROPPED, so the promise is the behaviour. The records that survive
  // are still the SAME objects, not clones — the array is new, its elements
  // are not.
  it('keeps every record element by reference', () => {
    const rowA = { a: 1 };
    const rowB = { b: 2 };
    const result = asArray([rowA, rowB]);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe(rowA);
    expect(result[1]).toBe(rowB);
  });

  it('DROPS non-record elements instead of handing them to a per-row deref', () => {
    const row = { a: 1 };
    const mixed = [row, 'string', null, 7, undefined, [1, 2]];
    const result = asArray(mixed);
    expect(result).toEqual([row]);
    // A new array, not the caller's: the elements are shared, the spine is not.
    expect(result).not.toBe(mixed);
  });

  it('is the null-row guard the acceptance names: a list with a null row cannot throw', () => {
    // The exact shape ui-admin-010 charged: `servers.ts` mapped
    // `(data as Raw[]).map(toServerListItem)` over an array that legally
    // contained `null`, and `toServerListItem` dereferenced `r['id']`.
    const derefEveryRow = (rows: Record<string, unknown>[]): unknown[] =>
      rows.map((r) => r['id']);
    expect(() => derefEveryRow(asArray([{ id: 1 }, null, { id: 3 }]))).not.toThrow();
    expect(derefEveryRow(asArray([{ id: 1 }, null, { id: 3 }]))).toEqual([1, 3]);
  });

  it('coerces every non-array to the empty view', () => {
    expect(asArray(undefined)).toEqual([]);
    expect(asArray(null)).toEqual([]);
    expect(asArray({ 0: 'not an array', length: 1 })).toEqual([]);
    expect(asArray('nope')).toEqual([]);
    expect(asArray(42)).toEqual([]);
  });

  it('returns an empty array for the empty array, and for an all-non-record array', () => {
    expect(asArray([])).toEqual([]);
    expect(asArray([null, null])).toEqual([]);
  });
});

describe('asRecord', () => {
  it('passes a plain record through by reference', () => {
    const rec = { connected: true };
    expect(asRecord(rec)).toBe(rec);
  });

  it('degrades every non-record — including null and an array — to the empty view', () => {
    expect(asRecord(null)).toEqual({});
    expect(asRecord(undefined)).toEqual({});
    expect(asRecord('down')).toEqual({});
    expect(asRecord([1, 2])).toEqual({});
    expect(asRecord(7)).toEqual({});
  });

  it('is what makes a nested-leg key read safe (ui-admin-043)', () => {
    // The pre-fix shape was `d['relay'] as Raw ?? {}`, which admitted the
    // STRING `"down"` into the record position; `toRelayHealth` then read
    // `.connected` off a string and reported "not connected" for a payload
    // that merely had the wrong shape.
    const d: Record<string, unknown> = { relay: 'down', hub: [] };
    expect(() => asRecord(d['relay'])['connected']).not.toThrow();
    expect(asRecord(d['relay'])['connected']).toBeUndefined();
    expect(asRecord(d['hub'])).toEqual({});
  });
});

describe('asStringArray', () => {
  it('keeps only real strings, in order', () => {
    expect(asStringArray(['a', 1, null, 'b', undefined, ['c']])).toEqual(['a', 'b']);
  });

  it('degrades a non-array to the empty list', () => {
    expect(asStringArray('mon,tue')).toEqual([]);
    expect(asStringArray(null)).toEqual([]);
    expect(asStringArray({ 0: 'a', length: 1 })).toEqual([]);
  });

  it('never stringifies a non-string into an invented value', () => {
    // `String(null)` would hand the UI a tag literally named "null"; the
    // `CatalogPlugin.tags` card does `tag.toLowerCase()`, which throws on the
    // raw value instead. Dropping is the only honest third option.
    expect(asStringArray([null, 0, false])).toEqual([]);
  });
});
