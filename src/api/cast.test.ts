/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import {
  MalformedCastEnvelopeError,
  listCastDevices,
  listRokuDevices,
  listAirPlayDevices,
  listDlnaRenderers,
  takeOverCast,
  playCast,
  pauseCast,
  seekCast,
  stopCast,
  sendToRoku,
  startAirPlay,
  playAirPlay,
  pauseAirPlay,
  stopAirPlay,
  startDlna,
  pauseDlna,
  seekDlna,
  stopDlna,
} from './cast';
import { ApiError } from './client';

/**
 * The member-facing cast client (S-ui-once-03). Fixtures are the server's
 * VERBATIM row/envelope shapes as shipped by ChromecastController,
 * RokuController, AirPlayController and RendererListController (verified
 * against phlix-server + the contracts route manifest): device arrays under
 * `devices`, DLNA renderers under `renderers` keyed by `udn`/`friendly_name`
 * with the controller-computed `has_active_session` flag, and launches
 * answering `{session_id, device_id, state}`.
 */

const CAST_PATH = '/api/v1/cast/devices';
const ROKU_PATH = '/api/v1/roku/devices';
const AIRPLAY_PATH = '/api/v1/airplay/devices';
const DLNA_PATH = '/api/v1/dlna/renderers';

function res(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function fetchMock(...responses: Response[]): ReturnType<typeof vi.fn> {
  const f = vi.fn();
  for (const r of responses) f.mockResolvedValueOnce(r);
  vi.stubGlobal('fetch', f);
  return f;
}

function deviceRow(over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    device_id: 'cc-01',
    name: 'Living Room TV',
    host: '192.168.1.40',
    port: 8009,
    model: 'Chromecast Ultra',
    address: '192.168.1.40',
    ...over,
  };
}

describe('list endpoints', () => {
  it('chromecast GETs the devices path verbatim and maps rows', async () => {
    const f = fetchMock(res({ devices: [deviceRow()], count: 1 }));
    const rows = await listCastDevices('https://s.example');
    expect(String(f.mock.calls[0][0])).toBe('https://s.example/api/v1/cast/devices');
    expect((f.mock.calls[0][1] as RequestInit).method).toBe('GET');
    expect(rows).toEqual([
      {
        device_id: 'cc-01',
        name: 'Living Room TV',
        host: '192.168.1.40',
        port: 8009,
        model: 'Chromecast Ultra',
        address: '192.168.1.40',
      },
    ]);
    vi.unstubAllGlobals();
  });

  it('roku + airplay GET their own device paths', async () => {
    const f = fetchMock(res({ devices: [] }), res({ devices: [] }));
    await listRokuDevices('');
    await listAirPlayDevices('');
    expect(String(f.mock.calls[0][0])).toBe(ROKU_PATH);
    expect(String(f.mock.calls[1][0])).toBe(AIRPLAY_PATH);
    vi.unstubAllGlobals();
  });

  it('dlna reads the `renderers` envelope and normalizes udn/friendly_name', async () => {
    const f = fetchMock(
      res({
        renderers: [
          { udn: 'uuid:abc', friendly_name: 'Kitchen Speaker', has_active_session: true, session_state: 'PLAYING', session_position: 12 },
          { udn: 'uuid:def', friendly_name: 'Bedroom TV', has_active_session: false },
        ],
        count: 2,
      }),
    );
    const rows = await listDlnaRenderers('');
    expect(String(f.mock.calls[0][0])).toBe(DLNA_PATH);
    expect(rows).toEqual([
      { id: 'uuid:abc', name: 'Kitchen Speaker', has_active_session: true, session_state: 'PLAYING', session_position: 12 },
      { id: 'uuid:def', name: 'Bedroom TV', has_active_session: false },
    ]);
    vi.unstubAllGlobals();
  });

  it('drops rows missing an id/name core (lying rows never render)', async () => {
    fetchMock(
      res({
        devices: [deviceRow(), deviceRow({ device_id: '' }), deviceRow({ name: 42 }), { device_id: 'x' }],
      }),
    );
    const rows = await listCastDevices('');
    expect(rows).toHaveLength(1);
    expect(rows[0].device_id).toBe('cc-01');
    vi.unstubAllGlobals();
  });

  it('a 200 whose envelope lacks its array is MALFORMED, not empty', async () => {
    fetchMock(res({ nope: true }));
    await expect(listCastDevices('')).rejects.toThrow(MalformedCastEnvelopeError);
    vi.unstubAllGlobals();
  });

  it('airplay malformed does NOT read the cast key', async () => {
    fetchMock(res({ devices: [{ device_id: 'x', name: 'y' }] }));
    const rows = await listAirPlayDevices('');
    expect(rows).toEqual([{ device_id: 'x', name: 'y' }]);
    vi.unstubAllGlobals();
  });

  it('transport/server errors reject untouched (wireErrorLine maps, never raw)', async () => {
    fetchMock(res({ error: 'Media URL is required', message: 'Media URL is required' }, 500));
    await expect(listDlnaRenderers('')).rejects.toBeInstanceOf(ApiError);
    vi.unstubAllGlobals();
  });
});

describe('chromecast transport legs', () => {
  it('takeOverCast POSTs {media_url,title[,duration]} to …/{id}/cast', async () => {
    const f = fetchMock(res({ session_id: 's1', device_id: 'cc-01', state: 'PLAYING' }));
    const session = await takeOverCast('', 'cc 01/x', {
      mediaUrl: '/media/42/stream?exp=1&sig=a',
      title: 'Hellsing',
      durationSeconds: 2855.4,
    });
    expect(String(f.mock.calls[0][0])).toBe(`${CAST_PATH}/${encodeURIComponent('cc 01/x')}/cast`);
    expect((f.mock.calls[0][1] as RequestInit).method).toBe('POST');
    expect(JSON.parse(String((f.mock.calls[0][1] as RequestInit).body))).toEqual({
      media_url: '/media/42/stream?exp=1&sig=a',
      title: 'Hellsing',
      duration: 2855,
    });
    expect(session).toEqual({ session_id: 's1', device_id: 'cc-01', state: 'PLAYING' });
    vi.unstubAllGlobals();
  });

  it('takeOverCast omits mime_type/duration unless given; title defaults to empty', async () => {
    const f = fetchMock(res({}), res({}));
    await takeOverCast('', 'd', { mediaUrl: 'u' });
    expect(JSON.parse(String((f.mock.calls[0][1] as RequestInit).body))).toEqual({ media_url: 'u', title: '' });
    await takeOverCast('', 'd', { mediaUrl: 'u', mimeType: 'video/mp4', durationSeconds: 0 });
    expect(JSON.parse(String((f.mock.calls[1][1] as RequestInit).body))).toEqual({
      media_url: 'u',
      title: '',
      mime_type: 'video/mp4',
      duration: 0,
    });
    vi.unstubAllGlobals();
  });

  it('play/pause/stop POST {} to their verb paths; seek converts seconds→position_ms', async () => {
    const f = fetchMock(res({}), res({}), res({}), res({}));
    await playCast('', 'cc-1');
    await pauseCast('', 'cc-1');
    await seekCast('', 'cc-1', 93.6);
    await stopCast('', 'cc-1');
    expect(String(f.mock.calls[0][0])).toBe(`${CAST_PATH}/cc-1/play`);
    expect(String(f.mock.calls[1][0])).toBe(`${CAST_PATH}/cc-1/pause`);
    expect(String(f.mock.calls[2][0])).toBe(`${CAST_PATH}/cc-1/seek`);
    expect(JSON.parse(String((f.mock.calls[2][1] as RequestInit).body))).toEqual({ position_ms: 93600 });
    expect(String(f.mock.calls[3][0])).toBe(`${CAST_PATH}/cc-1/stop`);
    vi.unstubAllGlobals();
  });
});

describe('roku launch leg', () => {
  it('sendToRoku POSTs {media_url,title[,mime_type,thumbnail]} to …/{id}/send', async () => {
    const f = fetchMock(res({ session_id: 's', device_id: 'r1', state: 'PLAYING' }), res({}));
    await sendToRoku('', 'r1', { mediaUrl: 'signed-url', title: 'Forever' });
    await sendToRoku('', 'r1', { mediaUrl: 'signed-url', thumbnail: 'minted-thumb' });
    expect(String(f.mock.calls[0][0])).toBe(`${ROKU_PATH}/r1/send`);
    expect(JSON.parse(String((f.mock.calls[0][1] as RequestInit).body))).toEqual({
      media_url: 'signed-url',
      title: 'Forever',
    });
    expect(JSON.parse(String((f.mock.calls[1][1] as RequestInit).body))).toEqual({
      media_url: 'signed-url',
      title: '',
      thumbnail: 'minted-thumb',
    });
    vi.unstubAllGlobals();
  });
});

describe('airplay transport legs', () => {
  it('startAirPlay POSTs {audio_url[,content_type,duration]} to …/{id}/stream', async () => {
    const f = fetchMock(res({ session_id: 's', device_id: 'a1', state: 'PLAYING' }), res({}));
    await startAirPlay('', 'a1', { audioUrl: 'minted', contentType: 'audio/mp4', durationSeconds: 719 });
    await startAirPlay('', 'a1', { audioUrl: 'minted' });
    expect(String(f.mock.calls[0][0])).toBe(`${AIRPLAY_PATH}/a1/stream`);
    expect(JSON.parse(String((f.mock.calls[0][1] as RequestInit).body))).toEqual({
      audio_url: 'minted',
      content_type: 'audio/mp4',
      duration: 719,
    });
    expect(JSON.parse(String((f.mock.calls[1][1] as RequestInit).body))).toEqual({ audio_url: 'minted' });
    vi.unstubAllGlobals();
  });

  it('playAirPlay hits …/resume (family names the verb resume, not play)', async () => {
    const f = fetchMock(res({}), res({}), res({}));
    await playAirPlay('', 'a1');
    await pauseAirPlay('', 'a1');
    await stopAirPlay('', 'a1');
    expect(String(f.mock.calls[0][0])).toBe(`${AIRPLAY_PATH}/a1/resume`);
    expect(String(f.mock.calls[1][0])).toBe(`${AIRPLAY_PATH}/a1/pause`);
    expect(String(f.mock.calls[2][0])).toBe(`${AIRPLAY_PATH}/a1/stop`);
    vi.unstubAllGlobals();
  });
});

describe('dlna transport legs', () => {
  it('startDlna POSTs {media_item_id,uri[,metadata]} to …/{udn}/play', async () => {
    const f = fetchMock(res({ session_id: 's', device_id: 'uuid:abc', state: 'PLAYING' }), res({}));
    await startDlna('', 'uuid:abc', { mediaItemId: '42', uri: 'minted-url' });
    await startDlna('', 'uuid:abc', { mediaItemId: '42', uri: 'minted-url', metadata: '<DIDL/>' });
    expect(String(f.mock.calls[0][0])).toBe(`${DLNA_PATH}/${encodeURIComponent('uuid:abc')}/play`);
    expect(JSON.parse(String((f.mock.calls[0][1] as RequestInit).body))).toEqual({ media_item_id: '42', uri: 'minted-url' });
    expect(JSON.parse(String((f.mock.calls[1][1] as RequestInit).body))).toEqual({
      media_item_id: '42',
      uri: 'minted-url',
      metadata: '<DIDL/>',
    });
    vi.unstubAllGlobals();
  });

  it('seek converts seconds→100ns position_ticks; pause/stop hit their verbs', async () => {
    const f = fetchMock(res({}), res({}), res({}));
    await seekDlna('', 'u1', 2.5);
    await pauseDlna('', 'u1');
    await stopDlna('', 'u1');
    expect(JSON.parse(String((f.mock.calls[0][1] as RequestInit).body))).toEqual({ position_ticks: 25000000 });
    expect(String(f.mock.calls[0][0])).toBe(`${DLNA_PATH}/u1/seek`);
    expect(String(f.mock.calls[1][0])).toBe(`${DLNA_PATH}/u1/pause`);
    expect(String(f.mock.calls[2][0])).toBe(`${DLNA_PATH}/u1/stop`);
    vi.unstubAllGlobals();
  });
});
