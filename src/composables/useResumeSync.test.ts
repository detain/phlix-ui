/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';

// Mock the auth store so we control isLoggedIn + the client.get response. The real
// usePlayerStore is used so we assert the merge reaches the actual resume map.
// `state` is a REAL reactive object (the useResumeReporter.test.ts idiom): the
// composable's account-scope watcher is `watch(() => resumeScopeOf(auth.isLoggedIn,
// auth.user?.id), …)`, and a plain-object getter tracks NO dependency — it would
// never re-fire against the mock. Reactive keeps the mock honest for the new
// syncedItems-clear / account-switch pins. The pre-existing pins only READ
// state.loggedIn, so widening it to reactive state is behavior-preserving for them.
const { get, state } = await vi.hoisted(async () => {
  const { reactive } = await import('vue');
  return {
    get: vi.fn(),
    state: reactive({ loggedIn: true, userId: '' as string }),
  };
});
// A STABLE singleton (the real useAuthStore() hands back one pinia instance per
// app), so the composable's identity-keyed rebind guard sees the same object
// across calls and never stacks watchers. Reads route through the shared reactive
// `state`, so the account-scope watcher tracks the same transitions it does live.
vi.mock('../stores/useAuthStore', () => {
  const authMock = {
    get isLoggedIn() {
      return state.loggedIn;
    },
    get user() {
      return state.userId ? { id: state.userId } : null;
    },
    client: { get },
  };
  return { useAuthStore: () => authMock };
});

import { useResumeSync } from './useResumeSync';
import { usePlayerStore } from '../stores/usePlayerStore';

beforeEach(() => {
  localStorage.clear();
  state.loggedIn = true;
  state.userId = '';
  get.mockReset();
  vi.stubGlobal(
    'matchMedia',
    vi.fn((q: string) => ({
      matches: false,
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
  setActivePinia(createPinia());
});

describe('useResumeSync', () => {
  it('fetches continue-watching, converts ticks→seconds, and merges into the resume map', async () => {
    get.mockResolvedValue({
      items: [
        { id: 'm1', position_ticks: 1_200_000_000 }, // 120s
        { id: 'm2', position_ticks: 45_000_000 }, // 4.5s → floor 4
      ],
    });
    const player = usePlayerStore();
    await useResumeSync().syncResume();

    expect(get).toHaveBeenCalledWith('/api/v1/users/me/continue-watching');
    expect(player.resumePositionFor('m1')).toBe(120);
    expect(player.resumePositionFor('m2')).toBe(4);
  });

  it('is a no-op (no request) when logged out', async () => {
    state.loggedIn = false;
    const player = usePlayerStore();
    await useResumeSync().syncResume();
    expect(get).not.toHaveBeenCalled();
    expect(player.resumeMap).toEqual({});
  });

  it('swallows a request failure and leaves the local map untouched', async () => {
    get.mockRejectedValue(new Error('offline'));
    const player = usePlayerStore();
    player.saveResume('local', 90, 600);
    await expect(useResumeSync().syncResume()).resolves.toBeUndefined();
    expect(player.resumePositionFor('local')).toBe(90);
  });

  it('skips rows missing an id, missing ticks, or with non-positive ticks', async () => {
    get.mockResolvedValue({
      items: [
        { position_ticks: 100_000_000 }, // no id
        { id: 'no-ticks' }, // no ticks
        { id: 'zero', position_ticks: 0 },
        { id: 'ok', position_ticks: 600_000_000 }, // 60s
      ],
    });
    const player = usePlayerStore();
    await useResumeSync().syncResume();
    expect(player.resumePositionFor('no-ticks')).toBeNull();
    expect(player.resumePositionFor('zero')).toBeNull();
    expect(player.resumePositionFor('ok')).toBe(60);
  });

  it('tolerates a response with no items array', async () => {
    get.mockResolvedValue({});
    const player = usePlayerStore();
    await expect(useResumeSync().syncResume()).resolves.toBeUndefined();
    expect(player.resumeMap).toEqual({});
  });

  it('exposes the full synced items as a REACTIVE ref that updates on reassignment (U-N4)', async () => {
    // Guards the production reactivity bug: syncResume must publish the full
    // item payloads through a ref whose reassignment propagates to consumers.
    // A consumer that captured the ref BEFORE the first sync must still see the
    // items after syncResume — which is impossible with a getter-returned plain
    // array that gets reassigned (the old, buggy shape).
    get.mockResolvedValue({
      items: [
        { id: 'm1', name: 'Resumed', type: 'movie', position_ticks: 600_000_000 },
        { id: 'no-ticks', name: 'Skip' }, // filtered out (no position)
      ],
    });
    // Destructure/capture the handle BEFORE the sync — mirrors BrowsePage's
    // `const { continueWatchingItems } = useResumeSync()` at setup.
    const { syncResume, continueWatchingItems } = useResumeSync();

    await syncResume();

    // The SAME captured handle now reflects the reassigned payload (only the row
    // with positive ticks is retained). Impossible if it were a getter-returned
    // plain array that syncResume reassigns out from under the caller.
    expect(continueWatchingItems.value.map((i) => i.id)).toEqual(['m1']);
  });

  it('shares one reactive source across composable instances', async () => {
    // PhlixApp, BrowsePage and the visibility handler each call useResumeSync();
    // a sync from ONE instance must be visible to the others (shared item feed).
    get.mockResolvedValue({
      items: [{ id: 'shared', name: 'Shared', type: 'movie', position_ticks: 300_000_000 }],
    });
    const producer = useResumeSync();
    const consumer = useResumeSync();

    await producer.syncResume();

    expect(consumer.continueWatchingItems.value.map((i) => i.id)).toEqual(['shared']);
  });
});

describe('audit #5 — listener refcount + in-flight dedupe', () => {
  it('keeps the visibility listener until the LAST scoped consumer unmounts', async () => {
    const { defineComponent } = await import('vue');
    const { mount } = await import('@vue/test-utils');
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    const visibilityRemovals = () =>
      removeSpy.mock.calls.filter((c) => c[0] === 'visibilitychange').length;

    const Comp = defineComponent({
      setup() {
        useResumeSync();
        return () => null;
      },
    });
    const a = mount(Comp);
    const b = mount(Comp);

    const before = visibilityRemovals();
    a.unmount(); // one of two scoped consumers leaves — listener must survive
    expect(visibilityRemovals()).toBe(before);

    b.unmount(); // last one out — now detach
    expect(visibilityRemovals()).toBe(before + 1);
    removeSpy.mockRestore();
  });

  it('concurrent syncResume calls share ONE request; later calls re-fetch', async () => {
    let resolveGet!: (value: unknown) => void;
    get.mockImplementationOnce(() => new Promise((res) => { resolveGet = res; }));

    const { syncResume } = useResumeSync();
    const p1 = syncResume();
    const p2 = syncResume();
    expect(p1).toBe(p2); // the SAME promise, not two requests
    expect(get).toHaveBeenCalledTimes(1);

    resolveGet({ items: [] });
    await Promise.all([p1, p2]);

    // The memo is cleared after settle — the next intent hits the network again.
    get.mockResolvedValue({ items: [] });
    await syncResume();
    expect(get).toHaveBeenCalledTimes(2);
  });
});

// S-player-026 (finding ui-player-022) — the module-level `syncedItems` rail and
// the in-flight merge are account-scoped too, not just the localStorage map.
describe('useResumeSync — S-player-026 account-scoped rail', () => {
  it('clears syncedItems when the account scope moves (logout)', async () => {
    get.mockResolvedValue({
      items: [{ id: 'cw1', name: 'CW', type: 'movie', position_ticks: 600_000_000 }],
    });
    const { syncResume, continueWatchingItems } = useResumeSync();
    await syncResume();
    expect(continueWatchingItems.value.map((i) => i.id)).toEqual(['cw1']);

    // A logs out. The shared module ref must not keep A's rows for the next user.
    state.loggedIn = false;
    expect(continueWatchingItems.value).toEqual([]);
  });

  it('clears syncedItems on a switch to a different account (no reload)', async () => {
    state.userId = 'userA';
    get.mockResolvedValue({
      items: [{ id: 'a-item', name: 'A', type: 'movie', position_ticks: 600_000_000 }],
    });
    const { syncResume, continueWatchingItems } = useResumeSync();
    await syncResume();
    expect(continueWatchingItems.value.map((i) => i.id)).toEqual(['a-item']);

    // B authenticates in the same document — A's rail rows are gone before B's
    // own sync ever lands.
    state.userId = 'userB';
    expect(continueWatchingItems.value).toEqual([]);
  });

  it('a response that lands after the account moved is NOT merged', async () => {
    // A's continue-watching fetch is in flight; the account switches to B before
    // it resolves. Merging A's positions into B's session is exactly the leak the
    // finding is about, arriving over the network rather than through storage.
    state.userId = 'userA';
    let resolveGet!: (value: unknown) => void;
    get.mockImplementationOnce(() => new Promise((res) => { resolveGet = res; }));
    const { syncResume } = useResumeSync();
    const inflight = syncResume();

    // Account moves while the request is open.
    state.userId = 'userB';
    const player = usePlayerStore();
    resolveGet({ items: [{ id: 'a-secret', position_ticks: 600_000_000 }] });
    await inflight;

    expect(player.resumePositionFor('a-secret')).toBeNull();
    expect(player.resumeMap).toEqual({});
  });
});
