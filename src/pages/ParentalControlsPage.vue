<!--
  * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * ParentalControlsPage (P5-S5) — per-profile parental controls.
 *
 * Three tabbed sections mirroring the console client's ParentalControlsScreen:
 *   - Schedules: access time windows (create / edit / delete)
 *   - Tags: content rating tags (blocked / allowed)
 *   - Stream limits: max concurrent streams and bandwidth
 *
 * The profile is selected via route query `?profile=<id>`. When opened from
 * the admin users list the parent component should navigate with that query.
 */
import { ref, computed, onMounted, onBeforeUnmount, watch, inject, type ComputedRef } from 'vue';
import { useRoute } from 'vue-router';
import { ApiClient } from '../api/client';
import {
  AdminUsersApi,
  ratingDisplayLabel,
  type AccessSchedule,
  type Profile,
  type ProfileStreamLimit,
  type ProfileTag,
} from '../api/admin/users';
import { useToastStore } from '../stores/useToastStore';
import { useMessages } from '../composables/useMessages';
import { wireErrorLine } from '../utils/wireErrors';
import type { PhlixAppConfig } from '../app/types';
import Tabs, { type TabItem } from '../components/ui/Tabs.vue';
import Button from '../components/ui/Button.vue';
import Modal from '../components/ui/Modal.vue';
import Select from '../components/ui/Select.vue';
import Input from '../components/ui/Input.vue';
import Switch from '../components/ui/Switch.vue';
import Badge from '../components/ui/Badge.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import Card from '../components/ui/Card.vue';
import Icon from '../components/Icon.vue';

const route = useRoute();
const toasts = useToastStore();
// M13 option A (deferred lane 2026-11-03): every member-facing sentence this
// page renders resolves through the `parental` catalog group — the group the
// page used to duplicate inline (copywriter M5: a consumer overriding
// `parental.*` changed nothing on screen). The t() keys are type-checked
// against the catalog (a missing key is a vue-tsc error), so this is the
// fail-loud adoption the catalog's promise demands.
const { t } = useMessages();

const props = defineProps<{
  /** Inject a pre-built API client for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const api = new AdminUsersApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);

// ── Profile selection ─────────────────────────────────────────────────────────
const profiles = ref<Profile[]>([]);
/**
 * The profile id from `?profile=`, held as an opaque STRING (S209).
 *
 * `user_profiles.id` is `CHAR(36)` — a UUID — so there is no number to parse it
 * into. It was held as `number | null` until S209, which is what made the old
 * `!isNaN(Number(...))` gate look coherent while rejecting every genuine id.
 */
const selectedProfileId = ref<string | null>(null);
const loadingProfiles = ref(true);
/** Why the profile could not be identified, when it could not be (S203). */
const profilesError = ref<string | null>(null);

/**
 * The profile whose restrictions are on screen.
 *
 * Matched by STRING identity rather than `===`. `selectedProfileId` is a string
 * off the query, but the WIRE id is only as trustworthy as the driver: a numeric
 * `7` arriving where the local id is `'7'` would fail a strict compare and
 * silently drop the very profile that was just fetched by that id — reproducing
 * the "no name on screen" symptom S203 removed. `String()` on BOTH sides is what
 * makes the comparison indifferent to that, so neither call is redundant.
 */
const selectedProfile = computed(
  () => profiles.value.find((p) => String(p.id) === String(selectedProfileId.value)) ?? null,
);

/**
 * S-pages-002 — loadGen supersede stamp, the SeasonPage / BookDetailPage
 * idiom (BookDetailPage.vue:60): one generation counter per loader, captured
 * at the start of each run, with every write checked against it before it
 * paints. When the `?profile=` watch below moves the page from A to B, a
 * slow A response must not re-render A's identity over B's header — the
 * newer load owns the pane, and the older one is dropped on arrival.
 */
let profilesGen = 0;

/**
 * Load the profile named by `?profile=<id>` so the header can say WHOSE
 * restrictions are being edited (S203).
 *
 * Only the one profile is fetched, not the whole estate: the page is keyed by a
 * profile id, and `listProfiles` is keyed by `userId`, which this screen never
 * has.
 *
 * On failure this deliberately does NOT stay silent (the previous stub swallowed
 * everything with a `// Silently fail`). An access-control editor that cannot say
 * which child it is editing looks *identical* to one that can, so a silent failure
 * is indistinguishable from success — the admin has no way to notice they may be
 * editing the wrong child. Instead the header renders an explicit "unidentified"
 * warning carrying the id and the reason.
 *
 * It equally does NOT gate the editor. Blocking the restriction controls on a
 * cosmetic name lookup would turn a metadata outage into "nobody can tighten a
 * child's limits", which is the worse direction on this surface. Warn loudly,
 * keep working.
 */
async function loadProfiles(): Promise<void> {
  const profileId = selectedProfileId.value;
  if (!profileId) {
    profilesGen += 1; // the id is gone — nothing in flight may paint
    profiles.value = [];
    profilesError.value = null;
    loadingProfiles.value = false;
    return;
  }
  const gen = ++profilesGen;
  loadingProfiles.value = true;
  profilesError.value = null;
  try {
    const profile = await api.getProfile(profileId);
    if (gen !== profilesGen) return; // superseded — the newer id owns the header
    profiles.value = [profile];
  } catch (e) {
    if (gen !== profilesGen) return; // a stale failure must not blank a newer pane
    profiles.value = [];
    profilesError.value = wireErrorLine(e, t('parental.profileLoadError'), config?.locale);
  } finally {
    if (gen === profilesGen) loadingProfiles.value = false;
  }
}

/**
 * Read the profile id out of `?profile=` (S209).
 *
 * A profile id is a `CHAR(36)` UUID — `user_profiles.id` in
 * `migrations/002_user_profiles_and_parental_controls.sql:6` — so the ONLY thing
 * this can check is that exactly one non-empty value was supplied. It must not
 * check the id's shape:
 *
 *  - It previously required `!isNaN(Number(id))`, and `Number()` of any UUID is
 *    `NaN`. The gate therefore rejected every real id and admitted only bare
 *    integers, which no profile has ever had — the page could not be opened at
 *    all. That is the defect S209 exists to remove, so re-deriving any *format*
 *    rule here would be the same mistake in a new spelling.
 *  - The server itself does not agree on a format: `AdminProfileController::get`
 *    accepts any string and 404s an unknown one, `ProfileTagController` requires
 *    only a non-empty string, while `AccessScheduleController::parseProfileId`
 *    and `StreamLimitController::parseProfileId` demand a canonical UUID. A
 *    client stricter than the LOOSEST of those would refuse ids the server would
 *    happily serve. Validation belongs at the authority; the client routes.
 *
 * A wrong id is therefore no longer silent: it reaches the server and comes back
 * 404/400, which S203's "Unidentified profile #<id>" badge renders with the
 * reason. That is strictly more informative than the blank "No profile selected"
 * empty state the numeric gate produced, and it still fails CLOSED — every write
 * path re-validates server-side, so nothing can be persisted against a bogus id.
 *
 * The one shape that must still be refused is a REPEATED `?profile=a&profile=b`,
 * which vue-router hands over as an array. There is no defensible way to choose
 * between two ids on an access-control screen, so an array is treated as "no id
 * given" rather than silently taking the first.
 *
 * S-pages-002 extracted this from the `onMounted` body into a named function:
 * the same parse now feeds BOTH the mount and the query-watch below, so the
 * two paths cannot drift on what counts as a profile id.
 */
function parseProfileQuery(raw: unknown): string | null {
  if (typeof raw !== 'string') return null; // array (repeated param) or absent
  const id = raw.trim();
  return id === '' ? null : id;
}

onMounted(() => {
  selectedProfileId.value = parseProfileQuery(route.query.profile);
  void loadProfiles();
  if (selectedProfileId.value) {
    void loadSectionData(activeTab.value);
  }
});

/**
 * S-pages-002 — re-select when `?profile=` changes while this component is
 * ALIVE. The route record is reused across profile ids (the admin users list
 * pushes a new query on the same path), so `onMounted` never re-runs and the
 * pane kept showing — and every submit kept WRITING to — the profile the user
 * first arrived with, while the URL named another child. On an access-control
 * surface that is the worst stale state there is: the admin tightens one
 * child's hours believing another's are on screen.
 *
 * The watch keys on the PARSED id, so a query reshuffle that does not change
 * the selected profile (an unrelated param, `A` → `A `) re-fetches nothing.
 * On a real change: supersede every in-flight load of the OLD profile, then
 * issue the same pair `onMounted` does — header plus the ACTIVE tab.
 */
watch(
  () => parseProfileQuery(route.query.profile),
  (id) => {
    supersedeAllLoads();
    selectedProfileId.value = id;
    void loadProfiles();
    if (id) {
      void loadSectionData(activeTab.value);
    }
  },
);

/**
 * Advance every loader generation at once: nothing captured before this call
 * may paint any more. Used by the profile watch (the old profile owns nothing
 * on screen now) and by unmount (the shell is gone).
 */
function supersedeAllLoads(): void {
  profilesGen += 1;
  schedulesGen += 1;
  tagsGen += 1;
  streamLimitsGen += 1;
}

onBeforeUnmount(() => {
  supersedeAllLoads(); // nothing in flight may paint into an unmounted shell
});

// ── Tab state ─────────────────────────────────────────────────────────────────
/** The tab vocabulary as a VALUE, so the type and the runtime guard cannot drift. */
const TAB_VALUES = ['schedules', 'tags', 'streamLimits'] as const;
type TabValue = (typeof TAB_VALUES)[number];

/**
 * phlix-ui-pages-037 (ui-pages-050) — the boundary check as a type predicate,
 * the SettingsPage:55-59 discipline (match the value against the real list
 * rather than asserting over it). `isTab` narrows in place, so the handler
 * below needs no `as TabValue`: what reaches `activeTab` and `loadSectionData`
 * is proven by the guard, not asserted past it.
 */
function isTab(value: string): value is TabValue {
  return TAB_VALUES.some((known) => known === value);
}

const TABS: TabItem[] = [
  { value: 'schedules', label: t('parental.schedules'), icon: 'calendar' },
  { value: 'tags', label: t('parental.tags'), icon: 'bookmark' },
  { value: 'streamLimits', label: t('parental.streamLimits'), icon: 'play' },
];

const activeTab = ref<TabValue>('schedules');

// ── Schedules ─────────────────────────────────────────────────────────────────
interface ScheduleFormData {
  name: string;
  startTime: string;
  endTime: string;
  daysOfWeek: string[];
  isActive: boolean;
}

const VALID_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const schedules = ref<AccessSchedule[]>([]);
const loadingSchedules = ref(false);
const schedulesError = ref<string | null>(null);
const selectedScheduleIndex = ref(0);
const showScheduleForm = ref(false);
const editingSchedule = ref<AccessSchedule | null>(null);
const scheduleForm = ref<ScheduleFormData>({
  name: '',
  startTime: '08:00',
  endTime: '22:00',
  daysOfWeek: ['mon', 'tue', 'wed', 'thu', 'fri'],
  isActive: true,
});
const formError = ref<string | null>(null);
/**
 * Double-submit guards (S-pages-003) — one pending flag per write handler.
 *
 * Every mutation on this page is an `async` handler bound straight to a button
 * or form, so a rapid second click reached the network while the first request
 * was still in flight: two schedules created, two tags added, a second DELETE
 * issued against an already-deleted row. The cure is the McpTokensPage :341
 * idiom — the early-return on the flag is the REAL guard; the buttons'
 * `:loading` binding is chrome that announces the in-flight request. Pending
 * binds `:loading`, not the native `disabled` attribute, per Button.vue's
 * CU-117 law: a native-disabled button leaves the sequential focus order, so
 * focus on a submit-as-you-go control would vanish to <body> the moment the
 * flag flips true. `loading` blocks activation (click AND form submission)
 * without dropping focus.
 */
const savingSchedule = ref(false);
const deletingSchedule = ref(false);
const pendingDeleteSchedule = ref<AccessSchedule | null>(null);
const showDeleteScheduleModal = computed({
  get: () => pendingDeleteSchedule.value !== null,
  set: (val: boolean) => { if (!val) pendingDeleteSchedule.value = null; },
});

// S-pages-002 — supersede stamp; the idiom is documented at profilesGen.
let schedulesGen = 0;

async function loadSchedules(): Promise<void> {
  if (!selectedProfileId.value) return;
  const gen = ++schedulesGen;
  loadingSchedules.value = true;
  schedulesError.value = null;
  try {
    const rows = await api.profileSchedules(selectedProfileId.value);
    if (gen !== schedulesGen) return; // superseded — the newer load owns the list
    schedules.value = rows;
    selectedScheduleIndex.value = Math.min(selectedScheduleIndex.value, schedules.value.length - 1);
  } catch (e) {
    if (gen !== schedulesGen) return; // a stale failure must not blank a newer pane
    schedulesError.value = wireErrorLine(e, t('parental.loadErrorSchedules'), config?.locale);
  } finally {
    if (gen === schedulesGen) loadingSchedules.value = false;
  }
}

function openScheduleCreate(): void {
  editingSchedule.value = null;
  scheduleForm.value = {
    name: '',
    startTime: '08:00',
    endTime: '22:00',
    daysOfWeek: ['mon', 'tue', 'wed', 'thu', 'fri'],
    isActive: true,
  };
  formError.value = null;
  showScheduleForm.value = true;
}

function openScheduleEdit(schedule: AccessSchedule): void {
  editingSchedule.value = schedule;
  scheduleForm.value = {
    name: schedule.name,
    startTime: schedule.start_time.substring(0, 5), // HH:MM from HH:MM:SS
    endTime: schedule.end_time.substring(0, 5),
    daysOfWeek: [...schedule.days_of_week],
    isActive: schedule.is_active,
  };
  formError.value = null;
  showScheduleForm.value = true;
}

/**
 * A schedule time as the FORM holds it: strict 24-hour `HH:MM` (S-pages-017).
 *
 * The old pattern was `^\d{1,2}:\d{2}(:\d{2})?$` — shape, not validation. It
 * admitted `25:70` (no range check on either field: 25 o'clock, 70 minutes)
 * and an `HH:MM:SS` tail, and the submit then padded whatever passed with a
 * second `:00`, so a user typing `08:00:00` shipped `08:00:00:00` to the
 * wire. The ranges are the rule here, and seconds have no route in: the
 * `HH:MM:SS` wire shape is produced by {@link toWireTime}, never by the user.
 */
const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Form `HH:MM` → wire `HH:MM:SS` — the single normalize both submit arms use.
 *
 * ⚠ The `:00` pad is appended ONLY after the length-5 guard (S-pages-017).
 * The old code was a bare `startTime + ':00'` at every call site, so a value
 * that already carried seconds shipped as `08:00:00:00` — a string no TIME
 * parser reads as 8 AM. The strict validator above means a length-8 value
 * cannot reach this through the form, but the guard stays: it is what makes
 * the double-append STRUCTURALLY dead rather than merely unreachable on
 * today's happy path, and it is pinned as such (the normalize is the wire
 * format's single point of truth, not the validator's accident).
 */
function toWireTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}

function validateScheduleForm(): string | null {
  // S-pages-025 (ui-pages-032): the validation sentences were the last raw
  // English on this page — the same M13 option-A posture as the toasts: every
  // member-facing sentence resolves through the `parental` catalog group.
  if (!scheduleForm.value.name.trim()) return t('parental.nameRequired');
  if (scheduleForm.value.name.length > 100) return t('parental.nameTooLong');
  if (!HHMM_RE.test(scheduleForm.value.startTime)) {
    return t('parental.startTimeInvalid');
  }
  if (!HHMM_RE.test(scheduleForm.value.endTime)) {
    return t('parental.endTimeInvalid');
  }
  if (scheduleForm.value.daysOfWeek.length === 0) return t('parental.daysRequired');
  return null;
}

/**
 * Persist the schedule form — CREATE for a new schedule, a single in-place
 * UPDATE for an existing one.
 *
 * ⚠ An edit must NEVER be a delete followed by a create (S202). It was exactly
 * that until this change, justified by an inline "no individual update endpoint"
 * that was simply untrue — `PUT .../schedules/{scheduleId}` has been served all
 * along (see {@link AdminUsersApi.updateProfileSchedule} for the route and the
 * handler). The two calls were not atomic and nothing compensated, so a create
 * that failed after the delete committed — a network blip, a validation refusal,
 * a 500 — left the profile with NO time restriction at all, while the only
 * signal was an inline message in a modal the admin can close.
 *
 * That failure direction is what makes it a defect rather than a rough edge: on
 * an access-control surface the safe direction is to leave the OLD restriction
 * standing. A failed edit here now writes nothing and destroys nothing, because
 * the single request either applies in full server-side or does not apply at all
 * — there is no half-state for the client to unwind.
 *
 * The reason `editingSchedule` is read for the id rather than the selected row:
 * it is the row the form was OPENED from, so it cannot drift if the list is
 * re-sorted or the selection moves while the modal is up.
 */
async function submitScheduleForm(): Promise<void> {
  if (!selectedProfileId.value) return;
  if (savingSchedule.value) return;
  const error = validateScheduleForm();
  if (error) {
    formError.value = error;
    return;
  }
  savingSchedule.value = true;
  try {
    if (editingSchedule.value) {
      await api.updateProfileSchedule(
        selectedProfileId.value,
        editingSchedule.value.id,
        scheduleForm.value.name.trim(),
        toWireTime(scheduleForm.value.startTime),
        toWireTime(scheduleForm.value.endTime),
        scheduleForm.value.daysOfWeek,
        scheduleForm.value.isActive,
      );
    } else {
      await api.createProfileSchedule(
        selectedProfileId.value,
        scheduleForm.value.name.trim(),
        toWireTime(scheduleForm.value.startTime),
        toWireTime(scheduleForm.value.endTime),
        scheduleForm.value.daysOfWeek,
        scheduleForm.value.isActive,
      );
    }
    toasts.success(editingSchedule.value ? t('parental.scheduleUpdated') : t('parental.scheduleCreated'));
    showScheduleForm.value = false;
    await loadSchedules();
  } catch (e) {
    formError.value = wireErrorLine(e, t('parental.scheduleSaveError'), config?.locale);
  } finally {
    savingSchedule.value = false;
  }
}

async function confirmDeleteSchedule(schedule: AccessSchedule): Promise<void> {
  if (!selectedProfileId.value) return;
  if (deletingSchedule.value) return;
  deletingSchedule.value = true;
  try {
    await api.deleteProfileSchedule(selectedProfileId.value, schedule.id);
    toasts.success(t('parental.scheduleDeleted'));
    pendingDeleteSchedule.value = null;
    await loadSchedules();
  } catch (e) {
    toasts.error(wireErrorLine(e, t('parental.scheduleDeleteError'), config?.locale));
    pendingDeleteSchedule.value = null;
  } finally {
    deletingSchedule.value = false;
  }
}

function toggleScheduleDay(day: string): void {
  const idx = scheduleForm.value.daysOfWeek.indexOf(day);
  if (idx === -1) {
    scheduleForm.value.daysOfWeek.push(day);
  } else {
    scheduleForm.value.daysOfWeek.splice(idx, 1);
  }
}

/**
 * Localized short weekday names (S-pages-025, ui-pages-041).
 *
 * The old map hardcoded `'Mon' … 'Sun'` — English weekday names on a
 * seven-locale product. The cure is the Intl weekday formatter itself.
 * ⚠ The seat names `Intl.DisplayNames`, and that API CANNOT do this job: its
 * spec types are locale/region/script/currency/calendar/dateTimeField — none
 * of which renders a weekday name. `Intl.DateTimeFormat(locale, { weekday:
 * 'short' })` is the API that actually localizes day names, so it carries the
 * seat's INTENT (locale-derived labels, no English map). The fixed UTC anchor
 * (2026-01-04 is a Sunday) feeds the formatter one real Date per code, and
 * `timeZone: 'UTC'` is what pins the anchor — without it a host east of
 * Greenwich shifts the day. `pt_BR` → `pt-BR`: the config tag carries an
 * underscore, which Intl.RangeError rejects (the captions.ts:136 /
 * PhotoAlbumsPage.vue:49 normalization idiom).
 *
 * The English short forms are byte-identical to the map they replace, so the
 * translation anchors in the sweep test hold, and an unknown code still
 * passes through (`?? d`) rather than vanishing — the S203 posture of this
 * page: never silently drop what is on screen.
 */
const WEEKDAY_CODES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
/** 2026-01-04 — a Sunday, the anchor for the code order above. */
const WEEKDAY_ANCHOR_MS = Date.UTC(2026, 0, 4);

const dayLabels = computed<Record<string, string>>(() => {
  const locale = (config?.locale ?? 'en').replace(/_/g, '-');
  const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const labels: Record<string, string> = {};
  WEEKDAY_CODES.forEach((code, i) => {
    labels[code] = fmt.format(new Date(WEEKDAY_ANCHOR_MS + i * 86_400_000));
  });
  return labels;
});

function formatDays(days: string[]): string {
  return days.map((d) => dayLabels.value[d] ?? d).join(', ');
}

// ── Tags ───────────────────────────────────────────────────────────────────────
const TAG_TYPE_OPTIONS = [
  { value: 'blocked', label: t('parental.tagBlocked') },
  { value: 'allowed', label: t('parental.tagAllowed') },
];

const tags = ref<ProfileTag[]>([]);
const loadingTags = ref(false);
const tagsError = ref<string | null>(null);
const selectedTagIndex = ref(0);
const showTagForm = ref(false);
const tagForm = ref({ tag: '', tagType: 'blocked' as 'blocked' | 'allowed' });
const tagFormError = ref<string | null>(null);
const savingTag = ref(false);
const deletingTag = ref(false);
const pendingDeleteTag = ref<ProfileTag | null>(null);
const showDeleteTagModal = computed({
  get: () => pendingDeleteTag.value !== null,
  set: (val: boolean) => { if (!val) pendingDeleteTag.value = null; },
});

// S-pages-002 — supersede stamp; the idiom is documented at profilesGen.
let tagsGen = 0;

async function loadTags(): Promise<void> {
  if (!selectedProfileId.value) return;
  const gen = ++tagsGen;
  loadingTags.value = true;
  tagsError.value = null;
  try {
    const rows = await api.profileTags(selectedProfileId.value);
    if (gen !== tagsGen) return; // superseded — the newer load owns the list
    tags.value = rows;
    selectedTagIndex.value = Math.min(selectedTagIndex.value, tags.value.length - 1);
  } catch (e) {
    if (gen !== tagsGen) return; // a stale failure must not blank a newer pane
    tagsError.value = wireErrorLine(e, t('parental.loadErrorTags'), config?.locale);
  } finally {
    if (gen === tagsGen) loadingTags.value = false;
  }
}

function openTagCreate(): void {
  tagForm.value = { tag: '', tagType: 'blocked' };
  tagFormError.value = null;
  showTagForm.value = true;
}

async function submitTagForm(): Promise<void> {
  if (!selectedProfileId.value) return;
  if (savingTag.value) return;
  const tag = tagForm.value.tag.trim();
  if (!tag) {
    tagFormError.value = t('parental.tagNameRequired');
    return;
  }
  if (tag.length > 100) {
    tagFormError.value = t('parental.tagTooLong');
    return;
  }
  savingTag.value = true;
  try {
    await api.addProfileTag(selectedProfileId.value, tag, tagForm.value.tagType);
    toasts.success(t('parental.tagAdded'));
    showTagForm.value = false;
    await loadTags();
  } catch (e) {
    tagFormError.value = wireErrorLine(e, t('parental.tagAddError'), config?.locale);
  } finally {
    savingTag.value = false;
  }
}

async function confirmDeleteTag(tag: ProfileTag): Promise<void> {
  if (!selectedProfileId.value) return;
  if (deletingTag.value) return;
  deletingTag.value = true;
  try {
    await api.deleteProfileTag(selectedProfileId.value, tag.id);
    toasts.success(t('parental.tagRemoved'));
    pendingDeleteTag.value = null;
    await loadTags();
  } catch (e) {
    toasts.error(wireErrorLine(e, t('parental.tagRemoveError'), config?.locale));
    pendingDeleteTag.value = null;
  } finally {
    deletingTag.value = false;
  }
}

// ── Stream limits ──────────────────────────────────────────────────────────────
const streamLimits = ref<ProfileStreamLimit | null>(null);
const loadingStreamLimits = ref(false);
const streamLimitsError = ref<string | null>(null);
const showStreamLimitsForm = ref(false);
/**
 * Both fields are bound to `<Input type="number">`. For that type `Input.vue`
 * emits `Number(target.value)` when digits are typed — so whatever type these
 * are SEEDED with, they become NUMBERS the instant the user types — and emits
 * the empty STRING when the field is cleared (UI-m23: clearing means "no
 * value", never a phantom 0). They are seeded as a string
 * (`openStreamLimitsEdit` formats the bandwidth with `.toString()`) and as a
 * number, so `string | number` is the honest type for both.
 *
 * This declaration is the S201 defect made visible: the type was previously
 * written as if the seed were the only shape, which is why `.trim()` type-checked
 * and still threw at runtime.
 */
const streamLimitsForm = ref<{
  maxConcurrentStreams: string | number;
  maxTotalBandwidthKbps: string | number;
}>({ maxConcurrentStreams: 1, maxTotalBandwidthKbps: '' });
const streamLimitsFormError = ref<string | null>(null);
const savingStreamLimits = ref(false);

/**
 * Parse a `<Input type="number">` model to a whole number, tolerating the shapes
 * it legitimately arrives in: the string it was seeded with, the number
 * `Input.vue` emits once digits are typed, and the empty string it emits when
 * the field is cleared (UI-m23).
 *
 * Returns `null` for "no usable value" — blank, non-numeric, or below `min`.
 * Fractions are truncated, matching the `parseInt` this replaces.
 */
function parseNumericInput(value: string | number, min: number): number | null {
  const n = typeof value === 'number' ? value : parseInt(value.trim(), 10);
  if (!Number.isFinite(n) || n < min) return null;
  return Math.trunc(n);
}

// S-pages-002 — supersede stamp; the idiom is documented at profilesGen.
let streamLimitsGen = 0;

async function loadStreamLimits(): Promise<void> {
  if (!selectedProfileId.value) return;
  const gen = ++streamLimitsGen;
  loadingStreamLimits.value = true;
  streamLimitsError.value = null;
  try {
    const res = await api.profileStreamLimits(selectedProfileId.value);
    if (gen !== streamLimitsGen) return; // superseded — the newer load owns the card
    streamLimits.value = res;
  } catch (e) {
    if (gen !== streamLimitsGen) return; // a stale failure must not blank a newer pane
    streamLimitsError.value = wireErrorLine(e, t('parental.loadErrorStreamLimits'), config?.locale);
  } finally {
    if (gen === streamLimitsGen) loadingStreamLimits.value = false;
  }
}

function openStreamLimitsEdit(): void {
  streamLimitsForm.value = {
    maxConcurrentStreams: streamLimits.value?.max_concurrent_streams ?? 1,
    maxTotalBandwidthKbps: streamLimits.value?.max_total_bandwidth_kbps?.toString() ?? '',
  };
  streamLimitsFormError.value = null;
  showStreamLimitsForm.value = true;
}

/**
 * Persist the stream limits.
 *
 * ⚠ The parse and the validation both live INSIDE the `try` on purpose (S201).
 * They used to sit above it, so when the bandwidth parse threw — which it did on
 * every edit, see {@link parseNumericInput} — the TypeError escaped the handler
 * entirely: no PUT, no `streamLimitsFormError`, no toast, nothing on screen at
 * all. A silent no-op on an access-control form is worse than a visible failure,
 * so anything that can throw here must be inside the guarded region and surface
 * through the same `catch` the network errors use.
 */
async function submitStreamLimitsForm(): Promise<void> {
  if (!selectedProfileId.value) return;
  if (savingStreamLimits.value) return;
  savingStreamLimits.value = true;
  try {
    const maxStreams = parseNumericInput(streamLimitsForm.value.maxConcurrentStreams, 1);
    if (maxStreams === null) {
      streamLimitsFormError.value = t('parental.maxStreamsMin');
      return;
    }
    // A blank / sub-1 bandwidth is "no cap", not an error — the field is optional.
    const maxBandwidth = parseNumericInput(streamLimitsForm.value.maxTotalBandwidthKbps, 1);
    await api.updateProfileStreamLimits(selectedProfileId.value, maxStreams, maxBandwidth);
    toasts.success(t('parental.streamLimitsUpdated'));
    showStreamLimitsForm.value = false;
    await loadStreamLimits();
  } catch (e) {
    streamLimitsFormError.value = wireErrorLine(e, t('parental.streamLimitsSaveError'), config?.locale);
  } finally {
    savingStreamLimits.value = false;
  }
}

// ── Tab loading ────────────────────────────────────────────────────────────────
async function loadSectionData(tab: TabValue): Promise<void> {
  switch (tab) {
    case 'schedules':
      await loadSchedules();
      break;
    case 'tags':
      await loadTags();
      break;
    case 'streamLimits':
      await loadStreamLimits();
      break;
  }
}

function handleTabChange(tab: string): void {
  // phlix-ui-pages-034 — Tabs' emit contract types this payload
  // `string` (Tabs.vue:50), so the boundary parses it: a value outside
  // TabValue is refused before anything is touched, not widened.
  // phlix-ui-pages-037 (ui-pages-050) — the parse is `isTab` above, so the
  // narrowed value needs no assertion on its way into the ref or the loader.
  if (!isTab(tab)) return;
  activeTab.value = tab;
  void loadSectionData(tab);
}

// ── Delete confirmations ───────────────────────────────────────────────────────
function askDeleteSchedule(schedule: AccessSchedule): void {
  pendingDeleteSchedule.value = schedule;
}

function askDeleteTag(tag: ProfileTag): void {
  pendingDeleteTag.value = tag;
}
</script>

<template>
  <div class="parental-page">
    <header class="parental-page__head">
      <div>
        <p class="parental-page__eyebrow">{{ t('parental.eyebrow') }}</p>
        <h1 class="parental-page__title">{{ t('parental.title') }}</h1>
      </div>
      <div v-if="selectedProfile" class="parental-page__profile-badge">
        <Icon name="user" size="sm" />
        {{ selectedProfile.name }}
        <Badge tone="neutral">{{ ratingDisplayLabel(selectedProfile) }}</Badge>
      </div>
      <!--
        The identity could not be established (S203). Never render nothing here:
        an absent badge is indistinguishable from a page that simply has no badge,
        and the admin would go on editing without knowing whose limits these are.
      -->
      <div
        v-else-if="selectedProfileId && !loadingProfiles"
        class="parental-page__profile-badge parental-page__profile-badge--unknown"
        role="status"
      >
        <Icon name="alert" size="sm" />
        {{ t('parental.unidentifiedProfile', { id: selectedProfileId }) }}
        <Badge tone="error">{{ profilesError ?? t('common.notFound') }}</Badge>
      </div>
    </header>

    <div v-if="!selectedProfileId" class="parental-page__no-profile">
      <EmptyState
        icon="user"
        :title="t('parental.noProfileSelected')"
        :description="t('parental.noProfileSelectedHint')"
      />
    </div>

    <template v-else>
      <Tabs v-model="activeTab" :tabs="TABS" :label="t('parental.sectionsAriaLabel')" @update:model-value="handleTabChange">
        <!-- SCHEDULES TAB -->
        <template #schedules>
          <div class="parental-section">
            <div class="parental-section__toolbar">
              <!-- S-pages-025 (ui-pages-041): the c/E/x/r/u kbd hints advertised
                   shortcuts this page has never handled — the hint promised a
                   keymap that does not exist, so the whole <p> came out. The
                   removal is the smallest honest fix; implementing four global
                   handlers is a separate feature decision, not a copy sweep. -->
              <Button variant="solid" size="sm" left-icon="plus" @click="openScheduleCreate">
                {{ t('parental.createSchedule') }}
              </Button>
            </div>

            <div v-if="loadingSchedules" class="parental-section__loading">
              <Skeleton variant="text" :lines="6" />
            </div>

            <EmptyState
              v-else-if="schedulesError"
              icon="alert"
              :title="t('parental.loadErrorSchedulesTitle')"
              :description="schedulesError"
              role="alert">
              <template #actions>
                <Button variant="ghost" size="sm" left-icon="rewind" @click="loadSchedules">{{ t('parental.retry') }}</Button>
              </template>
            </EmptyState>

            <EmptyState
              v-else-if="schedules.length === 0"
              icon="calendar"
              :title="t('parental.noSchedules')"
              :description="t('parental.noSchedulesHint')"
            />

            <div v-else class="parental-section__list">
              <!-- S-ui-pages-20 (phlix-ui-pages-031): the selectable cell is a
                   real `<button type="button">` carrying the selection state as
                   aria-current (single-selection set — the PhotoSlideshowPage
                   thumbnail-rail idiom); the Edit/Delete actions are its
                   SIBLINGS, never its children, because nesting interactive
                   controls inside a button is invalid HTML. The explicit
                   `@keydown.enter/.space.prevent` arms re-bind the same
                   assignment for jsdom (which synthesizes no activation
                   behavior for keydown); `.prevent` suppresses native
                   activation so a real browser selects exactly once
                   (S-ui-pages-19 law). -->
              <div
                v-for="(schedule, idx) in schedules"
                :key="schedule.id"
                class="parental-section__item"
                :class="{ 'is-selected': idx === selectedScheduleIndex }"
              >
                <button
                  type="button"
                  class="parental-section__item-select"
                  :aria-current="idx === selectedScheduleIndex ? 'true' : undefined"
                  @click="selectedScheduleIndex = idx"
                  @keydown.enter.prevent="selectedScheduleIndex = idx"
                  @keydown.space.prevent="selectedScheduleIndex = idx"
                >
                  <span class="parental-section__item-main">
                    <span class="parental-section__item-name">{{ schedule.name }}</span>
                    <span class="parental-section__item-meta">
                      {{ schedule.start_time.substring(0, 5) }} – {{ schedule.end_time.substring(0, 5) }}
                      &nbsp;·&nbsp;
                      {{ formatDays(schedule.days_of_week) }}
                    </span>
                  </span>
                </button>
                <div class="parental-section__item-actions">
                  <Badge :tone="schedule.is_active ? 'success' : 'neutral'">
                    {{ schedule.is_active ? t('parental.active') : t('parental.inactive') }}
                  </Badge>
                  <Button variant="ghost" size="sm" @click="openScheduleEdit(schedule)">{{ t('common.edit') }}</Button>
                  <Button variant="ghost" size="sm" @click="askDeleteSchedule(schedule)">{{ t('common.delete') }}</Button>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- TAGS TAB -->
        <template #tags>
          <div class="parental-section">
            <div class="parental-section__toolbar">
              <!-- S-pages-025 (ui-pages-041): fictional c/x/r hints removed — see
                   the schedules toolbar above. -->
              <Button variant="solid" size="sm" left-icon="plus" @click="openTagCreate">
                {{ t('parental.addTag') }}
              </Button>
            </div>

            <div v-if="loadingTags" class="parental-section__loading">
              <Skeleton variant="text" :lines="4" />
            </div>

            <EmptyState
              v-else-if="tagsError"
              icon="alert"
              :title="t('parental.loadErrorTagsTitle')"
              :description="tagsError"
              role="alert">
              <template #actions>
                <Button variant="ghost" size="sm" left-icon="rewind" @click="loadTags">{{ t('parental.retry') }}</Button>
              </template>
            </EmptyState>

            <EmptyState
              v-else-if="tags.length === 0"
              icon="bookmark"
              :title="t('parental.noTags')"
              :description="t('parental.noTagsHint')"
            />

            <div v-else class="parental-section__list">
              <!-- S-ui-pages-20 (phlix-ui-pages-031): same keyboard-selectable
                   shape as the schedules list above — real button cell with
                   aria-current, Remove action as sibling. -->
              <div
                v-for="(tag, idx) in tags"
                :key="tag.id"
                class="parental-section__item"
                :class="{ 'is-selected': idx === selectedTagIndex }"
              >
                <button
                  type="button"
                  class="parental-section__item-select"
                  :aria-current="idx === selectedTagIndex ? 'true' : undefined"
                  @click="selectedTagIndex = idx"
                  @keydown.enter.prevent="selectedTagIndex = idx"
                  @keydown.space.prevent="selectedTagIndex = idx"
                >
                  <span class="parental-section__item-main">
                    <span class="parental-section__item-name">{{ tag.tag }}</span>
                  </span>
                </button>
                <div class="parental-section__item-actions">
                  <Badge :tone="tag.tag_type === 'blocked' ? 'error' : 'success'">
                    {{ tag.tag_type === 'blocked' ? t('parental.tagBlocked') : t('parental.tagAllowed') }}
                  </Badge>
                  <Button variant="ghost" size="sm" @click="askDeleteTag(tag)">{{ t('common.remove') }}</Button>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- STREAM LIMITS TAB -->
        <template #streamLimits>
          <div class="parental-section">
            <div class="parental-section__toolbar">
              <!-- S-pages-025 (ui-pages-041): fictional u/r hints removed — see
                   the schedules toolbar above. -->
              <Button variant="solid" size="sm" left-icon="settings" @click="openStreamLimitsEdit">
                {{ t('parental.updateLimits') }}
              </Button>
            </div>

            <div v-if="loadingStreamLimits" class="parental-section__loading">
              <Skeleton variant="text" :lines="4" />
            </div>

            <EmptyState
              v-else-if="streamLimitsError"
              icon="alert"
              :title="t('parental.loadErrorStreamLimitsTitle')"
              :description="streamLimitsError"
              role="alert">
              <template #actions>
                <Button variant="ghost" size="sm" left-icon="rewind" @click="loadStreamLimits">{{ t('parental.retry') }}</Button>
              </template>
            </EmptyState>

            <Card v-else class="parental-section__limits-card">
              <div class="parental-section__limits-row">
                <span class="parental-section__limits-label">{{ t('parental.maxConcurrentStreams') }}</span>
                <span class="parental-section__limits-value">
                  {{ streamLimits?.max_concurrent_streams ?? t('common.notSet') }}
                </span>
              </div>
              <div class="parental-section__limits-row">
                <span class="parental-section__limits-label">{{ t('parental.maxBandwidth') }}</span>
                <span class="parental-section__limits-value">
                  {{ streamLimits?.max_total_bandwidth_kbps ?? t('common.notSet') }}
                </span>
              </div>
            </Card>
          </div>
        </template>
      </Tabs>
    </template>

    <!-- Schedule form modal -->
    <Modal v-model="showScheduleForm" :title="editingSchedule ? t('parental.editSchedule') : t('parental.createSchedule')" size="sm">
      <form class="parental-form" @submit.prevent="submitScheduleForm">
        <p v-if="formError" class="parental-form__error" role="alert">{{ formError }}</p>

        <Input
          v-model="scheduleForm.name"
          :label="t('parental.scheduleName')"
          :placeholder="t('parental.scheduleNamePlaceholder')"
        />

        <div class="parental-form__row">
          <Input
            v-model="scheduleForm.startTime"
            :label="t('parental.startTime')"
            placeholder="08:00"
          />
          <Input
            v-model="scheduleForm.endTime"
            :label="t('parental.endTime')"
            placeholder="22:00"
          />
        </div>

        <div class="parental-form__days">
          <label class="parental-form__label">{{ t('parental.days') }}</label>
          <div class="parental-form__day-buttons">
            <Button
              v-for="day in VALID_DAYS"
              :key="day"
              size="sm"
              :variant="scheduleForm.daysOfWeek.includes(day) ? 'solid' : 'ghost'"
              @click="toggleScheduleDay(day)"
            >
              {{ dayLabels[day] ?? day }}
            </Button>
          </div>
        </div>

        <Switch v-model="scheduleForm.isActive" :label="t('parental.active')" />

        <div class="parental-form__actions">
          <Button variant="ghost" type="button" @click="showScheduleForm = false">{{ t('common.cancel') }}</Button>
          <Button variant="solid" type="submit" :loading="savingSchedule">{{ editingSchedule ? t('common.update') : t('common.create') }}</Button>
        </div>
      </form>
    </Modal>

    <!-- Tag form modal -->
    <Modal v-model="showTagForm" :title="t('parental.addTag')" size="sm">
      <form class="parental-form" @submit.prevent="submitTagForm">
        <p v-if="tagFormError" class="parental-form__error" role="alert">{{ tagFormError }}</p>

        <Input
          v-model="tagForm.tag"
          :label="t('parental.tagName')"
          :placeholder="t('parental.tagNamePlaceholder')"
        />

        <Select
          v-model="tagForm.tagType"
          :label="t('parental.tagType')"
          :options="TAG_TYPE_OPTIONS"
        />

        <div class="parental-form__actions">
          <Button variant="ghost" type="button" @click="showTagForm = false">{{ t('common.cancel') }}</Button>
          <Button variant="solid" type="submit" :loading="savingTag">{{ t('parental.addTag') }}</Button>
        </div>
      </form>
    </Modal>

    <!-- Stream limits form modal -->
    <Modal v-model="showStreamLimitsForm" :title="t('parental.updateStreamLimits')" size="sm">
      <form class="parental-form" @submit.prevent="submitStreamLimitsForm">
        <p v-if="streamLimitsFormError" class="parental-form__error" role="alert">{{ streamLimitsFormError }}</p>

        <Input
          v-model.number="streamLimitsForm.maxConcurrentStreams"
          :label="t('parental.maxConcurrentStreams')"
          type="number"
          min="1"
        />

        <Input
          v-model="streamLimitsForm.maxTotalBandwidthKbps"
          :label="t('parental.maxBandwidth')"
          type="number"
          min="0"
          :placeholder="t('parental.maxBandwidthPlaceholder')"
        />

        <div class="parental-form__actions">
          <Button variant="ghost" type="button" @click="showStreamLimitsForm = false">{{ t('common.cancel') }}</Button>
          <Button variant="solid" type="submit" :loading="savingStreamLimits">{{ t('common.update') }}</Button>
        </div>
      </form>
    </Modal>

    <!-- Delete schedule confirmation -->
    <Modal v-model="showDeleteScheduleModal" :title="t('parental.deleteSchedule')" size="sm">
      <p v-if="pendingDeleteSchedule">
        {{ t('parental.deleteScheduleConfirm', { name: pendingDeleteSchedule.name }) }}
      </p>
      <div class="parental-form__actions">
        <Button variant="ghost" @click="pendingDeleteSchedule = null">{{ t('common.cancel') }}</Button>
        <Button variant="danger" :loading="deletingSchedule" @click="pendingDeleteSchedule && confirmDeleteSchedule(pendingDeleteSchedule)">
          {{ t('common.delete') }}
        </Button>
      </div>
    </Modal>

    <!-- Delete tag confirmation -->
    <Modal v-model="showDeleteTagModal" :title="t('parental.removeTag')" size="sm">
      <p v-if="pendingDeleteTag">
        {{ t('parental.removeTagConfirm', { tag: pendingDeleteTag.tag }) }}
      </p>
      <div class="parental-form__actions">
        <Button variant="ghost" @click="pendingDeleteTag = null">{{ t('common.cancel') }}</Button>
        <Button variant="danger" :loading="deletingTag" @click="pendingDeleteTag && confirmDeleteTag(pendingDeleteTag)">
          {{ t('common.remove') }}
        </Button>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.parental-page {
  max-width: 720px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-16);
}

.parental-page__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.parental-page__eyebrow {
  font-size: var(--text-2xs);
  font-weight: var(--fw-semibold, 600);
  letter-spacing: var(--tracking-caps);
  text-transform: uppercase;
  color: var(--text-subtle);
  margin: 0 0 var(--space-1);
}

.parental-page__title {
  font-family: var(--font-display);
  font-weight: var(--fw-semibold, 600);
  font-size: var(--text-2xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
  margin: 0;
}

.parental-page__profile-badge {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--surface-2);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--fw-medium);
  color: var(--text);
}

.parental-page__profile-badge--unknown {
  background: var(--color-error-bg);
  color: var(--color-error);
}

.parental-page__no-profile {
  padding: var(--space-12) 0;
}

/* Section */
.parental-section__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.parental-section__loading {
  padding: var(--space-4) 0;
}

.parental-section__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.parental-section__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  transition: background var(--dur-fast) var(--ease-out);
}

.parental-section__item:hover {
  background: var(--surface-2);
}

/* S-ui-pages-20 (phlix-ui-pages-031): the selectable cell is a native button —
   reset the UA box (padding/margin/font/alignment/background/border) so the row
   reads exactly as it did as a click-div (the S-ui-pages-19 album-card rule),
   and give the keyboard ring the AppearanceSettings selection-button treatment. */
.parental-section__item-select {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  padding: 0;
  margin: 0;
  font: inherit;
  color: inherit;
  text-align: left;
  background: none;
  border: 0;
  cursor: pointer;
}

.parental-section__item-select:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}

.parental-section__item.is-selected {
  border-color: var(--accent);
  background: var(--surface-2);
}

.parental-section__item-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.parental-section__item-name {
  font-weight: var(--fw-medium);
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.parental-section__item-meta {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.parental-section__item-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}

/* Limits card */
.parental-section__limits-card {
  padding: var(--space-4);
}

.parental-section__limits-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2) 0;
}

.parental-section__limits-row + .parental-section__limits-row {
  border-top: 1px solid var(--border-subtle);
}

.parental-section__limits-label {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.parental-section__limits-value {
  font-weight: var(--fw-semibold);
  color: var(--text);
}

/* Forms */
.parental-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.parental-form__error {
  color: var(--color-error);
  font-size: var(--text-sm);
  margin: 0;
  padding: var(--space-2) var(--space-3);
  background: var(--color-error-bg);
  border-radius: var(--radius-md);
}

.parental-form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.parental-form__days {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.parental-form__label {
  font-size: var(--text-xs);
  font-weight: var(--fw-medium, 500);
  color: var(--color-text-secondary);
}

.parental-form__day-buttons {
  display: flex;
  gap: var(--space-1);
}

.parental-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-2);
}
</style>
