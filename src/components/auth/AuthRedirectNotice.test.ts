/**
 * AuthRedirectNotice (S-ui-once-08 / phlix-ui-once-015) — direct render tests for
 * the redirect-envelope notice mounted by Login/Signup: kind→role/class mapping
 * (error = alert, notice = status), data-code custody for machine codes and its
 * ABSENCE for human-only text, catalog-first message resolution, the ui-design-007
 * collapse (an unmapped ?error= renders the generic sign-in-failed line; the raw
 * value never reaches DOM text), the OAuth bare-code alias path, and the
 * renders-nothing arm when the query carries no envelope.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, expect, it } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import AuthRedirectNotice from './AuthRedirectNotice.vue';

const stub = { template: '<div />' };

async function mountNotice(query: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:rest(.*)*', component: stub }],
  });
  await router.push(`/login${query}`);
  await router.isReady();
  const w = mount(AuthRedirectNotice, {
    global: { plugins: [router], provide: { phlixConfig: null } },
  });
  return { w, router };
}

const notice = (w: ReturnType<typeof mount>) => w.find('.auth-redirect');

describe('AuthRedirectNotice — redirect-carried auth envelope', () => {
  it('renders nothing when the query carries no envelope', async () => {
    const { w } = await mountNotice('');
    expect(notice(w).exists()).toBe(false);
  });

  it('error + registered code: alert role, error class, localized text, code carried as data-code', async () => {
    const { w } = await mountNotice('?error=Bad%20thing&code=auth.invalid_credentials');
    const n = notice(w);
    expect(n.exists()).toBe(true);
    expect(n.classes()).toContain('auth-redirect--error');
    expect(n.attributes('role')).toBe('alert');
    expect(n.text()).toBe('The credentials you entered are not correct.');
    expect(n.attributes('data-code')).toBe('auth.invalid_credentials');
  });

  it('unmapped human-text error: generic sign-in-failed line, alert role, raw value never in the DOM', async () => {
    const { w } = await mountNotice('?error=Passwords%20do%20not%20match');
    const n = notice(w);
    expect(n.text()).toBe('Sign-in failed. Please try again.');
    // ui-design-007: the raw ?error= value is logger-only — it must not ride
    // into any DOM text or attribute of the notice.
    expect(w.html()).not.toContain('Passwords do not match');
    expect(n.attributes('role')).toBe('alert');
    expect(n.attributes('data-code')).toBeUndefined();
  });

  it('notice kind: status role, notice class, verbatim human text', async () => {
    const { w } = await mountNotice('?notice=Account%20pending%20approval');
    const n = notice(w);
    expect(n.classes()).toContain('auth-redirect--notice');
    expect(n.attributes('role')).toBe('status');
    expect(n.text()).toBe('Account pending approval');
    expect(n.attributes('data-code')).toBeUndefined();
  });

  it('bare OAuth alias: ?error=password_change_required resolves through the registered code', async () => {
    const { w } = await mountNotice('?error=password_change_required');
    const n = notice(w);
    expect(n.attributes('data-code')).toBe('auth.password_change_required');
    expect(n.text()).toBe('You must change your password before continuing.');
  });

  it('unknown bare code never echoes as prose — generic sign-in-failed line, code still exposed as data', async () => {
    const { w } = await mountNotice('?error=access_denied');
    const n = notice(w);
    expect(n.text()).toBe('Sign-in failed. Please try again.');
    // The raw code rides only the data-code attribute and the console — never
    // the rendered sentence.
    expect(n.text()).not.toContain('access_denied');
    expect(n.attributes('data-code')).toBe('access_denied');
  });

  it('re-renders when the route query changes under the same mount', async () => {
    const { w, router } = await mountNotice('?error=Bad%20thing&code=auth.invalid_credentials');
    expect(notice(w).attributes('role')).toBe('alert');
    await router.push('/login?notice=Signed%20out');
    await flushPromises();
    const n = notice(w);
    expect(n.attributes('role')).toBe('status');
    expect(n.text()).toBe('Signed out');
  });
});
