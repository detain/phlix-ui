/**
 * Music playback composable — gapless + crossfade, fully client-side.
 *
 * Drives two alternating `<audio>` elements whose `src` is a track's
 * server-minted **signed** `stream_url` (`/media/:id/stream?exp&sig`, the field
 * emitted by the server's `formatTrack`; see UI-3.6 / X8). No Bearer header is
 * needed — the signature authorizes the byte stream — so the URL works directly
 * as an `<audio src>`.
 *
 * Crossfade and gapless are implemented with NO server dependency:
 *   - **Gapless:** the next track's `stream_url` is pre-loaded onto the idle
 *     `<audio>` element (`preload='auto'`) so the swap at track-end is instant.
 *   - **Crossfade:** the idle element starts at `volume = 0` while the active
 *     element ramps down, stepping both volumes over `crossfadeDuration` so the
 *     two overlap-fade. The server `buildGaplessSegmentCommand` path is NOT used.
 *
 * Both settings are read live from {@link usePreferencesStore}, so the existing
 * crossfade/gapless settings UI finally takes effect.
 *
 * Volume, mute and repeat live HERE as refs (client-local posture — never sent
 * on the wire), because the two elements are `new Audio()` objects that never
 * enter the DOM: DOM queries can never reach them, so the controls must drive
 * this composable (finding 004). Every post-await write to shared state is
 * generation-guarded, and an interrupted crossfade pauses BOTH elements so no
 * ghost audio survives a mid-fade pause/stop/reload (finding 005).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ref, computed } from 'vue';
import type { MusicTrack } from '../types/music';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { ApiClient } from '../api/client';

/** Number of volume steps used to render a crossfade ramp. */
const CROSSFADE_STEPS = 20;

export interface MusicPlayerOptions {
  /**
   * Media API base for resolving a track's signed `stream_url` via `getTrack`
   * (relay-proxied on the hub). Called lazily, only when a track lacks its own
   * `stream_url` (e.g. album fast-path items).
   */
  apiBase: () => string;
  /**
   * Byte-stream base that prefixes the signed relative `/media/:id/stream` path
   * (mirrors `PlayerPage.streamUrlFor`: `directBase || apiBase`). On the media
   * server this is '' (same-origin); on the hub it is the selected server's own
   * public origin so audio bytes stream direct with native Range.
   */
  streamBase: () => string;
}

/** Repeat posture applied at the end of a track: stop, wrap the queue, replay current. */
export type MusicRepeatMode = 'off' | 'all' | 'one';

/**
 * useMusicPlayer — dual-`<audio>` gapless + crossfade playback.
 *
 * @param opts base resolvers ({@link MusicPlayerOptions}).
 */
export function useMusicPlayer(opts: MusicPlayerOptions) {
  const prefs = usePreferencesStore();

  // ---- Two audio elements (created lazily to avoid SSR / test issues) --------
  // PLAIN locals, deliberately NOT refs: a ref deep-wraps any object assigned to
  // it in a reactive PROXY, while the per-element event closures capture the RAW
  // instance. Under a ref, the handlers' `el !== activeEl()` identity guards
  // compared raw-vs-proxy and could NEVER match — silently dead-coding every
  // 'ended'/'timeupdate' reaction. Nothing in the public surface needs reactive
  // element state (playing/position/duration are their own refs).
  let elA: HTMLAudioElement | null = null;
  let elB: HTMLAudioElement | null = null;
  /** 0 = elA is audible, 1 = elB is audible. */
  let activeSlot: 0 | 1 = 0;

  /**
   * The exact `stream_url` we last assigned to each element via `el.src = …`
   * (as returned by {@link resolveSrc}). We compare against THIS — never the
   * `HTMLMediaElement.src` getter — to decide whether an element already holds
   * the track we want. The IDL `.src` getter returns the RESOLVED ABSOLUTE URL,
   * so on a same-origin media-server deployment (`streamBase()===''`, where
   * `resolveSrc` yields a RELATIVE path) `el.src` would never equal our relative
   * string and the reuse guard would always miss — re-`load()`ing (and thus
   * discarding) the pre-buffered idle element on every gapless/crossfade swap.
   * Tracking the assigned value keeps reuse robust to relative-vs-absolute.
   * WeakMap → no leak (entries collected with their element).
   */
  const loadedSrc = new WeakMap<HTMLAudioElement, string>();

  /** Assign `src` to `el`, (re)load it, and record what we loaded. */
  function setElementSource(el: HTMLAudioElement, src: string): void {
    el.src = src;
    el.load();
    loadedSrc.set(el, src);
  }

  /** True when `el` already holds exactly `src` (compared against the tracked value). */
  function elementHolds(el: HTMLAudioElement, src: string): boolean {
    return loadedSrc.get(el) === src;
  }

  function createAudioElement(): HTMLAudioElement {
    const el = new Audio();
    el.preload = 'none';
    // Persistent listeners: each element only reacts while it is the active one.
    el.addEventListener('timeupdate', () => onTimeUpdate(el));
    el.addEventListener('loadedmetadata', () => onLoadedMetadata(el));
    el.addEventListener('ended', () => onEnded(el));
    return el;
  }

  function getA(): HTMLAudioElement {
    if (!elA) elA = createAudioElement();
    return elA;
  }
  function getB(): HTMLAudioElement {
    if (!elB) elB = createAudioElement();
    return elB;
  }
  function activeEl(): HTMLAudioElement {
    return activeSlot === 0 ? getA() : getB();
  }
  function idleEl(): HTMLAudioElement {
    return activeSlot === 0 ? getB() : getA();
  }
  function swapSlots(): void {
    activeSlot = activeSlot === 0 ? 1 : 0;
  }

  // ---- Playback state --------------------------------------------------------
  const queue = ref<MusicTrack[]>([]);
  const currentTrack = ref<MusicTrack | null>(null);
  const currentIndex = ref(-1);
  const playing = ref(false);
  /** Playback position in seconds (timeupdate). */
  const position = ref(0);
  /** Total duration in seconds (loadedmetadata). */
  const duration = ref(0);
  const loading = ref(false);
  const error = ref<string | null>(null);
  /** True while a crossfade overlap is in progress. */
  const crossfading = ref(false);

  // ---- Volume / mute / repeat (client-local; never on the wire) ---------------
  // Finding 004: these MUST live here, not in DOM-queried elements — the audio
  // pair is created with `new Audio()` and never enters the document.
  /** User volume level 0..1 (mute is tracked separately so it restores). */
  const volume = ref(0.8);
  /** True while muted — overrides the level without discarding it. */
  const muted = ref(false);
  /** What happens when the current track ends: stop, wrap, or replay it. */
  const repeatMode = ref<MusicRepeatMode>('off');

  /** The level actually applied to elements right now (mute silences). */
  function effectiveVolume(): number {
    return muted.value ? 0 : volume.value;
  }

  /** Push the current level onto both live elements (null-safe: never force-create). */
  function applyVolume(): void {
    const v = effectiveVolume();
    if (elA) elA.volume = v;
    if (elB) elB.volume = v;
  }

  /** Set the playback volume (clamped to 0..1) and apply it to live audio. */
  function setVolume(next: number): void {
    volume.value = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 0));
    applyVolume();
  }

  /** Toggle silence without discarding the level — unmuting restores `volume`. */
  function toggleMute(): void {
    muted.value = !muted.value;
    applyVolume();
  }

  /** Set the repeat posture (the page cycles off → all → one through this). */
  function setRepeatMode(mode: MusicRepeatMode): void {
    repeatMode.value = mode;
  }

  const hasNext = computed(() => currentIndex.value >= 0 && currentIndex.value < queue.value.length - 1);
  const hasPrev = computed(() => currentIndex.value > 0);

  let crossfadeTimer: ReturnType<typeof setInterval> | null = null;

  /**
   * Cancel a running crossfade. When a fade WAS live, pause BOTH elements —
   * clearing only the interval left the fade-in element audible as a ghost
   * behind every mid-fade interruption (finding 005). When nothing was fading
   * the elements are deliberately left alone: a normal gapless advance must
   * NOT silence the outgoing element before its replacement starts.
   */
  function clearCrossfade(): void {
    const wasFading = crossfading.value || crossfadeTimer !== null;
    if (crossfadeTimer !== null) {
      clearInterval(crossfadeTimer);
      crossfadeTimer = null;
    }
    crossfading.value = false;
    if (wasFading) {
      if (elA) elA.pause();
      if (elB) elB.pause();
    }
  }

  // ---- Stream-URL resolution -------------------------------------------------
  /**
   * Resolve a playable, base-prefixed URL for `track`. Prefers the track's own
   * signed `stream_url`; falls back to `getTrack(id)` (which carries one) for
   * album fast-path items that have none. Returns '' if unresolvable.
   */
  async function resolveSrc(track: MusicTrack): Promise<string> {
    let url = track.streamUrl;
    if (!url) {
      try {
        const full = await new ApiClient({ baseUrl: opts.apiBase() }).getTrack(track.id);
        url = full.streamUrl;
      } catch {
        url = null;
      }
    }
    if (!url) return '';
    if (/^https?:\/\//.test(url)) return url;
    return `${opts.streamBase()}${url}`;
  }

  // ---- Event handlers (bound once per element) -------------------------------
  function onTimeUpdate(el: HTMLAudioElement): void {
    // While a crossfade is running the incoming (idle) element is the logical
    // "current" track, so track ITS position/duration (the transport bar must
    // reflect the new track, not the outgoing one) and never re-trigger a
    // crossfade mid-fade.
    if (crossfading.value) {
      if (el === idleEl()) {
        position.value = el.currentTime;
        if (isFinite(el.duration) && el.duration > 0) duration.value = el.duration;
      }
      return;
    }
    if (el !== activeEl()) return;
    position.value = el.currentTime;

    // Near-end crossfade trigger (crossfade on, next available). Repeat-one
    // opts OUT (finding 004): the boundary belongs to the replay, not a fade.
    if (
      prefs.crossfadeDuration > 0
      && repeatMode.value !== 'one'
      && hasNext.value
      && isFinite(el.duration)
      && el.duration > 0
    ) {
      const timeLeft = el.duration - el.currentTime;
      if (timeLeft > 0 && timeLeft <= prefs.crossfadeDuration) {
        void crossfadeToNext();
      }
    }
  }

  function onLoadedMetadata(el: HTMLAudioElement): void {
    if (el !== activeEl()) return;
    if (isFinite(el.duration)) duration.value = el.duration;
  }

  function onEnded(el: HTMLAudioElement): void {
    if (el !== activeEl()) return;
    // A crossfade already advanced the queue; ignore the tail element's end.
    if (crossfading.value) return;
    if (repeatMode.value === 'one') {
      // Restart the same track (finding 004: the repeat mode now reaches play).
      const gen = ++playGeneration;
      el.currentTime = 0;
      position.value = 0;
      void startPlayback(el, gen);
      return;
    }
    if (hasNext.value) {
      void advance(currentIndex.value + 1);
      return;
    }
    if (repeatMode.value === 'all' && queue.value.length > 0) {
      void advance(0); // wrap to the top instead of stopping (finding 004)
      return;
    }
    playing.value = false;
  }

  // ---- Transitions -----------------------------------------------------------
  /**
   * Play-intent generation token. Every intent (play/advance/fade) bumps it;
   * pause/stop/load bump it too so a SUPERSEDED intent's still-pending
   * `el.play()` cannot land `playing = true` after a later pause flipped the
   * UI to paused (audit finding 10b).
   */
  let playGeneration = 0;

  /**
   * Start `el` and reflect "playing" ONLY when the play actually began AND this
   * run is still the newest intent. A swallowed rejection (autoplay-blocked)
   * must leave the UI showing paused — the old code set `playing = true`
   * unconditionally right after `catch(() => {})`, contradicting its own comment
   * (audit finding 10a).
   */
  async function startPlayback(el: HTMLAudioElement, gen: number): Promise<void> {
    const started = await el.play().then(() => true, () => false);
    if (started && gen === playGeneration) playing.value = true;
  }

  /**
   * Hard-switch to `queue[index]` on the active element (immediate cut). Used
   * for explicit track selection, previous(), and gapless/no-crossfade advance.
   */
  async function playAt(index: number): Promise<void> {
    const track = queue.value[index];
    if (!track) return;
    const gen = ++playGeneration;
    clearCrossfade();
    const el = activeEl();
    loading.value = true;
    const src = await resolveSrc(track);
    // Re-check the generation AFTER every await (finding 005): a superseded
    // intent must never write src/state onto elements a newer intent owns.
    if (gen !== playGeneration) return;
    error.value = src === '' ? 'stream-unavailable' : null;
    setElementSource(el, src);
    el.volume = effectiveVolume();
    currentTrack.value = track;
    currentIndex.value = index;
    position.value = 0;
    duration.value = 0;
    await startPlayback(el, gen); // autoplay-blocked → UI stays paused
    if (gen !== playGeneration) return; // a newer intent owns loading now
    loading.value = false;
    void preloadNext();
  }

  /**
   * Advance to `index` honouring prefs: crossfade when `crossfadeDuration > 0`,
   * otherwise an immediate (gapless-preloaded) cut.
   */
  async function advance(index: number): Promise<void> {
    if (prefs.crossfadeDuration > 0) {
      await crossfadeTo(index);
    } else {
      await gaplessAdvance(index);
    }
  }

  /**
   * Gapless (crossfade-off) advance to `queue[index]`: consume the idle element
   * that {@link preloadNext} already pre-buffered with exactly this track — swap
   * it in rather than reloading the active element, so there is no load/decode
   * gap at the boundary. If it was NOT preloaded (gapless pref off, or the src
   * doesn't match) it is loaded onto the idle element now; either way the active
   * element is never reloaded, so a pre-buffered transition is instant.
   */
  async function gaplessAdvance(index: number): Promise<void> {
    const track = queue.value[index];
    if (!track) return;
    const gen = ++playGeneration;
    clearCrossfade();
    loading.value = true;
    const src = await resolveSrc(track);
    if (gen !== playGeneration) return; // superseded mid-resolve (finding 005)
    error.value = src === '' ? 'stream-unavailable' : null;

    const incoming = idleEl();
    const outgoing = activeEl();
    // Reuse the preloaded idle element when it already points at this track;
    // only (re)load when the preload is absent or stale. Compare against the
    // TRACKED assigned src (not the `.src` getter) so this stays correct when
    // `resolveSrc` returns a relative URL on a same-origin deployment.
    if (!elementHolds(incoming, src)) {
      setElementSource(incoming, src);
    }
    incoming.volume = effectiveVolume();
    outgoing.pause();
    outgoing.currentTime = 0;
    swapSlots();

    currentTrack.value = track;
    currentIndex.value = index;
    position.value = 0;
    duration.value = isFinite(incoming.duration) && incoming.duration > 0 ? incoming.duration : 0;
    await startPlayback(incoming, gen); // autoplay-blocked → UI stays paused
    if (gen !== playGeneration) return; // a newer intent owns loading now
    loading.value = false;
    void preloadNext();
  }

  /** Crossfade from the active track to the next track in the queue. */
  async function crossfadeToNext(): Promise<void> {
    if (!hasNext.value) return;
    await crossfadeTo(currentIndex.value + 1);
  }

  /**
   * Overlap-fade to `queue[index]`: bring the idle element up from volume 0
   * while the active element ramps down, stepping both over
   * `crossfadeDuration`. Both ramps are scaled to {@link effectiveVolume} so
   * the user's level/mute holds through the fade and it settles at the level.
   */
  async function crossfadeTo(index: number): Promise<void> {
    const track = queue.value[index];
    if (!track) return;
    // Re-entrancy guard set SYNCHRONOUSLY before any await. Multiple near-end
    // `timeupdate` events (and especially the album fast-path `getTrack` resolve,
    // which can outlast the ~250ms timeupdate cadence) would otherwise each pass
    // the guard and start a crossfade, overwriting `crossfadeTimer` and orphaning
    // the prior interval. Guarding here means only ONE crossfade runs at a time.
    if (crossfading.value) return;
    const gen = ++playGeneration;
    // Defensively clear any lingering interval before starting a new one.
    if (crossfadeTimer !== null) {
      clearInterval(crossfadeTimer);
      crossfadeTimer = null;
    }
    crossfading.value = true;

    const fadeOut = activeEl();
    const fadeIn = idleEl();

    loading.value = true;
    // Reuse a matching preload; otherwise resolve + load now. Compare against the
    // TRACKED assigned src (not the `.src` getter) so reuse stays correct when
    // `resolveSrc` returns a relative URL on a same-origin deployment.
    const src = await resolveSrc(track);
    if (gen !== playGeneration) {
      // Superseded mid-resolve (finding 005): the newer intent already owns the
      // elements (its own clearCrossfade paused both when a fade was live) —
      // we must not write src/volume/state onto them.
      crossfading.value = false;
      return;
    }
    if (!elementHolds(fadeIn, src)) {
      setElementSource(fadeIn, src);
    }
    error.value = src === '' ? 'stream-unavailable' : null;

    fadeIn.volume = 0;
    await startPlayback(fadeIn, gen); // autoplay-blocked → UI stays paused
    if (gen !== playGeneration) {
      // Same retirement rule after the play-await (finding 005): the fade-in
      // we just started must NOT be left audible behind a newer intent.
      fadeIn.pause();
      crossfading.value = false;
      return;
    }
    loading.value = false;

    // Advance logical state immediately (the fade-in element is now "current").
    // Read the fade-in element's duration NOW — `loadedmetadata` fired (or will
    // fire) on the idle element, which `onLoadedMetadata` ignores because it is
    // not `activeEl()` yet, and it won't re-fire after `swapSlots()`.
    currentTrack.value = track;
    currentIndex.value = index;
    position.value = 0;
    duration.value = isFinite(fadeIn.duration) && fadeIn.duration > 0 ? fadeIn.duration : 0;
    // `playing` reflects the actual start of the fade-in element (set by
    // `startPlayback` above on success) — not an unconditional flip.

    const dur = prefs.crossfadeDuration;
    const stepMs = Math.max(10, (dur * 1000) / CROSSFADE_STEPS);
    let step = 0;
    crossfadeTimer = setInterval(() => {
      if (gen !== playGeneration) {
        // Superseded mid-fade (finding 005): cancel and silence BOTH sides — a
        // detached ramp must never keep writing elements a newer intent owns.
        clearCrossfade();
        return;
      }
      step += 1;
      const p = Math.min(1, step / CROSSFADE_STEPS);
      const base = effectiveVolume();
      fadeOut.volume = Math.max(0, base * (1 - p));
      fadeIn.volume = Math.min(base, base * p);
      if (step >= CROSSFADE_STEPS) {
        clearInterval(crossfadeTimer as ReturnType<typeof setInterval>);
        crossfadeTimer = null;
        fadeOut.pause();
        fadeOut.currentTime = 0;
        fadeOut.volume = base;
        swapSlots();
        crossfading.value = false;
        // Metadata may only have arrived after the swap — make sure `duration`
        // reflects the now-active (fade-in) element.
        if (isFinite(activeEl().duration) && activeEl().duration > 0) {
          duration.value = activeEl().duration;
        }
        void preloadNext();
      }
    }, stepMs);
  }

  /**
   * Pre-load the next track's resolved `stream_url` onto the idle element so a
   * gapless (or crossfade) transition is instant. No-op when gapless is off.
   */
  async function preloadNext(): Promise<void> {
    if (!prefs.gaplessEnabled || !hasNext.value) return;
    const next = queue.value[currentIndex.value + 1];
    if (!next) return;
    const gen = playGeneration;
    const src = await resolveSrc(next);
    if (src === '') return;
    // (finding 005) a newer intent owns the elements now — do not clobber them.
    if (gen !== playGeneration) return;
    const el = idleEl();
    el.preload = 'auto';
    setElementSource(el, src);
  }

  // ---- Public API ------------------------------------------------------------

  /** Load a track list as the playback queue. Resets playback state. */
  function loadTracks(tracks: MusicTrack[]): void {
    playGeneration++; // retire any in-flight play intent
    clearCrossfade();
    // A superseded queue must silence LIVE audio, not just reset state
    // (finding 005: the old version left a playing element behind the new queue).
    if (elA) elA.pause();
    if (elB) elB.pause();
    loading.value = false; // a retired intent must not strand the spinner
    queue.value = [...tracks];
    currentTrack.value = null;
    currentIndex.value = -1;
    playing.value = false;
    position.value = 0;
    duration.value = 0;
    error.value = null;
  }

  /**
   * Start or resume playback.
   * - `play(track)` plays that queue track (resumes if already current).
   * - `play()` resumes the current track, or starts the queue from the top.
   */
  async function play(track?: MusicTrack): Promise<void> {
    if (track) {
      const idx = queue.value.findIndex((t) => t.id === track.id);
      if (idx === -1) return;
      if (currentTrack.value?.id === track.id) {
        const gen = ++playGeneration;
        await startPlayback(activeEl(), gen);
        return;
      }
      await playAt(idx);
      return;
    }
    if (currentTrack.value) {
      const gen = ++playGeneration;
      await startPlayback(activeEl(), gen);
      return;
    }
    if (queue.value.length > 0) await playAt(0);
  }

  /** Pause every live element and clear the playing state. */
  function pause(): void {
    playGeneration++; // a pending play() resolution must not resurrect "playing"
    clearCrossfade();
    // During a crossfade the ACTIVE slot still holds the OUTGOING element —
    // pausing only it left the fade-in audible behind a paused-looking UI
    // (finding 005). Null-safe: pausing must never force-create elements.
    if (elA) elA.pause();
    if (elB) elB.pause();
    loading.value = false;
    playing.value = false;
  }

  /** Toggle play/pause for the current track. */
  async function toggle(): Promise<void> {
    if (playing.value) pause();
    else await play();
  }

  /** Stop playback and reset position/queue pointer. */
  function stop(): void {
    clearCrossfade();
    playGeneration++; // retire any in-flight play intent
    // Null-safe (finding 005): stopping must not FORCE-CREATE elements just to
    // silence them; both live elements are paused and cleared when present.
    if (elA) {
      elA.pause();
      elA.src = '';
      loadedSrc.set(elA, '');
    }
    if (elB) {
      elB.pause();
      elB.src = '';
      loadedSrc.set(elB, '');
    }
    loading.value = false;
    playing.value = false;
    position.value = 0;
    duration.value = 0;
    currentTrack.value = null;
    currentIndex.value = -1;
  }

  /** Skip to the next track (crossfades when the pref is set). */
  async function next(): Promise<void> {
    if (!hasNext.value) return;
    await advance(currentIndex.value + 1);
  }

  /** Go to the previous track (immediate cut). */
  async function previous(): Promise<void> {
    if (!hasPrev.value) return;
    await playAt(currentIndex.value - 1);
  }

  /**
   * Remove a track from the queue (finding 004: the page's remove button was a
   * dead no-op). Removing a queued track just shrinks the queue; removing the
   * CURRENT track retires playback, silences live audio, and advances to
   * whatever now occupies the same slot — or stops when the queue empties.
   */
  function removeTrack(id: string): void {
    const idx = queue.value.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const wasCurrent = idx === currentIndex.value;
    queue.value.splice(idx, 1);
    if (idx < currentIndex.value) currentIndex.value -= 1;
    if (!wasCurrent) return;
    playGeneration++; // retire the current playback intent
    clearCrossfade();
    if (elA) elA.pause();
    if (elB) elB.pause();
    loading.value = false;
    playing.value = false;
    if (queue.value.length === 0) {
      currentTrack.value = null;
      currentIndex.value = -1;
      position.value = 0;
      duration.value = 0;
      return;
    }
    void playAt(Math.min(idx, queue.value.length - 1));
  }

  /**
   * Reorder the queue by moving `id` `delta` slots (±1 from the page's arrows).
   *
   * Finding ui-player-083 / S-player-045: the queue had no reorder surface at
   * any width, and the mobile CSS hid the only list it had. Reordering is
   * queue-state, so it lives here and not as a page-side `queue.value.splice`
   * (the S-ui-player-03 law: controls drive the composable, not DOM fiction).
   *
   * Playback is untouched — no element is reloaded and no play intent is
   * retired, because a reorder is not a new track request. The only state that
   * can go stale is `currentIndex`, which points at a SLOT: it is re-derived
   * from the current track's id so it keeps naming the same track wherever the
   * move lands it.
   */
  function moveTrack(id: string, delta: number): void {
    const from = queue.value.findIndex((t) => t.id === id);
    if (from === -1 || delta === 0) return;
    const to = Math.max(0, Math.min(queue.value.length - 1, from + delta));
    if (to === from) return;
    const currentId = currentTrack.value?.id;
    const [track] = queue.value.splice(from, 1);
    queue.value.splice(to, 0, track);
    if (currentId) {
      const idx = queue.value.findIndex((t) => t.id === currentId);
      if (idx !== -1) currentIndex.value = idx;
    }
  }

  /**
   * Seek to an absolute position (seconds) on the LOGICAL current element.
   *
   * During a crossfade the logical "current" track is the INCOMING (idle-slot)
   * element — `onTimeUpdate` takes position/duration from it — so the old
   * unconditional write to the active slot landed on the dying outgoing
   * element, and the next fade-in timeupdate rubber-banded the transport thumb
   * back to the incoming track's old position (finding ui-player-024). Target
   * the same element the position display follows.
   */
  function seek(seconds: number): void {
    if (isFinite(seconds) && seconds >= 0) {
      (crossfading.value ? idleEl() : activeEl()).currentTime = seconds;
      position.value = seconds;
    }
  }

  /** Tear down elements + timers (call from onUnmounted). */
  function dispose(): void {
    clearCrossfade();
    if (elA) { elA.pause(); elA.src = ''; loadedSrc.set(elA, ''); }
    if (elB) { elB.pause(); elB.src = ''; loadedSrc.set(elB, ''); }
  }

  return {
    // State
    queue,
    currentTrack,
    currentIndex,
    playing,
    position,
    duration,
    loading,
    error,
    crossfading,
    volume,
    muted,
    repeatMode,
    // Computed
    hasNext,
    hasPrev,
    // Methods
    loadTracks,
    play,
    pause,
    toggle,
    stop,
    next,
    previous,
    removeTrack,
    moveTrack,
    seek,
    setVolume,
    toggleMute,
    setRepeatMode,
    dispose,
  };
}
