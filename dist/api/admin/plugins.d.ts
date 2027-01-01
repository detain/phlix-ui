/**
 * AdminPluginsApi (U6) — typed wrapper over the admin plugin-management endpoints, incl. settings schemas and secret status.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import type { ApiClient } from '../client';
/**
 * AdminPluginsApi (U6) — typed wrapper over the admin plugin-management endpoints
 * (`/api/v1/admin/plugins/*`), shipped by `PluginAdminController` (S6). Covers the
 * full lifecycle: list, detail (with the manifest settings schema for rendering a
 * configure form), install-by-URL, enable/disable, uninstall, and a settings save
 * that validates against the manifest and masks secrets.
 *
 * Contract notes (traced from the S6 worklog + the server source, not assumed):
 *  - `GET /plugins` → `{ plugins: [...] }`; each row carries identity + `enabled`.
 *  - `GET /plugins/{name}` → `{ plugin: { ...identity, settings_schema, settings } }`.
 *    `settings_schema` is `{ key: { type, required, secret, label, description,
 *    default? } }` — `default` is present ONLY when the manifest declares one (so
 *    the UI can tell "no default" from "default null"). `settings` is `{ key:
 *    value }` with every `secret:true` value replaced by the mask sentinel `***`,
 *    so it CANNOT distinguish a configured secret from an empty one —
 *    `secret_status` is the only thing that can.
 *  - `POST /plugins/install` `{ url }` → `202 { job: { id, kind, state } }`
 *    (async since S-server-plugins-06 — the download/extract/Composer legs run
 *    on the plugin-auto-update worker seat). Only the cheap enqueue-time
 *    validation is synchronous: a `400` with a `{ code }` the UI surfaces (see
 *    {@link pluginErrorCode}); the outcome arrives via {@link
 *    AdminPluginsApi.jobStatus}.
 *  - `POST /plugins/{name}/enable` / `/disable` → `200`.
 *  - `DELETE /plugins/{name}` → `200 {uninstalled, name}` (uninstall; the
 *    current server confirms with a body — the client's 204 short-circuit
 *    resolves `undefined` only if a server ever reverts to a content-less 204).
 *  - `PUT /plugins/{name}/settings` `{ settings: {...} }` → validates unknown keys
 *    / type mismatches (`400 plugin.settings.validation_failed` with
 *    `{ errors: { key: msg } }`), MERGES the accepted keys over the stored
 *    settings, and returns the refreshed masked detail. SECRET RULE: a secret
 *    submitted as the `***` mask sentinel is treated as unchanged and is NOT
 *    overwritten. The configure forms do not rely on that round-trip: they start
 *    secret inputs EMPTY and omit a blank secret from the payload entirely, so
 *    the mask never enters the DOM and the stored value survives untouched.
 */
/** The mask sentinel the server substitutes for every `secret:true` value. */
export declare const PLUGIN_SECRET_MASK = "***";
/** One settings-schema descriptor projected from the plugin manifest. */
export interface PluginSettingDescriptor {
    /** Manifest type vocabulary: `string` | `int`/`integer` | `bool`/`boolean` | `number`/`float` | `array` | `object`. */
    type: string;
    required: boolean;
    secret: boolean;
    label: string;
    description: string;
    /** Present ONLY when the manifest declares a default (distinguish "no default" from "default null"). */
    default?: unknown;
    /** Optional "where to get this value" URL (from the manifest or the server field-help overlay). */
    link?: string;
    /** Optional anchor text for {@link link}; defaults to a generic label in the UI. */
    link_text?: string;
    /**
     * OPTIONAL disclosure tier, mirroring the server-settings schema `tier`
     * keyword (plan §3.2/§3.3). A manifest or field-help overlay that predates the
     * concept simply omits it, and the UI treats a missing tier as `standard`.
     */
    tier?: 'standard' | 'advanced';
}
/** The manifest settings schema: one descriptor per setting key. */
export type PluginSettingsSchema = Record<string, PluginSettingDescriptor>;
/** Current (masked) setting values: secrets are replaced by {@link PLUGIN_SECRET_MASK}. */
export type PluginSettings = Record<string, unknown>;
/**
 * Per-secret "is it set?" status: whether a non-empty value is stored and its
 * character length (never the value itself). Lets the configure form tell a set
 * secret from an unset one and render a length-appropriate row of dots.
 *
 * Structurally identical to the server-settings {@link SecretStatus} — both
 * mirror the one server-side shape (`SettingsMasker::secretStatus()`), which the
 * plugin detail endpoint emits under the snake_case key `secret_status` and the
 * settings endpoint under `secretStatus`.
 */
export interface PluginSecretStatus {
    set: boolean;
    length: number;
}
/** Map of secret setting key → {@link PluginSecretStatus} (only secret keys appear). */
export type PluginSecretStatusMap = Record<string, PluginSecretStatus>;
/** A plugin row as returned by the list endpoint. */
export interface Plugin {
    id?: string | number;
    name: string;
    version: string;
    type: string;
    enabled: boolean;
    installed_at?: string;
    [key: string]: unknown;
}
/** A plugin's detail: identity + the manifest settings schema + masked values. */
export interface PluginDetail extends Plugin {
    settings_schema: PluginSettingsSchema;
    settings: PluginSettings;
    /** Per-secret set/length status (secret keys only); absent on older servers. */
    secret_status?: PluginSecretStatusMap;
    /** Optional redirect URL for OAuth-style plugins. */
    redirect_url?: string;
}
/**
 * One plugin entry from a catalog's `plugins.json`, annotated by the server
 * with whether it is already installed (and enabled). `name` is the manifest
 * name used to cross-reference the installed list; `repo` is the URL passed to
 * the install endpoint.
 */
export interface CatalogPlugin {
    name: string;
    title: string;
    type: string;
    summary: string;
    description: string;
    repo: string;
    author: string;
    tags: string[];
    installed: boolean;
    enabled: boolean;
}
/** One fetched catalog: its source URL, display name, and plugin entries. */
export interface Catalog {
    source: string;
    name: string;
    plugins: CatalogPlugin[];
}
/** A catalog source that could not be fetched/parsed. */
export interface CatalogError {
    source: string;
    error: string;
}
/**
 * One selectable catalog release-channel option (S27), as emitted by the
 * server's `channelInfo()`. `advanced:true` + the `description` flag the `dev`
 * channel as opt-in so the admin UI can gate it clearly; the description is the
 * server-side source of truth for WHY `dev` differs (it tracks the moving
 * `master` branch, and per-entry pin+checksum verification still gates every
 * install regardless of channel).
 */
export interface CatalogChannelOption {
    /** The wire value to PUT back: `stable` | `dev`. */
    value: string;
    /** Human label, e.g. `Stable (recommended)` / `Development (advanced)`. */
    label: string;
    /** Server-authored explanation of what the channel does (opt-in warning for `dev`). */
    description: string;
    /** True for opt-in / advanced channels (`dev`) — the UI marks these prominently. */
    advanced: boolean;
}
/**
 * The catalog release-channel state: the currently-selected channel plus the
 * option metadata to render (S27). Returned by both `GET` and `PUT
 * /plugins/catalog/channel`, and embedded in the catalog `index()` response
 * under `channel`.
 */
export interface CatalogChannelInfo {
    /** The active channel value (`stable` default | `dev`). */
    channel: string;
    /** Every selectable channel with its label/description/advanced metadata. */
    options: CatalogChannelOption[];
}
/** The aggregated catalog response across every configured source. */
export interface CatalogResponse {
    /** The immutable default catalog source (cannot be removed). */
    default_source: string;
    /** Every configured source URL (default first, then operator extras). */
    sources: string[];
    /** Successfully fetched catalogs. */
    catalogs: Catalog[];
    /** Per-source fetch/parse failures (so the UI can show them inline). */
    errors: CatalogError[];
    /** The catalog release-channel state (S27); absent on older servers. */
    channel?: CatalogChannelInfo;
}
/**
 * One plugin's update status, as returned by the updates endpoint. `latest_version`
 * is `null` when it can't be determined (e.g. no source or a check error);
 * `update_available` is the server's verdict (installed < latest). `checkable` is
 * `false` for plugins with no update source (built-ins / manual installs without a
 * resolvable repo), and `error` carries a per-plugin check failure message.
 */
export interface PluginUpdate {
    name: string;
    installed_version: string;
    latest_version: string | null;
    update_available: boolean;
    repo: string | null;
    checkable: boolean;
    error: string | null;
}
/** The aggregated update-check response: the auto-update flag + per-plugin rows. */
export interface UpdateCheckResponse {
    auto_update: boolean;
    /** Count of plugins with an update available (server-computed convenience). */
    available: number;
    updates: PluginUpdate[];
}
/**
 * The kind of a queued plugin job — the server's
 * `PluginInstallJobRepository::KIND_*` vocabulary. `install` is enqueued by
 * {@link AdminPluginsApi.install}, `update` by {@link AdminPluginsApi.updatePlugin},
 * `update_all` by {@link AdminPluginsApi.updateAll}.
 */
export type PluginJobKind = 'install' | 'update' | 'update_all';
/**
 * A plugin job's state. It walks `queued → running → done|failed`
 * (`PluginInstallJobRepository::markRunning/markDone/markFailed`); every
 * enqueue response carries `queued`, and only `done`/`failed` are terminal.
 */
export type PluginJobState = 'queued' | 'running' | 'done' | 'failed';
/**
 * The `202` body of {@link AdminPluginsApi.install}, {@link
 * AdminPluginsApi.updatePlugin} and {@link AdminPluginsApi.updateAll} — the
 * job receipt (S-server-plugins-06: the blocking legs run on the
 * plugin-auto-update worker seat, so the request only acknowledges the queue).
 * Poll {@link AdminPluginsApi.jobStatus} with `job.id` for the outcome.
 */
export interface PluginJobQueuedResult {
    job: {
        id: string;
        kind: PluginJobKind;
        state: PluginJobState;
    };
}
/**
 * What a DONE job did — the information the pre-async endpoints returned
 * inline. An `install`/`update` carries `plugin` (the manifest that landed);
 * an `update_all` carries the per-plugin `updated`/`failed` lists. `null`
 * while the job has not finished; `{}` when a done row's result was stored
 * empty or malformed (the server degrades rather than propagating a string).
 */
export interface PluginJobResult {
    plugin?: {
        name: string;
        version: string;
    };
    updated?: Array<{
        name: string;
        from: string;
        to: string;
    }>;
    failed?: Array<{
        name: string;
        error: string;
    }>;
}
/**
 * One plugin-job row from {@link AdminPluginsApi.jobStatus}. On a terminal
 * state read `result` (done) or `error` (failed — the message that used to
 * ride the inline `404`/`422` envelopes).
 */
export interface PluginJob {
    id: string;
    kind: PluginJobKind;
    state: PluginJobState;
    result: PluginJobResult | null;
    error: string | null;
    requested_by: string | null;
    queued_at: string | null;
    started_at: string | null;
    completed_at: string | null;
}
/**
 * The `200` body of {@link AdminPluginsApi.enable} / {@link AdminPluginsApi.disable} —
 * the toggled plugin's identity plus the state the server just applied.
 */
export interface PluginToggleResult {
    plugin: {
        name: string;
        enabled: boolean;
    };
}
/**
 * The body of {@link AdminPluginsApi.uninstall} — the server's removal
 * confirmation (`200 {uninstalled, name}` in the current server source; the
 * empty 204 path in the client resolves to `undefined`).
 */
export interface PluginUninstallResult {
    uninstalled: boolean;
    name: string;
}
/**
 * Coerce the raw `settings_schema` payload into a {@link PluginSettingsSchema}
 * (ui-admin-011). The pre-fix shape guarded only that the container was an
 * object and then typed it `Record<string, PluginSettingDescriptor>` whole, so
 * every descriptor's FLOWED UNVALIDATED. Entries that are not records are
 * dropped; every surviving entry is narrowed field by field.
 */
export declare function normaliseSettingsSchema(raw: unknown): PluginSettingsSchema;
/**
 * Coerce the raw `channel` payload into a well-typed {@link CatalogChannelInfo},
 * defending every field so a malformed / older-server response degrades to the
 * safe `stable` default with no options rather than throwing. Options that lack
 * a `value` are dropped.
 */
export declare function normaliseChannelInfo(raw: unknown): CatalogChannelInfo;
/**
 * The server error `code` carried by a failed install / settings save (e.g.
 * `plugin.install_failed`, `plugin.invalid_url`, `plugin.settings.validation_failed`).
 * Returns `null` when the thrown error is not an {@link ApiError} or carries no
 * `code`. Lets the UI map a code to a helpful message instead of the generic text.
 */
export declare function pluginErrorCode(e: unknown): string | null;
/**
 * The per-field validation errors carried by a `400
 * plugin.settings.validation_failed` (`{ errors: { key: message } }`). Returns an
 * empty map when the error is not that shape — so the caller can always iterate.
 */
export declare function pluginValidationErrors(e: unknown): Record<string, string>;
export declare class AdminPluginsApi {
    private readonly client;
    constructor(client: ApiClient);
    /** `GET /api/v1/admin/plugins` → unwraps `{ plugins }` (defended to `[]`). */
    list(): Promise<Plugin[]>;
    /** `GET /api/v1/admin/plugins/{name}` → unwraps `{ plugin }` (schema + masked settings + secret status). */
    get(name: string): Promise<PluginDetail>;
    /**
     * `POST /api/v1/admin/plugins/install` `{ url }` → `202 { job: { id, kind,
     * state } }` (S-server-plugins-06: the download/extract/Composer legs run on
     * the plugin-auto-update worker seat, never on this request). Only the cheap
     * enqueue-time validation is synchronous: a `400`
     * (`plugin.url.required` / `plugin.url.invalid_scheme` / `plugin.url.blocked`)
     * surfaces as an {@link ApiError}; read its `{ code }` with {@link
     * pluginErrorCode}. The terminal outcome arrives on the job — poll {@link
     * jobStatus} with the returned id.
     */
    install(url: string): Promise<PluginJobQueuedResult>;
    /** `POST /api/v1/admin/plugins/{name}/enable` → `200`. */
    enable(name: string): Promise<PluginToggleResult>;
    /** `POST /api/v1/admin/plugins/{name}/disable` → `200`. */
    disable(name: string): Promise<PluginToggleResult>;
    /** `DELETE /api/v1/admin/plugins/{name}` → `200 {uninstalled, name}` (uninstall). */
    uninstall(name: string): Promise<PluginUninstallResult>;
    /**
     * `GET /api/v1/admin/plugins/catalog` → the aggregated catalog across every
     * configured source, each entry annotated with `installed`/`enabled`. All
     * arrays are defended so a malformed payload degrades to empty rather than
     * throwing on `.map`.
     */
    catalog(): Promise<CatalogResponse>;
    /**
     * `POST /api/v1/admin/plugins/catalog/sources` `{ url }` → the updated source
     * list. A `400 plugin.catalog.url.invalid` (bad scheme) surfaces as an
     * {@link ApiError}; read its `{ code }` with {@link pluginErrorCode}.
     */
    addCatalogSource(url: string): Promise<string[]>;
    /**
     * `DELETE /api/v1/admin/plugins/catalog/sources?url=…` → the updated source
     * list. The URL travels on the query string because the browser's DELETE
     * carries no body. The default source cannot be removed (server no-op).
     */
    removeCatalogSource(url: string): Promise<string[]>;
    /**
     * `GET /api/v1/admin/plugins/updates` → the per-plugin update status across the
     * installed set, plus the `auto_update` flag and an `available` count. All
     * arrays/shapes are defended so a malformed payload degrades to empty rather
     * than throwing on `.map`.
     */
    checkUpdates(): Promise<UpdateCheckResponse>;
    /**
     * `POST /api/v1/admin/plugins/{name}/update` → `202 { job: { id, kind, state } }`
     * (S-server-plugins-06: the update runs on the plugin-auto-update worker
     * seat). The old inline 404/422 failure envelopes are GONE — a plugin that
     * is in no configured catalog, or whose install fails, now surfaces as the
     * job's terminal `failed` state with the message on its row. Poll {@link
     * jobStatus} with the returned id for the outcome.
     */
    updatePlugin(name: string): Promise<PluginJobQueuedResult>;
    /**
     * `POST /api/v1/admin/plugins/updates/apply` → `202 { job: { id, kind, state } }`
     * — ONE job for every available update (S-server-plugins-06; the whole-fleet
     * pass used to run inline on the HTTP worker). The `{ updated, failed }`
     * summary the pre-async endpoint returned inline now lands on the job's
     * `result` once it reaches `done`; poll {@link jobStatus}.
     */
    updateAll(): Promise<PluginJobQueuedResult>;
    /**
     * `GET /api/v1/admin/plugins/jobs/{id}` → unwraps `{ job }` (or `null` for a
     * malformed body). The async companion to {@link install} / {@link
     * updatePlugin} / {@link updateAll}: `state` walks `queued → running →
     * done|failed`; on `done` the `result` carries what the job did, on `failed`
     * the `error` carries the message that used to ride the inline 4xx envelope.
     * An unknown id rejects as a `404 not_found` {@link ApiError} — the same
     * unwrap law as `scanStatus` in `libraries.ts`.
     */
    jobStatus(id: string): Promise<PluginJob | null>;
    /** `GET /api/v1/admin/plugins/auto-update` → unwraps the `auto_update` flag. */
    getAutoUpdate(): Promise<boolean>;
    /**
     * `PUT /api/v1/admin/plugins/auto-update` `{ enabled }` → the persisted flag.
     * Returns the server's `auto_update` (so the UI binds to the confirmed value).
     */
    setAutoUpdate(enabled: boolean): Promise<boolean>;
    /**
     * `GET /api/v1/admin/plugins/catalog/channel` (S27) → the selected catalog
     * release channel plus its option metadata. The response is defended to the
     * safe `stable` default so an older server (no such endpoint / no `channel`
     * key) degrades gracefully.
     */
    getChannel(): Promise<CatalogChannelInfo>;
    /**
     * `PUT /api/v1/admin/plugins/catalog/channel` `{ channel }` (S27) → the
     * persisted channel + options. The server normalises anything that is not
     * `dev` back to `stable`, so the UI binds to the confirmed value it returns.
     * A `400 plugin.catalog.channel.invalid` surfaces as an {@link ApiError}.
     */
    setChannel(channel: string): Promise<CatalogChannelInfo>;
    /**
     * `PUT /api/v1/admin/plugins/{name}/settings` `{ settings }` → the refreshed
     * masked {@link PluginDetail}. Pass ONLY the keys the admin changed; a secret
     * left at the `***` mask is preserved server-side (omit it, or send `***`).
     * A `400 plugin.settings.validation_failed` surfaces as an {@link ApiError} —
     * read its per-field map with {@link pluginValidationErrors}.
     */
    updateSettings(name: string, settings: PluginSettings): Promise<PluginDetail>;
    /**
     * `POST /api/v1/admin/plugins/{name}/test` `{ settings }` → tests credentials
     * and returns `{ success: boolean; message: string }`.
     *
     * Pass the settings the admin has TYPED, using the same rules as
     * {@link updateSettings}: only the changed keys, and a secret only when a new
     * value was actually entered. An untouched secret must be OMITTED — never sent
     * as {@link PLUGIN_SECRET_MASK}, which the plugin would test as a literal
     * credential. The server instantiates the plugin entry with its *persisted*
     * settings before calling `testCredentials()` (`PluginLoader::getEntryInstance()`
     * → `applyPersistedSettings()`), so an omitted secret is still available to the
     * plugin under test; the submitted map is the delta layered on top.
     *
     * `settings` is deliberately `unknown`-valued rather than string-valued:
     * booleans and numbers must reach the plugin as their real JSON types, not as
     * `"true"`/`"30"`, or a plugin that type-checks its own config sees the wrong
     * shape.
     *
     * Failure modes worth distinguishing at the call site:
     *  - `501 plugin.test_not_supported` — the plugin implements no
     *    `testCredentials()` method. That is a capability gap, NOT a failed test,
     *    and must not be presented as "credentials are invalid".
     *  - `404 plugin.not_found` — no such installed plugin / entry class.
     * A plugin whose own test throws is mapped server-side to a normal
     * `200 { success: false, message }`, so a rejected promise always means the
     * request itself failed.
     *
     * SECURITY: the server scrubs every submitted credential out of `message`
     * before it is returned (`PluginAdminController::redactSubmittedSecrets()`),
     * because a plugin's exception text routinely embeds a request URI carrying
     * the API key. Do not log this response, and render `message` only in the
     * result line the admin asked for.
     */
    testCredentials(name: string, settings: Record<string, unknown>): Promise<{
        success: boolean;
        message: string;
    }>;
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). The one route this module used to leave unissued,
 *   GET /api/v1/admin/plugins/jobs/{id} → src/Server/Http/Routes/AdminRoutes.php:153 (`jobStatus`) — queued install/update job poll, the async companion to POST install/update/apply (new in regen #40),
 * is NOW ISSUED by {@link AdminPluginsApi.jobStatus} (S-admin-003,
 * S-server-plugins-06 pre-async cure: install/update/apply answer `202 {job}`
 * and this poll carries their outcome). The module issues every registered
 * plugin route; none remain planned-but-unissued, none are dead.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
