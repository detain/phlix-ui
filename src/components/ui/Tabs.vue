<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Tabs (R0.4e) — accessible tabs with roving tabindex + automatic activation.
 *
 *   <Tabs v-model="tab" :tabs="[{value:'a',label:'A'},{value:'b',label:'B'}]">
 *     <template #a>Panel A</template><template #b>Panel B</template>
 *   </Tabs>
 *
 * role=tablist/tab/tabpanel; Left/Right move (skip disabled, wrap), Home/End;
 * selecting moves focus; panel is labelled by its tab — but only when a tab
 * actually carries the modelValue (phlix-ui-design-042): a stale modelValue
 * renders the fallback panel, and labelling it after an id that was never
 * emitted would dangle. The tablist is never unnamed either: an omitted
 * `label` prop resolves the catalog default `tabs.defaultLabel`. Only the
 * active tab carries aria-controls (phlix-ui-design-045): exactly one panel
 * div is rendered at a time (v-if below), so aria-controls is bound to
 * undefined — and thus removed — on every tab whose panel is not currently
 * in the document.
 */
import { computed, ref, useId } from 'vue';
import Icon, { type IconName } from '../Icon.vue';
import { nextEnabledIndex } from './listbox';
import { useMessages } from '../../composables/useMessages';

export interface TabItem {
  value: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /**
   * Purely-visual dim (S24). A muted tab looks dimmed but stays FULLY
   * interactive — it is NOT disabled: no `disabled`/`aria-disabled` attribute,
   * no `pointer-events` change, no tabindex change. It remains clickable and
   * keyboard-operable, and the listbox nav (`nextEnabledIndex`) ignores it
   * because that helper keys off `disabled` only.
   */
  muted?: boolean;
  /**
   * Small count pill rendered after the label (R13-02 — Settings uses it for
   * per-tab unsaved-change counts). Purely additive: it never affects
   * interactivity, and screen readers read it as part of the tab name.
   */
  badge?: number;
}

const props = withDefaults(
  defineProps<{ modelValue: string; tabs: readonly TabItem[]; label?: string }>(),
  {},
);
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>();

const { t } = useMessages();

const baseId = useId();
const listEl = ref<HTMLElement | null>(null);

const activeIndex = computed(() => props.tabs.findIndex((t) => t.value === props.modelValue));
// phlix-ui-design-042 (ui-design-058): the tablist is never unnamed — an
// omitted `label` prop resolves the catalog default (same posture as
// help.defaultTitle), so the fallback is localizable instead of absent.
const listLabel = computed(() => props.label ?? t('tabs.defaultLabel'));
// …and the panel's label relation is match-guarded: `modelValue` is free to
// hold a stale value no tab carries (v-if still renders the fallback panel),
// and labelling it after `tabId(modelValue)` would dangle at an id that was
// never emitted. Only a tab that exists may label the panel.
const activeTab = computed(() => props.tabs.find((tab) => tab.value === props.modelValue));
const tabId = (v: string) => `${baseId}-tab-${v}`;
const panelId = (v: string) => `${baseId}-panel-${v}`;
// listbox helper operates on {disabled} shapes — TabItem qualifies.
const asOpts = computed(() => props.tabs.map((t) => ({ value: t.value, label: t.label, disabled: t.disabled })));

function select(v: string) {
  const t = props.tabs.find((x) => x.value === v);
  if (!t || t.disabled) return;
  if (v !== props.modelValue) emit('update:modelValue', v);
}
function focusTabAt(index: number) {
  listEl.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
}

function onKeydown(e: KeyboardEvent) {
  let to: number;
  switch (e.key) {
    case 'ArrowRight': case 'ArrowDown': to = nextEnabledIndex(asOpts.value, activeIndex.value, 1); break;
    case 'ArrowLeft': case 'ArrowUp': to = nextEnabledIndex(asOpts.value, activeIndex.value, -1); break;
    case 'Home': to = nextEnabledIndex(asOpts.value, -1, 1); break;
    case 'End': to = nextEnabledIndex(asOpts.value, 0, -1); break;
    default: return;
  }
  // phlix-ui-design-008: a move that lands where we already are (single tab,
  // Home/End at the edge, all siblings disabled) is a no-op — release the key
  // so the spatial engine / Tab carries focus out of the tablist instead of
  // swallowing it. Real moves are still claimed exactly as before.
  if (to >= 0 && to !== activeIndex.value) {
    e.preventDefault();
    select(props.tabs[to].value);
    focusTabAt(to);
  }
}
</script>

<template>
  <div class="phlix-tabs">
    <div ref="listEl" class="phlix-tabs__list" role="tablist" :aria-label="listLabel" @keydown="onKeydown">
      <button
        v-for="t in tabs"
        :id="tabId(t.value)"
        :key="t.value"
        type="button"
        role="tab"
        class="phlix-tabs__tab"
        :class="{ 'is-active': t.value === modelValue, 'is-muted': t.muted }"
        :aria-selected="t.value === modelValue"
        :aria-controls="modelValue && t.value === modelValue ? panelId(t.value) : undefined"
        :tabindex="t.value === modelValue ? 0 : -1"
        :disabled="t.disabled"
        @click="select(t.value)"
      >
        <Icon v-if="t.icon" :name="t.icon" class="phlix-tabs__icon" />
        {{ t.label }}
        <span v-if="t.badge" class="phlix-tabs__badge">{{ t.badge }}</span>
      </button>
    </div>
    <div
      v-if="modelValue"
      :id="panelId(modelValue)"
      class="phlix-tabs__panel"
      role="tabpanel"
      :aria-labelledby="activeTab ? tabId(activeTab.value) : undefined"
      tabindex="0"
    >
      <slot :name="modelValue"><slot /></slot>
    </div>
  </div>
</template>

<style scoped>
.phlix-tabs__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  border-bottom: 1px solid var(--border-subtle);
}
.phlix-tabs__tab {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-muted);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  cursor: pointer;
  transition: color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);
}
.phlix-tabs__tab:hover:not(:disabled) { color: var(--text); }
.phlix-tabs__tab.is-active { color: var(--accent-text); border-bottom-color: var(--accent-text); }
/* S24: purely-visual dim for an all-advanced tab while Advanced mode is off.
   ONLY opacity — deliberately NO pointer-events / cursor / disabled — so the
   tab stays fully clickable and keyboard-operable. */
.phlix-tabs__tab.is-muted { opacity: 0.5; }
.phlix-tabs__tab:disabled { opacity: 0.45; cursor: not-allowed; }
.phlix-tabs__tab:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--accent-ring); border-radius: var(--radius-sm); }
.phlix-tabs__icon { font-size: 1.1em; }
/* Unsaved-count pill (R13-02). Accent-filled so it reads as "action owed
   here" against the muted tab text, without changing the tab's weight. */
.phlix-tabs__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25em;
  padding: 0 0.35em;
  border-radius: 999px;
  font-size: var(--text-xs, 0.75rem);
  line-height: 1.4;
  color: var(--accent-contrast);
  background: var(--accent);
}
.phlix-tabs__panel { padding-top: var(--space-5); }
/* CU-119: the panel is tabindex=0 for scrollable content, so it must keep a
   focus indicator. Removing the UA outline left keyboard users with a scroll
   region that gives no visible focus cue — replace, don't erase (ui review
   webux #15). Inset ring = the house :focus-visible idiom, drawn inside so
   panel overflow never clips it. */
.phlix-tabs__panel:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--accent-ring);
  border-radius: var(--radius-sm);
}
@media (prefers-reduced-motion: reduce) {
  .phlix-tabs__tab { transition: none; }
}
</style>
