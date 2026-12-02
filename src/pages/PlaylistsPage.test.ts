/**
 * PlaylistsPage (R13-01) — member playlist list over GET /api/v1/collections.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { setActivePinia, createPinia } from 'pinia';
import PlaylistsPage from './PlaylistsPage.vue';
import type { ApiClient, PlaylistSummary } from '../api/client';
import { useProfileStore } from '../stores/useProfileStore';

function playlist(over: Partial<PlaylistSummary> = {}): PlaylistSummary {
  return {
    id: 'pl1',
    name: 'Faves',
    library_id: 'lib-1',
    smart_playlist_id: null,
    created_at: '2026-10-01 10:00:00',
    updated_at: '2026-10-02 10:00:00',
    created_by: 'u1',
    ...over,
  };
}

function fakeClient(list: PlaylistSummary[] | Error): ApiClient {
  return {
    getPlaylists: vi.fn().mockImplementation(() =>
      list instanceof Error ? Promise.reject(list) : Promise.resolve(list),
    ),
  } as unknown as ApiClient;
}

const stub = { template: '<div />' };
function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app', name: 'browse', component: stub },
      { path: '/app/playlists', name: 'playlists', component: stub },
      { path: '/app/playlists/:id', name: 'playlist', component: stub },
    ],
  });
}

async function mountPage(
  client: ApiClient,
  router: Router,
): Promise<VueWrapper> {
  await router.push('/app/playlists');
  await router.isReady();
  return mount(PlaylistsPage, {
    props: { client },
    attachTo: document.body,
    global: { plugins: [router], provide: { apiBase: '', mediaApiBase: '' } },
  });
}

describe('PlaylistsPage', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    document.body.innerHTML = '';
  });

  it('renders newest-updated first and links each tile to the detail route', async () => {
    const router = makeRouter();
    const w = await mountPage(
      fakeClient([
        playlist({ id: 'old', name: 'Older', updated_at: '2026-09-01 09:00:00' }),
        playlist({ id: 'new', name: 'Newest', updated_at: '2026-10-09 09:00:00' }),
      ]),
      router,
    );
    await flushPromises();

    const names = w.findAll('.playlist-tile__name').map((n) => n.text());
    expect(names).toEqual(['Newest', 'Older']);

    w.findAll('.playlist-tile')[1].trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('playlist');
    expect(router.currentRoute.value.params.id).toBe('old');
  });

  it('empty account → honest “No playlists yet” state', async () => {
    const w = await mountPage(fakeClient([]), makeRouter());
    await flushPromises();
    expect(w.text()).toContain('No playlists yet');
  });

  it('failed load → error state carries the reason (no silent empty list)', async () => {
    const w = await mountPage(fakeClient(new Error('collections down')), makeRouter());
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load playlists');
    expect(w.text()).toContain('collections down');
  });
});

// phlix-ui-pages-044 (S-ui-pages-28): honest-zero surface pin. PlaylistsPage
// itself carries NO free-text entry point — playlist create/rename text fields
// live in PlaylistPickerModal.vue / PlaylistDetailPage.vue (outside this
// step's page-attribute locks). This guard pins the zero so a future inline
// text field on this page cannot ship unnoticed without its dir seam.
describe('PlaylistsPage — free-text dir seam (phlix-ui-pages-044)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    document.body.innerHTML = '';
  });

  it('page renders no free-text inputs (dir seam lives in the picker/detail flows)', async () => {
    const w = await mountPage(fakeClient([playlist()]), makeRouter());
    await flushPromises();
    expect(w.findAll('input, textarea')).toHaveLength(0);
  });
});

// --- S-ui-pages-12 / phlix-ui-pages-040: subscribe to the profile epoch ---------
// The list is exactly THIS actor's rows plus shared heritage (server Option-A
// visibility), so one mounted page must re-read under the new token when a real
// profile switch bumps the epoch; the load generation guard keeps a slow old-
// profile response from painting over the new profile's list.

describe('PlaylistsPage — profile-switch reload [S-ui-pages-12]', () => {
  beforeEach(() => {
    // Strip any persisted active-profile mirror so store boot adoption starts
    // from a null scope (a leaked id would make the first test write a real
    // switch and double the fetch count).
    localStorage.clear();
    setActivePinia(createPinia());
    document.body.innerHTML = '';
  });

  it('a profile switch re-reads the list and renders the new profile rows', async () => {
    let call = 0;
    const getPlaylists = vi.fn().mockImplementation(() => {
      call += 1;
      return Promise.resolve(
        call === 1
          ? [playlist({ id: 'a', name: 'P1 List' })]
          : [playlist({ id: 'b', name: 'P2 List' })],
      );
    });
    const w = await mountPage({ getPlaylists } as unknown as ApiClient, makeRouter());
    await flushPromises();
    expect(w.findAll('.playlist-tile__name').map((n) => n.text())).toEqual(['P1 List']);

    const profiles = useProfileStore();
    // Boot adoption of the server-active row (null → id) never bumps the epoch
    // (useProfileStore law) — no refetch may fire for it.
    profiles.activeProfileId = 'p1';
    await nextTick();
    expect(getPlaylists).toHaveBeenCalledTimes(1);
    // A real id → different-id switch bumps it.
    profiles.activeProfileId = 'p2';
    await flushPromises();

    expect(getPlaylists).toHaveBeenCalledTimes(2);
    expect(w.findAll('.playlist-tile__name').map((n) => n.text())).toEqual(['P2 List']);
  });

  it('a late old-profile response cannot repaint the list after the switch', async () => {
    let releaseFirst: (rows: PlaylistSummary[]) => void = () => {};
    let call = 0;
    const getPlaylists = vi.fn().mockImplementation(() => {
      call += 1;
      if (call === 1) {
        return new Promise<PlaylistSummary[]>((resolve) => {
          releaseFirst = resolve;
        });
      }
      return Promise.resolve([playlist({ id: 'b', name: 'P2 List' })]);
    });
    const w = await mountPage({ getPlaylists } as unknown as ApiClient, makeRouter());

    const profiles = useProfileStore();
    profiles.activeProfileId = 'p1';
    await nextTick();
    profiles.activeProfileId = 'p2';
    await flushPromises();
    expect(getPlaylists).toHaveBeenCalledTimes(2);
    expect(w.findAll('.playlist-tile__name').map((n) => n.text())).toEqual(['P2 List']);

    // The abandoned first read (old scope) lands late — its writes are inert.
    releaseFirst([playlist({ id: 'stale', name: 'STALE LIST' })]);
    await flushPromises();
    expect(w.findAll('.playlist-tile__name').map((n) => n.text())).toEqual(['P2 List']);
  });
});
