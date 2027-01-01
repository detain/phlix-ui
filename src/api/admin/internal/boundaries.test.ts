/**
 * Shared admin boundary helpers — pure pins.
 *
 * Additive coverage for the hoisted `isRecord` / `asArray` (finding
 * phlix-ui-admin-037). These assert the exact accept/reject contract every
 * pre-hoist local copy enforced, so the canonical pair can never silently
 * drift from the eleven duplicates it replaced.
 *
 * The `asString` / `asNumber` / `asBool` blocks below are the truth tables
 * for the scalar trio hoisted by S-admin-011 (finding phlix-ui-admin-012):
 * seven drifting private copies collapsed into one pinned semantic each.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import {
  isRecord,
  asRecord,
  asArray,
  asStringArray,
  asString,
  asNumber,
  asBool,
} from './boundaries';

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

// ---------------------------------------------------------------------------
// Scalar trio (phlix-ui-admin-012 / S-admin-011) — truth tables.
//
// Seven admin modules carried private `asString`/`asNumber`/`asBool` copies
// and they disagreed; these pins are the ONE semantic that survived the
// hoist, so a future local duplicate has something to be measured against.
// ---------------------------------------------------------------------------

describe('asString', () => {
  it('passes a real string through, including one that is empty', () => {
    // `''` on the wire is a string the server chose to send, not absence —
    // the networkHealth `error: ''` pin depends on this distinction.
    expect(asString('down')).toBe('down');
    expect(asString('')).toBe('');
  });

  it('treats null and undefined as absence and consults the fallback', () => {
    expect(asString(null)).toBe('');
    expect(asString(undefined)).toBe('');
    expect(asString(null, 'offline')).toBe('offline');
    expect(asString(undefined, 'offline')).toBe('offline');
  });

  it('stringifies a number or a boolean rather than blanking the cell', () => {
    // The PHP side routinely emits "42" where the contract says int; a user
    // id rendered as "42" is honest text, and '' is a hole in the table.
    expect(asString(42)).toBe('42');
    expect(asString(0)).toBe('0');
    expect(asString(true)).toBe('true');
    expect(asString(false)).toBe('false');
    expect(asString(1, 'x')).toBe('1');
  });

  it('degrades the unnameable — array, object, function, symbol — to the fallback', () => {
    expect(asString([1, 2])).toBe('');
    expect(asString({ a: 1 }, 'fallback')).toBe('fallback');
    expect(asString(() => undefined)).toBe('');
    expect(asString(Symbol('s'), 'fb')).toBe('fb');
  });
});

describe('asNumber', () => {
  it('passes a finite number through, including zero', () => {
    expect(asNumber(42)).toBe(42);
    expect(asNumber(0)).toBe(0);
    expect(asNumber(-3.5)).toBe(-3.5);
    expect(asNumber(0, 99)).toBe(0);
  });

  it('converts a numeric string — the state files have always carried them', () => {
    expect(asNumber('120')).toBe(120);
    expect(asNumber(' 42 ')).toBe(42);
    expect(asNumber('-1.5')).toBe(-1.5);
    expect(asNumber('0')).toBe(0);
  });

  it('treats a blank or non-numeric string as absence, not zero', () => {
    expect(asNumber('')).toBe(0);
    expect(asNumber('   ')).toBe(0);
    expect(asNumber('n/a', -1)).toBe(-1);
    expect(asNumber('banana')).toBe(0);
  });

  it('rejects NaN and Infinity instead of poisoning downstream arithmetic', () => {
    expect(asNumber(Number.NaN)).toBe(0);
    expect(asNumber(Number.POSITIVE_INFINITY, 7)).toBe(7);
    expect(asNumber(Number.NaN, 7)).toBe(7);
  });

  it('does NOT coerce booleans: a flag is never a count', () => {
    expect(asNumber(true)).toBe(0);
    expect(asNumber(false, 5)).toBe(5);
  });

  it('degrades null, undefined, arrays, objects and functions to the fallback', () => {
    expect(asNumber(null)).toBe(0);
    expect(asNumber(undefined, 3)).toBe(3);
    expect(asNumber([1], 4)).toBe(4);
    expect(asNumber({ a: 1 }, 4)).toBe(4);
    expect(asNumber(() => undefined)).toBe(0);
  });
});

describe('asBool', () => {
  // 🚨 THE semantic that had to be CHOSEN, not majority-voted
  // (phlix-ui-admin-012). servers.ts tested the wire value first; the
  // networkHealth copy was `typeof === 'boolean' ? value : fallback`, which
  // makes a `fallback = true` call site (servers `online`) report a server
  // the wire says `online: 0` as ONLINE — the ui-admin-004 bug this tree is
  // the cure for. Explicit falsey values answer BEFORE the fallback speaks.
  it('passes a real boolean through, including false', () => {
    expect(asBool(true)).toBe(true);
    expect(asBool(false)).toBe(false);
    // `false` beats even a truthy fallback — this is the ui-admin-004 pin:
    // `online: false` with `fallback = true` must read OFFLINE.
    expect(asBool(false, true)).toBe(false);
  });

  it('reads the falsey wire spellings as false before the fallback is consulted', () => {
    expect(asBool(0)).toBe(false);
    expect(asBool('0')).toBe(false);
    expect(asBool('false')).toBe(false);
    expect(asBool(0, true)).toBe(false);
    expect(asBool('0', true)).toBe(false);
    expect(asBool('false', true)).toBe(false);
  });

  it('reads the truthy wire spellings as true', () => {
    expect(asBool(1)).toBe(true);
    expect(asBool('1')).toBe(true);
    expect(asBool('true')).toBe(true);
    expect(asBool(1, true)).toBe(true);
    expect(asBool('true', false)).toBe(true);
  });

  it('consults the fallback ONLY for missing or unrecognisable values', () => {
    expect(asBool(undefined)).toBe(false);
    expect(asBool(null)).toBe(false);
    expect(asBool(undefined, true)).toBe(true);
    expect(asBool(null, true)).toBe(true);
    expect(asBool('banana')).toBe(false);
    expect(asBool('banana', true)).toBe(true);
    expect(asBool(2, true)).toBe(true);
    expect(asBool([], false)).toBe(false);
    expect(asBool({}, true)).toBe(true);
  });
});
