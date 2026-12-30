/**
 * themeTokens (S86) — the CLIENT half of the plugin-theme contract (built-in ids + the token grammar).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/**
 * themeTokens (S86) — the CLIENT half of the plugin-theme contract.
 *
 * The server (S84/S85) validates every theme it serves, but this module never
 * assumes that. Two of its three inputs are attacker-reachable without touching
 * the server at all:
 *
 *   1. `GET /api/v1/themes` — trusted only as far as the server is trusted; a
 *      compromised or downgraded server, or a relay/hub proxy in the middle,
 *      can put anything in the body.
 *   2. `localStorage` — the boot cache below. Any XSS on the origin can rewrite
 *      it, and it is read BEFORE any network call on every subsequent load.
 *
 * So the key allowlist and the value grammar are re-applied here, at the DOM
 * boundary, on every path. {@link applyThemeTokens} re-checks each entry a
 * final time even though its callers already sanitised — that is deliberate
 * belt-and-braces at the single place a value becomes CSS.
 *
 * ## Why `setProperty` and not a `<style>` tag
 *
 * A plugin theme is applied with `el.style.setProperty()` (CSSOM), exactly like
 * {@link deriveAccentVars}'s accent override. CSP's `style-src` governs
 * `<style>` elements and markup `style=` attributes; programmatic CSSOM writes
 * are not subject to it. Injecting a `<style>` tag instead would force
 * `style-src 'unsafe-inline'` on every Phlix deployment — the exact relaxation
 * S84's threat model exists to avoid.
 */
/**
 * The three themes whose real values ship inside the SPA's own stylesheet
 * (`@phlix/tokens` `colors.css`, one `[data-theme=…]` block each). They are
 * applied by setting `data-theme` alone — they need no token map, no fetch and
 * no cache, which is why a signed-out or offline page still themes itself.
 *
 * Mirrors `Phlix\Theming\BuiltInThemes::IDS` /
 * `Phlix\Theming\ThemeTokenValidator::RESERVED_IDS` on the server.
 */
export declare const BUILT_IN_THEME_IDS: readonly ["nocturne", "daylight", "midnight"];
/** One of the three ids in {@link BUILT_IN_THEME_IDS}. */
export type BuiltInThemeId = (typeof BUILT_IN_THEME_IDS)[number];
/** Whether an id names a theme the shipped stylesheet already defines. */
export declare function isBuiltInThemeId(id: string): id is BuiltInThemeId;
/**
 * The closed set of CSS custom properties a server/plugin theme may set.
 *
 * Canonical source: the three `[data-theme=…]` blocks of
 * `@phlix/tokens/src/css/colors.css`. `themeTokens.allowlist.test.ts` parses
 * that stylesheet out of `node_modules` and asserts this array equals it
 * exactly, in declaration order — so this is a transcription that cannot drift
 * silently, not a hand-maintained guess. The server's
 * `Phlix\Theming\ThemeTokenAllowlist` is the same transcription of the same
 * file.
 *
 * Deliberately absent, and asserted absent by that test:
 *  - the theme-INVARIANT `--amber-*` ramp and `--accent-contrast`, which live in
 *    colors.css's standalone `:root` block (a plugin re-hues through the six
 *    semantic `--accent*` tokens instead);
 *  - every LAYOUT token (density / spacing / radius / shadow / motion), which
 *    live in sibling token files and are out of scope for S86 precisely so a
 *    plugin theme can colour the UI but never move it.
 */
export declare const THEME_TOKEN_ALLOWLIST: readonly ["--accent", "--accent-hover", "--accent-active", "--accent-soft", "--accent-ring", "--accent-text", "--bg", "--surface", "--surface-2", "--surface-3", "--surface-glass", "--surface-glass-strong", "--text", "--text-muted", "--text-subtle", "--text-faint", "--text-on-accent", "--border", "--border-subtle", "--border-strong", "--error", "--error-bg", "--success", "--success-bg", "--warning", "--warning-bg", "--info", "--info-bg", "--grain-opacity", "--vignette", "--ambient", "--scrim", "--scrim-blur", "--color-bg", "--color-surface", "--color-surface-hover", "--color-surface-elevated", "--color-surface-active", "--color-text", "--color-text-secondary", "--color-text-muted", "--color-muted", "--surface-1", "--color-text-subtle", "--color-primary", "--color-primary-hover", "--color-primary-active", "--color-border", "--color-border-subtle", "--color-error", "--color-error-bg", "--color-success", "--color-success-bg", "--color-warning", "--color-warning-bg", "--color-info", "--color-info-bg"];
/**
 * Whether a custom-property name may be set by a server/plugin theme.
 *
 * Exact, case-SENSITIVE membership: CSS custom properties are case-sensitive,
 * so `--BG` is a different property from `--bg` and must never be folded into
 * it. Everything unknown is rejected by *not matching* — there is no substring
 * blocklist anywhere in this module.
 */
export declare function isAllowedThemeToken(name: string): boolean;
/**
 * Whether a token VALUE is safe to hand to `setProperty`.
 *
 * A port of `Phlix\Theming\ThemeTokenValidator::isSafeValue()`: the value must
 * match ONE of five narrow grammars in full — hex colour, `rgb()/rgba()/hsl()/
 * hsla()` over numeric arguments only, a bare number, a px length (`4px`,
 * the server's fifth grammar, ported at PLATE2-UI-PIX so both halves of the
 * plugin-theme contract accept the built-in `--scrim-blur` value shape), or
 * `transparent` / `currentColor`. Everything else — `url(…)` in any spelling, `expression()`,
 * `var()`, `attr()`, `image-set()`, `!important`, a `;` or `}`, an embedded
 * newline — is refused by simply having no production in the grammar. That is
 * the point of a grammar over a blocklist: the spellings nobody enumerated are
 * rejected too.
 *
 * Anchoring is what does the work. Both anchors are load-bearing: without `^`
 * or `$` a value like `#fff}body{background:url(…)` matches on a substring.
 * (JavaScript's `$`, unlike PCRE's, is a true end-of-input assertion outside
 * `m` mode, so no `\z` equivalent is needed — but the value is trimmed first
 * regardless, and interior spacing is a literal space, never `\s`, so an
 * accepted value can never carry a newline or tab.)
 */
export declare function isSafeThemeTokenValue(value: string): boolean;
/**
 * Keep only the entries that pass BOTH halves of the check, trimmed.
 *
 * Deliberately drop-invalid rather than reject-the-whole-theme (the server's
 * `ThemeSourceRegistry::register()` is all-or-nothing, and that asymmetry is
 * intentional): the server is the trust boundary that must REFUSE a bad theme,
 * whereas the client's job is to render safely. Dropping cannot produce an
 * unreadable half-theme, because a plugin theme is always applied on top of a
 * complete built-in base (`data-theme`) — a dropped token falls back to the
 * base theme's value through the cascade, never to nothing. Rejecting outright
 * would also mean an SPA one release behind a server that learned a new value
 * syntax would blank the whole theme instead of applying the parts it does
 * understand.
 */
export declare function sanitizeThemeTokens(raw: unknown): Record<string, string>;
/** A theme as `GET /api/v1/themes` serves it, after normalisation. */
export interface ServerTheme {
    /** Stable lowercase slug. */
    id: string;
    /** Human-readable label rendered in the picker. */
    name: string;
    /** Whether the theme is dark (picks the fallback base when `extends` is null). */
    dark: boolean;
    /** Id of a base theme this one layers over, or null when standalone. */
    extends: string | null;
    /** The theme's OWN declared tokens — already allowlist- and grammar-checked. */
    tokens: Record<string, string>;
    /** Canonical plugin source name, or null for a host built-in. */
    source: string | null;
    /** True for `nocturne`/`daylight`/`midnight`, which need no token application. */
    builtIn: boolean;
}
/**
 * Narrow one entry of the `{"themes":[…]}` body into a {@link ServerTheme}, or
 * null when it is not one.
 *
 * Every field is re-checked rather than cast: an `id` that is not a slug would
 * end up in a `data-theme` attribute and in `localStorage`, and a `name` with
 * control characters would be rendered in the picker.
 */
export declare function normalizeServerTheme(raw: unknown): ServerTheme | null;
/**
 * Hard ceiling on the `extends` chain walked by {@link resolveThemeTokens} —
 * mirrors `ThemeSourceRegistry::MAX_EXTENDS_DEPTH`.
 */
export declare const MAX_EXTENDS_DEPTH = 8;
/**
 * A theme's tokens with its `extends` chain flattened underneath it — nearer
 * themes win.
 *
 * ## Why this runs CLIENT-side (the S85 carry-out, decided)
 *
 * S85 left open whether `/themes/{id}` should return server-FLATTENED tokens
 * via `ThemeSourceRegistry::resolveTokens()`. It should not, and this function
 * is why:
 *
 *  - The overwhelmingly common `extends` target is a BUILT-IN (`nocturne` /
 *    `daylight` / `midnight`), and `ThemeSourceRegistry::resolveTokens()` cannot
 *    flatten one: it walks the plugin REGISTRY, which by construction never
 *    contains a built-in (`ThemeTokenValidator` reserves those three ids against
 *    plugins), so its walk ends on an unresolvable id. Server-side flattening is
 *    therefore structurally incapable of making the detail endpoint
 *    self-sufficient for the common case.
 *  - Even where the server COULD supply a built-in's values —
 *    `BuiltInThemes` holds a hand transcription of colors.css for non-CSS
 *    clients — the SPA must not consume it, because that transcription lives in
 *    a different repository from the stylesheet the bundle actually renders
 *    with. The SPA resolves the base for free and without drift by pointing
 *    `data-theme` at it and letting the cascade supply everything the plugin did
 *    not override — see {@link resolveThemeBase} and {@link extendsChain}.
 *  - For a plugin-extends-plugin chain, the LIST response already contains
 *    every registered theme, so the client has everything it needs. The SPA
 *    therefore reads `GET /api/v1/themes` only and never `/themes/{id}`, which
 *    makes the "detail endpoint is not self-sufficient" carry-out moot rather
 *    than merely unaddressed.
 *  - Serving a second, derived token map alongside each theme's own would give
 *    clients two sources of truth for one theme.
 *
 * `resolveTokens()` therefore stays production-unconsumed on purpose. Removing
 * it is a separate change, exactly like the `ThemeRegistry` island.
 */
export declare function resolveThemeTokens(id: string, themes: readonly ServerTheme[]): Record<string, string>;
/**
 * Which built-in stylesheet block a theme should be layered on top of.
 *
 * The first built-in reachable along the `extends` chain wins, so
 * `sample-dusk-high-contrast → sample-dusk → midnight` lands on `midnight`.
 * Because {@link extendsChain} stops AT a built-in rather than emitting it, the
 * built-in is found by reading the last hop's `extends` rather than the chain
 * entry itself.
 *
 * A chain that names no built-in falls back on the requested theme's own `dark`
 * flag, so a standalone plugin theme still lands on a base of the right
 * polarity — and an id nothing serves (a theme uninstalled since it was chosen)
 * degrades to the SPA default rather than to an unstyled page.
 */
export declare function resolveThemeBase(id: string, themes: readonly ServerTheme[]): BuiltInThemeId;
/**
 * Everything `<html>` needs to render a non-built-in theme, in the exact shape
 * cached in `localStorage` for the next boot.
 */
export interface ActiveThemeStyle {
    /** The chosen theme's id (what `prefs.theme` holds). */
    id: string;
    /** The built-in block to layer on top of, via `data-theme`. */
    base: BuiltInThemeId;
    /** Flattened, sanitised token map. */
    tokens: Record<string, string>;
}
/**
 * Build the applicable style for a chosen theme id, or null when the id is a
 * built-in (nothing to apply — `data-theme` alone does it) or unknown.
 */
export declare function activeThemeStyle(id: string, themes: readonly ServerTheme[]): ActiveThemeStyle | null;
/** WCAG 1.4.11 minimum contrast for a focus indicator against its ground. */
export declare const FOCUS_RING_MIN_CONTRAST = 3;
/**
 * Grounds the ring is measured on: the opaque elevation stack a focus ring
 * actually paints over. `--surface-3` is deliberately excluded — it is a
 * transient hover ground and the static token lock
 * (`src/tokens/contrast.test.ts`) scopes it out by the same decision;
 * binding it here would false-deny shipped themes (sample-theme measures
 * 2.93 on its own s3 while passing every real interaction ground).
 */
export declare const RING_GROUND_KEYS: readonly ["--bg", "--surface", "--surface-2"];
/** An 8-bit sRGB colour with its coverage alpha (1 = opaque). */
export interface ParsedThemeColor {
    rgb: readonly [number, number, number];
    alpha: number;
}
/**
 * Parse the colour forms the ring law can MEASURE: hex (3/4/6/8 digit) and
 * comma- or slash-separated `rgb()/rgba()` with plain numeric channels.
 * Anything else — hsl/hsla, percentages, keywords, `currentcolor` — is
 * returned as null, which every caller treats as UNPROVABLE, never as a
 * violation: a colour this parser cannot reduce to sRGB pixels may well
 * pass, and denying it would be superstition, not measurement. (The space-
 * separated modern function syntax never reaches here either — the module's
 * own value grammar already refuses it.)
 */
export declare function parseThemeColor(value: string): ParsedThemeColor | null;
/**
 * Contrast of a ring value COMPOSITED over a ground value, as the browser
 * would paint it (alpha source-over in 8-bit sRGB, rounded per channel —
 * the exact math of every theme repo's TokenContrastTest). Null when either
 * side is unmeasurable or the ground is translucent (its own composite is
 * unknowable from the token map alone).
 */
export declare function compositedContrastOver(ringValue: string, groundValue: string): number | null;
/**
 * Why a token map's `--accent-ring` violates the focus-ring law, or null when
 * the map declares no ring, nothing to measure it against, or a passing ring.
 * The reason line names the measured ratio and the failing ground, phrased
 * like the theme repos' guard failures so the same vocabulary travels from
 * CI to console.
 */
export declare function focusRingLawViolation(tokens: Record<string, string>): string | null;
/**
 * Set a theme's tokens on an element via CSSOM.
 *
 * Re-checks both halves of every entry even though callers already sanitised.
 * This is the single place a plugin-supplied string becomes CSS, so it is the
 * one place worth being redundant: any future caller that forgets to sanitise
 * still cannot set a property outside {@link THEME_TOKEN_ALLOWLIST}.
 *
 * The third check lives here for the same reason (R-UI-05): a theme whose
 * `--accent-ring` composites below the WCAG 1.4.11 focus-indicator floor on
 * the grounds its own map declares gets that ONE token dropped — the cascade
 * then paints the base theme's certified ring, exactly like any other
 * dropped token, and the author sees a console.warn naming the measurement.
 * Unmeasurable rings (hsl, translucent grounds) are never denied: the law
 * only fires on a PROVEN failure.
 */
export declare function applyThemeTokens(el: HTMLElement, tokens: Record<string, string>): void;
/**
 * Remove every allowlisted custom property from an element's inline style.
 *
 * Called before each (re)apply so switching from a plugin theme back to a
 * built-in — or between two plugin themes with different token sets — cannot
 * leave a stale override behind. Removing a property that was never set is a
 * CSSOM no-op, so this is safe on a `<html>` that only ever ran built-ins:
 * that is what keeps nocturne/daylight/midnight byte-for-byte unaffected.
 */
export declare function clearThemeTokens(el: HTMLElement): void;
/**
 * localStorage key holding the ACTIVE non-built-in theme's resolved style.
 *
 * Separate from `phlix.prefs` on purpose: it is a derived cache of server data,
 * not a user preference, and it must be readable (and clearable) without
 * parsing or rewriting the whole preferences blob.
 *
 * ⚠ This is the UNSUFFIXED BASE, not the key the cache uses. `localStorage` is
 * partitioned by the PAGE's origin, but one page can talk to several Phlix
 * servers — a native client re-pointed from the Connect screen without a
 * reload, a hub with a different server selected — so the single shared key let
 * server A's cached plugin theme paint the first frame of a boot against server
 * B (S-shell-041 / finding ui-shell-051). {@link themeCacheKey} is the key
 * every read and write goes through: this constant, plus the origin scope
 * {@link setThemeCacheOrigin} binds.
 */
export declare const THEME_CACHE_KEY = "phlix.theme.active";
/**
 * The discriminating term the boot cache key carries for an API base of
 * `apiBase` — i.e. WHICH server's derived data an entry is.
 *
 * `''` means "nothing to discriminate", which is exactly three cases:
 *  - `apiBase` is empty or RELATIVE. The server and hub inject `apiBase: ''`
 *    deliberately to mean "same-origin, use relative URLs" (see
 *    `useThemesStore.load`), so the page's origin IS the server's origin and
 *    the browser already partitions the storage by it;
 *  - `apiBase` resolves to the page's own origin, for the same reason;
 *  - `apiBase` is not an http(s) URL at all. There is no server to
 *    discriminate from — and an entry in this page's storage could only have
 *    been written by this page, which is the whole of what the scope claims.
 *    Degrading to the unscoped key keeps a hosted mount's first frame exactly
 *    as it was; it never widens another server's data into this boot.
 *
 * Every http(s) origin that is not the page's own gets a term — that is the
 * native-client case the finding names, where the PAGE is `app://`/`file://`
 * and the server is remote, so the browser's own partitioning discriminates
 * nothing.
 *
 * Deliberately NOT routed through `originOf()` (`useConnectionStore`): that
 * helper infers a scheme for a bare host because the Connect screen is asking
 * "where will my token go?", while this asks "whose data is this cache?" — a
 * relative base must stay same-origin here rather than being dressed up as
 * `https:` and given a scope of its own.
 */
export declare function themeCacheScopeFor(apiBase: string | null | undefined): string;
/**
 * Bind the boot cache to the server this client talks to. Call with the
 * EFFECTIVE API base — the same value `apiBase` is provided as.
 * {@link createPhlixApp} does it once before the first read at boot and again
 * whenever the committed connection changes.
 *
 * An entry written under one origin is never read under another: that is the
 * whole cure. It is NOT a security boundary — `localStorage` on an XSS'd page
 * is attacker-writable whatever the key is named, which is why
 * {@link readCachedTheme} re-validates every field on every read. This
 * separates one server's data from another's, nothing more.
 */
export declare function setThemeCacheOrigin(apiBase: string | null | undefined): void;
/**
 * The key the boot cache is read and written under RIGHT NOW.
 *
 * Exported for observation (the `mediaItemCache` precedent in
 * `useMediaItemCache.ts`): a test that means to prove the scope is live has to
 * see the name without rebuilding the derivation itself.
 */
export declare function themeCacheKey(): string;
/**
 * Read the cached active-theme style, re-validating it from scratch.
 *
 * This is the no-FOUC path: it runs synchronously, before mount, on every load,
 * so a plugin theme paints on the first frame instead of after an authenticated
 * round-trip. It is also the reason every check in this module is repeated on
 * read — `localStorage` is attacker-writable under XSS, so the cache is treated
 * as hostile input, never as something the server already vetted.
 *
 * Returns null (and the caller falls back to a built-in) on absent, unparseable,
 * malformed or non-built-in-base data — and on an entry cached for ANOTHER
 * server, which is absent here by construction: the read goes through
 * {@link themeCacheKey}, scoped by {@link setThemeCacheOrigin}.
 */
export declare function readCachedTheme(): ActiveThemeStyle | null;
/**
 * Persist (or clear, with null) the active-theme style for the next boot.
 *
 * Bounded by construction: exactly one entry, for the one active theme —
 * choosing a different theme overwrites it, choosing a built-in removes it.
 * Quota/private-mode failures are swallowed; the cost is a one-frame flash on
 * the next load, never a broken app.
 */
export declare function writeCachedTheme(style: ActiveThemeStyle | null): void;
