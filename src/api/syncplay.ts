/**
 * SyncPlay collaborative playback API client.
 *
 * Provides methods for creating/joining SyncPlay groups, managing sessions,
 * and synchronizing playback state across multiple users.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ApiClient, defaultTokenStore } from './client';
import { ApiError } from './errors';
import { readSocketHint } from './socketHint';
import { resolveTokenStoreMode } from './tokenStore';
import type {
  SyncPlayRoom,
  SyncPlaySession,
  SyncPlayUser,
  SyncPlayStateUpdate,
  SyncPlayPlaybackCommand,
} from '../types/syncplay';
import { SyncPlayClient, serializeMessage, startPinger, PING_INTERVAL_MS } from '@phlix/syncplay';
import type { PingerHandle } from '@phlix/syncplay';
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
export interface RawSyncPlayGroup
  extends Omit<Partial<SyncPlayGroup & SyncPlayGroupListItem>, 'members' | 'queue'> {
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

/** Coerce an unknown to a finite number, else `fallback`. */
function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

/**
 * S441 — the protocol boundary's ONE scale decode: wire MILLISECONDS →
 * UI-internal SECONDS.
 *
 * The syncplay wire carries every position in ms (SPEC.md:91; S293 moved both
 * send boundaries to ×1000), while every UI consumer — `session.playbackPosition`,
 * `driftAmount`, `video.currentTime` — is typed in seconds. Inbound frames
 * landed raw, so a host's 300 000 ms re-anchor arrived as 300 000 SECONDS
 * (finish-S293 audit32, sites 1-3). Decoding here, once, keeps every
 * downstream site unit-honest with no math of its own.
 */
function wireMsToSeconds(positionMs: number): number {
  return positionMs / 1000;
}

/** Unix SECONDS (the server's unit) → ISO 8601. */
function isoFromUnixSeconds(seconds: unknown): string {
  const s = num(seconds, 0);
  return new Date((s > 0 ? s : Date.now() / 1000) * 1000).toISOString();
}

/** The group id under either spelling (`group_id` from state, `id` from a listing row). */
function groupId(raw: RawSyncPlayGroup): string {
  return raw.group_id ?? raw.id ?? '';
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
export function normalizeMembers(raw: RawSyncPlayGroup | undefined): SyncPlayUser[] {
  const members = raw?.members;
  if (!members) return [];
  const list: RawSyncPlayMember[] = Array.isArray(members)
    ? members
    : Object.entries(members).map(([key, value]) => ({ id: key, ...value }));
  return list.map((m) => ({
    id: m.id ?? '',
    name: typeof m.name === 'string' && m.name !== '' ? m.name : null,
    role: m.is_host === true ? 'owner' : 'contributor',
    isOnline: true,
    lastSeen: isoFromUnixSeconds(m.joined_at),
  }));
}

/** Map `playback_state` onto the UI's session state. */
function sessionState(raw: RawSyncPlayGroup): SyncPlaySession['state'] {
  switch (raw.playback_state) {
    case 'playing':
      return 'playing';
    case 'paused':
      return 'paused';
    // `buffering` and `stopped` are both "not yet in sync" from the UI's side;
    // `ended` is deliberately unused because the server never reports it.
    default:
      return raw.is_playing === true ? 'playing' : 'waiting';
  }
}

/**
 * Map a raw server group onto the UI's `SyncPlayRoom`.
 *
 * `isPublic` is derived from `has_password` (the only public/private signal the
 * server emits, and only on the listing rows); a group state with no password
 * field reads as public, which matches the listing default.
 */
export function normalizeGroup(raw: RawSyncPlayGroup | undefined): SyncPlayRoom {
  const g = raw ?? {};
  const id = groupId(g);
  return {
    id,
    name: g.group_name ?? g.name ?? '',
    isPublic: g.has_password !== true,
    memberCount: num(g.member_count, normalizeMembers(g).length),
    roomId: id,
    hostUserId: g.host_id ?? undefined,
    createdAt: isoFromUnixSeconds(g.created_at),
  };
}

/**
 * Map a raw server group onto the UI's `SyncPlaySession`.
 *
 * The server has no separate session entity — the GROUP is the session — so the
 * session id IS the group id. `playbackRate` has no server field either; a
 * playing group is 1× and anything else is 0, which is what `driftAmount`'s
 * extrapolation needs (a paused group must not extrapolate).
 */
export function groupToSession(raw: RawSyncPlayGroup | undefined): SyncPlaySession {
  const g = raw ?? {};
  const id = groupId(g);
  const state = sessionState(g);
  return {
    id,
    roomId: id,
    createdBy: g.host_id ?? '',
    createdAt: isoFromUnixSeconds(g.created_at),
    state,
    currentMediaId: g.current_media_id ?? null,
    playbackPosition: wireMsToSeconds(num(g.playback_position)),
    playbackRate: state === 'playing' ? 1 : 0,
    serverTime: num(g.last_activity_at, Math.floor(Date.now() / 1000)),
    lastSync: isoFromUnixSeconds(g.last_activity_at),
    activeUsers: normalizeMembers(g),
    roles: Object.fromEntries(normalizeMembers(g).map((m) => [m.id, m.role])),
  };
}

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
export class SyncPlayApi {
  private client: ApiClient;

  constructor(apiBase: string) {
    // No explicit tokenStore: R-UI-10 — the client resolves the boot-registered
    // store (host vault or localStorage default) dynamically per request.
    this.client = new ApiClient({ baseUrl: apiBase });
  }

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
  async createRoom(input: CreateRoomInput): Promise<SyncPlayRoom> {
    const res = await this.client.post<SyncPlayGroupResponse>('/api/v1/syncplay/groups', input);
    return normalizeGroup(res.group);
  }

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
  async joinRoom(groupId: string, memberName?: string, password?: string): Promise<JoinedGroup> {
    const body: { memberName?: string; password?: string } = {};
    if (memberName !== undefined && memberName !== '') body.memberName = memberName;
    if (password !== undefined && password !== '') body.password = password;
    const res = await this.client.post<SyncPlayGroupResponse>(
      `/api/v1/syncplay/groups/${encodeURIComponent(groupId)}/join`,
      Object.keys(body).length > 0 ? body : undefined,
    );
    return { room: normalizeGroup(res.group), session: groupToSession(res.group) };
  }

  /**
   * Leave the current SyncPlay group.
   * POST /api/v1/syncplay/groups/:id/leave
   */
  async leaveRoom(groupId: string): Promise<void> {
    await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(groupId)}/leave`);
  }

  /**
   * Get the current session state.
   * GET /api/v1/syncplay/groups/:id
   */
  async getState(groupId: string): Promise<SyncPlaySession> {
    const res = await this.client.get<SyncPlayGroupResponse>(
      `/api/v1/syncplay/groups/${encodeURIComponent(groupId)}`,
    );
    return groupToSession(res.group);
  }

  /**
   * Get the list of members in a group.
   * GET /api/v1/syncplay/groups/:id
   *
   * ⚠ Reads the SAME served route as {@link getState}. There is no
   * `/groups/{id}/members` endpoint; the members dictionary is a field of the
   * group state (`GroupState::getState()['members']`), so that is where the
   * list is read from.
   */
  async getMembers(groupId: string): Promise<SyncPlayUser[]> {
    const res = await this.client.get<SyncPlayGroupResponse>(
      `/api/v1/syncplay/groups/${encodeURIComponent(groupId)}`,
    );
    return normalizeMembers(res.group);
  }

  /**
   * List all available groups.
   * GET /api/v1/syncplay/groups
   */
  async listGroups(): Promise<SyncPlayRoom[]> {
    const res = await this.client.get<SyncPlayGroupsResponse>('/api/v1/syncplay/groups');
    return Array.isArray(res.groups) ? res.groups.map(normalizeGroup) : [];
  }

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
  async listPublicRooms(): Promise<SyncPlayRoom[]> {
    const rooms = await this.listGroups();
    return rooms.filter((room) => room.isPublic);
  }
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
export function isSyncPlayInvalidPassword(e: unknown): boolean {
  if (!(e instanceof ApiError) || e.status !== 400) return false;
  const body: unknown = e.body;
  if (body === null || typeof body !== 'object') return false;
  const envelope = body as { error_code?: unknown; error?: unknown };
  // Contract arm: the machine token, stable across rewording and localization.
  if (envelope.error_code === 'syncplay.invalid_password') return true;
  // Dated legacy arm (kept for servers as of 2027-01-01, which send prose
  // only on the REST rail): the un-dotted refusal string, strict equality —
  // the punctuation IS the contract (SH-041 R2), do not "fix" it.
  return envelope.error === 'Invalid password';
}

/** Singleton instance for app-wide use. */
let syncPlayApiInstance: SyncPlayApi | null = null;

/** The base the current singleton was built for — a later, different base
 *  (server switch without a reload) must re-create it, not be ignored. */
let syncPlayApiBase: string | null = null;

export function getSyncPlayApi(apiBase: string): SyncPlayApi {
  if (!syncPlayApiInstance || syncPlayApiBase !== apiBase) {
    syncPlayApiInstance = new SyncPlayApi(apiBase);
    syncPlayApiBase = apiBase;
  }
  return syncPlayApiInstance;
}

// ── P8: SyncPlay WebSocket connection using @phlix/syncplay ───────────────────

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

const NOOP_LOGGER: SyncPlayLogger = { log: () => {}, warn: () => {}, error: () => {} };

let syncPlayLogger: SyncPlayLogger = NOOP_LOGGER;

/** Install (or, with `null`/`undefined`, remove) the lifecycle logger. */
export function setSyncPlayLogger(logger: SyncPlayLogger | null | undefined): void {
  syncPlayLogger = logger ?? NOOP_LOGGER;
}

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

/** One registration of a {@link SyncPlayWireErrorListener} — see the law above. */
interface WireErrorRegistration {
  listener: SyncPlayWireErrorListener;
}

const syncPlayWireErrorRegistrations = new Set<WireErrorRegistration>();

/**
 * Register a `syncplay_error` consumer and get back the disposer that removes
 * THIS registration (idempotent, so it is safe straight from `onScopeDispose`).
 */
export function addSyncPlayWireErrorListener(listener: SyncPlayWireErrorListener): () => void {
  const registration: WireErrorRegistration = { listener };
  syncPlayWireErrorRegistrations.add(registration);
  return () => {
    syncPlayWireErrorRegistrations.delete(registration);
  };
}

/** How many live `syncplay_error` consumers there are (diagnostic seam). */
export function getSyncPlayWireErrorListenerCount(): number {
  return syncPlayWireErrorRegistrations.size;
}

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

let syncPlayWireRefuseListener: SyncPlayWireRefuseListener | null = null;

/** Install (or, with `null`, remove) the refusal → authority-yield consumer. */
export function setSyncPlayWireRefuseListener(listener: SyncPlayWireRefuseListener | null): void {
  syncPlayWireRefuseListener = listener;
}

/** Active WebSocket connection for SyncPlay real-time sync. */
let syncPlayWs: WebSocket | null = null;

/** Current room ID for the active connection. */
let syncPlayRoomId: string | null = null;

/** Reconnect attempt count for exponential backoff. */
let syncPlayReconnectAttempts = 0;

/** Maximum reconnect attempts before giving up. */
const MAX_RECONNECT_ATTEMPTS = 5;

/** Base delay in ms for exponential backoff. */
const RECONNECT_BASE_DELAY_MS = 1000;

/**
 * phlix-ui-player-039 — the pending reconnect rung, TRACKED.
 *
 * The rung used to be a bare `setTimeout` whose handle was discarded, so
 * nothing could cancel it: a caller-initiated join to a NEW room still
 * inherited the old room's rung, and when the new room's socket happened to
 * be momentarily down that stray rung dialed it prematurely, off the old
 * clock. Exactly ONE rung is ever in flight ({@link handleWsClose} replaces
 * before it schedules); this handle is its single owner.
 */
let syncPlayReconnectTimer: ReturnType<typeof setTimeout> | null = null;

/** Cancel the pending rung, if any. Idempotent. */
function clearSyncPlayReconnectTimer(): void {
  if (syncPlayReconnectTimer !== null) {
    clearTimeout(syncPlayReconnectTimer);
    syncPlayReconnectTimer = null;
  }
}

/**
 * phlix-ui-player-040 — parse-failure diagnostics.
 *
 * Malformed inbound JSON used to vanish into an empty catch: a server (or an
 * intermediary) speaking broken frames looked identical to a healthy link.
 * The first failure of a session warns through the lifecycle logger; every
 * failure counts. The counter is reset by {@link openSyncPlayConnection}, so
 * a session's diagnostics window is the session itself.
 */
let syncPlayParseErrorCount = 0;
let syncPlayParseWarned = false;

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
export function getSyncPlayParseErrorCount(): number {
  return syncPlayParseErrorCount;
}

/** Fires on EVERY change of the malformed-frame count (increment and the
 *  fresh-session reset to 0 — the announce law of `setSyncPlayReconnectListener`:
 *  the module is the single source of truth and mirrors each transition, so a
 *  mirror can never drift). Injectable-slot shape as above. */
export type SyncPlayParseErrorListener = (count: number) => void;

let syncPlayParseErrorListener: SyncPlayParseErrorListener | null = null;

/** Install (or, with `null`, remove) the parse-count consumer. Single slot on
 *  purpose: unlike the toast voice (one consumer per mounted surface), this is
 *  the state OWNER's mirror — the store owns it for the process lifetime,
 *  exactly like {@link setSyncPlayWireRefuseListener}. */
export function setSyncPlayParseErrorListener(listener: SyncPlayParseErrorListener | null): void {
  syncPlayParseErrorListener = listener;
}

/* ── CU-077 (review ui__crossfe #2) — a ladder that PARKS instead of dying ───
 *
 * Before this, the give-up branch nulled `syncPlayRoomId` and `syncPlayClient`
 * and stopped: a ~31 s network outage (1+2+4+8+16 s of backoff) permanently
 * orphaned a watch-party member — the session looked alive in the UI while its
 * realtime half was dead, and only a manual leave-and-rejoin could rebuild it.
 * The hub's federation link solved the same shape with park-at-cap re-arm
 * (phlix-hub `229d3d1`, RECONNECT_DELAY_CAP_SECONDS); the browser equivalent
 * of "the timer re-arms" is "an external wake signal re-arms", because a page
 * with no network has no timer worth spending: the platform TELLS us when the
 * conditions change (`online`, tab becoming `visible`) and the host surface
 * can offer a manual retry. So the room and its M-UI-14 gate digest are kept,
 * exhaustion becomes observable (`setSyncPlayReconnectListener` /
 * `isSyncPlayReconnectExhausted` — the store renders a Reconnect affordance),
 * and any of the three wake paths re-dials with a FRESH full budget.
 */
let syncPlayReconnectExhausted = false;

/** Fires on every transition of the parked state (give-up ⇒ `true`, any
 *  re-arm / re-join / explicit close ⇒ `false`). Injectable-slot law: same
 *  shape as {@link setSyncPlayLogger} — this module does not know what a
 *  toast or a store is. */
export type SyncPlayReconnectListener = (exhausted: boolean) => void;

let syncPlayReconnectListener: SyncPlayReconnectListener | null = null;

/** Install (or, with `null`, remove) the exhausted-state consumer. */
export function setSyncPlayReconnectListener(listener: SyncPlayReconnectListener | null): void {
  syncPlayReconnectListener = listener;
}

/** Is the ladder parked (give-up fired) with a room still remembered? */
export function isSyncPlayReconnectExhausted(): boolean {
  return syncPlayReconnectExhausted;
}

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

let custodyStarveListener: SyncPlayCustodyStarveListener | null = null;
let custodyStarveAnnounced = false;

/** Install (or, with `null`, remove) the custody-starve consumer. */
export function setSyncPlayCustodyStarveListener(listener: SyncPlayCustodyStarveListener | null): void {
  custodyStarveListener = listener;
}

/** Is the current connection episode starved by cookie custody? */
export function isSyncPlayCustodyStarved(): boolean {
  return custodyStarveAnnounced;
}

/** Edge-fired: announces a starve condition exactly once, clears on recovery. */
function announceCustodyStarve(starved: boolean): void {
  if (starved === custodyStarveAnnounced) return;
  custodyStarveAnnounced = starved;
  if (starved) {
    console.error(
      '[phlix-ui] SyncPlay: watch group unavailable under cookie custody — the bearer ' +
        'subprotocol carrier can never exist while the session lives only in an HttpOnly ' +
        'cookie, so the :8097 dial goes out credential-free and a secret-configured server ' +
        'refuses it pre-101. Follow-on (needs server + contracts work): a short-lived WS ' +
        'ticket mint.',
    );
  }
  custodyStarveListener?.(starved);
}

const handleOnlineWake = (): void => {
  // Only the PARKED state retries: mid-ladder, the backoff timer already owns
  // the next dial, and a second in-flight socket per wake event would race it.
  if (!syncPlayReconnectExhausted) return;
  syncPlayLogger.log('[SyncPlay] online wake — retrying the remembered room with a fresh budget');
  retrySyncPlayConnection();
};

const handleVisibilityWake = (): void => {
  if (typeof document === 'undefined' || document.visibilityState !== 'visible') return;
  handleOnlineWake();
};

let wakeWatchersArmed = false;

/** Arm/disarm the platform wake listeners; idempotent, SSR-safe (a host with
 *  no `window` simply never gets an automatic retry — the explicit
 *  {@link retrySyncPlayConnection} door and re-join stay open). */
function setWakeWatchers(armed: boolean): void {
  if (wakeWatchersArmed === armed) return;
  if (typeof window !== 'undefined') {
    if (armed) {
      window.addEventListener('online', handleOnlineWake);
      document.addEventListener('visibilitychange', handleVisibilityWake);
    } else {
      window.removeEventListener('online', handleOnlineWake);
      document.removeEventListener('visibilitychange', handleVisibilityWake);
    }
  }
  wakeWatchersArmed = armed;
}

function setReconnectExhausted(exhausted: boolean): void {
  if (syncPlayReconnectExhausted === exhausted) return;
  syncPlayReconnectExhausted = exhausted;
  setWakeWatchers(exhausted);
  syncPlayReconnectListener?.(exhausted);
}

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
export function retrySyncPlayConnection(): boolean {
  if (!syncPlayReconnectExhausted || !syncPlayRoomId) return false;
  setReconnectExhausted(false);
  syncPlayReconnectAttempts = 0;
  try {
    connectSyncPlaySocket(syncPlayRoomId);
  } catch (err) {
    // S-once-043: a wake signal never changed the plaintext policy — a
    // refusal stays PARKED and reports `false` (the dial did not happen),
    // instead of throwing unhandled out of an `online`/`visibilitychange`
    // listener. Same shape as the rung catch in `handleWsClose`.
    syncPlayLogger.error(
      '[SyncPlay] Wake retry refused by enforceSecureSockets — staying parked',
      err,
    );
    setReconnectExhausted(true);
    return false;
  }
  return true;
}

/** @phlix/syncplay SyncPlayClient instance for protocol handling. */
let syncPlayClient: SyncPlayClient | null = null;

/**
 * This browsing context's SyncPlay member id.
 *
 * ⚠ Deliberately NOT cleared by {@link closeSyncPlayConnection} — it is a TAB
 * identity, not a session one. Nothing in the app ever supplies a member id
 * (`useSyncPlayStore.joinRoom()` calls `openSyncPlayConnection(roomId, handler)`
 * with two arguments), so this only ever holds the `member_<ms>_<rand>` value
 * generated below, derived from no account and no session. Clearing it on close
 * would mint a fresh id on every leave-and-rejoin and the server would count the
 * returning user as a new member; keeping it is what makes a reconnect look like
 * the same member coming back. Pinned by `syncplay.ws.test.ts` — "REUSES the
 * remembered member id on a later call that omits one".
 */
let syncPlayMemberId: string | null = null;

/**
 * This browsing context's SyncPlay display name. Same lifetime as
 * {@link syncPlayMemberId}.
 *
 * S285: `useSyncPlayStore.joinRoom()` now supplies the signed-in account's
 * display name here, so the `member_name` field of the `GROUP_JOIN` frame
 * @phlix/syncplay puts on the wire carries a real name. Until then no caller
 * passed one and the `'Anonymous'` fallback below always won — every member in
 * the room rendered as an identical placeholder. The fallback is retained for
 * the genuinely signed-out case.
 */
let syncPlayMemberName: string | null = null;

/**
 * This browsing context's SyncPlay group-gate credential (M-UI-14): the
 * SPEC §4 `password_hash` — UNSALTED SHA-256 lowercase hex of the room
 * password, never the plaintext, which exists only inside the modal's form
 * ref for the milliseconds before the store digests it.
 *
 * Lifetime is SESSION-scoped, the opposite of {@link syncPlayMemberId}'s TAB
 * scope: it authenticates an intent to be in ONE room, so
 * `openSyncPlayConnection` overwrites it per caller intent (an omitted
 * argument means "this join carries no credential" — `null`, not "keep the
 * last room's"), {@link closeSyncPlayConnection} clears it, and the reconnect
 * ladder alone (which never re-enters the public entry point — S283) reuses
 * the stored digest so a blip does not demote the member to a locked-out
 * stranger who must retype. It is never persisted: not localStorage, not the
 * store, not a log line, not a URL.
 */
let syncPlayPasswordHash: string | null = null;

/**
 * phlix-syncplay-014 (S-sp-014) — the §5 ping loop, driven by the library's
 * own `startPinger` seam (finding phlix-syncplay-004's consumer half).
 *
 * Before this the module never paced a `time_ping` at all: `pingTime()` was
 * exported and documented ("call periodically") but no call site existed, so
 * the drift estimator never received samples and the server's degraded-
 * cadence signal (S-sp-013) could not fire for a browser member. The loop is
 * NOT hand-rolled here — `startPinger` ships the §10.1 single-flight law
 * (a tick racing an unanswered round is refused, refusals never kill the
 * cadence) and runs its FIRST round synchronously, so a connect or a
 * reconnect rung rebuilds the sync window immediately (§10.2). The library
 * owns no timers: this module injects the platform `setTimeout`/
 * `clearTimeout` pair, exactly as the mobile precedent does.
 *
 * Lifetime: armed at `socket.onopen` — the SAME event that re-joins, so the
 * first dial and every reconnect rung are one recipe — and stopped at every
 * point the live client dies: `handleWsClose` (the socket fell over), the
 * room-switch retirement in `connectSyncPlaySocket`, and
 * `closeSyncPlayConnection` (explicit leave). A pinger must never outlive
 * the client whose `pingTime()` it calls.
 */
let syncPlayPinger: PingerHandle | null = null;

/** Arm the ping loop for `client`, replacing any loop still held. Idempotent. */
function startSyncPlayPinger(client: SyncPlayClient): void {
  stopSyncPlayPinger();
  syncPlayPinger = startPinger({
    ping: () => client.pingTime(),
    now: () => Date.now(),
    schedule: (callback, delayMs) => setTimeout(callback, delayMs),
    cancel: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
    intervalMs: PING_INTERVAL_MS,
  });
}

/** Stop the armed loop, if any. Repeat calls are inert. */
function stopSyncPlayPinger(): void {
  syncPlayPinger?.stop();
  syncPlayPinger = null;
}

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

/** Message handler registered by the consumer (useSyncPlayStore). */
let messageHandler: SyncPlayMessageHandler | null = null;

/**
 * Get the JWT token for WebSocket authentication.
 * Returns null if no token is available (e.g., SSR context).
 */
function getWsToken(): string | null {
  try {
    return defaultTokenStore().getAccessToken();
  } catch {
    return null;
  }
}

/**
 * Build the WebSocket URL for SyncPlay — CREDENTIAL-FREE by construction.
 * Connects to port 8097 on the current host; the JWT does NOT ride this URL
 * (estate policy `WEBSOCKET_URL_QUERY_REFUSED`). The credential travels in the
 * two-entry bearer subprotocol built by {@link buildWsProtocols} — or, signed
 * out, no subprotocol is offered at all (that function returns `undefined`;
 * the WHATWG constructor throws on an empty protocol entry) — the carrier
 * law phlix-server `424c14d0` shipped for `:8097` as a transitional
 * dual-carrier (`SyncPlayAuthMiddleware::resolveHandshakeToken()` is the SSOT;
 * server-side doc: phlix-server `docs/dev/WEBSOCKET_AUTH_CARRIERS.md`).
 * A client that offers `bearer` and passes the gate gets exactly
 * `Sec-WebSocket-Protocol: bearer` back on the 101 — the marker only, never the
 * token. That echo is what makes the flip safe in a browser: a socket offered
 * subprotocols and answered with none fails outright (measured 1006), which is
 * why this client waited on the server rather than flipping earlier.
 *
 * The TODO that lived here is retired: the server-side dependency it named is
 * met at 424c14d0 (hub `:8804` ships the identical law — S237 extraction,
 * S355 echo).
 *
 * `room` stays in the URL as a NON-credential query param: the server never
 * reads it (the `:8097` worker ignores the request path and query apart from
 * the transitional `token`, and the room is carried on the wire by the
 * `syncplay_group_join` frame — see `syncPlayClient.joinGroup` in
 * {@link connectSyncPlaySocket}'s `onopen`). It is kept for byte-compatibility
 * of the dial shape the surrounding tests and access-log forensics already
 * know.
 *
 * R12-02 — operator seam: a valid `__PHLIX__.wsUrl` (+ optional `wsPath`)
 * overrides the host:port wholesale; absent/null/invalid ⇒ the legacy
 * same-origin `:8097` derivation ships unchanged (see `./socketHint.ts` for
 * the grammar and the per-shell contract). The hint is per PAGE: on a hub
 * shell it describes the hub RELAY socket — hub operators setting
 * `HUB_WS_URL` while serving watch-parties from the page host's own `:8097`
 * should account for both dials consuming the hint (logged as a coordination
 * item in the lane report).
 *
 * HTTPS without a seam: the derivation below escalates `https:` pages to
 * `wss://host:8097`. Against a plaintext-only listener the browser reports
 * the refused handshake as close-code 1006 and the ladder retries — the
 * failure surfaces through `onStatusChange`/`onDisconnect` and, when a host
 * installs one, {@link setSyncPlayLogger}; this module never writes the host
 * console by default (R12-07).
 */
function buildWsUrl(roomId: string): string {
  const hint = readSocketHint();
  if (hint.wsUrl !== null) {
    return `${hint.wsUrl}${hint.wsPath ?? ''}?room=${encodeURIComponent(roomId)}`;
  }
  // ONE window check feeds BOTH reads (ui__fedev / ui__crossfe): the hostname
  // line was guarded while the very next line dereferenced `window.location`
  // again, so a windowless execution reached the documented 'localhost'
  // fallback's sibling expression and threw ReferenceError instead of taking
  // it. Same degradation law as `socketHint.ts` (SSR-safe) and `hubRelay.ts`
  // (`defaultHubHost` guards the whole location access).
  const loc = typeof window !== 'undefined' ? window.location : null;
  const hostname = loc?.hostname ?? 'localhost';
  const protocol = loc?.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${hostname}:8097?room=${encodeURIComponent(roomId)}`;
}

/**
 * The `protocols` argument for the `:8097` handshake — the bearer carrier.
 *
 * TWO-ENTRY form `['bearer', <jwt>]` (scheme marker + separate credential
 * entry), which the browser serializes as `Sec-WebSocket-Protocol: bearer,
 * <jwt>`. It is NOT the single dotted `['bearer.<jwt>']` shape. Mirrors the
 * shipped hub-relay carrier (`hubRelay.ts:233`) exactly — one estate law, one
 * wire vocabulary (phlix-server 424c14d0 `SyncPlayAuthMiddleware::
 * BEARER_SUBPROTOCOL` / phlix-hub S237 `SyncPlayRelayWorker`).
 *
 * With no stored token this returns `undefined` — NO protocols argument at
 * all — never a `['bearer', '']` shape. The earlier formulation rested on a
 * false reading of the platform: the WHATWG constructor does NOT drop empty
 * protocol entries, it THROWS `SyntaxError` when any entry is the empty
 * string, a duplicate, or outside the RFC 6455 `token` production (spec §3.1
 * step 9, verified against Chrome 153 and undici). An unguarded throw from
 * inside the ladder's `setTimeout` killed reconnection outright — no socket
 * object ever exists, so no `onclose` fires to arm the next rung — and broke
 * the signed-out join mid-adoption.
 *
 * The no-argument dial offers no subprotocol header at all; the server reads
 * `carrier absent` — rejected pre-101 under the secret-configured law, allowed
 * anonymously under the dev (no-secret) law. Identical server consequence to
 * the legacy empty `?token=` value, and identical to what the dropped-empty-
 * entry myth believed the `['bearer','']` offer achieved.
 */
function buildWsProtocols(): string[] | undefined {
  const token = getWsToken();
  return token ? ['bearer', token] : undefined;
}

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
export class InsecureSocketError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'InsecureSocketError';
  }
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
export function readEnforceSecureSockets(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    (window as { __PHLIX__?: { enforceSecureSockets?: unknown } }).__PHLIX__
      ?.enforceSecureSockets === true
  );
}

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
export function assertSecureSocketUrl(url: string, surface: string): void {
  if (!/^ws:/i.test(url) || !readEnforceSecureSockets()) return;
  throw new InsecureSocketError(
    `[phlix-ui] ${surface}: refusing the plaintext ws:// dial to ${url} — ` +
      'enforceSecureSockets is ON. To keep the guard AND the socket: serve the page over ' +
      "https: (the same-origin derivation then dials wss://), or pin a TLS endpoint with " +
      `__PHLIX__.wsUrl='wss://host[:port]' (the R12-02 operator seam). To allow plaintext ` +
      'LAN dials again, set enforceSecureSockets: false (the default).',
  );
}

/**
 * Handle an incoming WebSocket message from the server.
 * Uses @phlix/syncplay decodeMessage for proper protocol handling.
 */
function handleWsMessage(event: MessageEvent): void {
  if (!syncPlayClient) return;
  try {
    const raw = JSON.parse(event.data as string);
    syncPlayClient.handleIncoming(raw);
  } catch {
    // phlix-ui-player-040: the socket is healthy; THIS frame is junk. The old
    // empty catch made that indistinguishable from silence. Warn once per
    // session, count every failure, never throw, never drop the connection.
    // S-player-046 (ui-player-060): the count is also announced, so a reactive
    // surface (the store mirror → SyncPlayOverlay) can show it.
    syncPlayParseErrorCount++;
    syncPlayParseErrorListener?.(syncPlayParseErrorCount);
    if (!syncPlayParseWarned) {
      syncPlayParseWarned = true;
      syncPlayLogger.warn('[SyncPlay] Dropping malformed WebSocket frame (JSON parse failed); further parse failures this session are counted silently');
    }
  }
}

/**
 * Handle WebSocket close event with exponential backoff reconnect.
 *
 * Guarded by socket identity (`hubRelay.ts` house pattern): a close delivered by
 * a socket we have already replaced — the room-switch path in
 * {@link connectSyncPlaySocket} — must not null the NEW `syncPlayWs`, fire
 * `onDisconnect()` for it, or arm a duplicate reconnect ladder. The event arg is
 * optional so synthetic no-arg closes (tests, manual teardown) keep working: with
 * no event there is nothing to identity-check.
 */
function handleWsClose(event?: { target?: unknown }): void {
  if (event && event.target !== syncPlayWs) return;
  // CU-077: a parked ladder is INERT — the give-up branch already announced
  // itself and handed over to the wake watchers. Synthetic no-event closes
  // (tests, teardown races) must not re-warn or re-schedule from this state.
  if (syncPlayReconnectExhausted) return;
  syncPlayWs = null;
  // S-sp-014: the loop dies with the socket — a ping paced against a dead
  // transport is at best a no-op and at worst re-arms forever. The next
  // dial's `onopen` re-arms it (post-reconnect is covered by the same arm
  // site as the first open).
  stopSyncPlayPinger();
  if (syncPlayClient) {
    syncPlayClient.onDisconnect();
  }
  // phlix-ui-player-039: rungs never stack. A close arriving while one is
  // ALREADY pending is a re-report of a death the ladder has scheduled (a
  // synthetic double-fire in tests, a stray close callback in production):
  // the pending rung keeps its slot AND its step. The ladder escalates per
  // dial-and-die, never per close event — re-arming from every event is what
  // let the tracked era's naive replacement skip measured rungs. The handle
  // is kept so {@link openSyncPlayConnection} and {@link closeSyncPlayConnection}
  // can cancel it.
  if (syncPlayRoomId && syncPlayReconnectTimer === null && syncPlayReconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
    const delay = RECONNECT_BASE_DELAY_MS * Math.pow(2, syncPlayReconnectAttempts);
    syncPlayReconnectAttempts++;
    // The rung belongs to the room that was live when it was SCHEDULED. It
    // must not reinterpret the module's state when it fires: a stale rung of
    // room A dialing whatever room happens to be current was the leak.
    const scheduledRoomId = syncPlayRoomId;
    syncPlayLogger.log(`[SyncPlay] WebSocket closed, reconnecting in ${delay}ms (attempt ${syncPlayReconnectAttempts})`);
    syncPlayReconnectTimer = setTimeout(() => {
      syncPlayReconnectTimer = null;
      // ⚠ S283: this MUST NOT re-enter `openSyncPlayConnection()`. That is the
      // caller-initiated entry point and it clears the backoff budget, so
      // routing the reconnect through it zeroed the counter this delay is
      // computed from — the ladder measured a flat 1000 ms on every rung and
      // the give-up branch below was unreachable.
      // phlix-ui-player-039: the rung belongs to its SCHEDULED room, and a
      // ladder that parked while this rung was in flight (give-up reached
      // from a stray close during the final delay) stays silent — the wake
      // path owns the next dial from here.
      if (syncPlayReconnectExhausted) return;
      if (syncPlayRoomId !== scheduledRoomId) return;
      // S-once-043: the rung is a bare async context — a refused plaintext
      // dial (guard flipped ON mid-session) must not escape as an unhandled
      // error with the ladder stuck (phlix-ui-shell-001's lesson, taken from
      // hubRelay). A policy refusal can never succeed on a retry, so the rung
      // PARKS in the give-up branch's shape: budget reset, client torn down,
      // wake watchers own the next dial (which refuses again — honestly,
      // through retrySyncPlayConnection's catch — until the operator moves to
      // TLS or flips the guard off).
      try {
        connectSyncPlaySocket(scheduledRoomId);
      } catch (err) {
        syncPlayLogger.error(
          '[SyncPlay] Reconnect dial refused by enforceSecureSockets — parking the ladder',
          err,
        );
        syncPlayReconnectAttempts = 0;
        syncPlayClient = null;
        setReconnectExhausted(true);
      }
    }, delay);
  } else if (syncPlayReconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
    syncPlayLogger.warn('[SyncPlay] Max reconnect attempts reached, giving up');
    // CU-077: THE LADDER STOPS, THE ROOM DOES NOT. The old branch nulled
    // `syncPlayRoomId` here — a ~31 s outage permanently orphaned the member,
    // because nothing could re-dial a room the module had forgotten. The room
    // id and the session-scoped gate digest stay held; the client is torn down
    // (the next dial rebuilds it) and the budget resets so a stray close
    // cannot re-warn this line. Parked state is now the single source of
    // truth — listeners armed, consumer notified, cleared by any re-join,
    // explicit close, or a wake-path retry.
    syncPlayReconnectAttempts = 0;
    syncPlayClient = null;
    // phlix-ui-player-039: "the ladder stops" must mean no timer is left
    // in flight either — a give-up reached while a final rung is pending
    // cancels it; the wake path owns the next dial from here.
    clearSyncPlayReconnectTimer();
    setReconnectExhausted(true);
  }
}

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
export function openSyncPlayConnection(
  roomId: string,
  onMessage?: SyncPlayMessageHandler,
  memberId?: string,
  memberName?: string,
  passwordHash?: string,
): void {
  // A caller-initiated connect is a new intent, so it gets the full ladder
  // again. This is one of THREE distinct events that were all previously
  // collapsed onto a single reset: "a caller asked to connect" (here), "the
  // connection actually came up" (`onopen`, below) and "a reconnect attempt is
  // starting" — which must NOT reset, and did (S283).
  syncPlayReconnectAttempts = 0;
  // CU-077: a caller-initiated connect clears a parked ladder for ANY room —
  // the user's new intent supersedes the wake-retry of the old one.
  setReconnectExhausted(false);
  // M-UI-14: same "new intent" law for the gate credential — this assignment,
  // not a parameter, is what every `joinGroup` below reads, so a room switch
  // can never carry the previous room's digest forward.
  syncPlayPasswordHash = passwordHash ?? null;
  // phlix-ui-player-039: the caller's join supersedes any pending rung — the
  // old room's ladder must not ring into the new session ahead of its own
  // schedule (or at all).
  clearSyncPlayReconnectTimer();
  // phlix-ui-player-040: a fresh session gets a fresh diagnostics window.
  // S-player-046 (ui-player-060): the reset is a transition too — announce it,
  // or a mirror would carry the previous room's count into this one.
  syncPlayParseErrorCount = 0;
  syncPlayParseWarned = false;
  syncPlayParseErrorListener?.(0);
  connectSyncPlaySocket(roomId, onMessage, memberId, memberName);
}

/**
 * Build the socket for `roomId` without touching the reconnect budget.
 *
 * Shared by {@link openSyncPlayConnection} and by the reconnect timer in
 * `handleWsClose()`. Splitting the two is the whole of the S283 fix: the timer
 * needs everything this function does and none of the budget reset its caller
 * does, because `syncPlayReconnectAttempts` is the input to the very delay that
 * scheduled it.
 */
function connectSyncPlaySocket(
  roomId: string,
  onMessage?: SyncPlayMessageHandler,
  memberId?: string,
  memberName?: string,
): void {
  // S-once-043 (finding ui-once-068): the plaintext-guard check runs FIRST on
  // the FINAL dial URL (hint wins over the legacy derivation), before the
  // message-handler write and before the room-switch teardown below — a
  // refused dial constructs no client, adopts no room, and never closes a
  // live connection. The throw reaches the caller through
  // `openSyncPlayConnection` (the acceptance law: refuse LOUDLY, with the TLS
  // path named); the two internal dialers (reconnect rung, wake retry) catch
  // it and park, because a throw inside a bare async context is the
  // unhandled-error class phlix-ui-shell-001 named.
  const url = buildWsUrl(roomId);
  assertSecureSocketUrl(url, 'SyncPlay :8097 dial');

  // Register or update the message handler.
  if (onMessage) messageHandler = onMessage;

  // Close any existing connection that was for a different room. Detach its
  // handlers BEFORE closing: the close event of the OLD socket would otherwise
  // land in the shared `handleWsClose`, null the socket we are about to build,
  // fire onDisconnect for it and arm a duplicate reconnect ladder.
  if (syncPlayWs && syncPlayRoomId !== roomId) {
    const stale = syncPlayWs;
    stale.onopen = null;
    stale.onmessage = null;
    stale.onclose = null;
    stale.onerror = null;
    stale.close();
    syncPlayWs = null;
    syncPlayRoomId = null;
    syncPlayClient = null;
    // S-sp-014: the retired client's loop goes with it — its handlers are
    // detached so no close event will ever stop it from here, and the new
    // room's `onopen` arms a fresh loop for the new client.
    stopSyncPlayPinger();
  }

  // If already connected to this room, nothing to do.
  if (syncPlayWs && syncPlayRoomId === roomId) return;

  syncPlayRoomId = roomId;

  // Generate member ID if not provided
  const mid = memberId ?? syncPlayMemberId ?? `member_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const mname = memberName ?? syncPlayMemberName ?? 'Anonymous';
  syncPlayMemberId = mid;
  syncPlayMemberName = mname;

  // Create SyncPlayClient with proper protocol handling
  syncPlayClient = new SyncPlayClient({
    send: (message) => {
      if (syncPlayWs && syncPlayWs.readyState === WebSocket.OPEN) {
        syncPlayWs.send(serializeMessage(message));
      }
    },
    now: () => Date.now(),
    memberId: mid,
    memberName: mname,
    onPlaybackCommand: (command) => {
      if (!messageHandler) return;
      // Convert to the format expected by useSyncPlayStore — the wire's ms
      // position becomes the store's seconds HERE, at the boundary (S441).
      messageHandler({
        type: command.type,
        position: wireMsToSeconds(command.position),
        roomId: syncPlayRoomId ?? undefined,
      });
    },
    onPlaybackSync: (memberId, position, isPlaying, serverTime, nudge) => {
      if (!messageHandler) return;
      messageHandler({
        type: isPlaying ? 'play' : 'pause',
        position: wireMsToSeconds(position),
        roomId: syncPlayRoomId ?? undefined,
        // The return leg's server_time is the server's own clock at the
        // moment it stamped this position (ms, library-normalized). Forwarding
        // it is what lets the store keep the drift clock in the SERVER's
        // frame; it used to be DROPPED here (S-ui-player-15, finding
        // phlix-ui-player-016).
        serverTimeMs: serverTime,
        // syncplay-003 (S-sp-003): the 5th argument — the S446 directed
        // rate correction this direct `:8097` carrier unicasts to the
        // drifting member (SPEC §4.2; the hub relay produces none) — used
        // to be collapsed away by this 4-param bind, the exact phlix-
        // syncplay-017 arity-collapse class. Forwarding it lets the store's
        // play arm apply the correction through its pinned `rate ?? 1` law
        // (useSyncPlayStore `applySyncPlaySessionCommand`). The library
        // already narrowed the value at the decode (finite, the server's
        // own 1±0.1 band, absent ≠ zeroed), so an ordinary group echo
        // carries NO `rate` key at all — byte-identical on the wire paths
        // that never had a nudge. The dedicated onNudge binding below keeps
        // the delivery un-missable.
        ...(nudge?.suggested_rate !== undefined ? { rate: nudge.suggested_rate } : {}),
      });
      void memberId;
    },
    onNudge: (memberId, nudge) => {
      // syncplay-003 (S-sp-003): phlix-syncplay-017's dedicated hook —
      // fires ONLY for the directed out-of-sync frame, AFTER the
      // onPlaybackSync delivery above carried the correction into the
      // store. The rate policy rides the frame family; this named surface
      // makes the server's correction VISIBLE in the lifecycle log, so a
      // nudge can never pass this boundary in silence again — exactly the
      // "visible, deliberate omission" the hook exists to enforce.
      syncPlayLogger.log(
        `[SyncPlay] Server nudge for ${memberId}: rate=${nudge.suggested_rate ?? 'n/a'} drift=${nudge.drift_ms ?? 'n/a'}ms direction=${nudge.direction ?? 'n/a'}`,
      );
    },
    onDisconnect: () => {
      /* handled by handleWsClose */
    },
    onError: (code, message) => {
      syncPlayLogger.error(`[SyncPlay] Error: ${code} - ${message}`);
      // M-UI-12: the server's refusal must reach the user surface, not just
      // the (host-silent by default) lifecycle log. S-player-046 (finding
      // ui-player-060): every live consumer hears, not just the last writer —
      // and one consumer that throws must not deafen the others (a mounted
      // surface's bug cannot strip another surface's voice, and an exception
      // escaping here would land in `handleWsMessage`'s catch and be counted
      // as a frame-parse failure). The fault is recorded, never silenced.
      for (const registration of [...syncPlayWireErrorRegistrations]) {
        try {
          registration.listener(code, message);
        } catch (err) {
          syncPlayLogger.error(`[SyncPlay] wire-error listener threw: ${String(err)}`);
        }
      }
      // phlix-ui-player-042: the same frame also tells the state OWNER its
      // optimistic view was denied — every refusal code yields, NOT_HOST is
      // the named class not the only one. With no owner installed the frame
      // is exactly the old log-and-toast behavior.
      syncPlayWireRefuseListener?.(code, message);
    },
    onInfo: (message) => {
      syncPlayLogger.log(`[SyncPlay] Info: ${message}`);
    },
  });

  syncPlayLogger.log(`[SyncPlay] Opening WebSocket to ${url}`);
  const protocols = buildWsProtocols();
  // S-ui-once-44 (phlix-ui-once-010): a credential-free offer is normal under
  // bearer custody (signed out, dev no-secret law) but STRUCTURAL under cookie
  // custody — announce the starve once per condition, never per ladder rung.
  if (!protocols && resolveTokenStoreMode(defaultTokenStore()) === 'cookie') {
    announceCustodyStarve(true);
  } else if (custodyStarveAnnounced) {
    announceCustodyStarve(false);
  }
  // The second argument may be `undefined` (signed out): WebIDL optional-
  // argument semantics make an explicitly-passed `undefined` identical to
  // OMITTING the argument — no `Sec-WebSocket-Protocol` header is offered and
  // the constructor cannot throw on the offer. A token whose value falls
  // outside the RFC 6455 `token` production (corrupt storage can hand us
  // anything) still throws `SyntaxError` synchronously here, before any socket
  // exists — so, exactly like `hubRelay.ts:229-237`, the construction is
  // guarded and the failure routed into the reconnect ladder. Without the
  // guard the throw escapes into the ladder's `setTimeout` callback (or into
  // the caller's join), killing the chain with no `onclose` ever armed.
  let socket: WebSocket;
  try {
    socket = new WebSocket(url, protocols);
  } catch (error) {
    syncPlayLogger.error('[SyncPlay] WebSocket constructor refused the handshake', error);
    // Reuse the close path wholesale: it tears down the fresh client, then —
    // room still set, budget intact — arms the next rung. Calling with no
    // event skips the socket-identity guard, which is correct: no socket was
    // ever born to compare against.
    handleWsClose();
    return;
  }
  syncPlayWs = socket;

  socket.onopen = () => {
    syncPlayLogger.log('[SyncPlay] WebSocket connected');
    // The connection actually came up — THIS is the event that clears the
    // backoff budget, so a server that recovers on rung three does not carry
    // its three used rungs into the next outage.
    syncPlayReconnectAttempts = 0;
    // Re-join the group after reconnect
    if (syncPlayClient && syncPlayRoomId) {
      // M-UI-14: a locked group refuses an uncredentialed join, so the digest
      // the caller supplied at connect time rides every `GROUP_JOIN` — the
      // first one and every reconnect rung's. `null` (unlocked or explicitly
      // credential-less) keeps the payload free of the field entirely:
      // `SyncPlayClient.joinGroup` omits `password_hash` when the argument is
      // `undefined`, and the server's gate parser must never see an empty
      // string it would read as a set-but-wrong gate.
      syncPlayClient.joinGroup(syncPlayRoomId, syncPlayPasswordHash ?? undefined);
      // S-sp-014 (phlix-syncplay-014): the join and the ping loop arm on the
      // SAME event — `onopen` fires for the first dial AND for every
      // reconnect rung, so "post-open and post-reconnect" is one recipe,
      // never two that can drift. `startPinger` runs its first round
      // synchronously, so the estimator's window starts filling now, not one
      // interval from now.
      startSyncPlayPinger(syncPlayClient);
    }
  };

  socket.onmessage = handleWsMessage;

  socket.onclose = handleWsClose;

  socket.onerror = (err) => {
    syncPlayLogger.error('[SyncPlay] WebSocket error', err);
  };
}

/**
 * Close the current SyncPlay WebSocket connection.
 */
export function closeSyncPlayConnection(): void {
  // m6 (fedev review): leave BEFORE the socket goes. The client's send closure
  // only transmits while `readyState === OPEN`, so closing first silently
  // discarded the explicit LEAVE frame — the server saw a bare disconnect and
  // lost the leave *reason*. Ordering: emit leave (+ client-side bookkeeping)
  // while the wire can still carry it, then detach and close. The send is
  // BEST-EFFORT: a wire that dies mid-send (transport break, quota) must not
  // abort the teardown — the close below always runs, and the server reaps
  // the membership on the disconnect regardless.
  if (syncPlayClient) {
    try {
      syncPlayClient.leaveGroup();
    } catch {
      /* leave frame lost — disconnect carries the intent. */
    }
    syncPlayClient.onDisconnect();
    syncPlayClient = null;
  }
  // S-sp-014: an explicit leave ends the loop too — the send-while-OPEN guard
  // would make a stray tick inert, but "inert forever" is not "stopped": the
  // handle must be cancelled, the same listener-pairing law the ladder's
  // `clearSyncPlayReconnectTimer` follows two lines below.
  stopSyncPlayPinger();
  if (syncPlayWs) {
    // Detach first — an intentional close must not schedule a reconnect when the
    // close event arrives (or after this module's state is already reset).
    const closing = syncPlayWs;
    closing.onopen = null;
    closing.onmessage = null;
    closing.onclose = null;
    closing.onerror = null;
    closing.close();
    syncPlayWs = null;
  }
  syncPlayRoomId = null;
  syncPlayReconnectAttempts = 0;
  // phlix-ui-player-039: an explicit leave dissolves a pending rung too — the
  // ladder's authority ends where the user's intent does.
  clearSyncPlayReconnectTimer();
  // CU-077: an explicit leave dissolves the park — wake signals must not
  // re-dial a room the user deliberately left.
  setReconnectExhausted(false);
  // S-ui-once-44: an explicit leave ends the starve episode too — a later join
  // is a fresh condition and must announce fresh (edge-guarded: silent if
  // never announced, so bearer sessions see zero new state writes).
  announceCustodyStarve(false);
  // M-UI-14: an explicit close ends the credential's session scope — it is
  // room-intent state, not tab identity (contrast {@link syncPlayMemberId},
  // which deliberately survives this exact line).
  syncPlayPasswordHash = null;
}

/**
 * Send a playback state update over the SyncPlay WebSocket using @phlix/syncplay protocol.
 * No-op if the WebSocket is not connected.
 *
 * @param state - The current playback state to broadcast to other room members.
 */
export function sendSyncPlayStateUpdate(state: SyncPlayStateUpdate): void {
  if (!syncPlayClient || !syncPlayWs || syncPlayWs.readyState !== WebSocket.OPEN) return;
  syncPlayClient.reportPosition(state.playbackPosition, state.playbackRate > 0);
}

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
export function sendSyncPlayCommand(command: SyncPlayPlaybackCommand): boolean {
  if (!syncPlayClient || !syncPlayWs || syncPlayWs.readyState !== WebSocket.OPEN) return false;

  switch (command.type) {
    case 'play':
      syncPlayClient.sendPlay(command.position ?? 0);
      return true;
    case 'pause':
      syncPlayClient.sendPause(command.position ?? 0);
      return true;
    case 'seek':
      if (command.position !== undefined) {
        // phlix-ui-player-038: `from_position` was the fabricated `0` — "We
        // don't track from position" spoke too soon; the client's cached group
        // knows exactly where playback is. With no group cached the origin is
        // genuinely UNKNOWN, and M-UI-12 makes that honest: `false` (no frame
        // reached the wire), instead of a frame asserting playback started at
        // zero. (The client's own `seekTo` exists upstream for this shape but
        // is not in the installed v0.1.8, so the read goes through
        // `getGroup()` with the same no-fabrication rule.)
        const origin = syncPlayClient.getGroup()?.playback_position;
        if (typeof origin !== 'number' || !Number.isFinite(origin) || origin < 0) return false;
        return syncPlayClient.sendSeek(origin, command.position);
      }
      return false;
    case 'sync': {
      // Full sync - send current position. phlix-ui-player-038: the
      // `is_playing` flag was hardcoded `true`, so a PAUSED member asking to
      // sync announced itself as playing. Derive from what is actually known:
      // the command's own rate when present, else the cached group's state;
      // absent both → false — the vendored client's own precedent for a
      // missing playing flag (`typeof is_playing === 'boolean' ? it : false`).
      // "Playing" is never fabricated.
      if (command.position !== undefined) {
        const isPlaying =
          command.rate !== undefined
            ? command.rate > 0
            : syncPlayClient.getGroup()?.playback_state === 'playing';
        return syncPlayClient.reportPosition(command.position, isPlaying);
      }
      return false;
    }
  }
}
