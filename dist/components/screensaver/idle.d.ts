/**
 * Idle-screensaver core (phlix-ui__once::S-once-046) — pure, unit-testable.
 *
 * Mirrors the house idiom of `../player/ambient.ts`: the maths that decides
 * WHEN a screensaver may take the screen, and how its slideshow advances, lives
 * here, so the composable that owns the DOM listeners stays a thin shell and the
 * decision itself is testable without a real document. Where a helper needs a
 * host surface it takes a minimal structural type (`BatteryLike`, `GlowContext`
 * precedent in `player/ambient.ts`) so tests inject a fake.
 *
 * WHY A POLL AND NOT A RE-ARMED TIMEOUT. The obvious implementation of an idle
 * timer is a `setTimeout` cleared and re-armed on every activity event. That is
 * also the leak: a `pointermove` storm (a trackpad drag fires hundreds of events
 * a second) re-arms hundreds of timers a second, and every one is a closure
 * holding the id it just replaced. A single 1 Hz poll reads the same truth —
 * `now - lastActivityAt >= delayMs` — and the cost per input event is one
 * integer write into a plain (non-reactive) variable. The poll is the cheap
 * honest shape; the re-arm pattern is the one that leaks.
 *
 * WHY THE GATE IS ONE PREDICATE AND NOT A SET OF EARLY RETURNS. The
 * kiosk-safety contract of this feature (owner acceptance: "kiosk-safe") is a
 * CONJUNCTION: opted in, host-allowed, visible, no live media, no focus layer
 * open, no field holding the caret, and idle long enough. Expressed as one
 * predicate the whole conjunction is testable as a truth table, and any future
 * relax-and-add arm has to edit the table. Scattered early returns hide which
 * clause a later change dropped.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/** Floor of the idle window: below this the takeover fires between keystrokes. */
export declare const SCREENSAVER_MIN_DELAY_SECONDS = 15;
/** Ceiling. The clamp is a hydration GUARD, not the settings slider's range: a
 *  stored number from any source (an older build, a hand-edited blob) lands
 *  inside this band rather than producing a screensaver that never fires. */
export declare const SCREENSAVER_MAX_DELAY_SECONDS = 7200;
/** Five minutes — the shared "the viewer stepped away" default. */
export declare const SCREENSAVER_DEFAULT_DELAY_SECONDS = 300;
/** The idle poll cadence. 1 Hz is invisible to the user (the delay floor is
 *  15 s) and costs one comparison per second. */
export declare const SCREENSAVER_POLL_MS = 1000;
/**
 * The input kinds that count as activity.
 *
 * Deliberately NO `scroll` / `wheel`: those are the two events a window
 * listener is expected to mark `passive`, and a non-passive wheel handler is a
 * documented scroll-performance footgun — the dismissal would be paid for on
 * every scroll in the app. Pointer + key + touch + click cover real input, and
 * a wheel scroll also fires `pointermove` on any modern engine.
 */
export declare const IDLE_ACTIVITY_EVENTS: readonly string[];
/**
 * Normalize a persisted/typed idle delay to a usable whole number of seconds.
 *
 * The preferences store's hydration is a TYPE gate, not a value gate (see
 * `sanitizeStoredPreferences`): a stored finite number rides through verbatim,
 * so the clamp belongs at consumption, exactly like the player's offset
 * readers. A non-number / non-finite input falls back to the DEFAULT rather
 * than to the floor — a junk value must not silently make the takeover
 * aggressive.
 */
export declare function clampScreensaverDelay(seconds: unknown): number;
/** Milliseconds since the last activity, floored at 0 — a backwards clock step
 *  (an NTP correction, a sleep/resume) must never read as "idle". */
export declare function elapsedSince(nowMs: number, lastActivityMs: number): number;
/** The seven inputs of the engagement decision — see {@link shouldEngage}. */
export interface IdleEngageGate {
    /** The user's opt-in AND the host kill-switch, ANDed by the caller. */
    enabled: boolean;
    /** `document.hidden !== true` — a backgrounded tab never takes a screen over. */
    visible: boolean;
    /** Live media somewhere in this document (see {@link hasPlayingMedia}). */
    mediaPlaying: boolean;
    /** `layerFocusDepth()` — never over an open modal / menu / palette. */
    layerDepth: number;
    /** True while DOM focus sits in an editable field — never eat a caret. */
    fieldFocused: boolean;
    /** ms since the last input. */
    elapsedMs: number;
    /** The idle window in ms (already clamped). */
    delayMs: number;
}
/**
 * The single engagement predicate: every clause must hold.
 *
 * `enabled` is the opt-in (default OFF — this never appears for a user who did
 * not ask for it, and a shared-kiosk host can force it off through
 * `PhlixAppConfig.features.screensaver`). `visible` / `mediaPlaying` /
 * `layerDepth` / `fieldFocused` are the four kiosk-safety blockers.
 * `elapsedMs >= delayMs` is the idle window itself.
 *
 * A negative `layerDepth` counts as "a layer is open" (`!== 0`) rather than
 * `> 0`, so a host feeding a garbage depth fails CLOSED.
 */
export declare function shouldEngage(gate: IdleEngageGate): boolean;
/** Minimal media surface {@link hasPlayingMedia} reads. */
export interface MediaElementLike {
    readonly paused: boolean;
    readonly ended: boolean;
}
/** Minimal document surface {@link hasPlayingMedia} reads. */
export interface MediaQueryDocumentLike {
    querySelectorAll(selector: string): ArrayLike<MediaElementLike | null>;
}
/**
 * True while ANY media element in this document is actually running.
 *
 * This is the playback blocker, and it deliberately asks the DOM rather than
 * `usePlayerStore`. The app shell mounts the screensaver, and
 * `src/__tests__/dist-shell-lazy-player.test.ts` pins that the shell's STATIC
 * import closure must never reach the player store (finding ui-shell-058 — the
 * leak that shipped player code to every logged-out screen), so a store import
 * here would re-acquire exactly that edge. The DOM question is also the more
 * truthful one: it covers the full player, the mini-player and any host media
 * element alike, and it reads "playing" only while bytes are actually moving —
 * a PAUSED film (element `paused === true`) correctly leaves the screensaver
 * free to come on, which is what a viewer who walked away mid-pause wants.
 *
 * A missing document (SSR) or a media list that never appears reads "nothing is
 * playing" — the honest answer, not a guess.
 */
export declare function hasPlayingMedia(doc: MediaQueryDocumentLike | null | undefined): boolean;
/** Minimal element surface {@link isEditableFocusTarget} reads. */
export interface FocusTargetLike {
    readonly tagName?: string;
    readonly isContentEditable?: boolean;
}
/**
 * True when the focused node is one the user is TYPING into.
 *
 * A screensaver that swallows keystrokes out from under a caret is the worst
 * possible failure of this feature on a shared machine, so an editable focus is
 * a hard blocker. `SELECT` counts: it is keyboard-driven, and a dismissal that
 * ate its spacebar would read as a broken control. `contenteditable` covers the
 * rich-text case. A null / body focus is not a field.
 */
export declare function isEditableFocusTarget(active: FocusTargetLike | null | undefined): boolean;
/**
 * The host kill-switch (shared-kiosk deployments): a config carrying
 * `features.screensaver === false` disables the feature whatever the user's own
 * preference says. An ABSENT flag is "not disabled" — the same reading
 * `resumeSync` gets in `PhlixApp.vue`, where that key is `?? default` rather
 * than a strict-true test. Only an explicit `false` blocks.
 */
export declare function screensaverHostEnabled(features: Record<string, boolean> | undefined): boolean;
/**
 * The slideshow interval to ASK the server for, in seconds. The photos endpoint
 * echoes an `interval` back and may override it per frame — this is only the
 * request hint; {@link slideshowIntervalMs} resolves what actually runs.
 */
export declare const SCREENSAVER_SLIDE_REQUEST_SECONDS = 12;
/** Bounds on a server-returned slide cadence, same reasoning as the delay. */
export declare const SCREENSAVER_MIN_SLIDE_MS = 2000;
export declare const SCREENSAVER_MAX_SLIDE_MS = 120000;
/** Fallback when neither the response nor the frame carries a usable number. */
export declare const SCREENSAVER_DEFAULT_SLIDE_MS = 12000;
/**
 * Resolve the per-slide cadence: the frame's own `interval` wins (the server
 * sends it per photo and it is the more specific truth), then the envelope's,
 * then the default. Values are SECONDS on the wire (see `SlideshowItem`),
 * milliseconds here. Anything non-finite or out of band falls through to the
 * NEXT source rather than being clamped — a junk `interval` is a missing one,
 * and clamping a `0` up to the floor would turn a malformed payload into a
 * strobe.
 */
export declare function slideshowIntervalMs(envelope: unknown, slide: unknown): number;
/**
 * Advance index for a slideshow loop: strictly increasing, wrapping into
 * `[0, count)`. `count <= 0` returns 0 (the caller renders nothing), and the
 * wrap is modulo rather than a branch so a long idle session cannot drift past
 * the end of the list.
 */
export declare function nextSlideIndex(index: number, count: number): number;
/**
 * Human-readable idle window for the settings row. Number-plus-unit tokens in
 * the same class as AppearanceSettings' own `formatPx` / `formatSecs` (a unit
 * is not prose, so it rides no catalog key): `45 s`, `5 min`, `1 h 30 min`.
 */
export declare function formatIdleDelay(seconds: unknown): string;
