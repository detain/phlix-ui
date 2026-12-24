<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * UserMenu (R5.1) — the shell account affordance. An avatar button opens a
 * focus-trapped popover: when signed in, the user's name + a Settings link +
 * Sign out (delegated to `useAuthStore.logout`, which owns the route to
 * login); when signed out, a
 * Sign in link. Links are `routerBase`-aware (config). Esc / click-outside close.
 */
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import Icon from '../components/Icon.vue';
import { useFocusTrap } from '../components/ui/useFocusTrap';
import { useAuthStore } from '../stores/useAuthStore';
import { useProfileStore } from '../stores/useProfileStore';
import { useMessages } from '../composables/useMessages';
import { useImageSrc } from '../composables/useImageSrc';
import { profilesFeatureEnabled } from './profilesFeature';
import { shellBase } from './shellPaths';
import type { PhlixAppConfig } from './types';

const auth = useAuthStore();
const profiles = useProfileStore();
const router = useRouter();
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
// S-ui-shell-32 (phlix-ui-shell-006): every section arm hangs off the
// ROUTE-TABLE base (`config.routerBase`) resolved through the shared
// shellBase helper — the same source PhlixApp's fallback nav now uses, so the
// two surfaces cannot diverge into dead paths on hosts where `home` differs.
const navBase = computed(() => shellBase(config));
/** S462: same flag PhlixApp gates the Who's-watching mount on — when profiles
 *  are off for this app, the switch/manage arms must not render at all. */
const profilesEnabled = computed(() => profilesFeatureEnabled(config));
const { t } = useMessages();
/** S241: avatar_url is a ROOT-RELATIVE `/api/v1/users/{id}/avatar`; resolve it
 *  against the media base so it loads over the relay proxy on the hub. */
const { imgSrc } = useImageSrc();

const open = ref(false);
const rootEl = ref<HTMLElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);

const displayName = computed(
  () => auth.user?.username || auth.user?.name || auth.user?.email || t('shell.account'),
);
const avatarError = ref(false);

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Reset error flag when avatar_url changes so the new URL is tried
watch(
  () => auth.user?.avatar_url,
  () => { avatarError.value = false; },
);

function close(): void {
  open.value = false;
}
function go(path: string): void {
  close();
  void router.push(path);
}
function signOut(): void {
  close();
  // logout() is the SOLE navigation owner: useAuthStore.logout already routes
  // to the login path (window.location.href, useAuthStore.ts:255-265). The
  // router.push that used to follow raced it into a double navigation
  // (ui review webux #14, CU-118).
  auth.logout();
}
/** Re-arms the Who's-watching gate (S82). Hidden — not left inert — once a
 *  boot read lands with a single profile (phlix-ui-shell-048: nothing to
 *  switch to); still rendered before `loaded`, where the arm doubles as the
 *  failed-read recovery entry the S82 law-click depends on. */
function switchProfile(): void {
  close();
  profiles.openGate();
}
/** (phlix-ui-shell-048) Gate the switch arm's visibility: meaningful whenever
 *  the gate can actually open (more than one profile) OR the boot read has not
 *  resolved yet (loading or failed — hiding then would strand the retry path);
 *  exactly one loaded profile hides the arm instead of rendering it inert. */
const switchProfileVisible = computed(() => !profiles.loaded || profiles.hasMultipleProfiles);
/** S-ui-once-19 (phlix-ui-once-023) — the /parental route was orphaned: zero
 *  nav entries in src. ParentalControlsPage speaks only the ADMIN api and its
 *  docblock requires a `?profile=<id>` handoff (without it the page renders
 *  the no-profile empty state), so this arm surfaces for admins with a
 *  resolved active-profile id — a member-visible entry would be guaranteed
 *  403/no-profile theater. RouterBase-aware path like every other arm. */
const parentalPath = computed(() =>
  profiles.activeProfileId === null
    ? null
    : `${navBase.value}/parental?profile=${profiles.activeProfileId}`,
);
const showParental = computed(() => auth.isAdmin && parentalPath.value !== null);
function goParental(): void {
  if (parentalPath.value !== null) go(parentalPath.value);
}

useFocusTrap(panelEl, open, {
  lockScroll: false,
  onEscape: () => {
    close();
    return true;
  },
});

// L2: `role="menu"` promises Menu-pattern keyboard semantics (same contract
// ui/Menu.vue implements): ArrowDown/Up walk the items with wrap-around,
// Home/End jump to the edges. Items are real <button>s, so Enter/Space activate
// natively once focused; Tab/Esc stay the trap's business.
function menuItems(): HTMLElement[] {
  return Array.from(
    panelEl.value?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
  );
}

function focusItemAt(items: HTMLElement[], index: number): void {
  const wrapped = (index + items.length) % items.length;
  items[wrapped]?.focus();
}

function onPanelKeydown(e: KeyboardEvent): void {
  const items = menuItems();
  if (items.length === 0) return;
  const current = items.indexOf(document.activeElement as HTMLElement);
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      focusItemAt(items, current + 1);
      break;
    case 'ArrowUp':
      e.preventDefault();
      // Focus outside the item set (panel itself): walk to the LAST item.
      focusItemAt(items, current === -1 ? -1 : current - 1);
      break;
    case 'Home':
      e.preventDefault();
      items[0]?.focus();
      break;
    case 'End':
      e.preventDefault();
      items[items.length - 1]?.focus();
      break;
  }
}

function onDocPointer(e: PointerEvent): void {
  if (rootEl.value && !rootEl.value.contains(e.target as Node)) close();
}
watch(open, (v) => {
  if (typeof document === 'undefined') return;
  if (v) document.addEventListener('pointerdown', onDocPointer, true);
  else document.removeEventListener('pointerdown', onDocPointer, true);
});
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') document.removeEventListener('pointerdown', onDocPointer, true);
});
</script>

<template>
  <div ref="rootEl" class="usermenu">
    <button
      type="button"
      class="usermenu__trigger"
      :aria-label="auth.isLoggedIn ? t('shell.accountNamed', { name: displayName }) : t('shell.account')"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span v-if="auth.isLoggedIn" class="usermenu__avatar">
        <img
          v-if="auth.user?.avatar_url && !avatarError"
          :src="imgSrc(auth.user.avatar_url)"
          :alt="displayName"
          class="usermenu__avatar-img"
          @error="avatarError = true"
        />
        <!-- phlix-ui-once-012 (S-ui-once-06) prereq, WCAG 2.5.3: the initials are
             decorative duplication of the button's aria-label name ('Account:
             Ada'), and axe counts aria-hidden DOM TEXT as visible — 'AC' inside a
             'Account: …' label fails contained-name. Render them via attr() so
             they never enter any text stream; visuals identical. -->
        <span
          v-else
          class="usermenu__avatar-initials"
          :data-initials="getInitials(displayName)"
          aria-hidden="true"
        ></span>
      </span>
      <Icon v-else name="user" />
    </button>

    <div
      v-if="open"
      ref="panelEl"
      class="usermenu__panel"
      role="menu"
      :aria-label="t('shell.account')"
      tabindex="-1"
      @keydown="onPanelKeydown"
    >
      <template v-if="auth.isLoggedIn">
        <div class="usermenu__head">
          <span class="usermenu__avatar usermenu__avatar--lg">
            <img
              v-if="auth.user?.avatar_url && !avatarError"
              :src="imgSrc(auth.user.avatar_url)"
              :alt="displayName"
              class="usermenu__avatar-img"
              @error="avatarError = true"
            />
            <span
              v-else
              class="usermenu__avatar-initials"
              :data-initials="getInitials(displayName)"
              aria-hidden="true"
            ></span>
          </span>
          <span class="usermenu__name">{{ displayName }}</span>
        </div>
        <button type="button" class="usermenu__item" role="menuitem" @click="go(`${navBase}/history`)">
          <Icon name="film" /> {{ t('shell.watchHistory') }}
        </button>
        <button type="button" class="usermenu__item" role="menuitem" data-testid="usermenu-playlists"
          @click="go(`${navBase}/playlists`)">
          <Icon name="list" /> {{ t('shell.playlists') }}
        </button>
        <!-- S82 profile entries, S462-gated on the profiles feature flag. "Switch
             Profile" re-arms the Who's-watching gate; per phlix-ui-shell-048 it
             is HIDDEN once a loaded read shows a single profile (rendering it
             inert was the defect), and shown while the read is unresolved so the
             failed-boot recovery path keeps its entry. "Manage Profiles" routes
             to the self-service management page. With profiles off for this app
             the arms must not render at all — no dead entry into a gate that can
             never open. -->
        <template v-if="profilesEnabled">
          <button v-if="switchProfileVisible" type="button" class="usermenu__item" role="menuitem"
            data-testid="usermenu-switch-profile" @click="switchProfile">
            <Icon name="users" /> {{ t('shell.switchProfile') }}
          </button>
          <button type="button" class="usermenu__item" role="menuitem" data-testid="usermenu-manage-profiles"
            @click="go(`${navBase}/profiles`)">
            <Icon name="settings" /> {{ t('shell.manageProfiles') }}
          </button>
          <button v-if="showParental" type="button" class="usermenu__item" role="menuitem" data-testid="usermenu-parental"
            @click="goParental">
            <Icon name="lock" /> {{ t('shell.parentalControls') }}
          </button>
        </template>
        <button type="button" class="usermenu__item" role="menuitem" @click="go(`${navBase}/settings`)">
          <Icon name="settings" /> {{ t('shell.settings') }}
        </button>
        <button type="button" class="usermenu__item" role="menuitem" @click="signOut">
          <Icon name="log-out" /> {{ t('shell.signOut') }}
        </button>
      </template>
      <template v-else>
        <button type="button" class="usermenu__item" role="menuitem" @click="go(`${navBase}/login`)">
          <Icon name="user" /> {{ t('shell.signIn') }}
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.usermenu {
  position: relative;
  display: inline-flex;
}
.usermenu__trigger {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-full);
  color: var(--text-muted);
  font-size: 1.2em;
  transition: color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
}
.usermenu__trigger:hover {
  color: var(--text);
  background: var(--surface-2);
}
.usermenu__trigger:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.usermenu__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-text);
  border: 1px solid var(--accent-ring);
  font-family: var(--font-sans);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-sm);
}
.usermenu__avatar--lg {
  width: 38px;
  height: 38px;
  font-size: var(--text-base);
}
.usermenu__avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}
.usermenu__avatar-initials {
  line-height: 1;
}
/* Initials ride in via attr() (phlix-ui-once-012): decorative text stays out
   of the accessible/DOM text stream the axe contained-name check reads. */
.usermenu__avatar-initials::before {
  content: attr(data-initials);
}
/* phlix-ui__shell::S-shell-049 (ui-shell-061): the panel hangs off the
   trigger's INLINE END, not off the screen's right edge. The shell flips
   `dir` with the locale (htmlDirectionFor: ar/he/fa/ur), and a physical
   `right: 0` stays pinned to the same edge in both directions — under rtl the
   popover overhangs the side the trigger's text now starts on. Logical
   properties resolve per direction instead. Pinned by the dir=rtl snapshot in
   UserMenu.test.ts. */
.usermenu__panel {
  position: absolute;
  z-index: 60;
  inset-inline-end: 0;
  top: calc(100% + 8px);
  min-width: 12rem;
  /* Grow to fit all items with no scrollbar; only scroll if the panel would run
     past the bottom of the viewport (accounts for the ~8px top offset + a small
     gutter). dvh so a mobile browser's collapsing chrome doesn't clip it. */
  max-height: calc(100dvh - var(--space-4));
  overflow-y: auto;
  padding: var(--space-2);
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-4);
  outline: none;
}
.usermenu__panel:focus-visible {
  box-shadow: var(--shadow-4), 0 0 0 3px var(--accent-ring);
}
.usermenu__head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3) var(--space-3);
  margin-bottom: var(--space-1);
  border-bottom: 1px solid var(--border-subtle);
}
.usermenu__name {
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-sm);
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.usermenu__item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  color: var(--text-muted);
  /* S-shell-049: logical start/end so the item copy hugs the inline-start
     edge under rtl too — `left` is physical and would not mirror. */
  text-align: start;
  transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}
.usermenu__item:hover {
  background: var(--surface-3);
  color: var(--text);
}
.usermenu__item:focus-visible {
  outline: none;
  color: var(--text);
  box-shadow: 0 0 0 2px var(--accent-ring);
}
@media (prefers-reduced-motion: reduce) {
  .usermenu__trigger,
  .usermenu__item {
    transition: none;
  }
}
</style>
