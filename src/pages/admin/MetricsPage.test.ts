/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';
import { nextTick } from 'vue';
import { setActivePinia, createPinia } from 'pinia';
import MetricsPage from './MetricsPage.vue';
import Button from '../../components/ui/Button.vue';
import { useToastStore } from '../../stores/useToastStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import type { ApiClient } from '../../api/client';

// jsdom does not implement ResizeObserver — stub it globally so ApexCharts
// (which is stubbed in the component mounts below) never calls a real one.
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const snapshot = {
  bytes_in_per_sec: 1_234_567,
  bytes_out_per_sec: 9_876_543,
  active_connections: 42,
  requests_per_sec: 128.5,
  error_rate: 0.002,
  p50_ms: 12,
  p95_ms: 85,
  p99_ms: 210,
};

const historyBucket = {
  bucket: '2026-09-08 08:00:00', // server datetime STRING (not epoch)
  bytes_in: 2_000_000_000,
  bytes_out: 10_000_000_000,
  requests: 5000,
  errors: 3,
  p50_ms: 10,
  p95_ms: 75,
};

// Raw server connection row (the component's AdminMetricsApi maps it via toConnection).
const connection = {
  connection_id: 'conn-1',
  kind: 'websocket',
  user_id: 'user-alice',
  remote_ip: '192.168.1.100',
  session_id: null,
  media_item_id: null,
  bytes_in: 1_000,
  bytes_out: 2_000,
  bytes_in_rate: 50_000,
  bytes_out_rate: 500_000,
  opened_at: '2026-07-01 10:00:00',
  last_seen_at: '2026-07-01 10:05:00',
};

const route = {
  method: 'GET',
  route: '/api/v1/media',
  request_count: 10_000,
  error_count: 5,
  avg_ms: 45,
  max_ms: 320,
};

interface Overrides {
  snapshot?: object;
  history?: object[];
  connections?: object[];
  routes?: object[];
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string, _params?: Record<string, string>) => {
    if (endpoint === '/api/v1/admin/metrics/snapshot') {
      return { data: over.snapshot ?? snapshot };
    }
    if (endpoint === '/api/v1/admin/metrics/history') {
      return { data: over.history ?? [historyBucket] };
    }
    if (endpoint === '/api/v1/admin/metrics/connections') {
      return { data: over.connections ?? [connection] };
    }
    if (endpoint === '/api/v1/admin/metrics/routes') {
      return { data: over.routes ?? [route] };
    }
    throw new Error(`unexpected ${endpoint}`);
  });
  return { client: { get } as unknown as ApiClient, get };
}

// Stub ApexCharts so it renders nothing and never touches ResizeObserver.
const ApexChartsStub = {
  template: '<div class="apexcharts-stub" />',
};

function mountPage(client: ApiClient) {
  return mount(MetricsPage, {
    props: { client },
    attachTo: document.body,
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
        VueApexCharts: ApexChartsStub,
      },
    },
  });
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Admin MetricsPage', () => {
  it('renders all chart cards + tables from the mocked data', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await nextTick();

    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/snapshot', { window: '60' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/history', { minutes: '60', resolution: '60' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/connections', { ttl: '15' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/routes', { minutes: '15', limit: '20' });

    const text = w.text();
    expect(text).toContain('Server traffic');
    expect(text).toContain('Bandwidth');
    expect(text).toContain('Latency');
    expect(text).toContain('Request rate');
    expect(text).toContain('Live connections');
    expect(text).toContain('Top routes by latency');
    expect(text).toContain('user-alice'); // connection user_id (no user_name from the server)
    expect(text).toContain('/api/v1/media'); // route path
    w.unmount();
  });

  it('shows connection count + snapshot stats in the header', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await nextTick();

    const text = w.text();
    expect(text).toContain('42 active connections');
    expect(text).toContain('9.88 Mbps'); // bytes_in_per_sec (1_234_567 B/s ×8 ÷1e6)
    expect(text).toContain('79.01 Mbps'); // bytes_out_per_sec (9_876_543 B/s ×8 ÷1e6)
    expect(text).toContain('128.5 req/s');
    expect(text).toContain('p50 12ms');
    w.unmount();
  });

  it('renders connections table with throughput bars', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await nextTick();

    // Target the connections table specifically by aria-label.
    const connTable = w.find('table[aria-label="Live connections"]');
    const rows = connTable!.findAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].text()).toContain('192.168.1.100'); // remote_ip
    expect(rows[0].text()).toContain('user-alice'); // user_id
    expect(rows[0].text()).toContain('websocket'); // kind badge
    // Throughput bars render as divs
    expect(rows[0].find('.metrics__bar--in').exists()).toBe(true);
    expect(rows[0].find('.metrics__bar--out').exists()).toBe(true);
    w.unmount();
  });

  it('renders routes table with latency badges', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await nextTick();

    // Target the routes table specifically by aria-label.
    const routesTable = w.find('table[aria-label="Top routes by latency"]');
    const routeRows = routesTable!.findAll('tbody tr');
    expect(routeRows.length).toBe(1);
    expect(routeRows[0].text()).toContain('GET');
    expect(routeRows[0].text()).toContain('/api/v1/media');
    expect(routeRows[0].text()).toContain('10,000'); // request_count formatted
    expect(routeRows[0].text()).toContain('45ms'); // avg_ms
    expect(routeRows[0].text()).toContain('320ms'); // max_ms
    w.unmount();
  });

  it('shows empty states when sections return no data', async () => {
    const { client } = makeClient({
      snapshot: { bytes_in_per_sec: 0, bytes_out_per_sec: 0, active_connections: 0, requests_per_sec: 0, error_rate: 0, p50_ms: 0, p95_ms: 0, p99_ms: 0 },
      history: [],
      connections: [],
      routes: [],
    });
    const w = mountPage(client);
    await flushPromises();
    await nextTick();

    const text = w.text();
    expect(text).toContain('No bandwidth data yet');
    expect(text).toContain('No active connections');
    expect(text).toContain('No route data yet');
    w.unmount();
  });

  it('shows error empty states when sections throw', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/metrics/snapshot') return { data: snapshot };
      if (endpoint === '/api/v1/admin/metrics/history') throw new Error('server error');
      if (endpoint === '/api/v1/admin/metrics/connections') return { data: [connection] };
      if (endpoint === '/api/v1/admin/metrics/routes') return { data: [route] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const client = { get } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await nextTick();

    const text = w.text();
    expect(text).toContain("Couldn’t load bandwidth history");
    expect(w.findComponent(Button).exists()).toBe(true); // retry button
    w.unmount();
  });

  it('snapshot shows 0 active connections when loading', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    // Before flushPromises, loadingSnapshot is true and snapshot is null
    expect(w.find('.metrics__snapshot').exists()).toBe(false);
    await flushPromises();
    await nextTick();
    // After load, header shows active connections
    expect(w.find('.metrics__snapshot').exists()).toBe(true);
    w.unmount();
  });

  it('labels its scope as this server instead of offering a server picker (S-ui-admin-15)', async () => {
    // phlix-ui-admin-015: the server's /admin/metrics/* endpoints accept no
    // server_id parameter, so the old selector could only ever refresh the
    // info card while every chart stayed on backend defaults — a decorative
    // affordance. The page now states the scope and never queries the
    // server-list endpoints at all.
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await nextTick();

    expect(w.find('select').exists()).toBe(false);
    expect(w.text()).not.toContain('All servers');
    expect(w.text()).toContain('This server');
    const called = get.mock.calls.map((call) => String(call[0]));
    expect(called.some((endpoint) => endpoint.startsWith('/api/v1/servers'))).toBe(false);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui-admin-010 — failure-streak gating + error-banner stability.
// Additive-only companion to the seven layout tests above (their bodies are
// untouched). The toast counter spies the shared useToastStore instance that
// MetricsPage's setup() binds to (same active pinia), and fake timers drive
// the component's real 5s/15s poll cadence from the outside — no reach into
// script-setup internals.
// ---------------------------------------------------------------------------

const ENDPOINT = {
  snapshot: '/api/v1/admin/metrics/snapshot',
  history: '/api/v1/admin/metrics/history',
  connections: '/api/v1/admin/metrics/connections',
  routes: '/api/v1/admin/metrics/routes',
} as const;

/** Happy-path payload per endpoint; any other endpoint is a hard test error. */
function okData(endpoint: string): { data: unknown } {
  if (endpoint === ENDPOINT.snapshot) return { data: snapshot };
  if (endpoint === ENDPOINT.history) return { data: [historyBucket] };
  if (endpoint === ENDPOINT.connections) return { data: [connection] };
  if (endpoint === ENDPOINT.routes) return { data: [route] };
  throw new Error(`unexpected ${endpoint}`);
}

/** Spy the exact store instance the mounted component will use. */
function spyErrorToasts() {
  return vi.spyOn(useToastStore(), 'error').mockImplementation(() => 0);
}

describe('Admin MetricsPage failure-streak tolerance (phlix-ui-admin-010)', () => {
  it('toasts a failing background poll exactly once per streak, not once per tick', async () => {
    vi.useFakeTimers();
    const error = spyErrorToasts();
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === ENDPOINT.connections) throw new Error('connections down');
      return okData(endpoint);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith('connections down');

    // Three more connections ticks (5s interval) inside a 15s advance — the
    // pre-fix fetchers would have toasted once per tick, six sections deep.
    await vi.advanceTimersByTimeAsync(15_000);
    expect(error).toHaveBeenCalledTimes(1);
    expect(w.text()).toContain('Couldn’t load connections'); // banner stays mounted
    w.unmount();
  });

  it('a recovered poll cycle resets the streak so the next outage toasts again', async () => {
    vi.useFakeTimers();
    const error = spyErrorToasts();
    let connectionsDown = true;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === ENDPOINT.connections && connectionsDown) throw new Error('connections down');
      return okData(endpoint);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    expect(error).toHaveBeenCalledTimes(1); // first failure of the outage announces itself

    await vi.advanceTimersByTimeAsync(5_000); // second failure: silent
    expect(error).toHaveBeenCalledTimes(1);

    connectionsDown = false;
    await vi.advanceTimersByTimeAsync(5_000); // recovery clears the last error, resets streak
    expect(error).toHaveBeenCalledTimes(1);

    connectionsDown = true;
    await vi.advanceTimersByTimeAsync(5_000); // a NEW outage announces itself again
    expect(error).toHaveBeenCalledTimes(2);
    w.unmount();
  });

  it('keeps the inline error banner stable across consecutive failed ticks (no flicker)', async () => {
    vi.useFakeTimers();
    const error = spyErrorToasts();
    const historyRejecters: Array<(reason: Error) => void> = [];
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === ENDPOINT.history) {
        return new Promise<never>((_resolve, reject) => {
          historyRejecters.push(reject);
        });
      }
      return okData(endpoint);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    expect(historyRejecters).toHaveLength(1);
    historyRejecters[0](new Error('history down'));
    await flushPromises();
    expect(error).toHaveBeenCalledTimes(1);
    expect(w.text()).toContain('Couldn’t load bandwidth history');

    // The second background attempt starts and is still IN FLIGHT when we
    // look: the pre-fix fetcher nulled historyError at entry, so the banner
    // had already blanked at this point (the flicker). It must stay mounted.
    await vi.advanceTimersByTimeAsync(15_000);
    expect(historyRejecters).toHaveLength(2);
    await nextTick();
    expect(w.text()).toContain('Couldn’t load bandwidth history');

    historyRejecters[1](new Error('history down again'));
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load bandwidth history');
    expect(error).toHaveBeenCalledTimes(1); // still ONE toast across the whole streak
    w.unmount();
  });

  it('user-triggered failures toast even mid-streak (manual arm)', async () => {
    vi.useFakeTimers();
    const error = spyErrorToasts();
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === ENDPOINT.history) throw new Error('history down');
      return okData(endpoint);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    expect(error).toHaveBeenCalledTimes(1); // background first-failure

    await vi.advanceTimersByTimeAsync(15_000); // background retries: silent
    expect(error).toHaveBeenCalledTimes(1);

    // Retry button inside the bandwidth banner = manual refresh mid history streak.
    await w.findComponent(Button).trigger('click');
    await flushPromises();
    expect(error).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenLastCalledWith('history down');

    // A second click still toasts: the manual arm ignores the streak
    // (S-ui-admin-15 retired the selector that provided the earlier
    // second manual gesture; the streak-gated Retry path carries the law).
    await w.findComponent(Button).trigger('click');
    await flushPromises();
    expect(error).toHaveBeenCalledTimes(3);
    expect(error).toHaveBeenLastCalledWith('history down');
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// S-ui-admin-13 — chart options: stable identity + theme-aware colors
// (phlix-ui-admin-008 / phlix-ui-admin-018 / phlix-ui-admin-019)
// ---------------------------------------------------------------------------

describe('MetricsPage chart options (phlix-ui-admin-008/-018/-019)', () => {
  interface ChartOptions {
    theme: { mode: 'light' | 'dark' };
    foreColor: string;
    colors: string[];
    grid: { borderColor: string };
    xaxis: { categories: string[] };
    [key: string]: unknown;
  }

  function pageOptions(w: ReturnType<typeof mountPage>) {
    return w.vm as unknown as {
      bandwidthOptions: ChartOptions;
      latencyOptions: ChartOptions;
      requestOptions: ChartOptions;
    };
  }

  // jsdom persists <html> inline styles across tests — never leak tokens.
  afterEach(() => {
    document.documentElement.removeAttribute('style');
  });

  it('keeps option identity across snapshot-only polls and refreshes it when history changes', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    const vm = pageOptions(w);
    const bandwidthBefore = vm.bandwidthOptions;
    const latencyBefore = vm.latencyOptions;

    // The 5s snapshot poll re-renders the page — the charts' option inputs
    // did not change, so the objects handed to apex keep their identity
    // (the old inline literals re-minted them every render: admin-008).
    await vi.advanceTimersByTimeAsync(5_000);
    expect(
      get.mock.calls.filter((c) => c[0] === '/api/v1/admin/metrics/snapshot').length,
    ).toBeGreaterThanOrEqual(2);
    expect(vm.bandwidthOptions).toBe(bandwidthBefore);
    expect(vm.latencyOptions).toBe(latencyBefore);

    // The 15s history poll replaces the buckets — labels are option input,
    // so the options refresh to a new identity on real data change.
    await vi.advanceTimersByTimeAsync(10_000);
    expect(vm.bandwidthOptions).not.toBe(bandwidthBefore);
    expect(vm.bandwidthOptions.xaxis.categories.length).toBe(1);
    w.unmount();
  });

  it('builds colors from concrete token values, never a CSS var() (admin-018/-019)', async () => {
    document.documentElement.style.setProperty('--text-muted', '#6b5d49');
    document.documentElement.style.setProperty('--border-subtle', '#efe6d6');
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    const vm = pageOptions(w);
    expect(vm.latencyOptions.foreColor).toBe('#6b5d49');
    expect(vm.latencyOptions.grid.borderColor).toBe('#efe6d6');
    // Unset tokens fall back to the nocturne literals from @phlix/tokens.
    expect(vm.bandwidthOptions.colors).toEqual(['#61c073', '#5aa9d6']);
    expect(vm.requestOptions.colors).toEqual(['#5aa9d6', '#ef5e57']);
    expect(JSON.stringify(vm.bandwidthOptions)).not.toContain('var(');
    expect(JSON.stringify(vm.latencyOptions)).not.toContain('var(');
    expect(JSON.stringify(vm.requestOptions)).not.toContain('var(');
    w.unmount();
  });

  it('recomputes on theme swap: light mode for daylight plus new token colors (admin-018)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    const vm = pageOptions(w);
    expect(vm.requestOptions.theme.mode).toBe('dark'); // default nocturne
    const before = vm.latencyOptions;

    const prefs = usePreferencesStore();
    document.documentElement.style.setProperty('--text-muted', '#6b5d49');
    document.documentElement.style.setProperty('--border-subtle', '#efe6d6');
    prefs.theme = 'daylight';
    await nextTick();

    const after = vm.latencyOptions;
    expect(after).not.toBe(before);
    expect(after.theme.mode).toBe('light');
    expect(after.foreColor).toBe('#6b5d49');
    expect(after.grid.borderColor).toBe('#efe6d6');
    w.unmount();
  });

  it('follows the accent override in the latency series (admin-018)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    const vm = pageOptions(w);
    expect(vm.latencyOptions.colors[0]).toBe('#f5a524'); // theme amber default

    const prefs = usePreferencesStore();
    prefs.accent = '#00ff00';

    expect(vm.latencyOptions.colors).toEqual(['#00ff00', '#e8a33d']);
    // The accent feeds the latency pair only — other series keep their tokens.
    expect(vm.bandwidthOptions.colors).toEqual(['#61c073', '#5aa9d6']);
    w.unmount();
  });

  it('hands the rendered chart components a stable options reference across re-renders', async () => {
    vi.useFakeTimers();
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    // Root-cause leg: the vue3-apexcharts wrapper watches `options` BY
    // REFERENCE, so the object the CHART itself receives — not just the page
    // computed — must survive a snapshot-poll render untouched.
    const received = () =>
      w.findAllComponents(ApexChartsStub).map((c) => c.vm.$attrs.options);
    const first = received();
    expect(first).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(5_000);
    const second = received();
    expect(second).toHaveLength(3);
    expect(second[0]).toBe(first[0]);
    expect(second[1]).toBe(first[1]);
    expect(second[2]).toBe(first[2]);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui-admin-017 (S-ui-admin-12b) — sequencing adoption for the metrics
// sections. Every section is written by BOTH its poll timer and its Retry
// button; an in-flight tick that lands AFTER a newer answer (here: the 5s
// connections tick overtaking the mount request) must not replace the fresh
// table, and its rejection must not toast or blank the section that has
// already reloaded successfully.
// ---------------------------------------------------------------------------
describe('Admin MetricsPage — sequenced polls (admin-017)', () => {
  const freshConnection = {
    ...connection,
    connection_id: 'conn-fresh',
    user_id: 'user-fresh',
    remote_ip: '10.0.0.9',
  };
  const staleConnection = {
    ...connection,
    connection_id: 'conn-stale',
    user_id: 'user-stale',
    remote_ip: '172.16.9.9',
  };

  /**
   * Client whose FIRST connections read (the mount fetch) is held; every
   * later connections read resolves with the fresh row, and the other
   * sections resolve with their defaults immediately.
   */
  function makeSequencedClient() {
    let held: { resolve: (v: unknown) => void; reject: (e: unknown) => void } | null = null;
    let heldOnce = false;
    const get = vi.fn((endpoint: string) => {
      if (endpoint === '/api/v1/admin/metrics/connections') {
        if (!heldOnce) {
          heldOnce = true;
          return new Promise((resolve, reject) => {
            held = { resolve, reject };
          });
        }
        return Promise.resolve({ data: [freshConnection] });
      }
      if (endpoint === '/api/v1/admin/metrics/snapshot') return Promise.resolve({ data: snapshot });
      if (endpoint === '/api/v1/admin/metrics/history') return Promise.resolve({ data: [historyBucket] });
      if (endpoint === '/api/v1/admin/metrics/routes') return Promise.resolve({ data: [route] });
      throw new Error(`unexpected ${endpoint}`);
    });
    const landStale = async () => {
      held!.resolve({ data: [staleConnection] });
      await flushPromises();
    };
    const rejectStale = async () => {
      held!.reject(new Error('stale tick boom'));
      await flushPromises();
    };
    return { client: { get } as unknown as ApiClient, landStale, rejectStale };
  }

  /** Let one 5s tick fire (mount's held read stays pending; the tick's read is fresh). */
  async function racedPoll() {
    await flushPromises();
    await vi.advanceTimersByTimeAsync(5_000);
    await flushPromises();
  }

  it('a superseded poll response cannot replace the newer connections table (admin-017)', async () => {
    vi.useFakeTimers();
    const { client, landStale } = makeSequencedClient();
    const w = mountPage(client);
    await racedPoll();
    expect(w.text()).toContain('10.0.0.9'); // the 5s tick's fresh answer applied
    await landStale();
    expect(w.text()).toContain('10.0.0.9');
    expect(w.text()).not.toContain('172.16.9.9');
    expect(w.text()).not.toContain('user-stale');
    w.unmount();
  });

  it('a stale poll rejection must not toast or error the reloaded section (admin-017)', async () => {
    vi.useFakeTimers();
    const { client, rejectStale } = makeSequencedClient();
    const w = mountPage(client);
    await racedPoll();
    await rejectStale();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('stale tick boom'))).toBe(false);
    expect(w.text()).not.toContain('Couldn’t load connections');
    expect(w.text()).toContain('10.0.0.9');
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui__admin::S-admin-040 (ui-admin-065) — the chart LEGENDS are localized
// chrome, so the series names route through the message catalog instead of
// being baked English literals. This package has no runtime locale switch
// (see `PhlixAppConfig.locale`), so the honest reactivity pin is the override
// seam: a mounted page resolves its legend names through `t()`, which means
// the names track the active locale rather than a frozen string. p50/p95 stay
// literal by the finding's own carve-out — percentile notation, not prose — and
// are pinned here so a future sweep cannot "localize" them into the catalog.
// ---------------------------------------------------------------------------
describe('Admin MetricsPage — localized chart legends (S-admin-040)', () => {
  function mountWithMessages(messages: Record<string, object>) {
    const { client } = makeClient();
    return mount(MetricsPage, {
      props: { client },
      attachTo: document.body,
      global: {
        provide: { phlixConfig: { messages } },
        stubs: { RouterLink: RouterLinkStub, VueApexCharts: ApexChartsStub },
      },
    });
  }

  /** The legend names as the three chart components actually received them. */
  async function legendNames(w: ReturnType<typeof mountWithMessages>) {
    await flushPromises();
    await nextTick();
    return w.findAllComponents(ApexChartsStub).map((c) =>
      (c.vm.$attrs.series as { name: string }[]).map((s) => s.name),
    );
  }

  it('renders the English catalog defaults (routing is additive, no drift)', async () => {
    const w = mountWithMessages({});
    expect(await legendNames(w)).toEqual([
      ['In (Mbps)', 'Out (Mbps)'],
      ['p50', 'p95'],
      ['Requests', 'Errors'],
    ]);
    w.unmount();
  });

  it('resolves legend names through t(): a locale override reaches the charts', async () => {
    const w = mountWithMessages({
      admin: {
        'metrics.inMbps': 'SENTINEL-IN',
        'metrics.outMbps': 'SENTINEL-OUT',
        'metrics.requests': 'SENTINEL-REQ',
        'metrics.errors': 'SENTINEL-ERR',
      },
    });
    expect(await legendNames(w)).toEqual([
      ['SENTINEL-IN', 'SENTINEL-OUT'],
      ['p50', 'p95'],
      ['SENTINEL-REQ', 'SENTINEL-ERR'],
    ]);
    w.unmount();
  });
});
