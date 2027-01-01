<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * MiniPlayer (R3.7) — the persistent docked mini-player.
 *
 * Mounted ONCE at the app shell (sibling of <RouterView>) so it survives route
 * changes. Driven entirely by the singleton `usePlayerStore`: it shows only when
 * `miniPlayer` is on and there is a current media + a playable source (direct
 * `streamUrl` and/or a transcoded `hlsMasterUrl`), plays its OWN
 * <video> from the stored position (so playback continues across navigation),
 * mirrors play/pause with the store both ways, and offers play/pause · expand ·
 * close. Expand emits the media id for the host to navigate to the full player;
 * close stops + clears via `store.closePlayer()`.
 *
 * The route-leave trigger that calls `store.showMiniPlayer()` lives in the
 * PlayerPage integration (R3.9); this component just renders the dock when asked.
 */
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useSyncPlayStore, SYNC_DRIFT_THRESHOLD_SECONDS } from '../stores/useSyncPlayStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import type { UseResumeReporter } from '../composables/useResumeReporter';
import Icon from './Icon.vue';
import { useMessages } from '../composables/useMessages';
import { useMediaApiBase, useMediaDirectBase } from '../composables/useApiBase';
import { attachHls } from './player/hls-playback';
import type { HlsHandle } from './player/hls-playback';
import { useImageSrc } from '../composables/useImageSrc';
// phlix-ui__player::S-player-017 (findings ui-player-025/ui-player-065): the
// shared quantization law the full player encodes as `displayPosition`.
import { useQuantizedProgress } from '../composables/useQuantizedSeconds';
// phlix-ui__player::S-player-005 (finding ui-player-004): the failure ladder's
// one-shot recovery leg re-mints the signed stream URL through the same media
// detail endpoint PlayerPage's remint seam (phlix-ui-player-044) uses.
import { ApiClient } from '../api/client';
import type { MediaItem } from '../types/media-item';
// phlix-ui__player::S-player-004 (finding ui-player-012): the vFocusable binding
// below auto-resolves `v-focusable` in this template (<script setup> convention,
// the BrowsePage/PhlixApp idiom). Stamping is gated app-wide (S-ui-pages-24
// seam), so on a plain web host the dock renders byte-identical to before.
import { focusable as vFocusable } from '../directives/focusable';

/**
 * S-player-004 (finding ui-player-012) — the dock's D-pad registration.
 *
 * The dock is mounted at the SHELL (`PhlixApp.vue`, sibling of `<RouterView>`),
 * so it is on screen over every route, while the Player's own shortcut map is
 * mounted on exactly one of them. On Browse the corner video therefore
 * responded to no key at all: its four controls were `@click`-only and never
 * entered `focusableRegistry`, so `useSpatialNav`'s `liveCandidates()` had
 * nothing to walk TO — the geometry was not rejecting the dock, it could not
 * see it. Registering them makes the dock a D-pad surface on every route, and
 * Enter/Space activates a focused `<button>` natively, so no key handler and no
 * Media Session fallback is needed here.
 *
 * The order band sits ABOVE every page-local band on purpose (BrowsePage rails
 * top out at `20 + i` over a handful of rows, Search/Detail actions at 0-1):
 * `focusFirst()` resolves the registry by `data-focus-order` ascending, and a
 * viewer entering a route must still land in the PAGE, not on the overlay.
 * The dock is reached by walking to it, exactly as a pointer user reaches it.
 * The four values are a stable identity (no per-render object literal), so the
 * directive's `updated` hook never re-applies them on the 4 Hz `timeupdate`
 * re-render this component does.
 */
const DOCK_FOCUS = {
  play: { group: 'miniplayer', order: 90 },
  favorite: { group: 'miniplayer', order: 91 },
  expand: { group: 'miniplayer', order: 92 },
  close: { group: 'miniplayer', order: 93 },
  // S-player-005: the unavailable notice's escape hatch is a control too — on a
  // remote-only host a pointer-less viewer must be able to reach the full player
  // from the dead state, or the affordance is decoration.
  openFull: { group: 'miniplayer', order: 94 },
};

/** S241: image URLs in a media payload are ROOT-RELATIVE server paths (`/api/v1/artwork/…`),
 *  so bound verbatim they resolve against the HUB origin instead of the selected server's
 *  relay-proxy base. Resolve every image binding through this seam; absolute CDN URLs and
 *  `blob:`/`data:` values pass through byte-for-byte. */
const { imgSrc } = useImageSrc();

const emit = defineEmits<{ (e: 'expand', id: string): void }>();

const player = usePlayerStore();
// S-ui-player-05 (phlix-ui-player-007): the dock is a LIVE SyncPlay surface.
// Room membership and the 5s report timer survive a Player unmount behind the
// dock; the dock must feed the position (else the group broadcasts a frozen
// anchor) and apply inbound play/pause/seek (else remote commands die unseen).
const syncPlay = useSyncPlayStore();
const { t } = useMessages();
const videoRef = ref<HTMLVideoElement | null>(null);
const hlsHandle = ref<HlsHandle | null>(null);

// The shell-mounted resume reporter (provided by `PhlixApp`) — the SAME instance
// the full Player injects, so a title watched to its end in the persistent dock
// sends its finish signal on the live server session too (S30). The dock is a
// child of `PhlixApp`'s template, below the `provide('resumeReporter', …)`, so this
// resolves to the shared reporter that owns the live session id (never a second
// instance). Absent in standalone/test mounts (no provider) → `onEnded` skips it.
const resumeReporter = inject<UseResumeReporter | null>('resumeReporter', null);
/** Single-fire latch for the end-of-playback finish signal; re-armed when the dock's
 *  current item changes (below) so replay / next episode can finish again. */
let finishSignaled = false;

/**
 * phlix-ui__player::S-player-005 (finding ui-player-004) — the dock's failure ladder.
 *
 * The dock persists across routes carrying watch-time-minted SIGNED URLs; when one
 * expires, or the network drops, or hls.js reports a fatal, playback died with ZERO
 * feedback — and because a frozen <video> fires no `pause` event, `store.playing`
 * stayed true and the chip kept looking live. The full Player has a recovery ladder
 * (PlayerPage's capture-phase remint seam, phlix-ui-player-044, then Player.vue's
 * transcode fallback); the dock had none. Three legs now, in escalation order:
 *
 *   1. A fatal HLS error (attachHls's `onError`) gets ONE bounded re-resolve of the
 *      signed direct URL through the store mint (`remintStreamUrl`). The dock never
 *      sets `transcodeNeeded` — it has no transcode machinery, and starting a job is
 *      the full Player's escalation, not the dock's.
 *   2. A <video> MediaError (the element's own `error` event — the terminal signal
 *      for a direct-play death, an expired URL, or a re-mint that came back dead)
 *      logs the code, forces `playing=false`, and raises the 'unavailable' affordance
 *      offering open-full-player, where the real ladder lives. While the dock owns a
 *      live master this same event is leg 1's trigger (r1: on the native-HLS branch
 *      `attachHls`'s `onError` rides the identical element event), so it enters the
 *      recovery instead of terminating it.
 *   3. A spent/failed re-resolve (leg 1's recovery exhausted) ALSO raises the
 *      affordance, so the ladder always terminates in honest feedback, never a freeze.
 *
 * Both latches re-arm when the docked item changes (the `current?.id` watcher below),
 * exactly like PlayerPage resets `remintAttempted` per `load()` — a fresh title earns
 * a fresh recovery chance.
 */
/** True once the dock is in its terminal 'unavailable' state (renders the affordance). */
const unavailable = ref(false);
/** One-shot gate for the signed-URL re-resolve; re-armed on a docked-item change. */
let remintAttempted = false;
/** True while a re-resolve is in flight. The native-HLS branch of `attachHls` puts its
 *  own `onError` on the SAME element `error` event this dock binds, so one fatal reaches
 *  leg 1 twice; without this the second arrival would hit the spent gate and terminate
 *  the ladder while its own recovery is still running. */
let reminting = false;

// Per-user favorite state (Feature 16.2). A SINGLE compact favorite toggle in the
// dock (NOT the ThumbRating widget — the dock stays compact) bound to the current
// item. The store keeps no global apiBase, so each call is threaded the MEDIA-scoped
// base (M-UI-10) — server-scoped user-item data rides the same base as the media it
// annotates, which on hub-hosted mounts is the relay-proxy base, not the app-own one.
//
// No hydrate here: the item shown in the dock is the one the full Player/PlayerPage
// already set + hydrated into the store (Player.vue onMounted/watch + PlayerPage),
// so reading `store.isFavorite(id)` reflects that without a redundant double-fetch.
const userItemData = useUserItemDataStore();
const mediaApiBase = useMediaApiBase();
// S-player-005: the re-minted signed URL is prefixed with the SAME base law
// PlayerPage's streamUrlFor uses — direct origin first, relay proxy as fallback
// (S247: the relay carries the byte stream, direct is a bandwidth preference).
const directBase = useMediaDirectBase();

/** Favorited state of the current dock item per the store (false when unknown). */
const isFavorited = computed(() => (player.current ? userItemData.isFavorite(player.current.id) : false));

/** Flip the favorite for the current item (optimistic + rollback + one write in the store). */
function toggleFavorite(): void {
  const id = player.current?.id;
  if (!id) return;
  void userItemData.toggleFavorite(id, mediaApiBase.value);
}

const visible = computed(() => player.miniPlayer && !!player.current && (!!player.streamUrl || !!player.hlsMasterUrl));
/**
 * ui-player-069 (S-player-034): at most ONE attacher per master. `visible` says
 * the dock should show; this says the dock may TAKE the master. While the full
 * Player is mounted it owns the element (PlayerPage shows one surface at a
 * time), and during an expand handoff both elements genuinely exist for a tick
 * — Player's onMounted runs before PlayerPage.load()'s hideMiniPlayer() — so a
 * master alone cannot pick the owner. The bit is mount state on the store, not
 * a second `v-if`: the dock keeps rendering its poster/direct src while the
 * Player is up; it just never attaches a second hls.js to the same playlist.
 */
const mayAttachHls = computed(() => !player.fullPlayerMounted);
const title = computed(() => player.current?.name ?? '');
/**
 * ui-player-025 (S-player-017): the dock's fill, quantized. `player.progress`
 * rides the raw store position, which `onTimeUpdate` rewrites ~4×/s, and the
 * store's `progress` computed therefore changed identity on every tick — so the
 * root template of a component mounted at the SHELL re-rendered four times a
 * second over every route for the life of the session. The fill is a few pixels
 * wide, so it is fed the 2%-step/1-Hz line of the shared quantization law
 * (`useQuantizedSeconds`): between display steps the computed holds its identity
 * and Vue never queues the render. `scaleX` keeps its CSS transition, so the
 * coarser value still reads as smooth motion rather than as a jankier bar.
 */
const progressPct = useQuantizedProgress(
  () => player.progress,
  () => player.duration,
);

// S-ui-player-05 (phlix-ui-player-007): inbound commands reach the dock.
// Mirrors Player.vue's session watcher — apply state, feed the position, and
// drift-correct onto the committed anchor. Gated on `visible`: while the full
// Player is mounted it owns the element (PlayerPage shows one surface at a
// time); the dock's copy would be a second pair of hands on the same media.
watch(
  () => syncPlay.currentSession,
  (session) => {
    if (!visible.value) return;
    if (!session) return;
    const v = videoRef.value;
    if (!v) return;
    if (session.state === 'playing') {
      void v.play()?.catch(() => {});
      player.play();
    } else if (session.state === 'paused') {
      v.pause();
      player.pause();
    }
    syncPlay.updateLocalPosition(v.currentTime);
    // driftAmount is 0 for paused/waiting (the store's law), so this only moves
    // the element when a playing group and this element genuinely disagree.
    if (Math.abs(syncPlay.driftAmount) > SYNC_DRIFT_THRESHOLD_SECONDS) {
      const target = Math.min(v.duration || session.playbackPosition, Math.max(0, session.playbackPosition));
      v.currentTime = target;
      player.updateProgress(target, v.duration || player.duration);
    }
  },
);

function onLoadedMetadata(): void {
  const v = videoRef.value;
  if (!v) return;
  v.volume = player.volume;
  v.muted = player.muted;
  v.playbackRate = player.rate;
  // resume the same spot the full player left off
  if (player.position > 0 && (!v.duration || player.position < v.duration)) v.currentTime = player.position;
  if (player.playing) void v.play()?.catch(() => {});
}
function onPlay(): void {
  player.play();
  // S-ui-player-05 (phlix-ui-player-008, dock arm): echo-suppressed broadcast —
  // inert unless the group's committed state disagrees with this element.
  syncPlay.notifyTransportCommand('', 'play');
}
function onPause(): void {
  player.pause();
  syncPlay.notifyTransportCommand('', 'pause');
}
function onTimeUpdate(): void {
  const v = videoRef.value;
  if (!v) return;
  player.updateProgress(v.currentTime, v.duration);
  // S-ui-player-05 (phlix-ui-player-007): the report feed. Without this the
  // still-running timer kept broadcasting the position the Player had when it
  // unmounted — the room watched a statue.
  if (syncPlay.isInRoom) syncPlay.updateLocalPosition(v.currentTime);
}
/** End of playback in the dock — tell the server this item finished so it leaves
 *  continue-watching (S30). Reuses the SAME shell reporter (and its live session)
 *  the full Player uses. Guarded to fire once per playback-end via `finishSignaled`
 *  (re-armed on a dock-item change); best-effort — the reporter no-ops when logged
 *  out / no session and swallows its own failures, so this never disturbs the dock. */
function onEnded(): void {
  if (finishSignaled) return;
  finishSignaled = true;
  void resumeReporter?.finish();
}
function togglePlay(): void {
  const v = videoRef.value;
  if (!v) return;
  if (v.paused) void v.play()?.catch(() => {});
  else v.pause();
}
function expand(): void {
  if (player.current) emit('expand', player.current.id);
}
function close(): void {
  // S506 — flush the final position BEFORE `closePlayer()` nulls `player.current`,
  // so `reportFinal()` reads the live tail rather than falling back to the last
  // retained checkpoint. The dock is mounted once in the shell (its `onBeforeUnmount`
  // fires only at app teardown), so this close/quit handler is the path that must flush.
  void resumeReporter?.reportFinal?.();
  player.closePlayer();
}

/** Enter the terminal 'unavailable' state: stop claiming to play, show the affordance. */
function markUnavailable(): void {
  // A frozen element fires no `pause`, so `player.pause()` is what breaks the
  // live-looking-chip lie: it flips `playing=false` (and saves the resume tail).
  player.pause();
  unavailable.value = true;
}

/**
 * The <video> element's own `error` event — the terminal arm of the ladder.
 *
 * `MediaError.code` is the diagnostic the finding says was never surfaced (2 network,
 * 3 decode, 4 unsupported — the same 3/4 + pre-first-frame 2 shape PlayerPage treats as
 * a possibly-expired signed URL). On a DIRECT-play death (no master in the store) the
 * dock does NOT re-mint here: the element hands off to the full Player (which owns
 * PlayerPage's remint + transcode ladder) via the affordance, exactly as the finding
 * prescribes. The HLS arm is the one that gets a bounded re-resolve, because there the
 * dock is the sole live surface.
 *
 * r1 (S-player-005 verdict): while the dock OWNS a live master, this event is the
 * SAME fatal `attachHls`'s `onError` routes into leg 1 — on the native-HLS branch
 * both listeners sit on this one element event, and Vue's `@error` is registered
 * first (the element renders before the post-flush attach runs). Raising the
 * terminal affordance here would therefore cancel the recovery before its fetch
 * ever lands, so the dock-owned-master case defers to the ladder instead. The
 * defer is gated on `mayAttachHls` (ui-player-069 ownership, same term the attach
 * watcher uses): while the full Player holds the master the dock must not spend
 * the one-shot gate, nor `pause()` out from under the surface that owns the
 * element. Once the master is gone (direct playback, or a re-mint that came back
 * dead) this is the terminal rung again, and a spent gate inside `remintStreamUrl`
 * still terminates in the affordance — the ladder can stall, but never loop.
 */
function onVideoError(): void {
  const code = videoRef.value?.error?.code;
  // ui-player-004: the code is the point — the dock previously killed playback
  // with zero feedback. Same channel + shape as Player.vue's play-rejection debug.
  console.debug('[phlix-ui] MiniPlayer: media error', code ?? 'unknown');
  if (player.hlsMasterUrl && mayAttachHls.value) {
    remintStreamUrl();
    return;
  }
  markUnavailable();
}

/**
 * One bounded re-resolve of the signed stream URL via the store mint (leg 1).
 *
 * A fatal HLS error is, from the client side, indistinguishable from an expired
 * watch-time-minted URL — so ask the media detail endpoint once more for a fresh
 * `stream_url` and write it into the store (`player.streamUrl`), releasing the
 * dead handle BEFORE the swap so the dock reloads on the freshly-minted direct
 * stream. The order is the cure (r1 verdict, native-HLS branch): the master
 * watcher runs `flush: 'post'` — after Vue has already patched `:src` — so a
 * handle left alive across the swap means its teardown (`hls-playback.ts:371-377`:
 * `removeAttribute('src')` + `load()` on the native branch) erases the URL that
 * was just written. Destroying first makes that teardown a no-op on both branches.
 * This NEVER sets `transcodeNeeded` and never POSTs a transcode: recovery in
 * the dock is a URL re-mint, not a job start. If the re-resolve itself fails (or the
 * gate is already spent), the affordance comes up so the ladder terminates honestly.
 */
function remintStreamUrl(): void {
  const id = player.current?.id;
  // A re-resolve already in flight owns the one gate — a second fatal arriving on
  // the same element event (the native branch's own `onErr`) must not spend it a
  // second time, and must not terminate either: the first attempt decides.
  if (reminting) return;
  if (!id || remintAttempted) {
    markUnavailable();
    return;
  }
  remintAttempted = true;
  reminting = true;
  // The dock is the sole live surface on this arm, so the element froze: reflect that
  // now; a successful re-mint reloads and the user's next play resumes from the store.
  player.pause();
  void (async () => {
    try {
      const base = directBase.value || mediaApiBase.value;
      const client = new ApiClient({ baseUrl: mediaApiBase.value });
      const res = await client.get<{ item?: MediaItem }>(`/api/v1/media/${encodeURIComponent(id)}`);
      const fresh = res?.item?.stream_url;
      // Same id still docked, and a minted URL came back — swap the store's stream
      // URL (prefixed on the direct-first base like PlayerPage.streamUrlFor) and drop
      // the dead master so the dock reloads on the fresh direct stream.
      if (player.current?.id !== id || !fresh) throw new Error('dock re-mint unavailable');
      // Release BEFORE the swap (see the docblock): the handle dies, its element
      // listeners die with it, and the post-flush watcher finds nothing left to
      // tear down once the master write clears — so the fresh `:src` survives.
      hlsHandle.value?.destroy();
      hlsHandle.value = null;
      player.streamUrl = /^https?:\/\//.test(fresh) ? fresh : `${base}${fresh}`;
      player.hlsMasterUrl = '';
      // Recovery won the race the element error started: if the affordance was
      // already up when the re-mint landed, the dead state is no longer true.
      unavailable.value = false;
    } catch {
      // Recovery spent — the ladder's terminal rung.
      markUnavailable();
    } finally {
      reminting = false;
    }
  })();
}

/**
 * Monotonic setup-generation token (mirrors PhotoViewPage's `loadSeq`): a
 * hide→show while an attach is in flight overlaps two setupHls runs, and only
 * the NEWEST run may own `hlsHandle`. Without the token the first run passed
 * the post-await re-check (visible again, same URL) and installed, then the
 * second run overwrote `hlsHandle` and the first segment-fetcher was orphaned
 * alive. Every superseded run destroys its own handle after the await and
 * returns without assigning; teardown bumps the token too, so an in-flight-at-
 * unmount install self-destroys instead of stranding a fetcher on a dead dock.
 */
let setupSeq = 0;

/** Set up HLS playback via hls.js when hlsMasterUrl is persisted from a transcoded session. */
async function setupHls(): Promise<void> {
  const v = videoRef.value;
  if (!v || !player.hlsMasterUrl) return;
  const seq = ++setupSeq;
  const masterUrl = player.hlsMasterUrl;
  // Destroy any previous handle before creating a new one.
  hlsHandle.value?.destroy();
  hlsHandle.value = null;
  try {
    const handle = await attachHls(v, masterUrl, {
      startPosition: player.position,
      onReady: () => {
        const video = videoRef.value;
        if (!video) return;
        video.volume = player.volume;
        video.muted = player.muted;
        video.playbackRate = player.rate;
        if (player.playing) void video.play()?.catch(() => {});
      },
      // S-player-005 (ui-player-004): a fatal hls.js error was swallowed whole — the
      // dock froze silently. Route it into the ladder's one-shot re-mint, but ONLY
      // while this run still owns the master (the same ownership terms as the
      // post-await re-check): a superseded run's late fatal must not spend the newer
      // session's recovery gate. Handle release is `remintStreamUrl`'s job, not this
      // callback's: only the MSE branch destroys its own instance before calling
      // through (hls-playback.ts:529-533) — the NATIVE branch leaves the handle (and
      // its element listeners) live, so the swap has to release it itself.
      onError: () => {
        if (seq !== setupSeq || player.hlsMasterUrl !== masterUrl) return;
        remintStreamUrl();
      },
    });
    // `attachHls` awaits (manifest load). During that window this run can go stale
    // three ways: a newer setupHls superseded it (`seq !== setupSeq`), the dock
    // unmounted (teardown bumps the token), or it hid / the stream changed — the
    // hide-branch destroyed `hlsHandle` while it was still null, so installing
    // now would strand a LIVE segment-fetcher with no owner. A stale run discards
    // its own handle instead of assigning.
    if (seq !== setupSeq || !visible.value || !mayAttachHls.value || player.hlsMasterUrl !== masterUrl) {
      handle.destroy();
      return;
    }
    hlsHandle.value = handle;
  } catch {
    // attachHls rejects when the browser supports neither MSE nor native HLS
    // (hls-playback.ts). A rejected attach owns NO handle, so there is nothing
    // to destroy and nothing to install; without this catch the rejection
    // escaped the async watch/onMounted callbacks as an unhandled promise
    // rejection. The dock degrades to its poster exactly like the native-HLS
    // branch above, and a newer run supersedes via the seq law unchanged.
    return;
  }
}

/** Watch [visible, hlsMasterUrl] to attach/tear down HLS.
 *  flush:'post' — the dock's <video> lives inside `v-if="visible"`: the default
 *  pre-flush would run this callback BEFORE the re-show render remounts the element,
 *  so `setupHls` would read a null `videoRef` and silently drop the attach (the
 *  hide→show overlap the generation guard above owns could then never even spawn
 *  the second run). After the render the element is there, and the generation
 *  token keeps the newest run the sole owner of `hlsHandle`.
 *
 *  phlix-ui-player-002/003 rewrite of the trigger + gate:
 *  - The gate is the MASTER alone. The old `hlsMasterUrl && !streamUrl`
 *    condition encoded a state production never yields (PlayerPage.setCurrent
 *    always carries a direct URL; useHlsTranscode.start:451 persists the master
 *    beside it), so the dock never attached a real session. A master means
 *    "play this via hls.js" — hls.attachMedia owns the element from there.
 *  - Keyed on the master itself, not just `visible`: a queue advance that
 *    clears a stale master while the dock stays open (003) must tear the live
 *    handle down — `visible` alone never changed, so the old watcher left a
 *    previous item's segment-fetcher bleeding into the next session. In-flight
 *    runs self-destroy via setupHls's own post-await equality guard.
 *  - ui-player-069: keyed on `mayAttachHls` as well, and it tears down on that
 *    signal alone. The full Player mounting mid-attach is the same class of
 *    event as the master going away — the dock loses ownership of the stream —
 *    so the live handle must die here rather than keep fetching beside the
 *    Player's own instance. */
watch(
  () => [visible.value, player.hlsMasterUrl, mayAttachHls.value] as const,
  async ([vis, master, mayAttach]) => {
    if (!vis || !master || !mayAttach) {
      // Tear down HLS when hiding, when the master goes away, or when the full
      // Player takes ownership — the handle keeps fetching segments if left
      // alive.
      hlsHandle.value?.destroy();
      hlsHandle.value = null;
      return;
    }
    await setupHls();
  },
  { flush: 'post' },
);

// Also try to attach on mount in case visible + master were already true
// (e.g. store state restored, or the dock mounts mid-transcode-session).
// No `!streamUrl` condition (phlix-ui-player-002): the production pair has both.
// `mayAttachHls` (ui-player-069): a dock mounting while a full Player is up
// renders, but the Player owns the master — it never attaches here.
onMounted(async () => {
  if (visible.value && player.hlsMasterUrl && mayAttachHls.value) {
    await setupHls();
  }
});

// Re-arm the finish latch when the docked item changes (replay / next episode /
// the user starts another title in the dock) so each item can send its own
// end-of-playback finish signal. Mirrors Player.vue's per-source reset.
// S-player-005: the same per-source reset re-arms the failure ladder — a fresh
// title is a fresh stream with a fresh signed URL, so it earns its own one-shot
// recovery chance and drops any prior 'unavailable' state.
watch(
  () => player.current?.id,
  () => {
    finishSignaled = false;
    unavailable.value = false;
    remintAttempted = false;
    reminting = false;
  },
);

// reflect a store play/pause (e.g. from OS media keys) onto the mini element
watch(
  () => player.playing,
  (p) => {
    const v = videoRef.value;
    if (!v) return;
    if (p && v.paused) void v.play()?.catch(() => {});
    else if (!p && !v.paused) v.pause();
  },
);

// External transport command bus (R-player-seam) — a host outside the Vue tree
// (Electron tray / media keys, TV remotes) pushes a seek intent onto the store.
// When the mini-player is the live element owner, apply it to OUR element clamped
// to [0, duration] and push the new position into the store (mirroring how
// onTimeUpdate keeps the store in sync), so seek works whether the full player or
// the dock is on screen.
watch(
  () => player.lastCommand,
  (cmd) => {
    const v = videoRef.value;
    if (!cmd || !v) return;
    const target = cmd.type === 'seekTo' ? cmd.value : player.position + cmd.value;
    const dur = v.duration && v.duration > 0 ? v.duration : player.duration;
    const clamped = dur > 0 ? Math.min(dur, Math.max(0, target)) : Math.max(0, target);
    v.currentTime = clamped;
    player.updateProgress(clamped, v.duration || undefined);
    // S-ui-player-05 (phlix-ui-player-015, dock arm): a bus seek is a user intent,
    // so the room must hear it — mirror of Player.seekTo's store-routed broadcast.
    // Without this the dock jumped locally while the group stayed anchored, and the
    // 5 s re-pull drift-corrected the user's seek back toward the stale anchor.
    // Echo-suppressed by the store's guard: a move onto the committed anchor (or a
    // re-entry reacting to this send) fails shouldBroadcastSyncPlayCommand, so the
    // broadcast can never bounce back as a second command.
    syncPlay.notifyTransportCommand('', 'seek', { position: clamped });
  },
);

// pause our element if the dock is torn down while still playing
onBeforeUnmount(() => {
  // S506 — final flush on full-app teardown (the persistent dock only unmounts when
  // the shell does; the user close/quit path flushes in `close()` above). Best-effort
  // and idempotent-safe: the reporter no-ops when logged out or with no session.
  void resumeReporter?.reportFinal?.();
  setupSeq++; // supersede any in-flight setupHls — its post-await guard self-destroys the handle
  hlsHandle.value?.destroy();
  hlsHandle.value = null;
  videoRef.value?.pause?.();
});
</script>

<template>
  <Transition name="mini">
    <div v-if="visible" class="mini" role="region" data-player-surface="" :aria-label="t('player.miniPlayer')">
      <!-- data-player-surface dock parity marker for D-pad input arbitration [S-ui-player-09] -->
      <video
        ref="videoRef"
        class="mini__video"
        :src="player.streamUrl"
        :poster="imgSrc(player.current?.poster_url) ?? undefined"
        preload="metadata"
        playsinline
        @loadedmetadata="onLoadedMetadata"
        @play="onPlay"
        @pause="onPause"
        @timeupdate="onTimeUpdate"
        @ended="onEnded"
        @error="onVideoError"
        @click="expand"
      />

      <div v-if="!unavailable" class="mini__body">
        <p class="mini__title">{{ title }}</p>
        <div class="mini__controls">
          <button
            v-focusable="DOCK_FOCUS.play"
            type="button"
            class="mini__btn"
            :aria-label="player.playing ? t('player.pause') : t('player.play')"
            @click="togglePlay"
          >
            <Icon :name="player.playing ? 'pause' : 'play'" />
          </button>
          <button
            v-if="player.current"
            v-focusable="DOCK_FOCUS.favorite"
            type="button"
            class="mini__btn mini__btn--favorite"
            :class="{ 'is-on': isFavorited }"
            :aria-label="isFavorited ? t('itemActions.removeFavorite') : t('itemActions.addFavorite')"
            :aria-pressed="isFavorited ? 'true' : 'false'"
            @click="toggleFavorite"
          >
            <Icon :name="isFavorited ? 'bookmark' : 'bookmark-plus'" />
          </button>
          <button v-focusable="DOCK_FOCUS.expand" type="button" class="mini__btn" :aria-label="t('player.expand')" @click="expand">
            <Icon name="expand" />
          </button>
          <button v-focusable="DOCK_FOCUS.close" type="button" class="mini__btn mini__btn--close" :aria-label="t('player.closePlayer')" @click="close">
            <Icon name="x" />
          </button>
        </div>
      </div>

      <!-- S-player-005 (ui-player-004): the terminal rung. Playback died (a fatal
           HLS error whose one-shot re-mint was spent/failed, or a <video> MediaError),
           so the dock stops pretending and names it — with an escape to the full
           Player, which owns the real recovery ladder (remint seam + transcode). -->
      <div v-else class="mini__unavailable" role="alert">
        <p class="mini__title mini__unavailable-text">{{ t('player.transcodeHeading') }}</p>
        <div class="mini__controls">
          <button
            v-focusable="DOCK_FOCUS.openFull"
            type="button"
            class="mini__btn mini__btn--open"
            data-testid="mini-open-full"
            :aria-label="t('player.expand')"
            @click="expand"
          >
            <Icon name="expand" />
          </button>
          <button v-focusable="DOCK_FOCUS.close" type="button" class="mini__btn mini__btn--close" :aria-label="t('player.closePlayer')" @click="close">
            <Icon name="x" />
          </button>
        </div>
      </div>

      <div class="mini__progress" aria-hidden="true">
        <div class="mini__progress-fill" :style="{ transform: `scaleX(${progressPct})` }" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.mini {
  position: fixed;
  right: var(--space-5);
  bottom: var(--space-5);
  z-index: var(--z-overlay, 60);
  width: 340px;
  max-width: calc(100vw - 2 * var(--space-5));
  display: flex;
  gap: var(--space-3);
  padding: var(--space-2);
  border-radius: var(--radius-lg);
  /* phlix-ui-player-035: no live `backdrop-filter` — the dock is mounted for
     whole sessions over moving page content (and its own <video> repaints), and
     a frost here is a compositor readback re-blurred on every frame beneath it,
     on exactly the low-power hosts this family cares about (the measured rule
     behind Player.vue's hidden-chrome drop and ambient.ts's GLOW_BOX static
     proxy). The glass depth is carried by a static gradient scrim on the chip;
     the theme glass token stays the base layer so overrides still apply. */
  background:
    linear-gradient(to bottom, rgba(20, 20, 20, 0.45), rgba(20, 20, 20, 0.78)),
    var(--surface-glass-strong, rgba(20, 20, 20, 0.7));
  border: 1px solid var(--border-strong, rgba(255, 255, 255, 0.12));
  box-shadow: var(--shadow-3);
  isolation: isolate;
}

.mini__video {
  width: 112px;
  aspect-ratio: 16 / 9;
  flex: none;
  border-radius: var(--radius-md);
  background: #000;
  object-fit: cover;
  cursor: pointer;
}

.mini__body {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-1);
  min-width: 0;
  flex: 1;
}
/* S-player-005: the 'unavailable' notice reuses the body's column layout so the
   dock keeps its shape when playback dies — only the controls swap to the
   escape hatch. The text reads in the accent so it is unmistakably the failure
   state, not the title. */
.mini__unavailable {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-1);
  min-width: 0;
  flex: 1;
}
.mini__unavailable-text {
  color: var(--accent-text);
  white-space: normal;
}
.mini__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-sm);
  /* Theme-aware: the dock background is `--surface-glass-strong`, which is a
     dark glass in Nocturne/Midnight but off-white in Daylight. A hardcoded
     white title vanished on the light theme — use the semantic text token. */
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mini__controls {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}
.mini__btn {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  /* Theme-aware icon colour — a hardcoded white was invisible on the Daylight
     theme's off-white dock (only the close button showed, and only on hover). */
  color: var(--text-muted);
  transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.mini__btn:hover {
  background: var(--surface-3);
  color: var(--text);
}
.mini__btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.mini__btn :deep(svg) {
  width: 18px;
  height: 18px;
}
.mini__btn--close:hover {
  color: var(--accent-text);
}
/* Favorited reads filled + amber (like MediaCard/Player), scoped to the favorite
   button so it does NOT fill the play/expand/close glyphs. */
.mini__btn--favorite.is-on {
  color: var(--accent);
}
.mini__btn--favorite.is-on :deep(svg) {
  fill: currentColor;
}

/* progress bar pinned to the bottom edge */
.mini__progress {
  position: absolute;
  left: var(--space-2);
  right: var(--space-2);
  bottom: 4px;
  height: 3px;
  border-radius: var(--radius-full);
  background: var(--border-strong);
  overflow: hidden;
}
.mini__progress-fill {
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transform-origin: left center;
  transition: transform var(--dur-fast) linear;
}

/* enter/leave */
.mini-enter-active,
.mini-leave-active {
  transition: opacity var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out);
}
.mini-enter-from,
.mini-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

@media (prefers-reduced-motion: reduce) {
  .mini-enter-active,
  .mini-leave-active,
  .mini__progress-fill {
    transition: none;
  }
}
</style>
