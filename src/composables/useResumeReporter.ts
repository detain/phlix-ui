/**
 * useResumeReporter — reports playback position to the server, incl. the final position on unmount (S506).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { getCurrentScope, onScopeDispose, watch } from 'vue';
import { usePlayerStore, TICKS_PER_SECOND, RESUME_MIN_SECONDS } from '../stores/usePlayerStore';
import { useAuthStore } from '../stores/useAuthStore';
import { ApiError } from '../api/errors';
import { defaultTokenStore } from '../api/client';
import { resolveTokenStoreMode } from '../api/tokenStore';

/** W109 S506 code-resident survival token for the final-position-on-unmount path. */
export const S506_FINALPOS_TOKEN = 'S506FINALPOSX9P4';

const DEVICE_ID_KEY = 'phlix.deviceId';
/** Minimum gap between server progress reports (ms). Deliberately lighter than the
 *  local persist throttle — the server only needs a periodic checkpoint, not every
 *  second of playback. */
const REPORT_THROTTLE = 15000;

/**
 * phlix-ui-player-045 — a 401/404 from a session-scoped endpoint means the
 * held session id is DEAD (revoked, expired, or minted for another auth
 * context). Any other failure (network blip, 5xx) leaves the session alive
 * so the next tick retries against it rather than churning mints.
 */
function isDeadSessionError(e: unknown): boolean {
  return e instanceof ApiError && (e.status === 401 || e.status === 404);
}

/** The client shape the beacon seam needs: `resolveUrl` is the ONE base-resolution
 *  law on {@link ApiClient}, feature-detected because the reporter's auth store is
 *  duck-typed by host integrations and tests. */
interface BeaconCapableClient {
  resolveUrl?(endpoint: string): string;
}

/**
 * S-player-037 (finding ui-player-059) — the URL the final report may ride as a
 * `sendBeacon`, or null when a beacon cannot carry this request's credential.
 *
 * A beacon POSTs WITHOUT headers, so the only credential it can ride is the
 * cookie the browser attaches automatically — same-origin, cookie custody (the
 * CP-014 `credentialsPolicy` law: the session cookie goes same-origin and
 * nowhere else; a cross-origin beacon would carry neither the cookie nor a
 * Bearer header and would answer 401 at best). Bearer custody has no
 * deliverable-on-unload credential at all, so there the flush stays on the
 * fetch path. Fail-closed on every leg: no window/navigator, no `sendBeacon`,
 * bearer custody, a client without `resolveUrl`, an unparseable URL or a
 * foreign origin all answer null and the caller keeps the existing behavior.
 */
function finalBeaconTarget(client: BeaconCapableClient, endpoint: string): string | null {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') {
    return null;
  }
  if (resolveTokenStoreMode(defaultTokenStore()) !== 'cookie') return null;
  if (typeof client.resolveUrl !== 'function') return null;
  try {
    const url = client.resolveUrl(endpoint);
    if (new URL(url, window.location.href).origin !== window.location.origin) return null;
    return url;
  } catch {
    return null;
  }
}

/** The subset of playback state the resume WRITE path needs to persist. Retained
 *  across report() calls so the final position survives a store clear (S506). */
interface LastProgress {
  mediaId: string;
  position: number;
  duration: number;
  playing: boolean;
}

/**
 * Stable per-browser device id so the web player reuses ONE server session
 * (`createSession` is idempotent per `device_id`). Generated once, persisted.
 * SSR/quota-safe — falls back to a constant id so a report still has *a* device.
 */
function getOrCreateDeviceId(): string {
  if (typeof localStorage === 'undefined') return 'web';
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'web';
  }
}

export interface UseResumeReporter {
  /**
   * Report the current playback position to the server (throttled unless forced).
   * A no-op when logged out, with no current media, or below the resume threshold.
   */
  report: (force?: boolean) => Promise<void>;
  /**
   * Signal that playback reached the end — the server marks the item watched
   * (finished) so it leaves continue-watching. A safe no-op when logged out, with
   * no current media, or when no session was ever created (playback never crossed
   * the resume threshold). Best-effort: a failed finish never throws.
   */
  finish: () => Promise<void>;
  /**
   * Flush the LAST measured playback position to the server — the unmount / quit
   * counterpart to {@link report}. Call it once when the player tears down (route
   * leave, or the mini-player's close) so the final seconds watched since the last
   * throttled checkpoint are not lost. Unlike {@link report} it does NOT require the
   * store to still hold the media: it reuses the position retained on the last
   * in-band checkpoint even after `player.current` has been nulled, and it is forced
   * (bypasses the 15s throttle). A safe no-op when logged out or when no session was
   * ever created (playback never crossed the resume threshold). Best-effort: a failed
   * final report never throws. The server's 30s min-playtime gate is unchanged. Live
   * streams need no separate close here: sessions are idempotent per device id (see
   * `getOrCreateDeviceId`), so there is no per-stream session to tear down on unmount —
   * flushing the final position IS the complete quit contract (S506: the finding's
   * "close live-stream ids on unmount" is therefore n/a, recorded here as the note it
   * required). S-player-037 (ui-player-059): it is ALSO what the composable's own
   * `pagehide` listener runs on unload — and there it rides `navigator.sendBeacon`
   * where the credential allows one (cookie custody, same-origin), since a fetch
   * started during unload may never leave the browser.
   */
  reportFinal: () => Promise<void>;
}

/**
 * useResumeReporter — the cross-device resume WRITE path.
 *
 * Complements {@link useResumeSync} (read): the web player REPORTS its own playback
 * position so a title paused on the web resumes on the TV. It lazily creates a
 * per-browser session (`POST /api/v1/sessions`, idempotent per a stable device id)
 * and reports progress to it (`POST /api/v1/sessions/{id}/progress`) — the same
 * channel Roku/mobile use, so everything aggregates into the user's
 * continue-watching. Best-effort throughout: logged-out / sub-threshold / failed
 * reports are silent no-ops (the local resume map is always the fallback).
 *
 * Mount once in the shell: it watches the shared player store, so it covers both
 * the full player and the persistent mini-player.
 */
export function useResumeReporter(): UseResumeReporter {
  const player = usePlayerStore();
  const auth = useAuthStore();
  const deviceId = getOrCreateDeviceId();

  let sessionId: string | null = null;
  let lastReport = 0;
  let inFlight = false;
  /**
   * S506 — the freshest in-band progress, retained on EVERY reportable watch tick
   * (ahead of the throttle). Lets `reportFinal()` post the true final position on
   * unmount / quit even after the shared player store has been cleared.
   */
  let lastProgress: LastProgress | null = null;

  async function ensureSession(): Promise<string | null> {
    if (sessionId) return sessionId;
    try {
      const data = await auth.client.post<{ session_id?: string }>('/api/v1/sessions', {
        device_id: deviceId,
      });
      sessionId = typeof data.session_id === 'string' && data.session_id !== '' ? data.session_id : null;
    } catch {
      sessionId = null;
    }
    return sessionId;
  }

  async function report(force = false): Promise<void> {
    const media = player.current;
    // Only report meaningful, in-band progress for a signed-in user — mirrors the
    // local resume threshold so brief/accidental plays never spawn a session.
    if (!auth.isLoggedIn || !media || !(player.duration > 0) || player.position <= RESUME_MIN_SECONDS) {
      return;
    }
    // S506 — snapshot the in-band progress on every reportable tick, BEFORE the
    // throttle / in-flight early-returns below, so the freshest position is always
    // retained for a final flush on unmount (even one that never POSTs here).
    lastProgress = { mediaId: media.id, position: player.position, duration: player.duration, playing: player.playing };
    const now = Date.now();
    if (inFlight || (!force && now - lastReport < REPORT_THROTTLE)) return;
    inFlight = true;
    try {
      const sid = await ensureSession();
      if (!sid) return;
      await auth.client.post(`/api/v1/sessions/${encodeURIComponent(sid)}/progress`, {
        media_item_id: media.id,
        position_ticks: Math.floor(player.position * TICKS_PER_SECOND),
        duration_ticks: Math.floor(player.duration * TICKS_PER_SECOND),
        is_paused: !player.playing,
      });
      // phlix-ui-player-045 — the throttle window is earned by a DELIVERED
      // checkpoint, never promised before one. Pre-fix lastReport was stamped
      // up-front, so a session-mint failure or a rejected POST silently ate
      // 15s of the resume window for nothing.
      lastReport = now;
    } catch (e) {
      // phlix-ui-player-045 — a 401/404 means the session we just reported to
      // is dead: drop it so the NEXT tick re-mints instead of POSTing into a
      // tombstone forever. Other failures keep it (retry against the same id).
      if (isDeadSessionError(e)) sessionId = null;
      // best-effort — a missed checkpoint just means the next one (or the local map) covers it
    } finally {
      inFlight = false;
    }
  }

  /**
   * Explicit end-of-playback finish signal. POSTs to the session's `/complete`
   * endpoint (`reached_end: true`) so the server runs its finalize/stats path and
   * drops the item from continue-watching. Reuses the SAME session id + auth client
   * the progress reporter already holds — never creates a session just to finish it,
   * so a title watched below the resume threshold (no session) is left untouched.
   * Best-effort: swallows failures exactly like `report()`.
   */
  async function finish(): Promise<void> {
    const media = player.current;
    // No session means playback never crossed the resume threshold — there is
    // nothing on the server to finalize, so finishing is a safe no-op.
    if (!auth.isLoggedIn || !sessionId || !media) return;
    const sid = sessionId;
    const mediaItemId = media.id;
    try {
      await auth.client.post(`/api/v1/sessions/${encodeURIComponent(sid)}/complete`, {
        media_item_id: mediaItemId,
        reached_end: true,
      });
    } catch (e) {
      // phlix-ui-player-045 — dead session (401/404): drop it so a later report
      // re-mints rather than POSTing to a tombstone.
      if (isDeadSessionError(e)) sessionId = null;
      // best-effort — a failed finish just leaves the item in continue-watching; a
      // later report / another device reconciles. Must never crash the player.
    }
  }

  /**
   * S506 — the final-position flush for unmount / quit (route-leave `stopPlayback`,
   * the mini-player's close). Closes the tail gap the 15s throttle otherwise leaves:
   * the seconds watched since the last checkpoint would otherwise never reach the
   * server. Prefers the LIVE store position when the store is still intact (the
   * usual case — the caller fires this before anything nulls `player.current`) and
   * falls back to the last RETAINED checkpoint when the store has already been
   * cleared. Forced (ignores the throttle) and never creates a session just to
   * report the tail — a title that never crossed the 30s floor has no session and is
   * left untouched. Best-effort: swallows failures exactly like `report()`. Live streams
   * are not a special close case on this path — the resume session is idempotent per
   * device id, not per stream, so no per-stream session exists to close (S506 n/a note).
   */
  async function reportFinal(): Promise<void> {
    const media = player.current;
    // Refresh the retained snapshot from the live store when it is still meaningful,
    // so the very last (sub-1s) position is captured, not just the 1s watch cadence.
    if (auth.isLoggedIn && media && player.duration > 0 && player.position > RESUME_MIN_SECONDS) {
      lastProgress = { mediaId: media.id, position: player.position, duration: player.duration, playing: player.playing };
    }
    const progress = lastProgress;
    // No session → playback never crossed the resume floor, nothing to flush; logged
    // out or no retained progress → safe no-op.
    if (!auth.isLoggedIn || !sessionId || !progress) return;
    const sid = sessionId;
    const endpoint = `/api/v1/sessions/${encodeURIComponent(sid)}/progress`;
    const body = {
      media_item_id: progress.mediaId,
      position_ticks: Math.floor(progress.position * TICKS_PER_SECOND),
      duration_ticks: Math.floor(progress.duration * TICKS_PER_SECOND),
      is_paused: !progress.playing,
    };
    // S-player-037 (finding ui-player-059) — the beacon leg FIRST: when this flush
    // rides a pagehide, an `await fetch` may never leave the UA, and a beacon is
    // the one payload the platform promises to deliver across unload. Where a
    // beacon can carry the credential (see `finalBeaconTarget`) and the platform
    // ACCEPTED it, the hand-off is complete and no fetch follows. Everywhere else
    // — bearer custody, foreign base, no `sendBeacon`, a refused enqueue — the
    // fetch leg below runs exactly as before, so the live-page callers (route-
    // leave / mini-player close) keep their delivered-or-swallowed semantics,
    // dead-session drop included (a beacon reports no response to invalidate).
    const beaconUrl = finalBeaconTarget(auth.client, endpoint);
    if (beaconUrl !== null) {
      try {
        // A JSON-typed Blob: a raw string body would arrive as text/plain and the
        // server's body parse would 400 a well-formed report.
        if (navigator.sendBeacon(beaconUrl, new Blob([JSON.stringify(body)], { type: 'application/json' }))) {
          return;
        }
      } catch {
        /* beacon refused — fall through to the fetch leg */
      }
    }
    try {
      await auth.client.post(endpoint, body);
    } catch (e) {
      // phlix-ui-player-045 — dead session (401/404): drop it so a re-login or
      // a fresh report path re-mints instead of trusting a tombstone.
      if (isDeadSessionError(e)) sessionId = null;
      // best-effort — a failed final flush leaves the last server checkpoint (or the
      // local resume map / another device) to cover it. Must never crash teardown.
    }
  }

  /**
   * S-player-037 (finding ui-player-059) — the pagehide flush. A tab closed or a
   * mobile page discarded runs NEITHER component teardown leg (Player.vue's
   * `onBeforeUnmount`, MiniPlayer's `close()`): the seconds watched since the last
   * checkpoint die with the page, in the server session AND in the throttled local
   * map. This handler closes both: record the live tail through `saveResume`,
   * FORCE its persist (`persistResume(true)` — the 5s throttle window would
   * otherwise outlive the unload), and run the server flush through `reportFinal`
   * (which rides a beacon where one can carry the credential).
   *   The guard is the mid-play state itself: logged in, live media, known
   * duration, past the resume floor. After a route-leave the store carries no
   * media (`closePlayer()` nulls it) and that leg's `reportFinal()` already ran —
   * so a later unload no-ops here instead of re-posting the same retained
   * position: this guard plus the once/capture pairing at registration is what
   * "no double-flush with route-leave" means in code. Logged-out / sub-floor play
   * never held a session or a stored position to protect — same law as every
   * other leg of this composable.
   */
  function flushOnPagehide(): void {
    const media = player.current;
    if (!auth.isLoggedIn || !media || !(player.duration > 0) || player.position <= RESUME_MIN_SECONDS) return;
    try {
      player.saveResume(media.id, player.position, player.duration);
      player.persistResume(true);
    } catch {
      /* the local leg must never veto the server leg; both are best-effort */
    }
    void reportFinal();
  }

  // A throttled checkpoint as the position advances, plus an immediate (forced)
  // checkpoint on each play/pause transition so a pause is captured even between
  // throttle windows. Each reportable tick also refreshes the retained `lastProgress`
  // (S506) that `reportFinal()` flushes on unmount, independent of whether it POSTs.
  const stopPosition = watch(
    () => Math.floor(player.position),
    () => void report(),
  );
  const stopPlaying = watch(
    () => player.playing,
    () => void report(true),
  );
  // A session belongs to an authenticated user — dropping the handle on logout
  // keeps a later report from aiming at the previous account's session (and the
  // id is never re-sent cross-account; ensureSession re-mints after re-login).
  const stopLogout = watch(
    () => auth.isLoggedIn,
    (loggedIn) => {
      if (!loggedIn) sessionId = null;
    },
  );
  // The `watch()` handles above are only auto-stopped when registered inside a
  // reactive scope, so they are stopped explicitly below — a scoped caller must
  // not leak watchers onto the shared player store after unmount, and an
  // unscoped caller keeps the previous module-lifetime behavior unchanged.
  // S-player-037 — the pagehide flush rides the SAME scope gate. `capture: true`
  // runs it before the bubble-phase listeners an unload may starve; `once: true` pairs with it so
  // one page flushes exactly one pagehide report. Registered ONLY inside a
  // reactive scope, and removed with it — the same law as the watchers above and
  // the usePreferencesStore pagehide pair: an unscoped caller would leak a
  // listener onto the shared `window` for the module's life, so a later
  // `pagehide` (or the next test in this file, which shares one jsdom window)
  // would run a DEAD reporter's flush too. The shell always builds the reporter
  // inside its effect scope (PhlixApp `loadResume` → `resumeScope.run(build)`),
  // so every production page gets the listener; the guards in
  // `flushOnPagehide` keep a logged-out / not-playing page from doing anything.
  if (getCurrentScope()) {
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', flushOnPagehide, { once: true, capture: true });
    }
    onScopeDispose(() => {
      stopPosition();
      stopPlaying();
      stopLogout();
      if (typeof window !== 'undefined') {
        // Matches on `capture` — the options object is not compared by identity.
        window.removeEventListener('pagehide', flushOnPagehide, { capture: true });
      }
    });
  }

  return { report, finish, reportFinal };
}
