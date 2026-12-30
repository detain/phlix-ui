/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { defineComponent, isReactive, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { useUserItemDataStore, ENTRY_MAX } from './useUserItemDataStore';
import { useProfileStore } from './useProfileStore';
import { useAuthStore } from './useAuthStore';
import { cacheMediaItem, getMediaItemCacheEntry } from '../composables/useMediaItemCache';
import { useToastStore } from './useToastStore';
import { NetworkError, TimeoutError } from '../api/errors';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import type { PhlixAppConfig } from '../app/types';
import type { MediaDetail, MediaItem } from '../types/media-item';
import { isRoute } from '../test/route-match';

/**
 * The four per-item write routes this store posts to.
 *
 * S193: asserted with {@link isRoute} — the pathname must END WITH the route — rather
 * than `toContain('/api/v1/media/m1/favorite')`, which is also satisfied by
 * `/api/v1/media/m1/favorite-MUTATED`. `endsWith`, not `===`: the media base
 * legitimately prefixes the path on the hub.
 */
const favoritePath = (id: string): string => `/api/v1/media/${encodeURIComponent(id)}/favorite`;
const watchedPath = (id: string): string => `/api/v1/media/${encodeURIComponent(id)}/watched`;
const unwatchedPath = (id: string): string => `/api/v1/media/${encodeURIComponent(id)}/unwatched`;
const likePath = (id: string): string => `/api/v1/media/${encodeURIComponent(id)}/like`;

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

/** Minimal MediaDetail factory — only the fields the store reads. */
function detail(id: string, user_data?: MediaDetail['user_data']): MediaDetail {
  return { id, user_data } as unknown as MediaDetail;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useUserItemDataStore', () => {
  describe('hydrate', () => {
    it('seeds the entry from the item user_data', () => {
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: true, rating: 7, like_level: 2, watched: true }));
      expect(store.isFavorite('m1')).toBe(true);
      expect(store.isWatched('m1')).toBe(true);
      expect(store.get('m1')).toEqual({ favorite: true, rating: 7, like_level: 2, watched: true });
    });

    it('defaults favorite=false, rating=null, like_level=0 when user_data is absent', () => {
      const store = useUserItemDataStore();
      store.hydrate(detail('m2'));
      expect(store.isFavorite('m2')).toBe(false);
      expect(store.get('m2')).toEqual({ favorite: false, rating: null, like_level: 0, watched: false });
    });

    it('defaults when user_data is null', () => {
      const store = useUserItemDataStore();
      store.hydrate(detail('m3', null));
      expect(store.get('m3')).toEqual({ favorite: false, rating: null, like_level: 0, watched: false });
    });

    it('defaults missing like_level to 0 while keeping favorite/rating', () => {
      const store = useUserItemDataStore();
      store.hydrate(detail('m4', { favorite: true, rating: null }));
      expect(store.get('m4')).toEqual({ favorite: true, rating: null, like_level: 0, watched: false });
    });

    it('ignores a null/undefined item', () => {
      const store = useUserItemDataStore();
      expect(() => store.hydrate(null)).not.toThrow();
      expect(() => store.hydrate(undefined)).not.toThrow();
      expect(store.entries.size).toBe(0);
    });
  });

  describe('isFavorite', () => {
    it('returns false for an unknown id', () => {
      const store = useUserItemDataStore();
      expect(store.isFavorite('nope')).toBe(false);
    });
  });

  describe('get — default identity (ui-shell-046)', () => {
    it('two reads of an unrated id return the same object reference', () => {
      // The spread-copy default minted a NEW object per read, breaking the
      // reference equality prop-identity memoization consumers rely on. The
      // fix hands out the canonical frozen DEFAULT_ENTRY itself.
      const store = useUserItemDataStore();
      const first = store.get('unrated');
      const second = store.get('unrated');
      expect(first).toBe(second);
      expect(first).toEqual({ favorite: false, rating: null, like_level: 0, watched: false });
    });

    it('the returned default is frozen — a consumer cannot mutate the shared entry', () => {
      const store = useUserItemDataStore();
      expect(Object.isFrozen(store.get('unrated'))).toBe(true);
    });
  });

  describe('toggleFavorite', () => {
    it('flips the getter synchronously (optimistic) before the API resolves', () => {
      const fetchMock = vi.fn().mockReturnValue(
        new Promise<Response>(() => {
          /* never resolves — proves the flip is synchronous */
        }),
      );
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      const p = store.toggleFavorite('m1', '');
      // Synchronously visible, before awaiting the promise.
      expect(store.isFavorite('m1')).toBe(true);
      void p;
    });

    it('calls addFavorite (POST) when favoriting and keeps the flag on success', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'Added to favorites' }));
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      await store.toggleFavorite('m1', '');

      expect(store.isFavorite('m1')).toBe(true);
      const [url, init] = fetchMock.mock.calls[0]!;
      expect(isRoute(url, favoritePath('m1'))).toBe(true);
      expect((init as RequestInit).method).toBe('POST');
    });

    it('calls removeFavorite (DELETE) when un-favoriting', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'Removed from favorites' }));
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: true, rating: null, like_level: 0 }));

      await store.toggleFavorite('m1', '');

      expect(store.isFavorite('m1')).toBe(false);
      const [url, init] = fetchMock.mock.calls[0]!;
      expect(isRoute(url, favoritePath('m1'))).toBe(true);
      expect((init as RequestInit).method).toBe('DELETE');
    });

    it('rolls back the optimistic flip and surfaces a toast on API failure', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      await store.toggleFavorite('m1', '');

      // Rolled back to the original (false) state.
      expect(store.isFavorite('m1')).toBe(false);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      // UI-m49 (review ui__webux): the action context speaks the catalog — the
      // exact English default plus the preserved error-detail suffix (the raw
      // `Failed to …` literals shipped untranslated to all six locales).
      expect(toastSpy.mock.calls[0]![0]).toBe(`${DEFAULT_MESSAGES.itemActions.favoriteAddError}: network down`);
    });

    it('rolls back a remove (back to favorited) and toasts on failure', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('boom')));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: true, rating: null, like_level: 0 }));

      await store.toggleFavorite('m1', '');

      expect(store.isFavorite('m1')).toBe(true);
      // UI-m49 rotated (bug-encoding): exact catalog string, remove arm.
      expect(toastSpy.mock.calls[0]![0]).toBe(`${DEFAULT_MESSAGES.itemActions.favoriteRemoveError}: boom`);
    });

    it('preserves rating and like_level across a toggle', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' })));
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: 9, like_level: 3 }));

      await store.toggleFavorite('m1', '');

      expect(store.get('m1')).toEqual({ favorite: true, rating: 9, like_level: 3, watched: false });
    });

    it('toggles an unknown id (defaulted entry → favorited)', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' })));
      const store = useUserItemDataStore();

      await store.toggleFavorite('fresh', '');

      expect(store.isFavorite('fresh')).toBe(true);
    });
  });

  describe('isWatched', () => {
    it('returns false for an unknown id', () => {
      const store = useUserItemDataStore();
      expect(store.isWatched('nope')).toBe(false);
    });

    it('reflects a hydrated watched flag', () => {
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 0, watched: true }));
      expect(store.isWatched('m1')).toBe(true);
    });
  });

  describe('toggleWatched', () => {
    it('flips the getter synchronously (optimistic) before the API resolves', () => {
      const fetchMock = vi.fn().mockReturnValue(
        new Promise<Response>(() => {
          /* never resolves — proves the flip is synchronous */
        }),
      );
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      const p = store.toggleWatched('m1', '');
      expect(store.isWatched('m1')).toBe(true);
      void p;
    });

    it('POSTs /watched when marking watched and keeps the flag on success', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' }));
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      await store.toggleWatched('m1', '');

      expect(store.isWatched('m1')).toBe(true);
      const [url, init] = fetchMock.mock.calls[0]!;
      expect(isRoute(url, watchedPath('m1'))).toBe(true);
      expect((init as RequestInit).method).toBe('POST');
    });

    it('POSTs /unwatched when clearing watched', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' }));
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 0, watched: true }));

      await store.toggleWatched('m1', '');

      expect(store.isWatched('m1')).toBe(false);
      const [url, init] = fetchMock.mock.calls[0]!;
      expect(isRoute(url, unwatchedPath('m1'))).toBe(true);
      expect((init as RequestInit).method).toBe('POST');
    });

    it('rolls back the optimistic flip and toasts on API failure', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      await store.toggleWatched('m1', '');

      expect(store.isWatched('m1')).toBe(false);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      // UI-m49 rotated (loose containment → exact catalog string): mark-watched arm.
      expect(toastSpy.mock.calls[0]![0]).toBe(`${DEFAULT_MESSAGES.itemActions.markWatchedError}: network down`);
    });

    it('toasts the catalog unwatched-failure copy (UI-m49, new arm)', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 0, watched: true }));

      await store.toggleWatched('m1', '');

      expect(store.isWatched('m1')).toBe(true);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(toastSpy.mock.calls[0]![0]).toBe(`${DEFAULT_MESSAGES.itemActions.markUnwatchedError}: network down`);
    });

    it('preserves favorite/rating/like_level across a watched toggle', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' })));
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: true, rating: 9, like_level: 3 }));

      await store.toggleWatched('m1', '');

      expect(store.get('m1')).toEqual({ favorite: true, rating: 9, like_level: 3, watched: true });
    });
  });

  describe('likeLevel', () => {
    it('returns 0 for an unknown id', () => {
      const store = useUserItemDataStore();
      expect(store.likeLevel('nope')).toBe(0);
    });

    it('reflects a hydrated like_level', () => {
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 2 }));
      expect(store.likeLevel('m1')).toBe(2);
    });
  });

  describe('setLike', () => {
    it('sets the level synchronously (optimistic) before the API resolves', () => {
      const fetchMock = vi.fn().mockReturnValue(
        new Promise<Response>(() => {
          /* never resolves — proves the set is synchronous */
        }),
      );
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      const p = store.setLike('m1', 1, '');
      expect(store.likeLevel('m1')).toBe(1);
      void p;
    });

    it('PUTs the requested level exactly once', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'Rating saved' }));
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      await store.setLike('m1', 2, '');

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0]!;
      expect(isRoute(url, likePath('m1'))).toBe(true);
      expect((init as RequestInit).method).toBe('PUT');
      expect((init as RequestInit).body).toBe(JSON.stringify({ level: 2 }));
      expect(store.likeLevel('m1')).toBe(2);
    });

    it('accepts the full −2..2 axis (like, love, dislike, strongly dislike, clear)', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' }));
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      for (const level of [1, 2, -1, -2, 0]) {
        await store.setLike('m1', level, '');
        expect(store.likeLevel('m1')).toBe(level);
      }
      expect((fetchMock.mock.calls[2]![1] as RequestInit).body).toBe(JSON.stringify({ level: -1 }));
      expect((fetchMock.mock.calls[3]![1] as RequestInit).body).toBe(JSON.stringify({ level: -2 }));
    });

    it('clamps out-of-range levels into −2..2 before caching + persisting', async () => {
      const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' }));
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      await store.setLike('m1', 9, '');
      expect(store.likeLevel('m1')).toBe(2);
      expect((fetchMock.mock.calls[0]![1] as RequestInit).body).toBe(JSON.stringify({ level: 2 }));

      await store.setLike('m1', -9, '');
      expect(store.likeLevel('m1')).toBe(-2);
      expect((fetchMock.mock.calls[1]![1] as RequestInit).body).toBe(JSON.stringify({ level: -2 }));
    });

    it('rolls back to the prior level and toasts on API failure', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 2 }));

      await store.setLike('m1', -1, '');

      // 2 → −1 optimistically, then rolled back to 2 on the rejected write.
      expect(store.likeLevel('m1')).toBe(2);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      // UI-m49 rotated (loose containment → exact catalog string): rating arm.
      expect(toastSpy.mock.calls[0]![0]).toBe(`${DEFAULT_MESSAGES.itemActions.ratingSaveError}: network down`);
    });

    it('preserves favorite and rating across a rating change', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' })));
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: true, rating: 9, like_level: 1 }));

      await store.setLike('m1', 2, '');

      expect(store.get('m1')).toEqual({ favorite: true, rating: 9, like_level: 2, watched: false });
    });

    it('rates an unknown id from the default 0', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ message: 'ok' })));
      const store = useUserItemDataStore();

      await store.setLike('fresh', -1, '');

      expect(store.likeLevel('fresh')).toBe(-1);
    });
  });

  describe('reset', () => {
    it('clears the cache', () => {
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: true, rating: null, like_level: 0 }));
      store.reset();
      expect(store.entries.size).toBe(0);
      expect(store.isFavorite('m1')).toBe(false);
    });
  });

  // S82 — per-item favorite/watched flags are scoped to the ACTIVE PROFILE
  // server-side, so a real profile swap must drop the whole cache. This proves
  // the `useProfileStore.epoch` wiring end-to-end: a completed switch (which
  // bumps `epoch` only on an id→different-id change) clears entries, and the
  // same-profile no-op switch does NOT needlessly wipe it.
  describe('profile-scope invalidation (S82)', () => {
    beforeEach(() => {
      localStorage.setItem('access_token', 'AT');
      localStorage.setItem('refresh_token', 'RT');
    });

    function profilesFetch(activeId: string) {
      return vi.fn(async (rawUrl: unknown, init?: { method?: string }) => {
        const url = String(rawUrl);
        const method = (init?.method ?? 'GET').toUpperCase();
        if (method === 'POST' && isRoute(url, '/api/v1/profiles/p2/switch')) {
          return jsonResponse({
            access_token: 'AT2',
            refresh_token: 'RT2',
            profile_id: 'p2',
            token_type: 'Bearer',
            expires_in: 3600,
            user: { id: 'u1', is_admin: false },
          });
        }
        if (method === 'GET' && isRoute(url, '/api/v1/profiles')) {
          return jsonResponse({
            profiles: [
              { id: 'p1', name: 'Alice', is_active: activeId === 'p1' },
              { id: 'p2', name: 'Kids', is_active: activeId === 'p2' },
            ],
          });
        }
        throw new Error(`unstubbed: ${method} ${url}`);
      });
    }

    it('a completed profile switch clears the item-data cache', async () => {
      const profiles = useProfileStore();
      const store = useUserItemDataStore();
      vi.stubGlobal('fetch', profilesFetch('p1'));
      await profiles.load();
      store.hydrate(detail('m1', { favorite: true, rating: 8, like_level: 1 }));
      expect(store.isFavorite('m1')).toBe(true);

      // Pre-switch, the SAME-profile no-op must NOT clear (epoch unchanged).
      expect(await profiles.switchTo('p1')).toBe(true);
      expect(store.isFavorite('m1')).toBe(true);

      // The real p1 → p2 swap bumps epoch → the watcher drops the map (the
      // pre-flush watcher runs within the awaited switch's microtask turn).
      expect(await profiles.switchTo('p2')).toBe(true);
      await nextTick();
      expect(store.entries.size).toBe(0);
      expect(store.isFavorite('m1')).toBe(false);
    });
  });

  // UI-m48 (review ui__webux): each toggle snapshotted its OWN pre-flip value
  // for rollback. With overlapping writes that snapshot can be two commits
  // stale — the cache lands on a value the server never held. The cure keeps a
  // per-item last-known-SERVER record (hydrate + every successful write feed
  // it) and rolls back to it, falling back to the old snapshot only when the
  // server has never spoken about the item.
  describe('UI-m48 — rollback lands on server truth, not a stale snapshot', () => {
    it('a late failure after two successful overlapping toggles restores the SERVER value', async () => {
      let lateReject: (reason: unknown) => void = () => {};
      const slow = new Promise<Response>((_resolve, reject) => {
        lateReject = reject;
      });
      const fetchMock = vi
        .fn()
        .mockImplementationOnce(() => slow) // A: false→true — hangs, will fail last
        .mockResolvedValueOnce(jsonResponse({ message: 'ok' })) // B: true→false — lands
        .mockResolvedValueOnce(jsonResponse({ message: 'ok' })); // C: false→true — lands
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 0 }));

      const pending = store.toggleFavorite('m1', ''); // A (its snapshot: false)
      await store.toggleFavorite('m1', ''); // B → server false
      await store.toggleFavorite('m1', ''); // C → server true
      expect(store.isFavorite('m1')).toBe(true);

      lateReject(new Error('network down'));
      await pending; // A's rollback fires now

      // Server truth is TRUE (C). The old code restored A's stale snapshot
      // (false) — cache diverging from the server until the next hydrate.
      expect(store.isFavorite('m1')).toBe(true);
    });

    it('a late like_level failure rolls back to the server-confirmed level', async () => {
      let lateReject: (reason: unknown) => void = () => {};
      const slow = new Promise<Response>((_resolve, reject) => {
        lateReject = reject;
      });
      const fetchMock = vi
        .fn()
        .mockImplementationOnce(() => slow) // A: 0→2 — will fail last
        .mockResolvedValueOnce(jsonResponse({ message: 'ok' })); // B: 2→1 — lands
      vi.stubGlobal('fetch', fetchMock);
      const store = useUserItemDataStore();
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 0 }));

      const pending = store.setLike('m1', 2, ''); // A (its snapshot: 0)
      await store.setLike('m1', 1, ''); // B → server 1

      lateReject(new Error('network down'));
      await pending; // A's rollback fires now

      // Server truth is 1; the old code restored A's stale snapshot (0).
      expect(store.likeLevel('m1')).toBe(1);
    });

    it('with no server record yet, rollback falls back to the pre-flip snapshot (old law held)', async () => {
      // Never hydrated: the server has never spoken about this item, so the
      // pre-flip snapshot IS the best-known value — the cure must not invent a
      // phantom default beyond it. GREEN at parent by design (fallback arm).
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
      const toasts = useToastStore();
      vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();

      await store.toggleFavorite('m1', '');

      expect(store.isFavorite('m1')).toBe(false);
    });
  });

  // S-ui-shell-04 (phlix-ui-shell-014): transport failures used to splice the
  // ENGLISH default carried on NetworkError/TimeoutError (or the client's own
  // generic label) after a localized prefix — the exact toast half the review
  // convicts. The store now classifies the error identity and re-resolves the
  // detail half through the `errors` catalog; only server-supplied text stays
  // raw (this layer cannot re-author the server's message).
  describe('transport classification (S-ui-shell-04 / phlix-ui-shell-014)', () => {
    /**
     * Mounts a throwaway host with a `phlixConfig` provide so useMessages()
     * inside the store setup resolves the overrides (the EN-half tests instantiate
     * the store directly, which falls back to catalog defaults). The pinia the
     * wrapper installs stays ACTIVE, so the test-scope useToastStore() below is
     * the SAME instance the store's actions toast through.
     */
    function localizedStore(config: PhlixAppConfig): ReturnType<typeof useUserItemDataStore> {
      let captured: ReturnType<typeof useUserItemDataStore> | null = null;
      const wrapper = mount(
        defineComponent({
          setup() {
            captured = useUserItemDataStore();
            return () => null;
          },
        }),
        { global: { plugins: [createPinia()], provide: { phlixConfig: config } } },
      );
      wrapper.unmount();
      return captured!;
    }

    it('routes a NetworkError through t(errors.network), not its English default', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new NetworkError()));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();
      store.hydrate(detail('m1'));

      await store.toggleFavorite('m1', '');

      // The thrown object's own message ('You appear to be offline. …') must
      // NOT appear — the toast carries the catalog value on both halves.
      expect(toastSpy.mock.calls[0]![0]).toBe(
        `${DEFAULT_MESSAGES.itemActions.favoriteAddError}: ${DEFAULT_MESSAGES.errors.network}`,
      );
      expect(toastSpy.mock.calls[0]![0]).not.toContain('You appear to be offline');
    });

    it('routes a TimeoutError through t(errors.timeout)', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TimeoutError()));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();

      await store.toggleFavorite('m1', '');

      // (No anti-string here: the TimeoutError default and the catalog entry
      // are the same sentence BY DESIGN — the toBe pins that it arrives via
      // t(), and test (f)/(g) below prove the locale routing with overrides.)
      expect(toastSpy.mock.calls[0]![0]).toBe(
        `${DEFAULT_MESSAGES.itemActions.favoriteAddError}: ${DEFAULT_MESSAGES.errors.timeout}`,
      );
    });

    it('re-localizes the client generic label on a codeless ApiError', async () => {
      // extractError's last resort now equals the catalog entry; the store
      // classifies the identity and renders it through t().
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, false, 500)));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();

      await store.toggleWatched('m1', '');

      expect(toastSpy.mock.calls[0]![0]).toBe(
        `${DEFAULT_MESSAGES.itemActions.markWatchedError}: ${DEFAULT_MESSAGES.errors.requestFailed}`,
      );
    });

    it('keeps a server-supplied ApiError message raw (not our text to author)', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(jsonResponse({ message: 'Server says no' }, false, 500)),
      );
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();

      await store.setLike('m1', 1, '');

      expect(toastSpy.mock.calls[0]![0]).toBe(
        `${DEFAULT_MESSAGES.itemActions.ratingSaveError}: Server says no`,
      );
    });

    it('degrades a non-Error rejection to the localized generic (no EN errMessage fallback)', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue('boom'));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');
      const store = useUserItemDataStore();

      await store.setLike('m1', 1, '');

      expect(toastSpy.mock.calls[0]![0]).toBe(
        `${DEFAULT_MESSAGES.itemActions.ratingSaveError}: ${DEFAULT_MESSAGES.errors.requestFailed}`,
      );
    });

    it('renders BOTH toast halves in the user locale — no English spliced after a localized prefix', async () => {
      const store = localizedStore({
        app: 'server',
        apiBase: '',
        messages: {
          errors: { network: 'DE_NETWORK', timeout: 'DE_TIMEOUT', requestFailed: 'DE_GENERIC' },
          itemActions: { favoriteAddError: 'DE_PREFIX' },
        },
      });
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new NetworkError()));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');

      await store.toggleFavorite('m1', '');

      expect(toastSpy.mock.calls[0]![0]).toBe('DE_PREFIX: DE_NETWORK');
    });

    it('classifies the client generic in the user locale too', async () => {
      const store = localizedStore({
        app: 'server',
        apiBase: '',
        messages: {
          errors: { network: 'DE_NETWORK', timeout: 'DE_TIMEOUT', requestFailed: 'DE_GENERIC' },
          itemActions: { markWatchedError: 'DE_WATCH' },
        },
      });
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, false, 500)));
      const toasts = useToastStore();
      const toastSpy = vi.spyOn(toasts, 'error');

      await store.toggleWatched('m1', '');

      expect(toastSpy.mock.calls[0]![0]).toBe('DE_WATCH: DE_GENERIC');
    });

    it('the store composes both halves via t() — no raw-errMessage splice remains', () => {
      const source = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), 'useUserItemDataStore.ts'),
        'utf8',
      );
      expect(source).toContain("t('errors.network')");
      expect(source).toContain("t('errors.timeout')");
      expect(source).toContain("t('errors.requestFailed')");
      // Every toast site now classifies: a silent re-inline of the raw channel
      // (errMessage(e) with no localized fallback) reddens this pin even when
      // the EN runtime strings still match by identity.
      expect(source).not.toMatch(/errMessage\(e\)/);
      expect(source).toMatch(/errMessage\(e, t\('errors\.requestFailed'\)\)/);
    });
  });
  // S-shell-037 (ui-shell-047): the entries cache was a deep `ref(new Map())`
  // that proxy-wrapped every entry on every read and grew for the whole
  // session. It is now a shallowRef over a shallowReactive Map with a hard
  // ENTRY_MAX FIFO bound. These tests pin the replacement contract: the
  // collection stays reactive (every optimistic flip and every external
  // `store.entries.set(...)` seeding site in the component tests depends on
  // it), the VALUES stay raw (no per-read proxy — the read-identity that
  // extends ui-shell-046's prop-identity memoization to rated entries), the
  // bound evicts the oldest insertion, and the source no longer deep-wraps.
  describe('bounded shallow entries cache (ui-shell-047 / S-shell-037)', () => {
    it('the entries map is reactive at the collection level', () => {
      const store = useUserItemDataStore();
      expect(isReactive(store.entries)).toBe(true);
    });

    it('a write to the map re-renders a consumer computed (explicit trigger)', async () => {
      // The optimistic-flip path the whole UI depends on: the shallowReactive
      // collection's set fires the trigger the computed subscribes to.
      const store = useUserItemDataStore();
      const seen: number[] = [];
      const Host = defineComponent({
        setup() {
          return () => {
            seen.push(store.likeLevel('m1'));
            return null;
          };
        },
      });
      const w = mount(Host);
      store.hydrate(detail('m1', { favorite: false, rating: null, like_level: 2 }));
      await nextTick();
      w.unmount();
      expect(seen[0]).toBe(0);
      expect(seen).toContain(2);
    });

    it('an external entries.set (the component-test seeding pattern) stays reactive', async () => {
      const store = useUserItemDataStore();
      const seen: boolean[] = [];
      const Host = defineComponent({
        setup() {
          return () => {
            seen.push(store.isFavorite('m1'));
            return null;
          };
        },
      });
      const w = mount(Host);
      store.entries.set('m1', { favorite: true, rating: null, like_level: 0, watched: false });
      await nextTick();
      w.unmount();
      expect(seen[0]).toBe(false);
      expect(seen).toContain(true);
    });

    it('stored entries are returned raw — no proxy wrapper on read', () => {
      const store = useUserItemDataStore();
      const seeded = { favorite: true, rating: 7, like_level: 2, watched: false };
      store.hydrate(detail('m1', seeded));
      // Same reference in and out: the per-read proxy the finding convicts is
      // gone, and prop-identity memoization holds for RATED items too.
      expect(store.get('m1')).toBe(store.entries.get('m1'));
      expect(isReactive(store.get('m1'))).toBe(false);
    });

    it('the map is capped at ENTRY_MAX with FIFO eviction', () => {
      const store = useUserItemDataStore();
      for (let i = 0; i <= ENTRY_MAX; i++) store.hydrate(detail(`m${i}`));
      expect(store.entries.size).toBe(ENTRY_MAX);
      // m0 (the oldest insertion) is the victim; the newest write survives.
      expect(store.entries.has('m0')).toBe(false);
      expect(store.entries.has(`m${ENTRY_MAX - 1}`)).toBe(true);
    });

    it('an evicted entry re-seeds on the next hydrate and lands at the tail', () => {
      const store = useUserItemDataStore();
      for (let i = 0; i <= ENTRY_MAX; i++) store.hydrate(detail(`m${i}`));
      expect(store.entries.has('m0')).toBe(false);
      store.hydrate(detail('m0', { favorite: true, rating: null, like_level: 0, watched: false }));
      expect(store.entries.size).toBe(ENTRY_MAX);
      expect(store.isFavorite('m0')).toBe(true);
      // Re-inserted: the PREVIOUS head is now the eviction victim.
      expect(store.entries.has('m1')).toBe(false);
    });

    it('a mass hydrate past the cap evicts the oldest and keeps the newest', () => {
      // 1,200 > ENTRY_MAX: every survivor is from the tail of the batch, every
      // victim from its head.
      const store = useUserItemDataStore();
      const N = 1200;
      for (let i = 0; i < N; i++) store.hydrate(detail(`x${i}`));
      expect(store.entries.size).toBe(ENTRY_MAX);
      expect(store.entries.has('x0')).toBe(false);
      expect(store.entries.has(`x${N - ENTRY_MAX - 1}`)).toBe(false);
      expect(store.entries.has(`x${N - ENTRY_MAX}`)).toBe(true);
      expect(store.entries.has(`x${N - 1}`)).toBe(true);
    });

    it('the source holds entries in a shallowRef over a shallowReactive map', () => {
      const source = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), 'useUserItemDataStore.ts'),
        'utf8',
      );
      expect(source).toMatch(/const entries = shallowRef<Map<string, UserItemData>>\(newEntries\(\)\)/);
      expect(source).toMatch(/return shallowReactive\(new Map<string, UserItemData>\(\)\)/);
      // A deep ref() assignment anywhere in the file is the old shape
      // resurrected (the docblock quotes the old code in backticks — the pin
      // targets `= ref(`/`= ref<`, which only real code can produce).
      expect(source).not.toMatch(/=\s*ref[<(]/);
      // The cap is enforced on the single write path, not by hope.
      expect(source).toMatch(/while \(map\.size > ENTRY_MAX\)/);
    });
  });
});

// phlix-ui__shell::S-shell-015 — the WRITE-ROLLBACK arm of the scope-epoch
// class S-shell-006 closed for the media grid cache. toggleFavorite's catch
// used to roll back unconditionally: a failure that lands after a profile
// switch (or an account death) writes the OLD scope's pre-click value into
// the NEW scope's freshly-wiped map — the epoch watcher's clear is undone by
// the late rollback itself, and the new profile's card renders the previous
// profile's state with no server ever having said so. The cure captures
// profiles.epoch + authStore.accountEpoch at issue time and refuses the
// mutation when either moved (the useMediaStore.networkFetch:345-346 idiom).
// The toast is NOT suppressed — the write genuinely failed and that fact is
// scope-independent; only the state mutation is scope-bound. Assertions are
// the OBSERVABLE consequence (the kid's map holds no re-seeded entry; a kid
// hydrate stands untouched), never merely "epoch changed value".
describe('useUserItemDataStore — late rollback refuses across a moved scope epoch (phlix-ui__shell::S-shell-015)', () => {
  const ADULT_TOKEN = 'AT-ADULT';
  const KID_TOKEN = 'AT-KID';

  function profileRow(id: string, isActive: boolean): Record<string, unknown> {
    return {
      id,
      user_id: 'u1',
      name: id,
      avatar_url: null,
      is_active: isActive,
      is_admin: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
  }

  /**
   * Fake the server's per-profile scoping the way shell-006's harness does:
   * the switch re-mints the bearer, and the ADULT's DELETE /favorite is held
   * open so its FAILURE can be timed to land after the scope moved. Records
   * each favorite-route request's Authorization header so a test can prove
   * the held write really was issued under the adult token (a real scope
   * change, not a same-token replay).
   */
  function stubProfileScopedBackend(): { favAuth: string[]; rejectFavorite: (e: unknown) => void } {
    const favAuth: string[] = [];
    let rejectFavorite: (e: unknown) => void = () => {};
    vi.stubGlobal('fetch', vi.fn((rawUrl: unknown, init?: RequestInit) => {
      const u = String(rawUrl);
      const method = (init?.method ?? 'GET').toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const auth = headers['Authorization'] ?? '';
      if (method === 'GET' && isRoute(u, '/api/v1/profiles')) {
        return Promise.resolve(
          jsonResponse({ profiles: [profileRow('p1', true), profileRow('p2', false)] }),
        );
      }
      if (method === 'POST' && isRoute(u, '/api/v1/profiles/p2/switch')) {
        return Promise.resolve(jsonResponse({
          access_token: KID_TOKEN,
          refresh_token: 'RT-KID',
          profile_id: 'p2',
          token_type: 'Bearer',
          expires_in: 3600,
          user: { id: 'u1', is_admin: false },
        }));
      }
      if (isRoute(u, favoritePath('m1'))) {
        favAuth.push(auth);
        if (auth.includes(KID_TOKEN)) {
          return Promise.resolve(jsonResponse({ message: 'Removed from favorites' }));
        }
        // The adult's write: held so its rejection arrives after the switch.
        return new Promise<Response>((_res, rej) => {
          rejectFavorite = rej;
        });
      }
      throw new Error(`unstubbed: ${method} ${u}`);
    }));
    return { favAuth, rejectFavorite: (e: unknown) => rejectFavorite(e) };
  }

  function loginAsAdult(): void {
    localStorage.setItem('access_token', ADULT_TOKEN);
    localStorage.setItem('refresh_token', 'RT-ADULT');
  }

  it('a profile switch mid-flight: the late favorite-failure re-seeds nothing in the new scope', async () => {
    loginAsAdult();
    const { favAuth, rejectFavorite } = stubProfileScopedBackend();
    const profiles = useProfileStore();
    const store = useUserItemDataStore();
    await profiles.load(); // boot adoption p1: null → id, no epoch bump
    expect(profiles.epoch).toBe(0);

    // The adult has m1 favorited — server-confirmed by the hydrate.
    store.hydrate(detail('m1', { favorite: true, rating: 8, like_level: 2, watched: false }));
    expect(store.isFavorite('m1')).toBe(true);

    const toasts = useToastStore();
    const toastSpy = vi.spyOn(toasts, 'error');

    // Adult clicks to UN-favorite: optimistic false, the DELETE goes out and
    // hangs. Its pre-click value (TRUE) is what a rollback would restore.
    const pending = store.toggleFavorite('m1', '');
    await new Promise((r) => setTimeout(r, 0)); // flush: the request is verifiably in flight
    expect(favAuth[0]).toBe(`Bearer ${ADULT_TOKEN}`);

    // The scope moves underneath the open write.
    expect(await profiles.switchTo('p2')).toBe(true);
    await nextTick(); // settle the epoch watcher: entries + serverTruth are dropped
    expect(store.entries.size).toBe(0);

    // The adult's write fails LATE — after the kid's scope exists.
    rejectFavorite(new Error('network down'));
    await pending;

    // THE LOAD-BEARING ASSERT: the kid's fresh map holds NO entry for m1.
    // Without the epoch guard the rollback falls back to the flip's own
    // pre-op snapshot (serverTruth was wiped by the watcher) and seeds
    // favorite=TRUE — the adult's pre-click state — under the kid's scope.
    expect(store.entries.has('m1')).toBe(false);
    expect(store.isFavorite('m1')).toBe(false);
    // The failure still toasts: the skip is the mutation, not the feedback.
    expect(toastSpy).toHaveBeenCalledTimes(1);
    expect(toastSpy.mock.calls[0]![0]).toBe(
      `${DEFAULT_MESSAGES.itemActions.favoriteRemoveError}: network down`,
    );
  });

  it('a late failure after the kid has hydrated leaves the kid entry byte-untouched', async () => {
    // The sharper ordering: the new scope HAS spoken about the item by the
    // time the old scope's failure lands. Without the guard the rollback
    // merges favorite=TRUE into the kid's own entry — the kid's card lights
    // up favorited on the adult's pre-click ghost, and the kid never rated
    // it that. With the guard the kid's entry is not even replaced.
    loginAsAdult();
    const { rejectFavorite } = stubProfileScopedBackend();
    const profiles = useProfileStore();
    const store = useUserItemDataStore();
    await profiles.load();

    store.hydrate(detail('m1', { favorite: true, rating: 8, like_level: 2, watched: false }));
    const pending = store.toggleFavorite('m1', '');
    await new Promise((r) => setTimeout(r, 0));

    expect(await profiles.switchTo('p2')).toBe(true);
    await nextTick();

    // The kid's scope now speaks about m1: not favorited, its own values.
    store.hydrate(detail('m1', { favorite: false, rating: 3, like_level: 1, watched: true }));
    const kidEntry = store.get('m1');
    expect(store.isFavorite('m1')).toBe(false);

    rejectFavorite(new Error('network down'));
    await pending;

    expect(store.isFavorite('m1')).toBe(false);
    expect(store.get('m1')).toBe(kidEntry); // not replaced — the kid's object stands
    expect(store.get('m1')).toEqual({ favorite: false, rating: 3, like_level: 1, watched: true });
  });

  it('an account death mid-flight: the late failure re-seeds nothing in the new account', async () => {
    // The account arm of the same guard: resetAllForAccount bumps
    // accountEpoch only (profiles.epoch does NOT move — the watcher above
    // exempts it), so this case reddens when ONLY the account term of the
    // guard is deleted, exactly as the case above reddens for the profile
    // term. The account watcher also nulls the cached client and clears the
    // module detail cache; the in-flight promise still resolves through the
    // client instance it already captured.
    loginAsAdult();
    const auth = useAuthStore();
    const { rejectFavorite } = stubProfileScopedBackend();
    const store = useUserItemDataStore();
    store.hydrate(detail('m1', { favorite: true, rating: 8, like_level: 2, watched: false }));

    const toasts = useToastStore();
    const toastSpy = vi.spyOn(toasts, 'error');

    const pending = store.toggleFavorite('m1', '');
    await new Promise((r) => setTimeout(r, 0));

    auth.resetAllForAccount();
    await nextTick(); // settle the account watcher: entries + serverTruth dropped
    expect(store.entries.size).toBe(0);

    rejectFavorite(new Error('network down'));
    await pending;

    expect(store.entries.has('m1')).toBe(false);
    expect(store.isFavorite('m1')).toBe(false);
    expect(toastSpy).toHaveBeenCalledTimes(1);
  });

  it('control: with no epoch move the rollback still restores server truth (the guard is conditional)', async () => {
    // The guard must not swallow the normal path: same scope, failed write,
    // rollback to the last server-confirmed value still happens (UI-m48 law
    // stands; this seat only adds the refuse-across-a-move arm).
    loginAsAdult();
    const { rejectFavorite } = stubProfileScopedBackend();
    const store = useUserItemDataStore();
    store.hydrate(detail('m1', { favorite: true, rating: null, like_level: 0, watched: false }));

    const pending = store.toggleFavorite('m1', '');
    await new Promise((r) => setTimeout(r, 0));

    rejectFavorite(new Error('network down'));
    await pending;

    expect(store.isFavorite('m1')).toBe(true); // server truth restored
  });
});

// phlix-ui__shell::S-shell-015 (round 1) — the SUCCESS arm of the same idiom.
// The cited useMediaStore.networkFetch cure guards TWO arms: the write-time
// cache record (useMediaStore.ts:371 gates the SUCCESS-path write) and the
// dedupe re-check. Round 0 carried only toggleFavorite's catch rollback; the
// late-SUCCESS `recordServerTruth` stayed unguarded. The shape: an adult's
// favorite-ADD is held open, the scope switches to the kid (the epoch watchers
// clear entries + serverTruth), the kid hydrates its OWN truth for the item,
// then the adult's ADD lands SUCCESS. Without the guard that success writes
// the adult's server-confirmed favorite=true into the kid's just-wiped
// serverTruth — a ghost the kid's server never spoke — and the kid's next
// FAILED toggle's rollback (the now-guarded catch arm, correctly reading
// serverTruth.get) restores TRUE from that ghost. The kid's card lights up
// favorited on the adult's server state. The cure captures the same two epochs
// before the await and skips the record when either moved.
describe('useUserItemDataStore — a late success records nothing into the moved scope (phlix-ui__shell::S-shell-015)', () => {
  const ADULT_TOKEN = 'AT-ADULT-SUCCESS';
  const KID_TOKEN = 'AT-KID-SUCCESS';

  function profileRow(id: string, isActive: boolean): Record<string, unknown> {
    return {
      id,
      user_id: 'u1',
      name: id,
      avatar_url: null,
      is_active: isActive,
      is_admin: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
  }

  /**
   * Hold the ADULT's favorite-ADD open so its SUCCESS can be timed to land
   * after the scope moved, and make the KID's own favorite-ADD reject so its
   * rollback reads serverTruth. The kid is identified by its bearer (the
   * switch re-mints it), proving a real scope change rather than a same-token
   * replay. Records each favorite-route request's Authorization header.
   */
  function stubSuccessArmBackend(): {
    favAuth: string[];
    resolveFavorite: () => void;
  } {
    const favAuth: string[] = [];
    let resolveFavorite: () => void = () => {};
    vi.stubGlobal('fetch', vi.fn((rawUrl: unknown, init?: RequestInit) => {
      const u = String(rawUrl);
      const method = (init?.method ?? 'GET').toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const auth = headers['Authorization'] ?? '';
      if (method === 'GET' && isRoute(u, '/api/v1/profiles')) {
        return Promise.resolve(
          jsonResponse({ profiles: [profileRow('p1', true), profileRow('p2', false)] }),
        );
      }
      if (method === 'POST' && isRoute(u, '/api/v1/profiles/p2/switch')) {
        return Promise.resolve(jsonResponse({
          access_token: KID_TOKEN,
          refresh_token: 'RT-KID',
          profile_id: 'p2',
          token_type: 'Bearer',
          expires_in: 3600,
          user: { id: 'u1', is_admin: false },
        }));
      }
      if (isRoute(u, favoritePath('m1'))) {
        favAuth.push(auth);
        if (auth.includes(KID_TOKEN)) {
          // The kid's own write FAILS — its rollback reads serverTruth.
          return Promise.reject(new Error('network down'));
        }
        // The adult's write: held so its SUCCESS arrives after the switch.
        return new Promise<Response>((res) => {
          resolveFavorite = () => res(jsonResponse({ message: 'Added to favorites' }));
        });
      }
      throw new Error(`unstubbed: ${method} ${u}`);
    }));
    return { favAuth, resolveFavorite: () => resolveFavorite() };
  }

  function loginAsAdult(): void {
    localStorage.setItem('access_token', ADULT_TOKEN);
    localStorage.setItem('refresh_token', 'RT-ADULT');
  }

  it('a late adult-ADD success after a switch leaves the kid serverTruth clean, so the kid failed toggle restores the kid value', async () => {
    loginAsAdult();
    const { favAuth, resolveFavorite } = stubSuccessArmBackend();
    const profiles = useProfileStore();
    const store = useUserItemDataStore();
    await profiles.load(); // boot adoption p1: null → id, no epoch bump
    expect(profiles.epoch).toBe(0);

    // The adult's m1 is NOT favorited (server-confirmed by the hydrate), so a
    // favorite-ADD is a real flip whose success the adult's server would echo.
    store.hydrate(detail('m1', { favorite: false, rating: 5, like_level: 0, watched: false }));
    expect(store.isFavorite('m1')).toBe(false);

    // Adult clicks to FAVORITE: optimistic true, the POST goes out and hangs.
    const pending = store.toggleFavorite('m1', '');
    await new Promise((r) => setTimeout(r, 0)); // flush: the request is verifiably in flight
    expect(favAuth[0]).toBe(`Bearer ${ADULT_TOKEN}`);

    // The scope moves underneath the open write; the watchers clear both maps.
    expect(await profiles.switchTo('p2')).toBe(true);
    await nextTick();
    expect(store.entries.size).toBe(0);

    // The kid's scope speaks about m1: NOT favorited, its own truth.
    store.hydrate(detail('m1', { favorite: false, rating: 2, like_level: 0, watched: true }));
    expect(store.isFavorite('m1')).toBe(false);

    // The adult's ADD succeeds LATE — after the kid's scope exists. With the
    // guard the record is refused; without it serverTruth['m1'] becomes
    // favorite=true (the adult's value) under the kid's key.
    resolveFavorite();
    await pending;

    // The kid's rendered state is untouched by the foreign success.
    expect(store.isFavorite('m1')).toBe(false);
    expect(store.get('m1')).toEqual({ favorite: false, rating: 2, like_level: 0, watched: true });

    // THE LOAD-BEARING OBSERVABLE: the kid's OWN toggle now FAILS, and its
    // rollback reads serverTruth. If the late success had recorded the adult's
    // favorite=true, this restores TRUE — the kid's card lit by the adult's
    // ghost. With the guard, serverTruth still holds the kid's own hydrate
    // (favorite=false), so the rollback restores false.
    const toasts = useToastStore();
    const toastSpy = vi.spyOn(toasts, 'error');
    await store.toggleFavorite('m1', '');

    expect(favAuth[1]).toBe(`Bearer ${KID_TOKEN}`); // the kid's write really was issued under the kid bearer
    expect(store.isFavorite('m1')).toBe(false); // NOT the adult's true
    expect(toastSpy).toHaveBeenCalledTimes(1); // the kid's own failure still toasts
  });
});

// phlix-ui__shell::S-shell-015 (round 2) — the ACCOUNT term of that success-arm
// guard. The pin above moves profiles.epoch, so it discriminates the guard's
// profile term and nothing else: r2's own mutation matrix measured N3 (delete
// ONLY `auth.accountEpoch === epochAtStart` from the success arm at
// useUserItemDataStore.ts:296) at 59 passed / zero red, and the bidirectional
// isolation it proved (M1–M3, the catch-arm mutations, never redden the success
// pin) is exactly the reason the catch arm's account-death case cannot cover
// this term either. Byte-identity to already-pinned logic is not coverage. Same
// class as S-shell-006's M1 gap, same one-test remedy (4ffcbccaf). The ordering
// mirrors the profile pin with the account lever: `resetAllForAccount` bumps
// auth.accountEpoch ONLY (useAuthStore.ts:107-108) — profiles.epoch structurally
// cannot move here, which is what makes this case go red when and only when the
// success guard's account term is deleted.
describe('useUserItemDataStore — a late success records nothing across a moved ACCOUNT epoch (phlix-ui__shell::S-shell-015)', () => {
  const DEAD_TOKEN = 'AT-DEAD-ACCT';
  const NEW_TOKEN = 'AT-NEW-ACCT';

  /**
   * Hold the DEAD account's favorite-ADD open so its SUCCESS can be timed to
   * land after the account moved, and make the NEW account's own ADD reject so
   * its rollback reads serverTruth. The new account is identified by its bearer
   * (adopted after the death; the account watcher nulled the reused client, so
   * its first write builds a fresh one that reads the new token), proving a real
   * scope change rather than a same-token replay. Records each favorite-route
   * request's Authorization header.
   */
  function stubAccountSuccessArmBackend(): {
    favAuth: string[];
    resolveFavorite: () => void;
  } {
    const favAuth: string[] = [];
    let resolveFavorite: () => void = () => {};
    vi.stubGlobal('fetch', vi.fn((rawUrl: unknown, init?: RequestInit) => {
      const u = String(rawUrl);
      const method = (init?.method ?? 'GET').toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const auth = headers['Authorization'] ?? '';
      if (isRoute(u, favoritePath('m1'))) {
        favAuth.push(auth);
        if (auth.includes(NEW_TOKEN)) {
          // The new account's own write FAILS — its rollback reads serverTruth.
          return Promise.reject(new Error('network down'));
        }
        // The dead account's write: held so its SUCCESS arrives after the death.
        return new Promise<Response>((res) => {
          resolveFavorite = () => res(jsonResponse({ message: 'Added to favorites' }));
        });
      }
      throw new Error(`unstubbed: ${method} ${u}`);
    }));
    return { favAuth, resolveFavorite: () => resolveFavorite() };
  }

  it('a late dead-account-ADD success leaves the new account serverTruth clean, so its failed toggle restores its own value', async () => {
    localStorage.setItem('access_token', DEAD_TOKEN);
    localStorage.setItem('refresh_token', 'RT-DEAD');
    const auth = useAuthStore();
    const profiles = useProfileStore();
    const { favAuth, resolveFavorite } = stubAccountSuccessArmBackend();
    const store = useUserItemDataStore();

    // The dead account's m1 is NOT favorited (server-confirmed by the hydrate),
    // so a favorite-ADD is a real flip whose success its server would echo.
    store.hydrate(detail('m1', { favorite: false, rating: 5, like_level: 0, watched: false }));
    expect(store.isFavorite('m1')).toBe(false);

    // Dead account clicks to FAVORITE: optimistic true, the POST goes out and
    // hangs. Its server-confirmed flip is what a late record would carry.
    const pending = store.toggleFavorite('m1', '');
    await new Promise((r) => setTimeout(r, 0)); // flush: the request is verifiably in flight
    expect(favAuth[0]).toBe(`Bearer ${DEAD_TOKEN}`);

    // The ACCOUNT moves underneath the open write; the watcher clears both maps.
    // The profile epoch does NOT move — this is the lever the switch pin above
    // cannot reach, and the reason it stays green under N3.
    auth.resetAllForAccount();
    await nextTick();
    expect(store.entries.size).toBe(0);
    expect(profiles.epoch).toBe(0);

    // A new account is adopted in the slot: its own bearer, its own truth about
    // m1 (still not favorited, different rating/watched so a merge is visible).
    localStorage.setItem('access_token', NEW_TOKEN);
    localStorage.setItem('refresh_token', 'RT-NEW');
    store.hydrate(detail('m1', { favorite: false, rating: 2, like_level: 0, watched: true }));
    expect(store.isFavorite('m1')).toBe(false);

    // The dead account's ADD succeeds LATE — after the new scope exists. With
    // the guard's account term the record is refused; without it
    // serverTruth['m1'] becomes favorite=true (the dead account's value) under
    // the new account's key.
    resolveFavorite();
    await pending;

    // The new account's rendered state is untouched by the foreign success.
    expect(store.isFavorite('m1')).toBe(false);
    expect(store.get('m1')).toEqual({ favorite: false, rating: 2, like_level: 0, watched: true });

    // THE LOAD-BEARING OBSERVABLE: the new account's OWN toggle now FAILS, and
    // its rollback reads serverTruth. If the late success had recorded the dead
    // account's favorite=true, this restores TRUE — the new account's card lit
    // by a bearer that no longer exists. With the guard, serverTruth still holds
    // the new account's own hydrate (favorite=false), so the rollback is false.
    const toasts = useToastStore();
    const toastSpy = vi.spyOn(toasts, 'error');
    await store.toggleFavorite('m1', '');

    expect(favAuth[1]).toBe(`Bearer ${NEW_TOKEN}`); // the new account's write really was issued under its own bearer
    expect(store.isFavorite('m1')).toBe(false); // NOT the dead account's true
    expect(toastSpy).toHaveBeenCalledTimes(1); // the new account's own failure still toasts
  });
});

// phlix-ui-shell-015 (S-ui-shell-08) — account transitions must clear the
// per-item data AND the module-level detail cache: that cache's profiles.epoch
// binding deliberately misses logout / same-account re-login (boot adoption
// bumps nothing), so account death needs its own watch.
describe('useUserItemDataStore — account-scope invalidation (phlix-ui-shell-015, S-ui-shell-08)', () => {
  it('an account epoch bump clears entries, server truth, and the module detail cache', async () => {
    const auth = useAuthStore();
    const store = useUserItemDataStore();
    store.hydrate(detail('m1', { favorite: true, rating: 7, like_level: 2, watched: true }));
    cacheMediaItem(
      'm1',
      { id: 'm1', user_data: { favorite: true, rating: 7, like_level: 2, watched: true } } as unknown as MediaItem,
    );
    expect(store.isFavorite('m1')).toBe(true);
    expect(getMediaItemCacheEntry('m1')).toBeDefined();

    auth.resetAllForAccount();
    await nextTick(); // settle the account watcher

    expect(store.entries.size).toBe(0);
    expect(store.isFavorite('m1')).toBe(false);
    expect(store.isWatched('m1')).toBe(false);
    expect(store.likeLevel('m1')).toBe(0);
    expect(store.get('m1')).toEqual({ favorite: false, rating: null, like_level: 0, watched: false });
    expect(getMediaItemCacheEntry('m1')).toBeUndefined();
  });
});
