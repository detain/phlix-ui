/**
 * phlix-ui__design::S-design-040 (finding ui-design-056) — the form-primitive
 * family contract, asserted ONCE for all five members.
 *
 * The finding was API drift: `Input`/`AuthField` shipped an inline-error channel
 * and a VISIBLE label, while `Select`/`Combobox`/`Slider` shipped neither and
 * spent their same-named `label` prop on `aria-label`. So the same word meant two
 * different things and a page could fail one field in place but only toast the
 * other three.
 *
 * This file is what stops the drift from coming back. Every case runs the SAME
 * helper (`src/test/formFieldContract.ts`) over every member, so a primitive that
 * grows its own dialect fails here rather than in a per-component test that
 * quietly expects the old one. The last block is a source-level pin: the contract
 * is only shared if the components actually bind through it.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { defineComponent, h, type Component } from 'vue';
import { mount, type VueWrapper } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import Input from '../components/ui/Input.vue';
import AuthField from '../components/auth/AuthField.vue';
import Select from '../components/ui/Select.vue';
import Combobox from '../components/ui/Combobox.vue';
import Slider from '../components/ui/Slider.vue';
import {
  FORM_FIELD_MEMBERS,
  contractViolations,
  readErrorChannel,
  type FormFieldMember,
} from '../test/formFieldContract';

// NOTE: this file lives in `src/__tests__/`, NOT beside `src/test/formFieldContract.ts`.
// `src/test/**` is excluded from coverage (it is test harness, not shipped source), and
// `src/__tests__/vitest-coverage-include.test.ts` fails any source file that has a
// COLOCATED `*.test.ts` yet is excluded from the report — a colocated
// `src/test/formFieldContract.test.ts` reds that guard with
// `expected [ 'src/test/formFieldContract.ts' ] to deeply equal []`. Same rule the
// `src/test/route-match.ts` twin documents at its own top.

const srcRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

const LABEL = 'Volume';
const ERR = 'Enter a number from 1 to 10.';

/** The five members, each with the mount its own required props need. */
const FAMILY: ReadonlyArray<{
  member: FormFieldMember;
  comp: Component;
  base: Record<string, unknown>;
  mount: (props: Record<string, unknown>) => VueWrapper;
}> = [
  {
    member: FORM_FIELD_MEMBERS[0]!,
    comp: Input,
    base: { modelValue: '', label: LABEL },
    mount: (p) => mount(Input, { props: { modelValue: '', ...p } }),
  },
  {
    member: FORM_FIELD_MEMBERS[1]!,
    comp: AuthField,
    base: { modelValue: '', label: LABEL },
    mount: (p) => mount(AuthField, { props: { modelValue: '', label: LABEL, ...p } }),
  },
  {
    member: FORM_FIELD_MEMBERS[2]!,
    comp: Select,
    base: { modelValue: null, options: OPTIONS, label: LABEL },
    mount: (p) => mount(Select, { props: { modelValue: null, options: OPTIONS, ...p } }),
  },
  {
    member: FORM_FIELD_MEMBERS[3]!,
    comp: Combobox,
    base: { modelValue: null, options: OPTIONS, label: LABEL },
    mount: (p) => mount(Combobox, { props: { modelValue: null, options: OPTIONS, ...p } }),
  },
  {
    member: FORM_FIELD_MEMBERS[4]!,
    comp: Slider,
    base: { modelValue: 40, label: LABEL },
    mount: (p) => mount(Slider, { props: { modelValue: 40, ...p } }),
  },
];

/** Mount one member and read its contract surface back through the shared helper. */
function read(
  f: (typeof FAMILY)[number],
  props: Record<string, unknown>,
  state: { hasError: boolean; errorText?: string; label?: string },
) {
  const w = f.mount(props);
  const violations = contractViolations(readErrorChannel(w.element, f.member), f.member, state);
  w.unmount();
  return violations;
}

describe('form-primitive family contract (ui-design-056 / S-design-040)', () => {
  it('binds exactly the five primitives the finding names', () => {
    expect(FAMILY.map((f) => f.member.name)).toEqual([
      'Input',
      'AuthField',
      'Select',
      'Combobox',
      'Slider',
    ]);
  });

  describe.each(FAMILY.map((f) => [f.member.name, f] as const))('%s', (_name, f) => {
    it('renders the family error shape when `error` is set', () => {
      expect(read(f, { label: LABEL, error: ERR }, { hasError: true, errorText: ERR, label: LABEL })).toEqual([]);
    });

    it('renders the family error shape when `error` is clear', () => {
      expect(read(f, { label: LABEL, error: null }, { hasError: false, label: LABEL })).toEqual([]);
    });

    it('heals through the same shape when `error` is cleared', async () => {
      const w = f.mount({ label: LABEL, error: ERR });
      expect(contractViolations(readErrorChannel(w.element, f.member), f.member, { hasError: true, errorText: ERR, label: LABEL })).toEqual([]);
      await w.setProps({ error: null });
      expect(contractViolations(readErrorChannel(w.element, f.member), f.member, { hasError: false, label: LABEL })).toEqual([]);
    });

    it('names the control once, per its own default', () => {
      const w = f.mount({ label: LABEL });
      const ctrl = w.element.querySelector(f.member.control)!;
      if (f.member.labelVisibleByDefault) {
        // Input/AuthField caption by default, so the label IS the name and
        // aria-label must stay off — an aria-label would OVERRIDE the visible
        // text a sighted user reads, which is the defect this half prevents.
        expect(ctrl.hasAttribute('aria-label'), `${f.member.name} must not override its visible label`).toBe(false);
        expect(w.element.querySelector(f.member.label)?.textContent?.trim()).toBe(LABEL);
      } else {
        // The three ARIA widgets have always been named-not-captioned and their
        // consumers paint the caption; the name must come from aria-label.
        expect(ctrl.getAttribute('aria-label')).toBe(LABEL);
        expect(ctrl.hasAttribute('aria-labelledby')).toBe(false);
        expect(w.element.querySelector(f.member.label)).toBeNull();
      }
    });

    it('lets a painted caption BE the name when `labelVisible` is set', () => {
      expect(read(f, { label: LABEL, labelVisible: true }, { hasError: false, label: LABEL })).toEqual([]);
      const w = f.mount({ label: LABEL, labelVisible: true });
      expect(w.element.querySelector(f.member.label)?.textContent?.trim()).toBe(LABEL);
    });

    it('keeps the live region mounted and empty when valid, so an announcement can land in it', () => {
      const w = f.mount({ label: LABEL, error: null });
      const msg = w.element.querySelector(f.member.msg)!;
      expect(msg.getAttribute('aria-live')).toBe('polite');
      expect(msg.textContent).toBe('');
      // Nothing may describe an empty node.
      expect(w.element.querySelector(f.member.control)!.hasAttribute('aria-describedby')).toBe(false);
    });
  });

  it('the three ARIA members accept the error prop the finding says they lacked', () => {
    // Before this step Select/Combobox/Slider had no `error` at all, so a page
    // validating them had nowhere to put the message. `is-invalid` on the root is
    // the observable half of "the prop exists and is wired".
    for (const name of ['Select', 'Combobox', 'Slider'] as const) {
      const f = FAMILY.find((x) => x.member.name === name)!;
      const w = f.mount({ label: LABEL, error: ERR });
      expect(w.element.classList.contains('is-invalid'), `${name} root must carry is-invalid`).toBe(true);
      const ctrl = w.element.querySelector(f.member.control)!;
      expect(ctrl.getAttribute('aria-invalid'), `${name} control must be aria-invalid`).toBe('true');
      expect(ctrl.getAttribute('aria-describedby'), `${name} control must describe the message`).toBeTruthy();
    }
  });

  it('the two native members keep their visible label as the name (no aria-label override)', () => {
    // Contract item 5's native half: an `aria-label` on top of a visible `<label
    // for>` REPLACES what a screen reader reads, so it must stay off.
    for (const name of ['Input', 'AuthField'] as const) {
      const f = FAMILY.find((x) => x.member.name === name)!;
      const w = f.mount({ label: LABEL });
      const ctrl = w.element.querySelector(f.member.control)!;
      expect(ctrl.hasAttribute('aria-label'), `${name} must not override its visible label`).toBe(false);
      const labelEl = w.element.querySelector(f.member.label)!;
      expect(labelEl.getAttribute('for')).toBe(ctrl.getAttribute('id'));
    }
  });

  it.each(FAMILY.map((f) => [f.member.name, f] as const))(
    '%s gives two live instances distinct message ids',
    (_name, f) => {
      // The property is intra-tree uniqueness: a form with two Sliders must not
      // have both `aria-describedby` resolve to the same node. Each `mount()`
      // starts a FRESH app, and Vue's `useId()` restarts its counter per app, so
      // ids repeating ACROSS mounts is expected and proves nothing — the two
      // fields have to share one parent to be a real test.
      const Pair = defineComponent({
        render: () => h('div', [h(f.comp, f.base), h(f.comp, f.base)]),
      });
      const w = mount(Pair);
      const ids = [...w.element.querySelectorAll(f.member.msg)].map((el) => (el as HTMLElement).id);
      expect(ids).toHaveLength(2);
      expect(ids[0]).not.toBe('');
      expect(ids[1]).not.toBe('');
      expect(new Set(ids).size, `${_name}: both instances announce into id ${ids[0]}`).toBe(2);
      for (const id of ids) expect(id.endsWith('-msg'), `id shape: ${id}`).toBe(true);
    },
  );
});

describe('the contract is shared, not copied (source-level pin)', () => {
  const COMPONENTS: ReadonlyArray<[string, string]> = [
    ['Input', 'components/ui/Input.vue'],
    ['AuthField', 'components/auth/AuthField.vue'],
    ['Select', 'components/ui/Select.vue'],
    ['Combobox', 'components/ui/Combobox.vue'],
    ['Slider', 'components/ui/Slider.vue'],
  ];

  it.each(COMPONENTS)('%s binds through formField.ts', (_name, rel) => {
    const src = readFileSync(join(srcRoot, rel), 'utf8');
    // './formField' from a ui/ component, '../ui/formField' from auth/ — both end
    // in the same segment, so that is what the pin checks.
    expect(src, `${rel} must import the shared contract`).toMatch(/from '[^']*\/formField'/);
    // A hand-rolled copy of the aria wiring is how the family drifted in the
    // first place: the error channel must come from errorAria(), never inline.
    expect(src, `${rel} must not hand-roll aria-invalid`).not.toMatch(/:aria-invalid=/);
    expect(src, `${rel} must not hand-roll aria-describedby`).not.toMatch(/:aria-describedby=/);
    expect(src, `${rel} must route the state class through isInvalid()`).toMatch(/isInvalid\(/);
  });

  it('the contract module owns the id suffix and the invalid-state rule in one place', () => {
    const shared = readFileSync(join(srcRoot, 'components/ui/formField.ts'), 'utf8');
    expect(shared).toMatch(/-msg/);
    expect(shared).toMatch(/export function errorAria/);
    expect(shared).toMatch(/export function nameAria/);
    expect(shared).toMatch(/export function nameLabel/);
  });
});
