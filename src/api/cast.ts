/**
 * User-scoped cast client — the member-facing device families phlix-server
 * exposes under auth-only middleware (S-ui-once-03).
 *
 * Four server families, each with its own device-list endpoint and its own
 * transport verb set (verified against the contracts route manifest, the
 * shipped handlers in `phlix-server/src/Server/Http/Controllers/`, and the
 * admin-side twin `src/api/admin/cast.ts`):
 *
 * - Chromecast — `GET /api/v1/cast/devices`, `POST /api/v1/cast/devices/{id}/
 *   cast|play|pause|seek|stop`. Launch body `{media_url, mime_type, title,
 *   duration}`; the server's `CastStreamTargetGuard` rejects any `media_url`
 *   that is not a same-host, key-verified mint — callers hand it the Player's
 *   resolved signed stream URL verbatim.
 * - AirPlay — `GET /api/v1/airplay/devices`, `POST /api/v1/airplay/devices/{id}/
 *   stream|pause|resume|stop`. Launch body `{audio_url, content_type,
 *   duration}`; there is NO seek route (the receiver owns the clock).
 * - Roku — `GET /api/v1/roku/devices`, `POST /api/v1/roku/devices/{id}/send`.
 *   Launch body `{media_url, mime_type, title, thumbnail}`. The manifest
 *   exposes ONLY send/launch/key for Roku — no stop/play/pause/seek routes —
 *   so a Roku take-over has no "send back" leg on the member surface.
 * - DLNA — `GET /api/v1/dlna/renderers`, `POST /api/v1/dlna/renderers/{id}/
 *   play|pause|seek|stop`. Launch body `{media_item_id, uri, metadata?}`;
 *   seek is `position_ticks` (100 ns ticks — the same unit the player store's
 *   resume map uses), Chromecast seek is `position_ms`.
 *
 * Envelopes are parsed AT THE BOUNDARY (deviceSessions law): a 200 whose
 * envelope lacks its device array is MALFORMED, not empty — that rejects
 * with {@link MalformedCastEnvelopeError} instead of rendering a silent
 * "no devices" lie; rows missing an id/name are dropped. Transport/server
 * errors reject untouched so the menu can map them through `wireErrorLine`
 * (never a raw server message).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ApiClient } from './client';

const CAST_DEVICES = '/api/v1/cast/devices';
const ROKU_DEVICES = '/api/v1/roku/devices';
const AIRPLAY_DEVICES = '/api/v1/airplay/devices';
const DLNA_RENDERERS = '/api/v1/dlna/renderers';

/** 100-nanosecond ticks per second (DLNA/AirPlay position unit). */
const TICKS_PER_SECOND = 10_000_000;

/** A Chromecast/Roku device row (server keys verbatim). */
export interface CastDevice {
  device_id: string;
  name: string;
  host?: string;
  port?: number;
  model?: string;
  address?: string;
}

/** An AirPlay device row (server keys verbatim; no `address`). */
export interface AirPlayDevice {
  device_id: string;
  name: string;
  host?: string;
  port?: number;
  model?: string;
}

/**
 * A DLNA renderer, normalized from the server row: `udn` is the device id,
 * `friendly_name` the display name, and `has_active_session` (+
 * `session_state`/`session_position` while active) is computed per row by
 * `RendererListController` — it is what the menu uses to offer "Send back"
 * on a renderer already playing something.
 */
export interface DlnaRenderer {
  id: string;
  name: string;
  has_active_session: boolean;
  session_state?: string;
  session_position?: number;
}

/** The launch-session shape all four families answer with. */
export interface CastSession {
  session_id: string | null;
  device_id: string | null;
  state: string | null;
}

/** 200-without-envelope-array (MALFORMED ≠ EMPTY; see module docblock). */
export class MalformedCastEnvelopeError extends Error {
  constructor(endpoint: string) {
    super(`Cast envelope missing its device array: ${endpoint}`);
    this.name = 'MalformedCastEnvelopeError';
  }
}

function client(apiBase: string): ApiClient {
  return new ApiClient({ baseUrl: apiBase });
}

function devicePath(id: string): string {
  return '/' + encodeURIComponent(id);
}

/** Pull the family's array out of its envelope or throw (never [] on garbage). */
function envelopeArray(env: unknown, key: string, endpoint: string): unknown[] {
  if (Array.isArray(env)) return env;
  const rows = (env as Record<string, unknown> | null)?.[key];
  if (!Array.isArray(rows)) throw new MalformedCastEnvelopeError(endpoint);
  return rows;
}

function nonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v !== '';
}

/** Chromecast/Roku/AirPlay rows share the {device_id,name} core; an
 *  optional-string tail is copied only when it is the right type (the
 *  server's row builder is the truth, a lying row is dropped with the id). */
function parseDeviceRows(env: unknown, endpoint: string): CastDevice[] {
  return envelopeArray(env, 'devices', endpoint)
    .filter((r): r is Record<string, unknown> => {
      const row = r as Record<string, unknown> | null;
      return !!row && nonEmptyString(row.device_id) && nonEmptyString(row.name);
    })
    .map((row) => {
      const d: CastDevice = { device_id: row.device_id as string, name: row.name as string };
      if (typeof row.host === 'string') d.host = row.host;
      if (typeof row.port === 'number') d.port = row.port;
      if (typeof row.model === 'string') d.model = row.model;
      if (typeof row.address === 'string') d.address = row.address;
      return d;
    });
}

/** GET /api/v1/cast/devices — paired Chromecast receivers. */
export async function listCastDevices(apiBase: string, signal?: AbortSignal): Promise<CastDevice[]> {
  return parseDeviceRows(await client(apiBase).get<unknown>(CAST_DEVICES, undefined, signal), CAST_DEVICES);
}

/** GET /api/v1/roku/devices — ECP-discovered Roku players. */
export async function listRokuDevices(apiBase: string, signal?: AbortSignal): Promise<CastDevice[]> {
  return parseDeviceRows(await client(apiBase).get<unknown>(ROKU_DEVICES, undefined, signal), ROKU_DEVICES);
}

/** GET /api/v1/airplay/devices — AirPlay receivers. */
export async function listAirPlayDevices(apiBase: string, signal?: AbortSignal): Promise<AirPlayDevice[]> {
  const rows = await client(apiBase).get<unknown>(AIRPLAY_DEVICES, undefined, signal);
  return envelopeArray(rows, 'devices', AIRPLAY_DEVICES)
    .filter((r): r is Record<string, unknown> => {
      const row = r as Record<string, unknown> | null;
      return !!row && nonEmptyString(row.device_id) && nonEmptyString(row.name);
    })
    .map((row) => {
      const d: AirPlayDevice = { device_id: row.device_id as string, name: row.name as string };
      if (typeof row.host === 'string') d.host = row.host;
      if (typeof row.port === 'number') d.port = row.port;
      if (typeof row.model === 'string') d.model = row.model;
      return d;
    });
}

/** GET /api/v1/dlna/renderers — SSDP-registered renderers + session flags. */
export async function listDlnaRenderers(apiBase: string, signal?: AbortSignal): Promise<DlnaRenderer[]> {
  const env = await client(apiBase).get<unknown>(DLNA_RENDERERS, undefined, signal);
  return envelopeArray(env, 'renderers', DLNA_RENDERERS)
    .filter((r): r is Record<string, unknown> => {
      const row = r as Record<string, unknown> | null;
      return !!row && nonEmptyString(row.udn) && nonEmptyString(row.friendly_name);
    })
    .map((row) => {
      const d: DlnaRenderer = {
        id: row.udn as string,
        name: row.friendly_name as string,
        has_active_session: row.has_active_session === true,
      };
      if (typeof row.session_state === 'string') d.session_state = row.session_state;
      if (typeof row.session_position === 'number') d.session_position = row.session_position;
      return d;
    });
}

/**
 * POST …/cast — take the current item over on a Chromecast. `mediaUrl` must
 * be the server-minted signed stream URL (the Player's resolved `streamUrl`);
 * the guard-side refusal is a plain 400 and surfaces untouched as an ApiError.
 * `mimeType` is omitted unless the caller knows better: the server defaults
 * it to the HLS type the transcode ladder answers with.
 */
export async function takeOverCast(
  apiBase: string,
  deviceId: string,
  payload: { mediaUrl: string; mimeType?: string; title?: string; durationSeconds?: number },
  signal?: AbortSignal,
): Promise<CastSession> {
  const body: Record<string, unknown> = { media_url: payload.mediaUrl, title: payload.title ?? '' };
  if (payload.mimeType !== undefined) body.mime_type = payload.mimeType;
  if (payload.durationSeconds !== undefined) body.duration = Math.max(0, Math.floor(payload.durationSeconds));
  const res = await client(apiBase).post<unknown>(`${CAST_DEVICES}${devicePath(deviceId)}/cast`, body, signal);
  return normalizeSession(res);
}

/** POST …/play — resume the Chromecast session. */
export async function playCast(apiBase: string, deviceId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${CAST_DEVICES}${devicePath(deviceId)}/play`, {}, undefined);
}

/** POST …/pause */
export async function pauseCast(apiBase: string, deviceId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${CAST_DEVICES}${devicePath(deviceId)}/pause`, {}, undefined);
}

/** POST …/seek — `{position_ms}` (ms; admin twin rounds seconds the same way). */
export async function seekCast(apiBase: string, deviceId: string, seconds: number): Promise<void> {
  await client(apiBase).post<unknown>(
    `${CAST_DEVICES}${devicePath(deviceId)}/seek`,
    { position_ms: Math.round(seconds * 1000) },
    undefined,
  );
}

/** POST …/stop — "send back": tear the Chromecast session down. */
export async function stopCast(apiBase: string, deviceId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${CAST_DEVICES}${devicePath(deviceId)}/stop`, {}, undefined);
}

/**
 * POST …/send — launch on a Roku. Same minted-URL law as Chromecast; a
 * non-empty `thumbnail` must ALSO be a server-minted URL (the controller
 * refuses anything else with a REFUSAL_THUMBNAIL 400).
 */
export async function sendToRoku(
  apiBase: string,
  deviceId: string,
  payload: { mediaUrl: string; mimeType?: string; title?: string; thumbnail?: string },
  signal?: AbortSignal,
): Promise<CastSession> {
  const body: Record<string, unknown> = { media_url: payload.mediaUrl, title: payload.title ?? '' };
  if (payload.mimeType !== undefined) body.mime_type = payload.mimeType;
  if (payload.thumbnail !== undefined) body.thumbnail = payload.thumbnail;
  const res = await client(apiBase).post<unknown>(`${ROKU_DEVICES}${devicePath(deviceId)}/send`, body, signal);
  return normalizeSession(res);
}

/** POST …/stream — launch on an AirPlay receiver (`audio_url` minted URL). */
export async function startAirPlay(
  apiBase: string,
  deviceId: string,
  payload: { audioUrl: string; contentType?: string; durationSeconds?: number },
  signal?: AbortSignal,
): Promise<CastSession> {
  const body: Record<string, unknown> = { audio_url: payload.audioUrl };
  if (payload.contentType !== undefined) body.content_type = payload.contentType;
  if (payload.durationSeconds !== undefined) body.duration = Math.max(0, Math.floor(payload.durationSeconds));
  const res = await client(apiBase).post<unknown>(`${AIRPLAY_DEVICES}${devicePath(deviceId)}/stream`, body, signal);
  return normalizeSession(res);
}

/** POST …/resume — AirPlay "play" (the family names its resume verb `resume`). */
export async function playAirPlay(apiBase: string, deviceId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${AIRPLAY_DEVICES}${devicePath(deviceId)}/resume`, {}, undefined);
}

/** POST …/pause */
export async function pauseAirPlay(apiBase: string, deviceId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${AIRPLAY_DEVICES}${devicePath(deviceId)}/pause`, {}, undefined);
}

/** POST …/stop — "send back" on an AirPlay receiver. */
export async function stopAirPlay(apiBase: string, deviceId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${AIRPLAY_DEVICES}${devicePath(deviceId)}/stop`, {}, undefined);
}

/**
 * POST …/play — launch on a DLNA renderer. The server requires BOTH the
 * media item id and the minted `uri`; `metadata` is an optional DIDL string
 * (omitted here — the menu hands the server the ids and lets it build).
 */
export async function startDlna(
  apiBase: string,
  rendererId: string,
  payload: { mediaItemId: string; uri: string; metadata?: string },
  signal?: AbortSignal,
): Promise<CastSession> {
  const body: Record<string, unknown> = { media_item_id: payload.mediaItemId, uri: payload.uri };
  if (payload.metadata !== undefined) body.metadata = payload.metadata;
  const res = await client(apiBase).post<unknown>(`${DLNA_RENDERERS}${devicePath(rendererId)}/play`, body, signal);
  return normalizeSession(res);
}

/** POST …/pause */
export async function pauseDlna(apiBase: string, rendererId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${DLNA_RENDERERS}${devicePath(rendererId)}/pause`, {}, undefined);
}

/** POST …/seek — `{position_ticks}` in 100 ns ticks (controller law: >0). */
export async function seekDlna(apiBase: string, rendererId: string, seconds: number): Promise<void> {
  await client(apiBase).post<unknown>(
    `${DLNA_RENDERERS}${devicePath(rendererId)}/seek`,
    { position_ticks: Math.round(seconds * TICKS_PER_SECOND) },
    undefined,
  );
}

/** POST …/stop — "send back" on a DLNA renderer. */
export async function stopDlna(apiBase: string, rendererId: string): Promise<void> {
  await client(apiBase).post<unknown>(`${DLNA_RENDERERS}${devicePath(rendererId)}/stop`, {}, undefined);
}

/** The launch answers {session_id, device_id, state}; absent keys are null. */
function normalizeSession(res: unknown): CastSession {
  const r = (res ?? {}) as Record<string, unknown>;
  return {
    session_id: typeof r.session_id === 'string' ? r.session_id : null,
    device_id: typeof r.device_id === 'string' ? r.device_id : null,
    state: typeof r.state === 'string' ? r.state : null,
  };
}
