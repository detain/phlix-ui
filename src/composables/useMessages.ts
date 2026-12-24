/**
 * useMessages — the i18n-readiness composable resolving strings through the catalog (R6.5c).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { inject } from 'vue';
import type { PhlixAppConfig } from '../app/types';
import type { PhlixErrorLocale } from '../i18n/errors';
import { createTranslator, type Translate } from '../i18n/messages';

/** Return shape of {@link useMessages}. Destructure `t` to translate. */
export interface UseMessages {
  /** Resolve a `group.key` message to its (optionally overridden) string. */
  t: Translate;
}

/* ------------------------------------------------------------------------- *
 * <html lang>/dir sync seam (phlix-ui-shell-020)
 *
 * The package renders localized text but used to leave the DOM language
 * contract untouched: hosted SPA shells served `<html lang="en">` forever,
 * screen readers picked the wrong pronunciation table for non-English
 * locales, and lang-aware hyphenation/font fallback in host CSS misfired.
 * The i18n composable owns the fix so every host inherits it — no host
 * wiring, no new public entry points, no change to the `UseMessages` shape.
 * ------------------------------------------------------------------------- */

/** DOM `dir` values this seam can assign to `<html>`. */
export type HtmlDirection = 'ltr' | 'rtl';

/**
 * The shipped UI tags — exactly `PhlixErrorLocale` (English plus the six
 * complete message bundles under `src/i18n/locales/`). Deliberately a
 * literal list, NOT derived from the locale registry or `ERROR_MESSAGES`:
 * the locale barrel is now a DATA-FREE loader seam (phlix-ui-shell-009,
 * S-ui-shell-25) so deriving from `Object.keys(LOCALE_LOADERS)` would be
 * harmless — and while the translated error catalogs moved behind their own
 * loader seam (phlix-ui-shell-026), `ERROR_MESSAGES` still drags the eager
 * English catalog plus the contracts registry into any graph that merely
 * touches it, including this composable. The package declares a limited
 * `sideEffects` list (styles only — phlix-ui-shell-023), which does not
 * exempt plain data modules the seam would reference. The drift guard
 * lives in `useMessages.test.ts`: it pins this list against
 * `Object.keys(LOCALE_LOADERS)` ∪ 'en', so an eighth locale cannot ship
 * without this table being noticed.
 */
const SHIPPED_LOCALE_TAGS = ['en', 'es', 'fr', 'de', 'it', 'pt_BR', 'ja'] as const;

/**
 * Primary subtags that render right-to-left. Every shipped tag is LTR today;
 * the table exists so the CONCEPT ships now rather than as a future
 * second seam to forget — when an Arabic/Hebrew/Persian/Urdu bundle is ever
 * added, `dir="rtl"` derives from the tag automatically. BCP-47 direction
 * is a property of the primary subtag, so the lookup trims region/script
 * suffixes ('he-IL' → 'he').
 */
const RTL_PRIMARY_SUBTAGS = ['ar', 'he', 'fa', 'ur'] as const;

/**
 * Resolve a language tag to the `<html>` direction: `'rtl'` when the primary
 * subtag is in the RTL table, `'ltr'` otherwise (the HTML initial value).
 * Exported so the table is conviction-testable at unit level without adding
 * any catalog string for an RTL tag.
 */
export function htmlDirectionFor(tag: string): HtmlDirection {
  const primary = tag.split(/[-_]/)[0].toLowerCase();
  return (RTL_PRIMARY_SUBTAGS as readonly string[]).includes(primary) ? 'rtl' : 'ltr';
}

/**
 * Resolve a config locale to the DOM pair {@link syncHtmlLocaleAttributes}
 * writes. A nullish or unknown tag degrades to English — the same posture
 * `resolveErrorLocale()` in `src/i18n/errors.ts` enforces for the error
 * catalogs (membership is tested by list inclusion, so a prototype key
 * like 'constructor' degrades exactly like any invalid tag). `pt_BR`
 * normalizes to the BCP-47 hyphen form `'pt-BR'` — the same normalization
 * `src/components/player/captions.ts` applies before handing a tag to
 * platform APIs (`locale.replace(/_/g, '-')`).
 */
export function htmlLocaleFor(tag: string | null | undefined): { lang: string; dir: HtmlDirection } {
  const known = typeof tag === 'string' && (SHIPPED_LOCALE_TAGS as readonly string[]).includes(tag);
  const lang = (known ? tag : 'en').replace(/_/g, '-');
  return { lang, dir: htmlDirectionFor(lang) };
}

/**
 * Mirror the active UI locale onto `document.documentElement`'s `lang` and
 * `dir` attributes (phlix-ui-shell-020). Called by `createPhlixApp` at boot
 * and by {@link useMessages} on every setup, so the DOM contract follows the
 * catalog regardless of how the host came by its config. Idempotent: each
 * attribute is touched ONLY when its value actually moves, so repeated
 * mounts/boots never thrash the DOM. SSR-safe with the conservative
 * environment-guard shape of `hostHasKeyboardInput()` (player shortcuts)
 * and the single-window-check doctrine of `api/syncplay.ts`: with no
 * `document` (or a patched global without a usable element) this is a
 * no-op, never a throw.
 */
export function syncHtmlLocaleAttributes(locale?: PhlixErrorLocale | null): void {
  if (typeof document === 'undefined' || typeof document.documentElement?.setAttribute !== 'function') {
    return;
  }
  const html = document.documentElement;
  const { lang, dir } = htmlLocaleFor(locale);
  if (html.getAttribute('lang') !== lang) html.setAttribute('lang', lang);
  if (html.getAttribute('dir') !== dir) html.setAttribute('dir', dir);
}

/**
 * i18n-readiness composable (R6.5c). Resolves user-facing strings through the
 * English message catalog, overlaid with the consumer's optional
 * `PhlixAppConfig.messages` overrides (injected under `phlixConfig`).
 *
 * SSR-safe and dependency-free: `inject` runs in setup on server and client, the
 * catalog is plain data, and when no config is provided (or `messages` is omitted)
 * every string resolves to its English default — so the UI is byte-for-byte
 * unchanged unless a consumer opts in.
 *
 * Must be called during component `setup()` (like the other `use*` composables).
 *
 * phlix-ui-shell-020: reading through this composable also keeps `<html
 * lang>`/`dir` synced to `PhlixAppConfig.locale` via the idempotent,
 * SSR-guarded {@link syncHtmlLocaleAttributes} seam above (the UI STRINGS
 * remain byte-for-byte unchanged without opted-in `messages`/`locale`).
 *
 * @example
 * const { t } = useMessages();
 * // template: <button>{{ t('common.retry') }}</button>
 * //           <span>{{ t('player.resumeFrom', { time: '4:01' }) }}</span>
 */
export function useMessages(): UseMessages {
  const config = inject<PhlixAppConfig | null>('phlixConfig', null);
  // phlix-ui-shell-020 — reading strings through this composable also keeps
  // the DOM language contract in sync with the config's tag. Idempotent
  // writer: the attributes move only when the resolved pair changes, so
  // component re-mounts cost nothing.
  syncHtmlLocaleAttributes(config?.locale);
  return { t: createTranslator(config?.messages) };
}
