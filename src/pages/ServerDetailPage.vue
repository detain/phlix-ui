<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 -->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * ServerDetailPage — displays server detail dashboard with 4 sections:
 *   - Server Info
 *   - Relay session (if active)
 *   - TLS status (if FQDN exists)
 *   - Heartbeat history (collapsible table)
 *
 * Data: GET /api/v1/me/servers/{id}
 *
 * `client` is an injectable test seam; `id` is the route param.
 */
import { inject, ref, onMounted, computed, onBeforeUnmount, watch } from 'vue';
import type { PhlixAppConfig } from '../app/types';

import { api, ApiClient } from '../api/client';
import { wireErrorLine } from '../utils/wireErrors';
import { useMessages } from '../composables/useMessages';
import type { MessageKey } from '../i18n/messages';
import Badge from '../components/ui/Badge.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import PageHint from '../components/ui/PageHint.vue';
import { hubPageHelp } from './hubHelpLinks';
import { pluralCount } from '../utils/plural';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ServerInfo {
  id: string;
  server_name: string;
  version: string;
  status: string;
  last_seen_at: number;
  hostname_candidates: string[];
  relay_active: boolean;
  subdomain: string | null;
  fqdn: string | null;
}

interface RelaySession {
  id: string;
  worker_node: string;
  /**
   * HUB WIRE TRUTH (UI-M22 / M-HUB-19): ServerDetailController::unixSeconds()
   * ships this as UNIX SECONDS — int|null, never a zone-implied DATETIME
   * string. The page reads it in that form.
   */
  opened_at: number | null;
  bytes_in: number;
  bytes_out: number;
  last_frame_at: number | null;
}

interface HeartbeatEntry {
  id: string;
  version: string;
  uptime_seconds: number;
  active_sessions: number;
  active_transcodes: number;
  received_at: number;
}

interface TlsStatus {
  provisioned: boolean;
  cert_path: string;
  key_path: string;
  needs_renewal: boolean;
  expiry_days_remaining: number;
}

interface ServerDetailResponse {
  server: ServerInfo;
  relay_session: RelaySession | null;
  heartbeat_history: HeartbeatEntry[];
  tls_status: TlsStatus | null;
}

// ---------------------------------------------------------------------------
// Props & setup
// ---------------------------------------------------------------------------

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const props = defineProps<{
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
  /** Server ID from route param. */
  id: string;
}>();

const http: Pick<ApiClient, 'get'> = props.client ?? api;
const { t } = useMessages();

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

const server = ref<ServerInfo | null>(null);
const relaySession = ref<RelaySession | null>(null);
const heartbeats = ref<HeartbeatEntry[]>([]);
const tlsStatus = ref<TlsStatus | null>(null);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const SERVER_DETAIL_LOAD_ERROR = "Couldn’t load server details";
const error = ref<string | null>(null);
const heartbeatExpanded = ref(false);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Unix timestamp → human-readable datetime. */
function formatTimestamp(ts: number): string {
  return new Date(ts * 1000).toLocaleString();
}

/** Unix timestamp → relative time (e.g. "3 minutes ago"). */
function formatRelativeTime(ts: number): string {
  const diff = Math.floor(Date.now() / 1000) - ts;
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/** Bytes → human-readable (MB or KB). */
function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${Math.round(bytes / 1024 / 1024 * 100) / 100} MB`;
}

/** Uptime seconds → "Xd Xh Xm". */
function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (mins > 0 || parts.length === 0) parts.push(`${mins}m`);
  return parts.join(' ');
}

/**
 * phlix-ui__pages::S-pages-027 (ui-pages-034): `server.status` is the hub's
 * `servers.status` ENUM (`online | offline | claiming | disabled` —
 * migrations/002_servers.sql, mirrored by `@phlix/contracts` SERVER_STATUS)
 * and this badge printed the raw wire literal. The label map follows the
 * MyServersPage `statusLabel` idiom: VALUES census + guard +
 * `satisfies`-keyed table, with the copy wired through t() (servers group).
 * An off-vocabulary value keeps the raw echo — the reference idiom's honest
 * posture; inventing a label for a value the hub never documents would lie
 * about state. The WIRE VALUE is untouched: this is rendering only.
 */
const SERVER_STATUS_VALUES = ['online', 'offline', 'claiming', 'disabled'] as const;
type ServerStatusValue = (typeof SERVER_STATUS_VALUES)[number];

function isServerStatus(status: string): status is ServerStatusValue {
  return SERVER_STATUS_VALUES.some((known) => known === status);
}

const SERVER_STATUS_LABEL_KEYS = {
  online: 'servers.statusOnline',
  offline: 'servers.statusOffline',
  claiming: 'servers.statusClaiming',
  disabled: 'servers.statusDisabled',
} satisfies Record<ServerStatusValue, MessageKey>;

/** Human-readable label for a server status. Unknown wire values echo raw. */
function statusLabel(status: string): string {
  return isServerStatus(status) ? t(SERVER_STATUS_LABEL_KEYS[status]) : status;
}

/** Status tone mapping. */
function statusTone(status: string): 'success' | 'warning' | 'error' | 'neutral' {
  switch (status.toLowerCase()) {
    case 'online':
    case 'connected':
      return 'success';
    case 'offline':
    case 'disconnected':
      return 'error';
    case 'degraded':
    case 'pending':
      return 'warning';
    default:
      return 'neutral';
  }
}

// ---------------------------------------------------------------------------
// Data loading
// ---------------------------------------------------------------------------

/**
 * pages-016 — generation guard (SeasonPage / S-ui-pages-01 idiom). The consumer's
 * route (`/app/servers/:id`) reuses this component when only `:id` changes, so the
 * mount-time load was the only load that ran: server A to server B left A's relay
 * session, heartbeats and TLS state permanently on screen — and B's pane was one
 * Retry click away from showing A's data under B's URL. Every load (and unmount)
 * bumps the counter; a superseded response (success or failure) is discarded, so the
 * newest id owns the pane regardless of arrival order.
 */
let loadGen = 0;

async function loadServer(initial = false): Promise<void> {
  const gen = ++loadGen;
  if (initial) loading.value = true;
  error.value = null;
  try {
    const data = await http.get<ServerDetailResponse>(`/api/v1/me/servers/${props.id}`);
    if (gen !== loadGen) return; // superseded — the newer id owns the pane
    server.value = data.server;
    relaySession.value = data.relay_session ?? null;
    heartbeats.value = data.heartbeat_history ?? [];
    tlsStatus.value = data.tls_status ?? null;
  } catch (e) {
    if (gen !== loadGen) return; // a stale failure must not banner a newer pane
    error.value = wireErrorLine(e, SERVER_DETAIL_LOAD_ERROR, config?.locale);
  } finally {
    if (initial && gen === loadGen) loading.value = false;
  }
}

/**
 * pages-016: re-load on in-route `:id` changes. `initial: true` — the pane is being
 * re-keyed to a different server, so it re-skeletons exactly like a cold mount
 * instead of quietly swapping content with the old server still painted.
 */
watch(() => props.id, () => {
  void loadServer(true);
});

onBeforeUnmount(() => {
  loadGen += 1; // nothing in flight may paint into an unmounted shell
});

// ---------------------------------------------------------------------------
// Computed
// ---------------------------------------------------------------------------

const visibleHeartbeats = computed(() => {
  if (heartbeatExpanded.value) return heartbeats.value;
  return heartbeats.value.slice(0, 5);
});

onMounted(() => loadServer(true));
</script>

<template>
  <section class="server-detail" aria-labelledby="server-detail-heading">
    <!-- Back button -->
    <div class="server-detail__back">
      <Button variant="ghost" size="sm" left-icon="chevron-left" @click="$router.push('/app/servers')">
        Back to my servers
      </Button>
    </div>

    <PageHint :links="hubPageHelp['server-detail'].links" :details="hubPageHelp['server-detail'].details">
      One server’s status in detail: its version and reachability, the current
      <strong>relay session</strong> if a tunnel is open, TLS status, and the recent
      <strong>heartbeat history</strong> the hub uses to decide whether it is online.
    </PageHint>

    <!-- Loading skeleton -->
    <div v-if="loading" class="server-detail__skeleton">
      <div class="server-detail__skeleton-card">
        <Skeleton variant="text" :lines="4" />
      </div>
      <div class="server-detail__skeleton-card">
        <Skeleton variant="text" :lines="4" />
      </div>
      <div class="server-detail__skeleton-card">
        <Skeleton variant="text" :lines="4" />
      </div>
      <div class="server-detail__skeleton-card">
        <Skeleton variant="text" :lines="4" />
      </div>
    </div>

    <!-- Error state -->
    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="SERVER_DETAIL_LOAD_ERROR"
      :description="error && error !== SERVER_DETAIL_LOAD_ERROR ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadServer(true)">Retry</Button>
      </template>
    </EmptyState>

    <!-- Content -->
    <div v-else-if="server" class="server-detail__content">

      <!-- ================================================================
           1. Server Info Card (always shown)
           ================================================================ -->
      <article class="server-detail__card" aria-labelledby="server-info-heading">
        <header class="server-detail__card-header">
          <div class="server-detail__card-title-row">
            <h1 id="server-info-heading" class="server-detail__card-title">{{ server.server_name }}</h1>
            <div class="server-detail__badges">
              <Badge tone="neutral">{{ server.version }}</Badge>
              <Badge :tone="statusTone(server.status)">{{ statusLabel(server.status) }}</Badge>
              <span
                class="server-detail__relay-indicator"
                :class="{ 'server-detail__relay-indicator--active': server.relay_active }"
                :title="server.relay_active ? 'Relay active' : 'Relay inactive'"
              >
                <span class="server-detail__relay-dot"></span>
                Relay
              </span>
            </div>
          </div>
        </header>

        <dl class="server-detail__info-list">
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Last seen</dt>
            <dd class="server-detail__info-value">{{ formatTimestamp(server.last_seen_at) }}</dd>
          </div>
          <div v-if="server.hostname_candidates.length > 0" class="server-detail__info-row">
            <dt class="server-detail__info-label">Hostname options</dt>
            <dd class="server-detail__info-value">
              <ul class="server-detail__hostnames">
                <li v-for="host in server.hostname_candidates" :key="host">{{ host }}</li>
              </ul>
            </dd>
          </div>
          <div v-if="server.subdomain" class="server-detail__info-row">
            <dt class="server-detail__info-label">Subdomain</dt>
            <dd class="server-detail__info-value server-detail__mono">{{ server.subdomain }}</dd>
          </div>
          <div v-if="server.fqdn" class="server-detail__info-row">
            <dt class="server-detail__info-label">FQDN</dt>
            <dd class="server-detail__info-value server-detail__mono">{{ server.fqdn }}</dd>
          </div>
        </dl>
      </article>

      <!-- ================================================================
           2. Relay session Card (only if active)
           ================================================================ -->
      <article v-if="relaySession" class="server-detail__card" aria-labelledby="relay-session-heading">
        <header class="server-detail__card-header">
          <h2 id="relay-session-heading" class="server-detail__card-title">Relay session</h2>
          <Badge tone="success">Active</Badge>
        </header>

        <dl class="server-detail__info-list">
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Hub node</dt>
            <dd class="server-detail__info-value server-detail__mono">{{ relaySession.worker_node }}</dd>
          </div>
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Session opened</dt>
            <dd class="server-detail__info-value">{{ relaySession.opened_at === null ? '—' : formatRelativeTime(relaySession.opened_at) }}</dd>
          </div>
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Data in</dt>
            <dd class="server-detail__info-value">{{ formatBytes(relaySession.bytes_in) }}</dd>
          </div>
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Data out</dt>
            <dd class="server-detail__info-value">{{ formatBytes(relaySession.bytes_out) }}</dd>
          </div>
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Last frame</dt>
            <dd class="server-detail__info-value">{{ relaySession.last_frame_at === null ? '—' : formatRelativeTime(relaySession.last_frame_at) }}</dd>
          </div>
        </dl>
      </article>

      <!-- No relay session message -->
      <article v-else class="server-detail__card server-detail__card--muted" aria-labelledby="relay-session-heading">
        <header class="server-detail__card-header">
          <h2 id="relay-session-heading" class="server-detail__card-title">Relay session</h2>
        </header>
        <p class="server-detail__empty-message">No active relay session.</p>
      </article>

      <!-- ================================================================
           3. TLS status Card (only if TLS provisioned and FQDN exists)
           ================================================================ -->
      <article
        v-if="tlsStatus && server.fqdn"
        class="server-detail__card"
        aria-labelledby="tls-status-heading"
      >
        <header class="server-detail__card-header">
          <h2 id="tls-status-heading" class="server-detail__card-title">TLS status</h2>
          <div class="server-detail__badges">
            <Badge :tone="tlsStatus.provisioned ? 'success' : 'error'">
              {{ tlsStatus.provisioned ? 'Provisioned' : 'Not provisioned' }}
            </Badge>
            <Badge v-if="tlsStatus.needs_renewal" tone="error">Needs renewal</Badge>
          </div>
        </header>

        <dl class="server-detail__info-list">
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Domain</dt>
            <!-- server.fqdn is the wire's domain field (the card is gated on
                 it); tls_status carries no fqdn key (FIX-XHUB2 m4). -->
            <dd class="server-detail__info-value server-detail__mono">{{ server.fqdn }}</dd>
          </div>
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Expiry</dt>
            <dd class="server-detail__info-value">
              <span :class="{ 'server-detail__expired': tlsStatus.expiry_days_remaining <= 0 }">
                {{ tlsStatus.expiry_days_remaining > 0
                  ? `${pluralCount(tlsStatus.expiry_days_remaining, 'day', 'days')} remaining`
                  : 'Expired!' }}
              </span>
            </dd>
          </div>
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Certificate</dt>
            <dd class="server-detail__info-value server-detail__mono server-detail__path">{{ tlsStatus.cert_path }}</dd>
          </div>
          <div class="server-detail__info-row">
            <dt class="server-detail__info-label">Key</dt>
            <dd class="server-detail__info-value server-detail__mono server-detail__path">{{ tlsStatus.key_path }}</dd>
          </div>
        </dl>
      </article>

      <!-- ================================================================
           4. Heartbeat history Card
           ================================================================ -->
      <article class="server-detail__card" aria-labelledby="heartbeat-heading">
        <header class="server-detail__card-header">
          <div class="server-detail__card-title-row">
            <h2 id="heartbeat-heading" class="server-detail__card-title">Heartbeat history</h2>
            <Button
              v-if="heartbeats.length > 5"
              variant="ghost"
              size="sm"
              @click="heartbeatExpanded = !heartbeatExpanded"
            >
              {{ heartbeatExpanded ? 'Show less' : `Show all (${heartbeats.length})` }}
            </Button>
          </div>
        </header>

        <div v-if="heartbeats.length === 0" class="server-detail__empty-message">
          No heartbeat history available.
        </div>

        <div v-else class="server-detail__table-wrap">
          <table class="server-detail__table" aria-label="Heartbeat history">
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Version</th>
                <th scope="col">Uptime</th>
                <th scope="col">Sessions</th>
                <th scope="col">Transcodes</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="hb in visibleHeartbeats" :key="hb.id">
                <td class="server-detail__date">{{ formatTimestamp(hb.received_at) }}</td>
                <td><Badge tone="neutral">{{ hb.version }}</Badge></td>
                <td class="server-detail__uptime">{{ formatUptime(hb.uptime_seconds) }}</td>
                <td class="server-detail__num">{{ hb.active_sessions }}</td>
                <td class="server-detail__num">{{ hb.active_transcodes }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

    </div>
  </section>
</template>

<style scoped>
.server-detail {
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--space-6);
}

.server-detail__back {
  margin-bottom: var(--space-4);
}

/* Skeleton */
.server-detail__skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.server-detail__skeleton-card {
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

/* Content layout */
.server-detail__content {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* Card */
.server-detail__card {
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

.server-detail__card--muted {
  opacity: 0.7;
}

.server-detail__card-header {
  margin-bottom: var(--space-4);
}

.server-detail__card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.server-detail__card-title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0;
}

.server-detail__badges {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

/* Relay indicator */
.server-detail__relay-indicator {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--text-subtle);
}

.server-detail__relay-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text-subtle);
  transition: background var(--dur-fast) var(--ease-out);
}

.server-detail__relay-indicator--active .server-detail__relay-dot {
  background: var(--green-11);
  box-shadow: 0 0 0 2px var(--green-5);
}

/* Info list */
.server-detail__info-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
}

.server-detail__info-row {
  display: grid;
  grid-template-columns: 12rem 1fr;
  gap: var(--space-4);
  align-items: baseline;
}

.server-detail__info-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  flex-shrink: 0;
}

.server-detail__info-value {
  font-size: var(--text-sm);
  color: var(--text-muted);
  word-break: break-word;
}

.server-detail__mono {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
}

.server-detail__path {
  color: var(--text-subtle);
  word-break: break-all;
}

.server-detail__hostnames {
  list-style: disc;
  margin: 0;
  padding-left: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.server-detail__expired {
  color: var(--red-11);
  font-weight: var(--font-semibold);
}

/* Empty message */
.server-detail__empty-message {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}

/* Table */
.server-detail__table-wrap {
  overflow-x: auto;
}

.server-detail__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.server-detail__table th {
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

.server-detail__table td {
  padding: var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}

.server-detail__table tr:last-child td {
  border-bottom: none;
}

.server-detail__date,
.server-detail__uptime,
.server-detail__num {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.server-detail__date {
  color: var(--text-subtle);
}

.server-detail__uptime {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
}

/* Responsive */
@media (max-width: 600px) {
  .server-detail__info-row {
    grid-template-columns: 1fr;
    gap: var(--space-1);
  }
}
</style>
