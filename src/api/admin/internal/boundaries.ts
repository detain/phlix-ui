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
 * The scalar trio below (`asString` / `asNumber` / `asBool`) is the second
 * hoist under the same precedent, and the drift here was NOT cosmetic
 * (finding phlix-ui-admin-012, step S-admin-011): seven modules carried their
 * own copies and they disagreed. `asBool` existed twice with different rules,
 * and the permissive one is the only shape that survives the ui-admin-004 bug
 * class, so it is what is pinned. Each pinned semantic below is the one the
 * MAJORITY of the copies already enforced, so the migration is behaviour-
 * preserving everywhere except at the two copies named in their docblocks.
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

/**
 * Coerce an `unknown` wire value to a string.
 *
 * **Pinned semantic (phlix-ui-admin-012 / S-admin-011).** A real string passes
 * through untouched; `null`/`undefined` (the two ways JSON spells "absent") and
 * anything unnameable (an array, an object, a symbol) take the caller's
 * `fallback`; a `number` or `boolean` is stringified, because the server's PHP
 * side routinely emits `"42"` where the contract says `int` and a user id or a
 * title rendered as `42` is honest text while `''` is a blank cell.
 *
 * This is the semantic FIVE of the seven local copies enforced
 * (`dashboard.ts`, `history.ts`, `hubDashboard.ts`, `metrics.ts`, `servers.ts`).
 * Two copies were stricter and now follow the majority: `cast.ts` returned `''`
 * for a number, which blanked a `device_id` the wire had merely typed loosely,
 * and `networkHealth.ts` fell through to its fallback for both — a status the
 * server sent as anything but a string rendered as the fallback word rather
 * than the value. No call site in either module depended on the stricter
 * answer; their suites pass unchanged.
 */
export function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
}

/**
 * Coerce an `unknown` wire value to a finite number.
 *
 * **Pinned semantic (phlix-ui-admin-012 / S-admin-011).** A `number` passes
 * only when `Number.isFinite` accepts it, so `NaN` and `Infinity` — which JSON
 * cannot carry but a hand-built object can — degrade to the fallback instead of
 * poisoning every arithmetic downstream of them. A numeric `string` is
 * converted, because the state files and `FROM_UNIXTIME`-shaped payloads have
 * historically carried numbers as strings (see the `latencyMs: '120'` pin in
 * `networkHealth.test.ts`); a blank or whitespace-only string is absence, not
 * zero. Everything else takes the caller's `fallback`.
 *
 * Six of the seven local copies already agreed on this exact tree; the
 * outlier was `cast.ts`, whose `typeof === 'number' && isFinite` test threw
 * away a stringified volume or duration. Booleans are deliberately NOT
 * coerced: `asNumber(true)` is the fallback, so no call site can mistake a
 * flag for a count.
 */
export function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

/**
 * Coerce an `unknown` wire value to a boolean.
 *
 * **Pinned semantic (phlix-ui-admin-012 / S-admin-011) — the one that had to
 * be chosen, not merely majority-voted.** `asBool` existed exactly twice and
 * the two copies disagreed, and the difference is a shipped bug class:
 *
 * - `servers.ts` tested the wire value FIRST and only reached `fallback` for
 *   something it could not read.
 * - `networkHealth.ts` was `typeof value === 'boolean' ? value : fallback` —
 *   every non-boolean fell back.
 *
 * The strict copy is unsafe at a `fallback = true` call site, which is what
 * `servers.ts:78/:100` pass for `online`: a server the wire reports with
 * `online: 0` or `online: 'false'` reads as **online** under the strict rule,
 * because the fallback wins over a value that was present and said "no". That
 * is ui-admin-004 — the offline-constant bug this repo already paid for — and
 * the tree below is the cure, so it is the one pinned here. Explicit falsey
 * wire values (`false`, `0`, `'0'`, `'false'`) yield **false before the
 * fallback is consulted**; explicit truthy ones (`1`, `'1'`, `'true'`) yield
 * true; only a missing or unrecognisable value reaches `fallback`.
 *
 * Adopting it changes `networkHealth.ts`, where every `asBool` call site uses
 * the default `fallback = false`: a `stale: 1` or `connected: 'true'` now reads
 * true instead of false. That is the value the server sent, so the module's
 * own test note ("String 'true' falls back to false") describes the defect
 * this hoist removes — and no test in that suite feeds a non-boolean to a
 * boolean field, so its pins all hold unchanged.
 */
export function asBool(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 0 || value === '0' || value === 'false') return false;
  if (value === 1 || value === '1' || value === 'true') return true;
  return fallback;
}
