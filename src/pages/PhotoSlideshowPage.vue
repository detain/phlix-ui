<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
  * @license MIT
-->

<!-- PHLIX-COPY-CARVEOUT (ui-pages-058, phlix-ui__pages::S-pages-042): documented copy carve-out — this page's body copy is raw English until its own catalog-adoption step lands. The roster is pinned in copySweepPins.test.ts; adding this marker to a page not on that roster reddens the suite. Template-literal SENTENCES on carved surfaces still ride catalog param keys. -->

<script setup lang="ts">
/**
 * PhotoSlideshowPage (`/app/photo/slideshow`) — photo slideshow.
 *
 * Auto-advances through photos at a configurable interval.
 * Supports prev/next navigation and pause/play.
 * Gets `?album={id}` and `?library_id=` params from URL.
 *
 * Data: `GET /api/v1/photo/slideshow?library_id=&album_id=&interval=` via photoApi.getSlideshow.
 * Note: `url` (stream_url) is a signed URL that can expire — an image error
 * triggers ONE silent position-keeping re-fetch per URL attempt (latch in
 * `handleImageError`, re-armed by every fresh slide), then the placeholder.
 * S-ui-pages-36: the auto-advance timer is torn down while the tab is hidden
 * (no full-size downloads in a background tab) and re-armed on return;
 * user-driven navigation keeps working while hidden.
 * S-ui-pages-37 / phlix-ui-pages-045: while a slide is up, the NEXT slide's URL
 * is handed to a detached Image (ring of one) so the advance paints from cache;
 * the main <img> is a persistent element (no :key remount) whose fade replays
 * on each load — the cold-fetch white gap between slides closes.
 * S-ui-pages-26 / phlix-ui-pages-023: every icon-only control carries a
 * PERMANENT aria-label (constant 'Previous photo'/'Next photo' — the name no
 * longer blanks with the disabled state, which is exactly when an SR user is
 * locked out and asking; play/pause names its ACTION). `title` stays as the
 * sighted tooltip bonus.
 * S-ui-pages-38 / phlix-ui-pages-060: 10-foot legibility pass — caption at
 * `--text-lg` clamped to two lines (was `--text-sm` on one ellipsized nowrap
 * line), the controls bar clears TV overscan/notch via a `--safe-area-bottom`
 * belt under its bottom padding, and thumbnails get an 88x66 floor gated on
 * the existing `[data-tv]` posture seam (pointer hosts keep 60x45 untouched).
 */
import { inject, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import type { PhlixAppConfig } from '../app/types';
import { wireErrorLine } from '../utils/wireErrors';
import { useMessages } from '../composables/useMessages';

import { useRoute, useRouter } from 'vue-router';
import { useMediaApiBase } from '../composables/useApiBase';
import { useImageSrc } from '../composables/useImageSrc';
import { photoApi } from '../api/photos';
import type { SlideshowItem } from '../types/photo';
import Icon from '../components/Icon.vue';
import Button from '../components/ui/Button.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Spinner from '../components/ui/Spinner.vue';
import { isTypingTarget } from '../components/player/shortcuts';
import { layerFocusDepth } from '../components/ui/useFocusTrap';
import { computeStripWindow, STRIP_WINDOW_RADIUS } from '../components/virtual-grid';

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
// S-pages-042 (ui-pages-058): the no-album EmptyState sentence moves to the
// catalog; the COPY-012 tone leg (stiff "Please access …") rides with it.
const { t } = useMessages();
const apiBase = useMediaApiBase();
/** S241: image URLs in the media payload are ROOT-RELATIVE server paths; resolve
 *  them against the same (possibly relay-proxied) base the payload came from. */
const { imgSrc } = useImageSrc();
const route = useRoute();
const router = useRouter();

const libraryId = computed<string | null>(() => {
    const q = route.query.library_id;
    return typeof q === 'string' && q ? q : null;
});

const albumId = computed<string | null>(() => {
    const q = route.query.album;
    return typeof q === 'string' && q ? q : null;
});

const requestedInterval = computed<number>(() => {
    const q = route.query.interval;
    if (typeof q === 'string') {
        const n = parseInt(q, 10);
        if (!isNaN(n) && n >= 1 && n <= 300) return n;
    }
    return 5; // default 5 seconds
});

// Slideshow state
const slides = ref<SlideshowItem[]>([]);
const loading = ref(false);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const PHOTO_SLIDESHOW_LOAD_ERROR = "Couldn’t load slideshow";
const error = ref<string | null>(null);
const imageError = ref(false);

// Playback state
const currentIndex = ref(0);
const isPlaying = ref(true);
const interval = ref(requestedInterval.value);
let timer: ReturnType<typeof setInterval> | null = null;
/**
 * Signed stream URLs expire mid-show. `urlRefetchAttempted` latches ONE silent
 * re-fetch per URL attempt (a genuinely broken URL must not turn every slide
 * into a refetch storm); the in-flight flag keeps a burst of error events from
 * firing parallel fetches. The latch re-arms on a full reload, on user
 * navigation, on every auto-advance, and when the tab returns to the
 * foreground — one expiry can never poison the rest of the auto-run
 * (S-ui-pages-36 / phlix-ui-pages-026).
 */
let urlRefetchAttempted = false;
let urlRefetchInFlight = false;
/**
 * Generation stamp for loadSlideshow (S-ui-pages-01 / phlix-ui-pages-005):
 * switching library/album in the route fires the watcher while the previous
 * show may still be in flight; without the stamp the slower response would
 * repaint the OLD album's slides (and start its timer) under the NEW route.
 * Repo idiom (RequestsPage `seq`, MusicLibraryPage `navGen`): stamp at entry,
 * apply only while current — writes, error arm and loading flag alike. A
 * same-view URL refetch (refetchSlideshow) does NOT bump: it joins the
 * generation it started in. Unmount bumps so a late arrival writes nothing.
 */
let loadGen = 0;

const currentSlide = computed<SlideshowItem | null>(() => {
    return slides.value[currentIndex.value] ?? null;
});

const hasPrev = computed(() => currentIndex.value > 0);
const hasNext = computed(() => currentIndex.value < slides.value.length - 1);

const progress = computed(() => {
    if (slides.value.length === 0) return 0;
    return ((currentIndex.value + 1) / slides.value.length) * 100;
});

/**
 * S-ui-pages-30 / phlix-ui-pages-007 — the thumbnail strip renders a bounded
 * sliding window, not the whole show. The old plain `v-for="(slide, idx) in
 * slides"` mounted one button+img per photo in the library (server ceiling:
 * 10,000) and Vue re-diffed all of them on every 5-second auto-advance — the
 * render storm this cures on TV/Raspberry-class clients. The window is the
 * shared virtual-grid pure math (`computeStripWindow`, ±STRIP_WINDOW_RADIUS,
 * fixed size, flush at the head/tail); the `slides` array itself stays whole,
 * so position-keeping refetch, prev/next clamping and the counter are
 * untouched. Each entry carries its ABSOLUTE index — aria labels, the active
 * marker and `goToSlide` all keep speaking global slide numbers.
 */
const stripEntries = computed(() => {
    const { startIndex, endIndex } = computeStripWindow({
        index: currentIndex.value,
        itemCount: slides.value.length,
        radius: STRIP_WINDOW_RADIUS,
    });
    const entries: { slide: SlideshowItem; index: number }[] = [];
    for (let i = startIndex; i < endIndex; i++) {
        const slide = slides.value[i];
        if (slide) entries.push({ slide, index: i });
    }
    return entries;
});

async function loadSlideshow(): Promise<void> {
    if (!libraryId.value) {
        // No library in the route: the PREVIOUS album's slides are stale and must
        // not keep auto-advancing (or hold their expiring URLs) behind the
        // empty-state screen. Tear the show down before returning. Bumping the
        // generation first also discards any in-flight fetch for the old show.
        loadGen += 1;
        stopTimer();
        slides.value = [];
        currentIndex.value = 0;
        imageError.value = false;
        error.value = null;
        urlRefetchAttempted = false;
        return;
    }
    const gen = ++loadGen;
    loading.value = true;
    error.value = null;
    imageError.value = false;
    urlRefetchAttempted = false;
    try {
        const response = await photoApi.getSlideshow(apiBase.value, libraryId.value, {
            albumId: albumId.value ?? undefined,
            interval: requestedInterval.value,
        });
        if (gen !== loadGen) return; // superseded — discard the late arrival
        slides.value = response.slideshow;
        interval.value = response.interval;
        currentIndex.value = 0;
        // Start playing if we have slides — but a show that lands while the
        // tab is backgrounded must NOT arm the burner; the visibilitychange
        // handler arms it on return (S-ui-pages-36).
        if (slides.value.length > 0 && !document.hidden) {
            startTimer();
        }
        // S-ui-pages-37: the first slide of a fresh load starts the ring too
        // (warmNextSlide self-guards on hidden / single-photo shows).
        warmNextSlide();
    } catch (e) {
        if (gen !== loadGen) return; // a newer load owns the UI now — don't surface a stale error
        error.value = wireErrorLine(e, PHOTO_SLIDESHOW_LOAD_ERROR, config?.locale);
        slides.value = [];
    } finally {
        if (gen === loadGen) loading.value = false;
    }
}

/**
 * Refresh the signed slide URLs in place (M8): keep the viewer's position by
 * re-joining on the current slide's id, falling back to the closest index when
 * the refreshed set changed shape. Any failure degrades to the placeholder
 * path — this call never loops (the latch in `handleImageError` owns that).
 */
async function refetchSlideshow(): Promise<void> {
    if (!libraryId.value) return;
    urlRefetchInFlight = true;
    const gen = loadGen; // same-view refresh: joins the current generation, never bumps
    try {
        const anchorId = currentSlide.value?.id ?? null;
        const keptIndex = currentIndex.value;
        const response = await photoApi.getSlideshow(apiBase.value, libraryId.value, {
            albumId: albumId.value ?? undefined,
            interval: requestedInterval.value,
        });
        if (gen !== loadGen) return; // a real reload took over mid-flight — discard
        slides.value = response.slideshow;
        interval.value = response.interval;
        const idx = anchorId === null ? -1 : slides.value.findIndex((s) => s.id === anchorId);
        currentIndex.value = idx >= 0 ? idx : Math.min(keptIndex, Math.max(0, slides.value.length - 1));
        imageError.value = false;
        // Same rule as loadSlideshow: a refresh that lands in a backgrounded
        // tab leaves the show parked; the visibility handler re-arms it (S-ui-pages-36).
        if (!document.hidden) startTimer();
        warmNextSlide(); // S-ui-pages-37: refreshed URLs deserve a warm successor too
    } catch {
        if (gen === loadGen) imageError.value = true; // stale failure must not poison the current show
    } finally {
        urlRefetchInFlight = false;
    }
}

function startTimer(): void {
    stopTimer();
    if (slides.value.length <= 1) return;
    timer = setInterval(() => {
        if (isPlaying.value) {
            advance();
        }
    }, interval.value * 1000);
}

function stopTimer(): void {
    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }
}

/**
 * S-ui-pages-37 / phlix-ui-pages-045 — the next-slide warm ring (ring of one).
 *
 * Advancing used to start a FULL-SIZE fetch at transition time: the slide
 * painted after a cold round trip (the visible white gap). Every site that
 * settles a slide on screen hands the successor's resolved URL to a detached
 * Image, so by the time the interval (or a click) fires, the bitmap is a cache
 * hit. The `(i + 1) % length` successor matches `advance()`'s wrap — the tail
 * warms slide 0. Guards: a backgrounded tab warms NOTHING (same posture as
 * S-ui-pages-36: no full-size downloads behind the user's back) and a
 * single-photo show has no successor. Re-warming a neighbour the ring already
 * holds (tab-return double-fire) is skipped outright; walking back to a slide
 * the ring warmed earlier re-assigns and degrades to a browser cache hit.
 *
 * The ref is retained (`warmRing`) so the browser cannot treat the in-flight
 * load as garbage mid-fetch, and the single held object is deliberately never
 * cleared on onload — the next assignment replaces it, and unmount drops it to
 * collectible (a finished late load only leaves a warm cache entry, which is
 * harmless). Failure is silent by design: warming is an optimisation, the live
 * <img> owns the error/refetch path (handleImageError).
 */
let warmRing: HTMLImageElement | null = null;

function warmNextSlide(): void {
    if (document.hidden || slides.value.length <= 1) return;
    const next = slides.value[(currentIndex.value + 1) % slides.value.length];
    if (!next?.url) return;
    const nextSrc = imgSrc(next.url);
    if (warmRing && warmRing.src === nextSrc) return; // already the held successor
    warmRing = new Image();
    warmRing.src = nextSrc;
}

function advance(): void {
    if (slides.value.length === 0) return;
    currentIndex.value = (currentIndex.value + 1) % slides.value.length;
    imageError.value = false;
    // S-ui-pages-36 / phlix-ui-pages-026: every fresh slide is a fresh URL
    // attempt — re-arm the refetch latch so one expiry cannot poison the rest
    // of the auto-run (previously only reload/user-nav re-armed it).
    urlRefetchAttempted = false;
    warmNextSlide(); // S-ui-pages-37: the successor of the slide now on screen
}

function goPrev(): void {
    if (hasPrev.value) {
        currentIndex.value--;
        imageError.value = false;
        urlRefetchAttempted = false;
        warmNextSlide(); // S-ui-pages-37: manual nav re-targets the ring too
    }
}

function goNext(): void {
    if (hasNext.value) {
        currentIndex.value++;
        imageError.value = false;
        urlRefetchAttempted = false;
        warmNextSlide(); // S-ui-pages-37
    }
}

/** Jump to a thumbnail-selected slide (user navigation re-arms the refetch latch). */
function goToSlide(index: number): void {
    if (index < 0 || index >= slides.value.length) return;
    currentIndex.value = index;
    imageError.value = false;
    urlRefetchAttempted = false;
    warmNextSlide(); // S-ui-pages-37
}

function togglePlay(): void {
    isPlaying.value = !isPlaying.value;
}

function exit(): void {
    if (albumId.value) {
        router.push({
            path: `/app/photo/album/${albumId.value}`,
            query: libraryId.value ? { library_id: libraryId.value } : {},
        });
    } else {
        router.push({
            path: '/app/photo/albums',
            query: libraryId.value ? { library_id: libraryId.value } : {},
        });
    }
}

function handleImageError(): void {
    // A failed image is usually an expired signed URL, not a dead photo: refresh
    // the show ONCE (silently, position-keeping) before falling back to the
    // placeholder. The latch re-arms on a full reload, user navigation, every
    // auto-advance, and on return from a hidden tab.
    if (!urlRefetchAttempted && !urlRefetchInFlight && libraryId.value) {
        urlRefetchAttempted = true;
        void refetchSlideshow();
        return;
    }
    imageError.value = true;
}

/**
 * S-ui-pages-37 / phlix-ui-pages-045 — persistent main <img>, replayed fade.
 *
 * The main image element no longer carries `:key="currentSlide.id"`, so a
 * slide change swaps `src` on the SAME node instead of destroying and
 * remounting one. That keeps the previous bitmap painting while the successor
 * arrives (a src swap on a loaded <img> never blanks the element until the new
 * frame is there — the remount's black flash is gone) — and with the warm ring
 * above, the swap resolves from cache almost instantly. The cost: the CSS
 * `fade-in` animation, which ran once per ELEMENT lifetime, would now never
 * replay. It therefore rides the load event and is re-triggered by cycling a
 * dedicated class; the getBoundingClientRect read forces a style flush between
 * the remove and the add — without that read the browser coalesces the two
 * class mutations and the animation never restarts.
 */
const mainImage = ref<HTMLImageElement | null>(null);

function replaySlideFade(): void {
    const el = mainImage.value;
    if (!el) return;
    el.classList.remove('slide-fade');
    el.getBoundingClientRect(); // style flush: make the removal visible before re-adding
    el.classList.add('slide-fade');
}

/**
 * S-ui-pages-36 / phlix-ui-pages-026 — backgrounded-tab discipline, same house
 * shape as admin TasksPage/MetricsPage: hidden tears the interval down (the
 * auto-run was pulling FULL-SIZE photos with nobody watching); visible re-arms
 * it and gives the current slide a fresh refetch chance — the typical case
 * after a long hide is exactly one expired signed URL on screen, and recovery
 * used to need a keypress. startTimer's own guards keep a user-paused or
 * single-slide show parked across the return.
 */
function handleVisibilityChange(): void {
    if (document.hidden) {
        stopTimer();
        return;
    }
    urlRefetchAttempted = false;
    imageError.value = false;
    startTimer();
    warmNextSlide(); // S-ui-pages-37: the tab is visible again — the ring may run
}

/**
 * Fourth-guard mirror of shortcuts.ts's `isButtonTarget` (handleShortcut, Space
 * case): Space/Enter already activate a focused button or link, so a global
 * handler must not also claim the key. Kept local (with the same shape and
 * name) so this page stays the only slideshow file touched.
 */
function isButtonTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    return tag === 'button' || tag === 'a' || el.getAttribute?.('role') === 'button';
}

// Keyboard shortcuts — guarded on the house pattern from
// components/player/shortcuts.ts (useKeyboardShortcuts): modifier chords belong
// to the browser/OS, keys typed into a field belong to that field, keys
// pressed while ANY focus layer is open (Command Palette, a Modal…) belong to
// the layer on top, Space on a button/link belongs to THAT control, and a key
// the spatial engine already consumed upstream (it preventDefaults a
// successful D-pad move on its document listener, strictly ahead of this
// window one) belongs to that move.
// Without these, ' '/Esc leaked through the palette and Esc closed the
// overlay AND exited the slideshow in one keystroke; without the button
// guard, preventDefault on Space also killed the thumbnail strip's native
// keyup activation of its <button> thumbnails.
function handleKeydown(e: KeyboardEvent): void {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (layerFocusDepth() > 0) return;
    // phlix-ui-pages-030: a consumed event belongs to whoever consumed it —
    // acting here too would make one D-pad press step the slide as well.
    if (e.defaultPrevented) return;
    switch (e.key) {
        case 'ArrowLeft':
            goPrev();
            break;
        case 'ArrowRight':
            goNext();
            break;
        case ' ':
            // The global play/pause is for bare focus only — a focused control
            // (thumbnail, transport button) keeps its native Space activation.
            if (isButtonTarget(e.target)) return;
            e.preventDefault();
            togglePlay();
            break;
        case 'MediaPlayPause':
            // phlix-ui-pages-059 — TV media-transport keys. The Tizen host
            // registers MediaPlay/MediaPause/MediaPlayPause with
            // tizen.tvinputdevice (client remote/registerKeys.ts) so the
            // webview dispatches them as DOM keydowns; this arm is the Space
            // alias. Delivered on-device key names are unverifiable without
            // hardware — stated as risk in the commit, not guessed away.
            // NO isButtonTarget bail: unlike Space, a media key never
            // natively activates a focused button, so there is no
            // double-activation class to dodge and the key belongs to the
            // page even with a control focused. NO host-posture gate: these
            // events simply do not arrive on pointer hosts (no TV bridge),
            // and a physical play/pause key resuming a slideshow is
            // desirable, so a matchMedia read would only add surface.
            e.preventDefault();
            togglePlay();
            break;
        case 'MediaPlay':
            // Monotone arms per the bridge mapping (KeyMapping 415 PLAY and
            // 19 PAUSE are distinct actions, not toggles): start playback
            // only, never pause an already-playing show.
            e.preventDefault();
            if (!isPlaying.value) togglePlay();
            break;
        case 'MediaPause':
            // Stop autoplay only, never resume (mirror of MediaPlay).
            e.preventDefault();
            if (isPlaying.value) togglePlay();
            break;
        case 'Escape':
            exit();
            break;
    }
}

onMounted(() => {
    void loadSlideshow();
    window.addEventListener('keydown', handleKeydown);
    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', handleVisibilityChange);
    }
});

onBeforeUnmount(() => {
    loadGen += 1; // leaving mid-load supersedes the in-flight show — late arrival writes nothing
    stopTimer();
    // S-ui-pages-37: drop the warm-ring ref — an unfinished prefetch load
    // becomes garbage-collectible; a finished one only left a cache entry.
    warmRing = null;
    window.removeEventListener('keydown', handleKeydown);
    if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
});

watch([libraryId, albumId], () => {
    void loadSlideshow();
});
</script>

<template>
    <div class="photo-slideshow-page">
        <!-- Loading state -->
        <div v-if="loading" class="loading-state">
            <Spinner size="md" />
            <p>Loading slideshow…</p>
        </div>

        <!-- Error state -->
        <EmptyState v-else-if="error" icon="alert-circle" :title="PHOTO_SLIDESHOW_LOAD_ERROR" :description="error && error !== PHOTO_SLIDESHOW_LOAD_ERROR ? error : undefined" role="alert">
            <template #actions>
                <Button variant="solid" @click="loadSlideshow">Retry</Button>
                <Button variant="subtle" @click="exit">Exit</Button>
            </template>
        </EmptyState>

        <!-- No library selected -->
        <EmptyState v-else-if="!libraryId" icon="image" title="No library selected">
            <p>{{ t('photos.slideshowNoLibrary') }}</p>
            <Button variant="subtle" @click="exit">Go back</Button>
        </EmptyState>

        <!-- No slides -->
        <EmptyState v-else-if="slides.length === 0" icon="image" title="No photos">
            <p>This slideshow has no photos.</p>
            <Button variant="subtle" @click="exit">Go back</Button>
        </EmptyState>

        <!-- Slideshow view -->
        <div v-else class="slideshow-container">
            <!-- Main image area -->
            <div class="slideshow-main" @click="togglePlay">
                <img
                    v-if="currentSlide?.url && !imageError"
                    ref="mainImage"
                    :src="imgSrc(currentSlide.url)"
                    :alt="currentSlide.caption || `Slide ${currentIndex + 1}`"
                    class="slide-image"
                    decoding="async"
                    @load="replaySlideFade"
                    @error="handleImageError"
                />
                <div v-else class="slide-placeholder">
                    <Icon name="image" />
                    <p>Couldn’t load image</p>
                </div>

                <!-- Caption overlay -->
                <div v-if="currentSlide?.caption" class="caption-overlay">
                    {{ currentSlide.caption }}
                </div>
            </div>

            <!-- Controls -->
            <div class="slideshow-controls">
                <!-- Progress bar -->
                <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: `${progress}%` }" />
                </div>

                <div class="controls-row">
                    <!-- Navigation info -->
                    <div class="slide-counter">
                        {{ currentIndex + 1 }} / {{ slides.length }}
                    </div>

                    <!-- Main controls -->
                    <div class="main-controls">
                        <Button
                            variant="ghost"
                            title="Previous (←)"
                            aria-label="Previous photo"
                            :disabled="!hasPrev"
                            @click.stop="goPrev"
                        >
                            <Icon name="skip-back" />
                        </Button>
                        <Button
                            variant="solid"
                            :title="isPlaying ? 'Pause (Space)' : 'Play (Space)'"
                            :aria-label="isPlaying ? 'Pause slideshow' : 'Play slideshow'"
                            @click.stop="togglePlay"
                        >
                            <Icon :name="isPlaying ? 'pause' : 'play'" />
                        </Button>
                        <Button
                            variant="ghost"
                            title="Next (→)"
                            aria-label="Next photo"
                            :disabled="!hasNext"
                            @click.stop="goNext"
                        >
                            <Icon name="skip-forward" />
                        </Button>
                    </div>

                    <!-- Exit button -->
                    <Button variant="ghost" title="Exit (Esc)" aria-label="Exit slideshow" @click.stop="exit">
                        <Icon name="x" />
                    </Button>
                </div>

                <!-- Thumbnail strip — real buttons: every VISIBLE slide is
                     reachable by Tab and activatable by Enter/Space, each named
                     for SRs. Windowed (S-ui-pages-30): only the slides around
                     the current index are mounted; the counter/progress and
                     prev/next carry the user past the window edge, and the
                     window slides with the index. -->
                <div class="thumbnail-strip" role="group" aria-label="Slides">
                    <button
                        v-for="thumb in stripEntries"
                        :key="thumb.slide.id"
                        type="button"
                        class="thumbnail"
                        :class="{ active: thumb.index === currentIndex }"
                        :aria-label="thumb.slide.caption ? `Photo ${thumb.index + 1}: ${thumb.slide.caption}` : `Photo ${thumb.index + 1}`"
                        :aria-current="thumb.index === currentIndex ? 'true' : undefined"
                        @click.stop="goToSlide(thumb.index)"
                    >
                        <img
                            :src="imgSrc(thumb.slide.thumbnail_url)"
                            :alt="''"
                            loading="lazy"
                        />
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.photo-slideshow-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #000;
    color: #fff;
}

.loading-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-4);
    color: var(--color-text-muted);
}

.slideshow-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
}

.slideshow-main {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    cursor: pointer;
}

.slide-image {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

/* S-ui-pages-37 / phlix-ui-pages-045 — the fade moved off the base class onto
   a load-event-toggled one: the element is now PERSISTENT (no :key remount),
   so a bare `animation` would fire once per element lifetime instead of once
   per slide. replaySlideFade() cycles this class on every load. */
.slide-image.slide-fade {
    animation: fade-in 0.3s ease-out;
}

@keyframes fade-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

.slide-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-4);
    color: var(--color-text-muted);
}

.slide-placeholder :deep(svg) {
    width: 64px;
    height: 64px;
}

.caption-overlay {
    position: absolute;
    bottom: var(--space-6);
    left: 50%;
    transform: translateX(-50%);
    padding: var(--space-2) var(--space-4);
    background: rgba(0, 0, 0, 0.7);
    border-radius: var(--radius-md);
    /* S-ui-pages-38 / phlix-ui-pages-060: --text-sm on one ellipsized nowrap
       line is illegible at 10ft — scale to --text-lg and let the caption wrap
       into two clamped lines instead of truncating the story away. */
    font-size: var(--text-lg);
    color: #fff;
    max-width: 80%;
    text-align: center;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
}

.slideshow-controls {
    flex-shrink: 0;
    background: rgba(0, 0, 0, 0.9);
    /* S-ui-pages-38 / phlix-ui-pages-060: bottom clearance = space-4 plus the
       safe-area belt (token first, env() fallback — the repo's binding
       consumer form) so the controls bar survives TV overscan and notches.
       ONE shorthand: no padding-bottom follow-up pair to minifier-collapse. */
    padding: var(--space-3) var(--space-4) calc(var(--space-4) + var(--safe-area-bottom, env(safe-area-inset-bottom, 0px)));
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
}

.progress-bar {
    height: 3px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 2px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: var(--color-primary);
    transition: width 0.3s linear;
}

.controls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.slide-counter {
    font-size: var(--text-sm);
    color: rgba(255, 255, 255, 0.7);
    min-width: 60px;
}

.main-controls {
    display: flex;
    align-items: center;
    gap: var(--space-2);
}

.main-controls :deep(button) {
    color: #fff;
}

.main-controls :deep(button):hover {
    background: rgba(255, 255, 255, 0.1);
}

.main-controls :deep(button):disabled {
    opacity: 0.3;
}

.thumbnail-strip {
    display: flex;
    gap: var(--space-2);
    overflow-x: auto;
    padding: var(--space-1) 0;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
}

.thumbnail-strip::-webkit-scrollbar {
    height: 4px;
}

.thumbnail-strip::-webkit-scrollbar-track {
    background: transparent;
}

.thumbnail-strip::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 2px;
}

.thumbnail {
    flex-shrink: 0;
    width: 60px;
    height: 45px;
    border-radius: var(--radius-sm);
    overflow: hidden;
    cursor: pointer;
    opacity: 0.5;
    transition: opacity var(--transition-fast);
    border: 2px solid transparent;
    /* Element is a <button> now (keyboard-reachable) — strip the UA chrome so it
       renders exactly like the old div. */
    display: block;
    padding: 0;
    background: none;
}

/* S-ui-pages-38 / phlix-ui-pages-060: 10-foot thumb floor. Remote pointer
   accuracy wants >=88x66 hit boxes; min-* beats the 60x45 basis (a true
   floor, and flex-shrink:0 keeps it). GATED on the existing TV-posture seam
   — the [data-tv] attribute on <html> set by usePreferencesStore (S-24 era,
   same host tv.css scopes) — so pointer hosts keep the compact strip with
   zero change. Repo-first component-local [data-tv] override: no prior
   example existed — AppLayout's flush rule rides a different flag and is
   non-scoped — and TV posture behavior conventionally ships in tv.css, the
   Slider pattern (token scaled under [data-tv], component reads a var with
   a literal fallback) being the token-layer alternative. The no-local-
   [data-tv] prohibition in Menu.test.ts is ring-only, so this scoped rule
   is permitted by the convention, not inherited from a precedent. */
[data-tv] .thumbnail {
    min-width: 88px;
    min-height: 66px;
}

.thumbnail:focus-visible {
    outline: none;
    opacity: 1;
    box-shadow: 0 0 0 3px var(--accent-ring, rgba(229, 9, 20, 0.5));
}

.thumbnail:hover {
    opacity: 0.8;
}

.thumbnail.active {
    opacity: 1;
    border-color: var(--color-primary);
}

.thumbnail img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
</style>