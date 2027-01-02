/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { handleShortcut, isTypingTarget, isRemoteRevealKey, useKeyboardShortcuts, PLAYER_SHORTCUTS, type ShortcutActions } from './shortcuts';
// Namespace reads for the exports this step adds: against pre-fix sources the
// members are absent, so every new pin below convicts as an assertion (the
// suite still loads), not a module-link error.
import * as shortcutsApi from './shortcuts';
import { DEFAULT_MESSAGES, createTranslator, type Translate } from '../../i18n/messages';

function actions(): Record<keyof ShortcutActions, ReturnType<typeof vi.fn>> & ShortcutActions {
  return {
    playPause: vi.fn(),
    seekBy: vi.fn(),
    frameStep: vi.fn(),
    volumeBy: vi.fn(),
    toggleMute: vi.fn(),
    toggleFullscreen: vi.fn(),
    toggleCaptions: vi.fn(),
    toggleTheater: vi.fn(),
    togglePip: vi.fn(),
    skipIntro: vi.fn(),
    skipOutro: vi.fn(),
    sleepTimer: vi.fn(),
    seekToPercent: vi.fn(),
    speedStep: vi.fn(),
    toggleHelp: vi.fn(),
    toggleQuality: vi.fn(),
  } as never;
}

function press(key: string) {
  const a = actions();
  const handled = handleShortcut({ key } as KeyboardEvent, a);
  return { a, handled };
}

describe('handleShortcut — keymap', () => {
  it('toggles play on Space and k/K', () => {
    for (const key of [' ', 'k', 'K']) {
      const { a, handled } = press(key);
      expect(handled).toBe(true);
      expect(a.playPause).toHaveBeenCalled();
    }
  });

  it('seeks ±5s with arrows and ±10s with j/l', () => {
    expect(press('ArrowLeft').a.seekBy).toHaveBeenCalledWith(-5);
    expect(press('ArrowRight').a.seekBy).toHaveBeenCalledWith(5);
    expect(press('j').a.seekBy).toHaveBeenCalledWith(-10);
    expect(press('L').a.seekBy).toHaveBeenCalledWith(10);
  });

  it('frame-steps with , and .', () => {
    expect(press(',').a.frameStep).toHaveBeenCalledWith(-1);
    expect(press('.').a.frameStep).toHaveBeenCalledWith(1);
  });

  it('nudges volume with up/down arrows', () => {
    expect(press('ArrowUp').a.volumeBy).toHaveBeenCalledWith(0.05);
    expect(press('ArrowDown').a.volumeBy).toHaveBeenCalledWith(-0.05);
  });

  it('maps mute/fullscreen/captions/theater/pip/help', () => {
    expect(press('m').a.toggleMute).toHaveBeenCalled();
    expect(press('f').a.toggleFullscreen).toHaveBeenCalled();
    expect(press('c').a.toggleCaptions).toHaveBeenCalled();
    expect(press('t').a.toggleTheater).toHaveBeenCalled();
    expect(press('p').a.togglePip).toHaveBeenCalled();
    expect(press('?').a.toggleHelp).toHaveBeenCalled();
  });

  it('maps skipIntro/skipOutro/sleepTimer to i/o/n', () => {
    expect(press('i').a.skipIntro).toHaveBeenCalled();
    expect(press('I').a.skipIntro).toHaveBeenCalled();
    expect(press('o').a.skipOutro).toHaveBeenCalled();
    expect(press('O').a.skipOutro).toHaveBeenCalled();
    expect(press('n').a.sleepTimer).toHaveBeenCalled();
    expect(press('N').a.sleepTimer).toHaveBeenCalled();
  });

  it('steps speed with < and >', () => {
    expect(press('<').a.speedStep).toHaveBeenCalledWith(-1);
    expect(press('>').a.speedStep).toHaveBeenCalledWith(1);
  });

  it('seeks to a percentage with digit keys', () => {
    expect(press('0').a.seekToPercent).toHaveBeenCalledWith(0);
    expect(press('5').a.seekToPercent).toHaveBeenCalledWith(0.5);
    expect(press('9').a.seekToPercent).toHaveBeenCalledWith(0.9);
  });

  it('toggles the quality menu with q/Q', () => {
    expect(press('q').handled).toBe(true);
    expect(press('q').a.toggleQuality).toHaveBeenCalled();
    expect(press('Q').a.toggleQuality).toHaveBeenCalled();
  });

  it('returns false (unhandled) for unmapped keys', () => {
    const { a, handled } = press('z');
    expect(handled).toBe(false);
    expect(a.playPause).not.toHaveBeenCalled();
  });

  it('does not toggle play on Space when a button/link is focused (avoids double-action)', () => {
    const a = actions();
    const onButton = handleShortcut({ key: ' ', target: document.createElement('button') } as never, a);
    expect(onButton).toBe(false);
    expect(a.playPause).not.toHaveBeenCalled();
    // k still toggles even on a focused button (k does not activate buttons)
    const k = handleShortcut({ key: 'k', target: document.createElement('button') } as never, a);
    expect(k).toBe(true);
    expect(a.playPause).toHaveBeenCalledTimes(1);
  });
});

describe('isTypingTarget', () => {
  it('is true for text-entry controls', () => {
    for (const tag of ['input', 'textarea', 'select']) {
      expect(isTypingTarget(document.createElement(tag))).toBe(true);
    }
    const ce = document.createElement('div');
    Object.defineProperty(ce, 'isContentEditable', { value: true });
    expect(isTypingTarget(ce)).toBe(true);
    const tb = document.createElement('div');
    tb.setAttribute('role', 'textbox');
    expect(isTypingTarget(tb)).toBe(true);
  });

  it('is false for non-text elements and null', () => {
    expect(isTypingTarget(document.createElement('button'))).toBe(false);
    expect(isTypingTarget(document.createElement('div'))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe('handleShortcut — Enter/OK play-pause (phlix-ui-player-034)', () => {
  it('toggles play on Enter when the focused element is not a button/link', () => {
    // no focus target at all (the S512 body-park the remote lands on)
    const { a, handled } = press('Enter');
    expect(handled).toBe(true);
    expect(a.playPause).toHaveBeenCalledTimes(1);
    // a plain container with focus (not an activating control)
    const b = actions();
    const onDiv = handleShortcut({ key: 'Enter', target: document.createElement('div') } as never, b);
    expect(onDiv).toBe(true);
    expect(b.playPause).toHaveBeenCalledTimes(1);
  });

  it('does NOT also toggle play on Enter when a button/link is focused (native activation fires the same handler as click — no double-toggle)', () => {
    const a = actions();
    for (const el of [
      document.createElement('button'),
      (() => {
        const link = document.createElement('a');
        link.setAttribute('href', '#');
        return link;
      })(),
      (() => {
        const roleBtn = document.createElement('div');
        roleBtn.setAttribute('role', 'button');
        return roleBtn;
      })(),
    ]) {
      expect(handleShortcut({ key: 'Enter', target: el } as never, a)).toBe(false);
    }
    expect(a.playPause).not.toHaveBeenCalled();
  });
});

describe('PLAYER_SHORTCUTS — playpause row advertises Enter', () => {
  it('lists Enter beside Space/K so the help overlay (map-driven) shows it', () => {
    const row = PLAYER_SHORTCUTS.find((r) => r.id === 'playpause');
    expect(row?.keys).toEqual(['Space', 'K', 'Enter']);
  });
});

describe('isRemoteRevealKey — pointerless D-pad reveal (phlix-ui-player-009)', () => {
  const keyInit = (key: string, extra: Record<string, unknown> = {}) =>
    ({ key, target: null, ctrlKey: false, metaKey: false, altKey: false, ...extra }) as never;

  it('is true for the directional keys and Enter/OK (the reveal set)', () => {
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter']) {
      expect(isRemoteRevealKey(keyInit(key))).toBe(true);
    }
  });

  it('sentinel legs: true regardless of what holds focus — same-element repeat keydowns fire with NO focus change (no focusin), incl. Enter on a focused button (the reveal is passive; the control still gets its native activation)', () => {
    const btn = document.createElement('button');
    expect(isRemoteRevealKey({ ...{ key: 'ArrowRight', ctrlKey: false, metaKey: false, altKey: false }, target: btn } as never)).toBe(true);
    expect(isRemoteRevealKey({ ...{ key: 'Enter', ctrlKey: false, metaKey: false, altKey: false }, target: btn } as never)).toBe(true);
    expect(isRemoteRevealKey(keyInit('ArrowUp', { target: document.body }))).toBe(true);
  });

  it('is false for non-reveal keys (letters, Space, Tab, Escape, ?)', () => {
    for (const key of [' ', 'k', 'z', 'Tab', 'Escape', '?']) {
      expect(isRemoteRevealKey(keyInit(key))).toBe(false);
    }
  });

  it('is false for browser/OS modifier chords (Ctrl/Meta/Alt)', () => {
    expect(isRemoteRevealKey(keyInit('ArrowLeft', { ctrlKey: true }))).toBe(false);
    expect(isRemoteRevealKey(keyInit('ArrowRight', { metaKey: true }))).toBe(false);
    expect(isRemoteRevealKey(keyInit('Enter', { altKey: true }))).toBe(false);
  });

  it('is false while a text-entry control holds focus (its arrows/Enter belong to the field, not the player)', () => {
    expect(isRemoteRevealKey(keyInit('ArrowLeft', { target: document.createElement('input') }))).toBe(false);
    expect(isRemoteRevealKey(keyInit('Enter', { target: document.createElement('input') }))).toBe(false);
    expect(isRemoteRevealKey(keyInit('ArrowUp', { target: document.createElement('textarea') }))).toBe(false);
  });
});

describe('Player.vue wires the keydown reveal path (phlix-ui-player-009)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../Player.vue'), 'utf8');

  it('registers the reveal on a document keydown listener and removes it on teardown', () => {
    expect(src).toMatch(/addEventListener\('keydown', onRemoteRevealKeydown\)/);
    expect(src).toMatch(/removeEventListener\('keydown', onRemoteRevealKeydown\)/);
  });

  it('the handler reveals via isRemoteRevealKey WITHOUT consuming the keystroke (no preventDefault in the reveal path)', () => {
    expect(src).toMatch(/if \(isRemoteRevealKey\(e\)\) revealChrome\(\);/);
    const handler = /function onRemoteRevealKeydown\(e: KeyboardEvent\): void \{[\s\S]*?\n\}/.exec(src);
    expect(handler, 'onRemoteRevealKeydown handler exists').not.toBeNull();
    expect(handler?.[0]).not.toMatch(/preventDefault/);
  });
});

describe('ARROW_LABELS message-id contract (phlix-ui-player-049)', () => {
  afterEach(() => {
    // never leak a configured catalog into sibling pins
    (shortcutsApi as { configureArrowLabels?: (t: never) => void }).configureArrowLabels?.(
      createTranslator() as never,
    );
  });

  it('exports the message-id map for the four arrow tokens', () => {
    const keys = (shortcutsApi as { ARROW_LABEL_KEYS?: Record<string, string> }).ARROW_LABEL_KEYS;
    expect(keys).toBeDefined();
    expect(keys).toEqual({
      ArrowLeft: 'player.arrowLeft',
      ArrowRight: 'player.arrowRight',
      ArrowUp: 'player.arrowUp',
      ArrowDown: 'player.arrowDown',
    });
  });

  it('the four ids exist in the catalog with the historic English label values', () => {
    expect(DEFAULT_MESSAGES.player.arrowLeft).toBe('Left arrow');
    expect(DEFAULT_MESSAGES.player.arrowRight).toBe('Right arrow');
    expect(DEFAULT_MESSAGES.player.arrowUp).toBe('Up arrow');
    expect(DEFAULT_MESSAGES.player.arrowDown).toBe('Down arrow');
  });

  it('ARROW_LABELS keeps shape + English defaults via access-time resolution', () => {
    expect(Object.keys(ARROW_LABELS_VIEW()).sort()).toEqual(
      ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp'].sort(),
    );
    expect({ ...ARROW_LABELS_VIEW() }).toEqual({
      ArrowLeft: 'Left arrow',
      ArrowRight: 'Right arrow',
      ArrowUp: 'Up arrow',
      ArrowDown: 'Down arrow',
    });
  });

  it('arrowLabel resolves arrow tokens through the ids and echoes every other cap', () => {
    const arrowLabel = (shortcutsApi as { arrowLabel?: (token: string, t?: (k: string) => string) => string })
      .arrowLabel;
    expect(arrowLabel).toBeTypeOf('function');
    expect(arrowLabel!('ArrowLeft')).toBe('Left arrow');
    expect(arrowLabel!('K')).toBe('K');
    expect(arrowLabel!('?')).toBe('?');
    const de = (key: string) => (key === 'player.arrowLeft' ? 'Pfeil links' : key);
    expect(arrowLabel!('ArrowLeft', de)).toBe('Pfeil links');
    expect(arrowLabel!('ArrowRight', de)).toBe('player.arrowRight');
  });

  it('a configured catalog reaches the frozen overlay map (ARROW_LABELS[k] read)', () => {
    const configure = (shortcutsApi as { configureArrowLabels?: (t: Translate) => void })
      .configureArrowLabels;
    expect(configure).toBeTypeOf('function');
    const fr: Translate = (key: string) => (key === 'player.arrowUp' ? 'Flèche haut' : key) as ReturnType<Translate>;
    configure!(fr);
    expect(ARROW_LABELS_VIEW().ArrowUp).toBe('Flèche haut');
    configure!(createTranslator());
    expect(ARROW_LABELS_VIEW().ArrowUp).toBe('Up arrow');
  });
});

/** Local view of the exported map (namespace read so the suite loads pre-fix). */
function ARROW_LABELS_VIEW(): Record<string, string> {
  return (shortcutsApi as { ARROW_LABELS: Record<string, string> }).ARROW_LABELS;
}

describe('tvHelpRows — D-pad help variant (phlix-ui-player-055)', () => {
  function TV(): (rows: typeof PLAYER_SHORTCUTS, hasKeyboard: boolean) => typeof PLAYER_SHORTCUTS {
    return (shortcutsApi as {
      tvHelpRows: (rows: typeof PLAYER_SHORTCUTS, hasKeyboard: boolean) => typeof PLAYER_SHORTCUTS;
    }).tvHelpRows;
  }

  it('keyboard hosts get the rows unchanged (identity)', () => {
    expect(TV()(PLAYER_SHORTCUTS, true)).toBe(PLAYER_SHORTCUTS);
  });

  it('D-pad hosts never see keys they cannot send', () => {
    const rows = TV()(PLAYER_SHORTCUTS, false);
    const caps = rows.flatMap((r) => r.keys);
    expect(caps).toEqual(expect.arrayContaining(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter']));
    for (const cap of caps) {
      expect(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter']).toContain(cap);
    }
    const playpause = rows.find((r) => r.id === 'playpause');
    expect(playpause?.keys).toEqual(['Enter']); // Space/K stripped, row survives
    expect(rows.find((r) => r.id === 'mute')).toBeUndefined(); // letter-only row dropped
    const note = rows[rows.length - 1];
    expect(note.keys).toEqual([]);
    expect(note.label).toBe('Letter shortcuts need a keyboard');
  });

  it('host detection follows the pointer media queries (stubbed, deterministic)', () => {
    const probe = (shortcutsApi as { hostHasKeyboardInput?: () => boolean }).hostHasKeyboardInput;
    expect(probe).toBeTypeOf('function');
    const original = window.matchMedia;
    // D-pad-only TV: no fine pointer anywhere → keyboardless
    window.matchMedia = ((media: string) =>
      ({ matches: false, media }) as unknown as MediaQueryList);
    try {
      expect(probe!()).toBe(false);
      // a host with any fine pointer (laptop/TV with remote keyboard) → true
      window.matchMedia = ((media: string) =>
        ({ matches: media.includes('any-pointer'), media }) as unknown as MediaQueryList);
      expect(probe!()).toBe(true);
    } finally {
      window.matchMedia = original;
    }
  });

  it('Player.vue passes the derived rows to the frozen overlay', () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../Player.vue'), 'utf8');
    expect(src).toMatch(/const helpRows = tvHelpRows\(\);/);
    expect(src).toMatch(/:shortcuts="helpRows"/);
  });
});

describe('exposed surfaces clear device insets + scrubber hit pad (phlix-ui-player-055)', () => {
  const playerSrc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../Player.vue'), 'utf8');
  const scrubberSrc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './Scrubber.vue'), 'utf8');

  // S-design-035 (ui-design-049) moved these two base rules off the raw device
  // read and onto the shell-056 `--safe-area-*` tokens in the belt form. The
  // 055 VALUES are unchanged — the token declares exactly
  // `env(safe-area-inset-X, 0px)` — so the pins below still prove the exposed
  // edges clear the insets; they now also prove the read goes through the
  // token layer, which is the whole point of declaring it.
  it('Player controls clear the exposed edges through the safe-area tokens (belt form)', () => {
    const controls = /\.player__controls \{([\s\S]*?)\n\}/.exec(playerSrc);
    expect(controls, '.player__controls rule exists').not.toBeNull();
    expect(controls?.[1]).toMatch(/inset-inline: calc\(var\(--space-6\) \+ var\(--safe-area-left, env\(safe-area-inset-left, 0px\)\)\) calc\(var\(--space-6\) \+ var\(--safe-area-right, env\(safe-area-inset-right, 0px\)\)\)/);
    expect(controls?.[1]).toMatch(/bottom: calc\(var\(--space-5\) \+ var\(--safe-area-bottom, env\(safe-area-inset-bottom, 0px\)\)\)/);
  });

  it('Scrubber ends clear the inline edges through the safe-area tokens (belt form)', () => {
    const root = /\.scrubber \{([\s\S]*?)\n\}/.exec(scrubberSrc);
    expect(root, '.scrubber rule exists').not.toBeNull();
    expect(root?.[1]).toMatch(/padding-inline: var\(--safe-area-left, env\(safe-area-inset-left, 0px\)\) var\(--safe-area-right, env\(safe-area-inset-right, 0px\)\)/);
  });

  it('Scrubber hit pad computes >= 44px while the visible bar stays 24px', () => {
    const height = Number(/\.scrubber \{[\s\S]*?height: (\d+)px/.exec(scrubberSrc)?.[1]);
    const pad = /\.scrubber::before \{[\s\S]*?inset: -(\d+)px -(\d+)px/.exec(scrubberSrc);
    expect(height, 'visible scrubber height').toBeGreaterThan(0);
    expect(pad, '::before hit pad exists').not.toBeNull();
    const vertical = Number(pad?.[1]);
    expect(height + 2 * vertical).toBeGreaterThanOrEqual(44);
    expect(height).toBe(24); // visual size preserved
  });
});

/**
 * phlix-ui-player-010 / S-player-011 — TV OVERSCAN-SAFE INSETS under data-tv.
 *
 * The law above (phlix-ui-player-055) cleared the DEVICE inset only. On a TV
 * that is the empty set: `env(safe-area-inset-*)` reports 0px there, while the
 * panel still crops its own frame (legacy CRT overscan ate ~3% of every edge
 * and the "scan it larger" habit survived into fixed-panel firmware), so the
 * bottom row and the center badges sat under the crop with nothing to hold
 * them back. The cure is a token FLOOR: `--tv-safe-area` (3%) and the four
 * per-edge `--tv-safe-area-*` vars that compute
 * `max(env(safe-area-inset-*, 0px), var(--tv-safe-area))`, declared on
 * `[data-tv]` in the repo token layer (src/tokens/tv.css) and consumed by the
 * three exposed player surfaces in the belt form
 * `var(--tv-safe-area-X, env(safe-area-inset-X, 0px))` — off the marker (or
 * with the token sheet absent) the fallback reproduces the 055 rule exactly.
 *
 * Proof shape follows the shell-056 / S-shell-026 / S-pages-019 doctrine:
 * file-text contract pins over the token + consumer sources, membership
 * assertions over the BUILT stylesheets (S232 — jsdom never applies an SFC
 * <style>, and a rule that fails to reach dist is invisible to source pins),
 * and a computed-style overscan mock (Player.test.ts / Scrubber.test.ts) that
 * discriminates. The max() ARITHMETIC itself is pinned as declaration text:
 * jsdom resolves neither env() nor calc(max(length, percentage)), so a
 * computed assertion could not tell the floor from the inset — naming the
 * shape is what a text pin can honestly prove here.
 */
describe('TV overscan insets ride the --tv-safe-area token (phlix-ui-player-010 / S-player-011)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  // Comment-stripped: the rationale blocks quote the very forms these regexes
  // must convict, and a naive match would be satisfied by prose (the
  // AppLayout.test.ts S232 precedent for stripping first).
  const tvSrc = readFileSync(join(here, '../../tokens/tv.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const playerStyle = /<style scoped>([\s\S]*?)<\/style>/.exec(
    readFileSync(join(here, '../Player.vue'), 'utf8'),
  )?.[1] ?? '';
  const scrubberStyle = /<style scoped>([\s\S]*?)<\/style>/.exec(
    readFileSync(join(here, './Scrubber.vue'), 'utf8'),
  )?.[1] ?? '';

  /** Selector list of the (comment-stripped) tv.css rule that declares `needle`. */
  function tvRuleSelectors(needle: string): string[] {
    for (const chunk of tvSrc.split('}')) {
      const brace = chunk.indexOf('{');
      if (brace !== -1 && chunk.slice(brace).includes(needle)) {
        return chunk.slice(0, brace).split(',').map((s) => s.replace(/\s+/g, ' ').trim());
      }
    }
    throw new Error(`tv.css: no rule declares ${needle}`);
  }

  it('the token layer declares the 3% overscan floor on [data-tv], never on :root', () => {
    expect(tvSrc).toMatch(/--tv-safe-area:\s*3%;/);
    // Zero-leak law (tv.css header): a TV crop must never reach a non-TV host,
    // so the floor belongs to the marker, unlike the device metrics below it.
    expect(tvRuleSelectors('--tv-safe-area:').length).toBe(1);
    for (const sel of tvRuleSelectors('--tv-safe-area:')) {
      expect(sel, `overscan floor escaped [data-tv]: "${sel}"`).toBe('[data-tv]');
    }
  });

  it('each edge var computes max(device inset, the floor) — the acceptance formula', () => {
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      expect(
        tvSrc,
        `tv.css [data-tv] must declare --tv-safe-area-${side} as max(env(safe-area-inset-${side}), var(--tv-safe-area))`,
      ).toMatch(
        new RegExp(
          `--tv-safe-area-${side}:\\s*calc\\(max\\(env\\(safe-area-inset-${side},\\s*0px\\),\\s*var\\(--tv-safe-area\\)\\)\\)`,
        ),
      );
      for (const sel of tvRuleSelectors(`--tv-safe-area-${side}:`)) {
        expect(sel, `--tv-safe-area-${side} escaped [data-tv]: "${sel}"`).toBe('[data-tv]');
      }
    }
  });

  it('the bottom row, the center badge box and the scrubber ends each carry a [data-tv] belt arm', () => {
    const belt = (side: string) => `var(--tv-safe-area-${side}, env(safe-area-inset-${side}, 0px))`;
    const controls = /\[data-tv\] \.player__controls \{([\s\S]*?)\n\}/.exec(playerStyle);
    expect(controls, '.player__controls TV arm exists').not.toBeNull();
    expect(controls?.[1]).toContain(`inset-inline: calc(var(--space-6) + ${belt('left')}) calc(var(--space-6) + ${belt('right')})`);
    expect(controls?.[1]).toContain(`bottom: calc(var(--space-5) + ${belt('bottom')})`);

    const center = /\[data-tv\] \.player__center \{([\s\S]*?)\n\}/.exec(playerStyle);
    expect(center, '.player__center TV arm exists').not.toBeNull();
    // Symmetric per axis, so the badges stay on the true center while the box
    // they may occupy shrinks inside the crop.
    expect(center?.[1]).toContain(
      `padding: ${belt('top')} ${belt('right')} ${belt('bottom')} ${belt('left')}`,
    );

    const scrubber = /\[data-tv\] \.scrubber \{([\s\S]*?)\n\}/.exec(scrubberStyle);
    expect(scrubber, '.scrubber TV arm exists').not.toBeNull();
    expect(scrubber?.[1]).toContain(`padding-inline: ${belt('left')} ${belt('right')}`);
  });

  it('the base arm stays the plain DEVICE inset — the TV arm is additive, not a rewrite', () => {
    // Anti-fork law: the non-TV declaration must never reference the overscan
    // token, so a host without the marker computes the plain device inset.
    // S-design-035 (ui-design-049) changed HOW that rule reads the inset — a
    // raw env() became the shell-056 belt `var(--safe-area-X, env(...))` — but
    // the token declares exactly `env(safe-area-inset-X, 0px)`, so the value a
    // non-TV host computes is byte-identical and the law below still bites: the
    // 3% floor belongs to `[data-tv]` alone (zero-leak). The belt census in
    // src/__tests__/safe-area-token-consumers.test.ts is what pins the form.
    const deviceBelt = (side: string) => `var(--safe-area-${side}, env(safe-area-inset-${side}, 0px))`;
    const controls = /\.player__controls \{([\s\S]*?)\n\}/.exec(playerStyle);
    expect(controls?.[1]).toContain(`bottom: calc(var(--space-5) + ${deviceBelt('bottom')})`);
    expect(controls?.[1]).not.toContain('--tv-safe-area');
    const center = /\.player__center \{([\s\S]*?)\n\}/.exec(playerStyle);
    expect(center, 'base .player__center rule').not.toBeNull();
    expect(center?.[1]).not.toContain('padding');
    expect(center?.[1]).not.toContain('--tv-safe-area');
    const scrubber = /\.scrubber \{([\s\S]*?)\n\}/.exec(scrubberStyle);
    expect(scrubber?.[1]).not.toContain('--tv-safe-area');
  });
});

describe('S-player-020 (ui-player-028) — letter chords are inert while a control-bar menu is open', () => {
  const LETTER_CHORDS = ['m', 'f', 'c', 'n', 'j', 'l', '?'];
  const here = dirname(fileURLToPath(import.meta.url));
  const playerSrc = readFileSync(join(here, '../Player.vue'), 'utf8');
  const sleepSrc = readFileSync(join(here, './SleepTimer.vue'), 'utf8');
  const speedSrc = readFileSync(join(here, './SpeedMenu.vue'), 'utf8');

  const wrappers: ReturnType<typeof mount>[] = [];
  afterEach(() => {
    // the keymap listener lives on document — no cross-describe bleed
    while (wrappers.length) wrappers.pop()?.unmount();
  });

  /** Mount the global keymap behind a gate mirroring Player.vue's enabled()
   *  over the three control-bar pickers this step joined (quality, speed,
   *  sleep). The menus object is the gate's live input, so flipping it to
   *  false proves re-arm without a second listener. */
  function gateHarness(menus: { quality: boolean; speed: boolean; sleep: boolean }) {
    const a = actions();
    const w = mount(
      defineComponent({
        setup() {
          useKeyboardShortcuts(a, {
            enabled: () => !menus.quality && !menus.speed && !menus.sleep,
          });
          return () => h('div');
        },
      }),
      { attachTo: document.body },
    );
    wrappers.push(w);
    return a;
  }

  function pressKey(key: string): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  }

  const MENUS = [
    ['quality', { quality: true, speed: false, sleep: false }],
    ['speed', { quality: false, speed: true, sleep: false }],
    ['sleep', { quality: false, speed: false, sleep: true }],
  ] as const;

  for (const [menu, open] of MENUS) {
    it(`every letter chord is inert while the ${menu} menu is open, and re-arms once it closes`, () => {
      const menus = { ...open };
      const a = gateHarness(menus);
      for (const key of LETTER_CHORDS) pressKey(key);
      for (const fn of Object.values(a)) expect(fn, `${menu} menu open must swallow the chord`).not.toHaveBeenCalled();

      // CONTROL: the gate is the open state, not a one-way latch — closed,
      // the same chords land on their actions again.
      menus.quality = false;
      menus.speed = false;
      menus.sleep = false;
      for (const key of LETTER_CHORDS) pressKey(key);
      expect(a.toggleMute).toHaveBeenCalledTimes(1); // m
      expect(a.toggleFullscreen).toHaveBeenCalledTimes(1); // f
      expect(a.toggleCaptions).toHaveBeenCalledTimes(1); // c
      expect(a.sleepTimer).toHaveBeenCalledTimes(1); // n
      expect(a.seekBy).toHaveBeenCalledTimes(2); // j + l
      expect(a.toggleHelp).toHaveBeenCalledTimes(1); // ?
    });
  }

  it('Player.vue wires the quality, speed and sleep pickers into the shortcut gate', () => {
    const gate = /useKeyboardShortcuts\(shortcutActions, \{[\s\S]*?\n\}\);/.exec(playerSrc);
    expect(gate, 'the useKeyboardShortcuts gate exists in Player.vue').not.toBeNull();
    for (const flag of ['qualityMenuOpen', 'speedMenuOpen', 'sleepTimerOpen']) {
      expect(gate?.[0], `gate must suppress while ${flag}`).toContain(`!${flag}.value`);
    }
  });

  it('the pickers expose their open state outward: v-model:open on all three', () => {
    // QualityMenu already spoke the contract; SpeedMenu relays Select's
    // phlix-ui-design-010 open model and SleepTimer's listbox state is now a
    // defineModel, so every open path is observable by the Player.
    expect(playerSrc).toMatch(/<SpeedMenu v-model:open="speedMenuOpen" \/>/);
    expect(playerSrc).toMatch(/<SleepTimer[\s\S]*?v-model:open="sleepTimerOpen"[\s\S]*?\/>/);
    expect(sleepSrc).toMatch(/defineModel<boolean>\('open'/);
    expect(speedSrc).toMatch(/defineModel<boolean>\('open'/);
    expect(speedSrc).toMatch(/v-model:open="openModel"/);
  });
});
