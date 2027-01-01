<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * QueueList — the up-next list with its row actions.
 *
 * S-player-045 / ui-player-083: this markup used to live inline in
 * `MusicPlayerPage.vue`, where `@media (max-width: 768px) { .player-queue {
 * display: none } }` deleted the queue's ONLY surface on a phone — remove went
 * with it, and there was no reorder anywhere. The page now renders the list
 * twice (the desktop sidebar and the mobile queue sheet), which is exactly why
 * it is a component: two copies of 40 lines of row markup is a drift waiting to
 * happen, not a fix.
 *
 * Reorder is ±1 arrow steps rather than drag-to-sort: the queue is
 * `useMusicPlayer`'s own state and its preloading is INDEX-addressed
 * (`preloadNext` → `queue[currentIndex + 1]`), so a pointer-capture drag inside
 * a scrollable sheet would need the composable to re-key its preloaded element.
 * Two arrows per row reach every permutation without touching playback.
 *
 * The row controls are never hover-gated: `opacity: 0` until `:hover` is fine on
 * a mouse and invisible on a touch screen, and this list's mobile half is the
 * reason it exists.
 */
import type { MusicTrack } from '../../types/music';
import Icon from '../Icon.vue';
import IconButton from '../ui/IconButton.vue';
import { useMessages } from '../../composables/useMessages';

/**
 * `m:ss` — moved verbatim from `MusicPlayerPage.vue`'s local helper, and
 * deliberately NOT the shared `player/format-time` one.
 *
 * That helper switches to `h:mm:ss` past an hour; this page's transport readouts
 * (`.progress-time`) use the minute form, so a 75-minute mix would read "1:15:00"
 * in the queue and "75:00" two rows up. Matching the sibling readout beats
 * matching the other surface — unifying the two is its own change with its own
 * blast radius, not a by-product of hiding a sidebar.
 */
function formatTime(secs: number): string {
  if (!isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

defineProps<{
  /** The queue, in play order. */
  tracks: MusicTrack[];
  /** Index of the current track in `tracks`, or -1. */
  currentIndex: number;
  /** Whether the current track is actually playing (drives the row glyph). */
  playing: boolean;
}>();

const emit = defineEmits<{
  (e: 'remove', id: string): void;
  (e: 'move', id: string, delta: number): void;
}>();

const { t } = useMessages();
</script>

<template>
  <div v-if="tracks.length === 0" class="player-queue__empty">
    <Icon name="list-music" class="player-queue__empty-icon" />
    <p>{{ t('player.queueEmpty') }}</p>
  </div>

  <ul v-else class="queue-list" role="list">
    <li
      v-for="(track, index) in tracks"
      :key="track.id"
      class="queue-item"
      :class="{
        'is-current': currentIndex === index,
        'is-playing': currentIndex === index && playing,
      }"
      role="listitem"
    >
      <span class="queue-item__num">
        <template v-if="currentIndex !== index">
          {{ index + 1 }}
        </template>
        <Icon v-else-if="playing" name="play" class="queue-item__playing-icon" />
        <Icon v-else name="pause" class="queue-item__playing-icon" />
      </span>
      <span class="queue-item__title">{{ track.title }}</span>
      <span class="queue-item__duration">{{ formatTime(track.durationSecs) }}</span>
      <!-- S-player-045: reorder. The edges of the queue have nowhere to move,
           so those arrows are disabled rather than silently no-op. -->
      <IconButton
        class="queue-item__move"
        name="arrow-up"
        size="sm"
        :label="t('player.moveUp', { title: track.title })"
        :disabled="index === 0"
        @click="emit('move', track.id, -1)"
      />
      <IconButton
        class="queue-item__move"
        name="arrow-down"
        size="sm"
        :label="t('player.moveDown', { title: track.title })"
        :disabled="index === tracks.length - 1"
        @click="emit('move', track.id, 1)"
      />
      <IconButton
        class="queue-item__remove"
        name="x"
        size="sm"
        :label="t('player.removeFromQueue')"
        @click="emit('remove', track.id)"
      />
    </li>
  </ul>
</template>

<style scoped>
/* Moved verbatim from MusicPlayerPage.vue (S-player-045) — the page keeps the
   sidebar chrome (its frame and title), the list owns its own rows. */
.player-queue__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-8, 32px) var(--space-4, 16px);
  color: var(--text-muted);
  text-align: center;
  gap: var(--space-2, 8px);
}
.player-queue__empty-icon {
  width: 32px;
  height: 32px;
  opacity: 0.5;
}
.player-queue__empty p {
  margin: 0;
  font-size: var(--text-sm, 0.875rem);
}

.queue-list {
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  flex: 1;
}

.queue-item {
  display: grid;
  /* num | title | duration | up | down | remove — the two move arrows joined
     the row for S-player-045; the remove column keeps its 28px. */
  grid-template-columns: 32px 1fr auto 28px 28px 28px;
  gap: var(--space-2, 8px);
  align-items: center;
  padding: var(--space-2, 8px) var(--space-3, 12px);
  border-bottom: 1px solid var(--border, #3f3f46);
  transition: background var(--dur-fast, 0.18s);
}
.queue-item:last-child {
  border-bottom: none;
}
.queue-item:hover {
  background: var(--surface-3, #3f3f46);
}
.queue-item.is-current {
  background: var(--surface-3, #3f3f46);
}
.queue-item.is-playing .queue-item__title {
  color: var(--accent);
}

.queue-item__num {
  font-size: var(--text-xs, 0.75rem);
  color: var(--text-muted);
  text-align: center;
}
.queue-item__playing-icon {
  width: 12px;
  height: 12px;
  color: var(--accent);
}
.queue-item__title {
  font-size: var(--text-sm, 0.875rem);
  color: var(--text, #e4e4e7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.queue-item__duration {
  font-size: var(--text-xs, 0.75rem);
  font-family: var(--font-mono, monospace);
  color: var(--text-muted);
}
/* ui-player-083's mobile half: a hover-only control is no control at all on a
   touch screen, so both row actions are always legible. */
.queue-item__remove,
.queue-item__move {
  opacity: 1;
}
.queue-item__remove:hover,
.queue-item__move:hover {
  background: var(--surface-4, #52525b);
  color: var(--text, #e4e4e7);
}
</style>
