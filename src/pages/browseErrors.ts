/**
 * Browse's error-classification wrapper over the shared
 * {@link wireErrorInfo} (src/utils/wireErrors.ts — the promoted shape of
 * this file and `searchErrors.ts`, review ui__webux survivor class).
 *
 * Maps a library-load failure `code` (from `useLibrariesStore.errorCode`, sourced
 * from the hub relay proxy's 503 `ApiError` body) to an actionable EmptyState
 * `{title, description}` for the Browse surface.
 *
 * On the hub, `apiBase` resolves to the selected server's relay proxy, so a browse
 * of a server whose tunnel isn't connected propagates one of these codes:
 *   - `server.relay_unavailable` / `server.no_tunnel` — the server is online but
 *     its secure relay tunnel isn't connected yet, so its libraries can't be
 *     loaded over the hub (it should reconnect automatically).
 *   - `server.offline` — the server is offline.
 * Those three codes localize through the contracts error catalog
 * (`src/i18n/errors.ts` — title via `errorCodeTitle`, body via
 * `errorCodeMessage`), so every locale the package ships reads the card in its
 * own language instead of the English this file used to hardcode. The English
 * catalog strings are kept byte-identical to the former literals.
 * Any other/unknown code (or a direct-server failure with no code) keeps the
 * pre-existing behavior: the generic load-error title with the store's own
 * message as the description.
 *
 * S-pages-023 (ui-pages-036): that generic title used to be the literal
 * `"Couldn’t load your libraries"` built here at module scope, which meant the
 * fallback fired in English for EVERY locale — and it fired exactly when users
 * most needed their own language (a registered-code miss, i.e. a failure the
 * error catalog has no entry for). The helper takes the resolved title as an
 * argument instead, so `BrowsePage` hands it `t('browse.loadErrorTitle')` at
 * call time and the locale is never frozen at import. The title is a REQUIRED
 * parameter placed before the optional `locale`, so a caller that forgets it is
 * a compile error rather than a silent English default.
 *
 * Pure + side-effect free so it is trivially unit-testable without mounting the
 * heavy BrowsePage SFC.
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { wireErrorInfo } from '../utils/wireErrors';
import type { PhlixErrorLocale } from '../i18n/errors';

export function libraryLoadErrorInfo(
  code: string | null,
  fallbackDescription: string,
  genericTitle: string,
  locale?: PhlixErrorLocale | null,
): { title: string; description: string } {
  return wireErrorInfo(code, { title: genericTitle, description: fallbackDescription }, locale);
}
