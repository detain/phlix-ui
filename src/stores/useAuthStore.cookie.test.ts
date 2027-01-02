/**
 * CP-016 (store half) — the auth store's logout orchestration under cookie
 * custody (COOKIE-DESIGN §4.3(5), CU-118 navigation-owner law preserved).
 *
 * At 9a2fdc13 `useAuthStore.logout()` was fully synchronous: it cleared the
 * client, its own refs, and hard-navigated — all before any network leg could
 * even exist. Under cookie custody that ordering silently aborted the
 * cookie-clearing POST the cure adds (browsers tear in-flight requests on
 * unload), so the "logged out" page rode a still-live HttpOnly pair. The
 * orchestration must be: reactive refs first (sync — every existing
 * sync-assert suite depends on it), then AWAIT the client leg, then navigate
 * exactly once.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useAuthStore } from './useAuthStore';
import { resetCookieSessionProbe, setDefaultTokenStore } from '../api/client';
import { CookieTokenStore } from '../api/tokenStore';

function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json' },
    });
}

interface CapturedCall {
    url: string;
    init: RequestInit;
}

beforeEach(() => {
    localStorage.clear();
    resetCookieSessionProbe();
    setDefaultTokenStore(null);
    setActivePinia(createPinia());
});

afterEach(() => {
    setDefaultTokenStore(null);
    resetCookieSessionProbe();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
});

describe('useAuthStore.logout under cookie custody (CP-016 store half)', () => {
    it('S1 clears reactive state synchronously, delivers the cookie POST, and navigates ONCE after it settles', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        const calls: CapturedCall[] = [];
        let settle!: () => void;
        const gate = new Promise<void>((resolve) => {
            settle = resolve;
        });
        const fetchImpl = vi.fn((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            return gate.then(() => jsonResponse({ ok: true }));
        });
        vi.stubGlobal('fetch', fetchImpl);
        const locationObj = { href: '' };
        const locationSpy = vi
            .spyOn(window, 'location', 'get')
            .mockReturnValue(locationObj as Location);

        try {
            const s = useAuthStore();
            const done = s.logout();

            // Reactive law (unchanged): the flags flip synchronously — every
            // existing sync-assert suite (useAuthStore.test, UserMenu.test,
            // useProfileStore.test) relies on this half of the ordering.
            expect(s.isLoggedIn).toBe(false);
            expect(s.user).toBeNull();

            // The leg exists and is in flight while the page stays put:
            // navigating first would abort exactly the request that ends the
            // HttpOnly session — the silent-logout defect this cure closes.
            expect(calls.filter((c) => c.url.endsWith('/api/v1/auth/logout'))).toHaveLength(1);
            // Macrotask yield: drains the microtask queue, so any regression
            // that resolves the logout promise WITHOUT the leg (navigate-first
            // defect restore) lands its href HERE and reddens this pin —
            // while a conforming implementation is still gated and stays put.
            await new Promise((r) => setTimeout(r, 0));
            expect(locationObj.href).toBe('');

            settle();
            await done;

            // One navigation owner, landing after delivery.
            expect(locationObj.href).toBe('/login');
        } finally {
            locationSpy.mockRestore();
        }
    });

    it('S2 bearer custody: refs flip synchronously, exactly ONE keepalive teardown leg, redirect never waits (S-once-002 re-pin)', async () => {
        // The boot default (no registration) is the localStorage bearer store —
        // every pre-cookie host. Pre-fix this pinned ZERO legs for them, on the
        // "nothing to revoke server-side" premise finding ui-once-002
        // convicted: the server's logout endpoint tears down the JWT
        // revocation watermark and the device-session rows for ANY attached
        // identity, so a bearer boot must ask too. What stays pinned from the
        // old shape is the store-side ORDERING law: the reactive refs flip
        // synchronously, the leg is fire-and-forget, and the navigation never
        // waits on it — `keepalive` is what delivers it across the unload.
        const calls: CapturedCall[] = [];
        const fetchImpl = vi.fn((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            return Promise.resolve(jsonResponse({ ok: true }));
        });
        vi.stubGlobal('fetch', fetchImpl);
        const locationObj = { href: '' };
        const locationSpy = vi
            .spyOn(window, 'location', 'get')
            .mockReturnValue(locationObj as Location);

        try {
            const s = useAuthStore();
            const done = s.logout();

            expect(s.isLoggedIn).toBe(false);
            await done;

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toContain('/api/v1/auth/logout');
            expect(calls[0]!.init.method).toBe('POST');
            expect((calls[0]!.init as RequestInit & { keepalive?: boolean }).keepalive).toBe(true);
            expect(locationObj.href).toBe('/login');
        } finally {
            locationSpy.mockRestore();
        }
    });
});

describe('phlix-ui-once-033 — cookie custody stores a boolean witness, never the raw bearer', () => {
    // The finding: `setTokens` mirrored the raw bearer into the store's
    // `accessToken` ref even under cookie custody, so the secret lived (and
    // serialized: $state, devtools) in page state a bearer leak once removed.
    // The cure: in cookie mode the mirror holds `true` as the witness —
    // `isLoggedIn` stays a pure null-check, the raw pair never lands in the
    // store. W1-W4 convict the raw write by name (parent: ref unexposed;
    // M1 restore: ref holds the secret itself).
    const RAW_ACCESS = 'once033-raw-access-SECRET';
    const RAW_REFRESH = 'once033-raw-refresh-SECRET';

    function cookieLoginFetch(overrides: { meStatus?: number } = {}) {
        const calls: CapturedCall[] = [];
        const fetchImpl = vi.fn((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            if (url.endsWith('/api/v1/auth/login')) {
                return Promise.resolve(jsonResponse({ access_token: RAW_ACCESS, refresh_token: RAW_REFRESH }));
            }
            if (url.endsWith('/api/v1/auth/me')) {
                if (overrides.meStatus === 401) {
                    return Promise.resolve(jsonResponse({ error: 'no session', code: 'auth.invalid_token' }, 401));
                }
                return Promise.resolve(
                    jsonResponse({ user: { id: 'u-1', username: 'alice', email: 'alice@example.com', is_admin: false } }),
                );
            }
            return Promise.resolve(jsonResponse({ ok: true }));
        });
        vi.stubGlobal('fetch', fetchImpl);
        return calls;
    }

    it('W1 an end-to-end cookie login leaves the raw pair OUT of store state (witness is `true`)', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        cookieLoginFetch();
        const s = useAuthStore();
        await expect(s.login('alice', 'correct-horse')).resolves.toBe(true);

        // Session semantics intact…
        expect(s.isLoggedIn).toBe(true);
        expect(s.user).not.toBeNull();
        // …while the custody witness is the boolean, never the secret (parent:
        // `accessToken` was not even part of the store's public state).
        expect(s.accessToken).toBe(true);
        expect(JSON.stringify(s.$state)).not.toContain(RAW_ACCESS);
        expect(JSON.stringify(s.$state)).not.toContain(RAW_REFRESH);
    });

    it('W2 setTokens under cookie custody stores the witness and writes nothing to the store pair', () => {
        const store = new CookieTokenStore();
        setDefaultTokenStore(store);
        const s = useAuthStore();
        s.setTokens(RAW_ACCESS, RAW_REFRESH);

        expect(s.accessToken).toBe(true);
        expect(s.isLoggedIn).toBe(true);
        expect(store.getAccessToken()).toBeNull();
    });

    it('W3 a dead-session event clears the witness exactly as it cleared a bearer mirror', () => {
        setDefaultTokenStore(new CookieTokenStore());
        const s = useAuthStore();
        s.setTokens(RAW_ACCESS, RAW_REFRESH);
        expect(s.accessToken).toBe(true);

        window.dispatchEvent(new Event('phlix:auth-expired'));

        expect(s.accessToken).toBeNull();
        expect(s.isLoggedIn).toBe(false);
    });

    it('W4 a rejected /auth/me after cookie login demotes the witness too (login reports false)', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        cookieLoginFetch({ meStatus: 401 });
        const s = useAuthStore();

        await expect(s.login('alice', 'correct-horse')).resolves.toBe(false);
        expect(s.accessToken).toBeNull();
        expect(s.isLoggedIn).toBe(false);
    });
});

describe('S-ui-shell-05 — cookie-custody boot hydrates via the probe (phlix-ui-shell-004, WIRE arm)', () => {
    // The finding's survivor: the probe shipped with no internal caller, so a
    // bearer-less cookie boot started LOGGED OUT until some request 401-probed —
    // a documented hydration path that never ran. The cure wires init() to the
    // §4.3(1) boot probe: one `GET /api/v1/auth/me` decides, the 'session'
    // witness hands off to fetchUser(), and neither the bearer boot (zero added
    // network) nor the M4 "unreachable is not a verdict" law may move.

    function bootFetch(me: () => Promise<Response>) {
        const calls: CapturedCall[] = [];
        const fetchImpl = vi.fn((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            if (url.endsWith('/api/v1/auth/me')) {
                return me();
            }
            return Promise.resolve(jsonResponse({ ok: true }));
        });
        vi.stubGlobal('fetch', fetchImpl);
        return calls;
    }
    const meCalls = (calls: CapturedCall[]) => calls.filter((c) => c.url.endsWith('/api/v1/auth/me'));

    it('B1 a cookie boot with a live HttpOnly session hydrates: witness, user, isAdmin — probe + hydrate, then settles', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        const calls = bootFetch(() =>
            Promise.resolve(
                jsonResponse({
                    user: { id: 'u-9', username: 'booty', email: 'b@example.com', is_admin: true },
                }),
            ),
        );
        const s = useAuthStore();

        await s.init();

        expect(s.isLoggedIn).toBe(true);
        expect(s.accessToken).toBe(true); // witness, never a secret
        expect(s.user?.username).toBe('booty');
        expect(s.isAdmin).toBe(true);

        // The documented boot cost: ONE probe leg (credentials ride the cookie,
        // no Authorization header exists) plus fetchUser()'s hydrate read.
        const probeLeg = meCalls(calls)[0];
        expect(probeLeg).toBeDefined();
        expect(probeLeg!.init.credentials).toBe('include');
        expect((probeLeg!.init.headers as Record<string, string>)?.Authorization).toBeUndefined();
        // The second init() is memo-settled: conclusive answers do not re-probe.
        const before = calls.length;
        await s.init();
        expect(calls.length).toBe(before);
    });

    it('B2 a conclusive "none" boot stays logged out and settles (no repeat traffic)', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        const calls = bootFetch(() =>
            Promise.resolve(jsonResponse({ error: 'no session', code: 'auth.invalid_token' }, 401)),
        );
        const s = useAuthStore();

        await s.init();

        expect(s.isLoggedIn).toBe(false);
        expect(s.user).toBeNull();
        // 'none' short-circuits BEFORE any hydrate read: fetchUser()'s
        // logged-out guard still answers it without network.
        expect(meCalls(calls)).toHaveLength(1);

        await s.init();
        expect(meCalls(calls)).toHaveLength(1);
    });

    it('B3 the bearer boot never probes: zero added network for every pre-cookie consumer', async () => {
        // No registration → the localStorage default (every shipped host).
        const calls = bootFetch(() =>
            Promise.resolve(jsonResponse({ user: { id: 'u-1', username: 'x', is_admin: false } })),
        );
        const s = useAuthStore();

        await s.init();

        expect(calls).toHaveLength(0);
        expect(s.isLoggedIn).toBe(false);
    });

    it('B4 an unreachable probe is NOT a verdict (M4): the next init() retries and hydrates', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        let down = true;
        const calls = bootFetch(() => {
            if (down) {
                down = false;
                return Promise.reject(new TypeError('offline'));
            }
            return Promise.resolve(
                jsonResponse({ user: { id: 'u-9', username: 'booty', is_admin: false } }),
            );
        });
        const s = useAuthStore();

        await s.init();

        // Nothing was trusted from a failed probe… and the memo did NOT settle:
        expect(s.isLoggedIn).toBe(false);
        expect(meCalls(calls)).toHaveLength(1);

        await s.init();

        // retry: probe (2xx) + hydrate read land the session
        expect(s.isLoggedIn).toBe(true);
        expect(s.accessToken).toBe(true);
        expect(s.user?.username).toBe('booty');
        expect(meCalls(calls)).toHaveLength(3);
    });
});

describe('S-ui-once-35 — the reset-seam half the shell-05 pins deferred (phlix-ui-once-004)', () => {
    // hydrateSession()'s comment names the split: shell-05 shipped the
    // map-growth half, "S-39 owns the reset-seam half". Until this lane the
    // probe memo survived every session transition in production — logout
    // parked a dead 'session' verdict, and login parked a stale 'none' that
    // boots the NEXT store instance logged out despite the live cookie. The
    // pins below convict by effect (memo clearing is module state; it is
    // observable as a paid re-probe / a hydrate that actually runs), against
    // a fake server whose answer flips with the transition like a real one.

    interface CapturedCall {
        url: string;
        init: RequestInit;
    }

    it('R1 store.logout() drops the memo: the next boot pays the full two-leg hydrate again', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        const calls: CapturedCall[] = [];
        const fetchImpl = vi.fn((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            if (url.endsWith('/api/v1/auth/me')) {
                return Promise.resolve(
                    jsonResponse({ user: { id: 'u-9', username: 'booty', email: 'b@example.com', is_admin: false } }),
                );
            }
            return Promise.resolve(jsonResponse({ ok: true }));
        });
        vi.stubGlobal('fetch', fetchImpl);
        const locationSpy = vi
            .spyOn(window, 'location', 'get')
            .mockReturnValue({ href: '' } as Location);

        try {
            const s = useAuthStore();
            await s.init();
            expect(s.isLoggedIn).toBe(true);
            const meBefore = calls.filter((c) => c.url.endsWith('/api/v1/auth/me')).length;

            await s.logout();

            // Fresh pinia = fresh store = the next page boot against the SAME
            // module-global memo. Without the reset it rides 'session' and only
            // pays fetchUser's read (1 leg); the reset re-prices the whole boot.
            // Count ONLY /auth/me legs — the logout POST itself is a separate
            // wire event (S1) and must not paper over a memo hit.
            setActivePinia(createPinia());
            const s2 = useAuthStore();
            await s2.init();

            expect(s2.isLoggedIn).toBe(true);
            expect(calls.filter((c) => c.url.endsWith('/api/v1/auth/me')).length - meBefore).toBe(2); // probe + hydrate read, again
        } finally {
            locationSpy.mockRestore();
        }
    });

    it('R2 a login clears a stale conclusive-none memo: the post-login boot RENDERS SIGNED-IN', async () => {
        setDefaultTokenStore(new CookieTokenStore());
        const calls: CapturedCall[] = [];
        // The fake server mints the session cookie ON the login leg — exactly
        // what the real one does — so every /auth/me answer after login is 200.
        let minted = false;
        const fetchImpl = vi.fn((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            if (url.endsWith('/api/v1/auth/login')) {
                minted = true;
                return Promise.resolve(jsonResponse({ access_token: 'a', refresh_token: 'r' }));
            }
            if (url.endsWith('/api/v1/auth/me')) {
                if (!minted) {
                    return Promise.resolve(jsonResponse({ error: 'no session', code: 'auth.invalid_token' }, 401));
                }
                return Promise.resolve(
                    jsonResponse({ user: { id: 'u-1', username: 'alice', email: 'a@example.com', is_admin: false } }),
                );
            }
            return Promise.resolve(jsonResponse({ ok: true }));
        });
        vi.stubGlobal('fetch', fetchImpl);

        const s = useAuthStore();
        await s.init();
        expect(s.isLoggedIn).toBe(false); // B2's conclusive-none boot

        await expect(s.login('alice', 'correct-horse')).resolves.toBe(true);

        // The next boot must NOT inherit the pre-login 'none'.
        setActivePinia(createPinia());
        const s2 = useAuthStore();
        await s2.init();

        expect(s2.isLoggedIn).toBe(true);
        expect(s2.user?.username).toBe('alice');
        expect(s2.accessToken).toBe(true); // witness, never the secret (once-033 law)
    });
});
