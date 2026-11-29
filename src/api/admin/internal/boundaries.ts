/**
 * Shared boundary-narrowing helpers for the `src/api/admin` modules.
 *
 * Hoisted from eleven drifting local copies (finding phlix-ui-admin-037):
 * seven modules declared their own `isRecord`, four their own `asArray`.
 * Every copy was semantically identical — one canonical pair now keeps the
 * audit surface at a single place. The helpers stay total functions: a value
 * that fails the check coerces to the empty view (`{}` / `[]`) instead of
 * throwing, exactly matching the pre-hoist behavior at every call site.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * Narrow an `unknown` wire value to a plain object record.
 *
 * Rejects `null` and arrays: neither is a record, and silently accepting a
 * JSON array here would let `[1,2]` masquerade as `{ '0': 1, '1': 2 }` in
 * every key-addressing normalizer downstream.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Coerce an `unknown` wire value to an array of plain object records.
 *
 * A non-array yields `[]`; individual non-record elements are kept as-is,
 * per the pre-hoist contract — consumers narrow each element with their own
 * field guards.
 */
export function asArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
}
