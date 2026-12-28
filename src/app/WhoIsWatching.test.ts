/**
 * S82 — Who's-watching screen tests: three-state rendering off the REAL list
 * endpoint, tile choice hitting the REAL switch endpoint, busy/disabled
 * in-flight behavior, and the gate-closing contract (AC-1 / AC-3 / AC-4).
 *
 * S-ui-once-04 (phlix-ui-once-006): non-active picks now pass the PIN ceremony
 * before the switch verb exists on the wire. The existing switch-era tests keep
 * their meaning by driving the ceremony to 200 first (VERIFY routes below);
 * new tests pin the ceremony contract itself: wrong-PIN 403 shows the mismatch
 * word and BLOCKS entry (no /switch call), 409 profile.no_pin routes to the
 * set-PIN surface, cancel returns to the picker without switching, and the
 * active tile needs no ceremony (it is already the inside of the gate).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { beforeAll, describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory } from 'vue-router';
import type { Router } from 'vue-router';
import WhoIsWatching from './WhoIsWatching.vue';
import { useProfileStore } from '../stores/useProfileStore';
import { useAuthStore } from '../stores/useAuthStore';
import { isRoute } from '../test/route-match';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { ERROR_MESSAGES, loadErrorCatalog } from '../i18n/errors';

// phlix-ui-shell-026: the localized expectation below reads the `es` error
// catalog through the loader seam — prime it before any test runs.
beforeAll(async () => {
  await Promise.all(['es'].map((tag) => loadErrorCatalog(tag)));
});
import { ES_MESSAGES } from '../i18n/locales/es';
import type { PhlixAppConfig } from './types';

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function row(id: string, name: string, isActive: boolean, avatarUrl: string | null = null) {
  return {
    id,
    user_id: 'u1',
    name,
    avatar_url: avatarUrl,
    is_active: isActive,
    is_admin: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  };
}

function switchBody(profileId: string | null, token: string) {
  return {
    access_token: token,
    refresh_token: `r-${token}`,
    profile_id: profileId,
    token_type: 'Bearer',
    expires_in: 3600,
    user: { id: 'u1', email: 'a@b.c', is_admin: false },
  };
}

const LIST = (u: string, m: string): boolean => m === 'GET' && isRoute(u, '/api/v1/profiles');
const SWITCH = (id: string) => (u: string, m: string): boolean =>
  m === 'POST' && isRoute(u, `/api/v1/profiles/${id}/switch`);
const VERIFY = (id: string) => (u: string, m: string): boolean =>
  m === 'POST' && isRoute(u, `/api/v1/profiles/${id}/pin/verify`);

function stub(routes: Array<{ match: (u: string, m: string) => boolean; handle: (init?: { body?: string }) => Response | Promise<Response> }>) {  const calls: Array<{ url: string; method: string }> = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: unknown, init?: { method?: string; body?: string }) => {
      const u = String(url);
      const m = (init?.method ?? 'GET').toUpperCase();
      calls.push({ url: u, method: m });
      for (const r of routes) if (r.match(u, m)) return r.handle(init);
      throw new Error(`unstubbed ${m} ${u}`);
    }),
  );
  return calls;
}

function makeRouter(): Router {
  const stub = { template: '<div />' };
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/app', component: stub },
      { path: '/app/parental', name: 'parental', component: stub },
      { path: '/:rest(.*)*', component: stub },
    ],
  });
}

function mountScreen(router?: Router, config?: Pick<PhlixAppConfig, 'messages' | 'locale'>) {
  return mount(WhoIsWatching, {
    global: {
      plugins: router ? [createPinia(), router] : [createPinia()],
      provide: config ? { phlixConfig: config } : {},
    },
  });
}

/* --- S-ui-once-04 ceremony drivers (Modal teleports to body) --- */

function promptInput(): HTMLInputElement {
  const el = document.querySelector<HTMLInputElement>('[data-testid="pin-prompt-input"]');
  if (!el) throw new Error('PIN prompt input not in the document');
  return el;
}

function promptOpen(): boolean {
  return document.querySelector('[data-testid="pin-prompt-input"]') !== null;
}

async function submitPin(pin: string): Promise<void> {
  const input = promptInput();
  input.value = pin;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await flushPromises();
  // Drive submission the same way a user does: click the form's submit button.
  // (A raw form.dispatchEvent(submit) on the teleported form does not reach the
  // component handler in these jsdom mounts — the standalone PinPrompt suite
  // proved the click path.)
  const submit = document.querySelector<HTMLButtonElement>(
    '.pin-prompt button[type="submit"], .pin-prompt button button[type="submit"]',
  );
  if (!submit) throw new Error('PIN prompt has no submit button');
  submit.click();
  await flushPromises();
}

async function clickPromptButton(label: string): Promise<void> {
  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.pin-prompt button, .pin-prompt button button'),
  );
  const button = buttons.find((b) => b.textContent?.trim() === label);
  if (!button) throw new Error(`PIN prompt has no visible ${label} button`);
  button.click();
  await flushPromises();
}

async function completeCeremony(pin = '1234'): Promise<void> {
  await submitPin(pin);
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  localStorage.setItem('access_token', 'AT');
  localStorage.setItem('refresh_token', 'RT');
  document.body.innerHTML = '';
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('WhoIsWatching (S82)', () => {
  it('shows the loading state while the first list read is in flight', async () => {
    let release!: () => void;
    stub([
      {
        match: LIST,
        handle: () =>
          new Promise<Response>((res) => {
            release = () => res(jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }));
          }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    expect(w.find('[data-testid="whos-loading"]').exists()).toBe(true);
    expect(w.find('.whos__grid').exists()).toBe(false);

    release();
    await flushPromises();
    expect(w.find('[data-testid="whos-loading"]').exists()).toBe(false);
    expect(w.findAll('.whos__tile')).toHaveLength(2);
  });

  it('renders error + Retry when the list fails, and Retry re-reads into tiles', async () => {
    let fail = true;
    stub([
      {
        match: LIST,
        handle: () =>
          fail
            ? jsonResponse({ message: 'profiles offline' }, false, 500)
            : jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    const err = w.find('[data-testid="whos-error"]');
    expect(err.exists()).toBe(true);
    // phlix-ui-shell-002: the raw server debug text ('profiles offline') is no
    // longer user-facing — an unregistered failure falls to the store's catalog
    // key, rendered through t(). (Pin flipped from the pre-fix raw-render law;
    // wireErrors arm-2 doctrine, same move as the S-ui-shell-03 flips.)
    expect(err.text()).toContain(DEFAULT_MESSAGES.profiles.loadError);
    expect(err.text()).not.toContain('profiles offline');

    fail = false;
    await err.find('button').trigger('click');
    await flushPromises();
    expect(w.find('[data-testid="whos-error"]').exists()).toBe(false);
    expect(w.findAll('.whos__tile')).toHaveLength(2);
  });

  it('renders one tile per profile from the real list with the active badge on the server-active row', async () => {
    stub([
      {
        match: LIST,
        handle: () => jsonResponse({ profiles: [row('p2', 'Kids', false), row('p1', 'Alice', true)] }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    expect(w.find('[data-testid="whos-tile-p2"]').text()).toContain('Kids');
    expect(w.find('[data-testid="whos-tile-p1"]').text()).toContain('Alice');
    expect(w.find('[data-testid="whos-tile-p1"] .whos__active-badge').exists()).toBe(true);
    expect(w.find('[data-testid="whos-tile-p2"] .whos__active-badge').exists()).toBe(false);
    // Initials fallback for avatar-less rows (design pillar: nothing renders blank).
    expect(w.find('[data-testid="whos-tile-p1"] .whos__avatar-initials').text()).toBe('AL');
  });

  it('choosing a tile runs the PIN ceremony, then POSTs the real switch endpoint, adopts the token, and closes the gate', async () => {
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      { match: SWITCH('p2'), handle: () => jsonResponse(switchBody('p2', 'AT-KIDS')) },
    ]);
    const w = mountScreen();
    await flushPromises();
    const store = useProfileStore();
    expect(store.gateOpen).toBe(true); // multi-profile, no choice yet

    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    // S-ui-once-04: the switch verb only fires after the ceremony verifies.
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(false);
    expect(promptOpen()).toBe(true);
    await completeCeremony();

    expect(calls.some((c) => VERIFY('p2')(c.url, c.method))).toBe(true);
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(true);
    expect(localStorage.getItem('access_token')).toBe('AT-KIDS');
    expect(store.activeProfileId).toBe('p2');
    expect(store.gateOpen).toBe(false); // a server-confirmed switch closes the screen
  });

  it('a failed switch (after a verified PIN) keeps the screen open and surfaces the localized switch failure', async () => {
    stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      { match: SWITCH('p2'), handle: () => jsonResponse({ message: 'that profile is gone' }, false, 404) },
    ]);
    const w = mountScreen();
    await flushPromises();
    const store = useProfileStore();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    await completeCeremony();
    // phlix-ui-shell-002: a 404 with no registered code is unclassified — the
    // raw server text is dropped (wireErrors arm-2) and the store's catalog key
    // renders through t(). Pin flipped from the pre-fix raw-render law.
    expect(w.find('.whos__inline-error').text()).toContain(DEFAULT_MESSAGES.profiles.switchError);
    expect(w.find('.whos__inline-error').text()).not.toContain('that profile is gone');
    expect(store.gateOpen).toBe(true); // never closes on a lie
    expect(localStorage.getItem('access_token')).toBe('AT'); // old token kept
  });

  // phlix-ui-shell-051: the old `switchingId !== null` binding greyed EVERY tile
  // mid-switch, contradicting the component's own law (a tile whose switch is in
  // flight is busy/disabled — ONE tile). This test encoded the blanket bug and
  // is flipped to the cure: only the in-flight tile is disabled.
  it('mid-switch only the in-flight tile is disabled; the others stay enabled', async () => {
    let release!: () => void;
    stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      {
        match: SWITCH('p2'),
        handle: () =>
          new Promise<Response>((res) => {
            release = () => res(jsonResponse(switchBody('p2', 'AT2')));
          }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    await completeCeremony();
    const disabled = (id: string) =>
      (w.find(`[data-testid="whos-tile-${id}"]`).element as HTMLButtonElement).disabled;
    // In-flight tile busy: true at base too — accumulation guard.
    expect(disabled('p2')).toBe(true);
    // The cure itself: RED at base (blanket disable made this true).
    expect(disabled('p1')).toBe(false);
    // Busy-class binding unchanged by the cure: it decorates only the in-flight
    // tile (also true at base — accumulation guard with teeth on class deletion).
    expect(w.find('[data-testid="whos-tile-p2"]').classes()).toContain('whos__tile--busy');
    expect(w.find('[data-testid="whos-tile-p1"]').classes()).not.toContain('whos__tile--busy');
    release();
    await flushPromises();
    expect(disabled('p1')).toBe(false);
    expect(disabled('p2')).toBe(false);
  });

  it('the keyboard walk finds focusable candidates mid-switch (phlix-ui-shell-051)', async () => {
    let release!: () => void;
    stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      {
        match: SWITCH('p2'),
        handle: () =>
          new Promise<Response>((res) => {
            release = () => res(jsonResponse(switchBody('p2', 'AT2')));
          }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    await completeCeremony();
    // Same selector the focus walk uses (:56-58 of the component): at base the
    // blanket disable emptied it, so a mid-switch walk found nothing to focus.
    const focusable = w.element.querySelectorAll('.whos__tile:not([disabled])');
    expect(focusable).toHaveLength(1);
    expect((focusable[0] as HTMLElement).getAttribute('data-testid')).toBe('whos-tile-p1');
    release();
    await flushPromises();
  });

  it('choosing another tile mid-switch is a store-guarded no-op (accumulation guard)', async () => {
    // The :82 `switchingId !== null` early-return is the REAL double-pick defense
    // now that non-in-flight tiles stay clickable. Honest-pass at base (guard
    // pre-dates this step) — kept as a pin against its removal.
    let release!: () => void;
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      {
        match: SWITCH('p2'),
        handle: () =>
          new Promise<Response>((res) => {
            release = () => res(jsonResponse(switchBody('p2', 'AT2')));
          }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    await completeCeremony();
    await w.find('[data-testid="whos-tile-p1"]').trigger('click');
    await flushPromises();
    expect(calls.some((c) => SWITCH('p1')(c.url, c.method))).toBe(false);
    expect(calls.filter((c) => SWITCH('p2')(c.url, c.method))).toHaveLength(1);
    release();
    await flushPromises();
  });

  it('exposes itself as a modal dialog labelled by the screen title', async () => {
    stub([{ match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'A', true), row('p2', 'B', false)] }) }]);
    const w = mountScreen();
    await flushPromises();
    const dialog = w.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(dialog.attributes('aria-label')).toBe("Who’s watching?");
  });
});

describe('WhoIsWatching PIN ceremony (S-ui-once-04 / phlix-ui-once-006)', () => {
  it('choosing the ACTIVE profile needs no ceremony and no wire verb (store no-op closes the gate)', async () => {
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p1"]').trigger('click');
    await flushPromises();
    expect(promptOpen()).toBe(false);
    // switchTo() on the already-active profile is a documented client-side no-op
    // (no POST at all); the ceremony must not run for it either.
    expect(calls.some((c) => VERIFY('p1')(c.url, c.method))).toBe(false);
    expect(calls.some((c) => SWITCH('p1')(c.url, c.method))).toBe(false);
    expect(useProfileStore().gateOpen).toBe(false);
  });

  it('a non-active pick opens the PIN prompt BEFORE any switch verb reaches the wire', async () => {
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      { match: SWITCH('p2'), handle: () => jsonResponse(switchBody('p2', 'AT2')) },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    expect(promptOpen()).toBe(true);
    expect(document.body.textContent).toContain('Enter the PIN for “Kids” to continue.');
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(false);
    expect(calls.some((c) => VERIFY('p2')(c.url, c.method))).toBe(false);
  });

  it('wrong PIN shows the mismatch error and BLOCKS entry (no switch, prompt stays open for retry)', async () => {
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      {
        match: VERIFY('p2'),
        handle: (init) =>
          String(init?.body).includes('"0000"')
            ? jsonResponse({ error: 'That PIN is not correct.', code: 'profile.pin_mismatch' }, false, 403)
            : jsonResponse({ verified: true }),
      },
      { match: SWITCH('p2'), handle: () => jsonResponse(switchBody('p2', 'AT2')) },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();

    await submitPin('0000');

    const error = document.querySelector('[data-testid="pin-prompt-error"]');
    expect(error).not.toBeNull();
    expect(error?.textContent).toContain('That PIN is not correct.');
    // Blocks entry: the ceremony never reaches the switch verb…
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(false);
    // …and the prompt stays open for a retry.
    expect(promptOpen()).toBe(true);

    // Retry arm: the good PIN still completes the ceremony end-to-end.
    await completeCeremony('1234');
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(true);
  });

  it('409 profile.no_pin routes to the set-PIN surface instead of switching', async () => {
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      {
        match: VERIFY('p2'),
        handle: () =>
          jsonResponse({ error: 'This profile has no PIN configured to verify.', code: 'profile.no_pin' }, false, 409),
      },
      { match: SWITCH('p2'), handle: () => jsonResponse(switchBody('p2', 'AT2')) },
    ]);
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mountScreen(router);
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();

    await submitPin('1234');

    expect(push).toHaveBeenCalledWith({ name: 'parental', query: { profile: 'p2' } });
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(false);
    expect(promptOpen()).toBe(false);
  });

  it('cancel returns to the picker without switching', async () => {
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      { match: SWITCH('p2'), handle: () => jsonResponse(switchBody('p2', 'AT2')) },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    expect(promptOpen()).toBe(true);

    await clickPromptButton('Cancel');

    expect(promptOpen()).toBe(false);
    expect(calls.some((c) => VERIFY('p2')(c.url, c.method))).toBe(false);
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(false);
    expect(w.find('.whos__grid').exists()).toBe(true); // picker exactly where it was
    expect(useProfileStore().gateOpen).toBe(true);
  });

  it('the 429 throttle shape answers with the server word and keeps the ceremony open', async () => {
    const calls = stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      {
        match: VERIFY('p2'),
        handle: () => jsonResponse({ error: 'Too Many Requests', code: 'rate_limited' }, false, 429),
      },
      { match: SWITCH('p2'), handle: () => jsonResponse(switchBody('p2', 'AT2')) },
    ]);
    const w = mountScreen();
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();

    await submitPin('1234');

    const error = document.querySelector('[data-testid="pin-prompt-error"]');
    expect(error?.textContent).toContain('Too Many Requests');
    expect(calls.some((c) => SWITCH('p2')(c.url, c.method))).toBe(false);
    expect(promptOpen()).toBe(true);
  });
});

/**
 * phlix-ui-shell-002 (S-ui-shell-02) — the two-slot failure seam at the render
 * site. `useProfileStore` now exposes `errorCode` (registered wire code when
 * present, else the store's own catalog key); WhoIsWatching resolves it to
 * localized copy before display: chrome-key arms through `t()` (honoring a
 * consumer-supplied locale bundle), registered-code arms through
 * `errorCodeMessage` at the configured locale. Raw server text and raw machine
 * tokens never reach the pane — the flipped pins above convict the pre-fix
 * render law, the cases below convict the classification seam itself.
 */
describe('phlix-ui-shell-002 — WhoIsWatching renders failure copy by code', () => {
  it('the load-error pane renders the ES chrome copy when the app supplies the ES messages bundle', async () => {
    // Empty-message Error → errMessage falls back to the store's catalog key
    // copy, which resolves through the provided bundle: the pane must show the
    // Spanish sentence, never the English default.
    stub([{ match: LIST, handle: () => { throw new Error(''); } }]);
    const w = mountScreen(undefined, { messages: ES_MESSAGES });
    await flushPromises();
    const text = w.find('[data-testid="whos-error"] .whos__state-text').text();
    expect(text).toBe(ES_MESSAGES.profiles.loadError);
    expect(text).not.toBe(DEFAULT_MESSAGES.profiles.loadError);
  });

  it('the inline error renders the ES chrome copy for a silent switch failure', async () => {
    stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      { match: SWITCH('p2'), handle: () => { throw new Error(''); } },
    ]);
    const w = mountScreen(undefined, { messages: ES_MESSAGES });
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    await completeCeremony();
    expect(w.find('.whos__inline-error').text()).toBe(ES_MESSAGES.profiles.switchError);
  });

  it('a registered wire code renders the error-catalog copy at the configured locale, not the raw token', async () => {
    // 409 `profile.use_switch` (registered): the store keeps the EN server word
    // as the display fallback, but the pane classifies the code FIRST and
    // resolves it through the locale catalog — no English server sentence, no
    // token string.
    stub([
      { match: LIST, handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }) },
      { match: VERIFY('p2'), handle: () => jsonResponse({ verified: true }) },
      { match: SWITCH('p2'), handle: () => jsonResponse({ error: 'profile.use_switch', message: 'Raw refusal text.' }, false, 409) },
    ]);
    const w = mountScreen(undefined, { locale: 'es' });
    await flushPromises();
    await w.find('[data-testid="whos-tile-p2"]').trigger('click');
    await flushPromises();
    await completeCeremony();
    const text = w.find('.whos__inline-error').text();
    expect(text).toBe(ERROR_MESSAGES.es['profile.use_switch']);
    expect(text).not.toContain('profile.use_switch');
    expect(text).not.toContain('Raw refusal text.');
  });

  it('without any config the pane still renders the English catalog sentence (DEFAULT_MESSAGES identity)', async () => {
    // The acceptance law 'English message stays the DEFAULT_MESSAGES literal'
    // at the surface: outside an override the t() chain lands on the exact
    // sentence the store used to hard-code.
    stub([{ match: LIST, handle: () => { throw new Error(''); } }]);
    const w = mountScreen();
    await flushPromises();
    expect(w.find('[data-testid="whos-error"] .whos__state-text').text()).toBe(DEFAULT_MESSAGES.profiles.loadError);
  });
});

/**
 * ui-shell-055 (S-shell-044) — the error pane's remote escape hatch. The
 * no-onEscape law exists so a live picker cannot be Esc'd out of a choice it
 * demands; it never meant the FAILURE arm to be a dead-end. A remote-only
 * user (phlix-tizen-client's back button dispatches Escape at the trap
 * surface) whose list read failed has no tile to pick — so while `showError`
 * holds, Escape signs out, and a focusable Sign out button stands beside
 * Retry for layouts with no Escape key at all. Sign-out is delegated to
 * `useAuthStore.logout` (CU-118: the store is the sole navigation owner, the
 * same law UserMenu's sign-out arm pins).
 */
describe('phlix-ui-shell-055 — the error pane is escapable', () => {
  it('the error arm renders a focusable Sign out action beside Retry', async () => {
    stub([{ match: LIST, handle: () => jsonResponse({ message: 'profiles offline' }, false, 500) }]);
    const w = mountScreen();
    await flushPromises();
    const err = w.find('[data-testid="whos-error"]');
    expect(err.exists()).toBe(true);
    const signout = err.find('[data-testid="whos-signout"]');
    expect(signout.exists()).toBe(true);
    // A REAL button (not a text affordance): the D-pad/Tab walk lands on it.
    expect(signout.element.tagName).toBe('BUTTON');
    expect((signout.element as HTMLButtonElement).disabled).toBe(false);
    expect(signout.text()).toBe(DEFAULT_MESSAGES.shell.signOut);
  });

  it('clicking Sign out delegates to the auth store logout (one navigation owner)', async () => {
    stub([{ match: LIST, handle: () => jsonResponse({ message: 'profiles offline' }, false, 500) }]);
    const w = mountScreen();
    await flushPromises();
    const auth = useAuthStore();
    const logout = vi.spyOn(auth, 'logout').mockResolvedValue(undefined);
    await w.find('[data-testid="whos-signout"]').trigger('click');
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it('Escape while the error arm is shown signs out — the remote exit', async () => {
    stub([{ match: LIST, handle: () => jsonResponse({ message: 'profiles offline' }, false, 500) }]);
    const w = mountScreen();
    await flushPromises();
    expect(w.find('[data-testid="whos-error"]').exists()).toBe(true);
    const auth = useAuthStore();
    const logout = vi.spyOn(auth, 'logout').mockResolvedValue(undefined);
    // Same dispatch shape tizen's back-button uses at the live trap surface
    // (capture-phase document listener in useFocusTrap).
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it('Escape over the LOADED picker still does nothing (the M5 no-escape law stands)', async () => {
    stub([
      {
        match: LIST,
        handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    expect(w.findAll('.whos__tile')).toHaveLength(2);
    const auth = useAuthStore();
    const logout = vi.spyOn(auth, 'logout').mockResolvedValue(undefined);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(logout).not.toHaveBeenCalled();
  });

  it('the loaded picker renders no Sign out action (escape hatch is error-arm only)', async () => {
    stub([
      {
        match: LIST,
        handle: () => jsonResponse({ profiles: [row('p1', 'Alice', true), row('p2', 'Kids', false)] }),
      },
    ]);
    const w = mountScreen();
    await flushPromises();
    expect(w.find('[data-testid="whos-signout"]').exists()).toBe(false);
  });
});
