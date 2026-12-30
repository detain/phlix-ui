/**
 * useMediaItemCache tests.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useServerStore } from '../stores/useServerStore';
import {
    getMediaItemCacheEntry,
    isMediaItemCacheFresh,
    cacheMediaItem,
    clearMediaItemCache,
    mediaItemCache,
    MEDIA_CACHE_TTL_MS,
    MEDIA_CACHE_MAX_ENTRIES,
} from './useMediaItemCache';
import type { MediaItem } from '../types/media-item';

function makeItem(over: Partial<MediaItem> = {}): MediaItem {
    return {
        id: 'x',
        name: 'Test Item',
        type: 'movie',
        poster_url: null,
        genres: [],
        year: null,
        rating: null,
        runtime: null,
        overview: null,
        actors: [],
        director: null,
        created_at: null,
        updated_at: null,
        ...over,
    };
}

describe('useMediaItemCache', () => {
    beforeEach(() => {
        clearMediaItemCache();
    });
    afterEach(() => {
        clearMediaItemCache();
    });

    describe('getMediaItemCacheEntry', () => {
        it('returns undefined for absent id', () => {
            expect(getMediaItemCacheEntry('nonexistent')).toBeUndefined();
        });

        it('returns the cached entry after storing', () => {
            const item = makeItem({ id: 'movie-1' });
            cacheMediaItem('movie-1', item, 1000);

            const entry = getMediaItemCacheEntry('movie-1');
            expect(entry).toBeDefined();
            expect(entry?.item).toBe(item);
            expect(entry?.ts).toBe(1000);
        });

        it('returns the latest entry when same id is cached twice', () => {
            const item1 = makeItem({ id: 'movie-1', name: 'First' });
            const item2 = makeItem({ id: 'movie-1', name: 'Second' });
            cacheMediaItem('movie-1', item1, 1000);
            cacheMediaItem('movie-1', item2, 2000);

            const entry = getMediaItemCacheEntry('movie-1');
            expect(entry?.item.name).toBe('Second');
            expect(entry?.ts).toBe(2000);
        });
    });

    describe('isMediaItemCacheFresh', () => {
        it('returns false for undefined entry', () => {
            expect(isMediaItemCacheFresh(undefined)).toBe(false);
        });

        it('returns true for a fresh entry (within TTL)', () => {
            const now = Date.now();
            const item = makeItem({ id: 'm1' });
            const entry = { item, ts: now - 1000 }; // 1 second ago

            expect(isMediaItemCacheFresh(entry, now)).toBe(true);
        });

        it('returns false for a stale entry (beyond TTL)', () => {
            const now = Date.now();
            const item = makeItem({ id: 'm1' });
            const entry = { item, ts: now - MEDIA_CACHE_TTL_MS - 1000 }; // past TTL

            expect(isMediaItemCacheFresh(entry, now)).toBe(false);
        });

        it('returns true exactly at TTL boundary (just within)', () => {
            const now = Date.now();
            const item = makeItem({ id: 'm1' });
            const entry = { item, ts: now - MEDIA_CACHE_TTL_MS + 1 };

            expect(isMediaItemCacheFresh(entry, now)).toBe(true);
        });

        it('returns false exactly at TTL boundary (just past)', () => {
            const now = Date.now();
            const item = makeItem({ id: 'm1' });
            const entry = { item, ts: now - MEDIA_CACHE_TTL_MS - 1 };

            expect(isMediaItemCacheFresh(entry, now)).toBe(false);
        });

        it('uses Date.now() when no now argument provided', () => {
            const item = makeItem({ id: 'm1' });
            const entry = { item, ts: Date.now() - 1000 };

            expect(isMediaItemCacheFresh(entry)).toBe(true);
        });
    });

    describe('cacheMediaItem', () => {
        it('stores item with current timestamp by default', () => {
            const item = makeItem({ id: 'movie-1' });
            const before = Date.now();
            cacheMediaItem('movie-1', item);
            const after = Date.now();

            const entry = getMediaItemCacheEntry('movie-1');
            expect(entry?.item).toBe(item);
            expect(entry?.ts).toBeGreaterThanOrEqual(before);
            expect(entry?.ts).toBeLessThanOrEqual(after);
        });

        it('stores item with provided timestamp', () => {
            const item = makeItem({ id: 'movie-1' });
            cacheMediaItem('movie-1', item, 9999);

            const entry = getMediaItemCacheEntry('movie-1');
            expect(entry?.ts).toBe(9999);
        });

        it('can cache multiple different items', () => {
            const item1 = makeItem({ id: 'm1' });
            const item2 = makeItem({ id: 'm2' });
            cacheMediaItem('m1', item1, 1000);
            cacheMediaItem('m2', item2, 2000);

            expect(getMediaItemCacheEntry('m1')?.item).toBe(item1);
            expect(getMediaItemCacheEntry('m2')?.item).toBe(item2);
        });
    });

    describe('clearMediaItemCache', () => {
        it('removes all cached entries', () => {
            cacheMediaItem('m1', makeItem({ id: 'm1' }));
            cacheMediaItem('m2', makeItem({ id: 'm2' }));

            clearMediaItemCache();

            expect(getMediaItemCacheEntry('m1')).toBeUndefined();
            expect(getMediaItemCacheEntry('m2')).toBeUndefined();
        });

        it('is safe to call when cache is empty', () => {
            expect(() => clearMediaItemCache()).not.toThrow();
        });
    });

    describe('MEDIA_CACHE_TTL_MS constant', () => {
        it('is 60 seconds', () => {
            expect(MEDIA_CACHE_TTL_MS).toBe(60_000);
        });
    });

    describe('cache isolation across operations', () => {
        it('freshness check does not modify entry', () => {
            const item = makeItem({ id: 'm1' });
            const ts = Date.now() - 1000;
            cacheMediaItem('m1', item, ts);

            const entryBefore = getMediaItemCacheEntry('m1');
            isMediaItemCacheFresh(entryBefore);
            const entryAfter = getMediaItemCacheEntry('m1');

            expect(entryAfter?.ts).toBe(ts);
        });
    });
});

describe('useMediaItemCache — server-scope keys (finding phlix-ui-shell-005, step S-ui-shell-06)', () => {
    beforeEach(() => {
        localStorage.clear();
        setActivePinia(createPinia());
        clearMediaItemCache();
    });
    afterEach(() => {
        clearMediaItemCache();
    });

    it('caches under one server and MISSES under another (no cross-server bleed)', () => {
        const server = useServerStore();
        server.setCurrent('srv-a', 'A');
        cacheMediaItem('m1', makeItem({ id: 'm1', name: 'Under A' }), 1000);
        expect(getMediaItemCacheEntry('m1')?.item.name).toBe('Under A');

        server.setCurrent('srv-b', 'B');
        expect(getMediaItemCacheEntry('m1')).toBeUndefined();
    });

    it('scoped retention — returning to server A sees the A entry again', () => {
        const server = useServerStore();
        server.setCurrent('srv-a', 'A');
        cacheMediaItem('m1', makeItem({ id: 'm1', name: 'Under A' }), 1000);
        server.setCurrent('srv-b', 'B');
        server.setCurrent('srv-a', 'A');
        expect(getMediaItemCacheEntry('m1')?.item.name).toBe('Under A');
    });

    it('a write under the null server scope is invisible once a server is selected', () => {
        cacheMediaItem('m1', makeItem({ id: 'm1', name: 'Under none' }), 1000);
        const server = useServerStore();
        server.setCurrent('srv-a', 'A');
        expect(getMediaItemCacheEntry('m1')).toBeUndefined();
    });

    it('clearMediaItemCache clears across scopes', () => {
        const server = useServerStore();
        server.setCurrent('srv-a', 'A');
        cacheMediaItem('m1', makeItem({ id: 'm1' }), 1000);
        server.setCurrent('srv-b', 'B');
        cacheMediaItem('m2', makeItem({ id: 'm2' }), 1000);
        clearMediaItemCache();
        server.setCurrent('srv-a', 'A');
        expect(getMediaItemCacheEntry('m1')).toBeUndefined();
        server.setCurrent('srv-b', 'B');
        expect(getMediaItemCacheEntry('m2')).toBeUndefined();
    });
});

describe('useMediaItemCache — write-time TTL sweep + size cap (finding ui-shell-020, step S-shell-019)', () => {
    beforeEach(() => {
        clearMediaItemCache();
    });
    afterEach(() => {
        clearMediaItemCache();
    });

    it('the cap is 128', () => {
        expect(MEDIA_CACHE_MAX_ENTRIES).toBe(128);
    });

    it('an expired entry is PHYSICALLY removed by the next write, not merely stale', () => {
        // Seed one entry, then a write whose own ts puts the seed past the TTL.
        cacheMediaItem('old', makeItem({ id: 'old', name: 'Old' }), 1_000);
        cacheMediaItem('fresh', makeItem({ id: 'fresh', name: 'Fresh' }), 1_000 + MEDIA_CACHE_TTL_MS);

        // Removed from the map itself — a sweep-only reader could still leave
        // the corpse in memory; the finding is about the memory bound.
        expect(mediaItemCache.size).toBe(1);
        expect(getMediaItemCacheEntry('old')).toBeUndefined();
        expect(getMediaItemCacheEntry('fresh')?.item.name).toBe('Fresh');
    });

    it('the sweep is relative to the write ts, so a fresh entry is never swept', () => {
        cacheMediaItem('a', makeItem({ id: 'a', name: 'A' }), 1_000);
        cacheMediaItem('b', makeItem({ id: 'b', name: 'B' }), 1_000 + MEDIA_CACHE_TTL_MS - 1);

        expect(mediaItemCache.size).toBe(2);
        expect(getMediaItemCacheEntry('a')?.item.name).toBe('A');
    });

    it('over-limit burst: cap+1 writes keep size <= cap with ONLY the cap in play', () => {
        // 1ms apart — nothing expires during the loop, so growth is bounded by
        // the cap alone (the finding's point: a session opening new titles
        // regenerates fresh keys faster than the 60s TTL reclaims them).
        for (let i = 0; i <= MEDIA_CACHE_MAX_ENTRIES; i++) {
            cacheMediaItem(`m-${i}`, makeItem({ id: `m-${i}`, name: `Title ${i}` }), i);
        }

        expect(mediaItemCache.size).toBeLessThanOrEqual(MEDIA_CACHE_MAX_ENTRIES);

        // Eviction order is named: the OLDEST ts (m-0) is gone, the NEWEST
        // survives — the working set keeps what the session last touched.
        expect(getMediaItemCacheEntry('m-0')).toBeUndefined();
        expect(getMediaItemCacheEntry(`m-${MEDIA_CACHE_MAX_ENTRIES}`)?.item.name).toBe(
            `Title ${MEDIA_CACHE_MAX_ENTRIES}`,
        );
    });

    it('a burst far beyond the cap stays at the cap and keeps the newest window', () => {
        const burst = MEDIA_CACHE_MAX_ENTRIES * 2;
        for (let i = 0; i < burst; i++) {
            cacheMediaItem(`x-${i}`, makeItem({ id: `x-${i}` }), i);
        }

        expect(mediaItemCache.size).toBe(MEDIA_CACHE_MAX_ENTRIES);
        // Everything older than the newest cap window is evicted.
        expect(getMediaItemCacheEntry(`x-${burst - MEDIA_CACHE_MAX_ENTRIES - 1}`)).toBeUndefined();
        expect(getMediaItemCacheEntry(`x-${burst - 1}`)?.item).toBeDefined();
    });
});
