/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    ApiClient,
    ApiError,
    isTmdbUnconfigured,
    setDefaultApiHeaders,
    getDefaultApiHeaders,
    setDefaultTokenStore,
    defaultTokenStore,
    __resetForTesting,
    MUSIC_PAGE_SIZE,
} from './client';
import type { ApiClientOptions } from './client';
// S-ui-shell-14: namespace handle so the getApi pins below fail INDIVIDUALLY
// while the export is absent (a static `import { getApi }` would hard-fail the
// whole file at load and drown the red-first census).
import * as clientModule from './client';
import { NetworkError, TimeoutError } from './errors';
import { ERROR_MESSAGES } from '../i18n/errors';
import { MemoryTokenStore, makeFetch } from './test/memoryTokenStore';
import { DEFAULT_MESSAGES } from '../i18n/messages';
// S-ui-once-25: separate declaration (additive-only law) — cookie-custody store
// for the avatar-verbs refresh-parity pin below.
import { CookieTokenStore } from './tokenStore';
import { isRoute } from '../test/route-match';
// ui-shell-009 (S-shell-009): the third pin drives the stalled body through
// the real login path, so the store + its pinia bootstrap join this file.
// The pin stays HERE (the seat's file list) rather than moving to
// useAuthStore.test.ts — the store's login path is S-shell-010's turf.
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '../stores/useAuthStore';

describe('ApiClient', () => {
    it('attaches the bearer header when an access token is present', async () => {
        const tokens = new MemoryTokenStore({ access: 'tok-123' });
        const { fetch, calls } = makeFetch([{ status: 200, body: { ok: true } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        await client.get('/api/v1/auth/me');

        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe('https://h/api/v1/auth/me');
        const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
        expect(headers['Authorization']).toBe('Bearer tok-123');
        expect(headers['Content-Type']).toBe('application/json');
    });

    it('omits the bearer header when no access token is stored', async () => {
        const tokens = new MemoryTokenStore();
        const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
        const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

        await client.get('/api/v1/libraries');

        const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
        expect(headers['Authorization']).toBeUndefined();
    });

    it('prepends a non-empty baseUrl to a relative endpoint', async () => {
        const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
        const client = new ApiClient({
            baseUrl: '/api/v1/servers/srv-1/proxy',
            tokenStore: new MemoryTokenStore({ access: 't' }),
            fetchImpl: fetch,
        });

        await client.get('/api/v1/libraries');

        expect(calls[0]!.url).toBe('/api/v1/servers/srv-1/proxy/api/v1/libraries');
    });

    it('does NOT double-prepend a baseUrl the endpoint already starts with', async () => {
        // Regression: media helpers (buildMediaUrl) bake the base INTO the endpoint
        // and are fetched through a client whose baseUrl is that same base. On the
        // hub the base is the relay-proxy path, so a naive prepend produced
        // `…/proxy/api/v1/servers/{id}/proxy/api/v1/media` → 404.
        const base = '/api/v1/servers/srv-1/proxy';
        const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
        const client = new ApiClient({
            baseUrl: base,
            tokenStore: new MemoryTokenStore({ access: 't' }),
            fetchImpl: fetch,
        });

        await client.get(`${base}/api/v1/media?libraryId=lib-1`);

        expect(calls[0]!.url).toBe('/api/v1/servers/srv-1/proxy/api/v1/media?libraryId=lib-1');
    });

    it('serialises a JSON body for POST/PUT/PATCH but not GET/DELETE', async () => {
        const tokens = new MemoryTokenStore({ access: 't' });
        const { fetch, calls } = makeFetch([
            { status: 200, body: {} },
            { status: 200, body: {} },
            { status: 200, body: {} },
            { status: 200, body: {} },
            { status: 200, body: {} },
        ]);
        const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

        await client.post('/p', { a: 1 });
        await client.put('/p', { b: 2 });
        await client.patch('/p', { c: 3 });
        await client.get('/p');
        await client.delete('/p');

        expect(calls[0]!.init!.body).toBe(JSON.stringify({ a: 1 }));
        expect(calls[1]!.init!.body).toBe(JSON.stringify({ b: 2 }));
        expect(calls[2]!.init!.body).toBe(JSON.stringify({ c: 3 }));
        expect(calls[3]!.init!.body).toBeUndefined();
        expect(calls[4]!.init!.body).toBeUndefined();
    });

    describe('custom headers', () => {
        // Reset the module-level default-headers registry so state never leaks
        // between tests (or into the rest of the suite).
        afterEach(() => {
            setDefaultApiHeaders({});
        });

        it('sends per-instance headers on every request', async () => {
            const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
            const client = new ApiClient({
                baseUrl: '',
                tokenStore: new MemoryTokenStore(),
                fetchImpl: fetch,
                headers: { 'X-Phlix-Device-ID': 'dev-1', 'X-Phlix-Device-Type': 'tizen' },
            });

            await client.get('/x');

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(headers['X-Phlix-Device-ID']).toBe('dev-1');
            expect(headers['X-Phlix-Device-Type']).toBe('tizen');
        });

        it('sends setDefaultApiHeaders headers on a client constructed AFTER the call', async () => {
            setDefaultApiHeaders({ 'X-Phlix-Device-ID': 'dev-default', 'X-Phlix-Session-ID': 'sess-1' });
            expect(getDefaultApiHeaders()).toEqual({
                'X-Phlix-Device-ID': 'dev-default',
                'X-Phlix-Session-ID': 'sess-1',
            });

            const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore(), fetchImpl: fetch });

            await client.get('/x');

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(headers['X-Phlix-Device-ID']).toBe('dev-default');
            expect(headers['X-Phlix-Session-ID']).toBe('sess-1');
        });

        it('never lets default/instance headers override Content-Type or Authorization', async () => {
            setDefaultApiHeaders({ 'Content-Type': 'text/evil', Authorization: 'Bearer hijack' });
            const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
            const client = new ApiClient({
                baseUrl: '',
                tokenStore: new MemoryTokenStore({ access: 'real-token' }),
                fetchImpl: fetch,
                headers: { 'Content-Type': 'text/also-evil', Authorization: 'Bearer also-hijack' },
            });

            await client.get('/x');

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(headers['Content-Type']).toBe('application/json');
            expect(headers['Authorization']).toBe('Bearer real-token');
        });

        it('omits a falsy header value rather than sending an empty header', async () => {
            const { fetch, calls } = makeFetch([{ status: 200, body: {} }, { status: 200, body: {} }]);

            // Empty instance header value.
            const instanceClient = new ApiClient({
                baseUrl: '',
                tokenStore: new MemoryTokenStore(),
                fetchImpl: fetch,
                headers: { 'X-Phlix-Session-ID': '', 'X-Phlix-Device-ID': 'd' },
            });
            await instanceClient.get('/x');
            const instanceHeaders = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect('X-Phlix-Session-ID' in instanceHeaders).toBe(false);
            expect(instanceHeaders['X-Phlix-Device-ID']).toBe('d');

            // Empty default header value (also dropped from getDefaultApiHeaders()).
            setDefaultApiHeaders({ 'X-Phlix-Session-ID': '', 'X-Phlix-Device-ID': 'd2' });
            expect(getDefaultApiHeaders()).toEqual({ 'X-Phlix-Device-ID': 'd2' });
            const defaultClient = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore(), fetchImpl: fetch });
            await defaultClient.get('/x');
            const defaultHeaders = (calls[1]!.init!.headers ?? {}) as Record<string, string>;
            expect('X-Phlix-Session-ID' in defaultHeaders).toBe(false);
            expect(defaultHeaders['X-Phlix-Device-ID']).toBe('d2');
        });

        it('defaults the registry to empty (no leak into the base case)', async () => {
            expect(getDefaultApiHeaders()).toEqual({});
            const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore(), fetchImpl: fetch });
            await client.get('/x');
            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(Object.keys(headers)).toEqual(['Content-Type']);
        });
    });

    describe('token refresh on 401', () => {
        it('refreshes and retries once with the new token, then succeeds', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
            const { fetch, calls } = makeFetch([
                { status: 401, body: { error: 'expired' } },
                { status: 200, body: { access_token: 'new', refresh_token: 'r-2' } },
                { status: 200, body: { id: 'u1' } },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const result = await client.get<{ id: string }>('/api/v1/auth/me');

            expect(result).toEqual({ id: 'u1' });
            expect(calls[1]!.url).toBe('https://h/api/v1/auth/refresh');
            expect(calls[1]!.init!.body).toBe(JSON.stringify({ refresh_token: 'r-1' }));
            expect(tokens.getAccessToken()).toBe('new');
            expect(tokens.getRefreshToken()).toBe('r-2');
            const retryHeaders = (calls[2]!.init!.headers ?? {}) as Record<string, string>;
            expect(retryHeaders['Authorization']).toBe('Bearer new');
        });

        it('does not retry when there is no refresh token (throws the 401)', async () => {
            const tokens = new MemoryTokenStore({ access: 'old' });
            const { fetch, calls } = makeFetch([{ status: 401, body: { error: 'nope' } }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            await expect(client.get('/api/v1/auth/me')).rejects.toBeInstanceOf(ApiError);
            expect(calls).toHaveLength(1);
        });

        it('throws the 401 when the refresh call itself fails', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r' });
            const { fetch, calls } = makeFetch([
                { status: 401, body: { error: 'expired' } },
                { status: 401, body: { error: 'bad refresh' } },
            ]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            await expect(client.get('/api/v1/auth/me')).rejects.toMatchObject({ status: 401 });
            expect(calls).toHaveLength(2);
        });

        it('keeps the old refresh token if the refresh response omits a new one', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'keep-me' });
            const { fetch } = makeFetch([
                { status: 401, body: {} },
                { status: 200, body: { access_token: 'fresh' } },
                { status: 200, body: { ok: true } },
            ]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            await client.get('/x');

            expect(tokens.getAccessToken()).toBe('fresh');
            expect(tokens.getRefreshToken()).toBe('keep-me');
        });

        it('refreshToken() returns false on a network error', async () => {
            const tokens = new MemoryTokenStore({ refresh: 'r' });
            const fetchImpl = (async () => {
                throw new Error('network down');
            }) as unknown as typeof fetch;
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl });

            await expect(client.refreshToken()).resolves.toBe(false);
        });

        it('refreshToken() returns false when the response has no access_token', async () => {
            const tokens = new MemoryTokenStore({ refresh: 'r' });
            const { fetch } = makeFetch([{ status: 200, body: { nothing: true } }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            await expect(client.refreshToken()).resolves.toBe(false);
        });
    });

    describe('single-flight token refresh (B3)', () => {
        // A URL-aware fetch: every non-refresh request 401s on its first hit (per
        // URL) and 200s on the retry; `/auth/refresh` POSTs are counted and each
        // rotates the access token. With concurrent requests all hitting a 401 at
        // once, single-flighting must collapse the N refresh calls into ONE POST.
        // A deferred microtask makes the responses settle out of call order so any
        // accidental per-caller refresh would race a fresh (un-rotated) POST.
        function makeUrlAwareFetch(): {
            fetch: typeof fetch;
            refreshCount: () => number;
        } {
            const seen = new Set<string>();
            let refreshCalls = 0;
            let issued = 0;
            const fetchImpl = async (url: string, init?: RequestInit): Promise<Response> => {
                // Yield so concurrent callers all enqueue before any settles.
                await Promise.resolve();
                const respond = (status: number, body: unknown): Response =>
                    ({
                        ok: status >= 200 && status < 300,
                        status,
                        headers: new Headers({ 'content-type': 'application/json' }),
                        json: () => Promise.resolve(body),
                        text: () => Promise.resolve(JSON.stringify(body)),
                    }) as unknown as Response;

                if (url.endsWith('/api/v1/auth/refresh')) {
                    refreshCalls += 1;
                    issued += 1;
                    // Echo the presented refresh token so a stale (already-rotated)
                    // token would be observable; rotate to a fresh access token.
                    return respond(200, { access_token: `acc-${issued}`, refresh_token: `ref-${issued}` });
                }

                const auth = ((init?.headers ?? {}) as Record<string, string>)['Authorization'];
                if (!seen.has(url)) {
                    seen.add(url);
                    return respond(401, { error: 'expired' });
                }
                // Retry after refresh — must carry the rotated bearer token.
                return respond(200, { ok: true, sentAuth: auth });
            };
            return { fetch: fetchImpl as unknown as typeof fetch, refreshCount: () => refreshCalls };
        }

        it('collapses N concurrent 401s into a SINGLE refresh POST; all requests resolve', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'ref-0' });
            const { fetch, refreshCount } = makeUrlAwareFetch();
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const N = 6;
            const results = await Promise.all(
                Array.from({ length: N }, (_unused, i) =>
                    client.get<{ ok: boolean; sentAuth: string }>(`/api/v1/r${i}`),
                ),
            );

            // Exactly one refresh POST despite all N requests racing a 401.
            expect(refreshCount()).toBe(1);
            // Every request resolved against its retry.
            expect(results).toHaveLength(N);
            for (const r of results) {
                expect(r.ok).toBe(true);
                // The retry carried the rotated access token from the single refresh.
                expect(r.sentAuth).toBe('Bearer acc-1');
            }
            expect(tokens.getAccessToken()).toBe('acc-1');
            expect(tokens.getRefreshToken()).toBe('ref-1');
        });

        /**
         * w32 review MAJOR-1 (with cookieAuthFlow R6b as its cookie twin): B3
         * pins the COLLAPSE half; this pins the HOLD/ORDER half of the same
         * law. B3's fake yields microtasks only, so the refresh response has
         * already rotated the pair by the time any waiter could slip through —
         * an eager waiter short-circuit (client.ts:949 →
         * `Promise.resolve(true)`) retries on the STALE access token and B3
         * never notices (measured: zero convictions across the old panel).
         * Gating the refresh RESPONSE behind a test-owned deferred makes the
         * queue observable: while it is closed, zero protected retries may
         * fire and the store must still hold the pre-rotation pair; after it
         * opens, every one of the N retries presents the ROTATED bearer.
         */
        it('B3b waiters HOLD on the one refresh promise: zero retries before it settles, every retry after carries the rotated credentials', async () => {
            const N = 5;
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'ref-0' });
            const calls: { url: string; init?: RequestInit }[] = [];
            const seen = new Set<string>();
            let refreshCalls = 0;
            let settleRefresh!: (response: Response) => void;
            const refreshGate = new Promise<Response>((resolve) => {
                settleRefresh = resolve;
            });
            const respond = (status: number, body: unknown): Response =>
                ({
                    ok: status >= 200 && status < 300,
                    status,
                    headers: new Headers({ 'content-type': 'application/json' }),
                    json: () => Promise.resolve(body),
                    text: () => Promise.resolve(JSON.stringify(body)),
                }) as unknown as Response;
            const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
                calls.push({ url, init });
                if (url.endsWith('/api/v1/auth/refresh')) {
                    refreshCalls += 1;
                    return refreshGate;
                }
                const auth = ((init?.headers ?? {}) as Record<string, string>)['Authorization'];
                if (!seen.has(url)) {
                    seen.add(url);
                    return Promise.resolve(respond(401, { error: 'expired' }));
                }
                return Promise.resolve(respond(200, { ok: true, sentAuth: auth }));
            }) as unknown as typeof fetch;
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl });

            const protectedCalls = (): number =>
                calls.filter((c) => !c.url.endsWith('/api/v1/auth/refresh')).length;

            const flows = Array.from({ length: N }, (_unused, i) =>
                client.get<{ ok: boolean; sentAuth: string }>(`/api/v1/r${i}`),
            );
            // HOLD window — FOUR macrotask rounds while the gate stays
            // CLOSED (round-3 forward-fix, REVIEW-w32L2ui-round2 MAJOR-1;
            // exact twin of R6b's window deepening). The single round-2
            // checkpoint let the review's M-C fixed-delay mutation land its
            // retries unobserved. Every round re-asserts count, POST
            // identity, and the credential half together — a short-circuit
            // behind any fixed delay up to the window depth reddens at
            // checkpoint delay+1, store still 'old'.
            for (let checkpoint = 1; checkpoint <= 4; checkpoint += 1) {
                // One tick drains every initial 401 → parked waiter, plus
                // every waiter timer queued before this round's own.
                await new Promise((resolve) => setTimeout(resolve, 0));

                expect(refreshCalls, `HOLD checkpoint ${checkpoint}: still exactly ONE refresh POST`).toBe(1);
                // HOLD law: the N initial hits and NOTHING else — no waiter
                // touched its retry while the refresh response was unsettled…
                expect(protectedCalls(), `HOLD checkpoint ${checkpoint}: ZERO retries pre-settle`).toBe(N);
                // …and the pair it would have presented is still un-rotated,
                // so an early retry could only have carried the stale token.
                expect(tokens.getAccessToken(), `HOLD checkpoint ${checkpoint}: credentials unmoved`).toBe('old');
            }

            settleRefresh(respond(200, { access_token: 'acc-1', refresh_token: 'ref-1' }));
            const results = await Promise.all(flows);

            expect(refreshCalls).toBe(1);
            // All N retries exist only after the settle: N initial + N retry.
            expect(protectedCalls()).toBe(2 * N);
            for (const r of results) {
                expect(r.ok).toBe(true);
                // Custody law: every queued request presents the ROTATED pair.
                expect(r.sentAuth).toBe('Bearer acc-1');
            }
            expect(tokens.getAccessToken()).toBe('acc-1');
        });

        it('clears the in-flight promise so a LATER expiry starts a fresh refresh POST', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'ref-0' });
            const { fetch, refreshCount } = makeUrlAwareFetch();
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            // First wave — one refresh.
            await client.get('/api/v1/a');
            expect(refreshCount()).toBe(1);

            // A second, fully-settled refresh must start a brand-new POST (the
            // `.finally()` cleared `refreshPromise`).
            const second = await client.refreshToken();
            expect(second).toBe(true);
            expect(refreshCount()).toBe(2);
        });

        /**
         * M5 (fedev M2 + secaudit M1): the memo must live at MODULE scope keyed
         * by the credential STORE, not per instance. The estate runs dozens of
         * `new ApiClient(...)` sites that custody-flow the SAME store (the auth
         * store builds its own client; MediaCard/LibraryPage/useTrickplay build
         * more). At the per-instance law this scenario refreshed TWICE — the
         * second POST presented the already-consumed one-time-use token, failed,
         * and cleared the winner's rotated pair: a mid-session hard logout.
         */
        it('collapses concurrent 401s ACROSS two clients sharing one store into ONE refresh POST', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'ref-0' });
            const { fetch, refreshCount } = makeUrlAwareFetch();
            const a = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
            const b = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const results = await Promise.all([
                a.get<{ ok: boolean; sentAuth: string }>('/api/v1/r0'),
                b.get<{ ok: boolean; sentAuth: string }>('/api/v1/r1'),
                a.get<{ ok: boolean; sentAuth: string }>('/api/v1/r2'),
                b.get<{ ok: boolean; sentAuth: string }>('/api/v1/r3'),
            ]);

            expect(refreshCount()).toBe(1);
            for (const r of results) {
                expect(r.ok).toBe(true);
                expect(r.sentAuth).toBe('Bearer acc-1');
            }
            expect(tokens.getRefreshToken()).toBe('ref-1');
        });

        /**
         * M5 companion (secaudit's alternative guard, shipped alongside the
         * hoist): a failed refresh must NOT wipe a pair a sibling already
         * rotated. The fetch stub performs the sibling's successful rotation
         * mid-flight, then answers THIS POST with the one-time-use rejection.
         */
        it('a failed refresh does NOT expire a pair a sibling already rotated', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
            let expiredEvents = 0;
            const onExpired = () => {
                expiredEvents += 1;
            };
            window.addEventListener('phlix:auth-expired', onExpired);
            const fetchImpl = vi.fn(() => {
                tokens.setAccessToken('acc-sibling');
                tokens.setRefreshToken('r-2');
                return Promise.resolve(
                    new Response(JSON.stringify({ error: 'refresh token already used' }), {
                        status: 401,
                        headers: { 'content-type': 'application/json' },
                    }),
                );
            });
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl });

            await expect(client.refreshToken()).resolves.toBe(false);

            expect(tokens.getRefreshToken()).toBe('r-2'); // survivor's pair stands
            expect(tokens.getAccessToken()).toBe('acc-sibling');
            expect(expiredEvents).toBe(0);
            window.removeEventListener('phlix:auth-expired', onExpired);
        });

        it('control: the same failure with NO sibling rotation clears the dead pair', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
            let expiredEvents = 0;
            const onExpired = () => {
                expiredEvents += 1;
            };
            window.addEventListener('phlix:auth-expired', onExpired);
            const fetchImpl = vi.fn(() =>
                Promise.resolve(
                    new Response(JSON.stringify({ error: 'invalid refresh token' }), {
                        status: 401,
                        headers: { 'content-type': 'application/json' },
                    }),
                ),
            );
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl });

            await expect(client.refreshToken()).resolves.toBe(false);

            expect(tokens.getRefreshToken()).toBeNull(); // determinatively dead
            expect(expiredEvents).toBe(1);
            window.removeEventListener('phlix:auth-expired', onExpired);
        });
    });

    describe('error handling', () => {
        it('throws ApiError with the JSON `error` message and status', async () => {
            const { fetch } = makeFetch([{ status: 403, body: { error: 'Forbidden', code: 'auth.not_admin' } }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore(), fetchImpl: fetch });

            await expect(client.get('/api/v1/admin/x')).rejects.toMatchObject({
                message: 'Forbidden',
                status: 403,
            });
        });

        it('falls back to the JSON `message` field then to a generic message', async () => {
            const c1 = new ApiClient({
                baseUrl: '',
                tokenStore: new MemoryTokenStore(),
                fetchImpl: makeFetch([{ status: 500, body: { message: 'boom' } }]).fetch,
            });
            await expect(c1.get('/x')).rejects.toMatchObject({ message: 'boom' });

            const c2 = new ApiClient({
                baseUrl: '',
                tokenStore: new MemoryTokenStore(),
                fetchImpl: makeFetch([{ status: 500, body: {} }]).fetch,
            });
            await expect(c2.get('/x')).rejects.toMatchObject({
                message: DEFAULT_MESSAGES.errors.requestFailed,
            });
        });

        it('handles non-JSON (text) error bodies', async () => {
            const { fetch } = makeFetch([{ status: 502, body: 'gateway', json: false }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore(), fetchImpl: fetch });

            await expect(client.get('/x')).rejects.toMatchObject({
                message: DEFAULT_MESSAGES.errors.requestFailed,
                status: 502,
            });
        });

        // S-ui-shell-04 (phlix-ui-shell-014): the last-resort label must stay
        // catalog-routed. The runtime pins above prove the VALUE (an inline
        // re-copy that drifts reddens them); this scan proves the SOURCE (an
        // inline re-copy with a byte-identical string reddens it while the
        // runtime stays green — the two-sided mutation guard).
        it('extractError routes its generic label through the errors catalog', () => {
            const source = readFileSync(
                join(dirname(fileURLToPath(import.meta.url)), 'client.ts'),
                'utf8',
            );
            expect(source).toContain('return DEFAULT_MESSAGES.errors.requestFailed;');
            expect(source).not.toMatch(/return 'Request failed[.']/);
        });

        // R12-06 — error-envelope split-brain: machine tokens in the `error`
        // slot (phlix-server AccountLinkController law) must never render raw
        // when a human string or catalog entry is available.
        describe('R12-06 machine tokens vs human text in the `error` slot', () => {
            const clientFor = (body: unknown, status = 500) =>
                new ApiClient({
                    baseUrl: '',
                    tokenStore: new MemoryTokenStore(),
                    fetchImpl: makeFetch([{ status, body }]).fetch,
                });

            it('code-shaped `error` + human `message` ⇒ message wins over the raw token', async () => {
                const c = clientFor({ error: 'missing_identity_id', message: 'Link another sign-in method first.' });
                await expect(c.get('/x')).rejects.toMatchObject({
                    message: 'Link another sign-in method first.',
                });
            });

            it('registered code in the `error` slot ⇒ localized through the catalog', async () => {
                const c = clientFor({ error: 'auth.required' }, 401);
                await expect(c.get('/x')).rejects.toMatchObject({
                    message: ERROR_MESSAGES.en['auth.required'],
                });
            });

            it('unregistered snake_case token with no message ⇒ raw token (honest last resort)', async () => {
                const c = clientFor({ error: 'last_sign_in_method' });
                await expect(c.get('/x')).rejects.toMatchObject({ message: 'last_sign_in_method' });
            });

            it('the `code` slot localizes ahead of an unregistered `error` token', async () => {
                const c = clientFor({ error: 'over_limit', code: 'quota.exceeded' }, 429);
                await expect(c.get('/x')).rejects.toMatchObject({
                    message: ERROR_MESSAGES.en['quota.exceeded'],
                });
            });

            it('code-only envelope (no error/message) still localizes', async () => {
                const c = clientFor({ code: 'server.not_found' }, 404);
                await expect(c.get('/x')).rejects.toMatchObject({
                    message: ERROR_MESSAGES.en['server.not_found'],
                });
            });

            it('two human slots ⇒ `message` wins over `error`', async () => {
                const c = clientFor({ error: 'Bad request', message: 'The collection name is required.' });
                await expect(c.get('/x')).rejects.toMatchObject({
                    message: 'The collection name is required.',
                });
            });

            it('human `error` text is untouched by the token detector (spaces / camelCase / prose)', async () => {
                for (const text of ['Forbidden', 'TMDB not configured', 'NoSuchThing', 'Not found']) {
                    const c = clientFor({ error: text });
                    await expect(c.get('/x')).rejects.toMatchObject({ message: text });
                }
            });

            it('SCREAMING_SNAKE tokens localize via `code`, else fall to message, else raw', async () => {
                const withMsg = clientFor({ error: 'LAST_SIGN_IN_METHOD', message: 'Pick a method.' });
                await expect(withMsg.get('/x')).rejects.toMatchObject({ message: 'Pick a method.' });
                const rawOnly = clientFor({ error: 'STUFF_HAPPENED' });
                await expect(rawOnly.get('/x')).rejects.toMatchObject({ message: 'STUFF_HAPPENED' });
            });
        });
    });

    describe('helpers', () => {
        it('isLoggedIn reflects the stored access token', () => {
            const loggedOut = new ApiClient({ tokenStore: new MemoryTokenStore() });
            const loggedIn = new ApiClient({ tokenStore: new MemoryTokenStore({ access: 't' }) });
            expect(loggedOut.isLoggedIn()).toBe(false);
            expect(loggedIn.isLoggedIn()).toBe(true);
        });

        it('getCurrentUser unwraps the { user } envelope and normalizes is_admin', async () => {
            const { fetch, calls } = makeFetch([
                { status: 200, body: { user: { id: 'me', is_admin: 1 } } },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: new MemoryTokenStore({ access: 't' }), fetchImpl: fetch });

            const user = await client.getCurrentUser();
            expect(user).toMatchObject({ id: 'me', is_admin: true });
            expect(calls[0]!.url).toBe('https://h/api/v1/auth/me');
        });

        it('appends query params on GET', async () => {
            const { fetch, calls } = makeFetch([{ status: 200, body: [] }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: new MemoryTokenStore(), fetchImpl: fetch });
            await client.get('/api/v1/search', { q: 'star wars', page: '2' });
            // S193: suffix-exact on the PATHNAME, so `/api/v1/search-MUTATED?…` no longer
            // satisfies it; the query is asserted separately below.
            expect(isRoute(calls[0]!.url, '/api/v1/search')).toBe(true);
            expect(calls[0]!.url).toContain('q=star+wars');
            expect(calls[0]!.url).toContain('page=2');
        });

        it('logout clears tokens', () => {
            const tokens = new MemoryTokenStore({ access: 'a', refresh: 'r', user: { id: 1 } });
            const client = new ApiClient({ tokenStore: tokens });
            client.logout(false);
            expect(tokens.getAccessToken()).toBeNull();
            expect(tokens.getRefreshToken()).toBeNull();
            expect(tokens.getUser()).toBeNull();
        });

        it('logout redirects to /login by default', () => {
            const tokens = new MemoryTokenStore({ access: 'a' });
            const client = new ApiClient({ tokenStore: tokens });
            const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue({ href: '' } as Location);
            client.logout();
            expect(window.location.href).toBe('/login');
            locationSpy.mockRestore();
        });

        it('logout redirects to custom loginPath when configured', () => {
            const tokens = new MemoryTokenStore({ access: 'a' });
            const client = new ApiClient({ tokenStore: tokens, loginPath: '/app/login' });
            const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue({ href: '' } as Location);
            client.logout();
            expect(window.location.href).toBe('/app/login');
            locationSpy.mockRestore();
        });

        it('logout does not redirect when redirect is false', () => {
            const tokens = new MemoryTokenStore({ access: 'a' });
            const client = new ApiClient({ tokenStore: tokens, loginPath: '/app/login' });
            const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue({ href: 'http://localhost/' } as Location);
            client.logout(false);
            expect(window.location.href).toBe('http://localhost/');
            locationSpy.mockRestore();
        });
    });

    describe('network resilience (R5.3a)', () => {
        // A fetch that only settles when its abort signal fires — lets us drive
        // both the timeout path and a caller-initiated cancellation deterministically.
        const abortableFetch = ((_url: string, init?: RequestInit): Promise<Response> =>
            new Promise<Response>((_resolve, reject) => {
                init?.signal?.addEventListener('abort', () =>
                    reject(new DOMException('Aborted', 'AbortError')),
                );
            })) as unknown as typeof fetch;

        function stubOnLine(value: boolean): () => void {
            const orig = Object.getOwnPropertyDescriptor(navigator, 'onLine');
            Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => value });
            return () => {
                if (orig) Object.defineProperty(navigator, 'onLine', orig);
                else Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
            };
        }

        it('rejects with TimeoutError once a request exceeds timeoutMs', async () => {
            vi.useFakeTimers();
            try {
                const client = new ApiClient({ baseUrl: '', fetchImpl: abortableFetch, timeoutMs: 50 });
                const p = client.get('/slow');
                const expectation = expect(p).rejects.toBeInstanceOf(TimeoutError);
                await vi.advanceTimersByTimeAsync(50);
                await expectation;
            } finally {
                vi.useRealTimers();
            }
        });

        it('maps a fetch network TypeError to a friendly NetworkError', async () => {
            const failing = (() => Promise.reject(new TypeError('Failed to fetch'))) as unknown as typeof fetch;
            const client = new ApiClient({ baseUrl: '', fetchImpl: failing });
            await expect(client.get('/x')).rejects.toBeInstanceOf(NetworkError);
            await expect(client.get('/x')).rejects.toMatchObject({
                message: expect.stringMatching(/offline/i),
            });
        });

        it('maps any failure to NetworkError while the browser is offline', async () => {
            const restore = stubOnLine(false);
            try {
                const failing = (() => Promise.reject(new Error('weird'))) as unknown as typeof fetch;
                const client = new ApiClient({ baseUrl: '', fetchImpl: failing });
                await expect(client.get('/x')).rejects.toBeInstanceOf(NetworkError);
            } finally {
                restore();
            }
        });

        it('rethrows an unrecognized error unchanged while online (no wrapping)', async () => {
            const boom = new Error('mystery failure');
            const failing = (() => Promise.reject(boom)) as unknown as typeof fetch;
            const client = new ApiClient({ baseUrl: '', fetchImpl: failing });
            await expect(client.get('/x')).rejects.toBe(boom);
        });

        it('preserves a caller-initiated AbortError (so supersede logic still works)', async () => {
            const client = new ApiClient({ baseUrl: '', fetchImpl: abortableFetch });
            const ac = new AbortController();
            const p = client.get('/x', undefined, ac.signal);
            ac.abort();
            await expect(p).rejects.toMatchObject({ name: 'AbortError' });
            await expect(p).rejects.not.toBeInstanceOf(NetworkError);
        });

        // ui-shell-065 (S-shell-053): fetch rejects with a TypeError when a
        // request never reaches the network, but a genuine CODE TypeError thrown
        // inside the try is a TypeError too — and used to be relabeled "You
        // appear to be offline", hiding the real bug from users and logs. The
        // relabel now requires the network vocabulary in the message.
        it('propagates a non-network TypeError thrown inside the try unmodified', async () => {
            const bug = new TypeError("Cannot read properties of undefined (reading 'is_admin')");
            const throwing = (() => {
                throw bug;
            }) as unknown as typeof fetch;
            const client = new ApiClient({ baseUrl: '', fetchImpl: throwing });
            await expect(client.get('/x')).rejects.toBe(bug);
            await expect(client.get('/x')).rejects.not.toBeInstanceOf(NetworkError);
        });

        it('relabels a TypeError whose message carries the network convention', async () => {
            // The three wordings real browsers put on a network-reject TypeError:
            // Chrome, Firefox and Node's undici.
            for (const message of ['Failed to fetch', 'NetworkError when attempting to fetch a resource.', 'fetch failed']) {
                const failing = (() => Promise.reject(new TypeError(message))) as unknown as typeof fetch;
                const client = new ApiClient({ baseUrl: '', fetchImpl: failing });
                await expect(client.get('/x')).rejects.toBeInstanceOf(NetworkError);
            }
        });

        it('keeps the standalone offline arm for a non-network TypeError', async () => {
            // `isOffline()` is direct evidence about the NETWORK — the browser
            // reporting itself offline relabels whatever error shape the failed
            // request surfaces (the arm the 065 narrowing must not remove).
            const restore = stubOnLine(false);
            try {
                const bug = new TypeError('x is not a function');
                const failing = (() => Promise.reject(bug)) as unknown as typeof fetch;
                const client = new ApiClient({ baseUrl: '', fetchImpl: failing });
                await expect(client.get('/x')).rejects.toBeInstanceOf(NetworkError);
            } finally {
                restore();
            }
        });

        // The SECOND relabel site: the hand-rolled avatar/upload leg
        // (fetchWithRefreshRetry, reached through uploadAvatar) carried the same
        // blanket TypeError relabel and must obey the same narrowed law.
        it('propagates a non-network TypeError on the avatar leg unmodified', async () => {
            const bug = new TypeError('headers.forEach is not a function');
            const failing = (() => Promise.reject(bug)) as unknown as typeof fetch;
            const tokens = new MemoryTokenStore({ access: 't' });
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: failing });
            const file = new File(['hello'], 'test.png', { type: 'image/png' });
            await expect(client.uploadAvatar(file)).rejects.toBe(bug);
            await expect(client.uploadAvatar(file)).rejects.not.toBeInstanceOf(NetworkError);
        });

        it('relabels a genuine network TypeError on the avatar leg', async () => {
            const failing = (() => Promise.reject(new TypeError('Failed to fetch'))) as unknown as typeof fetch;
            const tokens = new MemoryTokenStore({ access: 't' });
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: failing });
            const file = new File(['hello'], 'test.png', { type: 'image/png' });
            await expect(client.uploadAvatar(file)).rejects.toBeInstanceOf(NetworkError);
        });

        it('surfaces ApiError (non-2xx) unchanged through the timeout wrapper', async () => {
            const client = new ApiClient({
                baseUrl: '',
                fetchImpl: makeFetch([{ status: 404, body: { error: 'nope' } }]).fetch,
            });
            await expect(client.get('/x')).rejects.toBeInstanceOf(ApiError);
        });

        it('does not time out a request that resolves promptly (timer is cleared)', async () => {
            vi.useFakeTimers();
            try {
                const client = new ApiClient({
                    baseUrl: '',
                    fetchImpl: makeFetch([{ status: 200, body: { ok: true } }]).fetch,
                    timeoutMs: 50,
                });
                const result = await client.get<{ ok: boolean }>('/fast');
                expect(result).toEqual({ ok: true });
                // Advancing past the timeout must not reject an already-settled request.
                await vi.advanceTimersByTimeAsync(100);
            } finally {
                vi.useRealTimers();
            }
        });

        // ui-shell-009 (S-shell-009) — the deadline used to END at headers-
        // arrival: `fetchLeg` cleared its timer and detached its controller the
        // moment the status line answered, and only THEN did `handleResponse`
        // read the body. A server that answers and then stalls the stream
        // therefore hung the caller forever — no timeout, and the caller's own
        // abort could not reach the read either.
        describe('stalled body behind answered headers', () => {
            /**
             * The stalled-body transport: headers arrive (a 200 JSON answer),
             * the BODY never does — the `makeFetch` shape with its body readers
             * swapped for promises that never settle, which is exactly the
             * client's view of a server that writes the status line and hangs.
             * The deadline must hold WITHOUT the transport cooperating: a real
             * fetch wires the request signal into the response stream, a stub
             * does not, and the law is the same either way.
             */
            function stalledBodyFetch(status = 200): typeof fetch {
                return ((_url: string, _init?: RequestInit): Promise<Response> =>
                    Promise.resolve({
                        ok: status >= 200 && status < 300,
                        status,
                        headers: new Headers({ 'content-type': 'application/json' }),
                        json: () => new Promise<never>(() => {}),
                        text: () => new Promise<string>(() => {}),
                    } as unknown as Response)) as unknown as typeof fetch;
            }

            it('rejects with TimeoutError when the body stalls behind the headers', async () => {
                vi.useFakeTimers();
                try {
                    const client = new ApiClient({
                        baseUrl: '',
                        fetchImpl: stalledBodyFetch(),
                        timeoutMs: 50,
                    });
                    const p = client.get('/stalled-body');
                    const expectation = expect(p).rejects.toBeInstanceOf(TimeoutError);
                    await vi.advanceTimersByTimeAsync(50);
                    await expectation;
                } finally {
                    vi.useRealTimers();
                }
            });

            it('honors a caller abort that lands mid-body', async () => {
                const client = new ApiClient({ baseUrl: '', fetchImpl: stalledBodyFetch() });
                const ac = new AbortController();
                const p = client.get('/stalled-body', undefined, ac.signal);
                // Let the headers leg settle so the abort lands DURING the read.
                await new Promise((resolve) => setTimeout(resolve, 0));
                ac.abort();
                await expect(p).rejects.toMatchObject({ name: 'AbortError' });
                await expect(p).rejects.not.toBeInstanceOf(NetworkError);
                await expect(p).rejects.not.toBeInstanceOf(TimeoutError);
            });

            it('releases useAuthStore.login loading when the body stalls behind a 200', async () => {
                // The acceptance's third arm: the stalled body must not park the
                // sign-in button forever. The store builds its OWN client with
                // the DEFAULT deadline and binds `globalThis.fetch` at
                // construction, so the stub is installed BEFORE the store is
                // created and the fake clock is wound past that deadline.
                __resetForTesting();
                localStorage.clear();
                setActivePinia(createPinia());
                vi.stubGlobal('fetch', stalledBodyFetch());
                vi.useFakeTimers();
                try {
                    const store = useAuthStore();
                    const p = store.login('user@example.com', 'hunter2');
                    const expectation = expect(p).resolves.toBe(false);
                    // Advance WELL past the client's default deadline (15 000 ms
                    // today): the pin measures the LAW — a stalled body releases
                    // loading — not the exact constant, so a future retune of the
                    // default cannot silently un-pin it in the safe direction.
                    await vi.advanceTimersByTimeAsync(60_000);
                    await expectation;
                    expect(store.loading).toBe(false);
                    expect(store.error).toMatch(/timed out/i);
                    expect(store.isLoggedIn).toBe(false);
                } finally {
                    vi.useRealTimers();
                    vi.unstubAllGlobals();
                    __resetForTesting();
                    localStorage.clear();
                }
            });
        });
    });

    describe('interactive metadata match (U5)', () => {
        it('matchSearch hits the search endpoint, forwards manual params + parses results', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        results: [
                            { tmdb_id: 42, type: 'movie', title: 'Dune', year: 2021, overview: 'o', poster_url: 'p', backdrop_url: 'b', vote_average: 8.1 },
                        ],
                        query: 'Dune',
                        type: 'movie',
                    },
                },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.matchSearch('m1', { query: 'Dune', year: 2021 });

            expect(calls).toHaveLength(1);
            const url = new URL(calls[0]!.url);
            expect(url.pathname).toBe('/api/v1/media/m1/match/search');
            expect(url.searchParams.get('query')).toBe('Dune');
            expect(url.searchParams.get('year')).toBe('2021');
            expect(calls[0]!.init!.method).toBe('GET');
            expect(res.results).toHaveLength(1);
            expect(res.results[0]!.tmdb_id).toBe(42);
            expect(res.query).toBe('Dune');
            expect(res.type).toBe('movie');
        });

        it('matchSearch omits empty/absent params (server derives from the item)', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { results: [], query: '', type: 'tv' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.matchSearch('s1', { query: '', year: '' });

            const url = new URL(calls[0]!.url);
            expect(url.searchParams.has('query')).toBe(false);
            expect(url.searchParams.has('year')).toBe(false);
            // a malformed/empty payload still yields a defended array
            expect(res.results).toEqual([]);
        });

        it('matchSearch defends a non-array results payload to []', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch } = makeFetch([{ status: 200, body: { results: null, query: 1, type: 'bogus' } }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.matchSearch('m1', { type: 'tv' });
            expect(res.results).toEqual([]);
            expect(res.type).toBe('tv'); // falls back to the requested type
        });

        it('matchSearch surfaces 422 tmdb_unconfigured via isTmdbUnconfigured', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const unconfigured = { status: 422, body: { error: 'TMDB not configured', code: 'metadata.tmdb_unconfigured' } };
            const { fetch } = makeFetch([unconfigured, unconfigured]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            await expect(client.matchSearch('m1')).rejects.toMatchObject({ status: 422 });
            try {
                await client.matchSearch('m1');
                throw new Error('expected matchSearch to reject');
            } catch (e) {
                expect(isTmdbUnconfigured(e)).toBe(true);
            }
        });

        it('matchApply POSTs the chosen tmdb_id/type and returns the re-shaped item', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        item: { id: 'm1', name: 'Dune', type: 'movie' },
                        applied: { item_id: 'm1', mode: 'movie', tmdb_id: 42, matched: true, children_enriched: 0 },
                    },
                },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.matchApply('m1', { tmdb_id: 42, type: 'movie' });

            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/match/apply');
            expect(calls[0]!.init!.method).toBe('POST');
            expect(calls[0]!.init!.body).toBe(JSON.stringify({ tmdb_id: 42, type: 'movie' }));
            expect((res.item as { name: string }).name).toBe('Dune');
            expect(res.applied.matched).toBe(true);
        });

        it('isTmdbUnconfigured is false for non-422 / non-code errors', () => {
            expect(isTmdbUnconfigured(new ApiError('x', 404, { code: 'metadata.tmdb_unconfigured' }))).toBe(false);
            expect(isTmdbUnconfigured(new ApiError('x', 422, { code: 'metadata.no_match' }))).toBe(false);
            expect(isTmdbUnconfigured(new Error('plain'))).toBe(false);
        });
    });

    describe('favorites + ratings (item 17)', () => {
        it('addFavorite POSTs to the favorite endpoint with no body', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Added to favorites' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.addFavorite('m1');

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/favorite');
            expect(calls[0]!.init!.method).toBe('POST');
            expect(calls[0]!.init!.body).toBeUndefined();
            expect(res.message).toBe('Added to favorites');
        });

        it('addFavorite url-encodes the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'ok' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.addFavorite('a/b');

            expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb/favorite');
        });

        it('removeFavorite DELETEs the favorite endpoint', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Removed from favorites' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.removeFavorite('m1');

            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/favorite');
            expect(calls[0]!.init!.method).toBe('DELETE');
            expect(calls[0]!.init!.body).toBeUndefined();
            expect(res.message).toBe('Removed from favorites');
        });

        it('setRating PUTs the rating in the body', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Rating saved' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.setRating('m1', 8);

            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/rating');
            expect(calls[0]!.init!.method).toBe('PUT');
            expect(calls[0]!.init!.body).toBe(JSON.stringify({ rating: 8 }));
            expect(res.message).toBe('Rating saved');
        });

        it('setRating(null) clears the rating (sends rating:null in the body)', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Rating saved' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.setRating('m1', null);

            expect(calls[0]!.init!.method).toBe('PUT');
            expect(calls[0]!.init!.body).toBe(JSON.stringify({ rating: null }));
        });

        it('listFavorites GETs the favorites endpoint, forwards paging + returns the envelope', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        items: [
                            { id: 'm1', name: 'Dune', type: 'movie', user_data: { favorite: true, rating: 8 } },
                        ],
                        limit: 25,
                        offset: 50,
                    },
                },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.listFavorites({ limit: 25, offset: 50 });

            expect(calls).toHaveLength(1);
            const url = new URL(calls[0]!.url);
            expect(url.pathname).toBe('/api/v1/users/me/favorites');
            expect(url.searchParams.get('limit')).toBe('25');
            expect(url.searchParams.get('offset')).toBe('50');
            expect(calls[0]!.init!.method).toBe('GET');
            expect(res.items).toHaveLength(1);
            expect(res.items[0]!.id).toBe('m1');
            expect(res.items[0]!.user_data).toEqual({ favorite: true, rating: 8 });
            expect(res.limit).toBe(25);
            expect(res.offset).toBe(50);
        });

        it('listFavorites omits paging params when none are given', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { items: [], limit: 50, offset: 0 } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.listFavorites();

            const url = new URL(calls[0]!.url);
            expect(url.searchParams.has('limit')).toBe(false);
            expect(url.searchParams.has('offset')).toBe(false);
        });

        it('listFavorites defends a malformed payload (non-array items → [], paging falls back)', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch } = makeFetch([{ status: 200, body: { items: null } }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.listFavorites({ limit: 10 });

            expect(res.items).toEqual([]);
            expect(res.limit).toBe(10); // falls back to the requested limit
            expect(res.offset).toBe(0);
        });

        it('setLikeLevel PUTs the level in the body', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Love level saved' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.setLikeLevel('m1', 2);

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/like');
            expect(calls[0]!.init!.method).toBe('PUT');
            expect(calls[0]!.init!.body).toBe(JSON.stringify({ level: 2 }));
            expect(res.message).toBe('Love level saved');
        });

        it('setLikeLevel sends level:0 in the body (clears love)', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Love level saved' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.setLikeLevel('m1', 0);

            expect(calls[0]!.init!.method).toBe('PUT');
            expect(calls[0]!.init!.body).toBe(JSON.stringify({ level: 0 }));
        });

        it('setLikeLevel url-encodes the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'ok' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.setLikeLevel('a/b', 3);

            expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb/like');
        });

        it('a 204 No Content success resolves to undefined WITHOUT parsing the (empty) body', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            // A real empty-body 204: calling .json() on it throws. handleResponse must
            // short-circuit on the 204 BEFORE ever touching .json(), so this never fires.
            const jsonSpy = vi.fn(() => Promise.reject(new SyntaxError('Unexpected end of JSON input')));
            const fetchImpl = () =>
                Promise.resolve({
                    ok: true,
                    status: 204,
                    headers: new Headers(),
                    json: jsonSpy,
                    text: () => Promise.resolve(''),
                } as unknown as Response);
            const client = new ApiClient({
                baseUrl: 'https://h',
                tokenStore: tokens,
                fetchImpl: fetchImpl as unknown as typeof fetch,
            });

            // removeFavorite() goes through delete() → handleResponse(); a 204 must
            // resolve (not throw) so the caller's success path runs.
            const res = await client.removeFavorite('m1');
            expect(res).toBeUndefined();
            expect(jsonSpy).not.toHaveBeenCalled();
        });

        it('markWatched POSTs to the watched endpoint with no body', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Marked as watched' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.markWatched('m1');

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/watched');
            expect(calls[0]!.init!.method).toBe('POST');
            expect(calls[0]!.init!.body).toBeUndefined();
            expect(res.message).toBe('Marked as watched');
        });

        it('markWatched url-encodes the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'ok' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.markWatched('a/b');

            expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb/watched');
        });

        it('markUnwatched POSTs to the unwatched endpoint with no body', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Marked as unwatched' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.markUnwatched('m1');

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/unwatched');
            expect(calls[0]!.init!.method).toBe('POST');
            expect(calls[0]!.init!.body).toBeUndefined();
            expect(res.message).toBe('Marked as unwatched');
        });

        it('markUnwatched url-encodes the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'ok' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.markUnwatched('a/b');

            expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb/unwatched');
        });

        it('deleteMediaItem DELETEs the media endpoint and returns the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { id: 'm1' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.deleteMediaItem('m1');

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1');
            expect(calls[0]!.init!.method).toBe('DELETE');
            expect(calls[0]!.init!.body).toBeUndefined();
            expect(res.id).toBe('m1');
        });

        it('deleteMediaItem url-encodes the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { id: 'a/b' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.deleteMediaItem('a/b');

            expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb');
        });
    });

    describe('poster list + set (item 15)', () => {
        it('listPosters GETs the posters endpoint and returns candidates + current url', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        candidates: [
                            {
                                provider: 'tmdb',
                                poster_url: 'https://image.tmdb.org/t/p/w500/abc.jpg',
                                width: 500,
                                height: 750,
                                votes: 120,
                                vote_average: 7.5,
                                tmdb_id: 123,
                            },
                            { provider: 'fanart.tv', poster_url: 'https://fanart.io/xyz.jpg' },
                        ],
                        current_poster_url: 'https://image.tmdb.org/t/p/w500/abc.jpg',
                    },
                },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.listPosters('m1');

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/posters');
            expect(calls[0]!.init!.method).toBe('GET');
            expect(res.candidates).toHaveLength(2);
            expect(res.candidates[0]!.provider).toBe('tmdb');
            expect(res.candidates[0]!.poster_url).toBe('https://image.tmdb.org/t/p/w500/abc.jpg');
            expect(res.candidates[0]!.width).toBe(500);
            expect(res.candidates[0]!.votes).toBe(120);
            expect(res.candidates[1]!.provider).toBe('fanart.tv');
            expect(res.current_poster_url).toBe('https://image.tmdb.org/t/p/w500/abc.jpg');
        });

        it('listPosters url-encodes the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { candidates: [], current_poster_url: null } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.listPosters('a/b');

            expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb/posters');
        });

        it('listPosters defends malformed payloads (non-array candidates → [], null current → null)', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch } = makeFetch([{ status: 200, body: { candidates: null, current_poster_url: 42 } }]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.listPosters('m1');

            expect(res.candidates).toEqual([]);
            expect(res.current_poster_url).toBeNull();
        });

        it('listPosters surfaces 422 tmdb_unconfigured via isTmdbUnconfigured', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const unconfigured = { status: 422, body: { error: 'TMDB not configured', code: 'metadata.tmdb_unconfigured' } };
            const { fetch } = makeFetch([unconfigured, unconfigured]);
            const client = new ApiClient({ baseUrl: '', tokenStore: tokens, fetchImpl: fetch });

            await expect(client.listPosters('m1')).rejects.toMatchObject({ status: 422 });
            try {
                await client.listPosters('m1');
                throw new Error('expected listPosters to reject');
            } catch (e) {
                expect(isTmdbUnconfigured(e)).toBe(true);
            }
        });

        it('setPoster PUTs the poster_url in the body', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: { id: 'm1', name: 'Dune', type: 'movie', poster_url: 'https://new.poster.jpg' },
                },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const res = await client.setPoster('m1', 'https://new.poster.jpg');

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/poster');
            expect(calls[0]!.init!.method).toBe('PUT');
            expect(calls[0]!.init!.body).toBe(JSON.stringify({ poster_url: 'https://new.poster.jpg' }));
            expect((res as { poster_url: string }).poster_url).toBe('https://new.poster.jpg');
        });

        it('setPoster url-encodes the id', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { id: 'a/b' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.setPoster('a/b', 'https://p.jpg');

            expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb/poster');
        });

        it('setPoster sends an empty string to clear the poster', async () => {
            const tokens = new MemoryTokenStore({ access: 't' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { id: 'm1', poster_url: '' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.setPoster('m1', '');

            expect(calls[0]!.init!.body).toBe(JSON.stringify({ poster_url: '' }));
        });
    });

    // -----------------------------------------------------------------------
    // Music listings (S110). These endpoints serve BOUNDED pages — `?limit=` is
    // clamped to MUSIC_PAGE_SIZE server-side — and return the true `total`, so the
    // client's job is to (a) send limit/offset, (b) hand `total` back, and (c) let
    // the SERVER filter albums by artist. Filtering client-side over one page is
    // the S110 bug: `/albums` is ordered globally by artist then title, so its
    // first 100 rows span ~23 of 2,197 artists.
    // -----------------------------------------------------------------------
    describe('music listings (S110 paging)', () => {
        function client(fetchImpl: typeof fetch): ApiClient {
            return new ApiClient({
                baseUrl: 'https://h',
                tokenStore: new MemoryTokenStore({ access: 't' }),
                fetchImpl,
            });
        }

        it('MUSIC_PAGE_SIZE mirrors the server clamp (PageLimit::MAX)', () => {
            expect(MUSIC_PAGE_SIZE).toBe(100);
        });

        it('listArtists sends limit + offset and returns the server total, not the page length', async () => {
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        artists: [{ name: 'Radiohead', album_count: 9, image_url: null }],
                        total: 2197,
                        limit: 100,
                        offset: 2100,
                    },
                },
            ]);

            const page = await client(fetch).listArtists({ limit: 100, offset: 2100 });

            expect(calls[0]!.url).toBe('https://h/api/v1/music/artists?limit=100&offset=2100');
            expect(page.artists).toHaveLength(1);
            expect(page.artists[0]!.name).toBe('Radiohead');
            // The point of the whole step: 1 row on the page, 2,197 in the library.
            expect(page.total).toBe(2197);
            expect(page.limit).toBe(100);
            expect(page.offset).toBe(2100);
        });

        it('listArtists sends no query at all when no paging params are given', async () => {
            const { fetch, calls } = makeFetch([{ status: 200, body: { artists: [] } }]);

            await client(fetch).listArtists();

            expect(calls[0]!.url).toBe('https://h/api/v1/music/artists');
        });

        it('listArtists degrades a malformed payload to an empty page', async () => {
            const { fetch } = makeFetch([{ status: 200, body: { artists: 'nope', total: 'nope' } }]);

            const page = await client(fetch).listArtists({ offset: 0 });

            expect(page.artists).toEqual([]);
            expect(page.total).toBe(0);
            expect(page.limit).toBe(MUSIC_PAGE_SIZE);
            expect(page.offset).toBe(0);
        });

        it('carries the artist track_count through the normaliser', async () => {
            // Dropping it forced the artist page to sum whichever album page was
            // loaded, so its header contradicted the DB and changed while paging.
            const { fetch } = makeFetch([
                {
                    status: 200,
                    body: {
                        artist: {
                            name: 'Michael Jackson',
                            album_count: 142,
                            track_count: 710,
                            image_url: null,
                        },
                    },
                },
            ]);

            const artist = await client(fetch).getArtist('Michael Jackson');

            expect(artist.albumCount).toBe(142);
            expect(artist.trackCount).toBe(710);
        });

        it('leaves trackCount undefined when the server omits it', async () => {
            const { fetch } = makeFetch([
                { status: 200, body: { artists: [{ name: 'A', album_count: 1 }] } },
            ]);

            const page = await client(fetch).listArtists();

            expect(page.artists[0]!.trackCount).toBeUndefined();
        });

        it('accepts a numeric-string track_count (the JSON the daemon can emit)', async () => {
            const { fetch } = makeFetch([
                { status: 200, body: { artist: { name: 'A', album_count: '3', track_count: '17' } } },
            ]);

            const artist = await client(fetch).getArtist('A');

            expect(artist.albumCount).toBe(3);
            expect(artist.trackCount).toBe(17);
        });

        it('listArtists falls back to the page length when a server omits total', async () => {
            const { fetch } = makeFetch([{ status: 200, body: { artists: [{ name: 'A' }, { name: 'B' }] } }]);

            const page = await client(fetch).listArtists({ limit: 100, offset: 0 });

            expect(page.total).toBe(2);
        });

        it('listAlbums asks the SERVER to filter by artist and never filters client-side', async () => {
            // The server honours ?artist=; the payload here deliberately contains a
            // row for a DIFFERENT artist. A client-side filter would drop it — and
            // that filter is exactly what made 77 of 100 artists drill down empty,
            // so its absence is the property under test.
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        albums: [
                            { name: 'OK Computer', artist: 'Radiohead', track_count: 12, tracks: [] },
                            { name: 'Homework', artist: 'Daft Punk', track_count: 16, tracks: [] },
                        ],
                        total: 2,
                        limit: 100,
                        offset: 0,
                        artist: 'Radiohead',
                    },
                },
            ]);

            const page = await client(fetch).listAlbums({ artist: 'Radiohead', limit: 100, offset: 0 });

            expect(calls[0]!.url).toBe(
                'https://h/api/v1/music/albums?limit=100&offset=0&artist=Radiohead',
            );
            expect(page.albums.map((a) => a.title)).toEqual(['OK Computer', 'Homework']);
            expect(page.artist).toBe('Radiohead');
            expect(page.total).toBe(2);
        });

        it('listAlbums url-encodes an artist name with spaces and symbols', async () => {
            const { fetch, calls } = makeFetch([{ status: 200, body: { albums: [] } }]);

            await client(fetch).listAlbums({ artist: 'Simon & Garfunkel' });

            expect(calls[0]!.url).toBe('https://h/api/v1/music/albums?artist=Simon+%26+Garfunkel');
        });

        it('listAlbums omits ?artist= for an empty or absent artist', async () => {
            const { fetch, calls } = makeFetch([
                { status: 200, body: { albums: [] } },
                { status: 200, body: { albums: [] } },
            ]);
            const c = client(fetch);

            await c.listAlbums({ artist: '', limit: 100 });
            await c.listAlbums({ limit: 100 });

            expect(calls[0]!.url).toBe('https://h/api/v1/music/albums?limit=100');
            expect(calls[1]!.url).toBe('https://h/api/v1/music/albums?limit=100');
        });

        it('listAlbums sends no query at all when no params are given', async () => {
            // The sibling of the `listArtists` pin above. `get()` turns an EMPTY params
            // object into a bare trailing `?`, so "omit the object" and "pass {}" are
            // different URLs — the helper has to choose `undefined`, and this is the
            // only caller shape (no limit, no offset, no artist) that reaches it.
            const { fetch, calls } = makeFetch([{ status: 200, body: { albums: [] } }]);

            await client(fetch).listAlbums();

            expect(calls[0]!.url).toBe('https://h/api/v1/music/albums');
            expect(calls[0]!.url, 'not even an empty query string').not.toContain('?');
        });

        it('listAlbums degrades a malformed payload to an empty page', async () => {
            // The docblock promises this in those words. The degraded shape has to be a
            // whole PAGE (total/limit/offset present), not just an empty array, or a
            // pager reading `total` off it renders against `undefined`.
            const { fetch } = makeFetch([
                { status: 200, body: { albums: 'nope', total: 'nope', artist: { nope: true } } },
            ]);

            const page = await client(fetch).listAlbums({ offset: 0 });

            expect(page.albums).toEqual([]);
            expect(page.total).toBe(0);
            expect(page.limit).toBe(MUSIC_PAGE_SIZE);
            expect(page.offset).toBe(0);
            expect(page.artist, 'a non-string artist echo is not an artist').toBeNull();
        });

        it('listAlbums reports a null artist echo when the server did not filter', async () => {
            const { fetch } = makeFetch([{ status: 200, body: { albums: [], total: 5091 } }]);

            const page = await client(fetch).listAlbums({ limit: 100, offset: 0 });

            expect(page.artist).toBeNull();
            expect(page.total).toBe(5091);
        });

        it('normalizes an album row: tracks_truncated flags a partial embedded list', async () => {
            const { fetch } = makeFetch([
                {
                    status: 200,
                    body: {
                        albums: [
                            {
                                name: 'Long One',
                                artist: 'A',
                                year: 1999,
                                track_count: 125,
                                tracks_truncated: true,
                                tracks: [{ id: 't1', name: 'One', duration_secs: 10, track_number: 1 }],
                            },
                            {
                                name: 'Short One',
                                artist: 'A',
                                year: 2001,
                                track_count: 1,
                                tracks: [{ id: 't2', name: 'Two', duration_secs: 20, track_number: 1 }],
                            },
                        ],
                    },
                },
            ]);

            const page = await client(fetch).listAlbums({ artist: 'A' });

            expect(page.albums[0]!.tracksTruncated).toBe(true);
            // `totalTracks` stays the TRUE count even though one track is embedded.
            expect(page.albums[0]!.totalTracks).toBe(125);
            expect(page.albums[0]!.tracks).toHaveLength(1);
            expect(page.albums[1]!.tracksTruncated).toBe(false);
        });

        it('getAlbum appends ?artist= to disambiguate a shared album title', async () => {
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        album: {
                            name: 'Greatest Hits',
                            artist: 'Queen',
                            track_count: 17,
                            tracks: [{ id: 't1', name: 'Bohemian Rhapsody', duration_secs: 355 }],
                        },
                    },
                },
            ]);

            const album = await client(fetch).getAlbum('Greatest Hits', 'Queen');

            expect(calls[0]!.url).toBe(
                'https://h/api/v1/music/album?name=Greatest%20Hits&artist=Queen',
            );
            expect(album.artist).toBe('Queen');
            expect(album.tracks).toHaveLength(1);
        });

        it('getAlbum omits the artist query when no artist is given', async () => {
            const { fetch, calls } = makeFetch([{ status: 200, body: { album: { name: 'X' } } }]);

            await client(fetch).getAlbum('X');

            expect(calls[0]!.url).toBe('https://h/api/v1/music/album?name=X');
        });

        it('listTracks sends limit + offset and returns the whole-library total', async () => {
            const { fetch, calls } = makeFetch([
                {
                    status: 200,
                    body: {
                        tracks: [{ id: 'u1', name: 'Track', duration_secs: 30, track_number: 1, stream_url: '/s' }],
                        total: 29245,
                        limit: 100,
                        offset: 100,
                    },
                },
            ]);

            const page = await client(fetch).listTracks({ limit: 100, offset: 100 });

            expect(calls[0]!.url).toBe('https://h/api/v1/music/tracks?limit=100&offset=100');
            expect(page.tracks[0]!.streamUrl).toBe('/s');
            expect(page.total).toBe(29245);
            expect(page.offset).toBe(100);
        });

        it('listTracks sends no query at all when no params are given', async () => {
            const { fetch, calls } = makeFetch([{ status: 200, body: { tracks: [] } }]);

            await client(fetch).listTracks();

            expect(calls[0]!.url).toBe('https://h/api/v1/music/tracks');
            expect(calls[0]!.url, 'not even an empty query string').not.toContain('?');
        });

        it('listTracks degrades a malformed payload to an empty page', async () => {
            const { fetch } = makeFetch([
                { status: 200, body: { tracks: { 0: 'not-an-array' }, total: null } },
            ]);

            const page = await client(fetch).listTracks({ limit: 100, offset: 200 });

            expect(page.tracks).toEqual([]);
            // `total` degrades to the row count, and the REQUESTED paging echoes back —
            // so a pager fed this page hides itself rather than rendering NaN pages.
            expect(page.total).toBe(0);
            expect(page.limit).toBe(100);
            expect(page.offset).toBe(200);
        });
    });
});

describe('ApiClient avatar + me error shapes', () => {
    function makeClient(fetchImpl: typeof fetch): ApiClient {
        return new ApiClient({
            baseUrl: 'https://h',
            tokenStore: new MemoryTokenStore({ access: 't' }),
            fetchImpl,
        });
    }

    // Regression [audit #12]: uploadAvatar/deleteAvatar used to throw a raw
    // Error("HTTP n"), so useAuthStore.parseErrorCode saw null and a 401 there
    // never triggered the refresh/logout path. Both must now throw ApiError
    // carrying the parsed status + body.
    it('uploadAvatar throws ApiError (not raw Error) with status and body', async () => {
        const { fetch } = makeFetch([{ status: 400, body: { code: 'avatar.too_large', message: 'nope' } }]);
        const client = makeClient(fetch);
        const err = await client.uploadAvatar(new File(['x'], 'a.png')).catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 400, message: 'nope' });
        expect((err.body as Record<string, unknown>).code).toBe('avatar.too_large');
    });

    it('deleteAvatar throws ApiError (not raw Error) with status and body', async () => {
        const { fetch } = makeFetch([{ status: 401, body: { code: 'auth.unauthenticated', message: 'expired' } }]);
        const client = makeClient(fetch);
        const err = await client.deleteAvatar().catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 401 });
        expect((err.body as Record<string, unknown>).code).toBe('auth.unauthenticated');
    });

    // Regression [audit #16]: a hub-relay proxy can answer 200 `{}` with no
    // `user`; the old spread threw `TypeError: Cannot read 'is_admin' of
    // undefined`. getCurrentUser must fail loud with a typed ApiError instead.
    it('getCurrentUser throws ApiError on a 200 missing the user object', async () => {
        const { fetch } = makeFetch([{ status: 200, body: {} }]);
        const client = makeClient(fetch);
        const err = await client.getCurrentUser().catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).not.toBeInstanceOf(TypeError);
        expect(err.message).toMatch(/missing user/);
    });

    it('getCurrentUser still normalizes is_admin on a well-formed reply', async () => {
        const { fetch } = makeFetch([{ status: 200, body: { user: { id: 1, username: 'u', is_admin: 1 } } }]);
        const client = makeClient(fetch);
        const user = await client.getCurrentUser();
        expect(user).toMatchObject({ username: 'u', is_admin: true });
    });
});

// 2026-10-02 contract fix: the server's playlist-create handler
// (CollectionController::create) requires `library_id` and never reads
// `media_id`; the old {name, media_id?} body 400ed for every role. These pins
// hold the wire shape to {name, library_id} (deep-equal — a re-added
// media_id fails), unwrap the {collection} 201 envelope, and fail loud on a
// malformed 200 the way getCurrentUser does.
describe('ApiClient playlist create (server-contract shape)', () => {
    function makeClient(fetchImpl: typeof fetch): ApiClient {
        return new ApiClient({
            baseUrl: 'https://h',
            tokenStore: new MemoryTokenStore({ access: 't' }),
            fetchImpl,
        });
    }

    it('createPlaylist POSTs /api/v1/playlists with EXACTLY {name, library_id}', async () => {
        const { fetch, calls } = makeFetch([
            { status: 201, body: { collection: { id: 'c-9', name: 'Faves', library_id: 'lib-1' } } },
        ]);
        const client = makeClient(fetch);
        await client.createPlaylist('Faves', 'lib-1');
        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe('https://h/api/v1/playlists');
        // Deep-equal pin: no media_id (or any other key) may ride in the body.
        expect(JSON.parse(String(calls[0]!.init!.body))).toEqual({ name: 'Faves', library_id: 'lib-1' });
    });

    it('createPlaylist unwraps the {collection} envelope to {id, name}', async () => {
        const { fetch } = makeFetch([
            {
                status: 201,
                body: {
                    collection: {
                        id: 'c-9',
                        name: 'Faves',
                        library_id: 'lib-1',
                        is_smart: false,
                        created_at: '2026-10-02T00:00:00Z',
                    },
                },
            },
        ]);
        const client = makeClient(fetch);
        const created = await client.createPlaylist('Faves', 'lib-1');
        expect(created).toEqual({ id: 'c-9', name: 'Faves' });
    });

    it('createPlaylist falls back to the requested name when the reply omits it', async () => {
        const { fetch } = makeFetch([{ status: 201, body: { collection: { id: 'c-9' } } }]);
        const client = makeClient(fetch);
        const created = await client.createPlaylist('Faves', 'lib-1');
        expect(created).toEqual({ id: 'c-9', name: 'Faves' });
    });

    it('createPlaylist throws ApiError on a 200 missing the collection object', async () => {
        const { fetch } = makeFetch([{ status: 200, body: {} }]);
        const client = makeClient(fetch);
        const err = await client.createPlaylist('Faves', 'lib-1').catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).not.toBeInstanceOf(TypeError);
        expect(err.message).toMatch(/missing collection/);
    });

    it('createPlaylist throws ApiError when the collection carries no usable id', async () => {
        const { fetch } = makeFetch([{ status: 201, body: { collection: { name: 'Faves' } } }]);
        const client = makeClient(fetch);
        const err = await client.createPlaylist('Faves', 'lib-1').catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err.message).toMatch(/no usable id/);
    });

    it('addToPlaylist POSTs the collection-items route with both ids', async () => {
        const { fetch, calls } = makeFetch([{ status: 200, body: { message: 'Item added to collection' } }]);
        const client = makeClient(fetch);
        await client.addToPlaylist('c-9', 'm-1');
        expect(calls[0]!.url).toBe('https://h/api/v1/collections/c-9/items/m-1');
    });
});

describe('dead token refresh clears the session (M-UI-26)', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('a server-rejected refresh clears BOTH stored tokens', async () => {
        const tokens = new MemoryTokenStore({ access: 'A', refresh: 'R' });
        const { fetch } = makeFetch([{ status: 401, body: { message: 'nope' } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
        await expect(client.refreshToken()).resolves.toBe(false);
        expect(tokens.getAccessToken()).toBeNull();
        expect(tokens.getRefreshToken()).toBeNull();
    });

    it('a refresh-token-less access token is a dead end and gets cleared', async () => {
        const tokens = new MemoryTokenStore({ access: 'A' });
        const { fetch } = makeFetch([]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
        await expect(client.refreshToken()).resolves.toBe(false);
        expect(tokens.getAccessToken()).toBeNull();
    });

    it('a network-level refresh failure KEEPS the tokens (unknown is not rejected)', async () => {
        const tokens = new MemoryTokenStore({ access: 'A', refresh: 'R' });
        const throwing = vi.fn(() => Promise.reject(new TypeError('offline'))) as unknown as typeof fetch;
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: throwing });
        await expect(client.refreshToken()).resolves.toBe(false);
        expect(tokens.getAccessToken()).toBe('A');
        expect(tokens.getRefreshToken()).toBe('R');
    });

    it('a determinative failure dispatches phlix:auth-expired exactly once per refresh', async () => {
        const tokens = new MemoryTokenStore({ access: 'A', refresh: 'R' });
        const { fetch } = makeFetch([{ status: 401, body: { message: 'nope' } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
        const seen: number[] = [];
        const onExpire = (): void => void seen.push(1);
        window.addEventListener('phlix:auth-expired', onExpire);
        try {
            await client.refreshToken();
            // A second direct call after the store emptied: the absent-token arm
            // is also determinative — the event fires again from THAT call, not
            // as a replay of the first (single-flight memo already settled).
            await client.refreshToken();
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpire);
        }
        expect(seen).toEqual([1, 1]);
    });

    it('a successful refresh neither clears tokens nor fires the event', async () => {
        const tokens = new MemoryTokenStore({ access: 'A', refresh: 'R' });
        const { fetch } = makeFetch([{ status: 200, body: { access_token: 'A2' } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
        let fired = 0;
        const onExpire = (): void => {
            fired += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpire);
        try {
            await expect(client.refreshToken()).resolves.toBe(true);
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpire);
        }
        expect(fired).toBe(0);
        expect(tokens.getAccessToken()).toBe('A2');
    });
});

/**
 * S-ui-shell-14 (phlix-ui-shell-033 + phlix-ui-shell-041) — the `getApi`
 * configuration factory, the honest `@deprecated` marking of the module-level
 * `api` singleton, and the cleaned searchByMarker jsdoc.
 *
 * RED-FIRST at anchor df487b22: getApi does not exist yet, the singleton's
 * declaration carries no docblock at all, and the stray `</a>` / literal
 * `$around` jsdoc fragments (each occurring exactly once in the module) are
 * still present.
 */
describe('getApi factory + deprecated api singleton (S-ui-shell-14)', () => {
    // Resolved through the namespace import so the suite loads while the
    // export is absent — each pin below then fails on its own.
    const getApi = (clientModule as unknown as {
        getApi?: (config?: ApiClientOptions) => ApiClient;
    }).getApi;

    it('getApi returns a working ApiClient honouring its config', async () => {
        expect(typeof getApi).toBe('function');
        const tokens = new MemoryTokenStore({ access: 'factory-tok' });
        const { fetch, calls } = makeFetch([{ status: 200, body: { ok: true } }]);
        const client = getApi!({
            baseUrl: 'https://factory.example',
            tokenStore: tokens,
            fetchImpl: fetch,
        });
        expect(client).toBeInstanceOf(ApiClient);

        await client.get('/api/v1/libraries');

        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe('https://factory.example/api/v1/libraries');
        const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
        expect(headers['Authorization']).toBe('Bearer factory-tok');
    });

    it('two getApi calls yield independent clients (no shared state)', async () => {
        expect(typeof getApi).toBe('function');
        const one = getApi!({
            baseUrl: 'https://one.example',
            tokenStore: new MemoryTokenStore(),
            fetchImpl: makeFetch([{ status: 200, body: {} }]).fetch,
        });
        const two = getApi!({
            baseUrl: 'https://two.example',
            tokenStore: new MemoryTokenStore(),
            fetchImpl: makeFetch([{ status: 200, body: {} }]).fetch,
        });
        expect(one).not.toBe(two);

        // Re-pointing one instance must not leak into the other or into the
        // module singleton: per-instance baseUrl is the whole point of the
        // factory seam.
        const probeA = makeFetch([{ status: 200, body: {} }]);
        const probeB = makeFetch([{ status: 200, body: {} }]);
        const a = getApi!({ baseUrl: 'https://a.example', tokenStore: new MemoryTokenStore(), fetchImpl: probeA.fetch });
        const b = getApi!({ baseUrl: 'https://b.example', tokenStore: new MemoryTokenStore(), fetchImpl: probeB.fetch });
        a.setBaseUrl('https://a-moved.example');
        await a.get('/api/v1/libraries');
        await b.get('/api/v1/libraries');
        expect(probeA.calls[0]!.url).toBe('https://a-moved.example/api/v1/libraries');
        expect(probeB.calls[0]!.url).toBe('https://b.example/api/v1/libraries');
    });

    it('api singleton export survives, its docblock carries @deprecated pointing at getApi', () => {
        const source = readFileSync(
            join(dirname(fileURLToPath(import.meta.url)), 'client.ts'),
            'utf8',
        );
        // The export itself stays (API compatibility, zero runtime change)…
        expect(source).toMatch(/export const api = new ApiClient\(\);/);
        // …the factory is a real declared export, not just prose…
        expect(source).toMatch(/export function getApi\(/);
        // …and the docblock attached directly above the singleton carries
        // @deprecated and names getApi as the replacement.
        expect(source).toMatch(
            /\/\*\*[^]*?@deprecated[^]*?getApi[^]*?\*\/\s*export const api = new ApiClient\(\);/,
        );
    });

    it('searchByMarker jsdoc renders clean — no stray </a>, no literal $around', () => {
        const source = readFileSync(
            join(dirname(fileURLToPath(import.meta.url)), 'client.ts'),
            'utf8',
        );
        // Both fragments existed exactly once in the module (shell-041), so a
        // file-wide absence is the precise post-state.
        expect(source).not.toMatch(/<\/a>/);
        expect(source).not.toMatch(/\$around/);
    });
});

describe('getTrailers (S-ui-once-17 / phlix-ui-once-021)', () => {
    it('GETs the trailers endpoint and returns the normalized envelope', async () => {
        const tokens = new MemoryTokenStore({ access: 't' });
        const { fetch, calls } = makeFetch([
            {
                status: 200,
                body: {
                    trailers: [
                        {
                            id: 't1',
                            media_item_id: 'm1',
                            title: 'Official Trailer',
                            source: 'tmdb',
                            url: 'https://youtube.com/watch?v=abc',
                            duration: 122,
                            quality: 1080,
                            is_local: false,
                            file_path: '',
                        },
                    ],
                    count: 1,
                },
            },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const res = await client.getTrailers('m1');

        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe('https://h/api/v1/media/m1/trailers');
        expect(calls[0]!.init!.method).toBe('GET');
        expect(res.count).toBe(1);
        expect(res.trailers).toHaveLength(1);
        expect(res.trailers[0]).toEqual({
            id: 't1',
            media_item_id: 'm1',
            title: 'Official Trailer',
            source: 'tmdb',
            url: 'https://youtube.com/watch?v=abc',
            duration: 122,
            quality: 1080,
            is_local: false,
            file_path: '',
        });
    });

    it('url-encodes the id', async () => {
        const tokens = new MemoryTokenStore({ access: 't' });
        const { fetch, calls } = makeFetch([{ status: 200, body: { trailers: [], count: 0 } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        await client.getTrailers('a/b');

        expect(calls[0]!.url).toBe('https://h/api/v1/media/a%2Fb/trailers');
    });

    it('defends malformed payloads (non-array trailers -> [], count falls back to row count, rows coerce)', async () => {
        const tokens = new MemoryTokenStore({ access: 't' });
        const { fetch } = makeFetch([
            { status: 200, body: { trailers: 'nope', count: 'wrong' } },
            {
                status: 200,
                body: {
                    // Partial/foreign row shapes coerce to the wire contract:
                    // missing strings -> '', non-finite numbers -> 0, is_local
                    // is TRUE only when strictly true (server casts bool),
                    // fractional duration truncates, and a missing source
                    // coerces to 'local' (S-shell-020 — the declared union).
                    trailers: [{ id: 5, url: 'file:///media/x.mp4', duration: 9.7, is_local: 1 }, null],
                },
            },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const bad = await client.getTrailers('m1');
        expect(bad.trailers).toEqual([]);
        expect(bad.count).toBe(0);

        const rows = await client.getTrailers('m2');
        expect(rows.count).toBe(2);
        expect(rows.trailers[0]).toEqual({
            id: '',
            media_item_id: '',
            title: '',
            source: 'local',
            url: 'file:///media/x.mp4',
            duration: 9,
            quality: 0,
            is_local: false,
            file_path: '',
        });
        expect(rows.trailers[1]!.url).toBe('');
    });

    it('normalizes TrailerEntry.source to the declared union (S-shell-020)', async () => {
        const tokens = new MemoryTokenStore({ access: 't' });
        // Junk sources — anything but the exact wire value 'tmdb' — coerce to
        // 'local', and 'tmdb' survives. The public type is
        // TrailerEntry['source'] === 'local' | 'tmdb', so no row may come back
        // carrying an undeclared string.
        const { fetch } = makeFetch([
            {
                status: 200,
                body: {
                    trailers: [
                        { id: 'j1', source: 'vimeo' },
                        { id: 'j2', source: '' },
                        { id: 'j3', source: 'TMDB' },
                        { id: 'j4', source: 42 },
                        { id: 'j5', source: null },
                        { id: 'j6', source: 'tmdb' },
                        { id: 'j7', source: 'local' },
                    ],
                    count: 7,
                },
            },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const res = await client.getTrailers('m1');

        expect(res.trailers.map((r) => r.source)).toEqual([
            'local', 'local', 'local', 'local', 'local', 'tmdb', 'local',
        ]);
        // Compile-time pin: the field is the union, not string.
        const src: 'local' | 'tmdb' = res.trailers[0]!.source;
        expect(src).toBe('local');
    });

    it('throws ApiError on the server 400 missing-id envelope', async () => {
        const tokens = new MemoryTokenStore({ access: 't' });
        const { fetch } = makeFetch([{ status: 400, body: { error: 'Media item ID is required' } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const err = await client.getTrailers('').catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 400 });
    });

    it('throws ApiError on the server 500 resolver-failure envelope', async () => {
        const tokens = new MemoryTokenStore({ access: 't' });
        const { fetch } = makeFetch([{ status: 500, body: { error: 'Trailer resolution failed' } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const err = await client.getTrailers('m1').catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 500 });
    });

    it('wraps transport failure as NetworkError (caller degrades gracefully)', async () => {
        const failing = (() => Promise.reject(new TypeError('Failed to fetch'))) as unknown as typeof fetch;
        const tokens = new MemoryTokenStore({ access: 't' });
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: failing });

        const err = await client.getTrailers('m1').catch((e) => e);
        expect(err).toBeInstanceOf(NetworkError);
    });
});

// ── S-ui-once-25 (phlix-ui-once-035) ──────────────────────────────────────────
// The multipart upload + avatar DELETE must ride the SAME 401→single-flight
// refresh→retry-once arm request() uses. At parent 53728ce0 they called
// doFetch raw with a one-shot bearer header: an expired access token failed
// both verbs with a bare 401, no refresh fired, and cookie-custody hosts never
// reached performCookieRefresh. Every pin below is red-first at the parent.
const SAME_ORIGIN_UO25 = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

describe('ApiClient avatar verbs 401→refresh→retry (phlix-ui-once-035)', () => {
    function avatarFormData(): FormData {
        const formData = new FormData();
        formData.append('avatar', new File(['hello'], 'test.png', { type: 'image/png' }));
        formData.append('caption', 'keep-me');
        return formData;
    }

    function formEntries(body: FormData): string[] {
        const parts: string[] = [];
        body.forEach((value, key) => {
            parts.push(`${key}=${value instanceof File ? `${value.name}:${value.type}` : String(value)}`);
        });
        return parts.sort();
    }

    it('postFormData: expired token → one bearer refresh → retry succeeds with the rotated bearer', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
        const formData = avatarFormData();
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'expired', code: 'auth.unauthenticated' } },
            { status: 200, body: { access_token: 'new', refresh_token: 'r-2' } },
            { status: 200, body: { avatar_url: 'https://cdn.example.com/a.png' } },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const result = (await client.postFormData('/api/v1/users/me/avatar', formData)) as { avatar_url: string };
        expect(result.avatar_url).toBe('https://cdn.example.com/a.png');

        expect(calls).toHaveLength(3);
        expect(calls[0]!.url).toBe('https://h/api/v1/users/me/avatar');
        expect(calls[1]!.url).toBe('https://h/api/v1/auth/refresh');
        expect(calls[1]!.init!.body).toBe(JSON.stringify({ refresh_token: 'r-1' }));
        expect(tokens.getAccessToken()).toBe('new');
        const retryHeaders = (calls[2]!.init!.headers ?? {}) as Record<string, string>;
        expect(retryHeaders['Authorization']).toBe('Bearer new');
        // The multipart law survives the retry: Content-Type is never hand-set.
        expect(retryHeaders['Content-Type']).toBeUndefined();
    });

    it('postFormData retry legality: the SAME FormData re-serializes intact across both calls (not a one-shot stream)', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
        const formData = avatarFormData();
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'expired' } },
            { status: 200, body: { access_token: 'new' } },
            { status: 200, body: { avatar_url: 'x' } },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        await client.postFormData('/api/v1/users/me/avatar', formData);

        const firstBody = calls[0]!.init!.body as unknown;
        const retryBody = calls[2]!.init!.body as unknown;
        expect(firstBody).toBe(formData);
        expect(retryBody).toBe(formData);
        expect(formEntries(retryBody as FormData)).toEqual(formEntries(formData));
        const sentFile = (retryBody as FormData).get('avatar');
        expect(sentFile).toBeInstanceOf(File);
        expect(await (sentFile as File).text()).toBe('hello');
    });

    it('deleteAvatar: expired token → one bearer refresh → DELETE retried exactly once', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'expired' } },
            { status: 200, body: { access_token: 'new', refresh_token: 'r-2' } },
            { status: 200, body: {} },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        await client.deleteAvatar();

        expect(calls).toHaveLength(3);
        expect(calls[2]!.url).toBe('https://h/api/v1/users/me/avatar');
        expect(calls[2]!.init!.method).toBe('DELETE');
        const retryHeaders = (calls[2]!.init!.headers ?? {}) as Record<string, string>;
        expect(retryHeaders['Authorization']).toBe('Bearer new');
    });

    it('retry-once pin: a second 401 surfaces the shared ApiError — no second refresh, no third verb', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
        const formData = avatarFormData();
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'expired' } },
            { status: 200, body: { access_token: 'new' } },
            { status: 401, body: { error: 'still expired', code: 'auth.unauthenticated' } },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const err = await client.postFormData('/api/v1/users/me/avatar', formData).catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 401 });
        expect(calls.filter((c) => c.url.endsWith('/api/v1/users/me/avatar'))).toHaveLength(2);
        expect(calls.filter((c) => c.url.endsWith('/api/v1/auth/refresh'))).toHaveLength(1);
    });

    it('refresh-fails pin: the original-context 401 error surfaces and the verb is NOT retried', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
        const { fetch, calls } = makeFetch([
            { status: 401, body: { code: 'auth.unauthenticated', message: 'expired' } },
            { status: 401, body: { error: 'bad refresh' } },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

        const err = await client.deleteAvatar().catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect((err.body as Record<string, unknown>).code).toBe('auth.unauthenticated');
        expect(calls).toHaveLength(2);
    });

    it('single-flight parity: concurrent upload + delete racing the same 401 share ONE refresh POST', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'ref-0' });
        const seen = new Set<string>();
        let refreshCalls = 0;
        let issued = 0;
        const fetchImpl = async (url: string, init?: RequestInit): Promise<Response> => {
            await Promise.resolve();
            const respond = (status: number, body: unknown): Response =>
                ({
                    ok: status >= 200 && status < 300,
                    status,
                    headers: new Headers({ 'content-type': 'application/json' }),
                    json: () => Promise.resolve(body),
                    text: () => Promise.resolve(JSON.stringify(body)),
                }) as unknown as Response;

            if (url.endsWith('/api/v1/auth/refresh')) {
                refreshCalls += 1;
                issued += 1;
                return respond(200, { access_token: `acc-${issued}`, refresh_token: `ref-${issued}` });
            }
            const auth = ((init?.headers ?? {}) as Record<string, string>)['Authorization'];
            if (!seen.has(url)) {
                seen.add(url);
                return respond(401, { error: 'expired' });
            }
            return respond(200, { ok: true, sentAuth: auth, avatar_url: 'a' });
        };
        const client = new ApiClient({
            baseUrl: 'https://h',
            tokenStore: tokens,
            fetchImpl: fetchImpl as unknown as typeof fetch,
        });

        const upload = client.uploadAvatar(new File(['hello'], 'test.png', { type: 'image/png' }));
        const deleted = client.deleteAvatar();

        await expect(upload).resolves.toMatchObject({ avatar_url: 'a', sentAuth: 'Bearer acc-1' });
        await expect(deleted).resolves.toBeUndefined();
        expect(refreshCalls).toBe(1);
    });

    it('custody parity: cookie custody routes the refresh leg through performCookieRefresh (bodyless {} POST, no bearer)', async () => {
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'expired' } },
            { status: 200, body: {} },
            { status: 200, body: {} },
        ]);
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new CookieTokenStore(),
            fetchImpl: fetch,
        });

        await client.deleteAvatar();

        expect(calls).toHaveLength(3);
        expect(calls[1]!.url).toBe(`${SAME_ORIGIN_UO25}/api/v1/auth/refresh`);
        // The cookie-leg signature: '{}' — never the bearer leg's {refresh_token} body.
        expect(calls[1]!.init!.body).toBe('{}');
        const refreshHeaders = (calls[1]!.init!.headers ?? {}) as Record<string, string>;
        expect(refreshHeaders['Authorization']).toBeUndefined();
    });
});

// S-ui-shell-12 (phlix-ui-shell-011/012): the upload/delete legs share ONE
// response guard with every JSON verb, and the same timeout discipline.
// Observations pinned here (the plan's acceptance list):
//  - an HTML-502 upload surfaces ApiError (not SyntaxError);
//  - a hung upload aborts on timeout and the caller's uploading flag is released;
//  - a JSON-advertised garbage body throws ApiError carrying the status.
describe('ApiClient upload/delete guard parity (S-ui-shell-12)', () => {
    function makeClient(fetchImpl: typeof fetch, timeoutMs?: number): ApiClient {
        return new ApiClient({
            baseUrl: 'https://h',
            tokenStore: new MemoryTokenStore({ access: 't' }),
            fetchImpl,
            timeoutMs,
        });
    }

    /**
     * A Response double whose `json()` rejects the way a real one does when the
     * body bytes are not parseable — the `makeFetch` helper can never produce
     * this shape (its json() always resolves), so the garbage-advertised pins
     * below carry their own stub.
     */
    function unparseableJsonResponse(status: number, contentType: string, body: string): Response {
        return {
            ok: status >= 200 && status < 300,
            status,
            headers: new Headers({ 'content-type': contentType }),
            json: () => Promise.reject(new SyntaxError("Unexpected token '<', \"<html>…\" is not valid JSON")),
            text: () => Promise.resolve(body),
        } as unknown as Response;
    }

    function fetchReturning(response: Response): typeof fetch {
        return (async () => response) as unknown as typeof fetch;
    }

    it('JSON-advertised garbage on a 200 upload surfaces ApiError with status 200 (not raw SyntaxError)', async () => {
        // A hub-relay/proxy quirk can deliver an error page UNDER a 200 with the
        // JSON label still on it; the old `response.json()` escape hatch threw
        // the raw SyntaxError out of postFormData.
        const client = makeClient(fetchReturning(unparseableJsonResponse(200, 'application/json', '<html>oops</html>')));
        const err = await client.postFormData('/api/v1/users/me/avatar', new FormData()).catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).not.toBeInstanceOf(SyntaxError);
        expect(err).toMatchObject({ status: 200 });
    });

    it('JSON-advertised garbage on a delete surfaces ApiError carrying the status', async () => {
        const client = makeClient(fetchReturning(unparseableJsonResponse(500, 'application/json', '<html>boom</html>')));
        const err = await client.deleteAvatar().catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).not.toBeInstanceOf(SyntaxError);
        expect(err).toMatchObject({ status: 500 });
    });

    it('HTML-502 upload surfaces the shared ApiError with status (error leg of the same guard)', async () => {
        const { fetch } = makeFetch([{ status: 502, body: '<html>502 Bad Gateway</html>', json: false }]);
        const client = makeClient(fetch);
        const err = await client.postFormData('/api/v1/users/me/avatar', new FormData()).catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).not.toBeInstanceOf(SyntaxError);
        expect(err).toMatchObject({ status: 502 });
    });

    it('guard parity: the JSON path reads garbage-advertised 200 through the SAME shared handleResponse', async () => {
        // The plan says the upload/delete legs REUSE the common guard — so the
        // request() verb and postFormData must convict the identical body shape
        // with the identical typed outcome.
        const response = unparseableJsonResponse(200, 'application/json', '<html>oops</html>');
        const jsonErr = (await makeClient(fetchReturning(response)).get('/api/v1/x').catch((e) => e)) as ApiError;
        const uploadErr = (await makeClient(fetchReturning(response))
            .postFormData('/api/v1/users/me/avatar', new FormData())
            .catch((e) => e)) as ApiError;
        expect(jsonErr).toBeInstanceOf(ApiError);
        expect(uploadErr).toBeInstanceOf(ApiError);
        expect(uploadErr.constructor).toBe(jsonErr.constructor);
        expect(uploadErr).toMatchObject({ status: jsonErr.status, message: jsonErr.message });
    });

    it('hung upload aborts on timeout with TimeoutError and releases the caller uploading flag', async () => {
        vi.useFakeTimers();
        try {
            let sawSignal: AbortSignal | null = null;
            const hangingFetch = ((_url: string, init?: RequestInit): Promise<Response> =>
                new Promise<Response>((_resolve, reject) => {
                    sawSignal = init?.signal ?? null;
                    init?.signal?.addEventListener('abort', () =>
                        reject(new DOMException('Aborted', 'AbortError')),
                    );
                })) as unknown as typeof fetch;
            const client = makeClient(hangingFetch, 50);

            // Mirrors the ProfileImageSettings/uploading-flag consumer shape:
            // the flag lives until the promise SETLESSES. A client that never
            // times out parks it forever — this pin convicts that.
            let uploading = false;
            uploading = true;
            const attempt = client
                .uploadAvatar(new File(['x'], 'a.png'))
                .catch((e) => {
                    expect(e).toBeInstanceOf(TimeoutError);
                })
                .finally(() => {
                    uploading = false;
                });

            await vi.advanceTimersByTimeAsync(49);
            expect(uploading).toBe(true); // still hung at 49ms — no premature abort
            await vi.advanceTimersByTimeAsync(1);
            await attempt;

            expect(uploading).toBe(false);
            // The timeout must CANCEL the in-flight upload, not just abandon it.
            expect(sawSignal).not.toBeNull();
            expect(sawSignal!.aborted).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });

    it('hung delete aborts on timeout with TimeoutError too (shared arm covers both verbs)', async () => {
        vi.useFakeTimers();
        try {
            const hangingFetch = ((_url: string, init?: RequestInit): Promise<Response> =>
                new Promise<Response>((_resolve, reject) => {
                    init?.signal?.addEventListener('abort', () =>
                        reject(new DOMException('Aborted', 'AbortError')),
                    );
                })) as unknown as typeof fetch;
            const client = makeClient(hangingFetch, 50);
            const expectation = expect(client.deleteAvatar()).rejects.toBeInstanceOf(TimeoutError);
            await vi.advanceTimersByTimeAsync(50);
            await expectation;
        } finally {
            vi.useRealTimers();
        }
    });

    it('a settling upload is NOT aborted by the timer (deadline is cleared on success)', async () => {
        vi.useFakeTimers();
        try {
            const client = makeClient(
                makeFetch([{ status: 200, body: { avatar_url: '/a.png' } }]).fetch,
                50,
            );
            const result = await client.uploadAvatar(new File(['x'], 'a.png'));
            expect(result).toMatchObject({ avatar_url: '/a.png' });
            await vi.advanceTimersByTimeAsync(100); // past the deadline — settled request stays settled
        } finally {
            vi.useRealTimers();
        }
    });
});

// ── S-ui-shell-13 (phlix-ui-shell-034 / 035 / 040) ───────────────────────────
// The 401→refresh→retry ladder under per-leg discipline:
//  034 — each leg of the ladder gets its OWN deadline; a slow refresh must
//        not eat the retry leg's budget (pre-fix the single shared timer made
//        a healthy retry abort instantly and the caller saw a TimeoutError
//        for a FAST endpoint);
//  035 — a transient refresh failure (429/5xx) keeps the session: the hub
//        sneezing is not a verdict, the tokens survive and no
//        phlix:auth-expired fires (fetchUser doctrine, mirrored on the
//        refresh leg);
//  040 — an anonymous 401 (no session artifact at all) skips the ceremony:
//        no refresh POST that is certain to fail, no spurious expiry event
//        for a visitor who never had a session — the original ApiError just
//        throws.
// Every conviction below is red-first at c3e81f58-era client.ts.
describe('ApiClient 401-refresh ladder per-leg discipline (S-ui-shell-13)', () => {
    function respond(status: number, body: unknown): Response {
        return {
            ok: status >= 200 && status < 300,
            status,
            headers: new Headers({ 'content-type': 'application/json' }),
            json: () => Promise.resolve(body),
            text: () => Promise.resolve(JSON.stringify(body)),
        } as unknown as Response;
    }

    function abortableDelay(ms: number, signal: AbortSignal | null | undefined, value: Response): Promise<Response> {
        return new Promise<Response>((resolve, reject) => {
            const timer = setTimeout(() => resolve(value), ms);
            signal?.addEventListener('abort', () => {
                clearTimeout(timer);
                reject(new DOMException('Aborted', 'AbortError'));
            });
        });
    }

    it('034 a 90ms refresh inside a 100ms budget still leaves the retry leg its full window', async () => {
        vi.useFakeTimers();
        try {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r' });
            const calls: { url: string; init: RequestInit }[] = [];
            let protectedHits = 0;
            const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
                calls.push({ url, init: init ?? {} });
                if (url.endsWith('/api/v1/auth/refresh')) {
                    // The refresh spends 90 of the 100ms per-leg deadline.
                    return abortableDelay(90, init?.signal, respond(200, { access_token: 'new' }));
                }
                protectedHits += 1;
                if (protectedHits === 1) {
                    return Promise.resolve(respond(401, { error: 'expired' }));
                }
                // The retry itself takes 50ms (global t=140). Under the single
                // shared timer the outer deadline fired at t=100, aborted the
                // in-flight retry and the caller saw TimeoutError — the 034
                // ambiguity this commit removes.
                return abortableDelay(50, init?.signal, respond(200, { ok: true }));
            }) as unknown as typeof fetch;
            const client = new ApiClient({
                baseUrl: 'https://h',
                tokenStore: tokens,
                fetchImpl,
                timeoutMs: 100,
            });

            const pending = client.get<{ ok: boolean }>('/api/v1/media');
            await vi.advanceTimersByTimeAsync(200);

            await expect(pending).resolves.toEqual({ ok: true });
            expect(calls.map((c) => c.url)).toEqual([
                'https://h/api/v1/media',
                'https://h/api/v1/auth/refresh',
                'https://h/api/v1/media',
            ]);
            const retryHeaders = (calls[2]!.init.headers ?? {}) as Record<string, string>;
            expect(retryHeaders['Authorization']).toBe('Bearer new');
        } finally {
            vi.useRealTimers();
        }
    });

    it('035 a 5xx refresh failure KEEPS the session: no expiry, no event, caller faces the original 401', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r' });
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'expired' } },
            { status: 503, body: { error: 'maintenance' } },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
        let expiredEvents = 0;
        const onExpire = (): void => {
            expiredEvents += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpire);
        try {
            await expect(client.get('/api/v1/media')).rejects.toMatchObject({ status: 401 });
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpire);
        }
        expect(calls).toHaveLength(2);
        expect(tokens.getAccessToken()).toBe('old');
        expect(tokens.getRefreshToken()).toBe('r');
        expect(expiredEvents).toBe(0);
    });

    it('035 a 429 on the refresh leg is rate-limit, not session death (same keep-session law)', async () => {
        const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r' });
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'expired' } },
            { status: 429, body: { error: 'slow down' } },
        ]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
        let expiredEvents = 0;
        const onExpire = (): void => {
            expiredEvents += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpire);
        try {
            await expect(client.get('/api/v1/media')).rejects.toMatchObject({ status: 401 });
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpire);
        }
        expect(calls).toHaveLength(2);
        expect(tokens.getAccessToken()).toBe('old');
        expect(tokens.getRefreshToken()).toBe('r');
        expect(expiredEvents).toBe(0);
    });

    it('040 an anonymous bearer 401 skips the ceremony: no event, no clear, original 401 thrown', async () => {
        // Zero artifacts in the store. Pre-fix the no-refresh-token arm of
        // performBearerRefresh still ran (via refreshToken) and its
        // expireSession() dispatched phlix:auth-expired for a visitor who
        // never had a session. The request()-level guard now short-circuits
        // the whole ladder; direct refreshToken() semantics are unchanged
        // (M-UI-26 pins below stay green).
        const tokens = new MemoryTokenStore();
        const { fetch, calls } = makeFetch([{ status: 401, body: { error: 'nope' } }]);
        const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
        let expiredEvents = 0;
        const onExpire = (): void => {
            expiredEvents += 1;
        };
        window.addEventListener('phlix:auth-expired', onExpire);
        try {
            await expect(client.get('/api/v1/media')).rejects.toMatchObject({ status: 401 });
        } finally {
            window.removeEventListener('phlix:auth-expired', onExpire);
        }
        expect(calls).toHaveLength(1);
        expect(expiredEvents).toBe(0);
        expect(tokens.getAccessToken()).toBeNull();
    });
});

/* ---------------------------------------------------------------------------
 * S-ui-shell-39 (phlix-ui-shell-036) — the module-global reset seam. A second
 * `createPhlixApp` scope in the same page used to inherit the first scope's
 * boot-time bindings: the configured (and memoised fallback) token store, the
 * device/default header bag, and the cookie-boot probe memo. The seam drops
 * all four; the CONTROL leg below pins the leak mechanics it cures so the
 * ISOLATION leg proves the seam's work rather than suite ordering.
 * ------------------------------------------------------------------------- */
describe('S-ui-shell-39 __resetForTesting seam', () => {
    afterEach(() => __resetForTesting());

    it('drops the boot-registered token-store binding', () => {
        const storeA = new MemoryTokenStore({ access: 'tok-A' });
        setDefaultTokenStore(storeA);
        expect(defaultTokenStore()).toBe(storeA);
        __resetForTesting();
        expect(defaultTokenStore()).not.toBe(storeA);
    });

    it('drops the memoised built-in fallback (re-resolved after the seam)', () => {
        const first = defaultTokenStore();
        expect(defaultTokenStore()).toBe(first); // the memo stands pre-seam
        __resetForTesting();
        expect(defaultTokenStore()).not.toBe(first);
    });

    it('drops the device/default header bag wholesale', () => {
        setDefaultApiHeaders({ 'X-Phlix-Device-ID': 'scope-A' });
        expect(getDefaultApiHeaders()).toEqual({ 'X-Phlix-Device-ID': 'scope-A' });
        __resetForTesting();
        expect(getDefaultApiHeaders()).toEqual({});
    });

    it('re-arms the cookie-boot probe memo (the next scope asks again)', async () => {
        __resetForTesting(); // pristine start regardless of suite order
        const { fetch, calls } = makeFetch([
            { status: 401, body: { error: 'no session' } },
            { status: 401, body: { error: 'still none' } },
        ]);
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new CookieTokenStore(),
            fetchImpl: fetch,
        });
        await expect(client.probeCookieSession()).resolves.toBe('none');
        expect(calls).toHaveLength(1);
        // Second call rides the module memo — the designed ONE probe per boot:
        await expect(client.probeCookieSession()).resolves.toBe('none');
        expect(calls).toHaveLength(1);
        __resetForTesting();
        // New scope: the verdict is re-earned, never inherited.
        await expect(client.probeCookieSession()).resolves.toBe('none');
        expect(calls).toHaveLength(2);
    });

    it('CONTROL: a scope-B-less client still rides scope A bindings (the pin-cured leak shape)', async () => {
        const storeA = new MemoryTokenStore({ access: 'tok-A' });
        setDefaultTokenStore(storeA);
        setDefaultApiHeaders({ 'X-Phlix-Device-ID': 'dev-A', 'X-Phlix-Device-Type': 'windows' });
        const { fetch, calls } = makeFetch([{ status: 200, body: { ok: true } }]);
        const client = new ApiClient({ baseUrl: 'https://h', fetchImpl: fetch });
        await client.get('/api/v1/libraries');
        const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
        expect(headers['Authorization']).toBe('Bearer tok-A');
        expect(headers['X-Phlix-Device-ID']).toBe('dev-A');
    });

    it('ISOLATION: two sequential scopes with the seam between bind only their own', async () => {
        // Scope A boots the way createPhlixApp boots (unconditional setters).
        setDefaultTokenStore(new MemoryTokenStore({ access: 'tok-A' }));
        setDefaultApiHeaders({ 'X-Phlix-Device-ID': 'dev-A', 'X-Phlix-Device-Type': 'windows' });
        __resetForTesting();
        // Scope B registers its own store and boots WITHOUT device headers.
        setDefaultTokenStore(new MemoryTokenStore({ access: 'tok-B' }));
        setDefaultApiHeaders({});
        const { fetch, calls } = makeFetch([{ status: 200, body: { ok: true } }]);
        const client = new ApiClient({ baseUrl: 'https://h', fetchImpl: fetch });
        await client.get('/api/v1/libraries');
        const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
        expect(headers['Authorization']).toBe('Bearer tok-B');
        expect(headers['X-Phlix-Device-ID']).toBeUndefined();
        expect(headers['X-Phlix-Device-Type']).toBeUndefined();
    });
});

/* ---------------------------------------------------------------------------
 * S-shell-011 (finding ui-shell-011) — the cookie-custody logout leg must not
 * fail SILENTLY. A rejected postLogoutClear means the server never learned
 * about the logout, so the HttpOnly session may outlive the local teardown
 * (phantom sign-out, resurrection on the next boot's probe). The shipped
 * posture: the leg stays best-effort — logout still resolves and the redirect
 * still lands — but the failure is voiced through ONE console.error, per the
 * package-wide fail-loud law (syncplay.ts S-ui-once-44, hubRelay.ts
 * config-degrade). The stale 'swallows every failure mode' docblock is pinned
 * corrected by the source arm below.
 * ------------------------------------------------------------------------- */
describe('S-shell-011 logout surfaces postLogoutClear failure', () => {
    it('a rejecting logout POST is announced on console.error, not swallowed', async () => {
        const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const fetchImpl = vi.fn().mockRejectedValue(new TypeError('offline')) as unknown as typeof fetch;
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new CookieTokenStore(),
            fetchImpl,
        });

        try {
            await expect(client.logout(false)).resolves.toBeUndefined();
            expect(fetchImpl).toHaveBeenCalledTimes(1);
            expect(errSpy).toHaveBeenCalledTimes(1);
            const [voice, cause] = errSpy.mock.calls[0]!;
            expect(voice).toContain('logout');
            // The announcement names the exact risk the finding describes.
            expect(voice).toContain('may still be active');
            expect(cause).toBeInstanceOf(TypeError);
        } finally {
            errSpy.mockRestore();
        }
    });

    it('the announcement never strands the user: local teardown AND redirect still land', async () => {
        const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const locationObj = { href: '' };
        const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue(locationObj as Location);
        const fetchImpl = vi.fn().mockRejectedValue(new TypeError('offline')) as unknown as typeof fetch;
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new CookieTokenStore(),
            fetchImpl,
            loginPath: '/app/login',
        });

        try {
            await expect(client.logout()).resolves.toBeUndefined();
            // Surfaced…
            expect(errSpy).toHaveBeenCalledTimes(1);
            // …and the L2/L3 navigation posture is untouched: the redirect
            // fired after the settled leg, exactly as on the success path.
            expect(locationObj.href).toBe('/app/login');
        } finally {
            locationSpy.mockRestore();
            errSpy.mockRestore();
        }
    });

    it('a successful logout leg stays silent — the voice is the failure arm only', async () => {
        const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const { fetch, calls } = makeFetch([{ status: 200, body: { ok: true } }]);
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new CookieTokenStore(),
            fetchImpl: fetch,
        });

        try {
            await expect(client.logout(false)).resolves.toBeUndefined();
            expect(calls).toHaveLength(1);
            expect(errSpy).not.toHaveBeenCalled();
        } finally {
            errSpy.mockRestore();
        }
    });

    it('bearer custody pays one keepalive leg and zero announcements (S-once-002 re-pin)', async () => {
        // Pre-fix this pinned ZERO legs — the premise ui-once-002 convicted.
        // The bearer arm now fires the best-effort teardown POST, and the
        // success path still stays silent: the voice is the failure arm only.
        const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const { fetch, calls } = makeFetch([{ status: 200, body: { ok: true } }]);
        const tokens = new MemoryTokenStore({ access: 'a', refresh: 'r' });
        const client = new ApiClient({ baseUrl: SAME_ORIGIN_UO25, tokenStore: tokens, fetchImpl: fetch });

        try {
            await expect(client.logout(false)).resolves.toBeUndefined();
            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe(`${SAME_ORIGIN_UO25}/api/v1/auth/logout`);
            expect(calls[0]!.init.method).toBe('POST');
            expect((calls[0]!.init as RequestInit & { keepalive?: boolean }).keepalive).toBe(true);
            expect(tokens.getAccessToken()).toBeNull();
            expect(errSpy).not.toHaveBeenCalled();
        } finally {
            errSpy.mockRestore();
        }
    });

    it('the client.ts docblock no longer claims the swallow, and the catch really voices', () => {
        const source = readFileSync(
            join(dirname(fileURLToPath(import.meta.url)), 'client.ts'),
            'utf8',
        );
        // The stale self-conviction is gone…
        expect(source).not.toContain('swallows every failure mode');
        // …and postLogoutClear's catch arm carries the console.error.
        expect(source).toMatch(
            /private async postLogoutClear\(\)[^]*?catch \(err\)[^]*?console\.error\([^]*?\n\s*\} finally/,
        );
    });
});

/* ---------------------------------------------------------------------------
 * S-once-002 (finding ui-once-002) — a bearer boot must ASK the server to end
 * the session. `POST /api/v1/auth/logout` performs the real teardown for any
 * attached identity (JWT revocation watermark + endAllUserSessions' device
 * rows), so the pre-fix bearer arm — local teardown only, docclaiming "nothing
 * to revoke server-side" — left both live and a "logged out" boot kept
 * authenticating same-origin fetches. The cure's shape: exactly ONE leg,
 * `keepalive: true` so it survives the synchronous redirect that follows,
 * never awaited (the pinned timing is untouched), and fired regardless of
 * whether a token is still in hand.
 * ------------------------------------------------------------------------- */
describe('S-once-002 bearer logout fires the server teardown leg', () => {
    it('a bearer boot with a live token fires ONE keepalive POST carrying that token', async () => {
        const calls: Array<{ url: string; init: RequestInit }> = [];
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) } as unknown as Response);
        }) as unknown as typeof fetch;
        const tokens = new MemoryTokenStore({ access: 'live-token', refresh: 'r' });
        const client = new ApiClient({ baseUrl: SAME_ORIGIN_UO25, tokenStore: tokens, fetchImpl });

        await client.logout(false);

        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe(`${SAME_ORIGIN_UO25}/api/v1/auth/logout`);
        const init = calls[0]!.init as RequestInit & { keepalive?: boolean };
        expect(init.method).toBe('POST');
        expect(init.keepalive).toBe(true);
        // The credential is the token captured BEFORE the store clear — read
        // after `tokens.clear()` it would be null and the leg would revoke
        // nobody.
        expect((init.headers as Record<string, string>)['Authorization']).toBe('Bearer live-token');
        expect(init.body).toBeUndefined();
        // No signal: an abort timer that outlived the navigation could kill
        // the very leg it cannot wait for.
        expect(init.signal).toBeUndefined();
        expect(tokens.getAccessToken()).toBeNull();
    });

    it('a bearer boot with NO token still fires the leg — the ask is custody-wide, not token-gated', async () => {
        // The finding's worst case is the cookieMode pair minted alongside the
        // JSON login response: a boot holding no readable bearer must still
        // tell the server, whose authenticator falls back to `phlix_session`.
        const calls: Array<{ url: string; init: RequestInit }> = [];
        const fetchImpl = ((url: string, init?: RequestInit): Promise<Response> => {
            calls.push({ url, init: init ?? {} });
            return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) } as unknown as Response);
        }) as unknown as typeof fetch;
        const client = new ApiClient({ baseUrl: SAME_ORIGIN_UO25, tokenStore: new MemoryTokenStore(), fetchImpl });

        await client.logout(false);

        expect(calls).toHaveLength(1);
        expect(calls[0]!.url).toBe(`${SAME_ORIGIN_UO25}/api/v1/auth/logout`);
        const init = calls[0]!.init as RequestInit & { keepalive?: boolean };
        expect(init.keepalive).toBe(true);
        expect((init.headers as Record<string, string>)['Authorization']).toBeUndefined();
        expect(init.credentials).toBe('same-origin');
    });

    it('the leg is never awaited: the redirect fires synchronously while it is still in flight', async () => {
        // The pre-CP-016 timing law client.test.ts pins must survive the cure.
        // If the bearer arm awaited, this test's `href` read would still be
        // empty at the moment of the assert.
        const locationObj = { href: '' };
        const locationSpy = vi.spyOn(window, 'location', 'get').mockReturnValue(locationObj as Location);
        let settle!: () => void;
        const gate = new Promise<void>((resolve) => {
            settle = resolve;
        });
        const calls: Array<{ url: string }> = [];
        const fetchImpl = ((url: string): Promise<Response> => {
            calls.push({ url });
            return gate.then(() => ({ ok: true, status: 200, json: () => Promise.resolve({}) }) as unknown as Response);
        }) as unknown as typeof fetch;
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new MemoryTokenStore({ access: 'a' }),
            fetchImpl,
            loginPath: '/app/login',
        });

        try {
            await client.logout();
            expect(calls).toHaveLength(1);
            expect(locationObj.href).toBe('/app/login');
            settle();
        } finally {
            locationSpy.mockRestore();
        }
    });

    it('a rejecting teardown leg is announced once and never reaches the caller', async () => {
        const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const fetchImpl = vi.fn().mockRejectedValue(new TypeError('offline')) as unknown as typeof fetch;
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new MemoryTokenStore({ access: 'a' }),
            fetchImpl,
        });

        try {
            await expect(client.logout(false)).resolves.toBeUndefined();
            // The leg is fire-and-forget, so the rejection lands on a later
            // microtask than logout() itself resolves on.
            await Promise.resolve();
            await Promise.resolve();
            expect(errSpy).toHaveBeenCalledTimes(1);
            const [voice, cause] = errSpy.mock.calls[0]!;
            expect(voice).toContain('logout');
            expect(voice).toContain('did not land');
            expect(cause).toBeInstanceOf(TypeError);
        } finally {
            errSpy.mockRestore();
        }
    });

    it('a fetch seam that throws SYNCHRONOUSLY cannot break the caller teardown', async () => {
        // Contract law: this leg is best-effort by shape, so even a transport
        // that explodes before returning a promise must leave logout()
        // resolved.
        const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const fetchImpl = (() => {
            throw new TypeError('dead transport');
        }) as unknown as typeof fetch;
        const client = new ApiClient({
            baseUrl: SAME_ORIGIN_UO25,
            tokenStore: new MemoryTokenStore({ access: 'a' }),
            fetchImpl,
        });

        try {
            await expect(client.logout(false)).resolves.toBeUndefined();
        } finally {
            errSpy.mockRestore();
        }
    });

    it('the client.ts docblock no longer claims there is nothing to revoke server-side', () => {
        const source = readFileSync(
            join(dirname(fileURLToPath(import.meta.url)), 'client.ts'),
            'utf8',
        );
        // The false premise is gone from the prose…
        expect(source).not.toContain('nothing to revoke server-side beyond what the');
        // …and the bearer arm really issues the keepalive leg.
        expect(source).toMatch(
            /private fireBearerLogoutLeg\([^)]*\)[^]*?keepalive: true[^]*?console\.error\(/,
        );
    });
});

// ── S-shell-033 (phlix-ui__shell::S-shell-033) ────────────────────────────────
// getCurrentUser, uploadAvatar and searchByMarker were the last three seams that
// shipped their declared return type by BLIND CAST — `user as AuthUser`,
// `as Promise<{ avatar_url: string }>` and a contextual type argument on a bare
// `return this.get(...)`. Every other boundary in the file narrows through the
// shared validators (musicStr / musicNum / normalizeBool + an Array.isArray
// envelope gate) and fails loud on a malformed 200. These pins close the gap:
// a malformed shape must be REJECTED by the validators, never cast into the
// declared type — and the comment-stripped source scans below convict the
// byte-identical inline re-implementation of any validator (shell-017 law: a
// behavior-identical refactor is invisible to purely behavioral tests).
describe('normalize seams use the shared validators (phlix-ui__shell::S-shell-033)', () => {
    function makeClient(fetchImpl: typeof fetch): ApiClient {
        return new ApiClient({
            baseUrl: 'https://h',
            tokenStore: new MemoryTokenStore({ access: 't' }),
            fetchImpl,
        });
    }

    // ── getCurrentUser ────────────────────────────────────────────────────────

    it('getCurrentUser rejects a non-stringifiable user.id instead of casting it through', async () => {
        // The blind-cast era shipped `{ id: { evil: true } }` as `AuthUser.id: string`
        // straight into useAuthStore's user ref. The validator convicts it.
        const { fetch } = makeFetch([{ status: 200, body: { user: { id: { evil: true } } } }]);
        const err = await makeClient(fetch).getCurrentUser().catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 200, message: /user\.id is not a string/ });
    });

    it('getCurrentUser drops an object-shaped username instead of casting it as string', async () => {
        // Old spread `...(user as AuthUser)` kept the object under a `string`
        // declaration; musicStr narrows it away to undefined.
        const { fetch } = makeFetch([
            { status: 200, body: { user: { id: 'me', username: { deep: 'no' }, is_admin: 1 } } },
        ]);
        const user = await makeClient(fetch).getCurrentUser();
        expect(user.username).toBeUndefined();
        expect(user.is_admin).toBe(true);
    });

    it('getCurrentUser normalizes through the shared validators (number id stringifies, number email stringifies)', async () => {
        // musicStr's documented semantics: numbers stringify, junk narrows away.
        // Pinning the NORMALIZE (not just the reject) — "normalize like the rest
        // of the file" is the acceptance.
        const { fetch } = makeFetch([
            {
                status: 200,
                body: { user: { id: 7, email: 42, username: 'u', avatar_url: null, is_admin: 'true' } },
            },
        ]);
        const user = await makeClient(fetch).getCurrentUser();
        expect(user).toMatchObject({
            id: '7',
            email: '42',
            username: 'u',
            avatar_url: null,
            is_admin: true,
        });
    });

    it('getCurrentUser still passes unknown fields through (the index signature is the contract)', async () => {
        const { fetch } = makeFetch([
            { status: 200, body: { user: { id: 'me', preferred_lang: 'fr' } } },
        ]);
        const user = await makeClient(fetch).getCurrentUser();
        expect(user['preferred_lang']).toBe('fr');
    });

    // ── uploadAvatar ──────────────────────────────────────────────────────────

    it('uploadAvatar rejects a 200 without avatar_url instead of resolving a cast undefined', async () => {
        // The old body was `return this.postFormData(...) as Promise<{avatar_url}>`:
        // a relay-answered `{}` resolved with `result.avatar_url === undefined`
        // typed as string, and useAuthStore wrote that undefined into the user.
        const { fetch } = makeFetch([{ status: 200, body: {} }]);
        const err = await makeClient(fetch)
            .uploadAvatar(new File(['x'], 'a.png'))
            .catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 200, message: /missing avatar_url/ });
    });

    it('uploadAvatar rejects an object-shaped avatar_url (validator, not cast)', async () => {
        const { fetch } = makeFetch([
            { status: 200, body: { avatar_url: { href: 'https://evil' } } },
        ]);
        const err = await makeClient(fetch)
            .uploadAvatar(new File(['x'], 'a.png'))
            .catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 200, message: /missing avatar_url/ });
    });

    it('uploadAvatar normalizes a numeric avatar_url through musicStr and keeps extra fields', async () => {
        const { fetch } = makeFetch([
            { status: 200, body: { avatar_url: 99, size_bytes: 1234 } },
        ]);
        const result = await makeClient(fetch).uploadAvatar(new File(['x'], 'a.png'));
        expect(result).toMatchObject({ avatar_url: '99', size_bytes: 1234 });
    });

    // ── searchByMarker ────────────────────────────────────────────────────────

    it('searchByMarker rejects a 200 with a non-array items instead of typing junk as MediaItem[]', async () => {
        // The bare `return this.get(...)` let `{ items: 'nope' }` through as
        // `MediaItem[]`; the Array.isArray gate (the file's listPosters/
        // getTrailers idiom, here fail-loud) convicts it.
        const { fetch } = makeFetch([
            { status: 200, body: { items: 'nope', marker_type: 'intro', around: 5, position: 1 } },
        ]);
        const err = await makeClient(fetch).searchByMarker('intro', 1000).catch((e) => e);
        expect(err).toBeInstanceOf(ApiError);
        expect(err).toMatchObject({ status: 200, message: /Malformed \/media\/search\/by-marker/ });
    });

    it('searchByMarker rejects an object-shaped marker_type and a non-numeric around', async () => {
        for (const body of [
            { items: [], marker_type: { deep: 'intro' }, around: 5, position: 1 },
            { items: [], marker_type: 'intro', around: 'soon', position: 1 },
            { items: [], marker_type: 'intro', around: 5 },
        ]) {
            const { fetch } = makeFetch([{ status: 200, body }]);
            const err = await makeClient(fetch).searchByMarker('intro', 1000).catch((e) => e);
            expect(err).toBeInstanceOf(ApiError);
            expect(err).toMatchObject({ status: 200, message: /Malformed \/media\/search\/by-marker/ });
        }
    });

    it('searchByMarker normalizes the well-formed envelope and numeric-string page fields', async () => {
        const { fetch, calls } = makeFetch([
            { status: 200, body: { items: [{ id: 'm1' }], marker_type: 'intro', around: '30', position: 1000 } },
        ]);
        const res = await makeClient(fetch).searchByMarker('intro', 1000, 30, 20);
        expect(res).toEqual({ items: [{ id: 'm1' }], marker_type: 'intro', around: 30, position: 1000 });
        // The query legs are unchanged by the normalize (route contract).
        expect(calls[0]!.url).toContain('/api/v1/media/search/by-marker?type=intro');
        expect(calls[0]!.url).toContain('position=1000');
    });

    // ── source-form pins (shell-017 law: comment-stripped, name the SHARED validators) ──

    // Comments MUST be stripped before these assertions (proven S-shell-017):
    // a prose mention of the validators above the line would otherwise satisfy
    // the scan while the guard itself sits replaced by a byte-identical inline
    // duplicate.
    const stripped = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), 'client.ts'),
        'utf8',
    )
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/[^\n]*/g, '');

    function methodBody(startMarker: string, endMarker: string): string {
        const start = stripped.indexOf(startMarker);
        expect(start).toBeGreaterThan(-1);
        const end = stripped.indexOf(endMarker, start);
        expect(end).toBeGreaterThan(start);
        return stripped.slice(start, end);
    }

    it('getCurrentUser narrows through musicStr/normalizeBool — no blind AuthUser cast, no inline duplicate', () => {
        const code = methodBody('async getCurrentUser(', 'async searchByMarker(');
        // The declared fields go through the SHARED validators by name…
        expect(code).toContain('musicStr(');
        expect(code).toContain('normalizeBool(');
        // …the blind cast is gone…
        expect(code).not.toContain('as AuthUser');
        // …and the byte-identical inline re-implementations convict: a local
        // `typeof … === 'string' ? … : null` or a duplicated truthiness table
        // passes every behavioral pin above while drifting the moment the
        // shared validator's semantics move.
        expect(code).not.toMatch(/typeof fields\[[^\]]+\] === 'string'/);
        expect(code).not.toMatch(/=== true \|\| .*=== 1 \|\|/);
    });

    it('uploadAvatar narrows avatar_url through musicStr — no blind Promise cast', () => {
        const code = methodBody('async uploadAvatar(', 'async deleteAvatar(');
        expect(code).toContain('musicStr(');
        expect(code).not.toContain('as Promise<');
        expect(code).not.toMatch(/typeof fields\['avatar_url'\] === 'string'/);
    });

    it('searchByMarker gates items with Array.isArray and page fields with musicStr/musicNum — no blind return-cast', () => {
        const code = methodBody('async searchByMarker(', 'async getTrickplay(');
        expect(code).toContain('Array.isArray(');
        expect(code).toContain('musicStr(');
        expect(code).toContain('musicNum(');
        // The old shape was one bare `return this.get('/api/v1/media/search/
        // by-marker', params, signal);` — the declared type was the cast.
        expect(code).not.toMatch(/return this\.get\('\/api\/v1\/media\/search\/by-marker'/);
        expect(code).not.toMatch(/typeof fields\['marker_type'\] === 'string'/);
    });
});
