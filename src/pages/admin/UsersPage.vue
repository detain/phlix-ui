<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin UsersPage (RA.3) — server user + profile administration, ported from
 * the deleted React `UsersPage` onto the `@phlix/ui` primitives. Lists users in
 * a tokenized table; creates / edits / deletes users via a `Modal` form;
 * toggles admin, resets passwords (showing the generated plaintext once), and
 * opens a per-user Profiles modal that lists / creates / edits / deletes
 * profiles, sets a 4-or-6-digit PIN and clears it. Each mutation refetches the
 * affected list (matching the React source). Errors surface as toasts.
 *
 * The user table is paged server-side (S-ui-admin-28): windows are requested
 * with `limit`/`offset`, the page count renders from `pagination.total`, and
 * the approval queue is fetched independently by status — no client-side
 * slicing of a full dump.
 */
import { ref, computed, onMounted, inject, watch, type ComputedRef } from 'vue';
import { useRouter } from 'vue-router';
import { ApiClient } from '../../api/client';
import {
  AdminUsersApi,
  RATING_OPTIONS,
  ratingDisplayLabel,
  resolveRatingCode,
  DEFAULT_THROTTLE_BPS,
  THROTTLE_BPS_OPTIONS,
  type CreateProfileInput,
  type CreateUserInput,
  type Profile,
  type RatingCode,
  type SetQuotaInput,
  type UpdateProfileInput,
  type UpdateUserInput,
  type User,
  type UserBandwidth,
  type UserStatus,
} from '../../api/admin/users';
import type { PhlixAppConfig } from '../../app/types';
import { useToastStore } from '../../stores/useToastStore';
import { useMessages } from '../../composables/useMessages';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import { wireErrorLine } from '../../utils/wireErrors';
import Badge from '../../components/ui/Badge.vue';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import Button from '../../components/ui/Button.vue';
import Modal from '../../components/ui/Modal.vue';
import Select from '../../components/ui/Select.vue';
import Switch from '../../components/ui/Switch.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import type { SelectOptionInput } from '../../components/ui/listbox';

const MAX_PROFILES = 5;

const props = defineProps<{
  /** Inject a pre-built API client for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const api = new AdminUsersApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);
const toasts = useToastStore();
// S-admin-022 (ui-admin-029): the signup-reject toast + confirm sentence are
// the file's first catalog-bound sites — the possessive clitic has to go, so
// the copy moves to admin.signupRejected / admin.rejectSignupConfirm with a
// {name} slot. Everything else on this page stays literal English.
const { t } = useMessages();

// ── Hub-only relay control gate ──────────────────────────────────────────────
// The per-user relay quota/throttle endpoints (UserQuotaController) are served by
// the HUB only — the media server serves `/api/v1/admin/users*` but NOT the
// `/bandwidth`, `/quota`, `/throttle` sub-routes. This same UsersPage renders in
// BOTH admin consoles (it is a `commonAdminPage`), so the Relay control is shown
// only when running inside the hub app. `app === 'hub'` is the established
// capability seam (see `mediaApiBaseFor`), not a branding branch.
const phlixConfig = inject<PhlixAppConfig | null>('phlixConfig', null);
const isHub = computed(() => phlixConfig?.app === 'hub');

// S-ui-once-19 (phlix-ui-once-023) — router handoff to Parental controls.
// vue-router types this composable non-nullable, but inject() yields undefined
// when the page mounts without a router (the existing test harnesses do exactly
// this — same law SettingsPage documents); the guard below keeps those mounts
// rendering with a no-op instead of a crash.
const router = useRouter();
const homePath = computed(() => phlixConfig?.routerBase ?? '/app');
/**
 * Open the parental-control editor for one profile. The page's own docblock
 * defines the handoff grammar: navigate with `?profile=<id>` (ids pass through
 * as opaque strings — S209 law). Labels are still literal English here, but as
 * transition debt, not convention: the admin body-copy carve-out was retired by
 * owner ruling (S-admin-029) and this page's sweep is queued in
 * `src/i18n/ADMIN_ADOPTION.md` (the only t() sites in the file today are the
 * two signup-reject strings carried by S-admin-022).
 */
function openParental(profile: Profile): void {
  if (!router) return;
  void router.push(`${homePath.value}/parental?profile=${profile.id}`);
}

const ratingOptions = computed<SelectOptionInput[]>(() =>
  RATING_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
);

// ── User list state ─────────────────────────────────────────────────────────
const users = ref<User[]>([]);
const loading = ref(true);
/** One voice per event (pages-029): the card title doubles as the generic
 * wire line; the description hides itself when that line would echo the title. */
const USERS_LOAD_ERROR = "Couldn’t load users";
const error = ref<string | null>(null);

/** Page window requested from the server (S-ui-admin-28) — audit-page idiom;
 * the server clamps limit to 1..100, 50 is the estate default. */
const PAGE_SIZE = 50;
const page = ref(1);
const totalPages = ref(1);
/** Users still awaiting approval — the prominent queue shown above the table.
 * Fetched by STATUS (whole pending set, regardless of table page) rather than
 * sliced from the current window (S-ui-admin-28). */
const pendingUsers = ref<User[]>([]);

/**
 * Fetch one server-side window (S-ui-admin-28): the table shows the page the
 * server ordered deterministically (`username ASC, id ASC`), and the approval
 * queue is fetched BY STATUS (`?status=pending`) so it lists every pending
 * signup regardless of which page the table happens to be on — slice-theater
 * over one loaded array is gone. The window request carries BOTH limit and
 * offset (their presence is the server's mode switch); `pagination.total` is
 * the render truth.
 *
 * phlix-ui__admin::S-admin-014 (ui-admin-015/050) — the window is written by
 * several hands (mount, pagination clicks, every mutation's reload, the Retry
 * button), and two can be in flight at once: a mutation reload racing a
 * pagination click lets the OLDER answer land last and repaint the table back
 * to the superseded page. The generation ticket makes the newest run the only
 * one allowed to write users, the pager, the banner or the spinner. The error
 * banner now clears on SUCCESS only (it used to clear at click time, so a
 * superseded rejection could stamp the banner of a view that had already
 * reloaded), and the bounded self-heal reads THIS run's result — a stale run
 * cannot trigger a follow-up fetch.
 */
const usersFetch = useSequencedFetch();

async function fetchUsers(pageNum: number): Promise<void> {
  loading.value = true;
  let healTo: number | null = null;
  await usersFetch.run(
    async () => {
      const offset = Math.max(0, (pageNum - 1) * PAGE_SIZE);
      const [pageWindow, pending] = await Promise.all([
        api.listPage({ limit: PAGE_SIZE, offset }),
        api.list({ status: 'pending' }),
      ]);
      return { pageWindow, pending };
    },
    {
      apply: ({ pageWindow, pending }) => {
        users.value = pageWindow.users;
        pendingUsers.value = pending;
        error.value = null;
        const limit = pageWindow.pagination.limit > 0 ? pageWindow.pagination.limit : PAGE_SIZE;
        page.value = pageNum;
        totalPages.value = Math.max(1, Math.ceil(pageWindow.pagination.total / limit));
        // Self-heal (bounded): a page that drifted past the end (rows deleted
        // meanwhile) re-reads the last valid page instead of rendering an empty
        // table above a valid pager. Queued, not awaited inline: the follow-up
        // is a NEW run and only the current one's result may schedule it.
        if (pageWindow.users.length === 0 && pageNum > totalPages.value) {
          healTo = totalPages.value;
        }
      },
      fail: (e) => {
        error.value = wireErrorLine(e, USERS_LOAD_ERROR, phlixConfig?.locale);
        toasts.error(error.value);
      },
      settle: () => {
        loading.value = false;
      },
    },
  );
  if (healTo !== null) {
    await fetchUsers(healTo);
  }
}

/** Reload the CURRENT page (mutations, retry, mount all keep this shape). */
async function loadUsers(): Promise<void> {
  await fetchUsers(page.value);
}

/** Move to another page; out-of-range / same-page clicks are inert. */
function goToPage(next: number): void {
  if (next < 1 || next > totalPages.value || next === page.value) return;
  void fetchUsers(next);
}

// ── Status (S1 approval gate) ─────────────────────────────────────────────────
/** Effective status — a missing status (pre-migration / old payloads) = active. */
function userStatus(user: User): UserStatus {
  return user.status ?? 'active';
}

/* The pending approval queue moved to status-fetched state above (list state
 * section): with server-side windows the page on screen may hold zero pending
 * rows while the queue is non-empty, so slicing `users` would be theater. */

const STATUS_LABELS: Record<UserStatus, string> = {
  pending: 'Pending',
  active: 'Active',
  disabled: 'Disabled',
};
const STATUS_TONES: Record<UserStatus, 'warning' | 'success' | 'neutral'> = {
  pending: 'warning',
  active: 'success',
  disabled: 'neutral',
};
function statusLabel(user: User): string {
  return STATUS_LABELS[userStatus(user)];
}
function statusTone(user: User): 'warning' | 'success' | 'neutral' {
  return STATUS_TONES[userStatus(user)];
}

// ── Approve / disable / reject ────────────────────────────────────────────────
async function handleApprove(user: User): Promise<void> {
  try {
    await api.approve(user.id);
    toasts.success(`${user.username} approved.`);
    await loadUsers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t approve user.', phlixConfig?.locale));
  }
}

/** Disable a user (confirmed via the modal below). */
const disablingUser = ref<User | null>(null);
async function confirmDisableUser(): Promise<void> {
  const target = disablingUser.value;
  if (!target) return;
  try {
    await api.disable(target.id);
    toasts.success(`${target.username} disabled.`);
    disablingUser.value = null;
    await loadUsers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t disable user.', phlixConfig?.locale));
    disablingUser.value = null;
  }
}

/** Reject a pending signup (confirmed via the modal below). */
const rejectingUser = ref<User | null>(null);
async function confirmRejectUser(): Promise<void> {
  const target = rejectingUser.value;
  if (!target) return;
  try {
    await api.reject(target.id);
    toasts.success(t('admin.signupRejected', { name: target.username }));
    rejectingUser.value = null;
    await loadUsers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t reject user.', phlixConfig?.locale));
    rejectingUser.value = null;
  }
}

// ── Add / edit user form ─────────────────────────────────────────────────────
// Validation is JS-owned with per-field inline errors (R13-09): the inputs
// carry no native `required`/type=email constraints, so Enter (implicit form
// submit) and the footer Save button (type=submit associated via the form
// attribute) run the EXACT SAME path through submitUserForm. Server errors
// stay toasts; only client-side validation renders inline.
const userFormOpen = ref(false);
const editingUser = ref<User | null>(null);
const username = ref('');
const email = ref('');
const password = ref('');
const isAdmin = ref(false);
const userSubmitting = ref(false);
const usernameError = ref<string | null>(null);
const emailError = ref<string | null>(null);
const passwordError = ref<string | null>(null);

/** Loose email-shape check mirroring what type=email's native constraint accepted
 *  (something@something); strict deliverability is the server's problem. */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+$/;

function clearUserErrors(): void {
  usernameError.value = null;
  emailError.value = null;
  passwordError.value = null;
}

// CU-111 — an inline error that lingers after the fix reads as a lie: editing a
// field clears its own message. validateUserForm() re-derives all three on submit.
watch(username, () => { usernameError.value = null; });
watch(email, () => { emailError.value = null; });
watch(password, () => { passwordError.value = null; });

/** Populate per-field errors for the user form; true when the form is valid. */
function validateUserForm(): boolean {
  clearUserErrors();
  const existing = editingUser.value;
  let ok = true;
  if (!username.value.trim()) {
    usernameError.value = 'Username is required.';
    ok = false;
  }
  if (!email.value.trim()) {
    emailError.value = 'Email is required.';
    ok = false;
  } else if (!EMAIL_SHAPE.test(email.value.trim())) {
    emailError.value = 'Enter a valid email address.';
    ok = false;
  }
  if (!existing) {
    if (!password.value) {
      passwordError.value = 'Password is required for new users.';
      ok = false;
    } else if (password.value.length < 8) {
      passwordError.value = 'Password must be at least 8 characters.';
      ok = false;
    }
  }
  return ok;
}

const userFormTitle = computed(() =>
  editingUser.value ? `Edit user — ${editingUser.value.username}` : 'Add user',
);

function openAddUser(): void {
  editingUser.value = null;
  username.value = '';
  email.value = '';
  password.value = '';
  isAdmin.value = false;
  clearUserErrors();
  userFormOpen.value = true;
}

function openEditUser(user: User): void {
  editingUser.value = user;
  username.value = user.username;
  email.value = user.email;
  password.value = '';
  isAdmin.value = user.is_admin;
  clearUserErrors();
  userFormOpen.value = true;
}

function closeUserForm(): void {
  userFormOpen.value = false;
  editingUser.value = null;
  clearUserErrors();
}

async function submitUserForm(): Promise<void> {
  if (!validateUserForm()) {
    toasts.error('Fix the highlighted values before saving.');
    return;
  }
  const existing = editingUser.value;
  userSubmitting.value = true;
  try {
    if (existing) {
      const input: UpdateUserInput = { username: username.value, email: email.value };
      if (password.value) input.password = password.value;
      await api.update(existing.id, input);
      if (existing.is_admin !== isAdmin.value) {
        // update + setAdmin are two calls, not one transaction. If only the
        // flag call fails the profile IS already saved — say exactly that and
        // reload the list so it shows the persisted truth instead of letting
        // the generic catch imply nothing was written.
        try {
          await api.setAdmin(existing.id, isAdmin.value);
        } catch (adminFlagError) {
          toasts.error(wireErrorLine(adminFlagError, 'Profile saved, but the admin flag change failed.', phlixConfig?.locale));
          closeUserForm();
          await loadUsers();
          return;
        }
      }
      toasts.success('User updated.');
    } else {
      const input: CreateUserInput = {
        username: username.value,
        email: email.value,
        password: password.value,
        is_admin: isAdmin.value,
      };
      await api.create(input);
      toasts.success('User created.');
    }
    closeUserForm();
    await loadUsers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t save user.', phlixConfig?.locale));
  } finally {
    userSubmitting.value = false;
  }
}

// ── Delete user ──────────────────────────────────────────────────────────────
const deletingUser = ref<User | null>(null);
// admin-023: in-flight guard — the danger button stays bound while the DELETE is
// pending, so without this a double-click fires two removes and the second 404
// shows a false failure toast after the delete already succeeded.
const deleteUserConfirming = ref(false);

async function confirmDeleteUser(): Promise<void> {
  const target = deletingUser.value;
  if (!target || deleteUserConfirming.value) return;
  deleteUserConfirming.value = true;
  try {
    await api.remove(target.id);
    toasts.success('User deleted.');
    deletingUser.value = null;
    await loadUsers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t delete user.', phlixConfig?.locale));
    deletingUser.value = null;
  } finally {
    deleteUserConfirming.value = false;
  }
}

// ── Set admin ────────────────────────────────────────────────────────────────
async function handleSetAdmin(user: User, makeAdmin: boolean): Promise<void> {
  try {
    await api.setAdmin(user.id, makeAdmin);
    toasts.success(makeAdmin ? 'User promoted to admin.' : 'Admin status removed.');
    await loadUsers();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t update admin status.', phlixConfig?.locale));
  }
}

// ── Reset password ───────────────────────────────────────────────────────────
const resettingPassword = ref<User | null>(null);
const resetResult = ref<{ message: string; new_password: string } | null>(null);

async function handleResetPassword(user: User): Promise<void> {
  resettingPassword.value = user;
  resetResult.value = null;
  try {
    resetResult.value = await api.resetPassword(user.id);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t reset password.', phlixConfig?.locale));
    resettingPassword.value = null;
  }
}

function closeResetModal(): void {
  resettingPassword.value = null;
  resetResult.value = null;
}

async function copyPassword(): Promise<void> {
  const result = resetResult.value;
  if (!result) return;
  try {
    await navigator.clipboard.writeText(result.new_password);
    toasts.success('Password copied to clipboard.');
  } catch {
    toasts.error('Couldn’t copy to clipboard.');
  }
}

// ── Profiles modal ───────────────────────────────────────────────────────────
const profilesUser = ref<User | null>(null);
const profiles = ref<Profile[]>([]);
const profilesLoading = ref(false);

const profilesTitle = computed(() =>
  profilesUser.value ? `Profiles — ${profilesUser.value.username}` : 'Profiles',
);
const profilesModalOpen = computed({
  get: () => profilesUser.value !== null,
  set: (v: boolean) => {
    if (!v) closeProfilesModal();
  },
});
const atProfileLimit = computed(() => profiles.value.length >= MAX_PROFILES);

/**
 * `userId` is a `users.id CHAR(36)` UUID, not an integer (S209) — it is only ever
 * interpolated into a URL, never compared or coerced, so this is a type
 * correction rather than a behaviour change.
 */
async function loadProfiles(userId: string): Promise<void> {
  profilesLoading.value = true;
  try {
    profiles.value = await api.listProfiles(userId);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t load profiles.', phlixConfig?.locale));
  } finally {
    profilesLoading.value = false;
  }
}

async function openProfilesModal(user: User): Promise<void> {
  profilesUser.value = user;
  await loadProfiles(user.id);
}

function closeProfilesModal(): void {
  profilesUser.value = null;
  profiles.value = [];
  closeProfileForm();
  deletingProfile.value = null;
  closePinForm();
}

// ── Profile form ─────────────────────────────────────────────────────────────
const profileFormOpen = ref(false);
const editingProfile = ref<Profile | null>(null);
const profileName = ref('');
// The picker's canonical value is a RatingCode string ('G' is the most
// restrictive default); the admin write integer is derived in the API layer.
const profileRating = ref<RatingCode>('G');
const profileSubmitting = ref(false);
const profileNameError = ref<string | null>(null);

function openAddProfile(): void {
  editingProfile.value = null;
  profileName.value = '';
  profileRating.value = 'G';
  profileNameError.value = null;
  profileFormOpen.value = true;
}

function openEditProfile(profile: Profile): void {
  editingProfile.value = profile;
  profileName.value = profile.name;
  // Seed from the authoritative settings string, never the lossy rank integer:
  // rows without a settings block fall back to the most-restrictive 'G'
  // (same default as create) — a no-op save must not loosen the cap.
  profileRating.value = resolveRatingCode(profile) ?? 'G';
  profileNameError.value = null;
  profileFormOpen.value = true;
}

function closeProfileForm(): void {
  profileFormOpen.value = false;
  editingProfile.value = null;
  profileName.value = '';
  profileRating.value = 'G';
  profileNameError.value = null;
}

async function submitProfileForm(): Promise<void> {
  const owner = profilesUser.value;
  if (!owner) return;
  profileNameError.value = null;
  if (!profileName.value.trim()) {
    // R13-09: inline per-field error, same Enter/click path.
    profileNameError.value = 'Profile name is required.';
    toasts.error('Fix the highlighted values before saving.');
    return;
  }
  profileSubmitting.value = true;
  try {
    if (editingProfile.value) {
      const input: UpdateProfileInput = { name: profileName.value, rating: profileRating.value };
      await api.updateProfile(editingProfile.value.id, input);
      toasts.success('Profile updated.');
    } else {
      if (atProfileLimit.value) {
        toasts.error('A maximum of 5 profiles is allowed.');
        return;
      }
      const input: CreateProfileInput = { name: profileName.value, rating: profileRating.value };
      await api.createProfile(owner.id, input);
      toasts.success('Profile created.');
    }
    closeProfileForm();
    await loadProfiles(owner.id);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t save profile.', phlixConfig?.locale));
  } finally {
    profileSubmitting.value = false;
  }
}

// ── Delete profile ───────────────────────────────────────────────────────────
const deletingProfile = ref<Profile | null>(null);

async function confirmDeleteProfile(): Promise<void> {
  const owner = profilesUser.value;
  const target = deletingProfile.value;
  if (!owner || !target) return;
  try {
    await api.removeProfile(target.id);
    toasts.success('Profile deleted.');
    deletingProfile.value = null;
    await loadProfiles(owner.id);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t delete profile.', phlixConfig?.locale));
    deletingProfile.value = null;
  }
}

// ── PIN management ───────────────────────────────────────────────────────────
const settingPin = ref<Profile | null>(null);
const pinValue = ref('');
const pinSubmitting = ref(false);
const pinError = ref<string | null>(null);

function openSetPin(profile: Profile): void {
  settingPin.value = profile;
  pinValue.value = '';
  pinError.value = null;
}

function closePinForm(): void {
  settingPin.value = null;
  pinValue.value = '';
  pinError.value = null;
}

async function submitSetPin(): Promise<void> {
  const owner = profilesUser.value;
  const target = settingPin.value;
  if (!owner || !target) return;
  pinError.value = null;
  if (!/^\d{4}$/.test(pinValue.value) && !/^\d{6}$/.test(pinValue.value)) {
    // R13-09: inline per-field error, same Enter/click path.
    pinError.value = 'PIN must be 4 or 6 digits.';
    toasts.error('Fix the highlighted values before saving.');
    return;
  }
  pinSubmitting.value = true;
  try {
    await api.setPin(target.id, pinValue.value);
    toasts.success('PIN set.');
    closePinForm();
    await loadProfiles(owner.id);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t set PIN.', phlixConfig?.locale));
  } finally {
    pinSubmitting.value = false;
  }
}

async function handleClearPin(profile: Profile): Promise<void> {
  const owner = profilesUser.value;
  if (!owner) return;
  try {
    await api.clearPin(profile.id);
    toasts.success('PIN cleared.');
    await loadProfiles(owner.id);
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t clear PIN.', phlixConfig?.locale));
  }
}

// ── Relay limits modal (hub-only): per-user throttle + monthly quota ──────────
// Mirrors the hub UserQuotaController bounds so the UI rejects out-of-range input
// before it round-trips to a 400.
const GIB = 1024 ** 3;
/** 1 PiB — the hub's MAX_QUOTA_BYTES byte-cap ceiling. */
const MAX_QUOTA_BYTES = 1125899906842624;
/** The hub's MAX_CONCURRENT_STREAMS ceiling. */
const MAX_CONCURRENT_STREAMS = 1000;

const throttleOptions = computed<SelectOptionInput[]>(() =>
  THROTTLE_BPS_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
);

const relayUser = ref<User | null>(null);
const relayLoading = ref(false);
const relaySubmitting = ref(false);
/** The last-loaded rollup — the baseline for change detection + usage display. */
const relayBandwidth = ref<UserBandwidth | null>(null);
const throttleBps = ref<number>(DEFAULT_THROTTLE_BPS);
// A `type="number"` v-model auto-casts to a number on edit but is seeded from a
// formatted string, so these hold `string | number`.
const quotaInGiB = ref<string | number>('0');
const quotaOutGiB = ref<string | number>('0');
const maxStreams = ref<string | number>('0');
// R13-09: per-field inline validation errors for the quota inputs.
const quotaInError = ref<string | null>(null);
const quotaOutError = ref<string | null>(null);
const streamsError = ref<string | null>(null);
// The exact input STRINGS seeded when the modal opened (see `openRelayModal`),
// formatted with the SAME functions the bindings use. Change detection compares
// the current input string against these seeds rather than re-parsing GiB→bytes:
// a quota byte value set OUTSIDE this UI (e.g. via curl) that isn't an exact
// multiple of what the GiB input can represent must NOT be flagged "changed" on a
// no-op Save (float GiB↔bytes round-tripping would otherwise fire a spurious PUT).
const relaySeed = ref<{ quotaInGiB: string; quotaOutGiB: string; maxStreams: string }>({
  quotaInGiB: '0',
  quotaOutGiB: '0',
  maxStreams: '0',
});
/**
 * ui-admin-007 — sequencing lane for the relay modal's bandwidth load.
 * `relayUser` is set BEFORE the GET resolves, so the seeded form used to belong
 * to whichever response landed last: open A, switch to B (or close A and reopen
 * the SAME user), and A's late payload reseeded the inputs, the change baseline
 * and the throttle under B's header — the next Save then diffed B's inputs
 * against A's seed and PUT A's quota values onto B. The run goes through
 * `useSequencedFetch` (a superseded run discards its whole continuation) and
 * every handler additionally checks the modal still shows the entity that
 * started the run, so closing the modal invalidates in-flight work too.
 */
const relayFetch = useSequencedFetch();

const relayTitle = computed(() =>
  relayUser.value ? `Relay limits — ${relayUser.value.username}` : 'Relay limits',
);
const relayModalOpen = computed({
  get: () => relayUser.value !== null,
  set: (v: boolean) => {
    if (!v) closeRelayModal();
  },
});

/** Bytes → a trimmed GiB string for the input (`0` stays `0`; float noise trimmed). */
function bytesToGiBInput(bytes: number): string {
  if (!bytes) return '0';
  return String(Number((bytes / GIB).toFixed(6)));
}

/** Parse a GiB input to a non-negative integer byte count, or null if invalid.
 *  Accepts the string seed or the number a `type="number"` v-model produces. */
function parseGiBToBytes(value: string | number): number | null {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  const bytes = Math.round(n * GIB);
  return bytes > MAX_QUOTA_BYTES ? null : bytes;
}

/** Parse a stream-count input to an integer in [0, 1000], or null if invalid. */
function parseStreams(value: string | number): number | null {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(n) || n < 0 || n > MAX_CONCURRENT_STREAMS) return null;
  return n;
}

/** Human-readable byte size for the read-only usage display. */
function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** i;
  return `${i === 0 ? value : Number(value.toFixed(2))} ${units[i]}`;
}

async function openRelayModal(user: User): Promise<void> {
  relayUser.value = user;
  relayBandwidth.value = null;
  quotaInError.value = null;
  quotaOutError.value = null;
  streamsError.value = null;
  relayLoading.value = true;
  // ui-admin-007: the load runs through the sequencing lane keyed on the entity
  // id. `relayFetch.run` discards a superseded run's continuation outright (open
  // A, then B — or close and reopen the SAME user); the per-handler
  // `relayUser.value?.id === user.id` check covers the other half, where no
  // newer run exists to supersede this one: the modal was CLOSED while the GET
  // was in flight. A late payload must neither reseed a different user's form
  // nor toast a load error at a modal the admin already dismissed.
  await relayFetch.run(() => api.getBandwidth(user.id), {
    apply: (bw) => {
      if (relayUser.value?.id !== user.id) return;
      relayBandwidth.value = bw;
      throttleBps.value = bw.throttle_bps;
      quotaInGiB.value = bytesToGiBInput(bw.quota_bytes_in);
      quotaOutGiB.value = bytesToGiBInput(bw.quota_bytes_out);
      maxStreams.value = String(bw.max_concurrent_streams);
      // Snapshot the seeded input strings exactly as first rendered — the change
      // baseline (compared as strings in submitRelay, not re-parsed bytes).
      relaySeed.value = {
        quotaInGiB: String(quotaInGiB.value),
        quotaOutGiB: String(quotaOutGiB.value),
        maxStreams: String(maxStreams.value),
      };
    },
    fail: (e) => {
      if (relayUser.value?.id !== user.id) return;
      toasts.error(wireErrorLine(e, 'Couldn’t load relay limits.', phlixConfig?.locale));
      relayUser.value = null;
    },
    settle: () => {
      relayLoading.value = false;
    },
  });
}

function closeRelayModal(): void {
  relayUser.value = null;
  relayBandwidth.value = null;
}

async function submitRelay(): Promise<void> {
  const target = relayUser.value;
  const baseline = relayBandwidth.value;
  if (!target || !baseline) return;

  const bytesIn = parseGiBToBytes(quotaInGiB.value);
  const bytesOut = parseGiBToBytes(quotaOutGiB.value);
  const streams = parseStreams(maxStreams.value);
  // R13-09: inline per-field errors (each named field gets its own message)
  // plus a single summary toast; Enter and Save run this identical path.
  quotaInError.value = bytesIn === null ? 'Non-negative GiB, ≤ 1 PiB (0 = unlimited).' : null;
  quotaOutError.value = bytesOut === null ? 'Non-negative GiB, ≤ 1 PiB (0 = unlimited).' : null;
  streamsError.value =
    streams === null ? 'A whole number 0–1000 (0 = unlimited).' : null;
  if (bytesIn === null || bytesOut === null || streams === null) {
    toasts.error('Fix the highlighted values before saving.');
    return;
  }

  // Change detection compares each input STRING against the seed captured when the
  // modal opened — NOT the re-parsed bytes vs the loaded bytes. Re-parsing round-
  // trips float GiB↔bytes, so a quota byte value set outside this UI (not exactly
  // GiB-representable) would be flagged "changed" on a no-op Save and fire a
  // spurious drifted PUT. Comparing the rendered strings only reports a change when
  // the admin actually edits a field (including to 0/unlimited). The throttle is a
  // discrete allow-list Select (a direct number compare, no GiB re-parse), so it
  // keeps its numeric comparison.
  const seed = relaySeed.value;
  const throttleChanged = throttleBps.value !== baseline.throttle_bps;
  const quotaChanged =
    String(quotaInGiB.value) !== seed.quotaInGiB ||
    String(quotaOutGiB.value) !== seed.quotaOutGiB ||
    String(maxStreams.value) !== seed.maxStreams;

  if (!throttleChanged && !quotaChanged) {
    toasts.error('No changes to save.');
    return;
  }

  relaySubmitting.value = true;
  try {
    // The throttle and the quota are independent hub endpoints/stores, so only
    // PUT the one(s) that actually changed (avoids spurious audit-log entries).
    if (throttleChanged) {
      await api.setThrottle(target.id, throttleBps.value);
    }
    if (quotaChanged) {
      const input: SetQuotaInput = {
        quota_bytes_in: bytesIn,
        quota_bytes_out: bytesOut,
        max_concurrent_streams: streams,
      };
      await api.setQuota(target.id, input);
    }
    toasts.success('Relay limits saved.');
    closeRelayModal();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t save relay limits.', phlixConfig?.locale));
  } finally {
    relaySubmitting.value = false;
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

onMounted(loadUsers);
</script>

<template>
  <section class="admin-users" aria-labelledby="users-heading">
    <header class="admin-users__head">
      <h1 id="users-heading" class="admin-users__title">Users</h1>
      <Button variant="solid" size="sm" left-icon="plus" @click="openAddUser">Add user</Button>
    </header>

    <PageHint :links="adminPageHelp.users.links" :details="adminPageHelp.users.details">
      Manage everyone who can sign in. <strong>Add user</strong> creates an account;
      <strong>Edit</strong> changes a name, email, or password. <strong>Approve</strong> /
      <strong>Reject</strong> handle pending sign-up requests, and <strong>Disable</strong> /
      <strong>Enable</strong> block or restore access. <strong>Set admin</strong> /
      <strong>Demote</strong> toggles admin rights, <strong>Reset password</strong> issues a new
      one, and <strong>Profiles</strong> manages a user’s watch profiles and their optional PINs.
    </PageHint>

    <div v-if="loading" class="admin-users__skel"><Skeleton variant="text" :lines="6" /></div>
    <EmptyState
      v-else-if="error"
      icon="alert"
      :title="USERS_LOAD_ERROR"
      :description="error && error !== USERS_LOAD_ERROR ? error : undefined"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadUsers">Retry</Button>
      </template>
    </EmptyState>
    <EmptyState v-else-if="users.length === 0" icon="user" title="No users yet">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="plus" @click="openAddUser">Add user</Button>
      </template>
    </EmptyState>
    <template v-else>
      <!-- Pending-approval queue (S1) — prominent when signup_mode = approval. -->
      <section
        v-if="pendingUsers.length > 0"
        class="admin-users__pending"
        aria-labelledby="pending-heading"
      >
        <h2 id="pending-heading" class="admin-users__pending-title">
          Pending approval
          <Badge tone="warning">{{ pendingUsers.length }}</Badge>
        </h2>
        <div class="admin__table-wrap">
          <table class="admin-users__table" aria-label="Pending users">
            <thead>
              <tr>
                <th scope="col">Username</th>
                <th scope="col">Email</th>
                <th scope="col">Requested</th>
                <th scope="col" class="admin-users__actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in pendingUsers" :key="user.id">
                <td>{{ user.username }}</td>
                <td>{{ user.email }}</td>
                <td class="admin-users__date">{{ user.created_at.slice(0, 10) }}</td>
                <td>
                  <div class="admin-users__actions">
                    <Button
                      variant="solid"
                      size="sm"
                      :aria-label="`Approve ${user.username}`"
                      @click="handleApprove(user)"
                    >
                      Approve
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      :aria-label="`Reject ${user.username}`"
                      @click="rejectingUser = user"
                    >
                      Reject
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

    <div class="admin__table-wrap">
      <table class="admin-users__table" aria-label="Users">
        <thead>
          <tr>
            <th scope="col">Username</th>
            <th scope="col">Email</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Created</th>
            <th scope="col" class="admin-users__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>{{ user.username }}</td>
            <td>{{ user.email }}</td>
            <td>
              <Badge :tone="user.is_admin ? 'accent' : 'neutral'">
                {{ user.is_admin ? 'Admin' : 'User' }}
              </Badge>
            </td>
            <td>
              <Badge :tone="statusTone(user)">{{ statusLabel(user) }}</Badge>
            </td>
            <td class="admin-users__date">{{ user.created_at.slice(0, 10) }}</td>
            <td>
              <div class="admin-users__actions">
                <Button
                  v-if="userStatus(user) === 'pending'"
                  variant="solid"
                  size="sm"
                  :aria-label="`Approve ${user.username}`"
                  @click="handleApprove(user)"
                >
                  Approve
                </Button>
                <Button
                  v-else-if="userStatus(user) === 'disabled'"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Enable ${user.username}`"
                  @click="handleApprove(user)"
                >
                  Enable
                </Button>
                <Button
                  v-else
                  variant="ghost"
                  size="sm"
                  :aria-label="`Disable ${user.username}`"
                  @click="disablingUser = user"
                >
                  Disable
                </Button>
                <Button
                  v-if="userStatus(user) === 'pending'"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Reject ${user.username}`"
                  @click="rejectingUser = user"
                >
                  Reject
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  :aria-label="`Edit ${user.username}`"
                  @click="openEditUser(user)"
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  :aria-label="`${user.is_admin ? 'Demote' : 'Promote'} ${user.username}`"
                  @click="handleSetAdmin(user, !user.is_admin)"
                >
                  {{ user.is_admin ? 'Demote' : 'Set admin' }}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  :aria-label="`Reset password for ${user.username}`"
                  @click="handleResetPassword(user)"
                >
                  Reset password
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  :aria-label="`Manage profiles for ${user.username}`"
                  @click="openProfilesModal(user)"
                >
                  Profiles
                </Button>
                <Button
                  v-if="isHub"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Relay limits for ${user.username}`"
                  @click="openRelayModal(user)"
                >
                  Relay
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  :aria-label="`Delete ${user.username}`"
                  @click="deletingUser = user"
                >
                  Delete
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- Server-window pager (S-ui-admin-28): pages exist because the SERVER
         ordered them; rendered only when the list spans more than one window. -->
    <nav v-if="totalPages > 1" class="admin-users__pagination" aria-label="Users pages">
      <Button
        variant="ghost"
        size="sm"
        left-icon="chevron-left"
        :disabled="page <= 1"
        @click="goToPage(page - 1)"
      >
        Previous
      </Button>
      <span class="admin-users__page-info" aria-live="polite">
        Page {{ page }} of {{ totalPages }}
      </span>
      <Button
        variant="ghost"
        size="sm"
        right-icon="chevron-right"
        :disabled="page >= totalPages"
        @click="goToPage(page + 1)"
      >
        Next
      </Button>
    </nav>
    </template>

    <!-- Add / edit user modal -->
    <Modal v-model="userFormOpen" :title="userFormTitle" @close="closeUserForm">
      <form id="admin-user-form" class="admin-users__form" @submit.prevent="submitUserForm">
        <label class="admin-users__field">
          <span class="admin-users__label">Username</span>
          <input
            v-model="username"
            type="text"
            class="admin-users__input"
            autocomplete="off"
            :aria-invalid="usernameError ? 'true' : undefined"
          />
          <span v-if="usernameError" class="admin-users__field-error" role="alert">{{ usernameError }}</span>
        </label>
        <label class="admin-users__field">
          <span class="admin-users__label">Email</span>
          <input
            v-model="email"
            type="text"
            inputmode="email"
            class="admin-users__input"
            autocomplete="off"
            :aria-invalid="emailError ? 'true' : undefined"
          />
          <span v-if="emailError" class="admin-users__field-error" role="alert">{{ emailError }}</span>
        </label>
        <label class="admin-users__field">
          <span class="admin-users__label">
            {{ editingUser ? 'Password (leave blank to keep current)' : 'Password' }}
          </span>
          <input
            v-model="password"
            type="password"
            class="admin-users__input"
            autocomplete="new-password"
            data-lpignore="true"
            data-1p-ignore
            data-bwignore
            data-form-type="other"
            :placeholder="editingUser ? '(unchanged)' : undefined"
            :aria-invalid="passwordError ? 'true' : undefined"
          />
          <span v-if="passwordError" class="admin-users__field-error" role="alert">{{ passwordError }}</span>
        </label>
        <Switch v-model="isAdmin" label="Admin" />
      </form>
      <template #footer>
        <Button variant="ghost" size="sm" @click="closeUserForm">Cancel</Button>
        <Button type="submit" form="admin-user-form" variant="solid" size="sm" :loading="userSubmitting">
          {{ editingUser ? 'Save' : 'Create' }}
        </Button>
      </template>
    </Modal>

    <!-- Delete user confirm modal -->
    <Modal
      :model-value="deletingUser !== null"
      title="Delete user"
      size="sm"
      @update:model-value="deletingUser = null"
    >
      <p>
        Delete user <strong>{{ deletingUser?.username }}</strong>? This cannot be undone.
      </p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="deletingUser = null">Cancel</Button>
        <Button variant="danger" size="sm" :loading="deleteUserConfirming" @click="confirmDeleteUser">Delete</Button>
      </template>
    </Modal>

    <!-- Disable user confirm modal (S1) -->
    <Modal
      :model-value="disablingUser !== null"
      title="Disable user"
      size="sm"
      @update:model-value="disablingUser = null"
    >
      <p>
        Disable <strong>{{ disablingUser?.username }}</strong>? They will be signed out and
        blocked from signing in until re-enabled.
      </p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="disablingUser = null">Cancel</Button>
        <Button variant="solid" size="sm" @click="confirmDisableUser">Disable</Button>
      </template>
    </Modal>

    <!-- Reject pending signup confirm modal (S1) -->
    <Modal
      :model-value="rejectingUser !== null"
      title="Reject signup"
      size="sm"
      @update:model-value="rejectingUser = null"
    >
      <p>
        {{ t('admin.rejectSignupConfirm', { name: rejectingUser?.username ?? '' }) }} This removes
        the pending account.
      </p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="rejectingUser = null">Cancel</Button>
        <Button variant="solid" size="sm" @click="confirmRejectUser">Reject</Button>
      </template>
    </Modal>

    <!-- Reset password modal -->
    <Modal
      :model-value="resettingPassword !== null"
      :title="resettingPassword ? `Reset password — ${resettingPassword.username}` : 'Reset password'"
      @update:model-value="closeResetModal"
    >
      <div v-if="resetResult">
        <p>{{ resetResult.message }}</p>
        <label class="admin-users__field">
          <span class="admin-users__label">New password</span>
          <div class="admin-users__password-row">
            <input
              :value="resetResult.new_password"
              type="text"
              class="admin-users__input"
              readonly
              aria-readonly="true"
            />
            <Button variant="outline" size="sm" @click="copyPassword">Copy</Button>
          </div>
        </label>
      </div>
      <p v-else role="status" aria-live="polite">
        Resetting password for <strong>{{ resettingPassword?.username }}</strong>…
      </p>
      <template #footer>
        <Button variant="solid" size="sm" @click="closeResetModal">Close</Button>
      </template>
    </Modal>

    <!-- Profiles modal -->
    <Modal v-model="profilesModalOpen" :title="profilesTitle" size="lg">
      <div v-if="profilesLoading" class="admin-users__skel"><Skeleton variant="text" :lines="4" /></div>
      <template v-else>
        <div class="admin-users__profiles-toolbar">
          <Button
            variant="outline"
            size="sm"
            left-icon="plus"
            :disabled="atProfileLimit"
            aria-label="Add profile"
            @click="openAddProfile"
          >
            Add profile{{ atProfileLimit ? ' (max 5)' : '' }}
          </Button>
        </div>

        <EmptyState v-if="profiles.length === 0" icon="user" title="No profiles yet" />
        <div v-else class="admin__table-wrap">
          <table class="admin-users__table" aria-label="Profiles">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Rating</th>
                <th scope="col">PIN</th>
                <th scope="col" class="admin-users__actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="profile in profiles" :key="profile.id">
                <td>{{ profile.name }}</td>
                <td><Badge tone="info">{{ ratingDisplayLabel(profile) }}</Badge></td>
                <td>
                  <Badge :tone="profile.pin_hash !== null ? 'success' : 'neutral'">
                    {{ profile.pin_hash !== null ? 'Has PIN' : 'No PIN' }}
                  </Badge>
                </td>
                <td>
                  <div class="admin-users__actions">
                    <Button
                      variant="ghost"
                      size="sm"
                      :aria-label="`Edit profile ${profile.name}`"
                      @click="openEditProfile(profile)"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      :aria-label="`Set PIN for ${profile.name}`"
                      @click="openSetPin(profile)"
                    >
                      Set PIN
                    </Button>
                    <Button
                      v-if="profile.pin_hash !== null"
                      variant="ghost"
                      size="sm"
                      :aria-label="`Clear PIN for ${profile.name}`"
                      @click="handleClearPin(profile)"
                    >
                      Clear PIN
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      data-testid="users-parental"
                      :aria-label="`Parental controls for ${profile.name}`"
                      @click="openParental(profile)"
                    >
                      Controls
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      :aria-label="`Delete profile ${profile.name}`"
                      @click="deletingProfile = profile"
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Add / edit profile -->
        <div v-if="profileFormOpen" class="admin-users__subform">
          <h3 class="admin-users__subform-title">{{ editingProfile ? 'Edit profile' : 'Add profile' }}</h3>
          <form class="admin-users__form" @submit.prevent="submitProfileForm">
            <label class="admin-users__field">
              <span class="admin-users__label">Name</span>
              <input
                v-model="profileName"
                type="text"
                class="admin-users__input"
                autocomplete="off"
                :aria-invalid="profileNameError ? 'true' : undefined"
              />
              <span v-if="profileNameError" class="admin-users__field-error" role="alert">{{ profileNameError }}</span>
            </label>
            <label class="admin-users__field">
              <span class="admin-users__label">Rating</span>
              <Select
                :model-value="profileRating"
                :options="ratingOptions"
                label="Rating"
                @update:model-value="(v) => (profileRating = String(v) as RatingCode)"
              />
            </label>
            <div class="admin-users__subform-actions">
              <Button variant="ghost" size="sm" @click="closeProfileForm">Cancel</Button>
              <Button type="submit" variant="solid" size="sm" :loading="profileSubmitting">
                {{ editingProfile ? 'Save' : 'Create' }}
              </Button>
            </div>
          </form>
        </div>

        <!-- Delete profile confirm -->
        <div v-if="deletingProfile" class="admin-users__subform">
          <p>
            Delete profile <strong>{{ deletingProfile.name }}</strong>? This cannot be undone.
          </p>
          <div class="admin-users__subform-actions">
            <Button variant="ghost" size="sm" @click="deletingProfile = null">Cancel</Button>
            <Button variant="danger" size="sm" @click="confirmDeleteProfile">Delete</Button>
          </div>
        </div>

        <!-- Set PIN -->
        <div v-if="settingPin" class="admin-users__subform">
          <h3 class="admin-users__subform-title">Set PIN — {{ settingPin.name }}</h3>
          <form class="admin-users__form" @submit.prevent="submitSetPin">
            <label class="admin-users__field">
              <span class="admin-users__label">PIN (4 or 6 digits)</span>
              <input
                v-model="pinValue"
                type="password"
                class="admin-users__input"
                inputmode="numeric"
                autocomplete="new-password"
                data-lpignore="true"
                data-1p-ignore
                data-bwignore
                data-form-type="other"
                placeholder="1234 or 123456"
                :aria-invalid="pinError ? 'true' : undefined"
              />
              <span v-if="pinError" class="admin-users__field-error" role="alert">{{ pinError }}</span>
            </label>
            <div class="admin-users__subform-actions">
              <Button variant="ghost" size="sm" @click="closePinForm">Cancel</Button>
              <Button type="submit" variant="solid" size="sm" :loading="pinSubmitting">Set PIN</Button>
            </div>
          </form>
        </div>
      </template>
    </Modal>

    <!-- Relay limits modal (hub-only): per-user bandwidth throttle + monthly quota -->
    <Modal v-model="relayModalOpen" :title="relayTitle">
      <div v-if="relayLoading" class="admin-users__skel"><Skeleton variant="text" :lines="4" /></div>
      <form v-else-if="relayBandwidth" id="admin-relay-form" class="admin-users__relay" @submit.prevent="submitRelay">
        <!-- Bandwidth throttle -->
        <div class="admin-users__relay-section">
          <h3 class="admin-users__subform-title">Bandwidth throttle</h3>
          <p class="admin-users__relay-note">
            A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps;
            <strong>Unlimited</strong> turns the throttle off for this user.
          </p>
          <label class="admin-users__field">
            <span class="admin-users__label">Throttle</span>
            <Select
              :model-value="throttleBps"
              :options="throttleOptions"
              label="Throttle"
              @update:model-value="(v) => (throttleBps = Number(v))"
            />
          </label>
        </div>

        <!-- Monthly quota -->
        <div class="admin-users__relay-section">
          <h3 class="admin-users__subform-title">Monthly quota</h3>
          <p class="admin-users__relay-note">
            Per-calendar-month byte caps and a concurrent-stream cap. Enter <strong>0</strong> for
            unlimited. Used this period:
            <strong>{{ formatBytes(relayBandwidth.bytes_in) }}</strong> down /
            <strong>{{ formatBytes(relayBandwidth.bytes_out) }}</strong> up.
          </p>
          <label class="admin-users__field">
            <span class="admin-users__label">Download cap (GiB, 0 = unlimited)</span>
            <input
              v-model="quotaInGiB"
              type="number"
              min="0"
              step="0.1"
              class="admin-users__input"
              inputmode="decimal"
              :aria-invalid="quotaInError ? 'true' : undefined"
            />
            <span v-if="quotaInError" class="admin-users__field-error" role="alert">{{ quotaInError }}</span>
          </label>
          <label class="admin-users__field">
            <span class="admin-users__label">Upload cap (GiB, 0 = unlimited)</span>
            <input
              v-model="quotaOutGiB"
              type="number"
              min="0"
              step="0.1"
              class="admin-users__input"
              inputmode="decimal"
              :aria-invalid="quotaOutError ? 'true' : undefined"
            />
            <span v-if="quotaOutError" class="admin-users__field-error" role="alert">{{ quotaOutError }}</span>
          </label>
          <label class="admin-users__field">
            <span class="admin-users__label">Max concurrent streams (0 = unlimited)</span>
            <input
              v-model="maxStreams"
              type="number"
              min="0"
              max="1000"
              step="1"
              class="admin-users__input"
              inputmode="numeric"
              :aria-invalid="streamsError ? 'true' : undefined"
            />
            <span v-if="streamsError" class="admin-users__field-error" role="alert">{{ streamsError }}</span>
          </label>
        </div>
      </form>
      <template #footer>
        <Button variant="ghost" size="sm" @click="closeRelayModal">Cancel</Button>
        <Button
          type="submit"
          form="admin-relay-form"
          variant="solid"
          size="sm"
          :loading="relaySubmitting"
          :disabled="!relayBandwidth"
        >
          Save
        </Button>
      </template>
    </Modal>
  </section>
</template>

<style scoped>
.admin-users {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-6);
}
.admin-users__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.admin-users__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.admin-users__skel {
  padding-block: var(--space-2);
}
.admin-users__pending {
  margin-bottom: var(--space-6);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--surface-1, var(--surface));
  border: 1px solid color-mix(in srgb, var(--warning) 35%, var(--border-subtle));
}
.admin-users__pending-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-base);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin-bottom: var(--space-3);
}
.admin-users__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.admin-users__table th {
  text-align: start;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.admin-users__table td {
  padding: var(--space-2) var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.admin-users__date {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.admin-users__actions-col {
  width: 1%;
}
.admin-users__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

/* Server-window pager (S-ui-admin-28) — same shape as the audit-log footer. */
.admin-users__pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-4);
  margin-top: var(--space-6);
}
.admin-users__page-info {
  font-size: var(--text-sm);
  color: var(--text-subtle);
  font-variant-numeric: tabular-nums;
}

/* Forms */
.admin-users__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.admin-users__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.admin-users__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-users__input {
  width: 100%;
  height: var(--control-h);
  padding-inline: var(--control-pad-x);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: var(--text-sm);
  transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
}
.admin-users__input:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.admin-users__input::placeholder {
  color: var(--text-subtle);
}
.admin-users__input[aria-invalid="true"] {
  border-color: var(--error);
}
.admin-users__field-error {
  font-size: var(--text-xs);
  color: var(--error);
}
.admin-users__password-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

/* Profiles */
.admin-users__profiles-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--space-4);
}
.admin-users__subform {
  margin-top: var(--space-5);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--surface-1, var(--surface));
  border: 1px solid var(--border-subtle);
}
.admin-users__subform-title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-base);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin-bottom: var(--space-3);
}
.admin-users__subform-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
}

/* Relay limits modal */
.admin-users__relay {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}
.admin-users__relay-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.admin-users__relay-note {
  font-size: var(--text-sm);
  color: var(--text-muted);
  line-height: var(--leading-normal, 1.5);
}
@media (prefers-reduced-motion: reduce) {
  .admin-users__input {
    transition: none;
  }
}
  /* CU-076 (review ui__crossfe): color-mix() needs Chrome/Edge 111+ (2023);
     Tizen 6.5's Chromium and other declared-floor engines predate it, where the
     declaration would be DROPPED and the surface degrade to the initial value.
     Static approximations from the default (Nocturne) palette, per the repo's
     own @supports-not doctrine (cf. the dvh block in Player.vue). Themed
     consumers get the default-palette approximation on older engines. */
@supports not (color: color-mix(in srgb, red, blue)) {
  .admin-users__pending { border: 1px solid rgb(93, 66, 27); }
}

</style>
