<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin DlnaServerPage (RA.9) — DLNA CDS server status & toggle, ported 1:1
 * from the deleted React `DlnaServerPage` onto the `@phlix/ui` primitives.
 * Shows the running state (Badge tone instead of the old emoji dot), the server
 * details (friendly name, UDN, port, base URL) when running, and a Start/Stop
 * button with a loading state. Errors surface as toasts; every action awaits a
 * status refetch afterward.
 *
 * ## S214 — `enabled` is INTENT, not "is it configured"
 *
 * S28 redefined the status contract: `enabled` is the persisted
 * `dlna.cds_enabled` setting (which ships **false**) and `running` is whether
 * the worker that answered has the ContentDirectory routes registered. This page
 * still read the pre-S28 meaning and rendered "DLNA server is not configured."
 * whenever `!enabled` — skipping the entire block that holds the Start/Stop
 * buttons. On a stock install that made DLNA **unstartable from its own page**;
 * the only remaining route was the generic Settings screen.
 *
 * The affordance is therefore driven by `enabled` (the intent the server will
 * accept), NOT by `running`:
 *
 *   enabled=false            -> Start Server   (`start` is accepted)
 *   enabled=true             -> Stop Server    (`start` would 409 "already enabled")
 *
 * and `reloadPending` (server-computed) surfaces the window where the setting is
 * written but no worker has reloaded yet. There is deliberately no
 * "not configured" state: the S28 payload has no field that reports one.
 */
import { ref, computed, onMounted, inject, type ComputedRef } from 'vue';
import { ApiClient } from '../../api/client';
import {
  AdminDlnaServerApi,
  type DlnaServerActionResult,
  type DlnaServerStatus,
} from '../../api/admin/dlnaServer';
import { useToastStore } from '../../stores/useToastStore';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import Button from '../../components/ui/Button.vue';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import Badge from '../../components/ui/Badge.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';

const props = defineProps<{
  /** Inject a pre-built API for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const api = new AdminDlnaServerApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);
const toasts = useToastStore();

const status = ref<DlnaServerStatus | null>(null);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const DLNA_SERVER_LOAD_ERROR = "Couldn’t load DLNA server status";
const error = ref<string | null>(null);
const acting = ref(false);

const isRunning = computed(() => status.value?.running ?? false);
const isEnabled = computed(() => status.value?.enabled ?? false);
/** Read straight off the payload — never recomputed from enabled/running here. */
const reloadPending = computed(() => status.value?.reloadPending ?? false);

async function loadStatus(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    status.value = await api.getStatus();
  } catch (e) {
    error.value = wireErrorLine(e, DLNA_SERVER_LOAD_ERROR, config?.locale);
    toasts.error(error.value);
  } finally {
    loading.value = false;
  }
}

/**
 * Report a SUCCESSFUL start/stop using the server's own wording (S214).
 *
 * The page used to toast a hard-coded "DLNA server started." and throw
 * `result.message` away. That message is the only place the server says
 * *"restart the server to apply it (automatic reload unavailable)"* — so the
 * operator was told the change had taken effect when nothing had happened yet.
 * When the server reports `reloadScheduled: false` the toast is a WARNING, not a
 * success, because the setting is persisted but inert until a restart.
 */
function announceApplied(result: DlnaServerActionResult, fallback: string): void {
  const message = result.message || fallback;
  if (result.reloadScheduled === false) {
    toasts.warning(message);
    return;
  }
  toasts.success(message);
}

async function handleStart(): Promise<void> {
  if (acting.value) return;
  acting.value = true;
  try {
    const result = await api.start();
    if (!result.success) {
      toasts.error(result.message || 'Couldn’t start DLNA server.');
      return;
    }
    announceApplied(result, 'DLNA server started.');
    await loadStatus();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t start DLNA server.', config?.locale));
  } finally {
    acting.value = false;
  }
}

async function handleStop(): Promise<void> {
  if (acting.value) return;
  acting.value = true;
  try {
    const result = await api.stop();
    if (!result.success) {
      toasts.error(result.message || 'Couldn’t stop DLNA server.');
      return;
    }
    announceApplied(result, 'DLNA server stopped.');
    await loadStatus();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t stop DLNA server.', config?.locale));
  } finally {
    acting.value = false;
  }
}

onMounted(loadStatus);
</script>

<template>
  <section class="admin-dlna" aria-labelledby="dlna-heading">
    <header class="admin-dlna__head">
      <h1 id="dlna-heading" class="admin-dlna__title">DLNA server</h1>
    </header>

    <PageHint :links="adminPageHelp.dlna.links" :details="adminPageHelp.dlna.details">
      Broadcasts your library over <strong>DLNA / UPnP</strong> so smart TVs, game consoles, and
      other players on your network can browse and play it without an app. The
      <strong>Start</strong> / <strong>Stop</strong> button turns the server on or off; the badge
      shows whether it’s running, and once it is you’ll see its friendly name, UDN, port, and base
      URL.
    </PageHint>

    <div class="admin-dlna__card" aria-live="polite">
      <div v-if="loading" class="admin-dlna__loading" aria-hidden="true">
        <Skeleton variant="text" :lines="4" />
      </div>

      <EmptyState
        v-else-if="error"
        icon="alert"
        :title="DLNA_SERVER_LOAD_ERROR"
        :description="error && error !== DLNA_SERVER_LOAD_ERROR ? error : undefined"
        role="alert">
        <template #actions>
          <Button variant="solid" size="sm" left-icon="rewind" @click="loadStatus">Retry</Button>
        </template>
      </EmptyState>

      <template v-else>
        <div class="admin-dlna__status">
          <Badge :tone="isRunning ? 'success' : 'neutral'" size="md" icon="monitor">
            {{ isRunning ? 'Running' : 'Stopped' }}
          </Badge>
          <!-- S214: the server's own reloadPending verdict — the gap between the
               persisted setting and the worker that answered this request. -->
          <Badge v-if="reloadPending" tone="warning" size="md" icon="rewind">
            {{ isEnabled ? 'Starting…' : 'Stopping…' }}
          </Badge>
        </div>

        <p v-if="reloadPending" class="admin-dlna__pending" role="status">
          The change is saved; workers are reloading to apply it. This page reports the worker that
          answered, so the badge may lag by a moment.
        </p>

        <p v-if="status?.message" class="admin-dlna__message">{{ status.message }}</p>

        <dl v-if="isRunning && status !== null" class="admin-dlna__details">
          <template v-if="status.friendlyName">
            <dt>Friendly name</dt>
            <dd>{{ status.friendlyName }}</dd>
          </template>
          <template v-if="status.serverId">
            <dt>UDN</dt>
            <dd>{{ status.serverId }}</dd>
          </template>
          <template v-if="status.port !== null">
            <dt>Port</dt>
            <dd>{{ status.port }}</dd>
          </template>
          <template v-if="status.baseUrl">
            <dt>Base URL</dt>
            <dd>{{ status.baseUrl }}</dd>
          </template>
        </dl>

        <div class="admin-dlna__actions">
          <!-- S214: gated on `isEnabled` (persisted INTENT), not `isRunning`.
               `POST /start` 409s when the setting is already true, so keying the
               Start button off `running` offered an action that could only fail
               during the reload window. -->
          <Button
            v-if="!isEnabled"
            variant="solid"
            :loading="acting"
            leftIcon="play"
            @click="handleStart"
          >
            {{ acting ? 'Starting…' : 'Start Server' }}
          </Button>
          <Button
            v-else
            variant="outline"
            :loading="acting"
            leftIcon="pause"
            @click="handleStop"
          >
            {{ acting ? 'Stopping…' : 'Stop Server' }}
          </Button>
        </div>
      </template>
    </div>

    <p class="admin-dlna__note" role="note">
      The DLNA server announces this Phlix instance on the local network as a
      UPnP MediaServer. Restart the server to apply configuration changes.
    </p>
  </section>
</template>

<style scoped>
.admin-dlna {
  max-width: 720px;
  margin: 0 auto;
  padding: var(--space-6);
}
.admin-dlna__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin-bottom: var(--space-4);
}
.admin-dlna__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--surface-1, var(--surface));
  border: 1px solid var(--border-subtle);
}
.admin-dlna__loading {
  min-height: 4rem;
}
.admin-dlna__status {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.admin-dlna__details {
  display: grid;
  grid-template-columns: max-content 1fr;
  column-gap: var(--space-6);
  row-gap: var(--space-2);
  margin: 0;
}
.admin-dlna__details dt {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-dlna__details dd {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text);
  font-family: var(--font-mono);
  word-break: break-word;
}
.admin-dlna__actions {
  display: flex;
  gap: var(--space-3);
}
.admin-dlna__pending,
.admin-dlna__message {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--text-subtle);
}
.admin-dlna__note {
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-subtle);
}
</style>
