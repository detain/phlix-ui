<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin LibrariesPage (RA.15) — full library CRUD + async scan surface, ported
 * 1:1 from the deleted React `LibrariesPage` onto the `@phlix/ui` primitives.
 * This SUPERSEDES the scan-only `LibraryScanPage`: it lists libraries (name,
 * type, path count, live scan status) in a tokenized table; adds / edits them
 * through a `Modal` form (paths entered one-per-line — the React filesystem
 * `PathPicker` is not ported); deletes with a confirm `Modal`; triggers async
 * scan / rescan / match-metadata; shows coarse live status by polling the 1.1b
 * `scan-status` endpoint; and lists per-library scan history in a `Modal`.
 *
 * Polling design (resident-safe): ONE shared `setInterval` drives every
 * scanning library (S-admin-020 / ui-admin-021). Each tick re-checks exactly
 * one id, rotating through the scanning set, so N concurrent scans no longer
 * emit N `scanStatus` requests per tick against a server already under scan
 * load. A library leaves the rotation as soon as its job reaches a terminal
 * state (`completed`/`failed`) or `scan_status` is `null`, and `confirmDelete`
 * evicts a deleted id from the rotation and from every per-id map
 * (ui-admin-051). The tick period is the `pollIntervalMs` prop (default
 * 2000ms) — a change to it RE-ARMS the ticker (ui-admin-047: the period used
 * to be captured at arm time, so a new selection never took effect until
 * remount) — so tests can drive it with fake timers.
 * A transient `scanStatus` failure no longer stops on the FIRST error
 * (phlix-ui-admin-016): the on-disk admin-14 `failureStreak` idiom from
 * MetricsPage/LogsPage is borrowed — a per-library streak, reset by any
 * success, trades the fast interval for a slow one-shot re-probe while it is
 * below `POLL_FAILURE_STRIKE_LIMIT` (one full-speed failure would re-fire the
 * interval hammer, which is exactly what the old stop was protecting against),
 * and only the limit stops polling. While degraded the status cell keeps the
 * last known job but is stamped stale in the DOM (class + `data-stale`, no new
 * copy). Every schedule — intervals AND ladder retries — is torn down in
 * `onBeforeUnmount`, which also flips a `disposed` flag so timer callbacks and
 * post-await continuations (loadLibraries, runOp, pollOnce, visibility resume)
 * land inert after unmount instead of resurrecting orphan polling
 * (phlix-ui-admin-004). All state is setup-scope — no global mutable state.
 *
 * Progress: while a job runs, the worker streams `items_found` (total) /
 * `items_updated` (processed) + `current_path` onto the job row (scan, rescan,
 * and metadata-match all report this), so this page renders a live percentage
 * bar + count + current file. On `failed` it shows the server `error` string.
 *
 * Partial failure (S129): a job can finish `completed` and still have lost files.
 * `items_failed` (migration 095) counts files the scan READ and could not index,
 * and until S129 nothing in the estate rendered it — the number existed only in
 * the DB, which is not observability. It is surfaced here as a warning line on
 * the library row and as a column in the scan-history modal, independently of
 * `status`, because `completed` + `items_failed > 0` is the case that matters.
 */
import { ref, computed, onMounted, onBeforeUnmount, watch, inject, type ComputedRef } from 'vue';
import { ApiClient } from '../../api/client';
import {
  AdminLibrariesApi,
  LIBRARY_TYPES,
  type Library,
  type LibraryType,
  type ScanJob,
  type ScanJobType,
  type CreateLibraryInput,
  type UpdateLibraryInput,
  type ImageTypeOption,
} from '../../api/admin/libraries';
import { pluralCount } from '../../utils/plural';
import { AdminMetadataSourcesApi } from '../../api/admin/metadata-sources';
import { useToastStore } from '../../stores/useToastStore';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import Badge from '../../components/ui/Badge.vue';
import Button from '../../components/ui/Button.vue';
import Menu, { type MenuItem } from '../../components/ui/Menu.vue';
import Modal from '../../components/ui/Modal.vue';
import Select from '../../components/ui/Select.vue';
import Switch from '../../components/ui/Switch.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import SourcePriorityEditor from '../../components/SourcePriorityEditor.vue';
import type { SelectOptionInput } from '../../components/ui/listbox';

/** Default polling period for live scan status (ms). */
const DEFAULT_POLL_INTERVAL_MS = 2000;

/**
 * Library types whose scan reaches the scanner's per-item collection-sync gate
 * (S33) — the auto-collections toggle must be exposed for every one of them.
 *
 * `movie` / `series` / `video` flow through the main MediaScanner::scan()
 * path; `photo` / `book` / `audiobook` through their type-specific paths. All
 * six now carry the stored `autoCollections` flag explicitly (server S327).
 * `music` is deliberately ABSENT: it is routed to MusicLibraryScanner, which
 * has no collection-sync block, so the toggle would be dead UI for it.
 */
const AUTO_COLLECTIONS_LIBRARY_TYPES: ReadonlySet<LibraryType> = new Set([
  'movie',
  'series',
  'video',
  'photo',
  'book',
  'audiobook',
]);

const props = defineProps<{
  /** Inject a pre-built API client for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
  /** Polling period for scan-status; small values for tests. */
  pollIntervalMs?: number;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const apiClient =
  props.client ?? new ApiClient({ baseUrl: apiBase.value });
const api = new AdminLibrariesApi(apiClient);
const sourcesApi = new AdminMetadataSourcesApi(apiClient);
const toasts = useToastStore();

const pollMs = computed(() => props.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS);

const typeOptions = computed<SelectOptionInput[]>(() =>
  LIBRARY_TYPES.map((t) => ({ value: t, label: t })),
);

/** Whether a scan-job status is terminal (polling should stop). */
function isTerminal(status: ScanJob['status']): boolean {
  return status === 'completed' || status === 'failed';
}

/**
 * Equality for a flat `ScanJob` record (ui-admin-021 / S-admin-020). The wire
 * shape is all scalars/nulls, so a shallow own-key compare IS full equality;
 * the key-count and own-key checks mean a report that differs anywhere — even
 * in a field this UI does not model yet — counts as changed and still replaces
 * the map entry.
 */
function sameScanJob(
  a: ScanJob | null | undefined,
  b: ScanJob | null | undefined,
): boolean {
  if (a === b) return true; // same reference, or both null
  if (a === null || a === undefined || b === null || b === undefined) return false;
  const ra = a as unknown as Record<string, unknown>;
  const rb = b as unknown as Record<string, unknown>;
  const ka = Object.keys(ra);
  const kb = Object.keys(rb);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.hasOwn(rb, k) && ra[k] === rb[k]);
}

/** Human-readable summary of a library's current scan status. */
function statusLabel(job: ScanJob | null | undefined): string {
  if (!job) return 'Idle';
  switch (job.status) {
    case 'queued':
      return 'Queued';
    case 'running':
      return 'Running';
    case 'completed':
      return 'Completed';
    case 'failed':
      return 'Failed';
    default:
      return job.status;
  }
}

/** Badge tone for a scan-job status. */
function statusTone(job: ScanJob | null | undefined): 'neutral' | 'info' | 'success' | 'error' {
  if (!job) return 'neutral';
  switch (job.status) {
    case 'queued':
    case 'running':
      return 'info';
    case 'completed':
      return 'success';
    case 'failed':
      return 'error';
    default:
      return 'neutral';
  }
}

/**
 * Human-readable label for each of the nine `library_scan_jobs.type` ENUM
 * members (S129).
 *
 * The history table used to print `job.type` raw, so five of the nine rendered
 * as bare snake_case (`metadata_refresh`, `clear_artwork`, …) — and the three the
 * old TypeScript union knew about were the only ones anyone had looked at. The
 * map is exhaustive by construction: `Record<ScanJobType, string>` makes adding a
 * member to `SCAN_JOB_TYPES` without a label a compile error.
 */
const SCAN_TYPE_LABELS: Record<ScanJobType, string> = {
  scan: 'Scan',
  rescan: 'Rescan',
  metadata: 'Metadata match',
  metadata_refresh: 'Metadata refresh',
  prune: 'Prune missing files',
  clear_metadata: 'Clear metadata',
  clear_artwork: 'Clear artwork',
  delete_all: 'Delete all items',
  media_assets: 'Media assets',
};

/**
 * True only for keys the label map itself owns. The map IS the whitelist —
 * `Record<ScanJobType, string>` is exhaustive by construction, so a member added
 * to `SCAN_JOB_TYPES` without a label is already a compile error. `Object.hasOwn`
 * also rejects inherited keys: the old `type as ScanJobType` indexing resolved
 * `toString` / `constructor` to the object's FUNCTIONS, which the raw fallback
 * never saw (phlix-ui-admin-035, S-ui-admin-05).
 */
function isScanJobType(value: string): value is ScanJobType {
  return Object.hasOwn(SCAN_TYPE_LABELS, value);
}

/**
 * Label a scan-job type. Falls back to the raw server value so a member added to
 * the ENUM before this UI knows about it still renders SOMETHING rather than a
 * blank cell — the failure mode S129 exists to remove.
 */
function scanTypeLabel(type: string): string {
  return isScanJobType(type) ? SCAN_TYPE_LABELS[type] : type;
}

/**
 * Set the create-form type only when the emitted value names a `LIBRARY_TYPES`
 * member — the same whitelist idiom `openEdit` already uses. The old
 * `String(v) as LibraryType` cast stored any emitted string into the typed ref,
 * so a garbage emission could ride the create POST as a bogus type
 * (phlix-ui-admin-035 / S-ui-admin-05).
 */
function selectLibraryType(value: unknown): void {
  const next = String(value);
  const known = LIBRARY_TYPES.find((t) => t === next);
  if (known) {
    type.value = known;
  }
}

/**
 * The operator-facing sentence for a job that lost files (migration 095's
 * `items_failed`), or `''` when the job is clean.
 *
 * Deliberately a sentence, not a bare number: the acceptance criterion is that a
 * scan which lost files SAYS SO. Routed through `pluralCount` — the one
 * pluralisation mechanism (S134) — so `1` reads "1 file".
 *
 * The empty string doubles as the render guard, so the threshold is expressed
 * ONCE. An earlier revision had `failedCount() > 0` here AND `> 0` again in the
 * template; the duplicate made each copy individually unkillable — mutating
 * either one alone left the suite green.
 *
 * `Number.isFinite` rejects the non-integer shapes a pre-095 row or a lossy proxy
 * can produce (`null` is absorbed by `??`, but `NaN` and a numeric STRING both
 * survive a bare `> 0` and would render "NaN files"/"7 files" off a value the
 * server contract says is an `INT UNSIGNED`).
 */
function failedLabel(job: ScanJob | null | undefined): string {
  const n = job?.items_failed ?? 0;
  if (!Number.isFinite(n) || n <= 0) return '';
  return `${pluralCount(n, 'file', 'files')} could not be indexed`;
}

/** Whether a running job has enough counts to show a determinate progress bar. */
function hasProgress(job: ScanJob | null | undefined): boolean {
  return !!job && job.status === 'running' && (job.items_found ?? 0) > 0;
}

/** Completion percentage (0–100, integer) of a running job: processed / total. */
function progressPercent(job: ScanJob | null | undefined): number {
  if (!hasProgress(job) || !job) return 0;
  const pct = (job.items_updated / job.items_found) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/** "processed / total" count label for the progress bar. */
function progressCount(job: ScanJob | null | undefined): string {
  if (!job) return '';
  return `${job.items_updated} / ${job.items_found}`;
}

/** Basename of the file currently being processed, for the progress hint. */
function progressFile(job: ScanJob | null | undefined): string {
  const path = job?.current_path;
  if (!path) return '';
  const parts = path.split('/');
  return parts[parts.length - 1] || path;
}

// ── List + status state ───────────────────────────────────────────────────────
const libraries = ref<Library[]>([]);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const LIBRARIES_LOAD_ERROR = "Couldn’t load libraries";
const error = ref<string | null>(null);
const statuses = ref<Record<string, ScanJob | null>>({});

// Live-polling state, keyed by library id. S-admin-020 (ui-admin-021): the
// per-library `setInterval`s this map used to hold are replaced by ONE shared
// ticker — `timers` now records MEMBERSHIP (an id is present while the ticker
// should keep re-checking it), `ticker` is the single interval handle, and
// `tickerCursor` walks the rotation so each tick polls exactly one id.
const timers: Record<string, true> = {};
let ticker: ReturnType<typeof setInterval> | null = null;
let tickerCursor = 0;

// Track libraries that were actively polling when tab was hidden so we can
// resume them when the tab becomes visible again.
const pausedLibraryIds = new Set<string>();

// S-ui-admin-09 (phlix-ui-admin-016) — poll-failure streak tolerance, borrowed
// from the on-disk admin-14 `failureStreak` idiom (MetricsPage / LogsPage): one
// transient scan-status failure must not silence a library's polling with zero
// context. A per-library streak is kept and reset by any success; while below
// the strike limit the fast interval yields to a slow one-shot re-probe (we do
// not hammer a failing endpoint — a full-speed retry loop would still be
// hammering) and the status cell is stamped stale while showing the last known
// job. Reaching the strike limit stops polling — sticky, like the old
// first-failure path, just N strikes later. Any success resets the streak and
// re-arms the interval.
const POLL_FAILURE_STRIKE_LIMIT = 3;
const POLL_FAILURE_RETRY_MS = 10_000;
const pollFailureStreak: Record<string, number> = {};
const retryTimers: Record<string, ReturnType<typeof setTimeout>> = {};
const pausedRetryIds = new Set<string>();
// Libraries whose last poll degraded — read by the status-cell template for the
// DOM-observable stale stamp (class + data attribute; no new user-facing copy).
const staleStatuses = ref<Record<string, boolean>>({});
// S-ui-admin-09 (phlix-ui-admin-004) — once unmounted every pending
// continuation must be inert: no timer, callback or post-await branch may
// mutate state or (re)arm polling after this flag flips.
let disposed = false;

function setStale(libraryId: string, stale: boolean): void {
  if (!!staleStatuses.value[libraryId] === stale) return;
  staleStatuses.value = { ...staleStatuses.value, [libraryId]: stale };
}

/** Tear down a library's scheduled re-probe, leaving everything else alone. */
function clearRetry(libraryId: string): void {
  const timer = retryTimers[libraryId];
  if (timer !== undefined) {
    clearTimeout(timer);
    delete retryTimers[libraryId];
  }
}

/**
 * Drop a library from the rotation without touching the ladder; the shared
 * ticker is only worth its interval while at least one id is in it.
 */
function clearIntervalOnly(libraryId: string): void {
  delete timers[libraryId];
  if (Object.keys(timers).length === 0) stopTicker();
}

/** Arm the single shared ticker if one is not already running. */
function startTicker(): void {
  if (disposed) return;
  if (ticker !== null) return;
  if (Object.keys(timers).length === 0) return;
  ticker = setInterval(() => {
    const ids = Object.keys(timers);
    if (ids.length === 0) {
      stopTicker();
      return;
    }
    // One request per tick: the next id in the rotation.
    const libraryId = ids[tickerCursor % ids.length];
    tickerCursor = (tickerCursor + 1) % ids.length;
    void pollOnce(libraryId);
  }, pollMs.value);
}

function stopTicker(): void {
  if (ticker !== null) {
    clearInterval(ticker);
    ticker = null;
  }
}

function stopPolling(libraryId: string): void {
  // Schedule teardown only — the failure streak / stale stamp intentionally
  // survive a limit stop so the degraded state stays observable. Safe to call
  // before and after dispose (plain map cleanup).
  clearIntervalOnly(libraryId);
  clearRetry(libraryId);
  pausedLibraryIds.delete(libraryId);
  pausedRetryIds.delete(libraryId);
}

/** Arm the slow ladder re-probe for one failed strike (never double-arms). */
function armRetry(libraryId: string): void {
  if (disposed) return;
  if (retryTimers[libraryId] !== undefined) return;
  retryTimers[libraryId] = setTimeout(() => {
    delete retryTimers[libraryId];
    void pollOnce(libraryId);
  }, POLL_FAILURE_RETRY_MS);
}

function handlePollFailure(libraryId: string): void {
  const streak = (pollFailureStreak[libraryId] ?? 0) + 1;
  pollFailureStreak[libraryId] = streak;
  setStale(libraryId, true);
  clearIntervalOnly(libraryId);
  if (streak >= POLL_FAILURE_STRIKE_LIMIT) {
    stopPolling(libraryId);
    return;
  }
  armRetry(libraryId);
}

async function pollOnce(libraryId: string): Promise<void> {
  if (disposed) return;
  try {
    const job = await api.scanStatus(libraryId);
    if (disposed) return; // response landed across an unmount — stay inert
    // ui-admin-021 (S-admin-020): an unchanged report must NOT replace the map
    // entry — the old unconditional spread churned every row's bindings on
    // every tick even when the server repeated itself verbatim.
    if (!sameScanJob(statuses.value[libraryId], job)) {
      statuses.value = { ...statuses.value, [libraryId]: job };
    }
    // Success on any path resets the streak (donor semantics) and un-stamps.
    pollFailureStreak[libraryId] = 0;
    setStale(libraryId, false);
    clearRetry(libraryId);
    if (job === null || isTerminal(job.status)) {
      stopPolling(libraryId);
    } else {
      // Recovery from a degraded strike: the failure path dropped the interval,
      // so re-arm it here. Idempotent — early-returns while still ticking.
      startPolling(libraryId);
    }
  } catch {
    if (disposed) return;
    handlePollFailure(libraryId);
  }
}

function startPolling(libraryId: string): void {
  // phlix-ui-admin-004: never arm a timer on an unmounted component — the
  // callbacks were resuming polling across the unmount boundary.
  if (disposed) return;
  // Avoid stacking rotation slots for the same library.
  if (timers[libraryId] !== undefined) return;
  timers[libraryId] = true;
  startTicker();
}

// ui-admin-047 (S-admin-020): the period used to be captured at arm time, so
// changing the `pollIntervalMs` selection never reached the live ticker.
// Re-arm the single ticker at the new period; rotation membership is
// untouched, and a page with nothing scanning has nothing to re-arm.
watch(pollMs, () => {
  if (ticker === null) return;
  stopTicker();
  startTicker();
});

// ---------------------------------------------------------------------------
// Visibility-aware polling: pause all timers when the tab is hidden and
// resume them when the tab becomes visible again.
// ---------------------------------------------------------------------------

function pauseAllPolling(): void {
  for (const libraryId of Object.keys(timers)) {
    clearIntervalOnly(libraryId);
    pausedLibraryIds.add(libraryId);
  }
  for (const libraryId of Object.keys(retryTimers)) {
    clearRetry(libraryId);
    pausedRetryIds.add(libraryId);
  }
}

function resumeAllPolling(): void {
  if (disposed) return;
  for (const libraryId of pausedLibraryIds) {
    startPolling(libraryId);
  }
  pausedLibraryIds.clear();
  for (const libraryId of pausedRetryIds) {
    armRetry(libraryId);
  }
  pausedRetryIds.clear();
}

function handleVisibilityChange(): void {
  if (disposed) return;
  if (document.hidden) {
    pauseAllPolling();
  } else {
    resumeAllPolling();
  }
}

async function loadLibraries(): Promise<void> {
  if (disposed) return;
  loading.value = true;
  error.value = null;
  try {
    const rows = await api.list();
    if (disposed) return; // list landed across an unmount — write nothing
    libraries.value = rows;
    // Capture the image-type catalogue so the Add form can render its checklist.
    captureImageCatalog(rows);
    // Prime status + resume polling for any library with an in-flight job.
    await Promise.all(
      rows.map(async (lib) => {
        try {
          const job = await api.scanStatus(lib.id);
          if (disposed) return; // status landed across an unmount — do not arm
          // Same identity rule as pollOnce (ui-admin-021): a reload that reads
          // the very same report must not churn the row's bindings.
          if (!sameScanJob(statuses.value[lib.id], job)) {
            statuses.value = { ...statuses.value, [lib.id]: job };
          }
          if (job !== null && !isTerminal(job.status)) {
            startPolling(lib.id);
          }
        } catch {
          // Ignore a per-library status failure on initial load.
        }
      }),
    );
  } catch (e) {
    if (disposed) return; // load failed across an unmount — no state, no toast
    error.value = wireErrorLine(e, LIBRARIES_LOAD_ERROR, config?.locale);
    toasts.error(error.value);
  } finally {
    if (!disposed) {
      loading.value = false;
    }
  }
}

// ── Add / edit form ───────────────────────────────────────────────────────────
const formOpen = ref(false);
const editing = ref<Library | null>(null);
const name = ref('');
const type = ref<LibraryType>(LIBRARY_TYPES[0]);
const pathsText = ref('');
const seriesPerDirectory = ref(false);
// Per-library TMDB box-set auto-collection toggle (S33). Exposed for every
// library type whose scan reaches the scanner's collection-sync gate (see
// AUTO_COLLECTIONS_LIBRARY_TYPES). Defaults to enabled — matching the server's
// default-when-absent (an un-migrated library keeps generating collections).
// `autoCollectionsDirty` gates persistence so an untouched form NEVER sends
// the flag (leaving the stored value / default intact), mirroring the
// image-type / priority editors.
const autoCollections = ref(true);
const autoCollectionsDirty = ref(false);
const submitting = ref(false);

const formTitle = computed(() => (editing.value ? 'Edit library' : 'Add library'));
/**
 * admin-033: what the read-only Type input shows while editing — the library's
 * RAW wire type, mirroring the table's honest `{{ lib.type }}` display, so an
 * unknown value renders verbatim instead of silently becoming the fallback.
 */
const editTypeDisplay = computed(() =>
  editing.value ? String(editing.value.type) : type.value,
);

// ── Metadata-source priority (per-library override) ─────────────────────────────
/** The selectable/default-ordered source names (built-ins + enabled plugins). */
const availableSources = ref<string[]>([]);
/** The working ordered list shown in the SourcePriorityEditor. */
const priorityOrder = ref<string[]>([]);
/** True once the admin has edited the order — gates persisting the field. */
const priorityDirty = ref(false);
/**
 * admin-014: the FULL stored `options.metadata_priority` map of the library
 * being edited, snapshotted when the edit form opens. The server treats a
 * present `metadata_priority` as the COMPLETE map — `applyMetadataPriority()`
 * replaces the stored key wholesale (a null/empty map clears it) — so the edit
 * save sends this snapshot merged with the one edited type, never a lone
 * single-type map that would silently delete the other types' overrides.
 */
const priorityMapSnapshot = ref<Record<string, unknown>>({});
/**
 * The `metadata_priority` map key for the open form: the library's RAW wire
 * type while editing (the server keys overrides by the stored type — an
 * unknown type still owns its stored entry), the selected type when adding.
 */
const priorityTypeKey = computed(() =>
  editing.value ? String(editing.value.type) : type.value,
);
/**
 * Read-modify-write merge for the edit save: overlay the edited type's new
 * list on the snapshot; an emptied edited list drops its own key (mirroring
 * the server's per-type empty sanitisation) while every other type's stored
 * list passes through byte-for-byte. If nothing remains the whole map would
 * be empty — send `null`, which the server folds to the same clear as an
 * empty map, exactly as an all-removed editor did before.
 */
function mergePriorityMap(
  snapshot: Record<string, unknown>,
  editedType: string,
  order: string[],
): Record<string, string[]> | null {
  const merged: Record<string, unknown> = { ...snapshot };
  if (order.length) {
    merged[editedType] = order;
  } else {
    delete merged[editedType];
  }
  return Object.keys(merged).length ? (merged as Record<string, string[]>) : null;
}
/**
 * Flips ONLY after a successful sources fetch (ui-admin-051). Sources do not
 * change per-library, so one good fetch is enough for the mount — but until it
 * succeeds {@link loadSources} keeps a slow one-shot re-probe scheduled (the
 * same ladder idiom as the poll failures). The flag used to be set BEFORE the
 * await, so a single failed list starved the priority editor for the mount's
 * whole lifetime.
 */
const sourcesLoaded = ref(false);
/** Re-probe period for a failed sources load (mirrors the poll-failure ladder). */
const SOURCES_RETRY_MS = 5_000;
let sourcesInFlight = false;
let sourcesRetryTimer: ReturnType<typeof setTimeout> | null = null;

// ── Per-library image-type selection (U5 / M5) ─────────────────────────────────
/**
 * The canonical image-type catalogue (identical for every library). Captured
 * from the first loaded library that carries an `image_types.available` block so
 * the Add form can render the checklist before any specific library is chosen.
 * Empty until at least one library with the block has loaded (e.g. a cold system
 * with zero libraries) — the checklist is simply hidden then, and the server
 * applies its default image-type set when `image_types` is omitted.
 */
const imageCatalog = ref<ImageTypeOption[]>([]);
/** Working checkbox state for the open form: `{type: enabled}` over the catalogue. */
const imageEnabled = ref<Record<string, boolean>>({});
/** True once the admin toggles a checkbox — gates persisting `image_types`. */
const imageTypesDirty = ref(false);

/** Remember the image-type catalogue from the first library row that carries it. */
function captureImageCatalog(rows: Library[]): void {
  const withCatalog = rows.find(
    (r) => Array.isArray(r.image_types?.available) && r.image_types!.available.length > 0,
  );
  if (withCatalog?.image_types?.available) {
    imageCatalog.value = withCatalog.image_types.available;
  }
}

/**
 * Seed the image-type checkboxes for the open form. On edit, uses the library's
 * own `available` + `enabled`; on add (or a row without the block), uses the
 * shared catalogue with each type's default-on state. Resets the dirty flag so
 * an untouched form NEVER persists `image_types` (mirrors the metadata-priority
 * dirty-gate — an unchanged selection is left to the server's stored value /
 * defaults). An explicit empty `enabled` list (admin disabled all) is honored as
 * "none checked" — `??` only falls back on a missing block, not an empty list.
 */
function seedImageTypes(lib: Library | null): void {
  const cat = lib?.image_types?.available ?? imageCatalog.value;
  if (cat.length) imageCatalog.value = cat;
  const enabledList =
    lib?.image_types?.enabled ?? imageCatalog.value.filter((o) => o.default).map((o) => o.type);
  const map: Record<string, boolean> = {};
  for (const opt of imageCatalog.value) {
    map[opt.type] = enabledList.includes(opt.type);
  }
  imageEnabled.value = map;
  imageTypesDirty.value = false;
}

/** Toggle one image type in the form (marks the selection dirty). */
function setImageType(typeKey: string, on: boolean): void {
  imageEnabled.value = { ...imageEnabled.value, [typeKey]: on };
  imageTypesDirty.value = true;
}

/** Providers that only apply to VIDEO libraries — hidden for music libraries. */
const VIDEO_ONLY_SOURCES = ['imdb', 'tmdb', 'tvdb'];
/**
 * The selectable sources filtered for the current library type: a `music`
 * library never lists imdb/tmdb/tvdb (those are movie/series providers; music
 * resolves via musicbrainz/audiodb server-side by type).
 */
const visibleSources = computed(() =>
  type.value === 'music'
    ? availableSources.value.filter((s) => !VIDEO_ONLY_SOURCES.includes(s))
    : availableSources.value,
);
/** The priority order shown in the editor, restricted to the type-visible sources. */
const visiblePriorityOrder = computed(() =>
  priorityOrder.value.filter((s) => visibleSources.value.includes(s)),
);

/**
 * Fetch the selectable source names once. The default order returned by the
 * endpoint (`tmdb, imdb, tvdb, fanart, local` + enabled plugin sources) IS the
 * "global default" seed used when a library has no override. Non-fatal: a
 * failure degrades to an empty list (the editor still renders any saved order)
 * and is retried on a slow ladder until one succeeds (ui-admin-051) — the
 * in-flight guard is separate from the flag, so a failure never latches the
 * "loaded" state the old pre-await flip did.
 */
async function loadSources(): Promise<void> {
  if (sourcesLoaded.value || sourcesInFlight) return;
  sourcesInFlight = true;
  try {
    const sources = await sourcesApi.listSources();
    if (disposed) return; // list landed across an unmount — stay inert
    availableSources.value = sources;
    sourcesLoaded.value = true;
  } catch {
    if (disposed) return;
    availableSources.value = [];
    if (sourcesRetryTimer === null) {
      sourcesRetryTimer = setTimeout(() => {
        sourcesRetryTimer = null;
        void loadSources();
      }, SOURCES_RETRY_MS);
    }
  } finally {
    sourcesInFlight = false;
  }
}

/**
 * Seed the working priority order for the open form. Snapshots the library's
 * FULL stored `options.metadata_priority` map (the admin-014 read-modify-write
 * base) and reads the open form's own type entry into the editor — keyed by
 * the RAW wire type when editing, so an unknown type still surfaces its own
 * stored override rather than the fallback type's. When absent, falls back to
 * the default-ordered `availableSources` list (for display). Resets the dirty
 * flag.
 */
function seedPriority(lib: Library | null): void {
  const opts = lib?.options as Record<string, unknown> | undefined;
  const raw = opts?.['metadata_priority'];
  const perType =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  priorityMapSnapshot.value = { ...perType };
  const key = lib ? String(lib.type) : type.value;
  const own = Array.isArray(perType[key])
    ? (perType[key] as unknown[]).filter((s): s is string => typeof s === 'string')
    : [];
  priorityOrder.value = own.length ? own : availableSources.value.slice();
  priorityDirty.value = false;
}

/** Record a reordered/added/removed source list from the editor as a user edit. */
function setPriorityOrder(order: string[]): void {
  priorityOrder.value = order;
  priorityDirty.value = true;
}

// When the sources load AFTER the form was opened with no stored override and the
// admin hasn't touched the editor, fill in the default order for display.
watch(availableSources, () => {
  if (formOpen.value && !priorityDirty.value && priorityOrder.value.length === 0) {
    priorityOrder.value = availableSources.value.slice();
  }
});

/**
 * Coerce a stored option value to a strict boolean. The server may surface the
 * flag as a real bool, an int (`1`), or a string (`"1"`/`"true"`/`"yes"`/`"on"`),
 * mirroring `LibraryRow::seriesPerDirectory()`'s truthiness on the PHP side.
 */
function coerceBool(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
  }
  return false;
}

/**
 * Seed the auto-collections toggle for the open form from the library's
 * effective `auto_collections.enabled` block (S33). The server surfaces this on
 * every row and defaults it to `true` for libraries that never stored the flag,
 * so an ABSENT block is also treated as enabled (checked). Resets the dirty flag
 * so an untouched form never persists `autoCollections`.
 */
function seedAutoCollections(lib: Library | null): void {
  autoCollections.value = lib?.auto_collections ? coerceBool(lib.auto_collections.enabled) : true;
  autoCollectionsDirty.value = false;
}

/** Flip the auto-collections toggle in the form (marks it dirty so it persists). */
function setAutoCollections(on: boolean): void {
  autoCollections.value = on;
  autoCollectionsDirty.value = true;
}

/** Parse the one-path-per-line textarea into a trimmed, non-empty list. */
function parsePaths(): string[] {
  return pathsText.value
    .split('\n')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function openAdd(): void {
  editing.value = null;
  name.value = '';
  type.value = LIBRARY_TYPES[0];
  pathsText.value = '';
  seriesPerDirectory.value = false;
  seedPriority(null);
  seedImageTypes(null);
  seedAutoCollections(null);
  formOpen.value = true;
}

function openEdit(lib: Library): void {
  editing.value = lib;
  name.value = lib.name;
  // admin-033: the read-only input shows the RAW wire type verbatim (via
  // editTypeDisplay) — the internal `type` keeps a valid member so the rest of
  // the form (source filters, toggles) still works for an unknown type. The
  // PUT never sends `type`; the column is not updatable.
  const known = LIBRARY_TYPES.find((t) => t === lib.type);
  type.value = known ?? LIBRARY_TYPES[0];
  // L-4: `paths` is optional on the wire (stripped for non-admins). This page is
  // admin-only so the field is present in practice; the fallback keeps a redacted
  // row from crashing the edit form (empty box → "select at least one path" gate).
  pathsText.value = lib.paths?.join('\n') ?? '';
  // Populate the series-per-directory toggle from the stored option (the value
  // may be bool / 1 / "1" / "true" depending on how the server serialized it).
  seriesPerDirectory.value = coerceBool(lib.options?.series_per_directory);
  seedPriority(lib);
  seedImageTypes(lib);
  seedAutoCollections(lib);
  formOpen.value = true;
}

function closeForm(): void {
  formOpen.value = false;
  editing.value = null;
}

async function submitForm(): Promise<void> {
  if (!name.value.trim()) {
    toasts.error('Name is required.');
    return;
  }
  const paths = parsePaths();
  if (paths.length === 0) {
    toasts.error('Select at least one path.');
    return;
  }
  submitting.value = true;
  try {
    const existing = editing.value;
    // The series-per-directory flag is only meaningful for series libraries
    // (the server drops it for other types); include it only then. On edit the
    // type is read-only, so an existing series library still persists the toggle.
    const isSeries = type.value === 'series';
    // The auto-collections toggle is meaningful for every library type whose
    // scan reaches the scanner's collection-sync gate (S33): movie/series/video
    // via the main scan path, and photo/book/audiobook via their type-specific
    // paths — all of which now pass the stored flag through to
    // MediaScanner::scan(). Music is routed to MusicLibraryScanner (no
    // collection-sync block), so it stays gated out, mirroring how
    // series_per_directory is gated to series libraries.
    const autoCollectionsRelevant = AUTO_COLLECTIONS_LIBRARY_TYPES.has(type.value);
    if (existing) {
      // Edit: send only editable fields — NEVER `type`.
      const body: UpdateLibraryInput = { name: name.value, paths };
      if (isSeries) body.series_per_directory = seriesPerDirectory.value;
      // Only persist the per-library priority when the admin actually edited it
      // — and then the FULL merged map: the server replaces the stored key with
      // whatever map arrives, so untouched types ride through from the openEdit
      // snapshot (admin-014). An emptied edited list drops just its own key;
      // only an all-empty merge sends `null` (the server's clear fold).
      if (priorityDirty.value) {
        body.metadata_priority = mergePriorityMap(
          priorityMapSnapshot.value,
          priorityTypeKey.value,
          priorityOrder.value,
        );
      }
      // Persist the artwork selection only when the admin toggled a checkbox;
      // send the full {type: bool} map so every known type has an explicit state.
      if (imageTypesDirty.value) {
        body.image_types = { ...imageEnabled.value };
      }
      // Persist the auto-collections toggle only when the admin flipped it, and
      // only for library types whose scan reaches the S33 gate. Sent as a bare
      // bool; the server stores the canonical {enabled: bool} and merges it
      // (preserving other options).
      if (autoCollectionsRelevant && autoCollectionsDirty.value) {
        body.autoCollections = autoCollections.value;
      }
      await api.update(existing.id, body);
      toasts.success('Library updated.');
    } else {
      const body: CreateLibraryInput = { name: name.value, type: type.value, paths };
      if (isSeries) body.series_per_directory = seriesPerDirectory.value;
      if (priorityDirty.value) {
        body.metadata_priority = priorityOrder.value.length
          ? { [type.value]: priorityOrder.value }
          : null;
      }
      if (imageTypesDirty.value) {
        body.image_types = { ...imageEnabled.value };
      }
      if (autoCollectionsRelevant && autoCollectionsDirty.value) {
        body.autoCollections = autoCollections.value;
      }
      const result = await api.create(body);
      toasts.success(result.message || 'Library created.');
    }
    closeForm();
    await loadLibraries();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t save library.', config?.locale));
  } finally {
    submitting.value = false;
  }
}

// ── Delete confirm ─────────────────────────────────────────────────────────────
const deleting = ref<Library | null>(null);
// admin-023: in-flight guard so a double-click cannot fire a second DELETE
// (whose 404 would raise a false failure toast after the delete succeeded).
const deleteConfirming = ref(false);

/**
 * ui__webux m26: the server enriches GET /api/v1/libraries rows with
 * `item_count` (LibraryController adds it from countByType; omitted when the
 * count rail is unwired). The delete confirm states the scope this makes
 * visible. Guarded against the index-signature `unknown` so a missing or
 * junk value degrades to the honest no-count copy — a number is never
 * fabricated.
 */
const deletingItemCount = computed(() => {
  const raw = deleting.value?.item_count;
  return typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 ? raw : null;
});

async function confirmDelete(): Promise<void> {
  const target = deleting.value;
  if (!target || deleteConfirming.value) return;
  deleteConfirming.value = true;
  try {
    await api.remove(target.id);
    toasts.success('Library deleted.');
    deleting.value = null;
    // ui-admin-051 (S-admin-020): a deleted library must leave NO trace in the
    // polling machinery. confirmDelete used to jump straight to the reload:
    // the dead id stayed in the ticker rotation (re-polling a gone endpoint)
    // and kept its key in statuses / staleStatuses / pollFailureStreak.
    stopPolling(target.id);
    delete pollFailureStreak[target.id];
    if (target.id in statuses.value) {
      const rest = { ...statuses.value };
      delete rest[target.id];
      statuses.value = rest;
    }
    if (target.id in staleStatuses.value) {
      const rest = { ...staleStatuses.value };
      delete rest[target.id];
      staleStatuses.value = rest;
    }
    await loadLibraries();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t delete library.', config?.locale));
    deleting.value = null;
  } finally {
    deleteConfirming.value = false;
  }
}

// ── Library operations (scan / rescan / metadata + maintenance ops) ─────────────
/**
 * Every async library operation the admin can trigger. All map to a
 * `POST /api/v1/libraries/{id}/<op>` that replies `202 { job_id, status,
 * message }` and streams progress onto the same scan-job row, so they ALL feed
 * the shared status/polling UI. The consequential ones
 * (`prune`/`clear-metadata`/`clear-artwork`/`delete-all`) are gated behind a
 * confirm dialog before they reach {@link runOp} (R13-14).
 */
type LibraryOp =
  | 'scan'
  | 'rescan'
  | 'metadata'
  | 'refresh-metadata'
  | 'prune'
  | 'clear-metadata'
  | 'clear-artwork'
  | 'delete-all'
  | 'regenerate-assets';

/** Dispatch one op to its typed API wrapper (all share the 202 job shape). */
function callOp(lib: Library, op: LibraryOp) {
  switch (op) {
    case 'scan':
      return api.scan(lib.id);
    case 'rescan':
      return api.rescan(lib.id);
    case 'metadata':
      return api.matchMetadata(lib.id);
    case 'refresh-metadata':
      return api.refreshMetadata(lib.id);
    case 'prune':
      return api.prune(lib.id);
    case 'clear-metadata':
      return api.clearMetadata(lib.id);
    case 'clear-artwork':
      return api.clearArtwork(lib.id);
    case 'delete-all':
      return api.deleteAll(lib.id);
    case 'regenerate-assets':
      return api.regenerateAssets(lib.id);
  }
}

/** Human fallback toast when the server omits a `message`. */
function opFallback(op: LibraryOp, jobId: string): string {
  switch (op) {
    case 'metadata':
    case 'refresh-metadata':
    case 'clear-metadata':
      return `Metadata job queued (job ${jobId}).`;
    case 'clear-artwork':
      return `Artwork job queued (job ${jobId}).`;
    case 'prune':
    case 'delete-all':
      return `Cleanup queued (job ${jobId}).`;
    case 'regenerate-assets':
      return `Media-asset regeneration queued (job ${jobId}).`;
    default:
      return `Scan queued (job ${jobId}).`;
  }
}

/**
 * admin-023: per-library/per-operation in-flight guards. A fast double-trigger
 * of the same op (double-clicked Scan, menu click while a request is pending)
 * would otherwise queue the POST twice; the key set blocks re-entry until the
 * request settles. The Set is replaced (not mutated) so Vue sees the change.
 */
const opsInFlight = ref<Set<string>>(new Set());

function opInFlightKey(lib: Library, op: LibraryOp): string {
  return `${lib.id}:${op}`;
}

/** Whether `op` is currently queued-and-pending for `lib` (template binding). */
function isOpInFlight(lib: Library, op: LibraryOp): boolean {
  return opsInFlight.value.has(opInFlightKey(lib, op));
}

/** Fire an op, toast the result, reflect the queued state, and start polling. */
async function runOp(lib: Library, op: LibraryOp): Promise<void> {
  const key = opInFlightKey(lib, op);
  if (opsInFlight.value.has(key)) return;
  opsInFlight.value = new Set(opsInFlight.value).add(key);
  try {
    const result = await callOp(lib, op);
    if (disposed) return; // response landed across an unmount — arm nothing
    toasts.success(result.message || opFallback(op, result.job_id));
    // Reflect the queued state immediately, then start polling. A fresh run
    // restarts the failure ladder for this library: streak 0, stamp cleared,
    // any pending re-probe superseded by the live interval.
    clearRetry(lib.id);
    pollFailureStreak[lib.id] = 0;
    setStale(lib.id, false);
    const prev = statuses.value[lib.id];
    statuses.value = {
      ...statuses.value,
      [lib.id]: prev ? { ...prev, status: 'queued' } : null,
    };
    startPolling(lib.id);
    // Kick an immediate poll so the UI updates without waiting a full tick.
    void pollOnce(lib.id);
  } catch (e) {
    if (disposed) return;
    toasts.error(wireErrorLine(e, 'Couldn’t queue operation.', config?.locale));
  } finally {
    const next = new Set(opsInFlight.value);
    next.delete(key);
    opsInFlight.value = next;
  }
}

// ── Destructive-op confirm dialog ───────────────────────────────────────────────
/** The ops that must be confirmed before they fire. */
type ConfirmableOp = 'prune' | 'clear-metadata' | 'clear-artwork' | 'delete-all';

/** Static copy for each confirmable op's dialog. `{name}` is replaced with the library name. */
const CONFIRM_COPY: Record<
  ConfirmableOp,
  { title: string; confirmLabel: string; danger: boolean; message: string }
> = {
  // R13-14: pruning deletes every item whose file is gone — watch progress and
  // metadata included — and was one un-confirmable click away.
  prune: {
    title: 'Prune removed files',
    confirmLabel: 'Prune removed',
    danger: false,
    message:
      'Remove every item in “{name}” whose file no longer exists on disk? Their watch progress and metadata go with them. Items that are merely unreadable right now (unmounted drive, permissions) are removed too — re-add the files and rescan to bring them back.',
  },
  'clear-metadata': {
    title: 'Clear metadata',
    confirmLabel: 'Clear metadata',
    danger: false,
    message:
      'Reset every item in “{name}” to filesystem basics? The items and your watch progress / list entries are kept — run Match metadata afterwards to re-fetch details.',
  },
  'clear-artwork': {
    title: 'Clear cached artwork',
    confirmLabel: 'Clear artwork',
    danger: false,
    message:
      'Delete the locally cached images for “{name}” to free disk space? Artwork is re-downloaded on the next metadata match.',
  },
  'delete-all': {
    title: 'Delete all items',
    confirmLabel: 'Delete all items',
    danger: true,
    message:
      'Permanently remove EVERY item in “{name}”, including all watch progress, list entries and ratings? This cannot be undone.',
  },
};

const confirmOp = ref<{ lib: Library; op: ConfirmableOp } | null>(null);

const confirmCopy = computed(() => (confirmOp.value ? CONFIRM_COPY[confirmOp.value.op] : null));
const confirmMessage = computed(() =>
  confirmOp.value && confirmCopy.value
    ? confirmCopy.value.message.replace('{name}', confirmOp.value.lib.name)
    : '',
);

/** Open the confirm dialog for a destructive op. */
function askConfirm(lib: Library, op: ConfirmableOp): void {
  confirmOp.value = { lib, op };
}

/** Run the pending confirmed op and close the dialog. */
async function runConfirmedOp(): Promise<void> {
  const pending = confirmOp.value;
  if (!pending) return;
  confirmOp.value = null;
  await runOp(pending.lib, pending.op);
}

/**
 * The overflow-menu items for a library row (non-primary + destructive ops).
 * `Rescan` and `Delete` were relocated here from the inline Actions cell (S22) to
 * stop that cell wrapping to multiple rows; their handlers are unchanged — Rescan
 * queues the `rescan` op, and Delete opens the existing delete-confirm modal via
 * the shared `deleting` ref (so its confirmation flow is preserved).
 */
function moreMenuItems(lib: Library): MenuItem[] {
  return [
    { label: 'Rescan', disabled: isOpInFlight(lib, 'rescan'), onClick: () => void runOp(lib, 'rescan') },
    { label: 'Recheck all metadata', disabled: isOpInFlight(lib, 'refresh-metadata'), onClick: () => void runOp(lib, 'refresh-metadata') },
    { label: 'Prune removed', onClick: () => askConfirm(lib, 'prune') },
    { label: 'Regenerate media assets', disabled: isOpInFlight(lib, 'regenerate-assets'), onClick: () => void runOp(lib, 'regenerate-assets') },
    { label: 'Clear metadata', onClick: () => askConfirm(lib, 'clear-metadata') },
    { label: 'Clear cached artwork', onClick: () => askConfirm(lib, 'clear-artwork') },
    { label: 'Delete all items', danger: true, onClick: () => askConfirm(lib, 'delete-all') },
    { label: 'Delete', danger: true, onClick: () => { deleting.value = lib; } },
  ];
}

// ── Scan history ───────────────────────────────────────────────────────────────
const historyFor = ref<Library | null>(null);
const history = ref<ScanJob[]>([]);
const historyLoading = ref(false);

const historyTitle = computed(() =>
  historyFor.value ? `Scan history — ${historyFor.value.name}` : 'Scan history',
);
const historyModalOpen = computed({
  get: () => historyFor.value !== null,
  set: (v: boolean) => {
    if (!v) closeHistory();
  },
});

/**
 * phlix-ui-admin-017 — sequencing lane for the scan-history modal.
 *
 * Opening a library's history, closing it, and opening another library's
 * fires one GET each; unsequenced, the FIRST library's slow response could
 * land while the modal already shows the SECOND library — rows for lib A
 * rendered under lib B's title, and its rejection toasting over a healthy
 * second read. Only the newest open may write the modal.
 */
const historyFetch = useSequencedFetch();

async function openHistory(lib: Library): Promise<void> {
  historyFor.value = lib;
  history.value = [];
  historyLoading.value = true;
  await historyFetch.run(() => api.scanHistory(lib.id), {
    apply: (data) => {
      history.value = data;
    },
    fail: (e) => {
      toasts.error(wireErrorLine(e, 'Couldn’t load history.', config?.locale));
    },
    settle: () => {
      historyLoading.value = false;
    },
  });
}

function closeHistory(): void {
  historyFor.value = null;
  history.value = [];
}

onMounted(() => {
  void loadSources();
  void loadLibraries();
  document.addEventListener('visibilitychange', handleVisibilityChange);
});

// Tear down EVERY polling schedule — fast intervals and ladder re-probes alike
// — and flip the disposed flag so callbacks and post-await continuations landing
// after this point stay inert (phlix-ui-admin-004: clearing only the
// then-current timers let in-flight awaits re-arm polling across the unmount).
onBeforeUnmount(() => {
  disposed = true;
  stopTicker();
  for (const id of Object.keys(timers)) delete timers[id];
  for (const id of Object.keys(retryTimers)) {
    clearTimeout(retryTimers[id]);
    delete retryTimers[id];
  }
  if (sourcesRetryTimer !== null) {
    clearTimeout(sourcesRetryTimer);
    sourcesRetryTimer = null;
  }
  pausedLibraryIds.clear();
  pausedRetryIds.clear();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});
</script>

<template>
  <section class="admin-libraries" aria-labelledby="libraries-heading">
    <header class="admin-libraries__head">
      <h1 id="libraries-heading" class="admin-libraries__title">Libraries</h1>
      <Button variant="solid" size="sm" left-icon="plus" @click="openAdd">Add library</Button>
    </header>

    <PageHint :links="adminPageHelp.libraries.links" :details="adminPageHelp.libraries.details">
      Each library has a set of operations for keeping it in sync with disk and with online
      metadata. A live percentage is shown while any of them run. Expand
      <strong>“What do these operations do?”</strong> below for when to use each.
    </PageHint>

    <details class="admin-libraries__help" open>
      <summary class="admin-libraries__help-summary">What do these operations do?</summary>
      <dl class="admin-libraries__help-list">
        <dt>Scan</dt>
        <dd>
          Imports new and changed files from disk, keeping every existing item along with its
          posters, watch progress and list entries. Does <em>not</em> contact TMDB/IMDB. Run it
          after you add, rename or remove media.
        </dd>

        <dt>Match metadata</dt>
        <dd>
          Fetches TMDB/IMDB details and artwork <em>only</em> for items that don’t have metadata
          yet — already-matched items are skipped. Run it after a Scan to fill in the new items.
        </dd>

        <dt>Recheck all metadata</dt>
        <dd>
          Forces a fresh metadata fetch for <em>every</em> item: updates existing entries and
          backfills newly-tracked fields (episode stills, trailers, logos, certifications). Use it
          after a metadata feature update or to refresh stale data.
        </dd>

        <dt>Rescan</dt>
        <dd>
          Rescans from disk and prunes only the items whose files are truly gone.
          <strong>Non-destructive</strong> — surviving items keep their watch progress, list entries
          and metadata, and an unmounted drive won’t wipe the library. Use it to repair a library
          that has drifted out of sync.
        </dd>

        <dt>Prune removed</dt>
        <dd>
          Removes only the items whose files no longer exist, without a full rescan.
        </dd>

        <dt>Regenerate media assets</dt>
        <dd>
          Re-creates the file-based media assets (chapter thumbnails, trickplay sprite, Roku BIF)
          for the library’s existing items. <strong>Idempotent</strong> — firing it while a
          regeneration is already queued is a no-op success, not an error.
        </dd>

        <dt>Clear metadata</dt>
        <dd>
          Resets items to filesystem basics (the items and your watch data are kept) so a later
          Match metadata can re-fetch cleanly.
        </dd>

        <dt>Clear cached artwork</dt>
        <dd>
          Deletes locally cached images to free disk space; they are re-downloaded on the next
          metadata match.
        </dd>

        <dt class="admin-libraries__help-danger">Delete all items</dt>
        <dd>
          <strong>Destructive.</strong> Removes every item in the library <em>and</em> its watch
          progress, list entries and ratings. Only use this for a full reset.
        </dd>
      </dl>
    </details>

    <div v-if="loading" class="admin-libraries__skel"><Skeleton variant="text" :lines="6" /></div>
    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="LIBRARIES_LOAD_ERROR"
      :description="error && error !== LIBRARIES_LOAD_ERROR ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadLibraries">Retry</Button>
      </template>
    </EmptyState>
    <EmptyState
      v-else-if="libraries.length === 0"
      icon="film"
      title="No libraries yet"
      description="Add one to get started."
    >
      <template #actions>
        <Button variant="solid" size="sm" left-icon="plus" @click="openAdd">Add library</Button>
      </template>
    </EmptyState>
    <table v-else class="admin-libraries__table" aria-label="Libraries">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Type</th>
          <th scope="col">Paths</th>
          <th scope="col">Status</th>
          <th scope="col" class="admin-libraries__actions-col">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="lib in libraries" :key="lib.id">
          <td>{{ lib.name }}</td>
          <td>{{ lib.type }}</td>
          <td>{{ lib.paths?.length ?? 0 }} paths</td>
          <td>
            <span
              class="admin-libraries__status"
              :class="{ 'admin-libraries__status--stale': staleStatuses[lib.id] === true }"
              :data-stale="staleStatuses[lib.id] === true ? 'true' : 'false'"
              :data-testid="`status-${lib.id}`"
            >
              <Badge :tone="statusTone(statuses[lib.id])">{{ statusLabel(statuses[lib.id]) }}</Badge>
              <span
                v-if="statuses[lib.id]?.status === 'failed' && statuses[lib.id]?.error"
                class="admin-libraries__error"
              >
                {{ statuses[lib.id]?.error }}
              </span>
              <span
                v-else-if="hasProgress(statuses[lib.id])"
                class="admin-libraries__progress"
                :data-testid="`progress-${lib.id}`"
              >
                <span
                  class="admin-libraries__progress-bar"
                  role="progressbar"
                  :aria-valuenow="progressPercent(statuses[lib.id])"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  :aria-label="`Scan progress for ${lib.name}`"
                >
                  <span
                    class="admin-libraries__progress-fill"
                    :style="{ width: progressPercent(statuses[lib.id]) + '%' }"
                  />
                </span>
                <span class="admin-libraries__progress-meta">
                  {{ progressPercent(statuses[lib.id]) }}% · {{ progressCount(statuses[lib.id]) }}
                </span>
                <span v-if="progressFile(statuses[lib.id])" class="admin-libraries__progress-file">
                  {{ progressFile(statuses[lib.id]) }}
                </span>
              </span>
              <!--
                S129 — sits OUTSIDE the v-if/v-else-if chain above on purpose. A
                job that lost files usually reports `status: 'completed'`, which
                takes neither the error branch nor the progress branch, so a
                nested affordance would never render in the exact case it exists
                for.
              -->
              <span
                v-if="failedLabel(statuses[lib.id])"
                class="admin-libraries__failed"
                :data-testid="`failed-${lib.id}`"
                role="status"
              >
                <Badge tone="warning">{{ failedLabel(statuses[lib.id]) }}</Badge>
              </span>
            </span>
          </td>
          <td>
            <div class="admin-libraries__actions">
              <Button
                variant="ghost"
                size="sm"
                :aria-label="`Edit ${lib.name}`"
                @click="openEdit(lib)"
              >
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                :aria-label="`Scan ${lib.name}`"
                :disabled="isOpInFlight(lib, 'scan')"
                @click="runOp(lib, 'scan')"
              >
                Scan
              </Button>
              <Button
                variant="ghost"
                size="sm"
                :aria-label="`Match metadata for ${lib.name}`"
                :disabled="isOpInFlight(lib, 'metadata')"
                @click="runOp(lib, 'metadata')"
              >
                Match metadata
              </Button>
              <Menu :items="moreMenuItems(lib)">
                <Button
                  variant="ghost"
                  size="sm"
                  right-icon="chevron-down"
                  :aria-label="`More actions for ${lib.name}`"
                >
                  More
                </Button>
              </Menu>
              <Button
                variant="ghost"
                size="sm"
                :aria-label="`History for ${lib.name}`"
                @click="openHistory(lib)"
              >
                History
              </Button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Add / edit modal -->
    <Modal v-model="formOpen" :title="formTitle" @close="closeForm">
      <form class="admin-libraries__form" @submit.prevent="submitForm">
        <label class="admin-libraries__field">
          <span class="admin-libraries__label">Name</span>
          <input v-model="name" type="text" class="admin-libraries__input" autocomplete="off" required />
        </label>
        <div class="admin-libraries__field">
          <span class="admin-libraries__label">Type</span>
          <input
            v-if="editing"
            class="admin-libraries__input"
            :value="editTypeDisplay"
            readonly
            aria-readonly="true"
            aria-label="Type"
          />
          <Select
            v-else
            :model-value="type"
            :options="typeOptions"
            label="Type"
            @update:model-value="selectLibraryType"
          />
          <span v-if="editing" class="admin-libraries__hint-text">Type cannot be changed.</span>
        </div>
        <label class="admin-libraries__field">
          <span class="admin-libraries__label">Paths (one per line)</span>
          <textarea
            v-model="pathsText"
            class="admin-libraries__textarea"
            rows="4"
            autocomplete="off"
            placeholder="/media/movies"
          ></textarea>
        </label>
        <div v-if="type === 'series'" class="admin-libraries__field">
          <Switch v-model="seriesPerDirectory" label="Each series is in its own folder" />
          <span class="admin-libraries__hint-text">
            Use each top-level folder name as the series title to improve metadata matching.
          </span>
        </div>
        <div v-if="AUTO_COLLECTIONS_LIBRARY_TYPES.has(type)" class="admin-libraries__field">
          <Switch
            :model-value="autoCollections"
            label="Automatically generate collections from TMDB box sets"
            @update:model-value="setAutoCollections"
          />
          <span class="admin-libraries__hint-text">
            When on, items that match a TMDB box set (e.g. a trilogy) are grouped into a collection
            during scanning. Turn it off to skip collection generation for this library.
          </span>
        </div>
        <div class="admin-libraries__field">
          <span class="admin-libraries__label">Metadata source priority</span>
          <p class="admin-libraries__hint-text">
            The order metadata sources are tried for this library. The first source with a value for a
            field wins. Leave as the default to use the server-wide order, or reorder / remove sources
            to override it just for this library.
          </p>
          <SourcePriorityEditor
            :model-value="visiblePriorityOrder"
            :available="visibleSources"
            :label="`${type} sources`"
            @update:model-value="setPriorityOrder"
          />
        </div>
        <div v-if="imageCatalog.length" class="admin-libraries__field">
          <span class="admin-libraries__label">Artwork types</span>
          <p class="admin-libraries__hint-text">
            Which artwork types this library downloads and stores during scan and metadata
            matching. Unchecked types are skipped. Leave as-is to use the defaults.
          </p>
          <ul class="admin-libraries__imagetypes" role="group" aria-label="Artwork types">
            <li
              v-for="opt in imageCatalog"
              :key="opt.type"
              class="admin-libraries__imagetype"
            >
              <label class="admin-libraries__checkbox">
                <input
                  type="checkbox"
                  class="admin-libraries__checkbox-input"
                  :checked="imageEnabled[opt.type] ?? false"
                  :aria-label="opt.label"
                  @change="setImageType(opt.type, ($event.target as HTMLInputElement).checked)"
                />
                <span class="admin-libraries__checkbox-text">
                  <span class="admin-libraries__checkbox-label">{{ opt.label }}</span>
                  <span
                    v-if="opt.providers.length"
                    class="admin-libraries__checkbox-providers"
                  >
                    {{ opt.providers.join(', ') }}
                  </span>
                </span>
              </label>
            </li>
          </ul>
        </div>
      </form>
      <template #footer>
        <Button variant="ghost" size="sm" @click="closeForm">Cancel</Button>
        <Button variant="solid" size="sm" :loading="submitting" @click="submitForm">
          {{ editing ? 'Save' : 'Create' }}
        </Button>
      </template>
    </Modal>

    <!-- Delete confirm modal -->
    <Modal
      :model-value="deleting !== null"
      title="Delete library"
      size="sm"
      @update:model-value="deleting = null"
    >
      <p>
        Delete library <strong>{{ deleting?.name }}</strong> <template v-if="deletingItemCount !== null">and all {{ deletingItemCount?.toLocaleString() }} of its items</template><template v-else>and every item it contains</template> — including all watch progress, list entries and ratings? This cannot be undone.
      </p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="deleting = null">Cancel</Button>
        <Button variant="danger" size="sm" :loading="deleteConfirming" @click="confirmDelete">Delete</Button>
      </template>
    </Modal>

    <!-- Destructive-op confirm modal (clear metadata / clear artwork / delete all items) -->
    <Modal
      :model-value="confirmOp !== null"
      :title="confirmCopy?.title ?? ''"
      size="sm"
      @update:model-value="confirmOp = null"
    >
      <p>{{ confirmMessage }}</p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="confirmOp = null">Cancel</Button>
        <Button
          :variant="confirmCopy?.danger ? 'danger' : 'solid'"
          size="sm"
          @click="runConfirmedOp"
        >
          {{ confirmCopy?.confirmLabel ?? 'Confirm' }}
        </Button>
      </template>
    </Modal>

    <!-- Scan history modal -->
    <Modal v-model="historyModalOpen" :title="historyTitle" size="lg">
      <div v-if="historyLoading" class="admin-libraries__skel"><Skeleton variant="text" :lines="4" /></div>
      <EmptyState v-else-if="history.length === 0" icon="list" title="No scans yet" />
      <table v-else class="admin-libraries__table" aria-label="Scan history">
        <thead>
          <tr>
            <th scope="col">Type</th>
            <th scope="col">Status</th>
            <th scope="col">Failed</th>
            <th scope="col">Queued</th>
            <th scope="col">Completed</th>
            <th scope="col">Error</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="job in history" :key="job.id">
            <td :data-testid="`history-type-${job.id}`">{{ scanTypeLabel(job.type) }}</td>
            <td><Badge :tone="statusTone(job)">{{ statusLabel(job) }}</Badge></td>
            <td :data-testid="`history-failed-${job.id}`">
              <Badge v-if="failedLabel(job)" tone="warning">{{ failedLabel(job) }}</Badge>
              <template v-else>—</template>
            </td>
            <td class="admin-libraries__date">{{ job.queued_at ?? '' }}</td>
            <td class="admin-libraries__date">{{ job.completed_at ?? '' }}</td>
            <td>{{ job.error ?? '' }}</td>
          </tr>
        </tbody>
      </table>
      <template #footer>
        <Button variant="solid" size="sm" @click="closeHistory">Close</Button>
      </template>
    </Modal>
  </section>
</template>

<style scoped>
.admin-libraries {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-6);
}
.admin-libraries__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-3);
}
.admin-libraries__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.admin-libraries__skel {
  padding-block: var(--space-2);
}

/* Operations help disclosure */
.admin-libraries__help {
  margin-block: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--surface-2, var(--surface));
}
.admin-libraries__help-summary {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text);
  cursor: pointer;
  list-style: revert;
}
.admin-libraries__help-summary:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
  border-radius: var(--radius-sm);
}
.admin-libraries__help[open] .admin-libraries__help-summary {
  margin-bottom: var(--space-3);
}
.admin-libraries__help-list {
  display: grid;
  grid-template-columns: minmax(140px, max-content) 1fr;
  gap: var(--space-2) var(--space-4);
  margin: 0;
}
.admin-libraries__help-list dt {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text);
}
.admin-libraries__help-list dd {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text-muted);
  line-height: var(--leading-normal, 1.5);
}
.admin-libraries__help-danger {
  color: var(--red-400, #f87171) !important;
}
@media (max-width: 640px) {
  .admin-libraries__help-list {
    grid-template-columns: 1fr;
    gap: var(--space-1) 0;
  }
  .admin-libraries__help-list dd {
    margin-bottom: var(--space-2);
  }
}
.admin-libraries__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.admin-libraries__table th {
  text-align: start;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.admin-libraries__table td {
  padding: var(--space-2) var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.admin-libraries__date {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.admin-libraries__status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}
/*
 * S-ui-admin-09 (phlix-ui-admin-016) — a degraded status must not read as a
 * frozen lie: while the poll failure ladder holds (or after its sticky stop)
 * the last known job stays rendered but the whole status cell dims. Class-only
 * affordance + the template's `data-stale` hook — no new user-facing copy.
 */
.admin-libraries__status--stale {
  opacity: 0.6;
}
.admin-libraries__error {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
/*
 * S129 — the lost-files warning. `inline-flex` so it sits on the status row's
 * baseline next to the state Badge; it never wraps to its own line and pushes
 * the Actions column, which is why the row keeps its height.
 */
.admin-libraries__failed {
  display: inline-flex;
  align-items: center;
}
.admin-libraries__progress {
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  min-width: 160px;
}
.admin-libraries__progress-bar {
  display: block;
  width: 100%;
  height: 6px;
  border-radius: var(--radius-pill, 999px);
  background: var(--surface-subtle, rgba(127, 127, 127, 0.18));
  overflow: hidden;
}
.admin-libraries__progress-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transition: width var(--dur-base, 240ms) var(--ease-out, ease);
}
.admin-libraries__progress-meta {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  font-variant-numeric: tabular-nums;
}
.admin-libraries__progress-file {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .admin-libraries__progress-fill {
    transition: none;
  }
}
.admin-libraries__actions-col {
  width: 1%;
  /* Reserve enough width for the inline actions so they never wrap to a second row. */
  min-width: 300px;
}
.admin-libraries__actions {
  display: flex;
  /* Keep the inline actions on a single row; if content still overflows the
     reserved width, scroll horizontally instead of wrapping to a second row. */
  flex-wrap: nowrap;
  overflow-x: auto;
  gap: var(--space-1);
  min-width: 300px;
}

/* Form */
.admin-libraries__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.admin-libraries__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.admin-libraries__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-libraries__hint-text {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.admin-libraries__imagetypes {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-2);
}
.admin-libraries__imagetype {
  min-width: 0;
}
.admin-libraries__checkbox {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  cursor: pointer;
}
.admin-libraries__checkbox-input {
  margin-top: 3px;
  width: 16px;
  height: 16px;
  flex: none;
  accent-color: var(--accent);
  cursor: pointer;
}
.admin-libraries__checkbox-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.admin-libraries__checkbox-label {
  font-size: var(--text-sm);
  color: var(--text);
}
.admin-libraries__checkbox-providers {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.admin-libraries__input,
.admin-libraries__textarea {
  width: 100%;
  padding: var(--space-2) var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
}
.admin-libraries__input {
  height: var(--control-h);
}
.admin-libraries__textarea {
  resize: vertical;
  font-family: var(--font-mono, monospace);
}
.admin-libraries__input:focus-visible,
.admin-libraries__textarea:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.admin-libraries__input::placeholder,
.admin-libraries__textarea::placeholder {
  color: var(--text-subtle);
}
@media (prefers-reduced-motion: reduce) {
  .admin-libraries__input,
  .admin-libraries__textarea {
    transition: none;
  }
}
</style>
