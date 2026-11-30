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
import { type MessageKey, type Translate } from '../../i18n/messages';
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
export declare const PLAYER_SHORTCUTS: ShortcutRow[];
/**
 * True when the host plausibly has a keyboard. Conservative: unknown
 * environments (no `matchMedia`, e.g. SSR) answer true so the full map stays
 * the default; a pure TV/remote surface reports false.
 */
export declare function hostHasKeyboardInput(): boolean;
/**
 * Help-overlay rows for the current host (phlix-ui-player-055). Keyboard hosts
 * get the rows unchanged (identity — zero visual change); D-pad-only hosts get
 * rows narrowed to the reachable caps, keyboard-only rows dropped, and one
 * honest guidance row appended. The guidance label is an English literal by
 * the same documented deferral that covers the shared keymap row labels.
 */
export declare function tvHelpRows(rows?: ShortcutRow[], hasKeyboard?: boolean): ShortcutRow[];
/** Map an arrow key token to its icon name (for help-overlay rendering). */
export declare const ARROW_ICONS: Record<string, string>;
/**
 * Message-ids for the arrow-key cap names in the help overlay
 * (phlix-ui-player-049). This is the exported localizable contract: render
 * sites resolve these ids through the active catalog (`arrowLabel` below, or a
 * host-supplied `Translate`) instead of reading embedded English literals.
 */
export declare const ARROW_LABEL_KEYS: Record<string, MessageKey>;
/** Host seam: point arrow-cap resolution at the active catalog translator. */
export declare function configureArrowLabels(translator: Translate): void;
/**
 * Resolve a key-cap token to its accessible name: arrow tokens go through the
 * `player.arrow*` message-ids; every other token echoes unchanged (`K`, `?`).
 */
export declare function arrowLabel(token: string, translator?: Translate): string;
/**
 * Accessible names for the arrow-key caps in the help overlay. Values resolve
 * through `arrowLabel` at access time (phlix-ui-player-049) — the object keeps
 * the `Record<string, string>` shape and the four `Arrow*` keys, so the frozen
 * overlay render `ARROW_LABELS[k] ?? k` is byte-identical for English hosts
 * and translated once a catalog translator is configured.
 */
export declare const ARROW_LABELS: Record<string, string>;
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
export declare function isTypingTarget(target: EventTarget | null): boolean;
/**
 * True for the TV-remote reveal set: the directional keys (D-pad) and Enter/OK.
 * Space and letters are deliberately excluded — they belong to the shortcut map,
 * not to navigation. Used by Player.vue's pointerless chrome-reveal path
 * (phlix-ui-player-009): the check is passive, so a true result must NEVER
 * consume the keystroke — the focused control and the shortcut map still act on it.
 */
export declare function isRemoteRevealKey(e: KeyboardEvent): boolean;
/**
 * Resolve a keydown into a player action, returning true when it was handled.
 * Pure (no DOM) so it is trivially unit-testable; the composable wires it to the
 * document and adds the typing-suppression + modifier guards.
 */
export declare function handleShortcut(e: KeyboardEvent, a: ShortcutActions): boolean;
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
export declare function useKeyboardShortcuts(actions: ShortcutActions, opts?: {
    enabled?: () => boolean;
}): void;
