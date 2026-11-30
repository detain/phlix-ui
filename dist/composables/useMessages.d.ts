/**
 * useMessages — the i18n-readiness composable resolving strings through the catalog (R6.5c).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { PhlixErrorLocale } from '../i18n/errors';
import { type Translate } from '../i18n/messages';
/** Return shape of {@link useMessages}. Destructure `t` to translate. */
export interface UseMessages {
    /** Resolve a `group.key` message to its (optionally overridden) string. */
    t: Translate;
}
/** DOM `dir` values this seam can assign to `<html>`. */
export type HtmlDirection = 'ltr' | 'rtl';
/**
 * Resolve a language tag to the `<html>` direction: `'rtl'` when the primary
 * subtag is in the RTL table, `'ltr'` otherwise (the HTML initial value).
 * Exported so the table is conviction-testable at unit level without adding
 * any catalog string for an RTL tag.
 */
export declare function htmlDirectionFor(tag: string): HtmlDirection;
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
export declare function htmlLocaleFor(tag: string | null | undefined): {
    lang: string;
    dir: HtmlDirection;
};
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
export declare function syncHtmlLocaleAttributes(locale?: PhlixErrorLocale | null): void;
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
export declare function useMessages(): UseMessages;
