/**
 * SubtitleSearch (Wave 3 F3) — on-demand subtitle search / download modal.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';
import { setActivePinia, createPinia } from 'pinia';
import SubtitleSearch from './SubtitleSearch.vue';
import { ApiClient, type SubtitleCandidate } from '../../api/client';
import { MemoryTokenStore, makeFetch } from '../../api/test/memoryTokenStore';
import { useToastStore } from '../../stores/useToastStore';
import { DE_MESSAGES } from '../../i18n/locales/de';

function candidate(over: Partial<SubtitleCandidate> = {}): SubtitleCandidate {
  return {
    provider: 'opensubtitles',
    language: 'en',
    downloadId: 'dl-1',
    releaseName: 'Movie.1080p',
    format: 'srt',
    matchedBy: 'hash',
    rating: 8,
    downloadCount: 100,
    hearingImpaired: false,
    fps: 23.976,
    ...over,
  };
}

const mounted: ReturnType<typeof mount>[] = [];
function mountModal(client: ApiClient, props: Record<string, unknown> = {}) {
  const w = mount(SubtitleSearch, {
    props: { open: true, mediaId: 'm-1', apiBase: '', preferredLangs: ['en'], client, ...props },
    attachTo: document.body,
  });
  mounted.push(w);
  return w;
}

/** The search button is the solid button in the modal body (not the footer Close). */
function searchButton(): HTMLButtonElement {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
    b.textContent?.includes('Search'),
  )!;
}
function addButtons(): HTMLButtonElement[] {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.subsearch__item button'));
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  while (mounted.length) mounted.pop()?.unmount();
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('SubtitleSearch — search', () => {
  it('populates the candidate list from the search results', async () => {
    const { fetch } = makeFetch([
      { status: 200, body: { candidates: [candidate({ releaseName: 'Alpha' }), candidate({ releaseName: 'Beta', downloadId: 'dl-2' })] } },
    ]);
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    mountModal(client);

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    const items = document.body.querySelectorAll('.subsearch__item');
    expect(items.length).toBe(2);
    expect(document.body.textContent).toContain('Alpha');
    expect(document.body.textContent).toContain('Beta');
  });

  it('sorts candidates by rating then download count', async () => {
    const { fetch } = makeFetch([
      {
        status: 200,
        body: {
          candidates: [
            candidate({ releaseName: 'Low', rating: 5, downloadId: 'a' }),
            candidate({ releaseName: 'High', rating: 9, downloadId: 'b' }),
          ],
        },
      },
    ]);
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    mountModal(client);

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    const releases = Array.from(document.body.querySelectorAll('.subsearch__release')).map((e) => e.textContent);
    expect(releases).toEqual(['High', 'Low']);
  });

  it('labels the rating stat for screen readers (player.subtitleRating)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { candidates: [candidate({ rating: 8.5 })] } }]);
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    mountModal(client);

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    const rating = document.body.querySelector('.subsearch__stat[aria-label]');
    expect(rating).not.toBeNull();
    expect(rating!.getAttribute('aria-label')).toBe('Rating 8.5');
  });

  it('shows an empty state when the search returns no candidates', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { candidates: [] } }]);
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    mountModal(client);

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    expect(document.body.querySelector('.phlix-empty')).not.toBeNull();
    expect(document.body.textContent).toContain('No subtitles found');
  });

  it('toasts an error when the search request fails', async () => {
    const { fetch } = makeFetch([{ status: 502, body: { error: 'boom' } }]);
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    mountModal(client);
    const toasts = useToastStore();

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(true);
  });
});

describe('SubtitleSearch — download', () => {
  async function openWithResults(scenarios: Parameters<typeof makeFetch>[0]) {
    const { fetch, calls } = makeFetch([
      { status: 200, body: { candidates: [candidate()] } },
      ...scenarios,
    ]);
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    const w = mountModal(client);
    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();
    return { w, calls };
  }

  it('emits added + toasts success on a 200 download', async () => {
    const { w } = await openWithResults([
      { status: 200, body: { track: { url: '/hls/j/sub-0.vtt', language: 'en', label: 'English', default: false, index: 0 } } },
    ]);
    const toasts = useToastStore();

    addButtons()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    const added = w.emitted('added');
    expect(added).toBeTruthy();
    expect((added![0][0] as { url: string }).url).toBe('/hls/j/sub-0.vtt');
    expect(toasts.toasts.some((t) => t.tone === 'success')).toBe(true);
  });

  it('shows a quota message including remaining + reset on a 429', async () => {
    const { w } = await openWithResults([
      { status: 429, body: { error: 'quota', downloadsRemaining: 2, resetTimeUtc: '2026-07-22T00:00:00Z' } },
    ]);
    const toasts = useToastStore();

    addButtons()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    expect(w.emitted('added')).toBeFalsy();
    const warn = toasts.toasts.find((t) => t.tone === 'warning');
    expect(warn).toBeTruthy();
    // resetTimeUtc present → the reset-time variant is used.
    expect(warn!.message).toContain('Resets at');
  });

  it('toasts a not-found error on a 404', async () => {
    await openWithResults([{ status: 404, body: { error: 'unknown provider' } }]);
    const toasts = useToastStore();

    addButtons()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    const err = toasts.toasts.find((t) => t.tone === 'error');
    expect(err).toBeTruthy();
    expect(err!.message).toContain('no longer available');
  });
});

// ---- failed search renders an alert row with Retry (ui-player-029) ----------

describe('SubtitleSearch — failed search shows an alert row with Retry (ui-player-029)', () => {
  it('renders a role=alert row with Retry instead of the EmptyState, and Retry re-runs the search', async () => {
    const { fetch, calls } = makeFetch([
      { status: 502, body: { error: 'boom' } },
      { status: 200, body: { candidates: [candidate({ releaseName: 'Alpha' })] } },
    ]);
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    mountModal(client);

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    const row = document.body.querySelector<HTMLDivElement>('.subsearch__error');
    expect(row).not.toBeNull();
    expect(row!.getAttribute('role')).toBe('alert');
    expect(row!.textContent).toContain('Couldn’t search for subtitles');
    // The empty state must NOT be the failure surface (ui-player-029).
    expect(document.body.querySelector('.phlix-empty')).toBeNull();
    // The toast still fires alongside the row.
    expect(useToastStore().toasts.some((t) => t.tone === 'error')).toBe(true);

    // Retry re-issues the search (spy: a second fetch leaves the row) and the
    // successful second attempt clears the row + renders the candidates.
    const retry = Array.from(row!.querySelectorAll('button')).find((b) => b.textContent?.includes('Retry'))!;
    expect(retry).toBeTruthy();
    retry.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();
    await nextTick();

    expect(calls.length).toBe(2);
    expect(document.body.querySelector('.subsearch__error')).toBeNull();
    expect(document.body.querySelectorAll('.subsearch__item').length).toBe(1);
  });
});

// ---- stale in-flight results are dropped (ui-player-073) --------------------

/** A fetch whose responses the test releases by hand, to simulate races. */
function deferredFetch(): { fetch: typeof fetch; calls: { url: string }[]; resolveWith: (s: { status: number; body: unknown }) => void } {
  const pending: Array<(v: Response) => void> = [];
  const calls: { url: string }[] = [];
  const fetchImpl = (url: string): Promise<Response> => {
    calls.push({ url });
    return new Promise<Response>((resolve) => pending.push(resolve));
  };
  const resolveWith = (scenario: { status: number; body: unknown }) => {
    const resolve = pending.shift();
    if (!resolve) throw new Error('no in-flight request to resolve');
    const body = typeof scenario.body === 'string' ? scenario.body : JSON.stringify(scenario.body);
    resolve({
      ok: scenario.status >= 200 && scenario.status < 300,
      status: scenario.status,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve(scenario.body),
      text: () => Promise.resolve(body),
    } as unknown as Response);
  };
  return { fetch: fetchImpl as unknown as typeof fetch, calls, resolveWith };
}

describe('SubtitleSearch — stale in-flight results are dropped (ui-player-073)', () => {
  it('drops an in-flight search that settles after the modal was reopened', async () => {
    const { fetch, calls, resolveWith } = deferredFetch();
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    const w = mountModal(client);

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(calls.length).toBe(1); // spy: the search is in flight

    // Close + reopen while the request is still outstanding.
    await w.setProps({ open: false });
    await w.setProps({ open: true });
    await nextTick();

    // The previous session's request settles LATE — with a failure, so the
    // drop is observable: a stale error must not paint the reopened modal
    // with the alert row or an error toast (guard-spy; disabling the guard
    // reddens both assertions below).
    resolveWith({ status: 502, body: { error: 'boom' } });
    await flushPromises();
    await nextTick();

    expect(document.body.querySelector('.subsearch__error')).toBeNull();
    expect(useToastStore().toasts.some((t) => t.tone === 'error')).toBe(false);
    expect(document.body.querySelectorAll('.subsearch__item').length).toBe(0);
    // The reopened modal is back in its pre-search state, not showing stale results.
    expect(document.body.textContent).toContain('Pick a language and search to find subtitles.');

    // A fresh search on the reopened modal still works (the drop did not wedge state).
    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(calls.length).toBe(2); // spy: the retry search went out
    resolveWith({ status: 200, body: { candidates: [candidate({ releaseName: 'Fresh' })] } });
    await flushPromises();
    await nextTick();
    expect(document.body.querySelectorAll('.subsearch__item').length).toBe(1);
    expect(document.body.querySelector('.subsearch__release')?.textContent).toBe('Fresh');
  });

  it('drops an in-flight search that settles after the mediaId changed', async () => {
    const { fetch, calls, resolveWith } = deferredFetch();
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });
    const w = mountModal(client);

    searchButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(calls.length).toBe(1); // spy: the search is in flight

    // The item swaps under the open modal while the request is outstanding.
    await w.setProps({ mediaId: 'm-2' });
    await nextTick();

    // The previous item's request settles LATE — with a failure, so the drop
    // is observable: a stale error must not paint the new item's modal with
    // the alert row or an error toast (guard-spy; disabling the guard reddens
    // both assertions below).
    resolveWith({ status: 502, body: { error: 'boom' } });
    await flushPromises();
    await nextTick();

    expect(document.body.querySelector('.subsearch__error')).toBeNull();
    expect(useToastStore().toasts.some((t) => t.tone === 'error')).toBe(false);
    expect(document.body.querySelectorAll('.subsearch__item').length).toBe(0);
    expect(document.body.textContent).toContain('Pick a language and search to find subtitles.');
  });
});

// ---- language names follow the message locale (S-ui-player-07) ---------------

describe('SubtitleSearch — locale-driven language names (S-ui-player-07)', () => {
  it('renders picker language names in the active message locale, not hardcoded English', async () => {
    const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: makeFetch([]).fetch });
    const w = mount(SubtitleSearch, {
      props: { open: true, mediaId: 'm-1', apiBase: '', preferredLangs: ['de'], client },
      global: { provide: { phlixConfig: { locale: 'de', messages: DE_MESSAGES } } },
      attachTo: document.body,
    });
    mounted.push(w);
    await nextTick();
    // The modal content teleports to <body> (house assertion pattern).
    const text = document.body.textContent ?? '';
    expect(text).toContain('Deutsch');
    expect(text).not.toContain('German');
  });
});
