<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 -->

<script setup lang="ts">
/**
 * FederationSharesPage (WS-D D-HUB-6) — library share offers between federation peers.
 *
 * This is a SEPARATE page from FederationPage.vue (which handles peer management).
 * It registers at /app/federation/shares.
 *
 * Data flows:
 *   - GET  /api/v1/me/federation/library-shares/incoming  → incoming_offers
 *   - GET  /api/v1/me/federation/library-shares/outgoing  → outgoing_shares
 *   - POST .../incoming/{id}/accept                       → accept offer
 *   - POST .../incoming/{id}/reject                       → reject offer
 *   - DELETE .../outgoing/{id}                           → revoke share
 *
 * `client` is an injectable test seam; it defaults to the shared `api` singleton.
 */
import { ref, computed, onMounted, inject } from 'vue';
import { api, ApiClient } from '../api/client';
import { nextEnabledIndex } from '../components/ui/listbox';
import { useToastStore } from '../stores/useToastStore';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import { useMessages } from '../composables/useMessages';
import Badge from '../components/ui/Badge.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import PageHint from '../components/ui/PageHint.vue';
import { hubPageHelp } from './hubHelpLinks';
import { unixToIso } from '../api/normalize';
import type { IncomingOffer, OutgoingShare, HubIncomingOffer, HubOutgoingShare } from '../types/federation-share';

const props = defineProps<{
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

const http: Pick<ApiClient, 'get' | 'post' | 'delete'> = props.client ?? api;
const toasts = useToastStore();
const { t } = useMessages();
// Locale seam for the wire-error classifier (same idiom as BrowsePage/SearchPage).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);

const activeTab = ref<'incoming' | 'outgoing'>('incoming');
const incoming = ref<IncomingOffer[]>([]);
const outgoing = ref<OutgoingShare[]>([]);
const loadingIncoming = ref(false);
const loadingOutgoing = ref(false);
const errorIncoming = ref<string | null>(null);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const ERROR_OUTGOING_LOAD_ERROR = "Couldn’t load outgoing shares";
const errorOutgoing = ref<string | null>(null);
const processingIds = ref(new Set<string>());

const isProcessing = (id: string) => processingIds.value.has(id);

// Roving-tabindex keyboard model for the incoming/outgoing tablist (S-ui-pages-25,
// phlix-ui-pages-022): the widget announces role=tablist/tab, so it must behave
// like one — one tabbable tab (the active one), Arrow/Home/End move selection and
// focus together. Mirrors `ui/Tabs` / CastDevicesPage / LiveTvPage idiom; on TV
// the D-pad maps to these arrow keys (useSpatialNav's keymap).
const tablistEl = ref<HTMLElement | null>(null);
const TAB_ORDER = ['incoming', 'outgoing'] as const;

function focusTabAt(index: number): void {
  tablistEl.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
}

function onTabKeydown(e: KeyboardEvent): void {
  const opts = TAB_ORDER.map((value) => ({ value, label: value }));
  const current = TAB_ORDER.indexOf(activeTab.value);
  let to: number;
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      to = nextEnabledIndex(opts, current, 1);
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
      to = nextEnabledIndex(opts, current, -1);
      break;
    case 'Home':
      to = nextEnabledIndex(opts, -1, 1);
      break;
    case 'End':
      to = nextEnabledIndex(opts, 0, -1);
      break;
    default:
      return;
  }
  if (to >= 0 && to !== current) {
    e.preventDefault();
    activeTab.value = TAB_ORDER[to];
    focusTabAt(to);
  }
}

/**
 * Wire-status folding (phlix-ui-pages-037): `status` arrives as an unchecked
 * wire string (`HubIncomingOffer.status?: string`). Anything outside the
 * offer vocabulary is a deliberate 'pending' — actionable, warning tone —
 * instead of an unverified value typed as if it were one of three. Known
 * values pass through unchanged.
 */
function incomingStatus(status: string | undefined): IncomingOffer['status'] {
  return status === 'accepted' || status === 'rejected' ? status : 'pending';
}

/** Outgoing analog of `incomingStatus` (hub ENUM pending | active | revoked). */
function outgoingStatus(status: string | undefined): OutgoingShare['status'] {
  return status === 'active' || status === 'revoked' ? status : 'pending';
}

async function loadIncoming(): Promise<void> {
  loadingIncoming.value = true;
  errorIncoming.value = null;
  try {
    const data = await http.get<{ incoming_offers?: HubIncomingOffer[] }>(
      '/api/v1/me/federation/library-shares/incoming',
    );
    incoming.value = (data.incoming_offers || []).map((o) => ({
      id: o.id ?? '',
      peer_id: o.peer_id ?? '',
      library_id: o.library_id ?? '',
      library_name: o.library_name ?? '',
      permission: o.permission === 'readwrite' ? 'readwrite' : 'read',
      status: incomingStatus(o.status),
      offered_at: unixToIso(o.offered_at) ?? '',
      responded_at: o.responded_at ?? null,
      accepted_by: o.accepted_by ?? null,
    }));
  } catch (e) {
    // Wire-error law (review ui__webux survivor class): registered codes
    // localize through the contracts catalog, raw server text never renders.
    errorIncoming.value = wireErrorLine(e, 'Couldn’t load incoming share offers.', config?.locale);
    toasts.error(errorIncoming.value);
  } finally {
    loadingIncoming.value = false;
  }
}

async function loadOutgoing(): Promise<void> {
  loadingOutgoing.value = true;
  errorOutgoing.value = null;
  try {
    const data = await http.get<{ outgoing_shares?: HubOutgoingShare[] }>(
      '/api/v1/me/federation/library-shares/outgoing',
    );
    outgoing.value = (data.outgoing_shares || []).map((s) => ({
      id: s.id ?? '',
      library_id: s.library_id ?? '',
      library_name: s.library_name ?? '',
      peer_id: s.peer_id ?? '',
      permission: s.permission === 'readwrite' ? 'readwrite' : 'read',
      status: outgoingStatus(s.status),
      shared_at: unixToIso(s.shared_at) ?? '',
      revoked_at: s.revoked_at ?? null,
    }));
  } catch (e) {
    errorOutgoing.value = wireErrorLine(e, ERROR_OUTGOING_LOAD_ERROR, config?.locale);
    toasts.error(errorOutgoing.value);
  } finally {
    loadingOutgoing.value = false;
  }
}

async function loadAll(): Promise<void> {
  await Promise.all([loadIncoming(), loadOutgoing()]);
}

async function acceptOffer(id: string): Promise<void> {
  if (isProcessing(id)) return;
  processingIds.value.add(id);
  try {
    await http.post(`/api/v1/me/federation/library-shares/incoming/${id}/accept`);
    toasts.success('Share offer accepted.');
    await loadAll();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t accept share offer.', config?.locale));
  } finally {
    processingIds.value.delete(id);
  }
}

async function rejectOffer(id: string): Promise<void> {
  if (isProcessing(id)) return;
  processingIds.value.add(id);
  try {
    await http.post(`/api/v1/me/federation/library-shares/incoming/${id}/reject`);
    toasts.success('Share offer rejected.');
    await loadAll();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t reject share offer.', config?.locale));
  } finally {
    processingIds.value.delete(id);
  }
}

async function revokeShare(id: string): Promise<void> {
  if (isProcessing(id)) return;
  processingIds.value.add(id);
  try {
    await http.delete(`/api/v1/me/federation/library-shares/outgoing/${id}`);
    toasts.success(t('shares.revoked'));
    await loadAll();
  } catch (e) {
    toasts.error(wireErrorLine(e, t('shares.revokeFailed'), config?.locale));
  } finally {
    processingIds.value.delete(id);
  }
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString();
}

/** Badge tone for incoming offer status. */
function incomingStatusTone(status: string): 'warning' | 'success' | 'error' {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'accepted':
      return 'success';
    case 'rejected':
      return 'error';
    default:
      return 'warning';
  }
}

/**
 * Badge tone for outgoing share status.
 *
 * Statuses are the hub's `federation_library_shares.status` ENUM
 * (`pending | active | revoked`), not the incoming-offer vocabulary.
 */
function outgoingStatusTone(status: string): 'warning' | 'success' | 'neutral' {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'active':
      return 'success';
    case 'revoked':
      return 'neutral';
    default:
      return 'warning';
  }
}

/** Human-readable label for an outgoing share status. */
function outgoingStatusLabel(status: string): string {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'active':
      return 'Active';
    case 'revoked':
      return 'Revoked';
    default:
      return status;
  }
}

/** Badge tone for permission level. */
function permissionTone(permission: string): 'info' | 'success' {
  switch (permission) {
    case 'readwrite':
      return 'success';
    case 'read':
    default:
      return 'info';
  }
}

const isInitialLoad = computed(() => loadingIncoming.value && incoming.value.length === 0 && outgoing.value.length === 0);

onMounted(() => loadAll());
</script>

<template>
  <section class="fed-shares" aria-labelledby="fed-shares-heading">
    <header class="fed-shares__head">
      <h1 id="fed-shares-heading" class="fed-shares__title">Federation library shares</h1>
      <p class="fed-shares__subtitle">Manage library share offers between your federation peers.</p>
    </header>

    <PageHint :links="hubPageHelp['federation-shares'].links" :details="hubPageHelp['federation-shares'].details">
      Library shares that flow between federated servers. <strong>Incoming</strong> lists
      libraries peers have offered this server, which you can accept or reject;
      <strong>Outgoing</strong> lists libraries this server has offered. An administrator feature.
    </PageHint>

    <div ref="tablistEl" class="fed-shares__tabs" role="tablist" aria-label="Share offers" @keydown="onTabKeydown">
      <button
        id="tab-incoming"
        type="button"
        role="tab"
        class="fed-shares__tab"
        :class="{ 'is-active': activeTab === 'incoming' }"
        :aria-selected="activeTab === 'incoming'"
        aria-controls="panel-incoming"
        :tabindex="activeTab === 'incoming' ? 0 : -1"
        @click="activeTab = 'incoming'"
      >
        Incoming
        <span v-if="incoming.filter(o => o.status === 'pending').length > 0" class="fed-shares__tab-badge">
          {{ incoming.filter(o => o.status === 'pending').length }}
        </span>
      </button>
      <button
        id="tab-outgoing"
        type="button"
        role="tab"
        class="fed-shares__tab"
        :class="{ 'is-active': activeTab === 'outgoing' }"
        :aria-selected="activeTab === 'outgoing'"
        aria-controls="panel-outgoing"
        :tabindex="activeTab === 'outgoing' ? 0 : -1"
        @click="activeTab = 'outgoing'"
      >
        Outgoing
      </button>
    </div>

    <!-- INCOMING TAB -->
    <div v-show="activeTab === 'incoming'" id="panel-incoming" role="tabpanel" aria-labelledby="tab-incoming">
      <div v-if="isInitialLoad" class="fed-shares__skel"><Skeleton variant="text" :lines="6" /></div>

      <EmptyState
        v-else-if="errorIncoming"
        icon="alert"
        title="Couldn’t load incoming offers"
        :description="errorIncoming"
        role="alert">
        <template #actions>
          <Button variant="solid" size="sm" left-icon="rewind" @click="loadIncoming">Retry</Button>
        </template>
      </EmptyState>

      <EmptyState
        v-else-if="incoming.length === 0"
        icon="bookmark"
        title="No incoming library share offers"
        description="Library share offers from other federation peers will appear here."
      />

      <div v-else class="fed-shares__table-wrap">
        <table class="fed-shares__table" aria-label="Incoming library share offers">
          <thead>
            <tr>
              <th scope="col">Library</th>
              <th scope="col">Permission</th>
              <th scope="col">Status</th>
              <th scope="col">Offered</th>
              <th scope="col" class="fed-shares__actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="offer in incoming" :key="offer.id">
              <td><span class="fed-shares__library">{{ offer.library_name }}</span></td>
              <td>
                <Badge :tone="permissionTone(offer.permission)">{{ offer.permission }}</Badge>
              </td>
              <td>
                <Badge :tone="incomingStatusTone(offer.status)">{{ offer.status }}</Badge>
              </td>
              <td class="fed-shares__date">{{ formatDate(offer.offered_at) }}</td>
              <td>
                <div v-if="offer.status === 'pending'" class="fed-shares__actions">
                  <Button
                    variant="solid"
                    size="sm"
                    :aria-label="`Accept share of ${offer.library_name}`"
                    :disabled="isProcessing(offer.id)"
                    @click="acceptOffer(offer.id)"
                  >
                    Accept
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    :aria-label="`Reject share of ${offer.library_name}`"
                    :disabled="isProcessing(offer.id)"
                    @click="rejectOffer(offer.id)"
                  >
                    Reject
                  </Button>
                </div>
                <span v-else class="fed-shares__responded">
                  {{ offer.status === 'accepted' ? 'Accepted' : 'Rejected' }}
                  <span v-if="offer.responded_at"> · {{ formatDate(offer.responded_at) }}</span>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- OUTGOING TAB -->
    <div v-show="activeTab === 'outgoing'" id="panel-outgoing" role="tabpanel" aria-labelledby="tab-outgoing">
      <div v-if="isInitialLoad" class="fed-shares__skel"><Skeleton variant="text" :lines="6" /></div>

      <EmptyState
        v-else-if="errorOutgoing"
        icon="alert"
        :title="ERROR_OUTGOING_LOAD_ERROR"
        :description="errorOutgoing && errorOutgoing !== ERROR_OUTGOING_LOAD_ERROR ? errorOutgoing : undefined"
        role="alert">
        <template #actions>
          <Button variant="solid" size="sm" left-icon="rewind" @click="loadOutgoing">Retry</Button>
        </template>
      </EmptyState>

      <EmptyState
        v-else-if="outgoing.length === 0"
        icon="bookmark"
        title="No outgoing library shares"
        description="Libraries you share with federation peers will appear here."
      />

      <div v-else class="fed-shares__table-wrap">
        <table class="fed-shares__table" aria-label="Outgoing library shares">
          <thead>
            <tr>
              <th scope="col">Library</th>
              <th scope="col">Peer</th>
              <th scope="col">Permission</th>
              <th scope="col">Status</th>
              <th scope="col">Shared</th>
              <th scope="col" class="fed-shares__actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="share in outgoing" :key="share.id">
              <td><span class="fed-shares__library">{{ share.library_name }}</span></td>
              <td class="fed-shares__peer">{{ share.peer_id }}</td>
              <td>
                <Badge :tone="permissionTone(share.permission)">{{ share.permission }}</Badge>
              </td>
              <td>
                <Badge :tone="outgoingStatusTone(share.status)">
                  {{ outgoingStatusLabel(share.status) }}
                </Badge>
              </td>
              <td class="fed-shares__date">{{ formatDate(share.shared_at) }}</td>
              <td>
                <div v-if="share.status !== 'revoked'" class="fed-shares__actions">
                  <Button
                    variant="ghost"
                    size="sm"
                    :aria-label="`Revoke share of ${share.library_name}`"
                    :disabled="isProcessing(share.id)"
                    @click="revokeShare(share.id)"
                  >
                    Revoke
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<style scoped>
.fed-shares {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-6);
}
.fed-shares__head {
  margin-bottom: var(--space-6);
}
.fed-shares__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-1);
}
.fed-shares__subtitle {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}
.fed-shares__tabs {
  display: flex;
  gap: var(--space-1);
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: var(--space-6);
}
.fed-shares__tab {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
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
.fed-shares__tab:hover {
  color: var(--text);
}
.fed-shares__tab.is-active {
  color: var(--accent-text);
  border-bottom-color: var(--accent);
}
.fed-shares__tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 var(--space-1);
  font-size: var(--text-2xs);
  font-weight: var(--font-bold);
  background: var(--accent);
  color: var(--text-on-accent);
  border-radius: var(--radius-full);
}
.fed-shares__skel {
  padding-block: var(--space-2);
}
.fed-shares__table-wrap {
  overflow-x: auto;
}
.fed-shares__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.fed-shares__table th {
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
.fed-shares__table td {
  padding: var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.fed-shares__library {
  font-weight: var(--font-semibold);
  color: var(--text);
}
.fed-shares__peer {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.fed-shares__date {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.fed-shares__responded {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.fed-shares__actions-col {
  width: 1%;
}
.fed-shares__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>