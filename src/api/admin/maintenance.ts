/**
 * AdminMaintenanceApi (S78) — typed wrapper over the admin maintenance-task endpoints (S77’s MaintenanceController).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';
import { asArray, isRecord } from './internal/boundaries';

/**
 * AdminMaintenanceApi (S78) — typed wrapper over the admin maintenance-task
 * endpoints shipped by S77's `MaintenanceController`
 * (`/api/v1/admin/maintenance/*`, all behind `AdminMiddleware` plus an in-body
 * admin re-check).
 *
 * ## Two modes, two very different response shapes
 *
 * The catalogue splits into **sync** tasks (cheap, bounded DB work that has
 * already finished by the time the response arrives — the response body IS the
 * result) and **queued** tasks (expensive work handed to the maintenance queue
 * worker — the response body carries a {@link MaintenanceJob} to poll). A UI
 * that renders both the same way lies about one of them, so the two are given
 * different result types here rather than one union with optional fields.
 *
 * ## `created: false` is a SUCCESS, not an error
 *
 * A queued POST issued while a job for that task is already `queued`/`running`
 * replies **`200 { created: false, data: { job } }`** with the EXISTING job —
 * the server deliberately refuses to stack a second run of an idempotent task.
 * It is not a 4xx and it is not a fresh submission. {@link QueuedTaskResult}
 * therefore surfaces `created` as a required boolean so a caller cannot forget
 * to branch on it; rendering both cases identically would make a repeat click
 * look like a no-op and invite the operator to click again.
 *
 * ## `dedupe-paths` is a DRY RUN unless `apply` is a real boolean `true`
 *
 * The server does `=== true`, on purpose: the STRING `"false"` is truthy in PHP
 * and this task deletes media rows. {@link AdminMaintenanceApi.dedupePaths}
 * normalises with `=== true` on this side too, so no caller can accidentally
 * send a truthy non-boolean and arm a destructive run.
 */

/** Every task name the server's catalogue exposes. Exact strings — two of them share a `reap-` prefix. */
export const MAINTENANCE_TASK_NAMES = [
  'storage-snapshot',
  'reap-scan-jobs',
  'reap-transcode-jobs',
  'cleanup-orphaned-stats',
  'dedupe-paths',
] as const;

/** A task name from {@link MAINTENANCE_TASK_NAMES}. */
export type MaintenanceTaskName = (typeof MAINTENANCE_TASK_NAMES)[number];

/** How a task executes: `sync` finishes inside the request, `queued` returns a job to poll. */
export type MaintenanceTaskMode = 'sync' | 'queued';

/**
 * The members of {@link MaintenanceTaskMode} as an exhaustive `Record` — the
 * same compile-time-lagged-never shape as {@link JOB_STATUS_MEMBERS} below.
 * `mode` is the field `TasksPage` branches on to decide whether a POST's
 * response IS the result or a job to poll, so an unrecognised wire value must
 * not be allowed through as a third mode.
 */
const TASK_MODE_MEMBERS: Record<MaintenanceTaskMode, true> = {
  sync: true,
  queued: true,
};

function isMaintenanceTaskMode(value: unknown): value is MaintenanceTaskMode {
  return typeof value === 'string' && Object.hasOwn(TASK_MODE_MEMBERS, value);
}

/** A job's lifecycle state, as recorded in `maintenance_jobs.status`. */
export type MaintenanceJobStatus = 'queued' | 'running' | 'completed' | 'failed';

/**
 * The members of {@link MaintenanceJobStatus} as an exhaustive `Record` — adding
 * a union member without a key here is a compile error, so the whitelist can
 * never silently lag the type (S-ui-admin-05). The four literals mirror the
 * server's `maintenance_jobs.status` ENUM (`'queued', 'running', 'completed',
 * 'failed'` in `migrations/098_maintenance_jobs.sql`).
 */
const JOB_STATUS_MEMBERS: Record<MaintenanceJobStatus, true> = {
  queued: true,
  running: true,
  completed: true,
  failed: true,
};

function isMaintenanceJobStatus(value: string): value is MaintenanceJobStatus {
  return Object.hasOwn(JOB_STATUS_MEMBERS, value);
}

/**
 * The exact endpoint paths, exported so both the page and its tests name them
 * from one place. Two of these share the `reap-` prefix and a third shares the
 * `…/jobs` prefix with the jobs collection — every assertion against them must
 * be an exact compare, never a substring match.
 */
export const MAINTENANCE_ENDPOINTS = {
  tasks: '/api/v1/admin/maintenance/tasks',
  jobs: '/api/v1/admin/maintenance/jobs',
  storageSnapshot: '/api/v1/admin/maintenance/storage-snapshot',
  reapScanJobs: '/api/v1/admin/maintenance/reap-scan-jobs',
  reapTranscodeJobs: '/api/v1/admin/maintenance/reap-transcode-jobs',
  cleanupOrphanedStats: '/api/v1/admin/maintenance/cleanup-orphaned-stats',
  dedupePaths: '/api/v1/admin/maintenance/dedupe-paths',
} as const;

/** One entry of `GET /api/v1/admin/maintenance/tasks`. */
export interface MaintenanceTask {
  task: string;
  mode: MaintenanceTaskMode;
  label: string;
  description: string;
  /** `true` for `cleanup-orphaned-stats` and `dedupe-paths` — confirm before firing. */
  destructive: boolean;
}

/** A `maintenance_jobs` row, as returned by a 202, `GET …/jobs` and `GET …/jobs/{id}`. */
export interface MaintenanceJob {
  id: string;
  task: string;
  status: MaintenanceJobStatus;
  params: Record<string, unknown>;
  result: Record<string, unknown> | null;
  error: string | null;
  requested_by: string | null;
  queued_at: string | null;
  started_at: string | null;
  completed_at: string | null;
}

/**
 * The outcome of POSTing a **queued** task.
 *
 * `created === false` means the server found a job for this task already
 * `queued` or `running` and returned THAT one (HTTP 200) instead of enqueuing a
 * second. `created === true` is a fresh enqueue (HTTP 202).
 */
export interface QueuedTaskResult {
  task: string;
  created: boolean;
  job: MaintenanceJob | null;
}

/** The outcome of POSTing a **sync** task — the work is already done. */
export interface SyncTaskResult<T> {
  task: string;
  data: T;
}

/** `data` of a `reap-scan-jobs` run. */
export interface ReapScanJobsData {
  reaped: number;
  older_than_seconds: number;
  requested_older_than_seconds: number;
  /** `true` when the request asked for an age below the six-hour floor and was RAISED to it. */
  floor_applied: boolean;
}

/** `data` of a `reap-transcode-jobs` run. */
export interface ReapTranscodeJobsData {
  reaped: number;
  older_than_seconds: number;
}

/** `data` of a `cleanup-orphaned-stats` run. */
export interface CleanupOrphanedStatsData {
  /** Rows deleted per `"<table>.<column>"`. */
  deleted: Record<string, number>;
  total: number;
  limit: number;
  /** `true` when the per-table cap was hit — there is more to delete, offer "run again". */
  truncated: boolean;
}

/** Body accepted by {@link AdminMaintenanceApi.dedupePaths}. */
export interface DedupePathsInput {
  /** Must be a real boolean. Anything but `true` leaves the run a preview. */
  apply?: boolean;
  batch_size?: number;
}

/** Body accepted by the two reaper endpoints. */
export interface ReapInput {
  older_than_seconds?: number;
}

/** Body accepted by {@link AdminMaintenanceApi.cleanupOrphanedStats}. */
export interface CleanupOrphanedStatsInput {
  limit?: number;
}

/**
 * Narrow one raw catalogue row. Returns `null` for anything that is not a
 * record naming a task with a recognised `mode` (ui-admin-010).
 *
 * `mode` and `destructive` are the two fields `TasksPage` acts on: `mode`
 * picks the sync-vs-queued branch that decides whether the POST body IS the
 * result or a job to poll, and `destructive` gates the confirm dialog fired
 * before a DELETE-shaped task. A raw `as MaintenanceTask[]` cast let both
 * flow unvalidated, so a wire drift in `mode` (a third spelling, or the
 * string `"false"`) silently took the sync branch for a queued task, and a
 * truthy non-boolean `destructive` was indistinguishable from the real `true`
 * the server sends. Both are coerced to the declared type here — `destructive`
 * strictly (`=== true`, the same arm the `dedupe-paths` POST already uses on
 * the request side), `mode` through the whitelist, which drops the row rather
 * than inventing a mode the page cannot branch on.
 */
export function parseTask(raw: unknown): MaintenanceTask | null {
  if (!isRecord(raw)) {
    return null;
  }
  const task = raw['task'];
  const mode = raw['mode'];
  if (typeof task !== 'string' || task === '' || !isMaintenanceTaskMode(mode)) {
    return null;
  }
  return {
    task,
    mode,
    label: typeof raw['label'] === 'string' ? raw['label'] : task,
    description: typeof raw['description'] === 'string' ? raw['description'] : '',
    destructive: raw['destructive'] === true,
  };
}

/**
 * Coerce every value of a `deleted`-style per-key counter map to a finite
 * number (ui-admin-042).
 *
 * The server writes `INT` values, but a driver can hand back the numeric
 * STRING `'12'`; the old `rawDeleted as Record<string, number>` cast then let
 * `total += v` run string concatenation and produce a `NaN`-ish rollup on the
 * result card. Non-numeric values fall back to `0` — the key stays visible
 * (it names a table the server reported on) with an honest zero count rather
 * than being dropped, which would hide that the table was touched at all.
 */
function asNumberMap(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value)) {
    const n = typeof raw === 'number' ? raw : Number(typeof raw === 'string' && raw.trim() !== '' ? raw : NaN);
    out[key] = Number.isFinite(n) ? n : 0;
  }
  return out;
}

/**
 * Narrow one raw job object. Returns `null` for anything that is not at least
 * `{ id, task, status }` — a queued POST whose `data.job` is malformed must not
 * produce a poll loop against `undefined`. `status` counts as present only when
 * it names a {@link MaintenanceJobStatus} member: an unrecognised string (wire
 * drift, or a prototype key like `toString` that passes `typeof`) degrades to
 * `null` with the same posture as the other malformed rows, and the callers'
 * switches never receive a value outside the union (S-ui-admin-05 replaced the
 * raw `as` cast with this whitelist).
 */
export function parseJob(raw: unknown): MaintenanceJob | null {
  if (!isRecord(raw)) {
    return null;
  }
  const id = raw['id'];
  const task = raw['task'];
  const status = raw['status'];
  if (typeof id !== 'string' || id === '' || typeof task !== 'string' || typeof status !== 'string') {
    return null;
  }
  if (!isMaintenanceJobStatus(status)) {
    return null;
  }
  return {
    id,
    task,
    status,
    params: isRecord(raw['params']) ? raw['params'] : {},
    result: isRecord(raw['result']) ? raw['result'] : null,
    error: typeof raw['error'] === 'string' ? raw['error'] : null,
    requested_by: typeof raw['requested_by'] === 'string' ? raw['requested_by'] : null,
    queued_at: typeof raw['queued_at'] === 'string' ? raw['queued_at'] : null,
    started_at: typeof raw['started_at'] === 'string' ? raw['started_at'] : null,
    completed_at: typeof raw['completed_at'] === 'string' ? raw['completed_at'] : null,
  };
}

/** Envelope of a queued POST. */
interface QueuedEnvelope {
  task?: unknown;
  created?: unknown;
  data?: unknown;
}

/**
 * Narrow a queued POST envelope.
 *
 * `created` is read with `=== true`, matching the way the server writes it: an
 * absent or unrecognised value must degrade to "this was NOT a fresh enqueue",
 * because the harmful direction is telling the operator a new run started when
 * one did not. The opposite default would hide the already-running case
 * entirely — which is the exact behaviour this whole branch exists to expose.
 */
function parseQueued(raw: unknown, fallbackTask: string): QueuedTaskResult {
  const envelope: QueuedEnvelope = isRecord(raw) ? raw : {};
  const data = isRecord(envelope.data) ? envelope.data : {};
  return {
    task: typeof envelope.task === 'string' && envelope.task !== '' ? envelope.task : fallbackTask,
    created: envelope.created === true,
    job: parseJob(data['job']),
  };
}

/** AdminMaintenanceApi — see the module docblock for the two-mode contract. */
export class AdminMaintenanceApi {
  constructor(private readonly client: ApiClient) {}

  /** `GET /api/v1/admin/maintenance/tasks` → the catalogue, in render order. */
  async listTasks(signal?: AbortSignal): Promise<MaintenanceTask[]> {
    const response = await this.client.get<{ success: boolean; data: unknown }>(
      MAINTENANCE_ENDPOINTS.tasks,
      undefined,
      signal,
    );
    // Per-row narrowing (ui-admin-010): `asArray` drops a `null` element that
    // would otherwise deref-throw inside the normaliser, and `parseTask`
    // guards `mode` (which drives the sync-vs-queued branch) and coerces
    // `destructive` (which gates the confirm dialog) to their declared types.
    return asArray(response?.data)
      .map(parseTask)
      .filter((t): t is MaintenanceTask => t !== null);
  }

  /**
   * `GET /api/v1/admin/maintenance/jobs` → recent jobs, newest first.
   *
   * An unknown `task` filter is a **400** on the server, not an empty list, so
   * only names from {@link MAINTENANCE_TASK_NAMES} may be passed.
   */
  async listJobs(params: { limit?: number; task?: MaintenanceTaskName } = {}, signal?: AbortSignal): Promise<MaintenanceJob[]> {
    const query: Record<string, string> = {};
    if (typeof params.limit === 'number') {
      query['limit'] = String(params.limit);
    }
    if (params.task) {
      query['task'] = params.task;
    }
    const response = await this.client.get<{ success: boolean; data: unknown[] }>(
      MAINTENANCE_ENDPOINTS.jobs,
      Object.keys(query).length > 0 ? query : undefined,
      signal,
    );
    const rows = asArray(response?.data);
    return rows.map(parseJob).filter((j): j is MaintenanceJob => j !== null);
  }

  /** `GET /api/v1/admin/maintenance/jobs/{id}` → one job, or throws on 404. */
  async getJob(id: string, signal?: AbortSignal): Promise<MaintenanceJob | null> {
    const response = await this.client.get<{ success: boolean; data: unknown }>(
      `${MAINTENANCE_ENDPOINTS.jobs}/${encodeURIComponent(id)}`,
      undefined,
      signal,
    );
    return parseJob(isRecord(response) ? response['data'] : null);
  }

  /** `POST /api/v1/admin/maintenance/storage-snapshot` — queued. */
  async storageSnapshot(): Promise<QueuedTaskResult> {
    const raw = await this.client.post<unknown>(MAINTENANCE_ENDPOINTS.storageSnapshot, {});
    return parseQueued(raw, 'storage-snapshot');
  }

  /**
   * `POST /api/v1/admin/maintenance/dedupe-paths` — queued, **dry run by default**.
   *
   * `apply` is forced through `=== true` so only a genuine boolean `true` arms
   * the destructive path; every other value sends `false` and previews.
   */
  async dedupePaths(input: DedupePathsInput = {}): Promise<QueuedTaskResult> {
    const body: { apply: boolean; batch_size?: number } = { apply: input.apply === true };
    if (typeof input.batch_size === 'number') {
      body.batch_size = input.batch_size;
    }
    const raw = await this.client.post<unknown>(MAINTENANCE_ENDPOINTS.dedupePaths, body);
    return parseQueued(raw, 'dedupe-paths');
  }

  /**
   * `POST /api/v1/admin/maintenance/reap-scan-jobs` — sync.
   *
   * The server imposes a **six-hour floor** on `older_than_seconds` (a live
   * production music scan ran 4 h 09 m before its first durable write and there
   * is no heartbeat column). A smaller request is raised and the response says
   * so via `floor_applied`.
   */
  async reapScanJobs(input: ReapInput = {}): Promise<SyncTaskResult<ReapScanJobsData>> {
    const raw = await this.client.post<{ task?: string; data?: Partial<ReapScanJobsData> }>(
      MAINTENANCE_ENDPOINTS.reapScanJobs,
      input,
    );
    const data = raw?.data;
    return {
      task: raw?.task ?? 'reap-scan-jobs',
      data: {
        reaped: Number(data?.reaped ?? 0),
        older_than_seconds: Number(data?.older_than_seconds ?? 0),
        requested_older_than_seconds: Number(data?.requested_older_than_seconds ?? 0),
        floor_applied: data?.floor_applied === true,
      },
    };
  }

  /** `POST /api/v1/admin/maintenance/reap-transcode-jobs` — sync. */
  async reapTranscodeJobs(input: ReapInput = {}): Promise<SyncTaskResult<ReapTranscodeJobsData>> {
    const raw = await this.client.post<{ task?: string; data?: Partial<ReapTranscodeJobsData> }>(
      MAINTENANCE_ENDPOINTS.reapTranscodeJobs,
      input,
    );
    const data = raw?.data;
    return {
      task: raw?.task ?? 'reap-transcode-jobs',
      data: {
        reaped: Number(data?.reaped ?? 0),
        older_than_seconds: Number(data?.older_than_seconds ?? 0),
      },
    };
  }

  /** `POST /api/v1/admin/maintenance/cleanup-orphaned-stats` — sync, destructive. */
  async cleanupOrphanedStats(
    input: CleanupOrphanedStatsInput = {},
  ): Promise<SyncTaskResult<CleanupOrphanedStatsData>> {
    const raw = await this.client.post<{ task?: string; data?: Partial<CleanupOrphanedStatsData> }>(
      MAINTENANCE_ENDPOINTS.cleanupOrphanedStats,
      input,
    );
    const data = raw?.data;
    const rawDeleted = data?.deleted;
    return {
      task: raw?.task ?? 'cleanup-orphaned-stats',
      data: {
        // Per-VALUE coercion (ui-admin-042): the old `isRecord(...) ? cast`
        // shape proved the container and handed the values through unvalidated
        // under a `Record<string, number>` type, so a numeric-string count
        // arriving from the driver turned the caller's `+=` into concatenation
        // and the rollup into NaN. The acceptance names this map
        // "purgeDeleted"; `cleanupOrphanedStats`'s `deleted` field is the real
        // symbol — there is no `purgeDeleted` in this module.
        deleted: asNumberMap(rawDeleted),
        total: Number(data?.total ?? 0),
        limit: Number(data?.limit ?? 0),
        truncated: data?.truncated === true,
      },
    };
  }
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). This module's namespace carries these REGISTERED
 * routes it does not yet issue — each maps to a live handler, so ALL are
 * PLANNED; none are dead:
 *   GET /admin/health/jobs → src/Server/Core/Application.php:283 (closure; F6 backing in src/Media/Library/ScanJobRepository.php:1150 + src/Media/Transcoding/TranscodeManager.php:6790/6833) — reaper/queue health counters. NOTE: the only admin-namespace surface registered OUTSIDE /api/v1.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
