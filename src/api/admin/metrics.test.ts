/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { AdminMetricsApi } from './metrics';
import type { ApiClient } from '../client';
import { readFileSync } from 'node:fs';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';
import { nextTick, defineComponent, h } from 'vue';
import { setActivePinia, createPinia } from 'pinia';
import MetricsPage from '../../pages/admin/MetricsPage.vue';

function clientWith(get: ReturnType<typeof vi.fn>): ApiClient {
  return { get } as unknown as ApiClient;
}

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
  bucket: '2026-09-08 08:00:00', // server datetime STRING (FROM_UNIXTIME), NOT epoch
  bytes_in: 2_000_000_000,
  bytes_out: 10_000_000_000,
  requests: 5000,
  errors: 3,
  p50_ms: 10,
  p95_ms: 75,
};

// Raw server row exactly as MetricsRepository::liveConnections() emits it.
const serverConnection = {
  connection_id: 'conn-1',
  kind: 'websocket',
  user_id: 'u1',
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

// The SPA-facing shape toConnection() maps the server row to.
const mappedConnection = {
  id: 'conn-1',
  kind: 'websocket',
  remote_ip: '192.168.1.100',
  user_id: 'u1',
  bytes_in_rate: 50_000,
  bytes_out_rate: 500_000,
  opened_at: '2026-07-01 10:00:00',
};

const route = {
  method: 'GET',
  route: '/api/v1/media',
  request_count: 10_000,
  error_count: 5,
  avg_ms: 45,
  max_ms: 320,
};

describe('AdminMetricsApi', () => {
  // -------------------------------------------------------------------------
  // getSnapshot
  // -------------------------------------------------------------------------

  it('getSnapshot() GETs snapshot with window param and unwraps { data }', async () => {
    const get = vi.fn().mockResolvedValue({ data: snapshot });
    const api = new AdminMetricsApi(clientWith(get));
    const res = await api.getSnapshot(60);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/snapshot', { window: '60' });
    expect(res).toEqual(snapshot);
  });

  it('getSnapshot() uses window=60 by default', async () => {
    const get = vi.fn().mockResolvedValue({ data: snapshot });
    const api = new AdminMetricsApi(clientWith(get));
    await api.getSnapshot();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/snapshot', { window: '60' });
  });

  it('getSnapshot() degrades to zeroed snapshot on missing data', async () => {
    const api = new AdminMetricsApi(clientWith(vi.fn().mockResolvedValue({ data: null })));
    const res = await api.getSnapshot();
    expect(res.bytes_in_per_sec).toBe(0);
    expect(res.p99_ms).toBe(0);
  });

  // -------------------------------------------------------------------------
  // getHistory
  // -------------------------------------------------------------------------

  it('getHistory() GETs history with minutes + resolution params', async () => {
    const get = vi.fn().mockResolvedValue({ data: [historyBucket] });
    const api = new AdminMetricsApi(clientWith(get));
    const res = await api.getHistory(30, 30);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/history', {
      minutes: '30',
      resolution: '30',
    });
    expect(res).toEqual([historyBucket]);
  });

  it('getHistory() defaults to minutes=60, resolution=60', async () => {
    const get = vi.fn().mockResolvedValue({ data: [historyBucket] });
    const api = new AdminMetricsApi(clientWith(get));
    await api.getHistory();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/history', {
      minutes: '60',
      resolution: '60',
    });
  });

  it('getHistory() degrades to [] when data is not an array', async () => {
    const api = new AdminMetricsApi(clientWith(vi.fn().mockResolvedValue({ data: null })));
    expect(await api.getHistory()).toEqual([]);
  });

  it('getHistory() keeps the datetime-string bucket (not collapsed to epoch 0)', async () => {
    // Regression for the bucket type drift: the server sends a datetime STRING;
    // asNumber() previously turned it into NaN -> 0, stacking the whole X axis
    // on 1970. The bucket must survive as the raw string.
    const get = vi.fn().mockResolvedValue({ data: [historyBucket] });
    const api = new AdminMetricsApi(clientWith(get));
    const [b] = await api.getHistory();
    expect(b.bucket).toBe('2026-09-08 08:00:00');
  });

  // -------------------------------------------------------------------------
  // getConnections
  // -------------------------------------------------------------------------

  it('getConnections() GETs connections with ttl param and maps the server row', async () => {
    const get = vi.fn().mockResolvedValue({ data: [serverConnection] });
    const api = new AdminMetricsApi(clientWith(get));
    const res = await api.getConnections(30);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/connections', { ttl: '30' });
    expect(res).toEqual([mappedConnection]);
  });

  it('getConnections() defaults to ttl=15', async () => {
    const get = vi.fn().mockResolvedValue({ data: [serverConnection] });
    const api = new AdminMetricsApi(clientWith(get));
    await api.getConnections();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/connections', { ttl: '15' });
  });

  it('getConnections() reads the server keys (connection_id/remote_ip/opened_at/kind)', async () => {
    const get = vi.fn().mockResolvedValue({ data: [serverConnection] });
    const api = new AdminMetricsApi(clientWith(get));
    const [c] = await api.getConnections();
    expect(c.id).toBe('conn-1');
    expect(c.remote_ip).toBe('192.168.1.100');
    expect(c.opened_at).toBe('2026-07-01 10:00:00');
    expect(c.kind).toBe('websocket');
  });

  it('getConnections() no longer reads the legacy id/remote_addr/started_at keys', async () => {
    // Regression for the field drift: a payload carrying only the OLD names maps
    // to empty fields, proving the mapper switched to the real server shape.
    const get = vi.fn().mockResolvedValue({
      data: [{ id: 'legacy', remote_addr: '10.0.0.1', started_at: 'x', requests: 9 }],
    });
    const api = new AdminMetricsApi(clientWith(get));
    const [c] = await api.getConnections();
    expect(c.id).toBe('');
    expect(c.remote_ip).toBe('');
  });

  it('getConnections() degrades to [] when data is not an array', async () => {
    const api = new AdminMetricsApi(clientWith(vi.fn().mockResolvedValue({ data: 'not-array' })));
    expect(await api.getConnections()).toEqual([]);
  });

  // -------------------------------------------------------------------------
  // getRoutes
  // -------------------------------------------------------------------------

  it('getRoutes() GETs routes with minutes + limit params and unwraps { data }', async () => {
    const get = vi.fn().mockResolvedValue({ data: [route] });
    const api = new AdminMetricsApi(clientWith(get));
    const res = await api.getRoutes(60, 10);
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/routes', {
      minutes: '60',
      limit: '10',
    });
    expect(res).toEqual([route]);
  });

  it('getRoutes() defaults to minutes=15, limit=20', async () => {
    const get = vi.fn().mockResolvedValue({ data: [route] });
    const api = new AdminMetricsApi(clientWith(get));
    await api.getRoutes();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metrics/routes', {
      minutes: '15',
      limit: '20',
    });
  });

  it('getRoutes() degrades to [] when data is not an array', async () => {
    const api = new AdminMetricsApi(clientWith(vi.fn().mockResolvedValue({ data: {} })));
    expect(await api.getRoutes()).toEqual([]);
  });

  // -------------------------------------------------------------------------
  // Field normalisation
  // -------------------------------------------------------------------------

  it('getSnapshot() normalises string numerics', async () => {
    const get = vi.fn().mockResolvedValue({
      data: {
        bytes_in_per_sec: '1234567',
        bytes_out_per_sec: 9_876_543,
        active_connections: '42',
        requests_per_sec: 128.5,
        error_rate: 0.002,
        p50_ms: '12',
        p95_ms: 85,
        p99_ms: '210',
      },
    });
    const api = new AdminMetricsApi(clientWith(get));
    const res = await api.getSnapshot();
    expect(res.bytes_in_per_sec).toBe(1234567);
    expect(res.p50_ms).toBe(12);
    expect(res.active_connections).toBe(42);
  });

  it('getConnections() maps a null user_id to null', async () => {
    const get = vi.fn().mockResolvedValue({
      data: [{ ...serverConnection, user_id: null }],
    });
    const api = new AdminMetricsApi(clientWith(get));
    const res = await api.getConnections();
    expect(res[0].user_id).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// S-ui-admin-16 / phlix-ui-admin-034 — Metrics timestamp zone handling
//
// The server emits datetime strings as UTC wall-clock ("Y-m-d H:i:s" via
// FROM_UNIXTIME on a UTC session). bucketToMs in MetricsPage.vue must parse
// them as UTC so the derived epoch is operator-timezone independent; openedAgo
// and historyLabels inherit the semantics. At the unfixed base the bare
// Date.parse treats the string as OPERATOR-LOCAL, shifting the epoch by the
// tz offset — every test in this block (except the loudly-labelled
// preservation pin) REDENS at base.
// ---------------------------------------------------------------------------
describe('metrics timestamp zone handling (S-ui-admin-16)', () => {
  // jsdom does not implement ResizeObserver (see MetricsPage.test.ts).
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  const ORIGINAL_TZ = process.env.TZ;

  function restoreZone() {
    vi.useRealTimers();
    if (ORIGINAL_TZ === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = ORIGINAL_TZ;
    }
  }

  // Server UTC wall-clock string and the true instant it denotes.
  const BUCKET = '2026-11-28 12:00:00';
  const BUCKET_MS = Date.UTC(2026, 10, 28, 12, 0, 0);

  function zoneClient(over: { openedAt?: string; bucket?: string } = {}) {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/metrics/snapshot') {
        return { data: snapshot };
      }
      if (endpoint === '/api/v1/admin/metrics/history') {
        return { data: [{ ...historyBucket, bucket: over.bucket ?? BUCKET }] };
      }
      if (endpoint === '/api/v1/admin/metrics/connections') {
        return { data: [{ ...serverConnection, opened_at: over.openedAt ?? BUCKET }] };
      }
      if (endpoint === '/api/v1/admin/metrics/routes') {
        return { data: [route] };
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    return { get };
  }

  // Capture the chart options so historyLabels (xaxis.categories) are
  // assertable even though the real ApexCharts component is stubbed.
  function captureStub(sink: Record<string, unknown>[]) {
    return defineComponent({
      props: { options: { type: Object, default: undefined } },
      setup(props) {
        return () => {
          if (props.options) sink.push(props.options as Record<string, unknown>);
          return h('div', { class: 'apexcharts-capture' });
        };
      },
    });
  }

  function mountZonePage(get: ReturnType<typeof vi.fn>, sink?: Record<string, unknown>[]) {
    localStorage.clear();
    setActivePinia(createPinia());
    return mount(MetricsPage, {
      props: { client: clientWith(get) },
      attachTo: document.body,
      global: {
        stubs: {
          RouterLink: RouterLinkStub,
          VueApexCharts: sink ? captureStub(sink) : { template: '<div class="apexcharts-stub" />' },
        },
      },
    });
  }

  it("openedAgo: 'Started' cell tracks the TRUE instant for an operator east of UTC", async () => {
    process.env.TZ = 'Asia/Karachi'; // UTC+5, no DST
    vi.useFakeTimers();
    vi.setSystemTime(BUCKET_MS + 1_000); // 12:00:01 UTC — connection opened 1s ago
    try {
      const { get } = zoneClient();
      const w = mountZonePage(get);
      await flushPromises();
      await nextTick();
      expect(w.text()).toContain('1s ago');
      w.unmount();
    } finally {
      restoreZone();
    }
  });

  it("openedAgo: 'Started' cell tracks the TRUE instant for an operator west of UTC", async () => {
    process.env.TZ = 'America/Los_Angeles'; // UTC-8 on 2026-11-28 (PST)
    vi.useFakeTimers();
    vi.setSystemTime(BUCKET_MS + 120_000); // 12:02:00 UTC — connection opened 2m ago
    try {
      const { get } = zoneClient();
      const w = mountZonePage(get);
      await flushPromises();
      await nextTick();
      expect(w.text()).toContain('2m ago');
      w.unmount();
    } finally {
      restoreZone();
    }
  });

  it('historyLabels: xaxis category is the local rendering of the TRUE UTC instant', async () => {
    process.env.TZ = 'Asia/Karachi';
    const sink: Record<string, unknown>[] = [];
    try {
      const { get } = zoneClient();
      const w = mountZonePage(get, sink);
      await flushPromises();
      await nextTick();
      // TZ-independent math: expected string derives from the true epoch built
      // via Date.UTC, rendered by the same Intl formatter the page uses.
      const expected = new Date(BUCKET_MS).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const cats = sink.flatMap((o) => {
        const x = (o as { xaxis?: { categories?: unknown } }).xaxis;
        return Array.isArray(x?.categories) ? (x!.categories as unknown[]) : [];
      });
      expect(cats.length).toBeGreaterThan(0);
      expect(cats).toContain(expected);
      w.unmount();
    } finally {
      restoreZone();
    }
  });

  it('openedAgo: an unparseable string still yields NaN semantics ("—" cell)', async () => {
    // EXPECTED-PASS-ON-BASE — behaviour-PRESERVATION pin (phlix-ui-admin-034
    // cure mandates garbage still yields NaN, not 0). Not a cure proof.
    process.env.TZ = 'Asia/Karachi';
    try {
      const { get } = zoneClient({ openedAt: 'not a timestamp' });
      const w = mountZonePage(get);
      await flushPromises();
      await nextTick();
      const muted = w.findAll('td.metrics__muted').map((td) => td.text());
      expect(muted).toContain('—');
      w.unmount();
    } finally {
      restoreZone();
    }
  });

  it('metrics.ts documents the bucket timestamp zone (UTC) explicitly', () => {
    // Read relative to vitest's cwd (repo root): import.meta.url is a served
    // http URL under the jsdom environment transform.
    const src = readFileSync('src/api/admin/metrics.ts', 'utf8');
    const idx = src.indexOf('export interface MetricsHistoryBucket');
    expect(idx).toBeGreaterThan(-1);
    expect(src.slice(idx, idx + 600)).toContain('UTC');
  });
});
