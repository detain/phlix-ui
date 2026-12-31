<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
-->

<script setup lang="ts">
/**
 * MusicTracksPage — full track listing with search, play controls, and pagination.
 *
 * Fetches ONE PAGE of `GET /api/v1/music/tracks?limit&offset` through
 * {@link ApiClient#listTracks} and provides:
 *   - Client-side search/filter over the LOADED page (never the library)
 *   - Play All / Play button per track
 *   - Offset paging via the shared {@link MusicPager}
 *
 * S110: this page previously hand-rolled both the request (raw `client.get`, with
 * its own duplicate track normaliser) and a bare prev/next pager, which left the
 * repo with two pager idioms and no way to random-access the 293 pages of the
 * production library. Both now go through the shared client + pager.
 *
 * Playback is driven by the shared {@link useMusicPlayer} composable.
 */
import { ref, computed, inject, onMounted, onUnmounted, onBeforeUnmount } from 'vue';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase, useMediaDirectBase } from '../composables/useApiBase';
import { useMusicPlayer } from '../composables/useMusicPlayer';
import { ApiClient, MUSIC_PAGE_SIZE } from '../api/client';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import Button from '../components/ui/Button.vue';
import Icon from '../components/Icon.vue';
import MusicPager from '../components/MusicPager.vue';
import type { MusicTrack } from '../types/music';

// --- state ---
const tracks = ref<MusicTrack[]>([]);
const loading = ref(false);
/** Set when ONE page failed; the rows and pager it did not touch stay on screen. */
const error = ref<string | null>(null);
const searchQuery = ref('');
const limit = ref(MUSIC_PAGE_SIZE);
const offset = ref(0);
const total = ref(0);

const { t } = useMessages();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = useMediaApiBase();
const directBase = useMediaDirectBase();

// --- audio playback (signed stream_url + client-side crossfade/gapless) ---
const player = useMusicPlayer({
  apiBase: () => apiBase.value,
  streamBase: () => directBase.value || apiBase.value,
});
onUnmounted(() => player.dispose());

const playingTrackId = computed(() =>
  player.playing.value ? player.currentTrack.value?.id ?? null : null,
);

/** A fresh client bound to the current media API base. */
function getClient(): ApiClient {
  return new ApiClient({ baseUrl: apiBase.value });
}

onMounted(async () => {
  await loadTracks(0);
});

/**
 * pages-016 — the generation guard of the SeasonPage / S-ui-pages-01 idiom. This
 * page's route (`/app/music/tracks`) carries NO params, so there is no in-route
 * param change to re-load on here; what the finding's superseded-load race
 * materialises as on this page is PAGER supersession: two `goToOffset` commits in
 * one tick both pass the `next === offset.value` no-op check (the ref only moves
 * when a response writes it), and without a sequence check whichever response
 * happened to ARRIVE last — not the page the user asked for last — owned the table.
 *
 * **Shared PAGE-failure policy — identical in all four music listings** (canonical
 * note: `MusicLibraryPage.loadArtists`): a failed page keeps the rows, the `total` and
 * the `offset` and sets `error`. Discarding them zeroed `total`, which removed the
 * pager, so a blip on page 7 of 293 left an empty table, no pager and a false "No
 * tracks" with no way back — a dead end new with S110's pager.
 *
 * FIRST-load failure is NOT uniform across the four pages (three shapes, all
 * deliberate — see the canonical note). This page takes the same shape as
 * `MusicLibraryPage`: the banner, with a blank listing area and no empty state.
 */
let loadGen = 0;

/**
 * Load one page. `nextOffset` is passed in rather than read off the ref so a failed
 * page cannot leave the pager pointing at rows that were never rendered. A response
 * whose generation was superseded is discarded (success AND failure), so the final
 * paint is always the last committed page regardless of resolution order.
 */
async function loadTracks(nextOffset: number): Promise<void> {
  const gen = ++loadGen;
  loading.value = true;
  error.value = null;
  try {
    const page = await getClient().listTracks({ limit: MUSIC_PAGE_SIZE, offset: nextOffset });
    if (gen !== loadGen) return; // superseded — the newer page owns the table
    tracks.value = page.tracks;
    total.value = page.total;
    limit.value = page.limit;
    offset.value = page.offset;
  } catch (e) {
    if (gen !== loadGen) return; // a stale failure must not banner a newer page
    error.value = wireErrorLine(e, t('music.pageLoadFailed'), config?.locale);
  } finally {
    if (gen === loadGen) loading.value = false;
  }
}

onBeforeUnmount(() => {
  loadGen += 1; // nothing in flight may paint into an unmounted shell
});

// --- search/filter ---
// ⚠ This filters the LOADED PAGE, not the library — 100 of 29,245 rows. Library-wide
// search is `/app/search`, not this box. The count line below says so IN THOSE WORDS
// while a query is active ("N tracks on this page"): it used to render "N tracks",
// which is the same phrasing as the library total and therefore claimed the page-local
// match count was the whole answer.
const filteredTracks = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return tracks.value;
  return tracks.value.filter((t) => t.title.toLowerCase().includes(q));
});

/**
 * The DB total when browsing; the PAGE-LOCAL match count while searching — and the
 * searching branch says "on this page" rather than reusing the library-total wording,
 * so a 12-match page of a library holding hundreds of matches cannot read as "12
 * tracks" full stop.
 */
const countLabel = computed(() => {
  if (searchQuery.value.trim() !== '') {
    return t('music.tracksOnPage', {
      count: filteredTracks.value.length,
      total: filteredTracks.value.length.toLocaleString(),
    });
  }
  return t('music.tracksTotal', { count: total.value, total: total.value.toLocaleString() });
});

// --- playback ---
function playTrack(track: MusicTrack): void {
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

function playAll(): void {
  if (tracks.value.length === 0) return;
  player.loadTracks(tracks.value);
  void player.play(tracks.value[0]);
}

// --- pagination (shared MusicPager: first/prev/jump/next/last) ---
async function goToOffset(next: number): Promise<void> {
  if (next === offset.value) return;
  await loadTracks(next);
}

// --- formatting ---
function formatDuration(secs: number): string {
  if (!isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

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
</script>

<template>
  <div class="tracks-page">
    <!-- Header -->
    <header class="tracks-page__head">
      <h1 class="tracks-page__title">{{ t('music.allTracks') }}</h1>
      <div class="tracks-page__controls">
        <div class="search-box">
          <Icon name="search" class="search-box__icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-box__input"
            :placeholder="t('music.searchTracks')"
            :aria-label="t('music.searchTracksAria')"
          >
        </div>
        <button
          type="button"
          class="btn btn--primary"
          :disabled="filteredTracks.length === 0"
          @click="playAll"
        >
          <Icon name="play" class="btn__icon" />
          {{ t('music.playAll') }}
        </button>
      </div>
    </header>

    <!-- Track count: the DB total while browsing; while searching, the match count
         explicitly qualified as page-local ("N tracks on this page") -->
    <p class="tracks-page__count" data-count="tracks" role="status" aria-live="polite">
      {{ countLabel }}
      <span v-if="searchQuery"> ({{ t('music.matching', { query: searchQuery }) }})</span>
    </p>

    <!-- A failed page keeps its rows and its pager, so this is a banner above the
         table rather than a replacement for it. It only takes over the listing area
         when there is nothing left to show, so a failure never reads as "No tracks". -->
    <div v-if="error" class="tracks-page__error" role="alert">
      <Icon name="alert-circle" class="tracks-page__error-icon" />
      <p class="tracks-page__error-text">{{ error }}</p>
      <!-- ui__webux CU-110 (mirrors the album page's m21 cure): the banner used
           to be a dead end. Retry re-runs loadTracks() at the failed page's
           offset (the loader resets error itself). -->
      <Button variant="outline" size="sm" data-testid="tracks-retry" @click="loadTracks(offset)">
        {{ t('common.retry') }}
      </Button>
    </div>

    <!-- The pager's `aria-controls` IDREF is on THIS always-rendered wrapper, not on
         the table inside the v-if chain, so it never dangles mid-load. -->
    <div id="music-tracks-table">
      <!-- Loading skeleton -->
      <div v-if="loading && tracks.length === 0" class="tracks-page__loading" role="status" aria-busy="true">
        <div v-for="n in 8" :key="n" class="track-skel">
          <div class="track-skel__num" />
          <div class="track-skel__title" />
          <div class="track-skel__artist" />
          <div class="track-skel__album" />
          <div class="track-skel__duration" />
        </div>
      </div>

      <!-- Empty state -->
      <div
        v-else-if="filteredTracks.length === 0 && !error"
        class="tracks-page__empty"
        role="status"
      >
        <Icon name="music" class="tracks-page__empty-icon" />
        <p class="tracks-page__empty-text">
          {{ searchQuery ? t('music.noTracksMatch') : t('music.noTracks') }}
        </p>
      </div>

      <!-- Track table -->
      <div v-else class="track-table" role="table" :aria-label="t('music.musicTracksAria')">
        <div class="track-table__header" role="row">
          <span class="col-num" role="columnheader">#</span>
          <span class="col-title" role="columnheader">{{ t('music.titleColumn') }}</span>
          <span class="col-artist" role="columnheader">{{ t('music.artist') }}</span>
          <span class="col-album" role="columnheader">{{ t('music.album') }}</span>
          <span class="col-duration" role="columnheader">{{ t('music.duration') }}</span>
          <span class="col-play" role="columnheader"><span class="sr-only">Play</span></span>
        </div>

        <div
          v-for="track in filteredTracks"
          :key="track.id"
          class="track-row"
          :class="{ 'is-playing': playingTrackId === track.id }"
          role="row"
        >
          <span class="col-num track-row__num">
            <template v-if="playingTrackId !== track.id && track.trackNumber !== null">
              {{ track.trackNumber }}
            </template>
            <template v-else-if="playingTrackId === track.id">
              <Icon name="pause" class="track-row__playing-icon" />
            </template>
          </span>

          <span class="col-title track-row__title">{{ track.title }}</span>

          <span class="col-artist track-row__artist">—</span>
          <span class="col-album track-row__album">—</span>

          <span class="col-duration track-row__duration">{{ formatDuration(track.durationSecs) }}</span>

          <button
            type="button"
            class="col-play track-row__play"
            :aria-label="playingTrackId === track.id ? t('music.pause') : t('music.play')"
            @click="playTrack(track)"
          >
            <Icon :name="playingTrackId === track.id ? 'pause' : 'play'" class="track-row__play-icon" />
          </button>
        </div>
      </div>
    </div>

    <!-- Pagination: the shared pager, so 29,245 tracks are random-accessible -->
    <MusicPager
      :offset="offset"
      :limit="limit"
      :total="total"
      :disabled="loading"
      :label="t('music.tracks')"
      controls="music-tracks-table"
      @go="goToOffset"
    />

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
.tracks-page {
  padding: var(--space-6, 24px) var(--space-4, 16px) var(--space-16, 64px);
  max-width: 1200px;
  margin: 0 auto;
}

.tracks-page__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4, 16px);
  margin-bottom: var(--space-4, 16px);
}

.tracks-page__title {
  font-family: var(--font-display, inherit);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-2xl, 1.5rem);
  color: var(--text, #e4e4e7);
  margin: 0;
}

.tracks-page__controls {
  display: flex;
  align-items: center;
  gap: var(--space-3, 12px);
}

.tracks-page__count {
  font-size: var(--text-sm, 0.875rem);
  color: var(--text-muted);
  margin: 0 0 var(--space-4, 16px);
}

/* Search box */
.search-box {
  position: relative;
  display: flex;
  align-items: center;
}
.search-box__icon {
  position: absolute;
  left: var(--space-3, 12px);
  width: 16px;
  height: 16px;
  color: var(--text-muted);
  pointer-events: none;
}
.search-box__input {
  padding: var(--space-2, 8px) var(--space-3, 12px) var(--space-2, 8px) 36px;
  border-radius: var(--radius-md, 8px);
  background: var(--surface-2, #27272a);
  border: 1px solid var(--border, #3f3f46);
  color: var(--text, #e4e4e7);
  font-size: var(--text-sm, 0.875rem);
  width: 220px;
  transition: border-color var(--dur-fast, 0.18s) var(--ease-out, ease-out), box-shadow var(--dur-base, 0.2s) var(--ease-out, ease-out);
}
.search-box__input::placeholder {
  color: var(--text-muted);
}
/* pages-043 — the focused search box now rides the estate input ring recipe
   (shared `ui/Input.vue`: outline off, accent ring on the border, 3px soft halo)
   instead of a border-colour-only change, which was near-invisible on this
   surface and broke focus-consistency with every other field in the estate. */
.search-box__input:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft, rgba(245, 165, 36, 0.14));
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2, 8px);
  padding: var(--space-2, 8px) var(--space-4, 16px);
  border-radius: var(--radius-md, 8px);
  font-size: var(--text-sm, 0.875rem);
  font-weight: var(--fw-medium, 500);
  cursor: pointer;
  transition: background var(--dur-fast, 0.18s);
  border: 1px solid transparent;
}
.btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.btn--primary {
  background: var(--accent);
  color: var(--accent-contrast);
}
.btn--primary:hover:not(:disabled) {
  background: var(--accent-hover, #e09000);
}
.btn__icon {
  width: 14px;
  height: 14px;
}

/* Track table */
.track-table {
  display: grid;
  grid-template-columns: 40px 1fr 150px 150px 60px 40px;
  gap: 0;
  border-radius: var(--radius-lg, 12px);
  overflow: hidden;
  background: var(--surface-2, #27272a);
  border: 1px solid var(--border, #3f3f46);
}

.track-table__header {
  display: contents;
}
.track-table__header > span {
  padding: var(--space-3, 12px) var(--space-3, 12px);
  font-size: var(--text-xs, 0.75rem);
  font-weight: var(--fw-semibold, 600);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: var(--surface-3, #3f3f46);
  border-bottom: 1px solid var(--border, #3f3f46);
}

.track-row {
  display: contents;
}
.track-row > span,
.track-row > button {
  padding: var(--space-2, 8px) var(--space-3, 12px);
  display: flex;
  align-items: center;
  font-size: var(--text-sm, 0.875rem);
  color: var(--text, #e4e4e7);
  border-bottom: 1px solid var(--border, #3f3f46);
}
.track-row:last-child > span,
.track-row:last-child > button {
  border-bottom: none;
}
/* S-pages-040 (ui-pages-062): the row highlight was hover-only, so on
   touch/remote hosts focusing a track's play button gave no row-level
   position cue. :focus-within arms join the SAME declaration block —
   one background token, divergence impossible. */
.track-row:hover > span,
.track-row:hover > button,
.track-row:focus-within > span,
.track-row:focus-within > button {
  background: var(--surface-3, #3f3f46);
}
.track-row.is-playing > span,
.track-row.is-playing > button {
  background: var(--surface-3, #3f3f46);
}
.track-row.is-playing .track-row__title {
  color: var(--accent);
}

.track-row__num {
  justify-content: center;
  color: var(--text-muted);
  font-size: var(--text-xs, 0.75rem);
}
.track-row__playing-icon {
  width: 14px;
  height: 14px;
  color: var(--accent);
  animation: pulse 1s ease-in-out infinite;
}
/* S-pages-040 (ui-pages-054): 10-foot marker legibility. The base 14px icon
   is a couch-distance nit and its infinite pulse never rests on webviews that
   ignore prefers-reduced-motion (the media-query kill at the end of this file
   cannot be trusted there). Both cures are [data-tv]-scoped — the repo's
   posture seam (the attribute on <html> set by usePreferencesStore, the
   PhotoSlideshowPage/IndexRail component-local precedent; the Menu.test.ts
   prohibition is ring-only) — so pointer hosts stay byte-identical. The size
   DERIVES from the touch tier rather than forking a literal: half of
   --control-h (3.25rem under [data-tv] in tv.css) lands on 26px, the same
   spatially-acquirable knob tier tv.css files as --thumb-size, with the
   tier literal mirrored as the token-less fallback (Slider design-061
   var-read idiom). The pulse stops after a finite N cycles. */
[data-tv] .track-row__playing-icon {
  width: calc(var(--control-h, 3.25rem) / 2);
  height: calc(var(--control-h, 3.25rem) / 2);
  animation-iteration-count: 8;
}
.track-row__title {
  font-weight: var(--fw-medium, 500);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.track-row__artist,
.track-row__album {
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.track-row__duration {
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs, 0.75rem);
  color: var(--text-muted);
  justify-content: flex-end;
}
.track-row__play {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full, 999px);
  background: var(--accent);
  color: var(--accent-contrast);
  cursor: pointer;
  transition: transform var(--dur-fast, 0.18s) var(--ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1));
  border: none;
  padding: 0;
  justify-self: center;
}
.track-row__play:hover {
  transform: scale(1.1);
}
.track-row__play:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.track-row__play-icon {
  width: 12px;
  height: 12px;
}

/* Loading skeleton */
.tracks-page__loading {
  display: flex;
  flex-direction: column;
  gap: 1px;
  border-radius: var(--radius-lg, 12px);
  overflow: hidden;
  background: var(--surface-2, #27272a);
  border: 1px solid var(--border, #3f3f46);
}
.track-skel {
  display: grid;
  grid-template-columns: 40px 1fr 150px 150px 60px 40px;
  gap: 0;
  padding: var(--space-2, 8px) var(--space-3, 12px);
  background: var(--surface-2, #27272a);
}
.track-skel__num,
.track-skel__title,
.track-skel__artist,
.track-skel__album,
.track-skel__duration {
  height: 1em;
  border-radius: var(--radius-sm, 6px);
  background: linear-gradient(90deg, var(--surface-2, #27272a) 25%, var(--surface-3, #3f3f46) 37%, var(--surface-2, #27272a) 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}

/* Page-load error banner — sits ABOVE the table, which keeps its rows */
.tracks-page__error {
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
.tracks-page__error-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.tracks-page__error-text {
  margin: 0;
}

/* Empty state */
.tracks-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-16, 64px) var(--space-4, 16px);
  color: var(--text-muted);
  text-align: center;
  background: var(--surface-2, #27272a);
  border: 1px solid var(--border, #3f3f46);
  border-radius: var(--radius-lg, 12px);
}
.tracks-page__empty-icon {
  width: 40px;
  height: 40px;
  opacity: 0.5;
  margin-bottom: var(--space-2, 8px);
}
.tracks-page__empty-text {
  font-size: var(--text-sm, 0.875rem);
  margin: 0;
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
  padding: var(--space-3, 12px) var(--space-4, 16px);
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
  color: var(--text-muted);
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
  background: var(--accent);
  color: var(--accent-contrast);
  border-color: transparent;
}
.music-bar__btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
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
  accent-color: var(--accent);
}
.music-bar__time {
  font-size: var(--text-xs, 0.75rem);
  color: var(--text-muted);
  font-family: var(--font-mono, monospace);
  min-width: 3ch;
  text-align: center;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
@media (prefers-reduced-motion: reduce) {
  .search-box__input {
    transition: none;
  }
  .track-skel__num,
  .track-skel__title,
  .track-skel__artist,
  .track-skel__album,
  .track-skel__duration {
    animation: none;
  }
  .track-row__playing-icon {
    animation: none;
  }
}
</style>
