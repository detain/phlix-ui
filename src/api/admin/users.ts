/**
 * Admin users + profiles endpoints — account status, users, profiles and parental-control shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { normalizeBool, type ApiClient, type AuthUser } from '../client';

/**
 * A user's account status (S1 approval gate). `pending` accounts cannot log in
 * until an admin approves them; `disabled` accounts are blocked; `active` is the
 * normal full-access state. Returned per-row in the admin user list and in
 * `/auth/me`.
 */
export type UserStatus = 'pending' | 'active' | 'disabled';

/** The three statuses in display order (pending first — the approval queue). */
export const USER_STATUSES: readonly UserStatus[] = ['pending', 'active', 'disabled'];

/**
 * A server user row as returned by `AdminUserController`.
 *
 * `is_admin` is TINYINT(1) on the DB, so the wire value may arrive as `0`/`1`,
 * `"0"`/`"1"`, or a JSON boolean depending on the driver/transport. Every row
 * returned by {@link AdminUsersApi.list} / {@link AdminUsersApi.get} is run
 * through {@link normalizeBool} so consumers always read a single shape:
 * `is_admin: boolean`. This avoids the latent bug where a `0 | 1` row was
 * compared against a boolean toggle target and never matched.
 *
 * `status` (S1) is the account-approval state. It is optional here so older
 * payloads (and pre-migration rows) degrade gracefully — the UI treats a missing
 * status as `active`.
 *
 * `id` is a **UUID**, not an integer — `users.id CHAR(36) PRIMARY KEY` in BOTH
 * apps this client serves (`phlix-server/migrations/001_initial_schema.sql:5`
 * and `phlix-hub/migrations/001_users.sql:8`). It was declared `number` until
 * S209. That was already contradicted inside this very file by
 * {@link UserBandwidth.user_id}, which has always been `string`, and by
 * {@link Profile.user_id}, which is the same column by foreign key
 * (`migrations/002_user_profiles_and_parental_controls.sql:14`).
 *
 * Unlike the profile id this one caused no *runtime* defect: every user id is
 * passed straight into a URL and never coerced, compared numerically or sorted,
 * so nothing arithmetically mangled it. It is corrected because it feeds
 * {@link AdminUsersApi.createProfile} and {@link AdminUsersApi.listProfiles},
 * and leaving the owner id typed `number` while `Profile.user_id` is `string`
 * would leave the next reader the same false clue that produced S209's gate.
 */
export interface User {
  /** `users.id CHAR(36)` — a UUID (server migration 001:5, hub migration 001:8). */
  id: string;
  username: string;
  email: string;
  is_admin: boolean;
  status?: UserStatus;
  created_at: string;
  updated_at: string;
}

/**
 * Coerce a raw user row's `is_admin` to a real boolean via {@link normalizeBool}
 * so wire shapes `0 | 1 | "0" | "1" | true | false` all collapse to one type.
 * Other fields are passed through unchanged.
 */
function normalizeUser(row: User): User {
  return { ...row, is_admin: normalizeBool(row.is_admin) };
}

/** Body accepted by {@link AdminUsersApi.create}. */
export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  /** Defaults to false when omitted. */
  is_admin?: boolean;
}

/** Body accepted by {@link AdminUsersApi.update}. */
export interface UpdateUserInput {
  username?: string;
  email?: string;
  /** Optional — omit to keep the current password. */
  password?: string;
}

// ── Relay bandwidth: quota + throttle (hub-only, S41/S42/S43) ────────────────────

/**
 * The per-user relay bandwidth rollup returned by the hub's `UserQuotaController`
 * (`GET /api/v1/admin/users/{id}/bandwidth`, and echoed by both the quota + the
 * throttle PUTs). All values are byte/bps integers; `0` on a cap means
 * "unlimited". This surface is **hub-only** — the media server does not serve the
 * relay quota/throttle endpoints, so the admin Users page shows the Relay control
 * only when running in the hub app (`phlixConfig.app === 'hub'`).
 *
 * - `bytes_in` / `bytes_out` — real streamed bytes metered this calendar month.
 * - `quota_bytes_in` / `quota_bytes_out` — monthly download/upload byte caps
 *   (`0` = unlimited), period-scoped in `relay_user_quotas`.
 * - `max_concurrent_streams` — max simultaneous relay streams (`0` = unlimited).
 * - `throttle_bps` — durable per-user relay rate cap in bits/sec (`0` = Unlimited,
 *   default `3000000` = 3 Mbps), stored in `relay_user_settings` — NOT reset each
 *   month, distinct from the byte-cap quota.
 */
export interface UserBandwidth {
  user_id: string;
  bytes_in: number;
  bytes_out: number;
  quota_bytes_in: number;
  quota_bytes_out: number;
  max_concurrent_streams: number;
  throttle_bps: number;
}

/** Body accepted by {@link AdminUsersApi.setQuota} (`PUT …/quota`). */
export interface SetQuotaInput {
  /** Monthly download byte cap; `0` = unlimited; ≤ 1 PiB. */
  quota_bytes_in: number;
  /** Monthly upload byte cap; `0` = unlimited; ≤ 1 PiB. */
  quota_bytes_out: number;
  /** Max simultaneous relay streams; `0` = unlimited; ≤ 1000. */
  max_concurrent_streams: number;
}

/**
 * The relay bandwidth throttle default (3 Mbps in bps). Every user starts here
 * until an admin changes it; `0` = Unlimited turns the throttle off entirely.
 * Mirrors the hub's `UserQuotaController::ALLOWED_THROTTLE_BPS` default.
 */
export const DEFAULT_THROTTLE_BPS = 3000000;

/**
 * The fixed, allow-listed relay throttle levels in bits/sec, in dropdown order:
 * Unlimited (`0`) then 1/3/5/10/20/50 Mbps. The hub rejects any value NOT in this
 * set with a `400 invalid_throttle`, so the admin control is a dropdown of exactly
 * these levels. Mirrors `UserQuotaController::ALLOWED_THROTTLE_BPS`.
 */
export const THROTTLE_BPS_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 0, label: 'Unlimited' },
  { value: 1000000, label: '1 Mbps' },
  { value: 3000000, label: '3 Mbps' },
  { value: 5000000, label: '5 Mbps' },
  { value: 10000000, label: '10 Mbps' },
  { value: 20000000, label: '20 Mbps' },
  { value: 50000000, label: '50 Mbps' },
];

/** The allow-listed throttle levels (bps) — the {@link THROTTLE_BPS_OPTIONS} values. */
export const THROTTLE_BPS_LEVELS: readonly number[] = THROTTLE_BPS_OPTIONS.map((o) => o.value);

/** Coerce a wire value (int, numeric string, or absent) to a finite non-negative int, else 0. */
function bwInt(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return 0;
}

/**
 * Normalize a raw `UserQuotaController` bandwidth payload to a fully-typed
 * {@link UserBandwidth} — every numeric field coerced through {@link bwInt} so a
 * driver that returns strings (or a partial payload) can't leak `NaN`/`undefined`
 * into the UI.
 */
function normalizeBandwidth(raw: Record<string, unknown>): UserBandwidth {
  return {
    user_id: typeof raw['user_id'] === 'string' ? raw['user_id'] : String(raw['user_id'] ?? ''),
    bytes_in: bwInt(raw['bytes_in']),
    bytes_out: bwInt(raw['bytes_out']),
    quota_bytes_in: bwInt(raw['quota_bytes_in']),
    quota_bytes_out: bwInt(raw['quota_bytes_out']),
    max_concurrent_streams: bwInt(raw['max_concurrent_streams']),
    throttle_bps: bwInt(raw['throttle_bps']),
  };
}

/**
 * A user profile row as returned by `AdminProfileController`.
 * `pin_hash` is always `null` in GET responses — PIN is write-only from the
 * UI's perspective.
 *
 * ## Why `id` and `user_id` are strings (S209)
 *
 * Both are **UUIDs**, not integers — checked against the schema rather than
 * inferred from a sample payload:
 *
 *   - `migrations/002_user_profiles_and_parental_controls.sql:6` —
 *     `user_profiles.id CHAR(36) PRIMARY KEY`
 *   - `migrations/002_user_profiles_and_parental_controls.sql:7` —
 *     `user_profiles.user_id CHAR(36) NOT NULL`
 *
 * They were declared `number` here until S209, and that lie had teeth: the
 * parental-controls page gated itself on `!isNaN(Number(id))`, which is `false`
 * for every genuine UUID, so the page never opened for a real profile. The
 * declared type is the thing that made that gate look reasonable, so it is
 * corrected here and not only at the call site.
 *
 * Note the id shapes in this file are **mixed** and must stay that way — the
 * sub-resource ids ({@link AccessSchedule.id}, {@link ProfileTag.id}) really are
 * `INT UNSIGNED AUTO_INCREMENT`. See each field's own note.
 */
export interface Profile {
  /** `user_profiles.id CHAR(36)` — a UUID (migration 002:6), never an integer. */
  id: string;
  /** `user_profiles.user_id CHAR(36)` — the owning user's UUID (migration 002:7). */
  user_id: string;
  name: string;
  /** Always null in GET responses — PIN is write-only. */
  pin_hash: null;
  /**
   * Parental content-rating cap on the expanded 0–12 age scale that interleaves
   * the MPAA movie ratings with the US TV vocabulary (see {@link RATING_LABELS}).
   */
  rating: number;
  created_at: string;
}

/**
 * Rating display labels for the parental content-rating cap on the expanded
 * 0–12 age scale. The scale interleaves the MPAA movie ratings with the US TV
 * vocabulary in ascending age/maturity order so a single numeric cap gates both
 * movies and TV consistently:
 *
 *   0 G · 1 TV-Y · 2 TV-G · 3 TV-Y7 · 4 PG · 5 TV-PG · 6 PG-13 · 7 TV-14 ·
 *   8 R · 9 TV-MA · 10 NC-17 · 11 X · 12 UNRATED
 *
 * Matches the server's expanded content-rating vocabulary. Values are stable
 * indices; the label text carries a "(Movies)"/"(TV)" hint so the two families
 * are distinguishable in flat pickers.
 */
export const RATING_LABELS: Record<number, string> = {
  0: 'G — General Audiences (Movies)',
  1: 'TV-Y — All Children (TV)',
  2: 'TV-G — General Audience (TV)',
  3: 'TV-Y7 — Older Children (TV)',
  4: 'PG — Parental Guidance (Movies)',
  5: 'TV-PG — Parental Guidance (TV)',
  6: 'PG-13 — Parents Strongly Cautioned (Movies)',
  7: 'TV-14 — Parents Strongly Cautioned (TV)',
  8: 'R — Restricted (Movies)',
  9: 'TV-MA — Mature Audience (TV)',
  10: 'NC-17 — No One 17 & Under (Movies)',
  11: 'X — Adult (Movies)',
  12: 'UNRATED — Unrated Content',
};

/** Highest cap index (UNRATED) — the safe fallback when a value is unknown. */
export const RATING_MAX = 12;

/** Rating options for select elements (age-ordered, 0–12). */
export const RATING_OPTIONS: ReadonlyArray<{ value: number; label: string }> =
  Object.entries(RATING_LABELS).map(([value, label]) => ({
    value: Number(value),
    label,
  }));

/**
 * The joined `profile_settings` block a hydrated profile row carries WHEN the
 * settings row exists (`UserProfileManager::hydrateProfile()` attaches it under
 * that condition only, so the field is genuinely optional on the wire).
 */
export interface ProfileSettings {
  /** The rating STRING vocabulary (`G`, `PG-13`, `TV-MA`, …) — NOT the 0–12 rank. */
  content_rating: string;
  pin_required_for_admin: boolean;
  max_daily_watch_time: number;
  allow_unrated: boolean;
  allowed_genres?: string[];
  blocked_genres?: string[];
}

/**
 * A self-service profile row from `GET /api/v1/profiles` (S81's
 * `ProfilesController::list`, served through the `AuthMiddleware` group — the
 * CALLER'S own account, no admin role involved).
 *
 * Both surfaces (this and the admin {@link Profile}) are built by the SAME
 * `UserProfileManager::hydrateProfile()`, and it always emits exactly these
 * keys; `pin_hash` never leaves the model. Two fields matter for the S82 UI:
 *
 *  - `is_active` — the account's active profile, authoritative on every list
 *    read (the server returns rows `ORDER BY p.is_active DESC, p.name ASC`).
 *    Activation travels ONLY through {@link AdminUsersApi.switchOwnProfile}:
 *    `PUT /api/v1/profiles/{id}` REFUSES an `is_active` field with
 *    400 `profile.use_switch` (`ProfilesController::update`).
 *  - `rating` / `settings` — present only when a `profile_settings` row exists,
 *    so both are optional here (unlike {@link Profile}, whose admin payloads
 *    pre-date this contract note; do not "unify" the two interfaces).
 */
export interface OwnProfile {
  /** `user_profiles.id CHAR(36)` — a UUID (migration 002:6), never an integer. */
  id: string;
  /** `user_profiles.user_id CHAR(36)` — the owning user's UUID (migration 002:7). */
  user_id: string;
  name: string;
  avatar_url: string | null;
  /** The account's ONE active profile (switch-only; see the interface note). */
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
  /** Numeric 0–12 rank — attached only when a settings row exists. */
  rating?: number;
  /** Attached only when a `profile_settings` row exists. */
  settings?: ProfileSettings;
}

/**
 * Coerce an own-profile row's `is_active`/`is_admin` to real booleans via
 * {@link normalizeBool} — the same boundary {@link normalizeUser} applies to
 * admin user rows. Server-side these rows arrive from
 * `UserProfileManager::hydrateProfile()`, which `(bool)`-casts both columns
 * BEFORE the JSON encode, so today's wire already carries real booleans and
 * this coercion is an identity there. It is kept as zero-cost defense-in-
 * depth: per the module boundary note (header), a `boolean`-typed field must
 * hold under any wire shape, and the admin-user half of this module DOES see
 * raw TINYINT `0`/`1` on the wire (the server reads unhydrated `SELECT *`
 * rows there). Consumers may therefore rely on strict `=== true` comparisons
 * whatever the server's hydration posture becomes (phlix-ui-admin-006).
 * All other fields pass through unchanged.
 */
function normalizeOwnProfile(row: OwnProfile): OwnProfile {
  return {
    ...row,
    is_active: normalizeBool(row.is_active),
    is_admin: normalizeBool(row.is_admin),
  };
}

/**
 * The body {@link AdminUsersApi.switchOwnProfile} resolves with — the FULL
 * re-minted auth response (`AuthManager::buildAuthResponse`), NOT a flat
 * `{ message }`. Profile context lives in the JWT claim, so switching hands
 * back a NEW `access_token`/`refresh_token` pair bound to the chosen profile;
 * a client that ignores them keeps riding the OLD profile until expiry.
 */
export interface SwitchProfileResponse {
  access_token: string;
  refresh_token: string;
  /**
   * The switched-to profile id. `AuthManager::buildAuthResponse` types this
   * `?string` — null is only reachable when the server could not resolve ANY
   * profile (e.g. momentary DB loss), so treat it as "the id you switched to"
   * and let the next `listOwnProfiles()` reconcile.
   */
  profile_id: string | null;
  token_type: 'Bearer';
  expires_in: number;
  user: AuthUser;
}

/** Body accepted by {@link AdminUsersApi.createProfile}. */
export interface CreateProfileInput {
  name: string;
  /** Content-rating cap on the 0–12 age scale (0=G … 12=UNRATED). */
  rating: number;
}

/** Body accepted by {@link AdminUsersApi.updateProfile}. */
export interface UpdateProfileInput {
  name?: string;
  rating?: number;
}

/**
 * Body accepted by {@link AdminUsersApi.createOwnProfile} (self-service
 * `POST /api/v1/profiles`). The name is required and validated 3-50 chars
 * server-side; `content_rating` travels as the RATING STRING (`G`, `PG-13`, …),
 * not the 0-12 rank — the 0-12 {@link RATING_LABELS} scale is the admin
 * surface's shape.
 */
export interface CreateOwnProfileInput {
  name: string;
  content_rating?: string;
  /** 4 or 6 digits; sent as-is, hashed server-side. */
  pin?: string;
  pin_required_for_admin?: boolean;
}

/**
 * Body accepted by {@link AdminUsersApi.updateOwnProfile} (self-service
 * `PUT /api/v1/profiles/{id}`). There is deliberately NO `is_active` key: the
 * endpoint refuses it with 400 `profile.use_switch` — activation is
 * {@link AdminUsersApi.switchProfile} only.
 */
export interface UpdateOwnProfileInput {
  name?: string;
  content_rating?: string;
  pin_required_for_admin?: boolean;
}

/**
 * S465 — the last-profile refusal, as the REAL server emits it. The media
 * server's `DELETE /api/v1/profiles/{id}` answers 409 with BOTH keys:
 * `{ "error": "profile.last_profile", "message": "Cannot delete the last profile" }`
 * — `error` is the machine code (`ApiClient.extractError` prefers it),
 * `message` the human text. Earlier test stubs carried the code in `message`
 * only, which the client happened to echo; stubs must be built from these
 * constants so the shape under test matches production on the wire.
 * (The sibling switch endpoint has NO 409 path — only 400/401/404.)
 */
export const PROFILE_LAST_ERROR_CODE = 'profile.last_profile';

/** Human-readable text the server pairs with {@link PROFILE_LAST_ERROR_CODE}. */
export const PROFILE_LAST_ERROR_TEXT = 'Cannot delete the last profile';

/** Lane marker (S465 merge ritual) — code-resident literal, not a comment. */
export const S465STUBFULL409X9K6 = 'faithful-last-profile-409';

/** The exact 409 body shape for {@link AdminUsersApi.removeOwnProfile}. */
export interface LastProfileConflictBody {
  error: typeof PROFILE_LAST_ERROR_CODE;
  message: typeof PROFILE_LAST_ERROR_TEXT;
}

// ── Parental control types ─────────────────────────────────────────────────────

/**
 * Access schedule entry for a profile.
 * Days of week are mon|tue|wed|thu|fri|sat|sun.
 *
 * ⚠ The two ids here are **different shapes**, and that is deliberate rather
 * than an oversight — `migrations/061_access_schedules.sql` declares
 * `id INT UNSIGNED AUTO_INCREMENT` at `:8` but `profile_id CHAR(36)` at `:9`,
 * and carries the standing note at `:5` that `profile_id` was *changed* from
 * `INT UNSIGNED` to `CHAR(36)` to match `user_profiles.id`. Do not "tidy" the
 * two into agreement in either direction.
 */
export interface AccessSchedule {
  /** `access_schedules.id INT UNSIGNED AUTO_INCREMENT` (migration 061:8) — a real integer. */
  id: number;
  /** `access_schedules.profile_id CHAR(36)` (migration 061:9) — a UUID. */
  profile_id: string;
  name: string;
  start_time: string;
  end_time: string;
  days_of_week: string[];
  is_active: boolean;
}

/**
 * Profile content tag (block or allow).
 *
 * Same mixed shape as {@link AccessSchedule}: `migrations/062_profile_tags.sql`
 * declares `id INT UNSIGNED AUTO_INCREMENT` at `:9` and `profile_id CHAR(36)` at
 * `:10`, with the same "changed from INT UNSIGNED to CHAR(36)" note at `:6`.
 */
export interface ProfileTag {
  /** `profile_tags.id INT UNSIGNED AUTO_INCREMENT` (migration 062:9) — a real integer. */
  id: number;
  /** `profile_tags.profile_id CHAR(36)` (migration 062:10) — a UUID. */
  profile_id: string;
  tag: string;
  tag_type: 'blocked' | 'allowed';
}

/**
 * Stream limit settings for a profile.
 *
 * Carries no id of its own on the wire — `profile_stream_limits` is keyed by
 * `profile_id CHAR(36) PRIMARY KEY` (`migrations/063_device_stream_limits.sql:7`),
 * which the client supplies in the URL rather than reading back. Both remaining
 * fields are `INT UNSIGNED` (`:8`, `:9`) and correctly stay numbers.
 */
export interface ProfileStreamLimit {
  max_concurrent_streams: number;
  max_total_bandwidth_kbps: number | null;
}

/**
 * AdminUsersApi (RA.3) — typed wrapper over the admin user + profile endpoints
 * (`/api/v1/admin/users/*` and `/api/v1/admin/profiles/*`), ported from the
 * deleted React `UsersApi` + `ProfilesApi`. Covers user CRUD, set-admin and
 * reset-password, plus per-user profile CRUD and PIN management.
 *
 * Every method maps 1:1 to an endpoint shipped by `AdminUserController` /
 * `AdminProfileController` and unwraps the single-key envelopes those
 * controllers return (`{ users }`, `{ user }`, `{ profiles }`, `{ profile }`,
 * …). Defensively guards the list unwraps so a malformed payload degrades to
 * `[]` rather than throwing; non-2xx responses surface `ApiError` via the
 * shared client.
 *
 * Contract notes (traced from source, not assumed):
 *  - `POST /{id}/set-admin` sends `{ is_admin: boolean }` (a real boolean, not
 *    0/1); the controller casts it server-side.
 *  - `resetPassword()` returns `{ message, new_password }` — the plaintext
 *    password is only available in that response.
 *  - `rating` is an integer 0-12 (see {@link RATING_LABELS}).
 *  - `POST /profiles/{id}/pin` accepts `{ pin: "1234" }` — 4 or 6 digits.
 *  - Max 5 profiles per user is enforced server-side.
 */
export class AdminUsersApi {
  constructor(private readonly client: ApiClient) {}

  // ── Users ────────────────────────────────────────────────────────────────

  /**
   * `GET /api/v1/admin/users` → unwraps `{ users }`.
   *
   * Optionally filters by account {@link UserStatus} (S1): when `status` is
   * provided it is appended as `?status=` and the server returns only matching
   * rows (e.g. the pending-approval queue). Omitting it lists every user.
   */
  async list(params?: { status?: UserStatus }): Promise<User[]> {
    const query = params?.status ? `?status=${encodeURIComponent(params.status)}` : '';
    const { users } = await this.client.get<{ users: User[] }>(`/api/v1/admin/users${query}`);
    return Array.isArray(users) ? users.map(normalizeUser) : [];
  }

  /**
   * `POST /api/v1/admin/users/{id}/approve` → `{ message }`. Sets the account
   * status to `active` (approves a pending user / re-enables a disabled one).
   */
  approve(id: string | number): Promise<{ message: string }> {
    return this.client.post<{ message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/approve`,
    );
  }

  /**
   * `POST /api/v1/admin/users/{id}/disable` → `{ message }`. Sets the account
   * status to `disabled` (server refuses self + last-admin).
   */
  disable(id: string | number): Promise<{ message: string }> {
    return this.client.post<{ message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/disable`,
    );
  }

  /**
   * `POST /api/v1/admin/users/{id}/reject` → `{ message }`. Removes / disables a
   * still-pending signup (declines the approval request).
   */
  reject(id: string | number): Promise<{ message: string }> {
    return this.client.post<{ message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/reject`,
    );
  }

  /** `GET /api/v1/admin/users/{id}` → unwraps `{ user }`. */
  async get(id: string | number): Promise<User> {
    const { user } = await this.client.get<{ user: User }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}`,
    );
    return normalizeUser(user);
  }

  /**
   * `POST /api/v1/admin/users` → `201 { user_id, message }`.
   *
   * `user_id` is the new user's UUID: `UserRepository::create()` is typed
   * `: string` and returns `generateUuid()`, and `AdminUserController::create()`
   * passes it through uncast. (Its docblock still claims `int` — the docblock is
   * wrong, the code is right.) Contrast {@link createProfile}, whose controller
   * *does* apply a `(int)` cast to the same kind of value; that asymmetry is what
   * makes the profile one a defect rather than a convention.
   */
  create(input: CreateUserInput): Promise<{ user_id: string; message: string }> {
    return this.client.post<{ user_id: string; message: string }>('/api/v1/admin/users', input);
  }

  /** `PUT /api/v1/admin/users/{id}` → `{ message }`. */
  update(id: string | number, input: UpdateUserInput): Promise<{ message: string }> {
    return this.client.put<{ message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}`,
      input,
    );
  }

  /** `DELETE /api/v1/admin/users/{id}` → `{ message }`. */
  remove(id: string | number): Promise<{ message: string }> {
    return this.client.delete<{ message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}`,
    );
  }

  /**
   * `POST /api/v1/admin/users/{id}/set-admin` → `{ message }`.
   * Sends `{ is_admin: boolean }` (real boolean, not 0/1).
   */
  setAdmin(id: string | number, isAdmin: boolean): Promise<{ message: string }> {
    return this.client.post<{ message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/set-admin`,
      { is_admin: isAdmin },
    );
  }

  /**
   * `POST /api/v1/admin/users/{id}/reset-password` → `{ message, new_password }`.
   * The plaintext password is only available in this response.
   */
  resetPassword(id: string | number): Promise<{ message: string; new_password: string }> {
    return this.client.post<{ message: string; new_password: string }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/reset-password`,
    );
  }

  // ── Relay bandwidth: quota + throttle (hub-only, S41/S42/S43) ────────────────

  /**
   * `GET /api/v1/admin/users/{id}/bandwidth` → the user's current-period relay
   * usage + configured caps ({@link UserBandwidth}). A user with no row yet reads
   * back as zeroed usage + unlimited caps (a real payload, not a 404). Hub-only.
   */
  async getBandwidth(id: string | number): Promise<UserBandwidth> {
    const raw = await this.client.get<Record<string, unknown>>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/bandwidth`,
    );
    return normalizeBandwidth(raw ?? {});
  }

  /**
   * `PUT /api/v1/admin/users/{id}/throttle` → set the user's durable relay
   * bandwidth throttle. Body `{ throttle_bps }` MUST be one of
   * {@link THROTTLE_BPS_LEVELS} (`0` = Unlimited, or 1/3/5/10/20/50 Mbps in bps) —
   * any other value is a `400 invalid_throttle`. Returns the updated
   * {@link UserBandwidth} rollup. Hub-only.
   */
  async setThrottle(id: string | number, throttleBps: number): Promise<UserBandwidth> {
    const raw = await this.client.put<Record<string, unknown>>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/throttle`,
      { throttle_bps: throttleBps },
    );
    return normalizeBandwidth(raw ?? {});
  }

  /**
   * `PUT /api/v1/admin/users/{id}/quota` → set the user's monthly download/upload
   * byte caps + concurrent-stream cap. Every value is a non-negative integer
   * (`0` = unlimited); byte caps ≤ 1 PiB, streams ≤ 1000 — out-of-range values are
   * a `400 invalid_quota`. Returns the updated {@link UserBandwidth}. Hub-only.
   */
  async setQuota(id: string | number, input: SetQuotaInput): Promise<UserBandwidth> {
    const raw = await this.client.put<Record<string, unknown>>(
      `/api/v1/admin/users/${encodeURIComponent(id)}/quota`,
      input,
    );
    return normalizeBandwidth(raw ?? {});
  }

  // ── Profiles ───────────────────────────────────────────────────────────────

  /** `GET /api/v1/admin/users/{userId}/profiles` → unwraps `{ profiles }`. */
  async listProfiles(userId: string | number): Promise<Profile[]> {
    const { profiles } = await this.client.get<{ profiles: Profile[] }>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/profiles`,
    );
    return Array.isArray(profiles) ? profiles : [];
  }

  /**
   * `POST /api/v1/admin/users/{userId}/profiles` → `201 { profile_id, message }`.
   *
   * ⚠ `profile_id` is declared `string | number` because the server is currently
   * inconsistent with itself, not because the id is genuinely either shape.
   * `UserProfileManager::create()` is typed `: string` and returns a generated
   * UUID, but `AdminProfileController::createForUser()` serialises it as
   * `'profile_id' => (int) $newId`, and `(int)` of a UUID is `0` (or the leading
   * digits, if the UUID happens to start with one). So the wire value today is a
   * meaningless integer while the contract calls for a UUID string. No caller
   * reads this field — `UsersPage.vue` discards the result and re-lists — so it
   * is inert, but narrowing it to `string` here would declare a value the server
   * does not yet send. Tracked separately; fixing it belongs in phlix-server.
   */
  createProfile(
    userId: string | number,
    input: CreateProfileInput,
  ): Promise<{ profile_id: string | number; message: string }> {
    return this.client.post<{ profile_id: string | number; message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/profiles`,
      input,
    );
  }

  /**
   * `GET /api/v1/admin/profiles/{id}` → unwraps `{ profile }`.
   *
   * Fetches ONE profile by id, which is what an id-keyed screen needs — the
   * per-user {@link listProfiles} is keyed by `userId` and is unusable when all
   * you hold is the profile id itself (as on the parental-controls page, which is
   * routed by `?profile=<id>`).
   *
   * Served by `AdminProfileController::get` (`AdminRoutes.php:264`), which 404s
   * with `{ error: 'Profile not found' }` for an unknown id.
   */
  async getProfile(id: number | string): Promise<Profile> {
    const { profile } = await this.client.get<{ profile: Profile }>(
      `/api/v1/admin/profiles/${encodeURIComponent(id)}`,
    );
    return profile;
  }

  /** `PUT /api/v1/admin/profiles/{id}` → `{ message }`. */
  updateProfile(id: string | number, input: UpdateProfileInput): Promise<{ message: string }> {
    return this.client.put<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(id)}`,
      input,
    );
  }

  /** `DELETE /api/v1/admin/profiles/{id}` → `{ message }`. */
  removeProfile(id: string | number): Promise<{ message: string }> {
    return this.client.delete<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(id)}`,
    );
  }

  /**
   * `POST /api/v1/admin/profiles/{id}/pin` → `{ message }`.
   * Body: `{ pin: "1234" }` — a 4 or 6 digit PIN.
   */
  setPin(id: string | number, pin: string): Promise<{ message: string }> {
    return this.client.post<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(id)}/pin`,
      { pin },
    );
  }

  /** `DELETE /api/v1/admin/profiles/{id}/pin` → `{ message }`. */
  clearPin(id: string | number): Promise<{ message: string }> {
    return this.client.delete<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(id)}/pin`,
    );
  }

  // ── Self-service profiles (S81 routes · S82 consumer) ──────────────────────
  // NOT under `/api/v1/admin`: the `AuthMiddleware` group's
  // `ProfilesController` ownership-checks every call against the CALLER
  // (404 — never 403 — for "no such profile" and "not yours"). Registered in
  // `phlix-server` `Application::loadSelfServiceProfileRoutes()`; both tuples
  // below ship in the vendored route manifest.

  /**
   * `GET /api/v1/profiles` → unwraps `{ profiles }` — the authenticated
   * caller's OWN profiles (hydrated rows, {@link OwnProfile}; active first).
   * Defensively guards the list unwrap so a malformed payload degrades to `[]`
   * rather than throwing, mirroring {@link listProfiles}. Every row is run
   * through {@link normalizeOwnProfile} so `is_active`/`is_admin` are always
   * real booleans.
   */
  async listOwnProfiles(): Promise<OwnProfile[]> {
    const { profiles } = await this.client.get<{ profiles: OwnProfile[] }>('/api/v1/profiles');
    return Array.isArray(profiles) ? profiles.map(normalizeOwnProfile) : [];
  }

  /**
   * `POST /api/v1/profiles/{profileId}/switch` → {@link SwitchProfileResponse}
   * (the re-minted token pair + `user`). This is the ONLY activation route —
   * the server clears-then-sets `is_active` transactionally and re-mints the
   * JWTs for the new profile. The caller MUST persist both tokens (and the
   * returned `user`) exactly as {@link ApiClient} does at login; keeping the
   * old access token would leave every profile-scoped read on the OLD profile.
   */
  switchProfile(profileId: string): Promise<SwitchProfileResponse> {
    return this.client.post<SwitchProfileResponse>(
      `/api/v1/profiles/${encodeURIComponent(profileId)}/switch`,
    );
  }

  /**
   * `POST /api/v1/profiles` → `201 { profile_id: string, message }`.
   * `profile_id` is the NEW UUID as a plain string here — the self-service
   * controller passes `UserProfileManager::create()`'s return through
   * un-cast, unlike the admin create whose `(int)` cast zeroes it (see the
   * note on {@link createProfile}). Max 5 profiles per account is enforced
   * server-side (400 `Maximum profiles reached`).
   */
  createOwnProfile(
    input: CreateOwnProfileInput,
  ): Promise<{ profile_id: string; message: string }> {
    return this.client.post<{ profile_id: string; message: string }>('/api/v1/profiles', input);
  }

  /**
   * `PUT /api/v1/profiles/{profileId}` → `{ message }`. Renames / re-rates the
   * CALLER'S OWN profile. Sending `is_active` is REFUSED (400
   * `profile.use_switch`) — activation is {@link switchProfile} only.
   */
  updateOwnProfile(profileId: string, input: UpdateOwnProfileInput): Promise<{ message: string }> {
    return this.client.put<{ message: string }>(
      `/api/v1/profiles/${encodeURIComponent(profileId)}`,
      input,
    );
  }

  /**
   * `DELETE /api/v1/profiles/{profileId}` → `{ message }`. Refuses the LAST
   * profile with 409 {@link LastProfileConflictBody} (`error` + `message`,
   * S465); deleting the ACTIVE (non-last) profile is allowed — the server
   * heals the session on the next profile-scoped write.
   */
  removeOwnProfile(profileId: string): Promise<{ message: string }> {
    return this.client.delete<{ message: string }>(
      `/api/v1/profiles/${encodeURIComponent(profileId)}`,
    );
  }

  // ── Parental controls ─────────────────────────────────────────────────────────

  /**
   * `GET /api/v1/admin/profiles/{id}/schedules` → list of access schedules.
   */
  async profileSchedules(profileId: string | number): Promise<AccessSchedule[]> {
    const { schedules } = await this.client.get<{ schedules: AccessSchedule[] }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/schedules`,
    );
    return Array.isArray(schedules) ? schedules : [];
  }

  /**
   * `POST /api/v1/admin/profiles/{id}/schedules` → `{ id, message }`.
   */
  createProfileSchedule(
    profileId: string | number,
    name: string,
    startTime: string,
    endTime: string,
    daysOfWeek: string[],
    isActive: boolean,
  ): Promise<{ id: number; message: string }> {
    return this.client.post<{ id: number; message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/schedules`,
      {
        name,
        start_time: startTime,
        end_time: endTime,
        days_of_week: daysOfWeek,
        is_active: isActive,
      },
    );
  }

  /**
   * `PUT /api/v1/admin/profiles/{id}/schedules/{scheduleId}` → `{ schedule, message }`.
   *
   * Edits ONE schedule in place (S202). Before this existed the page implemented
   * "edit" as DELETE-then-CREATE, so a create that failed after the delete had
   * already committed left the profile with **no time restriction at all** — an
   * access-control surface failing in the OPEN direction. There was never a need
   * for that: `PUT /profiles/{profileId}/schedules/{scheduleId}` has been
   * registered all along (`phlix-server/src/Server/Http/Routes/AdminRoutes.php:308`
   * for this admin-prefixed form, and `Application.php:1346` for the un-prefixed
   * one the mobile/Roku clients use), handled by
   * `AccessScheduleController::updateSchedule` (`:217`).
   *
   * ── The wire contract, read off the handler rather than assumed ──────────────
   *
   * Every key is **snake_case**, exactly as the create path takes them: the
   * handler reads `name`, `start_time`, `end_time`, `days_of_week` and
   * `is_active` (`AccessScheduleController.php:243-269`). It reads NOTHING in
   * camelCase, so a camelCase body would be silently discarded and — because
   * every field is individually optional — collapse to `No valid fields to
   * update` / **400** with no clue as to why. That is S234, live today in the
   * mobile and Roku clients; it is not repeated here.
   *
   * All five fields are sent on every call even though the handler treats each as
   * optional. The form is a whole-object editor with every field populated, so a
   * partial body could only ever be produced by omitting a field the user CAN
   * see, and a field the user cleared must be able to travel as its new value.
   *
   * ⚠ `schedule` is not guaranteed to be a schedule OBJECT. The handler
   * serialises `$updated?->toArray() ?? []` (`:282`), and PHP encodes an empty
   * array as a JSON `[]`, so a row that disappeared between the UPDATE and the
   * re-read arrives as an empty ARRAY. It is typed as such deliberately, so no
   * caller can read a field off it without narrowing first. The page ignores this
   * payload entirely and re-lists.
   */
  updateProfileSchedule(
    profileId: string | number,
    scheduleId: number,
    name: string,
    startTime: string,
    endTime: string,
    daysOfWeek: string[],
    isActive: boolean,
  ): Promise<{ schedule: AccessSchedule | never[]; message: string }> {
    return this.client.put<{ schedule: AccessSchedule | never[]; message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/schedules/${encodeURIComponent(scheduleId)}`,
      {
        name,
        start_time: startTime,
        end_time: endTime,
        days_of_week: daysOfWeek,
        is_active: isActive,
      },
    );
  }

  /**
   * `DELETE /api/v1/admin/profiles/{id}/schedules/{scheduleId}` → `{ message }`.
   */
  deleteProfileSchedule(
    profileId: string | number,
    scheduleId: number,
  ): Promise<{ message: string }> {
    return this.client.delete<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/schedules/${encodeURIComponent(scheduleId)}`,
    );
  }

  /**
   * `GET /api/v1/admin/profiles/{id}/tags` → list of profile tags.
   */
  async profileTags(profileId: string | number): Promise<ProfileTag[]> {
    const { tags } = await this.client.get<{ tags: ProfileTag[] }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/tags`,
    );
    return Array.isArray(tags) ? tags : [];
  }

  /**
   * `POST /api/v1/admin/profiles/{id}/tags` → `{ id, message }`.
   */
  addProfileTag(
    profileId: string | number,
    tag: string,
    tagType: 'blocked' | 'allowed',
  ): Promise<{ id: number; message: string }> {
    return this.client.post<{ id: number; message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/tags`,
      { tag, tag_type: tagType },
    );
  }

  /**
   * `DELETE /api/v1/admin/profiles/{id}/tags/{tagId}` → `{ message }`.
   */
  deleteProfileTag(profileId: string | number, tagId: number): Promise<{ message: string }> {
    return this.client.delete<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/tags/${encodeURIComponent(tagId)}`,
    );
  }

  /**
   * `GET /api/v1/admin/profiles/{id}/stream-limits` → stream limit settings.
   */
  async profileStreamLimits(profileId: string | number): Promise<ProfileStreamLimit> {
    return this.client.get<ProfileStreamLimit>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/stream-limits`,
    );
  }

  /**
   * `PUT /api/v1/admin/profiles/{id}/stream-limits` → `{ message }`.
   */
  updateProfileStreamLimits(
    profileId: string | number,
    maxConcurrentStreams: number,
    maxTotalBandwidthKbps: number | null,
  ): Promise<{ message: string }> {
    return this.client.put<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/stream-limits`,
      {
        max_concurrent_streams: maxConcurrentStreams,
        max_total_bandwidth_kbps: maxTotalBandwidthKbps,
      },
    );
  }
}
