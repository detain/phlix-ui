/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * Admin TasksPage (S78).
 *
 * ## The rules this file follows, and why
 *
 * 1. **Every button asserts its endpoint with an EXACT compare.** The recorded
 *    POST path list is compared with `toEqual`, never `toContain`. Four paths
 *    share the `/api/v1/admin/maintenance/` prefix and two share `reap-`, so a
 *    substring assertion passes on the wrong endpoint — and there is no way to
 *    tell from a green run which one fired.
 * 2. **"Already running" and "fresh submission" are compared in the SAME test**,
 *    with an explicit check first that neither rendered string is a substring of
 *    the other. Proving they differ is the point; proving each renders something
 *    is not.
 * 3. **Failures assert the rendered REASON**, on exact text, not on "an error
 *    element exists". A recent bug in this repo sat inside a fully-executed
 *    region because the test only checked that an element was present.
 * 4. **No geometry assertions.** jsdom never applies an SFC's compiled scoped
 *    `<style>`, so anything measured here would be measuring nothing.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, RouterLinkStub, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import TasksPage from './TasksPage.vue';
import Button from '../../components/ui/Button.vue';
import { useToastStore } from '../../stores/useToastStore';
import { ApiError } from '../../api/errors';
import type { ApiClient } from '../../api/client';

const TASKS_PATH = '/api/v1/admin/maintenance/tasks';
const JOBS_PATH = '/api/v1/admin/maintenance/jobs';
const STORAGE_SNAPSHOT_PATH = '/api/v1/admin/maintenance/storage-snapshot';
const DEDUPE_PATH = '/api/v1/admin/maintenance/dedupe-paths';
const REAP_SCAN_PATH = '/api/v1/admin/maintenance/reap-scan-jobs';
const REAP_TRANSCODE_PATH = '/api/v1/admin/maintenance/reap-transcode-jobs';
const CLEANUP_PATH = '/api/v1/admin/maintenance/cleanup-orphaned-stats';
const BACKUP_CREATE_PATH = '/api/v1/admin/backup/create';
const UPDATE_CHECK_PATH = '/api/v1/admin/updates/check';

const DEFAULT_UPDATE_STATUS = {
  currentVersion: '1.2.3',
  latestVersion: '1.2.3',
  updateAvailable: false,
  checkEnabled: true,
  lastCheckedAt: 1,
  lastError: null,
  updateCommand: 'git pull',
};

const catalogue = [
  { task: 'storage-snapshot', mode: 'queued', label: 'Storage snapshot', description: 'Recompute buckets.', destructive: false },
  { task: 'reap-scan-jobs', mode: 'sync', label: 'Reap stale scan jobs', description: 'Six hour floor.', destructive: false },
  { task: 'reap-transcode-jobs', mode: 'sync', label: 'Reap stale transcode jobs', description: 'Dead workers.', destructive: false },
  { task: 'cleanup-orphaned-stats', mode: 'sync', label: 'Clean up orphaned stats', description: 'Orphan rows.', destructive: true },
  { task: 'dedupe-paths', mode: 'queued', label: 'Merge duplicate paths', description: 'Same path, two rows.', destructive: true },
];

const queuedJob = {
  id: 'job-1',
  task: 'storage-snapshot',
  status: 'queued',
  params: {},
  result: null,
  error: null,
  requested_by: 'admin',
  queued_at: '2026-08-07 10:00:00',
  started_at: null,
  completed_at: null,
};

interface Over {
  tasks?: unknown;
  jobs?: unknown[];
  post?: Record<string, unknown>;
  updateStatus?: unknown;
}

function makeClient(over: Over = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === TASKS_PATH) return { success: true, data: over.tasks ?? catalogue };
    if (endpoint === JOBS_PATH) return { success: true, data: over.jobs ?? [] };
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async (endpoint: string) => {
    const canned = over.post?.[endpoint];
    if (canned !== undefined) return canned;
    if (endpoint === BACKUP_CREATE_PATH) {
      return { success: true, message: 'Backup created.', data: { backup_id: 'b1', file_path: '/b', size_bytes: 1 } };
    }
    if (endpoint === STORAGE_SNAPSHOT_PATH) {
      return { success: true, created: true, data: { job: queuedJob } };
    }
    if (endpoint === DEDUPE_PATH) {
      return { success: true, created: true, data: { job: { ...queuedJob, task: 'dedupe-paths' } } };
    }
    if (endpoint === UPDATE_CHECK_PATH) {
      // S273: the 202 body echoes the status persisted at response time.
      return { success: true, message: 'Update check dispatched.', data: over.updateStatus ?? DEFAULT_UPDATE_STATUS };
    }
    return { success: true, data: { reaped: 0, older_than_seconds: 21600, requested_older_than_seconds: 21600, floor_applied: false, total: 0, deleted: {}, limit: 5000, truncated: false } };
  });
  const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
  return { client, get, post };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(TasksPage, {
    props: { client },
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
}

function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

function findBtnIn(w: VueWrapper, root: Element, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text && root.contains(b.element));
}

function modalPanel(): HTMLElement {
  const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
  return panels[panels.length - 1];
}

/** Every rendered inline result line, trimmed. Exactly one action fires per test. */
function feedback(w: VueWrapper): string[] {
  return w.findAll('.admin-tasks__feedback').map((n) => n.text().trim());
}

/** The path argument of every recorded call, in order — for `toEqual`, never `toContain`. */
function paths(spy: { mock: { calls: unknown[][] } }): unknown[] {
  return spy.mock.calls.map((c) => c[0]);
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Admin TasksPage — mount', () => {
  it('loads the task catalogue and the job list, and nothing else', async () => {
    const { client, get, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(paths(get)).toEqual([TASKS_PATH, JOBS_PATH]);
    expect(get).toHaveBeenCalledWith(JOBS_PATH, { limit: '20' }, undefined);
    // Mounting must not FIRE anything. A page whose onMounted posts a
    // maintenance task would be a very expensive bug.
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('renders the server-supplied labels and descriptions', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Same path, two rows.');
    expect(w.text()).toContain('Six hour floor.');
    w.unmount();
  });

  it('still renders every action button when the catalogue call fails', async () => {
    // The buttons run off UI-side fallbacks, so a dead metadata endpoint must
    // not empty the page — that would turn a cosmetic failure into a total one.
    const { client } = makeClient();
    (client.get as unknown as ReturnType<typeof vi.fn>).mockImplementation(async (endpoint: string) => {
      if (endpoint === TASKS_PATH) throw new Error('catalogue down');
      return { success: true, data: [] };
    });
    const w = mountPage(client);
    await flushPromises();
    for (const label of [
      'Merge duplicate paths (dry run)',
      'Take storage snapshot',
      'Clean up orphaned stats',
      'Reap stale scan jobs',
      'Reap stale transcode jobs',
      'Create backup now',
      'Check for updates now',
    ]) {
      expect(findBtn(w, label), `${label} is missing`).toBeTruthy();
    }
    w.unmount();
  });

  it('renders the recent-jobs table from the job list', async () => {
    const { client } = makeClient({ jobs: [{ ...queuedJob, task: 'dedupe-paths', status: 'failed', error: 'boom' }] });
    const w = mountPage(client);
    await flushPromises();
    const table = w.find('table');
    expect(table.exists()).toBe(true);
    expect(table.text()).toContain('dedupe-paths');
    expect(table.text()).toContain('failed');
    expect(table.text()).toContain('boom');
    w.unmount();
  });

  it('classifies the job-list load failure (S-ui-pages-14: raw reason dropped)', async () => {
    const { client } = makeClient();
    (client.get as unknown as ReturnType<typeof vi.fn>).mockImplementation(async (endpoint: string) => {
      if (endpoint === JOBS_PATH) throw new ApiError('jobs table is missing', 500);
      return { success: true, data: catalogue };
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load maintenance jobs');
    expect(w.text()).not.toContain('jobs table is missing');
    w.unmount();
  });
});

describe('Admin TasksPage — the reapers (sync, shared prefix)', () => {
  it('"Reap stale scan jobs" POSTs ONLY reap-scan-jobs', async () => {
    const { client, post } = makeClient({
      post: { [REAP_SCAN_PATH]: { success: true, data: { reaped: 4, older_than_seconds: 21600, requested_older_than_seconds: 21600, floor_applied: false } } },
    });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Reap stale scan jobs')!.trigger('click');
    await flushPromises();
    // Exact whole-list compare: the transcode sibling must NOT appear.
    expect(paths(post)).toEqual([REAP_SCAN_PATH]);
    expect(feedback(w)).toEqual(['Reaped 4 stale scan jobs.']);
    w.unmount();
  });

  it('surfaces the six-hour floor when the server raised the requested age', async () => {
    const { client } = makeClient({
      post: { [REAP_SCAN_PATH]: { success: true, data: { reaped: 0, older_than_seconds: 21600, requested_older_than_seconds: 60, floor_applied: true } } },
    });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Reap stale scan jobs')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual([
      'Reaped 0 stale scan jobs. The requested age of 60s was raised to the 21600s minimum.',
    ]);
    w.unmount();
  });

  it('"Reap stale transcode jobs" POSTs ONLY reap-transcode-jobs', async () => {
    const { client, post } = makeClient({
      post: { [REAP_TRANSCODE_PATH]: { success: true, data: { reaped: 2, older_than_seconds: 300 } } },
    });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Reap stale transcode jobs')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([REAP_TRANSCODE_PATH]);
    expect(feedback(w)).toEqual(['Reaped 2 stale transcode jobs.']);
    w.unmount();
  });

  it('the two reapers hit DIFFERENT endpoints from the same page instance', async () => {
    // A control beside the assertion above: if both buttons were wired to one
    // handler, each test alone would still pass.
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Reap stale scan jobs')!.trigger('click');
    await flushPromises();
    await findBtn(w, 'Reap stale transcode jobs')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([REAP_SCAN_PATH, REAP_TRANSCODE_PATH]);
    w.unmount();
  });

  it('classifies a rejected reap (S-ui-pages-14: raw reason dropped)', async () => {
    const { client, post } = makeClient();
    (post as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new ApiError('scan_jobs is locked by another writer', 500),
    );
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Reap stale scan jobs')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual(['Couldn’t reap stale scan jobs.']);
    expect(useToastStore().toasts.some((t) => t.message === 'Couldn’t reap stale scan jobs.')).toBe(true);
    expect(useToastStore().toasts.some((t) => t.message === 'scan_jobs is locked by another writer')).toBe(false);
    w.unmount();
  });
});

describe('Admin TasksPage — cleanup orphaned stats (sync, destructive)', () => {
  it('does not POST until the confirmation is accepted', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Clean up orphaned stats')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('POSTs ONLY cleanup-orphaned-stats once confirmed, and reports the row count', async () => {
    const { client, post } = makeClient({
      post: {
        [CLEANUP_PATH]: { success: true, data: { deleted: { 'a.b': 7 }, total: 7, limit: 5000, truncated: false } },
      },
    });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Clean up orphaned stats')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete orphaned stats')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([CLEANUP_PATH]);
    expect(feedback(w)).toEqual(['Deleted 7 orphaned statistics rows.']);
    w.unmount();
  });

  it('offers a re-run when the per-table cap truncated the delete', async () => {
    const { client } = makeClient({
      post: {
        [CLEANUP_PATH]: { success: true, data: { deleted: { 'a.b': 5000 }, total: 5000, limit: 5000, truncated: true } },
      },
    });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Clean up orphaned stats')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete orphaned stats')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual([
      'Deleted 5000 orphaned statistics rows. The per-table cap of 5000 was reached — run it again to continue.',
    ]);
    w.unmount();
  });

  it('classifies the failure line (S-ui-pages-14: raw reason dropped)', async () => {
    const { client, post } = makeClient();
    (post as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new ApiError('FK constraint blew up', 500));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Clean up orphaned stats')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete orphaned stats')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual(['Couldn’t clean up orphaned statistics.']);
    w.unmount();
  });
});

describe('Admin TasksPage — storage snapshot (queued): fresh vs already-running', () => {
  it('renders the two branches DIFFERENTLY, and neither string contains the other', async () => {
    // Both cases in one test, per the S78 brief: proving each renders "something"
    // is worthless if they render the same thing.
    const fresh = { success: true, created: true, data: { job: queuedJob } };
    const existing = { success: true, created: false, data: { job: { ...queuedJob, status: 'running' } } };

    const { client, post } = makeClient({ post: { [STORAGE_SNAPSHOT_PATH]: fresh } });
    const w = mountPage(client);
    await flushPromises();

    await findBtn(w, 'Take storage snapshot')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([STORAGE_SNAPSHOT_PATH]);
    const firstClick = feedback(w);
    expect(firstClick).toHaveLength(1);

    // Second click: the server replies 200 {created:false} with the SAME job.
    (post as unknown as ReturnType<typeof vi.fn>).mockImplementationOnce(async () => existing);
    await findBtn(w, 'Take storage snapshot')!.trigger('click');
    await flushPromises();
    const secondClick = feedback(w);
    expect(secondClick).toHaveLength(1);

    const a = firstClick[0];
    const b = secondClick[0];
    // The substring guard the brief asks for, BEFORE relying on the difference:
    // two messages that merely differ in length would let a `toContain`
    // assertion pass on the wrong branch.
    expect(a).not.toBe(b);
    expect(a.includes(b)).toBe(false);
    expect(b.includes(a)).toBe(false);
    // And pin the actual copy, so a mutation that swaps the two branches reds.
    expect(a).toBe('Storage snapshot: queued a new run (job job-1).');
    expect(b).toBe('Storage snapshot: already running — showing the existing job (job-1).');
    // Both clicks really went to the endpoint — the second was not suppressed.
    expect(paths(post)).toEqual([STORAGE_SNAPSHOT_PATH, STORAGE_SNAPSHOT_PATH]);
    w.unmount();
  });

  it('shows the returned job in the recent-jobs table without a refetch', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // The list was empty on mount, so there is no table at all yet — the row
    // below can only have come from the POST response.
    expect(w.find('table').exists()).toBe(false);
    const getsBefore = paths(get).length;
    await findBtn(w, 'Take storage snapshot')!.trigger('click');
    await flushPromises();
    const rows = w.findAll('tbody tr');
    expect(rows).toHaveLength(1);
    expect(rows[0].text()).toContain('storage-snapshot');
    expect(rows[0].text()).toContain('queued');
    // The job came back in the POST body; re-listing would be a wasted round trip.
    expect(paths(get).length).toBe(getsBefore);
    w.unmount();
  });

  it('classifies the failure line (S-ui-pages-14: raw reason dropped)', async () => {
    const { client, post } = makeClient();
    (post as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new ApiError('vault is unmounted', 500));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Take storage snapshot')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual(['Couldn’t start the storage snapshot.']);
    w.unmount();
  });
});

describe('Admin TasksPage — dedupe-paths dry run vs apply', () => {
  it('defaults to dry run: the button says so and the POST body is apply:false', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Dry-run mode: nothing will be changed.');
    expect(w.text()).not.toContain('Apply mode is armed');
    await findBtn(w, 'Merge duplicate paths (dry run)')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([DEDUPE_PATH]);
    expect(post).toHaveBeenCalledWith(DEDUPE_PATH, { apply: false });
    w.unmount();
  });

  it('a dry run fires immediately — no confirmation stands between preview and result', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Merge duplicate paths (dry run)')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(1);
    expect(feedback(w)).toEqual(['Merge duplicate paths (dry run): queued a new run (job job-1).']);
    w.unmount();
  });

  it('selecting Apply makes the armed mode VISIBLE and relabels the button', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const applyRadio = w.findAll('input[type="radio"]').find((r) => (r.element as HTMLInputElement).value === 'apply')!;
    await applyRadio.setValue();
    expect(w.text()).toContain('Apply mode is armed: this run will delete duplicate media rows.');
    expect(w.text()).not.toContain('Dry-run mode: nothing will be changed.');
    expect(findBtn(w, 'Merge duplicate paths (apply)')).toBeTruthy();
    expect(findBtn(w, 'Merge duplicate paths (dry run)')).toBeUndefined();
    w.unmount();
  });

  it('Apply requires a confirmation, then POSTs a strict boolean apply:true', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const applyRadio = w.findAll('input[type="radio"]').find((r) => (r.element as HTMLInputElement).value === 'apply')!;
    await applyRadio.setValue();
    await findBtn(w, 'Merge duplicate paths (apply)')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    await findBtnIn(w, modalPanel(), 'Merge for real')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([DEDUPE_PATH]);
    expect(post).toHaveBeenCalledWith(DEDUPE_PATH, { apply: true });
    // `true`, the boolean — not the string, which PHP would read as truthy.
    const body = (post as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1] as { apply: unknown };
    expect(typeof body.apply).toBe('boolean');
    w.unmount();
  });

  it('cancelling the Apply confirmation posts nothing at all', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const applyRadio = w.findAll('input[type="radio"]').find((r) => (r.element as HTMLInputElement).value === 'apply')!;
    await applyRadio.setValue();
    await findBtn(w, 'Merge duplicate paths (apply)')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('the dry-run and apply bodies are genuinely different (control for the pair above)', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Merge duplicate paths (dry run)')!.trigger('click');
    await flushPromises();
    const applyRadio = w.findAll('input[type="radio"]').find((r) => (r.element as HTMLInputElement).value === 'apply')!;
    await applyRadio.setValue();
    await findBtn(w, 'Merge duplicate paths (apply)')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Merge for real')!.trigger('click');
    await flushPromises();
    const bodies = (post as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[1]);
    expect(bodies).toEqual([{ apply: false }, { apply: true }]);
    w.unmount();
  });

  it('classifies the failure line (S-ui-pages-14: raw reason dropped)', async () => {
    const { client, post } = makeClient();
    (post as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new ApiError('dedupe table is empty', 500));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Merge duplicate paths (dry run)')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual(['Couldn’t start the duplicate-path merge.']);
    w.unmount();
  });
});

describe('Admin TasksPage — backup now', () => {
  it('POSTs ONLY /api/v1/admin/backup/create and echoes the server message', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Create backup now')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([BACKUP_CREATE_PATH]);
    expect(post).toHaveBeenCalledWith(BACKUP_CREATE_PATH, {});
    expect(feedback(w)).toEqual(['Backup created.']);
    w.unmount();
  });

  it('classifies the failure line (S-ui-pages-14: raw reason dropped)', async () => {
    const { client, post } = makeClient();
    (post as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new ApiError('disk is full', 507));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Create backup now')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual(['Couldn’t create a backup.']);
    w.unmount();
  });
});

describe('Admin TasksPage — check for updates (S273 trigger)', () => {
  it('POSTs the TRIGGER only — no GET — and reports from the 202 status', async () => {
    const { client, get, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();
    (post as unknown as ReturnType<typeof vi.fn>).mockClear();
    await findBtn(w, 'Check for updates now')!.trigger('click');
    await flushPromises();
    expect(paths(post)).toEqual([UPDATE_CHECK_PATH]);
    expect(paths(get)).toEqual([]);
    expect(feedback(w)).toEqual(['Check dispatched. Up to date on 1.2.3.']);
    w.unmount();
  });

  it('reports an available update with both versions', async () => {
    const { client } = makeClient({
      updateStatus: {
        currentVersion: '1.2.3',
        latestVersion: '1.3.0',
        updateAvailable: true,
        checkEnabled: true,
        lastCheckedAt: 1,
        lastError: null,
        updateCommand: 'git pull',
      },
    });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Check for updates now')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual(['Check dispatched. Update available: 1.3.0 (running 1.2.3).']);
    w.unmount();
  });

  it('classifies the failure line of the TRIGGER call (S-ui-pages-14)', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    (post as unknown as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new ApiError('update check is disabled', 400));
    await findBtn(w, 'Check for updates now')!.trigger('click');
    await flushPromises();
    expect(feedback(w)).toEqual(['Couldn’t trigger the update check.']);
    w.unmount();
  });
});

describe('Admin TasksPage — refresh + links to pages that own a capability', () => {
  it('"Refresh jobs" re-GETs ONLY the jobs collection', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();
    await findBtn(w, 'Refresh jobs')!.trigger('click');
    await flushPromises();
    expect(paths(get)).toEqual([JOBS_PATH]);
    w.unmount();
  });

  it('links to Libraries, Plugins, Backup and Settings by ROUTE NAME (base-agnostic)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const targets = w.findAllComponents(RouterLinkStub).map((l) => l.props('to'));
    expect(targets).toEqual([
      { name: 'admin-libraries' },
      { name: 'admin-backup' },
      { name: 'admin-plugins' },
      { name: 'admin-settings' },
    ]);
    w.unmount();
  });

  it('says plainly that no scan-all endpoint exists rather than shipping a button that 404s', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('There is no server endpoint that scans every library at once.');
    w.unmount();
  });

  it('says plainly that no recompute-similarity endpoint exists rather than shipping a button that 404s', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain(
      'There is no server endpoint that recomputes similarity across every item.',
    );
    w.unmount();
  });

  it('says plainly that no newsletter send-now endpoint exists rather than shipping a button that 404s', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('There is no server endpoint that sends the newsletter immediately.');
    w.unmount();
  });
});

describe('Admin TasksPage — polling an in-flight job', () => {
  it('polls the jobs endpoint every 5s while a job is active and STOPS when it settles', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'running' }] });
    const w = mountPage(client);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();

    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();
    expect(paths(get)).toEqual([JOBS_PATH]);

    // The job completes → the timer must be torn down, not left ticking forever.
    (client.get as unknown as ReturnType<typeof vi.fn>).mockImplementation(async (endpoint: string) => {
      if (endpoint === JOBS_PATH) return { success: true, data: [{ ...queuedJob, status: 'completed' }] };
      return { success: true, data: catalogue };
    });
    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();
    const afterSettle = paths(get).length;
    await vi.advanceTimersByTimeAsync(30_000);
    await flushPromises();
    expect(paths(get).length).toBe(afterSettle);
    w.unmount();
  });

  it('does not poll at all when nothing is in flight', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'completed' }] });
    const w = mountPage(client);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();
    await vi.advanceTimersByTimeAsync(60_000);
    await flushPromises();
    expect(paths(get)).toEqual([]);
    w.unmount();
  });

  it('unmounting clears the poll timer (no work after the page is gone)', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'running' }] });
    const w = mountPage(client);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();
    w.unmount();
    await vi.advanceTimersByTimeAsync(60_000);
    await flushPromises();
    expect(paths(get)).toEqual([]);
  });
});

// ── S-ui-admin-25 (phlix-ui-admin-045 + phlix-ui-admin-049) ─────────────────
// Pins for the hidden-tab pause and the poll-failure ladder: a background
// fetch that fails must keep the loaded table (inline banner only), repeated
// background failures must slow down and go sticky, and a manual click must
// always fire immediately and restart the ladder.
describe('Admin TasksPage — poll-failure tolerance + hidden-tab pause (phlix-ui-admin-045/049)', () => {
  afterEach(() => {
    delete (document as unknown as Record<string, unknown>).hidden;
  });

  function setDocHidden(hidden: boolean): void {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }

  function jobsThrower(get: ReturnType<typeof vi.fn>) {
    get.mockImplementation(async (endpoint: string) => {
      if (endpoint === JOBS_PATH) throw new ApiError('jobs table is missing', 500);
      return { success: true, data: catalogue };
    });
  }

  function jobsSuccessRunning(get: ReturnType<typeof vi.fn>) {
    get.mockImplementation(async (endpoint: string) => {
      if (endpoint === JOBS_PATH) return { success: true, data: [{ ...queuedJob, status: 'running' }] };
      return { success: true, data: catalogue };
    });
  }

  it('phlix-ui-admin-045: a hidden tab stops the 5s poll; becoming visible resumes it while a job is active', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'running' }] });
    const w = mountPage(client);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();

    setDocHidden(true);
    await vi.advanceTimersByTimeAsync(60_000);
    await flushPromises();
    expect(paths(get)).toEqual([]);

    setDocHidden(false);
    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();
    expect(paths(get)).toEqual([JOBS_PATH]);
    w.unmount();
  });

  it('phlix-ui-admin-049: a transient background failure keeps the table and shows the inline banner instead of the full-card error state', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'running' }] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('table').exists()).toBe(true);

    jobsThrower(get as unknown as ReturnType<typeof vi.fn>);
    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();

    expect(w.find('table').exists()).toBe(true);
    expect(w.findAll('tbody tr')).toHaveLength(1);
    const banner = w.find('.admin-tasks__poll-failure');
    expect(banner.exists()).toBe(true);
    expect(banner.text()).toBe('Couldn’t load maintenance jobs');
    expect(banner.attributes('role')).toBe('alert');
    expect(w.text()).not.toContain('Retry jobs');
    w.unmount();
  });

  it('phlix-ui-admin-049: the first background failure swaps the fast interval for one slower 10s re-probe (no double-ticking)', async () => {
    vi.useFakeTimers();
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'running' }] });
    const w = mountPage(client);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();
    const slowArms = () => setTimeoutSpy.mock.calls.filter((c) => c[1] === 10_000).length;
    expect(slowArms()).toBe(0);
    expect(setIntervalSpy.mock.calls.filter((c) => c[1] === 5000).length).toBe(1);

    jobsThrower(get as unknown as ReturnType<typeof vi.fn>);
    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();
    expect(slowArms()).toBe(1);

    // The fast 5s interval is gone: 6 s later (t=11s) nothing must have fired,
    // and the ladder re-probe must be the only next fetch (t=15s).
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();
    await vi.advanceTimersByTimeAsync(6000);
    await flushPromises();
    expect(paths(get)).toEqual([]);
    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();
    expect(paths(get)).toEqual([JOBS_PATH]);
    w.unmount();
  });

  it('phlix-ui-admin-049: a manual Refresh fires instantly, clears the pending ladder, and restores fast polling on success', async () => {
    vi.useFakeTimers();
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'running' }] });
    const w = mountPage(client);
    await flushPromises();
    const slowArms = () => setTimeoutSpy.mock.calls.filter((c) => c[1] === 10_000).length;

    jobsThrower(get as unknown as ReturnType<typeof vi.fn>);
    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();
    expect(slowArms()).toBe(1);
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();

    jobsSuccessRunning(get as unknown as ReturnType<typeof vi.fn>);
    await findBtn(w, 'Refresh jobs')!.trigger('click');
    await flushPromises();
    expect(paths(get)).toEqual([JOBS_PATH]);
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);
    expect(w.find('table').exists()).toBe(true);

    // If the one-shot ladder timer had leaked past clearRetry(), this window
    // would show 6 fetches (one-shot at t=15s) instead of 5 (manual + 4 ticks).
    await vi.advanceTimersByTimeAsync(20_000);
    await flushPromises();
    expect(paths(get)).toHaveLength(5);
    w.unmount();
  });

  it('phlix-ui-admin-049: three consecutive background failures go sticky — no timers left; a manual click restarts everything', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient({ jobs: [{ ...queuedJob, status: 'running' }] });
    const w = mountPage(client);
    await flushPromises();

    jobsThrower(get as unknown as ReturnType<typeof vi.fn>);
    // Strikes land at t=5s, t=15s, t=25s; the third reaches the limit.
    await vi.advanceTimersByTimeAsync(25_000);
    await flushPromises();
    (get as unknown as ReturnType<typeof vi.fn>).mockClear();

    await vi.advanceTimersByTimeAsync(60_000);
    await flushPromises();
    expect(paths(get)).toEqual([]);
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(true);
    expect(w.find('table').exists()).toBe(true);

    jobsSuccessRunning(get as unknown as ReturnType<typeof vi.fn>);
    await findBtn(w, 'Refresh jobs')!.trigger('click');
    await flushPromises();
    expect(paths(get)).toEqual([JOBS_PATH]);
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(5000);
    await flushPromises();
    expect(paths(get)).toHaveLength(2);
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui__admin::S-admin-014 (ui-admin-015/050) — sequencing adoption for
// the jobs card. THREE writers land in refreshJobs: the 5s interval, the 10s
// failure-ladder re-probe, and manual Refresh/Retry clicks. Unsequenced, an
// older response overwrites the newer table, and an older rejection stamps
// the banner and tears down the healthy poll of a view that has already
// reloaded. The ticket makes the newest run the only one allowed to write
// jobs, jobsError, the streak or the timers, and the banner now clears on
// SUCCESS only — not at fetch time.
// ---------------------------------------------------------------------------
describe('Admin TasksPage — sequenced job refreshes (S-admin-014)', () => {
  const freshJob = { ...queuedJob, id: 'job-fresh', status: 'running', queued_at: '2021-06-06 06:06:06' };
  const fresherJob = { ...queuedJob, id: 'job-fresher', status: 'running', queued_at: '2022-02-02 02:02:02' };
  const staleJob = { ...queuedJob, id: 'job-stale', status: 'running', queued_at: '2020-01-01 00:00:00' };

  type JobsStep = 'fresh' | 'fresher' | 'hold' | 'fail';

  /**
   * Jobs GETs walk `script`; the last step repeats for every later tick.
   * 'hold' parks a response the test lands by hand — the stale writer.
   */
  function makeSequencedClient(script: JobsStep[]) {
    const parked: Array<{ resolve: (v: unknown) => void; reject: (e: unknown) => void }> = [];
    let i = 0;
    const get = vi.fn((endpoint: string) => {
      if (endpoint === TASKS_PATH) return Promise.resolve({ success: true, data: catalogue });
      if (endpoint === JOBS_PATH) {
        const step = script[Math.min(i++, script.length - 1)];
        if (step === 'hold') {
          return new Promise((resolve, reject) => parked.push({ resolve, reject }));
        }
        if (step === 'fail') return Promise.reject(new ApiError('stale tick boom', 500));
        return Promise.resolve({ success: true, data: [step === 'fresher' ? fresherJob : freshJob] });
      }
      return Promise.reject(new Error(`unexpected GET ${endpoint}`));
    });
    const post = vi.fn(async (endpoint: string) => {
      throw new Error(`unexpected POST ${endpoint}`);
    });
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const landStale = async () => {
      parked.shift()!.resolve({ success: true, data: [staleJob] });
      await flushPromises();
    };
    const rejectStale = async () => {
      parked.shift()!.reject(new ApiError('stale tick boom', 500));
      await flushPromises();
    };
    const resolveFresh = async () => {
      parked.shift()!.resolve({ success: true, data: [fresherJob] });
      await flushPromises();
    };
    return { client, get, landStale, rejectStale, resolveFresh };
  }

  it('an older 5s tick cannot overwrite a newer tick’s table (S-admin-014)', async () => {
    vi.useFakeTimers();
    const { client, landStale } = makeSequencedClient(['fresh', 'hold', 'fresher']);
    const w = mountPage(client);
    await flushPromises(); // mount applied; the 5s interval is armed
    await vi.advanceTimersByTimeAsync(5_000); // tick #1 parked mid-flight
    await flushPromises();
    await vi.advanceTimersByTimeAsync(5_000); // tick #2 → fresher row applied
    await flushPromises();
    expect(w.find('table').text()).toContain('2022-02-02');

    await landStale(); // tick #1 lands late — it must write nothing
    expect(w.find('table').text()).toContain('2022-02-02');
    expect(w.find('table').text()).not.toContain('2020-01-01');
    w.unmount();
  });

  it('a stale tick rejection cannot stamp the banner or stop the healthy poll (S-admin-014)', async () => {
    vi.useFakeTimers();
    const { client, get, rejectStale } = makeSequencedClient(['fresh', 'hold', 'fresher']);
    const w = mountPage(client);
    await flushPromises();
    await vi.advanceTimersByTimeAsync(5_000); // tick #1 parked
    await flushPromises();
    await vi.advanceTimersByTimeAsync(5_000); // tick #2 succeeds
    await flushPromises();
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);

    await rejectStale(); // the superseded rejection lands
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);
    expect(w.find('table').text()).toContain('2022-02-02');
    // The interval the newer SUCCESS armed must survive: the next tick still fires.
    const before = paths(get as unknown as ReturnType<typeof vi.fn>).length;
    await vi.advanceTimersByTimeAsync(5_000);
    await flushPromises();
    expect(paths(get as unknown as ReturnType<typeof vi.fn>).length).toBeGreaterThan(before);
    w.unmount();
  });

  it('a manual Refresh wins the race against an in-flight tick; the late tick writes nothing (S-admin-014)', async () => {
    vi.useFakeTimers();
    const { client, landStale } = makeSequencedClient(['fresh', 'hold', 'fresher']);
    const w = mountPage(client);
    await flushPromises();
    await vi.advanceTimersByTimeAsync(5_000); // tick parked
    await flushPromises();

    await findBtn(w, 'Refresh jobs')!.trigger('click'); // manual → fresher
    await flushPromises();
    expect(w.find('table').text()).toContain('2022-02-02');

    await landStale(); // the parked tick lands late
    expect(w.find('table').text()).toContain('2022-02-02');
    expect(w.find('table').text()).not.toContain('2020-01-01');
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);
    w.unmount();
  });

  it('a stale ladder re-probe cannot undo a manual success (S-admin-014)', async () => {
    vi.useFakeTimers();
    const { client, landStale } = makeSequencedClient(['fresh', 'fail', 'hold', 'fresher']);
    const w = mountPage(client);
    await flushPromises();
    await vi.advanceTimersByTimeAsync(5_000); // tick fails → banner + 10s ladder
    await flushPromises();
    expect(w.find('.admin-tasks__poll-failure').text()).toBe('Couldn’t load maintenance jobs');

    await vi.advanceTimersByTimeAsync(10_000); // the ladder re-probe parks
    await flushPromises();
    await findBtn(w, 'Refresh jobs')!.trigger('click'); // manual → fresher, banner clears
    await flushPromises();
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);

    await landStale(); // the parked re-probe lands late
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);
    expect(w.find('table').text()).toContain('2022-02-02');
    expect(w.find('table').text()).not.toContain('2020-01-01');
    w.unmount();
  });

  it('the poll-failure banner clears on success only, not at fetch time (S-admin-014)', async () => {
    vi.useFakeTimers();
    const { client, resolveFresh } = makeSequencedClient(['fresh', 'fail', 'hold', 'fresher']);
    const w = mountPage(client);
    await flushPromises();
    await vi.advanceTimersByTimeAsync(5_000); // tick fails → banner
    await flushPromises();
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(true);

    await vi.advanceTimersByTimeAsync(10_000); // re-probe IN FLIGHT
    await flushPromises();
    // The old code blanked jobsError at the top of every fetch, so the banner
    // vanished while a retry was still in flight — a cleared error that meant
    // nothing. It now survives until a newer SUCCESS replaces the table.
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(true);

    await resolveFresh(); // the re-probe succeeds
    expect(w.find('.admin-tasks__poll-failure').exists()).toBe(false);
    expect(w.find('table').text()).toContain('2022-02-02');
    w.unmount();
  });
});
