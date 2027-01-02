/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import RequestsPage from './RequestsPage.vue';
import Button from '../components/ui/Button.vue';
import Badge from '../components/ui/Badge.vue';
import { useToastStore } from '../stores/useToastStore';
import { useProfileStore } from '../stores/useProfileStore';
import { api, type ApiClient } from '../api/client';
import { REQUEST_SEARCH_DEBOUNCE_MS } from '../utils/debounce';

/** A raw request row from GET /api/v1/me/requests (snake_case, ISO dates). */
const movieReq = {
  id: 'r1',
  type: 'movie',
  tmdb_id: 550,
  title: 'Fight Club',
  poster_url: 'https://img/550.jpg',
  status: 'pending',
  created_at: '2026-05-01T00:00:00Z',
};
const seriesReq = {
  id: 'r2',
  type: 'series',
  tmdb_id: 1396,
  title: 'Breaking Bad',
  poster_url: null,
  season: 1,
  episode: 2,
  status: 'available',
  created_at: '2026-06-01T00:00:00Z',
};

interface Overrides {
  requests?: unknown[];
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async () => ({ requests: over.requests ?? [movieReq], count: (over.requests ?? [movieReq]).length }));
  const post = vi.fn(async () => ({ request: {}, message: 'ok' }));
  const del = vi.fn(async () => ({}));
  const client = { get, post, delete: del } as unknown as ApiClient;
  return { client, get, post, del };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(RequestsPage, { props: { client }, attachTo: document.body });
}

function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}
function findBtnByLabel(w: VueWrapper, label: string) {
  return w.findAllComponents(Button).find((b) => b.attributes('aria-label') === label);
}
/** The rendered Badge whose visible text is exactly `label`, if any. */
function badgeForStatus(w: VueWrapper, label: string) {
  return w.findAllComponents(Badge).find((b) => b.text().trim() === label);
}

/**
 * S-pages-014 (ui-pages-016): the row Delete button now ARMS the shared
 * ConfirmDialog, which renders inside a teleported `<Modal>` — reach its
 * affirmative through document.body, the same way ProfilesPage.test does.
 */
function affirmConfirmDialog(): void {
  const btn = document.body.querySelector<HTMLButtonElement>('[data-testid="confirm-dialog-affirmative"]');
  if (!btn) throw new Error('ConfirmDialog affirmative not found');
  btn.click();
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('RequestsPage — list + states', () => {
  it('loads requests on mount and renders a card', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/me/requests');
    expect(w.text()).toContain('Fight Club');
    expect(w.text()).toContain('TMDB 550');
    w.unmount();
  });

  it('shows a skeleton while loading, then the list', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => (resolve = r)));
    const client = { get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.requests__skel').exists()).toBe(true);
    resolve({ requests: [movieReq] });
    await flushPromises();
    expect(w.find('.requests__skel').exists()).toBe(false);
    expect(w.text()).toContain('Fight Club');
    w.unmount();
  });

  it('shows the empty state when there are no requests', async () => {
    const { client } = makeClient({ requests: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('No requests yet');
    w.unmount();
  });

  it('shows an error EmptyState + toasts when the load fails', async () => {
    const get = vi.fn().mockRejectedValue(new Error('requests down'));
    const w = mountPage({ get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load requests");
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'requests down')).toBe(true);
    w.unmount();
  });

  it('falls back to the shared api singleton when no client prop is given', async () => {
    const spy = vi.spyOn(api, 'get').mockResolvedValue({ requests: [] } as never);
    const w = mount(RequestsPage, { attachTo: document.body });
    await flushPromises();
    expect(spy).toHaveBeenCalledWith('/api/v1/me/requests');
    expect(w.text()).toContain('No requests yet');
    w.unmount();
  });
});

describe('RequestsPage — badges', () => {
  it('renders type + status badges (Movie/Pending, Series/Available)', async () => {
    const { client } = makeClient({ requests: [movieReq, seriesReq] });
    const w = mountPage(client);
    await flushPromises();
    const labels = w.findAllComponents(Badge).map((b) => b.text().trim());
    expect(labels).toEqual(expect.arrayContaining(['Movie', 'Pending', 'Series', 'Available']));
    w.unmount();
  });

  /**
   * Coverage pin for the closed table: every arm the client union claims must
   * render its OWN committed label + tone. Compile-time exactness is the
   * `satisfies Record<HubRequest['status'], RequestBadge>` mirror in
   * RequestsPage.vue — a union member with no row (or a row with no member)
   * fails `npm run typecheck` — and this pins what that mirror means on screen.
   */
  it.each([
    ['pending', 'Pending', 'warning'],
    ['approved', 'Approved', 'info'],
    ['available', 'Available', 'success'],
    ['rejected', 'Rejected', 'error'],
  ])('renders the %s status as a %s "%s" badge', async (status, label, tone) => {
    const { client } = makeClient({ requests: [{ ...movieReq, status }] });
    const w = mountPage(client);
    await flushPromises();
    const badge = badgeForStatus(w, label);
    expect(badge).toBeDefined();
    expect(badge!.classes()).toContain(`phlix-badge--${tone}`);
    w.unmount();
  });

  /**
   * r1 CRITICAL pin (phlix-ui__pages::S-pages-037). The hub's real request
   * status domain is FIVE members: migrations/067_requests_arr_dedup.sql:58
   * declares `ENUM('pending','approved','available','rejected','unknown')`,
   * RequestManager.php:619 WRITES 'unknown' on the ordinary ADD_UNCERTAIN path,
   * listUserRequests() (:922) never filters it and hydrateRequest() (:1534)
   * echoes it verbatim — while the loader here is an ANNOTATION
   * (`http.get<{ requests?: HubRequest[] }>`, RequestsPage.vue:157), not a
   * parse. So a wire value outside the pinned union is a live server state, not
   * a type error, and the first cut of the closed-table refactor read it out of
   * the table unguarded: `REQUEST_STATUS_BADGES['unknown']` is undefined and
   * the template's `.tone` deref threw, blanking the whole list for that member
   * (reproduced at 51f544797: `Cannot read properties of undefined (reading
   * 'tone')`, title not rendered).
   *
   * The cure is the guard + raw echo the sibling pages disclose (MyServersPage
   * 'degraded', FederationPage 'blocked'). These three cases ARE the red-on-
   * deletion pin for it: drop `isRequestStatus` back to a bare table read and
   * all three fail with a render error and an empty list.
   */
  it.each([
    // The real 5th member of the hub ENUM.
    'unknown',
    // Any future off-union string the server could ever write.
    'banked-uncertain',
    // An inherited prototype name must NOT index through the chain.
    'toString',
  ])('renders an off-union status "%s" as a neutral raw echo without throwing', async (status) => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { client } = makeClient({ requests: [{ ...movieReq, status }] });
    const w = mountPage(client);
    await flushPromises();

    // The list still renders — the crash symptom was the whole card vanishing.
    expect(w.text()).toContain('Fight Club');
    const badge = badgeForStatus(w, status);
    expect(badge).toBeDefined();
    expect(badge!.classes()).toContain('phlix-badge--neutral');
    expect(errSpy).not.toHaveBeenCalled();
    w.unmount();
  });
});

describe('RequestsPage — create', () => {
  it('submits a movie request with tmdb_id/title/poster_url in the POST body', async () => {
    const { client, post } = makeClient({ requests: [] });
    const w = mountPage(client);
    await flushPromises();

    await findBtnByText(w, 'New request')!.trigger('click');
    await flushPromises();

    const form = document.querySelector('.request-form') as HTMLElement;
    const tmdb = form.querySelector('input[type="number"]') as HTMLInputElement;
    const title = form.querySelector('input[type="text"]') as HTMLInputElement;
    const poster = form.querySelectorAll('input[type="text"]')[1] as HTMLInputElement;
    tmdb.value = '550';
    tmdb.dispatchEvent(new Event('input'));
    title.value = 'Fight Club';
    title.dispatchEvent(new Event('input'));
    poster.value = 'https://img/550.jpg';
    poster.dispatchEvent(new Event('input'));
    await flushPromises();

    await findBtnByText(w, 'Submit request')!.trigger('click');
    await flushPromises();

    expect(post).toHaveBeenCalledWith('/api/v1/me/requests', {
      type: 'movie',
      tmdb_id: 550,
      title: 'Fight Club',
      poster_url: 'https://img/550.jpg',
    });
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Request submitted.')).toBe(true);
    w.unmount();
  });

  it('does not POST when required fields are missing', async () => {
    const { client, post } = makeClient({ requests: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New request')!.trigger('click');
    await flushPromises();
    // No tmdb/title entered → submit is a no-op.
    await findBtnByText(w, 'Submit request')!.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('keeps "Submit request" enabled and names missing fields inline on submit (S-pages-031)', async () => {
    const { client, post } = makeClient({ requests: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New request')!.trigger('click');
    await flushPromises();

    const submit = findBtnByText(w, 'Submit request')!;
    // Never disabled-for-emptiness: the reason must be announced, not hidden
    // behind an unreachable control.
    expect((submit.element as HTMLButtonElement).disabled).toBe(false);

    await submit.trigger('click');
    await flushPromises();
    expect(post).not.toHaveBeenCalled();

    const form = document.querySelector('.request-form') as HTMLElement;
    for (const sel of ['input[type="number"]', 'input[type="text"]']) {
      const input = form.querySelector(sel) as HTMLInputElement;
      expect(input.getAttribute('aria-invalid')).toBe('true');
      const describedBy = input.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      const msg = document.getElementById(describedBy as string);
      expect(msg).not.toBeNull();
      expect(msg!.textContent).toContain('required');
    }

    // Filling TMDB ID clears its inline error; Title stays named.
    const tmdb = form.querySelector('input[type="number"]') as HTMLInputElement;
    tmdb.value = '550';
    tmdb.dispatchEvent(new Event('input'));
    await flushPromises();
    expect(tmdb.getAttribute('aria-invalid')).toBeNull();
    const title = form.querySelector('input[type="text"]') as HTMLInputElement;
    expect(title.getAttribute('aria-invalid')).toBe('true');

    // Completing the form submits normally and clears the remaining error.
    title.value = 'Fight Club';
    title.dispatchEvent(new Event('input'));
    await flushPromises();
    expect(title.getAttribute('aria-invalid')).toBeNull();
    await findBtnByText(w, 'Submit request')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/me/requests', {
      type: 'movie',
      tmdb_id: 550,
      title: 'Fight Club',
    });
    w.unmount();
  });
});

describe('RequestsPage — delete', () => {
  it('Delete → DELETEs the request, toasts, and reloads — once the confirm gate is affirmed', async () => {
    const { client, del, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;
    await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog(); // S-pages-014: the DELETE only runs after the gate is affirmed
    await flushPromises();
    expect(del).toHaveBeenCalledWith('/api/v1/me/requests/r1');
    expect(get.mock.calls.length).toBeGreaterThan(before);
    expect(useToastStore().toasts.some((t) => t.tone === 'success' && t.message === 'Request deleted.')).toBe(true);
    w.unmount();
  });

  it('arming the gate sends nothing — a mis-click is not a deletion (ui-pages-016)', async () => {
    const { client, del, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;
    await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    expect(get.mock.calls.length).toBe(before);
    // The gate is on screen and says what it costs.
    expect(document.body.textContent).toContain('cannot be undone');
    w.unmount();
  });

  it('dismissing the gate sends nothing and re-arms cleanly for a later delete', async () => {
    const { client, del } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
    await flushPromises();
    // Cancel is the dialog's first footer button (focus lands there by design).
    const cancel = [...document.body.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.dataset.testid !== 'confirm-dialog-affirmative' && b.closest('.phlix-modal__footer'),
    );
    expect(cancel, 'ConfirmDialog cancel control missing').toBeTruthy();
    cancel!.click();
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    expect(document.querySelector('.phlix-modal')).toBeNull();
    // And the row is still actionable: a second arm + affirm does delete.
    await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('a double-click on the gate affirmative issues exactly ONE DELETE (ui-pages-016)', async () => {
    let resolveDel: (v: unknown) => void = () => {};
    const del = vi.fn(() => new Promise((r) => (resolveDel = r)));
    const get = vi.fn(async () => ({ requests: [movieReq], count: 1 }));
    const w = mountPage({ get, post: vi.fn(), delete: del } as unknown as ApiClient);
    await flushPromises();
    await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
    await flushPromises();
    // Two activations in one tick — the shape of a double-click.
    affirmConfirmDialog();
    affirmConfirmDialog();
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    resolveDel({});
    await flushPromises();
    expect(del).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('toasts an error when delete fails', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValueOnce(new Error('not yours'));
    const w = mountPage(client);
    await flushPromises();
    await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog();
    await flushPromises();
    expect(useToastStore().toasts.some((t) => t.tone === 'error' && t.message === 'not yours')).toBe(true);
    w.unmount();
  });

  it('a failed delete clears the in-flight guard so the row is retryable', async () => {
    const { client, del } = makeClient();
    del.mockRejectedValue(new Error('not yours'));
    const w = mountPage(client);
    await flushPromises();
    for (const attempt of [1, 2]) {
      await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
      await flushPromises();
      affirmConfirmDialog();
      await flushPromises();
      expect(del).toHaveBeenCalledTimes(attempt);
      expect(document.querySelector('.phlix-modal')).toBeNull();
    }
    w.unmount();
  });
});

/** A controllable promise so tests can pin the resolve ORDER of concurrent loads. */
function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

describe('S519 — requests-portal search + load hygiene (AD-16 / AD-17)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the search/filter toolbar only when the list is populated', async () => {
    const { client } = makeClient({ requests: [] });
    const empty = mountPage(client);
    await flushPromises();
    expect(empty.find('input[type="search"]').exists()).toBe(false);
    expect(empty.text()).toContain('No requests yet');
    empty.unmount();

    const { client: full } = makeClient({ requests: [movieReq, seriesReq] });
    const w = mountPage(full);
    await flushPromises();
    expect(w.find('input[type="search"]').exists()).toBe(true);
    w.unmount();
  });

  it('applies the search only AFTER the debounce window — not on keystroke (no flicker)', async () => {
    const { client } = makeClient({ requests: [movieReq, seriesReq] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Fight Club');
    expect(w.text()).toContain('Breaking Bad');

    await w.find('input[type="search"]').setValue('Fight');
    // Within the window the query is not yet applied — both rows still shown.
    vi.advanceTimersByTime(REQUEST_SEARCH_DEBOUNCE_MS - 1);
    await flushPromises();
    expect(w.text()).toContain('Breaking Bad');

    // After the window the debounced filter lands.
    vi.advanceTimersByTime(1);
    await flushPromises();
    expect(w.text()).toContain('Fight Club');
    expect(w.text()).not.toContain('Breaking Bad');
    w.unmount();
  });

  it('collapses a keystroke burst to the LAST query (drop superseded)', async () => {
    const { client } = makeClient({ requests: [movieReq, seriesReq] });
    const w = mountPage(client);
    await flushPromises();
    const input = w.find('input[type="search"]');
    // A burst: each keystroke resets the timer; only the final value must ever apply.
    await input.setValue('B');
    await input.setValue('Br');
    await input.setValue('Bre');
    vi.advanceTimersByTime(REQUEST_SEARCH_DEBOUNCE_MS);
    await flushPromises();
    // 'Bre' matches "Breaking Bad"; the dropped intermediate 'B' never filtered to nothing.
    expect(w.text()).toContain('Breaking Bad');
    expect(w.text()).not.toContain('Fight Club');
    w.unmount();
  });

  it('filters by status immediately (status is a select, not debounced)', async () => {
    const { client } = makeClient({ requests: [movieReq /* pending */, seriesReq /* available */] });
    const w = mountPage(client);
    await flushPromises();
    await w.find('#requests-status').setValue('pending');
    await flushPromises();
    expect(w.text()).toContain('Fight Club');
    expect(w.text()).not.toContain('Breaking Bad');
    w.unmount();
  });

  it('shows a no-matches empty state and Clear filters restores the full list', async () => {
    const { client } = makeClient({ requests: [movieReq, seriesReq] });
    const w = mountPage(client);
    await flushPromises();
    await w.find('input[type="search"]').setValue('zzzznope');
    vi.advanceTimersByTime(REQUEST_SEARCH_DEBOUNCE_MS);
    await flushPromises();
    expect(w.text()).toContain('No matching requests');

    await findBtnByText(w, 'Clear filters')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Fight Club');
    expect(w.text()).toContain('Breaking Bad');
    w.unmount();
  });

  it('discards a superseded (late) reload so it cannot clobber the newer result (AD-17 hygiene)', async () => {
    const dInitial = deferred<{ requests?: unknown[]; count?: number }>();
    const dStale = deferred<{ requests?: unknown[]; count?: number }>();
    const dFresh = deferred<{ requests?: unknown[]; count?: number }>();
    let calls = 0;
    const get = vi.fn(() => {
      calls += 1;
      if (calls === 1) return dInitial.promise;
      if (calls === 2) return dStale.promise; // reload kicked off first (delete #1)
      return dFresh.promise; // reload kicked off second (delete #2) — the winner
    });
    const client = { get, post: vi.fn(), delete: vi.fn(async () => ({})) } as unknown as ApiClient;

    const w = mountPage(client);
    dInitial.resolve({ requests: [movieReq, seriesReq], count: 2 });
    await flushPromises();
    expect(w.text()).toContain('Fight Club');
    expect(w.text()).toContain('Breaking Bad');

    // Two deletes fire two overlapping reloads; the second must win. Each one
    // goes through the S-pages-014 confirm gate (arm → affirm).
    await findBtnByLabel(w, 'Delete request for Fight Club')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog(); // issues reload #1 (dStale pending)
    await flushPromises();
    await findBtnByLabel(w, 'Delete request for Breaking Bad')!.trigger('click');
    await flushPromises();
    affirmConfirmDialog(); // issues reload #2 (dFresh pending)
    await flushPromises();

    // The NEWER load resolves first: list empties.
    dFresh.resolve({ requests: [], count: 0 });
    await flushPromises();
    expect(w.text()).toContain('No requests yet');

    // The LATE, superseded load resolves now — its [movieReq] must be discarded, not applied.
    dStale.resolve({ requests: [movieReq], count: 1 });
    await flushPromises();
    expect(w.text()).toContain('No requests yet'); // still empty → stale arrival dropped
    expect(w.text()).not.toContain('Fight Club');
    w.unmount();
  });
});

describe('RequestsPage — cleared number fields stay empty (ui__webux UI-m23)', () => {
  it('does not send season 0 when the season field is typed then cleared', async () => {
    const { client, post } = makeClient({ requests: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New request')!.trigger('click');
    await flushPromises();

    const form = document.querySelector('.request-form') as HTMLElement;
    const select = form.querySelector('select') as HTMLSelectElement;
    select.value = 'series';
    select.dispatchEvent(new Event('change'));
    await flushPromises();

    const numbers = form.querySelectorAll('input[type="number"]');
    const tmdb = numbers[0] as HTMLInputElement;
    const season = numbers[1] as HTMLInputElement;
    const title = form.querySelector('input[type="text"]') as HTMLInputElement;
    tmdb.value = '1396';
    tmdb.dispatchEvent(new Event('input'));
    title.value = 'Breaking Bad';
    title.dispatchEvent(new Event('input'));
    season.value = '2';
    season.dispatchEvent(new Event('input'));
    await flushPromises();
    season.value = '';
    season.dispatchEvent(new Event('input'));
    await flushPromises();

    await findBtnByText(w, 'Submit request')!.trigger('click');
    await flushPromises();

    const body = (post.mock.calls as unknown as Array<[string, Record<string, unknown>]>)[0][1];
    // The page's own `formSeason !== ''` guard can only fire if clearing emits
    // '' — the 0-coercion silently sent season:0 to the wire.
    expect(body).not.toHaveProperty('season');
    w.unmount();
  });

  it('renders a cleared number field blank — no phantom 0 after backspacing', async () => {
    const { client } = makeClient({ requests: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New request')!.trigger('click');
    await flushPromises();

    const form = document.querySelector('.request-form') as HTMLElement;
    const tmdb = form.querySelector('input[type="number"]') as HTMLInputElement;
    tmdb.value = '550';
    tmdb.dispatchEvent(new Event('input'));
    await flushPromises();
    expect(tmdb.value).toBe('550');
    tmdb.value = '';
    tmdb.dispatchEvent(new Event('input'));
    await flushPromises();
    // Parent model round-trips through Input's :value binding — a cleared
    // field must not come back as "0".
    expect(tmdb.value).toBe('');
    w.unmount();
  });
});

// phlix-ui-pages-044 (S-ui-pages-28): page-attribute law — dir="auto" is set on
// the <Input> USAGES. Rotated by ui-design-028 (S-design-022): the shared Input
// component now binds inheritAttrs:false and re-lands non-prop attrs (dir, …) on
// the native <input>, not the wrapper div — which is exactly the move this block
// predicted ("Moving it onto the native <input> itself is the shared Input
// component's own step"). So dir is asserted on the control, not `.phlix-input`.
describe('RequestsPage — free-text dir seam (phlix-ui-pages-044)', () => {
  it('search filter carries dir="auto" on its rendered field control', async () => {
    const { client } = makeClient({ requests: [movieReq] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.requests__search input').attributes('dir')).toBe('auto');
    w.unmount();
  });

  it('create-form Title carries dir="auto"; structured fields do not', async () => {
    const { client } = makeClient({ requests: [] });
    const w = mountPage(client);
    await flushPromises();
    await findBtnByText(w, 'New request')!.trigger('click');
    await flushPromises();
    const form = document.querySelector('.request-form') as HTMLElement;
    const title = form.querySelector('input[placeholder="e.g. The Matrix"]') as HTMLInputElement;
    expect(title.getAttribute('dir')).toBe('auto');
    // Scope control: TMDB ID (number) and Poster URL (structured) stay LTR-forced.
    const tmdb = form.querySelector('input[type="number"]') as HTMLInputElement;
    expect(tmdb.hasAttribute('dir')).toBe(false);
    const poster = form.querySelector('input[placeholder^="https://"]') as HTMLInputElement;
    expect(poster.hasAttribute('dir')).toBe(false);
    w.unmount();
  });
});

// --- S-pages-034 (ui-pages-043): subscribe to the profile epoch -----------------
// GET /api/v1/me/requests is per-actor (the profile claim in the JWT filters it,
// S79-S81), so one mounted page must re-read under the new token when a real
// profile switch bumps the epoch. Before this step the page carried ZERO epoch
// watchers, so a UserMenu-gate switch left the OLD user's rows painted with live
// affordances until a remount. The loadSeq stamp already discards a superseded
// arrival; these tests pin the observable switch-user law the acceptance names.

describe('RequestsPage — profile switch re-reads the list [S-pages-034]', () => {
  it('a profile switch re-reads the list and renders the new profile rows', async () => {
    let call = 0;
    const get = vi.fn(async () => {
      call += 1;
      return call === 1
        ? { requests: [movieReq], count: 1 }
        : { requests: [{ ...seriesReq, title: 'P2 Only Show' }], count: 1 };
    });
    const client = { get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();
    expect(w.findAll('.request-card__title').map((n) => n.text())).toEqual(['Fight Club']);

    const profiles = useProfileStore();
    // Boot adoption (null → id) never bumps the epoch (useProfileStore law) —
    // no refetch may fire for it.
    profiles.activeProfileId = 'p1';
    await nextTick();
    expect(get).toHaveBeenCalledTimes(1);
    // A real id → different-id switch bumps it.
    profiles.activeProfileId = 'p2';
    await flushPromises();

    expect(get).toHaveBeenCalledTimes(2);
    // No stale row survives the switch: the previous profile's card is gone.
    expect(w.findAll('.request-card__title').map((n) => n.text())).toEqual(['P2 Only Show']);
    w.unmount();
  });

  it('a late old-profile response cannot repaint the list after the switch', async () => {
    let releaseFirst: (body: unknown) => void = () => {};
    let call = 0;
    const get = vi.fn(() => {
      call += 1;
      if (call === 1) {
        return new Promise((resolve) => {
          releaseFirst = resolve;
        });
      }
      return Promise.resolve({ requests: [{ ...seriesReq, title: 'P2 Only Show' }], count: 1 });
    });
    const client = { get, post: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    await flushPromises();

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();
    expect(w.findAll('.request-card__title').map((n) => n.text())).toEqual(['P2 Only Show']);

    // The mount-era (p1) request settles LAST. loadSeq must discard it — the
    // old profile's rows never reach the DOM.
    releaseFirst({ requests: [movieReq], count: 1 });
    await flushPromises();
    expect(w.findAll('.request-card__title').map((n) => n.text())).toEqual(['P2 Only Show']);
    w.unmount();
  });

  it('a same-profile re-activation does NOT refetch (no needless scope wipe)', async () => {
    const { client, get } = makeClient({ requests: [movieReq] });
    mountPage(client);
    await flushPromises();
    const before = get.mock.calls.length;

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    // No second, different id — epoch stays put, so no reload fires.
    expect(get.mock.calls.length).toBe(before);
  });
});

describe('S-ui-pages-44 — shown-count grouping in the filters-active summary', () => {
  const bulk = Array.from({ length: 1000 }, (_, i) => ({
    id: `a${i}`,
    type: 'movie',
    tmdb_id: 90000 + i,
    title: `Bulk ${i}`,
    poster_url: null,
    status: 'available',
    created_at: '2026-06-01T00:00:00Z',
  }));

  it('formats both counts through toLocaleString (grouped thousands)', async () => {
    const { client } = makeClient({ requests: [movieReq /* pending */, ...bulk] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.requests__count').exists()).toBe(false); // filters inactive: no summary
    await w.find('#requests-status').setValue('pending');
    await flushPromises();
    const count = w.find('.requests__count');
    expect(count.exists()).toBe(true);
    // Host-locale-safe pin: the expected string is built with the very call the
    // page uses — full-icu Node renders the total '1,001' (en-US default), and
    // the grouping in the interpolated text is exactly what this step locks.
    const shown = 1;
    const total = bulk.length + 1;
    expect(count.text()).toBe(`${shown.toLocaleString()} of ${total.toLocaleString()} shown`);
    expect(total.toLocaleString()).not.toBe(String(total)); // the pin is not vacuous
    w.unmount();
  });
});
