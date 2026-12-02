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
    expect(text).toContain('Server Traffic');
    expect(text).toContain('Bandwidth');
    expect(text).toContain('Latency');
    expect(text).toContain('Request Rate');
    expect(text).toContain('Live Connections');
    expect(text).toContain('Top Routes by Latency');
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
