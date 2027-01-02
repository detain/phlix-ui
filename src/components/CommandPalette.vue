<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * CommandPalette (R1.4) — the ⌘K / Ctrl-K command palette.
 *
 * A Teleported overlay built on `useFocusTrap` (scroll-lock + Esc + focus
 * restore). Implements the WAI-ARIA combobox/listbox pattern: a search input
 * owns `aria-activedescendant` over a `role=listbox` of `role=option` rows, so
 * the whole surface is keyboard-driven (Up/Down/Home/End to move, Enter to run,
 * Esc to close) without ever moving DOM focus off the input.
 *
 * Registers a set of built-in commands (navigation, theme, density/motion/
 * atmosphere, reset) plus any app-injected commands provided under the typed
 * `PHLIX_COMMANDS_INJECTION_KEY` symbol (wired by `createPhlixApp`; the legacy
 * `'phlixCommands'` string key is honoured as a fallback — phlix-ui-design-003).
 * A command whose `run` rejects is surfaced as an error toast, never swallowed.
 * When the query is non-empty a synthetic "Search library" item routes to the
 * Search page with `?q=`, guarded by `router.hasRoute('search')`
 * (phlix-ui__once::S-once-004).
 *
 * Mount it once in the app shell. The global ⌘K listener now lives in the
 * `useCommandPaletteHotkey` composable (R6.1b) — kept out of this component so the
 * shell can lazy-load this (heavier) UI on first open while the hotkey that
 * triggers that first open stays in the main bundle.
 */
import { ref, computed, watch, onMounted, onBeforeUnmount, useId, inject } from 'vue';
import { useRouter } from 'vue-router';
import Icon from './Icon.vue';
import Kbd from './ui/Kbd.vue';
import { useFocusTrap } from './ui/useFocusTrap';
import { useCommandStore, PHLIX_COMMANDS_INJECTION_KEY, type Command } from '../stores/useCommandStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useToastStore } from '../stores/useToastStore';
import { useMessages } from '../composables/useMessages';

const store = useCommandStore();
const router = useRouter();
const prefs = usePreferencesStore();
const toasts = useToastStore();
const { t } = useMessages();

const panelEl = ref<HTMLElement | null>(null);
const searchInputEl = ref<HTMLInputElement | null>(null);
const listId = useId();
const highlight = ref(0);

interface DisplayItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: Command['icon'];
  shortcut?: string[];
  run: () => void | Promise<void>;
}
type Row = { kind: 'header'; label: string } | { kind: 'option'; item: DisplayItem; index: number };

function toDisplay(c: Command): DisplayItem {
  return {
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    icon: c.icon,
    shortcut: c.shortcut,
    run: () => store.runId(c.id),
  };
}

function searchItem(q: string): DisplayItem {
  return {
    id: '__search',
    title: t('palette.searchLibrary', { query: q }),
    icon: 'search',
    run: () => {
      store.closePalette();
      // phlix-ui__once::S-once-004 (ui-once-003): this pushed Browse with
      // `?search=`, a dead end — BrowsePage reads no query params, so the
      // palette's only search affordance silently dropped the user on an
      // unfiltered grid. SearchPage reads `q` (SearchPage.vue:224), and the
      // `search` route is a shell built-in since S-once-003; the hasRoute
      // guard keeps a host that answers nothing from throwing on the push.
      if (router.hasRoute('search')) void router.push({ name: 'search', query: { q } });
    },
  };
}

/** Flat option list + interleaved section headers, in display order. */
const display = computed<{ rows: Row[]; options: DisplayItem[] }>(() => {
  const rows: Row[] = [];
  const options: DisplayItem[] = [];
  const pushOption = (item: DisplayItem) => {
    rows.push({ kind: 'option', item, index: options.length });
    options.push(item);
  };

  const q = store.query.trim();
  if (q) {
    // Matched commands rank first; the "Search library" fallback sits last so
    // Enter on a command query runs the command, not the search.
    for (const c of store.results) pushOption(toDisplay(c));
    pushOption(searchItem(q));
    return { rows, options };
  }

  const recent = store.results.filter((c) => store.isRecent(c.id));
  if (recent.length) {
    rows.push({ kind: 'header', label: t('palette.recent') });
    recent.forEach((c) => pushOption(toDisplay(c)));
  }
  const groups = new Map<string, Command[]>();
  for (const c of store.results) {
    if (store.isRecent(c.id)) continue;
    const g = c.group ?? t('palette.commands');
    const bucket = groups.get(g);
    if (bucket) bucket.push(c);
    else groups.set(g, [c]);
  }
  for (const [label, cmds] of groups) {
    rows.push({ kind: 'header', label });
    cmds.forEach((c) => pushOption(toDisplay(c)));
  }
  return { rows, options };
});

const optionCount = computed(() => display.value.options.length);
const activeId = computed(() =>
  optionCount.value ? `${listId}-opt-${highlight.value}` : undefined,
);

watch(
  () => store.query,
  () => {
    highlight.value = 0;
  },
);
watch(optionCount, (n) => {
  if (highlight.value > n - 1) highlight.value = Math.max(0, n - 1);
});
watch(
  () => store.open,
  (v) => {
    if (v) highlight.value = 0;
  },
);

function scrollHighlightIntoView() {
  document.getElementById(`${listId}-opt-${highlight.value}`)?.scrollIntoView?.({ block: 'nearest' });
}

/**
 * Pointer-driven highlight (phlix-ui-design-044 / S-design-032). Hovering moved
 * `highlight` but never scrolled the row into view, so over an already-scrolled
 * list the highlight could land outside the panel — while `move()`, Home and End
 * had always carried their row back in. The row under the pointer is the row the
 * eye is on, so it gets the same treatment. Unlike the listbox siblings, no
 * nextTick is needed here: the option rows carry stable `${listId}-opt-N` ids,
 * so the element is findable the instant `highlight` changes.
 */
function highlightAtPointer(index: number) {
  highlight.value = index;
  scrollHighlightIntoView();
}

function move(delta: number) {
  const n = optionCount.value;
  if (!n) return;
  highlight.value = (highlight.value + delta + n) % n;
  scrollHighlightIntoView();
}

function runHighlighted() {
  const item = display.value.options[highlight.value];
  if (item) void item.run();
}

function runItem(item: DisplayItem) {
  void item.run();
}

function onInputKeydown(e: KeyboardEvent) {
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      move(1);
      break;
    case 'ArrowUp':
      e.preventDefault();
      move(-1);
      break;
    case 'Home':
      // phlix-ui-design-043: the arm still owns the list highlight, but when the
      // event lands on the search input itself we must not preventDefault — the
      // browser's native caret-to-line-start has to survive. Any other target
      // keeps the swallow.
      if (e.target !== searchInputEl.value) e.preventDefault();
      highlight.value = 0;
      scrollHighlightIntoView();
      break;
    case 'End':
      // phlix-ui-design-043: caret passthrough on the search input (see Home).
      if (e.target !== searchInputEl.value) e.preventDefault();
      highlight.value = Math.max(0, optionCount.value - 1);
      scrollHighlightIntoView();
      break;
    case 'Enter':
      e.preventDefault();
      runHighlighted();
      break;
  }
}

function onBackdrop() {
  store.closePalette();
}

useFocusTrap(panelEl, computed(() => store.open), {
  onEscape: () => {
    store.closePalette();
    return true;
  },
});

// --- Built-in + injected commands ---------------------------------------------
// phlix-ui-design-003: the app-injected list rides the typed symbol key now, so a
// mistyped key no longer compiles. The legacy string leg stays as a fallback: the
// dev/visual harnesses and existing specs provide 'phlixCommands' as a string, and
// this lane's additive-only law forbids re-writing those call sites.
const injectedTyped = inject(PHLIX_COMMANDS_INJECTION_KEY);
const injected = injectedTyped ?? inject<Command[]>('phlixCommands', []);

// A failed command is never swallowed (phlix-ui-design-003): the store records the
// rejection as `lastError` (runId itself never rejects), and we surface it through
// the global toast store. The palette is mounted once in the shell and stays
// mounted while closed, so this fires even though runId closes it before running.
watch(
  () => store.lastError,
  (failure) => {
    if (failure) toasts.error(failure.title, { message: failure.message });
  },
);

// Built-in command titles/groups are resolved once here from the static
// `PhlixAppConfig.messages` override (the i18n seam is config-time, not a runtime
// locale switch), then registered with the command store on mount — same as the
// app-injected `commands`. Omitting `messages` yields the English labels verbatim.
const builtins: Command[] = [
  { id: 'nav.browse', title: t('palette.goToBrowse'), icon: 'film', group: t('palette.groupNavigation'), keywords: ['home', 'library', 'media'], priority: 0, run: () => { void router.push({ name: 'browse' }); } },
  { id: 'nav.playlists', title: t('shell.playlists'), icon: 'list', group: t('palette.groupNavigation'), keywords: ['playlist', 'collections', 'queue', 'manage'], run: () => { void router.push({ name: 'playlists' }); } },
  { id: 'nav.settings.security', title: t('palette.goToSecuritySettings'), icon: 'key', group: t('palette.groupNavigation'), keywords: ['passkey', 'webauthn', 'password'], run: () => { void router.push({ name: 'settings', query: { tab: 'security' } }); } },
  { id: 'nav.settings.sessions', title: t('palette.goToSessionSettings'), icon: 'monitor', group: t('palette.groupNavigation'), keywords: ['devices', 'logins', 'sign out'], run: () => { void router.push({ name: 'settings', query: { tab: 'sessions' } }); } },
  { id: 'nav.settings', title: t('palette.goToSettings'), icon: 'settings', group: t('palette.groupNavigation'), keywords: ['preferences', 'config', 'options'], priority: 1, run: () => { void router.push({ name: 'settings' }); } },
  { id: 'theme.nocturne', title: t('palette.themeNocturne'), icon: 'moon', group: t('palette.groupTheme'), keywords: ['dark', 'amber', 'cinema'], run: () => { prefs.theme = 'nocturne'; } },
  { id: 'theme.daylight', title: t('palette.themeDaylight'), icon: 'sun', group: t('palette.groupTheme'), keywords: ['light', 'bright'], run: () => { prefs.theme = 'daylight'; } },
  { id: 'theme.midnight', title: t('palette.themeMidnight'), icon: 'monitor', group: t('palette.groupTheme'), keywords: ['oled', 'black', 'contrast'], run: () => { prefs.theme = 'midnight'; } },
  { id: 'pref.density', title: t('palette.toggleDensity'), icon: 'list', group: t('palette.groupPreferences'), keywords: ['compact', 'comfortable', 'spacing'], run: () => { prefs.density = prefs.density === 'compact' ? 'comfortable' : 'compact'; } },
  { id: 'pref.motion', title: t('palette.toggleReducedMotion'), icon: 'speed', group: t('palette.groupPreferences'), keywords: ['animation', 'accessibility', 'a11y'], run: () => { prefs.reducedMotion = prefs.reducedMotion === 'off' ? 'auto' : 'off'; } },
  { id: 'pref.atmosphere', title: t('palette.toggleAtmosphere'), icon: 'star', group: t('palette.groupPreferences'), keywords: ['grain', 'vignette', 'glow', 'ambient'], run: () => { prefs.atmosphere = !prefs.atmosphere; } },
  { id: 'pref.reset', title: t('palette.resetPreferences'), icon: 'rewind', group: t('palette.groupPreferences'), keywords: ['default', 'clear', 'restore'], run: () => prefs.reset() },
];

// phlix-ui-design-038 closed the shared-device recents leak from THIS setup —
// which phlix-ui-design-008 proved was the wrong layer: this component
// lazy-mounts on first ⌘K, so an account that never opened the palette never
// ran the prune and its persisted recents reached the next user. The logout
// prune now lives in useCommandStore as a store-level accountEpoch watcher
// (the useUserItemDataStore idiom) and fires on every account transition
// whether or not this component ever mounts. Do not move it back here.

let dispose: (() => void) | null = null;

onMounted(() => {
  dispose = store.register([...builtins, ...injected]);
});

onBeforeUnmount(() => {
  dispose?.();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="phlix-cmdk">
      <div v-if="store.open" class="phlix-cmdk" @pointerdown.self="onBackdrop">
        <div
          ref="panelEl"
          class="phlix-cmdk__panel"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-label="t('palette.title')"
        >
          <div class="phlix-cmdk__search">
            <Icon name="search" class="phlix-cmdk__search-icon" />
            <input
              ref="searchInputEl"
              :value="store.query"
              class="phlix-cmdk__input"
              type="text"
              role="combobox"
              aria-expanded="true"
              :aria-controls="listId"
              :aria-activedescendant="activeId"
              aria-autocomplete="list"
              :aria-label="t('palette.title')"
              :placeholder="t('palette.placeholder')"
              autocomplete="off"
              spellcheck="false"
              @input="store.setQuery(($event.target as HTMLInputElement).value)"
              @keydown="onInputKeydown"
            />
            <Kbd keys="Esc" class="phlix-cmdk__hint" />
          </div>

          <ul :id="listId" class="phlix-cmdk__list" role="listbox" :aria-label="t('palette.commands')">
            <template v-for="(row, i) in display.rows" :key="row.kind === 'header' ? `h-${row.label}-${i}` : row.item.id">
              <li v-if="row.kind === 'header'" class="phlix-cmdk__group" role="presentation">
                {{ row.label }}
              </li>
              <li
                v-else
                :id="`${listId}-opt-${row.index}`"
                class="phlix-cmdk__option"
                :class="{ 'is-active': row.index === highlight }"
                role="option"
                :aria-selected="row.index === highlight"
                @click="runItem(row.item)"
                @pointermove="highlightAtPointer(row.index)"
              >
                <Icon :name="row.item.icon ?? 'list'" class="phlix-cmdk__option-icon" />
                <span class="phlix-cmdk__option-body">
                  <span class="phlix-cmdk__option-title">{{ row.item.title }}</span>
                  <span v-if="row.item.subtitle" class="phlix-cmdk__option-subtitle">{{ row.item.subtitle }}</span>
                </span>
                <Kbd v-if="row.item.shortcut" :keys="row.item.shortcut" class="phlix-cmdk__option-kbd" />
              </li>
            </template>
            <li v-if="!optionCount" class="phlix-cmdk__empty" role="status" aria-live="polite">
              {{ t('palette.noResults') }}
            </li>
          </ul>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.phlix-cmdk {
  position: fixed;
  inset: 0;
  /* Overlay z-scale SSOT, phlix-ui-design-015: modal 1000 < menu 1050 <
     palette 1100. Each teleported layer declares its tier as a named token
     with a literal fallback, so the ordering holds even when a host app
     defines no tokens. Keep the three tiers in sync across Menu.vue,
     Modal.vue and CommandPalette.vue (pinned by Menu.test.ts). */
  z-index: var(--phlix-z-palette, 1100);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: clamp(var(--space-6), 12vh, 12rem) var(--space-6) var(--space-6);
  /* S-ui-design-42 / phlix-ui-design-058: this scrim was the drift outlier
     (0.55 + blur(6px) where Modal/Sheet agreed on 0.6 + 4px); unified onto the
     token pair — the tokens docblock names Nocturne's 0.60/4px the estate
     de-facto scrim, so the palette intentionally moves onto it. */
  background: var(--scrim);
  backdrop-filter: blur(var(--scrim-blur));
}
.phlix-cmdk__panel {
  width: 100%;
  max-width: 40rem;
  max-height: min(32rem, 70vh);
  display: flex;
  flex-direction: column;
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-4);
  overflow: hidden;
  outline: none;
}
.phlix-cmdk__search {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);
}
.phlix-cmdk__search-icon {
  font-size: var(--text-lg);
  color: var(--text-muted);
}
.phlix-cmdk__input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font-family: var(--font-sans);
  font-size: var(--text-md);
}
.phlix-cmdk__input::placeholder {
  color: var(--text-faint, var(--text-muted));
}
.phlix-cmdk__hint {
  flex-shrink: 0;
  opacity: 0.7;
}
.phlix-cmdk__list {
  flex: 1;
  margin: 0;
  padding: var(--space-2);
  list-style: none;
  overflow-y: auto;
}
.phlix-cmdk__group {
  padding: var(--space-3) var(--space-3) var(--space-1);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  color: var(--text-muted);
}
.phlix-cmdk__option {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-3);
  border-radius: var(--radius-md);
  cursor: pointer;
  color: var(--text);
}
.phlix-cmdk__option.is-active {
  background: var(--surface-3, var(--accent-soft, rgba(255, 255, 255, 0.06)));
}
.phlix-cmdk__option.is-active .phlix-cmdk__option-icon {
  color: var(--accent-text);
}
.phlix-cmdk__option-icon {
  font-size: var(--text-lg);
  color: var(--text-muted);
}
.phlix-cmdk__option-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.phlix-cmdk__option-title {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.phlix-cmdk__option-subtitle {
  font-size: var(--text-xs);
  color: var(--text-muted);
}
.phlix-cmdk__option-kbd {
  flex-shrink: 0;
}
.phlix-cmdk__empty {
  padding: var(--space-6);
  text-align: center;
  color: var(--text-muted);
  font-size: var(--text-sm);
}

.phlix-cmdk-enter-active,
.phlix-cmdk-leave-active {
  transition: opacity var(--dur-base) var(--ease-out);
}
.phlix-cmdk-enter-active .phlix-cmdk__panel,
.phlix-cmdk-leave-active .phlix-cmdk__panel {
  transition: transform var(--dur-slow) var(--ease-spring), opacity var(--dur-base) var(--ease-out);
}
.phlix-cmdk-enter-from,
.phlix-cmdk-leave-to {
  opacity: 0;
}
.phlix-cmdk-enter-from .phlix-cmdk__panel,
.phlix-cmdk-leave-to .phlix-cmdk__panel {
  transform: translateY(-12px) scale(0.98);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .phlix-cmdk-enter-active,
  .phlix-cmdk-leave-active,
  .phlix-cmdk-enter-active .phlix-cmdk__panel,
  .phlix-cmdk-leave-active .phlix-cmdk__panel {
    transition: none;
  }
  .phlix-cmdk-enter-from .phlix-cmdk__panel,
  .phlix-cmdk-leave-to .phlix-cmdk__panel {
    transform: none;
  }
}
</style>
