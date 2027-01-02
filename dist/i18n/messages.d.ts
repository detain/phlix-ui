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
export declare const DEFAULT_MESSAGES: {
    common: {
        retry: string;
        close: string;
        dismiss: string;
        loading: string;
        notifications: string;
        noMatches: string;
        noOptions: string;
        detailsUnavailable: string;
        missingMediaId: string;
        missingSeasonId: string;
        searchPlaceholder: string;
        selectPlaceholder: string;
        breadcrumb: string;
        pageOf: string;
        help: string;
        helpFor: string;
        learnMore: string;
        scrollLeft: string;
        scrollRight: string;
        toggle: string;
        seeAll: string;
        edit: string;
        delete: string;
        remove: string;
        cancel: string;
        create: string;
        update: string;
        notSet: string;
        notFound: string;
    };
    /**
     * phlix-ui-design-042 (S-design-030): HelpPopover chrome. The header fell
     * back to an inline 'Help' literal, bypassing the catalog the trigger name
     * has used since S-ui-design-23; the fallback now resolves here.
     */
    help: {
        /** Popover header when the consumer passes no `title` prop. */
        defaultTitle: string;
    };
    /**
     * phlix-ui__design::S-design-042 (ui-design-058): Tabs chrome. A tablist
     * with no `label` prop rendered unnamed for screen readers; the fallback
     * now resolves here, the same posture as `help.defaultTitle`.
     */
    tabs: {
        /** Accessible name for the tablist when the consumer passes no `label` prop. */
        defaultLabel: string;
    };
    /** Generic chrome for the shared ConfirmDialog (R13-05). */
    confirm: {
        title: string;
        cancel: string;
        confirm: string;
    };
    /** R13-08: the honest terminal for the router catch-all. */
    notFound: {
        title: string;
        description: string;
        goHome: string;
    };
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
        network: string;
        timeout: string;
        requestFailed: string;
    };
    shell: {
        skipToContent: string;
        primaryNav: string;
        openMenu: string;
        menu: string;
        openCommandPalette: string;
        browse: string;
        explore: string;
        recommendations: string;
        watchHistory: string;
        settings: string;
        themeToggleLabel: string;
        account: string;
        accountNamed: string;
        signOut: string;
        signIn: string;
        switchProfile: string;
        manageProfiles: string;
        playlists: string;
        parentalControls: string;
        chunkLoadFailed: string;
        reload: string;
        navAdminGroup: string;
        custodyStarveBanner: string;
    };
    nav: {
        admin: string;
        dashboard: string;
        users: string;
        logs: string;
        webhooks: string;
        webhookLogs: string;
        services: string;
        integrations: string;
        backup: string;
        castDevices: string;
        dlnaServer: string;
        remoteAccess: string;
        liveTv: string;
        collections: string;
        watchHistory: string;
        syncPlay: string;
        libraries: string;
        duplicates: string;
        plugins: string;
        tasks: string;
        transcoding: string;
        settings: string;
        serverTraffic: string;
        auditLogs: string;
        requestQueue: string;
        mcpTokens: string;
    };
    profiles: {
        whoIsWatching: string;
        loading: string;
        active: string;
        manageTitle: string;
        manageHint: string;
        use: string;
        add: string;
        rename: string;
        renameTooShort: string;
        delete: string;
        deleteConfirm: string;
        save: string;
        cancel: string;
        deleteBlocked: string;
        empty: string;
        avatarInvalidType: string;
        avatarTooLarge: string;
        avatarUpdated: string;
        avatarUploadFailed: string;
        avatarRemoved: string;
        avatarRemoveFailed: string;
        pinTitle: string;
        pinHint: string;
        pinLabel: string;
        pinUnlock: string;
        loadError: string;
        switchError: string;
        unknownProfileError: string;
        createError: string;
        renameError: string;
        deleteError: string;
    };
    palette: {
        title: string;
        placeholder: string;
        commands: string;
        recent: string;
        noResults: string;
        searchLibrary: string;
        goToBrowse: string;
        goToSettings: string;
        goToSecuritySettings: string;
        goToSessionSettings: string;
        themeNocturne: string;
        themeDaylight: string;
        themeMidnight: string;
        toggleDensity: string;
        toggleReducedMotion: string;
        toggleAtmosphere: string;
        resetPreferences: string;
        groupNavigation: string;
        groupTheme: string;
        groupPreferences: string;
    };
    auth: {
        loginEyebrow: string;
        loginTitle: string;
        loginSubtitle: string;
        signupEyebrow: string;
        signupTitle: string;
        signupSubtitle: string;
        email: string;
        emailPlaceholder: string;
        password: string;
        passwordPlaceholder: string;
        passwordSignupPlaceholder: string;
        username: string;
        usernamePlaceholder: string;
        usernameOrEmail: string;
        usernameOrEmailPlaceholder: string;
        confirmPassword: string;
        confirmPasswordPlaceholder: string;
        showPassword: string;
        hidePassword: string;
        signIn: string;
        signingIn: string;
        createAccount: string;
        creatingAccount: string;
        orContinueWith: string;
        loginFooterPrompt: string;
        signupLink: string;
        passwordRecoveryHint: string;
        signupFooterPrompt: string;
        signInLink: string;
        emailRequired: string;
        emailInvalid: string;
        passwordRequired: string;
        identifierRequired: string;
        usernameRequired: string;
        usernameMinLength: string;
        passwordChoose: string;
        passwordMinLength: string;
        passwordMismatch: string;
        confirmPasswordRequired: string;
        signInFailed: string;
        serverUnreachable: string;
        signupFailed: string;
        sessionExpired: string;
    };
    connect: {
        eyebrow: string;
        title: string;
        subtitle: string;
        addressLabel: string;
        addressPlaceholder: string;
        hint: string;
        connect: string;
        connecting: string;
        addressRequired: string;
        invalidAddress: string;
        unreachable: string;
        connectAnyway: string;
        plaintextWarning: string;
        plaintextConfirm: string;
        originConfirm: string;
        confirmContinue: string;
        confirmCancel: string;
        scan: string;
        scanning: string;
        scanFailed: string;
        scanEmpty: string;
        scanListLabel: string;
    };
    player: {
        play: string;
        pause: string;
        back: string;
        nowPlaying: string;
        previousEpisode: string;
        nextEpisode: string;
        skipIntro: string;
        skipOutro: string;
        skipLabelIntro: string;
        skipLabelCredits: string;
        skipLabelSkipCredits: string;
        seekBackward: string;
        seekForward: string;
        keyboardShortcuts: string;
        sleepTimer: string;
        sleepTimerRemaining: string;
        pip: string;
        exitPip: string;
        theater: string;
        exitTheater: string;
        fullscreen: string;
        exitFullscreen: string;
        miniPlayer: string;
        expand: string;
        closePlayer: string;
        seek: string;
        shuffle: string;
        repeat: string;
        selectTrack: string;
        queue: string;
        queueEmpty: string;
        removeFromQueue: string;
        /**
         * S-player-045 / ui-player-083 — the queue's reorder affordances. Named for
         * the track, because a screen reader announces the button out of row order
         * ("Move Karma Police up"), and a bare "Move up" over six identical rows
         * says nothing about which one it will move.
         */
        moveUp: string;
        moveDown: string;
        /** Label of the affordance that opens the queue sheet below 768 px. */
        openQueue: string;
        mute: string;
        unmute: string;
        volume: string;
        playbackSpeed: string;
        quality: string;
        qualityAuto: string;
        qualityAutoActive: string;
        qualityOriginal: string;
        directStream: string;
        qualityDirectStream: string;
        captionsOn: string;
        captionsOff: string;
        captionsAndSubtitles: string;
        subtitles: string;
        subtitleTrack: string;
        off: string;
        audio: string;
        audioTrack: string;
        audioOriginal: string;
        captionStyle: string;
        size: string;
        captionSize: string;
        color: string;
        captionColor: string;
        background: string;
        captionBackground: string;
        edge: string;
        captionEdge: string;
        subtitleDelay: string;
        audioDelay: string;
        delayDecrease: string;
        delayIncrease: string;
        delayReset: string;
        delayValue: string;
        captionSizeSmall: string;
        captionSizeMedium: string;
        captionSizeLarge: string;
        captionSizeExtraLarge: string;
        captionColorWhite: string;
        captionColorYellow: string;
        captionColorCyan: string;
        captionColorGreen: string;
        captionBackgroundSemi: string;
        captionBackgroundSolid: string;
        captionEdgeNone: string;
        captionEdgeDropShadow: string;
        captionEdgeOutline: string;
        captionEdgeRaised: string;
        trackNumbered: string;
        audioTrackNumbered: string;
        addSubtitles: string;
        subtitleSearchTitle: string;
        subtitleSearchLanguages: string;
        subtitleSearchAction: string;
        subtitleSearching: string;
        subtitleSearchEmpty: string;
        subtitleSearchEmptyHint: string;
        subtitleSearchPrompt: string;
        subtitleSearchError: string;
        subtitleAdd: string;
        subtitleAdding: string;
        subtitleAdded: string;
        subtitleAddedGeneric: string;
        subtitleAddError: string;
        subtitleAddNotFound: string;
        subtitleQuota: string;
        subtitleQuotaRemaining: string;
        subtitleQuotaReset: string;
        subtitleHearingImpaired: string;
        subtitleHearingImpairedFull: string;
        subtitleRating: string;
        subtitleDownloads: string;
        subtitleFps: string;
        subtitleAddLabel: string;
        chapters: string;
        chapterList: string;
        noChapters: string;
        keyboard: string;
        arrowLeft: string;
        arrowRight: string;
        arrowUp: string;
        arrowDown: string;
        resumePlayback: string;
        resumeFrom: string;
        resume: string;
        startOver: string;
        upNext: string;
        startsIn: string;
        startingNow: string;
        buffering: string;
        playNow: string;
        cancel: string;
        transcodePreparingHeading: string;
        transcodePreparingTitled: string;
        transcodePreparingUntitled: string;
        transcodeHeading: string;
        transcodeBodyTitled: string;
        transcodeBodyUntitled: string;
        goBack: string;
        pendingPlayFailed: string;
        themeMute: string;
        themeUnmute: string;
        themeStop: string;
        skipControls: string;
        backToAudiobook: string;
        byAuthor: string;
        chapterNumber: string;
        skipBack30: string;
        skipForward30: string;
        playbackSpeedValue: string;
        missingAudiobookId: string;
        audiobookNotFound: string;
        audiobookLoadFailed: string;
        findSimilar: string;
        similarMedia: string;
        similarIntro: string;
        similarOutro: string;
        similarCredits: string;
        similarAd: string;
        similarSearching: string;
        similarEmpty: string;
        similarEmptyHint: string;
        similarFailed: string;
        castButton: string;
        castMenuTitle: string;
        castSearching: string;
        castNoneFound: string;
        castLoadFailed: string;
        castFamilyChromecast: string;
        castFamilyAirplay: string;
        castFamilyRoku: string;
        castFamilyDlna: string;
        castTakeOver: string;
        castSendBack: string;
        castActiveSession: string;
        castStarted: string;
        castStartFailed: string;
        castStopFailed: string;
    };
    /**
     * Per-item user-data actions shared by every surface that offers favorite /
     * watchlist / watched affordances (MediaDetail hero, MiniPlayer, ...). The
     * `season` group keeps its own copies for season-row context; these are the
     * canonical generic strings (audit L3).
     */
    invite: {
        title: string;
        accepting: string;
        granted: string;
        viewShared: string;
        lead: string;
        needAuth: string;
        notFound: string;
        expired: string;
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
        sessionExpired: string;
        invalidToken: string;
        failed: string;
        revokeConfirm: string;
        revokeLabel: string;
        revoked: string;
        revokeFailed: string;
        linkCopied: string;
        linkCopyFailed: string;
        urlCopied: string;
        urlCopyFailed: string;
        tokenCopied: string;
        tokenCopyFailed: string;
    };
    shares: {
        revokeConfirm: string;
        revokeLabel: string;
        revoked: string;
        revokeFailed: string;
        permRead: string;
        permReadwrite: string;
        statusPending: string;
        statusAccepted: string;
        statusRejected: string;
        statusActive: string;
        statusRevoked: string;
    };
    /**
     * Server surfaces (ServerDetailPage) — phlix-ui__pages::S-pages-027
     * (ui-pages-034). `status` is the hub's server ENUM
     * (`online | offline | claiming | disabled`, `@phlix/contracts`
     * SERVER_STATUS); the VALUES stay the API contract and only the badge copy
     * rides the catalog. MyServersPage keeps its own label table (reference
     * idiom) — this group serves the detail surface.
     */
    servers: {
        statusOnline: string;
        statusOffline: string;
        statusClaiming: string;
        statusDisabled: string;
    };
    /**
     * FederationPage (`/app/federation`) peer-management surfaces
     * (phlix-ui__pages::S-pages-042 / ui-pages-058). The page stays a documented
     * copy carve-out (its body prose is not swept), but the peer-removal
     * confirmation shipped as a JS template literal whose `${name}` slot locked
     * the whole sentence's word order regardless of locale — that one sentence is
     * the exception pulled onto the catalog here, as a `{name}` param key.
     */
    federation: {
        removeConfirm: string;
    };
    itemActions: {
        addFavorite: string;
        removeFavorite: string;
        inFavorites: string;
        watchlist: string;
        /** M-UI-02 — the card/detail favorite toggle's delivery toast (one word with the rail heading). */
        addedToList: string;
        removedFromList: string;
        markWatched: string;
        watched: string;
        markWatchedAria: string;
        markUnwatchedAria: string;
        /** CU-074 (ui__copywriter #4) — settled noun/verb pair, not drift: the rail
         *  is the noun (BrowsePage’s inline “Continue watching”), the action is the
         *  verb (this key + the player’s resume keys). Netflix idiom; keep both. */
        resumeProgress: string;
        moreInfo: string;
        moreActions: string;
        matchMetadata: string;
        addToPlaylist: string;
        markUnwatched: string;
        download: string;
        missingEpisodes: string;
        editMetadata: string;
        editImages: string;
        exploreData: string;
        remove: string;
        dangerSuffix: string;
        favoriteAddError: string;
        favoriteRemoveError: string;
        markWatchedError: string;
        markUnwatchedError: string;
        ratingSaveError: string;
        downloadPreparing: string;
        downloadUnsafe: string;
        downloadStarted: string;
        downloadFailed: string;
        missingLoading: string;
        noMissingEpisodes: string;
        missingEpisodesCount: string;
        missingEpisodesFailed: string;
        shuffleNothing: string;
        shuffleQueued: string;
        shuffleFailed: string;
        like: string;
        dislike: string;
    };
    /** S-ui-design-23 (design-053): library-card badge vocabulary. */
    media: {
        new: string;
        loadingMedia: string;
        loadingMore: string;
        backToTop: string;
        loadFailed: string;
        loadMoreFailed: string;
        titlesLoadFailed: string;
        choosePoster: string;
        posterSubject: string;
        loadingPosters: string;
        tmdbNotConfigured: string;
        tmdbMetadataHint: string;
        tmdbPosterHint: string;
        postersAlt: string;
        posterAlt: string;
        posterAltCurrent: string;
        noPosters: string;
        noPostersHint: string;
        runtimeMinutes: string;
    };
    /** Reader chrome (BookReaderPage) — typography/color affordance titles. */
    reader: {
        decreaseFont: string;
        increaseFont: string;
        lightMode: string;
        sepiaMode: string;
        darkMode: string;
    };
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
        title: string;
        revokeSuccess: string;
        revokeFailed: string;
        subtitle: string;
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
        hintUse: string;
        hintYou: string;
        hintOnce: string;
        newToken: string;
        loadErrorTitle: string;
        /** Toast fallback when the load fails with no wire message; the old raw
         *  said 'Failed to load MCP tokens.' — the 'Failed to' voice is banned from
         *  the catalog (locales.test.ts walk), so this keeps the Couldn’t family. */
        loadFailedToast: string;
        emptyTitle: string;
        emptyDescription: string;
        statusRevoked: string;
        statusExpired: string;
        statusActive: string;
        noScopes: string;
        created: string;
        expires: string;
        neverUsed: string;
        revoke: string;
        newTitle: string;
        nameLabel: string;
        namePlaceholder: string;
        scopesLegend: string;
        scopesHint: string;
        scopesWarn: string;
        scopeRequiredToast: string;
        /** Create-failure toast fallback (see loadFailedToast for the voice law). */
        createFailedToast: string;
        createButton: string;
        copied: string;
        copyFailed: string;
        revealTitle: string;
        revealWarn: string;
        copy: string;
        /** The reveal dialog's how-to-use sentence. ONE key: the chips ride it as
         *  {header}/{endpoint}/{prefix} params (rendered as <code> by the page, the
         *  values are the protocol constants in api/mcp-tokens.ts), so a translator
         *  owns the word order around them — this is the S-pages-026 cure for the
         *  sentence whose markup used to lock English syntax in place. */
        revealUse: string;
        scopesOf: string;
        scopesNone: string;
        ackSaved: string;
        done: string;
        revokeConfirmTitle: string;
        revokeConfirmBody: string;
        revokeToken: string;
        unnamed: string;
    };
    syncplay: {
        syncPlay: string;
        inRoom: string;
        createRoom: string;
        joinRoom: string;
        leaveRoom: string;
        /**
         * ui__webux m25 — leaving a group is consequential for everyone in it;
         * the confirmation states the stake, per the review's own voice: others
         * lose sync when the host walks.
         */
        leaveConfirm: string;
        /** Confirmation shown when the modal's `joined` event is consumed (S285). */
        joinedRoom: string;
        /** ui-player-080 (S-player-044): the join-mode echo of the room picked from
         *  the listing. The listing row fills only the opaque group id, so without
         *  this the one human-readable fact the member acted on vanished the moment
         *  they clicked. Status prose, so it carries the period (copy law 3). */
        joiningRoom: string;
        members: string;
        /** phlix-ui-player-050: '+n more' chip on the member list — localized and
         *  interpolated (was hardcoded English in the template). The phrase is
         *  number-invariant, so a single segment; `{count}` rides the established
         *  interpolation seam, no hand-rolled plural. */
        moreMembers: string;
        /**
         * phlix-ui__player::S-player-050 (review ui-player-051): the display of a
         * member whose wire row carries NO name. `normalizeMembers()` used to bake
         * the English literal `'Unknown'` into the view-model, so this string — and
         * only this string — may stand for that gap, in every locale. Named on the
         * house `cast.unknownDevice` pattern (a label, so no terminal period).
         */
        unknownMember: string;
        synced: string;
        outOfSync: string;
        reSyncing: string;
        roomName: string;
        roomId: string;
        create: string;
        join: string;
        cancel: string;
        loading: string;
        noRooms: string;
        errorCreate: string;
        errorJoin: string;
        errorLeave: string;
        errorLoadRooms: string;
        errorRefreshState: string;
        errorRefreshMembers: string;
        commandNotDelivered: string;
        yourRole: string;
        roleOwner: string;
        roleMember: string;
        roleEditor: string;
        roleContributor: string;
        currentRoom: string;
        notInRoom: string;
        notInRoomHint: string;
        title: string;
        roomNamePlaceholder: string;
        roomIdPlaceholder: string;
        waitingForMembers: string;
        rewind: string;
        fastForward: string;
        playAll: string;
        pauseAll: string;
        /** Accessible name of the create/join radiogroup in SyncPlayModal (L1). */
        modeSelect: string;
        /** M-UI-12: toast when a synced transport command cannot reach the wire. */
        commandFailed: string;
        /** M-UI-12: generic toast for an unregistered `syncplay_error` code; registered codes localize through `src/i18n/errors.ts`. */
        commandRejected: string;
        /** phlix-ui-player-011: terminal banner when the reconnect ladder has parked — distinct from the transient re-syncing wait. */
        reconnectExhausted: string;
        /** S-ui-once-44 (phlix-ui-once-010): the bearer WS carrier cannot exist under cookie custody — rail shown on the starved watch-group surfaces. */
        cookieCustodyUnavailable: string;
        /**
         * S-player-046 (phlix-ui-player-060): the malformed-frame count surfaced
         * in `SyncPlayOverlay`. Pipe plural per the catalog law — the call site
         * passes `count` (enforced at lint time by
         * `eslint-rules/plural-message-needs-count`, which derives its key list
         * from this file). Worded around what the client DID (ignored them) rather
         * than what it lost, because a junk frame never reached the reducer: the
         * socket stayed up and the valid frames still flowed.
         */
        malformedFrames: string;
        /** M-UI-14: label of the group-gate field in both modal modes. */
        roomPassword: string;
        /** M-UI-14: create-mode helper — the gate is optional there, and presence is the ONLY public/private signal the server has. */
        passwordOptional: string;
        /** M-UI-14: shown under the join-mode field once the target is known to be locked (picked from the listing, or a refused attempt). */
        lockedRoomHint: string;
        /** M-UI-14: accessible label of the lock icon on a listing row. */
        lockedRoom: string;
        /** M-UI-14: heading of the join listing — since M-UI-14 it carries locked rooms too, so the old "Public rooms" name would lie. */
        availableRooms: string;
    };
    /** LibraryPage surfaces (m13/i18n routing): the page's toasts, count badge and empty-state title. */
    library: {
        titlesCount: string;
        posterUpdated: string;
        nothingToPlay: string;
        markedWatched: string;
        markedUnwatched: string;
        itemRemoved: string;
        itemRemoveFailed: string;
        unknownError: string;
        loadTitlesError: string;
        loadTitlesErrorTitle: string;
        noMediaTitle: string;
        noMediaHint: string;
        metadataUpdated: string;
        scanIdle: string;
        scanQueued: string;
        scanRunning: string;
        scanCompleted: string;
        scanFailed: string;
        scanStatusUnavailable: string;
        scanFailedHint: string;
        scanFailedDetails: string;
        typeMovie: string;
        typeSeries: string;
        typeMusic: string;
        typePhoto: string;
        typeVideo: string;
        typeBook: string;
        typeAudiobook: string;
    };
    browse: {
        continueWatching: string;
        nextUp: string;
        recommended: string;
        mostWatched: string;
        noLibrariesTitle: string;
        noLibrariesDescription: string;
        loadNextUpError: string;
        loadFavoritesError: string;
        loadRecommendationsError: string;
        loadMostWatchedError: string;
        loadingLibraries: string;
        loadLibrariesError: string;
        loadErrorTitle: string;
        removeConfirm: string;
        rowLoadError: string;
    };
    playlist: {
        loadError: string;
        loadErrorTitle: string;
        itemsCount: string;
        play: string;
        delete: string;
        deleteConfirm: string;
        readOnly: string;
        emptyTitle: string;
        emptyHintManage: string;
        emptyHintReadOnly: string;
        removeAria: string;
        loading: string;
        removed: string;
        removeFailed: string;
        undo: string;
        restoreFailed: string;
        deleted: string;
        deleteFailed: string;
        pickerChoice: string;
        existingTab: string;
        newTab: string;
        loadingPlaylists: string;
        noPlaylistsTitle: string;
        noPlaylistsHint: string;
        selectLabel: string;
        selectPlaceholder: string;
        noLibraryId: string;
        nameLabel: string;
        namePlaceholder: string;
        manage: string;
        sharedReadOnly: string;
        add: string;
        loadListFailed: string;
        loadListErrorTitle: string;
        addedTo: string;
        addFailed: string;
        createFailed: string;
        createdAddFailed: string;
        deleteEmpty: string;
        emptyDeleted: string;
        emptyDeleteFailed: string;
        confirmDelete: string;
    };
    bulk: {
        selected: string;
        selectAll: string;
        clear: string;
        selectMode: string;
        done: string;
        selectItem: string;
        deselectItem: string;
        removeFromPlaylist: string;
        pickPlaylist: string;
        addedCount: string;
        markWatchedCount: string;
        alreadyWatched: string;
        removedCount: string;
        failedCount: string;
    };
    music: {
        title: string;
        titleColumn: string;
        nav: string;
        artists: string;
        albums: string;
        tracks: string;
        play: string;
        pause: string;
        previous: string;
        next: string;
        seek: string;
        noArtists: string;
        noAlbums: string;
        noTracks: string;
        albumCount: string;
        trackCount: string;
        year: string;
        duration: string;
        nowPlaying: string;
        loading: string;
        streamError: string;
        crossfade: string;
        crossfadeDuration: string;
        crossfadeSeconds: string;
        gapless: string;
        audioQuality: string;
        qualityLow: string;
        qualityMedium: string;
        qualityHigh: string;
        qualityLossless: string;
        allTracks: string;
        searchTracks: string;
        playAll: string;
        matching: string;
        noTracksMatch: string;
        selectTrack: string;
        artist: string;
        album: string;
        /**
         * @deprecated Unused since S110 replaced `MusicTracksPage`'s hand-rolled
         * `N – M of TOTAL` pager text with the shared `MusicPager`, whose readout is
         * `music.showingRange` / `music.pageOf`. Kept so an existing consumer override
         * does not become a typecheck error; overriding it now changes nothing.
         */
        of: string;
        artistsTotal: string;
        albumsTotal: string;
        tracksTotal: string;
        /**
         * The count of a PAGE-LOCAL result, said out loud. `MusicTracksPage`'s search box
         * filters the 100 loaded rows, not the 29,245-row library, so while a query is
         * active the count must not use `tracksTotal` — that reads exactly like a library
         * total and hides the fact that the library may hold hundreds more matches
         * (library-wide search is `/app/search`).
         */
        tracksOnPage: string;
        showingRange: string;
        pageOf: string;
        firstPage: string;
        prevPage: string;
        nextPage: string;
        lastPage: string;
        jumpToPage: string;
        /**
         * Shown when ONE page of a listing fails to load. Deliberately says the user's
         * place is intact, because it is: a failed page leaves the previously loaded rows
         * and the pager untouched, so the failure is a blip and not a dead end.
         */
        pageLoadFailed: string;
        /** Accessible name of a pager landmark when it has no listing name. */
        pagination: string;
        /**
         * Accessible name of a pager landmark, composed with the name of the listing it
         * pages — "Artists pagination". Passing the bare listing name would announce the
         * landmark identically to the grid it sits under.
         */
        paginationOf: string;
        shuffle: string;
        queue: string;
        queueEmpty: string;
        removeFromQueue: string;
        albumNotFound: string;
        artistNotFound: string;
        artistsNotFound: string;
        artistsDescription: string;
        trackListing: string;
        searchTracksAria: string;
        musicTracksAria: string;
    };
    /** Books list/detail surfaces (S-ui-pages-18, phlix-ui-pages-050). */
    books: {
        loadFailed: string;
        missingBookId: string;
        notFound: string;
        pagesCount: string;
    };
    /**
     * AudiobooksPage (`/app/audiobooks`) surfaces (S-pages-016, findings
     * ui-pages-020 + ui-pages-021). The listing flattened every load failure to
     * the raw-English constant 'Couldn’t load audiobooks' (the page is on the
     * copy-carve-out roster, but a wire-error line is classified copy, not a
     * deferred label sweep — the books twin `books.loadFailed` predates this and
     * the reader now rides that one).
     */
    audiobooks: {
        loadFailed: string;
    };
    /** PhotoAlbumsPage (`/app/photo/albums`) group headers (S-ui-pages-40, phlix-ui-pages-009). */
    photos: {
        undated: string;
        slideshowNoLibrary: string;
    };
    /** SearchPage (`/app/search`) surfaces (ui__webux M5). */
    search: {
        /**
         * The cap line: the endpoint serves one capped page but the wire `total`
         * is the full match count, so a partial list must say so instead of
         * reading like the complete answer. Both numbers arrive pre-formatted at
         * the call site (house idiom, cf. music.showingRange).
         */
        showingOf: string;
        /**
         * The accessible NAME of the primary search input (ui__webux m27). The
         * placeholder is a hint, not a name — assistive tech needs aria-label.
         * Mirrored in all seven catalogs; phrasing follows each locale's own
         * search idiom (de/it/pt_BR "durchsuchen/Cerca/Pesquisar", ja 検索).
         */
        inputLabel: string;
        /**
         * The error card's fallback description (phlix-ui-pages-049). Replaced
         * the raw `ApiError` message the card used to render verbatim — server
         * debug prose (SQLSTATE-style) must never be user-facing copy; see
         * `src/pages/searchErrors.ts`. Description position, so the sentence
         * keeps its terminal period (CU-071 binds `:title`-bound keys only).
         * Voice follows the `Couldn’t ….` error family (ui__copywriter major-1).
         */
        requestFailed: string;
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
        title: string;
        inputPlaceholder: string;
        submit: string;
        searching: string;
        failedTitle: string;
        emptyTitle: string;
        emptyDescription: string;
        noResultsTitle: string;
        noResultsDescription: string;
        /**
         * S-ui-once-38 (finding phlix-ui-once-047): results are grouped by media
         * kind under sticky section headings. The keys mirror the canonical
         * MediaType union from @phlix/contracts in declaration order — the union
         * grows, the missing key is a compile error on SearchPage's Record.
         * Headings are period-less per the copy law; `kindOther` is the catch-all
         * for kinds the catalog has not named (or unknown wire values).
         */
        kindMovie: string;
        kindSeries: string;
        kindSeason: string;
        kindEpisode: string;
        kindTrack: string;
        kindMusic: string;
        kindAlbum: string;
        kindArtist: string;
        kindVideo: string;
        kindAudio: string;
        kindBook: string;
        kindPhoto: string;
        kindAudiobook: string;
        kindOther: string;
    };
    settings: {
        theme: string;
        themeCatalogueUnavailable: string;
        themeLoadFailed: string;
        themeSavedLocally: string;
        accent: string;
        accentColor: string;
        display: string;
        atmosphere: string;
        playback: string;
        subtitles: string;
        density: string;
        gridDensity: string;
        cardSize: string;
        motion: string;
        filmGrainGlow: string;
        autoplayNext: string;
        defaultVolume: string;
        defaultQuality: string;
        crossfade: string;
        crossfadeDuration: string;
        gaplessEnabled: string;
        preferredAudioQuality: string;
        loudnessNormalization: string;
        loudnessNormalizationHelp: string;
        screensaver: string;
        screensaverDelay: string;
        screensaverHelp: string;
        defaultLanguage: string;
        defaultSubtitleLanguage: string;
        captionSize: string;
        captionColor: string;
        captionBackground: string;
        captionEdge: string;
        resetAll: string;
        resetConfirm: string;
        resetDone: string;
        preferences: string;
        title: string;
        sectionsLabel: string;
        tabAppearance: string;
        tabPlayback: string;
        tabSecurity: string;
        tabSessions: string;
        tabServer: string;
        unsaved: string;
        saveGroup: string;
        groupSaved: string;
        groupSaveError: string;
        loadFailed: string;
        loadErrorTitle: string;
        passkeyNotCreated: string;
    };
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
        eyebrow: string;
        title: string;
        desc: string;
        cardTitle: string;
        loading: string;
        loadErrorTitle: string;
        loadFailed: string;
        emptyTitle: string;
        emptyDescription: string;
        kindPlatform: string;
        kindSecurityKey: string;
        kindPasskey: string;
        registered: string;
        nickname: string;
        nicknameExample: string;
        authenticatorType: string;
        attachAuto: string;
        attachPlatform: string;
        add: string;
        starting: string;
        deleteSuccess: string;
        deleteError: string;
        registerSuccess: string;
        registerError: string;
        registerCancelled: string;
        deleteConfirm: string;
        deleteConfirmButton: string;
        whatTitle: string;
        whatBody: string;
        notesTitle: string;
        noteDevice: string;
        noteBackup: string;
        notePermanent: string;
        notePlatform: string;
    };
    sessions: {
        eyebrow: string;
        title: string;
        desc: string;
        cardTitle: string;
        count: string;
        truncated: string;
        thisDevice: string;
        unknownDevice: string;
        created: string;
        lastUsed: string;
        lastUsedAt: string;
        refresh: string;
        loading: string;
        revoke: string;
        revokeDevice: string;
        revokeAll: string;
        revokeConfirm: string;
        revokeConfirmDevice: string;
        revokeAllConfirm: string;
        revokeSuccess: string;
        revokeError: string;
        revokeOthersSuccess: string;
        revokeOthersError: string;
        loadErrorTitle: string;
        loadError: string;
        emptyTitle: string;
        emptyDescription: string;
    };
    explore: {
        title: string;
        loadErrorTitle: string;
    };
    recommendations: {
        title: string;
        loadErrorTitle: string;
    };
    history: {
        title: string;
        loadErrorTitle: string;
        minutesWatched: string;
    };
    season: {
        play: string;
        watchlist: string;
        inFavorites: string;
        addFavorite: string;
        removeFavorite: string;
        markWatched: string;
        watched: string;
        markWatchedAria: string;
        markUnwatchedAria: string;
        noEpisodes: string;
        loadingAria: string;
        loadError: string;
        loadErrorTitle: string;
        backToSeries: string;
        episodes: string;
        notFound: string;
        notFoundDescription: string;
    };
    parental: {
        title: string;
        schedules: string;
        tags: string;
        streamLimits: string;
        createSchedule: string;
        editSchedule: string;
        scheduleName: string;
        scheduleNamePlaceholder: string;
        startTime: string;
        endTime: string;
        days: string;
        active: string;
        inactive: string;
        addTag: string;
        tagName: string;
        tagNamePlaceholder: string;
        tagType: string;
        tagBlocked: string;
        tagAllowed: string;
        updateLimits: string;
        maxConcurrentStreams: string;
        maxBandwidth: string;
        maxBandwidthPlaceholder: string;
        noProfileSelected: string;
        noProfileSelectedHint: string;
        noSchedules: string;
        noSchedulesHint: string;
        noTags: string;
        noTagsHint: string;
        scheduleUpdated: string;
        scheduleCreated: string;
        scheduleDeleted: string;
        tagAdded: string;
        tagRemoved: string;
        streamLimitsUpdated: string;
        deleteScheduleConfirm: string;
        removeTagConfirm: string;
        loadErrorSchedules: string;
        loadErrorSchedulesTitle: string;
        loadErrorTags: string;
        loadErrorTagsTitle: string;
        loadErrorStreamLimits: string;
        loadErrorStreamLimitsTitle: string;
        scheduleSaveError: string;
        scheduleDeleteError: string;
        tagAddError: string;
        tagRemoveError: string;
        streamLimitsSaveError: string;
        profileLoadError: string;
        retry: string;
        eyebrow: string;
        unidentifiedProfile: string;
        sectionsAriaLabel: string;
        deleteSchedule: string;
        removeTag: string;
        updateStreamLimits: string;
        nameRequired: string;
        nameTooLong: string;
        startTimeInvalid: string;
        endTimeInvalid: string;
        daysRequired: string;
        tagNameRequired: string;
        tagTooLong: string;
        maxStreamsMin: string;
    };
    admin: {
        'transcoding.title': string;
        'transcoding.preferredAccelerator': string;
        'transcoding.hdrOutput': string;
        'transcoding.toneMapMode': string;
        'transcoding.help': string;
        'transcoding.accelHelp': string;
        'transcoding.readonlyHelp': string;
        'transcoding.hdrHelp': string;
        'transcoding.noAccelerators': string;
        'transcoding.software': string;
        'transcoding.hardware': string;
        'transcoding.ffmpegVersion': string;
        'transcoding.unknownVersion': string;
        'transcoding.toneNone': string;
        'transcoding.toneZscale': string;
        'transcoding.toneLibplacebo': string;
        'transcoding.saveButton': string;
        'transcoding.saved': string;
        'transcoding.saveError': string;
        'transcoding.loadErrorTitle': string;
        settingsRejected: string;
        settingsRejectAllMethods: string;
        settingsRejectAdminLockout: string;
        settingsForbidden: string;
        settingsConflict: string;
        fixBeforeSaving: string;
        settingsSaved: string;
        settingsRejectedDetail: string;
        settingsInvalidJsonAt: string;
        settingsInvalidJson: string;
        signupRejected: string;
        rejectSignupConfirm: string;
        'metrics.inMbps': string;
        'metrics.outMbps': string;
        'metrics.requests': string;
        'metrics.errors': string;
        'logs.filterLabel': string;
        'logs.filterPlaceholder': string;
        'logs.levelsLabel': string;
        'logs.levelChip': string;
        'logs.clearFilters': string;
        'logs.noMatchesTitle': string;
        'logs.noMatchesHint': string;
        'logs.filteredCount': string;
    };
    /**
     * S-ui-design-22 (design-026): FilterBar surface vocabulary — the whole
     * browse-filter chrome in one group (labels, aria names, pill/remove copy).
     */
    filter: {
        searchHint: string;
        searchAria: string;
        clearSearchAria: string;
        sortBy: string;
        sortAscending: string;
        sortDescending: string;
        sortArtist: string;
        sortName: string;
        sortDateAdded: string;
        sortRuntime: string;
        sortGenre: string;
        filters: string;
        viewModeGroup: string;
        viewGrid: string;
        viewList: string;
        viewBackdrop: string;
        viewTable: string;
        genres: string;
        addGenre: string;
        rating: string;
        type: string;
        metadata: string;
        matchStatusGroup: string;
        matched: string;
        unmatched: string;
        year: string;
        ratingRange: string;
        yearFrom: string;
        yearTo: string;
        yearFromHint: string;
        yearToHint: string;
        min: string;
        max: string;
        minRating: string;
        maxRating: string;
        presets: string;
        presetName: string;
        save: string;
        saveCurrent: string;
        noPresets: string;
        clearAll: string;
        deletePreset: string;
        removePill: string;
        pillFrom: string;
        pillTo: string;
        pillMinRating: string;
        pillMaxRating: string;
    };
    /** S-ui-design-22 (design-026): MetadataMatchModal surface copy. */
    match: {
        subjectNoYear: string;
        subjectWithYear: string;
        search: string;
        titlePlaceholder: string;
        yearPlaceholder: string;
        sourceInfo: string;
        fileLabel: string;
        pathLabel: string;
        tryAgain: string;
        searching: string;
        noResults: string;
        noResultsHint: string;
        useThis: string;
        noDetails: string;
    };
    /** S-ui-design-22 (design-026): NetworkHealthIndicator status headline copy. */
    network: {
        statusHealthy: string;
        statusDegraded: string;
        statusOffline: string;
        statusLoading: string;
        statusUnavailable: string;
    };
    /** Item detail surfaces (MediaDetail) — sections, credits, trailer modal copy. */
    detail: {
        director: string;
        studios: string;
        showNameTitles: string;
        showTitlesWith: string;
        noOverview: string;
        playTrailer: string;
        links: string;
        openExternal: string;
        crew: string;
        cast: string;
        files: string;
        moreLikeThis: string;
        trailerModalTitle: string;
        trailerFrameTitle: string;
        notYetAvailable: string;
    };
    /** Series season tree (SeriesDetail/SeriesSeasons) — headings, counts, file info. */
    series: {
        seasons: string;
        loadingSeasons: string;
        noSeasons: string;
        episodeCount: string;
        treeAria: string;
        playEpisode: string;
        viewEpisode: string;
        filesInfo: string;
        filesInfoExpanded: string;
        collapseFiles: string;
        expandFiles: string;
        filesLoading: string;
        noFiles: string;
        filesLoadFailed: string;
    };
    /** Community rating chrome (RatingBadge/UserRatingPicker) — score affordances. */
    rating: {
        none: string;
        outOfTen: string;
        signInToRate: string;
        rateStar: string;
        saved: string;
    };
    /** Source priority editor (SourcePriorityEditor) — ordering and add controls. */
    source: {
        unknownMark: string;
        notKnownSource: string;
        moveUp: string;
        moveDown: string;
        empty: string;
        addPlaceholder: string;
        add: string;
        addLabeled: string;
    };
    /** Admin item data inspector (ItemDataInspector) — read-only JSON view. */
    inspector: {
        title: string;
        titled: string;
        hint: string;
        noItem: string;
        copied: string;
        copyJson: string;
    };
};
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
/**
 * Every plural message in this catalog, derived from the catalog itself
 * rather than listed by hand — a hand-maintained list would drift the moment a
 * plural message was added, and the drift would be silent. `messages.test.ts`
 * asserts this set is non-empty and that every member really does contain a `|`.
 */
export declare function pluralMessageKeys(): string[];
/**
 * Merge a consumer override onto the English defaults, per-group. Always returns a
 * fresh object (never the `DEFAULT_MESSAGES` reference, and never mutates it). A
 * non-object group override (e.g. `null` slipping past the types) is ignored so a
 * misuse degrades to the English default rather than throwing.
 */
export declare function mergeMessages(overrides?: PhlixMessagesConfig): PhlixMessages;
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
export declare function createTranslator(overrides?: PhlixMessagesConfig): Translate;
