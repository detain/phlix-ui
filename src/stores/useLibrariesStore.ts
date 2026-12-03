/**
 * useLibrariesStore — shared cache of the viewer’s display-sorted libraries.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import { fetchLibraries, type LibrarySummary } from '../api/libraries';
import { errMessage, ApiError } from '../api/errors';
import { useMessages } from '../composables/useMessages';
import { useServerStore } from './useServerStore';

/**
 * useLibrariesStore — a tiny shared cache of the viewer's libraries (already
 * sorted for display). Both the Browse rails and the dynamic library nav read
 * from here, so the list is fetched once per session and reused (the shell nav
 * and the Browse page would otherwise each hit `/api/v1/libraries`).
 *
 * `load()` is idempotent: it no-ops once loaded (pass `force` after a library
 * is created/removed in admin) and dedupes a concurrent in-flight call. A failed
 * load leaves `items` empty and records `error`; the Browse page renders an
 * EmptyState and the nav simply shows no library links (it never blocks the app).
 */
export const useLibrariesStore = defineStore('libraries', () => {
  const items = ref<LibrarySummary[]>([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref<string | null>(null);
  // The machine-readable error `code` from an `ApiError` body (e.g. the hub relay
  // proxy's `server.offline` / `server.relay_unavailable` 503s), preserved
  // ALONGSIDE `error` because `extractError` collapses the payload to its short
  // `error` label and drops the `code`. Consumers (BrowsePage) map it to an
  // actionable message; null when the failure carried no code (plain Error, etc.).
  const errorCode = ref<string | null>(null);

  let inflight: Promise<void> | null = null;
  // Bumped whenever a load must be invalidated mid-flight (reset()); a payload
  // whose token no longer matches is dropped instead of resurrecting state.
  let loadSeq = 0;
  // Server selection scope (finding phlix-ui-shell-005): the loaded latch and the
  // listing belong to the CURRENT server — a hub's own libraries and a proxied
  // server's list are different datasets. Read-only here; the epoch watcher below
  // is the invalidation seam.
  const serverStore = useServerStore();

  // Failure copy resolves through the same PhlixAppConfig.messages seam
  // useAuthStore/useUserItemDataStore adopted — honored inside an app
  // context, English DEFAULT_MESSAGES fallbacks outside one.
  const { t } = useMessages();

  async function load(apiBase: string, force = false): Promise<void> {
    if (loaded.value && !force) return;
    if (inflight) return inflight;

    loading.value = true;
    error.value = null;
    errorCode.value = null;
    // Token guard: a reset() mid-flight (switch or explicit) bumps `loadSeq`, so
    // a payload resolving after the supersede is dropped instead of applying.
    const seq = ++loadSeq;
    inflight = (async () => {
      try {
        const next = await fetchLibraries(apiBase);
        if (seq !== loadSeq) return;
        items.value = next;
        loaded.value = true;
      } catch (e) {
        if (seq !== loadSeq) return;
        error.value = errMessage(e, t('browse.loadLibrariesError'));
        errorCode.value =
          e instanceof ApiError && e.body && typeof e.body === 'object' && 'code' in e.body
            ? String((e.body as { code?: unknown }).code ?? '') || null
            : null;
      } finally {
        if (seq === loadSeq) {
          loading.value = false;
          inflight = null;
        }
      }
    })();
    return inflight;
  }

  /**
   * Drop the cached listing and the loaded latch (finding phlix-ui-shell-005).
   * Called on server switch via the epoch watcher below, and exported for pages
   * that need an explicit reset; the next `load()` re-fetches. An in-flight
   * response is discarded by the identity guard in `load()`.
   *
   * Consumed by the shell's library-nav watch (finding phlix-ui-shell-027): that
   * watch is keyed on the effective media base, so a server switch flips the
   * epoch (this reset) AND re-fires the watch with the new base — the nav
   * re-enters `load()` against the newly selected server in the same flush
   * instead of keeping the old server's listing behind the loaded latch.
   */
  function reset(): void {
    loadSeq += 1; // invalidate any in-flight payload (token guard in load())
    inflight = null;
    loading.value = false;
    items.value = [];
    loaded.value = false;
    error.value = null;
    errorCode.value = null;
  }

  watch(
    () => serverStore.epoch,
    () => reset(),
  );

  /** Look up a loaded library by id (e.g. to title the per-library page). */
  function byId(id: string): LibrarySummary | undefined {
    return items.value.find((l) => l.id === id);
  }

  return { items, loading, loaded, error, errorCode, load, byId, reset };
});
