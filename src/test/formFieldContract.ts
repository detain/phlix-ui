/** a11y/test shared helper for the form-primitive family contract (ui-design-056).
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * The testable half of the contract in `src/components/ui/formField.ts`: given a
 * rendered field, read its error/label markup and report every way it departs
 * from the family shape.
 *
 * WHY THIS IS A SEPARATE MODULE, AND WHY IT TOUCHES NO VUE
 * ---------------------------------------------------------------------------
 * The contract's whole point is that five primitives render ONE pattern, so the
 * assertion must be written ONCE — a per-component copy would let each file
 * drift into its own expectations and the suite would stay green exactly when
 * the drift returns. It is also deliberately free of `vitest`, `@vue/test-utils`
 * and `@playwright/test` imports and reads only `Element`: the unit suite can
 * hand it `mount(Comp).element` and the a11y suite (`e2e/a11y.spec.ts`) can hand
 * it a locator element from a real browser, and both are checking the same rule.
 * It returns a list of human-readable violations instead of throwing, so each
 * caller asserts with its own framework (`toEqual([])` under vitest,
 * `expect(… ).toEqual([])` under Playwright).
 *
 * The five members keep their own BEM class names (`.authfield__msg` predates the
 * family and consumers' CSS binds to it), so the per-member selectors live here
 * as DATA — that is the one place the naming drift is allowed to exist.
 */

/** One member of the form-primitive family, described by its rendered selectors. */
export interface FormFieldMember {
  /** Human name, for the violation text. */
  name: string;
  /** Selector for the component ROOT (carries `is-invalid`). */
  root: string;
  /** Selector for the CONTROL that carries the aria wiring. */
  control: string;
  /** Selector for the always-mounted inline-error node. */
  msg: string;
  /** Selector for the painted caption, if the member can paint one. */
  label: string;
  /**
   * How a painted caption names the control. `for` is the native route (an
   * `<input>` inside a `<label for>` — `Input`/`AuthField`); `labelledby` is the
   * route an ARIA widget must take, because `for` only addresses labelable
   * elements and a `role="slider"` / `role="combobox"` host is not one.
   */
  labelNamesVia: 'for' | 'labelledby';
  /** Whether the member's caption paints by default (contract item 5). */
  labelVisibleByDefault: boolean;
}

/** The five primitives the contract binds. Nothing else may be added silently:
 *  `formFieldContract.test.ts` mounts exactly this list. */
export const FORM_FIELD_MEMBERS: readonly FormFieldMember[] = [
  {
    name: 'Input',
    root: '.phlix-input',
    control: '.phlix-input__field',
    msg: '.phlix-input__error',
    label: '.phlix-input__label',
    labelNamesVia: 'for',
    labelVisibleByDefault: true,
  },
  {
    name: 'AuthField',
    root: '.authfield',
    control: '.authfield__input',
    msg: '.authfield__msg',
    label: '.authfield__label',
    labelNamesVia: 'for',
    labelVisibleByDefault: true,
  },
  {
    name: 'Select',
    root: '.phlix-select',
    control: '.phlix-select__trigger',
    msg: '.phlix-select__error',
    label: '.phlix-select__label',
    labelNamesVia: 'labelledby',
    labelVisibleByDefault: false,
  },
  {
    name: 'Combobox',
    root: '.phlix-combobox',
    control: '.phlix-combobox__input',
    msg: '.phlix-combobox__error',
    label: '.phlix-combobox__label',
    labelNamesVia: 'labelledby',
    labelVisibleByDefault: false,
  },
  {
    name: 'Slider',
    root: '.phlix-slider',
    control: '.phlix-slider__control',
    msg: '.phlix-slider__error',
    label: '.phlix-slider__label',
    labelNamesVia: 'labelledby',
    labelVisibleByDefault: false,
  },
];

/** Everything the contract says about a rendered field, as plain strings. */
export interface ErrorChannelRead {
  /** Whether the root carries the `is-invalid` state class. */
  invalid: boolean;
  /** `aria-invalid` on the control ('' when absent). */
  ariaInvalid: string;
  /** `aria-describedby` on the control ('' when absent). */
  describedby: string;
  /** The message node's own `id` ('' when the node is missing). */
  msgId: string;
  /** Text content of the message node. */
  msgText: string;
  /** The message node's `aria-live` value ('' when absent). */
  msgLive: string;
  /** `aria-label` on the control. */
  ariaLabel: string;
  /** `aria-labelledby` on the control. */
  ariaLabelledby: string;
  /** The painted caption's text ('' when no caption is rendered). */
  labelText: string;
  /** The caption's `for` target ('' when it has none) — the native naming route. */
  labelFor: string;
  /** Whether the caption node exists at all. */
  labelRendered: boolean;
}

/** Read the contract surface of one rendered field. Missing nodes read as `null`. */
export function readErrorChannel(scope: Element, member: FormFieldMember): ErrorChannelRead | null {
  const root = scope.matches(member.root) ? scope : scope.querySelector(member.root);
  const control = root?.querySelector(member.control);
  const msg = root?.querySelector(member.msg);
  if (!root || !control || !msg) return null;
  const label = root.querySelector(member.label);
  return {
    invalid: root.classList.contains('is-invalid'),
    ariaInvalid: control.getAttribute('aria-invalid') ?? '',
    describedby: control.getAttribute('aria-describedby') ?? '',
    msgId: msg.getAttribute('id') ?? '',
    msgText: msg.textContent ?? '',
    msgLive: msg.getAttribute('aria-live') ?? '',
    ariaLabel: control.getAttribute('aria-label') ?? '',
    ariaLabelledby: control.getAttribute('aria-labelledby') ?? '',
    labelText: label?.textContent?.trim() ?? '',
    labelFor: label?.getAttribute('for') ?? '',
    labelRendered: label !== null,
  };
}

/**
 * Every way `read` departs from the family contract. Empty means compliant.
 *
 * `hasError` is the state the field was rendered in; `label` is the string the
 * test passed as `label`. The `aria-describedby`-must-not-point-at-an-empty-node
 * rule (contract item 3) and the never-name-it-twice rule (item 5) are the two
 * halves a per-component test historically misses, so they are asserted here.
 */
export function contractViolations(
  read: ErrorChannelRead | null,
  member: FormFieldMember,
  opts: { hasError: boolean; errorText?: string; label?: string },
): string[] {
  if (!read) {
    return [`${member.name}: root/control/message node missing — the field does not render the family shape`];
  }
  const v: string[] = [];
  const wantText = opts.hasError ? (opts.errorText ?? '') : '';

  if (read.invalid !== opts.hasError) {
    v.push(`${member.name}: is-invalid on the root is ${read.invalid}, expected ${opts.hasError}`);
  }
  if (opts.hasError) {
    if (read.ariaInvalid !== 'true') {
      v.push(`${member.name}: control must carry aria-invalid="true" while error is set (got "${read.ariaInvalid}")`);
    }
    if (!read.describedby) {
      v.push(`${member.name}: control must carry aria-describedby naming the message node while error is set`);
    }
    if (read.describedby !== read.msgId) {
      v.push(
        `${member.name}: aria-describedby="${read.describedby}" does not resolve to the message node id="${read.msgId}"`,
      );
    }
  } else {
    if (read.ariaInvalid !== '') {
      v.push(`${member.name}: aria-invalid must be absent when there is no error (got "${read.ariaInvalid}")`);
    }
    if (read.describedby !== '') {
      v.push(
        `${member.name}: aria-describedby must be absent when there is no error — a description that resolves to nothing is announced on every focus (got "${read.describedby}")`,
      );
    }
  }
  // Contract item 3: the live region is ALWAYS mounted, so an announcement can
  // land in it. Its presence is not conditional on the error.
  if (read.msgLive !== 'polite') {
    v.push(`${member.name}: message node must be an aria-live="polite" region (got "${read.msgLive}")`);
  }
  if (read.msgText !== wantText) {
    v.push(`${member.name}: message node text is "${read.msgText}", expected "${wantText}"`);
  }
  // Contract item 4: one id shape across the family.
  if (!read.msgId.endsWith('-msg')) {
    v.push(`${member.name}: message node id "${read.msgId}" must end in "-msg"`);
  }

  // Contract item 5: exactly one accessible-name source. A painted caption must
  // BE the name — through `<label for>` on a native control, through
  // `aria-labelledby` on an ARIA one — and `aria-label` must then be off, since
  // an aria-label overrides the visible text the user is looking at.
  const hasLabel = opts.label !== undefined && opts.label !== '';
  if (hasLabel && read.ariaLabel !== '' && read.ariaLabelledby !== '') {
    v.push(
      `${member.name}: control names itself twice — aria-label="${read.ariaLabel}" AND aria-labelledby="${read.ariaLabelledby}"`,
    );
  }
  if (read.labelRendered) {
    if (read.ariaLabel !== '') {
      v.push(
        `${member.name}: a painted label must BE the accessible name — drop aria-label (got "${read.ariaLabel}")`,
      );
    }
    if (member.labelNamesVia === 'for') {
      if (read.labelFor === '') {
        v.push(`${member.name}: a painted label needs a for= target (native control)`);
      } else if (read.ariaLabelledby !== '') {
        v.push(
          `${member.name}: <label for> already names this control — aria-labelledby="${read.ariaLabelledby}" is a second name`,
        );
      }
    } else if (read.ariaLabelledby === '') {
      v.push(`${member.name}: a painted label must name the control via aria-labelledby`);
    }
    if (hasLabel && read.labelText !== opts.label) {
      v.push(`${member.name}: painted caption is "${read.labelText}", expected "${opts.label}"`);
    }
  } else if (hasLabel) {
    if (read.ariaLabelledby !== '') {
      v.push(`${member.name}: aria-labelledby="${read.ariaLabelledby}" points at a caption that is not rendered`);
    }
    if (read.labelFor !== '') {
      v.push(`${member.name}: a for= target names a caption that is not rendered`);
    }
    if (read.ariaLabel !== opts.label) {
      v.push(`${member.name}: with no painted caption, aria-label must carry the name (got "${read.ariaLabel}")`);
    }
  }
  return v;
}

/** Narrow helper for callers that only want the boolean "is this field compliant". */
export function isContractCompliant(
  scope: Element,
  member: FormFieldMember,
  opts: { hasError: boolean; errorText?: string; label?: string },
): boolean {
  return contractViolations(readErrorChannel(scope, member), member, opts).length === 0;
}
