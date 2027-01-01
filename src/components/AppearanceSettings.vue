<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * AppearanceSettings (R4.2) — live, persisted user preferences surfaced from
 * `usePreferencesStore`. Two panels (selected via the `panel` prop, so the
 * SettingsPage can place them in separate tabs):
 *   · appearance — theme gallery (live preview swatches), accent picker, density,
 *                  grid density, card size, atmosphere, reduced motion.
 *   · playback   — autoplay, default volume, default quality, default subtitle
 *                  language, and the R3.5 caption style.
 *
 * Every control writes straight to the store, which persists to localStorage and
 * (via `useTheme` at the app root) reflects theme/accent/density onto <html>
 * instantly — there is no Save button; changes apply live. The THEME additionally
 * gets a debounced server-side save per selection and a once-per-login adoption
 * pull (TW-theme-persist); its two quiet inline disclosures live under the
 * gallery. `appearance` also force-refreshes the catalogue on mount so a theme
 * enabled while this panel sits open appears without a page reload.
 */
import { computed, ref, onBeforeUnmount, onMounted } from 'vue';
import Switch from './ui/Switch.vue';
import Slider from './ui/Slider.vue';
import Select from './ui/Select.vue';
import Button from './ui/Button.vue';
import Icon from './Icon.vue';
import { usePreferencesStore, type ThemeName } from '../stores/usePreferencesStore';
import { useThemesStore } from '../stores/useThemesStore';
import { useThemeSyncStore } from '../stores/useThemeSyncStore';
import { useToastStore } from '../stores/useToastStore';
import { useMessages } from '../composables/useMessages';
import { useApiBase } from '../composables/useApiBase';
import { resolveThemeBase, resolveThemeTokens, type BuiltInThemeId } from '../composables/themeTokens';
import {
  CAPTION_SIZE_OPTIONS,
  CAPTION_COLOR_OPTIONS,
  CAPTION_BACKGROUND_OPTIONS,
  CAPTION_EDGE_OPTIONS,
} from './player/captions';
import type { CaptionSize, CaptionBackground, CaptionEdge } from '../stores/usePreferencesStore';
// phlix-ui__once::S-once-046: the idle-window label for the screensaver slider.
// A unit is not prose, so it rides the same `formatPx`/`formatSecs` class and no
// catalog key — but it lives with the feature's pure core, not re-declared here.
import { formatIdleDelay } from './screensaver/idle';

const props = withDefaults(
  defineProps<{
    panel?: 'appearance' | 'playback';
    /** Subtitle languages discovered from the library/account (BCP-47 codes or
     *  `{ language, label }`). When absent/empty the static fallback list is used. */
    subtitleLanguages?: ReadonlyArray<string | { language: string; label?: string }>;
  }>(),
  { panel: 'appearance', subtitleLanguages: () => [] },
);

const prefs = usePreferencesStore();
const themesStore = useThemesStore();
const themeSync = useThemeSyncStore();
const toasts = useToastStore();
const { t } = useMessages();
const apiBase = useApiBase();

/** One entry of the theme gallery. */
interface ThemeChoice {
  value: ThemeName;
  label: string;
  /** The built-in stylesheet block the swatch previews against. */
  base: BuiltInThemeId;
  /** Custom properties the swatch overrides on top of `base` (empty for a built-in). */
  tokens: Record<string, string>;
}

/** The three themes whose palettes ship in the SPA's own stylesheet. */
const BUILT_IN_THEMES: ThemeChoice[] = [
  { value: 'nocturne', label: 'Nocturne', base: 'nocturne', tokens: {} },
  { value: 'daylight', label: 'Daylight', base: 'daylight', tokens: {} },
  { value: 'midnight', label: 'Midnight', base: 'midnight', tokens: {} },
];

// Pull the catalogue in so plugin themes show up here even in a host app whose
// root does not call `useTheme()`. An EMPTY apiBase is the normal hosted case
// (server/hub inject '' for same-origin relative URLs) and DOES fetch; only an
// explicit `null` base no-ops inside the store. `force` because this gallery
// stays open while an admin ENABLES a theme plugin in another tab — the
// idempotent non-forced load would silently keep showing the stale list, and
// a settings gallery is cheap to refetch.
onMounted(() => void themesStore.load(apiBase.value, true));

/**
 * Built-ins first (stable, always present), then whatever theme plugins the
 * server registered — already sorted by id by the endpoint. Each plugin entry
 * carries its resolved base + flattened tokens so its swatch previews the real
 * palette, the same way the built-in swatches re-scope `[data-theme]`.
 */
const THEMES = computed<ThemeChoice[]>(() => [
  ...BUILT_IN_THEMES,
  ...themesStore.pluginThemes.map((theme) => ({
    value: theme.id,
    label: theme.name,
    base: resolveThemeBase(theme.id, themesStore.items),
    tokens: resolveThemeTokens(theme.id, themesStore.items),
  })),
]);

/** Accent presets — `null` keeps the theme's amber; otherwise a hex override fed
 *  through `deriveAccentVars` by `useTheme`.
 *
 *  `ink` is the check glyph's colour on that swatch (S-design-044 /
 *  ui-design-061). The check is a graphical object, so WCAG 1.4.11's 3:1 floor
 *  governs it, NOT the old flat `#fff` — white computed ~2.0:1 on the amber and
 *  ~2.3:1 on the lime, i.e. the selected marker was near-invisible on the two
 *  lightest swatches. Each preset now carries the higher-contrast of white /
 *  black for its own fill; `src/tokens/contrast.test.ts` recomputes the ratio
 *  from `swatch` and pins that `ink` is that winner and clears 3:1 on every
 *  swatch, so a new preset cannot silently ship an illegible check. */
const ACCENTS: { value: string | null; label: string; swatch: string; ink: string }[] = [
  { value: null, label: 'Amber', swatch: 'var(--amber-500)', ink: '#000' },
  { value: '#e5484d', label: 'Crimson', swatch: '#e5484d', ink: '#000' },
  { value: '#d6409f', label: 'Magenta', swatch: '#d6409f', ink: '#000' },
  { value: '#8e4ec6', label: 'Violet', swatch: '#8e4ec6', ink: '#fff' },
  { value: '#4c6ef5', label: 'Azure', swatch: '#4c6ef5', ink: '#000' },
  { value: '#0fa3a3', label: 'Teal', swatch: '#0fa3a3', ink: '#000' },
  { value: '#6cc04a', label: 'Lime', swatch: '#6cc04a', ink: '#000' },
];

const DENSITY_OPTIONS = [
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'compact', label: 'Compact' },
];
const GRID_DENSITY_OPTIONS = [
  { value: 'cozy', label: 'Cozy' },
  { value: 'comfy', label: 'Comfy' },
  { value: 'dense', label: 'Dense' },
];
const MOTION_OPTIONS = [
  { value: 'auto', label: 'Match system' },
  { value: 'on', label: 'Reduced' },
  { value: 'off', label: 'Full' },
];
// Values MUST match the rung ids `player/quality.ts`'s `qualityId()`/`qualityRungs()`
// produce (and what `QualityMenu.vue` persists to `prefs.defaultQuality`) — e.g.
// '2160p', not '4k' — or a default picked here silently never matches a live rung
// and this control's persisted preference is never honoured (Stream Quality/ABR E3).
const QUALITY_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: '2160p', label: '4K' },
  { value: '1440p', label: '1440p' },
  { value: '1080p', label: '1080p' },
  { value: '720p', label: '720p' },
  { value: '480p', label: '480p' },
  { value: '360p', label: '360p' },
  { value: '240p', label: '240p' },
];
/** Best-effort language name for a discovered code, guarded for envs without Intl.DisplayNames. */
function languageName(code: string): string {
  try {
    const DN = (Intl as { DisplayNames?: typeof Intl.DisplayNames }).DisplayNames;
    if (DN) return new DN(['en'], { type: 'language' }).of(code) ?? code;
  } catch {
    /* unsupported code / no ICU */
  }
  return code;
}
const SUBTITLE_FALLBACK_OPTIONS = [
  { value: '', label: 'Off' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'ja', label: 'Japanese' },
];
/** Discovered languages when provided, else the static fallback; the persisted
 *  preference is always kept selectable even if discovery no longer lists it. */
const SUBTITLE_OPTIONS = computed(() => {
  const seen = new Set<string>(['']);
  const found: { value: string; label: string }[] = [];
  for (const entry of props.subtitleLanguages) {
    const code = typeof entry === 'string' ? entry : entry.language;
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const label = typeof entry === 'string' ? '' : (entry.label ?? '');
    found.push({ value: code, label: label || languageName(code) });
  }
  const base = found.length > 0 ? [{ value: '', label: 'Off' }, ...found] : [...SUBTITLE_FALLBACK_OPTIONS];
  const cur = prefs.defaultSubtitleLang;
  if (cur && !base.some((o) => o.value === cur)) base.push({ value: cur, label: languageName(cur) });
  return base;
});
const AUDIO_QUALITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'lossless', label: 'Lossless' },
];

const formatPercent = (v: number) => `${Math.round(v * 100)}%`;
const formatPx = (v: number) => `${v}px`;
const formatSecs = (v: number) => `${v}s`;

function setSubtitle(v: string | number): void {
  prefs.defaultSubtitleLang = v === '' ? null : String(v);
  // The Settings default-subtitle dropdown is also an explicit user choice
  // (incl. "None" → null), so it sets the same signal the player checks before
  // adopting a server default track.
  prefs.subtitlePreferenceSet = true;
}
function setCaption(key: 'size' | 'textColor' | 'background' | 'edge', v: string | number): void {
  prefs.captionStyle = { ...prefs.captionStyle, [key]: v };
}

// Roving-tabindex radiogroups (theme + accent) — one Tab stop; Arrow/Home/End
// move focus + selection (WAI-ARIA APG), mirroring the player's CaptionsMenu.
const themeRovingIndex = computed(() => Math.max(0, THEMES.value.findIndex((t) => t.value === prefs.theme)));
const accentRovingIndex = computed(() => Math.max(0, ACCENTS.findIndex((a) => a.value === prefs.accent)));

function moveRadio(e: KeyboardEvent, count: number, current: number): number | null {
  if (count === 0) return null;
  let next: number;
  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowRight': next = (current + 1) % count; break;
    case 'ArrowUp':
    case 'ArrowLeft': next = (current - 1 + count) % count; break;
    case 'Home': next = 0; break;
    case 'End': next = count - 1; break;
    default: return null;
  }
  e.preventDefault();
  const radios = (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role="radio"]');
  radios[next]?.focus();
  return next;
}
/**
 * The single selection path (click AND arrow-key arms): the instant local
 * write/repaint stays EXACTLY as it was, and the choice additionally gets a
 * debounced server-side save so it follows the account to other devices.
 * `queuePut` coalesces — when a host also runs `useTheme` (whose prefs
 * watcher performs the same call), the burst still costs one PUT. Hosts
 * without `useTheme` get the save from right here. Signed out, it no-ops:
 * an anonymous preference is device-local by definition.
 */
function selectTheme(value: ThemeName): void {
  prefs.theme = value;
  // phlix-ui-design-065: pass a getter so the base is resolved at flush
  // time — a re-point inside the debounce window re-targets the save.
  themeSync.queuePut(() => apiBase.value, value);
}
function onThemeKeydown(e: KeyboardEvent): void {
  const next = moveRadio(e, THEMES.value.length, themeRovingIndex.value);
  if (next !== null) selectTheme(THEMES.value[next].value);
}
function onAccentKeydown(e: KeyboardEvent): void {
  const next = moveRadio(e, ACCENTS.length, accentRovingIndex.value);
  if (next !== null) prefs.accent = ACCENTS[next].value;
}

// "Reset all preferences" is destructive (clears filter presets too) — require a
// second click within a short window instead of a modal.
const resetArmed = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | undefined;
function onReset(): void {
  if (!resetArmed.value) {
    resetArmed.value = true;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => (resetArmed.value = false), 3500);
    return;
  }
  clearTimeout(resetTimer);
  resetArmed.value = false;
  prefs.reset();
  toasts.info(t('settings.resetDone'));
}
onBeforeUnmount(() => clearTimeout(resetTimer));
</script>

<template>
  <!-- ===================== APPEARANCE ===================== -->
  <div v-if="panel === 'appearance'" class="aps">
    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.theme') }}</h3>
      <!-- Each swatch re-scopes [data-theme] to its BASE built-in and, for a
           plugin theme, layers that theme's own tokens on top — so the preview
           is the real palette. Vue's `:style` with `--*` keys compiles to
           `el.style.setProperty()`, i.e. the same CSSOM path `useTheme` uses;
           it is not a `<style>` tag and needs no CSP relaxation. -->
      <div class="aps__themes" role="radiogroup" :aria-label="t('settings.theme')" @keydown="onThemeKeydown">
        <button
          v-for="(t, i) in THEMES"
          :key="t.value"
          type="button"
          role="radio"
          class="aps__theme"
          :class="{ 'is-active': prefs.theme === t.value }"
          :aria-checked="prefs.theme === t.value"
          :tabindex="themeRovingIndex === i ? 0 : -1"
          :data-theme="t.base"
          :style="t.tokens"
          @click="selectTheme(t.value)"
        >
          <span class="aps__preview">
            <span class="aps__preview-bar"></span>
            <span class="aps__preview-card"></span>
          </span>
          <span class="aps__theme-label">
            {{ t.label }}
            <Icon v-if="prefs.theme === t.value" name="check" class="aps__theme-check" />
          </span>
        </button>
      </div>
      <!-- Honest, unobtrusive disclosures — the degrade itself stays silent
           (built-ins always render); these only tell the user WHY the list is
           short or WHY the account copy may differ from this screen. -->
      <p v-if="themesStore.error" class="aps__hint">{{ t('settings.themeCatalogueUnavailable') }}</p>
      <p v-if="themeSync.putFailed" class="aps__hint">{{ t('settings.themeSavedLocally') }}</p>
    </section>

    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.accent') }}</h3>
      <div class="aps__accents" role="radiogroup" :aria-label="t('settings.accentColor')" @keydown="onAccentKeydown">
        <button
          v-for="(a, i) in ACCENTS"
          :key="a.label"
          type="button"
          role="radio"
          class="aps__accent"
          :class="{ 'is-active': prefs.accent === a.value }"
          :aria-checked="prefs.accent === a.value"
          :aria-label="a.label"
          :title="a.label"
          :tabindex="accentRovingIndex === i ? 0 : -1"
          @click="prefs.accent = a.value"
        >
          <span class="aps__accent-dot" :style="{ background: a.swatch, color: a.ink }">
            <Icon v-if="prefs.accent === a.value" name="check" />
          </span>
        </button>
      </div>
    </section>

    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.display') }}</h3>
      <div class="aps__row">
        <span class="aps__label" id="aps-density">{{ t('settings.density') }}</span>
        <Select
          :model-value="prefs.density"
          :options="DENSITY_OPTIONS"
          :label="t('settings.density')"
          @update:model-value="(v) => (prefs.density = v as 'comfortable' | 'compact')"
        />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.gridDensity') }}</span>
        <Select
          :model-value="prefs.gridDensity"
          :options="GRID_DENSITY_OPTIONS"
          :label="t('settings.gridDensity')"
          @update:model-value="(v) => (prefs.gridDensity = v as 'cozy' | 'comfy' | 'dense')"
        />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.cardSize') }} <span class="aps__value">{{ formatPx(prefs.cardSize) }}</span></span>
        <div class="aps__slider">
          <Slider
            :model-value="prefs.cardSize"
            :min="120"
            :max="280"
            :step="10"
            :label="t('settings.cardSize')"
            :format-value="formatPx"
            @update:model-value="(v) => (prefs.cardSize = v)"
          />
        </div>
      </div>
    </section>

    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.atmosphere') }}</h3>
      <div class="aps__row aps__row--switch">
        <Switch :model-value="prefs.atmosphere" :label="t('settings.filmGrainGlow')" @update:model-value="(v) => (prefs.atmosphere = v)" />
      </div>
      <div class="aps__row aps__row--switch">
        <Switch :model-value="prefs.tv" label="TV mode" @update:model-value="(v) => (prefs.tv = v)" />
      </div>
      <p class="aps__hint">Larger controls and a visible focus outline for TV / remote navigation.</p>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.motion') }}</span>
        <Select
          :model-value="prefs.reducedMotion"
          :options="MOTION_OPTIONS"
          :label="t('settings.motion')"
          @update:model-value="(v) => (prefs.reducedMotion = v as 'auto' | 'on' | 'off')"
        />
      </div>
    </section>

    <!-- phlix-ui__once::S-once-046 (finding ui-once-073): the idle screensaver.
         Opt-in and default OFF, in the same class as the loudness toggle two
         panels over — a screen that takes itself over unasked is the worst thing
         a shared TV can do. The delay slider is 30 s … 30 min: the feature's own
         clamp (`clampScreensaverDelay`, 15 s … 2 h) is the hydration GUARD for
         stored values from any source, and the control deliberately offers a
         narrower, humane band than the guard accepts. A host can block the whole
         feature with `features.screensaver: false` (shared-kiosk deployments);
         that kill-switch is why the row is not gated on anything here. -->
    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.screensaver') }}</h3>
      <div class="aps__row aps__row--switch">
        <Switch :model-value="prefs.screensaver" :label="t('settings.screensaver')" @update:model-value="(v) => (prefs.screensaver = v)" />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.screensaverDelay') }} <span class="aps__value">{{ formatIdleDelay(prefs.screensaverDelaySeconds) }}</span></span>
        <div class="aps__slider">
          <Slider
            :model-value="prefs.screensaverDelaySeconds"
            :min="30"
            :max="1800"
            :step="30"
            :label="t('settings.screensaverDelay')"
            :format-value="formatIdleDelay"
            @update:model-value="(v) => (prefs.screensaverDelaySeconds = v)"
          />
        </div>
      </div>
      <p class="aps__hint">{{ t('settings.screensaverHelp') }}</p>
    </section>

    <div class="aps__foot">
      <Button variant="ghost" :left-icon="resetArmed ? 'alert' : 'rewind'" @click="onReset">
        {{ resetArmed ? t('settings.resetConfirm') : t('settings.resetAll') }}
      </Button>
      <!-- Announce the armed state: a button's own accessible-name change isn't
           reliably re-read by screen readers, so mirror it into a polite live region. -->
      <span class="visually-hidden" role="status" aria-live="polite">{{ resetArmed ? t('settings.resetConfirm') : '' }}</span>
    </div>
  </div>

  <!-- ===================== PLAYBACK ===================== -->
  <div v-else class="aps">
    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.playback') }}</h3>
      <div class="aps__row aps__row--switch">
        <Switch :model-value="prefs.autoplay" :label="t('settings.autoplayNext')" @update:model-value="(v) => (prefs.autoplay = v)" />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.defaultVolume') }} <span class="aps__value">{{ formatPercent(prefs.defaultVolume) }}</span></span>
        <div class="aps__slider">
          <Slider
            :model-value="prefs.defaultVolume"
            :min="0"
            :max="1"
            :step="0.05"
            :label="t('settings.defaultVolume')"
            :format-value="formatPercent"
            @update:model-value="(v) => (prefs.defaultVolume = v)"
          />
        </div>
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.defaultQuality') }}</span>
        <Select
          :model-value="prefs.defaultQuality"
          :options="QUALITY_OPTIONS"
          :label="t('settings.defaultQuality')"
          @update:model-value="(v) => (prefs.defaultQuality = String(v))"
        />
      </div>
    </section>

    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.crossfade') }}</h3>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.crossfadeDuration') }} <span class="aps__value">{{ formatSecs(prefs.crossfadeDuration) }}</span></span>
        <div class="aps__slider">
          <Slider
            :model-value="prefs.crossfadeDuration"
            :min="0"
            :max="12"
            :step="1"
            :label="t('settings.crossfadeDuration')"
            :format-value="formatSecs"
            @update:model-value="(v) => (prefs.crossfadeDuration = v)"
          />
        </div>
      </div>
      <div class="aps__row aps__row--switch">
        <Switch :model-value="prefs.gaplessEnabled" :label="t('settings.gaplessEnabled')" @update:model-value="(v) => (prefs.gaplessEnabled = v)" />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.preferredAudioQuality') }}</span>
        <Select
          :model-value="prefs.preferredAudioQuality"
          :options="AUDIO_QUALITY_OPTIONS"
          :label="t('settings.preferredAudioQuality')"
          @update:model-value="(v) => (prefs.preferredAudioQuality = v as 'low' | 'medium' | 'high' | 'lossless')"
        />
      </div>
      <!-- S-ui-once-40: loudness normalization. Realized client-side by the
           useLoudnessNormalization stopgap (the server `loudnorm` wire field
           has not landed — see the composable header for the gate disclosure);
           the help copy tells the user where the boundary is. -->
      <div class="aps__row aps__row--switch">
        <Switch :model-value="prefs.loudnessNormalization" :label="t('settings.loudnessNormalization')" @update:model-value="(v) => (prefs.loudnessNormalization = v)" />
      </div>
      <p class="aps__hint">{{ t('settings.loudnessNormalizationHelp') }}</p>
    </section>

    <section class="aps__group">
      <h3 class="aps__title">{{ t('settings.subtitles') }}</h3>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.defaultLanguage') }}</span>
        <Select
          :model-value="prefs.defaultSubtitleLang ?? ''"
          :options="SUBTITLE_OPTIONS"
          :label="t('settings.defaultSubtitleLanguage')"
          @update:model-value="setSubtitle"
        />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.captionSize') }}</span>
        <Select :model-value="prefs.captionStyle.size" :options="CAPTION_SIZE_OPTIONS" :label="t('settings.captionSize')" @update:model-value="(v) => setCaption('size', v as CaptionSize)" />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.captionColor') }}</span>
        <Select :model-value="prefs.captionStyle.textColor" :options="CAPTION_COLOR_OPTIONS" :label="t('settings.captionColor')" @update:model-value="(v) => setCaption('textColor', String(v))" />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.captionBackground') }}</span>
        <Select :model-value="prefs.captionStyle.background" :options="CAPTION_BACKGROUND_OPTIONS" :label="t('settings.captionBackground')" @update:model-value="(v) => setCaption('background', v as CaptionBackground)" />
      </div>
      <div class="aps__row">
        <span class="aps__label">{{ t('settings.captionEdge') }}</span>
        <Select :model-value="prefs.captionStyle.edge" :options="CAPTION_EDGE_OPTIONS" :label="t('settings.captionEdge')" @update:model-value="(v) => setCaption('edge', v as CaptionEdge)" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.aps {
  display: grid;
  gap: var(--space-8);
}
.aps__group {
  display: grid;
  gap: var(--space-4);
}
.aps__title {
  font-family: var(--font-display);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-base);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--border-subtle);
}

/* Theme gallery — each swatch re-scopes [data-theme] so the preview shows that
   theme's real palette (bg/surface), regardless of the active theme. */
.aps__themes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--space-4);
}
.aps__theme {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-2);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  background: var(--surface-2);
  text-align: left;
  transition: border-color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-spring);
}
.aps__theme:hover {
  border-color: var(--border-strong);
}
.aps__theme:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.aps__theme.is-active {
  border-color: var(--accent-text);
  box-shadow: var(--glow-amber);
}
.aps__preview {
  display: block;
  height: 64px;
  border-radius: var(--radius-md);
  background: var(--bg);
  border: 1px solid var(--border-subtle);
  padding: var(--space-2);
  position: relative;
  overflow: hidden;
}
.aps__preview-bar {
  display: block;
  width: 38%;
  height: 6px;
  border-radius: var(--radius-full);
  background: var(--amber-500);
}
.aps__preview-card {
  position: absolute;
  left: var(--space-2);
  bottom: var(--space-2);
  width: 60%;
  height: 26px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.aps__theme-label {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  font-weight: var(--fw-medium, 500);
  color: var(--text);
}
.aps__theme-check {
  color: var(--accent-text);
}

/* Accent picker */
.aps__accents {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
.aps__accent {
  border-radius: var(--radius-full);
  padding: 3px;
  border: 2px solid transparent;
  transition: border-color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-spring);
}
.aps__accent:hover {
  transform: scale(1.08);
}
.aps__accent:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
}
.aps__accent.is-active {
  border-color: var(--text);
}
.aps__accent-dot {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  /* The check ink is PER-SWATCH — set inline from `a.ink` in the template
     (S-design-044 / ui-design-061). A flat `#fff` here was the disease: ~2:1 on
     the amber/lime swatches. Do not reintroduce a colour default; the inline
     ink is the single source and the contrast lock pins it. */
  font-size: 0.9em;
  box-shadow: var(--shadow-1);
}

/* Rows */
.aps__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}
.aps__label {
  font-size: var(--text-sm);
  color: var(--text);
}
.aps__hint {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--text-muted);
}
.aps__value {
  margin-left: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--text-muted);
}
.aps__row :deep(.phlix-select) {
  min-width: 11rem;
}
.aps__slider {
  width: 11rem;
}
.aps__row--switch {
  justify-content: flex-start;
}
.aps__row--switch :deep(.phlix-switch) {
  width: 100%;
  flex-direction: row-reverse;
  justify-content: space-between;
}
.aps__foot {
  padding-top: var(--space-2);
}
@media (prefers-reduced-motion: reduce) {
  .aps__theme,
  .aps__accent {
    transition: none;
  }
  .aps__accent:hover {
    transform: none;
  }
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
