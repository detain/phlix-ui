<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * CustodyStarveBanner (phlix-ui__once::S-once-042, finding ui-once-067) — the
 * shell-level, dismissible voice for the WebSocket custody starve.
 *
 * Under cookie custody (`CookieTokenStore`, CP-014) the bearer subprotocol
 * carrier can never exist, so BOTH realtime surfaces dial credential-free and
 * die: the watch-party socket (`api/syncplay.ts` `getWsToken` → null) and the
 * hub-relay command socket (`api/hubRelay.ts` `tokenProvider` → null). S-ui-once-44
 * (phlix-ui-once-010) made that condition FAIL LOUD — one `console.error` per
 * starve plus a transition listener each module, mirrored onto
 * `useSyncPlayStore` — and gave `SyncPlayControls` a rail. The rail is the right
 * shape for the watch-group surface, but it is not the answer to the finding: a
 * cookie-class user who never opens the watch-group controls, and whose relay
 * socket starved at boot, still sees nothing, and `console.error` is invisible
 * on a TV shell (no devtools). This component is the missing shell surface.
 *
 * Deliberately NO retry affordance, and deliberately thin: the canonical cure
 * (a server-minted short-lived WS ticket) is a cross-target design already
 * registered with the server + contracts lanes, and re-dialing a custody
 * property is theater — the same law the controls rail states at its own seat.
 * This row surfaces the fact; it invents no fix.
 *
 * The state comes from the store mirror, never from a second call to
 * `setSyncPlayCustodyStarveListener`/`setHubRelayCustodyStarveListener`: those
 * seams are single-slot (the last installer wins), so a shell that registered
 * its own listener would silently cut the store — and with it every in-page
 * rail — out of the transitions. Mounting this banner creates the store, so the
 * mirror is installed from shell boot and the seed read inside it catches a
 * relay starve that announced before any consumer existed.
 *
 * `role="status"` (polite), not `role="alert"`: the controls rail fires inside a
 * user-initiated flow, where the assertive announcement is proportionate. This
 * one appears by itself at boot over whatever the screen reader is already
 * reading, so it announces politely — and the warning ink matches that
 * advisory tone (a structural limitation of the sign-in class, not a failure
 * the user caused).
 */
import { computed, ref, watch } from 'vue';
import Icon from '../components/Icon.vue';
import { useMessages } from '../composables/useMessages';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';

const syncPlay = useSyncPlayStore();
const { t } = useMessages();

/** Either starved surface raises the banner — the same OR law the controls rail
 *  renders (the two sockets starve independently; the copy names both). */
const starved = computed(
  () => syncPlay.syncPlayCustodyStarved || syncPlay.hubRelayCustodyStarved,
);

/** Dismissal is per-EPISODE, not per-session: the condition is structural and
 *  outlives the page, so a permanent "never show again" would silence the only
 *  surface a cookie-class TV user has. A fresh starve edge re-raises it. */
const dismissed = ref(false);
watch(starved, (now, before) => {
  if (now && !before) dismissed.value = false;
});

const visible = computed(() => starved.value && !dismissed.value);
</script>

<template>
  <div
    v-if="visible"
    class="custody-starve"
    role="status"
    aria-live="polite"
  >
    <Icon name="alert" class="custody-starve__icon" />
    <span class="custody-starve__copy">{{ t('shell.custodyStarveBanner') }}</span>
    <button
      type="button"
      class="custody-starve__dismiss"
      @click="dismissed = true"
    >
      {{ t('common.dismiss') }}
    </button>
  </div>
</template>

<style scoped>
/* Static token ink only. Deliberately no mixed-colour function here, so the
   CU-076 CSS floor law (`cssFloorFallback.test.ts`, which censuses every
   shipped file that mixes a colour and demands its `@supports not` twin) never
   opens at this rule — and no duplicate-declaration fallback pair either
   (S232: lightningcss collapses those out of `dist/style.css`). */
.custody-starve {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding: var(--space-2) var(--space-4);
  background: var(--warning-bg);
  border: 1px solid var(--warning);
  border-radius: var(--radius-md);
  color: var(--warning);
  font-size: var(--text-sm);
}

.custody-starve__icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.custody-starve__copy {
  flex: 1;
  font-weight: var(--fw-medium);
}

.custody-starve__dismiss {
  flex-shrink: 0;
  border: 1px solid currentColor;
  border-radius: var(--radius-md);
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: var(--fw-semibold);
  padding: var(--space-1) var(--space-2);
  cursor: pointer;
}

.custody-starve__dismiss:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}

/* TV / small-viewport pass: the row keeps the label legible and lets the copy
   wrap under the control instead of squeezing it. */
@media (max-width: 720px) {
  .custody-starve {
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
  }
}
</style>
