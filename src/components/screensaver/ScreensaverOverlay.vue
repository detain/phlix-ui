<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * ScreensaverOverlay (phlix-ui__once::S-once-046) — the opt-in idle takeover:
 * the photos-API slideshow painted under the player's AmbientCanvas ART.
 *
 * Mounted by the app shell behind `v-if="screensaverActive"`, so THIS COMPONENT
 * EXISTING is the engaged state. That placement is what makes the cost honest:
 * `photoApi.getSlideshow` fires on mount and never before, so a machine that
 * idles for one second (or never) does zero slideshow polling — the fetch is
 * paid for exactly once per takeover, by the takeover that needs it.
 *
 * THE ART IS REUSED, NOT REIMPLEMENTED. The glow behind the photos is the
 * player's own single-source geometry — `sampleAmbient` + `ambientGradient`
 * from `../player/ambient` — sampled off the slide's THUMBNAIL rather than a
 * video frame, so the cost is one 32x18 `drawImage` per slide, not a per-tick
 * sampler loop. Sampling a cross-origin signed URL taints the canvas and
 * `getImageData` throws; that is caught once and the component falls back to
 * the static CSS glow, the same degradation `pages/ambientBackdrop.ts`
 * (`preblurImage`) and `AmbientCanvas.vue` (`ctxUnavailable`) already ship.
 * `player/ambient.ts` is pure maths with no store edge, so importing it here
 * costs the boot graph nothing: this whole SFC rides a `defineAsyncComponent`
 * factory in the shell (the CommandPalette/MiniPlayer precedent), which is also
 * what keeps `src/__tests__/dist-shell-lazy-player.test.ts`'s player-free shell
 * pin true while the overlay borrows the player's art.
 *
 * CLICK-TO-DISMISS IS OWNED HERE, ON PURPOSE. The browser resolves a `click`'s
 * target from where `pointerdown` and `pointerup` landed, so a layer that
 * unmounted on `pointerdown` would hand the second half of the press to the
 * control underneath — the wake would answer on the user's behalf. Because the
 * layer is still mounted when the `click` fires, the click lands ON the layer,
 * is consumed by the handler below, and reaches nothing else. No grace timer,
 * no swallowed event pair: the structure is the safety. (Keys are dismissed by
 * the composable's capture listener, which swallows the waking key; a hover
 * dismisses there too. See `useIdleScreensaver`'s header for the split.)
 *
 * NOTHING IS FETCHED, ADVANCED OR PAINTED FOR A HIDDEN TAB: the shell's poll
 * drops `active` as soon as `document.hidden` is true, which unmounts this layer
 * and clears the advance timer here. The `visibilitychange` pair below is the
 * belt for a host that keeps the layer mounted by other means.
 *
 * REDUCED MOTION is honored as a still frame: the advance timer never arms and
 * the crossfade is off, because a slideshow IS motion and the user asked for
 * none. The takeover still paints — a dim, static screen is exactly what that
 * preference is for.
 *
 * Decorative by construction: `aria-hidden` + `role="presentation"`, no focusable
 * element and no alt text, so a takeover never adds a tab stop, an announcement
 * or a landmark.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { photoApi } from '../../api/photos';
import { useLibrariesStore } from '../../stores/useLibrariesStore';
import { usePreferencesStore } from '../../stores/usePreferencesStore';
import { useMediaApiBase } from '../../composables/useApiBase';
import { useImageSrc } from '../../composables/useImageSrc';
import { AMBIENT_SAMPLE_H, AMBIENT_SAMPLE_W, ambientGradient, sampleAmbient } from '../player/ambient';
import {
  nextSlideIndex,
  SCREENSAVER_SLIDE_REQUEST_SECONDS,
  slideshowIntervalMs,
} from './idle';
import type { SlideshowItem } from '../../types/photo';

const emit = defineEmits<{ (e: 'dismiss'): void }>();

const prefs = usePreferencesStore();
const libraries = useLibrariesStore();
const apiBase = useMediaApiBase();
const { imgSrc } = useImageSrc();

const slides = ref<SlideshowItem[]>([]);
const index = ref(0);
/** The envelope's `interval` in SECONDS, kept so a per-frame override can win
 *  over it without re-deriving the response. */
const envelopeInterval = ref<number | null>(null);
/** True once the first load has settled EITHER way. Nothing renders before it:
 *  a mounted overlay must not flash a black frame while the fetch is in flight. */
const settled = ref(false);
/** The slide <img>, kept as a ref so the glow sampler can draw the DECODED
 *  bitmap (natural dimensions) rather than guessing at the URL. */
const imageRef = ref<HTMLImageElement | null>(null);

const current = computed<SlideshowItem | null>(() => slides.value[index.value] ?? null);

/**
 * A takeover with nothing to show is a black sheet over the app, so the
 * component releases the screen rather than holding it: an empty list, a failed
 * fetch, or a host with no photo library all end here. The parent's `dismiss`
 * restarts the idle clock, so the next attempt is a full window away — never a
 * retry loop against a server that has no photos.
 */
function giveUp(): void {
  emit('dismiss');
}

// ---------------------------------------------------------------------------
// Ambient glow, sampled off the slide thumbnail (see the header)
// ---------------------------------------------------------------------------

/** The static glow shown before any sample lands and forever after a canvas
 *  failure — the same three-glow layout `AmbientCanvas.vue` falls back to. */
const FALLBACK_GLOW =
  'radial-gradient(40% 60% at 12% 30%, rgba(217, 130, 9, 0.5), transparent 70%),' +
  ' radial-gradient(45% 55% at 88% 70%, rgba(90, 120, 180, 0.42), transparent 70%),' +
  ' radial-gradient(50% 50% at 50% 50%, rgba(245, 165, 36, 0.22), transparent 75%)';

const glowBackground = ref<string>(FALLBACK_GLOW);
/** Set once the canvas path proves unusable (no 2D context, jsdom, a tainted
 *  cross-origin bitmap) — never retried, exactly like `AmbientCanvas`'s
 *  `ctxUnavailable`. */
let glowUnavailable = false;
let sampleCanvas: HTMLCanvasElement | null = null;
let sampleCtx: CanvasRenderingContext2D | null = null;

/**
 * Draw the loaded thumbnail into a 32x18 buffer and rebuild the glow from it.
 * A silent no-op while there is nothing to sample; a silent PERMANENT failure
 * when the canvas refuses (the static `FALLBACK_GLOW` stays up), because a
 * cross-origin signed URL that taints the bitmap will taint it every time.
 */
function sampleGlow(): void {
  if (glowUnavailable || typeof document === 'undefined') return;
  const image = imageRef.value;
  if (!image || !image.naturalWidth || !image.naturalHeight) return;
  try {
    if (!sampleCtx) {
      sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = AMBIENT_SAMPLE_W;
      sampleCanvas.height = AMBIENT_SAMPLE_H;
      sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      if (!sampleCtx) throw new Error('no 2d context');
    }
    sampleCtx.drawImage(image, 0, 0, AMBIENT_SAMPLE_W, AMBIENT_SAMPLE_H);
    const { data } = sampleCtx.getImageData(0, 0, AMBIENT_SAMPLE_W, AMBIENT_SAMPLE_H);
    glowBackground.value = ambientGradient(sampleAmbient(data, AMBIENT_SAMPLE_W, AMBIENT_SAMPLE_H));
  } catch {
    glowUnavailable = true;
    sampleCtx = null;
    sampleCanvas = null;
    glowBackground.value = FALLBACK_GLOW;
  }
}

const layerStyle = computed(() => ({ background: glowBackground.value }));

// ---------------------------------------------------------------------------
// Advance
// ---------------------------------------------------------------------------
let timer: ReturnType<typeof setInterval> | null = null;
/** One silent refetch per URL attempt — see {@link onSlideError}. Declared here
 *  because the advance tick below is the ONLY thing that re-arms it: a slide
 *  swap earns a fresh attempt, a refetch that itself fails does not. Resetting
 *  the latch when the refetch RESOLVES would be the storm this latch exists to
 *  prevent (a genuinely broken URL re-earning a refetch on every cycle). */
let urlRefetchUsed = false;

function disarmTimer(): void {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

/**
 * Arm the next advance at the CURRENT slide's cadence. Idempotent by way of
 * `disarmTimer` first, so a re-arm after an advance (which is how a per-frame
 * `interval` override takes effect) can never leave two timers running.
 */
function armTimer(): void {
  disarmTimer();
  if (slides.value.length <= 1) return; // a single photo cannot advance
  if (prefs.effectiveReducedMotion) return; // reduced motion = still frame
  if (typeof document !== 'undefined' && document.hidden) return; // never paint unseen
  timer = setInterval(
    () => {
      index.value = nextSlideIndex(index.value, slides.value.length);
      urlRefetchUsed = false; // a fresh frame earns a fresh URL attempt
      armTimer(); // the new frame may carry its own interval
    },
    slideshowIntervalMs(envelopeInterval.value, current.value?.interval),
  );
}

// ---------------------------------------------------------------------------
// Load (generation-guarded: a late arrival after unmount writes nothing)
// ---------------------------------------------------------------------------
let loadGen = 0;

async function loadSlides(): Promise<void> {
  const gen = ++loadGen;
  const base = apiBase.value; // '' is a legitimate same-origin base (ApiClient:1028)
  if (!libraries.loaded) {
    await libraries.load(base);
    if (gen !== loadGen) return; // superseded, or unmounted while fetching
  }
  const libraryId = libraries.items.find((l) => l.type === 'photo')?.id;
  if (!libraryId) return giveUp();
  try {
    const response = await photoApi.getSlideshow(base, libraryId, {
      interval: SCREENSAVER_SLIDE_REQUEST_SECONDS,
    });
    if (gen !== loadGen) return; // a newer load owns the overlay now
    slides.value = response.slideshow;
    envelopeInterval.value = response.interval;
    index.value = 0;
    settled.value = true;
    if (slides.value.length === 0) return giveUp();
    armTimer();
  } catch {
    if (gen === loadGen) giveUp();
  }
}

/**
 * A signed slide URL expires mid-show (`api/photos.ts:20`). That is a dead
 * pixel, not an error screen, so: ONE silent refetch per URL attempt (the
 * latch `pages/PhotoSlideshowPage.vue` uses, so a genuinely broken URL cannot
 * turn every slide into a refetch storm), then the layer simply keeps the last
 * frame. The refetch restarts the shuffle from its first slide — the server
 * re-randomizes the list, so "keeping the position" would keep a number that
 * names a different photo. The latch is re-armed ONLY by the advance tick (the
 * declaration above), never by the refetch resolving: a refetch that hands back
 * another failing URL must not earn another refetch on the same frame.
 */
function onSlideError(): void {
  if (urlRefetchUsed) return;
  urlRefetchUsed = true;
  void loadSlides();
}

function onSlideLoad(): void {
  sampleGlow();
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------
function onVisibility(): void {
  if (typeof document !== 'undefined' && document.hidden) disarmTimer();
  else armTimer();
}

onMounted(() => {
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);
  void loadSlides();
});

onBeforeUnmount(() => {
  loadGen += 1; // discard any in-flight fetch (the guard in loadSlides)
  disarmTimer();
  if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility);
});

// A slide swap re-arms the cadence (the new frame may override the interval).
// The URL latch is NOT re-armed here — see the declaration above the advance
// timer; re-arming on every `current` change would let a refetch that resolves
// into another failing URL re-earn itself every cycle.
watch(current, () => {
  armTimer();
});
</script>

<template>
  <div
    class="screensaver"
    role="presentation"
    aria-hidden="true"
    :style="layerStyle"
    @click="emit('dismiss')"
  >
    <img
      v-if="settled && current"
      :key="current.id"
      ref="imageRef"
      class="screensaver__slide"
      :class="{ 'is-still': prefs.effectiveReducedMotion }"
      :src="imgSrc(current.url)"
      alt=""
      decoding="async"
      @load="onSlideLoad"
      @error="onSlideError"
    />
    <p v-if="settled && current?.caption" class="screensaver__caption">{{ current.caption }}</p>
  </div>
</template>

<style scoped>
.screensaver {
  position: fixed;
  inset: 0;
  /* Above the toast host (1200) and the palette (1100): a takeover owns the
     screen, and a toast that survives it would advertise an action nobody can
     reach. */
  z-index: 1300;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: default;
  user-select: none;
  /* The sampled glow rides the inline `background`; this is the surface beneath
     it. Near-black, never opaque black: a takeover that reads as a crash is
     indistinguishable from a powered-off display. */
  background-color: #05070a;
  /* Fade in over the still frame — a hard cut is the jarring kind of idle. */
  animation: screensaver-fade-in 600ms var(--ease-out, ease-out);
}

.screensaver__slide {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  /* Dimmed: an idle screen should not be the brightest thing in the room. */
  opacity: 0.82;
}

.screensaver__slide.is-still {
  animation: none;
}

.screensaver__caption {
  position: absolute;
  inset-block-end: var(--space-6, 2rem);
  inset-inline: var(--space-6, 2rem);
  margin: 0;
  text-align: center;
  font-size: var(--text-sm, 0.875rem);
  color: rgba(255, 255, 255, 0.72);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
  /* Clamped to two lines — the house -webkit-box form (MediaBackdropRow). */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

@keyframes screensaver-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .screensaver {
    animation: none;
  }
}
</style>
