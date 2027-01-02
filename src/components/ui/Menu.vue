<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Menu — accessible dropdown menu primitive (Wave 2 / Step 11.1).
 *
 *   <Menu v-model:open="menuOpen" :items="items">
 *     <IconButton name="more-vertical" label="Actions" />
 *   </Menu>
 *
 * Trigger slot: the element that opens the menu.
 * items: MenuItem[] — label, disabled?, danger?, onClick?
 *
 * Keyboard: Arrow Up/Down/Home/End/Enter/Space/Escape/Tab + printable-key
 * typeahead (ui-design-059 / S-design-043: while the panel is open, typing a
 * letter jumps to the first enabled item whose label starts with the typed
 * prefix — the same arm Select's type-to-jump uses, shared via listbox.ts).
 *
 * Tab carries TWO contracts and `layerFocusDepth()` picks between them — the
 * trap-owner choice phlix-ui-design-043 asked to have named (S-design-031):
 *   • depth === 1 (page context) — Tab LEAVES. The design-017 law: no
 *     preventDefault, no refocus; the panel closes and focus continues in
 *     document order.
 *   • depth > 1 (the panel sits under an outer trap, e.g. a Menu inside a
 *     Modal) — Tab is a PERMANENT cage. Every press is swallowed and cycles
 *     the enabled rows; the panel never closes on Tab and focus never leaves
 *     it. Deliberate, not an oversight: the panel is teleported out of the
 *     host trap's subtree, so the outer trap cannot see a bare Tab, and the
 *     page-level leave arm would close the panel and strand focus in a
 *     detached node (the design-009 measurement: focus yanked to
 *     `.phlix-modal__close`). Escape is therefore the ONLY exit from a nested
 *     panel — it closes the panel alone and refocuses the trigger, leaving
 *     the outer trap intact. Pinned in Menu.test.ts: a repeated-Tab leg
 *     asserting the cage never opens (depth stays 2 across full cycles) and
 *     that Escape, and only Escape, gets out.
 *
 * Roving tabindex (only active item has tabindex=0).
 * Click outside / Escape / select all close.
 * Teleported to <body> so overflow:hidden ancestors don't clip it.
 * Flips at viewport edges.
 * Reduced-motion aware.
 */
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { useMessages } from '../../composables/useMessages';
import { FOCUSABLE, layerFocusDepth, useTeleportTrapZone } from './useFocusTrap';
import { useAnchoredPlacement } from './useAnchoredPlacement';
/**
 * Row-index math comes from the shared listbox helpers, not a Menu-local twin
 * (ui-design-017 / S-design-013). `nextMenuIndex`/`edgeMenuIndex` lived here as
 * verbatim copies — the comment they carried even admitted they "Mirro[red] the
 * listbox.ts fix", which is the whole problem: every fix to that law had to be
 * applied twice, and the pair had already drifted twice before phlix-ui-design-039
 * hand-synced them. The helpers now take the structural `Disableable` shape, so a
 * `MenuItem` (which has no `value`) feeds them directly — that missing seam, not
 * any Menu-specific need, is why the twins existed at all. Pinned in Menu.test.ts.
 */
import { edgeEnabledIndex, nextEnabledIndex, createTypeahead } from './listbox';

const { t } = useMessages();

export interface MenuItem {
  /** Stable dispatch id — consumers switch on this, never on the (translated) label. */
  key?: string;
  label: string;
  disabled?: boolean;
  danger?: boolean;
  onClick?: () => void;
}

const props = withDefaults(
  defineProps<{
    items: readonly MenuItem[];
  }>(),
  {},
);

// phlix-ui-design-039 (S-ui-design-31): the trigger's open state is a
// defineModel, not the props.open + emit('update:open') pair it was. The
// external contract is IDENTICAL (`:open` prop + `update:open`, v-model:open
// works exactly as before) — but the state is now ONE canonical ref that
// also feeds placement/trap-zone/focus seams directly, matching Select.vue's
// openModel. The `emit` below can no longer carry 'update:open' (defineModel
// owns that event), so the emits declaration narrows to 'select' alone.
const isOpen = defineModel<boolean>('open', { default: false });

const emit = defineEmits<{
  (e: 'select', item: MenuItem, index: number): void;
}>();

const baseId = useId();
const menuId = computed(() => `${baseId}-menu`);

const triggerEl = ref<HTMLElement | null>(null);
const menuEl = ref<HTMLElement | null>(null);
const activeIndex = ref(-1);
/**
 * Printable-key typeahead (ui-design-059 / S-design-043): the buffer, the
 * idle window and the miss-clears-the-buffer law all live in listbox's
 * shared arm — the same one Select.vue delegates to — so a fix to the jump
 * math lands once. The arm owns NOTHING but the buffer: opening and focus
 * stay here, because Menu's contract differs from Select's (typing acts on
 * an ALREADY-OPEN panel; it never opens a closed one).
 */
const typeahead = createTypeahead();
/**
 * Anchored placement (phlix-ui-design-014 / S-ui-design-12). The list is
 * `position: fixed` and teleported to <body>, so it CANNOT use `top: 100%`
 * relative to the trigger (that resolves to 100vh — off-screen); the
 * composable measures the trigger + list and anchors it right at the
 * trigger, flipping at viewport edges, and re-anchors on scroll/resize
 * while open. `flipped` drives the `is-flipped` class; `menuStyle` is the
 * inline `top`/`left`. Shared with HelpPopover.vue and (planned)
 * S-ui-design-14 via {@see useAnchoredPlacement}.
 */
const { flipped, style: menuStyle, updatePosition } = useAnchoredPlacement(
  triggerEl,
  menuEl,
  { gap: 4, fallbackWidth: 200, fallbackHeight: 280 },
  isOpen,
);

/**
 * Focus discipline (phlix-ui-design-035): user-action opens (trigger click,
 * ArrowUp/Down) move focus into the panel; an open that arrives via props at
 * mount (deep link, restored state) must NOT steal it. The toggle paths set
 * this before flipping `isOpen`; {@link initOpenPanel} consumes it inside the
 * same nextTick so focus still lands AFTER the placement measure, exactly as
 * when both lines sat in openMenu.
 */
let pendingOpenFocus = false;

function openMenu() {
  if (isOpen.value) return;
  pendingOpenFocus = true;
  isOpen.value = true;
  typeahead.dispose();
  activeIndex.value = edgeEnabledIndex(props.items, 'first');
}

/**
 * Close the menu. `refocusTrigger` keeps the dialog semantics for the paths
 * that OWN focus (trigger toggle, item select, Escape, outside pointer): focus
 * returns to the trigger. phlix-ui-design-017 — Tab is the exception: pressing
 * Tab declares intent to move ON, so that path passes false and focus continues
 * in document order instead of being yanked back to the trigger.
 */
function closeMenu(refocusTrigger = true) {
  isOpen.value = false;
  activeIndex.value = -1;
  typeahead.dispose();
  if (!refocusTrigger) return;
  // phlix-ui__design::S-design-017 (ui-design-021/027): this used to search
  // with a hardcoded 'button,[contenteditable]' twin, so an `a[href]`,
  // `div[role=button]` or other custom trigger never regained focus on close
  // and it parked on <body>. The focus trap's OWN selector is the single
  // source now — exported from useFocusTrap.ts for this internal reuse.
  // r1 minor cure: FOCUSABLE carries no [contenteditable] clause, so a bare
  // contenteditable trigger (which the old twin matched) regressed to a body
  // park. Extending FOCUSABLE is NOT safe: it is the trap's Tab ring, the
  // spatial engine's trap-scope map and resolveOverlayLanding's tabindex
  // fix-up all at once — widening it would change traversal in every overlay.
  // The editable case is therefore restored LOCALLY, as a fallback that runs
  // only when the shared-selector lookup finds nothing.
  const restoreTarget =
    triggerEl.value?.querySelector<HTMLElement>(FOCUSABLE) ??
    triggerEl.value?.querySelector<HTMLElement>('[contenteditable]:not([contenteditable="false"])');
  restoreTarget?.focus?.();
}

function toggleMenu() {
  isOpen.value ? closeMenu() : openMenu();
}

/**
 * Bring the row currently holding the roving tabindex back into view.
 *
 * phlix-ui-design-044 (S-design-032) made this a named seam rather than a fifth
 * inline copy: the four keyboard arms below each spelled this expression out,
 * and the pointer arm is the fifth caller. This file already documents what
 * duplicated row-scroll/row-index math costs (see the listbox.ts note above) —
 * every fix has to be applied N times and the copies drift.
 */
function scrollActiveIntoView() {
  menuEl.value?.querySelector<HTMLElement>('[tabindex="0"]')?.scrollIntoView?.({ block: 'nearest' });
}

/**
 * Pointer-driven highlight (phlix-ui-design-044 / S-design-032). Hovering a row
 * moved `activeIndex` but never scrolled it into view, so over a list the user
 * had already scrolled, the highlight could land on a row outside the panel —
 * the row the pointer is on is the one the eye is on, and the keyboard arms had
 * always carried it into view. Disabled rows keep the old guard: they set
 * nothing and therefore scroll nothing.
 *
 * The scroll runs on the next tick because `[tabindex="0"]` is bound to
 * `activeIndex` — the row cannot be found until the re-render moved the tabindex.
 */
function highlightAtPointer(index: number) {
  if (props.items[index]?.disabled) return;
  activeIndex.value = index;
  nextTick(scrollActiveIntoView);
}

function navigate(dir: 1 | -1) {
  activeIndex.value = nextEnabledIndex(props.items, activeIndex.value, dir);
  nextTick(scrollActiveIntoView);
}

function selectItem(index: number) {
  const item = props.items[index];
  if (!item || item.disabled) return;
  emit('select', item, index);
  item.onClick?.();
  closeMenu();
}

function openMenuAtEdge(edge: 'first' | 'last') {
  if (isOpen.value) return;
  pendingOpenFocus = true;
  isOpen.value = true;
  activeIndex.value = edgeEnabledIndex(props.items, edge);
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (!isOpen.value) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openMenuAtEdge('first');
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      openMenuAtEdge('last');
      return;
    }
    return;
  }
  onMenuKeydown(e);
}

function onMenuKeydown(e: KeyboardEvent) {
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      navigate(1);
      break;
    case 'ArrowUp':
      e.preventDefault();
      navigate(-1);
      break;
    case 'Home':
      e.preventDefault();
      activeIndex.value = edgeEnabledIndex(props.items, 'first');
      nextTick(scrollActiveIntoView);
      break;
    case 'End':
      e.preventDefault();
      activeIndex.value = edgeEnabledIndex(props.items, 'last');
      nextTick(scrollActiveIntoView);
      break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      if (activeIndex.value >= 0) selectItem(activeIndex.value);
      break;
    case 'Escape':
      e.preventDefault();
      closeMenu();
      break;
    case 'Tab': {
      if (layerFocusDepth() > 1) {
        // phlix-ui-design-009: under an outer trap the panel owns its layer —
        // Tab cycles WITHIN the menu instead of leaving. The trap-zone seam
        // keeps the outer trap CU-106-gate silent, so the page-level leave
        // below would strand focus in a closed panel on an unhandled Tab.
        e.preventDefault();
        navigate(e.shiftKey ? -1 : 1);
        nextTick(() => menuEl.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus());
        break;
      }
      // phlix-ui-design-017: Tab must leave, not refocus the trigger — no
      // preventDefault, no forced refocus; focus proceeds in document order.
      closeMenu(false);
      break;
    }
    default: {
      // ui-design-059 / S-design-043: printable-key typeahead — the shared
      // listbox arm (same buffer/idle/miss-clear law Select's suite pins).
      // A hit moves the active row exactly like Home/End do (roving tabindex
      // + scroll-into-view); a miss clears the buffer and moves nothing.
      // Modifier chords are excluded so Ctrl/Cmd/Meta combos never feed the
      // buffer. Space is handled above as 'select', so it never types.
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const match = typeahead.jump(props.items, e.key);
        if (match >= 0) {
          activeIndex.value = match;
          nextTick(scrollActiveIntoView);
        }
      }
    }
  }
}

function onDocPointer(e: PointerEvent) {
  if (
    isOpen.value &&
    triggerEl.value &&
    menuEl.value &&
    !triggerEl.value.contains(e.target as Node) &&
    !menuEl.value.contains(e.target as Node)
  ) {
    closeMenu();
  }
}

/**
 * Open-side init, extracted from the toggle paths and driven by an
 * `immediate` watcher (phlix-ui-design-035 / S-ui-design-27): a panel that is
 * already open at mount (deep link, restored state) gets the SAME
 * initialization as one opened by a toggle — outside-pointer listener armed,
 * roving tabindex seeded to the first enabled row, placement measured. The
 * toggle paths seed `activeIndex` synchronously before this runs, so the
 * seed guard is inert for them; it exists for the mount-open path.
 */
function initOpenPanel() {
  document.addEventListener('pointerdown', onDocPointer, true);
  if (activeIndex.value < 0) activeIndex.value = edgeEnabledIndex(props.items, 'first');
  const focus = pendingOpenFocus;
  pendingOpenFocus = false;
  nextTick(() => {
    updatePosition();
    if (focus) menuEl.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  });
}
function teardownOpenPanel() {
  document.removeEventListener('pointerdown', onDocPointer, true);
  typeahead.dispose();
}

watch(isOpen, (v) => (v ? initOpenPanel() : teardownOpenPanel()), { immediate: true });

onBeforeUnmount(teardownOpenPanel);

// phlix-ui-design-009: the list teleports to <body>, escaping the
// [data-focus-trap] subtree of any Modal/Sheet that hosts the trigger. The
// zero-weight trap-zone seam marks the panel and holds one layer slot while
// open — outer traps gate silent (no Tab yank, no Escape hijack) and the
// spatial engine's trap-scope routing sees the panel instead of the page
// behind it. The panel itself never moves focus (phlix-ui-design-017 law).
useTeleportTrapZone(menuEl, isOpen);
</script>

<template>
  <div ref="triggerEl" class="phlix-menu" @click="toggleMenu" @keydown="onTriggerKeydown">
    <slot :open="isOpen" :toggle="toggleMenu" :open-menu="openMenu" />

    <Teleport to="body">
      <Transition name="phlix-menu">
        <div
          v-if="isOpen"
          :id="menuId"
          ref="menuEl"
          class="phlix-menu__list"
          :class="{ 'is-flipped': flipped }"
          :style="menuStyle"
          role="menu"
          @keydown="onMenuKeydown"
        >
          <button
            v-for="(item, i) in items"
            :key="i"
            type="button"
            class="phlix-menu__item"
            :class="{
              'is-active': i === activeIndex,
              'is-danger': item.danger,
              'is-disabled': item.disabled,
            }"
            role="menuitem"
            :tabindex="i === activeIndex ? 0 : -1"
            :aria-disabled="item.disabled || undefined"
            :aria-label="item.danger ? t('itemActions.dangerSuffix', { label: item.label }) : item.label"
            @click="selectItem(i)"
            @pointermove="highlightAtPointer(i)"
          >
            <slot name="item" :item="item" :index="i">
              {{ item.label }}
            </slot>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.phlix-menu {
  position: relative;
  display: inline-block;
}

.phlix-menu__list {
  /* Teleported to <body>; `top`/`left` are set inline from the trigger rect by
     updatePosition() (a static `top: 100%` would resolve to 100vh here). */
  position: fixed;
  /* Overlay z-scale SSOT, phlix-ui-design-015: modal 1000 < menu 1050 <
     palette 1100. Each teleported layer declares its tier as a named token
     with a literal fallback, so the ordering holds even when a host app
     defines no tokens. Keep the three tiers in sync across Menu.vue,
     Modal.vue and CommandPalette.vue (pinned by Menu.test.ts). */
  z-index: var(--phlix-z-menu, 1050);
  top: 0;
  left: 0;
  min-width: 160px;
  /* Grow to fit every item with no scrollbar; only scroll once the list would
     exceed the viewport. `updatePosition()` clamps the list ≥8px from each edge,
     so cap the height at the viewport minus that gutter (dvh tracks mobile URL
     bars). No small fixed cap → no premature scrollbar when there's room. */
  max-height: calc(100dvh - 16px);
  overflow-y: auto;
  padding: var(--space-1);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-3);
}

.phlix-menu__item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  font: inherit;
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-muted);
  background: transparent;
  border: none;
  cursor: pointer;
  /* S-design-041 (ui-design-057): direction-relative start, never physical
     left — item copy must mirror under dir=rtl. */
  text-align: start;
  transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}

.phlix-menu__item.is-active {
  background: var(--surface-3);
  color: var(--text);
}

/* phlix-tokens-016 / S-tokens-17 (cf. Button.vue): the old hex forks lived on
   token names no theme ever defined, so var() always shipped the literal —
   silently forking the danger surface off the package ramp. Canonical:
   --error / --error-bg (theme-aware, defined in every @phlix/tokens theme).
   Plain var references, no color-mix derivation, so the CU-076 floor law is
   met by construction; no hex fallback is carried (a missing token must
   stay loud). */
.phlix-menu__item.is-danger {
  color: var(--error);
}

.phlix-menu__item.is-danger.is-active {
  background: var(--error-bg);
  color: var(--error);
}

.phlix-menu__item.is-disabled,
.phlix-menu__item:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  pointer-events: none;
}

.phlix-menu__item:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--accent-ring);
}

/* Transition */
.phlix-menu-enter-active,
.phlix-menu-leave-active {
  transition: opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out);
}
.phlix-menu-enter-from,
.phlix-menu-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
/* phlix-ui-design-044 / S-ui-design-36: the Vue <Transition name="phlix-menu">
   classes land on the SAME teleported element that carries `is-flipped`, so the
   old ancestor-plus-descendant selector could never match — a dead rule. The
   compound form below is the mandated live shape. */
.phlix-menu.is-flipped.phlix-menu-enter-from,
.phlix-menu.is-flipped.phlix-menu-leave-to {
  transform: translateY(4px);
}

@media (prefers-reduced-motion: reduce) {
  .phlix-menu-enter-active,
  .phlix-menu-leave-active,
  .phlix-menu-enter-active .phlix-menu__list,
  .phlix-menu-leave-active .phlix-menu__list {
    transition: none;
  }
  .phlix-menu-enter-from,
  .phlix-menu-leave-to {
    transform: none;
  }
  .phlix-menu.is-flipped.phlix-menu-enter-from,
  .phlix-menu.is-flipped.phlix-menu-leave-to {
    transform: none;
  }
}
</style>
