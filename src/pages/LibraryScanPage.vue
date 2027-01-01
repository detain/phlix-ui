<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * LibraryScanPage (R5.2a) — the standalone, scan-only library surface the server
 * app mounts. The admin `LibrariesPage` supersedes it for full CRUD + history +
 * match-metadata; this page stays a lighter surface that just lists libraries and
 * triggers a scan / rescan, re-skinned onto the Nocturne tokens + `@phlix/ui`
 * primitives.
 *
 * Data flows are UNCHANGED from the pre-redo page (presentation-only re-skin):
 *   - GET  /api/v1/libraries                      → { libraries }
 *   - GET  /api/v1/libraries/:id/scan-status      → { job }
 *   - POST /api/v1/libraries/:id/scan
 *   - POST /api/v1/libraries/:id/rescan
 * Status is loaded once per library on mount and re-fetched after a scan/rescan —
 * there is no interval polling (that lives on the admin `LibrariesPage`). After
 * `STATUS_UNAVAILABLE_AFTER` consecutive failed status refreshes for a library the
 * badge switches to a 'Status unavailable' warning that keeps the last-known job
 * timestamp visible, so a silently dead poll never pins a stale 'Running/idle'
 * reading (phlix-ui-pages-018).
 *
 * `client` is an injectable test seam; it defaults to the shared `api` singleton
 * so production behavior is identical.
 *
 * phlix-ui__pages::S-pages-028 (ui-pages-035): the failed-scan cell no longer
 * prints `library_scan_jobs.error`. That string is SERVER text — the same
 * untrusted class `utils/wireErrors.ts` exists to drop — and it can carry stack
 * paths or SQL-ish prose from the hub relay. A member now reads the localized
 * 'Scan failed' hint; the raw text survives only inside an admin-only
 * disclosure, so the operator keeps the diagnostic without the member getting
 * the wire.
 */
import { inject, ref, onMounted } from 'vue';
import type { PhlixAppConfig } from '../app/types';

import { api, ApiClient } from '../api/client';
import { useToastStore } from '../stores/useToastStore';
import { PHLIX_AUTH_INJECTION_KEY, GUEST_AUTH, type AuthInjectView } from '../stores/useAuthStore';
import { wireErrorLine } from '../utils/wireErrors';
import { useMessages } from '../composables/useMessages';
import type { MessageKey } from '../i18n/messages';
import Badge from '../components/ui/Badge.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';

interface Library {
  id: string;
  name: string;
  type: string;
  /**
   * Absolute filesystem roots — server topology. Server L-4 (phlix-server
   * b3aece4e) STRIPS this key from `/api/v1/libraries` for non-admin callers,
   * so it is OPTIONAL on the wire: every read must use `?.`.
   */
  paths?: string[];
  item_count?: number;
  last_scan_at?: string;
  created_at: string;
}

interface ScanStatus {
  id: string;
  library_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  queued_at: string;
  started_at?: string;
  completed_at?: string;
  error?: string;
}

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const props = defineProps<{
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

const http: Pick<ApiClient, 'get' | 'post'> = props.client ?? api;
const toasts = useToastStore();
const { t } = useMessages();

/**
 * The admin-only raw-error disclosure below reads the session's admin flag
 * through the ui-design-034 (S-design-026) dual-read seam — typed key first,
 * legacy `'auth'` string as the harness/host fallback, `GUEST_AUTH` as the
 * shared no-session default. Zero casts, and a page mounted with no auth at
 * all takes the member posture (no disclosure), which is the safe direction
 * for a wire-text gate.
 */
const injectedAuth = inject(PHLIX_AUTH_INJECTION_KEY);
const auth: AuthInjectView = injectedAuth ?? inject('auth', GUEST_AUTH);

const libraries = ref<Library[]>([]);
const scanStatuses = ref<Record<string, ScanStatus>>({});
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const LIBRARY_SCAN_LOAD_ERROR = "Couldn’t load libraries";
const error = ref<string | null>(null);

/**
 * phlix-ui-pages-018(a): local per-library in-flight gate. The server's
 * last-known scan status alone left a window between a click and the awaited
 * status refetch during which a second click POSTed again. `triggering` is
 * consulted by the same `isBusy` that decides the buttons' `disabled`, and
 * cleared in each trigger's `finally`.
 */
const triggering = ref(new Set<string>());

/** phlix-ui-pages-018(b): consecutive scan-status poll failures per library. */
const pollFailures = ref<Record<string, number>>({});

/** Failures tolerated before the stale label is swapped for 'Status unavailable'. */
const STATUS_UNAVAILABLE_AFTER = 3;

function statusUnavailable(libraryId: string): boolean {
  return (pollFailures.value[libraryId] ?? 0) >= STATUS_UNAVAILABLE_AFTER;
}

async function loadLibraries(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    const data = await http.get<{ libraries: Library[] }>('/api/v1/libraries');
    libraries.value = data.libraries || [];
    for (const lib of libraries.value) {
      void loadScanStatus(lib.id);
    }
  } catch (e) {
    error.value = wireErrorLine(e, LIBRARY_SCAN_LOAD_ERROR, config?.locale);
    toasts.error(error.value);
  } finally {
    loading.value = false;
  }
}

async function loadScanStatus(libraryId: string): Promise<void> {
  try {
    // The live server returns the job under `scan_status` (LibraryController), while
    // the legacy/admin shape used `job`. Accept BOTH wire keys — the project's
    // SPA-layer contract-drift convention — so the status badge actually renders in
    // production instead of silently staying "Idle".
    const status = await http.get<{ scan_status?: ScanStatus | null; job?: ScanStatus | null }>(
      `/api/v1/libraries/${libraryId}/scan-status`,
    );
    const jobStatus = status.scan_status ?? status.job ?? null;
    if (jobStatus) {
      scanStatuses.value = { ...scanStatuses.value, [libraryId]: jobStatus };
    }
    const failures = { ...pollFailures.value };
    delete failures[libraryId];
    pollFailures.value = failures;
  } catch {
    // A failed status poll leaves the library at its last-known (or idle) state,
    // but counts toward the staleness signal: after STATUS_UNAVAILABLE_AFTER
    // CONSECUTIVE failures the row labels itself 'Status unavailable' instead of
    // pinning a server truth it can no longer verify.
    pollFailures.value = {
      ...pollFailures.value,
      [libraryId]: (pollFailures.value[libraryId] ?? 0) + 1,
    };
  }
}

async function triggerScan(libraryId: string): Promise<void> {
  // The buttons already disable from isBusy(); this guard covers event bypass
  // and same-tick double activation — the POST must fire exactly once per click.
  if (triggering.value.has(libraryId)) return;
  triggering.value.add(libraryId);
  try {
    await http.post(`/api/v1/libraries/${libraryId}/scan`);
    toasts.success('Scan queued.');
    await loadScanStatus(libraryId);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t trigger scan.', config?.locale));
  } finally {
    triggering.value.delete(libraryId);
  }
}

async function triggerRescan(libraryId: string): Promise<void> {
  if (triggering.value.has(libraryId)) return;
  triggering.value.add(libraryId);
  try {
    await http.post(`/api/v1/libraries/${libraryId}/rescan`);
    toasts.success('Rescan queued.');
    await loadScanStatus(libraryId);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t trigger rescan.', config?.locale));
  } finally {
    triggering.value.delete(libraryId);
  }
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'Never';
  return new Date(dateStr).toLocaleString();
}

/** True while a library has a scan in flight (Scan/Rescan disabled). */
function isBusy(libraryId: string): boolean {
  if (triggering.value.has(libraryId)) return true;
  // A stale signal must not lock the controls behind a dead status endpoint:
  // once the row admits it cannot verify state, only the local gate disables.
  if (statusUnavailable(libraryId)) return false;
  return busyFromStatus(scanStatuses.value[libraryId]);
}

function busyFromStatus(status: ScanStatus | undefined): boolean {
  return status?.status === 'running' || status?.status === 'queued';
}

/**
 * phlix-ui__pages::S-pages-027 (ui-pages-034): wire enums never reach the
 * member DOM as raw values. One label map per enum, every arm wired through
 * t() — the MyServersPage `statusLabel` idiom (VALUES census + guard +
 * `satisfies`-keyed table), with the catalog as the label source so the
 * copy localizes. An off-vocabulary wire string keeps the raw echo (the
 * reference idiom's posture): inventing a label for a value the server
 * never documents would LIE about state; the echo is the honest unknown.
 */

/** The `library_scan_jobs.type` job-status vocabulary the badge labels. */
const SCAN_STATUS_LABEL_KEYS = {
  queued: 'library.scanQueued',
  running: 'library.scanRunning',
  completed: 'library.scanCompleted',
  failed: 'library.scanFailed',
} satisfies Record<ScanStatus['status'], MessageKey>;

/**
 * The nine-member `libraries.type` ENUM minus the server-only arms: the
 * seven kinds `@phlix/ui` itself offers (api/admin/libraries LIBRARY_TYPES —
 * same vocabulary, restated as VALUES here so this page's table cannot drift
 * from the wire without a typecheck). Declared as VALUES so the guard and
 * the label table cannot drift apart.
 */
const LIBRARY_TYPE_VALUES = ['movie', 'series', 'music', 'photo', 'video', 'book', 'audiobook'] as const;
type LibraryTypeValue = (typeof LIBRARY_TYPE_VALUES)[number];

function isLibraryType(type: string): type is LibraryTypeValue {
  return LIBRARY_TYPE_VALUES.some((known) => known === type);
}

const LIBRARY_TYPE_LABEL_KEYS = {
  movie: 'library.typeMovie',
  series: 'library.typeSeries',
  music: 'library.typeMusic',
  photo: 'library.typePhoto',
  video: 'library.typeVideo',
  book: 'library.typeBook',
  audiobook: 'library.typeAudiobook',
} satisfies Record<LibraryTypeValue, MessageKey>;

/** Human-readable label for a library kind. Unknown wire values echo raw. */
function typeLabel(type: string): string {
  return isLibraryType(type) ? t(LIBRARY_TYPE_LABEL_KEYS[type]) : type;
}

/** Human-readable label for a scan-job status. */
function statusLabel(libraryId: string): string {
  if (statusUnavailable(libraryId)) return t('library.scanStatusUnavailable');
  const status = scanStatuses.value[libraryId];
  if (!status) return t('library.scanIdle');
  return Object.hasOwn(SCAN_STATUS_LABEL_KEYS, status.status)
    ? t(SCAN_STATUS_LABEL_KEYS[status.status])
    : status.status;
}

/** Timestamp of the last successfully-read job, for the stale-label sub-line. */
function lastKnownTimestamp(libraryId: string): string | null {
  const status = scanStatuses.value[libraryId];
  const stamp = status?.completed_at || status?.started_at || status?.queued_at;
  return stamp ? formatDate(stamp) : null;
}

/** Badge tone for a scan-job status. */
function statusTone(libraryId: string): 'neutral' | 'info' | 'success' | 'warning' | 'error' {
  if (statusUnavailable(libraryId)) return 'warning';
  const status = scanStatuses.value[libraryId];
  if (!status) return 'neutral';
  switch (status.status) {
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

onMounted(loadLibraries);
</script>

<template>
  <section class="library-scan" aria-labelledby="library-scan-heading">
    <header class="library-scan__head">
      <h1 id="library-scan-heading" class="library-scan__title">Library scanner</h1>
      <p class="library-scan__subtitle">Scan your media libraries to discover new content.</p>
    </header>

    <div v-if="loading" class="library-scan__skel"><Skeleton variant="text" :lines="6" /></div>

    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="LIBRARY_SCAN_LOAD_ERROR"
      :description="error && error !== LIBRARY_SCAN_LOAD_ERROR ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadLibraries">Retry</Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="libraries.length === 0"
      icon="film"
      title="No libraries configured"
      description="Add a library to get started."
    />

    <div v-else class="library-scan__table-wrap">
      <table class="library-scan__table" aria-label="Libraries">
        <thead>
          <tr>
            <th scope="col">Library</th>
            <th scope="col">Type</th>
            <th scope="col">Items</th>
            <th scope="col">Last scan</th>
            <th scope="col">Status</th>
            <th scope="col" class="library-scan__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="library in libraries" :key="library.id">
            <td>
              <div class="library-scan__name">{{ library.name }}</div>
              <div v-if="library.paths?.length" class="library-scan__paths">
                {{ library.paths?.join(', ') }}
              </div>
            </td>
            <td :data-testid="`type-${library.id}`">{{ typeLabel(library.type) }}</td>
            <td class="library-scan__num">
              {{ library.item_count !== undefined ? library.item_count : '—' }}
            </td>
            <td class="library-scan__date">{{ formatDate(library.last_scan_at) }}</td>
            <td>
              <span class="library-scan__status" :data-testid="`status-${library.id}`">
                <Badge :tone="statusTone(library.id)">
                  {{ statusLabel(library.id) }}
                </Badge>
                <span
                  v-if="statusUnavailable(library.id) && lastKnownTimestamp(library.id)"
                  class="library-scan__last-known"
                >
                  Last known: {{ lastKnownTimestamp(library.id) }}
                </span>
                <span
                  v-if="scanStatuses[library.id]?.status === 'failed' && scanStatuses[library.id]?.error"
                  class="library-scan__error"
                  :data-testid="`scan-error-${library.id}`"
                >
                  {{ t('library.scanFailedHint') }}
                </span>
              </span>
              <!-- ui-pages-035: the server's job-error string, behind an
                   admin-only disclosure. `<details>` is the repo's collapse
                   idiom (MetadataMatchModal :268, PageHint :59); it is a BLOCK
                   element, so it sits under the status line rather than inside
                   the inline-flex span. -->
              <details
                v-if="scanStatuses[library.id]?.status === 'failed' && scanStatuses[library.id]?.error && auth.isAdmin"
                class="library-scan__error-details"
                :data-testid="`scan-error-details-${library.id}`"
              >
                <summary>{{ t('library.scanFailedDetails') }}</summary>
                <code class="library-scan__error-raw">{{ scanStatuses[library.id]?.error }}</code>
              </details>
            </td>
            <td>
              <div class="library-scan__actions">
                <Button
                  variant="solid"
                  size="sm"
                  :aria-label="`Scan ${library.name}`"
                  :disabled="isBusy(library.id)"
                  @click="triggerScan(library.id)"
                >
                  Scan
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  :aria-label="`Rescan ${library.name}`"
                  :disabled="isBusy(library.id)"
                  @click="triggerRescan(library.id)"
                >
                  Rescan
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.library-scan {
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--space-6);
}
.library-scan__head {
  margin-bottom: var(--space-6);
}
.library-scan__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-1);
}
.library-scan__subtitle {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}
.library-scan__skel {
  padding-block: var(--space-2);
}
.library-scan__table-wrap {
  overflow-x: auto;
}
.library-scan__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.library-scan__table th {
  text-align: left;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  border-bottom: 1px solid var(--border-subtle);
  white-space: nowrap;
}
.library-scan__table td {
  padding: var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.library-scan__name {
  font-weight: var(--font-semibold);
  color: var(--text);
}
.library-scan__paths {
  margin-top: var(--space-1);
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  word-break: break-all;
}
.library-scan__num,
.library-scan__date {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.library-scan__status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}
.library-scan__error {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.library-scan__error-details {
  margin-top: var(--space-1);
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.library-scan__error-raw {
  display: block;
  margin-top: var(--space-1);
  font-family: var(--font-mono, monospace);
  color: var(--text-subtle);
  word-break: break-all;
}
.library-scan__last-known {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.library-scan__actions-col {
  width: 1%;
}
.library-scan__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
