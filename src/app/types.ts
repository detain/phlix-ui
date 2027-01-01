/**
 * PhlixAppConfig + shell config types — menu items, branding, home rows and connect candidates.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { RouteRecordRaw } from 'vue-router';
import type { Command } from '../stores/useCommandStore';
import type { HubRelayConfig } from '../api/hubRelay';
import type { ThemeName } from '../stores/usePreferencesStore';
import type { IconName } from '../components/Icon.vue';
import type { LibraryQueryParams } from '../types/library-query';
import type { LibrarySummary } from '../api/libraries';
import type { PhlixMessagesConfig } from '../i18n/messages';
import type { PhlixErrorLocale } from '../i18n/errors';

export interface MenuItem {
    id: string;
    label: string;
    icon?: IconName;
    /** Internal route target (rendered as a RouterLink). */
    to?: string;
    /** External URL (rendered as an `<a>`; sanitized against script schemes). */
    href?: string;
    /** Open target for `href` links; `_blank` gets `rel="noopener noreferrer"`. */
    target?: '_self' | '_blank';
    /** Nested nav entries, rendered by the shell ONE level deep as a dropdown
     *  (the same accessible `Menu` primitive used for item actions — keyboard
     *  navigation, roving focus, Escape and outside-click all included): the item
     *  becomes the dropdown trigger and its own `to`/`href` are NOT used. A
     *  child renders as a plain dropdown entry, so a child's OWN `children` are
     *  not rendered (one level only). Children re-run through the same
     *  fail-closed `requiresAdmin` / `requiresLibraryType` gates as top-level
     *  items, and a group whose children are all gated out renders nothing.
     *  Empty/absent keeps the flat nav-link behavior unchanged. This is the
     *  shape `adminMenu()` produces (an "Admin" group over the admin pages). */
    children?: MenuItem[];
    /** When true, the shell renders this item only for an authenticated admin
     *  (`useAuthStore().isAdmin`). Best-effort progressive disclosure for chrome
     *  like the "Admin" entry — the server API stays the real authorization
     *  boundary (admin endpoints are gated server-side regardless). */
    requiresAdmin?: boolean;
    /** When set, the shell renders this item only once the viewer's library list
     *  has RESOLVED and contains at least one library whose `type` matches — a
     *  single type, or ANY of the given types. Fail-closed: the item stays hidden
     *  while the list is still loading (or failed to load), so it never flashes
     *  then disappears. Mirrors `requiresAdmin` — best-effort progressive
     *  disclosure; the routes/API stay the real authorization boundary. Used to
     *  hide the Books/Audiobooks/Photos/Music nav entries when no matching library
     *  exists. */
    requiresLibraryType?: LibrarySummary['type'] | LibrarySummary['type'][];
    /** When true, the shell expands this item with one nav link per library
     *  (fetched from `/api/v1/libraries`, linking to `/app/library/:id`), shown
     *  indented beneath it. Opt-in so it stays config-driven — only the media
     *  server's "Browse" entry sets it; the hub (no libraries) never does. */
    libraryLinks?: boolean;
}

/** Per-app brand identity rendered into the shell's `#logo` slot. All optional —
 *  omit for the default "Phlix" wordmark. Lets server vs hub diverge by config,
 *  never by `if (app === 'hub')` in shared code. */
export interface BrandingConfig {
    /** Wordmark text (default "Phlix"). */
    wordmark?: string;
    /** Optional logo image URL shown before the wordmark. */
    logoSrc?: string;
    /** Alt text for `logoSrc` (defaults to the wordmark). */
    logoAlt?: string;
    /** Optional short tagline rendered under/after the wordmark. */
    tagline?: string;
}

/** A configured Browse "home row" (a titled, query-scoped shelf). The type is
 *  established here as the config seam; the Browse surface renders it in R2. */
export interface HomeRow {
    id: string;
    title: string;
    /** Query params scoping the row (genre, type, sort, …). */
    query?: Partial<LibraryQueryParams>;
}

/** One server the HOST found while scanning, handed to the Connect screen through
 *  {@link PhlixAppConfig.connectScan}. The ui renders candidates exactly as given —
 *  discovery (subnet math, probing, list bounding) is the host's job (e.g. the
 *  phlix-tizen-client LAN scanner); this package ships NO engine of its own. */
export interface ConnectCandidate {
    /** Base address to connect to, shown verbatim. Committing it still rides the
     *  page's existing guards (`withScheme` reject + plaintext/new-origin confirms),
     *  so a hostile or stale candidate can never silently become the API base. */
    url: string;
    /** Optional human label (device name, model…) rendered beside the URL. */
    label?: string;
}

export interface PhlixAppConfig {
    app: 'server' | 'hub';
    apiBase: string;
    /** Origin (or absolute URL) of the host serving poster/artwork images when it
     *  differs from the app origin — e.g. a CDN or image proxy. The shell
     *  preconnects to it (R6.2c) so the first poster paints sooner. Optional: when
     *  omitted the image host is inferred from `apiBase` (posters are usually served
     *  from the API host), and a same-origin host is skipped (nothing to warm). */
    imageOrigin?: string;
    routerBase?: string;
    /** Path the app treats as "home": where login/signup land, where the brand
     *  link points, and where a logged-in non-admin is bounced from an admin-only
     *  route. Defaults to `routerBase` (the media server's Browse home). The hub
     *  sets it to its servers list (`/app/servers`) so it never lands on the
     *  media-server Browse page (which calls server-only endpoints). */
    home?: string;
    menu?: MenuItem[];
    extraRoutes?: RouteRecordRaw[];
    /** Feature flags. Recognized keys include `resumeSync` — whether the shell
     *  pulls cross-device continue-watching (`GET /api/v1/users/me/continue-watching`)
     *  on login. Defaults to true on the media server, false on the hub (which has
     *  no such endpoint until inline browsing is scoped to a selected server).
     *
     *  `screensaver` (S-once-046) is the idle screensaver's HOST KILL-SWITCH: an
     *  explicit `false` disables the feature for every user of this host, whatever
     *  their own `prefs.screensaver` says, for shared-kiosk deployments where a
     *  viewer's photo library must never take over the display. Read as
     *  `!== false`, so an absent key means "not disabled" — the same posture
     *  `resumeSync` gets at its consumer. */
    features?: Record<string, boolean>;
    /** App-injected ⌘K command-palette commands (R1.4). Registered alongside the
     *  built-ins by `createPhlixApp` (provided under the `phlixCommands` key). */
    commands?: Command[];
    /** Hub-relay pending-command consumer config (S298). When present, the app
     *  opens the hub's SyncPlay relay socket at boot ("open-whenever" — NOT
     *  gated on a SyncPlay room join) so "Alexa, play X" can reach the player.
     *  The host supplies the server id + a token provider (hub relay tokens
     *  expire hourly; the provider is re-read on every reconnect). */
    hubRelay?: HubRelayConfig;
    /** Initial theme for first-time visitors (no stored preference). Once the user
     *  picks a theme it always wins. Applied pre-mount to avoid a flash. */
    defaultTheme?: ThemeName;
    /** Initial TV mode for first-time visitors (no stored preference). Once the
     *  user toggles it their choice always wins. Applied pre-mount (like
     *  `defaultTheme`) to avoid a flash. A native TV/console app sets this true so
     *  it boots into 10-foot sizing + visible focus rings. */
    defaultTv?: boolean;
    /** Per-app brand identity for the shell's `#logo` slot. */
    branding?: BrandingConfig;
    /** Configured Browse home rows (consumed by the R2 Browse surface). */
    homeRows?: HomeRow[];
    /** Optional overrides for the adopted end-user-chrome strings (R6.5c i18n seam).
     *  A deep-partial map — override only the `group.key` strings you want; the rest
     *  fall back to the English defaults. Omit entirely for the default English UI.
     *  Resolve strings in components via `useMessages().t('group.key')`. */
    messages?: PhlixMessagesConfig;
    /** Active UI locale for the ERROR-CODE catalog (`src/i18n/errors.ts`). Wire
     *  error codes are localized client-side via the contracts registry; this tag
     *  selects which of the seven complete error catalogs renders. Omit (or pass
     *  an unknown tag) ⇒ English. Config-time like `messages` — there is no
     *  runtime locale switch in this package. */
    locale?: PhlixErrorLocale;
    /** R12-02 — operator-pinned WebSocket endpoint for the SPA's sockets
     *  (`ws(s)://host[:port]`, NO path/query/userinfo; hub env `HUB_WS_URL`).
     *  Consumed by `src/api/socketHint.ts`: a valid value overrides the legacy
     *  same-origin port derivations (`:8097` SyncPlay direct, `:8804` hub
     *  relay). `null`/absent/invalid ⇒ legacy behavior ships unchanged.
     *  S-ui-shell-15 (phlix-ui-shell-016) — BINDING: `createPhlixApp` seeds
     *  this field into the `window.__PHLIX__` hint at boot when the host has
     *  not already written it, so a pure-TypeScript config object reaches
     *  `readSocketHint()` (and through it `buildHubRelayUrl` and the
     *  `:8097` direct socket) with no private-global injection. Precedence:
     *  a host-seeded `window.__PHLIX__.wsUrl` WINS over this field; a
     *  malformed value degrades to NO_HINT per socketHint's own grammar —
     *  it never bricks a socket. */
    wsUrl?: string | null;
    /** R12-02 — path companion to {@link wsUrl}: a single absolute path
     *  (e.g. `/syncplay`; hub env `HUB_WS_PATH`). Only refines a present
     *  `wsUrl`; the hub relay defaults its `/syncplay` prefix when omitted.
     *  Binds through the same boot seed + host-wins precedence law as
     *  {@link wsUrl} (S-ui-shell-15). */
    wsPath?: string | null;
    /** S-once-043 (finding ui-once-068) — config-time guard against PLAINTEXT
     *  sockets. When TRUE, every WebSocket dial whose final URL is `ws://`
     *  throws a typed, actionable `InsecureSocketError` (src/api/syncplay.ts)
     *  naming the TLS path instead of constructing the socket: an `http://`
     *  page derives `ws://` at BOTH dial sites (the `:8097` SyncPlay direct
     *  socket and the `:8804` hub relay), and today an operator who must never
     *  let a plaintext socket leave the device has no lever short of HTTPS
     *  discipline. Omitted or FALSE ⇒ byte-identical legacy behavior — LAN
     *  deployments keep dialing `ws://`. Config-time like {@link wsUrl}: read
     *  off the live `window.__PHLIX__` mirror at dial time and bound with the
     *  same host-seed-wins precedence (S-ui-shell-15 law); a non-`true` seed
     *  degrades to OFF (fail-soft grammar law, socketHint.ts). The guard
     *  refuses DIALS, never kills a live connection — a mid-session flip takes
     *  effect on the next dial. */
    enforceSecureSockets?: boolean;
    /** Extra headers sent on every API request — e.g. native-device identity
     *  (`X-Phlix-Device-ID` / `X-Phlix-Device-Name` / `X-Phlix-Device-Type` /
     *  `X-Phlix-Session-ID`). Registered once at boot via `setDefaultApiHeaders`,
     *  so the Windows/Tizen apps (built on `createPhlixApp`) identify as devices. */
    deviceHeaders?: Record<string, string>;
    /** When true, the app must resolve its API base at RUNTIME before it can reach
     *  login: any route visited with no base resolved (neither a stored connection
     *  nor a seeded `apiBase`) redirects to the `connect` screen. Native
     *  desktop/TV clients set this — they ship with no baked-in server origin. A
     *  web-hosted server/hub leaves it false (its own origin IS the base). */
    requireConnection?: boolean;
    /** Called whenever the Connect screen persists (or clears, with `null`) the
     *  chosen API base. Native shells use it to mirror the URL into their own
     *  durable store (e.g. the Electron client writes it back via `setServerUrl`
     *  so `resolveAppConfig` re-seeds it on the next launch). */
    onConnectionChange?: (url: string | null) => void;
    /** Host-injected LAN server scan, consumed by the Connect screen's "Scan"
     *  affordance (S532). Resolves with the bounded candidates to render, or
     *  rejects when the scan itself failed — the page then shows an honest inline
     *  note instead of dead rows. OMITTED ⇒ the whole affordance is hidden (a
     *  web-hosted app has nothing to scan; native shells wire this to their own
     *  discovery engine without this package ever importing one). */
    connectScan?: () => Promise<ConnectCandidate[]>;
    /** Per-app hls.js config overrides for the transcode player, e.g. a constrained
     *  TV tuning `maxBufferLength` / `backBufferLength` down to cap RAM. Merged OVER
     *  phlix-ui's defaults (`enableWorker` / `lowLatencyMode`); the auth `xhrSetup`
     *  is always preserved (a consumer can't drop the bearer token). The Player
     *  injects `phlixConfig` and threads this into `useHlsTranscode`. Omit on the
     *  browser/web-ui (defaults are fine). */
    playerHlsConfig?: Partial<import('hls.js').HlsConfig>;
    /**
     * Token custody seam (R-UI-10): the store every auth flow reads/writes
     * session tokens through — `Authorization` headers, the 401 refresh
     * rotation, `useAuthStore` login/logout, the SyncPlay WS token, HLS
     * transcode xhrSetup, and the hub pages. Register a host-owned store (e.g.
     * the Windows client's DPAPI `SafeStorageTokenStore`) to keep credentials
     * OUT of `localStorage`; the built-in default persists there. Consumes the
     * `TokenStore` interface `@phlix/ui` already exports — the same one the
     * client's vault adapter implements. Omitted/undefined keeps the
     * localStorage default. Must be registered at boot: clients resolve it
     * dynamically per request, so even the module-singleton `api` tracks it.
     *
     * CP-014 adds a third custody class through THIS same seam: a browser-
     * cookie boot passes `new CookieTokenStore()` (reads null, writes no-op,
     * `mode: 'cookie'`) and the client then rides HttpOnly cookies —
     * same-origin requests attach them and the boot probe verdict comes from
     * `api.probeCookieSession()`, asked for automatically by
     * `useAuthStore.init()` on the first protected navigation (S-ui-shell-05:
     * a hidden cookie session hydrates the store instead of waiting for a 401).
     * No new config field exists for it on
     * purpose: §4.3(6) "Mode flip is config-time (PhlixAppConfig) — NO new
     * runtime locale-style switching machinery", and a mode field alongside a
     * store that already declares its own `mode` would be a second truth to
     * drift.
     *
     * HONEST SCOPE OF THE SEAM (S-ui-once-44 / phlix-ui-once-010 — the
     * bearer-coverage list above holds for BEARER custody; the same list
     * previously presented it as unconditional truth). Under 'cookie' custody
     * the two WebSocket surfaces whose credential contract is the bearer
     * subprotocol (S237: query-string carriers are refused by design) are
     * STRUCTURALLY STARVED: the :8097 SyncPlay dial (`src/api/syncplay.ts`)
     * and the :8804 hub relay (`src/api/hubRelay.ts`, whose `tokenProvider`
     * seam the host wires to the store's access token — null by design here).
     * HttpOnly cookies cannot fill a subprotocol slot, so those surfaces get
     * no credential at all. This row makes both starve paths FAIL LOUD — one
     * console.error per starve condition plus visible state
     * (`syncPlayCustodyStarved` / `hubRelayCustodyStarved` on
     * `useSyncPlayStore`, rendered by `SyncPlayControls`) — instead of dying
     * silent. Restoring them under cookie custody needs a server-minted
     * short-lived WS ticket (cross-target follow-on: does phlix-server mint
     * WS tickets? S-server + S-contracts work, owner question logged).
     */
    tokenStore?: import('../api/tokenStore').TokenStore;
    /**
     * Optional spatial-navigation host (S-ui-pages-24 / phlix-ui-pages-011).
     * PRESENCE is the opt-in: `createPhlixApp` then enables the `v-focusable`
     * stamping seam (page-marked regions gain `data-focusable`/`data-focus-group`/
     * `data-focus-order` + registry membership; with the field absent the
     * directive is fully inert and the DOM is byte-identical to web today) and
     * the shell (`PhlixApp.vue`) mounts the `useSpatialNav` D-pad engine with
     * these options. The field's shape is the engine's own options — an
     * `enabled` gate (default TRUE when the host is present; reactive, read on
     * every key event), `keymap`, and `onEdge`. Native TV/console shells (the
     * Tizen/Windows apps) pass `spatialNav: {}` to drive the registry-backed
     * engine instead of scraping the DOM; a web host omits the field. Config-time
     * like `messages` — enabling/disabling mid-session is not a supported mode.
     */
    spatialNav?: import('../composables/useSpatialNav').SpatialNavOptions;
}
