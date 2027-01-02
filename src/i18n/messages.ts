/**
 * i18n-readiness seam (R6.5c).
 *
 * A tiny, dependency-free message catalog + resolver. The package ships English
 * defaults; a consumer can override any adopted string through
 * `PhlixAppConfig.messages` (a deep-partial map). Omitting `messages` renders the
 * current English UI byte-for-byte — this is a purely additive seam, not a
 * localization framework. The Vue glue lives in `composables/useMessages.ts`.
 *
 * This module is pure (no Vue, no DOM) so it is SSR-safe and trivially unit-tested.
 *
 * Catalog shape is intentionally TWO levels — `group.key` — so the override type
 * and the `MessageKey` union stay simple and the merge is a single per-group spread.
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { isPluralTemplate, selectPluralTemplate } from '../utils/plural';

/**
 * English defaults for the adopted ("cut-line") end-user chrome: shared primitive
 * fallbacks, the app shell, the command palette + built-ins, auth (incl.
 * validation), and the Player surface. The swept member-facing pages — Browse,
 * Search, the MCP-token manager, and the detail/explore toast rails — are now
 * catalog-bound; the named-pages tripwire in `handCodedRails.test.ts` reddens
 * the suite if new inline English lands on SearchPage or McpTokensPage. Standing
 * carve-outs are NO LONGER prose-only: since S-pages-042 (ui-pages-058) each
 * carved page carries a `PHLIX-COPY-CARVEOUT` marker in its top comment and the
 * roster is pinned by census in `../pages/copySweepPins.test.ts` — a non-carved
 * page that grows a marker (or a carved page that quietly drops one) reddens the
 * suite. The class today: the photo/audiobook surfaces and the operator-facing
 * federation/shares/scan/requests/invite surfaces. The auth ENTRY pages
 * (login/signup) need no marker: they are thin hosts whose copy lives in
 * `components/LoginForm.vue` (measured 0 raw literals on disk; that component is
 * another review group's path). Markup-carrying slots (the PageHint class) stay
 * exempt from a full sweep for want of a rich-text catalog seam — but a
 * template-literal SENTENCE on a carved surface is NOT exempt: it converts to a
 * param key even there (S-pages-026 revealUse legs; S-pages-042 moved
 * FederationPage's peer confirm, AuditLogsPage's pager, PhotoSlideshowPage's
 * no-album body and McpTokensPage's hint paragraph). The operator-facing admin
 * pages are NO LONGER a carve-out: the owner
 * ruled the body-copy carve-out retired (S-admin-029, RULINGS.tsv 2026-12-28);
 * per-page adoption order and the live inventory are in `ADMIN_ADOPTION.md`
 * beside this file. Every key here is backed by a
 * real adoption site, except keys explicitly marked `@deprecated` (kept only so
 * the locale bundles' `satisfies` key identity stays whole; they render nothing).
 *
 * COPY LAW (review writer m4/m5 + copywriter m4, W-min187):
 *  1. Capitalization — sentence case everywhere, in the catalog and in inline
 *     page copy, except initialisms (MCP, HLS, DLNA, SyncPlay) and the brand
 *     theme names. Titles and headings are not exempt (R15 swept per-key; this
 *     is the per-surface declaration it always wanted).
 *  2. Typography — each locale ships its own typographic quote set: `’` and
 *     `“ ”` for English, `„ “` for German, and so on. No straight `'` or `"`
 *     inside any value, in any locale. Pinned by the tripwire walk in
 *     `locales.test.ts`.
 *  3. End punctuation — a complete status/error sentence carries a period;
 *     labels, titles and buttons never do (the M-UI-37 sweep + siblings).
 *
 * `satisfies` (not `as const`) keeps the value types as `string` — exactly what the
 * override type wants — while still narrowing the keys for `MessageKey`.
 */
export const DEFAULT_MESSAGES = {
  common: {
    retry: 'Retry',
    close: 'Close',
    dismiss: 'Dismiss',
    loading: 'Loading',
    notifications: 'Notifications',
    noMatches: 'No matches',
    // phlix-ui__design::S-design-016 — Select's empty-options fallback: an
    // option list that never had any entries (not a filter miss — noMatches).
    noOptions: 'No options',
    detailsUnavailable: 'Details for “{name}” aren’t available in this app.',
    // M12 (copywriter review): route-param guards render through the page-error
    // surface — user-facing sentences, not the old 'No media id provided' jargon.
    missingMediaId: 'No item was selected. Choose one from your library.',
    missingSeasonId: 'No season was selected. Choose one from the series page.',
    searchPlaceholder: 'Search…',
    selectPlaceholder: 'Select…',
    breadcrumb: 'Breadcrumb',
    // S-pages-042 (ui-pages-058): generic pagination chrome. AuditLogsPage's
    // pager shipped a raw `Page {{ page }} of {{ totalPages }}` template that
    // locked English word order on a carved-out surface; the sentence moves to
    // the catalog so a translator owns it. Mirrors the music.pageOf value.
    pageOf: 'Page {page} of {pages}',
    // S-ui-design-23 (design-027/028/050/051/052/054): one-liner chrome copy in
    // HelpPopover/PageHint/Switch/MediaRow/Sheet now routes through the catalog.
    help: 'Help',
    helpFor: 'Help for {field}',
    learnMore: 'Learn more',
    scrollLeft: 'Scroll left',
    scrollRight: 'Scroll right',
    toggle: 'Toggle',
    // S-ui-design-22 (design-026): shelf "see all" affordance.
    seeAll: 'See all',
    // phlix-ui__pages::S-pages-025 (ui-pages-032/041): the generic action chrome
    // the parental copy-sweep needed. These are page-independent verbs and
    // badges, so they join `common` rather than being re-minted per group;
    // period-less per copy law 3 (labels and buttons never carry one).
    edit: 'Edit',
    delete: 'Delete',
    remove: 'Remove',
    cancel: 'Cancel',
    create: 'Create',
    update: 'Update',
    notSet: 'Not set',
    notFound: 'Not found',
  },
  /**
   * phlix-ui-design-042 (S-design-030): HelpPopover chrome. The header fell
   * back to an inline 'Help' literal, bypassing the catalog the trigger name
   * has used since S-ui-design-23; the fallback now resolves here.
   */
  help: {
    /** Popover header when the consumer passes no `title` prop. */
    defaultTitle: 'Help',
  },
  /**
   * phlix-ui__design::S-design-042 (ui-design-058): Tabs chrome. A tablist
   * with no `label` prop rendered unnamed for screen readers; the fallback
   * now resolves here, the same posture as `help.defaultTitle`.
   */
  tabs: {
    /** Accessible name for the tablist when the consumer passes no `label` prop. */
    defaultLabel: 'Tabs',
  },
  /** Generic chrome for the shared ConfirmDialog (R13-05). */
  confirm: {
    title: 'Are you sure?',
    cancel: 'Cancel',
    confirm: 'Confirm',
  },
  /** R13-08: the honest terminal for the router catch-all. */
  notFound: {
    title: 'Page not found',
    description: 'The page you are looking for does not exist or has moved.',
    goHome: 'Go home',
  },
  /**
   * S-ui-design-46 (design-064): client-side failure chrome for user-facing
   * alert regions — mapped copy shown in place of raw transport text, which
   * stays console-only. This is NOT the wire-code catalog: server error codes
   * keep living in ./errors.ts.
   *
   * S-ui-shell-04 (phlix-ui-shell-014): the transport family grew timeout +
   * requestFailed so client-authored failure copy is never an English literal
   * spliced after a localized prefix — display sites resolve these keys with
   * t(), and the api layer names the catalog as its single source.
   */
  errors: {
    network: 'Couldn’t reach the server. Check your connection and try again.',
    timeout: 'The request timed out. Please try again.',
    requestFailed: 'Request failed.',
  },
  shell: {
    skipToContent: 'Skip to content',
    primaryNav: 'Primary navigation',
    openMenu: 'Open navigation menu',
    menu: 'Menu',
    openCommandPalette: 'Open command palette ({chord})',
    browse: 'Browse',
    explore: 'Explore',
    recommendations: 'For you',
    watchHistory: 'Watch history',
    settings: 'Settings',
    themeToggleLabel: 'Theme: {current} (switch to {next})',
    account: 'Account',
    accountNamed: 'Account: {name}',
    signOut: 'Sign out',
    signIn: 'Sign in',
    switchProfile: 'Switch profile',
    manageProfiles: 'Manage profiles',
    playlists: 'Playlists',
    parentalControls: 'Parental controls',
    // S-ui-shell-17 (phlix-ui-shell-019) — the chunk-load failure toast: the
    // status sentence carries the period, the one-tap button label never does.
    chunkLoadFailed: 'Couldn’t load a page. The app may have been updated.',
    reload: 'Reload',
    // S-ui-shell-16 (phlix-ui-shell-032) — the admin chrome's group prefix. The
    // separator lives HERE, not in code: resolveRouteTitle used to concatenate
    // `Admin · ${label}` with a hard-coded English prefix, so every locale saw
    // English chrome. Copy law: the frozen title-case display strings stay as-is
    // (adminLazy.test.ts/AdminLayout.test.ts pin them verbatim); the casing
    // normalization half of shell-025 is deferred with those pins' owners.
    navAdminGroup: 'Admin · {label}',
    // phlix-ui__once::S-once-042 (finding ui-once-067): the shell custody-starve
    // banner. `syncplay.cookieCustodyUnavailable` is the in-page rail's short
    // voice; this one is the shell's, so it names BOTH starved surfaces — the
    // watch-party socket and the hub-relay command socket ("Alexa, play X"
    // reaching the player) — since a cookie-class user hitting either needs to
    // know which capabilities the sign-in class cannot carry. Status sentence ⇒
    // period (copy law 3); names the cause, not a retry, because retrying a
    // custody property is theater (the canonical cure is the cross-target
    // server-minted WS ticket).
    custodyStarveBanner: 'Watch parties and play-on-this-device commands are unavailable under cookie sign-in.',
  },
  // S-ui-shell-16 (phlix-ui-shell-025/026) — the navigation chrome catalog:
  // admin sidebar/menu labels and the MCP-token manager entry. The admin
  // descriptors (src/app/admin.ts) store THESE keys; the builders resolve them
  // through the configured bundle at mount/menu-build time, so the admin chrome
  // localizes like every other t()-bound surface instead of shipping English.
  // Values repeat the established display strings verbatim (frozen-pin law,
  // see the shell.navAdminGroup note).
  //
  // phlix-ui__admin::S-admin-023 (finding ui-admin-030) — the nav-vs-h1
  // reconciliation. Five pairs disagreed with the page's own <h1>: Webhook
  // Logs/Webhook deliveries, Backup/Backups, Cast Devices/Cast devices, DLNA
  // Server/DLN server, Server Traffic/Server traffic. The resolved wording is
  // the SENTENCE-CASE form of the registry label ('Webhook logs', 'Backup',
  // 'Cast devices', 'DLNA server', 'Server traffic'), because the admin-heading
  // sentence-case law (UI-S23/admin-025) is an enforced gate
  // (pageTitles.test.ts scans every static admin h1-h4) while the nav values
  // are only pinned verbatim by test rosters, which rotate with them. The
  // pages keep their headings; WebhookLogsPage/BackupPage took the registry
  // WORD ('logs', singular 'Backup'), the other three already agreed. The
  // remaining Title Case nav values (Remote Access, Audit Logs, Request Queue,
  // …) are the deferred casing-normalization half of shell-025 and stay with
  // those pins' owners; the src/app/admin.ts roster that seeded the drift is
  // disclosed as the shell-wave root cause in the landing commit.
  nav: {
    admin: 'Admin',
    dashboard: 'Dashboard',
    users: 'Users',
    logs: 'Logs',
    webhooks: 'Webhooks',
    webhookLogs: 'Webhook logs',
    services: 'Services',
    integrations: 'Integrations',
    backup: 'Backup',
    castDevices: 'Cast devices',
    dlnaServer: 'DLNA server',
    remoteAccess: 'Remote Access',
    liveTv: 'Live TV / DVR',
    collections: 'Collections',
    watchHistory: 'Watch history',
    syncPlay: 'SyncPlay',
    libraries: 'Libraries',
    duplicates: 'Duplicates',
    plugins: 'Plugins',
    tasks: 'Tasks',
    transcoding: 'Transcoding',
    settings: 'Settings',
    serverTraffic: 'Server traffic',
    // ui-pages-057 (S-pages-042): sentence case per copy law §1 — the page's own
    // <h1> already read 'Audit logs'; the catalog value moved to match it.
    auditLogs: 'Audit logs',
    requestQueue: 'Request Queue',
    mcpTokens: 'MCP tokens',
  },
  // S82 — the Who's-watching gate + the self-service profiles surface.
  profiles: {
    whoIsWatching: "Who’s watching?",
    loading: 'Loading profiles…',
    active: 'Active',
    manageTitle: 'Manage profiles',
    manageHint: 'Pick a profile to switch to it, or rename and delete the ones you have.',
    use: 'Switch to',
    add: 'Add profile',
    rename: 'Rename',
    renameTooShort: 'Profile names need at least 3 characters.',
    delete: 'Delete',
    deleteConfirm: 'Delete “{name}”? This profile cannot be recovered.',
    save: 'Save',
    cancel: 'Cancel',
    deleteBlocked: 'The last profile on an account cannot be deleted.',
    empty: 'No profiles on this account yet.',
    avatarInvalidType: 'Select a PNG, JPEG, or WEBP image.',
    avatarTooLarge: 'That file is too large. The maximum size is 5 MB.',
    avatarUpdated: 'Avatar updated.',
    avatarUploadFailed: 'Couldn’t upload the avatar.',
    avatarRemoved: 'Avatar removed.',
    avatarRemoveFailed: 'Couldn’t remove the avatar.',
    pinTitle: 'Enter PIN',
    pinHint: 'Enter the PIN for “{name}” to continue.',
    pinLabel: 'PIN',
    pinUnlock: 'Unlock',
    // phlix-ui-shell-02 (finding phlix-ui-shell-002): the profile store's
    // failure copy. The store's five catch fallbacks plus its empty-id guard
    // used to be raw-English literals in `useProfileStore.ts`; they live here
    // now, verbatim, and the store resolves them through `t()` — the exposed
    // `errorCode` carries the wire code, falling back to these keys.
    loadError: 'Could not load your profiles.',
    switchError: 'Could not switch profiles.',
    unknownProfileError: 'Cannot switch to an unknown profile.',
    createError: 'Could not create the profile.',
    renameError: 'Could not rename the profile.',
    deleteError: 'Could not delete the profile.',
  },
  palette: {
    title: 'Command palette',
    placeholder: 'Type a command or search…',
    commands: 'Commands',
    recent: 'Recent',
    noResults: 'No matching commands',
    searchLibrary: 'Search library for “{query}”',
    goToBrowse: 'Go to Browse',
    goToSettings: 'Go to Settings',
    goToSecuritySettings: 'Go to Security settings',
    goToSessionSettings: 'Go to Sessions',
    themeNocturne: 'Theme: Nocturne',
    themeDaylight: 'Theme: Daylight',
    themeMidnight: 'Theme: Midnight',
    toggleDensity: 'Toggle density',
    toggleReducedMotion: 'Toggle reduced motion',
    toggleAtmosphere: 'Toggle atmosphere',
    resetPreferences: 'Reset preferences',
    groupNavigation: 'Navigation',
    groupTheme: 'Theme',
    groupPreferences: 'Preferences',
  },
  auth: {
    // Card chrome
    loginEyebrow: 'Member access',
    loginTitle: 'Welcome back',
    loginSubtitle: 'Sign in to continue to your cinema.',
    signupEyebrow: 'Now showing',
    signupTitle: 'Create your account',
    signupSubtitle: 'Your private cinema, anywhere.',
    // Fields
    email: 'Email',
    emailPlaceholder: 'you@example.com',
    password: 'Password',
    passwordPlaceholder: 'Your password',
    passwordSignupPlaceholder: 'At least 8 characters',
    username: 'Username',
    usernamePlaceholder: 'Your username',
    usernameOrEmail: 'Username or email',
    usernameOrEmailPlaceholder: 'you@example.com or your username',
    confirmPassword: 'Confirm password',
    confirmPasswordPlaceholder: 'Repeat your password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    // Actions
    signIn: 'Sign in',
    signingIn: 'Signing in…',
    createAccount: 'Create account',
    creatingAccount: 'Creating account…',
    orContinueWith: 'or continue with',
    // Footers (the footer cross-links get their own keys so a consumer can word
    // the "go to the other screen" link independently of the submit buttons)
    loginFooterPrompt: 'New to Phlix?',
    signupLink: 'Create an account',
    // CU-094 (review ui__enduser): self-service password reset does not exist
    // estate-wide — reset is an admin capability — so the login footer names
    // the real path instead of leaving "create another account" as the only
    // offered next step.
    passwordRecoveryHint: 'Locked out? Ask your server admin to reset your password.',
    signupFooterPrompt: 'Already have an account?',
    signInLink: 'Sign in',
    // Validation + failures
    emailRequired: 'Enter your email.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    identifierRequired: 'Enter your username or email.',
    usernameRequired: 'Choose a username.',
    usernameMinLength: 'Username must be at least 3 characters.',
    passwordChoose: 'Choose a password.',
    passwordMinLength: 'Password must be at least 8 characters.',
    passwordMismatch: 'Passwords do not match.',
    confirmPasswordRequired: 'Confirm your password.',
    signInFailed: 'Couldn’t sign in.',
    // M4 (fedev review): boot session validation could not reach the server.
    // The tokens are KEPT (network = unknown, not rejected); this is the
    // last-resort line the auth store surfaces when the failure isn't an Error.
    serverUnreachable: 'Couldn’t reach the server. Check your connection and try again.',
    signupFailed: 'Couldn’t create your account. Please try again.',
    // CU-107 (webux review): the client's expireSession broadcast. The app shell
    // toasts this and routes to the sign-in screen with a redirect back.
    // S-shell-029 (ui-shell-038): this is the ONE owner of the session-expiry
    // line. `invite.sessionExpired` further down is its byte-identical twin and
    // renders nothing.
    sessionExpired: 'Session expired. Please sign in again.',
  },
  connect: {
    // First-run "point this app at your server" screen (native clients)
    eyebrow: 'Get started',
    title: 'Connect to your server',
    subtitle: 'Enter the address of your Phlix media server or hub.',
    addressLabel: 'Server address',
    addressPlaceholder: 'https://your-server:8096',
    hint: 'For a server on your network this is usually its local address, e.g. http://192.168.1.50:8096.',
    connect: 'Connect',
    connecting: 'Connecting…',
    addressRequired: 'Enter your server address.',
    invalidAddress: 'Enter a valid http:// or https:// server address.',
    unreachable: "Couldn’t reach a Phlix server at that address. Check it and try again.",
    connectAnyway: 'Connect anyway',
    // Non-blocking warning shown for an http:// address on a PUBLIC host —
    // credentials would travel unencrypted and could be intercepted.
    plaintextWarning:
      'This server is unencrypted (http). Your login could be intercepted in transit. Use https if you can.',
    plaintextConfirm: 'Connect over http anyway',
    // One-time confirm before the first authed call sends your token to a NEW
    // origin you have not connected to before.
    originConfirm: 'You are connecting to {origin} for the first time. Your sign-in token will be sent there. Continue?',
    confirmContinue: 'Yes, connect',
    confirmCancel: 'Cancel',
    // Host-injected LAN scan (S532): the button + candidate list stay hidden
    // entirely unless the shell supplies `PhlixAppConfig.connectScan`.
    scan: 'Scan your network',
    scanning: 'Scanning…',
    scanFailed: "Couldn’t scan your network right now. Enter the address manually.",
    scanEmpty: 'No Phlix servers found on your network.',
    scanListLabel: 'Servers found on your network',
  },
  player: {
    // Transport + chrome (Player.vue)
    play: 'Play',
    pause: 'Pause',
    back: 'Back',
    nowPlaying: 'Now playing',
    // Prev/next episode (series content)
    previousEpisode: 'Previous episode',
    nextEpisode: 'Next episode',
    // Skip intro / outro markers (server playback-info)
    skipIntro: 'Skip intro',
    skipOutro: 'Skip end credits',
    skipLabelIntro: 'Intro',
    skipLabelCredits: 'End credits',
    skipLabelSkipCredits: 'Skip credits',
    // Center-cluster ±10s transport (AD-14)
    seekBackward: 'Back 10 seconds',
    seekForward: 'Forward 10 seconds',
    keyboardShortcuts: 'Keyboard shortcuts',
    sleepTimer: 'Sleep timer',
    sleepTimerRemaining: 'Sleep timer: {time} remaining',
    pip: 'Picture-in-picture',
    exitPip: 'Exit picture-in-picture',
    theater: 'Theater mode',
    exitTheater: 'Exit theater mode',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    // Mini player
    miniPlayer: 'Mini player',
    expand: 'Expand to full player',
    closePlayer: 'Close player',
    // Scrubber
    seek: 'Seek',
    // Music player
    shuffle: 'Shuffle',
    repeat: 'Repeat',
    selectTrack: 'Select a track to play',
    queue: 'Queue',
    queueEmpty: 'Queue is empty',
    removeFromQueue: 'Remove from queue',
    /**
     * S-player-045 / ui-player-083 — the queue's reorder affordances. Named for
     * the track, because a screen reader announces the button out of row order
     * ("Move Karma Police up"), and a bare "Move up" over six identical rows
     * says nothing about which one it will move.
     */
    moveUp: 'Move {title} up',
    moveDown: 'Move {title} down',
    /** Label of the affordance that opens the queue sheet below 768 px. */
    openQueue: 'Open queue',
    // Volume / speed / quality
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    playbackSpeed: 'Playback speed',
    quality: 'Quality',
    qualityAuto: 'Auto',
    qualityAutoActive: 'Auto ({label})',
    qualityOriginal: 'Original ({height}p)',
    directStream: 'Direct',
    // Copy Law 3 decision: ONE string serves both surfaces (the toolbar badge `title` tooltip and
    // the direct-stream toast); the em-dash form reads acceptably in both, so no split variant. If
    // the toast ever needs different punctuation, add a dedicated key rather than editing this one.
    qualityDirectStream: 'Direct stream — quality is determined by the source file',
    // Captions menu
    captionsOn: 'Captions (on)',
    captionsOff: 'Captions (off)',
    captionsAndSubtitles: 'Captions and subtitles',
    subtitles: 'Subtitles',
    subtitleTrack: 'Subtitle track',
    off: 'Off',
    audio: 'Audio',
    audioTrack: 'Audio track',
    audioOriginal: 'Original',
    captionStyle: 'Caption style',
    size: 'Size',
    captionSize: 'Caption size',
    color: 'Color',
    captionColor: 'Caption color',
    background: 'Background',
    captionBackground: 'Caption background',
    edge: 'Edge',
    captionEdge: 'Caption edge',
    // Caption / audio delay stepper (S-ui-once-16)
    subtitleDelay: 'Subtitle delay',
    audioDelay: 'Audio delay',
    delayDecrease: 'Decrease delay',
    delayIncrease: 'Increase delay',
    delayReset: 'Reset delay',
    delayValue: '{offset}s',
    // Caption style option labels + numbered track fallbacks (finding
    // phlix-ui-player-018) — resolved at RENDER time by the menus.
    captionSizeSmall: 'Small',
    captionSizeMedium: 'Medium',
    captionSizeLarge: 'Large',
    captionSizeExtraLarge: 'Extra large',
    captionColorWhite: 'White',
    captionColorYellow: 'Yellow',
    captionColorCyan: 'Cyan',
    captionColorGreen: 'Green',
    captionBackgroundSemi: 'Semi-transparent',
    captionBackgroundSolid: 'Solid',
    captionEdgeNone: 'None',
    captionEdgeDropShadow: 'Drop shadow',
    captionEdgeOutline: 'Outline',
    captionEdgeRaised: 'Raised',
    trackNumbered: 'Track {number}',
    audioTrackNumbered: 'Audio {number}',
    // Subtitle search / download (Wave 3 F3)
    addSubtitles: 'Add subtitles…',
    subtitleSearchTitle: 'Add subtitles',
    subtitleSearchLanguages: 'Languages',
    subtitleSearchAction: 'Search',
    subtitleSearching: 'Searching for subtitles…',
    subtitleSearchEmpty: 'No subtitles found',
    subtitleSearchEmptyHint: 'Try a different language, or check back later.',
    subtitleSearchPrompt: 'Pick a language and search to find subtitles.',
    subtitleSearchError: 'Couldn’t search for subtitles. Please try again.',
    subtitleAdd: 'Add',
    subtitleAdding: 'Adding…',
    subtitleAdded: '{language} subtitle added.',
    subtitleAddedGeneric: 'Subtitle added.',
    subtitleAddError: 'Couldn’t add that subtitle. Please try again.',
    subtitleAddNotFound: 'That subtitle is no longer available.',
    subtitleQuota: 'Subtitle download limit reached.',
    subtitleQuotaRemaining: 'Your subtitle quota has {count} download left this period. | Your subtitle quota has {count} downloads left this period.',
    subtitleQuotaReset: 'Subtitle download limit reached. Resets at {time}.',
    subtitleHearingImpaired: 'SDH',
    subtitleHearingImpairedFull: 'Hearing impaired',
    subtitleRating: 'Rating {rating}',
    subtitleDownloads: '{count} download | {count} downloads',
    subtitleFps: '{fps} fps',
    subtitleAddLabel: 'Add {release} from {provider}',
    // Chapter list
    chapters: 'Chapters',
    chapterList: 'Chapter list',
    noChapters: 'No chapters',
    // Shortcuts help overlay (the per-row shortcut descriptions stay English —
    // they live in the shared exported `shortcuts.ts` keymap, not a component)
    keyboard: 'Keyboard',
    // Arrow-key cap names in the shortcuts overlay (phlix-ui-player-049:
    // shortcuts.ts resolves these message-ids, no embedded English literals)
    arrowLeft: 'Left arrow',
    arrowRight: 'Right arrow',
    arrowUp: 'Up arrow',
    arrowDown: 'Down arrow',
    // Resume prompt
    resumePlayback: 'Resume playback',
    resumeFrom: 'Resume from {time}?',
    resume: 'Resume',
    startOver: 'Start over',
    // Up-next card
    upNext: 'Up next',
    startsIn: 'Starts in {count} second | Starts in {count} seconds',
    startingNow: 'Starting…',
    buffering: 'Buffering…',
    playNow: 'Play now',
    cancel: 'Cancel',
    // Transcode "preparing" overlay (server is transcoding to HLS on demand)
    transcodePreparingHeading: 'Preparing your stream…',
    transcodePreparingTitled:
      '“{title}” is being converted to a format your browser can play. This starts in a moment.',
    transcodePreparingUntitled:
      'This title is being converted to a format your browser can play. This starts in a moment.',
    // Playback-start failure notice (shown when the on-demand transcode request
    // failed). This must NOT blame the file or its format: the same notice appears
    // when the server simply REFUSED the request — e.g. a parental-control block
    // answering 404 — which says nothing about the container or codecs.
    transcodeHeading: 'Can’t start playback right now',
    transcodeBodyTitled:
      'We couldn’t start playback for “{title}” right now. Please try again later.',
    transcodeBodyUntitled:
      'We couldn’t start playback for this title right now. Please try again later.',
    goBack: 'Go back',
    // S-player-024 / ui-player-020: the PlayerPage fallback prompt — a hub-relay
    // 'play X' command whose id the page resolver could not load. The command is
    // named (never silently dropped), and the store slot is consumed at the same
    // moment so it cannot resurface on a later mount.
    pendingPlayFailed: 'Couldn’t start “{title}” right now. Pick it from your library.',
    // Theme-song controls (MediaDetail hero) + transport chrome aria names (L3)
    themeMute: 'Mute theme music',
    themeUnmute: 'Unmute theme music',
    themeStop: 'Stop theme music',
    skipControls: 'Skip controls',
    // Audiobook player page (finding phlix-ui-player-019)
    backToAudiobook: 'Back to audiobook',
    byAuthor: 'by {author}',
    chapterNumber: 'Chapter {number}',
    skipBack30: 'Skip back 30 seconds',
    skipForward30: 'Skip forward 30 seconds',
    playbackSpeedValue: 'Playback speed: {speed}x',
    missingAudiobookId: 'No audiobook was selected. Choose one from your library.',
    audiobookNotFound: 'Audiobook not found',
    audiobookLoadFailed: 'Couldn’t load the audiobook. Please try again.',
    findSimilar: 'Find similar',
    similarMedia: 'Similar media',
    similarIntro: 'Similar intros',
    similarOutro: 'Similar outros',
    similarCredits: 'Similar end credits',
    similarAd: 'Similar ads',
    similarSearching: 'Finding similar media',
    similarEmpty: 'No similar media found',
    similarEmptyHint: 'Try a different marker or position.',
    similarFailed: 'Couldn’t load similar titles. Please try again.',
    // S-ui-once-03: member-facing cast menu. castFamily* values are device
    // brand names (Chromecast/AirPlay/Roku/DLNA) and stay Latin everywhere.
    castButton: 'Cast',
    castMenuTitle: 'Cast to a device',
    castSearching: 'Searching for devices…',
    castNoneFound: 'No devices found on your network',
    castLoadFailed: 'Could not list devices',
    castFamilyChromecast: 'Chromecast',
    castFamilyAirplay: 'AirPlay',
    castFamilyRoku: 'Roku',
    castFamilyDlna: 'DLNA',
    castTakeOver: 'Take over',
    castSendBack: 'Send back',
    castActiveSession: 'Active session',
    castStarted: 'Playing on {device}',
    castStartFailed: 'Could not start playback on this device',
    castStopFailed: 'Could not stop playback on this device',
  },
  /**
   * Per-item user-data actions shared by every surface that offers favorite /
   * watchlist / watched affordances (MediaDetail hero, MiniPlayer, ...). The
   * `season` group keeps its own copies for season-row context; these are the
   * canonical generic strings (audit L3).
   */
  invite: {
    title: 'Accept invite',
    accepting: 'Accepting…',
    granted: 'You’ve been granted access to the library.',
    viewShared: 'View shared libraries',
    lead: 'You’ve been invited to access a library.',
    needAuth: 'You’ve been invited to access a library. Sign in or create an account to accept.',
    notFound: 'This invite link was not found.',
    expired: 'This invite link has expired or been exhausted.',
    /**
     * @deprecated Dead twin of `auth.sessionExpired` (finding phlix-ui-shell-038,
     * S-shell-029): byte-identical in English and in all six mirror bundles, and
     * the session-expiry line has ONE owner — `auth.sessionExpired`, which
     * `AcceptInvitePage.vue` now speaks through too. The key STAYS because the
     * seven bundles ship exact key-set identity and tizen/windows pin
     * bundle-to-installed equality, so deleting it is a breaking change that
     * rides the next MAJOR per the README release policy; no alias ships (an
     * alias key would be new public API). Overriding it now changes nothing.
     * Census teeth: `messages.test.ts` holds the live call-site count at zero.
     */
    sessionExpired: 'Session expired. Please sign in again.',
    invalidToken: 'Invalid invite token.',
    failed: 'Couldn’t accept the invite.',
    // M8 (webux review): one-click revocation armed a gate — scenario copy.
    revokeConfirm: 'This invite link stops working immediately. It cannot be restored.',
    revokeLabel: 'Revoke link',
    revoked: 'Invite link revoked.',
    revokeFailed: 'Couldn’t revoke the invite link.',
    linkCopied: 'Link copied to clipboard.',
    linkCopyFailed: 'Couldn’t copy the link.',
    urlCopied: 'Invite URL copied to clipboard.',
    urlCopyFailed: 'Couldn’t copy the URL.',
    tokenCopied: 'Invite token copied to clipboard.',
    tokenCopyFailed: 'Couldn’t copy the token.',
  },
  // Member-facing library shares (ManageSharesPage) — M8 gate copy and the
  // toasts that used to be inline English (webux m13 fold).
  shares: {
    revokeConfirm: 'This person loses access immediately. A new share is needed to give it back.',
    revokeLabel: 'Revoke share',
    revoked: 'Share revoked.',
    revokeFailed: 'Couldn’t revoke the share.',
    // phlix-ui__pages::S-pages-027 (ui-pages-034): label maps for the wire
    // enums FederationSharesPage renders as badges. The VALUES ('read',
    // 'readwrite', 'pending', 'accepted', 'rejected', 'active', 'revoked')
    // stay the API contract — only the rendered copy moved onto the catalog,
    // one key per enum member, so no raw wire literal reaches the DOM.
    permRead: 'Read',
    permReadwrite: 'Read and write',
    statusPending: 'Pending',
    statusAccepted: 'Accepted',
    statusRejected: 'Rejected',
    statusActive: 'Active',
    statusRevoked: 'Revoked',
  },
  /**
   * Server surfaces (ServerDetailPage) — phlix-ui__pages::S-pages-027
   * (ui-pages-034). `status` is the hub's server ENUM
   * (`online | offline | claiming | disabled`, `@phlix/contracts`
   * SERVER_STATUS); the VALUES stay the API contract and only the badge copy
   * rides the catalog. MyServersPage keeps its own label table (reference
   * idiom) — this group serves the detail surface.
   */
  servers: {
    statusOnline: 'Online',
    statusOffline: 'Offline',
    statusClaiming: 'Claiming',
    statusDisabled: 'Disabled',
  },
  /**
   * FederationPage (`/app/federation`) peer-management surfaces
   * (phlix-ui__pages::S-pages-042 / ui-pages-058). The page stays a documented
   * copy carve-out (its body prose is not swept), but the peer-removal
   * confirmation shipped as a JS template literal whose `${name}` slot locked
   * the whole sentence's word order regardless of locale — that one sentence is
   * the exception pulled onto the catalog here, as a `{name}` param key.
   */
  federation: {
    removeConfirm:
      'Remove “{name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone.',
  },
  itemActions: {
    addFavorite: 'Add to my list',
    removeFavorite: 'Remove from my list',
    inFavorites: 'In my list',
    watchlist: 'My list',
    /** M-UI-02 — the card/detail favorite toggle's delivery toast (one word with the rail heading). */
    addedToList: 'Added “{name}” to my list.',
    removedFromList: 'Removed “{name}” from my list.',
    markWatched: 'Mark watched',
    watched: 'Watched',
    markWatchedAria: 'Mark as watched',
    markUnwatchedAria: 'Mark as unwatched',
    /** CU-074 (ui__copywriter #4) — settled noun/verb pair, not drift: the rail
     *  is the noun (BrowsePage’s inline “Continue watching”), the action is the
     *  verb (this key + the player’s resume keys). Netflix idiom; keep both. */
    resumeProgress: 'Resume {name}',
    moreInfo: 'More info',
    moreActions: 'More actions',
    matchMetadata: 'Match metadata',
    addToPlaylist: 'Add to playlist',
    markUnwatched: 'Mark unwatched',
    download: 'Download',
    missingEpisodes: 'View missing episodes',
    editMetadata: 'Edit metadata',
    editImages: 'Edit images',
    exploreData: 'Explore item data',
    remove: 'Remove',
    dangerSuffix: '{label} (danger)',
    // UI-m49 (review ui__webux): the optimistic write-failure toasts of
    // useUserItemDataStore — previously raw English literals shipped to all six
    // locales. 'Couldn’t …' voice per the m24 deprecation law, 'my list' word
    // with addFavorite/removeFavorite above.
    favoriteAddError: 'Couldn’t add to my list.',
    favoriteRemoveError: 'Couldn’t remove from my list.',
    markWatchedError: 'Couldn’t mark as watched.',
    markUnwatchedError: 'Couldn’t mark as unwatched.',
    ratingSaveError: 'Couldn’t save rating.',
    downloadPreparing: 'Preparing download…',
    downloadUnsafe: 'Couldn’t start the download because the link is unsafe.',
    downloadStarted: 'Download started.',
    downloadFailed: 'Couldn’t start the download.',
    missingLoading: 'Checking for missing episodes…',
    noMissingEpisodes: 'No missing episodes.',
    missingEpisodesCount: '{count} episode missing. | {count} episodes missing.',
    missingEpisodesFailed: 'Couldn’t load missing episodes.',
    shuffleNothing: 'Nothing to shuffle yet.',
    shuffleQueued: 'Shuffle queued.',
    shuffleFailed: 'Couldn’t start shuffle play.',
    // S-ui-design-22 (design-026): ThumbRating tooltip/aria vocabulary.
    like: 'Like',
    dislike: 'Dislike',
  },
  /** S-ui-design-23 (design-053): library-card badge vocabulary. */
  media: {
    new: 'New',
    // S-ui-design-22 (design-026): MediaGrid + PosterPicker surface copy.
    loadingMedia: 'Loading media',
    loadingMore: 'Loading more…',
    backToTop: 'Back to top',
    loadFailed: 'Couldn’t load media.',
    // phlix-ui__design::S-design-016 — the failed load-more APPEND gets its
    // own sentence: silence made a broken page look like the end of the list.
    loadMoreFailed: 'Couldn’t load more.',
    titlesLoadFailed: 'Some titles failed to load. Scroll to try again.',
    choosePoster: 'Choose poster',
    posterSubject: 'Select a poster for {name}',
    loadingPosters: 'Loading posters',
    tmdbNotConfigured: 'TMDB is not configured',
    tmdbMetadataHint: 'Configure a TMDB API key in admin settings to search for metadata matches.',
    tmdbPosterHint: 'Configure a TMDB API key in admin settings to search for poster alternatives.',
    postersAlt: '{provider} posters',
    posterAlt: '{provider} poster',
    posterAltCurrent: '{provider} poster (current)',
    noPosters: 'No posters available',
    noPostersHint: 'No poster alternatives were found for this item.',
    runtimeMinutes: '{minutes}m',
  },
  /** Reader chrome (BookReaderPage) — typography/color affordance titles. */
  reader: {
    decreaseFont: 'Decrease font size',
    increaseFont: 'Increase font size',
    lightMode: 'Light mode',
    sepiaMode: 'Sepia mode',
    darkMode: 'Dark mode',
  },
  /**
   * Hub-only MCP personal-access-token manager (`/app/mcp-tokens`). Completed to
   * a full page catalog by S-ui-pages-39 (phlix-ui-pages-021) — every chrome
   * string the surface renders rides these keys except the PageHint paragraph,
   * the one named carve-out left standing after S-pages-026 bound the <h1> to
   * `title` and folded the reveal's <code> paragraph into `revealUse` (its
   * chips are `{header}`/`{endpoint}`/`{prefix}` params, so word order is the
   * translator's, not the markup's). `sessions.lastUsed` supplies the
   * "Last used {date}" line (shared key, no duplicate).
   */
  mcpTokens: {
    title: 'MCP tokens',
    revokeSuccess: 'Revoked “{name}”.',
    revokeFailed: 'Couldn’t revoke the token.',
    subtitle: 'Personal access tokens an MCP client (Claude Desktop, an agent runner, an editor plugin) presents to this hub.',
    /**
     * The PageHint paragraph (S-pages-042 / ui-pages-058): the last
     * markup-carrying slot on this page. It shipped as raw template text with
     * three <strong> chips inside, so the emphasis words locked English word
     * order; the S-pages-026 revealUse legs idiom moves it onto the catalog —
     * the sentence rides {you}/{once}/{revoke} params, the chip VALUES are
     * catalog too (hintYou/hintOnce; {revoke} reuses the button label key), so
     * a translator owns the whole line. The COPY-012 tone leg rode here: the
     * casual 'Revoke kills it immediately.' became 'removes it immediately'.
     */
    hintUse: 'An MCP token lets an assistant reach the servers {you} own, and nothing else. The token is shown {once} when you create it and is never recoverable afterwards. {revoke} removes it immediately.',
    hintYou: 'you',
    hintOnce: 'once',
    newToken: 'New token',
    loadErrorTitle: 'Couldn’t load MCP tokens',
    /** Toast fallback when the load fails with no wire message; the old raw
     *  said 'Failed to load MCP tokens.' — the 'Failed to' voice is banned from
     *  the catalog (locales.test.ts walk), so this keeps the Couldn’t family. */
    loadFailedToast: 'Couldn’t load MCP tokens.',
    emptyTitle: 'No MCP tokens',
    emptyDescription: 'Create a token to let an MCP client reach your servers on your behalf.',
    statusRevoked: 'Revoked',
    statusExpired: 'Expired',
    statusActive: 'Active',
    noScopes: 'No scopes',
    created: 'Created {date}',
    expires: 'Expires {date}',
    neverUsed: 'Never used',
    revoke: 'Revoke',
    newTitle: 'New MCP token',
    nameLabel: 'Name',
    namePlaceholder: 'e.g. Claude Desktop',
    scopesLegend: 'Scopes',
    scopesHint: 'A token can only ever be narrower than your account. Scopes never grant access to a server you do not own.',
    scopesWarn: 'Select at least one scope — a token with none would authenticate but authorize nothing, so the hub refuses it.',
    scopeRequiredToast: 'Select at least one scope.',
    /** Create-failure toast fallback (see loadFailedToast for the voice law). */
    createFailedToast: 'Couldn’t create the MCP token.',
    createButton: 'Create token',
    copied: 'Token copied to clipboard.',
    copyFailed: 'Could not copy — select the token and copy it manually.',
    revealTitle: 'Copy your token now',
    revealWarn: 'This is the only time this token will ever be shown. Phlix stores only a SHA-256 hash of it, so it cannot be looked up, re-sent or recovered. If you lose it, you must revoke this token and create a new one.',
    copy: 'Copy',
    /** The reveal dialog's how-to-use sentence. ONE key: the chips ride it as
     *  {header}/{endpoint}/{prefix} params (rendered as <code> by the page, the
     *  values are the protocol constants in api/mcp-tokens.ts), so a translator
     *  owns the word order around them — this is the S-pages-026 cure for the
     *  sentence whose markup used to lock English syntax in place. */
    revealUse: 'Give it to your MCP client as an {header} header against {endpoint}. Every token starts {prefix}.',
    scopesOf: 'Scopes: {list}',
    scopesNone: 'none',
    ackSaved: 'I have saved this token somewhere safe.',
    done: 'Done',
    // Bound via the composite `:title="revokeTarget ? t('…') : ''"` form, which
    // the CU-071 period-less walk does not scan — the question mark stays (it is
    // a title-interrogative, not a status sentence).
    revokeConfirmTitle: 'Revoke this token?',
    revokeConfirmBody: '“{name}” stops working immediately and every MCP client using it loses access. This cannot be undone.',
    revokeToken: 'Revoke token',
    unnamed: 'Unnamed token',
  },
  syncplay: {
    syncPlay: 'SyncPlay',
    inRoom: 'In SyncPlay room',
    createRoom: 'Create room',
    joinRoom: 'Join room',
    leaveRoom: 'Leave room',
    /**
     * ui__webux m25 — leaving a group is consequential for everyone in it;
     * the confirmation states the stake, per the review's own voice: others
     * lose sync when the host walks.
     */
    leaveConfirm: 'Leave “{name}”? Others lose sync if you host.',
    /** Confirmation shown when the modal's `joined` event is consumed (S285). */
    joinedRoom: 'Joined {name}.',
    /** ui-player-080 (S-player-044): the join-mode echo of the room picked from
     *  the listing. The listing row fills only the opaque group id, so without
     *  this the one human-readable fact the member acted on vanished the moment
     *  they clicked. Status prose, so it carries the period (copy law 3). */
    joiningRoom: 'Joining “{name}”.',
    members: '{count} member | {count} members',
    /** phlix-ui-player-050: '+n more' chip on the member list — localized and
     *  interpolated (was hardcoded English in the template). The phrase is
     *  number-invariant, so a single segment; `{count}` rides the established
     *  interpolation seam, no hand-rolled plural. */
    moreMembers: '+{count} more',
    /**
     * phlix-ui__player::S-player-050 (review ui-player-051): the display of a
     * member whose wire row carries NO name. `normalizeMembers()` used to bake
     * the English literal `'Unknown'` into the view-model, so this string — and
     * only this string — may stand for that gap, in every locale. Named on the
     * house `cast.unknownDevice` pattern (a label, so no terminal period).
     */
    unknownMember: 'Unknown member',
    synced: 'Synced',
    outOfSync: 'Out of sync',
    reSyncing: 'Re-syncing…',
    roomName: 'Room name',
    roomId: 'Room ID',
    create: 'Create',
    join: 'Join',
    cancel: 'Cancel',
    loading: 'Loading…',
    noRooms: 'No rooms available',
    errorCreate: 'Couldn’t create the room.',
    errorJoin: 'Couldn’t join the room.',
    errorLeave: 'Couldn’t leave the room.',
    errorLoadRooms: 'Couldn’t load the rooms.',
    errorRefreshState: 'Couldn’t refresh the room state.',
    errorRefreshMembers: 'Couldn’t refresh the member list.',
    commandNotDelivered: 'Couldn’t deliver the SyncPlay command to the group.',
    yourRole: 'You are {role}',
    roleOwner: 'Owner',
    roleMember: 'Member',
    roleEditor: 'Editor',
    roleContributor: 'Contributor',
    currentRoom: 'Current room',
    notInRoom: "You’re not in a SyncPlay room.",
    notInRoomHint: 'Create or join a room to watch together with others.',
    title: 'SyncPlay',
    roomNamePlaceholder: 'Enter room name',
    roomIdPlaceholder: 'Enter room ID',
    waitingForMembers: 'Waiting for members…',
    rewind: 'Rewind',
    fastForward: 'Fast forward',
    playAll: 'Play for everyone',
    pauseAll: 'Pause for everyone',
    /** Accessible name of the create/join radiogroup in SyncPlayModal (L1). */
    modeSelect: 'Create or join a room',
    /** M-UI-12: toast when a synced transport command cannot reach the wire. */
    commandFailed: 'That control did not reach the group. Check your connection and try again.',
    /** M-UI-12: generic toast for an unregistered `syncplay_error` code; registered codes localize through `src/i18n/errors.ts`. */
    commandRejected: 'The watch group refused that action.',
    /** phlix-ui-player-011: terminal banner when the reconnect ladder has parked — distinct from the transient re-syncing wait. */
    reconnectExhausted: 'Couldn’t reconnect to the watch group.',
    /** S-ui-once-44 (phlix-ui-once-010): the bearer WS carrier cannot exist under cookie custody — rail shown on the starved watch-group surfaces. */
    cookieCustodyUnavailable: 'Watch parties are unavailable under cookie sign-in.',
    /**
     * S-player-046 (phlix-ui-player-060): the malformed-frame count surfaced
     * in `SyncPlayOverlay`. Pipe plural per the catalog law — the call site
     * passes `count` (enforced at lint time by
     * `eslint-rules/plural-message-needs-count`, which derives its key list
     * from this file). Worded around what the client DID (ignored them) rather
     * than what it lost, because a junk frame never reached the reducer: the
     * socket stayed up and the valid frames still flowed.
     */
    malformedFrames: 'Ignored {count} malformed group frame | Ignored {count} malformed group frames',
    /** M-UI-14: label of the group-gate field in both modal modes. */
    roomPassword: 'Password',
    /** M-UI-14: create-mode helper — the gate is optional there, and presence is the ONLY public/private signal the server has. */
    passwordOptional: 'Leave empty for a password-free room.',
    /** M-UI-14: shown under the join-mode field once the target is known to be locked (picked from the listing, or a refused attempt). */
    lockedRoomHint: 'This room is password-protected — enter the password to join.',
    /** M-UI-14: accessible label of the lock icon on a listing row. */
    lockedRoom: 'Password-protected',
    /** M-UI-14: heading of the join listing — since M-UI-14 it carries locked rooms too, so the old "Public rooms" name would lie. */
    availableRooms: 'Rooms',
  },
  /** LibraryPage surfaces (m13/i18n routing): the page's toasts, count badge and empty-state title. */
  library: {
    // Display uses the pre-formatted {total} (house call-site idiom, cf. music.showingRange);
    // {count} is passed numeric by every call site and drives Intl.PluralRules selection
    // without ever rendering through it — grouped digits must not reach Number().
    titlesCount: '{total} title | {total} titles',
    posterUpdated: 'Updated poster for “{name}”.',
    nothingToPlay: 'Nothing to play yet.',
    markedWatched: 'Marked “{name}” as watched.',
    markedUnwatched: 'Marked “{name}” as unwatched.',
    itemRemoved: 'Removed “{name}”.',
    itemRemoveFailed: 'Couldn’t remove “{name}”.',
    unknownError: 'Something went wrong.',
    loadTitlesError: 'Couldn’t load titles',
    loadTitlesErrorTitle: 'Couldn’t load titles',
    // CU-093 (review ui__enduser): the shared grid's empty state — it rendered
    // raw English on every locale.
    noMediaTitle: 'No media found',
    noMediaHint: 'Try adjusting your filters.',
    metadataUpdated: 'Updated metadata for “{name}”.',
    // phlix-ui__pages::S-pages-027 (ui-pages-034): LibraryScanPage label maps.
    // The scan-job statuses and the library-kind values are WIRE enums — the
    // values stay the API contract; only the rendered badge/column copy moved
    // onto the catalog, one key per enum member, so no raw wire literal
    // reaches the member DOM.
    scanIdle: 'Idle',
    scanQueued: 'Queued',
    scanRunning: 'Running',
    scanCompleted: 'Completed',
    scanFailed: 'Failed',
    scanStatusUnavailable: 'Status unavailable',
    // phlix-ui__pages::S-pages-028 (ui-pages-035): the failed-scan STATE line.
    // The status cell used to print `library_scan_jobs.error` verbatim, so a
    // failed job could surface stack paths / SQL-ish prose from the hub relay
    // to a member. The member sees this line; the server text survives only
    // behind the admin-only disclosure the page renders under it.
    scanFailedHint: 'Scan failed — check the server logs for details.',
    scanFailedDetails: 'Technical details',
    typeMovie: 'Movie',
    typeSeries: 'Series',
    typeMusic: 'Music',
    typePhoto: 'Photo',
    typeVideo: 'Video',
    typeBook: 'Book',
    typeAudiobook: 'Audiobook',
  },
  // CU-093 (review ui__enduser): BrowsePage's rail headings and its
  // first-run empty state were hand-coded English literals on an app
  // shipping seven locales.
  browse: {
    continueWatching: 'Continue watching',
    nextUp: 'Next up',
    recommended: 'Recommended',
    mostWatched: 'Most watched',
    noLibrariesTitle: 'No libraries yet',
    noLibrariesDescription: 'Once a library is added it shows up here as its own section.',
    loadNextUpError: 'Couldn’t load next up.',
    loadFavoritesError: 'Couldn’t load your list.',
    loadRecommendationsError: 'Couldn’t load recommendations.',
    loadMostWatchedError: 'Couldn’t load most watched.',
    loadingLibraries: 'Loading libraries',
    loadLibrariesError: 'Couldn’t load libraries.',
    // S-pages-023 (ui-pages-036): the card title `browseErrors.ts` used to
    // hardcode, so a registered-code miss reads the card in the package locale
    // instead of the English frozen into the helper at import.
    loadErrorTitle: 'Couldn’t load your libraries',
    removeConfirm: 'Remove “{name}” from the library? This cannot be undone.',
    // S-ui-design-22 (design-026): HomeRow shelf load-failure toast.
    rowLoadError: 'Couldn’t load “{name}”.',
  },
  playlist: {
    loadError: "Couldn’t load this playlist.",
    loadErrorTitle: "Couldn’t load this playlist",
    itemsCount: '{count} item | {count} items',
    play: 'Play',
    delete: 'Delete playlist',
    deleteConfirm: 'Delete playlist {name} ({items})? This cannot be undone.',
    readOnly: 'Shared playlist. Only its owner (or an admin) can change it.',
    emptyTitle: 'This playlist is empty',
    emptyHintManage: 'Add titles from any card’s ⋯ menu with “Add to playlist”.',
    emptyHintReadOnly: 'Only the playlist’s owner can add titles.',
    removeAria: 'Remove {name} from playlist',
    loading: 'Loading playlist…',
    removed: 'Removed “{name}” from the playlist.',
    removeFailed: 'Couldn’t remove from the playlist.',
    undo: 'Undo',
    restoreFailed: 'Couldn’t restore to the playlist.',
    deleted: 'Deleted playlist “{name}”.',
    deleteFailed: 'Couldn’t delete the playlist.',
    pickerChoice: 'Playlist choice',
    existingTab: 'Existing playlist',
    newTab: 'New playlist',
    loadingPlaylists: 'Loading playlists…',
    noPlaylistsTitle: 'No playlists yet',
    noPlaylistsHint: 'Switch to “New playlist” to create your first one.',
    selectLabel: 'Playlist',
    selectPlaceholder: 'Select a playlist…',
    noLibraryId: 'A new playlist can’t be created for this item because the media item’s library is unknown to this app.',
    nameLabel: 'Playlist name',
    namePlaceholder: 'My playlist',
    manage: 'Manage playlists →',
    sharedReadOnly: '{name} (shared, read-only)',
    add: 'Add',
    loadListFailed: 'Couldn’t load playlists.',
    // S-pages-023 (ui-pages-029): the PlaylistsPage EmptyState title that
    // shipped as a module-scope const. Title voice carries no period (copy law
    // 3); the toast sibling above keeps its sentence period.
    loadListErrorTitle: 'Couldn’t load playlists',
    addedTo: 'Added to playlist “{name}”.',
    addFailed: 'Couldn’t add to the playlist.',
    createFailed: 'Couldn’t create the playlist.',
    createdAddFailed: 'Created the playlist, but couldn’t add the item.',
    deleteEmpty: 'Delete empty playlist',
    emptyDeleted: 'Deleted the empty playlist.',
    emptyDeleteFailed: 'Couldn’t delete the empty playlist.',
    confirmDelete: 'Delete',
  },
  // S-ui-once-18 (phlix-ui-once-022): multi-select + bulk actions on the
  // library/playlist grids. Labels carry no period; status sentences do (copy
  // law). The {total} display param mirrors library.titlesCount: the numeric
  // {count} at the call sites selects the plural segment and never renders, so
  // locale-grouped digits never reach Number().
  bulk: {
    selected: '{total} selected',
    selectAll: 'Select all',
    clear: 'Clear selection',
    selectMode: 'Select',
    done: 'Done',
    selectItem: 'Select “{name}”',
    deselectItem: 'Deselect “{name}”',
    removeFromPlaylist: 'Remove from playlist',
    pickPlaylist: 'Choose a playlist',
    addedCount: 'Added {total} title to “{name}”. | Added {total} titles to “{name}”.',
    markWatchedCount: 'Marked {total} title as watched. | Marked {total} titles as watched.',
    alreadyWatched: 'All selected titles are already watched.',
    removedCount: 'Removed {total} title from the playlist. | Removed {total} titles from the playlist.',
    failedCount: '{total} title couldn’t be saved. | {total} titles couldn’t be saved.',
  },
  music: {
    title: 'Music library',
    // C1 (copywriter review): the Tracks table's title-column header must not
    // reuse the page-name value; this is the column label itself.
    titleColumn: 'Title',
    nav: 'Music',
    artists: 'Artists',
    albums: 'Albums',
    tracks: 'Tracks',
    play: 'Play',
    pause: 'Pause',
    previous: 'Previous track',
    next: 'Next track',
    seek: 'Seek',
    // R15-20: `noArtists` and `music.artistsNotFound` share today's English text
    // but are NOT duplicates — different roles, different futures. `noArtists` is
    // the grid EMPTY state (the request succeeded, the library holds none);
    // `artistsNotFound` is `MusicArtistsPage`'s FIRST-load FAILURE line rendered
    // inside the listing area (see that page's docblock). They are kept apart so
    // a re-word of one role never rewrites the other.
    noArtists: 'No artists found',
    noAlbums: 'No albums found',
    noTracks: 'No tracks found',
    albumCount: '{count} album | {count} albums',
    trackCount: '{count} track | {count} tracks',
    year: 'Year',
    duration: 'Duration',
    nowPlaying: 'Now playing',
    loading: 'Loading…',
    streamError: 'Playback unavailable — the stream link may have expired.',
    crossfade: 'Crossfade',
    crossfadeDuration: 'Crossfade duration',
    crossfadeSeconds: '{seconds}s',
    gapless: 'Gapless playback',
    audioQuality: 'Audio quality',
    qualityLow: 'Low',
    qualityMedium: 'Medium',
    qualityHigh: 'High',
    qualityLossless: 'Lossless',
    // Tracks page
    allTracks: 'All tracks',
    searchTracks: 'Search tracks…',
    playAll: 'Play all',
    matching: 'matching “{query}”',
    noTracksMatch: 'No tracks match your search.',
    selectTrack: 'Select a track to play',
    artist: 'Artist',
    album: 'Album',
    /**
     * @deprecated Unused since S110 replaced `MusicTracksPage`'s hand-rolled
     * `N – M of TOTAL` pager text with the shared `MusicPager`, whose readout is
     * `music.showingRange` / `music.pageOf`. Kept so an existing consumer override
     * does not become a typecheck error; overriding it now changes nothing.
     */
    of: 'of',
    // Paging (S110) — the library is served one page at a time, so these carry the
    // TRUE library size and the position within it. Pipe-form plural templates: the
    // resolver selects the singular/plural form via Intl.PluralRules (S134), so the
    // singular form lives in the same key — no `*One` sibling needed.
    // S-ui-pages-41: display uses the pre-formatted {total} (house call-site idiom,
    // cf. library.titlesCount); {count} is passed numeric by every call site and
    // drives Intl.PluralRules selection without ever rendering through it — grouped
    // digits must not reach Number() (finding phlix-ui-pages-028).
    artistsTotal: '{total} artist | {total} artists',
    albumsTotal: '{total} album | {total} albums',
    tracksTotal: '{total} track | {total} tracks',
    /**
     * The count of a PAGE-LOCAL result, said out loud. `MusicTracksPage`'s search box
     * filters the 100 loaded rows, not the 29,245-row library, so while a query is
     * active the count must not use `tracksTotal` — that reads exactly like a library
     * total and hides the fact that the library may hold hundreds more matches
     * (library-wide search is `/app/search`).
     */
    tracksOnPage: '{total} track on this page | {total} tracks on this page',
    showingRange: 'Showing {from}–{to} of {total}',
    pageOf: 'Page {page} of {pages}',
    firstPage: 'First page',
    prevPage: 'Previous page',
    nextPage: 'Next page',
    lastPage: 'Last page',
    jumpToPage: 'Jump to page',
    /**
     * Shown when ONE page of a listing fails to load. Deliberately says the user's
     * place is intact, because it is: a failed page leaves the previously loaded rows
     * and the pager untouched, so the failure is a blip and not a dead end.
     */
    pageLoadFailed: 'Couldn’t load that page. Your place is unchanged — try again.',
    /** Accessible name of a pager landmark when it has no listing name. */
    pagination: 'Pagination',
    /**
     * Accessible name of a pager landmark, composed with the name of the listing it
     * pages — "Artists pagination". Passing the bare listing name would announce the
     * landmark identically to the grid it sits under.
     */
    paginationOf: '{label} pagination',
    // Player page
    shuffle: 'Shuffle',
    queue: 'Queue',
    queueEmpty: 'Queue is empty',
    removeFromQueue: 'Remove from queue',
    // Artist/album pages
    albumNotFound: 'Album not found',
    artistNotFound: 'Artist not found',
    // R15-20: first-load-FAILURE line for the artists route — deliberately its
    // own key, not the `noArtists` empty-state string (see the note at `music.noArtists`).
    artistsNotFound: 'No artists found',
    artistsDescription: 'Browse all artists in your library',
    trackListing: 'Track listing',
    searchTracksAria: 'Search tracks',
    musicTracksAria: 'Music tracks',
  },
  /** Books list/detail surfaces (S-ui-pages-18, phlix-ui-pages-050). */
  books: {
    loadFailed: 'Couldn’t load your books. Please try again.',
    missingBookId: 'No book was selected. Choose one from your library.',
    notFound: 'Book not found',
    // ui-pages-056 (S-pages-041): reader/book page counts through the pipe-plural
    // machinery. `count` drives Intl.PluralRules selection (utils/plural.ts) — the
    // book-reader's `{current} / {total}` line passes BOTH the moved-from page and
    // the total; the total is the quantity that agrees with the noun.
    pagesCount: '{count} page | {count} pages',
  },
  /**
   * AudiobooksPage (`/app/audiobooks`) surfaces (S-pages-016, findings
   * ui-pages-020 + ui-pages-021). The listing flattened every load failure to
   * the raw-English constant 'Couldn’t load audiobooks' (the page is on the
   * copy-carve-out roster, but a wire-error line is classified copy, not a
   * deferred label sweep — the books twin `books.loadFailed` predates this and
   * the reader now rides that one).
   */
  audiobooks: {
    loadFailed: 'Couldn’t load your audiobooks. Please try again.',
  },
  /** PhotoAlbumsPage (`/app/photo/albums`) group headers (S-ui-pages-40, phlix-ui-pages-009). */
  photos: {
    undated: 'Undated',
    // S-pages-042 (ui-pages-058): PhotoSlideshowPage's no-album EmptyState body
    // shipped raw. The COPY-012 tone leg rode here too — the old stiff "Please
    // access the slideshow from an album." becomes a direct imperative.
    slideshowNoLibrary: 'Open the slideshow from an album.',
  },
  /** SearchPage (`/app/search`) surfaces (ui__webux M5). */
  search: {
    /**
     * The cap line: the endpoint serves one capped page but the wire `total`
     * is the full match count, so a partial list must say so instead of
     * reading like the complete answer. Both numbers arrive pre-formatted at
     * the call site (house idiom, cf. music.showingRange).
     */
    showingOf: 'Showing {shown} of {total} results',
    /**
     * The accessible NAME of the primary search input (ui__webux m27). The
     * placeholder is a hint, not a name — assistive tech needs aria-label.
     * Mirrored in all seven catalogs; phrasing follows each locale's own
     * search idiom (de/it/pt_BR "durchsuchen/Cerca/Pesquisar", ja 検索).
     */
    inputLabel: 'Search movies, shows, music, books',
    /**
     * The error card's fallback description (phlix-ui-pages-049). Replaced
     * the raw `ApiError` message the card used to render verbatim — server
     * debug prose (SQLSTATE-style) must never be user-facing copy; see
     * `src/pages/searchErrors.ts`. Description position, so the sentence
     * keeps its terminal period (CU-071 binds `:title`-bound keys only).
     * Voice follows the `Couldn’t ….` error family (ui__copywriter major-1).
     */
    requestFailed: 'Couldn’t complete your search. Check your connection and try again.',
    /**
     * S-ui-pages-39 (phlix-ui-pages-021): the rest of the SearchPage chrome —
     * heading, placeholder hint, submit, busy label, error/prompt/no-results
     * states — joined the half-adopted group above. Values byte-match what the
     * page hardcoded. `failedTitle` is the composite `error?.title ?? …`
     * fallback (CU-071 walk does not scan that form; kept period-less as a
     * title anyway); `noResultsTitle` interpolates the raw query, so its
     * quotes are the catalog's typographic pair — not the template's
     * `&quot;` entities the hand-coded heading used.
     */
    title: 'Search',
    inputPlaceholder: 'Search movies, shows, music, books...',
    submit: 'Search',
    searching: 'Searching…',
    failedTitle: 'Search failed',
    emptyTitle: 'Search your library',
    emptyDescription: 'Enter a query above to find movies, shows, music, books, and more.',
    noResultsTitle: 'No results for “{query}”',
    noResultsDescription: 'Try a different spelling or fewer words.',
    /**
     * S-ui-once-38 (finding phlix-ui-once-047): results are grouped by media
     * kind under sticky section headings. The keys mirror the canonical
     * MediaType union from @phlix/contracts in declaration order — the union
     * grows, the missing key is a compile error on SearchPage's Record.
     * Headings are period-less per the copy law; `kindOther` is the catch-all
     * for kinds the catalog has not named (or unknown wire values).
     */
    kindMovie: 'Movies',
    kindSeries: 'Series',
    kindSeason: 'Seasons',
    kindEpisode: 'Episodes',
    kindTrack: 'Tracks',
    kindMusic: 'Music',
    kindAlbum: 'Albums',
    kindArtist: 'Artists',
    kindVideo: 'Videos',
    kindAudio: 'Audio',
    kindBook: 'Books',
    kindPhoto: 'Photos',
    kindAudiobook: 'Audiobooks',
    kindOther: 'Other',
  },
  settings: {
    // Appearance section titles + radiogroup labels
    theme: 'Theme',
    // TW-theme-persist disclosures — quiet inline hints, never toasts.
    // DATED KEY HOLD — phlix-ui-once-055 (2026-11-30): the id below keeps the
    // British spelling in its name (its value is already US-standard).
    // Renaming it is breaking for consumer overrides and the bundle pins, so
    // per the README release policy it rides the next MAJOR; no alias ships —
    // an alias key would be new public API (no alias machinery exists here).
    themeCatalogueUnavailable: 'Theme catalog unavailable — showing the built-in themes.',
    themeLoadFailed: 'Couldn’t load themes.',
    themeSavedLocally: 'Saved on this device only — the server could not store it.',
    accent: 'Accent',
    accentColor: 'Accent color',
    display: 'Display',
    atmosphere: 'Atmosphere',
    playback: 'Playback',
    subtitles: 'Subtitles',
    // Display rows
    density: 'Density',
    gridDensity: 'Grid density',
    cardSize: 'Card size',
    motion: 'Motion',
    // Atmosphere / playback switches + rows
    filmGrainGlow: 'Film-grain + ambient glow',
    autoplayNext: 'Autoplay next episode',
    defaultVolume: 'Default volume',
    defaultQuality: 'Default quality',
    // Audio preferences
    crossfade: 'Crossfade',
    crossfadeDuration: 'Crossfade duration',
    gaplessEnabled: 'Gapless playback',
    preferredAudioQuality: 'Audio quality',
    loudnessNormalization: 'Loudness normalization',
    loudnessNormalizationHelp:
      'Smooths volume jumps between items while playing in this browser. Server-side broadcast-standard normalization is a separate operator setting.',
    // Idle screensaver (S-once-046). The switch + slider are labels (no
    // terminal period, COPY LAW 3); the help line is running text.
    screensaver: 'Idle screensaver',
    screensaverDelay: 'Idle time',
    screensaverHelp:
      'After a period of inactivity the screen shows your photo slideshow. It never takes over during playback or while a dialog is open.',
    // Subtitles rows
    defaultLanguage: 'Default language',
    defaultSubtitleLanguage: 'Default subtitle language',
    captionSize: 'Caption size',
    captionColor: 'Caption color',
    captionBackground: 'Caption background',
    captionEdge: 'Caption edge',
    // Reset control
    resetAll: 'Reset all preferences',
    resetConfirm: 'Press again to confirm the reset',
    resetDone: 'Preferences reset to defaults.',
    // SettingsPage chrome (page heading + tab strip)
    preferences: 'Preferences',
    title: 'Settings',
    sectionsLabel: 'Settings sections',
    tabAppearance: 'Appearance',
    tabPlayback: 'Playback',
    tabSecurity: 'Security',
    tabSessions: 'Sessions',
    // DEPRECATED — the keys below belonged to the removed "Server" tab
    // (SettingsForm.vue). They are retained so a consumer that overrides them in
    // its own message catalog does not break; nothing renders them any more.
    tabServer: 'Server',
    unsaved: 'Unsaved',
    saveGroup: 'Save {name}',
    groupSaved: '{name} settings saved.',
    groupSaveError: 'Couldn’t save {name} settings.',
    loadFailed: 'Couldn’t load settings.',
    loadErrorTitle: "Couldn’t load settings",
    // M12: WebAuthn ceremony returning null replaces 'No credential created'.
    passkeyNotCreated: 'No passkey was created. Try again.',
    // NOTE: the appearance option *enum* labels (theme/accent/density/grid/motion/
    // quality/subtitle-language names) deliberately stay inline-English —
    // operator/technical copy, matching the R6.5c decision to keep enum + admin
    // labels English. The server-SETTINGS page's labels now come from the
    // server's schema `meta` block, not from this catalog; the admin.*
    // keys above are the transcoding page's own chrome, which this catalog
    // does render (TranscodingSettingsPage.vue).
  },
  /**
   * phlix-ui__pages::S-pages-010 (ui-pages-011): SecuritySettingsPage — the
   * passkey (WebAuthn/FIDO2) management surface under Settings > Security.
   * The page shipped its entire chrome as inline English on a seven-locale
   * product; every string now resolves through this group and the page sits
   * on the handCodedRails.test.ts NAMED_PAGES roster, so a re-inline reddens
   * the suite. Values are byte-identical to the copy the page hardcoded —
   * translation anchors pinned in handCodedRails.test.ts and in the page's
   * own string-copy currency suite.
   */
  security: {
    // Page chrome (heading block + card title)
    eyebrow: 'Account security',
    title: 'Passkey settings',
    desc: 'Manage your passkeys (WebAuthn/FIDO2 credentials) for passwordless login.',
    cardTitle: 'Registered passkeys',
    // Loading / error / empty states
    loading: 'Loading credentials…',
    loadErrorTitle: 'Couldn’t load passkeys',
    loadFailed: 'Couldn’t load credentials',
    emptyTitle: 'No passkeys registered',
    emptyDescription: 'Add a passkey to enable passwordless login on your devices.',
    // Credential list rows (kind label + registered-on line)
    kindPlatform: 'Platform authenticator',
    kindSecurityKey: 'Security key',
    kindPasskey: 'Passkey',
    registered: 'Registered {date}',
    // Registration form
    nickname: 'Nickname (optional)',
    nicknameExample: 'e.g. Work laptop',
    authenticatorType: 'Authenticator type',
    attachAuto: 'Let device decide',
    attachPlatform: 'Device passkey',
    add: 'Add passkey',
    starting: 'Starting…',
    // Toasts + status lines (COPY LAW 3: these are sentences, they carry the period;
    // deleteError/registerError/loadFailed are the wireErrorLine generic arms —
    // error SENTENCES, but they render as toast/status lines: the page shipped
    // 'Couldn’t delete passkey' and 'Couldn’t load credentials' period-less and
    // 'Couldn’t register the passkey.' with one; the anchors keep each byte-for-byte)
    deleteSuccess: 'Passkey deleted.',
    deleteError: 'Couldn’t delete passkey',
    registerSuccess: 'Passkey registered.',
    registerError: 'Couldn’t register the passkey.',
    registerCancelled: 'Registration was cancelled or timed out — try again.',
    // Delete confirmation (shared ConfirmDialog, R13-05)
    deleteConfirm: 'Deleting this passkey is permanent and cannot be undone — devices using it will fall back to your other sign-in methods.',
    deleteConfirmButton: 'Delete passkey',
    // Explainer sections
    whatTitle: 'What is a passkey?',
    whatBody: 'A passkey is a FIDO2/WebAuthn credential that allows you to log in securely without a password. It uses public-key cryptography to protect your account from phishing and credential theft attacks.',
    notesTitle: 'Security notes',
    noteDevice: 'Passkeys are unique to each device and cannot be reused if lost.',
    noteBackup: 'Keep backup codes or alternative login methods in a safe place.',
    notePermanent: 'Deleting a passkey is permanent and cannot be undone.',
    notePlatform: 'Platform authenticators (like Touch ID or Windows Hello) require the specific device.',
  },
  // DeviceSessionsPage — the auth-token family (D-1a) surface embedded as the
  // Settings > Sessions tab. Titles bound via :title="t(...)" are kept
  // period-less by the CU-071 chrome-title law.
  sessions: {
    eyebrow: 'Your account',
    title: 'Device sessions',
    desc: 'Review the devices signed in to your account and sign out the ones you don’t recognize.',
    cardTitle: 'Active sessions',
    count: '{count} active session | {count} active sessions',
    // UI-41: the server lists at most 200 sessions; a full page is disclosed
    // as a lower bound, never an exact total.
    truncated: '{count}+ active sessions (showing the {count} most recently used)',
    thisDevice: 'This device',
    unknownDevice: 'Unknown device',
    created: 'Signed in {date}',
    lastUsed: 'Last used {date}',
    lastUsedAt: 'Last used {date}, {time} (server time)',
    refresh: 'Refresh',
    loading: 'Loading sessions…',
    revoke: 'Sign out',
    revokeDevice: 'Sign out {device}',
    revokeAll: 'Sign out others',
    revokeConfirm: 'Sign out this session? The device will need to sign in again.',
    revokeConfirmDevice: 'Sign out {device}? The device will need to sign in again.',
    revokeAllConfirm: 'Sign out {count} other session? That device will need to sign in again. | Sign out all {count} other sessions? Every device except this one will need to sign in again.',
    revokeSuccess: 'Signed out of that device.',
    revokeError: 'Couldn’t sign out that session.',
    revokeOthersSuccess: '{count} other session signed out. | {count} other sessions signed out.',
    revokeOthersError: 'Couldn’t finish signing out the other sessions.',
    loadErrorTitle: 'Couldn’t load sessions',
    loadError: 'Couldn’t load your sessions. Check your connection and try again.',
    emptyTitle: 'No active sessions',
    emptyDescription: 'No sessions were returned. Refresh to check again.',
  },
  explore: {
    title: 'Explore similar titles',
    // S-pages-023 (ui-pages-029): EmptyState titles that shipped as module-scope
    // consts in their pages — the const shape builds the English once at import
    // and freezes the locale with it, so a non-English package still read the
    // error card in English. Each value is byte-identical to the literal it
    // replaces; the page renders it through t() at render time.
    loadErrorTitle: 'Couldn’t load similar items',
  },
  recommendations: {
    title: 'For you',
    loadErrorTitle: 'Couldn’t load recommendations',
  },
  history: {
    title: 'Watch history',
    loadErrorTitle: 'Couldn’t load watch history',
    // S-ui-pages-44 — spaced EN form (media.runtimeMinutes keeps the bare 'Nm'
    // on detail chrome; the history meta line wanted a readable unit). The
    // identical-branch pipe is the plural-invariant-unit idiom (cf. de
    // artistsTotal, S-ui-pages-41): '1 min' and '42 min' share the surface
    // form, both segments exist for the CLDR two-category requirement — the
    // one-category locales (ja) keep their single segment per the
    // plural-segment law in locales.test.ts.
    minutesWatched: '{minutes} min | {minutes} min',
  },
  season: {
    // Season page top actions (whole-season Play + per-season-row user data)
    play: 'Play',
    watchlist: 'My list',
    inFavorites: 'In my list',
    addFavorite: 'Add to my list',
    removeFavorite: 'Remove from my list',
    markWatched: 'Mark watched',
    watched: 'Watched',
    markWatchedAria: 'Mark as watched',
    markUnwatchedAria: 'Mark as unwatched',
    noEpisodes: 'No episodes to play yet',
    // Empty/error-state copy (L3)
    loadingAria: 'Loading season',
    loadError: "Couldn’t load this season.",
    loadErrorTitle: "Couldn’t load this season",
    backToSeries: 'Back to series',
    episodes: 'Episodes',
    notFound: 'Season not found',
    notFoundDescription: '{series} has no such season.',
  },
  parental: {
    title: 'Parental controls',
    schedules: 'Schedules',
    tags: 'Tags',
    streamLimits: 'Stream limits',
    createSchedule: 'Create schedule',
    editSchedule: 'Edit schedule',
    scheduleName: 'Name',
    scheduleNamePlaceholder: 'e.g. Weekday Evenings',
    startTime: 'Start time',
    endTime: 'End time',
    days: 'Days',
    active: 'Active',
    inactive: 'Inactive',
    addTag: 'Add tag',
    tagName: 'Tag name',
    tagNamePlaceholder: 'e.g. kids, restricted, work',
    tagType: 'Tag type',
    tagBlocked: 'Blocked',
    tagAllowed: 'Allowed',
    updateLimits: 'Update limits',
    maxConcurrentStreams: 'Max concurrent streams',
    maxBandwidth: 'Max total bandwidth (Kbps)',
    maxBandwidthPlaceholder: 'Leave empty for no limit',
    noProfileSelected: 'No profile selected',
    noProfileSelectedHint: 'Parental controls apply to one profile at a time. Pick a profile to edit its controls.',
    noSchedules: 'No access schedules',
    noSchedulesHint: 'Create schedules to limit when this profile can access content.',
    noTags: 'No tags',
    noTagsHint: 'Add tags to block or allow specific content categories.',
    scheduleUpdated: 'Schedule updated.',
    scheduleCreated: 'Schedule created.',
    scheduleDeleted: 'Schedule deleted.',
    tagAdded: 'Tag added.',
    tagRemoved: 'Tag removed.',
    streamLimitsUpdated: 'Stream limits updated.',
    deleteScheduleConfirm: 'Delete schedule {name}?',
    removeTagConfirm: 'Remove tag {tag}?',
    loadErrorSchedules: "Couldn’t load schedules.",
    loadErrorSchedulesTitle: "Couldn’t load schedules",
    loadErrorTags: "Couldn’t load tags.",
    loadErrorTagsTitle: "Couldn’t load tags",
    loadErrorStreamLimits: "Couldn’t load stream limits.",
    loadErrorStreamLimitsTitle: "Couldn’t load stream limits",
    // M13 option A (deferred lane 2026-11-03): the write-side twins of the
    // loadError trio — the page's error fallbacks, previously inline in the
    // 'Failed to ….' voice m24 deprecated. Same 'Couldn’t ….' law, same shape.
    scheduleSaveError: "Couldn’t save schedule.",
    scheduleDeleteError: "Couldn’t delete schedule.",
    tagAddError: "Couldn’t add tag.",
    tagRemoveError: "Couldn’t remove tag.",
    streamLimitsSaveError: "Couldn’t update stream limits.",
    profileLoadError: "Couldn’t load this profile.",
    retry: 'Retry',
    // phlix-ui__pages::S-pages-025 (ui-pages-032/041): the copy-sweep finish —
    // the header eyebrow, the unidentified-profile badge (the id rides as an
    // {id} param), the tablist accessible name, the two confirm-modal titles
    // and the validation sentences that were still raw literals in the page.
    // Sentence case throughout; the status badge is a label, so it carries no
    // period; the validation messages are complete sentences, so they do.
    eyebrow: 'Profile controls',
    unidentifiedProfile: 'Unidentified profile #{id}',
    sectionsAriaLabel: 'Parental control sections',
    deleteSchedule: 'Delete schedule',
    removeTag: 'Remove tag',
    updateStreamLimits: 'Update stream limits',
    nameRequired: 'Name is required.',
    nameTooLong: 'Name must be 100 characters or less.',
    startTimeInvalid: 'Invalid start time. Use HH:MM (24-hour).',
    endTimeInvalid: 'Invalid end time. Use HH:MM (24-hour).',
    daysRequired: 'At least one day is required.',
    tagNameRequired: 'Tag name is required.',
    tagTooLong: 'Tag must be 100 characters or less.',
    maxStreamsMin: 'Max concurrent streams must be at least 1.',
  },
  admin: {
    // S-admin-046 (ui-admin-026, the ADMIN_ADOPTION.md pilot sweep): the whole
    // TranscodingSettingsPage screen is catalog-bound — the four chrome labels
    // below were already adopted, this block adds the rest of the surface.
    'transcoding.title': 'Transcoding',
    'transcoding.preferredAccelerator': 'Preferred accelerator',
    'transcoding.hdrOutput': 'HDR output',
    'transcoding.toneMapMode': 'Tone map mode',
    'transcoding.help':
      'Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup.',
    'transcoding.accelHelp':
      'Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback.',
    'transcoding.readonlyHelp':
      'Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only.',
    'transcoding.hdrHelp':
      'Control HDR-to-SDR tone mapping for displays that cannot handle native HDR.',
    'transcoding.noAccelerators': 'No accelerators detected.',
    'transcoding.software': 'Software',
    'transcoding.hardware': 'Hardware',
    // The FFmpeg version chip is a brand + version-number badge: the template
    // is identical in every locale (allow-listed in locales.test.ts, same
    // class as player.subtitleFps); only the empty-version fallback is copy.
    'transcoding.ffmpegVersion': 'FFmpeg {version}',
    'transcoding.unknownVersion': 'unknown',
    'transcoding.toneNone': 'None — passthrough, no tone mapping',
    'transcoding.toneZscale': 'Zscale — lightweight filmic tone mapping',
    'transcoding.toneLibplacebo': 'Libplacebo — high-quality HDR → SDR mapping',
    'transcoding.saveButton': 'Save transcoding settings',
    'transcoding.saved': 'Transcoding settings saved.',
    'transcoding.saveError': 'Couldn’t save transcoding settings.',
    'transcoding.loadErrorTitle': 'Couldn’t load transcoding settings',
    settingsRejected: 'The server rejected these settings — nothing was saved.',
    settingsRejectAllMethods:
      'At least one sign-in method must stay enabled. Keep at least one turned on and save again.',
    settingsRejectAdminLockout:
      'This change would leave an active administrator with no usable way to sign in. Enable another sign-in method for them first, then save again.',
    settingsForbidden:
      'You no longer have permission to change server settings. Sign in again as an administrator and try again.',
    settingsConflict:
      'The server could not apply those settings in its current state. Reload the settings and try again.',
    // S-admin-013 (ui-admin-014/027/058/060): the save/validation copy that used
    // to sit in the pages. ONE canonical "fix these fields" template serves the
    // JSON gate, the numeric gate, the 400 field-map arm and the plugin-config
    // banner — the offending field names ride in the {keys} slot, so the four
    // near-duplicate English phrasings collapse to one key. `{detail}` carries the
    // sanitized server sentence behind the rejection line (the
    // `common.detailsUnavailable` {name} pattern is the precedent) so no prose is
    // spliced onto localized copy, and the JSON template keeps ONLY the position
    // out of the engine's parse complaint — never its sentence. (V8's
    // `at position N` counts UTF-16 code units, not bytes.)
    fixBeforeSaving: 'Fix {keys} before saving.',
    settingsSaved: 'Settings saved.',
    settingsRejectedDetail:
      'The server rejected these settings — nothing was saved. ({detail})',
    settingsInvalidJsonAt: 'Invalid JSON at position {position}.',
    settingsInvalidJson: 'Invalid JSON — it could not be parsed.',
    // S-admin-022 (ui-admin-029): the signup-reject toast + confirm sentence.
    // The possessive clitic (`{username}’s signup …`) is restructured into the
    // catalog `{name}` shape so no locale has to bolt an apostrophe onto a
    // variable.
    signupRejected: 'Signup request from {name} rejected.',
    rejectSignupConfirm: 'Reject the signup request from {name}?',
    // S-admin-040 (ui-admin-065): MetricsPage chart LEGEND names. A legend is
    // localized chrome, not a data label — it is the one place a chart speaks a
    // sentence. `p50`/`p95` deliberately stay literal at the call-site: the
    // finding itself carves them out as percentile notation rather than prose.
    'metrics.inMbps': 'In (Mbps)',
    'metrics.outMbps': 'Out (Mbps)',
    'metrics.requests': 'Requests',
    'metrics.errors': 'Errors',
    // S-admin-042 (ui-admin-069): LogsPage's client-side text + level filter
    // over the fetched tail. Partial adoption of the page — the copy this step
    // introduces is catalog-bound; the page's residual prose is not swept yet,
    // so LogsPage stays out of ADMIN_SWEPT_PAGES (same shape as the metrics
    // legend names above). `logs.filterLabel` names the arm that is a VIEW
    // filter: the log wire has no filter parameter, so the screen must not
    // imply the server was asked.
    'logs.filterLabel': 'Filter (client-side)',
    'logs.filterPlaceholder': 'Search the lines on screen',
    'logs.levelsLabel': 'Levels',
    'logs.levelChip': 'Show only {level} lines',
    'logs.clearFilters': 'Clear filters',
    'logs.noMatchesTitle': 'No log lines match this filter',
    'logs.noMatchesHint':
      'Nothing in the fetched tail matches the active text or level filter. Clear it to see every line again.',
    'logs.filteredCount': 'Showing {shown} of {total} lines',
  },
  /**
   * S-ui-design-22 (design-026): FilterBar surface vocabulary — the whole
   * browse-filter chrome in one group (labels, aria names, pill/remove copy).
   */
  filter: {
    searchHint: 'Search titles, people, genres…',
    searchAria: 'Search media',
    clearSearchAria: 'Clear search',
    sortBy: 'Sort by',
    sortAscending: 'Sort ascending',
    sortDescending: 'Sort descending',
    sortArtist: 'Artist',
    sortName: 'Name',
    sortDateAdded: 'Date added',
    sortRuntime: 'Runtime',
    sortGenre: 'Genre',
    filters: 'Filters',
    viewModeGroup: 'View mode',
    viewGrid: 'Grid view',
    viewList: 'List view',
    viewBackdrop: 'Backdrop view',
    viewTable: 'Table view',
    genres: 'Genres',
    addGenre: 'Add a genre…',
    rating: 'Rating',
    type: 'Type',
    metadata: 'Metadata',
    matchStatusGroup: 'Metadata match status',
    matched: 'Matched',
    unmatched: 'Unmatched',
    year: 'Year',
    ratingRange: 'Rating range',
    yearFrom: 'Year from',
    yearTo: 'Year to',
    yearFromHint: 'From',
    yearToHint: 'To',
    min: 'Min',
    max: 'Max',
    minRating: 'Minimum rating',
    maxRating: 'Maximum rating',
    presets: 'Presets',
    presetName: 'Preset name',
    save: 'Save',
    saveCurrent: 'Save current',
    noPresets: 'No saved presets',
    clearAll: 'Clear all',
    deletePreset: 'Delete preset {name}',
    removePill: 'Remove {label}',
    pillFrom: 'From {year}',
    pillTo: 'To {year}',
    pillMinRating: 'Min {rating}★',
    pillMaxRating: 'Max {rating}★',
  },
  /** S-ui-design-22 (design-026): MetadataMatchModal surface copy. */
  match: {
    subjectNoYear: 'Find the right TMDB entry for {name}.',
    subjectWithYear: 'Find the right TMDB entry for {name} ({year}).',
    search: 'Search',
    titlePlaceholder: 'Title to search for',
    yearPlaceholder: 'Any',
    sourceInfo: 'Source info',
    fileLabel: 'File:',
    pathLabel: 'Path:',
    tryAgain: 'Try again',
    searching: 'Searching TMDB',
    noResults: 'No results found',
    noResultsHint: 'Try a different title or clear the year.',
    useThis: 'Use this',
    noDetails: 'No match details were found for that result. Try another.',
  },
  /** S-ui-design-22 (design-026): NetworkHealthIndicator status headline copy. */
  network: {
    statusHealthy: 'Network Healthy',
    statusDegraded: 'Network Degraded',
    statusOffline: 'Network Offline',
    statusLoading: 'Loading health status…',
    statusUnavailable: 'Unable to load health status',
  },
  /** Item detail surfaces (MediaDetail) — sections, credits, trailer modal copy. */
  detail: {
    director: 'Director',
    studios: 'Studios',
    showNameTitles: 'Show {name} titles',
    showTitlesWith: 'Show titles with {name}',
    noOverview: 'No overview available.',
    playTrailer: 'Play Trailer',
    links: 'Links',
    openExternal: 'Open on {provider} (opens in a new tab)',
    crew: 'Crew',
    cast: 'Cast',
    files: 'Files',
    moreLikeThis: 'More like this',
    trailerModalTitle: 'Trailer — {name}',
    trailerFrameTitle: '{name} trailer',
    notYetAvailable: '{action} isn’t available yet.',
  },
  /** Series season tree (SeriesDetail/SeriesSeasons) — headings, counts, file info. */
  series: {
    seasons: 'Seasons',
    loadingSeasons: 'Loading seasons',
    noSeasons: 'This series has no seasons available to watch.',
    episodeCount: '{count} episode | {count} episodes',
    treeAria: 'Seasons and episodes',
    playEpisode: 'Play {title}',
    viewEpisode: 'View {title}',
    filesInfo: 'Files info for {title}',
    filesInfoExpanded: 'Files info for {title} (expanded)',
    collapseFiles: 'Collapse files',
    expandFiles: 'Expand files',
    filesLoading: 'Loading…',
    noFiles: 'No files',
    // phlix-ui__design::S-design-016 — design-023 kept a failed fetch out of
    // the cache but still RENDERED it as noFiles; the error arm gets its copy.
    filesLoadFailed: 'Couldn’t load files.',
  },
  /** Community rating chrome (RatingBadge/UserRatingPicker) — score affordances. */
  rating: {
    none: 'No rating',
    outOfTen: '{score} out of 10',
    signInToRate: 'Sign in to rate',
    rateStar: 'Rate {star} out of {max} stars',
    saved: 'Rating saved.',
  },
  /** Source priority editor (SourcePriorityEditor) — ordering and add controls. */
  source: {
    unknownMark: 'unknown',
    notKnownSource: 'Not a known source',
    moveUp: 'Move {name} up',
    moveDown: 'Move {name} down',
    empty: 'No sources — add one below.',
    addPlaceholder: 'Add a source…',
    add: 'Add a source',
    addLabeled: 'Add a source to {label}',
  },
  /** Admin item data inspector (ItemDataInspector) — read-only JSON view. */
  inspector: {
    title: 'Item data',
    titled: 'Item data — {name}',
    hint: 'Read-only view of this item’s stored data (no changes are saved).',
    noItem: 'No item selected.',
    copied: 'Copied',
    copyJson: 'Copy JSON',
  },
} satisfies Record<string, Record<string, string>>;

/** The full English catalog type (derived from the defaults — single source of truth). */
export type PhlixMessages = typeof DEFAULT_MESSAGES;

/** A top-level catalog group, e.g. `'player'`. */
export type MessageGroup = keyof PhlixMessages;

/**
 * The consumer-supplied override map: every group and every key is optional, so a
 * consumer overrides only the strings they care about and the rest fall back to the
 * English defaults (the "deep partial override").
 */
export type PhlixMessagesConfig = {
  [G in MessageGroup]?: Partial<PhlixMessages[G]>;
};

/** A dotted message key, e.g. `'player.play'` — the argument to `t()`. */
export type MessageKey = {
  [G in MessageGroup]: `${G & string}.${keyof PhlixMessages[G] & string}`;
}[MessageGroup];

/** Interpolation params for `t(key, params)` — `{name}` placeholders in the template. */
export type TranslateParams = Record<string, string | number>;

/** The resolver returned by `createTranslator` / `useMessages().t`. */
export type Translate = (key: MessageKey, params?: TranslateParams) => string;

/** `{name}` placeholder pattern. `\w` = `[A-Za-z0-9_]`, which covers all catalog params. */
const PARAM_PATTERN = /\{(\w+)\}/g;

/**
 * Every plural message in this catalog, derived from the catalog itself
 * rather than listed by hand — a hand-maintained list would drift the moment a
 * plural message was added, and the drift would be silent. `messages.test.ts`
 * asserts this set is non-empty and that every member really does contain a `|`.
 */
export function pluralMessageKeys(): string[] {
  const out: string[] = [];
  for (const [group, entries] of Object.entries(DEFAULT_MESSAGES)) {
    for (const [leaf, value] of Object.entries(entries as Record<string, string>)) {
      if (typeof value === 'string' && isPluralTemplate(value)) out.push(`${group}.${leaf}`);
    }
  }
  return out;
}

/**
 * Merge a consumer override onto the English defaults, per-group. Always returns a
 * fresh object (never the `DEFAULT_MESSAGES` reference, and never mutates it). A
 * non-object group override (e.g. `null` slipping past the types) is ignored so a
 * misuse degrades to the English default rather than throwing.
 */
export function mergeMessages(overrides?: PhlixMessagesConfig): PhlixMessages {
  const out: Record<string, Record<string, string>> = {};
  for (const group of Object.keys(DEFAULT_MESSAGES) as MessageGroup[]) {
    const base = DEFAULT_MESSAGES[group] as Record<string, string>;
    const over = overrides?.[group];
    out[group] =
      over && typeof over === 'object' ? { ...base, ...(over as Record<string, string>) } : { ...base };
  }
  return out as PhlixMessages;
}

/** Replace `{name}` placeholders. A missing/`undefined`/`null` param is left literal (debuggable). */
function interpolate(template: string, params?: TranslateParams): string {
  if (!params) return template;
  return template.replace(PARAM_PATTERN, (match, name: string) => {
    const value = params[name];
    return value === undefined || value === null ? match : String(value);
  });
}

/**
 * Build a `t(key, params?)` resolver bound to the English defaults overlaid with
 * `overrides`. An unknown key (typo, or a not-yet-adopted string) echoes the key
 * itself, so `t()` never returns `undefined`/empty.
 *
 * **Plural selection (S134).** Messages may be authored in the pipe form
 * (`'{count} member | {count} members'`). Until S134 this function only
 * interpolated, so those messages reached the screen with the separator and BOTH
 * forms intact — users literally read `2 member | 2 members`. Selection now runs
 * BEFORE interpolation, via `Intl.PluralRules` (see `utils/plural.ts`), driven by
 * the `count` parameter.
 *
 * A pipe message called without `count` cannot be selected. Rather than fall back
 * to emitting the raw template (the old defect), it degrades to the LAST form —
 * the plural in English, and the `other` slot in every locale — so the worst case
 * is a wrong number agreement rather than punctuation leaking into the UI. The
 * `plural/plural-message-needs-count` ESLint rule flags such call sites, so the
 * degradation is a safety net and not the intended path.
 */
export function createTranslator(overrides?: PhlixMessagesConfig): Translate {
  const messages = mergeMessages(overrides) as Record<string, Record<string, string>>;
  return (key, params) => {
    const dot = key.indexOf('.');
    const group = dot === -1 ? '' : key.slice(0, dot);
    const leaf = dot === -1 ? '' : key.slice(dot + 1);
    const groupObj = messages[group];
    const template = groupObj ? groupObj[leaf] : undefined;
    if (typeof template !== 'string') return key;
    return interpolate(selectPlural(template, params), params);
  };
}

/**
 * Resolve a pipe-form template down to the single form matching `params.count`.
 * A template with no `|` is returned untouched, so non-plural messages pay only a
 * string scan.
 */
function selectPlural(template: string, params?: TranslateParams): string {
  if (!isPluralTemplate(template)) return template;
  const raw = params?.['count'];
  const count = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(count)) {
    const parts = template.split('|');
    return parts[parts.length - 1]!.trim();
  }
  return selectPluralTemplate(template, count);
}
