<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin MetricsPage (S3) — live server traffic graphs powered by ApexCharts.
 * Four charts + two tables:
 *   1. Area chart  — bandwidth in/out (Mbps) from history data
 *   2. Line chart  — p50 / p95 / p99 latency from history data
 *   3. Line+bar chart — request rate + error rate from history data
 *   4. Connections table — live connections with inline throughput bars
 *   5. Slow-routes table — top N routes by max latency
 *
 * Polling: snapshot + connections every 5s; history + routes every 15s.
 * Scope (S-ui-admin-15): the server's /admin/metrics/* endpoints take no
 * server_id parameter, so every number here describes the backend instance
 * answering the request — the page states that label instead of offering a
 * server picker that could not affect the charts (phlix-ui-admin-015).
 * ApexCharts and vue3-apexcharts are lazy-imported so they stay in their
 * own chunk and do not bloat the main bundle for users who never visit this page.
 *
 * UI-3.4 [U-B4] — apex dedupe: we import the `vue3-apexcharts/core` wrapper, NOT
 * the default `vue3-apexcharts` entry. The default entry carries a dynamic
 * `import("./apexcharts.ssr.esm-*.js")` — a self-contained ~626 KB SSR copy of
 * ApexCharts for the onServerPrefetch/SSR path — that Rollup always emits as a
 * chunk. Phlix is a client-only SPA that never server-prefetches, so that copy is
 * dead weight AND double-ships alongside the browser build. The `/core` wrapper
 * instead statically imports `apexcharts/core` (the browser build) and bundles a
 * SINGLE apex copy. See vite.config.ts (apexcharts is NOT externalized so the one
 * copy is self-contained in dist) and src/__tests__/dist-apex-dedupe.test.ts.
 */
import { ref, computed, onMounted, onBeforeUnmount, inject, type ComputedRef } from 'vue';
import { ApiClient } from '../../api/client';
import {
  AdminMetricsApi,
  type MetricsSnapshot,
  type MetricsHistoryBucket,
  type MetricsConnection,
  type MetricsRoute,
} from '../../api/admin/metrics';
import { useToastStore } from '../../stores/useToastStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useThemesStore } from '../../stores/useThemesStore';
import { isBuiltInThemeId } from '../../composables/themeTokens';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import { useMessages } from '../../composables/useMessages';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import Button from '../../components/ui/Button.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Badge from '../../components/ui/Badge.vue';
import NetworkHealthIndicator from '../../components/NetworkHealthIndicator.vue';
import { defineAsyncComponent } from 'vue';

// UI-3.4 [U-B4] — register the chart types this page renders.
//
// `vue3-apexcharts/core` statically imports `apexcharts/core`, the browser build
// that ships with ZERO chart types registered (that is how it stays a single
// deduped copy). MetricsPage renders `area` and `line` charts, so without an
// explicit registration `ApexCharts` throws at render time:
//   `chart type "area" is not registered. Import it via ApexCharts.use()`.
// (The build-only dedupe assertion never renders, so it cannot catch this.)
//
// `apexcharts/line` is a side-effect module that re-imports `apexcharts/core`
// (the SAME singleton the wrapper uses — NO second apex copy, so the single-chunk
// dedupe is preserved) and calls `ApexCharts.use({ line, area, scatter, bubble,
// rangeArea })`, registering BOTH types MetricsPage uses. It is explicitly listed
// in apexcharts' package.json `sideEffects` (`./dist/*.esm.js`) so bundlers will
// NOT tree-shake this bare import. See src/pages/admin/MetricsPage.apex-registration.test.ts
// (registration guard) and src/__tests__/dist-apex-dedupe.test.ts (single-chunk guard).
import 'apexcharts/line';

// Lazy-load the ApexCharts wrapper so the library lands in its own chunk.
// Use the `/core` entry (browser build via `apexcharts/core`) — NOT the default
// entry, which would drag in the ~626 KB `apexcharts.ssr.esm-*` SSR copy (UI-3.4).
const VueApexCharts = defineAsyncComponent(() => import('vue3-apexcharts/core'));

// ---------------------------------------------------------------------------
// Props / API setup
// ---------------------------------------------------------------------------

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
const api = new AdminMetricsApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);
const toasts = useToastStore();
// S-admin-040 (ui-admin-065): the chart legends are localized chrome — the
// series names below resolve through the message catalog.
const { t } = useMessages();

// ---------------------------------------------------------------------------
// Polling intervals
// ---------------------------------------------------------------------------

const SNAPSHOT_POLL_MS = 5_000;
const HISTORY_POLL_MS = 15_000;

let snapshotTimer: ReturnType<typeof setInterval> | null = null;
let connectionsTimer: ReturnType<typeof setInterval> | null = null;
let historyTimer: ReturnType<typeof setInterval> | null = null;
let routesTimer: ReturnType<typeof setInterval> | null = null;

// ---------------------------------------------------------------------------
// Section data
// ---------------------------------------------------------------------------

const snapshot = ref<MetricsSnapshot | null>(null);
const history = ref<MetricsHistoryBucket[]>([]);
const connections = ref<MetricsConnection[]>([]);
const routes = ref<MetricsRoute[]>([]);

const loadingSnapshot = ref(true);
const loadingHistory = ref(true);
const loadingConnections = ref(true);
const loadingRoutes = ref(true);

const snapshotError = ref<string | null>(null);
const historyError = ref<string | null>(null);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const CONNECTIONS_LOAD_ERROR = "Couldn’t load connections";
const ROUTES_LOAD_ERROR = "Couldn’t load routes";
const connectionsError = ref<string | null>(null);
const routesError = ref<string | null>(null);

// ---------------------------------------------------------------------------
// Chart series helpers
// ---------------------------------------------------------------------------

/** Convert bytes/s to Mbps (megaBITS/s): bytes×8 ÷ 1e6. */
function bpsToMbps(bps: number): number {
  return (bps * 8) / 1_000_000;
}

/** Parse a server datetime bucket ("Y-m-d H:i:s" UTC wall-clock) to epoch ms, or NaN. */
function bucketToMs(bucket: string): number {
  // The server emits UTC wall-clock strings (FROM_UNIXTIME on a UTC session);
  // a bare Date.parse would re-anchor them to the operator's local zone and
  // shift every label by the tz offset. Normalise the canonical bare shape to
  // ISO with a 'Z' marker so it parses as UTC in all engines; anything else
  // falls back to the plain ISO parse. Invalid strings still yield NaN.
  const iso = bucket.replace(' ', 'T');
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(iso)
    ? Date.parse(`${iso}Z`)
    : Date.parse(iso);
}

/** History bucket timestamps as clock strings for the ApexCharts xaxis. */
const historyLabels = computed<string[]>(() =>
  history.value.map((b) => {
    const ms = bucketToMs(b.bucket);
    const d = new Date(Number.isFinite(ms) ? ms : 0);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }),
);

/** Bandwidth area chart series. */
const bandwidthSeries = computed(() => [
  {
    name: t('admin.metrics.inMbps'),
    data: history.value.map((b) => Number(bpsToMbps(b.bytes_in).toFixed(3))),
  },
  {
    name: t('admin.metrics.outMbps'),
    data: history.value.map((b) => Number(bpsToMbps(b.bytes_out).toFixed(3))),
  },
]);

/** Latency line chart series (ms). p50/p95 stay literal: percentile notation,
 * not prose (ui-admin-065 carve-out). */
const latencySeries = computed(() => [
  { name: 'p50', data: history.value.map((b) => b.p50_ms) },
  { name: 'p95', data: history.value.map((b) => b.p95_ms) },
]);

/** Request + error rate chart series. */
const requestSeries = computed(() => [
  { name: t('admin.metrics.requests'), data: history.value.map((b) => b.requests) },
  { name: t('admin.metrics.errors'), data: history.value.map((b) => b.errors) },
]);

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

/** Format bytes/s as Mbps. */
function formatMbps(bps: number): string {
  return `${bpsToMbps(bps).toFixed(2)} Mbps`;
}

/** Format a Unix timestamp (seconds) as a relative time string. */
function relativeTime(epochSeconds: number): string {
  const diff = Math.floor((Date.now() / 1000) - epochSeconds);
  if (diff < 60) return `${diff}s ago`;
  const m = Math.floor(diff / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

/** "Started" cell: a server datetime string → relative time, or "—" if unparseable. */
function openedAgo(openedAt: string): string {
  const ms = bucketToMs(openedAt);
  if (!Number.isFinite(ms)) return '—';
  return relativeTime(Math.floor(ms / 1000));
}

/** ms tone: green under 100, yellow under 500, red otherwise. */
function latencyTone(ms: number): BadgeTone {
  if (ms < 100) return 'success';
  if (ms < 500) return 'warning';
  return 'error';
}

/** Method badge tone. */
function methodTone(method: string): BadgeTone {
  switch ((method ?? '').toUpperCase()) {
    case 'GET':
      return 'accent';
    case 'POST':
      return 'success';
    case 'PUT':
    case 'PATCH':
      return 'warning';
    case 'DELETE':
      return 'error';
    default:
      return 'neutral';
  }
}

// ---------------------------------------------------------------------------
// Fetchers
// ---------------------------------------------------------------------------

/**
 * phlix-ui-admin-010 — background-poll failure discipline, adopted from the
 * LogsPage UI-M18/CU-116 idiom (that file's `failureStreak` is the model):
 *   • every fetcher counts its own CONSECUTIVE failures; a background tick
 *     toasts only on the 0→1 transition of its streak, so a sustained backend
 *     outage costs ONE toast per section instead of one toast per 5s/15s tick
 *     (the old six-unconditional-toasters storm evicted the bounded UI-M18
 *     stack and spammed the operator);
 *   • a failed tick NEVER blanks the section's inline error banner: the
 *     *Error refs are cleared on SUCCESS only. A poll attempt used to null
 *     its own ref at entry and re-set it a request later, so the error
 *     EmptyState unmounted and remounted every cycle — last-good data and
 *     the error message now stay stable across failed ticks;
 *   • user-triggered calls pass `manual = true` (the Retry buttons; the
 *     server selector this arm also drove was removed by S-ui-admin-15) and
 *     always toast — the operator asked, the answer must
 *     be seen, matching LogsPage's manual arm.
 * Success resets the streak, so the NEXT outage announces itself again.
 */
const failureStreak: Record<'snapshot' | 'history' | 'connections' | 'routes', number> = {
  snapshot: 0,
  history: 0,
  connections: 0,
  routes: 0,
};

/**
 * phlix-ui-admin-017 — one sequencing lane per section.
 *
 * Every section here is written by BOTH its 5s/15s poll timer and its Retry
 * button (manual arm); unsequenced, an in-flight poll tick that resolves last
 * overwrites the fresher Retry answer — or, worse, a superseded tick's
 * rejection stamps the section's error banner / toasts under a view that has
 * already reloaded successfully. Each lane makes the newest run the only one
 * allowed to write the section's data, error, streak, or spinner.
 */
const snapshotFetch = useSequencedFetch();
const historyFetch = useSequencedFetch();
const connectionsFetch = useSequencedFetch();
const routesFetch = useSequencedFetch();

async function fetchSnapshot(manual = false): Promise<void> {
  await snapshotFetch.run(() => api.getSnapshot(60), {
    apply: (data) => {
      snapshot.value = data;
      snapshotError.value = null;
      failureStreak.snapshot = 0;
    },
    fail: (e) => {
      snapshotError.value = wireErrorLine(e, 'Couldn’t load metrics snapshot.', config?.locale);
      if (manual || failureStreak.snapshot === 0) {
        toasts.error(snapshotError.value);
      }
      failureStreak.snapshot++;
    },
    settle: () => {
      loadingSnapshot.value = false;
    },
  });
}

async function fetchHistory(manual = false): Promise<void> {
  await historyFetch.run(() => api.getHistory(60, 60), {
    apply: (data) => {
      history.value = data;
      historyError.value = null;
      failureStreak.history = 0;
    },
    fail: (e) => {
      historyError.value = wireErrorLine(e, 'Couldn’t load history.', config?.locale);
      if (manual || failureStreak.history === 0) {
        toasts.error(historyError.value);
      }
      failureStreak.history++;
    },
    settle: () => {
      loadingHistory.value = false;
    },
  });
}

async function fetchConnections(manual = false): Promise<void> {
  await connectionsFetch.run(() => api.getConnections(15), {
    apply: (data) => {
      connections.value = data;
      connectionsError.value = null;
      failureStreak.connections = 0;
    },
    fail: (e) => {
      connectionsError.value = wireErrorLine(e, CONNECTIONS_LOAD_ERROR, config?.locale);
      if (manual || failureStreak.connections === 0) {
        toasts.error(connectionsError.value);
      }
      failureStreak.connections++;
    },
    settle: () => {
      loadingConnections.value = false;
    },
  });
}

async function fetchRoutes(manual = false): Promise<void> {
  await routesFetch.run(() => api.getRoutes(15, 20), {
    apply: (data) => {
      routes.value = data;
      routesError.value = null;
      failureStreak.routes = 0;
    },
    fail: (e) => {
      routesError.value = wireErrorLine(e, ROUTES_LOAD_ERROR, config?.locale);
      if (manual || failureStreak.routes === 0) {
        toasts.error(routesError.value);
      }
      failureStreak.routes++;
    },
    settle: () => {
      loadingRoutes.value = false;
    },
  });
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Visibility-aware polling: pause timers when the tab is hidden to avoid
// wasting CPU/bandwidth and restart them when the tab becomes visible again.
// ---------------------------------------------------------------------------

function pausePolling(): void {
  if (snapshotTimer !== null) { clearInterval(snapshotTimer); snapshotTimer = null; }
  if (connectionsTimer !== null) { clearInterval(connectionsTimer); connectionsTimer = null; }
  if (historyTimer !== null) { clearInterval(historyTimer); historyTimer = null; }
  if (routesTimer !== null) { clearInterval(routesTimer); routesTimer = null; }
}

function resumePolling(): void {
  if (snapshotTimer === null) snapshotTimer = setInterval(() => void fetchSnapshot(), SNAPSHOT_POLL_MS);
  if (connectionsTimer === null) connectionsTimer = setInterval(() => void fetchConnections(), SNAPSHOT_POLL_MS);
  if (historyTimer === null) historyTimer = setInterval(() => void fetchHistory(), HISTORY_POLL_MS);
  if (routesTimer === null) routesTimer = setInterval(() => void fetchRoutes(), HISTORY_POLL_MS);
}

function handleVisibilityChange(): void {
  if (document.hidden) {
    pausePolling();
  } else {
    resumePolling();
  }
}

onMounted(() => {
  void fetchSnapshot();
  void fetchHistory();
  void fetchConnections();
  void fetchRoutes();

  resumePolling();

  document.addEventListener('visibilitychange', handleVisibilityChange);
});

onBeforeUnmount(() => {
  pausePolling();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});

// ---------------------------------------------------------------------------
// Chart config — stable option identity + theme-aware colors
// (phlix-ui-admin-008 / phlix-ui-admin-018 / phlix-ui-admin-019)
//
// admin-008: the vue3-apexcharts `/core` wrapper watches `options` BY REFERENCE
// (its dist does `watch(props.options, …)` with no `deep`), so an inline
// `:options="{ … }"` literal hands the wrapper a brand-new object on EVERY
// re-render — and the 5s snapshot poll re-renders this page — making all three
// charts run a full option diff and animation cycle every tick. Each chart's
// options are now computeds, so identity changes only when the data they are
// built from changes (history labels, resolved theme palette).
//
// admin-018/-019: ApexCharts bakes text/grid/series colors into SVG
// presentation attributes at option-build time — a CSS `var()` is invalid
// there and never resolves, and without an explicit foreColor apex ships its
// dark-charcoal default on light themes. The active theme's semantic tokens
// are therefore resolved to concrete colors here and recomputed on theme /
// accent / token-catalog changes. Reading `prefs.theme`, `prefs.accent` and
// `themes.styleFor()` is what makes that reactive: those are the inputs
// `useTheme` writes to `<html>`, and its app-root effect is registered before
// this component's render, so on the same flush this computed reads
// post-swap tokens.
// ---------------------------------------------------------------------------

/**
 * Nocturne token literals from `@phlix/tokens` `colors.css`, used only when
 * `<html>` carries no token value (pre-style first paint, or a jsdom test).
 * `--accent` is amber-500, the value its token declaration resolves to.
 */
const TOKEN_FALLBACK = {
  'text-muted': '#b8ab98',
  'border-subtle': '#1d1810',
  success: '#61c073',
  info: '#5aa9d6',
  warning: '#e8a33d',
  error: '#ef5e57',
  accent: '#f5a524',
} as const;

/**
 * Read the live value of semantic token `--name` from `<html>`; fall back to
 * `override` (e.g. the store's accent hex) and then the nocturne literal.
 */
function resolveToken(name: keyof typeof TOKEN_FALLBACK, override = ''): string {
  const fallback = override !== '' ? override : TOKEN_FALLBACK[name];
  if (typeof document === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
  return value !== '' ? value : fallback;
}

const prefs = usePreferencesStore();
const themes = useThemesStore();

/**
 * The concrete colors every chart option derives from, resolved from the
 * active theme. Series pairs: bandwidth in/out = success/info, latency
 * percentiles = accent/warning, requests/errors = info/error.
 */
const chartPalette = computed(() => {
  const themeId = prefs.theme;
  const accentOverride = prefs.accent;
  const pluginStyle = themes.styleFor(themeId);
  // A plugin theme names the built-in block it layers on; a built-in is its own
  // base; an id the server does not serve degrades to nocturne (same posture
  // as useTheme's data-theme write).
  const base = pluginStyle !== null
    ? pluginStyle.base
    : (isBuiltInThemeId(themeId) ? themeId : 'nocturne');
  return {
    // apex's mode picks its light/dark canvas + tooltip defaults; our colors
    // are all explicit, so this only keeps that backdrop coherent.
    mode: base === 'daylight' ? ('light' as const) : ('dark' as const),
    foreColor: resolveToken('text-muted'),
    gridBorderColor: resolveToken('border-subtle'),
    bandwidth: [resolveToken('success'), resolveToken('info')],
    // When set, the accent override is written to <html> as --accent by
    // useTheme; off-DOM the store hex is the truthful fallback.
    latency: [resolveToken('accent', accentOverride ?? ''), resolveToken('warning')],
    requests: [resolveToken('info'), resolveToken('error')],
  };
});

const chartDefaults = {
  toolbar: { show: false },
  zoom: { enabled: false },
  animations: { enabled: true, easing: 'easeinout', speed: 400 },
  stroke: { curve: 'smooth', width: 2 },
  dataLabels: { enabled: false },
  tooltip: { x: { show: true } },
} as const;

// Axis fragments carry no data (categories and colors are merged in by the
// per-chart computeds), so as plain constants they are built once — the old
// xaxisDefaults computed / yaxisDefaults(unit) call-from-template pair minted
// fresh objects on every render (phlix-ui-admin-008).
const xaxisBase = {
  labels: { show: true, rotate: -30, style: { fontSize: '11px' } },
  axisBorder: { show: false },
  axisTicks: { show: false },
} as const;

const yaxisMbps = {
  labels: { formatter: (v: number) => `${v} Mbps`, style: { fontSize: '11px' } },
} as const;

const yaxisMs = {
  labels: { formatter: (v: number) => `${v} ms`, style: { fontSize: '11px' } },
} as const;

const yaxisCount = {
  labels: { formatter: (v: number) => `${v}`, style: { fontSize: '11px' } },
} as const;

// Grid border is theme-derived (admin-019) but changes only with the palette,
// so a computed keeps it stable across data renders.
const gridDefaults = computed(() => ({
  borderColor: chartPalette.value.gridBorderColor,
  strokeDashArray: 3,
  xaxis: { lines: { show: false } },
  yaxis: { lines: { show: true } },
}));

const topLegend = { show: true, position: 'top', horizontalAlign: 'right' } as const;

const areaFill = {
  type: 'gradient',
  gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.1 },
} as const;

const bandwidthOptions = computed(() => ({
  ...chartDefaults,
  theme: { mode: chartPalette.value.mode },
  foreColor: chartPalette.value.foreColor,
  chart: { id: 'bandwidth', group: 'metrics', type: 'area' as const },
  colors: chartPalette.value.bandwidth,
  fill: areaFill,
  legend: topLegend,
  xaxis: { categories: historyLabels.value, ...xaxisBase },
  yaxis: yaxisMbps,
  grid: gridDefaults.value,
}));

const latencyOptions = computed(() => ({
  ...chartDefaults,
  theme: { mode: chartPalette.value.mode },
  foreColor: chartPalette.value.foreColor,
  chart: { id: 'latency', group: 'metrics', type: 'line' as const },
  colors: chartPalette.value.latency,
  legend: topLegend,
  xaxis: { categories: historyLabels.value, ...xaxisBase },
  yaxis: yaxisMs,
  grid: gridDefaults.value,
}));

const requestOptions = computed(() => ({
  ...chartDefaults,
  theme: { mode: chartPalette.value.mode },
  foreColor: chartPalette.value.foreColor,
  chart: { id: 'requests', group: 'metrics', type: 'line' as const },
  colors: chartPalette.value.requests,
  legend: topLegend,
  xaxis: { categories: historyLabels.value, ...xaxisBase },
  yaxis: yaxisCount,
  grid: gridDefaults.value,
  markers: { size: 0 },
}));
</script>

<template>
  <section class="metrics" aria-labelledby="metrics-heading">
    <header class="metrics__head">
      <div class="metrics__title-row">
        <h1 id="metrics-heading" class="metrics__title">Server traffic</h1>
        <Badge tone="neutral" title="Admin metrics endpoints have no server_id scoping — these numbers always describe the backend instance you are connected to.">This server</Badge>
        <NetworkHealthIndicator />
      </div>
      <div class="metrics__snapshot" v-if="snapshot !== null && !loadingSnapshot">
        <Badge tone="accent">{{ snapshot.active_connections }} active connections</Badge>
        <span class="metrics__rate">
          {{ formatMbps(snapshot.bytes_in_per_sec) }} in /
          {{ formatMbps(snapshot.bytes_out_per_sec) }} out
        </span>
        <span class="metrics__rate">
          {{ snapshot.requests_per_sec.toFixed(1) }} req/s
          &middot;
          {{ (snapshot.error_rate * 100).toFixed(2) }}% errors
        </span>
        <span class="metrics__latency">
          p50 {{ snapshot.p50_ms }}ms /
          p95 {{ snapshot.p95_ms }}ms /
          p99 {{ snapshot.p99_ms }}ms
        </span>
      </div>
    </header>

    <PageHint :links="adminPageHelp.metrics.links" :details="adminPageHelp.metrics.details">
      Real-time server traffic graphs. <strong>Bandwidth</strong> shows in/out throughput,
      <strong>Latency</strong> shows response-time percentiles, and
      <strong>Request rate</strong> shows requests vs. errors over time. Data refreshes
      automatically — snapshot every 5s, history every 15s. Every figure describes
      <strong>this server</strong>: the admin metrics endpoints report per backend instance and
      accept no server selector.
    </PageHint>

    <!-- Snapshot loading skeleton -->
    <div v-if="loadingSnapshot" class="metrics__snapshot-skel">
      <Skeleton variant="text" :lines="1" />
    </div>

    <!-- Charts grid -->
    <div class="metrics__grid">
      <!-- Bandwidth area chart -->
      <section class="metrics__card metrics__card--full" aria-labelledby="bw-heading">
        <header class="metrics__card-head">
          <h2 id="bw-heading" class="metrics__card-title">Bandwidth</h2>
          <Badge tone="neutral">Mbps</Badge>
        </header>
        <div v-if="loadingHistory" class="metrics__skel"><Skeleton variant="text" :lines="6" /></div>
        <EmptyState
          v-else-if="historyError"
          icon="alert"
          title="Couldn’t load bandwidth history"
          :description="historyError"
          role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchHistory(true)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState
          v-else-if="history.length === 0"
          icon="speed"
          title="No bandwidth data yet"
        />
        <VueApexCharts
          v-else
          type="area"
          height="220"
          :options="bandwidthOptions"
          :series="bandwidthSeries"
        />
      </section>

      <!-- Latency line chart -->
      <section class="metrics__card" aria-labelledby="lat-heading">
        <header class="metrics__card-head">
          <h2 id="lat-heading" class="metrics__card-title">Latency</h2>
          <Badge tone="neutral">ms</Badge>
        </header>
        <div v-if="loadingHistory" class="metrics__skel"><Skeleton variant="text" :lines="4" /></div>
        <EmptyState
          v-else-if="historyError"
          icon="alert"
          title="Couldn’t load latency history"
          :description="historyError"
          role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchHistory(true)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState v-else-if="history.length === 0" icon="speed" title="No latency data yet" />
        <VueApexCharts
          v-else
          type="line"
          height="200"
          :options="latencyOptions"
          :series="latencySeries"
        />
      </section>

      <!-- Request + error rate -->
      <section class="metrics__card" aria-labelledby="req-heading">
        <header class="metrics__card-head">
          <h2 id="req-heading" class="metrics__card-title">Request rate</h2>
          <Badge tone="neutral">req</Badge>
        </header>
        <div v-if="loadingHistory" class="metrics__skel"><Skeleton variant="text" :lines="4" /></div>
        <EmptyState
          v-else-if="historyError"
          icon="alert"
          title="Couldn’t load request history"
          :description="historyError"
          role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchHistory(true)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState
          v-else-if="history.length === 0"
          icon="speed"
          title="No request data yet"
        />
        <VueApexCharts
          v-else
          type="line"
          height="200"
          :options="requestOptions"
          :series="requestSeries"
        />
      </section>

      <!-- Live Connections -->
      <section class="metrics__card metrics__card--full" aria-labelledby="conn-heading">
        <header class="metrics__card-head">
          <h2 id="conn-heading" class="metrics__card-title">Live connections</h2>
          <Badge v-if="connections.length > 0" tone="accent" :label="`${connections.length} active`">
            {{ connections.length }}
          </Badge>
        </header>
        <div v-if="loadingConnections" class="metrics__skel"><Skeleton variant="text" :lines="4" /></div>
        <EmptyState
          v-else-if="connectionsError"
          icon="alert"
          :title="CONNECTIONS_LOAD_ERROR"
          :description="connectionsError && connectionsError !== CONNECTIONS_LOAD_ERROR ? connectionsError : undefined"
          role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchConnections(true)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState
          v-else-if="connections.length === 0"
          icon="speed"
          title="No active connections"
        />
        <table v-else class="metrics__table" aria-label="Live connections">
          <thead>
            <tr>
              <th scope="col">Remote</th>
              <th scope="col">User</th>
              <th scope="col">Kind</th>
              <th scope="col">Started</th>
              <th scope="col" class="metrics__th--bar">Throughput (in / out)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in connections" :key="c.id">
              <td class="metrics__mono">{{ c.remote_ip || '—' }}</td>
              <td class="metrics__mono">{{ c.user_id ?? '—' }}</td>
              <td><Badge tone="neutral">{{ c.kind }}</Badge></td>
              <td class="metrics__muted">{{ openedAgo(c.opened_at) }}</td>
              <td class="metrics__bar-cell">
                <div class="metrics__bar-row">
                  <div class="metrics__bar-wrap">
                    <div
                      class="metrics__bar metrics__bar--in"
                      :style="{ width: `${Math.min(100, bpsToMbps(c.bytes_in_rate))}%` }"
                      :title="`In: ${formatMbps(c.bytes_in_rate)}`"
                    />
                  </div>
                  <span class="metrics__bar-label">{{ formatMbps(c.bytes_in_rate) }}</span>
                </div>
                <div class="metrics__bar-row">
                  <div class="metrics__bar-wrap">
                    <div
                      class="metrics__bar metrics__bar--out"
                      :style="{ width: `${Math.min(100, bpsToMbps(c.bytes_out_rate))}%` }"
                      :title="`Out: ${formatMbps(c.bytes_out_rate)}`"
                    />
                  </div>
                  <span class="metrics__bar-label">{{ formatMbps(c.bytes_out_rate) }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- Slow Routes -->
      <section class="metrics__card metrics__card--full" aria-labelledby="routes-heading">
        <header class="metrics__card-head">
          <h2 id="routes-heading" class="metrics__card-title">Top routes by latency</h2>
        </header>
        <div v-if="loadingRoutes" class="metrics__skel"><Skeleton variant="text" :lines="4" /></div>
        <EmptyState
          v-else-if="routesError"
          icon="alert"
          :title="ROUTES_LOAD_ERROR"
          :description="routesError && routesError !== ROUTES_LOAD_ERROR ? routesError : undefined"
          role="alert">
          <template #actions>
            <Button variant="solid" size="sm" left-icon="rewind" @click="fetchRoutes(true)">Retry</Button>
          </template>
        </EmptyState>
        <EmptyState v-else-if="routes.length === 0" icon="speed" title="No route data yet" />
        <table v-else class="metrics__table" aria-label="Top routes by latency">
          <thead>
            <tr>
              <th scope="col">Method</th>
              <th scope="col">Route</th>
              <th scope="col">Requests</th>
              <th scope="col">Errors</th>
              <th scope="col">Avg ms</th>
              <th scope="col">Max ms</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in routes" :key="`${r.method}:${r.route}`">
              <td><Badge :tone="methodTone(r.method)">{{ r.method }}</Badge></td>
              <td class="metrics__mono metrics__route">{{ r.route }}</td>
              <td class="metrics__mono">{{ r.request_count.toLocaleString() }}</td>
              <td>
                <Badge v-if="r.error_count > 0" tone="error">{{ r.error_count }}</Badge>
                <span v-else class="metrics__muted">0</span>
              </td>
              <td class="metrics__mono">{{ r.avg_ms }}ms</td>
              <td class="metrics__mono">
                <Badge :tone="latencyTone(r.max_ms)">{{ r.max_ms }}ms</Badge>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </section>
</template>

<style scoped>
.metrics {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-6);
}
.metrics__head {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.metrics__title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
}
.metrics__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.metrics__snapshot {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
  font-size: var(--text-sm);
}
.metrics__rate {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
}
.metrics__latency {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.metrics__snapshot-skel {
  margin-bottom: var(--space-4);
  max-width: 400px;
}
.metrics__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: var(--space-5);
}
.metrics__card {
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--surface-1, var(--surface));
  border: 1px solid var(--border-subtle);
}
.metrics__card--full {
  grid-column: 1 / -1;
}
.metrics__card-head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.metrics__card-title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.metrics__skel {
  padding-block: var(--space-2);
}

/* Tables */
.metrics__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.metrics__table th {
  text-align: start;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.metrics__table td {
  padding: var(--space-2) var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.metrics__mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: var(--text-xs);
}
.metrics__muted {
  color: var(--text-subtle);
  font-size: var(--text-xs);
}
.metrics__route {
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Throughput bars */
.metrics__th--bar {
  min-width: 180px;
}
.metrics__bar-cell {
  padding-block: var(--space-2);
}
.metrics__bar-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: 2px;
}
.metrics__bar-wrap {
  flex: 1;
  height: 0.35rem;
  border-radius: var(--radius-full);
  background: var(--surface-3);
  overflow: hidden;
}
.metrics__bar {
  height: 100%;
  border-radius: var(--radius-full);
  min-width: 2px;
}
.metrics__bar--in {
  background: #22c55e;
}
.metrics__bar--out {
  background: #3b82f6;
}
.metrics__bar-label {
  font-family: var(--font-mono);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
  min-width: 70px;
}

@media (max-width: 640px) {
  .metrics__grid {
    grid-template-columns: 1fr;
  }
  .metrics__th--bar {
    min-width: 140px;
  }
}
</style>
