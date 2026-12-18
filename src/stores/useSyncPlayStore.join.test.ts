/**
 * S276 — `useSyncPlayStore.joinRoom()` end-to-end against the REAL route set.
 *
 * There is no `vi.mock('../api/syncplay')` here on purpose. The store drives the
 * real `SyncPlayApi`, which drives the real `ApiClient`, which fetches through
 * {@link makeSyncPlayServer} — a fake that serves ONLY the five routes
 * phlix-server registers and 404s everything else. `ApiClient` throws on any
 * non-ok response, so if any awaited call in the join path names an unserved url
 * the join rejects and these tests red.
 *
 * That is the whole point: the pre-existing SyncPlay tests stubbed
 * `getMembers()` into success, which is exactly how a join path that could never
 * complete against a live server stayed green.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useSyncPlayStore, resolveMemberName } from './useSyncPlayStore';
import { useAuthStore } from './useAuthStore';
import { closeSyncPlayConnection } from '../api/syncplay';
import { makeSyncPlayServer, type FakeSyncPlayServer } from '../api/test/syncplayServer';
import type { AuthUser } from '../api/client';

const BASE = 'https://media.example.com';
const GROUP_ID = 'sp_abc123';

// ── stable global seams ───────────────────────────────────────────────────────
//
// `getSyncPlayApi()` memoises ONE `SyncPlayApi` per module instance, and
// `ApiClient` binds `globalThis.fetch` at CONSTRUCTION. So the global must be a
// stable function installed before the first `joinRoom()` — it delegates to a
// per-test server rather than being swapped, or the memoised client would keep
// whichever fetch the first test happened to install.

let server: FakeSyncPlayServer | null = null;

globalThis.fetch = ((url: string, init?: RequestInit): Promise<Response> => {
    if (!server) return Promise.reject(new Error('no fake SyncPlay server installed'));
    return server.fetch(url, init);
}) as unknown as typeof fetch;

/** A WebSocket that connects to nothing — jsdom would otherwise dial :8097 for real. */
const sockets: FakeWebSocket[] = [];

class FakeWebSocket {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSING = 2;
    static readonly CLOSED = 3;

    readyState = FakeWebSocket.OPEN;
    onopen: (() => void) | null = null;
    onmessage: ((e: MessageEvent) => void) | null = null;
    onclose: (() => void) | null = null;
    onerror: ((e: unknown) => void) | null = null;
    readonly sent: string[] = [];

    constructor(readonly url: string) {
        sockets.push(this);
    }

    send(data: string): void {
        this.sent.push(data);
    }

    close(): void {
        this.readyState = FakeWebSocket.CLOSED;
    }
}

globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;

beforeEach(() => {
    setActivePinia(createPinia());
    server = makeSyncPlayServer(BASE);
    sockets.length = 0;
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
    closeSyncPlayConnection();
    vi.restoreAllMocks();
});

describe('useSyncPlayStore.joinRoom — against the registered routes only', () => {
    it('completes the join with no stubbed /members response', async () => {
        const store = useSyncPlayStore();

        // Must not reject. Before S276 this threw `ApiError: Not found` from the
        // pre-join `getMembers()`, and the assertions below were unreachable.
        await expect(store.joinRoom(BASE, GROUP_ID)).resolves.toBeUndefined();

        expect(store.error).toBeNull();
        expect(store.isLoading).toBe(false);
        expect(store.isInRoom).toBe(true);
        expect(store.currentSession).not.toBeNull();
        expect(store.currentSession!.id).toBe(GROUP_ID);
        expect(store.currentSession!.state).toBe('playing');
        // S441 — wire ms (the fake server's join `playback_position: 123`)
        // decodes to UI-internal seconds at the api boundary.
        expect(store.currentSession!.playbackPosition).toBe(123 / 1000);
    });

    it('issues exactly one request — the join — and nothing else', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);

        // Denominator stated: 1. The vestigial pre-join member fetch is gone, so
        // re-adding it would make this 2 and red the test.
        expect(server!.requests).toHaveLength(1);
        expect(server!.requests[0]).toMatchObject({
            method: 'POST',
            path: `/api/v1/syncplay/groups/${GROUP_ID}/join`,
            status: 200,
        });
        // No request 404'd — a 404 anywhere in the path would have thrown.
        expect(server!.requests.filter((r) => r.status !== 200)).toEqual([]);
    });

    it('populates members from the joined group state', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);

        // Alice and Bob were already in the room; the third entry is US. Nobody
        // is signed in in this test, so no `memberName` goes on the body and the
        // server's own `'Guest'` fallback names the joiner — which is exactly
        // what every real user saw before S285 (see the signed-in case below).
        expect(store.members.map((m) => m.name)).toEqual(['Alice', 'Bob', 'Guest']);
        expect(store.onlineMembers).toHaveLength(3);
    });

    it('opens the WebSocket — which never happened while the join threw', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);

        expect(sockets).toHaveLength(1);
        expect(sockets[0]!.url).toContain(`room=${GROUP_ID}`);
        expect(sockets[0]!.url).toContain(':8097');
    });

    /**
     * The non-inertness control. "The join resolved" must be able to FAIL, or
     * every assertion above would pass against a store that swallowed errors and
     * `resolves.toBeUndefined()` would be worthless.
     *
     * Note the id cannot be the seam: `encodeURIComponent` means even `'a/b'`
     * goes out as `a%2Fb`, one legal segment. So the SERVER is the seam — the
     * join route is unregistered, which is exactly the shape of the S276 defect
     * (an awaited call to a route nobody serves).
     */
    it('still rejects when the awaited route is not served', async () => {
        server = makeSyncPlayServer(BASE, { omit: ['POST /api/v1/syncplay/groups/{id}/join'] });
        const store = useSyncPlayStore();

        await expect(store.joinRoom(BASE, GROUP_ID)).rejects.toThrow();
        expect(store.isInRoom).toBe(false);
        expect(store.error).not.toBeNull();
        expect(store.isLoading).toBe(false);
        expect(server.requests.some((r) => r.status === 404)).toBe(true);
        expect(sockets).toHaveLength(0);
    });
});

// ── M-UI-14: the store's half of the password gate ──────────────────────────
describe('useSyncPlayStore — password gate (M-UI-14)', () => {
    it('a first join of a locked group without the credential REJECTS with the 400 visible', async () => {
        server = makeSyncPlayServer(BASE, { groupPassword: 'hunter2' });
        const store = useSyncPlayStore();

        await expect(store.joinRoom(BASE, GROUP_ID)).rejects.toThrow();
        expect(store.isInRoom).toBe(false);
        const join = server.requests.find((r) => r.path.endsWith('/join'))!;
        expect(join.status).toBe(400);
        expect(sockets).toHaveLength(0); // refusal never opens the realtime side
    });

    it('the credential rides the join body and a re-join then bypasses the gate', async () => {
        server = makeSyncPlayServer(BASE, { groupPassword: 'hunter2' });
        const store = useSyncPlayStore();

        await store.joinRoom(BASE, GROUP_ID, 'hunter2');
        const first = server.requests.find((r) => r.path.endsWith('/join'))!;
        expect(first.status).toBe(200);
        expect(first.body).toMatchObject({ password: 'hunter2' });

        // Membership is presence: the SAME member re-joining needs no
        // credential — `SyncPlayManager` skips the gate for existing members,
        // and the fake models that law, so an uncredentialed re-join that
        // still 400s would mean we re-implemented the door wrong client-side.
        closeSyncPlayConnection();
        server.requests.length = 0;
        await store.joinRoom(BASE, GROUP_ID);
        const again = server.requests.find((r) => r.path.endsWith('/join'))!;
        expect(again.status).toBe(200);
        expect(again.body ?? {}).not.toHaveProperty('password');
    });

    it('createAndJoinRoom with a gate locks the group server-side (has_password flips)', async () => {
        const store = useSyncPlayStore();
        await store.createAndJoinRoom(BASE, { name: 'Locked Night', password: 'hunter2' });

        const create = server!.requests.find((r) => r.path === '/api/v1/syncplay/groups')!;
        expect(create.body).toMatchObject({ password: 'hunter2' });
        // The listing row for OUR group now reads locked — the SAME served
        // signal every other client's picker keys the lock icon off.
        server!.requests.length = 0;
        await store.leaveRoom(BASE);
        const api = (await import('../api/syncplay')).getSyncPlayApi(BASE);
        const rows = await api.listGroups();
        expect(rows.find((r) => r.id === GROUP_ID)!.isPublic).toBe(false);
    });
});

describe('useSyncPlayStore.createAndJoinRoom — against the registered routes only', () => {
    it('creates then joins with a real group id', async () => {
        const store = useSyncPlayStore();
        await expect(
            store.createAndJoinRoom(BASE, { name: 'Movie Night' }),
        ).resolves.toBeUndefined();

        expect(store.currentRoom!.id).toBe(GROUP_ID);
        expect(store.currentSession!.id).toBe(GROUP_ID);
        // A group you just CREATED holds only you: `createGroup()` adds the
        // creator and nobody else, and the join that immediately follows is the
        // same member joining their own group. Alice and Bob belong to the
        // pre-existing room the join-by-id tests use, not to this one.
        expect(store.members).toHaveLength(1);
        // Two requests: POST /groups then POST /groups/{id}/join. If `createRoom`
        // returned a room with an undefined id, the join would have gone to
        // `/groups/undefined/join` — which the fake server still MATCHES (it is a
        // legal `{id}`), so the id is asserted directly above rather than inferred
        // from the absence of a 404.
        expect(server!.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
            'POST /api/v1/syncplay/groups',
            `POST /api/v1/syncplay/groups/${GROUP_ID}/join`,
        ]);
    });
});

/**
 * S287 — the host of a room got no realtime sync at all.
 *
 * ⚠ Read the assertions, not the titles. `createAndJoinRoom()` **already
 * resolved** before this step: it created the group, joined it, and populated
 * `members` — every REST-level assertion in the describe above passed against
 * the broken code. What it never did was call `openSyncPlayConnection()`, so the
 * one member guaranteed to be in the room received no remote play/pause, no
 * `playback_sync` broadcasts and no reconnect ladder until they left and
 * re-joined by bare id. "It resolved" is therefore worthless here; the only
 * statement worth making is about the SOCKET.
 *
 * The two paths are asserted SIDE BY SIDE and both must be 1. `sockets` is
 * populated by a `FakeWebSocket` constructor; a harness where that seam has come
 * loose records nothing, and a create-only `toHaveLength(1)` would then read as a
 * failure of the fix rather than of the harness — while a create-only
 * `not.toHaveLength(0)` would read as a PASS for both. The rejecting cases below
 * are the other half: they prove `sockets` can hold 0 on this same harness, so
 * `toHaveLength(1)` is not something every run produces regardless.
 */
describe('S287 — BOTH join-performing paths open the realtime WebSocket', () => {
    it('CONTROL — joinRoom (the path that always worked) opens it', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);

        expect(sockets).toHaveLength(1);
        expect(sockets[0]!.url).toContain(`room=${GROUP_ID}`);
        expect(sockets[0]!.url).toContain(':8097');
    });

    it('createAndJoinRoom opens it too — for the room it just created', async () => {
        const store = useSyncPlayStore();
        await store.createAndJoinRoom(BASE, { name: 'Movie Night' });

        expect(sockets).toHaveLength(1);
        // Not merely "a socket": the socket for the CREATED group. A connection
        // dialled with an empty or `undefined` room id would satisfy a bare
        // length check and sync the host to nothing.
        expect(sockets[0]!.url).toContain(`room=${GROUP_ID}`);
        expect(sockets[0]!.url).toContain(':8097');
    });

    it('…and the creator gets the drift anchor a joiner gets', async () => {
        const store = useSyncPlayStore();
        await store.createAndJoinRoom(BASE, { name: 'Movie Night' });

        // `driftAmount` extrapolates from the moment of the last server anchor.
        // The create path never set one, so it extrapolated from epoch 0 — over
        // fifty years of "elapsed" playback, putting `syncStatus` permanently at
        // `outOfSync` and making Player.vue seek on the first session change.
        expect(store.currentSession!.state).toBe('playing');
        // Sit exactly where the group says it is; with the anchor set, drift is
        // then the elapsed test time (~0 s). Without it, `Date.now() - 0` makes
        // the extrapolated "expected position" ~1.7e9 seconds and drift is 1.7e9.
        store.updateLocalPosition(store.currentSession!.playbackPosition);
        expect(Math.abs(store.driftAmount)).toBeLessThan(1);
        expect(store.syncStatus).toBe('synced');
    });

    it('NEGATIVE CONTROL — a failed create opens no socket', async () => {
        server = makeSyncPlayServer(BASE, { omit: ['POST /api/v1/syncplay/groups'] });
        const store = useSyncPlayStore();

        await expect(
            store.createAndJoinRoom(BASE, { name: 'Movie Night' }),
        ).rejects.toThrow();
        expect(sockets).toHaveLength(0);
    });

    it('NEGATIVE CONTROL — a create whose JOIN is unserved opens no socket', async () => {
        server = makeSyncPlayServer(BASE, { omit: ['POST /api/v1/syncplay/groups/{id}/join'] });
        const store = useSyncPlayStore();

        await expect(
            store.createAndJoinRoom(BASE, { name: 'Movie Night' }),
        ).rejects.toThrow();
        // The create succeeded, so this is not "nothing happened" — the
        // rollback leave ran and the socket still must not be open.
        //
        // S-ui-player-19 / phlix-ui-player-023 CONTRACT-FLIP (disclosed): this
        // used to read [200, 404]. A create whose JOIN failed now best-effort
        // leaves the just-created room instead of abandoning it, so the status
        // tail gains the rollback's own 200 — and the list is upgraded to a
        // method+path equality check so the leave is pinned to the CREATED id,
        // not just to "some request happened".
        //
        // ui-player-070 / phlix-ui__player::S-player-029 CONTRACT-FLIP
        // (disclosed): the `currentRoom` line below used to read
        // `store.currentRoom!.id).toBe(GROUP_ID)` — the ghost itself. A
        // rejected join must leave the store as if the attempt never
        // happened: null room, no socket. The request tail is unchanged.
        expect(server.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
            'POST /api/v1/syncplay/groups',
            `POST /api/v1/syncplay/groups/${GROUP_ID}/join`,
            `POST /api/v1/syncplay/groups/${GROUP_ID}/leave`,
        ]);
        expect(server.requests.map((r) => r.status)).toEqual([200, 404, 200]);
        expect(store.currentRoom).toBeNull();
        expect(sockets).toHaveLength(0);
    });
});

describe('useSyncPlayStore.refreshMembers / refreshState — against the registered routes only', () => {
    it('refreshMembers reads the group-state route and yields members', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);
        store.currentRoom = { id: GROUP_ID, name: 'Movie Night', isPublic: true, memberCount: 2 };
        store.members = [];

        await expect(store.refreshMembers(BASE)).resolves.toBeUndefined();
        // The join above put us in the group, so a later refresh reads us back
        // out of it — a member who disappeared on the next refresh would be a
        // fake nobody has to write.
        expect(store.members.map((m) => m.name)).toEqual(['Alice', 'Bob', 'Guest']);
        expect(server!.requests.at(-1)).toMatchObject({
            method: 'GET',
            path: `/api/v1/syncplay/groups/${GROUP_ID}`,
            status: 200,
        });
    });

    it('refreshState reads the group-state route', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);

        await expect(store.refreshState(BASE)).resolves.toBeUndefined();
        expect(server!.requests.at(-1)).toMatchObject({
            method: 'GET',
            path: `/api/v1/syncplay/groups/${GROUP_ID}`,
            status: 200,
        });
        // S441 — the refresh reads the same wire-ms field; seconds at the store.
        expect(store.currentSession!.playbackPosition).toBe(123 / 1000);
    });

    it('leaveRoom posts the leave route and clears the session', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);
        store.currentRoom = { id: GROUP_ID, name: 'Movie Night', isPublic: true, memberCount: 2 };

        await expect(store.leaveRoom(BASE)).resolves.toBeUndefined();
        expect(server!.requests.at(-1)).toMatchObject({
            method: 'POST',
            path: `/api/v1/syncplay/groups/${GROUP_ID}/leave`,
            status: 200,
        });
        expect(store.isInRoom).toBe(false);
        expect(store.members).toEqual([]);
    });
});

// ── S285: the signed-in account's name reaches the room ───────────────────────

/** Put a user in the auth store without going near `/auth/me`. */
function signIn(user: Partial<AuthUser>): void {
    useAuthStore().user = { id: 'u-1', ...user } as AuthUser;
}

/**
 * The `member_name` field of the `GROUP_JOIN` frame the socket actually sent.
 *
 * @phlix/syncplay serializes flat — `{ type, group_id, member_id, member_name }` —
 * so this reads the shipped wire shape, not a re-derivation of it.
 */
function joinFrameMemberName(): unknown {
    const frames = sockets.flatMap((s) => s.sent.map((raw) => JSON.parse(raw) as Record<string, unknown>));
    const join = frames.find((f) => f['type'] === 'syncplay_group_join');
    expect(join, 'no GROUP_JOIN frame was sent').toBeDefined();
    return join!['member_name'];
}

describe('useSyncPlayStore — the joining member carries the account name', () => {
    it('sends the account name on the REST body AND gets it back as a member', async () => {
        signIn({ name: 'Ada Lovelace', username: 'ada', email: 'ada@example.com' });
        const store = useSyncPlayStore();

        await store.joinRoom(BASE, GROUP_ID);

        // 1. On the wire.
        expect(server!.requests[0]!.body).toEqual({ memberName: 'Ada Lovelace' });
        // 2. Back out of the server's response, into the store the UI renders.
        //    'Ada Lovelace' is not in the fixture — it can only have arrived by
        //    the round trip.
        expect(store.members.map((m) => m.name)).toEqual(['Alice', 'Bob', 'Ada Lovelace']);
        expect(store.members.some((m) => m.name === 'Guest')).toBe(false);
    });

    /**
     * ⚠ These two are a PAIR and must stay one. `api/syncplay.ts` remembers the
     * member name in a module-level singleton that `closeSyncPlayConnection()`
     * deliberately does not clear (it is a tab identity), so a single test that
     * asserts one name cannot tell "the account name was passed" from "some name
     * was left over". Two different accounts, two different frames, same module.
     */
    it('sends the same name on the WebSocket GROUP_JOIN frame', async () => {
        signIn({ name: 'Ada Lovelace' });
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);

        // The socket only joins once `onopen` fires.
        sockets[0]!.onopen?.();

        // The WS worker keeps its OWN member table, so a name that travelled only
        // on the REST body would still leave the realtime side calling this member
        // 'Anonymous'.
        expect(joinFrameMemberName()).toBe('Ada Lovelace');
    });

    it('…and it TRACKS the account rather than being a constant', async () => {
        signIn({ name: 'Grace Hopper' });
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);
        sockets[0]!.onopen?.();

        expect(joinFrameMemberName()).toBe('Grace Hopper');
    });

    it('CONTROL — signed out, nothing is sent and the SERVER names the member', async () => {
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);

        expect(server!.requests[0]!.body).toBeNull();
        expect(store.members.map((m) => m.name)).toEqual(['Alice', 'Bob', 'Guest']);
        // The WS frame is NOT asserted here: `syncPlayMemberName` survives across
        // tests in this file, so a signed-out join can legitimately still carry
        // the previous tab identity. The `'Anonymous'` fallback is proved against
        // a freshly imported module in `api/syncplay.ws.test.ts`.
    });

    it('createAndJoinRoom names the creator on the create body too', async () => {
        signIn({ name: 'Ada Lovelace' });
        const store = useSyncPlayStore();

        await store.createAndJoinRoom(BASE, { name: 'Movie Night' });

        // S288: this `toEqual` is exact-key — a re-introduced `isPublic`/
        // `description` spread onto the create body reddens it. The server
        // consumes `name`/`memberName` here and NOTHING else; the old body also
        // carried the two fields it threw away.
        expect(server!.requests.map((r) => r.body)).toEqual([
            { name: 'Movie Night', memberName: 'Ada Lovelace' },
            { memberName: 'Ada Lovelace' },
        ]);
        // The creator is the host of the group `createRoom` returned — proving the
        // name reached the CREATE call, not only the join that followed it.
        expect(store.members.some((m) => m.name === 'Ada Lovelace')).toBe(true);
    });

    describe('resolveMemberName — which field of the account is used', () => {
        it('prefers name, then username, then email', () => {
            signIn({ name: 'Ada Lovelace', username: 'ada', email: 'ada@example.com' });
            expect(resolveMemberName()).toBe('Ada Lovelace');

            useAuthStore().user = { id: 'u-1', username: 'ada', email: 'ada@example.com' } as AuthUser;
            expect(resolveMemberName()).toBe('ada');

            useAuthStore().user = { id: 'u-1', email: 'ada@example.com' } as AuthUser;
            expect(resolveMemberName()).toBe('ada@example.com');
        });

        it('skips blank fields rather than sending whitespace as a display name', () => {
            signIn({ name: '   ', username: '', email: 'ada@example.com' });
            expect(resolveMemberName()).toBe('ada@example.com');
        });

        it('trims, so a padded name does not render padded', () => {
            signIn({ name: '  Ada Lovelace  ' });
            expect(resolveMemberName()).toBe('Ada Lovelace');
        });

        it('is undefined with no user, and with a user carrying nothing usable', () => {
            expect(resolveMemberName()).toBeUndefined();
            signIn({});
            expect(resolveMemberName()).toBeUndefined();
        });
    });
});

describe('audit #2 — a remote play pins the playback rate back to 1', () => {
    it('joined-while-paused: the play reducer restores playbackRate (drift must not freeze at 0×)', () => {
        const store = useSyncPlayStore();
        // Sit at the exact state the old code stranded a joiner in: paused, rate 0.
        store.currentSession = {
            ...store.currentSession!,
            state: 'paused',
            playbackPosition: 10,
            playbackRate: 0,
        } as typeof store.currentSession;

        store.onRemoteStateUpdate({ type: 'play', position: 42, issuedBy: 'peer', issuedAt: '2026-01-01T00:00:00Z' });

        // Without the fix: state flips to playing but the rate stays 0, so
        // driftAmount extrapolates the expected position at 0× (frozen anchor)
        // and syncStatus flaps false `outOfSync`.
        expect(store.currentSession!.state).toBe('playing');
        expect(store.currentSession!.playbackRate).toBe(1);

        // An explicit rate on the command still wins.
        store.onRemoteStateUpdate({ type: 'play', position: 43, rate: 2, issuedBy: 'peer', issuedAt: '2026-01-01T00:00:00Z' });
        expect(store.currentSession!.playbackRate).toBe(2);
    });

    it('through the REAL inbound adapter: a peer PlaybackState(is_playing) frame restores the rate', async () => {
        // The adapter (api/syncplay.ts onPlaybackSync) only synthesizes
        // play/pause — a 'sync' arm with a rate never arrives on this path,
        // which is why the reducer itself must own the default.
        const store = useSyncPlayStore();
        await store.joinRoom(BASE, GROUP_ID);
        store.currentSession = {
            ...store.currentSession!,
            state: 'paused',
            playbackRate: 0,
        } as typeof store.currentSession;

        const sock = sockets.at(-1)!;
        sock.onopen?.();
        // The server's join-ack. @phlix/syncplay v0.1.8's grouped-delivery law
        // (LW-044, SPEC §4) refuses play/pause/seek/sync fan-out received while
        // the client is ungrouped — the fold of this frame is what makes the
        // client a room member, exactly as on the live :8097 wire (the server
        // answers syncplay_group_join with it). Skipping it would measure the
        // refusal instead of the rate-restore law this test names.
        sock.onmessage?.({
            data: JSON.stringify({
                type: 'syncplay_group_state',
                group: {
                    group_id: GROUP_ID,
                    group_name: 'Movie Night',
                    members: [{ id: 'peer-1', name: 'Peer', joined_at: 1_700_000_000 }],
                    member_count: 1,
                    host_id: 'peer-1',
                    playback_position: 0,
                },
            }),
        } as MessageEvent);
        sock.onmessage?.({
            data: JSON.stringify({
                type: 'syncplay_playback_sync',
                member_id: 'peer-1',
                position: 60_000, // ms on the wire
                is_playing: true,
            }),
        } as MessageEvent);

        expect(store.currentSession!.state).toBe('playing');
        expect(store.currentSession!.playbackRate).toBe(1);
        expect(store.currentSession!.playbackPosition).toBe(60); // converted to seconds
    });
});
