/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import AcceptInvitePage from './AcceptInvitePage.vue';
import Button from '../components/ui/Button.vue';
import { ApiError } from '../api/errors';
import { errorCodeMessage } from '../i18n/errors';
import type { ApiClient } from '../api/client';

const TOKEN = 'abc123';

function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app/invite/:token', name: 'accept-invite', component: { template: '<div/>' } },
      { path: '/app/login', name: 'login', component: { template: '<div/>' } },
      { path: '/app/signup', name: 'signup', component: { template: '<div/>' } },
      { path: '/app/shared-with-me', name: 'shared-with-me', component: { template: '<div/>' } },
    ],
  });
}

/** Mock the injectable API client seam (only `post` is used by the page). */
function makeClient(post = vi.fn(async () => ({}))) {
  return { client: { post } as unknown as ApiClient, post };
}

async function mountPage(opts: {
  loggedIn: boolean;
  client: ApiClient;
  router?: Router;
  token?: string;
  config?: { routerBase: string };
}): Promise<{ w: VueWrapper; router: Router }> {
  // `isLoggedIn` is a token-PRESENCE computed on the auth store — seed the token
  // store BEFORE the store is created so a mounted page reads the desired state.
  if (opts.loggedIn) localStorage.setItem('access_token', 'seeded-token');
  setActivePinia(createPinia());
  const router = opts.router ?? makeRouter();
  const base = opts.config?.routerBase ?? '/app';
  await router.push(`${base}/invite/${opts.token ?? TOKEN}`);
  await router.isReady();
  const w = mount(AcceptInvitePage, {
    props: { token: opts.token ?? TOKEN, client: opts.client },
    attachTo: document.body,
    global: {
      plugins: [router],
      // CU-112: without this provide, `config` is null and the page falls back
      // to the '/app' default — the pre-existing pins below ride that path.
      provide: opts.config ? { phlixConfig: opts.config } : undefined,
    },
  });
  return { w, router };
}

function findBtnByText(w: VueWrapper, text: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === text);
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('AcceptInvitePage — logged out', () => {
  it('shows Sign in and Create account CTAs instead of the accept button', async () => {
    const { client } = makeClient();
    const { w } = await mountPage({ loggedIn: false, client });
    expect(findBtnByText(w, 'Sign in')).toBeTruthy();
    expect(findBtnByText(w, 'Create account')).toBeTruthy();
    expect(findBtnByText(w, 'Accept invite')).toBeFalsy();
    expect(client.post).not.toHaveBeenCalled();
    w.unmount();
  });

  it('Sign in routes to /app/login carrying ?redirect back to this invite', async () => {
    const { client } = makeClient();
    const { w, router } = await mountPage({ loggedIn: false, client });
    const push = vi.spyOn(router, 'push');
    await findBtnByText(w, 'Sign in')!.trigger('click');
    expect(push).toHaveBeenCalledWith({
      path: '/app/login',
      query: { redirect: `/app/invite/${TOKEN}` },
    });
    w.unmount();
  });

  it('Create account routes to /app/signup carrying ?redirect back to this invite', async () => {
    const { client } = makeClient();
    const { w, router } = await mountPage({ loggedIn: false, client });
    const push = vi.spyOn(router, 'push');
    await findBtnByText(w, 'Create account')!.trigger('click');
    expect(push).toHaveBeenCalledWith({
      path: '/app/signup',
      query: { redirect: `/app/invite/${TOKEN}` },
    });
    w.unmount();
  });
});

describe('AcceptInvitePage — configured routerBase (ui__webux CU-112)', () => {
  it('derives every internal hop from the mounted SPA root, not a literal /app', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/hub/invite/:token', name: 'accept-invite', component: { template: '<div/>' } },
        { path: '/hub/login', name: 'login', component: { template: '<div/>' } },
        { path: '/hub/signup', name: 'signup', component: { template: '<div/>' } },
        { path: '/hub/shared-with-me', name: 'shared-with-me', component: { template: '<div/>' } },
      ],
    });
    const { client } = makeClient();
    const { w } = await mountPage({ loggedIn: false, client, router, config: { routerBase: '/hub' } });
    const push = vi.spyOn(router, 'push');
    await findBtnByText(w, 'Sign in')!.trigger('click');
    expect(push).toHaveBeenCalledWith({
      path: '/hub/login',
      query: { redirect: `/hub/invite/${TOKEN}` },
    });
    w.unmount();
  });

  it('View Shared Libraries honors the configured root too', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/hub/invite/:token', name: 'accept-invite', component: { template: '<div/>' } },
        { path: '/hub/shared-with-me', name: 'shared-with-me', component: { template: '<div/>' } },
      ],
    });
    const { client } = makeClient();
    const { w } = await mountPage({ loggedIn: true, client, router, config: { routerBase: '/hub' } });
    // ui-once-030: the post-redeem hop is a replace, not a push.
    const replace = vi.spyOn(router, 'replace');
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    await findBtnByText(w, 'View shared libraries')!.trigger('click');
    expect(replace).toHaveBeenCalledWith('/hub/shared-with-me');
    w.unmount();
  });
});

describe('AcceptInvitePage — logged in (accept flow)', () => {
  it('renders the Accept invite button and no auth CTAs', async () => {
    const { client } = makeClient();
    const { w } = await mountPage({ loggedIn: true, client });
    expect(findBtnByText(w, 'Accept invite')).toBeTruthy();
    expect(findBtnByText(w, 'Sign in')).toBeFalsy();
    w.unmount();
  });

  it('Accept → POSTs the redeem endpoint (token URL-encoded), then shows success + View Shared Libraries', async () => {
    const { client, post } = makeClient();
    const { w } = await mountPage({ loggedIn: true, client });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith(`/api/v1/me/invite-links/${TOKEN}/redeem`);
    expect(w.text()).toContain('granted access');
    expect(findBtnByText(w, 'View shared libraries')).toBeTruthy();
    w.unmount();
  });

  it('URL-encodes a token containing a slash', async () => {
    const { client, post } = makeClient();
    const { w } = await mountPage({ loggedIn: true, client, token: 'a/b' });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/me/invite-links/a%2Fb/redeem');
    w.unmount();
  });

  it('View Shared Libraries replaces to /app/shared-with-me', async () => {
    const { client } = makeClient();
    const { w, router } = await mountPage({ loggedIn: true, client });
    // ui-once-030: post-redeem hop is a replace — the secret-bearing
    // /invite/:token entry must never stay behind as a push history entry.
    const replace = vi.spyOn(router, 'replace');
    const push = vi.spyOn(router, 'push');
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    // consumed (granted) state shown up front, before the hop
    expect(w.text()).toContain('granted access');
    await findBtnByText(w, 'View shared libraries')!.trigger('click');
    await flushPromises();
    expect(replace).toHaveBeenCalledWith('/app/shared-with-me');
    expect(push).not.toHaveBeenCalled();
    expect(router.currentRoute.value.name).toBe('shared-with-me');
    w.unmount();
  });

  it('ui-once-030: after the success hop the invite route is NOT a stay-behind history entry', async () => {
    const { client } = makeClient();
    const { w, router } = await mountPage({ loggedIn: true, client });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    await findBtnByText(w, 'View shared libraries')!.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/app/shared-with-me');
    // Back must land on the entry that PRECEDED the invite, never on the
    // redeemed /invite/{token} URL a push would have left behind.
    router.back();
    await flushPromises();
    expect(router.currentRoute.value.name).not.toBe('accept-invite');
    expect(router.currentRoute.value.path).not.toContain('/invite/');
    w.unmount();
  });
});

describe('AcceptInvitePage — redeem error mapping', () => {
  it('401 → session-expired message AND replaces to login (carrying redirect)', async () => {
    const post = vi.fn().mockRejectedValue(new ApiError('nope', 401));
    const { client } = makeClient(post);
    const { w, router } = await mountPage({ loggedIn: true, client });
    // ui-once-030: terminal-failure hop replaces — the invite URL with its
    // secret must not persist in history behind the login screen.
    const replace = vi.spyOn(router, 'replace');
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    // consumed state shown up front, before the hop
    expect(w.text()).toContain('Session expired');
    expect(replace).toHaveBeenCalledWith({
      path: '/app/login',
      query: { redirect: `/app/invite/${TOKEN}` },
    });
    await flushPromises();
    expect(router.currentRoute.value.name).toBe('login');
    router.back();
    await flushPromises();
    expect(router.currentRoute.value.name).not.toBe('accept-invite');
    expect(router.currentRoute.value.path).not.toContain('/invite/');
    w.unmount();
  });

  it('410 → expired/exhausted message (no redirect)', async () => {
    const post = vi.fn().mockRejectedValue(new ApiError('gone', 410));
    const { client } = makeClient(post);
    const { w, router } = await mountPage({ loggedIn: true, client });
    const push = vi.spyOn(router, 'push');
    const replace = vi.spyOn(router, 'replace');
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    // consumed state shown up front, in place — no hop at all
    expect(w.text()).toContain('expired or been exhausted');
    expect(push).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    w.unmount();
  });

  it('404 → not-found message', async () => {
    const post = vi.fn().mockRejectedValue(new ApiError('missing', 404));
    const { client } = makeClient(post);
    const { w } = await mountPage({ loggedIn: true, client });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('was not found');
    w.unmount();
  });

  it('generic (non-ApiError) → the fallback message', async () => {
    const post = vi.fn().mockRejectedValue(new Error('boom'));
    const { client } = makeClient(post);
    const { w } = await mountPage({ loggedIn: true, client });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('boom');
    w.unmount();
  });

  it('a code-less 500 ApiError shows the generic invite line — raw server text dropped (S-ui-pages-14)', async () => {
    const post = vi.fn().mockRejectedValue(new ApiError('server exploded', 500));
    const { client } = makeClient(post);
    const { w } = await mountPage({ loggedIn: true, client });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Couldn’t accept the invite.');
    expect(w.text()).not.toContain('server exploded');
    w.unmount();
  });

  it('a registered wire code localizes through the contracts catalog (R-UI-01 rider)', async () => {
    // The redeem path emits bare-snake invite codes (`invalid_invite` is one
    // of them, phlix-hub). Pre-cure the else-arm showed the raw server text
    // for EVERY non-401/404/410 status; the W4 doctrine (mirrors
    // LoginForm/SignupForm) now resolves the registered code to catalog copy,
    // never surfacing the debug token.
    const post = vi.fn().mockRejectedValue(
      new ApiError('invalid_invite', 400, { error: 'invalid_invite', code: 'invalid_invite' }),
    );
    const { client } = makeClient(post);
    const { w } = await mountPage({ loggedIn: true, client });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain(errorCodeMessage('invalid_invite', null, null));
    expect(w.text()).not.toContain('invalid_invite');
    w.unmount();
  });

  it('an UNREGISTERED wire code drops the server text for the generic line (S-ui-pages-14)', async () => {
    // The catalog rail must not surface raw server prose for a code it does
    // not know: errorCodeMessage falls through to the caller's generic, and
    // wireErrorLine drops the ApiError's message text (law arm 2).
    const post = vi.fn().mockRejectedValue(
      new ApiError('a future phrase', 422, { error: 'a future phrase', code: 'not.registered.anywhere' }),
    );
    const { client } = makeClient(post);
    const { w } = await mountPage({ loggedIn: true, client });
    await findBtnByText(w, 'Accept invite')!.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Couldn’t accept the invite.');
    expect(w.text()).not.toContain('a future phrase');
    w.unmount();
  });
});
