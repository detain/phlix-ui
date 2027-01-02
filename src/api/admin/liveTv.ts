/**
 * Live TV admin endpoints — tuner, channel, program, recording and series-rule shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';
import { normalizeBool } from '../client';
import { asArray, asRecord, isRecord } from './internal/boundaries';

/**
 * Boundary normalization (ui-admin-010 / ui-admin-046).
 *
 * Every list/get below used to end in `Array.isArray(x) ? x : []` — a
 * CONTAINER guard, after which each row was handed to the caller raw under a
 * domain interface. Two consequences were live, not theoretical:
 *  - `enabled` was DECLARED `boolean | number` on {@link Tuner}, {@link
 *    Channel} and {@link SeriesRule}, so the wire's sloppiness leaked into the
 *    public surface and EVERY consumer had to coerce it itself (the page did,
 *    with `Boolean(tuner.enabled)` in one place and a bare `!tuner.enabled` in
 *    another). The union is gone from the interfaces and the coercion happens
 *    once, here, through the module's own {@link normalizeBool}.
 *  - `start_time` / `end_time` are `INT UNSIGNED` columns that a driver can
 *    hand back as numeric STRINGS; they feed `formatTime(…)`,
 *    `formatDate(…)` and `formatDuration(start, end)` (arithmetic), so a
 *    `'1751500800'` rendered as an epoch-zero date and made a duration NaN.
 *
 * Rows that are not records at all are DROPPED (via {@link asArray}), which is
 * what makes the "a legal `null` row no longer throws" acceptance hold for
 * these lists too, not just for the helper.
 */

/** Epoch-seconds coercion: finite number, numeric string, else `fallback`. */
function asEpoch(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function normaliseTuner(raw: unknown): Tuner | null {
  if (!isRecord(raw)) return null;
  const capabilities = raw['capabilities'];
  const port = asEpoch(raw['port']);
  const tuner: Tuner = {
    tuner_id: typeof raw['tuner_id'] === 'string' ? raw['tuner_id'] : String(raw['id'] ?? ''),
    type: typeof raw['type'] === 'string' ? raw['type'] : '',
    name: typeof raw['name'] === 'string' ? raw['name'] : '',
    host: typeof raw['host'] === 'string' ? raw['host'] : '',
    port,
    // ui-admin-044: an optional key the wire did not send stays ABSENT rather
    // than being written as `''` — the page distinguishes "no device id" from
    // "device id is the empty string" and must not lose the difference.
    enabled: normalizeBool(raw['enabled']),
  };
  const id = raw['id'];
  if (typeof id === 'string' || typeof id === 'number') tuner.id = id;
  const deviceId = asOptionalString(raw['device_id']);
  if (deviceId !== undefined) tuner.device_id = deviceId;
  const lastSeen = asOptionalString(raw['last_seen']);
  if (lastSeen !== undefined) tuner.last_seen = lastSeen;
  const status = asOptionalString(raw['status']);
  if (status !== undefined) tuner.status = status;
  if (Array.isArray(capabilities)) {
    tuner.capabilities = capabilities.filter((c): c is string => typeof c === 'string');
  }
  const discoveredAt = asOptionalString(raw['discovered_at']);
  if (discoveredAt !== undefined) tuner.discovered_at = discoveredAt;
  return tuner;
}

function normaliseChannel(raw: unknown): Channel | null {
  if (!isRecord(raw)) return null;
  const channel: Channel = {
    id: typeof raw['id'] === 'string' ? raw['id'] : String(raw['id'] ?? ''),
    name: typeof raw['name'] === 'string' ? raw['name'] : '',
    number: typeof raw['number'] === 'string' ? raw['number'] : String(raw['number'] ?? ''),
    enabled: normalizeBool(raw['enabled']),
  };
  const tunerId = asOptionalString(raw['tuner_id']);
  if (tunerId !== undefined) channel.tuner_id = tunerId;
  const callsign = asOptionalString(raw['callsign']);
  if (callsign !== undefined) channel.callsign = callsign;
  const transport = asOptionalString(raw['transport']);
  if (transport !== undefined) channel.transport = transport;
  if (raw['frequency'] !== undefined) channel.frequency = asEpoch(raw['frequency']);
  const modulation = asOptionalString(raw['modulation']);
  if (modulation !== undefined) channel.modulation = modulation;
  const createdAt = asOptionalString(raw['created_at']);
  if (createdAt !== undefined) channel.created_at = createdAt;
  return channel;
}

function normaliseProgram(raw: unknown): Program | null {
  if (!isRecord(raw)) return null;
  const program: Program = {
    id: typeof raw['id'] === 'string' ? raw['id'] : String(raw['id'] ?? ''),
    title: typeof raw['title'] === 'string' ? raw['title'] : '',
    // Coerced at the boundary (ui-admin-010): the guide renders both through
    // `formatTime`, and a string epoch silently became "00:00".
    start_time: asEpoch(raw['start_time']),
    end_time: asEpoch(raw['end_time']),
  };
  const channelId = asOptionalString(raw['channel_id']);
  if (channelId !== undefined) program.channel_id = channelId;
  const description = asOptionalString(raw['description']);
  if (description !== undefined) program.description = description;
  if (raw['season'] !== undefined) program.season = asEpoch(raw['season']);
  if (raw['episode'] !== undefined) program.episode = asEpoch(raw['episode']);
  if (raw['year'] !== undefined) program.year = asEpoch(raw['year']);
  const rating = asOptionalString(raw['rating']);
  if (rating !== undefined) program.rating = rating;
  const poster = asOptionalString(raw['poster']);
  if (poster !== undefined) program.poster = poster;
  return program;
}

function normaliseRecording(raw: unknown): Recording | null {
  if (!isRecord(raw)) return null;
  const recording: Recording = {
    id: typeof raw['id'] === 'string' ? raw['id'] : String(raw['id'] ?? ''),
    channel_id: typeof raw['channel_id'] === 'string' ? raw['channel_id'] : '',
    start_time: asEpoch(raw['start_time']),
    end_time: asEpoch(raw['end_time']),
  };
  const channelName = asOptionalString(raw['channel_name']);
  if (channelName !== undefined) recording.channel_name = channelName;
  const programTitle = asOptionalString(raw['program_title']);
  if (programTitle !== undefined) recording.program_title = programTitle;
  const status = asOptionalString(raw['status']);
  if (status !== undefined) recording.status = status;
  const filePath = asOptionalString(raw['file_path']);
  if (filePath !== undefined) recording.file_path = filePath;
  if (raw['size'] !== undefined) recording.size = asEpoch(raw['size']);
  const seriesRuleId = asOptionalString(raw['series_rule_id']);
  if (seriesRuleId !== undefined) recording.series_rule_id = seriesRuleId;
  return recording;
}

function normaliseSeriesRule(raw: unknown): SeriesRule | null {
  if (!isRecord(raw)) return null;
  const rule: SeriesRule = {
    id: typeof raw['id'] === 'string' ? raw['id'] : String(raw['id'] ?? ''),
    title_pattern: typeof raw['title_pattern'] === 'string' ? raw['title_pattern'] : '',
    enabled: normalizeBool(raw['enabled']),
  };
  const channelId = asOptionalString(raw['channel_id']);
  if (channelId !== undefined) rule.channel_id = channelId;
  const keepUntil = asOptionalString(raw['keep_until']);
  if (keepUntil !== undefined) rule.keep_until = keepUntil;
  if (raw['priority'] !== undefined) rule.priority = asEpoch(raw['priority']);
  const createdAt = asOptionalString(raw['created_at']);
  if (createdAt !== undefined) rule.created_at = createdAt;
  return rule;
}

/** Narrow a list unwrap: non-record rows are dropped, the rest normalized. */
function listOf<T>(raw: unknown, normalise: (row: unknown) => T | null): T[] {
  return asArray(raw)
    .map(normalise)
    .filter((r): r is T => r !== null);
}

/**
 * Narrow a single-object unwrap. A body whose key is missing, `null`, or not a
 * record degrades to `fallback` — the same posture the pre-fix code took when
 * it handed `undefined` to the caller, except the caller now receives a row
 * whose every declared field exists.
 */
function oneOr<T>(raw: unknown, normalise: (row: unknown) => T | null, fallback: T): T {
  return normalise(asRecord(raw)) ?? fallback;
}

/**
 * Shape of a TV tuner device (HDHomeRun, IPTV, etc.).
 */
export interface Tuner {
  id?: string | number;
  tuner_id: string;
  type: string;
  name: string;
  host: string;
  port: number;
  device_id?: string;
  /**
   * Normalized to a real boolean at the API boundary (ui-admin-046). It used
   * to be declared `boolean | number` because the wire can carry a TINYINT
   * `0`/`1` — that is the wire's problem, not the consumer's, and every
   * consumer had to solve it separately.
   */
  enabled: boolean;
  last_seen?: string;
  status?: string;
  capabilities?: string[];
  discovered_at?: string;
}

/** Shape of a TV channel. */
export interface Channel {
  id: string;
  tuner_id?: string;
  name: string;
  number: string;
  callsign?: string;
  transport?: string;
  frequency?: number;
  modulation?: string;
  /** Normalized to a real boolean at the boundary (ui-admin-046). */
  enabled: boolean;
  created_at?: string;
}

/** Shape of a programme in the TV guide / EPG. */
export interface Program {
  id: string;
  channel_id?: string;
  title: string;
  description?: string;
  start_time: number;
  end_time: number;
  season?: number;
  episode?: number;
  year?: number;
  rating?: string;
  poster?: string;
}

/** Shape of a DVR recording. */
export interface Recording {
  id: string;
  channel_id: string;
  channel_name?: string;
  program_title?: string;
  start_time: number;
  end_time: number;
  status?: string;
  file_path?: string;
  size?: number;
  series_rule_id?: string;
}

/** Shape of an auto-DVR series rule. */
export interface SeriesRule {
  id: string;
  title_pattern: string;
  channel_id?: string;
  keep_until?: string;
  priority?: number;
  /** Normalized to a real boolean at the boundary (ui-admin-046). */
  enabled: boolean;
  created_at?: string;
}

/** Body accepted by {@link AdminLiveTvApi.updateTuner}. */
export interface TunerUpdate {
  name?: string;
  enabled?: boolean;
}

/** Optional query params for {@link AdminLiveTvApi.listGuide}. */
export interface GuideParams {
  channel_id?: string;
  /** Unix timestamp (seconds). */
  from?: number;
  /** Unix timestamp (seconds). */
  to?: number;
}

/** Body accepted by {@link AdminLiveTvApi.createRecording}. */
export interface CreateRecordingInput {
  channel_id: string;
  start_time: number;
  end_time: number;
  /**
   * ui-admin-053 (S-admin-038): the same instants as ISO-8601 strings with an
   * explicit numeric UTC offset (the operator's zone at that instant).
   * Additive — the server casts the epoch pair today and ignores these until
   * the pending UTC-vs-IANA ruling lands; parsing an offset-qualified ISO
   * string is zone-independent, so the intent survives any server zone.
   */
  start_time_iso?: string;
  end_time_iso?: string;
  title?: string;
  program_id?: string;
  priority?: number;
}

/** Body accepted by {@link AdminLiveTvApi.createSeriesRule}. */
export interface CreateSeriesRuleInput {
  series_id: string;
  channel_id: string;
  title?: string;
  priority?: number;
  pre_padding_seconds?: number;
  post_padding_seconds?: number;
  max_recordings?: number;
  days_ahead?: number;
  keep_until?: string;
}

/**
 * AdminLiveTvApi (RA.11) — typed wrapper over the admin Live TV / DVR endpoints
 * (`/api/v1/admin/livetv/*`), ported 1:1 from the deleted React `LiveTvApi`.
 * Covers tuner discovery/CRUD, channels, EPG/guide listing + refresh, DVR
 * recordings CRUD + upcoming/by-series queries, and auto-DVR series rules.
 *
 * Every method maps 1:1 to a React `LiveTvApi` method — same endpoint paths,
 * verbs, request bodies and query params. List unwraps are guarded with
 * `Array.isArray(...)` so a malformed payload degrades to `[]` rather than
 * throwing (a strict improvement over the React source); non-2xx responses
 * surface `ApiError` via the shared client.
 */
/**
 * Degradation targets for the single-object unwraps. Each is a row whose every
 * required field exists and says "nothing": a caller reading `.name` gets `''`
 * instead of a `TypeError` on `undefined`, which is what the raw `return tuner`
 * handed back for a malformed body.
 */
const EMPTY_TUNER: Tuner = { tuner_id: '', type: '', name: '', host: '', port: 0, enabled: false };
const EMPTY_CHANNEL: Channel = { id: '', name: '', number: '', enabled: false };
const EMPTY_PROGRAM: Program = { id: '', title: '', start_time: 0, end_time: 0 };
const EMPTY_RECORDING: Recording = { id: '', channel_id: '', start_time: 0, end_time: 0 };
const EMPTY_SERIES_RULE: SeriesRule = { id: '', title_pattern: '', enabled: false };

export class AdminLiveTvApi {
  constructor(private readonly client: ApiClient) {}

  // ── Tuners ─────────────────────────────────────────────────────────────────

  /** `GET /api/v1/admin/livetv/tuners` → unwraps `{ tuners }`. */
  async listTuners(): Promise<Tuner[]> {
    const { tuners } = await this.client.get<{ tuners: unknown }>(
      '/api/v1/admin/livetv/tuners',
    );
    return listOf(tuners, normaliseTuner);
  }

  /** `GET /api/v1/admin/livetv/tuners/{id}` → unwraps `{ tuner }`. */
  async getTuner(id: string): Promise<Tuner> {
    const { tuner } = await this.client.get<{ tuner: unknown }>(
      `/api/v1/admin/livetv/tuners/${encodeURIComponent(id)}`,
    );
    return oneOr(tuner, normaliseTuner, EMPTY_TUNER);
  }

  /** `GET /api/v1/admin/livetv/tuners/scan` → discover tuners, unwraps `{ tuners }`. */
  async scanTuners(): Promise<Tuner[]> {
    // S280: the server registers this rail as a GET
    // (`$r->get('/tuners/scan', …)` in Application.php); the client used to
    // POST it, which 404ed against every real server. The route gate caught it.
    const { tuners } = await this.client.get<{ tuners: unknown }>(
      '/api/v1/admin/livetv/tuners/scan',
    );
    return listOf(tuners, normaliseTuner);
  }

  /** `PUT /api/v1/admin/livetv/tuners/{id}` → update name / enabled, unwraps `{ tuner }`. */
  async updateTuner(id: string, data: TunerUpdate): Promise<Tuner> {
    const { tuner } = await this.client.put<{ tuner: unknown }>(
      `/api/v1/admin/livetv/tuners/${encodeURIComponent(id)}`,
      data,
    );
    return oneOr(tuner, normaliseTuner, EMPTY_TUNER);
  }

  /** `DELETE /api/v1/admin/livetv/tuners/{id}`. */
  deleteTuner(id: string): Promise<{ success: boolean }> {
    return this.client.delete<{ success: boolean }>(
      `/api/v1/admin/livetv/tuners/${encodeURIComponent(id)}`,
    );
  }

  // ── Channels ─────────────────────────────────────────────────────────────────

  /** `GET /api/v1/admin/livetv/channels` → unwraps `{ channels }`. */
  async listChannels(): Promise<Channel[]> {
    const { channels } = await this.client.get<{ channels: unknown }>(
      '/api/v1/admin/livetv/channels',
    );
    return listOf(channels, normaliseChannel);
  }

  /** `GET /api/v1/admin/livetv/channels/{id}` → unwraps `{ channel }`. */
  async getChannel(id: string): Promise<Channel> {
    const { channel } = await this.client.get<{ channel: unknown }>(
      `/api/v1/admin/livetv/channels/${encodeURIComponent(id)}`,
    );
    return oneOr(channel, normaliseChannel, EMPTY_CHANNEL);
  }

  // ── Guide / EPG ───────────────────────────────────────────────────────────────

  /**
   * `GET /api/v1/admin/livetv/guide` → unwraps `{ programs }`.
   * Optional `channel_id`, `from`, `to` (Unix-second) query params.
   */
  async listGuide(params?: GuideParams): Promise<Program[]> {
    const query: Record<string, string> = {};
    if (params?.channel_id) query.channel_id = params.channel_id;
    if (params?.from !== undefined) query.from = String(params.from);
    if (params?.to !== undefined) query.to = String(params.to);
    const { programs } = await this.client.get<{ programs: unknown }>(
      '/api/v1/admin/livetv/guide',
      query,
    );
    return listOf(programs, normaliseProgram);
  }

  /** `GET /api/v1/admin/livetv/guide/programs/{id}` → unwraps `{ program }`. */
  async getProgram(id: string): Promise<Program> {
    const { program } = await this.client.get<{ program: unknown }>(
      `/api/v1/admin/livetv/guide/programs/${encodeURIComponent(id)}`,
    );
    return oneOr(program, normaliseProgram, EMPTY_PROGRAM);
  }

  /**
   * `POST /api/v1/admin/livetv/guide/refresh` → refresh EPG data, returns the
   * count of programmes imported.
   */
  async refreshGuide(daysAhead?: number): Promise<number> {
    const { programs } = await this.client.post<{ programs: number }>(
      '/api/v1/admin/livetv/guide/refresh',
      daysAhead !== undefined ? { days_ahead: daysAhead } : undefined,
    );
    return typeof programs === 'number' ? programs : 0;
  }

  // ── Recordings ─────────────────────────────────────────────────────────────

  /**
   * `GET /api/v1/admin/livetv/recordings` → unwraps `{ recordings }`.
   * Optional `status` filter query param.
   */
  async listRecordings(params?: { status?: string }): Promise<Recording[]> {
    const query: Record<string, string> = {};
    if (params?.status) query.status = params.status;
    const { recordings } = await this.client.get<{ recordings: unknown }>(
      '/api/v1/admin/livetv/recordings',
      query,
    );
    return listOf(recordings, normaliseRecording);
  }

  /** `GET /api/v1/admin/livetv/recordings/{id}` → unwraps `{ recording }`. */
  async getRecording(id: string): Promise<Recording> {
    const { recording } = await this.client.get<{ recording: unknown }>(
      `/api/v1/admin/livetv/recordings/${encodeURIComponent(id)}`,
    );
    return oneOr(recording, normaliseRecording, EMPTY_RECORDING);
  }

  /** `POST /api/v1/admin/livetv/recordings` → schedule a manual recording, unwraps `{ recording }`. */
  async createRecording(data: CreateRecordingInput): Promise<Recording> {
    const { recording } = await this.client.post<{ recording: unknown }>(
      '/api/v1/admin/livetv/recordings',
      data,
    );
    return oneOr(recording, normaliseRecording, EMPTY_RECORDING);
  }

  /** `DELETE /api/v1/admin/livetv/recordings/{id}`. */
  deleteRecording(id: string): Promise<{ success: boolean }> {
    return this.client.delete<{ success: boolean }>(
      `/api/v1/admin/livetv/recordings/${encodeURIComponent(id)}`,
    );
  }

  /** `GET /api/v1/admin/livetv/recordings/upcoming?limit=` → unwraps `{ recordings }`. */
  async listUpcoming(limit = 10): Promise<Recording[]> {
    const { recordings } = await this.client.get<{ recordings: unknown }>(
      '/api/v1/admin/livetv/recordings/upcoming',
      { limit: String(limit) },
    );
    return listOf(recordings, normaliseRecording);
  }

  /** `GET /api/v1/admin/livetv/recordings/series/{seriesId}` → unwraps `{ recordings }`. */
  async listBySeries(seriesId: string): Promise<Recording[]> {
    const { recordings } = await this.client.get<{ recordings: unknown }>(
      `/api/v1/admin/livetv/recordings/series/${encodeURIComponent(seriesId)}`,
    );
    return listOf(recordings, normaliseRecording);
  }

  // ── Series Rules ─────────────────────────────────────────────────────────────

  /** `GET /api/v1/admin/livetv/series-rules` → unwraps `{ rules }`. */
  async listSeriesRules(): Promise<SeriesRule[]> {
    const { rules } = await this.client.get<{ rules: unknown }>(
      '/api/v1/admin/livetv/series-rules',
    );
    return listOf(rules, normaliseSeriesRule);
  }

  /** `GET /api/v1/admin/livetv/series-rules/{id}` → unwraps `{ rule }`. */
  async getSeriesRule(id: string): Promise<SeriesRule> {
    const { rule } = await this.client.get<{ rule: unknown }>(
      `/api/v1/admin/livetv/series-rules/${encodeURIComponent(id)}`,
    );
    return oneOr(rule, normaliseSeriesRule, EMPTY_SERIES_RULE);
  }

  /** `POST /api/v1/admin/livetv/series-rules` → create an auto-DVR rule, unwraps `{ rule }`. */
  async createSeriesRule(data: CreateSeriesRuleInput): Promise<SeriesRule> {
    const { rule } = await this.client.post<{ rule: unknown }>(
      '/api/v1/admin/livetv/series-rules',
      data,
    );
    return oneOr(rule, normaliseSeriesRule, EMPTY_SERIES_RULE);
  }

  /** `PUT /api/v1/admin/livetv/series-rules/{id}` → update a rule, unwraps `{ rule }`. */
  async updateSeriesRule(id: string, data: Partial<SeriesRule>): Promise<SeriesRule> {
    const { rule } = await this.client.put<{ rule: unknown }>(
      `/api/v1/admin/livetv/series-rules/${encodeURIComponent(id)}`,
      data,
    );
    return oneOr(rule, normaliseSeriesRule, EMPTY_SERIES_RULE);
  }

  /** `DELETE /api/v1/admin/livetv/series-rules/{id}`. */
  deleteSeriesRule(id: string): Promise<{ success: boolean }> {
    return this.client.delete<{ success: boolean }>(
      `/api/v1/admin/livetv/series-rules/${encodeURIComponent(id)}`,
    );
  }
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). This module's namespace carries these REGISTERED
 * routes it does not yet issue — each maps to a live handler, so ALL are
 * PLANNED; none are dead:
 *   GET /api/v1/admin/livetv/channels/{id}/stream → src/Server/Http/Controllers/Admin/AdminLiveTvController.php:365 (`streamChannel`) — channel preview stream.
 *   PUT /api/v1/admin/livetv/channels/{id} → AdminLiveTvController.php:315 (`updateChannel`) — channel edit form; this module lists/creates/toggles channels but never edits one.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
