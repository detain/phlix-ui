/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, afterEach } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { useMessages, type UseMessages } from './useMessages';
import type { PhlixAppConfig } from '../app/types';

// phlix-ui-shell-020 additive imports (separate lines: zero '-' lines law).
import { beforeEach, vi } from 'vitest';
import { htmlDirectionFor, htmlLocaleFor, syncHtmlLocaleAttributes } from './useMessages';
import { LOCALE_MESSAGES } from '../i18n/locales';
import type { PhlixErrorLocale } from '../i18n/errors';

// Renderless host so `useMessages()` runs inside a real component scope where
// `inject('phlixConfig')` resolves the provided config.
const Host = defineComponent({
  setup(_props, { expose }) {
    const api = useMessages();
    expose({ api });
    return () => null;
  },
});

let wrapper: VueWrapper | null = null;

function mountWith(config: Partial<PhlixAppConfig> | null): UseMessages {
  wrapper = mount(Host, {
    global: { provide: { phlixConfig: config } },
  });
  return (wrapper.vm as unknown as { api: UseMessages }).api;
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
});

describe('useMessages (R6.5c)', () => {
  it('resolves English defaults when no config is provided', () => {
    const { t } = mountWith(null);
    expect(t('player.play')).toBe('Play');
    expect(t('common.retry')).toBe('Retry');
  });

  it('resolves English defaults when config has no messages override', () => {
    const { t } = mountWith({ app: 'server', apiBase: '' });
    expect(t('player.play')).toBe('Play');
  });

  it('applies consumer message overrides from PhlixAppConfig.messages', () => {
    const { t } = mountWith({
      app: 'server',
      apiBase: '',
      messages: { player: { play: 'Reproducir' }, common: { retry: 'Reintentar' } },
    });
    expect(t('player.play')).toBe('Reproducir');
    expect(t('common.retry')).toBe('Reintentar');
    // a non-overridden key in an overridden group still falls back to English
    expect(t('player.pause')).toBe('Pause');
  });

  it('interpolates params through the injected resolver', () => {
    const { t } = mountWith(null);
    expect(t('player.resumeFrom', { time: '12:30' })).toBe('Resume from 12:30?');
  });
});

/* ------------------------------------------------------------------------- *
 * phlix-ui-shell-020 — <html lang>/dir sync seam. Purely additive block; the
 * R6.5c string-resolution pins above are untouched. The 7 shipped tags map to
 * their DOM form (pt_BR ⇒ 'pt-BR' by the captions.ts BCP-47 normalization
 * law); everything else degrades to English like errors.ts does.
 * ------------------------------------------------------------------------- */

const SHIPPED_TAGS: Array<[PhlixErrorLocale, string]> = [
  ['en', 'en'],
  ['es', 'es'],
  ['fr', 'fr'],
  ['de', 'de'],
  ['it', 'it'],
  ['pt_BR', 'pt-BR'],
  ['ja', 'ja'],
];

describe('useMessages — <html lang>/dir sync (phlix-ui-shell-020)', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('lang');
    document.documentElement.removeAttribute('dir');
  });
  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    document.documentElement.removeAttribute('lang');
    document.documentElement.removeAttribute('dir');
  });

  it('resolves the document language to English when no config is provided', () => {
    mountWith(null);
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
  });

  it.each(SHIPPED_TAGS)('flips documentElement.lang with config.locale %s', (tag, expectedLang) => {
    mountWith({ app: 'server', apiBase: '', locale: tag });
    expect(document.documentElement.getAttribute('lang')).toBe(expectedLang);
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
  });

  it('does not rewrite attributes on an idempotent re-mount (no thrash)', () => {
    mountWith({ app: 'server', apiBase: '', locale: 'de' });
    expect(document.documentElement.getAttribute('lang')).toBe('de');
    const spy = vi.spyOn(document.documentElement, 'setAttribute');
    try {
      mountWith({ app: 'server', apiBase: '', locale: 'de' });
      const writes = spy.mock.calls.filter(([name]) => name === 'lang' || name === 'dir');
      expect(writes).toHaveLength(0);
    } finally {
      spy.mockRestore();
    }
  });

  it('rewrites lang when a DIFFERENT locale resolves through the same seam', () => {
    mountWith({ app: 'server', apiBase: '', locale: 'ja' });
    expect(document.documentElement.getAttribute('lang')).toBe('ja');
    mountWith({ app: 'server', apiBase: '', locale: 'fr' });
    expect(document.documentElement.getAttribute('lang')).toBe('fr');
  });

  it('is a no-op, not a throw, when no document exists (SSR guard)', () => {
    vi.stubGlobal('document', undefined);
    try {
      expect(() => syncHtmlLocaleAttributes('ja')).not.toThrow();
      expect(() => syncHtmlLocaleAttributes(null)).not.toThrow();
      expect(() => syncHtmlLocaleAttributes(undefined)).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps the UseMessages { t } shape and strings intact while the seam writes', () => {
    const { t } = mountWith({
      app: 'server',
      apiBase: '',
      locale: 'es',
      messages: { player: { play: 'Reproducir' } },
    });
    expect(t('player.play')).toBe('Reproducir');
    expect(document.documentElement.getAttribute('lang')).toBe('es');
  });
});

describe('htmlLocaleFor / htmlDirectionFor — tag→DOM pair table (phlix-ui-shell-020)', () => {
  it('keeps the seam enumeration in lock-step with the shipped bundle registry', () => {
    const bundleTags = Object.keys(LOCALE_MESSAGES).sort();
    expect(bundleTags).toEqual(['de', 'es', 'fr', 'it', 'ja', 'pt_BR']);
    // Drift pin: every bundle tag PLUS English must resolve to itself (modulo
    // the underscore→hyphen law). An 8th bundle that forgets to register in
    // SHIPPED_LOCALE_TAGS resolves to 'en' here and reddens this pin.
    for (const tag of [...bundleTags, 'en'] as PhlixErrorLocale[]) {
      expect(htmlLocaleFor(tag).lang).toBe(tag.replace(/_/g, '-'));
    }
  });

  it('degrades nullish/unknown tags to English (the errors.ts posture)', () => {
    expect(htmlLocaleFor(undefined)).toEqual({ lang: 'en', dir: 'ltr' });
    expect(htmlLocaleFor(null)).toEqual({ lang: 'en', dir: 'ltr' });
    expect(htmlLocaleFor('klingon')).toEqual({ lang: 'en', dir: 'ltr' });
    // shell-047 decoy law: prototype-member names must NOT resolve as tags.
    expect(htmlLocaleFor('constructor')).toEqual({ lang: 'en', dir: 'ltr' });
    expect(htmlLocaleFor('toString')).toEqual({ lang: 'en', dir: 'ltr' });
  });

  it('emits the BCP-47 hyphen form for pt_BR', () => {
    expect(htmlLocaleFor('pt_BR')).toEqual({ lang: 'pt-BR', dir: 'ltr' });
  });

  it('classifies RTL primary subtags through the exported table (future-facing)', () => {
    expect(htmlDirectionFor('ar')).toBe('rtl');
    expect(htmlDirectionFor('he')).toBe('rtl');
    expect(htmlDirectionFor('fa')).toBe('rtl');
    expect(htmlDirectionFor('ur')).toBe('rtl');
    // Direction keys off the PRIMARY subtag — region/script suffixes trim.
    expect(htmlDirectionFor('he-IL')).toBe('rtl');
    expect(htmlDirectionFor('ar_EG')).toBe('rtl');
    // Every shipped tag stays LTR (the honest current state of the table):
    for (const [, lang] of SHIPPED_TAGS) {
      expect(htmlDirectionFor(lang)).toBe('ltr');
    }
  });

  it('pairs unknown RTL-capable tags to the English default (no half-synced DOM)', () => {
    // 'ar' is table-RTL but NOT a shipped config tag: htmlLocaleFor degrades
    // the whole PAIR to en/ltr, so the DOM never advertises a language the
    // catalogs cannot speak. When ar ships, the tag registers and the table
    // already yields rtl — that is the point of shipping the table now.
    expect(htmlLocaleFor('ar')).toEqual({ lang: 'en', dir: 'ltr' });
  });
});
