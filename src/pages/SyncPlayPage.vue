<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * SyncPlayPage — group-watch rooms management.
 * Route: /app/syncplay
 * Shows user's active rooms and provides create/join functionality.
 *
 * Supports "join by link" via ?room=<roomId> query parameter,
 * which auto-opens the modal in join mode with the room ID pre-filled.
 */
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessages } from '../composables/useMessages';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useToastStore } from '../stores/useToastStore';
import { useMediaApiBase } from '../composables/useApiBase';
import type { SyncPlayRoom } from '../types/syncplay';
import SyncPlayModal from '../components/syncplay/SyncPlayModal.vue';
import Button from '../components/ui/Button.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import Icon from '../components/Icon.vue';
import Spinner from '../components/ui/Spinner.vue';
import Card from '../components/ui/Card.vue';
import type { SyncPlayRole } from '../types/syncplay';

const { t } = useMessages();
const syncPlay = useSyncPlayStore();
const toasts = useToastStore();
const mediaApiBase = useMediaApiBase();
const route = useRoute();
const router = useRouter();

const showModal = ref(false);
const prefilledRoomId = ref<string | undefined>(undefined);
/** ui__webux m25 — the leave gate: one click arms the dialog, not the leave. */
const leaveConfirmOpen = ref(false);

/**
 * The dialog's scenario copy (ConfirmDialog law: the caller owns it). With a
 * room it names the room and states the stake; the session-without-room edge
 * (the button renders off the SESSION) gets the bare action caption rather
 * than an empty-quoted ghost — an honest degenerate, never fabricated scope.
 */
const leaveConfirmMessage = computed(() =>
  syncPlay.currentRoom
    ? t('syncplay.leaveConfirm', { name: syncPlay.currentRoom.name })
    : t('syncplay.leaveRoom'),
);

const effectiveApiBase = computed(() => mediaApiBase.value);

/**
 * Member-role label. The vocabulary this switch SPENDS is wider than the
 * vocabulary the adapter can REACH: `normalizeMembers()` (src/api/syncplay.ts)
 * emits `owner`/`contributor` only — the member wire frame carries the
 * `is_host` boolean and nothing else — so the `editor`/`none` arms, and the
 * two i18n keys they consume, are translation for a contract-pinned role
 * (SSOT: `@phlix/contracts`) the server does not yet emit per member. The
 * arms stay as the forward-adoption surface: when a real per-member role
 * arrives on the wire, correct labels light up here with no page change
 * (review ui__fedev #4 / CU-096).
 *
 * phlix-ui__player::S-player-050 (review ui-player-052): the default arm used
 * to `return role` — a wire token outside the four mapped values (e.g. a
 * future 'moderator') printed its snake_case English spelling straight to the
 * member DOM in every locale. An unmapped enum is never display copy: the arm
 * now logs the unmapped value (the page cannot name what the contract has not
 * mapped, but a developer should be able to see it arrived) and falls back to
 * `syncplay.roleMember`, the honest generic label of the vocabulary.
 */
function getRoleLabel(role: SyncPlayRole): string {
  switch (role) {
    case 'owner':
      return t('syncplay.roleOwner');
    case 'editor':
      return t('syncplay.roleEditor');
    case 'contributor':
      return t('syncplay.roleContributor');
    case 'none':
      return t('syncplay.roleMember');
    default:
      console.warn(`[syncplay] unmapped member role from the wire: ${JSON.stringify(role)}`);
      return t('syncplay.roleMember');
  }
}

/**
 * A member's display name (phlix-ui__player::S-player-050, review ui-player-051).
 * `normalizeMembers()` now yields `name: string | null` — null is the wire's
 * own silence — so the localized placeholder is minted HERE, at the render
 * site, instead of riding in from the api layer as English prose.
 */
function memberName(member: { name: string | null }): string {
  return member.name ?? t('syncplay.unknownMember');
}

/** Avatar initial, derived from the same string the row prints. */
function memberInitial(member: { name: string | null }): string {
  const name = member.name ?? t('syncplay.unknownMember');
  return name.charAt(0).toUpperCase();
}

const statusIcon = computed(() => {
  switch (syncPlay.syncStatus) {
    case 'synced':
      return 'check';
    case 'outOfSync':
      return 'alert';
    case 're-syncing':
      return 'spinner';
    default:
      return 'check';
  }
});

const statusLabel = computed(() => {
  switch (syncPlay.syncStatus) {
    case 'synced':
      return t('syncplay.synced');
    case 'outOfSync':
      return t('syncplay.outOfSync');
    case 're-syncing':
      return t('syncplay.reSyncing');
    default:
      return t('syncplay.synced');
  }
});

async function refresh(): Promise<void> {
  if (syncPlay.isInRoom && syncPlay.currentRoom) {
    await syncPlay.refreshState(effectiveApiBase.value);
    await syncPlay.refreshMembers(effectiveApiBase.value);
  }
}

onMounted(() => {
  void refresh();
  // Support "join by link" — if ?room=<id> is in the URL, pre-fill and open join modal.
  // route.query.room is LocationQueryValue = string | string[] | null, so NARROW
  // it honestly instead of casting: a repeated ?room=a&room=b arrives as an
  // ARRAY, and `.trim()` on that array would throw a TypeError inside onMounted
  // (the `as string | undefined` cast hid exactly that). Array form → first
  // string entry; null/absent/anything else → undefined.
  const rawRoom = route.query.room;
  const roomParam =
    typeof rawRoom === 'string'
      ? rawRoom
      : Array.isArray(rawRoom)
        ? rawRoom.find((entry): entry is string => typeof entry === 'string')
        : undefined;
  if (roomParam && roomParam.trim()) {
    prefilledRoomId.value = roomParam.trim();
    showModal.value = true;
  }
});

async function handleLeaveRoom(): Promise<void> {
  if (syncPlay.currentRoom) {
    await syncPlay.leaveRoom(effectiveApiBase.value);
  }
}

/**
 * Consume `SyncPlayModal`'s `joined` event (S285).
 *
 * The event had no listener anywhere — not here and not in `Player.vue` — so
 * S283's work to make it reachable and correct fed nothing. Two things have to
 * happen once a join succeeds, and neither of them can be done by the modal:
 *
 * 1. **Retire the join-link.** `onMounted` opens this modal in join mode
 *    whenever `?room=<id>` is in the URL. Left in place, that query param
 *    re-opens the join dialog on every reload and every back-navigation for a
 *    room the user is ALREADY in. Both the query param and the prop that
 *    mirrors it are cleared, so the link is consumed exactly once.
 * 2. **Name the room that was joined.** The room card renders below, but only
 *    after the store has settled and only on this page; the confirmation names
 *    the room from the event's own payload — which is the only reason the event
 *    carries one.
 */
function onJoined(room: SyncPlayRoom): void {
  toasts.success(t('syncplay.joinedRoom', { name: room.name }));
  prefilledRoomId.value = undefined;
  if (route.query.room !== undefined) {
    const { room: _consumed, ...rest } = route.query;
    void router.replace({ query: rest });
  }
}
</script>

<template>
  <div class="syncplay-page">
    <header class="syncplay-page__header">
      <div class="syncplay-page__title-row">
        <h1 class="syncplay-page__title">{{ t('syncplay.syncPlay') }}</h1>
        <Button variant="solid" @click="showModal = true">
          <Icon name="plus" />
          {{ t('syncplay.createRoom') }}
        </Button>
      </div>
    </header>

    <!-- Loading state -->
    <div v-if="syncPlay.isLoading" class="syncplay-page__loading" role="status" aria-busy="true">
      <Spinner :label="t('syncplay.loading')" />
    </div>

    <!-- Error state -->
    <div v-else-if="syncPlay.error" class="syncplay-page__error" role="alert">
      <Icon name="error" class="syncplay-page__error-icon" />
      <p class="syncplay-page__error-text">{{ syncPlay.error }}</p>
      <Button variant="ghost" size="sm" @click="syncPlay.clearError()">
        {{ t('common.dismiss') }}
      </Button>
    </div>

    <!-- Active room -->
    <section v-else-if="syncPlay.isInRoom" class="syncplay-page__section">
      <h2 class="syncplay-page__section-title">{{ t('syncplay.currentRoom') }}</h2>
      <Card class="syncplay-page__room-card" :padding="false">
        <div class="syncplay-page__room">
          <div class="syncplay-page__room-info">
            <Icon name="user" class="syncplay-page__room-icon" />
            <div>
              <p class="syncplay-page__room-name">{{ syncPlay.currentRoom?.name }}</p>
              <p class="syncplay-page__room-meta">
                {{ t('syncplay.members', { count: syncPlay.members.length }) }}
              </p>
            </div>
          </div>
          <div class="syncplay-page__room-status">
            <span
              class="syncplay-page__status-badge"
              :class="`syncplay-page__status-badge--${syncPlay.syncStatus}`"
            >
              <Icon :name="statusIcon" size="sm" />
              {{ statusLabel }}
            </span>
            <Button variant="ghost" size="sm" @click="leaveConfirmOpen = true">
              {{ t('syncplay.leaveRoom') }}
            </Button>
          </div>
        </div>
      </Card>

      <!-- Members list -->
      <div class="syncplay-page__members">
        <h3 class="syncplay-page__members-title">{{ t('syncplay.members', { count: syncPlay.members.length }) }}</h3>
        <ul class="syncplay-page__member-list">
          <li
            v-for="member in syncPlay.members"
            :key="member.id"
            class="syncplay-page__member"
          >
            <span class="syncplay-page__member-avatar">
              {{ memberInitial(member) }}
            </span>
            <span class="syncplay-page__member-name">{{ memberName(member) }}</span>
            <span class="syncplay-page__member-role">
              {{ getRoleLabel(member.role) }}
            </span>
          </li>
        </ul>
      </div>
    </section>

    <!-- No active room -->
    <div v-else class="syncplay-page__empty">
      <Icon name="user" class="syncplay-page__empty-icon" />
      <p class="syncplay-page__empty-text">{{ t('syncplay.notInRoom') }}</p>
      <p class="syncplay-page__empty-hint">{{ t('syncplay.notInRoomHint') }}</p>
      <div class="syncplay-page__empty-actions">
        <Button variant="solid" @click="showModal = true">
          <Icon name="plus" />
          {{ t('syncplay.createRoom') }}
        </Button>
      </div>
    </div>

    <!-- SyncPlay modal (prefilledRoomId from ?room= query param triggers join mode) -->
    <SyncPlayModal v-model="showModal" :prefilled-room-id="prefilledRoomId" @joined="onJoined" />

    <!-- ui__webux m25: leaving a shared room is consequential — confirm it,
         with the same danger treatment every other destructive gate uses. -->
    <ConfirmDialog
      v-model:open="leaveConfirmOpen"
      :message="leaveConfirmMessage"
      :confirm-label="t('syncplay.leaveRoom')"
      danger
      @confirm="handleLeaveRoom"
    />
  </div>
</template>

<style scoped>
.syncplay-page {
  max-width: 720px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
}

.syncplay-page__header {
  margin-bottom: var(--space-6);
}

.syncplay-page__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.syncplay-page__title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--fw-semibold);
  color: var(--text);
  margin: 0;
}

.syncplay-page__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.syncplay-page__section-title {
  font-size: var(--text-lg);
  font-weight: var(--fw-semibold);
  color: var(--text);
  margin: 0;
}

.syncplay-page__loading {
  display: flex;
  justify-content: center;
  padding: var(--space-8) 0;
}

.syncplay-page__error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-6);
  background: var(--error-bg);
  border-radius: var(--radius-lg);
  text-align: center;
}

.syncplay-page__error-icon {
  color: var(--error);
  width: 32px;
  height: 32px;
}

.syncplay-page__error-text {
  color: var(--error);
  margin: 0;
}

.syncplay-page__room-card {
  overflow: hidden;
}

.syncplay-page__room {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4);
}

.syncplay-page__room-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.syncplay-page__room-icon {
  width: 24px;
  height: 24px;
  color: var(--color-accent);
}

.syncplay-page__room-name {
  font-weight: var(--fw-semibold);
  color: var(--text);
  margin: 0;
}

.syncplay-page__room-meta {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  margin: 0;
}

.syncplay-page__room-status {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.syncplay-page__status-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--fw-medium);
}

.syncplay-page__status-badge--synced {
  background: var(--color-success-subtle);
  color: var(--color-success);
}

.syncplay-page__status-badge--outOfSync {
  background: var(--color-warning-subtle);
  color: var(--color-warning);
}

.syncplay-page__status-badge--re-syncing {
  background: var(--color-info-subtle);
  color: var(--color-info);
}

.syncplay-page__members {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}

.syncplay-page__members-title {
  font-size: var(--text-sm);
  font-weight: var(--fw-semibold);
  color: var(--color-text-secondary);
  margin: 0 0 var(--space-3) 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.syncplay-page__member-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.syncplay-page__member {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2);
  border-radius: var(--radius-md);
}

.syncplay-page__member:hover {
  background: var(--bg-tertiary);
}

.syncplay-page__member-avatar {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--color-accent);
  color: var(--color-accent-contrast);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--fw-semibold);
  font-size: var(--text-sm);
}

.syncplay-page__member-name {
  flex: 1;
  font-weight: var(--fw-medium);
  color: var(--text);
}

.syncplay-page__member-role {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.syncplay-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-12) var(--space-6);
  text-align: center;
}

.syncplay-page__empty-icon {
  width: 48px;
  height: 48px;
  color: var(--text-tertiary);
}

.syncplay-page__empty-text {
  font-size: var(--text-lg);
  font-weight: var(--fw-semibold);
  color: var(--text);
  margin: 0;
}

.syncplay-page__empty-hint {
  color: var(--color-text-secondary);
  margin: 0;
  max-width: 300px;
}

.syncplay-page__empty-actions {
  margin-top: var(--space-4);
  display: flex;
  gap: var(--space-3);
}
</style>
