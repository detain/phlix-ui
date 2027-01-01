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
 * Coerce an `unknown` wire value to a plain object record.
 *
 * The total-function companion to {@link isRecord}: a value that is not a
 * record (including `null`, an array and every primitive) degrades to the
 * empty view `{}` instead of throwing, so a caller can address keys on
 * whatever the wire actually sent. Use this for a NESTED object the payload
 * declares but does not guarantee — `asRecord(payload['relay'])` — rather
 * than writing `payload['relay'] as Raw ?? {}`, which admits any non-null
 * value (a string, an array) into the record position and lets a downstream
 * key read return nonsense (phlix-ui-admin-043).
 */
export function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

/**
 * Coerce an `unknown` wire value to an array of plain object records.
 *
 * A non-array yields `[]`. Individual elements that are not records are
 * DROPPED (phlix-ui-admin-010): a JSON array may legally carry `null` —
 * PHP's `json_encode` of a list with a removed element, or a row the server
 * hydrated to nothing — and the old `value as Record<string, unknown>[]`
 * cast handed that `null` straight to every per-row normalizer, which then
 * dereferenced `raw['id']` and threw a `TypeError` out of what this module's
 * own docblock promises is a degrading boundary. Dropping a row that cannot
 * be a row is the same posture `{}` takes for a non-record object: the list
 * gets shorter, nothing throws, and no caller has to remember the guard.
 */
export function asArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

/**
 * Coerce an `unknown` wire value to an array of strings.
 *
 * Per-element narrowing for the many wire fields declared `string[]` whose
 * container IS guarded but whose elements never were: a tag list carrying
 * one number renders `NaN`-ish text, and `values.join(', ')` over a `null`
 * element is fine while a `.toLowerCase()` on it throws. Non-string elements
 * are dropped rather than stringified — stringifying `null` into a tag or a
 * genre invents a value the server never named (phlix-ui-admin-010,
 * `CatalogPlugin.tags`).
 */
export function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}
