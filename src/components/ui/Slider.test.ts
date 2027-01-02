/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import Slider from './Slider.vue';
import Switch from './Switch.vue';
import Chip from './Chip.vue';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readBuiltCss } from '../../test/builtCss';

describe('Slider', () => {
  it('exposes slider role with aria-value* and label', () => {
    const w = mount(Slider, { props: { modelValue: 40, min: 0, max: 100, label: 'Volume' } });
    const s = w.find('[role="slider"]');
    expect(s.attributes('aria-label')).toBe('Volume');
    expect(s.attributes('aria-valuemin')).toBe('0');
    expect(s.attributes('aria-valuemax')).toBe('100');
    expect(s.attributes('aria-valuenow')).toBe('40');
    expect(s.attributes('tabindex')).toBe('0');
  });

  it('steps with ArrowRight/ArrowLeft, emits change, and clamps at bounds', async () => {
    const w = mount(Slider, { props: { modelValue: 50, step: 5 } });
    await w.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([55]);
    expect(w.emitted('change')!.at(-1)).toEqual([55]); // keyboard is a commit
    await w.setProps({ modelValue: 100 });
    const before = w.emitted('update:modelValue')!.length;
    await w.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' });
    // clamped at max — no further emit
    expect(w.emitted('update:modelValue')!.length).toBe(before);
  });

  it('PageUp/PageDown jump by 10% of the range', async () => {
    const w = mount(Slider, { props: { modelValue: 50, min: 0, max: 100, step: 1 } });
    await w.find('[role="slider"]').trigger('keydown', { key: 'PageUp' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([60]);
    await w.setProps({ modelValue: 60 });
    await w.find('[role="slider"]').trigger('keydown', { key: 'PageDown' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([50]);
  });

  it('pointer-drag sets the value from the pointer position', async () => {
    const w = mount(Slider, { props: { modelValue: 0, min: 0, max: 100, step: 1 }, attachTo: document.body });
    const track = w.find('.phlix-slider__track').element as HTMLElement;
    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, right: 200, bottom: 5, height: 5, x: 0, y: 0, toJSON() {} }) as DOMRect;
    const ev = new Event('pointerdown', { bubbles: true });
    Object.defineProperty(ev, 'clientX', { value: 100 });
    Object.defineProperty(ev, 'pointerId', { value: 1 });
    track.dispatchEvent(ev);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([50]); // 100/200 → 50%
    w.unmount();
  });

  it('pointer drag (down → move → up) updates while dragging and commits on release', async () => {
    const w = mount(Slider, { props: { modelValue: 0, min: 0, max: 100, step: 1 }, attachTo: document.body });
    const track = w.find('.phlix-slider__track').element as HTMLElement;
    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, right: 200, bottom: 5, height: 5, x: 0, y: 0, toJSON() {} }) as DOMRect;
    const fire = (type: string, clientX: number) => {
      const ev = new Event(type, { bubbles: true });
      Object.defineProperty(ev, 'clientX', { value: clientX });
      Object.defineProperty(ev, 'pointerId', { value: 1 });
      track.dispatchEvent(ev);
    };
    fire('pointerdown', 20); // 10%
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([10]);
    fire('pointermove', 160); // 80% while dragging
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([80]);
    await w.setProps({ modelValue: 80 });
    fire('pointerup', 160);
    expect(w.emitted('change')!.at(-1)).toEqual([80]); // commit on release
    // move after release does nothing
    const n = w.emitted('update:modelValue')!.length;
    fire('pointermove', 40);
    expect(w.emitted('update:modelValue')!.length).toBe(n);
    w.unmount();
  });

  it('Home/End jump to min/max and emit change', async () => {
    const w = mount(Slider, { props: { modelValue: 50, min: 0, max: 200 } });
    await w.find('[role="slider"]').trigger('keydown', { key: 'Home' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([0]);
    await w.find('[role="slider"]').trigger('keydown', { key: 'End' });
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([200]);
    expect(w.emitted('change')).toBeTruthy();
  });

  it('uses formatValue for aria-valuetext', () => {
    const w = mount(Slider, {
      props: { modelValue: 0.5, min: 0, max: 1, formatValue: (v: number) => `${Math.round(v * 100)}%` },
    });
    expect(w.find('[role="slider"]').attributes('aria-valuetext')).toBe('50%');
  });

  it('is non-interactive when disabled', async () => {
    const w = mount(Slider, { props: { modelValue: 50, disabled: true } });
    expect(w.find('[role="slider"]').attributes('tabindex')).toBe('-1');
    await w.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' });
    expect(w.emitted('update:modelValue')).toBeFalsy();
  });
});

describe('Switch', () => {
  it('exposes switch role + aria-checked, names via aria-labelledby, toggles once on activation', async () => {
    const w = mount(Switch, { props: { modelValue: false, label: 'Autoplay' } });
    const ctrl = w.find('[role="switch"]');
    expect(ctrl.attributes('aria-checked')).toBe('false');
    // visible label provides the accessible name (no redundant aria-label)
    expect(ctrl.attributes('aria-labelledby')).toBeTruthy();
    expect(ctrl.attributes('aria-label')).toBeUndefined();
    // native <button> turns Space/Enter into a click; one activation = one emit
    await ctrl.trigger('click');
    expect(w.emitted('update:modelValue')).toHaveLength(1);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([true]);
  });

  it('label click toggles, and disabled blocks activation', async () => {
    const w = mount(Switch, { props: { modelValue: false, label: 'Autoplay' } });
    await w.find('.phlix-switch__label').trigger('click');
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([true]);

    const d = mount(Switch, { props: { modelValue: false, disabled: true } });
    await d.find('[role="switch"]').trigger('click');
    expect(d.emitted('update:modelValue')).toBeFalsy();
  });
});

describe('Chip', () => {
  it('toggle mode exposes aria-pressed and emits update:selected', async () => {
    const w = mount(Chip, { props: { selected: false }, slots: { default: 'R' } });
    const main = w.find('.phlix-chip__main');
    expect(main.attributes('aria-pressed')).toBe('false');
    await main.trigger('click');
    expect(w.emitted('update:selected')!.at(-1)).toEqual([true]);
  });

  it('non-toggle chip omits aria-pressed', () => {
    const w = mount(Chip, { slots: { default: 'All' } });
    expect(w.find('.phlix-chip__main').attributes('aria-pressed')).toBeUndefined();
  });

  it('removable shows a labeled remove button that emits remove', async () => {
    const w = mount(Chip, { props: { removable: true, removeLabel: 'Remove Sci-Fi' }, slots: { default: 'Sci-Fi' } });
    const rm = w.find('.phlix-chip__remove');
    expect(rm.exists()).toBe(true);
    expect(rm.attributes('aria-label')).toBe('Remove Sci-Fi');
    await rm.trigger('click');
    expect(w.emitted('remove')).toHaveLength(1);
  });

  it('renders a leading icon when given', () => {
    const w = mount(Chip, { props: { icon: 'star' }, slots: { default: 'Top' } });
    expect(w.find('svg').exists()).toBe(true);
  });
});

/** Cancelable raw keydown; returned so callers can read `defaultPrevented` (design-008 pins). */
async function rawKeydown(el: Element, key: string): Promise<KeyboardEvent> {
  const ev = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true });
  el.dispatchEvent(ev);
  await nextTick();
  return ev;
}

/**
 * phlix-ui-design-008 — the leave-the-widget arrow rule (pin c).
 * At a rail end the outward keys have nowhere to drive the value: they must be
 * released (NOT preventDefault-ed) while the inward direction keeps working.
 * The old handler swallowed BOTH directions at the rail.
 */
describe('Slider — arrows release at rail ends (S-ui-design-06 / design-008)', () => {
  it('at max: ArrowRight/ArrowUp/End release; ArrowLeft still moves and is claimed', async () => {
    const w = mount(Slider, { props: { modelValue: 100, min: 0, max: 100, step: 1 } });
    const s = w.find('[role="slider"]');
    const right = await rawKeydown(s.element, 'ArrowRight');
    const up = await rawKeydown(s.element, 'ArrowUp');
    const end = await rawKeydown(s.element, 'End');
    expect(right.defaultPrevented).toBe(false);
    expect(up.defaultPrevented).toBe(false);
    expect(end.defaultPrevented).toBe(false);
    const before = w.emitted('update:modelValue')?.length ?? 0;
    const left = await rawKeydown(s.element, 'ArrowLeft');
    expect(left.defaultPrevented).toBe(true);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([99]);
    expect(w.emitted('update:modelValue')!.length).toBe(before + 1);
  });

  it('at min: ArrowLeft/ArrowDown/Home release; ArrowRight still moves and is claimed', async () => {
    const w = mount(Slider, { props: { modelValue: 0, min: 0, max: 100, step: 1 } });
    const s = w.find('[role="slider"]');
    const left = await rawKeydown(s.element, 'ArrowLeft');
    const down = await rawKeydown(s.element, 'ArrowDown');
    const home = await rawKeydown(s.element, 'Home');
    expect(left.defaultPrevented).toBe(false);
    expect(down.defaultPrevented).toBe(false);
    expect(home.defaultPrevented).toBe(false);
    const right = await rawKeydown(s.element, 'ArrowRight');
    expect(right.defaultPrevented).toBe(true);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([1]);
  });

  it('control — an interior step is still claimed and emitted (EXPECTED-PASS-AT-ANCHOR)', async () => {
    const w = mount(Slider, { props: { modelValue: 50, min: 0, max: 100, step: 1 } });
    const ev = await rawKeydown(w.find('[role="slider"]').element, 'ArrowRight');
    expect(ev.defaultPrevented).toBe(true);
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([51]);
  });
});

/**
 * phlix-ui-design-061 / S-ui-design-45 — slider geometry rides tokens + the [data-tv] scale.
 *
 * The 10-foot law: Slider.vue reads --thumb-size / --track-height (component-local
 * fallbacks keep NON-TV pixels identical to the pre-token literals) and tokens/tv.css
 * enlarges both under the TV flag. jsdom computes neither scoped-SFC CSS nor custom-
 * property substitution (the exact constraint reduced-motion.test.ts records for the
 * token pins), so these are honest file-level style contracts — the two numbers each
 * side of a real [data-tv] host would resolve are parsed from the shipped sources and
 * compared, which IS the computed-geometry assertion restated at its parseable ground.
 */
describe('Slider — geometry tokens + [data-tv] scale (phlix-ui-design-061)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const sliderSrc = readFileSync(join(here, 'Slider.vue'), 'utf8');
  const style = sliderSrc.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? '';
  const tvRaw = readFileSync(join(here, '../../tokens/tv.css'), 'utf8');

  /** Strip comments and split a sheet into {selectors, body} rules (reduced-motion.test.ts idiom). */
  function rules(text: string) {
    return text
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('}')
      .map((chunk) => chunk.trim())
      .filter((chunk) => chunk.includes('{'))
      .map((chunk) => ({
        selectors: chunk.slice(0, chunk.indexOf('{')).split(',').map((s) => s.replace(/\s+/g, ' ').trim()),
        body: chunk.slice(chunk.indexOf('{') + 1).replace(/\s+/g, ' ').trim(),
      }));
  }

  /** The component-local fallback px for a geometry token (what a NON-TV host renders). */
  function fallbackPx(token: string): number {
    const m = style.match(new RegExp(`var\\(--${token},\\s*([\\d.]+)px\\)`));
    if (!m) throw new Error(`Slider.vue geometry must read var(--${token}, <px>)`);
    return Number(m[1]);
  }

  /** The [data-tv] override px for a geometry token (throws if absent or TV-unscoped). */
  function tvPx(token: string): number {
    const rule = rules(tvRaw).find((r) => new RegExp(`--${token}\\s*:`).test(r.body));
    if (!rule) throw new Error(`tv.css: no rule sets --${token} — the [data-tv] slider scale was removed`);
    for (const sel of rule.selectors) {
      expect(sel, `--${token} override escaped [data-tv]: "${sel}"`).toContain('[data-tv]');
    }
    const m = rule.body.match(new RegExp(`--${token}:\\s*([\\d.]+)px`));
    if (!m) throw new Error(`tv.css --${token}: expected a px value`);
    return Number(m[1]);
  }

  it('reads thumb/track geometry from tokens; the aliased properties consume the vars', () => {
    expect(style).toMatch(/--_thumb:\s*var\(--thumb-size,\s*[\d.]+px\)/);
    expect(style).toMatch(/--_track:\s*var\(--track-height,\s*[\d.]+px\)/);
    expect(style).toMatch(/\.phlix-slider__track\s*\{[^}]*height:\s*var\(--_track\)/);
    expect(style).toMatch(/\.phlix-slider__thumb\s*\{[^}]*width:\s*var\(--_thumb\)/);
  });

  it('ships no px literals in the thumb/track geometry (design-061 grep law)', () => {
    expect(style).not.toMatch(/--_thumb:\s*[\d.]+px/);
    expect(style).not.toMatch(/--_track:\s*[\d.]+px/);
    const trackRule = style.match(/\.phlix-slider__track\s*\{[^}]*\}/)?.[0] ?? '';
    expect(trackRule).not.toBe('');
    expect(trackRule).not.toMatch(/height:\s*[\d.]+px/);
  });

  it('keeps NON-TV pixels identical to the pre-token literals (14px thumb, 5px track)', () => {
    expect(fallbackPx('thumb-size')).toBe(14);
    expect(fallbackPx('track-height')).toBe(5);
  });

  it('grows computed thumb + track under [data-tv] (larger TV acquisition targets)', () => {
    expect(tvPx('thumb-size')).toBeGreaterThan(fallbackPx('thumb-size'));
    expect(tvPx('track-height')).toBeGreaterThan(fallbackPx('track-height'));
  });

  it('ships no [data-tv] rule in its own stylesheet — the scale stays token-owned', () => {
    // Mirrors the Menu.test.ts ring law (S-ui-design-24): a component-local TV rule
    // would fork geometry out of tv.css and restyle any subtree a host marks TV.
    expect(style).not.toContain('[data-tv]');
  });

  it('survives the minifier in the shipped bundle with BOTH sides of the scale intact (S232 built arm)', () => {
    // builtCss.ts doctrine: source-text pins are blind to the build. The tv
    // computation only holds if style.css still carries the fallback-bearing
    // var() pair AND the [data-tv] overrides — asserted here on committed bytes.
    const built = readBuiltCss('style.css');
    expect(built).toMatch(/--_thumb:\s*var\(--thumb-size,\s*14px\)/);
    expect(built).toMatch(/--_track:\s*var\(--track-height,\s*5px\)/);
    const trackRule = built.match(/\.phlix-slider__track[^{]*\{([^}]*)\}/)?.[1] ?? '';
    expect(trackRule).toMatch(/height:\s*var\(--_track\)/);
    expect(trackRule).not.toMatch(/height:\s*[\d.]+px/);
    const tvBlock =
      [...built.matchAll(/\[data-tv\]\s*\{([^}]*)\}/g)].map((m) => m[1]).find((b) => b.includes('--control-h')) ?? '';
    expect(tvBlock, 'shipped style.css lost the [data-tv] control block').not.toBe('');
    for (const [token, floor] of [['thumb-size', 14], ['track-height', 5]] as const) {
      const m = tvBlock.match(new RegExp(`--${token}:\\s*([\\d.]+)px`));
      expect(m, `shipped [data-tv] block lost --${token}`).toBeTruthy();
      expect(Number(m![1]), `shipped --${token} must stay above the component fallback`).toBeGreaterThan(floor);
    }
  });
});

/**
 * S-design-020 (finding ui-design-025) — the Slider gets a >=24px invisible hit band.
 *
 * The visible rail is 5px tall on a non-TV host. Five pixels is not a target: a
 * thumb is 14px, a fingertip is ~40px, a D-pad cursor arrives in discrete steps.
 * Before this step, a pointerdown 10px off the rail's vertical center fell
 * through to whatever was behind the slider and scrubbed nothing, so the
 * component's own acceptance ("pointerdown 10px off-track-center still scrubs
 * value") was unmet on every host.
 *
 * The cure is the one Scrubber.vue already ships for the player bar
 * (phlix-ui-player-055): a transparent `::before` on the element that OWNS the
 * pointer handlers, sized by `inset` and hit-tested as part of that element.
 * Pseudo-elements are not a separate hit target in the DOM — the browser
 * resolves the pointer to `.phlix-slider__track`, whose `onPointerdown` maps
 * `clientX` to a value exactly as before. So the band adds acquisition area and
 * changes neither the paint nor the maths.
 *
 * jsdom computes neither scoped-SFC CSS nor custom-property substitution (the
 * constraint design-061 above records for the geometry pins), so the band is
 * pinned as an honest file-level style contract: the two numbers a real host
 * would resolve are parsed from the shipped sources and compared, and the same
 * rule is re-read from the committed bundle so a minifier that erases it turns
 * the pin red rather than quietly shipping a slider with no band.
 */
describe('Slider — invisible >=24px hit band (S-design-020 / ui-design-025)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const sliderSrc = readFileSync(join(here, 'Slider.vue'), 'utf8');
  const style = sliderSrc.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? '';
  const band = style.match(/\.phlix-slider__track::before\s*\{([^}]*)\}/)?.[1] ?? '';
  const trackRule = style.match(/\.phlix-slider__track\s*\{([^}]*)\}/)?.[1] ?? '';

  /** A px literal declared in Slider.vue's stylesheet, or a loud failure. */
  function declaredPx(re: RegExp, what: string): number {
    const m = style.match(re);
    if (!m) throw new Error(`Slider.vue: ${what} is missing — the band is no longer derived`);
    return Number(m[1]);
  }

  const railFallback = declaredPx(/--_track:\s*var\(--track-height,\s*([\d.]+)px\)/, '--_track fallback');
  const hitPad = declaredPx(/--_hit-pad:\s*([\d.]+)px/, '--_hit-pad overhang');
  const hitFloor = declaredPx(/--_hit:\s*max\(\s*([\d.]+)px/, '--_hit minimum-target floor');

  /** What `--_hit` resolves to on a host whose rail is `rail` px tall. */
  const bandHeight = (rail: number) => Math.max(hitFloor, rail + 2 * hitPad);

  it('the band hangs off the element that owns the pointer handlers', () => {
    // Not the root: the root's own padding is 8px, and a band on the root would
    // have to be re-derived from the rail anyway. The track carries
    // onPointerdown/move/up/cancel, so it is the element that must grow.
    expect(band, 'no .phlix-slider__track::before rule — the hit band was removed').not.toBe('');
    expect(band).toMatch(/content:\s*''/);
    expect(band).toMatch(/position:\s*absolute/);
    // Centered on the rail: one derived value serves both block edges, so the
    // band cannot drift above or below the visible bar as the rail changes size.
    expect(band).toMatch(/inset-block:\s*calc\(\(var\(--_track\) - var\(--_hit\)\) \/ 2\)/);
  });

  it('reaches >=10px off the rail center on a non-TV host (seat acceptance)', () => {
    const height = bandHeight(railFallback);
    expect(height, 'non-TV band height').toBeGreaterThanOrEqual(24);
    // The acceptance is measured from the track CENTER, so half the band is the
    // distance a pointerdown may miss by and still scrub.
    expect(height / 2, 'pointerdown offset still inside the band').toBeGreaterThanOrEqual(10);
  });

  it('is floored at the 24px minimum-target rule, whatever a host does to the rail', () => {
    // max() is the whole point of the formula: a host that shrinks the rail must
    // shrink the visible bar only, never the acquisition target.
    expect(bandHeight(0)).toBe(24);
    expect(bandHeight(hitFloor)).toBeGreaterThanOrEqual(24);
    for (const rail of [0, 1, 2, 5, 12]) {
      expect(bandHeight(rail), `band for a ${rail}px rail`).toBeGreaterThanOrEqual(24);
    }
  });

  it('is paint-neutral, so the visual snapshot is unchanged', () => {
    // "Visual snapshot unchanged" is an acceptance clause, not a vibe: the band
    // may add area and nothing else. Any ink here would be a visible halo.
    for (const prop of ['background', 'border', 'box-shadow', 'outline', 'opacity', 'filter']) {
      expect(band, `the hit band must not declare ${prop}()`).not.toMatch(new RegExp(`(^|[;\\s])${prop}[\\s:]`));
    }
    expect(band).not.toMatch(/display:\s*none/); // display:none would unmake the hit target
    expect(band).not.toMatch(/pointer-events:\s*none/); // and so would pointer-events:none
  });

  it('keeps its -1 local to the track, and never steals a real control', () => {
    expect(band).toMatch(/z-index:\s*-1/);
    // A negative child with no stacking context on its parent is promoted to an
    // ANCESTOR context, where that ancestor's own background paints over the
    // band — hit-testing follows paint order, so the band would stop receiving
    // the pointerdown it exists to catch. `isolate` is what makes z-index:-1 work.
    expect(trackRule).toMatch(/isolation:\s*isolate/);
  });

  it('does not widen past the rails: the band is exactly the rail width', () => {
    // clampStep would absorb an x overshoot, but a band that hung past 0%/100%
    // would steal horizontal clicks from whatever sits beside the slider.
    expect(band).toMatch(/inset-inline:\s*0/);
  });

  it('grows with the rail on a TV host, and the bump stays token-owned', () => {
    const tvRaw = readFileSync(join(here, '../../tokens/tv.css'), 'utf8');
    const m = tvRaw.match(/--track-height:\s*([\d.]+)px/);
    expect(m, 'tv.css must still set --track-height for the 10-foot rail').toBeTruthy();
    const tvRail = Number(m![1]);
    expect(bandHeight(tvRail), 'TV band must be roomier than the non-TV band')
      .toBeGreaterThan(bandHeight(railFallback));
    // Same law design-061 pins: no TV selector in the component's own sheet.
    expect(style).not.toMatch(/data-tv/);
  });

  it('survives the minifier in the shipped bundle (S232 built arm)', () => {
    // builtCss.ts doctrine: a source-text pin cannot see the build. Asserted on
    // committed bytes, so a minifier/target change that drops the band — or
    // drops the two custom properties its calc() depends on — turns this red
    // instead of shipping a slider back to a 5px acquisition target.
    const built = readBuiltCss('style.css');
    // lightningcss rewrites `::before` to `:before` and `inset-inline:0` to a
    // left/right pair, so the arm matches the SHIPPED spelling.
    const builtBand =
      [...built.matchAll(/\.phlix-slider__track\[data-v-[0-9a-f]+\]:{1,2}before\s*\{([^}]*)\}/g)]
        .map((m) => m[1])
        .at(-1) ?? '';
    expect(builtBand, 'shipped style.css lost the hit band').not.toBe('');
    expect(builtBand).toMatch(/inset-block:\s*calc\(\(var\(--_track\) - var\(--_hit\)\) \/ 2\)/);
    expect(builtBand).toMatch(/z-index:\s*-1/);
    expect(builtBand).not.toMatch(/background/);
    const builtTrack = built.match(/\.phlix-slider__track\[data-v-[0-9a-f]+\]\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(builtTrack, 'shipped track lost the stacking context that keeps -1 local').toMatch(/isolation:\s*isolate/);
    // the band's inputs must still be declared where the band can resolve them
    expect(built).toMatch(/--_hit-pad:\s*10px/);
    expect(built).toMatch(/--_hit:\s*max\(24px,\s*calc\(var\(--_track\) \+ 2 \* var\(--_hit-pad\)\)\)/);
  });

  it('a pointerdown beyond the rail box still resolves to a clamped rail value (EXPECTED-PASS regression)', async () => {
    // The band makes off-rail pointerdowns reachable, so the clientX→value map
    // is now genuinely exercised outside the rail's own rect. It must stay
    // in-range: an out-of-bounds emit would drive volume/scrub past its rails.
    const w = mount(Slider, { props: { modelValue: 50, min: 0, max: 100, step: 1 }, attachTo: document.body });
    const track = w.find('.phlix-slider__track').element as HTMLElement;
    track.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, right: 200, bottom: 5, height: 5, x: 0, y: 0, toJSON() {} }) as DOMRect;
    const fire = (clientX: number) => {
      const ev = new Event('pointerdown', { bubbles: true });
      Object.defineProperty(ev, 'clientX', { value: clientX });
      Object.defineProperty(ev, 'pointerId', { value: 1 });
      track.dispatchEvent(ev);
    };
    fire(-40); // left of the rail
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([0]);
    fire(260); // right of the rail
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([100]);
    w.unmount();
  });
});
