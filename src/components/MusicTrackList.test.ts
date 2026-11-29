/**
 * S-ui-design-20 (phlix-ui-design-024) — MusicTrackList must USE the shared
 * Skeleton component for its loading placeholders instead of a hand-copied
 * skeleton. The copy re-implemented the paint-heavy background-position
 * shimmer and had already drifted from the component it duplicates.
 *
 * The loading arm is pinned at COMPONENT identity (`findAllComponents`, not a
 * raw-div class), per the step's mandate, and the pre-existing behaviour is
 * preserved under the cure: nothing of the real list renders while loading,
 * the empty state still shows, rows/format/emit behave when loaded.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import MusicTrackList from './MusicTrackList.vue';
import Skeleton from './ui/Skeleton.vue';
import { DEFAULT_MESSAGES } from '../i18n/messages';
import type { MusicTrack } from '../types/music';

const HERE = dirname(fileURLToPath(import.meta.url));
const mtlSource = readFileSync(join(HERE, 'MusicTrackList.vue'), 'utf8');

function track(over: Partial<MusicTrack> = {}): MusicTrack {
  return {
    id: 't1',
    title: 'Child in Time',
    durationSecs: 245,
    trackNumber: 1,
    streamUrl: null,
    ...over,
  };
}

describe('S-ui-design-20 — MusicTrackList reuses the Skeleton component', () => {
  it('source pins: Skeleton imported + rendered; hand-copied skeleton gone', () => {
    expect(mtlSource).toMatch(/import\s+Skeleton\s+from\s+'\.\/ui\/Skeleton\.vue'/);
    expect(mtlSource).toMatch(/<Skeleton\b/);
    expect(mtlSource).not.toMatch(/background-position/);
    expect(mtlSource).not.toMatch(/@keyframes/);
    expect(mtlSource).not.toMatch(/track-skel__/);
  });

  it('loading renders Skeleton components, not the old raw skeleton divs', () => {
    const w = mount(MusicTrackList, { props: { tracks: [], loading: true } });
    expect(w.findAllComponents(Skeleton).length).toBeGreaterThanOrEqual(4);
    expect(w.find('.track-skel__title').exists()).toBe(false);
    expect(w.find('.track-skel__num').exists()).toBe(false);
    expect(w.find('.track-list__loading').exists()).toBe(true);
  });

  it('loading leaves the real list body empty', () => {
    const w = mount(MusicTrackList, { props: { tracks: [], loading: true } });
    expect(w.findAll('.track-row')).toHaveLength(0);
  });
});

describe('MusicTrackList behaviour preserved', () => {
  it('empty state when not loading', () => {
    const w = mount(MusicTrackList, { props: { tracks: [], loading: false } });
    expect(w.find('.track-list__empty[role="status"]').exists()).toBe(true);
    expect(w.text()).toContain(DEFAULT_MESSAGES.music.noTracks);
    expect(w.findAllComponents(Skeleton)).toHaveLength(0);
  });

  it('renders track rows with formatted durations and the playing highlight', () => {
    const tracks = [track(), track({ id: 't2', title: 'Smoke on the Water', durationSecs: 60, trackNumber: null })];
    const w = mount(MusicTrackList, { props: { tracks, playingTrackId: 't2', loading: false } });
    const rows = w.findAll('.track-row');
    expect(rows).toHaveLength(2);
    expect(rows[0].text()).toContain('Child in Time');
    expect(rows[0].text()).toContain('4:05');
    expect(rows[1].text()).toContain('1:00');
    expect(rows[1].classes()).toContain('is-playing');
    expect(w.findAllComponents(Skeleton)).toHaveLength(0);
  });

  it('play buttons emit the track; aria-label follows the playing state', async () => {
    const tracks = [track(), track({ id: 't2', title: 'Lazy' })];
    const w = mount(MusicTrackList, { props: { tracks, playingTrackId: 't1', loading: false } });
    const buttons = w.findAll('.track-row__play');
    expect(buttons[0].attributes('aria-label')).toBe(DEFAULT_MESSAGES.music.pause);
    expect(buttons[1].attributes('aria-label')).toBe(DEFAULT_MESSAGES.music.play);
    await buttons[1].trigger('click');
    const played = w.emitted('play');
    expect(played).toHaveLength(1);
    expect((played![0][0] as MusicTrack).id).toBe('t2');
  });

  it('the track number shows only on non-playing rows with a number', () => {
    const tracks = [track(), track({ id: 't2', title: 'Lazy', trackNumber: 2 })];
    const w = mount(MusicTrackList, { props: { tracks, playingTrackId: 't1', loading: false } });
    const nums = w.findAll('.track-row__num');
    expect(nums[0].text().trim()).toBe('');
    expect(nums[1].text().trim()).toBe('2');
  });
});
