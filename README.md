# @phlix/ui

[![CI](https://github.com/detain/phlix-ui/actions/workflows/ui-ci.yml/badge.svg)](https://github.com/detain/phlix-ui/actions/workflows/ui-ci.yml)
[![Version](https://img.shields.io/github/v/tag/detain/phlix-ui?label=version&sort=semver)](https://github.com/detain/phlix-ui/tags)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&logoColor=white)](https://vuejs.org/)

The shared **Vue 3 design system + application shell** for [Phlix](https://github.com/detain).
Both Phlix web products — **phlix-server** (the media server) and **phlix-hub** (the federation
hub) — mount this one package to render their entire `/app/*` single-page experience, and the
Tizen widget and Windows desktop shell re-vendor the same built bundle into their native apps.
Build a feature here once and it ships to every Phlix surface.

`@phlix/ui` is a self-contained kit: a 3-theme **"Nocturne" cinema-after-dark** token system, 26
accessible primitives, a media-browsing + video-player surface, auth/settings forms, a ⌘K command
palette, sixteen Pinia stores (thirteen exported + three internal), and a `createPhlixApp()` factory that wires it all
into a ready-to-mount Vue app.

- 🎨 **Three built-in themes** (`nocturne` dark · `daylight` light · `midnight` OLED) with live
  user controls for accent color, density, card size, and motion.
- 🧩 **26 token-driven, accessible primitives** + higher-level media/player/auth surfaces.
- 🎬 **Full HTML5 video player** — rich scrubber, keyboard map, captions, ambient glow, theater/PiP,
  mini-player, resume + up-next.
- ⌘ **Fuzzy command palette** (⌘K / Ctrl-K), extensible by the host app.
- ⚡ **Code-split + lazy-routed** — the entry bundle is ~434 KiB raw (~106 KiB gzipped); routes, the
  player, and the palette load on demand as lazy chunks.[^size]
- ♿ **WCAG 2.1 AA** — axe-clean across every surface × theme as verified by the
  on-demand Playwright a11y suite (see [Development](#development) — not part of the blocking per-push
  gate), full keyboard support, honored
  reduced-motion; ships six complete locale bundles (config-time, compiler-checked).
- 🔤 **Self-hosted variable fonts**, no CDN — Fraunces / Hanken Grotesk / JetBrains Mono.

[^size]: Gzip sizes are at gzip's default level 6 (max level 9 measures ~104 KiB). All bundle sizes in this README use binary KiB (1024 bytes).

> **Status:** `v1.1.2` — the first stable release. Semver applies: breaking changes ship only in a new major. See
> [`CHANGELOG.md`](./CHANGELOG.md) for the full history.
>
> **Release policy:** purely additive changes — new exports, new components, new optional
> props, fixes that restore documented behavior — ship as MINOR releases; patch releases
> carry fixes only. Anything that reverses or breaks published behavior — the `safeHref`
> blocklist-to-allow-list inversion is the precedent case — routes through a new MAJOR on
> the 1.x line, never through a minor or patch. Consumers pin exact tags, and a MINOR bump
> promises zero consumer code changes.
>
> **Deprecated surface:** a public export marked `@deprecated` — e.g.
> `AdminTranscodingApi.setPreferredAccelerator`, tagged `UNROUTED (W18)` because the server
> never registered the PUT setter behind it — keeps shipping with its
> signature intact. Adding the tag is documentation-only and rides a patch; the actual
> removal is a behavior-reversing change and routes through a new MAJOR per the policy
> above. Until removal, deprecated methods stay callable and fail loud (typed refusal),
> never silently.

---

## Table of contents

- [Install](#install)
- [Quick start](#quick-start)
- [Configuration — `PhlixAppConfig`](#configuration--phlixappconfig)
- [Theming & user preferences](#theming--user-preferences)
- [Stores & composables](#stores--composables)
- [Performance patterns](#performance-patterns)
- [Component catalog](#component-catalog)
- [Command palette (⌘K)](#command-palette-k)
- [Admin surface](#admin-surface)
- [CSS & font delivery](#css--font-delivery)
- [Development](#development)
- [Build output](#build-output)
- [Compatibility & notes](#compatibility--notes)
- [License](#license)

---

## Install

`@phlix/ui` is distributed as a **git-tagged dependency** (not published to npm). Pin an exact tag:

```jsonc
// package.json
{
  "dependencies": {
    "@phlix/ui": "github:detain/phlix-ui#v1.1.2",
    "vue": "^3.5.0",
    "vue-router": "^5.0.0",
    "pinia": "^3.0.0 || ^4.0.0"
  }
}
```

```sh
npm install
```

The pin above is one of **two** fetch forms in use across the estate, and they do not
deliver the same bytes — read [Install shapes in the field](#install-shapes-in-the-field)
before choosing one.

### Install shapes in the field

`@phlix/ui` is not on the npm registry; every consumer installs it from a git tag. Two
fetch forms are live in the estate today, and **which one becomes the single supported
shape is an open owner call**. Nothing below declares a standard — it records what each
form actually delivers, measured on the consumer trees in
this estate, so a lane converting a pin starts from facts rather than from the `files`
field's promise.

**Form 1 — the git-ref pin**: the `github:` shorthand exactly as the snippet at the head of
[Install](#install) shows it, with the tag you want after the `#`. `phlix-tizen-client` pins
`#v1.1.2` and `phlix-windows-client` pins `#v1.1.1` that way. npm resolves the tag to a sha
(`resolved: git+ssh://git@github.com/detain/phlix-ui.git#<sha>` in the consumer lock), checks
it out, and installs a **packed** tree: the packer runs `npm-packlist`, which **does** honor
this package's `files: ["dist", "!dist/**/*.map"]`.
Measured on the tizen `node_modules/@phlix/ui` tree 2026-12-29: 750 files, **0** `.map`, no
`src/` — just `dist/`, `package.json`, `README.md`, `LICENSE`.

**Form 2 — the raw archive URL**
(`https://github.com/detain/phlix-ui/archive/refs/tags/v1.1.1.tar.gz`), which is what
`phlix-server/web-ui` and `phlix-hub/web-ui` carry:

```jsonc
{ "dependencies": { "@phlix/ui": "https://github.com/detain/phlix-ui/archive/refs/tags/v1.1.1.tar.gz" } }
```

That is a plain tarball: npm takes the committed bytes as they are and applies **no**
`files` filter. Measured on the server web-ui tree the same day: 2033 files, **402** `.map`,
plus `src/`, `e2e/`, the eslint config and this package's own `package-lock.json`.

| Pin form | Used by | `files[]` applied? | What lands in `node_modules/@phlix/ui` |
| --- | --- | --- | --- |
| `github:…/phlix-ui#vX` (git-ref) | tizen, windows | **yes** | `dist/` minus every `.map`, + manifest/README/LICENSE |
| `…/archive/refs/tags/vX.tar.gz` | server web-ui, hub web-ui | **no** | the full tracked tree, maps included |
| registry `npm pack` / publish (unused) | — | **yes** | `dist/` minus every `.map` |

Measured with npm 11.19.1 / node v24.22.3. `dist/` at `v1.1.2` is 1153 tracked files of
which 404 are `.map`, so the map exclusion is most of the size difference between the two
rows above.

**The open decision, stated honestly.** Two ways to close the divergence are on the table
and neither is adopted:

- **A — standardize consumers on the git-ref pin.** The lean `files[]`-filtered shape comes
  free, and this repo changes nothing in its release tooling. Cost: consumers lose the maps
  the archive form hands them today (mapped stack traces stop working without a second
  fetch), and four consumer pins plus their locks must move in lockstep.
- **B — keep raw archives canonical and ship an export-ignore story** (a `.gitattributes`
  `export-ignore` set, or a lean release artifact), so the archive stops carrying `src/`,
  `e2e/` and the maps. Cost: real work on this repo's release side, and every consumer lock
  churns again when the archive bytes change.

Until that ruling lands, **both forms above are supported** and the difference is a
consumer-visible property of the pin a consumer writes. Converting the four consumer pins
is a cross-repo step outside this package's docs, and is deliberately not claimed here.

### Peer dependencies

You must provide compatible copies of Vue, Pinia, and Vue Router:

| Peer | Range |
| --- | --- |
| `vue` | `^3.5.0` |
| `pinia` | `^3.0.0 \|\| ^4.0.0` |
| `vue-router` | `^5.0.0` |

These three are **host-provides for the externalized bundle, not optional peers**:
`dist/phlix-ui.js` is built with `vue`, `vue-router` and `pinia` marked external
(`vite.config.ts`, `rollupOptions.external`), so the shipped bundle emits live bare
`import`s of all three and the host runtime must resolve them. Declare each as a
**runtime dependency** of the consuming app — do not rely on npm ≥ 7 auto-installing
them from the peer range, because that hoist is exactly what breaks under pnpm, an
isolated `node_modules`, or any change to peer-backfill behavior. (This is the same
consumer-risk class the repo already adjudicated for apexcharts — which is why
apexcharts is deliberately *bundled* rather than externalized; see the note in
`vite.config.ts`.) The phlix-server and phlix-hub web-ui hosts must carry the trio
the same way in their own `package.json` dependencies.

Three Node floors apply to this package, one per surface:

| Surface | Node floor | Why |
| --- | --- | --- |
| Build from source | `^20.19.0 \|\| >=22.12.0` | the engine floor of the Vite 8 toolchain named below |
| Run the test suite | `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0` | the Vitest 5 engine floor |
| Consumer runtime (`engines.node`) | `>=18.0.0` | consumers take the prebuilt `dist/`; this declares the supported runtime, not a build floor |

Don't "fix" `engines.node` up to either toolchain floor — or a toolchain floor down to it —
without changing what each surface is about.

### Export surface

The public contract is what `package.json`'s `exports` map **names**: the root entry
`@phlix/ui`, the player entry `@phlix/ui/player` (plus `@phlix/ui/player.css`), and the
style seams `@phlix/ui/style.css` and `@phlix/ui/fonts.css`. The map also carries one
wildcard, `"./dist/*": "./dist/*"` — a packaging concession so hosts can resolve build
artifacts (lazy chunk URLs, source-map fetches, font `url()`s) — and **everything
reachable only through it is an unversioned internal**: hashed chunks
(`dist/<Chunk>-<hash>.js`), per-module `.d.ts` files, `.map` files, any deep `dist/`
path. No contract stands behind a wildcard path: it may move, rename or disappear at any
release, and **removing or reshaping something reachable only through `./dist/*` is not a
breaking change** — the Release policy at the top of this README (pin exact tags,
additive minors, breaking changes only in a new major) protects the named entries, not
the wildcard. Import the named entries; never deep-import `dist/` paths. This is the
named contract behind the avoid-deep-imports posture the tizen client already follows in
prose — its `useMusicStore.ts` derives row shapes from the public result types "rather
than deep-imported from `@phlix/ui/dist/...`". Structurally restricting the wildcard
(e.g. to `./dist/*.css` plus font patterns) is deferred to the open packaging call in
[Install shapes in the field](#install-shapes-in-the-field).

---

## Quick start

`createPhlixApp(config)` returns a fully-wired Vue app (Pinia + Vue Router + theme bootstrap +
provides). Import the two stylesheets, then mount:

```ts
import { createPhlixApp } from '@phlix/ui';
import '@phlix/ui/style.css'; // design tokens + component styles (required)
import '@phlix/ui/fonts.css'; // self-hosted @font-face declarations (recommended)

createPhlixApp({
  app: 'server',                       // 'server' | 'hub'
  apiBase: 'https://phlix.example.com', // base URL for /api/v1 calls
}).mount('#app');
```

That single call mounts the whole experience under `/app` (route-path prefix,
configurable via `routerBase`): Browse with one rail per library, media detail, the player, auth,
settings, playlists, SyncPlay, music and more — every built-in page, the player
surface, and the command palette are lazy chunks that load only when first reached.
The full route table, the same-origin-vs-cross-origin transport note, and the
music-library redirect behavior live in [Hosting](#hosting) below.

> **CSS is not auto-injected.** Of the two `import '...css'` lines above, `style.css` is
> **required** — without it nothing is styled. `fonts.css` is **strongly recommended** — without it
> the type falls back to metric-matched system faces (no layout shift, but not the intended
> typography), which is survivable, so it is not load-bearing. See
> [CSS & font delivery](#css--font-delivery).

---

## Configuration — `PhlixAppConfig`

`createPhlixApp(config?: Partial<PhlixAppConfig>)` — every field is optional, though you will
almost always pass two: `app` and `apiBase`:

| Field | Type | Purpose |
| --- | --- | --- |
| `app` | `'server' \| 'hub'` | Which Phlix product is mounting the package. |
| `apiBase` | `string` | Base URL for all `/api/v1` calls. The app hands it down to the tree as a reactive `ComputedRef<string>` (`app.provide('apiBase', computed(...))`); components and stores resolve it through the exported `useApiBase()` accessor — it accepts EITHER provide shape (plain string or `ComputedRef`) — rather than `inject('apiBase')` cast to `string`. |
| `imageOrigin?` | `string` | Cross-origin host serving posters/artwork (a CDN/proxy). Warmed early via `usePreconnect`; falls back to the `apiBase` host when omitted. |
| `routerBase?` | `string` | Route-path prefix every built-in route, nav link and the login redirect carries (the history base itself stays `/`). Default `'/app'`; an explicit `''` means "mounted at the document root" (Browse at `/`) — `??`, not `||`, so `''` survives. |
| `home?` | `string` | Path the app treats as "home": where login/signup land, where the brand link points, and where a logged-in non-admin is bounced from an admin-only route. Defaults to `routerBase`; the hub sets it to its servers list so it never lands on the server-only Browse page. |
| `menu?` | `MenuItem[]` | Navigation entries rendered in the app shell. |
| `extraRoutes?` | `RouteRecordRaw[]` | Extra routes merged after the built-ins (e.g. spread `buildAdminRoutes()` here). |
| `features?` | `Record<string, boolean>` | Arbitrary feature-flag map. Recognized keys include `resumeSync` (cross-device continue-watching pull on login; default true on the server, false on the hub) and `screensaver` (an explicit `false` is the idle screensaver's host kill-switch for shared-kiosk deployments; absent means enabled-by-user-preference). |
| `commands?` | `Command[]` | App-injected ⌘K command-palette entries (registered alongside the built-ins). |
| `hubRelay?` | `HubRelayConfig` | Hub-relay pending-command consumer config: the host supplies the server id + a token provider (tokens expire hourly; re-read on every reconnect). When present, the app opens the hub's SyncPlay relay socket at boot so "Alexa, play X" can reach the player. |
| `defaultTheme?` | `ThemeName` | Initial theme for a first-time visitor. An open string alias: the three built-in ids (`nocturne`, `daylight`, `midnight`) and registered plugin themes both ride this seam (`BUILT_IN_THEME_IDS` / `isBuiltInThemeId` pin the built-in set). A stored user choice wins over this default; the one exception is the login-time server-wins adoption of the account's saved theme (see [Theming](#three-built-in-themes)). |
| `defaultTv?` | `boolean` | Initial TV mode for a first-time visitor (10-foot sizing + visible focus rings). A stored user toggle always wins; applied pre-mount like `defaultTheme`. |
| `branding?` | `BrandingConfig` | Per-app brand: `wordmark?`, `logoSrc?`, `logoAlt?`, `tagline?`. |
| `homeRows?` | `HomeRow[]` | Browse home-row shelves: `{ id, title, query? }` (query is a partial `LibraryQueryParams`, incl. `libraryId`). Rendered _in addition to_ the automatic per-library rails. |
| `messages?` | `PhlixMessagesConfig` | Deep-partial override of user-facing English strings (the config-time seam the six shipped locale bundles ride). |
| `locale?` | `PhlixErrorLocale` | Selects which of the seven complete error-code catalogs (`src/i18n/errors.ts`) renders. Omit (or pass an unknown tag) ⇒ English. Config-time like `messages` — no runtime locale switch. |
| `wsUrl?` | `string \| null` | Operator-pinned WebSocket endpoint for the SPA's sockets (`ws(s)://host[:port]`, NO path/query/userinfo; hub env `HUB_WS_URL`). A valid value overrides the legacy same-origin port derivations (`:8097` SyncPlay direct, `:8804` hub relay); null/absent/invalid ⇒ legacy behavior unchanged. |
| `wsPath?` | `string \| null` | Path companion to `wsUrl` (a single absolute path, e.g. `/syncplay`; hub env `HUB_WS_PATH`). Only refines a present `wsUrl`; the hub relay defaults its `/syncplay` prefix when omitted. |
| `enforceSecureSockets?` | `boolean` | The plaintext-socket guard. When `true`, a WebSocket dial whose FINAL URL is `ws://` throws a typed `InsecureSocketError` naming the TLS path instead of opening the socket — both dial sites: the `:8097` SyncPlay direct socket and the `:8804` hub relay. Omitted/`false` (the default) ⇒ LAN `ws://` dials ship byte-identical to legacy. Read at DIAL time from the live `window.__PHLIX__` mirror (a host seed wins over the config object, same precedence as `wsUrl`); refused dials never touch a live connection. See [Operator seam: refusing plaintext sockets](#operator-seam-refusing-plaintext-sockets). |
| `deviceHeaders?` | `Record<string, string>` | Extra headers sent on every API request — native-device identity (`X-Phlix-Device-ID` / `-Name` / `-Type`, `X-Phlix-Session-ID`). Registered once at boot via `setDefaultApiHeaders`; this is how the Windows/Tizen apps identify as devices. |
| `requireConnection?` | `boolean` | When true, any route visited with no resolved API base redirects to the Connect screen. Native desktop/TV clients set this (they ship with no baked-in server origin); web-hosted server/hub leave it false. |
| `onConnectionChange?` | `(url: string \| null) => void` | Called whenever the Connect screen persists (or clears, with `null`) the chosen API base — native shells mirror it into their own durable store. |
| `connectScan?` | `() => Promise<ConnectCandidate[]>` | Host-injected LAN server scan consumed by the Connect screen's "Scan" affordance. OMITTED ⇒ the affordance is hidden (a web-hosted app has nothing to scan). The row type `ConnectCandidate` is exported from the package root — `import type { ConnectCandidate } from '@phlix/ui'`. |
| `playerHlsConfig?` | `Partial<HlsConfig>` | Per-app hls.js overrides for the transcode player (e.g. a TV tuning `maxBufferLength` down to cap RAM). Merged OVER the built-in defaults; the auth `xhrSetup` is always preserved. |
| `tokenStore?` | `TokenStore` | Token custody seam: the store all session tokens flow through — `Authorization` headers, 401 refresh rotation, sign-in/out, the SyncPlay WS token, HLS segment auth. Register a host-owned store (e.g. the Windows client's DPAPI `SafeStorageTokenStore`) to keep credentials out of `localStorage`; omitting it keeps the localStorage default (`LocalStorageTokenStore`, bearer custody) — cookie-boot custody, mode resolution and the session-probe mechanics are in [Token custody](#token-custody) below. |
| `spatialNav?` | `SpatialNavOptions` | Optional spatial-navigation host: PRESENCE opts the app in — `createPhlixApp` enables `v-focusable` stamping (page-marked regions enter the focus registry; absent ⇒ the directive is fully inert and the DOM is byte-identical to plain web) and the shell mounts the `useSpatialNav` D-pad engine with these options (`enabled` re-read per key event, default TRUE for a present host; `keymap`, `onEdge`). Native TV/console shells pass `spatialNav: {}` and drive the registry instead of scraping the DOM; a web host omits the field. Config-time like `messages` — no runtime switching machinery. |

**MenuItem gating fields.** Beyond `label` / `icon` / `to` / `href` / `target` / `children` /
`libraryLinks`, a `menu?: MenuItem[]` entry may carry two fail-closed visibility gates — when the
requirement is not met the shell simply does not render the item (best-effort progressive
disclosure; the routes and the server API remain the real authorization boundary):

- `requiresAdmin?: boolean` — rendered only for an authenticated admin (`useAuthStore().isAdmin`);
  gates chrome like the "Admin" entry.
- `requiresLibraryType?: LibrarySummary['type'] | LibrarySummary['type'][]` — a single type, or ANY
  of the given types; rendered only once the viewer's library list has RESOLVED and contains at
  least one library whose `type` matches. Fail-closed: the item stays hidden while the list is
  still loading (or failed to load), so it never flashes, then disappears — the Books/Audiobooks/
  Photos/Music nav entries ride this gate.

**MenuItem nesting.** `children?: MenuItem[]` renders ONE level deep as a dropdown (the accessible
`Menu` primitive: arrows / Enter / Escape / outside-close included). The parent becomes the dropdown
trigger and its own `to`/`href` are not used; a child's own `children` are not rendered (one level
only). Children re-run through the same fail-closed gates above, and a group whose children are all
gated out renders nothing. This is the shape `adminMenu()` produces (an "Admin" group over the admin
pages); empty/absent `children` keeps the flat nav-link behavior.

```ts
import { createPhlixApp, buildAdminRoutes, adminMenu } from '@phlix/ui';

createPhlixApp({
  app: 'server',
  apiBase: '',
  branding: { wordmark: 'Phlix', tagline: 'Your cinema, after dark' },
  defaultTheme: 'nocturne',
  homeRows: [
    { id: 'continue', title: 'Continue Watching' },
    { id: 'recent', title: 'Recently Added', query: { sort: 'added', order: 'desc' } },
  ],
  commands: [
    { id: 'rescan', title: 'Rescan library', run: () => rescan() },
  ],
  extraRoutes: buildAdminRoutes('/app'),
  menu: adminMenu('/app'),
}).mount('#app');
```

### Token custody

The `tokenStore` seam, end to end:

1. **A host-owned store** — register one (e.g. the Windows client's DPAPI
   `SafeStorageTokenStore`) to keep credentials out of `localStorage`. It is set once at boot via
   `setDefaultTokenStore` and resolved per request, so the boot-time `auth.init()` and the
   import-constructed `api` singleton both flow through it. Omitting the field keeps the
   `LocalStorageTokenStore` default (bearer custody).
2. **Cookie-boot hosts** — register `CookieTokenStore` (HttpOnly-cookie custody: reads return
   null, writes are no-ops by design; exported from the package root alongside
   `LocalStorageTokenStore`) through the same seam.
3. **Mode resolution** — `resolveTokenStoreMode(store)` is the single parse point: `'cookie'`
   only when `store.mode === 'cookie'`, otherwise `'bearer'`.
4. **The three-valued session probe** — a cookie-custody boot consults `CookieSessionVerdict`:
   one `GET /api/v1/auth/me` answers `session` / `none` / `unreachable`, and the boot-time
   `auth.init()` hydrates through it.
5. **Probe reset** — `resetCookieSessionProbe()` clears that probe memo on both session
   transitions: mint/adopt (the auth store's `setTokens` seam, which login, signup and
   profile-switch all flow through) and logout (`ApiClient.logout`), so a boot after either asks
   the server again instead of trusting evidence that died with the old cookie.

### Config resolution

`createPhlixApp(config)` builds its effective config as a **shallow spread**:
`{ ...readConfig(), ...config }`, so precedence is **explicit argument > `window.__PHLIX__` > built-in
defaults**.

- **`window.__PHLIX__`** — a host page may set it (typed `PhlixAppConfig`) before the bundle runs, e.g.
  an inline `<script>window.__PHLIX__ = { app: 'hub', apiBase: '' }</script>`. Keys passed to
  `createPhlixApp()` override the same keys from it.
- **Defaults** apply only when `window.__PHLIX__` is absent: `app: 'server'`, `apiBase: ''`,
  `routerBase: '/app'`, `menu: []`, `extraRoutes: []`, `features: {}`, `deviceHeaders: {}`.
- **No deep merge, and no defaults under `__PHLIX__`.** When `window.__PHLIX__` is present it replaces
  the default object wholesale, so a field it omits is `undefined`, not the default above (the
  `routerBase` and `loginPath` reads still fall back to `'/app'`). Nested values such as `features` or
  `branding` are replaced, not merged, by an explicit argument.

### Operator seam: refusing plaintext sockets

`enforceSecureSockets: true` is the operator's lever against a plaintext WebSocket leaving the
device. Both dial sites check the FINAL URL before constructing
the socket — the `:8097` SyncPlay direct socket (`src/api/syncplay.ts`) and the `:8804` hub relay
(`src/api/hubRelay.ts`, which imports the shared guard rather than restating it). A `ws://` dial
under the guard throws the typed `InsecureSocketError` whose message names the offending URL and
the fix:

- **Keep the guard, move to TLS** — serve the page over `https:` (the same-origin derivation then
  dials `wss://`), or pin a TLS endpoint through the `wsUrl` seam above
  (`window.__PHLIX__ = { wsUrl: 'wss://sync.example.com:9097' }`).
- **Allow plaintext again** — omit the field or set `false`. That is the default: an `http://`
  LAN page keeps dialing `ws://` byte-identically to every previous bundle.

Mechanics: the flag binds like `wsUrl`/`wsPath` (a host-seeded `window.__PHLIX__` member wins over
the config object) and is read at DIAL time off the live mirror, so a
page-level seed set after module import still lands and the reconnect ladder's next dial sees the
current value. Fail-soft like the socketHint grammar: only a literal `true` arms the guard; a
non-`true` seed degrades to OFF. The guard refuses DIALS and never kills a live connection — a
mid-session flip takes effect on the next dial (a refused reconnect rung parks the ladder and
reports through the injectable logger rather than throwing unhandled out of a timer).

### What `createPhlixApp` controls

The factory owns, so the host does not wire them:

- the **Pinia** instance and the **Vue Router** (`createWebHistory()` with base `/`; routes carry the
  full `routerBase` prefix), plus the auth guard (unauthenticated visits go to login; admin-only
  routes bounce a non-admin to `home`) and the music-library redirect;
- the **provides**: `apiBase`, `mediaApiBase`, `mediaDirectBase`, `loginPath`, `phlixCommands`,
  `phlixConfig` and `auth`;
- the **pre-mount bootstraps**: device headers (`setDefaultApiHeaders`), token custody
  (`setDefaultTokenStore`), theme / density / accent / TV mode (`applyStoredThemeEarly`), the
  page-title suffix from `branding.wordmark`, and `window.__PHLIX_UI_VERSION__`;
- the optional **hub-relay** socket (opened at boot when `hubRelay` is set);
- the route table, its lazy chunks and the named 404 catch-all.

**Native-shell mount values.** The Tizen / Windows shells serve the bundle from their own origin and
have no baked-in server, so they typically pass `requireConnection: true` (the Connect screen
resolves the API base at runtime; `apiBase` is only the seed), `deviceHeaders` for device identity,
optionally `tokenStore`, `onConnectionChange` and `connectScan`, and `routerBase: ''` when the SPA
sits at the document root rather than under `/app`. The app is still mounted with `.mount('#app')`.

### Minimal host

A server-rendered or static host needs only three things:

1. **A mount element** — `<div id="app"></div>` in the page.
2. **A history-fallback rewrite** — router history is HTML5 (`createWebHistory`), so the host must
   serve the same HTML shell for `${routerBase}` and every `${routerBase}/*` deep link (default
   `/app` and `/app/*`), never a 404 — e.g. nginx `location /app { try_files $uri /app/index.html; }` (illustrative: it assumes your shell
   lives at `/app/index.html` — adjust the path to wherever your host serves its HTML shell).
   With `routerBase: ''` the fallback covers the whole site.
3. **Asset paths** — the page loads the built JS entry plus `style.css` (required) and `fonts.css`
   (recommended) from wherever the host serves `dist/`; keep those URLs outside the rewritten prefix
   (or exempt them) so the fallback never answers a script/stylesheet request with HTML.

```html
<div id="app"></div>
<script>window.__PHLIX__ = { app: 'server', apiBase: '' };</script>
<link rel="stylesheet" href="/assets/phlix/style.css" />
<link rel="stylesheet" href="/assets/phlix/fonts.css" />
<script type="module" src="/assets/phlix/main.js"></script> <!-- calls createPhlixApp().mount('#app') -->
```

### Hosting

**Route surface.** The built-in routes: Browse (`/app`), a per-library page
(`/app/library/:id`), media detail (`/app/media/:id`) and its season drill-down
(`/app/media/:id/season/:season`), player (`/app/player/:id`), login/signup/connect
(`/app/login`, `/app/signup`, `/app/connect`), settings (`/app/settings`), full-text search
(`/app/search`, which reads `?q=`), explore similar
(`/app/explore`), recommendations (`/app/recommendations`), watch history (`/app/history`), SyncPlay
(`/app/syncplay`), music (`/app/music`), parental controls (`/app/parental`), profiles
(`/app/profiles`), playlists (`/app/playlists` and `/app/playlists/:id` — the server entity behind
them is named *collection* end to end), and MCP tokens
(`/app/mcp-tokens`, mounted only when `app: 'hub'`) — twenty named routes for the hub, nineteen
for the server, plus a named 404 catch-all (twenty-one in total for the hub, twenty for the server).

> A host that still registers its own `search` route through `extraRoutes` (the server and hub
> web-UI bundles did before the shell owned the name) is unaffected: `extraRoutes` are appended
> after the built-ins and vue-router keeps the later record for a duplicated name, so the host's
> component still answers `/app/search`. Consumers that previously dropped their search nav item
> because the shell route table answered nothing (`phlix-windows-client`) can restore it — the
> route now exists on every host, media API base only, no host wiring required.

**Transport (same-origin vs cross-origin).** The Quick-start snippet points `apiBase` at an
origin *different from* the one serving the SPA. Three things follow:

- **CORS.** The browser will only let `/api/v1` calls through when the API host's CORS policy
  allows the page's exact origin — Phlix hosts never emit `Access-Control-Allow-Origin: *` (the
  server's `CorsManager` reflects an allow-listed origin with credentials; the hub's `CorsPolicy`
  grants nothing cross-origin until configured).
- **Token custody.** With the default store, auth rides the `Authorization: Bearer` token login
  mints into `localStorage`; custody is swappable via the `tokenStore` config seam, and a
  cookie-boot host registering `CookieTokenStore` keeps the session in HttpOnly cookies instead
  (no JS-held bearer token).
- **Same-origin deployment is the zero-config path.** Serving the SPA on the *same* origin as
  its API — `apiBase: ''`, as the composite example above does — is exactly how server and hub
  host this bundle under `/app` themselves; no preflight, nothing to allow-list.

**Browse is organized per library.** The Browse home renders a "Continue Watching" rail, any
configured `homeRows`, then **one rail per library** ("Movies", "TV", "Anime", …) read from
`GET /api/v1/libraries`. Each rail's "See all" opens that library's dedicated `/app/library/:id`
page (the full filterable grid). Set `libraryLinks: true` on a `MenuItem` to also surface one nav
link per library. A library whose `type` is `music` never renders that generic grid:
`createPhlixApp`'s router guard (`musicLibraryRedirect`, exported for tests) redirects
`/app/library/:id` → `/app/music` inside `beforeEach`, and falls through to the generic grid when
the type can't be resolved or the host's route table has no `music` route.

---

## Theming & user preferences

### Three built-in themes

The "Nocturne" system ships three themes, applied via a `data-theme` attribute on `<html>`:

| Theme | Scheme | Feel |
| --- | --- | --- |
| `nocturne` | dark | Default — deep-brown cinema dark with projector-amber accent. |
| `daylight` | light | Warm parchment light theme. |
| `midnight` | dark | Pure-black OLED variant (`--bg: #000`). |

### Live user controls

`usePreferencesStore` holds the user's appearance + playback preferences, persisted to
`localStorage` (`phlix.prefs`). `useTheme()` reflects them onto `<html>` reactively
(`data-theme`, `data-density`, `data-reduced-motion`, `data-tv`, and inline `--accent*` variables).
The table is the COMPLETE persisted field set — the `Preferences` contract, seeded by
`DEFAULT_PREFERENCES`. The `AppearanceSettings` panel (mounted by the built-in Settings page)
exposes most of it; where a field has a different writer — or none yet — the Notes column says so:

| Preference | Default | Notes |
| --- | --- | --- |
| `theme` | `'nocturne'` | one of the three above |
| `accent` | `null` | a hex string overrides projector-amber via `deriveAccentVars()` |
| `density` | `'comfortable'` | or `'compact'` (smaller controls) |
| `cardSize` | `200` | poster width in px (drives grid auto-fit) |
| `gridDensity` | `'comfy'` | `'cozy' \| 'comfy' \| 'dense'` |
| `viewMode` | `'grid'` | `ViewMode` — `'grid' \| 'list' \| 'backdrop' \| 'table'`; set by the `FilterBar` toggle, read by `LibraryPage` |
| `reducedMotion` | `'auto'` | `'auto' \| 'on' \| 'off'` (auto honors the OS setting) |
| `atmosphere` | `true` | film-grain/vignette + ambient player glow |
| `autoplay` | `true` | up-next auto-advance |
| `defaultVolume` / `defaultQuality` / `defaultSubtitleLang` | `1` / `'auto'` / — | player seeds |
| `defaultAudioLang` | `null` | player seed — preferred audio track language (BCP-47, e.g. `'es-ES'`) |
| `subtitlePreferenceSet` | `false` | latches an explicit caption choice ("Off" counts, via `CaptionsMenu`/Settings) so a server `default: true` track never silently overrides it |
| `captionStyle` | size `md`, white, no bg, drop-shadow | caption rendering |
| `tv` | `false` | 10-foot mode — `[data-tv]` sizing + visible focus ring, orthogonal to theme/density |
| `filterPresets` | `[]` | saved Browse filter presets |
| `showMarkerTimeline` | `true` | gates the player's chapter/ad marker strip; read by `Player.vue`, no surfaced control yet (store-level) |
| `crossfadeDuration` | `0` | seconds of music crossfade (`0` = off; the panel's Crossfade section) |
| `crossfadeFadeIn` / `crossfadeFadeOut` | `0.5` / `0.5` | crossfade curve fractions (0–1) |
| `gaplessEnabled` | `true` | gapless album playback |
| `preferredAudioQuality` | `'high'` | audio tier — `'low' \| 'medium' \| 'high' \| 'lossless'` |
| `subtitleOffsetSeconds` | `0` | subtitle render delay in seconds, positive = captions paint later (steppers set it; readers clamp ±10 s) |
| `audioOffsetSeconds` | `0` | audio-track delay in seconds (the captions overlay takes the paired compensation delta from this carrier) |
| `loudnessNormalization` | `false` | opt-in client DynamicsCompressorNode leveler (stopgap — server-side loudnorm is an operator global, no per-request wire field yet) |

To prevent a flash of the wrong theme, `createPhlixApp` calls `applyStoredThemeEarly()` synchronously
before mount. If you mount `PhlixApp.vue` yourself, call it first.

**Which theme wins.** Before login the device's stored choice always wins over `defaultTheme` (which
only seeds a first-time visitor). Once per login, `useThemeSyncStore` reads
`GET /api/v1/users/me/settings`; a server theme that is known here (built-in or in the catalog) and
differs from the local one silently replaces it (server-wins, so a choice made on another device follows
the account). Any failure on that path degrades to local-only, and later picks are saved back to the
server (debounced).

```ts
import { usePreferencesStore } from '@phlix/ui';

const prefs = usePreferencesStore();
prefs.theme = 'daylight';
prefs.accent = '#7c5cff'; // live re-themes via deriveAccentVars()
prefs.reset();            // back to DEFAULT_PREFERENCES
```

---

## Stores & composables

Sixteen store modules carry app state; **thirteen are exported from the package root** (table
below). The three exceptions are deliberate internals, absent from `src/index.ts` and `src/player.ts`
so their shape can evolve without breaking a published export: **`useSyncPlayStore`** (the watch-party
group state behind the `/app/syncplay` route + `<SyncPlayControls>` (a root export — see
Components below); consumers drive it through those
surfaces, never directly), **`usePlayerUiStore`** (transient player chrome state owned by the
bundled player components) and **`useThemeSyncStore`** (keeps the account's server-side theme in step
with the device; driven by `useTheme()`, never directly).
Import the composables directly; they expect to run inside an app created by `createPhlixApp` (which
provides `apiBase`).

| Store | Responsibility | Key methods |
| --- | --- | --- |
| `usePreferencesStore` | Appearance + playback prefs (persisted) | `saveFilterPreset`, `removeFilterPreset`, `reset`, `snapshot` |
| `useMediaStore` | Library browsing — query-keyed cache (60 s TTL), dedupe, debounced search, URL sync | `fetchMedia`, `scheduleFetch`, `loadMore`, `prefetch`, `toQuery`, `applyQuery`, `setSearch`, `setGenres`, `setSort` |
| `usePlayerStore` | Singleton playback shared across routes (so the mini-player survives navigation), resume map, queue, Media Session | `setCurrent`, `updateProgress`, `play`/`pause`, `next`, `setQueue`, `showMiniPlayer`, `resumePositionFor`, `bindMediaSession` |
| `useCommandStore` | ⌘K registry + palette state, persisted recents | `register` (→ disposer), `togglePalette`, `runId` |
| `useAuthStore` | Auth state over `ApiClient` + the TokenStore seam (localStorage by default) | `login`, `signup`, `fetchUser`, `logout` |
| `useToastStore` | Transient notifications (rendered by `<ToastHost>`) | `success`, `error`, `warning`, `info`, `dismiss` |
| `useUserItemDataStore` | Per-item favorite/watched/like flags, cached by media id and re-scoped per active profile | `isFavorite`, `isWatched`, `likeLevel`, `hydrate`, `toggleFavorite`, `toggleWatched`, `setLike`, `reset` |
| `useProfileStore` | self-service profiles — the single source of truth for "which profile this session acts as", with the real re-minting switch handshake | `load`, `switchTo`, `createProfile`, `rename`, `removeProfile`, `hasMultipleProfiles`, `activeProfile`, `retry` |
| `useLibrariesStore` | Tiny shared cache of the viewer's libraries (dedupes the many components that need the list) | `load`, `byId`, `items`, `error`, `errorCode` |
| `useServerStore` | The persisted "current server" selection (id/name/url) for hub-style multi-server clients | `setCurrent`, `clear`, `hasCurrent`, `currentServerId`, `currentServerName`, `currentServerUrl` |
| `useConnectionStore` | The API base a native client (no baked-in origin) points at, chosen on the Connect screen, + the origin whose Bearer handoff the user confirmed | `configure`, `setApiBase`, `confirmOrigin`, `isNewOrigin`, `isConnected`, `clear` |
| `useSettingsPrefsStore` | Persisted settings-screen UI state (the "advanced mode" toggle), independent of server-backed prefs | `advancedMode`, `toggleAdvancedMode` |
| `useThemesStore` | The theme list (built-in + plugin-provided) and the per-theme CSS custom-property payloads | `load`, `byId`, `styleFor`, `pluginThemes` |

### Standalone composables

| Composable | Purpose |
| --- | --- |
| `useTheme()` | Reflect prefs onto `<html>` live (call once near the root). |
| `applyStoredThemeEarly(defaultTheme?, defaultTv?)` | Synchronous pre-mount theme bootstrap (no-flash). Both args optional, and each applies only to a first-time visitor with no stored preferences — a stored choice always wins (`defaultTheme` seeds the theme, `defaultTv` seeds TV mode). Exported for hosts that mount `PhlixApp.vue` themselves; `createPhlixApp` calls it at boot passing both. |
| `useMessages()` | Returns `{ t }` — `t('group.key', params?)` resolves the i18n catalog + overrides. |
| `usePreconnect(input, opts?)` | Inject `<link rel=preconnect/dns-prefetch>` for a cross-origin asset host. SSR-safe, self-cleaning. |
| `usePrefetch()` | `{ prefetch(to) }` — warm a lazy route's chunk on hover/focus without navigating. |
| `useCommandPaletteHotkey()` | Owns the global ⌘K/Ctrl-K listener (lives outside the lazy palette chunk). |
| `useOnline()` | Reactive, SSR-safe `navigator.onLine`. |
| `bindMediaStoreToRouter(router, apiBase)` | Two-way sync of `useMediaStore` filters ↔ URL query (returns teardown). |
| `useFocusTrap(container, active, opts?)` | Focus-trap + scroll-lock + Escape for overlays (powers `Modal`/`Sheet`). |
| `deriveAccentVars(hex)` | Pure: a hex → the full `--accent*` custom-property ramp. |

### Pluralization (`src/utils/plural.ts`)

Every plural noun in the SPA goes through one `Intl.PluralRules`-backed helper. Do
not write `n === 1 ? 'album' : 'albums'`: `n === 1` is not the singular test in
most languages (Russian uses `one` for 21 and 101, and `few` for 2–4), so a
hardcoded comparison bakes English into the call site and no consumer override
can fix it.

| Export | Purpose |
| --- | --- |
| `plural(count, forms, opts?)` | Core. `forms` is `{ one?, two?, few?, many?, zero?, other }`; an unsupplied category degrades to `other`. |
| `pluralize(count, one, other, opts?)` | Two-form English shortcut. `other` is required — `entry`/`entries` and `person`/`people` are not suffix rules. |
| `pluralCount(count, one, other, opts?)` | `` `${count} ${form}` ``. Pass `formatNumber: true` for digit grouping. |
| `selectPluralTemplate(tpl, count, opts?)` | Resolves the catalog's pipe form, `'{count} member \| {count} members'`. Used by `createTranslator`. |
| `pluralCategory(count, opts?)` | The raw LDML category. |

Message-catalog plurals are authored in the pipe form and **must** be
translated with a `count` param — `t('syncplay.members', { count: n })`. The parts
map onto the *locale's own* plural categories, so a Russian override may supply
four parts and have each land on the right rule.

Both rules are enforced at lint time by the local plugin in `eslint-rules/`:

- **`plural/no-hand-rolled-plural`** — reports hand-rolled pluralization
  *semantically*, from the AST, not by matching source text. It flags any
  conditional that compares a quantity against `1` to pick between strings
  (whatever the operator or spelling, in `<script>` **and** in the Vue template),
  a quantity-driven conditional whose branches differ by a plural ending, an
  interpolated count followed by a hard-coded plural noun, and the `photo(s)`
  dodge. It also flags a conditional that compares a quantity against `1` to
  choose between two `t()` keys (e.g. `count === 1 ? t('x.one') : t('x.other')`),
  which the string checks cannot see because `isStringish()` stops at
  `CallExpression`. That check is deliberately narrow — both branches must be bare
  `t()` calls — because accepting arbitrary call branches produced six measured
  false positives. Two sites in the repo compare to `1` without being plurals
  (`ui/Skeleton.vue`, `BookDetailPage.vue`); both carry an `eslint-disable` with a
  reason, which is the intended way to record a non-plural cardinality test.
- **`plural/plural-message-needs-count`** — reports a `t()` call on a pipe-form
  message that passes no `count`. The key list is parsed out of
  `src/i18n/messages.ts` at lint time, so adding a plural message automatically
  extends the check.

A **third** local law guards a security property, not grammar:
**`phlix-href/no-raw-wire-href`** (error-level, `eslint.config.js`) — no wire-supplied value may reach
an `:href`/`window.open` sink without passing `safeHref()` (`src/utils/safeHref.ts`; rationale in the
rule + `src/index.ts` barrel note). The plural rules above are exactly the sibling lint this law
mirrors: mechanical enforcement, zero review burden.

A **fourth** local law guards shipped copy: **`phlix-copy/no-hardcoded-copy`** (error-level,
`eslint.config.js`) — once a surface is swept into the i18n catalog, its `<template>` may not
reintroduce a user-facing English literal the catalog already owns. It walks the Vue template AST
(which ESLint core does not traverse) and reports static `title` / `placeholder` / `aria-label`
attribute values and plain text nodes that byte-equal a `DEFAULT_MESSAGES` value; single-word
literals are exempt (they are overwhelmingly class names), and the rule is scoped by the flat
config's swept-surface `files:` roster, so unswept surfaces stay untouched until their own sweep
adds them.

### Locale bundles (`src/i18n/locales/`)

The package ships **complete** translations of the whole English catalog for six
locales: `es`, `fr`, `de`, `it`, `pt_BR`, `ja`. Each is a `satisfies PhlixMessages`
object (same 48 groups, same key set), so the compiler rejects any missing or extra
key against `DEFAULT_MESSAGES`. They ride the existing config-time seam unchanged —
a bundle is just a full `PhlixMessages` passed as `PhlixAppConfig.messages`. The
bundles live behind a loader seam: none of the six catalogs
sit in the static entry graph; `loadLocaleMessages(tag)` pulls exactly one chunk
and memoises it:

```ts
import { createPhlixApp, loadLocaleMessages } from '@phlix/ui';

const messages = await loadLocaleMessages('ja');
createPhlixApp({ /* … */ messages });                        // one locale
createPhlixApp({ /* … */ messages: await loadLocaleMessages(locale) }); // dynamic
```

| Export | Purpose |
| --- | --- |
| `loadLocaleMessages(code)` | Load one catalog by tag; memoised promise, identical repeats share one bundle; unknown tag throws `RangeError` synchronously. |
| `LOCALE_LOADERS` | `Record<PhlixLocaleCode, LocaleLoader>` tag→loader registry (each loader is its own dynamic chunk). |
| `LOCALE_CODES` | `readonly PhlixLocaleCode[]` — the tags the package ships. |
| `isPhlixLocaleCode(tag)` | Runtime narrowing for a locale tag string. |
| `LocaleLoader` | `() => Promise<PhlixMessages>` — the loader signature. |
| `PhlixLocaleCode` | `'es' \| 'fr' \| 'de' \| 'it' \| 'pt_BR' \| 'ja'`. |

**Plural-segment rules.** The catalog authors plurals in the pipe form; the
resolver (`Intl.PluralRules`, see `src/utils/plural.ts`) maps pipe segments onto
the target locale's *own* CLDR cardinal categories. So a translation must carry
exactly one segment per category the language uses:

| Locale | CLDR cardinal categories | Segments for an English `{one} \| {other}` value |
| --- | --- | --- |
| `es` / `de` / `it` / `pt_BR` | one, other | **2** — `{one} \| {other}` |
| `fr` | one (covers 0 and 1), other | **2** |
| `ja` | other only (no pluralization) | **1** — collapse, e.g. `{count} 個`; Japanese uses no `|` |

Every `{placeholder}` (`{count}`, `{name}`, …) is preserved verbatim — braces and
names intact, positioned naturally. `src/i18n/locales.test.ts` asserts key-set
identity, placeholder parity, segment counts, and English-leak absence for each
bundle. No key is exempt: every shipped entry follows the law, `player.subtitleDownloads`
included (its English catalog value carries the two-segment `{count} download | {count}
downloads` form, mirrored by the inflected locales, with `ja` collapsing to one segment).

**Adding a 7th locale.**

1. Create `src/i18n/locales/xx.ts` mirroring `messages.ts`' group/key order,
   typed `satisfies PhlixMessages` (the compiler lists every key you still owe).
2. Author plurals with the segment count from the table above for the language's
   CLDR cardinal categories; keep every `{placeholder}` verbatim.
3. Add its tag to the `PhlixLocaleCode` union and a `LOCALE_LOADERS`
   entry in `src/i18n/locales/index.ts` — each loader is a dynamic
   `import()` of the new module. The root barrel (`src/index.ts`) needs
   no per-locale export: it re-exports only the loader seam.
4. Add one row to `LOCALES` in `src/i18n/locales.test.ts`; if the language is
   Latin-script, add its diacriticals class to `LATIN_SPECS`, and set any
   brand/cognate values that legitimately equal English in `UNTRANSLATED_OK`.
5. `npm run lint && npm run typecheck && npx vitest run src/i18n`.

**Spelling standard.** English strings in this package — catalog values, keys, code
comments, and docs — follow **US spelling**, the dominant voice of this catalog and of
the `@phlix/contracts` wording it mirrors; the pattern of mixed -ogue/-og and -our/-or
endings is retired by forward-fix (comments and values only — no shipped value text
changed). Exactly one dated-hold exception is allowed by
policy: the key id `settings.themeCatalogueUnavailable`, whose British spelling sits in
the identifier (the camelCase id is not word-bounded prose) while its value is already
US; renaming it is breaking for consumer overrides and bundle pins, so per the release
policy above it ships with the next MAJOR, annotated at its definition in
`src/i18n/messages.ts`. `src/i18n/spelling-standard.test.ts` pins the standard on both
files — non-English locale prose is exempt (a French -ogue form in `fr.ts` is
correct French, not contamination).

### Error catalog (`src/i18n/errors.ts`) — deliberately NOT in `DEFAULT_MESSAGES`

The wire carries stable error codes (the registry lives in `@phlix/contracts`
— `ERROR_CODES`, 205 codes at the current `#v0.5.9` pin: 129 dotted names plus 76 flat).
A code's domain is its dotted path up to the final segment (the 129 dotted names collapse into
37 distinct domains); clients localize
code→message and the server's English `error` text is debug fallback only. This
file is that localization layer: one flat `Record<ErrorCode, string>` per locale
(`en` + the six locale tags) — the seven catalogs live as leaf modules under
`src/i18n/locales/error-catalogs/`, the English one imported
eagerly and the six translated ones riding a loader seam — plus `ERROR_TITLES`
(the three Browse EmptyState codes that render as a headline + body) and
`GENERIC_ERROR_MESSAGE` (the nothing-matched label).

It is a **separate map**, not `errors.*` keys folded into `DEFAULT_MESSAGES`,
for two reasons: (1) every locale bundle is `satisfies PhlixMessages` with exact
1132-key identity and downstream clients (tizen, windows) have pinned bundle↔installed
equality on every ui tag since the `v0.99.5` era (now `v1.1.2`-era) — the catalog's
205 error strings per locale (129 dotted registry entries plus 76 flat generic-message
entries; 1,435 across the seven error catalogs) would churn every equality pin
for data that is registry-adjacent, not UI chrome; (2) the catalog's key set is
DERIVED from contracts (`Record<ErrorCode, string>` makes adding/removing a
registered code a compile error), so it versions with the contracts pin, not
with the message catalog.

```ts
import { errorCodeMessage, errorCodeTitle } from '@phlix/ui';

// registry code → locale sentence → en → caller fallback → generic. Never throws:
// unknown/empty/non-string codes degrade, they do not crash.
errorCodeMessage('auth.required');                          // en catalog hit
errorCodeMessage('unauthorized', 'es', serverText);         // es hit once primed (below); serverText ignored
errorCodeMessage('some.future.code', 'fr', serverText);     // unregistered → serverText
errorCodeMessage(null, 'ja');                               // → GENERIC_ERROR_MESSAGE.ja
```

**Error-catalog loader seam** (the error-copy twin of
`loadLocaleMessages`): the six translated catalogs are not in the static entry
graph — each `ERROR_CATALOG_LOADERS` entry is a dynamic `import()` Vite cuts
into its own chunk. Until a locale is primed, its `ERROR_MESSAGES` view and
`errorCodeMessage(code, tag)` synchronously resolve **English** (the eager
degradation floor); titles and the generic label stay locale-complete. Prime
alongside the message bundle at boot:

```ts
import { createPhlixApp, loadLocaleMessages, loadErrorCatalog } from '@phlix/ui';

const [messages] = await Promise.all([loadLocaleMessages('ja'), loadErrorCatalog('ja')]);
createPhlixApp({ /* … */ locale: 'ja', messages });
```

| Export | Purpose |
| --- | --- |
| `loadErrorCatalog(code)` | Prime one error catalog by tag; `'en'` resolves synchronously (eager floor); memoised promise, identical repeats share one catalog; unknown tag throws `RangeError` synchronously; failures evict so a dropped chunk stays retryable. |
| `ERROR_CATALOG_LOADERS` | `Record<PhlixLocaleCode, ErrorCatalogLoader>` tag→loader registry (each loader is its own dynamic chunk). |
| `ERROR_CATALOG_CODES` | `readonly PhlixErrorLocale[]` — all seven tags, English first. |
| `isErrorCatalogLoaded(tag)` | Has the tag's catalog been primed? (`'en'` is always true.) |
| `isPhlixErrorLocaleCode(tag)` | Runtime membership for all seven error-locale tags (own keys only). |
| `ErrorCatalogLoader` | `() => Promise<PhlixErrorCatalog>` — the loader signature. |

The active locale arrives config-time, like `messages`: `PhlixAppConfig.locale?:
PhlixErrorLocale`. Wired consumers today: `LoginForm` (banner + toast resolve
`errorCode` through the catalog with the server text as last-resort fallback),
`browseErrors.libraryLoadErrorInfo` (code→title+catalog description), and
`PlayerPage` via `playbackBlockingMessage` (reads `body.code ?? legacy
error-text match` so it works both against servers that emit structured
error codes and older ones that do not — the legacy pseudo-code match stays
as the fallback path).

`src/i18n/errors.test.ts` mirrors the locale-bundle law suite: registry parity
vs `ERROR_CODES` per locale, no `{token}`/no `|` (error sentences are static
advice), zero English leakage with an EMPTY bidirectional allow-list, ja CJK
everywhere, the same aggregate diacriticals floors, and the full accessor
degradation matrix (known/unknown/blank/non-string codes × locale/invalid-locale
× fallback/blank-fallback).

---

## Performance patterns

### Page Visibility API for Polling

Polling timers (e.g. for live scan status) should pause when the tab is hidden to avoid unnecessary server load and battery drain. Use the Page Visibility API (`document.visibilityState` / `visibilitychange` event):

```ts
function handleVisibilityChange(): void {
  if (document.hidden) {
    pauseAllPolling();
  } else {
    resumeAllPolling();
  }
}

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilityChange);
});

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange);
});
```

See `LibrariesPage.vue` (scan status polling), `LogsPage.vue` (auto-refresh), `DashboardPage.vue` (now-playing refresh), and `MetricsPage.vue` (snapshot/connections/history polling) for examples.

### Scroll Handler Throttling

Scroll events can fire hundreds of times per second. Use timestamp-based throttling rather than `requestAnimationFrame` alone, because Firefox aggressively throttles rAF during scrolling, which causes visual "freezing":

```ts
let lastScrollMeasureTime = 0;
const SCROLL_MEASURE_THROTTLE_MS = 16; // ~60fps

function throttledMeasure(): void {
  const now = performance.now();
  if (now - lastScrollMeasureTime < SCROLL_MEASURE_THROTTLE_MS) return;
  lastScrollMeasureTime = now;
  measure();
}

window.addEventListener('scroll', throttledMeasure, { passive: true });
```

For rAF-coalesced measurements (`MediaGrid.vue` coalesces its ResizeObserver- and sentinel-driven
remeasures onto the paint cycle this way; its scroll handler never measures — geometry is cached
between remeasures):

```ts
let frame = 0;
function scheduleMeasure(): void {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    measure();
  });
}
```

The two patterns are complementary: timestamp throttling limits how often the measurement runs, while rAF coalescing ensures layout recalculations sync with the browser's paint cycle.

### Stale-While-Revalidate Item Cache

The media-detail and player pages share a module-level singleton item cache (`useMediaItemCache`, 60 s TTL). Navigating `browse → detail → player → back` reuses the fetched item and renders instantly; a stale entry refreshes in the background, and a failed refresh still serves the stale copy. Keep such a cache in its **own module** — a `const` declared at the top of `<script setup>` is recompiled into `setup()` and recreated on every mount, so it would cache nothing across navigations.

### Debounced Preference Persistence

Deep-watched preference writes to `localStorage` are debounced on a 250 ms trailing edge, so rapid slider/toggle changes don't thrash storage; a `pagehide` listener flushes immediately so no write is lost on tab close. `usePreferencesStore` clears both on `onScopeDispose`, so a disposed store can never write again (this is what keeps a suite that swaps its Pinia between tests isolated).

---

## Component catalog

Everything below is a named export from the package root (`import { Button } from '@phlix/ui'`) — with
one exception, flagged where it appears: the Player surface ships on the secondary entry
`@phlix/ui/player` (`import { Player } from '@phlix/ui/player'`), never from the root.

### Primitives (`src/components/ui/`)

`Button` · `IconButton` · `Badge` · `Slider` · `Switch` · `Chip` · `Select` · `Combobox` · `Modal` ·
`Sheet` · `Tooltip` · `ToastHost` · `Skeleton` · `Spinner` · `EmptyState` · `Tabs` · `Kbd` ·
`Reveal` · `PageTransition` · `ConfirmDialog` · `Menu` · `HelpPopover` · `HelpText` ·
`PageHint` — all token-driven, theme-aware, keyboard-accessible. Plus `Icon`
(Lucide via `unplugin-icons`; type-checked `IconName`, with every registered name in
`src/components/icon-registry.ts` — the single source of truth `Icon.test.ts` iterates) and
`AppBackdrop` (the atmosphere layer). `Card` and `Input` also live in that directory and reach the
root as well — accidentally, via `export * from './components/ui'`; the owner call **ratifies
that surface public with a `@deprecated` posture** rather than breaking the
v1 promise: both keep shipping with their signatures until a new MAJOR drops the root re-export
(the release-policy note above is the mechanism, `AdminTranscodingApi.setPreferredAccelerator` the
precedent). In-repo pages import the `.vue` files directly and are unaffected. `BulkActionBar`
lives in that directory too and is genuinely internal — it is **not** a root export.

**`Menu` keyboard contract — the Tab trap-owner choice.**
Tab means two different things depending on where the panel sits, and the split is
deliberate: at `layerFocusDepth() === 1` (page context) Tab **leaves** — the panel closes
without refocusing the trigger and focus proceeds in document order. Under
an outer trap (`depth > 1`, e.g. a Menu inside a Modal) Tab is a **permanent cage**: every
press is swallowed and cycles the enabled rows; the panel never closes on Tab and focus
never leaves it. The cage is deliberate — the panel is teleported outside the host
trap's subtree, so a bare Tab would strand focus in a detached node — and **Escape is the
only exit** from a nested panel: it closes the panel alone and refocuses its trigger,
leaving the outer trap intact. Both arms are pinned in `src/components/ui/Menu.test.ts`
(single-press legs plus the repeated-Tab cage leg).

### Components (`src/components/`, `src/app/`)

`ThumbRating` (like/dislike — the widget the built-in pages use) · `RatingBadge` (0–10 star display)
· `UserRatingPicker` (star submission, posts to `POST /api/v1/media/{id}/ratings`) — the rating
trio · `ProfileImageSettings` (avatar upload/delete) · `SourcePriorityEditor` (metadata-source
ordering; consumed by the admin Libraries page) · `MetadataMatchModal` (the ⋯-menu "Edit metadata"
host — a lazy `defineAsyncComponent` factory, like `SearchPage`) · `AppLayout` (`src/app/AppLayout.vue`,
the header/nav/content shell with hide-on-scroll header) · `SyncPlayControls`
(`src/components/syncplay/`, the watch-party transport: required props `position` / `duration` /
`isPlaying`, optional `isBuffering` / `apiBase`; emits `seek` / `play` / `pause` only after the
group command resolves; renders only while the local user is in a group).

### Media surfaces

`MediaCard` · `MediaGrid` (virtualized) · `MediaRow` · `MediaHomeRow` · `MediaDetail` · `FilterBar`.
`MediaGrid` also takes a `#card` slot plus `columns` / `rowHeight` props (they drive both the inline
`grid-template-columns` and the windowing math), so a host can swap in a per-`viewMode` renderer —
`src/components/MediaListRow.vue` for `'list'`, `src/components/MediaBackdropRow.vue` (a wide
hero strip per item) for `'backdrop'` and `src/components/MediaTableRow.vue` (ARIA `role="row"`
cells under a header row, via `MediaGrid`'s `gridRole` prop) for `'table'`. Those renderers are internals of
`src/pages/LibraryPage.vue` and are deliberately **not** re-exported.

### Music surfaces

`MusicArtistsPage` · `MusicArtistPage` · `MusicAlbumPage` · `MusicTracksPage` · `MusicPlayerPage` are
exported page components — lazy `defineAsyncComponent` factories — mount them
yourself under `/app/music/*` via `extraRoutes` (that is what
`phlix-server/web-ui` does). The drill-down page behind the **built-in `/app/music` route**
(`MusicLibraryPage`: artists → albums → tracks) is a lazy chunk mounted by `createPhlixApp` and, like
the other built-in route pages, is **not** re-exported. It is also where a `type: 'music'` library is
redirected from `/app/library/:id`.

**Every music listing is offset-paged, and paging is the only way to see the whole library.** The
endpoints serve bounded pages — `?limit=` is clamped server-side to **`MUSIC_PAGE_SIZE`** (100,
exported so a consumer can size its own pager identically) — and return the *true* row `total`. So each
listing renders one page plus a `MusicPager`, and its count line ("2,197 artists") comes from `total`,
never from the rows on screen. Asking for a bigger `limit` is not the lever: an album list row embeds
its tracks and the server mints one signed stream URL per embedded track, so `offset` is the cheap
axis.

`ApiClient.listArtists()` / `listAlbums()` / `listTracks()` take `{ limit, offset }` (`listAlbums` also
takes `{ artist }`) and return the page envelopes `MusicArtistsResult` / `MusicAlbumsResult` /
`MusicTracksResult` — the rows plus the `total` and the `limit`/`offset` the server actually *applied*,
plus an `artist` echo of the applied filter on albums. Those three envelopes, the `MusicPageParams`
argument type **and the row types inside them** — `MusicArtist` / `MusicAlbum` / `MusicTrack` — are all
exported from the package root, at parity with the book and audiobook families; import a row by
name rather than reaching for `MusicAlbumsResult['albums'][number]`. The artist drill-down
filters **server-side** (`?artist=`, exact/case-insensitive/trimmed); do not filter an album page in the
browser, because `/albums` is ordered globally by artist then title, so page 1 spans only a handful of
artists. `getAlbum(title, artist?)` takes the artist for the same reason — album titles are shared
between artists, so title alone resolves to the server's first match. An album row's embedded `tracks`
may be a prefix: check that row's own `tracksTruncated` flag and fetch `getAlbum()` for the whole list.
This is a signature change from the pre-paging helpers (which returned bare arrays) — see
[`CHANGELOG.md`](./CHANGELOG.md).

`src/components/MusicPager.vue` is the shared pager for all of those listings. Props: `offset` /
`limit` / `total` (required), plus `label` (names the `<nav>` landmark — "Artists pagination"),
`controls` (the `id` of the grid its page-jump `<select>` drives, for `aria-controls`) and `disabled`
(set while a page is in flight). It emits a single `go(offset)` and owns no offset itself. It renders
first / prev / a `Page N of M · Showing A–B of TOTAL` live readout / a page-jump `<select>` / next /
last, hides itself entirely when there is only one page, and drops the jump `<select>` above 1,000
pages rather than mint that many `<option>` nodes from a server-supplied `total`. Like the `MediaGrid`
view-mode renderers it is an internal of these pages and deliberately **not** re-exported.

### Player surface (`@phlix/ui/player`)

These are **not** root exports: the whole surface ships on the secondary entry
`@phlix/ui/player` — `import { Player, MiniPlayer, Scrubber } from '@phlix/ui/player'`. The root barrel
deliberately keeps them out so the main bundle stays lean, and the entry's CSS publishes as
`@phlix/ui/player.css` — a strict subset of `@phlix/ui/style.css`; load one, not both.

> **⚠ Dual-entry state duplication.** The player build lists `@phlix/ui` as external, but that
> specifier never matches its own imports, so every shared module (`ApiClient`, `usePlayerStore`, …)
> is **inlined a second time** into `dist/player.js` (~436 KiB vs the ~434 KiB main entry —
> measured from the committed `dist/` at the release era; the mechanism is documented by the
> DUAL-ENTRY caveat in `vite.player.config.ts`). Composing pages from root building blocks while mounting
> `Player` from `@phlix/ui/player` therefore yields **two singleton store/ApiClient instances with
> silently divergent playback state**. Until that is fixed or the entry retired, pick ONE entry per
> app instance.

`Player` · `MiniPlayer` · `Scrubber` · `VolumeControl` · `SpeedMenu` · `QualityMenu` ·
`CaptionsMenu` · `CaptionOverlay` · `SubtitleSearch` · `AmbientCanvas` · `ResumePrompt` · `UpNext` ·
`TranscodeNotice` · `TranscodePreparing` · `SkipButton` · `ShortcutsHelp`, plus the pure helpers that
ship on the same entry (`playback.ts`, `captions.ts`, `ambient.ts`, `shortcuts.ts`, `format-time.ts`,
`transcode.ts`, `hls-playback.ts`, and the `useHlsTranscode` / `usePlayerStore` seams). Direct play vs.
server transcode is decided in
`playback.ts`. Of `playback.ts`, the entry re-exports only `needsTranscode`, `extensionOf`,
`isFatalMediaError`, `ringDashoffset` (+ the `DIRECT_PLAY_EXTENSIONS`/`TRANSCODE_EXTENSIONS`/
`UPNEXT_*` constants): the codec pipeline — `videoCodecFromStreams()`, `videoCodecPolicy()`,
`needsTranscodeWithCapabilities()`, `containerMimeForExtension()` — is **internal to
`playback.ts`**, not importable from `@phlix/ui/player`.

### Forms & long-tail pages

`LoginForm` · `SignupForm`, plus the consumer pages
`LibraryScanPage` · `MyServersPage` · `ServerDetailPage` · `FederationPage` · `FederationSharesPage` ·
`ManageSharesPage` · `SharedWithMePage` · `RequestsPage` · `InviteLinksPage` · `AcceptInvitePage` ·
`SecuritySettingsPage` · `DeviceSessionsPage`, the photo family `PhotoAlbumsPage` · `PhotoAlbumPage` · `PhotoViewPage` ·
`PhotoSlideshowPage`, the book family `BooksPage` · `BookDetailPage` · `BookReaderPage`, the audiobook
family `AudiobooksPage` · `AudiobookDetailPage` · `AudiobookPlayerPage`, and `SearchPage`. The `Music*` pages are listed under
Music surfaces above.

> **All 28 page exports are lazy `defineAsyncComponent` factories, not static
> re-exports.** Every named export keeps the same import
> site and stays a valid route component for `extraRoutes`, but each page's real module now
> loads as its own chunk on first render instead of merging the entire page graph into
> every host's eager entry. *Type-level surface:* the barrel's value type for each name is
> Vue's async-component wrapper (as it already was for `SearchPage`), not the
> concrete SFC instance type — import the SFC from its source path if you need the exact
> prop types. A `@phlix/ui/pages` subpath entry was **declined**: a second static bundle
> duplicates the shared stores/ApiClient module identities, the dual-entry caveat
> under an owner gate (see `src/test/dist-build-gate.test.ts`).

> `AuditLogsPage` is intentionally **not** re-exported: it ships as a lazy admin chunk through
> `hubAdminPages` / `buildHubAdminRoutes()` — a static root re-export
> would merge it back into the main bundle (Rollup `INEFFECTIVE_DYNAMIC_IMPORT`) and defeat the
> code-split.

> **`DeviceSessionsPage`** (root export, v0.99.27) lists and revokes the signed-in account's login
> sessions. It is also mounted as the **Sessions** tab of the built-in Settings page
> (`/app/settings`: Appearance · Playback · Security · Sessions). Unlike the Security tab (which
> resolves its base via `useMediaApiBase()`), it uses `useApiBase()` and talks to the **host-scoped**
> `/api/v1/auth/sessions` — the host's own login surface (the server serves it, the hub serves its
> twin) — never proxied to a paired server, since that would manage the wrong account's logins.

> The built-in **route** pages (the ones `createPhlixApp` mounts under `/app` — Browse, media detail,
> season, library, player, login, signup, connect, settings, explore, recommendations, history,
> SyncPlay, music, parental, profiles, playlists + playlist detail, MCP tokens, the 404 catch-all) and
> every admin page are intentionally **not** re-exported — they are lazy chunks mounted by
> `createPhlixApp` / `buildAdminRoutes`. Compose your own pages from the building blocks above, or let
> the factory mount the built-ins.

---

## Command palette (⌘K)

The palette is a lazy chunk; the **hotkey** is always live. Built-in commands (navigation, theme
switching, etc.) are registered automatically; add your own via config or at runtime:

```ts
import { useCommandStore } from '@phlix/ui';

const commands = useCommandStore();
const dispose = commands.register({
  id: 'scan-all',
  title: 'Scan all libraries',
  run: () => scanAll(),
});
// dispose() to unregister
```

`fuzzyScore` / `matchCommand` are exported for custom command UIs. Recents persist to
`localStorage` (`phlix.cmd.recents`, capped at 8).

---

## Admin surface

The server admin pages — Dashboard, Server traffic, Users, Logs, Webhooks, Webhook Logs,
Services, Integrations, Backup, Cast devices, DLNA server, Remote Access, Live TV / DVR,
Collections, Watch history,
SyncPlay, Libraries, Duplicates, Plugins, Transcoding, Tasks, Settings — are produced as lazy routes, with
no static JS in the entry. The Collections page is the playlist-management surface: the server-side
entity is named *collection* end to end, the same data the member-facing `/app/playlists` pages read.
The `pages` default of `buildAdminRoutes()`/`adminMenu()` in
`src/app/admin.ts` is the source of truth for that list and its sidebar order (the backing
registry `defaultAdminPages` is module-private); `buildHubAdminRoutes` mounts the smaller hub set instead.
Note that the two hub lists are **not** the same set: the exported `hubAdminPages` registry is the 4
hub-specific pages (Hub Dashboard, Server Traffic, Audit Logs, Requests), while what
`buildHubAdminRoutes` mounts is the module-private `hubAdminSet` = those 4 + the 3
`commonAdminPages` (Users, Logs, Settings) = 7. A consumer building a hub sidebar from
`hubAdminPages` alone would miss three live routes — mount, or mirror `hubAdminSet`'s shape.

```ts
import { createPhlixApp, buildAdminRoutes, adminMenu } from '@phlix/ui';

createPhlixApp({
  app: 'server',
  apiBase: '',
  extraRoutes: buildAdminRoutes('/app'), // one lazy route per admin page, under /app/admin/*
  menu: adminMenu('/app'),               // matching nav entries
}).mount('#app');
```

Admin API clients (`AdminUsersApi`, `AdminLiveTvApi`, …) and their types are exported for direct use.
The hub-only per-user relay controls live on `AdminUsersApi.getBandwidth()` / `setThrottle()` /
`setQuota()` (with `DEFAULT_THROTTLE_BPS` / `THROTTLE_BPS_OPTIONS` / `THROTTLE_BPS_LEVELS`).

> **Live TV is admin-ops-only in this client.** The `Live TV / DVR` entry above is the
> administrator's page family — tuners, channel lineup, guide refresh, DVR scheduling —
> built on `AdminLiveTvApi` (`src/api/admin/liveTv.ts`). There is no member-facing TV
> surface: the factory mounts no guide, live-playback, or recordings route
> (`src/app/createPhlixApp.ts`); member TV pages are not part of this package. The server side
> of member TV consumption does exist today: the recording stream `GET /livetv/recording/{id}/stream`
> and the rolling-HLS timeshift pair `GET /livetv/timeshift/{sessionId}/stream` +
> `GET /livetv/timeshift/{sessionId}/{segment}` — phlix-server registers them in its
> streaming-routes group (`src/Server/Core/Application.php`; session- or signed-URL-gated
> like every stream byte), and the same tuples ship in this repo's vendored route manifest
> (`src/api/test/server-route-manifest.json`). A future member TV surface would consume those
> routes from new pages.

---

## CSS & font delivery

The package publishes only `dist/`, and CSS is **not** auto-injected — import it explicitly:

```ts
import '@phlix/ui/style.css'; // tokens + component styles + reset (required)
import '@phlix/ui/fonts.css'; // @font-face declarations (recommended)
```

- **`@phlix/ui/style.css`** — all design tokens (colors, type scale, spacing, radius, shadow, motion,
  density) plus every component's styles. Does *not* embed font bytes.
- **`@phlix/ui/fonts.css`** — the `@font-face` rules only. The three `.woff2` files sit next to it in
  `dist/fonts/` (relative `url()`), so serve them co-located. The faces include metric-matched system
  fallbacks for zero-CLS swapping. Fonts are self-hosted (no CDN). Kept separate so Vite's lib build
  doesn't base64-inline the woff2 into the main CSS.

---

## Development

```sh
npm install
npm run dev          # Vite dev server — the primitive Gallery lives at http://localhost:5173/src/dev/gallery.html
npm run build        # vue-tsc typecheck + vite lib build + d.ts emit + copy fonts
npm run dist:check   # fail if the committed dist/ drifted from src/ (CI gate step)
npm run audit        # scripts/audit-gate.mjs — strict npm audit + justified allow-list (CI gate step, static job)
npm run test         # vitest (watch)
npm run test:run     # vitest run (CI)
npm run test:coverage  # vitest run --coverage — same suite, emits coverage/lcov.info (what CI uploads)
npm run typecheck    # vue-tsc --noEmit
npm run lint         # eslint (part of the CI gate)
npm run test:visual  # Playwright visual-regression suite (on-demand; not in the default gate)
npm run test:a11y    # Playwright + axe — 0 WCAG 2.0/2.1 A+AA violations across surfaces × themes
```

- **`src/dev/Gallery.vue`** — a dev-only showcase of every primitive × every theme, with a
  theme switcher and density toggle. The source of truth for visual QA.
- **Visual + a11y harnesses** (`src/dev/visual/*`) mount the real surfaces (Browse, Detail, Player,
  Auth, Settings, shell) with deterministic offline data for Playwright. These suites are **on-demand**
  — they're not part of the blocking `typecheck`/`lint`/`build`/`dist:check`/`vitest` gate that
  `.github/workflows/ui-ci.yml` runs on every push to `master` and every PR (its `visual` job stays
  `workflow_dispatch`-only until the `-linux` baselines are regenerated on the runner, because PNG
  baselines are environment-fragile).
  One surface, **`quality-menu`**, mounts `QualityMenu` on its own (rather than inside the `Player`
  chrome) with a deterministic offline ladder and the listbox forced open — the control only renders
  with ≥2 real hls.js levels, which the offline `Player` harness's direct-play sample can never
  produce, so this is the only way to capture (and axe-scan) its expanded state.
- **Root docs.** `CALIBER_LEARNINGS.md` and `performance_worklog_ui.md` are session artifacts (accumulated agent learnings / a performance work log), not contract docs — this README, `CHANGELOG.md` and the code are authoritative.
- Toolchain: **Vite 8 · Vitest 5 · TypeScript 6 · vue-tsc 3 · Vue 3.5 · Pinia 4 · Vue Router 5.**

### CHANGELOG conventions

Declared vocabulary for `CHANGELOG.md` edits — under the verbatim-history law this is a
**forward-only policy**: committed entries are never rewritten; new edits follow these
forms.

- **Release headers:** `## X.Y.Z - YYYY-MM-DD`, the date being the tag's taggerdate —
  verifiable any time with
  `git for-each-ref --format='%(taggerdate:short) %(refname:short)' refs/tags`.
- **Correction headers:** a forward-only fix of a historical statement is a top-pended
  dated entry in the declared form `## YYYY-MM-DD erratum for X.Y.Z` (a block naming
  several releases joins them with “and”, e.g.
  `## 2026-11-30 erratum for 1.0.3 and 0.99.23`). The two legacy instances
  `## 1.0.3 — fix-forward correction (2026-11-20)` and
  `## 0.99.23 — fix-forward erratum (2026-11-08)` are EXEMPT pre-vocabulary history:
  they stand verbatim and are not renamed.
- **Group vocabulary:** entries group under the Keep a Changelog `###` names —
  `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`. Legacy `### Changes`
  (9×) and `### Notes` (8×) headers are EXEMPT by the same rule — their counts are the
  zero-rewrite tripwire — and new edits use only the declared names.
- **Unreleased anchor:** exactly one `## [Unreleased]` bracket header exists, the
  top-of-file one. Dated lane blocks (`## Unreleased — <topic> <date> (<step>)`) stack
  below it and fold into the new `## X.Y.Z - YYYY-MM-DD` section at each release cut.

---

## Build output

### Releasing checklist — every step, or the README rots

Bump `package.json` version, tag `vX.Y.Z`, publish — then rotate this README's **Status stamp** (top of file), the
**install-example pin** (Install), and the **bundle-size figures** (`⚡` bullet + Build output
table) to the new tag/bytes. Review has repeatedly flagged the stamp+pin trio as the README's
most consequential currency defect when it silently lags (it did: `v0.99.10` sat three releases).

`npm run build` emits to `dist/` (committed in this repo):

| Output | Notes |
| --- | --- |
| `dist/phlix-ui.js` | ESM entry (~434 KiB raw / ~106 KiB gzipped at gzip default level 6; routes/player/palette split into lazy chunks). |
| `dist/phlix-ui.umd.cjs` | UMD/CJS build for `require()`. |
| `dist/style.css` | Tokens + component styles. |
| `dist/fonts/` | `fonts.css` + three variable `.woff2` files. |
| `dist/index.d.ts` + per-module `.d.ts` | Type declarations. |
| `dist/<Chunk>-<hash>.js` | On-demand chunks (each route page, the player surface, the palette). |

### Source maps and the publish shape

Every generated `.map` stays **committed and tracked** in `dist/` — 290 files,
23,506,568 B measured on master 2026-12-02 — and remains under `npm run dist:check`'s
byte-exact comparison. The **npm pack/publish shape excludes them**: `package.json`
carries `files: ["dist", "!dist/**/*.map"]`, cutting a pack artifact from 916 files /
32.3 MB unpacked to 626 / 8.8 MB (measured by `npm pack --dry-run`, same date).

What that excludes depends on **which git pin a consumer writes**, and the estate uses both
— see [Install shapes in the field](#install-shapes-in-the-field). A
`github:…/phlix-ui#vX` pin is installed through npm's git packer, which **does** apply
`files[]`, so the maps are filtered out of it (measured on the tizen tree 2026-12-29: 750
files, 0 maps). A `…/archive/refs/tags/vX.tar.gz` pin is a raw codeload tarball that npm
takes as committed, so **no** `files[]` filter applies and the whole tracked tree lands
(measured on the server web-ui tree the same date: 2033 files, 402 maps). Only registry and
`npm pack` consumers get the slimmed shape for certain. (This paragraph previously asserted
both git forms delivered maps; that was true of the raw-archive form only, and the tizen and
windows trees are the counter-evidence. The 284-maps-at-`v1.0.3` observation this posture was
decided from predates the packer behavior being checked.)

Error tooling: the built JS keeps its `//# sourceMappingURL=` references — emission policy
is unchanged. Where a map is absent (a pack-shape or `github:`-pinned install), devtools and
error reporters simply degrade to unmapped frames; never a runtime failure. Consumers that
need mapped stack traces take the raw-archive pin, or fetch `dist/*.map` from the tag
directly.

---

## Compatibility & notes

- **Semver (stable since 1.0.0)** — breaking changes ship only in a new major. Pin an exact tag; read the
  `CHANGELOG` before upgrading.
- **Browser baseline** — the committed `dist/` is built at a pinned `build.target: 'es2021'`
  (both Vite configs; guarded by `src/test/build-pins.test.ts`), so its JS needs Chrome/Edge 85+,
  Firefox 79+, Safari 14+. The CSS no longer raises a floor of its own: every shipped
  `color-mix()` rule carries a static approximation in an `@supports not (color: color-mix(…))`
  block (the same doctrine the `dvh` fallback uses), the one JS-bound inline use
  (`AppBackdrop`) degrades through its scoped static rule, and the floor test is
  `src/components/cssFloorFallback.test.ts`. Engines older than the mid-2023 color-mix
  generation — the Tizen 6.5 widget, whose Chromium sits around 79–87 — therefore lose
  tints/glows, not layout. Direct browser consumers (`/app` on server/hub) and
  bundle-vendoring clients (windows) sit above the JS floor today; hosts that recompile from
  source choose their own targets. Raising or widening this baseline is a deliberate act, not
  a Vite bump's side effect — that silence is exactly what the pin prevents.
- **Engine matrix** — one row per client that actually runs this package (the four git-tag
  consumers named below; console and roku ship their own UIs and consume nothing here):

  | Client | Engine | JS floor (es2021: Chrome/Edge 85+, FF 79+, Safari 14+) | CSS floor (`color-mix()` needs Chrome/Edge 111+) | Guarded by |
  | --- | --- | --- | --- | --- |
  | `phlix-server` `/app` SPA | the visitor's own browser | above it today (direct browser consumers) | above it today | `src/test/build-pins.test.ts` + `src/components/cssFloorFallback.test.ts` |
  | `phlix-hub` `/app` SPA | the visitor's own browser | above it today | above it today | same pair |
  | `phlix-windows-client` | its pinned Electron Chromium (that repo's lock) | above it today (vendored bundle) | above it today | same pair + its lockwalk/pin gates |
  | `phlix-tizen-client` | Tizen 6.5 widget WebView, Chromium ≈79–87 | **below modern Safari/Chrome, at-or-near the floor** — never raise the target without re-checking the widget | below it: tints/glows lost via `@supports not` static fallbacks, never layout | `cssFloorFallback.test.ts` (fallback doctrine), tizen's own bundle gates |

  Any change to a row must be measured against that client's engine, not assumed from the
  browser at large — the mid-2023 `color-mix()` generation is the operative ceiling here.
- **Dependency audit** — `npm run audit` execs `scripts/audit-gate.mjs`: the full tree at
  `--audit-level=low`, passing only on a clean audit or a subset of the script's justified
  EXACT-SET advisory allow-list (registry-drift advisories with measured no-in-range-fix proofs;
  unknown ids at any severity still redden, and a broken audit can never read green). It gates
  in CI's `static` job; this repo's dist is vendored estate-wide, so the toolchain that BUILDS it
  is audited too. Neutering it is caught by `src/test/ci-audit-gate.test.ts`.
- **Icons, never emoji** — all iconography is Lucide SVG via the type-checked `Icon` component.
- **SSR-safe composables** — `usePreconnect`/`useOnline`/`useMessages`/`useTheme` guard `window`/
  `document` access.
- **Stores need the provided `apiBase`** — they resolve it through the exported `useApiBase()`
  accessor (which reads `inject('apiBase')` and tolerates either provide shape — a plain string or a
  `ComputedRef<string>`), so run them inside a `createPhlixApp` tree (or provide `apiBase` yourself).
- **One package, four git-tag consumers** — `phlix-server/web-ui` and `phlix-hub/web-ui` pin the
  same git tag and commit a rebuilt `public/assets/app/**` SPA bundle; `phlix-tizen-client` and
  `phlix-windows-client` pin that same tag and re-vendor the built bundle into their native app
  packages (widget bundle / Electron `package/`). A release is not shipped until every consumer
  re-pins. They always track the same MAJOR.
- **Windows minified-text pin debt (open — discharge before the next tag)** — `phlix-windows-client`'s
  `tests/unit/electronBridge.test.ts` still asserts MINIFIED TEXT of the vendored bundle instead of
  named exports: it reads `node_modules/@phlix/ui/dist/phlix-ui.js` and pins the literals
  `"/player/:id"` and `let t = e.routerBase ?? "/app"`, and separately scans the installed
  `shortcuts-*.js` dist chunk for `seekBy(-5)`/`seekBy(5)`. This package minted the named seams the
  route pins are meant to read — `ROUTER_BASE_DEFAULT` and `PLAYER_ROUTE_PATH`, exported at the root
  of `src/index.ts` — precisely so that text assertion could be retired, but the windows re-point has
  not landed: several pin waves came and went without it. The re-point duty discharges BEFORE the
  next tag is cut; the windows re-point itself rides the next consumer pin wave. Until it lands, any
  change to ui's minifier or build toolchain must be checked against windows first — a byte shift in
  the minified output reddens the consumer's CI, not this repo's.
- **Tizen focus-trap literal (consumer contract — tag-cut checkpoint)** — `phlix-tizen-client`'s
  `src/spatial/focusCandidates.ts:73` re-declares the literal `'data-focus-trap'` as its own
  `FOCUS_TRAP_ATTRIBUTE` instead of importing the named export `FOCUS_TRAP_ATTR`
  (`src/components/ui/useFocusTrap.ts:46`, barrel-exported at `src/index.ts:640`). Renaming the
  attribute is therefore a coordinated cross-repo hunt guarded only by test reds, not a local
  refactor: the literal is frozen at tag-cut time until the filed rider lands — tizen imports the
  named export and retires its local re-declaration.
- **Hub maintenanceNotice stacking (consumer contract — tag-cut checkpoint)** — `phlix-hub`'s
  `web-ui/src/utils/maintenanceNotice.ts` (CSS block, ~:145–183) pins ui's internal CSS geometry:
  the banner's stacking correctness depends on ui's `.shell__bar` being sticky `top:0` and on
  out-ranking the vendored `.music-bar` (fixed `bottom:0`, `z-index: 40` —
  `src/pages/MusicLibraryPage.vue:833`, `src/pages/MusicTracksPage.vue:675`) via a doubled
  `:root .music-bar.music-bar` selector written specifically to beat ui's scoped
  `.music-bar[data-v-*]` rule without `!important`. A ui z-index/teleport change or a Vue
  scope-id mechanism shift silently re-stacks hub chrome, so either pinned shape is a tag-cut
  checkpoint: check it against hub before the tag. Filed rider: hub may later move to exported
  stacking tokens (e.g. a `--z-music-bar` custom property, or a ui-side snapshot guard naming
  consumer-pinned selectors), retiring the selector duel.

### Known gaps (accepted)

Deliberate absences recorded rather than silently omitted — each names what must ship elsewhere
before it could land here.

- **Person/actor detail** — `MediaDetail`'s cast/crew chips navigate to a listing filtered by the
  person's name; that is the component's full contract (the `actor` emit note in
  `src/components/MediaDetail.vue`). No per-person page (bio, filmography, deep-linked credits)
  exists in this package because the wire has nothing to back it: the people family ships its
  photo endpoint only and filmography/bio routes are unshipped — matching server reality. Accepted
  as a gap, not absentism — if the server later adds person pages, surfacing them here is a
  one-route extension.

---

## License

MIT © Phlix
