/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

/// <reference types="node" />
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';
import { createRouter, createMemoryHistory, type Router } from 'vue-router';
import { setActivePinia, createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import MediaCard from './MediaCard.vue';
import Tooltip from './ui/Tooltip.vue';
import { usePlayerStore } from '../stores/usePlayerStore';
import { useUserItemDataStore } from '../stores/useUserItemDataStore';
import { useToastStore } from '../stores/useToastStore';
import { useAuthStore } from '../stores/useAuthStore';
import type { MediaItem } from '../types/media-item';
import { buildMediaItemMenu, MENU_LABELS } from './mediaItemMenu';
import { ApiClient } from '../api/client';

// UI-2.5 [U-R2]: wrap buildMediaItemMenu in a spy (delegating to the real impl)
// so we can assert the ⋯ menu MODEL is only built on first open — never for the
// ~400 idle cards in a windowed grid.
vi.mock('./mediaItemMenu', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./mediaItemMenu')>();
  return { ...actual, buildMediaItemMenu: vi.fn(actual.buildMediaItemMenu) };
});

function media(over: Partial<MediaItem> = {}): MediaItem {
  return {
    id: 'm1',
    name: 'Dune: Part Two',
    // Server wire truth (verified 2026-10-02, server c42e166a): the LIST
    // shape emits `library_id` — MediaItemShaper::shape() whitelist carries
    // it at src/Media/Library/MediaItemShaper.php:251 (SELECT * hydration
    // plus the c42e166a whitelist addition; before that commit the list path
    // dropped it and this fixture claimed a field the grid never received).
    // The 'Add to playlist' flow sends it as the required create-body field,
    // so the fixture must model it.
    library_id: 'lib-1',
    type: 'movie',
    poster_url: 'https://img/dune.jpg',
    genres: ['Sci-Fi', 'Adventure', 'Drama', 'Action'],
    year: 2024,
    rating: 'PG-13',
    runtime: 166,
    overview: null,
    actors: [],
    director: null,
    created_at: null,
    updated_at: null,
    ...over,
  };
}

/**
 * UI-2.5 [U-R2]: the overlay action row is lazy-mounted only while the card is
 * hovered/focused (see MediaCard.vue). Tests that exercise the quick-action
 * buttons must first reveal the row the way a real pointer/keyboard user does.
 * `pointerenter` mirrors a mouse hover; `await` lets Vue mount the row before
 * the assertion runs.
 */
async function reveal(w: ReturnType<typeof mount>): Promise<typeof w> {
  await w.find('.media-card').trigger('pointerenter');
  return w;
}

/**
 * S20: build a map of { action button's aria-label -> the wrapping <Tooltip>'s
 * `text` prop } for every action that is wrapped in a <Tooltip> around a single
 * <button>. Mirrors the AppearanceSettings idiom (findAllComponents + props()).
 * Only entries where a Tooltip actually wraps a button are recorded, so a missing
 * key means "that button is NOT tooltip-wrapped" — the exact regression S20 guards.
 */
function tooltipTextByLabel(w: ReturnType<typeof mount>): Record<string, unknown> {
  const map: Record<string, unknown> = {};
  for (const t of w.findAllComponents(Tooltip)) {
    const btn = t.find('button');
    if (btn.exists()) map[btn.attributes('aria-label') ?? ''] = t.props('text');
  }
  return map;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

describe('MediaCard — rendering', () => {
  it('renders the poster image lazily with an aspect-ratio box (no CLS)', () => {
    const w = mount(MediaCard, { props: { item: media() } });
    const img = w.find('.media-card__img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('loading')).toBe('lazy');
    expect(img.attributes('src')).toBe('https://img/dune.jpg');
    // the poster reserves a 2:3 box regardless of load state
    expect(w.find('.media-card__poster').exists()).toBe(true);
  });

  // S35 added this prop so MediaGrid could pass false. S223 measured that opt-out
  // in a real browser and removed every host override — the prop survives as part
  // of a published component's API, so both branches stay pinned, but NOTHING in
  // this repo sets it false any more. See MediaCard.vue's `lazy` prop docblock.
  it('drops native loading="lazy" when the `lazy` prop is false (API escape hatch)', () => {
    const w = mount(MediaCard, { props: { item: media(), lazy: false } });
    const img = w.find('.media-card__img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('loading')).toBeUndefined();
    expect(img.attributes('src')).toBe('https://img/dune.jpg');
  });

  it('keeps native loading="lazy" by default (every non-grid host)', () => {
    const w = mount(MediaCard, { props: { item: media(), lazy: true } });
    expect(w.find('.media-card__img').attributes('loading')).toBe('lazy');
  });

  it('renders title, meta and up to three genres in the overlay', () => {
    const w = mount(MediaCard, { props: { item: media() } });
    expect(w.find('.media-card__title').text()).toBe('Dune: Part Two');
    expect(w.find('.media-card__cert').text()).toBe('PG-13');
    expect(w.find('.media-card__meta').text()).toContain('2024');
    expect(w.find('.media-card__meta').text()).toContain('166m');
    const genres = w.findAll('.media-card__genres span');
    expect(genres).toHaveLength(3); // capped at 3 of 4
  });

  it('links the poster to the info/detail route by default and honors `to`', () => {
    const def = mount(MediaCard, { props: { item: media() } });
    expect(def.find('.media-card__link').attributes('href')).toBe('/app/media/m1');
    const custom = mount(MediaCard, { props: { item: media(), to: '/app/player/m1' } });
    expect(custom.find('.media-card__link').attributes('href')).toBe('/app/player/m1');
  });

  it('links a SERIES card to its detail page (the season tree)', () => {
    const w = mount(MediaCard, { props: { item: media({ id: 's1', type: 'series' }) } });
    expect(w.find('.media-card__link').attributes('href')).toBe('/app/media/s1');
  });

  it('links an episode to its info page by default (playback is the Play button)', () => {
    const w = mount(MediaCard, { props: { item: media({ id: 'e1', type: 'episode' }) } });
    expect(w.find('.media-card__link').attributes('href')).toBe('/app/media/e1');
  });

  it('falls back to a real SVG icon (never emoji) when no poster', () => {
    const w = mount(MediaCard, { props: { item: media({ poster_url: null, type: 'series' }) } });
    expect(w.find('.media-card__img').exists()).toBe(false);
    const fallback = w.find('.media-card__fallback');
    expect(fallback.exists()).toBe(true);
    expect(fallback.find('svg').exists()).toBe(true);
    expect(w.html()).not.toMatch(/🎬|🎵|🖼/);
  });

  it('marks the image loaded on the load event (fade-in)', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    const img = w.find('.media-card__img');
    expect(img.classes()).not.toContain('is-loaded');
    await img.trigger('load');
    expect(w.find('.media-card__img').classes()).toContain('is-loaded');
  });

  it('treats an already-cached (complete) image as loaded on mount (no hidden poster)', async () => {
    const spy = vi
      .spyOn(HTMLImageElement.prototype, 'complete', 'get')
      .mockReturnValue(true);
    const w = mount(MediaCard, { props: { item: media() } });
    await nextTick(); // onMounted sets loaded → flush the reactive class
    expect(w.find('.media-card__img').classes()).toContain('is-loaded');
    spy.mockRestore();
  });
});

describe('MediaCard — responsive poster (R6.2b)', () => {
  it('emits no srcset/sizes by default (byte-identical single-src markup)', () => {
    const img = mount(MediaCard, { props: { item: media() } }).find('.media-card__img');
    expect(img.attributes('src')).toBe('https://img/dune.jpg');
    expect(img.attributes('srcset')).toBeUndefined();
    expect(img.attributes('sizes')).toBeUndefined();
  });

  it('renders a width-descriptor srcset from the posterSrcset prop with a default sizes', () => {
    const w = mount(MediaCard, {
      props: {
        item: media(),
        posterSrcset: [
          { url: 'https://img/dune-200.jpg', width: 200 },
          { url: 'https://img/dune-400.jpg', width: 400 },
        ],
      },
    });
    const img = w.find('.media-card__img');
    expect(img.attributes('srcset')).toBe(
      'https://img/dune-200.jpg 200w, https://img/dune-400.jpg 400w',
    );
    expect(img.attributes('sizes')).toBe('(max-width: 600px) 45vw, 200px');
    // the single src stays as the fallback for non-srcset browsers
    expect(img.attributes('src')).toBe('https://img/dune.jpg');
  });

  it('honors an explicit posterSizes over the default', () => {
    const img = mount(MediaCard, {
      props: { item: media(), posterSrcset: 'a.jpg 200w', posterSizes: '300px' },
    }).find('.media-card__img');
    expect(img.attributes('srcset')).toBe('a.jpg 200w');
    expect(img.attributes('sizes')).toBe('300px');
  });

  it('reads poster_srcset off the item when no prop is given', () => {
    const img = mount(MediaCard, {
      props: { item: media({ poster_srcset: 'a.jpg 320w' }) },
    }).find('.media-card__img');
    expect(img.attributes('srcset')).toBe('a.jpg 320w');
    expect(img.attributes('sizes')).toBe('(max-width: 600px) 45vw, 200px');
  });

  it('prefers the posterSrcset prop over the item field', () => {
    const img = mount(MediaCard, {
      props: { item: media({ poster_srcset: 'item.jpg 100w' }), posterSrcset: 'prop.jpg 500w' },
    }).find('.media-card__img');
    expect(img.attributes('srcset')).toBe('prop.jpg 500w');
  });

  it('omits sizes for a density-only srcset', () => {
    const img = mount(MediaCard, {
      props: { item: media(), posterSrcset: 'a.jpg 1x, a@2x.jpg 2x' },
    }).find('.media-card__img');
    expect(img.attributes('srcset')).toBe('a.jpg 1x, a@2x.jpg 2x');
    expect(img.attributes('sizes')).toBeUndefined();
  });
});

describe('MediaCard — badges', () => {
  it('shows the NEW badge for a recently-added item', () => {
    const recent = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const w = mount(MediaCard, { props: { item: media({ created_at: recent }) } });
    expect(w.find('.media-card__badge--new').exists()).toBe(true);
  });

  it('hides the NEW badge for an old item or unparseable date', () => {
    const old = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();
    expect(mount(MediaCard, { props: { item: media({ created_at: old }) } }).find('.media-card__badge--new').exists()).toBe(false);
    expect(mount(MediaCard, { props: { item: media({ created_at: 'not-a-date' }) } }).find('.media-card__badge--new').exists()).toBe(false);
    expect(mount(MediaCard, { props: { item: media({ created_at: null }) } }).find('.media-card__badge--new').exists()).toBe(false);
  });

  it('renders a quality badge only when the prop is given', () => {
    expect(mount(MediaCard, { props: { item: media() } }).find('.media-card__badge--quality').exists()).toBe(false);
    const w = mount(MediaCard, { props: { item: media(), quality: '4K · HDR' } });
    expect(w.find('.media-card__badge--quality').text()).toBe('4K · HDR');
  });
});

describe('MediaCard — resume progress', () => {
  it('renders a progressbar at resumePosition ÷ runtime', () => {
    const player = usePlayerStore();
    player.resumeMap['m1'] = 83 * 60; // half of 166m, in seconds
    const w = mount(MediaCard, { props: { item: media() } });
    const bar = w.find('.media-card__progress');
    expect(bar.exists()).toBe(true);
    expect(bar.attributes('aria-valuenow')).toBe('50');
    expect((bar.find('i').element as HTMLElement).style.width).toBe('50%');
  });

  it('shows no progressbar without a resume position', () => {
    const w = mount(MediaCard, { props: { item: media() } });
    expect(w.find('.media-card__progress').exists()).toBe(false);
  });

  it('clamps the ratio to 1 when resume exceeds runtime', () => {
    const player = usePlayerStore();
    player.resumeMap['m1'] = 999 * 60;
    const w = mount(MediaCard, { props: { item: media() } });
    expect(w.find('.media-card__progress').attributes('aria-valuenow')).toBe('100');
  });

  it('shows no progressbar when runtime is missing', () => {
    const player = usePlayerStore();
    player.resumeMap['m1'] = 600;
    const w = mount(MediaCard, { props: { item: media({ runtime: null }) } });
    expect(w.find('.media-card__progress').exists()).toBe(false);
  });
});

describe('MediaCard — quick actions + slots', () => {
  it('emits play/watchlist/info from the quick-action buttons', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    await w.find('.media-card__iconbtn--play').trigger('click');
    // The favorite button keeps emitting `watchlist` for back-compat (the store
    // wiring is additive) — it is the canonical favorite/bookmark slot.
    await w.find('[aria-label="Add to my list"]').trigger('click');
    await w.find('[aria-label="More info"]').trigger('click');
    expect(w.emitted('play')![0][0]).toMatchObject({ id: 'm1' });
    expect(w.emitted('watchlist')).toHaveLength(1);
    expect(w.emitted('watchlist')![0][0]).toMatchObject({ id: 'm1' });
    expect(w.emitted('info')).toHaveLength(1);
  });

  it('Play stops the click from bubbling to the card so it never falls through to the info link', async () => {
    // The whole-card info link sits behind the overlay; a quick-action click
    // must be consumed by the button (@click.stop) so playback starts and the
    // tap can never also trigger the card's default navigate-to-info.
    const onCardClick = vi.fn();
    const w = mount(MediaCard, {
      props: { item: media() },
      attrs: { onClick: onCardClick },
    });
    await reveal(w);
    await w.find('.media-card__iconbtn--play').trigger('click');
    expect(w.emitted('play')).toHaveLength(1);
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it('renders #badges and #actions slot content with the item', async () => {
    const w = mount(MediaCard, {
      props: { item: media() },
      slots: {
        badges: '<span class="app-badge">HUB</span>',
        actions: '<button class="app-action">x</button>',
      },
    });
    // #badges lives outside the (lazy) action row; #actions is inside it.
    expect(w.find('.app-badge').text()).toBe('HUB');
    await reveal(w);
    expect(w.find('.app-action').exists()).toBe(true);
  });

  it('hides the Match action by default and shows + emits it when canMatch (admin only)', async () => {
    const off = mount(MediaCard, { props: { item: media() } });
    await reveal(off);
    expect(off.find('[aria-label="Match metadata"]').exists()).toBe(false);

    const on = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(on);
    const btn = on.find('[aria-label="Match metadata"]');
    expect(btn.exists()).toBe(true);
    await btn.trigger('click');
    expect(on.emitted('match')![0][0]).toMatchObject({ id: 'm1' });
  });
});

describe('MediaCard — favorite/bookmark wiring (Feature 17)', () => {
  it('reflects the store: outline + aria-pressed=false when not favorited', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    const btn = w.find('[aria-label="Add to my list"]');
    expect(btn.exists()).toBe(true);
    expect(btn.attributes('aria-pressed')).toBe('false');
    expect(btn.classes()).not.toContain('is-active');
    // outline bookmark icon when not favorited
    expect(w.find('[aria-label="Add to my list"] svg').exists()).toBe(true);
  });

  it('reflects the store: filled + aria-pressed=true when the item is favorited', async () => {
    const store = useUserItemDataStore();
    store.entries.set('m1', { favorite: true, rating: null, like_level: 0, watched: false });
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    const btn = w.find('[aria-label="Remove from my list"]');
    expect(btn.exists()).toBe(true);
    expect(btn.attributes('aria-pressed')).toBe('true');
    expect(btn.classes()).toContain('is-active');
  });

  it('clicking calls toggleFavorite(id, apiBase) and flips aria-pressed', async () => {
    const store = useUserItemDataStore();
    // Stub the store action so no network call is attempted; it still flips the
    // optimistic flag synchronously so the component re-renders the new state.
    const toggle = vi
      .spyOn(store, 'toggleFavorite')
      .mockImplementation(async (id: string) => {
        store.entries.set(id, { favorite: true, rating: null, like_level: 0, watched: false });
      });
    const w = mount(MediaCard, {
      props: { item: media() },
      global: { provide: { phlixConfig: { app: 'server', apiBase: '/api-host' }, apiBase: '/api-host' } },
    });
    await reveal(w);
    expect(w.find('[aria-label="Add to my list"]').attributes('aria-pressed')).toBe('false');

    await w.find('[aria-label="Add to my list"]').trigger('click');

    expect(toggle).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveBeenCalledWith('m1', '/api-host');
    await nextTick();
    // visual now reflects the store's favorited state
    const on = w.find('[aria-label="Remove from my list"]');
    expect(on.exists()).toBe(true);
    expect(on.attributes('aria-pressed')).toBe('true');
  });

  it('still emits `watchlist` on favorite click (back-compat) and stops propagation', async () => {
    const store = useUserItemDataStore();
    vi.spyOn(store, 'toggleFavorite').mockResolvedValue(undefined);
    const onCardClick = vi.fn();
    const w = mount(MediaCard, {
      props: { item: media() },
      attrs: { onClick: onCardClick },
    });
    await reveal(w);
    await w.find('[aria-label="Add to my list"]').trigger('click');
    expect(w.emitted('watchlist')).toHaveLength(1);
    expect(w.emitted('watchlist')![0][0]).toMatchObject({ id: 'm1' });
    // @click.stop.prevent: the click never reaches the card / stretched info link
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it('passes an empty apiBase when no phlixConfig is provided (standalone mount)', async () => {
    const store = useUserItemDataStore();
    const toggle = vi.spyOn(store, 'toggleFavorite').mockResolvedValue(undefined);
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    await w.find('[aria-label="Add to my list"]').trigger('click');
    expect(toggle).toHaveBeenCalledWith('m1', '');
  });

  it('lays out the action row in the canonical order [Play][Love][Favorite][Watched][Info][⋯][Match]', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(w);
    const labels = w
      .findAll('.media-card__actions .media-card__iconbtn')
      .map((b) => b.attributes('aria-label'));
    expect(labels).toEqual(['Play', 'Add to my list', 'Mark as watched', 'More info', 'More actions', 'Match metadata']);
  });

  it('keeps the canonical order without the admin Match button', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    const labels = w
      .findAll('.media-card__actions .media-card__iconbtn')
      .map((b) => b.attributes('aria-label'));
    expect(labels).toEqual(['Play', 'Add to my list', 'Mark as watched', 'More info', 'More actions']);
  });
});

describe('MediaCard — watched (eye) toggle', () => {
  it('shows a closed (eye-off) icon when not watched and an open (eye) icon when watched', async () => {
    const store = useUserItemDataStore();
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    // Not watched → "Mark as watched" affordance.
    const off = w.find('[aria-label="Mark as watched"]');
    expect(off.exists()).toBe(true);
    expect(off.attributes('aria-pressed')).toBe('false');

    store.entries.set('m1', { favorite: false, rating: null, like_level: 0, watched: true });
    await nextTick();
    const on = w.find('[aria-label="Mark as unwatched"]');
    expect(on.exists()).toBe(true);
    expect(on.attributes('aria-pressed')).toBe('true');
  });

  it('clicking calls toggleWatched(id, apiBase), emits mark-watched, and stops propagation', async () => {
    const store = useUserItemDataStore();
    const toggle = vi.spyOn(store, 'toggleWatched').mockResolvedValue(undefined);
    const onCardClick = vi.fn();
    const w = mount(MediaCard, {
      props: { item: media() },
      attrs: { onClick: onCardClick },
      global: { provide: { phlixConfig: { app: 'server', apiBase: '/api-host' }, apiBase: '/api-host' } },
    });
    await reveal(w);
    await w.find('[aria-label="Mark as watched"]').trigger('click');
    expect(toggle).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveBeenCalledWith('m1', '/api-host');
    expect(w.emitted('mark-watched')).toHaveLength(1);
    expect(w.emitted('mark-watched')![0][0]).toMatchObject({ id: 'm1' });
    // @click.stop.prevent: never falls through to the stretched info link.
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it('hides the action row entirely when hideActions is set (navigational season card)', () => {
    const w = mount(MediaCard, { props: { item: media(), hideActions: true } });
    expect(w.find('.media-card__actions').exists()).toBe(false);
    // caption is still the library-card caption
    expect(w.find('.media-card__caption-title').exists()).toBe(true);
  });

  it('renders ONLY the Play action in playOnly mode (season card)', async () => {
    const w = mount(MediaCard, {
      props: { item: media({ id: 'sea1', type: 'season' }), playOnly: true, canMatch: true },
    });
    await reveal(w);
    const row = w.find('.media-card__actions');
    expect(row.exists()).toBe(true);
    // exactly one button — Play — no thumbs/favorite/watched/info/menu/match
    const buttons = w.findAll('.media-card__actions button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].attributes('aria-label')).toBe('Play');
    expect(w.find('.thumb-rating').exists()).toBe(false);
    expect(w.find('[aria-label="Add to my list"]').exists()).toBe(false);
    expect(w.find('[aria-label="More actions"]').exists()).toBe(false);
  });

  it('playOnly Play emits play with the item and never falls through to the link', async () => {
    const onCardClick = vi.fn();
    const w = mount(MediaCard, {
      props: { item: media({ id: 'sea1', type: 'season' }), playOnly: true },
      attrs: { onClick: onCardClick },
    });
    await reveal(w);
    await w.find('.media-card__iconbtn--play').trigger('click');
    expect(w.emitted('play')![0][0]).toMatchObject({ id: 'sea1' });
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it('hideActions still wins over playOnly (no action row at all)', () => {
    const w = mount(MediaCard, { props: { item: media(), hideActions: true, playOnly: true } });
    expect(w.find('.media-card__actions').exists()).toBe(false);
  });

  it('renders the subtitle override in the caption sub-line', () => {
    const w = mount(MediaCard, { props: { item: media(), subtitle: '12 episodes' } });
    expect(w.find('.media-card__caption-sub').text()).toContain('12 episodes');
  });

  // S68: MediaListRow composes this card as its poster column and renders the
  // title/meta itself, so it needs the caption suppressed — without it the title
  // appears twice per list row. Everything else about the card is untouched.
  it('suppresses the caption block when hideCaption is set (S68 list row)', () => {
    const w = mount(MediaCard, { props: { item: media(), hideCaption: true } });
    expect(w.find('.media-card__caption').exists()).toBe(false);
    expect(w.find('.media-card__caption-title').exists()).toBe(false);
    expect(w.find('.media-card__caption-sub').exists()).toBe(false);
    // poster, badges, stretched link and the hover overlay all still render
    expect(w.find('.media-card__poster').exists()).toBe(true);
    expect(w.find('.media-card__link').attributes('aria-label')).toBe('Dune: Part Two');
    expect(w.find('.media-card__overlay').exists()).toBe(true);
  });

  /**
   * The overlay half of `hideCaption` (S68 review finding 1). The overlay is only
   * `opacity: 0` + `pointer-events: none` when idle — neither takes content out of
   * the accessibility tree — so leaving its title/meta/genres in place gave a list
   * row TWO `<h3>` and two meta strips for the same item. It must be a `v-if`.
   */
  it('also suppresses the overlay title/meta/genres when hideCaption is set', async () => {
    const w = mount(MediaCard, { props: { item: media(), hideCaption: true } });
    expect(w.find('.media-card__title').exists()).toBe(false);
    expect(w.find('.media-card__meta').exists()).toBe(false);
    expect(w.find('.media-card__genres').exists()).toBe(false);
    // no heading at all — the composing host owns the item's heading
    expect(w.findAll('h1, h2, h3, h4, h5, h6')).toHaveLength(0);
    // ...and the quick-action row is NOT collateral damage
    await reveal(w);
    expect(w.find('.media-card__actions').exists()).toBe(true);
    expect(w.find('[aria-label="Play"]').exists()).toBe(true);
  });

  it('keeps the caption by default (every existing host is unaffected)', () => {
    const w = mount(MediaCard, { props: { item: media() } });
    expect(w.find('.media-card__caption').exists()).toBe(true);
    expect(w.find('.media-card__caption-title').text()).toBe('Dune: Part Two');
  });

  it('emits exactly ONE heading per card in the default (grid) shape', () => {
    // The grid renderer's baseline the list row has to match: the overlay <h3>,
    // and nothing else (the caption title is a div, by design).
    const w = mount(MediaCard, { props: { item: media() } });
    const headings = w.findAll('h1, h2, h3, h4, h5, h6');
    expect(headings).toHaveLength(1);
    expect(headings[0].classes()).toContain('media-card__title');
    expect(headings[0].text()).toBe('Dune: Part Two');
  });

  it('opens the ⋯ menu when its trigger is clicked (regression: .stop swallowed the toggle)', async () => {
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });
    await reveal(w);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    await w.find('[aria-label="More actions"]').trigger('click');
    // The Menu teleports its list to <body>; it must actually be open now.
    expect(document.querySelector('[role="menu"]')).not.toBeNull();
    w.unmount();
  });
});

describe('MediaCard — ThumbRating (thumbs up/down)', () => {
  it('renders the ThumbRating in the canonical slot between Play and Favorite', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(w);
    // EVERY button in the action row, in DOM order. The rating widget is the
    // .thumb-rating (its own component, two buttons at level 0); Play/Favorite/
    // Info/Match are iconbtns.
    const all = w.findAll('.media-card__actions button');
    const order = all.map((b) => {
      if (b.classes().includes('thumb-rating__btn--up')) return 'Like';
      if (b.classes().includes('thumb-rating__btn--down')) return 'Dislike';
      return b.attributes('aria-label') ?? '';
    });
    expect(order).toEqual([
      'Play',
      'Like',
      'Dislike',
      'Add to my list',
      'Mark as watched',
      'More info',
      'More actions',
      'Match metadata',
    ]);
  });

  it('reflects the store like_level on the ThumbRating', async () => {
    const store = useUserItemDataStore();
    store.entries.set('m1', { favorite: false, rating: null, like_level: 2, watched: false });
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    const rating = w.find('.media-card__actions .thumb-rating');
    expect(rating.exists()).toBe(true);
    expect(rating.attributes('data-level')).toBe('2');
    // At level 2 only the up thumb is shown.
    expect(w.find('.thumb-rating__btn--up').exists()).toBe(true);
    expect(w.find('.thumb-rating__btn--down').exists()).toBe(false);
  });

  it('clicking thumbs-up calls setLike(id, 1, apiBase) exactly ONCE per click (single PUT)', async () => {
    const store = useUserItemDataStore();
    const setLike = vi.spyOn(store, 'setLike').mockResolvedValue(undefined);
    const w = mount(MediaCard, {
      props: { item: media() },
      global: { provide: { phlixConfig: { app: 'server', apiBase: '/api-host' }, apiBase: '/api-host' } },
    });

    await reveal(w);
    await w.find('.media-card__actions .thumb-rating__btn--up').trigger('click');

    // ONE write per click — `@cycle` is bound, `@update:level` is NOT, so the
    // widget emitting BOTH does not double-write.
    expect(setLike).toHaveBeenCalledTimes(1);
    expect(setLike).toHaveBeenCalledWith('m1', 1, '/api-host');
  });

  it('clicking thumbs-down calls setLike(id, -1, apiBase)', async () => {
    const store = useUserItemDataStore();
    const setLike = vi.spyOn(store, 'setLike').mockResolvedValue(undefined);
    const w = mount(MediaCard, {
      props: { item: media() },
      global: { provide: { phlixConfig: { app: 'server', apiBase: '/api-host' }, apiBase: '/api-host' } },
    });

    await reveal(w);
    await w.find('.media-card__actions .thumb-rating__btn--down').trigger('click');

    expect(setLike).toHaveBeenCalledTimes(1);
    expect(setLike).toHaveBeenCalledWith('m1', -1, '/api-host');
  });

  it('thumb click stops propagation (never reaches the card / stretched info link)', async () => {
    const store = useUserItemDataStore();
    vi.spyOn(store, 'setLike').mockResolvedValue(undefined);
    const onCardClick = vi.fn();
    const w = mount(MediaCard, {
      props: { item: media() },
      attrs: { onClick: onCardClick },
    });
    await reveal(w);
    await w.find('.media-card__actions .thumb-rating__btn--up').trigger('click');
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it('passes an empty apiBase when no phlixConfig is provided (standalone mount)', async () => {
    const store = useUserItemDataStore();
    const setLike = vi.spyOn(store, 'setLike').mockResolvedValue(undefined);
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    await w.find('.media-card__actions .thumb-rating__btn--up').trigger('click');
    expect(setLike).toHaveBeenCalledWith('m1', 1, '');
  });
});

describe('MediaCard — overlay action row lazy-mount (UI-2.5 [U-R2])', () => {
  it('does NOT mount the action buttons until the card is hovered, and unmounts on leave', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    // Idle (the state of ~all cards in a windowed grid): the whole action row and
    // every button/menu/rating instance is ABSENT from the DOM — not just CSS-hidden.
    expect(w.find('.media-card__actions').exists()).toBe(false);
    expect(w.find('.media-card__iconbtn--play').exists()).toBe(false);
    expect(w.find('[aria-label="Add to my list"]').exists()).toBe(false);
    expect(w.find('[aria-label="More actions"]').exists()).toBe(false);
    expect(w.find('.thumb-rating').exists()).toBe(false);

    // Hover reveals (mounts) the row.
    await w.find('.media-card').trigger('pointerenter');
    expect(w.find('.media-card__actions').exists()).toBe(true);
    expect(w.find('.media-card__iconbtn--play').exists()).toBe(true);
    expect(w.find('[aria-label="More actions"]').exists()).toBe(true);

    // Leaving unmounts it again, so a scrolled-past card frees its instances.
    await w.find('.media-card').trigger('pointerleave');
    expect(w.find('.media-card__actions').exists()).toBe(false);
    expect(w.find('.media-card__iconbtn--play').exists()).toBe(false);
  });

  it('reveals the actions on keyboard focus so they stay reachable (a11y)', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    expect(w.find('.media-card__actions').exists()).toBe(false);

    // Tabbing onto the card focuses the stretched link → focusin mounts the row
    // BEFORE the user can Tab into the buttons (no keyboard dead-end).
    await w.find('.media-card').trigger('focusin');
    expect(w.find('.media-card__actions').exists()).toBe(true);
    const play = w.find('.media-card__iconbtn--play');
    expect(play.exists()).toBe(true);

    // Moving focus link → Play (relatedTarget INSIDE the card) must NOT collapse
    // the row, or focus could never land on the button.
    await w.find('.media-card').trigger('focusout', { relatedTarget: play.element });
    expect(w.find('.media-card__actions').exists()).toBe(true);

    // Focus leaving the card entirely collapses the row.
    await w.find('.media-card').trigger('focusout', { relatedTarget: document.body });
    expect(w.find('.media-card__actions').exists()).toBe(false);
  });

  it('exposes a focusable entry point (the stretched link) so keyboard nav can trigger the reveal', () => {
    const w = mount(MediaCard, { props: { item: media() } });
    const link = w.find('.media-card__link');
    expect(link.exists()).toBe(true);
    // Real href, not removed from the tab order — focus can enter the card.
    expect(link.attributes('href')).toBeTruthy();
    expect(link.attributes('tabindex')).not.toBe('-1');
  });
});

describe('MediaCard — ⋯ menu lazy build (UI-2.5 scroll perf)', () => {
  it('never builds the ⋯ menu model for an idle/hovered-but-closed card (menuItems stays [])', async () => {
    vi.mocked(buildMediaItemMenu).mockClear();
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });

    // Idle: no overlay, no build.
    expect(buildMediaItemMenu).not.toHaveBeenCalled();

    // Hovered but menu still CLOSED: the ⋯ trigger is mounted, yet the model is
    // NOT built — the computed short-circuits to [] while menuOpen is false.
    await reveal(w);
    expect(w.find('[aria-label="More actions"]').exists()).toBe(true);
    expect(buildMediaItemMenu).not.toHaveBeenCalled();
    expect(document.querySelector('[role="menuitem"]')).toBeNull();

    // Opening the menu is the FIRST time the model is built, and it's non-empty.
    await w.find('[aria-label="More actions"]').trigger('click');
    expect(buildMediaItemMenu).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="menu"]')).not.toBeNull();
    expect(document.querySelectorAll('[role="menuitem"]').length).toBeGreaterThan(0);
    w.unmount();
  });
});

describe('MediaCard — router navigation (UI-0.2: SPA nav, not full reload)', () => {
  /**
   * UI-0.2 acceptance: poster click does SPA navigation (~100 ms), not a full
   * document reload; middle-click still opens a new tab.  The component uses
   * `<RouterLink :to="href" custom v-slot="{ navigate }">` — render an `<a href>`
   * for middle-click/SEO but intercept left-clicks to `navigate()`.  Falls back to
   * a raw anchor when no router is present (standalone mounts).
   *
   * NOTE: Click-based SPA navigation is verified by the Playwright acceptance test
   * on the live site (network shows no HTML re-fetch on poster click).  Unit tests
   * here verify the structural preconditions: RouterLink is used when router is
   * present, href is always set for middle-click/SEO, and the plain-anchor fallback
   * works when no router is available.
   */
  function makeRouter() {
    return createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<div/>' } },
        { path: '/app/player/:id', name: 'player', component: { template: '<div/>' } },
        { path: '/app/media/:id', name: 'media', component: { template: '<div/>' } },
      ],
    });
  }

  it('falls back to a plain <a> when no router is present (standalone mount)', () => {
    const w = mount(MediaCard, { props: { item: media() } }); // no router plugin
    const link = w.find('.media-card__link');
    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('/app/media/m1');
  });

  it('href is preserved on the fallback anchor for middle-click / SEO / copy-link', () => {
    const w = mount(MediaCard, { props: { item: media() } });
    const link = w.find('.media-card__link');
    expect(link.attributes('href')).toBe('/app/media/m1');
  });

  it('href is preserved on the RouterLink anchor (middle-click / SEO still works)', async () => {
    const router = makeRouter();
    const w = mount(MediaCard, {
      props: { item: media() },
      global: { plugins: [router] },
    });
    await router.isReady();
    const link = w.find('.media-card__link');
    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('/app/media/m1');
  });

  it('renders RouterLink (not plain anchor) when router is available', async () => {
    const router = makeRouter();
    const w = mount(MediaCard, {
      props: { item: media() },
      global: { plugins: [router] },
    });
    await router.isReady();
    // The RouterLink in custom mode renders an <a> inside the slot, so we verify
    // the parent article has exactly one anchor child with the correct href.
    const link = w.find('.media-card__link');
    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('/app/media/m1');
  });

  // UI-0.2 REGRESSION GUARD: a plain left-click must SPA-navigate (vue-router's
  // `navigate` runs → router.push). The prior `@click.prevent="navigate"` set
  // defaultPrevented BEFORE navigate, so guardEvent bailed and the click did
  // NOTHING (no push, no native nav). This asserts the LIVE behaviour, not just
  // structure — it fails if `.prevent` is ever re-added.
  it('left-click SPA-navigates to /app/media/<id> (navigate runs — no dead click)', async () => {
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mount(MediaCard, {
      props: { item: media() },
      global: { plugins: [router] },
    });
    await router.isReady();
    expect(router.currentRoute.value.path).toBe('/');

    await w.find('.media-card__link').trigger('click');
    await flushPromises();

    expect(push).toHaveBeenCalledTimes(1);
    expect(router.currentRoute.value.path).toBe('/app/media/m1');
  });

  it('honors the `to` prop on left-click (navigates to the player route)', async () => {
    const router = makeRouter();
    const w = mount(MediaCard, {
      props: { item: media(), to: '/app/player/m1' },
      global: { plugins: [router] },
    });
    await router.isReady();

    await w.find('.media-card__link').trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.path).toBe('/app/player/m1');
  });

  // Modifier / middle clicks must fall through to the native href (new-tab
  // semantics) — vue-router's guardEvent bails without pushing.
  it('does NOT router.push on ctrl/cmd/shift/middle-click (native new-tab preserved)', async () => {
    const router = makeRouter();
    const push = vi.spyOn(router, 'push');
    const w = mount(MediaCard, {
      props: { item: media() },
      global: { plugins: [router] },
    });
    await router.isReady();
    const link = w.find('.media-card__link');

    await link.trigger('click', { ctrlKey: true });
    await link.trigger('click', { metaKey: true });
    await link.trigger('click', { shiftKey: true });
    await link.trigger('click', { button: 1 }); // middle-click

    expect(push).not.toHaveBeenCalled();
    // still on the origin route — no SPA navigation happened
    expect(router.currentRoute.value.path).toBe('/');
  });
});

describe('MediaCard — prefetch on hover/focus (R6.1c)', () => {
  function lazyRouter(loader: () => Promise<unknown>): Router {
    return createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: { template: '<div/>' } },
        { path: '/app/player/:id', name: 'player', component: loader },
        { path: '/app/media/:id', name: 'media', component: loader },
      ],
    });
  }

  it('warms the destination route chunk on pointerenter', async () => {
    const loader = vi.fn(() => Promise.resolve({ default: { template: '<div/>' } }));
    const router = lazyRouter(loader);
    const w = mount(MediaCard, { props: { item: media() }, global: { plugins: [router] } });
    await router.isReady();
    expect(loader).not.toHaveBeenCalled(); // nothing warmed until hovered
    await w.find('.media-card').trigger('pointerenter');
    expect(loader).toHaveBeenCalledTimes(1); // default href is the info/detail route
  });

  it('warms the configured `to` route on focusin (keyboard)', async () => {
    const loader = vi.fn(() => Promise.resolve({ default: { template: '<div/>' } }));
    const router = lazyRouter(loader);
    const w = mount(MediaCard, {
      props: { item: media(), to: '/app/media/m1' },
      global: { plugins: [router] },
    });
    await router.isReady();
    await w.find('.media-card').trigger('focusin');
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('hovers safely with no router installed (prefetch no-ops)', async () => {
    const w = mount(MediaCard, { props: { item: media() } }); // no router plugin
    await w.find('.media-card').trigger('pointerenter'); // useRouter() undefined → no-op, no throw
    expect(w.find('.media-card').exists()).toBe(true);
  });
});

/**
 * UI-3.8 — each ⋯-menu action must invoke its REAL backend (API call / host
 * emit), never fall through to a dead "isn't available yet" toast. These tests
 * open the menu the way a user does (reveal → click ⋯ → click the item, which
 * teleports to <body>) and assert the concrete side-effect.
 */
describe('MediaCard — ⋯ menu action backends (UI-3.8)', () => {
  // `api` is a MODULE singleton, so its spies live across tests in this file.
  // Clear call history before each case so per-action `toHaveBeenCalledTimes`
  // assertions count only this test (mockResolvedValue implementations survive).
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /** Admin so the admin-gated items (Edit metadata / Explore item data) render. */
  function asAdmin(): void {
    useAuthStore().user = { id: 'admin1', is_admin: true };
  }

  /**
   * Reveal the overlay, open the ⋯ menu, and click the item whose visible label
   * matches `label`. The Menu teleports its list to <body>, so the item lives in
   * the document (not the wrapper). Throws (listing what IS present) when absent,
   * so a menu-model regression fails loudly instead of silently no-op'ing.
   */
  async function selectMenuItem(w: ReturnType<typeof mount>, label: string): Promise<void> {
    await reveal(w);
    await w.find('[aria-label="More actions"]').trigger('click');
    await nextTick();
    const items = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const target = items.find((el) => el.textContent?.trim() === label);
    if (!target) {
      throw new Error(
        `menu item "${label}" not found — present: ${items
          .map((i) => i.textContent?.trim())
          .join(', ')}`,
      );
    }
    target.click();
    await flushPromises();
  }

  // R13-01 law re-pin (was: five window.prompt-flow pins): the ⋯ action must NOT
  // fire any playlist request or prompt by itself — it OPENS the pick-existing-
  // or-create picker. The two-leg create contract (createPlaylist(name,
  // item.library_id) → addToPlaylist(created.id, itemId)), the failed-leg
  // semantics, the no-library_id fail-loud and the leg-2 undo moved WITH the
  // behavior into PlaylistPickerModal.test.ts, which pins them at their new home.
  it('Add to playlist → opens the PlaylistPickerModal and fires no request itself', async () => {
    const playlists = vi.spyOn(ApiClient.prototype, 'getPlaylists').mockResolvedValue([]);
    const create = vi.spyOn(ApiClient.prototype, 'createPlaylist');
    const add = vi.spyOn(ApiClient.prototype, 'addToPlaylist');
    const promptSpy = vi.spyOn(window, 'prompt');
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });

    await selectMenuItem(w, MENU_LABELS.addToPlaylist);

    expect(promptSpy).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
    expect(add).not.toHaveBeenCalled();
    // The picker mounted (teleported dialog present) and pulled the list once.
    expect(playlists).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain('Add to playlist');
    promptSpy.mockRestore();
    w.unmount();
  });

  it('Add to playlist → an item without a library_id still opens the picker (existing playlists remain addable)', async () => {
    const playlists = vi.spyOn(ApiClient.prototype, 'getPlaylists').mockResolvedValue([]);
    const create = vi.spyOn(ApiClient.prototype, 'createPlaylist');
    const w = mount(MediaCard, { props: { item: media({ library_id: null }) }, attachTo: document.body });

    await selectMenuItem(w, MENU_LABELS.addToPlaylist);

    // Pre-fix this failed loud at the menu level (prompt-create was the ONLY
    // path). Now the picker opens; only its NEW tab is blocked (pinned in
    // PlaylistPickerModal.test.ts) because adds to EXISTING playlists need no
    // library_id server-side.
    expect(create).not.toHaveBeenCalled();
    expect(playlists).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain('Add to playlist');
    w.unmount();
  });

  it('Download → ApiClient.getDownloadUrl(itemId), opens the URL + success toast', async () => {
    const dl = vi.spyOn(ApiClient.prototype, 'getDownloadUrl').mockResolvedValue({ url: 'https://dl/dune.mp4' });
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });
    const success = vi.spyOn(useToastStore(), 'success');

    await selectMenuItem(w, MENU_LABELS.download);

    expect(dl).toHaveBeenCalledTimes(1);
    expect(dl).toHaveBeenCalledWith('m1');
    expect(openSpy).toHaveBeenCalledWith('https://dl/dune.mp4', '_blank', 'noopener');
    expect(success).toHaveBeenCalledWith('Download started.');
    openSpy.mockRestore();
    w.unmount();
  });

  // CU-092 (ui__enduser #4): the old pair of these cases pinned the LIE — a
  // "Shuffle play started." success toast while nothing played. The endpoint is
  // a pure picker ({shuffled_ids, mode}, no session), so the honest law is:
  // navigate to the player at the first shuffled id when the host mounted the
  // route; with no route, only ever claim the order is queued.
  it('Shuffle → shufflePlay(itemId) then opens the player at the first shuffled id (CU-092)', async () => {
    const shuffle = vi
      .spyOn(ApiClient.prototype, 'shufflePlay')
      .mockResolvedValue({ shuffled_ids: ['e7', 'e3'], mode: 'shuffle' });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/app/player/:id', name: 'player', component: { template: '<div/>' } }],
    });
    const push = vi.spyOn(router, 'push');
    const w = mount(MediaCard, {
      props: { item: media() },
      attachTo: document.body,
      global: { plugins: [router] },
    });
    const success = vi.spyOn(useToastStore(), 'success');

    await selectMenuItem(w, MENU_LABELS.shuffle);

    expect(shuffle).toHaveBeenCalledTimes(1);
    expect(shuffle).toHaveBeenCalledWith('m1');
    expect(push).toHaveBeenCalledWith({ name: 'player', params: { id: 'e7' } });
    expect(success).not.toHaveBeenCalledWith('Shuffle play started.');
    w.unmount();
  });

  it('Shuffle with no player route (standalone mount) → "Shuffle queued.", never "started" (CU-092)', async () => {
    const shuffle = vi
      .spyOn(ApiClient.prototype, 'shufflePlay')
      .mockResolvedValue({ shuffled_ids: ['e7'], mode: 'single' });
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });
    const success = vi.spyOn(useToastStore(), 'success');

    await selectMenuItem(w, MENU_LABELS.shuffle);

    expect(shuffle).toHaveBeenCalledWith('m1');
    expect(success).toHaveBeenCalledWith('Shuffle queued.');
    expect(success).not.toHaveBeenCalledWith('Shuffle play started.');
    w.unmount();
  });

  it('Shuffle returning no ids → "Nothing to shuffle yet." info, no success claim (CU-092)', async () => {
    vi.spyOn(ApiClient.prototype, 'shufflePlay').mockResolvedValue({ shuffled_ids: [], mode: 'shuffle' });
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });
    const info = vi.spyOn(useToastStore(), 'info');
    const success = vi.spyOn(useToastStore(), 'success');

    await selectMenuItem(w, MENU_LABELS.shuffle);

    expect(info).toHaveBeenCalledWith('Nothing to shuffle yet.');
    expect(success).not.toHaveBeenCalled();
    w.unmount();
  });

  it('Edit metadata (admin) → emits `edit-metadata` with the item (host-handled)', async () => {
    asAdmin();
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });

    await selectMenuItem(w, MENU_LABELS.editMetadata);

    expect(w.emitted('edit-metadata')).toBeTruthy();
    expect(w.emitted('edit-metadata')?.[0]).toEqual([media()]);
    w.unmount();
  });

  it('Match metadata (admin, S02) → the single collapsed entry emits exactly one `refresh` with the item', async () => {
    asAdmin();
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });
    const info = vi.spyOn(useToastStore(), 'info');

    // S02 collapsed the former "Refresh metadata"/"Identify from beginning" pair
    // into one "Match metadata" item; its switch case still emits `refresh` so the
    // host (MediaDetailPage) opens the MetadataMatchModal via the merged onMatch.
    await selectMenuItem(w, MENU_LABELS.matchMetadata);

    expect(w.emitted('refresh')).toBeTruthy();
    expect(w.emitted('refresh')).toHaveLength(1); // one entry → one emit, no duplicate dispatch
    expect(w.emitted('refresh')?.[0]).toEqual([media()]);
    // did NOT fall through to the default "isn't available yet" toast
    const calls = info.mock.calls.map((c) => String(c[0]));
    expect(calls.some((m) => m.includes("isn't available yet"))).toBe(false);
    w.unmount();
  });

  it('Explore item data (admin) → emits `explore-data` with the item, NOT a dead toast', async () => {
    asAdmin();
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });
    const info = vi.spyOn(useToastStore(), 'info');

    await selectMenuItem(w, MENU_LABELS.exploreData);

    // Real host emit fired…
    expect(w.emitted('explore-data')).toBeTruthy();
    expect(w.emitted('explore-data')?.[0]).toEqual([media()]);
    // …and the old default-case "isn't available yet" toast did NOT.
    const calls = info.mock.calls.map((c) => String(c[0]));
    expect(calls.some((m) => m.includes("isn't available yet"))).toBe(false);
    w.unmount();
  });

  describe('View missing episodes → ApiClient.getMissingEpisodes + correct count (envelope contract)', () => {
    it('reports the real count from missing_episodes.length (plural)', async () => {
      const getMissing = vi.spyOn(ApiClient.prototype, 'getMissingEpisodes').mockResolvedValue({
        total_expected: 10,
        total_existing: 8,
        missing_episodes: [{ episode_number: 3 }, { episode_number: 7 }],
      });
      const w = mount(MediaCard, {
        props: { item: media({ id: 's1', type: 'series' }) },
        attachTo: document.body,
      });
      const warning = vi.spyOn(useToastStore(), 'warning');

      await selectMenuItem(w, MENU_LABELS.missingEpisodes);

      expect(getMissing).toHaveBeenCalledWith('s1');
      // Regression guard: the pre-fix code read `.length` off the ENVELOPE object
      // → `undefined` → "undefined episodes missing". Must be the real count.
      expect(warning).toHaveBeenCalledWith('2 episodes missing.');
      w.unmount();
    });

    it('reports singular when exactly one episode is missing', async () => {
      vi.spyOn(ApiClient.prototype, 'getMissingEpisodes').mockResolvedValue({
        total_expected: 10,
        total_existing: 9,
        missing_episodes: [{ episode_number: 4 }],
      });
      const w = mount(MediaCard, {
        props: { item: media({ id: 's1', type: 'series' }) },
        attachTo: document.body,
      });
      const warning = vi.spyOn(useToastStore(), 'warning');

      await selectMenuItem(w, MENU_LABELS.missingEpisodes);

      expect(warning).toHaveBeenCalledWith('1 episode missing.');
      w.unmount();
    });

    it('fires the zero-missing branch when missing_episodes is empty', async () => {
      vi.spyOn(ApiClient.prototype, 'getMissingEpisodes').mockResolvedValue({
        total_expected: 10,
        total_existing: 10,
        missing_episodes: [],
      });
      const w = mount(MediaCard, {
        props: { item: media({ id: 's1', type: 'series' }) },
        attachTo: document.body,
      });
      const toasts = useToastStore();
      const success = vi.spyOn(toasts, 'success');
      const warning = vi.spyOn(toasts, 'warning');

      await selectMenuItem(w, MENU_LABELS.missingEpisodes);

      // The zero branch must fire (it never did when `.length` was undefined).
      expect(success).toHaveBeenCalledWith('No missing episodes.');
      expect(warning).not.toHaveBeenCalled();
      w.unmount();
    });

    it('degraded envelope (only missing_episodes, no totals) still counts correctly', async () => {
      vi.spyOn(ApiClient.prototype, 'getMissingEpisodes').mockResolvedValue({ missing_episodes: [] });
      const w = mount(MediaCard, {
        props: { item: media({ id: 's1', type: 'series' }) },
        attachTo: document.body,
      });
      const success = vi.spyOn(useToastStore(), 'success');

      await selectMenuItem(w, MENU_LABELS.missingEpisodes);

      expect(success).toHaveBeenCalledWith('No missing episodes.');
      w.unmount();
    });
  });
});

/**
 * S20 — every icon-only poster action is wrapped in the shared <Tooltip>, reusing
 * the button's own `aria-label` as the tip `text` (a description, not a new name).
 * Without these, an accidental unwrap or a wrong tip string would fail NO test.
 * Deterministic: we assert the wrapping STRUCTURE + the `text` prop, never the
 * 300ms-delayed hover reveal (jsdom cannot do real hover).
 */
describe('MediaCard — action button tooltips (S20)', () => {
  it('wraps each icon-only action in a <Tooltip> whose text reuses the button aria-label', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(w);
    // The map also contains the ThumbRating Like/Dislike tips (a child component);
    // toMatchObject asserts MediaCard's own actions without over-constraining.
    expect(tooltipTextByLabel(w)).toMatchObject({
      Play: 'Play',
      'Add to my list': 'Add to my list',
      'Mark as watched': 'Mark as watched',
      'More info': 'More info',
      'More actions': 'More actions',
      'Match metadata': 'Match metadata',
    });
  });

  it('each wrapped action button is the direct child of the .phlix-tooltip-wrap span (no accidental unwrap)', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(w);
    for (const label of [
      'Play',
      'Add to my list',
      'Mark as watched',
      'More info',
      'More actions',
      'Match metadata',
    ]) {
      const btn = w.find(`[aria-label="${label}"]`);
      expect(btn.exists()).toBe(true);
      // The Tooltip's single-element slot root IS the button, so its parent is the
      // tooltip wrap. If the <Tooltip> were removed the parent would be the action
      // row / Menu instead — this fails the moment a button loses its tooltip.
      expect(btn.element.parentElement?.classList.contains('phlix-tooltip-wrap')).toBe(true);
    }
  });

  it('keeps the button aria-label (accessible NAME) AND adds the tooltip text (DESCRIPTION) — they coexist', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    const play = w.find('.media-card__iconbtn--play');
    // The button keeps its own accessible name…
    expect(play.attributes('aria-label')).toBe('Play');
    // …and is wrapped by a Tooltip supplying the same copy as a description (not a
    // replacement name) — matches the NetworkHealthIndicator/Gallery house pattern.
    expect(tooltipTextByLabel(w).Play).toBe('Play');
  });

  it('the Favorite tooltip text flips with isFavorited (both states)', async () => {
    const store = useUserItemDataStore();
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    // Not favorited.
    const off = tooltipTextByLabel(w);
    expect(off['Add to my list']).toBe('Add to my list');
    expect(off['Remove from my list']).toBeUndefined();
    // Favorited → the tip (and the aria-label it mirrors) flip together.
    store.entries.set('m1', { favorite: true, rating: null, like_level: 0, watched: false });
    await nextTick();
    const on = tooltipTextByLabel(w);
    expect(on['Remove from my list']).toBe('Remove from my list');
    expect(on['Add to my list']).toBeUndefined();
  });

  it('the Watched tooltip text flips with isWatched (both states)', async () => {
    const store = useUserItemDataStore();
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    // Not watched.
    const off = tooltipTextByLabel(w);
    expect(off['Mark as watched']).toBe('Mark as watched');
    expect(off['Mark as unwatched']).toBeUndefined();
    // Watched → tip flips.
    store.entries.set('m1', { favorite: false, rating: null, like_level: 0, watched: true });
    await nextTick();
    const on = tooltipTextByLabel(w);
    expect(on['Mark as unwatched']).toBe('Mark as unwatched');
    expect(on['Mark as watched']).toBeUndefined();
  });

  it('the admin Match tooltip renders ONLY when canMatch (no empty wrapper otherwise)', async () => {
    const off = mount(MediaCard, { props: { item: media() } });
    await reveal(off);
    expect(tooltipTextByLabel(off)['Match metadata']).toBeUndefined();
    // The v-if lives on the <Tooltip> itself, so no Match tooltip wrap exists at all.
    expect(off.find('[aria-label="Match metadata"]').exists()).toBe(false);

    const on = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(on);
    expect(tooltipTextByLabel(on)['Match metadata']).toBe('Match metadata');
    expect(
      on.find('[aria-label="Match metadata"]').element.parentElement?.classList.contains(
        'phlix-tooltip-wrap',
      ),
    ).toBe(true);
  });

  it('the ⋯ Menu trigger button is tooltip-wrapped INSIDE the Menu slot with text "More actions"', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    const trigger = w.find('[aria-label="More actions"]');
    expect(trigger.exists()).toBe(true);
    // Wrapped by a Tooltip even though it is nested in the Menu's #default slot.
    expect(trigger.element.parentElement?.classList.contains('phlix-tooltip-wrap')).toBe(true);
    expect(tooltipTextByLabel(w)['More actions']).toBe('More actions');
  });
});

/**
 * S20 acceptance criteria, the two halves the structural tests above do NOT reach:
 *
 *   AC1 "tooltips appear on hover/focus with the existing 300ms delay" — Tooltip
 *       itself is tested in exactly two places (`describe('Tooltip')` inside
 *       src/components/ui/Modal.test.ts), and both are blind to this criterion:
 *       one shows on FOCUS with an explicit `delay: 200` on a synthetic trigger,
 *       the other asserts a DISABLED tip never opens. So the 300ms default was
 *       asserted nowhere, no test connected a poster action button to a tip that
 *       actually opens, and the hover path was pinned by nothing at all —
 *       measured: deleting `@mouseenter="show"` from Tooltip.vue left all 239
 *       files / 4464 tests green before this change, and now fails exactly the
 *       two hover tests below.
 *   AC2 "the card action-row width math is unaffected" — the pixel result is NOT
 *       assertable in jsdom (getBoundingClientRect/offsetWidth report 0 for
 *       everything, and scoped CSS is never injected), so what is pinned is the
 *       two things the math depends on: the `max-width` declaration itself, and
 *       that the tooltip wrap became the flex ITEM (pinned `flex: 0 0 auto`)
 *       rather than adding a layout layer around one.
 */
describe('MediaCard — tooltip reveal, 300ms delay and row width math (S20 AC)', () => {
  const cardCss: string = (() => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'MediaCard.vue'), 'utf8');
    return [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  })();

  /** CSS with comments and every at-rule (@media/@supports/@keyframes) block removed. */
  function topLevelCss(raw: string): string {
    const s = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    let out = '';
    let i = 0;
    while (i < s.length) {
      if (s[i] === '@') {
        let j = i;
        while (j < s.length && s[j] !== '{' && s[j] !== ';') j++;
        if (s[j] === ';') {
          i = j + 1;
          continue;
        }
        let depth = 0;
        for (; j < s.length; j++) {
          if (s[j] === '{') depth++;
          else if (s[j] === '}') {
            depth--;
            if (depth === 0) {
              j++;
              break;
            }
          }
        }
        i = j;
        continue;
      }
      out += s[i++];
    }
    return out;
  }

  /** One declaration from the top-level rule whose selector matches exactly ('' if absent). */
  function cardDecl(selector: string, property: string): string {
    for (const m of topLevelCss(cardCss).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (m[1].trim().replace(/\s+/g, ' ') !== selector) continue;
      const body = m[2].replace(/\s+/g, ' ').trim();
      const d = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(body);
      return d ? d[1].trim() : '';
    }
    return '';
  }

  /** The <Tooltip> wrapping the action button with this aria-label. */
  function tipFor(w: ReturnType<typeof mount>, label: string) {
    return w.findAllComponents(Tooltip).find((t) => t.find(`[aria-label="${label}"]`).exists());
  }

  it('opens the Play tip on hover only AFTER the shared 300ms delay, and wires it as a description', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    // Fake timers only from here: the row reveal above is timer-free (a ref flip),
    // and Tooltip's open timer is the only thing being measured.
    vi.useFakeTimers();
    const tip = tipFor(w, 'Play');
    expect(tip, 'Play is tooltip-wrapped').toBeTruthy();
    expect(w.find('[role="tooltip"]').exists()).toBe(false);

    // mouseenter does not bubble, so it fires on the wrap itself — exactly where
    // Tooltip binds it.
    await tip!.trigger('mouseenter');
    vi.advanceTimersByTime(299);
    await nextTick();
    expect(w.find('[role="tooltip"]').exists(), 'no tip before the 300ms delay elapses').toBe(false);

    vi.advanceTimersByTime(1);
    await nextTick();
    const shown = w.find('[role="tooltip"]');
    expect(shown.exists(), 'tip is shown at 300ms').toBe(true);
    expect(shown.text()).toBe('Play');
    // Description, not a name: the button keeps its aria-label and gains describedby.
    const btn = w.find('[aria-label="Play"]');
    expect(btn.attributes('aria-describedby')).toBe(shown.attributes('id'));

    // …and it closes again on pointer-out, releasing the description.
    await tip!.trigger('mouseleave');
    await nextTick();
    expect(w.find('[role="tooltip"]').exists()).toBe(false);
    expect(w.find('[aria-label="Play"]').attributes('aria-describedby')).toBeUndefined();
  });

  it('opens a tip on keyboard focus of the action button too (focusin bubbles to the wrap)', async () => {
    const w = mount(MediaCard, { props: { item: media() } });
    await reveal(w);
    vi.useFakeTimers();
    // Focus the BUTTON (what a Tab press hits) — the wrap sees it because focusin bubbles.
    await w.find('[aria-label="More info"]').trigger('focusin');
    vi.advanceTimersByTime(299);
    await nextTick();
    expect(w.find('[role="tooltip"]').exists(), 'focus honours the same delay').toBe(false);
    vi.advanceTimersByTime(1);
    await nextTick();
    expect(w.find('[role="tooltip"]').text()).toBe('More info');
    // blur closes it (focusout also bubbles)
    await w.find('[aria-label="More info"]').trigger('focusout');
    await nextTick();
    expect(w.find('[role="tooltip"]').exists()).toBe(false);
  });

  it('never overrides the shared 300ms delay on any poster action', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(w);
    const tips = w.findAllComponents(Tooltip);
    // 6 MediaCard actions + the 2 ThumbRating thumbs.
    expect(tips).toHaveLength(8);
    for (const t of tips) {
      expect(t.props('delay'), `tip "${String(t.props('text'))}" keeps the 300ms default`).toBe(300);
      expect(t.props('disabled')).toBe(false);
    }
  });

  /**
   * The step offered `placement="bottom"` *conditionally* — "if clipping occurs near
   * the poster edge". It resolves to the DEFAULT top: the tip is
   * `position: absolute` inside the wrap (Tooltip does not teleport), the wrap sits
   * in an action row that the overlay anchors to the BOTTOM of a poster that clips
   * (`overflow: hidden`), so a bottom tip (`top: calc(100% + 8px)`) would open into
   * the clipped strip while a top tip (`bottom: calc(100% + 8px)`) opens upward into
   * visible poster. This pins both the choice and the two CSS facts behind it, so
   * flipping one without the other cannot pass silently.
   */
  it('keeps the default top placement — the poster clips at the BOTTOM, where the row sits', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(w);
    for (const t of w.findAllComponents(Tooltip)) {
      expect(t.props('placement'), `tip "${String(t.props('text'))}" opens upward`).toBe('top');
    }
    expect(cardDecl('.media-card__poster', 'overflow')).toBe('hidden');
    expect(cardDecl('.media-card__overlay', 'justify-content')).toBe('flex-end');
  });

  it('keeps the 4-across row math: each tooltip wrap IS the flex item, and the max-width survives', async () => {
    const w = mount(MediaCard, { props: { item: media(), canMatch: true } });
    await reveal(w);
    const row = w.find('.media-card__actions').element;
    // The row's direct children ARE the flex items. Play/Favorite/Watched/Info/Match
    // are tooltip wraps; the thumbs widget and the ⋯ Menu keep their own roots (the
    // Menu's tooltip is nested INSIDE it, so the outer flex item is unchanged).
    for (const el of Array.from(row.children)) {
      expect(
        ['phlix-tooltip-wrap', 'thumb-rating', 'phlix-menu'].some((c) => el.classList.contains(c)),
        `unexpected flex item <${el.tagName.toLowerCase()} class="${el.className}"> in the action row`,
      ).toBe(true);
    }
    expect(row.children.length, '7 flex items: Play, thumbs, Favorite, Watched, Info, ⋯, Match').toBe(7);

    // jsdom cannot measure this (offsetWidth/getBoundingClientRect are 0 for every
    // element and no scoped CSS is injected), so assert the declarations instead.
    expect(cardDecl('.media-card__actions', 'max-width')).toBe('calc(4 * 32px + 3 * var(--space-1))');
    expect(cardDecl('.media-card__actions :deep(.phlix-tooltip-wrap)', 'flex')).toBe('0 0 auto');
    // The wrap must not introduce box of its own around the 32px button.
    expect(cardDecl('.media-card__iconbtn', 'width')).toBe('32px');
  });
});

// M-UI-11 [review ui__seceng MIN-1 class] — the download URL is server wire
// data; window.open must never receive a script-y destination, and the
// success toast must not lie about a download that never started.
describe('MediaCard — hostile download url (M-UI-11)', () => {
  it('Download with a javascript: url opens no tab and errors instead of the success toast', async () => {
    vi.spyOn(ApiClient.prototype, 'getDownloadUrl').mockResolvedValue({ url: 'javascript:alert(document.cookie)' });
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    const w = mount(MediaCard, { props: { item: media() }, attachTo: document.body });
    const success = vi.spyOn(useToastStore(), 'success');
    const error = vi.spyOn(useToastStore(), 'error');

    // Inline ⋯-menu selection (the file's selectMenuItem helper is scoped to
    // the main describe; reveal() is module-level and must run first — the
    // card lazily mounts via IntersectionObserver).
    await reveal(w);
    await w.find('[aria-label="More actions"]').trigger('click');
    await nextTick();
    const items = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const target = items.find((el) => el.textContent?.trim() === MENU_LABELS.download);
    expect(target, `present: ${items.map((i) => i.textContent?.trim()).join(', ')}`).toBeTruthy();
    target!.click();
    await flushPromises();

    expect(openSpy).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith('Couldn’t start the download because the link is unsafe.');
    openSpy.mockRestore();
    w.unmount();
    document.body.innerHTML = '';
  });
});

describe('MediaCard — coarsePointer follows the (hover: none) change event (UI-S28)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reveals the action row when the media query flips to hover:none, and hides it again on flip back', async () => {
    let listener: ((e: { matches: boolean }) => void) | null = null;
    const mq = {
      matches: false,
      addEventListener: vi.fn((_t: string, fn: (e: { matches: boolean }) => void) => {
        listener = fn;
      }),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal('matchMedia', vi.fn(() => mq));
    const w = mount(MediaCard, { props: { item: media() } });
    expect(w.find('.media-card__actions').exists()).toBe(false);
    expect(listener).not.toBeNull();

    listener!({ matches: true });
    await nextTick();
    expect(w.find('.media-card__actions').exists()).toBe(true);

    listener!({ matches: false });
    await nextTick();
    expect(w.find('.media-card__actions').exists()).toBe(false);
    w.unmount();
    expect(mq.removeEventListener).toHaveBeenCalled();
  });
});

describe('MediaCard — NEW badge through the catalog (S-ui-design-23 / design-053)', () => {
  const recent = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

  function mountNew(messages: Record<string, unknown> | null = null) {
    return mount(MediaCard, {
      props: { item: media({ created_at: recent }) },
      global: { provide: { phlixConfig: messages ? { messages } : null } },
    });
  }

  it('badge renders the English catalog value byte-identically', () => {
    expect(mountNew().find('.media-card__badge--new').text()).toBe('New');
  });

  it('a consumer catalog renames the badge (renders through the catalog, not a literal)', () => {
    expect(mountNew({ media: { new: 'Neu' } }).find('.media-card__badge--new').text()).toBe('Neu');
  });
});

/**
 * S-ui-design-38 (phlix-ui-design-046 + phlix-ui-design-047) — MediaCard perf.
 *
 * design-046: the poster load settled with `filter: blur(12px) -> blur(0)`
 *   animated via the transition. Animating `filter` re-rasterises the blurred
 *   layer on EVERY frame of the transition on every visible card — pure GPU
 *   cost on the lowest-end estate webviews (tizen/roku-adjacent). The rule
 *   already crossfades (`opacity: 0 -> 1` over --dur-slow) and the LQIP
 *   `::before` gradient sits beneath, so the blur never adds a perceivable
 *   stage: the cure removes the filter mechanism entirely and the opacity
 *   crossfade remains.
 * design-047: `backdrop-filter: blur(8px)` sat on the BASE `.media-card__badge`
 *   rule, so it bound every badge variant — including the OPAQUE --new badge
 *   (solid --accent background), where blurring what lies behind a fully
 *   opaque fill can never change a pixel: wasted compositor work. Cure scopes
 *   the blur to the translucent glass variant only (--quality rests on
 *   --surface-glass-strong, an rgba fill, where the blur is load-bearing).
 *
 * Source-level pins are the ratified convicting shape: jsdom does not resolve
 * scoped SFC <style> (full probe note in FilterBar.test.ts, S-ui-design-21;
 * same-file precedent: the S20 cardCss extractor below). Rule bodies are
 * parsed from the comment-stripped <style> text; whole-file "contains"
 * shortcuts would be vacuous, so every assertion binds a SPECIFIC selector.
 */
describe('MediaCard — opacity poster crossfade, no animating filter (S-ui-design-38 / design-046)', () => {
  const cardCss: string = (() => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'MediaCard.vue'), 'utf8');
    const style = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    return style.replace(/\/\*[\s\S]*?\*\//g, '');
  })();

  /** Base `.media-card__img { … }` resting rule body (the `.is-loaded` and
   *  compound twins cannot match: `img` must be followed by whitespace+`{`). */
  const imgRule = /(?<![\w.-])\.media-card__img\s*\{([^}]*)\}/.exec(cardCss);
  /** First (bare) `.media-card__img.is-loaded { … }` rule body — precedes the
   *  `.media-card:focus-within` / `:hover` compound twins in source order. */
  const loadedRule = /(?<![\w.-])\.media-card__img\.is-loaded\s*\{([^}]*)\}/.exec(cardCss);

  it('resting poster carries the opacity start state (the crossfade survives)', () => {
    expect(imgRule).not.toBeNull();
    expect(imgRule![1]).toMatch(/opacity:\s*0\s*;/);
  });

  it('poster transition names opacity — the crossfade is the settle mechanism', () => {
    expect(imgRule![1]).toMatch(/transition:[^;]*\bopacity\b/);
  });

  it('resting poster rule declares NO filter (blur-in mechanism removed)', () => {
    expect(imgRule![1]).not.toMatch(/(?<![-\w])filter\s*:/);
  });

  it('loaded rule settles to opacity: 1 and declares NO filter', () => {
    expect(loadedRule).not.toBeNull();
    expect(loadedRule![1]).toMatch(/opacity:\s*1\s*;/);
    expect(loadedRule![1]).not.toMatch(/(?<![-\w])filter\s*:/);
  });

  it('no filter: blur( declaration anywhere in the component (transition or keyframe)', () => {
    expect(cardCss).not.toMatch(/(?<![-\w])filter:\s*blur\(/);
  });
});

describe('MediaCard — backdrop-filter gated to the translucent badge variant (S-ui-design-38 / design-047)', () => {
  const cardCss: string = (() => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'MediaCard.vue'), 'utf8');
    const style = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    return style.replace(/\/\*[\s\S]*?\*\//g, '');
  })();

  /** The three badge rule bodies, bound by selector — base applies to ALL
   *  variants, --new is the opaque accent fill, --quality the translucent glass. */
  const baseRule = /(?<![\w.-])\.media-card__badge\s*\{([^}]*)\}/.exec(cardCss);
  const newRule = /(?<![\w.-])\.media-card__badge--new\s*\{([^}]*)\}/.exec(cardCss);
  const qualityRule = /(?<![\w.-])\.media-card__badge--quality\s*\{([^}]*)\}/.exec(cardCss);

  it('BASE badge rule carries no backdrop-filter (it would bind every variant)', () => {
    expect(baseRule).not.toBeNull();
    expect(baseRule![1]).not.toMatch(/backdrop-filter\s*:/);
  });

  it('opaque --new badge rule carries NO backdrop-filter (nothing shows through)', () => {
    expect(newRule).not.toBeNull();
    expect(newRule![1]).not.toMatch(/backdrop-filter\s*:/);
    expect(newRule![1]).toMatch(/background:\s*var\(--accent\)/);
  });

  it('translucent --quality glass badge carries the blur backdrop-filter (mechanism kept)', () => {
    expect(qualityRule).not.toBeNull();
    expect(qualityRule![1]).toMatch(/background:\s*var\(--surface-glass-strong/);
    expect(qualityRule![1]).toMatch(/backdrop-filter:\s*blur\(/);
  });

  it('exactly ONE backdrop-filter declaration ships in the component, inside the --quality rule', () => {
    const hits = cardCss.match(/[-\w]*backdrop-filter\s*:[^;]*/g) ?? [];
    expect(hits).toHaveLength(1);
    expect(qualityRule![1]).toContain(hits[0]);
  });
});

/**
 * phlix-ui__design::S-design-021 — the MediaCard TV pass
 * (findings ui-design-026, ui-design-047, ui-design-048, ui-design-050).
 *
 * Acceptance, bullet by bullet:
 *  1. hover:none devices show the overlay only on focus-visible;
 *  2. quick-action size derives from --tv-control-min;
 *  3. the resume bar stays visible under focus-visible;
 *  4. ONE module-level MQL instance (the construction counter below);
 *  5. fixed-surface blur/spinner obey the reduced-power carve-out — the blur
 *     half is token-side and pinned in src/tokens/blur-ladder.test.ts; the
 *     MediaCard slice pinned here is that the badge blur still rides the
 *     ladder rung (no hand-pinned literal to escape the carve-out).
 *
 * Source-level pins are the ratified convicting shape for scoped SFC CSS
 * (jsdom resolves none of it — probe note in FilterBar.test.ts, S-ui-design-21);
 * the behavioural half of bullets 1–3 is jsdom-inexpressible, exactly like the
 * CU-079 hover-gate law in src/__tests__/media-card-hover-guards.test.ts, which
 * reads this same sheet for the same reason. Bullet 4 is REAL behaviour: the
 * channel is plain JS and the counter is the finding's own wording.
 */
describe('MediaCard — S-design-021 TV pass (ui-design-026/047/048/050)', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const sfc = readFileSync(join(here, 'MediaCard.vue'), 'utf8');
  const cardCss: string = (() => {
    const style = [...sfc.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    return style.replace(/\/\*[\s\S]*?\*\//g, '');
  })();
  /** The body of the `@media (hover: none)` block (comment-stripped). */
  const hoverNoneBlock = /@media\s*\(\s*hover:\s*none\s*\)\s*\{([\s\S]*?\n\})/.exec(cardCss);
  /** tv.css with comments stripped — the token side of the derivation chain. */
  const tvCss = readFileSync(join(here, '../tokens/tv.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  /** One declaration from the rule in cardCss that carries this EXACT selector
   *  arm (selector lists are split on commas so a grouped rule answers for the
   *  arm it names, exactly as the cascade does). */
  function decl(selector: string, property: string): string {
    for (const m of cardCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const arms = m[1].split(',').map((a) => a.trim().replace(/\s+/g, ' '));
      if (!arms.includes(selector)) continue;
      const body = m[2].replace(/\s+/g, ' ').trim();
      const d = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`).exec(body);
      return d ? d[1].trim() : '';
    }
    return '';
  }

  // ---- bullet 1: focus-reveal, not permanent reveal ------------------------
  it('the (hover: none) block no longer pins the overlay open on every card', () => {
    expect(hoverNoneBlock, '(hover: none) block still ships').not.toBeNull();
    // The convicted shape: a bare `.media-card__overlay { opacity: 1 }` — the
    // rule that made every card on a TV browser wear the revealed overlay.
    expect(hoverNoneBlock![1]).not.toMatch(
      /(^|\n)\s*\.media-card__overlay\s*\{[^}]*opacity:\s*1/,
    );
    expect(hoverNoneBlock![1]).not.toMatch(
      /(^|\n)\s*\.media-card__actions\s*\{[^}]*pointer-events:\s*auto\s*;?\s*\}/,
    );
  });

  it('the (hover: none) reveal hangs on :focus-visible off the card link', () => {
    // The link is the card's only focusable entry point and a SIBLING that
    // precedes the overlay, so the reveal arm is `link:focus-visible ~ overlay`
    // — combinator choice is the legacy-TV-WebKit law (no :has(), no :is();
    // same reasoning tv.css states for its comma-free ring list).
    expect(hoverNoneBlock![1]).toMatch(
      /\.media-card__link:focus-visible\s*~\s*\.media-card__overlay\s*\{[^}]*opacity:\s*1/,
    );
    expect(hoverNoneBlock![1]).toMatch(
      /\.media-card__link:focus-visible\s*~\s*\.media-card__overlay\s+\.media-card__actions\s*\{[^}]*pointer-events:\s*auto/,
    );
  });

  // ---- bullet 3: the resume bar survives the focus reveal -------------------
  it('keeps the resume bar visible under focus (ui-design-048)', () => {
    expect(decl('.media-card:focus-within .media-card__progress', 'opacity')).toBe('1');
    // The bar must clear the revealed overlay (z-index 4), not just survive it.
    expect(Number(decl('.media-card:focus-within .media-card__progress', 'z-index'))).toBeGreaterThan(4);
  });

  it('still hides the bar on a genuine pointer hover (the hover arm keeps its cure)', () => {
    const hoverArm = /@media\s*\(\s*hover:\s*hover\s*\)\s*\{[\s\S]*?\.media-card:hover\s+\.media-card__progress\s*\{([^}]*)\}/.exec(
      cardCss,
    );
    expect(hoverArm, 'the (hover: hover) progress-hide arm stays').not.toBeNull();
    expect(hoverArm![1]).toMatch(/opacity:\s*0/);
  });

  // ---- bullet 2: quick actions derive from the TV control floor -------------
  it('files --tv-control-min in the token layer, derived from the TV tier', () => {
    // IndexRail.vue:117 has chained on this name since S-design-034 with the
    // test file naming S-design-021 as its owner. A DERIVATION (not a second
    // 52px literal) keeps IndexRail's resolved pixels identical — filing the
    // token must not resize the rail pills.
    const m = /\[data-tv\]\s*\{[^}]*--tv-control-min:\s*([^;]+);/.exec(tvCss);
    expect(m, 'tv.css [data-tv] must declare --tv-control-min').not.toBeNull();
    expect(m![1].replace(/\s+/g, ' ').trim()).toBe('var(--control-h, 3.25rem)');
    // Zero-leak: declared under [data-tv] ONLY, never in the :root layer.
    expect(tvCss).not.toMatch(/:root\s*\{[^}]*--tv-control-min/);
  });

  it('sizes the TV action row from --tv-control-min, not the raw 32px', () => {
    const chain = 'var(--tv-control-min, var(--control-h, 3.25rem))';
    for (const selector of [
      '[data-tv] .media-card__iconbtn',
      '[data-tv] .media-card__actions :deep(.thumb-rating__btn)',
    ]) {
      for (const prop of ['width', 'height'] as const) {
        expect(decl(selector, prop), `${selector} ${prop}`).toBe(chain);
      }
    }
    // The 4-across cap re-derives off the SAME token — the row grows with its
    // buttons instead of clipping them.
    expect(decl('[data-tv] .media-card__actions', 'max-width')).toBe(
      'calc(4 * var(--tv-control-min, var(--control-h, 3.25rem)) + 3 * var(--space-1))',
    );
  });

  it('leaves pointer hosts byte-identical: the 32px base rules stand untouched', () => {
    // The zero-leak counter-pin: everything above is [data-tv]-scoped, so the
    // base declarations the pre-existing pins assert are still the pixels a
    // phone/desktop card paints.
    expect(decl('.media-card__iconbtn', 'width')).toBe('32px');
    expect(decl('.media-card__iconbtn', 'height')).toBe('32px');
    expect(decl('.media-card__actions', 'max-width')).toBe('calc(4 * 32px + 3 * var(--space-1))');
  });

  // ---- bullet 5 (card slice): the badge blur stays on the ladder -----------
  it('the quality-badge blur rides --blur-sm so the carve-out reaches it', () => {
    expect(decl('.media-card__badge--quality', 'backdrop-filter')).toMatch(
      /^blur\(var\(--blur-sm, 8px\)\)$/,
    );
  });

  // ---- bullet 4: ONE shared MQL for the whole card population --------------
  describe('shared (hover: none) channel (ui-design-050)', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('constructs exactly one MediaQueryList + one change listener for three cards, and disarms on the last unmount', async () => {
      let constructions = 0;
      let adds = 0;
      let removes = 0;
      let listener: ((e: { matches: boolean }) => void) | null = null;
      const mq = {
        matches: false,
        media: '(hover: none)',
        addEventListener: vi.fn((_t: string, fn: (e: { matches: boolean }) => void) => {
          listener = fn;
          adds++;
        }),
        removeEventListener: vi.fn(() => {
          removes++;
        }),
      };
      // Only the (hover: none) arm is instrumented — a card's children read
      // other queries (prefers-reduced-motion) and must keep working, so the
      // rest falls through to jsdom's real matcher. The counter below is the
      // finding's own metric: constructions OF THIS QUERY, not of matchMedia.
      const jsdomMql = window.matchMedia.bind(window);
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => {
          if (query !== '(hover: none)') return jsdomMql(query);
          constructions++;
          return mq;
        }),
      );

      const cards = [mount(MediaCard, { props: { item: media({ id: 'a' }) } }),
                     mount(MediaCard, { props: { item: media({ id: 'b' }) } }),
                     mount(MediaCard, { props: { item: media({ id: 'c' }) } })];
      await nextTick();

      // The finding's count: three cards, ONE MQL, ONE listener.
      expect(constructions, 'per-instance matchMedia is the leak ui-design-050 convicts').toBe(1);
      expect(adds, 'the change listener is armed once per live subscriber set').toBe(1);
      for (const w of cards) expect(w.find('.media-card__actions').exists()).toBe(false);

      // One device flip must reach EVERY card — the shared object is a channel,
      // not just a cache (UI-S28's hybrid-device law, preserved).
      listener!({ matches: true });
      await nextTick();
      for (const w of cards) expect(w.find('.media-card__actions').exists()).toBe(true);

      listener!({ matches: false });
      await nextTick();
      for (const w of cards) expect(w.find('.media-card__actions').exists()).toBe(false);

      // The listener follows the subscriber set down to zero: a page that
      // scrolled every card away stops paying for a signal nobody reads.
      cards[0].unmount();
      expect(removes, 'one card leaving must NOT disarm the others').toBe(0);
      cards[1].unmount();
      cards[2].unmount();
      expect(removes, 'the last unmount disarms the shared listener').toBe(1);
    });
  });
});
