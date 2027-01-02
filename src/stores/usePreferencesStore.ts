/**
 * Pinia preferences store — theme, density, motion, view mode, filter presets and captions.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { ref, computed, onScopeDispose, watch } from 'vue';
import { isSafeThemeTokenValue } from '../composables/themeTokens';
import { minAutoBitrateForAudioQuality, type AudioQualityTier } from '../components/player/quality';

/**
 * The id of the active theme.
 *
 * **Deliberately `string`, not a closed union** (S86). It used to be
 * `'nocturne' | 'daylight' | 'midnight'`, which made the three themes the SPA
 * ships the only themes that could ever exist: a theme registered by a server
 * plugin (`GET /api/v1/themes`) has an id nobody can enumerate at SPA build
 * time, and assigning it here was a compile error. Widening is what lets a
 * plugin theme be *selected* at all.
 *
 * The three shipped ids are still first-class — see `BUILT_IN_THEME_IDS` in
 * `composables/themeTokens`, which is the runtime membership test (`data-theme`
 * alone renders those; anything else additionally needs a token map applied).
 * The safety that the union used to provide has NOT been dropped, it has moved
 * to where it can actually cover server data: an unknown id is validated
 * against the same slug pattern the server uses, and its tokens against the
 * same allowlist + value grammar, before either reaches the DOM.
 *
 * Same tolerance as `viewMode`/`defaultQuality` on hydration: a persisted id
 * for a theme that has since been uninstalled hydrates verbatim and degrades to
 * the built-in default at apply time (`resolveThemeBase`), rather than being
 * silently rewritten.
 */
export type ThemeName = string;
export type Density = 'comfortable' | 'compact';
export type MotionPref = 'auto' | 'on' | 'off';
/** How a library/section renders its items (S67). ALL FOUR now have real
 *  renderers, wired through `MediaGrid`'s `#card` slot: 'grid' (poster grid),
 *  'list' (S68 `MediaListRow`), 'backdrop' (S69 `MediaBackdropRow`) and 'table'
 *  (S70 `MediaTableRow`). Union MEMBERSHIP is deliberately not enforced on read
 *  (since S-ui-shell-11 hydration is a type gate: a stale/out-of-union persisted
 *  STRING still hydrates verbatim, only non-string values are dropped to the
 *  default) — `LibraryPage`'s unconditional `v-else` renders an out-of-union
 *  string as the poster grid rather than dropping it. */
export type ViewMode = 'grid' | 'list' | 'backdrop' | 'table';

/** A saved Browse filter set — `query` is the `useMediaStore.toQuery()` shape. */
export interface FilterPreset {
  id: string;
  name: string;
  query: Record<string, string | string[]>;
}

/** Relative caption text size. */
export type CaptionSize = 'sm' | 'md' | 'lg' | 'xl';
/** Caption background box treatment. */
export type CaptionBackground = 'none' | 'semi' | 'solid';
/** Caption text-edge legibility treatment. */
export type CaptionEdge = 'none' | 'drop-shadow' | 'outline' | 'raised';

/** Persisted caption/subtitle appearance (R3.5). The active track itself lives in
 *  `defaultSubtitleLang` (default) / `usePlayerStore.subtitleLang` (session). */
export interface CaptionStyle {
  size: CaptionSize;
  /** Text fill — a hex color. */
  textColor: string;
  background: CaptionBackground;
  edge: CaptionEdge;
}

/** Cinematic default: white text, no box, soft drop-shadow (legible + clean). */
export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  size: 'md',
  textColor: '#ffffff',
  background: 'none',
  edge: 'drop-shadow',
};

/** Closed vocabularies for the caption enum fields — the mirror image of the
 *  option lists in `player/captions.ts` (S-ui-once-21). Membership here is the
 *  hydration gate; kept local (not derived from the option arrays) so the
 *  store does not import the component module. */
const CAPTION_SIZE_VALUES: readonly string[] = ['sm', 'md', 'lg', 'xl'];
const CAPTION_BACKGROUND_VALUES: readonly string[] = ['none', 'semi', 'solid'];
const CAPTION_EDGE_VALUES: readonly string[] = ['none', 'drop-shadow', 'outline', 'raised'];

/**
 * Normalize a persisted `captionStyle` value (S-ui-once-21, finding
 * phlix-ui-once-031).
 *
 * Hydration used to spread the parsed blob verbatim, so a hostile — or
 * simply future-shaped — `captionStyle.textColor` reached CSS as the
 * `--cap-color` custom property UNVALIDATED, contradicting the theming
 * family's own hostility model (`themeTokens.ts` re-checks every token on
 * BOTH read and apply). Each field now passes its own gate: the three enum
 * fields by closed-vocabulary membership, the color by the token value
 * grammar (`isSafeThemeTokenValue` — hex / rgb()/hsl() numeric functions /
 * bare number / px length / transparent|currentColor, full-anchored, so
 * `url(…)`,
 * embedded `;`/`}`, newlines and the spellings nobody enumerated all
 * refuse). A field that fails falls back to ITS default arm — valid
 * siblings survive byte-stable (per-field, never whole-object discard) —
 * and a non-object payload (string / number / null / array) hydrates the
 * full default instead of crashing boot or spreading junk keys.
 *
 * Scope note: the finding names the LIVE four-field struct (size /
 * textColor / background / edge). The recommendation's "offset" has no
 * field in the current `CaptionStyle`; the two numeric offset carriers
 * (`subtitleOffsetSeconds` / `audioOffsetSeconds`) are separate prefs whose
 * consumers already clamp at use time — untouched here, per the documented
 * verbatim-hydration tolerance those readers rely on.
 */
function normalizeCaptionStyle(raw: unknown): CaptionStyle {
  const style: CaptionStyle = { ...DEFAULT_CAPTION_STYLE };
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return style;
  const src = raw as Partial<Record<keyof CaptionStyle, unknown>>;
  if (typeof src.size === 'string' && CAPTION_SIZE_VALUES.includes(src.size)) {
    style.size = src.size as CaptionSize;
  }
  const color = typeof src.textColor === 'string' ? src.textColor.trim() : '';
  if (color !== '' && isSafeThemeTokenValue(color)) {
    style.textColor = color;
  }
  if (typeof src.background === 'string' && CAPTION_BACKGROUND_VALUES.includes(src.background)) {
    style.background = src.background as CaptionBackground;
  }
  if (typeof src.edge === 'string' && CAPTION_EDGE_VALUES.includes(src.edge)) {
    style.edge = src.edge as CaptionEdge;
  }
  return style;
}

export interface Preferences {
  theme: ThemeName;
  /** null = use the theme's default amber accent; otherwise a hex override. */
  accent: string | null;
  density: Density;
  /** poster card size in px (grid min column width). */
  cardSize: number;
  /** grid density hint — cozy = larger cards, dense = more columns. */
  gridDensity: 'cozy' | 'comfy' | 'dense';
  /** Which renderer a library/section uses (S67); 'grid' is the poster grid.
   *  Hydration is a type gate (S-ui-shell-11): a persisted non-string is dropped
   *  to the 'grid' default, but an out-of-union string (a removed/renamed mode)
   *  still hydrates verbatim — same tolerance as `density`/`defaultQuality` —
   *  which leaves the FilterBar toggle with no pressed
   *  button until the user clicks one (that click self-heals and re-persists).
   *  Accepted deliberately, so every renderer host MUST keep an unconditional
   *  (`v-else`) grid branch — that fallback is load-bearing for S68-S70, not
   *  decoration: it is the only thing that renders items for an out-of-union
   *  value. Add a sanitizer here if that ever stops being true. */
  viewMode: ViewMode;
  reducedMotion: MotionPref;
  autoplay: boolean;
  defaultVolume: number; // 0–1
  // 'auto' or a RenditionId rung: 'auto' | '2160p' | '1440p' | '1080p' | '720p' | '480p' | '360p' | '240p' | 'original'.
  // Kept as `string` (not a union) — an unknown/stale value safely falls back to Auto (see
  // quality.ts's levelIndexForQuality), so this store's type doesn't need to widen per new rung.
  defaultQuality: string;
  defaultSubtitleLang: string | null;
  /** Preferred audio language (BCP-47, e.g. 'en', 'es-ES'); null = no preference. */
  defaultAudioLang: string | null;
  /** True once the user has explicitly chosen a caption state (a language, or
   *  "Off") via the CaptionsMenu or the Settings default-subtitle dropdown.
   *  Distinguishes an explicit "Off" (`defaultSubtitleLang === null` + this
   *  `true`) from the initial no-preference state (`null` + this `false`), so the
   *  player only adopts a server `default:true` track when the user has NOT
   *  chosen. Persisted (so an explicit Off carries across episodes/sessions). */
  subtitlePreferenceSet: boolean;
  /** Persisted caption appearance (R3.5). */
  captionStyle: CaptionStyle;
  atmosphere: boolean;
  /** TV mode — a device/mode flag (orthogonal to theme + density). When true the
   *  app applies 10-foot sizing + a visible focus ring (`[data-tv]` on <html>).
   *  Composes with any theme; default false. */
  tv: boolean;
  /** Saved Browse filter presets. */
  filterPresets: FilterPreset[];
  /** Whether to show the marker timeline bar (chapter/ad markers) in the player. */
  showMarkerTimeline: boolean;
  /** Crossfade duration in seconds (0 = disabled). */
  crossfadeDuration: number;
  /** Crossfade fade-in fraction (0–1). */
  crossfadeFadeIn: number;
  /** Crossfade fade-out fraction (0–1). */
  crossfadeFadeOut: number;
  /** Enable gapless playback. */
  gaplessEnabled: boolean;
  /** Preferred audio quality tier. S-ui-once-15 (finding phlix-ui-once-019):
   *  read at every hls.js attach to floor the rungs ABR may auto-select —
   *  see `minAutoBitrateForAudioQuality` in `components/player/quality` for
   *  the honest ladder semantics. */
  preferredAudioQuality: AudioQualityTier;
  /** Subtitle render delay in seconds (S-ui-once-16): positive = captions paint
   *  later than the audio. The persisted carrier for the player store's session
   *  mirror; readers normalize (clamp ±10 s, 0.1 s quantize) because the read gate
   *  is type-only — a stored finite number hydrates untouched, like every other
   *  numeric preference. */
  subtitleOffsetSeconds: number;
  /** Audio-track delay in seconds (S-ui-once-16). Captions are custom-painted, so
   *  the menu applies this as a paired compensation delta to the overlay; hosts
   *  with a real audio graph (MediaSource/element pairs) can delay audio directly
   *  from this channel. */
  audioOffsetSeconds: number;
  /** Loudness normalization (S-ui-once-40, finding phlix-ui-once-049). The
   *  server-side `loudnorm` BS.1771 pass exists only as an OPERATOR global
   *  config (`config/ffmpeg.php` → `loudness.enabled`) and has no per-request
   *  wire field yet — the step's gate forbids shipping a toggle the server
   *  would ignore (the once-019 dead-control class), so this carrier drives the
   *  client `DynamicsCompressorNode` stopgap the step records as the
   *  alternative (see `composables/useLoudnessNormalization`, whose header
   *  carries the full disclosure). Default OFF: an opt-in leveler, never a
   *  silent change to everyone's audio. */
  loudnessNormalization: boolean;
  /** Idle screensaver opt-in (phlix-ui__once::S-once-046, finding
   *  phlix-ui-once-073). Default OFF for the same reason as
   *  `loudnessNormalization`: a screen that takes itself over unasked is the
   *  worst thing a shared TV can do, so this never appears for a user who did
   *  not turn it on. A host can also block it outright with
   *  `PhlixAppConfig.features.screensaver === false` (shared-kiosk
   *  deployments) — see `screensaverHostEnabled` in
   *  `components/screensaver/idle`, which ANDs with this carrier. */
  screensaver: boolean;
  /** Idle window before the takeover, in SECONDS (S-once-046). Hydrated by the
   *  generic finite-number arm of `sanitizeStoredPreferences` — a TYPE gate, not
   *  a value policy, like `subtitleOffsetSeconds` above — so the clamp is the
   *  CONSUMER's job: `clampScreensaverDelay` bounds it to 15 s … 2 h at the
   *  poll, and the settings slider keeps the user inside that band by
   *  construction. Default 300 s (five minutes). */
  screensaverDelaySeconds: number;
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'nocturne',
  accent: null,
  density: 'comfortable',
  cardSize: 200,
  gridDensity: 'comfy',
  viewMode: 'grid',
  reducedMotion: 'auto',
  autoplay: true,
  defaultVolume: 1,
  defaultQuality: 'auto',
  defaultSubtitleLang: null,
  defaultAudioLang: null,
  subtitlePreferenceSet: false,
  captionStyle: { ...DEFAULT_CAPTION_STYLE },
  atmosphere: true,
  tv: false,
  filterPresets: [],
  showMarkerTimeline: true,
  crossfadeDuration: 0,
  crossfadeFadeIn: 0.5,
  crossfadeFadeOut: 0.5,
  gaplessEnabled: true,
  preferredAudioQuality: 'high',
  subtitleOffsetSeconds: 0,
  audioOffsetSeconds: 0,
  loudnessNormalization: false,
  screensaver: false,
  screensaverDelaySeconds: 300,
};

/** True for a plain object payload (not null, not an array). */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * UUID string, best-available randomness: crypto.randomUUID (secure contexts)
 * → crypto.getRandomValues hand-rolled v4 → Math.random hex groups. The last
 * arm exists for plaintext-http TV shells where the WebCrypto getters are
 * restricted; a collision among a handful of device-local presets is
 * astronomically unlikely either way.
 */
function randomUuid(): string {
  const cryptoApi = (globalThis as { crypto?: Crypto }).crypto;
  if (typeof cryptoApi?.randomUUID === 'function') return cryptoApi.randomUUID();
  if (typeof cryptoApi?.getRandomValues === 'function') {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  const group = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${group()}${group()}-${group()}-${group()}-${group()}-${group()}${group()}${group()}`;
}

/**
 * Fresh id for a new filter preset (S-ui-shell-11, finding phlix-ui-shell-021).
 *
 * The id used to be derived from the NAME by ASCII-folding, so distinct
 * non-ASCII labels ('Жарке' / 'Æði') both folded to 'preset' and silently
 * overwrote each other on save. Ids are now random and the name is purely a
 * label; overwrite-by-name remains as a deliberate save-time lookup on the
 * exact trimmed name, never as an id collision.
 */
function makeNewPresetId(): string {
  return `preset-${randomUuid()}`;
}

/**
 * Sanitize a persisted `filterPresets` value (S-ui-shell-11, finding
 * phlix-ui-shell-018). A non-array hydrates as `[]` (a bare `42` previously
 * rode through and died in the settings render's `.map()`); every entry must
 * be a plain object with a string `name` or it is dropped; an entry with no
 * usable id (pre-UUID legacy rows, or a hostile one) is minted a fresh one;
 * duplicate ids — the wreck the old name-fold used to mint — collapse to
 * their FIRST occurrence on read (no migration write). `query` keeps only
 * the parameter shapes `toQuery()` produces (string / array-of-strings);
 * junk params are dropped field-by-field.
 */
function normalizeFilterPresets(raw: unknown): FilterPreset[] {
  if (!Array.isArray(raw)) return [];
  const presets: FilterPreset[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (!isPlainObject(entry) || typeof entry.name !== 'string') continue;
    const id = typeof entry.id === 'string' && entry.id !== '' ? entry.id : makeNewPresetId();
    if (seen.has(id)) continue;
    seen.add(id);
    const query: Record<string, string | string[]> = {};
    if (isPlainObject(entry.query)) {
      for (const [key, value] of Object.entries(entry.query)) {
        if (typeof value === 'string') query[key] = value;
        else if (Array.isArray(value) && value.every((v) => typeof v === 'string')) query[key] = [...value];
      }
    }
    presets.push({ id, name: entry.name, query });
  }
  return presets;
}

const STORAGE_KEY = 'phlix.prefs';

function systemPrefersReduced(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** OS light-preference signal (S-shell-050, finding phlix-ui-shell-062) —
 *  same defensive shape as `systemPrefersReduced`: SSR-safe, and a shell
 *  without `matchMedia` reads "no preference" (the dark literal). */
function systemPrefersLight(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  );
}

/**
 * TV-HOST channel — one arm of `tvModeActive()`, never the whole signal.
 * (phlix-ui-player-032; demoted from sole authority by S-shell-025.)
 * Shells that render on a TV pass `PhlixAppConfig.defaultTv: true` to
 * createPhlixApp (the Tizen widget does), and createPhlixApp mirrors its merged
 * config onto `window.__PHLIX__` before any store constructs — that mirror is
 * what publishes the signal here. Read defensively; a missing/partial global
 * simply means "not a declared TV".
 *
 * Why it cannot answer "is this a TV?" on its own: it is a value the HOST
 * passes, so it is true for exactly the embedders that bother to pass it. A
 * browser on a TV set never does — that viewer's TV mode is the `tv` preference
 * below. Asking this channel alone is the bug ui-shell-027 recorded.
 */
function tvHostDeclared(): boolean {
  if (typeof window === 'undefined') return false;
  const cfg = (window as unknown as { __PHLIX__?: { defaultTv?: unknown } }).__PHLIX__;
  return cfg?.defaultTv === true;
}

/**
 * The persisted TV-mode preference — the exact value `applyToRoot` turns into
 * the `[data-tv]` attribute (src/composables/useTheme.ts:87). Read straight off
 * the storage seam rather than through `readStoredPreferences()`, because that
 * function's env layer calls `defaultAtmosphere()`, which calls
 * `tvModeActive()`, which would call back into it: an infinite recursion. No
 * policy is re-implemented here — the boolean type test is the same arm
 * `sanitizeStoredPreferences` applies to this key, and a value failing it is
 * exactly what `applyToRoot` would never receive as truthy.
 */
function tvModeStored(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return false;
    const parsed: unknown = JSON.parse(raw);
    return isPlainObject(parsed) && parsed.tv === true;
  } catch {
    // Unreadable storage holds no preference. `hasStoredPreferences()` treats a
    // malformed-but-present blob as a choice, so a JSON failure here can only
    // ever suppress the host channel's FIRST-RUN default — never a stored true.
    return false;
  }
}

/**
 * THE TV signal (phlix-ui-shell-027 / S-shell-025) — "is this session on a TV?"
 * as the atmosphere default must answer it.
 *
 * The bug this closes: the store used to ask `tvHostDeclared()` ALONE. That
 * channel is a value the HOST passes, so it is true only for the embedders that
 * bother to pass it (the Tizen widget). A browser on a TV set never passes it —
 * that viewer's TV mode is the `tv` preference they toggle in Settings, which
 * is what stamps `[data-tv]` and arms every 10-foot token. So a browser-on-TV
 * booted the GPU-heavy ambient canvas ON while already paying for the TV ramp,
 * and kept doing so on every reload, since the preference persists.
 *
 * The answer is the UNION of the two channels, which makes it a SUPERSET of the
 * signal that stamps `[data-tv]`: the attribute is on whenever this is true.
 *   - `tvModeStored()` — the persisted mode, i.e. what `applyToRoot` reads
 *     (createPhlixApp calls it "the SSOT for tv mode active at boot");
 *   - `tvHostDeclared()` — the device channel player-032 added and pinned
 *     (phlix-ui-player-032 r1 M-1, createPhlixApp.test.ts:1776). It is kept, not
 *     replaced: a Tizen widget whose blob predates the `tv` key has `[data-tv]`
 *     OFF (applyStoredThemeEarly seeds `defaultTv` under its `firstTime` gate
 *     only), but it is still running on TV silicon, which is the reason
 *     player-032 turned the glow off there. Dropping that arm would have
 *     reddened `usePreferencesStore.test.ts` "a persisted blob without the key
 *     hydrates the environment default" — an existing pin this step must not
 *     bargain away, since it protects a real TV host rather than the one the
 *     finding names.
 */
function tvModeActive(): boolean {
  return tvModeStored() || tvHostDeclared();
}

/**
 * Conservative atmosphere default (phlix-ui-player-032): the ambient glow is
 * OFF by default on TV hosts and on OSes that prefer reduced motion, ON
 * everywhere else. This is only the DEFAULT — an explicit user choice is
 * persisted and always wins (stored keys spread after the env base).
 *
 * phlix-ui-shell-027 / S-shell-025: the TV arm moved from `tvHostDeclared()` to
 * `tvModeActive()`, i.e. from "the host declared a TV" to "this session IS a
 * TV", which is the question `[data-tv]` answers.
 */
function defaultAtmosphere(): boolean {
  return !(systemPrefersReduced() || tvModeActive());
}

/**
 * Theme default seeded from the OS light/dark preference (S-shell-050,
 * finding phlix-ui-shell-062). Boot used to be dark-only: with no stored
 * pref, a user whose OS declares `prefers-color-scheme: light` still landed
 * on 'nocturne' with no automatic path out. Only the DEFAULT is seeded —
 * 'daylight' (the built-in light base, see `resolveThemeBase`) on a
 * light-declaring host, the literal otherwise. An explicit stored theme
 * always wins: stored keys spread AFTER this base in
 * `readStoredPreferences`, and a blob that predates the change (no `theme`
 * key) hydrates the seed, exactly like the atmosphere env default below.
 */
function defaultTheme(): ThemeName {
  return systemPrefersLight() ? 'daylight' : DEFAULT_PREFERENCES.theme;
}

/**
 * Environment-aware base for hydration (phlix-ui-player-032; theme arm added
 * by S-shell-050). The literal DEFAULT_PREFERENCES keeps `atmosphere: true`
 * and `theme: 'nocturne'` (the no-environment base); this layer flips the
 * atmosphere default to OFF on conservative hosts (TV shells,
 * prefers-reduced-motion OSes) and seeds the theme default from
 * `prefers-color-scheme`. Stored keys are spread AFTER this base, so any
 * explicit user choice — and any persisted value at all — always wins.
 */
function envBasePreferences(): Preferences {
  return { ...DEFAULT_PREFERENCES, atmosphere: defaultAtmosphere(), theme: defaultTheme() };
}

/**
 * Per-field type gate over a persisted blob (S-ui-shell-11, finding
 * phlix-ui-shell-018). `readStoredPreferences` used to spread the parsed JSON
 * over the defaults with NO validation, so `defaultVolume: '11'` became a NaN
 * through the numeric consumers, a non-array `filterPresets` crashed the
 * settings render, and unknown keys rode along in the hydrated object that every
 * consumer receives.
 * The SHAPE of `base` (a complete `Preferences`) is the whole schema: a key is
 * adopted only when its stored value matches the default's type — string and
 * boolean exact, number finite, a field whose default is `null` (the nullable
 * language/accent carriers) accepts string or null, and the two structured
 * fields run their own normalizers. Passing values are NOT rewritten:
 * out-of-union strings (`viewMode: 'carousel'`) and odd-but-finite numbers
 * hydrate verbatim on purpose, because the existing read-tolerance docblocks
 * (the `v-else` grid law, player-side offset clamps) rely on this being a
 * TYPE gate, not a value policy. Unknown keys are dropped.
 */
function sanitizeStoredPreferences(raw: unknown, base: Preferences): Partial<Preferences> {
  if (!isPlainObject(raw)) return {};
  const clean: Record<string, unknown> = {};
  for (const key of Object.keys(base) as (keyof Preferences)[]) {
    const value = raw[key];
    if (value === undefined) continue;
    const def = base[key];
    if (def === null) {
      if (typeof value === 'string' || value === null) clean[key] = value;
      continue;
    }
    switch (typeof def) {
      case 'string':
        if (typeof value === 'string') clean[key] = value;
        continue;
      case 'number':
        if (typeof value === 'number' && Number.isFinite(value)) clean[key] = value;
        continue;
      case 'boolean':
        if (typeof value === 'boolean') clean[key] = value;
        continue;
      default:
        break;
    }
    if (key === 'captionStyle') clean[key] = normalizeCaptionStyle(value);
    else if (key === 'filterPresets') clean[key] = normalizeFilterPresets(value);
  }
  return clean as Partial<Preferences>;
}

/** Read persisted prefs synchronously (used both by the store and the early
 *  pre-mount theme bootstrap to avoid a flash). Safe on SSR / bad JSON. */
export function readStoredPreferences(): Preferences {
  const base = envBasePreferences();
  if (typeof localStorage === 'undefined') return base;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    // S-ui-shell-11: every stored key passes the type gate above before merging;
    // captionStyle/filterPresets additionally run their normalizers (S-ui-once-21
    // hostility law, kept). `base`'s own captionStyle never needs a re-check —
    // the env layer only rebuilds defaults, never a stored value.
    return { ...base, ...sanitizeStoredPreferences(JSON.parse(raw), base) };
  } catch {
    return base;
  }
}

/** True when the user has an explicit persisted preferences blob (so an app's
 *  `defaultTheme` should NOT override their choice). SSR-safe. */
export function hasStoredPreferences(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

/**
 * usePreferencesStore (R1.1) — user-facing appearance + playback prefs, persisted
 * to localStorage ('phlix.prefs'). The useTheme() composable reflects these onto
 * <html> live. `effectiveReducedMotion` resolves the 'auto' setting against the OS.
 */
export const usePreferencesStore = defineStore('phlix-prefs', () => {
  const initial = readStoredPreferences();

  const theme = ref<ThemeName>(initial.theme);
  const accent = ref<string | null>(initial.accent);
  const density = ref<Density>(initial.density);
  const cardSize = ref<number>(initial.cardSize);
  const gridDensity = ref<Preferences['gridDensity']>(initial.gridDensity);
  const viewMode = ref<ViewMode>(initial.viewMode);
  const reducedMotion = ref<MotionPref>(initial.reducedMotion);
  const autoplay = ref<boolean>(initial.autoplay);
  const defaultVolume = ref<number>(initial.defaultVolume);
  const defaultQuality = ref<string>(initial.defaultQuality);
  const defaultSubtitleLang = ref<string | null>(initial.defaultSubtitleLang);
  const defaultAudioLang = ref<string | null>(initial.defaultAudioLang);
  const subtitlePreferenceSet = ref<boolean>(initial.subtitlePreferenceSet);
  // Copy so the shared DEFAULT_CAPTION_STYLE object is never mutated through
  // the ref. (Since S-ui-once-21 `readStoredPreferences` already hands back a
  // fully-normalized CaptionStyle, so the merge-over-defaults law it encodes
  // — valid partials keep their keys, hostile fields fall back per field —
  // holds at both layers.)
  const captionStyle = ref<CaptionStyle>({ ...DEFAULT_CAPTION_STYLE, ...initial.captionStyle });
  const atmosphere = ref<boolean>(initial.atmosphere);
  const tv = ref<boolean>(initial.tv);
  // Copy so the shared DEFAULT_PREFERENCES.filterPresets array is never mutated.
  const filterPresets = ref<FilterPreset[]>(initial.filterPresets ? [...initial.filterPresets] : []);
  const showMarkerTimeline = ref<boolean>(initial.showMarkerTimeline);
  const crossfadeDuration = ref<number>(initial.crossfadeDuration);
  const crossfadeFadeIn = ref<number>(initial.crossfadeFadeIn);
  const crossfadeFadeOut = ref<number>(initial.crossfadeFadeOut);
  const gaplessEnabled = ref<boolean>(initial.gaplessEnabled);
  const preferredAudioQuality = ref<Preferences['preferredAudioQuality']>(initial.preferredAudioQuality);
  // Verbatim-hydrated like every other carrier (the stored blob is trusted data);
  // consumption normalizes through the player store's parse channel.
  const subtitleOffsetSeconds = ref<number>(initial.subtitleOffsetSeconds);
  const audioOffsetSeconds = ref<number>(initial.audioOffsetSeconds);
  const loudnessNormalization = ref<boolean>(initial.loudnessNormalization);
  // S-once-046: the idle takeover is opt-in, so the boolean hydrates through the
  // generic boolean arm and the delay through the generic finite-number arm of
  // `sanitizeStoredPreferences` — no new normalizer. The delay's VALUE bounds are
  // the consumer's (`clampScreensaverDelay`), per the type-gate law above.
  const screensaver = ref<boolean>(initial.screensaver);
  const screensaverDelaySeconds = ref<number>(initial.screensaverDelaySeconds);

  const systemReduced = ref(systemPrefersReduced());
  // S-ui-shell-11 (finding phlix-ui-shell-031): the change listener used to be an
  // anonymous closure that stayed on the MediaQueryList forever — every disposed
  // scope (test isolation) and every HMR swap left another one writing a dead
  // store's `systemReduced`. Named now so `onScopeDispose` can remove it below.
  let reducedMotionMq: MediaQueryList | null = null;
  const onSystemReducedChange = (event: MediaQueryListEvent) => {
    systemReduced.value = event.matches;
  };
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionMq.addEventListener?.('change', onSystemReducedChange);
  }

  const effectiveReducedMotion = computed(() =>
    reducedMotion.value === 'on' ? true : reducedMotion.value === 'off' ? false : systemReduced.value,
  );

  function snapshot(): Preferences {
    return {
      theme: theme.value,
      accent: accent.value,
      density: density.value,
      cardSize: cardSize.value,
      gridDensity: gridDensity.value,
      viewMode: viewMode.value,
      reducedMotion: reducedMotion.value,
      autoplay: autoplay.value,
      defaultVolume: defaultVolume.value,
      defaultQuality: defaultQuality.value,
      defaultSubtitleLang: defaultSubtitleLang.value,
      defaultAudioLang: defaultAudioLang.value,
      subtitlePreferenceSet: subtitlePreferenceSet.value,
      captionStyle: captionStyle.value,
      atmosphere: atmosphere.value,
      tv: tv.value,
      filterPresets: filterPresets.value,
      showMarkerTimeline: showMarkerTimeline.value,
      crossfadeDuration: crossfadeDuration.value,
      crossfadeFadeIn: crossfadeFadeIn.value,
      crossfadeFadeOut: crossfadeFadeOut.value,
      gaplessEnabled: gaplessEnabled.value,
      preferredAudioQuality: preferredAudioQuality.value,
      subtitleOffsetSeconds: subtitleOffsetSeconds.value,
      audioOffsetSeconds: audioOffsetSeconds.value,
      loudnessNormalization: loudnessNormalization.value,
      screensaver: screensaver.value,
      screensaverDelaySeconds: screensaverDelaySeconds.value,
    };
  }

  /**
   * Save the current filters as a named preset. The overwrite-by-name law is
   * kept (re-saving a label replaces that row in place, id preserved), but the
   * row's id is now minted ONCE at creation (S-ui-shell-11, finding
   * phlix-ui-shell-021): the old name-fold derived the id, so two labels that
   * folded alike (any pair of distinct non-ASCII names) silently overwrote each
   * other. With random ids only an exact trimmed-name match overwrites, and
   * case/fold-distinct labels now correctly coexist as separate presets.
   */
  function saveFilterPreset(name: string, query: Record<string, string | string[]>): FilterPreset {
    const label = name.trim();
    const i = filterPresets.value.findIndex((p) => p.name === label);
    const preset: FilterPreset = { id: i >= 0 ? filterPresets.value[i].id : makeNewPresetId(), name: label, query };
    if (i >= 0) filterPresets.value.splice(i, 1, preset);
    else filterPresets.value.push(preset);
    return preset;
  }
  function removeFilterPreset(id: string): void {
    filterPresets.value = filterPresets.value.filter((p) => p.id !== id);
  }

  // Debounced persist — 250 ms trailing prevents hammering localStorage on
  // rapid slider drags. flush() forces an immediate write (used on pagehide).
  let persistTimer: ReturnType<typeof setTimeout> | null = null;
  function flushPersist() {
    if (persistTimer !== null) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    const val = snapshot();
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
    } catch {
      /* quota / private mode — ignore */
    }
  }
  const debouncedPersist = (val: Preferences) => {
    if (persistTimer !== null) clearTimeout(persistTimer);
    persistTimer = setTimeout(() => {
      persistTimer = null;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
      } catch {
        /* quota / private mode — ignore */
      }
    }, 250);
  };
  watch(snapshot, debouncedPersist, { deep: true });

  // Flush immediately when the page is being discarded (mobile tab close, etc.).
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flushPersist);
  }

  /**
   * Tear down everything that outlives the store's effect scope.
   *
   * In the app this fires only on teardown/HMR (the store is a singleton that
   * lives as long as the page), but it is load-bearing for TEST ISOLATION, and
   * that is the reason it exists. `watch(snapshot, …)` above is owned by the
   * store's scope, so `disposePinia()` / `store.$dispose()` stops it — but neither
   * of those can reach these three, and a suite that replaces its pinia between
   * tests leaks them:
   *   - a PENDING 250 ms debounce timer still fires afterwards and writes the OLD
   *     store's snapshot into `localStorage`, landing in whichever test happens to
   *     be running at that moment (`vi.useRealTimers()` discards fake timers, not
   *     a real one already scheduled). That late flush is a genuine cross-test
   *     flake: a test asserting the blob is absent, or asserting a value it just
   *     wrote, sees the stale write instead;
   *   - every discarded store leaves a `pagehide` listener on `window`, so one
   *     dispatched `pagehide` makes N stale stores all write their own snapshots
   *     and the winner is registration order;
   *   - every discarded store leaves a `change` listener on the
   *     `(prefers-reduced-motion: reduce)` MediaQueryList (S-ui-shell-11, finding
   *     phlix-ui-shell-031), each one still writing its dead store's `systemReduced`.
   * Clearing the timer here also means a disposed store can never write again.
   */
  onScopeDispose(() => {
    if (persistTimer !== null) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', flushPersist);
    }
    if (reducedMotionMq) {
      reducedMotionMq.removeEventListener?.('change', onSystemReducedChange);
      reducedMotionMq = null;
    }
  });

  function reset() {
    const d = DEFAULT_PREFERENCES;
    // S-shell-050: like atmosphere below, reset re-derives the *environment*
    // theme default from prefers-color-scheme, not the literal.
    theme.value = defaultTheme();
    accent.value = d.accent;
    density.value = d.density;
    cardSize.value = d.cardSize;
    gridDensity.value = d.gridDensity;
    viewMode.value = d.viewMode;
    reducedMotion.value = d.reducedMotion;
    autoplay.value = d.autoplay;
    defaultVolume.value = d.defaultVolume;
    defaultQuality.value = d.defaultQuality;
    defaultSubtitleLang.value = d.defaultSubtitleLang;
    defaultAudioLang.value = d.defaultAudioLang;
    subtitlePreferenceSet.value = d.subtitlePreferenceSet;
    captionStyle.value = { ...DEFAULT_CAPTION_STYLE };
    // phlix-ui-player-032: reset re-derives the *environment* default for the
    // atmosphere carrier (OFF on TV / reduced-motion hosts), not the literal.
    atmosphere.value = defaultAtmosphere();
    tv.value = d.tv;
    filterPresets.value = [...d.filterPresets];
    showMarkerTimeline.value = d.showMarkerTimeline;
    crossfadeDuration.value = d.crossfadeDuration;
    crossfadeFadeIn.value = d.crossfadeFadeIn;
    crossfadeFadeOut.value = d.crossfadeFadeOut;
    gaplessEnabled.value = d.gaplessEnabled;
    preferredAudioQuality.value = d.preferredAudioQuality;
    subtitleOffsetSeconds.value = d.subtitleOffsetSeconds;
    audioOffsetSeconds.value = d.audioOffsetSeconds;
    loudnessNormalization.value = d.loudnessNormalization;
    screensaver.value = d.screensaver;
    screensaverDelaySeconds.value = d.screensaverDelaySeconds;
  }

  /**
   * The stored audio-quality tier resolved to a bitrate floor (bps) for hls.js
   * `minAutoBitrate` (S-ui-once-15). Consumed by `attachHls` once per session,
   * so a change takes effect on the NEXT playback attach — it does not
   * re-floor a running ABR ladder mid-stream.
   */
  function audioQualityMinAutoBitrate(): number {
    return minAutoBitrateForAudioQuality(preferredAudioQuality.value);
  }

  return {
    theme,
    accent,
    density,
    cardSize,
    gridDensity,
    viewMode,
    reducedMotion,
    autoplay,
    defaultVolume,
    defaultQuality,
    defaultSubtitleLang,
    defaultAudioLang,
    subtitlePreferenceSet,
    captionStyle,
    atmosphere,
    tv,
    filterPresets,
    showMarkerTimeline,
    crossfadeDuration,
    crossfadeFadeIn,
    crossfadeFadeOut,
    gaplessEnabled,
    preferredAudioQuality,
    subtitleOffsetSeconds,
    audioOffsetSeconds,
    loudnessNormalization,
    screensaver,
    screensaverDelaySeconds,
    systemReduced,
    effectiveReducedMotion,
    snapshot,
    audioQualityMinAutoBitrate,
    saveFilterPreset,
    removeFilterPreset,
    reset,
  };
});
