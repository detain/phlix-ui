/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readBuiltCss } from '../test/builtCss';
import { supportsBlockBodies, scopedRuleBodies } from '../test/builtCss';
import AppLayout from './AppLayout.vue';
import AppBackdrop from '../components/AppBackdrop.vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';

const wrappers: VueWrapper[] = [];
function mountLayout() {
  const w = mount(AppLayout, {
    slots: {
      logo: '<span class="L">brand</span>',
      nav: '<a class="N" href="#">Browse</a>',
      actions: '<button class="A">act</button>',
      default: '<div class="M">page</div>',
      footer: '<span class="F">foot</span>',
    },
  });
  wrappers.push(w);
  return w;
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  setActivePinia(createPinia());
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.restoreAllMocks();
});

describe('AppLayout', () => {
  it('renders the logo / nav / actions / default / footer slots', () => {
    const w = mountLayout();
    expect(w.find('.shell__brand .L').exists()).toBe(true);
    expect(w.find('.shell__nav .N').exists()).toBe(true);
    expect(w.find('.shell__actions .A').exists()).toBe(true);
    expect(w.find('.shell__main .M').exists()).toBe(true);
    expect(w.find('.shell__footer .F').exists()).toBe(true);
  });

  it('exposes a skip-to-content link that targets the labelled <main> (R6.5a)', () => {
    const w = mountLayout();
    const skip = w.find('a.shell__skip');
    expect(skip.exists()).toBe(true);
    expect(skip.attributes('href')).toBe('#main');
    expect(skip.text()).toBe('Skip to content');
    const main = w.find('main.shell__main');
    expect(main.attributes('id')).toBe('main'); // the skip target resolves
    expect(main.attributes('tabindex')).toBe('-1'); // programmatically focusable, not a tab stop
  });

  it('reveals the sticky bar when focus reaches chrome inside it (CU-108)', async () => {
    const w = mountLayout();
    // Scroll far down — the bar hides (visual-only transform, chrome still focusable).
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => 400 });
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();
    expect(w.get('header.shell__bar').classes()).toContain('is-hidden');

    // Tabbing into the nav (focusin bubbles to the bar) must bring it back.
    await w.get('.shell__nav .N').trigger('focusin');
    await flushPromises();
    expect(w.get('header.shell__bar').classes()).not.toContain('is-hidden');
  });

  it('mounts the AppBackdrop atmosphere gated on prefs.atmosphere', async () => {
    const w = mountLayout();
    const prefs = usePreferencesStore();
    expect(w.findComponent(AppBackdrop).props('enabled')).toBe(true);
    prefs.atmosphere = false;
    await flushPromises();
    expect(w.findComponent(AppBackdrop).props('enabled')).toBe(false);
  });

  it('opens a keyboard-trappable drawer from the hamburger, mirroring the nav slot', async () => {
    const w = mountLayout();
    expect(document.body.querySelector('.shell__drawer')).toBeNull(); // closed initially
    await w.get('.shell__hamburger').trigger('click');
    await flushPromises();
    const drawer = document.body.querySelector('.shell__drawer');
    expect(drawer).not.toBeNull();
    expect(drawer!.querySelector('.N')).not.toBeNull(); // same nav slot in the drawer
  });

  it('closes the drawer when a nav item inside it is clicked', async () => {
    const w = mountLayout();
    await w.get('.shell__hamburger').trigger('click');
    await flushPromises();
    const link = document.body.querySelector('.shell__drawer .N') as HTMLElement;
    expect(link).not.toBeNull();
    link.dispatchEvent(new Event('click', { bubbles: true }));
    await flushPromises();
    expect(document.body.querySelector('.shell__drawer')).toBeNull();
  });

  it('renders no footer element when no footer slot is provided', () => {
    const w = mount(AppLayout, { slots: { default: '<div />' } });
    wrappers.push(w);
    expect(w.find('.shell__footer').exists()).toBe(false);
    // no nav slot -> no hamburger
    expect(w.find('.shell__hamburger').exists()).toBe(false);
  });

  it('lands a fallthrough `shell--flush` class on the root shell (S34 full-bleed)', () => {
    const w = mount(AppLayout, { slots: { default: '<div class="M" />' }, attrs: { class: 'shell--flush' } });
    wrappers.push(w);
    const shell = w.find('.shell');
    expect(shell.exists()).toBe(true);
    expect(shell.classes()).toContain('shell'); // its own class is preserved…
    expect(shell.classes()).toContain('shell--flush'); // …plus the flag
  });
});

describe('AppLayout — full-bleed (`shell--flush`) CSS is gated + non-leaking (S34)', () => {
  // Read the raw SFC source: jsdom does not apply an SFC's compiled <style>, so we
  // pin the CSS contract by asserting the rules exist and are strictly anchored
  // under `.shell.shell--flush` (present only on the fullBleed player route) — which
  // is what proves the default (no-flush) layout for every other page is untouched.
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './AppLayout.vue'), 'utf8');

  it('hides the sticky bar only under `.shell.shell--flush`', () => {
    expect(src).toMatch(/\.shell\.shell--flush\s+\.shell__bar\s*\{\s*display:\s*none;\s*\}/);
  });

  it('zeroes the main gutter only under `.shell.shell--flush`', () => {
    expect(src).toMatch(/\.shell\.shell--flush\s+\.shell__main\s*\{\s*padding:\s*0;\s*\}/);
  });

  it('anchors EVERY flush rule under `.shell--flush` (no bare selector can leak)', () => {
    // Grab the non-scoped <style> block that carries the flush overrides…
    const blocks = [...src.matchAll(/<style(?![^>]*scoped)[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
    const flushBlock = blocks.find((b) => b.includes('shell--flush'));
    expect(flushBlock, 'a non-scoped style block carries the flush rules').toBeTruthy();
    // …and assert every selector (the text before each `{`) mentions `.shell--flush`.
    const selectors = [...flushBlock!.matchAll(/([^{}]+)\{/g)]
      .map((m) => m[1].trim())
      .filter((s) => s.length > 0 && !s.startsWith('@') && !s.startsWith('/*'));
    expect(selectors.length).toBeGreaterThan(0);
    for (const sel of selectors) {
      expect(sel, `selector "${sel}" must be gated under .shell--flush`).toContain('.shell--flush');
    }
  });

  it('SHIPS both flush rules in the built dist/style.css (S232)', () => {
    // S34's CSS assertions are all regexes over this SFC's raw text, which is
    // blind by construction: commenting out the whole non-scoped <style> block
    // — verified genuinely inert by @vue/compiler-sfc (non-scoped blocks 1 → 0)
    // — left 11/11 of them GREEN. The suite could not detect the chrome-removal
    // stylesheet ceasing to reach the browser at all.
    //
    // These are the exact minified bytes lightningcss emits for the two rules, so
    // the assertion fails if the block is removed, if it stops being emitted into
    // the single aggregated stylesheet (cssCodeSplit), or if minification mangles
    // the selector. `dist/` is committed and `npm run dist:check` fails any PR
    // whose src/ changed without a rebuild, so this reads shipped bytes.
    const css = readBuiltCss('style.css');
    expect(css, 'the flush bar rule must reach the built stylesheet').toContain(
      '.shell.shell--flush .shell__bar{display:none}',
    );
    expect(css, 'the flush gutter rule must reach the built stylesheet').toContain(
      '.shell.shell--flush .shell__main{padding:0}',
    );
  });

  it('leaves the scoped default `.shell__main` gutter intact (the normal layout)', () => {
    // The DEFAULT main still carries its `var(--space-6) var(--space-5)` gutter in
    // the scoped block — the flush rule only overrides it under the flag.
    expect(src).toMatch(/\.shell__main\s*\{[\s\S]*?padding:\s*var\(--space-6\)\s+var\(--space-5\);/);
  });
});

describe('AppLayout — dvh ordering + safe-area chrome (S-ui-shell-34)', () => {
  // phlix-ui-shell-050: the shell measured the mobile INITIAL viewport (100vh),
  // so browser-chrome collapse left the footer + bottom chrome under-cut. Fix:
  // `min-height: 100dvh` with the vh fallback in an @supports block.
  // phlix-ui-shell-056: no safe-area tokens existed; shell chrome (skip link,
  // bar row, page gutters, footer) could sit under a notch / punch-hole /
  // home-indicator / overscan edge. Fix: `--safe-area-*` token declarations in
  // the repo token layer (src/tokens/tv.css :root) consumed through the belt-
  // and-braces form `var(--safe-area-X, env(safe-area-inset-X, 0px))` so each
  // rule is correct even without the token stylesheet loaded.
  //
  // jsdom computes env() to empty and never applies an SFC <style>, so these
  // are text-pins over the source CSS + membership/rule assertions over the
  // BUILT stylesheet (the S232 doctrine above, p21 SearchPage precedent):
  // source-only regex is blind to the build, and a duplicate-declaration pair
  // is invisible to the source but fatal in the artifact (lightningcss
  // collapses it, silently deleting the vh fallback — see the Player theater-
  // mode comment; the pair form is therefore BANNED here and pinned against).

  const here = dirname(fileURLToPath(import.meta.url));
  // Strip /* */ comments first: the source carries the BANNED pair form inside
  // the rationale comments themselves (the `100vh; 100dvh` example), which
  // would otherwise satisfy a naive regex.
  const cssSrc = readFileSync(join(here, './AppLayout.vue'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const tokensSrc = readFileSync(join(here, '../tokens/tv.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const built = readBuiltCss('style.css');

  it('the shell height is `100dvh` with the `100vh` fallback ONLY in an @supports block (shell-050, S232-safe form)', () => {
    // Exactly one of each declaration survives comment-stripping — a duplicate-
    // pair (both in one rule) is the shape the S232 minifier-erase bug produced.
    expect((cssSrc.match(/min-height:\s*100dvh;/g) || []).length).toBe(1);
    expect((cssSrc.match(/min-height:\s*100vh;/g) || []).length).toBe(1);
    // The vh line is the @supports arm's sole declaration (not a bare override
    // that dvh-capable engines would still evaluate after the dvh line).
    expect(cssSrc).toMatch(/@supports not \(height: 100dvh\)\s*\{\s*\.shell\s*\{\s*min-height: 100vh;\s*\}\s*\}/);
  });

  it('BOTH arms ship in the built stylesheet: scoped `.shell` carries `100dvh` and a `not (height:100dvh)` block carries the `100vh` fallback (shell-050, S232)', () => {
    const shellBodies = scopedRuleBodies(built, '.shell');
    expect(shellBodies.length, 'the shell rule must reach the built stylesheet').toBeGreaterThanOrEqual(2);
    const dvhArms = shellBodies.filter((b) => b.includes('min-height:100dvh'));
    const vhArms = shellBodies.filter((b) => b.includes('min-height:100vh'));
    expect(dvhArms.length, 'the dvh primary must ship').toBe(1);
    expect(vhArms.length, 'the vh fallback must ship').toBe(1);
    // Pair-collapse tripwire: if a future edit re-introduces the duplicate pair,
    // lightningcss collapses it and ONE body carries both lines (and the @supports
    // arm below disappears). Either way the artifact must never hold both at once.
    for (const b of shellBodies) {
      expect(b.includes('min-height:100vh') && b.includes('min-height:100dvh'), 'no rule body may hold both units').toBe(false);
    }
    expect(supportsBlockBodies(built, 'not (height:100dvh)', '.shell').length).toBeGreaterThanOrEqual(1);
  });

  it('the token layer declares the four `--safe-area-*` vars with 0px fallbacks (shell-056)', () => {
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      expect(
        tokensSrc,
        `tv.css :root must declare --safe-area-${side} from env(safe-area-inset-${side})`,
      ).toMatch(new RegExp(`--safe-area-${side}:\\s*env\\(safe-area-inset-${side},\\s*0px\\)`));
    }
  });

  it('every chrome consumption uses the belt form — token WITH its own env() fallback (shell-056)', () => {
    // The counts are the consumer census: top x3 (skip-link rest, skip-link
    // hide-transform, bar padding-top), left x3 (skip-link, bar row, route
    // content), right x2 (bar row, route content), bottom x2 (footer, route
    // content — S-shell-026 gave `.shell__main` the block-end clearance).
    const belt = (side: string) => `var(--safe-area-${side}, env(safe-area-inset-${side}, 0px))`;
    const count = (needle: string) => (cssSrc.split(needle).length - 1);
    expect(count(belt('top'))).toBe(3);
    expect(count(belt('left'))).toBe(3);
    expect(count(belt('right'))).toBe(2);
    expect(count(belt('bottom'))).toBe(2);
    // Anti-ungirded law: no bare env(safe-area-inset-*) may appear OUTSIDE the
    // belt form (a raw-env consumer silently loses its token-layer indirection).
    const envTotal = (cssSrc.match(/env\(safe-area-inset-(top|right|bottom|left), 0px\)/g) || []).length;
    expect(envTotal, 'every env() inset use must be the belt form’s fallback half').toBe(10);
    // The skip-link hide clearance is exact (own height + gutter + inset), not
    // the old fixed -150% which could leave a sliver when the inset was large.
    expect(cssSrc).toMatch(/\.shell__skip\s*\{[\s\S]*?transform:\s*translateY\(calc\(-100% - var\(--space-3\) - var\(--safe-area-top, env\(safe-area-inset-top, 0px\)\)\)\);/);
    expect(cssSrc).not.toMatch(/translateY\(-150%\)/);
  });

  it('the built stylesheet carries the token block AND the belted consumers (shell-056, S232)', () => {
    // Membership proof on the artifact (minifier may normalize whitespace
    // inside env()/var() — assert each token by its declaration head, and each
    // consumer via its scoped rule body, not a full-line literal).
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      expect(built, `--safe-area-${side} must ship`).toMatch(
        new RegExp(`--safe-area-${side}:\\s*env\\(safe-area-inset-${side},\\s*0px\\)`),
      );
    }
    const footer = scopedRuleBodies(built, '.shell__footer');
    expect(footer.some((b) => /padding-bottom:calc\(var\(--space-5\) \+ var\(--safe-area-bottom,/.test(b)), 'footer inset clearance must ship').toBe(true);
    const bar = scopedRuleBodies(built, '.shell__bar');
    expect(bar.some((b) => /padding-top:var\(--safe-area-top,/.test(b)), 'bar inset strip must ship').toBe(true);
    const inner = scopedRuleBodies(built, '.shell__inner');
    expect(inner.some((b) => /padding-inline:calc\(var\(--space-5\) \+ var\(--safe-area-left,/.test(b)), 'bar row inline clearance must ship').toBe(true);
    const skip = scopedRuleBodies(built, '.shell__skip');
    expect(skip.some((b) => /top:calc\(var\(--space-3\) \+ var\(--safe-area-top,/.test(b)), 'skip-link inset top must ship').toBe(true);
  });
});

// phlix-ui__shell::S-shell-026 (ui-shell-028) — the block-end half of the
// shell-056 law above. `.shell__footer` absorbed the home-indicator / bottom
// overscan inset, but the footer is CONDITIONAL (`v-if="$slots.footer"`): on a
// page that renders no footer, `<main>` IS the bottom of the shell and carried
// only the flat `var(--space-6)` gutter, so the last row of route content sat
// under the inset. Fix: `.shell__main` gains the footer rule's belt-form
// `padding-bottom` calc (the ":239 idiom" the plan cites), sized off its own
// block gutter.
//
// The proof is a computed-style snapshot, which the text pins above cannot be:
// vitest's jsdom never applies an SFC's <style>, so this suite injects the
// block itself (S-shell-049 UserMenu precedent) on top of the two token
// stylesheets the app actually loads, in cascade order (src/tokens/index.ts).
// jsdom DOES resolve the belt calc (probe: `--space-6` + a set
// `--safe-area-bottom` sum into `padding-bottom`), so the assertion
// discriminates — under the pre-fix rule the inset is invisible to the
// computed value (24px with or without a 34px strip).
describe('AppLayout — bottom safe-area clearance on main, footer-less page (phlix-ui__shell::S-shell-026)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const sfcSrc = readFileSync(join(here, './AppLayout.vue'), 'utf8');
  // Raw authored bytes — the INJECTED sheet must be the stylesheet as shipped,
  // not a comment-stripped copy (this is the text jsdom parses).
  const styleBlock = /<style scoped>([\s\S]*?)<\/style>/.exec(sfcSrc)?.[1] ?? '';

  // The gutter tokens, resolved from the real package rather than hand-copied
  // (MediaBackdropRow.test.ts precedent for the same resolution strategy).
  const nodeRequire = createRequire(import.meta.url);
  function resolveTokensStylesheet(): string {
    try {
      return nodeRequire.resolve('@phlix/tokens/style.css');
    } catch {
      return join(dirname(nodeRequire.resolve('@phlix/tokens/package.json')), 'dist/style.css');
    }
  }
  const sheets = [
    readFileSync(resolveTokensStylesheet(), 'utf8'),
    readFileSync(join(here, '../tokens/tv.css'), 'utf8'),
    styleBlock,
  ];

  let styleEls: HTMLStyleElement[] = [];
  beforeEach(() => {
    styleEls = sheets.map((text) => {
      const el = document.createElement('style');
      el.textContent = text;
      document.head.appendChild(el);
      return el;
    });
  });
  afterEach(() => {
    // A global token sheet left in the shared jsdom document is a booby trap for
    // the next test in the file.
    styleEls.forEach((el) => el.remove());
    styleEls = [];
  });

  it('.shell__main declares the block-end clearance in the belt form (the footer :239 idiom)', () => {
    expect(styleBlock).toMatch(
      /\.shell__main\s*\{[^}]*padding-bottom:\s*calc\(var\(--space-6\)\s*\+\s*var\(--safe-area-bottom, env\(safe-area-inset-bottom, 0px\)\)\);/,
    );
  });

  it('the clearance ships in the built stylesheet (S232)', () => {
    const main = scopedRuleBodies(readBuiltCss('style.css'), '.shell__main');
    expect(main.length, 'the main rule must reach the built stylesheet').toBeGreaterThanOrEqual(1);
    expect(
      main.some((b) => /padding-bottom:calc\(var\(--space-6\) \+ var\(--safe-area-bottom,/.test(b)),
      'main inset clearance must ship',
    ).toBe(true);
  });

  it('computed padding-bottom absorbs the inset with NO footer rendered', () => {
    // `attachTo` is not decorative: the tokens live on :root, and jsdom only
    // resolves inherited custom properties for an element in the document.
    const w = mount(AppLayout, {
      slots: { default: '<div class="M">page</div>' },
      attachTo: document.body,
    });
    wrappers.push(w);
    const main = w.get('main.shell__main').element as HTMLElement;
    // The exact page the finding is about: no footer slot, so `<main>` is the
    // bottom of the shell.
    expect(w.find('.shell__footer').exists()).toBe(false);
    // No inset in effect -> the belt's own 0px fallback leaves the plain gutter
    // (var(--space-6) = 1.5rem at jsdom's 16px root).
    expect(getComputedStyle(main).paddingBottom).toBe('24px');
    // A 34px home-indicator strip is ADDED to the gutter, never ignored.
    main.style.setProperty('--safe-area-bottom', '34px');
    expect(getComputedStyle(main).paddingBottom).toBe('58px');
  });
});
