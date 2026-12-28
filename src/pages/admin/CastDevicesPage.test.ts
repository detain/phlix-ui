/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import CastDevicesPage from './CastDevicesPage.vue';
import Button from '../../components/ui/Button.vue';
import Slider from '../../components/ui/Slider.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { useToastStore } from '../../stores/useToastStore';
import type { ApiClient } from '../../api/client';

const castDevice = {
  device_id: 'cast-1',
  name: 'Living Room TV',
  host: '192.168.1.100',
  port: 8009,
  model: 'Chromecast Ultra',
  address: 'aa:bb',
};
const airplayDevice = {
  device_id: 'ap-1',
  name: 'Kitchen',
  host: '192.168.1.101',
  port: 7000,
  model: 'Apple TV',
  address: 'cc:dd',
};

interface Overrides {
  cast?: unknown[];
  airplay?: unknown[];
  castStatus?: Record<string, unknown>;
  airplayStatus?: Record<string, unknown>;
  post?: ReturnType<typeof vi.fn>;
}

function makeClient(over: Overrides = {}) {
  const post = over.post ?? vi.fn(async () => ({ success: true }));
  // Mock fidelity (S-ui-admin-27): with silent reconciliation after each
  // optimistic patch, a STATELESS status mock would contradict the device's
  // own actions (pause succeeds, then the reconcile re-read claims PLAYING).
  // The default cast status therefore tracks the last transport action posted
  // (play/seek -> PLAYING, pause -> PAUSED, stop -> IDLE); selection-time
  // state (no action yet) stays PLAYING, exactly as before. Tests that pin a
  // fixed transport truth (reconciliation arms) pass `castStatus` explicitly.
  const lastCastAction = (): string | null => {
    const calls = (post as ReturnType<typeof vi.fn>).mock.calls;
    for (let i = calls.length - 1; i >= 0; i--) {
      const m = /\/api\/v1\/cast\/devices\/[^/]+\/(play|pause|stop|seek)$/.exec(String(calls[i]?.[0]));
      if (m?.[1]) return m[1];
    }
    return null;
  };
  const get = vi.fn(async (endpoint: string) => {
    if (endpoint === '/api/v1/cast/devices') return { devices: over.cast ?? [castDevice] };
    if (endpoint === '/api/v1/airplay/devices') return { devices: over.airplay ?? [airplayDevice] };
    if (/\/api\/v1\/cast\/devices\/.+\/status$/.test(endpoint)) {
      if (over.castStatus) return over.castStatus;
      const action = lastCastAction();
      const state = action === 'pause' ? 'PAUSED' : action === 'stop' ? 'IDLE' : 'PLAYING';
      return {
        device_id: 'cast-1',
        state,
        media_status: { media_title: 'Movie', position_seconds: 30, duration_seconds: 120 },
      };
    }
    if (/\/api\/v1\/airplay\/devices\/.+\/status$/.test(endpoint)) {
      return over.airplayStatus ?? { device_id: 'ap-1', media_title: 'Song', state: 'PAUSED' };
    }
    throw new Error(`unexpected GET ${endpoint}`);
  });
  const client = { get, post } as unknown as ApiClient;
  return { client, get, post };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(CastDevicesPage, { props: { client }, attachTo: document.body });
}

function findBtn(w: VueWrapper, label: string) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === label)!;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('Admin CastDevicesPage', () => {
  it('loads both device lists on mount and shows the Chromecast tab first', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/cast/devices');
    expect(get).toHaveBeenCalledWith('/api/v1/airplay/devices');
    expect(w.text()).toContain('Chromecast devices');
    expect(w.text()).toContain('Living Room TV');
  });

  it('switches to the AirPlay tab and lists its devices', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const airplayTab = w.findAll('[role="tab"]')[1];
    await airplayTab.trigger('click');
    await flushPromises();
    expect(w.text()).toContain('AirPlay devices');
    expect(w.text()).toContain('Kitchen');
  });

  it('shows an EmptyState when no devices are discovered', async () => {
    const { client } = makeClient({ cast: [] });
    const w = mountPage(client);
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    expect(w.findComponent(EmptyState).props('title')).toContain('No Chromecast devices');
  });

  it('selects a Cast device and loads its transport state with a seek bar', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/cast/devices/cast-1/status');
    expect(w.text()).toContain('Playback controls');
    expect(w.text()).toContain('Movie');
    expect(w.findComponent(Slider).exists()).toBe(true);
    // Playing => Pause enabled, Play disabled
    expect(findBtn(w, 'Play').props('disabled')).toBe(true);
    expect(findBtn(w, 'Pause').props('disabled')).toBe(false);
  });

  it('pauses then plays a Cast device, posting to the right endpoints', async () => {
    const post = vi.fn(async () => ({ success: true }));
    const { client } = makeClient({ post });
    const w = mountPage(client);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Pause').trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/cast/devices/cast-1/pause');
    // now paused → Play enabled
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/cast/devices/cast-1/play');
  });

  it('stops a Cast device', async () => {
    const post = vi.fn(async () => ({ success: true }));
    const { client } = makeClient({ post });
    const w = mountPage(client);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Stop').trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/cast/devices/cast-1/stop');
  });

  it('seeks a Cast device via the Slider change event', async () => {
    const post = vi.fn(async () => ({ success: true }));
    const { client } = makeClient({ post });
    const w = mountPage(client);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    w.findComponent(Slider).vm.$emit('change', 60);
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/cast/devices/cast-1/seek', { position_ms: 60000 });
  });

  it('toasts when a transport action reports success:false', async () => {
    const post = vi.fn(async () => ({ success: false, message: 'nope' }));
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Stop').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'nope')).toBe(true);
  });

  it('toasts when a transport action throws', async () => {
    const post = vi.fn().mockRejectedValue(new Error('cast down'));
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Stop').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'cast down')).toBe(true);
  });

  it('selects an AirPlay device (paused, no seek bar) and resumes via /resume', async () => {
    const post = vi.fn(async () => ({ success: true }));
    const { client } = makeClient({ post });
    const w = mountPage(client);
    await flushPromises();
    await w.findAll('[role="tab"]')[1].trigger('click');
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    expect(w.findComponent(Slider).exists()).toBe(false);
    expect(w.text()).toContain('Song');
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/airplay/devices/ap-1/resume');
  });

  it('clears the selection and panel when switching tabs', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Playback controls');
    await w.findAll('[role="tab"]')[1].trigger('click');
    await flushPromises();
    expect(w.text()).not.toContain('Playback controls');
  });

  it('shows an in-body error state (+ toast) when the device list fails to load', async () => {
    const get = vi.fn().mockRejectedValue(new Error('disk gone'));
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toContain("Couldn’t load Chromecast devices");
    expect(w.text()).toContain('disk gone');
    expect(w.text()).not.toContain('No Chromecast devices');
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'disk gone')).toBe(true);
    w.unmount();
  });

  it('retries the Chromecast device list from the error state', async () => {
    let castCalls = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/cast/devices') {
        castCalls += 1;
        if (castCalls === 1) throw new Error('disk gone');
        return { devices: [castDevice] };
      }
      if (endpoint === '/api/v1/airplay/devices') return { devices: [] };
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.props('title')).toContain("Couldn’t load Chromecast devices");
    await empty.find('button').trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Living Room TV');
    expect(w.text()).not.toContain("Couldn’t load Chromecast devices");
    w.unmount();
  });

  it('shows a per-tab error state for the AirPlay tab independently of Chromecast', async () => {
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/cast/devices') return { devices: [castDevice] };
      if (endpoint === '/api/v1/airplay/devices') throw new Error('airplay gone');
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage({ get, post: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    // Chromecast loaded fine → no error on the active tab.
    expect(w.text()).toContain('Living Room TV');
    expect(w.text()).not.toContain("Couldn’t load");
    // Switch to AirPlay → its own error state shows.
    await w.findAll('[role="tab"]')[1].trigger('click');
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.props('title')).toContain("Couldn’t load AirPlay devices");
    expect(w.text()).toContain('airplay gone');
    w.unmount();
  });

  it('toasts when the transport status fails to load', async () => {
    const { client, get } = makeClient();
    get.mockImplementation(async (endpoint: string) => {
      if (endpoint === '/api/v1/cast/devices') return { devices: [castDevice] };
      if (endpoint === '/api/v1/airplay/devices') return { devices: [] };
      throw new Error('status boom');
    });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'status boom')).toBe(true);
  });

  it('renders durations >= 1h in H:MM:SS form (formatTime hour branch)', async () => {
    // duration 3661s -> "1:01:01"; position 3600s -> "1:00:00".
    const { client } = makeClient({
      castStatus: {
        device_id: 'cast-1',
        state: 'PLAYING',
        media_status: { media_title: 'Long Movie', position_seconds: 3600, duration_seconds: 3661 },
      },
    });
    const w = mountPage(client);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    const text = w.text();
    expect(text).toContain('1:00:00');
    expect(text).toContain('1:01:01');
  });

  it('does not refetch when clicking the already-active tab (handleTabChange early-return)', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const callsAfterMount = get.mock.calls.length;
    // The Chromecast tab is already active; clicking it must early-return.
    await w.findAll('[role="tab"]')[0].trigger('click');
    await flushPromises();
    expect(get.mock.calls.length).toBe(callsAfterMount);
    // Selecting then re-clicking the active tab must not clear the selection.
    await w.find('.device-card').trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Playback controls');
    await w.findAll('[role="tab"]')[0].trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Playback controls');
  });

  it('toasts when Play reports success:false', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/play')) return { success: false, message: 'play nope' };
      return { success: true };
    });
    const { client } = makeClient({
      post,
      castStatus: {
        device_id: 'cast-1',
        state: 'PAUSED',
        media_status: { media_title: 'Movie', position_seconds: 0, duration_seconds: 120 },
      },
    });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'play nope')).toBe(true);
  });

  it('toasts when Play throws (catch branch)', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/play')) throw new Error('play down');
      return { success: true };
    });
    const { client } = makeClient({
      post,
      castStatus: {
        device_id: 'cast-1',
        state: 'PAUSED',
        media_status: { media_title: 'Movie', position_seconds: 0, duration_seconds: 120 },
      },
    });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'play down')).toBe(true);
  });

  it('toasts the fallback message when Play rejects with a non-Error', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/play')) throw 'oops';
      return { success: true };
    });
    const { client } = makeClient({
      post,
      castStatus: {
        device_id: 'cast-1',
        state: 'PAUSED',
        media_status: { media_title: 'Movie', position_seconds: 0, duration_seconds: 120 },
      },
    });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'Play failed.')).toBe(true);
  });

  it('toasts when Pause reports success:false', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/pause')) return { success: false, message: 'pause nope' };
      return { success: true };
    });
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Pause').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'pause nope')).toBe(true);
  });

  it('toasts when Pause throws (catch branch)', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/pause')) throw new Error('pause down');
      return { success: true };
    });
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    await findBtn(w, 'Pause').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'pause down')).toBe(true);
  });

  it('toasts when Seek reports success:false', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/seek')) return { success: false, message: 'seek nope' };
      return { success: true };
    });
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    w.findComponent(Slider).vm.$emit('change', 60);
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'seek nope')).toBe(true);
  });

  it('toasts when Seek throws (catch branch)', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/seek')) throw new Error('seek down');
      return { success: true };
    });
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    w.findComponent(Slider).vm.$emit('change', 60);
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'seek down')).toBe(true);
  });

  it('uses the default "Seek failed." message when success:false carries no message', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/seek')) return { success: false };
      return { success: true };
    });
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    w.findComponent(Slider).vm.$emit('change', 90);
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'Seek failed.')).toBe(true);
  });

  it('pauses then stops an AirPlay device (airPlayPause / airPlayStop branches)', async () => {
    const post = vi.fn(async () => ({ success: true }));
    const { client } = makeClient({
      post,
      // AirPlay device reports PLAYING so Pause is enabled.
      airplayStatus: { device_id: 'ap-1', media_title: 'Song', state: 'PLAYING' },
    });
    const w = mountPage(client);
    await flushPromises();
    await w.findAll('[role="tab"]')[1].trigger('click');
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    // No seek bar on AirPlay.
    expect(w.findComponent(Slider).exists()).toBe(false);
    await findBtn(w, 'Pause').trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/airplay/devices/ap-1/pause');
    await findBtn(w, 'Stop').trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/airplay/devices/ap-1/stop');
  });

  it('toasts when an AirPlay action throws (airPlayPlay catch)', async () => {
    const post = vi.fn(async (endpoint: string) => {
      if (endpoint.endsWith('/resume')) throw new Error('airplay down');
      return { success: true };
    });
    const { client } = makeClient({ post });
    const w = mountPage(client);
    const toasts = useToastStore();
    await flushPromises();
    await w.findAll('[role="tab"]')[1].trigger('click');
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    // AirPlay status defaults to PAUSED → Play (resume) enabled.
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(toasts.toasts.some((t) => t.tone === 'error' && t.message === 'airplay down')).toBe(true);
  });

  it('reads apiBase from a string provide without breaking (string branch of computed)', async () => {
    // Cover the `typeof injectedApiBase === 'string'` branch of the apiBase
    // computed while still injecting the mock client so no real ApiClient is hit.
    const { client, get } = makeClient();
    const w = mount(CastDevicesPage, {
      props: { client },
      global: { provide: { apiBase: 'http://example.test' } },
      attachTo: document.body,
    });
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/cast/devices');
    expect(w.text()).toContain('Living Room TV');
    w.unmount();
  });
});

describe('Admin CastDevicesPage — tab a11y (R6.5a.2)', () => {
  it('uses roving tabindex on the device-type tabs', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const tabs = w.findAll('[role="tab"]');
    expect(tabs[0]!.attributes('tabindex')).toBe('0');
    expect(tabs[0]!.attributes('aria-selected')).toBe('true');
    expect(tabs[1]!.attributes('tabindex')).toBe('-1');
    w.unmount();
  });

  it('links the active tab to the panel (aria-controls ↔ aria-labelledby)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const active = w.findAll('[role="tab"]').find((t) => t.attributes('aria-selected') === 'true')!;
    const panel = w.find('[role="tabpanel"]');
    expect(active.attributes('aria-controls')).toBe(panel.attributes('id'));
    expect(panel.attributes('aria-labelledby')).toBe(active.attributes('id'));
    w.unmount();
  });

  it('ArrowRight activates + focuses the next tab', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const list = w.find('[role="tablist"]');
    await list.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    const tabs = w.findAll('[role="tab"]');
    expect(tabs[1]!.attributes('aria-selected')).toBe('true');
    expect(tabs[1]!.attributes('tabindex')).toBe('0');
    expect(document.activeElement).toBe(tabs[1]!.element);
    w.unmount();
  });

  it('Home/End jump to the first/last tab', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const list = w.find('[role="tablist"]');
    await list.trigger('keydown', { key: 'End' });
    await flushPromises();
    expect(w.findAll('[role="tab"]')[1]!.attributes('aria-selected')).toBe('true');
    await list.trigger('keydown', { key: 'Home' });
    await flushPromises();
    expect(w.findAll('[role="tab"]')[0]!.attributes('aria-selected')).toBe('true');
    w.unmount();
  });

  it('ArrowLeft wraps from the first tab to the last', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const list = w.find('[role="tablist"]');
    await list.trigger('keydown', { key: 'ArrowLeft' });
    await flushPromises();
    expect(w.findAll('[role="tab"]')[1]!.attributes('aria-selected')).toBe('true');
    w.unmount();
  });

  it('ignores non-navigation keys (no tab change)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const list = w.find('[role="tablist"]');
    await list.trigger('keydown', { key: 'a' });
    await flushPromises();
    expect(w.findAll('[role="tab"]')[0]!.attributes('aria-selected')).toBe('true');
    w.unmount();
  });
});

describe('CastDevicesPage — optimistic patch reconciliation (phlix-ui-admin-041)', () => {
  // phlix-ui-admin-041: every optimistic transport patch must be followed by a
  // silent re-read of the device status so the panel converges to server truth
  // instead of trusting the page's guess forever. Pins (a)-(d) are RED at the
  // anchor commit 49b9c6cc (no reconciliation fetch exists there); pin (e) is
  // GREEN at the anchor — a LOUD-LABELLED accumulation guard that locks the
  // existing selection-time blank-and-load behavior against any future attempt
  // to route reconciliation through fetchTransportState.
  const pausedStatus = {
    device_id: 'cast-1',
    state: 'PAUSED',
    media_status: { media_title: 'Movie', position_seconds: 10, duration_seconds: 120 },
  };

  function statusCalls(get: ReturnType<typeof vi.fn>): number {
    return get.mock.calls.filter((c: unknown[]) => /\/status$/.test(String(c[0]))).length;
  }

  function deferred<T = Record<string, unknown>>() {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  }

  async function selectCast(w: VueWrapper): Promise<void> {
    // Mount-time GETs resolve immediately; selecting a device fires the
    // selection-time status fetch (the FIRST /status call).
    await w.find('.device-card').trigger('click');
    await flushPromises();
  }

  it('re-reads device status from the server after a successful play patch', async () => {
    const post = vi.fn(async () => ({ success: true }));
    const { client, get } = makeClient({ castStatus: pausedStatus, post });
    const w = mountPage(client);
    await flushPromises();
    await selectCast(w);
    expect(statusCalls(get)).toBe(1); // selection fetch only, at baseline
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(post).toHaveBeenCalledWith('/api/v1/cast/devices/cast-1/play');
    // The patch is followed by a reconciliation status fetch: exactly one more.
    expect(statusCalls(get)).toBe(2);
    w.unmount();
  });

  it('converges the panel to server truth when the device changed independently', async () => {
    // Server reports PAUSED throughout; the page optimistically patched
    // isPlaying:true after Play. Without reconciliation the stale guess wins.
    const post = vi.fn(async () => ({ success: true }));
    const { client } = makeClient({ castStatus: pausedStatus, post });
    const w = mountPage(client);
    await flushPromises();
    await selectCast(w);
    expect(w.text()).toContain('Paused');
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(w.text()).toContain('Paused');
    expect(w.text()).not.toContain('Playing');
    w.unmount();
  });

  it('keeps the optimistic patch when reconciliation fails, without an extra toast', async () => {
    // 1st status call = selection (PAUSED), 2nd = reconciliation (fails).
    let statusCount = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/cast/devices') return { devices: [castDevice] };
      if (endpoint === '/api/v1/airplay/devices') return { devices: [] };
      if (/\/api\/v1\/cast\/devices\/.+\/status$/.test(endpoint)) {
        statusCount += 1;
        if (statusCount === 2) throw new Error('reconcile boom');
        return pausedStatus;
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async () => ({ success: true }));
    const w = mountPage({ get, post } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    await selectCast(w);
    expect(statusCount).toBe(1);
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(statusCount).toBe(2); // red-driver at anchor: the fetch must happen
    expect(w.text()).toContain('Playing'); // optimistic patch survives the failure
    expect(w.text()).not.toContain('reconcile boom');
    // Reconciliation is best-effort: its failure must not double-toast (the
    // action itself succeeded, so zero error toasts are expected).
    expect(toasts.toasts.filter((t) => t.tone === 'error')).toHaveLength(0);
    w.unmount();
  });

  it('reconciles silently: no spinner or blank panel while the re-read is in flight', async () => {
    const gate = deferred();
    let statusCount = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/cast/devices') return { devices: [castDevice] };
      if (endpoint === '/api/v1/airplay/devices') return { devices: [] };
      if (/\/api\/v1\/cast\/devices\/.+\/status$/.test(endpoint)) {
        statusCount += 1;
        if (statusCount === 2) return gate.promise; // in-flight while we assert
        return pausedStatus;
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async () => ({ success: true }));
    const w = mountPage({ get, post } as unknown as ApiClient);
    await flushPromises();
    await selectCast(w);
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(statusCount).toBe(2); // red-driver at anchor
    // While reconciliation is in flight the optimistic patch stays on screen:
    // no loading skeleton, no blank 'select a device' panel (the naive
    // refetch-through-fetchTransportState arm would show one of these).
    expect(w.text()).toContain('Playing');
    expect(w.text()).not.toContain('Loading playback state.');
    expect(w.text()).not.toContain('Select a device to view playback controls.');
    gate.resolve({
      device_id: 'cast-1',
      state: 'PAUSED',
      media_status: { media_title: 'Movie', position_seconds: 44, duration_seconds: 120 },
    });
    await flushPromises();
    // And the resolved truth lands: server PAUSED @ 0:44 replaces the guess.
    expect(w.text()).toContain('Paused');
    expect(w.text()).toContain('0:44');
    w.unmount();
  });

  it('selection-time status fetch still blanks to the loading state (phlix-ui-admin-041 accumulation guard)', async () => {
    // LOUD LABEL: this pin was GREEN at anchor 49b9c6cc — it characterizes the
    // EXISTING selection behavior (blank + 'Loading playback state.' while the
    // first fetch is in flight) and exists to prove the cure did NOT route
    // through fetchTransportState and did NOT weaken those existing pins.
    const gate = deferred();
    let statusCount = 0;
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/cast/devices') return { devices: [castDevice] };
      if (endpoint === '/api/v1/airplay/devices') return { devices: [] };
      if (/\/api\/v1\/cast\/devices\/.+\/status$/.test(endpoint)) {
        statusCount += 1;
        return gate.promise;
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const w = mountPage({ get, post: vi.fn(async () => ({ success: true })) } as unknown as ApiClient);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    expect(statusCount).toBe(1);
    expect(w.text()).toContain('Loading playback state.');
    gate.resolve(pausedStatus);
    await flushPromises();
    expect(w.text()).toContain('Paused');
    expect(w.text()).not.toContain('Loading playback state.');
    w.unmount();
  });
});

describe('CastDevicesPage — transport state identity check (ui-admin-017)', () => {
  // ui-admin-017: a fetched status may only commit while it still describes
  // the SELECTED device. Without the check, a fast A→B switch (or a tab
  // switch that clears the selection) lets A's late response paint A's
  // position/playing state over B's panel.
  const deviceA = { ...castDevice, device_id: 'cast-1', name: 'Living Room TV' };
  const deviceB = { ...castDevice, device_id: 'cast-2', name: 'Bedroom TV' };

  function deferred() {
    let resolve!: (value: Record<string, unknown>) => void;
    const promise = new Promise<Record<string, unknown>>((res) => {
      resolve = res;
    });
    return { promise, resolve };
  }

  /** GET mock that gates every cast status call; `pending` records them in
   * call order so each test resolves them explicitly. */
  function gatedCastStatusClient() {
    const pending: Array<{ id: string; gate: ReturnType<typeof deferred> }> = [];
    const get = vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/cast/devices') return { devices: [deviceA, deviceB] };
      if (endpoint === '/api/v1/airplay/devices') return { devices: [] };
      const m = /\/api\/v1\/cast\/devices\/([^/]+)\/status$/.exec(endpoint);
      if (m?.[1]) {
        const gate = deferred();
        pending.push({ id: m[1], gate });
        return gate.promise;
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
    const post = vi.fn(async () => ({ success: true }));
    const client = { get, post } as unknown as ApiClient;
    return { client, pending };
  }

  function statusFor(id: string, title: string, position: number, state = 'PLAYING') {
    return {
      device_id: id,
      state,
      media_status: { media_title: title, position_seconds: position, duration_seconds: 120 },
    };
  }

  it('renders only B\'s position/playing on a fast A→B switch (A resolves last)', async () => {
    const { client, pending } = gatedCastStatusClient();
    const w = mountPage(client);
    await flushPromises();
    const cards = w.findAll('.device-card');
    await cards[0]!.trigger('click'); // select A → A's fetch in flight
    await cards[1]!.trigger('click'); // fast switch → B's fetch in flight too
    await flushPromises();
    expect(pending.map((p) => p.id)).toEqual(['cast-1', 'cast-2']);
    // B resolves first: B's truth is on screen.
    pending[1]!.gate.resolve(statusFor('cast-2', 'B Movie', 77));
    await flushPromises();
    expect(w.text()).toContain('B Movie');
    expect(w.text()).toContain('1:17');
    // A's stale response lands afterwards: identity-checked away, never shown.
    pending[0]!.gate.resolve(statusFor('cast-1', 'A Movie', 5, 'PAUSED'));
    await flushPromises();
    expect(w.text()).toContain('B Movie');
    expect(w.text()).not.toContain('A Movie');
    expect(w.text()).not.toContain('0:05');
    // And the spinner stays owned by B's fetch: B resolved PLAYING, so the
    // panel shows controls, not a perpetual 'Loading playback state.'.
    expect(w.text()).not.toContain('Loading playback state.');
    expect(w.text()).toContain('Playing');
    w.unmount();
  });

  it('discards a stale reconcile that resolves after the selection moved to B', async () => {
    const { client, pending } = gatedCastStatusClient();
    const w = mountPage(client);
    await flushPromises();
    const cards = w.findAll('.device-card');
    await cards[0]!.trigger('click');
    await flushPromises();
    pending[0]!.gate.resolve(statusFor('cast-1', 'A Movie', 10, 'PAUSED'));
    await flushPromises();
    expect(w.text()).toContain('A Movie');
    // Play on A: optimistic patch + silent reconcile (pending[1]) in flight.
    await findBtn(w, 'Play').trigger('click');
    await flushPromises();
    expect(pending[1]!.id).toBe('cast-1');
    // Switch to B before the reconcile resolves.
    await cards[1]!.trigger('click');
    await flushPromises();
    expect(pending[2]!.id).toBe('cast-2');
    pending[2]!.gate.resolve(statusFor('cast-2', 'B Movie', 77));
    await flushPromises();
    expect(w.text()).toContain('B Movie');
    // A's reconcile resolves with A's truth: must not overwrite B's panel.
    pending[1]!.gate.resolve(statusFor('cast-1', 'A Stale Reconcile', 99, 'PAUSED'));
    await flushPromises();
    expect(w.text()).toContain('B Movie');
    expect(w.text()).not.toContain('A Stale Reconcile');
    expect(w.text()).not.toContain('1:39');
    w.unmount();
  });

  it('drops an in-flight status fetch when a tab switch clears the selection', async () => {
    const { client, pending } = gatedCastStatusClient();
    const w = mountPage(client);
    await flushPromises();
    await w.find('.device-card').trigger('click');
    await flushPromises();
    expect(pending[0]!.id).toBe('cast-1');
    // Switch tabs while A's fetch is in flight: selection clears to null.
    await w.findAll('[role="tab"]')[1]!.trigger('click');
    await flushPromises();
    pending[0]!.gate.resolve(statusFor('cast-1', 'A Movie', 5));
    await flushPromises();
    // The session panel must not resurrect for a de-selected device.
    expect(w.text()).not.toContain('Playback controls');
    expect(w.text()).not.toContain('A Movie');
    w.unmount();
  });
});
