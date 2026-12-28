/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import DuplicatesPage from './DuplicatesPage.vue';
import Button from '../../components/ui/Button.vue';
import Select from '../../components/ui/Select.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { useToastStore } from '../../stores/useToastStore';
import type { ApiClient } from '../../api/client';

const lib = { id: 'lib-1', name: 'Movies', type: 'series', paths: ['/m'], options: {} };

function group(over: Record<string, unknown> = {}) {
  return {
    canonical_key: 'hunterxhunter',
    type: 'series',
    library_id: 'lib-1',
    primary: { id: 'p1', name: 'Hunter x Hunter', type: 'series', descendant_count: 101 },
    duplicates: [{ id: 'd1', name: 'Hunter x Hunter', type: 'series', descendant_count: 1 }],
    ...over,
  };
}

interface Overrides {
  libraries?: unknown[];
  groups?: unknown[];
  mergeResult?: Record<string, unknown>;
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/libraries') return { libraries: over.libraries ?? [lib] };
    if (endpoint.endsWith('/duplicates')) return { groups: over.groups ?? [group()] };
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async () => over.mergeResult ?? { moved: 1, deleted: 2 });
  const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
  return { client, get, post };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(DuplicatesPage, { props: { client }, attachTo: document.body });
}

function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

/**
 * The ConfirmDialog renders inside a `<Modal>` teleported to `document.body`,
 * so its footer buttons are reached through the DOM, not the wrapper
 * (same access pattern as DeviceSessionsPage.test.ts).
 */
function findConfirmButton(affirmative: boolean): HTMLButtonElement {
  const buttons = Array.from(
    document.body.querySelectorAll<HTMLButtonElement>('.phlix-modal__footer button'),
  );
  const btn = affirmative
    ? buttons.find((b) => b.dataset.testid === 'confirm-dialog-affirmative')
    : buttons.find((b) => b.dataset.testid !== 'confirm-dialog-affirmative');
  if (!btn) throw new Error(`ConfirmDialog ${affirmative ? 'affirmative' : 'cancel'} button not found`);
  return btn;
}

function affirmConfirmDialog(): void {
  findConfirmButton(true).click();
}

function cancelConfirmDialog(): void {
  findConfirmButton(false).click();
}

/** The open modal's text, or '' when no dialog is mounted. */
function dialogText(): string {
  return document.body.querySelector('.phlix-modal')?.textContent ?? '';
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
  // Teleported modal panels live on the real body, outside any wrapper.
  document.body.innerHTML = '';
});

describe('Admin DuplicatesPage — library picker + load', () => {
  it('lists libraries, auto-selects the first, and loads its duplicate groups', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/libraries');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/libraries/lib-1/duplicates');
    expect(w.findComponent(Select).exists()).toBe(true);
    w.unmount();
  });

  it('loads groups for a newly picked library', async () => {
    const lib2 = { ...lib, id: 'lib-2', name: 'Shows' };
    const { client, get } = makeClient({ libraries: [lib, lib2] });
    const w = mountPage(client);
    await flushPromises();
    w.findComponent(Select).vm.$emit('update:modelValue', 'lib-2');
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/libraries/lib-2/duplicates');
    w.unmount();
  });

  it('shows an empty state when a library has no duplicate groups', async () => {
    const { client } = makeClient({ groups: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No duplicates');
    w.unmount();
  });

  it('shows an empty state when there are no libraries', async () => {
    const { client } = makeClient({ libraries: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No libraries yet');
    w.unmount();
  });

  it('shows an error state (+ toast) when the library list fails to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('DB down'));
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.findComponent(EmptyState).text()).toContain('load libraries');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'DB down')).toBe(true);
    w.unmount();
  });

  it('shows an error state (+ toast) when the duplicate load fails', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      throw new Error('finder boom');
    });
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load duplicates");
    expect(toasts.toasts.some((t) => t.message === 'finder boom')).toBe(true);
    w.unmount();
  });
});

describe('Admin DuplicatesPage — group render', () => {
  it('renders the canonical key + type, marks the primary as Keep, and shows child counts', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const groupEl = w.find('[data-testid="group-hunterxhunter"]');
    expect(groupEl.exists()).toBe(true);
    const text = groupEl.text();
    expect(text).toContain('hunterxhunter');
    expect(text).toContain('series');
    expect(text).toContain('Keep');
    // Both child counts shown (primary 101, duplicate 1).
    expect(text).toContain('101 children');
    expect(text).toContain('1 children');
    w.unmount();
  });

  it('renders each duplicate as a checkbox, pre-checked by default', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const checkbox = w.find<HTMLInputElement>('[data-testid="dup-hunterxhunter-d1"]');
    expect(checkbox.exists()).toBe(true);
    expect(checkbox.element.checked).toBe(true);
    w.unmount();
  });
});

describe('Admin DuplicatesPage — merge', () => {
  it('Merge calls the apply API with the primary id + checked duplicate ids, then refreshes', async () => {
    const { client, post, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.filter((c) => String(c[0]).endsWith('/duplicates')).length;
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog(); // admin-019: the merge runs only after the gate
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/media/merge', {
      primary_id: 'p1',
      duplicate_ids: ['d1'],
    });
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.tone === 'success' && t.message.includes('1 moved'))).toBe(true);
    // Refresh re-fetched the group list after the merge.
    const after = get.mock.calls.filter((c) => String(c[0]).endsWith('/duplicates')).length;
    expect(after).toBeGreaterThan(before);
    w.unmount();
  });

  it('only sends the duplicate ids that remain checked', async () => {
    const twoDup = group({
      duplicates: [
        { id: 'd1', name: 'A', type: 'series', descendant_count: 1 },
        { id: 'd2', name: 'B', type: 'series', descendant_count: 2 },
      ],
    });
    const { client, post } = makeClient({ groups: [twoDup] });
    const w = mountPage(client);
    await flushPromises();
    // Uncheck d2 → only d1 should be merged.
    const cb = w.find<HTMLInputElement>('[data-testid="dup-hunterxhunter-d2"]');
    cb.element.checked = false;
    await cb.trigger('change');
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/media/merge', {
      primary_id: 'p1',
      duplicate_ids: ['d1'],
    });
    w.unmount();
  });

  it('toasts and does not call the API when nothing is checked', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // Uncheck the single duplicate.
    const cb = w.find<HTMLInputElement>('[data-testid="dup-hunterxhunter-d1"]');
    cb.element.checked = false;
    await cb.trigger('change');
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when the merge API fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('merge boom'));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'merge boom')).toBe(true);
    w.unmount();
  });
});

/**
 * phlix-ui-admin-019 — the merge used to POST the moment the button was
 * clicked: nothing named the rows about to be deleted, a second click could
 * start a concurrent merge, and a groups refresh landing mid-confirm rewrote
 * the table under the admin's eyes. Merge now arms a ConfirmDialog naming
 * every duplicate row; the apply call runs only on its affirmative, the
 * `merging` guard blocks a second in-flight merge, and a list that lands
 * while the dialog is open is deferred until it closes.
 */
describe('Admin DuplicatesPage — confirm modal + in-flight guard (admin-019)', () => {
  it('Merge opens a modal naming the duplicate rows to be deleted and does not call the API yet', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    expect(document.body.querySelector('.phlix-modal')).not.toBeNull();
    // The scenario names the keep target and every row about to be deleted.
    expect(dialogText()).toContain('Hunter x Hunter');
    expect(dialogText()).toContain('deleted');
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('the modal names each checked duplicate when a group has several', async () => {
    const twoDup = group({
      duplicates: [
        { id: 'd1', title: 'Copy One', type: 'series', descendant_count: 1 },
        { id: 'd2', title: 'Copy Two', type: 'series', descendant_count: 2 },
      ],
    });
    const { client, post } = makeClient({ groups: [twoDup] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    expect(dialogText()).toContain('Copy One');
    expect(dialogText()).toContain('Copy Two');
    expect(dialogText()).toContain('2 duplicates');
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('cancel closes the modal and never calls the API', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    cancelConfirmDialog();
    await flushPromises();
    expect(document.body.querySelector('.phlix-modal__footer')).toBeNull();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('the merge executes only on confirm, from the ids armed at open time', async () => {
    const twoDup = group({
      duplicates: [
        { id: 'd1', name: 'A', type: 'series', descendant_count: 1 },
        { id: 'd2', name: 'B', type: 'series', descendant_count: 2 },
      ],
    });
    const { client, post } = makeClient({ groups: [twoDup] });
    const w = mountPage(client);
    await flushPromises();
    // Arm with both checked, then uncheck d2 BEFORE confirming: the armed
    // snapshot (what the admin read) is what executes, not the moved state.
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    const cb = w.find<HTMLInputElement>('[data-testid="dup-hunterxhunter-d2"]');
    cb.element.checked = false;
    await cb.trigger('change');
    affirmConfirmDialog();
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/admin/media/merge', {
      primary_id: 'p1',
      duplicate_ids: ['d1', 'd2'],
    });
    w.unmount();
  });

  it('a second merge cannot start while one is in flight (merging guard)', async () => {
    let settleMerge: ((value: unknown) => void) | undefined;
    const post = vi.fn(
      () => new Promise((resolve) => { settleMerge = resolve; }),
    );
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/libraries') return { libraries: [lib] };
      if (endpoint.endsWith('/duplicates')) {
        return {
          groups: [
            group({ canonical_key: 'key-a' }),
            group({ canonical_key: 'key-b' }),
          ],
        };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const client = { get, post, put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();

    const mergeBtns = w.findAllComponents(Button).filter((b) => b.text().trim() === 'Merge selected');
    expect(mergeBtns.length).toBe(2);

    // Arm + confirm the first group; its merge is now in flight (held open).
    await mergeBtns[0].trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(1);

    // The other group's Merge button is disabled while one is in flight, so
    // arming a second merge is impossible.
    const second = w.findAllComponents(Button).find(
      (b) => b.attributes('aria-label') === 'Merge duplicates of key-b',
    )!;
    expect(second.attributes('disabled')).toBeDefined();
    await second.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(1);
    expect(document.body.querySelector('.phlix-modal')).toBeNull();

    // Let the first merge settle: the guard releases and Merge is armable again.
    settleMerge!({ moved: 1, deleted: 2 });
    await flushPromises();
    const revived = w.findAllComponents(Button).find(
      (b) => b.attributes('aria-label') === 'Merge duplicates of key-b',
    )!;
    await revived.trigger('click');
    await flushPromises();
    expect(document.body.querySelector('.phlix-modal')).not.toBeNull();
    w.unmount();
  });

  it('loadGroups does not rewrite the table while a confirmation is open; the fresh list lands after it closes', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    // Arm the confirmation.
    await findBtn(w, 'Merge selected')!.trigger('click');
    await flushPromises();
    expect(document.body.querySelector('.phlix-modal')).not.toBeNull();

    // A groups load lands while the dialog is open: the table keeps its
    // original group and its seeded checkbox (no mid-confirm rewrite).
    const fresh = group({
      canonical_key: 'rewritten',
      duplicates: [{ id: 'z9', name: 'Late arrival', type: 'series', descendant_count: 0 }],
    });
    get.mockImplementationOnce(async () => ({ groups: [fresh] }));
    w.findComponent(Select).vm.$emit('update:modelValue', 'lib-1');
    await flushPromises();

    expect(w.find('[data-testid="group-hunterxhunter"]').exists()).toBe(true);
    expect(w.find('[data-testid="group-rewritten"]').exists()).toBe(false);
    expect(w.find<HTMLInputElement>('[data-testid="dup-hunterxhunter-d1"]').element.checked).toBe(true);

    // Close the dialog (cancel): the held list lands now, not earlier.
    cancelConfirmDialog();
    await flushPromises();
    expect(w.find('[data-testid="group-rewritten"]').exists()).toBe(true);
    expect(w.find('[data-testid="group-hunterxhunter"]').exists()).toBe(false);
    expect(w.find<HTMLInputElement>('[data-testid="dup-rewritten-z9"]').element.checked).toBe(true);
    w.unmount();
  });
});

/**
 * phlix-ui-admin-005 — the duplicate-groups load was unsequenced: switching
 * from library A to library B while A's list was in flight let A's late
 * response replace `groups` and re-run seedChecked under B's heading, wiping
 * B's freshly-seeded checkboxes (and A's rejection could toast under B).
 * loadGroups now routes through useSequencedFetch; only the newest run lands.
 */
describe('Admin DuplicatesPage — sequenced loads (admin-005)', () => {
  const lib1 = lib;
  const lib2 = { ...lib, id: 'lib-2', name: 'Shows' };
  const groupOne = group({ canonical_key: 'from-lib-one', library_id: 'lib-1' });
  const groupTwo = group({ canonical_key: 'from-lib-two', library_id: 'lib-2' });

  /**
   * lib-2's group list is held pending on the first request for it (while the
   * admin flips back to lib-1); lib-1 resolves immediately. A second flip to
   * lib-2 resolves without holding so follow-up flows are not blocked.
   */
  function makeSequencedClient() {
    let settleTwo: ((value: unknown) => void) | undefined;
    let failTwo: ((error: unknown) => void) | undefined;
    let heldOnce = false;
    const get = vi.fn((endpoint: string): Promise<unknown> => {
      if (endpoint === '/api/v1/libraries') return Promise.resolve({ libraries: [lib1, lib2] });
      if (endpoint === '/api/v1/admin/libraries/lib-1/duplicates') {
        return Promise.resolve({ groups: [groupOne] });
      }
      if (endpoint === '/api/v1/admin/libraries/lib-2/duplicates') {
        if (!heldOnce) {
          heldOnce = true;
          return new Promise((resolve, reject) => {
            settleTwo = resolve;
            failTwo = reject;
          });
        }
        return Promise.resolve({ groups: [groupTwo] });
      }
      return Promise.reject(new Error(`unexpected GET ${endpoint}`));
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    return { client, landTwo: () => settleTwo!, rejectTwo: () => failTwo! };
  }

  it('a late library-B list cannot replace library-A groups + seedChecked (admin-005)', async () => {
    const { client, landTwo } = makeSequencedClient();
    const w = mountPage(client);
    await flushPromises(); // lib-1 auto-selected and its list already landed

    expect(w.find('[data-testid="group-from-lib-one"]').exists()).toBe(true);

    // Pick lib-2 (its response is held), then flip back to lib-1 — lib-1's
    // fresher list lands while B's is still in flight.
    w.findComponent(Select).vm.$emit('update:modelValue', 'lib-2');
    await flushPromises();
    w.findComponent(Select).vm.$emit('update:modelValue', 'lib-1');
    await flushPromises();

    expect(w.find('[data-testid="group-from-lib-one"]').exists()).toBe(true);
    const checkbox = w.find<HTMLInputElement>('[data-testid="dup-from-lib-one-d1"]');
    expect(checkbox.element.checked).toBe(true); // A's checkboxes seeded

    // …then B lands late. It must not replace groups or re-seed checkboxes.
    landTwo()({ groups: [groupTwo] });
    await flushPromises();

    expect(w.find('[data-testid="group-from-lib-two"]').exists()).toBe(false);
    expect(w.find('[data-testid="group-from-lib-one"]').exists()).toBe(true);
    // A stale seedChecked would have rebuilt `checked` from groupTwo and wiped
    // this checkbox's identity entirely — it must still be checked.
    expect(w.find<HTMLInputElement>('[data-testid="dup-from-lib-one-d1"]').element.checked).toBe(true);
    w.unmount();
  });

  it('a stale library-B rejection must not toast nor error-state under library A (admin-005)', async () => {
    const { client, rejectTwo } = makeSequencedClient();
    const w = mountPage(client);
    await flushPromises();

    w.findComponent(Select).vm.$emit('update:modelValue', 'lib-2');
    await flushPromises();
    w.findComponent(Select).vm.$emit('update:modelValue', 'lib-1');
    await flushPromises();

    rejectTwo()(new Error('late finder boom'));
    await flushPromises();

    expect(w.text()).not.toContain('Couldn’t load duplicates');
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'late finder boom')).toBe(false);
    expect(w.find('[data-testid="group-from-lib-one"]').exists()).toBe(true);
    w.unmount();
  });
});
