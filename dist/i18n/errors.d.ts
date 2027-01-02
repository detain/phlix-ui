/**
 * errors.ts — the client-side ERROR-CODE message catalog (UI W4 of the
 * error-code doctrine), decomposed per phlix-ui-shell-026: the seven
 * catalogs live as leaf modules under `./locales/error-catalogs/` and
 * this unit is the resolver — the registry seam, the loader, and the
 * locale-degradation law.
 *
 * DOCTRINE: the wire carries stable machine codes (the registry lives in
 * `@phlix/contracts`); CLIENTS localize by code; the server's English
 * `message`/`error` text is a debug fallback, never the primary string. This
 * module is the code→message half of that contract for every locale this
 * package ships.
 *
 * WHY A SEPARATE LAYER AND NOT `errors.*` KEYS IN `DEFAULT_MESSAGES`:
 * every `src/i18n/locales/*.ts` bundle is `satisfies PhlixMessages` with exact
 * key-identity against the 1125-key UI-chrome catalog, and downstream clients
 * (tizen, windows) PIN bundle↔installed equality at the release tag. Folding
 * ~205 registry-adjacent error strings into the main catalog would force churn
 * in every equality pin on each registry edit. The error catalog is instead a
 * SEPARATE layer keyed by the contracts wire strings, complete for all seven
 * locales, and validated against `ERROR_CODES` by `errors.test.ts` — adding a
 * registry code becomes an explicit catalog edit in the matching leaf file,
 * not a `PhlixMessages` version-break everywhere.
 *
 * SHAPE: one flat `Record<ErrorCode, string>` per locale — the compiler makes
 * missing/extra keys a COMPILE error in each leaf file (same discipline as
 * the locale bundles). Messages carry NO `{placeholder}` tokens (error
 * strings are static advice; per-request detail rides the server `error`
 * text through the fallback). Titles exist only for the small set of codes
 * rendered as an EmptyState headline (see `ERROR_TITLES`).
 *
 * LOADING LAW (phlix-ui-shell-026, mirroring the message-bundle seam in
 * `./locales/index.ts`): the six TRANSLATED catalogs are not part of this
 * unit's static graph — each `ERROR_CATALOG_LOADERS` entry is a dynamic
 * `import()` that Vite cuts into its own chunk beneath the already code-split
 * dist, so hosting the app never drags six error tables into the entry
 * graph. The English catalog is the exception BY DESIGN: it is imported
 * eagerly because it is the sync degradation floor below. A host that needs
 * localized errors primes them the same way it primes messages:
 * `await Promise.all([loadLocaleMessages(tag), loadErrorCatalog(tag)])`
 * before (or racing) app creation. Load promises are memoised, failures
 * evict so a dropped chunk stays retryable, and in-package consumers
 * (tests, single-locale builds) keep deep-importing leaf files directly.
 *
 * DEGRADATION LAW: `ERROR_MESSAGES` keeps its exact `Record<PhlixErrorLocale,
 * PhlixErrorCatalog>` type, but the six translated entries are LOADED VIEWS —
 * synchronously they resolve to the English catalog until
 * `loadErrorCatalog(tag)` has resolved (`isErrorCatalogLoaded(tag)` reports
 * the difference). `errorCodeMessage` therefore never throws and never
 * stalls: unknown tag, unregistered code, or an unprimed locale each walk
 * the access order below and land on English or the generic label.
 *
 * ACCESS ORDER of {@link errorCodeMessage}: locale catalog → `en` catalog →
 * caller fallback (typically the server's text) → generic error label.
 * Unknown/empty/non-string codes degrade through that chain; nothing throws.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type ErrorCode } from '@phlix/contracts';
import { type PhlixLocaleCode } from './locales';
/** Every locale the error catalog is complete for (English plus the six bundles). */
export type PhlixErrorLocale = 'en' | PhlixLocaleCode;
/** One locale's complete code→message map, keyed by the contracts wire strings. */
export type PhlixErrorCatalog = Record<ErrorCode, string>;
/**
 * Loaders for the translated catalogs, keyed by locale tag. Each entry
 * resolves with the leaf file's named export; Vite emits one dynamic
 * chunk per target, so selecting a locale costs exactly that chunk —
 * the same law and loader shape as `LOCALE_LOADERS` in `./locales/index.ts`.
 */
export type ErrorCatalogLoader = () => Promise<PhlixErrorCatalog>;
export declare const ERROR_CATALOG_LOADERS: Record<PhlixLocaleCode, ErrorCatalogLoader>;
/** Every locale tag the error seam answers for, English first, in registry order. */
export declare const ERROR_CATALOG_CODES: readonly PhlixErrorLocale[];
/**
 * Prime the localized error catalog for `code` (e.g. `'ja'`, or a `'pt_BR'`
 * region tag). Same contract as `loadLocaleMessages`: an unregistered tag
 * throws synchronously (fail fast, no silent English fallback hidden inside
 * a promise); a registered tag resolves with the identical object on every
 * call — repeated loads never ship two copies of one catalog.
 *
 * `'en'` is the eager baseline: it resolves synchronously (a settled
 * promise) with the English catalog and needs no chunk — priming it exists
 * so hosts can loop over `ERROR_CATALOG_CODES` uniformly.
 */
export declare function loadErrorCatalog(code: string): Promise<PhlixErrorCatalog>;
/** Has the catalog for `code` been primed? (English is always primed.) */
export declare function isErrorCatalogLoaded(code: string): boolean;
/** Runtime membership check for an error-catalog locale tag (all seven). */
export declare function isPhlixErrorLocaleCode(tag: string): tag is PhlixErrorLocale;
/**
 * Headline strings for the codes rendered as an EmptyState TITLE (Browse's
 * library-load failure card). Sparse by design: most codes only need a body.
 */
export declare const ERROR_TITLES: Record<PhlixErrorLocale, Partial<Record<ErrorCode, string>>>;
/** Last-resort label when a code is unknown AND the caller has no fallback. */
export declare const GENERIC_ERROR_MESSAGE: Record<PhlixErrorLocale, string>;
/**
 * Generic sign-in-failed line (ui-design-007). The auth redirect error
 * channel renders ONLY catalog-mapped text: an unmapped `?error=` value —
 * arbitrary human prose or an unregistered code — is a trust-laundering
 * vector inside the `role=alert` box (any third-party link can author it),
 * so it collapses to THIS line and the raw value goes to the console only.
 * Same seven-locale shape and degradation law as {@link GENERIC_ERROR_MESSAGE}.
 */
export declare const GENERIC_SIGN_IN_FAILED: Record<PhlixErrorLocale, string>;
/** Is `value` an exact wire code from the contracts registry? */
export declare function isRegisteredErrorCode(value: unknown): value is ErrorCode;
/**
 * All seven catalogs keyed by locale tag — the SYNC accessor surface.
 *
 * The `en` entry is the eager English catalog; the six translated entries
 * are LOADED VIEWS (phlix-ui-shell-026): before their `loadErrorCatalog`
 * resolves they synchronously yield the English catalog, so every consumer
 * keeps the exact old typing and simply speaks English until the locale's
 * chunk arrives. The keys stay own properties, so `resolveErrorLocale`'s
 * own-property probe below is unaffected.
 */
export declare const ERROR_MESSAGES: Record<PhlixErrorLocale, PhlixErrorCatalog>;
/**
 * Localized generic sign-in-failed line for an unmapped auth redirect error
 * (ui-design-007). Degrades through the same locale law as
 * {@link errorCodeMessage}: unknown/unprimed tags speak English.
 */
export declare function genericSignInFailedMessage(locale?: PhlixErrorLocale | null): string;
/**
 * Localize a wire error code.
 *
 * Order: locale catalog → English catalog → caller `fallback` (typically the
 * server's debug text) → generic error label. Registered codes always resolve
 * from a catalog (completeness is compile-enforced), so the fallback path is
 * exactly the "unknown wire string" path. Never throws.
 */
export declare function errorCodeMessage(code: string | null | undefined, locale?: PhlixErrorLocale | null, fallback?: string | null): string;
/**
 * EmptyState headline for codes that have one (see `ERROR_TITLES`); `null`
 * when the code carries no title (the caller keeps its own generic title).
 */
export declare function errorCodeTitle(code: string | null | undefined, locale?: PhlixErrorLocale | null): string | null;
