/**
 * Admin maintenance wire-fixture parity (phlix-ui-admin-057, response-shape half).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 *
 * MaintenanceController + MaintenanceTask + MaintenanceTaskRunner
 * (phlix-server) envelope shapes, blob-verified at
 * `src/Server/Http/Controllers/Admin/MaintenanceController.php` and
 * `src/Admin/Maintenance/MaintenanceTaskRunner.php` @ 8bd6a271:
 *  - `tasks()` (:105-117) replies 200 `{success:true,data:catalogue,count}` —
 *    each catalogue row is EXACTLY `{task,mode,label,description,destructive}`
 *    in this order (MaintenanceTask::catalogue()); `mode` is `'sync'|'queued'`.
 *  - `jobs()` (:130-156) / `job()` (:166-191) wrap rows in
 *    `{success,data[,count]}`; a missing id is 404
 *    `{success:false,error:'Maintenance job not found'}`. The repo's
 *    `decodeRow` emits EXACTLY the 10 keys pinned below; `status` is the
 *    `maintenance_jobs` ENUM `'queued'|'running'|'completed'|'failed'`.
 *  - the six action endpoints all delegate `runTask()` (:278-330): sync mode →
 *    200 `{success,task,mode:'sync',data:<runner result>}`; queued mode → 202
 *    when `created`, plain **200** when the run merely re-attached to a pending
 *    job, body `{success,task,mode:'queued',created,data:{job}}` — `created`
 *    is a real boolean either way.
 *  - runner results (MaintenanceTaskRunner): `reap-scan-jobs` (:238-258)
 *    `{reaped,older_than_seconds:max(21600,requested),requested_older_than_seconds,floor_applied}`
 *    — the six-hour floor is echoed honestly; `reap-transcode-jobs`
 *    (:276-281) `{reaped,older_than_seconds}`; `cleanup-orphaned-stats`
 *    (:308-366) `{deleted:{"<table>.<column>":int},total,limit,truncated}`.
 *
 * These are the server's literal bytes driven through the real ApiClient +
 * token store — including the ui `parseJob`/`parseQueued` narrowing, which is
 * the admin-057 exposure: a row that stops parsing degrades to `null`/dropped
 * rows instead of crashing the page behind a 200. [S-ui-admin-31b] part 2/2.
 */

import { describe, it, expect } from 'vitest';
import { AdminMaintenanceApi } from './maintenance';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

/** One `maintenance_jobs` row exactly as `decodeRow` emits it (10 keys). */
const JOB_QUEUED_WIRE = {
  id: 'a1b2c3d4-0000-4000-8000-000000000001',
  task: 'storage-snapshot',
  status: 'queued',
  params: {},
  result: null,
  error: null,
  requested_by: 'admin-1',
  queued_at: '2026-12-01 09:00:00',
  started_at: null,
  completed_at: null,
};

const JOB_COMPLETED_WIRE = {
  id: 'a1b2c3d4-0000-4000-8000-000000000002',
  task: 'dedupe-paths',
  status: 'completed',
  params: { apply: false, batch_size: 500 },
  result: { groups: 3, merged: 2 },
  error: null,
  requested_by: 'admin-1',
  queued_at: '2026-11-30 18:00:00',
  started_at: '2026-11-30 18:00:01',
  completed_at: '2026-11-30 18:00:09',
};

/** Full catalogue body as `tasks()` answers it, verbatim prose. */
const TASKS_WIRE = {
  success: true,
  data: [
    {
      task: 'storage-snapshot',
      mode: 'queued',
      label: 'Record storage snapshot now',
      description: 'Measure per-bucket disk usage and item counts and write one stats_storage snapshot, without waiting for the periodic timer.',
      destructive: false,
    },
    {
      task: 'reap-scan-jobs',
      mode: 'sync',
      label: 'Reap stale library scan jobs',
      description: 'Mark library scan jobs that have been running longer than the given age as failed, so a crashed worker stops showing a stuck progress bar.',
      destructive: false,
    },
    {
      task: 'reap-transcode-jobs',
      mode: 'sync',
      label: 'Reap stale transcode jobs',
      description: 'Mark wedged or abandoned transcode jobs as failed so they release the concurrency slot they are holding.',
      destructive: false,
    },
    {
      task: 'cleanup-orphaned-stats',
      mode: 'sync',
      label: 'Clean up orphaned statistics rows',
      description: 'Delete stats rows that reference a media item or user that no longer exists. These are already hidden from the dashboard - this removes them.',
      destructive: true,
    },
    {
      task: 'dedupe-paths',
      mode: 'queued',
      label: 'Merge duplicate media paths',
      description: 'Find media items that share a filesystem path and merge each group onto its best row. Runs as a preview unless "apply" is set.',
      destructive: true,
    },
  ],
  count: 5,
};

function apiOver(fetchImpl: typeof fetch): AdminMaintenanceApi {
  return new AdminMaintenanceApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('maintenance wire-fixture parity (phlix-ui-admin-057)', () => {
  it('listTasks(): passes the 5-row catalogue through in render order', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: TASKS_WIRE }]);
    const rows = await apiOver(fetch).listTasks();
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/maintenance/tasks');
    expect(rows).toStrictEqual(TASKS_WIRE.data);
  });

  it('listTasks(): a non-array `data` degrades to [] (guard-the-guards arm)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { success: true, data: 'nope' } }]);
    expect(await apiOver(fetch).listTasks()).toStrictEqual([]);
  });

  it('listJobs(): query params ride the url; rows are parseJob-narrowed', async () => {
    const junkRow = { id: '', task: 'ghost', status: 'queued', params: {}, result: null, error: null, requested_by: null, queued_at: null, started_at: null, completed_at: null };
    const { fetch, calls } = makeFetch([
      { status: 200, body: { success: true, data: [JOB_COMPLETED_WIRE, junkRow], count: 2 } },
    ]);
    const rows = await apiOver(fetch).listJobs({ limit: 2, task: 'dedupe-paths' });
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/maintenance/jobs?limit=2&task=dedupe-paths');
    // The empty-id row fails parseJob and is dropped — never rendered half-parsed.
    expect(rows).toStrictEqual([JOB_COMPLETED_WIRE]);
    const bare = makeFetch([{ status: 200, body: { success: true, data: [], count: 0 } }]);
    expect(await apiOver(bare.fetch).listJobs()).toStrictEqual([]);
    expect(bare.calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/maintenance/jobs');
  });

  it('getJob(): unwraps {data} through parseJob; 404 arrives as the controller error', async () => {
    const ok = makeFetch([{ status: 200, body: { success: true, data: JOB_COMPLETED_WIRE } }]);
    expect(await apiOver(ok.fetch).getJob(JOB_COMPLETED_WIRE.id)).toStrictEqual(JOB_COMPLETED_WIRE);
    const miss = makeFetch([{ status: 404, body: { success: false, error: 'Maintenance job not found' } }]);
    await expect(apiOver(miss.fetch).getJob('gone')).rejects.toThrow('Maintenance job not found');
    const noData = makeFetch([{ status: 200, body: { success: true } }]);
    expect(await apiOver(noData.fetch).getJob('x')).toBeNull();
  });

  it('storageSnapshot(): fresh enqueue is 202 created:true → {task,created,job}', async () => {
    const { fetch, calls } = makeFetch([
      { status: 202, body: { success: true, task: 'storage-snapshot', mode: 'queued', created: true, data: { job: JOB_QUEUED_WIRE } } },
    ]);
    const result = await apiOver(fetch).storageSnapshot();
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/maintenance/storage-snapshot');
    expect(calls[0]!.init!.method).toBe('POST');
    expect(JSON.parse(calls[0]!.init!.body as string)).toEqual({});
    expect(result).toStrictEqual({ task: 'storage-snapshot', created: true, job: JOB_QUEUED_WIRE });
  });

  it('storageSnapshot(): re-attaching to a pending job is plain 200 created:false', async () => {
    const { fetch } = makeFetch([
      { status: 200, body: { success: true, task: 'storage-snapshot', mode: 'queued', created: false, data: { job: JOB_QUEUED_WIRE } } },
    ]);
    expect(await apiOver(fetch).storageSnapshot()).toStrictEqual({
      task: 'storage-snapshot',
      created: false,
      job: JOB_QUEUED_WIRE,
    });
  });

  it('dedupePaths(): apply is normalised === true; batch_size only rides when given', async () => {
    const preview = makeFetch([
      { status: 202, body: { success: true, task: 'dedupe-paths', mode: 'queued', created: true, data: { job: JOB_QUEUED_WIRE } } },
    ]);
    await apiOver(preview.fetch).dedupePaths();
    expect(JSON.parse(preview.calls[0]!.init!.body as string)).toEqual({ apply: false });
    const armed = makeFetch([
      { status: 202, body: { success: true, task: 'dedupe-paths', mode: 'queued', created: true, data: { job: JOB_QUEUED_WIRE } } },
    ]);
    await apiOver(armed.fetch).dedupePaths({ apply: true, batch_size: 100 });
    expect(JSON.parse(armed.calls[0]!.init!.body as string)).toEqual({ apply: true, batch_size: 100 });
  });

  it('reapScanJobs(): the six-hour floor is echoed via requested + floor_applied', async () => {
    const plain = makeFetch([
      { status: 200, body: { success: true, task: 'reap-scan-jobs', mode: 'sync', data: { reaped: 3, older_than_seconds: 21600, requested_older_than_seconds: 21600, floor_applied: false } } },
    ]);
    expect(await apiOver(plain.fetch).reapScanJobs()).toStrictEqual({
      task: 'reap-scan-jobs',
      data: { reaped: 3, older_than_seconds: 21600, requested_older_than_seconds: 21600, floor_applied: false },
    });
    const floored = makeFetch([
      { status: 200, body: { success: true, task: 'reap-scan-jobs', mode: 'sync', data: { reaped: 0, older_than_seconds: 21600, requested_older_than_seconds: 60, floor_applied: true } } },
    ]);
    const result = await apiOver(floored.fetch).reapScanJobs({ older_than_seconds: 60 });
    expect(JSON.parse(floored.calls[0]!.init!.body as string)).toEqual({ older_than_seconds: 60 });
    expect(result).toStrictEqual({
      task: 'reap-scan-jobs',
      data: { reaped: 0, older_than_seconds: 21600, requested_older_than_seconds: 60, floor_applied: true },
    });
  });

  it('reapTranscodeJobs(): {reaped,older_than_seconds} sync envelope', async () => {
    const { fetch, calls } = makeFetch([
      { status: 200, body: { success: true, task: 'reap-transcode-jobs', mode: 'sync', data: { reaped: 2, older_than_seconds: 300 } } },
    ]);
    expect(await apiOver(fetch).reapTranscodeJobs()).toStrictEqual({
      task: 'reap-transcode-jobs',
      data: { reaped: 2, older_than_seconds: 300 },
    });
    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/maintenance/reap-transcode-jobs');
  });

  it('cleanupOrphanedStats(): per-<table>.<column> deleted map + truncated flag', async () => {
    const { fetch, calls } = makeFetch([
      { status: 200, body: { success: true, task: 'cleanup-orphaned-stats', mode: 'sync', data: { deleted: { 'stats_storage.row_count': 7, 'stats_daily.views': 2 }, total: 9, limit: 1000, truncated: false } } },
    ]);
    expect(await apiOver(fetch).cleanupOrphanedStats({ limit: 1000 })).toStrictEqual({
      task: 'cleanup-orphaned-stats',
      data: { deleted: { 'stats_storage.row_count': 7, 'stats_daily.views': 2 }, total: 9, limit: 1000, truncated: false },
    });
    expect(JSON.parse(calls[0]!.init!.body as string)).toEqual({ limit: 1000 });
  });

  it('the fixture bodies match the controller envelopes by construction', () => {
    // Guards the guards: job rows carry EXACTLY the 10 keys parseJob reads.
    expect(Object.keys(JOB_QUEUED_WIRE).sort()).toStrictEqual([
      'completed_at',
      'error',
      'id',
      'params',
      'queued_at',
      'requested_by',
      'result',
      'started_at',
      'status',
      'task',
    ]);
    // Catalogue rows carry EXACTLY the five keys the page renders.
    for (const row of TASKS_WIRE.data) {
      expect(Object.keys(row).sort()).toStrictEqual(['description', 'destructive', 'label', 'mode', 'task']);
    }
    // status values stay inside the ENUM parseJob whitelists.
    expect(['queued', 'completed']).toContain(JOB_QUEUED_WIRE.status);
    expect(TASKS_WIRE.count).toBe(TASKS_WIRE.data.length);
  });
});
