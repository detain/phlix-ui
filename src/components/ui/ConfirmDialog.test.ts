/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ConfirmDialog from './ConfirmDialog.vue';

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

function affirmative(): HTMLButtonElement {
  return document.body.querySelector(
    '[data-testid="confirm-dialog-affirmative"]',
  ) as HTMLButtonElement;
}

function cancel(): HTMLButtonElement {
  // The footer renders cancel first, affirmative second.
  return document.body.querySelectorAll('.phlix-modal__footer button')[0] as HTMLButtonElement;
}

function click(el: HTMLButtonElement): void {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

/**
 * SYNC ARM (pin) — the pre-existing contract callers like DeviceSessionsPage
 * depend on must not move when the async arm is added: confirming emits
 * `confirm` FIRST and `update:open false` LAST (callers snapshot the armed
 * target inside @confirm; a close-first order would clear it before the
 * handler runs), and cancel/ESC close with a `cancel` event.
 */
describe('ConfirmDialog — sync arm is unchanged (S-design-039 pin)', () => {
  it('affirmative emits confirm BEFORE update:open=false', () => {
    const log: string[] = [];
    const Parent = defineComponent({
      setup() {
        return () =>
          h(ConfirmDialog, {
            open: true,
            message: 'Sure?',
            'onUpdate:open': (v: boolean) => log.push(v ? 'open:true' : 'open:false'),
            onConfirm: () => log.push('confirm'),
          });
      },
    });
    const w = mount(Parent, { attachTo: document.body });
    click(affirmative());
    expect(log).toEqual(['confirm', 'open:false']);
    w.unmount();
  });

  it('a sync confirm never enters pending: no aria-busy even one tick later', async () => {
    const w = mount(ConfirmDialog, {
      props: { open: true, message: 'Sure?' },
      attachTo: document.body,
    });
    click(affirmative());
    await w.vm.$nextTick();
    expect(affirmative().getAttribute('aria-busy')).toBeNull();
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    w.unmount();
  });

  it('cancel button closes with update:open=false + cancel', () => {
    const w = mount(ConfirmDialog, { props: { open: true, message: 'Sure?' }, attachTo: document.body });
    click(cancel());
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    expect(w.emitted('cancel')).toBeTruthy();
    w.unmount();
  });

  it('ESC (Modal-internal close) routes through the dismiss arm', () => {
    const w = mount(ConfirmDialog, { props: { open: true, message: 'Sure?' }, attachTo: document.body });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    expect(w.emitted('cancel')).toBeTruthy();
    w.unmount();
  });
});

/**
 * ASYNC ARM (ui-design-054 / S-design-039) — `:action` keeps the dialog open
 * while the promise is pending, closes on resolve, and on rejection stays
 * open with the affirmative re-armed (the retry) plus the scoped `error`
 * slot. `confirm` does not fire on this arm: the action IS the confirmation.
 */
describe('ConfirmDialog — async arm: resolving action closes, confirm never fires', () => {
  it('stays open while pending, closes on resolve, emits no confirm', async () => {
    let settle: () => void = () => {};
    const action = () => new Promise<void>((r) => { settle = r; });
    const w = mount(ConfirmDialog, { props: { open: true, message: 'Revoke?' , action }, attachTo: document.body });

    click(affirmative());
    // Pending is set synchronously before the first await.
    await w.vm.$nextTick();
    expect(affirmative().getAttribute('aria-busy')).toBe('true');
    expect(w.emitted('update:open')).toBeFalsy();

    settle();
    await flushPromises();
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    expect(w.emitted('confirm')).toBeFalsy();
    w.unmount();
  });
});

describe('ConfirmDialog — async arm: rejected action leaves the dialog open with retry', () => {
  it('rejection keeps the dialog open, re-arms the affirmative, publishes to the error slot', async () => {
    const action = () => Promise.reject(new Error('boom'));
    const w = mount(ConfirmDialog, {
      props: { open: true, message: 'Revoke?', action },
      slots: {
        error: (props: { error: unknown }) =>
          h('span', props.error instanceof Error ? props.error.message : String(props.error)),
      },
      attachTo: document.body,
    });

    click(affirmative());
    await flushPromises();

    // No close was emitted — the dialog stays open for the caller's v-model.
    expect(w.emitted('update:open')).toBeFalsy();
    // The panel is still rendered.
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
    // The rejection reached the slot through an alert region.
    const alert = document.body.querySelector('.phlix-confirm__error');
    expect(alert).not.toBeNull();
    expect(alert!.getAttribute('role')).toBe('alert');
    expect(alert!.textContent).toContain('boom');
    // Retry affordance: the affirmative is clickable again (no aria-busy).
    expect(affirmative().getAttribute('aria-busy')).toBeNull();
    w.unmount();
  });

  it('re-clicking the re-armed affirmative runs the action again; success closes', async () => {
    let calls = 0;
    const action = () => {
      calls += 1;
      return calls === 1 ? Promise.reject(new Error('boom')) : Promise.resolve();
    };
    const w = mount(ConfirmDialog, { props: { open: true, message: 'Revoke?', action }, attachTo: document.body });

    click(affirmative());
    await flushPromises();
    expect(calls).toBe(1);
    expect(w.emitted('update:open')).toBeFalsy();

    click(affirmative());
    await flushPromises();
    expect(calls).toBe(2);
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    w.unmount();
  });

  it('the slot retry function re-runs the action and clears the standing failure', async () => {
    let calls = 0;
    let settle: () => void = () => {};
    const action = () => {
      calls += 1;
      return calls === 1 ? Promise.reject(new Error('boom')) : new Promise<void>((r) => { settle = r; });
    };
    let retry: (() => void) | null = null;
    const w = mount(ConfirmDialog, {
      props: { open: true, message: 'Revoke?', action },
      slots: {
        error: (props: { error: unknown; retry: () => void }) => {
          retry = props.retry;
          return h('button', { class: 'slot-retry' }, 'try again');
        },
      },
      attachTo: document.body,
    });

    click(affirmative());
    await flushPromises();
    expect(document.body.querySelector('.phlix-confirm__error')).not.toBeNull();

    retry!();
    await w.vm.$nextTick();
    // The standing failure chrome clears the moment the retry is in flight.
    expect(document.body.querySelector('.phlix-confirm__error')).toBeNull();
    expect(calls).toBe(2);

    settle();
    await flushPromises();
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    w.unmount();
  });

  it('a rejection with no error slot still keeps the dialog open (button-only retry)', async () => {
    const w = mount(ConfirmDialog, {
      props: { open: true, message: 'Revoke?', action: () => Promise.reject(new Error('boom')) },
      attachTo: document.body,
    });
    click(affirmative());
    await flushPromises();
    expect(w.emitted('update:open')).toBeFalsy();
    expect(document.body.querySelector('.phlix-confirm__error')).toBeNull();
    expect(affirmative().getAttribute('aria-busy')).toBeNull();
    w.unmount();
  });
});

describe('ConfirmDialog — async arm: pending blocks every close path', () => {
  it('cancel and ESC are ignored while the action is in flight', async () => {
    let settle: () => void = () => {};
    const action = () => new Promise<void>((r) => { settle = r; });
    const w = mount(ConfirmDialog, { props: { open: true, message: 'Revoke?', action }, attachTo: document.body });

    click(affirmative());
    await w.vm.$nextTick();

    click(cancel());
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(w.emitted('update:open')).toBeFalsy();
    expect(w.emitted('cancel')).toBeFalsy();

    settle();
    await flushPromises();
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    w.unmount();
  });

  it('a parent close while pending invalidates the late settle (no stale close, no stranded pending)', async () => {
    let settle: () => void = () => {};
    const action = () => new Promise<void>((r) => { settle = r; });
    const open = ref(true);
    const Parent = defineComponent({
      setup() {
        return () => h(ConfirmDialog, { open: open.value, message: 'Revoke?', action });
      },
    });
    const w = mount(Parent, { attachTo: document.body });

    click(affirmative());
    await w.vm.$nextTick();
    expect(affirmative().getAttribute('aria-busy')).toBe('true');

    // The parent unilaterally closes (e.g. navigating away).
    open.value = false;
    await w.vm.$nextTick();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();

    // The in-flight promise resolves late: it must not emit a close for a
    // dialog that is already gone.
    settle();
    await flushPromises();
    expect(w.findComponent(ConfirmDialog).emitted('update:open')).toBeFalsy();

    // Reopening shows a clean, non-pending dialog.
    open.value = true;
    await w.vm.$nextTick();
    expect(affirmative().getAttribute('aria-busy')).toBeNull();
    w.unmount();
  });
});

/**
 * S-design-009 / phlix-ui-design-009 — the whole point of the seat.
 *
 * Pre-fix, `useFocusTrap.activate()` landed on `items[0]`, and `items[0]` in a
 * ConfirmDialog is the Modal header's close ✕. So the dialog that gates the one
 * irreversible action in the app opened with keyboard focus on a button, and the
 * affirmative was the next Tab away — a remote OK or an unexamined Enter fired
 * the thing the dialog exists to make the user think about.
 *
 * The cure is the default landing: the ✕ carries `OVERLAY_CLOSE_ATTR`, the trap
 * steps over it, and focus opens on the CANCEL button — a non-destructive
 * control, and the first footer action. `initialFocus` is the caller's override.
 *
 * SAFETY PIN SHAPE (focus-test law): identity alone is not enough on either
 * side. Asserting "not the ✕" passes pre-fix-adjacent regressions that land on
 * the affirmative, and asserting "not the affirmative" passes the pre-fix ✕
 * landing. So the pin is three-legged: activeElement IS the cancel button, it is
 * NOT the ✕, it is NOT the destructive affirmative — and a dispatched Enter
 * keydown leaves the confirm un-fired.
 *
 * The Enter leg is honest about jsdom: jsdom implements no activation behavior,
 * so a bare keydown never clicks a button — that half of the pin is a
 * no-accidental-submit control, not the mechanism. The CONVICTING half is the
 * identity assertion: under the pre-fix landing (or any revert of the default)
 * activeElement is the ✕, and the pin reddens.
 */
describe('ConfirmDialog — the open landing is never one Enter from the destructive confirm (S-design-009)', () => {
  /** SFC source with comments removed, so a commented-out binding cannot pass. */
  function codeOf(sfc: string): string {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), sfc), 'utf8');
    return src.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  }

  async function openDialog(props: Record<string, unknown> = {}) {
    const w = mount(ConfirmDialog, {
      props: { open: true, message: 'Remove it? This cannot be undone.', danger: true, ...props },
      attachTo: document.body,
    });
    await nextTick();
    await nextTick(); // the trap's activate-tick landing
    return w;
  }

  function closeX(): HTMLButtonElement {
    return document.body.querySelector('.phlix-modal__close') as HTMLButtonElement;
  }

  it('RED-at-anchor: focus opens on CANCEL — not the close ✕, not the destructive affirmative', async () => {
    const w = await openDialog();
    expect(document.activeElement).toBe(cancel());
    expect(document.activeElement).not.toBe(closeX());
    expect(document.activeElement).not.toBe(affirmative());
    w.unmount();
  });

  it('RED-at-anchor: an Enter keydown on the open surface leaves the confirm un-fired', async () => {
    const onConfirm = vi.fn();
    const w = await openDialog({ onConfirm });
    const surface = document.querySelector('[data-focus-trap]') as HTMLElement;
    surface.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await nextTick();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(w.emitted('update:open')).toBeFalsy();
    w.unmount();
  });

  it('RED-at-anchor: the UA activation Enter performs, applied to whatever holds focus, is not the destructive arm', async () => {
    // jsdom stands in the browser's Enter→click half by clicking the focused
    // element itself. The law this convicts: the element that holds focus when
    // the dialog opens must not be the affirmative.
    const onConfirm = vi.fn();
    const w = await openDialog({ onConfirm });
    (document.activeElement as HTMLElement).click();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(w.emitted('confirm')).toBeFalsy();
    // And the landing is a real affordance: cancel closes with a cancel event.
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    expect(w.emitted('cancel')).toBeTruthy();
    w.unmount();
  });

  it('explicit initialFocus is honored through the Modal leg', async () => {
    const w = await openDialog({ initialFocus: '.phlix-modal__body' });
    expect(document.activeElement).toBe(document.body.querySelector('.phlix-modal__body'));
    w.unmount();
  });

  it('the ✕ remains in the ring and stays clickable — the ring did not move, only the landing (regression)', async () => {
    const w = await openDialog();
    expect(document.activeElement).toBe(cancel()); // the new landing
    // jsdom implements no sequential focus navigation, so only the trap's own
    // wrap arm can be driven: from the LAST focusable, Tab → the FIRST, which
    // is still the ✕. The marker moved the landing, not the ring.
    affirmative().focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(closeX());
    closeX().click();
    expect(w.emitted('update:open')!.at(-1)).toEqual([false]);
    expect(w.emitted('confirm')).toBeFalsy();
    w.unmount();
  });

  it('ConfirmDialog forwards initialFocus to Modal, and Modal marks its ✕ through the constant (law: source-form)', () => {
    const cd = codeOf('./ConfirmDialog.vue');
    expect(cd).toMatch(/:initial-focus="props\.initialFocus"/);
    expect(cd).toMatch(/initialFocus\?:\s*InitialFocusTarget/);
    const modal = codeOf('./Modal.vue');
    expect(modal).toMatch(/v-bind="\{\s*\[OVERLAY_CLOSE_ATTR\]:\s*''\s*\}"/);
    // No hardcoded byte-identical copy beside the constant, in either file.
    for (const [name, code] of [['ConfirmDialog.vue', cd], ['Modal.vue', modal]] as const) {
      expect(code, `${name} hardcodes the marker attribute`).not.toMatch(/['"`]data-phlix-overlay-close['"`]/);
    }
  });
});
