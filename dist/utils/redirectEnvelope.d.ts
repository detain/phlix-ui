/**
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type PhlixErrorLocale } from '../i18n/errors';
/** A resolved redirect-carried auth message. */
export interface RedirectEnvelope {
    kind: 'error' | 'notice';
    message: string;
    /** The machine code when one was carried (or recognised in `error`). */
    code: string | null;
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
export declare function resolveRedirectEnvelope(query: Record<string, unknown>, locale?: PhlixErrorLocale | null): RedirectEnvelope | null;
