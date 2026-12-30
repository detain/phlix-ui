<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * SignupForm (R4.1) — the redesigned account-creation card.
 *
 * Same cinematic AuthCard + AuthField surface as LoginForm, with client-side
 * validation (email format, username ≥ 3, password ≥ 8, password match). The
 * auth flow is unchanged: `useAuthStore.signup` -> on success emit `success` +
 * route to the app home; failures surface a SINGLE top banner (R13-15 —
 * the duplicate error toast is gone).
 *
 * S-design-012 (findings ui-design-016 + ui-design-022) puts the SUBMIT STATE
 * where the UX lives — in this component, mirroring LoginForm: a form-owned
 * `pending` drives the button (the store's shared `loading` let a sibling
 * LoginForm in flight spin THIS Create-account button), the banner text is a
 * snapshot this form's own submit takes of the store's answer (never a live
 * read of the session-status `auth.error`/`auth.errorCode`), and a rejected
 * submit moves the caret to the first invalid control.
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
const loginPath = computed(() => `${config?.routerBase ?? '/app'}/login`);

// Error-code doctrine (W4, mirroring LoginForm): the wire's stable `code`
// localizes through the contracts catalog for the configured locale — signup-
// reachable codes like `auth.signups_disabled` render localized copy, while an
// unregistered or absent code degrades to the server's English text (last
// resort) and finally to the localized `auth.signupFailed` string.
// S-design-012: both inputs are this form's OWN snapshot (below), not the
// store's live refs — the store's `error`/`errorCode` are shared with the
// session-status paths, and those must never speak through the signup box.
const errorMessage = computed(() =>
  errorCodeMessage(
    localErrorCode.value,
    config?.locale,
    localError.value ?? t('auth.signupFailed'),
  ),
);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const email = ref('');
const username = ref('');
const password = ref('');
const confirmPassword = ref('');

const emailError = ref<string | null>(null);
const usernameError = ref<string | null>(null);
const passwordError = ref<string | null>(null);
const confirmError = ref<string | null>(null);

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
const emailField = ref<InstanceType<typeof AuthField> | null>(null);
const usernameField = ref<InstanceType<typeof AuthField> | null>(null);
const passwordField = ref<InstanceType<typeof AuthField> | null>(null);
const confirmField = ref<InstanceType<typeof AuthField> | null>(null);

function validate(): boolean {
  emailError.value = !email.value.trim()
    ? t('auth.emailRequired')
    : !EMAIL_RE.test(email.value.trim())
      ? t('auth.emailInvalid')
      : null;
  usernameError.value = !username.value.trim()
    ? t('auth.usernameRequired')
    : username.value.trim().length < 3
      ? t('auth.usernameMinLength')
      : null;
  passwordError.value = !password.value
    ? t('auth.passwordChoose')
    : password.value.length < 8
      ? t('auth.passwordMinLength')
      : null;
  // CU-111 — an empty confirm box is a MISSING field, not a mismatch: saying
  // "Passwords do not match." before the user ever typed one is a lie.
  confirmError.value = !confirmPassword.value
    ? t('auth.confirmPasswordRequired')
    : confirmPassword.value !== password.value
      ? t('auth.passwordMismatch')
      : null;
  return !emailError.value && !usernameError.value && !passwordError.value && !confirmError.value;
}

/**
 * S-design-012 (ui-design-022): a rejected submit that only prints messages
 * leaves a keyboard user parked on the submit button, below the fields they
 * have to fix. The caret goes to the FIRST invalid control (declaration order
 * = tab order), which is where the correction has to start.
 */
function focusFirstInvalid(): void {
  if (emailError.value) emailField.value?.focus();
  else if (usernameError.value) usernameField.value?.focus();
  else if (passwordError.value) passwordField.value?.focus();
  else if (confirmError.value) confirmField.value?.focus();
}

// CU-111 — an inline error that lingers after the fix reads as a lie: editing a
// field clears its own message. validate() re-derives all four on the next submit.
watch(email, () => { emailError.value = null; });
watch(username, () => { usernameError.value = null; });
watch(password, () => { passwordError.value = null; });
watch(confirmPassword, () => { confirmError.value = null; });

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
    const ok = await auth.signup(email.value.trim(), username.value.trim(), password.value);
    if (ok) {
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
    } else {
      // Snapshot in the SAME synchronous block the await resolved in: whatever
      // the store's `error`/`errorCode` hold now is this signup's answer, and
      // anything written afterwards (a session-status arm) cannot reach the
      // banner — the live read used to let it.
      submitFailed.value = true;
      localError.value = auth.error;
      localErrorCode.value = auth.errorCode;
    }
  } catch {
    // A throw escaping the store's own catch arms (a client bug, an unexpected
    // rejection below the verdict handling): the banner is still the ONLY
    // failure surface, and it speaks the generic localized copy — nothing was
    // snapshotted, so errorMessage degrades to `auth.signupFailed`.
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
  <AuthCard :eyebrow="t('auth.signupEyebrow')" :title="t('auth.signupTitle')" :subtitle="t('auth.signupSubtitle')">
    <p v-if="submitFailed" class="signup__banner" role="alert">
      <Icon name="alert" class="signup__banner-icon" />
      <span>{{ errorMessage }}</span>
    </p>

    <form class="signup__form" novalidate @submit.prevent="handleSubmit">
      <AuthField
        ref="emailField"
        v-model="email"
        :label="t('auth.email')"
        type="email"
        autocomplete="email"
        inputmode="email"
        :placeholder="t('auth.emailPlaceholder')"
        :error="emailError"
        required
      />
      <AuthField
        ref="usernameField"
        v-model="username"
        :label="t('auth.username')"
        type="text"
        autocomplete="username"
        :placeholder="t('auth.usernamePlaceholder')"
        :error="usernameError"
        :minlength="3"
        required
      />
      <AuthField
        ref="passwordField"
        v-model="password"
        :label="t('auth.password')"
        type="password"
        autocomplete="new-password"
        :placeholder="t('auth.passwordSignupPlaceholder')"
        :error="passwordError"
        :minlength="8"
        required
      />
      <AuthField
        ref="confirmField"
        v-model="confirmPassword"
        :label="t('auth.confirmPassword')"
        type="password"
        autocomplete="new-password"
        :placeholder="t('auth.confirmPasswordPlaceholder')"
        :error="confirmError"
        required
      />

      <Button type="submit" variant="solid" size="lg" block :loading="pending">
        {{ pending ? t('auth.creatingAccount') : t('auth.createAccount') }}
      </Button>

      <template v-if="$slots.oauth">
        <div class="signup__divider">{{ t('auth.orContinueWith') }}</div>
        <div class="signup__oauth"><slot name="oauth" /></div>
      </template>
    </form>

    <template #footer>
      {{ t('auth.signupFooterPrompt') }}
      <RouterLink :to="loginPath" class="signup__link">{{ t('auth.signInLink') }}</RouterLink>
    </template>
  </AuthCard>
</template>

<style scoped>
.signup__banner {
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
.signup__banner-icon {
  flex-shrink: 0;
  font-size: 1.1em;
}
.signup__form {
  margin-top: var(--space-6);
  display: grid;
  gap: var(--space-5);
}
/* phlix-tokens-010: readable captions ride --text-subtle (lightest
   AA-pinned tier); the faint tier is decorative-only per the phlix-tokens law. */
.signup__divider {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--text-subtle);
  font-size: var(--text-2xs);
  letter-spacing: var(--tracking-caps);
  text-transform: uppercase;
}
.signup__divider::before,
.signup__divider::after {
  content: '';
  height: 1px;
  flex: 1;
  background: var(--border);
}
.signup__oauth {
  display: grid;
  gap: var(--space-3);
}
.signup__link {
  color: var(--accent-text);
  text-decoration: none;
  font-weight: var(--fw-semibold, 600);
}
.signup__link:hover {
  text-decoration: underline;
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .signup__banner { border: 1px solid rgba(239, 94, 87, 0.5); }
}

</style>
