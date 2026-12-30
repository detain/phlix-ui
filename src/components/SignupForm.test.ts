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
import SignupForm from './SignupForm.vue';
import LoginForm from './LoginForm.vue';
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
  const w = mount(SignupForm, {
    slots: opts.slots,
    global: { plugins: [router], provide: { phlixConfig: opts.config ?? null } },
    // S-design-012 focus pins: jsdom only moves document.activeElement for
    // elements in the attached document (the UserMenu.test.ts idiom).
    ...(opts.attach ? { attachTo: document.body } : {}),
  });
  wrappers.push(w);
  return { w, auth, toasts, router, push };
}

const setEmail = (w: VueWrapper, v: string) => w.get('input[type="email"]').setValue(v);
const setUsername = (w: VueWrapper, v: string) => w.get('input[autocomplete="username"]').setValue(v);
const setPassword = (w: VueWrapper, v: string) => w.get('input[placeholder="At least 8 characters"]').setValue(v);
const setConfirm = (w: VueWrapper, v: string) => w.get('input[placeholder="Repeat your password"]').setValue(v);
const submit = (w: VueWrapper) => w.get('form').trigger('submit');

async function fillValid(w: VueWrapper) {
  await setEmail(w, 'n@b.c');
  await setUsername(w, 'nick');
  await setPassword(w, 'longenough');
  await setConfirm(w, 'longenough');
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('SignupForm', () => {
  it('renders the redesigned card heading + submit', () => {
    const { w } = mountForm();
    expect(w.get('.authcard__title').text()).toBe('Create your account');
    expect(w.get('button[type="submit"]').text()).toContain('Create account');
  });

  it('blocks submit + shows all inline errors when empty', async () => {
    const { w, auth } = mountForm();
    const signup = vi.spyOn(auth, 'signup');
    await submit(w);
    await flushPromises();
    expect(signup).not.toHaveBeenCalled();
    expect(w.text()).toContain('Enter your email.');
    expect(w.text()).toContain('Choose a username.');
    expect(w.text()).toContain('Choose a password.');
  });

  /**
   * ui__webux CU-111 — the confirm arm checked mismatch before presence, so an
   * EMPTY box was told "Passwords do not match." — a lie about a field that was
   * never filled. Presence now wins; the mismatch copy is reserved for real
   * disagreements between the two boxes.
   */
  it('an empty confirm states it is required, not mismatched (ui__webux CU-111)', async () => {
    const { w, auth } = mountForm();
    const signup = vi.spyOn(auth, 'signup');
    await setEmail(w, 'n@b.c');
    await setUsername(w, 'nick');
    await setPassword(w, 'longenough');
    await submit(w);
    await flushPromises();
    expect(signup).not.toHaveBeenCalled();
    expect(w.text()).toContain('Confirm your password.');
    expect(w.text(), 'an empty box is never told it mismatches').not.toContain('Passwords do not match.');
  });

  /**
   * ui__webux CU-111 — editing a field clears its own message (mirrors the
   * login form's cure); untouched fields keep theirs.
   */
  it('editing a field clears its inline error (ui__webux CU-111)', async () => {
    const { w } = mountForm();
    await submit(w);
    await flushPromises();
    expect(w.text()).toContain('Enter your email.');
    await setEmail(w, 'n@b.c');
    expect(w.text()).not.toContain('Enter your email.');
    expect(w.text(), 'untouched fields keep their messages').toContain('Choose a username.');
  });

  it('rejects an invalid email format', async () => {
    const { w, auth } = mountForm();
    const signup = vi.spyOn(auth, 'signup');
    await setEmail(w, 'not-an-email');
    await setUsername(w, 'nick');
    await setPassword(w, 'longenough');
    await setConfirm(w, 'longenough');
    await submit(w);
    await flushPromises();
    expect(signup).not.toHaveBeenCalled();
    expect(w.text()).toContain('Enter a valid email address.');
  });

  it('rejects a username shorter than 3 characters', async () => {
    const { w, auth } = mountForm();
    const signup = vi.spyOn(auth, 'signup');
    await setEmail(w, 'n@b.c');
    await setUsername(w, 'ab');
    await setPassword(w, 'longenough');
    await setConfirm(w, 'longenough');
    await submit(w);
    await flushPromises();
    expect(signup).not.toHaveBeenCalled();
    expect(w.text()).toContain('Username must be at least 3 characters.');
  });

  it('rejects a password shorter than 8 characters', async () => {
    const { w, auth } = mountForm();
    const signup = vi.spyOn(auth, 'signup');
    await setEmail(w, 'n@b.c');
    await setUsername(w, 'nick');
    await setPassword(w, 'short');
    await setConfirm(w, 'short');
    await submit(w);
    await flushPromises();
    expect(signup).not.toHaveBeenCalled();
    expect(w.text()).toContain('Password must be at least 8 characters.');
  });

  it('rejects mismatched passwords', async () => {
    const { w, auth } = mountForm();
    const signup = vi.spyOn(auth, 'signup');
    await setEmail(w, 'n@b.c');
    await setUsername(w, 'nick');
    await setPassword(w, 'longenough');
    await setConfirm(w, 'different1');
    await submit(w);
    await flushPromises();
    expect(signup).not.toHaveBeenCalled();
    expect(w.text()).toContain('Passwords do not match.');
  });

  it('registers with trimmed values, emits success, and routes home on success', async () => {
    const { w, auth, push } = mountForm();
    const signup = vi.spyOn(auth, 'signup').mockResolvedValue(true);
    await setEmail(w, '  n@b.c ');
    await setUsername(w, '  nick ');
    await setPassword(w, 'longenough');
    await setConfirm(w, 'longenough');
    await submit(w);
    await flushPromises();
    expect(signup).toHaveBeenCalledWith('n@b.c', 'nick', 'longenough');
    expect(w.emitted('success')).toHaveLength(1);
    expect(push).toHaveBeenCalledWith('/app');
  });

  // R13-15: the inline banner is the SOLE failure surface — the duplicate
  // error toast was removed (users saw the same string twice).
  it('shows the error banner ONLY — no toast — when registration fails', async () => {
    const { w, auth, toasts } = mountForm();
    const toastErr = vi.spyOn(toasts, 'error');
    vi.spyOn(auth, 'signup').mockImplementation(async () => {
      auth.error = 'Email already taken.';
      return false;
    });
    await fillValid(w);
    await submit(w);
    await flushPromises();
    expect(w.get('[role="alert"]').text()).toContain('Email already taken.');
    expect(toastErr).not.toHaveBeenCalledWith('Email already taken.');
  });

  // W4 error-code doctrine (mirroring LoginForm.test.ts): a registered wire code
  // localizes through the contracts catalog for the configured locale; the
  // server's English text is only ever the fallback for code-less failures
  // (previous test).
  it('renders the LOCALIZED catalog message, not the server text, for a registered error code (es)', async () => {
    const { w, auth, toasts } = mountForm({ config: { locale: 'es' } });
    const toastErr = vi.spyOn(toasts, 'error');
    vi.spyOn(auth, 'signup').mockImplementation(async () => {
      auth.error = 'Registration refused by server';
      auth.errorCode = 'auth.signups_disabled'; // real server register rejection (403)
      return false;
    });
    await fillValid(w);
    await submit(w);
    await flushPromises();
    const localized = ERROR_MESSAGES.es['auth.signups_disabled'];
    expect(w.get('[role="alert"]').text()).toContain(localized);
    expect(w.get('[role="alert"]').text()).not.toContain('Registration refused by server');
    expect(toastErr).not.toHaveBeenCalledWith(localized);
  });

  // End-to-end: a REAL rejected signup (fetch-level 403 `{error, code}` envelope)
  // flows through the actual store → ApiError → parseErrorCode → catalog path —
  // direct `auth.errorCode = ...` seeding alone would not prove the wiring.
  // The stub must be installed BEFORE mountForm — ApiClient binds globalThis.fetch
  // at construction. Stale-code clearing across attempts is pinned store-side in
  // useAuthStore.test.ts and is deliberately not duplicated here.
  it('localizes an end-to-end rejected signup (real store path) into Spanish', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          Promise.resolve(
            new Response(
              JSON.stringify({
                error: 'Registration refused by server',
                code: 'auth.signups_disabled',
              }),
              {
                status: 403,
                headers: { 'content-type': 'application/json' },
              },
            ),
          ),
      ),
    );
    const { w, auth, toasts } = mountForm({ config: { locale: 'es' } });
    const toastErr = vi.spyOn(toasts, 'error');
    await fillValid(w);
    await submit(w);
    await flushPromises();
    const localized = ERROR_MESSAGES.es['auth.signups_disabled'];
    expect(auth.errorCode).toBe('auth.signups_disabled'); // set by the store's catch, not the test
    expect(w.get('[role="alert"]').text()).toContain(localized);
    expect(w.get('[role="alert"]').text()).not.toContain('Registration refused by server');
    expect(toastErr).not.toHaveBeenCalledWith(localized);
  });

  it('resolves the error code against the English catalog when no locale is configured', async () => {
    const { w, auth } = mountForm();
    vi.spyOn(auth, 'signup').mockImplementation(async () => {
      auth.error = 'Registration refused by server';
      auth.errorCode = 'auth.signups_disabled';
      return false;
    });
    await fillValid(w);
    await submit(w);
    await flushPromises();
    expect(w.get('[role="alert"]').text()).toContain(ERROR_MESSAGES.en['auth.signups_disabled']);
    expect(w.get('[role="alert"]').text()).not.toContain('Registration refused by server');
  });

  it('falls back to a generic banner when registration fails without a store error', async () => {
    const { w, auth, toasts } = mountForm();
    const toastErr = vi.spyOn(toasts, 'error');
    vi.spyOn(auth, 'signup').mockResolvedValue(false);
    await fillValid(w);
    await submit(w);
    await flushPromises();
    // The store stayed silent; the banner still renders the generic localized
    // message, and nothing reaches the toast queue.
    expect(w.get('[role="alert"]').text()).toContain('Couldn’t create your account. Please try again.');
    expect(toastErr).not.toHaveBeenCalled();
  });

  it('keeps the submit button focusable-but-blocked + shows the busy label while THIS form is in flight (CU-117 + S-design-012)', async () => {
    // S-design-012 recast: the busy state is the FORM's own `pending`, driven
    // through the real submit path — not a hand-set `auth.loading`. The CU-117
    // law itself (aria-disabled, never native disabled) is unchanged.
    const { w, auth } = mountForm();
    let settle: (ok: boolean) => void = () => {};
    vi.spyOn(auth, 'signup').mockImplementation(
      () => new Promise<boolean>((res) => { settle = res; }),
    );
    await fillValid(w);
    await submit(w);
    await flushPromises();
    const btn = w.get('button[type="submit"]');
    // Button law (CU-117): aria-disabled, not native disabled — focus on a
    // mid-submit button must survive the loading flip.
    expect(btn.attributes('disabled')).toBeUndefined();
    expect(btn.attributes('aria-disabled')).toBe('true');
    expect(btn.text()).toContain('Creating account');
    settle(true);
    await flushPromises();
  });

  /**
   * S-design-012 (ui-design-016) — the per-action ownership pins (mirrors
   * LoginForm.test.ts; see the doctrine notes there).
   */
  it('an unrelated store auth.error never paints the signup box (S-design-012)', async () => {
    const { w, auth } = mountForm();
    auth.error = 'Server unreachable';
    auth.errorCode = 'unauthorized';
    await flushPromises();
    expect(w.find('[role="alert"]').exists(), 'the signup box stays empty').toBe(false);
    expect(auth.error, 'stays on the store for the global chrome').toBe('Server unreachable');
  });

  it('the banner keeps the message THIS form snapshotted when an unrelated error lands later (S-design-012)', async () => {
    const { w, auth } = mountForm();
    vi.spyOn(auth, 'signup').mockImplementation(async () => {
      auth.error = 'Email already taken.';
      return false;
    });
    await fillValid(w);
    await submit(w);
    await flushPromises();
    expect(w.get('[role="alert"]').text()).toContain('Email already taken.');
    auth.error = 'Server unreachable';
    auth.errorCode = null;
    await flushPromises();
    const banner = w.get('[role="alert"]');
    expect(banner.text()).toContain('Email already taken.');
    expect(banner.text(), 'no live re-read of the global error').not.toContain('Server unreachable');
  });

  it('a sibling LoginForm in flight does not spin or block this Create-account button (S-design-012)', async () => {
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
    const sibling = mount(LoginForm, {
      global: { plugins: [siblingRouter], provide: { phlixConfig: null } },
    });
    wrappers.push(sibling);
    await sibling.get('input[name="identifier"]').setValue('jane');
    await sibling.get('input[type="password"]').setValue('pw');
    await sibling.get('form').trigger('submit');
    await flushPromises();
    expect(auth.loading, 'the store action is genuinely in flight').toBe(true);
    // The submitting form spins; this one does not (the old binding would have
    // said 'Creating account' + aria-busy here).
    const btn = w.get('button[type="submit"]');
    expect(btn.text()).toContain('Create account');
    expect(btn.attributes('aria-busy')).toBeUndefined();
    expect(sibling.get('button[type="submit"]').text()).toContain('Signing in');
    // The rejection lands ONLY in the submitting form's box.
    resolveFetch(
      new Response(JSON.stringify({ error: 'Invalid credentials', code: 'unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    );
    await flushPromises();
    expect(sibling.get('[role="alert"]').text()).toContain(ERROR_MESSAGES.en.unauthorized);
    expect(w.find('[role="alert"]').exists(), 'this box stays clean').toBe(false);
  });

  it('a signup that THROWS still clears pending AND shows the banner (finally-arm stuck-state law, S-design-012)', async () => {
    const { w, auth } = mountForm();
    vi.spyOn(auth, 'signup').mockRejectedValue(new Error('client exploded'));
    await fillValid(w);
    await submit(w);
    await flushPromises();
    const btn = w.get('button[type="submit"]');
    expect(btn.text(), 'pending cleared in the finally arm').toContain('Create account');
    expect(btn.attributes('aria-busy')).toBeUndefined();
    expect(w.get('[role="alert"]').text()).toContain('Couldn’t create your account. Please try again.');
  });

  /**
   * S-design-012 (ui-design-022) — the focus rescue, driven through the REAL
   * submit handler (S-shell-033 behavioral law). The invalid field is NOT the
   * first one here (email/username/password are valid); the caret must land on
   * the confirm box, not the submit button and not an earlier field.
   */
  it('a rejected submit focuses the CONFIRM field when it is the invalid one (S-design-012)', async () => {
    const { w, auth } = mountForm({ attach: true });
    const signup = vi.spyOn(auth, 'signup');
    await setEmail(w, 'n@b.c');
    await setUsername(w, 'nick');
    await setPassword(w, 'longenough');
    await submit(w); // confirm empty → invalid
    expect(signup).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(w.get('input[placeholder="Repeat your password"]').element);
  });

  it('a rejected submit focuses the EMAIL field when the first field is the invalid one (focus target differs, S-design-012)', async () => {
    const { w, auth } = mountForm({ attach: true });
    const signup = vi.spyOn(auth, 'signup');
    await setUsername(w, 'nick');
    await setPassword(w, 'longenough');
    await setConfirm(w, 'longenough');
    await submit(w); // email empty → first invalid wins
    expect(signup).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(w.get('input[type="email"]').element);
  });

  /**
   * S-design-012 structural companion (paired with the behavioral pins above):
   * the global error refs stay session-status-owned — the forms READ them only
   * inside their own submit snapshot, never write them, and the banner never
   * live-reads them.
   */
  describe('architecture: the form owns its submit state', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const formSrc = readFileSync(join(here, 'SignupForm.vue'), 'utf8');

    it('SignupForm.vue never writes the store error refs', () => {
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

  it('does not render the oauth divider/region unless a #oauth slot is provided', () => {
    const without = mountForm();
    expect(without.w.find('.signup__oauth').exists()).toBe(false);

    const withSlot = mountForm({ slots: { oauth: '<button class="sso">SSO</button>' } });
    expect(withSlot.w.find('.signup__oauth .sso').exists()).toBe(true);
    expect(withSlot.w.text()).toContain('or continue with');
  });

  it('links to the login route', () => {
    const { w } = mountForm();
    expect(w.get('.signup__link').attributes('href')).toBe('/app/login');
  });
});
