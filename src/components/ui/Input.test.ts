/**
 * ui__webux M19 — Input's missing accessible error channel.
 *
 * The form primitive renders a label but never a validation message, and sets
 * no aria-invalid/aria-describedby, so an invalid field announces nothing.
 * These pins establish the channel (the same one AuthField already ships).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import Input from './Input.vue';

beforeEach(() => setActivePinia(createPinia()));
afterEach(() => document.body.innerHTML = '');

describe('Input — accessible error channel (ui__webux M19)', () => {
  it('renders no error state when `error` is absent', () => {
    const w = mount(Input, { props: { modelValue: 'hello' } });
    const input = w.get('input');
    expect(input.attributes('aria-invalid')).toBeUndefined();
    expect(input.attributes('aria-describedby')).toBeUndefined();
    const msg = w.find('.phlix-input__error');
    // The message node either is absent or is an empty aria-live region — but
    // describedby must not point at it when there is no error.
    expect(input.attributes('aria-describedby')).toBeUndefined();
    expect(msg.exists() ? msg.text() : '').toBe('');
    w.unmount();
  });

  it('sets aria-invalid=true and wires aria-describedby to the message when `error` is set', () => {
    const w = mount(Input, { props: { modelValue: '', error: 'A name is required.' } });
    const input = w.get('input');
    expect(input.attributes('aria-invalid')).toBe('true');
    const describedBy = input.attributes('aria-describedby');
    expect(describedBy).toBeTruthy();
    const msg = w.get(`#${describedBy}`);
    expect(msg.text()).toBe('A name is required.');
    w.unmount();
  });

  it('the error message is announced (aria-live) and visible', () => {
    const w = mount(Input, { props: { modelValue: '', error: 'Enter a number from 1 to 10.' } });
    const msg = w.get('.phlix-input__error');
    expect(msg.attributes('aria-live')).toBe('polite');
    expect(msg.text()).toBe('Enter a number from 1 to 10.');
    w.unmount();
  });

  it('clearing `error` drops the invalid state and the description link', async () => {
    const w = mount(Input, { props: { modelValue: 'x', error: 'Bad.' } });
    expect(w.get('input').attributes('aria-invalid')).toBe('true');
    await w.setProps({ error: null });
    expect(w.get('input').attributes('aria-invalid')).toBeUndefined();
    expect(w.get('input').attributes('aria-describedby')).toBeUndefined();
    w.unmount();
  });
});

describe('Input — number clearing keeps "no value" (ui__webux UI-m23)', () => {
  it('emits the empty string — not 0 — when a number field is cleared', async () => {
    const w = mount(Input, { props: { modelValue: 5, type: 'number' } });
    await w.get('input').setValue('');
    const emitted = w.emitted('update:modelValue')!;
    expect(emitted[emitted.length - 1]).toEqual(['']);
    w.unmount();
  });

  it('still emits a NUMBER for typed number values (coercion law held)', async () => {
    const w = mount(Input, { props: { modelValue: 5, type: 'number', min: 1 } });
    await w.get('input').setValue('42');
    const emitted = w.emitted('update:modelValue')!;
    expect(emitted[emitted.length - 1]).toEqual([42]);
    w.unmount();
  });

  it('text fields pass the raw string through unchanged', async () => {
    const w = mount(Input, { props: { modelValue: '', type: 'text' } });
    await w.get('input').setValue('');
    const emitted = w.emitted('update:modelValue')!;
    expect(emitted[emitted.length - 1]).toEqual(['']);
    w.unmount();
  });
});

// ui-design-028 (S-design-022) — the native control is the contract surface.
// Before this step Input had no inheritAttrs:false, so anything a consumer
// passed that was not a declared prop (inputmode, autocomplete, enterkeyhint,
// name, data-*, maxlength, dir, …) landed on the wrapper DIV, where OSK
// intent does nothing and `name` never joins a form. These pins lock the
// placement: typed props + $attrs passthrough on the <input>, class/style
// still on the wrapper (Vue 3.5 does NOT special-case them under
// inheritAttrs:false — the split is manual, so it needs its own pin).
describe('Input — OSK intent + form props bind on the native control (ui-design-028)', () => {
  it('renders inputmode/autocomplete/enterkeyhint/name on the <input>, NOT the wrapper', () => {
    const w = mount(Input, {
      props: {
        modelValue: '',
        inputmode: 'email',
        autocomplete: 'off',
        enterkeyhint: 'search',
        name: 'q',
      },
    });
    const input = w.get('input');
    expect(input.attributes('inputmode')).toBe('email');
    expect(input.attributes('autocomplete')).toBe('off');
    expect(input.attributes('enterkeyhint')).toBe('search');
    expect(input.attributes('name')).toBe('q');
    // Tripwire: none of the intent attrs may land on the wrapper div.
    const wrapper = w.get('.phlix-input');
    expect(wrapper.attributes('inputmode')).toBeUndefined();
    expect(wrapper.attributes('autocomplete')).toBeUndefined();
    expect(wrapper.attributes('enterkeyhint')).toBeUndefined();
    expect(wrapper.attributes('name')).toBeUndefined();
    // The props are DECLARED (typed contract), not just attribute-shaped:
    // dropping a declaration in defineProps reddens these, even though the
    // $attrs passthrough would keep the DOM placement green.
    expect(w.props('inputmode')).toBe('email');
    expect(w.props('autocomplete')).toBe('off');
    expect(w.props('enterkeyhint')).toBe('search');
    expect(w.props('name')).toBe('q');
    w.unmount();
  });

  it('omits the OSK/form attributes when the props are not passed (no empty attrs)', () => {
    const w = mount(Input, { props: { modelValue: '' } });
    const input = w.get('input');
    for (const attr of ['inputmode', 'autocomplete', 'enterkeyhint', 'name']) {
      expect(input.attributes(attr)).toBeUndefined();
    }
    w.unmount();
  });

  it('passes remaining non-prop attrs through to the <input> (data-*, maxlength, dir)', () => {
    const w = mount(Input, {
      props: { modelValue: '' },
      attrs: { 'data-testid': 'field-x', maxlength: '10', dir: 'auto' },
    });
    const input = w.get('input');
    expect(input.attributes('data-testid')).toBe('field-x');
    expect(input.attributes('maxlength')).toBe('10');
    expect(input.attributes('dir')).toBe('auto');
    const wrapper = w.get('.phlix-input');
    expect(wrapper.attributes('data-testid')).toBeUndefined();
    expect(wrapper.attributes('maxlength')).toBeUndefined();
    expect(wrapper.attributes('dir')).toBeUndefined();
    w.unmount();
  });

  it('keeps class and style on the root wrapper — the split is manual, not inherited', () => {
    const w = mount(Input, {
      props: { modelValue: '' },
      attrs: { class: 'consumer-class', style: 'width: 12rem;' },
    });
    const wrapper = w.get('.phlix-input');
    expect(wrapper.classes()).toContain('phlix-input');
    expect(wrapper.classes()).toContain('consumer-class');
    expect(wrapper.attributes('style')).toContain('width: 12rem');
    const input = w.get('input');
    expect(input.classes()).toContain('phlix-input__field');
    expect(input.classes()).not.toContain('consumer-class');
    expect(input.attributes('style') ?? '').not.toContain('12rem');
    w.unmount();
  });
});
