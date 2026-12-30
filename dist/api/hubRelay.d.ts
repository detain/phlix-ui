/**
 * Hub relay pending-command consumer (S298).
 *
 * The ONLY Phlix surface that can receive "Alexa, play X" is the hub's SyncPlay
 * relay WebSocket (`ws://<hub>:8804/syncplay/{server_id}`). Before S298 no
 * client connected there at all: every live socket pointed at the server's
 * `:8097`, spoke a different (`syncplay_`-prefixed) vocabulary, and carried its
 * token in the query string — which the relay refuses by design (S237). The hub
 * half (S93) therefore measured a delivered count of 0 and the Alexa skill spoke
 * its honest "no open app" answer.
 *
 * This module is the missing consumer. It connects to the REAL relay with the
 * REAL handshake:
 *
 * - **URL** — `ws(s)://<hub-host>:8804/syncplay/<server_id>` (the path the
 *   relay's `onWebSocketConnect()` parses the server id from). An operator-
 *   injected `__PHLIX__.wsUrl`(+`wsPath`) seam overrides the host:port and path
 *   wholesale — see {@link readSocketHint} (R12-02); null ⇒ this legacy
 *   same-host derivation ships unchanged.
 * - **Token carrier** — the `Sec-WebSocket-Protocol: bearer, <token>`
 *   subprotocol. The relay accepts `Authorization: Bearer` OR the bearer
 *   subprotocol (S237); a browser WebSocket cannot set request headers, so the
 *   subprotocol is the ONLY carrier a web client can use. Query-string tokens
 *   are refused by design — this module never puts one there.
 * - **Vocabulary** — the relay's own JSON frames (`group_join`, `playback_*`,
 *   `room_state`, `pending_command`, …). ONLY `pending_command` /
 *   `play_media` is consumed here (S93's frame, dispatched by
 *   `PendingCommandDispatcher`); everything else is ignored. The frame is
 *   parsed at this boundary (parse-don't-validate): a typed command comes out,
 *   garbage yields `null` and is dropped.
 * - **Lifecycle** — the socket opens WHENEVER the app is open, not inside a
 *   room join. The hub's `deliverToUser()` deliberately matches on
 *   (user, server) at connect time and does NOT require room membership — the
 *   primary case is a user with no room. Reconnects re-read the token every
 *   attempt because relay tokens expire (1h default); the ladder is capped and
 *   self-terminating.
 *
 * The module holds its connection in module-level state, mirroring
 * `src/api/syncplay.ts`, so the app boots it once via
 * `openHubRelayConnection()` and the store/player react to delivered commands.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/** The hub relay's SyncPlay WebSocket port (SyncPlayRelayWorker::DEFAULT_PORT). */
export declare const HUB_SYNC_PLAY_PORT = 8804;
/** Connection states surfaced via `onStatusChange`. */
export type HubRelayStatus = 'connecting' | 'open' | 'reconnecting' | 'closed';
/**
 * One delivered `pending_command` / `play_media` frame (S93's shape, emitted by
 * the hub's `PendingCommandDispatcher`). All fields are already coerced and
 * validated at the parse boundary; `issuedAt` is Unix seconds.
 */
export interface PendingPlayMediaCommand {
    type: 'pending_command';
    command: 'play_media';
    /** Hub server id the media id belongs to (the socket is bound to it). */
    serverId: string;
    /** Media item id to start playing. */
    mediaId: string;
    /** Human-readable title ("Alexa, play X" → X). */
    title: string;
    /** Unix seconds — when the hub dispatched the frame. */
    issuedAt: number;
    /** Frame origin, e.g. `alexa`. */
    source: string;
}
export interface HubRelayConfig {
    /** Server the hub relay socket is bound to (the `/syncplay/{server_id}` path
     *  AND the token's server scope). The media ids in delivered commands belong
     *  to this server. */
    serverId: string;
    /**
     * Returns the hub relay token to present on this (re)connect attempt.
     *
     * Re-read on EVERY attempt because relay tokens are short-lived (1h default);
     * a stale module-level token would fail validation the moment it expires.
     * Returning `null` keeps the socket closed.
     */
    tokenProvider: () => string | null;
    /**
     * Hub base origin, e.g. `https://hub.example.com`. The relay listens on port
     * 8804 regardless of this origin's own port. Defaults to the app's own origin
     * (the common self-hosted layout where the hub shares the host).
     */
    hubBaseUrl?: string;
    /** Called once per delivered `pending_command` / `play_media` frame. */
    onPendingCommand: (command: PendingPlayMediaCommand) => void;
    /** Optional lifecycle visibility (e.g. a "connected to hub" indicator). */
    onStatusChange?: (status: HubRelayStatus) => void;
}
/**
 * `hubBaseUrl` was provided but is not a usable absolute URL — a deployment
 * misconfiguration, not a runtime condition. Mirrors the repo's typed-error
 * precedent (`src/api/claimServer.ts` `ClaimError` :43, `src/api/deviceSessions.ts`
 * `MalformedSessionsEnvelopeError` :70): exported class, `extends Error`, `name`
 * stamped in the constructor, message names the offending input. This is a
 * developer-facing throw (loud, with the bad value in it), NOT a UI render
 * string — the i18n catalog stays out of it (src/i18n/messages.ts untouched).
 */
export declare class HubRelayConfigError extends Error {
    constructor(message: string, options?: ErrorOptions);
}
/**
 * Coerce one raw relay frame into a typed play-media command.
 *
 * The parse boundary: the hub's `PendingCommandDispatcher` emits
 * `{type:'pending_command', command:'play_media', server_id, media_id, title,
 * issued_at, source}` — this validates that shape and coerces numbers at the
 * edge; anything else (unknown frame types, malformed bodies) returns `null`
 * and is dropped. Exported for tests and for consumers that want to parse a
 * frame without opening a socket.
 */
export declare function parsePendingCommandFrame(raw: unknown): PendingPlayMediaCommand | null;
/**
 * Build the relay URL: `ws(s)://<host>:8804/syncplay/<server_id>`.
 *
 * The scheme escalates to `wss:` when EITHER `hubBaseUrl` parses to an `https:`
 * origin OR the PAGE runs on `https:` — the same one-sided rule
 * `src/api/syncplay.ts` `buildWsUrl` ships (`loc?.protocol === 'https:' ? 'wss:' : 'ws:'`,
 * :815), so an https page can never open a plaintext `ws:` dial to :8804 and
 * die in the silent mixed-content 1006 loop `socketHint.ts` documents
 * (finding phlix-ui-once-034). http page + http base stays `ws:`. The port is
 * the relay's own 8804, never the origin's.
 *
 * A provided `hubBaseUrl` that is not an absolute URL (schemeless
 * `hub.example.com`, or garbage) raises the typed {@link HubRelayConfigError}
 * naming the offending input — loud, instead of the cryptic `new URL`
 * TypeError walking unexplained into boot. Exported for tests.
 *
 * R12-02 precedence: an explicit `__PHLIX__.wsUrl` hint overrides the whole
 * host:port (and `__PHLIX__.wsPath` overrides the `/syncplay` prefix); the hint
 * is re-read per call so a page-level config set after module import still
 * lands. Absent/null/invalid ⇒ the legacy derivation above, byte-identical.
 */
export declare function buildHubRelayUrl(hubBaseUrl: string | undefined, serverId: string): string;
/**
 * S-ui-once-44 (finding phlix-ui-once-010): custody-starvation announcer —
 * the hub-relay twin of the same block in `src/api/syncplay.ts`.
 *
 * The relay's `tokenProvider` seam is owned by the HOST, but the host wires it
 * to the token store (`createPhlixApp` passes `auth.accessToken`), and under
 * cookie custody (`CookieTokenStore`, CP-014) that value is null PERMANENTLY —
 * the bearer subprotocol carrier the relay requires can never exist, so the
 * :8804 socket stays closed forever with zero diagnostics. The quiet-null law
 * stays exactly as it was for bearer hosts (a signed-out window is normal);
 * under cookie custody the starve now fails LOUD once per condition: a
 * console.error (precedent: this module's own config-degrade warning above —
 * lifecycle silence must not swallow a structural fact) plus a transition
 * listener `useSyncPlayStore` mirrors into visible state. Restoring the relay
 * under cookie custody needs a server-minted short-lived WS ticket (follow-on,
 * cross-target S-server/S-contracts).
 */
export type HubRelayCustodyStarveListener = (starved: boolean) => void;
/** Install (or, with `null`, remove) the custody-starve consumer. */
export declare function setHubRelayCustodyStarveListener(listener: HubRelayCustodyStarveListener | null): void;
/** Is the relay starved by cookie custody (the token seam can never yield)? */
export declare function isHubRelayCustodyStarved(): boolean;
/**
 * Open the hub relay socket (or return the open one).
 *
 * The "open-whenever" lifecycle: this is NOT gated on a SyncPlay room join —
 * the hub delivers `pending_command` to an authenticated (user, server) socket
 * regardless of room membership, and the primary "Alexa, play X" case has no
 * room at all. Call once at app boot (see `createPhlixApp`); the socket stays
 * open with a capped reconnect ladder until {@link closeHubRelayConnection}.
 *
 * If the token provider yields nothing, the socket stays closed (`closed`
 * status) and no reconnect ladder is armed — the caller re-invokes after hub
 * auth is available.
 */
export declare function openHubRelayConnection(config: HubRelayConfig): void;
/**
 * Close the hub relay socket and stop the reconnect ladder.
 *
 * S-shell-012: this is the app-teardown path (`createPhlixApp`'s unmount and
 * its token→null watcher both call it), so it also detaches any armed network-
 * recovery `online` listener — an explicit close means the caller owns the
 * socket's life and no background event may re-dial it (and the listener must
 * never leak past this app instance into the next).
 */
export declare function closeHubRelayConnection(): void;
/**
 * phlix-ui-shell-036 (S-ui-shell-39): the umbrella reset seam for this module's
 * library-global relay state — the socket, the captured host config, the
 * reconnect ladder counter, and the custody-starve announcer
 * ({@link announceCustodyStarve}'s latch and listener). Unlike
 * {@link closeHubRelayConnection}, this seam is SILENT by contract: it drops
 * {@link hubConfig} WITHOUT firing `onStatusChange`, because a between-scopes
 * test reset has no host to notify, and a status callback landing in the NEXT
 * scope's listener would be cross-pollution of exactly the kind this seam
 * exists to prevent. It also detaches ALL FOUR socket handlers (close's
 * landed law drops only `onclose` — a stale synthetic socket firing `onopen`
 * into an already-reset module would write state that belongs to no scope).
 * The starve drop is ordered listener-NULL-first, then latch: clearing the
 * latch through {@link announceCustodyStarve} would EDGE-FIRE the outgoing
 * host's listener with `false`, and a test that counts listener calls across
 * two episodes must see two `true` announcements and nothing else. After the
 * seam, the module answers exactly as a fresh import: no socket, no config,
 * attempts 0, starve unannounced, no listener — and a fresh starve episode
 * announces again (the once-per-condition latch is re-armed, not spent).
 * Production code NEVER calls this; app teardown uses
 * {@link closeHubRelayConnection}, which keeps its notify-the-host contract.
 */
export declare function __resetForTesting(): void;
/** The open socket, or null. Exported for the app's status UI / tests. */
export declare function getHubRelaySocket(): WebSocket | null;
