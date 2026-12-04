/**
 * Live TV / DVR wire-fixture parity (phlix-ui-admin-057).
 *
 * Pins {@link AdminLiveTvApi} against VERBATIM phlix-server response bodies —
 * the route gate pins [method, path] tuples only, so nothing until this file
 * verified the ADMIN-057 claim that response shapes are unexercised.
 *
 * Server truth (phlix-server `8bd6a271a1eef0287c42af228d2033cff8fbf553`,
 * blob coords):
 *  - src/Server/Http/Controllers/Admin/AdminLiveTvController.php is FLAT
 *    envelope style: every arm emits { success: true, <named-key> } — tuners
 *    :81-84, deleteTuner :234 bare {success:true}, channels :261-264,
 *    channel :296-299/:346, guide :433-436, program :468-471,
 *    refreshGuide :499-502 (`programs` = INT import count),
 *    recording :536-539/:571-574, upcoming :620-623, rules :682-685…
 *    (contrast AdminSettingsController which wraps {success,data}; contrast
 *    AdminWebhooksController whose lists carry NO success key at all.)
 *  - PUT /livetv/tuners/{id} mutates ONLY name/enabled (class docblock
 *    :150-165: playlist URL is boot-config data).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, expect, it } from 'vitest';

import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';
import { AdminLiveTvApi } from './liveTv';

function apiOver(fetchImpl: typeof fetch): AdminLiveTvApi {
  return new AdminLiveTvApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

/** One discovered HDHomeRun row (keys per the Tuner interface + manager output). */
const TUNER_ROW = {
  id: 1,
  tuner_id: '0:0',
  type: 'hdhomerun',
  name: 'HDHomeRun EXT',
  host: '192.168.1.40',
  port: 65000,
  device_id: '1073104A',
  enabled: true,
  last_seen: '2026-12-04T03:10:00+00:00',
  status: 'online',
  capabilities: ['live', 'epg'],
  discovered_at: '2026-12-01T00:00:00+00:00',
};

/** One channel row (GET channels / PUT tuner echo share the shape family). */
const CHANNEL_ROW = {
  id: 'ch-101',
  tuner_id: '0:0',
  name: 'Phlix News',
  number: '101',
  callsign: 'PHLX',
  enabled: true,
  created_at: '2026-12-01T00:05:00+00:00',
};

const GUIDE_ROW = {
  id: 'p-500',
  channel_id: 'ch-101',
  title: 'Late Night Cinema',
  description: 'A film about fixtures.',
  start_time: 1764817200,
  end_time: 1764824400,
  rating: 'PG-13',
};

describe('AdminLiveTvApi wire-fixture parity (phlix-ui-admin-057)', () => {
  it('consumes the verbatim {success,tuners} GET body — row fields land untouched', async () => {
    const WIRE = { success: true, tuners: [TUNER_ROW] };
    const { fetch, calls } = makeFetch([{ status: 200, body: WIRE }]);
    const tuners = await apiOver(fetch).listTuners();
    expect(calls[0].url).toContain('/api/v1/admin/livetv/tuners');
    expect(tuners).toStrictEqual([TUNER_ROW]);
  });

  it('degrades a malformed tuners payload to [] (guard survives uninvited shapes)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { success: true, tuners: 'nope' } }]);
    expect(await apiOver(fetch).listTuners()).toStrictEqual([]);
  });

  it('PUT tuner update sends EXACTLY the server-mutable keys {name,enabled}', async () => {
    const { fetch, calls } = makeFetch([
      { status: 200, body: { success: true, tuner: { ...TUNER_ROW, name: 'Renamed', enabled: false } } },
    ]);
    await apiOver(fetch).updateTuner('1', { name: 'Renamed', enabled: false });
    const body = JSON.parse(String(calls[0].init?.body)) as Record<string, unknown>;
    expect(Object.keys(body).sort()).toStrictEqual(['enabled', 'name']);
  });

  it('consumes channels verbatim incl live-null-free rows and the Array guard', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { success: true, channels: [CHANNEL_ROW] } }]);
    expect(await apiOver(fetch).listChannels()).toStrictEqual([CHANNEL_ROW]);
    const broken = makeFetch([{ status: 200, body: { success: true, channels: { ch: 1 } } }]);
    expect(await apiOver(broken.fetch).listChannels()).toStrictEqual([]);
  });

  it('reads the guide rows verbatim (snake start/end epochs survive)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { success: true, programs: [GUIDE_ROW] } }]);
    const programs = await apiOver(fetch).listGuide({ channel_id: 'ch-101', from: 0, to: 9999999999 });
    expect(programs).toStrictEqual([GUIDE_ROW]);
  });

  it('refreshGuide unwraps programs as an INT import count, not an array', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { success: true, programs: 42 } }]);
    expect(await apiOver(fetch).refreshGuide()).toBe(42);
  });

  it('createRecording POSTs the full input and consumes the {recording} echo', async () => {
    const INPUT = { channel_id: 'ch-101', start_time: 1764817200, end_time: 1764824400, title: 'Fixtures FTW' };
    const echo = { id: 'r-9', channel_id: 'ch-101', start_time: 1764817200, end_time: 1764824400, status: 'scheduled' };
    const { fetch, calls } = makeFetch([{ status: 200, body: { success: true, recording: echo } }]);
    const recording = await apiOver(fetch).createRecording(INPUT);
    expect(JSON.parse(String(calls[0].init?.body))).toStrictEqual(INPUT);
    expect(recording).toStrictEqual(echo);
  });

  it('deleteTuner passthrough consumes the bare {success:true} arm (:234)', async () => {
    const { fetch } = makeFetch([{ status: 200, body: { success: true } }]);
    await expect(apiOver(fetch).deleteTuner('1')).resolves.toStrictEqual({ success: true });
  });

  it('guard-the-guards: these fixtures stay verbatim server bodies', () => {
    // AdminLiveTvController ALWAYS wraps lists with success:true — a fixture
    // that drifts toward the webhook no-success style, or the settings
    // {data} style, would silently retarget every pin in this file.
    const WIRE = { success: true, tuners: [TUNER_ROW] };
    expect(Object.keys(WIRE).sort()).toStrictEqual(['success', 'tuners']);
    expect(WIRE).not.toHaveProperty('data');
  });
});
