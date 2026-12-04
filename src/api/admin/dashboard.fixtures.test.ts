/**
 * Admin dashboard wire-fixture parity (phlix-ui-admin-057, response-shape half).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { AdminDashboardApi, ACTIVITY_LIMIT_CAP } from './dashboard';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

/**
 * Every dashboard verb replies `{ success: true, data }` (phlix-server
 * DashboardController :59/:85/:111/:131/:154) and the row keys come from
 * src/Admin/DashboardService.php (blob-verified at manifest regen #40's
 * server 8bd6a271):
 *  - now-playing rows (:150-162): `stream_id` / `username` (NOT session_id /
 *    user_name) and NO `started_at` — the ui alias fallbacks exist because of
 *    exactly these bytes;
 *  - top-users (:214-218): `username` / `total_watch_time` (NOT *_seconds),
 *    no last_seen;
 *  - top-media (:281-286): `title` / `type` / `total_duration`, no
 *    last_played_at;
 *  - storage (:379-423): an OBJECT with `items` (+ scalar buckets + formatted
 *    strings) — the ui unwraps `data.items`;
 *  - activity (:532-545): `username` / `occurred_at`, structured `details`
 *    object (stringified to '' at the ui boundary by design), media fields
 *    nested inside details for playback rows.
 *
 * The pins below drive these literals through the real ApiClient so a drift
 * in either direction goes red at the boundary instead of rendering blanks.
 */

const NOW_PLAYING_WIRE = {
  success: true,
  data: [
    {
      stream_id: 's-1',
      user_id: 'u-1',
      username: 'ada',
      media_item_id: 'm-1',
      media_title: 'Dune',
      media_type: 'movie',
      poster_url: '/api/v1/media/m-1/poster',
      position_ticks: 500,
      duration_ticks: 1000,
      progress_percent: 50,
      status: 'playing',
      device_name: 'Living Room TV',
      device_type: 'roku',
    },
  ],
};

const TOP_USERS_WIRE = {
  success: true,
  data: [
    { user_id: 'u-1', username: 'ada', total_watch_time: 7200, play_count: 12, avatar_url: null },
  ],
};

const TOP_MEDIA_WIRE = {
  success: true,
  data: [{ media_item_id: 'm-1', title: 'Dune', type: 'movie', poster_url: null, play_count: 9, total_duration: 5400 }],
};

const STORAGE_WIRE = {
  success: true,
  data: {
    movie_bytes: 100,
    series_bytes: 0,
    music_bytes: 0,
    photo_bytes: 0,
    book_bytes: 0,
    transcode_cache_bytes: 8,
    items: [{ media_type: 'movie', item_count: 3, total_bytes: 100, transcode_cache_bytes: 8, formatted_total: '100 B', formatted_cache: '8 B' }],
    formatted_transcode_cache: '8 B',
  },
};

const ACTIVITY_WIRE = {
  success: true,
  data: [
    {
      id: 'a-1',
      event_type: 'playback_completed',
      category: 'playback',
      user_id: 'u-1',
      username: 'ada',
      details: { media_title: 'Dune', duration_seconds: 5400, completed: true },
      occurred_at: '2026-12-03 21:00:00',
    },
  ],
};

function apiOver(fetchImpl: typeof fetch): AdminDashboardApi {
  return new AdminDashboardApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('dashboard wire-fixture parity (phlix-ui-admin-057)', () => {
  it('now-playing consumes the server stream_id/username keys via aliases', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: NOW_PLAYING_WIRE }]);

    const rows = await apiOver(fetch).getNowPlaying();

    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/dashboard/now-playing');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({
      session_id: 's-1',
      user_id: 'u-1',
      user_name: 'ada',
      media_item_id: 'm-1',
      media_title: 'Dune',
      media_type: 'movie',
      progress_percent: 50,
      // started_at is NOT on the wire (:150-162); the boundary pins the '' default.
      started_at: '',
    });
  });

  it('top-users consumes total_watch_time (not *_seconds) and defaults last_seen', async () => {
    const { fetch } = makeFetch([{ status: 200, body: TOP_USERS_WIRE }]);

    const rows = await apiOver(fetch).getTopUsers();

    expect(rows[0]).toEqual({
      user_id: 'u-1',
      user_name: 'ada',
      total_watch_time_seconds: 7200,
      play_count: 12,
      last_seen: '',
    });
  });

  it('top-users GET only carries the query params the caller asked for', async () => {
    const plain = makeFetch([{ status: 200, body: TOP_USERS_WIRE }]);
    await apiOver(plain.fetch).getTopUsers();
    expect(plain.calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/dashboard/top-users');

    const tuned = makeFetch([{ status: 200, body: TOP_USERS_WIRE }]);
    await apiOver(tuned.fetch).getTopUsers(5, 7);
    expect(tuned.calls[0]!.url).toContain('limit=5');
    expect(tuned.calls[0]!.url).toContain('days=7');
  });

  it('top-media consumes title/type/total_duration through the alias fallbacks', async () => {
    const { fetch } = makeFetch([{ status: 200, body: TOP_MEDIA_WIRE }]);

    const rows = await apiOver(fetch).getTopMedia();

    expect(rows[0]).toEqual({
      media_item_id: 'm-1',
      media_title: 'Dune',
      media_type: 'movie',
      play_count: 9,
      total_duration_seconds: 5400,
      last_played_at: '',
    });
  });

  it('storage unwraps data.items from the object reply', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: STORAGE_WIRE }]);

    const rows = await apiOver(fetch).getStorage();

    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/dashboard/storage');
    // Returning the OBJECT verbatim was the crash class ("items.reduce is not
    // a function"); the boundary must yield the rows array.
    expect(Array.isArray(rows)).toBe(true);
    expect(rows).toEqual([STORAGE_WIRE.data.items[0]]);
  });

  it('activity maps the playback row: username/occurred_at aliases + details object', async () => {
    const { fetch } = makeFetch([{ status: 200, body: ACTIVITY_WIRE }]);

    const rows = await apiOver(fetch).getActivity();

    expect(rows[0]).toEqual({
      id: 'a-1',
      event_type: 'playback_completed',
      user_id: 'u-1',
      user_name: 'ada',
      // media fields ride inside the server's structured details (:539-543);
      // the ui lifts media_title and leaves media_item_id '' (absent from the
      // playback row's details by construction on this server).
      media_item_id: '',
      media_title: 'Dune',
      created_at: '2026-12-03 21:00:00',
      // The SPA renders details as a short string; a structured object lands ''.
      details: '',
    });
  });

  it('activity limit normalises into the server 1..100 window before the GET', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: ACTIVITY_WIRE }]);

    await apiOver(fetch).getActivity(5000);

    expect(calls[0]!.url).toContain(`limit=${ACTIVITY_LIMIT_CAP}`);
  });

  it('the fixture bodies carry the controller envelope by construction', () => {
    // Guards the guards: all five verbs wrap { success, data } (Dashboard
    // :59-60 etc.) and storage's data is an OBJECT with items, NOT a bare list
    // — a literal edited to the ui's friendly shape would vacuum the pins above.
    for (const wire of [NOW_PLAYING_WIRE, TOP_USERS_WIRE, TOP_MEDIA_WIRE, STORAGE_WIRE, ACTIVITY_WIRE]) {
      expect(wire).toHaveProperty('success');
      expect(wire).toHaveProperty('data');
    }
    expect(STORAGE_WIRE.data).toHaveProperty('items');
    expect(Array.isArray(STORAGE_WIRE.data.items)).toBe(true);
  });
});
