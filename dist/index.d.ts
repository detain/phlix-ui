/**
 * The package barrel — the public surface of @phlix/ui: every export a host app consumes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
export { createPhlixApp } from './app/createPhlixApp';
export { phlixUiVersion } from './version';
export { mcpTokensMenuItem, MCP_TOKENS_ROUTE_NAME, MCP_TOKENS_ROUTE_PATH } from './app/createPhlixApp';
export { ROUTER_BASE_DEFAULT, PLAYER_ROUTE_PATH } from './app/createPhlixApp';
export type { PhlixAppConfig, MenuItem, BrandingConfig, HomeRow, ConnectCandidate } from './app/types';
export { default as PhlixApp } from './app/PhlixApp.vue';
export { default as AppLayout } from './app/AppLayout.vue';
export { ApiClient, isTmdbUnconfigured, TMDB_UNCONFIGURED_CODE, setDefaultApiHeaders, getDefaultApiHeaders, setDefaultTokenStore, resetCookieSessionProbe, MUSIC_PAGE_SIZE, getApi, } from './api/client';
export { LocalStorageTokenStore, CookieTokenStore, resolveTokenStoreMode } from './api/tokenStore';
export type { TokenStore, TokenStoreMode, AuthUser, CookieSessionVerdict } from './api/client';
export { openHubRelayConnection, closeHubRelayConnection, getHubRelaySocket, parsePendingCommandFrame, buildHubRelayUrl, HUB_SYNC_PLAY_PORT, setHubRelayCustodyStarveListener, isHubRelayCustodyStarved, } from './api/hubRelay';
export type { HubRelayConfig, PendingPlayMediaCommand, HubRelayStatus } from './api/hubRelay';
export type { MatchType, MatchCandidate, MatchSearchResult, MatchSearchParams, MatchApplyInput, MatchApplyResult, FavoritesResult, MatchContext, SubtitleCandidate, SubtitleDownloadPayload, SubtitleDownloadResult, MusicPageParams, MusicArtistsResult, MusicAlbumsResult, MusicTracksResult, } from './api/client';
export { ApiError, NetworkError, TimeoutError, errMessage, isOffline } from './api/errors';
export type { MediaItem } from './types/media-item';
export type { BookProgress, BookChapter, BookMetadata, BookListItem, BookDetail, BooksResponse, BookResponse, BookReaderResponse, BookProgressResponse, SaveBookProgressInput, } from './types/book';
export type { AudiobookChapter, AudiobookMetadata, AudiobookListItem, AudiobookDetail, AudiobookProgress, AudiobooksResponse, AudiobookResponse, AudiobookReaderResponse, AudiobookProgressResponse, SaveAudiobookProgressInput, } from './types/audiobook';
export type { MusicArtist, MusicAlbum, MusicTrack } from './types/music';
export type { LibraryQuery, LibraryQueryParams } from './types/library-query';
export type { ProviderPriority, GenresMode } from './types/server-settings';
export { default as Icon } from './components/Icon.vue';
export type { IconName } from './components/Icon.vue';
export { default as AppBackdrop } from './components/AppBackdrop.vue';
export * from './components/ui';
export { default as PageHint } from './components/ui/PageHint.vue';
export { default as MediaCard } from './components/MediaCard.vue';
export { default as ThumbRating } from './components/ThumbRating.vue';
export { default as RatingBadge } from './components/RatingBadge.vue';
export { default as UserRatingPicker } from './components/UserRatingPicker.vue';
export { default as MediaGrid } from './components/MediaGrid.vue';
export { default as MediaRow } from './components/MediaRow.vue';
export { default as MediaHomeRow } from './components/HomeRow.vue';
export declare const MediaDetail: import("vue").DefineComponent<{
    item: import(".").MediaItem;
    resumeSeconds?: number | null;
    similar?: import(".").MediaItem[];
    similarLoading?: boolean;
    showBack?: boolean;
    canMatch?: boolean;
    chipsClickable?: boolean;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    match: (item: import("./types/media-item").MediaDetail) => any;
    play: (item: import("./types/media-item").MediaDetail) => any;
    info: (item: import("./types/media-item").MediaDetail) => any;
    refresh: (item: import("./types/media-item").MediaDetail) => any;
    remove: (item: import("./types/media-item").MediaDetail) => any;
    back: () => any;
    resume: (item: import("./types/media-item").MediaDetail) => any;
    watchlist: (item: import("./types/media-item").MediaDetail) => any;
    "mark-watched": (item: import("./types/media-item").MediaDetail) => any;
    "choose-poster": (item: import("./types/media-item").MediaDetail) => any;
    "edit-metadata": (item: import("./types/media-item").MediaDetail) => any;
    "explore-data": (item: import("./types/media-item").MediaDetail) => any;
    actor: (name: string) => any;
    genre: (name: string) => any;
    company: (name: string) => any;
}, string, import("vue").PublicProps, Readonly<{
    item: import(".").MediaItem;
    resumeSeconds?: number | null;
    similar?: import(".").MediaItem[];
    similarLoading?: boolean;
    showBack?: boolean;
    canMatch?: boolean;
    chipsClickable?: boolean;
}> & Readonly<{
    onMatch?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    onPlay?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    onInfo?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    onRefresh?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    onRemove?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    onBack?: (() => any) | undefined;
    onResume?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    onWatchlist?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    "onMark-watched"?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    "onChoose-poster"?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    "onEdit-metadata"?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    "onExplore-data"?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
    onActor?: ((name: string) => any) | undefined;
    onGenre?: ((name: string) => any) | undefined;
    onCompany?: ((name: string) => any) | undefined;
}>, {
    canMatch: boolean;
    resumeSeconds: number | null;
    similar: import("./types/media-item").MediaDetail[];
    similarLoading: boolean;
    showBack: boolean;
    chipsClickable: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const MetadataMatchModal: import("vue").DefineComponent<{
    modelValue: boolean;
    item: import(".").MediaItem | null;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    "update:modelValue": (v: boolean) => any;
    applied: (item: import("./types/media-item").MediaDetail) => any;
}, string, import("vue").PublicProps, Readonly<{
    modelValue: boolean;
    item: import(".").MediaItem | null;
}> & Readonly<{
    "onUpdate:modelValue"?: ((v: boolean) => any) | undefined;
    onApplied?: ((item: import("./types/media-item").MediaDetail) => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const FilterBar: import("vue").DefineComponent<{
    searchDebounce?: number;
    sticky?: boolean;
    showArtistSort?: boolean;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    change: () => any;
}, string, import("vue").PublicProps, Readonly<{
    searchDebounce?: number;
    sticky?: boolean;
    showArtistSort?: boolean;
}> & Readonly<{
    onChange?: (() => any) | undefined;
}>, {
    sticky: boolean;
    searchDebounce: number;
    showArtistSort: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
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
export { AdminLogsApi, ALL_LOGS } from './api/admin/logs';
export type { LogFile, LogTail, LogTailAll } from './api/admin/logs';
export { AdminDashboardApi } from './api/admin/dashboard';
export type { NowPlayingItem, TopUser, TopMedia, StorageSummary, ActivityEvent, } from './api/admin/dashboard';
export { AdminUsersApi, RATING_LABELS, RATING_MAX, RATING_OPTIONS, RATING_WRITE_ORDER, RATING_RANKS, ratingWriteIndex, normalizeRatingCode, resolveRatingCode, ratingDisplayLabel, DEFAULT_THROTTLE_BPS, THROTTLE_BPS_OPTIONS, THROTTLE_BPS_LEVELS, PROFILE_LAST_ERROR_CODE, PROFILE_LAST_ERROR_TEXT, } from './api/admin/users';
export type { User, CreateUserInput, UpdateUserInput, Profile, RatingCode, CreateProfileInput, UpdateProfileInput, UserBandwidth, SetQuotaInput, LastProfileConflictBody, } from './api/admin/users';
export { AdminWebhooksApi, WEBHOOK_EVENT_CATEGORIES, SUBSCRIBABLE_EVENTS } from './api/admin/webhooks';
export type { Webhook, CreateWebhookInput, UpdateWebhookInput, TestResult } from './api/admin/webhooks';
export { AdminServicesApi } from './api/admin/services';
export type { TraktStatus, TraktDisconnectResult, LastfmStatus, LastfmDisconnectResult, } from './api/admin/services';
export { AdminIntegrationsApi } from './api/admin/integrations';
export type { ArrSyncStatus, ArrSyncTriggerResult, ArrSyncEnableResult, AuthProvider, EnableProviderResult, DisableProviderResult, OidcSettings, SaveOidcInput, LdapSettings, SaveLdapInput, LdapTestResult, } from './api/admin/integrations';
export { AdminBackupApi } from './api/admin/backup';
export type { Backup, CreateBackupInput, CreateBackupResult, UpdateScheduleInput, ScheduleData, UpdateScheduleResult, } from './api/admin/backup';
export { AdminCastApi } from './api/admin/cast';
export type { CastDevice, CastPlaybackState, AirPlayDevice, AirPlayPlaybackState, CastActionResult, } from './api/admin/cast';
export { listCastDevices, listRokuDevices, listAirPlayDevices, listDlnaRenderers, takeOverCast, playCast, pauseCast, seekCast, stopCast, sendToRoku, startAirPlay, playAirPlay, pauseAirPlay, stopAirPlay, startDlna, pauseDlna, seekDlna, stopDlna, MalformedCastEnvelopeError, } from './api/cast';
export type { DlnaRenderer, CastSession } from './api/cast';
export { AdminDlnaServerApi } from './api/admin/dlnaServer';
export type { DlnaServerStatus, DlnaServerActionResult } from './api/admin/dlnaServer';
export { AdminRemoteAccessApi } from './api/admin/remoteAccess';
export type { HubStatus, HubPairResponse, HubPollResponse, HubHeartbeatResponse, SubdomainStatus, SubdomainClaimResponse, RelayStatus, RelayPingResponse, PortForwardStatus, HostnameCandidate, PortForwardCandidatesResponse, RemoteAccessAck, } from './api/admin/remoteAccess';
export { AdminLiveTvApi } from './api/admin/liveTv';
export type { Tuner, Channel, Program, Recording, SeriesRule, TunerUpdate, GuideParams, CreateRecordingInput, CreateSeriesRuleInput, } from './api/admin/liveTv';
export { AdminCollectionsApi } from './api/admin/collections';
export type { Collection, MediaItem as CollectionMediaItem, CreateCollectionInput, UpdateCollectionInput, } from './api/admin/collections';
export { AdminHistoryApi } from './api/admin/history';
export type { RecentlyWatchedItem, RecentlyWatchedResponse } from './api/admin/history';
export { AdminSyncPlayApi } from './api/admin/syncPlay';
export type { SyncPlayGroup, SyncPlayMember, SyncPlayPlaybackState, SyncPlayQueueItem, SyncPlayGroupState, CreateGroupInput, JoinGroupInput, } from './api/admin/syncPlay';
export { AdminLibrariesApi, LIBRARY_TYPES, SCAN_JOB_TYPES } from './api/admin/libraries';
export type { Library, LibraryType, ScanJob, ScanJobType, CreateLibraryInput, UpdateLibraryInput, CreateLibraryResult, ScanQueuedResult, } from './api/admin/libraries';
export { AdminSettingsApi, SETTINGS_SECRET_MASK } from './api/admin/settings';
export type { SecretStatus, SettingsResponse, SettingsSaveResponse } from './api/admin/settings';
export { AdminMetadataSourcesApi } from './api/admin/metadata-sources';
export { AdminPluginsApi, PLUGIN_SECRET_MASK, pluginErrorCode, pluginValidationErrors, } from './api/admin/plugins';
export type { Plugin, PluginDetail, PluginSettings, PluginSettingsSchema, PluginSettingDescriptor, } from './api/admin/plugins';
export { AdminMaintenanceApi, MAINTENANCE_ENDPOINTS, MAINTENANCE_TASK_NAMES } from './api/admin/maintenance';
export type { MaintenanceTask, MaintenanceTaskName, MaintenanceTaskMode, MaintenanceJob, MaintenanceJobStatus, QueuedTaskResult, SyncTaskResult, ReapScanJobsData, ReapTranscodeJobsData, CleanupOrphanedStatsData, DedupePathsInput, } from './api/admin/maintenance';
export { AdminHubDashboardApi } from './api/admin/hubDashboard';
export type { HubSummary, HubServersSummary, HubAuditEvent } from './api/admin/hubDashboard';
export { buildAdminRoutes, adminMenu, buildServerAdminRoutes, buildHubAdminRoutes, commonAdminPages, serverAdminPages, hubAdminPages, } from './app/admin';
export type { AdminPage } from './app/admin';
export { buildMediaQuery, buildMediaUrl } from './api/media-query';
export { default as LoginForm } from './components/LoginForm.vue';
export { default as SignupForm } from './components/SignupForm.vue';
export { default as ProfileImageSettings } from './components/ProfileImageSettings.vue';
export declare const LibraryScanPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const MyServersPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const ServerDetailPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
    id: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
    id: string;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const FederationPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const FederationSharesPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const ManageSharesPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const SharedWithMePage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const RequestsPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const InviteLinksPage: import("vue").DefineComponent<{
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const AcceptInvitePage: import("vue").DefineComponent<{
    token: string;
    client?: import(".").ApiClient;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    token: string;
    client?: import(".").ApiClient;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const SearchPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const SecuritySettingsPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const DeviceSessionsPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const MusicAlbumPage: import("vue").DefineComponent<{
    name: string;
    artist?: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    name: string;
    artist?: string;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const MusicArtistsPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const MusicArtistPage: import("vue").DefineComponent<{
    name: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    name: string;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const MusicTracksPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const MusicPlayerPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const BooksPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const BookDetailPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const BookReaderPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const AudiobooksPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const AudiobookDetailPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const AudiobookPlayerPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const PhotoAlbumsPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const PhotoAlbumPage: import("vue").DefineComponent<{
    id: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    id: string;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const PhotoViewPage: import("vue").DefineComponent<{
    id: string;
}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{
    id: string;
}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
export declare const PhotoSlideshowPage: import("vue").DefineComponent<{}, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<{}> & Readonly<{}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export { useAuthStore } from './stores/useAuthStore';
export { useMediaStore } from './stores/useMediaStore';
export type { SortField, SortOrder } from './stores/useMediaStore';
export { bindMediaStoreToRouter } from './composables/useMediaUrlSync';
export { useUserItemDataStore } from './stores/useUserItemDataStore';
export type { UserItemData } from './stores/useUserItemDataStore';
export { MEDIA_CACHE_TTL_MS, getMediaItemCacheEntry, isMediaItemCacheFresh, cacheMediaItem, clearMediaItemCache, } from './composables/useMediaItemCache';
export type { CachedMediaItem } from './composables/useMediaItemCache';
export { useProfileStore, ACTIVE_PROFILE_KEY, activeProfileStorageKey } from './stores/useProfileStore';
export type { OwnProfile, ProfileSettings } from './api/admin/users';
export { useLibrariesStore } from './stores/useLibrariesStore';
export { fetchLibraries, sortLibraries } from './api/libraries';
export type { LibrarySummary } from './api/libraries';
export { useServerStore, CURRENT_SERVER_ID_KEY, CURRENT_SERVER_NAME_KEY } from './stores/useServerStore';
export { useConnectionStore, CONNECTION_API_BASE_KEY, CONNECTION_CONFIRMED_ORIGIN_KEY, normalizeBase, withScheme, isAllowedBase, isPrivateHost, isPlaintextPublic, originOf, probeServer, } from './stores/useConnectionStore';
export { useApiBase, useMediaApiBase } from './composables/useApiBase';
export { useImageSrc } from './composables/useImageSrc';
export type { ImageSrcResolvers } from './composables/useImageSrc';
export { resolveImageSrc, resolveImageSrcset, isRewritableImagePath } from './utils/imageSrc';
export { stripLeadingArticle, compareByStrippedTitle, SORT_TITLE_ARTICLES, } from './utils/sortTitle';
export { plural, pluralize, pluralCount, pluralCategory, selectPluralTemplate, isPluralTemplate, PLURAL_CATEGORIES, } from './utils/plural';
export type { PluralCategory, PluralForms, PluralOptions } from './utils/plural';
export { debounce, REQUEST_SEARCH_DEBOUNCE_MS } from './utils/debounce';
export type { Debounced } from './utils/debounce';
export { safeHref } from './utils/safeHref';
export { useToastStore } from './stores/useToastStore';
export type { Toast, ToastInput, ToastTone, ToastAction } from './stores/useToastStore';
export { usePreferencesStore, readStoredPreferences, hasStoredPreferences, DEFAULT_PREFERENCES, DEFAULT_CAPTION_STYLE } from './stores/usePreferencesStore';
export type { Preferences, ThemeName, Density, MotionPref, ViewMode, FilterPreset, CaptionStyle, CaptionSize, CaptionBackground, CaptionEdge } from './stores/usePreferencesStore';
export { useSettingsPrefsStore } from './stores/useSettingsPrefs';
export type { SettingsPrefsState } from './stores/useSettingsPrefs';
export { usePlayerStore, RESUME_MIN_SECONDS, RESUME_MAX_RATIO } from './stores/usePlayerStore';
export type { MediaSessionHandlers, PlayerCommand } from './stores/usePlayerStore';
export { useSpatialNav } from './composables/useSpatialNav';
export type { SpatialNavOptions, SpatialNavHandle } from './composables/useSpatialNav';
export { bestCandidate, rectCenter } from './composables/spatial-nav';
export type { Dir, Rect, Candidate } from './composables/spatial-nav';
export { FOCUS_TRAP_ATTR, OVERLAY_CLOSE_ATTR } from './components/ui/useFocusTrap';
export type { InitialFocusTarget } from './components/ui/useFocusTrap';
export { THEME_TV_ATTR } from './composables/useTheme';
export { focusable, installFocusable, focusableRegistry, setSpatialStampsEnabled, spatialStampsEnabled } from './directives/focusable';
export type { FocusableOptions } from './directives/focusable';
export { useCommandStore, fuzzyScore, matchCommand } from './stores/useCommandStore';
export type { Command } from './stores/useCommandStore';
export { useCommandPaletteHotkey } from './composables/useCommandPaletteHotkey';
export { useTheme, applyStoredThemeEarly } from './composables/useTheme';
export { BUILT_IN_THEME_IDS, THEME_TOKEN_ALLOWLIST, THEME_CACHE_KEY, themeCacheKey, setThemeCacheOrigin, themeCacheScopeFor, MAX_EXTENDS_DEPTH, isBuiltInThemeId, isAllowedThemeToken, isSafeThemeTokenValue, sanitizeThemeTokens, normalizeServerTheme, resolveThemeTokens, resolveThemeBase, activeThemeStyle, applyThemeTokens, clearThemeTokens, readCachedTheme, writeCachedTheme, FOCUS_RING_MIN_CONTRAST, RING_GROUND_KEYS, parseThemeColor, compositedContrastOver, focusRingLawViolation, } from './composables/themeTokens';
export type { BuiltInThemeId, ServerTheme, ActiveThemeStyle, ParsedThemeColor } from './composables/themeTokens';
export { useThemesStore } from './stores/useThemesStore';
export { fetchThemes } from './api/themes';
export { useOnline } from './composables/useOnline';
export { useNow, NOW_TICK_MS } from './composables/useNow';
export { usePrefetch } from './composables/usePrefetch';
export { usePreconnect } from './composables/usePreconnect';
export type { UsePreconnectOptions } from './composables/usePreconnect';
export { useResumeSync } from './composables/useResumeSync';
export type { UseResumeSync } from './composables/useResumeSync';
export { useResumeReporter } from './composables/useResumeReporter';
export type { UseResumeReporter } from './composables/useResumeReporter';
export { useIdleScreensaver } from './composables/useIdleScreensaver';
export type { UseIdleScreensaver } from './composables/useIdleScreensaver';
export { clampScreensaverDelay, elapsedSince, formatIdleDelay, hasPlayingMedia, IDLE_ACTIVITY_EVENTS, isEditableFocusTarget, nextSlideIndex, SCREENSAVER_DEFAULT_DELAY_SECONDS, SCREENSAVER_MAX_DELAY_SECONDS, SCREENSAVER_MIN_DELAY_SECONDS, SCREENSAVER_POLL_MS, SCREENSAVER_SLIDE_REQUEST_SECONDS, screensaverHostEnabled, shouldEngage, slideshowIntervalMs, } from './components/screensaver/idle';
export type { FocusTargetLike, IdleEngageGate, MediaElementLike, MediaQueryDocumentLike, } from './components/screensaver/idle';
export { deriveAccentVars } from '@phlix/tokens';
export { usePageTitle, setPageTitle, setAppName, formatPageTitle, } from './composables/usePageTitle';
export { useMessages } from './composables/useMessages';
export type { UseMessages } from './composables/useMessages';
export { DEFAULT_MESSAGES, createTranslator, mergeMessages } from './i18n/messages';
export type { PhlixMessages, PhlixMessagesConfig, MessageGroup, MessageKey, TranslateParams, Translate, } from './i18n/messages';
export { LOCALE_LOADERS, LOCALE_CODES, isPhlixLocaleCode, loadLocaleMessages, } from './i18n/locales';
export type { PhlixLocaleCode, LocaleLoader } from './i18n/locales';
export { ERROR_MESSAGES, ERROR_TITLES, GENERIC_ERROR_MESSAGE, errorCodeMessage, errorCodeTitle, isRegisteredErrorCode, ERROR_CATALOG_LOADERS, ERROR_CATALOG_CODES, loadErrorCatalog, isErrorCatalogLoaded, isPhlixErrorLocaleCode, } from './i18n/errors';
export type { PhlixErrorLocale, PhlixErrorCatalog, ErrorCatalogLoader, } from './i18n/errors';
import '@phlix/tokens/style.css';
import './tokens/tv.css';
export * from './tokens';
