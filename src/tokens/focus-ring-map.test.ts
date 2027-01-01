/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * phlix-ui-design-061 / S-design-044 (DSYS-008 + DSYS-009) — the elevation->ring
 * map and the single weight scale.
 *
 * The finding: the design system shipped MORE THAN ONE focus-ring width with no
 * stated law for which control wears which, and a dual font-weight vocabulary
 * (`--font-*` and `--fw-*`) with raw numeric weights scattered beside both. This
 * file is the machine-checkable form of the cure the acceptance names:
 *
 *   1. DOCUMENTED ELEVATION->RING MAP — the map is written in tv.css (the one
 *      repo-owned global stylesheet on the token path) as `ring-map:` lines, and
 *      re-parsed here. Every `src/components/ui` focus-ring seat is pinned to a
 *      tier, and each seat's SHIPPED width must equal its tier's width in the
 *      doc, so the doc and the code cannot drift apart.
 *   2. ONE WEIGHT SCALE — every `font-weight:` in shipped src resolves through a
 *      `--fw-*` / `--font-*` token (the @phlix/tokens typography scale); a raw
 *      numeric is the fork this step swept, pinned extinct.
 *
 * Posture follows the S-design-002 census and the S-design-023 fallback guard in
 * the sibling files: the corpus is enumerated FROM DISK, the seat ledger is
 * frozen ship-state (anti-vacuity: a new seat that joins no tier, or a seat that
 * drifts off its tier, reddens here), and the doc's own numbers are read back so
 * a hand-edit of the prose that disagrees with the tiers is caught.
 */

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');

/* ----------------------------- the map, as data ----------------------------- */

/** Tier -> ring width in px. These are the law; the tv.css doc restates them. */
const TIERS: Record<string, number> = {
  inline: 3, // controls resting on --bg/--surface (--shadow-1)
  composite: 4, // small round targets carrying their own lift (--shadow-2, the slider knob)
  floating: 2, // menu / popover / help surfaces and their rows (--shadow-3)
  inset: 2, // ring drawn INSIDE the control's own box (the Tabs scrollable panel)
};

/** A focus-ring seat: the ui/ file, the rule's full selector, and its tier. */
interface Seat {
  file: string;
  selector: string;
  tier: keyof typeof TIERS;
}

/**
 * Frozen ship-state ledger. The `deriveRingSeats` census below must find exactly
 * these (file, selector) pairs, so a new focus ring cannot ship unmapped and a
 * deleted one cannot silently shrink the law.
 */
const RING_SEATS: Seat[] = [
  { file: 'components/ui/Button.vue', selector: '.phlix-btn:focus-visible', tier: 'inline' },
  { file: 'components/ui/IconButton.vue', selector: '.phlix-iconbtn:focus-visible', tier: 'inline' },
  { file: 'components/ui/Chip.vue', selector: '.phlix-chip__main:focus-visible', tier: 'inline' },
  { file: 'components/ui/Chip.vue', selector: '.phlix-chip__remove:focus-visible', tier: 'inline' },
  { file: 'components/ui/Switch.vue', selector: '.phlix-switch__control:focus-visible', tier: 'inline' },
  { file: 'components/ui/ToastHost.vue', selector: '.phlix-toast__action:focus-visible', tier: 'inline' },
  { file: 'components/ui/Tabs.vue', selector: '.phlix-tabs__tab:focus-visible', tier: 'inline' },
  { file: 'components/ui/Tabs.vue', selector: '.phlix-tabs__panel:focus-visible', tier: 'inset' },
  { file: 'components/ui/Input.vue', selector: '.phlix-input__field:focus-visible', tier: 'inline' },
  { file: 'components/ui/Input.vue', selector: '.phlix-input.is-invalid .phlix-input__field:focus-visible', tier: 'inline' },
  { file: 'components/ui/Select.vue', selector: '.phlix-select__trigger:focus-visible', tier: 'inline' },
  { file: 'components/ui/Select.vue', selector: '.phlix-select.is-invalid .phlix-select__trigger:focus-visible', tier: 'inline' },
  { file: 'components/ui/Combobox.vue', selector: '.phlix-combobox__input:focus-visible', tier: 'inline' },
  { file: 'components/ui/Combobox.vue', selector: '.phlix-combobox.is-invalid .phlix-combobox__input:focus-visible', tier: 'inline' },
  { file: 'components/ui/Menu.vue', selector: '.phlix-menu__item:focus-visible', tier: 'floating' },
  { file: 'components/ui/HelpPopover.vue', selector: '.phlix-help-popover__trigger:focus-visible', tier: 'floating' },
  { file: 'components/ui/HelpText.vue', selector: '.phlix-help-text__link:focus-visible', tier: 'floating' },
  { file: 'components/ui/Slider.vue', selector: '.phlix-slider__control:focus-visible .phlix-slider__thumb', tier: 'composite' },
];

/** The ring tokens a focus seat may paint: the theme ring, its soft fill, or the error tile. */
const RING_TOKEN = /0 0 0 (\d+)px var\((--accent-ring|--accent-soft|--error-bg)\)/;

/** Every shipped `.vue` under a directory (recurses; tests excluded). */
function vueSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) vueSources(full, out);
    else if (entry.endsWith('.vue') && !entry.endsWith('.test.ts')) out.push(full);
  }
  return out;
}

/** Concatenated, comment-stripped <style> blocks of a component. */
function styleText(src: string): string {
  let text = '';
  for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    text += m[1].replace(/\/\*[\s\S]*?\*\//g, '') + '\n';
  }
  return text;
}

/** The CSS a file can carry: <style> blocks for a .vue, the whole sheet for a .css.
 *  Comments stripped either way so prose in a header cannot satisfy a pin. */
function cssOf(file: string): string {
  const raw = readFileSync(file, 'utf8');
  return file.endsWith('.css') ? raw.replace(/\/\*[\s\S]*?\*\//g, '') : styleText(raw);
}

/** Flat (non-nested) rules of a style body; the header's last line is the selector. */
function flatRules(text: string): { selector: string; body: string }[] {
  const out: { selector: string; body: string }[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    out.push({ selector: m[1].trim().split('\n').pop()!.replace(/\s+/g, ' ').trim(), body: m[2] });
  }
  return out;
}

/** The (file, selector) of every focus-ring box-shadow seat under src/components/ui. */
function deriveRingSeats(): { key: string; width: number; token: string }[] {
  const uiDir = join(SRC, 'components/ui');
  const out: { key: string; width: number; token: string }[] = [];
  for (const file of vueSources(uiDir)) {
    const rel = file.slice(SRC.length + 1);
    for (const rule of flatRules(styleText(readFileSync(file, 'utf8')))) {
      const m = rule.body.match(RING_TOKEN);
      if (m) out.push({ key: `${rel} ${rule.selector}`, width: Number(m[1]), token: m[2] });
    }
  }
  return out;
}

const DERIVED = deriveRingSeats();
const SEAT_KEYS = RING_SEATS.map((s) => `${s.file} ${s.selector}`);

describe('S-design-044 — elevation->ring map (documented + seat-pinned)', () => {
  it('the corpus is the whole shipped ui/ tree, read from disk', () => {
    expect(DERIVED.length).toBeGreaterThanOrEqual(15);
  });

  it('the derived ring seats EQUAL the frozen ledger (a seat cannot join or leave silently)', () => {
    expect(DERIVED.map((d) => d.key).sort()).toEqual([...SEAT_KEYS].sort());
  });

  it('every seat wears the width its tier prescribes', () => {
    const byKey = new Map(DERIVED.map((d) => [d.key, d]));
    for (const seat of RING_SEATS) {
      const found = byKey.get(`${seat.file} ${seat.selector}`);
      if (found === undefined) throw new Error(`seat vanished from the census: ${seat.file} ${seat.selector}`);
      expect(found.width, `${seat.file} ${seat.selector} (${seat.tier})`).toBe(TIERS[seat.tier]);
    }
  });

  it('the map is DOCUMENTED in tv.css, and the doc restates every tier width', () => {
    const tv = readFileSync(join(SRC, 'tokens/tv.css'), 'utf8');
    for (const [tier, width] of Object.entries(TIERS)) {
      // the doc line "ring-map: <tier> … <width>px" must exist and agree with the code tier
      const line = tv.match(new RegExp(`ring-map: ${tier}[^\\n]*`));
      expect(line, `tv.css has no "ring-map: ${tier}" line`).not.toBeNull();
      expect(line![0], `tv.css "ring-map: ${tier}" disagrees with the code (${width}px)`).toContain(`${width}px`);
    }
  });

  it('the [data-tv] global ring follows the theme ring TOKEN, not the raw fill (DSYS-010)', () => {
    // The TV cursor must read --accent-ring like every desktop seat, so a plugin
    // retune reaches it. The full rule-text is pinned in reduced-motion.test.ts;
    // this is the map's TV row asserting the token identity specifically.
    const tv = readFileSync(join(SRC, 'tokens/tv.css'), 'utf8');
    const stripped = tv.replace(/\/\*[\s\S]*?\*\//g, '');
    const ringRule = stripped.slice(stripped.indexOf('[data-tv] a:focus'));
    expect(ringRule.slice(0, ringRule.indexOf('}'))).toContain('var(--accent-ring)');
    expect(ringRule.slice(0, ringRule.indexOf('}'))).not.toContain('var(--accent)');
  });
});

/* ----------------------------- one weight scale ----------------------------- */

/** Shipped `.vue`/`.css` under src/ (tests, dev mockups and the @font-face
 *  variable-range descriptors excluded — those are not element weights). */
function shippedStyleSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === 'dev' || entry === 'assets') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) shippedStyleSources(full, out);
    else if (/\.(vue|css)$/.test(entry) && !entry.endsWith('.test.ts')) out.push(full);
  }
  return out;
}

describe('S-design-044 — one font-weight scale (no raw numeric weights ship)', () => {
  const files = shippedStyleSources(SRC);

  it('the census corpus is large enough to be meaningful', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('every font-weight in shipped src resolves through the --fw-*/--font-* scale', () => {
    const offenders: string[] = [];
    for (const file of files) {
      const text = cssOf(file);
      for (const m of text.matchAll(/font-weight:\s*([^;}\n]+)/g)) {
        const value = m[1].trim();
        // a token (with or without a fallback) is scale-resolved; a bare number/keyword is not.
        if (!/^var\(--(fw|font)-[a-z0-9-]+(?:\s*,\s*[^)]+)?\)$/.test(value)) {
          offenders.push(`${file.slice(SRC.length + 1)}: font-weight: ${value}`);
        }
      }
    }
    expect(offenders, `raw font-weight values off the scale: ${offenders.join(' | ')}`).toEqual([]);
  });

  it('the sweep is real: a hand-written numeric WOULD be convicted (self-probe, anti-vacuity)', () => {
    // prove the regex above is not vacuously green — feed it the disease shape.
    const disease = 'font-weight: 600;';
    const value = disease.match(/font-weight:\s*([^;}\n]+)/)![1].trim();
    expect(/^var\(--(fw|font)-[a-z0-9-]+(?:\s*,\s*[^)]+)?\)$/.test(value)).toBe(false);
  });
});
