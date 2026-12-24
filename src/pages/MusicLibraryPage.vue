<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * MusicLibraryPage — browse music library: artists → albums → tracks.
 *
 * The three-panel drill-down (artist grid → album list → track list) loads real
 * data from the server music API via {@link ApiClient}:
 *   - artists  → `GET /api/v1/music/artists?limit&offset`
 *   - albums   → `GET /api/v1/music/albums?artist&limit&offset` (SERVER-side filter)
 *   - tracks   → embedded in the album row, else/also `GET /api/v1/music/albums/{title}?artist=`
 *
 * **Paging (S110) is not cosmetic — it is the only way to see the library.** The
 * music endpoints serve bounded pages (`?limit=` clamped to `MUSIC_PAGE_SIZE`) and
 * return the TRUE `total`. This page previously fired one unparameterised
 * `listArtists()` and rendered a bare `v-for`, so on a 2,197-artist library the
 * user reached exactly 100 artists with nothing on screen suggesting the other
 * 2,097 existed. Both listings are now offset-paged with a {@link MusicPager} and
 * both show the server's `total`.
 *
 * The album drill-down asks the SERVER to filter by artist. It used to fetch page 1
 * of `/albums` and filter client-side — and because `/albums` is ordered globally
 * by artist then title, page 1 spans only ~23 artists, so 77 of the 100 visible
 * artists drilled down to an EMPTY album list.
 *
 * Playback (crossfade / gapless via {@link useMusicPlayer}) is wired here: the
 * track objects from the server carry a signed `stream_url` (UI-3.6 / X8), which
 * the player consumes for an `<audio src>`. Crossfade + gapless are entirely
 * client-side (dual `<audio>` volume-fade + next-track preload) driven by the
 * usePreferencesStore settings. See performance_worklog_ui.md.
 */
import { ref, computed, inject, onMounted, onUnmounted } from 'vue';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase, useMediaDirectBase } from '../composables/useApiBase';
import { useMusicPlayer } from '../composables/useMusicPlayer';
import { ApiClient, MUSIC_PAGE_SIZE } from '../api/client';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import Button from '../components/ui/Button.vue';
import MusicArtistCard from '../components/MusicArtistCard.vue';
import MusicAlbumCard from '../components/MusicAlbumCard.vue';
import MusicTrackList from '../components/MusicTrackList.vue';
import MusicPager from '../components/MusicPager.vue';
import Icon from '../components/Icon.vue';
import type { MusicArtist, MusicAlbum, MusicTrack } from '../types/music';

// --- navigation state ---
type View = 'artists' | 'albums' | 'tracks';
const view = ref<View>('artists');
const selectedArtist = ref<MusicArtist | null>(null);
const selectedAlbum = ref<MusicAlbum | null>(null);
/**
 * Navigation generation, bumped by {@link setView} on every view change. Every async
 * body captures it before it awaits and re-checks it before it writes, so a request
 * the user navigated away from settles into the void instead of writing state that
 * belongs to a view nobody is looking at any more.
 *
 * The synchronous clears in `setView` cannot achieve this on their own, which is the
 * whole reason this exists: `setView` runs at click time, while a rejected request's
 * `catch` and a slow response's `then` run LATER. Two concrete stale writes it closes:
 *   - an abandoned album page re-arming the `role="alert"` banner over the healthy
 *     artists grid the user had already gone back to (observed: the banner was cleared
 *     by `setView`, then set again by the `catch` a moment later), and
 *   - a late `getAlbum` resolve repopulating {@link tracks} for an album the user has
 *     already left.
 * Deliberately a plain `let`, not a `ref`: nothing renders it and it must never
 * trigger a re-render. Like every `<script setup>` local it is per component instance.
 */
let navGen = 0;

/** True while `gen` is still the navigation the user is looking at. */
function isCurrent(gen: number): boolean {
  return gen === navGen;
}

// --- library data (loaded from the server music API) ---
const artists = ref<MusicArtist[]>([]);
const albums = ref<MusicAlbum[]>([]);
const tracks = ref<MusicTrack[]>([]);
const loading = ref(false);
/**
 * Set when ONE page failed to load. Only one view is ever active, so a single ref
 * serves both listings — which is precisely why it must be dropped when the view
 * changes: the banner is a `role="alert"`, so leaving a failed-ALBUM-page message up
 * on the healthy artists grid asserts a failure where nothing failed, and an
 * assertive live region contradicting the screen is worse than no message at all.
 *
 * THREE points, not two, are what make "the banner always belongs to the view on
 * screen" hold. It is cleared
 *   - at the top of every load (`loadArtists`/`loadAlbums`), and
 *   - on every view change, because every navigator goes through {@link setView}
 *     (not redundant with the first: `goToArtists()` deliberately does NOT re-fetch,
 *     since it keeps the artist page the user came from, so without this nothing would
 *     clear the banner until the user happened to page the artists grid);
 * and — the point the first two cannot cover —
 *   - it is never WRITTEN by a load the user has already navigated away from: both
 *     `catch`es are generation-guarded ({@link navGen}). The clears are synchronous
 *     and a `catch` runs later, so an album page still in flight when the user clicked
 *     Back used to re-arm the banner AFTER `setView` had cleared it.
 * One deliberate conservatism: leaving a view and returning to it while a load is in
 * flight would also discard that load's error. That is the safe direction — a silent
 * retry beats a false alarm — and it costs nothing today, because re-entering a
 * listing means clicking a card and the skeleton hides every card while a load runs.
 */
const error = ref<string | null>(null);

// --- paging state: one page of artists, one page of the selected artist's albums.
// `total`/`limit` come back from the server (it clamps `limit`), so the pager and
// the header count reflect the DB rather than what this page happens to hold.
const artistTotal = ref(0);
const artistLimit = ref(MUSIC_PAGE_SIZE);
const artistOffset = ref(0);
const albumTotal = ref(0);
const albumLimit = ref(MUSIC_PAGE_SIZE);
const albumOffset = ref(0);

const { t } = useMessages();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = useMediaApiBase();
const directBase = useMediaDirectBase();

// --- audio playback (signed stream_url + client-side crossfade/gapless) ---
const player = useMusicPlayer({
  apiBase: () => apiBase.value,
  // Mirror PlayerPage.streamUrlFor: prefer the direct byte-stream origin, fall
  // back to the media-api base (own-server / unit tests).
  streamBase: () => directBase.value || apiBase.value,
});
onUnmounted(() => player.dispose());

// The now-playing highlight shows a pause icon only while actually playing.
const playingTrackId = computed(() =>
  player.playing.value ? player.currentTrack.value?.id ?? null : null,
);

/** A fresh client bound to the current media API base (mirrors sibling pages). */
function getClient(): ApiClient {
  return new ApiClient({ baseUrl: apiBase.value });
}

/**
 * Load one page of artists. `offset` is passed explicitly (never derived inside)
 * so a failed page cannot leave the pager pointing at rows that were never shown.
 *
 * **PAGE-failure policy — identical in all four music listings** (`loadAlbums`,
 * `MusicArtistsPage`, `MusicArtistPage`, `MusicTracksPage`): on failure keep the
 * rows, the `total` AND the `offset`, and set the error ref. Discarding them — which
 * this page used to do — zeroed `total`, which removed the pager, so an I/O blip on
 * page 7 of 22 left an empty grid, no pager, and a false "No artists" with no way
 * back. That dead end was NEW with S110's pager; keeping state means the user stays
 * exactly where they were and can retry or page away.
 *
 * **FIRST-load failure is deliberately NOT uniform** — there is nothing to keep, and
 * each surface owns a different amount of the screen, so the four pages take three
 * shapes (this is the canonical note; the others point here):
 *   - here and `MusicTracksPage`: the banner, with a blank listing area;
 *   - `MusicArtistsPage`: the error INSIDE the listing area and with its own message
 *     (`music.artistsNotFound`) — that page is a whole route, not a panel;
 *   - `MusicArtistPage`: the whole page is replaced, via a SECOND ref (`error` for
 *     the artist itself vs `pageError` for one album page).
 * What every shape does share: the empty state yields to the error, so a failure
 * never reads as "No artists"/"No tracks" — a lie about the library.
 *
 * **An ABANDONED load writes nothing** ({@link navGen}): `gen` is captured before the
 * await and re-checked after it, so if the view changed in the meantime this request
 * drops both its page and its error on the floor — and now its `finally` too: the
 * `loading` clear is generation-gated like every other write (phlix-ui-pages-035).
 * It used to be the one unconditional reset, which meant a superseded album page
 * settling after a newer load had started took the NEWER view's skeleton down while
 * that newer request was still in flight — the pager flickered off mid-load, then the
 * real data landed as a silent second flip. The flag is never stranded by the gate
 * because {@link setView} now takes `loading` down at navigation time: `goToArtists()`
 * does not re-fetch, and it is the sync clear THERE (not one here) that lands the
 * artists grid, while the navGen bump that orphans a load is itself always a
 * navigation. Unconditional was never actually load-count-safe anyway — every starter
 * is gated on `loading` (cards sit behind the skeleton, and {@link MusicPager}
 * hard-returns on `disabled` in JS, not merely via the attribute):
 * ⚠️ S138 — that hard return is a DEPENDENCY OF THIS BLOCK, and it used to be pinned
 * by nothing: deleting `if (props.disabled) return;` from `MusicPager.vue` left the
 * whole suite green, because Vue Test Utils' `trigger()` refuses to dispatch to a
 * disabled element and so could never reach it. It is now pinned by
 * `MusicPager.test.ts` → "disabled — the in-flight gate MusicLibraryPage depends on",
 * which drives the controls with a raw `dispatchEvent`. If that describe is ever
 * weakened, two loads for the SAME `gen` can overlap and the slower response wins the
 * grid — a last-write race instead of the generation guard the rest of this block is.
 * On the artists grid there is in fact no navigator to press mid-load — Back and the
 * breadcrumb render only OFF the artists view — so here the guard is the same rule
 * applied uniformly rather than a reachable bug; on the album list the breadcrumb IS
 * on screen mid-load, which is where the stale banner was observed.
 */
async function loadArtists(offset: number): Promise<void> {
  const gen = navGen;
  loading.value = true;
  error.value = null;
  try {
    const page = await getClient().listArtists({ limit: MUSIC_PAGE_SIZE, offset });
    if (!isCurrent(gen)) return;
    artists.value = page.artists;
    artistTotal.value = page.total;
    artistLimit.value = page.limit;
    artistOffset.value = page.offset;
  } catch (e) {
    if (!isCurrent(gen)) return;
    error.value = wireErrorLine(e, t('music.pageLoadFailed'), config?.locale);
  } finally {
    if (isCurrent(gen)) loading.value = false;
  }
}

/**
 * Load one page of ONE artist's albums, filtered SERVER-side. Three artists on the
 * production library hold more than a full page of albums (142 / 109 / 104), so
 * this listing needs its own pager for those albums to be reachable at all.
 * Same failure policy as `loadArtists` above, and the same abandonment rule — this is
 * the listing where it matters: Back and the breadcrumb are on screen while an album
 * page loads and neither is gated on `loading`, so this request really can outlive the
 * view that asked for it.
 */
async function loadAlbums(artist: MusicArtist, offset: number): Promise<void> {
  const gen = navGen;
  loading.value = true;
  error.value = null;
  try {
    const page = await getClient().listAlbums({
      artist: artist.name,
      limit: MUSIC_PAGE_SIZE,
      offset,
    });
    if (!isCurrent(gen)) return;
    albums.value = page.albums;
    albumTotal.value = page.total;
    albumLimit.value = page.limit;
    albumOffset.value = page.offset;
  } catch (e) {
    if (!isCurrent(gen)) return;
    error.value = wireErrorLine(e, t('music.pageLoadFailed'), config?.locale);
  } finally {
    if (isCurrent(gen)) loading.value = false;
  }
}

/**
 * CU-110: the exit for the shared error banner — re-run the CURRENT view's
 * loader at the offset that failed (each loader clears `error` at entry, so a
 * recovery replaces the banner with its grid). The albums arm needs the still-
 * selected artist; the artists view never had one, so the artists arm is the
 * total fallback. The tracks arm (S-ui-pages-18) re-runs the album-detail
 * completion that failed — keeping the embedded prefix, replacing the banner on
 * success.
 */
function retryCurrentView(): void {
  if (view.value === 'albums' && selectedArtist.value) {
    void loadAlbums(selectedArtist.value, albumOffset.value);
  } else if (view.value === 'tracks' && selectedAlbum.value) {
    void loadAlbumTracks(selectedAlbum.value);
  } else {
    void loadArtists(artistOffset.value);
  }
}

onMounted(async () => {
  await loadArtists(0);
});

const viewTitle = computed(() => {
  if (view.value === 'artists') return t('music.artists');
  if (view.value === 'albums' && selectedArtist.value) return selectedArtist.value.name;
  if (view.value === 'tracks' && selectedAlbum.value) return selectedAlbum.value.title;
  return t('music.title');
});

/** "2,197 artists" / "1 artist" — the DB count, not `artists.length`. */
const artistTotalLabel = computed(() =>
  t('music.artistsTotal', { count: artistTotal.value, total: artistTotal.value.toLocaleString() }),
);

/** "142 albums" for the selected artist — again the server's filtered `total`. */
const albumTotalLabel = computed(() =>
  t('music.albumsTotal', { count: albumTotal.value, total: albumTotal.value.toLocaleString() }),
);

/**
 * The ONLY place `view` is assigned. Changing the view also drops the page-load
 * banner, because {@link error} is one ref shared by both listings and the banner is
 * a `role="alert"`: a failed album page must not still be announcing itself over the
 * artists grid the user navigated back to. Route every navigator through here rather
 * than assigning `view` directly, or that stale-banner bug comes straight back.
 *
 * Clearing here is necessary but NOT sufficient, because it happens at click time: it
 * is the {@link navGen} bump that stops a request already in flight from writing into
 * the view the user just moved to (a banner for an album page nobody is looking at, a
 * track list for an album they left). Both halves are needed — hence both live here,
 * in the one function every navigator goes through.
 *
 * It also owns the `loading` clear (phlix-ui-pages-035): the generation-gated
 * `finally`es refuse to let an abandoned load take a skeleton down, so the sync
 * landing of a refetch-free navigator (`goToArtists`) happens HERE, beside the bump
 * that makes the abandonment real. Loaders started after this call (same tick, same
 * click handler — `selectArtist` and `selectAlbum` both run it) raise `loading` again,
 * so a fresh drill-in still skeletons synchronously and never flashes the empty state.
 */
function setView(next: View): void {
  view.value = next;
  navGen += 1;
  error.value = null;
  loading.value = false;
}

async function selectArtist(artist: MusicArtist): Promise<void> {
  selectedArtist.value = artist;
  selectedAlbum.value = null;
  albums.value = [];
  tracks.value = [];
  albumTotal.value = 0;
  albumOffset.value = 0;
  setView('albums');
  await loadAlbums(artist, 0);
}

/** Pager handler for the artists grid. */
async function goToArtistOffset(offset: number): Promise<void> {
  if (offset === artistOffset.value) return;
  await loadArtists(offset);
}

/** Pager handler for the selected artist's album list. */
async function goToAlbumOffset(offset: number): Promise<void> {
  const artist = selectedArtist.value;
  if (!artist || offset === albumOffset.value) return;
  await loadAlbums(artist, offset);
}

/**
 * S99: 100 tracks max per album on a LIST row, so an embedded list flagged
 * `tracks_truncated` (or absent) must be completed from the album DETAIL route,
 * which is exempt from the cap; `artist` disambiguates a title shared by several
 * artists (2,622 of production's 5,091 album titles are). Note what is NOT used
 * here: the `/tracks` listing, which has no album filter and would return nothing
 * for any album outside its own first page.
 *
 * The generation is captured AFTER the caller's `setView('tracks')`, so this reads
 * the generation this track list belongs to. `goBack()` is one click away while the
 * detail request is in flight, and a resolve landing afterwards would repopulate
 * `tracks` for an album the user has already left. That is not visible on screen
 * today — every entry to the tracks view reassigns `tracks` first, and `loading`
 * keeps the album cards hidden until this settles — so this is state hygiene rather
 * than a fixed rendering bug: it keeps `tracks` meaning "the tracks of the album on
 * screen", full stop.
 *
 * S-ui-pages-18 (phlix-ui-pages-050): the detail catch used to stay SILENT, which
 * let a failed completion leave a truncated prefix rendered as if it were the whole
 * album. The prefix is still kept — better than blanking the view — but the shared
 * banner now carries the classified failure, and {@link retryCurrentView} has a
 * tracks arm that re-runs this completion.
 */
async function loadAlbumTracks(album: MusicAlbum): Promise<void> {
  error.value = null;
  const embedded = album.tracks ?? [];
  tracks.value = embedded;
  if (embedded.length > 0 && album.tracksTruncated !== true) return; // fast path
  const gen = navGen;
  loading.value = true;
  try {
    const full = await getClient().getAlbum(album.title, album.artist ?? selectedArtist.value?.name);
    if (!isCurrent(gen)) return;
    if (full.tracks && full.tracks.length > 0) tracks.value = full.tracks;
  } catch (e) {
    if (!isCurrent(gen)) return;
    error.value = wireErrorLine(e, t('music.pageLoadFailed'), config?.locale);
  } finally {
    if (isCurrent(gen)) loading.value = false;
  }
}

async function selectAlbum(album: MusicAlbum): Promise<void> {
  selectedAlbum.value = album;
  setView('tracks');
  await loadAlbumTracks(album);
}

function playTrack(track: MusicTrack): void {
  // Toggle if the row is already the current, playing track; otherwise load the
  // visible track list as the queue (so next/prev work) and play from `track`.
  if (player.currentTrack.value?.id === track.id && player.playing.value) {
    player.pause();
    return;
  }
  if (player.currentTrack.value?.id === track.id) {
    void player.play();
    return;
  }
  player.loadTracks(tracks.value);
  void player.play(track);
}

/** Format seconds as `m:ss` for the transport bar. */
function formatTime(secs: number): string {
  if (!isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function onSeek(event: Event): void {
  const value = Number((event.target as HTMLInputElement).value);
  player.seek(value);
}

/**
 * Return to the artists grid, dropping the album page state — and the album page's
 * error banner with it (via {@link setView}) — but deliberately KEEPING the artist
 * page (offset/total), so coming back from an artist on page 14 does not dump the
 * user back at page 1. Because this does not re-fetch, `setView` is the only thing
 * that clears the banner on this path.
 */
function goToArtists(): void {
  setView('artists');
  selectedArtist.value = null;
  selectedAlbum.value = null;
  albums.value = [];
  albumTotal.value = 0;
  albumOffset.value = 0;
}

function goBack(): void {
  if (view.value === 'tracks') {
    setView('albums');
    selectedAlbum.value = null;
    tracks.value = [];
  } else if (view.value === 'albums') {
    goToArtists();
  }
}
</script>

<template>
  <div class="music-page">
    <!-- Header -->
    <header class="music-page__head">
      <div class="music-page__breadcrumb">
        <button
          v-if="view !== 'artists'"
          type="button"
          class="music-page__back"
          :aria-label="t('player.back')"
          @click="goBack"
        >
          <Icon name="arrow-left" class="music-page__back-icon" />
        </button>
        <nav v-if="view !== 'artists'" class="music-page__crumb-nav" :aria-label="t('common.breadcrumb')">
          <button type="button" class="music-page__crumb" @click="goToArtists">
            {{ t('music.artists') }}
          </button>
          <Icon name="chevron-right" class="music-page__crumb-sep" />
          <span class="music-page__crumb-current">{{ viewTitle }}</span>
        </nav>
      </div>
      <h1 class="music-page__title">{{ viewTitle }}</h1>
      <!-- The TRUE library size, straight from the endpoint's `total`. Without it
           a 100-row page is indistinguishable from a 100-artist library. -->
      <p v-if="view === 'artists'" class="music-page__count" data-count="artists" role="status">
        {{ artistTotalLabel }}
      </p>
      <p v-else-if="view === 'albums'" class="music-page__count" data-count="albums" role="status">
        {{ albumTotalLabel }}
      </p>
    </header>

    <!-- A failed page keeps its rows and its pager, so this is a BANNER above the
         listing, not a replacement for it: the user is still on the page they were
         on. It only takes over the listing area when there is nothing to show
         (a first-load failure), so a failure never renders as "No artists".
         There is no `view !== 'tracks'` guard here any more: that guard existed only
         to hide a banner that had outlived its view. A set `error` now always belongs
         to the view on screen, and it takes BOTH halves of `setView` to say that —
         it clears `error` on every view change AND bumps the generation, so a load
         that was already in flight cannot re-arm the banner after the fact.
         On the tracks view a failed album-detail completion keeps its embedded
         prefix AND sets this banner (S-ui-pages-18) — the truncation must be
         visible, and `music-retry` re-runs the completion. -->
    <div v-if="error" class="music-page__error" role="alert">
      <Icon name="alert-circle" class="music-page__error-icon" />
      <p class="music-page__error-text">{{ error }}</p>
      <!-- ui__webux CU-110 (mirrors the album page's m21 cure): the banner used
           to be a dead end. Retry re-runs the CURRENT view's loader at the
           failed page's offset (both loaders reset error themselves). -->
      <Button variant="outline" size="sm" data-testid="music-retry" @click="retryCurrentView">
        {{ t('common.retry') }}
      </Button>
    </div>

    <!-- Artists grid. The pager sits OUTSIDE the grid so its `aria-controls` can
         name the grid it drives rather than point at its own ancestor. -->
    <template v-if="view === 'artists'">
      <div id="music-artists-grid" class="music-page__grid">
        <div v-if="loading" class="music-page__loading" role="status" aria-busy="true">
          <div v-for="n in 12" :key="n" class="artist-skel">
            <div class="artist-skel__img" />
            <div class="artist-skel__name" />
            <div class="artist-skel__albums" />
          </div>
        </div>
        <div
          v-else-if="artists.length === 0 && !error"
          class="music-page__empty"
          role="status"
        >
          <Icon name="music" class="music-page__empty-icon" />
          <p class="music-page__empty-text">{{ t('music.noArtists') }}</p>
        </div>
        <template v-else>
          <MusicArtistCard
            v-for="artist in artists"
            :key="artist.id"
            :artist="artist"
            @click="selectArtist"
          />
        </template>
      </div>
      <MusicPager
        data-pager="artists"
        :offset="artistOffset"
        :limit="artistLimit"
        :total="artistTotal"
        :disabled="loading"
        :label="t('music.artists')"
        controls="music-artists-grid"
        @go="goToArtistOffset"
      />
    </template>

    <!-- Albums list -->
    <template v-else-if="view === 'albums'">
      <div id="music-albums-grid" class="music-page__grid">
        <div v-if="loading" class="music-page__loading" role="status" aria-busy="true">
          <div v-for="n in 8" :key="n" class="album-skel">
            <div class="album-skel__cover" />
            <div class="album-skel__title" />
            <div class="album-skel__meta" />
          </div>
        </div>
        <div
          v-else-if="albums.length === 0 && !error"
          class="music-page__empty"
          role="status"
        >
          <Icon name="image" class="music-page__empty-icon" />
          <p class="music-page__empty-text">{{ t('music.noAlbums') }}</p>
        </div>
        <template v-else>
          <MusicAlbumCard
            v-for="album in albums"
            :key="album.id"
            :album="album"
            @click="selectAlbum"
          />
        </template>
      </div>
      <MusicPager
        data-pager="albums"
        :offset="albumOffset"
        :limit="albumLimit"
        :total="albumTotal"
        :disabled="loading"
        :label="t('music.albums')"
        controls="music-albums-grid"
        @go="goToAlbumOffset"
      />
    </template>

    <!-- Tracks list -->
    <div v-else-if="view === 'tracks'">
      <MusicTrackList
        :tracks="tracks"
        :playing-track-id="playingTrackId"
        :loading="loading"
        @play="playTrack"
      />
    </div>

    <!-- Now-playing transport bar -->
    <footer v-if="player.currentTrack.value" class="music-bar" role="region" :aria-label="t('music.nowPlaying')">
      <div class="music-bar__meta">
        <span class="music-bar__title">{{ player.currentTrack.value.title }}</span>
        <span v-if="player.error.value" class="music-bar__error" role="alert">
          {{ t('music.streamError') }}
        </span>
        <span v-else-if="player.loading.value" class="music-bar__status" role="status" aria-live="polite">
          {{ t('music.loading') }}
        </span>
      </div>
      <div class="music-bar__controls">
        <button
          type="button"
          class="music-bar__btn"
          :disabled="!player.hasPrev.value"
          :aria-label="t('music.previous')"
          @click="player.previous()"
        >
          <Icon name="skip-back" class="music-bar__icon" />
        </button>
        <button
          type="button"
          class="music-bar__btn music-bar__btn--primary"
          :aria-label="player.playing.value ? t('music.pause') : t('music.play')"
          @click="player.toggle()"
        >
          <Icon :name="player.playing.value ? 'pause' : 'play'" class="music-bar__icon" />
        </button>
        <button
          type="button"
          class="music-bar__btn"
          :disabled="!player.hasNext.value"
          :aria-label="t('music.next')"
          @click="player.next()"
        >
          <Icon name="skip-forward" class="music-bar__icon" />
        </button>
      </div>
      <div class="music-bar__progress">
        <span class="music-bar__time">{{ formatTime(player.position.value) }}</span>
        <input
          type="range"
          class="music-bar__seek"
          min="0"
          :max="player.duration.value || 0"
          :value="player.position.value"
          :aria-label="t('music.seek')"
          @input="onSeek"
        >
        <span class="music-bar__time">{{ formatTime(player.duration.value) }}</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.music-page {
  padding: var(--space-6, 24px) var(--space-4, 16px) var(--space-16, 64px);
  max-width: 1200px;
  margin: 0 auto;
}
.music-page__head {
  margin-bottom: var(--space-6, 24px);
}
.music-page__breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--space-2, 8px);
  margin-bottom: var(--space-2, 8px);
}
.music-page__back {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md, 8px);
  background: var(--surface-2, #27272a);
  border: 1px solid var(--border, #3f3f46);
  color: var(--text, #e4e4e7);
  cursor: pointer;
  transition: background var(--dur-fast, 0.18s) var(--ease-out, ease);
}
.music-page__back:hover {
  background: var(--surface-3, #3f3f46);
}
.music-page__back:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring, rgba(245, 165, 36, 0.4));
}
.music-page__back-icon {
  width: 16px;
  height: 16px;
}
.music-page__crumb-nav {
  display: flex;
  align-items: center;
  gap: var(--space-1, 4px);
}
.music-page__crumb {
  font-size: var(--text-sm, 0.875rem);
  color: var(--accent, #f5a524);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}
.music-page__crumb:hover {
  text-decoration: underline;
}
.music-page__crumb-sep {
  width: 12px;
  height: 12px;
  color: var(--text-muted, #a1a1aa);
  opacity: 0.5;
}
.music-page__crumb-current {
  font-size: var(--text-sm, 0.875rem);
  color: var(--text-muted, #a1a1aa);
}
.music-page__title {
  font-family: var(--font-display, inherit);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-2xl, 1.5rem);
  letter-spacing: var(--tracking-tight, -0.02em);
  color: var(--text, #e4e4e7);
}
.music-page__count {
  margin-top: var(--space-1, 4px);
  font-size: var(--text-sm, 0.875rem);
  color: var(--text-muted, #a1a1aa);
  font-variant-numeric: tabular-nums;
}

/* Grid */
.music-page__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: var(--space-5, 20px);
}

/* ⚠ GEOMETRY RECORD — `npm run test:visual` is banned in this repo and `ui-ci`'s
   `visual` job must not be dispatched, so this comment is the ONLY record of the
   change and must therefore be true rather than reassuring.
   Moving the pager OUT of `.music-page__grid` (so its `aria-controls` can name the
   grid instead of pointing at its own ancestor) DID change the spacing on the
   artists and albums views:
     - as a grid child: `row-gap` 20px + `.music-pager`'s `margin-top` 24px = 44px
     - as a sibling:    `margin-top` 24px only                              = 24px
   That 20px (~45%) reduction is now DELIBERATE, not accidental. 24px is what the
   other three music pagers (`MusicArtistsPage`, `MusicArtistPage`,
   `MusicTracksPage`) have always used — they were already siblings — so keeping
   24px makes all four consistent instead of leaving this one page bespoke.
   There is deliberately NO page-level `margin-top` override: it would land on the
   same element as `.music-pager`'s (a class passed to a child component's root), so
   the two would not add — they would fight at equal specificity and be resolved by
   stylesheet order. The component owns this margin. */

/* Loading skeletons */
.music-page__loading {
  display: contents;
}
.artist-skel,
.album-skel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3, 12px);
  padding: var(--space-3, 12px);
  border-radius: var(--radius-lg, 12px);
  background: var(--surface-2, #27272a);
  border: 1px solid var(--border, #3f3f46);
}
.artist-skel__img,
.album-skel__cover {
  aspect-ratio: 1;
  border-radius: var(--radius-md, 8px);
  background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.artist-skel__name,
.album-skel__title {
  height: 0.85em;
  width: 75%;
  border-radius: var(--radius-sm, 6px);
  background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.artist-skel__albums,
.album-skel__meta {
  height: 0.7em;
  width: 45%;
  border-radius: var(--radius-sm, 6px);
  background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}

/* Page-load error banner — sits ABOVE the listing, which keeps its rows */
.music-page__error {
  display: flex;
  align-items: center;
  gap: var(--space-2, 8px);
  margin-bottom: var(--space-4, 16px);
  padding: var(--space-3, 12px) var(--space-4, 16px);
  border-radius: var(--radius-md, 8px);
  background: var(--surface-2, #27272a);
  border: 1px solid var(--danger, #f87171);
  color: var(--danger, #f87171);
  font-size: var(--text-sm, 0.875rem);
}
.music-page__error-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.music-page__error-text {
  margin: 0;
}

/* Empty state */
.music-page__empty {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2, 8px);
  padding: var(--space-16, 64px) var(--space-4, 16px);
  color: var(--text-muted, #a1a1aa);
  text-align: center;
}
.music-page__empty-icon {
  width: 40px;
  height: 40px;
  opacity: 0.5;
  margin-bottom: var(--space-2, 8px);
}
.music-page__empty-text {
  font-size: var(--text-sm, 0.875rem);
}

/* Now-playing transport bar */
.music-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: var(--space-4, 16px);
  /* phlix-ui__pages::S-pages-019 (ui-pages-024): this bar was flush to the
     physical bottom edge, so legacy-overscan TV webviews and home-indicator
     strips clipped the transport controls and their focus rings. Same belt
     PhotoSlideshowPage's controls label as such (:735-738): bottom clearance
     = space-4 plus the safe-area strip (token first, env() fallback — the
     repo's binding consumer form, src/tokens/tv.css :root). ONE shorthand:
     no padding-bottom follow-up pair to minifier-collapse (S232). */
  padding: var(--space-3, 12px) var(--space-4, 16px) calc(var(--space-4) + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)));
  background: var(--surface-1, #18181b);
  border-top: 1px solid var(--border, #3f3f46);
}
.music-bar__meta {
  flex: 1 1 0;
  min-width: 0;
}
.music-bar__title {
  display: block;
  font-size: var(--text-sm, 0.875rem);
  color: var(--text, #e4e4e7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.music-bar__error {
  display: block;
  font-size: var(--text-xs, 0.75rem);
  color: var(--danger, #f87171);
}
.music-bar__status {
  display: block;
  font-size: var(--text-xs, 0.75rem);
  color: var(--text-muted, #a1a1aa);
}
.music-bar__controls {
  display: flex;
  align-items: center;
  gap: var(--space-2, 8px);
}
.music-bar__btn {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full, 999px);
  background: var(--surface-2, #27272a);
  border: 1px solid var(--border, #3f3f46);
  color: var(--text, #e4e4e7);
  cursor: pointer;
}
.music-bar__btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.music-bar__btn--primary {
  background: var(--accent, #f5a524);
  color: var(--accent-contrast, #1a1205);
  border-color: transparent;
}
/* S-pages-019: the transport cluster's edge buttons (prev / next) gain the
   horizontal safe-area margin, so a landscape cutout or overscan edge never
   covers them or their focus ring — same belt form as the bar's bottom
   clearance. Logical margins, so RTL mirrors for free. */
.music-bar__controls > .music-bar__btn:first-child {
  margin-inline-start: var(--safe-area-left, env(safe-area-inset-left, 0px));
}
.music-bar__controls > .music-bar__btn:last-child {
  margin-inline-end: var(--safe-area-right, env(safe-area-inset-right, 0px));
}
.music-bar__btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring, rgba(245, 165, 36, 0.4));
}
.music-bar__icon {
  width: 16px;
  height: 16px;
}
.music-bar__progress {
  flex: 2 1 0;
  display: flex;
  align-items: center;
  gap: var(--space-2, 8px);
}
.music-bar__seek {
  flex: 1 1 0;
  min-width: 0;
  accent-color: var(--accent, #f5a524);
}
.music-bar__time {
  font-size: var(--text-xs, 0.75rem);
  color: var(--text-muted, #a1a1aa);
  font-family: var(--font-mono, monospace);
  min-width: 3ch;
  text-align: center;
}

@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
@media (prefers-reduced-motion: reduce) {
  .artist-skel__img,
  .artist-skel__name,
  .artist-skel__albums,
  .album-skel__cover,
  .album-skel__title,
  .album-skel__meta {
    animation: none;
  }
}
</style>
