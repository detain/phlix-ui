/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import HelpPopover from './HelpPopover.vue';

/** Settles the parent re-render a `v-model:open` round-trip needs. */
const flushPromises = () => new Promise<void>((r) => setTimeout(r, 0));

/**
 * S177 — `HelpPopover.vue` had NO test file and measured `LF:47 LH:0` in
 * `coverage/lcov.info`: 47 lines, zero ever executed, inside a component the
 * package re-exports publicly (`src/index.ts` → `export * from './components/ui'`
 * → `components/ui/index.ts:36`).
 *
 * 🔴 The recorded S177 decision is KEEP + TEST, not delete. `@phlix/ui` is not on
 * the npm registry; it ships by GitHub tag, so there are no download statistics
 * and no dependency graph to interrogate, and external non-use is therefore NOT
 * establishable. That is not a theoretical worry — while auditing this step the
 * in-estate consumer list itself turned out to be wrong twice over. The spec named
 * two consumers (`phlix-server/web-ui`, `phlix-hub/web-ui`); there are four, and
 * they pin with two DIFFERENT syntaxes (`…/archive/refs/tags/vX.tar.gz` for
 * server/hub/windows, `github:detain/phlix-ui#vX` for tizen), so a code search for
 * either form alone misses real consumers. CHANGELOG.md's own criterion for
 * "breaking" is whether a symbol is on the public entry surface — this one is.
 *
 * So the 0% coverage, not the component, is the defect being fixed here. Nothing
 * about the shipped SFC is edited: a comment inside a *scoped* SFC rehashes its
 * `data-v-` scope id and changes build artefacts, and `dist/` is separately stale
 * (S176). This file adds zero bytes to any bundle.
 *
 * jsdom notes that shape the tests below:
 * - `mount()` roots live in a DETACHED div, so `attachTo: document.body` is
 *   required for the capture-phase `document` listeners to be reachable at all.
 * - VTU's `trigger()` will not dispatch to a `disabled` element, and these are
 *   document-level listeners besides, so raw `dispatchEvent` is used throughout
 *   (the `Modal.test.ts` convention).
 * - `getBoundingClientRect()` returns all zeros and `offsetWidth`/`offsetHeight`
 *   return 0 (not `undefined`, so `?? 320` never fires). Every positioning test
 *   therefore stubs those explicitly; without a stub the flip/clamp branches are
 *   unreachable.
 */

/**
 * Live `pointerdown` subscriptions on `document`, tracked so the unmount cleanup
 * is OBSERVABLE.
 *
 * Needed because deleting `onBeforeUnmount`'s `removeEventListener` is otherwise
 * invisible (measured — all 18 tests stayed green): Vue nulls template refs on
 * unmount, so the stale `onDocPointer` still fires but bails at
 * `triggerEl.value &&` and changes nothing observable. The handler is neverthless
 * still attached to `document` for the life of the process, which is exactly the
 * S178 leak class.
 *
 * A Set keyed by handler, not a counter, following `FilterBar.test.ts`: the
 * `watch(open)` teardown also calls `removeEventListener`, so a naive ±1 counter
 * can be driven negative and mask the leak it is meant to catch.
 */
type Listener = Parameters<Document['addEventListener']>[1];
const livePointerDownHandlers = new Set<Listener>();
let pointerDownSubscriptionsEverSeen = 0;
const realDocAdd = document.addEventListener.bind(document);
const realDocRemove = document.removeEventListener.bind(document);
document.addEventListener = ((type: string, l: Listener, o?: boolean | AddEventListenerOptions) => {
  if (type === 'pointerdown') {
    livePointerDownHandlers.add(l);
    pointerDownSubscriptionsEverSeen += 1;
  }
  realDocAdd(type, l, o);
}) as typeof document.addEventListener;
document.removeEventListener = ((
  type: string,
  l: Listener,
  o?: boolean | EventListenerOptions,
) => {
  if (type === 'pointerdown') livePointerDownHandlers.delete(l);
  realDocRemove(type, l, o);
}) as typeof document.removeEventListener;

/** Restorers registered by the metric stubs, drained after every test. */
const restore: Array<() => void> = [];

afterEach(() => {
  while (restore.length) restore.pop()!();
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

/** Stub the trigger rect + panel box + viewport that `updatePosition()` reads. */
function stubMetrics(opts: {
  rect?: Partial<DOMRect>;
  panelW?: number;
  panelH?: number;
  innerWidth?: number;
  innerHeight?: number;
}) {
  const rect = { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, ...opts.rect };
  const realRect = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    return { ...rect, x: rect.left, y: rect.top, toJSON: () => rect } as DOMRect;
  };
  restore.push(() => {
    Element.prototype.getBoundingClientRect = realRect;
  });

  for (const [prop, val] of [
    ['offsetWidth', opts.panelW],
    ['offsetHeight', opts.panelH],
  ] as const) {
    if (val === undefined) continue;
    const prev = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
    Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get: () => val });
    restore.push(() => {
      if (prev) Object.defineProperty(HTMLElement.prototype, prop, prev);
      else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[prop];
    });
  }

  for (const [prop, val] of [
    ['innerWidth', opts.innerWidth],
    ['innerHeight', opts.innerHeight],
  ] as const) {
    if (val === undefined) continue;
    const prev = window[prop];
    Object.defineProperty(window, prop, { configurable: true, writable: true, value: val });
    restore.push(() => {
      Object.defineProperty(window, prop, { configurable: true, writable: true, value: prev });
    });
  }
}

function open(w: ReturnType<typeof mount>) {
  trigger(w).dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return nextTick();
}

const trigger = (w: ReturnType<typeof mount>) =>
  w.element.querySelector('.phlix-help-popover__trigger') as HTMLButtonElement;

const panel = () => document.body.querySelector('[role="dialog"]');

function mountPopover(props: Record<string, unknown> = {}) {
  return mount(HelpPopover, {
    props: { helpText: 'Choose a strong password', ...props },
    attachTo: document.body,
  });
}

describe('HelpPopover — trigger', () => {
  it('renders a collapsed (?) trigger and no panel until asked', () => {
    const w = mountPopover();
    const btn = trigger(w);
    expect(btn).not.toBeNull();
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    // Collapsed means aria-controls must be ABSENT, not pointing at a missing id.
    expect(btn.getAttribute('aria-controls')).toBeNull();
    expect(w.element.querySelector('.phlix-help-popover__badge')?.textContent).toBe('?');
    expect(panel()).toBeNull();
  });

  it('names the field in the accessible name when fieldLabel is given, and does not when it is not', () => {
    // Two-sided: the default must be the bare label, or "Help for X" could be
    // hard-coded and this would still pass.
    expect(trigger(mountPopover()).getAttribute('aria-label')).toBe('Help');
    expect(trigger(mountPopover({ fieldLabel: 'Discovery port' })).getAttribute('aria-label')).toBe(
      'Help for Discovery port',
    );
  });
});

describe('HelpPopover — open / close', () => {
  it('opens a non-modal dialog wired to the trigger by aria-controls', async () => {
    const w = mountPopover();
    expect(panel()).toBeNull(); // non-inertness control
    await open(w);

    const p = panel()!;
    expect(p).not.toBeNull();
    // aria-modal="false" is the whole point of a popover vs a Modal — pin it.
    expect(p.getAttribute('aria-modal')).toBe('false');
    expect(p.id).toMatch(/^phlix-help-popover-/);
    expect(trigger(w).getAttribute('aria-expanded')).toBe('true');
    expect(trigger(w).getAttribute('aria-controls')).toBe(p.id);
    expect(p.textContent).toContain('Choose a strong password');
  });

  it('defaults the header to "Help" and uses the title prop when supplied', async () => {
    const bare = mountPopover();
    await open(bare);
    expect(document.body.querySelector('.phlix-help-popover__title')?.textContent).toBe('Help');
    bare.unmount();
    document.body.innerHTML = '';

    const titled = mountPopover({ title: 'Password help' });
    await open(titled);
    expect(document.body.querySelector('.phlix-help-popover__title')?.textContent).toBe(
      'Password help',
    );
  });

  it('renders reference links through HelpText', async () => {
    const w = mountPopover({
      helpLinks: [{ text: 'Docs', url: 'https://example.test/docs' }],
    });
    await open(w);
    const a = document.body.querySelector('.phlix-help-text__link') as HTMLAnchorElement;
    expect(a.getAttribute('href')).toBe('https://example.test/docs');
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    expect(a.textContent).toContain('Docs');
  });

  it('toggles shut on a second trigger click', async () => {
    const w = mountPopover();
    await open(w);
    expect(panel()).not.toBeNull();
    await open(w);
    expect(panel()).toBeNull();
    expect(trigger(w).getAttribute('aria-expanded')).toBe('false');
  });

  it('is idempotent when opened twice without closing, and does not steal focus back', async () => {
    // `openPopover`'s `if (open.value) return;` early exit is NOT observable as a
    // duplicate panel — `open.value = true` is idempotent by itself, so a
    // panel-count assertion leaves the guard UNKILLABLE (measured: deleting the
    // guard kept all 17 tests green). What the guard really protects is the
    // `nextTick` block it skips, which re-runs `updatePosition()` and re-focuses
    // the FIRST button in the panel. So assert focus is preserved instead.
    const w = mountPopover({ helpLinks: [{ text: 'Docs', url: 'https://example.test/d' }] });
    await open(w);
    await nextTick();

    // Non-inertness control: an optional call (`openPopover?.()`) on a binding
    // that script-setup did not expose is a silent no-op, and this test would
    // then pass without ever re-entering `openPopover`. Assert it is reachable.
    const vm = w.vm as unknown as { openPopover: () => void };
    expect(typeof vm.openPopover).toBe('function');

    // Move focus off the close button, as a user pressing Tab would. A link is
    // NOT matched by the component's `querySelector('button,[contenteditable]')`,
    // so an unguarded re-open visibly yanks focus back to the close button.
    const link = document.body.querySelector('.phlix-help-text__link') as HTMLAnchorElement;
    link.focus();
    expect(document.activeElement).toBe(link);

    vm.openPopover();
    await nextTick();

    expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    expect(document.activeElement).toBe(link);
  });

  it('closes on the close button and returns focus to the trigger', async () => {
    const w = mountPopover();
    // Focus the trigger first, as a real pointer click does. This matters:
    // `useFocusTrap.deactivate()` restores `prevFocus`, and jsdom's default
    // `document.activeElement` is `<body>` — which IS in the document, so an
    // unfocused-trigger test has <body> restored over the trigger and fails for a
    // reason no user can hit.
    trigger(w).focus();
    await open(w);
    const close = document.body.querySelector(
      '.phlix-help-popover__close',
    ) as HTMLButtonElement;
    expect(close).not.toBeNull();
    close.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(trigger(w));
  });

  it('falls back to focusing the trigger when the previously-focused element has left the DOM', async () => {
    // 🔴 Isolation test, written because of TWO measured survivors. In the normal
    // path two mechanisms deliver "focus returns to the trigger":
    // `closePopover()`'s own `triggerEl.value?.focus()`, and
    // `useFocusTrap.deactivate()`'s `prevFocus.focus()`. A user clicks the (?)
    // button, so `prevFocus` IS the trigger and the two are indistinguishable —
    // deleting the component's own call left all 17 tests green.
    //
    // Opening programmatically with focus elsewhere does NOT separate them
    // either: `closePopover` focuses the trigger synchronously, then the watcher
    // flush runs `deactivate()`, which focuses `prevFocus` LAST and wins. So on
    // that path the component's call is genuinely unobservable.
    //
    // The one state where it decides is `deactivate()`'s own guard:
    // `if (prevFocus && document.contains(prevFocus))`. Remove the opener from the
    // document while the popover is open — a list re-render does this — and the
    // restore is skipped, leaving `closePopover()`'s call as the only mechanism.
    // Without it, focus is left orphaned on a detached node.
    const w = mountPopover();
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();
    expect(document.activeElement).toBe(outside);

    (w.vm as unknown as { openPopover: () => void }).openPopover();
    await nextTick();
    await nextTick();
    expect(panel()).not.toBeNull();

    outside.remove();
    expect(document.contains(outside)).toBe(false);

    (document.body.querySelector('.phlix-help-popover__close') as HTMLButtonElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await nextTick();
    expect(document.activeElement).toBe(trigger(w));
  });

  it('moves focus into the panel on open', async () => {
    const w = mountPopover();
    expect(document.activeElement).not.toBe(
      document.body.querySelector('.phlix-help-popover__close'),
    );
    await open(w);
    await nextTick();
    expect(document.body.contains(document.activeElement)).toBe(true);
    expect(panel()!.contains(document.activeElement)).toBe(true);
  });

  it('closes on Escape', async () => {
    const w = mountPopover();
    await open(w);
    // useFocusTrap listens capture-phase on `document`, so dispatch there.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(panel()).toBeNull();
  });
});

describe('HelpPopover — outside dismissal', () => {
  it('closes on a pointerdown outside, but NOT on one inside the panel', async () => {
    const w = mountPopover();
    await open(w);

    // Inside first: if this closed the popover, the "outside" half below would
    // pass for the wrong reason on an already-closed popover.
    panel()!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    await nextTick();
    expect(panel()).not.toBeNull();

    const outside = document.createElement('div');
    document.body.appendChild(outside);
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    await nextTick();
    expect(panel()).toBeNull();
  });

  it('does not treat a pointerdown on the trigger itself as an outside click', async () => {
    const w = mountPopover();
    await open(w);
    trigger(w).dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    await nextTick();
    expect(panel()).not.toBeNull();
  });

  it('unsubscribes its document listener when unmounted while still OPEN (S178 leak class)', async () => {
    const w = mountPopover();
    await open(w);
    expect(panel()).not.toBeNull();
    // The subscription must exist right now, or the post-condition below is
    // satisfied before the action and proves nothing.
    expect(livePointerDownHandlers.size).toBe(1);

    // Unmount while OPEN: `watch(open)` never fires, so `onBeforeUnmount` is the
    // ONLY thing that can detach the handler.
    w.unmount();

    expect([...livePointerDownHandlers]).toHaveLength(0);
    expect(() =>
      document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })),
    ).not.toThrow();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('unsubscribes on a normal close too, and has really observed subscriptions', () => {
    // Two-sided companion for the check above: if HelpPopover ever stops
    // subscribing at all, the emptiness assertions become trivially true and
    // would keep passing forever.
    expect(pointerDownSubscriptionsEverSeen).toBeGreaterThan(1);
    expect([...livePointerDownHandlers]).toHaveLength(0);
  });
});

describe('HelpPopover — positioning', () => {
  it('sits below the trigger when there is room, clamping the left edge to the viewport minimum', async () => {
    stubMetrics({
      rect: { top: 100, bottom: 130, left: 0 },
      panelW: 320,
      panelH: 200,
      innerWidth: 1024,
      innerHeight: 768,
    });
    const w = mountPopover();
    await open(w);
    await nextTick();
    const style = (panel() as HTMLElement).style;
    // r.bottom (130) + gap (6)
    expect(style.top).toBe('136px');
    // left 0 is below the 8px minimum, so it clamps to 8.
    expect(style.left).toBe('8px');
  });

  it('flips above the trigger when the space below cannot fit the panel', async () => {
    // spaceBelow = 768 - 700 = 68 < 200 + 6, and r.top (670) > 68 → flip.
    stubMetrics({
      rect: { top: 670, bottom: 700, left: 300 },
      panelW: 320,
      panelH: 200,
      innerWidth: 1024,
      innerHeight: 768,
    });
    const w = mountPopover();
    await open(w);
    await nextTick();
    const style = (panel() as HTMLElement).style;
    // r.top (670) - panelH (200) - gap (6) = 464
    expect(style.top).toBe('464px');
    expect(style.left).toBe('300px');
  });

  it('stays below when the space above is even tighter than the space below', async () => {
    // Pins the SECOND half of the flip condition (`r.top > spaceBelow`): the panel
    // does not fit either way, so it must not flip into an even worse position.
    stubMetrics({
      rect: { top: 10, bottom: 40, left: 100 },
      panelW: 320,
      panelH: 900,
      innerWidth: 1024,
      innerHeight: 768,
    });
    const w = mountPopover();
    await open(w);
    await nextTick();
    expect((panel() as HTMLElement).style.top).toBe('46px');
  });

  it('pulls the panel left so it cannot overflow the right edge', async () => {
    // left 900 + panelW 320 = 1220 > 1024 - 8 → left = 1024 - 320 - 8 = 696.
    stubMetrics({
      rect: { top: 100, bottom: 130, left: 900 },
      panelW: 320,
      panelH: 200,
      innerWidth: 1024,
      innerHeight: 768,
    });
    const w = mountPopover();
    await open(w);
    await nextTick();
    expect((panel() as HTMLElement).style.left).toBe('696px');
  });
});

describe('HelpPopover — trigger names through the catalog (S-ui-design-23 / design-027)', () => {
  function mountNamed(props: Record<string, unknown>, messages: Record<string, unknown>) {
    return mount(HelpPopover, {
      props: { helpText: 'Choose a strong password', ...props },
      attachTo: document.body,
      global: { provide: { phlixConfig: { messages } } },
    });
  }

  it('both trigger names render from the consumer catalog: bare key and the {field} interpolation', () => {
    const bare = mountNamed({}, { common: { help: 'Hilfe', helpFor: 'Hilfe zu {field}' } });
    expect(bare.find('button').attributes('aria-label')).toBe('Hilfe');
    const named = mountNamed({ fieldLabel: 'Discovery port' }, { common: { help: 'Hilfe', helpFor: 'Hilfe zu {field}' } });
    expect(named.find('button').attributes('aria-label')).toBe('Hilfe zu Discovery port');
    bare.unmount();
    named.unmount();
  });

  it('the collapsed popover carries exactly one button (the bare find above is load-bearing)', () => {
    const w = mountNamed({}, { common: { help: 'Hilfe', helpFor: 'Hilfe zu {field}' } });
    expect(w.findAll('button')).toHaveLength(1);
    w.unmount();
  });
});


describe('HelpPopover — body scroll posture (phlix-ui-design-004)', () => {
  it('does not lock body scroll while the popover is open', async () => {
    // phlix-ui-design-004: the panel declares `aria-modal="false"` — a popover
    // is NOT a blocking dialog, yet it mounted the trap with the trap's modal
    // default (`lockScroll: true`), which set `document.body.style.overflow =
    // 'hidden'` for as long as it was open. The cure is a call-site opt-out;
    // this pin measures the body directly.
    const w = mountPopover();
    expect(document.body.style.overflow).toBe(''); // control: not pre-locked
    await open(w);
    await nextTick();
    expect(document.body.style.overflow).toBe('');
  });

  it('keeps aria-modal="false" while open — the scroll posture matches the declared modality', async () => {
    // Consistency pin measured at the SAME moment: the template promises a
    // non-modal dialog and the body is provably still scrollable. Drift on
    // either half (a modal promise, or a lock sneaking back in) reddens this.
    const w = mountPopover();
    await open(w);
    await nextTick();
    expect(panel()!.getAttribute('aria-modal')).toBe('false');
    expect(document.body.style.overflow).toBe('');
  });

  it('leaves body overflow clean after close (no lock leak)', async () => {
    // The trap's refcounted unlock must stay honest whatever the popover does
    // while open: after a normal close the body carries no overflow residue.
    const w = mountPopover();
    trigger(w).focus();
    await open(w);
    await nextTick();
    (document.body.querySelector('.phlix-help-popover__close') as HTMLButtonElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await nextTick();
    expect(panel()).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });
});

// ─────────────────────────────────────────────────────────────────────────
// phlix-ui-design-042 / S-design-030 — `open` moved from a private
// `ref(false)` to `defineModel<boolean>('open', { default: false })`, the
// shape Menu.vue (Menu.test.ts:317), Select.vue and Combobox.vue already
// hold. Two things this makes observable that were not before:
//   • `update:open` is EMITTED on every internal transition (trigger click,
//     close button, Escape, outside pointerdown);
//   • a parent that binds `v-model:open` owns the state: the panel follows
//     the PROP, so an internal close is only a request until the parent
//     answers it. That is the contract change the queue NOTE flags.
// Unbound (every in-repo call site today) the model is purely local, so the
// 20 pre-existing tests above are the uncontrolled-path proof.
// ─────────────────────────────────────────────────────────────────────────
describe('HelpPopover — v-model:open (phlix-ui-design-042)', () => {
  const closeBtn = () =>
    document.body.querySelector('.phlix-help-popover__close') as HTMLButtonElement;

  /**
   * A real `v-model:open` parent. `h()` with `open` + `onUpdate:open` is
   * byte-for-byte what the SFC compiler emits for `v-model:open`, so the
   * `hasVModel` branch inside `useModel` is entered exactly as it is in an
   * app — mounting the component with a loose `:open` prop would NOT be the
   * same test (no listener ⇒ Vue falls back to local state and the round-trip
   * is unobservable).
   *
   * `agree=false` builds the refusal harness: a parent that receives
   * `update:open` and does nothing with it.
   */
  function mountBound(opts: { agree?: boolean; open?: boolean; props?: Record<string, unknown> } = {}) {
    const agree = opts.agree ?? true;
    const parentOpen = ref(opts.open ?? false);
    const requests: boolean[] = [];
    const Parent = defineComponent({
      setup() {
        return () =>
          h(HelpPopover, {
            helpText: 'Choose a strong password',
            ...opts.props,
            open: parentOpen.value,
            'onUpdate:open': (v: boolean) => {
              requests.push(v);
              if (agree) parentOpen.value = v;
            },
          });
      },
    });
    const w = mount(Parent, { attachTo: document.body });
    return {
      w,
      requests,
      parentOpen,
      /** The trigger button lives inside the child, reached through the DOM. */
      btn: () => w.element.querySelector('.phlix-help-popover__trigger') as HTMLButtonElement,
      child: () => w.findComponent(HelpPopover),
    };
  }

  it('a trigger click round-trips: child emits update:open(true), the parent ref drives the panel', async () => {
    const h1 = mountBound();
    expect(panel()).toBeNull();

    h1.btn().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    expect(h1.requests).toEqual([true]);
    expect(h1.parentOpen.value).toBe(true); // the parent took the value
    expect(panel()).not.toBeNull(); // and the panel exists BECAUSE of the prop
    expect(h1.btn().getAttribute('aria-expanded')).toBe('true');
    h1.w.unmount();
  });

  it('the close button round-trips shut, and the same trigger click reopens it', async () => {
    const h1 = mountBound();
    h1.btn().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(panel()).not.toBeNull();

    closeBtn().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(h1.requests).toEqual([true, false]);
    expect(h1.parentOpen.value).toBe(false);
    expect(panel()).toBeNull();
    expect(h1.btn().getAttribute('aria-expanded')).toBe('false');

    // Full cycle, so the close is not a one-way teardown of the binding.
    h1.btn().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(panel()).not.toBeNull();
    h1.w.unmount();
  });

  it('the parent drives open and shut with no trigger interaction at all', async () => {
    // The half of the round-trip the old local `ref(false)` could not do.
    const h1 = mountBound();
    h1.parentOpen.value = true;
    await flushPromises();
    await nextTick();
    expect(panel()).not.toBeNull();
    expect(h1.btn().getAttribute('aria-expanded')).toBe('true');
    // A parent-driven transition is not a state change the child requests.
    expect(h1.requests).toEqual([]);

    h1.parentOpen.value = false;
    await flushPromises();
    await nextTick();
    expect(panel()).toBeNull();
    h1.w.unmount();
  });

  it('Escape is a REQUEST while bound: the panel stays open until the parent agrees', async () => {
    // 🔴 Two-sided pin on the new contract. Unbound, Escape closes outright
    // (the 'closes on Escape' test above); bound, `closePopover()` can only
    // emit — the prop still says `true`, so `v-if="open"` keeps the panel up.
    // If defineModel ever regressed to a local ref, this would close
    // immediately and redden here.
    const h1 = mountBound({ agree: false });
    h1.parentOpen.value = true;
    await flushPromises();
    await nextTick();
    expect(panel()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(h1.requests).toEqual([false]);
    expect(h1.parentOpen.value).toBe(true);
    expect(panel()).not.toBeNull();

    // The parent changing its own mind is what actually shuts it.
    h1.parentOpen.value = false;
    await flushPromises();
    await nextTick();
    expect(panel()).toBeNull();
    h1.w.unmount();
  });

  it('an outside pointerdown on a parent-driven open is also a request, and the arm is subscribed (immediate watch)', async () => {
    // `watch(open, …)` carries the document `pointerdown` subscription, and it
    // now needs `{ immediate: true }`: a popover mounted ALREADY-OPEN by its
    // parent never produces a transition for a non-immediate watcher to
    // observe, so the dismissal arm would stay detached for the life of an
    // open popover. Deleting `immediate` reddens the size check below.
    const h1 = mountBound({ open: true, agree: false });
    await flushPromises();
    await nextTick();
    expect(panel()).not.toBeNull();
    expect(livePointerDownHandlers.size).toBe(1);

    const outside = document.createElement('div');
    document.body.appendChild(outside);
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    await flushPromises();
    await nextTick();
    expect(h1.requests).toEqual([false]);
    expect(panel()).not.toBeNull(); // the refusal kept it open: parent's call
    h1.w.unmount();
  });

  it('unbound, the model stays fully self-driven (no parent, no prop, still opens and closes)', async () => {
    // The back-compat half: every in-repo call site today binds nothing, and
    // `default: false` must keep the old local-state behavior. `useModel`'s
    // `set` writes `localValue` when no `onUpdate:` listener is on the vnode
    // (runtime-core `if (!hasVModel) { localValue = value; trigger(); }`) and
    // then emits regardless — so `update:open` fires even unbound. That is the
    // seat's NOTE ("'open' becomes a true v-model (update:open now emitted)"),
    // pinned here on the UNBOUND path to show the emit is not conditional on a
    // parent and the panel still opens/closes on its own.
    const w = mountPopover();
    await open(w);
    expect(panel()).not.toBeNull();
    closeBtn().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(panel()).toBeNull();
    expect(w.emitted('update:open')).toEqual([[true], [false]]);
    w.unmount();
  });
});

describe('HelpPopover — default header title routes through the catalog (phlix-ui-design-042)', () => {
  function mountTitled(messages: Record<string, unknown>) {
    return mount(HelpPopover, {
      props: { helpText: 'Choose a strong password' },
      attachTo: document.body,
      global: { provide: { phlixConfig: { messages } } },
    });
  }

  it('the un-titled header renders help.defaultTitle from the consumer catalog, not an inline literal', async () => {
    // The finding was `title ?? 'Help'` — an English literal that made the
    // header the one string in this component the `messages` seam could not
    // reach. A localized catalog must move it; the sibling 'Help' trigger
    // label is deliberately NOT the same key, so pin the header alone.
    const w = mountTitled({ help: { defaultTitle: 'Hilfe' }, common: { help: 'NOT-THE-HEADER' } });
    await open(w);
    expect(document.body.querySelector('.phlix-help-popover__title')?.textContent).toBe('Hilfe');
    w.unmount();
  });

  it('an explicit title prop still wins over the catalog default', async () => {
    const w = mount(HelpPopover, {
      props: { helpText: 'Choose a strong password', title: 'Password help' },
      attachTo: document.body,
      global: { provide: { phlixConfig: { messages: { help: { defaultTitle: 'Hilfe' } } } } },
    });
    await open(w);
    expect(document.body.querySelector('.phlix-help-popover__title')?.textContent).toBe(
      'Password help',
    );
    w.unmount();
  });

  it('the component source no longer carries the literal', () => {
    const src = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'HelpPopover.vue'),
      'utf8',
    );
    expect(src).toContain("t('help.defaultTitle')");
    expect(src).not.toMatch(/title\s*\?\?\s*'Help'/);
    // defineModel, not a re-forked local ref.
    expect(src).toContain("defineModel<boolean>('open'");
    expect(src).not.toMatch(/const open = ref\(false\)/);
  });
});

// ─────────────────────────────────────────────────────────────────────────
// phlix-ui-design-014 / S-ui-design-12 — the panel is teleported and
// `position: fixed`; placement used to be measured ONCE on open, so a scroll
// on the hosting Modal body (or a window resize) while open stranded it away
// from its trigger. Cure: useAnchoredPlacement re-measures on scroll/resize
// while open and detaches every listener on close/unmount (S178 leak class).
// Reuses the module-level `stubMetrics` — re-calling it is LIFO-safe, the
// later stub simply replaces the earlier one until the restores unwind.
// ─────────────────────────────────────────────────────────────────────────
describe('HelpPopover — anchored panel tracks scroll/resize while open (phlix-ui-design-014)', () => {
  type Tracked = { type: string; handler: EventListener; capture: boolean };
  function trackedViewportCalls(spy: { mock: { calls: unknown[][] } }): Tracked[] {
    const out: Tracked[] = [];
    for (const call of spy.mock.calls as [
      string,
      EventListener | { handleEvent: (e: Event) => void } | null,
      (boolean | AddEventListenerOptions | undefined)?,
    ][]) {
      const [type, handler, opts] = call;
      if ((type !== 'scroll' && type !== 'resize') || !handler) continue;
      out.push({
        type,
        handler: handler as EventListener,
        capture: typeof opts === 'object' && opts !== null ? !!opts.capture : !!opts,
      });
    }
    return out;
  }

  function close() {
    (document.body.querySelector('.phlix-help-popover__close') as HTMLButtonElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    return nextTick();
  }

  it('re-anchors when a scroll on the hosting container moves the trigger', async () => {
    stubMetrics({
      rect: { top: 100, bottom: 130, left: 200 },
      panelW: 320,
      panelH: 200,
      innerWidth: 1024,
      innerHeight: 768,
    });
    const w = mountPopover();
    await open(w);
    await nextTick();
    const p = panel() as HTMLElement;
    // Control: anchored below the trigger, gap 6 (spaceBelow 638 ≥ 206).
    expect(p.style.top).toBe('136px');
    expect(p.style.left).toBe('200px');

    // The container scrolled the trigger upward: the panel must follow.
    stubMetrics({ rect: { top: 20, bottom: 50, left: 200 } });
    const modalBody = document.createElement('div');
    document.body.appendChild(modalBody);
    modalBody.dispatchEvent(new Event('scroll')); // scroll does not bubble — capture is what catches it
    await nextTick();
    expect(p.style.top, 'scroll must reposition the panel, not leave it stranded').toBe('56px');
    expect(p.style.left).toBe('200px');
    w.unmount();
  });

  it('re-anchors on window resize, flipping when the space below disappears', async () => {
    // Open with room below: spaceBelow 300 ≥ panelH 200 + gap 6 → no flip.
    stubMetrics({
      rect: { top: 670, bottom: 700, left: 300 },
      panelW: 320,
      panelH: 200,
      innerWidth: 1024,
      innerHeight: 1000,
    });
    const w = mountPopover();
    await open(w);
    await nextTick();
    const p = panel() as HTMLElement;
    expect(p.style.top).toBe('706px'); // control: below, gap 6

    // Window shrinks: spaceBelow 0 < 206 and r.top 670 > 0 → flip above.
    stubMetrics({
      rect: { top: 670, bottom: 700, left: 300 },
      panelW: 320,
      panelH: 200,
      innerWidth: 1024,
      innerHeight: 700,
    });
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(p.style.top).toBe('464px'); // 670 - 200 - 6
    w.unmount();
  });

  it('subscribes scroll(capture)+resize on open and removes the SAME handlers on close', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    try {
      const w = mountPopover();
      await nextTick();
      // Two-sided control: closed mount subscribes nothing viewport-wise, so
      // the post-open counts cannot be mount-time noise.
      expect(trackedViewportCalls(addSpy)).toHaveLength(0);

      await open(w);
      await nextTick();
      const added = trackedViewportCalls(addSpy);
      expect(added.map((e) => e.type).sort()).toEqual(['resize', 'scroll']);
      expect(added.find((e) => e.type === 'scroll')?.capture, 'scroll does not bubble — capture is load-bearing').toBe(true);

      await close();
      const removed = trackedViewportCalls(removeSpy);
      for (const e of added) {
        expect(
          removed.some(
            (r) => r.type === e.type && r.handler === e.handler && r.capture === e.capture,
          ),
          `close must detach ${e.type}`,
        ).toBe(true);
      }
      expect(removed).toHaveLength(2);
      w.unmount();
    } finally {
      addSpy.mockRestore();
      removeSpy.mockRestore();
    }
  });

  it('detaches the viewport listeners when unmounted while OPEN (S178 leak class)', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    try {
      stubMetrics({ rect: { top: 100, bottom: 130, left: 200 }, panelW: 320, panelH: 200 });
      const w = mountPopover();
      await open(w);
      await nextTick();
      const added = trackedViewportCalls(addSpy);
      expect(added).toHaveLength(2); // subscription control

      // Unmount while open: `watch(isOpen)` never fires — only the
      // onBeforeUnmount cleanup inside useAnchoredPlacement can detach.
      w.unmount();
      const removed = trackedViewportCalls(removeSpy);
      for (const e of added) {
        expect(removed.some((r) => r.type === e.type && r.handler === e.handler)).toBe(true);
      }
    } finally {
      addSpy.mockRestore();
      removeSpy.mockRestore();
    }
  });

  it('computes placement through the shared helper, not a forked copy of the math', () => {
    const src = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'HelpPopover.vue'),
      'utf8',
    );
    expect(src).toContain("from './useAnchoredPlacement'");
    // The flip/clamp numbers live in exactly one place now (the shared
    // helper), not forked back into the SFC.
    expect(src).not.toMatch(/spaceBelow = vh - r\.bottom/);
    expect(src).not.toMatch(/spaceBelow = viewportH - rect\.bottom/);
  });
});

/**
 * S-design-009 / phlix-ui-design-009 — the popover's open landing.
 *
 * This surface moved focus TWICE per open pre-fix and both times onto the
 * header close ✕: `openPopover()` ran its own
 * `querySelector('button,[contenteditable]')` — the ✕ is the first button in
 * the panel — and then the trap's activate tick landed on `items[0]`, the same
 * ✕. The cure routes both through the one shared resolver
 * (`resolveOverlayLanding`), so the two paths cannot disagree, and the default
 * now steps over the ✕ to the first real control: the first reference link.
 *
 * A help popover whose only control IS the ✕ (no links) still lands on it —
 * falling through beats stranding focus on the trigger while a panel is open.
 * That posture is the regression guard (c) below, and it is why the marker is
 * a SKIP-FIRST rule, not a ban.
 */
describe('HelpPopover — initialFocus and the open landing (S-design-009)', () => {
  const closeBtn = () =>
    document.body.querySelector('.phlix-help-popover__close') as HTMLButtonElement;

  it('RED-at-anchor: with links, focus opens on the FIRST LINK, not the close ✕', async () => {
    const w = mountPopover({
      helpLinks: [
        { text: 'Docs', url: 'https://example.test/docs' },
        { text: 'Forum', url: 'https://example.test/forum' },
      ],
    });
    await open(w);
    await nextTick();
    await nextTick();
    const firstLink = document.body.querySelector('.phlix-help-text__link') as HTMLAnchorElement;
    expect(document.activeElement).toBe(firstLink);
    expect(document.activeElement).not.toBe(closeBtn());
  });

  it('RED-at-anchor: an explicit selector target is honored over the default', async () => {
    const w = mountPopover({
      helpLinks: [{ text: 'Docs', url: 'https://example.test/docs' }],
      initialFocus: '.phlix-help-popover__body',
    });
    await open(w);
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(
      document.body.querySelector('.phlix-help-popover__body'),
    );
    // The named target was not natively focusable, so the resolver made it so.
    expect(document.body.querySelector('.phlix-help-popover__body')?.getAttribute('tabindex')).toBe('-1');
  });

  it('regression: a link-less popover still lands on its only control, the ✕', async () => {
    // The skip is a step-over, not a prohibition: with nothing else to land on
    // the popover must still put focus INSIDE the panel.
    const w = mountPopover();
    await open(w);
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(closeBtn());
    expect(panel()!.contains(document.activeElement)).toBe(true);
  });

  it('the popover routes its own open-focus through the shared resolver (law: source-form)', () => {
    const src = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'HelpPopover.vue'),
      'utf8',
    );
    const code = src
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    expect(code).toMatch(/resolveOverlayLanding\(\s*root,\s*props\.initialFocus\s*\)/);
    // The forked rule must be GONE: a hand-rolled 'first button' query is the
    // pre-fix landing and would disagree with the trap on screen.
    expect(code).not.toMatch(/querySelector<HTMLElement>\(\s*['"`]button,\[contenteditable\]['"`]\s*\)/);
    expect(code).toMatch(/v-bind="\{\s*\[OVERLAY_CLOSE_ATTR\]:\s*''\s*\}"/);
    expect(code).not.toMatch(/['"`]data-phlix-overlay-close['"`]/);
  });
});
