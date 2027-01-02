/**
 * SyncPlay collaborative playback state management.
 *
 * Manages the current SyncPlay room session, member list, and playback
 * synchronization state for the local user.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { ref, computed, inject } from 'vue';
import type { SyncPlayRoom, SyncPlaySession, SyncPlayUser, SyncPlayPlaybackCommand } from '../types/syncplay';
import type { JoinedGroup, SyncPlayMessageFrame } from '../api/syncplay';
import type { PendingPlayMediaCommand } from '../api/hubRelay';
import {
  setHubRelayCustodyStarveListener,
  isHubRelayCustodyStarved,
} from '../api/hubRelay';
import type { PhlixAppConfig } from '../app/types';
import { hashGroupPassword } from '../utils/syncplaySha256';
import {
  getSyncPlayApi,
  openSyncPlayConnection,
  closeSyncPlayConnection,
  retrySyncPlayConnection,
  setSyncPlayReconnectListener,
  setSyncPlayWireRefuseListener,
  getSyncPlayParseErrorCount,
  setSyncPlayParseErrorListener,
  setSyncPlayCustodyStarveListener,
  isSyncPlayCustodyStarved,
  sendSyncPlayCommand,
  sendSyncPlayStateUpdate,
} from '../api/syncplay';
import { useMessages } from '../composables/useMessages';
import { localizedFailureMessage } from '../pages/playerErrors';
import { useAuthStore } from './useAuthStore';

/** Drift threshold in seconds beyond which we mark out-of-sync and seek. */
export const SYNC_DRIFT_THRESHOLD_SECONDS = 2;

/**
 * S-ui-player-15 (finding phlix-ui-player-016) — the clock laws.
 *
 * Each sync-return carries the server's clock (`serverTimeMs`); the store turns
 * those into a session-scoped server↔local offset. Consecutive samples that
 * disagree by AT MOST this many milliseconds are treated as wire/jitter noise
 * and ADMITTED SMOOTHED (never a one-sample jump); anything beyond it is a real
 * discontinuity — an NTP step, a suspend/resume — and is followed RAW, at once.
 */
export const SERVER_CLOCK_JITTER_THRESHOLD_MS = 500;

/** Fraction of a within-jitter clock delta admitted per observation. */
export const SERVER_CLOCK_SMOOTH_ALPHA = 0.25;

/**
 * S-ui-player-05 (phlix-ui-player-007/008) — the ONE session-mutation applier
 * shared by the inbound command path and the sender's own commit.
 *
 * Position scale is SECONDS throughout (the ui-internal unit; the ms→s inbound
 * conversion happens once in `api/syncplay.ts`, S441, and the s→ms outbound
 * conversion once in `sendCommand`, S293). Returns the next session plus a
 * `reanchor` flag: every arm that carries a position must ALSO re-anchor the
 * drift window — the S290 law, stated in full on `onRemoteStateUpdate`.
 *
 * The play/pause arms used to perform two successive object replacements (an
 * optional position stamp, then the state stamp); merged into one replacement
 * here. No observable change: Vue watchers flush per tick, and every intermediate
 * field (`playbackRate: command.rate ?? 1` on play, `position !== undefined`
 * truthiness on all arms) keeps its S290/S287 pinned semantics.
 */
function applySyncPlaySessionCommand(
  session: SyncPlaySession,
  command: { type: SyncPlayPlaybackCommand['type']; position?: number; rate?: number },
): { session: SyncPlaySession; reanchor: boolean } {
  const withPosition =
    command.position !== undefined ? { playbackPosition: command.position } : {};
  switch (command.type) {
    case 'play':
      // The inbound adapter (`api/syncplay.ts` `onPlaybackSync`) only ever
      // synthesises 'play'/'pause' from a PlaybackState frame — a 'sync' arm
      // never arrives — so the rate MUST be pinned here too. Without it a
      // member that joined while paused kept `playbackRate: 0` after the
      // group's play broadcast: `driftAmount` then extrapolated the expected
      // position at 0× (frozen anchor) and `syncStatus` flapped false
      // `outOfSync`. `command.rate ?? 1`: a play broadcast without a rate
      // means normal speed; the wire's default.
      // (S-ui-player-05 r1: re-attached verbatim from the parent switch arm —
      // the applier moved the code, not the earned law text.)
      return {
        session: { ...session, ...withPosition, state: 'playing', playbackRate: command.rate ?? 1 },
        reanchor: command.position !== undefined,
      };
    case 'pause':
      return {
        session: { ...session, ...withPosition, state: 'paused' },
        reanchor: command.position !== undefined,
      };
    case 'seek':
      return {
        session: { ...session, ...withPosition },
        reanchor: command.position !== undefined,
      };
    case 'sync':
      return {
        session: {
          ...session,
          ...withPosition,
          ...(command.rate !== undefined ? { playbackRate: command.rate } : {}),
        },
        reanchor: command.position !== undefined,
      };
    default:
      return { session, reanchor: false };
  }
}

/**
 * S-ui-player-05 — how close a seek echo may land to the committed group anchor
 * before it counts as a real position change. The echo returns the position we
 * just sent (ms-quantized), so genuine redundancy sits within milliseconds; a
 * deliberate second-scale seek is always further. Half a second absorbs the
 * scale round-trip without muting anything a member actually did.
 */
export const SYNC_ECHO_TOLERANCE_SECONDS = 0.5;

/**
 * S-ui-player-05 — the pure echo-suppression guard. A transport event (an
 * element `@play`/`@pause`, a shortcut seek) is only worth broadcasting when it
 * would CHANGE the group's committed state; because `sendCommand` now commits
 * the sender's own intent, the server's verbatim echo and the local reactions
 * to it are, by construction, no-ops here. `null` session is inert in the
 * store's arms (`isInRoom` guards decide that before this runs) — returning
 * `true` keeps the guard itself side-effect-free and honest as a pure function.
 * `'sync'` is an inbound-only shape: it is never broadcast from here.
 */
export function shouldBroadcastSyncPlayCommand(
  session: Pick<SyncPlaySession, 'state' | 'playbackPosition'> | null,
  type: SyncPlayPlaybackCommand['type'],
  position?: number,
): boolean {
  if (!session) return true;
  switch (type) {
    case 'play':
      return session.state !== 'playing';
    case 'pause':
      return session.state !== 'paused';
    case 'seek':
      // A seek with no position is a full re-sync request — always meaningful.
      if (position === undefined) return true;
      return Math.abs(session.playbackPosition - position) > SYNC_ECHO_TOLERANCE_SECONDS;
    default:
      return false;
  }
}

/**
 * How often, in milliseconds, this client reports its playback position to the
 * group over the SyncPlay WebSocket.
 *
 * ## Why 5 s, and why a fixed interval at all
 *
 * S287: `sendSyncPlayStateUpdate()` existed, worked, and had **no production
 * caller** — this client never told the group where it was. The cadence was
 * chosen against what phlix-server actually does with the frame, not invented:
 *
 * 1. **The report is a PULL, not a PUSH.** `reportPosition()` emits
 *    `syncplay_playback_sync`. `SyncPlayManager::handlePlaybackSync()`
 *    (phlix-server `src/Session/SyncPlay/SyncPlayManager.php:988`) **ignores the
 *    position on the payload entirely** — it reads `$group->getPlaybackPosition()`
 *    and broadcasts THAT. So a report can never move the group's position and
 *    therefore cannot fight the drift correction the server already applies; it
 *    asks the group to re-state where it is. Reporting faster buys only a faster
 *    re-anchor, never a more accurate group position.
 * 2. **The cost is quadratic in group size.** That handler answers with
 *    `broadcastToGroup()`, not a direct reply, so one member's report costs N
 *    outbound frames in an N-member group. At the browser's `timeupdate` rate
 *    (~4 Hz) a five-person room would generate ~100 frames/s; at 5 s it is 1/s.
 * 3. **5 s is well inside the tolerance that defines "out of sync".**
 *    `SyncPlayManager::DEFAULT_POSITION_TOLERANCE` is 2000 ms and the UI's own
 *    {@link SYNC_DRIFT_THRESHOLD_SECONDS} is the same 2 s. Between anchors the
 *    UI does not guess: `driftAmount` extrapolates from `_lastDriftCaptureMs` at
 *    the known playback rate, and the only error that accumulates over a 5 s
 *    window is clock skew — orders of magnitude below 2 s. What the anchor
 *    prevents is the extrapolation window growing without bound, which is
 *    exactly what happened with no caller at all: `_lastDriftCaptureMs` was set
 *    at join and then only on a remote seek, so after ten minutes of playback
 *    `syncStatus` was extrapolating over ten minutes and meant nothing.
 *
 * Reporting is skipped while paused — `driftAmount` is defined as 0 while paused
 * or waiting, and the group's position does not advance either, so a paused
 * report is pure fan-out with no consumer.
 *
 * ⚠ This value is asserted by name AND by literal in
 * `useSyncPlayStore.position.test.ts`; a test that only advanced timers by this
 * constant would self-adjust to any change of it.
 */
export const POSITION_REPORT_INTERVAL_MS = 5000;

/**
 * The signed-in account's display name, or `undefined` when there is no usable
 * one.
 *
 * S285: this is the whole of "every SyncPlay member renders as Anonymous". The
 * name a member appears under is decided by whoever joins — `memberName` on the
 * REST join/create body (`SyncPlayController` defaults it to the literal
 * `'Guest'`/`'Host'`) and `member_name` on the WebSocket `GROUP_JOIN` frame
 * (@phlix/syncplay, defaulted to `'Anonymous'` by `api/syncplay.ts`). Nothing
 * ever supplied either, so every member in every room was a placeholder.
 *
 * `undefined` rather than a made-up string when signed out: a caller that sends
 * nothing gets the SERVER's default, which is the honest answer for an
 * unauthenticated joiner. Emitting our own placeholder here would look like a
 * real name on the wire.
 *
 * `/auth/me` is not guaranteed to carry a `name` — it is `AuthUser`'s optional
 * field — so `username` and then `email` back it up, in decreasing order of how
 * much the user would recognize it as themselves.
 */
export function resolveMemberName(): string | undefined {
  const user = useAuthStore().user;
  if (!user) return undefined;
  for (const candidate of [user.name, user.username, user.email]) {
    if (typeof candidate === 'string' && candidate.trim() !== '') return candidate.trim();
  }
  return undefined;
}

/**
 * M-UI-12 — the store's `sendCommand()` refuses to pretend.
 *
 * Thrown when a live session asked for a broadcast and the WebSocket layer
 * reported the frame NOT delivered (`sendSyncPlayCommand()` → `false`: mid-
 * reconnect, room-switch race, dead socket, or a positionless seek/sync).
 * Before this, every one of those drops returned like a success and the caller
 * went on to mutate its local transport as if the group had obeyed — the
 * finding's false "synced" state. A catch that can never trip is not error
 * handling; this class is what makes the component's arms reachable in the
 * REAL failure shape, not only the synthetic throw-at-`socket.send()` one.
 *
 * Carries the command `type` so a caller (or a future telemetry seam) can say
 * WHICH control was dropped; the human-facing text is the caller's i18n job,
 * never a string baked in here.
 */
export class SyncPlayCommandNotDeliveredError extends Error {
  constructor(readonly commandType: SyncPlayPlaybackCommand['type']) {
    super(`SyncPlay '${commandType}' command was not delivered to the group`);
    this.name = 'SyncPlayCommandNotDeliveredError';
  }
}

export const useSyncPlayStore = defineStore('phlix-syncplay', () => {
  // M-UI-10: fallback copy resolves through the message catalog (see the note
  // in `useAuthStore` for the override seam). Catalog values are the single
  // source for these status lines — they carry the periods the old literals
  // lacked (status-sentence law, review writer m6).
  const { t } = useMessages();
  // phlix-ui-player-015: the catalog locale seam, same key the modal/controls
  // use (M-UI-12) — `inject` with a default is safe outside a component app
  // context (bare Pinia tests), where it degrades to `null` → 'en'.
  const config = inject<PhlixAppConfig | null>('phlixConfig', null);
  // ---- state --------------------------------------------------------------
  const currentRoom = ref<SyncPlayRoom | null>(null);
  const currentSession = ref<SyncPlaySession | null>(null);
  /** A hub-relay `pending_command` / `play_media` frame awaiting the Player's
   *  load-a-new-title path (S298). Cleared by {@link consumePendingPlayMedia}. */
  const pendingPlayMedia = ref<PendingPlayMediaCommand | null>(null);
  const members = ref<SyncPlayUser[]>([]);
  const error = ref<string | null>(null);
  const isLoading = ref(false);
  /**
   * CU-077 (review ui__crossfe #2): the realtime ladder PARKED after its full
   * backoff budget — the room is remembered and a wake signal (network back,
   * tab visible) or {@link retryRealtimeConnection} re-dials it with a fresh
   * budget. This is the store-visible flag a user surface renders a Reconnect
   * affordance on; the `syncplay_error` rail (M-UI-12) stays the channel for
   * server REFUSALS, which this is not. The api module is the single source of
   * truth: it fires the transition, this ref mirrors it — including the clear
   * on leave/re-join, which the module also announces.
   */
  const reconnectExhausted = ref(false);
  setSyncPlayReconnectListener((exhausted) => {
    reconnectExhausted.value = exhausted;
  });
  /**
   * S-ui-once-44 (finding phlix-ui-once-010): custody-starvation visibility.
   * Under cookie custody the bearer WS carrier is structurally unavailable, so
   * the SyncPlay dial (:8097) and the hub relay (:8804) starve — the api
   * modules announce the condition once; these refs mirror it so a user
   * surface (`SyncPlayControls`) renders the fact instead of leaving the dead
   * surfaces silent. SEEDED from the module predicates at setup because the
   * relay announce can fire at app boot BEFORE any store exists (the listener
   * alone would miss it); thereafter the listeners keep both in step,
   * including the clears on explicit close. Same mirror law as
   * `reconnectExhausted` above: the api module is the single source of truth.
   */
  const syncPlayCustodyStarved = ref(isSyncPlayCustodyStarved());
  setSyncPlayCustodyStarveListener((starved) => {
    syncPlayCustodyStarved.value = starved;
  });
  const hubRelayCustodyStarved = ref(isHubRelayCustodyStarved());
  setHubRelayCustodyStarveListener((starved) => {
    hubRelayCustodyStarved.value = starved;
  });
  /**
   * S-player-046 (finding ui-player-060): malformed inbound frames, made
   * visible. `api/syncplay.ts` has counted parse failures per session since
   * phlix-ui-player-040, but `getSyncPlayParseErrorCount()` had no consumer in
   * `src/` — a server speaking broken frames still looked healthy in the UI.
   * Same mirror law as `reconnectExhausted` above: the api module is the single
   * source of truth, this ref seeds from it at setup (a frame can fail to parse
   * BEFORE this store exists) and the module's announce keeps it in step
   * through every transition, including the fresh-session reset to 0. The
   * consumer is `SyncPlayOverlay`'s diagnostics row.
   */
  const syncPlayParseErrors = ref(getSyncPlayParseErrorCount());
  setSyncPlayParseErrorListener((count) => {
    syncPlayParseErrors.value = count;
  });
  /** Local playback position reported by the Player (seconds). Updated by
   *  Player.vue after each sync round so drift can be computed. */
  const localPlaybackPosition = ref(0);
  /** Monotonic capture of `Date.now()` (ms) at the moment we last received a
   *  session update from the server — used to extrapolate expected position.
   *  S-ui-player-15 (finding phlix-ui-player-016): stamps go through
   *  `reanchorDriftCapture()`, which records them in the SERVER's frame. */
  let _lastDriftCaptureMs = 0;
  /**
   * phlix-ui-player-023 — the REACTIVE reference tick for the drift math.
   *
   * `_lastDriftCaptureMs` above is a plain `let`: nothing a reader can subscribe
   * to moved as time passed, so `driftAmount` re-evaluated only when a session
   * write or a position write dirtied it. Both of those stop exactly when drift
   * starts MATTERING — a stalled or buffering element fires no `timeupdate`, and
   * a client that has fallen out of step with the group is not receiving frames
   * that pin its position. Every reader then kept getting the number measured at
   * the last write, extrapolated against an anchor that had long stopped meaning
   * anything: a green "Synced" badge on a member minutes behind, and a correction
   * seek sized off that same stale value. This ref is the missing time driver;
   * {@link tickDriftClock} advances it on the existing position-report heartbeat
   * and on every re-anchor.
   */
  const driftClockMs = ref(0);
  /**
   * Session-scoped server↔local clock offset in milliseconds
   * (`serverTimeMs − Date.now()` at observation), or `null` when no sync-return
   * observation has landed yet. `null` behaves EXACTLY as zero — pre-step
   * behavior is byte-equal until the server first speaks. Reset on join and on
   * leave: it is SESSION state, not process state. A `ref` (not a plain `let`)
   * so every write invalidates readers — pinia unwraps it and the store exposes
   * the live value. [phlix-ui-player-016]
   */
  const serverClockOffsetMs = ref<number | null>(null);
  /** Handle of the periodic position report; `null` when not in a room. */
  let _positionReportTimer: ReturnType<typeof setInterval> | null = null;
  /**
   * phlix-ui-player-042 — the API surface the current room was joined through.
   * The store's WS legs carry no apiBase, so the refusal-yield path cannot
   * re-read authority without remembering the REST base at join time. Rides
   * the room: `adoptJoinedGroup` sets it, `leaveRoom` clears it.
   */
  let activeApiBase: string | null = null;

  /**
   * The session clock, in the SERVER's frame: local wall time translated by
   * the last observed server↔local offset. Before the first sync-return
   * observation the offset is `null` ≡ 0, so every consumer behaves exactly as
   * it did before phlix-ui-player-016. [phlix-ui-player-016]
   */
  function serverNowMs(): number {
    return Date.now() + (serverClockOffsetMs.value ?? 0);
  }

  /**
   * Stamp the drift anchor in the server's frame. Every capture site in this
   * store goes through here so anchor and readers share one epoch by
   * construction — a raw `Date.now()` stamp paired with a corrected read (or
   * the reverse) is exactly the −offset error this finding measured.
   */
  function reanchorDriftCapture(): void {
    _lastDriftCaptureMs = serverNowMs();
    // phlix-ui-player-023: a re-anchor is a fresh reference tick — publish it on
    // the reactive clock so every drift reader recomputes against the new anchor
    // rather than the value cached under the old one.
    driftClockMs.value = _lastDriftCaptureMs;
  }

  /**
   * phlix-ui-player-023 — advance the reactive drift clock WITHOUT moving the
   * anchor. The position-report heartbeat calls this each interval so the drift
   * extrapolation re-evaluates as wall time passes even when nothing else does:
   * a stalled media element fires no `timeupdate` (no position write) and an
   * out-of-step client receives no frames (no session write), yet those are
   * exactly the moments drift is growing. The anchor stays put — this only
   * invalidates the cached computation so it re-reads `serverNowMs()`.
   */
  function tickDriftClock(): void {
    driftClockMs.value = serverNowMs();
  }

  /**
   * Feed one `server_time` observation (epoch ms, bridge-stamped on the
   * sync-return leg) into the session clock offset.
   *
   * Round-trip honesty: the candidate carries the ONE-WAY delay between the
   * server stamping the frame and us reading it. No RTT estimation is invented
   * — the wire does not fund it — which is precisely why small disagreement is
   * ADMITTED SMOOTHED instead of jumped, and why the offset is only trusted in
   * the extrapolation between anchors, never as an absolute wall clock.
   *
   * The bounded law: |delta| ≤ `SERVER_CLOCK_JITTER_THRESHOLD_MS` is latency
   * jitter — move by a fraction (`SERVER_CLOCK_SMOOTH_ALPHA`) of it, so ten
   * noisy reports walk the offset over rather than one sample yanking the
   * drift clock. Beyond the threshold it is a real discontinuity — NTP step,
   * suspend/resume — and a smeared adoption would punish the group with a
   * stale-clock seek for reports; follow it RAW, at once. [phlix-ui-player-016]
   */
  function observeServerClock(serverTimeMs: number | undefined): void {
    if (serverTimeMs === undefined || !Number.isFinite(serverTimeMs)) return;

    const candidate = serverTimeMs - Date.now();
    const current = serverClockOffsetMs.value;
    if (current === null) {
      serverClockOffsetMs.value = candidate; // first sample of the session: raw truth
      return;
    }

    const delta = candidate - current;
    if (Math.abs(delta) <= SERVER_CLOCK_JITTER_THRESHOLD_MS) {
      serverClockOffsetMs.value = current + delta * SERVER_CLOCK_SMOOTH_ALPHA;
      return;
    }
    serverClockOffsetMs.value = candidate;
  }

  // ---- computed -----------------------------------------------------------
  const isInRoom = computed(() => currentSession.value !== null);

  const isSynced = computed(() => {
    if (!currentSession.value) return false;
    return currentSession.value.state === 'playing' || currentSession.value.state === 'paused';
  });

  const onlineMembers = computed(() => members.value.filter((m) => m.isOnline));

  /**
   * Estimated playback drift in seconds — positive means local is AHEAD of where
   * the server expects, negative means local is BEHIND. Only meaningful when
   * playback is active; returns 0 while paused.
   *
   * phlix-ui-player-016: the elapsed clock is `serverNowMs()`, not the raw wall
   * clock — anchors and readers share the server's frame, so the drift
   * extrapolation no longer inherits a laptop-sleep or NTP-step jump baked
   * into an anchor stamp. The correction re-baselines with each sync-return
   * observation; a step that lands INSIDE an open window stays visible (and
   * punitive) only until the next answered report — at most one interval.
   *
   * phlix-ui-player-023: this is a computed over a TIME-DEPENDENT value, so it
   * needs a time driver or its cache goes stale the moment the writes that
   * usually invalidate it stop. `void driftClockMs.value` below pins the
   * reactive reference tick as a dependency: the position-report heartbeat
   * ({@link tickDriftClock}) advances it every interval and each re-anchor
   * ({@link reanchorDriftCapture}) republishes it, so the badge and the
   * correction seek re-read the live clock instead of the number frozen at the
   * last position/session write. Without a driver, a stalled element (no
   * `timeupdate`, so no `localPlaybackPosition` write) and an out-of-step client
   * (no inbound frames, so no `currentSession` write) both kept serving a drift
   * measured against an anchor that had stopped meaning anything — a false
   * "Synced" and an undersized correction. The anchor itself is untouched by the
   * tick; only the re-evaluation cadence changes.
   */
  const driftAmount = computed<number>(() => {
    const session = currentSession.value;
    if (!session) return 0;
    // Pause introduces arbitrary local position offset — cannot compute drift.
    if (session.state === 'paused' || session.state === 'waiting') return 0;

    // Reactive dependency [phlix-ui-player-023]: read to invalidate, not to
    // contribute to the math — the live `serverNowMs()` is the reference now.
    void driftClockMs.value;
    const elapsedMs = serverNowMs() - _lastDriftCaptureMs;
    const elapsedSec = elapsedMs / 1000;
    // Expected server position = last known position + time elapsed × rate
    const expectedPosition =
      session.playbackPosition + elapsedSec * session.playbackRate;
    const drift = localPlaybackPosition.value - expectedPosition;
    return drift;
  });

  const syncStatus = computed<'synced' | 'outOfSync' | 're-syncing'>(() => {
    if (!currentSession.value) return 'outOfSync';
    if (currentSession.value.state === 'waiting') return 're-syncing';
    if (Math.abs(driftAmount.value) > SYNC_DRIFT_THRESHOLD_SECONDS) {
      return 'outOfSync';
    }
    return 'synced';
  });

  // ---- position reporting -------------------------------------------------
  /**
   * Report this client's playback position to the group, once.
   *
   * Self-terminating: with no session there is nobody to report to and no
   * lifecycle hook left to stop the timer, so it stops itself rather than
   * ticking forever in a long-lived tab.
   */
  function reportLocalPosition(): void {
    const session = currentSession.value;
    if (!session) {
      stopPositionReporting();
      return;
    }
    // Paused/waiting: see POSITION_REPORT_INTERVAL_MS — the group position does
    // not advance and `driftAmount` is 0 by definition, so there is nothing to
    // anchor and the broadcast would be pure noise.
    if (session.state !== 'playing') return;
    sendSyncPlayStateUpdate({
      sessionId: session.id,
      // S293: `localPlaybackPosition` is SECONDS (the ui-internal unit); the
      // wire unit is MILLISECONDS (phlix-syncplay SPEC.md:91). Convert at the
      // send boundary — Boundary #1 (periodic report → `reportPosition`).
      playbackPosition: localPlaybackPosition.value * 1000,
      // `sendSyncPlayStateUpdate()` derives the frame's `is_playing` from
      // `playbackRate > 0`. A session that reached `playing` through
      // `onRemoteStateUpdate()` has its state updated but NOT its rate, so
      // forwarding a literal 0 here would report this member as paused while it
      // is playing. 1x is the only rate the server models.
      playbackRate: session.playbackRate > 0 ? session.playbackRate : 1,
      serverTime: session.serverTime,
      timestamp: new Date().toISOString(),
    });
  }

  /** Begin (or restart) the periodic position report. */
  function startPositionReporting(): void {
    stopPositionReporting();
    // phlix-ui-player-023: this heartbeat is the drift clock's time driver. Tick
    // FIRST, then report — the tick must fire even on the legs where
    // `reportLocalPosition` returns early (no session, or a paused/waiting group
    // that must not broadcast), so the extrapolation never re-reads a stale
    // anchor. The tick only invalidates the cached computation; it does not move
    // the anchor, so a report that sends nothing still refreshes the readers.
    _positionReportTimer = setInterval(() => {
      tickDriftClock();
      reportLocalPosition();
    }, POSITION_REPORT_INTERVAL_MS);
  }

  /** Stop the periodic position report; safe to call when not running. */
  function stopPositionReporting(): void {
    if (_positionReportTimer !== null) {
      clearInterval(_positionReportTimer);
      _positionReportTimer = null;
    }
  }

  // ---- actions -----------------------------------------------------------
  /**
   * Adopt a hub-relay `pending_command` / `play_media` frame (S298).
   *
   * The hub's SyncPlay relay delivers "Alexa, play X" to the app's open
   * `:8804` socket (see `src/api/hubRelay.ts`) REGARDLESS of SyncPlay room
   * membership — the primary case has no room at all. This action is the
   * store-side consumer:
   *
   * - `pendingPlayMedia` holds the command for the Player's load-a-new-title
   *   path (the ONLY place that can start playback from a bare media id).
   * - When a session exists, `currentMediaId` is written into it — the paired
   *   caller for the `groupToSession()` carry-through: the field is produced
   *   here (hub consumer) and consumed by Player.vue, so it is not dead wiring.
   *
   * The server-side `GroupState::setCurrentMedia()` zero-production-caller gap
   * (S298 re-verification item 6) lives in phlix-server, outside this repo; the
   * wire value maps faithfully (`?? null`) until a server lane wires it.
   */
  function applyPendingPlayMedia(command: PendingPlayMediaCommand): void {
    pendingPlayMedia.value = command;
    if (currentSession.value) {
      currentSession.value = { ...currentSession.value, currentMediaId: command.mediaId };
    }
  }

  /**
   * Mark the pending play-media command as handled (Player called its resolver,
   * or the app took over via the `pending-media` event). Clears the store slot
   * so a later session update cannot re-trigger the load path.
   */
  function consumePendingPlayMedia(): void {
    pendingPlayMedia.value = null;
  }

  /**
   * Adopt the group a create-or-join just returned.
   *
   * ⚠ S287: this exists because the two join-performing paths had DIVERGED.
   * `joinRoom()` opened the realtime WebSocket; `createAndJoinRoom()` did not,
   * even though it also joins — so the host, the one member guaranteed to be in
   * the room, received no remote play/pause, no sync broadcasts and no reconnect
   * ladder until they left and re-joined by bare id. It also never anchored
   * `_lastDriftCaptureMs`, leaving `driftAmount` extrapolating from epoch 0 and
   * `syncStatus` permanently `outOfSync` for the creator.
   *
   * The tail of a join is ONE behavior, so it lives here once and both callers
   * run it; the next field added to it cannot reach only one of them.
   *
   * @param apiBase    REST surface the room was joined through — remembered for
   *   the phlix-ui-player-042 refusal-yield (the WS legs carry no apiBase).
   * @param roomId     The group that was joined.
   * @param joined     Both views of the post-join group state.
   * @param memberName Display name to appear under (S285); `undefined` when
   *   signed out, which lets the server's own default win.
   * @param passwordHash M-UI-14: SPEC §4 `password_hash` digest when the join
   *   used a gate credential (so the WS `GROUP_JOIN` and every reconnect rung
   *   carry it); `undefined` for unlocked rooms. Custody: the digest lives
   *   ONLY as this call argument and the WS module's session-scoped variable —
   *   never the store, never localStorage, never a URL, never a log. The
   *   plaintext password never reaches this function at all: the callers
   *   digest it before the socket exists.
   */
  function adoptJoinedGroup(
    apiBase: string,
    roomId: string,
    joined: JoinedGroup,
    memberName: string | undefined,
    passwordHash?: string,
  ): void {
    const { room, session } = joined;
    currentSession.value = session;
    // phlix-ui-player-016: a join is NOT a clock observation — the REST
    // session's `serverTime` is a stale `last_activity_at`, not a sample taken
    // at receipt. Re-baseline the session clock to unobserved and stamp the
    // anchor in that (currently raw) frame; the first sync-return re-samples.
    serverClockOffsetMs.value = null;
    reanchorDriftCapture();
    // S283: back-fill `currentRoom` when the caller had none. A join by bare
    // id — the modal's join tab and the `?room=<id>` join-link — never set it,
    // and `leaveRoom()`, `refreshMembers()`, `SyncPlayPage.refresh()` and the
    // room-name header are ALL guarded on `currentRoom`, so a link-joined user
    // could not leave the room they had just joined. The room is not invented:
    // it is `normalizeGroup()` of the same `{ group }` the join returned.
    // The server's view wins field by field — an existing object supplies only
    // what the group state has no counterpart for.
    // The other spread order would be a trap: joining room B while a stale
    // room A sat in the store would leave `currentRoom.id` pointing at A, and
    // `leaveRoom()` would then leave the wrong room.
    currentRoom.value = {
      ...(currentRoom.value ?? {}),
      ...room,
      currentSession: session,
    };
    // Refresh members from session
    members.value = session.activeUsers;
    // P8: Open the WebSocket connection for real-time sync once successfully joined.
    // S285: `memberName` is passed through to the `GROUP_JOIN` frame's
    // `member_name`. The WS worker keeps its OWN member table (the REST
    // controller and the socket worker are different processes), so a name
    // supplied only on the REST body would still leave the realtime side —
    // and the snapshot `getGroup()` reads back — calling this member
    // "Anonymous". The member ID stays `undefined` on purpose: it is a tab
    // identity minted by `api/syncplay.ts`, not an account one.
    openSyncPlayConnection(
      roomId,
      (msg) => {
        onRemoteStateUpdate(msg);
      },
      undefined,
      memberName,
      passwordHash,
    );
    // phlix-ui-player-042 — remember the surface this room was joined through
    // (the store takes no apiBase on the WS legs) and take ownership of
    // refusals: a `syncplay_error` frame is proof the optimistic commit in
    // sendCommand was DELIVERED, not ACCEPTED, so yield to the server's
    // authoritative group state instead of showing a synced face the server
    // denied (the toast voice stays the component's — the slots are separate
    // on purpose). Registration rides the room: leaveRoom clears it. The
    // clock law holds: this path is a REST re-read (the returned serverTime
    // is a stale `last_activity_at` — NOT an observation; refreshState
    // re-anchors the drift capture without touching serverClockOffsetMs).
    activeApiBase = apiBase;
    setSyncPlayWireRefuseListener(() => yieldToServerAuthority());
    // S287: start telling the group where we are. See POSITION_REPORT_INTERVAL_MS.
    startPositionReporting();
  }

  /**
   * Create a new SyncPlay room and join it.
   *
   * S288: the input used to carry `description`/`isPublic` and spread them onto
   * the POST body, where the server discarded them. The type is now exactly the
   * create form's honest capacity — and since M-UI-14 that capacity includes
   * `password`, the ONE old field the server always had a counterpart for:
   * `SyncPlayController::createGroup()` hashes it and the group's
   * `has_password` flips true, making the room lockable from the web for the
   * first time. A whitespace-only password is treated as "no gate" and the
   * field is omitted (the wire has no "empty gate" concept to offer).
   */
  async function createAndJoinRoom(
    apiBase: string,
    input: { name: string; password?: string },
  ): Promise<void> {
    isLoading.value = true;
    error.value = null;
    // phlix-ui-player-023: set the moment a room EXISTS server-side, so the
    // catch below can roll it back. Stays null when the CREATE itself failed.
    let createdRoomId: string | null = null;
    try {
      const api = getSyncPlayApi(apiBase);
      // S285: the creator is added to the group as a member by `createGroup()`
      // itself, under `memberName` — so the name has to go on the CREATE body,
      // not just the join that follows it.
      const memberName = resolveMemberName();
      const gate = input.password !== undefined && input.password.trim() !== '' ? input.password : undefined;
      // M-UI-14 custody: the plaintext exists in this local for the two REST
      // legs (the rails accept the plaintext arm ONLY — no `password_hash`
      // parse there), then exactly one digest of it is derived for the socket.
      // Nothing is written to state, storage, or logs; on failure the values
      // die with the frame, and the modal's form ref keeps the user's typed
      // text for an honest retry (S286-era dirty-state law).
      const passwordHash = gate === undefined ? undefined : hashGroupPassword(gate);
      // Built field-by-field, not spread: a whitespace-only `input.password`
      // means "no gate" and must not leak onto the body as a set-empty gate.
      const room = await api.createRoom({
        name: input.name,
        ...(gate === undefined ? {} : { password: gate }),
        memberName,
      });
      createdRoomId = room.id;
      // S287: the SAME tail as a join by bare id, socket included. The creator
      // is already a member server-side, but the REST join leg is what returns
      // the post-join state — and on a locked group it is also the leg that
      // needs the `password`, gate or no gate.
      //
      // ui-player-070 / phlix-ui__player::S-player-029: `currentRoom` is now
      // assigned AFTER the join resolves, not before it. The old order stamped
      // the created room into the store on line 653 and only then awaited the
      // join; when that join rejected, the catch below rolled the group back
      // server-side but never touched `currentRoom`, so the store kept a ghost
      // room the user had never actually entered — every `currentRoom`-guarded
      // surface (leave, header, `refreshMembers`) then acted on it. Hoisting the
      // await into `joined` and assigning after it means a rejected join leaves
      // `currentRoom` exactly as it was (null for a fresh attempt). The happy
      // path is unchanged: `adoptJoinedGroup` still spreads this `room` under the
      // server's join-state fields, and `createdRoomId` is set before the await
      // so the phlix-ui-player-023 rollback still sees the created id.
      const joined = await api.joinRoom(room.id, memberName, gate);
      currentRoom.value = room;
      adoptJoinedGroup(
        apiBase,
        room.id,
        joined,
        memberName,
        passwordHash,
      );
    } catch (e) {
      error.value = localizedFailureMessage(e, config?.locale, t('syncplay.errorCreate'));
      // phlix-ui-player-023: the room was created but we are not in it — leave
      // it best-effort so no orphan group survives this failed attempt. The
      // rollback runs AFTER `error.value` is set and its own failure is
      // swallowed: the user keeps seeing the original join error, and a dead
      // rollback leg can never block it (retry-safe: the next attempt starts
      // from a clean server-side slate, and nothing here throws from the catch).
      if (createdRoomId !== null) {
        try {
          // Fresh client handle: `api` is try-scoped and not visible here.
          await getSyncPlayApi(apiBase).leaveRoom(createdRoomId);
        } catch {
          /* best-effort: the server reaps idle/orphaned groups; never mask `e`. */
        }
      }
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Join an existing SyncPlay room by ID.
   *
   * M-UI-14: `password` makes password-locked rooms joinable from the web.
   * An already-a-member re-join bypasses the server's gate, so omitting it
   * stays correct for returning members; a first join of a locked group
   * without it fails REST 400 `Invalid password`, which the modal surfaces
   * as an inline prompt via {@link isSyncPlayInvalidPassword}.
   */
  async function joinRoom(apiBase: string, roomId: string, password?: string): Promise<void> {
    isLoading.value = true;
    error.value = null;
    try {
      const api = getSyncPlayApi(apiBase);
      // S276: there is NO pre-join member fetch. The old code awaited
      // `api.getMembers(roomId)` here, which hit an unserved
      // `/groups/{id}/members` — `ApiClient` throws on any non-ok response, so
      // every join failed before `api.joinRoom()` ran and the WebSocket never
      // opened. The value was vestigial regardless: `members.value` is
      // overwritten UNCONDITIONALLY from `session.activeUsers` a few lines
      // below, so nothing downstream could ever observe it.
      // S285: join UNDER THE ACCOUNT'S NAME. The server records whatever
      // `memberName` this body carries and echoes it straight back inside
      // `group.members`, which is what `members.value` below is built from — so
      // this one argument is the difference between the member list showing the
      // real people in the room and showing a column of `Guest`.
      const memberName = resolveMemberName();
      // M-UI-14: raw credential, sent exactly as typed — trimming could break
      // a legitimate password that contains spaces; an empty field is simply
      // "no credential offered" (the modal gates a locked pick client-side).
      const gate = password !== undefined && password !== '' ? password : undefined;
      const passwordHash = gate === undefined ? undefined : hashGroupPassword(gate);
      adoptJoinedGroup(
        apiBase,
        roomId,
        await api.joinRoom(roomId, memberName, gate),
        memberName,
        passwordHash,
      );
    } catch (e) {
      error.value = localizedFailureMessage(e, config?.locale, t('syncplay.errorJoin'));
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Leave the current SyncPlay room.
   */
  async function leaveRoom(apiBase: string): Promise<void> {
    if (!currentRoom.value) return;
    isLoading.value = true;
    error.value = null;
    try {
      const api = getSyncPlayApi(apiBase);
      try {
        await api.leaveRoom(currentRoom.value.id);
      } catch (e) {
        // M6 (fedev review): the REST leave is BEST-EFFORT. An offline/5xx
        // answer must not strand the user "in group" — the server reaps the
        // membership when the socket below closes anyway. Record the failure
        // through `error` (the surfaces read it) and tear down regardless;
        // rethrowing here was the trap: no local state was cleared and the
        // two callers have no catch.
        error.value = localizedFailureMessage(e, config?.locale, t('syncplay.errorLeave'));
      }
    } finally {
      // S287: stop reporting BEFORE the socket goes, so a tick cannot land on a
      // half-torn-down connection.
      stopPositionReporting();
      // P8: Close the WebSocket connection when leaving the room.
      closeSyncPlayConnection();
      currentRoom.value = null;
      currentSession.value = null;
      members.value = [];
      // phlix-ui-player-037: drop the residue a rejoin would otherwise inherit
      // — a stale local position (flash of the old playhead) and an
      // unconsumed hub pending-play command (autoplay of something the user
      // did not ask for in the NEW room). The Player's watcher is null-safe
      // (`if (!command) return`), so clearing mid-life is inert by design.
      localPlaybackPosition.value = 0;
      // phlix-ui-player-016: the clock offset is SESSION state — a rejoin must
      // not inherit a departed room's server↔local translation.
      serverClockOffsetMs.value = null;
      // phlix-ui-player-042: the refusal ownership rides the room too — a
      // posthumous `syncplay_error` must not drive an orphan authority re-read
      // for a group this store has left.
      setSyncPlayWireRefuseListener(null);
      activeApiBase = null;
      pendingPlayMedia.value = null;
      isLoading.value = false;
    }
  }

  /**
   * Handle a remote state update from another user in the room.
   * Applies the playback command to synchronize playback.
   *
   * ⚠ S290 — every arm that carries a position must ALSO re-anchor. The
   * `play`/`pause` arms used to set `state` and nothing else, which made the
   * return leg of S287's position report lossy in a way no state assertion
   * could see. `handlePlaybackSync()` (phlix-server
   * `src/Session/SyncPlay/SyncPlayManager.php:1014`) answers each report with a
   * group-wide `syncplay_playback_sync` broadcast carrying the group's
   * AUTHORITATIVE `position`, and `api/syncplay.ts`'s `onPlaybackSync` maps that
   * frame onto `{type: is_playing ? 'play' : 'pause', position}`. So the whole
   * point of reporting — obtaining a fresh anchor every 5 s — arrived here and
   * was dropped: `_lastDriftCaptureMs` kept its join-time value, `driftAmount`
   * went on extrapolating over an ever-widening window, and `syncStatus` drifted
   * to a permanent `outOfSync`.
   *
   * `position !== undefined` rather than truthiness, matching `seek`/`sync`: a
   * broadcast of position 0 (a group at the start of a title) is a real
   * position, and a command with no position must not seek anybody to zero.
   */
  function onRemoteStateUpdate(command: SyncPlayPlaybackCommand | SyncPlayMessageFrame): void {
    if (!currentSession.value) return;

    // phlix-ui-player-016 order law: the server observation feeds the clock
    // FIRST, so the position anchor this frame may trigger below is stamped in
    // the UPDATED frame — stamp-then-observe would read one offset in the
    // anchor and another in the readers.
    const serverTimeMs = 'serverTimeMs' in command ? command.serverTimeMs : undefined;
    observeServerClock(serverTimeMs);

    // S-ui-player-05: the four arms now live in the module-level pure applier
    // `applySyncPlaySessionCommand` — the SAME mutation the sender performs on
    // a successful outbound command (echo suppression: see
    // `shouldBroadcastSyncPlayCommand`). Semantics are byte-preserved: the
    // `rate ?? 1` pin on play (the adapter's PlaybackState→play/pause mapping,
    // see the S290 note above), the `position !== undefined` truthiness law on
    // every arm, and the mandatory re-anchor for position-carrying updates.
    const applied = applySyncPlaySessionCommand(currentSession.value, command);
    if (applied.reanchor) reanchorDriftCapture();
    currentSession.value = applied.session;

    // Update members list if included
    // (Server may send updated active users in some responses)
  }

  /**
   * Send a local playback command to all room members via WebSocket.
   *
   * M-UI-12: the command's delivery is no longer a matter of hope.
   * `sendSyncPlayCommand()` reports whether the frame actually reached an OPEN
   * socket; when it did not, this function records the failure on the store's
   * honest `error` channel (the same one join/create/leave use) and throws
   * {@link SyncPlayCommandNotDeliveredError} so the caller cannot proceed with
   * optimistic local state. The early `return` below stays silent on purpose:
   * "no session" is the room having vanished, not a command that failed — the
   * components' own `isInRoom` guards make it the non-user-facing arm, pinned
   * by `useSyncPlayStore.actions.test.ts`.
   *
   * A socket that THROWS at write time (`InvalidStateError` race) lets that
   * exception propagate unchanged — the caller's catch is the same door.
   * phlix-ui-player-042: a refusal that arrives AFTER this commit (the
   * `syncplay_error` voice) no longer leaves the optimistic view standing —
   * the store yields via {@link yieldToServerAuthority} and the server's
   * authoritative state replaces it. The commit window closes on the GET.
   *
   * S-player-046 (phlix-ui-player-040): the dead leading `_apiBase` parameter
   * is DROPPED. The command leg rides the WebSocket, which has no base (see
   * the `adoptJoinedGroup` note — "the store takes no apiBase on the WS legs"),
   * so the parameter was forwarded nowhere: Player/MiniPlayer were forced to
   * pass `''` and SyncPlayControls passed a REAL base the body ignored. A
   * signature that lies about what the transport needs is the contract bug,
   * not the dummy arguments.
   */
  function sendCommand(
    type: SyncPlayPlaybackCommand['type'],
    options?: { position?: number; rate?: number },
  ): void {
    if (!currentSession.value) return;
    const command: SyncPlayPlaybackCommand = {
      type,
      // S293: `options.position` is SECONDS (the ui-internal unit — e.g. the
      // seek position SyncPlayControls sends); the wire unit is MILLISECONDS
      // (phlix-syncplay SPEC.md:91). Convert at the send boundary — Boundary
      // #2 (command path → sendPlay/sendPause/sendSeek/reportPosition).
      // `undefined` stays `undefined` so a play/pause without a position never
      // reaches `undefined * 1000` (NaN → null via JSON.stringify); the
      // seconds→ms conversion applies to seek/sync positions, which always
      // carry one. (play/pause still fall back to 0 via `command.position ?? 0`
      // in api/syncplay.ts — unit-invariant, pre-existing.)
      position: options?.position !== undefined ? options.position * 1000 : undefined,
      rate: options?.rate,
      issuedBy: currentSession.value.createdBy,
      issuedAt: new Date().toISOString(),
    };
    // P8: Send via WebSocket using @phlix/syncplay protocol — not REST.
    if (!sendSyncPlayCommand(command)) {
      error.value = t('syncplay.commandNotDelivered');
      throw new SyncPlayCommandNotDeliveredError(type);
    }
    // S-ui-player-05 — the sender commits its OWN intent the moment the frame
    // is on the wire (failed sends never commit, pinned above). This is what
    // makes echoes redundant: the server's verbatim echo (SPEC.md echo
    // FALLBACK) and any local element event reacting to the send meet a
    // session that already reflects the command and are suppressed by
    // `shouldBroadcastSyncPlayCommand` instead of bouncing back out. Note the
    // scale: commit in SECONDS from `options`, never the ms-converted wire
    // object built above.
    if (currentSession.value) {
      const applied = applySyncPlaySessionCommand(currentSession.value, {
        type,
        position: options?.position,
        rate: options?.rate,
      });
      if (applied.reanchor) reanchorDriftCapture();
      currentSession.value = applied.session;
    }
  }

  /**
   * S-ui-player-05 — the transport-event entry point for Player / dock element
   * play/pause/seek: broadcast ONLY when the event would change the group's
   * committed state, i.e. never for echoes. Delivery failure is swallowed here
   * on purpose: M-UI-12 already recorded it on the store's `error` channel
   * (and the wire error listener), and an auto-fired media event must not be
   * able to kill the rest of a transport handler. User-invoked sends keep the
   * `sendCommand` throw so their catch/toast (SyncPlayControls) still lands.
   * The silent no-session arm mirrors M-UI-12's room-vanished law — NOT a
   * failed command; the components' `isInRoom` guards never route here outside
   * a room anyway, pinned as a store-side control.
   *
   * S-player-046 (phlix-ui-player-040): the dead leading `_apiBase` parameter
   * is dropped here too — this is the function Player.vue and MiniPlayer.vue
   * call, and those six call sites are exactly where the dummy `''` lived.
   */
  function notifyTransportCommand(
    type: SyncPlayPlaybackCommand['type'],
    options?: { position?: number },
  ): void {
    const session = currentSession.value;
    if (!session) return;
    if (!shouldBroadcastSyncPlayCommand(session, type, options?.position)) return;
    try {
      sendCommand(type, options);
    } catch {
      // Recorded on `error.value`; intentionally non-fatal for transport events.
    }
  }

  /**
   * Refresh the current session state from the server.
   */
  async function refreshState(apiBase: string): Promise<void> {
    if (!currentSession.value) return;
    try {
      const api = getSyncPlayApi(apiBase);
      const session = await api.getState(currentSession.value.id);
      currentSession.value = session;
      reanchorDriftCapture(); // anchor for drift computation (server frame)
    } catch (e) {
      error.value = localizedFailureMessage(e, config?.locale, t('syncplay.errorRefreshState'));
      throw e;
    }
  }

  /**
   * phlix-ui-player-042 — re-apply the server's authoritative group state
   * through the EXISTING sync-return machinery (`refreshState` → `getState`
   * → session replace → `reanchorDriftCapture`). Any refusal code yields:
   * the frame says "something you believed is not the group's truth", and
   * the honest answer to that is a fresh authority read, not a guess.
   * Failure legs stay on the p14 rails — `refreshState` localizes onto
   * `error.value` and re-throws; the optimistic state then simply stands
   * until the next authority read (the drift machinery still bounds it).
   * Guarded on both halves of "in a room": a posthumous refusal after the
   * session vanished, or after `leaveRoom` dropped the ownership, fetches
   * nothing.
   */
  function yieldToServerAuthority(): void {
    const base = activeApiBase;
    if (!currentSession.value || !base) return;
    void refreshState(base).catch(() => {
      /* localized by refreshState onto error.value; nothing left to do here */
    });
  }

  /**
   * Refresh the members list from the server.
   */
  async function refreshMembers(apiBase: string): Promise<void> {
    if (!currentRoom.value) return;
    try {
      const api = getSyncPlayApi(apiBase);
      const membersList = await api.getMembers(currentRoom.value.id);
      members.value = membersList;
    } catch (e) {
      error.value = localizedFailureMessage(e, config?.locale, t('syncplay.errorRefreshMembers'));
      throw e;
    }
  }

  /**
   * Clear any error state.
   */
  function clearError(): void {
    error.value = null;
  }

  /**
   * CU-077: hand-initiated re-dial of a PARKED room (a Reconnect control).
   * Returns `false` — touching nothing — when the ladder is not parked,
   * including the case where a wake signal already beat this click. The
   * `reconnectExhausted` ref reflects the outcome through the module's
   * transition fire; there is no local guess.
   */
  function retryRealtimeConnection(): boolean {
    return retrySyncPlayConnection();
  }

  /**
   * Update the local playback position reported by the Player.
   * Called by Player.vue after each sync round so drift can be computed.
   * phlix-ui-player-057: Player feeds this from two call sites per tick (the
   * timeupdate handler and the session watcher) with the same value — an
   * explicit same-value guard coalesces the duplicate write at the function
   * boundary instead of relying solely on the ref setter's identity check.
   * The value itself is deliberately NOT quantized: the drift measurement
   * consumes raw seconds and rounding it would flip out-of-sync edges up to a
   * second late (S287 law — user-visible).
   */
  function updateLocalPosition(position: number): void {
    if (Object.is(localPlaybackPosition.value, position)) return;
    localPlaybackPosition.value = position;
  }

  return {
    // state
    currentRoom,
    currentSession,
    members,
    error,
    isLoading,
    // CU-077: parked-ladder visibility for a Reconnect affordance.
    reconnectExhausted,
    // S-ui-once-44 (phlix-ui-once-010): custody-starvation visibility rails.
    syncPlayCustodyStarved,
    hubRelayCustodyStarved,
    // S-player-046 (phlix-ui-player-060): malformed-frame count, mirrored from
    // `api/syncplay.ts` — the consumer `SyncPlayOverlay` renders.
    syncPlayParseErrors,
    // S287: exposed so the chain "player reports a position" → "that position
    // goes on the wire" is assertable at both ends rather than through a spy on
    // the setter. It is also the other input to `driftAmount`, which was already
    // public.
    localPlaybackPosition,
    // S298: the hub-relay pending_command awaiting the player's load path.
    pendingPlayMedia,
    // computed
    isInRoom,
    isSynced,
    onlineMembers,
    syncStatus,
    driftAmount,
    // phlix-ui-player-016: read-only view of the session server↔local clock
    // offset (`null` = no observation yet, ≡ the raw local frame).
    serverClockOffsetMs,
    // actions
    createAndJoinRoom,
    joinRoom,
    leaveRoom,
    onRemoteStateUpdate,
    sendCommand,
    notifyTransportCommand,
    refreshState,
    refreshMembers,
    clearError,
    // CU-077: the manual half of the park/wake pair (wake signals retry alone).
    retryRealtimeConnection,
    updateLocalPosition,
    // S298: hub-relay pending_command consumer pair.
    applyPendingPlayMedia,
    consumePendingPlayMedia,
  };
});
