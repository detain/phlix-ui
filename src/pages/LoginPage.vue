<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * LoginPage (R4.1) — full-bleed cinematic host for the sign-in card.
 *
 * Mounts the Nocturne atmosphere (AppBackdrop vignette+grain, gated on
 * `prefs.atmosphere`) + a static amber "booth" glow, and centers the LoginForm
 * over it. Forwards a `#oauth` slot through to the form for config-driven SSO.
 */
import LoginForm from '../components/LoginForm.vue';
import AuthRedirectNotice from '../components/auth/AuthRedirectNotice.vue';
import AppBackdrop from '../components/AppBackdrop.vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';

const prefs = usePreferencesStore();
</script>

<template>
  <div class="auth-page">
    <AppBackdrop :enabled="prefs.atmosphere" :grain="true" :vignette="true" />
    <div v-if="prefs.atmosphere" class="auth-page__glow" aria-hidden="true" />
    <div class="auth-page__center">
      <div class="auth-page__stack">
      <AuthRedirectNotice />
      <LoginForm>
        <template v-if="$slots.oauth" #oauth><slot name="oauth" /></template>
      </LoginForm>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  position: relative;
  min-height: 100%;
}
/* Theme-accent "box-office" glow — projector spill from top + a corner kiss. */
.auth-page__glow {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(60% 50% at 50% -8%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 62%),
    radial-gradient(40% 36% at 84% 110%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%);
}
.auth-page__stack {
  display: grid;
  justify-items: center;
}
.auth-page__center {
  position: relative;
  z-index: 1;
  min-height: inherit;
  display: grid;
  place-items: center;
  padding: var(--space-12) var(--space-4);
}

  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  /* The glow wash are accent-derived, and phlix-ui-pages-042 bars a static
     amber approximation here: a hardcoded fallback would contradict the accent
     override and every plugin theme on the surfaces this law exists to protect.
     Per the Chip.vue hover-tint precedent the accent washes are the declared
     loss on pre-color-mix engines. */
  .auth-page__glow { background: transparent; }
}
</style>
