/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * phlix-ui__player::S-player-051 (finding ui-player-086) — the scrub-adjacent
 * chrome anchored percentages to physical `left`, which is a latent RTL bug:
 * under a right-to-left writing mode the playhead, ticks and fills would grow
 * from the wrong edge. This step swept the anchors to `inset-inline-start` /
 * logical origins with IDENTICAL LTR rendering — dormant-safe preparation; no
 * RTL locale ships in the catalog today.
 *
 * The proof is the repo-proven dir-flip snapshot (UserMenu.test.ts /
 * S-shell-049 precedent): jsdom's getComputedStyle resolves `inset-inline-start`
 * per inherited direction (probe-verified on this jsdom version, var() included),
 * so the SAME shipped declaration must land on `left` under ltr and on `right`
 * under rtl. The ltr half is the acceptance's "identical LTR rendering" — it
 * equals exactly what the old physical rule computed. A physical `left:` could
 * never mirror, so the rtl half is the teeth.
 *
 * `transform-origin` is pinned by SOURCE FORM, not computed style: jsdom's
 * CSSOM rejects logical keywords inside transform-origin (probe: assigning
 * 'inline-start center' yields ''), so a behavioral assertion there would be
 * vacuous. The shipped cascade (`left center` fallback first, then `inline-start
 * center` enhancement) keeps the FIRST declaration byte-identical to the
 * pre-step rule — that is what guarantees identical LTR in every browser,
 * logical-origin support or not.
 */

/// <reference types="node" />
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ref } from 'vue';
import { mount } from '@vue/test-utils';

import Scrubber from './Scrubber.vue';
import MarkerTimeline from './MarkerTimeline.vue';
import MusicPlayerPage from '../../pages/MusicPlayerPage.vue';

// MusicPlayerPage is a pure consumer of the shared useMusicPlayer store; drive
// it from a fake player instance (same harness as MusicPlayerPage.test.ts).
const holder = vi.hoisted(() => ({ player: null as unknown }));
vi.mock('../../composables/useMusicPlayer', () => ({
  useMusicPlayer: () => holder.player,
}));

function makeFakePlayer(over: Record<string, unknown> = {}) {
  return {
    queue: ref<never[]>([]),
    currentTrack: ref(null),
    currentIndex: ref(-1),
    playing: ref(false),
    position: ref(50),
    duration: ref(200),
    loading: ref(false),
    error: ref<string | null>(null),
    crossfading: ref(false),
    volume: ref(0.8),
    muted: ref(false),
    repeatMode: ref('off'),
    hasNext: ref(false),
    hasPrev: ref(false),
    loadTracks: vi.fn(),
    play: vi.fn(),
    pause: vi.fn(),
    toggle: vi.fn(),
    stop: vi.fn(),
    next: vi.fn(),
    previous: vi.fn(),
    removeTrack: vi.fn(),
    seek: vi.fn(),
    setVolume: vi.fn(),
    toggleMute: vi.fn(),
    setRepeatMode: vi.fn(),
    dispose: vi.fn(),
    ...over,
  };
}

/** Raw SFC sources — the repo-proven `import.meta.glob({query:'?raw'})` form
 * (the glob argument must be a literal, so each source is its own call). */
const asText = (mod: Record<string, string>): string => Object.values(mod)[0];

const SCRUBBER_SRC = asText(import.meta.glob('./Scrubber.vue', { query: '?raw', import: 'default', eager: true }));
const MARKER_SRC = asText(import.meta.glob('./MarkerTimeline.vue', { query: '?raw', import: 'default', eager: true }));
const PAGE_SRC = asText(import.meta.glob('../../pages/MusicPlayerPage.vue', { query: '?raw', import: 'default', eager: true }));

const styleText = (source: string): string =>
  /<style scoped>([\s\S]*?)<\/style>/.exec(source)?.[1] ?? '';

/** Extract one rule's declaration block from an SFC's `<style scoped>` text. */
function ruleBody(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(styleText(source));
  expect(m, `style block must declare ${selector}`).not.toBeNull();
  return m![1];
}

let styleEl: HTMLStyleElement | null = null;
/** Inject SFC scoped-style text so getComputedStyle can resolve it (vitest's
 * jsdom does not inject `<style scoped>` into the document; the raw source
 * carries the UNSCOPED selectors, which match the mounted elements). */
function injectStyles(...sources: string[]): void {
  styleEl = document.createElement('style');
  styleEl.textContent = sources.map(styleText).join('\n');
  document.head.appendChild(styleEl);
}

/** Flip `dir` on the subtree root and read the computed physical edges. */
function edgesUnder(root: Element, el: Element, dir: 'ltr' | 'rtl') {
  root.setAttribute('dir', dir);
  const cs = getComputedStyle(el);
  return { dir, left: cs.left, right: cs.right };
}

beforeEach(() => {
  holder.player = makeFakePlayer();
});

afterEach(() => {
  styleEl?.remove();
  styleEl = null;
  document.body.innerHTML = '';
});

describe('S-player-051 — scrub-adjacent anchors are logical (ui-player-086)', () => {
  it('Scrubber ticks + head mirror across dir; ltr keeps the exact physical placement', () => {
    const w = mount(Scrubber, {
      props: { position: 50, duration: 200, buffered: 100, chapters: [{ start: 50, title: 'Chapter 1' }] },
      attachTo: document.body,
    });
    const root = w.get('.scrubber').element;
    const tick = w.get('.scrubber__tick').element;
    const head = w.get('.scrubber__head').element;

    // ltr half = identical rendering vs the pre-step physical `left: 25%`.
    expect(edgesUnder(root, tick, 'ltr')).toEqual({ dir: 'ltr', left: '25%', right: 'auto' });
    expect(edgesUnder(root, head, 'ltr')).toEqual({ dir: 'ltr', left: '25%', right: 'auto' });
    // rtl half = the teeth a physical rule could never pass.
    expect(edgesUnder(root, tick, 'rtl')).toEqual({ dir: 'rtl', left: 'auto', right: '25%' });
    expect(edgesUnder(root, head, 'rtl')).toEqual({ dir: 'rtl', left: 'auto', right: '25%' });
    w.unmount();
  });

  it('MarkerTimeline tick cells mirror across dir', () => {
    const w = mount(MarkerTimeline, {
      props: {
        position: 0,
        duration: 200,
        markers: [{ id: 'm1', type: 'intro', startMs: 50_000, endMs: 60_000, label: 'Intro' }],
      },
      attachTo: document.body,
    });
    const root = w.get('.marker-timeline').element;
    const cell = w.get('.marker-timeline__cell').element;
    expect(edgesUnder(root, cell, 'ltr')).toEqual({ dir: 'ltr', left: '25%', right: 'auto' });
    expect(edgesUnder(root, cell, 'rtl')).toEqual({ dir: 'rtl', left: 'auto', right: '25%' });
    w.unmount();
  });

  it('MarkerTimeline ad badge hangs off the inline-start edge (scoped CSS)', () => {
    injectStyles(MARKER_SRC);
    const w = mount(MarkerTimeline, {
      props: {
        position: 55,
        duration: 200,
        markers: [{ id: 'a1', type: 'ad', startMs: 50_000, endMs: 60_000, label: 'Ad' }],
      },
      attachTo: document.body,
    });
    const root = w.get('.marker-timeline').element as HTMLElement;
    // The badge anchors on var(--space-2); jsdom resolves it once defined
    // (probe), so give it a deterministic value instead of asserting on absence.
    root.style.setProperty('--space-2', '8px');
    const badge = w.get('.marker-timeline__ad-badge').element;
    expect(edgesUnder(root, badge, 'ltr')).toEqual({ dir: 'ltr', left: '8px', right: 'auto' });
    expect(edgesUnder(root, badge, 'rtl')).toEqual({ dir: 'rtl', left: 'auto', right: '8px' });
    w.unmount();
  });

  it('MusicPlayerPage fill grows from the inline-start edge; width:% is direction-neutral', () => {
    injectStyles(PAGE_SRC);
    const w = mount(MusicPlayerPage, {
      attachTo: document.body,
      global: {
        provide: { apiBase: '' },
        stubs: { Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' } },
      },
    });
    const fill = w.find('.progress-fill');
    expect(fill.exists()).toBe(true);
    const bar = fill.element.parentElement as Element;
    // position 50 / duration 200 → the inline `width: 25%` binding is a SIZE:
    // identical in both directions. The swept CSS edge is what mirrors.
    expect(getComputedStyle(fill.element).width).toBe('25%');
    expect(edgesUnder(bar, fill.element, 'ltr')).toEqual({ dir: 'ltr', left: '0px', right: 'auto' });
    expect(edgesUnder(bar, fill.element, 'rtl')).toEqual({ dir: 'rtl', left: 'auto', right: '0px' });
    w.unmount();
  });

  it('Scrubber fill origins ship the physical-fallback + logical-enhancement cascade', () => {
    // Source-form pin (jsdom cannot resolve logical transform-origin — see the
    // header). The FIRST declaration is byte-identical to the pre-step rule,
    // which is the "identical LTR rendering" guarantee in every browser.
    for (const sel of ['.scrubber__buffered', '.scrubber__played']) {
      const body = ruleBody(SCRUBBER_SRC, sel);
      expect(body).toMatch(/transform-origin:\s*left center;\s*transform-origin:\s*inline-start center;/);
    }
  });

  it('no swept site keeps a physical horizontal edge (census)', () => {
    // Template bindings: the :style objects carry insetInlineStart, never left.
    expect(SCRUBBER_SRC).not.toMatch(/:style="\{\s*left:/);
    expect(SCRUBBER_SRC).toContain(':style="{ insetInlineStart: previewLeft }"');
    expect(MARKER_SRC).not.toMatch(/:style="\{\s*left:/);
    // Swept CSS rules carry the logical edge, not the physical one.
    for (const [src, sel] of [
      [MARKER_SRC, '.marker-timeline__ad-badge'],
      [PAGE_SRC, '.progress-fill'],
      [PAGE_SRC, '.progress-bar:hover .progress-fill::after'],
    ] as const) {
      const body = ruleBody(src, sel);
      expect(body).toMatch(/inset-inline-(start|end):/);
      expect(body).not.toMatch(/(^|[;{\s])left\s*:/);
      expect(body).not.toMatch(/(^|[;{\s])right\s*:/);
    }
  });
});
