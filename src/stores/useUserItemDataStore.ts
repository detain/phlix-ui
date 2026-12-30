/**
 * useUserItemDataStore — per-item favorite/rating/thumbs state, cached client-side.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { shallowReactive, shallowRef, watch } from 'vue';
import { ApiClient } from '../api/client';
import { ApiError, NetworkError, TimeoutError, errMessage } from '../api/errors';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { useToastStore } from './useToastStore';
import { useProfileStore } from './useProfileStore';
import { useAuthStore } from './useAuthStore';
import { clearMediaItemCache } from '../composables/useMediaItemCache';
import { useMessages } from '../composables/useMessages';
import type { MediaDetail, MediaListItem } from '../types/media-item';

/**
 * Per-item, per-user interaction state (favorite flag, personal rating, and the
 * thumbs up/down rating level) cached client-side so the bookmark/thumbs on a
 * card can flip *immediately* on click while the write goes out in the background.
 *
 * Shape note: `like_level` (−2..2) is carried in the map — the thumbs axis
 * (−2 strongly dislike … 0 not set … 2 love). `setLike` writes it directly with
 * the same optimistic+rollback pattern as the favorite toggle.
 */
export interface UserItemData {
  favorite: boolean;
  rating: number | null;
  /** Thumbs rating on the −2..2 axis (0 = not set). */
  like_level: number;
  /** Whether the authenticated user has marked this item watched (the eye toggle). */
  watched: boolean;
}

const DEFAULT_ENTRY: Readonly<UserItemData> = Object.freeze({
  favorite: false,
  rating: null,
  like_level: 0,
  watched: false,
});

/**
 * S-shell-037 (ui-shell-047) — hard bound on the per-item cache. The map used
 * to live for the whole session (its only clears were the profile/account
 * epoch watchers), so every distinct card ever touched kept an entry forever.
 * 500 is generous against the biggest realistic single-view set (a library
 * page grid can carry hundreds of cards, each reading through this cache on
 * every render) while making the growth bound real; an evicted item is simply
 * re-seeded by the next `hydrate`, exactly like a cold miss.
 */
export const ENTRY_MAX = 500;

/**
 * A fresh cache map. `shallowReactive` is the whole point (ui-shell-047): the
 * COLLECTION is tracked — instrumented set/delete/clear fire the explicit
 * trigger every card's computeds subscribe to — while the VALUES stay raw, so
 * `entries.get(id)` no longer proxy-wraps an entry on every read (the
 * per-read cost the finding convicts, and what keeps ui-shell-046's
 * prop-identity memoization true for RATED items too, not just the default).
 */
function newEntries(): Map<string, UserItemData> {
  return shallowReactive(new Map<string, UserItemData>());
}

export const useUserItemDataStore = defineStore('user-item-data', () => {
  /**
   * Reactive cache of per-item user state, keyed by media item id.
   *
   * ui-shell-047: this used to be a deep `ref(new Map())`, which proxy-wrapped
   * EVERY entry on every read (a per-render cost on every card) and grew for
   * the whole session. Now the container is a `shallowRef` — Vue never
   * deep-wraps the Map handed to `.value`, and the epoch/reset paths that
   * REPLACE the whole map fire the ref's own trigger — while the Map itself is
   * `shallowReactive`: the collection keeps its per-key tracking (a `set`/
   * `delete` fires the trigger every card's computeds subscribe to, so the
   * external `store.entries.set(...)` sites in the component tests stay
   * green), but the VALUES come back raw, so an entry is no longer
   * proxy-wrapped on read. That read-identity is also what makes ui-shell-046's
   * frozen DEFAULT_ENTRY prop-identity hold for the RATED entries too.
   */
  const entries = shallowRef<Map<string, UserItemData>>(newEntries());

  // S82 — the favorite/watched/like flags on an item are PER PROFILE (the server
  // scopes them by the JWT profile claim, S79-S81). On any active-profile change
  // (`useProfileStore.epoch` bumps only on real scope swaps — see the store) the
  // whole map drops: every card re-reads after the next hydrate, which the
  // favorites/history/browse fetches feed under the NEW profile's token. A cache
  // keyed by item id alone cannot outlive the scope it was written in.
  const profiles = useProfileStore();
  watch(
    () => profiles.epoch,
    () => {
      entries.value = newEntries();
      // UI-m48: the last-known-server values were recorded under the OLD
      // profile's scope — S82 law says they cannot outlive it either.
      serverTruth.clear();
    },
  );

  // S-ui-shell-08 (phlix-ui-shell-015) — the ACCOUNT epoch fires where the
  // profile epoch structurally misses: logout, same-account re-login, and
  // hub in-place re-auth never move profiles.epoch (its boot-adoption arm
  // exempts null→id and id→id swaps), so the previous account's per-item
  // state outlived its account and a re-login without a reload read the
  // stale map. Drop the optimistic entries, the recorded serverTruth, the
  // reused client, AND the module-level detail cache: mediaItemCache lives
  // outside pinia and its own profiles watcher misses these same
  // transitions — a cached detail's user_data half is per-account too.
  const auth = useAuthStore();
  watch(
    () => auth.accountEpoch,
    () => {
      entries.value = newEntries();
      serverTruth.clear();
      apiClient = null;
      clearMediaItemCache();
    },
  );

  // UI-m49 (review ui__webux): the failure toasts speak the catalog — the same
  // seam useAuthStore adopted under M-UI-10 (PhlixAppConfig.messages honored
  // inside an app context, English defaults outside one).
  const { t } = useMessages();

  /**
   * S-ui-shell-04 (phlix-ui-shell-014): the detail half of a failure toast is
   * classified, never spliced raw after a localized prefix. Transport failures
   * (NetworkError/TimeoutError) carry client-authored English defaults on the
   * thrown object; rendering them verbatim gives mixed-language toasts, so
   * their copy is re-resolved from the `errors` catalog through t(). The
   * client's own generic request-failure label (extractError's last resort)
   * re-localizes the same way. Everything else — a server-supplied ApiError
   * message, any other Error — stays on the raw errMessage channel: that text
   * is the server's, and this layer cannot re-author it.
   */
  function failureDetail(e: unknown): string {
    if (e instanceof NetworkError) return t('errors.network');
    if (e instanceof TimeoutError) return t('errors.timeout');
    if (e instanceof ApiError && e.message === DEFAULT_MESSAGES.errors.requestFailed) {
      return t('errors.requestFailed');
    }
    return errMessage(e, t('errors.requestFailed'));
  }

  /**
   * Lazily-constructed, long-lived ApiClient — reused across all calls (mirrors
   * the useMediaStore convention). When `apiBase` changes between calls we call
   * `setBaseUrl()` rather than rebuilding the client.
   */
  let apiClient: ApiClient | null = null;
  function client(apiBase: string): ApiClient {
    if (!apiClient) {
      apiClient = new ApiClient({ baseUrl: apiBase });
    } else {
      apiClient.setBaseUrl(apiBase);
    }
    return apiClient;
  }

  /** Current favorite state for an id (false when the item is unknown). */
  function isFavorite(id: string): boolean {
    return entries.value.get(id)?.favorite ?? false;
  }

  /** Current thumbs rating (−2..2) for an id (0 when the item is unknown). */
  function likeLevel(id: string): number {
    return entries.value.get(id)?.like_level ?? 0;
  }

  /** Current watched state for an id (false when the item is unknown). */
  function isWatched(id: string): boolean {
    return entries.value.get(id)?.watched ?? false;
  }

  /**
   * Read the full cached entry (defaulted) for an id.
   *
   * ui-shell-046: an unknown id gets the canonical frozen DEFAULT_ENTRY itself,
   * not a fresh `{ ...DEFAULT_ENTRY }` copy — the spread minted a new object on
   * every read, so consumers that pass the entry as a prop and rely on
   * reference equality re-rendered on each parent update. Returning the frozen
   * singleton restores prop-identity memoization.
   */
  function get(id: string): UserItemData {
    return entries.value.get(id) ?? DEFAULT_ENTRY;
  }

  /**
   * UI-m48 (review ui__webux): the last value the SERVER confirmed per item —
   * fed by `hydrate` (server payload) and by every successful write. On a
   * failed optimistic write the rollback restores THIS, never the flip's own
   * pre-op snapshot: with overlapping toggles that snapshot can be two writes
   * stale (the review's "cache true while server is false" class). Deliberately
   * NOT reactive — it is consulted only on the failure path; the map above
   * remains the rendered state. With no server record yet the rollback falls
   * back to the old snapshot (the server has never contradicted it).
   */
  const serverTruth = new Map<string, UserItemData>();

  function recordServerTruth(id: string, patch: Partial<UserItemData>): void {
    const current = serverTruth.get(id) ?? { ...DEFAULT_ENTRY };
    serverTruth.set(id, { ...current, ...patch });
  }

  /**
   * The single write path into `entries` (ui-shell-047). Sets the key on the
   * shallowReactive map (which fires the per-key trigger the card computeds
   * subscribe to), then bounds the map FIFO: once it grows past ENTRY_MAX the
   * OLDEST insertion (the Map's head — iteration order is insertion order) is
   * dropped until back under the cap.
   *
   * Eviction rank is pure insertion order, NOT least-recently-USED, and that
   * is deliberate. The useMediaStore list cache promotes on read (delete +
   * re-set) because its map is a plain, non-reactive Map. This map is
   * `shallowReactive`: a read-path reorder would fire a collection trigger on
   * EVERY card render — re-render storms, and it would break the ui-shell-046
   * prop-identity memoization this cache also protects. So reads here stay
   * side-effect-free and the bound is FIFO. An evicted item is re-seeded by
   * the next `hydrate`, exactly like a cold miss; its `serverTruth` record is
   * kept (a plain non-reactive map, no proxy cost) so a rare rollback after
   * eviction still restores the last server-confirmed value.
   */
  function commitEntry(id: string, value: UserItemData): void {
    entries.value.set(id, value);
    const map = entries.value;
    while (map.size > ENTRY_MAX) {
      const oldest = map.keys().next().value;
      if (oldest === undefined) break;
      map.delete(oldest);
    }
  }

  /**
   * Seed the cache entry for an item from its server `user_data` block. Safe to
   * call repeatedly (e.g. on each detail open). `user_data` is optional/nullable
   * — when absent the entry defaults to favorite=false, rating=null, like_level=0.
   */
  function hydrate(item: MediaDetail | MediaListItem | null | undefined): void {
    if (!item || typeof item.id !== 'string') return;
    const ud = (item as MediaDetail).user_data;
    const seeded: UserItemData = {
      favorite: ud?.favorite ?? false,
      rating: ud?.rating ?? null,
      like_level: ud?.like_level ?? 0,
      watched: ud?.watched ?? false,
    };
    commitEntry(item.id, seeded);
    serverTruth.set(item.id, { ...seeded });
  }

  function setEntry(id: string, patch: Partial<UserItemData>): void {
    const current = entries.value.get(id) ?? { ...DEFAULT_ENTRY };
    commitEntry(id, { ...current, ...patch });
  }

  /**
   * Toggle the favorite flag for an item. The map is flipped SYNCHRONOUSLY
   * (optimistic) so the UI reflects the new state immediately; the matching
   * `addFavorite`/`removeFavorite` write goes out in the background. On API
   * error the optimistic change is rolled back and an error toast is surfaced.
   */
  async function toggleFavorite(id: string, apiBase: string): Promise<void> {
    const previous = isFavorite(id);
    const next = !previous;
    setEntry(id, { favorite: next });

    // phlix-ui__shell::S-shell-015 — the scope this write was ISSUED under,
    // captured before the await (the useMediaStore.networkFetch idiom the
    // S-shell-006 cure established). A profile switch or account death while
    // the request is in flight has already dropped `entries` and `serverTruth`
    // through the epoch watchers above, and BOTH late arms of the response
    // belong to the dead scope: the failure's rollback falls back to THIS
    // flip's pre-op snapshot — the old scope's value — and writing it now
    // would re-seed the new profile's fresh map under the item's key (or flip
    // a card the new scope just touched); the success's recordServerTruth
    // would re-seed the just-wiped serverTruth itself, so the new scope's next
    // failed toggle "restores" the OLD scope's server-confirmed value from
    // that ghost (r1's minor — the useMediaStore.ts:371 check gates exactly
    // this arm, the write-time cache record, and round 0 carried only the
    // catch). Both arms are refused when either epoch moved. The toast is NOT
    // suppressed — the write genuinely failed and the user is owed that fact;
    // only the state mutation is scope-bound.
    const epochAtStart = auth.accountEpoch;
    const profileEpochAtStart = profiles.epoch;

    try {
      const api = client(apiBase);
      if (next) {
        await api.addFavorite(id);
      } else {
        await api.removeFavorite(id);
      }
      if (auth.accountEpoch === epochAtStart && profiles.epoch === profileEpochAtStart) {
        recordServerTruth(id, { favorite: next }); // UI-m48: the server just confirmed it
      }
    } catch (e) {
      if (auth.accountEpoch === epochAtStart && profiles.epoch === profileEpochAtStart) {
        // Roll back to the last value the SERVER confirmed — never this flip's
        // own pre-op snapshot, which overlapping writes can make stale (UI-m48);
        // with no server record yet the snapshot is the best-known fallback.
        const truth = serverTruth.get(id);
        setEntry(id, { favorite: truth ? truth.favorite : previous });
      }
      // UI-m49 + S-04: both halves of the toast ride the catalog for client-
      // authored transport failures; server text still arrives raw.
      const copy = next ? t('itemActions.favoriteAddError') : t('itemActions.favoriteRemoveError');
      useToastStore().error(`${copy}: ${failureDetail(e)}`);
    }
  }

  /**
   * Toggle the watched flag for an item. The map is flipped SYNCHRONOUSLY
   * (optimistic) so the eye icon reflects the new state immediately; the matching
   * `markWatched`/`markUnwatched` write goes out in the background. On API error
   * the optimistic change is rolled back and an error toast is surfaced (mirrors
   * `toggleFavorite`).
   */
  async function toggleWatched(id: string, apiBase: string): Promise<void> {
    const previous = isWatched(id);
    const next = !previous;
    setEntry(id, { watched: next });

    try {
      const api = client(apiBase);
      if (next) {
        await api.markWatched(id);
      } else {
        await api.markUnwatched(id);
      }
      recordServerTruth(id, { watched: next }); // UI-m48
    } catch (e) {
      // UI-m48: roll back to server truth (snapshot fallback when unseen);
      // UI-m49 + S-04: catalog copy both arms, transport detail classified.
      const truth = serverTruth.get(id);
      setEntry(id, { watched: truth ? truth.watched : previous });
      const copy = next ? t('itemActions.markWatchedError') : t('itemActions.markUnwatchedError');
      useToastStore().error(`${copy}: ${failureDetail(e)}`);
    }
  }

  /**
   * Set the thumbs rating for an item to an explicit `level` on the −2..2 axis
   * (the caller — the ThumbRating widget — computes the next level itself). The
   * incoming level is clamped/validated into range, then the map is mutated
   * SYNCHRONOUSLY (optimistic) so the widget reflects it immediately while the
   * `setLikeLevel` write goes out in the background. On API error the optimistic
   * change is rolled back to the prior level and an error toast is surfaced
   * (mirrors `toggleFavorite`).
   */
  async function setLike(id: string, level: number, apiBase: string): Promise<void> {
    // Clamp/validate the requested level into the −2..2 integer axis so a stray
    // out-of-range value can never be persisted or cached.
    let next = Math.trunc(Number(level));
    if (!Number.isFinite(next)) next = 0;
    if (next < -2) next = -2;
    if (next > 2) next = 2;

    const previous = likeLevel(id);
    setEntry(id, { like_level: next });

    try {
      await client(apiBase).setLikeLevel(id, next);
      recordServerTruth(id, { like_level: next }); // UI-m48
    } catch (e) {
      // Roll back to the last level the SERVER confirmed (UI-m48; the prior
      // level is the fallback only when the server never spoke about the
      // item). UI-m49 + S-04: the action context and the client-authored
      // transport detail both ride the catalog; server text stays raw.
      const truth = serverTruth.get(id);
      setEntry(id, { like_level: truth ? truth.like_level : previous });
      useToastStore().error(`${t('itemActions.ratingSaveError')}: ${failureDetail(e)}`);
    }
  }

  /** Discard the cached client so the next call rebuilds it (e.g. on logout). */
  function reset(): void {
    entries.value = newEntries();
    serverTruth.clear(); // UI-m48: stale server records die with the cache
    apiClient = null;
  }

  return { entries, isFavorite, likeLevel, isWatched, get, hydrate, toggleFavorite, toggleWatched, setLike, reset };
});
