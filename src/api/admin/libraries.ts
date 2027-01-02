/**
 * AdminLibrariesApi (RA.15) — typed wrapper over the library CRUD + async-scan endpoints.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';

/**
 * AdminLibrariesApi (RA.15) — typed wrapper over the library CRUD + async-scan
 * endpoints (`/api/v1/libraries/*`), ported 1:1 from the deleted React
 * `LibrariesApi`. This SUPERSEDES the scan-only `LibraryScanPage`: it covers the
 * full library lifecycle (list / get / create / update / delete) plus async
 * scan / rescan / match-metadata triggers and the coarse scan-status + history
 * read surface.
 *
 * Every method maps 1:1 to an endpoint shipped by `LibraryController` (plus the
 * 1.1b async-scan additions) and unwraps the single-key envelopes those
 * controllers return (`{ libraries }`, `{ library }`, `{ scan_status }`,
 * `{ history }`) so callers receive the bare domain object. List unwraps are
 * defensively guarded with `Array.isArray(...)` so a malformed payload degrades
 * to `[]` rather than throwing; non-2xx responses surface `ApiError` via the
 * shared client (we never re-implement error handling here).
 *
 * Contract notes (traced from source, not assumed):
 *  - `create()` posts `{ name, type, paths, options? }` and replies
 *    `201 { library_id, message }`.
 *  - `update()` NEVER sends `type`: the controller silently ignores it and the
 *    `type` column is not updatable, so it is omitted from the typed input.
 *  - `scan()`/`rescan()`/`matchMetadata()` are async: they reply
 *    `202 { job_id, status:'queued', message }`; the work runs in a worker.
 *  - `scanStatus()` may legitimately return `null` (no job has ever run).
 *  - Progress is LIVE: while a job runs, `ScanJob.items_found` (total) /
 *    `items_updated` (processed) + `current_path` are streamed onto the row
 *    (scan, rescan, and metadata-match all report this), so the UI can show a
 *    percentage. They may still be `0`/`null` briefly before the first tick.
 */

/**
 * The library `type` values the DB actually accepts.
 *
 * The `libraries.type` ENUM is SEVEN members. It started as five (migration
 * 001), and **migration 035 added `book` and `audiobook`**. Verified against
 * the production column:
 *
 *     enum('movie','series','music','photo','video','book','audiobook')
 *
 * and `LibraryController::create()` accepts exactly the same seven
 * (`$validTypes`, LibraryController.php:314).
 *
 * This list previously stopped at five, carrying a comment that `book` was
 * "intentionally absent … because a `book` insert would 500 at the DB ENUM".
 * That was TRUE before migration 035 and false afterwards, so the admin UI
 * silently offered no way to create a book or audiobook library on a server
 * that fully supported both.
 *
 * NOTE this is the LIBRARY-kind vocabulary, which is NOT the same as
 * `MediaType` (the 13-member `media_items.type` ENUM). They overlap but are
 * distinct — do not merge them.
 */
export const LIBRARY_TYPES = [
  'movie',
  'series',
  'music',
  'photo',
  'video',
  'book',
  'audiobook',
] as const;

/** A single DB-valid library type. */
export type LibraryType = (typeof LIBRARY_TYPES)[number];

/**
 * One artwork/image type in the per-library catalogue (M5). `type` is the
 * canonical key persisted under `options.image_types`; `label` is the
 * human-readable name; `default` is whether the type is enabled by default when
 * a library has no explicit selection; `providers` names the metadata providers
 * that can supply it (a hint shown to the admin).
 */
export interface ImageTypeOption {
  type: string;
  label: string;
  default: boolean;
  providers: string[];
}

/**
 * The `image_types` block on a library row (M5), emitted by
 * `LibraryRow::toArray()` on both the list and single-get responses.
 * `available` is the full canonical catalogue (identical across libraries);
 * `enabled` is THIS library's selection in catalogue order, falling back to the
 * default-on set when the library has no stored selection.
 */
export interface LibraryImageTypes {
  available: ImageTypeOption[];
  enabled: string[];
}

/**
 * A library row as returned by `LibraryManager`/`LibraryRow::toArray()` — the
 * raw `libraries` row with `paths`/`options` already JSON-decoded.
 */
export interface Library {
  id: string;
  name: string;
  type: string;
  /**
   * Absolute filesystem roots. Server L-4 (phlix-server b3aece4e) strips this key
   * from library payloads for NON-admin callers (`/api/v1/libraries`). The admin
   * endpoints stay admin-gated so rows here carry `paths` in practice, but the
   * type mirrors wire reality — the key is OPTIONAL and every read must use `?.`.
   */
  paths?: string[];
  options?: Record<string, unknown>;
  created_at?: string;
  display_order?: number;
  /**
   * Per-library artwork selection (M5). Present on every row from
   * `LibraryRow::toArray()` (list + get): `available` is the catalogue of every
   * selectable type, `enabled` is this library's current selection.
   */
  image_types?: LibraryImageTypes;
  /**
   * Effective per-library TMDB box-set auto-collection toggle (S33). Surfaced on
   * every library row by `LibraryRow::toArray()` as `{ enabled: bool }`. The
   * server DEFAULTS `enabled` to `true` for libraries that never stored the flag
   * (`LibraryRow::autoCollectionsEnabled()`), so the effective value is always
   * concrete; the UI still treats an absent block as enabled to match that
   * default.
   */
  auto_collections?: { enabled: boolean };
  /**
   * Per-library media-item count (ui__webux m26). `LibraryController::index()`
   * enriches each list row with `item_count` from `countByType`; the key is
   * OMITTED when the count rail is unwired, so it stays optional and every
   * read must guard (never fabricate a number). Declared here rather than
   * reached through the former index signature, which S-admin-035 dropped.
   */
  item_count?: number;
}

/**
 * Every member of the `library_scan_jobs.type` ENUM, in the column's own ordinal
 * order (S129).
 *
 * 🔴 Enumerated from the MIGRATIONS, not from a hand-maintained TypeScript union.
 * The union that used to live here carried only THREE of the nine members
 * (`scan | rescan | metadata`), so five job types the server can legitimately
 * return were type-errors on arrival and rendered without a label. The estate has
 * a long history of exactly this drift (`media_items.type` is `photo`, not
 * `image`), which is why the source of truth is named here explicitly:
 *
 *  - `027_library_scan_jobs.sql`                    → `scan`, `rescan`
 *  - `030_library_scan_jobs_metadata_type.sql`      → `metadata`
 *  - `081_..._metadata_refresh_type.sql`            → `metadata_refresh`
 *  - `084_..._maintenance_types.sql`                → `prune`, `clear_metadata`,
 *                                                     `clear_artwork`, `delete_all`
 *  - `101_..._media_assets_type.sql`                → `media_assets`
 *
 * MySQL stores an ENUM by index, so each of these APPENDS rather than re-orders;
 * keep this array append-only for the same reason. phlix-server mirrors this
 * list in `ScanJobRepository::ALLOWED_TYPES` and pins it against the migrations
 * in `tests/Unit/Common/Database/ScanJobsEnumMigrationTest` — when the DB grows
 * a member, that server test goes red and names THIS array as the mirror to
 * update (S341).
 */
export const SCAN_JOB_TYPES = [
  'scan',
  'rescan',
  'metadata',
  'metadata_refresh',
  'prune',
  'clear_metadata',
  'clear_artwork',
  'delete_all',
  'media_assets',
] as const;

/** One member of the `library_scan_jobs.type` ENUM. */
export type ScanJobType = (typeof SCAN_JOB_TYPES)[number];

/**
 * A scan-job row as returned by `ScanJobRepository::decodeRow()` (14 fields).
 *
 * Live progress: while `status === 'running'`, `items_found` is the total work,
 * `items_updated` the amount processed, and `current_path` the item in flight
 * (scan, rescan, and metadata-match all stream these). `items_updated /
 * items_found` is the completion fraction.
 */
export interface ScanJob {
  id: string;
  library_id: string;
  type: ScanJobType;
  status: 'queued' | 'running' | 'completed' | 'failed';
  items_found: number;
  items_added: number;
  items_updated: number;
  items_removed: number;
  /**
   * Files this job READ and could not index — errors only (migration 095, S96(f)).
   *
   * NOT a policy skip (hidden file, `scanner.ignore_patterns`, wrong extension,
   * the unknown-artist rule) and not an unchanged file: those never reach the
   * counter. `ScanJobRepository::decodeRow()` always emits a concrete integer, so
   * the column reads `0` on every row written before 095.
   */
  items_failed: number;
  current_path: string | null;
  error: string | null;
  queued_at: string | null;
  started_at: string | null;
  completed_at: string | null;
}

/** Body accepted by {@link AdminLibrariesApi.create}. */
export interface CreateLibraryInput {
  name: string;
  type: string;
  paths: string[];
  options?: Record<string, unknown>;
  /**
   * Per-library "each series is in its own folder" flag (series libraries only).
   * `LibraryController` accepts it at the body top level (or nested in `options`)
   * and persists it canonically inside `options.series_per_directory`.
   */
  series_per_directory?: boolean;
  /**
   * Per-library metadata-source priority, keyed by the library's media type,
   * e.g. `{ movie: ['tmdb','local'] }`. `LibraryController` accepts it at the
   * body top level and persists it canonically in `options.metadata_priority`.
   * Send `null` to clear the per-library override (falls back to the global default).
   */
  metadata_priority?: Record<string, string[]> | null;
  /**
   * Per-library artwork selection (M5). A `{type: boolean}` map (or a
   * `string[]` of enabled type names) sent at the body top level;
   * `LibraryController` normalizes it via `ImageType::toStorageMap()` (unknown
   * type keys are dropped) and persists it canonically under
   * `options.image_types`. Send `null` to clear the override (fall back to the
   * default image-type set).
   */
  image_types?: Record<string, boolean> | string[] | null;
  /**
   * Per-library TMDB box-set auto-collection toggle (S33). Sent at the body top
   * level as a bare boolean; `LibraryController` accepts it (or a
   * `{ enabled: bool }` object) and persists the canonical `{ enabled: bool }`
   * under `options.autoCollections`, MERGING it so unrelated option keys survive.
   * Absent means "leave the stored value / default (ON) untouched".
   */
  autoCollections?: boolean;
}

/**
 * Body accepted by {@link AdminLibrariesApi.update}. NOTE the deliberate
 * absence of `type` — the controller ignores it and the column is not updatable.
 */
export interface UpdateLibraryInput {
  name?: string;
  paths?: string[];
  options?: Record<string, unknown>;
  /** See {@link CreateLibraryInput.series_per_directory}. */
  series_per_directory?: boolean;
  /** See {@link CreateLibraryInput.metadata_priority}. */
  metadata_priority?: Record<string, string[]> | null;
  /** See {@link CreateLibraryInput.image_types}. */
  image_types?: Record<string, boolean> | string[] | null;
  /** See {@link CreateLibraryInput.autoCollections}. */
  autoCollections?: boolean;
}

/** Result of {@link AdminLibrariesApi.create}. */
export interface CreateLibraryResult {
  library_id: string;
  message: string;
  /** Async initial-scan job id (create enqueues a background scan). */
  job_id?: string;
  /** 'scanning' while the background initial scan runs. */
  status?: string;
}

/** Result of {@link AdminLibrariesApi.scan}/{@link AdminLibrariesApi.rescan}. */
export interface ScanQueuedResult {
  job_id: string;
  /**
   * Job-state the server reports. The async-scan family replies `'queued'`;
   * {@link AdminLibrariesApi.regenerateAssets} may also reply `'already_queued'`
   * — a second request while the `media_assets` job is active, which is a
   * SUCCESS, not an error (the endpoint is idempotent).
   */
  status: 'queued' | 'already_queued';
  message: string;
}

/** Typed client for the library + scan endpoints. */
export class AdminLibrariesApi {
  constructor(private readonly client: ApiClient) {}

  /** `GET /api/v1/libraries` → unwraps `{ libraries }`. */
  async list(): Promise<Library[]> {
    const { libraries } = await this.client.get<{ libraries: Library[] }>('/api/v1/libraries');
    return Array.isArray(libraries) ? libraries : [];
  }

  /** `GET /api/v1/libraries/{id}` → unwraps `{ library }`. */
  async get(id: string): Promise<Library> {
    const { library } = await this.client.get<{ library: Library }>(
      `/api/v1/libraries/${encodeURIComponent(id)}`,
    );
    return library;
  }

  /** `POST /api/v1/libraries` → `201 { library_id, message }`. */
  create(input: CreateLibraryInput): Promise<CreateLibraryResult> {
    return this.client.post<CreateLibraryResult>('/api/v1/libraries', input);
  }

  /**
   * `PUT /api/v1/libraries/{id}` → `{ message }`. Sends only the editable
   * fields; `type` is intentionally not part of {@link UpdateLibraryInput}.
   */
  update(id: string, input: UpdateLibraryInput): Promise<{ message: string }> {
    return this.client.put<{ message: string }>(
      `/api/v1/libraries/${encodeURIComponent(id)}`,
      input,
    );
  }

  /** `DELETE /api/v1/libraries/{id}` → `{ message }`. */
  remove(id: string): Promise<{ message: string }> {
    return this.client.delete<{ message: string }>(
      `/api/v1/libraries/${encodeURIComponent(id)}`,
    );
  }

  /** `POST /api/v1/libraries/{id}/scan` → `202 { job_id, status, message }`. */
  scan(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/scan`,
    );
  }

  /** `POST /api/v1/libraries/{id}/rescan` → `202 { job_id, status, message }`. */
  rescan(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/rescan`,
    );
  }

  /** `POST /api/v1/libraries/{id}/match-metadata` → `202 { job_id, status, message }`. */
  matchMetadata(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/match-metadata`,
    );
  }

  /**
   * `POST /api/v1/libraries/{id}/refresh-metadata` → `202 { job_id, status, message }`.
   * Forces a metadata re-fetch for EVERY item (updates existing entries and
   * backfills newly-tracked fields — episode stills, trailers, logos,
   * certifications), unlike {@link matchMetadata} which only fills items that
   * have no metadata yet. Same async job shape as scan, so it drives the same
   * status-polling UI.
   */
  refreshMetadata(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/refresh-metadata`,
    );
  }

  /**
   * `POST /api/v1/libraries/{id}/prune` → `202 { job_id, status, message }`.
   * Removes ONLY items whose files no longer exist on disk, without a full
   * rescan; surviving items keep their metadata / watch data. Same async job
   * shape as scan.
   */
  prune(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/prune`,
    );
  }

  /**
   * `POST /api/v1/libraries/{id}/clear-metadata` → `202 { job_id, status, message }`.
   * Resets every item to filesystem basics (keeps the items + user watch data)
   * so a later {@link matchMetadata} can re-fetch cleanly. Same async job shape.
   */
  clearMetadata(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/clear-metadata`,
    );
  }

  /**
   * `POST /api/v1/libraries/{id}/clear-artwork` → `202 { job_id, status, message }`.
   * Deletes locally cached images to free disk; artwork is re-downloaded on the
   * next metadata match. Same async job shape.
   */
  clearArtwork(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/clear-artwork`,
    );
  }

  /**
   * `POST /api/v1/libraries/{id}/delete-all?confirm=true` → `202 { job_id, status,
   * message }`. DESTRUCTIVE: removes EVERY item in the library along with its
   * watch progress / favorites / ratings. The server 400s without an explicit
   * `confirm=true`, so it is sent both in the query string AND the JSON body to
   * satisfy the guard regardless of how the controller reads it. Same async job
   * shape, so it drives the same status-polling UI.
   */
  deleteAll(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/delete-all?confirm=true`,
      { confirm: true },
    );
  }

  /**
   * `POST /api/v1/libraries/{id}/regenerate-assets` → `202 { job_id, status,
   * message }` (S284). Re-primes the FILE-based media-asset queue (chapter
   * thumbnails, trickplay sprite, Roku BIF) for a library's EXISTING rows — the
   * queue's only other producer is the scanner, so an install scanned before the
   * trickplay producer fix could never acquire those artefacts short of a full
   * rescan. Admin-gated server-side; IDEMPOTENT: a second request while the
   * `media_assets` job is active replies `status: "already_queued"` and names the
   * running job — a SUCCESS, not an error. Same async job shape as scan, so it
   * drives the same status-polling UI.
   */
  regenerateAssets(id: string): Promise<ScanQueuedResult> {
    return this.client.post<ScanQueuedResult>(
      `/api/v1/libraries/${encodeURIComponent(id)}/regenerate-assets`,
    );
  }

  /**
   * `GET /api/v1/libraries/{id}/scan-status` → unwraps
   * `{ scan_status: ScanJob | null }`. A `null` means no job has run yet.
   */
  async scanStatus(id: string): Promise<ScanJob | null> {
    const { scan_status } = await this.client.get<{ scan_status: ScanJob | null }>(
      `/api/v1/libraries/${encodeURIComponent(id)}/scan-status`,
    );
    return scan_status ?? null;
  }

  /**
   * `GET /api/v1/libraries/{id}/scan-history?limit=N` → unwraps `{ history }`
   * (newest first; `limit` defaults to 20 server-side, clamped `[1, 100]`).
   */
  async scanHistory(id: string, limit?: number): Promise<ScanJob[]> {
    const params = limit === undefined ? undefined : { limit: String(limit) };
    const { history } = await this.client.get<{ history: ScanJob[] }>(
      `/api/v1/libraries/${encodeURIComponent(id)}/scan-history`,
      params,
    );
    return Array.isArray(history) ? history : [];
  }
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). This module's namespace carries these REGISTERED
 * routes it does not yet issue — each maps to a live handler, so ALL are
 * PLANNED; none are dead:
 *   GET /api/v1/admin/fs/browse → AdminRoutes.php:258 (FsBrowseController browse) — server-side directory listing for the library create/edit scan-root picker; the forms take typed paths only today.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
