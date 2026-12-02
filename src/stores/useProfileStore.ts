/**
 * S82 — the self-service profile store: the client's single source of truth for
 * "which profile is this session acting as".
 *
 * ## Why the store exists
 *
 * The server re-mints the JWT pair on every switch (`ProfilesController::
 * switchProfile` → `AuthManager::buildAuthResponse`) and the profile claim
 * inside that token scopes favorites / history / resume server-side. So a
 * switch is only honest when the client BOTH stores the new tokens AND tells
 * every cached read that the scope changed — a local-only flag next to a stale
 * token would render the old profile's favorites under the new name. This store
 * owns both halves: the token handoff goes through `useAuthStore`, and every
 * active-profile change bumps `epoch`, the invalidation signal profile-scoped
 * caches key on.
 *
 * ## The Who's-watching gate
 *
 * `gateOpen` is the PASSIVE screen condition: loaded + MORE THAN ONE profile +
 * no choice made yet this session. One-profile accounts never see it (the
 * server already activated their sole profile); a failed list read never opens
 * a gate nobody can pass — no passive lockout. The user can still ASK for the
 * picker: `openGate()` sets `arming`, and PhlixApp additionally mounts the
 * screen while `arming && !loaded`, so the loading/error panes with their
 * Retry button are reachable — the read that failed passively at boot gets a
 * surface to retry from, never a dead click.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import { ApiClient } from '../api/client';
import { ApiError, errMessage } from '../api/errors';
import { AdminUsersApi, type OwnProfile } from '../api/admin/users';
import { ProfilesApi } from '../api/profiles';
import { useApiBase } from '../composables/useApiBase';
import { useMessages } from '../composables/useMessages';
import { isRegisteredErrorCode } from '../i18n/errors';
import type { MessageKey } from '../i18n/messages';
import { wireErrorCode } from '../utils/wireErrors';
import { useAuthStore } from './useAuthStore';

/**
 * localStorage mirror of the active profile id — a UI hint so the first paint
 * after reload marks the right tile, NOT the authority: every `load()` adopts
 * the server row whose `is_active` is true (that column is what the backend
 * actually enforces via the JWT claim).
 *
 * S464 — this constant is the per-account namespace PREFIX: the storage key in
 * use is `phlix.active_profile.<account-id>` ({@link activeProfileStorageKey}).
 * The old single global key leaked one account's hint onto every other account
 * sharing the browser (wrong tile painted, wrong seed until `load()` corrected
 * scope). Census at implementation time: this module, its test file and the
 * `src/index.ts` re-export were the ONLY readers/writers in the estate — zero
 * hits for the literal in phlix-server / phlix-hub sources (read-only check),
 * so nothing outside phlix-ui is coupled to the key.
 *
 * COMPAT — DOCUMENTED RESET (not migration): a pre-existing un-namespaced
 * `phlix.active_profile` value is DISCARDED (removed on store boot) and never
 * fallback-read. Justification: the value is a non-authoritative paint hint —
 * `load()` adopts the server-active row within a request of boot anyway — while
 * a fallback-read would re-import the exact cross-account leak this key change
 * fixes (whose account owns a bare, unlabelled id? reading it for account A can
 * paint account B's tile). Users lose at most a one-frame stale tile highlight.
 */
export const ACTIVE_PROFILE_KEY = 'phlix.active_profile';

/**
 * S464 lane marker — code-resident literal for the merge ritual (namespacing
 * of the active-profile storage key per account, with the legacy-key reset
 * above).
 */
export const S464ACCTNSKEYX9K5 = 'active-profile-account-namespace';

/** The pre-S464 global key (no account suffix). Removed on boot, never read. */
const LEGACY_ACTIVE_PROFILE_KEY = ACTIVE_PROFILE_KEY;

/** The localStorage key carrying {@link accountId}'s active-profile hint. */
export function activeProfileStorageKey(accountId: string): string {
  return `${ACTIVE_PROFILE_KEY}.${accountId}`;
}

/**
 * S463 lane marker — code-resident literal for the merge ritual. The change it
 * tags: when `removeProfile` deletes the ACTIVE row and the re-list ADOPTS a
 * replacement, that adoption (null → surviving id) deliberately bumps `epoch`
 * outside the id watcher — the watcher skips null → id transitions by design
 * (boot adoption is not a switch), so without the explicit bump, epoch-scoped
 * re-read listeners would never see the healed scope.
 */
export const S463EPOCHBUMPX9K4 = 'remove-adopt-epoch-bump';

function readStoredActiveProfileId(accountId: string | null): string | null {
  if (typeof localStorage === 'undefined' || accountId === null) return null;
  const raw = localStorage.getItem(activeProfileStorageKey(accountId));
  return typeof raw === 'string' && raw !== '' ? raw : null;
}

function persistActiveProfileId(accountId: string | null, id: string | null): void {
  if (typeof localStorage === 'undefined' || accountId === null) return;
  const key = activeProfileStorageKey(accountId);
  if (id === null) localStorage.removeItem(key);
  else localStorage.setItem(key, id);
}

/** Drop the pre-S464 global key if an old build left one behind (documented reset). */
function discardLegacyActiveProfileKey(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(LEGACY_ACTIVE_PROFILE_KEY);
}

/**
 * Outcome of the PIN ceremony's verify call (S-ui-once-04) — the server's
 * wire arms plus a generic error, as a discriminated union so the prompt
 * branches on `kind` without re-inspecting HTTP codes. `message` values are
 * localized: the server's `{error, code}` envelope passes through
 * `src/i18n/errors.ts` for `profile.pin_mismatch` / `rate_limited` before it
 * ever reaches this type.
 */
export type PinVerifyOutcome =
  | { kind: 'ok' }
  | { kind: 'mismatch'; message: string }
  | { kind: 'no-pin' }
  | { kind: 'throttled'; message: string }
  | { kind: 'error'; message: string };

export const useProfileStore = defineStore('profile', () => {
  const auth = useAuthStore();
  // The APP'S own base (profiles are an AuthMiddleware surface of this app's
  // backend — never the hub relay-proxy base), same resolution as useAuthStore.
  const apiBase = useApiBase();

  // ---- S464 account plumbing for the namespaced storage mirror ---------------
  // The account whose key we read/write. `auth.user` is hydrated asynchronously
  // (`init()` → `fetchUser()`), so at boot this may be null until the account
  // arrives; it survives a logout long enough for `reset()` to clear the right
  // key, and the arrival watch re-seeds for the next account.
  function currentAccountId(): string | null {
    const id = auth.user?.id;
    return typeof id === 'string' && id !== '' ? id : null;
  }
  let mirrorAccount = currentAccountId();
  discardLegacyActiveProfileKey();

  /** Hydrated rows from `GET /api/v1/profiles` (server order: active first). */
  const profiles = ref<OwnProfile[]>([]);
  const loading = ref(false);
  /** Has the list read completed at least once since boot / after `reset()`? */
  const loaded = ref(false);
  const error = ref<string | null>(null);
  /**
   * phlix-ui-shell-002 — the machine-readable failure slot, mirroring the
   * `useLibrariesStore` seam: the server's registered `{error, code}` envelope
   * code when the refusal carries one, otherwise the store's OWN catalog key
   * for this failure (`profiles.*Error`). Render sites localize by this slot
   * (see WhoIsWatching); `error` stays the human fallback. Null on success and
   * whenever an action re-enters.
   */
  const errorCode = ref<string | null>(null);
  /** The session's active profile id (server `is_active` once loaded). */
  const activeProfileId = ref<string | null>(readStoredActiveProfileId(mirrorAccount));
  /** Id of the profile whose switch request is in flight (per-tile busy flag). */
  const switchingId = ref<string | null>(null);
  /**
   * Was the Who's-watching choice already made this session? Set on a
   * successful switch or an explicit acknowledge; cleared by `reset()` (logout).
   * Session-scoped on purpose: a reload re-asks, matching the post-login intent.
   */
  const choiceMade = ref(false);
  /**
   * Did the user EXPLICITLY ask for the picker (UserMenu → "Switch Profile")?
   * While `arming` and the list is still not `loaded`, PhlixApp mounts the
   * screen anyway so its loading/error + Retry panes are reachable — without
   * this, `gateOpen`'s `loaded` term would make a post-failure "Switch Profile"
   * a dead click. Cleared the moment a choice exists (switch accepted,
   * acknowledged) or by `reset()`; it never outlives the surface it armed.
   */
  const arming = ref(false);

  // Bump on every REAL profile-scope change (id → different id). null → id is
  // boot adoption of the server-active row, not a switch — caches written under
  // the login token already carry that scope, so a clear there would be noise.
  const epoch = ref(0);

  /**
   * Lazily-constructed, long-lived ApiClient (the `useUserItemDataStore`
   * convention — `setBaseUrl` in place instead of rebuilding), wrapped by the
   * typed `AdminUsersApi` profile client. S-ui-once-04: the same lazy client
   * also backs `ProfilesApi` (the PIN ceremony verb), so both wrappers share
   * one connection layer.
   */
  let apiClient: ApiClient | null = null;
  function client(base: string): ApiClient {
    if (!apiClient) apiClient = new ApiClient({ baseUrl: base });
    else apiClient.setBaseUrl(base);
    return apiClient;
  }
  function api(base: string): AdminUsersApi {
    return new AdminUsersApi(client(base));
  }

  // Failure copy resolves through the same PhlixAppConfig.messages seam
  // useLibrariesStore adopted — honored inside an app context, English
  // DEFAULT_MESSAGES fallbacks outside one.
  const { t } = useMessages();

  /** The registered code a server refusal carried, else `key` (phlix-ui-shell-002). */
  function failureCode(e: unknown, key: MessageKey): string {
    const code = wireErrorCode(e);
    if (code !== null && isRegisteredErrorCode(code)) return code;
    const body = e instanceof ApiError ? e.body : null;
    const slot =
      body && typeof body === 'object' ? (body as { error?: unknown }).error : undefined;
    return typeof slot === 'string' && isRegisteredErrorCode(slot) ? slot : key;
  }

  /** Record a failed verb: localized fallback copy plus its machine code. */
  function setFailure(key: MessageKey, e?: unknown): void {
    error.value = errMessage(e, t(key));
    errorCode.value = failureCode(e, key);
  }

  // ---- derived state ----------------------------------------------------------

  const hasMultipleProfiles = computed(() => profiles.value.length > 1);
  const activeProfile = computed(
    () => profiles.value.find((p) => p.id === activeProfileId.value) ?? null,
  );
  /** The Who's-watching screen's visibility — see the file docblock for why
   *  exactly these three terms and no more. */
  const gateOpen = computed(
    () => loaded.value && profiles.value.length > 1 && !choiceMade.value,
  );
  /**
   * The cache-scope fragment every profile-scoped read keys on — favorites,
   * watch history, media-store pages. `'account'` is the pre-load / no-profile
   * state: the account-wide scope the login token carries.
   */
  const scopeKey = computed(() => activeProfileId.value ?? 'account');

  // ---- actions ----------------------------------------------------------------

  /**
   * The read currently in flight, shared by every caller that arrives before it
   * settles (phlix-ui-shell-046 / S-ui-shell-31 — the themes/libraries join
   * pattern). Cleared in the flight's `finally`, so the next call starts
   * fresh, and by `reset()`, so a flight from a signed-out session is never
   * handed to the next one.
   */
  let inflight: Promise<void> | null = null;

  /**
   * Fetch the caller's profiles (`GET /api/v1/profiles`). Concurrent-safe by
   * JOINING (S-ui-shell-31, phlix-ui-shell-046): a call that arrives while a
   * read is in flight returns the in-flight promise — same single request as
   * the old `loading` early-exit, but it RESOLVES WITH THE FLIGHT'S FRESH DATA
   * instead of returning while the outcome is still unknown. The early-exit
   * made `await load(true)` after a create/rename/delete a lie whenever a
   * boot (or another mutation's) read overlapped: the caller proceeded on
   * pre-mutation rows. `useThemesStore` / `useLibrariesStore` already join;
   * this store now matches them.
   * On success the row with `is_active` true becomes `activeProfileId` — the
   * server is the authority; the localStorage mirror only pre-fills the very
   * first paint.
   */
  async function load(force = false): Promise<void> {
    if (inflight) return inflight;
    if (loaded.value && !force) return;
    loading.value = true;
    error.value = null;
    errorCode.value = null;
    inflight = (async () => {
      try {
        const rows = await api(apiBase.value).listOwnProfiles();
        profiles.value = rows;
        loaded.value = true;
        const serverActive = rows.find((p) => p.is_active)?.id ?? null;
        if (serverActive !== null && serverActive !== activeProfileId.value) {
          activeProfileId.value = serverActive;
          persistActiveProfileId(mirrorAccount, serverActive);
        }
      } catch (e) {
        setFailure('profiles.loadError', e);
      } finally {
        loading.value = false;
        inflight = null;
      }
    })();
    return inflight;
  }

  /** Retry after a failed list read (the screen's Retry button). */
  function retry(): Promise<void> {
    loaded.value = false;
    return load();
  }

  /**
   * Switch the session to `profileId` via the REAL endpoint
   * (`POST /api/v1/profiles/{id}/switch`) and adopt everything it returns:
   * the re-minted token pair (through `useAuthStore` so the reactive
   * `accessToken` mirror moves with it), the `user` payload, and the active id.
   *
   * Returns `true` only after the server accepted the switch — on any failure
   * the session stays on the old profile with `error` set, never optimistically
   * flipped. Re-activating the ALREADY-active profile is the one honest local
   * no-op: it closes the gate without a round-trip, because the server state
   * already equals the requested state.
   */
  async function switchTo(profileId: string): Promise<boolean> {
    if (profileId === '') {
      setFailure('profiles.unknownProfileError');
      return false;
    }
    if (profileId === activeProfileId.value) {
      choiceMade.value = true;
      arming.value = false;
      return true;
    }
    switchingId.value = profileId;
    error.value = null;
    errorCode.value = null;
    try {
      const result = await api(apiBase.value).switchProfile(profileId);
      // The switch response IS the new session (S81 blocker record: tokens are
      // re-minted because the profile claim lives in the JWT). Persist them the
      // same way login does.
      auth.setTokens(result.access_token, result.refresh_token);
      if (result.user && typeof result.user === 'object') auth.user = result.user;
      activeProfileId.value = result.profile_id ?? profileId;
      persistActiveProfileId(mirrorAccount, activeProfileId.value);
      choiceMade.value = true;
      arming.value = false;
      // Keep the cached list's flags truthful so tiles re-render without refetch.
      profiles.value = profiles.value.map((p) => ({ ...p, is_active: p.id === activeProfileId.value }));
      return true;
    } catch (e) {
      setFailure('profiles.switchError', e);
      return false;
    } finally {
      switchingId.value = null;
    }
  }

  /**
   * ## PIN ceremony verify — `POST /api/v1/profiles/{id}/pin/verify`
   *
   * Honest asymmetry record (phlix-ui-once-006, S-ui-once-04, 2026-11-30):
   * THE SERVER'S SWITCH PATH DOES NOT ENFORCE THE PIN TODAY. Committed
   * phlix-server truth: `ProfilesController::switchProfile` never reads the
   * PIN, and `GET /api/v1/profiles` carries no `has_pin`/`pin_protected` flag
   * (the list SELECT hydrates only `p.*` + `content_rating`; `pin_hash` never
   * leaves the model), so the client CANNOT know whether a profile is PIN
   * configured before asking. This ceremony is therefore a client-side UX
   * gate: it defends the picker's intent (a chosen profile requires its PIN
   * to be entered and verified against the real endpoint), not the wire —
   * an attacker calling `/switch` directly bypasses nothing new, because the
   * endpoint never checked. The value ships the day the server enforces the
   * flag it will read; until then this function plus the prompt are the
   * complete client half, and the 409 `profile.no_pin` arm is the honest
   * "not configured" answer the surface displays as the set-PIN route.
   *
   * No local gating beyond the ceremony: no client-side attempt counters, no
   * remembered pin state, no suppression of the prompt. The server's DB-backed
   * `rate_limiter.pin_verify` (5 per 300 s per profile) owns throttling; the
   * 429 it answers with maps to `throttled` verbatim.
   */
  async function verifyPin(profileId: string, pin: string): Promise<PinVerifyOutcome> {
    try {
      await new ProfilesApi(client(apiBase.value)).verifyPin(profileId, pin);
      return { kind: 'ok' };
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 403) return { kind: 'mismatch', message: errMessage(e, 'That PIN is not correct.') };
        if (e.status === 409) return { kind: 'no-pin' };
        if (e.status === 429) return { kind: 'throttled', message: errMessage(e, 'Too many PIN attempts.') };
      }
      return { kind: 'error', message: errMessage(e, 'Could not verify the PIN.') };
    }
  }

  /**
   * Close the gate WITHOUT switching — the user accepts the server-active
   * profile (or an account with no usable row) and proceeds into the app.
   */
  function acknowledgeChoice(): void {
    choiceMade.value = true;
    arming.value = false;
  }

  /**
   * Re-open the Who's-watching gate on purpose (UserMenu → "Switch Profile").
   * `gateOpen` alone still decides the visible case (loaded + >1 profile) — but
   * `arming` additionally mounts the screen while a re-read is pending or has
   * failed, so this click is never dead: after a failed boot load, "Switch
   * Profile" IS the user-initiated retry, and its loading/error+Retry panes are
   * reachable. With a single profile the list arrives and the surface closes
   * itself — nothing to switch to, correctly a no-op visual.
   */
  function openGate(): void {
    choiceMade.value = false;
    arming.value = true;
    if (!loaded.value && !loading.value) void retry();
  }

  // ── Self-service mutations (Manage Profiles surface) ─────────────────────────
  // Each write goes to the real endpoint, then RE-LISTS: the row set the UI
  // shows is always the server's, never a locally-patched guess. A refusal
  // lands in two slots (phlix-ui-shell-002): `errorCode` carries the machine
  // code (the server's registered `{error, code}` value, else this store's
  // `profiles.*Error` catalog key) for render-site localization, and `error`
  // keeps the human string (server `errMessage` passthrough or the localized
  // catalog default) as the display fallback.

  /** `POST /api/v1/profiles` → re-lists on success. Resolves true when created. */
  async function createProfile(name: string): Promise<boolean> {
    error.value = null;
    errorCode.value = null;
    try {
      await api(apiBase.value).createOwnProfile({ name });
      await load(true);
      return true;
    } catch (e) {
      setFailure('profiles.createError', e);
      return false;
    }
  }

  /** `PUT /api/v1/profiles/{id}` (rename only — activation is switch-only). */
  async function rename(profileId: string, name: string): Promise<boolean> {
    error.value = null;
    errorCode.value = null;
    try {
      await api(apiBase.value).updateOwnProfile(profileId, { name });
      await load(true);
      return true;
    } catch (e) {
      setFailure('profiles.renameError', e);
      return false;
    }
  }

  /**
   * `DELETE /api/v1/profiles/{id}` → re-lists on success. Refusing the LAST
   * profile is the SERVER's rule (409 `profile.last_profile`); the store just
   * surfaces it. Deleting the active-but-not-last row is allowed — the next
   * load adopts whatever `is_active` row remains, healing the scope, and that
   * adoption bumps `epoch` explicitly (S463) so scoped caches re-read from the
   * survivor rather than staying pinned to the dropped row's scope.
   */
  async function removeProfile(profileId: string): Promise<boolean> {
    error.value = null;
    errorCode.value = null;
    try {
      await api(apiBase.value).removeOwnProfile(profileId);
      const wasActive = profileId === activeProfileId.value;
      if (wasActive) {
        // The deleted row can no longer be the scope; drop the mirror and let
        // the re-list adopt the surviving active profile (null until it does).
        activeProfileId.value = null;
        persistActiveProfileId(mirrorAccount, null);
      }
      await load(true);
      if (wasActive && activeProfileId.value !== null) {
        // S463 — the healing ADOPTION is a real scope change (the interim null
        // above, if it fired at all, left listeners on an anonymous scope, and
        // the id watcher never bumps null → id). Land the replacement explicitly
        // so every epoch-scoped re-read runs against the surviving profile.
        epoch.value += 1;
      }
      return true;
    } catch (e) {
      setFailure('profiles.deleteError', e);
      return false;
    }
  }

  /**
   * Drop every trace of the account's profile state — call on logout so the
   * next session's gate decisions and cache scopes start clean.
   */
  function reset(): void {
    profiles.value = [];
    loading.value = false;
    // The join slot is the dedup authority now (S-ui-shell-31): it must die at
    // the logout boundary too, or a read still in flight at sign-out is handed
    // to the NEXT session's load() — zero requests for the new account and the
    // stale flight's rows repopulating a freshly reset store.
    inflight = null;
    loaded.value = false;
    error.value = null;
    errorCode.value = null;
    switchingId.value = null;
    choiceMade.value = false;
    arming.value = false;
    activeProfileId.value = null;
    persistActiveProfileId(mirrorAccount, null);
  }

  // The invalidation signal: any real change of active profile — a completed
  // switch here, or a server row that turns out to be active on load — bumps
  // `epoch`. Profile-scoped consumers (`useUserItemDataStore`, the media grid
  // cache, the favorites/history screens) watch THIS number, never the id, so a
  // scope→scope swap always clears even when an id repeats after a delete.
  // The one transition deliberately NOT bumped here is null → id (boot/first
  // adoption); `removeProfile` compensates with an explicit bump when a delete
  // heals into a replacement scope (S463), because THAT null → id is a change.
  watch(activeProfileId, (next, prev) => {
    if (prev !== null && next !== prev) epoch.value += 1;
  });

  // Sign-out clears every trace of the account's profile state (list, gate
  // decision, active mirror) — the next session re-asks from the server. A
  // hard-reload logout makes this moot, but an SPA-side transition must not
  // leave a stale gate decision or cache scope behind.
  watch(
    () => auth.isLoggedIn,
    (loggedIn) => {
      if (!loggedIn) reset();
    },
  );

  // S464 — the account can arrive AFTER this store was constructed (boot with a
  // stored token: `fetchUser()` resolves async) or REPLACE the previous one
  // (re-login as another user on the same browser). Adopt the newcomer's own
  // namespaced key, and only into a null mirror — never overwriting a live
  // session scope, and null → id does not bump epoch (boot-adoption rule).
  watch(currentAccountId, (account, prev) => {
    if (account === null || account === prev) return;
    mirrorAccount = account;
    if (activeProfileId.value === null) {
      activeProfileId.value = readStoredActiveProfileId(account);
    }
  });

  return {
    profiles,
    loading,
    loaded,
    error,
    errorCode,
    activeProfileId,
    switchingId,
    choiceMade,
    arming,
    epoch,
    hasMultipleProfiles,
    activeProfile,
    gateOpen,
    scopeKey,
    load,
    retry,
    switchTo,
    verifyPin,
    createProfile,
    rename,
    removeProfile,
    acknowledgeChoice,
    openGate,
    reset,
  };
});
