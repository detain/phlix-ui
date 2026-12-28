<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * WhoIsWatching (S82) — the post-login profile picker.
 *
 * Rendered by `PhlixApp` as a full-bleed overlay while `useProfileStore.gateOpen`
 * holds: the account is signed in, its profile list has LOADED, and more than one
 * profile exists — a single-profile account never sees this screen (the server
 * already activated its only profile at signup), and an account whose list is
 * still loading or failed to load never sees a gate it cannot pass: the loading
 * and error states render INSIDE the panel, so the shell stays put and Retry
 * re-runs the same `GET /api/v1/profiles` read.
 *
 * Choosing a tile calls `useProfileStore.switchTo` — the REAL switch endpoint
 * (`POST /api/v1/profiles/{id}/switch`), which re-mints the session's tokens for
 * the new profile (S81). A tile whose switch is in flight is busy/disabled; a
 * failed switch keeps the screen open with the error surfaced, never silently
 * closing on a lie. The picker only ever closes on a switch the server accepted
 * (or an explicit "stay on the active profile" — the current session's row is
 * marked active so choosing it is the honest no-op the store documents).
 *
 * S-ui-once-04 (finding phlix-ui-once-006, 2026-11-30): choosing a NON-active
 * tile now runs the PIN ceremony (`PinPrompt` → `POST /profiles/{id}/pin/verify`)
 * BEFORE the switch; the verified outcome proceeds to `switchTo`, the
 * `profile.no_pin` (409) outcome routes to the plan-named set-PIN surface
 * (`{ name: 'parental', query: { profile: id } }`), and a wrong PIN (403) or the
 * throttle shape (429) keeps the prompt open with the server's localized word.
 * Read `useProfileStore.verifyPin`'s asymmetry docblock before trusting what
 * this defends: the server's switch route does NOT check the PIN and the profile
 * list carries no has-PIN flag, so the ceremony cannot be per-profile selective
 * — it gates every non-active pick as a UX pre-step, exactly what finding
 * phlix-ui-once-006 asked the client to wire.
 */
import { computed, inject, nextTick, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useProfileStore } from '../stores/useProfileStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useMessages } from '../composables/useMessages';
import { errorCodeMessage, isRegisteredErrorCode } from '../i18n/errors';
import type { MessageKey } from '../i18n/messages';
import { useImageSrc } from '../composables/useImageSrc';
import { useFocusTrap } from '../components/ui/useFocusTrap';
import type { PhlixAppConfig } from './types';
import PinPrompt from '../components/profile/PinPrompt.vue';

const profiles = useProfileStore();
// ui-shell-055: the error arm's escape hatch is sign-out, and the auth store
// is its sole navigation owner (CU-118) — same delegation UserMenu uses.
const auth = useAuthStore();
const router = useRouter();
const { t } = useMessages();
// phlix-ui-shell-002: locale for CODE-resolved copy (the wire-code arm reads
// the error catalog, which `t` does not cover); same inject shape as BrowsePage.
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
/**
 * The store failure as localized copy (finding phlix-ui-shell-002): a
 * registered wire code resolves through the error catalog at the app locale;
 * the store's own catalog key resolves through `t` (the message seam, consumer
 * overrides honored); an unregistered token never reaches the screen — the
 * human `error` fallback carries those arms.
 */
const profileErrorText = computed(() => {
  const fallback = profiles.error ?? '';
  const code = profiles.errorCode;
  if (code === null) return fallback;
  if (isRegisteredErrorCode(code)) return errorCodeMessage(code, config?.locale, fallback);
  const copy = t(code as MessageKey);
  return copy === code ? fallback : copy;
});
// S241 seam: `avatar_url` arrives as a ROOT-RELATIVE server path and must be
// resolved against the media base (the hub renders it through the relay proxy).
const { imgSrc } = useImageSrc();

const isBusy = computed(() => profiles.loading && !profiles.loaded);
const showError = computed(() => profiles.loaded === false && profiles.error !== null);

// M5: this is `role="dialog" aria-modal="true"`, so it MUST behave like one —
// without a trap the shell beneath stays Tab-reachable while the gate claims
// modality. The trap lives exactly as long as the component (the gate unmounts
// it on choice), locks scroll (full-bleed overlay), and keeps Esc inert while
// the picker is live: the picker is only closable by choosing a profile, so
// Esc must not pretend otherwise. ui-shell-055 carves out the ERROR arm —
// a remote-only user facing a failed list read has no tile to pick and no
// mouse; see signOut/onEscape below.
const rootEl = ref<HTMLElement | null>(null);
const trapped = ref(true);
// S-ui-once-04: when a PIN ceremony opens it mounts its own Modal trap ABOVE
// this one; the CU-106 top-layer gate in useFocusTrap keys this trap silent
// while the ceremony is live, so no hand-off bookkeeping is needed here (and
// the ceremony cannot be open while `showError` holds — no list, no tiles).
/**
 * ui-shell-055 (S-shell-044) escape hatch: sign out is the honest exit from
 * the error arm. The store is the SOLE navigation owner (CU-118, the UserMenu
 * law): logout flips the reactive half synchronously — `isLoggedIn` falls and
 * PhlixApp unmounts this gate — then hard-navigates to the login path.
 */
function signOut(): void {
  void auth.logout();
}
useFocusTrap(rootEl, trapped, {
  onEscape: () => {
    // Escape — and phlix-tizen-client's synthetic back-button key, which is
    // dispatched at this trap surface (FOCUS_TRAP_ATTR wire truth) — acts ONLY
    // while the error arm is shown. Returning false elsewhere leaves the key
    // un-prevented for outer handlers: the loaded-picker law stands untouched.
    if (!showError.value) return false;
    signOut();
    return true;
  },
});

// The trap's open-focus lands on the first tile it can find; once the grid
// renders, honour the picker's semantics instead — the ACTIVE profile's tile is
// the honest default (choosing it is the documented no-op), first tile otherwise.
watch(
  () => profiles.loaded,
  (loaded) => {
    if (!loaded) return;
    void nextTick(() => {
      const tiles = rootEl.value?.querySelectorAll<HTMLElement>('.whos__tile:not([disabled])');
      if (!tiles?.length) return;
      const activeTile = rootEl.value?.querySelector<HTMLElement>('.whos__tile--active:not([disabled])');
      (activeTile ?? tiles[0]).focus();
    });
  },
  { immediate: true },
);

onMounted(() => {
  // The store dedupes (loaded flag + in-flight guard), so a late-mounted screen
  // on a session that skipped the shell's boot load still fills itself in.
  void profiles.load();
});

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

async function choose(id: string): Promise<void> {
  if (profiles.switchingId !== null) return;
  // Success flips `choiceMade` → the gate (`profiles.gateOpen`) closes itself.
  // A failed switch leaves the screen open with the error surfaced.
  if (id === profiles.activeProfileId) {
    // The documented no-op path: choosing the row the session already runs
    // needs no ceremony (nothing to protect — we are already inside it).
    await profiles.switchTo(id);
    return;
  }
  // S-ui-once-04: every other pick passes the PIN ceremony first. The list
  // payload carries no has-PIN flag (see the store's verifyPin docblock), so
  // the ceremony is not selective — it is the gate's pre-step for switching.
  ceremonyFor.value = id;
}

/** The id currently in the PIN ceremony (null = no prompt open). */
const ceremonyFor = ref<string | null>(null);
const ceremonyName = computed(
  () => profiles.profiles.find((profile) => profile.id === ceremonyFor.value)?.name ?? '',
);

async function onCeremonyVerified(): Promise<void> {
  const id = ceremonyFor.value;
  ceremonyFor.value = null;
  if (id !== null) await profiles.switchTo(id);
}

function onCeremonyNoPin(): void {
  const id = ceremonyFor.value;
  ceremonyFor.value = null;
  if (id === null) return;
  // 409 `profile.no_pin` → the plan-named set-PIN surface. Which route the app
  // already uses for per-profile parental settings is the honest destination:
  // ParentalControlsPage reads `?profile=<id>`.
  void router.push({ name: 'parental', query: { profile: id } });
}
</script>

<template>
  <div
    ref="rootEl"
    class="whos"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    :aria-label="t('profiles.whoIsWatching')"
  >
    <div class="whos__inner">
      <h1 class="whos__title">{{ t('profiles.whoIsWatching') }}</h1>

      <div v-if="isBusy" class="whos__states" data-testid="whos-loading" aria-live="polite">
        <span class="whos__spinner" aria-hidden="true" />
        <p class="whos__state-text">{{ t('profiles.loading') }}</p>
      </div>

      <div v-else-if="showError" class="whos__states" data-testid="whos-error" role="alert">
        <p class="whos__state-text">{{ profileErrorText }}</p>
        <button type="button" class="whos__retry" @click="profiles.retry()">
          {{ t('common.retry') }}
        </button>
        <!-- ui-shell-055: the focusable half of the escape hatch — a real
             button the Tab/D-pad walk lands on, for remotes whose layout has
             no Escape. Same action as the Escape arm above. -->
        <button
          type="button"
          class="whos__signout"
          data-testid="whos-signout"
          @click="signOut()"
        >
          {{ t('shell.signOut') }}
        </button>
      </div>

      <ul v-else class="whos__grid">
        <li v-for="p in profiles.profiles" :key="p.id" class="whos__cell">
          <!-- phlix-ui-shell-051: busy/disabled is per-tile law (docblock above),
               not a blanket — only the in-flight tile greys out so the other
               candidates stay live and the focus walk finds them. Double-pick is
               guarded store-side in choose(). -->
          <button
            type="button"
            class="whos__tile"
            :class="{ 'whos__tile--active': p.is_active, 'whos__tile--busy': profiles.switchingId === p.id }"
            :disabled="p.id === profiles.switchingId"
            :data-testid="`whos-tile-${p.id}`"
            @click="choose(p.id)"
          >
            <span class="whos__avatar" aria-hidden="true">
              <img v-if="p.avatar_url" :src="imgSrc(p.avatar_url)" :alt="''" class="whos__avatar-img" />
              <span v-else class="whos__avatar-initials">{{ initials(p.name) }}</span>
            </span>
            <span class="whos__name">{{ p.name }}</span>
            <span v-if="p.is_active" class="whos__active-badge">{{ t('profiles.active') }}</span>
          </button>
        </li>
      </ul>

      <p v-if="profiles.error && profiles.loaded" class="whos__inline-error" role="alert">
        {{ profileErrorText }}
      </p>

      <!-- S-ui-once-04: the PIN ceremony (finding phlix-ui-once-006). Modal
           teleports its own panel to body; while open its focus trap layers
           above this gate's trap (CU-106 top-layer keys the outer one silent). -->
      <PinPrompt
        :model-value="ceremonyFor !== null"
        :profile-id="ceremonyFor ?? ''"
        :profile-name="ceremonyName"
        @update:model-value="(open: boolean) => { if (!open) ceremonyFor = null; }"
        @verified="onCeremonyVerified"
        @no-pin="onCeremonyNoPin"
      />
    </div>
  </div>
</template>

<style scoped>
/* Full-bleed takeover above the shell chrome (the shell itself stays mounted;
   this paints over `main`). Nocturne atmosphere per the design system: the
   backdrop comes from AppBackdrop elsewhere — here the scrim + vignette keep
   the overlay self-contained without a second provider. */
.whos {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: var(--space-6);
  background:
    radial-gradient(70% 55% at 50% 38%, rgba(245, 165, 36, 0.08), transparent 65%),
    rgba(6, 8, 12, 0.94);
  backdrop-filter: blur(6px);
  animation: whos-in 320ms var(--ease-out) both;
}
@keyframes whos-in {
  from { opacity: 0; transform: scale(0.985); }
  to { opacity: 1; transform: none; }
}
/* The dialog container is a focus PARK (trap fallback), never an actionable
   target — its tiles carry their own focus rings, so no ring on the surface. */
.whos:focus { outline: none; }
@media (prefers-reduced-motion: reduce) {
  .whos { animation: none; }
}
.whos__inner {
  width: min(720px, 100%);
  text-align: center;
}
.whos__title {
  margin: 0 0 var(--space-8);
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--fw-bold, 700);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.whos__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--space-5);
  margin: 0 auto;
  padding: 0;
  list-style: none;
  max-width: 640px;
}
.whos__cell {
  display: flex;
  justify-content: center;
}
.whos__tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-3);
  border-radius: var(--radius-lg);
  background: transparent;
  border: 2px solid transparent;
  color: var(--text-muted);
  transition: transform var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}
.whos__tile:hover:not(:disabled),
.whos__tile:focus-visible {
  color: var(--text);
  border-color: var(--accent);
  transform: translateY(-2px);
  outline: none;
}
.whos__tile:disabled {
  opacity: 0.55;
}
.whos__tile--active {
  border-color: var(--accent-ring);
  color: var(--text);
}
.whos__avatar {
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--accent-soft);
  color: var(--accent-text);
  border: 1px solid var(--accent-ring);
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--fw-bold, 700);
}
.whos__avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.whos__name {
  font-size: var(--text-sm);
  font-weight: var(--fw-medium, 500);
  max-width: 12ch;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.whos__active-badge {
  font-size: var(--text-xs);
  color: var(--accent-text);
}
.whos__states {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-8) 0;
}
.whos__state-text {
  margin: 0;
  color: var(--text-muted);
  font-size: var(--text-sm);
}
.whos__spinner {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 3px solid var(--border-strong);
  border-top-color: var(--accent);
  animation: whos-spin 800ms linear infinite;
}
@keyframes whos-spin {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .whos__spinner { animation-duration: 2.4s; }
}
.whos__retry {
  padding: var(--space-2) var(--space-5);
  border-radius: var(--radius-full);
  border: 1px solid var(--accent);
  background: var(--accent-soft);
  color: var(--accent-text);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-sm);
}
/* ui-shell-055: secondary posture beside Retry — same pill geometry, quiet
   chrome, so the escape hatch never competes with the retry-first affordance. */
.whos__signout {
  padding: var(--space-2) var(--space-5);
  border-radius: var(--radius-full);
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--text-muted);
  font-weight: var(--fw-medium, 500);
  font-size: var(--text-sm);
}
.whos__inline-error {
  margin: var(--space-6) 0 0;
  color: var(--error); /* S-tokens-17: was a Radix-red fork on the undefined --danger name (phlix-tokens-016) */
  font-size: var(--text-sm);
}
</style>
