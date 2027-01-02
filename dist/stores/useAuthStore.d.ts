/**
 * Pinia auth store — session, sign-in/out, profile and token handoff around ApiClient.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type ComputedRef, type InjectionKey } from 'vue';
import { ApiClient, type AuthUser } from '../api/client';
/**
 * ui-design-034 (phlix-ui__design::S-design-026) — the typed injection key for
 * the app-provided auth session.
 *
 * WHY A VIEW AND NOT THE STORE. The value provided under this key IS the whole
 * pinia store (`createPhlixApp` provides `useAuthStore(pinia)`), but the ambient
 * contract consumers were asserting with a double cast
 * (`inject('auth', {…} as {isAdmin:boolean}) as {isAdmin:boolean}`) is only the
 * `isAdmin` read. Declaring the key as that narrow view is what lets BOTH sides
 * compile with zero casts: the full store is structurally assignable to it, and a
 * component that injects it can state a guest default of the same shape instead
 * of lying through an `as`. Widening this interface is ADDITIVE — a host that
 * already provides the store satisfies any member added here.
 *
 * The legacy `'auth'` string key remains honored as a fallback by the consumer
 * seam (same dual-read law as `PHLIX_COMMANDS_INJECTION_KEY` in
 * `useCommandStore.ts`: dev/visual harnesses and existing specs string-provide
 * it, and a host outside this package may too).
 */
export interface AuthInjectView {
    readonly isAdmin: boolean;
}
/** Typed injection key for {@link AuthInjectView}; see that interface for the dual-read law. */
export declare const PHLIX_AUTH_INJECTION_KEY: InjectionKey<AuthInjectView>;
/**
 * The guest default for a consumer that injects the auth view and gets nothing:
 * a viewer with no session is not an admin. Exported so the fallback is spelled
 * ONCE — a per-component `{ isAdmin: false }` literal is how the family grew
 * five private definitions of "no session" in the first place.
 */
export declare const GUEST_AUTH: AuthInjectView;
export declare const useAuthStore: import("pinia").SetupStoreDefinition<"auth", {
    user: import("vue").Ref<{
        [x: string]: unknown;
        id: string;
        email?: string | undefined;
        username?: string | undefined;
        name?: string | undefined;
        is_admin?: boolean | undefined;
        avatar_url?: string | null | undefined;
    } | null, AuthUser | {
        [x: string]: unknown;
        id: string;
        email?: string | undefined;
        username?: string | undefined;
        name?: string | undefined;
        is_admin?: boolean | undefined;
        avatar_url?: string | null | undefined;
    } | null>;
    loading: import("vue").Ref<boolean, boolean>;
    avatarBusy: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    errorCode: import("vue").Ref<string | null, string | null>;
    accessToken: import("vue").Ref<string | true | null, string | true | null>;
    accountEpoch: import("vue").Ref<number, number>;
    isLoggedIn: ComputedRef<boolean>;
    isAdmin: ComputedRef<boolean>;
    client: ApiClient;
    login: (identifier: string, password: string) => Promise<boolean>;
    signup: (email: string, username: string, password: string) => Promise<boolean>;
    setTokens: (access: string, refresh: string) => void;
    fetchUser: () => Promise<"valid" | "invalid" | "unreachable" | "skipped">;
    init: () => Promise<void>;
    logout: () => Promise<void>;
    resetAllForAccount: () => void;
    uploadAvatar: (file: File) => Promise<void>;
    deleteAvatar: () => Promise<void>;
}>;
