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

/**
 * The value space of the selection-widget family. An option's `value` — and
 * therefore anything a Select/Combobox writes back through `v-model` — is a
 * string or a number: the two shapes a native form value can hold. Named once
 * here so no widget re-spells it (ui-design-034).
 */
export type SelectionValue = string | number;

/**
 * ui-design-034 (phlix-ui__design::S-design-026) — the ONE v-model contract for
 * the selection family (`Select`, `Combobox`).
 *
 * `null` is a first-class member and means "nothing is chosen" — the state every
 * consumer starts a filter in (`<Select v-model="sortBy">` before the viewer
 * picks). It is NOT the same thing as `''` or `0`, which are real choices the
 * widgets must be able to distinguish from "unset", which is exactly why the
 * model is nullable rather than defaulted to an empty string.
 *
 * THE TWO HALVES ARE DELIBERATELY ASYMMETRIC:
 *   prop  `modelValue: SelectionModel<T>`  — may be null (nothing chosen yet)
 *   emit  `update:modelValue: T`           — never null (a selection event
 *                                            always carries the chosen value)
 * Both widgets now spell that pair from these two names. Before this step they
 * disagreed: `Select` declared the nullable prop and a non-null emit, while
 * `Combobox` declared nullable on BOTH — a null it never actually emitted (its
 * only emit site passes `o.value`), so a `Combobox` consumer had to null-guard
 * a callback that cannot deliver null, and a `Select` one could not. The pair
 * above is what both implementations do; the generic is there so a consumer
 * whose option set is an enum (`SelectionModel<'asc' | 'desc'>`) can say so.
 */
export type SelectionModel<T extends SelectionValue = SelectionValue> = T | null;

export interface SelectOption<T extends SelectionValue = SelectionValue> extends Disableable {
  value: T;
  label: string;
}

/**
 * What `options` accepts. The `T` defaults to `SelectionValue`, so every
 * existing `readonly SelectOptionInput[]` site keeps compiling unchanged.
 */
export type SelectOptionInput<T extends SelectionValue = SelectionValue> = SelectOption<T> | T;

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

/**
 * What the typeahead arm can search: the same `disabled` skip rule as the
 * navigation helpers, plus a `label` to prefix-match. Menu's `MenuItem` and
 * the normalized `SelectOption` both satisfy this structurally — which is
 * exactly why the arm is keyed off this shape instead of `SelectOption`
 * (the S-design-013 seam lesson, applied to the jump math).
 */
export interface TypeaheadLabelled extends Disableable {
  label: string;
}

/** Handle returned by {@link createTypeahead}. */
export interface Typeahead {
  /**
   * Feed one printable character. Returns the index of the first ENABLED
   * option whose label starts with the accumulated (lower-cased) buffer, or
   * -1 on a miss. On a miss the buffer is cleared IMMEDIATELY
   * (phlix-ui-design-036: a keystroke that matches nothing must not leave
   * stale prefix chars biasing every following search until the idle timer);
   * the caller's active row stays wherever it last matched.
   */
  jump(options: readonly TypeaheadLabelled[], ch: string): number;
  /** Drop the buffer and the pending idle timer (call on unmount). */
  dispose(): void;
}

/**
 * The shared printable-key typeahead arm (ui-design-059 / S-design-043).
 *
 * This is the machinery that lives INLINE in Select.vue — buffer
 * accumulation, case-insensitive prefix match over the enabled rows, the
 * `idleMs` (600ms default) window before the buffer goes stale, and the
 * miss-clears-buffer law (phlix-ui-design-036) — extracted so Menu.vue can
 * consume it too. Select.vue's own twin is NOT folded into this call in
 * S-design-043 (the seat's file list is Menu.vue + listbox.ts); the
 * behavioral law is identical and Menu.test.ts mirrors the Select suite, so
 * the pair stays honest until a consolidation step unifies the call sites.
 *
 * The arm owns the buffer and its timer and NOTHING else: opening a closed
 * panel, writing the active index and scrolling are caller-side, because the
 * open contracts genuinely differ (Select opens on type from its trigger;
 * Menu's printable keys only act on an already-open panel).
 */
export function createTypeahead(idleMs = 600): Typeahead {
  let buffer = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    jump(options, ch) {
      buffer += ch.toLowerCase();
      clearTimeout(timer);
      timer = setTimeout(() => (buffer = ''), idleMs);
      const match = options.findIndex(
        (o) => !o.disabled && o.label.toLowerCase().startsWith(buffer),
      );
      if (match < 0) buffer = '';
      return match;
    },
    dispose() {
      clearTimeout(timer);
      buffer = '';
    },
  };
}
