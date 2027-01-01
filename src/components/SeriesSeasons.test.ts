/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import SeriesSeasons from './SeriesSeasons.vue';
import { PHLIX_AUTH_INJECTION_KEY } from '../stores/useAuthStore';
import { groupEpisodesBySeason } from './series-grouping';
import type { MediaItem } from '../types/media-item';
// M-UI-10 re-pin: the component now fetches episode detail through a
// media-scoped `new ApiClient({ baseUrl })` instead of the raw `api` singleton —
// the mock follows it (per-instance `get` backed by one shared spy).
const { mediaGet } = vi.hoisted(() => ({ mediaGet: vi.fn() }));

vi.mock('../api/client', () => ({
  // Real constructible stub: `new ApiClient({...))` is how the component builds it
  // (vi.fn().mockImplementation(arrow) is NOT new-able — proven, not guessed).
  ApiClient: class {
    get = mediaGet;
    constructor(_opts?: unknown) {}
  },
}));

function ep(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'e',
    name: 'Episode',
    type: 'episode',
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

const seasons = groupEpisodesBySeason([
  ep({ id: 's1e1', season_number: 1, episode_number: 1, episode_title: 'Pilot', runtime: 48 }),
  ep({ id: 's1e2', season_number: 1, episode_number: 2, episode_title: 'Cat in the Bag' }),
  ep({ id: 's2e1', season_number: 2, episode_number: 1, episode_title: 'Seven Thirty-Seven' }),
  ep({ id: 'sp1', season_number: 0, episode_number: 1, episode_title: 'Behind the Scenes' }),
]);

function mountAdmin(seasonsToUse = seasons, apiBase = 'https://server.test') {
  return mount(SeriesSeasons, {
    props: { seasons: seasonsToUse, apiBase },
    global: {
      provide: {
        auth: { isAdmin: true },
      },
    },
  });
}

describe('SeriesSeasons', () => {
  it('renders one collapsible section per season with Specials last', () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    const labels = w.findAll('.series-seasons__season-label').map((n) => n.text());
    expect(labels).toEqual(['Season 1', 'Season 2', 'Specials']);
  });

  it('shows the episode count per season (pluralized)', () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    const counts = w.findAll('.series-seasons__season-count').map((n) => n.text());
    expect(counts[0]).toContain('2 episodes');
    expect(counts[1]).toContain('1 episode');
  });

  it('lists episodes with their number and title', () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    const titles = w.findAll('.series-seasons__episode-title').map((n) => n.text());
    expect(titles).toContain('1. Pilot');
    expect(titles).toContain('2. Cat in the Bag');
  });

  it('renders the runtime when present', () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    expect(w.html()).toContain('48m');
  });

  it('opens only the first season by default', () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    const details = w.findAll('details');
    expect(details[0].attributes('open')).toBeDefined();
    expect(details[1].attributes('open')).toBeUndefined();
  });

  it('opens every season when openFirstOnly is false', () => {
    const w = mount(SeriesSeasons, { props: { seasons, openFirstOnly: false } });
    const details = w.findAll('details');
    // S135: pin the cardinality BEFORE the aggregate. A bare
    // `findAll(...).forEach((d) => expect(...))` asserts nothing when the collection is
    // empty — mounted with `seasons: []` this file still reported 17/17 pass, so the
    // loop below was decorative. The literal 3 (Season 1 / Season 2 / Specials, as
    // pinned by the first test in this file) is deliberate: comparing against
    // `seasons.length` would go vacuous again in lockstep if the fixture ever emptied.
    expect(details).toHaveLength(3);
    details.forEach((d) => expect(d.attributes('open')).toBeDefined());
  });

  // ── phlix-ui__design::S-design-037 (finding ui-design-052): lazy-mount the
  // episode lists. A 30-season library used to pay the DOM cost of EVERY
  // season's rows at page render — `<details>` hides closed content but hidden
  // nodes are still nodes. Acceptance: an unopened season contributes ZERO
  // episode rows; opening one mounts its full list; the openFirstOnly:false
  // consumer (SeasonPage) keeps every group mounted up-front.
  it('mounts zero episode rows for unopened seasons', () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    // Season 1 is open by default → its 2 rows exist. Season 2 + Specials are
    // unopened → not even hidden nodes: no <ul>, no <li>, no titles.
    expect(w.findAll('.series-seasons__episodes')).toHaveLength(1);
    expect(w.findAll('.series-seasons__episode')).toHaveLength(2);
    const titles = w.findAll('.series-seasons__episode-title').map((n) => n.text());
    expect(titles).not.toContain('1. Seven Thirty-Seven');
    expect(titles).not.toContain('1. Behind the Scenes');
  });

  it('lists all episodes of a season when it is opened, and unmounts them when re-closed', async () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    await w.findAll('.series-seasons__summary')[1].trigger('click');
    expect(w.findAll('details')[1].attributes('open')).toBeDefined();
    const titles = w.findAll('.series-seasons__episode-title').map((n) => n.text());
    expect(titles).toContain('1. Seven Thirty-Seven');
    expect(w.findAll('.series-seasons__episode')).toHaveLength(3);
    await w.findAll('.series-seasons__summary')[1].trigger('click');
    expect(w.findAll('details')[1].attributes('open')).toBeUndefined();
    expect(w.findAll('.series-seasons__episode')).toHaveLength(2);
  });

  it('mounts every season up-front when openFirstOnly is false', () => {
    const w = mount(SeriesSeasons, { props: { seasons, openFirstOnly: false } });
    // The gate is the open state, not "all but the first": an all-open tree
    // renders all 4 rows immediately (SeasonPage's contract).
    expect(w.findAll('.series-seasons__episode')).toHaveLength(4);
  });

  it('emits play with the episode when an episode play button is clicked', async () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    await w.find('.series-seasons__play').trigger('click');
    const emitted = w.emitted('play');
    expect(emitted).toBeTruthy();
    expect((emitted?.[0]?.[0] as MediaItem).id).toBe('s1e1');
  });

  it('emits open (episode detail) when the episode title row is clicked', async () => {
    const w = mount(SeriesSeasons, { props: { seasons } });
    await w.find('.series-seasons__episode-main').trigger('click');
    // The row body opens the episode's info page; the play button still plays.
    expect((w.emitted('open')?.[0]?.[0] as MediaItem).id).toBe('s1e1');
    expect(w.emitted('play')).toBeFalsy();
  });

  it('renders nothing extra for an empty season list', () => {
    const w = mount(SeriesSeasons, { props: { seasons: [] } });
    expect(w.findAll('.series-seasons__season')).toHaveLength(0);
  });

  describe('admin file info', () => {
    it('does not show files button when user is not admin', () => {
      const w = mount(SeriesSeasons, { props: { seasons, apiBase: 'https://server.test' } });
      expect(w.find('.series-seasons__files-btn').exists()).toBe(false);
    });

    it('shows files button when admin and apiBase is provided', () => {
      const w = mountAdmin();
      expect(w.find('.series-seasons__files-btn').exists()).toBe(true);
    });

    it('files button has correct aria-label and title when collapsed', () => {
      const w = mountAdmin();
      const btn = w.find('.series-seasons__files-btn');
      expect(btn.attributes('aria-label')).toContain('Files info');
      expect(btn.attributes('title')).toBe('Expand files');
    });

    it('shows loading state when files button is clicked', async () => {
      mediaGet.mockReturnValue(new Promise(() => {}));
      const w = mountAdmin();
      await w.find('.series-seasons__files-btn').trigger('click');
      expect(w.find('.series-seasons__files-detail').exists()).toBe(true);
      expect(w.find('.series-seasons__files-loading').exists()).toBe(true);
    });

    it('shows file info after successful fetch', async () => {
      vi.useFakeTimers();
      mediaGet.mockResolvedValue({
        id: 's1e1',
        name: 'Pilot',
        type: 'episode',
        files: [
          { path: '/data/video.mkv', size_bytes: 25600000000, container: 'mkv', codec: 'h264', resolution: '1920x1080' },
        ],
      } as MediaItem);
      const w = mountAdmin();
      await w.find('.series-seasons__files-btn').trigger('click');
      await vi.advanceTimersByTime(0);
      await flushPromises();
      await nextTick();
      expect(w.find('.series-seasons__file-path').text()).toBe('/data/video.mkv');
      expect(w.find('.series-seasons__file-meta').text()).toContain('23.8 GB');
      expect(w.find('.series-seasons__file-meta').text()).toContain('mkv');
      expect(w.find('.series-seasons__file-meta').text()).toContain('1920x1080');
      vi.useRealTimers();
    });

    it('shows "No files" when episode has no files', async () => {
      vi.useFakeTimers();
      mediaGet.mockResolvedValue({ id: 's1e1', name: 'Pilot', type: 'episode', files: [] } as unknown as MediaItem);
      const w = mountAdmin();
      await w.find('.series-seasons__files-btn').trigger('click');
      await vi.advanceTimersByTime(0);
      await flushPromises();
      await nextTick();
      expect(w.find('.series-seasons__files-empty').text()).toBe('No files');
      vi.useRealTimers();
    });

    // phlix-ui__design::S-design-016 (finding ui-design-020) — an error must look
    // different from an empty state. This pin USED TO read
    // `expect(w.find('.series-seasons__files-empty').text()).toBe('No files')`,
    // i.e. it pinned the very collapse this step cures: a failed fetch and a
    // genuinely file-less episode rendered the same sentence. design-023
    // (S-ui-design-19) had already stopped memoizing the failure as an empty
    // truth internally (`null` in the map, retried on next touch) but the
    // PRESENTATION still folded it into `noFiles`, so the user could not tell
    // "nothing to show" from "the request broke". The map's three-state
    // distinction now reaches the screen.
    it('shows error copy when fetch fails — not the "No files" empty message', async () => {
      vi.useFakeTimers();
      mediaGet.mockRejectedValue(new Error('Network error'));
      const w = mountAdmin();
      await w.find('.series-seasons__files-btn').trigger('click');
      await vi.advanceTimersByTime(0);
      await flushPromises();
      await nextTick();
      const err = w.find('.series-seasons__files-error');
      expect(err.exists(), 'a failed fetch must render the error arm').toBe(true);
      expect(err.text()).toBe('Couldn’t load files.');
      expect(
        w.find('.series-seasons__files-empty').exists(),
        'the empty arm must not stand in for a failure',
      ).toBe(false);
      vi.useRealTimers();
    });

    it('CONTROL: a resolved-empty episode still shows the "No files" empty arm', async () => {
      // The other half of the distinction: this must stay `noFiles`. If error
      // and empty were merged back together, these two pins could not both pass.
      vi.useFakeTimers();
      mediaGet.mockResolvedValue({ id: 's1e1', name: 'Pilot', type: 'episode', files: [] } as unknown as MediaItem);
      const w = mountAdmin();
      await w.find('.series-seasons__files-btn').trigger('click');
      await vi.advanceTimersByTime(0);
      await flushPromises();
      await nextTick();
      expect(w.find('.series-seasons__files-empty').text()).toBe('No files');
      expect(w.find('.series-seasons__files-error').exists()).toBe(false);
      vi.useRealTimers();
    });

    it('routes the files-panel error copy through the catalog (series.filesLoadFailed)', async () => {
      vi.useFakeTimers();
      mediaGet.mockRejectedValue(new Error('Network error'));
      const w = mount(
        SeriesSeasons,
        {
          props: { seasons, apiBase: 'https://server.test' },
          global: {
            provide: {
              auth: { isAdmin: true },
              phlixConfig: { messages: { series: { filesLoadFailed: 'SENTINEL-FILES-FAILED' } } },
            },
          },
        },
      );
      await w.find('.series-seasons__files-btn').trigger('click');
      await vi.advanceTimersByTime(0);
      await flushPromises();
      await nextTick();
      expect(w.find('.series-seasons__files-error').text()).toBe('SENTINEL-FILES-FAILED');
      vi.useRealTimers();
    });

    it('button title changes to "Collapse files" when expanded', async () => {
      vi.useFakeTimers();
      mediaGet.mockResolvedValue({ id: 's1e1', name: 'Pilot', type: 'episode', files: [] } as unknown as MediaItem);
      const w = mountAdmin();
      await w.find('.series-seasons__files-btn').trigger('click');
      await vi.advanceTimersByTime(0);
      await flushPromises();
      await nextTick();
      expect(w.find('.series-seasons__files-btn').attributes('title')).toBe('Collapse files');
      vi.useRealTimers();
    });

    // ── S-ui-design-19 (phlix-ui-design-023): a FAILED episode-file lookup is a
    // negative — it must never be memoized as an empty-truth. Observable contract:
    // (1) the fetcher is called AGAIN on the next touch after a failure (retry),
    // (2) a later success REPLACES the negative (files render, "No files" gone),
    // (3) CONTROL: a true-empty [] result is a resolved value — still short-circuits.
    describe('negative-cache cure (design-023 / S-ui-design-19)', () => {
      const filesBtn = (w: ReturnType<typeof mountAdmin>) => w.find('.series-seasons__files-btn');

      it('re-requests on the next touch after a failed fetch (failure is not memoized as empty)', async () => {
        vi.useFakeTimers();
        mediaGet.mockReset();
        mediaGet.mockRejectedValue(new Error('Network error'));
        const w = mountAdmin();
        await filesBtn(w).trigger('click'); // expand → fetch attempt #1 fails
        await vi.advanceTimersByTime(0);
        await flushPromises();
        await nextTick();
        expect(mediaGet).toHaveBeenCalledTimes(1);
        await filesBtn(w).trigger('click'); // collapse (no fetch)
        await filesBtn(w).trigger('click'); // expand again → touch #2 must RETRY
        await vi.advanceTimersByTime(0);
        await flushPromises();
        await nextTick();
        // At the anchor the failure was cached as [] and the `!== undefined`
        // short-circuit swallows touch #2 — this lands at 1 and reddens here.
        expect(mediaGet).toHaveBeenCalledTimes(2);
        vi.useRealTimers();
      });

      it('a later success replaces the failed negative — files render instead of permanent "No files"', async () => {
        vi.useFakeTimers();
        mediaGet.mockReset();
        mediaGet.mockRejectedValueOnce(new Error('Network error'));
        mediaGet.mockResolvedValue({
          id: 's1e1',
          name: 'Pilot',
          type: 'episode',
          files: [
            { path: '/data/recovered.mkv', size_bytes: 1024, container: 'mkv', codec: 'h264', resolution: '640x360' },
          ],
        } as unknown as MediaItem);
        const w = mountAdmin();
        await filesBtn(w).trigger('click'); // attempt #1 fails → error arm (S-design-016:
        // the old "No files" presentation of a failure was the collapse this step cures;
        // the retry CONTRACT below is what this pin exists for and is unchanged)
        await vi.advanceTimersByTime(0);
        await flushPromises();
        await nextTick();
        expect(w.find('.series-seasons__files-error').text()).toBe('Couldn’t load files.');
        await filesBtn(w).trigger('click'); // collapse
        await filesBtn(w).trigger('click'); // expand → retry succeeds
        await vi.advanceTimersByTime(0);
        await flushPromises();
        await nextTick();
        // At the anchor attempt #2 never fires (memoized []) → still the error arm → red.
        expect(w.find('.series-seasons__files-empty').exists()).toBe(false);
        expect(w.find('.series-seasons__files-error').exists()).toBe(false);
        expect(w.find('.series-seasons__file-path').text()).toBe('/data/recovered.mkv');
        vi.useRealTimers();
      });

      it('EXPECTED-PASS-AT-ANCHOR control: a true-empty [] result is resolved and still short-circuits', async () => {
        vi.useFakeTimers();
        mediaGet.mockReset();
        mediaGet.mockResolvedValue({ id: 's1e1', name: 'Pilot', type: 'episode', files: [] } as unknown as MediaItem);
        const w = mountAdmin();
        await filesBtn(w).trigger('click'); // resolved-empty → cached []
        await vi.advanceTimersByTime(0);
        await flushPromises();
        await nextTick();
        expect(w.find('.series-seasons__files-empty').text()).toBe('No files');
        await filesBtn(w).trigger('click'); // collapse
        await filesBtn(w).trigger('click'); // expand → true-empty short-circuits (NO refetch)
        await vi.advanceTimersByTime(0);
        await flushPromises();
        await nextTick();
        expect(mediaGet).toHaveBeenCalledTimes(1);
        vi.useRealTimers();
      });
    });
  });
});

/**
 * S-ui-design-26 (phlix-ui-design-033) — files-panel radius contract.
 * Tokens v0.2.1 ships --radius-sm…-2xl/--radius-full but NO bare
 * `--radius`; both uses were invalid at computed-value time, squaring off
 * the component's only two rounded surfaces. The fix lands both on
 * --radius-md (10px), the repo-dominant step for compact controls and
 * inset panels (Button-era census; --radius-lg would round a 28px icon
 * button almost circularly). Source-level: jsdom computes no scoped SFC
 * cascade (see FilterBar.test.ts S08/S26 precedent).
 */
describe('SeriesSeasons — files-panel radius contract (S-ui-design-26)', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './SeriesSeasons.vue'), 'utf8');

  it('has no bare var(--radius) use (phantom name at v0.2.1)', () => {
    expect(src).not.toMatch(/var\(--radius\)/);
  });

  it('rounds BOTH files surfaces with the real --radius-md', () => {
    const btn = /\.series-seasons__files-btn\s*\{([^}]*)\}/.exec(src);
    const detail = /\.series-seasons__files-detail\s*\{([^}]*)\}/.exec(src);
    expect(btn, 'files-btn rule missing').not.toBeNull();
    expect(btn![1]).toMatch(/border-radius:\s*var\(--radius-md\);/);
    expect(detail, 'files-detail rule missing').not.toBeNull();
    expect(detail![1]).toMatch(/border-radius:\s*var\(--radius-md\);/);
  });
});

// ── design-026 (S-ui-design-22b): tree aria, counts and row arias are catalog-backed.
describe('SeriesSeasons — design-026 catalog routing (S-ui-design-22b)', () => {
  function mountWith(messages: Record<string, unknown>) {
    return mount(SeriesSeasons, {
      props: { seasons },
      global: { provide: { phlixConfig: { messages } } },
    });
  }

  it('tree aria, season counts and play/view row arias render from consumer catalog values', () => {
    const w = mountWith({
      series: {
        treeAria: 'Staffeln und Episoden',
        episodeCount: '{count} Episode | {count} Episoden',
        playEpisode: '{title} abspielen',
        viewEpisode: '{title} ansehen',
      },
    });
    expect(w.find('section').attributes('aria-label')).toBe('Staffeln und Episoden');
    const counts = w.findAll('.series-seasons__season-count').map((n) => n.text());
    expect(counts[0]).toBe('2 Episoden');
    expect(counts[1]).toBe('1 Episode');
    expect(w.find('.series-seasons__play').attributes('aria-label')).toMatch(/ abspielen$/);
    expect(w.find('.series-seasons__episode-main').attributes('aria-label')).toMatch(/ ansehen$/);
    w.unmount();
  });

  it('English defaults for the tree aria and counts still render byte-identically', () => {
    const w = mountWith({});
    expect(w.find('section').attributes('aria-label')).toBe('Seasons and episodes');
    const counts = w.findAll('.series-seasons__season-count').map((n) => n.text());
    expect(counts[0]).toContain('2 episodes');
    expect(counts[1]).toContain('1 episode');
    expect(w.find('.series-seasons__play').attributes('aria-label')).toMatch(/^Play /);
    w.unmount();
  });
});

// ── ui-design-034 (phlix-ui__design::S-design-026): the auth read is a typed key, not a cast pair.
describe('SeriesSeasons — typed auth injection (ui-design-034)', () => {
  const vueSrc = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), './SeriesSeasons.vue'),
    'utf8',
  );

  it('mounts admin through the TYPED symbol key alone (the provide side is wired)', () => {
    const w = mount(SeriesSeasons, {
      props: { seasons, apiBase: 'https://server.test' },
      global: { provide: { [PHLIX_AUTH_INJECTION_KEY]: { isAdmin: true } } },
    });
    expect(w.find('.series-seasons__files-btn').exists()).toBe(true);
  });

  it('still honours the legacy string key (dual-read law: harnesses and external hosts provide "auth")', () => {
    const w = mount(SeriesSeasons, {
      props: { seasons, apiBase: 'https://server.test' },
      global: { provide: { auth: { isAdmin: true } } },
    });
    expect(w.find('.series-seasons__files-btn').exists()).toBe(true);
  });

  it('with NO provider at all it falls back to the guest default and hides the admin surface', () => {
    const w = mount(SeriesSeasons, { props: { seasons, apiBase: 'https://server.test' } });
    expect(w.find('.series-seasons__files-btn').exists()).toBe(false);
  });

  it('carries zero casts on the inject line (the finding is a cast PAIR, and `as` may not return)', () => {
    // Strip comments so the documentation of the OLD shape cannot satisfy this,
    // then read the inject statements: none may use `as`.
    const code = vueSrc
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    const injectLines = code.split('\n').filter((l) => l.includes('inject('));
    expect(injectLines.length, 'no inject() call found').toBeGreaterThan(0);
    for (const line of injectLines) expect(line).not.toMatch(/\bas\b/);
  });
});
