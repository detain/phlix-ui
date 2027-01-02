<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script lang="ts">
/**
 * How often the open page re-reads the member roster
 * (phlix-ui__player::S-player-043, review ui-player-077).
 *
 * Module scope, not `<script setup>`, so the pin can import the SAME literal
 * the timer is armed with rather than re-typing 10 000 and passing against a
 * cadence nobody chose — the acceptance says "a bounded 10 s poll", and the
 * number has to be one testable value, not two.
 *
 * 10 s is the finding's own figure and it is deliberately slow: this is a
 * people-paced list (who is in the room, what may they do), not a playback
 * clock. The store's own position heartbeat is
 * `POSITION_REPORT_INTERVAL_MS` (`useSyncPlayStore.ts`), which is a different
 * cadence for a different job and is not reused here.
 */
export const ROSTER_POLL_MS = 10_000;
</script>

<script setup lang="ts">
/**
 * SyncPlayPage — group-watch rooms management.
 * Route: /app/syncplay
 * Shows user's active rooms and provides create/join functionality.
 *
 * Supports "join by link" via ?room=<roomId> query parameter,
 * which auto-opens the modal in join mode with the room ID pre-filled.
 */
import { ref, computed, onMounted, onScopeDispose, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessages } from '../composables/useMessages';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useToastStore } from '../stores/useToastStore';
import { useMediaApiBase } from '../composables/useApiBase';
import type { SyncPlayRoom } from '../types/syncplay';
import SyncPlayModal from '../components/syncplay/SyncPlayModal.vue';
import { syncStatusView } from '../components/syncplay/SyncPlayOverlay.vue';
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

/**
 * The room's status chip, mapped through `syncStatusView` — the ONE map this
 * repo has, exported from `SyncPlayOverlay.vue` (see the block above its
 * `<script setup>` there for the full history).
 *
 * phlix-ui__player::S-player-043 (review ui-player-085, "doctrine divergence").
 * Both switches below defaulted to GREEN: `default: return 'check'` and
 * `default: return t('syncplay.synced')`, so any value the three cases did not
 * affirmatively match — a future state, `undefined` after the session vanished,
 * a non-string from a widened wire frame — printed "Synced" with the success
 * palette. That is the exact defect phlix-ui-player-050 had already cured on
 * the Overlay (`SyncPlayOverlay.vue:50-77` at the anchor, honest → outOfSync),
 * leaving two surfaces answering one unexpected state in opposite directions.
 * Measured at the anchor (scratch probe, `defineProperty` over the store seam
 * with `'re-resolving'`): the badge printed `"Synced"` under class
 * `syncplay-page__status-badge--re-resolving`.
 *
 * The fix is not a second corrected switch — it is deleting this page's copy of
 * the map and importing the Overlay's, so the divergence cannot be re-introduced
 * by editing one surface. The unknown arm fails conservative: never green.
 */
const statusView = computed(() => syncStatusView(syncPlay.syncStatus));

const statusIcon = computed(() => statusView.value.icon);

const statusLabel = computed(() => t(statusView.value.labelKey));

/**
 * Re-read the room's state and roster.
 *
 * phlix-ui__player::S-player-043 (review ui-player-058). `refreshState` and
 * `refreshMembers` both localize onto the store's `error` ref and then
 * RE-THROW (`useSyncPlayStore.ts:1025-1036` / `:1062-1072`), and the anchor's
 * `onMounted` ran `void refresh()` with no handler at all, so a rejected mount
 * refresh escaped as an UNHANDLED promise rejection (the probe measured the
 * leak channel under this repo's vitest+jsdom setup: the node
 * `unhandledRejection` event, not the window one).
 *
 * The rejection is handled HERE rather than at each call site — mount and the
 * poll below are two callers of one function, and a handler per caller is a
 * handler that can be forgotten on the third. So `refresh()` never returns a
 * rejected promise: whatever the legs throw, the chain settles and
 * {@link reportRefreshFailure} runs.
 *
 * ⚠ The handler is NOT `.catch(() => {})`. Swallowing here would be a vacuous
 * cure: the acceptance is "zero unhandled rejection, rail still shows", and an
 * empty catch buys the first half by hiding the failure from the operator. See
 * `reportRefreshFailure` for what the user actually gets, and the pins in
 * `SyncPlayPage.test.ts` — "the STATE leg rejecting leaks zero unhandled
 * rejections, and the operator is told twice" and "MUTANT-ARM — the catch is a
 * handler, not a shush" — which assert the toast AND the rail AND the message's
 * provenance (mutant M2: reducing this to `.catch(() => {})` reddens them).
 *
 * A success clears {@link refreshAnnounced} so the NEXT outage is a new edge and
 * announces again; without that the latch would decay into a permanent shush
 * after the first failure of the session (pinned: "a recovery RE-ARMS the
 * announcement").
 */
function refresh(): Promise<void> {
  if (!syncPlay.isInRoom || !syncPlay.currentRoom) return Promise.resolve();
  return (async () => {
    await syncPlay.refreshState(effectiveApiBase.value);
    await syncPlay.refreshMembers(effectiveApiBase.value);
  })()
    .then(() => {
      refreshAnnounced = false;
    })
    .catch(reportRefreshFailure);
}

/**
 * Whether the CURRENT outage has already been announced on the transient
 * channel. Per-instance (`<script setup>` scope), like `rosterPollTimer`.
 *
 * This exists because clause 1 and clause 2 meet here: the catch was written
 * for a mount that fails ONCE, and clause 2 re-runs that same `refresh()` every
 * 10 s. A handler that toasts on every failure would therefore stack a fresh
 * error toast on every period for the whole life of an outage — a network down
 * for five minutes is thirty toasts, and a surface that shouts is a surface
 * members learn to dismiss. The durable rail (the store's `error`, rendered by
 * the template) already carries the condition continuously; the toast's job is
 * the EDGE — "this just started happening".
 *
 * So: announce the first failure, stay quiet while it persists, and let a
 * success re-arm. The latch can never hide a failure FROM the page — the rail
 * is written by the store before this handler runs — and a fresh outage after a
 * recovery is a new edge, so it announces.
 */
let refreshAnnounced = false;

/**
 * The user-visible half of the mount/poll catch (ui-player-058).
 *
 * Nothing here invents copy: both refresh legs write the localized sentence
 * onto `syncPlay.error` before re-throwing (`errorRefreshState` /
 * `errorRefreshMembers`, `messages.ts:925-926`), so the durable `role="alert"`
 * rail in the template still renders it — the rail the finding says already
 * worked, and the half of the acceptance this handler must not cost. The toast
 * is the ADDITIVE channel: the rail swaps the room card out, while a member
 * mid-watch whose 10 s re-read fails needs to hear it. `toasts.error` at the
 * catch is the house shape (`AuditLogsPage.vue:106`, `FederationPage.vue:125`).
 *
 * The `?? t('syncplay.errorRefreshState')` is the honest floor, not decoration:
 * a rejection that reaches here without the store having named it (a throw from
 * `getSyncPlayApi` itself, before either leg's catch) must still produce
 * sentence rather than silence.
 */
function reportRefreshFailure(): void {
  if (refreshAnnounced) return;
  refreshAnnounced = true;
  toasts.error(syncPlay.error ?? t('syncplay.errorRefreshState'));
}

/**
 * The live poll, or `null` when nothing is scheduled. Declared in
 * `<script setup>`, so it is per-instance state (setup runs once per mount) —
 * hoisting it to module scope would let a second mount stomp the first
 * page's timer id and orphan it. Exactly one timer per mounted page, and
 * {@link disarmRosterPoll} is the only clearer.
 */
let rosterPollTimer: ReturnType<typeof setInterval> | null = null;

/** Stop the poll. Idempotent, and safe to call when it never armed. */
function disarmRosterPoll(): void {
  if (rosterPollTimer === null) return;
  clearInterval(rosterPollTimer);
  rosterPollTimer = null;
}

/**
 * Restart the poll at a full period. Arming is idempotent — a second call while
 * one is live replaces it rather than stacking a second interval, so a session
 * churn cannot multiply the traffic.
 */
function armRosterPoll(): void {
  disarmRosterPoll();
  rosterPollTimer = setInterval(() => {
    // Self-terminating on the way out: the watcher below is the primary door,
    // but a tick that finds no room (or a room whose roster nobody is reading
    // any more) clears itself instead of running a timer against nothing.
    if (!syncPlay.isInRoom || !syncPlay.currentRoom) {
      disarmRosterPoll();
      return;
    }
    void refresh();
  }, ROSTER_POLL_MS);
}

/**
 * What "the roster is live" means on this page (review ui-player-077: the
 * anchor's `refresh()` ran in `onMounted` ONLY — no interval, no watcher — so
 * roles, kick/transfer affordances and member counts went stale for the whole
 * life of the page while join/leave events kept firing store-side).
 *
 * Two triggers, both bounded:
 *   1. the session changes identity → an immediate re-read plus a fresh period
 *      (the roster of the room you just joined is not the roster of the one you
 *      left, and a 10 s wait to learn that is the same staleness by another
 *      name);
 *   2. every {@link ROSTER_POLL_MS} while the page stays open.
 *
 * The source keys on `currentSession?.id`, NOT on the session object, and that
 * is load-bearing rather than stylistic: `refreshState` replaces
 * `currentSession` with a fresh object on EVERY read
 * (`useSyncPlayStore.ts:1030`), so watching the object would have each poll's
 * own response look like a session change and re-fire the immediate leg — a
 * 10 s timer driving an unbounded re-read loop. The id is what actually
 * identifies a session.
 *
 * Not `immediate`: `onMounted` performs the mount read and arms the timer, so
 * an immediate watcher would double the request the suite already counts
 * (`'DOES refresh when both a session and a currentRoom are present'` pins
 * `toHaveBeenCalledTimes(1)`).
 */
watch(
  () => (syncPlay.isInRoom && syncPlay.currentRoom ? syncPlay.currentSession?.id ?? null : null),
  (next, prev) => {
    if (next === null) {
      disarmRosterPoll();
      return;
    }
    if (next !== prev) void refresh();
    armRosterPoll();
  },
);

// THE BOUND ON THE POLL. phlix-ui__player::S-player-050 landed exactly this
// one-liner in this repo for the same class of leak (`SyncPlayControls.vue:96`,
// `onScopeDispose(removeWireErrorListener)`), and a `setInterval` is the worse
// case of it: an interval outlives the component, keeps firing `refresh()`
// against a store nobody is rendering, and stacks one more per mount. Vue
// unscopes a component instance on unmount, so this is the teardown hook —
// pinned executably (timer count, not a source scan) in `SyncPlayPage.test.ts`.
onScopeDispose(disarmRosterPoll);

onMounted(() => {
  void refresh();
  // Arm the bounded re-read for a page that mounts ALREADY in a room — the
  // watcher above only fires on a change, and mounting into a live session is
  // not one.
  if (syncPlay.isInRoom && syncPlay.currentRoom) armRosterPoll();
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
            <!-- S-player-043 (ui-player-085): the palette modifier is the shared
                 view's `tone`, not the raw store string. The old binding minted
                 `syncplay-page__status-badge--re-resolving` for an unknown
                 state — a class no rule in this file styles — so the chip
                 degraded to the unstyled base while its label lied the other
                 way. `tone` is the three-value set the stylesheet owns. -->
            <span
              class="syncplay-page__status-badge"
              :class="`syncplay-page__status-badge--${statusView.tone}`"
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
