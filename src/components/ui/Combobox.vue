<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Combobox — accessible filterable single-select (R0.4c).
 *
 *   <Combobox v-model="genre" :options="genres" placeholder="Add a genre…" />
 *
 * Text input (role=combobox, aria-autocomplete=list, aria-expanded/controls/
 * activedescendant) over a filtered listbox. Type to filter; Up/Down move;
 * Enter selects; Esc reverts + closes; click-outside / blur closes. The query
 * reverts to the selected label when no choice is committed. Reduced-motion aware.
 *
 * Listbox teleport (phlix-ui-design-016 / S-ui-design-14): the list renders in a
 * `<Teleport to="body">` so a scrolling or overflow-hidden ancestor can never
 * clip it, anchored viewport-fixed through the shared `useAnchoredPlacement`
 * seam (flip-aware near the viewport edge, live re-anchor on scroll/resize while
 * open — same helper as Select.vue / Menu.vue) and wrapped in a zero-weight
 * `useTeleportTrapZone` for the S-07 trap-membership law. The list stays `v-show`
 * (NOT v-if): it remains in the DOM while closed — consumers (PlaylistPickerModal)
 * query its options with the combobox shut, and that contract survives the
 * teleport because a teleported element still lives on <body> when hidden.
 * RE-AFFIRMED by phlix-ui__design::S-design-019: Select's list WAS rotated to
 * `v-if` there (a never-opened Select now ships zero option rows) and Combobox
 * was deliberately EXCLUDED — the closed-list read is real (PlaylistPickerModal
 * .test.ts `renderedOptions()` queries `.phlix-combobox__option` without ever
 * opening) and pinned in Combobox.test.ts ("the CLOSED combobox keeps its
 * options in the document"). Do not v-if this list without re-checking that
 * consumer.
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
  // props (src/components/ui/formField.ts). `labelVisible` defaults false for the
  // same reason it does in Select: the widget has always been named, not
  // captioned, and its consumers own the caption.
  defineProps<
    FormFieldProps & {
      /** ui-design-034 — the family v-model contract (see listbox.ts). */
      modelValue: SelectionModel;
      options: readonly SelectOptionInput[];
      placeholder?: string;
      disabled?: boolean;
    }
  >(),
  { disabled: false, error: null, labelVisible: false },
);

const { t } = useMessages();

const emit = defineEmits<{
  // ui-design-034 — the nullability here was a lie: Combobox's only emit site
  // (select()) passes `o.value`, a SelectionValue, and there is no clear-to-
  // null affordance in the widget. Declaring `| null` forced every consumer to
  // null-guard a callback that cannot deliver null. The emit half is the value
  // the user chose; the nullable prop half stays `SelectionModel`.
  (e: 'update:modelValue', v: SelectionValue): void;
  (e: 'change', v: SelectionValue): void;
}>();

const opts = computed(() => normalizeOptions(props.options));
const baseId = useId();
// ui-design-056 — same seed as the option rows (`${baseId}-opt-0`), so the error
// channel adds ids without renumbering the ones already published.
const { labelId, msgId } = fieldIds(baseId);
/** ui-design-056 — accessible-name wiring: the painted label wins, else aria-label. */
const nameAttrs = computed(() => nameAria(props.label, labelId.value, props.labelVisible));
/**
 * phlix-ui-design-039 (S-ui-design-31): open state is a defineModel, matching
 * Select.vue's openModel — the widget accepts `v-model:open`, and external
 * flips run the SAME lifecycle (listener/seed/anchor via the immediate watcher
 * below) as internal ones. Uncontrolled use keeps working via the default.
 */
const open = defineModel<boolean>('open', { default: false });
const active = ref(-1);
const query = ref('');
const dirty = ref(false); // true once the user edits the query (vs. showing the selection)
const rootEl = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLInputElement | null>(null);
const listEl = ref<HTMLElement | null>(null);

const selectedLabel = computed(() => opts.value.find((o) => o.value === props.modelValue)?.label ?? '');

const filtered = computed(() => {
  if (!dirty.value || query.value.trim() === '') return opts.value;
  const q = query.value.toLowerCase();
  return opts.value.filter((o) => o.label.toLowerCase().includes(q));
});
const activeId = computed(() => (active.value >= 0 ? `${baseId}-opt-${active.value}` : undefined));

/**
 * Anchored placement (phlix-ui-design-016). Teleported to <body>, the list is a
 * viewport-fixed panel measured against the field box (rootEl wraps exactly the
 * field once the list leaves); flip-aware placement and scroll/resize re-anchoring
 * come from the same seam Select.vue / Menu.vue use. The field's measured width
 * feeds an inline `min-width`, preserving the old `min-width: 100%` contract.
 */
const { flipped, style: anchoredStyle, updatePosition } = useAnchoredPlacement(
  rootEl,
  listEl,
  { gap: 4, fallbackWidth: 200, fallbackHeight: 280 },
  open,
);
const listWidth = ref('');
const listStyle = computed(() =>
  listWidth.value ? { ...anchoredStyle.value, minWidth: listWidth.value } : anchoredStyle.value,
);

/** Zero-weight teleport trap-zone while open (S-07 trap-membership law). */
useTeleportTrapZone(listEl, open);

/** Measure the field and anchor the (mounted) panel — one step after opening
 *  or re-filtering so the fixed listbox never drifts from its trigger. */
function syncPlacement() {
  const rect = rootEl.value?.getBoundingClientRect();
  if (rect) listWidth.value = `${rect.width}px`;
  updatePosition();
}

watch(
  () => props.modelValue,
  // phlix-ui-design-037: `dirty` encodes query ownership. While the query only
  // mirrors the selection (dirty=false) an external model change must heal the
  // input text immediately — even with the list open — or a revert landing after
  // a reopen leaves a ghost echo of the rejected label. A user-owned in-flight
  // filter (dirty=true) is never clobbered; it reconciles on settle because
  // selectIndex/revertAndClose re-sync query to the committed label.
  () => { if (!open.value || !dirty.value) query.value = selectedLabel.value; },
  { immediate: true },
);

/**
 * Open-side init extracted from openList (phlix-ui-design-035 / S-ui-design-27)
 * so the `immediate` watcher below owns it: a list that is open initializes
 * identically whether the open came from a caller today or from a future
 * mounted-open path — outside-pointer listener armed, active row seeded,
 * placement measured, active option scrolled into view. All current callers
 * (openList, onInput) seed `active` synchronously before this watcher's flush,
 * so the seed guard is a forward seam, not live behavior.
 */
function initOpenList() {
  document.addEventListener('pointerdown', onDocPointer, true);
  if (active.value < 0) active.value = filtered.value.findIndex((o) => !o.disabled);
  nextTick(() => {
    syncPlacement();
    scrollActiveIntoView();
  });
}
function teardownOpenList() {
  document.removeEventListener('pointerdown', onDocPointer, true);
}
/**
 * The row of the CURRENT SELECTION inside `filtered` (the label-substring view
 * of `options`) — or -1 when it is filtered away. All row addressing in this
 * component (template @click/@pointermove, keydown atEdge/Enter, move()) lives
 * in FILTERED index space; openList seeds through this named seam instead of
 * re-inlining the lookup. phlix-ui-design-005 (S-ui-once-06 follow-up in
 * S-ui-design-31) — pinned in Combobox.test.ts. (Disclosure for the record:
 * the seed expression was already filtered-space at base; this extraction
 * names the law and removes a dead master-index write in selectIndex, it is
 * not a behavior change. The genuine a11y cures for this suite are the
 * label-scope fixes shipped with the a11y CI job.)
 */
const scopedIndex = computed(() => {
  const o = opts.value.find((x) => x.value === props.modelValue);
  return o ? filtered.value.indexOf(o) : -1;
});
function openList() {
  if (props.disabled || open.value) return;
  open.value = true;
  active.value = scopedIndex.value;
  if (active.value < 0) active.value = filtered.value.findIndex((o) => !o.disabled);
}
function revertAndClose() {
  query.value = selectedLabel.value;
  dirty.value = false;
  open.value = false;
}
/** Close from the INPUT's own key handlers (Escape/Tab). phlix-ui-design-005
 *  (S-ui-once-06 follow-up): a filtered query reverts on Escape/Tab EXACTLY as
 *  the two named pins in Combobox.test.ts have always required — this is the
 *  pre-existing repo law, deliberately NOT changed here. The model watcher
 *  (initOpenList/teardownOpenList) is the single lifecycle seam: an externally
 *  driven close (parent flips `open` false) tears down without reverting, since
 *  revert is a USER-abandonment semantic owned by the widget's own paths.
 */
function selectIndex(i: number) {
  const o = filtered.value[i];
  if (!o || o.disabled) return;
  if (o.value !== props.modelValue) {
    emit('update:modelValue', o.value);
    emit('change', o.value);
  }
  query.value = o.label;
  dirty.value = false;
  open.value = false;
  inputEl.value?.focus();
}
function move(dir: 1 | -1) {
  if (filtered.value.length === 0) return;
  active.value = nextEnabledIndex(filtered.value, active.value, dir);
  nextTick(scrollActiveIntoView);
}
function scrollActiveIntoView() {
  listEl.value?.querySelector<HTMLElement>('.is-active')?.scrollIntoView?.({ block: 'nearest' });
}
/**
 * Pointer-driven highlight (phlix-ui-design-044 / S-design-032). Hovering moved
 * `active` but never scrolled the row into view, so over an already-scrolled
 * list the highlight could land outside the panel — while `move()` and the
 * open-side init had always carried their row back in. The row under the
 * pointer is the row the eye is on, so it gets the same treatment.
 *
 * The index is FILTERED-space, as all row addressing here is (see `scopedIndex`).
 * The disabled guard stays (a disabled row sets nothing and so scrolls nothing),
 * and the scroll runs on the next tick because `.is-active` is a bound class —
 * the row cannot be found until the re-render moves it.
 */
function highlightAtPointer(i: number) {
  if (filtered.value[i]?.disabled) return;
  active.value = i;
  nextTick(scrollActiveIntoView);
}

function onInput() {
  query.value = inputEl.value?.value ?? '';
  dirty.value = true;
  open.value = true;
  active.value = edgeEnabledIndex(filtered.value, 'first');
  // Filtering changes the panel height; a flipped panel would overflow upward
  // past its anchor, so re-measure/re-anchor in the same tick the rows change.
  nextTick(syncPlacement);
}
function onKeydown(e: KeyboardEvent) {
  if (props.disabled) return;
  switch (e.key) {
    case 'ArrowDown':
    case 'ArrowUp': {
      // phlix-ui-design-008: leave-the-widget rule. While OPEN, an outward
      // arrow at the enabled edge (or over an empty/nowhere-active list)
      // cannot be consumed inside — release it (no preventDefault) so the
      // spatial engine / Tab can carry focus out; the list stays open for
      // pointer use (Enter still selects the highlighted row, design-29 law).
      // While CLOSED the arrow keeps entry behavior (opens, APG).
      if (!open.value) { e.preventDefault(); openList(); break; }
      const down = e.key === 'ArrowDown';
      const atEdge =
        filtered.value.length === 0 ||
        active.value < 0 ||
        active.value === edgeEnabledIndex(filtered.value, down ? 'last' : 'first');
      if (atEdge) break; // release at the enabled edge — no swallow
      e.preventDefault();
      move(down ? 1 : -1);
      break;
    }
    case 'Enter': if (open.value && active.value >= 0) { e.preventDefault(); selectIndex(active.value); } break;
    case 'Escape':
      if (open.value) { e.preventDefault(); revertAndClose(); }
      else {
        // phlix-ui-design-008 pin (d): with nothing open to close, Escape
        // exits the widget. ROTATED by phlix-ui__design::S-design-017
        // (ui-design-021/027): it still exits (cancelled, the list stays
        // closed) but it must not BLUR — a blur parks focus on <body>. The
        // keydown only reaches here while the input has focus, so focus() is
        // the idempotent no-op (it cannot re-trigger @focus → openList).
        e.preventDefault();
        inputEl.value?.focus();
      }
      break;
    case 'Tab': if (open.value) revertAndClose(); break;
  }
}

function onDocPointer(e: PointerEvent) {
  if (!open.value) return;
  const target = e.target instanceof Node ? e.target : null;
  // The list is teleported to <body> and no longer inside rootEl, so a click on
  // an option is not "outside" — both subtrees count as inside (design-016).
  if (rootEl.value?.contains(target) || listEl.value?.contains(target)) return;
  revertAndClose();
}
watch(open, (v) => (v ? initOpenList() : teardownOpenList()), { immediate: true });
onBeforeUnmount(teardownOpenList);

/**
 * phlix-ui-design-039 (S-ui-design-31): public seam parity with Select/Menu —
 * `toggleList` drives the widget; `flipped` ports the retired local dropUp
 * signal (anchored placement, see the phlix-ui CHANGELOG) so callers can adapt
 * to an upward-open panel.
 */
function toggleList(): void {
  if (open.value) revertAndClose();
  else openList();
}
defineExpose({ toggleList, flipped });
</script>

<template>
  <div ref="rootEl" class="phlix-combobox" :class="{ 'is-open': open, 'is-disabled': disabled, 'is-invalid': isInvalid(error) }">
    <!-- ui-design-056 — opt-in caption; when it paints it becomes the accessible
         name via aria-labelledby and aria-label is dropped (one name, never two). -->
    <span v-if="label && labelVisible" :id="labelId" class="phlix-combobox__label">{{ label }}</span>
    <div class="phlix-combobox__field">
      <Icon name="search" class="phlix-combobox__search" />
      <input
        ref="inputEl"
        class="phlix-combobox__input"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        :aria-expanded="open"
        :aria-controls="open ? `${baseId}-list` : undefined"
        :aria-activedescendant="open ? activeId : undefined"
        :aria-label="nameAttrs['aria-label']"
        :aria-labelledby="nameAttrs['aria-labelledby']"
        v-bind="errorAria(error, msgId)"
        :placeholder="placeholder ?? t('common.searchPlaceholder')"
        :disabled="disabled"
        :value="query"
        @input="onInput"
        @focus="openList"
        @keydown="onKeydown"
      />
      <Icon name="chevron-down" class="phlix-combobox__caret" />
    </div>

    <Teleport to="body">
      <ul
        v-show="open"
        :id="`${baseId}-list`"
        ref="listEl"
        class="phlix-combobox__list"
        :class="{ 'is-flipped': flipped }"
        :style="listStyle"
        role="listbox"
        :aria-label="label"
      >
        <li
          v-for="(o, i) in filtered"
          :id="`${baseId}-opt-${i}`"
          :key="o.value"
          class="phlix-combobox__option"
          :class="{ 'is-active': i === active, 'is-disabled': o.disabled }"
          role="option"
          :aria-selected="o.value === modelValue"
          :aria-disabled="o.disabled || undefined"
          @click="selectIndex(i)"
          @pointermove="highlightAtPointer(i)"
        >
          <span class="phlix-combobox__check"><Icon v-if="o.value === modelValue" name="check" /></span>
          {{ o.label }}
        </li>
        <li v-if="filtered.length === 0" class="phlix-combobox__empty" role="presentation">{{ t('common.noMatches') }}</li>
      </ul>
    </Teleport>

    <!-- ui-design-056 — the inline-error channel, same shape as Input/AuthField:
         always mounted, empty when valid, described only while `error` is set. -->
    <p :id="msgId" class="phlix-combobox__error" aria-live="polite">{{ error || '' }}</p>
  </div>
</template>

<style scoped>
.phlix-combobox { position: relative; display: inline-block; }
.phlix-combobox.is-disabled { opacity: 0.5; }
/* ui-design-056 — opt-in caption + the family's inline-error line. Mirrors the
   Select rules of the same names: caption sized/coloured like Input's, error
   height reserved ONLY when it carries text (the empty node must stay
   zero-height so the always-mounted aria-live region costs nothing in a dense
   filter bar), invalid border/ring on the field. */
.phlix-combobox__label {
  display: block;
  margin-bottom: var(--space-1);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text);
}
.phlix-combobox__error {
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.2;
  color: var(--error);
}
.phlix-combobox__error:not(:empty) { min-height: 1em; }
.phlix-combobox.is-invalid .phlix-combobox__input { border-color: color-mix(in srgb, var(--error) 60%, var(--border)); }
.phlix-combobox.is-invalid .phlix-combobox__input:focus-visible { box-shadow: 0 0 0 3px var(--error-bg); }
.phlix-combobox__field { position: relative; display: flex; align-items: center; }
.phlix-combobox__search {
  position: absolute; left: var(--space-3); color: var(--text-subtle); pointer-events: none; font-size: 1.05em;
}
.phlix-combobox__input {
  width: 100%;
  height: var(--control-h);
  padding-left: calc(var(--control-pad-x) + 1.4em);
  padding-right: calc(var(--control-pad-x) + 1.4em);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  outline: none;
  transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
}
.phlix-combobox__input::placeholder { color: var(--text-subtle); }
.phlix-combobox__input:focus-visible { border-color: var(--accent-ring); box-shadow: 0 0 0 3px var(--accent-soft); }
.phlix-combobox__input:disabled { cursor: not-allowed; }
.phlix-combobox__caret { position: absolute; right: var(--space-3); color: var(--text-subtle); pointer-events: none;
  transition: transform var(--dur-base) var(--ease-out); }
.phlix-combobox.is-open .phlix-combobox__caret { transform: rotate(180deg); }

.phlix-combobox__list {
  position: fixed;
  /* Overlay z-scale SSOT (shared with Menu/Modal/CommandPalette, trio ordering
     pinned by Menu.test.ts): modal 1000 < menu 1050 < listbox 1060 < palette
     1100. The teleported listbox must float above the modal it was opened from;
     named token + literal fallback, same shape as the sibling tiers. */
  z-index: var(--phlix-z-listbox, 1060);
  top: 0;
  left: 0; /* real position is the inline top/left from useAnchoredPlacement */
  max-height: min(280px, calc(100dvh - 16px));
  overflow-y: auto; padding: var(--space-1);
  border-radius: var(--radius-md); background: var(--surface-2);
  border: 1px solid var(--border-strong); box-shadow: var(--shadow-3);
}
.phlix-combobox__option {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-3); border-radius: var(--radius-sm);
  font-size: var(--text-sm); color: var(--text-muted); cursor: pointer;
}
.phlix-combobox__option.is-active { background: var(--surface-3); color: var(--text); }
.phlix-combobox__option[aria-selected='true'] { color: var(--accent-text); font-weight: var(--font-semibold); }
.phlix-combobox__option.is-disabled { opacity: 0.45; cursor: not-allowed; }
.phlix-combobox__check { display: inline-grid; place-items: center; width: 1em; font-size: 1.05em; }
.phlix-combobox__empty { padding: var(--space-3); font-size: var(--text-sm); color: var(--text-subtle); text-align: center; }
@media (prefers-reduced-motion: reduce) {
  .phlix-combobox__input, .phlix-combobox__caret { transition: none; }
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Same static approximation Input.vue / AuthField.vue / Select.vue ship. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .phlix-combobox.is-invalid .phlix-combobox__input { border-color: rgb(160, 71, 62); }
}
</style>
