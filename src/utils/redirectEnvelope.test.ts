/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { beforeAll, describe, it, expect, vi } from 'vitest';
import { resolveRedirectEnvelope } from './redirectEnvelope';
import { loadErrorCatalog } from '../i18n/errors';

// phlix-ui-shell-026: the localized expectation below reads the `es` error
// catalog through the loader seam — prime it before any test runs.
beforeAll(async () => {
  await Promise.all(['es'].map((tag) => loadErrorCatalog(tag)));
});

describe('resolveRedirectEnvelope', () => {
  it('returns null with no envelope', () => {
    expect(resolveRedirectEnvelope({})).toBeNull();
  });
  it('prefers the localized catalog text for a registered code', () => {
    const r = resolveRedirectEnvelope({ error: 'Invalid credentials', code: 'auth.invalid_credentials' });
    expect(r).toMatchObject({ kind: 'error', code: 'auth.invalid_credentials' });
    expect(r?.message).toBe('The credentials you entered are not correct.');
  });
  it('localizes per locale', () => {
    const r = resolveRedirectEnvelope({ error: 'x', code: 'provider_unavailable' }, 'es');
    expect(r?.message).toBe('El proveedor de autenticación no está disponible. Inténtalo de nuevo más tarde.');
  });
  it('collapses an unmapped error to the generic sign-in-failed line (ui-design-007)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    // Unknown code + human text: the raw value never reaches the message.
    expect(resolveRedirectEnvelope({ error: 'Username taken', code: 'zzz.unknown' })?.message).toBe(
      'Sign-in failed. Please try again.',
    );
    // Human prose with no code at all: same collapse.
    expect(resolveRedirectEnvelope({ error: 'Passwords do not match' })?.message).toBe(
      'Sign-in failed. Please try again.',
    );
    // The raw value is console-logged for diagnosis.
    expect(warn.mock.calls.map((c) => c.join(' ')).join('\n')).toContain('Passwords do not match');
    warn.mockRestore();
  });
  it('localizes the generic sign-in-failed line per locale', () => {
    const r = resolveRedirectEnvelope({ error: 'arbitrary prose' }, 'es');
    expect(r?.message).toBe('El inicio de sesión falló. Inténtalo de nuevo.');
  });
  it('treats a bare OAuth code in error as the machine code', () => {
    const r = resolveRedirectEnvelope({ error: 'password_change_required' });
    expect(r?.code).toBe('auth.password_change_required');
    expect(r?.message).toBe('You must change your password before continuing.');
    expect(resolveRedirectEnvelope({ error: 'internal' })?.message).toBe('An unexpected error occurred.');
  });
  it('does not echo an unknown bare code as text', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(resolveRedirectEnvelope({ error: 'access_denied' })?.message).toBe(
      'Sign-in failed. Please try again.',
    );
    warn.mockRestore();
  });
  it('renders notice kind', () => {
    expect(resolveRedirectEnvelope({ notice: 'Account pending approval' })).toMatchObject({
      kind: 'notice', message: 'Account pending approval',
    });
  });
});
