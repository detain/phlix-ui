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
 *
 * Listbox teleport (phlix-ui-design-016 / S-ui-design-14): the list renders in a
 * `<Teleport to="body">` so a scrolling or overflow-hidden ancestor — the modal
 * body was the canonical victim — can never clip it again. As a body-level fixed
 * panel it anchors through the shared `useAnchoredPlacement` seam (Menu.vue /
 * HelpPopover.vue use the same one): flip-aware placement near the viewport edge,
 * live re-anchoring on scroll/resize while open. The list carries a zero-weight
 * teleport trap-zone (`useTeleportTrapZone`) so the S-07 trap-membership law holds
 * for teleported surfaces; focus stays on the trigger (aria-activedescendant
 * model) — opening or closing the list never moves focus.
 */
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import Icon from '../Icon.vue';
import { normalizeOptions, nextEnabledIndex, edgeEnabledIndex, type SelectionModel, type SelectionValue, type SelectOptionInput } from './listbox';
import { useAnchoredPlacement } from './useAnchoredPlacement';
import { useTeleportTrapZone } from './useFocusTrap';
import { useMessages } from '../../composables/useMessages';
import { errorAria, fieldIds, isInvalid, nameAria, type FormFieldProps } from './formField';

const props = withDefaults(
  // ui-design-056 — `label`, `error` and `labelVisible` are the family contract's
  // props (src/components/ui/formField.ts). `labelVisible` defaults to FALSE here
  // because a Select has always been named, not captioned, and its consumers
  // paint their own captions (FilterBar, the player menus); flipping the default
  // would double the text on every one of them.
  defineProps<
    FormFieldProps & {
      /** ui-design-034 — the family v-model contract (see listbox.ts). */
      modelValue: SelectionModel;
      options: readonly SelectOptionInput[];
      placeholder?: string;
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
    }
  >(),
  { disabled: false, tone: 'default', error: null, labelVisible: false },
);

const { t } = useMessages();

const emit = defineEmits<{
  // ui-design-034 — a selection event always carries the CHOSEN value, so the
  // emit half is `SelectionValue` (never null) while the prop half is
  // `SelectionModel` (may be null). Both halves now spell the shared names.
  (e: 'update:modelValue', v: SelectionValue): void;
  (e: 'change', v: SelectionValue): void;
}>();

const opts = computed(() => normalizeOptions(props.options));
const baseId = useId();
// ui-design-056 — the contract's ids ride the SAME seed the option rows are
// already built from (`${baseId}-opt-0`), so naming the error channel does not
// renumber a single published id. See formField.ts `fieldIds`.
const { labelId, msgId } = fieldIds(baseId);
/** ui-design-056 — accessible-name wiring: the painted label wins, else aria-label. */
const nameAttrs = computed(() => nameAria(props.label, labelId.value, props.labelVisible));
/** Internal dropdown-open state — two-way synced with the external v-model:open
 *  (openModel) at the two choke points below (phlix-ui-design-010): openList /
 *  closeList are the ONLY `isOpen.value =` mutators and each writes the model
 *  back, so every path (trigger click, keyboard, selection, outside-click, the
 *  exposed toggleMenu) is observable by the parent. The parent→child watch
 *  guards keep the child→parent echo a no-op — no oscillation. */
const isOpen = ref(false);
const active = ref(-1);
const rootEl = ref<HTMLElement | null>(null);
const triggerEl = ref<HTMLElement | null>(null);
const listEl = ref<HTMLElement | null>(null);

/** Toggle the dropdown open/closed — exposed for programmatic control (e.g. QualityMenu Q-key). */
function toggleMenu(): void {
  if (isOpen.value) closeList();
  else openList();
}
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

/**
 * Anchored placement (phlix-ui-design-016). The list teleports to <body>, so it
 * can no longer ride `position: absolute` inside the trigger box; instead it is a
 * viewport-fixed panel measured against the trigger through the shared
 * `useAnchoredPlacement` seam (flip near the bottom edge, gutter clamp, live
 * scroll/resize re-anchoring while open — the same helper Menu.vue uses).
 * The trigger's measured width feeds an inline `min-width` so the list keeps its
 * old container-relative sizing ("at least as wide as the control") that
 * `min-width: 100%` provided before the teleport.
 */
const { flipped, style: anchoredStyle, updatePosition } = useAnchoredPlacement(
  triggerEl,
  listEl,
  { gap: 4, fallbackWidth: 200, fallbackHeight: 280 },
  isOpen,
);
/**
 * phlix-ui-design-039 (S-ui-design-31): the public seam. `toggleMenu` drives the
 * widget; `flipped` ports the retired local dropUp signal (see the phlix-ui
 * CHANGELOG: the trigger-list flip is anchored, not guessed) so callers can
 * adapt to an upward-open panel. Expose sits AFTER useAnchoredPlacement because
 * `flipped` must be in scope here.
 */
defineExpose({ toggleMenu, flipped });
const listWidth = ref('');
const listStyle = computed(() =>
  listWidth.value ? { ...anchoredStyle.value, minWidth: listWidth.value } : anchoredStyle.value,
);

/**
 * Zero-weight teleport trap-zone (S-07 trap-membership law): while the list is
 * open it occupies one slot on the shared layer-focus stack and carries
 * `data-focus-trap`, so platform surfaces (e.g. the Tizen back-button route) can
 * find it — without the list ever grabbing focus or installing its own keys.
 */
useTeleportTrapZone(listEl, isOpen);

function openList() {
  if (props.disabled || isOpen.value) return;
  isOpen.value = true;
  // phlix-ui-design-010: write the model back at the choke point so the parent
  // (e.g. QualityMenu's v-model:open relay) observes every open path.
  openModel.value = true;
  active.value = selectedIndex.value >= 0 ? selectedIndex.value : edgeEnabledIndex(opts.value, 'first');
  nextTick(() => {
    // The teleported panel is only measurable once mounted and visible — take
    // the trigger's width (min-width contract) and anchor the box in the same
    // tick, then keep the active option scrolled into view.
    const rect = triggerEl.value?.getBoundingClientRect();
    if (rect) listWidth.value = `${rect.width}px`;
    updatePosition();
    scrollActiveIntoView();
  });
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
  triggerEl.value?.focus();
}
function move(dir: 1 | -1) {
  active.value = nextEnabledIndex(opts.value, active.value, dir);
  nextTick(scrollActiveIntoView);
}
function scrollActiveIntoView() {
  const el = listEl.value?.querySelector<HTMLElement>('.is-active');
  el?.scrollIntoView?.({ block: 'nearest' });
}
/**
 * Pointer-driven highlight (phlix-ui-design-044 / S-design-032). Hovering moved
 * `active` but never scrolled the row into view, so over an already-scrolled
 * list the highlight could land outside the panel — while every keyboard arm
 * (move/Home/End/typeahead) had always carried its row back in. The row under
 * the pointer is the row the eye is on, so it gets the same treatment.
 *
 * The disabled guard stays (a disabled row sets nothing and so scrolls nothing),
 * and the scroll runs on the next tick because `.is-active` is a bound class —
 * the row cannot be found until the re-render moves it.
 */
function highlightAtPointer(i: number) {
  if (opts.value[i]?.disabled) return;
  active.value = i;
  nextTick(scrollActiveIntoView);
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
        // ROTATED by phlix-ui__design::S-design-017 (ui-design-021/027): the
        // key still exits (cancelled, the list stays closed) but the arm must
        // not BLUR — a blur parks focus on <body>. Re-anchor on the trigger:
        // the keydown only reaches here while the trigger has focus, so
        // focus() is the idempotent no-op for the keyboard path and the
        // re-anchor for any other.
        e.preventDefault();
        triggerEl.value?.focus();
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
  if (!isOpen.value) return;
  const target = e.target instanceof Node ? e.target : null;
  // The list is teleported to <body> and is no longer inside rootEl, so a click
  // on an option is not "outside" — test both subtrees (phlix-ui-design-016).
  if (rootEl.value?.contains(target) || listEl.value?.contains(target)) return;
  closeList();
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
  <div ref="rootEl" class="phlix-select" :class="{ 'is-open': isOpen, 'is-disabled': disabled, 'is-invalid': isInvalid(error), 'is-glass': tone === 'glass' }">
    <!-- ui-design-056 — the label is OPT-IN text (labelVisible defaults false: a
         Select has always been named, not captioned). When it does paint it
         becomes the accessible name through `aria-labelledby` below and
         `aria-label` is dropped, so the widget never names itself twice. -->
    <span v-if="label && labelVisible" :id="labelId" class="phlix-select__label">{{ label }}</span>
    <button
      ref="triggerEl"
      type="button"
      class="phlix-select__trigger"
      role="combobox"
      :aria-haspopup="'listbox'"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? `${baseId}-list` : undefined"
      :aria-activedescendant="isOpen ? activeId : undefined"
      :aria-label="nameAttrs['aria-label']"
      :aria-labelledby="nameAttrs['aria-labelledby']"
      v-bind="errorAria(error, msgId)"
      :disabled="disabled"
      @click="isOpen ? closeList() : openList()"
      @keydown="onTriggerKeydown"
    >
      <span class="phlix-select__value" :class="{ 'is-placeholder': selectedIndex < 0 }">
        {{ selectedIndex >= 0 ? selectedLabel : (placeholder ?? t('common.selectPlaceholder')) }}
      </span>
      <Icon name="chevron-down" class="phlix-select__caret" />
    </button>

    <Teleport to="body">
      <!-- phlix-ui__design::S-design-019 (ui-design-024): the list is `v-if`,
           NOT `v-show` — a never-opened Select must not ship its option rows
           into <body>. The trap-zone/anchor seams were built for this timing
           (useTeleportTrapZone re-asserts on the post-mount tick;
           useAnchoredPlacement/updatePosition run from openList's nextTick,
           after the panel exists). Combobox deliberately keeps `v-show`: its
           closed list is a pinned consumer contract (PlaylistPickerModal). -->
      <ul
        v-if="isOpen"
        :id="`${baseId}-list`"
        ref="listEl"
        class="phlix-select__list"
        :class="{ 'is-flipped': flipped, 'is-glass': tone === 'glass' }"
        :style="listStyle"
        role="listbox"
        :aria-label="label"
      >
        <!-- design-016 (finding ui-design-020): an empty options list used to
             open onto a blank floating panel — the listbox existed and said
             nothing. The fallback row follows the sibling Combobox vocabulary
             (`common.noMatches` on a filter miss); an option list that never
             had any entries is a different fact and gets its own key. -->
        <li v-if="opts.length === 0" class="phlix-select__empty" role="presentation">
          {{ t('common.noOptions') }}
        </li>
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
          @pointermove="highlightAtPointer(i)"
        >
          <span class="phlix-select__check"><Icon v-if="o.value === modelValue" name="check" /></span>
          {{ o.label }}
        </li>
      </ul>
    </Teleport>

    <!-- ui-design-056 — the inline-error channel, same shape as Input/AuthField:
         the node is ALWAYS mounted and empty when there is no error, because an
         aria-live region that mounts with its content is not reliably announced.
         Nothing points at it (`aria-describedby` is set only while `error` is
         truthy) and it reserves its own line so the control cannot jump. -->
    <p :id="msgId" class="phlix-select__error" aria-live="polite">{{ error || '' }}</p>
  </div>
</template>

<style scoped>
.phlix-select { position: relative; display: inline-block; }
.phlix-select.is-disabled { opacity: 0.5; }
/* ui-design-056 — opt-in caption. `font: inherit` + the same size/weight/colour
   the Input caption ships, so a page that shows a visible label on one primitive
   and the next reads the same. */
.phlix-select__label {
  display: block;
  margin-bottom: var(--space-1);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text);
}
/* ui-design-056 — the inline-error line. Height is reserved ONLY while it has
   text: the empty node must be zero-height because a Select also lives in the
   player chrome (glass tone), where a permanently reserved line would push the
   menu open. The node itself is still always mounted — that is what makes the
   aria-live announcement reliable. */
.phlix-select__error {
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.2;
  color: var(--error);
}
.phlix-select__error:not(:empty) { min-height: 1em; }
.phlix-select.is-invalid .phlix-select__trigger { border-color: color-mix(in srgb, var(--error) 60%, var(--border)); }
.phlix-select.is-invalid .phlix-select__trigger:focus-visible { box-shadow: 0 0 0 3px var(--error-bg); }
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
/* S-design-041 (ui-design-057): `start`, not physical `left` — the trigger
   value truncates toward the inline end, so it must mirror under dir=rtl. */
.phlix-select__value { flex: 1; text-align: start; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.phlix-select__value.is-placeholder { color: var(--text-subtle); }
.phlix-select__caret { color: var(--text-subtle); transition: transform var(--dur-base) var(--ease-out); }
.phlix-select.is-open .phlix-select__caret { transform: rotate(180deg); }

.phlix-select__list {
  position: fixed;
  /* Overlay z-scale SSOT (shared with Menu/Modal/CommandPalette, whose trio
     ordering is pinned by Menu.test.ts): modal 1000 < menu 1050 < listbox 1060
     < palette 1100. A teleported listbox must float ABOVE the modal it was
     opened from — that is the whole point of the teleport — and stay below the
     command palette. Declared as a named token + literal fallback so the tier
     survives without the token layer, same shape as its siblings. */
  z-index: var(--phlix-z-listbox, 1060);
  top: 0;
  left: 0; /* real position is the inline top/left from useAnchoredPlacement */
  max-height: min(280px, calc(100dvh - 16px));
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
/* design-016: the empty-list fallback row — muted, non-interactive (role=
   presentation, same shape as Combobox's `.phlix-combobox__empty`). */
.phlix-select__empty {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-subtle);
  font-style: italic;
}
.phlix-select__check { display: inline-grid; place-items: center; width: 1em; font-size: 1.05em; }

/* ---- glass tone (opt-in) — translucent dark + white text for the player chrome.
   Scoped to `.is-glass` so the default Select (used across the app) is untouched.
   Uses literal rgba()/#fff rather than the light surface tokens so the menus read
   correctly against the dark, transparent player. Hover/active/selected stay
   legible; the focus ring still uses the accent token. The trigger keeps the
   root-level `.phlix-select.is-glass` selector, but the LIST now lives on <body>
   (phlix-ui-design-016) — its rule binds the class on the list itself. */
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
.phlix-select__list.is-glass {
  background: rgba(20, 20, 20, 0.92);
  border-color: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(16px);
}
.phlix-select__list.is-glass .phlix-select__option { color: rgba(255, 255, 255, 0.72); }
.phlix-select__list.is-glass .phlix-select__option.is-active {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.phlix-select__list.is-glass .phlix-select__option[aria-selected='true'] {
  color: var(--amber-300, var(--accent));
}

@media (prefers-reduced-motion: reduce) {
  .phlix-select__trigger, .phlix-select__caret { transition: none; }
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Same static approximation Input.vue and AuthField.vue ship for the invalid
     border, so the family degrades identically. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .phlix-select.is-invalid .phlix-select__trigger { border-color: rgb(160, 71, 62); }
}
</style>
