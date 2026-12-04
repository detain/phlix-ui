/**
 * Admin backup wire-fixture parity (phlix-ui-admin-057, response-shape half).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { AdminBackupApi } from './backup';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

/**
 * `BackupController` (phlix-server) envelope shapes, blob-verified at
 * src/Server/Http/Controllers/Admin/BackupController.php + src/Admin/BackupManager.php:
 *  - `list()` (:186-189) replies `{ success, data: Backup[], count }` where each
 *    row is BackupManager's map (:329-337): `{ id, label, file_path, size_bytes,
 *    checksum_sha256, is_s3, created_at, expires_at }` — snake item keys are the
 *    wire truth and `expires_at` is a live null for non-expiring rows;
 *  - `create()` (:157-160) replies `{ success, message, data }` with data =
 *    `{ backup_id, file_path, size_bytes, checksum_sha256 }` (BackupManager
 *    :300-303) — the ui reader consumes three of the four and passes the
 *    message through;
 *  - `delete()` (:231-233) replies FLAT `{ success, message }`;
 *  - `getSchedule()` replies `{ success, data: { auto_backup_interval_days,
 *    retention_count, next_scheduled_backup, next_scheduled_backup_iso } }`
 *    (next_* are int|null / string|null pairs);
 *  - `updateSchedule()` reads ONLY `$body['auto_backup_interval_days']` /
 *    `$body['retention_count']` and replies `{ success, message, data:
 *    { auto_backup_interval_days, retention_count } }`.
 *
 * These are the server's literal bytes driven through the real ApiClient +
 * token store, so a shape drift on either side lands RED instead of rendering
 * an empty panel behind a 200 (the admin-057 blind spot; transcoding
 * .fixtures.test.ts is the model).
 */

/** Verbatim `list()` reply: two rows, one expiring, one live-null. */
const LIST_WIRE = {
  success: true,
  data: [
    {
      id: 'bk-0001',
      label: 'nightly',
      file_path: '/var/backups/phlix/bk-0001.tar.gz',
      size_bytes: 10485760,
      checksum_sha256: 'a'.repeat(64),
      is_s3: false,
      created_at: '2026-12-01 03:00:00',
      expires_at: '2026-12-08 03:00:00',
    },
    {
      id: 'bk-0002',
      label: '',
      file_path: '/var/backups/phlix/bk-0002.tar.gz',
      size_bytes: 5242880,
      checksum_sha256: 'b'.repeat(64),
      is_s3: true,
      created_at: '2026-12-03 03:00:00',
      expires_at: null,
    },
  ],
  count: 2,
};

/** Verbatim `create()` success reply (data carries a 4th key the ui ignores). */
const CREATE_WIRE = {
  success: true,
  message: 'Backup created successfully.',
  data: {
    backup_id: 'bk-0003',
    file_path: '/var/backups/phlix/bk-0003.tar.gz',
    size_bytes: 10485760,
    checksum_sha256: 'c'.repeat(64),
  },
};

/** Verbatim `getSchedule()` reply. */
const SCHEDULE_WIRE = {
  success: true,
  data: {
    auto_backup_interval_days: 7,
    retention_count: 5,
    next_scheduled_backup: 1764896400,
    next_scheduled_backup_iso: '2025-12-05T03:00:00+00:00',
  },
};

/** Verbatim `getSchedule()` reply in the never-scheduled arm. */
const SCHEDULE_WIRE_UNSET = {
  success: true,
  data: { ...SCHEDULE_WIRE.data, next_scheduled_backup: null, next_scheduled_backup_iso: null },
};

/** Verbatim `updateSchedule()` success reply. */
const SCHEDULE_PUT_WIRE = {
  success: true,
  message: 'Schedule updated successfully.',
  data: { auto_backup_interval_days: 3, retention_count: 10 },
};

function apiOver(fetchImpl: typeof fetch): AdminBackupApi {
  return new AdminBackupApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('backup wire-fixture parity (phlix-ui-admin-057)', () => {
  it('the list GET bytes are CONSUMED, row by row', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: LIST_WIRE }]);

    const backups = await apiOver(fetch).list();

    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/backup/list');
    expect(backups).toHaveLength(2);
    // Every BackupManager row key lands untouched — snake keys are the wire truth.
    expect(backups[0]).toEqual(LIST_WIRE.data[0]);
    expect(backups[1]!.is_s3).toBe(true);
    // The live-null expires_at arm must survive, not coerce to ''.
    expect(backups[1]!.expires_at).toBeNull();
  });

  it('the create reply keeps the message and the three data keys it reads', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: CREATE_WIRE }]);

    const result = await apiOver(fetch).create({ label: 'pre-upgrade' });

    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/backup/create');
    expect(calls[0]!.init!.method).toBe('POST');
    expect(JSON.parse(calls[0]!.init!.body as string)).toEqual({ label: 'pre-upgrade' });
    expect(result).toEqual({
      message: 'Backup created successfully.',
      backup_id: 'bk-0003',
      file_path: '/var/backups/phlix/bk-0003.tar.gz',
      size_bytes: 10485760,
    });
  });

  it('create with no label posts the empty object the server accepts', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: CREATE_WIRE }]);

    await apiOver(fetch).create();

    expect(JSON.parse(calls[0]!.init!.body as string)).toEqual({});
  });

  it('the delete reply is the FLAT message (no data envelope)', async () => {
    const { fetch, calls } = makeFetch([
      { status: 200, body: { success: true, message: 'Backup deleted successfully.' } },
    ]);

    const result = await apiOver(fetch).delete('bk-0001');

    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/backup/bk-0001');
    expect(calls[0]!.init!.method).toBe('DELETE');
    expect(result).toEqual({ success: true, message: 'Backup deleted successfully.' });
  });

  it('schedule GET consumes both the scheduled and never-scheduled arms', async () => {
    const hit = makeFetch([{ status: 200, body: SCHEDULE_WIRE }]);
    expect(await apiOver(hit.fetch).getSchedule()).toEqual(SCHEDULE_WIRE.data);

    const miss = makeFetch([{ status: 200, body: SCHEDULE_WIRE_UNSET }]);
    const unset = await apiOver(miss.fetch).getSchedule();
    expect(unset.next_scheduled_backup).toBeNull();
    expect(unset.next_scheduled_backup_iso).toBeNull();
  });

  it('the schedule PUT carries exactly the keys the server reads', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: SCHEDULE_PUT_WIRE }]);

    const saved = await apiOver(fetch).updateSchedule({
      auto_backup_interval_days: 3,
      retention_count: 10,
    });

    expect(calls[0]!.init!.method).toBe('PUT');
    const body = JSON.parse(calls[0]!.init!.body as string);
    expect(Object.keys(body).sort()).toEqual(['auto_backup_interval_days', 'retention_count']);
    expect(saved).toEqual({ auto_backup_interval_days: 3, retention_count: 10 });
  });

  it('the fixture bodies match the controller envelopes by construction', () => {
    // Guards the guards: list/schedule/create wrap in { success, ... }; only the
    // action verbs (delete/restore/upload-s3) reply FLAT { success, message }.
    // A future literal that "harmonises" one side into the other's shape makes
    // the consumption pins above vacuous — this arm catches the swap first.
    expect(LIST_WIRE).toHaveProperty('count');
    expect(CREATE_WIRE).toHaveProperty('data');
    expect(SCHEDULE_PUT_WIRE).toHaveProperty('data');
    expect(SCHEDULE_PUT_WIRE).toHaveProperty('message');
  });
});
