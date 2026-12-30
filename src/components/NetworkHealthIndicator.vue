<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * NetworkHealthIndicator (P3B-S7) — small status badge for the app header.
 *
 * Displays a colored dot (green/yellow/red) reflecting the combined relay + hub +
 * network health status. Hover/focus shows a detailed tooltip with relay tunnel
 * state, hub heartbeat metrics, active sessions, and network latency.
 *
 * Green  = healthy:  latency < 100ms, relay connected, no heartbeat failures
 * Yellow = degraded: latency 100-500ms OR relay reconnecting OR heartbeat failures
 * Red    = offline:  not enrolled OR network reports offline OR latency > 500ms
 *
 * Polls `/api/v1/health/relay` + `/api/v1/health/network` every 30 seconds.
 * Shows a spinner while the first request is in-flight.
 *
 * S-ui-design-18: a FAILED poll now renders the honest offline/unavailable arm
 * (the stale snapshot is discarded — never a frozen green), and a change to the
 * provided `apiBase` rebinds the client via `setBaseUrl` (MediaDetail doctrine)
 * and refreshes on the new base.
 *
 * S-design-024 (ui-design-031/032/055): the widget's own state is now honest.
 * A non-admin mount renders NOTHING (it can never fetch the admin endpoint, so
 * it used to sit on a permanent spinner over a false-red badge); `loading`
 * starts false and tracks in-flight polls instead of claiming one before mount;
 * the trigger is a real `<button>` (Tab-reachable, and the Tooltip's existing
 * focusin wiring opens the panel from the keyboard; it was a
 * `span role="img"`, which no keyboard user could ever reach); the multi-line
 * telemetry body renders through Tooltip's `panel` variant instead of
 * collapsing to one nowrap line; and the `error` ref finally has a render site
 * — the failed poll's reason rides under the unavailable headline.
 *
 * (The template carries no HTML comments on purpose: a comment node inside the
 * root would land in the render output, and the honest-zero assertion below
 * pins that a non-admin mount renders exactly one `<!--v-if-->` and nothing
 * else.)
 */
import { ref, computed, onMounted, onUnmounted, inject, watch, type ComputedRef } from 'vue';
import { ApiClient } from '../api/client';
import { AdminNetworkHealthApi, type HealthSnapshot } from '../api/admin/networkHealth';
import { errMessage } from '../api/errors';
import Tooltip from './ui/Tooltip.vue';
import Icon from './Icon.vue';
import Spinner from './ui/Spinner.vue';
import { useAuthStore } from '../stores/useAuthStore';
import { useMessages } from '../composables/useMessages';

const POLL_INTERVAL_MS = 30_000;
const BACKOFF_MULTIPLIER = 2;
const MAX_BACKOFF_MS = 120_000;

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
// S-ui-design-18 (phlix-ui-design-022): the client is RETAINED (not inlined) so
// the `apiBase` watcher below can re-point it with `setBaseUrl` — same
// "new + setBaseUrl on the retained instance" doctrine as MediaDetail.vue's
// mediaScopedClient(), which keeps every existing reference valid.
const client = new ApiClient({ baseUrl: apiBase.value });
const api = new AdminNetworkHealthApi(client);

// ── State ───────────────────────────────────────────────────────────────────

const auth = useAuthStore();
const { t } = useMessages();
const health = ref<HealthSnapshot | null>(null);
// S-design-024 (ui-design-031): `true` here meant a non-admin mount — one that
// can never fetch this admin endpoint, because startPolling() returns before
// any request — sat on a permanent spinner. The flag now says what it means:
// a poll is IN FLIGHT. It starts false and is armed by startPolling()/the
// apiBase watcher, the only paths that actually issue a request.
const loading = ref(false);
const error = ref<string | null>(null);
let pollTimer: ReturnType<typeof setInterval> | undefined;
let currentIntervalMs = POLL_INTERVAL_MS;
/** The period the running `pollTimer` was armed with — so we can detect when a
 *  backoff/recovery has changed the cadence and re-arm the live interval. */
let armedIntervalMs = POLL_INTERVAL_MS;

// ── Computed health status ─────────────────────────────────────────────────

/**
 * Derive the composite health status from all three signals:
 * - network latency
 * - relay tunnel state
 * - hub heartbeat failures
 */
const status = computed<'healthy' | 'degraded' | 'offline'>(() => {
  if (health.value === null) return 'offline';
  const { relay, hub, network } = health.value;

  // Offline: not enrolled OR network reports offline OR critically high latency
  if (!hub.isEnrolled) return 'offline';
  if (network.latencyMs !== null && network.latencyMs > 500) return 'offline';
  if (network.status === 'offline') return 'offline';

  // Degraded: relay disconnected (can flap during normal reconnect cycles),
  // reconnecting, or heartbeat failures. relay.connected falling false briefly
  // is expected during tunnel re-establishment — show degraded not offline.
  if (!relay.connected) return 'degraded';
  if (relay.reconnectAttempts > 0) return 'degraded';
  if (hub.consecutiveFailures > 0) return 'degraded';

  // Healthy
  if (network.latencyMs !== null && network.latencyMs < 100) return 'healthy';
  return 'degraded'; // assume degraded if we can't determine healthy
});

/** Icon name for the current status. */
const iconName = computed(() => {
  switch (status.value) {
    case 'healthy':  return 'check';
    case 'degraded': return 'alert';
    case 'offline':  return 'error';
    default:         return 'error';
  }
});

/** Human-readable label for the status. */
const statusLabel = computed(() => {
  switch (status.value) {
    case 'healthy':  return t('network.statusHealthy');
    case 'degraded': return t('network.statusDegraded');
    case 'offline':  return t('network.statusOffline');
    default:         return t('network.statusOffline');
  }
});

// ── Tooltip content ─────────────────────────────────────────────────────────

const tooltipContent = computed(() => {
  if (health.value === null) {
    if (loading.value) return t('network.statusLoading');
    // S-design-024 (ui-design-055): `error` had NO render site anywhere — the
    // failed-poll reason was set and discarded. It now rides under the
    // unavailable headline, and the panel variant is what lets the pair
    // render as two lines instead of one collapsed sentence.
    if (error.value !== null) {
      return `${t('network.statusUnavailable')}\n${error.value}`;
    }
    return t('network.statusUnavailable');
  }
  const { relay, hub, network } = health.value;
  const lines = [
    `Relay: ${relay.connected ? (relay.active ? 'Connected' : 'Connecting…') : 'Disconnected'}`,
    `Relay Sessions: ${relay.activeSessions}`,
  ];
  if (relay.lastDisconnectTime !== null) {
    lines.push(`Last disconnect: ${formatRelativeTime(relay.lastDisconnectTime)}`);
  }
  // S257: the server has always emitted why the tunnel last failed; the mapper
  // discarded it, so this tooltip could only say "Disconnected" and never why.
  if (relay.lastConnectError !== null) {
    lines.push(`Relay error: ${relay.lastConnectError}`);
    if (relay.lastConnectErrorAt !== null) {
      lines.push(`Relay error at: ${formatRelativeTime(relay.lastConnectErrorAt)}`);
    }
  }
  lines.push('');
  lines.push(`Hub enrolled: ${hub.isEnrolled ? 'Yes' : 'No'}`);
  if (hub.lastSuccessfulHeartbeat !== null) {
    lines.push(`Last heartbeat: ${formatRelativeTime(hub.lastSuccessfulHeartbeat)}`);
  }
  if (hub.consecutiveFailures > 0) {
    lines.push(`Heartbeat failures: ${hub.consecutiveFailures}`);
  }
  lines.push('');
  // ⚠ S257: this `!== null` branch was UNREACHABLE. `NetworkHealth.latencyMs`
  // is declared `number | null`, but the mapper's `asNumber(… ?? null)` fallback
  // is `0`, so `latencyMs` was never null and the honest arm below was dead
  // code that looked covered. The mapper now returns null, which is what makes
  // this reachable — the branch was always correct, its input was not.
  if (network.latencyMs !== null) {
    lines.push(`Latency: ${network.latencyMs}ms (${network.status})`);
  } else if (network.error) {
    lines.push(`Network error: ${network.error}`);
  } else {
    lines.push('Latency: not measured yet');
  }
  if (hub.lastLatencyMs !== null) {
    lines.push(`Last hub latency: ${hub.lastLatencyMs}ms`);
  }
  lines.push(`Measured: ${formatRelativeTime(network.measuredAt)}`);
  return lines.join('\n');
});

// ── Helpers ─────────────────────────────────────────────────────────────────

function formatRelativeTime(isoDate: string): string {
  const t = new Date(isoDate).getTime();
  if (!Number.isFinite(t)) return 'never';
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

// ── Polling ─────────────────────────────────────────────────────────────────

async function fetchHealth(): Promise<void> {
  try {
    health.value = await api.getHealthSnapshot();
    error.value = null;
    currentIntervalMs = POLL_INTERVAL_MS;
  } catch (e) {
    error.value = errMessage(e, 'Failed to fetch health');
    // phlix-ui-design-021: a failed poll must NOT leave the previously fetched
    // snapshot on screen — `status` derives from `health.value`, so holding it
    // rendered a stale GREEN badge forever after the endpoint started failing
    // (and the `error` ref had no render site at all). Discard the stale
    // snapshot; the existing `health === null` arm then honestly renders the
    // offline badge + unavailable tooltip through the reused
    // network.statusOffline/statusUnavailable vocabulary.
    health.value = null;
    // Exponential backoff on repeated failure
    currentIntervalMs = Math.min(currentIntervalMs * BACKOFF_MULTIPLIER, MAX_BACKOFF_MS);
  } finally {
    loading.value = false;
    // A bare setInterval keeps its ORIGINAL period, so a widened (backoff) or
    // restored cadence would otherwise only take effect after a stop/start
    // (visibility toggle). Re-arm the running poll when the cadence changed so
    // it applies to the live poll immediately.
    if (pollTimer !== undefined && currentIntervalMs !== armedIntervalMs) {
      armPollTimer();
    }
  }
}

/** (Re)create the poll interval with the current cadence. */
function armPollTimer(): void {
  if (pollTimer !== undefined) clearInterval(pollTimer);
  armedIntervalMs = currentIntervalMs;
  pollTimer = setInterval(() => { void fetchHealth(); }, currentIntervalMs);
}

function startPolling(): void {
  if (!auth.isAdmin) return;
  // S-design-024: the spinner is armed HERE, at the point a request is
  // actually issued — not at setup, where a non-admin mount would hold it
  // forever.
  loading.value = true;
  void fetchHealth();
  armPollTimer();
}

function stopPolling(): void {
  if (pollTimer !== undefined) {
    clearInterval(pollTimer);
    pollTimer = undefined;
  }
}

function handleVisibilityChange(): void {
  if (document.hidden) {
    stopPolling();
  } else {
    // Resume polling when tab becomes visible (reset to base interval)
    currentIntervalMs = POLL_INTERVAL_MS;
    startPolling();
  }
}

// ── Rebind on apiBase change (phlix-ui-design-022) ─────────────────────────
/**
 * The provided `apiBase` can move under a hub mount (relay-proxy re-point); the
 * client constructed at setup would otherwise poll the OLD origin forever.
 * Mirror MediaDetail.vue's mediaScopedClient() doctrine — keep the instance and
 * re-point it with `setBaseUrl` so every existing reference stays valid.
 *
 * Poll-timer continuity: the live interval is RE-ARMED at the base cadence —
 * exactly one interval exists before and after the rebind (neither dropped nor
 * doubled); the snapshot measured against the previous base is discarded (it
 * describes a different server) and re-measured immediately. When polling is
 * NOT active (non-admin, or the tab hidden), only the base is re-pointed: the
 * next startPolling()/handleVisibilityChange() resume path fetches through the
 * rebound client.
 */
watch(apiBase, () => {
  client.setBaseUrl(apiBase.value);
  health.value = null;
  error.value = null;
  currentIntervalMs = POLL_INTERVAL_MS;
  if (pollTimer !== undefined) {
    loading.value = true;
    void fetchHealth();
    armPollTimer();
  }
});

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
  startPolling();
});
onUnmounted(() => {
  stopPolling();
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  }
});
</script>

<template>
  <Tooltip v-if="auth.isAdmin" :text="tooltipContent" variant="panel" placement="bottom">
    <button
      type="button"
      class="health-indicator"
      :class="`health-indicator--${status}`"
      :aria-label="statusLabel"
    >
      <Spinner v-if="loading" class="health-indicator__spinner" />
      <Icon v-else :name="iconName" class="health-indicator__icon" />
    </button>
  </Tooltip>
</template>

<style scoped>
.health-indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  /* S-design-024: this element became a <button>, so it sheds the UA
     chrome (border/padding/font inheritance) and takes the house
     :focus-visible ring idiom (Button.vue/Chip.vue: box-shadow +
     --accent-ring). State classes below still own the background. */
  padding: 0;
  border: none;
  font: inherit;
  border-radius: var(--radius-full);
  transition: background var(--dur-fast) var(--ease-out);
  cursor: pointer;
}
.health-indicator:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.health-indicator--healthy {
  background: var(--success-bg);
  color: var(--success);
}
.health-indicator--degraded {
  background: var(--warning-bg);
  color: var(--warning);
}
.health-indicator--offline {
  background: var(--error-bg);
  color: var(--error);
}
.health-indicator__spinner {
  width: 0.9em;
  height: 0.9em;
}
.health-indicator__icon {
  width: 0.9em;
  height: 0.9em;
}
</style>
