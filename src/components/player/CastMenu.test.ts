/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import CastMenu from './CastMenu.vue';
import { ApiError } from '../../api/client';
import { useToastStore } from '../../stores/useToastStore';
import type { PhlixAppConfig } from '../../app/types';

// The whole api/cast surface the menu imports, as vi.fn() (module replaced —
// no fetch involved at this layer; cast.test.ts owns the wire pins).
const M = vi.hoisted(() => ({
  listCastDevices: vi.fn(),
  listRokuDevices: vi.fn(),
  listAirPlayDevices: vi.fn(),
  listDlnaRenderers: vi.fn(),
  takeOverCast: vi.fn(),
  stopCast: vi.fn(),
  sendToRoku: vi.fn(),
  startAirPlay: vi.fn(),
  stopAirPlay: vi.fn(),
  startDlna: vi.fn(),
  stopDlna: vi.fn(),
}));
vi.mock('../../api/cast', () => M);

const CAST_ROWS = [{ device_id: 'cc-1', name: 'Living Room TV' }];
const ROKU_ROWS = [{ device_id: 'rk-1', name: 'Bedroom Roku' }];
const AIRPLAY_ROWS = [{ device_id: 'ap-1', name: 'Kitchen Speaker' }];
const DLNA_ROWS = [{ id: 'uuid:abc', name: 'Denon Amp', has_active_session: true }];

const MEDIA_URL = 'https://s.example/media/1/stream?exp=1&sig=deadbeef';

/** Every list resolves the happy rows by default; tests override as needed. */
function listsResolve(): void {
  M.listCastDevices.mockResolvedValue(CAST_ROWS);
  M.listRokuDevices.mockResolvedValue(ROKU_ROWS);
  M.listAirPlayDevices.mockResolvedValue(AIRPLAY_ROWS);
  M.listDlnaRenderers.mockResolvedValue(DLNA_ROWS);
  M.takeOverCast.mockResolvedValue({ session_id: 's1', device_id: 'cc-1', state: 'PLAYING' });
  M.stopCast.mockResolvedValue(undefined);
  M.sendToRoku.mockResolvedValue({ session_id: 's2', device_id: 'rk-1', state: 'PLAYING' });
  M.startAirPlay.mockResolvedValue({ session_id: 's3', device_id: 'ap-1', state: 'PLAYING' });
  M.stopAirPlay.mockResolvedValue(undefined);
  M.startDlna.mockResolvedValue({ session_id: 's4', device_id: 'uuid:abc', state: 'PLAYING' });
  M.stopDlna.mockResolvedValue(undefined);
}

function mountMenu(config: Partial<PhlixAppConfig> | null = null) {
  return mount(CastMenu, {
    props: { mediaUrl: MEDIA_URL, mediaItemId: 'm1', title: 'Hellsing', durationSeconds: 120, open: true },
    global: { provide: { phlixConfig: config } },
  });
}

beforeEach(() => {
  setActivePinia(createPinia());
  localStorage.clear();
  vi.clearAllMocks();
  listsResolve();
});

describe('CastMenu', () => {
  it('mount-open loads all four families once and renders grouped rows', async () => {
    const w = mountMenu();
    expect(w.text()).toContain('Searching for devices…');
    await flushPromises();
    expect(M.listCastDevices).toHaveBeenCalledTimes(1);
    expect(M.listRokuDevices).toHaveBeenCalledTimes(1);
    expect(M.listAirPlayDevices).toHaveBeenCalledTimes(1);
    expect(M.listDlnaRenderers).toHaveBeenCalledTimes(1);
    // apiBase defaults to '' (Player threads its own; menu composes nothing)
    expect(M.listCastDevices).toHaveBeenCalledWith('');
    expect(w.text()).toContain('Chromecast');
    expect(w.text()).toContain('Living Room TV');
    expect(w.text()).toContain('AirPlay');
    expect(w.text()).toContain('Kitchen Speaker');
    expect(w.text()).toContain('Roku');
    expect(w.text()).toContain('Bedroom Roku');
    expect(w.text()).toContain('DLNA');
    expect(w.text()).toContain('Denon Amp');
  });

  it('take-over posts the Player-signed media URL to the family start verb and flips the row', async () => {
    const w = mountMenu();
    await flushPromises();
    const btn = w.find('[aria-label="Take over: Living Room TV"]');
    expect(btn.exists()).toBe(true);
    await btn.trigger('click');
    await flushPromises();
    expect(M.takeOverCast).toHaveBeenCalledWith('', 'cc-1', {
      mediaUrl: MEDIA_URL,
      title: 'Hellsing',
      durationSeconds: 120,
    });
    expect(w.find('[aria-label="Send back: Living Room TV"]').exists()).toBe(true);
    const toasts = useToastStore().toasts;
    expect(toasts.some((t) => t.message === 'Playing on Living Room TV')).toBe(true);
  });

  it('duration 0 is omitted from the launch payload (server default wins)', async () => {
    const w = mount(CastMenu, {
      props: { mediaUrl: MEDIA_URL, mediaItemId: 'm1', open: true },
      global: { provide: { phlixConfig: null } },
    });
    await flushPromises();
    await w.find('[aria-label="Take over: Living Room TV"]').trigger('click');
    await flushPromises();
    expect(M.takeOverCast).toHaveBeenCalledWith('', 'cc-1', { mediaUrl: MEDIA_URL, title: '', durationSeconds: undefined });
  });

  it('Roku rows never offer send-back (no member stop verb on the manifest)', async () => {
    const w = mountMenu();
    await flushPromises();
    await w.find('[aria-label="Take over: Bedroom Roku"]').trigger('click');
    await flushPromises();
    expect(M.sendToRoku).toHaveBeenCalledWith('', 'rk-1', { mediaUrl: MEDIA_URL, title: 'Hellsing' });
    // still "Take over" after launch — roku stays out of active tracking
    expect(w.find('[aria-label="Take over: Bedroom Roku"]').exists()).toBe(true);
    expect(w.find('[aria-label="Send back: Bedroom Roku"]').exists()).toBe(false);
  });

  it('DLNA row pre-active from the wire flag shows badge + send-back; stop flips it back', async () => {
    const w = mountMenu();
    await flushPromises();
    expect(w.text()).toContain('Active session');
    const stopBtn = w.find('[aria-label="Send back: Denon Amp"]');
    expect(stopBtn.exists()).toBe(true);
    await stopBtn.trigger('click');
    await flushPromises();
    expect(M.stopDlna).toHaveBeenCalledWith('', 'uuid:abc');
    expect(w.find('[aria-label="Take over: Denon Amp"]').exists()).toBe(true);
    expect(w.text()).not.toContain('Active session');
  });

  it('a failing family is honest-empty while the others still render', async () => {
    M.listRokuDevices.mockRejectedValue(new Error('boom'));
    const w = mountMenu();
    await flushPromises();
    expect(w.text()).toContain('Living Room TV');
    expect(w.text()).not.toContain('Bedroom Roku');
    expect(w.text()).not.toContain('Could not list devices'); // not a TOTAL failure
  });

  it('all four lists failing shows the localized load-error line', async () => {
    M.listCastDevices.mockRejectedValue(new Error('a'));
    M.listRokuDevices.mockRejectedValue(new Error('b'));
    M.listAirPlayDevices.mockRejectedValue(new Error('c'));
    M.listDlnaRenderers.mockRejectedValue(new Error('d'));
    const w = mountMenu();
    await flushPromises();
    expect(w.text()).toContain('Could not list devices');
    expect(w.text()).not.toContain('No devices found on your network');
  });

  it('every family empty shows the honest no-devices line', async () => {
    M.listCastDevices.mockResolvedValue([]);
    M.listRokuDevices.mockResolvedValue([]);
    M.listAirPlayDevices.mockResolvedValue([]);
    M.listDlnaRenderers.mockResolvedValue([]);
    const w = mountMenu();
    await flushPromises();
    expect(w.text()).toContain('No devices found on your network');
  });

  it('a rejected launch surfaces the generic start-failure line (never a raw message)', async () => {
    // An ApiError (server-minted envelope) must never leak its own message —
    // wireErrorLine maps unregistered wire codes to the generic client line.
    M.takeOverCast.mockRejectedValue(new ApiError('upstream 400', 400, null));
    const w = mountMenu();
    await flushPromises();
    await w.find('[aria-label="Take over: Living Room TV"]').trigger('click');
    await flushPromises();
    const toasts = useToastStore().toasts;
    expect(toasts.some((t) => t.message === 'Could not start playback on this device')).toBe(true);
    expect(toasts.some((t) => t.message === 'upstream 400')).toBe(false);
  });

  it('the trigger button emits update:open (host-driven visibility)', async () => {
    const w = mountMenu();
    await flushPromises();
    await w.find('.castmenu__btn').trigger('click');
    expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
    expect(w.find('.castmenu__btn').attributes('aria-label')).toBe('Cast');
  });

  it('consumer messages override reaches the row action while defaults stay', async () => {
    const w = mountMenu({ messages: { player: { castTakeOver: 'Hand over' } } });
    await flushPromises();
    expect(w.find('[aria-label="Hand over: Living Room TV"]').exists()).toBe(true);
    // non-overridden strings render the English default (deep per-key merge)
    expect(w.find('.castmenu__btn').attributes('aria-label')).toBe('Cast');
  });
});
