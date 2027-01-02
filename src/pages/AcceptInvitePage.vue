<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 -->

<script setup lang="ts">
/**
 * AcceptInvitePage (WS-D-HUB #7) — the PUBLIC invite-acceptance surface.
 *
 * Reached at `/app/invite/:token`, where the hub redirects the public
 * `GET /invite/{token}` link. This is the only genuinely broken hub surface: the
 * PHP redirect had no matching Vue route (404). This restores parity with the
 * retired Smarty `home/accept-invite.tpl` + `accept-invite.js` flow:
 *
 *   - NOT logged in → generic "you've been invited" message + Sign in / Create
 *     account buttons that carry a `?redirect=/app/invite/<token>` hop back here
 *     (honored by LoginForm/SignupForm's safe-redirect guard) so the user
 *     returns to accept.
 *   - Logged in → an "Accept invite" button → `POST /api/v1/me/invite-links/{token}/redeem`
 *     (auth-gated). On success a confirmation + a "View shared libraries" button
 *     to `/app/shared-with-me`. Errors map: 401 re-login, 404 not found, 410
 *     expired/exhausted, else generic.
 *
 * ui-once-030: the redeem consumes (or burns a use of) a secret that rides the
 * URL, so every post-redeem hop uses `router.replace`, never `router.push` —
 * a pushed `/invite/{token}` entry would stay behind in history/omnibox
 * suggestions, where multi-use links are re-redeemable and a single-use link
 * leaves a grant-shaped URL on shared machines. The consumed state (granted
 * confirmation, expired error) is shown up front before any hop.
 *
 * The route is `meta: { public: true }` so the auth guard lets an unauthenticated
 * visitor reach it. `isLoggedIn` here is only a token-PRESENCE flag (the public
 * route skips `auth.init()`); a stale token simply surfaces as a 401 on redeem,
 * which routes the user to log in again — matching the Smarty behavior.
 *
 * All visible copy rides the `invite:` catalog group (review writer m3,
 * W-min188) — this is a new member's first contact with the portal; it must
 * localize like every other end-user surface.
 *
 * `client` is an injectable test seam; it defaults to the shared `api` singleton.
 */
import { ref, computed, inject } from 'vue';
import { useRouter } from 'vue-router';
import { api, ApiClient } from '../api/client';
import { ApiError } from '../api/errors';
import { wireErrorLine } from '../utils/wireErrors';
import { errorCodeMessage } from '../i18n/errors';
import { useMessages } from '../composables/useMessages';
import { useAuthStore } from '../stores/useAuthStore';
import Button from '../components/ui/Button.vue';
import type { PhlixAppConfig } from '../app/types';

const props = defineProps<{
  /** The opaque invite token from the URL (may contain `/` — captured via `:token(.*)`). */
  token: string;
  /** Inject an API client for tests; defaults to the shared `api` singleton. */
  client?: ApiClient;
}>();

const http = props.client ?? api;
const auth = useAuthStore();
const router = useRouter();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const { t } = useMessages();

const isLoggedIn = computed(() => auth.isLoggedIn);

const submitting = ref(false);
const accepted = ref(false);
const error = ref<string | null>(null);

/** CU-112: every internal hop is derived from the CONFIGURED SPA root (the
 *  house `config?.routerBase ?? '/app'` law LoginForm/SignupForm/PhlixApp
 *  follow) — no hardcoded '/app' literals, so a host mounted elsewhere
 *  (e.g. '/hub') routes correctly instead of 404-ing out of the SPA. */
const base = computed(() => config?.routerBase ?? '/app');

/** The `?redirect=` value the auth buttons carry so login/signup returns here. */
const loginTo = computed(() => ({
  path: `${base.value}/login`,
  query: { redirect: `${base.value}/invite/${props.token}` },
}));
const signupTo = computed(() => ({
  path: `${base.value}/signup`,
  query: { redirect: `${base.value}/invite/${props.token}` },
}));

/**
 * Redeem the invite. Mirrors the retired accept-invite.js error map:
 * 401 → re-login (and hop back here), 404 → not found, 410 → expired/exhausted,
 * anything else → the contracts-catalog copy for the wire `code` when
 * registered (R-UI-01 rider), else the server message, else a generic fallback.
 */
async function accept(): Promise<void> {
  if (!props.token) {
    error.value = t('invite.invalidToken');
    return;
  }
  submitting.value = true;
  error.value = null;
  try {
    await http.post(`/api/v1/me/invite-links/${encodeURIComponent(props.token)}/redeem`);
    accepted.value = true;
  } catch (e) {
    const status = e instanceof ApiError ? e.status : 0;
    if (status === 401) {
      // S-shell-029 (ui-shell-038): the session-expiry line has ONE owner,
      // `auth.sessionExpired`. `invite.sessionExpired` was its byte-identical
      // twin and is `@deprecated` — this call site was the only thing rendering it.
      error.value = t('auth.sessionExpired');
      // ui-once-030: terminal failure after redeem settles — replace so the
      // secret-bearing /invite/:token entry never stays behind in history.
      void router.replace(loginTo.value);
    } else if (status === 410) {
      error.value = t('invite.expired');
    } else if (status === 404) {
      error.value = t('invite.notFound');
    } else {
      // W4 error-code doctrine (mirrors LoginForm/SignupForm; the rider the
      // M-HUB-05 review owed this page): a REGISTERED wire `code` — the redeem
      // path emits bare-snake invite codes like `invalid_invite` — localizes
      // through the contracts catalog for the configured locale. An
      // unregistered or absent code degrades to the server's message (the
      // pre-cure arm, kept verbatim as the fallback), and only then to the
      // generic label.
      const body = e instanceof ApiError ? e.body : null;
      const wireCode =
        typeof body === 'object' && body !== null
          ? (body as Record<string, unknown>)['code']
          : null;
      error.value = errorCodeMessage(
        typeof wireCode === 'string' && wireCode !== '' ? wireCode : null,
        config?.locale,
        wireErrorLine(e, t('invite.failed'), config?.locale),
      );
    }
  } finally {
    submitting.value = false;
  }
}

function viewShared(): void {
  // ui-once-030: redeem settled with success — replace, not push, for the
  // same stay-behind-history reason as the 401 arm above.
  void router.replace(`${base.value}/shared-with-me`);
}
</script>

<template>
  <section class="accept-invite" aria-labelledby="accept-invite-heading">
    <div class="accept-invite__card">
      <h1 id="accept-invite-heading" class="accept-invite__title">{{ t('invite.title') }}</h1>

      <!-- Authenticated: accept flow -->
      <template v-if="isLoggedIn">
        <template v-if="accepted">
          <div class="accept-invite__success" role="status">
            <p>{{ t('invite.granted') }}</p>
          </div>
          <Button variant="solid" size="lg" block @click="viewShared">
            {{ t('invite.viewShared') }}
          </Button>
        </template>

        <template v-else>
          <p class="accept-invite__lead">{{ t('invite.lead') }}</p>

          <p v-if="error" class="accept-invite__error" role="alert">{{ error }}</p>

          <Button
            variant="solid"
            size="lg"
            block
            :loading="submitting"
            @click="accept"
          >
            {{ submitting ? t('invite.accepting') : t('invite.title') }}
          </Button>
        </template>
      </template>

      <!-- Unauthenticated: log in / sign up to continue -->
      <template v-else>
        <p class="accept-invite__lead">
          {{ t('invite.needAuth') }}
        </p>
        <div class="accept-invite__actions">
          <Button variant="solid" size="lg" block @click="router.push(loginTo)">
            {{ t('auth.signIn') }}
          </Button>
          <Button variant="ghost" size="lg" block @click="router.push(signupTo)">
            {{ t('auth.createAccount') }}
          </Button>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.accept-invite {
  display: flex;
  justify-content: center;
  padding: var(--space-8) var(--space-4);
}

.accept-invite__card {
  width: 100%;
  max-width: 440px;
  padding: var(--space-6);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-2);
}

.accept-invite__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0 0 var(--space-4);
}

.accept-invite__lead {
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin: 0 0 var(--space-5);
}

.accept-invite__success {
  margin-bottom: var(--space-5);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  /* CU-076: the var DEFAULT (used only when --success-bg is undefined) was a
     color-mix — a static rgba default is floor-independent and strictly safer. */
  background: var(--success-bg, rgba(97, 192, 115, 0.12));
  border: 1px solid color-mix(in srgb, var(--success) 40%, transparent);
  color: var(--success);
  font-size: var(--text-sm);
}

.accept-invite__success p {
  margin: 0;
}

.accept-invite__error {
  margin: 0 0 var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--error-bg);
  border: 1px solid color-mix(in srgb, var(--error) 50%, transparent);
  color: var(--error);
  font-size: var(--text-sm);
}

.accept-invite__actions {
  display: grid;
  gap: var(--space-3);
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .accept-invite__success { border: 1px solid rgba(97, 192, 115, 0.4); }
  .accept-invite__error { border: 1px solid rgba(239, 94, 87, 0.5); }
}

</style>
