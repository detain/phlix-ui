/**
 * Admin webhook endpoints — subscription rows, the event catalog and test-fire results.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';
import { asArray, asStringArray, isRecord } from './internal/boundaries';

/**
 * A webhook subscription row as returned by `WebhookAdminController`
 * (`/api/v1/admin/webhooks`).
 */
export interface Webhook {
  id: string;
  name: string;
  url: string;
  /** Secret is write-only — never returned by GET. */
  secret?: string;
  events: string[];
  created_at?: string;
}

/**
 * Narrow one subscription row (ui-admin-010). This is a guard-and-coerce of the
 * keys the UI reads, not a projection: every wire key travels on the object, and
 * a key the server did not send stays absent (the type names only the declared
 * keys since S-admin-035 dropped the index signature). `events` is the one dereferenced container — the edit form maps it
 * into checkboxes and `SUBSCRIBABLE_EVENTS.includes()` runs per element — so a
 * `null` or a string there used to throw inside the page, and an array
 * carrying a non-string produced a checkbox with `undefined` as its id. A row
 * with no `id` is dropped: it cannot be updated or deleted.
 */
function normaliseWebhook(raw: unknown): Webhook | null {
  if (!isRecord(raw)) return null;
  const id = raw['id'];
  if (typeof id !== 'string' || id === '') return null;
  const row: Record<string, unknown> = { ...raw };
  row['id'] = id;
  row['name'] = typeof raw['name'] === 'string' ? raw['name'] : '';
  row['url'] = typeof raw['url'] === 'string' ? raw['url'] : '';
  row['events'] = asStringArray(raw['events']);
  // Guard-and-coerce, not a projection: every wire key travels on `row`, so the
  // cast goes through `unknown` — S-admin-035 dropped the index signature that
  // used to let `Record<string, unknown>` convert to `Webhook` directly.
  return row as unknown as Webhook;
}

/** Body accepted by {@link AdminWebhooksApi.create}. */
export interface CreateWebhookInput {
  name: string;
  url: string;
  secret: string;
  events: string[];
}

/**
 * Body accepted by {@link AdminWebhooksApi.update}.
 * Secret is optional — omit to keep the existing secret server-side.
 */
export interface UpdateWebhookInput {
  name: string;
  url: string;
  /** Omit to keep the current secret server-side. */
  secret?: string;
  events: string[];
}

/** Result of {@link AdminWebhooksApi.test}. */
export interface TestResult {
  success: boolean;
  success_count: number;
  failure_count: number;
  failures: string[];
}

/**
 * Event catalog — grouped by category for the checkbox UI. Mirrors the
 * server-side single source of truth `Phlix\Webhooks\WebhookEventCatalog`
 * (R5-03): the first five groups carry the wire-truth events from
 * `phlix-shared/schemas/webhook-events.json`; the User group lists the
 * user-dot events the server already emits but the shared schema does not
 * yet name — widening that schema file is the phlix-shared cascade's job,
 * and this picker stays ahead of it deliberately.
 * `webhook.test` is NOT user-subscribable (internal only, from the test button).
 */
export const WEBHOOK_EVENT_CATEGORIES: ReadonlyArray<{
  label: string;
  events: ReadonlyArray<{ id: string; label: string }>;
}> = Object.freeze([
  {
    label: 'Playback',
    events: [
      { id: 'playback.started', label: 'Playback started' },
      { id: 'playback.ended', label: 'Playback ended' },
    ],
  },
  {
    label: 'Library',
    events: [{ id: 'library.updated', label: 'Library updated' }],
  },
  {
    label: 'Downloads',
    events: [{ id: 'download.complete', label: 'Download complete' }],
  },
  {
    label: 'Recordings',
    events: [
      { id: 'recording.started', label: 'Recording started' },
      { id: 'recording.stopped', label: 'Recording stopped' },
    ],
  },
  {
    label: 'System',
    events: [{ id: 'alert', label: 'Alert' }],
  },
  {
    label: 'User',
    events: [
      { id: 'user.login', label: 'User signed in' },
      { id: 'user.logout', label: 'User signed out' },
      { id: 'user.created', label: 'User created' },
    ],
  },
]);

/** All user-subscribable event IDs (excludes `webhook.test`). */
export const SUBSCRIBABLE_EVENTS: ReadonlyArray<string> = Object.freeze(
  WEBHOOK_EVENT_CATEGORIES.flatMap((cat) => cat.events.map((e) => e.id)),
);

/**
 * Degradation target for the two single-row unwraps: a `{ webhook }` body that
 * is not a record used to be handed to the caller as `undefined`, which the
 * page then dereferenced. An empty row keeps the form renderable.
 */
const EMPTY_WEBHOOK: Webhook = { id: '', name: '', url: '', events: [] };

/**
 * AdminWebhooksApi (RA.4) — typed wrapper over the admin webhook CRUD + test
 * endpoints (`/api/v1/admin/webhooks*`), ported 1:1 from the deleted React
 * `WebhooksApi`. Lists webhook subscriptions, creates / updates / removes them,
 * and fires a test delivery.
 *
 * Each method maps 1:1 to an endpoint shipped by `WebhookAdminController` and
 * unwraps the single-key envelopes it returns (`{ webhooks }`, `{ webhook }`).
 * The list unwrap is defensively guarded so a malformed payload degrades to
 * `[]` rather than throwing; non-2xx responses surface `ApiError` via the
 * shared client.
 *
 * Contract notes (traced from source, not assumed):
 *  - The secret is write-only — GET never returns it; `update()` omits the
 *    secret from the body when blank so the server keeps the current one.
 *  - `DELETE` may answer `{ message }` or `204 No Content`; the latter is
 *    normalised to a synthetic `{ message: 'Webhook deleted' }`.
 *  - `test()` returns a `{ success, success_count, failure_count, failures }`
 *    dispatch summary.
 */
export class AdminWebhooksApi {
  constructor(private readonly client: ApiClient) {}

  /** `GET /api/v1/admin/webhooks` → unwraps `{ webhooks }`. */
  async list(): Promise<Webhook[]> {
    const { webhooks } = await this.client.get<{ webhooks: unknown }>(
      '/api/v1/admin/webhooks',
    );
    // ui-admin-010: `Array.isArray(webhooks) ? webhooks : []` proved the
    // container and typed every element `Webhook` unchecked — the same
    // container-only posture as the deliveries leg below.
    return asArray(webhooks)
      .map(normaliseWebhook)
      .filter((w): w is Webhook => w !== null);
  }

  /** `POST /api/v1/admin/webhooks` → `201 { webhook }`. */
  create(input: CreateWebhookInput): Promise<Webhook> {
    return this.client
      .post<{ webhook: unknown }>('/api/v1/admin/webhooks', input)
      .then(({ webhook }) => normaliseWebhook(webhook) ?? EMPTY_WEBHOOK);
  }

  /**
   * `PUT /api/v1/admin/webhooks/{id}` → `{ webhook }`.
   * Secret is never returned by GET — if omitted on update, server keeps existing.
   */
  update(id: string, input: UpdateWebhookInput): Promise<Webhook> {
    return this.client
      .put<{ webhook: unknown }>(
        `/api/v1/admin/webhooks/${encodeURIComponent(id)}`,
        input,
      )
      .then(({ webhook }) => normaliseWebhook(webhook) ?? { ...EMPTY_WEBHOOK, id });
  }

  /** `DELETE /api/v1/admin/webhooks/{id}` → `{ message }` or 204 No Content. */
  remove(id: string): Promise<{ message: string }> {
    return this.client
      .delete<{ message: string } | null>(
        `/api/v1/admin/webhooks/${encodeURIComponent(id)}`,
      )
      .then((res) => {
        if (res === null || res === undefined) {
          return { message: 'Webhook deleted' };
        }
        return res;
      });
  }

  /** `POST /api/v1/admin/webhooks/{id}/test` → dispatch summary. */
  test(id: string): Promise<TestResult> {
    return this.client.post<TestResult>(
      `/api/v1/admin/webhooks/${encodeURIComponent(id)}/test`,
    );
  }
}

/**
 * Delivery status of a `webhook_deliveries` row, exactly as the server
 * persists it (`Phlix\Webhooks\WebhookDeliveryRecord` status constants plus
 * `WebhookService`'s transient claim state):
 * - `pending`: queued, or released back for a scheduled retry
 * - `processing`: currently claimed by an executor (transient)
 * - `delivered`: the POST succeeded
 * - `failed`: an attempt failed; with retries left it returns to `pending`
 *   once `next_retry_at` is due, and rests here at MAX_ATTEMPTS (3)
 */
export type WebhookDeliveryStatus = 'pending' | 'processing' | 'delivered' | 'failed';

/**
 * The members of {@link WebhookDeliveryStatus} as an exhaustive `Record` —
 * adding a union member without a key here is a compile error, so the
 * whitelist can never silently lag the type. The four literals mirror the
 * server's own vocabulary (`WebhookDeliveryRecord` status constants plus
 * `WebhookService`'s transient claim state, documented on the type above),
 * and this is the same posture `maintenance.ts` takes with
 * `JOB_STATUS_MEMBERS` (S-ui-admin-05): an unrecognised wire string must not
 * be allowed to masquerade as a union member, because every consumer
 * `switch` on the union has a `default` arm that trusts the type.
 */
const DELIVERY_STATUS_MEMBERS: Record<WebhookDeliveryStatus, true> = {
  pending: true,
  processing: true,
  delivered: true,
  failed: true,
};

function isWebhookDeliveryStatus(value: unknown): value is WebhookDeliveryStatus {
  return typeof value === 'string' && Object.hasOwn(DELIVERY_STATUS_MEMBERS, value);
}

/**
 * One delivery attempt row as serialized by `WebhookDeliveryRecord::toArray()`,
 * served by `AdminWebhooksController::getDeliveries()`
 * (`GET /api/v1/admin/webhooks/deliveries`). Timestamps are ISO-8601 (ATOM)
 * strings, not epoch numbers; deliveries are recorded per EVENT instance
 * (`event_id` FKs `webhook_events`), so the row carries the target
 * `webhook_url` rather than a subscription link.
 */
export interface WebhookDelivery {
  id: number;
  /** `webhook_events.id` of the event whose dispatch this attempt serves. */
  event_id: number;
  webhook_url: string;
  /** Execution number of the retry ladder (1-3). */
  attempt: number;
  status: WebhookDeliveryStatus;
  /** HTTP response code from the target (null until a response was received). */
  response_code: number | null;
  response_body: string | null;
  /** ISO-8601 when the next attempt becomes due (null = no schedule). */
  next_retry_at: string | null;
  /** ISO-8601 record creation time. */
  created_at: string;
  /** ISO-8601 successful-delivery time (null until delivered). */
  delivered_at: string | null;
}

function asFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

/**
 * Nullable-string coercion for the three ISO-8601 columns.
 *
 * `''` is read as ABSENCE here, mirroring the server's own
 * `HealthController::nullableString()` posture that `networkHealth.ts` already
 * follows: a PHP driver that hands back a NULL datetime column as the empty
 * string means "no timestamp", and the interface declares
 * `string | null` precisely so `null` can be said. `response_body` is NOT run
 * through this — an empty body is a real response, distinct from "no response
 * yet", so it keeps `asNullableString` below.
 */
function asNullableTimestamp(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

function asNullableString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

/**
 * Narrow one raw delivery row (ui-admin-010).
 *
 * The envelope guard upstream proved `deliveries` was an ARRAY; it proved
 * nothing about its ELEMENTS, and the old `as WebhookDelivery[]` cast let
 * every field flow unvalidated into a typed row. Two of them were live
 * hazards at the one consumer:
 *  - `status` feeds `WebhookLogsPage.statusTone`, a `switch` over the union
 *    whose `default` arm renders "neutral" — so a wire string outside the
 *    union (server drift, or a re-spelled literal) rendered as PENDING
 *    rather than announcing the unknown. Whitelisting it means an
 *    unrecognised value degrades to `null` and the row is dropped, exactly
 *    as `parseJob` in `maintenance.ts` drops a malformed job.
 *  - `response_code` is rendered behind `!== null`, and a PHP driver that
 *    returns the column as the STRING `'200'` (or `'0'` for a connect
 *    failure) would have printed `'0'` as a real code. Coerced through
 *    `asFiniteNumber` so the declared `number | null` is the truth.
 *
 * `id` / `event_id` / `attempt` are `INT` columns and are coerced the same
 * way with a `0` fallback — a row without an id is not a row, so `id`
 * failing to a number the page can still key on is the honest degradation;
 * the timestamp pair keeps the interface's `string | null` exactly.
 */
function normaliseDelivery(raw: unknown): WebhookDelivery | null {
  if (!isRecord(raw)) return null;
  const status = raw['status'];
  if (!isWebhookDeliveryStatus(status)) return null;
  return {
    id: asFiniteNumber(raw['id']) ?? 0,
    event_id: asFiniteNumber(raw['event_id']) ?? 0,
    webhook_url: typeof raw['webhook_url'] === 'string' ? raw['webhook_url'] : '',
    attempt: asFiniteNumber(raw['attempt']) ?? 0,
    status,
    response_code: asFiniteNumber(raw['response_code']),
    response_body: asNullableString(raw['response_body']),
    next_retry_at: asNullableTimestamp(raw['next_retry_at']),
    created_at: typeof raw['created_at'] === 'string' ? raw['created_at'] : '',
    delivered_at: asNullableTimestamp(raw['delivered_at']),
  };
}

/** Query params accepted by {@link AdminWebhookLogsApi.list}. */
export interface WebhookDeliveriesFilter {
  /**
   * Scope the view to every delivery attempt of one `webhook_events` row.
   * Absent, empty, or non-positive selects the server's default branch
   * instead: the due pending-retry backlog. The server silently ignores an
   * unparseable id (no error), so the UI keeps its own view state.
   */
  event_id?: number | string;
}

/** Unwrapped `{ success, data }` payload of the deliveries endpoint. */
export interface WebhookDeliveriesResponse {
  deliveries: WebhookDelivery[];
  total: number;
}

/**
 * Admin delivery-log read (phlix-ui-admin-029 real-shape wiring) over the ONE
 * deliveries endpoint the server actually serves:
 * `GET /api/v1/admin/webhooks/deliveries` → `{ success, data: { deliveries,
 * total } }`. No-argument list is the server's due-retry backlog
 * (`status IN (pending, failed) AND attempt <= 3 AND next_retry_at` is null or
 * past-due); with `event_id` it is every attempt recorded for that event,
 * oldest first. There is no server-side status filter, no pagination, and no
 * offset — clients that need either work over the returned rows. Since
 * S-admin-043 (ui-admin-022) the admin console mitigates the unpaginated
 * shape at render time only: `WebhookLogsPage` slices the returned rows to a
 * named client render ceiling and discloses the slice; the wire itself is
 * unchanged and still answers with the whole backlog in one response.
 *
 * NOT shipped by the server, and deliberately not faked here (this module
 * used to call three endpoints — `.../logs`, `.../logs/{id}/retry`,
 * `DELETE .../logs/{id}` — that were never registered anywhere; the route gate
 * now pins only the served read):
 *  - manual re-queue of a failed delivery,
 *  - pruning a single delivery row.
 * Both are filed as a SERVER CHANGE REQUEST with phlix-ui-admin-029; the
 * retry ladder is server-automatic (30s/5min/30min), which covers the re-queue
 * intent until the endpoint exists. When the server lands the endpoints, add
 * the methods and pin them through `routeGate.admin.test.ts` — never invent
 * the routes ahead of the wire.
 */
export class AdminWebhookLogsApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * `GET /api/v1/admin/webhooks/deliveries` (+ `?event_id=` when scoped) →
   * unwrapped `{ deliveries, total }`. A missing or malformed `data` block
   * degrades to an empty page rather than throwing mid-render.
   */
  async list(filter?: WebhookDeliveriesFilter): Promise<WebhookDeliveriesResponse> {
    const eventId = filter?.event_id;
    const wantsEvent =
      eventId !== undefined && eventId !== null && String(eventId).trim() !== '';

    const response = await this.client.get<{
      success?: boolean;
      data?: { deliveries?: unknown; total?: unknown };
    }>(
      '/api/v1/admin/webhooks/deliveries',
      wantsEvent ? { event_id: String(eventId).trim() } : undefined,
    );

    // Per-row narrowing (ui-admin-010): `asArray` drops elements that cannot
    // be records — a legal `null` row used to reach `raw['status']` and throw
    // a TypeError out of a boundary this module's docblock promises merely
    // degrades — and `normaliseDelivery` then guards/coerces each field the
    // interface declares. A row whose `status` is outside the union is
    // dropped rather than rendered under a `default` arm that lies.
    const deliveries = asArray(response?.data?.deliveries)
      .map(normaliseDelivery)
      .filter((d): d is WebhookDelivery => d !== null);
    return {
      deliveries,
      total: asFiniteNumber(response?.data?.total) ?? deliveries.length,
    };
  }
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). This module's namespace carries these REGISTERED
 * routes it does not yet issue — each maps to a live handler, so ALL are
 * PLANNED; none are dead:
 *   GET|POST /api/v1/admin/webhooks/subscriptions + DELETE /api/v1/admin/webhooks/subscriptions/{id} → AdminRoutes.php:368-370 — the CANONICAL outbound subscription CRUD (src/Webhooks/WebhookEvent.php:35 names this surface canonical); this module issues the admin webhook CRUD/test set, not the subscriptions set.
 *   GET /api/v1/admin/webhooks/deliveries → AdminRoutes.php:371 — delivery-ledger read table.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
