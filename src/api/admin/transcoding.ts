/**
 * Admin transcoding endpoints — hardware-accelerator probe results and preferences.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';

/**
 * A hardware accelerator as detected by the server's FFmpeg probe.
 * Item keys arrive camelCase straight from `HardwareAccelerator::toArray()`
 * (`{ name, encoders, isHardware }`), so wire and type already agree here.
 */
export interface HardwareAccelerator {
  /** Display name, e.g. `cuda`, `qsv`, `videotoolbox`, `amf`. */
  name: string;
  /** Available encoder names for this accelerator, e.g. `['h264_nvenc', 'hevc_nvenc']`. */
  encoders: string[];
  /** True when this is a hardware accelerator; false = software / CPU-based. */
  isHardware: boolean;
}

/**
 * Normalized client-side view of the accelerators probe. The snake_case wire
 * names (`ffmpeg_version`, `preferred_accelerator`) are translated here once;
 * consumers never touch the raw body (S-ui-admin-06 / phlix-ui-admin-002).
 */
export interface AcceleratorsResponse {
  accelerators: HardwareAccelerator[];
  ffmpegVersion: string;
  /** The currently preferred accelerator name, or `null` when none is set. */
  preferredAccelerator: string | null;
}

/** Body accepted by `PUT /api/v1/admin/transcoding/accelerators` (UNROUTED, W18). */
export interface SetPreferredAcceleratorInput {
  name: string;
}

/**
 * Typed local refusal for an endpoint the server does not route (ui-admin-039):
 * minting the request could only ever 404, so the client refuses it up front
 * with a name that says why. Same exported-class/`extends Error`/`name` shape
 * as the sibling boundary errors (e.g. `MalformedCastEnvelopeError` in
 * `../cast.ts`).
 */
export class EndpointUnroutedError extends Error {
  constructor(method: string, path: string) {
    super(
      `Endpoint unrouted server-side: ${method} ${path} is not registered by phlix-server (W18); ` +
        'refused client-side instead of minting a request that could only 404.',
    );
    this.name = 'EndpointUnroutedError';
  }
}

/**
 * Tone-mapping settings — the PUT body of `/api/v1/admin/transcoding/tone-mapping`
 * AND the normalized GET result. Field names are the server's wire keys verbatim
 * (`tone_mapping_mode`, `prefer_hdr_output`), so a settings object can never carry
 * a key the server's `$body[...]` reads would silently ignore — the retired
 * `tone_map_mode` alias was exactly that defect (S-ui-admin-06).
 */
export interface ToneMappingSettings {
  /** Whether to prefer HDR output when available. */
  prefer_hdr_output: boolean;
  /** Tone-mapping mode: `none`, `zscale`, or `libplacebo`. */
  tone_mapping_mode: 'none' | 'zscale' | 'libplacebo';
}

/**
 * The wire vocabulary of `tone_mapping_mode`, tied to the {@link ToneMappingSettings}
 * union by exhaustive `Record` — adding a union member without a key here is a
 * compile error, so the whitelist can never silently lag the type (S-ui-admin-05).
 * The three literals mirror the server's `in_array($mode, ['none', 'zscale',
 * 'libplacebo'], true)` validation in `AdminTranscodingController`, the
 * `'none', 'zscale', 'libplacebo'` vocabulary in `src/Config/HwAccelConfig.php`
 * and the `zscale` / `libplacebo` match arms in
 * `src/Media/Transcoding/FfmpegRunner.php`.
 */
const TONE_MAP_MODE_MEMBERS: Record<ToneMappingSettings['tone_mapping_mode'], true> = {
  none: true,
  zscale: true,
  libplacebo: true,
};

function isToneMapMode(value: unknown): value is ToneMappingSettings['tone_mapping_mode'] {
  return typeof value === 'string' && Object.hasOwn(TONE_MAP_MODE_MEMBERS, value);
}

/**
 * The FLAT body `GET /api/v1/admin/transcoding/accelerators` replies with.
 * Declared `unknown`-valued on purpose: every field is parsed at this boundary,
 * never trusted (graceful-normalizer posture unchanged from the pre-fix reader).
 */
interface WireAcceleratorsResponse {
  accelerators?: unknown;
  auto_detected?: unknown;
  ffmpeg_version?: unknown;
  preferred_accelerator?: unknown;
}

/** The FLAT body `GET /api/v1/admin/transcoding/tone-mapping` replies with. */
interface WireToneMappingResponse {
  tone_mapping_mode?: unknown;
  prefer_hdr_output?: unknown;
}

/**
 * AdminTranscodingApi (P6) — typed wrapper over the admin transcoding endpoints
 * (`/api/v1/admin/transcoding/*`), covering hardware accelerator detection and
 * HDR tone-mapping configuration.
 *
 * Contract (traced from the server and corrected by S-ui-admin-06 /
 * phlix-ui-admin-002 — `Response::json()` encodes these bodies verbatim, there is
 * NO `{ success, data }` envelope on any of them):
 *  - `getAccelerators()` reads the FLAT body
 *    `{ accelerators, auto_detected, ffmpeg_version, preferred_accelerator }`
 *    (items are `HardwareAccelerator::toArray()`) and normalizes the snake_case
 *    wire keys into {@link AcceleratorsResponse}; `auto_detected` is not consumed.
 *  - `setPreferredAccelerator()` is UNROUTED (W18): the server registers only GET
 *    at `/api/v1/admin/transcoding/accelerators` — the PUT half of the P6 design
 *    was never wired server-side, and no ui caller issues it any more (the page
 *    renders the selection read-only per phlix-ui-admin-001). Since ui-admin-039
 *    it REFUSES LOCALLY with {@link EndpointUnroutedError} instead of minting a
 *    404; kept on the surface (same signature) so a consumer that wires a call
 *    back up fails loud at runtime. Before rewiring, re-verify
 *    `isRegisteredRoute('PUT', …)` and the UNSERVED_URLS partition in
 *    `src/api/test/routeGate.admin.test.ts`.
 *  - `getToneMapping()` reads the FLAT body `{ tone_mapping_mode,
 *    prefer_hdr_output }` (server default mode `zscale`) and whitelists the
 *    mode into the union, degrading anything else to `none` (S-ui-admin-05).
 *  - `setToneMapping()` PUTs {@link ToneMappingSettings}, whose keys are the
 *    server's `$body['tone_mapping_mode']` / `$body['prefer_hdr_output']` reads
 *    verbatim, and receives back the flat `{ tone_mapping_mode,
 *    prefer_hdr_output }` echo of the validated values (no envelope).
 */
export class AdminTranscodingApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * `GET /api/v1/admin/transcoding/accelerators` → flat body normalized into
   * {@link AcceleratorsResponse}.
   */
  async getAccelerators(): Promise<AcceleratorsResponse> {
    const body = await this.client.get<WireAcceleratorsResponse>(
      '/api/v1/admin/transcoding/accelerators',
    );
    const rawAccelerators = body?.accelerators;
    const rawVersion = body?.ffmpeg_version;
    const rawPreferred = body?.preferred_accelerator;
    return {
      accelerators: Array.isArray(rawAccelerators) ? rawAccelerators : [],
      ffmpegVersion: typeof rawVersion === 'string' ? rawVersion : '',
      preferredAccelerator: typeof rawPreferred === 'string' ? rawPreferred : null,
    };
  }

  /**
   * `PUT /api/v1/admin/transcoding/accelerators` — UNCALLED + UNROUTED
   * (phlix-ui-admin-001 / W18): the server registers only GET at this path, so
   * the PUT could never be answered. Gated locally per ui-admin-039: throws
   * {@link EndpointUnroutedError} instead of minting the 404. The signature is
   * unchanged so the call site still type-checks and fails loud with a typed,
   * self-explaining refusal. Re-verify the routeGate pins before wiring a
   * caller back up — and when the server gains the route, restore the PUT
   * (`{ name }` body, `{ success, message }` reply) and drop this gate.
   *
   * @deprecated UNROUTED (W18) — the missing server-side setter: phlix-server
   * registers only `AdminTranscodingController::accelerators` (GET) at this
   * path, and the PUT setter that would persist the preferred accelerator was
   * never wired server-side (finding ui-once-034). The method ships in the
   * public bundle but can only ever refuse, so treat it as deprecated surface:
   * exported with its signature until the server lands that setter (then
   * restore the PUT and drop the gate, above) or a new major removes it — see
   * the README release-policy note on deprecated surface.
   */
  async setPreferredAccelerator(_name: string): Promise<void> {
    throw new EndpointUnroutedError('PUT', '/api/v1/admin/transcoding/accelerators');
  }

  /**
   * `GET /api/v1/admin/transcoding/tone-mapping` → flat body normalized into
   * {@link ToneMappingSettings}.
   */
  async getToneMapping(): Promise<ToneMappingSettings> {
    const body = await this.client.get<WireToneMappingResponse>(
      '/api/v1/admin/transcoding/tone-mapping',
    );
    const mode = body?.tone_mapping_mode;
    return {
      prefer_hdr_output: body?.prefer_hdr_output === true,
      tone_mapping_mode: isToneMapMode(mode) ? mode : 'none',
    };
  }

  /**
   * `PUT /api/v1/admin/transcoding/tone-mapping` → flat `{ tone_mapping_mode,
   * prefer_hdr_output }` echo (no envelope) — `AdminTranscodingController::
   * setToneMapping()` json-encodes exactly what it validated and stored.
   * The settings object travels verbatim — its keys are the wire keys.
   */
  async setToneMapping(settings: ToneMappingSettings): Promise<void> {
    await this.client.put<ToneMappingSettings>(
      '/api/v1/admin/transcoding/tone-mapping',
      settings,
    );
  }
}
