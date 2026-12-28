/** Shared option model + helpers for Select / Combobox (R0.4c).
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * The minimum shape the navigation helpers below actually read: a list of
 * objects that may carry `disabled`. ui-design-017 (S-design-013) cut the
 * helpers loose from `SelectOption` so a consumer whose model has no `value` /
 * `label` — Menu's `MenuItem` — can share the math instead of forking a
 * private twin. Keyed off `disabled` ONLY (S24): a muted-but-enabled entry
 * stays reachable.
 */
export interface Disableable {
  disabled?: boolean;
}

/**
 * What the two helpers below accept. The `& object` is load-bearing, not
 * decoration: `Disableable` on its own is a WEAK TYPE (every property
 * optional), and TS then refuses any argument whose element type shares no
 * property with it — which is exactly the `{ value, label }` tab shapes
 * Tabs.vue and the admin pages already pass. Intersecting with `object` lifts
 * the weak-type restriction while still rejecting primitives and null, so the
 * signature stays as strict as it was for every existing caller. Do NOT
 * "simplify" this to `readonly Disableable[]`: that reds the typecheck.
 */
type Indexable = readonly (Disableable & object)[];

export interface SelectOption extends Disableable {
  value: string | number;
  label: string;
}

export type SelectOptionInput = SelectOption | string | number;

/** Normalize string/number/option inputs to SelectOption[]. */
export function normalizeOptions(input: readonly SelectOptionInput[]): SelectOption[] {
  return input.map((o) =>
    typeof o === 'object' ? o : { value: o, label: String(o) },
  );
}

/** Next selectable index in `dir` (+1/-1), skipping disabled, wrapping. */
export function nextEnabledIndex(options: Indexable, from: number, dir: 1 | -1): number {
  const n = options.length;
  if (n === 0) return -1;
  let i = from;
  for (let step = 0; step < n; step++) {
    i = (i + dir + n) % n;
    if (!options[i]?.disabled) return i;
  }
  return from;
}

/**
 * First / last enabled index. The 'last' arm scans backward EXPLICITLY
 * rather than delegating to nextEnabledIndex(options, 0, -1): the delegation
 * returned `from` (0) when EVERY option was disabled — a bogus "last" that
 * contradicted 'first''s -1 and let callers focus a disabled row.
 * phlix-ui-design-039 (S-ui-design-31) — pinned in Select.test.ts.
 */
export function edgeEnabledIndex(options: Indexable, edge: 'first' | 'last'): number {
  if (edge === 'first') return nextEnabledIndex(options, -1, 1);
  for (let i = options.length - 1; i >= 0; i--) if (!options[i]?.disabled) return i;
  return -1;
}
