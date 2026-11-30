/**
 * Percent-encode sanitizer for CSS `url()` tokens.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/**
 * Percent-encode anything that could break out of `url(...)` — defends against CSS
 * injection from an untrusted poster URL (quotes, parens, whitespace).
 *
 * This is the canonical shared escaper (finding phlix-ui-once-032, S-ui-once-22):
 * it began as `AppBackdrop.vue`'s private helper and is promoted verbatim so every
 * `style.backgroundImage` binding in the repo passes through the same body. The
 * CSSOM never lets an unquoted `url()` token carry injected DECLARATIONS, so the
 * live impact is quieter than a script-injection story — but whitespace, quotes or
 * parens silently invalidate the whole declaration and the poster never paints, so
 * the token is escaped here and quoted at every binding site
 * (`url("${safeUrl(...)}")`; a template attribute writes the identical law as
 * `url(&quot;${safeUrl(...)}&quot;)`, per the `SearchPage.vue` `&quot;` precedent).
 *
 * `encodeURI` does the scheme-safe bulk (quotes, backslash and control chars —
 * space becomes `%20`, tab/newline `%09`/`%0A`, all uppercase hex) and leaves the
 * URL-reserved set (`; / ? : @ & = + $ , #`) intact, so signed artwork queries
 * survive byte-for-byte. The replace pass then catches what `encodeURI` KEEPS by
 * design yet an unquoted CSS token cannot: `'`, `(`, `)` (lowercase hex `%27`/
 * `%28`/`%29` after encodeURI's pass). The class also lists `"` and `\s`
 * defensively — encodeURI has already neutralized both, so those arms never fire
 * on real input; they document the break-out set and survive a future switch to
 * a keep-set-wider encoder.
 *
 * The body is a byte-identical move of the AppBackdrop original: behavior for any
 * input the old call sites fed it is unchanged, which is what lets the three
 * hardened bindings stay pinned green at the same bytes they always produced.
 *
 * @param u The raw, untrusted URL string.
 * @return The percent-encoded token, safe inside a quoted `url("…")`.
 */
export function safeUrl(u: string): string {
  return encodeURI(u).replace(/["'()\s]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
}
