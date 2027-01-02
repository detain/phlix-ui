/**
 * SyncPlay collaborative playback state management.
 *
 * Manages the current SyncPlay room session, member list, and playback
 * synchronization state for the local user.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { SyncPlayRoom, SyncPlaySession, SyncPlayUser, SyncPlayPlaybackCommand } from '../types/syncplay';
import type { SyncPlayMessageFrame } from '../api/syncplay';
import type { PendingPlayMediaCommand } from '../api/hubRelay';
/** Drift threshold in seconds beyond which we mark out-of-sync and seek. */
export declare const SYNC_DRIFT_THRESHOLD_SECONDS = 2;
/**
 * S-ui-player-15 (finding phlix-ui-player-016) — the clock laws.
 *
 * Each sync-return carries the server's clock (`serverTimeMs`); the store turns
 * those into a session-scoped server↔local offset. Consecutive samples that
 * disagree by AT MOST this many milliseconds are treated as wire/jitter noise
 * and ADMITTED SMOOTHED (never a one-sample jump); anything beyond it is a real
 * discontinuity — an NTP step, a suspend/resume — and is followed RAW, at once.
 */
export declare const SERVER_CLOCK_JITTER_THRESHOLD_MS = 500;
/** Fraction of a within-jitter clock delta admitted per observation. */
export declare const SERVER_CLOCK_SMOOTH_ALPHA = 0.25;
/**
 * S-ui-player-05 — how close a seek echo may land to the committed group anchor
 * before it counts as a real position change. The echo returns the position we
 * just sent (ms-quantized), so genuine redundancy sits within milliseconds; a
 * deliberate second-scale seek is always further. Half a second absorbs the
 * scale round-trip without muting anything a member actually did.
 */
export declare const SYNC_ECHO_TOLERANCE_SECONDS = 0.5;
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
export declare function shouldBroadcastSyncPlayCommand(session: Pick<SyncPlaySession, 'state' | 'playbackPosition'> | null, type: SyncPlayPlaybackCommand['type'], position?: number): boolean;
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
export declare const POSITION_REPORT_INTERVAL_MS = 5000;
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
export declare function resolveMemberName(): string | undefined;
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
export declare class SyncPlayCommandNotDeliveredError extends Error {
    readonly commandType: SyncPlayPlaybackCommand['type'];
    constructor(commandType: SyncPlayPlaybackCommand['type']);
}
export declare const useSyncPlayStore: import("pinia").SetupStoreDefinition<"phlix-syncplay", {
    currentRoom: import("vue").Ref<{
        id: string;
        name: string;
        isPublic: boolean;
        currentSession?: {
            id: string;
            roomId: string;
            createdBy: string;
            createdAt: string;
            state: "waiting" | "playing" | "paused" | "ended";
            currentMediaId: string | null;
            playbackPosition: number;
            playbackRate: number;
            serverTime: number;
            lastSync: string;
            activeUsers: {
                id: string;
                name: string | null;
                role: import("@phlix/contracts").SyncPlayRole;
                isOnline: boolean;
                lastSeen: string;
            }[];
            roles: Record<string, import("@phlix/contracts").SyncPlayRole>;
        } | undefined;
        memberCount: number;
        roomId?: string | undefined;
        serverId?: string | undefined;
        hostUserId?: string | undefined;
        createdAt?: string | undefined;
    } | null, SyncPlayRoom | {
        id: string;
        name: string;
        isPublic: boolean;
        currentSession?: {
            id: string;
            roomId: string;
            createdBy: string;
            createdAt: string;
            state: "waiting" | "playing" | "paused" | "ended";
            currentMediaId: string | null;
            playbackPosition: number;
            playbackRate: number;
            serverTime: number;
            lastSync: string;
            activeUsers: {
                id: string;
                name: string | null;
                role: import("@phlix/contracts").SyncPlayRole;
                isOnline: boolean;
                lastSeen: string;
            }[];
            roles: Record<string, import("@phlix/contracts").SyncPlayRole>;
        } | undefined;
        memberCount: number;
        roomId?: string | undefined;
        serverId?: string | undefined;
        hostUserId?: string | undefined;
        createdAt?: string | undefined;
    } | null>;
    currentSession: import("vue").Ref<{
        id: string;
        roomId: string;
        createdBy: string;
        createdAt: string;
        state: "waiting" | "playing" | "paused" | "ended";
        currentMediaId: string | null;
        playbackPosition: number;
        playbackRate: number;
        serverTime: number;
        lastSync: string;
        activeUsers: {
            id: string;
            name: string | null;
            role: import("@phlix/contracts").SyncPlayRole;
            isOnline: boolean;
            lastSeen: string;
        }[];
        roles: Record<string, import("@phlix/contracts").SyncPlayRole>;
    } | null, SyncPlaySession | {
        id: string;
        roomId: string;
        createdBy: string;
        createdAt: string;
        state: "waiting" | "playing" | "paused" | "ended";
        currentMediaId: string | null;
        playbackPosition: number;
        playbackRate: number;
        serverTime: number;
        lastSync: string;
        activeUsers: {
            id: string;
            name: string | null;
            role: import("@phlix/contracts").SyncPlayRole;
            isOnline: boolean;
            lastSeen: string;
        }[];
        roles: Record<string, import("@phlix/contracts").SyncPlayRole>;
    } | null>;
    members: import("vue").Ref<{
        id: string;
        name: string | null;
        role: import("@phlix/contracts").SyncPlayRole;
        isOnline: boolean;
        lastSeen: string;
    }[], SyncPlayUser[] | {
        id: string;
        name: string | null;
        role: import("@phlix/contracts").SyncPlayRole;
        isOnline: boolean;
        lastSeen: string;
    }[]>;
    error: import("vue").Ref<string | null, string | null>;
    isLoading: import("vue").Ref<boolean, boolean>;
    reconnectExhausted: import("vue").Ref<boolean, boolean>;
    syncPlayCustodyStarved: import("vue").Ref<boolean, boolean>;
    hubRelayCustodyStarved: import("vue").Ref<boolean, boolean>;
    syncPlayParseErrors: import("vue").Ref<number, number>;
    localPlaybackPosition: import("vue").Ref<number, number>;
    pendingPlayMedia: import("vue").Ref<{
        type: "pending_command";
        command: "play_media";
        serverId: string;
        mediaId: string;
        title: string;
        issuedAt: number;
        source: string;
    } | null, PendingPlayMediaCommand | {
        type: "pending_command";
        command: "play_media";
        serverId: string;
        mediaId: string;
        title: string;
        issuedAt: number;
        source: string;
    } | null>;
    isInRoom: import("vue").ComputedRef<boolean>;
    isSynced: import("vue").ComputedRef<boolean>;
    onlineMembers: import("vue").ComputedRef<{
        id: string;
        name: string | null;
        role: import("@phlix/contracts").SyncPlayRole;
        isOnline: boolean;
        lastSeen: string;
    }[]>;
    syncStatus: import("vue").ComputedRef<"synced" | "outOfSync" | "re-syncing">;
    driftAmount: import("vue").ComputedRef<number>;
    serverClockOffsetMs: import("vue").Ref<number | null, number | null>;
    createAndJoinRoom: (apiBase: string, input: {
        name: string;
        password?: string;
    }) => Promise<void>;
    joinRoom: (apiBase: string, roomId: string, password?: string) => Promise<void>;
    leaveRoom: (apiBase: string) => Promise<void>;
    onRemoteStateUpdate: (command: SyncPlayPlaybackCommand | SyncPlayMessageFrame) => void;
    sendCommand: (type: SyncPlayPlaybackCommand["type"], options?: {
        position?: number;
        rate?: number;
    }) => void;
    notifyTransportCommand: (type: SyncPlayPlaybackCommand["type"], options?: {
        position?: number;
    }) => void;
    refreshState: (apiBase: string) => Promise<void>;
    refreshMembers: (apiBase: string) => Promise<void>;
    clearError: () => void;
    retryRealtimeConnection: () => boolean;
    updateLocalPosition: (position: number) => void;
    applyPendingPlayMedia: (command: PendingPlayMediaCommand) => void;
    consumePendingPlayMedia: () => void;
}>;
