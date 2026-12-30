<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * LoginForm (R4.1) — the redesigned sign-in card.
 *
 * Cinematic glass ticket-stub (AuthCard) with token-driven, accessible fields
 * (AuthField), inline validation, and a SINGLE top error banner on
 * failure (R13-15: the old design showed the same message twice — banner +
 * toast — so the toast is gone), and a config-driven `#oauth` slot. The auth
 * flow is unchanged: `useAuthStore.login` -> on success emit `success` + route
 * to the app home.
 *
 * S-design-012 (findings ui-design-016 + ui-design-022) puts the SUBMIT STATE
 * where the UX lives — in this component:
 *   • `pending` is this form's own in-flight flag. The store's `loading` is
 *     shared by every action of every component on the pinia instance, so
 *     binding the button to it let a sibling SignupForm (or an avatar upload)
 *     put this Sign-in button into its spinner.
 *   • the banner's TEXT is a snapshot taken by this form's own submit, never a
 *     live read of `auth.error`/`auth.errorCode`. Those refs are session-status
 *     state — `fetchUser`'s unreachable arms and the avatar actions write them
 *     too — so a live read let an unrelated failure re-paint the sign-in box.
 *   • a rejected submit moves the caret to the first invalid control instead of
 *     leaving the message below the fold of a keyboard user's attention.
 */
import { computed, inject, ref, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import AuthCard from './auth/AuthCard.vue';
import AuthField from './auth/AuthField.vue';
import Button from './ui/Button.vue';
import Icon from './Icon.vue';
import { useAuthStore } from '../stores/useAuthStore';
import { useMessages } from '../composables/useMessages';
import { errorCodeMessage } from '../i18n/errors';
import { safeRedirect } from '../utils/safeRedirect';
import type { PhlixAppConfig } from '../app/types';

const emit = defineEmits<{ success: [] }>();

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const { t } = useMessages();

const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const homePath = computed(() => config?.home ?? config?.routerBase ?? '/app');
const signupPath = computed(() => `${config?.routerBase ?? '/app'}/signup`);

// Error-code doctrine (W4): the wire's stable `code` localizes through the
// contracts catalog for the configured locale; the server's English text is the
// LAST-resort fallback (kept for unknown codes / code-less failures), and the
// localized `auth.signInFailed` string covers the "nothing at all" case.
// S-design-012: both inputs are this form's OWN snapshot (below), not the
// store's live refs — the store's `error`/`errorCode` are shared with the
// session-status paths, and those must never speak through the sign-in box.
const errorMessage = computed(() =>
  errorCodeMessage(
    localErrorCode.value,
    config?.locale,
    localError.value ?? t('auth.signInFailed'),
  ),
);

// The identifier may be a username OR an email — the store sends it under both
// keys and the back ends resolve either, so there's no email-format gate here.
const identifier = ref('');
const password = ref('');
const identifierError = ref<string | null>(null);
const passwordError = ref<string | null>(null);

// R13-15: the inline banner is the ONLY failure surface. It gates on a
// local flag (not `auth.error`) so a code-less failure that leaves the store
// silent still renders the generic localized message from `errorMessage`.
const submitFailed = ref(false);

// S-design-012 (ui-design-016): the per-action state this form owns. `pending`
// drives ONLY this form's button; the two error refs are the snapshot this
// form's own submit takes of the store's answer, written in the failure arm
// below and cleared at the start of every attempt.
const pending = ref(false);
const localError = ref<string | null>(null);
const localErrorCode = ref<string | null>(null);

// S-design-012 (ui-design-022): the fields, for the focus rescue.
const identifierField = ref<InstanceType<typeof AuthField> | null>(null);
const passwordField = ref<InstanceType<typeof AuthField> | null>(null);

function validate(): boolean {
  identifierError.value = !identifier.value.trim() ? t('auth.identifierRequired') : null;
  passwordError.value = !password.value ? t('auth.passwordRequired') : null;
  return !identifierError.value && !passwordError.value;
}

/**
 * S-design-012 (ui-design-022): a rejected submit that only prints a message
 * leaves a keyboard user parked on the submit button, below the field they have
 * to fix. The caret goes to the FIRST invalid control (declaration order = tab
 * order), which is where the correction has to start.
 */
function focusFirstInvalid(): void {
  if (identifierError.value) identifierField.value?.focus();
  else if (passwordError.value) passwordField.value?.focus();
}

// CU-111 — an inline error that lingers after the fix reads as a lie: editing a
// field clears its own message. validate() re-derives both on the next submit.
watch(identifier, () => { identifierError.value = null; });
watch(password, () => { passwordError.value = null; });

async function handleSubmit(): Promise<void> {
  // Local re-entry guard: this form blocks its OWN second submit. Cross-action
  // blocking stays the store's job (phlix-ui-shell-038); it is not this button's.
  if (pending.value) return;
  if (!validate()) {
    focusFirstInvalid();
    return;
  }
  pending.value = true;
  submitFailed.value = false;
  localError.value = null;
  localErrorCode.value = null;
  try {
    const ok = await auth.login(identifier.value.trim(), password.value);
    if (!ok) {
      // Snapshot in the SAME synchronous block the await resolved in: whatever
      // the store's `error`/`errorCode` hold now is this login's answer, and
      // anything written afterwards (a session-status arm) cannot reach the
      // banner — the live read used to let it.
      submitFailed.value = true;
      localError.value = auth.error;
      localErrorCode.value = auth.errorCode;
    } else {
      emit('success');
      // Honor an internal `?redirect=` hop (e.g. the public invite-accept flow) but
      // ONLY when it is a safe path under the CONFIGURED SPA root — never an
      // absolute or protocol-relative URL (open-redirect guard). CU-112: the base
      // comes from config, it is not a hardcoded '/app'. Otherwise land on home.
      const redirect = safeRedirect(route.query.redirect, config?.routerBase ?? '/app');
      if (redirect) {
        void router.replace(redirect);
      } else {
        void router.push(homePath.value);
      }
    }
  } catch {
    // A throw escaping the store's own catch arms (a client bug, an unexpected
    // rejection below the verdict handling): the banner is still the ONLY
    // failure surface, and it speaks the generic localized copy — nothing was
    // snapshotted, so errorMessage degrades to `auth.signInFailed`.
    submitFailed.value = true;
    localError.value = null;
    localErrorCode.value = null;
  } finally {
    // Stuck-state law (estate-wide): the spinner clears on EVERY exit, the
    // rejected arm included — a throw below the store must not park this form.
    pending.value = false;
  }
}
</script>

<template>
  <AuthCard :eyebrow="t('auth.loginEyebrow')" :title="t('auth.loginTitle')" :subtitle="t('auth.loginSubtitle')">
    <p v-if="submitFailed" class="login__banner" role="alert">
      <Icon name="alert" class="login__banner-icon" />
      <span>{{ errorMessage }}</span>
    </p>

    <form class="login__form" novalidate @submit.prevent="handleSubmit">
      <AuthField
        ref="identifierField"
        v-model="identifier"
        name="identifier"
        :label="t('auth.usernameOrEmail')"
        type="text"
        autocomplete="username"
        :placeholder="t('auth.usernameOrEmailPlaceholder')"
        :error="identifierError"
        required
      />
      <AuthField
        ref="passwordField"
        v-model="password"
        :label="t('auth.password')"
        type="password"
        autocomplete="current-password"
        :placeholder="t('auth.passwordPlaceholder')"
        :error="passwordError"
        required
      />

      <Button type="submit" variant="solid" size="lg" block :loading="pending">
        {{ pending ? t('auth.signingIn') : t('auth.signIn') }}
      </Button>

      <template v-if="$slots.oauth">
        <div class="login__divider">{{ t('auth.orContinueWith') }}</div>
        <div class="login__oauth"><slot name="oauth" /></div>
      </template>
    </form>

    <template #footer>
      {{ t('auth.loginFooterPrompt') }}
      <RouterLink :to="signupPath" class="login__link">{{ t('auth.signupLink') }}</RouterLink>
      <!-- CU-094 (review ui__enduser): a locked-out visitor's only offered next
           step used to be creating a SECOND account. Self-service password
           reset does not exist estate-wide (reset is admin-only — the server's
           admin users API), so the honest path is stated plainly rather than a
           dead link being faked. -->
      <p class="login__hint">{{ t('auth.passwordRecoveryHint') }}</p>
    </template>
  </AuthCard>
</template>

<style scoped>
.login__banner {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-5);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--error-bg);
  border: 1px solid color-mix(in srgb, var(--error) 50%, transparent);
  color: var(--error);
  font-size: var(--text-sm);
}
.login__banner-icon {
  flex-shrink: 0;
  font-size: 1.1em;
}
.login__form {
  margin-top: var(--space-6);
  display: grid;
  gap: var(--space-5);
}
/* phlix-tokens-010: the faint color tier is decorative-only (sub-AA by the
   phlix-tokens colors law); readable captions ride --text-subtle, the
   lightest AA-pinned tier. */
.login__divider {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--text-subtle);
  font-size: var(--text-2xs);
  letter-spacing: var(--tracking-caps);
  text-transform: uppercase;
}
.login__divider::before,
.login__divider::after {
  content: '';
  height: 1px;
  flex: 1;
  background: var(--border);
}
.login__oauth {
  display: grid;
  gap: var(--space-3);
}
.login__link {
  color: var(--accent-text);
  text-decoration: none;
  font-weight: var(--fw-semibold, 600);
}
.login__link:hover {
  text-decoration: underline;
}
.login__hint {
  margin: var(--space-2) 0 0;
  color: var(--text-subtle);
  font-size: var(--text-xs);
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .login__banner { border: 1px solid rgba(239, 94, 87, 0.5); }
}

</style>
