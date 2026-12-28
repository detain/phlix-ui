/**
 * Admin settings endpoints — SettingMeta UI hints, save responses and secret-status shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';
import { ApiError } from '../errors';
import { DEFAULT_MESSAGES } from '../../i18n/messages';
import { isRecord } from './internal/boundaries';

/**
 * Metadata for a single setting, providing UI hints like labels, help text,
 * validation bounds, enum options, and whether changing the value requires a
 * service restart.
 *
 * Per-entry contract (phlix-ui-admin-055): `label`/`helpText`/`group` are
 * strings HERE because the {@link AdminSettingsApi.get} boundary coerces them —
 * the server may send explicit JSON nulls for all three.
 * AdminSettingsController::loadSchemaMeta() emits `$def['label'] ?? null` and
 * friends (phlix-server origin/master
 * src/Server/Http/Controllers/Admin/AdminSettingsController.php:314, :315,
 * :320), so null is live wire, and the 'schema named nothing' value at this
 * boundary is the empty string consumers already fall back on (`getLabel()`,
 * `groupOf()` in SettingsPage.vue), never a null that a cast would hide.
 */
export interface SettingMeta {
  label: string;
  helpText: string;
  helpLinks: Array<{ text: string; url: string }>;
  tier: 'standard' | 'advanced';
  group: string;
  /**
   * OPTIONAL human-readable caption for {@link group}. The server does not emit
   * this today — the UI derives a tab caption from the group key — but the field
   * is honoured when present so the server can become the single authority for
   * group captions without a UI change.
   */
  groupLabel?: string;
  enum: string[] | null;
  enumLabels: Record<string, string> | null;
  optionHelp: Record<string, string> | null;
  minimum: number | null;
  maximum: number | null;
  default: unknown;
  secret: boolean;
  restart: boolean;
}

/**
 * Sentinel the server substitutes for every `secret: true` value before it
 * leaves the process — the server-side constant is `SettingsMasker::MASK`.
 *
 * A secret's real value NEVER reaches the browser, so this is what
 * `settings[<secretKey>]` contains for a configured secret AND for an empty
 * one; {@link SettingsResponse.secretStatus} is the only way to tell them
 * apart. Re-submitting this exact string on a PUT is the server's "unchanged"
 * signal and is skipped rather than persisted.
 *
 * Identical by construction to {@link PLUGIN_SECRET_MASK} — both mirror the one
 * server constant. `settings.masker-parity.test.ts` asserts they stay in step.
 */
export const SETTINGS_SECRET_MASK = '***';

/**
 * Per-secret "is it actually set?" summary emitted alongside the masked
 * `settings` map, mirroring the server's `secretStatus()`.
 *
 * Carries no secret material: only whether a non-empty value is stored and how
 * many characters it has, so the UI can distinguish a configured secret from an
 * unconfigured one without ever receiving the value.
 */
export interface SecretStatus {
  set: boolean;
  length: number;
}

/**
 * Shape of the `GET /api/v1/admin/settings` response `data` envelope.
 *
 * `settings` is a flat map of dotted setting key → current value (mixed types),
 * with every `secret: true` key's value replaced by
 * {@link SETTINGS_SECRET_MASK}. `overridden` lists the keys whose value differs
 * from the env/config default (rendered with a "custom" badge). `types` maps
 * each key to its schema type (`bool` | `int` | `float` | `string`) so the UI
 * knows how to render + coerce — only entries with an actual string value are
 * kept. `meta` maps each key to its full metadata for rendering help, labels,
 * and validation hints — normalized entry by entry (phlix-ui-admin-011).
 * `secretStatus` is keyed by secret key only and says whether each one is
 * configured.
 */
export interface SettingsResponse {
  settings: Record<string, unknown>;
  overridden: string[];
  types: Record<string, string>;
  meta: Record<string, SettingMeta>;
  secretStatus: Record<string, SecretStatus>;
}

/**
 * Shape of the `PUT /api/v1/admin/settings` success `data` envelope. The save
 * response echoes the (re-resolved) settings + the new overridden list, but not
 * the `types` map (which never changes).
 */
export interface SettingsSaveResponse {
  settings: Record<string, unknown>;
  overridden: string[];
}

/**
 * Shape of the `POST /api/v1/admin/restart` reply — FLAT, no `data` envelope.
 *
 * Unlike the GET/PUT settings endpoints, `AdminRestartController::restart()`
 * never wraps: the success arm (phlix-server origin/master
 * src/Server/Http/Controllers/Admin/AdminRestartController.php:203-206) is
 * `{ success: true, message: 'Restart signal sent.' }` and every failure arm
 * (:154-201, :207-214) is `{ success: false, error, message }` under a 500.
 * phlix-ui-admin-009: the old reader unwrapped a phantom `{ data }` this
 * endpoint has never sent, so the UI always showed its own canned string
 * instead of the truth on the wire.
 */
export interface RestartServerResponse {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * AdminSettingsApi (RA.16) — typed wrapper over the admin server-settings
 * endpoints (`/api/v1/admin/settings`), ported 1:1 from the deleted React
 * `SettingsApi`. Reads the full grouped settings map (`get`) and persists a
 * partial set of changed key/value pairs (`save`).
 *
 * Both endpoints wrap their payload in the shared `{ success, data }` envelope;
 * the verbs unwrap `data` and defensively normalise the list/record fields so a
 * malformed payload degrades to empty rather than throwing. Non-2xx responses
 * (e.g. a 400 with per-field `errors`) surface as `ApiError` via the shared
 * client.
 */
export class AdminSettingsApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * `GET /api/v1/admin/settings` → unwraps
   * `{ data: { settings, overridden, types, meta, secretStatus } }`.
   *
   * `types` and `meta` are normalized PER ENTRY (phlix-ui-admin-011), the same
   * discipline the sibling `secretStatus` already applied: server-shape drift
   * (nulls, nested objects, non-strings) degrades to safe defaults instead of
   * flowing through a container cast into typed consumers.
   *
   * A server too old to emit `secretStatus` yields `{}`, which the UI reads as
   * "unknown" rather than "not configured".
   */
  async get(): Promise<SettingsResponse> {
    const { data } = await this.client.get<{ data: Partial<SettingsResponse> }>(
      '/api/v1/admin/settings',
    );
    return {
      settings: isRecord(data?.settings) ? data.settings : {},
      overridden: Array.isArray(data?.overridden) ? data.overridden : [],
      types: normaliseTypes(data?.types),
      meta: normaliseMeta(data?.meta),
      secretStatus: normaliseSecretStatus(data?.secretStatus),
    };
  }

  /**
   * `PUT /api/v1/admin/settings` → unwraps `{ data: { settings, overridden } }`.
   *
   * @param settings - A map of only the changed setting key → coerced value
   *   (bool/int/float/string). The controller validates + persists them.
   */
  async save(settings: Record<string, unknown>): Promise<SettingsSaveResponse> {
    const { data } = await this.client.put<{ data: Partial<SettingsSaveResponse> }>(
      '/api/v1/admin/settings',
      { settings },
    );
    return {
      settings: isRecord(data?.settings) ? data.settings : {},
      overridden: Array.isArray(data?.overridden) ? data.overridden : [],
    };
  }

  /**
   * `POST /api/v1/admin/restart` → sends a restart signal to the server.
   *
   * Typed against the FLAT {@link RestartServerResponse} reply (phlix-ui-
   * admin-009): the server answers `{ success: true, message }` with no `data`
   * envelope, and the old phantom `{ data }` unwrap meant the observable string
   * was always this reader's canned fallback, never the server's own message.
   *
   * Only a strict `success === true` resolves — the same law `secretStatus`'s
   * `set` already applies at this module's boundary (a malformed payload never
   * upgrades a control's meaning). A 200 carrying `success: false`, or an
   * envelope with no boolean success at all, throws an `ApiError` carrying the
   * server's human `message` (then its `error`, then the catalog generic), so a
   * failed restart can never be reported as a sent signal.
   */
  async restartServer(): Promise<{ success: true; message: string }> {
    const reply = await this.client.post<Partial<RestartServerResponse>>(
      '/api/v1/admin/restart',
      {},
    );
    const message = typeof reply?.message === 'string' && reply.message !== '' ? reply.message : null;
    const error = typeof reply?.error === 'string' && reply.error !== '' ? reply.error : null;
    if (reply?.success !== true) {
      throw new ApiError(
        message ?? error ?? DEFAULT_MESSAGES.errors.requestFailed,
        200,
        reply ?? null,
      );
    }
    return { success: true, message: message ?? 'Restart signal sent' };
  }
}

/**
 * Coerce the raw `secretStatus` payload into a well-typed map, dropping any
 * entry that is not a `{ set, length }` record.
 *
 * `set` is taken strictly (only a real `true` counts as configured) so a
 * malformed payload degrades to "not configured" rather than claiming a secret
 * exists when it may not; `length` falls back to 0.
 */
function normaliseSecretStatus(raw: unknown): Record<string, SecretStatus> {
  if (!isRecord(raw)) return {};
  const out: Record<string, SecretStatus> = {};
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
 * Coerce the raw `types` payload into a well-typed map (phlix-ui-admin-011).
 *
 * Mirrors the {@link normaliseSecretStatus} discipline: the container is parsed,
 * then each entry is kept only when its value is actually a string. A dropped
 * entry lands in the consumers' designed "untyped" state — `fieldType()` in
 * SettingsPage.vue already defaults to `'string'` for keys the map does not
 * describe — rather than a null/object masquerading behind a
 * `Record<string, string>` cast.
 */
function normaliseTypes(raw: unknown): Record<string, string> {
  if (!isRecord(raw)) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value !== 'string') continue;
    out[key] = value;
  }
  return out;
}

/**
 * Coerce the raw `meta` payload entry by entry (phlix-ui-admin-011).
 * Non-record entries are dropped — the same law as {@link
 * normaliseSecretStatus} — so consumers never dereference a field off a null.
 */
function normaliseMeta(raw: unknown): Record<string, SettingMeta> {
  if (!isRecord(raw)) return {};
  const out: Record<string, SettingMeta> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    out[key] = normaliseSettingMeta(value);
  }
  return out;
}

/** Only `{ text, url }` string pairs survive the help-links boundary. */
function normaliseHelpLinks(raw: unknown): Array<{ text: string; url: string }> {
  if (!Array.isArray(raw)) return [];
  const out: Array<{ text: string; url: string }> = [];
  for (const link of raw) {
    if (!isRecord(link)) continue;
    if (typeof link.text !== 'string' || typeof link.url !== 'string') continue;
    out.push({ text: link.text, url: link.url });
  }
  return out;
}

/** Enum option list: an array of kept strings, or null when the wire has none. */
function normaliseStringArray(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.filter((item): item is string => typeof item === 'string');
}

/** Per-key string map (enumLabels/optionHelp): null when absent or malformed. */
function normaliseStringMap(raw: unknown): Record<string, string> | null {
  if (!isRecord(raw)) return null;
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

/** Validation bound: a finite number, else null (mirrors the length arm above). */
function normaliseBound(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
}

/**
 * Coerce one raw meta entry into the fully-typed {@link SettingMeta} shape
 * (phlix-ui-admin-011 + phlix-ui-admin-055).
 *
 * `label`/`helpText`/`group` are the server-nullable strings:
 * AdminSettingsController::loadSchemaMeta() emits `$def['label'] ?? null` and
 * friends (phlix-server origin/master
 * src/Server/Http/Controllers/Admin/AdminSettingsController.php:314, :315,
 * :320 — blob-verified at this step), so explicit JSON null is LIVE wire. The
 * boundary keeps the interface's `string` promise honest by coercing null and
 * any other non-string to `''` — the "schema named nothing" value that
 * SettingsPage.vue's falsy fallbacks (`getLabel()`, `groupOf()`) already
 * present correctly. `tier` likewise can only ever be a union member after the
 * boundary, and `secret`/`restart` are strict `=== true` (the sibling's law:
 * a malformed payload never upgrades a control's meaning).
 */
function normaliseSettingMeta(raw: Record<string, unknown>): SettingMeta {
  const meta: SettingMeta = {
    label: typeof raw.label === 'string' ? raw.label : '',
    helpText: typeof raw.helpText === 'string' ? raw.helpText : '',
    helpLinks: normaliseHelpLinks(raw.helpLinks),
    tier: raw.tier === 'advanced' ? 'advanced' : 'standard',
    group: typeof raw.group === 'string' ? raw.group : '',
    enum: normaliseStringArray(raw.enum),
    enumLabels: normaliseStringMap(raw.enumLabels),
    optionHelp: normaliseStringMap(raw.optionHelp),
    minimum: normaliseBound(raw.minimum),
    maximum: normaliseBound(raw.maximum),
    default: raw.default,
    secret: raw.secret === true,
    restart: raw.restart === true,
  };
  // `groupLabel` stays OPTIONAL and is copied only when it is a real caption:
  // echoing an empty/non-string key back would ADD a field the untouched-entry
  // pins assert is absent (Object.keys must equal the wire's 13 fields).
  if (typeof raw.groupLabel === 'string' && raw.groupLabel !== '') {
    meta.groupLabel = raw.groupLabel;
  }
  return meta;
}
