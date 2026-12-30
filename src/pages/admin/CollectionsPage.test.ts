/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import CollectionsPage from './CollectionsPage.vue';
import Button from '../../components/ui/Button.vue';
import Select from '../../components/ui/Select.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { useToastStore } from '../../stores/useToastStore';
import type { ApiClient } from '../../api/client';

const colA = {
  id: 'col-1',
  name: 'Action Movies',
  library_id: 'lib-1',
  item_count: 5,
  created_at: '2026-05-27T00:00:00Z',
};
const colB = {
  id: 'col-2',
  name: 'Comedies',
  library_id: 'lib-1',
  item_count: 0,
  created_at: '2026-05-26T00:00:00Z',
};
const itemA = { id: 'item-1', title: 'First Film' };
const itemB = { id: 'item-2' };

interface Overrides {
  collections?: unknown[];
  items?: unknown[];
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/collections') return { collections: over.collections ?? [colA, colB] };
    if (/\/api\/v1\/collections\/[^/]+$/.test(endpoint)) {
      return { collection: colA, items: over.items ?? [itemA, itemB] };
    }
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const post = vi.fn(async () => ({ message: 'ok', collection: colA }));
  const put = vi.fn(async () => ({ message: 'ok', collection: colA }));
  const del = vi.fn(async () => ({ message: 'ok' }));
  const client = { get, post, put, patch: vi.fn(), delete: del } as unknown as ApiClient;
  return { client, get, post, put, del };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(CollectionsPage, { props: { client }, attachTo: document.body });
}

/** Find a Button by its (trimmed) text. */
function findBtn(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

/** Find a Button by trimmed text but only inside `root` (a teleported panel). */
function findBtnIn(w: VueWrapper, root: Element, text: string) {
  return w
    .findAllComponents(Button)
    .find((b) => b.text().trim() === text && root.contains(b.element));
}

/** The last (currently-open) modal panel teleported to body. */
function modalPanel(): HTMLElement {
  const panels = document.querySelectorAll<HTMLElement>('.phlix-modal__panel');
  return panels[panels.length - 1];
}

/** Choose a library in the open create-form's Library Select (R13-07). */
async function pickLibrary(w: VueWrapper, value: string): Promise<void> {
  const select = w
    .findAllComponents(Select)
    .find((s) => s.props('label') === 'Library');
  if (!select) throw new Error('Library Select not rendered');
  select.vm.$emit('update:modelValue', value);
  await flushPromises();
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  // R13-07: useLibrariesStore fetches through its OWN ApiClient (built inside
  // fetchLibraries, capturing globalThis.fetch at construction) — the page's
  // injected client bag never sees that call. Stub the transport so the
  // Library Select options are deterministic.
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const body = url.includes('/api/v1/libraries')
        ? {
            libraries: [
              { id: 'lib-1', name: 'Movies', type: 'movie' },
              { id: 'lib-9', name: 'Documentaries', type: 'movie' },
            ],
          }
        : {};
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => body,
        text: async () => JSON.stringify(body),
      } as unknown as Response;
    }),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Admin CollectionsPage — list', () => {
  it('loads and renders the collection rows', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/collections');
    const text = w.text();
    expect(text).toContain('Action Movies');
    expect(text).toContain('Comedies');
    expect(text).toContain('5');
    w.unmount();
  });

  it('shows a skeleton while loading then the table', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => { resolve = r; }));
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.admin-collections__skel').exists()).toBe(true);
    resolve({ collections: [colA] });
    await flushPromises();
    expect(w.find('table').exists()).toBe(true);
    w.unmount();
  });

  it('shows an empty state when there are no collections', async () => {
    const { client } = makeClient({ collections: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No collections yet');
    w.unmount();
  });

  it('shows an in-body error state (+ toast) when the list fails to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('boom'));
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    // R5.3d.1: the load failure renders an in-body EmptyState (error + Retry)
    // instead of the misleading "No collections yet", and still fires a toast.
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toContain('load collections');
    expect(w.text()).toContain('boom');
    expect(w.text()).not.toContain('No collections yet');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'boom')).toBe(true);
    w.unmount();
  });

  it('retries the list load from the error state', async () => {
    const get = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce({ collections: [colA] });
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    await w.findComponent(EmptyState).find('button').trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledTimes(2);
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.find('table').exists()).toBe(true);
    expect(w.text()).toContain('Action Movies');
    w.unmount();
  });
});

describe('Admin CollectionsPage — create / edit / delete', () => {
  it('creates a collection via the modal form', async () => {
    const { client, post, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'New collection')!.trigger('click');
    await flushPromises();
    const inputs = document.querySelectorAll<HTMLInputElement>('.phlix-modal__panel .admin-collections__input');
    inputs[0].value = 'Thrillers'; inputs[0].dispatchEvent(new Event('input'));
    // R13-07: the library is CHOSEN from the populated Select (loaded via
    // useLibrariesStore), no longer typed into a text field prefilled from
    // collections[0].
    await pickLibrary(w, 'lib-9');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/collections', { name: 'Thrillers', library_id: 'lib-9' });
    expect(get.mock.calls.filter((c) => c[0] === '/api/v1/collections').length).toBeGreaterThan(1);
    w.unmount();
  });

  it('requires a name on create', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'New collection')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Name is required.')).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('requires a library on create when none is prefilled', async () => {
    const { client, post } = makeClient({ collections: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'New collection')!.trigger('click');
    await flushPromises();
    const nameInput = document.querySelector<HTMLInputElement>('.phlix-modal__panel .admin-collections__input')!;
    nameInput.value = 'Docs'; nameInput.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Library is required.')).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when create fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('create boom'));
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'New collection')!.trigger('click');
    await flushPromises();
    const inputs = document.querySelectorAll<HTMLInputElement>('.phlix-modal__panel .admin-collections__input');
    inputs[0].value = 'Thrillers'; inputs[0].dispatchEvent(new Event('input'));
    await pickLibrary(w, 'lib-1');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Create')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'create boom')).toBe(true);
    w.unmount();
  });

  it('R13-07: the create form offers a library Select fed by the libraries store and starts unselected', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'New collection')!.trigger('click');
    await flushPromises();
    const select = w.findAllComponents(Select).find((s) => s.props('label') === 'Library');
    expect(select).toBeTruthy();
    // Options come from GET /api/v1/libraries (the stubbed transport, sorted
    // by name in the store), NOT a prefill of collections[0].library_id — the
    // field opens empty.
    expect(select!.props('options')).toEqual([
      { value: 'lib-9', label: 'Documentaries' },
      { value: 'lib-1', label: 'Movies' },
    ]);
    expect(select!.props('modelValue')).toBe('');
    // The old free-text library input is gone.
    expect(document.querySelectorAll('.phlix-modal__panel input.admin-collections__input')).toHaveLength(1);
    w.unmount();
  });

  it('cancels the add form without mutating', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtn(w, 'New collection')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    expect(findBtn(w, 'Create')).toBeUndefined();
    w.unmount();
  });

  it('edits a collection (name only, no library field)', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit Action Movies')!.trigger('click');
    await flushPromises();
    // Edit modal exposes only the name field.
    const inputs = document.querySelectorAll<HTMLInputElement>('.phlix-modal__panel .admin-collections__input');
    expect(inputs.length).toBe(1);
    inputs[0].value = 'Renamed'; inputs[0].dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/collections/col-1', { name: 'Renamed' });
    w.unmount();
  });

  it('toasts when an edit (PUT) fails', async () => {
    const { client, put } = makeClient();
    put.mockRejectedValueOnce(new Error('update boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Edit Action Movies')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Save')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'update boom')).toBe(true);
    w.unmount();
  });

  it('deletes a collection after confirmation', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete Action Movies')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/collections/col-1');
    w.unmount();
  });

  it('toasts when deleting fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('delete boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete Action Movies')!.trigger('click');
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
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Delete Action Movies')!.trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Cancel')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    w.unmount();
  });
});

describe('Admin CollectionsPage — refresh', () => {
  it('refreshes a collection from the row action', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Refresh Action Movies')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/collections/col-1/refresh');
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Collection refreshed.')).toBe(true);
    w.unmount();
  });

  it('toasts when refresh fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('refresh boom'));
    const w = mountPage(client);
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Refresh Action Movies')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'refresh boom')).toBe(true);
    w.unmount();
  });
});

describe('Admin CollectionsPage — items modal', () => {
  async function openItems(w: VueWrapper) {
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'View items in Action Movies')!.trigger('click');
    await flushPromises();
  }

  it('loads the items and renders titles (id fallback)', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    expect(get).toHaveBeenCalledWith('/api/v1/collections/col-1');
    expect(document.body.textContent).toContain('First Film');
    // itemB has no title → renders its id.
    expect(document.body.textContent).toContain('item-2');
    w.unmount();
  });

  it('shows an items skeleton while loading then the table', async () => {
    let resolveItems: (v: unknown) => void = () => {};
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/collections') return { collections: [colA] };
      return new Promise((r) => { resolveItems = r; });
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    expect(modalPanel().querySelector('.admin-collections__skel')).toBeTruthy();
    resolveItems({ collection: colA, items: [itemA] });
    await flushPromises();
    expect(document.body.textContent).toContain('First Film');
    w.unmount();
  });

  it('shows an empty state when the collection has no items', async () => {
    const { client } = makeClient({ items: [] });
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    expect(document.body.textContent).toContain('No items in this collection');
    w.unmount();
  });

  it('toasts when items fail to load', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/collections') return { collections: [colA] };
      throw new Error('items boom');
    });
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'items boom')).toBe(true);
    w.unmount();
  });

  it('removes an item and refetches', async () => {
    const { client, del, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    const before = get.mock.calls.filter((c) => c[0] === '/api/v1/collections/col-1').length;
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Remove First Film')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/collections/col-1/items/item-1');
    expect(get.mock.calls.filter((c) => c[0] === '/api/v1/collections/col-1').length).toBeGreaterThan(before);
    w.unmount();
  });

  it('toasts when removing an item fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('remove boom'));
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    await w.findAllComponents(Button).find((b) => b.attributes('aria-label') === 'Remove First Film')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'remove boom')).toBe(true);
    w.unmount();
  });

  it('bulk-adds items by query', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    const bulkInput = modalPanel().querySelector<HTMLInputElement>('.admin-collections__bulk .admin-collections__input')!;
    bulkInput.value = 'genre:action'; bulkInput.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Add')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/collections/col-1/bulk-add', { query: 'genre:action' });
    w.unmount();
  });

  it('requires a query before bulk-adding', async () => {
    const { client, post } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    await findBtnIn(w, modalPanel(), 'Add')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('query is required'))).toBe(true);
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('toasts when bulk-add fails', async () => {
    const { client, post } = makeClient();
    post.mockRejectedValueOnce(new Error('bulk boom'));
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    const bulkInput = modalPanel().querySelector<HTMLInputElement>('.admin-collections__bulk .admin-collections__input')!;
    bulkInput.value = 'genre:action'; bulkInput.dispatchEvent(new Event('input'));
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Add')!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'bulk boom')).toBe(true);
    w.unmount();
  });

  it('closes the items modal via Close', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await openItems(w);
    expect(document.body.textContent).toContain('First Film');
    await findBtnIn(w, modalPanel(), 'Close')!.trigger('click');
    await flushPromises();
    expect(findBtn(w, 'Close')).toBeUndefined();
    w.unmount();
  });
});

/**
 * S-ui-admin-20 (phlix-ui-admin-023): the delete confirm's danger button must
 * not fire a second DELETE while the first is pending — the double remove's 404
 * used to raise a false failure toast after the collection was already gone.
 */
describe('Admin CollectionsPage — delete double-click guard (S-ui-admin-20)', () => {
  it('blocks a second DELETE while the first is pending and re-arms after', async () => {
    const { client, del } = makeClient();
    let settleDelete: ((value: { message: string }) => void) | undefined;
    del.mockImplementationOnce(
      () => new Promise<{ message: string }>((resolve) => { settleDelete = resolve; }),
    );
    const w = mountPage(client);
    await flushPromises();
    const rowDelete = () =>
      w
        .findAllComponents(Button)
        .find((b) => b.attributes('aria-label') === 'Delete Action Movies')!;
    await rowDelete().trigger('click');
    await flushPromises();
    const confirm = findBtnIn(w, modalPanel(), 'Delete')!;
    await confirm.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    expect(confirm.attributes('aria-busy')).toBe('true');
    await confirm.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    settleDelete!({ message: 'ok' });
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    await rowDelete().trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Delete')!.trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(2);
    w.unmount();
  });
});

/**
 * phlix-ui-admin-007 (S-admin-007): the items modal wrote `items` after the
 * await unconditionally, and `handleRemoveItem` refetched its own collection
 * even once the admin had moved on. Open A, switch to B, let A land late: B's
 * header sat over A's membership list, and a Remove on A that resolved after
 * the switch re-fetched A's rows into B's table (S-shell-006 invalidation law:
 * an async result must belong to the target that started it). The fix routes
 * every items load through a `useSequencedFetch` lane keyed on the collection
 * id, and closing the modal invalidates in-flight work.
 */
describe('Admin CollectionsPage — items modal fetch sequencing (ui-admin-007)', () => {
  const itemC = { id: 'item-9', title: 'Funny Movie' };

  type Envelope = { collection: typeof colA; items: unknown[] };

  /** GET mock whose collection-detail deliveries stay pending until resolved. */
  function pendingItems() {
    const deliveries: Array<{ path: string; resolve: (v: Envelope) => void; reject: (e: Error) => void }> = [];
    const get = vi.fn((endpoint: string) => {
      if (endpoint === '/api/v1/collections') return Promise.resolve({ collections: [colA, colB] });
      return new Promise<Envelope>((resolve, reject) => {
        deliveries.push({ path: endpoint, resolve, reject });
      });
    });
    const pendingFor = (path: string, occurrence = 1) =>
      deliveries.filter((d) => d.path === path)[occurrence - 1];
    return { get, pendingFor };
  }

  function mountWith(
    get: ReturnType<typeof pendingItems>['get'],
    del = vi.fn(async () => ({ message: 'ok' })),
  ) {
    const client = {
      get,
      post: vi.fn(async () => ({ message: 'ok', collection: colA })),
      put: vi.fn(async () => ({ message: 'ok', collection: colA })),
      patch: vi.fn(),
      delete: del,
    } as unknown as ApiClient;
    return { w: mountPage(client), del };
  }

  const itemsBtn = (w: VueWrapper, name: string) =>
    w.findAllComponents(Button).find((b) => b.attributes('aria-label') === `View items in ${name}`)!;

  /** The rows currently rendered in the open items table (title cells). */
  const renderedTitles = () =>
    Array.from(modalPanel().querySelectorAll('.admin-collections__table tbody td')).map(
      (td) => td.textContent ?? '',
    );

  const itemsState = (w: VueWrapper) =>
    (w.vm.$ as unknown as { setupState: { items: Array<{ id: string }> } }).setupState;

  it('A-then-B: a late A load cannot replace B’s items', async () => {
    const { get, pendingFor } = pendingItems();
    const { w } = mountWith(get);
    await flushPromises();
    await itemsBtn(w, 'Action Movies').trigger('click'); // open A (col-1)
    await flushPromises();
    await itemsBtn(w, 'Comedies').trigger('click'); // switch to B (col-2) mid-flight
    await flushPromises();
    // B lands first.
    pendingFor('/api/v1/collections/col-2')!.resolve({ collection: colB, items: [itemC] });
    await flushPromises();
    expect(renderedTitles().join(' ')).toContain('Funny Movie');
    // A lands LATE: the superseded run discards itself — B's table is untouched.
    pendingFor('/api/v1/collections/col-1')!.resolve({ collection: colA, items: [itemA, itemB] });
    await flushPromises();
    expect(itemsState(w).items.map((i) => i.id)).toEqual(['item-9']);
    expect(renderedTitles().join(' ')).toContain('Funny Movie');
    expect(renderedTitles().join(' ')).not.toContain('First Film');
    w.unmount();
  });

  it('A-then-B: a Remove on A that lands after the switch never refetches onto B', async () => {
    const { get, pendingFor } = pendingItems();
    // The DELETE stays pending until the test resolves it — the whole point is
    // what happens when it lands AFTER the admin has moved to another row.
    let settleDelete: () => void = () => {};
    const del = vi.fn(
      () =>
        new Promise<{ message: string }>((resolve) => {
          settleDelete = () => resolve({ message: 'ok' });
        }),
    );
    const { w } = mountWith(get, del);
    await flushPromises();
    await itemsBtn(w, 'Action Movies').trigger('click');
    await flushPromises();
    pendingFor('/api/v1/collections/col-1')!.resolve({ collection: colA, items: [itemA, itemB] });
    await flushPromises();
    expect(renderedTitles().join(' ')).toContain('First Film');
    // Remove an item from A — the DELETE stays pending.
    await w
      .findAllComponents(Button)
      .find((b) => b.attributes('aria-label') === 'Remove First Film')!
      .trigger('click');
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    expect(del).toHaveBeenCalledWith('/api/v1/collections/col-1/items/item-1');
    const col1Loads = get.mock.calls.filter((c) => c[0] === '/api/v1/collections/col-1').length;
    // Switch to B while A's DELETE is in flight; B's own load resolves first.
    await itemsBtn(w, 'Comedies').trigger('click');
    await flushPromises();
    pendingFor('/api/v1/collections/col-2')!.resolve({ collection: colB, items: [itemC] });
    await flushPromises();
    expect(itemsState(w).items.map((i) => i.id)).toEqual(['item-9']);
    // A's DELETE lands LATE: its continuation belongs to A, which is no longer
    // on screen — no refetch of A's rows, none of them written onto B, and no
    // success toast for a removal the admin cannot see.
    settleDelete();
    await flushPromises();
    expect(get.mock.calls.filter((c) => c[0] === '/api/v1/collections/col-1').length).toBe(col1Loads);
    expect(itemsState(w).items.map((i) => i.id)).toEqual(['item-9']);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Item removed.')).toBe(false);
    w.unmount();
  });

  it('reopening the same collection: the superseded first load cannot clobber the fresh reload', async () => {
    // Same entity id on both runs, so the apply/fail id check alone cannot
    // separate them — this pin convicts the lane's generation ticket.
    const { get, pendingFor } = pendingItems();
    const { w } = mountWith(get);
    await flushPromises();
    await itemsBtn(w, 'Action Movies').trigger('click'); // GET #1 pending
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Close')!.trigger('click');
    await flushPromises();
    await itemsBtn(w, 'Action Movies').trigger('click'); // reopen the SAME id — GET #2 pending
    await flushPromises();
    pendingFor('/api/v1/collections/col-1', 2)!.resolve({ collection: colA, items: [itemC] });
    await flushPromises();
    expect(itemsState(w).items.map((i) => i.id)).toEqual(['item-9']);
    // The FIRST load lands late, after the reload it was superseded by.
    pendingFor('/api/v1/collections/col-1', 1)!.resolve({ collection: colA, items: [itemA, itemB] });
    await flushPromises();
    expect(itemsState(w).items.map((i) => i.id)).toEqual(['item-9']);
    w.unmount();
  });

  it('closing the modal discards a late load — no rows behind a closed modal', async () => {
    const { get, pendingFor } = pendingItems();
    const { w } = mountWith(get);
    await flushPromises();
    await itemsBtn(w, 'Action Movies').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Close')!.trigger('click');
    await flushPromises();
    // No newer run has started, so only the entity-id key can discard this.
    pendingFor('/api/v1/collections/col-1')!.resolve({ collection: colA, items: [itemA, itemB] });
    await flushPromises();
    expect(itemsState(w).items).toEqual([]);
    w.unmount();
  });

  it('closing the modal discards a late load failure — no toast for invalidated work', async () => {
    const { get, pendingFor } = pendingItems();
    const { w } = mountWith(get);
    await flushPromises();
    await itemsBtn(w, 'Action Movies').trigger('click');
    await flushPromises();
    await findBtnIn(w, modalPanel(), 'Close')!.trigger('click');
    await flushPromises();
    pendingFor('/api/v1/collections/col-1')!.reject(new Error('items boom'));
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'items boom')).toBe(false);
    w.unmount();
  });
});
