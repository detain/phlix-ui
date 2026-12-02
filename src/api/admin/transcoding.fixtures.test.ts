/**
 * Admin transcoding wire-fixture parity.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { AdminTranscodingApi } from './transcoding';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

/**
 * `AdminTranscodingController` (phlix-server) json-encodes its GET replies
 * VERBATIM — flat snake_case bodies, no `{ success, data }` envelope:
 *  - `accelerators()` (:79, body at :91) replies
 *    `{ accelerators, auto_detected, ffmpeg_version, preferred_accelerator }`
 *    where the items are `HardwareAccelerator::toArray()`
 *    (`{ name, encoders, isHardware }` — camel item keys are the wire truth);
 *  - `toneMapping()` (:119, body at :121) replies
 *    `{ tone_mapping_mode, prefer_hdr_output }`, defaulting the mode to
 *    `zscale` when the config row is absent;
 *  - `setToneMapping()` (:141) reads exactly
 *    `$body['tone_mapping_mode']` / `$body['prefer_hdr_output']` and validates
 *    the mode against the literal `['none', 'zscale', 'libplacebo']` (:148).
 *
 * Before S-ui-admin-06 (phlix-ui-admin-002, HIGH) the ui readers unwrapped a
 * `data` envelope the server never sends and PUT the alias key `tone_map_mode`
 * the server never reads: the accelerator panel rendered empty forever and the
 * tone-map dropdown silently discarded the admin's choice behind a 200. These
 * fixtures are the server's literal bytes; the consumption pins below go red
 * the first time either side drifts again — the settings.masker-parity.test.ts
 * drift-hazard idiom, applied to the whole response shape instead of one
 * sentinel string.
 */

/** Verbatim `accelerators()` reply (items mirror HardwareAccelerator::toArray()). */
const ACCEL_WIRE = {
  accelerators: [
    { name: 'cuda', encoders: ['h264_nvenc', 'hevc_nvenc'], isHardware: true },
    { name: 'cpu', encoders: ['libx264'], isHardware: false },
  ],
  auto_detected: true,
  ffmpeg_version: '8.0.1-3ubuntu2',
  preferred_accelerator: 'cuda',
};

/** The server's explicit null-preference arm (`$preferred` unset). */
const ACCEL_WIRE_NO_PREFERENCE = { ...ACCEL_WIRE, preferred_accelerator: null };

/** Verbatim `toneMapping()` reply at the server default (`zscale`). */
const TONE_WIRE_DEFAULT = { tone_mapping_mode: 'zscale', prefer_hdr_output: false };

function apiOver(fetchImpl: typeof fetch): AdminTranscodingApi {
  return new AdminTranscodingApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('transcoding wire-fixture parity (phlix-ui-admin-002)', () => {
  it('the accelerators GET bytes are CONSUMED, not defaulted', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: ACCEL_WIRE }]);

    const response = await apiOver(fetch).getAccelerators();

    expect(calls[0]!.url).toBe(
      'https://srv.example.com/api/v1/admin/transcoding/accelerators',
    );
    // Under the pre-fix envelope-unwrap reader, THESE VERY BYTES normalized to
    // `[]` / `''` / `null` — the panel was empty forever. Every field must land.
    expect(response.accelerators).toHaveLength(2);
    expect(response.accelerators[0]).toEqual({
      name: 'cuda',
      encoders: ['h264_nvenc', 'hevc_nvenc'],
      isHardware: true,
    });
    expect(response.accelerators[1]!.isHardware).toBe(false);
    expect(response.ffmpegVersion).toBe('8.0.1-3ubuntu2');
    expect(response.preferredAccelerator).toBe('cuda');
  });

  it('honours the server’s explicit null preferred_accelerator', async () => {
    const { fetch } = makeFetch([{ status: 200, body: ACCEL_WIRE_NO_PREFERENCE }]);

    const response = await apiOver(fetch).getAccelerators();

    expect(response.accelerators).toHaveLength(2);
    expect(response.preferredAccelerator).toBeNull();
  });

  it('the tone-mapping GET bytes are CONSUMED, not defaulted', async () => {
    const { fetch } = makeFetch([{ status: 200, body: TONE_WIRE_DEFAULT }]);

    const settings = await apiOver(fetch).getToneMapping();

    // Pre-fix this returned `{ prefer_hdr_output: false, tone_map_mode: 'none' }`
    // for ANY server body — the reader looked inside a wrapper that does not
    // exist. The server's own default `zscale` must survive the boundary.
    expect(settings).toEqual({ tone_mapping_mode: 'zscale', prefer_hdr_output: false });
  });

  it('the PUT carries exactly the keys the server reads', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: TONE_WIRE_DEFAULT }]);

    await apiOver(fetch).setToneMapping({
      tone_mapping_mode: 'libplacebo',
      prefer_hdr_output: true,
    });

    const body = JSON.parse(calls[0]!.init!.body as string);
    // The (c) drift class: the retired `tone_map_mode` alias fell through the
    // server's `$body['tone_mapping_mode']` read, defaulted to `zscale`, and
    // still answered 200. Key-set equality pins both directions of that hole.
    expect(Object.keys(body).sort()).toEqual(['prefer_hdr_output', 'tone_mapping_mode']);
    expect(body.tone_mapping_mode).toBe('libplacebo');
    expect(body.prefer_hdr_output).toBe(true);
  });

  it('every mode the server in_array() accepts round-trips both directions', async () => {
    // Mirrors `setToneMapping()`'s literal validation (AdminTranscodingController:148).
    for (const mode of ['none', 'zscale', 'libplacebo'] as const) {
      const got = makeFetch([{ status: 200, body: { tone_mapping_mode: mode, prefer_hdr_output: false } }]);
      const settings = await apiOver(got.fetch).getToneMapping();
      expect(settings.tone_mapping_mode).toBe(mode);

      const put = makeFetch([{ status: 200, body: { tone_mapping_mode: mode, prefer_hdr_output: false } }]);
      await apiOver(put.fetch).setToneMapping({ tone_mapping_mode: mode, prefer_hdr_output: false });
      expect(JSON.parse(put.calls[0]!.init!.body as string)).toEqual({
        tone_mapping_mode: mode,
        prefer_hdr_output: false,
      });
    }
  });

  it('the fixture bodies themselves are envelope-free (wire truth by construction)', () => {
    // Guards the guards: a future edit that re-wraps these literals back into
    // `{ success, data }` would silently make every consumption pin above vacuous.
    expect(ACCEL_WIRE).not.toHaveProperty('success');
    expect(ACCEL_WIRE).not.toHaveProperty('data');
    expect(TONE_WIRE_DEFAULT).not.toHaveProperty('success');
    expect(TONE_WIRE_DEFAULT).not.toHaveProperty('data');
    // The PUT tone-mapping reply is the SAME flat echo body (used as the 200
    // fixture above): `setToneMapping()` never carries `{ success, message }`
    // either — AdminTranscodingController::setToneMapping() json-encodes only
    // the validated `tone_mapping_mode` / `prefer_hdr_output` pair.
    expect(TONE_WIRE_DEFAULT).not.toHaveProperty('message');
  });
});
