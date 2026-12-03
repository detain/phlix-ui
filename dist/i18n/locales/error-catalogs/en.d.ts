/**
 * English error catalog (en) — the baseline code→message map, keyed by the
 * `@phlix/contracts` wire strings.
 *
 * phlix-ui-shell-026 relocated these bytes VERBATIM out of the old
 * single-unit `src/i18n/errors.ts`. Unlike the six translated catalogs
 * this one is EAGER — `../../errors.ts` imports it statically — because it
 * is the degradation floor: `errorCodeMessage` always resolves English
 * without a load step, for the `en` locale and for every locale whose
 * catalog has not been primed yet.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { ErrorCode } from '@phlix/contracts';
export declare const EN_ERROR_CATALOG: Record<ErrorCode, string>;
