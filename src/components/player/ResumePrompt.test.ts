/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ResumePrompt from './ResumePrompt.vue';
import { formatTime } from './format-time';

describe('ResumePrompt', () => {
  it('renders the formatted resume position', () => {
    const w = mount(ResumePrompt, { props: { seconds: 5025 } }); // 1:23:45
    expect(w.find('.resume__time').text()).toBe(formatTime(5025));
    expect(w.text()).toContain('Resume from');
    expect(w.find('[role="region"]').attributes('aria-label')).toBe('Resume playback');
  });

  it('emits resume from the Resume button', async () => {
    const w = mount(ResumePrompt, { props: { seconds: 125 } });
    await w.find('.resume__btn--amber').trigger('click');
    expect(w.emitted('resume')).toHaveLength(1);
    expect(w.emitted('restart')).toBeUndefined();
  });

  it('emits restart from the Start over button', async () => {
    const w = mount(ResumePrompt, { props: { seconds: 125 } });
    await w.find('.resume__btn--ghost').trigger('click');
    expect(w.emitted('restart')).toHaveLength(1);
    expect(w.emitted('resume')).toBeUndefined();
  });

  it('uses icons (no emoji glyphs)', () => {
    const w = mount(ResumePrompt, { props: { seconds: 60 } });
    expect(w.findAll('.phlix-icon').length).toBeGreaterThanOrEqual(2);
    expect(w.html()).not.toMatch(/[🎬▶❚🔊🔇⤢⤓←↑↓]/u);
  });
});

/**
 * phlix-ui-player-035 — static glass, no live blur.
 *
 * Same measured rule as the `UpNext.test.ts` block: this prompt sits over the
 * playing video the moment playback opens, and a `backdrop-filter` there is a
 * compositor readback re-blurred every video frame — the cost this repo refuses
 * (`Player.vue` hidden-chrome frost drop, `ambient.ts` GLOW_BOX static proxy).
 * jsdom has no compositor, so the guards pin the source decisions the way
 * `MediaBackdropRow.test.ts` pins its scrims: no backdrop readback, static
 * gradient scrim on the card, theme glass token kept as the base layer.
 */
const SFC_SOURCE = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), './ResumePrompt.vue'),
  'utf8',
);

/** The scoped stylesheet with comments stripped (rules quote the values they retire). */
const STYLE_BLOCK = (/<style[^>]*>([\s\S]*?)<\/style>/.exec(SFC_SOURCE)?.[1] ?? '').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** The declaration block of the `.resume {` chip rule in that stylesheet. */
function chipRule(): string {
  const at = STYLE_BLOCK.indexOf('.resume {');
  expect(at, 'expected a `.resume` rule in ResumePrompt.vue').toBeGreaterThan(-1);
  return STYLE_BLOCK.slice(at, STYLE_BLOCK.indexOf('}', at));
}

describe('ResumePrompt — static glass (phlix-ui-player-035)', () => {
  it('never asks the compositor for a backdrop readback (no backdrop-filter)', () => {
    expect(
      STYLE_BLOCK,
      'a `backdrop-filter` here re-samples and re-blurs the region behind the prompt on ' +
        'every video repaint while it is mounted — the rule this family no longer breaks',
    ).not.toContain('backdrop-filter');
  });

  it('carries the separation on a static gradient scrim over the theme glass token', () => {
    const rule = chipRule();
    expect(rule).toContain('linear-gradient('); // the static proxy does the frost's job
    expect(rule).toContain('var(--surface-glass-strong'); // theme overrides still honored
  });
});
