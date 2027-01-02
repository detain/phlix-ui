<script setup lang="ts">
/**
 * BulkActionBar (S-ui-once-18, finding phlix-ui-once-022) — the sticky
 * command strip the library and playlist grids surface while a multi-select
 * is in flight. Presentational: it never touches the store or the wire. The
 * owning page decides WHICH actions apply (`actions`), supplies the playlist
 * rows for the add-to-playlist disclosure (lazy — the bar only asks via
 * `request-playlists` when the user actually opens it), and executes every
 * fan-out. The bar reports intent and renders count/busy state.
 *
 * The add-to-playlist flow lives INSIDE the bar (disclosure + picker) on
 * purpose: PlaylistPickerModal is a single-item surface (modelValue + item)
 * and teaching it a bulk mode would reshape a component this step does not
 * own. Inline Select here keeps the bulk path independent of it.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { computed, ref, watch } from 'vue';
import { useMessages } from '../../composables/useMessages';
import type { PlaylistSummary } from '../../api/client';
import Button from './Button.vue';
import Select from './Select.vue';
import Spinner from './Spinner.vue';

type BulkAction = 'add-to-playlist' | 'mark-watched' | 'remove-from-playlist';

const props = withDefaults(
  defineProps<{
    /** Selected ids (drives the count text and the disabled floor). */
    count: number;
    /** Ids currently visible — “Select all” is a no-op when this is exhausted. */
    total: number;
    /** A fan-out is running: every control locks until it settles. */
    busy?: boolean;
    /** Which commands the owning page supports for this surface. */
    actions: readonly BulkAction[];
    /** Manageable playlists for the add disclosure; null = never fetched yet. */
    playlists?: readonly PlaylistSummary[] | null;
    /** The page is fetching `playlists` right now. */
    playlistsLoading?: boolean;
    /**
     * phlix-ui__pages::S-pages-034 (ui-pages-048): the fetch FAILED. A failed
     * list and an honest empty list are different states — `playlists: []`
     * means "this actor manages nothing", while this arm means "we could not
     * ask", and only the second owes a Retry. The page keeps `playlists` at
     * null here; the bar renders the line + retry click instead of the
     * no-playlists hint.
     */
    playlistsError?: boolean;
  }>(),
  { busy: false, playlists: null, playlistsLoading: false, playlistsError: false },
);

const emit = defineEmits<{
  (e: 'select-all'): void;
  (e: 'clear'): void;
  (e: 'mark-watched'): void;
  (e: 'remove-from-playlist'): void;
  /** The user opened the picker — the page should fetch playlists once. */
  (e: 'request-playlists'): void;
  /** Confirmed bulk add: the page fans `addToPlaylist(playlistId, …)` out. */
  (e: 'add-to-playlist', playlistId: string): void;
}>();

const { t } = useMessages();

const pickOpen = ref(false);
const pickedId = ref<string | null>(null);
/**
 * phlix-ui__design::S-design-017 (ui-design-021/027) — focus hand-back.
 * The disclosure row lives under `v-if="pickOpen"`, so Close/confirm DESTROYS
 * the button that held focus and (with no focus trap in this bar whose
 * MutationObserver could rescue it) focus parks on <body>. `triggerRef` is the
 * disclosure button (a component ref, so the element is `$el`, the same
 * idiom as ConnectPage's continue-button focus hand-off); `pickRowEl` is the
 * row about to unmount. {@link rescueFocusBeforeClose} hands focus back to the
 * trigger synchronously — before the state flip, so it runs while the doomed
 * nodes are still mounted — and ONLY when focus actually sits inside the row:
 * a close from elsewhere must not yank a surviving control's focus.
 * v-show was the rejected alternative: it keeps the node in the DOM but HIDES
 * the focused control, which a real browser blurs to <body> anyway.
 */
const triggerRef = ref<InstanceType<typeof Button> | null>(null);
const pickRowEl = ref<HTMLElement | null>(null);
function rescueFocusBeforeClose(): void {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || !pickRowEl.value?.contains(active)) return;
  (triggerRef.value?.$el as HTMLElement | undefined)?.focus?.();
}

const selectedLabel = computed(() =>
  t('bulk.selected', { total: String(props.count), count: props.count }),
);
const hasSelection = computed(() => props.count > 0);
const allSelected = computed(() => props.total > 0 && props.count >= props.total);
const playlistOptions = computed(() => (props.playlists ?? []).map((p) => ({ value: p.id, label: p.name })));
const playlistsLoaded = computed(() => props.playlists !== null);

function openPicker(): void {
  pickOpen.value = true;
  if (!props.playlistsLoading && !playlistsLoaded.value) emit('request-playlists');
}
function closePicker(): void {
  rescueFocusBeforeClose(); // S-design-017: hand focus back BEFORE the row unmounts
  pickOpen.value = false;
}
function confirmAdd(): void {
  if (pickedId.value === null) return;
  emit('add-to-playlist', pickedId.value);
  rescueFocusBeforeClose(); // S-design-017 — see closePicker
  pickOpen.value = false;
  pickedId.value = null;
}

// A cleared/refreshed playlist list must not leave a stale pick selected.
watch(
  () => props.playlists,
  (rows) => {
    if (pickedId.value !== null && !rows?.some((p) => p.id === pickedId.value)) {
      pickedId.value = null;
    }
  },
);
// Leaving selection mode (the bar unmounts under us) can strand a disclosure
// mid-session on a remount; reset whenever the selection drops to nothing.
watch(hasSelection, (on) => {
  if (!on) {
    rescueFocusBeforeClose(); // S-design-017 — the row unmounts here too
    pickOpen.value = false;
    pickedId.value = null;
  }
});
</script>

<template>
  <div class="bulk-action-bar" role="group" :aria-label="t('bulk.selectMode')">
    <span class="bulk-action-bar__count numeric" aria-live="polite">{{ selectedLabel }}</span>

    <Button
      size="sm"
      variant="ghost"
      :disabled="busy || total === 0 || allSelected"
      @click="emit('select-all')"
    >{{ t('bulk.selectAll') }}</Button>

    <span class="bulk-action-bar__spacer" aria-hidden="true" />

    <template v-if="actions.includes('add-to-playlist')">
      <Button
        ref="triggerRef"
        size="sm"
        :disabled="!hasSelection || busy"
        :aria-expanded="pickOpen"
        @click="openPicker"
      >{{ t('itemActions.addToPlaylist') }}</Button>
      <span v-if="pickOpen" ref="pickRowEl" class="bulk-action-bar__pick">
        <Spinner v-if="playlistsLoading" :label="t('playlist.loading')" size="sm" />
        <template v-else-if="playlistOptions.length > 0">
          <Select
            v-model="pickedId"
            :label="t('bulk.pickPlaylist')"
            :options="playlistOptions"
            :placeholder="t('common.selectPlaceholder')"
          />
          <Button size="sm" :disabled="pickedId === null" @click="confirmAdd">
            {{ t('itemActions.addToPlaylist') }}
          </Button>
          <Button size="sm" variant="ghost" @click="closePicker">{{ t('common.close') }}</Button>
        </template>
        <!-- S-pages-034 (ui-pages-048): a FAILED fetch is not an empty library.
             The error arm renders before the no-playlists hint and carries a
             Retry that re-issues `request-playlists` — the same event the
             disclosure fires on open, so the page needs no second handler;
             it refetches because a failed list is left UNloaded (null). -->
        <span v-else-if="playlistsError" class="bulk-action-bar__empty" role="alert">
          {{ t('playlist.loadListFailed') }}
          <Button size="sm" variant="ghost" :disabled="busy" @click="emit('request-playlists')">
            {{ t('common.retry') }}
          </Button>
        </span>
        <span v-else class="bulk-action-bar__empty">{{ t('playlist.noPlaylistsHint') }}</span>
      </span>
    </template>

    <Button
      v-if="actions.includes('mark-watched')"
      size="sm"
      :disabled="!hasSelection || busy"
      @click="emit('mark-watched')"
    >{{ t('itemActions.markWatched') }}</Button>

    <Button
      v-if="actions.includes('remove-from-playlist')"
      size="sm"
      variant="danger"
      :disabled="!hasSelection || busy"
      @click="emit('remove-from-playlist')"
    >{{ t('bulk.removeFromPlaylist') }}</Button>

    <Button size="sm" variant="ghost" :disabled="busy" @click="emit('clear')">
      {{ t('bulk.clear') }}
    </Button>
  </div>
</template>

<style scoped>
.bulk-action-bar {
  position: sticky;
  bottom: var(--space-4, 16px);
  z-index: 30;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2, 8px);
  padding: var(--space-2, 8px) var(--space-3, 12px);
  border-radius: var(--radius-lg, 12px);
  background: var(--surface-glass-strong);
  border: 1px solid var(--border-strong, #3f3f46);
  box-shadow: var(--shadow-3, 0 8px 24px rgba(0, 0, 0, 0.4));
}
.bulk-action-bar__count {
  font-size: var(--text-sm, 0.875rem);
  /* phlix-ui-design-003: this rule read `--text-1`, a name @phlix/tokens has
     never declared in any theme, so the light-zinc fallback was PERMANENT ink —
     ~1.2:1 on the daylight glass, i.e. the count was invisible exactly where
     the theme is light. `--text` is the real primary ink token (nocturne /
     daylight / midnight all define it); its fallback is the default-theme
     (nocturne) value so a token-less bundle stays legible on the dark
     --surface-glass-strong fallback the bar itself paints. */
  color: var(--text, #f3ece1);
  white-space: nowrap;
}
.bulk-action-bar__spacer {
  flex: 1 1 auto;
}
.bulk-action-bar__pick {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2, 8px);
}
.bulk-action-bar__empty {
  font-size: var(--text-sm, 0.875rem);
  /* phlix-ui-design-003: was `--text-2` — undefined in every theme, so the
     zinc fallback painted the hint ~2.5:1 on the daylight glass. `--text-muted`
     is the real secondary ink token; fallback is its nocturne (:root default)
     value, the same theme-correct idiom as the count rule above. */
  color: var(--text-muted, #b8ab98);
}
</style>
