/**
 * English error catalog (en) — the baseline code→message map, keyed by the
 * `@phlix/contracts` wire strings.
 *
 * phlix-ui-shell-026 relocated these bytes VERBATIM out of the old
 * single-unit `src/i18n/errors.ts`. Unlike the six translated catalogs
 * this one is EAGER — `../../errors.ts` imports it statically — because it
 * is the degradation floor: `errorCodeMessage` always resolves English
 * without a load step, for the `en` locale and for every locale whose
 * catalog has not been primed yet.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { ErrorCode } from '@phlix/contracts';

export const EN_ERROR_CATALOG: Record<ErrorCode, string> = {
  // ── auth — sign-in / authorization gate failures (both servers) ──
  'auth.required': 'Please sign in to continue.',
  'auth.not_admin': 'This action requires an administrator account.',
  'auth.invalid_token': 'Your sign-in token is invalid or has expired.',
  'auth.user_not_found': 'That account no longer exists.',
  'auth.signups_disabled': 'New account sign-ups are disabled on this server.',
  'auth.account_pending': 'Your account is still awaiting approval.',
  'auth.account_disabled': 'This account has been disabled.',
  'auth.password_change_required': 'You must change your password before continuing.',
  'auth.unauthenticated': 'Sign in before claiming this server.',
  'auth.enrollment_expired':
    'This server’s enrollment token has expired. Enroll it with the hub again.',
  'auth.server_mismatch': 'The enrollment token does not match this server.',
  'auth.missing_credentials': 'Enter your password to link this account.',
  'auth.invalid_credentials': 'The credentials you entered are not correct.',

  // ── hub — server↔hub account-linking failures ──
  'hub.not_enrolled': 'This server is not enrolled with the hub yet.',
  'hub.token_required': 'A hub access token is required for this action.',
  'hub.jwt_invalid': 'The hub token is invalid or has expired.',
  'hub.protocol_unsupported': 'The request did not use the protocol the hub supports.',
  'hub.internal_error': 'The hub hit an unexpected error. Try again in a moment.',

  // ── claim — hub claim-code exchange failures (ride error TEXT until W2) ──
  'claim.code_not_found': 'That claim code was not found. Check it and try again.',
  'claim.code_expired': 'That claim code has expired. Generate a new one and try again.',
  'claim.code_already_claimed': 'That claim code has already been used.',

  // ── server — hub-side lookup / relay / tunnel failures ──
  // The three codes below also surface on Browse as an EmptyState; their
  // English text is kept byte-identical to the strings Browse showed before
  // this catalog existed, so existing expectations stay exact.
  'server.not_found': 'That server could not be found.',
  'server.not_owned': 'This server does not belong to your account.',
  'server.relay_unavailable':
    "This server is online but its secure relay tunnel isn’t connected yet, so its libraries can’t be loaded over the hub. It should reconnect automatically — try again in a moment.",
  'server.offline':
    'This server is offline, so its libraries can’t be loaded. It will be browsable again once it reconnects to the hub.',
  'server.no_tunnel':
    "This server is online but its secure relay tunnel isn’t connected yet, so its libraries can’t be loaded over the hub. It should reconnect automatically — try again in a moment.",
  'server.key_invalid':
    'The server’s signing key failed validation during the claim. Try claiming again.',

  // ── proxy / quota / stream / gateway — hub throttle & routing gates ──
  'proxy.scope_denied': 'Your access token does not have the scope for this request.',
  'quota.exceeded': 'You have reached a quota limit for this account or server.',
  'stream.limit': 'You have reached the maximum number of simultaneous streams.',
  'stream.limit_exceeded':
    'You have reached this server’s limit on simultaneous streams. Stop one and try again.',
  'access.scheduled': 'This profile is only available during its scheduled hours. Try again later.',
  'gateway.timeout': 'The hub gateway timed out waiting for your server. Try again.',

  // ── relay — endpoint-shape refusals ──
  'relay.client_ws_endpoint':
    'This endpoint is a client WebSocket mount — it cannot be opened with a plain request.',
  'relay.ws_http_endpoint':
    'This endpoint is a relay WebSocket mount — it cannot be opened with a plain request.',
  'relay.encode_error': 'The relay failed to encode the message. Try again.',

  // ── mcp — tool-protocol surface failures ──
  'mcp.unknown_tool': 'That MCP tool does not exist.',
  'mcp.scope_denied': 'Your MCP token does not allow this tool.',
  'mcp.streaming_unsupported': 'Streaming responses are not supported on this MCP surface.',
  'mcp.sse_not_acceptable': 'This MCP request must accept a Server-Sent Events response.',
  'mcp.unsupported_protocol_version': 'This MCP protocol version is not supported.',

  // ── mcp_token — personal access token CRUD ──
  'mcp_token.no_valid_scopes': 'None of the requested token scopes are valid.',
  'mcp_token.not_found': 'That MCP access token no longer exists.',

  // ── alexa — voice adapter failures ──
  'alexa.streaming_unsupported': 'Streaming is not supported through the Alexa adapter.',
  'alexa.malformed_envelope': 'The Alexa request envelope was malformed.',
  'alexa.verification_error': 'The Alexa request could not be verified. Try again.',
  'alexa.missing_cert_chain_url': 'The Alexa request did not include its certificate chain URL.',
  'alexa.missing_signature_header': 'The Alexa request did not include a signature header.',
  'alexa.empty_body': 'The Alexa request arrived with an empty body.',
  'alexa.cert_url_rejected':
    'The certificate URL on the Alexa request was outside Amazon’s allowed domains.',
  'alexa.cert_fetch_failed':
    'The server could not fetch the certificate chain for the Alexa request.',
  'alexa.cert_chain_malformed': 'The certificate chain sent with the Alexa request was malformed.',
  'alexa.signature_invalid': 'The signature on the Alexa request did not pass verification.',
  'alexa.cert_expired': 'The certificate that signed the Alexa request has expired.',
  'alexa.cert_san_mismatch':
    'The certificate on the Alexa request was not issued for an Alexa domain.',
  'alexa.cert_chain_untrusted':
    'The Alexa request’s certificate chain does not anchor on Amazon’s root certificate.',
  'alexa.timestamp_malformed': 'The timestamp header on the Alexa request was unparseable.',
  'alexa.timestamp_missing': 'The Alexa request did not include a timestamp header.',
  'alexa.timestamp_stale':
    'The timestamp on the Alexa request was too old. Check the server clock.',

  // ── tls / csrf / user ──
  'tls.acme_not_implemented': 'Automatic TLS certificate issuance is not available yet.',
  'csrf.invalid_origin': 'The request origin failed the CSRF check.',
  'user.not_found': 'Your account could not be found.',

  // ── plugin — server plugin admin/catalog surface ──
  'plugin.name.required': 'A plugin name is required.',
  'plugin.not_found': 'That plugin could not be found.',
  'plugin.url.required': 'A plugin URL is required.',
  'plugin.url.invalid_scheme': 'The plugin URL must use http or https.',
  'plugin.url.blocked': 'This plugin URL is blocked by server policy.',
  'plugin.install.failed': 'Installing the plugin failed.',
  'plugin.enable.failed': 'Enabling the plugin failed.',
  'plugin.settings.invalid': 'The plugin settings are invalid.',
  'plugin.settings.validation_failed': 'The plugin settings failed validation.',
  'plugin.test_not_supported': 'This plugin does not support self-tests.',
  'plugin.update.failed': 'Updating the plugin failed.',
  'plugin.update.no_source': 'This plugin has no update source configured.',
  'plugin.catalog.url.required': 'A catalog URL is required.',
  'plugin.catalog.url.duplicate': 'That plugin catalog URL is already added.',
  'plugin.catalog.url.invalid': 'The plugin catalog URL is invalid.',
  'plugin.auto_update.invalid': 'The auto-update setting is invalid.',
  'plugin.catalog.channel.invalid': 'The catalog update channel is invalid.',

  // ── library ──
  'library.delete_all.confirm_required':
    'Deleting every library at once requires explicit confirmation.',

  // ── metadata — TMDB lookups ──
  'metadata.tmdb_unconfigured': 'TMDB lookups are not configured on this server.',
  'metadata.tmdb_unreachable': 'The metadata provider could not be reached. Try again later.',
  'metadata.no_query': 'Enter a title to search the metadata provider.',
  'metadata.bad_tmdb_id': 'That TMDB identifier is not valid.',
  'metadata.no_match': 'No metadata match was found for this title.',

  // ── poster ──
  'poster.missing_url': 'A poster image URL is required.',
  'poster.poster_not_candidate':
    'That image is not an available poster candidate for this title.',

  // ── profile — ride the `error` TEXT field until W2 promotes them onto `code` ──
  'profile.use_switch': 'To change the active profile, switch to it.',
  'profile.last_profile': 'This is your last profile, so it cannot be deleted.',
  'profile.no_pin': 'This profile has no PIN configured to verify.',
  'profile.pin_mismatch': 'That PIN is not correct.',
  // profile.not_found rides the machine denial_type sub-field today.
  'profile.not_found': 'That profile no longer exists. Pick another one.',

  // ── dlna / casting ──
  'dlna.forbidden': 'This device is not allowed to use DLNA on this server.',
  'casting.disabled': 'Casting is disabled on this server.',

  // ── quickconnect — device pairing rail (bare snake codes) ──
  unauthorized: 'You are not authorized to manage pairing on this server.',
  invalid_secret: 'The pairing secret is not valid. Start pairing again.',
  pairing_not_pending: 'There is no pairing request waiting for approval.',
  consent_required: 'This device must accept the consent prompt before pairing can continue.',
  pairing_not_found: 'That pairing request no longer exists.',
  storage_unavailable: 'Pairing storage is unavailable right now. Try again later.',

  // ── common — cross-surface validation/envelope words (bare snake codes) ──
  rate_limited: 'Too many requests — wait a moment and try again.',
  provider_unavailable: 'The authentication provider is unavailable. Try again later.',
  invalid_request: 'The request was not valid.',
  invalid_body: 'The request body was missing or malformed.',
  invalid_payload: 'The request data was missing or malformed.',
  unknown_error: 'An unexpected error occurred.',
  validation_failed: 'Some fields did not pass validation.',
  admin_required: 'Administrator privileges are required for this action.',
  master_only: 'Only the master account can perform this action.',
  invalid_url: 'The URL provided is not valid.',
  invalid_role: 'The role provided is not valid.',
  invalid_permission: 'The permission provided is not valid.',
  missing_url: 'A URL is required.',
  missing_name: 'A name is required.',
  missing_public_key: 'A public key is required.',
  missing_user_id: 'A user ID is required.',
  missing_server_id: 'A server ID is required.',
  not_server_owner: 'Only the owner of this server can manage it.',
  // reserved — minted at contracts v0.5.5; the hub's two prose-only 404s move onto this word when it re-pins.
  not_found: 'The requested resource was not found.',

  // ── federation — peer / offer / delegation CRUD (bare snake codes) ──
  peer_url_exists: 'A peer with that URL is already added.',
  peer_key_exists: 'A peer with that public key is already added.',
  peer_not_found: 'That federated peer could not be found.',
  offer_not_found: 'That peer offer could not be found.',
  offer_already_responded: 'This offer has already been answered.',
  delegation_not_found: 'That access delegation could not be found.',
  missing_peer_id: 'A peer ID is required.',
  missing_offer_id: 'An offer ID is required.',
  missing_delegation_id: 'A delegation ID is required.',
  missing_library_id: 'A library ID is required.',
  missing_library_name: 'A library name is required.',
  leaf_hub_id_already_bound: 'That server ID is already linked to a different peer.',

  // ── share — library-share CRUD (bare snake codes) ──
  share_not_found: 'That library share could not be found.',
  missing_share_id: 'A share ID is required.',
  missing_collaborator_email: 'A collaborator email address is required.',
  share_exists: 'This library is already shared with that collaborator.',
  not_share_owner: 'Only the share owner can manage this share.',
  missing_permission: 'A permission level is required.',

  // ── invite — invite-link lifecycle (bare snake codes) ──
  missing_link_id: 'An invite link ID is required.',
  invite_link_not_found: 'That invite link could not be found.',
  not_link_owner: 'Only the owner can manage this invite link.',
  missing_token: 'An invite token is required.',
  invalid_invite: 'This invite is not valid.',
  invite_expired_or_exhausted: 'This invite has expired or has been fully used.',

  // ── request — media-request workflow (bare snake codes) ──
  invalid_type: 'The request type is not valid.',
  invalid_tmdb_id: 'The TMDB identifier for this request is not valid.',
  missing_title: 'A title is required.',
  missing_request_id: 'A request ID is required.',
  request_not_found: 'That media request could not be found.',
  not_request_owner: 'Only the requester can manage this request.',
  approve_failed: 'The request could not be approved.',
  deny_failed: 'The request could not be denied.',

  // ── admin — user / quota management (bare snake codes) ──
  user_not_found: 'That user could not be found.',
  cannot_delete_self: 'You cannot delete your own account from here.',
  last_admin: 'This is the last administrator account, so it cannot be changed this way.',
  cannot_demote_self: 'You cannot remove your own administrator role.',
  invalid_quota: 'The quota value is not valid.',
  invalid_throttle: 'The throttle value is not valid.',

  // ── updates — core-update admin surface (bare snake code) ──
  update_check_dispatch_failed: 'The update check could not be started. Try again.',

  // ── identity — linked-account gates (server; ride error TEXT until W2) ──
  'identity.missing_id': 'No linked identity was selected for this action.',
  'identity.not_found': 'That linked identity could not be found.',
  'identity.last_sign_in_method':
    'This is the only sign-in method left on your account, so it cannot be unlinked.',
  'identity.already_linked': 'That provider account is already linked to a different account here.',
  'identity.invalid': 'The provider did not return a usable account identity.',
  'identity.link_unavailable': 'Account linking is temporarily unavailable on this server.',
  'identity.invalid_link_state': 'The linking request expired before it finished. Start again.',

  // ── provider — auth-provider config gates (server; ride error TEXT until W2) ──
  'provider.not_configured': 'No sign-in provider is configured on this server yet.',
  'provider.unknown': 'That sign-in provider is not available on this server.',
  'provider.not_found': 'That sign-in provider could not be found.',
  'provider.invalid_type': 'That provider cannot be used for this kind of sign-in.',
  'provider.missing_client_id': 'The provider client ID is required.',
  'provider.missing_url': 'The provider URL is required.',
  'provider.invalid_url': 'The provider URL is not valid.',

  // ── oauth — browser sign-in callback failures (server; ride error TEXT until W2) ──
  'oauth.missing_code':
    'The sign-in provider returned no authorization code. Try signing in again.',
  'oauth.missing_state': 'The sign-in provider returned no state token. Try signing in again.',
  'oauth.invalid_state':
    'The sign-in attempt no longer matches this browser, or it expired. Try again.',
  'oauth.missing_redirect_uri': 'A redirect address is required to continue this sign-in.',
  'oauth.invalid_redirect_uri': 'That redirect address is not on the server’s allowed list.',
  'oauth.callback_url_not_configured': 'This server has no sign-in callback URL configured yet.',

  // ── ldap — LDAP admin/test failures (server; ride error TEXT / passthrough until W2) ──
  'ldap.missing_host': 'The LDAP server host is required.',
  'ldap.missing_base_dn': 'The LDAP base DN is required.',
  'ldap.invalid_port': 'The LDAP port number is not valid.',
  'ldap.connection_failed': 'The server could not connect to the LDAP directory.',
  'ldap.bind_failed': 'The LDAP credentials could not sign in to the directory.',
  'ldap.error': 'The LDAP directory returned an error.',
  'ldap.runtime_error': 'The LDAP connection test failed unexpectedly.',

  // ── syncplay — dotted twins (reserved; servers switch over in W2) ──
  'syncplay.create_failed': 'The watch group could not be created.',
  'syncplay.join_failed': 'The watch group could not be joined.',
  'syncplay.leave_failed': 'You could not leave the watch group.',
  'syncplay.group_limit_reached': 'The maximum number of watch groups has been reached.',
  'syncplay.group_not_found': 'That watch group no longer exists.',
  'syncplay.invalid_password': 'The group password is not correct.',
  'syncplay.group_full': 'That watch group is full.',
  'syncplay.queue_limit_exceeded': 'The watch queue has reached its maximum size.',

  // ── legacy — SCREAMING_SNAKE SyncPlay WS codes live traffic still speaks ──
  UNKNOWN_MESSAGE: 'The sync session did not understand that message.',
  HANDLER_ERROR: 'The sync session hit an internal error handling your request.',
  NOT_AUTHENTICATED: 'Sign in to the sync session before continuing.',
  NOT_IN_GROUP: 'You are not in a watch group right now.',
  NOT_HOST: 'Only the group host can do that.',
  INVALID_NEW_HOST: 'That member cannot take over as host.',
  MEMBER_NOT_FOUND: 'That group member could not be found.',
  SAME_HOST: 'That member is already the host.',
  CREATE_FAILED: 'The watch group could not be created.',
  JOIN_FAILED: 'The watch group could not be joined.',
  LEAVE_FAILED: 'You could not leave the watch group.',
  PROTOCOL_VERSION_MISMATCH: 'This client’s sync protocol does not match the server’s.',
};
