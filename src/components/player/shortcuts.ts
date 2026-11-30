/**
 * Player keyboard-shortcut model — display rows, arrow mappings and the typing-target gate.
 *
 * The arrow-cap names are a localizable contract (phlix-ui-player-049): the
 * exported `ARROW_LABELS` map resolves the `player.arrow*` message-ids through
 * a host-configurable translator at access time, never embedded English
 * literals; `ARROW_LABEL_KEYS` carries the ids themselves. `tvHelpRows` derives
 * the D-pad-only help variant (phlix-ui-player-055).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { onMounted, onBeforeUnmount } from 'vue';
import { createTranslator, type MessageKey, type Translate } from '../../i18n/messages';

/** A keyboard shortcut row — display only (the matching lives in the handler). */
export interface ShortcutRow {
  id: string;
  /** Display key caps (chord/alternatives), e.g. `['Space', 'K']`. */
  keys: string[];
  label: string;
}

/**
 * The player's keyboard map — the single source the help overlay renders from.
 * Arrow keys use the `Arrow*` tokens (rendered as SVG arrow icons by the help
 * overlay, never glyph chars — keeps the anti-slop gate clean); `–` is a literal
 * range separator.
 */
export const PLAYER_SHORTCUTS: ShortcutRow[] = [
  { id: 'playpause', keys: ['Space', 'K', 'Enter'], label: 'Play / pause' },
  { id: 'seek5', keys: ['ArrowLeft', 'ArrowRight'], label: 'Seek ±5s' },
  { id: 'seek10', keys: ['J', 'L'], label: 'Seek ±10s' },
  { id: 'frame', keys: [',', '.'], label: 'Frame step (paused)' },
  { id: 'volume', keys: ['ArrowUp', 'ArrowDown'], label: 'Volume' },
  { id: 'mute', keys: ['M'], label: 'Mute' },
  { id: 'fullscreen', keys: ['F'], label: 'Fullscreen' },
  { id: 'captions', keys: ['C'], label: 'Captions' },
  { id: 'theater', keys: ['T'], label: 'Theater' },
  { id: 'skipIntro', keys: ['I'], label: 'Skip intro' },
  { id: 'skipOutro', keys: ['O'], label: 'Skip outro' },
  { id: 'pip', keys: ['P'], label: 'Picture-in-picture' },
  { id: 'sleepTimer', keys: ['N'], label: 'Sleep timer' },
  { id: 'seekpct', keys: ['0', '–', '9'], label: 'Seek to %' },
  { id: 'speed', keys: ['<', '>'], label: 'Speed' },
  { id: 'quality', keys: ['Q'], label: 'Quality' },
  { id: 'help', keys: ['?'], label: 'This help' },
];

/**
 * The key caps a pointerless D-pad host can physically emit — the same reach
 * set the chrome-reveal path uses (phlix-ui-player-009). Letters, digits and
 * punctuation need a keyboard, so the help overlay's TV variant (finding
 * phlix-ui-player-055) strips them instead of advertising keys nobody can press.
 */
const DPAD_REACHABLE_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'];

/**
 * True when the host plausibly has a keyboard. Conservative: unknown
 * environments (no `matchMedia`, e.g. SSR) answer true so the full map stays
 * the default; a pure TV/remote surface reports false.
 */
export function hostHasKeyboardInput(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia('(pointer: fine)').matches || window.matchMedia('(any-pointer: fine)').matches;
}

/**
 * Help-overlay rows for the current host (phlix-ui-player-055). Keyboard hosts
 * get the rows unchanged (identity — zero visual change); D-pad-only hosts get
 * rows narrowed to the reachable caps, keyboard-only rows dropped, and one
 * honest guidance row appended. The guidance label is an English literal by
 * the same documented deferral that covers the shared keymap row labels.
 */
export function tvHelpRows(rows: ShortcutRow[] = PLAYER_SHORTCUTS, hasKeyboard = hostHasKeyboardInput()): ShortcutRow[] {
  if (hasKeyboard) return rows;
  const reachable: ShortcutRow[] = [];
  for (const row of rows) {
    const keys = row.keys.filter((key) => DPAD_REACHABLE_KEYS.includes(key));
    if (keys.length > 0) reachable.push({ ...row, keys });
  }
  reachable.push({ id: 'tvKeyboardNote', keys: [], label: 'Letter shortcuts need a keyboard' });
  return reachable;
}

/** Map an arrow key token to its icon name (for help-overlay rendering). */
export const ARROW_ICONS: Record<string, string> = {
  ArrowLeft: 'arrow-left',
  ArrowRight: 'arrow-right',
  ArrowUp: 'arrow-up',
  ArrowDown: 'arrow-down',
};

/**
 * Message-ids for the arrow-key cap names in the help overlay
 * (phlix-ui-player-049). This is the exported localizable contract: render
 * sites resolve these ids through the active catalog (`arrowLabel` below, or a
 * host-supplied `Translate`) instead of reading embedded English literals.
 */
export const ARROW_LABEL_KEYS: Record<string, MessageKey> = {
  ArrowLeft: 'player.arrowLeft',
  ArrowRight: 'player.arrowRight',
  ArrowUp: 'player.arrowUp',
  ArrowDown: 'player.arrowDown',
};

/**
 * Resolution seam for `arrowLabel`/`ARROW_LABELS`. This package is config-time
 * inject (no runtime locale store), so a host with an active catalog calls
 * `configureArrowLabels()` once at boot; the module default is the built-in
 * English translator, which keeps every existing render byte-identical.
 */
let arrowTranslator: Translate = createTranslator();

/** Host seam: point arrow-cap resolution at the active catalog translator. */
export function configureArrowLabels(translator: Translate): void {
  arrowTranslator = translator;
}

/**
 * Resolve a key-cap token to its accessible name: arrow tokens go through the
 * `player.arrow*` message-ids; every other token echoes unchanged (`K`, `?`).
 */
export function arrowLabel(token: string, translator?: Translate): string {
  const id = ARROW_LABEL_KEYS[token];
  if (!id) return token;
  return (translator ?? arrowTranslator)(id);
}

/**
 * Accessible names for the arrow-key caps in the help overlay. Values resolve
 * through `arrowLabel` at access time (phlix-ui-player-049) — the object keeps
 * the `Record<string, string>` shape and the four `Arrow*` keys, so the frozen
 * overlay render `ARROW_LABELS[k] ?? k` is byte-identical for English hosts
 * and translated once a catalog translator is configured.
 */
export const ARROW_LABELS: Record<string, string> = {
  get ArrowLeft(): string {
    return arrowLabel('ArrowLeft');
  },
  get ArrowRight(): string {
    return arrowLabel('ArrowRight');
  },
  get ArrowUp(): string {
    return arrowLabel('ArrowUp');
  },
  get ArrowDown(): string {
    return arrowLabel('ArrowDown');
  },
};

/** True when the event originates from a button/link (Space/Enter already activate it). */
function isButtonTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'button' || tag === 'a' || el.getAttribute?.('role') === 'button';
}

/** Action callbacks the player wires to its transport/store. */
export interface ShortcutActions {
  playPause(): void;
  /** Seek by a delta in seconds (can be negative). */
  seekBy(deltaSeconds: number): void;
  /** Step one frame in the given direction (only meaningful while paused). */
  frameStep(direction: 1 | -1): void;
  /** Nudge volume by a 0–1 delta. */
  volumeBy(delta: number): void;
  toggleMute(): void;
  /**
   * Toggle fullscreen. Hosts without the Fullscreen API (`document.fullscreenEnabled`
   * false — TV webviews, iPhone Safari) should fall back to theater mode rather than
   * no-op; the Player does (UI-S3). The key map stays host-agnostic: F always lands here.
   */
  toggleFullscreen(): void;
  toggleCaptions(): void;
  toggleTheater(): void;
  togglePip(): void;
  /** Seek to the start of the next intro marker. */
  skipIntro(): void;
  /** Seek to the start of the next outro/credits marker. */
  skipOutro(): void;
  /** Toggle the sleep timer. */
  sleepTimer(): void;
  /** Seek to a 0–1 fraction of the duration. */
  seekToPercent(fraction: number): void;
  /** Step playback speed up/down the ladder. */
  speedStep(direction: 1 | -1): void;
  toggleHelp(): void;
  /** Toggle the quality menu (or show direct-stream toast). */
  toggleQuality(): void;
}

/** True when the event originates from a text-entry control (don't hijack typing). */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (el.isContentEditable) return true;
  const role = el.getAttribute?.('role');
  return role === 'textbox' || role === 'searchbox';
}

/**
 * True for the TV-remote reveal set: the directional keys (D-pad) and Enter/OK.
 * Space and letters are deliberately excluded — they belong to the shortcut map,
 * not to navigation. Used by Player.vue's pointerless chrome-reveal path
 * (phlix-ui-player-009): the check is passive, so a true result must NEVER
 * consume the keystroke — the focused control and the shortcut map still act on it.
 */
export function isRemoteRevealKey(e: KeyboardEvent): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return false; // leave browser/OS chords alone
  if (isTypingTarget(e.target)) return false; // arrows/Enter inside a text field belong to the field
  return (
    e.key === 'ArrowLeft' ||
    e.key === 'ArrowRight' ||
    e.key === 'ArrowUp' ||
    e.key === 'ArrowDown' ||
    e.key === 'Enter'
  );
}

/**
 * Resolve a keydown into a player action, returning true when it was handled.
 * Pure (no DOM) so it is trivially unit-testable; the composable wires it to the
 * document and adds the typing-suppression + modifier guards.
 */
export function handleShortcut(e: KeyboardEvent, a: ShortcutActions): boolean {
  switch (e.key) {
    case ' ':
      // Space already activates a focused button/link — don't also toggle play.
      if (isButtonTarget(e.target)) return false;
      a.playPause();
      return true;
    case 'Enter':
      // Enter/OK already activates a focused button/link (same handler a click
      // fires) — only toggle play on the non-activating surface (phlix-ui-player-034).
      if (isButtonTarget(e.target)) return false;
      a.playPause();
      return true;
    case 'k':
    case 'K':
      a.playPause();
      return true;
    case 'ArrowLeft':
      a.seekBy(-5);
      return true;
    case 'ArrowRight':
      a.seekBy(5);
      return true;
    case 'j':
    case 'J':
      a.seekBy(-10);
      return true;
    case 'l':
    case 'L':
      a.seekBy(10);
      return true;
    case ',':
      a.frameStep(-1);
      return true;
    case '.':
      a.frameStep(1);
      return true;
    case 'ArrowUp':
      a.volumeBy(0.05);
      return true;
    case 'ArrowDown':
      a.volumeBy(-0.05);
      return true;
    case 'm':
    case 'M':
      a.toggleMute();
      return true;
    case 'f':
    case 'F':
      a.toggleFullscreen();
      return true;
    case 'c':
    case 'C':
      a.toggleCaptions();
      return true;
    case 't':
    case 'T':
      a.toggleTheater();
      return true;
    case 'i':
    case 'I':
      a.skipIntro();
      return true;
    case 'o':
    case 'O':
      a.skipOutro();
      return true;
    case 'p':
    case 'P':
      a.togglePip();
      return true;
    case 'n':
    case 'N':
      a.sleepTimer();
      return true;
    case '<':
      a.speedStep(-1);
      return true;
    case '>':
      a.speedStep(1);
      return true;
    case '?':
      a.toggleHelp();
      return true;
    case 'q':
    case 'Q':
      a.toggleQuality();
      return true;
    default:
      if (e.key >= '0' && e.key <= '9') {
        a.seekToPercent(Number(e.key) / 10);
        return true;
      }
      return false;
  }
}

/**
 * useKeyboardShortcuts — bind the player's global key map while mounted.
 * Suppresses shortcuts while the user is typing in an input and ignores
 * modifier chords (Ctrl/Meta/Alt) so browser/OS shortcuts still work.
 *
 * Event arbitration: a keydown that an earlier handler already consumed
 * (`e.defaultPrevented`) is left alone. The listener sits on `document`, so a
 * focused control (the Scrubber/volume slider, a menu, a host widget) sees the
 * key first; when it handles the key and calls `preventDefault()`, the global
 * map must not act on the same keystroke again (e.g. ArrowLeft on a focused
 * Scrubber would otherwise seek twice).
 */
export function useKeyboardShortcuts(actions: ShortcutActions, opts: { enabled?: () => boolean } = {}): void {
  function onKeydown(e: KeyboardEvent): void {
    if (e.defaultPrevented) return; // already consumed by a focused control / earlier handler
    if (opts.enabled && !opts.enabled()) return; // e.g. suppressed while a modal is open
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (handleShortcut(e, actions)) e.preventDefault();
  }
  onMounted(() => {
    if (typeof document !== 'undefined') document.addEventListener('keydown', onKeydown);
  });
  onBeforeUnmount(() => {
    if (typeof document !== 'undefined') document.removeEventListener('keydown', onKeydown);
  });
}
