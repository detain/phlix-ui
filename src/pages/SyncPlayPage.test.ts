/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * S160 — `src/pages/SyncPlayPage.vue`, the USER-facing group-watch page routed at
 * `/app/syncplay` by `createPhlixApp.ts`. It shipped with no test file at all and
 * measured 0/65 lines the moment S139 replaced the coverage allow-list with a
 * whole-tree glob.
 *
 * ⚠ There are TWO files named `SyncPlayPage.vue`. This suite covers the one under
 * `src/pages/`; `src/pages/admin/SyncPlayPage.vue` is a DIFFERENT component with
 * its own `src/pages/admin/SyncPlayPage.test.ts` and sat at ~97% the whole time.
 * Testing the admin one here would look green and prove nothing, so the first
 * describe block below pins the identity of the import as a real assertion rather
 * than a comment.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
// S-player-043 clause 3: the structural pin reads the shipped page source as
// data (house census idiom, `SyncPlayOverlay.test.ts:143`).
import { readFileSync } from 'node:fs';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
// S-player-043: `ROSTER_POLL_MS` is the page's OWN exported cadence literal
// (module-scope `<script>`), so the poll pins drive the number the shipped
// timer is armed with instead of a 10 000 this file re-typed — and
// `syncStatusView` is the single status map the page and the Overlay share, so
// the clause-3 mirror pin asserts equality with the real symbol rather than
// with a copy of its table.
import SyncPlayPage, { ROSTER_POLL_MS } from './SyncPlayPage.vue';
import { syncStatusView, type SyncPlayStatusView } from '../components/syncplay/SyncPlayOverlay.vue';
import AdminSyncPlayPage from './admin/SyncPlayPage.vue';
import Button from '../components/ui/Button.vue';
import Icon from '../components/Icon.vue';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import { useToastStore } from '../stores/useToastStore';
import type { SyncPlaySession, SyncPlayUser } from '../types/syncplay';

// `getSyncPlayApi` is what every store action reaches the network through, so the
// page's own `refresh()` / `leaveRoom()` calls are observable here without a fetch.
const getState = vi.fn();
const getMembers = vi.fn();
const leaveRoomApi = vi.fn(async (_roomId: string) => undefined);
const closeConnection = vi.fn();

vi.mock('../api/syncplay', () => ({
  getSyncPlayApi: vi.fn(() => ({
    getState: (sessionId: string) => getState(sessionId),
    getMembers: (roomId: string) => getMembers(roomId),
    leaveRoom: (roomId: string) => leaveRoomApi(roomId),
  })),
  openSyncPlayConnection: vi.fn(),
  closeSyncPlayConnection: () => closeConnection(),
  sendSyncPlayCommand: vi.fn(),
  sendSyncPlayStateUpdate: vi.fn(),
  // CU-077: the store registers the parked-state listener during setup(), so
  // this mock must carry the seam (and the host-retry door it backs).
  setSyncPlayReconnectListener: vi.fn(),
  retrySyncPlayConnection: vi.fn(() => false),
  // S-ui-once-44: likewise the custody-starve seam (mirror + seed read).
  setSyncPlayCustodyStarveListener: vi.fn(),
  isSyncPlayCustodyStarved: () => false,
  // S-ui-once-44 fix1: complete the a0323031a-era rotation this block owes —
  // leaveRoom() installs the authority-yield seam (S-ui-player-11), so the
  // mock must carry it or the mock swallows the setup() call as undefined.
  setSyncPlayWireRefuseListener: vi.fn(),
  // S-player-046 (finding phlix-ui-player-060): same rotation law, one more
  // time. The store now mirrors the malformed-frame count during setup(), so it
  // reads the counter for its seed and installs the announce seam. Without
  // these two the mock throws on the seed read and every test in this file dies
  // at mount — a page test has no business asserting on wire diagnostics, so the
  // seed is a healthy zero and the installer swallows the callback.
  getSyncPlayParseErrorCount: () => 0,
  setSyncPlayParseErrorListener: vi.fn(),
}));

const API_BASE = 'https://media.test';

function makeSession(over: Partial<SyncPlaySession> = {}): SyncPlaySession {
  return {
    id: 'sess-1',
    roomId: 'room-1',
    createdBy: 'user-1',
    createdAt: '2026-01-01T00:00:00Z',
    state: 'paused',
    currentMediaId: null,
    playbackPosition: 0,
    playbackRate: 1,
    serverTime: 0,
    lastSync: '2026-01-01T00:00:00Z',
    activeUsers: [],
    roles: {},
    ...over,
  };
}

function makeUser(over: Partial<SyncPlayUser> = {}): SyncPlayUser {
  return {
    id: 'u1',
    name: 'Ada',
    role: 'owner',
    isOnline: true,
    lastSeen: '2026-01-01T00:00:00Z',
    ...over,
  };
}

function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/app/syncplay', name: 'syncplay', component: { template: '<div/>' } }],
  });
}

/**
 * `SyncPlayModal` is stubbed rather than rendered: its `modelValue` watcher fires
 * `loadPublicRooms()` against a `new SyncPlayApi(...)` it constructs itself, which
 * is not the seam this page owns. What the page IS responsible for is the two
 * props it hands down — `modelValue` and `prefilledRoomId` — so the stub declares
 * them and the tests read them back.
 */
const ModalStub = {
  name: 'SyncPlayModal',
  props: ['modelValue', 'prefilledRoomId'],
  emits: ['update:modelValue', 'joined'],
  template: '<div class="modal-stub" />',
};

async function mountPage(
  opts: {
    query?: string;
    session?: SyncPlaySession | null;
    room?: { id: string; name: string; isPublic: boolean; memberCount: number } | null;
    members?: SyncPlayUser[];
    error?: string | null;
    isLoading?: boolean;
    /**
     * Runs after the store is seeded but BEFORE `mount()`. `refresh()` fires from
     * `onMounted`, so a spy installed after mounting would always observe zero
     * calls and pass vacuously — anything asserting on the mount-time refresh must
     * hook in here.
     */
    beforeMount?: (store: ReturnType<typeof useSyncPlayStore>) => void;
    /**
     * Skip the helper's own `await flushPromises()`. Needed by the fake-timer
     * pins below: VTU's `flushPromises` schedules a `setImmediate`
     * (`@vue/test-utils/dist/vue-test-utils.cjs.js:6059-6063`) and vitest's
     * default `fakeTimers.toFake` fakes `setImmediate`, so awaiting it with no
     * timer advance hangs to the 30 s budget. A caller that passes `false`
     * settles with `await vi.advanceTimersByTimeAsync(0)` instead — the house
     * shape (`NetworkHealthIndicator.test.ts:139-142`).
     */
    flush?: boolean;
  } = {},
): Promise<{ w: VueWrapper; store: ReturnType<typeof useSyncPlayStore>; router: Router }> {
  setActivePinia(createPinia());
  const store = useSyncPlayStore();
  // Seed store state BEFORE mount — `onMounted` reads `isInRoom`/`currentRoom`.
  if (opts.session !== undefined) store.currentSession = opts.session;
  if (opts.room !== undefined) store.currentRoom = opts.room as never;
  if (opts.members !== undefined) store.members = opts.members;
  if (opts.error !== undefined) store.error = opts.error;
  if (opts.isLoading !== undefined) store.isLoading = opts.isLoading;

  // `onMounted` → `refresh()` → `refreshState()`/`refreshMembers()` OVERWRITE the
  // seeded session and member list with whatever the API returns, so the mocks
  // have to echo the seed back or every "active room" assertion would be reading
  // the `beforeEach` defaults instead of the fixture. (`refreshState` also
  // re-anchors the drift clock to `Date.now()`.)
  //
  // The echo must be a fresh OBJECT, not `opts.session` itself: assigning a ref
  // its own current value does not trigger, and `driftAmount` closes over a plain
  // `let _lastDriftCaptureMs` (not a ref) that nothing can invalidate on its own —
  // so re-using the identity leaves `syncStatus` cached from the pre-refresh
  // evaluation, when the anchor was still 0.
  if (opts.session) getState.mockResolvedValue({ ...opts.session });
  if (opts.members) getMembers.mockResolvedValue([...opts.members]);

  opts.beforeMount?.(store);

  const router = makeRouter();
  await router.push(`/app/syncplay${opts.query ?? ''}`);
  await router.isReady();

  const w = mount(SyncPlayPage, {
    attachTo: document.body,
    global: {
      plugins: [router],
      provide: { apiBase: API_BASE },
      stubs: { SyncPlayModal: ModalStub },
    },
  });
  if (opts.flush !== false) await flushPromises();
  return { w, store, router };
}

function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

const modalStub = (w: VueWrapper) => w.findComponent(ModalStub);

beforeEach(() => {
  localStorage.clear();
  getState.mockReset().mockResolvedValue(makeSession());
  getMembers.mockReset().mockResolvedValue([]);
  leaveRoomApi.mockReset().mockResolvedValue(undefined);
  closeConnection.mockReset();
});
afterEach(() => {
  vi.restoreAllMocks();
});

/* ────────────────────────────────────────────────────────────────────────── */

describe('SyncPlayPage — identity of the component under test (S160)', () => {
  it('is src/pages/SyncPlayPage.vue and NOT src/pages/admin/SyncPlayPage.vue', async () => {
    // Two different modules, so a stray `./admin/SyncPlayPage.vue` import above
    // would be caught here rather than passing silently at ~97% pre-existing
    // coverage.
    expect(SyncPlayPage).not.toBe(AdminSyncPlayPage);

    const { w } = await mountPage();
    // Root markers: this page renders `div.syncplay-page`; the admin page renders
    // `section.admin-syncplay` with `h1#syncplay-heading`. Assert both directions.
    expect(w.find('.syncplay-page').exists()).toBe(true);
    expect(w.find('.admin-syncplay').exists()).toBe(false);
    expect(w.find('#syncplay-heading').exists()).toBe(false);
    // …and the admin component really does carry those markers, so the negative
    // assertions above are discriminating rather than trivially true.
    expect(AdminSyncPlayPage.__file ?? '').toContain('pages/admin/SyncPlayPage.vue');
    expect((SyncPlayPage as { __file?: string }).__file ?? '').toContain('pages/SyncPlayPage.vue');
    // Path-SHAPE pin (S-ui-admin-28 r1 Info-2): a bare `not.toContain('admin')` over the
    // ABSOLUTE `__file` false-reddens in any checkout whose prefix contains `admin`.
    expect((SyncPlayPage as { __file?: string }).__file ?? '').not.toMatch(/pages[/\\]admin[/\\]/);
  });
});

describe('SyncPlayPage — empty state (not in a room)', () => {
  it('renders the heading and the "not in a room" empty state', async () => {
    const { w } = await mountPage();
    expect(w.find('.syncplay-page__title').text()).toBe('SyncPlay');
    expect(w.find('.syncplay-page__empty').exists()).toBe(true);
    expect(w.text()).toContain("You’re not in a SyncPlay room");
    expect(w.text()).toContain('Create or join a room to watch together with others.');
    expect(w.find('.syncplay-page__section').exists()).toBe(false);
  });

  it('does not refresh anything when there is no room to refresh', async () => {
    await mountPage();
    expect(getState).not.toHaveBeenCalled();
    expect(getMembers).not.toHaveBeenCalled();
  });

  it('opens the modal from the header Create room button', async () => {
    const { w } = await mountPage();
    expect(modalStub(w).props('modelValue')).toBe(false);
    // The header button and the empty-state button are both "Create room".
    const buttons = w.findAllComponents(Button).filter((b) => b.text().trim() === 'Create room');
    expect(buttons.length).toBe(2);
    await buttons[0]!.trigger('click');
    expect(modalStub(w).props('modelValue')).toBe(true);
  });

  it('opens the modal from the empty-state Create room button', async () => {
    const { w } = await mountPage();
    const buttons = w.findAllComponents(Button).filter((b) => b.text().trim() === 'Create room');
    await buttons[1]!.trigger('click');
    expect(modalStub(w).props('modelValue')).toBe(true);
  });

  it('passes no prefilled room id when the URL carries no ?room=', async () => {
    const { w } = await mountPage();
    expect(modalStub(w).props('prefilledRoomId')).toBeUndefined();
    expect(modalStub(w).props('modelValue')).toBe(false);
  });

  it('closes when the modal emits update:modelValue false (the v-model round-trip)', async () => {
    // The page binds `v-model="showModal"`, so the child closing itself must flow
    // back into the parent — otherwise the modal could never be dismissed.
    const { w } = await mountPage();
    await findBtn(w, 'Create room')!.trigger('click');
    expect(modalStub(w).props('modelValue')).toBe(true);

    modalStub(w).vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(modalStub(w).props('modelValue')).toBe(false);
  });

  it('closes a join-by-link modal the same way, keeping the prefilled id', async () => {
    const { w } = await mountPage({ query: '?room=room-xyz' });
    expect(modalStub(w).props('modelValue')).toBe(true);
    modalStub(w).vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(modalStub(w).props('modelValue')).toBe(false);
    expect(modalStub(w).props('prefilledRoomId')).toBe('room-xyz');
  });
});

describe('SyncPlayPage — loading and error states', () => {
  it('shows the spinner with aria-busy while the store is loading', async () => {
    const { w } = await mountPage({ isLoading: true });
    const loading = w.find('.syncplay-page__loading');
    expect(loading.exists()).toBe(true);
    expect(loading.attributes('role')).toBe('status');
    expect(loading.attributes('aria-busy')).toBe('true');
    // Loading wins over every other branch.
    expect(w.find('.syncplay-page__empty').exists()).toBe(false);
    expect(w.find('.syncplay-page__error').exists()).toBe(false);
  });

  it('shows the error alert with the store message, above the empty state', async () => {
    const { w } = await mountPage({ error: 'relay unreachable' });
    const err = w.find('.syncplay-page__error');
    expect(err.exists()).toBe(true);
    expect(err.attributes('role')).toBe('alert');
    expect(w.find('.syncplay-page__error-text').text()).toBe('relay unreachable');
    expect(w.find('.syncplay-page__empty').exists()).toBe(false);
  });

  it('dismisses the error and falls back to the empty state', async () => {
    const { w, store } = await mountPage({ error: 'relay unreachable' });
    await findBtn(w, 'Dismiss')!.trigger('click');
    await flushPromises();
    expect(store.error).toBeNull();
    expect(w.find('.syncplay-page__error').exists()).toBe(false);
    expect(w.find('.syncplay-page__empty').exists()).toBe(true);
  });

  it('prefers loading over error when both are set', async () => {
    const { w } = await mountPage({ isLoading: true, error: 'boom' });
    expect(w.find('.syncplay-page__loading').exists()).toBe(true);
    expect(w.find('.syncplay-page__error').exists()).toBe(false);
  });
});

describe('SyncPlayPage — join by link (?room=)', () => {
  it('pre-fills the room id and auto-opens the modal', async () => {
    const { w } = await mountPage({ query: '?room=room-xyz' });
    expect(modalStub(w).props('prefilledRoomId')).toBe('room-xyz');
    expect(modalStub(w).props('modelValue')).toBe(true);
  });

  it('trims surrounding whitespace off the room id', async () => {
    const { w } = await mountPage({ query: '?room=%20%20room-xyz%20%20' });
    expect(modalStub(w).props('prefilledRoomId')).toBe('room-xyz');
    expect(modalStub(w).props('modelValue')).toBe(true);
  });

  it('ignores a whitespace-only ?room= and leaves the modal closed', async () => {
    // `roomParam.trim()` is the guard: '   ' is truthy as a string but empty once
    // trimmed, and must NOT open a join modal against an empty room id.
    const { w } = await mountPage({ query: '?room=%20%20%20' });
    expect(modalStub(w).props('prefilledRoomId')).toBeUndefined();
    expect(modalStub(w).props('modelValue')).toBe(false);
  });

  it('ignores an empty ?room= and leaves the modal closed', async () => {
    const { w } = await mountPage({ query: '?room=' });
    expect(modalStub(w).props('prefilledRoomId')).toBeUndefined();
    expect(modalStub(w).props('modelValue')).toBe(false);
  });

  it('prefers the first ?room entry when the query repeats (phlix-ui-player-051)', async () => {
    // route.query.room is LocationQueryValue = string | string[] | null. The
    // `as string | undefined` cast LIED for ?room=a&room=b: the raw array
    // reached roomParam.trim(), which is not a function — a TypeError fired
    // inside onMounted (red pre-change). A repeated param must prefill the
    // first entry with no crash, exactly like the scalar form.
    const { w } = await mountPage({ query: '?room=a&room=b' });
    await flushPromises();
    const modal = modalStub(w);
    expect(modal.exists()).toBe(true);
    expect(modal.props('prefilledRoomId')).toBe('a');
    expect(modal.props('modelValue')).toBe(true);
  });
});

describe('SyncPlayPage — active room', () => {
  const room = { id: 'room-1', name: 'Movie Night', isPublic: true, memberCount: 2 };

  it('refreshes state and members on mount when already in a room', async () => {
    getMembers.mockResolvedValue([makeUser()]);
    await mountPage({ session: makeSession(), room, members: [] });
    expect(getState).toHaveBeenCalledWith('sess-1');
    expect(getMembers).toHaveBeenCalledWith('room-1');
  });

  /**
   * `refresh()` is guarded on `syncPlay.isInRoom && syncPlay.currentRoom` — and the
   * two halves read DIFFERENT refs. `isInRoom` is
   * `computed(() => currentSession.value !== null)` (useSyncPlayStore.ts:34), while
   * `currentRoom` is its own ref (`:21`). So `isInRoom === true` with
   * `currentRoom === null` is a real, expressible state.
   *
   * It is also the NORMAL state after a join-by-link, which is this page's own
   * feature: `?room=<id>` opens SyncPlayModal in join mode, the modal calls
   * `syncPlay.joinRoom()` (SyncPlayModal.vue:113), and `joinRoom` assigns
   * `currentSession` unconditionally (`:111`) but only touches `currentRoom` INSIDE
   * `if (currentRoom.value)` (`:114`). Joining a room you were not already in
   * therefore leaves `currentRoom` null with a live session. (`createAndJoinRoom`
   * is the other path and DOES set both, at `:85`/`:87`.)
   *
   * The two tests below pin each half of the `&&` separately, and they spy on the
   * STORE ACTIONS rather than on the HTTP mocks on purpose: `refreshMembers` opens
   * with its own `if (!currentRoom.value) return`, so asserting "the network was
   * not touched" would be satisfied by the store's guard and would survive deleting
   * the page's. Spying the action makes the PAGE the subject.
   */
  it('does NOT refresh when a session exists but currentRoom is null', async () => {
    let stateSpy!: ReturnType<typeof vi.spyOn>;
    let membersSpy!: ReturnType<typeof vi.spyOn>;
    const { w } = await mountPage({
      session: makeSession(),
      room: null,
      beforeMount: (store) => {
        stateSpy = vi.spyOn(store, 'refreshState');
        membersSpy = vi.spyOn(store, 'refreshMembers');
      },
    });

    // Precondition: this really IS the isInRoom=true / currentRoom=null state, so
    // the assertions below cannot pass merely because the page never got a session.
    const store = useSyncPlayStore();
    expect(store.isInRoom).toBe(true);
    expect(store.currentRoom).toBeNull();
    expect(w.find('.syncplay-page__section').exists()).toBe(true);

    expect(stateSpy).not.toHaveBeenCalled();
    expect(membersSpy).not.toHaveBeenCalled();
    expect(getState).not.toHaveBeenCalled();
    expect(getMembers).not.toHaveBeenCalled();
  });

  it('DOES refresh when both a session and a currentRoom are present', async () => {
    // Non-inertness control for the test above: the same two spies must FIRE on the
    // happy path, or "not called" would pass for the wrong reason.
    let stateSpy!: ReturnType<typeof vi.spyOn>;
    let membersSpy!: ReturnType<typeof vi.spyOn>;
    await mountPage({
      session: makeSession(),
      room,
      beforeMount: (store) => {
        stateSpy = vi.spyOn(store, 'refreshState');
        membersSpy = vi.spyOn(store, 'refreshMembers');
      },
    });
    expect(stateSpy).toHaveBeenCalledTimes(1);
    expect(stateSpy).toHaveBeenCalledWith(API_BASE);
    expect(membersSpy).toHaveBeenCalledTimes(1);
    expect(membersSpy).toHaveBeenCalledWith(API_BASE);
  });

  it('does NOT refresh when currentRoom is present but there is no session', async () => {
    // The OTHER half of the `&&`. The store no longer produces this state on a
    // failed `createAndJoinRoom` (ui-player-070 / phlix-ui__player::S-player-029
    // moved the `currentRoom` assignment after the join resolves), but the
    // page's guard is still the subject here: the state is injected directly,
    // so the test pins the `&&` regardless of how a room-with-no-session got
    // into the store.
    let stateSpy!: ReturnType<typeof vi.spyOn>;
    let membersSpy!: ReturnType<typeof vi.spyOn>;
    const { w } = await mountPage({
      session: null,
      room,
      beforeMount: (store) => {
        stateSpy = vi.spyOn(store, 'refreshState');
        membersSpy = vi.spyOn(store, 'refreshMembers');
      },
    });
    const store = useSyncPlayStore();
    expect(store.isInRoom).toBe(false);
    expect(store.currentRoom).not.toBeNull();
    // …and with no session the page shows the empty state, not the room card.
    expect(w.find('.syncplay-page__empty').exists()).toBe(true);

    expect(stateSpy).not.toHaveBeenCalled();
    expect(membersSpy).not.toHaveBeenCalled();
    expect(getState).not.toHaveBeenCalled();
    expect(getMembers).not.toHaveBeenCalled();
  });

  it('renders the room card and name', async () => {
    const { w } = await mountPage({
      session: makeSession(),
      room,
      members: [makeUser(), makeUser({ id: 'u2', name: 'Grace', role: 'contributor' })],
    });
    expect(w.find('.syncplay-page__section').exists()).toBe(true);
    expect(w.find('.syncplay-page__room-name').text()).toBe('Movie Night');
    expect(w.find('.syncplay-page__empty').exists()).toBe(false);
  });

  /**
   * ✅ FIXED in S134 — this was S160's deliberate tripwire, now flipped.
   *
   * `syncplay.members` is authored as `'{count} member | {count} members'`.
   * `createTranslator` used to ONLY interpolate, with no knowledge of the `|`
   * separator, so both call sites on this page rendered the separator and BOTH
   * forms to the user — the literal on-screen text `2 member | 2 members`. S160
   * pinned that with `.toContain('|')` precisely so the fix could not land
   * silently, and it duly went red the moment plural selection was implemented.
   *
   * The tripwire is KEPT, inverted rather than removed: `.not.toContain('|')` is
   * still a real assertion (a regression that reinstates raw-template output goes
   * straight back to red), and the exact-text `toBe` assertions below still pin
   * which form was chosen — `.not.toContain('|')` alone would pass on an empty
   * string or on the wrong number form.
   *
   * Selection runs through `Intl.PluralRules` (src/utils/plural.ts), not `=== 1`.
   */
  it('selects the plural form for the member count and emits no separator', async () => {
    const { w } = await mountPage({
      session: makeSession(),
      room,
      members: [makeUser(), makeUser({ id: 'u2', name: 'Grace', role: 'contributor' })],
    });
    expect(w.find('.syncplay-page__room-meta').text()).toBe('2 members');
    expect(w.find('.syncplay-page__members-title').text()).toBe('2 members');
    // Inverted tripwire: a correctly-pluralised string can never contain the
    // separator, so this fails again if raw-template output ever comes back.
    expect(w.find('.syncplay-page__room-meta').text()).not.toContain('|');
    expect(w.find('.syncplay-page__members-title').text()).not.toContain('|');
  });

  it('selects the singular form for exactly one member', async () => {
    const { w } = await mountPage({ session: makeSession(), room, members: [makeUser()] });
    expect(w.find('.syncplay-page__room-meta').text()).toBe('1 member');
    expect(w.find('.syncplay-page__room-meta').text()).not.toContain('|');
  });

  /**
   * Zero is the `other` category in English, so it takes the PLURAL form. This is
   * the case a `count === 1 ? …` hand-roll also happens to get right, and it is
   * here so the helper's behavior is pinned at the boundary rather than assumed.
   */
  it('selects the plural form for zero members', async () => {
    const { w } = await mountPage({ session: makeSession(), room, members: [] });
    expect(w.find('.syncplay-page__members-title').text()).toBe('0 members');
  });

  it('renders one row per member with an uppercased initial avatar', async () => {
    const { w } = await mountPage({
      session: makeSession(),
      room,
      members: [makeUser({ name: 'ada' }), makeUser({ id: 'u2', name: 'Grace' })],
    });
    const rows = w.findAll('.syncplay-page__member');
    expect(rows.length).toBe(2);
    expect(rows[0]!.find('.syncplay-page__member-avatar').text()).toBe('A');
    expect(rows[0]!.find('.syncplay-page__member-name').text()).toBe('ada');
    expect(rows[1]!.find('.syncplay-page__member-avatar').text()).toBe('G');
  });

  // M-UI-31 (W-min186): these rows encoded the old lossy mapping (editor shown as
  // 'Moderator', contributor indistinguishable from 'none'). The law now is wire
  // truth: every SyncPlayRole gets its own honest label.
  it.each([
    ['owner', 'Owner'],
    ['editor', 'Editor'],
    ['contributor', 'Contributor'],
    ['none', 'Member'],
  ] as const)('maps the %s role to the label %s', async (role, label) => {
    const { w } = await mountPage({
      session: makeSession(),
      room,
      members: [makeUser({ role })],
    });
    expect(w.find('.syncplay-page__member-role').text()).toBe(label);
  });

  /**
   * phlix-ui__player::S-player-050 (review ui-player-052) INVERTS this arm. The
   * page used to `return role` for a value outside the union, which painted the
   * snake_case wire token ('moderator', 'archivist') on the member DOM in every
   * locale — an unmapped enum is not display copy. The unmapped value now falls
   * back to the honest generic label and is logged, so a developer still sees
   * what arrived.
   */
  it('never renders an unmapped role token — falls back to the Member label and logs', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { w } = await mountPage({
      session: makeSession(),
      room,
      members: [makeUser({ role: 'archivist' as never })],
    });
    const roleEl = w.find('.syncplay-page__member-role');
    expect(roleEl.text()).toBe('Member');
    expect(roleEl.text()).not.toContain('archivist');
    // The token is not lost, it is moved out of the DOM: the wire value must
    // reach the console, or the fallback silently hides a contract gap.
    expect(warn.mock.calls.flat().join(' ')).toContain('archivist');
  });

  /**
   * phlix-ui__player::S-player-050 (review ui-player-051): `SyncPlayUser.name`
   * is `string | null`, and the placeholder is catalog copy, not an adapter
   * literal — so a null name renders `syncplay.unknownMember` and the avatar
   * initial comes from the SAME string (no crash on `.charAt()` of null).
   */
  it('renders the localized placeholder for a member whose name is null', async () => {
    const { w } = await mountPage({
      session: makeSession(),
      room,
      members: [makeUser({ id: 'u9', name: null })],
    });
    const row = w.find('.syncplay-page__member');
    expect(row.find('.syncplay-page__member-name').text()).toBe('Unknown member');
    expect(row.find('.syncplay-page__member-name').text()).not.toBe('Unknown');
    expect(row.find('.syncplay-page__member-avatar').text()).toBe('U');
  });
});

describe('SyncPlayPage — sync status badge', () => {
  const room = { id: 'room-1', name: 'Movie Night', isPublic: true, memberCount: 1 };

  /** The `name` the badge's own Icon was rendered with (the `statusIcon` computed). */
  function badgeIconName(w: VueWrapper): string | undefined {
    const badge = w.find('.syncplay-page__status-badge').element;
    return w
      .findAllComponents(Icon)
      .find((i) => badge.contains(i.element))
      ?.props('name') as string | undefined;
  }

  it('shows Synced with a check icon while paused (drift is 0 by definition)', async () => {
    const { w, store } = await mountPage({ session: makeSession({ state: 'paused' }), room });
    expect(store.syncStatus).toBe('synced');
    const badge = w.find('.syncplay-page__status-badge');
    expect(badge.classes()).toContain('syncplay-page__status-badge--synced');
    expect(badge.text()).toContain('Synced');
    expect(badgeIconName(w)).toBe('check');
  });

  it('shows Re-syncing… with a spinner icon while the session is waiting', async () => {
    const { w, store } = await mountPage({ session: makeSession({ state: 'waiting' }), room });
    expect(store.syncStatus).toBe('re-syncing');
    const badge = w.find('.syncplay-page__status-badge');
    expect(badge.classes()).toContain('syncplay-page__status-badge--re-syncing');
    expect(badge.text()).toContain('Re-syncing');
    expect(badgeIconName(w)).toBe('spinner');
  });

  it('shows Out of sync with an alert icon once drift exceeds the threshold', async () => {
    // `refreshState()` on mount re-anchors the drift clock to `Date.now()`, so
    // elapsed ≈ 0 and the expected server position is ≈ `playbackPosition` (0).
    // Reporting a local position of 100 s therefore yields a deterministic drift
    // of ≈ 100 s, far past SYNC_DRIFT_THRESHOLD_SECONDS (2) — no wall-clock
    // dependence, and it moves the SAME `driftAmount` the badge reads.
    const { w, store } = await mountPage({ session: makeSession({ state: 'playing' }), room });
    expect(store.syncStatus).toBe('synced');

    store.updateLocalPosition(100);
    await flushPromises();

    expect(store.driftAmount).toBeGreaterThan(2);
    expect(store.syncStatus).toBe('outOfSync');
    const badge = w.find('.syncplay-page__status-badge');
    expect(badge.classes()).toContain('syncplay-page__status-badge--outOfSync');
    expect(badge.text()).toContain('Out of sync');
    expect(badgeIconName(w)).toBe('alert');
  });
});

describe('SyncPlayPage — leaving a room', () => {
  const room = { id: 'room-1', name: 'Movie Night', isPublic: true, memberCount: 1 };

  /**
   * ui__webux m25 — leaving used to be ONE click with no gate, while every
   * other consequential action in the app confirms first (ConfirmDialog is
   * the shared yes/no primitive). The three pre-existing laws below (media
   * API-base handoff, the no-room guard, exactly-once dispatch) survive
   * ROTATED behind the new confirmation step — disclosed rotation: the
   * one-click flow is deliberately no longer the law.
   *
   * `<Modal>` teleports its panel to <body> and renders it under `v-if`, so
   * "panel gone" is a real DOM removal, and the LAST `.phlix-modal__panel` is
   * the ConfirmDialog (SyncPlayModal is stubbed as a plain div).
   */
  function panel(): HTMLElement | undefined {
    const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
    return panels[panels.length - 1];
  }
  function btnIn(root: Element, text: string): HTMLButtonElement | undefined {
    return Array.from(root.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === text,
    );
  }

  it('gates the leave behind a confirmation naming the room, then leaves through the store (ui__webux m25)', async () => {
    const { w, store } = await mountPage({ session: makeSession(), room, members: [makeUser()] });
    const { getSyncPlayApi } = await import('../api/syncplay');
    (getSyncPlayApi as unknown as ReturnType<typeof vi.fn>).mockClear();

    await findBtn(w, 'Leave room')!.trigger('click');
    await flushPromises();

    // One click must NOT leave — the gate stands between.
    expect(leaveRoomApi).not.toHaveBeenCalled();
    const p = panel();
    expect(p).toBeDefined();
    // The review's demand: the copy names the room and states the stake.
    expect(p!.textContent).toContain('Movie Night');
    expect(p!.textContent).toContain('sync');

    btnIn(p!, 'Leave room')!.click();
    await flushPromises();

    // The pre-existing law, now on the confirmed leg: store handoff with the
    // MEDIA api base, full teardown, empty-state fallback.
    expect(leaveRoomApi).toHaveBeenCalledWith('room-1');
    expect(getSyncPlayApi).toHaveBeenCalledWith(API_BASE);
    expect(closeConnection).toHaveBeenCalled();
    expect(store.currentRoom).toBeNull();
    expect(store.currentSession).toBeNull();
    expect(store.members).toEqual([]);
    expect(w.find('.syncplay-page__empty').exists()).toBe(true);
    w.unmount();
  });

  it('canceling the confirmation leaves the room and the session untouched (ui__webux m25)', async () => {
    const { w } = await mountPage({ session: makeSession(), room });
    await findBtn(w, 'Leave room')!.trigger('click');
    await flushPromises();
    const p = panel();
    expect(p).toBeDefined();

    btnIn(p!, 'Cancel')!.click();
    await flushPromises();

    expect(leaveRoomApi).not.toHaveBeenCalled();
    // v-if inside the Teleport: closing genuinely removes the panel.
    expect(panel()).toBeUndefined();
    // Still in the room — the section never fell back to the empty state.
    expect(w.find('.syncplay-page__section').exists()).toBe(true);
    w.unmount();
  });

  it('does not even dispatch the leave action when there is no current room', async () => {
    // `handleLeaveRoom` is guarded on `currentRoom`; with a session but no room the
    // button IS rendered (the `v-if` is `isInRoom`, which keys off the SESSION) and
    // must still not issue a leave — not on the first click, and not once the
    // confirmation is accepted either.
    //
    // The store's own `leaveRoom` opens with the SAME `if (!currentRoom) return`,
    // so asserting only "the network was not touched" cannot tell the page's guard
    // apart from the store's — a mutation that deletes the page guard survives that
    // assertion. Spying on the action makes the PAGE the subject.
    const { w, store } = await mountPage({ session: makeSession(), room: null });
    const leaveSpy = vi.spyOn(store, 'leaveRoom');
    expect(w.find('.syncplay-page__section').exists()).toBe(true);

    await findBtn(w, 'Leave room')!.trigger('click');
    await flushPromises();
    const p = panel();
    expect(p).toBeDefined();
    btnIn(p!, 'Leave room')!.click();
    await flushPromises();

    expect(leaveSpy).not.toHaveBeenCalled();
    expect(leaveRoomApi).not.toHaveBeenCalled();
  });

  it('dispatches the leave action exactly once when a room IS present', async () => {
    // The non-inertness control for the test above: the same spy must FIRE on the
    // happy path (through the gate), otherwise "not called" would pass for the
    // wrong reason — and it must fire EXACTLY once: the gate closes on confirm,
    // so a double-dispatch through dialog churn is a double-leave on the wire.
    const { w, store } = await mountPage({ session: makeSession(), room });
    const leaveSpy = vi.spyOn(store, 'leaveRoom');
    await findBtn(w, 'Leave room')!.trigger('click');
    await flushPromises();
    btnIn(panel()!, 'Leave room')!.click();
    await flushPromises();
    expect(leaveSpy).toHaveBeenCalledTimes(1);
    expect(leaveSpy).toHaveBeenCalledWith(API_BASE);
  });
});

// ── S285: the modal's `joined` event is CONSUMED here ─────────────────────────
//
// `SyncPlayModal` has declared a `joined` emit since it was written, and no
// mount site anywhere in the repo listened for it — this page and `Player.vue`
// both mounted the modal with only `v-model`. S283 made the emit reachable and
// correct on both the create and the join arm; it still fed nothing. These tests
// assert what the page now DOES with it, not that the event fires (that is the
// modal's own suite).

describe('SyncPlayPage — consuming the modal\'s `joined` event (S285)', () => {
  const joinedRoom = { id: 'room-xyz', name: 'Movie Night', isPublic: true, memberCount: 3 };

  it('is wired at all — the mounted modal has a `joined` listener', async () => {
    const { w } = await mountPage();
    // Vue exposes a listener as an `onJoined` prop on the child vnode. Without
    // `@joined` on the template this is undefined, which is precisely the state
    // the page shipped in.
    expect(modalStub(w).vm.$.vnode.props?.['onJoined']).toBeTypeOf('function');
  });

  it('announces the joined room BY NAME, from the event payload', async () => {
    const { w } = await mountPage();
    const toasts = useToastStore();
    expect(toasts.toasts).toHaveLength(0);

    modalStub(w).vm.$emit('joined', joinedRoom);
    await flushPromises();

    expect(toasts.toasts).toHaveLength(1);
    expect(toasts.toasts[0]!.message).toBe('Joined Movie Night.');
    expect(toasts.toasts[0]!.tone).toBe('success');
  });

  it('CONTROL — a different room produces a different message', async () => {
    // Guards the assertion above against a hard-coded string: the name must come
    // from the payload, so a payload change must change the output.
    const { w } = await mountPage();
    modalStub(w).vm.$emit('joined', { ...joinedRoom, name: 'Book Club' });
    await flushPromises();
    expect(useToastStore().toasts[0]!.message).toBe('Joined Book Club.');
  });

  it('retires the join-link: `?room=` is stripped and the prefill cleared', async () => {
    // Without this, reloading the page (or navigating back to it) re-opens the
    // join dialog for a room the user is already in — `onMounted` reads the same
    // query param every time.
    const { w, router } = await mountPage({ query: '?room=room-xyz' });
    expect(modalStub(w).props('prefilledRoomId')).toBe('room-xyz');
    expect(router.currentRoute.value.query['room']).toBe('room-xyz');

    modalStub(w).vm.$emit('joined', joinedRoom);
    await flushPromises();

    expect(router.currentRoute.value.query['room']).toBeUndefined();
    expect(modalStub(w).props('prefilledRoomId')).toBeUndefined();
  });

  it('keeps every OTHER query param while stripping `room`', async () => {
    // `router.replace({ query: rest })` replaces the whole query object, so a
    // spread that dropped the siblings would silently lose them.
    const { w, router } = await mountPage({ query: '?room=room-xyz&t=42' });
    modalStub(w).vm.$emit('joined', joinedRoom);
    await flushPromises();

    expect(router.currentRoute.value.query['room']).toBeUndefined();
    expect(router.currentRoute.value.query['t']).toBe('42');
  });

  it('does not touch the URL when there was no `?room=` to consume', async () => {
    const { w, router } = await mountPage({ query: '?t=42' });
    const replaceSpy = vi.spyOn(router, 'replace');
    modalStub(w).vm.$emit('joined', joinedRoom);
    await flushPromises();

    expect(replaceSpy).not.toHaveBeenCalled();
    expect(router.currentRoute.value.query['t']).toBe('42');
    // …but the join was still announced, so "did nothing" is not the outcome.
    expect(useToastStore().toasts).toHaveLength(1);
  });
});

/* ═══════════════════════════════════════════════════════════════════════════
 * phlix-ui__player::S-player-043 — the three clauses of the seat.
 *
 * Findings: ui-player-058 (rejected mount refresh escapes as an UNHANDLED
 * promise rejection), ui-player-077 (the roster is read once, in `onMounted`,
 * and never again), ui-player-085 (both status switches defaulted to GREEN).
 *
 * Every pin below drives the MOUNTED PAGE — the way production does — and
 * asserts at the sink (rendered DOM, the toast store, the network mock), never
 * at a private helper's return value. A test that called `syncStatusView()` or
 * `reportRefreshFailure()` directly would stay green while the wiring rotted.
 * ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Overwrite the store's `syncStatus` computed with a value OUTSIDE its union.
 *
 * Why `defineProperty` and not a plain write: `syncStatus` is a computed
 * (`useSyncPlayStore.ts:491`), so `store.syncStatus = 'x'` throws in strict
 * mode — and a test that swallowed that throw would have "injected" nothing at
 * all and passed vacuously. This probe was run first, and it is what the pin
 * depends on: with the override in place the page's badge printed `"Synced"`
 * under class `syncplay-page__status-badge--re-resolving` at the anchor, and
 * prints `Out of sync` after the cure.
 *
 * It is applied in `beforeMount` (which `mountPage` runs at :184, before
 * `mount()`), so the override is in place when the badge's computed is FIRST
 * evaluated. It must be applied before mount rather than after: a plain data
 * property is not reactive, so an override written after the initial render
 * would never re-render the chip and the assertion below would be reading a
 * stale DOM rather than the arm.
 */
function forceStatus(store: ReturnType<typeof useSyncPlayStore>, value: unknown): void {
  Object.defineProperty(store, 'syncStatus', {
    value,
    configurable: true,
    writable: true,
  });
}

/* ── clause 1: ui-player-058 — zero unhandled rejections, rail still shows ── */

describe('S-player-043 / ui-player-058 — a rejected mount refresh is handled, not hidden', () => {
  const room = { id: 'room-1', name: 'Movie Night', isPublic: true, memberCount: 1 };

  /**
   * Let the host runtime perform its own unhandled-rejection check. VTU's
   * `flushPromises` settles the chain but the report is scheduled by the
   * runtime, so the house shape (`MiniPlayer.test.ts:600-601`) adds a macrotask
   * turn before reading the trap back. Both channels are trapped: the probe
   * run for this step measured the NODE channel firing under vitest+jsdom
   * while the window one stayed silent, and the reverse could hold in another
   * environment — trapping both makes the pin environment-proof.
   */
  async function settleWithRejectionTrap(): Promise<void> {
    await flushPromises();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    await flushPromises();
  }

  it('the STATE leg rejecting leaks zero unhandled rejections, and the operator is told twice', async () => {
    const unhandled: unknown[] = [];
    const onWindowRejection = (event: PromiseRejectionEvent) => unhandled.push(event.reason);
    const onNodeRejection = (reason: unknown) => unhandled.push(reason);
    window.addEventListener('unhandledrejection', onWindowRejection);
    process.on('unhandledRejection', onNodeRejection);
    try {
      const { w, store } = await mountPage({
        session: makeSession(),
        room,
        // `mountPage` re-arms `getState` with a resolved echo at :181, so the
        // rejection has to be installed AFTER that — `beforeMount` (:184) is
        // the last hook before `mount()`.
        beforeMount: () => getState.mockRejectedValue(new Error('mount-refresh-500')),
      });
      await settleWithRejectionTrap();

      // (a) THE ACCEPTANCE, first half: nothing escaped.
      expect(unhandled, 'a rejected mount refresh must not reach the host as an unhandled rejection').toEqual([]);

      // (b) THE ACCEPTANCE, second half — "rail still shows". The durable
      // error rail is in the DOM carrying the store's localized sentence.
      const rail = w.find('.syncplay-page__error');
      expect(rail.exists(), 'the error rail must still render').toBe(true);
      expect(rail.attributes('role')).toBe('alert');
      expect(rail.text()).toContain("Couldn’t refresh the room state.");

      // (c) NOT A SHUSH: the same failure reaches the transient channel, so a
      // member mid-watch actually hears about it. This is the assertion that
      // convicts `.catch(() => {})` — the rail alone does NOT: the store writes
      // `error` regardless of what the page's catch does, so an empty catch
      // keeps (a) and (b) green and fails HERE. Proven by mutation (M2).
      const toasts = useToastStore();
      const errors = toasts.toasts.filter((toast) => toast.tone === 'error');
      expect(errors).toHaveLength(1);
      expect(errors[0]!.message).toBe("Couldn’t refresh the room state.");

      // (d) The store rail is the source of the toast's text, not a parallel
      // hardcode: the handler reads `syncPlay.error`.
      expect(store.error).toBe(errors[0]!.message);
      w.unmount();
    } finally {
      window.removeEventListener('unhandledrejection', onWindowRejection);
      process.off('unhandledRejection', onNodeRejection);
    }
  });

  it('the MEMBERS leg rejecting leaks zero unhandled rejections and names the roster, not the state', async () => {
    // The second leg has its own localized sentence
    // (`syncplay.errorRefreshMembers`, messages.ts:926). Pinning it separately
    // is what stops the handler from being a single hardcoded string: a cure
    // that always toasted the STATE sentence would satisfy the test above and
    // lie here.
    const unhandled: unknown[] = [];
    const onNodeRejection = (reason: unknown) => unhandled.push(reason);
    process.on('unhandledRejection', onNodeRejection);
    try {
      const { w } = await mountPage({
        session: makeSession(),
        room,
        beforeMount: () => getMembers.mockRejectedValue(new Error('roster-500')),
      });
      await settleWithRejectionTrap();

      expect(unhandled).toEqual([]);
      expect(w.find('.syncplay-page__error').text()).toContain('Couldn’t refresh the member list.');
      expect(useToastStore().toasts.filter((toast) => toast.tone === 'error').map((toast) => toast.message))
        .toEqual(["Couldn’t refresh the member list."]);
      w.unmount();
    } finally {
      process.off('unhandledRejection', onNodeRejection);
    }
  });

  it('a rejection the store never named still produces sentence, not silence', async () => {
    // `reportRefreshFailure`'s `?? t('syncplay.errorRefreshState')` floor. A
    // throw from the api seam BEFORE either leg's own catch (so nothing wrote
    // `error.value`) must not toast `null`.
    const { w } = await mountPage({
      session: makeSession(),
      room,
      beforeMount: (store) => {
        store.error = null;
        vi.spyOn(store, 'refreshState').mockRejectedValue(new Error('threw before localizing'));
      },
    });
    await settleWithRejectionTrap();

    const errors = useToastStore().toasts.filter((toast) => toast.tone === 'error');
    expect(errors).toHaveLength(1);
    expect(errors[0]!.message).toBe("Couldn’t refresh the room state.");
    expect(errors[0]!.message).not.toBeNull();
    w.unmount();
  });

  it('CONTROL — a successful mount refresh announces nothing', async () => {
    // Non-vacuity for the two pins above: if the page toasted unconditionally
    // (a handler wired to the wrong event), "one error toast" would look like
    // correct behavior while every healthy mount also screamed. A green rail
    // and an empty toast list are the happy path.
    const { w } = await mountPage({ session: makeSession(), room });
    await settleWithRejectionTrap();
    expect(useToastStore().toasts).toHaveLength(0);
    expect(w.find('.syncplay-page__error').exists()).toBe(false);
    expect(w.find('.syncplay-page__section').exists()).toBe(true);
    w.unmount();
  });

  it('MUTANT-ARM — the catch is a handler, not a shush: the failure is surfaced exactly once per leg', async () => {
    // Both legs of one refresh failing must not stack two identical toasts:
    // `refresh()` awaits state THEN members, so a state failure short-circuits
    // before the roster leg runs. This pins the count at 1 — a handler moved
    // inside each leg (or a retry) would double-announce the same outage.
    const { w } = await mountPage({
      session: makeSession(),
      room,
      beforeMount: () => {
        getState.mockRejectedValue(new Error('both-500'));
        getMembers.mockRejectedValue(new Error('both-500'));
      },
    });
    await settleWithRejectionTrap();
    expect(useToastStore().toasts.filter((toast) => toast.tone === 'error')).toHaveLength(1);
    // …and the roster leg genuinely never fired, so "1" is the short-circuit
    // rather than a swallowed second toast.
    expect(getMembers).not.toHaveBeenCalled();
    w.unmount();
  });

  it('a SUSTAINED outage announces once, while the rail keeps showing the condition', async () => {
    // The seam where clause 1 and clause 2 MEET, and the reason this step could
    // not just copy the finding's suggested `.catch(() => {})` shape: the catch
    // was written for a mount that fails once, and the poll now re-runs the
    // same `refresh()` every 10 s. A handler that toasted per failure would
    // stack a fresh error toast on every period — a five-minute outage is
    // thirty toasts, and a surface that shouts is a surface members dismiss.
    //
    // So the toast owns the EDGE ("this just started") and the rail owns the
    // CONTINUUM (the store writes `error` before this handler runs, so the
    // latch can never hide a failure from the page).
    //
    // ⚠ WHY THE COUNT RIDES A SPY ON `toasts.error` AND NOT THE ARRAY: an error
    // toast self-dismisses after 8 000 ms (`useToastStore.ts:188`), so after
    // advancing fake timers past a period the array is empty whether or not a
    // second toast was ever pushed — reading only the array here would pass on
    // a storm. The array IS still asserted, at the mount edge where the toast
    // is live, so the spy is corroborated by the real render source and is not
    // the only evidence.
    vi.useFakeTimers();
    try {
      let announce!: ReturnType<typeof vi.spyOn>;
      const { w } = await mountPage({
        session: makeSession(),
        room,
        flush: false,
        beforeMount: () => {
          getState.mockRejectedValue(new Error('down-for-a-while'));
          // `setActivePinia` already ran (mountPage :161), so this is the SAME
          // store instance the page's setup() holds.
          announce = vi.spyOn(useToastStore(), 'error');
        },
      });
      await vi.advanceTimersByTimeAsync(0); // mount leg

      // The edge: one toast, in the store, with the store's own sentence.
      expect(announce).toHaveBeenCalledTimes(1);
      expect(announce).toHaveBeenCalledWith("Couldn’t refresh the room state.");
      const live = useToastStore().toasts.filter((toast) => toast.tone === 'error');
      expect(live).toHaveLength(1);
      expect(live[0]!.message).toBe("Couldn’t refresh the room state.");

      // Four full periods → four more failed refreshes, still one announcement.
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS * 4);

      expect(getState, 'the poll really did keep trying (else "1 toast" is vacuous)').toHaveBeenCalledTimes(5);
      expect(announce, 'a persisting outage must not stack one toast per period').toHaveBeenCalledTimes(1);

      // …and the durable channel is UNAFFECTED by the latch: the condition is
      // still on screen for anyone looking at the page.
      const rail = w.find('.syncplay-page__error');
      expect(rail.exists()).toBe(true);
      expect(rail.attributes('role')).toBe('alert');
      expect(rail.text()).toContain("Couldn’t refresh the room state.");
      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('a recovery RE-ARMS the announcement — a new outage is a new edge', async () => {
    // The other direction, and the pin that convicts a latch which never
    // resets: `refreshAnnounced` cleared on a successful refresh. Without the
    // reset the page announces the FIRST outage of its life and then goes
    // silent forever — which is the vacuous cure wearing a rate-limiter.
    //
    // Sequence: fail (announce) → recover (say nothing) → fail again
    // (announce AGAIN). A permanent latch yields 1; an un-latched handler
    // yields 2 but cannot satisfy the sustained-outage pin above.
    vi.useFakeTimers();
    try {
      const failure = new Error('flaky-500');
      let announce!: ReturnType<typeof vi.spyOn>;
      const { w } = await mountPage({
        session: makeSession(),
        room,
        flush: false,
        beforeMount: () => {
          getState
            .mockRejectedValueOnce(failure) // mount leg
            .mockResolvedValueOnce({ ...makeSession() }) // period 1: recovered
            .mockRejectedValueOnce(failure); // period 2: down again
          getMembers.mockResolvedValue([]);
          announce = vi.spyOn(useToastStore(), 'error');
        },
      });
      await vi.advanceTimersByTimeAsync(0);
      expect(announce).toHaveBeenCalledTimes(1);

      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS);
      expect(getState).toHaveBeenCalledTimes(2);
      // The recovery leg adds nothing — and, load-bearing, it CLEARS the latch.
      expect(announce, 'a successful re-read must not announce').toHaveBeenCalledTimes(1);

      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS);
      expect(getState).toHaveBeenCalledTimes(3);
      expect(announce, 'a fresh outage after a recovery must be announced again').toHaveBeenCalledTimes(2);
      expect(announce.mock.calls.map((call: unknown[]) => call[0])).toEqual([
        "Couldn’t refresh the room state.",
        "Couldn’t refresh the room state.",
      ]);
      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });
});

/* ── clause 2: ui-player-077 — the roster re-reads, and the poll is bounded ── */

describe('S-player-043 / ui-player-077 — a live roster that cannot outlive the page', () => {
  const room = { id: 'room-1', name: 'Movie Night', isPublic: true, memberCount: 1 };

  it('the poll period is the exported constant, and the constant is the 10 s the seat names', async () => {
    // The seat says "a bounded 10 s poll". Pinning the literal here is what
    // stops the cadence test below from being self-referential: driving the
    // timer by `ROSTER_POLL_MS` and asserting one tick per `ROSTER_POLL_MS`
    // proves only that the timer matches ITSELF. Both halves together prove
    // the shipped period is 10 000 ms.
    expect(ROSTER_POLL_MS).toBe(10_000);
  });

  it('the roster re-reads on every poll period while the page stays open', async () => {
    vi.useFakeTimers();
    try {
      const { w } = await mountPage({ session: makeSession(), room, flush: false });
      await vi.advanceTimersByTimeAsync(0); // settle the mount-time read
      expect(getState).toHaveBeenCalledTimes(1);
      expect(getMembers).toHaveBeenCalledTimes(1);

      getState.mockClear();
      getMembers.mockClear();

      // One period → exactly one re-read of BOTH legs.
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS);
      expect(getState).toHaveBeenCalledTimes(1);
      expect(getMembers).toHaveBeenCalledTimes(1);

      // A second period → a second re-read: this is a repeating poll, not a
      // one-shot timeout wearing a setInterval's clothes.
      getState.mockClear();
      getMembers.mockClear();
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS);
      expect(getState).toHaveBeenCalledTimes(1);
      expect(getMembers).toHaveBeenCalledTimes(1);

      // Nothing between the periods: no sub-second hammering (the count is
      // still exactly one after a full period, asserted above, and this rules
      // out a fast-ticking duplicate that a `toHaveBeenCalledTimes(1)` read
      // after TWO periods would have averaged away).
      getState.mockClear();
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS - 1);
      expect(getState).not.toHaveBeenCalled();

      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('a session change re-reads IMMEDIATELY, without waiting a period', async () => {
    // The seat's preferred trigger: "re-reads on session change OR a bounded
    // 10 s poll". Both arms ship, and this one is what makes joining/switching
    // feel live rather than eventually-consistent.
    vi.useFakeTimers();
    try {
      const { w, store } = await mountPage({ session: makeSession(), room, flush: false });
      await vi.advanceTimersByTimeAsync(0);
      getState.mockClear();
      getMembers.mockClear();

      // A DIFFERENT session id — the identity change the watcher keys on.
      //
      // The response has to be re-armed to echo the NEW id: `mountPage`
      // resolves `getState` with a copy of the MOUNT fixture (:181), so
      // without this the refresh's own answer writes `sess-1` back over
      // `sess-2` — a real id change, which correctly re-fires the immediate
      // leg and would read as a second call. That is the harness's echo, not a
      // poll defect (and note the behavior it exposes is right: a response that
      // changes the session identity IS a session change, and re-reading is the
      // honest response to it).
      getState.mockResolvedValue({ ...makeSession({ id: 'sess-2' }) });
      getMembers.mockResolvedValue([]);
      store.currentSession = makeSession({ id: 'sess-2' });
      await vi.advanceTimersByTimeAsync(0); // NO period elapsed

      expect(getState).toHaveBeenCalledTimes(1);
      expect(getMembers).toHaveBeenCalledTimes(1);

      // …and it did not STACK a second timer while doing so: one period still
      // yields exactly one re-read, so a session churn cannot multiply the
      // traffic into a hammer.
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS);
      expect(getState).toHaveBeenCalledTimes(2);
      expect(getMembers).toHaveBeenCalledTimes(2);
      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('a re-read that replaces the session object does NOT re-trigger the immediate leg', async () => {
    // The trap this pin exists to keep out. `refreshState` assigns a FRESH
    // object into `currentSession` on every response
    // (`useSyncPlayStore.ts:1030`), so a watcher keyed on the session OBJECT
    // would see each poll's own answer as a session change, fire the immediate
    // leg, get another answer, and run an unbounded re-read loop behind a "10 s
    // poll" label. Keying on `currentSession?.id` is what breaks that cycle —
    // and only a count assertion can tell the two designs apart.
    vi.useFakeTimers();
    try {
      const { w } = await mountPage({ session: makeSession(), room, flush: false });
      await vi.advanceTimersByTimeAsync(0);
      getState.mockClear();

      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS * 4);
      expect(getState).toHaveBeenCalledTimes(4); // four periods, four reads
      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('THE POLL STOPS WHEN THE COMPONENT UNSCOPES — no timer outlives the page', async () => {
    // The leak the brief calls the classic here, and the one this repo has
    // already been bitten by: `SyncPlayControls.vue:96` landed
    // `onScopeDispose(removeWireErrorListener)` for exactly this class. An
    // interval is the worse case — it keeps issuing network reads against a
    // store nobody renders, and stacks one more per mount.
    //
    // Pinned EXECUTABLY, two ways, not by scanning the source for
    // `onScopeDispose` (a scan proves the words are present, never that they
    // are the words that stop THIS timer):
    vi.useFakeTimers();
    try {
      const { w } = await mountPage({ session: makeSession(), room, flush: false });
      await vi.advanceTimersByTimeAsync(0);

      const timersWhileOpen = vi.getTimerCount();
      expect(timersWhileOpen, 'the poll is on the live timer list while the page is open').toBeGreaterThanOrEqual(1);

      getState.mockClear();
      getMembers.mockClear();
      w.unmount();

      // (1) FUNCTIONAL — the property the acceptance actually names: three
      // periods after the page is gone, zero further reads.
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS * 3);
      expect(getState, 'a timer that outlives the page keeps reading the roster').not.toHaveBeenCalled();
      expect(getMembers).not.toHaveBeenCalled();

      // (2) BOOK-KEEPING — the interval is off the host timer list, so it is
      // cleared rather than merely inert. Deleting the `onScopeDispose` line
      // reddens BOTH halves; deleting only the self-clear inside the tick
      // reddens neither, which is why both doors are pinned separately below.
      expect(vi.getTimerCount()).toBeLessThan(timersWhileOpen);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not poll when the page is CLOSED — mounted, but in no room', async () => {
    // "while open" has a second reading the first pin cannot cover: a page
    // mounted OUTSIDE a room must never arm anything. The anchor's guard lived
    // inside `refresh()`, so a naive cure (arm unconditionally, let refresh
    // no-op) would still leave a live timer waking every 10 s for nothing.
    vi.useFakeTimers();
    try {
      const { w } = await mountPage({ flush: false });
      await vi.advanceTimersByTimeAsync(0);

      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS * 5);
      expect(getState, 'no room means no poll, not a poll that no-ops').not.toHaveBeenCalled();
      expect(getMembers).not.toHaveBeenCalled();
      expect(vi.getTimerCount(), 'nothing armed for a page with no room').toBe(0);
      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('leaving the room while the page stays mounted disarms the poll', async () => {
    // The other way a page stops being "open": it is still mounted, the store
    // simply has no room any more. The watcher's `next === null` arm owns this
    // one (the unmount arm above cannot cover it — no unmount happens), so it
    // is a separate door and gets a separate pin.
    vi.useFakeTimers();
    try {
      const { w, store } = await mountPage({ session: makeSession(), room, flush: false });
      await vi.advanceTimersByTimeAsync(0);
      expect(vi.getTimerCount()).toBeGreaterThanOrEqual(1);

      store.currentSession = null;
      store.currentRoom = null;
      await vi.advanceTimersByTimeAsync(0);
      expect(vi.getTimerCount(), 'the room-less arm must clear the interval').toBe(0);

      getState.mockClear();
      getMembers.mockClear();
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS * 3);
      expect(getState).not.toHaveBeenCalled();
      expect(getMembers).not.toHaveBeenCalled();
      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('joining a room while the page is already mounted arms the poll and reads once', async () => {
    // The `?room=` flow: the page mounts with no session, the modal joins, and
    // the roster must go live from THERE rather than waiting for a remount.
    // Non-vacuity control for the room-less pin above — the same watcher must
    // arm on the way IN, or "never polls" would pass for the wrong reason.
    vi.useFakeTimers();
    try {
      const { w, store } = await mountPage({ flush: false });
      await vi.advanceTimersByTimeAsync(0);
      expect(getTimerArmed()).toBe(false);

      store.currentSession = makeSession();
      store.currentRoom = room as never;
      await vi.advanceTimersByTimeAsync(0);

      expect(getState).toHaveBeenCalledTimes(1); // immediate leg
      expect(vi.getTimerCount()).toBeGreaterThanOrEqual(1); // and now it repeats
      getState.mockClear();
      await vi.advanceTimersByTimeAsync(ROSTER_POLL_MS);
      expect(getState).toHaveBeenCalledTimes(1);
      w.unmount();
    } finally {
      vi.useRealTimers();
    }
  });
});

/** Whether ANY interval/timeout is live right now. Helper, not a store read. */
function getTimerArmed(): boolean {
  return vi.getTimerCount() > 0;
}

/* ── clause 3: ui-player-085 — an unknown status is never green ───────────── */

describe('S-player-043 / ui-player-085 — the page chip answers an unknown state honestly', () => {
  const room = { id: 'room-1', name: 'Movie Night', isPublic: true, memberCount: 1 };

  /** The badge's own rendered triple: text, glyph, palette class. */
  function chip(w: VueWrapper): { text: string; icon: string | undefined; classes: string[] } {
    const badge = w.find('.syncplay-page__status-badge');
    return {
      text: badge.text(),
      // `.element`, not the DOMWrapper: `contains` is a Node method (the
      // pre-existing helper at :623-629 reads it the same way).
      icon: w
        .findAllComponents(Icon)
        .find((i) => badge.element.contains(i.element))
        ?.props('name') as string | undefined,
      classes: badge.classes(),
    };
  }

  /** Mount a page whose store reports `value` as its syncStatus. */
  async function chipFor(value: unknown) {
    const { w } = await mountPage({
      session: makeSession(),
      room,
      beforeMount: (s) => forceStatus(s, value),
    });
    return { w, c: chip(w) };
  }

  /**
   * HALF ONE of the two-directional contract: the three states the store can
   * really report keep their own arms. Without this, "unknown → neutral" could
   * be bought by collapsing EVERY arm to neutral — a mutant that makes the
   // whole chip permanently red is a green suite away.
   */
  it.each([
    ['synced', 'Synced', 'check', 'syncplay-page__status-badge--synced'],
    ['re-syncing', 'Re-syncing', 'spinner', 'syncplay-page__status-badge--re-syncing'],
    ['outOfSync', 'Out of sync', 'alert', 'syncplay-page__status-badge--outOfSync'],
  ] as const)('known state %s still renders its own arm (%s / %s)', async (value, text, icon, cls) => {
    const { w, c } = await chipFor(value);
    expect(c.text).toContain(text);
    expect(c.icon).toBe(icon);
    expect(c.classes).toContain(cls);
    w.unmount();
  });

  /**
   * HALF TWO: values genuinely outside the union. The cast is the point — each
   * of these is a type error at the call site, which is exactly why the helper
   * takes `unknown` and owns a real default arm instead of trusting the
   * compiler to certify a switch over a union it cannot see at runtime.
   */
  it.each([
    ['a future string state', 're-resolving'],
    ['another future string state', 'moderator'],
    ['the empty string', ''],
    ['null', null],
    ['undefined (the session vanished)', undefined],
    ['a number', 0],
    ['a truthy number', 1],
    ['a boolean', true],
    ['an object', {}],
    ['an array', []],
  ] as const)('unknown status — %s — never renders green', async (_name, value) => {
    const { w, c } = await chipFor(value as never);
    // The three green markers, each denied separately: a cure that fixed the
    // LABEL but left the glyph or the palette green is still a lie.
    expect(c.text).not.toContain('Synced');
    expect(c.icon).not.toBe('check');
    expect(c.classes).not.toContain('syncplay-page__status-badge--synced');
    // …and what it renders INSTEAD is the honest arm, not a blank.
    expect(c.text).toContain('Out of sync');
    expect(c.icon).toBe('alert');
    expect(c.classes).toContain('syncplay-page__status-badge--outOfSync');
    w.unmount();
  });

  it('MIRROR — the page chip and the Overlay call the SAME function, so they cannot diverge again', async () => {
    // The seat's word is "mirroring the Overlay", and ui-player-085's whole
    // complaint was that the two surfaces answered one unexpected state in
    // OPPOSITE directions. So the pin is not "the page looks reasonable" — it
    // is equality with the symbol the Overlay's own computed calls
    // (`SyncPlayOverlay.vue:152` at the head of this step:
    // `statusView = computed(() => syncStatusView(status.value))`).
    //
    // No shared helper existed at the anchor: the seat names
    // `SyncPlayOverlay.vue` "(shared status helper)"
    // (reviews/seats/phlix-ui__player/S-player-043.md:5) and the two files each
    // carried their own switch. `syncStatusView` is the helper the seat asked
    // for, created in the file the seat named, and this assertion is what stops
    // either surface from growing a private copy again.
    const values: unknown[] = ['synced', 're-syncing', 'outOfSync', 're-resolving', null, undefined, 7, ''];
    for (const value of values) {
      const expected: SyncPlayStatusView = syncStatusView(value);
      const { w, c } = await chipFor(value);
      expect(c.icon, `icon for ${JSON.stringify(value)}`).toBe(expected.icon);
      expect(c.classes, `palette for ${JSON.stringify(value)}`).toContain(
        `syncplay-page__status-badge--${expected.tone}`,
      );
      // The label is the catalog resolution of the helper's own key — not a
      // string this file repeats.
      expect(c.text, `label for ${JSON.stringify(value)}`).toContain(
        expected.labelKey === 'syncplay.synced'
          ? 'Synced'
          : expected.labelKey === 'syncplay.reSyncing'
            ? 'Re-syncing'
            : 'Out of sync',
      );
      // And the green arm is reachable at all, so the loop above cannot pass
      // by being permanently neutral.
      if (value === 'synced') expect(expected.tone).toBe('synced');
      w.unmount();
    }
  });

  it('THE PAGE CARRIES NO PRIVATE STATUS MAP ANY MORE — the divergence is unrepresentable', async () => {
    // Structural pin behind the behavioral ones: `statusIcon`/`statusLabel` are
    // now one-line reads of the shared view, and the page's template binds the
    // helper's `tone` rather than the raw store string. Read the shipped file
    // rather than trusting this comment — a second switch that survives here
    // would keep the behavioral pins green (both maps can be honest at the same
    // instant) and re-arm the drift ui-player-085 was filed for.
    // Read the shipped file as DATA — the house census idiom (cf.
    // `SyncPlayOverlay.test.ts:143`, which reads these same files the same
    // way), with comments stripped so this suite's own prose can never arm the
    // scan it is running.
    //
    // ⚠ The path MUST be indirected through a parameter: Vite statically
    // rewrites `new URL('./SyncPlayPage.vue', import.meta.url)` — the literal
    // form — into an ASSET url, and `readFileSync` then dies with "The URL
    // must be of scheme file". Measured both ways in this harness before
    // adopting this one. A variable is invisible to that rewrite.
    const readSource = (file: string): string => readFileSync(new URL(file, import.meta.url), 'utf8');
    const page = readSource('./SyncPlayPage.vue');
    const stripped = page.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');

    // No `switch` on the status survives in the page, and no `syncplay.synced`
    // literal is reachable from a default arm.
    expect(stripped).not.toMatch(/switch\s*\(\s*syncPlay\.syncStatus/);
    expect(stripped).toMatch(/syncStatusView\(/);
    // The palette class binds the helper's tone, never the raw wire string.
    expect(stripped).toMatch(/status-badge--\$\{statusView\.tone\}/);
    expect(stripped).not.toMatch(/status-badge--\$\{syncPlay\.syncStatus\}/);
  });
});
