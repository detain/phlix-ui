<!--
  * SyncPlay player overlay — shown when in a SyncPlay room.
  *
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script lang="ts">
/**
 * syncStatusView — the ONE status-chip mapping behind every syncplay surface.
 *
 * phlix-ui__player::S-player-043 (review ui-player-085, "doctrine divergence").
 * Two hand-rolled switches read the same store field and answered an
 * UNRECOGNIZED state in opposite directions:
 *
 *   - `src/components/syncplay/SyncPlayOverlay.vue:50-77` at the anchor was
 *     already honest (landed by phlix-ui-player-050): unknown → `alert` +
 *     `syncplay.outOfSync`.
 *   - `src/pages/SyncPlayPage.vue:107-131` at the anchor fell through to
 *     `check` + `syncplay.synced` — the GREEN chip for a state nothing
 *     recognizes. Measured, not assumed: injecting `'re-resolving'` into the
 *     store seam printed `Synced` with class
 *     `syncplay-page__status-badge--re-resolving` before this step changed
 *     anything, and prints `Out of sync` now.
 *
 * Correcting only the page would leave two maps free to drift apart again, so
 * the mapping lives HERE and the page imports it: one function, two consumers,
 * and the divergence is unrepresentable rather than merely untested. The seat
 * designates this file "(shared status helper)"
 * (`reviews/seats/phlix-ui__player/S-player-043.md:5`); no shared helper
 * existed at the anchor — this block creates the only one. A module-scope
 * `<script>` beside `<script setup>` is the repo's own shape for a value an
 * SFC exports (`ToastHost.vue:6-9`, `player/CaptionOverlay.vue:6-13`).
 *
 * The unknown arm fails CONSERVATIVE: a surface may claim `synced` only when
 * the store affirmatively says so. `outOfSync` is the honest reading of "I do
 * not know" — it is the state a member can act on — and inventing a fourth
 * label would need a catalog key, which is outside this seat's `Files:` list.
 */
import type { IconName } from '../Icon.vue';
import type { MessageKey } from '../../i18n/messages';

/** The palette modifier a status chip is allowed to wear. */
export type SyncPlayStatusTone = 'synced' | 're-syncing' | 'outOfSync';

/** Everything a syncplay surface renders for one `syncStatus` value. */
export interface SyncPlayStatusView {
  /** Glyph handed to `<Icon :name>`. */
  icon: IconName;
  /** Catalog key the chip's text resolves through. */
  labelKey: MessageKey;
  /** Modifier driving the chip's palette class. */
  tone: SyncPlayStatusTone;
}

const SYNCED_VIEW: SyncPlayStatusView = {
  icon: 'check',
  labelKey: 'syncplay.synced',
  tone: 'synced',
};
const RESYNCING_VIEW: SyncPlayStatusView = {
  icon: 'spinner',
  labelKey: 'syncplay.reSyncing',
  tone: 're-syncing',
};
const OUT_OF_SYNC_VIEW: SyncPlayStatusView = {
  icon: 'alert',
  labelKey: 'syncplay.outOfSync',
  tone: 'outOfSync',
};

/**
 * Map a store `syncStatus` onto the chip that states it.
 *
 * `status` is typed `unknown` ON PURPOSE. The store computed is total over the
 * three values today (`useSyncPlayStore.ts:491-498` — no session → `outOfSync`,
 * `waiting` → `re-syncing`, else drift past the threshold), so a parameter
 * typed as that union would let the compiler certify the switch complete while
 * the runtime kept feeding it whatever a future widening, a wire frame or a
 * `null` actually produced. The three affirmative arms are what a member is
 * told; everything else is the unknown arm below.
 */
export function syncStatusView(status: unknown): SyncPlayStatusView {
  switch (status) {
    case 'synced':
      return SYNCED_VIEW;
    case 're-syncing':
      return RESYNCING_VIEW;
    case 'outOfSync':
      return OUT_OF_SYNC_VIEW;
    default:
      // THE UNKNOWN ARM — the reason this function exists. Anything the three
      // cases did not affirmatively match — a future state, `undefined`
      // because the session vanished, a non-string, `null` — is never allowed
      // to read green.
      return OUT_OF_SYNC_VIEW;
  }
}
</script>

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

/**
 * phlix-ui__player::S-player-043 (review ui-player-085): the two switches that
 * used to sit here are now the module-level {@link syncStatusView} above — the
 * SAME function `src/pages/SyncPlayPage.vue` calls, so the two surfaces cannot
 * answer an unrecognized state in opposite directions again. What a member
 * SEES here is unchanged for all three known states (label and glyph are
 * byte-identical to phlix-ui-player-050's honest default); the one behaviour
 * that DOES move is the palette class for an unrecognized value, which used to
 * mint `syncplay-overlay__status--<raw>` — a class no rule in this file styles
 * — and now wears `--outOfSync` like the label claims.
 */
const statusView = computed(() => syncStatusView(status.value));

const statusLabel = computed(() => t(statusView.value.labelKey));

const statusIcon = computed(() => statusView.value.icon);

/**
 * S-player-046 (finding phlix-ui-player-060): the malformed-frame count, at
 * last on a surface a human reads.
 *
 * `api/syncplay.ts` has counted inbound frames that fail to JSON-parse since
 * phlix-ui-player-040, and `getSyncPlayParseErrorCount()` was exported for it —
 * with ZERO consumers in `src/`. So the cure bought an honest number nobody
 * could see, and a server (or an intermediary) speaking broken frames still
 * looked like a healthy link: the green "Synced" chip is derived from local
 * drift, which junk frames do not move, because they never reach the reducer.
 * The count rides the store mirror (`syncPlay.syncPlayParseErrors`, seeded at
 * setup and announced on every transition — including the fresh-session reset
 * to 0, which is why this row can disappear on a rejoin rather than pin at the
 * old room's total).
 *
 * Rendered ONLY when non-zero, and as a warning rather than an error: a
 * malformed frame is a real defect on the wire but the socket itself is alive
 * and every VALID frame still flows, so it must not read like a dead
 * connection (that voice is `reconnectExhausted` below, which is terminal).
 * No retry control: nothing here is retryable — the fault is the peer
 * encoding frames, not a request this client made.
 */
const parseErrors = computed(() => syncPlay.syncPlayParseErrors);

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

    <!-- S-player-043: the palette modifier comes from the shared view's `tone`,
         not the raw store string. An unrecognized state used to mint a class
         that no rule in this file styles, so the chip fell back to the neutral
         base — and the label could read "Out of sync" over an uncoloured pill.
         `tone` is the same three-value set the stylesheet owns. -->
    <div class="syncplay-overlay__status" :class="`syncplay-overlay__status--${statusView.tone}`">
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

    <!-- S-player-046 (phlix-ui-player-060) — malformed-frame diagnostics.
         Non-zero only: a healthy link shows nothing, so the row can never
         become background noise on the badge. Warning colors, not error: the
         socket is up and valid frames still flow (the terminal dead-link voice
         is the reconnect row above). role=status, not alert — this is a
         condition worth reading, not a decision the user must make. -->
    <div
      v-if="parseErrors > 0"
      class="syncplay-overlay__parse"
      role="status"
    >
      <Icon name="alert" class="syncplay-overlay__parse-icon" />
      <span class="syncplay-overlay__parse-label">
        {{ t('syncplay.malformedFrames', { count: parseErrors }) }}
      </span>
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

/* S-player-046 (phlix-ui-player-060) — malformed-frame diagnostics row.
   Warning palette (the transient family the re-syncing chip belongs to), NOT
   the error palette the terminal reconnect banner uses: a junk frame is a real
   wire defect but the link is alive and valid frames still flow. */
.syncplay-overlay__parse {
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

.syncplay-overlay__parse-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.syncplay-overlay__parse-label {
  font-weight: var(--fw-medium);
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
  .syncplay-overlay__parse {
    background: rgba(232, 163, 61, 0.15);
    border: 1px solid rgba(232, 163, 61, 0.4);
  }
}

</style>
