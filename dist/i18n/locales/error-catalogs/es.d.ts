/**
 * Spanish error catalog (es) — complete translation of the English error
 * catalog (`./en.ts`), keyed by the `@phlix/contracts` wire strings.
 *
 * phlix-ui-shell-026 relocated these bytes VERBATIM out of the old
 * single-unit `src/i18n/errors.ts`. This file is a leaf module on the
 * error-catalog loader seam: `ERROR_CATALOG_LOADERS` in `../../errors.ts`
 * names this exact dynamic-import target so Vite cuts one chunk per
 * catalog, hosts reach it with `await loadErrorCatalog('es')`, and
 * in-package consumers (tests, single-locale builds) deep-import it
 * directly. Registering a 7th locale follows the `locales/index.ts`
 * loader recipe — a leaf file here plus a loader entry, nothing else.
 *
 * Language note (carried from the original unit): Neutral Latin-American
 * Spanish with Castilian-safe verb forms; "tú" register, matching the es
 * message bundle.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { ErrorCode } from '@phlix/contracts';
export declare const ES_ERROR_CATALOG: Record<ErrorCode, string>;
