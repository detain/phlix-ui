/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { MediaItem } from '../types/media-item';
import type { SeasonGroup } from '../components/series-grouping';
import { resolvePlayable, pickPlayableEpisode, pickSeasonPlayable, type ResumeMap, type TouchedMap } from './useResolvePlayable';

function item(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'x',
    name: 'Item',
    type: 'movie',
    poster_url: null,
    genres: [],
    year: null,
    rating: null,
    runtime: null,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    ...over,
  };
}

function ep(over: Partial<MediaItem> = {}): MediaItem {
  return item({ type: 'episode', name: 'Episode', ...over });
}

/** Minimal fake ApiClient.get that returns a flat children list for parentId. */
function fakeClient(children: MediaItem[]) {
  const get = vi.fn(
    async (_endpoint: string, _params?: Record<string, string>, _signal?: AbortSignal) => ({
      items: children,
      total: children.length,
    }),
  );
  // The composable types `client` as ApiClient; only `.get` is exercised.
  return { client: { get } as unknown as Parameters<typeof resolvePlayable>[0], get };
}

const apiBase = 'https://example.test';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('pickPlayableEpisode (pure)', () => {
  function group(seasonNumber: number, episodes: MediaItem[]): SeasonGroup {
    return {
      key: `season-${seasonNumber}`,
      seasonNumber,
      label: `Season ${seasonNumber}`,
      isSpecials: false,
      episodes,
    };
  }

  it('returns null when there are no episodes', () => {
    expect(pickPlayableEpisode([], {})).toBeNull();
    expect(pickPlayableEpisode([group(1, [])], {})).toBeNull();
  });

  it('returns the first episode in playback order when nothing is in progress', () => {
    const groups = [
      group(2, [ep({ id: 's2e1', season_number: 2, episode_number: 1 })]),
      group(1, [
        ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
        ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ]),
    ];
    expect(pickPlayableEpisode(groups, {})?.id).toBe('s1e1');
  });

  it('returns the resume-in-progress episode when one is recorded', () => {
    const groups = [
      group(1, [
        ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
        ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
        ep({ id: 's1e3', season_number: 1, episode_number: 3 }),
      ]),
    ];
    const resume: ResumeMap = { s1e2: 600 };
    expect(pickPlayableEpisode(groups, resume)?.id).toBe('s1e2');
  });

  it('ignores zero/negative resume positions (treats them as not-in-progress)', () => {
    const groups = [
      group(1, [
        ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
        ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ]),
    ];
    expect(pickPlayableEpisode(groups, { s1e2: 0 })?.id).toBe('s1e1');
  });

  it('excludes Specials from the playback order', () => {
    const groups: SeasonGroup[] = [
      { key: 'specials', seasonNumber: null, label: 'Specials', isSpecials: true, episodes: [ep({ id: 'sp1', season_number: 0, episode_number: 1 })] },
      group(1, [ep({ id: 's1e1', season_number: 1, episode_number: 1 })]),
    ];
    // Nothing in progress: the never-watched fallback is the first NUMBERED
    // episode — a Special is never the auto-start (finding phlix-ui-player-046:
    // the old blanket exclusion also swallowed genuine special resumes, which
    // the dedicated tests below now cover as the two separate laws they are).
    expect(pickPlayableEpisode(groups, {})?.id).toBe('s1e1');
  });

  it('resumes an in-progress season-0 SPECIAL instead of falling back to episode 1', () => {
    const groups: SeasonGroup[] = [
      {
        key: 'specials', seasonNumber: null, label: 'Specials', isSpecials: true,
        episodes: [
          ep({ id: 'sp1', season_number: 0, episode_number: 1 }),
          ep({ id: 'sp2', season_number: 0, episode_number: 2 }),
        ],
      },
      group(1, [ep({ id: 's1e1', season_number: 1, episode_number: 1 })]),
    ];
    // Continuing a special must land on the special, not on S1E1.
    expect(pickPlayableEpisode(groups, { sp2: 400 })?.id).toBe('sp2');
  });

  it('prefers an in-progress numbered episode over an in-progress special', () => {
    const groups: SeasonGroup[] = [
      { key: 'specials', seasonNumber: null, label: 'Specials', isSpecials: true, episodes: [ep({ id: 'sp1', season_number: 0, episode_number: 1 })] },
      group(1, [ep({ id: 's1e1', season_number: 1, episode_number: 1 })]),
    ];
    // Numbered-season playback order keeps priority; specials enter the
    // resume lookup only when no numbered episode is in progress.
    expect(pickPlayableEpisode(groups, { sp1: 500, s1e1: 100 })?.id).toBe('s1e1');
  });

  // ui-player-033: multi-episode resume must land on the LAST-WATCHED
  // episode, not the first one series order happens to reach.
  const threeEps = () => [
    group(1, [
      ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
      ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ep({ id: 's1e3', season_number: 1, episode_number: 3 }),
    ]),
  ];

  it('resumes the furthest-along of several in-progress episodes when no touched map is given (ui-player-033)', () => {
    // Resume on episodes 1 AND 3, 3 further along → 3, not first-in-order 1.
    expect(pickPlayableEpisode(threeEps(), { s1e1: 120, s1e3: 900 })?.id).toBe('s1e3');
  });

  it('resumes the most recently touched episode even when an earlier one is further along (ui-player-033)', () => {
    const touched: TouchedMap = { s1e1: 1_700_000_000_000, s1e3: 1_700_000_001_000 };
    // e1 has the bigger position, but e3 was touched later → recency wins.
    expect(pickPlayableEpisode(threeEps(), { s1e1: 900, s1e3: 120 }, touched)?.id).toBe('s1e3');
  });

  it('breaks touched-map ties by furthest-along position (ui-player-033)', () => {
    const touched: TouchedMap = { s1e1: 500, s1e3: 500 };
    expect(pickPlayableEpisode(threeEps(), { s1e1: 300, s1e3: 900 }, touched)?.id).toBe('s1e3');
  });

  it('breaks full ties deterministically by earliest playback order (ui-player-033)', () => {
    const touched: TouchedMap = { s1e1: 500, s1e2: 500 };
    expect(pickPlayableEpisode(threeEps(), { s1e1: 300, s1e2: 300 }, touched)?.id).toBe('s1e1');
  });

  it('treats an id absent from the touched map as never touched (oldest)', () => {
    // s1e3 has no touch stamp; s1e1 was touched → s1e1 wins despite e3's
    // higher position, because a recorded touch outranks the absent default.
    const touched: TouchedMap = { s1e1: 1_700_000_000_000 };
    expect(pickPlayableEpisode(threeEps(), { s1e1: 120, s1e3: 900 }, touched)?.id).toBe('s1e1');
  });

  it('ranks multi-resume specials by recency then position too (ui-player-033)', () => {
    const groups: SeasonGroup[] = [
      {
        key: 'specials', seasonNumber: null, label: 'Specials', isSpecials: true,
        episodes: [
          ep({ id: 'sp1', season_number: 0, episode_number: 1 }),
          ep({ id: 'sp2', season_number: 0, episode_number: 2 }),
        ],
      },
      group(1, [ep({ id: 's1e1', season_number: 1, episode_number: 1 })]),
    ];
    // No numbered resume: specials bucket is consulted and the last-watched
    // special (position proxy, no touch data) is the target.
    expect(pickPlayableEpisode(groups, { sp1: 200, sp2: 800 })?.id).toBe('sp2');
    const touched: TouchedMap = { sp1: 20, sp2: 10 };
    expect(pickPlayableEpisode(groups, { sp1: 200, sp2: 800 }, touched)?.id).toBe('sp1');
  });

  it('a specials-only series with a resume on a special resolves to that special', () => {
    const groups: SeasonGroup[] = [
      { key: 'specials', seasonNumber: null, label: 'Specials', isSpecials: true, episodes: [ep({ id: 'sp1', season_number: 0, episode_number: 1 })] },
    ];
    expect(pickPlayableEpisode(groups, { sp1: 300 })?.id).toBe('sp1');
  });
});

describe('pickSeasonPlayable (pure — whole-season Play)', () => {
  function group(seasonNumber: number, episodes: MediaItem[]): SeasonGroup {
    return {
      key: `season-${seasonNumber}`,
      seasonNumber,
      label: `Season ${seasonNumber}`,
      isSpecials: false,
      episodes,
    };
  }

  it('returns the season\'s first episode when nothing is in progress', () => {
    const g = group(1, [
      ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
    ]);
    expect(pickSeasonPlayable(g, {})?.id).toBe('s1e1');
  });

  it('prefers the season\'s resume-in-progress episode', () => {
    const g = group(1, [
      ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
      ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
    ]);
    expect(pickSeasonPlayable(g, { s1e2: 300 })?.id).toBe('s1e2');
  });

  it('picks the last-watched of several in-progress episodes in one season (ui-player-033)', () => {
    const g = group(1, [
      ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
      ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ep({ id: 's1e3', season_number: 1, episode_number: 3 }),
    ]);
    // Position proxy: e3 furthest along → e3, not first-in-order e1.
    expect(pickSeasonPlayable(g, { s1e1: 600, s1e3: 900 })?.id).toBe('s1e3');
    // Recency: e1 furthest along but e2 touched last → e2.
    const touched: TouchedMap = { s1e1: 10, s1e2: 20, s1e3: 5 };
    expect(pickSeasonPlayable(g, { s1e1: 600, s1e2: 120, s1e3: 900 }, touched)?.id).toBe('s1e2');
  });

  it('plays the first special for a SPECIALS season (unlike the series-wide picker)', () => {
    const specials: SeasonGroup = {
      key: 'specials',
      seasonNumber: null,
      label: 'Specials',
      isSpecials: true,
      episodes: [
        ep({ id: 'sp1', season_number: 0, episode_number: 1 }),
        ep({ id: 'sp2', season_number: 0, episode_number: 2 }),
      ],
    };
    expect(pickSeasonPlayable(specials, {})?.id).toBe('sp1');
  });

  it('prefers an in-progress special over the first special of a SPECIALS season', () => {
    const specials: SeasonGroup = {
      key: 'specials',
      seasonNumber: null,
      label: 'Specials',
      isSpecials: true,
      episodes: [
        ep({ id: 'sp1', season_number: 0, episode_number: 1 }),
        ep({ id: 'sp2', season_number: 0, episode_number: 2 }),
      ],
    };
    // Mirrors the season picker's own stated law ("prefers the season's first
    // resume-in-progress episode") on the specials bucket too.
    expect(pickSeasonPlayable(specials, { sp2: 250 })?.id).toBe('sp2');
  });

  it('returns null for an empty season', () => {
    expect(pickSeasonPlayable(group(1, []), {})).toBeNull();
  });
});

describe('resolvePlayable', () => {
  it('movie resolves to itself without fetching', async () => {
    const { client, get } = fakeClient([]);
    const m = item({ id: 'm1', type: 'movie' });
    await expect(resolvePlayable(client, apiBase, m, {})).resolves.toBe(m);
    expect(get).not.toHaveBeenCalled();
  });

  it('episode resolves to itself without fetching', async () => {
    const { client, get } = fakeClient([]);
    const e = ep({ id: 'e9', type: 'episode' });
    await expect(resolvePlayable(client, apiBase, e, {})).resolves.toBe(e);
    expect(get).not.toHaveBeenCalled();
  });

  it('audio resolves to itself', async () => {
    const { client } = fakeClient([]);
    const a = item({ id: 'a1', type: 'audio' });
    await expect(resolvePlayable(client, apiBase, a, {})).resolves.toBe(a);
  });

  it('image resolves to itself', async () => {
    const { client } = fakeClient([]);
    const im = item({ id: 'i1', type: 'photo' });
    await expect(resolvePlayable(client, apiBase, im, {})).resolves.toBe(im);
  });

  it('series with a resume entry resolves to that episode', async () => {
    const children = [
      ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
      ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ep({ id: 's1e3', season_number: 1, episode_number: 3 }),
    ];
    const { client } = fakeClient(children);
    const series = item({ id: 'sr1', type: 'series' });
    const resolved = await resolvePlayable(client, apiBase, series, { s1e2: 900 });
    expect(resolved?.id).toBe('s1e2');
  });

  it('series with resume on episodes 1 AND 3 resolves episode 3 (ui-player-033)', async () => {
    const children = [
      ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
      ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ep({ id: 's1e3', season_number: 1, episode_number: 3 }),
    ];
    const { client } = fakeClient(children);
    const series = item({ id: 'sr1', type: 'series' });
    // Max-position arm: e3 furthest along.
    await expect(
      resolvePlayable(client, apiBase, series, { s1e1: 120, s1e3: 900 }),
    ).resolves.toHaveProperty('id', 's1e3');
    // Touched-map recency arm: e1 furthest along but e3 touched last.
    await expect(
      resolvePlayable(client, apiBase, series, { s1e1: 900, s1e3: 120 }, undefined, { s1e1: 10, s1e3: 20 }),
    ).resolves.toHaveProperty('id', 's1e3');
  });

  it('series with no resume resolves to the first episode', async () => {
    const children = [
      ep({ id: 's1e2', season_number: 1, episode_number: 2 }),
      ep({ id: 's1e1', season_number: 1, episode_number: 1 }),
    ];
    const { client } = fakeClient(children);
    const series = item({ id: 'sr1', type: 'series' });
    const resolved = await resolvePlayable(client, apiBase, series, {});
    expect(resolved?.id).toBe('s1e1');
  });

  it('empty series resolves to null', async () => {
    const { client } = fakeClient([]);
    const series = item({ id: 'sr1', type: 'series' });
    await expect(resolvePlayable(client, apiBase, series, {})).resolves.toBeNull();
  });

  it('season resolves to its last-watched resume-in-progress episode, else its first', async () => {
    const children = [
      ep({ id: 's2e1', season_number: 2, episode_number: 1 }),
      ep({ id: 's2e2', season_number: 2, episode_number: 2 }),
    ];
    const { client } = fakeClient(children);
    const season = item({ id: 'se2', type: 'season' });

    // resume-in-progress wins
    await expect(
      resolvePlayable(client, apiBase, season, { s2e2: 120 }),
    ).resolves.toHaveProperty('id', 's2e2');

    // several in progress: furthest-along wins (ui-player-033)
    await expect(
      resolvePlayable(client, apiBase, season, { s2e1: 900, s2e2: 120 }),
    ).resolves.toHaveProperty('id', 's2e1');

    // else first episode
    await expect(
      resolvePlayable(client, apiBase, season, {}),
    ).resolves.toHaveProperty('id', 's2e1');
  });

  it('threads the AbortSignal through to the client fetch', async () => {
    const { client, get } = fakeClient([ep({ id: 's1e1', season_number: 1, episode_number: 1 })]);
    const controller = new AbortController();
    const series = item({ id: 'sr1', type: 'series' });
    await resolvePlayable(client, apiBase, series, {}, controller.signal);
    expect(get).toHaveBeenCalled();
    // ApiClient.get(endpoint, params, signal) — the signal is the 3rd arg.
    expect(get.mock.calls[0][2]).toBe(controller.signal);
  });
});
