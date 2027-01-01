<!--
  * SyncPlay player overlay — shown when in a SyncPlay room.
  *
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * SyncPlayOverlay — overlay badge showing SyncPlay room status below the player.
 *
 * Shows:
 *   - SyncPlay badge with room name
 *   - Member count and online users list
 *   - Sync status indicator (synced/outOfSync/re-syncing)
 *   - phlix-ui-player-011: terminal reconnect-exhausted banner with Retry
 *   - Leave room button
 */
import { computed } from 'vue';
import Icon from '../Icon.vue';
import Button from '../ui/Button.vue';
import { useSyncPlayStore } from '../../stores/useSyncPlayStore';
import { useMessages } from '../../composables/useMessages';
import { useMediaApiBase } from '../../composables/useApiBase';

const props = defineProps<{
  /** Optional API base URL override; falls back to useMediaApiBase(). */
  apiBase?: string;
}>();

const { t } = useMessages();
const syncPlay = useSyncPlayStore();
const mediaApiBase = useMediaApiBase();
const effectiveApiBase = computed(() => props.apiBase ?? mediaApiBase.value);

const roomName = computed(() => syncPlay.currentRoom?.name ?? 'SyncPlay');
const memberCount = computed(() => syncPlay.onlineMembers.length);

/**
 * phlix-ui__player::S-player-050 (review ui-player-051): `SyncPlayUser.name` is
 * `string | null` now — the api layer stopped baking the English 'Unknown' into
 * the view-model — so this overlay mints the localized placeholder at its own
 * render site. Without it a nameless member would render an empty row.
 */
function memberName(member: { name: string | null }): string {
  return member.name ?? t('syncplay.unknownMember');
}
const status = computed(() => syncPlay.syncStatus);

const statusLabel = computed(() => {
  // phlix-ui-player-050 — honest default: `syncStatus` is total over its
  // three values TODAY, but the old fall-through answered ANY unrecognized
  // state with the green 'Synced'. A display may claim synced only when the
  // store affirmatively says so; unknown fails conservative — the chip
  // reads 'Out of sync' rather than lying the other way.
  switch (status.value) {
    case 'synced':
      return t('syncplay.synced');
    case 're-syncing':
      return t('syncplay.reSyncing');
    default:
      return t('syncplay.outOfSync');
  }
});

const statusIcon = computed(() => {
  // phlix-ui-player-050: same honest-default shape as the label — an
  // unrecognized state shows the alert glyph, never the check.
  switch (status.value) {
    case 'synced':
      return 'check';
    case 're-syncing':
      return 'spinner';
    default:
      return 'alert';
  }
});

async function leaveRoom(): Promise<void> {
  await syncPlay.leaveRoom(effectiveApiBase.value);
}

/**
 * phlix-ui-player-011: the api module parks the reconnect ladder when the
 * backoff budget is spent and mirrors that onto `syncPlay.reconnectExhausted`
 * (CU-077). Terminal state, so it renders an `role="alert"` banner (NOT the
 * transient spinner language the status chip uses while re-syncing) with a
 * Retry wired to the store's {@link useSyncPlayStore.retryRealtimeConnection}
 * — an honest no-op unless a ladder is actually parked; the banner's lifetime
 * rides the module's transition fire, never a local guess.
 */
function retryRealtimeConnection(): void {
  syncPlay.retryRealtimeConnection();
}
</script>

<template>
  <div v-if="syncPlay.isInRoom" class="syncplay-overlay">
    <div class="syncplay-overlay__badge">
      <Icon name="user" class="syncplay-overlay__icon" />
      <span class="syncplay-overlay__label">SyncPlay: {{ roomName }}</span>
    </div>

    <div class="syncplay-overlay__status" :class="`syncplay-overlay__status--${status}`">
      <Icon :name="statusIcon" class="syncplay-overlay__status-icon" />
      <span class="syncplay-overlay__status-label">{{ statusLabel }}</span>
    </div>

    <!-- phlix-ui-player-011 — terminal reconnect-exhausted row. Sits on its
         own line (flex-basis below) because it demands a decision, unlike the
         live status chip it rides alongside. -->
    <div
      v-if="syncPlay.reconnectExhausted"
      class="syncplay-overlay__reconnect"
      role="alert"
    >
      <Icon name="alert" class="syncplay-overlay__reconnect-icon" />
      <span class="syncplay-overlay__reconnect-label">{{ t('syncplay.reconnectExhausted') }}</span>
      <Button variant="ghost" size="sm" @click="retryRealtimeConnection">
        {{ t('common.retry') }}
      </Button>
    </div>

    <div class="syncplay-overlay__members">
      <span class="syncplay-overlay__member-count">
        <Icon name="user" />
        <!-- `syncplay.members` already renders the number ('{count} member |
             {count} members'), so the separate `{{ memberCount }}` that used to
             sit here printed it twice ("2 2 member | 2 members"). -->
        {{ t('syncplay.members', { count: memberCount }) }}
      </span>
      <ul class="syncplay-overlay__member-list">
        <li
          v-for="member in syncPlay.onlineMembers.slice(0, 5)"
          :key="member.id"
          class="syncplay-overlay__member"
        >
          <span class="syncplay-overlay__member-dot" />
          <span class="syncplay-overlay__member-name">{{ memberName(member) }}</span>
        </li>
        <!-- phlix-ui-player-050: the overflow chip is localized (was hardcoded
             English '+n more'); minted key syncplay.moreMembers, {count}. -->
        <li v-if="syncPlay.onlineMembers.length > 5" class="syncplay-overlay__member syncplay-overlay__member--more">
          {{ t('syncplay.moreMembers', { count: syncPlay.onlineMembers.length - 5 }) }}
        </li>
      </ul>
    </div>

    <Button variant="ghost" size="sm" @click="leaveRoom">
      {{ t('syncplay.leaveRoom') }}
    </Button>
  </div>
</template>

<style scoped>
.syncplay-overlay {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  flex-wrap: wrap;
}

.syncplay-overlay__badge {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background: var(--accent-soft);
  border-radius: var(--radius-full);
  border: 1px solid var(--accent-ring);
}

.syncplay-overlay__icon {
  color: var(--accent-text);
  font-size: var(--text-sm);
}

.syncplay-overlay__label {
  font-size: var(--text-xs);
  font-weight: var(--fw-semibold);
  color: var(--accent-text);
  letter-spacing: var(--tracking-tight);
}

.syncplay-overlay__status {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--fw-medium);
}

.syncplay-overlay__status--synced {
  background: color-mix(in srgb, var(--success) 15%, transparent);
  color: var(--success);
}

.syncplay-overlay__status--outOfSync {
  background: color-mix(in srgb, var(--error) 15%, transparent);
  color: var(--error);
}

.syncplay-overlay__status--re-syncing {
  background: color-mix(in srgb, var(--warning) 15%, transparent);
  color: var(--warning);
}

.syncplay-overlay__status--re-syncing .syncplay-overlay__status-icon {
  animation: spin 1s linear infinite;
}

/* phlix-ui-player-050: honor prefers-reduced-motion on the spin — belt-and-
   suspenders behind the global html[data-reduced-motion] kill-switch (the
   doctrine stated in src/tokens/reduced-motion.test.ts); `animation: none`
   idiom per TranscodePreparing.vue. */
@media (prefers-reduced-motion: reduce) {
  .syncplay-overlay__status--re-syncing .syncplay-overlay__status-icon {
    animation: none;
  }
}

/* phlix-ui-player-011 — terminal reconnect-exhausted banner. Error colors,
   no spin: transient states animate, dead ones announce. */
.syncplay-overlay__reconnect {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-basis: 100%;
  padding: var(--space-1) var(--space-3);
  background: color-mix(in srgb, var(--error) 15%, transparent);
  border: 1px solid color-mix(in srgb, var(--error) 40%, transparent);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: var(--error);
}

.syncplay-overlay__reconnect-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.syncplay-overlay__reconnect-label {
  font-weight: var(--fw-medium);
}

.syncplay-overlay__status-icon {
  font-size: var(--text-xs);
}

.syncplay-overlay__members {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.syncplay-overlay__member-count {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  flex-shrink: 0;
}

.syncplay-overlay__member-list {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  list-style: none;
  overflow: hidden;
}

.syncplay-overlay__member {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.syncplay-overlay__member--more {
  color: var(--text-subtle);
}

.syncplay-overlay__member-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--success);
  flex-shrink: 0;
}

.syncplay-overlay__member-name {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  .syncplay-overlay__status--synced { background: rgba(97, 192, 115, 0.15); }
  .syncplay-overlay__status--outOfSync { background: rgba(239, 94, 87, 0.15); }
  .syncplay-overlay__status--re-syncing { background: rgba(232, 163, 61, 0.15); }
  .syncplay-overlay__reconnect {
    background: rgba(239, 94, 87, 0.15);
    border: 1px solid rgba(239, 94, 87, 0.4);
  }
}

</style>
