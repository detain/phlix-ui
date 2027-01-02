/**
 * Pinia auth store — session, sign-in/out, profile and token handoff around ApiClient.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineStore } from 'pinia';
import { ref, computed, watch, inject, onScopeDispose, type ComputedRef, type InjectionKey } from 'vue';
import { ApiClient, defaultTokenStore, resetCookieSessionProbe, type AuthUser } from '../api/client';
import { ApiError } from '../api/errors';
import { resolveTokenStoreMode } from '../api/tokenStore';
import { useApiBase } from '../composables/useApiBase';
import { useMessages } from '../composables/useMessages';

/** The login path injected by the app (e.g. '/app/login'). Falls back to '/login'. */
type InjectedLoginPath = string | ComputedRef<string> | undefined;
function resolveLoginPath(injected: InjectedLoginPath): string {
    return typeof injected === 'string' ? injected : injected?.value ?? '/login';
}

/**
 * Parse the stable machine error code off a failed request, when the back end
 * carried one (`{ error, code }` envelope — same read as `useLibrariesStore`).
 * Returns `null` for network errors, non-ApiError throws, and bodies without a
 * usable `code`, so callers can distinguish "no code on the wire" from any
 * registered value. Error-code doctrine: components localize this code via the
 * `@phlix/contracts` registry catalog, never the server's English text.
 */
function parseErrorCode(e: unknown): string | null {
    if (!(e instanceof ApiError) || !e.body || typeof e.body !== 'object' || !('code' in e.body)) {
        return null;
    }
    return String((e.body as { code?: unknown }).code ?? '') || null;
}

/**
 * S-shell-010 (finding ui-shell-010): the STATUS half of the fetchUser death
 * law. The estate already rules that a 429/5xx answer is NOT a determinative
 * session death — `isTransientRefreshFailure` in api/client.ts spares the
 * pair on exactly these statuses through the refresh ladder
 * (phlix-ui-shell-035: "the hub sneezing says nothing about the pair"). That
 * predicate is module-private there; this mirrors it verbatim for the boot-
 * validation arm, so a throttled or outage-shaped /auth/me answer cannot
 * clear the tokens the ladder just kept.
 */
function isTransientApiStatus(status: number): boolean {
    return status === 429 || status >= 500;
}

/**
 * UI-m41 (review ui__fedev): the store's ONE live `phlix:auth-expired`
 * listener. The `window` binding is host-scoped while stores are pinia-scoped,
 * so a plain per-instantiation `addEventListener` accumulates one closure per
 * re-created store on hosts that rebuild Pinia (profile switch, re-auth, TV
 * remount): each dead closure pins its stale refs and fires on every dispatch.
 * Latest-wins — a fresh instantiation detaches its predecessor immediately,
 * and scope disposal (`disposePinia` / app unmount → the `onScopeDispose` arm,
 * the `usePreferencesStore` pagehide-pairing idiom) removes the last one.
 */
let activeAuthExpired: (() => void) | null = null;

/**
 * ui-design-034 (phlix-ui__design::S-design-026) — the typed injection key for
 * the app-provided auth session.
 *
 * WHY A VIEW AND NOT THE STORE. The value provided under this key IS the whole
 * pinia store (`createPhlixApp` provides `useAuthStore(pinia)`), but the ambient
 * contract consumers were asserting with a double cast
 * (`inject('auth', {…} as {isAdmin:boolean}) as {isAdmin:boolean}`) is only the
 * `isAdmin` read. Declaring the key as that narrow view is what lets BOTH sides
 * compile with zero casts: the full store is structurally assignable to it, and a
 * component that injects it can state a guest default of the same shape instead
 * of lying through an `as`. Widening this interface is ADDITIVE — a host that
 * already provides the store satisfies any member added here.
 *
 * The legacy `'auth'` string key remains honored as a fallback by the consumer
 * seam (same dual-read law as `PHLIX_COMMANDS_INJECTION_KEY` in
 * `useCommandStore.ts`: dev/visual harnesses and existing specs string-provide
 * it, and a host outside this package may too).
 */
export interface AuthInjectView {
    readonly isAdmin: boolean;
}

/** Typed injection key for {@link AuthInjectView}; see that interface for the dual-read law. */
export const PHLIX_AUTH_INJECTION_KEY: InjectionKey<AuthInjectView> = Symbol('phlixAuth');

/**
 * The guest default for a consumer that injects the auth view and gets nothing:
 * a viewer with no session is not an admin. Exported so the fallback is spelled
 * ONCE — a per-component `{ isAdmin: false }` literal is how the family grew
 * five private definitions of "no session" in the first place.
 */
export const GUEST_AUTH: AuthInjectView = { isAdmin: false };

export const useAuthStore = defineStore('auth', () => {
    // R-UI-10: resolve the store IN EFFECT at this store's creation (the pinia
    // setup runs on first use — the router guard — which is always AFTER
    // createPhlixApp registered any host token store, never a hardcoded
    // localStorage instance). It is passed explicitly to the client below so
    // token writes and Authorization reads share one instance.
    const tokenStore = defaultTokenStore();
    // The app's own API base, resolved reactively (a native client picks it at
    // runtime on the Connect screen, so it can change after this store — and its
    // client — already exist). The single `client` instance is kept (consumers
    // hold the reference); we re-point it in place whenever the base changes.
    const apiBase = useApiBase();
    // M-UI-10: the last-resort error lane speaks through the message catalog —
    // the same seam components use (`PhlixAppConfig.messages` override honored
    // inside an app context, English defaults outside one). Before this, the
    // store carried its own literals: the only "login" copy in a product that
    // everywhere else says "sign in", unperioded against the status-line law.
    const { t } = useMessages();
    // loginPath is set once at app boot (from config.routerBase) and never changes
    // after, but we watch it in case a native client ever supplies it as a ref.
    const injectedLoginPath = inject<InjectedLoginPath>('loginPath', '/login');
    const loginPath = computed(() => resolveLoginPath(injectedLoginPath));
    const client = new ApiClient({ tokenStore, baseUrl: apiBase.value, loginPath: loginPath.value });
    watch(apiBase, (base) => client.setBaseUrl(base));

    const user = ref<AuthUser | null>(null);
    const loading = ref(false);
    // S-shell-021 (finding ui-shell-022): avatar traffic gets its OWN busy flag.
    // `uploadAvatar`/`deleteAvatar` used to write the `loading` ref that
    // login()/signup() guard on, without consulting it themselves — so a
    // double-click fired concurrent POSTs with interleaved `finally` legs (the
    // last one to land cleared the flag while the other was still in flight),
    // and a sign-in attempted during an upload was judged by the WRONG action's
    // flag: permitted because avatar ops never checked it, or blocked by a
    // `loading` the user never set by signing in. `loading` now means exactly
    // "a credential exchange is in flight" and nothing else; `avatarBusy` means
    // "an avatar op is in flight" and is checked at entry by both avatar
    // methods. Login/signup semantics are untouched (phlix-ui-shell-038).
    const avatarBusy = ref(false);
    const error = ref<string | null>(null);
    // Stable machine code from the `{ error, code }` envelope of the last failed
    // request (null when the wire carried none). Components localize THIS, not
    // `error` — the server text is a debug fallback (error-code doctrine, W4).
    const errorCode = ref<string | null>(null);
    // Reactive mirror of the persisted token — localStorage reads aren't reactive,
    // so a plain computed over getAccessToken() would go stale after login/logout.
    // phlix-ui-once-033: under cookie custody the raw bearer NEVER lands here —
    // the witness is the boolean `true` (CP-014: no secret ever crosses JS
    // again); bearer mode keeps the raw mirror unchanged. Returned as state
    // below so the distinction is observable to pins and devtools.
    const accessToken = ref<string | true | null>(tokenStore.getAccessToken());
    // Has the one-shot boot session check (init()) run yet? `isLoggedIn` is only a
    // token-PRESENCE flag; on a reload we must validate that token against the back
    // end before any guard trusts it. Memoised so concurrent navigations share one
    // /auth/me round-trip.
    const initialized = ref(false);
    let initPromise: Promise<void> | null = null;

    // phlix-ui-shell-015 (S-ui-shell-08) — the account-scoped reset seam.
    // Bumped whenever the current session DIES or a new account is ADOPTED:
    // logout, a conclusively invalid token (fetchUser), the auth-expired event,
    // and a successful login/signup — exactly the transitions the hard
    // window.location logout used to mask (SPA paths have no reload). The
    // account-scoped caches (media grid/facets cache, per-item data + the
    // module-level detail cache) watch this epoch and wipe: media cache keys
    // are SERVER-scoped only, so a new account on a plain server would read
    // the previous one's rows under byte-identical keys. Consumers watch;
    // only the transition sites below bump it (and resetAllForAccount for
    // explicit teardowns). Mirrors useServerStore.epoch (S82) for accounts.
    const accountEpoch = ref(0);
    function resetAllForAccount(): void {
        accountEpoch.value += 1;
    }

    const isLoggedIn = computed(() => accessToken.value !== null);
    const isAdmin = computed(() => user.value?.is_admin === true);

    // M-UI-26: a determinatively dead refresh is cleared at the client (token
    // store + this event). Mirror it here so `isLoggedIn` goes false IMMEDIATELY
    // — previously a mid-session refresh failure left the store logged-in on
    // dead credentials until a page reload re-ran init(). No redirect and no
    // error fields: the router guards/pages own the UX (fetchUser-clears-state
    // precedent: the store owns the reactive vars, nothing louder).
    if (typeof window !== 'undefined') {
        if (activeAuthExpired) {
            window.removeEventListener('phlix:auth-expired', activeAuthExpired);
        }
        const onAuthExpired = () => {
            accessToken.value = null;
            user.value = null;
            // phlix-ui-shell-015: a proven-dead session is an account death —
            // the caches keyed to it die in the same synchronous block.
            resetAllForAccount();
        };
        window.addEventListener('phlix:auth-expired', onAuthExpired);
        activeAuthExpired = onAuthExpired;
        onScopeDispose(() => {
            window.removeEventListener('phlix:auth-expired', onAuthExpired);
            if (activeAuthExpired === onAuthExpired) {
                activeAuthExpired = null;
            }
        });
    }

    /**
     * Adopt a freshly-minted token pair (login, signup, or the S81 profile
     * SWITCH response) into both the persistent store and the reactive mirror,
     * so `isLoggedIn` and every request's `Authorization` header follow the new
     * session. Exposed for `useProfileStore.switchTo` — a switch re-mints the
     * pair (the profile claim lives in the JWT); storing the old one would keep
     * the session on the previous profile until expiry.
     *
     * phlix-ui-once-033: under cookie custody `tokenStore.setAccessToken` is a
     * deliberate no-op (the HttpOnly cookie is the credential) and the reactive
     * mirror stores only a boolean witness — the raw bearer must never
     * resurface in store state ($state, devtools, anything that serializes it).
     *
     * S-ui-once-35 law: adopting a session also
     * FORGETS the boot probe's answer for this target — minting a cookie
     * server-side invalidates any conclusive `'none'` (or evicted-evidence)
     * memo learned before it, and a stale memo would boot the next page signed
     * OUT through a live session. Paired with `ApiClient.logout()` clearing the
     * same memo; the reset is inert under bearer custody.
     */
    function setTokens(access: string, refresh: string): void {
        tokenStore.setAccessToken(access);
        tokenStore.setRefreshToken(refresh);
        accessToken.value = resolveTokenStoreMode(tokenStore) === 'cookie' ? true : access;
        resetCookieSessionProbe();
    }

    /**
     * Authenticate with a single identifier that may be EITHER a username or an
     * email. The value is always sent as `username`; it's ALSO sent as `email`
     * only when it looks like one (contains `@`). phlix-server reads `username`
     * (and falls back to an email lookup) and phlix-hub reads `username` then
     * `email`, so this satisfies both — while keeping a plain username out of any
     * `email` field a back end might format-validate up front.
     */
    async function login(identifier: string, password: string): Promise<boolean> {
        // Re-entry guard (phlix-ui-shell-038): a second concurrent call returns
        // false — "this call did not authenticate" — while the in-flight first
        // call owns the loading/error/session outcome. The check-and-set below
        // is atomic on the JS single thread, and the early return touches no
        // error state — fetchUser's verdict-style guard is the pattern.
        if (loading.value) return false;
        loading.value = true;
        error.value = null;
        errorCode.value = null;
        try {
            const body: Record<string, string> = { username: identifier, password };
            if (identifier.includes('@')) {
                body['email'] = identifier;
            }
            const data = await client.post<{
                access_token: string;
                refresh_token: string;
            }>('/api/v1/auth/login', body);

            setTokens(data.access_token, data.refresh_token);
            await fetchUser();
            // fetchUser() clears the tokens if it can't establish the user, so
            // report success only when the session actually stuck — a back end that
            // accepts the password but 404s/401s on /auth/me is treated as a failure.
            if (isLoggedIn.value) {
                // phlix-ui-shell-015: a login that STICKS is an account adoption —
                // bump even when no logout preceded it (in-place re-login over a
                // live, possibly DIFFERENT account, and the hard-reload safety net
                // is gone on SPA paths). The failed arms above never reach here.
                resetAllForAccount();
            }
            return isLoggedIn.value;
        } catch (e) {
            error.value = e instanceof Error ? e.message : t('auth.signInFailed');
            errorCode.value = parseErrorCode(e);
            return false;
        } finally {
            loading.value = false;
        }
    }

    async function signup(email: string, username: string, password: string): Promise<boolean> {
        // Same re-entry guard as login() (phlix-ui-shell-038): the in-flight
        // first call owns the outcome; the declined second call resolves false
        // without touching loading/error/session state.
        if (loading.value) return false;
        loading.value = true;
        error.value = null;
        errorCode.value = null;
        try {
            const data = await client.post<{
                access_token: string;
                refresh_token: string;
            }>('/api/v1/auth/register', { email, username, password });

            setTokens(data.access_token, data.refresh_token);
            await fetchUser();
            // Same as login(): only report success if the session survived fetchUser().
            if (isLoggedIn.value) {
                // phlix-ui-shell-015: signup is an account adoption too — a fresh
                // register over stale previous-account state must wipe it as well.
                resetAllForAccount();
            }
            return isLoggedIn.value;
        } catch (e) {
            error.value = e instanceof Error ? e.message : t('auth.signupFailed');
            errorCode.value = parseErrorCode(e);
            return false;
        } finally {
            loading.value = false;
        }
    }

    async function fetchUser(): Promise<'valid' | 'invalid' | 'unreachable' | 'skipped'> {
        // ui-shell-052: a logged-out no-op is NOT a server-confirmed session. It
        // used to return 'valid', so any caller reading 'valid' as "the back end
        // vouched for this session" mis-read a boot that never asked the server
        // anything as proof of a live login. 'skipped' names the no-network guard
        // for what it is; the guard itself and the code-reset behavior below are
        // unchanged.
        if (!isLoggedIn.value) return 'skipped';
        // Only a real attempt resets the code — the logged-out guard above keeps
        // a failure code the form is currently displaying from being wiped.
        errorCode.value = null;
        try {
            user.value = await client.getCurrentUser();
            return 'valid';
        } catch (e) {
            errorCode.value = parseErrorCode(e);
            user.value = null;
            if (e instanceof ApiError && !isTransientApiStatus(e.status)) {
                // The server ANSWERED and the session cannot load its own user —
                // determinative (401/403/404): clear. The pinned login-404 law
                // ("accepted password but /auth/me fails ⇒ logged out") keeps
                // every definitive answer's verdict semantics intact.
                tokenStore.clear();
                // S-shell-010 (finding ui-shell-010): broadcast the SAME
                // 'phlix:auth-expired' the client's expireSession fires on a
                // dead mid-session refresh — until now a boot-time death was
                // silent to the host UX (PhlixApp CU-107 toast + redirect, the
                // relay lifecycle's socket close), which only listens for the
                // event. The store's live M-UI-26 listener mirrors the
                // reactive half synchronously (accessToken null, epoch bump),
                // so the arm dispatches instead of duplicating that
                // bookkeeping. The witness check is the de-dupe: a 401 that
                // ran the refresh ladder has ALREADY broadcast — expireSession's
                // dispatch nulled the mirror through that same listener before
                // this catch ran — and re-dispatching would toast the user
                // twice for one death. A death the ladder never announced
                // (403/404, or a ladder-gated cookie 401) lands here with the
                // witness still set and gets exactly one broadcast.
                if (accessToken.value !== null) {
                    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('phlix:auth-expired'));
                    } else {
                        // SSR / no event bus: perform the mirror the listener would.
                        accessToken.value = null;
                        // phlix-ui-shell-015: the token is CONCLUSIVELY dead —
                        // the account behind it is gone; wipe the
                        // account-scoped caches before the caller bounces to login.
                        resetAllForAccount();
                    }
                }
                return 'invalid';
            }
            if (e instanceof ApiError) {
                // S-shell-010: the server ANSWERED, but transiently (429
                // throttle, 5xx outage) — the phlix-ui-shell-035 law the
                // client's refresh ladder already rules with: a hub sneeze
                // says nothing about the pair. The old blanket `instanceof
                // ApiError ⇒ clear` defeated the ladder one level up: a 502
                // that kept the tokens through the refresh dance cost them at
                // boot. Not a verdict — keep the tokens, surface the answer,
                // and let init() re-validate on the next protected navigation
                // (the 'unreachable' verdict drops the memo exactly as a
                // network error does).
                error.value = e.message || t('auth.serverUnreachable');
                return 'unreachable';
            }
            // M4 (fedev review): NetworkError/TimeoutError (offline reload,
            // server restart) is *unknown*, not *rejected* — the same M-UI-26
            // law the client's refresh path already honors. A reload while the
            // server is briefly unreachable must not cost the user a valid
            // token: keep it, surface the connection error, and let init()
            // re-validate on the next protected navigation.
            error.value = e instanceof Error ? e.message : t('auth.serverUnreachable');
            return 'unreachable';
        }
    }

    /**
     * S-ui-shell-05 (phlix-ui-shell-004, the WIRE arm): boot hydration under
     * cookie custody. A bearer boot never comes here — a JS-held token (or its
     * absence) already knows its own shape, and every pre-cookie consumer keeps
     * its zero-added-network law (probe short-circuits for bearer custody).
     * A cookie boot has NO bearer to restore: the HttpOnly session is invisible
     * to JS, so `isLoggedIn` is false even when the server would happily accept
     * the request — without this probe the app booted logged-out forever and
     * the shell-040 ladder guard never saw evidence (its set fills only from
     * probe verdicts). So ask the server once — COOKIE-DESIGN §4.3 boot
     * detection — and hand the 'session' witness to {@link fetchUser}, which
     * hydrates `user` exactly as the bearer path does. Cost, documented on
     * purpose: ONE `GET /api/v1/auth/me` per cookie boot, and the router guard
     * awaits it; every later boot attempt rides the probe memo (S-39 owns the
     * reset-seam half, this step the map-growth half).
     *
     * ui-shell-052: the tail call is {@link fetchUser}, so the union carries its
     * `'skipped'` too — a bearer boot with no token never reaches the probe and
     * settles conclusively logged-out through that arm.
     */
    async function hydrateSession(): Promise<'valid' | 'invalid' | 'unreachable' | 'skipped'> {
        if (accessToken.value === null && resolveTokenStoreMode(tokenStore) === 'cookie') {
            const verdict = await client.probeCookieSession();
            if (verdict === 'session') {
                // Not via setTokens — there is nothing to store; the boolean
                // witness IS the verdict (phlix-ui-once-033: no secret in JS).
                accessToken.value = true;
            } else if (verdict === 'unreachable') {
                // M4: not a verdict. Do not settle `initialized`; the next
                // protected navigation retries (the probe memo itself drops
                // the unreachable attempt inside the client).
                return 'unreachable';
            }
            // 'none' is conclusive: stay logged out and let init() settle.
        }
        return fetchUser();
    }

    /**
     * One-shot session bootstrap, run once from the router guard before the first
     * protected route resolves. A token restored from localStorage only makes
     * `isLoggedIn` true by its mere presence — it is NOT proof the session is still
     * valid. So if a token was restored, validate it against the back end exactly
     * once via {@link fetchUser}: a valid token populates `user` (so `isAdmin` and
     * the account badge are correct after a reload), and an invalid/expired token
     * is cleared by fetchUser() — which flips `isLoggedIn` to false so the guard
     * redirects to login instead of rendering protected/admin pages off a stale
     * token. A cookie-custody boot (no bearer to restore) first learns whether it
     * HAS a session via {@link hydrateSession}'s one probe — S-ui-shell-05.
     * A NETWORK failure is not a verdict (M4): the tokens are kept and the
     * memo is dropped so the next protected navigation retries. A REJECTION
     * drops the memo too (phlix-ui-shell-014): the error arm evicts the memo
     * and rethrows, so the poison cannot outlive the attempt that caught it —
     * the next navigation retries instead of every later `await init()`
     * throwing the same stale error forever (the rejected-chunk eviction
     * precedent, `loadErrorCatalog` in i18n/errors.ts). Memoised: the
     * validation runs at most once per conclusive outcome, and concurrent
     * callers await the same in-flight promise.
     */
    async function init(): Promise<void> {
        if (initialized.value) return;
        if (initPromise === null) {
            // hydrateSession() is a no-op when the boot is conclusively logged
            // out (bearer with no token; cookie probe answered 'none'); on a
            // definitive outcome it either populates `user` or clears the tokens.
            initPromise = hydrateSession().then(
                (outcome) => {
                    if (outcome === 'unreachable') {
                        // M4: an offline boot is NOT a verdict. Drop the memo so the
                        // next protected navigation re-validates, instead of the
                        // guard trusting token-presence-without-user forever.
                        initPromise = null;
                        return;
                    }
                    initialized.value = true;
                },
                (error: unknown) => {
                    // phlix-ui-shell-014: a boot that THREW (a client bug, an
                    // unexpected throw below the verdict arms) must not latch
                    // into the memo — every later `await init()` in a router
                    // guard would rethrow it and abort that navigation,
                    // app-wide, forever. Evict so the next call retries, and
                    // rethrow so the awaiting caller still sees the failure.
                    initPromise = null;
                    throw error;
                },
            );
        }
        return initPromise;
    }

    async function logout(): Promise<void> {
        // Delegate to the client so the loginPath-aware redirect is exercised.
        // Pass redirect=false so we handle navigation ourselves (consistent with
        // how fetchUser clears state on failure — the store owns the reactive vars).
        //
        // CP-016 ordering law (convicted S1, useAuthStore.cookie.test.ts):
        // reactive refs flip SYNCHRONOUSLY first — every sync-assert suite
        // (this file's, UserMenu, useProfileStore) pins that half — then the
        // client's logout leg is AWAITED before the hard navigation, because
        // a browser can abort the in-flight cookie-clearing POST the instant
        // the document unloads. Under bearer custody `client.logout(false)`
        // still resolves on the spot — the teardown leg S-once-002 added there
        // is fire-and-forget with `keepalive`, so nothing about this caller's
        // timing changed (L4/S2 re-pinned to the new shape) — and the only
        // caller that ever WAITS is the one whose session the POST ends.
        // The store remains the ONE navigation owner (CU-118).
        accessToken.value = null;
        user.value = null;
        // phlix-ui-shell-015: the account flip joins the SYNC half of the
        // CP-016 block — the caches must be dead before the awaited logout
        // leg, not after the document unloads.
        resetAllForAccount();
        await client.logout(false);
        if (typeof window !== 'undefined') {
            window.location.href = loginPath.value;
        }
    }

    async function uploadAvatar(file: File): Promise<void> {
        // S-shell-021 (finding ui-shell-022): re-entry guard on the DEDICATED
        // busy ref — the check-and-set is atomic on the JS single thread, so a
        // double-click cannot reach the wire twice. The declined second call is
        // a silent no-op that resolves and touches NO state (the guard-ordering
        // law from phlix-ui-shell-038: the early return sits above the
        // error/errorCode clear, so a displayed failure survives the click that
        // was turned away). It cannot await the first call's outcome — that
        // would hand the second caller the first one's throw.
        if (avatarBusy.value) return;
        avatarBusy.value = true;
        error.value = null;
        errorCode.value = null;
        try {
            const result = await client.uploadAvatar(file);
            if (user.value) {
                user.value.avatar_url = result.avatar_url;
            }
        } catch (e) {
            // ui-shell-032: the non-Error fallback speaks through the profiles
            // catalog (7 locales) instead of a raw-English store literal, so an
            // external host that surfaces `error` shows translated copy.
            error.value = e instanceof Error ? e.message : t('profiles.avatarUploadFailed');
            errorCode.value = parseErrorCode(e);
            throw e;
        } finally {
            avatarBusy.value = false;
        }
    }

    async function deleteAvatar(): Promise<void> {
        // S-shell-021 (finding ui-shell-022): same dedicated-ref guard as
        // uploadAvatar(). The two avatar ops share ONE busy flag, so a removal
        // cannot be started on top of an in-flight upload (the interleaved
        // `finally` legs that used to clear the flag early) — and neither op
        // can any longer be judged by, or judged against, login's flag.
        if (avatarBusy.value) return;
        avatarBusy.value = true;
        error.value = null;
        errorCode.value = null;
        try {
            await client.deleteAvatar();
            if (user.value) {
                user.value.avatar_url = null;
            }
        } catch (e) {
            // ui-shell-032: catalog voice, reused key — see uploadAvatar().
            error.value = e instanceof Error ? e.message : t('profiles.avatarRemoveFailed');
            errorCode.value = parseErrorCode(e);
            throw e;
        } finally {
            avatarBusy.value = false;
        }
    }

    return {
        user,
        loading,
        // S-shell-021: published so a host can disable its avatar controls on
        // the state that actually owns them, rather than on `loading`.
        avatarBusy,
        error,
        errorCode,
        // phlix-ui-once-033: the custody witness — raw mirror in bearer mode,
        // boolean `true` under cookie custody (never the secret), null logged out.
        accessToken,
        // phlix-ui-shell-015: account-transition epoch (state) + the named
        // reset-all action — the finding's "no reset-all seam is exported" fix.
        accountEpoch,
        isLoggedIn,
        isAdmin,
        client,
        login,
        signup,
        setTokens,
        fetchUser,
        init,
        logout,
        resetAllForAccount,
        uploadAvatar,
        deleteAvatar,
    };
});
