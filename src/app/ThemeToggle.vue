<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * ThemeToggle (R5.1) — a shell quick-toggle that cycles the active theme
 * (nocturne -> daylight -> midnight) on the preferences store. `useTheme` (mounted
 * at the app root) reflects the change onto <html> live. Icon-only, keyboard
 * reachable; the aria-label names the current + next theme.
 *
 * phlix-ui-shell-049 — the control NEVER vanishes. A plugin/gallery theme (not
 * in the cycle order) must never be clobbered by a one-tap cycle, but the old
 * answer was to unmount the control entirely, dropping both the theme
 * indication and the affordance. Shipped instead: an unarmed control renders as
 * a settings deep-link when THIS app's live route table registers the named
 * `settings` route (a real anchor; RouterLink keeps SPA nav + middle/copy
 * behavior), and falls back to an inert aria-disabled presentation when no
 * router is installed (plain mounts) or its table lacks the route (the visual
 * harness's catch-all memory router). In every state the icon/label
 * ??-fallbacks keep the raw theme name announced, so indication survives.
 */
import { computed, inject } from 'vue';
import { RouterLink, routerKey } from 'vue-router';
import IconButton from '../components/ui/IconButton.vue';
import Icon from '../components/Icon.vue';
import { usePreferencesStore, type ThemeName } from '../stores/usePreferencesStore';
import type { IconName } from '../components/Icon.vue';
import { useMessages } from '../composables/useMessages';

const prefs = usePreferencesStore();
const { t } = useMessages();
// Safe router access (MediaCard.vue idiom): mounted outside a router-installed
// app this injects null instead of throwing, so the deep-link arm simply
// degrades to the inert presentation.
const router = inject(routerKey, null);

const ORDER: ThemeName[] = ['nocturne', 'daylight', 'midnight'];
const ICONS: Record<ThemeName, IconName> = { nocturne: 'moon', daylight: 'sun', midnight: 'monitor' };
const LABELS: Record<ThemeName, string> = { nocturne: 'Nocturne', daylight: 'Daylight', midnight: 'Midnight' };

// A plugin/gallery theme (not in ORDER) must never be clobbered by a one-tap cycle:
// the toggle disarms while such a theme is active — but it never disappears
// (phlix-ui-shell-049); the unarmed arms below carry the state instead.
const armed = computed(() => ORDER.includes(prefs.theme));

// The deep-link is only honest when the host app's own route table resolves it:
// hasRoute() queries the live matcher (the harness router registers only a
// catch-all path, so the named target correctly reports absent).
const settingsLink = computed(() => !armed.value && router?.hasRoute('settings') === true);

const next = computed<ThemeName>(() => {
  const i = ORDER.indexOf(prefs.theme);
  return ORDER[(i + 1) % ORDER.length];
});
const icon = computed<IconName>(() => ICONS[prefs.theme] ?? 'moon');
const label = computed(() =>
  t('shell.themeToggleLabel', { current: LABELS[prefs.theme] ?? prefs.theme, next: LABELS[next.value] }),
);

function cycle(): void {
  if (!armed.value) return;
  prefs.theme = next.value;
}
</script>

<template>
  <IconButton v-if="armed" :name="icon" :label="label" variant="ghost" @click="cycle" />
  <!-- Unarmed + resolvable settings route: a genuine link to where the theme is
       chosen. RouterLink renders <a href> so ctrl/middle-click and copy-link work. -->
  <RouterLink
    v-else-if="settingsLink"
    :to="{ name: 'settings' }"
    class="phlix-themetoggle phlix-themetoggle--link"
    :aria-label="label"
    :title="label"
  >
    <Icon :name="icon" />
  </RouterLink>
  <!-- Unarmed without a usable navigation target: the control stays visible,
       focusable and announced, but inert — aria-disabled marks it (the native
       button drops the focus order, so this stays a focusable host) and no
       handler is attached; the cycle() guard above is the second belt. -->
  <span
    v-else
    class="phlix-themetoggle phlix-themetoggle--inert"
    role="button"
    tabindex="0"
    aria-disabled="true"
    :aria-label="label"
    :title="label"
  >
    <Icon :name="icon" />
  </span>
</template>

<style scoped>
/* Square geometry + ghost tinting mirror IconButton.vue through the shared
   design tokens, so the unarmed shapes sit flush in the actions cluster. Only
   the states the two unarmed arms need are reproduced. */
.phlix-themetoggle {
  display: inline-grid;
  place-items: center;
  width: var(--control-h);
  height: var(--control-h);
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  color: var(--text-muted);
  font-size: 1.2em;
}
.phlix-themetoggle--link:hover { color: var(--text); }
.phlix-themetoggle--link:focus-visible,
.phlix-themetoggle--inert:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--accent-ring); }
.phlix-themetoggle--inert { opacity: 0.5; cursor: not-allowed; }
</style>
