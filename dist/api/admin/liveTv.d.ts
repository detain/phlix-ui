/**
 * Live TV admin endpoints — tuner, channel, program, recording and series-rule shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { ApiClient } from '../client';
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
    enabled: boolean | number;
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
    enabled: boolean | number;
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
    enabled: boolean | number;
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
export declare class AdminLiveTvApi {
    private readonly client;
    constructor(client: ApiClient);
    /** `GET /api/v1/admin/livetv/tuners` → unwraps `{ tuners }`. */
    listTuners(): Promise<Tuner[]>;
    /** `GET /api/v1/admin/livetv/tuners/{id}` → unwraps `{ tuner }`. */
    getTuner(id: string): Promise<Tuner>;
    /** `GET /api/v1/admin/livetv/tuners/scan` → discover tuners, unwraps `{ tuners }`. */
    scanTuners(): Promise<Tuner[]>;
    /** `PUT /api/v1/admin/livetv/tuners/{id}` → update name / enabled, unwraps `{ tuner }`. */
    updateTuner(id: string, data: TunerUpdate): Promise<Tuner>;
    /** `DELETE /api/v1/admin/livetv/tuners/{id}`. */
    deleteTuner(id: string): Promise<{
        success: boolean;
    }>;
    /** `GET /api/v1/admin/livetv/channels` → unwraps `{ channels }`. */
    listChannels(): Promise<Channel[]>;
    /** `GET /api/v1/admin/livetv/channels/{id}` → unwraps `{ channel }`. */
    getChannel(id: string): Promise<Channel>;
    /**
     * `GET /api/v1/admin/livetv/guide` → unwraps `{ programs }`.
     * Optional `channel_id`, `from`, `to` (Unix-second) query params.
     */
    listGuide(params?: GuideParams): Promise<Program[]>;
    /** `GET /api/v1/admin/livetv/guide/programs/{id}` → unwraps `{ program }`. */
    getProgram(id: string): Promise<Program>;
    /**
     * `POST /api/v1/admin/livetv/guide/refresh` → refresh EPG data, returns the
     * count of programmes imported.
     */
    refreshGuide(daysAhead?: number): Promise<number>;
    /**
     * `GET /api/v1/admin/livetv/recordings` → unwraps `{ recordings }`.
     * Optional `status` filter query param.
     */
    listRecordings(params?: {
        status?: string;
    }): Promise<Recording[]>;
    /** `GET /api/v1/admin/livetv/recordings/{id}` → unwraps `{ recording }`. */
    getRecording(id: string): Promise<Recording>;
    /** `POST /api/v1/admin/livetv/recordings` → schedule a manual recording, unwraps `{ recording }`. */
    createRecording(data: CreateRecordingInput): Promise<Recording>;
    /** `DELETE /api/v1/admin/livetv/recordings/{id}`. */
    deleteRecording(id: string): Promise<{
        success: boolean;
    }>;
    /** `GET /api/v1/admin/livetv/recordings/upcoming?limit=` → unwraps `{ recordings }`. */
    listUpcoming(limit?: number): Promise<Recording[]>;
    /** `GET /api/v1/admin/livetv/recordings/series/{seriesId}` → unwraps `{ recordings }`. */
    listBySeries(seriesId: string): Promise<Recording[]>;
    /** `GET /api/v1/admin/livetv/series-rules` → unwraps `{ rules }`. */
    listSeriesRules(): Promise<SeriesRule[]>;
    /** `GET /api/v1/admin/livetv/series-rules/{id}` → unwraps `{ rule }`. */
    getSeriesRule(id: string): Promise<SeriesRule>;
    /** `POST /api/v1/admin/livetv/series-rules` → create an auto-DVR rule, unwraps `{ rule }`. */
    createSeriesRule(data: CreateSeriesRuleInput): Promise<SeriesRule>;
    /** `PUT /api/v1/admin/livetv/series-rules/{id}` → update a rule, unwraps `{ rule }`. */
    updateSeriesRule(id: string, data: Partial<SeriesRule>): Promise<SeriesRule>;
    /** `DELETE /api/v1/admin/livetv/series-rules/{id}`. */
    deleteSeriesRule(id: string): Promise<{
        success: boolean;
    }>;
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
