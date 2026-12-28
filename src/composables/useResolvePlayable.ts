/**
 * useResolvePlayable (Feature 9) — turn a Play-pressed item into the item the player route actually opens.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ApiClient } from '../api/client';
import type { MediaItem } from '../types/media-item';
import { type SeasonGroup } from '../components/series-grouping';
import { orderEpisodesForPlayback } from '../components/player/episode-order';
import { loadSeriesSeasons } from './useSeriesSeasons';

/**
 * useResolvePlayable (Feature 9, Step 9.1) — turn the item a "Play" button was
 * pressed on into the item the player route should actually open.
 *
 * The Play button itself emits the item it sits on, but a *series* (and a
 * *season*) isn't directly playable: pressing Play on a series should start the
 * viewer's next-up / resume-in-progress episode — or the very first episode when
 * they've never watched it — NOT navigate to the detail page or blindly play
 * "episode 1". This composable centralises that resolution so every host page
 * (Browse / Library / Detail — wired in Steps 9.2–9.4) shares ONE implementation.
 *
 * Directly-playable types (movie / episode / audio / image) resolve to
 * themselves. Containers (series / season) are resolved by fetching + grouping
 * the episodes (reusing {@link loadSeriesSeasons}) and picking via the pure
 * {@link pickPlayableEpisode}. Nothing playable → `null` (the caller toasts).
 */

/**
 * Resume positions keyed by item id (seconds), as exposed by
 * `usePlayerStore.resumeMap`. An entry with a positive value means that episode
 * was started and not finished (the store deletes entries that finish / are too
 * early), so its presence marks a "resume-in-progress" episode.
 */
export type ResumeMap = Record<string, number>;

/**
 * Last-touched timestamps keyed by item id (epoch ms), the same shape the
 * player store keeps internally (`usePlayerStore`'s LRU companion map) to
 * bound the resume map. Pass it to the pickers so "resume" means
 * last-WATCHED, not first-in-order; an id absent from the map counts as
 * never touched (oldest), mirroring the store's eviction law.
 */
export type TouchedMap = Record<string, number>;

/** True when `id` has a resume-in-progress position recorded (> 0 seconds). */
function hasResume(resumeMap: ResumeMap, id: string): boolean {
    return (resumeMap[id] ?? 0) > 0;
}

/**
 * Choose the resume target among episodes that are all resume-in-progress
 * (finding ui-player-033: the old picker took the FIRST such episode in
 * playback order, so a viewer who had started episodes 1 and 3 was bounced
 * back to 1). Law, in order:
 *   1. most recently touched, when a {@link TouchedMap} is supplied;
 *   2. furthest-along recorded position (max resume seconds) — the proxy for
 *      recency when no touch data is available;
 *   3. earliest in playback order (deterministic tie-break; `candidates`
 *      arrive in playback order and ties keep the incumbent).
 */
function pickResumed(
    candidates: MediaItem[],
    resumeMap: ResumeMap,
    touchedMap?: TouchedMap,
): MediaItem {
    return candidates.reduce((best, cand) => {
        const bestTouched = touchedMap?.[best.id] ?? 0;
        const candTouched = touchedMap?.[cand.id] ?? 0;
        if (candTouched !== bestTouched) return candTouched > bestTouched ? cand : best;
        const bestPos = resumeMap[best.id] ?? 0;
        const candPos = resumeMap[cand.id] ?? 0;
        return candPos > bestPos ? cand : best;
    });
}

/**
 * PURE picker: given a series' already-grouped/ordered seasons, the resume
 * map and (optionally) the last-touched map, return the episode to play — the
 * LAST-WATCHED resume-in-progress episode in whole-series playback order (the
 * most recently touched; with no touch data, the furthest-along by recorded
 * position), else the very first episode, else `null` when there are no
 * episodes.
 *
 * Playback order reuses {@link orderEpisodesForPlayback}: numbered seasons in
 * (season, episode) order, Specials excluded — the same sequence prev/next +
 * auto-advance use, so "next-up" never lands on a Special. But an in-progress
 * Special is still a legitimate RESUME target: when no numbered-season episode
 * is resume-in-progress, the lookup falls through to the season-0 (Specials)
 * bucket so continuing a special picks up where it stopped instead of falling
 * back to episode 1 (finding phlix-ui-player-046). Specials stay out of the
 * auto-advance chain and the never-watched fallback — only an actual recorded
 * resume admits one.
 *
 * No I/O — unit-testable without mocking the client.
 */
export function pickPlayableEpisode(
    groups: SeasonGroup[],
    resumeMap: ResumeMap,
    touchedMap?: TouchedMap,
): MediaItem | null {
    // Flatten the grouped seasons into the single ordered playback sequence
    // (numbered seasons ascending, Specials dropped). episode-order already owns
    // this ordering — don't re-derive it here.
    const ordered = orderEpisodesForPlayback(
        groups.flatMap((g) => g.episodes),
    );
    // ui-player-033: collect EVERY in-progress numbered episode and let
    // {@link pickResumed} rank them by recency (touched map) then position,
    // instead of taking the first one the series order happens to reach.
    const resuming = ordered.filter((ep) => hasResume(resumeMap, ep.id));
    if (resuming.length > 0) return pickResumed(resuming, resumeMap, touchedMap);
    // No numbered episode is in progress — consider season-0 specials, in
    // group order (the specials bucket sorts last) by episode number.
    for (const g of groups) {
        if (!g.isSpecials) continue;
        const special = g.episodes.filter((ep) => hasResume(resumeMap, ep.id));
        if (special.length > 0) return pickResumed(special, resumeMap, touchedMap);
    }
    return ordered[0] ?? null;
}

/**
 * PURE single-season picker: the episode to play when Play is pressed on ONE
 * season (a season card on the series page, or the season page's top Play).
 * Prefers the season's LAST-WATCHED resume-in-progress episode (recency, then
 * position — see {@link pickResumed}), else its first episode. For a SPECIALS
 * season that first fallback is the first special: {@link pickPlayableEpisode}
 * also resumes an in-progress special, but its never-watched fallback skips
 * season 0 — an explicit Play on the Specials bucket must still play a
 * special; `null` only when the season has no episodes at all. Auto-advance
 * from the picked episode is the player's existing whole-series chain.
 */
export function pickSeasonPlayable(
    group: SeasonGroup,
    resumeMap: ResumeMap,
    touchedMap?: TouchedMap,
): MediaItem | null {
    return pickPlayableEpisode([group], resumeMap, touchedMap) ?? group.episodes[0] ?? null;
}

/**
 * Resolve the playable item for a Play action. Returns the item whose `.id` the
 * player route should use, or `null` when nothing is playable.
 *
 * - movie / episode / audio / image → the item itself.
 * - season → the last-watched resume-in-progress episode in that season, else
 *   its first episode (fetched + grouped via {@link loadSeriesSeasons}).
 * - series → the next-up / resume episode across the whole series, else the
 *   first episode.
 * - a series/season with no episodes → `null`.
 *
 * The optional {@link AbortSignal} is threaded through every client fetch; an
 * aborted fetch rejects with an `AbortError` which propagates to the caller (the
 * host page's in-flight token discards a superseded resolve) — matching the
 * codebase's abort convention. The optional {@link TouchedMap} (the store's
 * LRU companion map) makes multi-episode resumes resolve the last-watched
 * episode; without it the picker falls back to furthest-along position
 * (finding ui-player-033).
 */
export async function resolvePlayable(
    client: ApiClient,
    apiBase: string,
    item: MediaItem,
    resumeMap: ResumeMap,
    signal?: AbortSignal,
    touchedMap?: TouchedMap,
): Promise<MediaItem | null> {
    if (item.type === 'series') {
        const groups = await loadSeriesSeasons(client, apiBase, item.id, signal);
        return pickPlayableEpisode(groups, resumeMap, touchedMap);
    }
    if (item.type === 'season') {
        // A season's episodes live under it; loadSeriesSeasons fetches a parent's
        // children + groups them, so it works for a season id too (yielding a
        // single group whose episodes are this season's).
        const groups = await loadSeriesSeasons(client, apiBase, item.id, signal);
        return pickPlayableEpisode(groups, resumeMap, touchedMap);
    }
    // Everything else is directly playable → self. That is every non-container
    // kind in the media_items.type ENUM: movie, episode, video, track, music,
    // audio, book, audiobook, photo. (`series`/`season` are the only containers
    // needing resolution, and `album`/`artist` are browsed rather than resolved
    // through here.) This comment previously said "movie / episode / audio /
    // image"; `image` is not a media type at all — the photo kind is `photo`.
    return item;
}
