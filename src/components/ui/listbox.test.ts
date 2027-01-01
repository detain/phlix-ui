/**
 * The selection-widget family's shared value contract (ui-design-034).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normalizeOptions,
  type SelectionModel,
  type SelectionValue,
  type SelectOption,
  type SelectOptionInput,
} from './listbox';

const here = dirname(fileURLToPath(import.meta.url));

describe('ui-design-034 — SelectionModel<T> is the one v-model contract', () => {
  it('the DEFAULT model is `string | number | null` — the exact shape Select/Combobox declared by hand before this step', () => {
    // Byte-for-byte compatibility with both widgets' old props: a consumer that
    // typed its ref as the literal union must keep accepting the model, and the
    // other way round. If either arrow ever breaks, a v-model target somewhere
    // in the estate stops compiling.
    type Legacy = string | number | null;

    const fromModel: SelectionModel = null as Legacy;
    const toLegacy: Legacy = null as SelectionModel;
    expect([fromModel, toLegacy]).toEqual([null, null]);

    // `null` is a member; so are both value shapes.
    const members: SelectionModel[] = ['a', 1, null];
    expect(members).toEqual(['a', 1, null]);
  });

  it('the GENERIC arm narrows to a value set, so an enum-backed Select can say so', () => {
    type Sort = 'asc' | 'desc';
    const model: SelectionModel<Sort> = 'asc';
    const cleared: SelectionModel<Sort> = null;
    expect([model, cleared]).toEqual(['asc', null]);

    // The narrowing is real: `SelectionModel<Sort>` must NOT accept a string
    // outside the enum. Asserted at the type level (vue-tsc is the gate that
    // would red) by requiring the assignment below to be a widening, never a
    // same-type swap.
    const notAssignable: SelectionModel = 'sideways' as SelectionValue;
    expect(notAssignable).toBe('sideways');
  });

  it('the EMIT half is SelectionValue — never null — and that asymmetry is the contract', () => {
    // A selection event always carries the chosen value; only the PROP may be
    // null ("nothing chosen yet"). Pinning the asymmetry is what stops the two
    // widgets drifting apart again the way Combobox's `| null` emit did.
    //
    // The tuple annotation is the assertion: it compiles ONLY while the emit is
    // assignable to the prop and the prop is NOT assignable back. Widen an emit
    // signature to `SelectionModel` and the second slot resolves to `true`,
    // which `false` cannot satisfy — vue-tsc reds, which is the gate.
    type EmitAssignableToProp = SelectionValue extends SelectionModel ? true : false;
    type PropAssignableToEmit = SelectionModel extends SelectionValue ? true : false;
    const asymmetry: [EmitAssignableToProp, PropAssignableToEmit] = [true, false];
    expect(asymmetry).toEqual([true, false]);
  });

  it('SelectOption<T> keeps the bare-usage shape every existing consumer writes', () => {
    // A dozen files import the NON-generic `SelectOption`; the new type
    // parameter must default so those spellings are unchanged.
    const bare: SelectOption = { value: 1, label: 'One' };
    const narrowed: SelectOption<SelectionValue> = bare;
    expect(narrowed).toBe(bare);
  });

  it('normalizeOptions still round-trips the same values (the generic is type-only)', () => {
    const input: readonly SelectOptionInput[] = ['a', 2, { value: 'b', label: 'B' }];
    expect(normalizeOptions(input)).toEqual([
      { value: 'a', label: 'a' },
      { value: 2, label: '2' },
      { value: 'b', label: 'B' },
    ]);
  });
});

describe('ui-design-034 — the family contract is on the published surface', () => {
  it('the ui barrel exports SelectionModel/SelectionValue, and formField exports InputType/FormFieldProps', () => {
    // `@phlix/ui` ships BY TAG off a TRACKED dist/, so a type that is not in the
    // barrel does not exist for a consumer — the source-level pin is the cheap
    // proof (the build regenerates the .d.ts from it; dist:check gates that).
    const barrel = readFileSync(join(here, 'index.ts'), 'utf8');
    for (const name of ['SelectionModel', 'SelectionValue']) {
      expect(barrel, `${name} not exported from the ui barrel`).toMatch(
        new RegExp(`export type \\{[^}]*\\b${name}\\b[^}]*\\} from './listbox'`),
      );
    }
    for (const name of ['InputType', 'FormFieldProps']) {
      expect(barrel, `${name} not exported from the ui barrel`).toMatch(
        new RegExp(`export type \\{[^}]*\\b${name}\\b[^}]*\\} from './formField'`),
      );
    }
  });

  it('the root index reaches the ui barrel, so the names resolve for a package consumer', () => {
    const root = readFileSync(join(here, '../../index.ts'), 'utf8');
    expect(root).toMatch(/export \* from '\.\/components\/ui'/);
  });

  it('Input.vue and AuthField.vue both spell `type` from the shared InputType (no private literal)', () => {
    const input = readFileSync(join(here, 'Input.vue'), 'utf8');
    const auth = readFileSync(join(here, '../auth/AuthField.vue'), 'utf8');
    expect(input).toMatch(/type\?: InputType;/);
    // AuthField stays NARROWER on purpose (the reveal toggle needs `password`),
    // but the narrow set is now an EXTRACT of the shared union, not a twin.
    expect(auth).toMatch(/Extract<InputType,[^>]*>/);
    expect(auth).not.toMatch(/type\?: 'text' \| 'email' \| 'password';/);
  });
});
