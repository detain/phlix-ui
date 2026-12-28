/**
 * AdminIntegrationsApi (RA.6) — typed wrapper over the admin integrations endpoints (Arr sync + auth providers).
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ApiClient } from '../client';

/**
 * AdminIntegrationsApi (RA.6) — typed wrapper over the admin Integrations
 * endpoints, consolidating the deleted React `ArrSyncApi` + `AuthProvidersApi` +
 * `OidcApi` + `LdapApi` into one class. Covers two surfaces:
 *
 *   1. Arr sync (TRaSH-Guides) — status, manual trigger, enable/disable
 *      (`/api/v1/admin/sync/*`).
 *   2. Auth providers (OIDC + LDAP) — list + per-provider enable/disable and
 *      OIDC/LDAP settings CRUD + LDAP connection test
 *      (`/api/v1/admin/auth-providers/*`).
 *
 * Every endpoint path, verb and request body is ported 1:1 from the React
 * source; list unwraps add an `Array.isArray` guard so a malformed payload
 * degrades to `[]` rather than throwing.
 */

// ── Arr sync ─────────────────────────────────────────────────────────────────

/** Response shape from `GET /api/v1/admin/sync/status`. */
export interface ArrSyncStatus {
  enabled: boolean;
  last_sync_at: string | null;
  last_sync_timestamp: number | null;
}

/** Response shape from `POST /api/v1/admin/sync/trash-guides`. */
export interface ArrSyncTriggerResult {
  success: boolean;
  message: string;
  data?: Record<string, unknown>;
}

/** Response shape from `PUT /api/v1/admin/sync/enable`. */
export interface ArrSyncEnableResult {
  message: string;
}

// ── Auth providers ───────────────────────────────────────────────────────────

/**
 * A registered auth provider as returned by `GET /api/v1/admin/auth-providers`.
 *
 * `enabled` and `live` are the two *distinct* states the admin UI must tell
 * apart, and neither is "has settings saved":
 *
 *   - `enabled` — the persisted `auth.<name>.enabled` flag (server-side:
 *     `AuthProviderBootstrapper::isEnabled()`). An operator intent, nothing more.
 *   - `live` — the provider is actually registered and will authenticate people
 *     (server-side: `AuthProviderRegistry::hasProvider()`). This requires
 *     enabled **and** configured, so it is the only honest source for the
 *     "Enabled"/"Disabled" badge.
 *
 * Both are OPTIONAL because a server that predates S44-b omits them. An absent
 * field must be read as *not* live — see `providerEnabled()` in
 * `IntegrationsPage.vue`, which fails closed. Never substitute the `configured`
 * flag from the per-provider settings payload: `configured` means only "settings
 * have been saved", and both `saveSettings` handlers return it unconditionally,
 * so keying the badge off it reports "Enabled" for a provider that will not
 * authenticate anyone.
 */
export interface AuthProvider {
  name: string;
  supports_authentication: boolean;
  /** Persisted enable flag. Absent on pre-S44-b servers → treat as false. */
  enabled?: boolean;
  /** Registered and serving logins right now. Absent → treat as false. */
  live?: boolean;
}

/** Result of enabling a provider. */
export interface EnableProviderResult {
  name: string;
  enabled: true;
  message: string;
}

/** Result of disabling a provider. */
export interface DisableProviderResult {
  name: string;
  enabled: false;
  message: string;
}

/** OIDC settings shape from `GET /api/v1/admin/auth-providers/oidc/config`. */
export interface OidcSettings {
  provider_url: string;
  client_id: string;
  scopes: string;
  configured: boolean;
}

/**
 * Input for saving OIDC settings.
 *
 * S-admin-005: `provider_url`/`client_id` are required in every body (the
 * server answers `400 missing_*` without them); every other key follows the
 * server's absent-key contract (`OidcAdminController` class docblock,
 * S48/S337): an OMITTED key keeps its stored value, only a posted value
 * replaces it. Callers must therefore send a key only when the operator
 * changed it — never a client-seeded default over live config.
 */
export interface SaveOidcInput {
  provider_url: string;
  client_id: string;
  /** Optional — omit to keep existing secret server-side. */
  client_secret?: string;
  /** Optional — omit to keep the stored scopes (absent-key contract). */
  scopes?: string;
}

/** LDAP settings shape from `GET /api/v1/admin/auth-providers/ldap/config`. */
export interface LdapSettings {
  host: string;
  port: number;
  ssl: boolean;
  base_dn: string;
  bind_dn: string;
  user_filter: string;
  admin_group: string;
  configured: boolean;
}

/**
 * Input for saving LDAP settings.
 *
 * S-admin-005: `host`/`base_dn` are required in every body (the server answers
 * `400 missing_*` without them); every other key follows the server's
 * absent-key contract (`LdapAdminController` class docblock, S117/S337): an
 * OMITTED key keeps its stored value, only a posted value replaces it. Before
 * S117 a partial body RESET the omitted keys (`port`→389, `ssl`→false — a
 * silent plaintext-bind downgrade, `user_filter`→the default — which breaks AD
 * logins), so callers must send a key only when the operator changed it, never
 * a client-seeded default over live config.
 */
export interface SaveLdapInput {
  host: string;
  base_dn: string;
  /** Optional — omit to keep the stored port (absent-key contract). */
  port?: number;
  /** Optional — omit to keep the stored ssl posture (absent-key contract). */
  ssl?: boolean;
  /** Optional — omit to keep the stored bind DN (absent-key contract). */
  bind_dn?: string;
  /** Optional — omit to keep existing password server-side. */
  bind_pw?: string;
  /** Optional — omit to keep the stored filter (absent-key contract). */
  user_filter?: string;
  /** Optional — omit to keep the stored group DN (absent-key contract). */
  admin_group?: string;
}

/**
 * Body for `POST /api/v1/admin/auth-providers/ldap/test`.
 *
 * Deliberately a DIFFERENT shape from {@link SaveLdapInput}: the test handler
 * reads its payload verbatim with hardcoded fallbacks (`port`→389,
 * `ssl`→false) and does NOT merge stored values, so the full effective form
 * must ride or the test dials a different server than the one configured.
 */
export interface LdapTestInput {
  host: string;
  port: number;
  ssl: boolean;
  base_dn: string;
  bind_dn: string;
  /** Optional — omit (blank) to test with an anonymous bind. */
  bind_pw?: string;
  user_filter: string;
  admin_group: string;
}

/** Result of testing an LDAP connection. */
export interface LdapTestResult {
  success: boolean;
  message: string;
}

/**
 * AdminIntegrationsApi — Arr sync + OIDC/LDAP auth-provider admin endpoints.
 */
export class AdminIntegrationsApi {
  constructor(private readonly client: ApiClient) {}

  // ── Arr sync (TRaSH-Guides) ─────────────────────────────────────────────────

  /** `GET /api/v1/admin/sync/status` → `{ enabled, last_sync_at, last_sync_timestamp }`. */
  async getSyncStatus(): Promise<ArrSyncStatus> {
    return this.client.get<ArrSyncStatus>('/api/v1/admin/sync/status');
  }

  /** `POST /api/v1/admin/sync/trash-guides` → `{ success, message, data }` | 500. */
  async triggerSync(): Promise<ArrSyncTriggerResult> {
    return this.client.post<ArrSyncTriggerResult>('/api/v1/admin/sync/trash-guides');
  }

  /** `PUT /api/v1/admin/sync/enable` — body `{ enabled }` → `{ message }`. */
  async setSyncEnabled(enabled: boolean): Promise<ArrSyncEnableResult> {
    return this.client.put<ArrSyncEnableResult>('/api/v1/admin/sync/enable', { enabled });
  }

  // ── Auth providers ──────────────────────────────────────────────────────────

  /** `GET /api/v1/admin/auth-providers` → unwraps `{ providers }`. */
  async listProviders(): Promise<AuthProvider[]> {
    const { providers } = await this.client.get<{ providers: AuthProvider[] }>(
      '/api/v1/admin/auth-providers',
    );
    return Array.isArray(providers) ? providers : [];
  }

  /** `POST /api/v1/admin/auth-providers/{name}/enable` → `{ name, enabled: true, message }`. */
  async enableProvider(name: string): Promise<EnableProviderResult> {
    return this.client.post<EnableProviderResult>(
      `/api/v1/admin/auth-providers/${encodeURIComponent(name)}/enable`,
    );
  }

  /** `POST /api/v1/admin/auth-providers/{name}/disable` → `{ name, enabled: false, message }`. */
  async disableProvider(name: string): Promise<DisableProviderResult> {
    return this.client.post<DisableProviderResult>(
      `/api/v1/admin/auth-providers/${encodeURIComponent(name)}/disable`,
    );
  }

  // ── OIDC ──────────────────────────────────────────────────────────────────

  /** `GET /api/v1/admin/auth-providers/oidc/config` → OidcSettings. */
  async getOidcSettings(): Promise<OidcSettings> {
    return this.client.get<OidcSettings>('/api/v1/admin/auth-providers/oidc/config');
  }

  /** `POST /api/v1/admin/auth-providers/oidc/config` → 200 | 400. */
  async saveOidcSettings(input: SaveOidcInput): Promise<{ message: string }> {
    return this.client.post<{ message: string }>(
      '/api/v1/admin/auth-providers/oidc/config',
      input,
    );
  }

  /** `GET /api/v1/admin/auth-providers/oidc/schema` → `{ schema }`. */
  async getOidcSchema(): Promise<{ schema: Record<string, unknown> }> {
    return this.client.get<{ schema: Record<string, unknown> }>(
      '/api/v1/admin/auth-providers/oidc/schema',
    );
  }

  // ── LDAP ──────────────────────────────────────────────────────────────────

  /** `GET /api/v1/admin/auth-providers/ldap/config` → LdapSettings. */
  async getLdapSettings(): Promise<LdapSettings> {
    return this.client.get<LdapSettings>('/api/v1/admin/auth-providers/ldap/config');
  }

  /** `POST /api/v1/admin/auth-providers/ldap/config` → 200 | 400. */
  async saveLdapSettings(input: SaveLdapInput): Promise<{ message: string }> {
    return this.client.post<{ message: string }>(
      '/api/v1/admin/auth-providers/ldap/config',
      input,
    );
  }

  /** `POST /api/v1/admin/auth-providers/ldap/test` → `{ success, message }` | 400. */
  async testLdapConnection(input: LdapTestInput): Promise<LdapTestResult> {
    return this.client.post<LdapTestResult>(
      '/api/v1/admin/auth-providers/ldap/test',
      input,
    );
  }

  /** `GET /api/v1/admin/auth-providers/ldap/schema` → `{ schema }`. */
  async getLdapSchema(): Promise<{ schema: Record<string, unknown> }> {
    return this.client.get<{ schema: Record<string, unknown> }>(
      '/api/v1/admin/auth-providers/ldap/schema',
    );
  }
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). This module's namespace carries these REGISTERED
 * routes it does not yet issue — each maps to a live handler, so ALL are
 * PLANNED; none are dead:
 *   GET|POST /api/v1/admin/auth-providers/github/config + GET /api/v1/admin/auth-providers/github/schema → AdminRoutes.php:189-191 (GithubAdmin getSettings/saveSettings/getSchema) — GitHub provider config form, the oidc/ldap twins of which this module ALREADY issues.
 *   GET /api/v1/admin/auth-providers/{name}/config-schema → AdminRoutes.php:169 (AuthProviderController getConfigSchema) — dynamic per-provider schema read; the module ships static TS descriptions instead.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
