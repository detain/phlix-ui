/**
 * S264 — `SyncPlayControls.vue`, which shipped with NO test file at all
 * (17/44 lines, 2/10 functions; 8 of its 10 functions had never been entered).
 *
 * Nothing here is `vi.mock`ed. The component drives the real
 * `useSyncPlayStore`, which drives the real `sendSyncPlayCommand()` in
 * `src/api/syncplay.ts`, which drives the real `@phlix/syncplay`
 * `SyncPlayClient` — only the WebSocket itself is faked, because jsdom would
 * otherwise dial `:8097`. So a button click is asserted at the far end of the
 * chain, as a FRAME ON THE WIRE, rather than as a spy call on a stub. Mocking
 * that seam is exactly how S276 survived at 11.8% coverage.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import SyncPlayControls from './SyncPlayControls.vue';
import { useSyncPlayStore } from '../../stores/useSyncPlayStore';
import { useToastStore } from '../../stores/useToastStore';
import { openSyncPlayConnection, closeSyncPlayConnection } from '../../api/syncplay';
import { setDefaultTokenStore } from '../../api/client';
import { CookieTokenStore } from '../../api/tokenStore';
import type { SyncPlaySession } from '../../types/syncplay';

const API_BASE = 'https://media.test';
const ROOM = 'sp_abc123';
const ME = 'm1';

// ── the fake socket ───────────────────────────────────────────────────────────

class FakeWebSocket {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSING = 2;
    static readonly CLOSED = 3;
    static instances: FakeWebSocket[] = [];

    readyState: number = FakeWebSocket.OPEN;
    onopen: (() => void) | null = null;
    onmessage: ((e: MessageEvent) => void) | null = null;
    onclose: (() => void) | null = null;
    onerror: ((e: unknown) => void) | null = null;
    readonly sent: string[] = [];

    constructor(readonly url: string) {
        FakeWebSocket.instances.push(this);
    }

    send(data: string): void {
        this.sent.push(data);
    }

    close(): void {
        this.readyState = FakeWebSocket.CLOSED;
    }

    deliver(payload: unknown): void {
        this.onmessage?.({ data: JSON.stringify(payload) } as MessageEvent);
    }
}

function socket(): FakeWebSocket {
    const s = FakeWebSocket.instances.at(-1);
    if (!s) throw new Error('no socket was constructed');
    return s;
}

/** The frames the component actually put on the wire, decoded. */
function frames(): Array<Record<string, unknown>> {
    return socket().sent.map((raw) => JSON.parse(raw) as Record<string, unknown>);
}

function frameTypes(): string[] {
    return frames().map((f) => f['type'] as string);
}

// ── fixtures ──────────────────────────────────────────────────────────────────

function makeSession(over: Partial<SyncPlaySession> = {}): SyncPlaySession {
    return {
        id: ROOM,
        roomId: ROOM,
        createdBy: ME,
        createdAt: '2026-01-01T00:00:00Z',
        state: 'playing',
        currentMediaId: null,
        playbackPosition: 100,
        playbackRate: 1,
        serverTime: 0,
        lastSync: '2026-01-01T00:00:00Z',
        activeUsers: [],
        roles: {},
        ...over,
    };
}

/**
 * Bring the module-level SyncPlay connection up to the point where outbound
 * senders actually emit.
 *
 * The `syncplay_group_state` frame is load-bearing: every sender on
 * `SyncPlayClient` is guarded by `this.group !== null`, and only a group_state
 * frame sets it. Without this the whole suite would assert on an empty wire and
 * "no frame was sent" would be indistinguishable from "the button did nothing".
 */
function bringUpConnection(): void {
    openSyncPlayConnection(ROOM, undefined, ME, 'Me');
    socket().onopen?.();
    socket().deliver({
        type: 'syncplay_group_state',
        group: {
            group_id: ROOM,
            group_name: 'Movie Night',
            members: [{ id: ME, name: 'Me', joined_at: 1_700_000_000 }],
            member_count: 1,
            host_id: ME,
            playback_position: 100,
        },
    });
    socket().sent.length = 0; // drop the join frame; only clicks matter below
}

interface MountOpts {
    position?: number;
    duration?: number;
    isPlaying?: boolean;
    isBuffering?: boolean;
    /** `null` means "not in a room". */
    session?: SyncPlaySession | null;
    /** Skip the WebSocket handshake, to prove the "not connected" path. */
    connect?: boolean;
}

function mountControls(opts: MountOpts = {}): {
    w: VueWrapper;
    store: ReturnType<typeof useSyncPlayStore>;
} {
    const store = useSyncPlayStore();
    store.currentSession = opts.session === undefined ? makeSession() : opts.session;
    if (opts.connect !== false && store.currentSession) bringUpConnection();

    const w = mount(SyncPlayControls, {
        props: {
            position: opts.position ?? 100,
            duration: opts.duration ?? 7200,
            isPlaying: opts.isPlaying ?? false,
            isBuffering: opts.isBuffering ?? false,
        },
        global: { provide: { apiBase: API_BASE } },
    });
    mountedWrappers.push(w);
    return { w, store };
}

const btn = (w: VueWrapper, label: string) => w.get(`button[aria-label="${label}"]`);

/**
 * M-UI-12: every mounted wrapper is torn down between tests. The wire-error
 * listener the component registers is a MODULE-level slot (last writer wins),
 * so a wrapper left mounted would keep answering `syncplay_error` frames in
 * later tests and the assertion below of "no listener → no toast" could not be
 * trusted.
 */
const mountedWrappers: VueWrapper[] = [];

/** The toast state as the user would see it (ToastHost renders this array). */
function visibleToasts() {
  return useToastStore().toasts;
}

beforeEach(() => {
    FakeWebSocket.instances = [];
    globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;
    setActivePinia(createPinia());
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    while (mountedWrappers.length > 0) mountedWrappers.pop()!.unmount();
    closeSyncPlayConnection();
    vi.restoreAllMocks();
});

// ── the harness is not vacuous ────────────────────────────────────────────────

describe('SyncPlayControls — control', () => {
    it('a frame really can reach the wire (succeeding control)', async () => {
        const { w } = mountControls();
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();
        // If this were empty, every "no frame" assertion below would be vacuous.
        expect(frameTypes()).toEqual(['syncplay_playback_play']);
        // M-UI-12: the happy path stays silent — no failure toast on success.
        expect(visibleToasts()).toHaveLength(0);
    });
});

// ── visibility ────────────────────────────────────────────────────────────────

describe('SyncPlayControls — visibility', () => {
    it('renders nothing when not in a room', () => {
        const { w } = mountControls({ session: null });
        expect(w.find('.syncplay-controls').exists()).toBe(false);
        expect(w.findAll('button')).toHaveLength(0);
    });

    it('renders the three transport buttons when in a room', () => {
        const { w } = mountControls();
        expect(w.find('.syncplay-controls').exists()).toBe(true);
        expect(w.findAll('button')).toHaveLength(3);
        expect(w.find('button[aria-label="Rewind"]').exists()).toBe(true);
        expect(w.find('button[aria-label="Fast forward"]').exists()).toBe(true);
    });

    it('labels the primary button Play when paused and Pause when playing', async () => {
        const { w } = mountControls({ isPlaying: false });
        expect(w.find('button[aria-label="Play for everyone"]').exists()).toBe(true);

        await w.setProps({ isPlaying: true });
        expect(w.find('button[aria-label="Pause for everyone"]').exists()).toBe(true);
        expect(w.find('button[aria-label="Play for everyone"]').exists()).toBe(false);
    });
});

// ── synced transport → frames on the wire ─────────────────────────────────────

describe('SyncPlayControls — synced transport', () => {
    it('the primary button PLAYS for everyone when locally paused', async () => {
        const { w } = mountControls({ isPlaying: false });
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();

        expect(frameTypes()).toEqual(['syncplay_playback_play']);
        expect(w.emitted('play')).toHaveLength(1);
        expect(w.emitted('pause')).toBeUndefined();
    });

    it('the primary button PAUSES for everyone when locally playing', async () => {
        const { w } = mountControls({ isPlaying: true });
        await btn(w, 'Pause for everyone').trigger('click');
        await flushPromises();

        expect(frameTypes()).toEqual(['syncplay_playback_pause']);
        expect(w.emitted('pause')).toHaveLength(1);
        expect(w.emitted('play')).toBeUndefined();
    });

    it('rewind seeks back exactly 10s and broadcasts it', async () => {
        const { w } = mountControls({ position: 100 });
        await btn(w, 'Rewind').trigger('click');
        await flushPromises();

        expect(frameTypes()).toEqual(['syncplay_playback_seek']);
        // S293: 90 s → 90_000 ms on the wire (SPEC.md:91). The local `seek`
        // event below stays in the ui's internal seconds unit.
        expect(frames()[0]!['to_position']).toBe(90_000);
        expect(w.emitted('seek')).toEqual([[90]]);
    });

    it('rewind CLAMPS at 0 rather than seeking negative', async () => {
        const { w } = mountControls({ position: 4 });
        await btn(w, 'Rewind').trigger('click');
        await flushPromises();

        expect(frames()[0]!['to_position']).toBe(0);
        // (0 is unit-invariant: 0 s = 0 ms, so it carries no unit signal — the
        // 1000× assertions live in the nonzero seek tests.)
        expect(w.emitted('seek')).toEqual([[0]]);
    });

    it('fast-forward seeks on exactly 10s and broadcasts it', async () => {
        const { w } = mountControls({ position: 100, duration: 7200 });
        await btn(w, 'Fast forward').trigger('click');
        await flushPromises();

        expect(frameTypes()).toEqual(['syncplay_playback_seek']);
        // S293: 110 s → 110_000 ms on the wire.
        expect(frames()[0]!['to_position']).toBe(110_000);
        expect(w.emitted('seek')).toEqual([[110]]);
    });

    it('fast-forward CLAMPS at the duration rather than seeking past the end', async () => {
        const { w } = mountControls({ position: 7195, duration: 7200 });
        await btn(w, 'Fast forward').trigger('click');
        await flushPromises();

        // S293: 7200 s → 7_200_000 ms on the wire.
        expect(frames()[0]!['to_position']).toBe(7_200_000);
        expect(w.emitted('seek')).toEqual([[7200]]);
    });

    it('a seek frame carries this member id, so the sender ignores its own echo', async () => {
        const { w } = mountControls({ position: 100 });
        await btn(w, 'Rewind').trigger('click');
        await flushPromises();
        expect(frames()[0]!['member_id']).toBe(ME);
        expect(frames()[0]!['group_id']).toBe(ROOM);
    });
});

// ── the not-in-a-room guard ───────────────────────────────────────────────────

describe('SyncPlayControls — guards', () => {
    it('emits nothing and sends nothing when the session disappears mid-life', async () => {
        const { w, store } = mountControls();
        // The buttons are still mounted for this tick; drop the session and click.
        store.currentSession = null;
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();

        expect(socket().sent).toEqual([]);
        expect(w.emitted('play')).toBeUndefined();
    });

    it('does not emit `seek` when the room guard rejects the command', async () => {
        const { w, store } = mountControls({ position: 100 });
        store.currentSession = null;
        await btn(w, 'Rewind').trigger('click');
        await flushPromises();

        expect(socket().sent).toEqual([]);
        expect(w.emitted('seek')).toBeUndefined();
    });
});

// ── transport failure surfaces to the USER, not the console ───────────────────

describe('SyncPlayControls — a transport throw surfaces honestly (M-UI-12)', () => {
    /**
     * Make the write itself fail. This is one of the two failure shapes the
     * three `catch` arms exist for: `WebSocket.send()` is specified to throw
     * `InvalidStateError` when the socket is not ready, and the readyState
     * check one frame earlier cannot rule that out. The failure is injected at
     * the SOCKET, not by mocking the store — so the whole component→store→api
     * →client chain runs for real and only the far end refuses.
     *
     * Before M-UI-12 the arm was reached by this synthetic throw ALONE, the
     * user saw nothing but a console line, and the UI went on claiming the
     * transport state the click had implied. Now the arm is a toast.
     */
    function breakTheWire(): void {
        socket().send = () => {
            throw new DOMException('InvalidStateError', 'InvalidStateError');
        };
    }

    it('a failed play does not emit `play` and toasts the failure', async () => {
        const { w } = mountControls({ isPlaying: false });
        breakTheWire();
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();

        expect(w.emitted('play')).toBeUndefined();
        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.tone).toBe('error');
        expect(visibleToasts()[0]!.message).toBe(
            'That control did not reach the group. Check your connection and try again.',
        );
    });

    it('a failed pause does not emit `pause` and toasts the failure', async () => {
        const { w } = mountControls({ isPlaying: true });
        breakTheWire();
        await btn(w, 'Pause for everyone').trigger('click');
        await flushPromises();

        expect(w.emitted('pause')).toBeUndefined();
        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.tone).toBe('error');
    });

    it('a failed seek does not emit `seek` and toasts the failure', async () => {
        const { w } = mountControls({ position: 100 });
        breakTheWire();
        await btn(w, 'Rewind').trigger('click');
        await flushPromises();

        expect(w.emitted('seek')).toBeUndefined();
        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.tone).toBe('error');
    });

    it('the component survives the throw and stays interactive', async () => {
        const { w } = mountControls({ isPlaying: false });
        breakTheWire();
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();

        // Repair the wire; the next click must work, proving nothing latched.
        socket().send = function (this: FakeWebSocket, data: string) {
            this.sent.push(data);
        };
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();
        expect(frameTypes()).toEqual(['syncplay_playback_play']);
        expect(w.emitted('play')).toHaveLength(1);
        // The recovery click leaves only the one earlier failure toast behind.
        expect(visibleToasts()).toHaveLength(1);
    });
});

// ── the REAL transport failure: the socket is not OPEN ────────────────────────

describe('SyncPlayControls — a command that cannot reach the wire fails loudly (M-UI-12)', () => {
    /**
     * THE headline M-UI-12 leg. This is the production failure shape the
     * console.error arm NEVER caught: `sendSyncPlayCommand()` used to no-op
     * when `readyState !== OPEN` (mid-reconnect, room-switch race, dead
     * socket), so `sendCommand()` returned normally, the catch stayed
     * unreachable, `emit('play')` fired anyway and the local transport danced
     * while the group never heard a thing — the false "synced" state.
     *
     * Mounted WITHOUT the socket handshake on purpose: the session is live in
     * the store, the wire is not, which is exactly the outage window a
     * reconnect ladder climbs through.
     */
    it('play: no wire, no local emit, one honest toast', async () => {
        const { w } = mountControls({ isPlaying: false, connect: false });
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();

        expect(FakeWebSocket.instances).toHaveLength(0); // nothing was dialed
        expect(w.emitted('play')).toBeUndefined();
        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.tone).toBe('error');
        expect(visibleToasts()[0]!.message).toBe(
            'That control did not reach the group. Check your connection and try again.',
        );
    });

    it('pause: no wire, no local emit, one honest toast', async () => {
        const { w } = mountControls({ isPlaying: true, connect: false });
        await btn(w, 'Pause for everyone').trigger('click');
        await flushPromises();

        expect(w.emitted('pause')).toBeUndefined();
        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.tone).toBe('error');
    });

    it('seek: no wire, no local emit, one honest toast', async () => {
        const { w } = mountControls({ position: 100, connect: false });
        await btn(w, 'Rewind').trigger('click');
        await flushPromises();

        expect(w.emitted('seek')).toBeUndefined();
        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.tone).toBe('error');
    });

    it('the store records the undelivered command on its honest error channel', async () => {
        const { w, store } = mountControls({ isPlaying: false, connect: false });
        expect(store.error).toBeNull();
        await btn(w, 'Play for everyone').trigger('click');
        await flushPromises();

        // m13: the message now routes through the i18n catalog
        // (syncplay.commandNotDelivered); the LAW is that the error channel
        // carries an honest, human-readable record of the undelivered command.
        expect(store.error).toBe('Couldn’t deliver the SyncPlay command to the group.');
    });
});

// ── server-refused commands: the async leg of the same finding ────────────────

describe('SyncPlayControls — a syncplay_error frame from the server is surfaced (M-UI-12)', () => {
    /**
     * The second delivery truth the finding names: a frame CAN reach the wire
     * and still be refused — phlix-server `SyncPlayManager` answers
     * play/pause/seek from a non-host with `sendError(:1071/:1123/:1169)` —
     * legacy SCREAMING codes, `NOT_HOST` et al. The vendored `@phlix/syncplay`
     * client hands each one to `onError(code, message)`; before M-UI-12 that
     * callback only wrote the (injectable, host-silent) lifecycle logger and
     * the refusal died there.
     *
     * Localization goes through the EXISTING error-code catalog
     * (`src/i18n/errors.ts`, W4 doctrine): registered code → 7-locale catalog
     * text; unknown code → the localized generic. The server's English text is
     * never echoed (sanitized surface, per the contracts access order).
     */
    it('NOT_HOST renders the catalog message, not the server text', async () => {
        mountControls();
        socket().deliver({
            type: 'syncplay_error',
            error_code: 'NOT_HOST',
            message: 'Only the host can control playback',
        });
        await flushPromises();

        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.tone).toBe('error');
        expect(visibleToasts()[0]!.message).toBe('Only the group host can do that.');
        // The raw server debug string must not leak onto the user surface.
        expect(visibleToasts()[0]!.message).not.toContain('Only the host can control playback');
    });

    it('NOT_IN_GROUP renders its catalog message', async () => {
        mountControls();
        socket().deliver({ type: 'syncplay_error', code: 'NOT_IN_GROUP', message: 'You are not in a group' });
        await flushPromises();

        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.message).toBe('You are not in a watch group right now.');
    });

    it('an unregistered code falls back to the localized generic, never to server text', async () => {
        mountControls();
        socket().deliver({ type: 'syncplay_error', error_code: 'FUTURE_CODE', message: 'English debug detail' });
        await flushPromises();

        expect(visibleToasts()).toHaveLength(1);
        expect(visibleToasts()[0]!.message).toBe('The watch group refused that action.');
    });

    it('the listener is scoped to the component: after unmount a frame toasts nothing', async () => {
        const { w } = mountControls();
        w.unmount();
        socket().deliver({ type: 'syncplay_error', error_code: 'NOT_HOST', message: 'x' });
        await flushPromises();

        // This is the R12-07 posture restored: with no consumer installed the
        // frame degrades to the injectable logger, which the library keeps
        // silent by default — it does NOT toast from beyond the grave.
        expect(visibleToasts()).toHaveLength(0);
    });

    /**
     * S-player-046 (finding phlix-ui-player-060) — the component half of the
     * refcounted listener set. Two `SyncPlayControls` can be alive on one page
     * at the same time: the full Player and the persistent MiniPlayer dock
     * (PhlixApp.vue:99 states the coexistence in prose), and each mount owns
     * its own toast voice.
     *
     * The old module slot made that shape a bug twice over. Mount B OVERWROTE
     * mount A's registration (last writer won), so A stopped toasting; then A's
     * `onScopeDispose(() => setSyncPlayWireErrorListener(null))` cleared the
     * slot that held B's — the surviving surface lost its refusal voice
     * entirely, silently, and the frame degraded to the (host-silent) logger.
     * Both halves are pinned: co-mounts all hear, and one surface's teardown
     * cannot deafen another's.
     */
    it('two co-mounted surfaces BOTH toast one refusal, and unmounting one leaves the other hearing', async () => {
        const a = mountControls(); // registers A and dials the module socket
        mountControls({ connect: false }); // second surface, same live socket

        socket().deliver({ type: 'syncplay_error', error_code: 'NOT_HOST', message: 'x' });
        await flushPromises();
        expect(visibleToasts(), 'each mounted surface owns a voice').toHaveLength(2);

        // Tear down the FIRST mount — the shape that used to strip the survivor.
        a.w.unmount();
        useToastStore().clear(); // reset the ledger, keep the store

        socket().deliver({ type: 'syncplay_error', error_code: 'NOT_IN_GROUP', message: 'y' });
        await flushPromises();
        expect(visibleToasts(), 'the surviving surface still hears').toHaveLength(1);
        expect(visibleToasts()[0]!.message).toBe('You are not in a watch group right now.');
    });

    it('a frame while NOT mounted toasts nothing and does not throw', async () => {
        // Connection up, no component: the module-level listener slot is empty.
        useSyncPlayStore().currentSession = makeSession();
        bringUpConnection();
        expect(() =>
            socket().deliver({ type: 'syncplay_error', error_code: 'NOT_HOST', message: 'x' }),
        ).not.toThrow();
        expect(visibleToasts()).toHaveLength(0);
    });
});

// ── buffer-wait indicator and sync status ─────────────────────────────────────

describe('SyncPlayControls — sync status indicator', () => {
    it('reads SYNCED and shows no buffer-wait banner while in sync', () => {
        const { w } = mountControls({ session: makeSession({ state: 'paused' }) });
        expect(w.get('.syncplay-controls__status').classes()).toContain('syncplay-controls__status--synced');
        expect(w.get('.syncplay-controls__status-label').text()).toBe('Synced');
        expect(w.find('.syncplay-controls__wait').exists()).toBe(false);
    });

    it('reads RE-SYNCING and raises the buffer-wait banner while waiting', () => {
        const { w } = mountControls({ session: makeSession({ state: 'waiting' }) });
        expect(w.get('.syncplay-controls__status').classes()).toContain('syncplay-controls__status--re-syncing');
        expect(w.get('.syncplay-controls__status-label').text()).toBe('Re-syncing…');

        const wait = w.get('.syncplay-controls__wait');
        expect(wait.attributes('role')).toBe('status');
        expect(wait.attributes('aria-label')).toBe('Waiting for members…');
    });

    it('reads OUT OF SYNC when the drift exceeds the threshold', () => {
        const store = useSyncPlayStore();
        store.currentSession = makeSession({ state: 'playing', playbackPosition: 100, playbackRate: 1 });
        // The store's drift anchor is 0 (never anchored), so `elapsedSec` is the
        // whole unix epoch — comfortably past the 2s threshold in either direction.
        store.updateLocalPosition(100);
        bringUpConnection();

        const w = mount(SyncPlayControls, {
            props: { position: 100, duration: 7200, isPlaying: true },
            global: { provide: { apiBase: API_BASE } },
        });
        expect(store.syncStatus).toBe('outOfSync');
        expect(w.get('.syncplay-controls__status').classes()).toContain('syncplay-controls__status--outOfSync');
        expect(w.get('.syncplay-controls__status-label').text()).toBe('Out of sync');
    });

    /**
     * ⚠ The banner has TWO independent causes:
     * `isWaitingForBuffer = waitingForMembers || syncStatus === 're-syncing'`.
     * Mounting straight into `waiting` raises it via the SECOND disjunct without
     * the watcher ever running, so a suite that starts there proves nothing
     * about the latch. Every latch test below therefore mounts SYNCED and
     * transitions in, which is the only way the watcher fires.
     */
    it('the watcher LATCHES the wait banner on re-syncing and clears it on synced', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'paused' }) });
        expect(w.find('.syncplay-controls__wait').exists()).toBe(false);

        store.currentSession = makeSession({ state: 'waiting' });
        await flushPromises();
        expect(w.find('.syncplay-controls__wait').exists()).toBe(true);

        // …and back: 'paused' reads 'synced', which must clear the latch.
        store.currentSession = makeSession({ state: 'paused' });
        await flushPromises();
        expect(w.find('.syncplay-controls__wait').exists()).toBe(false);
    });

    /**
     * S283 — the banner used to carry a `__wait-members` span listing who was
     * still buffering. Nothing ever populated the ref behind it, so the span was
     * unreachable markup; it was removed rather than filled because no
     * per-member buffering signal exists on the wire. The control here is the
     * FIRST assertion: the banner really is up, so the absence below is the
     * span's absence and not the whole block's.
     */
    it('the raised banner carries the label and NOTHING that names members', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'paused' }) });
        store.currentSession = makeSession({ state: 'waiting' });
        await flushPromises();

        const banner = w.get('.syncplay-controls__wait');
        expect(banner.get('.syncplay-controls__wait-label').text()).toBe('Waiting for members…');
        expect(banner.findAll('span')).toHaveLength(1);
    });

    /**
     * phlix-ui-player-041 — INVERTED PIN. This test used to assert the OPPOSITE:
     * that the wait latch SURVIVED a transition to `outOfSync` (the watcher
     * cleared only on `synced`), which kept the transient "Waiting for
     * members…" banner up forever on a group that slipped out of sync while
     * we were waiting. The finding's law is that EVERY non-waiting status
     * clears the latch — outOfSync included. Renamed and re-asserted in the
     * same commit as the watcher fix; nothing was deleted.
     */
    it('the wait latch CLEARS on a transition to outOfSync (phlix-ui-player-041)', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'paused' }) });

        // Latch it for real, through the watcher.
        store.currentSession = makeSession({ state: 'waiting' });
        await flushPromises();
        expect(w.find('.syncplay-controls__wait').exists()).toBe(true);

        // 'playing' with an unanchored drift clock reads outOfSync, which is
        // a NON-waiting status: the latch must release, not linger. The
        // banner's other disjunct (syncStatus === 're-syncing') is false
        // here, so the whole block goes away.
        store.updateLocalPosition(0);
        store.currentSession = makeSession({ state: 'playing' });
        await flushPromises();
        expect(store.syncStatus).toBe('outOfSync');
        expect(w.find('.syncplay-controls__wait').exists()).toBe(false);
    });
});

// ── phlix-ui-player-011: reconnect-exhausted terminal banner ─────────────────

describe('SyncPlayControls — reconnect-exhausted banner', () => {
    /**
     * The store already mirrors the api module's park transition on
     * `reconnectExhausted` (CU-077) and hands out `retryRealtimeConnection()`
     * as the manual re-dial seam — but nothing rendered it, so a member whose
     * ladder exhausted saw stale UI with no way back. The terminal banner is
     * DISTINCT from the transient buffer-wait one: `role="alert"` (not
     * `role="status"`), no spinner, and a Retry affordance wired to the
     * store action.
     */
    it('raises a role=alert banner whose Retry reaches retryRealtimeConnection', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'paused' }) });
        expect(w.find('.syncplay-controls__reconnect').exists()).toBe(false);

        store.reconnectExhausted = true;
        await flushPromises();

        const banner = w.get('.syncplay-controls__reconnect');
        expect(banner.attributes('role')).toBe('alert');
        expect(banner.get('.syncplay-controls__reconnect-label').text()).toBe(
            'Couldn’t reconnect to the watch group.',
        );

        const spy = vi.spyOn(store, 'retryRealtimeConnection');
        await banner.get('button').trigger('click');
        expect(spy).toHaveBeenCalledTimes(1);
    });

    /** Transient and terminal are different failures and must look different. */
    it('keeps the transient wait banner and the terminal banner distinct', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'waiting' }) });
        // Transient only: re-syncing raises the spinner banner; the terminal
        // one stays away while the ladder still has budget.
        expect(w.find('.syncplay-controls__wait').exists()).toBe(true);
        expect(w.find('.syncplay-controls__wait').attributes('role')).toBe('status');
        expect(w.find('.syncplay-controls__reconnect').exists()).toBe(false);

        // Terminal only: back to synced (clearing the transient side), then
        // the park transition fires — the alert banner arrives, the spinner
        // banner does not come with it.
        store.currentSession = makeSession({ state: 'paused' });
        await flushPromises();
        store.reconnectExhausted = true;
        await flushPromises();
        expect(w.find('.syncplay-controls__reconnect').exists()).toBe(true);
        expect(w.find('.syncplay-controls__wait').exists()).toBe(false);
    });

    /**
     * Honest no-op leg, unmocked like the rest of this file: the mounted
     * connection is OPEN and never parked, so the REAL store action runs
     * through to `src/api/syncplay.ts` and returns `false` touching nothing
     * — the terminal banner stays up because no transition fire cleared it.
     */
    it('Retry without a parked ladder changes nothing', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'paused' }) });
        store.reconnectExhausted = true;
        await flushPromises();

        await w.get('.syncplay-controls__reconnect button').trigger('click');
        await flushPromises();
        expect(store.reconnectExhausted).toBe(true);
        expect(w.find('.syncplay-controls__reconnect').exists()).toBe(true);
    });
});

describe('SyncPlayControls — custody-starve rail (S-ui-once-44 / phlix-ui-once-010)', () => {
    afterEach(() => {
        setDefaultTokenStore(null);
    });

    /**
     * The custody fact rendered: alert-shaped, catalog-worded, and
     * deliberately WITHOUT a Retry affordance — retrying a custody property is
     * theater (the starve ends only when custody changes or a WS-ticket mint
     * lands, see the follow-on row on the step). The rail is distinct from
     * both the transient wait banner and the terminal reconnect banner, yet
     * reuses their alert class for visual weight.
     */
    it('renders the custody fact with no Retry affordance and follows the flag down', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'paused' }) });
        expect(w.find('.syncplay-controls__custody').exists()).toBe(false);

        store.syncPlayCustodyStarved = true;
        await flushPromises();

        const rail = w.get('.syncplay-controls__custody');
        expect(rail.attributes('role')).toBe('alert');
        expect(rail.get('.syncplay-controls__reconnect-label').text()).toBe(
            'Watch parties are unavailable under cookie sign-in.',
        );
        expect(rail.find('button').exists()).toBe(false); // no theater

        store.syncPlayCustodyStarved = false;
        await flushPromises();
        expect(w.find('.syncplay-controls__custody').exists()).toBe(false);
    });

    /** Either starved surface raises the same fact (the relay half). */
    it('lights from the hub relay side alone', async () => {
        const { w, store } = mountControls({ session: makeSession({ state: 'paused' }) });
        store.hubRelayCustodyStarved = true;
        await flushPromises();
        expect(w.find('.syncplay-controls__custody').exists()).toBe(true);
    });

    /**
     * The full chain, unmocked like the rest of this file: a REAL cookie-
     * custody dial through `src/api/syncplay.ts` flips the module latch, the
     * listener edge lands on the store mirror, the rail appears — no test
     * wrote a ref by hand.
     */
    it('the real cookie dial raises the rail through the store mirror', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        const { w } = mountControls({ session: makeSession({ state: 'paused' }), connect: false });
        expect(w.find('.syncplay-controls__custody').exists()).toBe(false);

        openSyncPlayConnection(ROOM); // real dial -> real announce -> listener edge
        await flushPromises();

        expect(w.find('.syncplay-controls__custody').exists()).toBe(true);
    });

    /** Seed path: an announce that predates store setup is still visible. */
    it('seeds the rail when the condition was announced before mount', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        openSyncPlayConnection(ROOM); // announces before any store exists

        const { w } = mountControls({ session: makeSession({ state: 'paused' }), connect: false });
        expect(w.find('.syncplay-controls__custody').exists()).toBe(true);
    });
});

// ── S-player-046 (findings phlix-ui-player-040 / 041): the shape of the call ──
//
// These two legs are about SHAPE, not behavior, so they cannot be convicted by
// a runtime assertion — an `await` on a function that returns `undefined`
// behaves exactly like no await, and a leading dummy `''` is invisible once the
// callee ignores it. Both were greppable invariants before this step and both
// are cheap to hold mechanically, following the house precedent for the
// zero-`!` invariant (phlix-ui-player-043) and the source scans in
// `SyncPlayOverlay.test.ts`. The files are read with comments stripped so the
// prose above — which has to NAME the old shapes to explain them — cannot arm
// the census.

describe('S-player-046 — the wire surface keeps its honest shape', () => {
    const read = (file: string): string =>
        readFileSync(new URL(file, import.meta.url), 'utf8')
            .replace(/<!--[\s\S]*?-->/g, '')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/^\s*\/\/.*$/gm, '');

    const controls = read('./SyncPlayControls.vue');
    const player = read('../Player.vue');
    const miniPlayer = read('../MiniPlayer.vue');
    const store = read('../../stores/useSyncPlayStore.ts');

    it('SyncPlayControls never awaits a sync-returning send (041)', () => {
        // The old `await syncPlay.sendCommand(...)` implied a delivery
        // confirmation that does not exist at this layer.
        expect(controls).not.toMatch(/\bawait\s+syncPlay\.(sendCommand|notifyTransportCommand)\b/);
        // Anti-vacuity: the arms the rule is about are actually present, so a
        // renamed function could not pass this by matching nothing.
        expect(controls).toMatch(/syncPlay\.sendCommand\(/);
    });

    it('the store declares both send legs as void, so an await would lie again (041)', () => {
        expect(store).toMatch(/function sendCommand\(\s*\n?\s*type: SyncPlayPlaybackCommand/);
        expect(store).toMatch(/function notifyTransportCommand\(\s*\n?\s*type: SyncPlayPlaybackCommand/);
    });

    it('no call site passes a dummy apiBase (040)', () => {
        for (const [name, source] of [
            ['SyncPlayControls.vue', controls],
            ['Player.vue', player],
            ['MiniPlayer.vue', miniPlayer],
        ] as const) {
            expect(source, `${name}: a dummy '' first argument is back`).not.toMatch(
                /(sendCommand|notifyTransportCommand)\(\s*''/,
            );
        }
        // And the store itself no longer declares the dead parameter.
        expect(store).not.toMatch(/function (sendCommand|notifyTransportCommand)\(\s*\n?\s*_apiBase/);
    });

    it('the components still route their transport events through the store (anti-vacuity)', () => {
        // If the call sites above were ever DELETED, the greps would go green
        // for the wrong reason; this pins that the surface they guard exists.
        expect(player).toMatch(/syncPlay\.notifyTransportCommand\(/);
        expect(miniPlayer).toMatch(/syncPlay\.notifyTransportCommand\(/);
    });
});
