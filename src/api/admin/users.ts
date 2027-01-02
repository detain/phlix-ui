/**
 * Admin users + profiles endpoints — account status, users, profiles and parental-control shapes.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { normalizeBool, type ApiClient, type AuthUser } from '../client';
import { asArray, asRecord, asStringArray, isRecord } from './internal/boundaries';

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
 *
 * The row is first PROVED to be a record (ui-admin-010): every caller used to
 * guard only the container (`Array.isArray(users)`) and then map, so a `null`
 * element reached `row.is_admin` here and threw a TypeError out of a boundary
 * the module promises degrades rather than fails. A non-record is dropped.
 */
function normalizeUser(raw: unknown): User | null {
  if (!isRecord(raw)) return null;
  return { ...raw, is_admin: normalizeBool(raw['is_admin']) } as User;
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
   * LOSSY numeric rank from `UserProfileManager::hydrateProfile()` — the value
   * of `ContentRating::RANKS[$row['content_rating']]` (0–7, several codes share
   * a rank; see {@link RATING_RANKS}). It is NEVER a {@link RATING_LABELS} index
   * and NEVER the 0–12 admin write index ({@link RATING_WRITE_ORDER}) — reading
   * it as one silently mismaps the rating (phlix-ui-once-001). The authoritative
   * rating string lives in {@link ProfileSettings.content_rating}; resolve it
   * with {@link resolveRatingCode}. Attached only when a `profile_settings` row
   * exists, like {@link settings}.
   */
  rating?: number;
  /** Attached only when a `profile_settings` row exists — the same server-side
   *  condition that attaches {@link rating}, so rating-present ⇔ settings-present. */
  settings?: ProfileSettings;
  created_at: string;
}

/**
 * Narrow one raw profile row (ui-admin-046).
 *
 * {@link AdminUsersApi.listProfiles} used to end in
 * `Array.isArray(profiles) ? profiles : []` — the container was proved, then
 * EVERY element was handed to the caller under the `Profile[]` type without a
 * look. A `null` row therefore reached the profile grid and threw on
 * `row.name`, and `settings` — declared a {@link ProfileSettings} object —
 * could arrive as a string or an array, which `resolveRatingCode` then read
 * `.content_rating` off. `asArray` drops the non-record rows at the shared
 * boundary; this narrows what survives.
 *
 * POSTURE: every wire key is passed through, and a key the server did not
 * send is left ABSENT rather than filled with a default (ui-admin-044's
 * optionality truth). `settings` is genuinely optional —
 * `hydrateProfile()` attaches it only when a `profile_settings` row exists —
 * so inventing `{}` would erase the difference the UI reads as "no
 * authoritative rating". The two ids are likewise passed through untouched:
 * they travel straight into a URL and are never compared or arithmetically
 * ordered, so stringifying one would be a new wire claim, not a guard.
 */
function normalizeProfile(raw: unknown): Profile | null {
  if (!isRecord(raw)) return null;
  // Worked as an open record and asserted ONCE at the return: the spread of a
  // `Record<string, unknown>` does not overlap `Profile`'s required keys, so a
  // direct `as Profile` on it is exactly the unvalidated cast this step exists
  // to remove — and an explicit key-by-key projection would INVENT the keys a
  // partial wire row never sent, which the optionality posture above forbids
  // (`users.fixtures.test.ts` pins a real such row: `{id, name, rating}`).
  const profile: Record<string, unknown> = { ...raw };
  if (!Object.hasOwn(raw, 'settings')) return profile as unknown as Profile;
  const settings = asRecord(raw['settings']);
  const contentRating = settings['content_rating'];
  if (typeof contentRating !== 'string' || contentRating === '') {
    // A present-but-unusable settings block is the same nothing as an absent
    // one, and is made absent here: `resolveRatingCode` must answer `null`,
    // not read `.content_rating` off an array or a string.
    delete profile['settings'];
    return profile as unknown as Profile;
  }
  const normalised: Record<string, unknown> = {
    ...settings,
    content_rating: contentRating,
    pin_required_for_admin: settings['pin_required_for_admin'] === true,
    max_daily_watch_time: asCount(settings['max_daily_watch_time']),
    allow_unrated: settings['allow_unrated'] === true,
  };
  for (const key of ['allowed_genres', 'blocked_genres'] as const) {
    if (Object.hasOwn(settings, key)) normalised[key] = asStringArray(settings[key]);
  }
  profile['settings'] = normalised;
  return profile as unknown as Profile;
}

/** Count coercion for the settings block: finite number, numeric string, else 0. */
function asCount(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return 0;
}

/**
 * The canonical content-rating CODE vocabulary — exactly the strings the server
 * stores in `user_profiles.content_rating` and accepts on the self-service
 * surface. Rating CAPS travel through this module (and the admin pages that
 * consume it) as these codes; the wire integer the admin endpoints demand is
 * derived at the boundary via {@link ratingWriteIndex}.
 *
 * History (phlix-ui-once-001, Critical): this module once exposed a numeric
 * 0–12 `Record<number, string>` whose ordering was the UI's own invented
 * "interleaved age scale" — NOT the server's map. Writing a picker index
 * verbatim stored the wrong rating (PG→NC-17, PG-13→UNRATED), and reading the
 * server's 0–7 lossy rank as a label index displayed the wrong rating (R→"PG")
 * and re-saved it wrong on a no-op edit. Both classes are structurally dead
 * once the code string is the only thing that travels: there is no free
 * integer left to misinterpret.
 */
export type RatingCode =
  | 'G'
  | 'PG'
  | 'PG-13'
  | 'R'
  | 'NC-17'
  | 'X'
  | 'UNRATED'
  | 'TV-Y'
  | 'TV-G'
  | 'TV-Y7'
  | 'TV-PG'
  | 'TV-14'
  | 'TV-MA';

/**
 * The admin WRITE order: index N of this array is the integer the server's
 * `AdminProfileController::RATING_MAP` (phlix-server, :51-65) maps to code N —
 * 0 G · 1 PG · 2 PG-13 · 3 R · 4 NC-17 · 5 X · 6 UNRATED · 7 TV-Y · 8 TV-G ·
 * 9 TV-Y7 · 10 TV-PG · 11 TV-14 · 12 TV-MA.
 *
 * The order is deliberately the SERVER's (grouped by family), NOT an age
 * ladder — the picker shows these labels in this order, and pinning the exact
 * sequence is what makes {@link ratingWriteIndex} safe. The drift pin in
 * `users.test.ts` re-states the server map verbatim so any server-side reorder
 * reddens the suite instead of silently mis-storing caps. (Lifting the map to
 * a phlix-contracts SSOT fixture is a funded follow-on — until then this is
 * the ui-local canonical copy, mirror of server truth.)
 */
export const RATING_WRITE_ORDER: readonly RatingCode[] = [
  'G',
  'PG',
  'PG-13',
  'R',
  'NC-17',
  'X',
  'UNRATED',
  'TV-Y',
  'TV-G',
  'TV-Y7',
  'TV-PG',
  'TV-14',
  'TV-MA',
];

/**
 * Display labels keyed by {@link RatingCode}. The "(Movies)"/"(TV)" family
 * hint distinguishes the two vocabularies in a flat picker. Keyed by code —
 * NOT by integer — so there is no index to confuse with the write order or
 * with the server's lossy read-back rank.
 */
export const RATING_LABELS: Record<RatingCode, string> = {
  G: 'G — General Audiences (Movies)',
  PG: 'PG — Parental Guidance (Movies)',
  'PG-13': 'PG-13 — Parents Strongly Cautioned (Movies)',
  R: 'R — Restricted (Movies)',
  'NC-17': 'NC-17 — No One 17 & Under (Movies)',
  X: 'X — Adult (Movies)',
  UNRATED: 'UNRATED — Unrated Content',
  'TV-Y': 'TV-Y — All Children (TV)',
  'TV-G': 'TV-G — General Audience (TV)',
  'TV-Y7': 'TV-Y7 — Older Children (TV)',
  'TV-PG': 'TV-PG — Parental Guidance (TV)',
  'TV-14': 'TV-14 — Parents Strongly Cautioned (TV)',
  'TV-MA': 'TV-MA — Mature Audience (TV)',
};

/**
 * Mirror of the server's `ContentRating::RANKS` (phlix-server
 * `src/Media/Library/ContentRating.php:49-63`): the LOSSY 0–7 maturity rank the
 * admin read-back (`hydrateProfile`'s `rating` field) carries. Several codes
 * share a rank (G/TV-Y/TV-G = 0, PG/TV-PG = 2, PG-13/TV-14 = 3, R/TV-MA = 4),
 * which is exactly why the rank can display and write nothing — it exists here
 * only so the drift pin can assert the server's read-back and this module's
 * vocabulary agree.
 */
export const RATING_RANKS: Record<RatingCode, number> = {
  G: 0,
  'TV-Y': 0,
  'TV-G': 0,
  'TV-Y7': 1,
  PG: 2,
  'TV-PG': 2,
  'PG-13': 3,
  'TV-14': 3,
  R: 4,
  'TV-MA': 4,
  'NC-17': 5,
  X: 6,
  UNRATED: 7,
};

/** Highest valid admin WRITE index (0-based) — the server's `MAX_RATING_INT`. */
export const RATING_MAX = RATING_WRITE_ORDER.length - 1;

/** Rating options for select elements, in {@link RATING_WRITE_ORDER} order. */
export const RATING_OPTIONS: ReadonlyArray<{ value: RatingCode; label: string }> =
  RATING_WRITE_ORDER.map((value) => ({ value, label: RATING_LABELS[value] }));

/**
 * Convert a {@link RatingCode} to the integer the admin endpoints demand
 * (position in {@link RATING_WRITE_ORDER} — the server's `RATING_MAP` key).
 * Fails LOUD on anything else, including legacy numeric call sites: the old
 * `Record<number, …>` table let `4` mean PG, while the server maps 4 to NC-17
 * — passing a stale integer through silently would recreate phlix-ui-once-001,
 * so unknowns throw at the boundary instead.
 */
export function ratingWriteIndex(code: RatingCode): number {
  const index = RATING_WRITE_ORDER.indexOf(code);
  if (index === -1) {
    throw new Error(
      `Unknown content rating "${String(code)}" — expected one of: ${RATING_WRITE_ORDER.join(', ')}`,
    );
  }
  return index;
}

/**
 * Server-accepted aliases (`ContentRating::normalize()` in phlix-server):
 * inputs that normalize TO a canonical code. Keyed by the uppercased source
 * form; lookup trims + uppercases first.
 */
const RATING_ALIASES: Record<string, RatingCode> = {
  NR: 'UNRATED',
  'NOT RATED': 'UNRATED',
  UR: 'UNRATED',
  'TV-Y7-FV': 'TV-Y7',
};

/**
 * Normalize a wire/alias rating STRING to a canonical {@link RatingCode},
 * mirroring the server's `ContentRating::normalize()` posture (trim, uppercase,
 * alias map). Returns `null` for unknown/empty input — callers decide the
 * fallback; nothing here guesses. The own-property guard keeps prototype keys
 * (`constructor`…) from resolving.
 */
export function normalizeRatingCode(raw: string | null | undefined): RatingCode | null {
  if (typeof raw !== 'string') return null;
  const upper = raw.trim().toUpperCase();
  if (upper === '') return null;
  const aliased = Object.prototype.hasOwnProperty.call(RATING_ALIASES, upper)
    ? RATING_ALIASES[upper]
    : upper;
  return Object.prototype.hasOwnProperty.call(RATING_LABELS, aliased)
    ? (aliased as RatingCode)
    : null;
}

/**
 * The AUTHORITATIVE rating of a hydrated profile row: the settings
 * `content_rating` string, normalized. NEVER derived from the numeric
 * `rating` rank field — the rank is lossy (R and TV-MA are both 4) and is not
 * a label index. `null` when the row has no settings block or an
 * unrecognized value; the read-back emits `rating` and `settings` under the
 * same server-side condition, so a rating-present/settings-absent row should
 * not occur — but nothing in here depends on that.
 */
export function resolveRatingCode(row: Profile): RatingCode | null {
  return normalizeRatingCode(row.settings?.content_rating);
}

/**
 * Badge/table label for a hydrated profile row: the {@link RATING_LABELS}
 * entry for its resolved code, or `'Unknown'` when no authoritative rating is
 * present. An out-of-range/absent rank NEVER renders a real rating label.
 */
export function ratingDisplayLabel(row: Profile): string {
  const code = resolveRatingCode(row);
  return code ? RATING_LABELS[code] : 'Unknown';
}

/**
 * The joined `profile_settings` block a hydrated profile row carries WHEN the
 * settings row exists (`UserProfileManager::hydrateProfile()` attaches it under
 * that condition only, so the field is genuinely optional on the wire).
 */
export interface ProfileSettings {
  /** The rating STRING vocabulary (`G`, `PG-13`, `TV-MA`, …) — NOT the lossy
   *  0–7 rank and NOT the 0–12 admin write index. Authoritative: resolve it
   *  with {@link normalizeRatingCode}. */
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
  /** LOSSY 0–7 maturity rank (`ContentRating::RANKS`, see {@link RATING_RANKS});
   *  attached only when a settings row exists — same as {@link settings}. Not a
   *  label index and not a write index; read {@link settings} instead. */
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
function normalizeOwnProfile(raw: unknown): OwnProfile | null {
  if (!isRecord(raw)) return null;
  return {
    ...raw,
    is_active: normalizeBool(raw['is_active']),
    is_admin: normalizeBool(raw['is_admin']),
  } as OwnProfile;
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
  /** Content-rating cap as a canonical {@link RatingCode}; converted to the
   *  server's 0–12 admin write integer at the boundary ({@link ratingWriteIndex}). */
  rating: RatingCode;
}

/** Body accepted by {@link AdminUsersApi.updateProfile}. */
export interface UpdateProfileInput {
  name?: string;
  /** Canonical {@link RatingCode}; converted at the boundary. */
  rating?: RatingCode;
}

/**
 * Body accepted by {@link AdminUsersApi.createOwnProfile} (self-service
 * `POST /api/v1/profiles`). The name is required and validated 3-50 chars
 * server-side; `content_rating` travels as the RATING STRING (`G`, `PG-13`, …)
 * — the same canonical {@link RatingCode} vocabulary the admin surface now
 * uses; the admin endpoints convert it to their 0-12 write integer at the
 * boundary ({@link ratingWriteIndex}), this one sends the string directly.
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
 * server's `DELETE /api/v1/profiles/{id}` answers 409 through `Response::error`
 * (phlix-server `src/Server/Http/Response.php:264-267`), whose envelope law is
 * `{ "error": <human message>, "code": <registered code> }`:
 * `{ "error": "This is your last profile, so it cannot be deleted",
 * "code": "profile.last_profile" }` — `error` is the display text
 * (`ApiClient.extractError` passes it through), `code` the machine token
 * (`wireErrorCode` reads it into the store's `errorCode` slot). There is NO
 * `message` key. Earlier test stubs carried the token in `error` and prose in
 * `message` — a shape the wire never had (S-admin-031); stubs must be built
 * from these constants so the shape under test matches production.
 * (The sibling switch endpoint has NO 409 path — only 400/401/404.)
 */
export const PROFILE_LAST_ERROR_CODE = 'profile.last_profile';

/** Human-readable text the server pairs with {@link PROFILE_LAST_ERROR_CODE}. */
export const PROFILE_LAST_ERROR_TEXT = 'This is your last profile, so it cannot be deleted';

/** The exact 409 body shape for {@link AdminUsersApi.removeOwnProfile}. */
export interface LastProfileConflictBody {
  error: typeof PROFILE_LAST_ERROR_TEXT;
  code: typeof PROFILE_LAST_ERROR_CODE;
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
 * The members of {@link ProfileTag['tag_type']} as an exhaustive `Record`, so
 * the whitelist cannot silently lag the union — the same compile-time posture
 * `maintenance.ts` takes with `JOB_STATUS_MEMBERS` (S-ui-admin-05).
 */
const TAG_TYPE_MEMBERS: Record<ProfileTag['tag_type'], true> = {
  blocked: true,
  allowed: true,
};

/**
 * Narrow one raw access-schedule row (ui-admin-046).
 *
 * `is_active` is a TINYINT column on this surface and is coerced through
 * {@link normalizeBool} to the declared `boolean`, and `days_of_week` is the
 * nested container the old code let through unvalidated — a row whose value
 * was the JSON string `"mon,tue"`, or an array carrying one `null`, reached
 * the parental-controls page and threw on `.join`/`.map`. Both are fields the
 * page DEREFERENCES, which is why they are coerced even when absent (the
 * declared type must hold for a consumer that reads them unguarded).
 *
 * `profile_id` is deliberately copied ONLY when the wire sent it: unlike the
 * two above it is never read by any consumer (the page addresses a schedule
 * by `id` in the URL), so an absent one cannot throw — and inventing a UUID
 * for a row the server did not attribute would be a false claim, not a guard.
 * `id` is the same story in the opposite direction: it names every mutation
 * URL, so a row without one is unusable and is dropped.
 */
function normalizeAccessSchedule(raw: unknown): AccessSchedule | null {
  if (!isRecord(raw)) return null;
  const id = asCount(raw['id']);
  if (id === 0 && !Object.hasOwn(raw, 'id')) return null;
  const row: Record<string, unknown> = { ...raw };
  row['id'] = id;
  row['days_of_week'] = asStringArray(raw['days_of_week']);
  row['is_active'] = normalizeBool(raw['is_active']);
  if (Object.hasOwn(raw, 'profile_id')) {
    row['profile_id'] = typeof raw['profile_id'] === 'string' ? raw['profile_id'] : String(raw['profile_id']);
  }
  for (const key of ['name', 'start_time', 'end_time'] as const) {
    if (typeof raw[key] !== 'string') row[key] = '';
  }
  return row as unknown as AccessSchedule;
}

/**
 * Narrow one raw profile-tag row (ui-admin-046). `tag_type` selects which list
 * the page renders the tag into, so an unrecognized wire string is DROPPED
 * rather than defaulted: guessing `allowed` would silently un-block content an
 * operator meant to block, and guessing `blocked` would hide a tag. Both
 * directions are wrong, so the row does not cross the boundary. Same for a row
 * without an `id` — it cannot be deleted. `tag` is coerced to the declared
 * string because the chip renders it directly.
 */
function normalizeProfileTag(raw: unknown): ProfileTag | null {
  if (!isRecord(raw)) return null;
  const tagType = raw['tag_type'];
  if (
    typeof tagType !== 'string' ||
    !Object.prototype.hasOwnProperty.call(TAG_TYPE_MEMBERS, tagType)
  ) {
    return null;
  }
  const id = asCount(raw['id']);
  if (id === 0 && !Object.hasOwn(raw, 'id')) return null;
  const row: Record<string, unknown> = { ...raw };
  row['id'] = id;
  row['tag'] = typeof raw['tag'] === 'string' ? raw['tag'] : '';
  row['tag_type'] = tagType;
  if (Object.hasOwn(raw, 'profile_id')) {
    row['profile_id'] = typeof raw['profile_id'] === 'string' ? raw['profile_id'] : String(raw['profile_id']);
  }
  return row as unknown as ProfileTag;
}

/**
 * The `stream_limits` INNER object both stream-limit routes answer with — the
 * shape {@link unwrapStreamLimits} hands callers.
 *
 * ⚠ This type is a PROJECTION, not the whole wire object. The server's inner
 * object carries a third key, `profile_id`
 * (`phlix-server src/Access/ProfileStreamLimit.php:76-83`), which is left
 * undeclared here on purpose: the client supplied that id in the URL, so
 * reading it back is dead weight. It is still PRESENT at runtime — the unwrap
 * passes the object through verbatim rather than picking keys — and
 * `users.fixtures.test.ts` pins it so the omission stays a documented choice
 * instead of a second drift.
 *
 * The two declared fields are `INT UNSIGNED` on
 * `profile_stream_limits` (`migrations/063_device_stream_limits.sql:8`, `:9`),
 * which is `NOT NULL` / `NULL`-able respectively, so the bandwidth cap really is
 * `number | null` and the stream cap really is a plain number.
 */
export interface ProfileStreamLimit {
  max_concurrent_streams: number;
  max_total_bandwidth_kbps: number | null;
}

/**
 * Strip the `{ stream_limits }` envelope both stream-limit routes answer with
 * (S-admin-002).
 *
 * `StreamLimitController` never emits the flat object: GET answers
 * `{ stream_limits: $limits->toArray() }`
 * (`phlix-server src/Server/Http/Controllers/StreamLimitController.php:82-84`)
 * and PUT answers `{ stream_limits: …, message: … }` (`:135-138`). Before this
 * helper existed both client methods returned `this.client.get<ProfileStreamLimit>()`
 * / `put<…>()` straight through, so callers were handed the WRAPPER while the
 * signature promised the flat object — every field read was `undefined` at
 * runtime and type-checked only because the lie sat in the declaration.
 * `ParentalControlsPage.vue` paid for it: its prefill fell through `?? 1` /
 * `?? ''` and the read-only card rendered `'Not set'` for a profile that had
 * real caps.
 *
 * Returns `null` when the body carries no usable `stream_limits` OBJECT. That is
 * the honest answer for a proxy or an older build that hands back something
 * else: the server itself always produces a DTO
 * (`StreamSessionService::getStreamLimit` falls back to
 * `access.default_concurrent_streams` when no `profile_stream_limits` row
 * exists), so a missing wrapper is a foreign shape, not a "profile has no
 * limits" signal — the latter arrives as a real object with a `null` cap.
 *
 * Deliberately NO coercion of the two numeric fields: wire-boundary hardening
 * across the admin API is S-admin-010's remit, and inventing a cast here would
 * pre-empt its per-row ruling.
 */
function unwrapStreamLimits(body: unknown): ProfileStreamLimit | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null;
  const limits = (body as { stream_limits?: unknown }).stream_limits;
  if (typeof limits !== 'object' || limits === null || Array.isArray(limits)) return null;
  return limits as ProfileStreamLimit;
}

/**
 * Pagination metadata the server echoes on `GET /api/v1/admin/users`
 * (S-ui-admin-28, server 7c78e57a). `limit`/`offset` are the CLAMPED effective
 * values (limit 1..100, offset ≥ 0), `total` is the COUNT(*) for the same
 * status filter, `count` the rows in THIS window. A page past the end returns
 * `users: []` with `count: 0` while `total` stays the full count.
 */
export interface UserListPagination {
  limit: number;
  offset: number;
  total: number;
  count: number;
}

/** One window of the admin user list: rows + the server's pagination truth. */
export interface UserListPage {
  users: User[];
  pagination: UserListPagination;
}

/**
 * Boundary coercion for pagination integers (admin-046): a finite non-negative
 * number (or numeric string) floors to an integer; anything else — absent,
 * null, negative, `NaN`, empty/whitespace string — falls back to the caller's
 * request-time value so a pre-pagination server (which sends no `pagination`
 * key at all) degrades to an honest mirror instead of a wrong page.
 */
function paginationInt(value: unknown, fallback: number): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : fallback;
  }
  return fallback;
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
 *  - `rating` travels as a canonical {@link RatingCode}; create/update convert
 *    it to the server's 0-12 admin write integer via {@link ratingWriteIndex}
 *    at the boundary, and an unknown value throws there instead of silently
 *    selecting a different rating (phlix-ui-once-001).
 *  - `POST /profiles/{id}/pin` accepts `{ pin: "1234" }` — 4 or 6 digits.
 *  - Max 5 profiles per user is enforced server-side.
 *  - `listPage()` consumes the additive `pagination` object on the users list
 *    (`{ users, pagination }`, S-ui-admin-28) — the only endpoint in this
 *    wrapper carrying window metadata; `pagination.total` is the render truth.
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
    const { users } = await this.client.get<{ users: unknown }>(`/api/v1/admin/users${query}`);
    return asArray(users)
      .map(normalizeUser)
      .filter((u): u is User => u !== null);
  }

  /**
   * `GET /api/v1/admin/users?limit=&offset=` → unwraps
   * `{ users, pagination }` (S-ui-admin-28, server 7c78e57a).
   *
   * Both window keys are ALWAYS sent: their presence is the server's mode
   * switch into paginated mode (deterministic `ORDER BY username ASC, id ASC`,
   * `pagination.total` = COUNT(*) for the same status filter). `limit` is
   * clamped 1..100 server-side, so callers stay ≤ 100.
   *
   * Fail-safe mirror: if the response carries no `pagination` (a pre-pagination
   * server), the metadata is reconstructed from the request window
   * (`total = offset + rows.length`), keeping callers whole instead of crashing.
   */
  async listPage(params: {
    limit: number;
    offset: number;
    status?: UserStatus;
  }): Promise<UserListPage> {
    const parts: string[] = [];
    if (params.status) parts.push(`status=${encodeURIComponent(params.status)}`);
    parts.push(`limit=${params.limit}`, `offset=${params.offset}`);
    const body = await this.client.get<{
      users?: unknown;
      pagination?: Partial<UserListPagination>;
    }>(`/api/v1/admin/users?${parts.join('&')}`);
    const users = asArray(body.users)
      .map(normalizeUser)
      .filter((u): u is User => u !== null);
    return {
      users,
      pagination: {
        limit: paginationInt(body.pagination?.limit, params.limit),
        offset: paginationInt(body.pagination?.offset, params.offset),
        total: paginationInt(body.pagination?.total, params.offset + users.length),
        count: paginationInt(body.pagination?.count, users.length),
      },
    };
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
    const { user } = await this.client.get<{ user: unknown }>(
      `/api/v1/admin/users/${encodeURIComponent(id)}`,
    );
    // A `null`/non-record body used to be returned verbatim and dereferenced
    // by the caller (ui-admin-010); it degrades to an empty row instead.
    return (
      normalizeUser(user) ?? {
        id: String(id),
        username: '',
        email: '',
        is_admin: false,
        created_at: '',
        updated_at: '',
      }
    );
  }

  /**
   * `POST /api/v1/admin/users` → `201 { user_id, message }`.
   *
   * `user_id` is the new user's UUID: `UserRepository::create()` is typed
   * `: string` and returns `generateUuid()`, and `AdminUserController::create()`
   * passes it through uncast. (Its docblock still claims `int` — the docblock is
   * wrong, the code is right.) Same pass-through shape as {@link createProfile}
   * ever since the S233 defect (c) cure removed that path's historical `(int)`
   * cast — both admin UUIDs now travel as plain strings.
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
    const { profiles } = await this.client.get<{ profiles: unknown }>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/profiles`,
    );
    // ui-admin-046: the container guard was the whole validation, so every row
    // crossed as a `Profile` unchecked — the drift class this file's own
    // {@link normalizeUser} already solved for user rows.
    return asArray(profiles)
      .map(normalizeProfile)
      .filter((p): p is Profile => p !== null);
  }

  /**
   * `POST /api/v1/admin/users/{userId}/profiles` → `201 { profile_id, message }`.
   *
   * `profile_id` is the NEW profile's UUID as a plain STRING: the controller
   * emits `UserProfileManager::create()`'s return exactly as produced
   * (`'profile_id' => $newId`). The historical `(int)` cast — which zeroed
   * every UUID not starting with a digit — was cured by S233 defect (c) in
   * `AdminProfileController.php:158-168` (landing f2e4091c, 2026-08-04), so
   * the admin path now matches the self-service twin in {@link
   * createOwnProfile}. Callers still discard the value (e.g. `UsersPage.vue`
   * re-lists after create).
   */
  createProfile(
    userId: string | number,
    input: CreateProfileInput,
  ): Promise<{ profile_id: string; message: string }> {
    return this.client.post<{ profile_id: string; message: string }>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}/profiles`,
      { name: input.name, rating: ratingWriteIndex(input.rating) },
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
    const { profile } = await this.client.get<{ profile: unknown }>(
      `/api/v1/admin/profiles/${encodeURIComponent(id)}`,
    );
    // A malformed body degrades to a row that says "no name, no rating" rather
    // than handing the caller `undefined` to dereference — the same posture the
    // list takes by dropping the row.
    return (
      normalizeProfile(profile) ?? {
        id: '',
        user_id: '',
        name: '',
        pin_hash: null,
        created_at: '',
      }
    );
  }

  /** `PUT /api/v1/admin/profiles/{id}` → `{ message }`. Only defined fields
   *  travel; `rating` converts to the server's 0-12 write integer at the
   *  boundary ({@link ratingWriteIndex}) and throws on an unknown code. */
  updateProfile(id: string | number, input: UpdateProfileInput): Promise<{ message: string }> {
    const body: { name?: string; rating?: number } = {};
    if (input.name !== undefined) body.name = input.name;
    if (input.rating !== undefined) body.rating = ratingWriteIndex(input.rating);
    return this.client.put<{ message: string }>(
      `/api/v1/admin/profiles/${encodeURIComponent(id)}`,
      body,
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
    const { profiles } = await this.client.get<{ profiles: unknown }>('/api/v1/profiles');
    return asArray(profiles)
      .map(normalizeOwnProfile)
      .filter((p): p is OwnProfile => p !== null);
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
   * un-cast, exactly as the admin create has done since the S233 defect (c)
   * cure removed its historical `(int)` cast (see the note on
   * {@link createProfile}). Max 5 profiles per account is enforced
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
   * profile with 409 {@link LastProfileConflictBody} (`error` + `code`,
   * S465/S-admin-031); deleting the ACTIVE (non-last) profile is allowed — the
   * server heals the session on the next profile-scoped write.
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
    const { schedules } = await this.client.get<{ schedules: unknown }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/schedules`,
    );
    // ui-admin-046: the declared row shape was asserted, never checked.
    return asArray(schedules)
      .map(normalizeAccessSchedule)
      .filter((s): s is AccessSchedule => s !== null);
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
   * serialises `$updated?->toArray() ?? []` (`AccessScheduleController.php:296-297`
   * at server 8bd6a271), and PHP encodes an empty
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
    const { tags } = await this.client.get<{ tags: unknown }>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/tags`,
    );
    // ui-admin-046: `tag_type` picks which list the page renders the tag into,
    // so an unrecognized value is dropped rather than guessed (see
    // {@link normalizeProfileTag}).
    return asArray(tags)
      .map(normalizeProfileTag)
      .filter((t): t is ProfileTag => t !== null);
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
   * `GET /api/v1/admin/profiles/{id}/stream-limits` → the stream limit settings.
   *
   * The wire answer is the ENVELOPE `{ stream_limits: {…} }`, so the reply is
   * unwrapped here before it reaches callers (S-admin-002) — see
   * {@link unwrapStreamLimits}. `null` means the body carried no usable
   * `stream_limits` object.
   */
  async profileStreamLimits(
    profileId: string | number,
  ): Promise<ProfileStreamLimit | null> {
    const body = await this.client.get<unknown>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/stream-limits`,
    );
    return unwrapStreamLimits(body);
  }

  /**
   * `PUT /api/v1/admin/profiles/{id}/stream-limits` →
   * `{ stream_limits, message }` with the caps UNWRAPPED (S-admin-002).
   *
   * `StreamLimitController::updateStreamLimits` re-reads the row and answers
   * `{ stream_limits: $updatedLimits->toArray(), message: 'Stream limits updated.' }`
   * (`:135-138`) — it does NOT answer a bare `{ message }`, which is what the
   * old signature claimed. `stream_limits` is the same inner object the GET
   * hands out (so the server's stored truth is visible without a refetch);
   * `null` there means an envelope the client could not read, exactly as in
   * {@link profileStreamLimits}.
   */
  async updateProfileStreamLimits(
    profileId: string | number,
    maxConcurrentStreams: number,
    maxTotalBandwidthKbps: number | null,
  ): Promise<{ stream_limits: ProfileStreamLimit | null; message: string }> {
    const body = await this.client.put<unknown>(
      `/api/v1/admin/profiles/${encodeURIComponent(profileId)}/stream-limits`,
      {
        max_concurrent_streams: maxConcurrentStreams,
        max_total_bandwidth_kbps: maxTotalBandwidthKbps,
      },
    );
    const message =
      typeof body === 'object' &&
      body !== null &&
      typeof (body as { message?: unknown }).message === 'string'
        ? (body as { message: string }).message
        : '';
    return { stream_limits: unwrapStreamLimits(body), message };
  }
}
/**
 * Admin-057 unissued-route triage (planned vs dead) — [S-ui-admin-31].
 * Verified against phlix-server `8bd6a271…` (route manifest regen #40,
 * contracts `50b0a88`). This module's namespace carries these REGISTERED
 * routes it does not yet issue — each maps to a live handler, so ALL are
 * PLANNED; none are dead:
 *   GET /api/v1/admin/profiles/{profileId}/active-streams → AdminRoutes.php:348 (StreamLimitController getActiveStreams) — per-profile live-stream detail; the module issues the profile-level limit surface.
 *   GET /api/v1/admin/profiles/{profileId}/schedules/{scheduleId} → AdminRoutes.php:321 (AccessScheduleController getSchedule) — single-schedule detail read; PUT/DELETE twins are issued, the GET one is not.
 * The gate-404 unserved partition (WebhookLogsApi targets, transcoding PUT
 * accelerators — routeGate.admin.test.ts W18) is the MIRROR case: client
 * methods with no server route; it stays documented there, not here.
 */
