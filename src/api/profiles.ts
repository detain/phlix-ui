/**
 * Profile PIN-verification client (S-ui-once-04 / phlix-ui-once-006).
 *
 * ## Why this file exists next to `src/api/admin/users.ts`
 *
 * The self-service profile routes (`GET/POST /api/v1/profiles`, the CRUD verbs,
 * `POST /profiles/{id}/switch`) live on `AdminUsersApi` — that class is the
 * established profile-route home and is NOT touched here. The PIN VERIFY verb
 * is a ceremony endpoint with a different contract shape (typed outcome
 * classification instead of a payload unwrap), so it ships in its own small
 * typed client built over the same lazy `ApiClient` the profile store already
 * constructs. This keeps the ceremony's wire knowledge in one readable place
 * without widening the admin API surface mid-review-wave.
 *
 * ## Server wire truth (verified against committed phlix-server blobs)
 *
 * `POST /api/v1/profiles/{profileId}/pin/verify` (`ProfilesController::verifyPin`,
 * wired at `Application.php:1771`) takes a JSON body `{ "pin": string }` — the
 * field name is `pin` (NOT `pin_code`) — and answers:
 *
 * - `200 { "verified": true }`      — the PIN matches the profile's stored hash.
 * - `403 { error, code: "profile.pin_mismatch" }` — a PIN is configured and the
 *   submitted one is wrong.
 * - `409 { error, code: "profile.no_pin" }`       — NO PIN is configured on that
 *   profile; the correct client move is the set-PIN surface, never a retry loop.
 * - `429 { error, code: "rate_limited" }` + `Retry-After` — the DB-backed
 *   `rate_limiter.pin_verify` limiter (`RateLimitProfiles::PIN_VERIFY`: 5 hits
 *   per 300 s per profile) rejected the attempt.
 *
 * The error arm carries `{error, code}` (the server's `Response::error`
 * envelope); `ApiClient` surfaces it as an `ApiError` whose message is already
 * localized through `src/i18n/errors.ts` for the two `profile.*` codes above,
 * so callers classify on `status` and display `errMessage(e)` verbatim.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { ApiClient } from './client';

/** `200` body of `POST /profiles/{id}/pin/verify`. */
export interface PinVerifyResponse {
  verified: boolean;
}

export class ProfilesApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * `POST /api/v1/profiles/{profileId}/pin/verify` with body `{ pin }`.
   * Resolves with the server's acknowledgement on `200`; every other outcome
   * throws the `ApiError` `ApiClient` built from the response (status codes
   * 403/409/429 are the ceremony arms — classify on `.status`, see the
   * wire-truth header). No local throttle/pin-state guessing: the server owns
   * both (S-ui-once-04 design law).
   */
  verifyPin(profileId: string, pin: string): Promise<PinVerifyResponse> {
    return this.client.post<PinVerifyResponse>(
      `/api/v1/profiles/${encodeURIComponent(profileId)}/pin/verify`,
      { pin },
    );
  }
}
