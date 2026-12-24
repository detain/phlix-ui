/**
 * AdminTranscodingApi tests.
 *
 * Fixtures carry the server's FLAT wire shape (S-ui-admin-06 / phlix-ui-admin-002):
 * `AdminTranscodingController` json-encodes `{ accelerators, auto_detected,
 * ffmpeg_version, preferred_accelerator }` and `{ tone_mapping_mode,
 * prefer_hdr_output }` directly — there is no `{ success, data }` envelope in
 * any of these replies. `transcoding.fixtures.test.ts` pins these bytes against
 * the server sources; this file pins the reader/writer behavior over them.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, expect, it } from 'vitest';
import { AdminTranscodingApi, EndpointUnroutedError } from './transcoding';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

describe('AdminTranscodingApi', () => {
  function makeTestClient(fetchImpl: typeof fetch): AdminTranscodingApi {
    const client = new ApiClient({
      baseUrl: 'https://hub.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    });
    return new AdminTranscodingApi(client);
  }

  describe('getAccelerators', () => {
    it('GETs the flat accelerators body and normalizes it into AcceleratorsResponse', async () => {
      const { fetch, calls } = makeFetch([
        {
          status: 200,
          body: {
            accelerators: [
              { name: 'cuda', encoders: ['h264_nvenc', 'hevc_nvenc'], isHardware: true },
              { name: 'qsv', encoders: ['h264_qsv', 'hevc_qsv'], isHardware: true },
            ],
            auto_detected: true,
            ffmpeg_version: '6.0',
            preferred_accelerator: 'cuda',
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const response = await api.getAccelerators();

      expect(calls[0]!.url).toBe('https://hub.example.com/api/v1/admin/transcoding/accelerators');
      expect(calls[0]!.init!.method).toBe('GET');
      expect(response.accelerators).toHaveLength(2);
      expect(response.accelerators[0]!.name).toBe('cuda');
      expect(response.accelerators[0]!.encoders).toContain('h264_nvenc');
      expect(response.ffmpegVersion).toBe('6.0');
      expect(response.preferredAccelerator).toBe('cuda');
    });

    it('handles null preferred_accelerator (the server sends null when none is set)', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            accelerators: [{ name: 'cpu', encoders: ['libx264'], isHardware: false }],
            auto_detected: true,
            ffmpeg_version: '5.0',
            preferred_accelerator: null,
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const response = await api.getAccelerators();

      expect(response.preferredAccelerator).toBeNull();
    });

    it('handles missing accelerators array gracefully', async () => {
      const { fetch } = makeFetch([
        { status: 200, body: { auto_detected: true, ffmpeg_version: '6.0' } },
      ]);
      const api = makeTestClient(fetch);

      const response = await api.getAccelerators();

      expect(response.accelerators).toEqual([]);
      expect(response.ffmpegVersion).toBe('6.0');
    });

    it('handles non-array accelerators payload gracefully', async () => {
      const { fetch } = makeFetch([
        { status: 200, body: { accelerators: 'not-an-array', ffmpeg_version: '6.0' } },
      ]);
      const api = makeTestClient(fetch);

      const response = await api.getAccelerators();

      expect(response.accelerators).toEqual([]);
    });

    it('normalizes a missing or non-string ffmpeg_version to the empty string', async () => {
      const missing = makeTestClient(
        makeFetch([{ status: 200, body: { accelerators: [] } }]).fetch,
      );
      expect((await missing.getAccelerators()).ffmpegVersion).toBe('');

      const numeric = makeTestClient(
        makeFetch([{ status: 200, body: { ffmpeg_version: 8 } }]).fetch,
      );
      expect((await numeric.getAccelerators()).ffmpegVersion).toBe('');
    });
  });

  describe('setPreferredAccelerator', () => {
    // ui-admin-039 (phlix-ui__admin::S-admin-032): the PUT is UNROUTED (W18) —
    // the server registers only GET at this path, so the old pins below (which
    // asserted the minted PUT bytes) pinned a call that could only ever 404.
    // The method now refuses locally with a typed error and issues no request;
    // these are the refusal pins.
    it('throws EndpointUnroutedError and issues NO request', async () => {
      const { fetch, calls } = makeFetch([]);
      const api = makeTestClient(fetch);

      await expect(api.setPreferredAccelerator('cuda')).rejects.toBeInstanceOf(EndpointUnroutedError);

      expect(calls).toHaveLength(0);
    });

    it('the refusal is typed and names the unrouted endpoint', async () => {
      const { fetch } = makeFetch([]);
      const api = makeTestClient(fetch);

      const err = await api.setPreferredAccelerator('qsv').catch((e: unknown) => e);

      expect(err).toBeInstanceOf(Error);
      expect((err as Error).name).toBe('EndpointUnroutedError');
      expect((err as Error).message).toContain('PUT /api/v1/admin/transcoding/accelerators');
      expect((err as Error).message).toMatch(/unrouted/i);
    });
  });

  describe('getToneMapping', () => {
    it('GETs the flat tone-mapping body and returns ToneMappingSettings', async () => {
      const { fetch, calls } = makeFetch([
        {
          status: 200,
          body: {
            prefer_hdr_output: true,
            tone_mapping_mode: 'zscale',
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      expect(calls[0]!.url).toBe('https://hub.example.com/api/v1/admin/transcoding/tone-mapping');
      expect(calls[0]!.init!.method).toBe('GET');
      expect(settings.prefer_hdr_output).toBe(true);
      expect(settings.tone_mapping_mode).toBe('zscale');
    });

    it('handles tone_mapping_mode=libplacebo', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            prefer_hdr_output: false,
            tone_mapping_mode: 'libplacebo',
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      expect(settings.tone_mapping_mode).toBe('libplacebo');
    });

    it('degrades invalid tone_mapping_mode to none (whitelist-then-cast, S-ui-admin-05)', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            prefer_hdr_output: false,
            tone_mapping_mode: 'invalid_mode',
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      // Inverted by S-ui-admin-05 (phlix-ui-admin-013): the old body pinned the
      // defect — a bare `as` cast handed any string through typed as the union.
      // A non-member now degrades to 'none', the same posture as a missing one.
      expect(settings.tone_mapping_mode).toBe('none');
    });

    it('handles prefer_hdr_output as non-boolean truthy value', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: {
            prefer_hdr_output: 'yes' as unknown as boolean,
            tone_mapping_mode: 'none',
          },
        },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      expect(settings.prefer_hdr_output).toBe(false); // only true is strictly true
    });

    it('defaults to prefer_hdr_output=false when missing', async () => {
      const { fetch } = makeFetch([
        { status: 200, body: { tone_mapping_mode: 'none' } },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      expect(settings.prefer_hdr_output).toBe(false);
    });

    it('defaults to tone_mapping_mode=none when missing', async () => {
      const { fetch } = makeFetch([
        { status: 200, body: { prefer_hdr_output: true } },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      expect(settings.tone_mapping_mode).toBe('none');
    });

    it('degrades a non-string tone_mapping_mode (e.g. a number) to none', async () => {
      // phlix-ui-admin-013: the old `as …?? 'none'` chain only caught nullish
      // values — 7 is neither null nor undefined, so it was cast into the union.
      const { fetch } = makeFetch([
        {
          status: 200,
          body: { prefer_hdr_output: false, tone_mapping_mode: 7 },
        },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      expect(settings.tone_mapping_mode).toBe('none');
    });

    it('degrades a case-mismatched mode string to none (whitelist is exact)', async () => {
      const { fetch } = makeFetch([
        {
          status: 200,
          body: { prefer_hdr_output: false, tone_mapping_mode: 'ZSCALE' },
        },
      ]);
      const api = makeTestClient(fetch);

      const settings = await api.getToneMapping();

      expect(settings.tone_mapping_mode).toBe('none');
    });

    it('keeps recognised members verbatim (happy path unchanged by the whitelist)', async () => {
      for (const mode of ['none', 'zscale', 'libplacebo'] as const) {
        const { fetch } = makeFetch([
          {
            status: 200,
            body: { prefer_hdr_output: false, tone_mapping_mode: mode },
          },
        ]);
        const api = makeTestClient(fetch);

        const settings = await api.getToneMapping();

        expect(settings.tone_mapping_mode).toBe(mode);
      }
    });
  });

  describe('setToneMapping', () => {
    it('PUTs ToneMappingSettings to /api/v1/admin/transcoding/tone-mapping', async () => {
      const { fetch, calls } = makeFetch([{ status: 200, body: { success: true, message: 'Updated' } }]);
      const api = makeTestClient(fetch);

      await api.setToneMapping({ prefer_hdr_output: true, tone_mapping_mode: 'zscale' });

      expect(calls[0]!.url).toBe('https://hub.example.com/api/v1/admin/transcoding/tone-mapping');
      expect(calls[0]!.init!.method).toBe('PUT');
      expect(calls[0]!.init!.body).toBe(JSON.stringify({ prefer_hdr_output: true, tone_mapping_mode: 'zscale' }));
    });

    it('sends tone_mapping_mode=libplacebo correctly', async () => {
      const { fetch, calls } = makeFetch([{ status: 200, body: { success: true, message: 'Done' } }]);
      const api = makeTestClient(fetch);

      await api.setToneMapping({ prefer_hdr_output: false, tone_mapping_mode: 'libplacebo' });

      const body = JSON.parse(calls[0]!.init!.body as string);
      expect(body.tone_mapping_mode).toBe('libplacebo');
    });

    it('PUTs exactly the key set the server reads — never the retired tone_map_mode alias', async () => {
      // phlix-ui-admin-002 (c): the defect PUT `tone_map_mode`, which
      // AdminTranscodingController never reads, so the admin's mode choice was
      // discarded behind a 200. The body's keys must mirror the server's
      // `$body['tone_mapping_mode']` / `$body['prefer_hdr_output']` reads exactly.
      const { fetch, calls } = makeFetch([{ status: 200, body: { success: true, message: 'Updated' } }]);
      const api = makeTestClient(fetch);

      await api.setToneMapping({ prefer_hdr_output: true, tone_mapping_mode: 'none' });

      const body = JSON.parse(calls[0]!.init!.body as string);
      expect(Object.keys(body).sort()).toEqual(['prefer_hdr_output', 'tone_mapping_mode']);
    });

    it('does not return anything (void)', async () => {
      const { fetch } = makeFetch([{ status: 200, body: { success: true, message: 'Done' } }]);
      const api = makeTestClient(fetch);

      const result = await api.setToneMapping({ prefer_hdr_output: true, tone_mapping_mode: 'none' });

      expect(result).toBeUndefined();
    });
  });
});
