/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { beforeAll, describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import LoginForm from './LoginForm.vue';
import SignupForm from './SignupForm.vue';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { ERROR_MESSAGES, loadErrorCatalog } from '../i18n/errors';

// phlix-ui-shell-026: the localized expectations below read the `es` error
// catalog through the loader seam — prime it before any test runs.
beforeAll(async () => {
  await Promise.all(['es'].map((tag) => loadErrorCatalog(tag)));
});
import type { PhlixAppConfig } from '../app/types';

const stub = { template: '<div />' };
function makeRouter(): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app', component: stub },
      { path: '/hub', component: stub },
      { path: '/:rest(.*)*', component: stub },
    ],
  });
}

const wrappers: VueWrapper[] = [];
function mountForm(opts: { config?: Partial<PhlixAppConfig> | null; slots?: Record<string, string>; attach?: boolean } = {}) {
  const router = makeRouter();
  const auth = useAuthStore();
  const toasts = useToastStore();
  const push = vi.spyOn(router, 'push');
  const w = mount(LoginForm, {
    slots: opts.slots,
    global: { plugins: [router], provide: { phlixConfig: opts.config ?? null } },
    // S-design-012 focus pins: jsdom only moves document.activeElement for
    // elements in the attached document (the UserMenu.test.ts idiom).
    ...(opts.attach ? { attachTo: document.body } : {}),
  });
  wrappers.push(w);
  return { w, auth, toasts, router, push };
}

const setIdentifier = (w: VueWrapper, v: string) => w.get('input[name="identifier"]').setValue(v);
const setPassword = (w: VueWrapper, v: string) => w.get('input[type="password"]').setValue(v);
const submit = (w: VueWrapper) => w.get('form').trigger('submit');

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('LoginForm', () => {
  it('renders the redesigned card heading + submit', () => {
    const { w } = mountForm();
    expect(w.get('.authcard__title').text()).toBe('Welcome back');
    expect(w.get('button[type="submit"]').text()).toContain('Sign in');
  });

  it('blocks submit + shows inline errors when both fields are empty', async () => {
    const { w, auth } = mountForm();
    const login = vi.spyOn(auth, 'login');
    await submit(w);
    await flushPromises();
    expect(login).not.toHaveBeenCalled();
    expect(w.text()).toContain('Enter your username or email.');
    expect(w.text()).toContain('Enter your password.');
  });

  /**
   * ui__webux CU-111 — the inline errors had no clear path: once validate()
   * fired a message, fixing the field left the lie on screen until the next
   * submit. Each field now clears its own error as it is edited.
   */
  it('editing a field clears its inline error (ui__webux CU-111)', async () => {
    const { w } = mountForm();
    await submit(w);
    await flushPromises();
    expect(w.text()).toContain('Enter your username or email.');
    expect(w.text()).toContain('Enter your password.');

    await setIdentifier(w, 'jane');
    expect(w.text()).not.toContain('Enter your username or email.');
    expect(w.text(), 'the untouched field keeps its message').toContain('Enter your password.');

    await setPassword(w, 'hunter2hunter2');
    expect(w.text()).not.toContain('Enter your password.');
  });

  it('accepts a plain username (no email-format gate) and submits it as the identifier', async () => {
    const { w, auth } = mountForm();
    const login = vi.spyOn(auth, 'login').mockResolvedValue(true);
    await setIdentifier(w, '  joe_user  ');
    await setPassword(w, 'secret');
    await submit(w);
    await flushPromises();
    expect(login).toHaveBeenCalledWith('joe_user', 'secret');
  });

  it('logs in with trimmed credentials, emits success, and routes home on success', async () => {
    const { w, auth, push } = mountForm();
    const login = vi.spyOn(auth, 'login').mockResolvedValue(true);
    await setIdentifier(w, '  a@b.c  ');
    await setPassword(w, 'pw');
    await submit(w);
    await flushPromises();
    expect(login).toHaveBeenCalledWith('a@b.c', 'pw');
    expect(w.emitted('success')).toHaveLength(1);
    expect(push).toHaveBeenCalledWith('/app');
  });

  it('routes to the configured home on success (hub lands on /app/servers, not Browse)', async () => {
    const { w, auth, push } = mountForm({ config: { app: 'hub', home: '/app/servers' } });
    vi.spyOn(auth, 'login').mockResolvedValue(true);
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'pw');
    await submit(w);
    await flushPromises();
    expect(push).toHaveBeenCalledWith('/app/servers');
  });

  // R13-15: the inline banner is the SOLE failure surface — the duplicate
  // error toast was removed (users saw the same string twice).
  it('shows the error banner ONLY — no toast — when login fails', async () => {
    const { w, auth, toasts } = mountForm();
    const toastErr = vi.spyOn(toasts, 'error');
    vi.spyOn(auth, 'login').mockImplementation(async () => {
      auth.error = 'Invalid email or password.';
      return false;
    });
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'wrong');
    await submit(w);
    await flushPromises();
    const banner = w.get('[role="alert"]');
    expect(banner.text()).toContain('Invalid email or password.');
    expect(toastErr).not.toHaveBeenCalledWith('Invalid email or password.');
  });

  // W4 error-code doctrine: a registered wire code localizes through the
  // contracts catalog for the configured locale; the server's English text is
  // only ever the fallback for code-less failures (previous test).
  it('renders the LOCALIZED catalog message, not the server text, for a registered error code (es)', async () => {
    const { w, auth, toasts } = mountForm({ config: { locale: 'es' } });
    const toastErr = vi.spyOn(toasts, 'error');
    vi.spyOn(auth, 'login').mockImplementation(async () => {
      auth.error = 'Invalid credentials';
      auth.errorCode = 'unauthorized'; // real quickconnect code in the v0.5.7 registry
      return false;
    });
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'wrong');
    await submit(w);
    await flushPromises();
    const localized = ERROR_MESSAGES.es.unauthorized;
    expect(w.get('[role="alert"]').text()).toContain(localized);
    expect(w.get('[role="alert"]').text()).not.toContain('Invalid credentials');
    expect(toastErr).not.toHaveBeenCalledWith(localized);
  });

  // W4 review fix: the two tests above seed `auth.errorCode` directly, which is
  // precisely what masked the login-path wiring bug. This variant flows a REAL
  // rejected login (fetch-level 401 `{error, code}` envelope) through the actual
  // store → ApiError → parseErrorCode → catalog path. The stub must be installed
  // BEFORE mountForm — ApiClient binds globalThis.fetch at construction.
  it('localizes an end-to-end rejected login (real store path) into Spanish', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          Promise.resolve(
            new Response(JSON.stringify({ error: 'Invalid credentials', code: 'unauthorized' }), {
              status: 401,
              headers: { 'content-type': 'application/json' },
            }),
          ),
      ),
    );
    const { w, auth, toasts } = mountForm({ config: { locale: 'es' } });
    const toastErr = vi.spyOn(toasts, 'error');
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'wrong');
    await submit(w);
    await flushPromises();
    const localized = ERROR_MESSAGES.es.unauthorized;
    expect(auth.errorCode).toBe('unauthorized'); // set by the store's catch, not the test
    expect(w.get('[role="alert"]').text()).toContain(localized);
    expect(w.get('[role="alert"]').text()).not.toContain('Invalid credentials');
    expect(toastErr).not.toHaveBeenCalledWith(localized);
  });

  it('resolves the error code against the English catalog when no locale is configured', async () => {
    const { w, auth } = mountForm();
    vi.spyOn(auth, 'login').mockImplementation(async () => {
      auth.error = 'Invalid credentials';
      auth.errorCode = 'unauthorized';
      return false;
    });
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'wrong');
    await submit(w);
    await flushPromises();
    expect(w.get('[role="alert"]').text()).toContain(ERROR_MESSAGES.en.unauthorized);
    expect(w.get('[role="alert"]').text()).not.toContain('Invalid credentials');
  });

  it('falls back to a generic banner when login fails without a store error', async () => {
    const { w, auth, toasts } = mountForm();
    const toastErr = vi.spyOn(toasts, 'error');
    vi.spyOn(auth, 'login').mockResolvedValue(false); // resolves false, leaves auth.error null
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'pw');
    await submit(w);
    await flushPromises();
    // The store stayed silent; the banner still renders the generic localized
    // message, and nothing reaches the toast queue.
    expect(w.get('[role="alert"]').text()).toContain('Couldn’t sign in.');
    expect(toastErr).not.toHaveBeenCalled();
  });

  it('does not render the oauth divider/region unless a #oauth slot is provided', () => {
    const without = mountForm();
    expect(without.w.find('.login__oauth').exists()).toBe(false);
    expect(without.w.text()).not.toContain('or continue with');

    const withSlot = mountForm({ slots: { oauth: '<button class="sso">SSO</button>' } });
    expect(withSlot.w.find('.login__oauth .sso').exists()).toBe(true);
    expect(withSlot.w.text()).toContain('or continue with');
  });

  it('links to the signup route (config routerBase aware)', () => {
    const def = mountForm();
    expect(def.w.get('.login__link').attributes('href')).toBe('/app/signup');

    const hub = mountForm({ config: { routerBase: '/hub' } });
    expect(hub.w.get('.login__link').attributes('href')).toBe('/hub/signup');
  });

  it('routes to the configured routerBase on success', async () => {
    const { w, auth, push } = mountForm({ config: { routerBase: '/hub' } });
    vi.spyOn(auth, 'login').mockResolvedValue(true);
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'pw');
    await submit(w);
    await flushPromises();
    expect(push).toHaveBeenCalledWith('/hub');
  });

  it('offers the admin-reset guidance to a locked-out visitor (CU-094)', () => {
    // Self-service password reset does not exist estate-wide; the footer must
    // name the real recovery path instead of leaving "create an account" as
    // the only alternative to a failed sign-in.
    const { w } = mountForm();
    expect(w.find('.login__hint').text()).toBe('Locked out? Ask your server admin to reset your password.');
  });

  it('keeps the submit button focusable-but-blocked while THIS form is in flight (CU-117 + S-design-012)', async () => {
    // S-design-012 recast: the busy state is the FORM's own `pending`, driven
    // through the real submit path — not a hand-set `auth.loading`. The CU-117
    // law itself (aria-disabled, never native disabled) is unchanged.
    const { w, auth } = mountForm();
    let settle: (ok: boolean) => void = () => {};
    vi.spyOn(auth, 'login').mockImplementation(
      () => new Promise<boolean>((res) => { settle = res; }),
    );
    await setIdentifier(w, 'jane');
    await setPassword(w, 'hunter2hunter2');
    await submit(w);
    await flushPromises();
    const btn = w.get('button[type="submit"]');
    expect(btn.attributes('disabled')).toBeUndefined();
    expect(btn.attributes('aria-disabled')).toBe('true');
    expect(btn.attributes('aria-busy')).toBe('true');
    expect(btn.text()).toContain('Signing in');
    settle(true);
    await flushPromises();
  });

  /**
   * S-design-012 (ui-design-016) — the per-action ownership pins.
   *
   * 1. An UNRELATED store `auth.error` (the session-status refs — fetchUser's
   *    unreachable arms and the avatar actions write them) must not paint the
   *    sign-in box: the banner gates on this form's own submit, and its TEXT is
   *    a snapshot the submit takes, never a live read.
   * 2. Pending is per-FORM: a sibling SignupForm in flight must not spin (or
   *    block) this Sign-in button, and vice versa.
   * 3. The finally arm: a login that THROWS still clears pending AND shows the
   *    banner (the estate's recurring stuck-state class).
   */
  it('an unrelated store auth.error never paints the sign-in box (S-design-012)', async () => {
    const { w, auth } = mountForm();
    // A session-status write with the form never having submitted: the old live
    // read (`auth.error ?? …`) let exactly this re-paint the banner.
    auth.error = 'Server unreachable';
    auth.errorCode = 'unauthorized';
    await flushPromises();
    expect(w.find('[role="alert"]').exists(), 'the sign-in box stays empty').toBe(false);
    // The error is NOT swallowed — it stays on the store for the global chrome
    // (the PhlixApp status surfaces) to consume.
    expect(auth.error).toBe('Server unreachable');
  });

  it('the banner keeps the message THIS form snapshotted when an unrelated error lands later (S-design-012)', async () => {
    const { w, auth } = mountForm();
    vi.spyOn(auth, 'login').mockImplementation(async () => {
      auth.error = 'Invalid email or password.';
      return false;
    });
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'wrong');
    await submit(w);
    await flushPromises();
    expect(w.get('[role="alert"]').text()).toContain('Invalid email or password.');
    // A later session-status write must not re-speak through the sign-in box.
    auth.error = 'Server unreachable';
    auth.errorCode = null;
    await flushPromises();
    const banner = w.get('[role="alert"]');
    expect(banner.text()).toContain('Invalid email or password.');
    expect(banner.text(), 'no live re-read of the global error').not.toContain('Server unreachable');
  });

  it('a sibling SignupForm in flight does not spin or block this Sign-in button (S-design-012)', async () => {
    // REAL store path: the login POST hangs through a deferred fetch, so the
    // shared `auth.loading` genuinely flips — exactly the coupling the old
    // `:loading="auth.loading"` binding leaked across forms.
    let resolveFetch: (r: Response) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((res) => { resolveFetch = res; })),
    );
    const { w, auth } = mountForm();
    const siblingRouter = makeRouter();
    const sibling = mount(SignupForm, {
      global: { plugins: [siblingRouter], provide: { phlixConfig: null } },
    });
    wrappers.push(sibling);
    await w.get('input[name="identifier"]').setValue('jane');
    await w.get('input[type="password"]').setValue('pw');
    await w.get('form').trigger('submit');
    await flushPromises();
    expect(auth.loading, 'the store action is genuinely in flight').toBe(true);
    // This form spins (its own pending)…
    expect(w.get('button[type="submit"]').text()).toContain('Signing in');
    // …the sibling does NOT (the old binding would have said 'Creating account').
    const sibBtn = sibling.get('button[type="submit"]');
    expect(sibBtn.text()).toContain('Create account');
    expect(sibBtn.attributes('aria-busy')).toBeUndefined();
    // And the real rejection lands ONLY in the submitting form's box.
    resolveFetch(
      new Response(JSON.stringify({ error: 'Invalid credentials', code: 'unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    );
    await flushPromises();
    // Error-code doctrine (W4): the 401's registered `unauthorized` code
    // localizes through the catalog — the server text is only the fallback.
    expect(w.get('[role="alert"]').text()).toContain(ERROR_MESSAGES.en.unauthorized);
    expect(sibling.find('[role="alert"]').exists(), 'the sibling box stays clean').toBe(false);
    // The finally arm cleared this form's pending.
    expect(w.get('button[type="submit"]').text()).toContain('Sign in');
  });

  it('a login that THROWS still clears pending AND shows the banner (finally-arm stuck-state law, S-design-012)', async () => {
    const { w, auth } = mountForm();
    vi.spyOn(auth, 'login').mockRejectedValue(new Error('client exploded'));
    await setIdentifier(w, 'a@b.c');
    await setPassword(w, 'pw');
    await submit(w);
    await flushPromises();
    const btn = w.get('button[type="submit"]');
    expect(btn.text(), 'pending cleared in the finally arm').toContain('Sign in');
    expect(btn.attributes('aria-busy')).toBeUndefined();
    expect(w.get('[role="alert"]').text()).toContain('Couldn’t sign in.');
  });

  /**
   * S-design-012 (ui-design-022) — the focus rescue. Driven through the REAL
   * submit handler (form submit event), never by calling the focus function
   * directly (the S-shell-033 behavioral law).
   */
  it('a rejected submit focuses the PASSWORD field when the identifier is valid (S-design-012)', async () => {
    const { w, auth } = mountForm({ attach: true });
    const login = vi.spyOn(auth, 'login');
    await setIdentifier(w, 'jane');
    await submit(w);
    expect(login).not.toHaveBeenCalled();
    expect(document.activeElement, 'caret lands on the invalid control').toBe(
      w.get('input[type="password"]').element,
    );
  });

  it('a rejected submit focuses the IDENTIFIER field when it is the invalid one (focus target differs, S-design-012)', async () => {
    const { w, auth } = mountForm({ attach: true });
    const login = vi.spyOn(auth, 'login');
    await setPassword(w, 'hunter2hunter2');
    await submit(w);
    expect(login).not.toHaveBeenCalled();
    expect(document.activeElement, 'first invalid wins when both are invalid too').toBe(
      w.get('input[name="identifier"]').element,
    );
  });

  /**
   * S-design-012 (ui-design-016) structural companion, paired with the
   * behavioral pins above: the global error refs stay session-status-owned —
   * the forms READ them only inside their own submit snapshot, never write
   * them, and the banner never live-reads them.
   */
  describe('architecture: the form owns its submit state', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const formSrc = readFileSync(join(here, 'LoginForm.vue'), 'utf8');

    it('LoginForm.vue never writes the store error refs', () => {
      expect(formSrc).not.toMatch(/auth\.error\s*=[^=]/);
      expect(formSrc).not.toMatch(/auth\.errorCode\s*=[^=]/);
    });

    it('the banner reads the local snapshot, not a live read of the store refs', () => {
      expect(formSrc, 'the submit takes the snapshot').toMatch(/localError\.value = auth\.error;/);
      expect(formSrc).toMatch(/localErrorCode\.value = auth\.errorCode;/);
      expect(formSrc, 'no live fallback read (the old `auth.error ?? …` shape)').not.toMatch(/auth\.error \?\?/);
      expect(formSrc, 'errorMessage must not read the store code live').not.toMatch(/errorCodeMessage\(\s*auth\.errorCode/);
    });
  });
});
