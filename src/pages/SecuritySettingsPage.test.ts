/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia, type Pinia } from 'pinia';
import SecuritySettingsPage from './SecuritySettingsPage.vue';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import { ERROR_MESSAGES } from '../i18n/errors';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import { isRoute } from '../test/route-match';
// Source-copy pin precedent: src/__tests__/s524-debounce-pins.test.ts.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The three exact routes this page reads (`SecuritySettingsPage.vue:64`, `:81`,
 * `:101`, `:153`), plus the per-credential DELETE route.
 *
 * S193: matched with {@link isRoute} — the pathname must END WITH the route —
 * rather than substring. `u.includes('/api/v1/me/webauthn/credentials')` matched the
 * collection AND every per-credential DELETE url AND `…/credentials-MUTATED`, so one
 * branch answered three different routes and the endpoint assertions agreed with a
 * mutated path. The DELETE now matches the credential id the stub actually seeded.
 * `endsWith`, not `===`: a base legitimately prefixes the path on the hub.
 */
const CREDENTIALS_PATH = '/api/v1/me/webauthn/credentials';
const credentialPath = (id: string): string => `${CREDENTIALS_PATH}/${encodeURIComponent(id)}`;
const REGISTER_OPTIONS_PATH = '/api/v1/auth/webauthn/register/options';
const REGISTER_VERIFY_PATH = '/api/v1/auth/webauthn/register/verify';

interface Credential {
  credential_id: string;
  registered_at: number;
  device_type: 'platform' | 'cross-platform';
  counter?: number;
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' } as unknown as Headers,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function credential(over: Partial<Credential> = {}): Credential {
  return {
    credential_id: 'abcdefghijklmnopqrstuvwxyz012345',
    registered_at: 1700000000,
    device_type: 'cross-platform',
    ...over,
  };
}

/**
 * A fetch stub that routes by URL + method. `credentials` seeds the list GET;
 * `listError` fails it. Register/verify/delete resolve OK and are recorded so
 * the WebAuthn round-trip can be asserted.
 */
function stubFetch(opts: {
  credentials?: Credential[];
  listError?: boolean;
  /** Fail the collection GET with a wire envelope (real non-2xx JSON response). */
  listErrorBody?: { status: number; body: unknown };
  /** Fail the per-credential DELETE with a wire envelope. */
  deleteErrorBody?: { status: number; body: unknown };
  /** Fail the registration-options POST with a wire envelope. */
  registerOptionsErrorBody?: { status: number; body: unknown };
} = {}) {
  const fn = vi.fn((url: unknown, init?: RequestInit) => {
    const u = typeof url === 'string' ? url : '';
    const method = (init?.method ?? 'GET').toUpperCase();
    // DELETE addresses ONE credential — a different route from the collection, and
    // matched against the ids this stub actually seeded so a mutated path cannot
    // self-match.
    const target = (opts.credentials ?? []).find((c) => isRoute(u, credentialPath(c.credential_id)));
    if (method === 'DELETE' && target) {
      if (opts.deleteErrorBody) return Promise.resolve(jsonResponse(opts.deleteErrorBody.body, opts.deleteErrorBody.status));
      return Promise.resolve(jsonResponse({ success: true }));
    }
    if (isRoute(u, CREDENTIALS_PATH)) {
      if (opts.listError) return Promise.reject(new Error('creds down'));
      if (opts.listErrorBody) return Promise.resolve(jsonResponse(opts.listErrorBody.body, opts.listErrorBody.status));
      return Promise.resolve(jsonResponse({ credentials: opts.credentials ?? [] }));
    }
    if (isRoute(u, REGISTER_OPTIONS_PATH)) {
      if (opts.registerOptionsErrorBody) {
        return Promise.resolve(jsonResponse(opts.registerOptionsErrorBody.body, opts.registerOptionsErrorBody.status));
      }
      return Promise.resolve(jsonResponse({
        challenge: btoa('challenge-bytes'),
        user: { id: btoa('user-id') },
        excludeCredentials: [],
      }));
    }
    if (isRoute(u, REGISTER_VERIFY_PATH)) {
      return Promise.resolve(jsonResponse({ success: true }));
    }
    return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

function fakeCredential(): PublicKeyCredential {
  const response = {
    attestationObject: new Uint8Array([1, 2, 3]).buffer,
    clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
    getTransports: () => ['usb'],
  };
  return { id: 'newcred', type: 'public-key', response } as unknown as PublicKeyCredential;
}

/** The pinia the mounted page binds to — shared with setActivePinia so a test
 *  can seed `useAuthStore().user` before mount (S-pages-043). */
let pinia: Pinia;

function mountPage(): VueWrapper {
    return mount(SecuritySettingsPage, {
        global: {
            plugins: [pinia],
            provide: { apiBase: '' },
            stubs: {
                Icon: { props: ['name'], template: '<span class="icon" :data-icon="name" />' },
                Spinner: { template: '<span class="spinner" />' },
            },
        },
    });
}

/** Sign the page in as `uid` before mount; with no uid the meta store must
 *  stay write-skipped (S-pages-043: no fallback key before uid resolves). */
function signIn(uid = 'u1'): void {
    useAuthStore().user = { id: uid } as never;
}

/**
 * The shared ConfirmDialog (R13-05) renders inside a `<Modal>`, which teleports
 * to `document.body` — so its footer buttons are invisible to the page wrapper
 * and must be reached through the DOM directly.
 */
function dialogButton(affirmative: boolean): HTMLButtonElement {
  const buttons = Array.from(
    document.body.querySelectorAll<HTMLButtonElement>('.phlix-modal__footer button'),
  );
  const btn = affirmative
    ? buttons.find((b) => b.dataset.testid === 'confirm-dialog-affirmative')
    : buttons.find((b) => b.dataset.testid !== 'confirm-dialog-affirmative');
  if (!btn) throw new Error(`ConfirmDialog ${affirmative ? 'affirmative' : 'cancel'} button not found`);
  return btn;
}

async function clickDialogButton(affirmative: boolean): Promise<void> {
  dialogButton(affirmative).click();
  await flushPromises();
}

beforeEach(() => {
  pinia = createPinia();
  setActivePinia(pinia);
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SecuritySettingsPage', () => {
  it('loads credentials on mount and lists them with device type + label', async () => {
    const fetchFn = stubFetch({
      credentials: [credential({ device_type: 'platform', credential_id: 'PLATFORMabcdefghijklmnop' })],
    });
    const w = mountPage();
    await flushPromises();

    expect(isRoute(fetchFn.mock.calls[0][0], CREDENTIALS_PATH)).toBe(true);
    const items = w.findAll('.credential-item');
    expect(items).toHaveLength(1);
    // Platform authenticator → 'monitor' icon + "Platform authenticator" label.
    expect(items[0].find('.credential-item__icon .icon').attributes('data-icon')).toBe('monitor');
    expect(items[0].text()).toContain('Platform authenticator');
    w.unmount();
  });

  it('renders the security-key icon/label for cross-platform devices', async () => {
    stubFetch({ credentials: [credential({ device_type: 'cross-platform' })] });
    const w = mountPage();
    await flushPromises();
    const item = w.find('.credential-item');
    expect(item.find('.credential-item__icon .icon').attributes('data-icon')).toBe('key');
    expect(item.text()).toContain('Security key');
    w.unmount();
  });

  it('shows the empty state when no passkeys are registered', async () => {
    stubFetch({ credentials: [] });
    const w = mountPage();
    await flushPromises();
    expect(w.text()).toContain('No passkeys registered');
    w.unmount();
  });

  it('shows the error state when the credentials load fails', async () => {
    stubFetch({ listError: true });
    const w = mountPage();
    await flushPromises();
    expect(w.text()).toContain("Couldn’t load passkeys");
    w.unmount();
  });

  it('deletes a passkey after confirming in the shared dialog and toasts success', async () => {
    const fetchFn = stubFetch({ credentials: [credential({ credential_id: 'toDelete-abcdefghijklmnop' })] });
    const w = mountPage();
    await flushPromises();
    const toasts = useToastStore();
    const successSpy = vi.spyOn(toasts, 'success');

    // R13-05: the delete button ARMS the ConfirmDialog; nothing is sent until
    // the user affirms it.
    await w.find('.credential-item__delete').trigger('click');
    await flushPromises();
    expect(
      fetchFn.mock.calls.some((c) => (c[1] as RequestInit | undefined)?.method === 'DELETE'),
    ).toBe(false);
    expect(dialogButton(true).closest('.phlix-modal')).toBeTruthy();
    expect(document.body.textContent).toContain('Deleting this passkey is permanent');
    await clickDialogButton(true);

    const deleteCall = fetchFn.mock.calls.find(
      (c) => (c[1] as RequestInit | undefined)?.method === 'DELETE',
    );
    expect(deleteCall).toBeTruthy();
    expect(isRoute(deleteCall![0], credentialPath('toDelete-abcdefghijklmnop'))).toBe(true);
    expect(successSpy).toHaveBeenCalledWith('Passkey deleted.');
    w.unmount();
  });

  it('does NOT delete when the confirm dialog is dismissed', async () => {
    const fetchFn = stubFetch({ credentials: [credential()] });
    const w = mountPage();
    await flushPromises();

    await w.find('.credential-item__delete').trigger('click');
    await flushPromises();
    await clickDialogButton(false);
    expect(fetchFn.mock.calls.some((c) => (c[1] as RequestInit | undefined)?.method === 'DELETE')).toBe(false);
    w.unmount();
  });

  it('runs the full WebAuthn register round-trip: options → create → verify', async () => {
    const fetchFn = stubFetch({ credentials: [] });
    const createMock = vi.fn(async (_options: CredentialCreationOptions) => fakeCredential());
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: createMock },
      configurable: true,
    });
    const w = mountPage();
    await flushPromises();
    const toasts = useToastStore();
    const successSpy = vi.spyOn(toasts, 'success');

    // Footer "Add passkey" button.
    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();

    const urls = fetchFn.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => isRoute(u, REGISTER_OPTIONS_PATH))).toBe(true);
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(urls.some((u) => isRoute(u, REGISTER_VERIFY_PATH))).toBe(true);
    expect(successSpy).toHaveBeenCalledWith('Passkey registered.');
    w.unmount();
  });

  // R13-03 pins -------------------------------------------------------------

  it('sends the server-resolved real identity as user.name/displayName', async () => {
    const fn = vi.fn((url: unknown, init?: RequestInit) => {
      const u = typeof url === 'string' ? url : '';
      const method = (init?.method ?? 'GET').toUpperCase();
      if (isRoute(u, CREDENTIALS_PATH)) {
        return Promise.resolve(jsonResponse({ credentials: [] }));
      }
      if (isRoute(u, REGISTER_OPTIONS_PATH)) {
        return Promise.resolve(jsonResponse({
          challenge: btoa('challenge-bytes'),
          user: {
            id: btoa('user-id'),
            name: 'alice@example.com',
            displayName: 'Alice Example',
          },
          excludeCredentials: [],
        }));
      }
      if (isRoute(u, REGISTER_VERIFY_PATH) && method === 'POST') {
        return Promise.resolve(jsonResponse({ credential_id: 'newcred' }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    const createMock = vi.fn(async (_options: CredentialCreationOptions) => fakeCredential());
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: createMock },
      configurable: true,
    });
    const w = mountPage();
    await flushPromises();

    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();

    const call = createMock.mock.calls[0][0] as CredentialCreationOptions;
    const user = (call.publicKey as PublicKeyCredentialCreationOptions).user;
    expect(user.name).toBe('alice@example.com');
    expect(user.displayName).toBe('Alice Example');
    w.unmount();
  });

  it('omits authenticatorAttachment by default and honors an explicit choice', async () => {
    stubFetch({ credentials: [] });
    const createMock = vi.fn(async (_options: CredentialCreationOptions) => fakeCredential());
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: createMock },
      configurable: true,
    });
    const w = mountPage();
    await flushPromises();

    // Default: "Let device decide" — NO authenticatorAttachment constraint.
    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();
    let options = createMock.mock.calls[0][0] as CredentialCreationOptions;
    let selection = (options.publicKey as PublicKeyCredentialCreationOptions).authenticatorSelection;
    expect(selection).toBeDefined();
    expect(selection && 'authenticatorAttachment' in selection).toBe(false);

    // Explicit: "Device passkey" → platform.
    const radios = w.findAll('input[name="passkey-attachment"]');
    expect(radios).toHaveLength(3);
    await radios[1].setValue('platform');
    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();
    options = createMock.mock.calls[1][0] as CredentialCreationOptions;
    selection = (options.publicKey as PublicKeyCredentialCreationOptions).authenticatorSelection;
    expect(selection?.authenticatorAttachment).toBe('platform');
    w.unmount();
  });

  it('shows a neutral status line when registration is cancelled (NotAllowedError)', async () => {
    stubFetch({ credentials: [] });
    const cancelled = new Error('The operation was aborted by the user.');
    cancelled.name = 'NotAllowedError';
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: async () => { throw cancelled; } },
      configurable: true,
    });
    const w = mountPage();
    await flushPromises();
    const toasts = useToastStore();
    const errorSpy = vi.spyOn(toasts, 'error');

    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();

    expect(w.find('.security-settings-page__status').text())
      .toBe('Registration was cancelled or timed out — try again.');
    expect(errorSpy).not.toHaveBeenCalled();
    w.unmount();
  });

  it('renders a stored nickname in the list and falls back to kind "Passkey" for null device_type', async () => {
    signIn();
    localStorage.setItem(
      'phlix.passkey-meta.u1',
      JSON.stringify({ abcdefghijklmnopqrstuvwxyz012345: { nickname: 'Work laptop' } }),
    );
    stubFetch({ credentials: [credential({ device_type: null as unknown as Credential['device_type'] })] });
    const w = mountPage();
    await flushPromises();

    const item = w.find('.credential-item');
    expect(item.text()).toContain('Work laptop');
    // Server stores device_type NULL today; without local kind metadata the
    // honest label is 'Passkey', never 'Security key'.
    expect(item.text()).toContain('Passkey');
    expect(item.text()).not.toContain('Security key');
    w.unmount();
  });

  it('stores the chosen nickname against the credential id echoed by verify', async () => {
    const fn = vi.fn((url: unknown, init?: RequestInit) => {
      const u = typeof url === 'string' ? url : '';
      const method = (init?.method ?? 'GET').toUpperCase();
      if (isRoute(u, CREDENTIALS_PATH)) {
        return Promise.resolve(jsonResponse({ credentials: [] }));
      }
      if (isRoute(u, REGISTER_OPTIONS_PATH)) {
        return Promise.resolve(jsonResponse({
          challenge: btoa('challenge-bytes'),
          user: { id: btoa('user-id') },
          excludeCredentials: [],
        }));
      }
      if (isRoute(u, REGISTER_VERIFY_PATH) && method === 'POST') {
        return Promise.resolve(jsonResponse({ credential_id: 'echoed-cred-id' }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: async () => fakeCredential() },
      configurable: true,
    });
    signIn();
    const w = mountPage();
    await flushPromises();

    await w.find('.register-form__input').setValue('Phone passkey');
    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();

    const raw = localStorage.getItem('phlix.passkey-meta.u1');
    expect(raw).toBeTruthy();
    const meta = JSON.parse(raw!) as Record<string, { nickname?: string }>;
    expect(meta['echoed-cred-id']?.nickname).toBe('Phone passkey');
    w.unmount();
  });
});

// ── Wire-error survivor law (REVIEW-UI-MIN2W follow-on, ui behavior wave-6) ──
// The credentials loader + the delete toast rendered the RAW server `error`
// text (SqlSTATE-style relay prose) exactly like pre-cure SearchPage. Registered
// codes localize through the contracts catalog; raw text never survives.
describe('SecuritySettingsPage — wire-error survivor law', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  it('localizes a code-carrying ApiError on the credentials loader', async () => {
    stubFetch({ listErrorBody: { status: 503, body: { error: RAW, code: 'server.offline' } } });
    const w = mountPage();
    await flushPromises();
    expect(w.text()).toContain(ERROR_MESSAGES.en['server.offline']);
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });

  it('drops raw server text for a code-less ApiError (generic line)', async () => {
    stubFetch({ listErrorBody: { status: 500, body: { error: RAW } } });
    const w = mountPage();
    await flushPromises();
    expect(w.text()).toContain('Couldn’t load credentials');
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });

  it('routes a code-carrying delete rejection through the catalog', async () => {
    stubFetch({
      credentials: [credential({ credential_id: 'survivorDelete0123456789' })],
      deleteErrorBody: { status: 503, body: { error: RAW, code: 'server.offline' } },
    });
    const w = mountPage();
    await flushPromises();
    const toasts = useToastStore();
    await w.find('.credential-item__delete').trigger('click');
    await flushPromises();
    await clickDialogButton(true);
    await flushPromises();
    expect(
      toasts.toasts.some((t) => t.tone === 'error' && t.message === ERROR_MESSAGES.en['server.offline']),
    ).toBe(true);
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message.includes('SQLSTATE'))).toBe(false);
    w.unmount();
  });

  it('localizes a code-carrying registration-options failure (third arm)', async () => {
    stubFetch({ registerOptionsErrorBody: { status: 503, body: { error: RAW, code: 'server.offline' } } });
    const w = mountPage();
    await flushPromises();
    const toasts = useToastStore();
    const register = w.findAll('button').find((b) => b.text().toLowerCase().includes('add passkey'));
    expect(register).toBeTruthy();
    await register!.trigger('click');
    await flushPromises();
    expect(
      toasts.toasts.some((t) => t.tone === 'error' && t.message === ERROR_MESSAGES.en['server.offline']),
    ).toBe(true);
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message.includes('SQLSTATE'))).toBe(false);
    w.unmount();
  });
});

// ── S-ui-pages-47 — passkey meta hardening + string-copy currency ─────────
// pages-036a: localStorage meta is untrusted; corrupted entries are filtered
// at load. pages-036b: registration base64 encodes in 0x8000-byte chunks so a
// 100k+-argument spread RangeError is structurally impossible. pages-053/054:
// ellipsis glyph + concise toast voice, pinned at source level (the s524
// readFileSync pin precedent).
describe('SecuritySettingsPage — corrupted passkey meta is filtered at load (pages-036a)', () => {
  it('drops bad-shaped meta entries and keeps well-formed ones', async () => {
    signIn();
    localStorage.setItem(
      'phlix.passkey-meta.u1',
      JSON.stringify({
        goodCredAAA111: { nickname: 'Good laptop', attachment: 'platform' },
        badNumNickBBB222: { nickname: 42 },
        badObjNickCCC333: { nickname: { nested: true } },
        badNullEntryDDD444: null,
      }),
    );
    stubFetch({
      credentials: [
        credential({ credential_id: 'goodCredAAA111', device_type: null as unknown as Credential['device_type'] }),
        credential({ credential_id: 'badNumNickBBB222', device_type: null as unknown as Credential['device_type'] }),
        credential({ credential_id: 'badObjNickCCC333', device_type: null as unknown as Credential['device_type'] }),
        credential({ credential_id: 'badNullEntryDDD444', device_type: null as unknown as Credential['device_type'] }),
      ],
    });
    const w = mountPage();
    await flushPromises();

    const items = w.findAll('.credential-item');
    expect(items).toHaveLength(4);

    // Well-formed entry survives BOTH fields: validated nickname renders as the
    // title and the validated 'platform' attachment drives the honest kind.
    expect(items[0].text()).toContain('Good laptop');
    expect(items[0].text()).toContain('Platform authenticator');

    // Corrupted entries were dropped: each falls back to the id-truncated
    // title, and no bad-shape value reaches the render path.
    expect(items[1].text()).not.toContain('42');
    expect(items[1].text()).toContain('badNumNickBBB222…');
    expect(items[2].text()).not.toContain('[object Object]');
    expect(items[2].text()).toContain('badObjNickCCC333…');
    expect(items[3].text()).toContain('badNullEntryDDD444…');
    w.unmount();
  });
});

// ── S-pages-043 (ui-pages-059) — no passkey-meta persistence before uid ────
// The meta store is keyed per account, and the account id is not on disk the
// instant the page mounts. The old code fell back to a uid-less shared key, so
// a nickname saved in that window attached to whichever profile read that key
// next on a browser used by several accounts. The write path is now SKIPPED
// (not fallback-keyed) until uid resolves; the in-session metaMap still
// carries the label so the current page keeps working.
describe('SecuritySettingsPage — passkey meta is never persisted before the uid resolves (S-pages-043)', () => {
  /** List GET seeds the echoed credential; verify POST echoes its id. */
  function stubRegisterEcho(): void {
    const fn = vi.fn((url: unknown, init?: RequestInit) => {
      const u = typeof url === 'string' ? url : '';
      const method = (init?.method ?? 'GET').toUpperCase();
      if (isRoute(u, CREDENTIALS_PATH)) {
        return Promise.resolve(jsonResponse({
          credentials: [credential({
            credential_id: 'echoed-cred-id',
            device_type: null as unknown as Credential['device_type'],
          })],
        }));
      }
      if (isRoute(u, REGISTER_OPTIONS_PATH)) {
        return Promise.resolve(jsonResponse({
          challenge: btoa('challenge-bytes'),
          user: { id: btoa('user-id') },
          excludeCredentials: [],
        }));
      }
      if (isRoute(u, REGISTER_VERIFY_PATH) && method === 'POST') {
        return Promise.resolve(jsonResponse({ credential_id: 'echoed-cred-id' }));
      }
      return Promise.reject(new Error(`Unexpected fetch URL: ${u}`));
    });
    vi.stubGlobal('fetch', fn);
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: async () => fakeCredential() },
      configurable: true,
    });
  }

  function metaKeys(): string[] {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith('phlix.passkey-meta')) keys.push(k);
    }
    return keys;
  }

  async function registerWithNickname(): Promise<VueWrapper> {
    stubRegisterEcho();
    const w = mountPage();
    await flushPromises();
    await w.find('.register-form__input').setValue('Shared-browser label');
    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();
    return w;
  }

  it('saves a nickname pre-uid under NO key at all — the label stays in-session', async () => {
    // No signIn(): auth.user is null for the whole flow.
    const w = await registerWithNickname();

    // The old fallback key must not be written, and no uid-keyed variant
    // either — the write path is skipped, not redirected.
    expect(localStorage.getItem('phlix.passkey-meta')).toBeNull();
    expect(metaKeys()).toEqual([]);

    // The label still renders for this page view (metaMap carries it), so the
    // skip is invisible to the user mid-session.
    expect(w.find('.credential-item').text()).toContain('Shared-browser label');
    w.unmount();
  });

  it('saves the same nickname post-uid under phlix.passkey-meta.<uid>', async () => {
    signIn('u1');
    const w = await registerWithNickname();

    const raw = localStorage.getItem('phlix.passkey-meta.u1');
    expect(raw).toBeTruthy();
    const meta = JSON.parse(raw!) as Record<string, { nickname?: string }>;
    expect(meta['echoed-cred-id']?.nickname).toBe('Shared-browser label');
    // Only the uid-keyed entry exists — no shared fallback alongside it.
    expect(metaKeys()).toEqual(['phlix.passkey-meta.u1']);
    w.unmount();
  });
});

describe('SecuritySettingsPage — registration encoding is chunked, not spread (pages-036b)', () => {
  it('encodes a 200,000-byte attestationObject base64-identical to a chunked reference', async () => {
    // 200k exceeds the measured V8 full-spread RangeError threshold
    // (131,072 args crash, 100,000 pass) so a re-spread cannot silently ride
    // a too-small buffer.
    const bytes = new Uint8Array(200_000);
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = i % 256;

    const fn = stubFetch({ credentials: [] });
    const createMock = vi.fn(async (_options: CredentialCreationOptions) => {
      const response = {
        attestationObject: bytes.buffer,
        clientDataJSON: new Uint8Array([4, 5, 6]).buffer,
        getTransports: () => ['usb'],
      };
      return { id: 'bigcred', type: 'public-key', response } as unknown as PublicKeyCredential;
    });
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: createMock },
      configurable: true,
    });
    const w = mountPage();
    await flushPromises();

    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();

    // The verify POST body is the observable of `enc`: a pre-fix full-buffer
    // spread throws RangeError before the POST is ever issued.
    const verifyCall = fn.mock.calls.find((c) => {
      const u = typeof c[0] === 'string' ? c[0] : '';
      return (c[1] as RequestInit | undefined)?.method === 'POST' && isRoute(u, REGISTER_VERIFY_PATH);
    });
    expect(verifyCall).toBeTruthy();
    const posted = JSON.parse(String((verifyCall![1] as RequestInit).body)) as {
      credential: { attestationObject: string; clientDataJSON: string };
    };

    // Independent per-0x8000 reference computation over the same bytes.
    let reference = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      reference += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    expect(posted.credential.attestationObject).toBe(btoa(reference));
    expect(posted.credential.clientDataJSON).toBe(btoa('\u0004\u0005\u0006'));
    w.unmount();
  });
});

describe('SecuritySettingsPage — string-copy currency (pages-053/054)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const source = readFileSync(join(here, 'SecuritySettingsPage.vue'), 'utf8');

  // S-pages-010 (ui-pages-011) swept this page onto the `security.*` catalog
  // group, so the two copies these pins own no longer sit in the page source —
  // they live in the catalog, which is where the shipped string actually is
  // (same re-anchor the copySweepPins revealWarn pin documents for mcpTokens).
  it('uses the real ellipsis glyph in the two loading/status copies', () => {
    expect(source).toContain(":label=\"t('security.loading')\"");
    expect(source).toContain("t('security.starting')");
    expect(DEFAULT_MESSAGES.security.loading).toContain('Loading credentials…');
    expect(DEFAULT_MESSAGES.security.starting).toBe('Starting…');
    expect(DEFAULT_MESSAGES.security.loading).not.toContain('...');
    expect(DEFAULT_MESSAGES.security.starting).not.toContain('...');
  });

  it('keeps triple-dot out of every single-line string literal (JS spread seats excluded by construction)', () => {
    const offenders = source
      .split('\n')
      .flatMap((line) =>
        [...line.matchAll(/(["'])((?:(?!\1)[^\\]|\\.)*?)\1/g)].map((m) => m[2]),
      )
      .filter((literal) => literal.includes('...'));
    expect(offenders).toEqual([]);
  });

  it('speaks the concise toast voice — zero "successfully." anywhere', () => {
    expect(source).not.toMatch(/successfully\./);
    expect(DEFAULT_MESSAGES.security.deleteSuccess).toBe('Passkey deleted.');
    expect(DEFAULT_MESSAGES.security.registerSuccess).toBe('Passkey registered.');
    expect(source).toContain("t('security.deleteSuccess')");
    expect(source).toContain("t('security.registerSuccess')");
  });
});

// ── S-pages-015 (ui-pages-019) — register re-entry guard + terminal error arm ─
// The footer button's :disabled arms only after Vue re-renders, so a second
// click in the SAME tick reached handleRegister while the first round-trip was
// still in flight and started a parallel one. And the catch chain's
// `else if (e instanceof Error)` had no terminal arm: a non-Error rejection
// (string/undefined from the wire or a foreign shim) left the user staring at
// a spinner that simply stopped.
describe('SecuritySettingsPage — register re-entry guard + terminal error arm (S-pages-015)', () => {
  it('a second same-tick click does not start a parallel options→create round-trip', async () => {
    const fetchFn = stubFetch({ credentials: [] });
    const createMock = vi.fn(async (_options: CredentialCreationOptions) => fakeCredential());
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: createMock },
      configurable: true,
    });
    const w = mountPage();
    await flushPromises();

    // Both clicks dispatch in the same tick — before the :disabled attribute
    // has re-rendered — so the guard inside handleRegister is the only thing
    // that can reject the re-entry.
    const btn = w.find('.security-settings-page__card-footer button');
    void btn.trigger('click');
    void btn.trigger('click');
    await flushPromises();

    const optionCalls = fetchFn.mock.calls.filter(
      (c) => isRoute(typeof c[0] === 'string' ? c[0] : '', REGISTER_OPTIONS_PATH),
    );
    expect(optionCalls).toHaveLength(1);
    expect(createMock).toHaveBeenCalledTimes(1);
    w.unmount();
  });

  it('a non-Error rejection surfaces the generic classified line (terminal arm)', async () => {
    stubFetch({ credentials: [] });
    // A rejection that is NOT an Error instance — the shape the old
    // `else if (e instanceof Error)` chain swallowed whole.
    Object.defineProperty(globalThis.navigator, 'credentials', {
      value: { create: async () => { throw 'webauthn exploded'; } },
      configurable: true,
    });
    const w = mountPage();
    await flushPromises();
    const toasts = useToastStore();
    const errorSpy = vi.spyOn(toasts, 'error');

    await w.find('.security-settings-page__card-footer button').trigger('click');
    await flushPromises();

    // wireErrorLine's non-ApiError path routes a non-Error through errMessage's
    // fallback — the generic line, never the raw thrown value.
    expect(errorSpy).toHaveBeenCalledWith('Couldn’t register the passkey.');
    expect(
      toasts.toasts.some((t) => t.tone === 'error' && t.message.includes('webauthn exploded')),
    ).toBe(false);
    // The status slot stays empty: the toast is this arm's surface.
    expect(w.find('.security-settings-page__status').exists()).toBe(false);
    w.unmount();
  });
});
