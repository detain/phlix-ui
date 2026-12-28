<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * AmbientCanvas (R3.6) — the live "Ambilight" glow behind the video.
 *
 * Samples a heavily-downscaled copy of the current video frame (32x18) on a
 * throttled requestVideoFrameCallback loop (~4 Hz; rVFC only fires while the
 * video actually paints, so a paused video stops sampling for free) and paints
 * a layered radial-gradient glow (see player/ambient.ts) onto a blurred layer
 * that spills beyond the framed video box — the locked R0 art direction, live.
 *
 * Rendering path (phlix-ui-player-032): the pre-blurred glow is painted on an
 * offscreen canvas and BLITTED (drawImage) onto a real overlay <canvas> the
 * component owns — replacing the legacy per-tick `toDataURL` base64 encoder
 * (drawImage+getImageData+toDataURL at 4 Hz meant a full PNG encode every
 * tick). The CSS-gradient live style survives only as the fallback when the
 * canvas pipeline is unavailable (jsdom/SSR/blocked 2D contexts).
 *
 * Fully disable-able: `active` = enabled (host passes prefs.atmosphere) &&
 * !reducedMotion && !batterySaving && the TV posture below. When inactive — or
 * when there is no usable 2D canvas context (jsdom / SSR / tainted
 * cross-origin frame) — it renders the static fallback glow and runs NO loop,
 * so it is cheap and safe everywhere.
 * Decorative: pointer-events:none + aria-hidden.
 *
 * TV posture (phlix-ui-player-045 / finding ui-player-045): the battery-saver
 * gate is a web-API gate, and Tizen/webOS expose no Battery API at all — so on
 * the weakest SoCs in the estate `batterySaving` can never fire and the sampler
 * would run unchecked. Under `data-tv` the glow therefore STARTS OFF: `enabled`
 * alone is not enough there, and a host that has genuinely opted in raises it
 * with `tvOptIn`.
 *
 * Hidden-tab posture (phlix-ui-player-063 / finding ui-player-063): the rVFC
 * path parks by itself — no frames are produced while the tab is backgrounded,
 * so no callbacks fire. The setInterval fallback has no such mercy (it is the
 * Firefox path, and Firefox keeps firing timers in a hidden tab), so that path
 * pairs a `visibilitychange` listener: skip the work while hidden, catch up and
 * re-arm the cadence when the tab returns.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { THEME_TV_ATTR } from '../../composables/useTheme';
import {
  AMBIENT_SAMPLE_H,
  AMBIENT_SAMPLE_INTERVAL_MS,
  AMBIENT_SAMPLE_W,
  ambientGlowLayers,
  ambientGradient,
  blitGlowOverlay,
  GLOW_OVERLAY_H,
  GLOW_OVERLAY_W,
  isBatterySaving,
  paintAmbientGlow,
  sampleAmbient,
  type BatteryLike,
} from './ambient';

const props = withDefaults(
  defineProps<{
    /** The <video> to sample (null until mounted / between media). */
    video?: HTMLVideoElement | null;
    /** Master on/off — the host passes prefs.atmosphere. */
    enabled?: boolean;
    /** Whether playback is running (drives the loop + the interval fallback). */
    playing?: boolean;
    /** Resolved (OS-aware) reduced-motion preference — disables sampling. */
    reducedMotion?: boolean;
    /** Glow brightness multiplier (theater mode boosts it). */
    intensity?: number;
    /**
     * TV-posture raise (phlix-ui-player-045): under `data-tv` the glow starts
     * OFF — `enabled` alone is the default, not an opt-in, because TV hosts
     * (Tizen/webOS) expose no Battery API for the saver gate below to fall
     * back on, and the 10-foot settings surface is remote-unreachable. A host
     * that has genuinely opted the user in passes this to raise the glow.
     */
    tvOptIn?: boolean;
  }>(),
  { video: null, enabled: true, playing: false, reducedMotion: false, intensity: 1, tvOptIn: false },
);

/**
 * TV posture (phlix-ui-player-045): read the `data-tv` attribute useTheme
 * mirrors on `<html>` (the exported THEME_TV_ATTR is the cross-repo contract —
 * import the name, never re-declare it). Deliberately read ONCE at setup, not
 * reactively: TV mode is a boot-resolved posture — the same law
 * createPhlixApp's spatial seam follows ("runtime TV toggling does not flip
 * the seam").
 */
const tvMode =
  typeof document !== 'undefined' &&
  document.documentElement.getAttribute(THEME_TV_ATTR) === 'true';

// ---- battery saver (best-effort; API absent in Firefox/Safari) --------------
type BatteryManagerLike = BatteryLike & {
  addEventListener?: (type: string, fn: () => void) => void;
  removeEventListener?: (type: string, fn: () => void) => void;
};
const batterySaving = ref(false);
let battery: BatteryManagerLike | null = null;
function onBatteryChange(): void {
  batterySaving.value = isBatterySaving(battery);
}

const active = computed(
  () =>
    props.enabled &&
    !props.reducedMotion &&
    !batterySaving.value &&
    // TV default-off (phlix-ui-player-045): under data-tv only an explicit
    // opt-in raises the glow.
    (!tvMode || props.tvOptIn),
);
const glowOpacity = computed(() => Math.min(1, 0.85 * Math.max(0, props.intensity)));

// ---- live glow (canvas-overlay blit, phlix-ui-player-032) -------------------
/** null until the first successful fallback sample → the static CSS glow shows. */
const liveBackground = ref<string | null>(null);
/**
 * True while the overlay canvas holds a painted glow for the latest sample.
 * The layer then drops its live CSS `filter: blur(60px)` (the blur is baked
 * into the painted glow, see ambient.ts paintAmbientGlow) — re-rasterising
 * that full-width blur on every video repaint is what starved Firefox's
 * compositor. The class keeps its historical `is-bitmap` name.
 */
const livePainted = ref(false);

const overlayRef = ref<HTMLCanvasElement | null>(null);

let glowCanvas: HTMLCanvasElement | null = null;
let glowCtx: CanvasRenderingContext2D | null = null;
let glowUnavailable = false; // no 2D ctx / paint blocked — never retry, use fallback

/**
 * Paint the glow offscreen and blit it onto the overlay canvas. Returns true
 * when the overlay received the frame; false (→ CSS-gradient fallback) if any
 * context or the paint itself fails — then the whole canvas path is marked
 * unavailable and never retried, exactly like the sampler's ctx handling.
 */
function paintGlowOverlay(sample: ReturnType<typeof sampleAmbient>): boolean {
  if (glowUnavailable || typeof document === 'undefined') return false;
  try {
    if (!glowCtx) {
      glowCanvas = document.createElement('canvas');
      glowCanvas.width = GLOW_OVERLAY_W;
      glowCanvas.height = GLOW_OVERLAY_H;
      glowCtx = glowCanvas.getContext('2d');
      if (!glowCtx) throw new Error('no 2d context');
    }
    paintAmbientGlow(glowCtx, ambientGlowLayers(sample));
    const src = glowCanvas; // non-null whenever glowCtx survived; narrowed for the blit
    if (!src) throw new Error('glow canvas missing');
    const el = overlayRef.value;
    if (!el) throw new Error('overlay not mounted');
    const oc = el.getContext('2d');
    if (!oc) throw new Error('no overlay context');
    blitGlowOverlay(src, oc);
    return true;
  } catch {
    glowUnavailable = true;
    glowCtx = null;
    glowCanvas = null;
    return false;
  }
}

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let ctxReady = false;
let ctxUnavailable = false; // jsdom / SSR / tainted — never retry

function ensureCtx(): CanvasRenderingContext2D | null {
  if (ctxReady) return ctx;
  if (ctxUnavailable || typeof document === 'undefined') {
    ctxUnavailable = true;
    return null;
  }
  canvas = document.createElement('canvas');
  canvas.width = AMBIENT_SAMPLE_W;
  canvas.height = AMBIENT_SAMPLE_H;
  try {
    ctx = canvas.getContext('2d', { willReadFrequently: true });
  } catch {
    ctx = null;
  }
  if (!ctx) {
    ctxUnavailable = true;
    return null;
  }
  ctxReady = true;
  return ctx;
}

/** Sample the current video frame once and update the live gradient. */
function sampleNow(): void {
  const v = props.video;
  if (!active.value || !v) return;
  if (!v.videoWidth || !v.videoHeight) return; // no frame data yet
  const c = ensureCtx();
  if (!c) return;
  try {
    c.drawImage(v, 0, 0, AMBIENT_SAMPLE_W, AMBIENT_SAMPLE_H);
    const { data } = c.getImageData(0, 0, AMBIENT_SAMPLE_W, AMBIENT_SAMPLE_H);
    const sample = sampleAmbient(data, AMBIENT_SAMPLE_W, AMBIENT_SAMPLE_H);
    if (paintGlowOverlay(sample)) {
      livePainted.value = true;
      liveBackground.value = null;
    } else {
      livePainted.value = false;
      liveBackground.value = ambientGradient(sample);
    }
  } catch {
    // tainted canvas (cross-origin frame without CORS) etc. — stop, keep static
    ctxUnavailable = true;
    liveBackground.value = null;
    livePainted.value = false;
  }
}

// ---- throttled sample loop --------------------------------------------------
type RvfcVideo = HTMLVideoElement & {
  requestVideoFrameCallback: (cb: (now: number) => void) => number;
  cancelVideoFrameCallback: (handle: number) => void;
};
function hasRvfc(v: HTMLVideoElement | null | undefined): v is RvfcVideo {
  return !!v && typeof (v as Partial<RvfcVideo>).requestVideoFrameCallback === 'function';
}

let rvfcHandle: number | null = null;
let rvfcVideo: RvfcVideo | null = null; // the element rvfcHandle was issued by
let intervalId: ReturnType<typeof setInterval> | null = null;
let intervalPath = false; // the live loop is the setInterval fallback (not rVFC)
let lastSample = 0;
let looping = false;

function scheduleRvfc(v: RvfcVideo): void {
  rvfcVideo = v;
  rvfcHandle = v.requestVideoFrameCallback(onRvfc);
}

function onRvfc(now: number): void {
  if (!looping) return;
  if (now - lastSample >= AMBIENT_SAMPLE_INTERVAL_MS) {
    lastSample = now;
    sampleNow();
  }
  const v = props.video;
  if (hasRvfc(v)) scheduleRvfc(v);
}

function armInterval(): void {
  if (intervalId == null) intervalId = setInterval(sampleNow, AMBIENT_SAMPLE_INTERVAL_MS);
}

function disarmInterval(): void {
  if (intervalId != null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

/**
 * Hidden-tab pause (phlix-ui-player-063): the rVFC path self-pauses for free
 * (no frames are produced while the tab is hidden), but the interval fallback
 * keeps drawing + blitting at 4 Hz against a canvas nobody can see. Tear the
 * timer down while hidden and re-arm it when the tab returns; the listener is
 * mounted/removed with the component (pairing per the useResumeSync /
 * NetworkHealthIndicator precedent).
 */
function onVisibilityChange(): void {
  if (document.hidden) {
    disarmInterval();
  } else if (
    looping &&
    intervalPath &&
    intervalId == null &&
    active.value &&
    props.playing &&
    props.video
  ) {
    sampleNow(); // catch up on the frame the glow missed while hidden
    if (!ctxUnavailable) armInterval();
  }
}

function startLoop(): void {
  if (looping || !active.value || !props.video) return;
  const v = props.video;
  if (hasRvfc(v)) {
    looping = true;
    lastSample = 0;
    scheduleRvfc(v);
    return;
  }
  // no rVFC — interval path. A loop started while the tab is hidden begins
  // PAUSED (phlix-ui-player-063); visibilitychange arms it when the tab shows.
  if (document.hidden) {
    looping = true;
    intervalPath = true;
    return;
  }
  // sample once now; only keep a timer if a 2D context is usable
  sampleNow();
  if (ctxUnavailable) return; // jsdom / SSR / tainted — static glow, no loop
  looping = true;
  intervalPath = true;
  armInterval();
}

function stopLoop(): void {
  looping = false;
  intervalPath = false;
  // cancel against the element the handle was issued by (not the current prop,
  // which may already point at a swapped-in video).
  if (rvfcHandle != null && rvfcVideo) rvfcVideo.cancelVideoFrameCallback(rvfcHandle);
  rvfcHandle = null;
  rvfcVideo = null;
  disarmInterval();
}

// Run the loop only while active AND playing; keep the last glow when paused.
// Always stop first so a video swap (or any dependency change) restarts cleanly
// — no orphaned rVFC chain on the previous element.
watch(
  () => [active.value, props.playing, props.video] as const,
  ([isActive, isPlaying]) => {
    stopLoop();
    if (isActive && isPlaying) startLoop();
  },
  { immediate: true },
);

// ---- lifecycle --------------------------------------------------------------
/**
 * Torn-down flag (phlix-ui-player-074): `getBattery()` resolves against the
 * long-lived GLOBAL BatteryManager, so its `.then` can land after this
 * component is gone. Attaching listeners then would leak them forever —
 * `onBeforeUnmount` already ran with `battery` still null and removed nothing,
 * and the callbacks would keep a destroyed component's refs writable.
 */
let unmounted = false;
onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> }) : null;
  if (nav && typeof nav.getBattery === 'function') {
    nav
      .getBattery()
      .then((b) => {
        if (unmounted) return; // post-teardown resolution — attach NOTHING (phlix-ui-player-074)
        battery = b;
        onBatteryChange();
        battery.addEventListener?.('chargingchange', onBatteryChange);
        battery.addEventListener?.('levelchange', onBatteryChange);
      })
      .catch(() => {
        /* unsupported / blocked — treat as not saving */
      });
  }
});
onBeforeUnmount(() => {
  unmounted = true;
  stopLoop();
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange);
  }
  battery?.removeEventListener?.('chargingchange', onBatteryChange);
  battery?.removeEventListener?.('levelchange', onBatteryChange);
});

const glowStyle = computed(() => {
  const style: Record<string, string> = { opacity: String(glowOpacity.value) };
  // Painted glow lives on the overlay canvas — no inline background then; the
  // CSS gradient is only the fallback while (or after) the canvas path fails.
  if (!livePainted.value && liveBackground.value) style.background = liveBackground.value;
  return style;
});

defineExpose({ sampleNow });
</script>

<template>
  <div
    class="player__ambient"
    :class="{ 'is-active': active, 'is-bitmap': active && livePainted }"
    :style="active ? glowStyle : undefined"
    aria-hidden="true"
  >
    <canvas
      ref="overlayRef"
      class="player__ambient-overlay"
      :width="GLOW_OVERLAY_W"
      :height="GLOW_OVERLAY_H"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.player__ambient {
  position: absolute;
  inset: -7% -6%;
  z-index: 0;
  pointer-events: none;
  border-radius: 40px;
  filter: blur(60px);
  opacity: 0;
  /* Static fallback glow (the locked mockup's amber/blue radials) until — and if —
     a live frame is sampled; an inline `background` from sampleNow() overrides it. */
  background:
    radial-gradient(40% 60% at 12% 30%, rgba(217, 130, 9, 0.55), transparent 70%),
    radial-gradient(45% 55% at 88% 70%, rgba(90, 120, 180, 0.45), transparent 70%),
    radial-gradient(50% 50% at 50% 50%, rgba(245, 165, 36, 0.25), transparent 75%);
  transition: opacity var(--dur-slower) var(--ease-out);
}

/* Blitted-glow mode (phlix-ui-player-032): the blur is baked into the painted
   overlay canvas, so NO live filter. The canvas carries a transparent feather
   pad (GLOW_PAD_X/Y of a GLOW_BOX_W x GLOW_BOX_H box = 8/96 and 9/54), so the
   layer grows by that pad past the glow box: box = 112% x 114% of the frame →
   pad 9.33% / 19% of the frame. The overlay fills the grown layer; a static
   (never-drawn) canvas stays hidden so the CSS fallbacks keep rendering. */
.player__ambient-overlay {
  display: none;
}

.player__ambient.is-bitmap {
  inset: -26% -15.33%;
  border-radius: 0;
  filter: none;
  background: none; /* the canvas carries the glow now — no static radials behind it */
}

.player__ambient.is-bitmap .player__ambient-overlay {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

@media (prefers-reduced-motion: reduce) {
  .player__ambient {
    transition: none;
  }
}
</style>
