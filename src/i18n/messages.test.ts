/**
 * Source file.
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
  mergeMessages,
  createTranslator,
  pluralMessageKeys,
  type MessageKey,
  type PhlixMessagesConfig,
} from './messages';
import { ES_MESSAGES } from './locales/es';
import { FR_MESSAGES } from './locales/fr';
import { DE_MESSAGES } from './locales/de';
import { IT_MESSAGES } from './locales/it';
import { PT_BR_MESSAGES } from './locales/pt_BR';
import { JA_MESSAGES } from './locales/ja';
import { type PhlixLocaleCode } from './locales';
import { selectPluralTemplate } from '../utils/plural';

describe('i18n message catalog (R6.5c)', () => {
  describe('DEFAULT_MESSAGES', () => {
    it('is a two-level catalog of non-empty English strings', () => {
      const groups = Object.entries(DEFAULT_MESSAGES);
      expect(groups.length).toBeGreaterThan(0);
      for (const [group, entries] of groups) {
        expect(entries, group).toBeTypeOf('object');
        const leaves = Object.entries(entries as Record<string, unknown>);
        expect(leaves.length, group).toBeGreaterThan(0);
        for (const [key, value] of leaves) {
          expect(value, `${group}.${key}`).toBeTypeOf('string');
          expect((value as string).length, `${group}.${key}`).toBeGreaterThan(0);
        }
      }
    });

    it('includes the seed keys the adopted surfaces rely on', () => {
      expect(DEFAULT_MESSAGES.common.retry).toBe('Retry');
      expect(DEFAULT_MESSAGES.common.close).toBe('Close');
      expect(DEFAULT_MESSAGES.player.play).toBe('Play');
      expect(DEFAULT_MESSAGES.player.pause).toBe('Pause');
      expect(DEFAULT_MESSAGES.player.resumeFrom).toBe('Resume from {time}?');
    });

    it('carries the missing-id guards as user prose, not dev jargon (phlix-ui-pages-058)', () => {
      expect(DEFAULT_MESSAGES.books.missingBookId).toBe('No book was selected. Choose one from your library.');
      expect(DEFAULT_MESSAGES.player.missingAudiobookId).toBe('No audiobook was selected. Choose one from your library.');
    });
  });

  describe('mergeMessages', () => {
    it('returns the English defaults when no overrides are given', () => {
      expect(mergeMessages()).toEqual(DEFAULT_MESSAGES);
      expect(mergeMessages(undefined)).toEqual(DEFAULT_MESSAGES);
    });

    it('returns a defensive copy, not the DEFAULT_MESSAGES reference', () => {
      const merged = mergeMessages();
      expect(merged).not.toBe(DEFAULT_MESSAGES);
      expect(merged.player).not.toBe(DEFAULT_MESSAGES.player);
    });

    it('deep-partially overrides a single key, keeping siblings and other groups', () => {
      const merged = mergeMessages({ player: { play: 'Reproducir' } });
      expect(merged.player.play).toBe('Reproducir');
      // sibling key in the same group survives
      expect(merged.player.pause).toBe(DEFAULT_MESSAGES.player.pause);
      // other groups survive untouched
      expect(merged.common.retry).toBe(DEFAULT_MESSAGES.common.retry);
    });

    it('ignores a non-object group override without throwing', () => {
      const merged = mergeMessages({ player: null } as unknown as PhlixMessagesConfig);
      expect(merged.player).toEqual(DEFAULT_MESSAGES.player);
    });

    it('does not mutate DEFAULT_MESSAGES', () => {
      mergeMessages({ player: { play: 'mutated?' } });
      expect(DEFAULT_MESSAGES.player.play).toBe('Play');
    });
  });

  describe('createTranslator / t', () => {
    it('resolves a key to its English default', () => {
      const t = createTranslator();
      expect(t('player.play')).toBe('Play');
      expect(t('common.retry')).toBe('Retry');
    });

    it('resolves a consumer override and leaves non-overridden keys as defaults', () => {
      const t = createTranslator({ common: { retry: 'Try again' } });
      expect(t('common.retry')).toBe('Try again');
      expect(t('player.play')).toBe('Play');
    });

    it('interpolates {param} placeholders', () => {
      const t = createTranslator();
      expect(t('player.resumeFrom', { time: '4:01' })).toBe('Resume from 4:01?');
    });

    it('coerces number params, including 0', () => {
      const t = createTranslator({ common: { retry: 'count={n}' } });
      expect(t('common.retry', { n: 0 })).toBe('count=0');
      expect(t('common.retry', { n: 12 })).toBe('count=12');
    });

    it('leaves a placeholder literal when its param is missing or undefined', () => {
      const t = createTranslator({ common: { retry: 'Hi {name}' } });
      expect(t('common.retry')).toBe('Hi {name}');
      expect(t('common.retry', {})).toBe('Hi {name}');
      expect(t('common.retry', { name: undefined as unknown as string })).toBe('Hi {name}');
    });

    it('replaces every occurrence and supports multiple params', () => {
      const t = createTranslator({ common: { retry: '{a}-{b}-{a}' } });
      expect(t('common.retry', { a: '1', b: '2' })).toBe('1-2-1');
    });

    it('ignores extra params not referenced by the template', () => {
      const t = createTranslator();
      expect(t('player.play', { unused: 'x' })).toBe('Play');
    });

    it('echoes the key when the group or leaf is unknown (never undefined)', () => {
      const t = createTranslator();
      expect(t('nope.nokey' as MessageKey)).toBe('nope.nokey');
      expect(t('player.nokey' as MessageKey)).toBe('player.nokey');
      expect(t('nodot' as MessageKey)).toBe('nodot');
    });
  });

  /**
   * S134 — plural selection.
   *
   * The catalogue has always authored plurals in the pipe form, but the resolver
   * only interpolated, so `'{count} member | {count} members'` reached the screen
   * verbatim: users read `2 member | 2 members`. Selection now runs BEFORE
   * interpolation, via `Intl.PluralRules`.
   */
  describe('pluralMessageKeys', () => {
    it('finds the pipe-form messages by scanning the catalogue, not from a hand-kept list', () => {
      const keys = pluralMessageKeys();
      expect(keys.length).toBeGreaterThan(0);
      // Every reported key must really be a pipe template — the derivation, not a copy.
      for (const key of keys) {
        const [group, leaf] = key.split('.') as [string, string];
        const value = (DEFAULT_MESSAGES as unknown as Record<string, Record<string, string>>)[
          group
        ]![leaf]!;
        expect(value, key).toContain('|');
      }
    });

    it('reports EVERY pipe message in the catalogue (no separator survives a t() call)', () => {
      // Independently re-derive the set here: if `pluralMessageKeys` ever narrows
      // (e.g. someone scopes it to one group), this catches it.
      const expected: string[] = [];
      for (const [group, entries] of Object.entries(DEFAULT_MESSAGES)) {
        for (const [leaf, value] of Object.entries(entries as Record<string, string>)) {
          if (value.includes('|')) expected.push(`${group}.${leaf}`);
        }
      }
      expect([...pluralMessageKeys()].sort()).toEqual(expected.sort());
      // The three known at the time of writing, so a REMOVAL is also visible.
      expect(expected).toEqual(
        expect.arrayContaining(['syncplay.members', 'music.albumCount', 'music.trackCount']),
      );
    });

    it('resolves every plural message to a separator-free string at every boundary count', () => {
      const t = createTranslator();
      for (const key of pluralMessageKeys()) {
        for (const count of [0, 1, 2, 5, 100]) {
          const out = t(key as MessageKey, { count });
          expect(out, `${key}/${count}`).not.toContain('|');
          expect(out, `${key}/${count}`).not.toContain('{count}');
        }
      }
    });
  });

  describe('createTranslator — plural selection', () => {
    it('selects singular vs plural for a pipe message and interpolates the count', () => {
      const t = createTranslator();
      expect(t('syncplay.members', { count: 1 })).toBe('1 member');
      expect(t('syncplay.members', { count: 2 })).toBe('2 members');
      expect(t('syncplay.members', { count: 0 })).toBe('0 members');
    });

    it('selects for the music counts too', () => {
      const t = createTranslator();
      expect(t('music.albumCount', { count: 1 })).toBe('1 album');
      expect(t('music.albumCount', { count: 9 })).toBe('9 albums');
      expect(t('music.trackCount', { count: 1 })).toBe('1 track');
      expect(t('music.trackCount', { count: 12 })).toBe('12 tracks');
    });

    /**
     * S-pages-041 (finding ui-pages-056) — the reader/book page counts moved from
     * template text (`{{ page_count }} pages`) onto the pipe-plural catalog key.
     * The English arms are pinned here; the mounted pages pin their own call sites
     * (BookDetailPage.test.ts / BooksPage.test.ts).
     */
    it('routes books.pagesCount through the plural machinery', () => {
      expect(pluralMessageKeys()).toContain('books.pagesCount');
      const t = createTranslator();
      expect(t('books.pagesCount', { count: 1 })).toBe('1 page');
      expect(t('books.pagesCount', { count: 2 })).toBe('2 pages');
      expect(t('books.pagesCount', { count: 480 })).toBe('480 pages');
    });

    /**
     * The finding's Slavic leg: `n === 1` was never the plural test in Polish —
     * CLDR pl splits one(1) / few(2–4, minus 12–14) / many(0, 5+, 12–14). A
     * four-segment pl fixture run through the SAME selector the translator uses
     * proves the few form is reachable, which the old template text could never
     * render. (Locale-explicit because `t()` selects on the host locale — the
     * same shape as the Russian mapping pins in utils/plural.test.ts.)
     */
    it('shows the pl few-form for a page-count plural', () => {
      const pl = '{count} strona | {count} strony | {count} stron | {count} strony';
      expect(selectPluralTemplate(pl, 1, { locale: 'pl' })).toBe('{count} strona'); // one
      expect(selectPluralTemplate(pl, 3, { locale: 'pl' })).toBe('{count} strony'); // few
      expect(selectPluralTemplate(pl, 24, { locale: 'pl' })).toBe('{count} strony'); // few
      expect(selectPluralTemplate(pl, 0, { locale: 'pl' })).toBe('{count} stron'); // many
      expect(selectPluralTemplate(pl, 12, { locale: 'pl' })).toBe('{count} stron'); // many
      expect(selectPluralTemplate(pl, 480, { locale: 'pl' })).toBe('{count} stron'); // many
      // The shipped English two-segment template degrades honestly under pl:
      // the few slot takes the last supplied form — never a separator leak.
      const en = DEFAULT_MESSAGES.books.pagesCount;
      expect(selectPluralTemplate(en, 3, { locale: 'pl' })).toBe('{count} pages');
    });

    /**
     * S-ui-pages-41 (finding phlix-ui-pages-028) — the music `*Total`/`tracksOnPage`
     * keys display through a pre-formatted {total} while the numeric {count} drives
     * plural selection. Passing `toLocaleString()` as {count} was the defect: on a
     * dot-grouping host Number('1.000') coerces to 1, so 1.000 German albums rendered
     * the SINGULAR form ('1.000 Album'). The pin below proves the fixed contract:
     * the plural form fires from the raw count and the grouped digits survive in the
     * display value untouched.
     */
    it('keeps the German plural form when the display total is dot-grouped (phlix-ui-pages-028)', () => {
      const t = createTranslator(DE_MESSAGES);
      expect(t('music.albumsTotal', { count: 1000, total: '1.000' })).toBe('1.000 Alben');
      expect(t('music.albumsTotal', { count: 1, total: '1' })).toBe('1 Album');
      expect(t('music.artistsTotal', { count: 2197, total: '2.197' })).toBe('2.197 Künstler');
      expect(t('music.tracksTotal', { count: 29245, total: '29.245' })).toBe('29.245 Titel');
      // The legacy broken shape, documented: the OLD `{count}`-display template fed
      // a dot-grouped STRING as the count coerced to 1 and selected the SINGULAR
      // form — '1.000 Album'. That is the defect this step retired at the call sites.
      const legacy = createTranslator({ music: { albumsTotal: '{count} Album | {count} Alben' } });
      expect(legacy('music.albumsTotal', { count: '1.000' })).toBe('1.000 Album');
    });

    it('accepts a numeric-string count (params are `string | number`)', () => {
      const t = createTranslator();
      expect(t('syncplay.members', { count: '1' })).toBe('1 member');
      expect(t('syncplay.members', { count: '4' })).toBe('4 members');
    });

    it('degrades a count-less plural call to the LAST form rather than leaking the separator', () => {
      // This is the safety net for the `SyncPlayModal.vue` defect; the
      // `plural/plural-message-needs-count` lint rule is what actually prevents it.
      const t = createTranslator();
      /* eslint-disable plural/plural-message-needs-count -- these calls omit `count`
         ON PURPOSE: they are the test for the degradation path. The rule flagging
         them is the rule working, and disabling it here (with a reason) rather
         than exempting test files keeps the rule live everywhere else. */
      expect(t('syncplay.members')).toBe('{count} members');
      expect(t('syncplay.members')).not.toContain('|');
      expect(t('syncplay.members', { name: 'x' })).toBe('{count} members');
      /* eslint-enable plural/plural-message-needs-count */
    });

    it('selects on a consumer OVERRIDE, so a translated plural works too', () => {
      const t = createTranslator({ syncplay: { members: '{count} Mitglied | {count} Mitglieder' } });
      expect(t('syncplay.members', { count: 1 })).toBe('1 Mitglied');
      expect(t('syncplay.members', { count: 3 })).toBe('3 Mitglieder');
    });

    it('leaves non-plural messages exactly as before (no behavioral drift)', () => {
      const t = createTranslator();
      expect(t('player.play')).toBe('Play');
      expect(t('player.resumeFrom', { time: '4:01' })).toBe('Resume from 4:01?');
      expect(t('common.retry', { count: 2 })).toBe('Retry');
    });
  });

  /**
   * phlix-ui-shell-057 — revoke-failure catalog voice.
   *
   * The three English revoke-failure rows share one construction,
   * `Couldn’t revoke the <noun>.`; the mcpTokens row had dropped the article
   * ('Couldn’t revoke token.') and its mirror had drifted to a one-off
   * construction in each locale. The walk below holds the English voice
   * mechanically (any `Couldn’t revoke …` value must carry the article, so a
   * future bare noun in any key is red, not just a re-pin of these three), and
   * the pinned table holds the seven shipped lines — the exact strings, so
   * silent drift in either direction rotates a pin loudly (the same
   * rotate-and-pin posture the copy-law tripwires use in locales.test.ts).
   */
  describe('revoke-failure voice (phlix-ui-shell-057)', () => {
    it('every English “Couldn’t revoke …” line carries the definite article', () => {
      for (const [group, entries] of Object.entries(DEFAULT_MESSAGES)) {
        for (const [key, value] of Object.entries(entries as Record<string, string>)) {
          if (value.startsWith('Couldn’t revoke')) {
            expect(value, `${group}.${key}`).toMatch(/^Couldn’t revoke the /);
          }
        }
      }
    });

    it('pins the three English revoke-failure rows to the uniform voice', () => {
      expect(DEFAULT_MESSAGES.invite.revokeFailed).toBe('Couldn’t revoke the invite link.');
      expect(DEFAULT_MESSAGES.shares.revokeFailed).toBe('Couldn’t revoke the share.');
      expect(DEFAULT_MESSAGES.mcpTokens.revokeFailed).toBe('Couldn’t revoke the token.');
    });

    it('pins each mirror bundle’s mcpTokens.revokeFailed to its sibling construction', () => {
      // Every expected value mirrors the construction its own bundle's
      // invite/shares revokeFailed rows already use (article-carrying in the
      // five Latin languages — where es already complied and was left
      // unchanged — and the 'Xの取り消しに失敗しました。' noun form in ja).
      const mirrors: Record<PhlixLocaleCode, string> = {
        es: 'No se pudo revocar el token.',
        fr: 'Échec de la révocation du jeton.',
        de: 'Widerrufen des Tokens fehlgeschlagen.',
        it: 'Revoca del token non riuscita.',
        pt_BR: 'Falha ao revogar o token.',
        ja: 'トークンの取り消しに失敗しました。',
      };
      const bundles: Record<PhlixLocaleCode, { mcpTokens: { revokeFailed: string } }> = {
        es: ES_MESSAGES,
        fr: FR_MESSAGES,
        de: DE_MESSAGES,
        it: IT_MESSAGES,
        pt_BR: PT_BR_MESSAGES,
        ja: JA_MESSAGES,
      };
      for (const tag of Object.keys(mirrors) as PhlixLocaleCode[]) {
        expect(bundles[tag].mcpTokens.revokeFailed, `${tag}.mcpTokens.revokeFailed`).toBe(
          mirrors[tag],
        );
      }
    });
  });

  /**
   * phlix-ui-shell-038 — the session-expiry line has ONE owner (S-shell-029).
   *
   * `auth.sessionExpired` and `invite.sessionExpired` shipped byte-identical in
   * English AND in all six mirror bundles, so one sentence had two keys and a
   * translator could correct half of it. The cure routes the invite page's 401
   * arm through `auth.sessionExpired` and marks the twin `@deprecated`. The twin
   * is NOT deleted: the seven bundles ship exact key-set identity and the
   * tizen/windows consumers pin bundle↔installed equality, so removal is a
   * breaking change that rides the next MAJOR per the README release policy, and
   * no alias ships (an alias key would be new public API). Teeth:
   *
   *   A. the twin is byte-identical to the canonical key in all seven catalogs —
   *      the routing moved a key, never a word, in any locale;
   *   B. a live call-site census over src/ (source-reading, the
   *      `locales.test.ts` :title-walk idiom): zero `t('invite.sessionExpired')`,
   *      exactly the two `t('auth.sessionExpired')` sites (shell toast + invite
   *      401 arm), so the deprecated key renders nothing and a re-bound call
   *      site reddens the suite instead of quietly re-duplicating the string;
   *   C. the retirement law sits AT the definition (the dated-hold posture
   *      `spelling-standard.test.ts` pins), on the twin and not the canonical.
   */
  describe('session-expiry line has one owner (phlix-ui-shell-038)', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    // The census walks the whole src/ tree — the call sites live in app/ and
    // pages/, not beside the catalog (same `..` root the :title walk in
    // locales.test.ts uses).
    const srcDir = join(here, '..');
    // NB: `new URL('messages.ts', import.meta.url)` is NOT usable here —
    // Vite's asset-import rewrite turns the file: base into a dev-server http:
    // URL ("must be of scheme file"). Same reason the README read in
    // locales.test.ts passes a VARIABLE rel; `join` is safe.
    const messagesSrc = readFileSync(join(here, 'messages.ts'), 'utf8');

    /** Count `t('<key>')` call sites across shipped sources (tests excluded). */
    function callSites(key: string): number {
      const needle = `t('${key}')`;
      let hits = 0;
      for (const rel of readdirSync(srcDir, { recursive: true, encoding: 'utf8' })) {
        if (!/\.(vue|ts)$/.test(rel) || rel.endsWith('.test.ts') || rel.endsWith('.d.ts')) continue;
        hits += readFileSync(join(srcDir, rel), 'utf8').split(needle).length - 1;
      }
      return hits;
    }

    it('the retired twin never renders: zero call sites, canonical has both', () => {
      expect(callSites('invite.sessionExpired'), 'invite.sessionExpired gained a call site').toBe(0);
      // 2 = the app-shell auth-expired toast + AcceptInvitePage's 401 arm. A
      // floor-and-ceiling pin, so a deleted site is as loud as a re-added twin.
      expect(callSites('auth.sessionExpired')).toBe(2);
    });

    it('the two keys are byte-identical in all seven catalogs', () => {
      // The collapse must not be a re-word in disguise: whatever the invite page
      // rendered before, it renders the same bytes now, in every locale.
      expect(DEFAULT_MESSAGES.invite.sessionExpired).toBe(DEFAULT_MESSAGES.auth.sessionExpired);
      expect(DEFAULT_MESSAGES.auth.sessionExpired).toBe('Session expired. Please sign in again.');
      const mirrors: Record<PhlixLocaleCode, { auth: { sessionExpired: string }; invite: { sessionExpired: string } }> = {
        es: ES_MESSAGES,
        fr: FR_MESSAGES,
        de: DE_MESSAGES,
        it: IT_MESSAGES,
        pt_BR: PT_BR_MESSAGES,
        ja: JA_MESSAGES,
      };
      for (const tag of Object.keys(mirrors) as PhlixLocaleCode[]) {
        expect(
          mirrors[tag].invite.sessionExpired,
          `${tag}: twin drifted from the canonical line`,
        ).toBe(mirrors[tag].auth.sessionExpired);
      }
    });

    it('the twin is annotated @deprecated with the retirement law at its definition', () => {
      const lines = messagesSrc.split('\n');
      const keyLines: number[] = [];
      lines.forEach((line, i) => {
        if (line.trimStart().startsWith('sessionExpired:')) keyLines.push(i);
      });
      // auth + invite. A third copy of the line re-opens the finding.
      expect(keyLines.length, 'exactly two sessionExpired definitions').toBe(2);
      const windowAbove = (i: number) => lines.slice(Math.max(0, i - 14), i).join('\n');
      const twin = windowAbove(keyLines[1]!);
      expect(twin, 'invite.sessionExpired lost its @deprecated tag').toContain('@deprecated');
      expect(twin, 'the retirement path is not documented at the key').toContain('MAJOR');
      expect(twin, 'the no-alias law is not stated at the key').toContain('no alias');
      expect(windowAbove(keyLines[0]!), 'the canonical key must stay live').not.toContain('@deprecated');
    });
  });
});
