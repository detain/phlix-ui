/**
 * Secondary entry — Player surface.
 *
 * Exports the Player component and all player-specific composables / utilities
 * behind a dedicated `@phlix/ui/player` entry so they are NOT bundled into the
 * main `@phlix/ui` bundle. Consumers who need the Player surface import from
 * this entry instead.
 *
 * ⚠ DUPPLICATION REALITY (audit finding 8, 2026-09): this entry does NOT
 * import from `@phlix/ui` — every shared module (ApiClient, usePlayerStore,
 * …) reached through this graph is INLINED again into dist/player.js, so the
 * package ships two independent copies of that code. Importing both entries
 * in one app yields two module identities (the `'@phlix/ui'` external in
 * vite.player.config.ts is aspirational, never matched). Zero estate
 * consumers of `@phlix/ui/player` exist today; before the first one lands,
 * rewrite shared-module imports to route via `'@phlix/ui'` or retire this
 * entry. Styles: the player graph's CSS is published as
 * `@phlix/ui/player.css` — a strict subset of `@phlix/ui/style.css`; load one,
 * not both.
 *
 * GUARD (S-ui-player-34, finding phlix-ui-player-053): the duplication above
 * is pinned as machine-checkable law by the 'S-ui-player-34 dual-bundle
 * state-split guard' in src/test/dist-build-gate.test.ts — the committed
 * dist/player.js copy, the main entry's separate per-store chunks, the still-
 * unmatched `'@phlix/ui'` external, the no-both-entries repo-side import scan,
 * and this acknowledgement (that docblock half is why these exact tokens are
 * asserted). A consumer importing BOTH entries gets two module identities for
 * the same store ids; the guard makes that split impossible to introduce
 * silently. Consolidating or retiring this entry is an OWNER CALL gated on an
 * estate consumer census (none exists today); if that decision lands, update
 * this header and re-baseline the guard in the same change.
 *
 * CENSUS TEETH (S-ui-once-43, finding phlix-ui-once-009): the "none exists
 * today" premise is no longer prose-only. The guard's consumer-census arm
 * reads the committed snapshots under src/test/fixtures/consumer-lock-census/
 * (one JSON per known @phlix/ui consumer: phlix-server/hub web-ui, tizen,
 * windows) and fails the build if any recorded manifest line references the
 * `'@phlix/ui/player'` subpath — so the first real consumer cannot appear
 * without a red suite pointing at this header and the owner call above.
 * Consumer repos stay off-limits to this CI; the snapshots carry `repo_sha` +
 * `snapshot_date`, and the census README documents the re-snapshot ritual.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

// Player surface
export { default as Player } from './components/Player.vue';
export { phlixUiVersion } from './version';
export { default as MiniPlayer } from './components/MiniPlayer.vue';

// Player sub-components
export { default as Scrubber } from './components/player/Scrubber.vue';
export type { Chapter } from './components/player/Scrubber.vue';
export { default as ShortcutsHelp } from './components/player/ShortcutsHelp.vue';
export { default as VolumeControl } from './components/player/VolumeControl.vue';
export { default as SpeedMenu } from './components/player/SpeedMenu.vue';
export { default as QualityMenu } from './components/player/QualityMenu.vue';
export { default as CaptionOverlay } from './components/player/CaptionOverlay.vue';
export { default as CaptionsMenu } from './components/player/CaptionsMenu.vue';
export { default as SubtitleSearch } from './components/player/SubtitleSearch.vue';
export { default as AmbientCanvas } from './components/player/AmbientCanvas.vue';
export { default as ResumePrompt } from './components/player/ResumePrompt.vue';
export { default as UpNext } from './components/player/UpNext.vue';
export { default as TranscodeNotice } from './components/player/TranscodeNotice.vue';
export { default as TranscodePreparing } from './components/player/TranscodePreparing.vue';
export { default as SkipButton } from './components/player/SkipButton.vue';

// Player utilities
export {
    transcodeStartPath,
    transcodeStatusPath,
    parseTranscodeStart,
    parseTranscodeStatus,
    parseSubtitleTracks,
    isPlayable,
    isFailedStatus,
    resolveStreamUrl,
} from './components/player/transcode';
export type { TranscodeStart, TranscodeStatus, SubtitleTrack } from './components/player/transcode';

export { attachHls, isNativeHlsSupported } from './components/player/hls-playback';
export type { HlsHandle, HlsLevel, AttachHlsOptions } from './components/player/hls-playback';

export { useHlsTranscode } from './composables/useHlsTranscode';
export type {
    TranscodeState,
    TranscodeHttpClient,
    HlsTranscodeController,
    UseHlsTranscodeOptions,
    ResolvedSubtitleTrack,
} from './composables/useHlsTranscode';

export {
    needsTranscode,
    extensionOf,
    isFatalMediaError,
    ringDashoffset,
    DIRECT_PLAY_EXTENSIONS,
    TRANSCODE_EXTENSIONS,
    UPNEXT_COUNTDOWN_SECONDS,
    UPNEXT_RING_RADIUS,
    UPNEXT_RING_CIRCUMFERENCE,
} from './components/player/playback';
export type { TimeMarker } from './components/player/playback';

export {
    averageRegion,
    sampleAmbient,
    ambientGradient,
    rgbString,
    rgbaString,
    isBatterySaving,
    AMBIENT_SAMPLE_W,
    AMBIENT_SAMPLE_H,
    AMBIENT_SAMPLE_INTERVAL_MS,
} from './components/player/ambient';
export type { Rgb, AmbientSample, BatteryLike } from './components/player/ambient';

export {
    listSubtitleTracks,
    listAudioTracks,
    resolveTextTrack,
    hasActiveCaptions,
    applyTrackModes,
    applyAudioTrack,
    activeAudioIndex,
    readActiveCueLines,
    cleanCueText,
    edgeShadow,
    captionStyleVars,
    CAPTION_SIZE_SCALE,
    CAPTION_SIZE_OPTIONS,
    CAPTION_COLOR_OPTIONS,
    CAPTION_BACKGROUND_OPTIONS,
    CAPTION_EDGE_OPTIONS,
} from './components/player/captions';
export type { TextTrackInfo } from './components/player/captions';

export { formatTime } from './components/player/format-time';

export {
    PLAYER_SHORTCUTS,
    ARROW_ICONS,
    ARROW_LABELS,
    useKeyboardShortcuts,
    handleShortcut,
    isTypingTarget,
} from './components/player/shortcuts';
export type { ShortcutRow, ShortcutActions } from './components/player/shortcuts';

// Player store — still needed by consumers who import from this entry
export { usePlayerStore, RESUME_MIN_SECONDS, RESUME_MAX_RATIO } from './stores/usePlayerStore';
export type { MediaSessionHandlers, PlayerCommand } from './stores/usePlayerStore';
