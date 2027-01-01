<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin DashboardPage (RA.2) — the server stats dashboard, ported from the
 * deleted React `DashboardPage` onto the `@phlix/ui` primitives. Five cards:
 * Now playing (live sessions + progress bars, auto-refreshing every 30s), Top
 * Users (leaderboard), Top Media (ranked list), Storage (per-type breakdown),
 * and Recent Activity (event feed with load-more). A 7d/30d/90d range filter
 * drives the top-users + top-media queries. Errors surface as toasts; the
 * now-playing refresh timer clears on unmount.
 */
import { ref, computed, watch, onMounted, onBeforeUnmount, inject, type ComputedRef } from 'vue';
import { ApiClient } from '../../api/client';
import {
  ACTIVITY_LIMIT_CAP,
  AdminDashboardApi,
  type ActivityEvent,
  type NowPlayingItem,
  type StorageSummary,
  type TopMedia,
  type TopUser,
} from '../../api/admin/dashboard';
import { useToastStore } from '../../stores/useToastStore';
import { pluralCount } from '../../utils/plural';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import Badge from '../../components/ui/Badge.vue';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import Button from '../../components/ui/Button.vue';
import Select from '../../components/ui/Select.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import type { SelectOptionInput } from '../../components/ui/listbox';

const ACTIVITY_PAGE_SIZE = 20;
const NOW_PLAYING_REFRESH_MS = 30_000;

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'error' | 'info';

const props = defineProps<{
  /** Inject a pre-built API client for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const api = new AdminDashboardApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);
const toasts = useToastStore();

// ---------------------------------------------------------------------------
// Formatting helpers (ported from the React source)
// ---------------------------------------------------------------------------

/** Format seconds as "Xh Ym" or "Xm" (dash glyph if 0). */
function formatDuration(seconds: number): string {
  if (seconds === 0) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/** Format bytes as a human-readable string (B/KB/MB/GB/TB). */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

/** Return a relative time string like "2m ago". */
function relativeTime(isoDate: string): string {
  const t = new Date(isoDate).getTime();
  if (!Number.isFinite(t)) return '';
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

/** Media-type badge tone. */
function mediaTypeTone(type: string): BadgeTone {
  switch ((type ?? '').toLowerCase()) {
    case 'movie':
      return 'accent';
    case 'series':
      return 'success';
    case 'photo':
      return 'warning';
    case 'audiobook':
      return 'info';
    default:
      return 'neutral';
  }
}

/** Event-type badge tone. */
function eventTypeTone(eventType: string): BadgeTone {
  switch ((eventType ?? '').toLowerCase()) {
    case 'playback':
      return 'accent';
    case 'library':
      return 'success';
    default:
      return 'neutral';
  }
}

// ---------------------------------------------------------------------------
// Date-range filter (drives top-users + top-media)
// ---------------------------------------------------------------------------

const RANGE_OPTIONS: SelectOptionInput[] = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
];
const dateRange = ref<number>(30);

// ---------------------------------------------------------------------------
// Section data + loading state
// ---------------------------------------------------------------------------

const nowPlaying = ref<NowPlayingItem[]>([]);
const topUsers = ref<TopUser[]>([]);
const topMedia = ref<TopMedia[]>([]);
const storage = ref<StorageSummary[]>([]);
const activity = ref<ActivityEvent[]>([]);

const loadingNowPlaying = ref(true);
const loadingTopUsers = ref(true);
const loadingTopMedia = ref(true);
const loadingStorage = ref(true);
const loadingActivity = ref(true);
const loadingMoreActivity = ref(false);
const activityHasMore = ref(true);

// Per-section in-body error state (null = no error). On a load failure each
// section shows a recoverable EmptyState instead of going blank/silent.
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const NOW_PLAYING_LOAD_ERROR = "Couldn’t load now playing";
const TOP_USERS_LOAD_ERROR = "Couldn’t load top users";
const TOP_MEDIA_LOAD_ERROR = "Couldn’t load top media";
const STORAGE_LOAD_ERROR = "Couldn’t load storage";
const ACTIVITY_LOAD_ERROR = "Couldn’t load activity";
const nowPlayingError = ref<string | null>(null);
const topUsersError = ref<string | null>(null);
const topMediaError = ref<string | null>(null);
const storageError = ref<string | null>(null);
const activityError = ref<string | null>(null);

const totalTranscodeCache = computed(() =>
  storage.value.reduce((sum, s) => sum + s.transcode_cache_bytes, 0),
);

// ---------------------------------------------------------------------------
// Fetchers
// ---------------------------------------------------------------------------

/**
 * phlix-ui-admin-017 — sequencing lane for the now-playing card, shared by
 * the Retry button and the auto-refresh timer (the timer fires the same
 * fetcher with `quiet = true` so its anti-spam streak semantics stay).
 * Without sequencing, a slow initial/Retry read whose response arrives after
 * two timer ticks lets the OLDEST payload replace the card's data (and its
 * rejection toasts over the freshly-reloaded card). Only the newest run's
 * continuation touches the card now.
 */
const nowPlayingFetch = useSequencedFetch();

/**
 * phlix-ui-admin-017 — sequencing lane for the top-users section.
 *
 * The date-range control (watch(dateRange) below) fires a fresh GET on every
 * flip; unsequenced, an older window's slow response landing last overwrote
 * the newer range's rows — and its rejection stamped an error over a healthy
 * section. Capturing `days` at entry plus this lane makes the newest flip
 * authoritative.
 */
const topUsersFetch = useSequencedFetch();

/** phlix-ui-admin-017 — sequencing lane for the top-media section (same range race). */
const topMediaFetch = useSequencedFetch();

/** phlix-ui-admin-017 — sequencing lane for the storage card (Retry vs initial load). */
const storageFetch = useSequencedFetch();

/**
 * phlix-ui-admin-017 — sequencing lane for the activity feed.
 *
 * Append (load-more) and replace (initial/Retry) runs share ONE lane: they
 * write the same list, so a superseded load-more must not splice stale rows
 * under a newer window, and a stale initial read must not blank a window the
 * operator already extended.
 */
const activityFetch = useSequencedFetch();

async function fetchNowPlaying(quiet = false): Promise<void> {
  if (!quiet) nowPlayingError.value = null;
  await nowPlayingFetch.run(() => api.getNowPlaying(), {
    apply: (data) => {
      nowPlaying.value = data;
      // A successful (re)load clears any prior error state — initial or timer arm.
      nowPlayingError.value = null;
      nowPlayingFailureStreak = 0;
    },
    fail: (e) => {
      if (quiet) {
        // Timer arm: never toasts (admin-024) — the streak threshold surfaces
        // the failure through the card's in-body error state instead.
        nowPlayingFailureStreak += 1;
        if (nowPlayingFailureStreak >= NOW_PLAYING_ERROR_STREAK) {
          nowPlayingError.value = wireErrorLine(e, NOW_PLAYING_LOAD_ERROR, config?.locale);
        }
      } else {
        nowPlayingError.value = wireErrorLine(e, NOW_PLAYING_LOAD_ERROR, config?.locale);
        toasts.error(nowPlayingError.value);
      }
    },
    settle: () => {
      loadingNowPlaying.value = false;
    },
  });
}

async function fetchTopUsers(days: number): Promise<void> {
  loadingTopUsers.value = true;
  topUsersError.value = null;
  await topUsersFetch.run(() => api.getTopUsers(10, days), {
    apply: (data) => {
      topUsers.value = data;
    },
    fail: (e) => {
      topUsersError.value = wireErrorLine(e, TOP_USERS_LOAD_ERROR, config?.locale);
      toasts.error(topUsersError.value);
    },
    settle: () => {
      loadingTopUsers.value = false;
    },
  });
}

async function fetchTopMedia(days: number): Promise<void> {
  loadingTopMedia.value = true;
  topMediaError.value = null;
  await topMediaFetch.run(() => api.getTopMedia(10, days), {
    apply: (data) => {
      topMedia.value = data;
    },
    fail: (e) => {
      topMediaError.value = wireErrorLine(e, TOP_MEDIA_LOAD_ERROR, config?.locale);
      toasts.error(topMediaError.value);
    },
    settle: () => {
      loadingTopMedia.value = false;
    },
  });
}

async function fetchStorage(): Promise<void> {
  storageError.value = null;
  await storageFetch.run(() => api.getStorage(), {
    apply: (data) => {
      storage.value = data;
    },
    fail: (e) => {
      storageError.value = wireErrorLine(e, STORAGE_LOAD_ERROR, config?.locale);
      toasts.error(storageError.value);
    },
    settle: () => {
      loadingStorage.value = false;
    },
  });
}

/**
 * phlix-ui-admin-003 (S-ui-admin-08) — limit-only activity cursor.
 *
 * The server endpoint is a WINDOW, not an offset page: DashboardController::
 * activity() reads ONLY `limit` (clamped 1..100) and DashboardService::
 * getRecentActivity() slices the top `limit` merged rows — so every load-more
 * re-fetches the whole top-N window and repeats rows already on screen.
 * Three consequences, each pinned by DashboardPage.test.ts:
 *  - APPEND dedupes on event.id (activitySeen); a repeated row never lands twice.
 *  - HAS_MORE is judged cursor-honestly (zero-novel / short-window /
 *    window-cap arms), not by the old `data.length === ACTIVITY_PAGE_SIZE`
 *    equality that flipped false on the second page and killed pagination early.
 *  - The window STOPS growing at ACTIVITY_LIMIT_CAP (100): past it the server
 *    silently clamps, so further requests would re-send the same top 100 rows
 *    forever (the old unbounded `length + 20` growth). Offset is NOT used —
 *    the endpoint structurally cannot page past the cap (verified against
 *    phlix-server 2026-11-29; see ADMIN-08-VERDICT — finding asked for offset,
 *    server cannot honor it, limit-only cursor shipped instead).
 */
let activityWindow = 0;
const activitySeen = new Set<string>();

/** True when the cursor can show no more rows (hasMore = !result). */
function activityCursorExhausted(requested: number, returned: number, novel: number): boolean {
  if (novel === 0) return true; // re-fetched window added nothing => nothing below
  if (returned < requested) return true; // server returned less than asked => source dry
  if (requested >= ACTIVITY_LIMIT_CAP) return true; // window at server ceiling => not pageable
  return false;
}

async function fetchActivity(limit: number, append = false): Promise<void> {
  const requested = Math.min(Math.max(1, limit), ACTIVITY_LIMIT_CAP);
  if (append) {
    loadingMoreActivity.value = true;
  } else {
    loadingActivity.value = true;
    activityError.value = null;
  }
  await activityFetch.run(() => api.getActivity(requested), {
    apply: (data) => {
      if (append) {
        const novel = data.filter((e) => !activitySeen.has(e.id));
        for (const e of novel) activitySeen.add(e.id);
        activity.value = [...activity.value, ...novel];
        activityHasMore.value = !activityCursorExhausted(requested, data.length, novel.length);
      } else {
        activity.value = data;
        activitySeen.clear();
        for (const e of data) activitySeen.add(e.id);
        activityHasMore.value = !activityCursorExhausted(requested, data.length, data.length);
      }
      activityWindow = requested;
    },
    fail: (e) => {
      const msg = wireErrorLine(e, ACTIVITY_LOAD_ERROR, config?.locale);
      // A failed "load more" keeps the already-loaded list (toast only); only an
      // initial-load failure replaces the body with the in-body error state.
      if (!append) activityError.value = msg;
      toasts.error(msg);
    },
    settle: () => {
      loadingActivity.value = false;
      loadingMoreActivity.value = false;
    },
  });
}

function loadMoreActivity(): void {
  void fetchActivity(Math.min(activityWindow + ACTIVITY_PAGE_SIZE, ACTIVITY_LIMIT_CAP), true);
}

// ---------------------------------------------------------------------------
// Lifecycle: initial load, range refetch, now-playing auto-refresh
// ---------------------------------------------------------------------------

let refreshTimer: ReturnType<typeof setInterval> | null = null;

/**
 * phlix-ui-admin-024 — background-poll discipline for the now-playing card,
 * on the `failureStreak` idiom (LogsPage.vue precedent). Consecutive refresh
 * failures accumulate here; a SUCCESSFUL tick resets the streak and clears
 * the error. Chosen semantics (documented per the finding's tension):
 * threshold 2 — exactly ONE transient blip stays silent so the live card
 * survives it, but the SECOND consecutive failure sets the existing
 * nowPlayingError ref, which the card already renders through its in-body
 * error path — a permanently failing endpoint can no longer hide as stale
 * data forever. Setting that ref is DESTRUCTIVE here (it swaps the list for
 * an EmptyState), unlike LogsPage's additive toolbar note which alerts on
 * the first failure, so the conservative blip-tolerant reading governs; the
 * timer itself still NEVER toasts (the original anti-spam rule holds).
 * At/above the threshold EVERY failing tick re-asserts the error, so a
 * mid-streak Retry success that clears the card is re-surfaced on the next
 * failed tick instead of silently reverting to stale data.
 */
const NOW_PLAYING_ERROR_STREAK = 2;
let nowPlayingFailureStreak = 0;

// ---------------------------------------------------------------------------
// Visibility-aware polling: pause the now-playing refresh timer when the tab
// is hidden to avoid wasting CPU/bandwidth and restart it when visible again.
// ---------------------------------------------------------------------------

function pauseRefresh(): void {
  if (refreshTimer !== null) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
}

function resumeRefresh(): void {
  if (refreshTimer === null) {
    // The tick runs the SAME sequenced fetcher as the Retry button (admin-024
    // streak semantics preserved via the quiet arm; admin-017 sequencing means
    // a slow tick can no longer land over a fresher Retry answer or vice versa).
    refreshTimer = setInterval(() => void fetchNowPlaying(true), NOW_PLAYING_REFRESH_MS);
  }
}

function handleVisibilityChange(): void {
  if (document.hidden) {
    pauseRefresh();
  } else {
    resumeRefresh();
  }
}

watch(dateRange, (days) => {
  void fetchTopUsers(days);
  void fetchTopMedia(days);
});

onMounted(() => {
  void fetchNowPlaying();
  void fetchStorage();
  void fetchActivity(ACTIVITY_PAGE_SIZE);
  void fetchTopUsers(dateRange.value);
  void fetchTopMedia(dateRange.value);
  resumeRefresh();
  document.addEventListener('visibilitychange', handleVisibilityChange);
});

onBeforeUnmount(() => {
  pauseRefresh();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});
</script>

<template>
  <section class="admin-dash" aria-labelledby="dash-heading">
    <header class="admin-dash__head">
      <h1 id="dash-heading" class="admin-dash__title">Dashboard</h1>
      <Select
        :model-value="dateRange"
        :options="RANGE_OPTIONS"
        label="Date range"
        class="admin-dash__range"
        @update:model-value="(v) => (dateRange = Number(v))"
      />
    </header>

    <PageHint :links="adminPageHelp.dashboard.links" :details="adminPageHelp.dashboard.details">
      A live overview of your server. The cards show <strong>who’s watching right now</strong>,
      your <strong>top users</strong> and <strong>most-watched titles</strong>, current
      <strong>storage use</strong>, and a feed of <strong>recent activity</strong>. Use the
      <strong>Date range</strong> menu to switch the top-users and top-media stats between the
      last 7, 30, or 90 days.
    </PageHint>

    <div class="admin-dash__grid">
      <!-- Now playing -->
      <section class="admin-dash__card" aria-labelledby="np-heading">
        <header class="admin-dash__card-head">
          <h2 id="np-heading" class="admin-dash__card-title">Now playing</h2>
          <Badge
            v-if="nowPlaying.length > 0"
            tone="accent"
            :label="pluralCount(nowPlaying.length, 'active session', 'active sessions')"
          >
            {{ nowPlaying.length }}
          </Badge>
        </header>
        <div v-if="loadingNowPlaying" class="admin-dash__skel"><Skeleton variant="text" :lines="4" /></div>
        <EmptyState v-else-if="nowPlayingError" icon="alert" :title="NOW_PLAYING_LOAD_ERROR" :description="nowPlayingError && nowPlayingError !== NOW_PLAYING_LOAD_ERROR ? nowPlayingError : undefined" role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchNowPlaying()">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState v-else-if="nowPlaying.length === 0" icon="play" title="No active sessions" />
        <ul v-else class="admin-dash__np-list" role="list">
          <li v-for="item in nowPlaying" :key="item.session_id" class="admin-dash__np-item">
            <div class="admin-dash__np-info">
              <span class="admin-dash__np-user">{{ item.user_name }}</span>
              <span class="admin-dash__np-mtitle" :title="item.media_title">{{ item.media_title }}</span>
              <Badge :tone="mediaTypeTone(item.media_type)">{{ item.media_type }}</Badge>
            </div>
            <div class="admin-dash__np-progress">
              <div
                class="admin-dash__bar"
                role="progressbar"
                :aria-valuenow="item.progress_percent"
                :aria-valuemin="0"
                :aria-valuemax="100"
              >
                <div class="admin-dash__bar-fill" :style="{ width: `${item.progress_percent}%` }" />
              </div>
              <span class="admin-dash__np-pct">{{ item.progress_percent }}%</span>
            </div>
          </li>
        </ul>
      </section>

      <!-- Top Users -->
      <section class="admin-dash__card" aria-labelledby="tu-heading">
        <header class="admin-dash__card-head">
          <h2 id="tu-heading" class="admin-dash__card-title">Top users</h2>
        </header>
        <div v-if="loadingTopUsers" class="admin-dash__skel"><Skeleton variant="text" :lines="4" /></div>
        <EmptyState v-else-if="topUsersError" icon="alert" :title="TOP_USERS_LOAD_ERROR" :description="topUsersError && topUsersError !== TOP_USERS_LOAD_ERROR ? topUsersError : undefined" role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchTopUsers(dateRange)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState v-else-if="topUsers.length === 0" icon="user" title="No user data yet" />
        <div v-else class="admin__table-wrap">
          <table class="admin-dash__table" aria-label="Top users leaderboard">
            <thead>
              <tr>
                <th scope="col" class="admin-dash__rank">#</th>
                <th scope="col">User</th>
                <th scope="col">Watch time</th>
                <th scope="col">Plays</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(u, i) in topUsers" :key="u.user_id">
                <td class="admin-dash__rank">{{ i + 1 }}</td>
                <td>{{ u.user_name }}</td>
                <td>{{ formatDuration(u.total_watch_time_seconds) }}</td>
                <td>{{ u.play_count }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Top Media -->
      <section class="admin-dash__card" aria-labelledby="tm-heading">
        <header class="admin-dash__card-head">
          <h2 id="tm-heading" class="admin-dash__card-title">Top media</h2>
        </header>
        <div v-if="loadingTopMedia" class="admin-dash__skel"><Skeleton variant="text" :lines="4" /></div>
        <EmptyState v-else-if="topMediaError" icon="alert" :title="TOP_MEDIA_LOAD_ERROR" :description="topMediaError && topMediaError !== TOP_MEDIA_LOAD_ERROR ? topMediaError : undefined" role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchTopMedia(dateRange)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState v-else-if="topMedia.length === 0" icon="film" title="No media data yet" />
        <ol v-else class="admin-dash__media-list" role="list">
          <li v-for="(m, i) in topMedia" :key="m.media_item_id" class="admin-dash__media-item">
            <span class="admin-dash__media-rank">{{ i + 1 }}</span>
            <RouterLink
              v-if="m.media_item_id"
              :to="`/app/media/${m.media_item_id}`"
              class="admin-dash__media-info admin-dash__media-info--link"
            >
              <span class="admin-dash__media-title" :title="m.media_title">{{ m.media_title }}</span>
              <Badge :tone="mediaTypeTone(m.media_type)">{{ m.media_type }}</Badge>
            </RouterLink>
            <span v-else class="admin-dash__media-info">
              <span class="admin-dash__media-title" :title="m.media_title">{{ m.media_title }}</span>
              <Badge :tone="mediaTypeTone(m.media_type)">{{ m.media_type }}</Badge>
            </span>
            <div class="admin-dash__media-stats">
              <span>{{ m.play_count }} plays</span>
              <span>{{ formatDuration(m.total_duration_seconds) }}</span>
            </div>
          </li>
        </ol>
      </section>

      <!-- Storage -->
      <section class="admin-dash__card admin-dash__card--full" aria-labelledby="st-heading">
        <header class="admin-dash__card-head">
          <h2 id="st-heading" class="admin-dash__card-title">Storage</h2>
        </header>
        <div v-if="loadingStorage" class="admin-dash__skel"><Skeleton variant="text" :lines="3" /></div>
        <EmptyState v-else-if="storageError" icon="alert" :title="STORAGE_LOAD_ERROR" :description="storageError && storageError !== STORAGE_LOAD_ERROR ? storageError : undefined" role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchStorage">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState v-else-if="storage.length === 0" icon="image" title="No storage data" />
        <template v-else>
          <div class="admin-dash__storage-grid">
            <div v-for="s in storage" :key="s.media_type" class="admin-dash__storage-card">
              <Badge :tone="mediaTypeTone(s.media_type)">{{ s.media_type }}</Badge>
              <div class="admin-dash__storage-count">{{ pluralCount(s.item_count, 'item', 'items', { formatNumber: true }) }}</div>
              <div class="admin-dash__storage-size">{{ formatBytes(s.total_bytes) }}</div>
            </div>
          </div>
          <p v-if="totalTranscodeCache > 0" class="admin-dash__storage-note">
            Transcode cache: {{ formatBytes(totalTranscodeCache) }}
          </p>
        </template>
      </section>

      <!-- Recent Activity -->
      <section class="admin-dash__card admin-dash__card--full" aria-labelledby="act-heading">
        <header class="admin-dash__card-head">
          <h2 id="act-heading" class="admin-dash__card-title">Recent activity</h2>
        </header>
        <div v-if="loadingActivity" class="admin-dash__skel"><Skeleton variant="text" :lines="5" /></div>
        <EmptyState v-else-if="activityError" icon="alert" :title="ACTIVITY_LOAD_ERROR" :description="activityError && activityError !== ACTIVITY_LOAD_ERROR ? activityError : undefined" role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchActivity(ACTIVITY_PAGE_SIZE)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState v-else-if="activity.length === 0" icon="list" title="No recent activity" />
        <div v-else class="admin-dash__activity">
          <ul class="admin-dash__activity-list" role="list">
            <li v-for="e in activity" :key="e.id" class="admin-dash__activity-item">
              <Badge :tone="eventTypeTone(e.event_type)">{{ e.event_type }}</Badge>
              <span class="admin-dash__activity-user">{{ e.user_name }}</span>
              <span class="admin-dash__activity-title" :title="e.media_title">{{ e.media_title }}</span>
              <time class="admin-dash__activity-time" :datetime="e.created_at" :title="e.created_at">
                {{ relativeTime(e.created_at) }}
              </time>
            </li>
          </ul>
          <Button
            v-if="activityHasMore"
            variant="outline"
            size="sm"
            :loading="loadingMoreActivity"
            @click="loadMoreActivity"
          >
            Load more
          </Button>
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.admin-dash {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-6);
}
.admin-dash__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.admin-dash__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.admin-dash__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--space-5);
}
.admin-dash__card {
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--surface-1, var(--surface));
  border: 1px solid var(--border-subtle);
}
.admin-dash__card--full {
  grid-column: 1 / -1;
}
.admin-dash__card-head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.admin-dash__card-title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.admin-dash__skel {
  padding-block: var(--space-2);
}

/* Now playing */
.admin-dash__np-list,
.admin-dash__media-list,
.admin-dash__activity-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.admin-dash__np-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.admin-dash__np-info {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
.admin-dash__np-user {
  font-weight: var(--font-semibold);
  color: var(--text);
}
.admin-dash__np-mtitle,
.admin-dash__media-title,
.admin-dash__activity-title {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text-muted);
}
.admin-dash__np-progress {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.admin-dash__bar {
  flex: 1;
  height: 0.4rem;
  border-radius: var(--radius-full);
  background: var(--surface-3);
  overflow: hidden;
}
.admin-dash__bar-fill {
  height: 100%;
  background: var(--accent);
  border-radius: var(--radius-full);
}
.admin-dash__np-pct {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
}

/* Tables */
.admin-dash__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.admin-dash__table th {
  text-align: start;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.admin-dash__table td {
  padding: var(--space-2) var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
}
.admin-dash__rank {
  width: 2rem;
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
}

/* Top Media */
.admin-dash__media-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.admin-dash__media-rank {
  width: 1.5rem;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
}
.admin-dash__media-info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.admin-dash__media-info--link {
  text-decoration: none;
  color: inherit;
}
.admin-dash__media-info--link:hover .admin-dash__media-title {
  color: var(--accent);
  text-decoration: underline;
}
.admin-dash__media-stats {
  display: flex;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--text-subtle);
  white-space: nowrap;
}

/* Storage */
.admin-dash__storage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: var(--space-3);
}
.admin-dash__storage-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
}
.admin-dash__storage-count {
  font-size: var(--text-sm);
  color: var(--text-muted);
}
.admin-dash__storage-size {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-variant-numeric: tabular-nums;
  color: var(--text);
}
.admin-dash__storage-note {
  margin-top: var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-subtle);
}

/* Activity */
.admin-dash__activity {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.admin-dash__activity-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
.admin-dash__activity-user {
  font-weight: var(--font-semibold);
  color: var(--text);
}
.admin-dash__activity-time {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  white-space: nowrap;
}
</style>
