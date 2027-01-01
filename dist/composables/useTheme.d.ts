/**
 * useTheme — apply theme/density/motion prefs to <html>, incl. plugin-theme tokens (S86).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type Preferences, type ThemeName } from '../stores/usePreferencesStore';
/**
 * The TV-mode DOM attribute on `<html>` — exported cross-repo contract
 * (S-ui-once-13 / phlix-ui-once-017), sibling of `FOCUS_TRAP_ATTR`. TV mode is
 * a device/mode flag, mirrored as a boolean exactly like `data-reduced-motion`
 * (see `applyToRoot`); tizen's 10-foot typography layer keys off it, so the
 * name is wire truth a consumer IMPORTS rather than re-declares — a rename
 * here must not silently orphan external CSS/TS readers. Written only by
 * `applyToRoot` below; value pinned by `useFocusTrap.test.ts` (module +
 * package-root barrel legs).
 */
export declare const THEME_TV_ATTR = "data-tv";
/**
 * applyStoredThemeEarly (R1.1) — call ONCE before mount (in createPhlixApp) to set
 * <html> from persisted prefs synchronously, avoiding a theme flash on load.
 *
 * `defaultTheme` (R1.5) seeds the theme for first-time visitors with no stored
 * preference (an app's per-app default); a stored user choice always wins.
 * `defaultTv` follows the same first-time-visitor rule for TV mode.
 *
 * ## No FOUC for a plugin theme either (S86)
 *
 * `/api/v1/themes` is an AUTHENTICATED async fetch, so it can never inform the
 * first paint — waiting for it would be the flash, not the fix. Instead the
 * resolved token map of the active plugin theme is cached in `localStorage`
 * (`phlix.theme.active`) whenever it is applied, and read back here
 * synchronously, on the same tick as `data-theme`, before mount. So a returning
 * user's plugin theme paints on frame one exactly like a built-in.
 *
 * The cache is re-validated on read (`readCachedTheme`), not trusted: it is
 * attacker-writable storage that feeds `setProperty`.
 *
 * The one unavoidable exception, called out honestly: the FIRST load on a
 * device that has never applied that plugin theme (chosen on another device,
 * or freshly installed) has nothing to read, so it paints the built-in default
 * and swaps when the catalogue lands. There is no way to avoid that without a
 * synchronous, unauthenticated, blocking round-trip.
 */
export declare function applyStoredThemeEarly(defaultTheme?: ThemeName, defaultTv?: boolean): void;
/**
 * useTheme (R1.1) — reactively reflect the preferences store onto <html>. Call
 * once near the app root (PhlixApp). Switching theme/accent/density/reduced-motion
 * updates the live DOM instantly.
 *
 * S86 adds the server/plugin theme leg:
 *  - kicks off ONE authenticated fetch of the catalogue once a session exists.
 *    The fetch fires for any resolved `apiBase` INCLUDING the empty string —
 *    the server and hub inject `apiBase: ''` to mean "same-origin, use relative
 *    URLs" (see phlix-server `SharedUiController`), so gating on a non-empty
 *    base silently disabled plugin themes on every hosted mount. The store-level
 *    `load()` treats only an explicit `null` base as "no API configured";
 *    `useApiBase` never resolves to `null` (its inject default is `''`), so a
 *    real mount always fetches when signed in, and only the `!auth.isLoggedIn`
 *    arm suppresses the request;
 *  - re-applies whenever the chosen theme or the catalogue changes;
 *  - keeps the `localStorage` boot cache in step with what is on screen, so the
 *    next load repaints it with no flash.
 *
 * The theme-sync leg (TW-ui-theme-persist, 2026-11-06) adds the account copy:
 *  - one authenticated pull of `GET /api/v1/users/me/settings` per login — a
 *    known server-side theme ADOPTS over the stale local value (repaint and
 *    boot cache ride the effects above; the store writes the preference, never
 *    the DOM). Every failure — hub 404s included — is a silent local-only
 *    degrade; see `useThemeSyncStore` for the full law set;
 *  - a debounced push of every SELECTION (`watch(prefs.theme)` → `queuePut`),
 *    with the adoption-echo loop guard living inside the store.
 */
export declare function useTheme(): import("pinia").Store<"phlix-prefs", Pick<{
    theme: import("vue").Ref<string, string>;
    accent: import("vue").Ref<string | null, string | null>;
    density: import("vue").Ref<import("..").Density, import("..").Density>;
    cardSize: import("vue").Ref<number, number>;
    gridDensity: import("vue").Ref<"cozy" | "comfy" | "dense", "cozy" | "comfy" | "dense">;
    viewMode: import("vue").Ref<import("..").ViewMode, import("..").ViewMode>;
    reducedMotion: import("vue").Ref<import("..").MotionPref, import("..").MotionPref>;
    autoplay: import("vue").Ref<boolean, boolean>;
    defaultVolume: import("vue").Ref<number, number>;
    defaultQuality: import("vue").Ref<string, string>;
    defaultSubtitleLang: import("vue").Ref<string | null, string | null>;
    defaultAudioLang: import("vue").Ref<string | null, string | null>;
    subtitlePreferenceSet: import("vue").Ref<boolean, boolean>;
    captionStyle: import("vue").Ref<{
        size: import("..").CaptionSize;
        textColor: string;
        background: import("..").CaptionBackground;
        edge: import("..").CaptionEdge;
    }, import("..").CaptionStyle | {
        size: import("..").CaptionSize;
        textColor: string;
        background: import("..").CaptionBackground;
        edge: import("..").CaptionEdge;
    }>;
    atmosphere: import("vue").Ref<boolean, boolean>;
    tv: import("vue").Ref<boolean, boolean>;
    filterPresets: import("vue").Ref<{
        id: string;
        name: string;
        query: Record<string, string | string[]>;
    }[], import("..").FilterPreset[] | {
        id: string;
        name: string;
        query: Record<string, string | string[]>;
    }[]>;
    showMarkerTimeline: import("vue").Ref<boolean, boolean>;
    crossfadeDuration: import("vue").Ref<number, number>;
    crossfadeFadeIn: import("vue").Ref<number, number>;
    crossfadeFadeOut: import("vue").Ref<number, number>;
    gaplessEnabled: import("vue").Ref<boolean, boolean>;
    preferredAudioQuality: import("vue").Ref<import("../components/player/quality").AudioQualityTier, import("../components/player/quality").AudioQualityTier>;
    subtitleOffsetSeconds: import("vue").Ref<number, number>;
    audioOffsetSeconds: import("vue").Ref<number, number>;
    loudnessNormalization: import("vue").Ref<boolean, boolean>;
    screensaver: import("vue").Ref<boolean, boolean>;
    screensaverDelaySeconds: import("vue").Ref<number, number>;
    systemReduced: import("vue").Ref<boolean, boolean>;
    effectiveReducedMotion: import("vue").ComputedRef<boolean>;
    snapshot: () => Preferences;
    audioQualityMinAutoBitrate: () => number;
    saveFilterPreset: (name: string, query: Record<string, string | string[]>) => import("..").FilterPreset;
    removeFilterPreset: (id: string) => void;
    reset: () => void;
}, "tv" | "captionStyle" | "crossfadeDuration" | "theme" | "accent" | "atmosphere" | "density" | "gridDensity" | "cardSize" | "defaultVolume" | "defaultQuality" | "gaplessEnabled" | "preferredAudioQuality" | "loudnessNormalization" | "screensaver" | "viewMode" | "reducedMotion" | "autoplay" | "defaultSubtitleLang" | "defaultAudioLang" | "subtitlePreferenceSet" | "filterPresets" | "showMarkerTimeline" | "crossfadeFadeIn" | "crossfadeFadeOut" | "subtitleOffsetSeconds" | "audioOffsetSeconds" | "screensaverDelaySeconds" | "systemReduced">, Pick<{
    theme: import("vue").Ref<string, string>;
    accent: import("vue").Ref<string | null, string | null>;
    density: import("vue").Ref<import("..").Density, import("..").Density>;
    cardSize: import("vue").Ref<number, number>;
    gridDensity: import("vue").Ref<"cozy" | "comfy" | "dense", "cozy" | "comfy" | "dense">;
    viewMode: import("vue").Ref<import("..").ViewMode, import("..").ViewMode>;
    reducedMotion: import("vue").Ref<import("..").MotionPref, import("..").MotionPref>;
    autoplay: import("vue").Ref<boolean, boolean>;
    defaultVolume: import("vue").Ref<number, number>;
    defaultQuality: import("vue").Ref<string, string>;
    defaultSubtitleLang: import("vue").Ref<string | null, string | null>;
    defaultAudioLang: import("vue").Ref<string | null, string | null>;
    subtitlePreferenceSet: import("vue").Ref<boolean, boolean>;
    captionStyle: import("vue").Ref<{
        size: import("..").CaptionSize;
        textColor: string;
        background: import("..").CaptionBackground;
        edge: import("..").CaptionEdge;
    }, import("..").CaptionStyle | {
        size: import("..").CaptionSize;
        textColor: string;
        background: import("..").CaptionBackground;
        edge: import("..").CaptionEdge;
    }>;
    atmosphere: import("vue").Ref<boolean, boolean>;
    tv: import("vue").Ref<boolean, boolean>;
    filterPresets: import("vue").Ref<{
        id: string;
        name: string;
        query: Record<string, string | string[]>;
    }[], import("..").FilterPreset[] | {
        id: string;
        name: string;
        query: Record<string, string | string[]>;
    }[]>;
    showMarkerTimeline: import("vue").Ref<boolean, boolean>;
    crossfadeDuration: import("vue").Ref<number, number>;
    crossfadeFadeIn: import("vue").Ref<number, number>;
    crossfadeFadeOut: import("vue").Ref<number, number>;
    gaplessEnabled: import("vue").Ref<boolean, boolean>;
    preferredAudioQuality: import("vue").Ref<import("../components/player/quality").AudioQualityTier, import("../components/player/quality").AudioQualityTier>;
    subtitleOffsetSeconds: import("vue").Ref<number, number>;
    audioOffsetSeconds: import("vue").Ref<number, number>;
    loudnessNormalization: import("vue").Ref<boolean, boolean>;
    screensaver: import("vue").Ref<boolean, boolean>;
    screensaverDelaySeconds: import("vue").Ref<number, number>;
    systemReduced: import("vue").Ref<boolean, boolean>;
    effectiveReducedMotion: import("vue").ComputedRef<boolean>;
    snapshot: () => Preferences;
    audioQualityMinAutoBitrate: () => number;
    saveFilterPreset: (name: string, query: Record<string, string | string[]>) => import("..").FilterPreset;
    removeFilterPreset: (id: string) => void;
    reset: () => void;
}, "effectiveReducedMotion">, Pick<{
    theme: import("vue").Ref<string, string>;
    accent: import("vue").Ref<string | null, string | null>;
    density: import("vue").Ref<import("..").Density, import("..").Density>;
    cardSize: import("vue").Ref<number, number>;
    gridDensity: import("vue").Ref<"cozy" | "comfy" | "dense", "cozy" | "comfy" | "dense">;
    viewMode: import("vue").Ref<import("..").ViewMode, import("..").ViewMode>;
    reducedMotion: import("vue").Ref<import("..").MotionPref, import("..").MotionPref>;
    autoplay: import("vue").Ref<boolean, boolean>;
    defaultVolume: import("vue").Ref<number, number>;
    defaultQuality: import("vue").Ref<string, string>;
    defaultSubtitleLang: import("vue").Ref<string | null, string | null>;
    defaultAudioLang: import("vue").Ref<string | null, string | null>;
    subtitlePreferenceSet: import("vue").Ref<boolean, boolean>;
    captionStyle: import("vue").Ref<{
        size: import("..").CaptionSize;
        textColor: string;
        background: import("..").CaptionBackground;
        edge: import("..").CaptionEdge;
    }, import("..").CaptionStyle | {
        size: import("..").CaptionSize;
        textColor: string;
        background: import("..").CaptionBackground;
        edge: import("..").CaptionEdge;
    }>;
    atmosphere: import("vue").Ref<boolean, boolean>;
    tv: import("vue").Ref<boolean, boolean>;
    filterPresets: import("vue").Ref<{
        id: string;
        name: string;
        query: Record<string, string | string[]>;
    }[], import("..").FilterPreset[] | {
        id: string;
        name: string;
        query: Record<string, string | string[]>;
    }[]>;
    showMarkerTimeline: import("vue").Ref<boolean, boolean>;
    crossfadeDuration: import("vue").Ref<number, number>;
    crossfadeFadeIn: import("vue").Ref<number, number>;
    crossfadeFadeOut: import("vue").Ref<number, number>;
    gaplessEnabled: import("vue").Ref<boolean, boolean>;
    preferredAudioQuality: import("vue").Ref<import("../components/player/quality").AudioQualityTier, import("../components/player/quality").AudioQualityTier>;
    subtitleOffsetSeconds: import("vue").Ref<number, number>;
    audioOffsetSeconds: import("vue").Ref<number, number>;
    loudnessNormalization: import("vue").Ref<boolean, boolean>;
    screensaver: import("vue").Ref<boolean, boolean>;
    screensaverDelaySeconds: import("vue").Ref<number, number>;
    systemReduced: import("vue").Ref<boolean, boolean>;
    effectiveReducedMotion: import("vue").ComputedRef<boolean>;
    snapshot: () => Preferences;
    audioQualityMinAutoBitrate: () => number;
    saveFilterPreset: (name: string, query: Record<string, string | string[]>) => import("..").FilterPreset;
    removeFilterPreset: (id: string) => void;
    reset: () => void;
}, "reset" | "snapshot" | "audioQualityMinAutoBitrate" | "saveFilterPreset" | "removeFilterPreset">>;
