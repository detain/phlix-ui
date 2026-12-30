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

import { readSocketHint } from './socketHint';
import { defaultTokenStore } from './client';
import { resolveTokenStoreMode } from './tokenStore';
// S-once-043 (finding ui-once-068): the plaintext-dial guard is ONE estate law
// shared with the :8097 socket — imported from its home module rather than
// restated (hubRelay→syncplay is a one-way edge: syncplay imports nothing from
// here, so no cycle).
import { assertSecureSocketUrl } from './syncplay';

/** The hub relay's SyncPlay WebSocket port (SyncPlayRelayWorker::DEFAULT_PORT). */
export const HUB_SYNC_PLAY_PORT = 8804;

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
export class HubRelayConfigError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'HubRelayConfigError';
  }
}

/** Parse `hubBaseUrl` loudly: every `new URL` failure becomes a typed, input-naming config error. */
function parseHubBaseUrl(hubBaseUrl: string): URL {
  try {
    return new URL(hubBaseUrl);
  } catch (cause) {
    throw new HubRelayConfigError(
      `buildHubRelayUrl: hubBaseUrl ${JSON.stringify(hubBaseUrl)} is not a valid absolute URL ` +
        `(a scheme is required, e.g. 'https://hub.example.com')`,
      { cause },
    );
  }
}

/** Maximum reconnect attempts before giving up (mirrors the SyncPlay socket). */
const MAX_RECONNECT_ATTEMPTS = 5;

/** Base delay in ms for the exponential backoff ladder. */
const RECONNECT_BASE_DELAY_MS = 1000;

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
export function parsePendingCommandFrame(raw: unknown): PendingPlayMediaCommand | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const frame = raw as Record<string, unknown>;
  if (frame.type !== 'pending_command' || frame.command !== 'play_media') return null;
  if (typeof frame.server_id !== 'string' || frame.server_id === '') return null;
  if (typeof frame.media_id !== 'string' || frame.media_id === '') return null;
  if (typeof frame.title !== 'string' || frame.title === '') return null;
  const issuedAt =
    typeof frame.issued_at === 'number' && Number.isFinite(frame.issued_at)
      ? frame.issued_at
      : Math.floor(Date.now() / 1000);
  return {
    type: 'pending_command',
    command: 'play_media',
    serverId: frame.server_id,
    mediaId: frame.media_id,
    title: frame.title,
    issuedAt,
    source: typeof frame.source === 'string' ? frame.source : 'unknown',
  };
}

/** The app origin's hostname when running in a browser, else `localhost`. */
function defaultHubHost(): string {
  return typeof window !== 'undefined' && typeof window.location?.hostname === 'string'
    ? window.location.hostname
    : 'localhost';
}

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
export function buildHubRelayUrl(hubBaseUrl: string | undefined, serverId: string): string {
  const hint = readSocketHint();
  if (hint.wsUrl !== null) {
    const path = hint.wsPath ?? '/syncplay';
    return `${hint.wsUrl}${path}/${encodeURIComponent(serverId)}`;
  }
  const parsed = hubBaseUrl ? parseHubBaseUrl(hubBaseUrl) : null;
  const host = parsed ? parsed.hostname : defaultHubHost();
  // ONE window check feeds the page-protocol read — same shape (and same SSR
  // degradation law) as `buildWsUrl`'s guarded `loc` in src/api/syncplay.ts
  // (:813-815): windowless hosts keep the base-only scheme.
  const loc = typeof window !== 'undefined' ? window.location : null;
  const scheme = parsed?.protocol === 'https:' || loc?.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${scheme}//${host}:${HUB_SYNC_PLAY_PORT}/syncplay/${encodeURIComponent(serverId)}`;
}

// ── module-level connection state (mirrors src/api/syncplay.ts) ───────────────

let hubWs: WebSocket | null = null;
let hubConfig: HubRelayConfig | null = null;
let hubReconnectAttempts = 0;
let hubReconnectTimer: ReturnType<typeof setTimeout> | null = null;
/**
 * S-shell-012 (finding ui-shell-012) — the network-recovery re-arm listener,
 * or null when no capped ladder is waiting for a connection to come back.
 * Held in module state (not a closure) so BOTH {@link closeHubRelayConnection}
 * and {@link __resetForTesting} can detach it: an `online` listener left on the
 * window would outlive the app instance that armed it and fire a dead module's
 * reconnect into the NEXT scope.
 */
let hubOnlineListener: (() => void) | null = null;

function setStatus(status: HubRelayStatus): void {
  hubConfig?.onStatusChange?.(status);
}

/**
 * S-shell-013 (finding ui-shell-013) — rate-limited drop diagnostics.
 *
 * Both drop paths at the parse boundary used to be silent: a `JSON.parse`
 * failure bare-returned ('malformed frame — ignore'), and `onPendingCommand`
 * ran inside an empty catch — so a hub-side protocol break or an app-side
 * consumer bug surfaced only as "commands stopped arriving", with nothing in
 * the console to convict. Each drop now warns, but ONCE PER CLASS PER
 * WINDOW: the socket stays open by design through a bad frame, so an
 * unthrottled voice would flood the console on every frame of a garbage
 * stream (or every frame a broken consumer rejects).
 *
 * METADATA ONLY, NEVER PAYLOAD. Frame bodies and delivered commands carry
 * user content (the "Alexa, play X" title is third-party text), and a
 * consumer's `Error.message` routinely interpolates them — so the warns
 * carry only typeof/length/count facts. `src/api/hubRelay.test.ts` pins
 * with canary strings that no payload content reaches the console.
 */
type DropDiagnosticClass = 'malformedFrame' | 'consumerThrow';

/** Minimum ms between two warnings of the same class. */
const DROP_DIAGNOSTIC_MIN_MS = 5_000;

/** Per-class wall time of the last emitted warning (0 ⇒ never; Date.now() ≫ window). */
const dropDiagnosticAt: Record<DropDiagnosticClass, number> = {
  malformedFrame: 0,
  consumerThrow: 0,
};

/**
 * Emit one rate-limited console.warn for a drop class. `metadata` must be
 * payload-free (typeof/length/count only — see the law on this block).
 */
function dropDiagnostic(cls: DropDiagnosticClass, detail: string, metadata: Record<string, unknown>): void {
  const now = Date.now();
  if (now - dropDiagnosticAt[cls] < DROP_DIAGNOSTIC_MIN_MS) return;
  dropDiagnosticAt[cls] = now;
  console.warn(
    `[phlix-ui] hubRelay: ${detail} (this class warns at most once per ${DROP_DIAGNOSTIC_MIN_MS}ms).`,
    metadata,
  );
}

/** Shape facts of a raw frame body — typeof/length/count only, never the content. */
function frameShape(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') return { typeof: 'string', length: value.length };
  if (value === null) return { typeof: 'null' };
  if (typeof value === 'object') return { typeof: 'object', keys: Object.keys(value as object).length };
  return { typeof: typeof value };
}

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

let custodyStarveListener: HubRelayCustodyStarveListener | null = null;
let custodyStarveAnnounced = false;

/** Install (or, with `null`, remove) the custody-starve consumer. */
export function setHubRelayCustodyStarveListener(listener: HubRelayCustodyStarveListener | null): void {
  custodyStarveListener = listener;
}

/** Is the relay starved by cookie custody (the token seam can never yield)? */
export function isHubRelayCustodyStarved(): boolean {
  return custodyStarveAnnounced;
}

/** Edge-fired: announces a starve condition exactly once, clears on recovery. */
function announceCustodyStarve(starved: boolean): void {
  if (starved === custodyStarveAnnounced) return;
  custodyStarveAnnounced = starved;
  if (starved) {
    console.error(
      '[phlix-ui] hubRelay: the hub relay is unavailable under cookie custody — the bearer ' +
        'subprotocol carrier can never exist while the session lives only in an HttpOnly ' +
        'cookie, so the token seam supplies nothing permanently and the :8804 socket stays ' +
        'closed. Follow-on (needs server + contracts work): a short-lived WS ticket mint.',
    );
  }
  custodyStarveListener?.(starved);
}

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
export function openHubRelayConnection(config: HubRelayConfig): void {
  // phlix-ui-shell-010 — validate the host-supplied base BEFORE anything else.
  // `buildHubRelayUrl` throws its typed error by design (phlix-ui-once-034 pins
  // that contract for direct callers), but a typo'd hubBaseUrl must not take
  // the app boot down: a bad config degrades to warn + skip — the module state
  // stays exactly as it was (a live session is never poisoned by a rejected
  // reopen, and nothing dials on a URL that cannot parse).
  if (config.hubBaseUrl !== undefined) {
    try {
      parseHubBaseUrl(config.hubBaseUrl);
    } catch (err) {
      console.warn(
        `[phlix-ui] hubRelay: hubBaseUrl ${JSON.stringify(config.hubBaseUrl)} is not a valid absolute URL ` +
          `(a scheme is required, e.g. 'https://hub.example.com') — relay disabled, app boot continues.`,
        err,
      );
      return;
    }
  }
  if (hubWs && hubConfig?.serverId === config.serverId) {
    if (hubConfig?.hubBaseUrl === config.hubBaseUrl) {
      // Same live socket serving the same (server, hub) — but the CALLER's
      // handles may be fresh closures (new tokenProvider / onPendingCommand
      // after a re-init). The message handler reads the module-level `hubConfig`
      // per frame, so adopting it here swaps them without a reconnect; the old
      // early-return kept the previous config's closures alive indefinitely.
      //
      // phlix-ui-shell-039 (finding ui-shell-049) — DIAL-TIME TOKEN IDENTITY LAW
      // for this arm. The swap is NOT total, and the gap is a property of the
      // carrier, not an oversight: the credential is fixed at dial time. A
      // browser presents `Sec-WebSocket-Protocol: bearer, <token>` once, in the
      // `new WebSocket` constructor (`connectHubRelaySocket` above), and a live
      // socket's subprotocol can never be re-set — so the hub keeps
      // authenticating THIS connection with the token the PREVIOUS config's
      // provider returned, even though `hubConfig.tokenProvider` now points at
      // a newer one. The adopted provider takes effect on the NEXT dial, not
      // this one; that is what the hub matched on at connect time
      // (`deliverToUser()` binds (user, server) at connect — see the module
      // header). Pinned by 'swaps handlers/tokenProvider on the existing socket
      // without reconnecting' in src/api/hubRelay.test.ts: the second token
      // reaches the wire only after a close hands the socket to the ladder.
      //
      // The exposure is bounded by the token's own lifetime. Relay tokens expire
      // (1h default — the reason `tokenProvider` is a provider and not a string,
      // {@link HubRelayConfig.tokenProvider}), so a rotated token leaves this
      // socket riding a credential that dies at the latest when the hub's expiry
      // sweeps it, and the close that follows re-reads the CURRENT provider. An
      // adopted config can therefore never outlive one expiry window on an
      // identity its own provider no longer holds.
      //
      // DEFERRED, not silent: reconnect-on-identity-change — comparing the new
      // provider's token against the one this socket dialed with and forcing the
      // teardown when they differ — is deliberately NOT implemented here. It
      // would first need the dial-time token kept in module state (it is read
      // into a local and dropped today), and a forced reconnect on every re-init
      // would drop a healthy delivery path to close a window hourly expiry
      // already closes. Left as a named follow-up with its cost, rather than an
      // undocumented side effect of adopting a config.
      hubConfig = config;
      return;
    }
    // hubBaseUrl changed → the open socket is bound to the old relay URL;
    // fall through to the teardown + rebuild below.
  }
  // A DIFFERENT server id means the app re-pointed at another server (native
  // clients switch servers at runtime). The old socket is bound to the old
  // server and its onmessage closure reads the module-level hubConfig — leaving
  // it open would deliver the new config's frames to the old socket and leak it.
  if (hubWs) {
    // Detach BEFORE closing: the old socket's close event would otherwise null
    // the NEW `hubWs` and arm a duplicate reconnect ladder (same trap as
    // `connectSyncPlaySocket`'s room-switch path).
    const stale = hubWs;
    stale.onclose = null;
    stale.onmessage = null;
    stale.onerror = null;
    stale.close();
    hubWs = null;
  }
  hubConfig = config;
  if (hubReconnectTimer !== null) {
    clearTimeout(hubReconnectTimer);
    hubReconnectTimer = null;
  }
  // phlix-ui-shell-001 — a CALLER-initiated open (this fall-through path; the
  // adopt path above returns early) restarts the attempt budget: the previous
  // session's dead ladder must not leave the new one with a truncated backoff.
  // The reconnect timer must NOT do this (see `connectHubRelaySocket`'s note);
  // only the entry point a human/token event drives.
  hubReconnectAttempts = 0;
  // S-shell-012: an explicit caller-initiated open supersedes any waiting
  // network-recovery hook — this dial IS the fresh session, so the listener
  // must not also fire a duplicate re-dial behind it.
  detachOnlineRearm();
  connectHubRelaySocket();
}

/**
 * Connect (or reconnect) the hub relay socket with the current token.
 *
 * Deliberately NOT the caller-initiated entry point — the reconnect timer must
 * not reset the backoff budget it is computed from (S283 lesson, same module
 * pattern as `connectSyncPlaySocket`).
 */
function connectHubRelaySocket(): void {
  if (!hubConfig) return;
  const token = hubConfig.tokenProvider();
  if (!token) {
    // S-ui-once-44 (phlix-ui-once-010): a null token is normal under bearer
    // custody (signed-out window — the quiet-close law stays); under cookie
    // custody it is STRUCTURAL starvation — announce it loud, once per
    // condition (re-invokes and reconnect wakes never repeat the voice).
    if (resolveTokenStoreMode(defaultTokenStore()) === 'cookie') {
      announceCustodyStarve(true);
    } else {
      announceCustodyStarve(false);
    }
    setStatus('closed');
    return;
  }
  // A token exists — dissolve any earlier custody announcement (edge-guarded:
  // a healthy bearer flow stays silent, zero listener traffic).
  announceCustodyStarve(false);
  const url = buildHubRelayUrl(hubConfig.hubBaseUrl, hubConfig.serverId);
  // S-once-043: refuse a plaintext FINAL URL before claiming a status or
  // constructing the socket — an ON `enforceSecureSockets` throws the shared
  // typed error naming the TLS path. The caller door propagates it (at boot,
  // createPhlixApp's shell-010 belt catches: warn + continue); a mid-session
  // flip lands in the reconnect rung's existing shell-001 try/catch, which
  // demotes to closed and stops — never an unhandled timer throw.
  assertSecureSocketUrl(url, 'hub relay :8804 dial');
  setStatus(hubReconnectAttempts > 0 ? 'reconnecting' : 'connecting');

  let socket: WebSocket;
  try {
    // The token travels in the `bearer, <token>` SUBPROTOCOL — the only carrier
    // a browser WebSocket can present (S237: query-string refused by design).
    socket = new WebSocket(url, ['bearer', token]);
  } catch {
    scheduleHubReconnect();
    return;
  }
  hubWs = socket;

  socket.onopen = () => {
    // A live socket ends any deaf episode: drop the recovery hook so a later
    // `online` can't dial a duplicate beside this one.
    detachOnlineRearm();
    hubReconnectAttempts = 0;
    setStatus('open');
  };

  socket.onmessage = (event: MessageEvent) => {
    if (!hubConfig) return;
    let raw: unknown;
    try {
      raw = JSON.parse(event.data as string);
    } catch {
      // S-shell-013: the drop keeps its silence-law shape (ignore, stay open)
      // but gets a voice — rate-limited, metadata only (typeof/length of the
      // body, never its content).
      dropDiagnostic('malformedFrame', 'dropped a relay frame that failed JSON.parse', {
        data: frameShape(event.data),
      });
      return; // malformed frame — ignore
    }
    const command = parsePendingCommandFrame(raw);
    if (!command) return;
    try {
      hubConfig.onPendingCommand(command);
    } catch (err) {
      // A throwing consumer must not kill the socket's message handler; the
      // hub keeps the connection either way. S-shell-013: the swallowed throw
      // gets a voice — the error's NAME only (a consumer's `message` routinely
      // interpolates the command's user content), plus the payload-free shape
      // of the command being delivered when it blew.
      dropDiagnostic('consumerThrow', 'onPendingCommand consumer threw on a delivered command', {
        error: err instanceof Error ? { name: err.name } : { typeof: typeof err },
        command: frameShape(command),
      });
    }
  };

  socket.onclose = () => {
    // Closure-identity guard (house pattern, cf. `handleWsClose` in syncplay.ts):
    // a close delivered by a socket we already replaced must not clobber the
    // current one or double-arm the ladder. Tests fire this handler with no event
    // arg, so identity comes from the captured `socket`, not `event.target`.
    if (hubWs !== socket) return;
    hubWs = null;
    scheduleHubReconnect();
  };

  socket.onerror = () => {
    // `onclose` follows `onerror` for a failed socket; the ladder lives there.
  };
}

/**
 * S-shell-012 (finding ui-shell-012) — resume a capped (deaf) ladder on network
 * recovery.
 *
 * When {@link scheduleHubReconnect} exhausts the 5-attempt cap it used to drop
 * the socket into `closed` and stop every timer — so a network drop that later
 * recovered never re-armed the ladder; only a token rotation (the
 * `createPhlixApp` token watcher) could wake it. This seam listens for the
 * browser's `online` signal (the connection-recovery event) and, on it, starts a
 * GENUINE fresh session: `hubReconnectAttempts` is already 0 from the give-up
 * branch, so the dial runs the full backoff ladder again from attempt 1.
 *
 * The cap is NOT disabled — recovery RESETS the budget, it does not remove it.
 * A second full 5-attempt failure caps again and re-arms the listener.
 *
 * The listener detaches itself on the first fire AND on every teardown path
 * ({@link closeHubRelayConnection}, {@link __resetForTesting}) so it can never
 * leak across app instances. A windowless (SSR) host gets a no-op arm — the
 * token-rotation re-open law still applies there.
 */
function armOnlineRearm(): void {
  if (hubOnlineListener !== null) return; // already waiting
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  const listener = () => {
    detachOnlineRearm();
    // Only re-dial if the caller hasn't since torn the session down or brought
    // a socket back by another route (token rotation, explicit re-open).
    if (!hubConfig || hubWs !== null) return;
    // S-shell-012 r1 (M3): same shell-001 posture as the timer rung's catch —
    // the `online` event is a bare async context, so a throwing dial (the
    // tokenProvider reading storage that just died, or a mid-session plaintext
    // flip tripping `assertSecureSocketUrl`) must not escape unhandled. Warn
    // loudly and demote to closed. Unlike the timer rung, the hook then
    // RE-ARMS: this rung is the ladder's only wake signal, and stopping here
    // would re-create the permanently-deaf 'closed' the seat exists to remove.
    // Re-arm only — no retry inside THIS event, so a persistently-throwing
    // provider cannot spin the listener on a single `online` dispatch.
    try {
      connectHubRelaySocket();
    } catch (err) {
      console.warn(
        '[phlix-ui] hub relay online-rearm dial threw — status demoted to closed; the hook re-arms for the next online event.',
        err,
      );
      hubReconnectAttempts = 0;
      setStatus('closed');
      // Re-arm only from the genuinely deaf state: the status write above can
      // re-enter the host, and an explicit close (or re-open) from inside it
      // owns the hook's life — do not resurrect a listener it just retired.
      if (hubConfig && hubWs === null) armOnlineRearm();
    }
  };
  hubOnlineListener = listener;
  window.addEventListener('online', listener);
}

/** Remove the network-recovery listener if one is armed (idempotent). */
function detachOnlineRearm(): void {
  if (hubOnlineListener === null) return;
  if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
    window.removeEventListener('online', hubOnlineListener);
  }
  hubOnlineListener = null;
}

function scheduleHubReconnect(): void {
  if (!hubConfig || hubWs !== null) return;
  if (hubReconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
    setStatus('closed');
    hubReconnectAttempts = 0;
    // S-shell-012 (finding ui-shell-012): the cap is a PAUSE, not a full stop.
    // A browser network-recovery `online` event resumes the ladder from a fresh
    // session, so 'closed' no longer means permanently deaf until a token
    // rotation. The budget is RESET on re-arm (attempt 1 with its backoff), the
    // cap still exists — see `armOnlineRearm`.
    armOnlineRearm();
    return;
  }
  const delay = RECONNECT_BASE_DELAY_MS * 2 ** hubReconnectAttempts;
  hubReconnectAttempts++;
  setStatus('reconnecting');
  hubReconnectTimer = setTimeout(() => {
    hubReconnectTimer = null;
    // phlix-ui-shell-001 — the timer callback is a bare async context: a throw
    // here (e.g. a tokenProvider reading storage that just died) surfaced as an
    // unhandled error and left the status stuck at 'reconnecting' forever with
    // a dead ladder behind it. Demote loudly and STOP; the caller-initiated
    // re-open law above re-arms on the next real token event.
    try {
      connectHubRelaySocket();
    } catch (err) {
      console.warn('[phlix-ui] hub relay reconnect attempt threw — status demoted to closed.', err);
      hubReconnectAttempts = 0;
      setStatus('closed');
    }
  }, delay);
}

/**
 * Close the hub relay socket and stop the reconnect ladder.
 *
 * S-shell-012: this is the app-teardown path (`createPhlixApp`'s unmount and
 * its token→null watcher both call it), so it also detaches any armed network-
 * recovery `online` listener — an explicit close means the caller owns the
 * socket's life and no background event may re-dial it (and the listener must
 * never leak past this app instance into the next).
 */
export function closeHubRelayConnection(): void {
  detachOnlineRearm();
  if (hubReconnectTimer !== null) {
    clearTimeout(hubReconnectTimer);
    hubReconnectTimer = null;
  }
  if (hubWs) {
    hubWs.onclose = null;
    hubWs.close();
    hubWs = null;
  }
  hubReconnectAttempts = 0;
  // S-ui-once-44: an explicit close ends the starve episode — a later open is
  // a fresh condition (edge-guarded; bearer hosts see no extra traffic).
  announceCustodyStarve(false);
  // phlix-ui-shell-017 — capture the config, drop state, THEN notify: the old
  // order set hubConfig=null before setStatus('closed'), and setStatus reads
  // hubConfig — so the host's onStatusChange NEVER fired on an explicit close.
  // The notification is a direct call (not setStatus) so a re-entrant open from
  // inside the host callback can't be clobbered by a late state write.
  const captured = hubConfig;
  hubConfig = null;
  captured?.onStatusChange?.('closed');
}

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
export function __resetForTesting(): void {
  // S-shell-012: drain any armed network-recovery listener too — a window
  // `online` hook is library-global state and would otherwise fire a dead
  // scope's reconnect into the next test's module.
  detachOnlineRearm();
  if (hubReconnectTimer !== null) {
    clearTimeout(hubReconnectTimer);
    hubReconnectTimer = null;
  }
  if (hubWs) {
    hubWs.onopen = null;
    hubWs.onclose = null;
    hubWs.onmessage = null;
    hubWs.onerror = null;
    hubWs.close();
    hubWs = null;
  }
  hubReconnectAttempts = 0;
  custodyStarveListener = null;
  custodyStarveAnnounced = false;
  // S-shell-013: the drop-diagnostic rate-limit windows drain too, so the
  // next scope answers as a fresh import (first drop of each class warns).
  // Production close() deliberately does NOT touch them — the console budget
  // is global across reconnects by design.
  dropDiagnosticAt.malformedFrame = 0;
  dropDiagnosticAt.consumerThrow = 0;
  hubConfig = null;
}

/** The open socket, or null. Exported for the app's status UI / tests. */
export function getHubRelaySocket(): WebSocket | null {
  return hubWs;
}