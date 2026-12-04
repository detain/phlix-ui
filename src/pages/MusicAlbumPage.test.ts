/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ref } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import MusicAlbumPage from './MusicAlbumPage.vue';
import { isRoute, searchOf } from '../test/route-match';

/**
 * The album detail route `ApiClient#getAlbum` builds — S240's query-param rail
 * `GET /api/v1/music/album?name=` (the server keys albums by name; the legacy
 * `/music/albums/{mbid}` path is no longer issued) — URL-encoded exactly as
 * production encodes it.
 *
 * S193 discipline preserved: match the pathname with {@link isRoute} (query
 * stripped) so it ends with the rail `/api/v1/music/album` — NOT
 * `u.includes('/api/v1/music/albums/')`, which cannot tell the real route from a
 * suffix-appended one — AND require the `?name=` query to equal the title, so a
 * page that drops or mis-encodes the name is visible. Parameterised by title
 * because this file deep-links to three different albums.
 */
const ALBUM_TITLE = 'OK Computer';
const isAlbumDetail = (url: unknown, title: string): boolean =>
  isRoute(url, '/api/v1/music/album') && searchOf(url).get('name') === title;

// The shared player is mocked so the page is tested in isolation (no real
// <audio>, no pinia preferences store). A hoisted holder lets each test swap in
// a fresh fake before mount.
const holder = vi.hoisted(() => ({ player: null as unknown }));
vi.mock('../composables/useMusicPlayer', () => ({
  useMusicPlayer: () => holder.player,
}));

function makeFakePlayer(over: Record<string, unknown> = {}) {
  return {
    queue: ref([]),
    currentTrack: ref(null),
    currentIndex: ref(-1),
    playing: ref(false),
    position: ref(0),
    duration: ref(0),
    loading: ref(false),
    error: ref(null),
    crossfading: ref(false),
    hasNext: ref(false),
    hasPrev: ref(false),
    loadTracks: vi.fn(),
    play: vi.fn(),
    pause: vi.fn(),
    toggle: vi.fn(),
    stop: vi.fn(),
    next: vi.fn(),
    previous: vi.fn(),
    seek: vi.fn(),
    dispose: vi.fn(),
    ...over,
  };
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

interface ServerTrackItem { id: string; metadata: { title: string; duration_secs: number; track_number: number | null }; }
interface ServerAlbum { name: string; artist: string; year: number | null; track_count: number; tracks: ServerTrackItem[]; }

function album(over: Partial<ServerAlbum> = {}): ServerAlbum {
  return {
    name: 'OK Computer',
    artist: 'Radiohead',
    year: 1997,
    track_count: 2,
    tracks: [
      { id: 't1', metadata: { title: 'Airbag', duration_secs: 284, track_number: 1 } },
      { id: 't2', metadata: { title: 'Paranoid Android', duration_secs: 383, track_number: 2 } },
    ],
    ...over,
  };
}

function stubFetch(opts: { album?: ServerAlbum; error?: boolean; title?: string } = {}) {
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    if (isAlbumDetail(u, opts.title ?? ALBUM_TITLE)) {
      if (opts.error) return Promise.reject(new Error('album down'));
      return Promise.resolve(jsonResponse({ album: opts.album ?? album() }));
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/**
 * A library where TWO artists ship the same album TITLE — the production shape:
 * 2,622 of 5,091 titles are shared, while ZERO repeat within one artist. The stub
 * resolves by title + `?artist=` and, when no artist is supplied, returns the
 * server's "deterministic first match" (first by artist name) exactly as
 * `findAlbumByTitle()` does. So a page that drops the artist silently opens the
 * WRONG artist's album, and this stub is what makes that visible.
 */
function stubSharedTitleFetch(title = 'Greatest Hits') {
  const library: ServerAlbum[] = [
    {
      name: title,
      artist: 'ABBA',
      year: 1975,
      track_count: 1,
      tracks: [{ id: 'abba-1', metadata: { title: 'Dancing Queen', duration_secs: 231, track_number: 1 } }],
    },
    {
      name: title,
      artist: 'Queen',
      year: 1981,
      track_count: 1,
      tracks: [{ id: 'queen-1', metadata: { title: 'Bohemian Rhapsody', duration_secs: 355, track_number: 1 } }],
    },
  ];
  const calls: string[] = [];
  const fn = vi.fn((url: unknown) => {
    const u = typeof url === 'string' ? url : '';
    calls.push(u);
    if (isAlbumDetail(u, title)) {
      const parsed = new URL(u, 'http://server.test');
      const artist = (parsed.searchParams.get('artist') ?? '').trim();
      const matches = library.filter(
        (a) => a.name === title
          && (artist === '' || a.artist.toLowerCase() === artist.toLowerCase()),
      );
      if (matches.length === 0) {
        return Promise.resolve(jsonResponse({ album: null }));
      }
      // ORDER BY ar.name, al.id → first artist name wins when unfiltered.
      const winner = [...matches].sort((a, b) => a.artist.localeCompare(b.artist))[0]!;
      return Promise.resolve(jsonResponse({ album: winner }));
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return Object.assign(fn, { calls });
}

const stub = { template: '<div />' };
function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app/music', name: 'music', component: stub },
      { path: '/app/music/album/:name', name: 'music-album', component: stub },
    ],
  });
}

function mountPage(router: Router, name = 'OK Computer'): VueWrapper {
  return mount(MusicAlbumPage, {
    props: { name },
    global: {
      plugins: [router],
      provide: { apiBase: '' },
      stubs: {
        Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' },
        MusicTrackList: {
          props: ['tracks', 'playingTrackId'],
          emits: ['play'],
          template:
            '<div class="track-list">'
            + '<button v-for="tk in tracks" :key="tk.id" class="track-play" :data-id="tk.id" @click="$emit(\'play\', tk)">{{ tk.title }}</button>'
            + '</div>',
        },
      },
    },
  });
}

beforeEach(() => {
  localStorage.clear();
  holder.player = makeFakePlayer();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

import { ERROR_MESSAGES } from '../i18n/errors';
describe('MusicAlbumPage', () => {
  it('loads the album by name and renders its header + track list', async () => {
    const fetchFn = stubFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(isAlbumDetail(fetchFn.mock.calls[0][0], ALBUM_TITLE)).toBe(true);
    expect(w.find('.album-header__title').text()).toBe('OK Computer');
    expect(w.find('.album-header__artist').text()).toBe('Radiohead');
    expect(w.findAll('.track-play')).toHaveLength(2);
    w.unmount();
  });

  it('shows the error state when the album load fails', async () => {
    stubFetch({ error: true });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.album-page__error').exists()).toBe(true);
    w.unmount();
  });

  /**
   * ui__webux m21 — the error state was a dead end: a message with no way out.
   * The retry must be WIRED, not decorative: flipping the stub from reject to a
   * resolved album and clicking retry has to clear the error and render the
   * header, proving the button re-issues the live loader (loadAlbum).
   */
  it('error state offers a retry that reloads the album (ui__webux m21)', async () => {
    stubFetch({ error: true });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('.album-page__error').exists()).toBe(true);

    const retry = w.find('[data-testid="album-retry"]');
    expect(retry.exists()).toBe(true);

    // The server recovers; retry re-runs the load and the album renders.
    stubFetch();
    await retry.trigger('click');
    await flushPromises();
    expect(w.find('.album-page__error').exists()).toBe(false);
    expect(w.find('.album-header__title').text()).toBe('OK Computer');
    w.unmount();
  });

  it('plays a track through the shared player when a row is clicked', async () => {
    stubFetch();
    const w = mountPage(makeRouter());
    await flushPromises();

    await w.findAll('.track-play')[1].trigger('click');
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    expect(player.loadTracks).toHaveBeenCalled();
    expect(player.play).toHaveBeenCalledTimes(1);
    // The normalized track for the clicked row is handed to play().
    expect((player.play.mock.calls[0][0] as { id: string }).id).toBe('t2');
    w.unmount();
  });

  it('plays the whole album from the header Play button', async () => {
    stubFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    await w.find('.album-header__play-btn').trigger('click');
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    expect(player.loadTracks).toHaveBeenCalled();
    expect(player.play).toHaveBeenCalled();
    w.unmount();
  });

  it('renders a back link to the music home', async () => {
    stubFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    const back = w.find('a.album-page__back-link');
    expect(back.attributes('href')).toContain('/app/music');
    w.unmount();
  });

  // ---- MED-3: a shared album title must resolve to the RIGHT artist ---------

  it('sends ?artist= from the route query so a shared title resolves to its own artist', async () => {
    const fetchFn = stubSharedTitleFetch();
    const router = makeRouter();
    await router.push({
      name: 'music-album',
      params: { name: 'Greatest Hits' },
      query: { artist: 'Queen' },
    });
    await router.isReady();
    const w = mountPage(router, 'Greatest Hits');
    await flushPromises();

    expect(fetchFn.calls[0]).toBe('/api/v1/music/album?name=Greatest%20Hits&artist=Queen');
    // Queen's album, NOT ABBA's — which is the one the server returns unfiltered
    // because "ABBA" sorts first.
    expect(w.find('.album-header__artist').text()).toBe('Queen');
    expect(w.findAll('.track-play')[0]!.text()).toBe('Bohemian Rhapsody');
    w.unmount();
  });

  it('resolves the OTHER artist of the same title from the same route', async () => {
    // The complement: the disambiguator is actually read, not a constant.
    const fetchFn = stubSharedTitleFetch();
    const router = makeRouter();
    await router.push({
      name: 'music-album',
      params: { name: 'Greatest Hits' },
      query: { artist: 'ABBA' },
    });
    await router.isReady();
    const w = mountPage(router, 'Greatest Hits');
    await flushPromises();

    expect(fetchFn.calls[0]).toBe('/api/v1/music/album?name=Greatest%20Hits&artist=ABBA');
    expect(w.find('.album-header__artist').text()).toBe('ABBA');
    expect(w.findAll('.track-play')[0]!.text()).toBe('Dancing Queen');
    w.unmount();
  });

  it('takes the FIRST value of a repeated ?artist= rather than sending an array', async () => {
    // `?artist=Queen&artist=ABBA` is a shape vue-router hands over as an ARRAY, and a
    // hand-edited or double-appended URL really does produce it. Without the array
    // branch the whole disambiguator is dropped (an array is not a string), so the
    // request goes out bare and the server's first match — ABBA — wins silently.
    const fetchFn = stubSharedTitleFetch();
    const router = makeRouter();
    await router.push({
      name: 'music-album',
      params: { name: 'Greatest Hits' },
      query: { artist: ['Queen', 'ABBA'] },
    });
    await router.isReady();
    expect(
      Array.isArray(router.currentRoute.value.query['artist']),
      'the route really is carrying an array, not a joined string',
    ).toBe(true);

    const w = mountPage(router, 'Greatest Hits');
    await flushPromises();

    expect(fetchFn.calls[0]).toBe('/api/v1/music/album?name=Greatest%20Hits&artist=Queen');
    expect(w.find('.album-header__artist').text()).toBe('Queen');
    w.unmount();
  });

  it('prefers an explicit artist PROP over the route query', async () => {
    const fetchFn = stubSharedTitleFetch();
    const router = makeRouter();
    await router.push({
      name: 'music-album',
      params: { name: 'Greatest Hits' },
      query: { artist: 'ABBA' },
    });
    await router.isReady();
    const w = mount(MusicAlbumPage, {
      props: { name: 'Greatest Hits', artist: 'Queen' },
      global: {
        plugins: [router],
        provide: { apiBase: '' },
        stubs: {
          Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' },
          MusicTrackList: {
            props: ['tracks'],
            template: '<div class="track-list"><span v-for="tk in tracks" :key="tk.id" class="track-play">{{ tk.title }}</span></div>',
          },
        },
      },
    });
    await flushPromises();

    // Exact, like its three sibling MED-3 tests: `toContain` would also accept a
    // malformed `?artist=Queen&artist=ABBA`.
    expect(fetchFn.calls[0]).toBe('/api/v1/music/album?name=Greatest%20Hits&artist=Queen');
    expect(w.find('.album-header__artist').text()).toBe('Queen');
    w.unmount();
  });

  it('renders the track count through i18n with separators, not a hardcoded plural', async () => {
    stubFetch({ album: album({ track_count: 1234 }) });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('[data-count="tracks"]').text()).toBe('1,234 tracks');
    w.unmount();
  });

  it('uses the singular track form for a one-track album', async () => {
    stubFetch({ album: album({ track_count: 1 }) });
    const w = mountPage(makeRouter());
    await flushPromises();
    expect(w.find('[data-count="tracks"]').text()).toBe('1 track');
    w.unmount();
  });

  it('honours a consumer override of the track-count string', async () => {
    // Proof it really goes through the catalog: the old hardcoded ternary could not
    // be overridden at all.
    stubFetch({ album: album({ track_count: 5 }) });
    const w = mount(MusicAlbumPage, {
      props: { name: 'OK Computer' },
      global: {
        plugins: [makeRouter()],
        provide: {
          apiBase: '',
          phlixConfig: { messages: { music: { tracksTotal: '{total} Titel' } } },
        },
        stubs: {
          Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' },
          MusicTrackList: { props: ['tracks'], template: '<div class="track-list" />' },
        },
      },
    });
    await flushPromises();
    expect(w.find('[data-count="tracks"]').text()).toBe('5 Titel');
    w.unmount();
  });

  // ---- Playback + header surface (PRE-EXISTING code in a file S110 changed) ---
  // These close gaps that predate S110: the play/pause toggle, the Play All guard,
  // the header's optional year/duration and the empty-deep-link early return had no
  // test at all, so this file sat at 65% branch coverage while every test was green.

  it('pauses the current row instead of restarting it, and resumes without re-queuing', async () => {
    holder.player = makeFakePlayer({
      currentTrack: ref({ id: 't1', title: 'Airbag', durationSecs: 284, trackNumber: 1, streamUrl: null }),
      playing: ref(true),
    });
    stubFetch();
    const w = mountPage(makeRouter());
    await flushPromises();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;
    expect(w.findAll('.track-play'), 'the rows really rendered').toHaveLength(2);

    // Playing + the same row ⇒ pause; never play(), never re-queue.
    await w.findAll('.track-play')[0]!.trigger('click');
    expect(player.pause).toHaveBeenCalledTimes(1);
    expect(player.play).not.toHaveBeenCalled();
    expect(player.loadTracks).not.toHaveBeenCalled();

    // Paused + the same row ⇒ resume with NO argument (keeping the position).
    player.playing.value = false;
    await w.vm.$nextTick();
    await w.findAll('.track-play')[0]!.trigger('click');
    expect(player.play).toHaveBeenCalledTimes(1);
    expect(player.play.mock.calls[0]).toEqual([]);
    expect(player.loadTracks).not.toHaveBeenCalled();
    w.unmount();
  });

  it('Play All on an album with no tracks does nothing at all', async () => {
    // The header Play button carries NO `:disabled`, so it really is clickable on a
    // track-less album — the guard in `playAll` is the only thing standing between
    // that click and `play(undefined)`.
    stubFetch({ album: album({ tracks: [], track_count: 0 }) });
    const w = mountPage(makeRouter());
    await flushPromises();
    const player = holder.player as ReturnType<typeof makeFakePlayer>;

    const btn = w.find('.album-header__play-btn');
    expect(btn.exists(), 'the button really is on screen').toBe(true);
    expect(btn.attributes('disabled'), 'and really is NOT disabled').toBeUndefined();
    expect(w.find('.track-play').exists(), 'and there really are no tracks').toBe(false);

    await btn.trigger('click');
    expect(player.loadTracks).not.toHaveBeenCalled();
    expect(player.play).not.toHaveBeenCalled();
    w.unmount();
  });

  it('omits the year and the total duration when the album has neither', async () => {
    stubFetch({
      title: 'Undated',
      album: album({
        name: 'Undated',
        artist: undefined as unknown as string,
        year: null,
        track_count: 2,
        tracks: [
          { id: 'z1', metadata: { title: 'Zero A', duration_secs: 0, track_number: 1 } },
          { id: 'z2', metadata: { title: 'Zero B', duration_secs: 0, track_number: 2 } },
        ],
      }),
    });
    const w = mountPage(makeRouter(), 'Undated');
    await flushPromises();

    const meta = w.find('.album-header__meta').text();
    expect(w.find('.album-header__title').text(), 'the album really loaded').toBe('Undated');
    expect(meta, 'the track count is still there').toContain('2 tracks');
    // No year, and no "· m:ss" total-duration segment: both are optional segments,
    // and rendering them empty leaves stray separators in the header.
    expect(meta).toBe('2 tracks');
    // An album row with no artist reads as Unknown Artist rather than blank.
    expect(w.find('.album-header__artist').text()).toBe('Unknown Artist');
    w.unmount();
  });

  it('issues no request at all for an empty album name', async () => {
    const fetchFn = stubFetch();
    const w = mountPage(makeRouter(), '');
    await flushPromises();
    expect(fetchFn, 'an empty deep link must not hit the API').not.toHaveBeenCalled();
    expect(w.find('.album-page__loading').exists(), 'and must not sit on a skeleton').toBe(false);
    w.unmount();
  });

  it('renders a track-less album body without crashing', async () => {
    // The detail route normally embeds the whole list; a body that omits `tracks`
    // entirely must degrade to an empty list, not to `undefined.reduce`.
    //
    // ⚠ Where the defence actually lives: `normalizeMusicAlbum`'s
    // `Array.isArray(r['tracks']) ? … : []` in client.ts, NOT this page's
    // `album.value?.tracks ?? []` (MusicAlbumPage.vue:88). The normaliser always
    // returns an array, so that `??` is dead by construction — mutating it away
    // leaves this test green, while mutating the normaliser's guard reddens it.
    // Recorded so nobody reads this test as a pin on the page's own fallback.
    const fn = vi.fn(() => Promise.resolve(jsonResponse({
      album: { name: 'OK Computer', artist: 'Radiohead', year: 1997, track_count: 12 },
    })));
    vi.stubGlobal('fetch', fn);
    const w = mountPage(makeRouter());
    await flushPromises();

    expect(w.find('.album-header__title').text(), 'the header really rendered').toBe('OK Computer');
    expect(w.find('.track-play').exists()).toBe(false);
    // The DB count still shows — it is `track_count`, not `tracks.length`.
    expect(w.find('[data-count="tracks"]').text()).toBe('12 tracks');
    w.unmount();
  });

  it('still loads (ambiguously) from a bare deep link with no artist at all', async () => {
    // Backwards compatibility: an existing `/app/music/album/:name` bookmark must
    // not break. It resolves to the server's first match — documented, not fixed
    // here, because only the caller knows which artist was meant.
    const fetchFn = stubSharedTitleFetch();
    const w = mountPage(makeRouter(), 'Greatest Hits');
    await flushPromises();
    expect(fetchFn.calls[0]).toBe('/api/v1/music/album?name=Greatest%20Hits');
    expect(w.find('.album-header__artist').text()).toBe('ABBA');
    w.unmount();
  });
});

/**
 * S-ui-pages-04 — vue-router REUSES this component when only the :name param
 * changes (same route record), so a param-only change never re-mounts and the
 * old one-shot load left the pane permanently showing the abandoned album.
 * The page now watches its name/artist identity and carries a generation guard
 * so a slower earlier response can neither repaint nor error the newer one.
 */
describe('MusicAlbumPage — same-route album change (S-ui-pages-04)', () => {
  function albumPayload(name: string, artist: string) {
    return {
      album: {
        name,
        artist,
        year: 1979,
        track_count: 1,
        tracks: [{ id: `${name}-t1`, metadata: { title: `${name} Track`, duration_secs: 200, track_number: 1 } }],
      },
    };
  }

  it('re-fetches when the same route changes album and a stale success cannot repaint', async () => {
    let releaseStale: (r: Response) => void = () => {};
    const stalePromise = new Promise<Response>((resolve) => { releaseStale = resolve; });
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isAlbumDetail(u, ALBUM_TITLE)) return stalePromise; // parked until released
      if (isAlbumDetail(u, 'The Wall')) return Promise.resolve(jsonResponse(albumPayload('The Wall', 'Pink Floyd')));
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);

    const w = mountPage(makeRouter(), ALBUM_TITLE);
    await flushPromises(); // OK Computer parked in flight — nothing has painted

    await w.setProps({ name: 'The Wall' });
    await flushPromises();
    expect(w.find('.album-header__title').text()).toBe('The Wall');
    expect(w.find('.album-header__artist').text()).toBe('Pink Floyd');

    releaseStale(jsonResponse(albumPayload(ALBUM_TITLE, 'Radiohead')));
    await flushPromises();
    // The stale arrival must not repaint the newer album.
    expect(w.find('.album-header__title').text()).toBe('The Wall');
    expect(w.find('.album-header__artist').text()).toBe('Pink Floyd');
    w.unmount();
  });

  it('a superseded REJECTION never surfaces an error over the newer album', async () => {
    let rejectStale: (e: Error) => void = () => {};
    const stalePromise = new Promise<Response>((_resolve, reject) => { rejectStale = reject; });
    const fn = vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isAlbumDetail(u, ALBUM_TITLE)) return stalePromise;
      if (isAlbumDetail(u, 'The Wall')) return Promise.resolve(jsonResponse(albumPayload('The Wall', 'Pink Floyd')));
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);

    const w = mountPage(makeRouter(), ALBUM_TITLE);
    await flushPromises();

    await w.setProps({ name: 'The Wall' });
    await flushPromises();
    expect(w.find('.album-header__title').text()).toBe('The Wall');

    rejectStale(new Error('album down'));
    await flushPromises();
    expect(w.find('.album-page__error').exists()).toBe(false);
    expect(w.find('.album-header__title').text()).toBe('The Wall');
    w.unmount();
  });
});

/** S-ui-pages-18: a 401 carrying a registered wire code — ApiClient rejects with an ApiError. */
function authRejected(): Response {
  return {
    ok: false,
    status: 401,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => ({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
    text: async () => JSON.stringify({ error: 'SQLSTATE[HY000]: auth token rejected', code: 'auth.required' }),
  } as unknown as Response;
}

describe('S-ui-pages-18: wire-error classification', () => {
  it('a 401 renders the classified error with a retry — not the silent stand-in, not the album', async () => {
    vi.stubGlobal('fetch', vi.fn((url: unknown) => {
      const u = typeof url === 'string' ? url : '';
      if (isAlbumDetail(u, 'OK Computer')) return Promise.resolve(authRejected());
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    }));
    const w = mountPage(makeRouter());
    await flushPromises();
    const err = w.find('.album-page__error');
    expect(err.exists()).toBe(true);
    expect(err.text()).toContain(ERROR_MESSAGES.en['auth.required']);
    expect(err.text()).not.toContain('SQLSTATE');
    expect(w.find('[data-testid="album-retry"]').exists()).toBe(true);
    expect(w.find('.album-header__title').exists()).toBe(false);
    w.unmount();
  });
});
