/**
 * useThemesStore (S86) — the server’s theme catalogue, fetched once per session (idempotent load).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { fetchThemes } from '../api/themes';
import { errMessage } from '../api/errors';
import { useMessages } from '../composables/useMessages';
import { activeThemeStyle, type ActiveThemeStyle, type ServerTheme } from '../composables/themeTokens';
import { useServerStore } from './useServerStore';

/**
 * useThemesStore (S86) — the server's theme catalogue, fetched once per session.
 *
 * Deliberately shaped like `useLibrariesStore`: `load()` is idempotent, dedupes
 * a concurrent in-flight call, and a failure is RECORDED rather than thrown. A
 * failed load must be a complete non-event for the user — the three built-in
 * themes live in the SPA's own stylesheet and are already painted, so an
 * unreachable/unauthenticated `/api/v1/themes` just means the picker shows
 * three entries instead of four.
 *
 * The store holds only the catalogue. Nothing here touches the DOM; applying a
 * theme is `useTheme`'s job, which reads `styleFor()`.
 */
export const useThemesStore = defineStore('themes', () => {
  /** Every theme the server serves — built-ins first, then plugin themes by id. */
  const items = ref<ServerTheme[]>([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref<string | null>(null);

  let inflight: Promise<void> | null = null;
  // Bumped whenever a load must be invalidated mid-flight (reset()); a payload
  // whose token no longer matches is dropped instead of resurrecting state.
  let loadSeq = 0;
  // Server selection scope (finding phlix-ui-shell-005): each server serves its own
  // theme catalogue; the loaded latch must not outlive a switch. Read-only here.
  const serverStore = useServerStore();

  // Failure copy resolves through the same PhlixAppConfig.messages seam
  // useAuthStore/useUserItemDataStore adopted — honored inside an app
  // context, English DEFAULT_MESSAGES fallbacks outside one.
  const { t } = useMessages();

  /**
   * Fetch the catalogue. No-ops once loaded (pass `force` after enabling or
   * disabling a theme plugin).
   *
   * The base encodes its state in the TYPE, not in a sentinel string:
   *  - `''` is a VALID base. The server and hub inject `apiBase: ''`
   *    deliberately to mean "same-origin, use relative URLs" (see
   *    phlix-server `SharedUiController`), and `ApiClient` resolves `''` +
   *    path exactly right. Conflating `''` with "absent" here was the hosted-
   *    SPA bug: plugin themes never appeared on server/hub mounts. This store
   *    was the estate's only one to do it — `useLibrariesStore` has always
   *    fetched on `''`.
   *  - `null` is the explicit "no API configured at all" signal — a host app
   *    or unit test that must make zero network calls. Only that no-ops.
   */
  async function load(apiBase: string | null, force = false): Promise<void> {
    if (apiBase === null) return;
    if (loaded.value && !force) return;
    if (inflight) return inflight;

    loading.value = true;
    error.value = null;
    // Token guard: a reset() mid-flight (switch or explicit) bumps `loadSeq`, so
    // a payload resolving after the supersede is dropped instead of applying.
    const seq = ++loadSeq;
    inflight = (async () => {
      try {
        const next = await fetchThemes(apiBase);
        if (seq !== loadSeq) return;
        items.value = next;
        loaded.value = true;
      } catch (e) {
        if (seq !== loadSeq) return;
        error.value = errMessage(e, t('settings.themeLoadFailed'));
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
   * Drop the cached catalogue and the loaded latch (finding phlix-ui-shell-005);
   * the next `load()` re-fetches against the current server. An in-flight response
   * is discarded by the identity guard in `load()`.
   */
  function reset(): void {
    loadSeq += 1; // invalidate any in-flight payload (token guard in load())
    inflight = null;
    loading.value = false;
    items.value = [];
    loaded.value = false;
    error.value = null;
  }

  watch(
    () => serverStore.epoch,
    () => reset(),
  );

  /**
   * The non-built-in themes, i.e. everything a theme PLUGIN contributed. These
   * are what the appearance picker appends after its three static entries.
   */
  const pluginThemes = computed(() => items.value.filter((t) => !t.builtIn));

  /** Look up a theme by id (e.g. to label the current selection). */
  function byId(id: string): ServerTheme | undefined {
    return items.value.find((t) => t.id === id);
  }

  /**
   * The `<html>` style a chosen theme id needs — a built-in base to sit on plus
   * the flattened token map — or null for a built-in (nothing to apply) or an
   * id this server does not serve.
   */
  function styleFor(id: string): ActiveThemeStyle | null {
    return activeThemeStyle(id, items.value);
  }

  return { items, loading, loaded, error, pluginThemes, load, byId, styleFor, reset };
});
