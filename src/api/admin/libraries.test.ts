/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { AdminLibrariesApi, LIBRARY_TYPES } from './libraries';
import LibrariesPage from '../../pages/admin/LibrariesPage.vue';
import Button from '../../components/ui/Button.vue';
import Select from '../../components/ui/Select.vue';
import type { ApiClient } from '../client';

const sampleLibrary = {
  id: 'lib-1',
  name: 'Movies',
  type: 'movie',
  paths: ['/media/movies'],
  options: {},
  created_at: '2026-05-27T00:00:00Z',
};

const sampleJob = {
  id: 'job-1',
  library_id: 'lib-1',
  type: 'scan' as const,
  status: 'running' as const,
  items_found: 0,
  items_added: 0,
  items_updated: 0,
  items_removed: 0,
  // 14th field, migration 095 (S129) — `decodeRow()` always emits it.
  items_failed: 0,
  current_path: null,
  error: null,
  queued_at: '2026-05-27T00:00:00Z',
  started_at: '2026-05-27T00:00:01Z',
  completed_at: null,
};

function makeApi(handlers: {
  get?: (endpoint: string, params?: Record<string, string>) => unknown;
  post?: (endpoint: string, data?: unknown) => unknown;
  put?: (endpoint: string, data?: unknown) => unknown;
  del?: (endpoint: string) => unknown;
} = {}) {
  const get = vi.fn(async (endpoint: string, params?: Record<string, string>) =>
    handlers.get ? handlers.get(endpoint, params) : {},
  );
  const post = vi.fn(async (endpoint: string, data?: unknown) =>
    handlers.post ? handlers.post(endpoint, data) : {},
  );
  const put = vi.fn(async (endpoint: string, data?: unknown) =>
    handlers.put ? handlers.put(endpoint, data) : {},
  );
  const del = vi.fn(async (endpoint: string) => (handlers.del ? handlers.del(endpoint) : {}));
  const client = { get, post, put, patch: vi.fn(), delete: del } as unknown as ApiClient;
  return { api: new AdminLibrariesApi(client), get, post, put, del };
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminLibrariesApi', () => {
  // This asserted the OLD five-member list and, explicitly,
  // `not.toContain('book')`. Migration 035 added `book` and `audiobook` to the
  // libraries.type ENUM, so the test had become a lock on the defect: the admin
  // UI offered no way to create either kind on a server that accepted both.
  // Verified against the live column and LibraryController::create()'s
  // $validTypes, which are the same seven.
  it('exposes all 7 DB-valid library types, including book and audiobook', () => {
    expect(LIBRARY_TYPES).toEqual([
      'movie',
      'series',
      'music',
      'photo',
      'video',
      'book',
      'audiobook',
    ]);
  });

  it('offers book and audiobook, which migration 035 made insertable', () => {
    expect(LIBRARY_TYPES).toContain('book');
    expect(LIBRARY_TYPES).toContain('audiobook');
  });

  // The library-kind vocabulary is NOT media_items.type (13 members). Guard
  // against someone "helpfully" merging the two lists.
  it('does not leak media-item-only types into the library kinds', () => {
    for (const notALibraryKind of ['episode', 'season', 'track', 'album', 'artist', 'audio']) {
      expect(LIBRARY_TYPES).not.toContain(notALibraryKind);
    }
  });

  it('list() GETs /api/v1/libraries and unwraps { libraries }', async () => {
    const { api, get } = makeApi({ get: () => ({ libraries: [sampleLibrary] }) });
    const result = await api.list();
    expect(get).toHaveBeenCalledWith('/api/v1/libraries');
    expect(result).toEqual([sampleLibrary]);
  });

  it('list() falls back to [] on a malformed payload', async () => {
    const { api } = makeApi({ get: () => ({ libraries: null }) });
    await expect(api.list()).resolves.toEqual([]);
  });

  it('get(id) GETs /api/v1/libraries/{id} and unwraps { library }', async () => {
    const { api, get } = makeApi({ get: () => ({ library: sampleLibrary }) });
    const result = await api.get('lib-1');
    expect(get).toHaveBeenCalledWith('/api/v1/libraries/lib-1');
    expect(result).toEqual(sampleLibrary);
  });

  it('create() POSTs the full body and parses 201 { library_id, message }', async () => {
    const { api, post } = makeApi({ post: () => ({ library_id: 'lib-9', message: 'created' }) });
    const result = await api.create({ name: 'Shows', type: 'series', paths: ['/media/tv'] });
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Shows',
      type: 'series',
      paths: ['/media/tv'],
    });
    expect(result).toEqual({ library_id: 'lib-9', message: 'created' });
  });

  it('update() PUTs only editable fields and NEVER sends `type`', async () => {
    const { api, put } = makeApi({ put: () => ({ message: 'updated' }) });
    const result = await api.update('lib-1', { name: 'Renamed', paths: ['/m'] });
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Renamed',
      paths: ['/m'],
    });
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('type');
    expect(result).toEqual({ message: 'updated' });
  });

  it('remove() DELETEs /api/v1/libraries/{id}', async () => {
    const { api, del } = makeApi({ del: () => ({ message: 'deleted' }) });
    const result = await api.remove('lib-1');
    expect(del).toHaveBeenCalledWith('/api/v1/libraries/lib-1');
    expect(result).toEqual({ message: 'deleted' });
  });

  it('scan() POSTs /scan and parses 202 { job_id, status, message }', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-1', status: 'queued', message: 'ok' }),
    });
    const result = await api.scan('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan');
    expect(result).toEqual({ job_id: 'job-1', status: 'queued', message: 'ok' });
  });

  it('rescan() POSTs /rescan with the same 202 shape', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-2', status: 'queued', message: 'ok' }),
    });
    const result = await api.rescan('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/rescan');
    expect(result.status).toBe('queued');
  });

  it('matchMetadata() POSTs /match-metadata with the 202 shape', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-m', status: 'queued', message: 'ok' }),
    });
    const result = await api.matchMetadata('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/match-metadata');
    expect(result.job_id).toBe('job-m');
  });

  it('refreshMetadata() POSTs /refresh-metadata with the 202 shape', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-r', status: 'queued', message: 'ok' }),
    });
    const result = await api.refreshMetadata('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/refresh-metadata');
    expect(result.job_id).toBe('job-r');
  });

  it('prune() POSTs /prune with the 202 shape', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-p', status: 'queued', message: 'ok' }),
    });
    const result = await api.prune('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/prune');
    expect(result.job_id).toBe('job-p');
  });

  it('clearMetadata() POSTs /clear-metadata with the 202 shape', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-cm', status: 'queued', message: 'ok' }),
    });
    const result = await api.clearMetadata('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/clear-metadata');
    expect(result.job_id).toBe('job-cm');
  });

  it('clearArtwork() POSTs /clear-artwork with the 202 shape', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-ca', status: 'queued', message: 'ok' }),
    });
    const result = await api.clearArtwork('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/clear-artwork');
    expect(result.job_id).toBe('job-ca');
  });

  it('deleteAll() POSTs /delete-all with confirm=true in BOTH the query and body', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-d', status: 'queued', message: 'ok' }),
    });
    const result = await api.deleteAll('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/delete-all?confirm=true', {
      confirm: true,
    });
    expect(result.job_id).toBe('job-d');
  });

  it('deleteAll() encodes a path-unsafe id before the ?confirm=true query', async () => {
    const { api, post } = makeApi({ post: () => ({ job_id: 'j', status: 'queued', message: 'ok' }) });
    await api.deleteAll('a/b');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/a%2Fb/delete-all?confirm=true', {
      confirm: true,
    });
  });

  it('regenerateAssets() POSTs /regenerate-assets and parses the queued arm', async () => {
    const { api, post } = makeApi({
      post: () => ({ job_id: 'job-ra', status: 'queued', message: 'Media-asset regeneration queued.' }),
    });
    const result = await api.regenerateAssets('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/regenerate-assets');
    expect(result).toEqual({
      job_id: 'job-ra',
      status: 'queued',
      message: 'Media-asset regeneration queued.',
    });
  });

  it('regenerateAssets() surfaces the already_queued arm as a success (idempotent)', async () => {
    const { api, post } = makeApi({
      post: () => ({
        job_id: 'job-ra',
        status: 'already_queued',
        message: 'A media-asset regeneration job is already queued for this library.',
      }),
    });
    const result = await api.regenerateAssets('lib-1');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/regenerate-assets');
    expect(result).toEqual({
      job_id: 'job-ra',
      status: 'already_queued',
      message: 'A media-asset regeneration job is already queued for this library.',
    });
  });

  it('scanStatus() unwraps { scan_status } (job)', async () => {
    const { api, get } = makeApi({ get: () => ({ scan_status: sampleJob }) });
    const result = await api.scanStatus('lib-1');
    expect(get).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan-status');
    expect(result).toEqual(sampleJob);
  });

  it('scanStatus() returns null when there is no job', async () => {
    const { api } = makeApi({ get: () => ({ scan_status: null }) });
    await expect(api.scanStatus('lib-1')).resolves.toBeNull();
  });

  it('scanStatus() carries items_failed through untouched (S129)', async () => {
    // The value S96 started writing to migration 095's column. The API is a
    // pass-through, so the only way to lose it is for the shape to stop
    // declaring it — which is precisely what happened for two months.
    const { api } = makeApi({ get: () => ({ scan_status: { ...sampleJob, items_failed: 7 } }) });
    const result = await api.scanStatus('lib-1');
    expect(result!.items_failed).toBe(7);
  });

  it('scanHistory() unwraps { history } and omits limit when undefined', async () => {
    const { api, get } = makeApi({ get: () => ({ history: [sampleJob] }) });
    const result = await api.scanHistory('lib-1');
    expect(get).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan-history', undefined);
    expect(result).toEqual([sampleJob]);
  });

  it('scanHistory() passes { limit: "N" } when provided', async () => {
    const { api, get } = makeApi({ get: () => ({ history: [] }) });
    await api.scanHistory('lib-1', 5);
    expect(get).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan-history', { limit: '5' });
  });

  it('scanHistory() falls back to [] on a malformed payload', async () => {
    const { api } = makeApi({ get: () => ({ history: null }) });
    await expect(api.scanHistory('lib-1')).resolves.toEqual([]);
  });

  it('propagates an error thrown by the client (e.g. a 4xx)', async () => {
    const { api } = makeApi({
      post: () => {
        throw new Error('Invalid type');
      },
    });
    await expect(api.create({ name: 'X', type: 'movie', paths: ['/p'] })).rejects.toThrow(
      'Invalid type',
    );
  });

  it('encodes path-unsafe ids in the URL', async () => {
    const { api, get } = makeApi({ get: () => ({ library: sampleLibrary }) });
    await api.get('a/b c');
    expect(get).toHaveBeenCalledWith('/api/v1/libraries/a%2Fb%20c');
  });
});

/**
 * Page-level pins for S-ui-admin-05 (phlix-ui-admin-035): the scan-history type
 * label and the create-form type Select must whitelist before casting. Rides in
 * this API file per the step's lock list — the three pins below mount the real
 * page exactly as `src/pages/admin/LibrariesPage.test.ts` does.
 */
describe('LibrariesPage — whitelist-then-cast [S-ui-admin-05 / phlix-ui-admin-035]', () => {
  const pageLib = { ...sampleLibrary };

  function pageJob(overrides: Record<string, unknown> = {}) {
    return {
      ...sampleJob,
      id: 'h-1',
      type: 'scan',
      status: 'completed',
      completed_at: '2026-05-27T02:00:00Z',
      ...overrides,
    };
  }

  function mountPage() {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [pageLib] };
      if (endpoint === '/api/v1/admin/metadata/sources') {
        return { sources: ['tmdb', 'imdb', 'tvdb', 'fanart', 'local'] };
      }
      if (endpoint.endsWith('/scan-status')) return { scan_status: null };
      if (endpoint.endsWith('/scan-history')) return { history: historyRows };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(async () => ({ job_id: 'j', status: 'queued', message: 'ok' })),
      put: vi.fn(async () => ({ message: 'updated' })),
      patch: vi.fn(),
      delete: vi.fn(async () => ({ message: 'deleted' })),
    } as unknown as ApiClient;
    return mount(LibrariesPage, {
      props: { client, pollIntervalMs: 100000 },
      attachTo: document.body,
    }) as VueWrapper;
  }

  let historyRows: unknown[] = [];

  beforeEach(() => {
    setActivePinia(createPinia());
    historyRows = [];
  });

  /** Open the scan-history modal for the Movies row and return its panel. */
  async function openHistory(w: VueWrapper): Promise<HTMLElement> {
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'History for Movies')!
      .trigger('click');
    await flushPromises();
    const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
    return panels[panels.length - 1];
  }

  it('renders the label for a recognised scan type (happy path unchanged)', async () => {
    historyRows = [pageJob({ id: 'h-known', type: 'media_assets' })];
    const w = mountPage();
    await flushPromises();
    const panel = await openHistory(w);
    expect(panel.querySelector('[data-testid="history-type-h-known"]')!.textContent!.trim()).toBe(
      'Media assets',
    );
    w.unmount();
  });

  it('falls back to the raw string for an unknown future ENUM member (posture kept)', async () => {
    historyRows = [pageJob({ id: 'h-future', type: 'reticulate_splines' })];
    const w = mountPage();
    await flushPromises();
    const panel = await openHistory(w);
    expect(panel.querySelector('[data-testid="history-type-h-future"]')!.textContent!.trim()).toBe(
      'reticulate_splines',
    );
    w.unmount();
  });

  it('falls back to the raw string for prototype keys the old cast resolved to functions', async () => {
    // phlix-ui-admin-035: `SCAN_TYPE_LABELS['toString' as ScanJobType]` returned
    // the inherited FUNCTION (truthy), so the ?? fallback never fired and the
    // cell rendered function source. The own-key whitelist now routes it to the
    // documented raw-string fallback.
    historyRows = [pageJob({ id: 'h-proto', type: 'toString' })];
    const w = mountPage();
    await flushPromises();
    const panel = await openHistory(w);
    expect(panel.querySelector('[data-testid="history-type-h-proto"]')!.textContent!.trim()).toBe(
      'toString',
    );
    w.unmount();
  });

  it('create-form Select: a known member updates the typed ref', async () => {
    const w = mountPage();
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.text().trim() === 'Add library')!
      .trigger('click');
    await flushPromises();
    const select = w
      .findAllComponents(Select)
      .find((s) => s.props('label') === 'Type')!;
    await select.vm.$emit('update:modelValue', 'music');
    await flushPromises();
    expect(select.props('modelValue')).toBe('music');
    w.unmount();
  });

  it('create-form Select: a garbage emission cannot poison the typed ref', async () => {
    // The old handler was `String(v) as LibraryType` — anything emitted landed
    // in the ref and rode the next create POST as a bogus type.
    const w = mountPage();
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.text().trim() === 'Add library')!
      .trigger('click');
    await flushPromises();
    const select = w
      .findAllComponents(Select)
      .find((s) => s.props('label') === 'Type')!;
    await select.vm.$emit('update:modelValue', 'quantum');
    await flushPromises();
    expect(select.props('modelValue')).toBe('movie'); // rejected; default stands
    await select.vm.$emit('update:modelValue', 'audiobook');
    await flushPromises();
    expect(select.props('modelValue')).toBe('audiobook'); // known member still lands
    w.unmount();
  });
});
