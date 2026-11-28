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
import UpNext from './UpNext.vue';
import { ringDashoffset, UPNEXT_RING_CIRCUMFERENCE } from './playback';
import type { MediaItem } from '../../types/media-item';

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'br',
    name: 'Blade Runner 2049',
    type: 'movie',
    poster_url: 'https://img/br.jpg',
    genres: ['Sci-Fi'],
    year: 2017,
    rating: 'R',
    runtime: 164,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    ...over,
  };
}

describe('UpNext', () => {
  it('renders the eyebrow, next title, and poster thumb', () => {
    const w = mount(UpNext, { props: { media: media() } });
    expect(w.find('.upnext__eyebrow').text()).toBe('Up next');
    expect(w.find('.upnext__title').text()).toBe('Blade Runner 2049');
    expect(w.find('img.upnext__thumb').attributes('src')).toBe('https://img/br.jpg');
    expect(w.find('[role="region"]').attributes('aria-label')).toBe('Up next');
  });

  it('shows the countdown text + ring while counting, with a depleting dashoffset', () => {
    const w = mount(UpNext, { props: { media: media(), remaining: 4, total: 8, counting: true } });
    expect(w.find('.upnext__cd').text()).toBe('Starts in 4 seconds');
    const ring = w.find('svg.upnext__ring');
    expect(ring.exists()).toBe(true);
    const arc = ring.findAll('circle')[1];
    expect(arc.attributes('stroke-dasharray')).toBe(String(UPNEXT_RING_CIRCUMFERENCE));
    expect(arc.attributes('stroke-dashoffset')).toBe(String(ringDashoffset(4, 8)));
  });

  // M11 (copywriter review): the countdown used to read "Starts in 0 seconds" at
  // hand-off and "1 seconds" one tick earlier. Spent countdowns now word as
  // 'Starting…' and the pipe form singularizes 1.
  it('words the spent hand-off as "Starting…" (never a negative/zero countdown)', () => {
    const w = mount(UpNext, { props: { media: media(), remaining: -2, total: 8, counting: true } });
    expect(w.find('.upnext__cd').text()).toBe('Starting…');
  });

  it('singularizes the one-second tick via the pipe form', () => {
    const w = mount(UpNext, { props: { media: media(), remaining: 1, total: 8, counting: true } });
    expect(w.find('.upnext__cd').text()).toBe('Starts in 1 second');
  });

  it('is static (no ring, no countdown text) when not counting (autoplay off)', () => {
    const w = mount(UpNext, { props: { media: media(), counting: false } });
    expect(w.find('.upnext__cd').exists()).toBe(false);
    expect(w.find('svg.upnext__ring').exists()).toBe(false);
    // the actions remain so the user can still start it manually
    expect(w.find('.upnext__btn--amber').exists()).toBe(true);
  });

  it('emits play-now and cancel from the action buttons', async () => {
    const w = mount(UpNext, { props: { media: media(), counting: true } });
    await w.find('.upnext__btn--amber').trigger('click');
    await w.find('.upnext__btn--ghost').trigger('click');
    expect(w.emitted('play-now')).toHaveLength(1);
    expect(w.emitted('cancel')).toHaveLength(1);
  });

  it('prefers an explicit posterUrl over the media poster, and omits the img when neither exists', () => {
    const w = mount(UpNext, { props: { media: media(), posterUrl: 'https://img/override.jpg' } });
    expect(w.find('img.upnext__thumb').attributes('src')).toBe('https://img/override.jpg');

    const w2 = mount(UpNext, { props: { media: media({ poster_url: null }) } });
    expect(w2.find('img.upnext__thumb').exists()).toBe(false);
  });

  it('renders icons (no emoji glyphs)', () => {
    const w = mount(UpNext, { props: { media: media(), counting: true } });
    expect(w.find('.phlix-icon').exists()).toBe(true);
    expect(w.html()).not.toMatch(/[🎬▶❚🔊🔇⤢⤓←↑↓]/u);
  });
});

/**
 * phlix-ui-player-035 — static glass, no live blur.
 *
 * A `backdrop-filter` is a compositor readback: everything behind the card is
 * snapshotted and re-blurred on EVERY frame the video below repaints, and this
 * card is always mounted while that video plays — on exactly the low-power TV
 * hosts (Tizen/wearables) whose fps the repo already measured and defended
 * elsewhere (`Player.vue` drops the frost on hidden chrome for a few presented
 * fps; `ambient.ts`'s GLOW_BOX replaced a live blur with a pre-computed static
 * proxy for the same reason). jsdom has no compositor, so — the way
 * `MediaBackdropRow.test.ts` pins its per-row scrims — these guards pin the
 * cost DECISION in source: no backdrop readback is ever asked for, and the
 * separation the frost used to provide is carried by a static gradient scrim
 * painted ON the card, over the theme's glass token.
 */
const SFC_SOURCE = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), './UpNext.vue'),
  'utf8',
);

/** The scoped stylesheet with comments stripped (rules quote the values they retire). */
const STYLE_BLOCK = (/<style[^>]*>([\s\S]*?)<\/style>/.exec(SFC_SOURCE)?.[1] ?? '').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** The declaration block of the `.upnext {` chip rule in that stylesheet. */
function chipRule(): string {
  const at = STYLE_BLOCK.indexOf('.upnext {');
  expect(at, 'expected a `.upnext` rule in UpNext.vue').toBeGreaterThan(-1);
  return STYLE_BLOCK.slice(at, STYLE_BLOCK.indexOf('}', at));
}

describe('UpNext — static glass (phlix-ui-player-035)', () => {
  it('never asks the compositor for a backdrop readback (no backdrop-filter)', () => {
    expect(
      STYLE_BLOCK,
      'a `backdrop-filter` here re-samples and re-blurs the region behind the card on ' +
        'every video repaint for the whole life of the card — the measured rule the ' +
        'hidden-chrome drop in Player.vue and ambient.ts GLOW_BOX both honor',
    ).not.toContain('backdrop-filter');
  });

  it('carries the separation on a static gradient scrim over the theme glass token', () => {
    const rule = chipRule();
    expect(rule).toContain('linear-gradient('); // the static proxy does the frost's job
    expect(rule).toContain('var(--surface-glass-strong'); // theme overrides still honored
  });
});
