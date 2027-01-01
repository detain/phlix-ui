<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<template>
    <AppLayout :class="{ 'shell--flush': isFullBleed }">
        <template #logo>
            <!-- phlix-ui__shell::S-shell-004 (finding ui-shell-004): the shell
                 chrome stamps itself with v-focusable so the D-pad engine's
                 liveCandidates() sees it. The directive is inert unless the host
                 opted into spatialNav at boot (S-ui-pages-24 seam), so web DOM is
                 byte-identical; on TV it only adds tabindex="0" + registry
                 membership. -->
            <RouterLink v-focusable :to="homePath" class="brand">
                <img v-if="branding.logoSrc" :src="branding.logoSrc" :alt="branding.logoAlt ?? wordmark" class="brand-logo" />
                <span class="brand-wordmark">{{ wordmark }}<span class="brand-dot">.</span></span>
                <span v-if="branding.tagline" class="brand-tagline">{{ branding.tagline }}</span>
            </RouterLink>
        </template>

        <template #nav>
            <template v-if="menu.length">
                <template v-for="item in menu" :key="item.id">
                    <!-- S-ui-shell-36: a non-empty `children` turns the item into a
                         dropdown GROUP (the accessible Menu primitive — arrows /
                         Enter / Escape / outside-close included). The parent is the
                         trigger; its children render ONE level deep. The parent's own
                         `to`/`href` are deliberately unused here (see the field
                         docblock in types.ts). -->
                    <Menu v-if="visibleChildren(item).length" :items="navMenuItems(item)">
                        <template #default="{ open }">
                            <button
                                v-focusable
                                type="button"
                                class="nav-link nav-link--group"
                                :class="{ 'nav-link--group-open': open }"
                                aria-haspopup="menu"
                                :aria-expanded="open ? 'true' : 'false'"
                            >
                                <Icon v-if="item.icon" :name="item.icon" class="nav-link-icon" />
                                {{ item.label }}
                            </button>
                        </template>
                    </Menu>
                    <template v-else-if="!isMenuGroup(item)">
                        <component
                            v-focusable
                            :is="item.href ? 'a' : RouterLink"
                            :to="item.href ? undefined : item.to"
                            :href="item.href ? safeHref(item.href) : undefined"
                            :target="item.href ? item.target : undefined"
                            :rel="item.href && item.target === '_blank' ? 'noopener noreferrer' : undefined"
                            class="nav-link"
                        >
                            <Icon v-if="item.icon" :name="item.icon" class="nav-link-icon" />
                            {{ item.label }}
                        </component>
                        <!-- Expand a `libraryLinks` item into one link per library
                             (the media server's "Browse"); the hub never sets it. -->
                        <RouterLink
                            v-for="lib in (item.libraryLinks ? libraries.items : [])"
                            v-focusable
                            :key="`${item.id}-${lib.id}`"
                            :to="{ name: 'library', params: { id: lib.id } }"
                            class="nav-link nav-link--sub"
                        >
                            {{ lib.name }}
                        </RouterLink>
                    </template>
                </template>
            </template>
            <template v-else>
                <RouterLink v-focusable :to="homePath" class="nav-link">{{ t('shell.browse') }}</RouterLink>
                <RouterLink v-focusable :to="`${navBase}/recommendations`" class="nav-link">{{ t('shell.recommendations') }}</RouterLink>
                <RouterLink v-focusable :to="`${navBase}/explore`" class="nav-link">{{ t('shell.explore') }}</RouterLink>
                <RouterLink v-focusable :to="`${navBase}/syncplay`" class="nav-link">{{ t('syncplay.syncPlay') }}</RouterLink>
                <RouterLink v-focusable :to="`${navBase}/music`" class="nav-link">{{ t('music.nav') }}</RouterLink>
                <RouterLink v-focusable :to="`${navBase}/playlists`" class="nav-link">{{ t('shell.playlists') }}</RouterLink>
                <RouterLink v-focusable :to="`${navBase}/settings`" class="nav-link">{{ t('shell.settings') }}</RouterLink>
            </template>
        </template>

        <template #actions>
            <IconButton
                v-focusable
                name="search"
                :label="t('shell.openCommandPalette', { chord: commandPaletteChord() })"
                variant="ghost"
                @click="commands.openPalette()"
            />
            <ThemeToggle />
            <NetworkHealthIndicator v-if="auth.isAdmin" />
            <UserMenu />
        </template>

        <!-- phlix-ui__once::S-once-042 (finding ui-once-067): the shell custody-
             starve banner rides ABOVE the routed page in `<main>`, so it reaches
             every in-shell surface — the SyncPlayControls rail only exists once
             the user opens the watch-group controls, and the cookie-class TV user
             whose relay starved at boot has no devtools to read the console.error
             in. Gated off in theater (`isFullBleed`): the flush shell's law is
             that the player owns the WHOLE viewport, and an in-flow banner would
             push the stage down. Leaving theater re-raises it (the condition, not
             the dismissal, decides when it is gone). -->
        <CustodyStarveBanner v-if="!isFullBleed" />
        <RouterView />
        <!-- S82 Who's-watching gate: full-screen takeover while the account has
             >1 profile and no choice has been made this session (gateOpen), OR
             while the user has explicitly armed the picker (UserMenu → "Switch
             Profile") and the list is still not loaded — the arming term is what
             makes the screen's loading/error+Retry panes reachable after a
             failed boot read; without it that click would be dead. The shell
             stays mounted underneath; the screen owns its states. -->
        <WhoIsWatching v-if="profiles.gateOpen || (profiles.arming && !profiles.loaded)" />
        <CommandPalette v-if="commands.open" />
        <MiniPlayer v-if="auth.isLoggedIn" @expand="onExpandMini" />
        <!-- Review ui__webux C1: the toast host is the shell's runtime contract
             for every useToastStore() caller in the library (copy proofs, success
             confirmations, failure reasons, the R13-10 playlist-undo action).
             It lived only in the dev Gallery, so all production toasts rendered
             nowhere. The host Teleports to <body> at z 1200 — above the palette
             (1100), modals/sheets (1000) and the watcher gate (80) — so it is
             immune to both the flush layout and the overlay ladder. -->
        <ToastHost />
        <!-- phlix-ui__once::S-once-046 (finding ui-once-073): the idle takeover
             rides the SAME v-if-the-chunk-exists shape as the palette and the
             mini-player above — `screensaverActive` is the poll's verdict (opted
             in, host-allowed, visible, nothing playing, no focus layer open, no
             field holding the caret, idle past the window), and the overlay is
             only fetched/mounted while that is true. It sits LAST so it paints
             over the shell, the palette and the toast host; `dismiss` restarts
             the idle clock, which is what keeps a host with no photo library
             (the overlay emits it on a failed load) out of a retry loop. -->
        <ScreensaverOverlay v-if="screensaverActive" @dismiss="dismissScreensaver" />
    </AppLayout>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, getCurrentScope, inject, onScopeDispose, provide, shallowRef, toValue, watch } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import AppLayout from './AppLayout.vue';
import CustodyStarveBanner from './CustodyStarveBanner.vue';
import ThemeToggle from './ThemeToggle.vue';
import UserMenu from './UserMenu.vue';
import WhoIsWatching from './WhoIsWatching.vue';
import Icon from '../components/Icon.vue';
import IconButton from '../components/ui/IconButton.vue';
import Menu from '../components/ui/Menu.vue';
import NetworkHealthIndicator from '../components/NetworkHealthIndicator.vue';
import ToastHost from '../components/ui/ToastHost.vue';
import { useTheme } from '../composables/useTheme';
import { useCommandStore } from '../stores/useCommandStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useLibrariesStore } from '../stores/useLibrariesStore';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { useProfileStore } from '../stores/useProfileStore';
import { useToastStore } from '../stores/useToastStore';
import { useCommandPaletteHotkey } from '../composables/useCommandPaletteHotkey';
import { useIdleScreensaver } from '../composables/useIdleScreensaver';
import { usePreconnect, resolveImageOrigin } from '../composables/usePreconnect';
import { useMessages } from '../composables/useMessages';
import { useSpatialNav } from '../composables/useSpatialNav';
// phlix-ui__shell::S-shell-004 (finding ui-shell-004): `v-focusable` resolves
// from this script-setup binding (PhotoAlbumsPage convention) — the chrome
// stamps below are inert on web and register with the D-pad engine on TV hosts.
import { focusable as vFocusable } from '../directives/focusable';
import { useMediaApiBase } from '../composables/useApiBase';
import { safeHref } from '../utils/safeHref';
import { shellBase, shellHome } from './shellPaths';
import { commandPaletteChord } from '../utils/commandPaletteChord';
import { profilesFeatureEnabled } from './profilesFeature';
import type { PhlixAppConfig, MenuItem, BrandingConfig } from './types';
import type { MenuItem as UiMenuItem } from '../components/ui/Menu.vue';
// Type-only edges: erased at build time, so importing the SHAPE costs the boot
// chunk nothing while the VALUE behind it stays lazy (S-shell-046).
import type { UseResumeReporter } from '../composables/useResumeReporter';
import type { usePlayerUiStore } from '../stores/usePlayerUiStore';

/** The store instance type, read off the type-only import above. */
type PlayerUiStore = ReturnType<typeof usePlayerUiStore>;

// Reflect the preferences store onto <html> (theme / accent / density / motion).
useTheme();
const commands = useCommandStore();
const router = useRouter();
const route = useRoute();
const { t } = useMessages();
const toasts = useToastStore();

// Full-bleed shell (S34): the shell drops its chrome (`.shell--flush` hides the
// sticky header + zeroes the main padding) so the in-window player owns the whole
// viewport — but ONLY when the player is in THEATER mode, the same trigger as the
// 100dvh stage growth. `meta.fullBleed` (carried solely by the player route) is a
// route-scoping guard: AND-ing it with the shared theater state keeps `shell--flush`
// impossible on any non-player route (no leak) AND keeps the default (non-theater)
// player view's header + normal padding intact — entering theater removes the chrome
// and fills the viewport together, leaving theater restores them. The theater flag is
// the player's existing `@theater` toggle, surfaced via usePlayerUiStore (PlayerPage
// mirrors the toggle into it and clears it on unmount). MiniPlayer/CommandPalette are
// fixed-position overlays, so the flush layout never hides or shifts them.
// phlix-ui__shell::S-shell-046 (finding ui-shell-058): the player-UI store is a
// PLAYER edge. The shell only ever reads `theaterActive`, and only while the
// player route (`meta.fullBleed`) is mounted — but importing the store statically
// pulled it (and, through the resume composables armed below, the whole
// `usePlayerStore` state machine) into the shell's boot chunk, so every
// logged-out screen shipped player code. It is now resolved through a dynamic
// import armed the first time a full-bleed route mounts. `isFullBleed` reads the
// resolved instance through a `shallowRef`, so the flush still flips the instant
// PlayerPage mirrors the theater toggle (they share the one pinia store), and
// stays false — correctly — on the beat before the chunk lands, since the store
// is `false` until PlayerPage sets it anyway.
const playerUi = shallowRef<PlayerUiStore | null>(null);
let playerUiLoading: Promise<PlayerUiStore> | null = null;
function ensurePlayerUi(): void {
  if (playerUiLoading) return;
  playerUiLoading = import('../stores/usePlayerUiStore').then((m) => m.usePlayerUiStore());
  void playerUiLoading.then((store) => { playerUi.value = store; });
}
watch(
  () => route.meta?.fullBleed === true,
  (fullBleed) => { if (fullBleed) ensurePlayerUi(); },
  { immediate: true },
);
const isFullBleed = computed(() => route.meta?.fullBleed === true && playerUi.value?.theaterActive === true);

// Always-on ⌘K hotkey (stays in the main bundle); the palette UI is lazy below.
useCommandPaletteHotkey();

// CU-107 (webux review): when the API client determinatively kills a dead session
// (expireSession dispatches the window 'phlix:auth-expired' event), useAuthStore
// mirrors it by nulling its state — but until now NOTHING made the event visible:
// a mid-session expiry silently degraded the shell to logged-out chrome with no
// explanation. The app shell owns that UX (the store's M-UI-26 docblock assigns it
// to "router guards/pages"): toast why, then route to sign-in carrying the current
// path back — the same { name: 'login', query: { redirect } } shape authGuard
// (createPhlixApp.ts) produces for a cold navigations's denied member.
if (typeof window !== 'undefined') {
  const onAuthExpired = () => {
    toasts.warning(t('auth.sessionExpired'));
    const current = router.currentRoute.value;
    if (current.name !== 'login' && router.hasRoute('login')) {
      void router.replace({ name: 'login', query: { redirect: current.fullPath } });
    }
  };
  window.addEventListener('phlix:auth-expired', onAuthExpired);
  onScopeDispose(() => window.removeEventListener('phlix:auth-expired', onAuthExpired));
}

// The command palette is a lazy chunk (R6.1b): fetch + mount it only when it is
// open. ui-shell-057: the v-if keys off `commands.open` — the single source of
// truth for "is the palette open" — NOT a one-way "activated" latch. The old
// latch kept the hidden tree mounted forever after the first open (its closed
// state renders null, but the component instance, watchers and Teleport persist
// — memory matters on TV-class boxes). Closing now unmounts: the palette's own
// onMounted/onBeforeUnmount pair (store.register + dispose) rebuilds the command
// registration on the next open, and recents live in the store, not the tree.
const CommandPalette = defineAsyncComponent(() => import('../components/CommandPalette.vue'));

// phlix-ui__shell::S-shell-046 (finding ui-shell-058): the mini-player rides the
// SAME `defineAsyncComponent` pattern as the palette above, behind the existing
// `v-if="auth.isLoggedIn"` in the template. MiniPlayer statically imports the
// player store, the SyncPlay store and the HLS playback helper, so a static
// import of it shipped all of that to every logged-out screen. Gated on the
// login the v-if already enforces, the chunk is fetched only once a signed-in
// shell actually mounts it — the CommandPalette precedent (:194-196) verbatim.
const MiniPlayer = defineAsyncComponent(() => import('../components/MiniPlayer.vue'));

// phlix-ui__once::S-once-046 (finding ui-once-073): the idle screensaver's
// takeover layer. Same `defineAsyncComponent` law as the two above — the overlay
// imports the player's ambient art (`components/player/ambient`) and the photos
// API, and a static import would put both in the boot chunk every logged-out
// screen ships. Lazy here is also the COST model, not just bytes: the overlay's
// `onMounted` is what calls `photoApi.getSlideshow`, so a machine that never
// idles never asks the server for a slideshow.
const ScreensaverOverlay = defineAsyncComponent(() => import('../components/screensaver/ScreensaverOverlay.vue'));

// The idle clock itself is pure DOM-edge code (listeners + a 1 Hz poll) with no
// player or photos edge, so it mounts statically with the shell: the poll must
// be running before the overlay could ever be needed, and it costs the boot
// chunk one interval callback.
const { active: screensaverActive, dismiss: dismissScreensaver } = useIdleScreensaver();

/** Expanding the persistent mini-player navigates to the full player route.
 *  Resolved through the ROUTE TABLE (S-ui-shell-32): a `${home}/player/...`
 *  string broke on hosts whose `home` is not the route base (hub '/app/servers'
 *  minted '/app/servers/player/...' — a catchall 404). Named resolution lands
 *  on `${routerBase}/player/:id` whatever the host sets, and plain push keeps
 *  back-navigation returning to the prior view. */
function onExpandMini(id: string): void {
  void router.push({ name: 'player', params: { id } });
}

// Branding, menu and home path all come from config — never `if (app === 'hub')`.
const config = inject<PhlixAppConfig | null>('phlixConfig', null);

// S-ui-pages-24 (phlix-ui-pages-011) — the optional spatial host. A config that
// carries `spatialNav` opts this app into the D-pad engine: the directive
// stamping was already enabled at factory time (createPhlixApp), and here the
// engine itself mounts, reading the stamped registry on every key event. The
// host's `enabled` gate is re-read per event and defaults TRUE for a present
// host, and host ownership is untouched by the runtime seam below.
//
// phlix-ui__shell::S-shell-045 (finding ui-shell-056) — a config WITHOUT the
// field (every web-hosted server/hub SPA, and a factory-owned boot whose TV
// mode was off) now mounts the engine too, gated on the live `prefs.tv` pref.
// The engine re-reads its gate on every keydown and returns at the gate before
// it scans candidates, inspects the event or calls `preventDefault`, so while
// TV mode is off the listener is a no-op: the web DOM and every arrow-key
// behavior stay byte-identical to today (the stamp seam is separately inert —
// `setSpatialStampsEnabled(false)` keeps the registry empty). What the mount
// buys is the first-run TV path the boot latch starved: a viewer with no
// stored prefs who turns TV mode ON in Settings can walk to Settings with the
// remote in that same session, with no reload. Setup runs before any child
// mounts, so the listener attaches as the stamped pages' registry is already
// populated.
const prefs = usePreferencesStore();
const spatialHost = config?.spatialNav;
useSpatialNav({
    enabled: spatialHost
        ? () => toValue(spatialHost.enabled ?? true)
        : () => prefs.tv,
    keymap: spatialHost?.keymap,
    onEdge: spatialHost?.onEdge,
});

// Warm the poster image origin's connection early (R6.2c) when posters are served
// cross-origin (a CDN/image-proxy via `config.imageOrigin`, or an absolute `apiBase`
// host). A same-origin host resolves to `null` → no-op. Posters are plain `<img src>`
// (no-cors), so no `crossOrigin` — a CORS preconnect wouldn't be reused. Cleaned up
// with the shell's scope.
usePreconnect(
  resolveImageOrigin({
    imageOrigin: config?.imageOrigin ?? null,
    apiBase: config?.apiBase ?? null,
    documentOrigin: typeof window !== 'undefined' ? window.location.origin : null,
  }),
);

const auth = useAuthStore();

// S82 Who's-watching: load the account's profiles once authenticated so the
// gate can decide (the store's own logout watch clears the state). Mirrors the
// resumeSync gating — `/api/v1/profiles` is a media-server surface; on the hub
// it could only 404. S462: the flag lives in one helper also consumed by
// UserMenu, so the arms and this mount can never disagree.
const profiles = useProfileStore();
const profilesEnabled = computed(() => profilesFeatureEnabled(config));
watch(
    () => auth.isLoggedIn && profilesEnabled.value,
    (ready) => { if (ready) void profiles.load(); },
    { immediate: true },
);

// Cross-device resume: once authenticated, pull the user's server-side resume
// positions and merge them into the local map (best-effort), so a title paused on
// another device offers to resume here. `immediate` covers an already-signed-in
// load; the watch re-runs it on a later login. Gated by the `resumeSync` feature
// (default: on for the media server, off for the hub) — the continue-watching
// endpoint is a media-server surface, so firing it on the hub only 404s.
//
// phlix-ui__shell::S-shell-046 (finding ui-shell-058): the resume READ
// (`useResumeSync`) and WRITE (`useResumeReporter`) composables both watch the
// shared PLAYER store, so a static import of either dragged `usePlayerStore` — the
// whole playback state machine — into the shell's boot chunk and shipped it to
// every logged-out screen. Both now ride ONE dynamic import armed the first time
// auth is real: `syncResume` already fired only when `isLoggedIn`, and the
// reporter only ever POSTs for a signed-in user, so arming on login instead of at
// shell setup moves no observable behavior — a logged-out boot never synced and
// never reported. Construction runs inside the shell's captured effect scope so
// the reporter's watchers still tear down with the shell, exactly as the old
// synchronous call did.
const resumeScope = getCurrentScope();
interface ResumeHandles {
  syncResume: () => Promise<void>;
  reporter: UseResumeReporter;
}
let resumeLoading: Promise<ResumeHandles> | null = null;
function loadResume(): Promise<ResumeHandles> {
  if (!resumeLoading) {
    resumeLoading = Promise.all([
      import('../composables/useResumeSync'),
      import('../composables/useResumeReporter'),
    ]).then(([syncMod, reportMod]) => {
      const build = (): ResumeHandles => ({
        syncResume: syncMod.useResumeSync().syncResume,
        reporter: reportMod.useResumeReporter(),
      });
      // Re-enter the shell's scope so `useResumeReporter`'s `onScopeDispose` (and
      // the sync composable's refcounted teardown) register against the shell, not
      // the microtask. Fall back to an unscoped build if the shell is already gone.
      if (resumeScope?.active) {
        const scoped = resumeScope.run(build);
        if (scoped) return scoped;
      }
      return build();
    });
  }
  return resumeLoading;
}

const resumeSyncEnabled = config?.features?.resumeSync ?? (config?.app !== 'hub');
watch(
    () => auth.isLoggedIn,
    (loggedIn) => {
      if (!loggedIn) return;
      // Arm the subsystem (builds the reporter + its player-store watchers and
      // attaches the visibility listener); pull the server-side positions only
      // where the endpoint exists. Both were already login-gated by their own
      // contracts, so arming here is the earliest point they can do anything.
      void loadResume().then((h) => { if (resumeSyncEnabled) void h.syncResume(); });
    },
    { immediate: true },
);

// Write path: report THIS device's playback position back to the server (throttled,
// best-effort) so resume syncs cross-device. Provided once here — it watches the
// shared player store, covering both the full player and the mini-player. The
// handle is provided eagerly so descendants (the Player, MiniPlayer) keep injecting
// the same shape, but every method forwards to the lazily constructed reporter
// (arming it if a call ever beats the login watch), so satisfying the provide no
// longer pulls the player store into the boot chunk.
provide('resumeReporter', {
  report: (force?: boolean) => loadResume().then((h) => h.reporter.report(force)),
  finish: () => loadResume().then((h) => h.reporter.finish()),
  reportFinal: () => loadResume().then((h) => h.reporter.reportFinal()),
} satisfies UseResumeReporter);

const branding = computed<BrandingConfig>(() => config?.branding ?? {});
const wordmark = computed(() => branding.value.wordmark ?? 'Phlix');

// Shared library cache — read by the nav (dynamic `libraryLinks` and the
// `requiresLibraryType` filter below) and the Browse page. Instantiated ahead of
// the `menu` computed so the filter can consult it.
const libraries = useLibrariesStore();

/** A `requiresLibraryType` menu item is shown only once the library list has
 *  RESOLVED (fail-closed: hidden while still loading / on load failure, so it
 *  never flashes then hides) and contains at least one library whose `type`
 *  matches the required type — a single value, or ANY of an array. */
function hasMatchingLibrary(required: NonNullable<MenuItem['requiresLibraryType']>): boolean {
    if (!libraries.loaded) return false;
    const wanted = Array.isArray(required) ? required : [required];
    return libraries.items.some((lib) => wanted.includes(lib.type));
}

// `requiresAdmin` items (e.g. the "Admin" entry) show only for an authenticated
// admin; `requiresLibraryType` items (Books/Audiobooks/Photos/Music) show only
// when a library of that kind exists. Best-effort progressive disclosure — the
// server API still authorizes. One predicate, so a nested `children` entry
// re-runs through exactly the same fail-closed gates as a top-level item.
function menuVisible(item: MenuItem): boolean {
    return (
        (!item.requiresAdmin || auth.isAdmin) &&
        (!item.requiresLibraryType || hasMatchingLibrary(item.requiresLibraryType))
    );
}

const menu = computed<MenuItem[]>(() => (config?.menu ?? []).filter((item) => menuVisible(item)));

/** The `children` of a nav item that pass the visibility gates. One level only
 *  (S-ui-shell-36): a child's OWN children are deliberately not rendered. */
function visibleChildren(item: MenuItem): MenuItem[] {
    return (item.children ?? []).filter((child) => menuVisible(child));
}

/** Does this config item DECLARE children (a group), regardless of gating?
 *  A declared group with all children gated out renders nothing — it must not
 *  fall through to the flat branch (empty/absent `children` stays flat). */
function isMenuGroup(item: MenuItem): boolean {
    return !!item.children?.length;
}

/** A `children` item's own target is never used (it becomes the dropdown
 *  trigger); an entry is only actionable when it has a route or a safe href —
 *  anything else (e.g. a `javascript:` href) renders inert/disabled. */
function navMenuItems(item: MenuItem): UiMenuItem[] {
    return visibleChildren(item).map((child) => ({
        key: child.id,
        label: child.label,
        disabled: !(child.to || (child.href ? safeHref(child.href) : undefined)),
        onClick: () => navigateChild(child),
    }));
}

/** Navigate a dropdown child: internal route via the router; external href via
 *  the same `_blank` + `noopener` law the flat nav `<a>` rendering applies.
 *  `safeHref` gates the URL before anything opens it. */
function navigateChild(child: MenuItem): void {
    if (child.to) {
        void router.push(child.to);
        return;
    }
    const href = child.href ? safeHref(child.href) : undefined;
    if (!href) return;
    if (child.target === '_blank') window.open(href, '_blank', 'noopener,noreferrer');
    else window.location.assign(href);
}

// Both shell coordinates resolve through shellPaths (phlix-ui-shell-006):
// `homePath` is the brand/home destination (`config.home`, e.g. hub's
// '/app/servers'); `navBase` is the route-table base every section link hangs
// off (`config.routerBase`). The fallback-nav section strings must use navBase
// — building them from homePath 404s on hosts where the two differ.
const homePath = computed(() => shellHome(config));
const navBase = computed(() => shellBase(config));

// Load the library list once authenticated whenever the nav needs it — to expand
// a `libraryLinks` item into per-library links, OR to evaluate a
// `requiresLibraryType` filter (the raw config menu is consulted, not the filtered
// `menu`, so a `requiresLibraryType` entry — hidden until the list loads — still
// triggers the load that reveals it, avoiding a chicken-and-egg deadlock). The
// scan reaches one `children` level deep (S-ui-shell-36): nested entries run the
// same gates, and rendering is one level only, so a one-level scan is exactly
// sufficient — without it a group's `requiresLibraryType` child could never
// resolve. The store dedupes/caches, so this shares the Browse page's fetch and
// never double-loads. The hub sets neither, so it never hits the server-only
// `/api/v1/libraries` (which 404s there).
const needsLibraries = computed(() =>
    (config?.menu ?? []).some(
        (item) =>
            item.libraryLinks ||
            item.requiresLibraryType ||
            (item.children ?? []).some((child) => child.requiresLibraryType),
    ),
);
// The load keys on the RESOLVED EFFECTIVE MEDIA BASE (finding phlix-ui-shell-027),
// not a boolean: a hub server switch leaves `isLoggedIn && needsLibraries` true,
// so a boolean source never re-fires — and boot-freezing `config.apiBase` would
// keep every fetch pointed at the OLD server's listing. `useMediaApiBase()` is the
// same reactive input the media layer and the library-consuming pages key through,
// so the shell now refetches whenever that base changes. The store's epoch watcher
// (S-ui-shell-06) clears the loaded latch in the same flush: the store is
// instantiated above this watch, so its reset() runs before this callback re-enters
// load(). `null` marks "not ready" because the empty string is a legitimate
// same-origin base.
const mediaBase = useMediaApiBase();
watch(
    () => (auth.isLoggedIn && needsLibraries.value ? mediaBase.value : null),
    (base) => {
        if (base !== null) void libraries.load(base);
    },
    { immediate: true },
);
</script>

<style scoped>
.brand {
    display: inline-flex;
    align-items: baseline;
    gap: var(--space-2);
    text-decoration: none;
}
.brand-logo {
    height: 1.5rem;
    width: auto;
    align-self: center;
}
.brand-wordmark {
    font-family: var(--font-display);
    font-size: var(--text-xl);
    font-weight: var(--fw-bold, 700);
    letter-spacing: var(--tracking-tight);
    color: var(--text);
}
.brand-dot {
    color: var(--accent-text);
}
.brand-tagline {
    font-size: var(--text-xs);
    color: var(--text-muted);
}

.nav-link {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    color: var(--text-muted);
    font-size: var(--text-sm);
    font-weight: var(--fw-medium, 500);
    text-decoration: none;
    transition: color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
}
.nav-link-icon {
    font-size: var(--text-md);
}
/* Library links expanded under a `libraryLinks` nav item. In the vertical drawer
   they read as an indented sub-list; on the horizontal bar they sit as smaller,
   muted peers after their parent. */
.nav-link--sub {
    font-size: var(--text-xs);
    color: var(--text-subtle);
}
.shell__drawer .nav-link--sub {
    padding-left: var(--space-6);
}
/* `children` group trigger (S-ui-shell-36): a button wearing the nav-link
   metrics so it reads as a sibling of the flat links. No active underline —
   a group is not a route; the open state highlights instead. */
.nav-link--group {
    border: none;
    background: transparent;
    font: inherit;
    cursor: pointer;
}
.nav-link--group-open {
    color: var(--text);
    background: var(--surface-2);
}
.nav-link:hover {
    color: var(--text);
    background: var(--surface-2);
}
.nav-link.router-link-active {
    color: var(--text);
}
/* amber "now-showing" active underline */
.nav-link.router-link-active::after {
    content: '';
    position: absolute;
    left: var(--space-3);
    right: var(--space-3);
    bottom: 2px;
    height: 2px;
    border-radius: var(--radius-full);
    background: var(--accent);
}
.nav-link:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--accent-ring);
}
@media (prefers-reduced-motion: reduce) {
    .nav-link {
        transition: none;
    }
}
</style>
