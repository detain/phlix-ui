/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, expect, it } from 'vitest';
import { ApiClient, ApiError } from '../../api/client';
// S-ui-once-25: separate declaration (additive-only law) — cookie custody twin.
import { CookieTokenStore } from '../../api/tokenStore';
import { MemoryTokenStore, makeFetch } from '../../api/test/memoryTokenStore';

describe('avatar upload/delete (step 12.6)', () => {
    describe('ApiClient.postFormData', () => {
        it('sends FormData as body (not JSON stringified)', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { avatar_url: 'https://cdn.example.com/avatar.jpg' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const formData = new FormData();
            formData.append('avatar', new File(['hello'], 'test.png', { type: 'image/png' }));

            await client.postFormData('/api/v1/users/me/avatar', formData);

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/users/me/avatar');
            expect(calls[0]!.init!.method).toBe('POST');
            // Body must be the FormData instance itself, NOT JSON.stringify of it
            expect(calls[0]!.init!.body).toBe(formData);
        });

        it('does NOT set Content-Type header when body is FormData (browser sets multipart/form-data with boundary)', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { avatar_url: 'https://cdn.example.com/avatar.jpg' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const formData = new FormData();
            formData.append('avatar', new File(['hello'], 'test.png', { type: 'image/png' }));

            await client.postFormData('/api/v1/users/me/avatar', formData);

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            // Content-Type must NOT be set — browser auto-sets multipart/form-data with boundary
            expect(headers['Content-Type']).toBeUndefined();
            // But Authorization should still be present
            expect(headers['Authorization']).toBe('Bearer tok-123');
        });

        it('throws ApiError on non-2xx response (audit #12: shared shape, server message)', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch } = makeFetch([{ status: 500, body: { error: 'Server error' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const formData = new FormData();
            formData.append('avatar', new File(['hello'], 'test.png', { type: 'image/png' }));

            const err = await client.postFormData('/api/v1/users/me/avatar', formData).catch((e) => e);
            expect(err).toBeInstanceOf(ApiError);
            expect(err).toMatchObject({ status: 500, message: 'Server error' });
        });
    });

    describe('ApiClient.uploadAvatar', () => {
        it('POSTs to /api/v1/users/me/avatar with FormData containing avatar key', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { avatar_url: 'https://cdn.example.com/avatar.jpg' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const file = new File(['hello'], 'profile.png', { type: 'image/png' });
            const result = await client.uploadAvatar(file);

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/users/me/avatar');
            expect(calls[0]!.init!.method).toBe('POST');
            // Verify the body is FormData
            expect(calls[0]!.init!.body).toBeInstanceOf(FormData);
            const sentFormData = calls[0]!.init!.body as FormData;
            expect(sentFormData.get('avatar')).toBe(file);
            expect(result.avatar_url).toBe('https://cdn.example.com/avatar.jpg');
        });

        it('does NOT set Content-Type header (browser must set multipart/form-data with boundary)', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { avatar_url: 'https://cdn.example.com/avatar.jpg' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const file = new File(['hello'], 'profile.png', { type: 'image/png' });
            await client.uploadAvatar(file);

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(headers['Content-Type']).toBeUndefined();
        });

        it('attaches the bearer token', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-abc' });
            const { fetch, calls } = makeFetch([{ status: 200, body: { avatar_url: 'https://cdn.example.com/avatar.jpg' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const file = new File(['hello'], 'profile.png', { type: 'image/png' });
            await client.uploadAvatar(file);

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(headers['Authorization']).toBe('Bearer tok-abc');
        });

        it('throws ApiError with the server message when server returns non-2xx (audit #12)', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch } = makeFetch([{ status: 422, body: { error: 'Invalid image format' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const file = new File(['hello'], 'bad.exe', { type: 'application/octet-stream' });
            const err = await client.uploadAvatar(file).catch((e) => e);
            expect(err).toBeInstanceOf(ApiError);
            expect(err).toMatchObject({ status: 422, message: 'Invalid image format' });
        });
    });

    describe('ApiClient.deleteAvatar', () => {
        it('DELETEs to /api/v1/users/me/avatar', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.deleteAvatar();

            expect(calls).toHaveLength(1);
            expect(calls[0]!.url).toBe('https://h/api/v1/users/me/avatar');
            expect(calls[0]!.init!.method).toBe('DELETE');
            expect(calls[0]!.init!.body).toBeUndefined();
        });

        it('attaches the bearer token', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-abc' });
            const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.deleteAvatar();

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(headers['Authorization']).toBe('Bearer tok-abc');
        });

        it('throws ApiError when server returns non-2xx (audit #12: 401 now parseable by the store)', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch } = makeFetch([{ status: 401, body: { error: 'Unauthorized', code: 'auth.unauthenticated' } }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            const err = await client.deleteAvatar().catch((e) => e);
            expect(err).toBeInstanceOf(ApiError);
            expect(err).toMatchObject({ status: 401 });
        });

        it('does NOT send Content-Type: application/json', async () => {
            const tokens = new MemoryTokenStore({ access: 'tok-123' });
            const { fetch, calls } = makeFetch([{ status: 200, body: {} }]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });

            await client.deleteAvatar();

            const headers = (calls[0]!.init!.headers ?? {}) as Record<string, string>;
            expect(headers['Content-Type']).toBeUndefined();
        });
    });

    // S-ui-once-25 (phlix-ui-once-035): both verbs must ride the shared
    // 401→refresh→retry-once arm. Red-first at parent 53728ce0 (raw-401 fail,
    // zero refresh calls).
    describe('expired-token recovery (S-ui-once-25)', () => {
        const SAME_ORIGIN_UO25 = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

        it('uploadAvatar: 401 → one bearer refresh → retry succeeds with rotated bearer, FormData intact', async () => {
            const tokens = new MemoryTokenStore({ access: 'old', refresh: 'r-1' });
            const { fetch, calls } = makeFetch([
                { status: 401, body: { error: 'expired' } },
                { status: 200, body: { access_token: 'new', refresh_token: 'r-2' } },
                { status: 200, body: { avatar_url: 'https://cdn.example.com/avatar.jpg' } },
            ]);
            const client = new ApiClient({ baseUrl: 'https://h', tokenStore: tokens, fetchImpl: fetch });
            const file = new File(['hello'], 'profile.png', { type: 'image/png' });

            const result = await client.uploadAvatar(file);

            expect(result.avatar_url).toBe('https://cdn.example.com/avatar.jpg');
            expect(calls).toHaveLength(3);
            const retryCall = calls[2]!;
            expect(retryCall.url).toBe('https://h/api/v1/users/me/avatar');
            const retryHeaders = (retryCall.init!.headers ?? {}) as Record<string, string>;
            expect(retryHeaders['Authorization']).toBe('Bearer new');
            // Multipart law intact on the retry: Content-Type stays hand-free.
            expect(retryHeaders['Content-Type']).toBeUndefined();
            // Rewind-idempotency: the SAME FormData object, entries and file
            // bytes fully readable after the first (consumed-looking) send.
            const retryBody = retryCall.init!.body as FormData;
            expect(retryBody.get('avatar')).toBe(file);
            expect(await (retryBody.get('avatar') as File).text()).toBe('hello');
        });

        it('deleteAvatar cookie custody: the refresh leg is the bodyless cookie POST (performCookieRefresh)', async () => {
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
            expect(calls[1]!.init!.body).toBe('{}');
            expect(calls.filter((c) => c.url.endsWith('/api/v1/users/me/avatar'))).toHaveLength(2);
        });
    });
});
