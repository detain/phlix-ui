<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 -->

<script setup lang="ts">
/**
 * Admin SettingsPage (RA.16) — schema-driven settings administration.
 *
 * ALL rendering is driven by the server's `meta` block received from
 * `GET /api/v1/admin/settings`. The server provides: group (tab), label,
 * helpText, helpLinks, tier (standard|advanced), restart flag, numeric
 * min/max, enum options/labels/optionHelp, and secret flag — replacing all
 * formerly hardcoded maps. There is no per-key special case in this file: a new
 * schema key auto-renders with the correct control, tab, label, help and tier.
 *
 * Control selection is driven by the server `types` map (`bool` | `int` |
 * `float` | `json` | `string`) plus `meta.enum` / `meta.secret`; `json` (the
 * server's projection of schema `array`/`object`) renders a JSON textarea whose
 * contents are parsed before the PUT, and an unparseable value blocks the save.
 *
 * Degradation: when a server is too old to emit `meta`, the page falls back to
 * rendering every key in `types` under a single "Other" tab with derived labels,
 * and shows a notice explaining that help/tiers are unavailable.
 *
 * Per-key dirty state, type coercion, per-field validation errors (client-side
 * for numeric fields, server-side otherwise), and partial PUT are preserved from
 * the original implementation. Pending edits survive tab switches visibly
 * (per-tab dirty badges + an at-Save key list), and leaving with unsaved
 * changes is guarded on both in-app navigation and tab close/reload (R13-02).
 *
 * Save rejections are surfaced, never swallowed (M-UI-13). The server answers a
 * rejected PUT with a machine envelope — most importantly the auth lock-out
 * guards (422 `reason: all_methods_disabled | admin_lockout`) whose English
 * sentences are wire-debug text, not UI copy. Known reasons map to localized,
 * actionable catalog messages (also echoed inline on the touched fields);
 * 400/403/409/422 fall back to a generic localized rejection message with the
 * server's detail appended only after control-character stripping and
 * truncation. Nothing is applied to the form unless the PUT resolves, so a
 * rejected save always leaves the draft honestly dirty — never "saved".
 */
import { ref, computed, reactive, onMounted, onBeforeUnmount, inject, type ComputedRef } from 'vue';
import { onBeforeRouteLeave, matchedRouteKey } from 'vue-router';
import { ApiClient, ApiError } from '../../api/client';
import {
  AdminSettingsApi,
  type SecretStatus,
  type SettingMeta,
} from '../../api/admin/settings';
import { useToastStore } from '../../stores/useToastStore';
import { useSettingsPrefsStore } from '../../stores/useSettingsPrefs';
import { wireErrorCode, wireErrorLine } from '../../utils/wireErrors';
import { errorCodeMessage } from '../../i18n/errors';
import type { PhlixAppConfig } from '../../app/types';
import Badge from '../../components/ui/Badge.vue';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import Button from '../../components/ui/Button.vue';
import Select from '../../components/ui/Select.vue';
import Switch from '../../components/ui/Switch.vue';
import Tabs, { type TabItem } from '../../components/ui/Tabs.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import HelpText from '../../components/ui/HelpText.vue';
import type { SelectOptionInput } from '../../components/ui/listbox';
import { pluralCount, pluralize } from '../../utils/plural';
import { useMessages } from '../../composables/useMessages';
import type { MessageKey } from '../../i18n/messages';

const props = withDefaults(
  defineProps<{
    /** Inject a pre-built API client for tests; otherwise one is built from `apiBase`. */
    client?: ApiClient;
    /** Delay between "is the server back?" polls after a restart (ms). */
    restartPollIntervalMs?: number;
    /** Total budget to wait for the server to come back after a restart (ms). */
    restartPollTimeoutMs?: number;
  }>(),
  { client: undefined, restartPollIntervalMs: 1000, restartPollTimeoutMs: 60000 },
);

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const apiClient =
  props.client ?? new ApiClient({ baseUrl: apiBase.value });
const api = new AdminSettingsApi(apiClient);
const toasts = useToastStore();
const settingsPrefsStore = useSettingsPrefsStore();
const { t } = useMessages();
// Locale seam for the wire-error classifier (same idiom as FederationPage).
const config = inject<PhlixAppConfig | null>('phlixConfig', null);

/** Group assigned to every key when the server sent no `meta` at all. */
const FALLBACK_GROUP = 'other';

/** localStorage key prefix for the "a restart is pending" flag (per API base). */
const RESTART_PENDING_PREFIX = 'phlix-restart-pending';

// ── Settings data ─────────────────────────────────────────────────────────────
const settings = ref<Record<string, unknown>>({});
const overridden = ref<string[]>([]);
const types = ref<Record<string, string>>({});

/**
 * Per-secret `{ set, length }` from the server. The masked `settings` map cannot
 * distinguish a configured secret from an empty one — both arrive as
 * `SETTINGS_SECRET_MASK` — so this is the ONLY source for the
 * configured/not-configured cue. An older server omits it, leaving `{}`.
 */
const secretStatus = ref<Record<string, SecretStatus>>({});

// ── Schema-driven meta ─────────────────────────────────────────────────────────
/** Full metadata block from server — drives all labels, help, options, constraints. */
const serverMeta = ref<Record<string, SettingMeta>>({});

/** True when the server sent settings but no `meta` block (older server). */
const metaMissing = computed(
  () => Object.keys(serverMeta.value).length === 0 && Object.keys(types.value).length > 0,
);

/** Human-readable label derived from a dotted setting key. */
function humanizeKey(key: string): string {
  return (
    key
      .split('.')
      .pop()
      ?.replace(/[_-]+/g, ' ')
      .replace(/\b[a-z]/g, c => c.toUpperCase()) ?? key
  );
}

/** Human-readable label derived from a group key (`port-forward` → `Port Forward`). */
function humanizeGroup(group: string): string {
  return group.replace(/[_-]+/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
}

/**
 * Human-readable label derived from the WHOLE dotted key. Used only in the
 * no-`meta` fallback, where the trailing segment alone is often ambiguous
 * (a dozen keys end in `.enabled`).
 */
function humanizeFullKey(key: string): string {
  return key.replace(/[._-]+/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
}

/** A synthesised meta entry for a key the server described only in `types`. */
function fallbackMeta(key: string): SettingMeta {
  return {
    label: humanizeFullKey(key),
    helpText: '',
    helpLinks: [],
    tier: 'standard',
    group: FALLBACK_GROUP,
    enum: null,
    enumLabels: null,
    optionHelp: null,
    minimum: null,
    maximum: null,
    default: undefined,
    secret: false,
    restart: false,
  };
}

/**
 * The meta map the whole page renders from. Normally this is the server's
 * `meta` verbatim; when the server sent none, it is synthesised from `types` so
 * an older server still yields an editable page rather than a blank one.
 */
const effectiveMeta = computed<Record<string, SettingMeta>>(() => {
  if (!metaMissing.value) return serverMeta.value;
  const synth: Record<string, SettingMeta> = {};
  for (const key of Object.keys(types.value)) synth[key] = fallbackMeta(key);
  return synth;
});

/**
 * The tab bucket a meta entry belongs to (phlix-ui-admin-055).
 *
 * The get() boundary guarantees `group` is a string, but an entry may still
 * carry the '' the boundary writes for a null/absent server group (
 * AdminSettingsController::loadSchemaMeta() `?? null`). '' is not a renderable
 * tab key, so falsy groups land in FALLBACK_GROUP — the same bucket
 * `fallbackMeta()` and the dirty-count badges use, so a schema key missing its
 * group joins 'Other' instead of splitting off an unlabeled tab or (pre-cure,
 * behind the blind cast) throwing inside humanizeGroup(null).
 */
function groupOf(m: SettingMeta | undefined): string {
  return m?.group || FALLBACK_GROUP;
}

/** Build tab list from unique group buckets in meta, labelled for humans. */
const tabs = computed<TabItem[]>(() => {
  const groups = new Set(Object.values(effectiveMeta.value).map(m => groupOf(m)));
  return Array.from(groups)
    .sort()
    .map(g => ({
      value: g,
      label: groupLabel(g),
      // Purely-visual dim (S24): an all-advanced group has no editable field
      // while Advanced mode is off, so mute its tab. It stays fully clickable.
      muted: !settingsPrefsStore.advancedMode && isAllAdvancedGroup(g),
      // Unsaved-edit count (R13-02): a tab holding dirty fields shows a badge
      // so changes made on one tab stay visible after switching away.
      badge: dirtyCountByGroup.value[g] || undefined,
    }));
});

/**
 * Tab caption for a group. Prefers a server-supplied `groupLabel` (optional, so
 * the server can take over this responsibility later without a UI change) and
 * otherwise derives one from the group key.
 */
function groupLabel(group: string): string {
  for (const m of Object.values(effectiveMeta.value)) {
    if (groupOf(m) === group && typeof m.groupLabel === 'string' && m.groupLabel !== '') {
      return m.groupLabel;
    }
  }
  return humanizeGroup(group);
}

/** Currently active tab. */
const currentTab = ref<string>('');

// ── UI state ──────────────────────────────────────────────────────────────────
const loading = ref(true);
const error = ref<string | null>(null);
const submitting = ref(false);
const restarting = ref(false);
const fieldErrors = ref<Record<string, string>>({});
const showPassword = reactive<Record<string, boolean>>({});
/**
 * Secret keys the admin has explicitly armed for removal.
 *
 * Since secret inputs start blank and a blank field means "keep the stored
 * value", clearing the box cannot express "delete this". This map is the
 * explicit opt-in: an armed key sends `''` on the next save, which is what the
 * server reads as "clear it" (`AdminSettingsController::update()` only skips a
 * secret when it equals the mask sentinel).
 */
const secretRemoval = reactive<Record<string, boolean>>({});

// ── Form state ────────────────────────────────────────────────────────────────
const formValues = reactive<Record<string, string>>({});
const dirty = reactive<Record<string, boolean>>({});
/** Per-key JSON parse errors for `json`-typed fields (blocks the save). */
const jsonErrors = reactive<Record<string, string>>({});

/**
 * Whether anything is pending. A pending secret removal counts even though it
 * is not "dirty" — an armed field is blank, which IS its baseline — otherwise
 * arming a removal alone would leave Save disabled and the intent unsendable.
 */
const hasAnyChanges = computed(
  () => Object.values(dirty).some(Boolean) || Object.values(secretRemoval).some(Boolean),
);

/**
 * Keys a save would actually PUT right now: dirty keys plus armed secret
 * removals, minus fields disabled by Advanced mode (the save loop skips those,
 * so counting them would advertise changes that cannot land).
 */
const pendingKeys = computed<string[]>(() => {
  const keys = Object.keys(dirty).filter(k => dirty[k] && !isDisabled(k));
  for (const key of Object.keys(secretRemoval)) {
    if (secretRemoval[key] && !isDisabled(key) && !keys.includes(key)) keys.push(key);
  }
  return keys;
});

/** Labels of {@link pendingKeys}, for the at-Save summary (R13-02). */
const pendingLabels = computed(() => pendingKeys.value.map(getLabel));

/** Dirty-entry count per meta group, driving the tab badges (R13-02). */
const dirtyCountByGroup = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = {};
  for (const key of pendingKeys.value) {
    const group = groupOf(effectiveMeta.value[key]);
    counts[group] = (counts[group] ?? 0) + 1;
  }
  return counts;
});

/** Keys belonging to the current tab, in schema declaration order. */
const tabKeys = computed<string[]>(() =>
  Object.entries(effectiveMeta.value)
    .filter(([, m]) => groupOf(m) === currentTab.value)
    .map(([key]) => key),
);

/** Keys that require a server restart when changed. */
const restartKeys = computed<string[]>(() =>
  Object.entries(effectiveMeta.value)
    .filter(([, m]) => m.restart === true)
    .map(([key]) => key),
);

function requiresRestart(key: string): boolean {
  return effectiveMeta.value[key]?.restart === true;
}

// ── Pending-restart state (survives navigation + reload) ──────────────────────
/**
 * Keys that were SUCCESSFULLY SAVED and carry `restart: true`. Persisted so the
 * banner (and its Restart button) survives navigation and a page reload, and is
 * cleared only by a confirmed restart or an explicit dismissal.
 */
const restartPendingKeys = ref<string[]>([]);
const restartPending = computed(() => restartPendingKeys.value.length > 0);

const restartStorageKey = computed(() => `${RESTART_PENDING_PREFIX}:${apiBase.value || 'default'}`);

/** Labels of the pending keys, for the banner copy. */
const restartPendingLabels = computed(() => restartPendingKeys.value.map(k => getLabel(k)));

function loadRestartPending(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(restartStorageKey.value);
    if (!raw) return;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      restartPendingKeys.value = parsed.filter((v): v is string => typeof v === 'string');
    }
  } catch {
    /* corrupt entry — ignore */
  }
}

function persistRestartPending(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (restartPendingKeys.value.length === 0) {
      localStorage.removeItem(restartStorageKey.value);
    } else {
      localStorage.setItem(restartStorageKey.value, JSON.stringify(restartPendingKeys.value));
    }
  } catch {
    /* quota / private mode — ignore */
  }
}

function markRestartPending(keys: string[]): void {
  const merged = new Set([...restartPendingKeys.value, ...keys]);
  restartPendingKeys.value = Array.from(merged);
  persistRestartPending();
}

function clearRestartPending(): void {
  restartPendingKeys.value = [];
  persistRestartPending();
}

/**
 * Set once the page unmounts (phlix-ui-admin-040). The restart wait and the
 * toasts it feeds are page-scoped side effects: a restarted server belongs to
 * the deployment, not to the abandoned view, so an unmounted page must stop
 * polling and stay silent. The pending-restart banner is localStorage-backed,
 * so the next visit picks the wait up honestly.
 */
let disposed = false;

function isOverridden(key: string): boolean {
  return overridden.value.includes(key);
}

/** True when the server projects this key as JSON (schema `array` / `object`). */
function isJsonField(key: string): boolean {
  return fieldType(key) === 'json';
}

/** True when the schema flags this key `secret: true` (value is masked in transit). */
function isSecret(key: string): boolean {
  return effectiveMeta.value[key]?.secret === true;
}

/**
 * Whether a secret is configured on the server, or `null` when the server did
 * not report a status for it (too old to emit `secretStatus`) — which must read
 * as "unknown", never as "not configured".
 */
function secretState(key: string): SecretStatus | null {
  return secretStatus.value[key] ?? null;
}

function secretIsSet(key: string): boolean {
  return secretState(key)?.set === true;
}

/** Character count of a configured secret, or 0 when unset/unknown. */
function secretLength(key: string): number {
  const state = secretState(key);
  return state?.set === true ? state.length : 0;
}

/** `id` of the status line describing a secret field, for `aria-describedby`. */
function secretStatusId(key: string): string {
  return `secret-status-${key}`;
}

/**
 * Serialise a loaded value into its editable string form.
 *
 * Secret fields deliberately start EMPTY rather than pre-filled: the server only
 * ever sends `SETTINGS_SECRET_MASK` for them, and rendering that sentinel
 * in the input made a configured secret indistinguishable from an unset one
 * while giving the Show button nothing to reveal but `***`. An empty box plus
 * the adjacent Configured/Not set cue tells the truth instead. It also means an
 * untouched secret is never dirty (its baseline IS the empty string), so it is
 * excluded from the PUT entirely and the stored value survives — and if a server
 * ever regressed and sent a real secret, this still keeps it out of the DOM.
 */
function toFormString(key: string, val: unknown): string {
  if (isSecret(key)) return '';
  if (isJsonField(key) || (val !== null && typeof val === 'object')) {
    try {
      return JSON.stringify(val ?? null, null, 2);
    } catch {
      return '';
    }
  }
  return String(val ?? '');
}

function syncFormValues(source: Record<string, unknown>): void {
  for (const key of Object.keys(formValues)) delete formValues[key];
  for (const key of Object.keys(jsonErrors)) delete jsonErrors[key];
  for (const [key, val] of Object.entries(source)) {
    formValues[key] = toFormString(key, val);
  }
}

function clearDirty(): void {
  for (const key of Object.keys(dirty)) delete dirty[key];
  // Nothing is being edited any more, so no secret is in the clear: collapse
  // every reveal toggle rather than leave one armed for the next keystroke.
  for (const key of Object.keys(showPassword)) delete showPassword[key];
  // Pending removals are intent about the PREVIOUS state; once a save or reload
  // has landed they must not survive to fire against the new one.
  for (const key of Object.keys(secretRemoval)) delete secretRemoval[key];
}

/**
 * Apply a freshly fetched/saved payload to the page state.
 *
 * `secretStatus` is only present on the GET; the PUT response omits it, so it is
 * left untouched on a save and reconciled separately from what was persisted.
 *
 * `syncForm` (ui-admin-006) separates the two things this used to do together:
 * record the server's state, and re-write the form from it. A load or a save
 * owns both — that payload IS the new truth for the draft. A restart-wait probe
 * owns only the first, so it passes `false`: re-syncing there deleted every
 * typed value, dirty flag, reveal toggle and armed secret removal the operator
 * had, which is how a server that answered mid-keystroke silently discarded an
 * unsaved edit with no message.
 */
function applySettings(
  data: {
    settings: Record<string, unknown>;
    overridden: string[];
    secretStatus?: Record<string, SecretStatus>;
  },
  syncForm = true,
): void {
  settings.value = data.settings;
  overridden.value = data.overridden;
  if (data.secretStatus) secretStatus.value = data.secretStatus;
  if (!syncForm) return;
  syncFormValues(data.settings);
  clearDirty();
}

async function loadSettings(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    const data = await api.get();
    types.value = data.types;
    serverMeta.value = data.meta;
    applySettings(data);
    fieldErrors.value = {};
    // Set initial tab to first available group
    if ((!currentTab.value || !tabs.value.some(t => t.value === currentTab.value)) && tabs.value.length > 0) {
      currentTab.value = tabs.value[0].value;
    }
  } catch (e) {
    // Wire-error survivor law: registered codes localize through the contracts
    // catalog, code-less ApiError text (relay/SQL prose) is dropped for the
    // generic line, client-written throws keep their message.
    error.value = wireErrorLine(e, t('settings.loadFailed'), config?.locale);
    toasts.error(error.value);
  } finally {
    loading.value = false;
  }
}

function fieldType(key: string): string {
  return types.value[key] ?? 'string';
}

/** True when meta declares enum options for this key (render as Select). */
function isEnumField(key: string): boolean {
  const m = effectiveMeta.value[key];
  return m != null && Array.isArray(m.enum) && m.enum.length > 0;
}

/** Build Select options from meta enum + enumLabels. */
function selectOptions(key: string): ReadonlyArray<SelectOptionInput> {
  const m = effectiveMeta.value[key];
  if (!m || !Array.isArray(m.enum)) return [];
  const labels = m.enumLabels;
  return m.enum.map(v => ({
    value: v,
    // The empty string is a real enum member on some keys (an "auto-detect"
    // sentinel); it needs a readable caption rather than an invisible one.
    label: labels?.[v] ?? (v === '' ? 'Auto' : v),
  }));
}

/** Per-option help entries for an enum key (`optionHelp`), in enum order. */
function optionHelpEntries(key: string): Array<{ value: string; label: string; help: string }> {
  const m = effectiveMeta.value[key];
  if (!m || !Array.isArray(m.enum) || !m.optionHelp) return [];
  const help = m.optionHelp;
  return m.enum
    .filter(v => typeof help[v] === 'string' && help[v] !== '')
    .map(v => ({
      value: v,
      label: m.enumLabels?.[v] ?? (v === '' ? 'Auto' : v),
      help: help[v],
    }));
}

function constraintFor(key: string): { min?: number; max?: number } {
  const m = effectiveMeta.value[key];
  if (!m) return {};
  return {
    min: typeof m.minimum === 'number' ? m.minimum : undefined,
    max: typeof m.maximum === 'number' ? m.maximum : undefined,
  };
}

/** True if this key's tier is 'advanced' and advanced mode is off. */
function isAdvanced(key: string): boolean {
  return effectiveMeta.value[key]?.tier === 'advanced';
}

/**
 * True when EVERY field in a settings group/tab is advanced-tier (S24). Such a
 * tab has no editable field while Advanced mode is off, so its tab is shown
 * MUTED (dimmed) rather than made to look normal — see `muted` on the tab list.
 * Reuses {@link isAdvanced} (the tier classification) so there is no second
 * source of truth for what "advanced" means. An empty group is not all-advanced.
 */
function isAllAdvancedGroup(group: string): boolean {
  const keys = Object.keys(effectiveMeta.value).filter(
    key => groupOf(effectiveMeta.value[key]) === group,
  );
  return keys.length > 0 && keys.every(key => isAdvanced(key));
}
function isDisabled(key: string): boolean {
  return isAdvanced(key) && !settingsPrefsStore.advancedMode;
}

/** Field label from meta, falling back to a human-readable key derivative. */
function getLabel(key: string): string {
  return effectiveMeta.value[key]?.label || humanizeKey(key);
}

/** Help text from meta. */
function getHelpText(key: string): string | undefined {
  return effectiveMeta.value[key]?.helpText;
}

/** Help links from meta. */
function getHelpLinks(key: string): Array<{ text: string; url: string }> | undefined {
  return effectiveMeta.value[key]?.helpLinks;
}

/** True when a key has any help affordance worth rendering a (?) for. */
function hasHelp(key: string): boolean {
  return Boolean(getHelpText(key)) || (getHelpLinks(key)?.length ?? 0) > 0;
}

function setFieldValue(key: string, value: string): void {
  formValues[key] = value;
  dirty[key] = value !== toFormString(key, settings.value[key]);
}

/** Canonical JSON of the currently stored value, for dirty comparison. */
function jsonBaseline(key: string): string {
  try {
    return JSON.stringify(settings.value[key] ?? null);
  } catch {
    return '';
  }
}

/**
 * Where a `JSON.parse` failure sits in the text, as V8 words it
 * ("… in JSON at position 412 (line 1 column 8)"). The offset is the only part
 * of the engine's complaint worth showing; the sentence around it is neither
 * localized nor stable across engine versions (ui-admin-058).
 */
const JSON_POSITION_PATTERN = /at position (\d+)/;

/**
 * `json` field input: keeps the raw text (so the user's formatting survives),
 * records a parse error when it is not valid JSON, and only marks the key dirty
 * against the canonical form of the stored value.
 */
function setJsonValue(key: string, raw: string): void {
  formValues[key] = raw;
  try {
    const parsed: unknown = JSON.parse(raw);
    delete jsonErrors[key];
    dirty[key] = JSON.stringify(parsed) !== jsonBaseline(key);
  } catch (e) {
    // Localized template + the position, never the engine's prose. A message the
    // pattern cannot read an offset from (e.g. "Unexpected end of JSON input")
    // gets the position-less line rather than the raw sentence.
    const position = e instanceof Error ? JSON_POSITION_PATTERN.exec(e.message)?.[1] : undefined;
    jsonErrors[key] =
      position !== undefined
        ? t('admin.settingsInvalidJsonAt', { position })
        : t('admin.settingsInvalidJson');
    dirty[key] = true;
  }
}

/** Dirty, editable `json` keys whose current text does not parse. */
const blockingJsonKeys = computed<string[]>(() =>
  Object.keys(jsonErrors).filter(k => dirty[k] && !isDisabled(k)),
);

/**
 * Reveal toggle for a secret field. Only offered once the field is dirty (see
 * `canRevealSecret`), so it can only ever reveal the value the ADMIN is
 * currently typing — never a stored secret, which the browser does not have.
 */
function toggleShowPassword(key: string): void {
  showPassword[key] = !showPassword[key];
}

/**
 * Whether to offer a Show toggle for a secret field.
 *
 * Only when the admin has typed something. An untouched secret box is empty and
 * its stored value is unknown to the browser, so a Show button there would
 * reveal nothing at best, and — back when the box was pre-filled with the mask —
 * actively implied `***` was the secret. Gating on dirty keeps the affordance
 * exactly where it is useful: checking a long API key you just pasted.
 */
function canRevealSecret(key: string): boolean {
  return dirty[key] === true && !isDisabled(key) && !isRemovingSecret(key);
}

/** True while `key` is armed to have its stored secret cleared on the next save. */
function isRemovingSecret(key: string): boolean {
  return secretRemoval[key] === true;
}

/**
 * Whether to offer a Remove control for a secret field.
 *
 * Offered unless the server positively reports the secret as unset — there is
 * nothing to remove then. A server too old to send `secretStatus` reports
 * `null` (unknown), where the control MUST stay available: that admin may well
 * have a stored value and would otherwise have no way to clear it.
 */
function canRemoveSecret(key: string): boolean {
  return isSecret(key) && !isDisabled(key) && secretState(key)?.set !== false;
}

/**
 * Arm a secret for removal. Also clears any half-typed replacement, so the
 * field cannot both "be removed" and "carry a new value" — the two intents are
 * mutually exclusive and the last one clicked wins.
 */
function requestSecretRemoval(key: string): void {
  secretRemoval[key] = true;
  setFieldValue(key, '');
  showPassword[key] = false;
}

/** Disarm a pending removal, returning the field to "leave the stored value alone". */
function cancelSecretRemoval(key: string): void {
  delete secretRemoval[key];
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Outcome of {@link waitForServer} — four states so `restartServer` can tell
 * the truth in each (phlix-ui-admin-048):
 * - `recovered` — a failed probe was FOLLOWED by a successful one: the restart
 *   was observed down and back up, so pending restart-gated settings are done.
 * - `no-dip` — the budget ran out while the endpoint kept answering: nothing
 *   proves the server actually restarted (systemd may have no-oped, or the dip
 *   fell entirely between two probes), so recovery must not be claimed.
 * - `timeout` — the server went down and never came back within the budget.
 * - `disposed` — the page unmounted mid-wait; report nothing (phlix-ui-admin-040).
 */
type ServerWaitOutcome = 'recovered' | 'no-dip' | 'timeout' | 'disposed';

/**
 * Poll the settings endpoint until the server answers again, with a linear
 * backoff capped at 3× the base interval and a hard budget. The previously
 * loaded settings stay on screen throughout, so the page never blanks while the
 * server is coming back.
 *
 * Recovery must be OBSERVED, never assumed (phlix-ui-admin-048): this endpoint
 * answers just as happily after a no-op "restart" as after a fresh boot, and
 * the settings response carries no boot marker to tell the two apart — so the
 * only evidence available from here is at least one FAILED probe before the
 * success that ends the wait. A first success with no down-observation does
 * NOT end the loop; polling continues until the budget settles whether a dip
 * was merely missed or genuinely never happened.
 *
 * The loop is page-scoped (phlix-ui-admin-040): once `disposed` is set by the
 * unmount hook it stops making requests and writing refs.
 *
 * A probe is a REFRESH of the server's truth, never a rewrite of the form
 * (ui-admin-006): while `hasAnyChanges` holds, the successful probe records
 * settings/overridden/secretStatus but skips the form re-sync, the dirty-clear
 * and the fieldErrors reset. The operator may be mid-keystroke — the server
 * answering is no licence to silently discard what they have typed but not
 * saved. A clean page still re-syncs, so a restart that landed new server-side
 * state is reflected.
 */
async function waitForServer(): Promise<ServerWaitOutcome> {
  const start = Date.now();
  let wait = props.restartPollIntervalMs;
  let sawDown = false;
  while (Date.now() - start < props.restartPollTimeoutMs) {
    await sleep(wait);
    if (disposed) return 'disposed';
    wait = Math.min(wait + props.restartPollIntervalMs / 2, props.restartPollIntervalMs * 3);
    try {
      const data = await api.get();
      if (disposed) return 'disposed'; // unmounted mid-request — no post-unmount writes
      types.value = data.types;
      serverMeta.value = data.meta;
      // ui-admin-006: never re-apply the form over an unsaved draft.
      const draftPending = hasAnyChanges.value;
      applySettings(data, !draftPending);
      if (!draftPending) fieldErrors.value = {};
      if (sawDown) return 'recovered';
      // Still no down-observation: keep waiting — only the budget can tell a
      // missed dip from a restart that never happened.
    } catch {
      sawDown = true; // the restart is finally visible — now wait for the return
    }
  }
  return sawDown ? 'timeout' : 'no-dip';
}

async function restartServer(): Promise<void> {
  if (restarting.value) return;
  restarting.value = true;
  try {
    await api.restartServer();
    if (disposed) return; // unmounted before the signal even completed
    toasts.success('Restart signal sent — waiting for the server to come back…');
    switch (await waitForServer()) {
      case 'recovered':
        clearRestartPending();
        toasts.success('Server is back online.');
        break;
      case 'no-dip':
        // Truth law (phlix-ui-admin-048): an unobserved restart is an
        // unconfirmed one — claim nothing, clear nothing, keep the banner armed
        // so the operator can retry or restart out-of-band.
        toasts.warning(
          'The server kept answering throughout the wait — no restart was observed. ' +
            'Changes that need a restart may not be in effect yet.',
        );
        break;
      case 'timeout':
        toasts.error(
          `The server did not respond within ${Math.round(props.restartPollTimeoutMs / 1000)}s. ` +
            'It may still be starting — reload this page in a moment.',
        );
        break;
      case 'disposed':
        // phlix-ui-admin-040: the operator navigated away mid-wait; the
        // localStorage-backed banner re-arms the honest state on next visit.
        break;
    }
  } catch (e) {
    if (!disposed) toasts.error(wireErrorLine(e, 'Couldn’t restart server.', config?.locale));
  } finally {
    restarting.value = false;
  }
}

/**
 * Client-side validation for dirty numeric fields (R13-11).
 *
 * Catches what the inputs cannot express or the old coercion silently mangled:
 * an empty box, `parseInt('12abc') → 12` style truncation, and values outside
 * the schema's `minimum`/`maximum` (the native min/max only guard the spinner —
 * typing bypasses them). Errors land in the per-field `fieldErrors` lane, the
 * same one the server's 400 body uses, so the inline `role=alert` renders them.
 */
function validateNumericFields(): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const [key, isDirtyKey] of Object.entries(dirty)) {
    if (!isDirtyKey || isDisabled(key)) continue;
    const type = types.value[key];
    if (type !== 'int' && type !== 'float') continue;
    const raw = (formValues[key] ?? '').trim();
    if (raw === '') {
      errors[key] = `${getLabel(key)} requires a number.`;
      continue;
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      errors[key] = `${getLabel(key)} must be a number.`;
      continue;
    }
    if (type === 'int' && !Number.isInteger(num)) {
      errors[key] = `${getLabel(key)} must be a whole number.`;
      continue;
    }
    const { min, max } = constraintFor(key);
    if (min !== undefined && num < min) {
      errors[key] = `${getLabel(key)} must be at least ${min}.`;
      continue;
    }
    if (max !== undefined && num > max) {
      errors[key] = `${getLabel(key)} must be at most ${max}.`;
    }
  }
  return errors;
}

// ── Save-rejection surfacing (M-UI-13) ─────────────────────────────────────────────
/**
 * The server's auth lock-out guard `reason` literals (phlix-server
 * AuthMethodPolicy: all methods off / admin left without a usable sign-in
 * method) → actionable catalog copy. This keys on the wire's rejection
 * vocabulary, never on a setting key, so it does not breach the page's
 * schema-driven, no-per-key rule. Unknown reasons fall through to the
 * generic sanitized message.
 */
const REJECT_REASON_MESSAGES: Record<string, MessageKey> = {
  all_methods_disabled: 'admin.settingsRejectAllMethods',
  admin_lockout: 'admin.settingsRejectAdminLockout',
};

/** HTTP statuses that mark a deliberate server rejection (not a failure). */
const REJECTION_STATUSES = new Set([400, 403, 409, 422]);

/** Maximum length of server-supplied detail after sanitizing. */
const WIRE_DETAIL_MAX_CHARS = 200;

/**
 * Turn a server-provided human slot into display-safe text: control/format
 * characters become spaces (a terminal escape is noise in the DOM), whitespace
 * collapses, and the result is truncated. HTML never needs escaping here —
 * toasts and field errors render through Vue interpolation, which is inert —
 * but control characters and pathological length must not survive. Returns
 * null when nothing legible remains.
 */
function wireDetailForDisplay(raw: string): string | null {
  const printable = raw
    .replace(/[\p{Cc}\p{Cf}]/gu, ' ') // C0/C1 controls + format chars (ZW*, BOM, soft hyphen)
    .replace(/\s+/g, ' ')
    .trim();
  if (printable === '') return null;
  if (printable.length <= WIRE_DETAIL_MAX_CHARS) return printable;
  return `${printable.slice(0, WIRE_DETAIL_MAX_CHARS)}…`;
}

/**
 * The per-field map a rejected PUT carries, with every value run through
 * `String()` — the `plugins.ts` `pluginValidationErrors` idiom (ui-admin-014).
 * A server that sends a number, a boolean or a nested object as a field
 * message used to have that raw value typed straight into
 * `Record<string, string>` and interpolated, which is how `[object Object]`
 * reached an admin tile. Empty map when the body is not that shape, so the
 * caller can always iterate.
 */
function coerceValidationErrors(body: unknown): Record<string, string> {
  const errors = (body as { errors?: unknown } | null)?.errors;
  if (!errors || typeof errors !== 'object') return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
    out[key] = typeof value === 'string' ? value : String(value);
  }
  return out;
}

/**
 * Registered `reason` → catalog key, read through an own-property test: the map
 * is a plain object, so a hostile envelope naming `'constructor'` or
 * `'toString'` would otherwise inherit a `Function` and hand it to `t()` as a
 * key (which throws INSIDE the catch block, escaping `handleSubmit`).
 */
function rejectCopyKey(reason: unknown): MessageKey | undefined {
  return typeof reason === 'string' && Object.hasOwn(REJECT_REASON_MESSAGES, reason)
    ? REJECT_REASON_MESSAGES[reason]
    : undefined;
}

/** True when the rejected PUT carries a machine code this page has copy for. */
function hasKnownRejectCode(body: unknown): boolean {
  return rejectCopyKey((body as { reason?: unknown } | null)?.reason) !== undefined;
}

/**
 * Build the user-facing account of a rejected PUT: a localized toast message
 * (known machine `reason` → actionable catalog copy; anything else → a generic
 * rejection line carrying the server's sanitized detail in the catalog's
 * `{detail}` slot — the `common.detailsUnavailable` {name} pattern is the
 * precedent, so no prose is spliced onto localized copy) plus optional inline
 * per-field errors for lock-out rejections. The raw envelope `message` is never
 * primary — it only rides along behind our copy, sanitized, for operators who
 * need the wire's exact complaint.
 */
function describeSaveRejection(
  status: number,
  body: unknown,
): { message: string; inlineErrors: Record<string, string> | null } {
  const envelope = (body ?? {}) as { errors?: unknown; message?: unknown; reason?: unknown };
  const copyKey = rejectCopyKey(envelope.reason);
  // A registered code localizes on 422 AND on 400 (ui-admin-014): the server
  // sends the same lock-out guards on either status, and the 400 arm used to
  // bury them under a field-map toast built from the wire's own sentences.
  if (copyKey && (status === 422 || status === 400)) {
    const message = t(copyKey);
    const inlineErrors: Record<string, string> = {};
    if (envelope.errors && typeof envelope.errors === 'object') {
      for (const key of Object.keys(envelope.errors as Record<string, unknown>)) {
        inlineErrors[key] = message;
      }
    }
    return {
      message,
      inlineErrors: Object.keys(inlineErrors).length > 0 ? inlineErrors : null,
    };
  }
  if (status === 403) {
    return { message: t('admin.settingsForbidden'), inlineErrors: null };
  }
  if (status === 409) {
    return { message: t('admin.settingsConflict'), inlineErrors: null };
  }
  const detail =
    typeof envelope.message === 'string' ? wireDetailForDisplay(envelope.message) : null;
  return {
    message: detail
      ? t('admin.settingsRejectedDetail', { detail })
      : t('admin.settingsRejected'),
    inlineErrors: null,
  };
}

async function handleSubmit(): Promise<void> {
  if (submitting.value) return;

  // Save-gate: never PUT a `json` field whose text does not parse. WHAT is wrong
  // with each field rides on the field itself (the inline parse line, with the
  // position); the toast names them through the ONE canonical fix template
  // (ui-admin-027/060 — this used to be two near-duplicate English sentences).
  if (blockingJsonKeys.value.length > 0) {
    const names = blockingJsonKeys.value.map(getLabel).join(', ');
    toasts.error(t('admin.fixBeforeSaving', { keys: names }));
    return;
  }

  // Save-gate: never PUT a numeric field the browser could already reject.
  const numericErrors = validateNumericFields();
  if (Object.keys(numericErrors).length > 0) {
    fieldErrors.value = numericErrors;
    toasts.error(
      t('admin.fixBeforeSaving', { keys: Object.keys(numericErrors).map(getLabel).join(', ') }),
    );
    return;
  }

  submitting.value = true;
  fieldErrors.value = {};
  try {
    const toSave: Record<string, unknown> = {};
    for (const [key, isDirtyKey] of Object.entries(dirty)) {
      if (!isDirtyKey) continue;
      // Skip disabled advanced fields (they can't be edited)
      if (isDisabled(key)) continue;
      const type = types.value[key];
      const value = formValues[key] ?? '';
      if (type === 'bool') {
        toSave[key] = value === 'true' || value === '1';
      } else if (type === 'int' || type === 'float') {
        // Validation above guarantees a finite number (integer for `int`);
        // Number() — unlike parseInt/parseFloat — never truncates junk tails.
        toSave[key] = Number(value);
      } else if (type === 'json') {
        toSave[key] = JSON.parse(value);
      } else {
        toSave[key] = value;
      }
    }

    // Explicit secret removals. These are NOT dirty (an armed field is blank,
    // which is its own baseline), so they are added here on purpose: `''` is
    // the only value the server reads as "clear this secret".
    for (const key of Object.keys(secretRemoval)) {
      if (!isRemovingSecret(key) || isDisabled(key)) continue;
      toSave[key] = '';
    }

    const result = await api.save(toSave);
    toasts.success(t('admin.settingsSaved'));
    applySettings(result);

    // The PUT response carries no `secretStatus`, so reconcile it from what we
    // just persisted — otherwise a freshly saved secret would keep reading
    // "Not set" until the next full load.
    for (const [key, value] of Object.entries(toSave)) {
      if (!isSecret(key)) continue;
      const text = String(value ?? '');
      secretStatus.value = {
        ...secretStatus.value,
        [key]: { set: text !== '', length: text.length },
      };
    }

    // Restart semantics: the banner is driven by what was SUCCESSFULLY SAVED,
    // never by the dirty set — so it appears exactly when a restart becomes
    // necessary and stays until the restart happens (or is dismissed).
    const savedRestartKeys = Object.keys(toSave).filter(k => restartKeys.value.includes(k));
    if (savedRestartKeys.length > 0) markRestartPending(savedRestartKeys);
  } catch (e) {
    if (e instanceof ApiError && e.status === 400) {
      const inlineErrors = coerceValidationErrors(e.body);
      if (Object.keys(inlineErrors).length > 0 && !hasKnownRejectCode(e.body)) {
        // No registered machine code behind it, so the per-field map is the most
        // specific account there is: its VALUES are `String()`-coerced (a nested
        // object used to render `[object Object]` on the tile) and the toast is
        // the catalog's canonical fix line naming the fields.
        fieldErrors.value = inlineErrors;
        toasts.error(
          t('admin.fixBeforeSaving', { keys: Object.keys(inlineErrors).map(getLabel).join(', ') }),
        );
      } else {
        // A known code localizes the whole rejection (and echoes its own copy
        // onto every named field); a 400 with no map at all is still a rejection
        // the operator deserves a localized account of, not the raw wire
        // sentence (M-UI-13 / ui-admin-014).
        const rejection = describeSaveRejection(e.status, e.body);
        if (rejection.inlineErrors) fieldErrors.value = rejection.inlineErrors;
        toasts.error(rejection.message);
      }
    } else if (e instanceof ApiError && REJECTION_STATUSES.has(e.status)) {
      const rejection = describeSaveRejection(e.status, e.body);
      if (rejection.inlineErrors) fieldErrors.value = rejection.inlineErrors;
      toasts.error(rejection.message);
    } else {
      // Survivor class (wire-error law): even the "genuine failure" arm must
      // never show raw server debug text — a registered code localizes, a
      // code-less ApiError gets the generic line (the response stays in the
      // server log), and non-ApiError throws keep this page's prior generic.
      toasts.error(errorCodeMessage(wireErrorCode(e), config?.locale, 'Couldn’t save settings.'));
    }
  } finally {
    submitting.value = false;
  }
}

// ── Dirty-state guards (R13-02) ──────────────────────────────────────────────
/**
 * In-app navigation guard: while anything is pending, leaving the page asks
 * first. Registration is gated on an active route record so a router-less
 * mount (unit tests) stays quiet — vue-router logs a dev diagnostic otherwise;
 * in the app this page is always a route component, so the guard is live.
 */
if (inject(matchedRouteKey, null)?.value) {
  onBeforeRouteLeave(() =>
    // Stays window.confirm on purpose (review #3; re-adjudicated by
    // phlix-ui-admin-042): the shared ConfirmDialog is event-driven, not
    // promise-based — wiring it in a route-leave guard needs a pending-resolver
    // state machine (leak on re-nav/unmount, weaker jsdom determinism) for a
    // dialog seen once. Native confirm returns the leave decision
    // synchronously, which is exactly what this guard consumes.
    // DIRECTIVE (phlix-ui-admin-042): if ConfirmDialog ever gains a
    // promise-based API, move this confirm into the route-leave promise, stub
    // the resolved decision in tests, and drop the native call — do NOT build
    // a second bespoke confirm dialog for this page.
    hasAnyChanges.value
      ? window.confirm('You have unsaved settings changes. Leave without saving them?')
      : true,
  );
}

/**
 * Tab-close/refresh guard: browsers ignore custom text here — the handshake is
 * `preventDefault()` on a cancelable `beforeunload`, which surfaces the
 * browser's own discard warning. The listener stays attached and no-ops while
 * clean, so toggling dirtiness needs no add/remove dance.
 */
function onWindowBeforeUnload(event: BeforeUnloadEvent): void {
  if (!hasAnyChanges.value) return;
  event.preventDefault();
  event.returnValue = '';
}
onMounted(() => window.addEventListener('beforeunload', onWindowBeforeUnload));
onBeforeUnmount(() => {
  disposed = true; // stops the restart poller mid-flight (phlix-ui-admin-040)
  window.removeEventListener('beforeunload', onWindowBeforeUnload);
});

onMounted(() => {
  loadRestartPending();
  return loadSettings();
});
</script>

<template>
  <section class="admin-settings" aria-labelledby="settings-heading">
    <header class="admin-settings__head">
      <h1 id="settings-heading" class="admin-settings__title">Settings</h1>
    </header>

    <PageHint :links="adminPageHelp.settings.links" :details="adminPageHelp.settings.details">
      All of your server's configuration, grouped into tabs. Change fields on any tab, then
      click <strong>Save settings</strong> to apply only what you changed; a
      <strong>custom</strong> badge marks a value you have saved here, overriding the
      built-in default, and the <strong>Advanced</strong> switch unlocks the expert-tier
      fields.
    </PageHint>

    <div v-if="loading" class="admin-settings__skel"><Skeleton variant="text" :lines="6" /></div>

    <EmptyState
      v-else-if="error"
      icon="alert"
      title="Couldn’t load settings"
      :description="error"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadSettings">Retry</Button>
      </template>
    </EmptyState>

    <template v-else>
      <!-- Older server: no `meta` block, so labels/help/tiers are unavailable. -->
      <div v-if="metaMissing" class="settings-meta-notice" role="status">
        This server did not send settings metadata, so help, grouping and Advanced tiers are
        unavailable. Every setting is listed below with a name derived from its key. Update the
        server to restore the full settings experience.
      </div>

      <!-- Tabs driven from meta groups -->
      <div class="admin-settings__header-row">
        <Tabs v-model="currentTab" :tabs="tabs" label="Settings groups" />
        <div class="settings-advanced-toggle">
          <span class="settings-advanced-toggle__label">Advanced</span>
          <Switch
            :model-value="settingsPrefsStore.advancedMode"
            @update:model-value="settingsPrefsStore.setAdvancedMode($event)"
          />
        </div>
      </div>

      <!--
        Restart banner — driven by SAVED restart:true keys (persisted), so it
        appears once the restart actually becomes necessary and survives
        navigation and reload until the restart is confirmed or dismissed.
      -->
      <div v-if="restartPending" class="settings-restart-banner" role="alert">
        <span>
          Saved changes to {{ restartPendingLabels.join(', ') }} require a server restart to take
          effect.
        </span>
        <span class="settings-restart-banner__actions">
          <button
            type="button"
            class="settings-restart-banner__btn"
            :disabled="restarting"
            @click="restartServer"
          >
            {{ restarting ? 'Restarting…' : 'Restart server' }}
          </button>
          <button
            type="button"
            class="settings-restart-banner__dismiss"
            :disabled="restarting"
            @click="clearRestartPending"
          >
            Dismiss
          </button>
        </span>
      </div>

      <div class="admin-settings__panel">
        <p v-if="tabKeys.length === 0" class="admin-settings__empty" role="status">
          No settings in this group.
        </p>
        <form v-else class="admin-settings__form" @submit.prevent="handleSubmit">
          <div v-for="key in tabKeys" :key="key" class="admin-settings__field">
            <!-- bool → Switch -->
            <template v-if="fieldType(key) === 'bool'">
              <div class="admin-settings__row">
                <Switch
                  :model-value="formValues[key] === 'true' || formValues[key] === '1'"
                  :label="getLabel(key)"
                  :disabled="isDisabled(key)"
                  @update:model-value="(v) => setFieldValue(key, v ? 'true' : 'false')"
                />
                <Badge v-if="isOverridden(key)" tone="accent">custom</Badge>
                <Badge v-if="isAdvanced(key)" tone="neutral" class="field-advanced-badge">Advanced</Badge>
              </div>
              <HelpText
                v-if="hasHelp(key)"
                :text="getHelpText(key) ?? ''"
                :links="getHelpLinks(key)"
              />
            </template>

            <!-- int / float → native number input -->
            <template v-else-if="fieldType(key) === 'int' || fieldType(key) === 'float'">
              <label class="admin-settings__label" :for="`field-${key}`">
                {{ getLabel(key) }}
                <Badge v-if="isOverridden(key)" tone="accent">custom</Badge>
                <Badge v-if="isAdvanced(key)" tone="neutral" class="field-advanced-badge">Advanced</Badge>
              </label>
              <input
                :id="`field-${key}`"
                class="admin-settings__input"
                type="number"
                :value="formValues[key]"
                :min="constraintFor(key).min"
                :max="constraintFor(key).max"
                :step="fieldType(key) === 'float' ? 'any' : undefined"
                :placeholder="constraintFor(key).min !== undefined ? `min: ${constraintFor(key).min}` : undefined"
                :aria-invalid="fieldErrors[key] ? 'true' : undefined"
                :disabled="isDisabled(key)"
                @input="(e) => setFieldValue(key, (e.target as HTMLInputElement).value)"
              />
              <HelpText
                v-if="hasHelp(key)"
                :text="getHelpText(key) ?? ''"
                :links="getHelpLinks(key)"
              />
            </template>

            <!-- enumerated string → Select (driven by meta enum) -->
            <template v-else-if="isEnumField(key)">
              <label class="admin-settings__label" :for="`field-${key}`">
                {{ getLabel(key) }}
                <Badge v-if="isOverridden(key)" tone="accent">custom</Badge>
                <Badge v-if="isAdvanced(key)" tone="neutral" class="field-advanced-badge">Advanced</Badge>
              </label>
              <Select
                :model-value="formValues[key] ?? ''"
                :options="selectOptions(key)"
                :label="getLabel(key)"
                :disabled="isDisabled(key)"
                @update:model-value="(v) => setFieldValue(key, String(v))"
              />
              <HelpText
                v-if="hasHelp(key)"
                :text="getHelpText(key) ?? ''"
                :links="getHelpLinks(key)"
              />
              <!-- Per-option help (schema `optionHelp`) — one line per choice. -->
              <dl v-if="optionHelpEntries(key).length" class="admin-settings__option-help">
                <template v-for="opt in optionHelpEntries(key)" :key="opt.value">
                  <dt class="admin-settings__option-help-term">{{ opt.label }}</dt>
                  <dd class="admin-settings__option-help-desc">{{ opt.help }}</dd>
                </template>
              </dl>
            </template>

            <!-- array / object → JSON textarea -->
            <template v-else-if="isJsonField(key)">
              <label class="admin-settings__label" :for="`field-${key}`">
                {{ getLabel(key) }}
                <Badge v-if="isOverridden(key)" tone="accent">custom</Badge>
                <Badge v-if="isAdvanced(key)" tone="neutral" class="field-advanced-badge">Advanced</Badge>
              </label>
              <textarea
                :id="`field-${key}`"
                class="admin-settings__input admin-settings__textarea"
                :class="{ 'admin-settings__textarea--invalid': jsonErrors[key] }"
                rows="6"
                spellcheck="false"
                autocomplete="off"
                :value="formValues[key]"
                :aria-invalid="jsonErrors[key] ? 'true' : undefined"
                :disabled="isDisabled(key)"
                @input="(e) => setJsonValue(key, (e.target as HTMLTextAreaElement).value)"
              />
              <HelpText
                v-if="hasHelp(key)"
                :text="getHelpText(key) ?? ''"
                :links="getHelpLinks(key)"
              />
              <span v-if="jsonErrors[key]" class="admin-settings__error" role="alert">
                {{ jsonErrors[key] }}
              </span>
            </template>

            <!--
              secret string → always-empty password box + a configured/not-set
              cue. The stored value never reaches the browser (the server sends
              only the mask sentinel), so the box starts blank and stays out of
              the PUT unless the admin types a replacement; the Show toggle
              appears only once they have, since it can then reveal their OWN
              input rather than a meaningless `***`.
            -->
            <template v-else-if="effectiveMeta[key]?.secret">
              <label class="admin-settings__label" :for="`field-${key}`">
                {{ getLabel(key) }}
                <Badge v-if="isOverridden(key)" tone="accent">custom</Badge>
                <Badge v-if="isAdvanced(key)" tone="neutral" class="field-advanced-badge">Advanced</Badge>
              </label>
              <p :id="secretStatusId(key)" class="admin-settings__secret-status">
                <template v-if="isRemovingSecret(key)">
                  <Badge tone="warning" class="admin-settings__secret-badge">Will be removed</Badge>
                  <span class="admin-settings__secret-hint">
                    The stored value will be deleted when you save. Undo to keep it.
                  </span>
                </template>
                <template v-else-if="secretState(key) === null">
                  <span class="admin-settings__secret-hint">
                    This server did not report whether a value is stored. Type a new one to
                    replace whatever is there; leave it blank to keep it.
                  </span>
                </template>
                <template v-else-if="secretIsSet(key)">
                  <Badge tone="accent" class="admin-settings__secret-badge">Configured</Badge>
                  <span class="admin-settings__secret-hint">
                    A value is stored ({{ secretLength(key) }}
                    {{ pluralize(secretLength(key), 'character', 'characters') }}). It is never sent
                    to your browser. Leave this blank to keep it, or type a new one to replace it.
                  </span>
                </template>
                <template v-else>
                  <Badge tone="neutral" class="admin-settings__secret-badge">Not set</Badge>
                  <span class="admin-settings__secret-hint">
                    No value is stored yet.
                  </span>
                </template>
              </p>
              <div class="admin-settings__row">
                <input
                  :id="`field-${key}`"
                  class="admin-settings__input"
                  :type="showPassword[key] ? 'text' : 'password'"
                  autocomplete="new-password"
                  data-lpignore="true"
                  data-1p-ignore
                  data-bwignore
                  data-form-type="other"
                  :aria-describedby="secretStatusId(key)"
                  :placeholder="
                    isRemovingSecret(key)
                      ? 'Will be removed on save'
                      : secretIsSet(key)
                        ? 'Leave blank to keep the stored value'
                        : `Enter ${getLabel(key)}`
                  "
                  :value="formValues[key]"
                  :aria-invalid="fieldErrors[key] ? 'true' : undefined"
                  :disabled="isDisabled(key) || isRemovingSecret(key)"
                  @input="(e) => setFieldValue(key, (e.target as HTMLInputElement).value)"
                />
                <Button
                  v-if="canRevealSecret(key)"
                  variant="ghost"
                  size="sm"
                  :left-icon="showPassword[key] ? 'eye-off' : 'eye'"
                  :aria-label="showPassword[key] ? `Hide ${getLabel(key)}` : `Show ${getLabel(key)}`"
                  @click="toggleShowPassword(key)"
                >
                  {{ showPassword[key] ? 'Hide' : 'Show' }}
                </Button>
                <Button
                  v-if="isRemovingSecret(key)"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Keep the stored ${getLabel(key)}`"
                  @click="cancelSecretRemoval(key)"
                >
                  Undo
                </Button>
                <Button
                  v-else-if="canRemoveSecret(key)"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Remove the stored ${getLabel(key)}`"
                  @click="requestSecretRemoval(key)"
                >
                  Remove
                </Button>
              </div>
              <HelpText
                v-if="hasHelp(key)"
                :text="getHelpText(key) ?? ''"
                :links="getHelpLinks(key)"
              />
            </template>

            <!-- plain string → text input -->
            <template v-else>
              <label class="admin-settings__label" :for="`field-${key}`">
                {{ getLabel(key) }}
                <Badge v-if="isOverridden(key)" tone="accent">custom</Badge>
                <Badge v-if="isAdvanced(key)" tone="neutral" class="field-advanced-badge">Advanced</Badge>
              </label>
              <input
                :id="`field-${key}`"
                class="admin-settings__input"
                type="text"
                autocomplete="off"
                :value="formValues[key]"
                :aria-invalid="fieldErrors[key] ? 'true' : undefined"
                :disabled="isDisabled(key)"
                @input="(e) => setFieldValue(key, (e.target as HTMLInputElement).value)"
              />
              <HelpText
                v-if="hasHelp(key)"
                :text="getHelpText(key) ?? ''"
                :links="getHelpLinks(key)"
              />
            </template>

            <!-- Per-field restart note (schema `restart: true`) — §3.35 -->
            <span v-if="requiresRestart(key)" class="field-restart-note">
              Requires a server restart to take effect
            </span>

            <span v-if="fieldErrors[key]" class="admin-settings__error" role="alert">
              {{ fieldErrors[key] }}
            </span>
          </div>

          <div class="admin-settings__actions">
            <!--
              R13-02: name what is about to be sent. Edits are collected per-tab
              into one PUT, so the list spans every tab, not just the visible one.
            -->
            <p v-if="pendingKeys.length > 0" class="admin-settings__pending" role="status">
              {{ pluralCount(pendingKeys.length, 'change pending', 'changes pending') }}:
              {{ pendingLabels.join(', ') }}
            </p>
            <!--
              R13-11: a real submit button inside the form — Enter in any field and
              clicking Save now run the exact same native submission path
              (`@submit.prevent="handleSubmit"`); no parallel @click handler.
            -->
            <Button
              type="submit"
              variant="solid"
              size="sm"
              :disabled="!hasAnyChanges"
              :loading="submitting"
            >
              Save settings
            </Button>
          </div>
        </form>
      </div>
    </template>
  </section>
</template>

<style scoped>
/* Root spans the admin content column (AdminLayout owns the outer gutter); the
   readable width is constrained on the INNER form instead of a centred outer
   box, so the tab row above can use the full width to wrap. */
.admin-settings {
  padding: var(--space-6);
}
.admin-settings__head {
  margin-bottom: var(--space-6);
}
.admin-settings__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.admin-settings__skel {
  padding-block: var(--space-2);
}

.admin-settings__header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-2);
}

.admin-settings__panel {
  min-height: 8rem;
}
.admin-settings__empty {
  color: var(--text-subtle);
  font-size: var(--text-sm);
}
.admin-settings__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  max-width: 900px;
}
.admin-settings__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.admin-settings__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.admin-settings__label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-settings__input {
  width: 100%;
  max-width: 28rem;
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
.admin-settings__input:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.admin-settings__input::placeholder {
  color: var(--text-subtle);
}
.admin-settings__input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: var(--surface-2);
}
.admin-settings__textarea {
  height: auto;
  min-height: 8rem;
  padding: var(--space-2) var(--control-pad-x);
  font-family: var(--font-mono, ui-monospace, monospace);
  line-height: 1.5;
  resize: vertical;
}
.admin-settings__textarea--invalid {
  border-color: var(--error);
}
.admin-settings__option-help {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-1) var(--space-3);
  margin: 0;
  max-width: 40rem;
  font-size: var(--text-xs);
}
.admin-settings__option-help-term {
  font-weight: var(--font-semibold);
  color: var(--text-muted);
}
.admin-settings__option-help-desc {
  margin: 0;
  color: var(--text-subtle);
}
.admin-settings__error {
  font-size: var(--text-xs);
  color: var(--error);
}
/* Secret field: configured / not-set cue above the (always empty) input */
.admin-settings__secret-status {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  max-width: 40rem;
}
.admin-settings__secret-badge {
  flex-shrink: 0;
}
.admin-settings__secret-hint {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  line-height: var(--leading-normal, 1.5);
}
.admin-settings__help {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  line-height: var(--leading-normal, 1.5);
  max-width: 40rem;
}
.admin-settings__actions {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-subtle);
}
/* At-Save pending list (R13-02): muted, wraps, names every key the PUT carries. */
.admin-settings__pending {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--text-subtle);
  line-height: var(--leading-normal, 1.5);
  max-width: 40rem;
}

/* Advanced toggle — never shrinks; wraps to its own line (via the header-row's
   flex-wrap) rather than being pushed off-screen when the tab row is wide. */
.settings-advanced-toggle {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  border: 1px solid var(--border-subtle);
}
.settings-advanced-toggle__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
  color: var(--text-muted);
}

/* "This server is too old to send metadata" notice */
.settings-meta-notice {
  padding: var(--space-3) var(--space-4);
  margin-bottom: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text-muted);
  font-size: var(--text-sm);
}

/* Restart banner */
.settings-restart-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  margin-bottom: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--warning-soft, rgba(234, 179, 8, 0.1));
  border: 1px solid var(--warning-border, rgba(234, 179, 8, 0.3));
  color: var(--warning-text, var(--text));
  font-size: var(--text-sm);
}
.settings-restart-banner__actions {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}
.settings-restart-banner__btn {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--warning, #eab308);
  color: var(--warning-fg, #000);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  border: none;
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out);
}
.settings-restart-banner__btn:hover {
  background: var(--warning-hover, #ca8a04);
}
.settings-restart-banner__btn:disabled,
.settings-restart-banner__dismiss:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.settings-restart-banner__dismiss {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  background: none;
  border: 1px solid currentcolor;
  color: inherit;
  font-size: var(--text-xs);
  cursor: pointer;
}

/* Advanced badge */
.field-advanced-badge {
  font-size: 0.6rem;
  font-weight: var(--font-bold);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
  padding: 0.1em 0.4em;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text-subtle);
}

/* Per-field "requires restart" note */
.field-restart-note {
  font-size: var(--text-xs);
  color: var(--warning-text, var(--text-muted));
}

@media (prefers-reduced-motion: reduce) {
  .admin-settings__input,
  .settings-restart-banner__btn {
    transition: none;
  }
}
</style>
