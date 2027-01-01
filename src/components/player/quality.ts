/**
 * quality.ts — pure, DOM-free helpers that turn hls.js {@link HlsLevel}s into the
 * QualityMenu's option list and back.
 *
 * hls.js `levels` are the SOURCE OF TRUTH for what is actually switchable right
 * now — {@link import('../../composables/useHlsTranscode').HlsTranscodeController.setLevel}
 * pins a level by its hls.js index, not a rendition id. So the menu is built from
 * live levels, but each rung is *labelled* by a stable, resolution-derived id
 * (`'720p'`, `'1080p'`, …, `'2160p'`) that matches `@phlix/contracts`'
 * `RenditionId` vocabulary. That stable id — not the volatile level index — is
 * what gets persisted to `prefs.defaultQuality`, so a pinned choice survives a
 * reload and a fresh stream whose level indices differ. The `'auto'` sentinel
 * (also from the contracts vocabulary) means "let ABR decide".
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { HlsLevel } from './hls-playback';
import type { SelectOption } from '../ui/listbox';

/** "Let ABR decide" sentinel — mirrors `@phlix/contracts`' `AUTO_QUALITY`. */
export const AUTO_QUALITY = 'auto';

/** The "play the untouched source rendition" rung id. The server's variants list
 *  carries a real playable variant with `id: 'original'` (the source's own
 *  height/bitrate); this sentinel is what the menu persists to
 *  `prefs.defaultQuality` when the user picks it. */
export const ORIGINAL_QUALITY = 'original';

/**
 * ui-player-038 — one name for what the QualityMenu emits and Player receives:
 * an hls.js level index to pin, the `'auto'` sentinel (hand back to ABR), or a
 * variant id string (load that rendition's playlist directly).
 *
 * The `string & {}` arm is deliberate: a plain `number | 'auto' | string`
 * collapses to `string | number` — `string` absorbs the literal, making
 * `'auto'` untypable as a distinct arm and inviting a future reorder of the
 * guard chain in `onSelectQuality` to feed `'auto'` into
 * `loadVariantPlaylist(variantId: string)`. Keeping it a visible literal is
 * what makes the narrowing at the `setLevel(number | 'auto')` call mechanical.
 */
export type QualitySelection = number | 'auto' | (string & {});

/**
 * ui-player-038 — the mechanical narrowing the collapsed union never gave.
 *
 * `setLevel(number | 'auto')` and `loadVariantPlaylist(variantId: string)` take
 * disjoint arms of {@link QualitySelection}, but the `string & {}` arm is opaque
 * to a `=== 'auto'` comparison (an intersection keeps its literal candidates), so
 * no `typeof`/equality chain can strip it at the `setLevel` call. This predicate
 * IS that strip: it names, in one greppable place, exactly the arms that are a
 * level index or the ABR sentinel, so a future reorder cannot feed `'auto'` into
 * `loadVariantPlaylist` — the false branch is provably a variant id string.
 */
export function isHlsLevelSelection(level: QualitySelection): level is number | 'auto' {
  return typeof level === 'number' || level === AUTO_QUALITY;
}

/**
 * Map an encoded height (px) to a stable rung id, aligned with the fixed
 * `RenditionId` rungs. Uses inclusive lower bounds, so a height is FLOORED to
 * the standard rung at or below it — NOT snapped to the nearest rung. E.g. 1088
 * → '1080p' (a hair above the boundary), but a 700px or 576px (PAL) source both
 * floor to '480p' rather than "rounding up" toward 720p. This is intentional: it
 * never over-states a source's resolution, and both {@link levelIndexForQuality}
 * (persist) and {@link qualityForLevel} (read back) apply the same floor, so a
 * choice round-trips consistently even for off-standard encode heights.
 */
export function qualityId(height: number): string {
  if (height >= 2160) return '2160p';
  if (height >= 1440) return '1440p';
  if (height >= 1080) return '1080p';
  if (height >= 720) return '720p';
  if (height >= 480) return '480p';
  if (height >= 360) return '360p';
  return '240p';
}

/** Human label for a rung — "4K" for the 2160p rung, else the rung id itself. */
export function qualityLabel(height: number): string {
  return height >= 2160 ? '4K' : qualityId(height);
}

/**
 * The discrete, switchable rungs for the menu — highest resolution first, one
 * entry per distinct rung id (levels that snap to the same rung are collapsed).
 * The returned `value` is the stable rung id (persist-safe); the `label` is the
 * human resolution. Empty when no levels are known (native-HLS / pre-manifest).
 */
export function qualityRungs(levels: readonly HlsLevel[]): SelectOption[] {
  const seen = new Set<string>();
  const rungs: SelectOption[] = [];
  for (const lvl of [...levels].sort((a, b) => b.height - a.height)) {
    const id = qualityId(lvl.height);
    if (seen.has(id)) continue;
    seen.add(id);
    rungs.push({ value: id, label: qualityLabel(lvl.height) });
  }
  return rungs;
}

/**
 * The hls.js level index to pin for a given rung id — the HIGHEST-bitrate level
 * that snaps to that rung (best encode of that resolution). Returns `-1` for the
 * `'auto'` sentinel or when no level matches (an unknown/stale pref → fall back
 * to Auto).
 */
export function levelIndexForQuality(levels: readonly HlsLevel[], id: string): number {
  if (id === AUTO_QUALITY) return -1;
  let best = -1;
  let bestBitrate = -1;
  for (const lvl of levels) {
    if (qualityId(lvl.height) === id && lvl.bitrate > bestBitrate) {
      best = lvl.index;
      bestBitrate = lvl.bitrate;
    }
  }
  return best;
}

/**
 * The hls.js level index that carries a given server variant (e.g. the
 * `id: 'original'` rendition) — matched by EXACT height first, tie-broken by the
 * bitrate closest to the variant's advertised one (the master playlist re-states
 * the source's own height/bitrate for the original rendition, so an exact-height
 * match normally exists). When no level has that exact height, falls back to the
 * CLOSEST level whose height is >= the variant's, so an off-by-rounding encode
 * height still resolves WITHOUT ever selecting a quality below the source. Returns
 * `-1` when the variant is absent/junk or no level is tall enough — callers must
 * treat that as "not applicable" (hide the option), NEVER as a silent 'auto'.
 */
export function levelIndexForVariant(
  levels: readonly HlsLevel[],
  variant: { height: number; bitrate: number } | null | undefined,
): number {
  if (!variant || !(variant.height > 0)) return -1;
  let best = -1;
  let bestDelta = Number.POSITIVE_INFINITY;
  for (const lvl of levels) {
    if (lvl.height !== variant.height) continue;
    const delta = Math.abs(lvl.bitrate - variant.bitrate);
    if (delta < bestDelta) {
      best = lvl.index;
      bestDelta = delta;
    }
  }
  if (best >= 0) return best;
  // Fallback: find the LOWEST hls.js level that is >= variant.height.
  // This ensures "Original" doesn't select a lower quality than the source.
  let closest = -1;
  let closestHeightDiff = Number.POSITIVE_INFINITY;
  for (const lvl of levels) {
    if (lvl.height >= variant.height) {
      const diff = lvl.height - variant.height;
      if (diff < closestHeightDiff) {
        closest = lvl.index;
        closestHeightDiff = diff;
      }
    }
  }
  return closest;
}

/**
 * The hls.js level index of the highest-resolution rung (tie-broken by the
 * highest bitrate). Used as the graceful fallback when a persisted quality
 * choice cannot be honored by the current item's ladder and we still want the
 * best available picture rather than dropping straight to ABR. Returns `-1` for
 * an empty ladder (native-HLS / pre-manifest → caller leaves ABR in charge).
 */
export function topLevelIndex(levels: readonly HlsLevel[]): number {
  let best = -1;
  let bestHeight = -1;
  let bestBitrate = -1;
  for (const lvl of levels) {
    if (lvl.height > bestHeight || (lvl.height === bestHeight && lvl.bitrate > bestBitrate)) {
      best = lvl.index;
      bestHeight = lvl.height;
      bestBitrate = lvl.bitrate;
    }
  }
  return best;
}

/**
 * Whether the current item ACTUALLY advertises a playable "original"
 * (untouched-source) rendition — the SAME availability test
 * {@link QualityMenu} uses to show/hide the "Original" option: the server
 * `variants` list carries an entry with `id: 'original'` (`height > 0`) AND that
 * variant resolves to a live hls.js level ({@link levelIndexForVariant} `>= 0`).
 *
 * This is the seed-path guard for the reported bug: the server's v7 ABR ladder
 * FOLDS the original rung when it merely duplicates the top rung, so for many
 * items `media_voriginal_master.m3u8` (the rung's mini-master index) does NOT
 * exist. Blindly seeding
 * `loadVariantPlaylist('original')` from a stale `prefs.defaultQuality` then
 * 404s → a fatal hls.js error and no quality menu. Callers must only load the
 * original playlist when this returns `true`.
 */
export function originalVariantAvailable(
  levels: readonly HlsLevel[],
  variants: ReadonlyArray<{ id: string; height: number; bitrate: number }> | null | undefined,
): boolean {
  const original = variants?.find((v) => v.id === ORIGINAL_QUALITY && v.height > 0) ?? null;
  return !!original && levelIndexForVariant(levels, original) >= 0;
}

/**
 * The rung id currently selected for the Select's model, derived from the pinned
 * hls.js level index. `'auto'` when nothing is pinned (`currentLevel < 0`) or the
 * pinned index is no longer in the ladder.
 */
export function qualityForLevel(levels: readonly HlsLevel[], currentLevel: number): string {
  if (currentLevel < 0) return AUTO_QUALITY;
  const lvl = levels.find((l) => l.index === currentLevel);
  return lvl ? qualityId(lvl.height) : AUTO_QUALITY;
}

/**
 * Audio-quality tier — mirror of `Preferences['preferredAudioQuality']` in
 * `stores/usePreferencesStore`. This module owns the ladder semantics (it is
 * the DOM-free quality vocabulary), so the store imports the union from here
 * instead of carrying a duplicate literal.
 */
export type AudioQualityTier = 'low' | 'medium' | 'high' | 'lossless';

/**
 * ABR bitrate floor (bits/sec) per audio-quality tier — the live wiring for
 * `prefs.preferredAudioQuality` (S-ui-once-15, finding phlix-ui-once-019: the
 * control was stored and displayed but read by nothing).
 *
 * Honest scope (verified against phlix-server): the transcode ladder muxes the
 * SAME operator-configured AAC bitrate into every rung, so a tier cannot
 * select a different audio *encode*. What a tier does select is the floor of
 * the rungs hls.js may use in AUTO mode (config `minAutoBitrate` — applies to
 * auto-switching only, never to a manual QualityMenu pin). Audio fidelity
 * rides on rung quality: the low rungs spend their whole slim budget on video
 * and remux a hard-transcoded track, while the untouched 'original' copy — and
 * only it — carries the source's own full-fidelity audio. `lossless` demands
 * the top rung class (an original copy from a source at or above the tier
 * floor stays selectable; a sub-floor original is excluded from auto — manual
 * pin still reaches it); `low` says "trade my audio for bandwidth".
 *
 * Anchored to the server's canonical ladder (phlix-server AbrLadder: video
 * targets 400/800/1400/2800/5000/9000/16000 kbps; advertised BANDWIDTH =
 * video + audio):
 * - `low`      →        0 — no floor, ABR may fall to the 240p rung
 * - `medium`   →  800 kbps — never below 360p (240p's ≈528k excluded)
 * - `high`     → 1.4 Mbps — never below 480p (360p's ≈928k excluded). DEFAULT tier
 * - `lossless` →    5 Mbps — never below 1080p (720p's ≈2.93M excluded)
 */
const AUDIO_QUALITY_MIN_AUTO_BITRATE: Record<AudioQualityTier, number> = {
  low: 0,
  medium: 800_000,
  high: 1_400_000,
  lossless: 5_000_000,
};

/**
 * Resolve a stored tier to the hls.js `minAutoBitrate` floor. Unknown or
 * missing values (e.g. a stale verbatim-hydrated storage blob) fall back to
 * the default tier (`high`), matching `DEFAULT_PREFERENCES.preferredAudioQuality`.
 */
export function minAutoBitrateForAudioQuality(tier: string | null | undefined): number {
  if (tier === 'low' || tier === 'medium' || tier === 'high' || tier === 'lossless') {
    return AUDIO_QUALITY_MIN_AUTO_BITRATE[tier];
  }
  return AUDIO_QUALITY_MIN_AUTO_BITRATE.high;
}
