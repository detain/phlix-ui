/** Shared inline-error + label contract for the form-primitive family (R0.4).
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * ui-design-056 (phlix-ui__design::S-design-040) — ONE error/label contract for
 * the five form primitives: `Input`, `AuthField`, `Select`, `Combobox`, `Slider`.
 *
 * WHY THIS EXISTS
 * ---------------------------------------------------------------------------
 * The family had drifted into two dialects. `Input` (via ui__webux M19) and
 * `AuthField` shipped an inline-error channel — an `error` prop that puts
 * `is-invalid` on the root, `aria-invalid` + `aria-describedby` on the control,
 * and announces the message through a persistent `aria-live` region — and they
 * painted a VISIBLE label. `Select`, `Combobox` and `Slider` shipped NEITHER:
 * they took the same-named `label` prop and spent it on `aria-label`, so the
 * word meant "visible caption" in one file and "screen-reader-only name" in
 * another, and a page could not fail one of those three fields in place at all.
 *
 * That is a contract bug, not five cosmetic ones: the same page that validates
 * a form shows one failure under the field and routes the other three to the
 * toast stack. This module is where the pattern is decided ONCE; every
 * primitive binds through it, and `src/test/formFieldContract.ts` asserts the
 * identical shape for all five so the drift cannot silently return.
 *
 * THE CONTRACT
 * ---------------------------------------------------------------------------
 * 1. `error?: string | null`, default `null`, on every member of the family.
 * 2. `error` truthy → root carries `is-invalid`, the control carries
 *    `aria-invalid="true"`, and the control's `aria-describedby` names the
 *    message node, which holds the text.
 * 3. `error` falsy → NONE of those three appear. The message node stays mounted
 *    and EMPTY: an `aria-live` region that mounts with content is not reliably
 *    announced (the region must exist before the text arrives), and the
 *    reserved `min-height` is what stops the form jumping when a field fails.
 *    `aria-describedby` is deliberately NOT pointed at the empty node — a
 *    description that resolves to nothing is noise on every focus.
 * 4. The message node id is always `${fieldId}-msg`, from `useFormField` below.
 * 5. `label` is the accessible NAME and comes from exactly ONE source, so no
 *    widget ever names itself twice: when the label is painted it wins
 *    (`<label for>` on a native control, `aria-labelledby` on an ARIA one) and
 *    `aria-label` is dropped; when it is not painted, `aria-label` carries it.
 *
 * The five primitives keep their own BEM class names (`.phlix-input__error`,
 * `.authfield__msg`, …) because consumers' CSS and pinned tests already bind to
 * them — the contract is the STRUCTURE and the aria wiring, which is what the
 * shared helper can actually guarantee.
 */
import { computed, useId, type ComputedRef } from 'vue';

/**
 * ui-design-034 (phlix-ui__design::S-design-026) — the restricted `type` set for
 * the native control a form primitive wraps.
 *
 * This lives in the family-contract module rather than in `Input.vue` because the
 * set is SHARED: `Input` accepts all of it, and `AuthField` accepts a declared
 * SUBSET of it (`Extract<InputType, …>`, so the auth card's password-reveal
 * toggle stays tied to a type that actually means "secret"). Spelling the set
 * once is what keeps the two props — the same name, on sibling primitives — from
 * drifting into two dialects again, which is the whole reason this module exists.
 *
 * The set is the input types whose VALUE SHAPE the family's model can carry
 * (`string | number`) and whose controls it styles and wires. A date/time/color/
 * file/range control needs its own value model and is deliberately out: reaching
 * for one is a different component, not a wider union.
 */
export type InputType =
  | 'text'
  | 'search'
  | 'email'
  | 'password'
  | 'tel'
  | 'url'
  | 'number';

/** Props every member of the form-primitive family carries (contract items 1, 5). */
export interface FormFieldProps {
  /** Accessible name for the control; see `labelVisible` for whether it also paints. */
  label?: string;
  /** Inline validation message; when set the control renders invalid and describes it. */
  error?: string | null;
  /**
   * Render `label` as visible text as well as the accessible name.
   *
   * The DEFAULT IS PER-WIDGET AND LOAD-BEARING: `Input`/`AuthField` have always
   * painted their label, so they default to `true`; `Select`/`Combobox`/`Slider`
   * have always been aria-only and their consumers paint their own caption
   * (`AppearanceSettings.vue` prints `settings.cardSize` in an `.aps__label`
   * SPAN and passes the same string to `Slider` for the name alone), so those
   * three default to `false`. Flipping the default on any of them would either
   * double the visible text or delete it. What this step unifies is the SEMANTICS
   * — one prop, one rule, everywhere — not every widget's rendered pixels.
   */
  labelVisible?: boolean;
}

/** The three ids a form primitive needs, all derived from one instance seed. */
export interface FormFieldIds {
  /** Id of the control itself (what a native `<label for>` points at). */
  fieldId: ComputedRef<string>;
  /** Id of the visible label node (what an ARIA control's `aria-labelledby` names). */
  labelId: ComputedRef<string>;
  /** Id of the inline-error message node (contract item 4). */
  msgId: ComputedRef<string>;
}

/**
 * The id triple for one field, derived from an existing instance seed.
 *
 * This is where contract item 4 (`${fieldId}-msg`) lives, so the suffix law is
 * written once. `Select`/`Combobox` already own a `useId()` seed that their
 * option-list ids are built from (`${baseId}-list`, `${baseId}-opt-0`), and a
 * component must not call `useId()` twice just to name its error node — that
 * would renumber every id the widget publishes. They pass their existing seed
 * here instead.
 */
export function fieldIds(seed: string | ComputedRef<string>): FormFieldIds {
  const fieldId = computed(() => (typeof seed === 'string' ? seed : seed.value));
  return {
    fieldId,
    labelId: computed(() => `${fieldId.value}-label`),
    msgId: computed(() => `${fieldId.value}-msg`),
  };
}

/**
 * Instance ids for one field, minting the seed. Call from `setup`.
 *
 * `override` lets a consumer pin the control id the way `AuthField` always has
 * (`:id="…"`), and `prefix` keeps that component's published id shape
 * (`authfield-…`) byte-identical to what it rendered before this module existed
 * — the helper must not be the reason a rendered id changes.
 */
export function useFormField(
  opts: { override?: () => string | undefined; prefix?: string } = {},
): FormFieldIds {
  const uid = useId();
  return fieldIds(computed(() => opts.override?.() ?? `${opts.prefix ?? ''}${uid}`));
}

/** Root half of the error channel: the state class every member puts on its wrapper. */
export function isInvalid(error?: string | null): boolean {
  return !!error;
}

/**
 * Control half of the error channel (contract items 2–3). Bind with `v-bind` on
 * the element that owns the accessible name/value — the `<input>`, the
 * `role="combobox"` trigger, the `role="slider"` box.
 */
export function errorAria(
  error: string | null | undefined,
  msgId: string,
): { 'aria-invalid': 'true' | undefined; 'aria-describedby': string | undefined } {
  return {
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? msgId : undefined,
  };
}

/**
 * Accessible-name wiring for a member the contract cannot point a `labelledby`
 * at: `Input` and `AuthField` wrap a native `<input>`, which `<label for>` names
 * on its own. So they need only the FALLBACK half of contract item 5 — when the
 * label is not painted, `aria-label` carries the name; when it is, the native
 * label does and `aria-label` must stay off (a redundant `aria-label` overrides
 * the visible text and is the classic "screen reader says something different
 * from what is on screen" defect).
 */
export function nameLabel(label: string | undefined, labelVisible: boolean): string | undefined {
  return labelVisible ? undefined : label || undefined;
}

/**
 * Accessible-name wiring for an ARIA widget — one a native `<label for>` cannot
 * point at, because `for` only addresses labelable elements (`input`, `button`,
 * `select`, `textarea`, `output`, `meter`, `progress`) and a `role="slider"` or
 * `role="listbox"` host is a `div`.
 *
 * Returns `aria-labelledby` when the label paints (the visible text IS the name)
 * and falls back to `aria-label` when it does not. Exactly one key is ever set,
 * which is the whole point: `Switch.vue` already ships this shape and its test
 * pins `aria-label` to be UNDEFINED when a visible label provides the name —
 * that assertion is now the family rule rather than one component's quirk.
 */
export function nameAria(
  label: string | undefined,
  labelId: string,
  labelVisible: boolean,
): { 'aria-labelledby': string | undefined; 'aria-label': string | undefined } {
  return label && labelVisible
    ? { 'aria-labelledby': labelId, 'aria-label': undefined }
    : { 'aria-labelledby': undefined, 'aria-label': label || undefined };
}
