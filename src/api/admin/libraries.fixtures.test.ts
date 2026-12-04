/**
 * Admin libraries wire-fixture parity (phlix-ui-admin-057, response-shape half).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 *
 * LibraryController (phlix-server) envelope shapes, blob-verified at
 * `src/Server/Http/Controllers/LibraryController.php` @ 8bd6a271:
 *  - `index()` (:445-503) replies 200 `{libraries}` — rows from
 *    `LibraryManager::getAllLibraries()` (raw `libraries` columns +
 *    `metadata_priority` / `image_types` / `auto_collections` appended by
 *    `toArray()`) enriched per row with `item_count` (batched GROUP BY,
 *    missing bucket → 0); a NON-admin response has `paths` unset per row
 *    (L-4 redaction) — the fixture drives the admin-shape body.
 *  - `show()` (:504-521) `{library}` / 404 `{error:'Library not found'}`.
 *  - `create()` (:525-680) ALWAYS enqueues the initial scan: 201
 *    `{library_id,job_id,status:'scanning',message:'Library created; initial
 *    scan started in the background.'}` (:671-676).
 *  - `update()` (:838) / `delete()` (:842-858) → `{message}` success prose.
 *  - the eight job POSTs (:886-1163) are 202 `{job_id,status,message}`;
 *    `delete-all` without `confirm` is 400 `{error,code,hint}`
 *    (:1133-1163) and `regenerate-assets` has the two-arm outcome
 *    `queued | already_queued` (:1220-1247).
 *  - `scanStatus()` (:1263-1290) `{scan_status: job|null}` — a never-scanned
 *    library is 200 null, not 404. `scanHistory()` (:1292-1310) `{history}`.
 *  - `ScanJobRepository::decodeRow` (:1030-1054) emits EXACTLY the 14 keys of
 *    ui `ScanJob` — the job fixture below pins that set by construction.
 *
 * These are the server's literal bytes driven through the real ApiClient +
 * token store, so a shape drift on either side lands RED instead of rendering
 * an empty panel behind a 200 (the admin-057 blind spot; backup
 * .fixtures.test.ts is the model, this is [S-ui-admin-31b] part 2/2).
 */

import { describe, it, expect } from 'vitest';
import { AdminLibrariesApi } from './libraries';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

/** The full `image_types.available` catalogue, `ImageType::LABELS` order. */
const IMAGE_TYPES_AVAILABLE = [
  { type: 'poster', label: 'Poster', default: true, providers: ['tmdb', 'tvdb', 'fanart', 'local'] },
  { type: 'backdrop', label: 'Backdrop', default: true, providers: ['tmdb', 'fanart', 'local'] },
  { type: 'logo', label: 'Logo', default: true, providers: ['tmdb', 'fanart', 'local'] },
  { type: 'banner', label: 'Banner', default: true, providers: ['tvdb', 'fanart', 'local'] },
  { type: 'thumb', label: 'Thumbnail', default: true, providers: ['fanart', 'local'] },
  { type: 'clearart', label: 'Clear Art', default: false, providers: ['fanart', 'local'] },
  { type: 'disc', label: 'Disc', default: false, providers: ['fanart', 'local'] },
  { type: 'season_poster', label: 'Season Poster', default: true, providers: ['tvdb', 'fanart', 'local'] },
  { type: 'season_thumb', label: 'Season Thumbnail', default: false, providers: ['tvdb', 'fanart', 'local'] },
  { type: 'episode_still', label: 'Episode Still', default: true, providers: ['tmdb', 'tvdb', 'local'] },
  { type: 'character_art', label: 'Character Art', default: false, providers: ['fanart', 'local'] },
  { type: 'person_profile', label: 'Person Profile', default: false, providers: ['tmdb', 'local'] },
];

/** The default-enabled projection of the catalogue (options carry no explicit list). */
const IMAGE_TYPES_ENABLED_DEFAULT = IMAGE_TYPES_AVAILABLE
  .filter((entry) => entry.default)
  .map((entry) => entry.type);

/** One `libraries` row as `getAllLibraries()` + `item_count` leave it on the wire. */
const LIBRARY_MOVIES_WIRE = {
  id: '7',
  name: 'Movies',
  type: 'movie',
  paths: ['/mnt/media/movies'],
  options: { autoCollections: { enabled: true } },
  created_at: '2026-01-15 12:00:00',
  display_order: 0,
  metadata_priority: null,
  image_types: { available: IMAGE_TYPES_AVAILABLE, enabled: IMAGE_TYPES_ENABLED_DEFAULT },
  auto_collections: { enabled: true },
  item_count: 1240,
};

const LIBRARY_TV_WIRE = {
  id: '9',
  name: 'Shows',
  type: 'show',
  paths: ['/mnt/media/tv'],
  options: {},
  created_at: '2026-02-20 09:30:00',
  display_order: 1,
  metadata_priority: null,
  image_types: { available: IMAGE_TYPES_AVAILABLE, enabled: IMAGE_TYPES_ENABLED_DEFAULT },
  auto_collections: { enabled: true },
  item_count: 87,
};

/** A scan-job row — exactly the 14 keys `decodeRow` emits. */
const SCAN_JOB_RUNNING_WIRE = {
  id: '412',
  library_id: '7',
  type: 'scan',
  status: 'running',
  items_found: 40,
  items_added: 12,
  items_updated: 3,
  items_removed: 1,
  items_failed: 0,
  current_path: '/mnt/media/movies',
  error: null,
  queued_at: '2026-11-30 10:00:00',
  started_at: '2026-11-30 10:00:05',
  completed_at: null,
};

const SCAN_JOB_COMPLETED_WIRE = {
  ...SCAN_JOB_RUNNING_WIRE,
  id: '411',
  status: 'completed',
  current_path: null,
  queued_at: '2026-11-29 08:00:00',
  started_at: '2026-11-29 08:00:02',
  completed_at: '2026-11-29 08:31:47',
};

function apiOver(fetchImpl: typeof fetch): AdminLibrariesApi {
  return new AdminLibrariesApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('libraries wire-fixture parity (phlix-ui-admin-057)', () => {
  it('list(): unwraps {libraries} and passes enriched rows through byte-faithful', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: { libraries: [LIBRARY_MOVIES_WIRE, LIBRARY_TV_WIRE] } }]);
    const api = apiOver(fetch);
    const rows = await api.list();
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/libraries');
    expect(rows).toStrictEqual([LIBRARY_MOVIES_WIRE, LIBRARY_TV_WIRE]);
  });

  it('list(): a missing/non-array `libraries` degrades to []', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { notLibraries: 1 } }]);
    expect(await apiOver(fetch).list()).toStrictEqual([]);
  });

  it('get(): unwraps {library}; 404 body is surfaced as the controller error string', async () => {
    const ok = makeFetch([{ status: 200, body: { library: LIBRARY_MOVIES_WIRE } }]);
    expect(await apiOver(ok.fetch).get('7')).toStrictEqual(LIBRARY_MOVIES_WIRE);
    const miss = makeFetch([{ status: 404, body: { error: 'Library not found' } }]);
    await expect(apiOver(miss.fetch).get('999')).rejects.toThrow('Library not found');
  });

  it('create(): 201 always carries the initial-scan job (status scanning)', async () => {
    const body = { name: 'Films', type: 'movie', paths: ['/mnt/media/films'] };
    const { fetch, calls } = makeFetch([
      { status: 201, body: { library_id: '12', job_id: '77', status: 'scanning', message: 'Library created; initial scan started in the background.' } },
    ]);
    const result = await apiOver(fetch).create(body);
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/libraries');
    expect(calls[0]!.init!.method).toBe('POST');
    expect(JSON.parse(calls[0]!.init!.body as string)).toEqual(body);
    expect(result).toEqual({
      library_id: '12',
      job_id: '77',
      status: 'scanning',
      message: 'Library created; initial scan started in the background.',
    });
  });

  it('update()/remove(): plain {message} prose', async () => {
    const upd = makeFetch([{ status: 200, body: { message: 'Library updated successfully.' } }]);
    expect(await apiOver(upd.fetch).update('7', { name: 'Movies 4K' })).toEqual({ message: 'Library updated successfully.' });
    expect(upd.calls[0]!.init!.method).toBe('PUT');
    const del = makeFetch([{ status: 200, body: { message: 'Library deleted successfully.' } }]);
    expect(await apiOver(del.fetch).remove('7')).toEqual({ message: 'Library deleted successfully.' });
    expect(del.calls[0]!.init!.method).toBe('DELETE');
  });

  it('the seven plain job POSTs are 202 {job_id,status:"queued",message} — url + verbatim prose', async () => {
    const cases: ReadonlyArray<{
      url: string;
      wire: { job_id: string; status: 'queued'; message: string };
      run: (api: AdminLibrariesApi) => Promise<unknown>;
    }> = [
      { url: '/api/v1/libraries/7/scan', wire: { job_id: '78', status: 'queued', message: 'Library scan queued.' }, run: (a) => a.scan('7') },
      {
        url: '/api/v1/libraries/7/rescan',
        wire: { job_id: '79', status: 'queued', message: 'Library rescan queued: every file will be re-read. This repairs tracks filed under the wrong album or artist and can take hours on a large music library. Use Scan for an incremental refresh.' },
        run: (a) => a.rescan('7'),
      },
      { url: '/api/v1/libraries/7/match-metadata', wire: { job_id: '80', status: 'queued', message: 'Metadata match queued.' }, run: (a) => a.matchMetadata('7') },
      { url: '/api/v1/libraries/7/refresh-metadata', wire: { job_id: '81', status: 'queued', message: 'Metadata refresh queued.' }, run: (a) => a.refreshMetadata('7') },
      { url: '/api/v1/libraries/7/prune', wire: { job_id: '82', status: 'queued', message: 'Library prune queued.' }, run: (a) => a.prune('7') },
      { url: '/api/v1/libraries/7/clear-metadata', wire: { job_id: '83', status: 'queued', message: 'Metadata clear queued.' }, run: (a) => a.clearMetadata('7') },
      { url: '/api/v1/libraries/7/clear-artwork', wire: { job_id: '84', status: 'queued', message: 'Artwork clear queued.' }, run: (a) => a.clearArtwork('7') },
    ];
    for (const c of cases) {
      const { fetch, calls } = makeFetch([{ status: 202, body: c.wire }]);
      expect(await c.run(apiOver(fetch))).toEqual(c.wire);
      expect(calls[0]!.url).toBe(`https://srv.example.com${c.url}`);
      expect(calls[0]!.init!.method).toBe('POST');
    }
  });

  it('deleteAll(): POST carries ?confirm=true AND {confirm:true}; refusal is error+code+hint', async () => {
    const ok = makeFetch([{ status: 202, body: { job_id: '85', status: 'queued', message: 'Delete-all items queued (destructive).' } }]);
    expect(await apiOver(ok.fetch).deleteAll('7')).toEqual({ job_id: '85', status: 'queued', message: 'Delete-all items queued (destructive).' });
    expect(ok.calls[0]!.url).toBe('https://srv.example.com/api/v1/libraries/7/delete-all?confirm=true');
    expect(JSON.parse(ok.calls[0]!.init!.body as string)).toEqual({ confirm: true });
    const refused = makeFetch([
      {
        status: 400,
        body: {
          error: 'Destructive operation requires explicit confirmation',
          code: 'library.delete_all.confirm_required',
          hint: 'Resend with confirm=true to delete every item in this library.',
        },
      },
    ]);
    await expect(apiOver(refused.fetch).deleteAll('7')).rejects.toThrow('Destructive operation requires explicit confirmation');
  });

  it('regenerateAssets(): both enqueue outcomes differ ONLY in status+message', async () => {
    const queued = { job_id: '86', status: 'queued', message: 'Media-asset regeneration queued (chapter thumbnails, trickplay sprite, BIF).' } as const;
    const already = { job_id: '86', status: 'already_queued', message: 'A media-asset regeneration job is already queued for this library.' } as const;
    const a = makeFetch([{ status: 202, body: queued }]);
    expect(await apiOver(a.fetch).regenerateAssets('7')).toEqual(queued);
    expect(a.calls[0]!.url).toBe('https://srv.example.com/api/v1/libraries/7/regenerate-assets');
    const b = makeFetch([{ status: 202, body: already }]);
    expect(await apiOver(b.fetch).regenerateAssets('7')).toEqual(already);
  });

  it('scanStatus(): 14-key job passthrough; never-scanned is 200 null', async () => {
    const busy = makeFetch([{ status: 200, body: { scan_status: SCAN_JOB_RUNNING_WIRE } }]);
    expect(await apiOver(busy.fetch).scanStatus('7')).toStrictEqual(SCAN_JOB_RUNNING_WIRE);
    const fresh = makeFetch([{ status: 200, body: { scan_status: null } }]);
    expect(await apiOver(fresh.fetch).scanStatus('7')).toBeNull();
  });

  it('scanHistory(): unwraps {history}, limit rides the query string, garbage degrades to []', async () => {
    const limited = makeFetch([{ status: 200, body: { history: [SCAN_JOB_COMPLETED_WIRE, SCAN_JOB_RUNNING_WIRE] } }]);
    expect(await apiOver(limited.fetch).scanHistory('7', 5)).toStrictEqual([SCAN_JOB_COMPLETED_WIRE, SCAN_JOB_RUNNING_WIRE]);
    expect(limited.calls[0]!.url).toBe('https://srv.example.com/api/v1/libraries/7/scan-history?limit=5');
    const plain = makeFetch([{ status: 200, body: { history: [] } }]);
    expect(await apiOver(plain.fetch).scanHistory('7')).toStrictEqual([]);
    expect(plain.calls[0]!.url).toBe('https://srv.example.com/api/v1/libraries/7/scan-history');
    const junk = makeFetch([{ status: 200, body: { history: 'nope' } }]);
    expect(await apiOver(junk.fetch).scanHistory('7')).toStrictEqual([]);
  });

  it('the fixture bodies match the controller envelopes by construction', () => {
    // Guards the guards: the exact key sets the controller emits.
    expect(Object.keys(SCAN_JOB_RUNNING_WIRE).sort()).toStrictEqual([
      'completed_at',
      'current_path',
      'error',
      'id',
      'items_added',
      'items_failed',
      'items_found',
      'items_removed',
      'items_updated',
      'library_id',
      'queued_at',
      'started_at',
      'status',
      'type',
    ]);
    expect(Object.keys(LIBRARY_MOVIES_WIRE).sort()).toStrictEqual([
      'auto_collections',
      'created_at',
      'display_order',
      'id',
      'image_types',
      'item_count',
      'metadata_priority',
      'name',
      'options',
      'paths',
      'type',
    ]);
    expect(IMAGE_TYPES_AVAILABLE).toHaveLength(12);
    expect(IMAGE_TYPES_AVAILABLE[0]).toEqual({ type: 'poster', label: 'Poster', default: true, providers: ['tmdb', 'tvdb', 'fanart', 'local'] });
    expect(IMAGE_TYPES_AVAILABLE[11]!.type).toBe('person_profile');
    expect(IMAGE_TYPES_ENABLED_DEFAULT).toStrictEqual(['poster', 'backdrop', 'logo', 'banner', 'thumb', 'season_poster', 'episode_still']);
  });
});
