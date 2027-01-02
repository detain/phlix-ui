/**
 * Locale bundle invariants (i18n build-out).
 *
 * Every shipped bundle must be a COMPLETE, structure-identical translation of
 * `DEFAULT_MESSAGES`. The type system already forces key presence/absence at
 * compile time (`satisfies PhlixMessages`); this suite is the RUNTIME record of
 * the same laws plus the things types cannot express:
 *
 *   1. Key-set identity vs the English catalog (recursive — any shape drifts red).
 *   2. Placeholder parity: the set of `{x}` tokens in a translation is EXACTLY
 *      the set in the English source (braces and names verbatim).
 *   3. Plural-segment law: an English pipe template keeps the same segment count
 *      where the target language pluralizes at all. es/fr/de/it/pt_BR have two
 *      CLDR cardinal categories (one | other); ja has ONE category, so every
 *      English pipe form collapses to a single segment and NO ja value may
 *      contain '|'. The only deviation from strict en-parity is additive and
 *      whitelisted: `player.subtitleDownloads` — English hardcodes its plural
 *      ('{count} downloads', no singular branch) while every call site passes
 *      `count`, so inflected languages ship the honest two-slot template here.
 *   4. No English leakage: a translated value equal to its English string is a
 *      defect unless it sits on the per-locale allow-list (brand names, product
 *      terms, and true cognates — each allow-list entry is itself re-verified to
 *      actually equal the English value, so the list cannot silently grow stale).
 *   5. ja rendering sanity: every value contains CJK codepoints except the exact
 *      allow-listed Latin-only set (badges, addresses, product names).
 *   6. Latin-language sanity: a meaningful aggregate of values carries
 *      target-language diacriticals (counted, not asserted per string — 'Menu'
 *      legitimately has none).
 *   7. mergeMessages integration: merging a bundle over the defaults yields the
 *      bundle itself — i.e. every localized value wins, no English survives.
 *   8. Translator smoke: localized plurals resolve separator-free at real counts.
 *
 * Style follows `messages.test.ts`: same imports, same describe/it nesting,
 * derived-not-hardcoded expectations wherever possible.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MESSAGES,
  createTranslator,
  mergeMessages,
  pluralMessageKeys,
  type MessageKey,
  type PhlixMessages,
  type PhlixMessagesConfig,
} from './messages';
import { ES_MESSAGES } from './locales/es';
import { FR_MESSAGES } from './locales/fr';
import { DE_MESSAGES } from './locales/de';
import { IT_MESSAGES } from './locales/it';
import { PT_BR_MESSAGES } from './locales/pt_BR';
import { JA_MESSAGES } from './locales/ja';
import {
  LOCALE_LOADERS,
  LOCALE_CODES,
  isPhlixLocaleCode,
  loadLocaleMessages,
  type PhlixLocaleCode,
} from './locales';
import { ERROR_TITLES, GENERIC_ERROR_MESSAGE } from './errors';
import { EN_ERROR_CATALOG } from './locales/error-catalogs/en';
import { ES_ERROR_CATALOG } from './locales/error-catalogs/es';
import { FR_ERROR_CATALOG } from './locales/error-catalogs/fr';
import { DE_ERROR_CATALOG } from './locales/error-catalogs/de';
import { IT_ERROR_CATALOG } from './locales/error-catalogs/it';
import { PT_BR_ERROR_CATALOG } from './locales/error-catalogs/pt_BR';
import { JA_ERROR_CATALOG } from './locales/error-catalogs/ja';

/** Catalog viewed as plain nested string maps (leaf access in tests). */
type Nested = Record<string, Record<string, string>>;
const en = DEFAULT_MESSAGES as unknown as Nested;

/** Recursively flatten any-depth catalog to sorted `group.key` paths. */
function flattenKeys(catalog: unknown, prefix = ''): string[] {
  const out: string[] = [];
  for (const [key, value] of Object.entries(catalog as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') out.push(...flattenKeys(value, path));
    else out.push(path);
  }
  return out.sort();
}

/** The set of `{x}` placeholder tokens in a message value (names verbatim). */
function placeholderSet(value: string): string[] {
  return [...new Set(value.match(/\{\w+\}/g) ?? [])].sort();
}

/** Pipe-form segment count of a message value. */
function segmentCount(value: string): number {
  return value.split('|').length;
}

/** Plural keys derived FROM the English catalog, never listed by hand. */
const EN_PLURAL_KEYS = new Set(pluralMessageKeys());

/**
 * The single ALLOWED deviation from en-parity (see module docblock point 3):
 * inflected languages may add a two-slot pipe template where English shipped a
 * hardcoded plural. Any other new pipe is a test failure by construction.
 */
const ADDITIVE_PLURAL_KEYS: readonly string[] = ['player.subtitleDownloads'];

/**
 * Values legitimately identical to English per locale: brands (Phlix, SyncPlay),
 * product names (theme names inside 'Theme: …'), international abbreviations
 * (SDH, ID), technical strings ({fps} fps, Original ({height}p)), example
 * addresses, and TRUE cognates (fr 'Pagination', de 'Moderator', it 'Password',
 * es 'Color'). Kept exact so both directions are pinned: an unlisted English
 * echo fails, and a stale allow entry (value now translated) also fails.
 */
const UNTRANSLATED_OK: Record<PhlixLocaleCode, readonly string[]> = {
  es: [
    'auth.emailPlaceholder',
    // S-ui-shell-16: 'Webhooks' is the Spanish tech loanword; SyncPlay is a product name.
    'nav.syncPlay',
    'nav.webhooks',
    'player.audio',
    'player.audioOriginal',
    'player.color',
    'player.qualityOriginal',
    'player.skipLabelIntro',
    'player.subtitleFps',
    'player.subtitleHearingImpaired',
    'syncplay.syncPlay',
    'syncplay.title',
    'syncplay.roleEditor',
    // S-ui-once-38: Spanish uses the identical-spelling 'Series' plus the
    // 'Videos'/'Audio' media loanwords for the search section headings.
    'search.kindSeries',
    'search.kindVideo',
    'search.kindAudio',
    // S-admin-046: 'Software'/'Hardware' are the established Spanish tech
    // loanwords on this surface, and the FFmpeg chip template is a brand +
    // version placeholder — identical everywhere by design.
    'admin.transcoding.software',
    'admin.transcoding.hardware',
    'admin.transcoding.ffmpegVersion',
    // S-ui-pages-44: Spanish abbreviates the minute as 'min' — the spaced
    // history pipe is byte-identical to English by legitimate coincidence.
    'history.minutesWatched',
    // S-ui-once-03: device brand names stay Latin everywhere.
    'player.castFamilyChromecast',
    'player.castFamilyAirplay',
    'player.castFamilyRoku',
    'player.castFamilyDlna',
  ],
  fr: [
    'auth.emailPlaceholder',
    'common.notifications',
    'itemActions.dangerSuffix',
    'music.album',
    'music.albumCount',
    'music.albums',
    'music.albumsTotal',
    'music.pagination',
    'music.pause',
    // S-ui-shell-16: fr keeps the identical-spelling cognates 'Services'/
    // 'Collections', the 'Webhooks' loanword and the SyncPlay product name.
    'nav.collections',
    'nav.services',
    'nav.syncPlay',
    'nav.webhooks',
    'palette.groupNavigation',
    'player.audio',
    'player.audioOriginal',
    'player.captionBackgroundSemi',
    'player.captionColorCyan',
    'player.directStream',
    'player.pause',
    'player.qualityAuto',
    'player.qualityAutoActive',
    'player.qualityOriginal',
    'player.skipLabelIntro',
    'player.subtitleHearingImpaired',
    'player.volume',
    'playlist.selectLabel',
    'shell.menu',
    'shell.playlists',
    'syncplay.syncPlay',
    'syncplay.title',
    // S-ui-once-38: French keeps the identical-spelling cognates 'Albums'/
    // 'Photos' and the 'Audio' loanword for the search section headings.
    'search.kindAlbum',
    'search.kindAudio',
    'search.kindPhoto',
    // S-admin-046: the FFmpeg chip template is a brand + version placeholder —
    // identical everywhere by design (fr does translate software/matériel).
    'admin.transcoding.ffmpegVersion',
    // S-ui-pages-44: French abbreviates the minute as 'min' — the spaced
    // history pipe is byte-identical to English by legitimate coincidence.
    'history.minutesWatched',
    // S-ui-once-03: device brand names stay Latin everywhere.
    'player.castFamilyChromecast',
    'player.castFamilyAirplay',
    'player.castFamilyRoku',
    'player.castFamilyDlna',
    // S-pages-027: French keeps the identical-spelling 'Photo' for the
    // library-kind label (the same cognate class as search.kindPhoto above).
    'library.typePhoto',
    // S-pages-041 (ui-pages-056): 'page' is a true French cognate — the
    // pipe-plural template is byte-identical by legitimate coincidence (same
    // class as the history.minutesWatched entry above), and the plural arms
    // still select through the house machinery.
    'books.pagesCount',
  ],
  de: [
    // design-026 sweep: German uses the English loanwords verbatim in media UI.
    'detail.crew',
    'detail.links',
    'auth.emailPlaceholder',
    'music.album',
    'music.crossfade',
    'music.pause',
    // S-ui-shell-16: German media UI keeps the loanwords 'Webhooks'/'Plugins'
    // and the SyncPlay product name verbatim.
    'nav.plugins',
    'nav.syncPlay',
    'nav.webhooks',
    'palette.groupNavigation',
    'palette.groupTheme',
    'palette.themeDaylight',
    'palette.themeMidnight',
    'palette.themeNocturne',
    'parental.scheduleName',
    'parental.tags',
    'player.audio',
    'player.audioOriginal',
    'player.pause',
    'player.qualityAuto',
    'player.qualityAutoActive',
    'player.qualityOriginal',
    'player.skipLabelIntro',
    'player.subtitleFps',
    'player.subtitleHearingImpaired',
    'playlist.selectLabel',
    // S-pages-010 (ui-pages-011): German keeps the English loanword 'Passkey'
    // for the generic kind badge (same class as 'Webhooks'/'Backup' above; the
    // inflected 'Passkeys' appears in the surrounding de values, so the bare
    // singular is the deliberate form, not an untranslated leftover).
    'security.kindPasskey',
    'settings.crossfade',
    'settings.tabServer',
    'settings.theme',
    'shell.playlists',
    'syncplay.syncPlay',
    'syncplay.title',
    // S-ui-once-38: German keeps the 'Videos'/'Audio' media loanwords verbatim.
    'search.kindVideo',
    'search.kindAudio',
    // S-admin-046: 'Software'/'Hardware' are the established German tech
    // loanwords, and the FFmpeg chip template is a brand + version placeholder.
    'admin.transcoding.software',
    'admin.transcoding.hardware',
    'admin.transcoding.ffmpegVersion',
    // S-ui-once-03: device brand names stay Latin everywhere.
    'player.castFamilyChromecast',
    'player.castFamilyAirplay',
    'player.castFamilyRoku',
    'player.castFamilyDlna',
    // S-pages-027: 'Online'/'Offline' are the established German tech
    // loanwords (cf. network.statusOffline 'Netzwerk offline' — a sentence
    // with a noun; bare status badges keep the loanword), and 'Video' is the
    // identical-spelling singular for the library-kind label.
    'servers.statusOnline',
    'servers.statusOffline',
    'library.typeVideo',
  ],
  it: [
    // design-026 sweep: Italian media UI loanwords ('Crew', 'Cast', 'Trailer —').
    'detail.crew',
    'detail.cast',
    'detail.trailerModalTitle',
    'auth.email',
    'auth.emailPlaceholder',
    'auth.password',
    // M-UI-14: 'Password' is the Italian UI loanword (same precedent as
    // `auth.password` above); 'Parola chiave' would be the outlier no Italian
    // media app uses.
    'playlist.selectLabel',
    'syncplay.roomPassword',
    'music.album',
    'music.crossfade',
    // S-ui-shell-16: Italian borrows 'Backup'/'Transcoding'/'Webhooks' in tech
    // UI; SyncPlay is a product name.
    'nav.backup',
    'nav.syncPlay',
    'nav.transcoding',
    'nav.webhooks',
    'player.audio',
    'player.miniPlayer',
    'player.qualityAuto',
    'player.qualityAutoActive',
    'player.skipLabelIntro',
    'player.subtitleFps',
    'player.subtitleHearingImpaired',
    'player.volume',
    // S-pages-010 (ui-pages-011): Italian keeps the English loanword 'Passkey'
    // (Apple's own Italian UI does too; the inflected 'passkey' appears in the
    // surrounding it values, so the capitalized badge is the deliberate form).
    'security.kindPasskey',
    'settings.crossfade',
    'settings.tabServer',
    'shell.account',
    'shell.accountNamed',
    'shell.menu',
    'syncplay.syncPlay',
    'syncplay.title',
    // S-ui-once-38: Italian keeps the 'Audio' loanword (and, in the singular
    // house style, 'Album'/'Video'/'Foto' differ from the English values).
    'search.kindAudio',
    // S-admin-046: 'Software'/'Hardware' are the established Italian tech
    // loanwords, and the FFmpeg chip template is a brand + version placeholder.
    'admin.transcoding.software',
    'admin.transcoding.hardware',
    'admin.transcoding.ffmpegVersion',
    // S-ui-pages-44: Italian abbreviates the minute as 'min' — the spaced
    // history pipe is byte-identical to English by legitimate coincidence.
    'history.minutesWatched',
    // S-ui-once-03: device brand names stay Latin everywhere.
    'player.castFamilyChromecast',
    'player.castFamilyAirplay',
    'player.castFamilyRoku',
    'player.castFamilyDlna',
    // S-pages-027: 'Online'/'Offline' are the established Italian tech
    // loanwords and 'Video' the identical-spelling singular for the
    // library-kind label.
    'servers.statusOnline',
    'servers.statusOffline',
    'library.typeVideo',
  ],
  pt_BR: [
    // design-026 sweep: Portuguese uses the 'Links' loanword verbatim.
    'detail.links',
    'auth.emailPlaceholder',
    // S-ui-shell-16: Portuguese borrows 'Backup'/'Webhooks' in tech UI;
    // SyncPlay is a product name.
    'nav.backup',
    'nav.syncPlay',
    'nav.webhooks',
    'player.audioOriginal',
    'player.miniPlayer',
    'player.qualityAuto',
    'player.qualityAutoActive',
    'player.qualityOriginal',
    // M11 era: EN's new pipe form made subtitleDownloads byte-identical —
    // pt_BR uses the English loanword verbatim.
    'player.subtitleDownloads',
    'player.subtitleHearingImpaired',
    'player.volume',
    'parental.tags',
    'playlist.selectLabel',
    'shell.menu',
    'shell.playlists',
    'syncplay.syncPlay',
    'syncplay.title',
    'syncplay.roleEditor',
    // S-admin-046: 'Software'/'Hardware' are the established Brazilian
    // Portuguese tech loanwords, and the FFmpeg chip template is a brand +
    // version placeholder — identical everywhere by design.
    'admin.transcoding.software',
    'admin.transcoding.hardware',
    'admin.transcoding.ffmpegVersion',
    // S-ui-pages-44: Portuguese abbreviates the minute as 'min' — the spaced
    // history pipe is byte-identical to English by legitimate coincidence.
    'history.minutesWatched',
    // S-ui-once-03: device brand names stay Latin everywhere.
    'player.castFamilyChromecast',
    'player.castFamilyAirplay',
    'player.castFamilyRoku',
    'player.castFamilyDlna',
    // S-pages-027: 'Online'/'Offline' are the established pt_BR tech loanwords
    // for the bare server-status badge.
    'servers.statusOnline',
    'servers.statusOffline',
  ],
  ja: [
    'auth.emailPlaceholder',
    'connect.addressPlaceholder',
    // S-ui-shell-16: ja keeps the Latin-script tech terms 'Webhooks' and the
    // SyncPlay product name.
    'nav.syncPlay',
    'nav.webhooks',
    'player.subtitleHearingImpaired',
    'syncplay.syncPlay',
    'syncplay.title',
    // S-admin-046: the FFmpeg chip template is a brand + version placeholder —
    // Latin-script everywhere by design.
    'admin.transcoding.ffmpegVersion',
    // S-ui-once-03: device brand names stay Latin everywhere.
    'player.castFamilyChromecast',
    'player.castFamilyAirplay',
    'player.castFamilyRoku',
    'player.castFamilyDlna',
  ],
};

/** CJK Unified + kana blocks — the ja rendering-sanity signal. */
const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;

/**
 * Diacritical classes are deliberately NOT shared: each lists the letters that
 * are FOREIGN to English orthography, so a plain-ASCII-only bundle (i.e. an
 * untranslated or lazily-stripped one) cannot pass. it is the sparsest language
 * here (its grave accents are rarer in short UI labels), hence its lower bar.
 */
const LATIN_SPECS: Partial<Record<PhlixLocaleCode, { diacritics: RegExp; minValues: number }>> = {
  es: { diacritics: /[áéíóúüñ¿¡]/, minValues: 50 },
  fr: { diacritics: /[àâäéèêëîïôùûüçœ]/, minValues: 50 },
  de: { diacritics: /[äöüß]/, minValues: 50 },
  it: { diacritics: /[àèéìòù]/, minValues: 15 },
  pt_BR: { diacritics: /[ãõáâàéêíóôúçü]/, minValues: 50 },
};

interface LocaleSpec {
  tag: PhlixLocaleCode;
  name: string;
  bundle: PhlixMessages;
  /** CLDR cardinal category count the bundle is authored against. */
  pluralSegments: 1 | 2;
}

const LOCALES: LocaleSpec[] = [
  { tag: 'es', name: 'Español', bundle: ES_MESSAGES, pluralSegments: 2 },
  { tag: 'fr', name: 'Français', bundle: FR_MESSAGES, pluralSegments: 2 },
  { tag: 'de', name: 'Deutsch', bundle: DE_MESSAGES, pluralSegments: 2 },
  { tag: 'it', name: 'Italiano', bundle: IT_MESSAGES, pluralSegments: 2 },
  { tag: 'pt_BR', name: 'Português (Brasil)', bundle: PT_BR_MESSAGES, pluralSegments: 2 },
  { tag: 'ja', name: '日本語', bundle: JA_MESSAGES, pluralSegments: 1 },
];

for (const spec of LOCALES) {
  const nested = spec.bundle as unknown as Nested;

  describe(`${spec.tag} locale bundle (${spec.name})`, () => {
    it('covers EXACTLY the English key set (recursive identity, no extras, no gaps)', () => {
      expect(flattenKeys(spec.bundle)).toEqual(flattenKeys(DEFAULT_MESSAGES));
    });

    it('has only non-empty, trimmed string values', () => {
      for (const [group, entries] of Object.entries(nested)) {
        for (const [key, value] of Object.entries(entries)) {
          expect(typeof value, `${group}.${key}`).toBe('string');
          expect(value.trim(), `${group}.${key}`).toBe(value);
          expect(value.length, `${group}.${key}`).toBeGreaterThan(0);
        }
      }
    });

    it('preserves the placeholder set of every English message verbatim', () => {
      for (const path of flattenKeys(DEFAULT_MESSAGES)) {
        // `admin` leaf keys themselves contain dots — the group is the FIRST
        // segment; everything after the first dot is the leaf key verbatim.
        const dot = path.indexOf('.');
        const group = path.slice(0, dot);
        const key = path.slice(dot + 1);
        expect(placeholderSet(nested[group]![key]!), path).toEqual(placeholderSet(en[group]![key]!));
      }
    });

    it('keeps the CLDR plural-segment law per language', () => {
      for (const [group, entries] of Object.entries(nested)) {
        for (const [key, value] of Object.entries(entries)) {
          const path = `${group}.${key}`;
          const isEnPlural = EN_PLURAL_KEYS.has(path);
          const isAdditive = ADDITIVE_PLURAL_KEYS.includes(path);
          if (isEnPlural) {
            expect(segmentCount(value), path).toBe(spec.pluralSegments);
          } else if (isAdditive) {
            // only the inflected locales may add the honest two-slot form
            expect(segmentCount(value), path).toBe(spec.pluralSegments === 1 ? 1 : 2);
          } else {
            expect(value, path).not.toContain('|');
          }
          // every segment of a pipe template stands on its own
          if (value.includes('|')) {
            for (const part of value.split('|')) expect(part.trim().length, `${path} segment`).toBeGreaterThan(0);
            // counts must appear in EVERY slot, not just one
            if (en[group]![key]!.includes('{count}')) {
              for (const part of value.split('|')) expect(part, `${path} segment`).toContain('{count}');
            }
          }
        }
      }
    });

    it('has no English leakage beyond the allow-list (both directions pinned)', () => {
      const allow = new Set(UNTRANSLATED_OK[spec.tag]);
      for (const [group, entries] of Object.entries(nested)) {
        for (const [key, value] of Object.entries(entries)) {
          const path = `${group}.${key}`;
          if (value === en[group]![key]!) {
            expect(allow.has(path), `${path} equals English but is not allow-listed`).toBe(true);
          } else {
            expect(allow.has(path), `${path} is allow-listed as identical but no longer equals English`).toBe(false);
          }
        }
      }
    });

    const latin = LATIN_SPECS[spec.tag];
    if (latin) {
      it(`carries target-language diacriticals in an aggregate of values`, () => {
        let count = 0;
        for (const entries of Object.values(nested)) {
          for (const value of Object.values(entries)) if (latin.diacritics.test(value)) count++;
        }
        expect(count).toBeGreaterThanOrEqual(latin.minValues);
      });
    }

    if (spec.tag === 'ja') {
      it('renders every value in CJK except the exact Latin-only allow-list', () => {
        const latinOnly: string[] = [];
        for (const [group, entries] of Object.entries(nested)) {
          for (const [key, value] of Object.entries(entries)) {
            if (!CJK.test(value)) latinOnly.push(`${group}.${key}`);
          }
        }
        expect(latinOnly.sort()).toEqual([...UNTRANSLATED_OK.ja].sort());
      });
    }

    it('mergeMessages(bundle) over the defaults yields the bundle — zero English survives', () => {
      const merged = mergeMessages(spec.bundle as PhlixMessagesConfig) as unknown as Nested;
      expect(merged).toEqual(nested);
      // explicit per-group sample (first non-allow-listed leaf): localized value wins
      for (const [group, entries] of Object.entries(nested)) {
        const sampled = Object.entries(entries).find(
          ([key]) => !UNTRANSLATED_OK[spec.tag].includes(`${group}.${key}`),
        );
        expect(sampled, `group ${group} has only allow-listed keys?`).toBeTruthy();
        expect(merged[group]![sampled![0]!], `${group} sample`).toBe(sampled![1]);
      }
    });

    it('createTranslator(bundle) resolves localized plurals separator-free', () => {
      const t = createTranslator(spec.bundle as PhlixMessagesConfig);
      for (const path of EN_PLURAL_KEYS) {
        for (const count of [0, 1, 2, 7]) {
          const out = t(path as MessageKey, { count });
          expect(out, `${path}/${count}`).not.toContain('|');
          expect(out, `${path}/${count}`).not.toContain('{count}');
          expect(out, `${path}/${count}`).not.toBe(path);
        }
      }
    });
  });
}

describe('locale registry (loader seam, phlix-ui-shell-009)', () => {
  it('LOCALE_LOADERS carries exactly the six shipped tags', () => {
    expect(Object.keys(LOCALE_LOADERS).sort()).toEqual([
      'de',
      'es',
      'fr',
      'it',
      'ja',
      'pt_BR',
    ]);
  });

  it('LOCALE_CODES enumerates the same tag set', () => {
    expect([...LOCALE_CODES].sort()).toEqual(
      Object.keys(LOCALE_LOADERS).sort(),
    );
  });

  it('every registry entry is a loader function', () => {
    for (const code of LOCALE_CODES) {
      expect(typeof LOCALE_LOADERS[code]).toBe('function');
    }
  });

  it('loadLocaleMessages resolves to the bundle module itself (no copies)', async () => {
    expect(await loadLocaleMessages('es')).toBe(ES_MESSAGES);
    expect(await loadLocaleMessages('fr')).toBe(FR_MESSAGES);
    expect(await loadLocaleMessages('de')).toBe(DE_MESSAGES);
    expect(await loadLocaleMessages('it')).toBe(IT_MESSAGES);
    expect(await loadLocaleMessages('pt_BR')).toBe(PT_BR_MESSAGES);
    expect(await loadLocaleMessages('ja')).toBe(JA_MESSAGES);
  });

  it('repeat loads of one tag hand back the identical promise', () => {
    // Memoisation is the loader-era form of the no-copies law: every
    // caller shares one in-flight/settled load per tag.
    expect(loadLocaleMessages('it')).toBe(loadLocaleMessages('it'));
  });

  it('unknown tags fail fast with a RangeError (no silent fallback)', () => {
    expect(() => loadLocaleMessages('xx')).toThrow(RangeError);
    expect(() => loadLocaleMessages('')).toThrow(RangeError);
    expect(() => loadLocaleMessages('EN')).toThrow(RangeError);
  });

  it('isPhlixLocaleCode accepts only registered own tags', () => {
    expect(isPhlixLocaleCode('de')).toBe(true);
    expect(isPhlixLocaleCode('pt_BR')).toBe(true);
    expect(isPhlixLocaleCode('xx')).toBe(false);
    expect(isPhlixLocaleCode('toString')).toBe(false);
    expect(isPhlixLocaleCode('constructor')).toBe(false);
  });

  it('the barrel and root index ship no static catalog graph', () => {
    // Static-graph census (the finding's teeth): the six catalogs must
    // leave the entry graph. Rel is a VARIABLE — Vite only rewrites
    // `new URL('<literal>', import.meta.url)` and would turn the path
    // into a bundled URL constant, hiding real drift from this test.
    const barrelRel = './locales/index.ts';
    const barrel = readFileSync(new URL(barrelRel, import.meta.url), 'utf8');
    expect(
      /import\s*(?:type\s*)?\{[^}]*\}\s*from\s*'\.\/(?:es|fr|de|it|pt_BR|ja)'/.test(
        barrel,
      ),
    ).toBe(false);
    const dynamicLoads =
      barrel.match(/import\('\.\/(?:es|fr|de|it|pt_BR|ja)'\)/g) ?? [];
    expect(dynamicLoads).toHaveLength(6);
    const rootRel = '../index.ts';
    const root = readFileSync(new URL(rootRel, import.meta.url), 'utf8');
    expect(/\b(?:ES|FR|DE|IT|PT_BR|JA)_MESSAGES\b/.test(root)).toBe(false);
    expect(/\bLOCALE_MESSAGES\b/.test(root)).toBe(false);
    // Error-catalog census (phlix-ui-shell-026): same law for the seven
    // error catalogs — the six translated leaves live behind `errors.ts`'s
    // dynamic seam, English is its eager baseline, and the root barrel
    // re-exports behavior and loaders only, never catalog data.
    const errorsRel = './errors.ts';
    const errorsUnit = readFileSync(new URL(errorsRel, import.meta.url), 'utf8');
    expect(
      /import\s*(?:type\s*)?\{[^}]*\}\s*from\s*'\.\/locales\/error-catalogs\/(?:es|fr|de|it|pt_BR|ja)'/.test(
        errorsUnit,
      ),
    ).toBe(false);
    const errorLoads =
      errorsUnit.match(
        /import\('\.\/locales\/error-catalogs\/(?:es|fr|de|it|pt_BR|ja)'\)/g,
      ) ?? [];
    expect(errorLoads).toHaveLength(6);
    expect(/\b(?:EN|ES|FR|DE|IT|PT_BR|JA)_ERROR_CATALOG\b/.test(root)).toBe(false);
  });
});

/**
 * Copy-law tripwires (W-min187 — review writer m5, copywriter m4/m12).
 *
 * The law lives in the `DEFAULT_MESSAGES` header (declared once); these are the
 * teeth that keep it closed:
 *
 *   A. Typography walk — every string VALUE in every shipped catalog (EN chrome,
 *      the six locale bundles, and the three error registries) must be free of
 *      straight `'` and `"`: the house set is typographic (`’` `“ ”`), matching
 *      what the catalogs already overwhelmingly ship (errors.ts EN was quoted as
 *      "all-curly" at review time; the two relay-tunnel drifters are now swept,
 *      so a whole-repo value rule is honest). Comments and code are out of scope
 *      by construction — the walk sees parsed values, not source.
 *
 *   B. Catalog-size prose — "the N-key UI-chrome catalog" is itself copy, and it
 *      rotted at three sites (412 vs the shipped count). Rotate-and-pin: the
 *      measured leaf count must appear verbatim in `errors.ts`, `README.md` and
 *      `errors.test.ts`; drift in either direction is red, never silent.
 */
function collectStrings(node: unknown, out: string[] = []): string[] {
  if (typeof node === 'string') out.push(node);
  else if (Array.isArray(node)) for (const value of node) collectStrings(value, out);
  else if (node && typeof node === 'object') for (const value of Object.values(node)) collectStrings(value, out);
  return out;
}

describe('copy law tripwires (W-min187)', () => {
  it('no catalog value carries a straight apostrophe or straight double quote', () => {
    const catalogs = [
      ['DEFAULT_MESSAGES', DEFAULT_MESSAGES],
      ['DE_MESSAGES', DE_MESSAGES],
      ['ES_MESSAGES', ES_MESSAGES],
      ['FR_MESSAGES', FR_MESSAGES],
      ['IT_MESSAGES', IT_MESSAGES],
      ['JA_MESSAGES', JA_MESSAGES],
      ['PT_BR_MESSAGES', PT_BR_MESSAGES],
      ['ERROR_TITLES', ERROR_TITLES],
      ['GENERIC_ERROR_MESSAGE', GENERIC_ERROR_MESSAGE],
      // The error catalogs deep-imported (phlix-ui-shell-026): the walk must
      // still see all seven — the barrel no longer carries them as one object.
      ['EN_ERROR_CATALOG', EN_ERROR_CATALOG],
      ['ES_ERROR_CATALOG', ES_ERROR_CATALOG],
      ['FR_ERROR_CATALOG', FR_ERROR_CATALOG],
      ['DE_ERROR_CATALOG', DE_ERROR_CATALOG],
      ['IT_ERROR_CATALOG', IT_ERROR_CATALOG],
      ['PT_BR_ERROR_CATALOG', PT_BR_ERROR_CATALOG],
      ['JA_ERROR_CATALOG', JA_ERROR_CATALOG],
    ] as const;
    for (const [name, catalog] of catalogs) {
      for (const value of collectStrings(catalog)) {
        expect(
          value,
          `${name}: straight quote in value ${JSON.stringify(value.slice(0, 80))}`,
        ).not.toMatch(/['"]/);
      }
    }
  });

  it('the English catalog ships only the “Couldn’t ….” error voice (ui__copywriter major-1)', () => {
    // The parental-block comment (messages.ts) records the 'Failed to ….' voice
    // as m24-deprecated; three keys still rendered it while their siblings
    // complied. The SSOT law is now mechanically held: no DEFAULT_MESSAGES
    // value may open with the retired voice.
    for (const [group, entries] of Object.entries(DEFAULT_MESSAGES)) {
      for (const [key, value] of Object.entries(entries as Record<string, string>)) {
        expect(value, `${group}.${key}`).not.toMatch(/^Failed to\b/);
      }
    }
  });

  it('the prose catalog-size claims match the measured leaf count', () => {
    const measured = collectStrings(DEFAULT_MESSAGES).length;
    for (const rel of ['./errors.ts', './errors.test.ts', '../../README.md']) {
      const text = readFileSync(new URL(rel, import.meta.url), 'utf8');
      expect(
        text,
        `${rel}: no "${measured}-key" claim (measured count is ${measured}; rotate the prose)`,
      ).toContain(`${measured}-key`);
    }
  });

  it('the README locale-bundle claim matches the measured top-level group count (W-min188)', () => {
    const groups = Object.keys(DEFAULT_MESSAGES).length;
    // NB: the URL argument must stay a VARIABLE — Vite's asset-import rewrite
    // only targets `new URL('<literal>', import.meta.url)` and would turn the
    // file: base into a dev-server http: URL (red: "must be of scheme file").
    const rel = '../../README.md';
    const text = readFileSync(new URL(rel, import.meta.url), 'utf8');
    expect(
      text,
      `README.md: no "same ${groups} groups" claim (measured count is ${groups}; rotate the prose)`,
    ).toContain(`same ${groups} groups`);
  });

  it('every t()-bound :title resolves to period-less copy in all seven catalogs (CU-071)', () => {
    // COPY LAW 3 (messages.ts header): a complete status/error sentence carries
    // a period; labels, TITLES and buttons never do. Five *loadError* keys
    // breached it by rendering as EmptyState `:title` headings (ui__copywriter
    // #1, Major) — the cure split them into period-less title twins while the
    // period-ended originals stay as running-text fallbacks. This tripwire
    // walks every `:title="t('…')"` site under src/ (EmptyState outputs its
    // title inside an <h3>) and holds the law for EN plus all six mirrors, so
    // the whole surface class — not just the five historical sites — stays
    // closed.
    // Path-based walk (same fileURLToPath idiom as Tabs.test.ts's source pins;
    // readdirSync rejects the non-file URL import.meta.url takes under vite).
    const srcDir = join(dirname(fileURLToPath(import.meta.url)), '..');
    const keys = new Set<string>();
    for (const rel of readdirSync(srcDir, { recursive: true, encoding: 'utf8' })) {
      if (!rel.endsWith('.vue')) continue;
      const text = readFileSync(join(srcDir, rel), 'utf8');
      for (const m of text.matchAll(/:title="t\('([^']+)'\)"/g)) keys.add(m[1] as string);
    }
    // Sanity: the walk actually sees the bound-title surface (28 distinct keys
    // measured at the CU-071 cure; a lower floor tolerates later drift without
    // ever letting the scan silently find nothing).
    expect(keys.size).toBeGreaterThanOrEqual(25);
    const catalogs: Array<[string, unknown]> = [
      ['en', DEFAULT_MESSAGES],
      ['de', DE_MESSAGES],
      ['es', ES_MESSAGES],
      ['fr', FR_MESSAGES],
      ['it', IT_MESSAGES],
      ['ja', JA_MESSAGES],
      ['pt_BR', PT_BR_MESSAGES],
    ];
    for (const key of keys) {
      for (const [name, catalog] of catalogs) {
        // Same group-first split law as the key-set walk above: the group is
        // the first segment, the rest is the leaf path verbatim. The remainder
        // must be looked up AS ONE KEY — the `admin` group's leaves carry dots
        // themselves (`'logs.noMatchesTitle'`, ADMIN_ADOPTION.md key-naming
        // law), so destructuring on every dot walks a path that does not exist
        // and reports a shipped key as missing. (Surfaced by
        // phlix-ui__admin::S-admin-042, the first dotted-leaf admin key bound
        // through a `:title="t('…')"` site; the placeholder-set walk above
        // already used the indexOf form and passed.)
        const dot = key.indexOf('.');
        const group = dot === -1 ? '' : key.slice(0, dot);
        const leaf = dot === -1 ? '' : key.slice(dot + 1);
        const node = (catalog as Record<string, Record<string, string>>)[group]?.[leaf];
        expect(typeof node, `${name}: ${key} does not resolve to a string`).toBe('string');
        expect(
          node as string,
          `${name}: ${key} renders inside an <h3> title but ends in terminal punctuation`,
        ).not.toMatch(/[.!。！？…]$/);
      }
    }
  });

  it('the :title walk resolves a dotted admin leaf (hostile fixture)', () => {
    // Anti-vacuity for the split above: a key whose LEAF carries a dot must
    // resolve through a single remainder lookup. Before the cure this fixture
    // resolved to undefined — the pin that catches the bug was the new
    // adoption site itself, so the shape is pinned directly as well.
    const fixture: Record<string, Record<string, string>> = {
      admin: { 'logs.noMatchesTitle': 'Nothing here' },
    };
    const key = 'admin.logs.noMatchesTitle';
    const dot = key.indexOf('.');
    const group = key.slice(0, dot);
    const leaf = key.slice(dot + 1);
    // The cure's shape: one remainder lookup.
    expect(fixture[group]?.[leaf]).toBe('Nothing here');
    // The bug's shape: walking every dot-segment. Convicts the cure's split by
    // proving the two are not interchangeable for a dotted leaf.
    const [g2, ...segs] = key.split('.') as [string, ...string[]];
    let walked: unknown = fixture[g2];
    for (const seg of segs) walked = (walked as Record<string, unknown>)?.[seg];
    expect(walked, 'the segment walk cannot resolve a dotted leaf').toBeUndefined();
  });
});
