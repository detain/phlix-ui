/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import LibraryScanPage from './LibraryScanPage.vue';
import Button from '../components/ui/Button.vue';
import { useToastStore } from '../stores/useToastStore';
import { api, type ApiClient } from '../api/client';

const lib = {
  id: 'lib-1',
  name: 'Movies',
  type: 'movie',
  paths: ['/media/movies'],
  item_count: 42,
  last_scan_at: '2026-05-27T00:00:00Z',
  created_at: '2026-05-01T00:00:00Z',
};

function job(overrides: Record<string, unknown> = {}) {
  return {
    id: 'job-1',
    library_id: 'lib-1',
    status: 'running',
    queued_at: '2026-05-27T00:00:00Z',
    started_at: '2026-05-27T00:00:01Z',
    completed_at: null,
    error: null,
    ...overrides,
  };
}

interface Overrides {
  libraries?: unknown[];
  /** scan-status `job` returned for the per-library status fetch. */
  scanStatus?: unknown;
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/libraries') return { libraries: over.libraries ?? [lib] };
    if (endpoint.endsWith('/scan-status')) return { job: over.scanStatus ?? null };
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async (_endpoint: string): Promise<Record<string, unknown>> => ({}));
  const client = { get, post } as unknown as ApiClient;
  return { client, get, post };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(LibraryScanPage, { props: { client }, attachTo: document.body });
}

/**
 * phlix-ui__pages::S-pages-028 (ui-pages-035): the raw job-error disclosure is
 * admin-gated, so the suite needs both postures. Provided under the legacy
 * `'auth'` string key — the harness side of the S-design-026 dual-read law the
 * page implements (SeriesSeasons.test.ts:468 pins the same shape).
 */
function mountPageAs(client: ApiClient, isAdmin: boolean): VueWrapper {
  return mount(LibraryScanPage, {
    props: { client },
    attachTo: document.body,
    global: { provide: { auth: { isAdmin } } },
  });
}

function findBtn(w: VueWrapper, label: string) {
  return w.findAllComponents(Button).find((b) => b.attributes('aria-label') === label);
}
function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('LibraryScanPage — list + states', () => {
  it('renders a row with name, paths, type, items, last scan, and an idle status', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/libraries');
    const text = w.text();
    expect(text).toContain('Movies');
    expect(text).toContain('/media/movies');
    // S-pages-027: the Type column renders the label map, not the wire value.
    // Scoped to the cell: the path '/media/movies' legitimately carries the
    // lowercase substring.
    expect(text).toContain('Movie');
    expect(w.find('[data-testid="type-lib-1"]').text()).toBe('Movie');
    expect(text).toContain('42');
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Idle');
    w.unmount();
  });

  it('shows a skeleton while loading, then the table', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => (resolve = r)));
    const client = { get, post: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.library-scan__skel').exists()).toBe(true);
    resolve({ libraries: [lib] });
    await flushPromises();
    expect(w.find('.library-scan__skel').exists()).toBe(false);
    expect(w.find('.library-scan__table').exists()).toBe(true);
    w.unmount();
  });

  it('shows an empty state when there are no libraries', async () => {
    const { client } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No libraries configured');
    expect(w.find('.library-scan__table').exists()).toBe(false);
    w.unmount();
  });

  it('renders "Never" for a library that has never been scanned and "—" for unknown item count', async () => {
    const { client } = makeClient({
      libraries: [{ id: 'lib-2', name: 'Shows', type: 'series', paths: [], created_at: '2026-05-01T00:00:00Z' }],
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Never');
    expect(w.text()).toContain('—');
    // No paths → the monospace path sub-line is not rendered.
    expect(w.find('.library-scan__paths').exists()).toBe(false);
    w.unmount();
  });

  it('renders a REDACTED non-admin payload (library WITHOUT the `paths` key) without throwing', async () => {
    // Server L-4 (phlix-server b3aece4e): `/api/v1/libraries` strips `paths` for
    // non-admin callers. The page must degrade — not crash the row render — when
    // the key is ABSENT (distinct from the `paths: []` case above: an undefined
    // property access inside `v-if` is a render TypeError, not a falsy branch).
    const redacted = { id: 'lib-9', name: 'Redacted Movies', type: 'movie', created_at: '2026-05-01T00:00:00Z' };
    const { client } = makeClient({ libraries: [redacted] });
    const w = mountPage(client);
    await flushPromises();
    // The row rendered (mount did not throw, table present) …
    expect(w.find('.library-scan__table').exists()).toBe(true);
    expect(w.text()).toContain('Redacted Movies');
    // … and the paths sub-line is simply absent.
    expect(w.find('.library-scan__paths').exists()).toBe(false);
    w.unmount();
  });

  it('treats a response with no `libraries` key as empty', async () => {
    const get = vi.fn(async () => ({}));
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain('No libraries configured');
    w.unmount();
  });

  it('falls back to the shared api singleton when no client prop is given', async () => {
    const spy = vi.spyOn(api, 'get').mockResolvedValue({ libraries: [] } as never);
    const w = mount(LibraryScanPage, { attachTo: document.body });
    await flushPromises();
    expect(spy).toHaveBeenCalledWith('/api/v1/libraries');
    expect(w.text()).toContain('No libraries configured');
    w.unmount();
  });
});

describe('LibraryScanPage — load errors', () => {
  it('shows an error EmptyState + toasts when the list fails to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('DB down'));
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load libraries");
    expect(w.text()).toContain('DB down');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'DB down')).toBe(true);
    w.unmount();
  });

  it('uses a generic message for a non-Error rejection', async () => {
    const get = vi.fn().mockRejectedValue('weird');
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load libraries');
    expect(toasts.toasts.some((t) => t.message === 'Couldn’t load libraries')).toBe(true);
    w.unmount();
  });

  it('Retry re-loads after a failure', async () => {
    const get = vi
      .fn()
      .mockRejectedValueOnce(new Error('DB down'))
      .mockResolvedValueOnce({ libraries: [lib] })
      .mockResolvedValue({ job: null });
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load libraries");
    await findBtnByText(w, 'Retry')!.trigger('click');
    await flushPromises();
    expect(w.find('.library-scan__table').exists()).toBe(true);
    expect(w.text()).toContain('Movies');
    w.unmount();
  });

  it('ignores a per-library scan-status failure on load (no toast, idle badge)', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) throw new Error('status boom');
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.text()).toContain('Movies');
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Idle');
    expect(useToastStore().toasts.length).toBe(0);
    w.unmount();
  });
});

describe('LibraryScanPage — status badges', () => {
  it('shows a Running badge for an in-flight scan (legacy `job` wire shape)', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'running' }) });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Running');
    w.unmount();
  });

  it('reads the live server `scan_status` wire shape', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) return { scan_status: job({ status: 'running' }) };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Running');
    w.unmount();
  });

  it('shows a Completed badge', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'completed', completed_at: '2026-05-27T00:01:00Z' }) });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Completed');
    w.unmount();
  });

  it('shows a Queued badge', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'queued' }) });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Queued');
    w.unmount();
  });

  it('shows a Failed badge with a localized hint and NEVER the server error string (ui-pages-035)', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'failed', error: 'ffprobe missing' }) });
    const w = mountPage(client);
    await flushPromises();
    const badge = w.find('[data-testid="status-lib-1"]');
    expect(badge.text()).toContain('Failed');
    expect(badge.text()).toContain('Scan failed — check the server logs for details.');
    // The whole point of the step: server-produced job text is untrusted wire
    // copy and must not reach the member DOM at all — not in the badge, not
    // anywhere on the page (a guest mount has no admin disclosure).
    expect(badge.text()).not.toContain('ffprobe missing');
    expect(w.text()).not.toContain('ffprobe missing');
    expect(w.find('[data-testid="scan-error-details-lib-1"]').exists()).toBe(false);
    w.unmount();
  });

  it('keeps the raw job error behind an admin-only disclosure (ui-pages-035)', async () => {
    const { client } = makeClient({
      scanStatus: job({ status: 'failed', error: 'SQLSTATE[HY000]: base table not found — /var/www/app/../db.php:212' }),
    });
    const w = mountPageAs(client, true);
    await flushPromises();
    // The member-facing line still leads; the raw text appears ONLY inside the
    // collapsed disclosure, and its absence from the status span proves the
    // two are separate nodes.
    expect(w.find('[data-testid="status-lib-1"]').text()).not.toContain('SQLSTATE');
    expect(w.find('[data-testid="scan-error-lib-1"]').text()).toContain('Scan failed');
    const details = w.find('[data-testid="scan-error-details-lib-1"]');
    expect(details.exists()).toBe(true);
    expect(details.text()).toContain('Technical details');
    expect(details.find('code').text()).toContain('SQLSTATE[HY000]');
    w.unmount();
  });

  it('renders no raw-error disclosure for a signed-in non-admin (ui-pages-035)', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'failed', error: 'ffprobe missing' }) });
    const w = mountPageAs(client, false);
    await flushPromises();
    expect(w.find('[data-testid="scan-error-details-lib-1"]').exists()).toBe(false);
    expect(w.text()).not.toContain('ffprobe missing');
    w.unmount();
  });

  it('renders an unknown status string verbatim', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'paused' }) });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('paused');
    w.unmount();
  });
});

describe('LibraryScanPage — scan / rescan', () => {
  it('scan → POSTs /scan, toasts success, and refetches status', async () => {
    const { client, post, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const statusCallsBefore = get.mock.calls.filter((c) => String(c[0]).endsWith('/scan-status')).length;
    await findBtn(w, 'Scan Movies')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan');
    const statusCallsAfter = get.mock.calls.filter((c) => String(c[0]).endsWith('/scan-status')).length;
    expect(statusCallsAfter).toBeGreaterThan(statusCallsBefore);
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Scan queued.')).toBe(true);
    w.unmount();
  });

  it('rescan → POSTs /rescan and toasts success', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Rescan Movies')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/rescan');
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Rescan queued.')).toBe(true);
    w.unmount();
  });

  it('toasts when the scan POST fails (Error)', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('Worker offline'));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Scan Movies')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'Worker offline')).toBe(true);
    w.unmount();
  });

  it('toasts a generic message when the scan POST fails (non-Error)', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce('nope');
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Scan Movies')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === 'Couldn’t trigger scan.')).toBe(true);
    w.unmount();
  });

  it('toasts when the rescan POST fails (non-Error fallback)', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce('nope');
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Rescan Movies')!.trigger('click');
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.message === 'Couldn’t trigger rescan.')).toBe(true);
    w.unmount();
  });

  it('disables Scan/Rescan while a scan is running', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'running' }) });
    const w = mountPage(client);
    await flushPromises();
    expect((findBtn(w, 'Scan Movies')!.element as HTMLButtonElement).disabled).toBe(true);
    expect((findBtn(w, 'Rescan Movies')!.element as HTMLButtonElement).disabled).toBe(true);
    w.unmount();
  });

  it('disables Scan/Rescan while a scan is queued', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'queued' }) });
    const w = mountPage(client);
    await flushPromises();
    expect((findBtn(w, 'Scan Movies')!.element as HTMLButtonElement).disabled).toBe(true);
    w.unmount();
  });

  it('leaves Scan/Rescan enabled when idle or completed', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'completed' }) });
    const w = mountPage(client);
    await flushPromises();
    expect((findBtn(w, 'Scan Movies')!.element as HTMLButtonElement).disabled).toBe(false);
    w.unmount();
  });

  it('double-click fires the scan POST exactly once (local in-flight gate)', async () => {
    // phlix-ui-pages-018(a): the server-derived disable left a window between the
    // click and the awaited status refetch where a second click POSTed again. The
    // gate is per-library, so a rescan click during a pending scan is blocked too.
    const resolvers: Array<() => void> = [];
    const { get } = makeClient();
    const post = vi.fn(
      () =>
        new Promise<Record<string, unknown>>((resolve) =>
          resolvers.push(() => resolve({})),
        ),
    );
    const w = mountPage({ get, post } as unknown as ApiClient);
    await flushPromises();
    const scanBtn = findBtn(w, 'Scan Movies')!;
    await scanBtn.trigger('click');
    await scanBtn.trigger('click');
    await findBtn(w, 'Rescan Movies')!.trigger('click');
    expect(post).toHaveBeenCalledTimes(1);
    resolvers.shift()!();
    await flushPromises();
    // The gate is cleared in `finally`: the next click POSTs again.
    await findBtn(w, 'Scan Movies')!.trigger('click');
    expect(post).toHaveBeenCalledTimes(2);
    resolvers.shift()!();
    await flushPromises();
    w.unmount();
  });

  it('a pending scan on one library leaves other libraries fully operable', async () => {
    // phlix-ui-pages-018(a) teeth: the gate is PER-library. A global in-flight
    // boolean would strand every other row behind one library's pending POST.
    const lib2 = { ...lib, id: 'lib-2', name: 'Books', type: 'book', paths: ['/media/books'] };
    const resolvers: Array<() => void> = [];
    const { get } = makeClient({ libraries: [lib, lib2] });
    const post = vi.fn((endpoint: string) => {
      if (endpoint.includes('lib-1'))
        return new Promise<Record<string, unknown>>((resolve) => resolvers.push(() => resolve({})));
      return Promise.resolve({});
    });
    const w = mountPage({ get, post } as unknown as ApiClient);
    await flushPromises();
    await findBtn(w, 'Scan Movies')!.trigger('click'); // lib-1's POST stays pending
    await flushPromises();
    const booksBtn = findBtn(w, 'Scan Books')!;
    expect((booksBtn.element as HTMLButtonElement).disabled).toBe(false);
    await booksBtn.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-2/scan');
    // The pending library's own row keeps its gate closed while the other is free.
    expect((findBtn(w, 'Scan Movies')!.element as HTMLButtonElement).disabled).toBe(true);
    resolvers.shift()!();
    await flushPromises();
    w.unmount();
  });
});

describe('LibraryScanPage — status freshness', () => {
  it('labels the status stale after consecutive poll failures, preserving the last-known timestamp', async () => {
    // phlix-ui-pages-018(b): the swallowed status error pinned the last server
    // label forever — an in-flight scan could look 'idle' (or 'completed') with no
    // signal that the data is stale. After N consecutive failures the cell must
    // say 'Status unavailable' and keep the last successful timestamp on screen.
    let failStatus = false;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) {
        if (failStatus) throw new Error('status down');
        return { job: job({ status: 'completed', completed_at: '2026-05-27T00:01:00Z' }) };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async () => ({}));
    const w = mountPage({ get, post } as unknown as ApiClient);
    await flushPromises();
    const cell = () => w.find('[data-testid="status-lib-1"]');
    expect(cell().text()).toContain('Completed');

    failStatus = true;
    await findBtn(w, 'Scan Movies')!.trigger('click'); // poll failure 1
    await flushPromises();
    expect(cell().text()).toContain('Completed'); // below the threshold: label unchanged
    await findBtn(w, 'Scan Movies')!.trigger('click'); // poll failure 2
    await flushPromises();
    expect(cell().text()).toContain('Completed'); // boundary pin: flip is at 3, not 2
    await findBtn(w, 'Scan Movies')!.trigger('click'); // poll failure 3 → stale
    await flushPromises();

    expect(cell().text()).toContain('Status unavailable');
    expect(cell().text()).not.toContain('Completed'); // stale server label not asserted
    const lastKnown = new Date('2026-05-27T00:01:00Z').toLocaleString();
    expect(cell().text()).toContain('Last known:');
    expect(cell().text()).toContain(lastKnown);
    // The row's own last-scan column stays intact.
    expect(w.find('.library-scan__date').text()).toContain(
      new Date(lib.last_scan_at!).toLocaleString(),
    );
    // A stale 'running' must not lock the controls behind a dead endpoint.
    expect((findBtn(w, 'Scan Movies')!.element as HTMLButtonElement).disabled).toBe(false);

    // A successful poll resets the counter and re-labels with fresh server state.
    failStatus = false;
    await findBtn(w, 'Scan Movies')!.trigger('click');
    await flushPromises();
    expect(cell().text()).toContain('Completed');
    expect(cell().text()).not.toContain('Status unavailable');
    expect(post).toHaveBeenCalledTimes(4);
    w.unmount();
  });
});

/* ------------------------------------------------------------------ *
 * phlix-ui__pages::S-pages-027 (ui-pages-034) — wire enums never reach
 * the member DOM as raw values. Executed-prove: every arm of the
 * scan-status enum and of the library-type enum renders its catalog
 * label (resolved through t()), and no badge/cell echoes the raw wire
 * value. The type cell is addressed by the data-testid the page now
 * carries; the unknown-status raw echo stays pinned above (the honest
 * fallback the reference idiom keeps).
 * ------------------------------------------------------------------ */
describe('LibraryScanPage — enum label maps render localized copy, raw wire values never reach the DOM [S-pages-027]', () => {
  const TYPES = ['movie', 'series', 'music', 'photo', 'video', 'book', 'audiobook'] as const;
  const TYPE_LABELS: Record<(typeof TYPES)[number], string> = {
    movie: 'Movie',
    series: 'Series',
    music: 'Music',
    photo: 'Photo',
    video: 'Video',
    book: 'Book',
    audiobook: 'Audiobook',
  };
  const STATUSES = ['queued', 'running', 'completed', 'failed'] as const;
  const STATUS_LABELS: Record<(typeof STATUSES)[number], string> = {
    queued: 'Queued',
    running: 'Running',
    completed: 'Completed',
    failed: 'Failed',
  };

  it('library.type: every enum arm renders its label cell, never the raw wire value', async () => {
    for (const type of TYPES) {
      const typed = { ...lib, type };
      const { client } = makeClient({ libraries: [typed] });
      const w = mountPage(client);
      await flushPromises();
      const cell = w.find('[data-testid="type-lib-1"]');
      expect(cell.exists(), 'the Type cell is addressable').toBe(true);
      expect(cell.text().trim(), `type "${type}" renders its label`).toBe(TYPE_LABELS[type]);
      expect(cell.text().trim().length).toBeGreaterThan(0);
      // Case-sensitive negative: 'Movie' is the label; 'movie' is the value.
      expect(cell.text()).not.toContain(type);
      w.unmount();
    }
  });

  it('scan status: every job arm renders its label badge, never the raw wire value', async () => {
    for (const status of STATUSES) {
      const { client } = makeClient({ scanStatus: job({ status }) });
      const w = mountPage(client);
      await flushPromises();
      const badge = w.find('[data-testid="status-lib-1"]');
      expect(badge.text(), `status "${status}" renders its label`).toContain(STATUS_LABELS[status]);
      // The badge's own text is exactly the label (no raw echo arm).
      expect(badge.find('.phlix-badge').text().trim()).toBe(STATUS_LABELS[status]);
      w.unmount();
    }
  });

  it('the maps ride t(): a consumer messages override reaches the rendered labels', async () => {
    const { get, post } = makeClient();
    const w = mount(LibraryScanPage, {
      props: { client: { get, post } as unknown as ApiClient },
      attachTo: document.body,
      global: { provide: { phlixConfig: { messages: { library: { typeMovie: 'Filme' } } } } },
    });
    await flushPromises();
    expect(w.find('[data-testid="type-lib-1"]').text()).toBe('Filme');
    w.unmount();
  });
});
