/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleShortcut, isTypingTarget, isRemoteRevealKey, PLAYER_SHORTCUTS, type ShortcutActions } from './shortcuts';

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
