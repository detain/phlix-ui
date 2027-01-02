/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { beforeAll, describe, it, expect } from 'vitest';
import { libraryLoadErrorInfo } from './browseErrors';
import { ERROR_MESSAGES, ERROR_TITLES, loadErrorCatalog } from '../i18n/errors';
import { DEFAULT_MESSAGES } from '../i18n/messages';

// S-pages-023 (ui-pages-036): the generic title is now the CALLER's argument —
// BrowsePage passes `t('browse.loadErrorTitle')`. These tests hand it the same
// catalog value a mount would resolve for the default locale, so the pin reads
// the real source of the string instead of a second copy of it.
const GENERIC = DEFAULT_MESSAGES.browse.loadErrorTitle;

// phlix-ui-shell-026: the localized expectations below read the `es`/`ja`
// error catalogs through the loader seam — prime them before any test runs.
beforeAll(async () => {
  await Promise.all(['es', 'ja'].map((tag) => loadErrorCatalog(tag)));
});

describe('libraryLoadErrorInfo', () => {
  it('maps server.relay_unavailable to the "relay not connected" copy', () => {
    const info = libraryLoadErrorInfo('server.relay_unavailable', 'fallback', GENERIC);
    expect(info.title).toBe('Server relay not connected');
    expect(info.description).toContain("secure relay tunnel isn’t connected");
    // ignores the fallback when a code matched
    expect(info.description).not.toContain('fallback');
  });

  it('maps server.no_tunnel to the same "relay not connected" copy', () => {
    const info = libraryLoadErrorInfo('server.no_tunnel', 'fallback', GENERIC);
    expect(info.title).toBe('Server relay not connected');
    expect(info.description).toContain("secure relay tunnel isn’t connected");
  });

  it('maps server.offline to the offline copy', () => {
    const info = libraryLoadErrorInfo('server.offline', 'fallback', GENERIC);
    expect(info.title).toBe('Server offline');
    expect(info.description).toContain('offline');
    expect(info.description).not.toContain('fallback');
  });

  it('falls back to the generic title + the store message for an unknown code', () => {
    const info = libraryLoadErrorInfo('something.else', 'library list offline', GENERIC);
    expect(info.title).toBe(GENERIC);
    expect(info.description).toBe('library list offline');
  });

  it('falls back to the generic title + the store message when there is no code', () => {
    const info = libraryLoadErrorInfo(null, 'library list offline', GENERIC);
    expect(info.title).toBe(GENERIC);
    expect(info.description).toBe('library list offline');
  });

  // W4: the three EmptyState codes localize through the error catalog instead
  // of the English this file used to hardcode (the en values stay byte-identical).
  it('localizes title + description per locale for the relay codes', () => {
    const es = libraryLoadErrorInfo('server.no_tunnel', 'fallback', GENERIC, 'es');
    expect(es.title).toBe('Relé del servidor no conectado');
    expect(es.description).toContain('relay');
    expect(es.description).toBe(ERROR_MESSAGES.es['server.no_tunnel']);
    const ja = libraryLoadErrorInfo('server.offline', 'fallback', GENERIC, 'ja');
    expect(ja.title).toBe(ERROR_TITLES.ja['server.offline']);
    expect(ja.description).toBe(ERROR_MESSAGES.ja['server.offline']);
  });

  it('unknown codes keep the caller-supplied generic title + store message even with a locale', () => {
    const info = libraryLoadErrorInfo('something.else', 'a falhou tudo', GENERIC, 'pt_BR');
    expect(info.title).toBe(GENERIC);
    expect(info.description).toBe('a falhou tudo');
  });

  // S-pages-023 (ui-pages-036) — the defect itself. The helper used to build
  // `"Couldn’t load your libraries"` at module scope, so the registered-code
  // miss rendered in English for every locale. It now renders whatever title it
  // is handed: a localized caller cannot be overridden by a private literal,
  // because there is no literal left to override with.
  it('the fallback arm has no English of its own (it echoes the caller\'s title)', () => {
    const info = libraryLoadErrorInfo('server.brand_new', 'desc', 'Bibliotheken konnten nicht geladen werden');
    expect(info.title).toBe('Bibliotheken konnten nicht geladen werden');
    expect(info.title).not.toBe('Couldn’t load your libraries');
  });
});
