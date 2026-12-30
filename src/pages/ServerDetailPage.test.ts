/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import ServerDetailPage from './ServerDetailPage.vue';
import Button from '../components/ui/Button.vue';
import { api, type ApiClient } from '../api/client';

const NOW = Math.floor(Date.now() / 1000);

function makeDetail(over: Record<string, unknown> = {}) {
  return {
    server: {
      id: 'srv-1',
      server_name: 'Home Theater',
      version: '1.2.3',
      status: 'online',
      last_seen_at: NOW - 30,
      hostname_candidates: ['home.local'],
      relay_active: true,
      subdomain: 'home',
      fqdn: 'home.phlix.tv',
    },
    relay_session: {
      id: 'rs1',
      worker_node: 'edge-1',
      // FIX-XHUB2 M4 honesty: the hub wire ships opened_at as UNIX SECONDS
      // (ServerDetailController::unixSeconds → int|null), never an ISO string.
      opened_at: NOW - 3600,
      bytes_in: 2 * 1024 * 1024,
      bytes_out: 512 * 1024,
      last_frame_at: NOW - 5,
    },
    heartbeat_history: Array.from({ length: 7 }, (_, i) => ({
      id: `hb${i}`,
      version: '1.2.3',
      uptime_seconds: 3600 * (i + 1),
      active_sessions: i,
      active_transcodes: 0,
      received_at: NOW - i * 60,
    })),
    tls_status: {
      provisioned: true,
      cert_path: '/etc/tls/cert.pem',
      key_path: '/etc/tls/key.pem',
      needs_renewal: false,
      expiry_days_remaining: 60,
      // FIX-XHUB2 m4 honesty: the hub's tls_status payload carries exactly
      // these five keys — there is NO fqdn on it (fabricated before).
    },
    ...over,
  };
}

function makeClient(detail: unknown = makeDetail()) {
  const get = vi.fn(async () => detail);
  return { client: { get } as unknown as ApiClient, get };
}

function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app/servers', name: 'my-servers', component: { template: '<div/>' } },
      { path: '/app/servers/:id', name: 'server-detail', component: { template: '<div/>' } },
    ],
  });
}

async function mountPage(client: ApiClient, id = 'srv-1'): Promise<{ w: VueWrapper; router: Router }> {
  setActivePinia(createPinia());
  const router = makeRouter();
  await router.push(`/app/servers/${id}`);
  await router.isReady();
  const w = mount(ServerDetailPage, {
    props: { client, id },
    attachTo: document.body,
    global: { plugins: [router] },
  });
  return { w, router };
}

function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('ServerDetailPage — load + render', () => {
  it('loads GET /me/servers/{id} on mount and renders info/relay/TLS sections', async () => {
    const { client, get } = makeClient();
    const { w } = await mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/servers/srv-1');
    expect(w.text()).toContain('Home Theater');
    expect(w.text()).toContain('1.2.3');
    expect(w.text()).toContain('Relay session');
    expect(w.text()).toContain('edge-1'); // relay hub node value
    expect(w.text()).toContain('TLS status');
    expect(w.text()).toContain('home.phlix.tv');
    w.unmount();
  });

  it('names the relay/hostname fields in user words, not internal jargon (phlix-ui-pages-058)', async () => {
    const { client } = makeClient();
    const { w } = await mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Hostname options');
    expect(w.text()).toContain('Hub node');
    expect(w.text()).not.toContain('Hostname candidates');
    expect(w.text()).not.toContain('Worker node');
    w.unmount();
  });

  it('honours the :id route param in the request URL', async () => {
    const { client, get } = makeClient();
    const { w } = await mountPage(client, 'other-server');
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/servers/other-server');
    w.unmount();
  });

  it('shows a skeleton while loading', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => (resolve = r)));
    const { w } = await mountPage({ get } as unknown as ApiClient);
    expect(w.find('.server-detail__skeleton').exists()).toBe(true);
    resolve(makeDetail());
    await flushPromises();
    expect(w.find('.server-detail__skeleton').exists()).toBe(false);
    w.unmount();
  });

  it('shows a "no active relay session" card when relay_session is null', async () => {
    const { client } = makeClient(makeDetail({ relay_session: null }));
    const { w } = await mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No active relay session');
    w.unmount();
  });

  it('shows an error EmptyState with a Retry that re-loads', async () => {
    const get = vi
      .fn()
      .mockRejectedValueOnce(new Error('server down'))
      .mockResolvedValueOnce(makeDetail());
    const { w } = await mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load server details");
    expect(w.text()).toContain('server down');
    await findBtnByText(w, 'Retry')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Home Theater');
    w.unmount();
  });

  it('falls back to the shared api singleton when no client prop is given', async () => {
    const spy = vi.spyOn(api, 'get').mockResolvedValue(makeDetail() as never);
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push('/app/servers/srv-1');
    await router.isReady();
    const w = mount(ServerDetailPage, {
      props: { id: 'srv-1' },
      attachTo: document.body,
      global: { plugins: [router] },
    });
    await flushPromises();
    expect(spy).toHaveBeenCalledWith('/api/v1/me/servers/srv-1');
    w.unmount();
  });
});

describe('ServerDetailPage — heartbeat collapse', () => {
  it('shows only 5 of 7 heartbeats until expanded, then all 7', async () => {
    const { client } = makeClient();
    const { w } = await mountPage(client);
    await flushPromises();
    expect(w.findAll('.server-detail__table tbody tr')).toHaveLength(5);
    const toggle = findBtnByText(w, 'Show all (7)')!;
    expect(toggle).toBeTruthy();
    await toggle.trigger('click');
    await flushPromises();
    expect(w.findAll('.server-detail__table tbody tr')).toHaveLength(7);
    expect(findBtnByText(w, 'Show less')).toBeTruthy();
    w.unmount();
  });

  it('shows an empty message when there is no heartbeat history', async () => {
    const { client } = makeClient(makeDetail({ heartbeat_history: [] }));
    const { w } = await mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No heartbeat history available');
    w.unmount();
  });
});

/**
 * S134 — the TLS expiry line goes through the shared plural helper.
 *
 * This was one of the shapes the plan's four-form inventory could not see: the
 * template hard-coded `days` with no singular branch at all, so a certificate one
 * day from expiry rendered "1 days remaining". Pinned by mutation — swapping the
 * helper's arguments left the whole suite green before this block existed.
 */
describe('ServerDetailPage — TLS expiry pluralisation (S134)', () => {
  const expiryText = (w: VueWrapper) =>
    w.findAll('.server-detail__info-row')
      .map((n) => n.text())
      .find((t) => t.startsWith('Expiry'));

  it('renders the PLURAL noun for a normal expiry window', async () => {
    const { client } = makeClient(makeDetail());
    const { w } = await mountPage(client);
    await flushPromises();
    expect(expiryText(w)).toContain('60 days remaining');
    w.unmount();
  });

  it('renders the SINGULAR noun with exactly one day left', async () => {
    const detail = makeDetail() as Record<string, unknown>;
    (detail['tls_status'] as Record<string, unknown>)['expiry_days_remaining'] = 1;
    const { client } = makeClient(detail);
    const { w } = await mountPage(client);
    await flushPromises();
    expect(expiryText(w)).toContain('1 day remaining');
    expect(expiryText(w)).not.toContain('1 days');
    w.unmount();
  });

  it('still shows the expired state rather than a pluralised zero', async () => {
    const detail = makeDetail() as Record<string, unknown>;
    (detail['tls_status'] as Record<string, unknown>)['expiry_days_remaining'] = 0;
    const { client } = makeClient(detail);
    const { w } = await mountPage(client);
    await flushPromises();
    expect(expiryText(w)).toContain('Expired!');
    w.unmount();
  });
});

describe('ServerDetailPage — navigation', () => {
  it('Back to my servers navigates to /app/servers', async () => {
    const { client } = makeClient();
    const { w, router } = await mountPage(client);
    await flushPromises();
    const push = vi.spyOn(router, 'push');
    await findBtnByText(w, 'Back to my servers')!.trigger('click');
    expect(push).toHaveBeenCalledWith('/app/servers');
    w.unmount();
  });
});

/**
 * UI-M22 / FIX-XHUB2 P2+P6 — hub wire truth.
 *
 * ServerDetailController::unixSeconds() ships relay_session.opened_at and
 * last_frame_at as UNIX SECONDS (int|null — never a zone-implied DATETIME
 * string), and its tls_status payload has no fqdn key at all (the domain is
 * `server.fqdn`). Before the cure the page typed opened_at as a string and
 * piped it through `new Date(isoStr)` — with an honest int fixture that
 * interprets seconds as milliseconds and prints a January-1970 date — and
 * rendered a tlsStatus.fqdn the hub never sends.
 */
describe('ServerDetailPage — hub wire truth (UI-M22)', () => {
  const rowText = (w: VueWrapper, label: string) =>
    w.findAll('.server-detail__info-row')
      .map((n) => n.text())
      .find((t) => t.startsWith(label));

  it('renders a UNIX-SECONDS opened_at as relative time — never a 1970 date', async () => {
    const detail = makeDetail({
      relay_session: {
        id: 'rs1',
        worker_node: 'edge-1',
        opened_at: NOW - 7200, // hub form: unix seconds
        bytes_in: 0,
        bytes_out: 0,
        last_frame_at: NOW - 5,
      },
    });
    const { client } = makeClient(detail);
    const { w } = await mountPage(client);
    await flushPromises();
    expect(rowText(w, 'Session opened')).toContain('2h ago');
    expect(rowText(w, 'Session opened')).not.toContain('1970');
    w.unmount();
  });

  it('renders an em-dash when opened_at is null (unixSeconds ships null)', async () => {
    const detail = makeDetail({
      relay_session: {
        id: 'rs1',
        worker_node: 'edge-1',
        opened_at: null,
        bytes_in: 0,
        bytes_out: 0,
        last_frame_at: NOW - 5,
      },
    });
    const { client } = makeClient(detail);
    const { w } = await mountPage(client);
    await flushPromises();
    expect(rowText(w, 'Session opened')).toContain('—');
    w.unmount();
  });

  it('renders the Domain row from server.fqdn — tls_status carries no fqdn', async () => {
    const { client } = makeClient(); // honest fixture: five-key tls_status only
    const { w } = await mountPage(client);
    await flushPromises();
    expect(rowText(w, 'Domain')).toContain('home.phlix.tv');
    w.unmount();
  });
});

/**
 * S-ui-pages-04 — the server detail pane takes its id as a PROP; a parent that
 * swaps servers without re-mounting (the router reuses the component across
 * :id changes) used to keep showing the first server. The page now watches
 * props.id with a generation guard, so a slow original response can never
 * paint over the newer one.
 */
describe('ServerDetailPage — same-route id change (S-ui-pages-04)', () => {
  it('re-fetches when the id prop changes and a stale success cannot repaint', async () => {
    const office = makeDetail({
      server: {
        id: 'srv-2',
        server_name: 'Office Box',
        version: '2.0.0',
        status: 'online',
        last_seen_at: NOW,
        hostname_candidates: ['office.local'],
        relay_active: false,
        subdomain: 'office',
        fqdn: 'office.phlix.tv',
      },
    });
    let releaseStale: (d: unknown) => void = () => {};
    const stalePromise = new Promise<unknown>((resolve) => { releaseStale = resolve; });
    const get = vi.fn((url: unknown) => {
      if (String(url).endsWith('/srv-1')) return stalePromise; // first server parks
      return Promise.resolve(office);
    });
    const client = { get } as unknown as ApiClient;

    const { w } = await mountPage(client, 'srv-1');
    await flushPromises();

    await w.setProps({ id: 'srv-2' });
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/servers/srv-2');
    expect(w.text()).toContain('Office Box');

    releaseStale(makeDetail()); // late srv-1 arrival
    await flushPromises();
    expect(w.text()).not.toContain('Home Theater');
    expect(w.text()).toContain('Office Box');
    w.unmount();
  });
});

/* ------------------------------------------------------------------ *
 * phlix-ui__pages::S-pages-027 (ui-pages-034) — `server.status` is a
 * wire ENUM (hub migrations/002_servers.sql: online|offline|claiming|
 * disabled, mirrored by @phlix/contracts SERVER_STATUS) and this badge
 * used to print the raw literal. Executed-prove: every arm renders its
 * catalog label through t(); the raw wire value appears nowhere in the
 * member DOM. Off-vocabulary strings keep the reference idiom's honest
 * raw echo (pinned below) — inventing copy for undocumented values
 * would lie about state. The WIRE VALUE is untouched: rendering only.
 * ------------------------------------------------------------------ */
describe('ServerDetailPage — status label map renders localized copy, raw wire value never reaches the DOM [S-pages-027]', () => {
  const STATUSES = ['online', 'offline', 'claiming', 'disabled'] as const;
  const LABELS: Record<(typeof STATUSES)[number], string> = {
    online: 'Online',
    offline: 'Offline',
    claiming: 'Claiming',
    disabled: 'Disabled',
  };

  /** The status badge is the second Badge in the header badge row (version is
   * the first; the relay indicator is a span, not a .phlix-badge). */
  function statusBadge(w: VueWrapper) {
    return w.findAll('.server-detail__badges .phlix-badge')[1];
  }

  it('every status arm renders its label badge, never the raw wire value', async () => {
    for (const status of STATUSES) {
      const detail = makeDetail({ server: { ...makeDetail().server, status } });
      const { client } = makeClient(detail);
      const { w } = await mountPage(client);
      await flushPromises();
      const badge = statusBadge(w);
      expect(badge, 'the status badge renders').toBeTruthy();
      expect(badge.text().trim(), `status "${status}" renders its label`).toBe(LABELS[status]);
      expect(badge.text().trim().length).toBeGreaterThan(0);
      // Negative on the BADGE ROW (where the wire literal used to render):
      // no badge echoes the raw value. Case-sensitive — 'Online' is the
      // label, 'online' is the value it replaced. (The page's help prose
      // legitimately uses the English word 'online' in a sentence; that is
      // copy, not the enum — the sweep is scoped to the badge surface.)
      for (const b of w.findAll('.server-detail__badges .phlix-badge')) {
        expect(b.text().trim(), 'no badge prints a raw wire value').not.toBe(status);
      }
      w.unmount();
    }
  });

  it('an off-vocabulary status keeps the honest raw echo (the reference idiom\'s posture)', async () => {
    const detail = makeDetail({ server: { ...makeDetail().server, status: 'provisioning' } });
    const { client } = makeClient(detail);
    const { w } = await mountPage(client);
    await flushPromises();
    expect(statusBadge(w).text().trim()).toBe('provisioning');
    w.unmount();
  });

  it('the map rides t(): a consumer messages override reaches the rendered badge', async () => {
    const { client } = makeClient(); // fixture ships status: 'online'
    setActivePinia(createPinia());
    const router = makeRouter();
    await router.push('/app/servers/srv-1');
    await router.isReady();
    const w = mount(ServerDetailPage, {
      props: { client, id: 'srv-1' },
      attachTo: document.body,
      global: { plugins: [router], provide: { phlixConfig: { messages: { servers: { statusOnline: 'En ligne' } } } } },
    });
    await flushPromises();
    expect(statusBadge(w).text().trim()).toBe('En ligne');
    w.unmount();
  });
});
