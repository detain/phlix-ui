/**
 * CP-016 — cookie-custody auth FLOW (COOKIE-DESIGN §4.3(2) + §4.3(5)).
 *
 * The two legs this suite convicts-at-parent before curing:
 * - the 401 interceptor's refresh round-trip under cookie custody (at
 *   9a2fdc13 the leg short-circuited on `getRefreshToken() === null`, so a
 *   cookie boot could never refresh: every access-token expiry was a hard
 *   session death — zero refresh POSTs attempted), and
 * - the logout leg (at 9a2fdc13 `logout()` never touched the network, so the
 *   HttpOnly pair survived a "logout" until its own TTL).
 *
 * Bearer custody keeps answering exactly as before on its REFRESH legs — they
 * are pinned byte-identical in `client.test.ts` — but not on logout:
 * S-once-002 (finding ui-once-002) gave the bearer arm its own best-effort
 * keepalive `POST /auth/logout`, and L4 below pins that cure's shape.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiClient, resetCookieSessionProbe } from './client';
import { CookieTokenStore } from './tokenStore';
import { MemoryTokenStore, makeFetch } from './test/memoryTokenStore';
import { ApiError } from './errors';
import { setActivePinia, createPinia } from 'pinia';
import { setDefaultTokenStore } from './client';
import { useAuthStore } from '../stores/useAuthStore';

const SAME_ORIGIN = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
const REFRESH_URL = `${SAME_ORIGIN}/api/v1/auth/refresh`;

function credentialsOf(call: { init: RequestInit } | undefined): RequestCredentials | undefined {
    return call?.init?.credentials;
}

function headersOf(call: { init: RequestInit } | undefined): Record<string, string> {
    return (call?.init?.headers ?? {}) as Record<string, string>;
}

interface CapturedCall {
    url: string;
    init: RequestInit;
}

function respond(status: number, body: unknown): Response {
    return {
        ok: status >= 200 && status < 300,
        status,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: () => Promise.resolve(body),
        text: () => Promise.resolve(JSON.stringify(body)),
    } as unknown as Response;
}

/**
 * URL-aware flow fake: every protected URL 401s on its first hit and 200s on
 * the retry; `/auth/refresh` POSTs answer per `spec.refresh` (default: a 200
 * carrying NO token fields at all — cookie success is the 2xx answer alone).
 * A body whose `json()` rejects proves the client never parsed it.
 */
function makeFlowFetch(spec: {
    refresh?: { status: number; unparsableBody?: true } | { rejectsOnce: true };
} = {}): { fetch: typeof fetch; calls: CapturedCall[]; refreshCalls: CapturedCall[] } {
    const calls: CapturedCall[] = [];
    const refreshCalls: CapturedCall[] = [];
    const seenTargets = new Set<string>();
    let refreshAttempts = 0;
    const fetchImpl = async (url: string, init?: RequestInit): Promise<Response> => {
        const call = { url, init: init ?? {} };
        calls.push(call);
        if (url.endsWith('/api/v1/auth/refresh')) {
            refreshAttempts += 1;
            refreshCalls.push(call);
            if (spec.refresh && 'rejectsOnce' in spec.refresh && refreshAttempts === 1) {
                throw new TypeError('network down');
            }
            if (spec.refresh && 'status' in spec.refresh) {
                const outcome = spec.refresh;
                if (outcome.unparsableBody) {
                    return {
                        ok: outcome.status >= 200 && outcome.status < 300,
                        status: outcome.status,
                        headers: new Headers({ 'content-type': 'application/json' }),
                        json: () => Promise.reject(new SyntaxError('body was never meant to be read')),
                        text: () => Promise.resolve(''),
                    } as unknown as Response;
                }
                return respond(outcome.status, { server: 'rotated the cookie pair' });
            }
            return respond(200, { server: 'rotated the cookie pair' });
        }
        if (!seenTargets.has(url)) {
            seenTargets.add(url);
            return respond(401, { error: 'expired' });
        }
        return respond(200, { ok: true });
    };
    return { fetch: fetchImpl as unknown as typeof fetch, calls, refreshCalls };
}

/** A refresh leg that only settles when its abort signal fires (timeout law). */
function hangingRefreshFetch(calls: CapturedCall[]): typeof fetch {
    const fetchImpl = (url: string, init?: RequestInit): Promise<Response> => {
        calls.push({ url, init: init ?? {} });
        if (url.endsWith('/api/v1/auth/refresh')) {
            return new Promise<Response>((_resolve, reject) => {
                init?.signal?.addEventListener('abort', () =>
                    reject(new DOMException('Aborted', 'AbortError')),
                );
            });
        }
        return Promise.resolve(respond(401, { error: 'expired' }));
    };
    return fetchImpl as unknown as typeof fetch;
}

function cookieClient(
    fetchImpl: typeof fetch,
    overrides: { baseUrl?: string; timeoutMs?: number } = {},
): ApiClient {
    return new ApiClient({
        baseUrl: overrides.baseUrl ?? SAME_ORIGIN,
        tokenStore: new CookieTokenStore(),
        fetchImpl,
        ...(overrides.timeoutMs !== undefined ? { timeoutMs: overrides.timeoutMs } : {}),
    });
}

beforeEach(() => {
    resetCookieSessionProbe();
    localStorage.clear();
});

afterEach(() => {
    resetCookieSessionProbe();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
});

describe('cookie custody 401 refresh (§4.3(2): one cookie-bearing POST, body never read)', () => {
    it('R1 a 401 triggers exactly ONE bodyless refresh POST with policy credentials; the cookie retry carries no Authorization', async () => {
        const { fetch, calls, refreshCalls } = makeFlowFetch();
        const client = cookieClient(fetch);

        await expect(client.get<{ ok: boolean }>('/api/v1/media')).resolves.toEqual({ ok: true });

        expect(refreshCalls).toHaveLength(1);
        expect(refreshCalls[0]!.url).toBe(REFRESH_URL);
        expect(refreshCalls[0]!.init.method).toBe('POST');
        // The HttpOnly cookie IS the credential: nothing crosses JS in either
        // direction. The empty JSON object is the "use my cookie" presentation
        // — an old server rejects it below (R3), a cookie-capable one rotates.
        expect(refreshCalls[0]!.init.body).toBe('{}');
        expect(credentialsOf(refreshCalls[0])).toBe('include');
        expect(headersOf(refreshCalls[0])['Content-Type']).toBe('application/json');

        // The retry is the third call; it carries the cookie, never a bearer.
        expect(calls).toHaveLength(3);
        expect(headersOf(calls[0])['Authorization']).toBeUndefined();
        expect(headersOf(calls[2])['Authorization']).toBeUndefined();
        expect(credentialsOf(calls[2])).toBe('include');
    });

    it('R2 a cookie store mis-pointed CROSS-ORIGIN never attaches the cookie on the refresh leg (SSRF law rides the policy)', async () => {
        const { fetch, refreshCalls } = makeFlowFetch();
        const client = cookieClient(fetch, { baseUrl: 'https://foreign.example' });

        await client.get('/api/v1/media');

        expect(refreshCalls).toHaveLength(1);
        expect(credentialsOf(refreshCalls[0])).toBe('same-origin');
    });

    it('R3 a server too old for the cookie path (400) degrades CLEAN: no retry, the caller sees its one 401, the session expires once', async () => {
        let expiredEvents = 0;
        const onExpired = (): void => {
            expiredEvents += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpired);
        try {
            const { fetch, calls, refreshCalls } = makeFlowFetch({
                refresh: { status: 400 },
            });
            const client = cookieClient(fetch);

            await expect(client.get('/api/v1/media')).rejects.toMatchObject({ status: 401 });
            // Exactly one protected hit + one refresh — the failed refresh must
            // not loop, storm, or double-fire the expiry event.
            expect(calls).toHaveLength(2);
            expect(refreshCalls).toHaveLength(1);
            expect(expiredEvents).toBe(1);
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpired);
        }
    });

    it('R4 §5 CD-2a: a 2xx answer alone IS success — the refresh response is never parsed (its body would even throw on .json())', async () => {
        const { fetch, refreshCalls } = makeFlowFetch({
            refresh: { status: 200, unparsableBody: true },
        });
        const client = cookieClient(fetch);

        // The bearer leg treats a token-less 200 as a dead pair (pinned in
        // client.test.ts); cookie custody must NOT: rotation lives in the
        // Set-Cookie header the browser applies, and page JS reads nothing.
        await expect(client.get<{ ok: boolean }>('/api/v1/media')).resolves.toEqual({ ok: true });
        expect(refreshCalls).toHaveLength(1);
    });

    it('R5 a network failure on the refresh leg is unknown, not determinative: the lock clears and a LATER 401 starts a fresh POST', async () => {
        const { fetch, refreshCalls } = makeFlowFetch({ refresh: { rejectsOnce: true } });
        const client = cookieClient(fetch);

        await expect(client.get('/api/v1/a')).rejects.toBeInstanceOf(ApiError);
        expect(refreshCalls).toHaveLength(1);

        await expect(client.get<{ ok: boolean }>('/api/v1/b')).resolves.toEqual({ ok: true });
        expect(refreshCalls).toHaveLength(2);
    });

    it('R6 single-flight: N concurrent cookie 401s collapse into ONE refresh POST and all N retries resolve', async () => {
        const { fetch, refreshCalls } = makeFlowFetch();
        const client = cookieClient(fetch);

        const N = 5;
        const results = await Promise.all(
            Array.from({ length: N }, (_unused, i) => client.get<{ ok: boolean }>(`/api/v1/r${i}`)),
        );

        expect(refreshCalls).toHaveLength(1);
        for (const r of results) {
            expect(r).toEqual({ ok: true });
        }
    });

    it('R6b single-flight HOLD (w32 review MAJOR-1): while the ONE refresh response is unsettled, ZERO protected retries fire — all N land after it settles', async () => {
        // R6 pins the COLLAPSE half (N 401s → one refresh POST). It cannot see
        // the ORDER half COOKIE-DESIGN §4.3(2) names ("concurrent 401s queue
        // on ONE promise"): with the waiter short-circuited to an eager
        // `Promise.resolve(true)` (client.ts:949) every non-first caller
        // retries against pre-settle state and R6 still passes — measured by
        // the reviewer's executed mutation (zero convictions across the old
        // panel). This test gates the refresh RESPONSE behind a test-owned
        // deferred so the HOLD itself is observable: while the gate is closed
        // the protected path must show exactly its N initial 401 hits and no
        // more. Conviction: the short-circuit mutation fires the N-1 retries
        // inside the gated window (count > N, red).
        const N = 4;
        const calls: CapturedCall[] = [];
        const refreshCalls: CapturedCall[] = [];
        const seenTargets = new Set<string>();
        let settleRefresh!: () => void;
        const refreshGate = new Promise<void>((resolve) => {
            settleRefresh = resolve;
        });
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            const call = { url, init: init ?? {} };
            calls.push(call);
            if (url.endsWith('/api/v1/auth/refresh')) {
                refreshCalls.push(call);
                return refreshGate.then(() => respond(200, { server: 'rotated the cookie pair' }));
            }
            if (!seenTargets.has(url)) {
                seenTargets.add(url);
                return Promise.resolve(respond(401, { error: 'expired' }));
            }
            return Promise.resolve(respond(200, { ok: true }));
        }) as unknown as typeof fetch;
        const client = cookieClient(fetchImpl);

        const protectedCalls = (): number =>
            calls.filter((c) => !c.url.endsWith('/api/v1/auth/refresh')).length;

        const flows = Array.from({ length: N }, (_unused, i) => client.get<{ ok: boolean }>(`/api/v1/r${i}`));
        // HOLD window — FOUR macrotask rounds while the gate stays CLOSED
        // (round-3 forward-fix, REVIEW-w32L2ui-round2 MAJOR-1). The round-2
        // pin shared ONE checkpoint, and the review's executed M-C mutation
        // (waiter arm behind a fixed `setTimeout(() => resolve(true), 0)`)
        // landed its retries exactly outside that single tick — 262/262
        // green. Each round re-asserts the law, so a short-circuit hidden
        // behind ANY fixed delay is convicted at checkpoint delay+1: eager
        // at 1, one-timer at 2, two-timer at 3, three-timer at 4 (the
        // round-3 register's matrix — the class, not just the case).
        for (let checkpoint = 1; checkpoint <= 4; checkpoint += 1) {
            // One tick drains every microtask chain up to the gated refresh
            // — plus every waiter timer queued BEFORE this round's own.
            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(refreshCalls, `HOLD checkpoint ${checkpoint}: still exactly ONE refresh POST`).toHaveLength(1);
            // HOLD law: only the N initial hits exist — not one retry fired
            // while the single refresh response was still in flight.
            expect(protectedCalls(), `HOLD checkpoint ${checkpoint}: ZERO retries pre-settle`).toBe(N);
        }

        settleRefresh();
        const results = await Promise.all(flows);

        for (const r of results) {
            expect(r).toEqual({ ok: true });
        }
        expect(refreshCalls).toHaveLength(1);
        // All N retries exist only AFTER the settle: N initial + N retries.
        expect(protectedCalls()).toBe(2 * N);
    });

    it('R7 M7 discipline on the cookie leg: a hung server cannot park the single-flighted waiters (client timeout aborts it)', async () => {
        const calls: CapturedCall[] = [];
        const client = cookieClient(hangingRefreshFetch(calls), { timeoutMs: 10 });

        // S-ui-shell-13 (phlix-ui-shell-034) re-pin: with per-leg deadlines the
        // INITIAL leg answers its instant 401 well inside the window, the hung
        // refresh leg is killed by its OWN M7 timer, and the caller faces the
        // original 401. Pre-fix the shared outer timer surfaced a TimeoutError
        // for a FAST endpoint — exactly the 034 ambiguity. The parked-waiter
        // law itself still holds: the refresh is attempted and aborted, once.
        await expect(client.get('/api/v1/a')).rejects.toMatchObject({ status: 401 });
        expect(calls.filter((c) => c.url.endsWith('/api/v1/auth/refresh'))).toHaveLength(1);
    });

    it('R8 M10 pin completed on the BEARER leg too: the refresh POST keeps the policy answer, never an unconditional cookie', async () => {
        // The M10 BANK deferred the refresh-leg credentials pin to this commit
        // ("definable with CP-016"). R1/R2 pin the cookie direction of the
        // seam ('include' here, never there); this pins the bearer direction:
        // an unconditional `'include'` mutation on the leg reddens exactly
        // here — no bearer-era boot ever starts riding cookies cross-mode.
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
        const { fetch, calls } = makeFetch([
            { status: 401, body: {} },
            { status: 200, body: { access_token: 'new' } },
            { status: 200, body: { ok: true } },
        ]);
        const client = new ApiClient({ baseUrl: SAME_ORIGIN, tokenStore: tokens, fetchImpl: fetch });

        await client.get('/api/v1/media');

        expect(calls[1]!.url).toBe(REFRESH_URL);
        expect(credentialsOf(calls[1])).toBe('same-origin');
    });
});

describe('cookie custody logout (§4.3(5): the POST must be DELIVERED before the page navigates)', () => {
    it('L1 logout POSTs /auth/logout with policy credentials and never parses the answer (endpoint 302s; verdict is irrelevant)', async () => {
        const jsonSpy = vi.fn();
        const textSpy = vi.fn();
        const calls: CapturedCall[] = [];
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            return Promise.resolve({
                ok: false,
                status: 302,
                headers: new Headers({ 'content-type': 'text/html' }),
                json: jsonSpy,
                text: textSpy,
            } as unknown as Response);
        }) as unknown as typeof fetch;
        const client = cookieClient(fetchImpl);

        await expect(client.logout(false)).resolves.toBeUndefined();

        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe(`${SAME_ORIGIN}/api/v1/auth/logout`);
        expect(calls[0]!.init.method).toBe('POST');
        expect(credentialsOf(calls[0])).toBe('include');
        expect(calls[0]!.init.body).toBeUndefined();
        expect(jsonSpy).not.toHaveBeenCalled();
        expect(textSpy).not.toHaveBeenCalled();
    });

    it('L2 a rejecting logout POST never blocks teardown: the promise resolves and the redirect still lands', async () => {
        const locationObj = { href: '' };
        const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue(locationObj as Location);
        const fetchImpl = vi.fn().mockRejectedValue(new TypeError('offline')) as unknown as typeof fetch;
        const client = cookieClient(fetchImpl, { baseUrl: '' });

        try {
            await expect(client.logout()).resolves.toBeUndefined();
            expect(fetchImpl).toHaveBeenCalledTimes(1);
            expect(locationObj.href).toBe('/login');
        } finally {
            locationSpy.mockRestore();
        }
    });

    it('L3 ordering (the defect itself): the redirect WAITS for the POST to settle — a navigation fired first would abort it', async () => {
        const locationObj = { href: '' };
        const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue(locationObj as Location);
        let settle!: () => void;
        const gate = new Promise<void>((resolve) => {
            settle = resolve;
        });
        const calls: CapturedCall[] = [];
        const fetchImpl = (async (url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            await gate;
            return respond(200, { ok: true });
        }) as unknown as typeof fetch;
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN,
            tokenStore: new CookieTokenStore(),
            fetchImpl,
            loginPath: '/app/login',
        });

        try {
            const done = client.logout();
            // While the leg is in flight the navigation owner holds the page.
            expect(calls).toHaveLength(1);
            expect(locationObj.href).toBe('');
            settle();
            await done;
            expect(locationObj.href).toBe('/app/login');
        } finally {
            locationSpy.mockRestore();
        }
    });

    it('L4 bearer custody issues exactly ONE keepalive logout POST, fired without await (S-once-002 re-pin)', async () => {
        // The pre-fix L4 pinned ZERO bearer legs and the client.ts docblock
        // justified it with "nothing to revoke server-side". Finding
        // ui-once-002 convicted that premise: `POST /api/v1/auth/logout`
        // performs the real server teardown (the JWT revocation watermark +
        // endAllUserSessions' device rows) whenever an identity attaches, and
        // a bearer boot that never asked left both live. The pin now holds the
        // CURE: one leg, `keepalive: true` so it survives the redirect that
        // follows, and the token captured BEFORE the store clear so the
        // endpoint knows whose session to end.
        const calls: CapturedCall[] = [];
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            return Promise.resolve(respond(200, {}));
        }) as unknown as typeof fetch;
        const tokens = new MemoryTokenStore({ access: 'a', refresh: 'r' });
        const client = new ApiClient({ baseUrl: SAME_ORIGIN, tokenStore: tokens, fetchImpl });

        await expect(client.logout(false)).resolves.toBeUndefined();

        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe(`${SAME_ORIGIN}/api/v1/auth/logout`);
        expect(calls[0]!.init.method).toBe('POST');
        expect((calls[0]!.init as RequestInit & { keepalive?: boolean }).keepalive).toBe(true);
        // The pre-clear bearer is the credential: the store is empty by the
        // time the leg is built, so a leg that read the token AFTER
        // `tokens.clear()` would go out anonymous and revoke nobody.
        expect((calls[0]!.init.headers as Record<string, string>)['Authorization']).toBe('Bearer a');
        expect(calls[0]!.init.body).toBeUndefined();
        expect(tokens.getAccessToken()).toBeNull();
    });

    it('L5 local teardown precedes the leg: the store is cleared BEFORE the POST is even attempted', async () => {
        const order: string[] = [];
        const store = new CookieTokenStore();
        vi.spyOn(store, 'clear').mockImplementation(() => {
            order.push('clear');
        });
        let settle!: () => void;
        const gate = new Promise<void>((resolve) => {
            settle = resolve;
        });
        const fetchImpl = (async (): Promise<Response> => {
            order.push('fetch');
            await gate;
            return respond(200, { ok: true });
        }) as unknown as typeof fetch;
        const client = new ApiClient({ baseUrl: SAME_ORIGIN, tokenStore: store, fetchImpl });

        const done = client.logout(false);
        settle();
        await done;

        expect(order).toEqual(['clear', 'fetch']);
    });

    it('L6 the logout leg carries the same bounded-delivery discipline (M7): a hung server cannot park the navigation forever', async () => {
        const locationObj = { href: '' };
        const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue(locationObj as Location);
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            if (url.endsWith('/api/v1/auth/logout')) {
                return new Promise<Response>((_resolve, reject) => {
                    init?.signal?.addEventListener('abort', () =>
                        reject(new DOMException('Aborted', 'AbortError')),
                    );
                });
            }
            return Promise.resolve(respond(200, {}));
        }) as unknown as typeof fetch;
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN,
            tokenStore: new CookieTokenStore(),
            fetchImpl,
            timeoutMs: 10,
        });

        try {
            // Still pending: navigation not yet taken.
            const done = client.logout();
            expect(locationObj.href).toBe('');
            // The 10ms leg timer aborts the fetch; logout swallows it and navigates.
            await done;
            expect(locationObj.href).toBe('/login');
        } finally {
            locationSpy.mockRestore();
        }
    });
});

describe('phlix-ui-once-033 — store-level cookie custody end to end (wire AND state)', () => {
    it('F1 a cookie login through the store never lets the raw pair ride the wire or the store state', async () => {
        const RAW_ACCESS = 'once033-flow-access-SECRET';
        const RAW_REFRESH = 'once033-flow-refresh-SECRET';
        setDefaultTokenStore(new CookieTokenStore());
        setActivePinia(createPinia());
        const calls: CapturedCall[] = [];
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            if (url.endsWith('/api/v1/auth/login')) {
                return Promise.resolve(respond(200, { access_token: RAW_ACCESS, refresh_token: RAW_REFRESH }));
            }
            if (url.endsWith('/api/v1/auth/me')) {
                return Promise.resolve(
                    respond(200, { user: { id: 'u-1', username: 'alice', email: 'alice@example.com', is_admin: false } }),
                );
            }
            return Promise.resolve(respond(200, { ok: true }));
        }) as unknown as typeof fetch;
        vi.stubGlobal('fetch', fetchImpl);

        try {
            const s = useAuthStore();
            await expect(s.login('alice', 'correct-horse')).resolves.toBe(true);
            await s.client.get('/api/v1/media');

            // Login + /auth/me + the protected GET all fired, and NONE of them
            // carried (or carried inside any body/header) the minted pair.
            expect(calls.length).toBeGreaterThanOrEqual(3);
            for (const c of calls) {
                expect(headersOf(c)['Authorization']).toBeUndefined();
            }
            const dumped = JSON.stringify(
                calls.map((c) => ({
                    url: c.url,
                    method: c.init.method ?? '',
                    headers: c.init.headers ?? {},
                    body: c.init.body ?? '',
                })),
            );
            expect(dumped).not.toContain(RAW_ACCESS);
            expect(dumped).not.toContain(RAW_REFRESH);
            // The state half: boolean witness (parent: ref unexposed; M1 raw
            // write: the secret itself — both fail this line by name).
            expect(s.accessToken).toBe(true);
            expect(s.isLoggedIn).toBe(true);
        } finally {
            setDefaultTokenStore(null);
            vi.unstubAllGlobals();
        }
    });
});

// ── S-ui-shell-13 (phlix-ui-shell-035 / 040), cookie custody ─────────────────
// R5/R7 pinned the network-error and timeout halves of the refresh legs; the
// two describes below convict what the single-flighted pre-fix era did with
// every OTHER refresh outcome: any non-2xx (502 outage included) expired the
// session outright — the hub sneezing killed the user — and an anonymous
// visitor's 401 fired a '{}' POST that was certain to fail, then dispatched
// phlix:auth-expired anyway. Red-first at c3e81f58-era client.ts.
describe('cookie custody 401 refresh per-leg law (S-ui-shell-13)', () => {
    it('R5b (phlix-ui-shell-035) a 502 on the refresh leg KEEPS the session: zero expiry events, and a LATER 401 runs the ladder again', async () => {
        let expiredEvents = 0;
        const onExpired = (): void => {
            expiredEvents += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpired);
        try {
            const { fetch, calls, refreshCalls } = makeFlowFetch({ refresh: { status: 502 } });
            const client = cookieClient(fetch);

            await expect(client.get('/api/v1/a')).rejects.toMatchObject({ status: 401 });
            expect(refreshCalls).toHaveLength(1);
            expect(calls).toHaveLength(2);
            expect(expiredEvents).toBe(0);

            // Session kept, not parked: the next protected 401 spends the
            // ladder again — an outage is not a verdict.
            await expect(client.get('/api/v1/b')).rejects.toMatchObject({ status: 401 });
            expect(refreshCalls).toHaveLength(2);
            expect(calls).toHaveLength(4);
            expect(expiredEvents).toBe(0);
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpired);
        }
    });

    it('O40 (phlix-ui-shell-040) a conclusive cookie-none probe silences the ceremony: no refresh POST, no event, the original 401 throws', async () => {
        let expiredEvents = 0;
        const onExpired = (): void => {
            expiredEvents += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpired);
        try {
            const { fetch, calls, refreshCalls } = makeFlowFetch();
            const client = cookieClient(fetch);

            // The boot probe sees a hard 'none': /auth/me 401s (makeFlowFetch
            // first-hit rule) — conclusive absence evidence, not unreachable.
            await expect(client.probeCookieSession()).resolves.toBe('none');
            expect(calls).toHaveLength(1);

            await expect(client.get('/api/v1/media')).rejects.toMatchObject({ status: 401 });
            expect(refreshCalls).toHaveLength(0); // the '{}' POST would be certain to fail
            expect(calls).toHaveLength(2); // probe + protected hit, nothing more
            expect(expiredEvents).toBe(0);
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpired);
        }
    });

    it('O40b a conclusive cookie-session probe keeps the ceremony alive: the 401 posts {} and the retry lands', async () => {
        // Companion to O40 — the guard must not strand a REAL session. A
        // 'session' probe verdict (and, per O40's delete-on-200 law, a later
        // 200 on the probe target) leaves the ladder running exactly as R1.
        let expiredEvents = 0;
        const onExpired = (): void => {
            expiredEvents += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpired);
        try {
            const calls: CapturedCall[] = [];
            const refreshCalls: CapturedCall[] = [];
            const seenTargets = new Set<string>();
            const fetchImpl = async (url: string, init?: RequestInit): Promise<Response> => {
                calls.push({ url, init: init ?? {} });
                if (url.endsWith('/api/v1/auth/refresh')) {
                    refreshCalls.push({ url, init: init ?? {} });
                    return respond(200, { server: 'rotated the cookie pair' });
                }
                if (url.endsWith('/api/v1/auth/me')) {
                    return respond(200, { user: 'me' });
                }
                if (!seenTargets.has(url)) {
                    seenTargets.add(url);
                    return respond(401, { error: 'expired' });
                }
                return respond(200, { ok: true });
            };
            const client = cookieClient(fetchImpl as unknown as typeof fetch);

            await expect(client.probeCookieSession()).resolves.toBe('session');
            await expect(client.get<{ ok: boolean }>('/api/v1/media')).resolves.toEqual({ ok: true });
            expect(refreshCalls).toHaveLength(1);
            expect(calls).toHaveLength(4); // probe + protected + refresh + retry
            expect(expiredEvents).toBe(0);
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpired);
        }
    });
});

describe('S-ui-once-35 — logout resets the cookie-boot probe memo (§4.3(1): a transition flips the answer server-side)', () => {
    // The shell-05 boot memo (S-ui-shell-004) settled that a probe verdict is
    // asked ONCE per target; S-39's deferred half is that the memo must DIE with
    // the transition it was learned before — a `logout()` revokes the very
    // cookie whose 'session' verdict is still parked in the map, and the next
    // boot would hydrate off a revoked session. Effect-convicted (the memo is
    // module-global state; its clearing is observable as a paid re-probe):
    // after `client.logout()` the next `probeCookieSession()` costs a fresh
    // /auth/me leg instead of riding the stale answer.
    it('U1 a cookie logout drops the memo: the next probe pays a fresh /auth/me leg', async () => {
        let meLegs = 0;
        const fetchImpl = ((url: string): Promise<Response> => {
            if (url.endsWith('/api/v1/auth/me')) {
                meLegs += 1;
                return Promise.resolve(respond(200, { user: { id: 'u-1', username: 'alice', is_admin: false } }));
            }
            return Promise.resolve(respond(200, { ok: true }));
        }) as unknown as typeof fetch;
        const client = cookieClient(fetchImpl);

        await expect(client.probeCookieSession()).resolves.toBe('session');
        expect(meLegs).toBe(1);
        // B1's law restated at client level: a settled answer is NOT re-asked.
        await expect(client.probeCookieSession()).resolves.toBe('session');
        expect(meLegs).toBe(1);

        await client.logout(false);

        // The transition must have forgotten the verdict: the probe asks again.
        await expect(client.probeCookieSession()).resolves.toBe('session');
        expect(meLegs).toBe(2);
    });

    it('U2 the logout leg count stays exactly one: the reset is memo-state only, no new network', async () => {
        const calls: CapturedCall[] = [];
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            return Promise.resolve(respond(200, { ok: true }));
        }) as unknown as typeof fetch;
        const client = cookieClient(fetchImpl);

        await client.probeCookieSession(); // pays the /auth/me leg
        const before = calls.length;
        await client.logout(false);

        expect(calls.slice(before).map((c) => c.url)).toEqual([`${SAME_ORIGIN}/api/v1/auth/logout`]);
    });
});
