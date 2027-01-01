<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
-->

<script setup lang="ts">
/**
 * MusicPlayerPage — full-page music player with queue, transport controls,
 * volume, and progress seeking.
 *
 * Uses the shared {@link useMusicPlayer} composable for playback state.
 * When no track is loaded, shows an empty-player state with instructions.
 */
import { ref, computed, onMounted, onBeforeUnmount, onUnmounted } from 'vue';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase, useMediaDirectBase } from '../composables/useApiBase';
import { useMusicPlayer } from '../composables/useMusicPlayer';
import Icon, { type IconName } from '../components/Icon.vue';
import Sheet from '../components/ui/Sheet.vue';
import IconButton from '../components/ui/IconButton.vue';
import QueueList from '../components/player/QueueList.vue';
// phlix-ui__player::S-player-017 (finding ui-player-065): the shared
// quantization law behind the progress readouts.
import { useQuantizedSeconds } from '../composables/useQuantizedSeconds';

const { t } = useMessages();
const apiBase = useMediaApiBase();
const directBase = useMediaDirectBase();

const player = useMusicPlayer({
  apiBase: () => apiBase.value,
  streamBase: () => directBase.value || apiBase.value,
});
onUnmounted(() => player.dispose());

// --- playback controls ---
const shuffleOn = ref(false);

function toggleShuffle(): void {
  shuffleOn.value = !shuffleOn.value;
  // Shuffle is handled client-side by reordering the queue
  if (shuffleOn.value) {
    const current = player.currentTrack.value;
    const rest = player.queue.value.filter((t) => t.id !== current?.id);
    // Fisher-Yates shuffle
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    if (current) {
      // loadTracks retires live audio (finding 005), so resume the (unchanged)
      // first track — shuffling the queue must not act as a pause.
      const wasPlaying = player.playing.value;
      player.loadTracks([current, ...rest]);
      if (wasPlaying) void player.play();
    }
  }
}

function toggleRepeat(): void {
  // The cycle lives in the composable's repeatMode ref so it actually reaches
  // playback (finding 004: the page-local ref was decorative).
  const mode = player.repeatMode.value;
  player.setRepeatMode(mode === 'off' ? 'all' : mode === 'all' ? 'one' : 'off');
}

// --- formatting ---
function formatTime(secs: number): string {
  if (!isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Scrubber law (finding ui-player-030 / S-player-015).
 *
 * This control used to be `@input="onSeek"` with `:value="player.position"`, so
 * every pixel of a drag wrote a real `element.currentTime` AND `timeupdate`
 * kept rewriting the thumb out from under the pointer — the drag fought the
 * playing position while the stream churned once per tick. `player/Scrubber.vue`
 * already encodes the cure for the video surface (preview while down, exactly
 * one seek on release, :150-191); this is that same law on the music page's
 * native range input, with `pointerup`/`change` as the single commit point.
 */

/** True while the pointer owns the thumb, which suspends the `position` echo. */
const scrubbing = ref(false);
/** Drag-local position in seconds — the thumb's source of truth while scrubbing. */
const scrubValue = ref(0);
/** Seconds handed to `player.seek` by the gesture in hand. A browser fires
 *  `change` after `pointerup`, so without this the release would seek twice. */
let committedSeek: number | null = null;

/** No duration means no meaningful range: a `max="0"` slider is a silently dead
 *  control (the finding's second half), so it renders as a disabled affordance. */
const seekable = computed(() => player.duration.value > 0);

/**
 * ui-player-065 (S-player-017): the display line of the quantization law.
 * `useMusicPlayer` writes `position` from every `timeupdate` (~4 Hz), and all
 * three bindings below — the elapsed text, the fill width and the range echo —
 * re-rendered off that raw value. The text floors to seconds anyway and the fill
 * is a handful of pixels, so the readout now rides the whole-second computed
 * (Player.vue's `displayPosition` shape, shared through `useQuantizedSeconds`):
 * between second edges the computed holds its identity and nothing re-renders.
 * Seek math stays on the raw value — `commitSeek`/`player.seek` below, and the
 * drag preview, which is the thumb's source of truth while the pointer owns it.
 */
const displayPosition = useQuantizedSeconds(() => player.position.value);

/** What the thumb, the fill and the elapsed readout show — the drag while the
 *  pointer is down, the quantized playing position otherwise. */
const scrubPosition = computed(() =>
  scrubbing.value ? scrubValue.value : displayPosition.value,
);

function commitSeek(seconds: number): void {
  if (committedSeek === seconds) return; // release + trailing change = one seek
  committedSeek = seconds;
  player.seek(seconds);
}

function onScrubDown(): void {
  if (!seekable.value) return;
  scrubbing.value = true;
  scrubValue.value = player.position.value;
  committedSeek = null; // the dedupe is per gesture, never sticky across gestures
}

function onScrubInput(event: Event): void {
  if (!seekable.value) return; // a disabled affordance never seeks, whatever reaches it
  const value = Number((event.target as HTMLInputElement).value);
  if (scrubbing.value) {
    scrubValue.value = value; // preview only — a drag tick must not hit the element
    return;
  }
  // Keyboard arrows and a click-to-jump never arm a pointerdown here, so for
  // them the `input` event IS the commit and must still seek.
  commitSeek(value);
}

function onScrubUp(): void {
  if (!scrubbing.value) return;
  scrubbing.value = false;
  commitSeek(scrubValue.value);
}

function onScrubCancel(): void {
  // An interrupted gesture must not leave the thumb pinned to a drag value, but
  // it also commits nothing: drop the preview and let the native trailing
  // `change` decide whether the value actually moved.
  scrubbing.value = false;
}

function onScrubChange(event: Event): void {
  const value = Number((event.target as HTMLInputElement).value);
  scrubbing.value = false;
  commitSeek(value);
}

function onVolumeChange(event: Event): void {
  const value = Number((event.target as HTMLInputElement).value) / 100;
  // The elements are `new Audio()` objects that never enter the DOM — a
  // document.querySelector can never reach them (finding 004). The composable
  // owns the level and applies it to every live element.
  player.setVolume(value);
}

const repeatIcon = computed<IconName>(() =>
  player.repeatMode.value === 'one' ? 'repeat-1' : 'repeat',
);

const volumeIcon = computed<IconName>(() => {
  if (player.muted.value || player.volume.value === 0) return 'mute';
  return player.volume.value < 0.5 ? 'volume-low' : 'volume';
});

// --- mobile queue sheet (S-player-045 / ui-player-083) ----------------------
/**
 * Whether the sheet's copy of the queue exists in the DOM. The sidebar is
 * CSS-hidden below 768 px, so under that width this sheet is the queue's only
 * surface; above it the FAB is hidden and the sidebar owns the list.
 */
const queueSheetOpen = ref(false);

/**
 * The sheet is opened by a CSS-hidden-above-768 affordance, so it can be left
 * open across a resize (rotate a tablet to landscape, drag the window wide).
 * The sidebar comes back at that breakpoint, so the sheet must not linger as a
 * second live copy of the list — nor trap focus behind a full-size queue.
 */
let wideMq: MediaQueryList | null = null;
function onWideChange(e: MediaQueryListEvent): void {
  // `wideMq` matches when the viewport is WIDE, so the close fires on
  // e.matches. The narrow transition is the one where the sheet is the queue's
  // only surface, and must not be yanked shut.
  if (e.matches) queueSheetOpen.value = false;
}
onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    wideMq = window.matchMedia('(min-width: 769px)');
    wideMq.addEventListener('change', onWideChange);
  }
});
onBeforeUnmount(() => {
  wideMq?.removeEventListener('change', onWideChange);
  wideMq = null;
});

/** Reorder a queue row (±1) through the composable, never by page-side splice. */
function onMoveTrack(id: string, delta: number): void {
  player.moveTrack(id, delta);
}
</script>

<template>
  <div class="player-page">
    <div class="player-layout">
      <!-- Main player area -->
      <main class="player-main">
        <!-- Album art -->
        <div class="player-artwork">
          <svg viewBox="0 0 100 100" class="album-icon">
            <rect x="10" y="10" width="80" height="80" rx="5" fill="#3b2d5c"/>
            <rect x="25" y="25" width="50" height="50" rx="3" fill="#6b4d8a"/>
            <circle cx="50" cy="50" r="12" fill="#3b2d5c"/>
            <circle cx="50" cy="50" r="4" fill="#6b4d8a"/>
          </svg>
        </div>

        <!-- Track info -->
        <!-- S-player-045 / ui-player-084: this block used to carry two more
             rows beneath the title, hardwired to '—'. MusicTrack (types/music.ts)
             carries no artist/album field at all, so those slots could never
             fill — a permanent fake empty state. They are gone; a future caller
             that passes real artist/album context re-adds them behind a v-if. -->
        <div class="player-info">
          <h2 class="player-track-name">
            {{ player.currentTrack.value?.title ?? t('player.selectTrack') }}
          </h2>
        </div>

        <!-- Error state -->
        <div v-if="player.error.value" class="player-error" role="alert">
          <Icon name="alert-circle" class="player-error__icon" />
          <span>{{ t('music.streamError') }}</span>
        </div>

        <!-- Progress bar (S-player-015: drag-local thumb, one seek on release;
             disabled affordance when the duration is unknown) -->
        <div class="player-progress">
          <span class="progress-time">{{ formatTime(scrubPosition) }}</span>
          <div class="progress-bar">
            <div
              class="progress-fill"
              :class="{ 'is-scrubbing': scrubbing }"
              :style="{ width: seekable ? `${(scrubPosition / player.duration.value) * 100}%` : '0%' }"
            />
            <input
              type="range"
              class="progress-seek"
              min="0"
              :max="player.duration.value || 0"
              :value="scrubPosition"
              :aria-label="t('music.seek')"
              :disabled="!seekable"
              :title="seekable ? undefined : t('music.loading')"
              @pointerdown="onScrubDown"
              @pointerup="onScrubUp"
              @pointercancel="onScrubCancel"
              @input="onScrubInput"
              @change="onScrubChange"
            >
          </div>
          <span class="progress-time">{{ formatTime(player.duration.value) }}</span>
        </div>

        <!-- Controls -->
        <div class="player-controls">
          <button
            type="button"
            class="control-btn"
            :class="{ 'is-active': shuffleOn }"
            :aria-label="t('player.shuffle')"
            :title="t('player.shuffle')"
            @click="toggleShuffle"
          >
            <Icon name="shuffle" class="control-btn__icon" />
          </button>

          <button
            type="button"
            class="control-btn"
            :disabled="!player.hasPrev.value"
            :aria-label="t('music.previous')"
            @click="player.previous()"
          >
            <Icon name="skip-back" class="control-btn__icon" />
          </button>

          <button
            type="button"
            class="control-btn control-btn--play"
            :aria-label="player.playing.value ? t('music.pause') : t('music.play')"
            @click="player.toggle()"
          >
            <Icon :name="player.playing.value ? 'pause' : 'play'" class="control-btn__icon control-btn__icon--lg" />
          </button>

          <button
            type="button"
            class="control-btn"
            :disabled="!player.hasNext.value"
            :aria-label="t('music.next')"
            @click="player.next()"
          >
            <Icon name="skip-forward" class="control-btn__icon" />
          </button>

          <button
            type="button"
            class="control-btn"
            :class="{ 'is-active': player.repeatMode.value !== 'off' }"
            :aria-label="t('player.repeat')"
            :title="t('player.repeat')"
            @click="toggleRepeat"
          >
            <Icon :name="repeatIcon" class="control-btn__icon" />
          </button>
        </div>

        <!-- Volume -->
        <div class="player-volume">
          <button
            type="button"
            class="volume-btn"
            :aria-label="player.muted.value ? t('player.unmute') : t('player.mute')"
            :title="player.muted.value ? t('player.unmute') : t('player.mute')"
            @click="player.toggleMute()"
          >
            <Icon :name="volumeIcon" class="volume-btn__icon" />
          </button>
          <input
            type="range"
            class="volume-slider"
            min="0"
            max="100"
            :value="Math.round(player.volume.value * 100)"
            :aria-label="t('player.volume')"
            @input="onVolumeChange"
          >
        </div>
      </main>

      <!-- Queue sidebar -->
      <aside class="player-queue">
        <h3 class="player-queue__title">{{ t('player.queue') }}</h3>

        <!-- S-player-045: the rows moved to QueueList, which the mobile sheet
             below renders a second time — the sidebar is CSS-hidden under 768 px
             and the sheet is the queue's only surface there. -->
        <QueueList
          :tracks="player.queue.value"
          :current-index="player.currentIndex.value"
          :playing="player.playing.value"
          @remove="player.removeTrack"
          @move="onMoveTrack"
        />
      </aside>
    </div>

    <!-- Mobile queue affordance (S-player-045 / ui-player-083). CSS-hidden
         above 768 px, where the sidebar already is the queue; below it the
         sidebar is hidden and this opens the sheet that replaces it. -->
    <div class="player-queue-fab">
      <IconButton
        name="list-music"
        :label="t('player.openQueue')"
        :pressed="queueSheetOpen"
        @click="queueSheetOpen = !queueSheetOpen"
      />
    </div>

    <Sheet v-model="queueSheetOpen" side="bottom" :title="t('player.queue')">
      <QueueList
        :tracks="player.queue.value"
        :current-index="player.currentIndex.value"
        :playing="player.playing.value"
        @remove="player.removeTrack"
        @move="onMoveTrack"
      />
      <!-- The acceptance names the three things the hidden sidebar used to own:
           reorder, remove, repeat. Repeat is also in the always-visible
           transport row; it is echoed here because on a phone the queue sheet
           is where a listener decides "play this one again". -->
      <template #footer>
        <button
          type="button"
          class="control-btn"
          :class="{ 'is-active': player.repeatMode.value !== 'off' }"
          :aria-label="t('player.repeat')"
          :title="t('player.repeat')"
          @click="toggleRepeat"
        >
          <Icon :name="repeatIcon" class="control-btn__icon" />
        </button>
      </template>
    </Sheet>

    <!-- Loading overlay -->
    <div v-if="player.loading.value" class="player-loading" role="status" aria-live="polite">
      <div class="player-loading__spinner" />
      <span class="sr-only">{{ t('music.loading') }}</span>
    </div>
  </div>
</template>

<style scoped>
.player-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - var(--space-16, 64px));
  padding: var(--space-4, 16px);
  position: relative;
}

.player-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: var(--space-6, 24px);
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  flex: 1;
}

/* Main player */
.player-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6, 24px);
  padding: var(--space-8, 32px) var(--space-4, 16px);
  background: var(--surface-2, #27272a);
  border-radius: var(--radius-xl, 16px);
  border: 1px solid var(--border, #3f3f46);
}

/* Album artwork */
.player-artwork {
  width: 240px;
  height: 240px;
  border-radius: var(--radius-lg, 12px);
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}
.album-icon {
  width: 100%;
  height: 100%;
}

/* Track info */
.player-info {
  text-align: center;
}
.player-track-name {
  font-family: var(--font-display, inherit);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-xl, 1.25rem);
  color: var(--text, #e4e4e7);
  margin: 0 0 var(--space-1, 4px);
}

/* Error */
.player-error {
  display: flex;
  align-items: center;
  gap: var(--space-2, 8px);
  padding: var(--space-2, 8px) var(--space-3, 12px);
  background: rgba(248, 113, 113, 0.1);
  border: 1px solid var(--danger, #f87171);
  border-radius: var(--radius-md, 8px);
  color: var(--danger, #f87171);
  font-size: var(--text-sm, 0.875rem);
}
.player-error__icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

/* Progress bar */
.player-progress {
  width: 100%;
  max-width: 400px;
  display: flex;
  align-items: center;
  gap: var(--space-3, 12px);
}
.progress-time {
  font-size: var(--text-xs, 0.75rem);
  font-family: var(--font-mono, monospace);
  color: var(--text-muted);
  min-width: 3ch;
  text-align: center;
}
.progress-bar {
  flex: 1;
  position: relative;
  height: 4px;
  background: var(--surface-4, #52525b);
  border-radius: 2px;
}
.progress-fill {
  position: absolute;
  /* ui-player-086 / S-player-051: logical anchor — the inline width:% binding
     above is a size (direction-neutral); this is the edge it grows from.
     Identical under ltr, mirrored under a future rtl. */
  inset-inline-start: 0;
  top: 0;
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  pointer-events: none;
}
.progress-seek {
  position: absolute;
  top: -8px;
  left: 0;
  width: 100%;
  height: 20px;
  opacity: 0;
  cursor: pointer;
  /* Expand hit area */
  margin: 0;
  padding: 8px 0;
  box-sizing: border-box;
}
/* S-player-015: duration unknown → the slider is a disabled affordance, not a
   silently dead control (the finding's `max=0` half). */
.progress-seek:disabled {
  cursor: not-allowed;
}
.progress-fill.is-scrubbing {
  /* The thumb is drag-owned while the pointer is down; brighten the fill so the
     preview reads as intentional rather than a stuck position. */
  filter: brightness(1.15);
}
/* Show fill handle on hover */
.progress-bar:hover .progress-fill::after {
  content: '';
  position: absolute;
  /* S-player-051: the fill's leading-edge cap — logical so it stays on the
     fill's inline end (identical LTR: resolves to right). */
  inset-inline-end: -6px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent);
}

/* Controls */
.player-controls {
  display: flex;
  align-items: center;
  gap: var(--space-3, 12px);
}
.control-btn {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full, 999px);
  background: var(--surface-3, #3f3f46);
  border: 1px solid var(--border, #3f3f46);
  color: var(--text, #e4e4e7);
  cursor: pointer;
  transition: background var(--dur-fast, 0.18s), transform var(--dur-fast, 0.18s);
}
.control-btn:hover:not(:disabled) {
  background: var(--surface-4, #52525b);
}
.control-btn:active:not(:disabled) {
  transform: scale(0.95);
}
.control-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.control-btn.is-active {
  color: var(--accent);
}
.control-btn--play {
  width: 56px;
  height: 56px;
  background: var(--accent);
  color: var(--accent-contrast);
  border-color: transparent;
}
.control-btn--play:hover:not(:disabled) {
  background: var(--accent-hover, #e09000);
}
.control-btn__icon {
  width: 18px;
  height: 18px;
}
.control-btn__icon--lg {
  width: 24px;
  height: 24px;
}
.control-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}

/* Volume */
.player-volume {
  display: flex;
  align-items: center;
  gap: var(--space-2, 8px);
  width: 100%;
  max-width: 200px;
}
.volume-btn {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md, 8px);
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
}
.volume-btn__icon {
  width: 18px;
  height: 18px;
}
.volume-slider {
  flex: 1;
  height: 4px;
  accent-color: var(--accent);
  cursor: pointer;
}

/* Queue sidebar */
.player-queue {
  display: flex;
  flex-direction: column;
  background: var(--surface-2, #27272a);
  border-radius: var(--radius-xl, 16px);
  border: 1px solid var(--border, #3f3f46);
  overflow: hidden;
}
.player-queue__title {
  font-size: var(--text-sm, 0.875rem);
  font-weight: var(--fw-semibold, 600);
  color: var(--text, #e4e4e7);
  padding: var(--space-4, 16px);
  margin: 0;
  border-bottom: 1px solid var(--border, #3f3f46);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Mobile queue affordance (S-player-045 / ui-player-083). Hidden above the
   sidebar breakpoint, where the queue is already on screen; below it the
   sidebar is hidden and this is the way back to reorder/remove/repeat. */
.player-queue-fab {
  display: none;
  position: fixed;
  inset-inline-end: var(--space-4, 16px);
  bottom: var(--space-4, 16px);
  z-index: 20;
}

/* S-player-045 (r1 cure): the breakpoint block lives at the END of this sheet,
   after every base rule it overrides. A media query adds no specificity, so
   `.player-queue-fab[data-v-x] { display: inline-grid }` here and the base
   `{ display: none }` above compile to the identical selector and the LATER one
   wins — declared at the top of the block, the override was outranked by its
   own base rule and the affordance never rendered at any width. Source order is
   the only thing making these rules apply, so they stay below the base
   declarations above; MusicPlayerPage.test.ts pins that ordering. */
@media (max-width: 768px) {
  .player-layout {
    grid-template-columns: 1fr;
  }
  /* The sidebar is the queue's surface above the breakpoint; below it the sheet
     owns the list, so the sidebar steps aside rather than showing a second copy. */
  .player-queue {
    display: none;
  }
  /* S-player-045: the sidebar's only surface on a phone was `display: none` —
     the queue vanished with it. The FAB replaces it and opens the sheet. */
  .player-queue-fab {
    display: inline-grid;
  }
}

/* Loading overlay */
.player-loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 10;
}
.player-loading__spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--surface-3, #3f3f46);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
