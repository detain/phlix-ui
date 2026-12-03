/**
 * Pinia server store — the persisted current-server selection.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

/** localStorage keys for the persisted current-server selection. */
export const CURRENT_SERVER_ID_KEY = 'phlix.currentServerId';
export const CURRENT_SERVER_NAME_KEY = 'phlix.currentServerName';
export const CURRENT_SERVER_URL_KEY = 'phlix.currentServerUrl';

function readStored(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode / quota) — selection just isn't persisted */
  }
}

/**
 * useServerStore — the hub's "current server" selection.
 *
 * On the hub the SPA browses ONE paired media server at a time, with every media
 * API call routed through the relay proxy (`/api/v1/servers/{id}/proxy/…`). This
 * store holds which server is selected; {@link createPhlixApp} derives the media
 * `apiBase` (provided as `mediaApiBase`) from it, so selecting a server re-points
 * the Browse/library/detail pages at that server's proxied API reactively.
 *
 * The selection is persisted to `localStorage` so a reload or a deep link into a
 * media route keeps browsing the same server (the id isn't carried in the route).
 * It is a no-op concept on the media server itself (where there is no "other
 * server" to browse — `mediaApiBase` just equals the app base).
 *
 * `currentServerUrl` is the paired server's own public origin (its first advertised
 * hostname candidate), persisted alongside the selection. The player uses it to
 * stream media bytes DIRECTLY from the server (`{url}/media/:id/stream?sig`) with
 * native Range, so that neither the bytes nor their bandwidth cost traverse the
 * hub. It is empty when the server reported no reachable URL — and since S247
 * that case is no longer dead: the byte stream falls back to the relay proxy,
 * which routes it (anchored), carries `Range` and returns the `206` +
 * `Content-Range` intact. See {@link mediaDirectBaseFor}.
 */
export const useServerStore = defineStore('server', () => {
  const currentServerId = ref<string | null>(readStored(CURRENT_SERVER_ID_KEY));
  const currentServerName = ref<string | null>(readStored(CURRENT_SERVER_NAME_KEY));
  const currentServerUrl = ref<string | null>(readStored(CURRENT_SERVER_URL_KEY));

  /**
   * Server-scope epoch — the S82 idiom of `useProfileStore`, mirroring every
   * genuine change of server scope so downstream stores can drop state that
   * belongs to the OLD server (finding phlix-ui-shell-005: media cache rows,
   * facets, and the libraries/themes loaded-latches all persisted across a
   * switch because nothing invalidated them).
   *
   * Implemented as a direct increment inside the two mutators rather than a
   * watcher: `currentServerId` only changes through them, so one `!==` check
   * per mutator is complete, the bump lands synchronously with the selection,
   * and boot rehydration (a `ref` initializer below, before any watcher could
   * attach) can never produce a false bump.
   *
   * Unlike `useProfileStore`'s epoch there is NO null exemption here: on the
   * hub, null -> id IS a scope change — the media `apiBase` flips from the
   * hub's own API to the server proxy (`mediaApiBaseFor` in
   * `createPhlixApp.ts`) — so unscoped and per-server data are distinct.
   */
  const epoch = ref(0);

  const hasCurrent = computed(() => currentServerId.value !== null);

  /**
   * Select the server to browse (persisted). Pass a display name for the shell and
   * the server's own public origin (used for direct media streaming; omit/empty
   * when the server has no reachable URL).
   */
  function setCurrent(id: string, name?: string, url?: string): void {
    if (id !== currentServerId.value) epoch.value += 1; // see `epoch` docblock
    currentServerId.value = id;
    currentServerName.value = name ?? null;
    currentServerUrl.value = url && url !== '' ? url : null;
    writeStored(CURRENT_SERVER_ID_KEY, id);
    writeStored(CURRENT_SERVER_NAME_KEY, name ?? null);
    writeStored(CURRENT_SERVER_URL_KEY, currentServerUrl.value);
  }

  /** Clear the selection (e.g. on logout or "back to all servers"). */
  function clear(): void {
    if (currentServerId.value !== null) epoch.value += 1; // id -> null is a scope change
    currentServerId.value = null;
    currentServerName.value = null;
    currentServerUrl.value = null;
    writeStored(CURRENT_SERVER_ID_KEY, null);
    writeStored(CURRENT_SERVER_NAME_KEY, null);
    writeStored(CURRENT_SERVER_URL_KEY, null);
  }

  return { currentServerId, currentServerName, currentServerUrl, hasCurrent, epoch, setCurrent, clear };
});
