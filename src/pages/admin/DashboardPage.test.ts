/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import DashboardPage from './DashboardPage.vue';
import Select from '../../components/ui/Select.vue';
import Button from '../../components/ui/Button.vue';
import { useToastStore } from '../../stores/useToastStore';
import type { ApiClient } from '../../api/client';

const nowPlaying = {
  session_id: 'sess-1',
  user_id: 'u1',
  user_name: 'Alice',
  media_item_id: 'm1',
  media_title: 'Movie One',
  media_type: 'movie',
  progress_percent: 45,
  started_at: '2026-05-28T10:00:00Z',
};
const topUser = {
  user_id: 'u1',
  user_name: 'Alice',
  total_watch_time_seconds: 3661,
  play_count: 12,
  last_seen: '',
};
const topMedia = {
  media_item_id: 'm1',
  media_title: 'Movie One',
  media_type: 'series',
  play_count: 42,
  total_duration_seconds: 7200,
  last_played_at: '',
};
const storageSummary = {
  media_type: 'movie',
  item_count: 150,
  total_bytes: 1_000_000_000_000,
  transcode_cache_bytes: 5_000_000_000,
};
const activityEvent = {
  id: 'evt-1',
  event_type: 'playback',
  user_id: 'u1',
  user_name: 'Alice',
  media_item_id: 'm1',
  media_title: 'Movie One',
  created_at: new Date().toISOString(),
  details: 'Started playback',
};

interface Overrides {
  nowPlaying?: unknown[];
  topUsers?: unknown[];
  topMedia?: unknown[];
  storage?: unknown[];
  activity?: unknown[];
}

function makeClient(over: Overrides = {}) {
  const get = vi.fn(async (endpoint: string, params?: Record<string, string>) => {
    if (endpoint === '/api/v1/admin/dashboard/now-playing') {
      return { success: true, data: over.nowPlaying ?? [nowPlaying] };
    }
    if (endpoint === '/api/v1/admin/dashboard/top-users') {
      return { success: true, data: over.topUsers ?? [topUser] };
    }
    if (endpoint === '/api/v1/admin/dashboard/top-media') {
      return { success: true, data: over.topMedia ?? [topMedia] };
    }
    if (endpoint === '/api/v1/admin/dashboard/storage') {
      return { success: true, data: { items: over.storage ?? [storageSummary] } };
    }
    if (endpoint === '/api/v1/admin/dashboard/activity') {
      const limit = Number(params?.limit ?? '20');
      // Return a full page (20) so "load more" stays enabled.
      const events = over.activity ?? Array.from({ length: limit }, (_, i) => ({ ...activityEvent, id: `evt-${i}` }));
      return { success: true, data: events };
    }
    throw new Error(`unexpected ${endpoint}`);
  });
  return { client: { get } as unknown as ApiClient, get };
}

function mountPage(client: ApiClient) {
  return mount(DashboardPage, {
    props: { client },
    attachTo: document.body,
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Admin DashboardPage', () => {
  it('renders all five cards from the mocked data', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();

    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/now-playing');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/storage');

    const text = w.text();
    expect(text).toContain('Now playing');
    expect(text).toContain('Top users');
    expect(text).toContain('Top media');
    expect(text).toContain('Storage');
    expect(text).toContain('Recent activity');

    // Now Playing renders a progress bar + the session user.
    expect(w.find('[role="progressbar"]').exists()).toBe(true);
    expect(text).toContain('Alice');
    // Top users watch time formatted "1h 1m" (3661s).
    expect(text).toContain('1h 1m');
    // Storage formats bytes + item count.
    expect(text).toContain('150 items');
    w.unmount();
  });

  it('links each top-media row title to the media detail page', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const links = w.findAllComponents(RouterLinkStub);
    const mediaLink = links.find((l) => l.props('to') === `/app/media/${topMedia.media_item_id}`);
    expect(mediaLink).toBeTruthy();
    expect(mediaLink!.text()).toContain('Movie One');
    w.unmount();
  });

  it('requests top-users + top-media with the default 30-day range', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/top-users', { limit: '10', days: '30' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/top-media', { limit: '10', days: '30' });
    w.unmount();
  });

  it('refetches top users + media when the date range changes', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    w.findComponent(Select).vm.$emit('update:modelValue', 7);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/top-users', { limit: '10', days: '7' });
    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/top-media', { limit: '10', days: '7' });
    w.unmount();
  });

  it('shows empty states when sections return no data', async () => {
    const { client } = makeClient({
      nowPlaying: [],
      topUsers: [],
      topMedia: [],
      storage: [],
      activity: [],
    });
    const w = mountPage(client);
    await flushPromises();
    const text = w.text();
    expect(text).toContain('No active sessions');
    expect(text).toContain('No user data yet');
    expect(text).toContain('No media data yet');
    expect(text).toContain('No storage data');
    expect(text).toContain('No recent activity');
    w.unmount();
  });

  it('loads more activity when the button is clicked', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const activityCalls = () =>
      get.mock.calls.filter((c) => c[0] === '/api/v1/admin/dashboard/activity').length;
    const before = activityCalls();
    const loadMore = w.findAllComponents(Button).find((b) => b.text().includes('Load more'));
    expect(loadMore).toBeTruthy();
    await loadMore!.trigger('click');
    await flushPromises();
    expect(activityCalls()).toBeGreaterThan(before);
    // Second page requests a larger limit (existing length + page size).
    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/activity', { limit: '40' });
    w.unmount();
  });

  it('auto-refreshes now playing on a 30s interval and stops on unmount', async () => {
    vi.useFakeTimers();
    const { client, get } = makeClient();
    const w = mountPage(client);
    await vi.advanceTimersByTimeAsync(0);
    const npCalls = () =>
      get.mock.calls.filter((c) => c[0] === '/api/v1/admin/dashboard/now-playing').length;
    const before = npCalls();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(npCalls()).toBeGreaterThan(before);
    const afterOne = npCalls();
    w.unmount();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(npCalls()).toBe(afterOne);
  });

  it('shows an in-body error state per section (+ toasts) when sections fail to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('boom'));
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    const text = w.text();
    // Each section renders its own in-body error (with the error message) instead
    // of falling through to the misleading empty state.
    expect(text).toContain("Couldn’t load now playing");
    expect(text).toContain("Couldn’t load top users");
    expect(text).toContain("Couldn’t load top media");
    expect(text).toContain("Couldn’t load storage");
    expect(text).toContain("Couldn’t load activity");
    expect(text).toContain('boom');
    expect(text).not.toContain('No active sessions');
    expect(text).not.toContain('No recent activity');
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(true);
    w.unmount();
  });

  it('raises a separate toast (and in-body error) for every failing section', async () => {
    // Reject with a non-Error so errMessage falls back to each section's copy
    // (an Error would surface its own message instead).
    const get = vi.fn().mockRejectedValue('boom');
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    const messages = toasts.toasts.map((t) => t.message);
    expect(messages).toContain('Failed to load now playing.');
    expect(messages).toContain('Failed to load top users.');
    expect(messages).toContain('Failed to load top media.');
    expect(messages).toContain('Failed to load storage.');
    expect(messages).toContain('Failed to load activity.');
    w.unmount();
  });

  it('retries a failed section from its in-body error state', async () => {
    let npCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/dashboard/now-playing') {
        npCalls += 1;
        if (npCalls === 1) throw new Error('np boom');
        return { success: true, data: [nowPlaying] };
      }
      if (endpoint === '/api/v1/admin/dashboard/storage') return { success: true, data: { items: [storageSummary] } };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      if (endpoint === '/api/v1/admin/dashboard/activity') return { success: true, data: [activityEvent] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    // Only Now Playing failed → one Retry button on the page.
    expect(w.text()).toContain("Couldn’t load now playing");
    const retry = w.findAllComponents(Button).find((b) => b.text().trim() === 'Retry');
    expect(retry).toBeTruthy();
    await retry!.trigger('click');
    await flushPromises();
    expect(w.text()).not.toContain("Couldn’t load now playing");
    expect(w.find('[role="progressbar"]').exists()).toBe(true);
    w.unmount();
  });

  it('keeps the loaded activity list (toast only, no in-body error) when load-more fails', async () => {
    let actCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/dashboard/activity') {
        actCalls += 1;
        if (actCalls === 1) {
          return { success: true, data: Array.from({ length: 20 }, (_, i) => ({ ...activityEvent, id: `a-${i}` })) };
        }
        throw new Error('more boom'); // the append (load-more) fails
      }
      if (endpoint === '/api/v1/admin/dashboard/now-playing') return { success: true, data: [nowPlaying] };
      if (endpoint === '/api/v1/admin/dashboard/storage') return { success: true, data: { items: [storageSummary] } };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    const loadMore = w.findAllComponents(Button).find((b) => b.text().includes('Load more'));
    await loadMore!.trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'more boom')).toBe(true);
    // The already-loaded list is preserved; no in-body error wipes the activity card.
    expect(w.find('[aria-labelledby="act-heading"]').text()).not.toContain("Couldn’t load activity");
    expect(w.find('.admin-dash__activity-list').exists()).toBe(true);
    w.unmount();
  });

  it('hides the load-more button when a short activity page returns', async () => {
    // A page shorter than ACTIVITY_PAGE_SIZE (20) ⇒ activityHasMore = false.
    const { client } = makeClient({
      activity: Array.from({ length: 5 }, (_, i) => ({ ...activityEvent, id: `evt-${i}` })),
    });
    const w = mountPage(client);
    await flushPromises();
    const loadMore = w.findAllComponents(Button).find((b) => b.text().includes('Load more'));
    expect(loadMore).toBeUndefined();
    w.unmount();
  });

  it('disables further loading once load-more returns a short page', async () => {
    // First page is full (20) so the button shows; the appended page is short,
    // which flips activityHasMore false and removes the button.
    let call = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/dashboard/activity') {
        call += 1;
        const len = call === 1 ? 20 : 3;
        return {
          success: true,
          data: Array.from({ length: len }, (_, i) => ({ ...activityEvent, id: `a${call}-${i}` })),
        };
      }
      if (endpoint === '/api/v1/admin/dashboard/storage') {
        return { success: true, data: { items: [storageSummary] } };
      }
      if (endpoint === '/api/v1/admin/dashboard/now-playing') return { success: true, data: [nowPlaying] };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    const loadMore = w.findAllComponents(Button).find((b) => b.text().includes('Load more'));
    expect(loadMore).toBeTruthy();
    await loadMore!.trigger('click');
    await flushPromises();
    // After appending a short page the button is gone.
    expect(w.findAllComponents(Button).find((b) => b.text().includes('Load more'))).toBeUndefined();
    w.unmount();
  });

  it('swallows errors during the 30s auto-refresh without toasting', async () => {
    vi.useFakeTimers();
    let npCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/dashboard/now-playing') {
        npCalls += 1;
        // Initial mount load succeeds; the interval refresh rejects.
        if (npCalls > 1) throw new Error('refresh boom');
        return { success: true, data: [nowPlaying] };
      }
      if (endpoint === '/api/v1/admin/dashboard/storage') return { success: true, data: { items: [storageSummary] } };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      if (endpoint === '/api/v1/admin/dashboard/activity') return { success: true, data: [activityEvent] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(30_000);
    // The rejected refresh is swallowed: no "now playing" error toast.
    expect(toasts.toasts.some((t) => t.message === 'Failed to load now playing.')).toBe(false);
    w.unmount();
  });

  it('maps media_type values to distinct badge tones', async () => {
    const { client } = makeClient({
      topMedia: [
        { ...topMedia, media_item_id: 'm-movie', media_type: 'movie' },
        { ...topMedia, media_item_id: 'm-series', media_type: 'series' },
        { ...topMedia, media_item_id: 'm-photo', media_type: 'photo' },
        { ...topMedia, media_item_id: 'm-audio', media_type: 'audiobook' },
        { ...topMedia, media_item_id: 'm-other', media_type: 'podcast' },
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    const html = w.html();
    expect(html).toContain('phlix-badge--accent'); // movie
    expect(html).toContain('phlix-badge--success'); // series
    expect(html).toContain('phlix-badge--warning'); // photo
    expect(html).toContain('phlix-badge--info'); // audiobook
    expect(html).toContain('phlix-badge--neutral'); // unknown ⇒ neutral
    w.unmount();
  });

  it('maps event_type values to distinct badge tones', async () => {
    const { client } = makeClient({
      activity: [
        { ...activityEvent, id: 'e-pb', event_type: 'playback' },
        { ...activityEvent, id: 'e-lib', event_type: 'library' },
        { ...activityEvent, id: 'e-misc', event_type: 'something_else' },
      ],
      // Empty the other cards so their badges don't pollute the assertion.
      nowPlaying: [],
      topUsers: [],
      topMedia: [],
      storage: [],
    });
    const w = mountPage(client);
    await flushPromises();
    const activitySection = w.find('[aria-labelledby="act-heading"]');
    const html = activitySection.html();
    expect(html).toContain('phlix-badge--accent'); // playback
    expect(html).toContain('phlix-badge--success'); // library
    expect(html).toContain('phlix-badge--neutral'); // default
    w.unmount();
  });

  it('formats minute-only and zero watch times in the top-users table', async () => {
    const { client } = makeClient({
      topUsers: [
        { ...topUser, user_id: 'u-min', total_watch_time_seconds: 300 }, // 5m, no hours
        { ...topUser, user_id: 'u-zero', total_watch_time_seconds: 0 }, // dash glyph
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    const text = w.text();
    expect(text).toContain('5m');
    expect(text).toContain('—');
    w.unmount();
  });

  it('formats storage byte sizes across units including the zero and small cases', async () => {
    const { client } = makeClient({
      storage: [
        { media_type: 'movie', item_count: 1, total_bytes: 0, transcode_cache_bytes: 0 }, // 0 B
        { media_type: 'series', item_count: 2, total_bytes: 2048, transcode_cache_bytes: 0 }, // KB
        { media_type: 'photo', item_count: 3, total_bytes: 5 * 1024 * 1024, transcode_cache_bytes: 0 }, // MB
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    const text = w.text();
    expect(text).toContain('0 B');
    expect(text).toContain('2.0 KB');
    expect(text).toContain('5.0 MB');
    // All transcode caches are 0 ⇒ the cache note is omitted (v-if false branch).
    expect(text).not.toContain('Transcode cache:');
    w.unmount();
  });

  it('clamps oversized byte values to the TB unit', async () => {
    const { client } = makeClient({
      storage: [
        // Beyond PB; log clamps the unit index to the last entry (TB).
        { media_type: 'movie', item_count: 1, total_bytes: 1024 ** 6, transcode_cache_bytes: 0 },
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('TB');
    w.unmount();
  });

  it('shows the transcode-cache note when any cache bytes are present', async () => {
    const { client } = makeClient({
      storage: [
        { media_type: 'movie', item_count: 1, total_bytes: 1024, transcode_cache_bytes: 3 * 1024 * 1024 },
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.text()).toContain('Transcode cache:');
    w.unmount();
  });

  it('renders relative activity times across the second/minute/hour/day buckets', async () => {
    const now = Date.now();
    const iso = (msAgo: number) => new Date(now - msAgo).toISOString();
    const { client } = makeClient({
      activity: [
        { ...activityEvent, id: 'r-sec', created_at: iso(5_000) }, // "Xs ago"
        { ...activityEvent, id: 'r-min', created_at: iso(5 * 60_000) }, // "Xm ago"
        { ...activityEvent, id: 'r-hr', created_at: iso(3 * 3_600_000) }, // "Xh ago"
        { ...activityEvent, id: 'r-day', created_at: iso(2 * 86_400_000) }, // "Xd ago"
        { ...activityEvent, id: 'r-bad', created_at: 'not-a-date' }, // NaN ⇒ ''
      ],
    });
    const w = mountPage(client);
    await flushPromises();
    const text = w.text();
    expect(text).toMatch(/\ds ago/);
    expect(text).toMatch(/5m ago/);
    expect(text).toContain('3h ago');
    expect(text).toContain('2d ago');
    w.unmount();
  });

  // --- phlix-ui-admin-024 (S-ui-admin-22) — now-playing background-poll
  // failure-streak discipline. The 30s refresh timer used to swallow EVERY
  // error, so a permanently failing endpoint left the card showing stale data
  // forever with no surfacing. Cure: a failureStreak counter (the LogsPage.vue
  // idiom) — one transient blip stays silent (last-good card preserved), the
  // SECOND consecutive failure sets the existing nowPlayingError ref through
  // the card's in-body error path, and the next success resets the streak and
  // clears the error. The timer itself never toasts.

  it('surfaces the now-playing error only after the second consecutive refresh failure, and clears it on the next success', async () => {
    vi.useFakeTimers();
    let npCalls = 0;
    const bob = { ...nowPlaying, session_id: 'sess-2', user_name: 'Bob', media_title: 'Movie Two' };
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/dashboard/now-playing') {
        npCalls += 1;
        // Initial load (call 1) succeeds; ticks 2 and 3 reject; tick 4 recovers
        // with DIFFERENT data so the self-heal is observable.
        if (npCalls === 2 || npCalls === 3) throw new Error('refresh boom');
        return { success: true, data: npCalls >= 4 ? [bob] : [nowPlaying] };
      }
      if (endpoint === '/api/v1/admin/dashboard/storage') return { success: true, data: { items: [storageSummary] } };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      if (endpoint === '/api/v1/admin/dashboard/activity') return { success: true, data: [activityEvent] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    const toasts = useToastStore();
    await vi.advanceTimersByTimeAsync(0); // mount load — Alice's session renders
    const npCard = () => w.find('[aria-labelledby="np-heading"]').text();

    await vi.advanceTimersByTimeAsync(30_000); // refresh tick 1 FAILS (blip)
    // A single blip never blanks the live card: stale-but-real data stays.
    expect(npCard(), 'a single transient blip keeps the last-good card').toContain('Alice');
    expect(npCard()).not.toContain("Couldn’t load now playing");
    expect(w.find('[role="progressbar"]').exists(), 'stale data preserved through blip #1').toBe(true);

    await vi.advanceTimersByTimeAsync(30_000); // refresh tick 2 FAILS — streak reached
    // RED-AT-BASE tooth: with the cure, the second consecutive failure sets
    // nowPlayingError, so the card's existing in-body error path surfaces.
    expect(npCard(), 'two consecutive failures surface the in-body error state')
      .toContain("Couldn’t load now playing");
    expect(npCard(), 'the surfaced error carries the failure detail').toContain('refresh boom');

    await vi.advanceTimersByTimeAsync(30_000); // refresh tick 3 SUCCEEDS — self-heal
    expect(npCard(), 'a success clears the surfaced error').not.toContain("Couldn’t load now playing");
    expect(npCard()).toContain('Bob');
    expect(w.find('[role="progressbar"]').exists()).toBe(true);

    // The background timer NEVER toasts, at any streak length (anti-spam rule).
    expect(
      toasts.toasts.some((t) => t.message === 'refresh boom' || t.message === 'Failed to load now playing.'),
      'the refresh timer stays silent on the toast channel',
    ).toBe(false);
    w.unmount();
  });

  // EXPECTED-PASS-ON-BASE guard (loud label per lane law): every assertion
  // below also holds at base (base swallows ALL refresh errors, so it never
  // shows the error either) — this pin cannot be genuinely red-at-base. It is
  // the ANTI-OVER-CORRECTION companion of the set/clear test above: with the
  // cure in place it reddens if the error surfaced on the FIRST failure
  // (threshold-1 over-correction) or if a successful tick failed to RESET the
  // streak (the second isolated blip would then reach the threshold).
  it('keeps isolated single blips across separate streaks silent (streak resets on success)', async () => {
    vi.useFakeTimers();
    let npCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/dashboard/now-playing') {
        npCalls += 1;
        // Blips on calls 2 and 4 — each isolated by a successful tick between.
        if (npCalls === 2 || npCalls === 4) throw new Error('blip');
        return { success: true, data: [nowPlaying] };
      }
      if (endpoint === '/api/v1/admin/dashboard/storage') return { success: true, data: { items: [storageSummary] } };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      if (endpoint === '/api/v1/admin/dashboard/activity') return { success: true, data: [activityEvent] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await vi.advanceTimersByTimeAsync(0);
    const npCard = () => w.find('[aria-labelledby="np-heading"]').text();

    await vi.advanceTimersByTimeAsync(30_000); // blip #1 — streak 1, silent
    expect(npCard()).not.toContain("Couldn’t load now playing");
    await vi.advanceTimersByTimeAsync(30_000); // success — streak RESETS to 0
    expect(npCard()).not.toContain("Couldn’t load now playing");
    await vi.advanceTimersByTimeAsync(30_000); // blip #2 — NEW streak at 1, still silent
    expect(npCard(), 'a reset streak must not carry over — isolated blips never surface')
      .not.toContain("Couldn’t load now playing");
    await vi.advanceTimersByTimeAsync(30_000); // success again — card still live
    expect(npCard()).not.toContain("Couldn’t load now playing");
    expect(npCard()).toContain('Alice');
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// S-ui-admin-08 (phlix-ui-admin-003) — activity limit-only cursor.
//
// serverWindowClient() mirrors the REAL server window (top-min(limit,100)
// rows re-sent on every call; verified vs DashboardController /
// DashboardService 2026-11-29): appends must dedupe on id, hasMore must
// survive full multi-page windows, a short window must end pagination, and
// the requested window must stop at the server's 100-row clamp instead of
// growing forever (the old `length + 20` unbounded request).
// ---------------------------------------------------------------------------

describe('Admin DashboardPage — activity cursor (S-ui-admin-08)', () => {
  function serverWindowClient(masterSize = 250) {
    const get = vi.fn(async (endpoint: string, params?: Record<string, string>) => {
      if (endpoint === '/api/v1/admin/dashboard/activity') {
        const limit = Number(params?.limit ?? '20');
        const clamped = Math.max(1, Math.min(limit, 100)); // DashboardController::activity
        return {
          success: true,
          data: Array.from({ length: Math.min(clamped, masterSize) }, (_, i) => ({
            ...activityEvent,
            id: `evt-${i}`,
          })),
        };
      }
      if (endpoint === '/api/v1/admin/dashboard/now-playing') return { success: true, data: [nowPlaying] };
      if (endpoint === '/api/v1/admin/dashboard/storage') return { success: true, data: { items: [storageSummary] } };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      throw new Error(`unexpected ${endpoint}`);
    });
    return { client: { get } as unknown as ApiClient, get };
  }

  const activityItems = (w: ReturnType<typeof mountPage>) => w.find('.admin-dash__activity-list').findAll('li');
  const loadMoreButton = (w: ReturnType<typeof mountPage>) =>
    w.findAllComponents(Button).find((b) => b.text().includes('Load more'));
  const activityLimits = (get: ReturnType<typeof vi.fn>) =>
    get.mock.calls
      .filter((c) => c[0] === '/api/v1/admin/dashboard/activity')
      .map((c) => Number((c[1] as Record<string, string> | undefined)?.limit ?? '20'));

  it('appends only NOVEL ids when a re-fetched window repeats loaded rows', async () => {
    const { client, get } = serverWindowClient();
    const w = mountPage(client);
    await flushPromises();
    expect(activityItems(w)).toHaveLength(20);
    await loadMoreButton(w)!.trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/dashboard/activity', { limit: '40' });
    // Window 40 re-sends evt-0..19: only evt-20..39 may append (20 dupes dropped).
    expect(activityItems(w), 'duplicate ids must never re-append').toHaveLength(40);
    w.unmount();
  });

  it('ends pagination when the window returns zero novel rows', async () => {
    // Both calls return the SAME 20 rows (the source only holds 20 events).
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/dashboard/activity') {
        return {
          success: true,
          data: Array.from({ length: 20 }, (_, i) => ({ ...activityEvent, id: `evt-${i}` })),
        };
      }
      if (endpoint === '/api/v1/admin/dashboard/now-playing') return { success: true, data: [nowPlaying] };
      if (endpoint === '/api/v1/admin/dashboard/storage') return { success: true, data: { items: [storageSummary] } };
      if (endpoint === '/api/v1/admin/dashboard/top-users') return { success: true, data: [topUser] };
      if (endpoint === '/api/v1/admin/dashboard/top-media') return { success: true, data: [topMedia] };
      throw new Error(`unexpected ${endpoint}`);
    });
    const w = mountPage({ get } as unknown as ApiClient);
    await flushPromises();
    await loadMoreButton(w)!.trigger('click'); // window 40 ⇒ same 20 ids again
    await flushPromises();
    expect(activityItems(w), 'zero novel rows ⇒ list stays at 20').toHaveLength(20);
    expect(loadMoreButton(w), 'zero novel rows ⇒ cursor exhausted').toBeUndefined();
    w.unmount();
  });

  it('keeps Load more visible after a FULL second window (old page-2 equality flip died)', async () => {
    const { client, get } = serverWindowClient();
    const w = mountPage(client);
    await flushPromises();
    await loadMoreButton(w)!.trigger('click'); // window 40: 40 returned, 20 novel
    await flushPromises();
    expect(loadMoreButton(w), 'returned 40 of 40 with novel rows ⇒ more remains').toBeTruthy();
    await loadMoreButton(w)!.trigger('click'); // window 60
    await flushPromises();
    expect(activityLimits(get)).toEqual([20, 40, 60]);
    expect(activityItems(w)).toHaveLength(60);
    w.unmount();
  });

  it('ends pagination when a window returns fewer rows than requested', async () => {
    const { client } = serverWindowClient(44); // the server's source dries up at 44 events
    const w = mountPage(client);
    await flushPromises();
    await loadMoreButton(w)!.trigger('click'); // window 40 ⇒ 40 rows (button stays)
    await flushPromises();
    expect(loadMoreButton(w), 'full window below cap ⇒ more remains').toBeTruthy();
    await loadMoreButton(w)!.trigger('click'); // window 60 ⇒ only 44 exist ⇒ 4 novel
    await flushPromises();
    expect(activityItems(w)).toHaveLength(44);
    expect(loadMoreButton(w), 'returned 44 of requested 60 ⇒ exhausted').toBeUndefined();
    w.unmount();
  });

  it('caps the requested window at 100 and stops — never asks past the server clamp', async () => {
    const { client, get } = serverWindowClient(); // master 250: server clamps any ask >100
    const w = mountPage(client);
    await flushPromises();
    for (const next of [40, 60, 80, 100]) {
      const button = loadMoreButton(w);
      expect(button, `Load more visible entering window ${next}`).toBeTruthy();
      await button!.trigger('click');
      await flushPromises();
    }
    expect(activityLimits(get)).toEqual([20, 40, 60, 80, 100]);
    for (const limit of activityLimits(get)) expect(limit).toBeLessThanOrEqual(100);
    expect(activityLimits(get)).not.toContain(120);
    expect(activityItems(w)).toHaveLength(100);
    expect(loadMoreButton(w), 'window at the server cap ⇒ not pageable past it').toBeUndefined();
    w.unmount();
  });
});

// ---------------------------------------------------------------------------
// phlix-ui-admin-017 (S-ui-admin-12b) — sequencing adoption for the dashboard
// range reads. The date-range control fires top-users + top-media together;
// an old flip that resolves after a newer one must not overwrite the rows the
// operator is looking at, and its rejection must not toast or stamp the
// in-body error state under a view that has since reloaded cleanly.
// ---------------------------------------------------------------------------
describe('Admin DashboardPage — sequenced ranges (admin-017)', () => {
  const freshTopUser = { ...topUser, user_name: 'Fresh Fred' };
  const freshTopMedia = { ...topMedia, media_title: 'Fresh Flick' };
  const staleTopUser = { ...topUser, user_name: 'Late Larry' };
  const staleTopMedia = { ...topMedia, media_title: 'Late Movie Nine' };

  /**
   * Client whose FIRST flip to the 7-day window on both range endpoints is
   * held (captured), every other call resolves immediately, and the stale
   * pair can be landed/rejected explicitly after a newer flip completed.
   */
  function makeSequencedClient() {
    const held: Array<{ resolve: (v: unknown) => void; reject: (e: unknown) => void }> = [];
    let flipHeld = 0;
    const get = vi.fn((endpoint: string, params?: Record<string, string>) => {
      if (endpoint === '/api/v1/admin/dashboard/top-users' || endpoint === '/api/v1/admin/dashboard/top-media') {
        const isUsers = endpoint === '/api/v1/admin/dashboard/top-users';
        if (params?.days === '7' && flipHeld < 2) {
          flipHeld++;
          return new Promise((resolve, reject) => {
            held.push({ resolve, reject });
          });
        }
        return Promise.resolve({ success: true, data: isUsers ? [freshTopUser] : [freshTopMedia] });
      }
      if (endpoint === '/api/v1/admin/dashboard/now-playing') {
        return Promise.resolve({ success: true, data: [nowPlaying] });
      }
      if (endpoint === '/api/v1/admin/dashboard/storage') {
        return Promise.resolve({ success: true, data: { items: [storageSummary] } });
      }
      if (endpoint === '/api/v1/admin/dashboard/activity') {
        return Promise.resolve({ success: true, data: [] });
      }
      throw new Error(`unexpected ${endpoint}`);
    });
    const landFlip = async () => {
      held[0]!.resolve({ success: true, data: [staleTopUser] });
      held[1]!.resolve({ success: true, data: [staleTopMedia] });
      await flushPromises();
    };
    const rejectFlip = async () => {
      held[0]!.reject(new Error('stale range boom'));
      held[1]!.reject(new Error('stale range boom'));
      await flushPromises();
    };
    return { client: { get } as unknown as ApiClient, landFlip, rejectFlip };
  }

  /** Flip 30→7 (held), back to 30 (fresh), then complete the superseded pair. */
  async function racedFlip(w: ReturnType<typeof mountPage>) {
    w.findComponent(Select).vm.$emit('update:modelValue', 7);
    await flushPromises();
    w.findComponent(Select).vm.$emit('update:modelValue', 30);
    await flushPromises();
  }

  it('a superseded range response cannot replace the newest range rows (admin-017)', async () => {
    const { client, landFlip } = makeSequencedClient();
    const w = mountPage(client);
    await flushPromises();
    await racedFlip(w);
    expect(w.text()).toContain('Fresh Fred');
    expect(w.text()).toContain('Fresh Flick');
    await landFlip();
    expect(w.text()).toContain('Fresh Fred');
    expect(w.text()).toContain('Fresh Flick');
    expect(w.text()).not.toContain('Late Larry');
    expect(w.text()).not.toContain('Late Movie Nine');
    w.unmount();
  });

  it('a stale range rejection must not toast or error-state the newest view (admin-017)', async () => {
    const { client, rejectFlip } = makeSequencedClient();
    const w = mountPage(client);
    await flushPromises();
    await racedFlip(w);
    await rejectFlip();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('stale range boom'))).toBe(false);
    expect(w.text()).not.toContain('Couldn’t load top users');
    expect(w.text()).not.toContain('Couldn’t load top media');
    expect(w.text()).toContain('Fresh Fred');
    w.unmount();
  });
});
