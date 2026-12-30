<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * MyServersPage (R5.2b) — the hub's connected-media-servers list, re-skinned onto
 * the Nocturne tokens + `@phlix/ui` primitives.
 *
 * Data flow:
 *   - GET /api/v1/me/servers → { servers }  (the signed-in user's own servers)
 *   - "Add server" opens a modal that POSTs a claim code to the hub
 *     (POST /api/v1/server-claims/claim) to link a media server, then refreshes.
 * The per-row "Manage" button opens that server's own web UI (its first
 * advertised hostname candidate) in a new tab; it is disabled when the server
 * has not reported a reachable URL.
 *
 * `client` is an injectable test seam; it defaults to the shared `api` singleton
 * (which now carries the session token, so the listing loads for a logged-in user).
 */
import { ref, computed, watch, inject, onMounted } from 'vue';
import type { PhlixAppConfig } from '../app/types';
import { useRouter } from 'vue-router';
import { api, ApiClient } from '../api/client';
import { claimServer, ClaimError } from '../api/claimServer';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useServerStore } from '../stores/useServerStore';
import { NetworkError } from '../api/errors';
import { wireErrorLine } from '../utils/wireErrors';
import { useOnline } from '../composables/useOnline';
import { unixToIso } from '../api/normalize';
import { safeHref } from '../utils/safeHref';
import Badge from '../components/ui/Badge.vue';
import Button from '../components/ui/Button.vue';
import Modal from '../components/ui/Modal.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import PageHint from '../components/ui/PageHint.vue';
import { hubPageHelp } from './hubHelpLinks';

interface Server {
  id: string;
  name: string;
  url: string;
  status: string;
  /** True once the server's secure relay tunnel is connected to the hub — only
   *  then can its libraries be browsed inline over the relay proxy. A server can
   *  be `status: 'online'` but not yet `relayActive` while the tunnel connects. */
  relayActive: boolean;
  owner: string;
  library_count?: number;
  last_seen?: string;
}

/** Raw item shape from the hub's `GET /api/v1/me/servers` (camelCase ServerInfoDto). */
interface HubServer {
  serverId?: string;
  serverName?: string;
  status?: string;
  /** Whether the server's relay tunnel is connected (ServerInfoDto.relayActive);
   *  absent on older hubs that don't report it → treated as not connected. */
  relayActive?: boolean;
  hostnameCandidates?: string[];
  lastSeenAt?: number | null;
  /** Library count the server last reported via heartbeat (hub `server_libraries`
   *  cache, surfaced by ServerInfoDto.libraryCount). Null/absent on older hubs. */
  libraryCount?: number | null;
}

const props = defineProps<{
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

const http: Pick<ApiClient, 'get'> = props.client ?? api;
const toasts = useToastStore();
const auth = useAuthStore();
const serverStore = useServerStore();
const router = useRouter();
// The Browse target — the SPA's `/app` Browse home. Carries the full router-base
// prefix (history base is '/'); `routerBase` defaults to '/app'.
const phlixConfig = inject<PhlixAppConfig | undefined>('phlixConfig', undefined);
const browseHome = phlixConfig?.routerBase || '/app';

const servers = ref<Server[]>([]);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const MY_SERVERS_LOAD_ERROR = "Couldn’t load servers";
const error = ref<string | null>(null);
const removing = ref<string | null>(null);

// phlix-ui-pages-019 — offline/stale-data minimum. The status badges mirror the
// LAST successful poll; while offline, or after a failed refetch, they must say
// so ("unavailable" / "since HH:MM") instead of continuing to look live.
const online = useOnline();
const lastSuccessAt = ref<number | null>(null);
const refetchFailed = ref(false);
const dataStale = computed(() => !online.value || refetchFailed.value);

function formatSince(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const staleBadgeText = computed(() =>
  online.value && lastSuccessAt.value !== null ? `since ${formatSince(lastSuccessAt.value)}` : 'unavailable',
);

const staleNote = computed(() => {
  const since = lastSuccessAt.value !== null ? ` since ${formatSince(lastSuccessAt.value)}` : '';
  return online.value
    ? `Couldn’t refresh — showing last known status${since}.`
    : `You appear to be offline — showing last known status${since}.`;
});

// "Add server" claim flow: the user pastes the claim code shown on their media
// server; we POST it to the hub (POST /api/v1/server-claims/claim) to link it.
const addOpen = ref(false);
const claimCode = ref('');
const claiming = ref(false);
const claimError = ref<string | null>(null);

function openAdd(): void {
  claimCode.value = '';
  claimError.value = null;
  addOpen.value = true;
}

async function submitClaim(): Promise<void> {
  claiming.value = true;
  claimError.value = null;
  try {
    // Same-origin: the hub serves this SPA, so a relative base resolves to it.
    await claimServer('', claimCode.value);
    addOpen.value = false;
    toasts.success('Server added.');
    await loadServers();
  } catch (e) {
    claimError.value = e instanceof ClaimError ? e.message : wireErrorLine(e, 'Couldn’t add the server.', phlixConfig?.locale);
  } finally {
    claiming.value = false;
  }
}

async function loadServers(): Promise<void> {
  // Gated on connectivity: while offline a doomed request never fires — the
  // user gets the offline line instead (phlix-ui-pages-019).
  if (!online.value) {
    const message = new NetworkError().message;
    toasts.error(message);
    if (servers.value.length === 0) {
      error.value = message;
      loading.value = false;
    }
    return;
  }
  loading.value = true;
  error.value = null;
  try {
    const data = await http.get<{ servers: HubServer[] }>('/api/v1/me/servers');
    // These are the current user's OWN servers (the hub scopes by user_id), so
    // "owner" is always them — the hub returns no owner name, so use the session.
    const ownerName = auth.user?.username || auth.user?.name || auth.user?.email || '—';
    servers.value = (data.servers || []).map((s) => ({
      id: s.serverId ?? '',
      name: s.serverName ?? '',
      // The hub has no single canonical URL — use the first hostname candidate.
      url: s.hostnameCandidates?.[0] ?? '',
      status: s.status ?? 'offline',
      relayActive: s.relayActive === true,
      owner: ownerName,
      last_seen: unixToIso(s.lastSeenAt),
      // Library count the hub caches from the server's heartbeats; undefined on
      // older hubs that don't report it → the table renders "—".
      library_count: typeof s.libraryCount === 'number' ? s.libraryCount : undefined,
    }));
    lastSuccessAt.value = Date.now();
    refetchFailed.value = false;
  } catch (e) {
    const message = wireErrorLine(e, MY_SERVERS_LOAD_ERROR, phlixConfig?.locale);
    toasts.error(message);
    if (servers.value.length > 0) {
      // Rows from the last good poll stay usable — the table keeps its data and
      // the stale badges/note label it. Blankening to the error state here would
      // throw away information the user can still act on.
      refetchFailed.value = true;
    } else {
      error.value = message;
    }
  } finally {
    loading.value = false;
  }
}

// Reconnect revalidates at once: stale rows must not resume looking live until
// a fetch actually lands (phlix-ui-pages-019).
watch(online, (up) => {
  if (up) void loadServers();
});

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'Never';
  return new Date(dateStr).toLocaleString();
}

/**
 * The statuses this page gives real badge copy (phlix-ui-pages-037,
 * ui-pages-050). Declared as VALUES so the guard and the two tables cannot drift
 * apart, and keyed through `satisfies Record<ServerStatusValue, …>` — a typo'd
 * key or a new arm of the union with no row of its own fails `npm run typecheck`
 * instead of landing on the old `default:` arm silently.
 *
 * `connecting` is the hub's relay-tunnel state, described in this page's own help
 * copy; `@phlix/contracts` `ServerStatus` carries `claiming` and `disabled`
 * besides, which this page has never labelled — those keep the raw echo below
 * (giving them copy is a copy decision, not a type one).
 */
const SERVER_STATUS_VALUES = ['online', 'offline', 'connecting'] as const;
type ServerStatusValue = (typeof SERVER_STATUS_VALUES)[number];
type ServerStatusTone = 'neutral' | 'success' | 'warning' | 'error';

function isServerStatus(status: string): status is ServerStatusValue {
  return SERVER_STATUS_VALUES.some((known) => known === status);
}

const SERVER_STATUS_LABELS = {
  online: 'Online',
  offline: 'Offline',
  connecting: 'Connecting',
} satisfies Record<ServerStatusValue, string>;

const SERVER_STATUS_TONES = {
  online: 'success',
  offline: 'error',
  connecting: 'warning',
} satisfies Record<ServerStatusValue, ServerStatusTone>;

/** Human-readable label for a server connection status. */
function statusLabel(status: string): string {
  return isServerStatus(status) ? SERVER_STATUS_LABELS[status] : status;
}

/** Badge tone for a server connection status. */
function statusTone(status: string): ServerStatusTone {
  return isServerStatus(status) ? SERVER_STATUS_TONES[status] : 'neutral';
}

/**
 * True while the server is online but its relay tunnel hasn't connected yet — a
 * transient state during which the server can't be browsed inline over the hub
 * (the relay proxy would return 503). The row shows a "Relay connecting" badge.
 */
function relayPending(server: Server): boolean {
  return server.status === 'online' && !server.relayActive;
}

/**
 * Open the media server's own web UI in a new tab. The URL is the first
 * hostname candidate the server advertised to the hub at pairing time; when the
 * server reported none (`url` is empty) the Manage button is disabled.
 */
function manageServer(server: Server): void {
  if (!server.url) return;
  // M-UI-11 [review ui__seceng MIN-1 class]: server.url is peer-advertised data.
  const safe = safeHref(server.url);
  if (!safe) return;
  window.open(safe, '_blank', 'noopener,noreferrer');
}

/**
 * Browse this server's libraries INLINE on the hub. Selecting it sets the hub's
 * "current server" (persisted) so `mediaApiBase` resolves to that server's relay
 * proxy (`/api/v1/servers/{id}/proxy`), then navigates to the Browse home where
 * the library rails load over the reverse tunnel. Only offered once the server's
 * relay tunnel is connected (`relayActive`) — the proxy needs the tunnel up, so a
 * server that is merely `status: 'online'` but not yet relay-connected (or an
 * offline one) returns 503.
 */
function browseServer(server: Server): void {
  if (!server.relayActive) return;
  // Pass the server's own public origin (its first hostname candidate) so the
  // player can stream media bytes DIRECTLY from the server with native Range,
  // keeping the bytes (and their egress cost) off the hub. Empty when the server
  // reported no reachable URL — S247: playback then direct-plays over the RELAY
  // instead (the hub routes `/media/{id}/stream` and carries Range/206), with an
  // HLS transcode over the proxy as the further fallback on a `<video>` error.
  serverStore.setCurrent(server.id, server.name, server.url);
  void router.push(browseHome);
}

/**
 * Arm the shared ConfirmDialog (R13-05); the actual
 * DELETE /api/v1/me/servers/{id} + row removal runs in `confirmRemove`.
 */
function removeServer(server: Server): void {
  removeTarget.value = server;
}

/** R13-05: the server pending removal — non-null arms the shared ConfirmDialog. */
const removeTarget = ref<Server | null>(null);

async function confirmRemove(): Promise<void> {
  const server = removeTarget.value;
  removeTarget.value = null;
  if (!server) return;
  removing.value = server.id;
  try {
    await api.delete(`/api/v1/me/servers/${server.id}`);
    servers.value = servers.value.filter((s) => s.id !== server.id);
    toasts.success(`“${server.name}” removed.`);
  } catch (e) {
    toasts.error(wireErrorLine(e, `Couldn’t remove “${server.name}”.`, phlixConfig?.locale));
  } finally {
    removing.value = null;
  }
}

onMounted(loadServers);
</script>

<template>
  <section class="my-servers" aria-labelledby="my-servers-heading">
    <header class="my-servers__head">
      <div>
        <h1 id="my-servers-heading" class="my-servers__title">My servers</h1>
        <p class="my-servers__subtitle">Manage your connected media servers.</p>
      </div>
      <Button variant="solid" size="sm" left-icon="plus" @click="openAdd">Add server</Button>
    </header>

    <PageHint :links="hubPageHelp['my-servers'].links" :details="hubPageHelp['my-servers'].details">
      The Phlix servers you have claimed to your hub account. <strong>Add server</strong>
      claims another; <strong>Browse</strong> opens a server’s library once its relay is
      active; <strong>Manage</strong> opens the server’s own admin page; <strong>Remove</strong>
      unlinks it from your account.
    </PageHint>

    <div v-if="loading" class="my-servers__skel"><Skeleton variant="text" :lines="6" /></div>

    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="MY_SERVERS_LOAD_ERROR"
      :description="error && error !== MY_SERVERS_LOAD_ERROR ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadServers">Retry</Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="servers.length === 0"
      icon="tv"
      title="No servers connected yet"
      description="Connect a media server to start streaming."
    >
      <template #actions>
        <Button variant="solid" size="sm" left-icon="plus" @click="openAdd">Add server</Button>
      </template>
    </EmptyState>

    <div v-else class="my-servers__table-wrap">
      <!-- phlix-ui-pages-019: the badges below mirror the last good poll; when
           offline or after a failed refetch, say so instead of looking live. -->
      <p v-if="dataStale" class="my-servers__stale" role="status" data-testid="servers-stale-note">
        {{ staleNote }}
        <Button variant="ghost" size="sm" left-icon="rewind" @click="loadServers">Retry</Button>
      </p>
      <table class="my-servers__table" aria-label="Connected servers">
        <thead>
          <tr>
            <th scope="col">Server</th>
            <th scope="col">Owner</th>
            <th scope="col">Libraries</th>
            <th scope="col">Last seen</th>
            <th scope="col">Status</th>
            <th scope="col" class="my-servers__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="server in servers" :key="server.id">
            <td>
              <div class="my-servers__name">{{ server.name }}</div>
              <div class="my-servers__url">{{ server.url }}</div>
            </td>
            <td>{{ server.owner }}</td>
            <td class="my-servers__num">
              {{ server.library_count !== undefined ? server.library_count : '—' }}
            </td>
            <td class="my-servers__date">{{ formatDate(server.last_seen) }}</td>
            <td>
              <span class="my-servers__status" :data-testid="`status-${server.id}`">
                <Badge v-if="dataStale" tone="neutral">{{ staleBadgeText }}</Badge>
                <template v-else>
                  <Badge :tone="statusTone(server.status)">{{ statusLabel(server.status) }}</Badge>
                  <Badge v-if="relayPending(server)" tone="warning">Relay connecting</Badge>
                </template>
              </span>
            </td>
            <td>
              <div class="my-servers__actions">
                <Button
                  variant="solid"
                  size="sm"
                  left-icon="play"
                  :disabled="!server.relayActive"
                  :title="
                    server.relayActive
                      ? `Browse ${server.name} here`
                      : relayPending(server)
                        ? `${server.name} is online but its relay tunnel isn’t connected yet — it can’t be browsed here until it reconnects.`
                        : 'This server is offline — it must be connected to browse it here'
                  "
                  :aria-label="`Browse ${server.name}`"
                  @click="browseServer(server)"
                >Browse</Button>
                <Button
                  variant="ghost"
                  size="sm"
                  :disabled="!server.url"
                  :title="server.url ? `Open ${server.url}` : 'This server has not reported a reachable URL yet'"
                  :aria-label="`Manage ${server.name}`"
                  @click="manageServer(server)"
                >Manage</Button>
                <Button
                  variant="danger"
                  size="sm"
                  :loading="removing === server.id"
                  :disabled="removing === server.id"
                  :aria-label="`Remove ${server.name}`"
                  @click="removeServer(server)"
                >Remove</Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Modal v-model="addOpen" title="Add a server">
      <form class="my-servers__add-form" @submit.prevent="submitClaim">
        <p class="my-servers__add-help">
          On your media server, open <strong>Settings → Connect to hub</strong> to get a claim code,
          then paste it here.
        </p>
        <label class="my-servers__add-label" for="claim-code">Claim code</label>
        <input
          id="claim-code"
          v-model="claimCode"
          class="my-servers__add-input"
          type="text"
          autocomplete="off"
          spellcheck="false"
          placeholder="e.g. ABCD-1234"
          :disabled="claiming"
        />
        <p v-if="claimError" class="my-servers__add-error" role="alert">{{ claimError }}</p>
      </form>
      <template #footer>
        <Button variant="ghost" size="sm" :disabled="claiming" @click="addOpen = false">Cancel</Button>
        <Button
          variant="solid"
          size="sm"
          left-icon="plus"
          :loading="claiming"
          :disabled="claiming"
          @click="submitClaim"
        >
          Add server
        </Button>
      </template>
    </Modal>

    <!-- R13-05: shared in-app confirm replacing window.confirm -->
    <ConfirmDialog
      :open="removeTarget !== null"
      :message="removeTarget
        ? `Remove “${removeTarget.name}”? This cannot be undone.`
        : ''"
      confirm-label="Remove"
      danger
      @update:open="(v: boolean) => { if (!v) removeTarget = null; }"
      @confirm="confirmRemove"
    />
  </section>
</template>

<style scoped>
.my-servers {
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--space-6);
}
.my-servers__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.my-servers__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-1);
}
.my-servers__subtitle {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}
.my-servers__skel {
  padding-block: var(--space-2);
}
.my-servers__table-wrap {
  overflow-x: auto;
}
.my-servers__stale {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
  margin: 0 0 var(--space-2);
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  background: var(--color-surface-raised, var(--color-surface));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.my-servers__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.my-servers__table th {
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
.my-servers__table td {
  padding: var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.my-servers__name {
  font-weight: var(--font-semibold);
  color: var(--text);
}
.my-servers__url {
  margin-top: var(--space-1);
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  word-break: break-all;
}
.my-servers__num,
.my-servers__date {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.my-servers__status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}
.my-servers__actions-col {
  width: 1%;
}
.my-servers__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.my-servers__add-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.my-servers__add-help {
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-subtle);
}
.my-servers__add-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.my-servers__add-input {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  font-family: var(--font-mono, monospace);
  color: var(--text);
  background: var(--surface-sunken, var(--surface));
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md, 8px);
}
.my-servers__add-input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.my-servers__add-error {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--danger, var(--text));
}
</style>
