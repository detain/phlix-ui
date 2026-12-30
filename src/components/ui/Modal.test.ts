/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import Modal from './Modal.vue';
import Sheet from './Sheet.vue';
import Tooltip from './Tooltip.vue';

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('Modal', () => {
  it('renders a labelled modal dialog when open, nothing when closed', () => {
    const closed = mount(Modal, { props: { modelValue: false }, attachTo: document.body });
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    closed.unmount();

    const w = mount(Modal, { props: { modelValue: true, title: 'Confirm' }, slots: { default: 'Body' }, attachTo: document.body });
    const dlg = document.body.querySelector('[role="dialog"]')!;
    expect(dlg).not.toBeNull();
    expect(dlg.getAttribute('aria-modal')).toBe('true');
    const labelledby = dlg.getAttribute('aria-labelledby')!;
    expect(document.getElementById(labelledby)?.textContent).toBe('Confirm');
    expect(dlg.textContent).toContain('Body');
    w.unmount();
  });

  it('locks body scroll while open and restores on unmount', () => {
    const w = mount(Modal, { props: { modelValue: true }, attachTo: document.body });
    expect(document.body.style.overflow).toBe('hidden');
    w.unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('Escape closes (emits update:modelValue false + close)', async () => {
    const w = mount(Modal, { props: { modelValue: true, title: 'X' }, attachTo: document.body });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([false]);
    expect(w.emitted('close')).toBeTruthy();
    w.unmount();
  });

  it('does not close on Escape when not dismissible', async () => {
    const w = mount(Modal, { props: { modelValue: true, dismissible: false }, attachTo: document.body });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(w.emitted('update:modelValue')).toBeFalsy();
    w.unmount();
  });

  it('built-in close button closes', async () => {
    const w = mount(Modal, { props: { modelValue: true, title: 'X' }, attachTo: document.body });
    const closeBtn = document.body.querySelector('button[aria-label="Close"]') as HTMLButtonElement;
    closeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([false]);
    w.unmount();
  });

  it('traps Tab focus within the dialog (wraps last → first)', async () => {
    const w = mount(Modal, {
      props: { modelValue: true, title: 'X', hideClose: true },
      slots: { footer: '<button class="a">A</button><button class="b">B</button>' },
      attachTo: document.body,
    });
    const a = document.body.querySelector('.a') as HTMLButtonElement;
    const b = document.body.querySelector('.b') as HTMLButtonElement;
    b.focus();
    expect(document.activeElement).toBe(b);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(a); // wrapped to first
    a.focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(b); // shift+tab wrapped to last
    w.unmount();
  });

  it('does not refcount-leak body scroll across stacked overlays', async () => {
    const a = mount(Modal, { props: { modelValue: true }, attachTo: document.body });
    const b = mount(Sheet, { props: { modelValue: true }, attachTo: document.body });
    expect(document.body.style.overflow).toBe('hidden');
    a.unmount(); // close first (non-LIFO)
    expect(document.body.style.overflow).toBe('hidden'); // still locked by the sheet
    b.unmount();
    expect(document.body.style.overflow).toBe(''); // fully released
  });

  it('renders footer slot', () => {
    const w = mount(Modal, { props: { modelValue: true }, slots: { footer: '<button>OK</button>' }, attachTo: document.body });
    expect(document.body.querySelector('.phlix-modal__footer')?.textContent).toContain('OK');
    w.unmount();
  });

  // S05 — size prop maps to the matching panel modifier class (xl added for plugin Configure).
  it.each(['sm', 'md', 'lg', 'xl'] as const)('maps size="%s" to phlix-modal__panel--%s', (size) => {
    const w = mount(Modal, { props: { modelValue: true, size }, attachTo: document.body });
    const panel = document.body.querySelector('.phlix-modal__panel')!;
    expect(panel).not.toBeNull();
    expect(panel.classList.contains(`phlix-modal__panel--${size}`)).toBe(true);
    // sizes are mutually exclusive — no other size modifier leaks onto the panel
    for (const other of ['sm', 'md', 'lg', 'xl'].filter((s) => s !== size)) {
      expect(panel.classList.contains(`phlix-modal__panel--${other}`)).toBe(false);
    }
    w.unmount();
  });

  it('defaults to the md panel modifier when size is omitted', () => {
    const w = mount(Modal, { props: { modelValue: true }, attachTo: document.body });
    const panel = document.body.querySelector('.phlix-modal__panel')!;
    expect(panel.classList.contains('phlix-modal__panel--md')).toBe(true);
    w.unmount();
  });
});

/**
 * S05 — the `xl` size must actually WIDEN the panel, not merely land a class.
 *
 * The `it.each` mapping test above proves `size="xl"` puts `phlix-modal__panel--xl`
 * on the panel, but jsdom never applies an SFC's compiled `<style>`, so that class
 * can be present while the rule that widens it has been deleted. Measured 2026-08-01:
 * replacing the `--xl` declaration with the base `max-width: 32rem` left the whole
 * 4,181-test suite GREEN — S05's only user-visible effect (a wider plugin Configure
 * modal) was completely unpinned. Follows the `AppLayout.test.ts` CSS-contract
 * convention: read the raw SFC and assert the declaration.
 */
describe('Modal — the `xl` size is a real widening, not just a class (S05)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Modal.vue'), 'utf8');

  it('declares the `--xl` panel max-width', () => {
    expect(src).toMatch(/\.phlix-modal__panel--xl\s*\{\s*max-width:\s*min\(90vw,\s*72rem\);\s*\}/);
  });

  it('keeps the base panel narrower, so `--xl` genuinely widens it', () => {
    // 32rem base vs 72rem cap — asserted together so a "widening" that silently
    // matched the base (or a base that grew to meet it) still fails here.
    expect(src).toMatch(/\.phlix-modal__panel\s*\{[\s\S]*?max-width:\s*32rem;/);
  });
});

/**
 * phlix-ui-design-042 (S-ui-design-34) — dvh viewport sizing with vh fallback.
 *
 * The panel's max-height must track the mobile dynamic viewport (URL-bar
 * collapse) via `dvh`, preceded by the bare-`vh` declaration as the fallback
 * for engines without `dvh` support. Same CSS-contract convention as the S05
 * pins above: read the raw SFC and assert the declaration pair and its order.
 */
describe('Modal — panel max-height is a vh→dvh fallback pair (phlix-ui-design-042)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Modal.vue'), 'utf8');
  const block = src.match(/\.phlix-modal__panel\s*\{([\s\S]*?)\}/);
  const body = block ? block[1] : '';

  it('declares both the vh fallback and the dvh max-height on the panel', () => {
    expect(block, '.phlix-modal__panel rule exists').toBeTruthy();
    expect(body).toMatch(/max-height:\s*calc\(100vh - 2 \* var\(--space-6\)\);/);
    expect(body).toMatch(/max-height:\s*calc\(100dvh - 2 \* var\(--space-6\)\);/);
  });

  it('keeps the vh declaration BEFORE the dvh one (fallback precedes override)', () => {
    const vhAt = body.search(/max-height:\s*calc\(100vh\b/);
    const dvhAt = body.search(/max-height:\s*calc\(100dvh\b/);
    expect(vhAt, 'vh fallback present').toBeGreaterThanOrEqual(0);
    expect(dvhAt, 'dvh override present and after the vh fallback').toBeGreaterThan(vhAt);
  });
});

describe('Sheet', () => {
  it('renders a side dialog and closes on Escape', async () => {
    const w = mount(Sheet, { props: { modelValue: true, side: 'right', title: 'Filters' }, attachTo: document.body });
    expect(document.body.querySelector('.phlix-sheet--right')).not.toBeNull();
    expect(document.body.querySelector('[role="dialog"]')?.getAttribute('aria-modal')).toBe('true');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([false]);
    w.unmount();
  });
});

describe('Tooltip', () => {
  it('shows after delay on focus and wires aria-describedby onto the trigger', async () => {
    vi.useFakeTimers();
    const w = mount(Tooltip, {
      props: { text: 'Add to watchlist', delay: 200 },
      slots: { default: '<button class="trg">+</button>' },
      attachTo: document.body,
    });
    const trigger = w.find('.trg');
    await trigger.trigger('focusin');
    expect(document.querySelector('[role="tooltip"]')).toBeNull(); // not yet (delay)
    vi.advanceTimersByTime(200);
    await w.vm.$nextTick();
    const tip = document.querySelector('[role="tooltip"]')!;
    expect(tip.textContent).toContain('Add to watchlist');
    expect(trigger.attributes('aria-describedby')).toBe(tip.id);
    // hide on blur
    await trigger.trigger('focusout');
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(trigger.attributes('aria-describedby')).toBeUndefined();
    vi.useRealTimers();
    w.unmount();
  });

  it('does not show when disabled', async () => {
    vi.useFakeTimers();
    const w = mount(Tooltip, {
      props: { text: 'Nope', disabled: true, delay: 0 },
      slots: { default: '<button class="trg">+</button>' },
      attachTo: document.body,
    });
    await w.find('.trg').trigger('mouseenter');
    vi.advanceTimersByTime(50);
    await w.vm.$nextTick();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    vi.useRealTimers();
    w.unmount();
  });
});

/**
 * phlix-ui-design-011 (S-ui-design-09) — the focus trap + scroll lock must
 * observe the SAME reactive source the template renders.
 *
 * Modal/Sheet used to mirror `props.modelValue` into a local `ref` and drive
 * `useFocusTrap` from that echo, while the template's `v-if` read the prop
 * directly. Two sources of truth for one dialog: any path where the echo and
 * the prop part ways (a lagged echo, a future local writer) leaves the trap
 * half-deactivated over a still-rendered dialog — focus escapes and the body
 * scroll-lock releases while the dialog is on screen (or the reversed variant
 * keeps a lock on an unmounted one). The cure makes the trap source
 * `computed(() => props.modelValue)` — single truth = the prop; internal
 * closes flip only through `emit('update:modelValue', false)`.
 *
 * The two source-contract pins below follow the S05 / design-042 CSS-contract
 * convention in this file (read the raw SFC, assert the declaration) and are
 * genuinely RED at the echo base — they name the exact defect mechanism. The
 * behavioural pins assert the shipped consistency law at the await boundaries
 * a consumer sees; they hold GREEN at the sync-echo base AND after the cure
 * (the sync echo was observably equivalent), so each is LOUD-LABELLED as an
 * accumulation-guard — teeth proven by the nextTick-lagged-echo mutation,
 * precisely the drift mode the removed second source of truth invited.
 */
describe('Modal/Sheet — trap source is the rendered prop, not a local echo (phlix-ui-design-011)', () => {
  const modalSrc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Modal.vue'), 'utf8');
  const sheetSrc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Sheet.vue'), 'utf8');

  it('Modal.vue drives useFocusTrap from a computed over props.modelValue (no echo ref)', () => {
    // The defect shape: a local ref initialised from the prop, echoed by a
    // watch, and passed as the trap's active source.
    expect(modalSrc).not.toMatch(/const\s+open\s*=\s*ref\(props\.modelValue\)/);
    expect(modalSrc).not.toMatch(/watch\(\(\)\s*=>\s*props\.modelValue,\s*\(v\)\s*=>\s*\(open\.value\s*=\s*v\)\)/);
    // The cure shape: computed source, trap keyed to it, template still v-if on the prop.
    expect(modalSrc).toMatch(/const\s+isOpen\s*=\s*computed\(\(\)\s*=>\s*props\.modelValue\)/);
    expect(modalSrc).toMatch(/useFocusTrap\(\s*panelEl,\s*isOpen\s*,/);
    expect(modalSrc).toMatch(/v-if="modelValue"/);
  });

  it('Sheet.vue drives useFocusTrap from a computed over props.modelValue (no echo ref)', () => {
    expect(sheetSrc).not.toMatch(/const\s+open\s*=\s*ref\(props\.modelValue\)/);
    expect(sheetSrc).not.toMatch(/watch\(\(\)\s*=>\s*props\.modelValue,\s*\(v\)\s*=>\s*\(open\.value\s*=\s*v\)\)/);
    expect(sheetSrc).toMatch(/const\s+isOpen\s*=\s*computed\(\(\)\s*=>\s*props\.modelValue\)/);
    expect(sheetSrc).toMatch(/useFocusTrap\(\s*panelEl,\s*isOpen\s*,/);
    expect(sheetSrc).toMatch(/v-if="modelValue"/);
  });
});

/**
 * ACCUMULATION GUARDS (phlix-ui-design-011) — LOUD LABEL: green at the sync
 * echo base and at the computed cure, RED under a lagged/dead echo source
 * (nextTick-deferred echo mutation). They pin the consistency law going
 * forward, not a behavioural diff of this commit.
 */
describe('Modal/Sheet — consistency law: trap active exactly while the dialog renders (phlix-ui-design-011)', () => {
  async function mountOneWay(component: typeof Modal | typeof Sheet, rootClass: string) {
    const w = mount(component, {
      props: { modelValue: true, title: 'X', hideClose: true },
      slots: { footer: '<button class="tw-a">A</button><button class="tw-b">B</button>' },
      attachTo: document.body,
    });
    await w.vm.$nextTick();
    await w.vm.$nextTick(); // activate's nextTick focus lands
    return { w, overlay: document.body.querySelector(rootClass)!, panel: document.body.querySelector('[role="dialog"]')! };
  }

  it('Modal one-way :model-value — backdrop close emits but trap/lock/DOM all stay consistently OPEN', async () => {
    const { w, overlay, panel } = await mountOneWay(Modal, '.phlix-modal');
    expect(document.body.style.overflow).toBe('hidden');
    expect(panel.contains(document.activeElement)).toBe(true);

    // One-way consumer: NO update:modelValue listener, so the prop STAYS true.
    overlay.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await w.vm.$nextTick();

    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([false]); // close was attempted
    // The shipped law: prop-true ⇒ rendered ⇒ trap active ⇒ lock held — all
    // three agree; nothing half-deactivates over a live dialog.
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
    expect(panel.hasAttribute('data-focus-trap')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    // Focus is still trapped (wrap last → first):
    const a = document.body.querySelector('.tw-a') as HTMLButtonElement;
    const b = document.body.querySelector('.tw-b') as HTMLButtonElement;
    b.focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(a);
    w.unmount();
  });

  it('Sheet one-way :model-value — backdrop close emits but trap/lock/DOM all stay consistently OPEN', async () => {
    const { w, overlay, panel } = await mountOneWay(Sheet, '.phlix-sheet');
    expect(document.body.style.overflow).toBe('hidden');
    expect(panel.contains(document.activeElement)).toBe(true);

    overlay.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await w.vm.$nextTick();

    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([false]);
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
    expect(panel.hasAttribute('data-focus-trap')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    const a = document.body.querySelector('.tw-a') as HTMLButtonElement;
    const b = document.body.querySelector('.tw-b') as HTMLButtonElement;
    b.focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(a);
    w.unmount();
  });

  it('Modal external prop flip to false releases trap + scroll lock SAME flush (no echo lag)', async () => {
    const w = mount(Modal, { props: { modelValue: true, title: 'X' }, attachTo: document.body });
    await w.vm.$nextTick();
    expect(document.body.style.overflow).toBe('hidden');
    const panel = document.body.querySelector('.phlix-modal__panel')!;
    expect(panel.hasAttribute('data-focus-trap')).toBe(true);

    await w.setProps({ modelValue: false });
    // One flush after the prop changed the lock is gone and the attribute is
    // off — a lagged echo (deferred write to a SEPARATE ref) still fails here.
    expect(document.body.style.overflow).toBe('');
    expect(panel.hasAttribute('data-focus-trap')).toBe(false);
    w.unmount();
  });

  it('Sheet external prop flip to false releases trap + scroll lock SAME flush (no echo lag)', async () => {
    const w = mount(Sheet, { props: { modelValue: true, title: 'X' }, attachTo: document.body });
    await w.vm.$nextTick();
    expect(document.body.style.overflow).toBe('hidden');
    const panel = document.body.querySelector('.phlix-sheet__panel')!;
    expect(panel.hasAttribute('data-focus-trap')).toBe(true);

    await w.setProps({ modelValue: false });
    expect(document.body.style.overflow).toBe('');
    expect(panel.hasAttribute('data-focus-trap')).toBe(false);
    w.unmount();
  });

  it('Modal with a real v-model parent — internal close flips the parent, releases everything one flush later', async () => {
    const show = ref(true);
    const Parent = defineComponent({
      setup() {
        return () =>
          h(
            Modal,
            {
              modelValue: show.value,
              title: 'T',
              'onUpdate:modelValue': (v: boolean) => {
                show.value = v;
              },
            },
            { default: () => h('button', { class: 'vm-slot' }, 'i') },
          );
      },
    });
    const w = mount(Parent, { attachTo: document.body });
    await w.vm.$nextTick();
    expect(document.body.style.overflow).toBe('hidden');
    const panel = document.body.querySelector('.phlix-modal__panel')!;

    (document.body.querySelector('.phlix-modal__close') as HTMLButtonElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    expect(show.value).toBe(false); // v-model listener applied the emit
    await w.vm.$nextTick(); // one parent re-render flush
    expect(document.body.style.overflow).toBe('');
    expect(panel.hasAttribute('data-focus-trap')).toBe(false);
    w.unmount();
  });

  it('Sheet with a real v-model parent — internal close flips the parent, releases everything one flush later', async () => {
    const show = ref(true);
    const Parent = defineComponent({
      setup() {
        return () =>
          h(
            Sheet,
            {
              modelValue: show.value,
              title: 'T',
              'onUpdate:modelValue': (v: boolean) => {
                show.value = v;
              },
            },
            { default: () => h('button', { class: 'vm-slot' }, 'i') },
          );
      },
    });
    const w = mount(Parent, { attachTo: document.body });
    await w.vm.$nextTick();
    expect(document.body.style.overflow).toBe('hidden');
    const panel = document.body.querySelector('.phlix-sheet__panel')!;

    (document.body.querySelector('.phlix-sheet__header button') as HTMLButtonElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    expect(show.value).toBe(false);
    await w.vm.$nextTick();
    expect(document.body.style.overflow).toBe('');
    expect(panel.hasAttribute('data-focus-trap')).toBe(false);
    w.unmount();
  });
});

/**
 * phlix-ui-design-058 / S-ui-design-42 — overlay scrim token pair.
 *
 * At the parent, the three overlay scrims hand-rolled their own rgba: Modal
 * (rgba(0,0,0,0.6) + blur(4px)) and Sheet (identical) shared a literal the
 * themes could never retune, and the palette drifted ALONE to
 * rgba(0,0,0,0.55) + blur(6px) — three overlays, two de-facto scrims, zero
 * theme-awareness. @phlix/tokens v0.2.4 minted the pair (--scrim colour +
 * --scrim-blur px scalar) into every built-in theme block; all three rules now
 * consume exactly `background: var(--scrim)` + `blur(var(--scrim-blur))`,
 * fallback-free — a hand-rolled literal kept is the divergence that regrows
 * (plan acceptance: "no hand-rolled rgba fallbacks").
 *
 * jsdom never applies an SFC's compiled `<style scoped>`, so — like the
 * z-index-scale census in this very suite's Menu.test.ts — these pins read the
 * REAL declared value out of each component's own stylesheet via the house
 * readFileSync source-census idiom.
 */
describe('overlay scrims consume the token pair (phlix-ui-design-058 / S-ui-design-42)', () => {
  const here = dirname(fileURLToPath(import.meta.url));

  // The declaration inside a top-level rule's body; the non-greedy body stops
  // at the first `}` — none of the three scrim rules nest braces.
  function ruleBody(sfcPath: string, selector: string): string {
    const src = readFileSync(join(here, sfcPath), 'utf8');
    const rule = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([\\s\\S]*?)\\}`);
    const body = rule.exec(src)?.[1];
    if (!body) throw new Error(`no rule for ${selector} in ${sfcPath}`);
    return body;
  }

  function declaration(sfcPath: string, selector: string, prop: RegExp): string {
    const m = prop.exec(ruleBody(sfcPath, selector));
    if (!m) throw new Error(`no matching declaration on ${selector} in ${sfcPath}`);
    return m[1].trim();
  }

  const BACKGROUND = /(?:^|[;{\s])background:\s*([^;]+);/;
  // Greedy up to the LAST `);` so a wrapped `blur(var(--scrim-blur))` captures
  // its whole argument (a `[^)]+` class would truncate at the var() close).
  const BLUR_ARG = /backdrop-filter:\s*blur\((.*)\);/;

  // The three laws' subjects: overlay scrim selectors, not the glass surfaces
  // (AppLayout/AuthCard/Select keep their own deliberate backdrop treatments).
  const scrims = [
    { name: 'Modal', file: './Modal.vue', selector: '.phlix-modal' },
    { name: 'Sheet', file: './Sheet.vue', selector: '.phlix-sheet' },
    { name: 'CommandPalette', file: '../CommandPalette.vue', selector: '.phlix-cmdk' },
  ] as const;

  it('every overlay scrim background is exactly var(--scrim) — no fallback (RED-AT-BASE)', () => {
    for (const s of scrims) {
      expect(declaration(s.file, s.selector, BACKGROUND), `${s.name} scrim background`).toBe('var(--scrim)');
    }
  });

  it('every overlay scrim blur is exactly blur(var(--scrim-blur)) (RED-AT-BASE)', () => {
    for (const s of scrims) {
      expect(declaration(s.file, s.selector, BLUR_ARG), `${s.name} scrim blur argument`).toBe('var(--scrim-blur)');
    }
  });

  it('no hand-rolled rgba/px literal survives in the three scrim rules (RED-AT-BASE)', () => {
    for (const s of scrims) {
      const body = ruleBody(s.file, s.selector);
      expect(body, `${s.name} still hand-rolls an rgba background`).not.toMatch(/background:[^;]*rgba/);
      expect(body, `${s.name} still hand-rolls a px blur`).not.toMatch(/backdrop-filter:[^;]*blur\(\s*[0-9.]/);
    }
  });

  it('the shipped stylesheet declares the pair in EVERY built-in block (theming probe, RED-AT-BASE)', () => {
    // Uniform-retune mechanism, pinned: the three components read ONE name,
    // and the minted source answers it in all three theme blocks, so
    // [data-theme] flips — or any host overriding --scrim — retune all three
    // scrims together. Values are deliberately NOT pinned here: the pair's
    // bytes belong to the tokens repo's own contracts, not to a consumer pin.
    const nodeRequire = createRequire(import.meta.url);
    const css = readFileSync(
      (() => {
        try {
          return nodeRequire.resolve('@phlix/tokens/css/colors.css');
        } catch {
          return join(dirname(nodeRequire.resolve('@phlix/tokens/package.json')), 'src/css', 'colors.css');
        }
      })(),
      'utf8',
    );
    for (const theme of ['nocturne', 'daylight', 'midnight']) {
      const selector = `[data-theme='${theme}']`;
      const at = css.indexOf(selector);
      expect(at, `colors.css lost its ${selector} block`).toBeGreaterThan(-1);
      const open = css.indexOf('{', at);
      const block = css.slice(open + 1, css.indexOf('}', open));
      expect(block, `${theme} declares no --scrim`).toMatch(/--scrim\s*:\s*[^;]+;/);
      expect(block, `${theme} declares no --scrim-blur`).toMatch(/--scrim-blur\s*:\s*[^;]+;/);
    }
  });
});

/**
 * S-design-009 / phlix-ui-design-009 — the OPEN LANDING, and the `initialFocus`
 * escape hatch, on the two trap-backed overlay surfaces in this file.
 *
 * The finding: the built-in header close ✕ is the first focusable in DOM order
 * and the trap's activate landed on `items[0]`, so every Modal/Sheet opened with
 * the keyboard (and a TV remote's OK) parked ON the dismiss affordance. The cure
 * is two-part — the ✕ is marked `OVERLAY_CLOSE_ATTR` so the DEFAULT landing
 * steps over it to the first real control, and `initialFocus` lets a caller name
 * the landing outright.
 *
 * RED-at-anchor drivers are (a)/(b) and their Sheet twins: they assert the NEW
 * default, which the pre-fix `(items[0] ?? container).focus()` cannot satisfy.
 * (c)/(d) are the additive prop. (e) is the source-form leg of the same law
 * (comments stripped, so a commented-out marker cannot fake it; no hardcoded
 * attribute literal is allowed to stand beside the constant, because a literal
 * copy is exactly the orphan-on-rename the exported constant exists to prevent).
 */
describe('Modal/Sheet — initialFocus and the open landing (S-design-009)', () => {
  /** SFC source with comments removed: a marker inside a comment is not a marker. */
  function codeOf(sfc: string): string {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), sfc), 'utf8');
    return src.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  }

  /** Mount an overlay whose body carries a named field and a footer action. */
  function mountOverlay(component: typeof Modal | typeof Sheet, props: Record<string, unknown>) {
    const w = mount(component, {
      props: { modelValue: true, title: 'Edit', ...props },
      slots: {
        default: '<input class="first-field" />',
        footer: '<button class="foot-a">Save</button><button class="foot-b">Later</button>',
      },
      attachTo: document.body,
    });
    return w;
  }

  const settle = async () => {
    await nextTick();
    await nextTick(); // activate()'s own nextTick is where the landing happens
  };

  it('Modal default landing: the first FIELD, not the close ✕ (RED-at-anchor)', async () => {
    const w = mountOverlay(Modal, {});
    await settle();
    const close = document.body.querySelector('.phlix-modal__close') as HTMLButtonElement;
    expect(document.activeElement).toBe(document.body.querySelector('.first-field'));
    expect(document.activeElement).not.toBe(close);
    w.unmount();
  });

  it('Sheet default landing: the first FIELD, not the close ✕ (RED-at-anchor)', async () => {
    const w = mountOverlay(Sheet, {});
    await settle();
    const close = document.body.querySelector('.phlix-sheet__header button') as HTMLButtonElement;
    expect(document.activeElement).toBe(document.body.querySelector('.first-field'));
    expect(document.activeElement).not.toBe(close);
    w.unmount();
  });

  it('Modal with no field lands on the first FOOTER action, still not the ✕ (RED-at-anchor)', async () => {
    const w = mount(Modal, {
      props: { modelValue: true, title: 'Choose' },
      slots: { default: '<p>Nothing to type here.</p>', footer: '<button class="foot-a">Save</button>' },
      attachTo: document.body,
    });
    await settle();
    expect(document.activeElement).toBe(document.body.querySelector('.foot-a'));
    expect(document.activeElement).not.toBe(document.body.querySelector('.phlix-modal__close'));
    w.unmount();
  });

  it('Modal initialFocus selector is honored inside the panel (additive prop)', async () => {
    const w = mountOverlay(Modal, { initialFocus: '.foot-b' });
    await settle();
    expect(document.activeElement).toBe(document.body.querySelector('.foot-b'));
    w.unmount();
  });

  it('Sheet initialFocus function target is honored (the element shape, read live)', async () => {
    // A bare `HTMLElement` cannot be handed to a Teleported overlay from the
    // test side: closing the panel destroys its DOM nodes, so any element
    // captured from a previous open is detached at the next one — and
    // resolveInitialFocus rejects a detached target BY DESIGN (containment,
    // pin g). The element shape itself is pinned at the seam where the surface
    // is stable (useFocusTrap.test.ts pin b); what a component caller can pass
    // across an open is the function, which is read fresh each time.
    const w = mountOverlay(Sheet, {
      initialFocus: () => document.body.querySelector('.foot-b') as HTMLElement,
    });
    await settle();
    expect(document.activeElement).toBe(document.body.querySelector('.foot-b'));
    w.unmount();
  });

  it('Modal initialFocus function target is re-read on every open', async () => {
    let calls = 0;
    const w = mountOverlay(Modal, { initialFocus: () => (calls === 0 ? '.foot-a' : '.foot-b') });
    await settle();
    expect(document.activeElement).toBe(document.body.querySelector('.foot-a'));
    calls = 1;
    await w.setProps({ modelValue: false });
    await w.setProps({ modelValue: true });
    await settle();
    expect(document.activeElement).toBe(document.body.querySelector('.foot-b'));
    w.unmount();
  });

  it('an initialFocus outside the panel is ignored — focus stays contained (RED-at-anchor on a leak)', async () => {
    const outside = document.createElement('button');
    outside.className = 'page-behind';
    document.body.appendChild(outside);
    const w = mountOverlay(Modal, { initialFocus: outside });
    await settle();
    expect(document.activeElement).not.toBe(outside);
    expect(document.activeElement).toBe(document.body.querySelector('.first-field'));
    w.unmount();
  });

  it('both overlays mark the close ✕ through the exported constant, never a literal copy (law: source-form)', () => {
    for (const sfc of ['./Modal.vue', './Sheet.vue']) {
      const code = codeOf(sfc);
      expect(code, `${sfc} no longer binds the dismiss marker`).toMatch(
        /v-bind="\{\s*\[OVERLAY_CLOSE_ATTR\]:\s*''\s*\}"/,
      );
      // A byte-identical hardcoded duplicate is forbidden: the constant is the
      // single source, so a rename cannot orphan a hand-rolled string.
      expect(code, `${sfc} hardcodes the marker attribute beside the constant`).not.toMatch(
        /['"`]data-phlix-overlay-close['"`]/,
      );
    }
  });

  it('the ✕ stays in the Tab ring — only the landing moved (regression)', async () => {
    const w = mount(Modal, {
      props: { modelValue: true, title: 'X' },
      slots: { default: '<input class="first-field" />', footer: '<button class="foot-a">Save</button>' },
      attachTo: document.body,
    });
    await settle();
    const close = document.body.querySelector('.phlix-modal__close') as HTMLButtonElement;
    expect(document.activeElement).toBe(document.body.querySelector('.first-field'));
    // jsdom has no sequential focus navigation, so drive the trap's own wrap
    // arm: from the LAST focusable, Tab → the FIRST, which is still the ✕.
    (document.body.querySelector('.foot-a') as HTMLButtonElement).focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(close);
    w.unmount();
  });
});
