/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import {
  errorCodeMessage,
  genericSignInFailedMessage,
  isRegisteredErrorCode,
  type PhlixErrorLocale,
} from '../i18n/errors';

/** A resolved redirect-carried auth message. */
export interface RedirectEnvelope {
  kind: 'error' | 'notice';
  message: string;
  /** The machine code when one was carried (or recognized in `error`). */
  code: string | null;
}

/** Bare OAuth-callback codes (GitHub/OIDC `?error=<code>`) mapped onto registered codes. */
const OAUTH_BARE_ALIASES: Record<string, string> = {
  internal: 'unknown_error',
  password_change_required: 'auth.password_change_required',
};

const CODE_SHAPE = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)*$/;

function first(v: unknown): string | null {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === 'string' && raw.trim() !== '' ? raw : null;
}

/**
 * Resolve the server's redirect envelope (`?error=` | `?notice=`, optional `&code=`)
 * into display text.
 *
 * ERROR CHANNEL (ui-design-007): renders ONLY catalog-mapped messages. A
 * registered machine code (`code ?? error` when code-shaped, via the OAuth
 * bare aliases) localizes through the error catalog; anything unmapped —
 * arbitrary human prose or an unregistered code — collapses to the generic
 * sign-in-failed line and the raw value is console-logged, never DOM text.
 * A third-party link authors `?error=`, so verbatim rendering there is a
 * trust-laundering vector inside the `role=alert` box.
 *
 * NOTICE CHANNEL: server-authored human text, rendered verbatim (role=status;
 * the seat's scope is the error channel).
 *
 * Returns null when the query carries no envelope.
 */
export function resolveRedirectEnvelope(
  query: Record<string, unknown>,
  locale?: PhlixErrorLocale | null,
): RedirectEnvelope | null {
  const error = first(query.error);
  const notice = first(query.notice);
  if (error === null && notice === null) return null;
  if (error === null) {
    return { kind: 'notice', message: notice!, code: null };
  }
  const explicit = first(query.code);
  const bare = explicit === null && CODE_SHAPE.test(error) ? error : null;
  let code = explicit ?? bare;
  if (code !== null && !isRegisteredErrorCode(code) && OAUTH_BARE_ALIASES[code]) {
    code = OAUTH_BARE_ALIASES[code]!;
  }
  if (code === null || !isRegisteredErrorCode(code)) {
    // Unmapped: the raw value is attacker-authored URL text. It goes to the
    // console for diagnosis and collapses to the generic line for display.
    console.warn(
      '[phlix-ui] auth redirect carried an unmapped error — rendering the generic sign-in-failed line.',
      'raw:',
      error,
      code === null ? '' : 'code: ' + code,
    );
    return { kind: 'error', message: genericSignInFailedMessage(locale), code };
  }
  return {
    kind: 'error',
    message: errorCodeMessage(code, locale),
    code,
  };
}
