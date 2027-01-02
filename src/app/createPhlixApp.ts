/**
 * createPhlixApp — the app factory: router, guards (public/auth/connect), menus and provider wiring.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { createApp, type App as VueApp } from 'vue';
import { createPinia } from 'pinia';
import {
    createRouter,
    createWebHistory,
    type Router,
    type RouteRecordRaw,
    type RouteLocationNormalized,
    type RouteLocationRaw,
} from 'vue-router';
import PhlixApp from './PhlixApp.vue';
import NotFoundPage from './placeholder/NotFoundPage.vue';
// The 6 built-in route pages are lazy `() => import()` chunks (R6.1a), NOT static
// imports — so each splits out of the main bundle and loads on demand. PlayerPage in
// particular pulls the entire Player surface, so deferring it is the biggest win. They
// are also intentionally NOT re-exported from `index.ts` (same reason as the admin
// pages); a static re-export would re-merge them into the main chunk and defeat the
// split (Rollup's INEFFECTIVE_DYNAMIC_IMPORT warning).
import { computed, ref, watch } from 'vue';
import { setDefaultApiHeaders, setDefaultTokenStore } from '../api/client';
import { phlixUiVersion } from '../version';
import { applyStoredThemeEarly } from '../composables/useTheme';
import { setThemeCacheOrigin } from '../composables/themeTokens';
import { focusableRegistry, installFocusable, setSpatialStampsEnabled } from '../directives/focusable';
import { captureFocusToken, restoreFocusTokenAfterScroll } from '../composables/useSpatialNav';
import { usePreferencesStore, hasStoredPreferences } from '../stores/usePreferencesStore';
import { useAuthStore, PHLIX_AUTH_INJECTION_KEY } from '../stores/useAuthStore';
import { useLibrariesStore } from '../stores/useLibrariesStore';
import { useServerStore } from '../stores/useServerStore';
import { useConnectionStore, CONNECTION_API_BASE_KEY } from '../stores/useConnectionStore';
import { useToastStore } from '../stores/useToastStore';
import { PHLIX_COMMANDS_INJECTION_KEY } from '../stores/useCommandStore';
import { openHubRelayConnection, closeHubRelayConnection, getHubRelaySocket } from '../api/hubRelay';
import { setAppName, setPageTitle } from '../composables/usePageTitle';
import { syncHtmlLocaleAttributes } from '../composables/useMessages';
import { adminLabelFor } from './admin-registry';
import { createTranslator, type Translate, type MessageKey, type PhlixMessagesConfig } from '../i18n/messages';
import type { MenuItem, PhlixAppConfig } from './types';

/**
 * Route names reachable WITHOUT authentication. Everything else is gated by
 * {@link authGuard} — an unauthenticated visit redirects to `login`. A consumer
 * route can also opt out by setting `meta: { public: true }`.
 */
export const PUBLIC_ROUTE_NAMES = ['login', 'signup', 'connect'] as const;

/**
 * phlix-ui-shell-019 (S-ui-shell-17) — the message signatures the JS engines
 * emit when a dynamic `import()` of a lazy route chunk fails: Chrome/Edge and
 * Firefox "… dynamically imported module", Safari "Importing a module script
 * failed.", Vite's CSS preload helper "Unable to preload CSS for …", webpack's
 * "Loading chunk … failed"/ChunkLoadError. The deploy-hash-rotation class the
 * lazy chunks make real. Pure match on the error shape — exported so the
 * classification is testable without a router; NOT a judge of any other
 * navigation error (auth redirects, guard throws and the vue-router failure
 * objects all stay outside this class).
 */
const CHUNK_LOAD_FAILURE = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;

export function isChunkLoadFailure(error: unknown): boolean {
    if (typeof error === 'string') {
        return CHUNK_LOAD_FAILURE.test(error);
    }
    if (error instanceof Error) {
        return CHUNK_LOAD_FAILURE.test(error.message);
    }
    return false;
}

/**
 * Navigation guard. Pure (the auth state is passed in) so it unit-tests without a
 * live router/store. Returns `true` to allow, or a redirect location.
 *
 * - Public routes (`login`/`signup` or `meta.public`) always pass.
 * - An unauthenticated visit to any other route redirects to `login` (preserving
 *   the intended destination so the login flow can return there).
 * - An admin-only route (`meta.requiresAdmin`, set on the whole `/app/admin/*`
 *   section and inherited by every child) requires `isAdmin`. A logged-in
 *   non-admin is sent `home` — NOT to `login`: they are already authenticated,
 *   so bouncing them to login would just loop back here after a successful
 *   re-auth. `home` defaults to the `browse` route (the media server's home);
 *   the hub passes its servers list (`/app/servers`) so a non-admin lands there
 *   rather than on the media-server Browse page (which calls server-only
 *   endpoints that 404 on the hub). (The server API authorizes regardless; this
 *   only stops the admin UI from rendering for a non-admin or an unvalidated
 *   session.)
 */
export function authGuard(
    to: RouteLocationNormalized,
    isLoggedIn: boolean,
    isAdmin = false,
    home: RouteLocationRaw = { name: 'browse' },
): true | RouteLocationRaw {
    const name = typeof to.name === 'string' ? to.name : '';
    const isPublic = (PUBLIC_ROUTE_NAMES as readonly string[]).includes(name) || to.meta?.public === true;
    if (isPublic) {
        return true;
    }
    if (!isLoggedIn) {
        // Preserve where they were headed so the login flow can return there.
        return { name: 'login', query: to.fullPath ? { redirect: to.fullPath } : {} };
    }
    if (to.meta?.requiresAdmin === true && !isAdmin) {
        return home;
    }
    return true;
}

/**
 * Connect-gate for native clients (no baked-in server origin). Pure (the state is
 * passed in) so it unit-tests without a live router/store. Returns:
 *
 * - `null` when the gate does NOT apply (web-hosted app, or a base is already
 *   resolved) — the caller falls through to {@link authGuard}.
 * - `true` when the gate applies and the target IS the `connect` screen itself
 *   (let it render; it is public and must reach the user with no base).
 * - a redirect to `connect` (preserving the intended destination) otherwise.
 *
 * While unconnected the caller must NOT run `auth.init()` — there is no server to
 * validate a token against — which a non-null return here lets it skip.
 */
export function connectGuard(
    to: RouteLocationNormalized,
    requireConnection: boolean,
    hasBase: boolean,
): true | RouteLocationRaw | null {
    if (!requireConnection || hasBase) {
        return null;
    }
    if (to.name === 'connect') {
        return true;
    }
    return { name: 'connect', query: to.fullPath ? { redirect: to.fullPath } : {} };
}

/**
 * Route name of the hub's MCP personal-access-token manager (S243). Exported so
 * a consumer can `router.push({ name: MCP_TOKENS_ROUTE_NAME })` without
 * duplicating the string.
 */
export const MCP_TOKENS_ROUTE_NAME = 'mcp-tokens';

/** URL segment the MCP token manager mounts at, under the app's `routerBase`. */
export const MCP_TOKENS_ROUTE_PATH = 'mcp-tokens';

/**
 * S-ui-once-14 (phlix-ui-once-018) — the app's default router base, exported as
 * the stable seam consumers pin against. `phlix-windows-client`'s electronBridge
 * tests pinned the MINIFIED TEXT of this default in `dist/phlix-ui.js`, which
 * turned every minifier change into a windows test edit; assert against this
 * export instead. It is the SAME `/app` default `readConfig()`, `buildRoutes`
 * and the `loginPath` provide below apply (all now route through it).
 * Adjudication: constant, not the tiny-helper alternative the finding also
 * allowed — the `MCP_TOKENS_ROUTE_*` pair above is the house precedent for a
 * literal value seam.
 */
export const ROUTER_BASE_DEFAULT = '/app';

/**
 * S-ui-once-14 (phlix-ui-once-018) — the player route's path template RELATIVE
 * to `routerBase`, composed as `${routerBase}${PLAYER_ROUTE_PATH}` by
 * `buildRoutes`. Byte-exact equal to the template segment it replaces; exported
 * alongside {@link ROUTER_BASE_DEFAULT} so consumers rebuild the full route
 * path from stable values instead of chasing minified bundle text.
 */
export const PLAYER_ROUTE_PATH = '/player/:id';

/**
 * The nav entry for the MCP token manager (S243).
 *
 * Menus are entirely consumer-owned in this library — `PhlixAppConfig.menu` is
 * supplied by each host's `main.ts` and there is no default — so phlix-ui cannot
 * add a hub nav item on its own. This builder is the seam that keeps the LABEL,
 * ICON and PATH here (one source of truth, exactly as `adminMenu()` does for the
 * admin section) while the host contributes the single line that mounts it:
 *
 * ```ts
 * menu: [ …, mcpTokensMenuItem() ],
 * ```
 *
 * The ROUTE itself needs no host change — `buildRoutes` registers it for every
 * `app: 'hub'` consumer.
 *
 * @param base Router base prefix the app mounts under (default `/app`).
 * @param messages Consumer bundle (S-ui-shell-16, phlix-ui-shell-026): the label
 *   resolves from the shared `nav.mcpTokens` key — the same key the page's
 *   `mcpTokens.title` catalog entry backs — so menu chrome localizes with the
 *   rest of the nav; omit it for the English default ('MCP tokens').
 */
export function mcpTokensMenuItem(base = ROUTER_BASE_DEFAULT, messages?: PhlixMessagesConfig): MenuItem {
    return {
        id: MCP_TOKENS_ROUTE_NAME,
        label: createTranslator(messages)('nav.mcpTokens'),
        icon: 'key',
        to: `${base}/${MCP_TOKENS_ROUTE_PATH}`,
    };
}

/** Route name of the generic per-library grid (`/app/library/:id`). */
const LIBRARY_ROUTE_NAME = 'library';
/** Route name of the dedicated music surface (`/app/music`). */
const MUSIC_ROUTE_NAME = 'music';
/** The `libraries.type` ENUM member the server uses for a music library. */
const MUSIC_LIBRARY_TYPE = 'music';

/**
 * S97 — a library whose `type` is `music` must NOT render the generic
 * per-library grid; it belongs on the dedicated music surface (`/app/music`).
 *
 * Why: `/app/library/:id` lists `media_items` flat, so a music library dumps
 * `artist` + `album` + `track` rows into one grid, sorted by a JSON path that is
 * NULL for all of them. `/app/music` reads the `music_*` tables directly (the
 * authoritative hierarchy per S97's option-B verdict) and already pages
 * artists/albums/tracks, so sending music libraries there leaves exactly ONE
 * music browse surface to keep in sync rather than two.
 *
 * Pure (the resolved type and the route-table fact are passed in) so it unit
 * tests without a live router/store. Returns the redirect location, or `null`
 * meaning "fall through to the EXISTING behaviour" — which is what an unknown,
 * not-yet-loaded or failed type lookup must do, so a lookup failure can never
 * produce a blank page.
 *
 * Loop safety is asserted here rather than left to construction: the guard fires
 * ONLY on the `library` route and never on its own destination (`music`), so the
 * redirect cannot re-enter itself. Both halves are pinned by tests.
 *
 * `hasMusicRoute` lets the caller pass `router.hasRoute('music')`: a consumer
 * that rebuilt/pruned the route table without the music page keeps the generic
 * grid instead of being pushed at a route that does not exist.
 *
 * Scope: today the server has a single music library, so the global `/app/music`
 * loses no scoping in practice. If a second one is ever added, this is where a
 * per-library music surface would be selected.
 */
export function musicLibraryRedirect(
    to: RouteLocationNormalized,
    libraryType: string | null | undefined,
    hasMusicRoute = true,
): RouteLocationRaw | null {
    // Loop guard: never bounce the destination of this very redirect.
    if (to.name === MUSIC_ROUTE_NAME) {
        return null;
    }
    if (to.name !== LIBRARY_ROUTE_NAME) {
        return null;
    }
    if (!hasMusicRoute) {
        return null;
    }
    if (libraryType !== MUSIC_LIBRARY_TYPE) {
        return null;
    }
    return { name: MUSIC_ROUTE_NAME };
}

/**
 * Resolve the STATIC page title for a route (the page-specific part, WITHOUT the
 * ` · Phlix` suffix — {@link setPageTitle} adds that). Pure (translator passed
 * in) so it unit-tests without a live router.
 *
 * Resolution order:
 * 1. `meta.title` — a string. Run through `t()`: a known i18n message key (e.g.
 *    `shell.browse`) resolves to its (possibly overridden) translation; an
 *    unknown key / plain literal echoes back unchanged, so a literal title also
 *    works.
 * 2. An `admin-*` route name → the `shell.navAdminGroup` template (default
 *    `Admin · {label}`, S-ui-shell-16/phlix-ui-shell-032 — the separator lives in
 *    the catalog so every locale gets its own grouping grammar) rendered with the
 *    label from the admin-label seam (`./admin-registry`). S528: the shell
 *    resolves labels through this seam — never a static `./admin` import — so
 *    consumers that don't build admin routes don't pull the admin page graph into
 *    their bundle. Before `buildAdminRoutes()` has run the seam is unset and
 *    admin names fall through like unknown routes (no mounted section can be
 *    titled anyway).
 * 3. Otherwise `null` — the page either sets its own title from async data
 *    (media/library/player) or keeps the app-name-only default (catchall, whose
 *    NotFoundPage body carries its own heading but no document title).
 */
export function resolveRouteTitle(to: RouteLocationNormalized, t: Translate): string | null {
    const metaTitle = to.meta?.title;
    if (typeof metaTitle === 'string' && metaTitle) {
        return t(metaTitle as MessageKey);
    }
    const name = typeof to.name === 'string' ? to.name : '';
    const label = adminLabelFor(name);
    if (label) {
        return t('shell.navAdminGroup', { label });
    }
    return null;
}

/**
 * Resolve the base for MEDIA browsing from the app kind + the host's own API base
 * + the currently selected server. On the hub with a server selected this is that
 * server's relay-proxy base (`{apiBase}/api/v1/servers/{id}/proxy`) so the shared
 * media pages fetch the paired server's API over the reverse tunnel; otherwise
 * (the media server, or the hub with no server selected) it is the host's own
 * base. Pure so it unit-tests without a live store/app; `createPhlixApp` wraps it
 * in a computed over {@link useServerStore}.
 */
export function mediaApiBaseFor(
    app: 'server' | 'hub',
    apiBase: string,
    currentServerId: string | null,
): string {
    if (app === 'hub' && currentServerId) {
        return `${apiBase}/api/v1/servers/${currentServerId}/proxy`;
    }
    return apiBase;
}

/**
 * Resolve the base the player streams media BYTES from directly (bypassing the
 * relay proxy). On the hub this is the selected server's own public origin
 * (`https://server.example`), so a `<video src>` hits the paired server directly
 * with native Range support. Returns '' on the media server (where the page
 * origin already serves the bytes) or when no server / no reachable URL is
 * selected, in which case the caller falls back to {@link mediaApiBaseFor} — the
 * relay proxy. The origin is normalised (trailing slashes trimmed) so
 * concatenating a root-relative signed path yields a clean URL. Pure for unit
 * testing.
 *
 * ## Direct is a PREFERENCE, not a requirement (S247)
 *
 * ⚠ This docblock used to say the relay proxy "intentionally does NOT route the
 * `/media/:id/stream` byte-stream endpoint" — while the very next lines fell
 * back to exactly that. The comment and the code disagreed, and the code was
 * right: `''` here means every caller's `directBase || apiBase` resolves to the
 * relay base. The claim was also factually wrong about the hub, which has
 * forwarded `/media/{id}/stream` since its first streaming release.
 *
 * S247 settled it deliberately: the byte stream IS relay-reachable, because a
 * server with no reachable public URL is precisely the population a relay
 * product exists to serve, and without it playback for that population is
 * simply dead. The hub admits it as an anchored `#^/media/[^/]+/stream$#`
 * (never a `/media` prefix), forwards `Range` verbatim and passes the `206` +
 * `Content-Range` back untouched, and answers a `HEAD` probe with the server's
 * real `Content-Length` and no body.
 *
 * Relay streaming is still the FALLBACK and must stay one: every byte then
 * traverses the hub, so the hub pays the bandwidth and the egress, and the
 * hub's per-user throttle and concurrent-stream cap apply. That is why the
 * `||` order in every caller is direct-first, and why it is pinned by tests
 * rather than left to convention.
 *
 * ## Scheme allowlist (phlix-ui-shell-044 / S-ui-shell-20)
 *
 * The value is hub-supplied and persisted, and it used to flow through with
 * only a trailing-slash trim: a scheme-less string like 'evil.example/x', or a
 * dangerous scheme (file:, data:, javascript:, ws:, …), could reach the
 * direct-play URL construction. The hub leg now parses the value first and
 * accepts ONLY the `https:` and `http:` schemes (http: is a deliberate allow
 * for same-origin dev). Anything else warns (dev-facing, naming the finding
 * and the rejected value) and returns `''`, so every caller's direct-first
 * `||` order falls back to the relay/api base. Accepted values keep the
 * byte-identical trailing-slash trim law.
 */
export function mediaDirectBaseFor(
    app: 'server' | 'hub',
    currentServerUrl: string | null,
): string {
    if (app !== 'hub' || currentServerUrl === null || currentServerUrl === '') {
        return '';
    }
    let parsed: URL;
    try {
        parsed = new URL(currentServerUrl);
    } catch {
        console.warn(
            `[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${currentServerUrl}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`,
        );
        return '';
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        console.warn(
            `[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${currentServerUrl}) — scheme ${parsed.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`,
        );
        return '';
    }
    return currentServerUrl.replace(/\/+$/, '');
}

declare global {
    interface Window {
        __PHLIX__?: PhlixAppConfig;
        /** M-UI-23 — build stamp of the vendored bundle, written at boot. */
        __PHLIX_UI_VERSION__?: string;
    }
}

function readConfig(): PhlixAppConfig {
    if (typeof window !== 'undefined' && window.__PHLIX__) {
        return window.__PHLIX__;
    }
    return {
        app: 'server',
        apiBase: '',
        routerBase: ROUTER_BASE_DEFAULT,
        menu: [],
        extraRoutes: [],
        features: {},
        deviceHeaders: {},
    };
}

/**
 * Build the router route table from config. Exported from this module (but NOT
 * re-exported by `index.ts`, so it stays out of the public package API) so R6.1a
 * tests can assert the built-in pages are lazy `() => import()` route chunks.
 */
export function buildRoutes(config: PhlixAppConfig): RouteRecordRaw[] {
    // CU-112: `??` not `||` — an explicit '' means "mounted at the document
    // root" and must survive to the route table (mirrors the loginPath law at
    // the provide site). Absent config still defaults to '/app'.
    const base = config.routerBase ?? ROUTER_BASE_DEFAULT;

    // `meta.title` carries the STATIC page title for each built-in route. Where a
    // translatable string already exists in the i18n catalog the value is that
    // message KEY (resolved through the consumer's translator in `afterEach`);
    // routes whose title is async data (media/library/player) carry no static
    // title — their page sets it via `usePageTitle`/`setPageTitle` once the item
    // or library name loads, and `afterEach` clears to the app-name-only default
    // until then. `catchall` likewise has no static title (the app name shows).
    const routes: RouteRecordRaw[] = [
        {
            path: base === '' ? '/' : base,
            name: 'browse',
            meta: { title: 'shell.browse' },
            component: () => import('../pages/BrowsePage.vue'),
        },
        {
            path: `${base}/media/:id`,
            name: 'media',
            component: () => import('../pages/MediaDetailPage.vue'),
        },
        {
            // Per-season page for a series (U3). `:season` is the season number
            // (Specials = 0). A static segment under `/media/:id`, so it ranks
            // above the bare `:id` detail route. Title is async (`<Series> ·
            // Season N`, set by the page), so no static `meta.title`.
            path: `${base}/media/:id/season/:season`,
            name: 'season',
            component: () => import('../pages/SeasonPage.vue'),
        },
        {
            // The dedicated per-library grid. A consumer's literal `/app/library/scan`
            // (registered via extraRoutes) still wins over this `:id` param — vue-router
            // ranks a static segment above a dynamic one regardless of registration order.
            path: `${base}/library/:id`,
            name: 'library',
            component: () => import('../pages/LibraryPage.vue'),
        },
        {
            // `meta.fullBleed` opts this route out of the shell chrome (S34): the
            // shell renders `.shell--flush` (header hidden + main padding zeroed) so
            // the in-window player owns the whole viewport — see PhlixApp.vue +
            // AppLayout.vue. The video still shows at 16:9/90vh until the in-player
            // "theater" toggle grows it to 100dvh; native OS fullscreen is separate.
            path: `${base}${PLAYER_ROUTE_PATH}`,
            name: 'player',
            meta: { fullBleed: true },
            component: () => import('../pages/PlayerPage.vue'),
        },
        {
            path: `${base}/login`,
            name: 'login',
            meta: { title: 'auth.loginTitle' },
            component: () => import('../pages/LoginPage.vue'),
        },
        {
            path: `${base}/signup`,
            name: 'signup',
            meta: { title: 'auth.signupTitle' },
            component: () => import('../pages/SignupPage.vue'),
        },
        {
            // First-run "connect to your server" screen for native clients with no
            // baked-in origin. Public (in PUBLIC_ROUTE_NAMES) + reached via the
            // connect-gate in `beforeEach` when `requireConnection` is set and no
            // base is resolved yet. A web-hosted server/hub never routes here.
            path: `${base}/connect`,
            name: 'connect',
            meta: { title: 'connect.title' },
            component: () => import('../pages/ConnectPage.vue'),
        },
        {
            path: `${base}/settings`,
            name: 'settings',
            meta: { title: 'settings.title' },
            component: () => import('../pages/SettingsPage.vue'),
        },
        {
            // phlix-ui__once::S-once-003 (ui-once-004) — full-text search is a
            // SHELL surface, not a host extra. SearchPage speaks only through
            // `useMediaApiBase()` (src/pages/SearchPage.vue:53), which every app
            // kind resolves — the media server's own base, or the hub's
            // relay-proxy base for the selected server — so the route needs
            // nothing host-specific and is registered for BOTH kinds. Before
            // this the name existed only in each host's `extraRoutes`, so a
            // consumer that shipped no search entry had no route to point at:
            // windows REMOVED its nav item precisely because the shell route
            // table answered nothing (phlix-windows-client
            // src/renderer/main.ts R-001) and tizen never had one. Restoring
            // those nav items is a consumer-lane rider — the shell now owns the
            // contract.
            //
            // A host that still registers its own `search` extraRoute is
            // unaffected: `extraRoutes` are appended AFTER the built-ins, so
            // vue-router keeps the later record for the shared name (pinned in
            // createPhlixApp.test.ts). It is the same page either way.
            //
            // Deliberately NOT in `PUBLIC_ROUTE_NAMES`: search reads the
            // signed-in user's library, so an unauthenticated visit belongs to
            // `authGuard`'s login redirect like every other media surface.
            path: `${base}/search`,
            name: 'search',
            meta: { title: 'search.title' },
            component: () => import('../pages/SearchPage.vue'),
        },
        {
            path: `${base}/explore`,
            name: 'explore',
            meta: { title: 'explore.title' },
            component: () => import('../pages/ExplorePage.vue'),
        },
        {
            path: `${base}/recommendations`,
            name: 'recommendations',
            meta: { title: 'recommendations.title' },
            component: () => import('../pages/RecommendationsPage.vue'),
        },
        {
            path: `${base}/history`,
            name: 'history',
            meta: { title: 'history.title' },
            component: () => import('../pages/WatchHistoryPage.vue'),
        },
        {
            path: `${base}/syncplay`,
            name: 'syncplay',
            meta: { title: 'syncplay.syncPlay' },
            component: () => import('../pages/SyncPlayPage.vue'),
        },
        {
            path: `${base}/music`,
            name: 'music',
            meta: { title: 'music.title' },
            component: () => import('../pages/MusicLibraryPage.vue'),
        },
        {
            path: `${base}/parental`,
            name: 'parental',
            meta: { title: 'parental.title' },
            component: () => import('../pages/ParentalControlsPage.vue'),
        },
        {
            // S82 — self-service "Manage Profiles" (UserMenu entry). Routed, not
            // an overlay: it survives deep links and the back button, and reads
            // the SAME useProfileStore the Who's-watching gate uses.
            path: `${base}/profiles`,
            name: 'profiles',
            meta: { title: 'profiles.manageTitle' },
            component: () => import('../pages/ProfilesPage.vue'),
        },
        {
            // R13-01 — member-facing playlists (server collections; visibility =
            // own rows + legacy NULL-owner rows). Titles are set by the pages
            // (the list is a constant label, the detail name is async), so no
            // static `meta.title` here. UI-S25 reverses the earlier lane
            // directive: the shell default nav, the user menu and the command
            // palette all link here, besides the picker footer's "Manage
            // playlists →" RouterLink (PlaylistPickerModal) and the direct URL.
            path: `${base}/playlists`,
            name: 'playlists',
            component: () => import('../pages/PlaylistsPage.vue'),
        },
        {
            path: `${base}/playlists/:id`,
            name: 'playlist',
            component: () => import('../pages/PlaylistDetailPage.vue'),
        },
    ];

    // S243 — the MCP personal-access-token manager. HUB-ONLY, and gated on
    // `config.app` rather than registered unconditionally: `/api/v1/me/mcp-tokens`
    // exists only on the hub (MCP is a hub surface — `phlix-hub`
    // `Application.php:497-519`), so on the media server this route could only
    // ever render a load error at a URL nothing links to. It is a per-USER page,
    // NOT an admin one: the endpoints are `/me/…` and are gated on
    // `$request->userId` alone, so putting it behind `meta.requiresAdmin` would
    // stop an ordinary hub user managing their own credentials.
    if (config.app === 'hub') {
        routes.push({
            path: `${base}/${MCP_TOKENS_ROUTE_PATH}`,
            name: MCP_TOKENS_ROUTE_NAME,
            // Title travels as an i18n key: `resolveRouteTitle` runs every
            // `meta.title` through `t()`, so overrides can rename the page.
            meta: { title: 'mcpTokens.title' },
            component: () => import('../pages/McpTokensPage.vue'),
        });
    }

    if (config.extraRoutes) {
        routes.push(...config.extraRoutes);
    }

    routes.push({
        path: `${base}/:pathMatch(.*)*`,
        name: 'catchall',
        // R13-08: honest 404 terminal (was the "Shared UI loading…" placeholder,
        // which implied a still-booting app when the route simply does not exist).
        // S-shell-051 (ui-shell-063): the terminal is reachable LOGGED OUT. The
        // carve-out is STRUCTURAL — `meta: { public: true }`, the documented
        // opt-out the authGuard docblock already honours — deliberately NOT a
        // new name in PUBLIC_ROUTE_NAMES (the auth-surface list): the route is
        // public because it is a terminal, not because it is an auth surface.
        // Matched-but-protected records carry no such meta, so they keep
        // redirecting; a mistyped URL shows 404 instead of the login form.
        meta: { public: true },
        component: NotFoundPage,
    });

    return routes;
}

export function createPhlixApp(config?: Partial<PhlixAppConfig>): VueApp {
    // M-UI-23 — make the bundle's build version observable from the field
    // (browser console on a live `/app`), not just via the module export.
    // Written on every boot; idempotent.
    if (typeof window !== 'undefined') {
        window.__PHLIX_UI_VERSION__ = phlixUiVersion;
    }

    // S-ui-shell-15 (phlix-ui-shell-016) — the typed socketHint seam BINDS.
    // `readSocketHint()` (src/api/socketHint.ts) reads `window.__PHLIX__` and
    // nothing else, so before this lane a pure-TypeScript host that declared
    // `wsUrl`/`wsPath` on the config object (the documented, typed way — see
    // src/app/types.ts) reached the sockets only incidentally through the
    // mirror below, and a conflict with a pre-seeded global resolved the WRONG
    // way: `{ ...readConfig(), ...config }` let the config value silently
    // clobber the host's injected hint, against the preserve law the mirror's
    // own comment states. The bind law, now explicit and precedential: the
    // host-seeded member WINS (`??` — the global is the operator's earlier
    // word; an explicit `null` seed is a statement, and nullish coalescing
    // still lets a nullish config never fabricate a hint); the config object
    // fills a member the global left absent. SSR (no `window`) is untouched:
    // `readSocketHint` already guards its own window read and degrades to
    // NO_HINT, so the bind is simply inert there. Grammar validation stays
    // entirely the parser's job — this mirrors values, it does not judge
    // them; a malformed seed rides the seam inert and `parseSocketHint`
    // degrades the whole hint to the legacy same-origin derivations
    // (fail-soft doctrine, socketHint.ts header).
    const hostSeeded: PhlixAppConfig | undefined =
        typeof window !== 'undefined' ? window.__PHLIX__ : undefined;
    const fullConfig: PhlixAppConfig = {
        ...readConfig(),
        ...config,
        wsUrl: hostSeeded?.wsUrl ?? config?.wsUrl,
        wsPath: hostSeeded?.wsPath ?? config?.wsPath,
        // S-once-043 (finding ui-once-068): the plaintext-socket guard binds
        // through the SAME host-seed-wins precedence as the wsUrl/wsPath pair —
        // the operator's injected `window.__PHLIX__` word outranks a later
        // config object, and the dial sites read it off the live mirror below
        // (`readEnforceSecureSockets()`), so the value is judged at dial time,
        // never captured at boot.
        enforceSecureSockets:
            hostSeeded?.enforceSecureSockets ?? config?.enforceSecureSockets,
    };

    // phlix-ui-player-032 (r1 M-1) — mirror the merged config onto the global,
    // BEFORE any store/theme use, so channels the bootstrap cannot see (the
    // store's TV-host signal `tvHostDeclared()` reads `window.__PHLIX__`
    // directly) observe the shell's declared defaults. A MEMBER-PRESERVING
    // spread: anything a host injected earlier (e.g. the socketHint wsUrl/
    // wsPath seam, seeded either before or after boot) survives the write —
    // fullConfig rides on top of the existing members, it does not replace
    // them; the wsUrl/wsPath pair above is pre-resolved so this spread can
    // never overwrite a host seed with the config object (S-ui-shell-15).
    if (typeof window !== 'undefined') {
        window.__PHLIX__ = { ...(window.__PHLIX__ ?? {}), ...fullConfig };
    }

    // Register the per-app device-identity headers (X-Phlix-Device-*) into the
    // shared ApiClient default-headers registry BEFORE any store/component
    // constructs a client — so every request (incl. the boot-time auth.init())
    // carries them. Native clients (Windows/Tizen) pass these via deviceHeaders.
    setDefaultApiHeaders(fullConfig.deviceHeaders ?? {});

    // Register the host-provided token store (R-UI-10) into the shared custody
    // registry BEFORE any store/component constructs a client — clients resolve
    // it dynamically per request, so the boot-time auth.init() and the
    // import-constructed `api` singleton both flow through it. Omitted config
    // keeps (or restores, on re-create) the localStorage default.
    setDefaultTokenStore(fullConfig.tokenStore ?? null);

    // S-shell-041 (finding ui-shell-051) — scope the theme boot cache to the
    // server this boot will talk to, BEFORE the first read. `localStorage` is
    // partitioned by the PAGE's origin, but one page can talk to several Phlix
    // servers: a native client re-pointed from the Connect screen needs no
    // reload, and a hub switches paired servers in place. Without a per-server
    // key, server A's cached plugin theme painted the first frame of a boot
    // against server B.
    //
    // The precedence below is `effectiveBase()`'s own, read off disk because the
    // connection store does not exist yet on this synchronous pre-mount path:
    // `useConnectionStore` initializes `apiBase` from this exact key, so a
    // non-empty stored value IS the runtime base the app will resolve — and an
    // empty/absent one falls back to the seeded config base, like the store's
    // `||` does. A host that builds its own app (no `createPhlixApp`) binds the
    // scope itself via the exported `setThemeCacheOrigin`.
    let themeCacheBootBase: string;
    try {
        const storedConnection =
            typeof window === 'undefined' ? null : window.localStorage.getItem(CONNECTION_API_BASE_KEY);
        themeCacheBootBase = storedConnection || fullConfig.apiBase || '';
    } catch {
        // Storage unavailable (private mode) — same-origin semantics, unscoped key.
        themeCacheBootBase = fullConfig.apiBase || '';
    }
    setThemeCacheOrigin(themeCacheBootBase);

    // Set <html> theme/density/accent + TV mode from persisted prefs before mount
    // → no flash. First-time visitors get the app's defaultTheme/defaultTv; a
    // stored choice always wins.
    applyStoredThemeEarly(fullConfig.defaultTheme, fullConfig.defaultTv);

    // S-ui-shell-21 (phlix-ui-shell-007) — TV activation of the spatial layer.
    // `applyStoredThemeEarly` just stamped <html data-tv> from the resolved
    // boot decision (stored choice > defaultTv), so the attribute is the SSOT
    // for "tv mode active at boot". When it is on and the host never supplied
    // the opt-in field, the factory synthesizes a `spatialNav` host: PhlixApp.vue
    // then mounts the `useSpatialNav` driver and the stamp seam below activates
    // v-focusable — so the hosted /app SPA walks on a TV without any host code
    // at all (the finding: the engine exported from index.ts had ZERO mounters
    // in-repo). Host ownership is absolute: an explicit `spatialNav` field —
    // including `{ enabled: false }` as the opt-out — passes through untouched
    // and the runtime pref below never drives it; only the factory-synthesized
    // host follows `prefs.tv`. With TV mode off (every web default) the field
    // stays absent at boot and the spatial layer remains fully inert,
    // byte-identical to the pre-spatial era. The `window.__PHLIX__` mirror
    // above deliberately does NOT carry the synthesis: it mirrors the merged
    // host config, and this is a boot-resolved runtime decision; no consumer
    // reads spatialNav off the mirror.
    //
    // phlix-ui__shell::S-shell-045 (finding ui-shell-056) — the CP-014
    // boot-latch is RETIRED for the synthesized host: a fresh browser-on-TV
    // session has no stored prefs, so a boot-only latch left the first-run
    // viewer unable to reach Settings by remote at all. The synthesized gate is
    // now the live `tvSpatialActive` ref below, and the watcher installed after
    // the store exists mirrors `prefs.tv` into it AND into the stamp seam, so
    // arming/disarming TV mode from Settings takes effect without a reload. The
    // pages-24 host-opt-in rule itself stands untouched.
    const tvSpatialActive = ref(
        typeof document !== 'undefined' &&
        document.documentElement.getAttribute('data-tv') === 'true',
    );
    // Captured BEFORE synthesis: "did the HOST own the field", which synthesis
    // overwrites. The runtime watcher below serves only factory-owned hosts.
    const hostOwnsSpatialNav = fullConfig.spatialNav !== undefined;
    if (tvSpatialActive.value && fullConfig.spatialNav === undefined) {
        fullConfig.spatialNav = { enabled: () => tvSpatialActive.value };
    }

    // S-ui-shell-21 (phlix-ui-shell-029) — per-route focus tokens: the element
    // focused when a route is LEAVEN (push) is captured under its fullPath and
    // replayed when a back/forward pop returns to it. A saved scroll offset
    // alone restores the wrong thing on a 10-foot screen: focus lands on
    // <body>, so the D-pad arrows scroll the window instead of moving between
    // tiles. FIFO-capped so a long TV session cannot grow the map unboundedly.
    const focusTokens = new Map<string, string>();
    const FOCUS_TOKEN_CAP = 50;

    // Page-title suffix = the app's wordmark ("Phlix" by default). Set once at boot
    // so every `setPageTitle()` (the afterEach hook + the data-driven pages) uses
    // the same suffix without threading it through each call site.
    setAppName(fullConfig.branding?.wordmark);

    // phlix-ui-shell-020 — publish the active UI locale into the DOM contract
    // at boot: <html lang> (BCP-47 form) and <html dir> (LTR/RTL table) follow
    // fullConfig.locale so screen readers, lang-aware hyphenation and host CSS
    // font fallback resolve the right resources from the first paint. The
    // writer is owned by the i18n composable (useMessages re-asserts the same
    // pair per setup) and is idempotent + SSR-guarded, so a boot whose tag
    // already matches the host template (e.g. '<html lang="en">' + no locale)
    // writes nothing.
    syncHtmlLocaleAttributes(fullConfig.locale);

    // Translator for STATIC route titles, built from the consumer's message
    // overrides. Pure data (no Vue context needed), so it resolves titles inside
    // the router hook below.
    const translate = createTranslator(fullConfig.messages);

    const pinia = createPinia();

    // Seed the per-app default theme + TV mode into the store for first-time
    // visitors only (a stored user choice always wins). Read once so a single
    // hasStoredPreferences() decides both.
    if (!hasStoredPreferences()) {
        const prefs = usePreferencesStore(pinia);
        if (fullConfig.defaultTheme) prefs.theme = fullConfig.defaultTheme;
        if (fullConfig.defaultTv !== undefined) prefs.tv = fullConfig.defaultTv;
    }

    // History base stays at '/'. Every route path AND every nav link already
    // carries the full `routerBase` prefix (see buildRoutes() and the `homePath`
    // computed in the shell/forms), so passing routerBase to createWebHistory too
    // would prepend it a SECOND time — turning /app/login into /app/app/login and
    // making a push('/app') ping-pong forever. Each host app serves the SPA under
    // `${routerBase}/*`, so booting at /app/… resolves cleanly against the prefixed
    // records with no base stripping.
    const router: Router = createRouter({
        history: createWebHistory(),
        routes: buildRoutes(fullConfig),
        // Without this, a deep-scrolled Browse opening a detail page inherits the
        // PREVIOUS page's scroll offset and lands mid-page. Every top-level route
        // change starts at the top; a browser back/forward restore wins when the
        // platform provides a saved position. On TV the offset is only half the
        // restore — S-ui-shell-21 (phlix-ui-shell-029): a pop must ALSO put focus
        // back on the tile the viewer stood on, or the D-pad walks from <body>
        // and the arrows scroll the window. TV mode has no separate counter-
        // rationale any more: focus restore rides the same saved-position path.
        // phlix-ui__shell::S-shell-005 (ui-shell-005): the restore is DEFERRED
        // one animation frame, not run inline. This hook's return value is the
        // offset the router applies AFTER it returns, so an inline restore ran
        // against the PRE-scroll window — and a virtualized grid re-windows on
        // scroll, so the identity had to be resolved after the band settled at
        // the saved position. `restoreFocusTokenAfterScroll` waits for that
        // frame; the returned offset still wins the final scroll, and the token
        // (a stable item identity, not a positional chain) then resolves to the
        // same card the viewer stood on. Web path is byte-identical: nothing is
        // ever captured or restored when TV mode is off.
        scrollBehavior(to, _from, saved) {
            if (tvSpatialActive.value && saved !== null) {
                const token = focusTokens.get(to.fullPath);
                if (token !== undefined) void restoreFocusTokenAfterScroll(token);
            }
            return saved ?? { top: 0 };
        },
    });

    // Gate every non-public route on auth: an unauthenticated visit redirects to
    // login (so a failed/absent login can't "fall through" to the app shell —
    // e.g. the hub's `/` → `/app/servers` landing), and an admin-only route a
    // non-admin reaches is sent home. Pinia 3 resolves the store's
    // `inject('apiBase')` against this app's provides even from inside the guard.
    //
    // `auth.init()` validates a token restored from localStorage exactly once
    // before the first protected route resolves — without it a stale/expired token
    // would satisfy `isLoggedIn` (mere token presence) and render protected/admin
    // pages off an invalid session, and `user` would never be rehydrated (so the
    // account badge fell back to a generic "A"). It is memoised, so after the first
    // navigation this awaits an already-resolved promise.
    //
    // Cookie-custody hosts (phlix-ui-once-004): an empty bearer store is the
    // NORMAL boot state, so init() first learns whether a session EXISTS via the
    // three-valued `GET /auth/me` probe (`CookieSessionVerdict`) and hydrates
    // through it — rendering protected/admin routes signed-in on the cookie alone.
    // The probe memo is dropped on both session transitions (S-ui-once-35:
    // `setTokens()` adoption and `ApiClient.logout()`), so no boot ever trusts a
    // verdict learned before the cookie was minted or revoked.
    // The home a logged-in non-admin is bounced to from an admin-only route: the
    // hub points this at its servers list (`/app/servers`) so the bounce never
    // lands on the media-server Browse page (server-only endpoints 404 on the hub).
    // Defaults to the `browse` route (the media server's home).
    const home: RouteLocationRaw = fullConfig.home ? { path: fullConfig.home } : { name: 'browse' };

    // The runtime-chosen API base for a native client (no baked-in origin). A
    // web-hosted server/hub leaves this empty and falls back to `fullConfig.apiBase`
    // (its own origin). `configure()` lets the host shell mirror the chosen URL into
    // its own durable store (e.g. the Electron client's `setServerUrl`).
    const connection = useConnectionStore(pinia);
    connection.configure(fullConfig.onConnectionChange ?? null);

    // S298 — open the hub-relay pending-command socket at BOOT, not on a
    // SyncPlay room join. The hub delivers `pending_command` ("Alexa, play X")
    // to an authenticated (user, server) socket regardless of room membership;
    // the primary case has NO room. The host supplies serverId + a token
    // provider (re-read per reconnect — relay tokens expire hourly).
    //
    // phlix-ui-shell-010 — belt: the module itself degrades a malformed
    // hubBaseUrl to warn + skip; ANY other open-time throw must not abort the
    // SPA boot either. The relay is an enhancement, never a boot dependency.
    if (fullConfig.hubRelay) {
      try {
        openHubRelayConnection(fullConfig.hubRelay);
      } catch (err) {
        console.warn('[phlix-ui] hub relay bootstrap failed — continuing without the relay.', err);
      }
    }

    /**
     * The app's own API base: the runtime connection if set, else the seeded
     * config base. Re-evaluated on every CALL — guards and the media bases below
     * read through it, so they see a freshly committed connection immediately.
     * Consumers of the PROVIDED `apiBase` (see the provide-site contract) see it
     * only where they dereference on read; admin pages snapshot it once at setup
     * (S-ui-admin-17 / phlix-ui-admin-009).
     */
    const effectiveBase = (): string => connection.apiBase || fullConfig.apiBase;

    // The base for MEDIA browsing (libraries/media/detail/player). On the media
    // server it is just the app's own base. On the hub it is the relay-proxy base
    // for the currently selected server — `/api/v1/servers/{id}/proxy` — so the
    // shared Browse/library/detail pages fetch that paired server's API over the
    // reverse tunnel (the proxy validates the user's Bearer + ownership, strips it,
    // and the server trusts the tunnel). It is a COMPUTED tracking useServerStore,
    // so picking a different server on My Servers re-points every media fetch
    // reactively. The host's own endpoints (auth/`/me`/admin) stay on `apiBase`.
    // Declared BEFORE `beforeEach` because the music-library gate below resolves
    // the library list against this same media base (a hub must ask the paired
    // server, not itself, what type a library is).
    const serverStore = useServerStore(pinia);
    const mediaApiBase = computed(() =>
        mediaApiBaseFor(fullConfig.app, effectiveBase(), serverStore.currentServerId),
    );

    // The base the player streams media BYTES from directly (bypassing the proxy):
    // on the hub it is the selected server's own public origin, so a `<video>` plays
    // the paired server's stream straight from the server with native Range; '' on
    // the media server (the page origin serves the bytes) or with no server selected.
    const mediaDirectBase = computed(() =>
        mediaDirectBaseFor(fullConfig.app, serverStore.currentServerUrl),
    );

    /**
     * S97 — route a MUSIC library to `/app/music` instead of the generic grid.
     *
     * phlix-ui-shell-022 — the guard resolves on LOCAL decision-state only: it
     * never awaits a network fetch inside `beforeEach`. A cold deep link used to
     * serialize the whole navigation behind a pending `/api/v1/libraries` round
     * trip (worst case: its timeout, with zero feedback while the router simply
     * did not navigate). The store load is shared, idempotent and dedupes an
     * in-flight call, and `LibraryPage` loads the very same list in its own
     * setup with a skeleton — the guard's job is only to re-shape a navigation
     * whose answer is ALREADY local.
     *
     * - `loaded` (warm path: Browse rails, the shell nav, or any earlier page
     *   visit latched it): the redirect fires synchronously DURING
     *   `beforeEach` (never on the page), so the wrong grid is still never
     *   painted and bounced — the S97 guarantee, unchanged.
     * - not `loaded` (cold deep link): the shared load is KICKED OFF
     *   fire-and-forget for the page side to join, and navigation proceeds.
     *   Accepted trade-off (the finding's ruling): that first navigation
     *   renders the generic grid; every later `library` navigation bounces.
     *   One extra paint on a cold link buys back the full RTT every deep link
     *   used to pay.
     *
     * FAILURE path: `load()` records `error` and leaves `loaded` false, so
     * while `/api/v1/libraries` is erroring each `library` navigation retries —
     * but off the navigation path now, never serialized. One blip still must
     * not leave a music library stuck on the generic grid for the session, and
     * a failed cold lookup still falls through to the existing behaviour,
     * never a blank page. The trailing `.catch` is belt-and-braces so an
     * unexpected rejection cannot surface as an unhandled error on a
     * navigation the guard has already resolved.
     */
    function musicLibraryGate(to: RouteLocationNormalized): true | RouteLocationRaw {
        // Cheap exit for every other route: no store touch, no fetch.
        if (to.name !== LIBRARY_ROUTE_NAME) {
            return true;
        }
        const rawId = to.params.id;
        const id = Array.isArray(rawId) ? rawId[0] : rawId;
        if (!id) {
            return true; // no id → LibraryPage renders its own "Library not found".
        }
        const libraries = useLibrariesStore(pinia);
        if (!libraries.loaded) {
            // Local state cannot decide; resolve navigation and let the page
            // join this load in its own setup — never await it here.
            void libraries.load(mediaApiBase.value).catch(() => undefined);
            return true; // unknown locally → existing behaviour, never a blank page.
        }
        return (
            musicLibraryRedirect(to, libraries.byId(id)?.type, router.hasRoute(MUSIC_ROUTE_NAME)) ??
            true
        );
    }

    router.beforeEach(async (to, from) => {
        // S-ui-shell-21 (phlix-ui-shell-029) — capture the leaving view's focus
        // FIRST, before any async guard await can yield and the browser moves
        // focus. The START_LOCATION (first navigation) has no matched records,
        // and a cancelled/redirected navigation re-enters with the same `from`
        // while the old view is still mounted — both are exactly right here.
        // TV-mode only: the web default never writes the map.
        if (tvSpatialActive.value && from.matched.length > 0) {
            const token = captureFocusToken();
            if (token !== null) {
                // ui-shell-053: DELETE-then-SET so a RE-CAPTURE refreshes
                // recency. `Map.set` on a key that already exists keeps that
                // key's ORIGINAL insertion slot, so a hot route the viewer
                // returns to over and over sat at the oldest position and was
                // the FIRST entry evicted once the map hit the cap — exactly
                // backwards. Deleting first re-inserts it as the most-recent,
                // so the insertion order IS the capture-recency order and the
                // cap now evicts the LEAST-recently-captured route. A re-set of
                // an existing key shrinks the map first, so it never triggers a
                // spurious eviction (the old `!has` guard's job).
                if (focusTokens.has(from.fullPath)) {
                    focusTokens.delete(from.fullPath);
                }
                if (focusTokens.size >= FOCUS_TOKEN_CAP) {
                    const oldest = focusTokens.keys().next().value;
                    if (oldest !== undefined) focusTokens.delete(oldest);
                }
                focusTokens.set(from.fullPath, token);
            }
        }
        // Connect-gate (native clients only): until a base is resolved, force the
        // Connect screen and DON'T run auth.init() — there's no server to validate
        // a token against yet. A non-null return short-circuits before auth.init().
        const gate = connectGuard(to, fullConfig.requireConnection === true, effectiveBase() !== '');
        if (gate !== null) {
            return gate;
        }
        const auth = useAuthStore(pinia);

        // ui-shell-060 — admin routes mount optimistically, exactly like the
        // non-admin arm below. When a bearer token is present but the session is
        // NOT yet validated (`auth.user` still null), resolving the shell now
        // stops first paint serializing behind the `/auth/me` round trip; the
        // guard then validates in the background and redirects POST-validation if
        // the session turns out to be invalid or non-admin. This is safe because
        // the server authorizes every admin endpoint regardless (see the authGuard
        // docblock) — the guard only governs WHEN the admin chrome paints, never
        // what data it can read. Two cases keep the strict await: an
        // already-validated session (the await is instant, so bouncing now rather
        // than optimistically-mounting-then-bouncing flashes nothing), and a boot
        // with NO bearer token (cookie custody or logged out: presence is not
        // locally observable, so init()'s probe must settle before the admin
        // surface can be trusted to render).
        let allowed: true | RouteLocationRaw;
        if (to.meta?.requiresAdmin === true) {
            if (auth.isLoggedIn === true && auth.user === null) {
                // Optimistic admin mount: paint now on token presence, validate in
                // the background, redirect post-validation. `allowed` is the
                // synchronous yes so the route resolves without awaiting the
                // network; the store's own memo keeps `init()` to one call.
                allowed = authGuard(to, true, true, home);
                void auth
                    .init()
                    .then(() => {
                        // Only correct THIS navigation while the viewer is still on
                        // it. `init()` was pending when we mounted, so by the time
                        // it settles the optimistic navigation has confirmed — but
                        // if they have since navigated elsewhere, a newer navigation
                        // owns the route and a stale bounce must not yank them off.
                        if (router.currentRoute.value.fullPath !== to.fullPath) {
                            return;
                        }
                        const verdict = authGuard(to, auth.isLoggedIn, auth.isAdmin, home);
                        if (verdict !== true) {
                            void router.replace(verdict).catch(() => undefined);
                        }
                    })
                    // A rejecting `init()` (a client bug — the store keeps tokens
                    // and RESOLVES on a network blip, so this is not the offline
                    // path) must not escape as an unhandled rejection, per the
                    // phlix-ui-shell-014 law on the optimistic arm below; swallow
                    // and let the next navigation re-validate.
                    .catch(() => undefined);
            } else {
                // Already validated, or no bearer token to paint optimistically on:
                // the await is either instant or genuinely required, so keep the
                // strict pre-render decision.
                await auth.init();
                allowed = authGuard(to, auth.isLoggedIn, auth.isAdmin, home);
            }
        } else if (auth.isLoggedIn === true) {
            // Non-admin route: token presence is sufficient to render immediately.
            // Start background validation (fire-and-forget); fetchUser() clears
            // tokens on failure, so the next navigation will see isLoggedIn=false
            // and redirect.
            // phlix-ui-shell-014: the un-awaited boot promise must not be left
            // unowned. A rejecting init() used to escape THIS call site as an
            // unhandled rejection (and stay latched in the store's memo, so the
            // next strict-arm await rethrew it forever — the eviction half is
            // pinned in useAuthStore.test.ts). Swallow here, the `void
            // libraries.load(...).catch(...)` idiom above: the optimistic arm's
            // job is to KICK validation, not to render its outcome — tokens
            // cleared by a later fetchUser failure still redirect the NEXT
            // navigation, and nothing may abort the one in flight.
            void auth.init().catch(() => undefined); // fire-and-forget background validation
            allowed = authGuard(to, true, false, home);
        } else {
            // No token — must validate to confirm (handles edge case where a
            // cleared token hasn't propagated to isLoggedIn yet via the reactive
            // update).
            // ui-shell-052: the decision is read off `auth.isLoggedIn`, never off
            // init()'s verdict, and that is load-bearing now rather than merely
            // tidy. A conclusively logged-out boot settles through fetchUser's
            // `'skipped'` arm (the union widened from three to four values):
            // 'valid' is reserved for a session /auth/me actually confirmed, so
            // nothing here could mistake a zero-network no-op for proof.
            await auth.init();
            allowed = authGuard(to, auth.isLoggedIn, auth.isAdmin, home);
        }
        if (allowed !== true) {
            return allowed;
        }

        // Only once the route is allowed: send a MUSIC library to `/app/music`
        // (S97). Ordering matters — an unauthenticated visitor must still be
        // bounced to login with the ORIGINAL destination preserved, and the
        // library list this needs is itself an authenticated fetch.
        return musicLibraryGate(to);
    });

    // Set the DEFAULT document title for every navigation from the route's static
    // `meta.title` (or admin label). Pages whose title is async-loaded content
    // (media/series/library/player) carry no static title and override this from
    // their own `usePageTitle(...)` once the item/library name resolves — and
    // because this runs on EVERY navigation, leaving such a page resets the title
    // to the next route's default (a stale media name never lingers). A route with
    // no resolvable title falls back to the bare app name (`setPageTitle(null)`).
    router.afterEach((to) => {
        setPageTitle(resolveRouteTitle(to, translate));
    });

    // phlix-ui-shell-019 (S-ui-shell-17) — chunk-load failure surfacing. Route
    // components are lazy chunks, so a deploy that rotates content hashes while
    // a session is open makes the NEXT navigation reject inside `import()` —
    // and the shell used to swallow it: no console attribution, no user-facing
    // word, just a view that silently never changes. Now: signature-matched
    // failures (see {@link isChunkLoadFailure}; every other router error stays
    // untouched) warn ONCE per boot — a stuck user tapping the same link must
    // not spam the console — and raise one sticky reload affordance. The copy
    // is catalog-keyed through the same translator static route titles use, so
    // consumer `messages` overrides (and locale bundles) re-word it like any
    // other shell string. The toast is browser-only (SSR has nothing to reload
    //); the actionable-toast law in useToastStore keeps the button alive until
    // it is used or dismissed, and `chunkReloadToastShown` makes a second
    // failure reuse the first affordance instead of stacking twins.
    let chunkFailureLogged = false;
    let chunkReloadToastShown = false;
    router.onError((error) => {
        if (!isChunkLoadFailure(error)) {
            return;
        }
        if (!chunkFailureLogged) {
            chunkFailureLogged = true;
            console.warn('[phlix-ui] Route chunk failed to load — a reload fetches the current version.', error);
        }
        if (typeof window === 'undefined' || chunkReloadToastShown) {
            return;
        }
        chunkReloadToastShown = true;
        useToastStore(pinia).show({
            message: translate('shell.chunkLoadFailed'),
            tone: 'warning',
            duration: 0,
            action: {
                label: translate('shell.reload'),
                onClick: () => window.location.reload(),
            },
        });
    });

    const app: VueApp = createApp(PhlixApp);
    // `apiBase` provide contract (S-ui-admin-17 / phlix-ui-admin-009) — stated
    // exactly, because what happens DOWNSTREAM of this line is a convention.
    //
    // The provided value is a COMPUTED over `effectiveBase()`. Consumers that
    // DEREFERENCE ON READ — `useApiBase()`, a template interpolation, a watcher
    // or function body that runs again later — do see a native client's runtime
    // connection choice without remounting. What it can NEVER re-point by itself
    // is a value destructured out of it and kept: every page under
    // `src/pages/admin/` that injects `apiBase` follows the ADMIN-WIDE SNAPSHOT
    // CONVENTION — it reads `apiBase.value` once in `setup()` and bakes that
    // string into a long-lived `new ApiClient({ baseUrl: apiBase.value })`. For
    // those client-construction sites the computed's reactivity is dead BY
    // CONSTRUCTION; re-pointing an already-built client would need the
    // live-baseUrl form (the finding's "path A"), a shell/pages-owned convention
    // change across all ~24 admin files, deliberately NOT taken here.
    //
    // The snapshot is SOUND, and its soundness rests on MOUNT ORDER — not on
    // this computed. The sole production call site that mutates the runtime base
    // is `ConnectPage.commit()` → `connection.setApiBase(...)`, which runs only
    // while every admin page is UNMOUNTED (the Connect route replaces them and
    // no KeepAlive exists anywhere in src), so every admin mount re-snapshots
    // AFTER the last committed base. If that order ever breaks — keep-alive
    // added, or a second mutation site (disconnect, programmatic re-point) that
    // fires while an admin page stays mounted — mounted admin clients silently
    // keep the OLD base and path A becomes mandatory first. All three
    // load-bearing facts are pinned executably by
    // `src/__tests__/api-base-snapshot-contract.test.ts` (keep-alive extinction
    // census, exact-set mutation-site census, admin snapshot-shape scan). Do not
    // soften this comment past what that test still enforces.
    app.provide('apiBase', computed(() => effectiveBase()));
    app.provide('mediaApiBase', mediaApiBase);
    app.provide('mediaDirectBase', mediaDirectBase);
    // loginPath: the redirect target for logout. Uses config.routerBase when set
    // (e.g. '/app' → '/app/login' on the hub), falling back to '/login' for the
    // media server. Provided as a ComputedRef for API consistency with apiBase.
    app.provide('loginPath', computed(() => `${fullConfig.routerBase ?? ROUTER_BASE_DEFAULT}/login`));
    app.provide(PHLIX_COMMANDS_INJECTION_KEY, fullConfig.commands ?? []);
    app.provide('phlixConfig', fullConfig);
    app.use(pinia);
    // Provide auth store for components that use inject (e.g. SeriesSeasons).
    // Must be after app.use(pinia) so getActivePinia() resolves correctly.
    //
    // ui-design-034 (S-design-026) — provided under BOTH keys: the typed symbol
    // (what a component in this package now injects, so a mistyped key no longer
    // compiles) and the legacy `'auth'` string (dev/visual harnesses and specs
    // string-provide it, and hosts outside this package inject it that way). The
    // dual-read law is the one `PHLIX_COMMANDS_INJECTION_KEY` above already
    // follows; the string leg may not be dropped until those providers move.
    app.provide(PHLIX_AUTH_INJECTION_KEY, useAuthStore(pinia));
    app.provide('auth', useAuthStore(pinia));
    app.use(router);

    // Register `v-focusable` globally so consumers get the spatial-nav directive
    // (used by TV mode's D-pad engine) without manual registration.
    installFocusable(app);

    // S-ui-pages-24 (phlix-ui-pages-011) — the spatial host opt-in: stamped
    // regions enter the registry ONLY when `spatialNav` is present (below the
    // directive stays fully inert and web DOM is byte-identical). As of
    // S-ui-shell-21 the field may be either host-supplied or synthesized by
    // the TV-activation block above — `fullConfig.spatialNav` is the single
    // resolved decision either way. Set at factory time, before any component
    // mounts, so every page's stamp sees the final decision. The engine itself
    // mounts in PhlixApp.vue.
    setSpatialStampsEnabled(Boolean(fullConfig.spatialNav));

    // phlix-ui__shell::S-shell-045 (finding ui-shell-056) — the runtime half of
    // the seam above. When the HOST owns `spatialNav` nothing here may touch
    // it (pages-24 law: the field is the host's decision, `enabled` included).
    // When the FACTORY owns it — synthesized at boot or left absent because TV
    // mode was off — `prefs.tv` is the live switch: flipping TV mode in
    // Settings must arm the layer for the rest of the session (the first-run
    // browser-on-TV case: no stored prefs, boot spatial OFF, Settings otherwise
    // unreachable by remote), and flipping it off must disarm. Arming drives
    // (a) the synthesized engine gate and (b) the stamp seam; disarming also
    // DRAINS the registry — the S-ui-pages-24 r1 duty in focusable.ts: flipping
    // the flag off stops future stamping but never un-stamps, so an honest
    // `focusableRegistry` after a disarm requires the explicit clear. The arm
    // half is RETROACTIVE: `setSpatialStampsEnabled(true)` re-plays the stamp
    // over every mounted `v-focusable` element (S-shell-045's focusable.ts
    // change), so the already-painted shell chrome of a first-run web boot
    // enters the registry the moment TV mode arms — no reload, no re-render.
    // app.unmount() stops the watcher and restores the inert boot default.
    if (!hostOwnsSpatialNav) {
        const prefs = usePreferencesStore(pinia);
        const stopTvWatch = watch(
            () => prefs.tv,
            (on) => {
                tvSpatialActive.value = on;
                setSpatialStampsEnabled(on);
                if (!on) focusableRegistry.clear();
            },
        );
        const originalUnmount = app.unmount;
        app.unmount = () => {
            stopTvWatch();
            setSpatialStampsEnabled(false);
            focusableRegistry.clear();
            originalUnmount();
        };
    }

    // phlix-ui-shell-001 — the factory OWNS the relay lifecycle. Opening once
    // at boot was fire-and-forget: nothing closed the socket (a dead app's
    // ladder kept dialing) and nothing re-armed it (after the capped ladder
    // gave up, a later login or a 401-refresh-minted token left the app deaf to
    // `pending_command` forever). Watch the auth store's token seam:
    //   • token → null (logout / auth-expired): close the socket, stop the
    //     ladder, and the host sees the terminal 'closed' (shell-017 order);
    //   • token set while the socket is DOWN (login, or the post-ladder
    //     re-open law): a caller-initiated open dials a FRESH session on the
    //     new token with a restarted attempt budget;
    //   • token set while a socket is LIVE: the module's same-server adopt path
    //     swaps closures without a redial (audit #9 law — never regress it).
    // app.unmount() tears the watcher down and closes the relay. Wiring is
    // installed whenever a hubRelay config exists, even if the boot open was
    // degraded — a later good token must still come up.
    const relayCfg = fullConfig.hubRelay;
    if (relayCfg) {
      const auth = useAuthStore(pinia); // the same store instance provided above
      const stopTokenWatch = watch(
        () => auth.accessToken,
        (token) => {
          if (token === null) {
            closeHubRelayConnection();
            return;
          }
          if (getHubRelaySocket() === null) {
            try {
              openHubRelayConnection(relayCfg);
            } catch (err) {
              console.warn('[phlix-ui] hub relay re-open failed — continuing without the relay.', err);
            }
          }
        },
      );
      const originalUnmount = app.unmount;
      app.unmount = () => {
        stopTokenWatch();
        closeHubRelayConnection();
        originalUnmount();
      };
    }

    // S-shell-041 (finding ui-shell-051) — the runtime half of the boot bind
    // above. The Connect screen commits a new base WITHOUT a reload
    // (`ConnectPage.commit` → `setApiBase` → `router.push`), so the scope bound
    // pre-mount would otherwise go stale mid-session: every theme write from the
    // new server would land under the OLD server's key, and a later boot bound
    // back to that old base would paint the other server's theme — the same leak,
    // relocated. Re-bind through `effectiveBase()` itself rather than a copied
    // precedence, so the two can never drift. Registered here at factory time,
    // ahead of any component's `useTheme` effect, so the scope is current before
    // the next cache write in the same tick. `app.unmount()` stops it.
    const stopThemeScopeWatch = watch(
      () => connection.apiBase,
      () => setThemeCacheOrigin(effectiveBase()),
    );
    const originalUnmount = app.unmount;
    app.unmount = () => {
      stopThemeScopeWatch();
      originalUnmount();
    };

    return app;
}
