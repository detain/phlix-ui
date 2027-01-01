/**
 * The package barrel — the public surface of @phlix/ui: every export a host app consumes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { defineAsyncComponent } from 'vue';

export { createPhlixApp } from './app/createPhlixApp';
export { phlixUiVersion } from './version';
// S243 — the hub's MCP token manager. The PAGE is deliberately not re-exported
// (it is a lazy route chunk `buildRoutes` mounts for every `app: 'hub'` consumer,
// same reason as the other built-in pages); what a host needs is the nav entry,
// because menus in this library are entirely consumer-supplied.
export { mcpTokensMenuItem, MCP_TOKENS_ROUTE_NAME, MCP_TOKENS_ROUTE_PATH } from './app/createPhlixApp';
// S-ui-once-14 (phlix-ui-once-018) — the routerBase default and the player
// route template, named at the root for the same reason as the MCP_TOKENS_*
// trio above: `phlix-windows-client`'s electronBridge tests pinned the
// MINIFIED TEXT of these values in `dist/phlix-ui.js`, so every ui minifier
// change forced a windows test edit. Consumers assert against THESE module
// exports; the windows re-point legs ride the next ui pin wave.
export { ROUTER_BASE_DEFAULT, PLAYER_ROUTE_PATH } from './app/createPhlixApp';
export type { PhlixAppConfig, MenuItem, BrandingConfig, HomeRow, ConnectCandidate } from './app/types';

export { default as PhlixApp } from './app/PhlixApp.vue';
export { default as AppLayout } from './app/AppLayout.vue';

export {
  ApiClient,
  isTmdbUnconfigured,
  TMDB_UNCONFIGURED_CODE,
  setDefaultApiHeaders,
  getDefaultApiHeaders,
  // R-UI-10 — token custody seam: register a host-owned TokenStore (e.g. the
  // Windows client's DPAPI vault) so every auth flow stores/reads session
  // tokens there instead of localStorage. Mirrors setDefaultApiHeaders.
  setDefaultTokenStore,
  // CP-014 — cookie-boot probe memo reset (post-login/logout transitions);
  // the verdict type names the three-valued answer of ApiClient.probeCookieSession.
  resetCookieSessionProbe,
  // The music page size this client requests and the server clamps to
  // (`PageLimit::MAX`). Exported so a consumer can size its own pager identically.
  MUSIC_PAGE_SIZE,
  // S-ui-shell-14 (phlix-ui-shell-033): getApi(config) is THE recommended seam
  // for building clients — options are read at call time, so a host configures
  // the client it actually uses. The module-level `api` singleton freezes its
  // baseUrl at import time, is deprecated at its declaration in './api/client',
  // and is deliberately NOT re-exported here; new code should never want it.
  getApi,
} from './api/client';
// CP-014 (COOKIE-DESIGN §4.3): the browser-cookie custody class + the single
// mode parse point, exported so a cookie-boot host registers CookieTokenStore
// through the same config-time seam as the vault adapter (R-UI-10 above).
export { LocalStorageTokenStore, CookieTokenStore, resolveTokenStoreMode } from './api/tokenStore';
export type { TokenStore, TokenStoreMode, AuthUser, CookieSessionVerdict } from './api/client';
// S298 — the hub-relay pending-command consumer socket. The app opens it at
// boot via `PhlixAppConfig.hubRelay`; these exports let a host manage the
// socket lifecycle (close on logout, re-open after hub auth) and build frames.
export {
  openHubRelayConnection,
  closeHubRelayConnection,
  getHubRelaySocket,
  parsePendingCommandFrame,
  buildHubRelayUrl,
  HUB_SYNC_PLAY_PORT,
  // S-ui-once-44 (phlix-ui-once-010): the custody-starve announcer seam — a
  // host can surface the fact that the relay can never carry credentials
  // under cookie custody (mirrored in-package by useSyncPlayStore/SyncPlayControls).
  setHubRelayCustodyStarveListener,
  isHubRelayCustodyStarved,
} from './api/hubRelay';
export type { HubRelayConfig, PendingPlayMediaCommand, HubRelayStatus } from './api/hubRelay';
export type {
  MatchType,
  MatchCandidate,
  MatchSearchResult,
  MatchSearchParams,
  MatchApplyInput,
  MatchApplyResult,
  FavoritesResult,
  MatchContext,
  SubtitleCandidate,
  SubtitleDownloadPayload,
  SubtitleDownloadResult,
  // Music listing page envelopes (S110). Named `…Result` rather than `…Page`
  // because `MusicArtistsPage`/`MusicTracksPage` below are page COMPONENTS this
  // barrel already exports; those are established public API, so the new types
  // took the suffix instead (matching `FavoritesResult`, the same shape).
  MusicPageParams,
  MusicArtistsResult,
  MusicAlbumsResult,
  MusicTracksResult,
} from './api/client';
export { ApiError, NetworkError, TimeoutError, errMessage, isOffline } from './api/errors';

export type { MediaItem } from './types/media-item';
export type {
    BookProgress,
    BookChapter,
    BookMetadata,
    BookListItem,
    BookDetail,
    BooksResponse,
    BookResponse,
    BookReaderResponse,
    BookProgressResponse,
    SaveBookProgressInput,
} from './types/book';
export type {
    AudiobookChapter,
    AudiobookMetadata,
    AudiobookListItem,
    AudiobookDetail,
    AudiobookProgress,
    AudiobooksResponse,
    AudiobookResponse,
    AudiobookReaderResponse,
    AudiobookProgressResponse,
    SaveAudiobookProgressInput,
} from './types/audiobook';
// S144 — music row types, at parity with book and audiobook above. The four
// music PAGE ENVELOPES (`MusicPageParams` / `Music*Result`) come from
// `./api/client` further up; these are the ROW types inside them. Without the
// line below, `import type { MusicAlbum } from '@phlix/ui'` failed for a
// consumer while the book/audiobook equivalents worked, and the only way to
// name a music row was structurally (`MusicAlbumsResult['albums'][number]`).
// ⚠️ Adding a name here is not enough to ship it: `dist/index.d.ts` is TRACKED
// and is what a consumer resolves against, so `dist/` must be rebuilt before
// the tag that ships this. `src/__tests__/dist-music-type-exports.test.ts`
// enforces that.
export type { MusicArtist, MusicAlbum, MusicTrack } from './types/music';
export type { LibraryQuery, LibraryQueryParams } from './types/library-query';
export type { ProviderPriority, GenresMode } from './types/server-settings';

export { default as Icon } from './components/Icon.vue';
export type { IconName } from './components/Icon.vue';

export { default as AppBackdrop } from './components/AppBackdrop.vue';

// Primitive component layer (R0.4)
export * from './components/ui';
// LW-072 — `PageHint` is named EXPLICITLY here in addition to reaching this
// barrel through the star above: the same explicit-plus-star coexistence the
// `MenuItem` type already uses (:17 vs :118). Why it matters: the package ships
// `files: ["dist"]` with a TRACKED pre-built dist, so consumers type-resolve
// against `dist/index.d.ts`, where the name previously existed only
// transitively. The hub's `HubPageHint.vue` header asserted the typed import
// fails `vue-tsc` while the wiring-ui MN2 review measured full runtime/type
// name parity from the tarball — two repos asserting opposite truths about one
// seam is exactly the drift MN2 names. Naming the component at the entry
// settles it at the source, and `src/__tests__/dist-pagehint-barrel.test.ts`
// pins both halves (the explicit line in the SHIPPED d.ts, and this import
// resolving under `npm run typecheck`). The hub-local duplicate's retirement is
// the registered hub-leg follow-up (wiring-ui MN2), not part of this lane.
export { default as PageHint } from './components/ui/PageHint.vue';

export { default as MediaCard } from './components/MediaCard.vue';
export { default as ThumbRating } from './components/ThumbRating.vue';
// S263 — the 0-10 STAR rating pair, exported for the first time. `ThumbRating`
// above is the like/dislike widget the built-in pages use; these two are the
// separate star surface (`RatingBadge` displays, `UserRatingPicker` submits to
// `POST /api/v1/media/{id}/ratings`). They shipped in P1-S7 but were never added
// to this barrel and had no importer anywhere, so they were tree-shaken out of
// every published bundle — `rating-badge` / `user-rating-picker` appeared ZERO
// times in dist/phlix-ui.js, dist/player.css (then `ui.css`) and dist/style.css. No consumer could
// reach them even by deep path, because `files: ["dist"]` ships no SFC source.
// They are kept, not deleted: `phlix-docs/docs/libraries.md` documents
// `<RatingBadge>` as a public @phlix/ui component, and three native clients
// still hand-roll clones (phlix-mobile-client/src/components/RatingBadge.tsx,
// phlix-roku-client/components/RatingBadge.brs + .xml, phlix-console-client
// src/Ui/RatingBadge.php + UserRatingPicker.php). The phlix-tizen-client
// clones (src/components/RatingBadge.vue + UserRatingPicker.vue) were deleted
// in its cfe63c7 without switching to this barrel — the pair is now simply
// available to every client, and no consumer has switched to it yet.
// Exporting is purely ADDITIVE — nothing could have been importing them.
// Pinned by `src/index.test.ts` → "S263 — the newly exported components".
export { default as RatingBadge } from './components/RatingBadge.vue';
export { default as UserRatingPicker } from './components/UserRatingPicker.vue';
export { default as MediaGrid } from './components/MediaGrid.vue';
export { default as MediaRow } from './components/MediaRow.vue';
export { default as MediaHomeRow } from './components/HomeRow.vue';
// Deferred out of the boot graph (UI-3.1 / U-H2): MediaDetail, MetadataMatchModal
// and FilterBar are consumed ONLY inside already-lazy route pages
// (MediaDetailPage / LibraryPage / BrowsePage). Static default re-exports here
// forced Rollup to hoist all three (~56KB) into the eager `@phlix/ui` entry
// bundle every consumer boots. Exposing them as `defineAsyncComponent` factories
// keeps the SAME named exports working (consumers use them purely as template
// components) while moving the component code into dynamically-imported chunks
// OUT of the main entry's static boot graph — mirroring the CommandPalette /
// AuditLogsPage lazy precedent noted below.
export const MediaDetail = defineAsyncComponent(() => import('./components/MediaDetail.vue'));
export const MetadataMatchModal = defineAsyncComponent(
  () => import('./components/MetadataMatchModal.vue'),
);
export const FilterBar = defineAsyncComponent(() => import('./components/FilterBar.vue'));
export { default as SourcePriorityEditor } from './components/SourcePriorityEditor.vue';
/**
 * Watch-party transport surface (phlix-ui-once-028: the README's stores section has
 * always told consumers to drive sync-play state through the `/app/syncplay` route
 * and this component — the component now actually ships on the public barrel).
 *
 * Renders only while the local user is in a group (`useSyncPlayStore.isInRoom`);
 * outside a room it paints nothing, so it composes safely into any player chrome.
 *
 * Props: `position` (required, current playback seconds), `duration` (required,
 * seconds), `isPlaying` (required), `isBuffering` (optional), `apiBase` (optional;
 * falls back to the injected media API base via `useMediaApiBase()`).
 * Emits: `seek` (position: number), `play`, `pause` — each fires only after the
 * underlying group command resolves (M-UI-12), so a failed command never fakes a
 * local transport event.
 *
 * Expects to run inside an app created by `createPhlixApp` (Pinia, and the
 * injectable config defaults, are wired there).
 */
export { default as SyncPlayControls } from './components/syncplay/SyncPlayControls.vue';
// NOTE (R6.1a): the built-in route PAGES — BrowsePage, MediaDetailPage, PlayerPage,
// LoginPage, SignupPage, SettingsPage — are intentionally NOT re-exported. `createPhlixApp`
// mounts them as lazy `() => import()` route chunks; a static re-export here would re-merge
// them into the main bundle (Rollup INEFFECTIVE_DYNAMIC_IMPORT) and defeat the code-split.
// The reusable *building blocks* (MediaCard/MediaGrid/MediaRow/MediaHomeRow/MediaDetail/
// FilterBar above; LoginForm/SignupForm below) ARE exported — consumers compose pages from
// those, not from the page shells. The Player surface is NOT here: it ships on the
// `@phlix/ui/player` secondary entry (see the note at the bottom of this file).
//
// NOTE (S68/S69): the per-view-mode `#card`-slot renderers — `MediaListRow`,
// `MediaBackdropRow`, and the table renderer S70 adds — are also NOT re-exported,
// but NOT for bundle-size reasons: `MediaCard` (which they compose) is already an
// eager static export above, so exporting a renderer would add only its own few KB.
// They are omitted because they are internals of `LibraryPage`'s view-mode seam
// with no meaning outside it (they only make sense inside a `MediaGrid` whose
// `columns`/`rowHeight` match them), exactly like the `Music*` internals. Keep new
// renderers out of this file.

// Admin port (RA) — server admin surfaces + their mount seam. NOTE: the admin
// PAGE components are intentionally NOT re-exported here — they are lazy-loaded
// chunks via `buildAdminRoutes()` (below), so re-exporting them statically would
// pull every page into the main bundle and defeat the code-splitting (Rollup's
// INEFFECTIVE_DYNAMIC_IMPORT warning). Consumers mount admin via buildAdminRoutes.
export { AdminLogsApi, ALL_LOGS } from './api/admin/logs';
export type { LogFile, LogTail, LogTailAll } from './api/admin/logs';
export { AdminDashboardApi } from './api/admin/dashboard';
export type {
  NowPlayingItem,
  TopUser,
  TopMedia,
  StorageSummary,
  ActivityEvent,
} from './api/admin/dashboard';
export {
  AdminUsersApi,
  RATING_LABELS,
  RATING_MAX,
  RATING_OPTIONS,
  RATING_WRITE_ORDER,
  RATING_RANKS,
  ratingWriteIndex,
  normalizeRatingCode,
  resolveRatingCode,
  ratingDisplayLabel,
  DEFAULT_THROTTLE_BPS,
  THROTTLE_BPS_OPTIONS,
  THROTTLE_BPS_LEVELS,
  PROFILE_LAST_ERROR_CODE,
  PROFILE_LAST_ERROR_TEXT,
} from './api/admin/users';
export type {
  User,
  CreateUserInput,
  UpdateUserInput,
  Profile,
  RatingCode,
  CreateProfileInput,
  UpdateProfileInput,
  UserBandwidth,
  SetQuotaInput,
  LastProfileConflictBody,
} from './api/admin/users';
export { AdminWebhooksApi, WEBHOOK_EVENT_CATEGORIES, SUBSCRIBABLE_EVENTS } from './api/admin/webhooks';
export type { Webhook, CreateWebhookInput, UpdateWebhookInput, TestResult } from './api/admin/webhooks';
export { AdminServicesApi } from './api/admin/services';
export type {
  TraktStatus,
  TraktDisconnectResult,
  LastfmStatus,
  LastfmDisconnectResult,
} from './api/admin/services';
export { AdminIntegrationsApi } from './api/admin/integrations';
export type {
  ArrSyncStatus,
  ArrSyncTriggerResult,
  ArrSyncEnableResult,
  AuthProvider,
  EnableProviderResult,
  DisableProviderResult,
  OidcSettings,
  SaveOidcInput,
  LdapSettings,
  SaveLdapInput,
  LdapTestResult,
} from './api/admin/integrations';
export { AdminBackupApi } from './api/admin/backup';
export type {
  Backup,
  CreateBackupInput,
  CreateBackupResult,
  UpdateScheduleInput,
  ScheduleData,
  UpdateScheduleResult,
} from './api/admin/backup';
export { AdminCastApi } from './api/admin/cast';
export type {
  CastDevice,
  CastPlaybackState,
  AirPlayDevice,
  AirPlayPlaybackState,
  CastActionResult,
} from './api/admin/cast';
// S-ui-once-03: member-facing cast client — the four user-scoped families the
// Player's CastMenu drives. `CastDevice`/`AirPlayDevice` are deliberately NOT
// re-exported here: the admin cast barrel above already owns those names in
// this public surface (deep-import './api/cast' for the row types).
export {
  listCastDevices,
  listRokuDevices,
  listAirPlayDevices,
  listDlnaRenderers,
  takeOverCast,
  playCast,
  pauseCast,
  seekCast,
  stopCast,
  sendToRoku,
  startAirPlay,
  playAirPlay,
  pauseAirPlay,
  stopAirPlay,
  startDlna,
  pauseDlna,
  seekDlna,
  stopDlna,
  MalformedCastEnvelopeError,
} from './api/cast';
export type { DlnaRenderer, CastSession } from './api/cast';
export { AdminDlnaServerApi } from './api/admin/dlnaServer';
export type { DlnaServerStatus, DlnaServerActionResult } from './api/admin/dlnaServer';
export { AdminRemoteAccessApi } from './api/admin/remoteAccess';
export type {
  HubStatus,
  HubPairResponse,
  HubPollResponse,
  HubHeartbeatResponse,
  SubdomainStatus,
  SubdomainClaimResponse,
  RelayStatus,
  RelayPingResponse,
  PortForwardStatus,
  HostnameCandidate,
  PortForwardCandidatesResponse,
  RemoteAccessAck,
} from './api/admin/remoteAccess';
export { AdminLiveTvApi } from './api/admin/liveTv';
export type {
  Tuner,
  Channel,
  Program,
  Recording,
  SeriesRule,
  TunerUpdate,
  GuideParams,
  CreateRecordingInput,
  CreateSeriesRuleInput,
} from './api/admin/liveTv';
export { AdminCollectionsApi } from './api/admin/collections';
export type {
  Collection,
  MediaItem as CollectionMediaItem,
  CreateCollectionInput,
  UpdateCollectionInput,
} from './api/admin/collections';
export { AdminHistoryApi } from './api/admin/history';
export type { RecentlyWatchedItem, RecentlyWatchedResponse } from './api/admin/history';
export { AdminSyncPlayApi } from './api/admin/syncPlay';
export type {
  SyncPlayGroup,
  SyncPlayMember,
  SyncPlayPlaybackState,
  SyncPlayQueueItem,
  SyncPlayGroupState,
  CreateGroupInput,
  JoinGroupInput,
} from './api/admin/syncPlay';
export { AdminLibrariesApi, LIBRARY_TYPES, SCAN_JOB_TYPES } from './api/admin/libraries';
export type {
  Library,
  LibraryType,
  ScanJob,
  ScanJobType,
  CreateLibraryInput,
  UpdateLibraryInput,
  CreateLibraryResult,
  ScanQueuedResult,
} from './api/admin/libraries';
export { AdminSettingsApi, SETTINGS_SECRET_MASK } from './api/admin/settings';
export type { SecretStatus, SettingsResponse, SettingsSaveResponse } from './api/admin/settings';
export { AdminMetadataSourcesApi } from './api/admin/metadata-sources';
export {
  AdminPluginsApi,
  PLUGIN_SECRET_MASK,
  pluginErrorCode,
  pluginValidationErrors,
} from './api/admin/plugins';
export type {
  Plugin,
  PluginDetail,
  PluginSettings,
  PluginSettingsSchema,
  PluginSettingDescriptor,
} from './api/admin/plugins';
export { AdminMaintenanceApi, MAINTENANCE_ENDPOINTS, MAINTENANCE_TASK_NAMES } from './api/admin/maintenance';
export type {
  MaintenanceTask,
  MaintenanceTaskName,
  MaintenanceTaskMode,
  MaintenanceJob,
  MaintenanceJobStatus,
  QueuedTaskResult,
  SyncTaskResult,
  ReapScanJobsData,
  ReapTranscodeJobsData,
  CleanupOrphanedStatsData,
  DedupePathsInput,
} from './api/admin/maintenance';
export { AdminHubDashboardApi } from './api/admin/hubDashboard';
export type { HubSummary, HubServersSummary, HubAuditEvent } from './api/admin/hubDashboard';
// Admin page-group composability (H0): the page registries + per-app builders.
// `buildAdminRoutes()` with no args is the byte-identical server set; the hub
// mounts `buildHubAdminRoutes()`. HubDashboardPage stays an unexported lazy chunk
// inside the registry (re-exporting it statically would defeat code-splitting).
export {
  buildAdminRoutes,
  adminMenu,
  buildServerAdminRoutes,
  buildHubAdminRoutes,
  commonAdminPages,
  serverAdminPages,
  hubAdminPages,
} from './app/admin';
export type { AdminPage } from './app/admin';
export { buildMediaQuery, buildMediaUrl } from './api/media-query';
// Player surface exports moved to @phlix/ui/player secondary entry
export { default as LoginForm } from './components/LoginForm.vue';
export { default as SignupForm } from './components/SignupForm.vue';
// S263 — avatar management, exported for the first time. This is the ONLY caller
// in src/ of `useAuthStore().uploadAvatar()` / `.deleteAvatar()`, which in turn
// are the only callers of `ApiClient.uploadAvatar()` / `.deleteAvatar()`. The
// component, the store methods and the client methods form one complete, fully
// covered vertical slice with no UI entry point — deleting the component would
// have orphaned the two layers beneath it, which is why this is unshipped work
// rather than dead code. Nothing else in src/ renders an avatar editor.
// Pinned by `src/index.test.ts` → "S263 — the newly exported components".
export { default as ProfileImageSettings } from './components/ProfileImageSettings.vue';
// NOTE (R6.1a): PlayerPage / LoginPage / SignupPage / SettingsPage are lazy route chunks
// mounted by `createPhlixApp` (see the built-in-pages note near MediaDetail) — not
// re-exported.
// NOTE (S-ui-shell-24 / phlix-ui-shell-008): the long-tail consumer pages below are
// exported as lazy `defineAsyncComponent` factories, not static re-exports. A static
// `export { default as X } from './pages/X.vue'` pulls each page's whole module graph
// into every host that imports ANY name from this barrel — the server/hub web-ui
// entries eagerly parsed all 28 pages just to register their `extraRoutes`. The
// factories keep the SAME named value exports (each wrapper is a valid route
// component; consumers mount them unchanged — the S324 SearchPage precedent proved
// the seam), while each page's real module now loads as its own chunk on first
// render. Census: zero static `from './pages/*.vue'` forms remain in this file
// (pinned by src/index.test.ts). The alternative arm — a `@phlix/ui/pages` subpath
// entry — was DECLINED: a second static bundle mints duplicate module identities for
// the shared stores/ApiClient, exactly the dual-entry caveat owner-gated in
// S-ui-player-34 (src/test/dist-build-gate.test.ts); consolidating that is an owner
// call, not this step.
// NOTE (H0): AuditLogsPage is intentionally NOT re-exported here — it is now a lazy
// chunk owned by the hub admin registry (`hubAdminPages` in app/admin.ts, mounted
// via `buildHubAdminRoutes`). A static re-export here would re-merge it into the
// main bundle (Rollup INEFFECTIVE_DYNAMIC_IMPORT) and defeat the code-split.
export const LibraryScanPage = defineAsyncComponent(() => import('./pages/LibraryScanPage.vue'));
export const MyServersPage = defineAsyncComponent(() => import('./pages/MyServersPage.vue'));
export const ServerDetailPage = defineAsyncComponent(() => import('./pages/ServerDetailPage.vue'));
export const FederationPage = defineAsyncComponent(() => import('./pages/FederationPage.vue'));
export const FederationSharesPage = defineAsyncComponent(() => import('./pages/FederationSharesPage.vue'));
export const ManageSharesPage = defineAsyncComponent(() => import('./pages/ManageSharesPage.vue'));
export const SharedWithMePage = defineAsyncComponent(() => import('./pages/SharedWithMePage.vue'));
export const RequestsPage = defineAsyncComponent(() => import('./pages/RequestsPage.vue'));
export const InviteLinksPage = defineAsyncComponent(() => import('./pages/InviteLinksPage.vue'));
export const AcceptInvitePage = defineAsyncComponent(() => import('./pages/AcceptInvitePage.vue'));
// S324: SearchPage is the ONE long-tail page that statically imports a deferred
// surface (MetadataMatchModal — the ⋯-menu "Edit metadata" host action this step
// wired). As a STATIC default re-export it pulled that ~56 KB chunk back into the
// eager entry (GAP 1 in dist-player-split.test.ts). Exporting it as a lazy factory
// keeps the same named export the server/hub consumers import for their /app/search
// extraRoute, moves the page (and the modal) into dynamically-loaded chunks, and
// EXTENDS the R6.1a built-in-pages precedent noted above — the first long-tail page
// exported as a lazy factory instead of a static re-export.
export const SearchPage = defineAsyncComponent(() => import('./pages/SearchPage.vue'));
export const SecuritySettingsPage = defineAsyncComponent(() => import('./pages/SecuritySettingsPage.vue'));
export const DeviceSessionsPage = defineAsyncComponent(() => import('./pages/DeviceSessionsPage.vue'));
export const MusicAlbumPage = defineAsyncComponent(() => import('./pages/MusicAlbumPage.vue'));
export const MusicArtistsPage = defineAsyncComponent(() => import('./pages/MusicArtistsPage.vue'));
export const MusicArtistPage = defineAsyncComponent(() => import('./pages/MusicArtistPage.vue'));
export const MusicTracksPage = defineAsyncComponent(() => import('./pages/MusicTracksPage.vue'));
export const MusicPlayerPage = defineAsyncComponent(() => import('./pages/MusicPlayerPage.vue'));
export const BooksPage = defineAsyncComponent(() => import('./pages/BooksPage.vue'));
export const BookDetailPage = defineAsyncComponent(() => import('./pages/BookDetailPage.vue'));
export const BookReaderPage = defineAsyncComponent(() => import('./pages/BookReaderPage.vue'));
export const AudiobooksPage = defineAsyncComponent(() => import('./pages/AudiobooksPage.vue'));
export const AudiobookDetailPage = defineAsyncComponent(() => import('./pages/AudiobookDetailPage.vue'));
export const AudiobookPlayerPage = defineAsyncComponent(() => import('./pages/AudiobookPlayerPage.vue'));
export const PhotoAlbumsPage = defineAsyncComponent(() => import('./pages/PhotoAlbumsPage.vue'));
export const PhotoAlbumPage = defineAsyncComponent(() => import('./pages/PhotoAlbumPage.vue'));
export const PhotoViewPage = defineAsyncComponent(() => import('./pages/PhotoViewPage.vue'));
export const PhotoSlideshowPage = defineAsyncComponent(() => import('./pages/PhotoSlideshowPage.vue'));

export { useAuthStore } from './stores/useAuthStore';

export { useMediaStore } from './stores/useMediaStore';
export type { SortField, SortOrder } from './stores/useMediaStore';
export { bindMediaStoreToRouter } from './composables/useMediaUrlSync';

export { useUserItemDataStore } from './stores/useUserItemDataStore';
export type { UserItemData } from './stores/useUserItemDataStore';

// S-ui-shell-08 (phlix-ui-shell-015): public reset-all seam. Host shells reach
// the account wipe via useAuthStore().resetAllForAccount(); these exports make
// the module-level detail cache itself reachable so embedders can assert/clear
// it without deep-importing a composable path.
export {
  MEDIA_CACHE_TTL_MS,
  getMediaItemCacheEntry,
  isMediaItemCacheFresh,
  cacheMediaItem,
  clearMediaItemCache,
} from './composables/useMediaItemCache';
export type { CachedMediaItem } from './composables/useMediaItemCache';

// S82 — self-service profiles: the active-profile store every profile-scoped read
// keys on, plus the API row/response types.
export { useProfileStore, ACTIVE_PROFILE_KEY, activeProfileStorageKey } from './stores/useProfileStore';
export type { OwnProfile, ProfileSettings } from './api/admin/users';

export { useLibrariesStore } from './stores/useLibrariesStore';
export { fetchLibraries, sortLibraries } from './api/libraries';
export type { LibrarySummary } from './api/libraries';

// Hub "current server" selection + the media-base resolution that points media
// browsing at the relay proxy for that server. `useApiBase` resolves the host's
// own base; `useMediaApiBase` resolves the (possibly proxied) media base.
export { useServerStore, CURRENT_SERVER_ID_KEY, CURRENT_SERVER_NAME_KEY } from './stores/useServerStore';
export {
    useConnectionStore,
    CONNECTION_API_BASE_KEY,
    CONNECTION_CONFIRMED_ORIGIN_KEY,
    normalizeBase,
    withScheme,
    isAllowedBase,
    isPrivateHost,
    isPlaintextPublic,
    originOf,
    probeServer,
} from './stores/useConnectionStore';
export { useApiBase, useMediaApiBase } from './composables/useApiBase';

// S241 — image URLs arrive inside JSON payloads as ROOT-RELATIVE server paths
// (`/api/v1/artwork/{id}?size=…&exp=…&sig=…`). Bound verbatim into `:src` they
// resolve against the DOCUMENT origin, which is right on the media server and
// wrong on the hub, where the payload came over the relay proxy for the selected
// server. Exposed so a host app resolves its own image bindings the same way the
// components do. Absolute CDN URLs pass through byte-for-byte.
export { useImageSrc } from './composables/useImageSrc';
export type { ImageSrcResolvers } from './composables/useImageSrc';
export { resolveImageSrc, resolveImageSrcset, isRewritableImagePath } from './utils/imageSrc';

// Article-aware title sorting (mirror of the server's SortTitle): file "The Plot"
// under P. Exposed so hosts can sort/group local lists the same way the server does.
export {
  stripLeadingArticle,
  compareByStrippedTitle,
  SORT_TITLE_ARTICLES,
} from './utils/sortTitle';

// Pluralisation (S134). ONE Intl.PluralRules-backed mechanism for every plural
// noun; exposed so a host app pluralises the same way the components do, and so a
// consumer supplying `PhlixAppConfig.messages` in another language can reuse the
// same category model rather than re-deriving it.
export {
  plural,
  pluralize,
  pluralCount,
  pluralCategory,
  selectPluralTemplate,
  isPluralTemplate,
  PLURAL_CATEGORIES,
} from './utils/plural';
export type { PluralCategory, PluralForms, PluralOptions } from './utils/plural';

// Debounce (S519 / AD-16). ONE trailing-fire primitive so every debounced control
// shares the "one timer source, discard superseded fires" discipline instead of
// hand-rolling its own clearTimeout/setTimeout pair; the requests portal builds its
// 400–600 ms search on it.
export { debounce, REQUEST_SEARCH_DEBOUNCE_MS } from './utils/debounce';
export type { Debounced } from './utils/debounce';

// M-UI-11 sink-census guard. THE allow-list sanitizer for wire-supplied link
// destinations; every in-package `:href`/`window.open` sink binds through it
// (mechanically enforced by eslint-rules/no-raw-wire-href.cjs over src/**).
// Exposed so a host app resolves its OWN anchors the same way the components
// do — tizen/windows/server/hub surfaces that render remote URLs (plugin
// catalogs, helpLinks, peer-advertised server URLs) reuse this guard rather
// than re-deriving a weaker list per client.
export { safeHref } from './utils/safeHref';

export { useToastStore } from './stores/useToastStore';
export type { Toast, ToastInput, ToastTone, ToastAction } from './stores/useToastStore';

export { usePreferencesStore, readStoredPreferences, hasStoredPreferences, DEFAULT_PREFERENCES, DEFAULT_CAPTION_STYLE } from './stores/usePreferencesStore';
export type { Preferences, ThemeName, Density, MotionPref, ViewMode, FilterPreset, CaptionStyle, CaptionSize, CaptionBackground, CaptionEdge } from './stores/usePreferencesStore';
export { useSettingsPrefsStore } from './stores/useSettingsPrefs';
export type { SettingsPrefsState } from './stores/useSettingsPrefs';
export { usePlayerStore, RESUME_MIN_SECONDS, RESUME_MAX_RATIO } from './stores/usePlayerStore';
export type { MediaSessionHandlers, PlayerCommand } from './stores/usePlayerStore';

// TV / remote spatial-focus engine (opt-in; no-op on desktop).
export { useSpatialNav } from './composables/useSpatialNav';
export type { SpatialNavOptions, SpatialNavHandle } from './composables/useSpatialNav';
export { bestCandidate, rectCenter } from './composables/spatial-nav';
export type { Dir, Rect, Candidate } from './composables/spatial-nav';
// S-ui-once-13 (phlix-ui-once-017) — the exported DOM contract. The focus-trap
// surface attribute (tizen's TV back-button locates closeable overlays by it;
// see the module-header note in './components/ui/useFocusTrap') and the theme
// module's TV-mode attribute are cross-repo wire truth: consumers IMPORT them
// instead of re-declaring private details. Named explicitly at the root — the
// PageHint law: transitive star reachability is not a public contract.
export { FOCUS_TRAP_ATTR, OVERLAY_CLOSE_ATTR } from './components/ui/useFocusTrap';
export type { InitialFocusTarget } from './components/ui/useFocusTrap';
export { THEME_TV_ATTR } from './composables/useTheme';
export { focusable, installFocusable, focusableRegistry, setSpatialStampsEnabled, spatialStampsEnabled } from './directives/focusable';
export type { FocusableOptions } from './directives/focusable';
export { useCommandStore, fuzzyScore, matchCommand } from './stores/useCommandStore';
export type { Command } from './stores/useCommandStore';
// NOTE (R6.1b): CommandPalette is NOT re-exported — the shell (`PhlixApp`) lazy-loads it
// via `defineAsyncComponent` on first open so its chunk stays out of the initial bundle;
// a static re-export would re-merge it into the main chunk (INEFFECTIVE_DYNAMIC_IMPORT).
// The always-on ⌘K hotkey that opens it is the exported `useCommandPaletteHotkey`.
export { useCommandPaletteHotkey } from './composables/useCommandPaletteHotkey';
export { useTheme, applyStoredThemeEarly } from './composables/useTheme';
// Server/plugin themes (S86). The allowlist + value grammar are exported so a
// host app (or a native client) can apply a theme through the SAME checks the
// SPA uses, rather than reimplementing them looser.
export {
  BUILT_IN_THEME_IDS,
  THEME_TOKEN_ALLOWLIST,
  THEME_CACHE_KEY,
  // S-shell-041: THEME_CACHE_KEY is the UNSUFFIXED base — the boot cache is
  // scoped per server origin, so a host that reads or clears it directly must
  // resolve the live key and bind the origin, exactly like the SPA does.
  themeCacheKey,
  setThemeCacheOrigin,
  themeCacheScopeFor,
  MAX_EXTENDS_DEPTH,
  isBuiltInThemeId,
  isAllowedThemeToken,
  isSafeThemeTokenValue,
  sanitizeThemeTokens,
  normalizeServerTheme,
  resolveThemeTokens,
  resolveThemeBase,
  activeThemeStyle,
  applyThemeTokens,
  clearThemeTokens,
  readCachedTheme,
  writeCachedTheme,
  FOCUS_RING_MIN_CONTRAST,
  RING_GROUND_KEYS,
  parseThemeColor,
  compositedContrastOver,
  focusRingLawViolation,
} from './composables/themeTokens';
export type { BuiltInThemeId, ServerTheme, ActiveThemeStyle, ParsedThemeColor } from './composables/themeTokens';
export { useThemesStore } from './stores/useThemesStore';
export { fetchThemes } from './api/themes';
export { useOnline } from './composables/useOnline';
// The shared ticking clock behind relative "X ago" labels (S-admin-037): one
// module-level interval, refcounted by consumers, cleared on last unmount.
export { useNow, NOW_TICK_MS } from './composables/useNow';
export { usePrefetch } from './composables/usePrefetch';
export { usePreconnect } from './composables/usePreconnect';
export type { UsePreconnectOptions } from './composables/usePreconnect';
export { useResumeSync } from './composables/useResumeSync';
export type { UseResumeSync } from './composables/useResumeSync';
export { useResumeReporter } from './composables/useResumeReporter';
export type { UseResumeReporter } from './composables/useResumeReporter';
// phlix-ui__once::S-once-046 (finding ui-once-073) — the idle screensaver seam.
// The composable is the arm (a host that owns its own chrome mounts the clock and
// renders whatever takeover it likes); the pure core is the decision, exported so
// a client shell can reuse the SAME clamp/predicate/slideshow math instead of
// re-deriving it. Neither export is a `defineAsyncComponent(` factory: the barrel
// census in `index.test.ts` pins that count, and the takeover SFC stays behind
// PhlixApp.vue's own lazy edge so its photos-API + ambient-art imports never
// touch the boot chunk.
export { useIdleScreensaver } from './composables/useIdleScreensaver';
export type { UseIdleScreensaver } from './composables/useIdleScreensaver';
export {
  clampScreensaverDelay,
  elapsedSince,
  formatIdleDelay,
  hasPlayingMedia,
  IDLE_ACTIVITY_EVENTS,
  isEditableFocusTarget,
  nextSlideIndex,
  SCREENSAVER_DEFAULT_DELAY_SECONDS,
  SCREENSAVER_MAX_DELAY_SECONDS,
  SCREENSAVER_MIN_DELAY_SECONDS,
  SCREENSAVER_POLL_MS,
  SCREENSAVER_SLIDE_REQUEST_SECONDS,
  screensaverHostEnabled,
  shouldEngage,
  slideshowIntervalMs,
} from './components/screensaver/idle';
export type {
  FocusTargetLike,
  IdleEngageGate,
  MediaElementLike,
  MediaQueryDocumentLike,
} from './components/screensaver/idle';
export { deriveAccentVars } from '@phlix/tokens';
// Per-route page titles (U1) — `setPageTitle`/`usePageTitle` write the canonical
// `"<title> · Phlix"` document title; `setAppName`/`formatPageTitle` are exposed
// for hosts that set a custom wordmark and for inspection/tests.
export {
  usePageTitle,
  setPageTitle,
  setAppName,
  formatPageTitle,
} from './composables/usePageTitle';

// i18n-readiness seam (R6.5c) — English defaults + a deep-partial override map.
// Consumers translate via `useMessages().t('group.key')`; override strings through
// `PhlixAppConfig.messages`. `createTranslator`/`mergeMessages`/`DEFAULT_MESSAGES`
// are exposed for non-component contexts and inspection.
export { useMessages } from './composables/useMessages';
export type { UseMessages } from './composables/useMessages';
export { DEFAULT_MESSAGES, createTranslator, mergeMessages } from './i18n/messages';
export type {
  PhlixMessages,
  PhlixMessagesConfig,
  MessageGroup,
  MessageKey,
  TranslateParams,
  Translate,
} from './i18n/messages';

// Locale bundles (i18n build-out, phlix-ui-shell-009 loader seam): COMPLETE
// translations of DEFAULT_MESSAGES for es/fr/de/it/pt_BR/ja live in their own
// modules and are NO LONGER re-exported statically from this barrel — the six
// catalogs leave the entry graph, each becoming its own dynamic chunk. Hosts
// load one by tag and pass it as `PhlixAppConfig.messages` unchanged:
//   const messages = await loadLocaleMessages('ja')
//   createPhlixApp({ ..., messages })
// BREAKING (S-ui-shell-25): the former static per-locale exports and the
// tag→bundle data registry are removed from the root barrel; deep file
// imports (e.g. '@phlix/ui/dist/i18n/locales/ja.js') were never stable API —
// consumers pinning them should move to the loader seam at the next tag.
export {
  LOCALE_LOADERS,
  LOCALE_CODES,
  isPhlixLocaleCode,
  loadLocaleMessages,
} from './i18n/locales';
export type { PhlixLocaleCode, LocaleLoader } from './i18n/locales';

// Error-code catalog (UI W4, error-code doctrine): wire codes from the
// `@phlix/contracts` registry localize client-side through these complete
// per-locale maps — deliberately SEPARATE from DEFAULT_MESSAGES so registry
// churn never breaks the `satisfies PhlixMessages` bundle pins downstream.
// `errorCodeMessage(code, locale?, fallback?)` resolves locale catalog → en →
// caller fallback (server debug text) → generic label; it never throws.
// The six translated catalogs ride a loader seam (phlix-ui-shell-026), the
// same shape as `loadLocaleMessages` above: sync access resolve English until
// a host primes a locale with `await loadErrorCatalog(tag)`.
export {
  ERROR_MESSAGES,
  ERROR_TITLES,
  GENERIC_ERROR_MESSAGE,
  errorCodeMessage,
  errorCodeTitle,
  isRegisteredErrorCode,
  ERROR_CATALOG_LOADERS,
  ERROR_CATALOG_CODES,
  loadErrorCatalog,
  isErrorCatalogLoaded,
  isPhlixErrorLocaleCode,
} from './i18n/errors';
export type {
  PhlixErrorLocale,
  PhlixErrorCatalog,
  ErrorCatalogLoader,
} from './i18n/errors';

// fix(ci): the token CSS must ride the barrel as a DIRECT side-effect import.
// `export * from './tokens'` alone no longer survives the build: src/tokens/index.ts
// has zero named exports and package.json declares `sideEffects: ["*.css"]`
// (S-ui-shell-23), so once S-ui-shell-24 lazy-factory shrank the barrel's eager
// graph, rollup pruned the .ts holder module and took @phlix/tokens/style.css and
// src/tokens/tv.css with it — `--text`, `--safe-area-*` and the `[data-tv]` control
// scale vanished from dist/style.css (the built-bundle contract tests S232/
// M-UI-29/S-ui-shell-34/S-ui-pages-48/S419 caught exactly that). Importing the
// .css files here matches the sideEffects pattern, so they are always included.
import '@phlix/tokens/style.css';
import './tokens/tv.css';
export * from './tokens';
