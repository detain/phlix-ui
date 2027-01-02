/**
 * S-design-027 (phlix-ui-design-035) — the backdrop-blur ladder.
 *
 * The estate had ONE blur token (`--scrim-blur`, theme-owned) and five
 * hand-rolled tiers sitting beside it: `blur(8px)` on the MediaCard quality
 * badge, `blur(12px)` on the ToastHost toast and the MediaGrid back-to-top FAB,
 * `blur(16px)` the FilterBar sticky bar used to wear. Tiers that drift on their
 * own cannot be carved out: the design-025 / design-019 low-power rules had
 * nothing to hook, so no carve-out ever reached them.
 *
 * The cure is `--blur-{sm,md,lg}` in the repo token layer (`src/tokens/tv.css`),
 * each rung valued at the literal it replaces so the conversion is
 * pixel-neutral, plus a `[data-tv]` arm that collapses the WHOLE ladder to 0px.
 * That arm is the acceptance's second clause: the low-power/TV carve-out hooks
 * the TOKENS, so retiring backdrop blur on a weak compositor is one edit in the
 * token layer instead of a hunt through components.
 *
 * `--scrim-blur` deliberately stays a SEPARATE family: it is in
 * `THEME_TOKEN_ALLOWLIST` (src/composables/themeTokens.ts:116), mirrored by the
 * server's `ThemeTokenAllowlist`, and pinned seat-by-seat by Modal.test.ts and
 * CommandPalette.test.ts. Folding the scrim into a component ladder would break
 * the plugin-theme contract across repos for zero rendering gain, so the
 * overlay seats keep `blur(var(--scrim-blur))` and this file pins that they do.
 *
 * Source-level pins are the convicting shape (jsdom does not resolve scoped SFC
 * `<style>` — full probe note in FilterBar.test.ts, S-ui-design-21, and the
 * same-file precedent in MediaCard.test.ts). Every assertion binds a SPECIFIC
 * selector or declaration, and the detector arms carry anti-vacuity plants so a
 * silently-narrowed regex cannot pass the census by matching nothing.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readBuiltCss } from '../test/builtCss';

const here = dirname(fileURLToPath(import.meta.url));

/** tv.css with its `/* *\/` blocks removed: prose in this file names the
 *  literals, and a naive regex would read the rationale as a declaration. */
const tvRaw = readFileSync(join(here, 'tv.css'), 'utf8');
const tvCss = tvRaw.replace(/\/\*[\s\S]*?\*\//g, '');

/** The ladder as the seat's finding describes it, at the measured values. */
const RUNGS: Readonly<Record<string, string>> = {
  '--blur-sm': '8px',
  '--blur-md': '12px',
  '--blur-lg': '16px',
};

/** The three overlay seats that already rode `--scrim-blur` before this step. */
const SCRIM_SEATS = ['../components/ui/Modal.vue', '../components/ui/Sheet.vue'];

/** Seats whose blur this step moved onto the ladder, with the rung each reads. */
const CONVERTED: ReadonlyArray<{ file: string; rung: string }> = [
  { file: '../components/MediaCard.vue', rung: '--blur-sm' },
  { file: '../components/ui/ToastHost.vue', rung: '--blur-md' },
  { file: '../components/MediaGrid.vue', rung: '--blur-md' },
];

/** Every seat the step names — the census the acceptance's first clause reads. */
const NAMED_SEATS = [
  '../components/MediaCard.vue',
  '../components/ui/ToastHost.vue',
  '../components/MediaGrid.vue',
  '../components/FilterBar.vue',
  '../components/ui/Sheet.vue',
  '../components/ui/Modal.vue',
];

/** A `blur()` whose argument is a raw length — the hand-pinned shape. A
 *  `blur(var(--x, 8px))` belt is NOT this: the literal there is a fallback
 *  INSIDE var(), which the ladder idiom requires. */
const HAND_PINNED_BLUR = /blur\(\s*[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)(?:px|rem|em|%)|blur\(\s*\d/;

/** Concatenated `<style>` text of an SFC, comments stripped. */
function styleText(rel: string): string {
  const src = readFileSync(join(here, rel), 'utf8');
  const style = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  return style.replace(/\/\*[\s\S]*?\*\//g, '');
}

describe('S-design-027 — the --blur-{sm,md,lg} ladder is declared in the token layer (ui-design-035)', () => {
  it('the :root block declares every rung at the literal it replaces', () => {
    for (const [rung, value] of Object.entries(RUNGS)) {
      expect(
        tvCss,
        `tv.css :root must declare --${rung.slice(2)}: ${value}`,
      ).toMatch(new RegExp(`:root\\s*\\{[^}]*${rung.replace(/-/g, '\\-')}:\\s*${value.replace('.', '\\.')}\\s*;`));
    }
  });

  it('the [data-tv] arm collapses EVERY rung to 0px (the low-power carve-out)', () => {
    const arms = [...tvCss.matchAll(/\[data-tv\]\s*\{([^}]*)\}/g)].map((m) => m[1]);
    expect(arms.length, 'tv.css must still carry its [data-tv] blocks').toBeGreaterThan(0);
    const collapsed = arms.join('\n');
    for (const rung of Object.keys(RUNGS)) {
      expect(
        collapsed,
        `[data-tv] must re-declare ${rung} so the 10-foot panel pays no backdrop blur`,
      ).toMatch(new RegExp(`${rung.replace(/-/g, '\\-')}:\\s*0px\\s*;`));
    }
  });

  it('the TV collapse FOLLOWS the :root declaration — equal specificity, so source order decides', () => {
    // On <html>, `:root` and `[data-tv]` are both (0,1,0): the collapse wins the
    // cascade ONLY by shipping later in the file. A reorder would silently
    // un-carve the ladder on TV while every other assertion stayed green.
    const rootAt = tvCss.search(/:root\s*\{[^}]*--blur-sm/);
    const tvAt = tvCss.search(/\[data-tv\]\s*\{[^}]*--blur-sm:\s*0px/);
    expect(rootAt).toBeGreaterThanOrEqual(0);
    expect(tvAt).toBeGreaterThanOrEqual(0);
    expect(tvAt, 'the [data-tv] collapse must come after the :root ladder').toBeGreaterThan(rootAt);
  });

  it('the ladder ships in the built bundle the consumers load', () => {
    const built = readBuiltCss('style.css');
    for (const [rung, value] of Object.entries(RUNGS)) {
      expect(built, `dist/style.css must declare ${rung}: ${value}`).toMatch(
        new RegExp(`${rung.replace(/-/g, '\\-')}:\\s*${value.replace('.', '\\.')}\\s*[;}]`),
      );
      expect(built, `dist/style.css must collapse ${rung} under [data-tv]`).toMatch(
        new RegExp(`\\[data-tv\\][^{]*\\{[^}]*${rung.replace(/-/g, '\\-')}:\\s*0px`),
      );
    }
  });
});

describe('S-design-027 — the named seats consume the ladder, with their original literal as the belt', () => {
  it('each converted seat reads its rung through var() with its own fallback', () => {
    for (const { file, rung } of CONVERTED) {
      const literal = RUNGS[rung];
      expect(
        styleText(file),
        `${file} must write blur(var(${rung}, ${literal}))`,
      ).toMatch(
        new RegExp(
          `backdrop-filter:\\s*blur\\(\\s*var\\(\\s*${rung.replace(/-/g, '\\-')}\\s*,\\s*${literal}\\s*\\)\\s*\\)`,
        ),
      );
    }
  });

  it('zero hand-pinned blur() lengths remain in ANY named seat', () => {
    const offenders: string[] = [];
    for (const rel of NAMED_SEATS) {
      for (const m of styleText(rel).matchAll(new RegExp(HAND_PINNED_BLUR.source, 'g'))) {
        offenders.push(`${rel}: ${m[0]}`);
      }
    }
    expect(offenders, `hand-pinned blurs: ${offenders.join(' | ')}`).toEqual([]);
  });

  it('the detector convicts the planted literals and spares both token idioms', () => {
    for (const pinned of [
      'backdrop-filter: blur(12px);',
      'backdrop-filter:blur(8px);',
      'backdrop-filter: blur(1.5rem);',
      'filter: blur(16px) saturate(1.2);',
    ]) {
      expect(new RegExp(HAND_PINNED_BLUR.source).test(pinned), pinned).toBe(true);
    }
    for (const clean of [
      'backdrop-filter: blur(var(--blur-md, 12px));', // the belt this step ships
      'backdrop-filter: blur(var(--scrim-blur));', // the pre-existing overlay idiom
      'backdrop-filter: none;',
    ]) {
      expect(new RegExp(HAND_PINNED_BLUR.source).test(clean), `false positive: ${clean}`).toBe(false);
    }
    // Anti-vacuity on the census itself: the named-seat loop above must not be
    // passing because no file matched the extractor at all.
    const totalBlurDecls = NAMED_SEATS.reduce(
      (n, rel) => n + (styleText(rel).match(/backdrop-filter\s*:/g) ?? []).length,
      0,
    );
    expect(totalBlurDecls, 'the census must actually be reading blur declarations').toBeGreaterThanOrEqual(5);
  });

  it('the translucent-glass idiom survives: every converted seat keeps its blur declaration', () => {
    // The step moves the RADIUS onto a token; it must not quietly delete the
    // mechanism the seats exist to use.
    for (const { file } of CONVERTED) {
      expect(styleText(file), `${file} still declares a backdrop-filter`).toMatch(/backdrop-filter\s*:/);
    }
  });
});

/**
 * phlix-ui__design::S-design-021 (finding phlix-ui-design-047) — the carve-out
 * clause of THAT acceptance ("fixed-surface blur/spinner obey the reduced-power
 * carve-out") needed a hook for the NON-TV low-power host. The [data-tv]
 * collapse above is a device-FLAG carve-out: a phone on a saver connection or
 * a low-end webview is never marked TV, yet it pays the same per-frame
 * compositor readback behind every toast, FAB and badge. The cure extends the
 * ladder with a `prefers-reduced-data: reduce` collapse — the signal
 * AppBackdrop.vue:50 already acts on for its fixed backdrop (R1), so
 * "low-power" keeps ONE meaning across the estate — and keeps the doctrine this
 * file exists to pin: the carve-out hooks the TOKENS, never the seats.
 */
describe('S-design-021 — the ladder also collapses under prefers-reduced-data (ui-design-047)', () => {
  /** The reduced-data block with its declaration body. */
  const reducedData = /@media\s*\(\s*prefers-reduced-data:\s*reduce\s*\)\s*\{([\s\S]*?\n\})/.exec(
    tvCss,
  );

  it('the block exists and re-declares EVERY rung to 0px', () => {
    expect(reducedData, 'tv.css must carry the prefers-reduced-data collapse').not.toBeNull();
    for (const rung of Object.keys(RUNGS)) {
      expect(
        reducedData![1],
        `the reduced-data arm must collapse ${rung}`,
      ).toMatch(new RegExp(`${rung.replace(/-/g, '\\-')}:\\s*0px\\s*;`));
    }
  });

  it('it SHIPS as a :root collapse (a media block cannot beat [data-tv] by specificity, only by order+inheritance)', () => {
    // On <html> the media arm must re-declare the :root values; the seats read
    // the vars through var(--blur-*) belts, so a :root-level 0px inside the
    // query is what actually reaches them on a non-TV low-power host.
    expect(reducedData![1]).toMatch(/:root\s*\{/);
  });

  it('the seats themselves gained NO media-query arms (the carve-out stays token-side)', () => {
    // Anti-fork: if a future edit hooks the blur per-seat, the ladder's "one
    // edit reaches every seat" law is silently gone while this file's
    // [data-tv] pins stay green. The three converted seats must contain ZERO
    // prefers-reduced-data text.
    for (const { file } of CONVERTED) {
      const raw = readFileSync(join(here, file), 'utf8');
      expect(raw, `${file} must not hand-roll its own low-power blur arm`).not.toMatch(
        /prefers-reduced-data/,
      );
    }
  });

  it('the reduced-data collapse ships in the built bundle', () => {
    const built = readBuiltCss('style.css');
    const m = /@media\s*\(prefers-reduced-data:\s*reduce\)\s*\{([\s\S]*?)\}\s*(?:\/\*|@|$)/.exec(
      built,
    );
    expect(m, 'dist/style.css must carry the reduced-data ladder collapse').not.toBeNull();
    for (const rung of Object.keys(RUNGS)) {
      expect(m![1], `${rung} collapsed to 0px in the bundle`).toMatch(
        new RegExp(`${rung.replace(/-/g, '\\-')}:0px`),
      );
    }
  });
});

describe('S-design-027 — --scrim-blur stays the theme-owned overlay family (the contract half)', () => {
  it('the overlay seats still consume blur(var(--scrim-blur))', () => {
    for (const rel of SCRIM_SEATS) {
      expect(
        styleText(rel),
        `${rel} must keep riding --scrim-blur, not the component ladder`,
      ).toMatch(/backdrop-filter:\s*blur\(\s*var\(\s*--scrim-blur\s*\)\s*\)/);
    }
  });

  it('the token layer declares NO --scrim-blur of its own (the themes own that value)', () => {
    // tv.css is the repo layer; --scrim-blur comes from @phlix/tokens colors.css
    // per built-in theme block. A re-declaration here would fork the scrim and
    // defeat the plugin-theme cascade the allowlist contract depends on.
    expect(tvCss).not.toMatch(/--scrim-blur\s*:/);
  });

  it('the ladder rungs are NOT in the plugin-theme allowlist (layout stays out of a colour contract)', () => {
    // src/composables/themeTokens.ts documents that every LAYOUT token is out of
    // scope for the plugin contract precisely so a theme can colour the UI but
    // never move it. A blur radius is layout; adding a rung would silently widen
    // what a server-supplied theme can rewrite.
    const allowlist = readFileSync(join(here, '../composables/themeTokens.ts'), 'utf8');
    const listBody = /THEME_TOKEN_ALLOWLIST\s*=\s*\[([\s\S]*?)\]\s*as const/.exec(allowlist);
    expect(listBody, 'THEME_TOKEN_ALLOWLIST must still be enumerable').not.toBeNull();
    for (const rung of Object.keys(RUNGS)) {
      expect(listBody![1], `${rung} must stay outside the plugin-theme allowlist`).not.toContain(rung);
    }
    expect(listBody![1]).toContain('--scrim-blur'); // the overlay pair stays in
  });
});
