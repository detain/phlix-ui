/**
 * S264 — the WebSocket half of `src/api/syncplay.ts`.
 *
 * The REST half is proved in `syncplay.routes.test.ts` against the S276 fake
 * server. Everything from `getWsToken()` down was the remaining hole: 13 of the
 * module's 39 functions had never been entered, including the whole reconnect
 * ladder and every `SyncPlayClient` callback.
 *
 * These tests drive the REAL `@phlix/syncplay` `SyncPlayClient` — no
 * `vi.mock('@phlix/syncplay')` — so an inbound frame really is decoded and
 * dispatched by the shipped protocol implementation. Only the socket itself is
 * faked, because jsdom would otherwise dial `:8097` for real.
 *
 * ⚠ This module holds its connection in MODULE-LEVEL singletons
 * (`syncPlayWs`, `syncPlayRoomId`, `syncPlayReconnectAttempts`,
 * `syncPlayClient`, `messageHandler`, `syncPlayMemberId`, `syncPlayMemberName`).
 * They survive between tests in the same file, so every test tears down with
 * `closeSyncPlayConnection()` and re-establishes what it needs. A test that
 * relies on leftover state from its predecessor is order-dependent and will lie
 * under `--sequence.shuffle`.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
    openSyncPlayConnection,
    closeSyncPlayConnection,
    sendSyncPlayStateUpdate,
    sendSyncPlayCommand,
    getSyncPlayApi,
    setSyncPlayLogger,
    addSyncPlayWireErrorListener,
    getSyncPlayWireErrorListenerCount,
    getSyncPlayParseErrorCount,
    setSyncPlayCustodyStarveListener,
    isSyncPlayCustodyStarved,
} from './syncplay';
import { ACCESS_TOKEN_KEY, CookieTokenStore } from './tokenStore';
import { setDefaultTokenStore } from './client';
import { sha256Hex } from '../utils/syncplaySha256';
import type { SyncPlayStateUpdate } from '../types/syncplay';

const ROOM = 'sp_abc123';

// ── the fake socket ───────────────────────────────────────────────────────────

/**
 * RFC 6455 §1.9 `token` production — the alphabet WHATWG requires of every
 * `protocols` entry. The constructor (§3.1 step 9, verified against Chrome 153
 * and undici) throws `SyntaxError` when any entry is the empty string, a
 * duplicate, or contains a character outside this set (separators like `/`,
 * `=` and whitespace). The fake enforces the same law, so an illegal carrier
 * offer cannot dial silently here the way it explodes in a real browser.
 */
const WS_PROTOCOL_TOKEN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

/** Throw the DOMException-shaped `SyntaxError` the platform throws. */
function assertLegalProtocolOffer(protocols: string | string[] | undefined): void {
    if (protocols === undefined) return; // WebIDL: omitted argument, no offer.
    const values = typeof protocols === 'string' ? [protocols] : protocols;
    for (const value of values) {
        if (!WS_PROTOCOL_TOKEN.test(value)) {
            throw new DOMException(
                `FakeWebSocket: protocol entry ${JSON.stringify(value)} is not an RFC 6455 token ` +
                `(empty string or character outside tchar) — the platform throws SyntaxError here.`,
                'SyntaxError',
            );
        }
    }
    if (new Set(values).size !== values.length) {
        throw new DOMException('FakeWebSocket: duplicated protocol entry.', 'SyntaxError');
    }
}

/**
 * A WebSocket that connects to nothing but records everything, and lets a test
 * fire `onopen` / `onmessage` / `onclose` / `onerror` deliberately. jsdom's own
 * WebSocket would attempt a real TCP connection to `:8097`.
 */
class FakeWebSocket {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSING = 2;
    static readonly CLOSED = 3;

    /** Every socket ever constructed in the current test. */
    static instances: FakeWebSocket[] = [];

    readyState: number = FakeWebSocket.OPEN;
    onopen: (() => void) | null = null;
    onmessage: ((e: MessageEvent) => void) | null = null;
    onclose: (() => void) | null = null;
    onerror: ((e: unknown) => void) | null = null;
    readonly sent: string[] = [];
    closeCalls = 0;

    constructor(readonly url: string, readonly protocols?: string | string[]) {
        // Validate BEFORE recording: a refused construction leaves no instance
        // for `socket()` to find. That is the class-level shield — a regression
        // to the throwing `['bearer','']` offer turns every dial pin red (with
        // the module's try/catch in place the throw is otherwise swallowed into
        // the ladder and the test would silently see zero sockets).
        assertLegalProtocolOffer(protocols);
        FakeWebSocket.instances.push(this);
    }

    send(data: string): void {
        this.sent.push(data);
    }

    close(): void {
        this.closeCalls++;
        this.readyState = FakeWebSocket.CLOSED;
    }

    /** Deliver one server frame as the module's `onmessage` would see it. */
    deliver(payload: unknown): void {
        this.onmessage?.({ data: JSON.stringify(payload) } as MessageEvent);
    }

    /** Deliver a raw (possibly malformed) body. */
    deliverRaw(data: string): void {
        this.onmessage?.({ data } as MessageEvent);
    }
}

/** The most recently constructed socket. */
function socket(): FakeWebSocket {
    const s = FakeWebSocket.instances.at(-1);
    if (!s) {
        throw new Error(
            'no socket was constructed — either the dial never opened one, or the ' +
            'protocols offer was illegal and FakeWebSocket\'s WHATWG shield refused ' +
            'it (the module then routes the failure to its reconnect ladder)',
        );
    }
    return s;
}

/** Parsed frames the client pushed through the transport sink. */
function sentTypes(s: FakeWebSocket): string[] {
    return s.sent.map((raw) => (JSON.parse(raw) as { type: string }).type);
}

/**
 * The server's join-acknowledgement for `groupId` — the `syncplay_group_state`
 * frame that makes the client GROUPED (era @phlix/syncplay v0.1.8, LW-044 /
 * SPEC §4 Grouped-delivery law).
 *
 * Since the 0.1.8 review wave this seed is a REQUIREMENT for inbound command
 * and state-report fixtures, not decoration: play/pause/seek/sync fan-out
 * received while ungrouped is refused whole (`onFrameDropped('malformed')`)
 * because it is unattributable post-leave in-flight delivery. Every honest
 * production timeline passes through this frame anyway — the `:8097` server
 * answers `syncplay_group_join` with exactly this state, and even in v0.1.7
 * every OUTBOUND sender (`sendPlay`/`sendPause`/`sendSeek`/`reportPosition`)
 * was guarded on the `handleGroupState()` fold. A fixture that skips it models
 * a sequence the server never produces and, at 0.1.8, measures refusal instead
 * of the law it names.
 */
function groupJoinAck(groupId: string, memberId: string, memberName = 'Me'): unknown {
    return {
        type: 'syncplay_group_state',
        group: {
            group_id: groupId,
            group_name: 'Movie Night',
            members: [{ id: memberId, name: memberName, joined_at: 1_700_000_000 }],
            member_count: 1,
            host_id: memberId,
            playback_position: 0,
        },
    };
}

/** A logger-shaped recorder (R12-07): `vi.fn` with the SyncPlayLogger arm type. */
const makeRecorder = () => vi.fn((..._args: unknown[]) => {});
type Recorder = ReturnType<typeof makeRecorder>;
let logSpy: Recorder;
let warnSpy: Recorder;
let errorSpy: Recorder;

/**
 * S-player-046 — the wire-error registration harness.
 *
 * `addSyncPlayWireErrorListener` hands back the disposer that removes exactly
 * its own registration (the refcounted-set law under test). Every registration
 * made through this helper is auto-disposed by the global `afterEach`, and the
 * count assertion there fails the run if a test disposed early and registered
 * again — so no test can leave a refusal voice mounted for the next one, which
 * the old `setSyncPlayWireErrorListener(null)` teardown did with a single
 * assignment. Returns the spy so a test can assert on its calls, plus the
 * `dispose` handle for the tests that specifically pin disposal.
 */
/** A registered wire-error spy: the vitest mock plus its one-shot disposer. */
type WireErrorSpy = ReturnType<typeof vi.fn<(code: string, message: string) => void>> & {
    dispose: () => void;
};
const wireErrorDisposers: Array<() => void> = [];
function wireError(): WireErrorSpy {
    // Typed `vi.fn<Fn>` (not bare `vi.fn()`): the generic form is what gives
    // `spy.mock.calls` a signature, which the UNKNOWN-sentinel arm below reads.
    const spy = vi.fn<(code: string, message: string) => void>();
    const release = addSyncPlayWireErrorListener(spy);
    let released = false;
    const dispose = () => {
        if (released) return;
        released = true;
        release();
        const at = wireErrorDisposers.indexOf(dispose);
        if (at !== -1) wireErrorDisposers.splice(at, 1);
    };
    wireErrorDisposers.push(dispose);
    return Object.assign(spy, { dispose });
}

beforeEach(() => {
    FakeWebSocket.instances = [];
    globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;
    localStorage.clear();
    // R12-07: lifecycle lines now flow through the injectable logger (default
    // silent) — record them here instead of spying on the host console.
    logSpy = makeRecorder();
    warnSpy = makeRecorder();
    errorSpy = makeRecorder();
    setSyncPlayLogger({ log: logSpy, warn: warnSpy, error: errorSpy });
});

afterEach(() => {
    // Reset the module-level singletons so the next test starts disconnected.
    closeSyncPlayConnection();
    setSyncPlayLogger(null);
    // M-UI-12: the wire-error listener is the same class of module-level state
    // (file header) — a leaked listener would toast from a dead scope in the
    // next test. S-player-046 (finding phlix-ui-player-060): the slot is a
    // refcounted SET now, so `setX(null)` can no longer clear it — every
    // registration is disposed through the handle `wireError()` gave back, and
    // the count assertion below is the leak detector that the old single-slot
    // overwrite used to hide (a test that forgot to dispose simply had its
    // listener replaced by the next test's install and looked clean).
    while (wireErrorDisposers.length > 0) wireErrorDisposers.pop()!();
    expect(getSyncPlayWireErrorListenerCount(), 'a test leaked a wire-error listener').toBe(0);
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
});

// ── carrier law (shared prose for the two describes below) ───────────────────
//
// Estate policy WEBSOCKET_URL_QUERY_REFUSED, implemented by phlix-server
// 424c14d0 on :8097: the JWT rides the TWO-ENTRY bearer subprotocol
// `['bearer', <jwt>]` — never the query string. Same vocabulary as the hub
// relay (`hubRelay.ts:233`, tests pinned in `hubRelay.test.ts`). The server
// answers an offer with `Sec-WebSocket-Protocol: bearer` (marker only), which
// is what lets a browser socket offer subprotocols without failing 1006.
// Signed out there is NO offer at all — `undefined`, not `['bearer','']`,
// because the WHATWG constructor throws SyntaxError on an empty entry (§3.1
// step 9). Server consequence either way matches the legacy empty `?token=`:
// no offer → no echo → secret-configured rejects pre-101, dev anonymous dials
// through.

describe('WebSocket constructor refusal — routed into the reconnect ladder', () => {
    // Rework guard: pre-fix, the signed-out `['bearer','']` offer threw out of
    // the unguarded constructor — breaking the join for every signed-out user
    // and, when re-dialled from the ladder's setTimeout, killing the whole
    // reconnect chain with no onclose ever armed. Two halves pin that shut.
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('the signed-out dial is CONSTRUCTABLE — zero throw, single socket, no ladder churn', () => {
        localStorage.clear();
        expect(() => openSyncPlayConnection(ROOM)).not.toThrow();
        expect(FakeWebSocket.instances).toHaveLength(1);
        expect(socket().protocols).toBeUndefined();
        expect(errorSpy).not.toHaveBeenCalled();
        // The dial behaves like any other: onclose still arms the ladder.
        socket().onclose?.();
        expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('reconnecting in 1000ms'));
    });

    it('a corrupt token outside the RFC 6455 token production: ctor throws, catch arms the ladder', () => {
        // Space and `/` are RFC 2616 separators — a real browser rejects this
        // offer synchronously, before any socket exists. The module must absorb
        // that and reconnect anyway, never let the throw escape the join call.
        localStorage.setItem(ACCESS_TOKEN_KEY, 'bad token/with separators');
        expect(() => openSyncPlayConnection(ROOM)).not.toThrow();
        expect(FakeWebSocket.instances).toHaveLength(0); // the shield refused the offer…
        expect(errorSpy).toHaveBeenCalledWith(
            '[SyncPlay] WebSocket constructor refused the handshake',
            expect.anything(),
        );
        // …and the refusal entered the same close-driven path: first rung armed.
        expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('reconnecting in 1000ms'));

        vi.advanceTimersByTime(1000);
        // The retry re-reads the same corrupt token and is refused again — the
        // SECOND escape from inside the timer callback (the pre-fix crash
        // vector) is caught too, arming the next rung instead of dying silent.
        expect(FakeWebSocket.instances).toHaveLength(0);
        expect(errorSpy).toHaveBeenCalledTimes(2);
    });

    it('refusal ladder gives up at the cap without leaking a throw', () => {
        localStorage.setItem(ACCESS_TOKEN_KEY, 'corrupt token');
        openSyncPlayConnection(ROOM);
        // 1 caller dial + MAX_RECONNECT_ATTEMPTS (5) ladder rungs all refuse;
        // the 6th entry into handleWsClose hits the cap and takes the give-up
        // branch (state cleared) instead of scheduling another rung.
        vi.advanceTimersByTime(60_000);
        expect(errorSpy).toHaveBeenCalledTimes(6);
        // Budget/room reset by the give-up branch: a further timer advance
        // must not produce more dials.
        const before = errorSpy.mock.calls.length;
        vi.advanceTimersByTime(120_000);
        expect(errorSpy).toHaveBeenCalledTimes(before);
    });

    it('duplicate protocol entries are illegal too (shield self-test, WHATWG §3.1 step 9)', () => {
        // Browsers throw a DOMException whose NAME is "SyntaxError" (it is not
        // an instanceof the SyntaxError class — the discriminator is `.name`),
        // so the shield matches that shape and the assertions check that shape.
        const nameOfThrow = (fn: () => unknown): string => {
            try {
                fn();
                return 'no-throw';
            } catch (e) {
                return (e as { name?: string })?.name ?? 'anonymous-throw';
            }
        };
        expect(nameOfThrow(() => new FakeWebSocket('ws://x', ['bearer', 'bearer']))).toBe('SyntaxError'); // duplicate
        expect(nameOfThrow(() => new FakeWebSocket('ws://x', ['bearer', '']))).toBe('SyntaxError'); // empty entry
        expect(nameOfThrow(() => new FakeWebSocket('ws://x', ['bearer', 'a b']))).toBe('SyntaxError'); // space (separator)
        expect(nameOfThrow(() => new FakeWebSocket('ws://x', ['bearer', 'a/b']))).toBe('SyntaxError'); // slash (separator)
        expect(nameOfThrow(() => new FakeWebSocket('ws://x', undefined))).toBe('no-throw'); // omitted ≡ absent offer
        expect(nameOfThrow(() => new FakeWebSocket('ws://x', ['bearer', 'jwt.abc-1_2']))).toBe('no-throw'); // real JWT shape
    });
});

describe('openSyncPlayConnection — the WebSocket url and bearer carrier', () => {
    it('dials :8097 with the room, token-free url, bearer-carried token', () => {
        // Fixture is a REAL-JWT-shaped token: base64url segments (`-`, `_`) and
        // dots — every character inside the RFC 6455 token production the
        // subprotocol requires. An earlier fixture used `/` and `+`, which no
        // JWT ever contains and which the WHATWG constructor throws on; the
        // shield at the top of this file now enforces that law for real.
        const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1MSJ9.sig-4_2xQr';
        localStorage.setItem(ACCESS_TOKEN_KEY, jwt);
        openSyncPlayConnection(ROOM);

        const url = new URL(socket().url);
        expect(url.port).toBe('8097');
        expect(url.hostname).toBe(window.location.hostname);
        // Credential-free URL: no `token` param anywhere (server log-hygiene
        // rationale — query carriers leak into access/proxy logs).
        expect(socket().url).not.toContain('token');
        expect(url.searchParams.get('token')).toBeNull();
        // `room` stays: NON-credential query param, kept for byte-compatible
        // dial shape; the room itself is negotiated by the GROUP_JOIN frame.
        expect(url.searchParams.get('room')).toBe(ROOM);
        // The JWT rides the subprotocol instead — raw, unencoded (it never
        // crosses url-encoding again; percent-encoding was a query-carrier need).
        expect(socket().protocols).toEqual(['bearer', jwt]);
    });

    it('carrier shape is TWO-ENTRY ["bearer", jwt] — never the dotted single entry', () => {
        localStorage.setItem(ACCESS_TOKEN_KEY, 'jwt.abc.def');
        openSyncPlayConnection(ROOM);
        expect(socket().protocols).toEqual(['bearer', 'jwt.abc.def']);
        expect(socket().protocols).toHaveLength(2);
        expect((socket().protocols as string[])[0]).toBe('bearer');
    });

    it('offers NO protocols argument at all when no credential is stored — never the throwing ["bearer",""]', () => {
        openSyncPlayConnection(ROOM);
        expect(socket().url).not.toContain('token=');
        // The signed-out dial must be CONSTRUCTABLE. WHATWG §3.1 step 9 throws
        // SyntaxError on an empty protocol entry — the old `['bearer','']`
        // offer never reached the wire in any browser. FakeWebSocket enforces
        // that, so simply reaching `socket()` proves the offer was legal; the
        // recorded value proves it was absent (WebIDL: `undefined` second arg
        // is identical to omitting the argument).
        expect(socket().protocols).toBeUndefined();
        // Kept pins: the absent credential never materialises as the literal
        // string "null", nor as the retired empty-entry shape.
        expect(socket().protocols).not.toEqual(['bearer', 'null']);
        expect(socket().protocols).not.toEqual(['bearer', '']);
    });

    it('encodes a room id containing url-significant characters', () => {
        openSyncPlayConnection('a b&c=d');
        const url = new URL(socket().url);
        expect(url.searchParams.get('room')).toBe('a b&c=d');
    });

    it('uses ws: on an http page (the jsdom default origin)', () => {
        openSyncPlayConnection(ROOM);
        expect(window.location.protocol).toBe('http:');
        expect(socket().url.startsWith('ws://')).toBe(true);
    });

    it('dials with NO protocols argument when the token store throws', () => {
        // `getWsToken()` wraps the read in try/catch precisely because a
        // Storage access can throw (Safari private mode, disabled cookies).
        const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('SecurityError: storage disabled');
        });
        openSyncPlayConnection(ROOM);
        expect(getItem).toHaveBeenCalled();
        expect(socket().url).not.toContain('token');
        // A failed read is the signed-out case: dial anonymous, offer nothing.
        expect(socket().protocols).toBeUndefined();
    });

    it('offers NO protocols under COOKIE custody even with stale localStorage residue — the dial honors the BOOT store (CP-015, COOKIE-DESIGN §4.3)', () => {
        // The three pins above prove the carrier law for the localStorage boot
        // and its failure modes; none of them boots a COOKIE store, so the
        // §4.3(6) config-time mode flip over the WS dial was held only by
        // construction (`getWsToken()` reads `defaultTokenStore()`, and
        // `CookieTokenStore.getAccessToken()` is a literal `return null` —
        // tokenStore.ts `CookieTokenStore` header: "Reads return null, writes
        // are no-ops"). w31L3 convicts the MODE: a cookie-custody boot must
        // present no subprotocol on :8097, and legacy `localStorage` residue
        // (the pre-flip session the transition note says stays behind until
        // hygiene clears it) must never leak back into the offer — the dial's
        // only credential read is the boot store, never storage directly.
        // Regression classes this row is the sole pin of: a `getWsToken()`
        // reverting to `localStorage.getItem(ACCESS_TOKEN_KEY)` (pre-seam
        // shape) dials green for the signed-out row (empty storage there) and
        // the throwing-store row (mocked `getItem` still throws) yet offers
        // `['bearer', <stale>]` here.
        localStorage.setItem(ACCESS_TOKEN_KEY, 'stale.pre-custody-flip.jwt');
        setDefaultTokenStore(new CookieTokenStore());
        // S-ui-once-44 (phlix-ui-once-010): the same structural starve that
        // makes the offer empty must now be announced — one loud console.error
        // per condition, visible predicate true. The anonymous dial itself is
        // unchanged (dev no-secret law): the socket still exists, credential-
        // free.
        const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        try {
            openSyncPlayConnection(ROOM);
            expect(socket().url).not.toContain('token');
            // WebIDL: `undefined` second argument ≡ omitted — no
            // `Sec-WebSocket-Protocol` header reaches the hub-less :8097 dial.
            expect(socket().protocols).toBeUndefined();
            expect(socket().protocols).not.toEqual(['bearer', 'stale.pre-custody-flip.jwt']);
            expect(errSpy).toHaveBeenCalledTimes(1);
            expect(String(errSpy.mock.calls[0][0])).toContain('unavailable under cookie custody');
            expect(isSyncPlayCustodyStarved()).toBe(true);
        } finally {
            errSpy.mockRestore();
            // Boot registration is module state (client.ts header): hand the
            // file's remaining tests back the default localStorage store.
            setDefaultTokenStore(null);
        }
    });
});

// ── connection lifecycle ──────────────────────────────────────────────────────

describe('openSyncPlayConnection — lifecycle', () => {
    it('is idempotent for the SAME room — one socket, not two', () => {
        openSyncPlayConnection(ROOM);
        openSyncPlayConnection(ROOM);
        expect(FakeWebSocket.instances).toHaveLength(1);
    });

    it('closes the old socket and opens a new one for a DIFFERENT room', () => {
        openSyncPlayConnection(ROOM);
        const first = socket();
        openSyncPlayConnection('sp_other');

        expect(first.closeCalls).toBe(1);
        expect(FakeWebSocket.instances).toHaveLength(2);
        expect(new URL(socket().url).searchParams.get('room')).toBe('sp_other');
    });

    it('joins the group over the socket once it opens', () => {
        openSyncPlayConnection(ROOM);
        expect(sentTypes(socket())).toEqual([]); // nothing before onopen

        socket().onopen?.();
        // S-sp-014 (phlix-syncplay-014): the open now arms the library's ping
        // loop, whose FIRST round runs synchronously — so the join is still
        // the leading frame (the arm site follows the join, and the join must
        // stay first: the server has no group to answer a ping about yet) and
        // a `syncplay_time_ping` rides immediately behind it. The old pin
        // `['syncplay_group_join']` predates the loop and is flipped here by
        // design, not by accident.
        expect(sentTypes(socket())).toEqual(['syncplay_group_join', 'syncplay_time_ping']);
        const frame = JSON.parse(socket().sent[0]!) as { group_id: string; member_id: string };
        expect(frame.group_id).toBe(ROOM);
        expect(frame.member_id).toBeTruthy();
    });

    // ── S-sp-014 (finding phlix-syncplay-014): the §5 ping loop ──────────────
    //
    // The library ships the pacing law (`startPinger`, SPEC §10.1
    // single-flight, §10.2 first-round-now); this module's half is to DRIVE
    // it on the right edges: armed at every `onopen` (first dial AND every
    // reconnect rung — one arm site, never two), stopped wherever the live
    // client dies. These pins hold the recipe; the cadence law itself is the
    // library's suite to prove.
    describe('ping loop (S-sp-014)', () => {
        it('the open-time ping carries a client_time on the same epoch as the join', () => {
            openSyncPlayConnection(ROOM);
            socket().onopen?.();
            const ping = JSON.parse(socket().sent[1]!) as { type: string; client_time?: number };
            expect(ping.type).toBe('syncplay_time_ping');
            expect(ping.client_time).toBeTypeOf('number');
            expect(Number.isInteger(ping.client_time)).toBe(true);
        });

        it('the loop re-pings on the library cadence while the socket lives', () => {
            vi.useFakeTimers();
            openSyncPlayConnection(ROOM);
            socket().onopen?.();
            expect(sentTypes(socket())).toEqual(['syncplay_group_join', 'syncplay_time_ping']);

            // PING_INTERVAL_MS (30 s): the next round goes out on the tick,
            // and one round only — the §10.1 single-flight law is the
            // library's, and the sink guard means an unanswered ping cannot
            // stack here either.
            socket().sent.length = 0;
            vi.advanceTimersByTime(30_000);
            expect(sentTypes(socket())).toEqual(['syncplay_time_ping']);
            socket().sent.length = 0;
            vi.advanceTimersByTime(30_000);
            expect(sentTypes(socket())).toEqual(['syncplay_time_ping']);
        });

        it('a reconnect rung re-arms: the ladder socket pings on its own open', () => {
            vi.useFakeTimers();
            openSyncPlayConnection(ROOM);
            socket().onopen?.();
            const first = socket();
            first.onclose?.(); // handleWsClose stops the loop…
            first.sent.length = 0;
            vi.advanceTimersByTime(60_000); // …so a dead rung stays silent
            expect(sentTypes(first)).toEqual([]);

            const reconnected = socket();
            expect(reconnected).not.toBe(first);
            reconnected.onopen?.(); // post-reconnect arm, same site as the first
            expect(sentTypes(reconnected)).toEqual(['syncplay_group_join', 'syncplay_time_ping']);
        });

        it('an explicit leave stops the loop — no ping ticks after close', () => {
            vi.useFakeTimers();
            openSyncPlayConnection(ROOM);
            socket().onopen?.();
            const s = socket();
            closeSyncPlayConnection();
            s.sent.length = 0;

            vi.advanceTimersByTime(120_000);
            expect(s.sent).toEqual([]); // handle cancelled, not merely inert
        });

        it('a room switch stops the old loop: the retired socket never pings again', () => {
            vi.useFakeTimers();
            openSyncPlayConnection(ROOM);
            const old = socket();
            old.onopen?.();
            openSyncPlayConnection('sp_other'); // retires the old socket, handlers detached
            old.sent.length = 0;

            vi.advanceTimersByTime(120_000);
            expect(old.sent).toEqual([]); // the retired client's loop went with it
        });
    });

    it('uses the supplied member id and name on the join frame', () => {
        openSyncPlayConnection(ROOM, undefined, 'member-7', 'Alice');
        socket().onopen?.();
        const frame = JSON.parse(socket().sent[0]!) as { member_id: string; member_name?: string };
        expect(frame.member_id).toBe('member-7');
        expect(frame.member_name).toBe('Alice');
    });

    // ── M-UI-14: the group gate credential on the wire ───────────────────────
    //
    // SPEC §4 makes `password_hash` the `GROUP_JOIN` arm for locked groups.
    // These pins are the WS half of the modal cure: what the caller hands
    // `openSyncPlayConnection` must ride the frame, survive the ladder, and
    // die at the door — while an unlocked join must not grow the key at all
    // (the server's gate parser reads `""` as a set-but-wrong gate).
    describe('password_hash on GROUP_JOIN (M-UI-14)', () => {
        const DIGEST = sha256Hex('hunter2');

        it('carries the supplied digest on the join frame', () => {
            openSyncPlayConnection(ROOM, undefined, undefined, undefined, DIGEST);
            socket().onopen?.();
            const frame = JSON.parse(socket().sent[0]!) as { type: string; password_hash?: string };
            expect(frame.type).toBe('syncplay_group_join');
            expect(frame.password_hash).toBe(DIGEST);
            // The plaintext never exists in this layer — the digest is all it was
            // ever given, so there is nothing here that COULD leak it:
            expect(socket().sent.some((raw) => raw.includes('hunter2'))).toBe(false);
        });

        it('omits the key entirely when no credential is supplied', () => {
            openSyncPlayConnection(ROOM);
            socket().onopen?.();
            const frame = JSON.parse(socket().sent[0]!) as Record<string, unknown>;
            expect('password_hash' in frame).toBe(false);
        });

        it('the reconnect rung re-uses the stored digest — the caller is not there to retype it', () => {
            vi.useFakeTimers();
            openSyncPlayConnection(ROOM, undefined, undefined, undefined, DIGEST);
            socket().onopen?.();
            socket().onclose?.();
            vi.advanceTimersByTime(1000); // rung one

            socket().onopen?.(); // the ladder's fresh socket still needs to come up
            const rejoin = JSON.parse(socket().sent[0]!) as { type: string; password_hash?: string };
            expect(rejoin.type).toBe('syncplay_group_join');
            expect(rejoin.password_hash).toBe(DIGEST);
        });

        it('closeSyncPlayConnection CLEARS the credential — a later uncredentialed dial carries none', () => {
            openSyncPlayConnection(ROOM, undefined, undefined, undefined, DIGEST);
            socket().onopen?.();
            closeSyncPlayConnection();

            openSyncPlayConnection(ROOM);
            socket().onopen?.();
            const frame = JSON.parse(socket().sent[0]!) as Record<string, unknown>;
            expect('password_hash' in frame).toBe(false);
        });

        it('a room switch cannot smuggle the previous room digest forward', () => {
            openSyncPlayConnection(ROOM, undefined, undefined, undefined, DIGEST);
            socket().onopen?.();
            openSyncPlayConnection('sp_other'); // new intent, no credential
            socket().onopen?.();
            const frame = JSON.parse(socket().sent[0]!) as { group_id: string; [k: string]: unknown };
            expect(frame.group_id).toBe('sp_other');
            expect('password_hash' in frame).toBe(false);
        });
    });

    it('generates a member id when none is supplied', async () => {
        // A FRESH module instance is required: `syncPlayMemberId` /
        // `syncPlayMemberName` are module-level and are NOT cleared by
        // `closeSyncPlayConnection()`, so in a long-lived module they persist
        // from whichever call last supplied them. Testing generation against the
        // shared instance would silently assert the previous test's id.
        vi.resetModules();
        const fresh = await import('./syncplay');
        fresh.openSyncPlayConnection(ROOM);
        socket().onopen?.();
        const frame = JSON.parse(socket().sent[0]!) as { member_id: string; member_name?: string };
        expect(frame.member_id).toMatch(/^member_\d+_[a-z0-9]+$/);
        expect(frame.member_name).toBe('Anonymous');
        fresh.closeSyncPlayConnection();
    });

    it('REUSES the remembered member id on a later call that omits one', () => {
        openSyncPlayConnection(ROOM, undefined, 'sticky-id', 'Sticky');
        socket().onopen?.();
        closeSyncPlayConnection();

        openSyncPlayConnection('sp_other');
        socket().onopen?.();
        const frame = JSON.parse(socket().sent[0]!) as { member_id: string; member_name?: string };
        // `closeSyncPlayConnection()` clears the socket, the room and the client
        // but deliberately not the identity, so the same browser tab keeps one
        // member id across rooms.
        expect(frame.member_id).toBe('sticky-id');
        expect(frame.member_name).toBe('Sticky');
    });

    it('drops frames written while the socket is not OPEN', () => {
        openSyncPlayConnection(ROOM, undefined, 'm1');
        socket().readyState = FakeWebSocket.CONNECTING;
        socket().onopen?.(); // joinGroup runs, but the sink must refuse to write
        expect(socket().sent).toEqual([]);
    });

    it('closeSyncPlayConnection closes the socket and forgets the room', () => {
        openSyncPlayConnection(ROOM);
        const s = socket();
        closeSyncPlayConnection();

        expect(s.closeCalls).toBe(1);
        // A fresh open for the SAME room must now build a NEW socket — if the
        // room id had survived the close, this would be a no-op.
        openSyncPlayConnection(ROOM);
        expect(FakeWebSocket.instances).toHaveLength(2);
    });

    it('closeSyncPlayConnection is safe when nothing is connected', () => {
        expect(() => closeSyncPlayConnection()).not.toThrow();
        expect(FakeWebSocket.instances).toHaveLength(0);
    });

    it('reports a socket error without throwing', () => {
        openSyncPlayConnection(ROOM);
        socket().onerror?.(new Error('boom'));
        expect(errorSpy).toHaveBeenCalledWith('[SyncPlay] WebSocket error', expect.anything());
    });
});

// ── inbound frames → the consumer's message handler ───────────────────────────
//
// S441 — these fixtures cross the protocol boundary: every frame is delivered in
// the WIRE unit (MILLISECONDS, SPEC.md:91) and every assertion expects the
// UI-internal unit (SECONDS) that reaches the store. The values are
// 1000×-sensitive both ways: dropping the boundary decode leaves the raw ms
// value in place (42 500 ≠ 42.5, red); doubling it yields 0.0425 (≠ 42.5, red).

describe('handleWsMessage — real protocol decoding', () => {
    /**
     * Open a connection with a recording handler, fire `onopen`, and let the
     * server confirm the join — at v0.1.8's grouped-delivery law an inbound
     * fan-out without the `groupJoinAck` fold is refused whole, so the ack is
     * what keeps these pins measuring delivery (see its docblock).
     */
    function connect(): { messages: Array<{ type: string; position?: number; roomId?: string }> } {
        const messages: Array<{ type: string; position?: number; roomId?: string }> = [];
        openSyncPlayConnection(ROOM, (m) => messages.push(m), 'me', 'Me');
        socket().onopen?.();
        socket().deliver(groupJoinAck(ROOM, 'me'));
        socket().sent.length = 0;
        return { messages };
    }

    it('surfaces a remote play command with its position and room', () => {
        const { messages } = connect();
        socket().deliver({
            type: 'syncplay_playback_play',
            member_id: 'someone-else',
            position: 42_500, // wire ms
            server_time: 1_700_000_000_000,
        });
        expect(messages).toEqual([{ type: 'play', position: 42.5, roomId: ROOM }]); // store seconds
    });

    it('surfaces a remote pause command', () => {
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_playback_pause', member_id: 'someone-else', position: 7_000 });
        expect(messages).toEqual([{ type: 'pause', position: 7, roomId: ROOM }]);
    });

    it('surfaces a remote seek, reading `to_position`', () => {
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_playback_seek', member_id: 'someone-else', from_position: 1_000, to_position: 99_000 });
        expect(messages).toEqual([{ type: 'seek', position: 99, roomId: ROOM }]);
    });

    it('IGNORES the echo of our own command (member_id === ours)', () => {
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_playback_play', member_id: 'me', position: 42 });
        expect(messages).toEqual([]);
    });

    it('consumes our own echoed playback_sync (S294) while still dropping our own command echo', () => {
        // S294 (lib v0.1.4): `playback_sync` is a server-echoed STATE REPORT
        // re-broadcast to EVERY member (SyncPlayManager::handlePlaybackSync
        // excludes nobody) — the host's own frame coming back is its only
        // re-anchor source in a one-member room, so the self-echo is consumed.
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_playback_sync', member_id: 'me', position: 88_000, is_playing: true });
        expect(messages).toEqual([{ type: 'play', position: 88, roomId: ROOM, serverTimeMs: expect.any(Number) }]);
        // The distinction stays: a self-echoed COMMAND is still dropped (the
        // invariant pinned by the test above — repeated here so the two halves
        // of the S294 decision live in one readable pair).
        socket().deliver({ type: 'syncplay_playback_play', member_id: 'me', position: 99_000 });
        expect(messages).toEqual([{ type: 'play', position: 88, roomId: ROOM, serverTimeMs: expect.any(Number) }]);
    });

    it('maps a playback_sync frame onto play/pause by `is_playing`', () => {
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_playback_sync', member_id: 'peer', position: 12_000, is_playing: true });
        socket().deliver({ type: 'syncplay_playback_sync', member_id: 'peer', position: 34_000, is_playing: false });
        expect(messages).toEqual([
            { type: 'play', position: 12, roomId: ROOM, serverTimeMs: expect.any(Number) },
            { type: 'pause', position: 34, roomId: ROOM, serverTimeMs: expect.any(Number) },
        ]);
    });

    it('logs a server info frame', () => {
        connect();
        socket().deliver({ type: 'syncplay_info', message: 'Bob joined' });
        expect(logSpy).toHaveBeenCalledWith('[SyncPlay] Info: Bob joined');
    });

    it('logs a server error frame with its code', () => {
        connect();
        socket().deliver({ type: 'syncplay_error', error_code: 'GROUP_FULL', message: 'Group is full' });
        expect(errorSpy).toHaveBeenCalledWith('[SyncPlay] Error: GROUP_FULL - Group is full');
    });

    it('swallows malformed JSON instead of throwing out of the socket callback', () => {
        const { messages } = connect();
        expect(() => socket().deliverRaw('{not json')).not.toThrow();
        expect(messages).toEqual([]);
    });

    it('ignores an unknown frame type', () => {
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_not_a_real_type', position: 1 });
        expect(messages).toEqual([]);
    });

    it('drops inbound frames once the connection has been closed', () => {
        const { messages } = connect();
        const s = socket();
        closeSyncPlayConnection();
        // `syncPlayClient` is null now, so `handleWsMessage` returns immediately.
        expect(() => s.deliver({ type: 'syncplay_playback_play', member_id: 'peer', position: 5 })).not.toThrow();
        expect(messages).toEqual([]);
    });

    it('keeps delivering to the handler registered on the FIRST open', () => {
        const { messages } = connect();
        // Re-opening for the same room without a handler must not clear the one
        // already registered — `if (onMessage) messageHandler = onMessage`.
        openSyncPlayConnection(ROOM);
        socket().deliver({ type: 'syncplay_playback_play', member_id: 'peer', position: 3_000 });
        expect(messages).toEqual([{ type: 'play', position: 3, roomId: ROOM }]);
    });

    it('S441 — every inbound position decodes ms→s exactly once at this boundary (S441MSBOUNDARYX7J3)', () => {
        // The relay/syncplay wire speaks milliseconds; the store speaks seconds.
        // A frame missing the decode lands 1000× high; a double decode lands
        // 1000× low — this pins both red with 1_000×-sensitive values.
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_playback_sync', member_id: 'peer', position: 42_500, is_playing: true });
        socket().deliver({ type: 'syncplay_playback_seek', member_id: 'peer', from_position: 42_500, to_position: 90_000 });
        expect(messages).toEqual([
            { type: 'play', position: 42.5, roomId: ROOM, serverTimeMs: expect.any(Number) },
            { type: 'seek', position: 90, roomId: ROOM },
        ]);
    });

    // ── S-sp-003 (finding syncplay-003) — the nudge crosses this boundary ────
    //
    // The `:8097` server unicasts a directed `syncplay_playback_sync` carrying
    // `nudge` (SPEC §4.2; SyncPlayManager::sendOutOfSyncNudge) — this carrier
    // is the ONLY producer of nudges (the hub relay emits none). Pre-fix the
    // 4-param bind collapsed the library's 5th argument away and `onNudge`
    // was never bound: the server's rate correction died at this line (the
    // phlix-syncplay-017 arity-collapse class).

    it('forwards the suggested_rate of a directed nudge onto the frame (S-sp-003)', () => {
        const { messages } = connect();
        socket().deliver({
            type: 'syncplay_playback_sync',
            member_id: 'me', // directed frames are stamped with the RECIPIENT's own id
            position: 300_000,
            is_playing: true,
            nudge: { drift_ms: -5_000, direction: 'behind', suggested_rate: 1.1, tolerance_ms: 2_000, cooldown_ms: 1_000 },
        });
        expect(messages).toEqual([
            { type: 'play', position: 300, roomId: ROOM, serverTimeMs: expect.any(Number), rate: 1.1 },
        ]);
    });

    it('an ordinary group echo carries no nudge — no rate on the frame (absent ≠ zeroed)', () => {
        const { messages } = connect();
        socket().deliver({ type: 'syncplay_playback_sync', member_id: 'peer', position: 12_000, is_playing: true });
        // `rate` is absent (undefined): the store's play arm keeps its pinned
        // `rate ?? 1` law — byte-identical behavior on nudge-free frames.
        expect(messages).toEqual([
            { type: 'play', position: 12, roomId: ROOM, serverTimeMs: expect.any(Number) },
        ]);
        expect(messages[0]).not.toHaveProperty('rate');
    });

    it('binds onNudge: the directed correction is logged at the boundary (S-sp-003)', () => {
        connect();
        socket().deliver({
            type: 'syncplay_playback_sync',
            member_id: 'me',
            position: 300_000,
            is_playing: true,
            nudge: { drift_ms: -5_000, direction: 'behind', suggested_rate: 1.1 },
        });
        // The named hook fired — the correction can no longer pass this
        // boundary in silence (phlix-syncplay-017's "visible, deliberate
        // omission" law). Ordering: after the onPlaybackSync delivery above.
        expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('[SyncPlay] Server nudge for me'));
        expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('rate=1.1'));
        expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('direction=behind'));
        // An echo without a nudge logs nothing here.
        logSpy.mockClear();
        socket().deliver({ type: 'syncplay_playback_sync', member_id: 'peer', position: 302_000, is_playing: true });
        expect(logSpy.mock.calls.filter((c) => String(c[0]).includes('Server nudge'))).toEqual([]);
    });
});

// ── the reconnect ladder ──────────────────────────────────────────────────────

/**
 * 🛑 **DELIBERATELY NOT PINNED: the exponential ladder and the give-up cap.**
 *
 * `handleWsClose()` computes `RECONNECT_BASE_DELAY_MS * 2 ** attempts` and caps
 * at `MAX_RECONNECT_ATTEMPTS`, but its reconnect timer calls
 * `openSyncPlayConnection()`, whose line `syncPlayReconnectAttempts = 0` zeroes
 * the counter the delay is computed from. Measured over 8 consecutive closes the
 * observed delays are `[1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000]` — flat,
 * never doubling — and the cap is therefore unreachable, so the reconnect runs
 * at 1 Hz forever and the `giving up` branch is dead at runtime.
 *
 * Filed rather than pinned. Only assertions that hold under BOTH the current
 * behavior and the intended exponential one appear below; a test asserting
 * "the 2nd reconnect waits 1000 ms" would make the defect permanent and make the
 * ladder read as verified, which is the failure mode this whole cluster exists
 * to avoid.
 */
describe('handleWsClose — reconnect (only what is true either way)', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('reconnects after the base delay on the FIRST unexpected close', () => {
        // 1000 ms is `BASE * 2**0` — the first rung is the same number whether or
        // not the ladder climbs, so this assertion survives the fix.
        openSyncPlayConnection(ROOM);
        socket().onclose?.();

        expect(FakeWebSocket.instances).toHaveLength(1); // not yet
        vi.advanceTimersByTime(999);
        expect(FakeWebSocket.instances).toHaveLength(1);
        vi.advanceTimersByTime(1);
        expect(FakeWebSocket.instances).toHaveLength(2);
    });

    it('re-joins the group over the reconnected socket', () => {
        openSyncPlayConnection(ROOM, undefined, 'm1', 'Me');
        socket().onclose?.();
        vi.advanceTimersByTime(1000);

        socket().onopen?.();
        const frame = JSON.parse(socket().sent[0]!) as { group_id: string; member_id: string };
        expect(frame.group_id).toBe(ROOM);
        // The identity survives the reconnect — a new random id would make the
        // server see a second member rather than the same one returning.
        expect(frame.member_id).toBe('m1');
    });

    it('does NOT reconnect after a deliberate closeSyncPlayConnection()', () => {
        openSyncPlayConnection(ROOM);
        const s = socket();
        closeSyncPlayConnection();
        s.onclose?.(); // a real socket still fires onclose after close()

        vi.advanceTimersByTime(60_000);
        expect(FakeWebSocket.instances).toHaveLength(1);
    });

    it('logs each reconnect attempt with the delay it will wait', () => {
        openSyncPlayConnection(ROOM);
        socket().onclose?.();
        expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('WebSocket closed, reconnecting in 1000ms'));
        vi.advanceTimersByTime(1000);
    });
});

// ── outbound: state updates and commands ──────────────────────────────────────

function stateUpdate(position: number, rate: number): SyncPlayStateUpdate {
    return {
        sessionId: 'sess-1',
        playbackPosition: position,
        playbackRate: rate,
        serverTime: 0,
        timestamp: '2026-01-01T00:00:00Z',
    };
}

/**
 * Open, handshake, and let the server confirm the group.
 *
 * The `syncplay_group_state` frame is NOT decoration: every outbound sender on
 * `SyncPlayClient` (`sendPlay`/`sendPause`/`sendSeek`/`reportPosition`) is
 * guarded by `this.group !== null`, which only `handleGroupState()` sets. A
 * "connected" fixture that skips it makes every send silently no-op, and an
 * assertion of the form `expect(sent).toEqual([])` would then pass for the wrong
 * reason. Since v0.1.8 the same fold also GATES INBOUND delivery (LW-044 — see
 * {@link groupJoinAck}); this helper now satisfies both halves of the law.
 */
function connectedInGroup(): FakeWebSocket {
    openSyncPlayConnection(ROOM, undefined, 'm1', 'Me');
    socket().onopen?.();
    socket().deliver(groupJoinAck(ROOM, 'm1'));
    socket().sent.length = 0;
    return socket();
}

describe('sendSyncPlayStateUpdate', () => {
    it('reports the position as PLAYING when the rate is positive', () => {
        const s = connectedInGroup();
        sendSyncPlayStateUpdate(stateUpdate(55, 1));

        expect(sentTypes(s)).toEqual(['syncplay_playback_sync']);
        const frame = JSON.parse(s.sent[0]!) as { position: number; is_playing: boolean };
        expect(frame.position).toBe(55);
        expect(frame.is_playing).toBe(true);
    });

    it('reports the position as PAUSED when the rate is 0', () => {
        const s = connectedInGroup();
        sendSyncPlayStateUpdate(stateUpdate(55, 0));

        const frame = JSON.parse(s.sent[0]!) as { is_playing: boolean };
        expect(frame.is_playing).toBe(false);
    });

    it('is a no-op when nothing is connected', () => {
        expect(() => sendSyncPlayStateUpdate(stateUpdate(1, 1))).not.toThrow();
        expect(FakeWebSocket.instances).toHaveLength(0);
    });

    it('is a no-op while the socket is not OPEN', () => {
        const s = connectedInGroup();
        s.readyState = FakeWebSocket.CONNECTING;

        sendSyncPlayStateUpdate(stateUpdate(55, 1));
        expect(s.sent).toEqual([]);
    });
});

describe('sendSyncPlayCommand', () => {
    const connected = connectedInGroup;

    const base = { issuedBy: 'm1', issuedAt: '2026-01-01T00:00:00Z' } as const;

    /**
     * M-UI-12: every pin here now asserts the DELIVERY ANSWER as well as the
     * frame. The function used to be a silent `void`; the store's honesty
     * (throw-not-dance) is built directly on this return value, so "a frame
     * went out" and "nothing went out" must be indistinguishable ONLY in the
     * old code, never in this one.
     */

    it('play → syncplay_playback_play at the given position', () => {
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'play', position: 10, ...base })).toBe(true);
        expect(sentTypes(s)).toEqual(['syncplay_playback_play']);
        expect((JSON.parse(s.sent[0]!) as { position: number }).position).toBe(10);
    });

    it('play with no position defaults to 0', () => {
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'play', ...base })).toBe(true);
        expect((JSON.parse(s.sent[0]!) as { position: number }).position).toBe(0);
    });

    it('pause → syncplay_playback_pause at the given position', () => {
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'pause', position: 20, ...base })).toBe(true);
        expect(sentTypes(s)).toEqual(['syncplay_playback_pause']);
        expect((JSON.parse(s.sent[0]!) as { position: number }).position).toBe(20);
    });

    it('pause with no position defaults to 0', () => {
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'pause', ...base })).toBe(true);
        expect((JSON.parse(s.sent[0]!) as { position: number }).position).toBe(0);
    });

    it('seek → syncplay_playback_seek with from=0 and the target', () => {
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'seek', position: 300, ...base })).toBe(true);
        expect(sentTypes(s)).toEqual(['syncplay_playback_seek']);
        const frame = JSON.parse(s.sent[0]!) as { from_position: number; to_position: number };
        expect(frame.from_position).toBe(0);
        expect(frame.to_position).toBe(300);
    });

    it('seek with NO position sends nothing at all — and REPORTS non-delivery', () => {
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'seek', ...base })).toBe(false);
        expect(s.sent).toEqual([]);
    });

    it('sync with no rate → a playback_sync report reflects the DERIVED playing state', () => {
        // phlix-ui-player-038 (authorized contract flip, r1 MINOR-2): the old pin
        // encoded the fabricated `is_playing: true`. The builder now derives it —
        // this fixture's ack carries no `playback_state`, which the vendored client
        // normalizes to 'stopped', so the honest frame says false. Absence of
        // evidence is never evidence of playing (client's own :2685 precedent).
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'sync', position: 77, ...base })).toBe(true);
        expect(sentTypes(s)).toEqual(['syncplay_playback_sync']);
        const frame = JSON.parse(s.sent[0]!) as { position: number; is_playing: boolean };
        expect(frame.position).toBe(77);
        expect(frame.is_playing).toBe(false);
    });

    it('sync with NO position sends nothing at all — and REPORTS non-delivery', () => {
        const s = connected();
        expect(sendSyncPlayCommand({ type: 'sync', ...base })).toBe(false);
        expect(s.sent).toEqual([]);
    });

    it('is a no-op when nothing is connected — and REPORTS non-delivery', () => {
        expect(sendSyncPlayCommand({ type: 'play', position: 1, ...base })).toBe(false);
        expect(FakeWebSocket.instances).toHaveLength(0);
    });

    it('is a no-op while the socket is not OPEN — and REPORTS non-delivery', () => {
        const s = connected();
        s.readyState = FakeWebSocket.CLOSING;
        expect(sendSyncPlayCommand({ type: 'play', position: 1, ...base })).toBe(false);
        expect(s.sent).toEqual([]);
    });
});

// ── M-UI-12: the syncplay_error voice ─────────────────────────────────────────

describe('addSyncPlayWireErrorListener', () => {
    /** Frames decode through the REAL client; read `error_code`/`code` per SPEC.md:313. */
    function deliverError(frame: Record<string, unknown>): void {
        socket().deliver({ type: 'syncplay_error', ...frame });
    }

    it('a server error frame reaches the installed listener verbatim', () => {
        const listener = wireError();
        connectedInGroup();
        deliverError({ error_code: 'NOT_HOST', message: 'Only the host can control playback' });

        expect(listener).toHaveBeenCalledWith('NOT_HOST', 'Only the host can control playback');
    });

    it('the legacy `code` spelling reaches the listener when `error_code` is absent', () => {
        const listener = wireError();
        connectedInGroup();
        deliverError({ code: 'NOT_IN_GROUP', message: 'You are not in a group' });

        expect(listener).toHaveBeenCalledWith('NOT_IN_GROUP', 'You are not in a group');
    });

    it('a code-less frame still calls the listener with the client\'s UNKNOWN sentinel', () => {
        const listener = wireError();
        connectedInGroup();
        deliverError({ message: 'HANDLER_ERROR text' });

        expect(listener).toHaveBeenCalledTimes(1);
        expect(listener.mock.calls[0]![0]).toBe('UNKNOWN');
    });

    it('disposing every registration restores the log-only posture without throwing', () => {
        wireError().dispose();
        expect(getSyncPlayWireErrorListenerCount()).toBe(0);
        connectedInGroup();
        expect(() => deliverError({ error_code: 'NOT_HOST', message: 'x' })).not.toThrow();
    });

    it('the frame still reaches the injectable lifecycle logger (R12-07 posture kept)', () => {
        wireError();
        const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
        setSyncPlayLogger(logger);
        connectedInGroup();
        deliverError({ error_code: 'NOT_HOST', message: 'Only the host can control playback' });

        expect(logger.error).toHaveBeenCalledWith(
            '[SyncPlay] Error: NOT_HOST - Only the host can control playback',
        );
    });
});

// ── S-player-046 (finding phlix-ui-player-060): the slot is a refcounted set ──

describe('wire-error listener refcount — co-mounted surfaces all hear (phlix-ui-player-060)', () => {
    function deliverError(frame: Record<string, unknown>): void {
        socket().deliver({ type: 'syncplay_error', ...frame });
    }

    /**
     * THE headline leg. Before this step the module held ONE `let`, so the
     * second `SyncPlayControls` mount (the Player and the persistent MiniPlayer
     * dock can be alive together) overwrote the first, and the first mount's
     * `onScopeDispose(() => setSyncPlayWireErrorListener(null))` then cleared
     * the survivor's registration too — a live surface silently stripped of its
     * refusal voice. Both halves are pinned: no takeover, and no cross-mute.
     */
    it('two live registrations BOTH hear one frame (no last-writer-wins)', () => {
        const first = wireError();
        const second = wireError();
        expect(getSyncPlayWireErrorListenerCount()).toBe(2);
        connectedInGroup();

        deliverError({ error_code: 'NOT_HOST', message: 'Only the host can control playback' });

        expect(first).toHaveBeenCalledTimes(1);
        expect(second).toHaveBeenCalledTimes(1);
        expect(first).toHaveBeenCalledWith('NOT_HOST', 'Only the host can control playback');
        expect(second).toHaveBeenCalledWith('NOT_HOST', 'Only the host can control playback');
    });

    /**
     * The exact co-mount/unmount shape the finding names: mount A, mount B,
     * unmount A. Under the single slot, B was already displaced by A's
     * successor AND nulled by A's teardown, so the surviving surface heard
     * nothing. Here B is untouched by A's disposal.
     */
    it('disposing the FIRST registration leaves the second hearing', () => {
        const first = wireError();
        const second = wireError();
        connectedInGroup();

        first.dispose();
        expect(getSyncPlayWireErrorListenerCount(), 'one consumer left').toBe(1);

        deliverError({ error_code: 'NOT_HOST', message: 'x' });

        expect(first).toHaveBeenCalledTimes(0);
        expect(second).toHaveBeenCalledTimes(1);
    });

    /**
     * The other direction, and the one the old code got wrong silently: a
     * disposer must not be able to remove a DIFFERENT consumer's registration,
     * not even when both were installed with the same function object. The set
     * holds registration records, not listener identities, so an accidental
     * shared callback still yields two independent handles.
     */
    it('a disposer removes only its own registration, never a sibling\'s', () => {
        const shared = vi.fn();
        const releaseA = addSyncPlayWireErrorListener(shared);
        wireErrorDisposers.push(releaseA);
        const releaseB = addSyncPlayWireErrorListener(shared);
        wireErrorDisposers.push(releaseB);
        expect(getSyncPlayWireErrorListenerCount()).toBe(2);
        connectedInGroup();

        releaseA();
        deliverError({ error_code: 'NOT_HOST', message: 'x' });
        expect(shared, 'the surviving registration still speaks').toHaveBeenCalledTimes(1);

        releaseB();
        deliverError({ error_code: 'NOT_HOST', message: 'x' });
        expect(shared, 'both gone: nothing new arrives').toHaveBeenCalledTimes(1);
        expect(getSyncPlayWireErrorListenerCount()).toBe(0);
    });

    it('dispose is idempotent — calling it twice cannot over-decrement', () => {
        const only = wireError();
        const other = wireError();
        expect(getSyncPlayWireErrorListenerCount()).toBe(2);

        only.dispose();
        only.dispose();
        expect(getSyncPlayWireErrorListenerCount(), 'one removal, not two').toBe(1);

        deliverErrorAfterConnect(other);
    });

    /**
     * Fault isolation: with one slot a throwing consumer was already a hazard,
     * but with a set a single throw used to be able to deafen EVERY consumer
     * behind it in iteration order — and, worse, the exception would escape
     * into `handleWsMessage`'s catch and be counted as a frame PARSE failure,
     * corrupting the very diagnostic this step surfaces. One consumer's bug
     * must not reach another's voice or the counter.
     */
    it('a throwing consumer does not deafen the others or poison the parse counter', () => {
        const thrower = wireErrorThrowing();
        const survivor = wireError();
        connectedInGroup();

        expect(() => deliverError({ error_code: 'NOT_HOST', message: 'x' })).not.toThrow();

        expect(thrower).toHaveBeenCalledTimes(1);
        expect(survivor, 'the fault was isolated to the thrower').toHaveBeenCalledTimes(1);
        expect(getSyncPlayParseErrorCount(), 'a listener fault is not a malformed frame').toBe(0);
    });

    function deliverErrorAfterConnect(listener: ReturnType<typeof wireError>): void {
        connectedInGroup();
        deliverError({ error_code: 'NOT_HOST', message: 'x' });
        expect(listener).toHaveBeenCalledTimes(1);
    }

    /**
     * A registration whose callback throws — the fault-isolation subject. Typed
     * through `vi.fn<Fn>` so the arm can read `spy.mock.calls` like any other
     * spy; the disposer is registered with the harness and drained by the
     * global `afterEach`.
     */
    function wireErrorThrowing(): ReturnType<typeof vi.fn<(code: string, message: string) => void>> {
        const spy = vi.fn<(code: string, message: string) => void>(() => {
            throw new Error('consumer bug');
        });
        wireErrorDisposers.push(addSyncPlayWireErrorListener(spy));
        return spy;
    }
});

// ── regressions: socket identity + api-base singleton ─────────────────────────

describe('room switch — the old socket cannot clobber the new one (audit #3)', () => {
    it('detaches the old handlers before close and ignores a late close aimed at it', () => {
        vi.useFakeTimers();
        const handler = vi.fn();
        openSyncPlayConnection(ROOM, handler, 'me', 'Me');
        const old = socket();
        old.onopen?.();
        // Capture the shared close handler BEFORE the switch detaches it — this
        // simulates the old socket's close event still landing afterwards.
        const lateClose = old.onclose as (e: unknown) => void;
        expect(typeof lateClose).toBe('function');

        openSyncPlayConnection('sp_other999', handler, 'me', 'Me');
        const fresh = socket();
        expect(fresh).not.toBe(old);
        // The switch closed the stale socket AND detached it first, so the
        // browser-fired close has nowhere to land on the old socket itself…
        expect(old.closeCalls).toBe(1);
        expect(old.onclose).toBeNull();
        expect(old.onmessage).toBeNull();

        // …and even a close delivered through the captured reference must be
        // dropped by the `event.target !== syncPlayWs` guard: it must NOT null
        // the new socket, fire onDisconnect for it, or arm a second ladder.
        lateClose({ target: old });
        vi.advanceTimersByTime(60_000);
        expect(FakeWebSocket.instances).toHaveLength(2); // zero reconnect sockets

        // The new socket is still THE connection: inbound frames flow to the
        // handler — after the new room's join-ack, because at v0.1.8's
        // grouped-delivery law a fan-out delivered before the fold would be
        // refused whole (see {@link groupJoinAck}).
        fresh.onopen?.();
        fresh.deliver(groupJoinAck('sp_other999', 'me'));
        fresh.deliver({
            type: 'syncplay_playback_sync',
            member_id: 'peer',
            position: 12_000,
            is_playing: true,
        });
        expect(handler).toHaveBeenCalledWith(expect.objectContaining({ type: 'play' }));
    });
});

describe('getSyncPlayApi — base changes rebuild the singleton (audit #13)', () => {
    it('reuses the instance for the same base and re-creates it for a new one', () => {
        const one = getSyncPlayApi('https://server-one');
        expect(getSyncPlayApi('https://server-one')).toBe(one); // stable for same base
        const two = getSyncPlayApi('https://server-two');
        expect(two).not.toBe(one); // later base is honored, not silently ignored
        expect(getSyncPlayApi('https://server-two')).toBe(two);
    });
});

// ── S-ui-once-44 / phlix-ui-once-010: the custody-starve loud arm ────────────
//
// The cookie-custody dial test above pins the ONE voice on the first anonymous
// dial. This block pins the once-PER-CONDITION law across the whole reconnect
// ladder (the condition persists through every rung; the console must not
// shout once per rung), the leave-ends-the-episode law (a fresh join is a
// fresh condition and speaks again), and that bearer custody keeps the
// documented silence.

describe('custody-starve loud arm (S-ui-once-44 / phlix-ui-once-010)', () => {
    let errSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        setDefaultTokenStore(new CookieTokenStore());
    });

    afterEach(() => {
        setSyncPlayCustodyStarveListener(null);
        setDefaultTokenStore(null);
    });

    it('announces exactly once across the entire reconnect ladder', () => {
        vi.useFakeTimers();
        const transitions: boolean[] = [];
        setSyncPlayCustodyStarveListener((starved) => { transitions.push(starved); });
        openSyncPlayConnection(ROOM);
        expect(FakeWebSocket.instances).toHaveLength(1); // the anonymous dial law is UNCHANGED
        expect(errSpy).toHaveBeenCalledTimes(1);
        for (let round = 1; round <= 6; round++) {
            const last = FakeWebSocket.instances[FakeWebSocket.instances.length - 1];
            last.onclose?.();
            vi.advanceTimersByTime(64_000); // enough for every rung's backoff
        }
        expect(FakeWebSocket.instances.length).toBeGreaterThan(1); // the ladder ran
        expect(errSpy).toHaveBeenCalledTimes(1); // ... without a second voice
        expect(transitions).toEqual([true]); // one edge per condition
        expect(isSyncPlayCustodyStarved()).toBe(true);
    });

    it('an explicit leave ends the episode; a later join is a fresh condition', () => {
        openSyncPlayConnection(ROOM);
        expect(errSpy).toHaveBeenCalledTimes(1);
        closeSyncPlayConnection();
        expect(isSyncPlayCustodyStarved()).toBe(false);
        openSyncPlayConnection(ROOM);
        expect(errSpy).toHaveBeenCalledTimes(2); // fresh condition, fresh voice
    });

    it('bearer custody never speaks — the signed-out path keeps its silence', () => {
        setDefaultTokenStore(null); // jsdom falls back to the bearer-mode store
        localStorage.clear();
        vi.useFakeTimers();
        openSyncPlayConnection(ROOM);
        const last = FakeWebSocket.instances[FakeWebSocket.instances.length - 1];
        last.onclose?.();
        vi.advanceTimersByTime(64_000);
        expect(errSpy).not.toHaveBeenCalled(); // anonymous bearer rejections stay as documented
        expect(isSyncPlayCustodyStarved()).toBe(false);
    });
});
