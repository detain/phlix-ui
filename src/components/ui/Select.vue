<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Select — accessible single-select dropdown (R0.4c), replaces native <select>.
 *
 *   <Select v-model="sort" :options="[{value:'year',label:'Year'},…]" label="Sort" />
 *
 * Select-only combobox pattern (WAI-ARIA APG): the trigger is `role="combobox"`
 * with `aria-haspopup=listbox` / `aria-expanded` / `aria-controls` /
 * `aria-activedescendant`. `role="combobox"` is required for those attributes to
 * be valid on the trigger — a plain `role="button"` may not carry
 * `aria-activedescendant`/`aria-controls` (axe `aria-allowed-attr`).
 * Keyboard: Up/Down move, Home/End edges, Enter/Space select-or-open, Esc close,
 * type-to-jump. Click-outside closes. Reduced-motion aware.
 */
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import Icon from '../Icon.vue';
import { normalizeOptions, nextEnabledIndex, edgeEnabledIndex, type SelectOptionInput } from './listbox';
import { useMessages } from '../../composables/useMessages';

const props = withDefaults(
  defineProps<{
    modelValue: string | number | null;
    options: readonly SelectOptionInput[];
    placeholder?: string;
    label?: string;
    disabled?: boolean;
    /**
     * Visual tone. `default` uses the app surface tokens (opaque light surfaces).
     * `glass` (opt-in) overrides the surface/text/border tokens for a translucent
     * dark, white-text treatment that matches the transparent player chrome — used
     * by the in-player menus (SpeedMenu / QualityMenu / CaptionsMenu). The variant
     * is class-only (a scoped `is-glass` modifier) so `Select` is unchanged
     * everywhere else it's used.
     */
    tone?: 'default' | 'glass';
  }>(),
  { disabled: false, tone: 'default' },
);

const { t } = useMessages();

const emit = defineEmits<{
  (e: 'update:modelValue', v: string | number): void;
  (e: 'change', v: string | number): void;
}>();

const opts = computed(() => normalizeOptions(props.options));
const baseId = useId();
/** Internal dropdown-open state — two-way synced with the external v-model:open
 *  (openModel) at the two choke points below (phlix-ui-design-010): openList /
 *  closeList are the ONLY `isOpen.value =` mutators and each writes the model
 *  back, so every path (trigger click, keyboard, selection, outside-click, the
 *  exposed toggleMenu) is observable by the parent. The parent→child watch
 *  guards keep the child→parent echo a no-op — no oscillation. */
const isOpen = ref(false);
const active = ref(-1);
const rootEl = ref<HTMLElement | null>(null);
const listEl = ref<HTMLElement | null>(null);

/** Toggle the dropdown open/closed — exposed for programmatic control (e.g. QualityMenu Q-key). */
function toggleMenu(): void {
  if (isOpen.value) closeList();
  else openList();
}
defineExpose({ toggleMenu });
let typeahead = '';
let typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

/** Optional external open control — lets a parent (e.g. QualityMenu) open the list programmatically via v-open. */
const openModel = defineModel<boolean>('open', { default: false });

const selectedIndex = computed(() => opts.value.findIndex((o) => o.value === props.modelValue));

watch(openModel, (v) => {
  if (v && !isOpen.value) openList();
  else if (!v && isOpen.value) closeList();
}, { immediate: true });
const selectedLabel = computed(() => opts.value[selectedIndex.value]?.label ?? '');
const activeId = computed(() => (active.value >= 0 ? `${baseId}-opt-${active.value}` : undefined));

/** True when the list should open ABOVE the trigger. The list is absolutely
 *  positioned below by default; for triggers near the bottom of the viewport
 *  (the player's control bar is the canonical case) a downward list runs past
 *  the screen edge — only the first option is visible and the rest are
 *  unreachable clipped pixels. Flip up when the space below can't fit the
 *  list's max-height (280px + margin) and there's more room above. */
const dropUp = ref(false);

function updatePlacement() {
  const root = rootEl.value;
  if (!root) return;
  const rect = root.getBoundingClientRect();
  const viewport = window.innerHeight || document.documentElement.clientHeight;
  const spaceBelow = viewport - rect.bottom;
  const spaceAbove = rect.top;
  const needed = 284; // list max-height (280px) + 4px gap
  dropUp.value = spaceBelow < needed && spaceAbove > spaceBelow;
}

function openList() {
  if (props.disabled || isOpen.value) return;
  updatePlacement();
  isOpen.value = true;
  // phlix-ui-design-010: write the model back at the choke point so the parent
  // (e.g. QualityMenu's v-model:open relay) observes every open path.
  openModel.value = true;
  active.value = selectedIndex.value >= 0 ? selectedIndex.value : edgeEnabledIndex(opts.value, 'first');
  nextTick(scrollActiveIntoView);
}
function closeList() {
  isOpen.value = false;
  openModel.value = false; // phlix-ui-design-010 — see openList write-back
}
function selectIndex(i: number) {
  const o = opts.value[i];
  if (!o || o.disabled) return;
  if (o.value !== props.modelValue) {
    emit('update:modelValue', o.value);
    emit('change', o.value);
  }
  closeList();
  rootEl.value?.querySelector<HTMLButtonElement>('.phlix-select__trigger')?.focus();
}
function move(dir: 1 | -1) {
  active.value = nextEnabledIndex(opts.value, active.value, dir);
  nextTick(scrollActiveIntoView);
}
function scrollActiveIntoView() {
  const el = listEl.value?.querySelector<HTMLElement>('.is-active');
  el?.scrollIntoView?.({ block: 'nearest' });
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (props.disabled) return;
  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowUp': {
      // phlix-ui-design-008: leave-the-widget rule. While OPEN, an outward
      // arrow at the enabled edge cannot move inside → release it AND
      // collapse the list (the trigger is a real button, so the spatial
      // engine can carry focus out of it — a ghost-open dropdown would
      // contradict where focus goes). Closed arrows keep entry behavior.
      // Home/End stay inside-scope (pins demand arrows only).
      if (!isOpen.value) { e.preventDefault(); openList(); break; }
      const down = e.key === 'ArrowDown';
      const atEdge =
        opts.value.length === 0 ||
        active.value < 0 ||
        active.value === edgeEnabledIndex(opts.value, down ? 'last' : 'first');
      if (atEdge) { closeList(); break; } // release + collapse (d010 choke point)
      e.preventDefault();
      move(down ? 1 : -1);
      break;
    }
    case 'Home': if (isOpen.value) { e.preventDefault(); active.value = edgeEnabledIndex(opts.value, 'first'); nextTick(scrollActiveIntoView); } break;
    case 'End': if (isOpen.value) { e.preventDefault(); active.value = edgeEnabledIndex(opts.value, 'last'); nextTick(scrollActiveIntoView); } break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      if (isOpen.value && active.value >= 0) selectIndex(active.value);
      else openList();
      break;
    case 'Escape':
      if (isOpen.value) { e.preventDefault(); closeList(); }
      else {
        // phlix-ui-design-008 pin (d): nothing open → Escape exits the widget.
        e.preventDefault();
        rootEl.value?.querySelector<HTMLButtonElement>('.phlix-select__trigger')?.blur();
      }
      break;
    case 'Tab': closeList(); break;
    default:
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) onTypeahead(e.key);
  }
}

function onTypeahead(ch: string) {
  if (!isOpen.value) openList();
  typeahead += ch.toLowerCase();
  clearTimeout(typeaheadTimer);
  typeaheadTimer = setTimeout(() => (typeahead = ''), 600);
  const match = opts.value.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(typeahead));
  if (match < 0) {
    // phlix-ui-design-036: a keystroke that matches nothing must not leave its
    // characters in the buffer — stale prefix chars would bias every following
    // search until the idle timeout. Drop the buffer on the miss so the next
    // keystroke searches fresh; the active option stays where it last matched.
    typeahead = '';
    return;
  }
  active.value = match;
  nextTick(scrollActiveIntoView);
}

function onDocPointer(e: PointerEvent) {
  if (isOpen.value && rootEl.value && !rootEl.value.contains(e.target as Node)) closeList();
}
watch(isOpen, (v) => {
  if (v) document.addEventListener('pointerdown', onDocPointer, true);
  else document.removeEventListener('pointerdown', onDocPointer, true);
});
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointer, true);
  clearTimeout(typeaheadTimer);
});
</script>

<template>
  <div ref="rootEl" class="phlix-select" :class="{ 'is-open': isOpen, 'is-disabled': disabled, 'is-glass': tone === 'glass' }">
    <button
      type="button"
      class="phlix-select__trigger"
      role="combobox"
      :aria-haspopup="'listbox'"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? `${baseId}-list` : undefined"
      :aria-activedescendant="isOpen ? activeId : undefined"
      :aria-label="label"
      :disabled="disabled"
      @click="isOpen ? closeList() : openList()"
      @keydown="onTriggerKeydown"
    >
      <span class="phlix-select__value" :class="{ 'is-placeholder': selectedIndex < 0 }">
        {{ selectedIndex >= 0 ? selectedLabel : (placeholder ?? t('common.selectPlaceholder')) }}
      </span>
      <Icon name="chevron-down" class="phlix-select__caret" />
    </button>

    <ul
      v-show="isOpen"
      :id="`${baseId}-list`"
      ref="listEl"
      class="phlix-select__list"
      :class="{ 'is-up': dropUp }"
      role="listbox"
      :aria-label="label"
    >
      <li
        v-for="(o, i) in opts"
        :id="`${baseId}-opt-${i}`"
        :key="o.value"
        class="phlix-select__option"
        :class="{ 'is-active': i === active, 'is-disabled': o.disabled }"
        role="option"
        :aria-selected="o.value === modelValue"
        :aria-disabled="o.disabled || undefined"
        @click="selectIndex(i)"
        @pointermove="!o.disabled && (active = i)"
      >
        <span class="phlix-select__check"><Icon v-if="o.value === modelValue" name="check" /></span>
        {{ o.label }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.phlix-select { position: relative; display: inline-block; }
.phlix-select.is-disabled { opacity: 0.5; }
.phlix-select__trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  height: var(--control-h);
  padding-inline: var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
}
.phlix-select__trigger:hover:not(:disabled) { border-color: var(--border-strong); }
.phlix-select__trigger:focus-visible { outline: none; border-color: var(--accent-ring); box-shadow: 0 0 0 3px var(--accent-soft); }
.phlix-select__trigger:disabled { cursor: not-allowed; }
.phlix-select__value { flex: 1; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.phlix-select__value.is-placeholder { color: var(--text-subtle); }
.phlix-select__caret { color: var(--text-subtle); transition: transform var(--dur-base) var(--ease-out); }
.phlix-select.is-open .phlix-select__caret { transform: rotate(180deg); }

.phlix-select__list {
  position: absolute;
  z-index: 50;
  top: calc(100% + 4px);
  left: 0;
}
.phlix-select__list.is-up {
  top: auto;
  bottom: calc(100% + 4px);
}
.phlix-select__list {
  min-width: 100%;
  max-height: 280px;
  overflow-y: auto;
  padding: var(--space-1);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-3);
}
.phlix-select__option {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  color: var(--text-muted);
  cursor: pointer;
}
.phlix-select__option.is-active { background: var(--surface-3); color: var(--text); }
.phlix-select__option[aria-selected='true'] { color: var(--accent-text); font-weight: var(--font-semibold); }
.phlix-select__option.is-disabled { opacity: 0.45; cursor: not-allowed; }
.phlix-select__check { display: inline-grid; place-items: center; width: 1em; font-size: 1.05em; }

/* ---- glass tone (opt-in) — translucent dark + white text for the player chrome.
   Scoped to `.is-glass` so the default Select (used across the app) is untouched.
   Uses literal rgba()/#fff rather than the light surface tokens so the menus read
   correctly against the dark, transparent player. Hover/active/selected stay
   legible; the focus ring still uses the accent token. */
.phlix-select.is-glass .phlix-select__trigger {
  background: rgba(20, 20, 20, 0.55);
  color: rgba(255, 255, 255, 0.92);
  border-color: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px);
}
.phlix-select.is-glass .phlix-select__trigger:hover:not(:disabled) {
  border-color: rgba(255, 255, 255, 0.35);
  background: rgba(36, 36, 36, 0.7);
}
.phlix-select.is-glass .phlix-select__caret { color: rgba(255, 255, 255, 0.6); }
.phlix-select.is-glass .phlix-select__value.is-placeholder { color: rgba(255, 255, 255, 0.55); }
.phlix-select.is-glass .phlix-select__list {
  background: rgba(20, 20, 20, 0.92);
  border-color: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(16px);
}
.phlix-select.is-glass .phlix-select__option { color: rgba(255, 255, 255, 0.72); }
.phlix-select.is-glass .phlix-select__option.is-active {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.phlix-select.is-glass .phlix-select__option[aria-selected='true'] {
  color: var(--amber-300, var(--accent));
}

@media (prefers-reduced-motion: reduce) {
  .phlix-select__trigger, .phlix-select__caret { transition: none; }
}
</style>
