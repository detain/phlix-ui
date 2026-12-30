<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * FederationPage (R5.2c) — the hub's peer-federation page, re-skinned onto the
 * Nocturne tokens + `@phlix/ui` primitives.
 *
 * Data flows are UNCHANGED from the pre-redo page (presentation-only re-skin);
 * the three real calls (verbatim from loadPeers / connectPeer /
 * confirmRemovePeer below) are:
 *   - GET    /api/v1/me/federation/peers        → { peers }
 *   - POST   /api/v1/me/federation/peers        { url, name, public_key }
 *   - DELETE /api/v1/me/federation/peers/:id
 *
 * Bug fix carried in this re-skin: the original add-peer <input> had no v-model
 * and the form hardcoded `connectPeer('')`, so it always sent an empty url. The
 * input is now bound to `peerUrl`, so the request actually carries the typed
 * value (endpoint + payload shape unchanged).
 *
 * `client` is an injectable test seam; it defaults to the shared `api` singleton.
 */
import { ref, onMounted, inject, watch } from 'vue';
import { api, ApiClient } from '../api/client';
import { useToastStore } from '../stores/useToastStore';
import { wireErrorLine } from '../utils/wireErrors';
import { useMessages } from '../composables/useMessages';
import type { PhlixAppConfig } from '../app/types';
import Badge from '../components/ui/Badge.vue';
import Button from '../components/ui/Button.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import PageHint from '../components/ui/PageHint.vue';
import { hubPageHelp } from './hubHelpLinks';

interface FederationPeer {
  id: string;
  name: string;
  url: string;
  status: string;
  shared_libraries_count?: number;
  last_sync?: string;
}

/** Raw peer shape from the hub's `GET /api/v1/me/federation/peers` (snake_case). */
interface HubPeer {
  id?: string;
  name?: string;
  url?: string;
  status?: string;
  shared_library_count?: number;
  last_connected_at?: string | null;
  last_seen_at?: string | null;
}

const props = defineProps<{
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

const http: Pick<ApiClient, 'get' | 'post' | 'delete'> = props.client ?? api;
const toasts = useToastStore();
// Locale seam for the wire-error classifier (same idiom as BrowsePage/SearchPage).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
// S-pages-042 (ui-pages-058): the peer-removal sentence moves to the catalog as
// a {name} param key — a JS template literal locked its word order in English.
const { t } = useMessages();

const peers = ref<FederationPeer[]>([]);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const FEDERATION_LOAD_ERROR = "Couldn’t load federation peers";
const error = ref<string | null>(null);
// The hub's createPeer requires url + name + public_key (all mandatory).
const peerUrl = ref('');
const peerName = ref('');
const peerPublicKey = ref('');
const connecting = ref(false);

/**
 * S-pages-031 (ui-pages-039): the Add peer button is no longer disabled while
 * fields are empty — a native-disabled submit tells a screen-reader user that
 * the action is unavailable and nothing about WHY. The button stays enabled
 * and the missing fields are named inline on submit, wired to their input via
 * aria-invalid + aria-describedby (the ui__webux M19 channel Input ships).
 */
const peerNameError = ref<string | null>(null);
const peerUrlError = ref<string | null>(null);
const peerKeyError = ref<string | null>(null);

// A field's error clears the moment it has content again, so the inline
// message never outlives the problem it describes.
watch(peerName, (v) => { if (v.trim()) peerNameError.value = null; });
watch(peerUrl, (v) => { if (v.trim()) peerUrlError.value = null; });
watch(peerPublicKey, (v) => { if (v.trim()) peerKeyError.value = null; });

/**
 * Load the peer list. `initial` shows the full-page skeleton (mount / retry);
 * action-triggered reloads (after connect/disconnect) update the table in place
 * so the list + add-peer form don't flash out.
 */
async function loadPeers(initial = false): Promise<void> {
  if (initial) loading.value = true;
  error.value = null;
  try {
    const data = await http.get<{ peers: HubPeer[] }>('/api/v1/me/federation/peers');
    peers.value = (data.peers || []).map((p) => ({
      id: p.id ?? '',
      name: p.name ?? '',
      url: p.url ?? '',
      status: p.status ?? 'pending',
      shared_libraries_count: p.shared_library_count,
      last_sync: p.last_connected_at ?? p.last_seen_at ?? undefined,
    }));
  } catch (e) {
    // Wire-error law (review ui__webux survivor class): registered codes
    // localize through the contracts catalog, raw server text never renders.
    error.value = wireErrorLine(e, FEDERATION_LOAD_ERROR, config?.locale);
    toasts.error(error.value);
  } finally {
    if (initial) loading.value = false;
  }
}

async function connectPeer(): Promise<void> {
  const url = peerUrl.value.trim();
  const name = peerName.value.trim();
  const publicKey = peerPublicKey.value.trim();
  // The hub's createPeer requires all three fields. S-pages-031: a missing
  // field is named inline (the button is never disabled-without-a-reason),
  // and the submit is still a no-op — no POST without the required fields.
  peerNameError.value = name ? null : 'Peer name is required.';
  peerUrlError.value = url ? null : 'Peer server URL is required.';
  peerKeyError.value = publicKey ? null : 'Peer public key is required.';
  if (!url || !name || !publicKey) return;
  connecting.value = true;
  try {
    await http.post('/api/v1/me/federation/peers', { url, name, public_key: publicKey });
    toasts.success('Peer added.');
    peerUrl.value = '';
    peerName.value = '';
    peerPublicKey.value = '';
    peerNameError.value = null;
    peerUrlError.value = null;
    peerKeyError.value = null;
    await loadPeers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t add peer.', config?.locale));
  } finally {
    connecting.value = false;
  }
}

/** Remove (delete) a peer. The hub's DELETE removes the peer entirely; works for
 *  any status, not just connected. */
const removeTarget = ref<FederationPeer | null>(null);

/** R13-06: arm the shared ConfirmDialog for this peer. */
function removePeer(peer: FederationPeer): void {
  removeTarget.value = peer;
}

/**
 * Remove (delete) a peer after confirmation. The hub's DELETE removes the peer
 * entirely — the dialog copy names the cost: the link and its shares end now,
 * and rebuilding the relationship means pairing again from scratch.
 */
async function confirmRemovePeer(): Promise<void> {
  const peer = removeTarget.value;
  removeTarget.value = null;
  if (!peer) return;
  const peerId = peer.id;
  try {
    await http.delete(`/api/v1/me/federation/peers/${peerId}`);
    toasts.success('Peer removed.');
    await loadPeers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t remove peer.', config?.locale));
  }
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'Never';
  return new Date(dateStr).toLocaleString();
}

/**
 * The peer vocabulary: the hub's `federation_peers.status` ENUM
 * (`pending | connected | suspended | disconnected`; migrations/028_federation.sql).
 *
 * Declared as VALUES and keyed through `satisfies Record<PeerStatusValue, …>`
 * (phlix-ui-pages-037, ui-pages-050): the two tables must cover every arm and
 * nothing else, so a typo'd key or a new ENUM member with no row of its own
 * fails `npm run typecheck` instead of sliding into the old `default:` arm.
 */
const PEER_STATUS_VALUES = ['connected', 'disconnected', 'suspended', 'pending'] as const;
type PeerStatusValue = (typeof PEER_STATUS_VALUES)[number];
type PeerStatusTone = 'neutral' | 'success' | 'warning' | 'error';

function isPeerStatus(status: string): status is PeerStatusValue {
  return PEER_STATUS_VALUES.some((known) => known === status);
}

const PEER_STATUS_LABELS = {
  connected: 'Connected',
  disconnected: 'Disconnected',
  suspended: 'Suspended',
  pending: 'Pending',
} satisfies Record<PeerStatusValue, string>;

const PEER_STATUS_TONES = {
  connected: 'success',
  disconnected: 'error',
  suspended: 'warning',
  pending: 'warning',
} satisfies Record<PeerStatusValue, PeerStatusTone>;

/** Human-readable label for a peer status. */
function statusLabel(status: string): string {
  return isPeerStatus(status) ? PEER_STATUS_LABELS[status] : status;
}

/** Badge tone for a peer status. */
function statusTone(status: string): PeerStatusTone {
  return isPeerStatus(status) ? PEER_STATUS_TONES[status] : 'neutral';
}

onMounted(() => loadPeers(true));
</script>

<template>
  <section class="federation" aria-labelledby="federation-heading">
    <header class="federation__head">
      <div class="federation__head-row">
        <h1 id="federation-heading" class="federation__title">Federation</h1>
        <Button
          variant="ghost"
          size="sm"
          left-icon="rewind"
          :disabled="loading"
          data-testid="federation-refresh"
          @click="loadPeers(true)"
        >Refresh</Button>
      </div>
      <p class="federation__subtitle">Connect with other Phlix servers to share libraries.</p>
    </header>

    <PageHint :links="hubPageHelp.federation.links" :details="hubPageHelp.federation.details">
      Federation links whole servers together as <strong>peers</strong> so their libraries
      can be shared across the group. Adding a peer needs that server’s address and public
      key. This is an administrator feature.
    </PageHint>

    <div v-if="loading" class="federation__skel"><Skeleton variant="text" :lines="6" /></div>

    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="FEDERATION_LOAD_ERROR"
      :description="error && error !== FEDERATION_LOAD_ERROR ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadPeers(true)">Retry</Button>
      </template>
    </EmptyState>

    <div v-else class="federation__content">
      <h2 class="federation__section-title">Connected peers</h2>

      <EmptyState
        v-if="peers.length === 0"
        icon="cast"
        title="No federation peers connected"
        description="Add a peer below to start sharing libraries."
      />
      <div v-else class="federation__table-wrap">
        <table class="federation__table" aria-label="Federation peers">
          <thead>
            <tr>
              <th scope="col">Peer</th>
              <th scope="col">Shared libraries</th>
              <th scope="col">Last sync</th>
              <th scope="col">Status</th>
              <th scope="col" class="federation__actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="peer in peers" :key="peer.id">
              <td>
                <div class="federation__name">{{ peer.name }}</div>
                <div class="federation__url">{{ peer.url }}</div>
              </td>
              <td class="federation__num">
                {{ peer.shared_libraries_count !== undefined ? peer.shared_libraries_count : '—' }}
              </td>
              <td class="federation__date">{{ formatDate(peer.last_sync) }}</td>
              <td>
                <span class="federation__status" :data-testid="`status-${peer.id}`">
                  <Badge :tone="statusTone(peer.status)">{{ statusLabel(peer.status) }}</Badge>
                </span>
              </td>
              <td>
                <div class="federation__actions">
                  <Button
                    variant="ghost"
                    size="sm"
                    :aria-label="`Remove ${peer.name}`"
                    @click="removePeer(peer)"
                  >
                    Remove
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section class="federation__add" aria-labelledby="federation-add-heading">
        <h2 id="federation-add-heading" class="federation__section-title">Add peer</h2>
        <form class="federation__form" @submit.prevent="connectPeer">
          <div class="federation__field">
            <input
              v-model="peerName"
              type="text"
              dir="auto"
              class="federation__input"
              placeholder="Peer name"
              aria-label="Peer name"
              autocomplete="off"
              :aria-invalid="peerNameError ? 'true' : undefined"
              :aria-describedby="peerNameError ? 'federation-peer-name-error' : undefined"
            />
            <p
              id="federation-peer-name-error"
              class="federation__field-error"
              aria-live="polite"
            >{{ peerNameError || '' }}</p>
          </div>
          <div class="federation__field">
            <input
              v-model="peerUrl"
              type="url"
              class="federation__input"
              placeholder="https://other-server.example.com"
              aria-label="Peer server URL"
              autocomplete="off"
              :aria-invalid="peerUrlError ? 'true' : undefined"
              :aria-describedby="peerUrlError ? 'federation-peer-url-error' : undefined"
            />
            <p
              id="federation-peer-url-error"
              class="federation__field-error"
              aria-live="polite"
            >{{ peerUrlError || '' }}</p>
          </div>
          <div class="federation__field">
            <input
              v-model="peerPublicKey"
              type="text"
              class="federation__input"
              placeholder="Peer public key"
              aria-label="Peer public key"
              autocomplete="off"
              :aria-invalid="peerKeyError ? 'true' : undefined"
              :aria-describedby="peerKeyError ? 'federation-peer-key-error' : undefined"
            />
            <p
              id="federation-peer-key-error"
              class="federation__field-error"
              aria-live="polite"
            >{{ peerKeyError || '' }}</p>
          </div>
          <Button
            type="submit"
            variant="solid"
            left-icon="plus"
            :loading="connecting"
          >
            Add peer
          </Button>
        </form>
      </section>
    </div>

    <!-- R13-06: peer removal asks first and says what re-adding costs. -->
    <ConfirmDialog
      :open="removeTarget !== null"
      :message="removeTarget
        ? t('federation.removeConfirm', { name: removeTarget.name })
        : ''"
      confirm-label="Remove peer"
      danger
      @update:open="(v: boolean) => { if (!v) removeTarget = null; }"
      @confirm="confirmRemovePeer"
    />
  </section>
</template>

<style scoped>
.federation {
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--space-6);
}
.federation__head {
  margin-bottom: var(--space-6);
}
.federation__head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}
.federation__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-1);
}
.federation__subtitle {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  margin: 0;
}
.federation__section-title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-4);
}
.federation__skel {
  padding-block: var(--space-2);
}
.federation__table-wrap {
  overflow-x: auto;
}
.federation__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.federation__table th {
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
.federation__table td {
  padding: var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.federation__name {
  font-weight: var(--font-semibold);
  color: var(--text);
}
.federation__url {
  margin-top: var(--space-1);
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  word-break: break-all;
}
.federation__num,
.federation__date {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.federation__status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}
.federation__actions-col {
  width: 1%;
}
.federation__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.federation__add {
  margin-top: var(--space-8);
}
.federation__form {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
.federation__input {
  flex: 1;
  min-width: 16rem;
  width: 100%;
  box-sizing: border-box;
  height: var(--control-h);
  padding: var(--space-2) var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
}
/* S-pages-031: each add-peer input carries its inline validation message, so
   the flex item is now the field wrapper, not the bare input. */
.federation__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  flex: 1;
  min-width: 16rem;
}
.federation__field-error {
  min-height: 1em;
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.2;
  color: var(--error);
}
.federation__input[aria-invalid='true'] {
  border-color: var(--error);
}
.federation__input:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.federation__input::placeholder {
  color: var(--text-subtle);
}
@media (prefers-reduced-motion: reduce) {
  .federation__input {
    transition: none;
  }
}
</style>
