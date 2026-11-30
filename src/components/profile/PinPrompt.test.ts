/**
 * S-ui-once-04 (phlix-ui-once-006) — PinPrompt ceremony unit surface.
 *
 * Drives the real component over a fetch double: 200 emits `verified` and
 * closes; 403 shows the server's localized word and STAYS OPEN (entry blocked,
 * no emit); 409 emits `no-pin` and closes; 429 shows the throttle word; cancel
 * closes without a wire call at all.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import PinPrompt from './PinPrompt.vue';
import { isRoute } from '../../test/route-match';

const PROFILE_ID = 'p2';
const VERIFY = (u: string, m: string): boolean =>
  m === 'POST' && isRoute(u, `/api/v1/profiles/${PROFILE_ID}/pin/verify`);

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function stub(handle: () => Response | Promise<Response>) {
  const calls: Array<{ url: string; method: string; body?: string }> = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: unknown, init?: { method?: string; body?: string }) => {
      const u = String(url);
      const m = (init?.method ?? 'GET').toUpperCase();
      calls.push({ url: u, method: m, body: init?.body });
      if (VERIFY(u, m)) return handle();
      throw new Error(`unstubbed ${m} ${u}`);
    }),
  );
  return calls;
}

function mountPrompt() {
  return mount(PinPrompt, {
    props: { modelValue: true, profileId: PROFILE_ID, profileName: 'Kids' },
    global: { plugins: [createPinia()] },
    attachTo: document.body,
  });
}

/** The Modal teleports its panel to body: query the live DOM, not the wrapper. */
function field(): HTMLInputElement {
  const el = document.querySelector<HTMLInputElement>('[data-testid="pin-prompt-input"]');
  if (!el) throw new Error('PIN field missing from the document');
  return el;
}

function submitButton(): HTMLButtonElement {
  const btn = document.querySelector<HTMLButtonElement>('.pin-prompt button[type="submit"]');
  if (!btn) throw new Error('submit button missing');
  return btn;
}

async function typePin(pin: string): Promise<void> {
  const input = field();
  input.value = pin;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await flushPromises();
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  localStorage.setItem('access_token', 'AT');
  document.body.innerHTML = '';
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('PinPrompt (S-ui-once-04)', () => {
  it('renders the named hint and starts with submit disabled', async () => {
    stub(() => jsonResponse({ verified: true }));
    mountPrompt();
    await flushPromises();
    expect(document.body.textContent).toContain('Enter the PIN for “Kids” to continue.');
    expect(submitButton().disabled).toBe(true);
  });

  it('a 200 closes the prompt and emits verified', async () => {
    const calls = stub(() => jsonResponse({ verified: true }));
    const w = mountPrompt();
    await flushPromises();
    await typePin('1234');
    submitButton().click();
    await flushPromises();
    expect(calls.some((c) => VERIFY(c.url, c.method))).toBe(true);
    expect(calls.find((c) => VERIFY(c.url, c.method))?.body).toContain('"pin"');
    expect(w.emitted('verified')).toHaveLength(1);
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual([false]);
  });

  it('a 403 shows the mismatch word, keeps the prompt open, and emits nothing', async () => {
    stub(() => jsonResponse({ error: 'That PIN is not correct.', code: 'profile.pin_mismatch' }, false, 403));
    const w = mountPrompt();
    await flushPromises();
    await typePin('0000');
    submitButton().click();
    await flushPromises();
    const error = document.querySelector('[data-testid="pin-prompt-error"]');
    expect(error?.textContent).toContain('That PIN is not correct.');
    expect(field()).not.toBeNull(); // still open for a retry
    expect(w.emitted('verified')).toBeUndefined();
  });

  it('a 409 emits no-pin and closes (the parent routes to the set-PIN surface)', async () => {
    stub(() =>
      jsonResponse({ error: 'This profile has no PIN configured to verify.', code: 'profile.no_pin' }, false, 409),
    );
    const w = mountPrompt();
    await flushPromises();
    await typePin('1234');
    submitButton().click();
    await flushPromises();
    expect(w.emitted('no-pin')).toHaveLength(1);
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual([false]);
    expect(w.emitted('verified')).toBeUndefined();
  });

  it('a 429 shows the throttle word and keeps the prompt open', async () => {
    stub(() => jsonResponse({ error: 'Too Many Requests', code: 'rate_limited' }, false, 429));
    const w = mountPrompt();
    await flushPromises();
    await typePin('1234');
    submitButton().click();
    await flushPromises();
    expect(document.querySelector('[data-testid="pin-prompt-error"]')?.textContent).toContain('Too Many Requests');
    expect(field()).not.toBeNull();
    expect(w.emitted('verified')).toBeUndefined();
  });

  it('cancel closes without touching the verify endpoint', async () => {
    const calls = stub(() => jsonResponse({ verified: true }));
    const w = mountPrompt();
    await flushPromises();
    const cancel = Array.from(document.querySelectorAll<HTMLButtonElement>('.pin-prompt button')).find(
      (b) => b.textContent?.trim() === 'Cancel',
    );
    expect(cancel).toBeDefined();
    cancel!.click();
    await flushPromises();
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual([false]);
    expect(calls.length).toBe(0);
  });
});
