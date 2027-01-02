<!--
  * SyncPlay player controls — synced transport and buffer-wait indicator.
  *
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
-->

<script setup lang="ts">
/**
 * SyncPlayControls — synced transport buttons (play/pause/seek) and
 * buffer-wait indicator for collaborative group playback.
 *
 * Shows when the user is in a SyncPlay room and provides:
 *   - Synced play/pause toggle (broadcasts to all room members)
 *   - Synced seek controls
 *   - Buffer-wait indicator when any member is buffering
 *   - phlix-ui-player-011: a terminal reconnect-exhausted banner with Retry
 *   - M-UI-12: honest failure surfacing — a broadcast that cannot reach the
 *     wire, or is refused by the group, toasts; the local transport only ever
 *     moves for a command that was actually delivered.
 */
import { ref, computed, watch, inject, onScopeDispose } from 'vue';
import Icon from '../Icon.vue';
import { useSyncPlayStore } from '../../stores/useSyncPlayStore';
import { useToastStore } from '../../stores/useToastStore';
import { useMessages } from '../../composables/useMessages';
import { addSyncPlayWireErrorListener } from '../../api/syncplay';
import { errorCodeMessage } from '../../i18n/errors';
import type { PhlixAppConfig } from '../../app/types';

const props = defineProps<{
  /** Current playback position in seconds (from parent player). */
  position: number;
  /** Current playback duration in seconds (from parent player). */
  duration: number;
  /** Whether the local video is currently playing. */
  isPlaying: boolean;
  /** Whether the local video is buffering. */
  isBuffering?: boolean;
  /**
   * Optional API base URL override, kept for the published component shape.
   *
   * S-player-046 (finding phlix-ui-player-040): nothing reads it any more, and
   * nothing ever used it correctly. Every synced leg this control sends is a
   * WebSocket frame, and the wire has no base — the store's `sendCommand` took
   * an `apiBase` it forwarded nowhere, so the value computed here was discarded
   * one argument later. The prop stays OPTIONAL and accepted (removing it would
   * break the type contract of every hosted page that passes it) but it is now
   * honestly inert: the REST legs live in the store and the overlay, which take
   * their base from the caller.
   */
  apiBase?: string;
}>();

const emit = defineEmits<{
  /** Request a seek to a specific position. */
  (e: 'seek', position: number): void;
  /** Request play. */
  (e: 'play'): void;
  /** Request pause. */
  (e: 'pause'): void;
}>();

const { t } = useMessages();
const syncPlay = useSyncPlayStore();
const toasts = useToastStore();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);

// ---- server refusals on the wire (M-UI-12) -----------------------------------
/**
 * The socket may deliver a `syncplay_error` frame for a command this client
 * DID put on the wire — phlix-server `SyncPlayManager` refuses play/pause/
 * seek from a non-host with the legacy `NOT_HOST` code (the same voice answers
 * auth/group desyncs). Until M-UI-12 that frame died in the lifecycle logger.
 *
 * Localization rides the EXISTING error-code catalog (`src/i18n/errors.ts`,
 * W4 doctrine: registered code → 7-locale text, unknown code → localized
 * generic) — the server's English `message` is never echoed, so nothing from
 * the wire renders raw. The registration lives exactly as long as this
 * component's scope and removes ONLY itself on teardown.
 *
 * ⚠ S-player-046 (finding phlix-ui-player-060): this used to be
 * `setSyncPlayWireErrorListener(fn)` / `(null)` — a single module variable, so
 * two co-mounted surfaces were a takeover, not two consumers. The Player and
 * the persistent MiniPlayer dock can be alive on the same page at the same
 * time (PhlixApp.vue:99 says so in prose), and each `SyncPlayControls` mount
 * installed its own toast voice: the second mount displaced the first, then the
 * FIRST unmount wrote `null` and deafened the survivor — a live surface with no
 * refusal voice at all, silently. `addSyncPlayWireErrorListener` returns a
 * disposer that removes exactly its own registration, so every mounted surface
 * hears every frame and no lifetime can mute another's.
 */
const removeWireErrorListener = addSyncPlayWireErrorListener((code) => {
  toasts.error(errorCodeMessage(code, config?.locale, t('syncplay.commandRejected')));
});
onScopeDispose(removeWireErrorListener);

// ---- buffer-wait state ---------------------------------------------------
/** Whether any room member is currently buffering (tracked locally). */
const waitingForMembers = ref(false);

// ⚠ S283: there was a `bufferingMembers` ref here, rendered as a "who are we
// waiting for" list. Nothing ever pushed a name into it — the only write in the
// component set it back to `[]` — so `bufferingMembers.length > 0` was
// permanently false and the whole `__wait-members` span was unreachable markup.
// It was removed rather than populated because there is NO per-member buffering
// signal to populate it FROM: `@phlix/syncplay` carries buffering only as a
// group-wide `PlaybackState`, never per member, and this component's own
// `syncStatus` is derived locally from drift. Naming the members would need a
// server-side presence/buffer report that does not exist. See the worklog.

// Check if we're waiting for buffer sync
const isWaitingForBuffer = computed(() => {
  return waitingForMembers.value || syncPlay.syncStatus === 're-syncing';
});

// ---- reconnect-exhausted (phlix-ui-player-011) ------------------------------
/**
 * The api module parks the reconnect ladder once the whole backoff budget is
 * spent and mirrors that transition onto the store's `reconnectExhausted`
 * (CU-077). Until this finding nothing rendered the flag: a member whose
 * watch-party socket died permanently saw stale UI and had no way back from
 * the player. This state is TERMINAL (unlike the transient buffer-wait above,
 * which is a live spinner), so it gets an `role="alert"` banner with a Retry
 * that hands straight to {@link useSyncPlayStore.retryRealtimeConnection}.
 * The store action is an honest no-op when the ladder is not parked, and the
 * banner's lifetime rides the module's transition fire — never a local guess.
 */
function retryRealtimeConnection(): void {
  syncPlay.retryRealtimeConnection();
}

// ---- synced transport -----------------------------------------------------
/**
 * Send a synced play command to all room members.
 *
 * M-UI-12: `sendCommand` THROWS when the frame cannot reach the wire (and a
 * socket throw propagates through it), so the `emit` below — the local
 * player's cue to start playing "for everyone" — only ever runs for a command
 * that was actually broadcast. When it fails, the user gets a toast, not a
 * console line, and the local transport honestly stays put.
 *
 * ⚠ S-player-046 (finding phlix-ui-player-041): SYNCHRONOUS, on purpose, and
 * the old `await syncPlay.sendCommand(...)` said otherwise. `sendCommand`
 * returns `void` — it writes the socket frame synchronously and throws
 * synchronously — so awaiting it could only ever await `undefined`. That is not
 * a bug, but it is a false statement in the shape of the code: it reads as
 * "wait for the group to acknowledge", and no acknowledgement exists at this
 * layer (the server's answer arrives later as its own broadcast or a
 * `syncplay_error` frame, through the listener above). A future reader who
 * believed the await would add a local mutation after a point that proves
 * nothing. The honest fix is the one taken here: drop the await. If an ack
 * roundtrip is ever planned, the store method becomes `Promise<void>` at that
 * moment and the awaits come back with it.
 */
function syncedPlay(): void {
  if (!syncPlay.isInRoom) return;
  try {
    syncPlay.sendCommand('play');
    emit('play');
  } catch {
    toasts.error(t('syncplay.commandFailed'));
  }
}

/**
 * Send a synced pause command to all room members. Same M-UI-12 contract as
 * {@link syncedPlay}: no delivery, no local `emit`, no silent lie. Sync for
 * the same reason phlix-ui-player-041 gives.
 */
function syncedPause(): void {
  if (!syncPlay.isInRoom) return;
  try {
    syncPlay.sendCommand('pause');
    emit('pause');
  } catch {
    toasts.error(t('syncplay.commandFailed'));
  }
}

/**
 * Toggle play/pause and broadcast to room.
 */
function syncedTogglePlay(): void {
  if (props.isPlaying) {
    syncedPause();
  } else {
    syncedPlay();
  }
}

/**
 * Send a synced seek command to all room members. Same M-UI-12 contract:
 * the group hears the seek, or the user is told it did not land — the local
 * transport is never moved on a dropped broadcast. Sync per 041.
 */
function syncedSeek(position: number): void {
  if (!syncPlay.isInRoom) return;
  try {
    syncPlay.sendCommand('seek', { position });
    emit('seek', position);
  } catch {
    toasts.error(t('syncplay.commandFailed'));
  }
}

// Seek by delta (rewind/fast-forward)
const SEEK_DELTA = 10; // seconds

/**
 * Rewind by SEEK_DELTA seconds and broadcast to room.
 */
function syncedRewind(): void {
  const newPosition = Math.max(0, props.position - SEEK_DELTA);
  syncedSeek(newPosition);
}

/**
 * Fast-forward by SEEK_DELTA seconds and broadcast to room.
 */
function syncedFastForward(): void {
  const newPosition = Math.min(props.duration, props.position + SEEK_DELTA);
  syncedSeek(newPosition);
}

// ---- remote state sync ----------------------------------------------------
// When the server indicates we're waiting for members, show the indicator
// phlix-ui-player-041: every NON-waiting status clears the latch. The old law
// released only on 'synced', so a group that slipped into drift while we were
// waiting kept the transient "Waiting for members…" banner up indefinitely —
// outOfSync is a different honest state and must not inherit the wait.
watch(
  () => syncPlay.syncStatus,
  (status) => {
    if (status === 're-syncing') {
      waitingForMembers.value = true;
    } else {
      waitingForMembers.value = false;
    }
  },
);
</script>

<template>
  <div v-if="syncPlay.isInRoom" class="syncplay-controls">
    <!-- Buffer-wait indicator -->
    <div
      v-if="isWaitingForBuffer"
      class="syncplay-controls__wait"
      role="status"
      :aria-label="t('syncplay.waitingForMembers')"
    >
      <Icon name="spinner" class="syncplay-controls__wait-icon" />
      <span class="syncplay-controls__wait-label">
        {{ t('syncplay.waitingForMembers') }}
      </span>
    </div>

    <!-- Reconnect-exhausted indicator (phlix-ui-player-011) — terminal state:
         the ladder is parked and only a Retry (or a wake signal) re-dials it.
         Deliberately NOT role=status: an alert announces itself to assistive
         tech, which is right for a dead connection and wrong for a spinner. -->
    <div
      v-if="syncPlay.reconnectExhausted"
      class="syncplay-controls__reconnect"
      role="alert"
    >
      <Icon name="alert" class="syncplay-controls__reconnect-icon" />
      <span class="syncplay-controls__reconnect-label">
        {{ t('syncplay.reconnectExhausted') }}
      </span>
      <button
        type="button"
        class="syncplay-controls__reconnect-retry"
        @click="retryRealtimeConnection"
      >
        {{ t('common.retry') }}
      </button>
    </div>

    <!-- Custody-starvation indicator (S-ui-once-44 / phlix-ui-once-010) — the
         bearer WS carrier structurally cannot exist under cookie custody, so
         the live surfaces sit dead on purpose: show the fact. Deliberately NO
         retry button: retrying a custody property is theater — restoring these
         surfaces needs a server-minted WS ticket (cross-target follow-on). -->
    <div
      v-if="syncPlay.syncPlayCustodyStarved || syncPlay.hubRelayCustodyStarved"
      class="syncplay-controls__reconnect syncplay-controls__custody"
      role="alert"
    >
      <Icon name="alert" class="syncplay-controls__reconnect-icon" />
      <span class="syncplay-controls__reconnect-label">
        {{ t('syncplay.cookieCustodyUnavailable') }}
      </span>
    </div>

    <!-- Synced transport controls -->
    <div class="syncplay-controls__transport">
      <!-- Rewind -->
      <button
        type="button"
        class="syncplay-controls__btn"
        :aria-label="t('syncplay.rewind')"
        @click="syncedRewind"
      >
        <Icon name="rewind" />
      </button>

      <!-- Play/Pause (synced) -->
      <button
        type="button"
        class="syncplay-controls__btn syncplay-controls__btn--primary"
        :aria-label="isPlaying ? t('syncplay.pauseAll') : t('syncplay.playAll')"
        @click="syncedTogglePlay"
      >
        <Icon :name="isPlaying ? 'pause' : 'play'" />
      </button>

      <!-- Fast-forward -->
      <button
        type="button"
        class="syncplay-controls__btn"
        :aria-label="t('syncplay.fastForward')"
        @click="syncedFastForward"
      >
        <Icon name="forward" />
      </button>
    </div>

    <!-- Sync status indicator -->
    <div
      class="syncplay-controls__status"
      :class="`syncplay-controls__status--${syncPlay.syncStatus}`"
    >
      <Icon
        :name="syncPlay.syncStatus === 'synced' ? 'check' : syncPlay.syncStatus === 'outOfSync' ? 'alert' : 'spinner'"
        class="syncplay-controls__status-icon"
      />
      <span class="syncplay-controls__status-label">
        {{ syncPlay.syncStatus === 'synced' ? t('syncplay.synced') :
           syncPlay.syncStatus === 'outOfSync' ? t('syncplay.outOfSync') :
           t('syncplay.reSyncing') }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.syncplay-controls {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-2) var(--space-4);
  background: var(--surface-1);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
}

/* Buffer-wait indicator */
.syncplay-controls__wait {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background: color-mix(in srgb, var(--warning) 15%, transparent);
  border: 1px solid color-mix(in srgb, var(--warning) 40%, transparent);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: var(--warning);
}

.syncplay-controls__wait-icon {
  width: 14px;
  height: 14px;
  animation: spin 1s linear infinite;
}

.syncplay-controls__wait-label {
  font-weight: var(--fw-medium);
}

/* Reconnect-exhausted indicator (phlix-ui-player-011) — terminal, so error
   colors and NO spinner: the transient wait above animates, this one shouts. */
.syncplay-controls__reconnect {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background: color-mix(in srgb, var(--error) 15%, transparent);
  border: 1px solid color-mix(in srgb, var(--error) 40%, transparent);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: var(--error);
}

.syncplay-controls__reconnect-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.syncplay-controls__reconnect-label {
  font-weight: var(--fw-medium);
}

.syncplay-controls__reconnect-retry {
  border: 1px solid currentColor;
  border-radius: var(--radius-md);
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: var(--fw-semibold);
  padding: var(--space-1) var(--space-2);
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out);
}

.syncplay-controls__reconnect-retry:hover {
  background: color-mix(in srgb, var(--error) 25%, transparent);
}

/* Synced transport controls */
.syncplay-controls__transport {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.syncplay-controls__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: var(--radius-md);
  background: var(--surface-2);
  color: var(--text-muted);
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}

.syncplay-controls__btn:hover {
  background: var(--surface-3);
  color: var(--text);
}

.syncplay-controls__btn:active {
  transform: scale(0.95);
}

.syncplay-controls__btn--primary {
  width: 44px;
  height: 44px;
  background: var(--accent);
  color: var(--accent-text);
  border-radius: var(--radius-full);
}

.syncplay-controls__btn--primary:hover {
  background: color-mix(in srgb, var(--accent) 85%, white);
  color: var(--accent-text);
}

.syncplay-controls__btn--primary :deep(svg) {
  width: 20px;
  height: 20px;
}

/* Sync status indicator */
.syncplay-controls__status {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  font-weight: var(--fw-medium);
  margin-left: auto;
}

.syncplay-controls__status--synced {
  background: color-mix(in srgb, var(--success) 15%, transparent);
  color: var(--success);
}

.syncplay-controls__status--outOfSync {
  background: color-mix(in srgb, var(--error) 15%, transparent);
  color: var(--error);
}

.syncplay-controls__status--re-syncing {
  background: color-mix(in srgb, var(--warning) 15%, transparent);
  color: var(--warning);
}

.syncplay-controls__status--re-syncing .syncplay-controls__status-icon {
  animation: spin 1s linear infinite;
}

.syncplay-controls__status-icon {
  width: 12px;
  height: 12px;
}

.syncplay-controls__status-label {
  letter-spacing: var(--tracking-tight);
}

/* phlix-ui-player-050 (spin seats): honor prefers-reduced-motion — belt-and-
   suspenders behind the global html[data-reduced-motion] kill-switch (the
   doctrine stated in src/tokens/reduced-motion.test.ts); `animation: none`
   idiom per TranscodePreparing.vue. Covers BOTH spins: the waiting-icon and
   the re-syncing status chip. */
@media (prefers-reduced-motion: reduce) {
  .syncplay-controls__wait-icon,
  .syncplay-controls__status--re-syncing .syncplay-controls__status-icon {
    animation: none;
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .syncplay-controls__wait {
    background: rgba(232, 163, 61, 0.15);
    border: 1px solid rgba(232, 163, 61, 0.4);
  }
  .syncplay-controls__reconnect {
    background: rgba(239, 94, 87, 0.15);
    border: 1px solid rgba(239, 94, 87, 0.4);
  }
  .syncplay-controls__reconnect-retry:hover { background: rgba(239, 94, 87, 0.25); }
  .syncplay-controls__btn--primary:hover { background: rgb(247, 179, 69); }
  .syncplay-controls__status--synced { background: rgba(97, 192, 115, 0.15); }
  .syncplay-controls__status--outOfSync { background: rgba(239, 94, 87, 0.15); }
  .syncplay-controls__status--re-syncing { background: rgba(232, 163, 61, 0.15); }
}

</style>
