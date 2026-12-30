<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * RequestsPage (WS-D D-HUB-2) — hub-only admin surface for the content-request
 * queue.  Allows moderators to inspect pending/available requests and approve or
 * deny them one at a time.
 *
 * Denying opens an in-app modal (phlix-ui-admin-021 — the browser's blocking
 * `window.prompt` is never invoked), and the status tab strip implements the
 * full ARIA tablist contract (phlix-ui-admin-044): roving tabindex, per-tab
 * ids, `aria-controls` on the active tab, and Arrow/Home/End navigation.
 *
 * API surface (read-only):
 *   GET  /api/v1/admin/requests?status=pending|available
 *   POST /api/v1/admin/requests/{id}/approve
 *   POST /api/v1/admin/requests/{id}/deny  { reason?: string }
 *
 * `client` is an injectable test seam; it defaults to the shared `api` singleton.
 */
import { inject, ref, onMounted } from 'vue';
import type { PhlixAppConfig } from '../../app/types';

import { api, ApiClient } from '../../api/client';
import { useToastStore } from '../../stores/useToastStore';
import { wireErrorLine } from '../../utils/wireErrors';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import Badge from '../../components/ui/Badge.vue';
import Button from '../../components/ui/Button.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import PageHint from '../../components/ui/PageHint.vue';
import Modal from '../../components/ui/Modal.vue';
import Input from '../../components/ui/Input.vue';
import { nextEnabledIndex } from '../../components/ui/listbox';
import { adminPageHelp } from './helpLinks';

/** Raw entry shape from the hub's GET /api/v1/admin/requests (snake_case). */
interface AdminRequest {
  id: string;
  user_id: string;
  type: 'movie' | 'series';
  tmdb_id: number;
  title: string;
  poster_url: string | null;
  season: number | null;
  episode: number | null;
  status: 'pending' | 'approved' | 'available' | 'rejected';
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const props = defineProps<{
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

const http: Pick<ApiClient, 'get' | 'post'> = props.client ?? api;
const toasts = useToastStore();

/** Tab definitions — drive the strip rendering and keyboard navigation. */
const TABS = [
  { id: 'pending', label: 'Pending' },
  { id: 'available', label: 'Available' },
] as const;

const requests = ref<AdminRequest[]>([]);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const REQUESTS_LOAD_ERROR = "Couldn’t load requests";
const error = ref<string | null>(null);
const activeTab = ref<'pending' | 'available'>('pending');
const processingIds = ref(new Set<string>());
const tablistEl = ref<HTMLElement | null>(null);

/**
 * phlix-ui-admin-017 — sequencing lane for the queue read. Clicking through
 * the status tabs fires one GET per tab; without sequencing, an older tab's
 * response that lands last replaces the list, so the Pending rows render
 * under the Available heading (and its rejection toasts under the newer
 * tab). Only the newest run's continuation touches state now.
 */
const requestsFetch = useSequencedFetch();

/** The request awaiting a deny decision (null = modal closed) and its draft reason. */
const denying = ref<AdminRequest | null>(null);
const denyReason = ref('');

/** Map a raw server row to our local interface (identity in this case). */
function mapRow(r: Record<string, unknown>): AdminRequest {
  return {
    id: String(r.id ?? ''),
    user_id: String(r.user_id ?? ''),
    type: (r.type === 'movie' || r.type === 'series' ? r.type : 'movie') as 'movie' | 'series',
    tmdb_id: typeof r.tmdb_id === 'number' ? r.tmdb_id : 0,
    title: String(r.title ?? ''),
    poster_url: r.poster_url === null ? null : String(r.poster_url),
    season: r.season === null ? null : typeof r.season === 'number' ? r.season : null,
    episode: r.episode === null ? null : typeof r.episode === 'number' ? r.episode : null,
    status: (r.status === 'pending' || r.status === 'approved' || r.status === 'available' || r.status === 'rejected'
      ? r.status
      : 'pending') as AdminRequest['status'],
    rejection_reason: r.rejection_reason === null ? null : String(r.rejection_reason),
    created_at: String(r.created_at ?? ''),
    updated_at: String(r.updated_at ?? ''),
  };
}

/**
 * ui-admin-056 / phlix-ui__admin::S-admin-048 — client-side newest-N cap.
 *
 * RULING (owner, RULINGS.tsv 2026-12-27 n22): the hub's
 * GET /api/v1/admin/requests accepts no limit/offset — it answers with the
 * whole status collection in oldest-first order — so true server-side
 * paging is blocked until the endpoint registers it (outside this repo).
 * Until then the client caps its parse to the newest NEWEST_CAP rows and
 * says so honestly on the page. When the server grows limit/offset, delete
 * this cap and send paging params with rendered controls instead.
 */
const NEWEST_CAP = 100;

/** Set when a queue read arrived larger than NEWEST_CAP (older rows hidden). */
const queueCapped = ref(false);
/** Rows the server actually returned for the current tab (before the cap). */
const queueTotal = ref(0);

/** Epoch ms of a raw row's created_at; an unparseable date sorts as oldest. */
function rowTime(r: Record<string, unknown>): number {
  const t = Date.parse(String(r.created_at ?? ''));
  return Number.isFinite(t) ? t : 0;
}

async function loadRequests(tab: string): Promise<void> {
  loading.value = true;
  error.value = null;
  await requestsFetch.run(
    () =>
      http.get<{ requests: Record<string, unknown>[]; count: number }>(
        '/api/v1/admin/requests',
        { status: tab },
      ),
    {
      apply: (data) => {
        const rows = data.requests || [];
        queueTotal.value = rows.length;
        queueCapped.value = rows.length > NEWEST_CAP;
        // The hub's wire order is oldest-first, so the newest rows are the
        // TAIL: sort before slicing — a plain slice(0, NEWEST_CAP) would cap
        // to the OLDEST N and hide exactly what a moderator needs to see.
        requests.value = rows
          .slice()
          .sort((a, b) => rowTime(b) - rowTime(a))
          .slice(0, NEWEST_CAP)
          .map(mapRow);
      },
      fail: (e) => {
        error.value = wireErrorLine(e, REQUESTS_LOAD_ERROR, config?.locale);
        toasts.error(error.value);
      },
      settle: () => {
        loading.value = false;
      },
    },
  );
}

async function approveRequest(id: string): Promise<void> {
  if (processingIds.value.has(id)) return;
  processingIds.value = new Set([...processingIds.value, id]);
  try {
    await http.post<{ message: string; request_id: string }>(
      `/api/v1/admin/requests/${id}/approve`,
    );
    toasts.success('Request approved.');
    await loadRequests(activeTab.value);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t approve request.', config?.locale));
  } finally {
    processingIds.value = new Set([...processingIds.value].filter((i) => i !== id));
  }
}

async function denyRequest(id: string, reason = ''): Promise<void> {
  if (processingIds.value.has(id)) return;
  processingIds.value = new Set([...processingIds.value, id]);
  try {
    const body = reason.trim() !== '' ? { reason } : {};
    await http.post<{ message: string; request_id: string }>(
      `/api/v1/admin/requests/${id}/deny`,
      body,
    );
    toasts.success('Request denied.');
    await loadRequests(activeTab.value);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t deny request.', config?.locale));
  } finally {
    processingIds.value = new Set([...processingIds.value].filter((i) => i !== id));
  }
}

/** Open the in-app deny dialog (phlix-ui-admin-021 — no window.prompt). */
function confirmDeny(req: AdminRequest): void {
  denying.value = req;
  denyReason.value = '';
}

function closeDenyModal(): void {
  denying.value = null;
  denyReason.value = '';
}

/** Modal dismiss paths (Esc / backdrop / close button) emit update:modelValue(false). */
function onDenyDismiss(open: boolean): void {
  if (!open) closeDenyModal();
}

function submitDeny(): void {
  const req = denying.value;
  if (!req) return;
  const reason = denyReason.value;
  closeDenyModal();
  void denyRequest(req.id, reason);
}

function setTab(tab: 'pending' | 'available'): void {
  activeTab.value = tab;
  void loadRequests(tab);
}

function focusTabAt(index: number): void {
  tablistEl.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
}

/**
 * Roving-tabindex keyboard navigation (phlix-ui-admin-044). Arrow keys wrap
 * within the strip, Home/End jump to the ends; per the Tabs.vue law
 * (phlix-ui-design-008) a move that lands on the already-active tab is a
 * no-op that releases the key instead of swallowing it.
 */
function onTabKeydown(event: KeyboardEvent): void {
  const current = TABS.findIndex((t) => t.id === activeTab.value);
  const options = TABS.map((t) => ({ value: t.id, label: t.label }));
  let to: number;
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      to = nextEnabledIndex(options, current, 1);
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      to = nextEnabledIndex(options, current, -1);
      break;
    case 'Home':
      to = nextEnabledIndex(options, -1, 1);
      break;
    case 'End':
      to = nextEnabledIndex(options, 0, -1);
      break;
    default:
      return;
  }
  if (to >= 0 && to !== current) {
    event.preventDefault();
    setTab(TABS[to].id);
    focusTabAt(to);
  }
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString();
}

function typeLabel(type: 'movie' | 'series'): string {
  return type === 'movie' ? 'Movie' : 'Series';
}

function typeTone(type: 'movie' | 'series'): 'neutral' | 'info' {
  return type === 'movie' ? 'neutral' : 'info';
}

onMounted(() => void loadRequests(activeTab.value));
</script>

<template>
  <section class="requests" aria-labelledby="requests-heading">
    <PageHint :links="adminPageHelp.requests.links" :details="adminPageHelp.requests.details" title="Request queue">
      Review and act on content requests from your users.
    </PageHint>

    <div
      ref="tablistEl"
      class="requests__tabs"
      role="tablist"
      aria-label="Request status filter"
      @keydown="onTabKeydown"
    >
      <button
        v-for="tab in TABS"
        :id="`requests-tab-${tab.id}`"
        :key="tab.id"
        type="button"
        role="tab"
        class="requests__tab"
        :class="{ 'requests__tab--active': activeTab === tab.id }"
        :aria-selected="activeTab === tab.id"
        :aria-controls="activeTab === tab.id ? `requests-panel-${tab.id}` : undefined"
        :tabindex="activeTab === tab.id ? 0 : -1"
        @click="setTab(tab.id)"
      >
        {{ tab.label }}
      </button>
    </div>

    <div
      :id="`requests-panel-${activeTab}`"
      class="requests__panel"
      role="tabpanel"
      :aria-labelledby="`requests-tab-${activeTab}`"
      tabindex="0"
    >
      <div v-if="loading" class="requests__skel"><Skeleton variant="text" :lines="8" /></div>

      <EmptyState
        v-else-if="error"
        icon="alert"
        :title="REQUESTS_LOAD_ERROR"
        :description="error && error !== REQUESTS_LOAD_ERROR ? error : undefined"
        role="alert">
        <template #actions>
          <Button variant="solid" size="sm" left-icon="rewind" @click="loadRequests(activeTab)">Retry</Button>
        </template>
      </EmptyState>

      <EmptyState
        v-else-if="requests.length === 0"
        icon="list"
        title="No requests"
        description="No requests found for this status."
      />

      <div v-else class="requests__content">
        <p v-if="queueCapped" class="requests__cap-note" role="status">
          Showing the newest {{ NEWEST_CAP }} of {{ queueTotal }} requests. Older
          requests are hidden until the queue endpoint supports paging.
        </p>
        <div class="requests__table-wrap">
          <table class="requests__table" aria-label="Content requests">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Type</th>
                <th scope="col">TMDB ID</th>
                <th scope="col">Submitted</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="req in requests" :key="req.id">
                <td class="requests__title-cell">
                  <span class="requests__title-text">{{ req.title }}</span>
                  <span v-if="req.type === 'series' && req.season !== null" class="requests__episode">
                    S{{ req.season }}<span v-if="req.episode !== null">E{{ req.episode }}</span>
                  </span>
                </td>
                <td>
                  <Badge :tone="typeTone(req.type)">{{ typeLabel(req.type) }}</Badge>
                </td>
                <td class="requests__tmdb">{{ req.tmdb_id }}</td>
                <td class="requests__date">{{ formatDate(req.created_at) }}</td>
                <td>
                  <Badge
                    :tone="
                      req.status === 'pending'
                        ? 'warning'
                        : req.status === 'available'
                          ? 'success'
                          : req.status === 'approved'
                            ? 'info'
                            : 'error'
                    "
                  >{{ req.status }}</Badge>
                </td>
                <td class="requests__actions">
                  <Button
                    v-if="activeTab === 'pending'"
                    variant="solid"
                    size="sm"
                    left-icon="check"
                    :loading="processingIds.has(req.id)"
                    :disabled="processingIds.has(req.id)"
                    @click="approveRequest(req.id)"
                  >
                    Approve
                  </Button>
                  <Button
                    v-if="activeTab === 'pending'"
                    variant="ghost"
                    size="sm"
                    left-icon="x"
                    :loading="processingIds.has(req.id)"
                    :disabled="processingIds.has(req.id)"
                    class="requests__deny-btn"
                    @click="confirmDeny(req)"
                  >
                    Deny
                  </Button>
                  <span v-if="activeTab === 'available'" class="requests__action-note">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <Modal
      :model-value="denying !== null"
      title="Deny request"
      size="sm"
      @update:model-value="onDenyDismiss"
    >
      <p class="requests__deny-text">
        Deny <strong>{{ denying?.title }}</strong>
        <template v-if="denying?.type === 'series' && denying?.season !== null">
          (S{{ denying?.season }}<template v-if="denying?.episode !== null">E{{ denying?.episode }}</template>)
        </template>
        ?
      </p>
      <Input
        v-model="denyReason"
        label="Rejection reason (optional)"
        placeholder="Shared with the requester"
      />
      <template #footer>
        <Button variant="ghost" size="sm" @click="closeDenyModal">Cancel</Button>
        <Button variant="danger" size="sm" @click="submitDeny">Deny</Button>
      </template>
    </Modal>
  </section>
</template>

<style scoped>
.requests {
  max-width: 100%;
  margin: 0 auto;
  padding: var(--space-6);
}
.requests__head {
  margin-bottom: var(--space-6);
}
.requests__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-1);
}
.requests__subtitle {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}
.requests__tabs {
  display: flex;
  gap: var(--space-1);
  margin-bottom: var(--space-6);
  border-bottom: 1px solid var(--border-subtle);
}
.requests__tab {
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-muted);
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: color var(--transition-fast), border-color var(--transition-fast);
  margin-bottom: -1px;
}
.requests__tab:hover {
  color: var(--text);
}
.requests__tab--active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}
.requests__panel {
  padding-top: var(--space-2);
}
/* CU-119: the tabpanel is tabindex=0, so it must keep a visible focus cue.
   Inset ring = the house :focus-visible idiom (see Tabs.vue), drawn inside so
   panel overflow never clips it. */
.requests__panel:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--accent-ring);
  border-radius: var(--radius-sm);
}
.requests__skel {
  padding-block: var(--space-2);
}
.requests__cap-note {
  margin: 0 0 var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-subtle);
}
.requests__table-wrap {
  overflow-x: auto;
}
.requests__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.requests__table th {
  text-align: start;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  border-bottom: 1px solid var(--border-subtle);
  white-space: nowrap;
}
.requests__table td {
  padding: var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.requests__title-cell {
  max-width: 20rem;
}
.requests__title-text {
  display: block;
  font-weight: var(--font-medium);
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.requests__episode {
  display: block;
  font-size: var(--text-xs);
  color: var(--text-subtle);
  margin-top: var(--space-1);
}
.requests__tmdb {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  white-space: nowrap;
}
.requests__date {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.requests__actions {
  white-space: nowrap;
}
.requests__action-note {
  color: var(--text-subtle);
  font-size: var(--text-sm);
}
.requests__deny-btn {
  margin-inline-start: var(--space-2);
  color: var(--error);
}
.requests__deny-btn:hover {
  background: var(--error-bg);
}
.requests__deny-text {
  margin: 0 0 var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-muted);
}
.requests__deny-text strong {
  color: var(--text);
}
</style>
