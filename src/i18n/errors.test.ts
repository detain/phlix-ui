/**
 * Error-catalog invariants (UI W4 of the error-code doctrine).
 *
 * `src/i18n/errors.ts` maps every wire code from the `@phlix/contracts`
 * registry to a user-facing sentence in each of the seven locales this package
 * ships. The type system already forces per-locale key identity
 * (`Record<ErrorCode, string>`); this suite is the RUNTIME record of the same
 * laws plus what types cannot express — the translation-quality discipline
 * mirrored from `src/i18n/locales.test.ts`:
 *
 *   1. Registry parity: every locale carries EXACTLY the registered codes
 *      (derived from `ERROR_CODES`, never a hand-listed count of keys).
 *   2. Values are non-empty, trimmed strings.
 *   3. Placeholder law: error sentences are static advice — NO `{token}`
 *      interpolation and NO plural `|` pipes in ANY locale (per-request detail
 *      rides the server `error` text through the accessor's fallback chain).
 *   4. No English leakage: a translated value equal to its English string is a
 *      defect. The allow-list is EMPTY by design for this catalog — every one
 *      of the 205×6 translations carries target-language words — and both
 *      directions are pinned (a value drifting back to English fails; so does
 *      a stale allow entry that no longer equals English).
 *   5. ja rendering sanity: every value contains CJK codepoints (empty allow-list).
 *   6. Latin sanity: aggregate diacritical counts at the same bars as the
 *      1011-key locale-bundle suite (measured margins here: es 137, fr 129, de
 *      96, it 96, pt_BR 191 — the bars are held, not relaxed, across the
 *      205-key catalog).
 *   7. Accessor degradation matrix: known/unknown/empty/non-string codes ×
 *      locale present/absent/invalid × fallback present/blank — resolve order
 *      locale → en → fallback → generic, never throwing.
 *   8. Title/generic registries are complete and code-consistent.
 *   9. Server-fact semantics: every catalog sentence must tell the TRUTH about
 *      the server behavior behind its wire code — tabled structured subject
 *      claims (`SERVER_FACT_SEMANTICS`) that structural parity cannot see.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, expect, it, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { ERROR_CODES, type ErrorCode } from '@phlix/contracts';
import {
  ERROR_MESSAGES,
  ERROR_TITLES,
  GENERIC_ERROR_MESSAGE,
  errorCodeMessage,
  errorCodeTitle,
  isRegisteredErrorCode,
  ERROR_CATALOG_LOADERS,
  ERROR_CATALOG_CODES,
  loadErrorCatalog,
  isErrorCatalogLoaded,
  isPhlixErrorLocaleCode,
  type PhlixErrorLocale,
  type PhlixErrorCatalog,
} from './errors';
import { EN_ERROR_CATALOG } from './locales/error-catalogs/en';
import { ES_ERROR_CATALOG } from './locales/error-catalogs/es';
import { FR_ERROR_CATALOG } from './locales/error-catalogs/fr';
import { DE_ERROR_CATALOG } from './locales/error-catalogs/de';
import { IT_ERROR_CATALOG } from './locales/error-catalogs/it';
import { PT_BR_ERROR_CATALOG } from './locales/error-catalogs/pt_BR';
import { JA_ERROR_CATALOG } from './locales/error-catalogs/ja';

/** Plain string-map view (the union-keyed types would fight dynamic indexing in tests). */
type Flat = Record<string, string>;

const LOCALES: readonly PhlixErrorLocale[] = ['en', 'es', 'fr', 'de', 'it', 'pt_BR', 'ja'];
const TRANSLATED_LOCALES: readonly Exclude<PhlixErrorLocale, 'en'>[] = [
  'es',
  'fr',
  'de',
  'it',
  'pt_BR',
  'ja',
];

/**
 * The authored catalogs via deep import (phlix-ui-shell-026): the structural
 * law suite sweeps the DATA, which always lives in the leaf files regardless
 * of loader state — the seam's load/prime/degradation laws are pinned in
 * their own describe below, and the accessor matrix primes first.
 */
const CATALOGS: Record<PhlixErrorLocale, PhlixErrorCatalog> = {
  en: EN_ERROR_CATALOG,
  es: ES_ERROR_CATALOG,
  fr: FR_ERROR_CATALOG,
  de: DE_ERROR_CATALOG,
  it: IT_ERROR_CATALOG,
  pt_BR: PT_BR_ERROR_CATALOG,
  ja: JA_ERROR_CATALOG,
};

const en = CATALOGS.en as unknown as Flat;

/** The registry as a sorted key list — the single completeness denominator. */
const REGISTRY_KEYS = [...ERROR_CODES].sort();

/** CJK Unified + kana blocks — same signal as locales.test.ts. */
const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;

/**
 * Diacritical classes copied verbatim from `locales.test.ts` LATIN_SPECS (each
 * lists letters FOREIGN to English orthography). Bars are NOT scaled down for
 * the smaller catalog — measured margins clear them with room to spare.
 */
const LATIN_SPECS: Record<Exclude<PhlixErrorLocale, 'en' | 'ja'>, { diacritics: RegExp; minValues: number }> = {
  es: { diacritics: /[áéíóúüñ¿¡]/, minValues: 50 },
  fr: { diacritics: /[àâäéèêëîïôùûüçœ]/, minValues: 50 },
  de: { diacritics: /[äöüß]/, minValues: 50 },
  it: { diacritics: /[àèéìòù]/, minValues: 15 },
  pt_BR: { diacritics: /[ãõáâàéêíóôúçü]/, minValues: 50 },
};

describe('error catalog registry parity', () => {
  it('contracts registry is the pinned v0.5.8 set of 205 codes', () => {
    // Guards against a silent re-pin changing the vocabulary without a catalog update.
    expect(ERROR_CODES.length).toBe(205);
    expect(new Set(ERROR_CODES).size).toBe(205);
  });

  it('registry shape: 129 dotted codes collapse into 37 distinct domains, 76 flat', () => {
    // The README's error-catalog prose cites these figures; a registry rotation
    // that changes this shape must rotate the prose too (both legs are pinned).
    const dotted = REGISTRY_KEYS.filter((code) => code.includes('.'));
    const flat = REGISTRY_KEYS.filter((code) => !code.includes('.'));
    const domains = new Set(dotted.map((code) => code.slice(0, code.lastIndexOf('.'))));
    expect(dotted.length).toBe(129);
    expect(flat.length).toBe(76);
    expect(domains.size).toBe(37);
  });

  it('the README error-catalog sentence carries the measured registry shape verbatim', () => {
    // Literals mirror the shape pin above; together they force prose and
    // registry to rotate as one (the measured shape is asserted where it is
    // derived, and the README must state those same numbers).
    const rel = '../../README.md';
    const text = readFileSync(new URL(rel, import.meta.url), 'utf8');
    for (const claim of [
      '205 codes at the current',
      '129 dotted names that collapse into',
      '37 distinct domains',
      '76 flat',
    ]) {
      expect(text, `README.md: missing "${claim}" (rotate the prose to the measured shape)`).toContain(claim);
    }
  });

  it('the README names the same contracts pin as package.json', () => {
    const relReadme = '../../README.md';
    const relPkg = '../../package.json';
    const readme = readFileSync(new URL(relReadme, import.meta.url), 'utf8');
    const pkg = JSON.parse(readFileSync(new URL(relPkg, import.meta.url), 'utf8'));
    const pin = /#(v\d+\.\d+\.\d+)$/.exec(pkg.dependencies['@phlix/contracts'])?.[1];
    expect(pin, 'package.json contracts pin').toBeTruthy();
    expect(readme).toContain(`at the current \`#${pin}\` pin`);
  });

  for (const locale of LOCALES) {
    it(`${locale} carries EXACTLY the registered codes (no gaps, no extras)`, () => {
      expect(Object.keys(CATALOGS[locale] as unknown as Flat).sort()).toEqual(REGISTRY_KEYS);
    });
  }
});

describe('error catalog value laws', () => {
  for (const locale of LOCALES) {
    describe(locale, () => {
      const catalog = CATALOGS[locale] as unknown as Flat;

      it('has only non-empty, trimmed string values', () => {
        for (const [code, value] of Object.entries(catalog)) {
          expect(typeof value, code).toBe('string');
          expect(value.trim(), code).toBe(value);
          expect(value.length, code).toBeGreaterThan(0);
        }
      });

      it('carries no {placeholder} tokens and no plural | pipes (static advice law)', () => {
        for (const [code, value] of Object.entries(catalog)) {
          expect(value, code).not.toMatch(/\{\w+\}/);
          expect(value, code).not.toContain('|');
        }
      });
    });
  }

  for (const locale of TRANSLATED_LOCALES) {
    const catalog = CATALOGS[locale] as unknown as Flat;

    // The allow-list is deliberately EMPTY: unlike the UI-chrome bundle (brand
    // badges, `{fps}` templates), every error sentence is translatable prose.
    // Both directions pinned, same as UNTRANSLATED_OK in locales.test.ts:
    // an English echo below fails, and nothing may be listed that no longer equals English.
    it(`${locale} has zero English leakage (empty allow-list, both directions)`, () => {
      const UNTRANSLATED_OK: readonly string[] = [];
      for (const [code, value] of Object.entries(catalog)) {
        if (value === en[code]) {
          expect(UNTRANSLATED_OK.includes(code), `${code} equals English but is not allow-listed`).toBe(true);
        }
      }
      for (const code of UNTRANSLATED_OK) {
        expect(catalog[code], `${code} allow-listed but no longer present`).toBeTypeOf('string');
        expect(catalog[code] === en[code], `${code} is allow-listed as identical but no longer equals English`).toBe(true);
      }
    });
  }

  it('ja renders every value in CJK (empty allow-list)', () => {
    const nonCjk = Object.entries(CATALOGS.ja as unknown as Flat)
      .filter(([, value]) => !CJK.test(value))
      .map(([code]) => code);
    expect(nonCjk).toEqual([]);
  });

  for (const locale of Object.keys(LATIN_SPECS) as (keyof typeof LATIN_SPECS)[]) {
    it(`${locale} carries target-language diacriticals in an aggregate of values`, () => {
      const spec = LATIN_SPECS[locale];
      let count = 0;
      for (const value of Object.values(CATALOGS[locale] as unknown as Flat)) {
        if (spec.diacritics.test(value)) count++;
      }
      expect(count).toBeGreaterThanOrEqual(spec.minValues);
    });
  }
});

/**
 * Server-fact semantic pins (review ui__writer M15).
 *
 * Every sentence in this catalog is a statement about SERVER behavior. A
 * fluent-but-false translation passes every structural law above (key parity,
 * no English echo, diacritical bars) while lying to the user — the DE entry
 * for `auth.signups_disabled` rendered "Neue Konten sind … deaktiviert"
 * ("new accounts are disabled", a claim about account STATE) where the server
 * actually closes the ACT of registration and never creates the account
 * (`phlix-server/src/Auth/AuthManager.php:879-883` throws
 * `SignupDisabledException` pre-create → 403 `auth.signups_disabled`).
 *
 * Vacuity-proof by construction, mirroring the estate's HostRoleTerms design:
 * each row asserts STRUCTURED per-code, per-locale claims — `mustName` is the
 * subject noun/verb the sentence cannot be truthful without, `mustNotClaim` is
 * the false reading the server never performs. Rows are seeded from the full
 * 204-code EN↔DE sweep of review M15 (the signups inversion was the only hit)
 * plus the blocked-vs-slow / retry-vs-fatal / who-is-blocked families; extend
 * the table on every future mistranslation cure.
 */
const SERVER_FACT_SEMANTICS: ReadonlyArray<{
  code: ErrorCode;
  locale: PhlixErrorLocale;
  mustName: RegExp;
  mustNotClaim?: RegExp;
  serverFact: string;
}> = [
  // The signup gate closes the ACT of registration in every locale — none may
  // speak about the state of accounts.
  {
    code: 'auth.signups_disabled',
    locale: 'en',
    mustName: /sign-?ups?/i,
    serverFact: 'register() refuses to create the user row (server AuthManager.php:879-883).',
  },
  {
    code: 'auth.signups_disabled',
    locale: 'es',
    mustName: /registro/i,
    serverFact: 'register() refuses to create the user row (server AuthManager.php:879-883).',
  },
  {
    code: 'auth.signups_disabled',
    locale: 'fr',
    mustName: /création/i,
    serverFact: 'register() refuses to create the user row (server AuthManager.php:879-883).',
  },
  {
    code: 'auth.signups_disabled',
    locale: 'de',
    mustName: /Registrierung/i,
    mustNotClaim: /\bKonten sind\b/i,
    serverFact: 'register() refuses to create the user row (server AuthManager.php:879-883); no account — new or otherwise — is disabled by this code.',
  },
  {
    code: 'auth.signups_disabled',
    locale: 'it',
    mustName: /registrazion/i,
    serverFact: 'register() refuses to create the user row (server AuthManager.php:879-883).',
  },
  {
    code: 'auth.signups_disabled',
    locale: 'pt_BR',
    mustName: /cadastro/i,
    serverFact: 'register() refuses to create the user row (server AuthManager.php:879-883).',
  },
  {
    code: 'auth.signups_disabled',
    locale: 'ja',
    mustName: /登録/,
    serverFact: 'register() refuses to create the user row (server AuthManager.php:879-883).',
  },
  // Blocked-vs-slow family: the SERVER is online; only the relay tunnel is
  // missing. A locale must not downgrade the user's read to "server offline"
  // (that is the separate `server.offline` code's fact).
  {
    code: 'server.relay_unavailable',
    locale: 'de',
    mustName: /online/i,
    mustNotClaim: /offline/i,
    serverFact: 'hub reports the server online with an unconnected tunnel; auto-reconnect is expected (server RelayConsumer / hub relay state).',
  },
  {
    code: 'server.no_tunnel',
    locale: 'de',
    mustName: /online/i,
    mustNotClaim: /offline/i,
    serverFact: 'same online-server-missing-tunnel fact as relay_unavailable (shared EN sentence).',
  },
  // Retry-vs-fatal family: a rate limit clears; the advice must stay retryable.
  {
    code: 'rate_limited',
    locale: 'de',
    mustName: /erneut/i,
    mustNotClaim: /endgültig|dauerhaft|permanent/i,
    serverFact: 'server rate limiter unblocks after its window (retry succeeds); nothing is revoked.',
  },
  // Who-is-blocked family: a full watch group is a capacity fact of the
  // GROUP, not a server policy and not the user being disabled.
  {
    code: 'syncplay.group_full',
    locale: 'de',
    mustName: /voll/i,
    mustNotClaim: /deaktiviert|Richtlinie|verboten/i,
    serverFact: 'SyncPlay membership cap reached on that group (syncplay server-side capacity check).',
  },
];

describe('error catalog server-fact semantics', () => {
  for (const pin of SERVER_FACT_SEMANTICS) {
    it(`${pin.locale}/${pin.code} names the true server subject${pin.mustNotClaim ? ' and not the false reading' : ''}`, () => {
      const value = (CATALOGS[pin.locale] as unknown as Flat)[pin.code];
      expect(typeof value, `${pin.locale}/${pin.code} missing`).toBe('string');
      expect(value, `${pin.locale}/${pin.code} must name ${String(pin.mustName)} — ${pin.serverFact}`).toMatch(pin.mustName);
      if (pin.mustNotClaim) {
        expect(value, `${pin.locale}/${pin.code} must not claim ${String(pin.mustNotClaim)} — ${pin.serverFact}`).not.toMatch(pin.mustNotClaim);
      }
    });
  }
});

describe('error catalog side tables', () => {
  const TITLE_CODES = ['server.offline', 'server.relay_unavailable', 'server.no_tunnel'];

  it('ERROR_TITLES covers exactly the Browse EmptyState codes in every locale', () => {
    for (const locale of LOCALES) {
      expect(Object.keys(ERROR_TITLES[locale]).sort()).toEqual([...TITLE_CODES].sort());
      for (const [code, title] of Object.entries(ERROR_TITLES[locale])) {
        expect(isRegisteredErrorCode(code), code).toBe(true);
        expect(title, `${locale}:${code}`).toBeTruthy();
      }
    }
  });

  it('ERROR_TITLES keeps non-empty values without English echo outside en', () => {
    const enTitles = ERROR_TITLES.en as Flat;
    for (const locale of TRANSLATED_LOCALES) {
      for (const [code, title] of Object.entries(ERROR_TITLES[locale])) {
        expect(title!.trim().length, `${locale}:${code}`).toBeGreaterThan(0);
        expect(title === enTitles[code], `${locale}:${code} title equals English`).toBe(false);
      }
    }
  });

  it('GENERIC_ERROR_MESSAGE is complete for every locale with CJK in ja', () => {
    expect(Object.keys(GENERIC_ERROR_MESSAGE).sort()).toEqual([...LOCALES].sort());
    for (const locale of LOCALES) {
      expect(GENERIC_ERROR_MESSAGE[locale].trim().length).toBeGreaterThan(0);
    }
    expect(CJK.test(GENERIC_ERROR_MESSAGE.ja)).toBe(true);
  });

  it('every locale catalog is a distinct object (no shared reference aliases)', () => {
    // Sweeps the AUTHORED leaf objects (phlix-ui-shell-026): the loader's
    // degradation aliasing (unprimed views all yield English) is a SEPARATE
    // law pinned in the seam describe below, never a reference-sharing defect.
    const seen = new Set<object>();
    for (const locale of LOCALES) {
      const catalog = CATALOGS[locale];
      expect(seen.has(catalog), locale).toBe(false);
      seen.add(catalog);
    }
  });
});

/**
 * The loader seam (phlix-ui-shell-026): the error-copy twin of the
 * `loadLocaleMessages` law in `locales/index.ts`. Pins the fresh-module
 * degradation floor FIRST (vitest runs file-isolated and describes in
 * order, so nothing has primed yet here), then the loaders, then loads —
 * identity, memoisation, and the synchronous RangeError on unknown tags.
 */
describe('error catalog loader seam (phlix-ui-shell-026)', () => {
  it('unprimed translated views synchronously degrade to the eager English catalog', () => {
    for (const tag of TRANSLATED_LOCALES) {
      expect(isErrorCatalogLoaded(tag), tag).toBe(false);
      // Own-key shape survives the getters (resolveErrorLocale's probe law).
      expect(Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, tag), tag).toBe(true);
      // Identity, not equality: the pre-load view IS the English object.
      expect(ERROR_MESSAGES[tag], tag).toBe(EN_ERROR_CATALOG);
      // The resolver rides that view: localized locale + registered code
      // still answers with the EN sentence before priming (never throws,
      // never stalls — the whole point of the sync floor).
      expect(errorCodeMessage('auth.required', tag)).toBe(en['auth.required']!);
    }
    expect(isErrorCatalogLoaded('en')).toBe(true);
    expect(ERROR_MESSAGES.en).toBe(EN_ERROR_CATALOG);
  });

  it('ERROR_CATALOG_LOADERS registers exactly the six translated tags; codes list is en-first', () => {
    expect(Object.keys(ERROR_CATALOG_LOADERS).sort()).toEqual([...TRANSLATED_LOCALES].sort());
    expect(ERROR_CATALOG_CODES).toEqual(['en', ...Object.keys(ERROR_CATALOG_LOADERS)]);
  });

  it('loadErrorCatalog("en") resolves the eager catalog without a chunk', async () => {
    await expect(loadErrorCatalog('en')).resolves.toBe(EN_ERROR_CATALOG);
  });

  it('each translated tag loads its leaf catalog by identity — no copies', async () => {
    for (const tag of TRANSLATED_LOCALES) {
      const catalog = await loadErrorCatalog(tag);
      expect(catalog, tag).toBe(CATALOGS[tag]);
      expect(isErrorCatalogLoaded(tag), tag).toBe(true);
    }
  });

  it('repeat loads share one memoised promise (no second chunk)', async () => {
    for (const tag of TRANSLATED_LOCALES) {
      expect(loadErrorCatalog(tag)).toBe(loadErrorCatalog(tag));
    }
  });

  it('unknown tags throw RangeError synchronously, message pinned', () => {
    for (const junk of ['xx', '', 'ES', 'constructor', 'toString', '__proto__']) {
      expect(() => loadErrorCatalog(junk), junk).toThrow(RangeError);
      expect(() => loadErrorCatalog(junk), junk).toThrow(
        'phlix-ui: no error catalog registered for tag ' + JSON.stringify(junk),
      );
    }
  });

  it('isPhlixErrorLocaleCode accepts all seven own tags, rejects everything else', () => {
    for (const tag of LOCALES) expect(isPhlixErrorLocaleCode(tag), tag).toBe(true);
    for (const junk of ['xx', '', 'EN', 'constructor', 'toString', '__proto__', 'pt-br']) {
      expect(isPhlixErrorLocaleCode(junk), junk).toBe(false);
    }
  });

  it('after priming, the sync views are the real catalogs (getter flips with the load)', async () => {
    await Promise.all(TRANSLATED_LOCALES.map((tag) => loadErrorCatalog(tag)));
    for (const tag of TRANSLATED_LOCALES) {
      expect(ERROR_MESSAGES[tag], tag).toBe(CATALOGS[tag]);
    }
  });
});

describe('errorCodeMessage — degradation matrix', () => {
  // The localized legs of this matrix require the seam primed — the expected
  // side reads the authored CATALOGS, so the real side must resolve through
  // loaded views. The unprimed floor is pinned by the seam describe above.
  beforeAll(async () => {
    await Promise.all(TRANSLATED_LOCALES.map((tag) => loadErrorCatalog(tag)));
  });

  it('resolves a registered code per locale, and from en when no locale is given', () => {
    const code: ErrorCode = 'auth.required';
    expect(errorCodeMessage(code)).toBe(en[code]!);
    for (const locale of TRANSLATED_LOCALES) {
      expect(errorCodeMessage(code, locale)).toBe((CATALOGS[locale] as unknown as Flat)[code]);
    }
  });

  it('an unknown code falls through to the caller fallback (server debug text)', () => {
    expect(errorCodeMessage('no.such.code', 'es', 'The server said no.')).toBe('The server said no.');
    expect(errorCodeMessage('no.such.code', null, 'The server said no.')).toBe('The server said no.');
  });

  it('blank/whitespace fallback behaves as absent and lands on the generic label', () => {
    expect(errorCodeMessage('no.such.code', 'fr', '   ')).toBe(GENERIC_ERROR_MESSAGE.fr);
    expect(errorCodeMessage('no.such.code', 'ja')).toBe(GENERIC_ERROR_MESSAGE.ja);
  });

  it('empty / null / undefined / non-string codes degrade through the chain without throwing', () => {
    expect(errorCodeMessage('', 'es', 'keep me')).toBe('keep me');
    expect(errorCodeMessage(null, 'es', 'keep me')).toBe('keep me');
    expect(errorCodeMessage(undefined, 'es', 'keep me')).toBe('keep me');
    // Untrusted runtime values (JS consumers) must parse-degrade, never crash.
    expect(() => errorCodeMessage(42 as unknown as string, 'de', null)).not.toThrow();
    expect(errorCodeMessage(42 as unknown as string, 'de', null)).toBe(GENERIC_ERROR_MESSAGE.de);
    expect(errorCodeMessage({} as unknown as string, 'de')).toBe(GENERIC_ERROR_MESSAGE.de);
  });

  it('an invalid runtime locale tag degrades to en, keeping the code message', () => {
    const code: ErrorCode = 'quota.exceeded';
    expect(errorCodeMessage(code, 'xx' as unknown as PhlixErrorLocale)).toBe(en[code]!);
    expect(errorCodeMessage('no.such.code', 'xx' as unknown as PhlixErrorLocale, null)).toBe(
      GENERIC_ERROR_MESSAGE.en,
    );
  });

  // [phlix-ui-shell-047 / S-ui-shell-28] The locale probe must test OWN keys.
  // The `in` operator also matches prototype members, so 'constructor' (and
  // friends) resolved as real locales and the unregistered-code path returned
  // GENERIC_ERROR_MESSAGE['constructor'] — a FUNCTION where the signature
  // promises a string. Own-property semantics degrade every prototype key to
  // 'en' exactly like any other invalid tag (title leg pinned as a
  // behavior-lock: the registry code never hits a prototype member either way).
  it('a prototype-key locale tag degrades to en, never a prototype member', () => {
    const code: ErrorCode = 'quota.exceeded';
    for (const tag of ['constructor', 'toString', 'hasOwnProperty', 'valueOf', '__proto__']) {
      expect(errorCodeMessage(code, tag as unknown as PhlixErrorLocale), tag).toBe(en[code]!);
      const generic = errorCodeMessage('no.such.code', tag as unknown as PhlixErrorLocale, null);
      expect(typeof generic, tag).toBe('string');
      expect(generic, tag).toBe(GENERIC_ERROR_MESSAGE.en);
      expect(errorCodeTitle('server.offline', tag as unknown as PhlixErrorLocale), tag).toBe(
        'Server offline',
      );
    }
  });

  it('a registered code ALWAYS beats a provided fallback (code-first doctrine)', () => {
    const code: ErrorCode = 'rate_limited';
    expect(errorCodeMessage(code, 'en', 'STALE SERVER TEXT')).toBe(en[code]!);
    expect(errorCodeMessage(code, 'pt_BR', 'STALE SERVER TEXT')).toBe(
      (CATALOGS.pt_BR as unknown as Flat)[code],
    );
  });

  it('every registered code resolves locale-first in all seven locales (full sweep)', () => {
    for (const code of ERROR_CODES) {
      for (const locale of LOCALES) {
        const message = errorCodeMessage(code, locale, 'IGNORED');
        expect(message, `${locale}:${code}`).toBe((CATALOGS[locale] as unknown as Flat)[code]!);
      }
    }
  });
});

describe('errorCodeTitle', () => {
  it('returns the localized headline for the Browse codes', () => {
    expect(errorCodeTitle('server.offline')).toBe('Server offline');
    expect(errorCodeTitle('server.offline', 'es')).toBe(ERROR_TITLES.es['server.offline']);
    expect(errorCodeTitle('server.no_tunnel', 'ja')).toBe(ERROR_TITLES.ja['server.no_tunnel']);
  });

  it('returns null for registered codes without a title, and for any junk', () => {
    expect(errorCodeTitle('auth.required')).toBeNull();
    expect(errorCodeTitle('not.a.code')).toBeNull();
    expect(errorCodeTitle(null)).toBeNull();
    expect(errorCodeTitle(undefined)).toBeNull();
    expect(errorCodeTitle('')).toBeNull();
    expect(errorCodeTitle(7 as unknown as string)).toBeNull();
  });
});

describe('isRegisteredErrorCode', () => {
  it('accepts every registry code verbatim', () => {
    for (const code of ERROR_CODES) expect(isRegisteredErrorCode(code), code).toBe(true);
  });

  it('rejects near-misses and non-strings', () => {
    for (const junk of ['', ' AUTH.REQUIRED ', 'auth.required ', 'auth.require', 'nope', 42, null, undefined, {}]) {
      expect(isRegisteredErrorCode(junk)).toBe(false);
    }
  });
});
