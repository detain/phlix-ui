/**
 * useResumeSync — keep local resume state aligned with the continue-watching rows.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { effectScope, getCurrentInstance, onUnmounted, shallowRef, watch, type EffectScope, type Ref } from 'vue';
import { usePlayerStore, resumeScopeOf, TICKS_PER_SECOND } from '../stores/usePlayerStore';
import { useAuthStore } from '../stores/useAuthStore';
import type { MediaItem } from '../types/media-item';

/** One row of `GET /api/v1/users/me/continue-watching`. The server returns the
 *  full MediaListItem shape (all list-row fields) plus `position_ticks`.
 *  We persist the full item for the Continue Watching rail and convert
 *  ticks→seconds for the resume map. */
interface ContinueWatchingItem extends MediaItem {
  position_ticks?: number;
}

/**
 * The row's own last-write instant, in epoch ms — the fuel the merge's
 * touched-recency contest runs on (S-player-026). `updated_at` here is
 * `playback_state.updated_at`, passed through verbatim by MediaItemShaper, so it
 * is a naive SERVER-clock datetime with no timezone marker. Per the house law on
 * that shape (DeviceSessionsPage's `formatDate`: never hand it to
 * `new Date(string)`, which applies browser-TZ semantics to a tz-less stamp), the
 * numeric parts are read as-is and only compared against other instants that
 * share the same caveat — a row whose stamp cannot be read is reported as UNTIMED
 * and the merge falls back to its conservative fill-gaps arm.
 */
function serverStampMs(value: unknown): number | undefined {
  if (typeof value !== 'string' || value === '') return undefined;
  // A marker-bearing ISO stamp is unambiguous: parse it whole.
  if (/([Zz]|[+-]\d{2}:?\d{2})$/.test(value)) {
    const marked = Date.parse(value);
    return Number.isFinite(marked) ? marked : undefined;
  }
  const naive = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(value);
  if (naive) {
    const ms = Date.UTC(
      Number(naive[1]),
      Number(naive[2]) - 1,
      Number(naive[3]),
      Number(naive[4]),
      Number(naive[5]),
      Number(naive[6]),
    );
    return Number.isFinite(ms) ? ms : undefined;
  }
  const loose = Date.parse(value);
  return Number.isFinite(loose) ? loose : undefined;
}

export interface UseResumeSync {
  /**
   * Pull the user's server-side resume positions (from continue-watching) and
   * merge them into the local resume map. No-op when logged out; best-effort —
   * any failure (offline, 401, non-JSON) silently leaves the local map untouched.
   */
  syncResume: () => Promise<void>;
  /** Reactive feed of the full items from the last successful sync — powers the
   *  Continue Watching rail directly so a title paused on another device shows
   *  even if it isn't loaded in any rail. Shared across every composable
   *  instance so a sync from anywhere (login, tab refocus, BrowsePage mount)
   *  propagates to every consumer via ordinary reactivity. */
  continueWatchingItems: Readonly<Ref<readonly MediaItem[]>>;
}

// Module-level SHARED reactive source. Every useResumeSync() instance
// (PhlixApp on login, BrowsePage on mount, the visibility handler) reads and
// writes the SAME ref, so the item feed — not just the position map — is shared
// across the app. A shallowRef suffices because the array is REPLACED wholesale
// on each sync (never mutated in place); the wholesale reassignment is exactly
// what propagates the update to a `computed`/consuming component. (Previously
// this was a per-call plain `let`, so a consumer that destructured a
// getter-returned array captured a stale empty reference and never updated —
// the Continue Watching rail never showed cross-device items. U-N4.)
const syncedItems = shallowRef<readonly MediaItem[]>([]);

// The document `visibilitychange` listener is refcounted against the component
// callers that mounted it: it survives until the LAST scoped consumer unmounts.
// (Previously a single boolean tore it down on the FIRST unmount while other
// consumers stayed mounted — visibility re-sync silently died; and the flag then
// stayed consistent with "removed", but any unscoped re-attach raced the same
// trap. S: audit finding 5.)
let listenerAttached = false;
let scopedConsumers = 0;

function handleVisibilityChange(): void {
  if (document.visibilityState === 'visible') {
    // Re-sync positions when the tab regains focus so the rail reflects any
    // progress made on other devices while this tab was hidden (U-N8).
    // Defer to avoid racing with the browser's own restoration.
    setTimeout(() => void useResumeSync().syncResume(), 100);
  }
}

function attachVisibilityListener(): void {
  // Only callers inside a component setup join the refcount and register
  // teardown; the deferred visibility callback (and tests) call unscoped and
  // must NOT register an onUnmounted they never trigger.
  if (getCurrentInstance()) {
    scopedConsumers += 1;
    onUnmounted(() => {
      scopedConsumers = Math.max(0, scopedConsumers - 1);
      if (scopedConsumers === 0 && listenerAttached) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        listenerAttached = false;
      }
    });
  }
  if (listenerAttached) return;
  listenerAttached = true;
  document.addEventListener('visibilitychange', handleVisibilityChange);
}

/**
 * Shared in-flight memo (same shape as `ApiClient.refreshToken`): concurrent
 * callers — login + tab refocus + a component mount in the same tick — await ONE
 * request instead of stampeding the endpoint. Cleared in `finally` so the next
 * intent after a settle fetches fresh.
 */
let syncInFlight: Promise<void> | null = null;

async function runSyncResume(): Promise<void> {
  const player = usePlayerStore();
  const auth = useAuthStore();
  if (!auth.isLoggedIn) return;
  // Whose answer this request is. A response that lands after the account moved
  // (logout, or a re-login to a DIFFERENT user on a shared browser, while this
  // fetch was in flight) belongs to nobody — merging it would hand the next
  // account the previous one's positions and rail, which is finding ui-player-022
  // arriving through the network instead of through localStorage. Same
  // epoch-at-start law useUserItemDataStore.ts:286 applies to its writes.
  const scopeAtStart = resumeScopeOf(auth.isLoggedIn, auth.user?.id);

  try {
    const data = await auth.client.get<{ items?: ContinueWatchingItem[] }>(
      '/api/v1/users/me/continue-watching',
    );
    if (resumeScopeOf(auth.isLoggedIn, auth.user?.id) !== scopeAtStart) return;
    const positions: Record<string, number> = {};
    // Per-id row freshness (epoch ms) alongside the positions — the input the
    // merge's touched-recency contest needs. Sparse by design: a row with no
    // readable stamp is simply UNTIMED and keeps the conservative arm.
    const touched: Record<string, number> = {};
    const validItems: MediaItem[] = [];
    for (const item of data.items ?? []) {
      const ticks = item.position_ticks;
      if (typeof item.id === 'string' && typeof ticks === 'number' && ticks > 0) {
        positions[item.id] = Math.floor(ticks / TICKS_PER_SECOND);
        const stamp = serverStampMs(item.updated_at);
        if (stamp !== undefined) touched[item.id] = stamp;
        // Retain the full item payload so BrowsePage can render the rail
        // without requiring the item to be present in any loaded rail.
        validItems.push(item as MediaItem);
      }
    }
    player.mergeServerResume(positions, touched);
    // Wholesale reassignment (NOT in-place mutation) of the shared ref so its
    // consumers reactively update — this is the fix for U-N4.
    syncedItems.value = validItems;
  } catch {
    // Best-effort enhancement over the local map — never block or surface errors.
  }
}

function syncResumeShared(): Promise<void> {
  if (syncInFlight) return syncInFlight;
  syncInFlight = runSyncResume().finally(() => {
    syncInFlight = null;
  });
  return syncInFlight;
}

/**
 * The rail's half of the account-scoping law (S-player-026, finding ui-player-022).
 *
 * `syncedItems` is a MODULE-level shared ref, so it outlives every component and
 * every pinia instance in the tab: A's continue-watching rows stayed on the rail for
 * B on a shared browser even after the position map was namespaced away, because
 * nothing owned this ref at an account transition. The seat's arm is explicit —
 * "isLoggedIn=false clears resumeMap/syncedItems" — and clearing on ANY scope change
 * (logout, a switch to another account, `/auth/me` merely landing) is the strict
 * superset: rows fetched for one account are never this account's rail.
 *
 * It runs in a DETACHED `effectScope`, deliberately outside the refcounted component
 * lifecycle: `attachVisibilityListener` keeps a `visibilitychange` listener alive
 * across mounts, and a rail cleared only "while some consumer is mounted" would let
 * the next login's refocus re-sync stamp stale rows back in. Re-bound whenever the
 * auth store IDENTITY changes (a fresh pinia hands out a new store object, and the
 * watcher must observe the live session, not the one that first armed it), with the
 * previous scope stopped so repeated re-bindings cannot stack.
 */
let accountScope: EffectScope | null = null;
let accountScopeBound: unknown = null;

function bindAccountScope(auth: ReturnType<typeof useAuthStore>): void {
  if (accountScopeBound === auth) return;
  accountScope?.stop();
  accountScopeBound = auth;
  const scope = effectScope();
  accountScope = scope;
  scope.run(() => {
    // Sync flush, and the same pure `resumeScopeOf` the player store watches, so
    // the map and the rail move on one seam and can never disagree about which
    // account is current.
    watch(
      () => resumeScopeOf(auth.isLoggedIn, auth.user?.id),
      () => {
        if (syncedItems.value.length > 0) syncedItems.value = [];
      },
      { flush: 'sync' },
    );
  });
}

/**
 * useResumeSync — the cross-device resume READ path.
 *
 * The web player's resume map is otherwise localStorage-only, so a title paused on
 * another device (Roku/mobile, which report progress through their playback
 * sessions) never surfaced here. This fetches the server's per-user resume
 * positions (`GET /api/v1/users/me/continue-watching`, already aggregated across
 * the user's sessions) and merges them in via `usePlayerStore.mergeServerResume`
 * (which resolves a local-vs-server contest by touched-recency — see its policy
 * docblock — and supplies each row's `updated_at` as the server side of that
 * contest). The merged map feeds
 * both the player's resume prompt and the Browse "Continue Watching" rail, while the
 * full item payloads feed the rail directly (`continueWatchingItems`).
 *
 * Reporting the web player's OWN progress back to the server (the write path)
 * ships alongside this as `useResumeReporter` (src/composables/useResumeReporter.ts
 * — stable device id, throttled progress reports, final position on unmount);
 * together the two close the cross-device resume loop.
 */
export function useResumeSync(): UseResumeSync {
  attachVisibilityListener();
  bindAccountScope(useAuthStore());

  return {
    syncResume: syncResumeShared,
    continueWatchingItems: syncedItems,
  };
}
