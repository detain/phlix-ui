/**
 * SyncPlay collaborative playback API client.
 *
 * Provides methods for creating/joining SyncPlay groups, managing sessions,
 * and synchronizing playback state across multiple users.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { SyncPlayRoom, SyncPlaySession, SyncPlayUser, SyncPlayStateUpdate, SyncPlayPlaybackCommand } from '../types/syncplay';
import type { SyncPlayGroup, SyncPlayGroupListItem, SyncPlayMember } from '@phlix/contracts';
/** Input for creating a new SyncPlay group. */
export interface CreateRoomInput {
    name: string;
    /**
     * M-UI-14: the group gate. `SyncPlayController::createGroup()` reads
     * `password` off the body and the server stores its SHA-256 hex digest, so
     * a room created here can now BE locked — the claim that motivated its
     * removal in S288 ("no server counterpart") was true of `description`/
     * `isPublic` only; `password` has always had one. The REST rail accepts
     * the PLAINTEXT arm only (there is no `password_hash` parse on this route),
     * and the value rides TLS-or-lan body like the account password on login —
     * never logged, never stored (see the custody law in the store).
     */
    password?: string;
    /**
     * Display name to register the creator under.
     *
     * S285: `SyncPlayController::createGroup()` reads `memberName` off the body and
     * falls back to the literal `'Host'`; nothing ever sent it, so every creator was
     * called "Host" in the member list. Omitted (or empty) keeps the server default.
     *
     * S288: `description` and `isPublic` used to live here too. They had NO server
     * counterpart — `createGroup()` reads only `name`, `password`, `memberId` and
     * `memberName` — so every create silently discarded them. They are gone rather
     * than documented: the type now states exactly what the wire accepts.
     * `has_password` (set via `password`, offered by the modal since M-UI-14) is
     * the only public/private signal the server has.
     */
    memberName?: string;
}
/** Input for joining a SyncPlay group. */
export interface JoinRoomInput {
    groupId: string;
    /**
     * M-UI-14: plaintext gate credential for a password-protected group. The
     * REST join rail accepts the `password` arm only (no `password_hash`
     * parse), and a wrong/missing one on a locked group answers 400
     * `{"error":"Invalid password"}` — see {@link isSyncPlayInvalidPassword}.
     */
    password?: string;
}
/**
 * One group as the server actually puts it on the wire.
 *
 * The key vocabulary is NOT restated here (review ui__fedev CU-095): it comes
 * from `@phlix/contracts`, whose S415 golden-vector gate pins both shapes —
 * the full `GroupState::getState()` state (`SyncPlayGroup`) and the reduced
 * listing row (`SyncPlayGroupListItem`, keys `id`/`name`/`member_count`/
 * `has_password`/`current_media`/`is_playing`). Which arm arrives depends on
 * the route, and the `getRawSnapshot()` fallback path drops `members`
 * entirely, so this adapter type is the PARTIAL union of both arms — with
 * `members` and `queue` widened to what the reader below actually tolerates:
 * members arrives as a dict keyed by member id from `getState()` but as a
 * plain `[]` from the snapshot fallback, and the queue's contents are never
 * consumed by the UI.
 *
 * ⚠ There is no `session` envelope and no camelCase anywhere in the SyncPlay
 * REST contract. Modeling the response as the UI's own `SyncPlaySession` is
 * what made `joinRoom()` read `res.session` (always `undefined`) — so the raw
 * shape is named honestly here and mapped by {@link groupToSession}.
 */
export interface RawSyncPlayGroup extends Omit<Partial<SyncPlayGroup & SyncPlayGroupListItem>, 'members' | 'queue'> {
    /** Dict keyed by member id from `getState()`; `[]` from the raw-snapshot fallback. */
    members?: Record<string, RawSyncPlayMember> | RawSyncPlayMember[];
    /** Never consumed by the UI — kept opaque so a shape change cannot be silently depended on. */
    queue?: unknown[];
}
/**
 * One member inside {@link RawSyncPlayGroup.members}.
 *
 * CU-095 fold (review ui__webux #1, register 2026-11-08): the GROUP shape got
 * the contracts-derivation treatment in w15L2, but this member shape still
 * RESTATED the four keys `@phlix/contracts` pins (`SYNC_PLAY_MEMBER_KEYS`,
 * tied by `WireKeysExact` — v0.5.7 peel `bedfe69b`) — exactly the law the
 * file's own CU-095 header states. Derivation, not restatement: every field
 * optional because the dict-vs-array arms and the `Object.entries` re-key
 * below tolerate partial rows.
 */
export type RawSyncPlayMember = Partial<SyncPlayMember>;
/** `{ group }` — returned by create / get / join. */
export interface SyncPlayGroupResponse {
    group?: RawSyncPlayGroup;
}
/** `{ groups }` — returned by the group listing. */
export interface SyncPlayGroupsResponse {
    groups?: RawSyncPlayGroup[];
}
/**
 * Both views of the group a join returned.
 *
 * The join response is `{ success, group }` and that `group` is the FULL
 * `GroupState::getState()` payload, so it answers both "which room am I in"
 * (`SyncPlayRoom` — the name, the member count, the host) and "what is playing"
 * (`SyncPlaySession`). Returning only the session threw the room half away, and
 * every caller then had a null `currentRoom` after a successful join: leaving,
 * refreshing and the room-name header are all guarded on it.
 */
export interface JoinedGroup {
    room: SyncPlayRoom;
    session: SyncPlaySession;
}
/**
 * Normalize the server's `members` — a dict keyed by member id from
 * `GroupState::getState()`, or `[]` from the raw-snapshot fallback — into the
 * UI's `SyncPlayUser[]`.
 *
 * The server carries no per-member online flag (membership IS presence: a
 * disconnected member is removed from the group), so `isOnline` is `true` for
 * every returned member. CU-095: an earlier revision also fabricated a
 * `profileId: 0` here — the wire has no such field and no consumer ever read
 * it, so the view-model no longer carries one.
 *
 * phlix-ui__player::S-player-050 (review ui-player-051): `name` is
 * `string | null`, and null means the wire said nothing. This replaced
 * `name: m.name ?? 'Unknown'`, which hardcoded ENGLISH DISPLAY COPY in the
 * api layer — it reached every locale's member list untranslated, and it
 * destroyed the difference between "the member has no name" and "the member is
 * called Unknown", so no view could localize or style the gap. The adapter
 * reports; the view chooses the words (`t('syncplay.unknownMember')` at each
 * render site).
 *
 * The wire-side self-nickname default at {@link SyncPlayApi.joinRoom}'s
 * `'Guest'` fallback and the server's `'Anonymous'` are a DIFFERENT concern —
 * that is a name the server actually holds, so it arrives here as a string.
 */
export declare function normalizeMembers(raw: RawSyncPlayGroup | undefined): SyncPlayUser[];
/**
 * Map a raw server group onto the UI's `SyncPlayRoom`.
 *
 * `isPublic` is derived from `has_password` (the only public/private signal the
 * server emits, and only on the listing rows); a group state with no password
 * field reads as public, which matches the listing default.
 */
export declare function normalizeGroup(raw: RawSyncPlayGroup | undefined): SyncPlayRoom;
/**
 * Map a raw server group onto the UI's `SyncPlaySession`.
 *
 * The server has no separate session entity — the GROUP is the session — so the
 * session id IS the group id. `playbackRate` has no server field either; a
 * playing group is 1× and anything else is 0, which is what `driftAmount`'s
 * extrapolation needs (a paused group must not extrapolate).
 */
export declare function groupToSession(raw: RawSyncPlayGroup | undefined): SyncPlaySession;
/**
 * SyncPlay API client for collaborative playback sessions.
 *
 * Hits the server's SyncPlay endpoints — and ONLY these, which are the exact
 * five `SyncPlayController` routes registered in phlix-server
 * `src/Server/Core/Application.php`:
 *   - GET  /api/v1/syncplay/groups — list all groups
 *   - POST /api/v1/syncplay/groups — create a group
 *   - GET  /api/v1/syncplay/groups/{id} — get group state (INCLUDING members)
 *   - POST /api/v1/syncplay/groups/{id}/join — join a group
 *   - POST /api/v1/syncplay/groups/{id}/leave — leave a group
 *
 * ⚠ `GET /api/v1/syncplay/groups/{id}/members` does NOT exist and never did —
 * there is no controller action and no wildcard that could absorb it. Because
 * `ApiClient` throws on any non-ok response, calling it made every join fail
 * before it started (S276). The member list comes from the group state.
 *
 * ⚠ This class carries NO playback-transport methods, deliberately. It used to
 * expose `sendStateUpdate()` and `sendCommand()` as `async` bodies that did
 * nothing at all and resolved — a caller could not tell "sent" from "discarded",
 * which is the worst shape a stub can take. There is no REST route to wire them
 * to (the manifest above is the whole SyncPlay HTTP surface), and inventing one
 * is exactly the S276 defect, so they were REMOVED rather than kept (S285).
 * Playback transport is the WebSocket's job and is already implemented for real
 * by the module-level {@link sendSyncPlayCommand} / {@link sendSyncPlayStateUpdate},
 * which emit @phlix/syncplay frames on the `:8097` socket.
 */
export declare class SyncPlayApi {
    private client;
    constructor(apiBase: string);
    /**
     * Create a new SyncPlay group.
     * POST /api/v1/syncplay/groups
     *
     * `input` is forwarded verbatim and now matches what the endpoint accepts:
     * `SyncPlayController::createGroup()` reads `name`, `password`, `memberId` and
     * `memberName` off the body, and {@link CreateRoomInput} offers
     * `name`/`password`/`memberName` (S288 removed the fields the server threw
     * away; M-UI-14 offers the `password` the server always read).
     */
    createRoom(input: CreateRoomInput): Promise<SyncPlayRoom>;
    /**
     * Join an existing SyncPlay group.
     * POST /api/v1/syncplay/groups/:id/join
     *
     * The server answers `{ success, group }` (the post-join group state), NOT a
     * `session` envelope — the group IS the session.
     *
     * Returns BOTH views of that one payload; see {@link JoinedGroup}.
     *
     * @param groupId    The group to join.
     * @param memberName Display name to join under. `SyncPlayController::joinGroup()`
     *   reads `memberName` from the body and falls back to the literal `'Guest'`, so
     *   omitting it is what made every member render as an anonymous placeholder
     *   (S285). The joined member appears under this name in the `group.members`
     *   dictionary the same response carries back.
     * @param password   M-UI-14: plaintext gate credential. A group with
     *   `has_password` refuses the join (400 `{"error":"Invalid password"}`)
     *   unless the body carries the matching `password`; the server hashes it
     *   and compares digests. An already-a-member re-join bypasses the gate.
     */
    joinRoom(groupId: string, memberName?: string, password?: string): Promise<JoinedGroup>;
    /**
     * Leave the current SyncPlay group.
     * POST /api/v1/syncplay/groups/:id/leave
     */
    leaveRoom(groupId: string): Promise<void>;
    /**
     * Get the current session state.
     * GET /api/v1/syncplay/groups/:id
     */
    getState(groupId: string): Promise<SyncPlaySession>;
    /**
     * Get the list of members in a group.
     * GET /api/v1/syncplay/groups/:id
     *
     * ⚠ Reads the SAME served route as {@link getState}. There is no
     * `/groups/{id}/members` endpoint; the members dictionary is a field of the
     * group state (`GroupState::getState()['members']`), so that is where the
     * list is read from.
     */
    getMembers(groupId: string): Promise<SyncPlayUser[]>;
    /**
     * List all available groups.
     * GET /api/v1/syncplay/groups
     */
    listGroups(): Promise<SyncPlayRoom[]>;
    /**
     * List the rooms a user can join WITHOUT A CREDENTIAL: those the server
     * reports as password-free.
     * GET /api/v1/syncplay/groups, filtered client-side.
     *
     * S288 introduced this filter when the modal had no password prompt — at
     * the time a password-protected room listed here really could never be
     * joined from there, so hiding it was honesty, not a filter the server
     * owes us. M-UI-14 gave the modal a prompt, so the MODAL now lists the
     * unfiltered {@link listGroups} and marks locked rows instead. This method
     * stays exported: it remains the truthful answer to "rooms I can enter
     * right now", and its `isPublic: !has_password` basis is the authoritative
     * snapshot signal (`SyncPlaySnapshotService::listGroups()`), unchanged.
     */
    listPublicRooms(): Promise<SyncPlayRoom[]>;
}
/**
 * Does this thrown error mean "the REST join was refused because the group
 * is password-locked and the credential was absent or wrong"?
 *
 * M-UI-14's classification seam, shaped exactly like the estate precedent
 * `isTmdbUnconfigured` (client.ts): the caller never re-parses wire JSON and
 * never renders a server string — the localized copy comes from
 * `src/i18n/errors.ts`'s registered `syncplay.invalid_password`, never from
 * the body.
 *
 * phlix-ui__player::S-player-050 (review ui-player-054): behavior now keys on
 * the CONTRACT token first — `SyncPlayManager::joinGroup()` emits
 * `error_code: 'syncplay.invalid_password'` on the refusal array, and every
 * other SyncPlay consumer in the estate keys on the wire error_code (the WS
 * rail's `syncplay_error` frames already ride it). The REST 400 body as
 * shipped today carries only the prose (`SyncPlayController::joinGroup()`
 * passes `['error']` through and drops `error_code`), so the exact-string
 * match stays as the DATED LEGACY ARM below — proven byte-pinned from the
 * server side by `SyncPlayJoinRejectionWireContractTest`, which is why it may
 * not be deleted, only demoted. Once the REST rail forwards `error_code`, the
 * legacy arm goes dead with no behavior change; the day the server rewords the
 * prose, the contract arm still answers.
 */
export declare function isSyncPlayInvalidPassword(e: unknown): boolean;
export declare function getSyncPlayApi(apiBase: string): SyncPlayApi;
/**
 * R12-07 — the socket's lifecycle voice. This module ships inside a library
 * consumed by hosts (server SPA, hub SPA, Tizen widget, Electron shell) whose
 * consoles are not ours to spam, so every lifecycle line routes through an
 * INJECTABLE logger — same options/callback pattern as `onMessage` above.
 * The default is silent: a host that wants the play-by-play calls
 * {@link setSyncPlayLogger} (its own console included, via
 * `setSyncPlayLogger(console)`).
 */
export interface SyncPlayLogger {
    log(...args: unknown[]): void;
    warn(...args: unknown[]): void;
    error(...args: unknown[]): void;
}
/** Install (or, with `null`/`undefined`, remove) the lifecycle logger. */
export declare function setSyncPlayLogger(logger: SyncPlayLogger | null | undefined): void;
/**
 * M-UI-12 — the socket's REJECTION voice.
 *
 * The server answers a refused command (or any wire-level failure) with a
 * `syncplay_error` frame — SPEC.md:306: `error_code` first, `code` second,
 * plus English debug `message`. The vendored `@phlix/syncplay` client already
 * parses that frame and hands it to its `onError(code, message)` option; until
 * M-UI-12 the only thing this module did with it was write the lifecycle
 * logger (silent by default, R12-07) — so a command the GROUP REFUSED was as
 * invisible as one that never left the device.
 *
 * Same injectable-slot shape as {@link setSyncPlayLogger} on purpose: the
 * module has no business knowing what a toast is. The consumer that owns a
 * user surface (`SyncPlayControls.vue`) installs a listener for as long as it
 * lives and removes it on teardown; with no listener installed the behavior
 * is exactly the old one (log-only), so no host regresses.
 *
 * ⚠ S-player-046 (finding ui-player-060): THE SLOT IS A REFCOUNTED SET, NOT ONE
 * VARIABLE. It used to be a single `let`, which made every install a
 * last-writer-wins takeover and every teardown a deafening of whoever was
 * still mounted: mount the controls twice on one page (the full Player and the
 * persistent dock, or two app roots) and the second mount displaced the first,
 * then the FIRST unmount nulled the slot out from under the survivor — a live
 * surface silently stripped of its refusal voice, with nothing on disk to show
 * it. Registration now returns a disposer that removes exactly its own
 * registration and nothing else, so every live consumer hears every frame and
 * no consumer's lifetime can mute another's. Registration records (not the
 * listener identity) are what the set holds: the same function registered by
 * two surfaces is two consumers, and one disposer cannot remove the other.
 */
export type SyncPlayWireErrorListener = (code: string, message: string) => void;
/**
 * Register a `syncplay_error` consumer and get back the disposer that removes
 * THIS registration (idempotent, so it is safe straight from `onScopeDispose`).
 */
export declare function addSyncPlayWireErrorListener(listener: SyncPlayWireErrorListener): () => void;
/** How many live `syncplay_error` consumers there are (diagnostic seam). */
export declare function getSyncPlayWireErrorListenerCount(): number;
/**
 * phlix-ui-player-042 — the AUTHORITY-YIELD half of the `syncplay_error`
 * voice. The refusal tells the state OWNER that its optimistic, delivered-
 * not-accepted view is stale; whoever owns the room (the store) installs a
 * listener for the room's lifetime and re-applies the server's group state.
 * Kept SEPARATE from {@link addSyncPlayWireErrorListener} on purpose: the
 * toast slot belongs to the component that owns a user surface (last-writer
 * wins there is correct); this one belongs to the store, and the two must
 * never displace each other. No listener installed = the old behavior.
 */
export type SyncPlayWireRefuseListener = (code: string, message: string) => void;
/** Install (or, with `null`, remove) the refusal → authority-yield consumer. */
export declare function setSyncPlayWireRefuseListener(listener: SyncPlayWireRefuseListener | null): void;
/**
 * Parse failures observed since the last caller-initiated connect.
 * Test/diagnostic seam for phlix-ui-player-040.
 *
 * S-player-046 (finding ui-player-060): this counter used to be export-only —
 * `getSyncPlayParseErrorCount()` had ZERO consumers in `src/`, so the honest
 * counting that phlix-ui-player-040 bought never reached a user surface. The
 * counter now also ANNOUNCES every change through the injectable-slot seam
 * below, which is what lets the store mirror it and `SyncPlayOverlay` render
 * the fact. The getter stays (tests and any host poll it directly); the
 * listener is the reactive half.
 */
export declare function getSyncPlayParseErrorCount(): number;
/** Fires on EVERY change of the malformed-frame count (increment and the
 *  fresh-session reset to 0 — the announce law of `setSyncPlayReconnectListener`:
 *  the module is the single source of truth and mirrors each transition, so a
 *  mirror can never drift). Injectable-slot shape as above. */
export type SyncPlayParseErrorListener = (count: number) => void;
/** Install (or, with `null`, remove) the parse-count consumer. Single slot on
 *  purpose: unlike the toast voice (one consumer per mounted surface), this is
 *  the state OWNER's mirror — the store owns it for the process lifetime,
 *  exactly like {@link setSyncPlayWireRefuseListener}. */
export declare function setSyncPlayParseErrorListener(listener: SyncPlayParseErrorListener | null): void;
/** Fires on every transition of the parked state (give-up ⇒ `true`, any
 *  re-arm / re-join / explicit close ⇒ `false`). Injectable-slot law: same
 *  shape as {@link setSyncPlayLogger} — this module does not know what a
 *  toast or a store is. */
export type SyncPlayReconnectListener = (exhausted: boolean) => void;
/** Install (or, with `null`, remove) the exhausted-state consumer. */
export declare function setSyncPlayReconnectListener(listener: SyncPlayReconnectListener | null): void;
/** Is the ladder parked (give-up fired) with a room still remembered? */
export declare function isSyncPlayReconnectExhausted(): boolean;
/**
 * S-ui-once-44 (finding phlix-ui-once-010): custody-starvation announcer.
 *
 * Under cookie custody (`CookieTokenStore`, CP-014) the bearer WS carrier is
 * STRUCTURALLY unavailable: {@link getWsToken} reads null by design, so every
 * dial goes out credential-free and a secret-configured server refuses it
 * pre-101. Before this row the starvation was invisible: zero tokens, zero
 * diagnostics — the join simply never worked. The dial itself stays unchanged
 * (the no-protocols path is honest behavior under the dev no-secret law; see
 * {@link buildWsProtocols}) — what changes is that the starve path now FAILS
 * LOUD: one console.error per starve condition (warn-once discipline per the
 * phlix-ui-player-040 parse-warn precedent — the ladder re-dials without
 * repeating the announcement), plus a transition listener so a user surface
 * can render the fact (`useSyncPlayStore` mirrors it; `SyncPlayControls`
 * shows the catalog copy).
 *
 * The loud voice is deliberately console.error, NOT the injectable
 * {@link syncPlayLogger}: its default is silent (R12-07), and a starvation
 * diagnostic that a host can silence is the same silence with extra steps
 * (precedent: `hubRelay.ts`'s config-degrade warning).
 */
export type SyncPlayCustodyStarveListener = (starved: boolean) => void;
/** Install (or, with `null`, remove) the custody-starve consumer. */
export declare function setSyncPlayCustodyStarveListener(listener: SyncPlayCustodyStarveListener | null): void;
/** Is the current connection episode starved by cookie custody? */
export declare function isSyncPlayCustodyStarved(): boolean;
/**
 * Re-dial the remembered room after the ladder parked — the HOST-INITIATED
 * door (a Reconnect control) and the shared target of both wake signals.
 *
 * Returns `false` (touches nothing) unless the state is genuinely parked:
 * mid-ladder the timer owns the dial, and with no remembered room there is
 * nothing to retry. On `true`, a FULL fresh budget applies — a retry is a
 * caller-initiated intent under the S283 law. It deliberately does not route
 * through `openSyncPlayConnection()`: that door resets the reconnect budget
 * (right) but ALSO the session-scoped `password_hash` (M-UI-14), and a
 * parked retry of the SAME room is precisely the case where the held digest
 * must survive — the member must not be demoted to a locked-out stranger.
 */
export declare function retrySyncPlayConnection(): boolean;
/**
 * The FULL frame the module hands to a registered consumer: exactly the shape
 * `useSyncPlayStore` projects onto its `SyncPlayPlaybackCommand` handler minus
 * the server-issued identity fields (`issuedBy`/`issuedAt`) the WebSocket
 * layer does not own — the consumer stamps those itself. Both wire commands
 * (`@phlix/syncplay` `PlaybackCommand`, type `play|pause|seek`) and the
 * locally synthesized `onPlaybackSync` play/pause pair fill this frame
 * completely. Previously the parameter was a fictional narrowed
 * `{ type: string; position?: number; roomId?: string }` shape: the bare
 * `string` let a mistyped event kind ride through the type-checker unnoticed.
 */
export type SyncPlayMessageFrame = Omit<SyncPlayPlaybackCommand, 'issuedBy' | 'issuedAt'> & {
    roomId?: string;
    /**
     * The server's own clock reading, in EPOCH MILLISECONDS, carried on the
     * frame that delivered this state — the bridge stamps it only on the
     * sync-return leg, where the wire's `server_time` is a genuine server
     * observation of the moment the server held this position (S-ui-player-15,
     * finding phlix-ui-player-016). The store turns these observations into a
     * server↔local clock offset so drift extrapolation runs in the SERVER's
     * frame instead of a local wall clock a suspend or NTP step just moved.
     * The command arms deliberately do NOT stamp this: their `serverTime`
     * argument can be the library's local fallback rather than a server
     * reading, and an observation nobody made must not poison the offset.
     */
    serverTimeMs?: number;
};
/** Callback invoked when the server sends a SyncPlay message over the WebSocket. */
type SyncPlayMessageHandler = (msg: SyncPlayMessageFrame) => void;
/**
 * S-once-043 (finding ui-once-068) — the plaintext-dial refusal.
 *
 * `PhlixAppConfig.enforceSecureSockets` (src/app/types.ts) is the operator's
 * lever: when ON, a dial whose FINAL URL is plaintext `ws://` throws THIS
 * typed error instead of constructing the socket. Shaped like the repo's
 * typed-error precedent (`hubRelay.ts` `HubRelayConfigError`,
 * `claimServer.ts` `ClaimError`): exported class, `extends Error`, `name`
 * stamped in the constructor, message names the offending URL and the fix.
 * Developer/operator-facing, NOT a UI render string — the i18n catalog stays
 * out of it (same law as `HubRelayConfigError`).
 */
export declare class InsecureSocketError extends Error {
    constructor(message: string, options?: ErrorOptions);
}
/**
 * Read the `enforceSecureSockets` flag off the LIVE `window.__PHLIX__` mirror
 * at dial time.
 *
 * Why the mirror and not a module slot: `createPhlixApp` binds the typed
 * config field into the mirror under the same host-seed-wins precedence as the
 * `wsUrl`/`wsPath` pair (S-ui-shell-15 law), and `readSocketHint()` already
 * reads that object per call — a page-level config set after module import
 * still lands, and the reconnect ladder's next dial re-reads the current
 * value. Fail-soft grammar law (socketHint.ts header): only a literal `true`
 * arms the guard; anything else — absent, null, a string, a windowless SSR
 * host — is OFF, so the LAN default ships byte-identical.
 */
export declare function readEnforceSecureSockets(): boolean;
/**
 * Guard one final dial URL against the operator's plaintext policy: throws
 * {@link InsecureSocketError} when the guard is ON and `url` is a plaintext
 * `ws://` dial; inert otherwise (an `https:` page's `wss://` escalation and a
 * `wss://` hint pass untouched, and OFF is the byte-identical legacy path).
 * Case-insensitive scheme match: the `wsUrl` hint grammar accepts `WS://`
 * (pinned in socketHint.test.ts) and the browser lowercases the scheme, so a
 * capitalized plaintext URL must not slip past the policy. `surface` names the
 * dial site in the message — both sockets share this check (the hub relay
 * imports it from here; the one-way hubRelay→syncplay edge adds no cycle).
 */
export declare function assertSecureSocketUrl(url: string, surface: string): void;
/**
 * Open a WebSocket connection to the SyncPlay server for the given room.
 * If a connection is already open for a different room, it is closed first.
 *
 * This is the CALLER-INITIATED entry point — a user joining, re-joining or
 * switching rooms — and it therefore starts a fresh reconnect budget. The
 * automatic reconnect deliberately does not come through here; see
 * {@link connectSyncPlaySocket}.
 *
 * @param roomId - The SyncPlay room/group ID to connect to.
 * @param onMessage - Callback invoked for each server-to-client SyncPlay message.
 * @param memberId - The member ID for this client.
 * @param memberName - The member name for this client.
 * @param passwordHash - M-UI-14: SPEC §4 `password_hash` digest for a locked
 *   group, or `undefined` for an unlocked one. An explicit `undefined` here
 *   RESETS the stored credential (new intent wins); the reconnect ladder
 *   reuses whatever it holds without coming through this door.
 */
export declare function openSyncPlayConnection(roomId: string, onMessage?: SyncPlayMessageHandler, memberId?: string, memberName?: string, passwordHash?: string): void;
/**
 * Close the current SyncPlay WebSocket connection.
 */
export declare function closeSyncPlayConnection(): void;
/**
 * Send a playback state update over the SyncPlay WebSocket using @phlix/syncplay protocol.
 * No-op if the WebSocket is not connected.
 *
 * @param state - The current playback state to broadcast to other room members.
 */
export declare function sendSyncPlayStateUpdate(state: SyncPlayStateUpdate): void;
/**
 * Send a playback command (play/pause/seek/sync) over the SyncPlay WebSocket
 * using @phlix/syncplay protocol.
 *
 * M-UI-12 — this function used to be a silent `void`: every not-ready guard
 * just `return`ed and the caller could not tell a delivered command from a
 * dropped one. It now REPORTS delivery honestly:
 *
 * - `false` — no frame reached the wire (no client, no socket, socket not
 *   OPEN, a seek/sync with no position to put in the frame, or a seek whose
 *   origin position is not nameable from the cached group). The exact
 *   conditions the old guards covered, unchanged behavior, now observable.
 * - `true` — the protocol client handed a serialized frame to an OPEN socket.
 *   A `WebSocket.send()` that THROWS (the `InvalidStateError` race) still
 *   propagates to the caller — an exception in flight outranks a return
 *   value. `true` is "on the wire", NOT "the group accepted it": acceptance
 *   is answered asynchronously by the server's own broadcasts or a
 *   `syncplay_error` frame, surfaced via {@link addSyncPlayWireErrorListener}.
 *
 * @param command - The playback command to broadcast to other room members.
 */
export declare function sendSyncPlayCommand(command: SyncPlayPlaybackCommand): boolean;
export {};
