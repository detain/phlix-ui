/**
 * Deterministic, OFFLINE mock transport + pinned clocks for the admin visual
 * harnesses (`admin-dashboard.ts`, `admin-remote-access.ts`) — ui-once-024.
 *
 * Both admin pages already take an injected `client?: ApiClient` prop (the same
 * seam `DashboardPage.test.ts` / `RemoteAccessPage.test.ts` drive), so a raster
 * baseline needs no server and no socket: every endpoint answers below from a
 * literal. Nothing here opens a connection.
 *
 * TWO clocks are pinned, because both pages PRINT time and a committed PNG
 * cannot absorb a moving caption:
 *   · `Date.now()` drives `DashboardPage`'s relative activity stamps ("7m ago"),
 *     which would otherwise age between the baseline commit and the next run;
 *   · `Date.prototype.toLocaleString()` drives `RemoteAccessPage`'s
 *     `formatDate()`, whose output depends on the runtime locale AND timezone —
 *     the same fixture renders as a different string in a different TZ.
 * The patch is confined to `src/dev/**`, which is never bundled (the Vite lib
 * entry is `src/index.ts`) and is excluded from `tsconfig.build.json`, so no
 * consumer can observe it.
 *
 * Wire shapes are the ones the mappers actually unwrap: the dashboard endpoints
 * return `{ success, data }` (storage nests its rows under `data.items`), the
 * health endpoints return `{ data }`, and the remote-access statuses return
 * their object bare (`src/api/admin/remoteAccess.ts` does no envelope).
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { ApiClient } from '../../api/client';

/** The instant every admin harness renders at: 2026-06-15T12:00:00Z. */
export const ADMIN_FIXTURE_NOW = Date.parse('2026-06-15T12:00:00.000Z');

/** An ISO timestamp `seconds` before {@link ADMIN_FIXTURE_NOW}. */
function ago(seconds: number): string {
  return new Date(ADMIN_FIXTURE_NOW - seconds * 1000).toISOString();
}

/**
 * Freeze the two clocks the admin pages read. Idempotent — call once per
 * harness entry, BEFORE the page mounts.
 */
export function pinAdminClock(): void {
  Date.now = () => ADMIN_FIXTURE_NOW;
  // Fixed, TZ-free rendering of the absolute stamps (`formatDate()`).
  Date.prototype.toLocaleString = function (this: Date): string {
    if (Number.isNaN(this.getTime())) return 'Invalid Date';
    const iso = this.toISOString();
    return `${iso.slice(0, 10)} ${iso.slice(11, 19)} UTC`;
  };
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

/** Four live sessions: one per media-type badge tone, four progress widths. */
const NOW_PLAYING = [
  {
    session_id: 'sess-0001',
    user_id: 'usr-01',
    user_name: 'Alice',
    media_item_id: 'med-101',
    media_title: 'Neon Harbour',
    media_type: 'movie',
    progress_percent: 68,
    started_at: ago(4_120),
  },
  {
    session_id: 'sess-0002',
    user_id: 'usr-02',
    user_name: 'Bruno',
    media_item_id: 'med-202',
    media_title: 'The Long Exposure',
    media_type: 'series',
    progress_percent: 12,
    started_at: ago(780),
  },
  {
    session_id: 'sess-0003',
    user_id: 'usr-03',
    user_name: 'Chidi',
    media_item_id: 'med-303',
    media_title: 'Static Bloom',
    media_type: 'photo',
    progress_percent: 95,
    started_at: ago(190),
  },
  {
    session_id: 'sess-0004',
    user_id: 'usr-04',
    user_name: 'Dagmar',
    media_item_id: 'med-404',
    media_title: 'Afterglow',
    media_type: 'audiobook',
    progress_percent: 41,
    started_at: ago(2_600),
  },
];

/** Leaderboard rows exercising every `formatDuration()` branch (— / m / h m). */
const TOP_USERS = [
  { user_id: 'usr-01', user_name: 'Alice', total_watch_time_seconds: 7_322, play_count: 41, last_seen: ago(600) },
  { user_id: 'usr-02', user_name: 'Bruno', total_watch_time_seconds: 3_661, play_count: 12, last_seen: ago(5_400) },
  { user_id: 'usr-03', user_name: 'Chidi', total_watch_time_seconds: 2_700, play_count: 9, last_seen: ago(11_000) },
  { user_id: 'usr-04', user_name: 'Dagmar', total_watch_time_seconds: 60, play_count: 3, last_seen: ago(40_000) },
  { user_id: 'usr-05', user_name: 'Elif', total_watch_time_seconds: 0, play_count: 0, last_seen: ago(90_000) },
];

/** Ranked list: the first five rows carry a `media_item_id` (rendered as a link). */
const TOP_MEDIA = [
  { media_item_id: 'med-101', media_title: 'Neon Harbour', media_type: 'movie', play_count: 84, total_duration_seconds: 7_320, last_played_at: ago(300) },
  { media_item_id: 'med-202', media_title: 'The Long Exposure', media_type: 'series', play_count: 61, total_duration_seconds: 14_400, last_played_at: ago(900) },
  { media_item_id: 'med-303', media_title: 'Static Bloom', media_type: 'audiobook', play_count: 37, total_duration_seconds: 33_900, last_played_at: ago(2_100) },
  { media_item_id: 'med-404', media_title: 'Afterglow', media_type: 'photo', play_count: 22, total_duration_seconds: 120, last_played_at: ago(4_300) },
  { media_item_id: 'med-505', media_title: 'Midnight Reel', media_type: 'clip', play_count: 8, total_duration_seconds: 540, last_played_at: ago(7_700) },
  { media_item_id: '', media_title: 'Unresolved playback (no media id)', media_type: 'movie', play_count: 2, total_duration_seconds: 900, last_played_at: ago(9_100) },
];

/**
 * Per-type storage breakdown. `item_count` is printed through
 * `Number.prototype.toLocaleString()`, which groups with a LOCALE-dependent
 * separator ("1,500" vs "1.500"), so every count here stays below 1 000 — the
 * digits the card shows are then separator-free in any locale.
 */
const STORAGE = [
  { media_type: 'movie', item_count: 412, total_bytes: 1_030_792_151_040, transcode_cache_bytes: 5_368_709_120 },
  { media_type: 'series', item_count: 168, total_bytes: 214_748_364_800, transcode_cache_bytes: 805_306_368 },
  { media_type: 'photo', item_count: 355, total_bytes: 4_294_967_296, transcode_cache_bytes: 0 },
  { media_type: 'audiobook', item_count: 96, total_bytes: 107_374_182, transcode_cache_bytes: 52_428_800 },
];

/** Relative-stamp offsets cycling across the feed: s / m / h / h / d branches. */
const ACTIVITY_OFFSETS = [45, 420, 7_200, 12_000, 5 * 86_400] as const;
const ACTIVITY_ROWS = [
  { event_type: 'playback', user_name: 'Alice', media_title: 'Neon Harbour' },
  { event_type: 'library', user_name: 'Bruno', media_title: 'The Long Exposure' },
  { event_type: 'playback', user_name: 'Chidi', media_title: 'Static Bloom' },
  { event_type: 'auth', user_name: 'Dagmar', media_title: 'Afterglow' },
  { event_type: 'library', user_name: 'Elif', media_title: 'Midnight Reel' },
] as const;

/**
 * Build exactly `limit` activity rows. Returning fewer than the page asked for
 * makes `DashboardPage`'s cursor declare the window exhausted and hide the
 * "Load more" button (`activityCursorExhausted()`), so the feed would baseline
 * without its own chrome; matching the request keeps that control on screen.
 */
function activityRows(limit: number): Record<string, unknown>[] {
  const n = Math.min(Math.max(1, Math.trunc(limit) || 1), 100);
  return Array.from({ length: n }, (_, i) => {
    const row = ACTIVITY_ROWS[i % ACTIVITY_ROWS.length];
    return {
      id: `evt-${String(i).padStart(3, '0')}`,
      event_type: row.event_type,
      user_id: `usr-${String(i % 5) + 1}`,
      user_name: row.user_name,
      media_item_id: `med-${i}`,
      media_title: row.media_title,
      created_at: ago(ACTIVITY_OFFSETS[i % ACTIVITY_OFFSETS.length]),
      details: 'Visual harness fixture',
    };
  });
}

// ── Remote access ─────────────────────────────────────────────────────────────

const HUB_STATUS = {
  paired: true,
  serverId: 'srv-8f2a1c',
  hubUrl: 'https://hub.example.net',
  enrolledAt: ago(90 * 86_400),
  lastHeartbeat: ago(120),
};

const SUBDOMAIN_STATUS = {
  claimed: true,
  subdomain: 'cinema',
  fqdn: 'cinema.example.net',
};

/** Connected tunnel with a persisted last-failure reason (both are rendered). */
const RELAY_STATUS = {
  connected: true,
  active: true,
  reconnectAttempts: 2,
  activeSessions: 3,
  lastDisconnectTime: ago(3 * 86_400),
  lastConnectError: 'hub handshake timed out after 10s',
  lastConnectErrorAt: ago(3 * 86_400 - 40),
  disabled: false,
  enrolled: true,
  updatedAt: ago(30),
  stale: false,
};

const PORT_FORWARD_STATUS = {
  enabled: true,
  method: 'UPnP',
  externalIp: '203.0.113.24',
  externalPort: 32400,
};

const HOSTNAME_CANDIDATES = {
  candidates: [
    { hostname: 'cinema.example.net', externalIp: '203.0.113.24', port: 32400 },
    { hostname: '203-0-113-24.dyn.example.net', externalIp: '203.0.113.24', port: 32400 },
  ],
};

/** `GET /api/v1/health/relay` body — relay fork + hub-heartbeat state files. */
const RELAY_HEALTH = {
  relay: {
    connected: true,
    active: true,
    reconnectAttempts: 2,
    lastDisconnectTime: ago(3 * 86_400),
    activeSessions: 3,
    lastConnectError: 'hub handshake timed out after 10s',
    lastConnectErrorAt: ago(3 * 86_400 - 40),
    stale: false,
  },
  hub: {
    lastSuccessfulHeartbeat: ago(120),
    consecutiveFailures: 0,
    lastLatencyMs: 180,
    isEnrolled: true,
    enrollmentExpiresAt: ago(-30 * 86_400),
    stale: false,
  },
};

/**
 * The Network Latency card's history, oldest first. Each entry carries a
 * DISTINCT `measuredAt` on purpose: `RemoteAccessPage` dedupes samples by that
 * timestamp (S251), so re-serving one body three times draws ONE bar. The
 * harness polls the section three times (expand + two Refresh) and the LAST
 * entry repeats forever, which is what the page does with a real fork that has
 * stopped writing.
 *
 * The three readings are chosen to cover every bar class in one baseline:
 * `bad` (>500ms), `good` (<100ms) and `warn` (100–500ms).
 */
const NETWORK_SAMPLES = [
  { latencyMs: 540, status: 'bad', measuredAt: ago(300) },
  { latencyMs: 62, status: 'healthy', measuredAt: ago(180) },
  { latencyMs: 180, status: 'degraded', measuredAt: ago(60) },
] as const;

/**
 * Resolve once every card inside `root` has left its skeleton (no
 * `.phlix-skel*` node remains) and one extra frame has painted the replacement.
 *
 * The fixture answers synchronously, so this is only waiting out Vue's own
 * render ticks — it never touches the network. A harness sets its `data-ready`
 * flag on this promise and Playwright waits on that flag, so a baseline can
 * never capture a half-loaded card.
 */
export async function waitForAdminLoad(root: Element | null): Promise<void> {
  const skeletonSelector = '.phlix-skel, .phlix-skel-text';
  for (let frame = 0; frame < 120; frame += 1) {
    const pending = root === null ? null : root.querySelector(skeletonSelector);
    if (pending === null) break;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

/** Build the offline admin `ApiClient` both admin harnesses inject. */
export function makeAdminMockClient(): ApiClient {
  let networkPoll = 0;
  const get = async (endpoint: string, params?: Record<string, string>): Promise<unknown> => {
    switch (endpoint) {
      case '/api/v1/admin/dashboard/now-playing':
        return { success: true, data: NOW_PLAYING };
      case '/api/v1/admin/dashboard/top-users':
        return { success: true, data: TOP_USERS };
      case '/api/v1/admin/dashboard/top-media':
        return { success: true, data: TOP_MEDIA };
      case '/api/v1/admin/dashboard/storage':
        return { success: true, data: { items: STORAGE } };
      case '/api/v1/admin/dashboard/activity':
        return { success: true, data: activityRows(Number(params?.limit ?? '20')) };
      case '/api/v1/admin/remote/hub/status':
        return HUB_STATUS;
      case '/api/v1/admin/remote/subdomain/status':
        return SUBDOMAIN_STATUS;
      case '/api/v1/admin/remote/relay/status':
        return RELAY_STATUS;
      case '/api/v1/admin/remote/portforward/status':
        return PORT_FORWARD_STATUS;
      case '/api/v1/admin/remote/portforward/candidates':
        return HOSTNAME_CANDIDATES;
      case '/api/v1/health/relay':
        // ui-once-001: flat body, resolved raw. `get()` returns the parsed body
        // (`Promise<T>`) and the server wraps NOTHING here, so the old
        // `{ data: RELAY_HEALTH }` wrapper fed the mapper a record whose only
        // key was `data` — `relay`/`hub` were undefined and the panel degraded
        // to its all-defaults view. The dashboard cases above keep their
        // `{ success, data }` wrapper because those mappers DO read `{ data }`.
        return RELAY_HEALTH;
      case '/api/v1/health/network': {
        const sample = NETWORK_SAMPLES[Math.min(networkPoll, NETWORK_SAMPLES.length - 1)];
        networkPoll += 1;
        return { ...sample, stale: false };
      }
      default:
        throw new Error(`unexpected admin visual-harness GET ${endpoint}`);
    }
  };
  // No harness clicks a mutating control, so every write verb is an inert ack —
  // present so an accidental interaction cannot throw into a toast mid-capture.
  const ack = async (): Promise<unknown> => ({ success: true });
  return { get, post: ack, put: ack, patch: ack, delete: ack } as unknown as ApiClient;
}
