/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import LibrariesPage from './LibrariesPage.vue';
import Button from '../../components/ui/Button.vue';
import Select from '../../components/ui/Select.vue';
import Switch from '../../components/ui/Switch.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import SourcePriorityEditor from '../../components/SourcePriorityEditor.vue';
import { useToastStore } from '../../stores/useToastStore';
import { SCAN_JOB_TYPES } from '../../api/admin/libraries';
import type { ApiClient } from '../../api/client';
import { readBuiltCss, scopedRuleBodies } from '../../test/builtCss';

const lib = {
  id: 'lib-1',
  name: 'Movies',
  type: 'movie',
  paths: ['/media/movies'],
  options: {},
};

function job(overrides: Record<string, unknown> = {}) {
  return {
    id: 'job-1',
    library_id: 'lib-1',
    type: 'scan',
    status: 'running',
    items_found: 0,
    items_added: 0,
    items_updated: 0,
    items_removed: 0,
    // Migration 095 / `ScanJobRepository::decodeRow()` always emits this as a
    // concrete integer, so the fixture must too — a fixture that omits it would
    // let the page's `?? 0` fallback stand in for a real server value (S129).
    items_failed: 0,
    current_path: null,
    error: null,
    queued_at: '2026-05-27T00:00:00Z',
    started_at: '2026-05-27T00:00:01Z',
    completed_at: null,
    ...overrides,
  };
}

interface Overrides {
  libraries?: unknown[];
  /** Default scan-status returned for the per-library status fetch on load. */
  scanStatus?: unknown;
  history?: unknown[];
  /** Sources returned by GET /api/v1/admin/metadata/sources. */
  sources?: string[];
}

/** Default built-in source order the metadata-sources endpoint returns. */
const DEFAULT_SOURCES = ['tmdb', 'imdb', 'tvdb', 'fanart', 'local'];

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/libraries') return { libraries: over.libraries ?? [lib] };
    if (endpoint === '/api/v1/admin/metadata/sources') {
      return { sources: over.sources ?? DEFAULT_SOURCES };
    }
    if (endpoint.endsWith('/scan-status')) return { scan_status: over.scanStatus ?? null };
    if (endpoint.endsWith('/scan-history')) return { history: over.history ?? [] };
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(
    async (_endpoint: string, _data?: unknown): Promise<Record<string, unknown>> => ({
      job_id: 'job-1',
      status: 'queued',
      message: 'Scan queued.',
    }),
  );
  const put = vi.fn(async (_endpoint: string, _data?: unknown) => ({ message: 'updated' }));
  const del = vi.fn(async () => ({ message: 'deleted' }));
  const client = { get, post, put, patch: vi.fn(), delete: del } as unknown as ApiClient;
  return { client, get, post, put, del };
}

function mountPage(client: ApiClient, pollIntervalMs = 50): VueWrapper {
  return mount(LibrariesPage, {
    props: { client, pollIntervalMs },
    attachTo: document.body,
  });
}

function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}
function findBtnIn(w: VueWrapper, root: Element, text: string) {
  return w
    .findAllComponents(Button)
    .find((b) => b.text().trim() === text && root.contains(b.element));
}
function modalPanel(): HTMLElement {
  const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
  return panels[panels.length - 1];
}

/** Open the "More actions" overflow menu for the Movies row and return its teleported item buttons. */
async function openMoreMenu(w: VueWrapper): Promise<HTMLButtonElement[]> {
  await w
    .findAllComponents(Button)
    .find((b) => b.attributes('aria-label') === 'More actions for Movies')!
    .trigger('click');
  await flushPromises();
  return Array.from(document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
}

function menuItem(items: HTMLButtonElement[], label: string): HTMLButtonElement {
  return items.find((el) => el.textContent?.trim() === label)!;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Admin LibrariesPage — list', () => {
  it('renders rows with name, type, path count and idle status', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/libraries');
    const text = w.text();
    expect(text).toContain('Movies');
    expect(text).toContain('movie');
    expect(text).toContain('1 paths');
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Idle');
    w.unmount();
  });

  it('shows a skeleton while loading then the table', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => { resolve = r; }));
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.admin-libraries__skel').exists()).toBe(true);
    resolve({ libraries: [] });
    await flushPromises();
    expect(w.text()).toContain('No libraries yet');
    w.unmount();
  });

  it('shows an empty state with no libraries', async () => {
    const { client } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No libraries yet');
    w.unmount();
  });

  it('shows an in-body error state (+ toast) when the list fails to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('DB down'));
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    // R5.3d.1: the load failure renders an in-body EmptyState (error + Retry)
    // instead of falling through to the misleading "No libraries yet", and still
    // fires a toast.
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toContain('load libraries');
    expect(w.text()).toContain('DB down');
    expect(w.text()).not.toContain('No libraries yet');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'DB down')).toBe(true);
    w.unmount();
  });

  it('retries the list load from the error state', async () => {
    // Fail the FIRST /api/v1/libraries call, succeed on the retry. The mock is
    // endpoint-aware (not order-based) because the page also fetches the source
    // list on mount, which must not consume the one-shot failure.
    let libraryCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') {
        libraryCall += 1;
        if (libraryCall === 1) throw new Error('DB down');
        return { libraries: [lib] };
      }
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) return { scan_status: null };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage(
      { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient,
      100000,
    );
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    await w.findComponent(EmptyState).find('button').trigger('click');
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.text()).toContain('Movies');
    w.unmount();
  });

  it('falls back to a generic message for a non-Error rejection', async () => {
    const get = vi.fn().mockRejectedValue('weird');
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(toasts.toasts.some((t) => t.message === 'Couldn’t load libraries')).toBe(true);
    w.unmount();
  });

  it('shows the error string for a failed job and a success badge for completed', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'failed', error: 'ffprobe missing' }) });
    const w = mountPage(client);
    await flushPromises();
    const badge = w.find('[data-testid="status-lib-1"]');
    expect(badge.text()).toContain('Failed');
    expect(badge.text()).toContain('ffprobe missing');
    w.unmount();
  });

  it('renders a live progress bar with percent, count and current file while running', async () => {
    const { client } = makeClient({
      scanStatus: job({
        status: 'running',
        items_found: 40,
        items_updated: 10,
        current_path: '/media/Movies/The Matrix (1999).mkv',
      }),
    });
    const w = mountPage(client);
    await flushPromises();

    const progress = w.find('[data-testid="progress-lib-1"]');
    expect(progress.exists()).toBe(true);
    // 10 / 40 = 25%
    expect(progress.text()).toContain('25%');
    expect(progress.text()).toContain('10 / 40');
    expect(progress.text()).toContain('The Matrix (1999).mkv');
    const bar = progress.find('[role="progressbar"]');
    expect(bar.attributes('aria-valuenow')).toBe('25');
    expect(progress.find('.admin-libraries__progress-fill').attributes('style')).toContain('width: 25%');
    w.unmount();
  });

  it('shows no progress bar when a running job has no counts yet', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'running', items_found: 0 }) });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="progress-lib-1"]').exists()).toBe(false);
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Running');
    w.unmount();
  });
});

describe('Admin LibrariesPage — create / edit / delete', () => {
  it('creates a library and POSTs the full body then refetches', async () => {
    const { client, post, get } = makeClient({ libraries: [] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Shows'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/media/tv\n  '; ta.dispatchEvent(new Event('input'));
    // Pick the type via the Select (default is already movie; switch to series).
    w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', 'series'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    // The type is `series`, so the per-series-directory flag is included
    // (default off).
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Shows',
      type: 'series',
      paths: ['/media/tv'],
      series_per_directory: false,
    });
    expect(get.mock.calls.filter((c) => c[0] === '/api/v1/libraries').length).toBeGreaterThan(1);
    w.unmount();
  });

  it('requires a name', async () => {
    const { client, post } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Name is required.')).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('requires at least one path', async () => {
    const { client, post } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Shows'; nameInput.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('at least one path'))).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when create fails', async () => {
    const { client, post } = makeClient({ libraries: [] });
    post.mockRejectedValueOnce(new Error('Invalid library type'));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'X'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/p'; ta.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Invalid library type')).toBe(true);
    w.unmount();
  });

  it('cancels the add form without mutating', async () => {
    const { client, post } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(findBtn(w, 'Create')).toBeUndefined();
    w.unmount();
  });

  it('edit pre-fills the form, shows read-only type, and PUTs without `type`', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit Movies')!.trigger('click');
    await flushPromises();
    const panel = modalPanel();
    const nameInput = panel.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    expect(nameInput.value).toBe('Movies');
    const typeInput = panel.querySelector<HTMLInputElement>('input[aria-label="Type"]')!;
    expect(typeInput.value).toBe('movie');
    expect(typeInput.hasAttribute('readonly')).toBe(true);
    const ta = panel.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    expect(ta.value).toBe('/media/movies');
    await findBtnIn(w, panel, 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Movies',
      paths: ['/media/movies'],
    });
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('type');
    w.unmount();
  });

  it('toasts when an edit (PUT) fails', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce(new Error('update boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit Movies')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'update boom')).toBe(true);
    w.unmount();
  });

  it('deletes a library after confirmation (via overflow menu)', async () => {
    // S22: Delete now lives in the "More actions" overflow menu; it still opens
    // the same delete-confirm modal before the DELETE fires.
    const { client, del, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    menuItem(await openMoreMenu(w), 'Delete').click();
    await flushPromises();
    // Gate: nothing deleted until the confirm modal is accepted.
    expect(del).not.toHaveBeenCalled();
    expect(modalPanel().textContent).toContain('cannot be undone');
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/libraries/lib-1');
    expect(get.mock.calls.filter((c) => c[0] === '/api/v1/libraries').length).toBeGreaterThan(1);
    w.unmount();
  });

  /**
   * ui__webux m26 — the library-delete confirm said LESS than its own sub-op:
   * 'Delete all items' spells out watch progress / favorites / ratings, while
   * deleting the library (which destroys strictly more — the rows AND the
   * library) only said name + 'cannot be undone'. The server's GET
   * /api/v1/libraries enriches each row with `item_count` (omitted when the
   * count rail is unwired), so the copy states the scope and — where the wire
   * provided one — the actual item count.
   */
  it('delete confirm states the row item count when the server provides it (ui__webux m26)', async () => {
    const { client, del } = makeClient({ libraries: [{ ...lib, item_count: 4213 }] });
    const w = mountPage(client);
    await flushPromises();
    menuItem(await openMoreMenu(w), 'Delete').click();
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    const text = modalPanel().querySelector('p')?.textContent ?? '';
    expect(text).toContain('cannot be undone');
    expect(text).toContain('4,213');
    expect(text).toContain('watch progress');
    w.unmount();
  });

  it('delete confirm states the scope honestly with no fabricated count when the row omits item_count (ui__webux m26)', async () => {
    const { client } = makeClient(); // default row carries no item_count — the real unwired shape
    const w = mountPage(client);
    await flushPromises();
    menuItem(await openMoreMenu(w), 'Delete').click();
    await flushPromises();
    const text = modalPanel().querySelector('p')?.textContent ?? '';
    expect(text).toContain('every item it contains');
    expect(text).toContain('watch progress');
    // No digits: an absent count must never be invented.
    expect(text).not.toMatch(/\d/);
    w.unmount();
  });

  it('toasts when deleting fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('delete boom'));
    const w = mountPage(client);
    await flushPromises();
    menuItem(await openMoreMenu(w), 'Delete').click();
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'delete boom')).toBe(true);
    w.unmount();
  });

  it('cancels the delete confirm without deleting', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    menuItem(await openMoreMenu(w), 'Delete').click();
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    w.unmount();
  });
});

describe('Admin LibrariesPage — series-per-directory toggle', () => {
  /**
   * Find the per-series-directory Switch inside the currently open modal.
   * Matched by label so it is NOT confused with the movie-only auto-collections
   * Switch (S33), which is a sibling boolean toggle in the same form.
   */
  function seriesSwitchInModal(w: VueWrapper) {
    const panel = modalPanel();
    return w
      .findAllComponents(Switch)
      .find((s) => panel.contains(s.element) && s.text().includes('Each series is in its own folder'));
  }

  it('hides the toggle for non-series types and shows it for series', async () => {
    const { client } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    // Default type is `movie` → no toggle.
    expect(seriesSwitchInModal(w)).toBeUndefined();
    // Switch the type to `series` → toggle appears.
    w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', 'series'));
    await flushPromises();
    const sw = seriesSwitchInModal(w);
    expect(sw).toBeDefined();
    expect(sw!.text()).toContain('Each series is in its own folder');
    w.unmount();
  });

  it('creates a series library with the toggle ON → series_per_directory: true', async () => {
    const { client, post } = makeClient({ libraries: [] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Anime'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/vault1/anime'; ta.dispatchEvent(new Event('input'));
    w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', 'series'));
    await flushPromises();
    // Flip the toggle on.
    await seriesSwitchInModal(w)!.find('button[role="switch"]').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Anime',
      type: 'series',
      paths: ['/vault1/anime'],
      series_per_directory: true,
    });
    w.unmount();
  });

  it('edit populates the toggle from lib.options and reflects a change in the PUT', async () => {
    const seriesLib = {
      id: 'lib-2',
      name: 'TV',
      type: 'series',
      paths: ['/vault1/tv'],
      options: { series_per_directory: true },
    };
    const { client, put } = makeClient({ libraries: [seriesLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit TV')!
      .trigger('click');
    await flushPromises();
    // The toggle is pre-filled ON from options.series_per_directory.
    const sw = seriesSwitchInModal(w)!;
    expect(sw.props('modelValue')).toBe(true);
    // Turn it off, then save.
    await sw.find('button[role="switch"]').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-2', {
      name: 'TV',
      paths: ['/vault1/tv'],
      series_per_directory: false,
    });
    w.unmount();
  });

  it('coerces a string "true" option value when populating the edit toggle', async () => {
    const seriesLib = {
      id: 'lib-3',
      name: 'Shows',
      type: 'series',
      paths: ['/vault1/shows'],
      options: { series_per_directory: 'true' },
    };
    const { client } = makeClient({ libraries: [seriesLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Shows')!
      .trigger('click');
    await flushPromises();
    expect(seriesSwitchInModal(w)!.props('modelValue')).toBe(true);
    w.unmount();
  });
});

describe('Admin LibrariesPage — scan / rescan / metadata + polling', () => {
  it('scan → 202 toast → polls running then completed and STOPS', async () => {
    vi.useFakeTimers();
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      // S-admin-020: the page now RETRIES a failed sources load (ui-admin-051),
      // so this hand-rolled mock must answer the endpoint — a throw would
      // schedule the 5s sources ladder and pollute the total-call assertions.
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        if (statusCall === 1) return { scan_status: null }; // initial load
        if (statusCall === 2) return { scan_status: job({ status: 'running' }) }; // immediate poll
        return { scan_status: job({ status: 'completed', completed_at: '2026-05-27T00:01:00Z' }) };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async () => ({ job_id: 'job-1', status: 'queued', message: 'Scan queued.' }));
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mount(LibrariesPage, { props: { client, pollIntervalMs: 1000 }, attachTo: document.body });

    await vi.advanceTimersByTimeAsync(0);
    expect(w.text()).toContain('Movies');

    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Scan Movies')!.trigger('click');
    await vi.advanceTimersByTimeAsync(0);
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Running');
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan');

    const callsAfterRunning = get.mock.calls.length;
    await vi.advanceTimersByTimeAsync(1000);
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Completed');
    const callsAfterCompleted = get.mock.calls.length;
    expect(callsAfterCompleted).toBeGreaterThan(callsAfterRunning);

    // Further ticks must NOT poll again (interval stopped).
    await vi.advanceTimersByTimeAsync(5000);
    expect(get.mock.calls.length).toBe(callsAfterCompleted);
    w.unmount();
  });

  it('rescan (via overflow menu) → POSTs the /rescan endpoint', async () => {
    // S22: Rescan now lives in the "More actions" overflow menu, not inline.
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Rescan').click();
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/rescan');
    w.unmount();
  });

  it('regenerate media assets (via overflow menu) → POSTs the /regenerate-assets endpoint', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Regenerate media assets').click();
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/regenerate-assets');
    w.unmount();
  });

  it('regenerate media assets toasts the already_queued success when a job is active', async () => {
    const { client, post } = makeClient();
    post.mockResolvedValueOnce({
      job_id: 'job-ra',
      status: 'already_queued',
      message: 'A media-asset regeneration job is already queued for this library.',
    });
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Regenerate media assets').click();
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/regenerate-assets');
    const toasts = useToastStore();
    expect(
      toasts.toasts.some(
        (t) => t.message === 'A media-asset regeneration job is already queued for this library.',
      ),
    ).toBe(true);
    w.unmount();
  });

  it('match metadata → POSTs the /match-metadata endpoint', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Match metadata for Movies')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/match-metadata');
    w.unmount();
  });

  it('toasts when the scan POST fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('Worker offline'));
    const w = mountPage(client, 100000);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Scan Movies')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Worker offline')).toBe(true);
    w.unmount();
  });

  it('resumes polling on load for a library with an in-flight job and stops a transient poll failure', async () => {
    vi.useFakeTimers();
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        if (statusCall === 1) return { scan_status: job({ status: 'running' }) }; // load → start polling
        throw new Error('poll boom'); // next poll fails → stop polling
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mount(LibrariesPage, { props: { client, pollIntervalMs: 1000 }, attachTo: document.body });
    await vi.advanceTimersByTimeAsync(0);
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Running');
    await vi.advanceTimersByTimeAsync(1000); // poll throws → stopPolling
    const afterFail = get.mock.calls.length;
    await vi.advanceTimersByTimeAsync(5000);
    expect(get.mock.calls.length).toBe(afterFail);
    w.unmount();
  });

  it('clears the polling interval on unmount (no further polls)', async () => {
    vi.useFakeTimers();
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) return { scan_status: job({ status: 'running' }) };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mount(LibrariesPage, { props: { client, pollIntervalMs: 1000 }, attachTo: document.body });
    await vi.advanceTimersByTimeAsync(0);
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Running');
    w.unmount();
    const afterUnmount = get.mock.calls.length;
    await vi.advanceTimersByTimeAsync(5000);
    expect(get.mock.calls.length).toBe(afterUnmount);
  });

  it('ignores a per-library status failure on initial load', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) throw new Error('status boom');
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client, 100000);
    await flushPromises();
    // The list still renders; status badge falls back to Idle.
    expect(w.text()).toContain('Movies');
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Idle');
    const toasts = useToastStore();
    expect(toasts.toasts.length).toBe(0);
    w.unmount();
  });
});

describe('Admin LibrariesPage — operations help text', () => {
  it('renders the expanded per-operation help disclosure', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const details = w.find('.admin-libraries__help');
    expect(details.exists()).toBe(true);
    const text = details.text();
    // Every operation is explained with accurate semantics.
    expect(text).toContain('Scan');
    expect(text).toContain('Match metadata');
    expect(text).toContain('Recheck all metadata');
    expect(text).toContain('Rescan');
    expect(text).toContain('Non-destructive');
    expect(text).toContain('Prune removed');
    expect(text).toContain('Regenerate media assets');
    expect(text).toContain('Clear metadata');
    expect(text).toContain('Clear cached artwork');
    expect(text).toContain('Delete all items');
    expect(text).toContain('Destructive');
    w.unmount();
  });

  // S04 (updates.md #4): the help disclosure must start expanded on first load.
  // Regression guard — fails if the `open` attribute is ever removed from the <details>.
  it('renders the help disclosure expanded by default (open attribute present)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const details = w.find<HTMLDetailsElement>('.admin-libraries__help');
    expect(details.exists()).toBe(true);
    expect(details.element.hasAttribute('open')).toBe(true);
    expect(details.element.open).toBe(true);
    w.unmount();
  });
});

/**
 * S04, second acceptance criterion — "existing `[open]` CSS applies correctly".
 *
 * jsdom never applies an SFC's compiled `<style>`, so the rendered-DOM guard
 * above cannot see this half at all: measured 2026-08-01, deleting the whole
 * `.admin-libraries__help[open] .admin-libraries__help-summary` rule left the
 * full 4,205-test suite GREEN. That rule is what S04 made load-bearing — before
 * S04 the panel shipped collapsed, so the `[open]` state was the exception;
 * now it is the DEFAULT rendering of the panel on every page load, and losing
 * it collapses the summary flush against the definition list.
 *
 * Follows the `AppLayout.test.ts` / `Modal.test.ts` CSS-contract convention:
 * read the raw SFC and assert the declaration.
 */
describe('Admin LibrariesPage — the [open] help-panel CSS contract (S04)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './LibrariesPage.vue'), 'utf8');

  it('declares the open-state summary spacing rule', () => {
    expect(src).toMatch(
      /\.admin-libraries__help\[open\]\s+\.admin-libraries__help-summary\s*\{\s*margin-bottom:\s*var\(--space-3\);\s*\}/,
    );
  });

  it('does NOT put that spacing on the base summary rule, so `[open]` genuinely changes something', () => {
    // A "widening" that is already the default is not a widening. Isolate the
    // base `.admin-libraries__help-summary { … }` block (the one NOT preceded by
    // an attribute selector) and assert it carries no margin-bottom.
    const base = /(?<![\]\w-])\.admin-libraries__help-summary\s*\{([^}]*)\}/.exec(src);
    expect(base).not.toBeNull();
    expect(base![1]).not.toContain('margin-bottom');
  });
});

describe('Admin LibrariesPage — operations overflow menu', () => {
  // S22: Rescan and Delete were relocated from the inline Actions cell into this
  // overflow menu (Rescan at the top with the scan ops, Delete last with the
  // destructive ones) so the Actions column no longer wraps to a second row.
  it('renders all overflow-menu ops in order, including the relocated Rescan and Delete', async () => {
    const { client } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    const labels = items.map((el) => el.textContent?.trim());
    expect(labels).toEqual([
      'Rescan',
      'Recheck all metadata',
      'Prune removed',
      'Regenerate media assets',
      'Clear metadata',
      'Clear cached artwork',
      'Delete all items',
      'Delete',
    ]);
    w.unmount();
  });

  it('Recheck all metadata → POSTs /refresh-metadata immediately (no confirm)', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Recheck all metadata').click();
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/refresh-metadata');
    w.unmount();
  });

  // R13-14 flipped the prune law: it used to POST immediately (this file pinned
  // that as "no confirm"). Pruning now opens the confirm gate naming the library.
  it('Prune removed → shows a confirm gate naming the library, then POSTs /prune', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Prune removed').click();
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(modalPanel().textContent).toContain('Prune removed files');
    expect(modalPanel().textContent).toContain('“Movies”');
    await findBtnIn(w, modalPanel(), 'Prune removed')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/prune');
    w.unmount();
  });

  it('Clear metadata → shows a confirm gate first, then POSTs /clear-metadata', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Clear metadata').click();
    await flushPromises();
    // Gate: the POST has NOT fired yet — a confirm modal is shown.
    expect(post).not.toHaveBeenCalled();
    expect(modalPanel().textContent).toContain('filesystem basics');
    await findBtnIn(w, modalPanel(), 'Clear metadata')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/clear-metadata');
    w.unmount();
  });

  it('Clear cached artwork → shows a confirm gate first, then POSTs /clear-artwork', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Clear cached artwork').click();
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    await findBtnIn(w, modalPanel(), 'Clear artwork')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/clear-artwork');
    w.unmount();
  });

  it('Delete all items → confirm gate, then POSTs /delete-all with confirm=true', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Delete all items').click();
    await flushPromises();
    // DESTRUCTIVE: nothing fires until the confirm dialog is accepted.
    expect(post).not.toHaveBeenCalled();
    expect(modalPanel().textContent).toContain('cannot be undone');
    await findBtnIn(w, modalPanel(), 'Delete all items')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/delete-all?confirm=true', {
      confirm: true,
    });
    w.unmount();
  });

  it('Delete all items → cancelling the confirm does NOT fire the POST', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Delete all items').click();
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when a menu op POST fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('Worker offline'));
    const w = mountPage(client, 100000);
    await flushPromises();
    const items = await openMoreMenu(w);
    menuItem(items, 'Rescan').click();
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Worker offline')).toBe(true);
    w.unmount();
  });
});

describe('Admin LibrariesPage — the Actions cell must not wrap (S22)', () => {
  /**
   * S22's whole product claim is a GEOMETRY claim — "the Actions column no longer
   * wraps to a second row" — and until this block it was guarded by NOTHING.
   * Measured on master @ `19649e01`: reverting the CSS to its pre-S22 form
   * (`flex-wrap: wrap`, no `min-width`) left the ENTIRE suite green —
   * 4961 passed | 10 skipped, byte-identical to baseline. The relocation of
   * Rescan/Delete into the overflow menu is pinned (see the block above); the
   * anti-wrap CSS that is the actual fix was not.
   *
   * It cannot be pinned in jsdom: jsdom never applies an SFC's compiled `<style>`,
   * so `getBoundingClientRect()` is all zeros and nothing wraps or fails to wrap
   * there. So the contract is asserted against the BUILT stylesheet — the bytes
   * consumers install — via `scopedRuleBodies()`, which walks the minified,
   * scope-hashed, possibly at-rule-nested output rather than regexing `.vue` text.
   *
   * The numbers below come from a real chromium (playwright's bundled build)
   * rendering the built `dist/style.css` over the real markup, table row squeezed
   * by long content in the sibling columns, at 480/600/768/900/1024/1280/1440/1920:
   *
   *   pre-S22 CSS  → 4 rows, 148px tall, cell collapsed to 135px  (the reported bug)
   *   shipped CSS  → 1 row,   34px tall, cell 417px, no overflow  (at EVERY width)
   *
   * Declaration isolation at 1280 (each removed alone) says which one earns its
   * keep, and this is why the assertions below are weighted the way they are:
   *
   *   remove `flex-wrap: nowrap`  → 2 rows, 72px   ← THE load-bearing declaration
   *   remove `min-width: 300px`   → 1 row,  34px   ← inert in this layout
   *   remove `overflow-x: auto`   → 1 row,  34px   ← inert in this layout
   *
   * `min-width: 300px` and `overflow-x: auto` are still asserted, because they are
   * the step's stated reservation + overflow fallback and a silent deletion should
   * be a decision rather than an accident — but a future reader should know they
   * are belt-and-braces, NOT the mechanism. Note in particular that the real cell
   * content measures 401px, so the 300px reservation is BELOW it: if the table ever
   * did squeeze this column, `min-width` alone would not save the row, and
   * `overflow-x: auto` (scroll, don't wrap) is what would.
   */
  const css = readBuiltCss('style.css');
  const cellBodies = scopedRuleBodies(css, '.admin-libraries__actions');
  const colBodies = scopedRuleBodies(css, '.admin-libraries__actions-col');

  it('ships both rules in the built stylesheet at all (non-vacuity guard)', () => {
    // Without this, every assertion below would pass vacuously over an empty array
    // if the class were renamed, the scope hash changed, or the rule dropped.
    expect(cellBodies.length).toBeGreaterThan(0);
    expect(colBodies.length).toBeGreaterThan(0);
  });

  it('declares flex-wrap: nowrap on the actions cell — the declaration that actually stops the wrap', () => {
    expect(cellBodies.some((b) => /flex-wrap:\s*nowrap/.test(b))).toBe(true);
  });

  it('does NOT let any rule re-introduce flex-wrap: wrap on that cell', () => {
    // `nowrap` does not contain the token `wrap` after the colon, so this is a
    // genuine negative and not satisfied by the rule above.
    for (const b of cellBodies) expect(/flex-wrap:\s*wrap\b/.test(b)).toBe(false);
  });

  it('keeps the horizontal-scroll fallback so a squeezed cell scrolls instead of wrapping', () => {
    expect(cellBodies.some((b) => /overflow-x:\s*auto/.test(b))).toBe(true);
  });

  it('reserves a minimum width on both the column and the cell', () => {
    expect(cellBodies.some((b) => /min-width:\s*300px/.test(b))).toBe(true);
    expect(colBodies.some((b) => /min-width:\s*300px/.test(b))).toBe(true);
  });
});

describe('Admin LibrariesPage — scan history modal', () => {
  it('loads and renders the scan history', async () => {
    const { client, get } = makeClient({
      history: [
        job({ id: 'h1', type: 'rescan', status: 'completed', completed_at: '2026-05-27T02:00:00Z' }),
        job({ id: 'h2', type: 'scan', status: 'failed', error: 'boom' }),
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'History for Movies')!.trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan-history', undefined);
    const panel = modalPanel();
    // S129 — the Type cell is now the human label, not the raw ENUM value.
    expect(panel.querySelector('[data-testid="history-type-h1"]')!.textContent!.trim()).toBe('Rescan');
    expect(panel.querySelector('[data-testid="history-type-h2"]')!.textContent!.trim()).toBe('Scan');
    expect(panel.textContent).toContain('boom');
    w.unmount();
  });

  it('shows an empty state when there are no scans', async () => {
    const { client } = makeClient({ history: [] });
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'History for Movies')!.trigger('click');
    await flushPromises();
    expect(modalPanel().textContent).toContain('No scans yet');
    w.unmount();
  });

  it('toasts when the history GET fails', async () => {
    const { client, get } = makeClient();
    get.mockImplementation(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) return { scan_status: null };
      throw new Error('history boom');
    });
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'History for Movies')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'history boom')).toBe(true);
    w.unmount();
  });

  it('closes the history modal via Close', async () => {
    const { client } = makeClient({ history: [job({ id: 'h1' })] });
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'History for Movies')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Close')!.trigger('click');
    await flushPromises();
    expect(findBtn(w, 'Close')).toBeUndefined();
    w.unmount();
  });
});

describe('Admin LibrariesPage — per-library metadata source priority', () => {
  /** The SourcePriorityEditor inside the currently open form modal. */
  function priorityEditorInModal(w: VueWrapper) {
    const panel = modalPanel();
    return w.findAllComponents(SourcePriorityEditor).find((e) => panel.contains(e.element));
  }

  it('fetches the source list on mount', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/metadata/sources');
    w.unmount();
  });

  it('seeds the editor from the default source list when adding, and sends the reordered priority on create', async () => {
    const { client, post } = makeClient({ libraries: [] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    // The editor is seeded with the default-ordered available sources.
    const editor = priorityEditorInModal(w)!;
    expect(editor.props('modelValue')).toEqual(DEFAULT_SOURCES);
    expect(editor.props('available')).toEqual(DEFAULT_SOURCES);

    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Movies'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/media/movies'; ta.dispatchEvent(new Event('input'));
    // Reorder (as the editor would on a Down click): local first.
    editor.vm.$emit('update:modelValue', ['local', 'tmdb', 'imdb', 'tvdb', 'fanart']);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Movies',
      type: 'movie',
      paths: ['/media/movies'],
      metadata_priority: { movie: ['local', 'tmdb', 'imdb', 'tvdb', 'fanart'] },
    });
    w.unmount();
  });

  it('does NOT include metadata_priority in the create body when the editor is untouched', async () => {
    const { client, post } = makeClient({ libraries: [] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Movies'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/media/movies'; ta.dispatchEvent(new Event('input'));
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Movies',
      type: 'movie',
      paths: ['/media/movies'],
    });
    const body = post.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('metadata_priority');
    w.unmount();
  });

  it('seeds the editor from a library’s saved options.metadata_priority when editing', async () => {
    const savedLib = {
      id: 'lib-5',
      name: 'Films',
      type: 'movie',
      paths: ['/media/films'],
      options: { metadata_priority: { movie: ['local', 'tmdb'] } },
    };
    const { client } = makeClient({ libraries: [savedLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Films')!
      .trigger('click');
    await flushPromises();
    expect(priorityEditorInModal(w)!.props('modelValue')).toEqual(['local', 'tmdb']);
    w.unmount();
  });

  it('does NOT include metadata_priority in the update body when the editor is untouched', async () => {
    const savedLib = {
      id: 'lib-5',
      name: 'Films',
      type: 'movie',
      paths: ['/media/films'],
      options: { metadata_priority: { movie: ['local', 'tmdb'] } },
    };
    const { client, put } = makeClient({ libraries: [savedLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Films')!
      .trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-5', {
      name: 'Films',
      paths: ['/media/films'],
    });
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('metadata_priority');
    w.unmount();
  });

  it('sends metadata_priority: null when the admin removes every source', async () => {
    const savedLib = {
      id: 'lib-5',
      name: 'Films',
      type: 'movie',
      paths: ['/media/films'],
      options: { metadata_priority: { movie: ['local', 'tmdb'] } },
    };
    const { client, put } = makeClient({ libraries: [savedLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Films')!
      .trigger('click');
    await flushPromises();
    // Editor emits an empty list (admin removed every source).
    priorityEditorInModal(w)!.vm.$emit('update:modelValue', []);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-5', {
      name: 'Films',
      paths: ['/media/films'],
      metadata_priority: null,
    });
    w.unmount();
  });

  it('sends the MERGED full map when editing one type — other types survive (admin-014)', async () => {
    const savedLib = {
      id: 'lib-5',
      name: 'Films',
      type: 'tv',
      paths: ['/media/films'],
      options: { metadata_priority: { movie: ['tmdb', 'local'], tv: ['tvdb', 'fanart'] } },
    };
    const { client, put } = makeClient({ libraries: [savedLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Films')!
      .trigger('click');
    await flushPromises();
    // Reorder the TV override only; the movie override must ride through byte-for-byte.
    priorityEditorInModal(w)!.vm.$emit('update:modelValue', ['fanart', 'tvdb']);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body.metadata_priority).toEqual({
      movie: ['tmdb', 'local'],
      tv: ['fanart', 'tvdb'],
    });
    // Byte-compare the untouched entry: not just deep-equal, order and spelling intact.
    expect(JSON.stringify((body.metadata_priority as Record<string, string[]>)['movie'])).toBe(
      '["tmdb","local"]',
    );
    w.unmount();
  });

  it('passes untouched types through when the edited type has no stored override (admin-014)', async () => {
    const savedLib = {
      id: 'lib-5',
      name: 'Films',
      type: 'movie',
      paths: ['/media/films'],
      options: { metadata_priority: { tv: ['tvdb'], anime: ['mal'] } },
    };
    const { client, put } = makeClient({ libraries: [savedLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Films')!
      .trigger('click');
    await flushPromises();
    // Movie editor seeded from the default order (no stored movie entry); reorder it.
    priorityEditorInModal(w)!.vm.$emit('update:modelValue', ['local', 'tmdb', 'imdb', 'tvdb', 'fanart']);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body.metadata_priority).toEqual({
      tv: ['tvdb'],
      anime: ['mal'],
      movie: ['local', 'tmdb', 'imdb', 'tvdb', 'fanart'],
    });
    w.unmount();
  });

  it('empties the edited type WITHOUT clearing the other types (admin-014)', async () => {
    const savedLib = {
      id: 'lib-5',
      name: 'Films',
      type: 'movie',
      paths: ['/media/films'],
      options: { metadata_priority: { movie: ['local', 'tmdb'], tv: ['tvdb'] } },
    };
    const { client, put } = makeClient({ libraries: [savedLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Films')!
      .trigger('click');
    await flushPromises();
    // Removing every source of the EDITED type drops only its own key — the
    // server's applyMetadataPriority() treats a present map as complete and
    // sanitises per type; an emptied edited type must not send null (which
    // would clear the whole stored map).
    priorityEditorInModal(w)!.vm.$emit('update:modelValue', []);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body.metadata_priority).toEqual({ tv: ['tvdb'] });
    w.unmount();
  });

  it('keys the merged entry by the RAW wire type for an unknown-type library (admin-014/033)', async () => {
    const savedLib = {
      id: 'lib-x',
      name: 'Weird',
      type: 'discards',
      paths: ['/x'],
      options: { metadata_priority: { movie: ['tmdb'], discards: ['local'] } },
    };
    const { client, put } = makeClient({ libraries: [savedLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Weird')!
      .trigger('click');
    await flushPromises();
    // Seed reads the RAW type's own entry (['local']), not the fallback type's.
    expect(priorityEditorInModal(w)!.props('modelValue')).toEqual(['local']);
    priorityEditorInModal(w)!.vm.$emit('update:modelValue', ['local']);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    // The write lands under 'discards' — the internal movie fallback must not
    // hijack (or clobber the stored) key.
    expect(body.metadata_priority).toEqual({ movie: ['tmdb'], discards: ['local'] });
    w.unmount();
  });
});

describe('Admin LibrariesPage — image-type checkboxes (U5)', () => {
  /** A three-type catalogue with mixed defaults (poster/backdrop on, logo off). */
  const IMAGE_CATALOG = [
    { type: 'poster', label: 'Poster', default: true, providers: ['tmdb', 'fanart'] },
    { type: 'backdrop', label: 'Backdrop', default: true, providers: ['tmdb', 'fanart'] },
    { type: 'logo', label: 'Logo', default: false, providers: ['fanart'] },
  ];

  /** Find an artwork-type checkbox in the open modal by its aria-label. */
  function imageCheckbox(label: string): HTMLInputElement | null {
    return modalPanel().querySelector<HTMLInputElement>(
      `input[type="checkbox"][aria-label="${label}"]`,
    );
  }

  /** Toggle an artwork-type checkbox to `on` and fire its change handler. */
  function toggleImage(label: string, on: boolean): void {
    const box = imageCheckbox(label)!;
    box.checked = on;
    box.dispatchEvent(new Event('change'));
  }

  it('Add form seeds the checklist from defaults and POSTs the full map when toggled', async () => {
    const libWithImages = { ...lib, image_types: { available: IMAGE_CATALOG, enabled: ['poster'] } };
    const { client, post } = makeClient({ libraries: [libWithImages] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    // Defaults seed the checklist (NOT the edited library's `enabled`): poster +
    // backdrop checked, logo unchecked.
    expect(imageCheckbox('Poster')!.checked).toBe(true);
    expect(imageCheckbox('Backdrop')!.checked).toBe(true);
    expect(imageCheckbox('Logo')!.checked).toBe(false);
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Shows'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/media/tv'; ta.dispatchEvent(new Event('input'));
    toggleImage('Logo', true);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Shows',
      type: 'movie',
      paths: ['/media/tv'],
      image_types: { poster: true, backdrop: true, logo: true },
    });
    w.unmount();
  });

  it('Add form omits image_types when the checklist is untouched', async () => {
    const libWithImages = { ...lib, image_types: { available: IMAGE_CATALOG, enabled: ['poster'] } };
    const { client, post } = makeClient({ libraries: [libWithImages] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Shows'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/media/tv'; ta.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Shows',
      type: 'movie',
      paths: ['/media/tv'],
    });
    const body = post.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('image_types');
    w.unmount();
  });

  it('Edit form seeds from the library enabled set and PUTs the map when toggled', async () => {
    const libWithImages = { ...lib, image_types: { available: IMAGE_CATALOG, enabled: ['poster'] } };
    const { client, put } = makeClient({ libraries: [libWithImages] });
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit Movies')!.trigger('click');
    await flushPromises();
    // Seeded from enabled:['poster'] — only poster checked.
    expect(imageCheckbox('Poster')!.checked).toBe(true);
    expect(imageCheckbox('Backdrop')!.checked).toBe(false);
    expect(imageCheckbox('Logo')!.checked).toBe(false);
    toggleImage('Backdrop', true);
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Movies',
      paths: ['/media/movies'],
      image_types: { poster: true, backdrop: true, logo: false },
    });
    w.unmount();
  });

  it('Edit form omits image_types when the checklist is untouched', async () => {
    const libWithImages = { ...lib, image_types: { available: IMAGE_CATALOG, enabled: ['poster'] } };
    const { client, put } = makeClient({ libraries: [libWithImages] });
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit Movies')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Movies',
      paths: ['/media/movies'],
    });
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('image_types');
    w.unmount();
  });

  it('honors an explicit empty enabled set (all unchecked, not defaults)', async () => {
    const libNoneEnabled = { ...lib, image_types: { available: IMAGE_CATALOG, enabled: [] } };
    const { client } = makeClient({ libraries: [libNoneEnabled] });
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit Movies')!.trigger('click');
    await flushPromises();
    expect(imageCheckbox('Poster')!.checked).toBe(false);
    expect(imageCheckbox('Backdrop')!.checked).toBe(false);
    expect(imageCheckbox('Logo')!.checked).toBe(false);
    w.unmount();
  });

  it('hides the artwork checklist when no catalogue is available', async () => {
    const { client } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    expect(modalPanel().querySelector('.admin-libraries__imagetypes')).toBeNull();
    w.unmount();
  });
});

describe('Admin LibrariesPage — auto-collections toggle (S33)', () => {
  /** Find the auto-collections Switch inside the currently open modal (any type whose scan reaches the S33 gate). */
  function autoCollectionsSwitchInModal(w: VueWrapper) {
    const panel = modalPanel();
    return w
      .findAllComponents(Switch)
      .find((s) => panel.contains(s.element) && s.text().includes('TMDB box sets'));
  }

  it('shows the toggle for every type whose scan reaches the S33 gate and hides it for music', async () => {
    const { client } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    // Default type is `movie` → toggle present, checked by default (matching the
    // server's default-when-absent = enabled).
    const sw = autoCollectionsSwitchInModal(w);
    expect(sw).toBeDefined();
    expect(sw!.props('modelValue')).toBe(true);
    expect(sw!.text()).toContain('Automatically generate collections from TMDB box sets');
    // Every library type whose scan reaches the scanner's collection-sync gate
    // exposes the toggle (S327): movie/series/video via the main scan path and
    // photo/book/audiobook via their type-specific paths. Pre-fix the gate was
    // `type === 'movie'`, so every one of these was invisible.
    for (const reachableType of ['series', 'video', 'photo', 'book', 'audiobook']) {
      w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', reachableType));
      await flushPromises();
      expect(
        autoCollectionsSwitchInModal(w),
        `the toggle must be visible when a ${reachableType} library is selected`,
      ).toBeDefined();
    }
    // Music is routed to MusicLibraryScanner (no collection-sync block) — the
    // toggle stays hidden for it.
    w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', 'music'));
    await flushPromises();
    expect(autoCollectionsSwitchInModal(w)).toBeUndefined();
    w.unmount();
  });

  it('shows the toggle when a video library is selected (S327)', async () => {
    // Pre-fix the switch was gated `type === 'movie'`, so a `video` library —
    // whose scan reaches the S33 gate through the server's main scan path — had
    // no control at all. This test FAILS on the pre-fix shape.
    const { client } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', 'video'));
    await flushPromises();
    const sw = autoCollectionsSwitchInModal(w);
    expect(sw).toBeDefined();
    expect(sw!.props('modelValue')).toBe(true);
    w.unmount();
  });

  it('edit of a video library sends autoCollections when the toggle is flipped (S327)', async () => {
    // The persistence gate must follow the reach set, not `type === 'movie'`:
    // flipping the toggle on a non-movie library whose scan reaches the gate
    // must put autoCollections on the update body.
    const videoLib = { ...lib, type: 'video' };
    const { client, put } = makeClient({ libraries: [videoLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Movies')!
      .trigger('click');
    await flushPromises();
    const sw = autoCollectionsSwitchInModal(w)!;
    expect(sw.props('modelValue')).toBe(true);
    await sw.find('button[role="switch"]').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Movies',
      paths: ['/media/movies'],
      autoCollections: false,
    });
    w.unmount();
  });

  it('create sends autoCollections when a photo library is selected and the toggle is flipped (S327)', async () => {
    // The CREATE persistence gate must follow the reach set too: flipping the
    // toggle on a photo library (whose scan reaches the gate via the
    // type-specific path) must put autoCollections on the POST body.
    const { client, post } = makeClient({ libraries: [] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Photos'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/media/photos'; ta.dispatchEvent(new Event('input'));
    w.findAllComponents(Select).forEach((s) => s.vm.$emit('update:modelValue', 'photo'));
    await flushPromises();
    await autoCollectionsSwitchInModal(w)!.find('button[role="switch"]').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Photos',
      type: 'photo',
      paths: ['/media/photos'],
      autoCollections: false,
    });
    w.unmount();
  });

  it('edit seeds the toggle CHECKED when the payload carries no auto_collections block', async () => {
    // The default `lib` has no auto_collections → defaults to enabled (checked),
    // matching LibraryRow::autoCollectionsEnabled()'s default-when-absent = true.
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Movies')!
      .trigger('click');
    await flushPromises();
    expect(autoCollectionsSwitchInModal(w)!.props('modelValue')).toBe(true);
    w.unmount();
  });

  it('edit reflects an explicit auto_collections.enabled=false from the payload', async () => {
    const disabledLib = { ...lib, auto_collections: { enabled: false } };
    const { client } = makeClient({ libraries: [disabledLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Movies')!
      .trigger('click');
    await flushPromises();
    expect(autoCollectionsSwitchInModal(w)!.props('modelValue')).toBe(false);
    w.unmount();
  });

  it('turning the toggle OFF and saving sends autoCollections: false in the update body', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Movies')!
      .trigger('click');
    await flushPromises();
    // Seeded checked; flip it off, then save.
    const sw = autoCollectionsSwitchInModal(w)!;
    expect(sw.props('modelValue')).toBe(true);
    await sw.find('button[role="switch"]').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Movies',
      paths: ['/media/movies'],
      autoCollections: false,
    });
    w.unmount();
  });

  it('turning a disabled library back ON sends autoCollections: true', async () => {
    const disabledLib = { ...lib, auto_collections: { enabled: false } };
    const { client, put } = makeClient({ libraries: [disabledLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Movies')!
      .trigger('click');
    await flushPromises();
    const sw = autoCollectionsSwitchInModal(w)!;
    expect(sw.props('modelValue')).toBe(false);
    await sw.find('button[role="switch"]').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Movies',
      paths: ['/media/movies'],
      autoCollections: true,
    });
    w.unmount();
  });

  it('omits autoCollections from the update body when the toggle is untouched', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Movies')!
      .trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-1', {
      name: 'Movies',
      paths: ['/media/movies'],
    });
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('autoCollections');
    w.unmount();
  });

  it('create sends autoCollections when the movie toggle is flipped off', async () => {
    const { client, post } = makeClient({ libraries: [] });
    post.mockResolvedValueOnce({ library_id: 'lib-9', message: 'Library created.' });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Add library')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Films'; nameInput.dispatchEvent(new Event('input'));
    const ta = document.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    ta.value = '/media/movies'; ta.dispatchEvent(new Event('input'));
    // Type stays `movie` (the default); flip the toggle off.
    await autoCollectionsSwitchInModal(w)!.find('button[role="switch"]').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/libraries', {
      name: 'Films',
      type: 'movie',
      paths: ['/media/movies'],
      autoCollections: false,
    });
    w.unmount();
  });
});

/**
 * S129 — `items_failed` and the full `library_scan_jobs.type` ENUM.
 *
 * S96 (migration 095) started charging files a scan could not index to
 * `library_scan_jobs.items_failed`, and NOTHING in the estate rendered it: the
 * number existed only in the DB. Separately, the `ScanJob.type` union carried 3
 * of the ENUM's 9 members, so five job types rendered as raw snake_case.
 *
 * ⚠ The nine member names below are written as LITERALS on purpose. Deriving
 * them from `SCAN_JOB_TYPES` (the array the production label map is keyed by)
 * would make this suite self-adjusting: dropping a member from the array would
 * shrink both the code AND the expectation, and the test could never fail.
 */
describe('Admin LibrariesPage — items_failed + the full scan-type ENUM (S129)', () => {
  /** Every `library_scan_jobs.type` ENUM member → the label the UI must print. */
  const TYPE_LABELS: [string, string][] = [
    ['scan', 'Scan'],
    ['rescan', 'Rescan'],
    ['metadata', 'Metadata match'],
    ['metadata_refresh', 'Metadata refresh'],
    ['prune', 'Prune missing files'],
    ['clear_metadata', 'Clear metadata'],
    ['clear_artwork', 'Clear artwork'],
    ['delete_all', 'Delete all items'],
    ['media_assets', 'Media assets'],
  ];

  async function openHistory(w: VueWrapper): Promise<HTMLElement> {
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'History for Movies')!
      .trigger('click');
    await flushPromises();
    return modalPanel();
  }

  // ── the type ENUM ───────────────────────────────────────────────────────────

  it('enumerates exactly the 9 members migrations 027/030/081/084/101 define', () => {
    // Guards the LIST itself, not the rendering: an unreviewed edit to
    // SCAN_JOB_TYPES (adding a member the DB has not got, or dropping one it has)
    // fails here against literals lifted from the migration files.
    expect([...SCAN_JOB_TYPES]).toEqual([
      'scan',
      'rescan',
      'metadata',
      'metadata_refresh',
      'prune',
      'clear_metadata',
      'clear_artwork',
      'delete_all',
      'media_assets',
    ]);
  });

  it.each(TYPE_LABELS)('renders the `%s` job type as "%s" in the history table', async (type, label) => {
    const { client } = makeClient({
      history: [job({ id: 'h-t', type, status: 'completed', completed_at: '2026-05-27T02:00:00Z' })],
    });
    const w = mountPage(client);
    await flushPromises();
    const cell = (await openHistory(w)).querySelector('[data-testid="history-type-h-t"]')!;
    expect(cell.textContent!.trim()).toBe(label);
    // ...and the raw snake_case ENUM value is NOT what reaches the operator.
    // (`scan`/`rescan` differ from their labels only by case, so compare exactly.)
    expect(cell.textContent!.trim()).not.toBe(type);
    w.unmount();
  });

  it('falls back to the raw value for a member this UI does not know yet', async () => {
    // Migration 084 appended four members at once; the next one must not render a
    // blank cell while the SPA catches up.
    const { client } = makeClient({ history: [job({ id: 'h-t', type: 'reticulate_splines' })] });
    const w = mountPage(client);
    await flushPromises();
    const cell = (await openHistory(w)).querySelector('[data-testid="history-type-h-t"]')!;
    expect(cell.textContent!.trim()).toBe('reticulate_splines');
    w.unmount();
  });

  // ── items_failed on the library row ────────────────────────────────────────

  it('says a COMPLETED scan lost files (the case status alone cannot show)', async () => {
    const { client } = makeClient({
      scanStatus: job({ status: 'completed', items_found: 100, items_updated: 100, items_failed: 7 }),
    });
    const w = mountPage(client);
    await flushPromises();
    const status = w.find('[data-testid="status-lib-1"]');
    // The badge still reads Completed — which is exactly why a bare status is not
    // enough, and why the warning must render alongside it rather than instead.
    expect(status.text()).toContain('Completed');
    const failed = w.find('[data-testid="failed-lib-1"]');
    expect(failed.exists()).toBe(true);
    expect(failed.text()).toBe('7 files could not be indexed');
    w.unmount();
  });

  it('renders the warning for a FAILED job too, alongside the server error', async () => {
    // The error branch and the failed-count branch are siblings, not alternatives:
    // nesting the count inside the v-else-if chain would hide it here.
    const { client } = makeClient({
      scanStatus: job({ status: 'failed', error: 'ffprobe missing', items_failed: 2 }),
    });
    const w = mountPage(client);
    await flushPromises();
    const status = w.find('[data-testid="status-lib-1"]');
    expect(status.text()).toContain('ffprobe missing');
    expect(w.find('[data-testid="failed-lib-1"]').text()).toBe('2 files could not be indexed');
    w.unmount();
  });

  it('renders the warning for a RUNNING job too, alongside the progress bar', async () => {
    const { client } = makeClient({
      scanStatus: job({ status: 'running', items_found: 40, items_updated: 10, items_failed: 3 }),
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="progress-lib-1"]').exists()).toBe(true);
    expect(w.find('[data-testid="failed-lib-1"]').text()).toBe('3 files could not be indexed');
    w.unmount();
  });

  it('uses the singular form for exactly one lost file', async () => {
    const { client } = makeClient({ scanStatus: job({ status: 'completed', items_failed: 1 }) });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="failed-lib-1"]').text()).toBe('1 file could not be indexed');
    w.unmount();
  });

  it('shows NOTHING on a clean scan (the warning is not decorative)', async () => {
    // Two-sided control. Without this, a warning hard-coded to always render
    // would pass every assertion above.
    const { client } = makeClient({
      scanStatus: job({ status: 'completed', items_found: 100, items_updated: 100, items_failed: 0 }),
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('[data-testid="status-lib-1"]').text()).toContain('Completed');
    expect(w.find('[data-testid="failed-lib-1"]').exists()).toBe(false);
    w.unmount();
  });

  it('does not treat a missing/garbage items_failed as a failure', async () => {
    // A pre-095 row, or a proxy that drops the column, must read as clean rather
    // than rendering "NaN files could not be indexed".
    //
    // `'7'` is the case a bare `> 0` cannot reject: it is truthy AND greater than
    // zero, and would render "7 files could not be indexed" off a value the
    // server contract (INT UNSIGNED, `decodeRow()`'s `intColumn()`) says can never
    // be a string. It is here so `Number.isFinite` has a killer of its own.
    for (const bad of [undefined, null, 'seven', '7', Number.NaN, -1]) {
      const { client } = makeClient({ scanStatus: job({ status: 'completed', items_failed: bad }) });
      const w = mountPage(client);
      await flushPromises();
      expect(w.find('[data-testid="failed-lib-1"]').exists()).toBe(false);
      w.unmount();
    }
  });

  // ── items_failed in the history table ──────────────────────────────────────

  it('shows the lost-file count per row in the scan-history table', async () => {
    const { client } = makeClient({
      history: [
        job({ id: 'h1', type: 'rescan', status: 'completed', items_failed: 12 }),
        job({ id: 'h2', type: 'scan', status: 'completed', items_failed: 0 }),
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    const panel = await openHistory(w);
    expect(panel.querySelector('[data-testid="history-failed-h1"]')!.textContent!.trim()).toBe(
      '12 files could not be indexed',
    );
    // ...and the clean row renders the em-dash placeholder, not a stray count.
    expect(panel.querySelector('[data-testid="history-failed-h2"]')!.textContent!.trim()).toBe('—');
    w.unmount();
  });

  it('gives the history table a Failed column header', async () => {
    const { client } = makeClient({ history: [job({ id: 'h1' })] });
    const w = mountPage(client);
    await flushPromises();
    const heads = [...(await openHistory(w)).querySelectorAll('th')].map((th) => th.textContent!.trim());
    expect(heads).toEqual(['Type', 'Status', 'Failed', 'Queued', 'Completed', 'Error']);
    w.unmount();
  });

  // ── the out-of-scope guarantee ─────────────────────────────────────────────

  it('leaves the progress formula untouched (items_updated / items_found)', async () => {
    // S129's out-of-scope line. `items_failed` must not enter the denominator or
    // the numerator: 25/100 with 7 failures is still 25%.
    const { client } = makeClient({
      scanStatus: job({ status: 'running', items_found: 100, items_updated: 25, items_failed: 7 }),
    });
    const w = mountPage(client);
    await flushPromises();
    const bar = w.find('[data-testid="progress-lib-1"] [role="progressbar"]');
    expect(bar.attributes('aria-valuenow')).toBe('25');
    expect(w.find('[data-testid="progress-lib-1"]').text()).toContain('25% · 25 / 100');
    w.unmount();
  });
});

describe('Admin LibrariesPage — L-4 redacted rows (`paths` key absent)', () => {
  // Server L-4 (phlix-server b3aece4e) strips `paths` from /api/v1/libraries for
  // non-admin callers, and a stale-cache admin render can surface the same shape.
  // Every read of the field must degrade, never crash:
  //   • table cell `lib.paths?.length ?? 0`      → renders "0 paths"
  //   • openEdit  `lib.paths?.join('\n') ?? ''`  → opens with an EMPTY textarea
  // Mutation testing showed reverting either guard kept the suite green (every
  // fixture above carries a paths array) — these pins close that gap.
  const redacted = {
    id: 'lib-redacted',
    name: 'Private',
    type: 'movie',
    options: {},
  };

  it('renders a row without the paths key as "0 paths" instead of crashing the table', async () => {
    const { client } = makeClient({ libraries: [redacted] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Private');
    expect(w.text()).toContain('0 paths');
    w.unmount();
  });

  it('opens the edit form on a redacted row with an empty paths textarea', async () => {
    const { client, put } = makeClient({ libraries: [redacted] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Private')!
      .trigger('click');
    await flushPromises();
    // If openEdit threw on the missing `paths` (`?.` reverted), formOpen never
    // flips true and there is no modal panel to query.
    const panel = modalPanel();
    expect(panel).toBeTruthy();
    const ta = panel.querySelector<HTMLTextAreaElement>('.admin-libraries__textarea')!;
    expect(ta.value).toBe('');
    // The empty box must fall through to the "select at least one path" gate —
    // this also kills dropping the `?? ''` fallback: with pathsText left
    // undefined, parsePaths() throws before the toast and no PUT can fire.
    await findBtnIn(w, panel, 'Save')!.trigger('click');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Select at least one path.')).toBe(true);
    w.unmount();
  });
});

describe('Admin LibrariesPage — unknown wire type on edit (admin-033)', () => {
  it('renders the RAW unknown wire type verbatim in the read-only Type input', async () => {
    const weirdLib = {
      id: 'lib-x',
      name: 'Weird',
      type: 'discards',
      paths: ['/x'],
      options: {},
    };
    const { client } = makeClient({ libraries: [weirdLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Weird')!
      .trigger('click');
    await flushPromises();
    const panel = modalPanel();
    const typeInput = panel.querySelector<HTMLInputElement>('input[aria-label="Type"]')!;
    // Honest raw display (mirrors the table's `{{ lib.type }}`) — NOT the
    // 'movie' fallback the old openEdit silently mislabelled the form with.
    expect(typeInput.value).toBe('discards');
    expect(typeInput.hasAttribute('readonly')).toBe(true);
    expect(typeInput.getAttribute('aria-readonly')).toBe('true');
    w.unmount();
  });

  it('keeps the form usable and PUTs a type-less body for an unknown-type library', async () => {
    const weirdLib = {
      id: 'lib-x',
      name: 'Weird',
      type: 'discards',
      paths: ['/x'],
      options: {},
    };
    const { client, put } = makeClient({ libraries: [weirdLib] });
    const w = mountPage(client);
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Edit Weird')!
      .trigger('click');
    await flushPromises();
    // The form stays usable: the name can be edited and the save proceeds.
    const nameInput = modalPanel().querySelector<HTMLInputElement>('.admin-libraries__input')!;
    nameInput.value = 'Weird 2';
    nameInput.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/libraries/lib-x', {
      name: 'Weird 2',
      paths: ['/x'],
    });
    const body = put.mock.calls[0]![1] as Record<string, unknown>;
    // UpdateLibraryInput carries no type field — the PUT never sends one.
    expect(body).not.toHaveProperty('type');
    w.unmount();
  });
});

// ── S-ui-admin-09 (phlix-ui-admin-004 + phlix-ui-admin-016) ─────────────────
describe('Admin LibrariesPage — poll failure ladder + dispose guard (S-ui-admin-09)', () => {
  // phlix-ui-admin-016: a single transient scan-status failure used to stop the
  // library's polling outright (zero streak tolerance, frozen unlabelled
  // progress). The cure borrows the on-disk admin-14 failureStreak idiom
  // (MetricsPage/LogsPage): keep a per-library failure streak, re-probe on a
  // slow retry ladder while the streak stays below the strike limit, stamp the
  // status cell stale while degraded, and stop only AT the limit; any success
  // resets the streak to 0. phlix-ui-admin-004: timers and async continuations
  // landing after unmount must be inert (disposed flag — startPolling refuses
  // post-dispose, runOp/loadLibraries continuations bail before touching
  // state). The RETRY_MS / STRIKE_LIMIT literals below mirror the page's
  // POLL_FAILURE_RETRY_MS / POLL_FAILURE_STRIKE_LIMIT by contract.
  const RETRY_MS = 10_000;
  const STRIKE_LIMIT = 3;

  function scanStatusCalls(get: { mock: { calls: unknown[][] } }): number {
    return get.mock.calls.filter((c) => String(c[0]).endsWith('/scan-status')).length;
  }

  function statusCell(w: VueWrapper) {
    return w.find('[data-testid="status-lib-1"]');
  }

  it('keeps the ladder alive through one transient failure (re-probe, recover, resume)', async () => {
    vi.useFakeTimers();
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        if (statusCall === 1) return { scan_status: job({ status: 'running' }) };
        if (statusCall === 2) throw new Error('transient blip');
        return { scan_status: job({ status: 'running' }) };
      }
      if (endpoint.endsWith('/scan-history')) return { history: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0); // load primes running → interval armed
    expect(statusCell(w).text()).toContain('Running');

    await vi.advanceTimersByTimeAsync(1000); // poll #2 fails → strike 1, NOT stopped
    expect(scanStatusCalls(get)).toBe(2);

    await vi.advanceTimersByTimeAsync(RETRY_MS); // slow re-probe #3 succeeds → streak resets
    expect(scanStatusCalls(get)).toBe(3);
    expect(statusCell(w).text()).toContain('Running');
    expect(statusCell(w).attributes('data-stale')).toBe('false');

    await vi.advanceTimersByTimeAsync(1000); // regular interval re-armed on recovery
    expect(scanStatusCalls(get)).toBeGreaterThanOrEqual(4);
    w.unmount();
  });

  it('stops polling only at the strike limit, and the stale stamp stays once stopped', async () => {
    vi.useFakeTimers();
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        if (statusCall === 1) return { scan_status: job({ status: 'running' }) };
        throw new Error('endpoint down');
      }
      if (endpoint.endsWith('/scan-history')) return { history: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0); // prim running
    await vi.advanceTimersByTimeAsync(1000); // strike 1 → retry armed
    await vi.advanceTimersByTimeAsync(RETRY_MS); // strike 2 → retry armed
    await vi.advanceTimersByTimeAsync(RETRY_MS); // strike 3 = limit → stop
    expect(scanStatusCalls(get)).toBe(1 + STRIKE_LIMIT); // prim + exactly the strikes
    // The cell still shows the LAST KNOWN state — visibly marked stale.
    expect(statusCell(w).text()).toContain('Running');
    expect(statusCell(w).attributes('data-stale')).toBe('true');
    expect(statusCell(w).classes()).toContain('admin-libraries__status--stale');
    const frozen = get.mock.calls.length;
    await vi.advanceTimersByTimeAsync(120_000); // sticky: neither ladder revives
    expect(get.mock.calls.length).toBe(frozen);
    w.unmount();
  });

  it('resets the streak on every recovery so intermittent failures never reach the limit', async () => {
    vi.useFakeTimers();
    const failOn = new Set([2, 4, 6]);
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        if (failOn.has(statusCall)) throw new Error('flaky');
        return { scan_status: job({ status: 'running' }) };
      }
      if (endpoint.endsWith('/scan-history')) return { history: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    // running(1) → fail(2) → re-probe running(3) → tick fail(4) → re-probe
    // running(5) → tick fail(6) → re-probe running(7): every failure is followed
    // by a recovery, so the streak never reaches STRIKE_LIMIT and polling is
    // still fully alive at the end.
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1000); // fail #2 → strike 1
    await vi.advanceTimersByTimeAsync(RETRY_MS); // recover #3 → streak 0, interval resumes
    await vi.advanceTimersByTimeAsync(1000); // fail #4 → strike 1 again
    await vi.advanceTimersByTimeAsync(RETRY_MS); // recover #5
    await vi.advanceTimersByTimeAsync(1000); // fail #6 → strike 1 again
    await vi.advanceTimersByTimeAsync(RETRY_MS); // recover #7
    expect(scanStatusCalls(get)).toBe(7);
    expect(statusCell(w).attributes('data-stale')).toBe('false');
    await vi.advanceTimersByTimeAsync(1000); // tick #8: still on the regular interval
    expect(scanStatusCalls(get)).toBe(8);
    w.unmount();
  });

  it('stamps the status cell stale (class + data hook) while degraded, keeping the last known state', async () => {
    vi.useFakeTimers();
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        if (statusCall === 1) return { scan_status: job({ status: 'running' }) };
        throw new Error('degraded');
      }
      if (endpoint.endsWith('/scan-history')) return { history: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(statusCell(w).text()).toContain('Running');
    expect(statusCell(w).attributes('data-stale')).toBe('false');
    await vi.advanceTimersByTimeAsync(1000); // strike 1 → degraded: DOM-observable stamp
    expect(statusCell(w).text()).toContain('Running'); // last known kept…
    expect(statusCell(w).attributes('data-stale')).toBe('true'); // …but marked stale
    expect(statusCell(w).classes()).toContain('admin-libraries__status--stale');
    w.unmount();
  });

  it('is inert after unmount: a queued op resolving post-dispose never arms polling', async () => {
    vi.useFakeTimers();
    let resolvePost: (v: Record<string, unknown>) => void = () => {};
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        if (statusCall === 1) return { scan_status: null }; // load primes nothing
        return { scan_status: job({ status: 'running' }) };
      }
      if (endpoint.endsWith('/scan-history')) return { history: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(
      () =>
        new Promise<Record<string, unknown>>((r) => {
          resolvePost = r;
        }),
    );
    const client = {
      get,
      post,
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0);
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Scan Movies')!
      .trigger('click'); // runOp in flight — POST not yet resolved
    await vi.advanceTimersByTimeAsync(0);
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan');
    w.unmount();
    const callsAtUnmount = scanStatusCalls(get);
    resolvePost({ job_id: 'job-1', status: 'queued', message: 'Scan queued.' });
    await vi.advanceTimersByTimeAsync(0); // the deferred response lands post-dispose
    await vi.advanceTimersByTimeAsync(30_000); // an orphan poll / interval would fire here
    expect(scanStatusCalls(get)).toBe(callsAtUnmount);
  });
});

/**
 * S-ui-admin-20 (phlix-ui-admin-023): runOp had no in-flight guard — a fast
 * double-click of Scan (or an overflow menu op clicked while its POST was still
 * pending) queued the same operation twice. The per-library/per-op key set
 * blocks re-entry until the request settles.
 */
describe('Admin LibrariesPage — operation double-fire guard (S-ui-admin-20)', () => {
  it('does not queue the same scan twice while a request is in flight', async () => {
    const { client, post } = makeClient();
    let settlePost:
      | ((value: { job_id: string; status: string; message: string }) => void)
      | undefined;
    post.mockImplementationOnce(
      () =>
        new Promise<{ job_id: string; status: string; message: string }>((resolve) => {
          settlePost = resolve;
        }),
    );
    const w = mountPage(client, 100000);
    await flushPromises();
    const scan = () =>
      w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Scan Movies')!;
    await scan().trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/api/v1/libraries/lib-1/scan');
    // The row control reads disabled while the queue POST is pending...
    expect(scan().attributes('disabled')).toBeDefined();
    // ...and the handler-level guard rejects the re-trigger no matter what.
    await scan().trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(1);
    settlePost!({ job_id: 'job-1', status: 'queued', message: 'Scan queued.' });
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(1);
    // The key released: a later scan queues again (guard did not latch).
    post.mockImplementationOnce(async () => ({
      job_id: 'job-2',
      status: 'queued',
      message: 'Scan queued.',
    }));
    await scan().trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(2);
    w.unmount();
  });

  it('blocks a second DELETE while the first is pending and re-arms after', async () => {
    const { client, del } = makeClient();
    let settleDelete: ((value: { message: string }) => void) | undefined;
    del.mockImplementationOnce(
      () => new Promise<{ message: string }>((resolve) => { settleDelete = resolve; }),
    );
    const w = mountPage(client, 100000);
    await flushPromises();
    const openDeleteModal = async () => {
      const items = await openMoreMenu(w);
      menuItem(items, 'Delete').click();
      await flushPromises();
    };
    await openDeleteModal();
    const confirm = findBtnIn(w, modalPanel(), 'Delete')!;
    await confirm.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    expect(del).toHaveBeenCalledWith('/api/v1/libraries/lib-1');
    expect(confirm.attributes('aria-busy')).toBe('true');
    await confirm.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    settleDelete!({ message: 'ok' });
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    await openDeleteModal();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(2);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui-admin-017 (S-ui-admin-12b) — sequencing adoption for the scan
// history modal. Opening another library's history while a previous read is
// still in flight used to let the OLD library's rows land under the NEW
// library's title (last arrival wins), and its rejection toasted over a
// modal that had already loaded cleanly. Only the newest open may write it.
// ---------------------------------------------------------------------------
describe('Admin LibrariesPage — sequenced history modal (admin-017)', () => {
  const tvLib = { ...lib, id: 'lib-2', name: 'TV Shows', type: 'series' };

  /**
   * Client holding the FIRST lib-1 history read; lib-2 reads resolve with a
   * fresh row immediately, so a stale lib-1 response can be landed late.
   */
  function makeSequencedHistoryClient() {
    let held: { resolve: (v: unknown) => void; reject: (e: unknown) => void } | null = null;
    let heldOnce = false;
    const get = vi.fn((endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return Promise.resolve({ libraries: [lib, tvLib] });
      if (endpoint === '/api/v1/admin/metadata/sources') {
        return Promise.resolve({ sources: DEFAULT_SOURCES });
      }
      if (endpoint.endsWith('/scan-status')) return Promise.resolve({ scan_status: null });
      if (endpoint === '/api/v1/libraries/lib-1/scan-history') {
        if (!heldOnce) {
          heldOnce = true;
          return new Promise((resolve, reject) => {
            held = { resolve, reject };
          });
        }
        return Promise.resolve({ history: [] });
      }
      if (endpoint === '/api/v1/libraries/lib-2/scan-history') {
        return Promise.resolve({ history: [job({ id: 'h-fresh', library_id: 'lib-2' })] });
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const landStale = async () => {
      held!.resolve({ history: [job({ id: 'h-late', type: 'rescan' })] });
      await flushPromises();
    };
    const rejectStale = async () => {
      held!.reject(new Error('late history boom'));
      await flushPromises();
    };
    return { client: { get } as unknown as ApiClient, landStale, rejectStale };
  }

  /** Open Movies' history (held), then open TV Shows' (fresh) over it. */
  async function racedOpen(w: VueWrapper) {
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'History for Movies')!
      .trigger('click');
    await flushPromises();
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'History for TV Shows')!
      .trigger('click');
    await flushPromises();
  }

  it('a superseded library history cannot land under the newer library (admin-017)', async () => {
    const { client, landStale } = makeSequencedHistoryClient();
    const w = mountPage(client);
    await racedOpen(w);
    const panel = modalPanel();
    expect(panel.textContent).toContain('Scan history — TV Shows');
    expect(panel.querySelector('[data-testid="history-type-h-fresh"]')).toBeTruthy();
    await landStale();
    expect(modalPanel().querySelector('[data-testid="history-type-h-late"]')).toBeNull();
    expect(modalPanel().textContent).toContain('Scan history — TV Shows');
    expect(modalPanel().querySelector('[data-testid="history-type-h-fresh"]')).toBeTruthy();
    w.unmount();
  });

  it('a stale history rejection must not toast over the freshly-loaded modal (admin-017)', async () => {
    const { client, rejectStale } = makeSequencedHistoryClient();
    const w = mountPage(client);
    await racedOpen(w);
    await rejectStale();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'late history boom')).toBe(false);
    expect(modalPanel().querySelector('[data-testid="history-type-h-fresh"]')).toBeTruthy();
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui__admin::S-admin-020 (ui-admin-021 / ui-admin-047 / ui-admin-051) —
// polling LIFECYCLE. Five teeth, one pin each: (1) ONE shared ticker rotates
// over all scanning ids, so N concurrent scans emit 1 request per tick, not N;
// (2) watch(pollMs) re-arms the ticker in BOTH directions; (3) confirmDelete
// evicts the deleted id from the rotation, its ladder, and every per-id map;
// (4) a failed listSources retries — sourcesLoaded flips only after SUCCESS;
// (5) an unchanged scan report keeps its statuses entry by IDENTITY (no
// per-tick re-render churn), while a genuinely changed report still lands.
// ---------------------------------------------------------------------------
describe('Admin LibrariesPage — polling lifecycle (S-admin-020)', () => {
  const tvLib = {
    id: 'lib-2',
    name: 'TV Shows',
    type: 'series',
    paths: ['/media/tv'],
    options: {},
  };
  const photoLib = {
    id: 'lib-3',
    name: 'Photos',
    type: 'photo',
    paths: ['/media/photos'],
    options: {},
  };

  /** Mirrors the page's SOURCES_RETRY_MS by contract (same idiom as RETRY_MS in the S-ui-admin-09 block). */
  const SOURCES_RETRY_MS = 5_000;

  /**
   * Script-setup internals reached through the dev-build vm proxy (the estate
   * idiom, cf. Player.test.ts `(w.vm as unknown as {...}).fadeOutAndPause`).
   * `timers` / `pollFailureStreak` are plain objects mutated in place (the
   * snapshot the setup return holds IS the live map); `statuses` /
   * `staleStatuses` / `sourcesLoaded` are refs the proxy unwraps.
   */
  interface Internals {
    timers: Record<string, unknown>;
    pollFailureStreak: Record<string, number>;
    statuses: Record<string, Record<string, unknown>>;
    staleStatuses: Record<string, boolean>;
    sourcesLoaded: boolean;
  }
  function internals(w: VueWrapper): Internals {
    return w.vm as unknown as Internals;
  }

  function scanStatusEndpoints(get: { mock: { calls: unknown[][] } }): string[] {
    return get.mock.calls.map((c) => String(c[0])).filter((e) => e.endsWith('/scan-status'));
  }

  function endpointsFor(get: { mock: { calls: unknown[][] } }, id: string): number {
    return scanStatusEndpoints(get).filter((e) => e.includes(`/libraries/${id}/`)).length;
  }

  /** Open the "More actions" menu for a named row and click its Delete item. */
  async function askDelete(w: VueWrapper, name: string): Promise<void> {
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === `More actions for ${name}`)!
      .trigger('click');
    await vi.advanceTimersByTimeAsync(0);
    const items = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    const del = items.find((el) => el.textContent?.trim() === 'Delete');
    expect(del, `Delete menu item for ${name}`).toBeTruthy();
    del!.click();
    await vi.advanceTimersByTimeAsync(0);
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await vi.advanceTimersByTimeAsync(0);
  }

  it('one shared ticker: 3 scanning libraries emit exactly 1 request per tick, not 3 (ui-admin-021)', async () => {
    vi.useFakeTimers();
    const libs = [lib, tvLib, photoLib];
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: libs };
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) return { scan_status: job({ status: 'running' }) };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0);
    // The initial load primes one status per library: 3 requests, all running.
    expect(scanStatusEndpoints(get).length).toBe(3);
    // COUNT assertion (S-design-018 law): one tick of the shared ticker is ONE
    // request — with the old per-library intervals this would be 6.
    await vi.advanceTimersByTimeAsync(1000);
    expect(scanStatusEndpoints(get).length).toBe(4);
    await vi.advanceTimersByTimeAsync(1000);
    expect(scanStatusEndpoints(get).length).toBe(5);
    // And the rotation reaches EVERY scanning id: across 4 ticks each id is
    // polled, none starved (the counts above pin one-per-tick; this pins the
    // rotation covers the whole set instead of hammering one id).
    await vi.advanceTimersByTimeAsync(1000);
    const rotated = scanStatusEndpoints(get)
      .slice(3)
      .map((e) => e.split('/')[4]);
    expect(new Set(rotated)).toEqual(new Set(['lib-1', 'lib-2', 'lib-3']));
    w.unmount();
  });

  it('watch(pollMs) re-arms upward: nothing fires past the OLD boundary, the NEW window does (ui-admin-047)', async () => {
    vi.useFakeTimers();
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) return { scan_status: job({ status: 'running' }) };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(scanStatusEndpoints(get).length).toBe(1); // prim
    await w.setProps({ pollIntervalMs: 4000 });
    // The old 1000ms boundary must NOT fire — proof the re-arm happened.
    await vi.advanceTimersByTimeAsync(1000);
    expect(scanStatusEndpoints(get).length).toBe(1);
    // Still short of the new period…
    await vi.advanceTimersByTimeAsync(2999);
    expect(scanStatusEndpoints(get).length).toBe(1);
    // …and inside it the ticker fires — proof the re-arm armed a live ticker,
    // not just killed the old one.
    await vi.advanceTimersByTimeAsync(1);
    expect(scanStatusEndpoints(get).length).toBe(2);
    w.unmount();
  });

  it('watch(pollMs) re-arms downward: the shortened period fires before the old one would (ui-admin-047)', async () => {
    vi.useFakeTimers();
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) return { scan_status: job({ status: 'running' }) };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 4000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(scanStatusEndpoints(get).length).toBe(1);
    await w.setProps({ pollIntervalMs: 1000 });
    // Without the re-arm the 4000ms ticker would sit silent through this whole
    // window; the re-armed 1000ms ticker lands exactly one poll here.
    await vi.advanceTimersByTimeAsync(1000);
    expect(scanStatusEndpoints(get).length).toBe(2);
    w.unmount();
  });

  it('confirmDelete stops the poller and prunes statuses/staleStatuses/pollFailureStreak/timers for the deleted id (ui-admin-051)', async () => {
    vi.useFakeTimers();
    const deleted = new Set<string>();
    let lib2StatusCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') {
        return { libraries: [lib, tvLib].filter((l) => !deleted.has(l.id)) };
      }
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint === '/api/v1/libraries/lib-1/scan-status') {
        return { scan_status: job({ status: 'running' }) };
      }
      if (endpoint === '/api/v1/libraries/lib-2/scan-status') {
        lib2StatusCalls += 1;
        // Prim reports running; the rotation's first lib-2 poll fails → strike 1
        // → stale stamp + streak + slow ladder for lib-2.
        if (lib2StatusCalls === 1) return { scan_status: job({ library_id: 'lib-2', status: 'running' }) };
        throw new Error('lib-2 poll boom');
      }
      if (endpoint.endsWith('/scan-history')) return { history: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const del = vi.fn(async (endpoint: string) => {
      deleted.add(endpoint.split('/')[4]);
      return { message: 'deleted' };
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: del } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0); // prim: both running, rotation = [lib-1, lib-2]
    await vi.advanceTimersByTimeAsync(1000); // tick 1 → lib-1 succeeds (streak 0 key written)
    await vi.advanceTimersByTimeAsync(1000); // tick 2 → lib-2 fails → stale + ladder, out of rotation

    const vm = internals(w);
    // Non-vacuity: before the deletes every target map really holds the keys.
    expect(vm.timers).toHaveProperty('lib-1');
    expect(vm.statuses).toHaveProperty('lib-1');
    expect(vm.statuses).toHaveProperty('lib-2');
    expect(vm.pollFailureStreak).toHaveProperty('lib-2');
    expect(vm.staleStatuses).toHaveProperty('lib-2');

    // 1) Delete TV Shows — the DEGRADED id (stale stamp + streak + live ladder).
    await askDelete(w, 'TV Shows');
    expect(del).toHaveBeenCalledWith('/api/v1/libraries/lib-2');
    expect(vm.timers).not.toHaveProperty('lib-2');
    expect(vm.statuses).not.toHaveProperty('lib-2');
    expect(vm.pollFailureStreak).not.toHaveProperty('lib-2');
    expect(vm.staleStatuses).not.toHaveProperty('lib-2');
    // The healthy id is untouched — the prune is per-id, not a global wipe.
    expect(vm.timers).toHaveProperty('lib-1');
    // The dead id is never polled again, across its old tick AND its 10s ladder
    // window, while the surviving id keeps being polled (poller not globally
    // stopped by the prune).
    const lib2AtDelete = endpointsFor(get, 'lib-2');
    const lib1AtDelete = endpointsFor(get, 'lib-1');
    await vi.advanceTimersByTimeAsync(11_000);
    expect(endpointsFor(get, 'lib-2')).toBe(lib2AtDelete);
    expect(endpointsFor(get, 'lib-1')).toBeGreaterThan(lib1AtDelete);

    // 2) Delete Movies — the ACTIVELY POLLING id: pruned out of `timers` while
    // a rotation slot, and with nothing left scanning the shared ticker stops.
    await askDelete(w, 'Movies');
    expect(del).toHaveBeenCalledWith('/api/v1/libraries/lib-1');
    expect(vm.timers).not.toHaveProperty('lib-1');
    expect(vm.statuses).not.toHaveProperty('lib-1');
    expect(vm.pollFailureStreak).not.toHaveProperty('lib-1');
    const callsAfterDeletes = scanStatusEndpoints(get).length;
    await vi.advanceTimersByTimeAsync(30_000);
    expect(scanStatusEndpoints(get).length).toBe(callsAfterDeletes);
    w.unmount();
  });

  it('a failed listSources retries on the slow ladder; sourcesLoaded flips only after success (ui-admin-051)', async () => {
    vi.useFakeTimers();
    let sourcesCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint === '/api/v1/admin/metadata/sources') {
        sourcesCalls += 1;
        if (sourcesCalls === 1) throw new Error('sources boom');
        return { sources: DEFAULT_SOURCES };
      }
      if (endpoint.endsWith('/scan-status')) return { scan_status: null };
      if (endpoint.endsWith('/scan-history')) return { history: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0);
    const vm = internals(w);
    expect(sourcesCalls).toBe(1);
    // The defect this pins: sourcesLoaded used to flip BEFORE the await, so one
    // failure latched "loaded" for the mount's lifetime. After a FAILURE it
    // must still be false.
    expect(vm.sourcesLoaded).toBe(false);
    // The retry is the ladder, not a hammer: nothing before SOURCES_RETRY_MS…
    await vi.advanceTimersByTimeAsync(SOURCES_RETRY_MS - 1);
    expect(sourcesCalls).toBe(1);
    // …and exactly one re-probe when it lands, which flips the flag.
    await vi.advanceTimersByTimeAsync(1);
    expect(sourcesCalls).toBe(2);
    expect(vm.sourcesLoaded).toBe(true);
    // No further re-probes once loaded.
    await vi.advanceTimersByTimeAsync(SOURCES_RETRY_MS * 3);
    expect(sourcesCalls).toBe(2);
    w.unmount();
  });

  it('an unchanged scan report keeps the statuses entry identity; a changed report still lands (ui-admin-021)', async () => {
    vi.useFakeTimers();
    let statusCall = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint === '/api/v1/admin/metadata/sources') return { sources: DEFAULT_SOURCES };
      if (endpoint.endsWith('/scan-status')) {
        statusCall += 1;
        // A FRESH object every call (like a real JSON parse). Identical fields
        // for prim + tick 1; a real change (items_updated 3→4) on tick 2.
        return { scan_status: job({ status: 'running', items_updated: statusCall <= 2 ? 3 : 4 }) };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = {
      get,
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    } as unknown as ApiClient;
    const w = mount(LibrariesPage, {
      props: { client, pollIntervalMs: 1000 },
      attachTo: document.body,
    });
    await vi.advanceTimersByTimeAsync(0);
    const vm = internals(w);
    const entry = vm.statuses['lib-1'];
    expect(entry).toBeTruthy();
    // Tick 1: a field-for-field identical report must NOT replace the entry —
    // the old unconditional spread churned the row's bindings every tick.
    await vi.advanceTimersByTimeAsync(1000);
    expect(vm.statuses['lib-1']).toBe(entry);
    // Tick 2: a genuinely changed report DOES land — the identity guard is a
    // dedupe, not a freeze (anti-vacuity for an always-equal mutation).
    await vi.advanceTimersByTimeAsync(1000);
    expect(vm.statuses['lib-1']).not.toBe(entry);
    expect(vm.statuses['lib-1'].items_updated).toBe(4);
    w.unmount();
  });
});
