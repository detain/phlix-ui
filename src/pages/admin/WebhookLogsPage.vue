<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin WebhookLogsPage (phlix-ui-admin-029 real-shape wiring) — webhook
 * delivery viewer over the server's ONE served deliveries read.
 *
 * The view shows what the endpoint can actually answer:
 * - by default, the due retry backlog (pending/failed rows whose
 *   `next_retry_at` has arrived — the server's own scheduler view);
 * - scoped by Event ID, every attempt recorded for one webhook event,
 *   oldest first (`webhook_events.id`, an instance id, not a subscription).
 *
 * Rows carry the real `webhook_deliveries` fields: status
 * (pending|processing|delivered|failed), attempt (1-3 ladder), response
 * code/body, and the ISO-8601 schedule/timestamps. There is NO pagination,
 * NO server-side status filter, and NO manual retry/delete on the wire — the
 * retry ladder is server-automatic (30s/5min/30min), and the missing re-queue
 * /prune endpoints are a filed SERVER CHANGE REQUEST; this page must not
 * offer actions the wire cannot serve. Status narrowing here is a client
 * filter over the returned rows and is labeled as such.
 *
 * S-admin-043 (ui-admin-022): because the wire has no pagination (server-side
 * paging of deliveries() is filed separately in the phlix-server lane), the
 * response is rendered under a client RENDER CEILING
 * (<code>RENDER_CEILING</code>, this file) — after an outage the
 * due-retry backlog arrives as thousands of rows and the page must not hand
 * them all to the DOM. The count line and the notice under the table
 * disclose the truncation honestly, and keyed rows make each reload a
 * patch-in-place re-slice rather than a full-table rebuild.
 */
import { ref, computed, inject, type ComputedRef } from 'vue';
import { ApiClient } from '../../api/client';
import {
  AdminWebhookLogsApi,
  type WebhookDelivery,
  type WebhookDeliveryStatus,
} from '../../api/admin/webhooks';
import { useToastStore } from '../../stores/useToastStore';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import Badge from '../../components/ui/Badge.vue';
import Button from '../../components/ui/Button.vue';
import PageHint from '../../components/ui/PageHint.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Select from '../../components/ui/Select.vue';
import { adminPageHelp } from './helpLinks';
import { pluralize } from '../../utils/plural';

const props = defineProps<{
  /** Inject a pre-built API client for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const api = new AdminWebhookLogsApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);
const toasts = useToastStore();

// ── Delivery list state ──────────────────────────────────────────────────────
const deliveries = ref<WebhookDelivery[]>([]);
const total = ref(0);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const WEBHOOK_LOGS_LOAD_ERROR = "Couldn’t load webhook deliveries";
const error = ref<string | null>(null);

/**
 * phlix-ui-admin-017 sequencing lane for the deliveries read. Switching views
 * (backlog ↔ event scope) or re-loading quickly can start a newer request
 * while an older one is in flight; only the newest run's continuation may
 * touch state now, so a late reply never yanks the table back to a superseded
 * view.
 */
const deliveriesFetch = useSequencedFetch();

// ── View scope ────────────────────────────────────────────────────────────────
/** '' = server default branch (due retry backlog); otherwise an event id. */
const eventIdInput = ref<string>('');
/** Snapshot of the id the loaded rows were fetched with (for honest labeling). */
const scopedEventId = ref<string>('');

/** Client-side status narrowing over the returned rows (not a server filter). */
const selectedStatus = ref<WebhookDeliveryStatus | ''>('');

const STATUS_OPTIONS: Array<{ value: WebhookDeliveryStatus | ''; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Failed' },
];

/**
 * S-admin-043 (ui-admin-022): client render ceiling. The server answers the
 * deliveries read with ONE complete view — no pagination, no offset — and
 * after an outage the due-retry backlog arrives as thousands of rows. The
 * table therefore renders at most this many rows per pass; the count line
 * names the slice honestly, and narrowing by status (or scoping by Event ID)
 * brings the other rows into the window. This is a render-side mitigation
 * only: the wire is unchanged, and server-side pagination of deliveries() is
 * filed separately in the phlix-server lane.
 */
const RENDER_CEILING = 200;

/** Client-side status narrowing over the returned rows (not a server filter). */
const filteredDeliveries = computed(() =>
  selectedStatus.value
    ? deliveries.value.filter((d) => d.status === selectedStatus.value)
    : deliveries.value,
);

/** The rows actually rendered: the filtered set sliced to {@link RENDER_CEILING}. */
const visibleDeliveries = computed(() => filteredDeliveries.value.slice(0, RENDER_CEILING));

/** True when the slice hides rows the server did return — drives the honest line. */
const backlogTruncated = computed(() => filteredDeliveries.value.length > RENDER_CEILING);

async function loadDeliveries(eventId?: string): Promise<void> {
  loading.value = true;
  error.value = null;

  // Snapshot the query at entry: the continuation is judged against the
  // request it belongs to, not against a scope that may have moved on
  // (admin-017 identity-snapshot discipline).
  const scope = eventId?.trim() ?? '';
  const filter = scope ? { event_id: scope } : {};

  await deliveriesFetch.run(() => api.list(filter), {
    apply: (result) => {
      deliveries.value = result.deliveries;
      total.value = result.total;
      scopedEventId.value = scope;
    },
    fail: (e) => {
      error.value = wireErrorLine(e, WEBHOOK_LOGS_LOAD_ERROR, config?.locale);
      toasts.error(error.value);
      deliveries.value = [];
      // Zero the disclosure too: the count line renders whenever chrome
      // renders, and a stale "0 of 7" under an error state is a lie.
      total.value = 0;
      scopedEventId.value = '';
    },
    settle: () => {
      loading.value = false;
    },
  });
}

function showBacklog(): void {
  eventIdInput.value = '';
  void loadDeliveries('');
}

function showEvent(): void {
  const scope = eventIdInput.value.trim();
  if (!/^\d+$/.test(scope) || Number(scope) <= 0) {
    toasts.error('Enter a positive numeric webhook event id to scope the view.');
    return;
  }
  void loadDeliveries(scope);
}

// ── Status badge tone ─────────────────────────────────────────────────────────
function statusTone(status: WebhookDeliveryStatus): 'success' | 'error' | 'warning' | 'neutral' {
  switch (status) {
    case 'delivered':
      return 'success';
    case 'failed':
      return 'error';
    case 'processing':
      return 'warning';
    case 'pending':
    default:
      return 'neutral';
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
/** Server timestamps are ISO-8601 (ATOM) strings; render in the viewer's locale. */
function formatTimestamp(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
}

const isEventScoped = computed(() => scopedEventId.value !== '');
const viewTitle = computed(() =>
  isEventScoped.value ? `Deliveries for event #${scopedEventId.value}` : 'Due retry backlog',
);

// ── Expand row state ──────────────────────────────────────────────────────────
const expandedId = ref<number | null>(null);

function toggleExpand(id: number): void {
  expandedId.value = expandedId.value === id ? null : id;
}

/**
 * S-admin-028 (ui-admin-035): the detail row's DOM id, so the keyboard
 * toggle on the summary row can name it through `aria-controls`. Bound only
 * while expanded — an idref to a node that isn't rendered is a dangling
 * reference screen readers cannot follow.
 */
function detailDomId(id: number): string {
  return `webhook-delivery-detail-${id}`;
}

// ── Init ──────────────────────────────────────────────────────────────────────
void loadDeliveries('');
</script>

<template>
  <section class="admin-webhook-logs" aria-labelledby="webhook-logs-heading">
    <header class="admin-webhook-logs__head">
      <h1 id="webhook-logs-heading" class="admin-webhook-logs__title">Webhook logs</h1>
    </header>

    <PageHint
      :links="adminPageHelp['webhook-logs'].links"
      :details="adminPageHelp['webhook-logs'].details"
    >
      The table shows the server’s <strong>due retry backlog</strong> by default, or
      every recorded attempt for one <strong>webhook event</strong> when scoped by
      Event ID. Retries run automatically (three attempts with backoff); there are
      no manual retry or delete actions because the server does not expose them.
    </PageHint>

    <!-- View scope controls -->
    <div class="admin-webhook-logs__filters">
      <div class="admin-webhook-logs__filter">
        <label for="event-id-input" class="admin-webhook-logs__filter-label">Event ID</label>
        <input
          id="event-id-input"
          v-model="eventIdInput"
          class="admin-webhook-logs__event-input"
          type="text"
          inputmode="numeric"
          placeholder="webhook_events id"
          @keyup.enter="showEvent"
        />
      </div>
      <div class="admin-webhook-logs__filter">
        <span class="admin-webhook-logs__filter-label">View</span>
        <div class="admin-webhook-logs__view-btns">
          <Button
            :variant="isEventScoped ? 'ghost' : 'solid'"
            size="sm"
            @click="showBacklog"
          >
            Pending retries
          </Button>
          <Button
            :variant="isEventScoped ? 'solid' : 'ghost'"
            size="sm"
            :disabled="!eventIdInput.trim()"
            @click="showEvent"
          >
            Load event
          </Button>
        </div>
      </div>

      <div class="admin-webhook-logs__filter">
        <label for="status-filter" class="admin-webhook-logs__filter-label">Status (client filter)</label>
        <Select
          id="status-filter"
          v-model="selectedStatus"
          :options="STATUS_OPTIONS"
        />
      </div>

      <div class="admin-webhook-logs__filter admin-webhook-logs__filter--right">
        <!-- S-admin-028 (ui-admin-068): this status line is the ONLY live
             region on the page. The blanket aria-live used to sit on the
             whole content pane, so every poll re-announced the entire table
             (the LogsPage CU-116 shape). -->
        <!-- S-admin-043 (ui-admin-022): when the render ceiling slices the
             view, the line must say so — "200 of 5000" is a completeness
             claim, not a disclosure, unless the M names what is hidden.
             v-if/v-else keeps the one-live-region invariant: exactly one of
             these renders at a time. -->
        <span
          v-if="backlogTruncated"
          class="admin-webhook-logs__count"
          role="status"
          aria-live="polite"
        >
          Showing {{ visibleDeliveries.length }} of {{ filteredDeliveries.length }}
          {{ pluralize(filteredDeliveries.length, 'delivery', 'deliveries') }}
          {{ isEventScoped ? 'recorded for this event' : 'due for retry' }}
          — {{ viewTitle }} (render ceiling {{ RENDER_CEILING }}: the rest stay
          in this response, not in the DOM; narrow the status filter to bring
          other rows into the window)
        </span>
        <span
          v-else
          class="admin-webhook-logs__count"
          role="status"
          aria-live="polite"
        >
          {{ visibleDeliveries.length }} of {{ total }}
          {{ pluralize(total, 'delivery', 'deliveries') }}
          — {{ viewTitle }}
        </span>
      </div>
    </div>

    <!-- Content -->
    <!-- S-admin-028 (ui-admin-068): deliberately NOT aria-live — a live
         wrapper around the whole table made every poll tick re-announce
         every rendered row. Announcements live on the count line above. -->
    <div class="admin-webhook-logs__content">
      <!-- S-admin-043 (ui-admin-022): the skeleton waits for the FIRST rows
           only. Blanket `v-if="loading"` unmounted the whole table on every
           reload, so each re-fetch (the seat's 5s-poll shape) was a full-DOM
           churn: teardown, skeleton, rebuild. While rows are on screen the
           keyed slice patches in place instead; a failing reload still
           clears to the error state through the v-else-if arm below. -->
      <div v-if="loading && deliveries.length === 0" class="admin-webhook-logs__skel">
        <Skeleton variant="text" :lines="8" />
      </div>

      <!--
        ⚠ `EmptyState` declares `description`, NOT `message`, and its default slot
        REPLACES the description (`<slot>{{ description }}</slot>`). Passing the
        reason as `message` made it a stray HTML attribute on the root element, and
        putting the Retry button in the DEFAULT slot would swallow the description
        even after the rename — hence `#actions`, which is what the other 78 call
        sites in this repo use. (S262)
      -->
      <EmptyState
        v-else-if="error"
        :title="WEBHOOK_LOGS_LOAD_ERROR"
        :description="error && error !== WEBHOOK_LOGS_LOAD_ERROR ? error : undefined"
        role="alert">
        <template #actions>
          <Button variant="solid" size="sm" @click="loadDeliveries(scopedEventId)">Retry</Button>
        </template>
      </EmptyState>

      <EmptyState
        v-else-if="visibleDeliveries.length === 0"
        :title="deliveries.length === 0 ? 'No webhook deliveries here' : 'No rows match this status filter'"
        :description="
          deliveries.length === 0
            ? isEventScoped
              ? 'No delivery attempts are recorded for this webhook event yet.'
              : 'Nothing is due for retry: the backlog is empty.'
            : 'Switch the status filter back to All statuses to see every returned row.'
        "
      />

      <template v-else>
        <table class="admin-webhook-logs__table" aria-label="Webhook delivery attempts">
          <thead>
            <tr>
              <th scope="col" class="admin-webhook-logs__col admin-webhook-logs__col--event">Event</th>
              <th scope="col" class="admin-webhook-logs__col admin-webhook-logs__col--status">Status</th>
              <th scope="col" class="admin-webhook-logs__col admin-webhook-logs__col--attempt">Attempt</th>
              <th scope="col" class="admin-webhook-logs__col admin-webhook-logs__col--url">Webhook URL</th>
              <th scope="col" class="admin-webhook-logs__col admin-webhook-logs__col--code">Code</th>
              <th scope="col" class="admin-webhook-logs__col admin-webhook-logs__col--time">Created</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="delivery in visibleDeliveries" :key="delivery.id">
              <tr
                class="admin-webhook-logs__row"
                :class="{ 'admin-webhook-logs__row--expanded': expandedId === delivery.id }"
                tabindex="0"
                :aria-expanded="expandedId === delivery.id"
                :aria-controls="expandedId === delivery.id ? detailDomId(delivery.id) : undefined"
                aria-label="Delivery attempt: press Enter or Space to show details"
                @click="toggleExpand(delivery.id)"
                @keydown.enter.prevent="toggleExpand(delivery.id)"
                @keydown.space.prevent="toggleExpand(delivery.id)"
              >
                <td class="admin-webhook-logs__cell admin-webhook-logs__cell--event">
                  #{{ delivery.event_id }}
                </td>
                <td class="admin-webhook-logs__cell admin-webhook-logs__cell--status">
                  <Badge :tone="statusTone(delivery.status)">
                    {{ delivery.status }}
                  </Badge>
                </td>
                <td class="admin-webhook-logs__cell admin-webhook-logs__cell--attempt">
                  {{ delivery.attempt }} of 3
                </td>
                <td class="admin-webhook-logs__cell admin-webhook-logs__cell--url">
                  <code class="admin-webhook-logs__url">{{ delivery.webhook_url }}</code>
                </td>
                <td class="admin-webhook-logs__cell admin-webhook-logs__cell--code">
                  <span v-if="delivery.response_code !== null">{{ delivery.response_code }}</span>
                  <span v-else class="admin-webhook-logs__no-code">—</span>
                </td>
                <td class="admin-webhook-logs__cell admin-webhook-logs__cell--time">
                  {{ formatTimestamp(delivery.created_at) }}
                </td>
              </tr>

              <!-- Expanded detail row -->
              <tr
                v-if="expandedId === delivery.id"
                :id="detailDomId(delivery.id)"
                class="admin-webhook-logs__detail-row"
              >
                <td colspan="6" class="admin-webhook-logs__detail">
                  <div class="admin-webhook-logs__detail-inner">
                    <div class="admin-webhook-logs__detail-grid">
                      <div class="admin-webhook-logs__detail-item">
                        <span class="admin-webhook-logs__detail-label">Delivery ID</span>
                        <code class="admin-webhook-logs__detail-value">{{ delivery.id }}</code>
                      </div>
                      <div class="admin-webhook-logs__detail-item">
                        <span class="admin-webhook-logs__detail-label">Next retry</span>
                        <span class="admin-webhook-logs__detail-value">
                          {{ formatTimestamp(delivery.next_retry_at) }}
                        </span>
                      </div>
                      <div class="admin-webhook-logs__detail-item">
                        <span class="admin-webhook-logs__detail-label">Delivered at</span>
                        <span class="admin-webhook-logs__detail-value">
                          {{ formatTimestamp(delivery.delivered_at) }}
                        </span>
                      </div>
                    </div>

                    <div v-if="delivery.response_body" class="admin-webhook-logs__detail-item">
                      <span class="admin-webhook-logs__detail-label">Response body</span>
                      <pre class="admin-webhook-logs__detail-value admin-webhook-logs__detail-value--pre">{{
                        delivery.response_body
                      }}</pre>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>

        <div class="admin-webhook-logs__notice">
          The server returns one complete view (no pagination); the counts above are
          of the rows in this response.
          <template v-if="backlogTruncated">
            This view is additionally sliced to the client render ceiling
            ({{ RENDER_CEILING }} rows) so a large backlog cannot freeze the table;
            rows past the ceiling are in this response, not on screen. Server-side
            pagination is a filed phlix-server change request.
          </template>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.admin-webhook-logs {
  padding: 1.5rem;
  max-width: 1200px;
}

.admin-webhook-logs__head {
  margin-bottom: 0.5rem;
}

.admin-webhook-logs__title {
  font-size: 1.5rem;
  font-weight: var(--fw-semibold);
  color: var(--text);
  margin: 0;
}

.admin-webhook-logs__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: flex-end;
  margin: 1.5rem 0;
  padding: 1rem;
  background: var(--color-surface, #f8f9fa);
  border-radius: 8px;
}

.admin-webhook-logs__filter {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 160px;
}

.admin-webhook-logs__filter--right {
  margin-inline-start: auto;
}

.admin-webhook-logs__filter-label {
  font-size: 0.75rem;
  font-weight: var(--fw-medium);
  color: var(--color-text-muted, #6b7280);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.admin-webhook-logs__event-input {
  font: inherit;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: 6px;
  background: var(--surface-1, var(--surface));
  color: var(--color-text, #1a1a1a);
  max-width: 200px;
}

.admin-webhook-logs__view-btns {
  display: flex;
  gap: 0.5rem;
}

.admin-webhook-logs__count {
  font-size: 0.875rem;
  color: var(--color-text-muted, #6b7280);
}

.admin-webhook-logs__content {
  background: var(--surface);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: 8px;
  overflow: hidden;
}

.admin-webhook-logs__skel {
  padding: 1.5rem;
}

.admin-webhook-logs__table {
  width: 100%;
  border-collapse: collapse;
}

.admin-webhook-logs__col {
  padding: 0.75rem 1rem;
  text-align: start;
  font-size: 0.75rem;
  font-weight: var(--fw-semibold);
  color: var(--color-text-muted, #6b7280);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: var(--color-surface, #f8f9fa);
  border-bottom: 1px solid var(--color-border, #e5e7eb);
}

.admin-webhook-logs__col--event { width: 8%; }
.admin-webhook-logs__col--status { width: 14%; }
.admin-webhook-logs__col--attempt { width: 10%; }
.admin-webhook-logs__col--url { width: 30%; }
.admin-webhook-logs__col--code { width: 8%; }
.admin-webhook-logs__col--time { width: 30%; }

.admin-webhook-logs__row {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.admin-webhook-logs__row:hover {
  background: var(--color-surface, #f8f9fa);
}

/* S-admin-028: the row is keyboard-operable (tabindex=0), so it must carry a
   visible focus cue. Outline with a negative offset paints inside the cell
   grid, where an inset box-shadow would not survive border-collapse. */
.admin-webhook-logs__row:focus-visible {
  outline: 2px solid var(--accent-ring);
  outline-offset: -2px;
}

.admin-webhook-logs__row--expanded {
  background: var(--color-surface, #f8f8fa);
}

.admin-webhook-logs__cell {
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: var(--color-text, #1a1a1a);
  border-bottom: 1px solid var(--color-border, #e5e7eb);
  vertical-align: middle;
}

.admin-webhook-logs__url {
  font-family: monospace;
  font-size: 0.8rem;
  word-break: break-all;
}

.admin-webhook-logs__no-code {
  color: var(--color-text-muted, #6b7280);
}

.admin-webhook-logs__detail-row {
  background: var(--color-surface, #f8f9fa);
}

.admin-webhook-logs__detail {
  padding: 1rem;
  border-bottom: 1px solid var(--color-border, #e5e7eb);
}

.admin-webhook-logs__detail-inner {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.admin-webhook-logs__detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}

.admin-webhook-logs__detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.admin-webhook-logs__detail-label {
  font-size: 0.75rem;
  font-weight: var(--fw-medium);
  color: var(--color-text-muted, #6b7280);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.admin-webhook-logs__detail-value {
  font-size: 0.875rem;
  color: var(--color-text, #1a1a1a);
}

.admin-webhook-logs__detail-value--pre {
  font-family: monospace;
  font-size: 0.8rem;
  background: var(--surface-1, var(--surface));
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: 4px;
  padding: 0.5rem;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.admin-webhook-logs__notice {
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--color-border, #e5e7eb);
  background: var(--color-surface, #f8f9fa);
  font-size: 0.8rem;
  color: var(--color-text-muted, #6b7280);
}
</style>
