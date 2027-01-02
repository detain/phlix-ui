/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia, disposePinia } from 'pinia';
import type { InjectionKey } from 'vue';
import {
  useAuthStore,
  GUEST_AUTH,
  type AuthInjectView,
} from './useAuthStore';
import { ApiError } from '../api/errors';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { resetCookieSessionProbe, setDefaultTokenStore } from '../api/client';
import { CookieTokenStore } from '../api/tokenStore';
import { isRoute } from '../test/route-match';

/**
 * The two auth routes the store posts to / reads (`useAuthStore` → `api/client.ts`).
 *
 * S193: matched with {@link isRoute} — the pathname must END WITH the route — rather
 * than `path.includes('/api/v1/auth/login')`, which also matches
 * `/api/v1/auth/login-MUTATED`, so the stub minted tokens for a route that would 404.
 * `endsWith`, not `===`: a base legitimately prefixes the path on the hub.
 */
const LOGIN_PATH = '/api/v1/auth/login';
const AUTH_ME_PATH = '/api/v1/auth/me';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

/** Run a login and return the parsed JSON body the store POSTed to /auth/login. */
async function captureLoginBody(identifier: string, password: string): Promise<unknown> {
  let captured: unknown;
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      const path = String(url);
      if (isRoute(path, LOGIN_PATH)) {
        captured = init?.body != null ? JSON.parse(String(init.body)) : null;
        return Promise.resolve(jsonResponse({ access_token: 'AT', refresh_token: 'RT' }));
      }
      if (isRoute(path, AUTH_ME_PATH)) {
        return Promise.resolve(jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } }));
      }
      return Promise.resolve(jsonResponse({ message: 'not found' }, 404));
    }),
  );
  await useAuthStore().login(identifier, password);
  return captured;
}

let routes: Record<string, () => Response>;

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  routes = {};
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      const path = String(url);
      const match = Object.keys(routes).find((k) => path.includes(k));
      return Promise.resolve(match ? routes[match]() : jsonResponse({ message: 'not found' }, 404));
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useAuthStore', () => {
  it('starts logged out', () => {
    const s = useAuthStore();
    expect(s.isLoggedIn).toBe(false);
    expect(s.isAdmin).toBe(false);
    expect(s.user).toBeNull();
  });

  // UI-m41 (review ui__fedev): the phlix:auth-expired binding follows the LIVE
  // store — one listener per module, replaced on re-instantiation, detached on
  // scope disposal. Hosts that rebuild Pinia (profile switch, re-auth, TV
  // remount) must never accumulate closures firing through dead refs.
  it('re-instantiation over a fresh Pinia replaces the auth-expired listener', () => {
    const pinia1 = createPinia();
    setActivePinia(pinia1);
    const s1 = useAuthStore();
    s1.setTokens('TOK-ONE', 'REF-ONE');

    const pinia2 = createPinia();
    setActivePinia(pinia2);
    const s2 = useAuthStore();
    s2.setTokens('TOK-TWO', 'REF-TWO');

    window.dispatchEvent(new Event('phlix:auth-expired'));

    // The superseded store keeps its state: its closure was detached when the
    // live one registered. Before the cure BOTH fired — the accumulation this
    // pin exists to prevent.
    expect(s1.isLoggedIn).toBe(true);
    expect(s2.isLoggedIn).toBe(false);
    disposePinia(pinia1);
    disposePinia(pinia2);
  });

  it('scope disposal detaches the auth-expired listener', () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const s = useAuthStore();
    s.setTokens('TOK-D', 'REF-D');

    const spy = vi.spyOn(window, 'removeEventListener');
    disposePinia(pinia);
    expect(spy.mock.calls.some(([type]) => type === 'phlix:auth-expired')).toBe(true);
    spy.mockRestore();

    // A dispatch after disposal must not reach the orphaned store either.
    window.dispatchEvent(new Event('phlix:auth-expired'));
    expect(s.isLoggedIn).toBe(true);
  });

  it('a dispatch on the live store still clears tokens and login state', () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const s = useAuthStore();
    s.setTokens('TOK-L', 'REF-L');
    window.dispatchEvent(new Event('phlix:auth-expired'));
    expect(s.isLoggedIn).toBe(false);
    disposePinia(pinia);
  });

  it('login stores tokens, fetches the user, and flips isLoggedIn/isAdmin', async () => {
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: true } });
    const s = useAuthStore();
    const ok = await s.login('a@b.c', 'pw');
    expect(ok).toBe(true);
    expect(localStorage.getItem('access_token')).toBe('AT');
    expect(s.isLoggedIn).toBe(true);
    expect(s.user?.email).toBe('a@b.c');
    expect(s.isAdmin).toBe(true);
    expect(s.loading).toBe(false);
    expect(s.error).toBeNull();
  });

  it('login sends a plain username as `username` only (no email key)', async () => {
    const captured = await captureLoginBody('joe_user', 'pw');
    expect(captured).toEqual({ username: 'joe_user', password: 'pw' });
  });

  it('login sends an email identifier under BOTH username and email keys', async () => {
    const captured = await captureLoginBody('a@b.c', 'pw');
    expect(captured).toEqual({ username: 'a@b.c', email: 'a@b.c', password: 'pw' });
  });

  it('login failure sets error and returns false', async () => {
    routes['/api/v1/auth/login'] = () => jsonResponse({ message: 'bad creds' }, 401);
    const s = useAuthStore();
    const ok = await s.login('a@b.c', 'wrong');
    expect(ok).toBe(false);
    expect(s.error).toBeTruthy();
    expect(s.isLoggedIn).toBe(false);
  });

  it('login returns false (and stays logged out) when the password is accepted but /auth/me fails', async () => {
    // The back end accepts the credentials (tokens issued) but the follow-up
    // user fetch 404s → fetchUser clears the tokens → login must report failure,
    // not a phantom success that the form would navigate on.
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ error: 'Not Found' }, 404);
    const s = useAuthStore();
    const ok = await s.login('a@b.c', 'pw');
    expect(ok).toBe(false);
    expect(s.isLoggedIn).toBe(false);
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  it('signup stores tokens + fetches the user', async () => {
    routes['/api/v1/auth/register'] = () => jsonResponse({ access_token: 'AT2', refresh_token: 'RT2' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 2, email: 'n@b.c', is_admin: false } });
    const s = useAuthStore();
    const ok = await s.signup('n@b.c', 'nick', 'pw');
    expect(ok).toBe(true);
    expect(s.user?.email).toBe('n@b.c');
    expect(s.isAdmin).toBe(false);
  });

  it('signup failure sets error', async () => {
    routes['/api/v1/auth/register'] = () => jsonResponse({ message: 'taken' }, 409);
    const s = useAuthStore();
    expect(await s.signup('n@b.c', 'nick', 'pw')).toBe(false);
    expect(s.error).toBeTruthy();
  });

  it('logout clears tokens + user', async () => {
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    const s = useAuthStore();
    await s.login('a@b.c', 'pw');
    expect(s.isLoggedIn).toBe(true);
    s.logout();
    expect(s.isLoggedIn).toBe(false);
    expect(s.user).toBeNull();
  });

  it('fetchUser is a no-op when logged out and reports \'skipped\', never \'valid\'', async () => {
    // ui-shell-052: the no-token guard never asks the server anything, so it
    // must not return the verdict that means "server confirmed". The next test
    // pins 'valid' as reserved for a real /auth/me answer.
    const s = useAuthStore();
    expect(await s.fetchUser()).toBe('skipped');
    expect(s.user).toBeNull();
  });

  it('fetchUser reports \'valid\' only when /auth/me confirms the session (ui-shell-052)', async () => {
    localStorage.setItem('access_token', 'GOOD');
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, username: 'detain', is_admin: false } });
    const s = useAuthStore();
    expect(await s.fetchUser()).toBe('valid');
    expect(s.user?.username).toBe('detain');
  });

  it('fetchUser clears tokens when the session is invalid', async () => {
    localStorage.setItem('access_token', 'STALE');
    routes['/api/v1/auth/me'] = () => jsonResponse({ message: 'unauthorized' }, 401);
    routes['/api/v1/auth/refresh'] = () => jsonResponse({ message: 'nope' }, 401);
    const s = useAuthStore();
    expect(s.isLoggedIn).toBe(true);
    await s.fetchUser();
    expect(s.user).toBeNull();
    expect(s.isLoggedIn).toBe(false); // tokens cleared
  });

  /**
   * M4 (fedev review): a NETWORK failure (offline reload, server restart) is
   * *unknown*, not *rejected* — the same M-UI-26 law the client's refresh path
   * honors. The old code cleared the tokens on ANY throw, logging the user out
   * of a perfectly valid session because the server was briefly unreachable.
   */
  /**
   * M4 (fedev review): a NETWORK failure (offline reload, server restart) is
   * *unknown*, not *rejected* — the same M-UI-26 law the client's refresh path
   * honors. The old code cleared the tokens on ANY throw, logging the user out
   * of a perfectly valid session because the server was briefly unreachable.
   * Note the store binds `globalThis.fetch` at construction (client.ts:642),
   * so the stub flips an `online` flag rather than re-stubbing mid-test.
   */
  it('fetchUser KEEPS the tokens on a network failure and reports unreachable', async () => {
    localStorage.setItem('access_token', 'GOOD');
    localStorage.setItem('refresh_token', 'RT');
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    );
    const s = useAuthStore();
    expect(s.isLoggedIn).toBe(true);

    const outcome = await s.fetchUser();

    expect(outcome).toBe('unreachable');
    expect(s.isLoggedIn).toBe(true); // tokens survive — unknown ≠ rejected
    expect(localStorage.getItem('access_token')).toBe('GOOD');
    expect(localStorage.getItem('refresh_token')).toBe('RT');
    expect(s.error).toBeTruthy(); // a connection error is surfaced
  });

  // phlix-ui__shell::S-shell-010 (finding ui-shell-010) — the invalid arm must
  // BROADCAST what the refresh ladder broadcasts. Until now a boot-time death
  // was the store's silent half: fetchUser nulled its own refs, but the host
  // UX (PhlixApp CU-107 toast + redirect, the relay lifecycle's socket close)
  // only listens for 'phlix:auth-expired', and only expireSession ever
  // dispatched it. A 403 never enters the ladder, so the single event counted
  // here is the arm's own broadcast — red at base, where the arm dispatched
  // nothing. The clear itself stays (login-404 law).
  it('fetchUser\'s invalid verdict broadcasts phlix:auth-expired exactly once', async () => {
    let expiredEvents = 0;
    const onExpired = (): void => {
      expiredEvents += 1;
    };
    window.addEventListener('phlix:auth-expired', onExpired);
    try {
      localStorage.setItem('access_token', 'STALE');
      localStorage.setItem('refresh_token', 'RT');
      routes['/api/v1/auth/me'] = () => jsonResponse({ message: 'no' }, 403);
      const s = useAuthStore();
      expect(await s.fetchUser()).toBe('invalid');
      expect(expiredEvents).toBe(1); // red at base: zero broadcasts
      expect(s.isLoggedIn).toBe(false); // the live listener mirrored the death
      expect(s.user).toBeNull();
      expect(localStorage.getItem('access_token')).toBeNull(); // persisted pair cleared
    } finally {
      window.removeEventListener('phlix:auth-expired', onExpired);
    }
  });

  // S-shell-010, the de-dupe half: a 401 that RAN the refresh ladder has
  // already broadcast through expireSession — the ladder's dispatch nulls the
  // witness via the store's live listener before this catch runs, so the
  // arm's `accessToken !== null` guard skips its own. One death, one
  // announcement, whether the ladder announced it or the arm did.
  it('a 401 whose ladder already broadcast is not re-broadcast by the arm', async () => {
    let expiredEvents = 0;
    const onExpired = (): void => {
      expiredEvents += 1;
    };
    window.addEventListener('phlix:auth-expired', onExpired);
    try {
      localStorage.setItem('access_token', 'STALE');
      localStorage.setItem('refresh_token', 'RT');
      routes['/api/v1/auth/me'] = () => jsonResponse({ message: 'unauthorized' }, 401);
      routes['/api/v1/auth/refresh'] = () => jsonResponse({ message: 'nope' }, 401);
      const s = useAuthStore();
      expect(await s.fetchUser()).toBe('invalid');
      expect(expiredEvents).toBe(1); // the ladder's expireSession — the arm adds none
      expect(s.isLoggedIn).toBe(false);
      expect(localStorage.getItem('access_token')).toBeNull();
    } finally {
      window.removeEventListener('phlix:auth-expired', onExpired);
    }
  });

  // S-shell-010, the status-aware half: phlix-ui-shell-035 law applied to the
  // boot arm. The client's refresh ladder already spares the pair from a
  // 429/5xx answer ("the hub sneezing says nothing about the pair") — but
  // fetchUser's blanket `instanceof ApiError ⇒ clear` undid that one level up:
  // a 502 from a restarting server cost a valid session its tokens at boot,
  // exactly the loss the ladder had just prevented. The transient answer is
  // 'unreachable', not 'invalid': tokens kept, no broadcast, the server's own
  // text surfaced, and the next protected navigation re-validates (pinned below).
  it.each([429, 502, 503])('fetchUser KEEPS the tokens on a %i ApiError and reports unreachable', async (status) => {
    let expiredEvents = 0;
    const onExpired = (): void => {
      expiredEvents += 1;
    };
    window.addEventListener('phlix:auth-expired', onExpired);
    try {
      localStorage.setItem('access_token', 'GOOD');
      localStorage.setItem('refresh_token', 'RT');
      routes['/api/v1/auth/me'] = () => jsonResponse({ error: 'upstream trouble' }, status);
      const s = useAuthStore();
      expect(await s.fetchUser()).toBe('unreachable'); // red at base: 'invalid'
      expect(s.isLoggedIn).toBe(true); // the pair the ladder kept, keeps
      expect(localStorage.getItem('access_token')).toBe('GOOD');
      expect(localStorage.getItem('refresh_token')).toBe('RT');
      expect(s.error).toBe('upstream trouble'); // the answer is surfaced
      expect(expiredEvents).toBe(0); // a sneeze is not a death to announce
    } finally {
      window.removeEventListener('phlix:auth-expired', onExpired);
    }
  });

  it('init() retries validation after a transient ApiError boot (memo dropped)', async () => {
    // The 'unreachable' verdict the transient arm now returns is what keeps
    // the boot retryable: `initialized` stays false and the next protected
    // navigation re-validates — the same shape as the network-failure pin
    // below. Red at base: the 503 settled 'invalid', cleared the pair and
    // LATCHED the memo, so the retry never happened and the user was logged
    // out of a live session by a server hiccup.
    localStorage.setItem('access_token', 'GOOD');
    let outage = true;
    routes['/api/v1/auth/me'] = () =>
      outage
        ? jsonResponse({ error: 'upstream down' }, 503)
        : jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    const s = useAuthStore();
    await s.init();
    expect(s.isLoggedIn).toBe(true); // tokens survive the outage
    expect(s.user).toBeNull(); // but nothing was validated yet

    outage = false;
    await s.init();
    expect(s.user?.email).toBe('a@b.c');
  });

  it('init() retries validation after an unreachable boot (memo dropped)', async () => {
    localStorage.setItem('access_token', 'GOOD');
    let online = false;
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (!online) return Promise.reject(new TypeError('Failed to fetch'));
        return Promise.resolve(
          String(url).includes(AUTH_ME_PATH)
            ? jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } })
            : jsonResponse({ message: 'not found' }, 404),
        );
      }),
    );
    const s = useAuthStore();
    await s.init();
    // Not "initialized": the next protected navigation must re-validate.
    expect(s.isLoggedIn).toBe(true);
    expect(s.user).toBeNull();

    // Server comes back — the same store instance now validates for real.
    online = true;
    await s.init();
    expect(s.user?.email).toBe('a@b.c');
  });
});

// W4 review fix (HIGH): login/signup/fetchUser must carry the `errorCode` ref
// through the SAME clear-attempt-start / parse-on-catch idiom the avatar actions
// use, so the wire's stable code reaches the catalog (LoginForm's code-first
// lookup) and no stale code survives into a later attempt. These go through real
// rejected-ApiError paths (fetch-level envelopes / client rejections), never a
// direct `auth.errorCode = ...` assignment — that is exactly what masked the bug.
describe('useAuthStore errorCode wiring (login / signup / fetchUser)', () => {
  it('login rejection with a coded envelope sets errorCode from the ApiError body', async () => {
    routes['/api/v1/auth/login'] = () =>
      jsonResponse({ error: 'Invalid credentials', code: 'unauthorized' }, 401);
    const s = useAuthStore();
    expect(await s.login('a@b.c', 'wrong')).toBe(false);
    expect(s.errorCode).toBe('unauthorized');
    expect(s.error).toBe('Invalid credentials');
  });

  it('login rejection without a code leaves errorCode null (no code on the wire)', async () => {
    routes['/api/v1/auth/login'] = () => jsonResponse({ message: 'bad creds' }, 401);
    const s = useAuthStore();
    expect(await s.login('a@b.c', 'wrong')).toBe(false);
    expect(s.errorCode).toBeNull();
  });

  it('signup rejection with a coded envelope sets errorCode from the ApiError body', async () => {
    routes['/api/v1/auth/register'] = () =>
      jsonResponse({ error: 'Email taken', code: 'invalid_payload' }, 409);
    const s = useAuthStore();
    expect(await s.signup('n@b.c', 'nick', 'pw')).toBe(false);
    expect(s.errorCode).toBe('invalid_payload');
  });

  it('fetchUser rejection with a coded envelope sets errorCode and clears the session', async () => {
    localStorage.setItem('access_token', 'STALE');
    routes['/api/v1/auth/me'] = () =>
      jsonResponse({ error: 'Session expired', code: 'unauthorized' }, 401);
    routes['/api/v1/auth/refresh'] = () => jsonResponse({ message: 'nope' }, 401);
    const s = useAuthStore();
    await s.fetchUser();
    expect(s.isLoggedIn).toBe(false);
    expect(s.errorCode).toBe('unauthorized');
  });

  it('a login attempt replaces a prior avatar-failure code — and a code-less failure clears it', async () => {
    // Pinned contract: errorCode ALWAYS reflects the LAST attempt's wire —
    // never a previous failure's code, null when the last failure carried none.
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    const s = useAuthStore();
    await s.login('a@b.c', 'pw');

    const uploadMock = vi
      .spyOn(s.client, 'uploadAvatar')
      .mockRejectedValue(
        new ApiError('Payload too large', 413, { error: 'Payload too large', code: 'invalid_payload' }),
      );
    await expect(s.uploadAvatar(new File(['x'], 'a.png'))).rejects.toThrow('Payload too large');
    expect(s.errorCode).toBe('invalid_payload');
    uploadMock.mockRestore();

    routes['/api/v1/auth/login'] = () =>
      jsonResponse({ error: 'Invalid credentials', code: 'unauthorized' }, 401);
    expect(await s.login('a@b.c', 'wrong')).toBe(false);
    expect(s.errorCode).toBe('unauthorized'); // replaced, not inherited

    routes['/api/v1/auth/login'] = () => jsonResponse({ message: 'transient' }, 401);
    expect(await s.login('a@b.c', 'wrong')).toBe(false);
    expect(s.errorCode).toBeNull(); // cleared, stale code cannot render
  });

  it('a successful login clears a previously-set errorCode', async () => {
    routes['/api/v1/auth/login'] = () =>
      jsonResponse({ error: 'Invalid credentials', code: 'unauthorized' }, 401);
    const s = useAuthStore();
    expect(await s.login('a@b.c', 'wrong')).toBe(false);
    expect(s.errorCode).toBe('unauthorized');

    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    expect(await s.login('a@b.c', 'pw')).toBe(true);
    expect(s.errorCode).toBeNull();
  });
});

describe('useAuthStore avatar actions (step 12.6)', () => {
    // NOTE: These tests mock client.uploadAvatar/deleteAvatar directly to avoid
    // fetch interception issues with ApiClient's bound doFetch reference.
    // The actual API method tests are in src/__tests__/api/avatar.test.ts.

    it('uploadAvatar calls client.uploadAvatar and updates user.avatar_url on success', async () => {
        routes['/api/v1/auth/login'] = () =>
            new Response(JSON.stringify({ access_token: 'AT', refresh_token: 'RT' }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });
        routes['/api/v1/auth/me'] = () =>
            new Response(JSON.stringify({ user: { id: 1, email: 'a@b.c', is_admin: false } }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });

        const s = useAuthStore();
        await s.login('a@b.c', 'pw');

        // Mock the client's uploadAvatar method
        const uploadMock = vi.spyOn(s.client, 'uploadAvatar').mockResolvedValue({
            avatar_url: 'https://cdn.example.com/avatars/me.jpg',
        });

        const file = new File(['hello'], 'profile.png', { type: 'image/png' });
        await s.uploadAvatar(file);

        expect(uploadMock).toHaveBeenCalledWith(file);
        expect(s.user?.avatar_url).toBe('https://cdn.example.com/avatars/me.jpg');
        // S-shell-021: the avatar leg settles its OWN flag; `loading` — the
        // credential-exchange flag — is never written by an avatar op at all.
        expect(s.avatarBusy).toBe(false);
        expect(s.loading).toBe(false);
        expect(s.error).toBeNull();

        uploadMock.mockRestore();
    });

    it('uploadAvatar sets error and throws on failure', async () => {
        routes['/api/v1/auth/login'] = () =>
            new Response(JSON.stringify({ access_token: 'AT', refresh_token: 'RT' }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });
        routes['/api/v1/auth/me'] = () =>
            new Response(JSON.stringify({ user: { id: 1, email: 'a@b.c', is_admin: false } }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });

        const s = useAuthStore();
        await s.login('a@b.c', 'pw');

        const uploadMock = vi.spyOn(s.client, 'uploadAvatar').mockRejectedValue(new Error('Avatar upload failed'));
        const file = new File(['hello'], 'bad.exe', { type: 'application/octet-stream' });

        await expect(s.uploadAvatar(file)).rejects.toThrow('Avatar upload failed');
        // An Error keeps its own message — the catalog voice ui-shell-032 adds
        // is the NON-Error arm only (pinned below). Both flags settle.
        expect(s.error).toBe('Avatar upload failed');
        expect(s.avatarBusy).toBe(false);
        expect(s.loading).toBe(false);

        uploadMock.mockRestore();
    });

    it('deleteAvatar calls client.deleteAvatar and clears user.avatar_url on success', async () => {
        routes['/api/v1/auth/login'] = () =>
            new Response(JSON.stringify({ access_token: 'AT', refresh_token: 'RT' }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });
        routes['/api/v1/auth/me'] = () =>
            new Response(JSON.stringify({ user: { id: 1, email: 'a@b.c', is_admin: false, avatar_url: 'https://cdn.example.com/old.jpg' } }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });

        const s = useAuthStore();
        await s.login('a@b.c', 'pw');
        expect(s.user?.avatar_url).toBe('https://cdn.example.com/old.jpg');

        const deleteMock = vi.spyOn(s.client, 'deleteAvatar').mockResolvedValue();
        await s.deleteAvatar();

        expect(deleteMock).toHaveBeenCalled();
        expect(s.user?.avatar_url).toBeNull();
        expect(s.avatarBusy).toBe(false);
        expect(s.loading).toBe(false);
        expect(s.error).toBeNull();

        deleteMock.mockRestore();
    });

    it('deleteAvatar sets error and throws on failure', async () => {
        routes['/api/v1/auth/login'] = () =>
            new Response(JSON.stringify({ access_token: 'AT', refresh_token: 'RT' }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });
        routes['/api/v1/auth/me'] = () =>
            new Response(JSON.stringify({ user: { id: 1, email: 'a@b.c', is_admin: false } }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });

        const s = useAuthStore();
        await s.login('a@b.c', 'pw');

        const deleteMock = vi.spyOn(s.client, 'deleteAvatar').mockRejectedValue(new Error('Avatar deletion failed'));
        await expect(s.deleteAvatar()).rejects.toThrow('Avatar deletion failed');
        expect(s.error).toBe('Avatar deletion failed');
        expect(s.avatarBusy).toBe(false);
        expect(s.loading).toBe(false);

        deleteMock.mockRestore();
    });
});

// S-shell-021 (findings ui-shell-022 + ui-shell-032). `uploadAvatar` and
// `deleteAvatar` used to write the SAME `loading` ref login()/signup() guard on
// (phlix-ui-shell-038) without consulting it themselves. Two consequences, both
// convicted here at base:
//   • a double-click reached the wire twice, and the two interleaved `finally`
//     legs meant the FIRST to land cleared the flag while its twin was still
//     in flight — the busy state lied about the second request;
//   • an avatar op held login's guard, so a user signing in during an upload was
//     declined by a flag their own action never set.
// Cure: a dedicated `avatarBusy` ref guarded at entry by both avatar methods
// (`loading` restored to credential exchanges alone; login/signup semantics are
// untouched), plus the non-Error fallback voice routed through the profiles
// catalog instead of a raw-English store literal.
describe('useAuthStore avatar re-entry guard (ui-shell-022)', () => {
    const AVATAR_PATH = '/api/v1/users/me/avatar';

    /**
     * Install a fetch double BEFORE the store is created — `ApiClient` binds
     * `globalThis.fetch` at construction (client.ts:1030), which is why the
     * block above mocks the client methods instead. This one goes to the wire so
     * the acceptance pin ("exactly one POST") counts HTTP verbs, not spy calls,
     * and holds each avatar answer open on `release` to make the two calls
     * genuinely overlap.
     */
    function avatarHarness(release: Promise<void>) {
        const calls = { posts: 0, deletes: 0 };
        vi.stubGlobal(
            'fetch',
            vi.fn(async (url: unknown, init?: RequestInit) => {
                const path = String(url);
                if (isRoute(path, LOGIN_PATH)) {
                    return jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
                }
                if (isRoute(path, AUTH_ME_PATH)) {
                    return jsonResponse({
                        user: { id: 1, email: 'a@b.c', is_admin: false, avatar_url: '/old.png' },
                    });
                }
                if (isRoute(path, AVATAR_PATH)) {
                    if (String(init?.method ?? 'GET').toUpperCase() === 'DELETE') {
                        calls.deletes++;
                        await release;
                        return jsonResponse({});
                    }
                    calls.posts++;
                    await release;
                    return jsonResponse({ avatar_url: '/new.png' });
                }
                return jsonResponse({ message: 'not found' }, 404);
            }),
        );
        return calls;
    }

    /** Sign in through the shared `routes` double (for the spy-based pins). */
    async function signedInStore() {
        routes[LOGIN_PATH] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
        routes[AUTH_ME_PATH] = () =>
            jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
        const s = useAuthStore();
        await s.login('a@b.c', 'pw');
        return s;
    }

    it('a double-click upload issues EXACTLY ONE POST and the declined call is inert', async () => {
        let release!: () => void;
        const gate = new Promise<void>((r) => {
            release = r;
        });
        const calls = avatarHarness(gate);
        const s = useAuthStore();
        await s.login('a@b.c', 'pw');

        const file = new File(['hello'], 'profile.png', { type: 'image/png' });
        const p1 = s.uploadAvatar(file); // no await: the second click lands mid-flight
        const p2 = s.uploadAvatar(file);

        await expect(p2).resolves.toBeUndefined();
        expect(calls.posts).toBe(1); // red at base: the unguarded second call reached the wire
        expect(s.avatarBusy).toBe(true); // the in-flight first call still owns the flag

        release();
        await p1;
        expect(calls.posts).toBe(1);
        expect(s.user?.avatar_url).toBe('/new.png');
        expect(s.avatarBusy).toBe(false);
    });

    it('a double-click delete issues EXACTLY ONE DELETE and the declined call is inert', async () => {
        let release!: () => void;
        const gate = new Promise<void>((r) => {
            release = r;
        });
        const calls = avatarHarness(gate);
        const s = useAuthStore();
        await s.login('a@b.c', 'pw');

        const p1 = s.deleteAvatar();
        const p2 = s.deleteAvatar();

        await expect(p2).resolves.toBeUndefined();
        expect(calls.deletes).toBe(1); // red at base: both removals reached the wire
        expect(s.avatarBusy).toBe(true);

        release();
        await p1;
        expect(calls.deletes).toBe(1);
        expect(s.user?.avatar_url).toBeNull();
        expect(s.avatarBusy).toBe(false);
    });

    it('an in-flight upload does NOT hold login hostage — loading is credential-only', async () => {
        let release!: () => void;
        const gate = new Promise<void>((r) => {
            release = r;
        });
        const calls = avatarHarness(gate);
        const s = useAuthStore();
        await s.login('a@b.c', 'pw');

        const upload = s.uploadAvatar(new File(['x'], 'a.png', { type: 'image/png' }));
        expect(s.avatarBusy).toBe(true);
        expect(s.loading).toBe(false); // red at base: the avatar leg set login's flag

        // The sign-in is judged by ITS OWN flag, not the avatar's: before the
        // cure this returned false — declined by a `loading` the user never set
        // by signing in.
        expect(await s.login('a@b.c', 'pw')).toBe(true);
        expect(calls.posts).toBe(1); // still only the one upload in flight

        release();
        await upload;
        expect(s.loading).toBe(false);
        expect(s.avatarBusy).toBe(false);
    });

    it('a declined upload returns before the error/errorCode clear — displayed state survives', async () => {
        // Same guard-ordering law phlix-ui-shell-038 pins for login(): the early
        // return sits ABOVE the clear, so the call that was turned away cannot
        // wipe the failure the user is looking at.
        const s = await signedInStore();
        let release!: () => void;
        const gate = new Promise<void>((r) => {
            release = r;
        });
        const uploadMock = vi
            .spyOn(s.client, 'uploadAvatar')
            .mockImplementation(() => gate.then(() => ({ avatar_url: '/x.png' })));

        const p1 = s.uploadAvatar(new File(['x'], 'a.png', { type: 'image/png' }));
        s.error = 'Payload too large';
        s.errorCode = 'invalid_payload';
        const p2 = s.uploadAvatar(new File(['y'], 'b.png', { type: 'image/png' }));

        await expect(p2).resolves.toBeUndefined();
        expect(s.error).toBe('Payload too large'); // red at base: the declined call cleared it
        expect(s.errorCode).toBe('invalid_payload');

        release();
        await p1;
        expect(s.avatarBusy).toBe(false);
        expect(s.loading).toBe(false);
        uploadMock.mockRestore();
    });

    it('a non-Error upload throw speaks the profiles catalog, not a store literal (ui-shell-032)', async () => {
        const s = await signedInStore();
        const uploadMock = vi
            .spyOn(s.client, 'uploadAvatar')
            .mockRejectedValue('multipart/form-data rejected');

        await expect(
            s.uploadAvatar(new File(['x'], 'a.png', { type: 'image/png' })),
        ).rejects.toBe('multipart/form-data rejected');
        expect(s.error).toBe(DEFAULT_MESSAGES.profiles.avatarUploadFailed);
        expect(s.error).not.toContain('Avatar upload failed');
        expect(s.avatarBusy).toBe(false);

        uploadMock.mockRestore();
    });

    it('a non-Error delete throw speaks the profiles catalog too (ui-shell-032)', async () => {
        const s = await signedInStore();
        const deleteMock = vi.spyOn(s.client, 'deleteAvatar').mockRejectedValue({ status: 500 });

        await expect(s.deleteAvatar()).rejects.toEqual({ status: 500 });
        expect(s.error).toBe(DEFAULT_MESSAGES.profiles.avatarRemoveFailed);
        expect(s.error).not.toContain('Avatar deletion failed');
        expect(s.avatarBusy).toBe(false);

        deleteMock.mockRestore();
    });
});

describe('useAuthStore.init — boot session validation', () => {
  it('validates a token restored from localStorage and rehydrates the user (fixes the "A" badge + isAdmin after a reload)', async () => {
    // A returning user: token present in storage, but `user` starts null and
    // nothing has validated the token yet.
    localStorage.setItem('access_token', 'RESTORED');
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 7, username: 'detain', is_admin: true } });
    const s = useAuthStore();
    expect(s.user).toBeNull();
    await s.init();
    expect(s.user?.username).toBe('detain');
    expect(s.isAdmin).toBe(true);
    expect(s.isLoggedIn).toBe(true);
  });

  it('clears an invalid/expired restored token so the guard treats the visit as logged-out (no rendering off a stale token)', async () => {
    localStorage.setItem('access_token', 'STALE');
    routes['/api/v1/auth/me'] = () => jsonResponse({ message: 'unauthorized' }, 401);
    routes['/api/v1/auth/refresh'] = () => jsonResponse({ message: 'nope' }, 401);
    const s = useAuthStore();
    expect(s.isLoggedIn).toBe(true); // token present...
    await s.init();
    expect(s.isLoggedIn).toBe(false); // ...but invalid → cleared
    expect(s.user).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  it('is a no-op when there is no token (does not call /auth/me)', async () => {
    let meCalls = 0;
    routes['/api/v1/auth/me'] = () => {
      meCalls++;
      return jsonResponse({ user: { id: 1 } });
    };
    const s = useAuthStore();
    await s.init();
    expect(meCalls).toBe(0);
    expect(s.isLoggedIn).toBe(false);
    expect(s.user).toBeNull();
  });

  it('is memoised — concurrent and repeat calls validate the token at most once', async () => {
    localStorage.setItem('access_token', 'RESTORED');
    let meCalls = 0;
    routes['/api/v1/auth/me'] = () => {
      meCalls++;
      return jsonResponse({ user: { id: 7, username: 'detain', is_admin: false } });
    };
    const s = useAuthStore();
    await Promise.all([s.init(), s.init(), s.init()]);
    await s.init();
    expect(meCalls).toBe(1);
  });
});

// S-ui-shell-41 (finding phlix-ui-shell-038): login()/signup() set `loading` but
// never consulted it, so concurrent submits (fast Enter x2, or any store-seam
// caller — the forms self-disable on their OWN local state, not the store's)
// issued two POSTs and two token writes with a last-response-wins race on user
// hydration. Cure: a verdict-style synchronous re-entry guard at the top of both
// actions (fetchUser's early-exit idiom, :192) — the in-flight first call owns
// loading/error/session outcome; the declined second call resolves false
// ("this call did not authenticate") WITHOUT touching any state.
describe('useAuthStore re-entry guard (phlix-ui-shell-038)', () => {
  it('concurrent login() calls issue EXACTLY ONE POST and the second resolves false', async () => {
    let loginPosts = 0;
    routes['/api/v1/auth/login'] = () => {
      loginPosts++;
      return jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    };
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    const s = useAuthStore();
    const p1 = s.login('a@b.c', 'pw'); // no await: the second call lands mid-flight
    const p2 = s.login('a@b.c', 'pw');
    expect(await p2).toBe(false); // declined — this call did not authenticate
    expect(await p1).toBe(true); // the in-flight first call owns the session outcome
    expect(loginPosts).toBe(1); // red at base: the unguarded second call reached fetch
    expect(s.loading).toBe(false); // finally-leg restored — later tests stay independent
    expect(localStorage.getItem('access_token')).toBe('AT');
  });

  it('concurrent signup() calls issue EXACTLY ONE POST and the second resolves false', async () => {
    let registerPosts = 0;
    routes['/api/v1/auth/register'] = () => {
      registerPosts++;
      return jsonResponse({ access_token: 'AT2', refresh_token: 'RT2' });
    };
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 2, email: 'n@b.c', is_admin: false } });
    const s = useAuthStore();
    const p1 = s.signup('n@b.c', 'nick', 'pw');
    const p2 = s.signup('n@b.c', 'nick', 'pw');
    expect(await p2).toBe(false);
    expect(await p1).toBe(true);
    expect(registerPosts).toBe(1); // red at base: both signup calls reached fetch
    expect(s.loading).toBe(false);
    expect(localStorage.getItem('access_token')).toBe('AT2');
  });

  it('a declined login() returns before the error/errorCode clear — displayed state survives (guard-ordering law)', async () => {
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    const s = useAuthStore();
    const p1 = s.login('a@b.c', 'pw'); // in flight: loading=true, outcome owned
    // p1 legitimately clears the fields at its own start; stage the displayed
    // error so the pin isolates what the DECLINED second call must not trample.
    s.error = 'Invalid credentials';
    s.errorCode = 'unauthorized';
    const p2 = s.login('a@b.c', 'pw');
    expect(await p2).toBe(false);
    expect(s.error).toBe('Invalid credentials'); // red at base/arm3: declined call cleared it
    expect(s.errorCode).toBe('unauthorized');
    expect(await p1).toBe(true); // cleanup: the first call completes; loading restored
    expect(s.loading).toBe(false);
  });
});

describe('useAuthStore session death (M-UI-26)', () => {
  it('a mid-session dead refresh logs the store out WITHOUT a page reload', async () => {
    // Full review scenario: signed-in store; any later request 401s; the refresh
    // is rejected server-side. Before M-UI-26 the tokens sat in localStorage and
    // `isLoggedIn` stayed true until a reload re-ran init() — the store believed
    // a session the client had proven dead.
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    const s = useAuthStore();
    expect(await s.login('a@b.c', 'pw')).toBe(true);
    expect(s.isLoggedIn).toBe(true);

    routes['/api/v1/media'] = () => jsonResponse({ message: 'expired' }, 401);
    routes['/api/v1/auth/refresh'] = () => jsonResponse({ message: 'nope' }, 401);
    await expect(s.client.get('/api/v1/media')).rejects.toBeInstanceOf(ApiError);
    expect(s.isLoggedIn).toBe(false); // reactive mirror followed the cleared store
    expect(s.user).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('refresh_token')).toBeNull();
  });
});

// phlix-ui-shell-015 (S-ui-shell-08) — the account epoch. Logout/login/session-death
// must wipe account-scoped stores IN PLACE (no page reload available on the SPA
// paths); the bump sites below are the exhaustive account-transition law.
describe('useAuthStore account epoch (phlix-ui-shell-015, S-ui-shell-08)', () => {
  it('exposes accountEpoch as state and resetAllForAccount() bumps it once', () => {
    const s = useAuthStore();
    expect(s.accountEpoch).toBe(0);
    s.resetAllForAccount();
    expect(s.accountEpoch).toBe(1);
  });

  it('logout bumps the epoch SYNCHRONOUSLY (CP-016 flip-block ordering)', () => {
    const s = useAuthStore();
    s.setTokens('AT', 'RT');
    s.logout();
    expect(s.accountEpoch).toBe(1);
  });

  it('a successful login bumps exactly once (covers in-place re-login over a live session)', async () => {
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 1, email: 'a@b.c', is_admin: false } });
    const s = useAuthStore();
    expect(await s.login('a@b.c', 'pw')).toBe(true);
    expect(s.accountEpoch).toBe(1);
  });

  it('a successful signup bumps exactly once (register over stale previous-account state)', async () => {
    // S-ui-shell-08 r1 (phlix-ui-shell-015): signup is an account adoption too —
    // this pins the signup success arm of the transition law (mutating it away
    // would otherwise stay green: reviewer r1 MINOR-1 / mutation M7).
    routes['/api/v1/auth/register'] = () => jsonResponse({ access_token: 'AT2', refresh_token: 'RT2' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ user: { id: 2, email: 'n@b.c', is_admin: false } });
    const s = useAuthStore();
    expect(await s.signup('n@b.c', 'nick', 'pw')).toBe(true);
    expect(s.accountEpoch).toBe(1);
  });

  it('a rejected login does not bump', async () => {
    routes['/api/v1/auth/login'] = () => jsonResponse({ message: 'no' }, 401);
    const s = useAuthStore();
    expect(await s.login('a@b.c', 'pw')).toBe(false);
    expect(s.accountEpoch).toBe(0);
  });

  it('a login whose /auth/me answers invalid bumps exactly once (the fetchUser arm, not two)', async () => {
    // 403 (not 401): the client's refresh-dance never fires, so no
    // 'phlix:auth-expired' listener bump rides along — this pins the fetchUser
    // invalid arm's single bump with login's success arm skipping (isLoggedIn
    // false after the clear). The 401 form also bumps ONCE: the ladder's
    // expireSession dispatch nulls the witness through the listener, and
    // S-shell-010's de-dupe guard then skips the arm's own broadcast — one
    // death, one announcement, either route.
    routes['/api/v1/auth/login'] = () => jsonResponse({ access_token: 'AT', refresh_token: 'RT' });
    routes['/api/v1/auth/me'] = () => jsonResponse({ message: 'no' }, 403);
    const s = useAuthStore();
    expect(await s.login('a@b.c', 'pw')).toBe(false);
    expect(s.accountEpoch).toBe(1);
  });

  it('fetchUser classifying the token invalid bumps; an unreachable answer does not', async () => {
    const s = useAuthStore();
    s.setTokens('AT', 'RT');
    routes['/api/v1/auth/me'] = () => jsonResponse({ message: 'no' }, 403);
    expect(await s.fetchUser()).toBe('invalid');
    expect(s.accountEpoch).toBe(1);

    s.setTokens('AT2', 'RT2');
    routes['/api/v1/auth/me'] = () => {
      throw new TypeError('fetch failed');
    };
    expect(await s.fetchUser()).toBe('unreachable');
    expect(s.accountEpoch).toBe(1);
  });

  it('a phlix:auth-expired dispatch bumps the epoch; setTokens alone does not', () => {
    const s = useAuthStore();
    s.setTokens('AT', 'RT');
    expect(s.accountEpoch).toBe(0); // custody adoption is NOT an account death
    window.dispatchEvent(new Event('phlix:auth-expired'));
    expect(s.isLoggedIn).toBe(false);
    expect(s.accountEpoch).toBe(1);
  });
});

// phlix-ui-shell-014 (finding ui-shell-014): init() memoised the hydrateSession()
// promise with ONLY a fulfilment arm, so a boot that THREW (anything below the
// three-valued verdicts — a client bug, an unexpected throw in the hydrate leg)
// latched a rejected promise into `initPromise` forever. The first awaiting
// guard aborted its navigation, and because the memo was never dropped every
// LATER strict-arm `await auth.init()` rethrew the same stale error — every
// protected navigation app-wide, with no retry. Cure: the evict-rejected
// precedent (`loadErrorCatalog`, i18n/errors.ts:133-138) — an error arm nulls
// the memo and rethrows, so the poison cannot outlive the attempt that caught
// it and the next call retries. The optimistic call-site half of the
// acceptance is pinned in createPhlixApp.test.ts.
describe('useAuthStore.init — a rejection evicts the memo (phlix-ui-shell-014)', () => {
  afterEach(() => {
    setDefaultTokenStore(null);
    resetCookieSessionProbe();
  });

  it('a rejecting init nulls the memo: the first call throws, the next retries (no latched poison)', async () => {
    // Cookie custody with no bearer witness routes hydrateSession() through
    // client.probeCookieSession() — the seam forced to reject here. (Under
    // bearer custody fetchUser() swallows every throw into a verdict, so this
    // is the only way to produce a rejecting boot without a client bug.)
    setDefaultTokenStore(new CookieTokenStore());
    const s = useAuthStore();
    const probe = vi
      .spyOn(s.client, 'probeCookieSession')
      .mockRejectedValueOnce(new Error('boot exploded'))
      .mockResolvedValue('none');

    // First boot attempt: the rejection reaches the awaiting caller…
    await expect(s.init()).rejects.toThrow('boot exploded');
    // …but the memo is EVICTED, not latched. Red at base: the second call
    // returns the same rejected promise (throws again, probe never re-runs).
    await s.init();
    expect(probe).toHaveBeenCalledTimes(2);

    // Settled: a third call rides the memo — zero added probes.
    await s.init();
    expect(probe).toHaveBeenCalledTimes(2);
  });
});

/**
 * ui-design-034 (phlix-ui__design::S-design-026) — the typed injection key for
 * the ambient auth read.
 *
 * The mirror of `PHLIX_COMMANDS_INJECTION_KEY`'s pin in
 * `useCommandStore.test.ts`: the declared type is what makes a mistyped key (or
 * the old double-cast `inject('auth', …) as …`) fail vue-tsc, so the runtime
 * companion is asserted here.
 */
describe('ui-design-034 — typed auth injection key', () => {
  it('exports PHLIX_AUTH_INJECTION_KEY as a symbol-typed InjectionKey<AuthInjectView>', async () => {
    const mod = await import('./useAuthStore');
    expect(mod.PHLIX_AUTH_INJECTION_KEY).toBeDefined();
    expect(typeof mod.PHLIX_AUTH_INJECTION_KEY).toBe('symbol');
    const asKey: InjectionKey<AuthInjectView> | undefined = mod.PHLIX_AUTH_INJECTION_KEY;
    expect(asKey).toBe(mod.PHLIX_AUTH_INJECTION_KEY);
  });

  it('the full store satisfies the view structurally (a host provides the store, not a narrowed copy)', () => {
    setActivePinia(createPinia());
    const store = useAuthStore();
    // Assignability is the load-bearing half: `createPhlixApp` provides
    // `useAuthStore(pinia)` under the symbol, so if the view ever grew a member
    // the store does not carry, THIS is the line that must red — not a consumer
    // silently reading `undefined` off a provided value.
    const view: AuthInjectView = store;
    expect(typeof view.isAdmin).toBe('boolean');
  });

  it('GUEST_AUTH is the single no-session default and is not an admin', () => {
    expect(GUEST_AUTH).toEqual({ isAdmin: false });
  });
});
