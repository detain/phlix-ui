/**
 * Pinia auth store — session, sign-in/out, profile and token handoff around ApiClient.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type ComputedRef } from 'vue';
import { ApiClient, type AuthUser } from '../api/client';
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
