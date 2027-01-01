/**
 * AdminPluginsApi (U6) — typed wrapper over the admin plugin-management endpoints, incl. settings schemas and secret status.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ApiError } from '../client';
import type { ApiClient } from '../client';
import { asArray, asRecord, asStringArray, isRecord } from './internal/boundaries';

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
export const PLUGIN_SECRET_MASK = '***';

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
  job: { id: string; kind: PluginJobKind; state: PluginJobState };
}

/**
 * What a DONE job did — the information the pre-async endpoints returned
 * inline. An `install`/`update` carries `plugin` (the manifest that landed);
 * an `update_all` carries the per-plugin `updated`/`failed` lists. `null`
 * while the job has not finished; `{}` when a done row's result was stored
 * empty or malformed (the server degrades rather than propagating a string).
 */
export interface PluginJobResult {
  plugin?: { name: string; version: string };
  updated?: Array<{ name: string; from: string; to: string }>;
  failed?: Array<{ name: string; error: string }>;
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
  plugin: { name: string; enabled: boolean };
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
 * Coerce the raw `secret_status` payload into a well-typed map, dropping any
 * entry that is not a `{ set, length }` record. Mirrors `normaliseSecretStatus`
 * in `settings.ts` — same rules, different wire key.
 *
 * `set` is taken strictly (only a real `true` counts as configured) so a
 * malformed payload degrades to "not configured" rather than claiming a secret
 * exists when it may not; `length` falls back to 0.
 *
 * A server too old to emit `secret_status` yields `{}` — which the UI must read
 * as "unknown", NOT as "nothing is configured".
 */
function normalisePluginSecretStatus(raw: unknown): PluginSecretStatusMap {
  if (!isRecord(raw)) return {};
  const out: PluginSecretStatusMap = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    out[key] = {
      set: value.set === true,
      length: typeof value.length === 'number' && Number.isFinite(value.length) ? value.length : 0,
    };
  }
  return out;
}

/**
 * Coerce one raw settings-schema entry into a well-typed
 * {@link PluginSettingDescriptor}, or `null` if it is not a record at all.
 *
 * `required` and `secret` are taken with a STRICT `=== true` — the same arm
 * this file already uses for every other destructive-or-sensitive boolean
 * (`created === true`, `advanced === true`, `set === true`). That posture is
 * what makes this the cure rather than a reshuffle: `PluginsPage` renders the
 * configure form FROM these two flags, so `secret` selects the password input
 * and the omit-blank rule, and `required` draws the star. A plugin manifest
 * that declares `"secret": "yes"` or `"required": 1` previously flowed through
 * the container-only guard and read truthy in the template, arming the
 * secret-omission rule on a PLAIN field (which then drops the operator's
 * value from the save payload) and starring a non-required one. Both degrade
 * to `false`, the direction that cannot lose data.
 *
 * `type` falls back to `'string'` — the neutral control, so an unrecognised
 * manifest type renders a text input instead of matching no branch and
 * rendering nothing at all (a setting the operator cannot see cannot be set).
 * `label` falls back to the schema KEY so the field is always named.
 *
 * OPTIONALITY IS THE CONTRACT (ui-admin-044): `default`, `link`, `link_text`
 * and `tier` are copied ONLY when the wire carried them. `default` is
 * documented as "present ONLY when the manifest declares a default", which is
 * how the UI distinguishes "no default" from "default null" — writing
 * `undefined` under the key would erase exactly that distinction, since
 * `Object.hasOwn(d, 'default')` reads `true` for an explicit `undefined`.
 * `tier` is whitelisted: an unrecognised string degrades to the key being
 * omitted, which the page reads as `standard`.
 */
function normaliseSettingDescriptor(key: string, raw: unknown): PluginSettingDescriptor | null {
  if (!isRecord(raw)) return null;
  const tier = raw['tier'];
  const descriptor: PluginSettingDescriptor = {
    type: typeof raw['type'] === 'string' && raw['type'] !== '' ? raw['type'] : 'string',
    required: raw['required'] === true,
    secret: raw['secret'] === true,
    label: typeof raw['label'] === 'string' && raw['label'] !== '' ? raw['label'] : key,
    description: typeof raw['description'] === 'string' ? raw['description'] : '',
  };
  if (Object.hasOwn(raw, 'default')) descriptor.default = raw['default'];
  const link = raw['link'];
  if (typeof link === 'string' && link !== '') descriptor.link = link;
  const linkText = raw['link_text'];
  if (typeof linkText === 'string' && linkText !== '') descriptor.link_text = linkText;
  if (tier === 'standard' || tier === 'advanced') descriptor.tier = tier;
  return descriptor;
}

/**
 * Coerce the raw `settings_schema` payload into a {@link PluginSettingsSchema}
 * (ui-admin-011). The pre-fix shape guarded only that the container was an
 * object and then typed it `Record<string, PluginSettingDescriptor>` whole, so
 * every descriptor's FLOWED UNVALIDATED. Entries that are not records are
 * dropped; every surviving entry is narrowed field by field.
 */
export function normaliseSettingsSchema(raw: unknown): PluginSettingsSchema {
  const rec = asRecord(raw);
  const out: PluginSettingsSchema = {};
  for (const [key, value] of Object.entries(rec)) {
    const descriptor = normaliseSettingDescriptor(key, value);
    if (descriptor !== null) out[key] = descriptor;
  }
  return out;
}

/**
 * Coerce the raw `settings` payload into a {@link PluginSettings} map. Values
 * are deliberately NOT narrowed — a plugin's setting may legitimately be any
 * JSON type and the descriptor is what says which — but the CONTAINER is
 * rebuilt so a non-object degrades to `{}` rather than handing `null` or an
 * array to `Object.entries` downstream.
 */
function normalisePluginSettings(raw: unknown): PluginSettings {
  return { ...asRecord(raw) };
}

/**
 * Narrow one installed-plugin row (ui-admin-010). Returns `null` for anything
 * that is not a record naming a plugin, so `list()` cannot emit a row whose
 * `name` — the value every enable/disable/update POST and every `:key` in the
 * grid is built from — is `undefined`. `enabled` is coerced strictly, which is
 * the direction that cannot offer the operator an "enable" action on a plugin
 * the server already has running.
 */
function normalisePlugin(raw: unknown): Plugin | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw['name'] === 'string' ? raw['name'] : '';
  if (name === '') return null;
  return {
    ...raw,
    name,
    id: typeof raw['id'] === 'number' || typeof raw['id'] === 'string' ? raw['id'] : name,
    version: typeof raw['version'] === 'string' ? raw['version'] : '',
    type: typeof raw['type'] === 'string' ? raw['type'] : '',
    enabled: raw['enabled'] === true,
  };
}

/**
 * Narrow one catalog entry (ui-admin-010, `CatalogPlugin.tags`). `tags` is the
 * live hazard: the card template does `v-if="p.tags.length"` then
 * `p.tags.some(t => t.toLowerCase()…)` in the filter, so a `null`/non-array
 * wire value throws on `.length` and a numeric element throws on
 * `.toLowerCase()`. {@link asStringArray} drops both classes rather than
 * stringifying them into invented tags. `installed`/`enabled` are strict: a
 * drifted truthy `installed` would offer "Update" for a plugin that is not
 * there, and the theme-card badge reads `enabled`.
 */
function normaliseCatalogPlugin(raw: unknown): CatalogPlugin | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw['name'] === 'string' ? raw['name'] : '';
  if (name === '') return null;
  const title = typeof raw['title'] === 'string' && raw['title'] !== '' ? raw['title'] : name;
  return {
    name,
    title,
    type: typeof raw['type'] === 'string' ? raw['type'] : '',
    summary: typeof raw['summary'] === 'string' ? raw['summary'] : '',
    description: typeof raw['description'] === 'string' ? raw['description'] : '',
    repo: typeof raw['repo'] === 'string' ? raw['repo'] : '',
    author: typeof raw['author'] === 'string' ? raw['author'] : '',
    tags: asStringArray(raw['tags']),
    installed: raw['installed'] === true,
    enabled: raw['enabled'] === true,
  };
}

/** Narrow one fetched catalog, dropping entries that are not catalogs at all. */
function normaliseCatalog(raw: unknown): Catalog | null {
  if (!isRecord(raw)) return null;
  return {
    source: typeof raw['source'] === 'string' ? raw['source'] : '',
    name: typeof raw['name'] === 'string' ? raw['name'] : '',
    plugins: asArray(raw['plugins'])
      .map(normaliseCatalogPlugin)
      .filter((p): p is CatalogPlugin => p !== null),
  };
}

/** Narrow one catalog fetch failure. */
function normaliseCatalogError(raw: unknown): CatalogError | null {
  if (!isRecord(raw)) return null;
  return {
    source: typeof raw['source'] === 'string' ? raw['source'] : '',
    error: typeof raw['error'] === 'string' ? raw['error'] : '',
  };
}

/**
 * Narrow one update-status row (ui-admin-010). `latest_version` and `repo` are
 * nullable and are kept that way — the interface says `string | null`, so an
 * absent key must read as `null`, not as `''`, because `''` is a version
 * string a comparison could rank above a real one. `update_available` is the
 * server's verdict and is taken strictly, so a drifted truthy value cannot
 * inflate the badge count.
 */
function normalisePluginUpdate(raw: unknown): PluginUpdate | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw['name'] === 'string' ? raw['name'] : '';
  if (name === '') return null;
  const latest = raw['latest_version'];
  const repo = raw['repo'];
  return {
    name,
    installed_version: typeof raw['installed_version'] === 'string' ? raw['installed_version'] : '',
    latest_version: typeof latest === 'string' ? latest : null,
    update_available: raw['update_available'] === true,
    repo: typeof repo === 'string' ? repo : null,
    checkable: raw['checkable'] === true,
    error: typeof raw['error'] === 'string' ? raw['error'] : null,
  };
}

/** The default / safe fallback channel — the server's default too (S27). */
const CHANNEL_STABLE = 'stable';

/**
 * Coerce one raw channel option into a well-typed {@link CatalogChannelOption},
 * or `null` if it lacks a usable `value`. `advanced` is taken strictly (only a
 * real `true` counts) so a malformed payload degrades to "not advanced" — the
 * label/description simply fall back to safe strings.
 */
function normaliseChannelOption(raw: unknown): CatalogChannelOption | null {
  if (!isRecord(raw)) return null;
  const value = typeof raw.value === 'string' ? raw.value : '';
  if (value === '') return null;
  return {
    value,
    label: typeof raw.label === 'string' && raw.label !== '' ? raw.label : value,
    description: typeof raw.description === 'string' ? raw.description : '',
    advanced: raw.advanced === true,
  };
}

/**
 * Coerce the raw `channel` payload into a well-typed {@link CatalogChannelInfo},
 * defending every field so a malformed / older-server response degrades to the
 * safe `stable` default with no options rather than throwing. Options that lack
 * a `value` are dropped.
 */
export function normaliseChannelInfo(raw: unknown): CatalogChannelInfo {
  const rec = isRecord(raw) ? raw : {};
  const options = Array.isArray(rec.options)
    ? rec.options
        .map(normaliseChannelOption)
        .filter((o): o is CatalogChannelOption => o !== null)
    : [];
  const channel =
    typeof rec.channel === 'string' && rec.channel !== '' ? rec.channel : CHANNEL_STABLE;
  return { channel, options };
}

/**
 * The server error `code` carried by a failed install / settings save (e.g.
 * `plugin.install_failed`, `plugin.invalid_url`, `plugin.settings.validation_failed`).
 * Returns `null` when the thrown error is not an {@link ApiError} or carries no
 * `code`. Lets the UI map a code to a helpful message instead of the generic text.
 */
export function pluginErrorCode(e: unknown): string | null {
  if (!(e instanceof ApiError)) return null;
  const body = e.body;
  if (body && typeof body === 'object') {
    const code = (body as { code?: unknown }).code;
    if (typeof code === 'string') return code;
  }
  return null;
}

/**
 * The per-field validation errors carried by a `400
 * plugin.settings.validation_failed` (`{ errors: { key: message } }`). Returns an
 * empty map when the error is not that shape — so the caller can always iterate.
 */
export function pluginValidationErrors(e: unknown): Record<string, string> {
  if (!(e instanceof ApiError)) return {};
  const body = e.body;
  if (body && typeof body === 'object') {
    const errors = (body as { errors?: unknown }).errors;
    if (errors && typeof errors === 'object') {
      const out: Record<string, string> = {};
      for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
        out[key] = typeof value === 'string' ? value : String(value);
      }
      return out;
    }
  }
  return {};
}

export class AdminPluginsApi {
  constructor(private readonly client: ApiClient) {}

  /** `GET /api/v1/admin/plugins` → unwraps `{ plugins }` (defended to `[]`). */
  async list(): Promise<Plugin[]> {
    const { plugins } = await this.client.get<{ plugins: unknown }>(
      '/api/v1/admin/plugins',
    );
    // Per-row narrowing (ui-admin-010): the old `Array.isArray(...) ? plugins
    // : []` proved only the container, so every row flowed raw-cast to
    // `Plugin[]` — a `null` element reached the grid's `p.name` `:key`, and a
    // drifted truthy `enabled` rendered an enabled switch over a disabled
    // plugin. `asArray` drops non-records; `normalisePlugin` coerces the rest.
    return asArray(plugins)
      .map(normalisePlugin)
      .filter((p): p is Plugin => p !== null);
  }

  /** `GET /api/v1/admin/plugins/{name}` → unwraps `{ plugin }` (schema + masked settings + secret status). */
  async get(name: string): Promise<PluginDetail> {
    const { plugin } = await this.client.get<{ plugin: unknown }>(
      `/api/v1/admin/plugins/${encodeURIComponent(name)}`,
    );
    const rec = asRecord(plugin);
    // A malformed body (no `name`) degrades to an empty detail keyed by the
    // name the caller asked for, exactly as the pre-fix `...plugin` spread did
    // — the page still renders, with no settings rather than wrong settings.
    const base: Plugin = normalisePlugin(rec) ?? { name, version: '', type: '', enabled: false };
    return {
      ...rec,
      ...base,
      // Per-DESCRIPTOR validation (ui-admin-011): the guard used to stop at
      // `typeof settings_schema === 'object'`, so each descriptor's
      // `required`/`secret`/`type`/`label` reached the configure form
      // unvalidated — and those four flags ARE the form (password input,
      // omit-blank rule, required star, control kind).
      settings_schema: normaliseSettingsSchema(rec['settings_schema']),
      settings: normalisePluginSettings(rec['settings']),
      secret_status: normalisePluginSecretStatus(rec['secret_status']),
    };
  }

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
  install(url: string): Promise<PluginJobQueuedResult> {
    return this.client.post<PluginJobQueuedResult>('/api/v1/admin/plugins/install', { url });
  }

  /** `POST /api/v1/admin/plugins/{name}/enable` → `200`. */
  enable(name: string): Promise<PluginToggleResult> {
    return this.client.post<PluginToggleResult>(`/api/v1/admin/plugins/${encodeURIComponent(name)}/enable`);
  }

  /** `POST /api/v1/admin/plugins/{name}/disable` → `200`. */
  disable(name: string): Promise<PluginToggleResult> {
    return this.client.post<PluginToggleResult>(`/api/v1/admin/plugins/${encodeURIComponent(name)}/disable`);
  }

  /** `DELETE /api/v1/admin/plugins/{name}` → `200 {uninstalled, name}` (uninstall). */
  uninstall(name: string): Promise<PluginUninstallResult> {
    return this.client.delete<PluginUninstallResult>(`/api/v1/admin/plugins/${encodeURIComponent(name)}`);
  }

  /**
   * `GET /api/v1/admin/plugins/catalog` → the aggregated catalog across every
   * configured source, each entry annotated with `installed`/`enabled`. All
   * arrays are defended so a malformed payload degrades to empty rather than
   * throwing on `.map`.
   */
  async catalog(): Promise<CatalogResponse> {
    const res = await this.client.get<unknown>('/api/v1/admin/plugins/catalog');
    const rec = asRecord(res);
    return {
      default_source: typeof rec['default_source'] === 'string' ? rec['default_source'] : '',
      sources: asStringArray(rec['sources']),
      // Per-catalog and per-ENTRY narrowing (ui-admin-010): each array used to
      // be guarded only with `Array.isArray(...) ? … : []`, so a catalog whose
      // `plugins` held a `null` row — or a row whose `tags` held one — reached
      // the card grid, where `p.tags.length` and `tag.toLowerCase()` throw.
      catalogs: asArray(rec['catalogs'])
        .map(normaliseCatalog)
        .filter((c): c is Catalog => c !== null),
      errors: asArray(rec['errors'])
        .map(normaliseCatalogError)
        .filter((e): e is CatalogError => e !== null),
      channel: rec['channel'] !== undefined ? normaliseChannelInfo(rec['channel']) : undefined,
    };
  }

  /**
   * `POST /api/v1/admin/plugins/catalog/sources` `{ url }` → the updated source
   * list. A `400 plugin.catalog.url.invalid` (bad scheme) surfaces as an
   * {@link ApiError}; read its `{ code }` with {@link pluginErrorCode}.
   */
  async addCatalogSource(url: string): Promise<string[]> {
    const { sources } = await this.client.post<{ sources: string[] }>(
      '/api/v1/admin/plugins/catalog/sources',
      { url },
    );
    return Array.isArray(sources) ? sources : [];
  }

  /**
   * `DELETE /api/v1/admin/plugins/catalog/sources?url=…` → the updated source
   * list. The URL travels on the query string because the browser's DELETE
   * carries no body. The default source cannot be removed (server no-op).
   */
  async removeCatalogSource(url: string): Promise<string[]> {
    const { sources } = await this.client.delete<{ sources: string[] }>(
      `/api/v1/admin/plugins/catalog/sources?url=${encodeURIComponent(url)}`,
    );
    return Array.isArray(sources) ? sources : [];
  }

  /**
   * `GET /api/v1/admin/plugins/updates` → the per-plugin update status across the
   * installed set, plus the `auto_update` flag and an `available` count. All
   * arrays/shapes are defended so a malformed payload degrades to empty rather
   * than throwing on `.map`.
   */
  async checkUpdates(): Promise<UpdateCheckResponse> {
    const res = await this.client.get<unknown>('/api/v1/admin/plugins/updates');
    const rec = asRecord(res);
    const updates = asArray(rec['updates'])
      .map(normalisePluginUpdate)
      .filter((u): u is PluginUpdate => u !== null);
    return {
      auto_update: rec['auto_update'] === true,
      // Recomputed from the rows that survived narrowing when the wire count
      // is absent or unparseable: `available` drives the "N updates" badge,
      // and trusting a drifted count over the rows the UI can actually act on
      // is the same lie as the unvalidated rows themselves.
      available:
        typeof rec['available'] === 'number' && Number.isFinite(rec['available'])
          ? rec['available']
          : updates.length,
      updates,
    };
  }

  /**
   * `POST /api/v1/admin/plugins/{name}/update` → `202 { job: { id, kind, state } }`
   * (S-server-plugins-06: the update runs on the plugin-auto-update worker
   * seat). The old inline 404/422 failure envelopes are GONE — a plugin that
   * is in no configured catalog, or whose install fails, now surfaces as the
   * job's terminal `failed` state with the message on its row. Poll {@link
   * jobStatus} with the returned id for the outcome.
   */
  updatePlugin(name: string): Promise<PluginJobQueuedResult> {
    return this.client.post<PluginJobQueuedResult>(`/api/v1/admin/plugins/${encodeURIComponent(name)}/update`);
  }

  /**
   * `POST /api/v1/admin/plugins/updates/apply` → `202 { job: { id, kind, state } }`
   * — ONE job for every available update (S-server-plugins-06; the whole-fleet
   * pass used to run inline on the HTTP worker). The `{ updated, failed }`
   * summary the pre-async endpoint returned inline now lands on the job's
   * `result` once it reaches `done`; poll {@link jobStatus}.
   */
  updateAll(): Promise<PluginJobQueuedResult> {
    return this.client.post<PluginJobQueuedResult>('/api/v1/admin/plugins/updates/apply');
  }

  /**
   * `GET /api/v1/admin/plugins/jobs/{id}` → unwraps `{ job }` (or `null` for a
   * malformed body). The async companion to {@link install} / {@link
   * updatePlugin} / {@link updateAll}: `state` walks `queued → running →
   * done|failed`; on `done` the `result` carries what the job did, on `failed`
   * the `error` carries the message that used to ride the inline 4xx envelope.
   * An unknown id rejects as a `404 not_found` {@link ApiError} — the same
   * unwrap law as `scanStatus` in `libraries.ts`.
   */
  async jobStatus(id: string): Promise<PluginJob | null> {
    const { job } = await this.client.get<{ job: PluginJob | null }>(
      `/api/v1/admin/plugins/jobs/${encodeURIComponent(id)}`,
    );
    return job ?? null;
  }

  /** `GET /api/v1/admin/plugins/auto-update` → unwraps the `auto_update` flag. */
  async getAutoUpdate(): Promise<boolean> {
    const { auto_update } = await this.client.get<{ auto_update: boolean }>(
      '/api/v1/admin/plugins/auto-update',
    );
    return auto_update === true;
  }

  /**
   * `PUT /api/v1/admin/plugins/auto-update` `{ enabled }` → the persisted flag.
   * Returns the server's `auto_update` (so the UI binds to the confirmed value).
   */
  async setAutoUpdate(enabled: boolean): Promise<boolean> {
    const { auto_update } = await this.client.put<{ auto_update: boolean }>(
      '/api/v1/admin/plugins/auto-update',
      { enabled },
    );
    return auto_update === true;
  }

  /**
   * `GET /api/v1/admin/plugins/catalog/channel` (S27) → the selected catalog
   * release channel plus its option metadata. The response is defended to the
   * safe `stable` default so an older server (no such endpoint / no `channel`
   * key) degrades gracefully.
   */
  async getChannel(): Promise<CatalogChannelInfo> {
    const res = await this.client.get<Partial<CatalogChannelInfo>>(
      '/api/v1/admin/plugins/catalog/channel',
    );
    return normaliseChannelInfo(res);
  }

  /**
   * `PUT /api/v1/admin/plugins/catalog/channel` `{ channel }` (S27) → the
   * persisted channel + options. The server normalises anything that is not
   * `dev` back to `stable`, so the UI binds to the confirmed value it returns.
   * A `400 plugin.catalog.channel.invalid` surfaces as an {@link ApiError}.
   */
  async setChannel(channel: string): Promise<CatalogChannelInfo> {
    const res = await this.client.put<Partial<CatalogChannelInfo>>(
      '/api/v1/admin/plugins/catalog/channel',
      { channel },
    );
    return normaliseChannelInfo(res);
  }

  /**
   * `PUT /api/v1/admin/plugins/{name}/settings` `{ settings }` → the refreshed
   * masked {@link PluginDetail}. Pass ONLY the keys the admin changed; a secret
   * left at the `***` mask is preserved server-side (omit it, or send `***`).
   * A `400 plugin.settings.validation_failed` surfaces as an {@link ApiError} —
   * read its per-field map with {@link pluginValidationErrors}.
   */
  async updateSettings(name: string, settings: PluginSettings): Promise<PluginDetail> {
    const { plugin } = await this.client.put<{ plugin: unknown }>(
      `/api/v1/admin/plugins/${encodeURIComponent(name)}/settings`,
      { settings },
    );
    const rec = asRecord(plugin);
    const base: Plugin = normalisePlugin(rec) ?? { name, version: '', type: '', enabled: false };
    return {
      ...rec,
      ...base,
      // Same law as get(): the schema drives the re-rendered form, so it is
      // normalised per descriptor here too — a save response that re-labelled
      // a secret would otherwise arm the omit-blank rule on a plain field.
      settings_schema: normaliseSettingsSchema(rec['settings_schema']),
      settings: normalisePluginSettings(rec['settings']),
      // Same law as get(): a drifted truthy/falsey `set` (e.g. '0') must not
      // make a still-secret field look cleared — and an absent map must not
      // silently vanish, it normalises to the honest `{}` ("unknown").
      secret_status: normalisePluginSecretStatus(rec['secret_status']),
    };
  }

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
  async testCredentials(
    name: string,
    settings: Record<string, unknown>,
  ): Promise<{ success: boolean; message: string }> {
    const response = await this.client.post<{ success: boolean; message: string }>(
      `/api/v1/admin/plugins/${encodeURIComponent(name)}/test`,
      { settings },
    );
    return response;
  }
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
