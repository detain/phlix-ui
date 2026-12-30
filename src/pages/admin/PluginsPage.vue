<!--
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
-->

<script setup lang="ts">
/**
 * Admin PluginsPage — browse a plugin **catalog** and run the full lifecycle
 * (install / enable / disable / uninstall / configure) for server plugins.
 *
 * The page seeds itself from one or more catalog repositories (`plugins.json`,
 * default `detain/phlix-plugins`), fetched server-side via
 * `GET /plugins/catalog`. Each catalog entry renders as a card whose actions
 * depend on whether it is already installed: not-installed → **Install** (by
 * the catalog `repo` URL); installed → an enable/disable **Switch** plus
 * **Configure** and **Uninstall**. A sources bar lists every catalog and lets
 * the admin add another catalog URL or remove an extra one (the default cannot
 * be removed). A single-repo-URL **Install from URL** path is still available
 * for plugins not in any catalog, and any such manually-installed plugins are
 * listed in an "Other installed plugins" section so they remain manageable.
 * A search box narrows the catalog grid client-side (S-admin-044): it is a
 * view filter over the entries already on screen, never a wire parameter.
 *
 * Configure opens a Modal that GETs the plugin detail and renders a form from
 * the manifest `settings_schema` (one control per key by type). Secret fields
 * start EMPTY — never prefilled with the `***` mask — and are sent only when the
 * admin types a new value, or explicitly clicks Remove to clear the stored one.
 * A secret's Configured / Not set / Unknown cue is driven entirely by the
 * server's `secret_status`; "unknown" (an older server that omits the map) is
 * reported honestly rather than as "not set". Only keys the admin actually
 * changed are sent, so an untouched field is never rewritten. Per-field
 * validation errors from a `400 plugin.settings.validation_failed` render under
 * the offending field, under a banner pointing at them. Plugins that complete an
 * OAuth handshake also get their `redirect_url` rendered with a copy button —
 * the provider's app configuration needs that exact string and this is the only
 * surface that reveals it. A **Test credentials** button submits that same
 * changed-keys map to `POST /plugins/{name}/test` without saving, so an admin can
 * check a key before committing it; the result is cleared the moment the form
 * changes, so a stale PASS can never sit beside edited credentials, and a
 * `501` ("this plugin has no `testCredentials()`") reads as *not supported*
 * rather than as a failure. Every mutation refetches both the catalog and the
 * installed list. Errors surface as toasts; modal-form failures (install from
 * URL, add catalog) ALSO render in an in-dialog `role=alert` slot — the open
 * dialog's scrim hides a page banner and a toast fades before it is read — and
 * those forms validate empty + URL-shape client-side so the line appears before
 * any POST fires (S-admin-026). Modal-less lifecycle failures keep the
 * persistent page banner, which nothing is covering them.
 */
import { ref, computed, watch, onMounted, inject, type ComputedRef } from 'vue';
import { ApiClient, ApiError } from '../../api/client';
import {
  AdminPluginsApi,
  pluginErrorCode,
  pluginValidationErrors,
  type Plugin,
  type PluginDetail,
  type PluginSettingDescriptor,
  type PluginSecretStatus,
  type CatalogResponse,
  type CatalogPlugin,
  type CatalogChannelOption,
  type PluginUpdate,
} from '../../api/admin/plugins';
import { useToastStore } from '../../stores/useToastStore';
import { wireErrorLine } from '../../utils/wireErrors';
import type { PhlixAppConfig } from '../../app/types';
import Icon from '../../components/Icon.vue';
import Badge from '../../components/ui/Badge.vue';
import PageHint from '../../components/ui/PageHint.vue';
import { adminPageHelp } from './helpLinks';
import Button from '../../components/ui/Button.vue';
import Modal from '../../components/ui/Modal.vue';
import Switch from '../../components/ui/Switch.vue';
import Select from '../../components/ui/Select.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import HelpText from '../../components/ui/HelpText.vue';
import { pluralCount } from '../../utils/plural';
import { safeHref } from '../../utils/safeHref';
import { useSequencedFetch } from '../../composables/useSequencedFetch';
import { useMessages } from '../../composables/useMessages';

const props = defineProps<{
  /** Inject a pre-built API client for tests; otherwise one is built from `apiBase`. */
  client?: ApiClient;
}>();

const injectedApiBase = inject<string | ComputedRef<string> | undefined>('apiBase', '');
const config = inject<PhlixAppConfig | null>('phlixConfig', null);
const apiBase = computed(() =>
  typeof injectedApiBase === 'string' ? injectedApiBase : injectedApiBase?.value ?? '',
);
const api = new AdminPluginsApi(
  props.client ?? new ApiClient({ baseUrl: apiBase.value }),
);
const toasts = useToastStore();
// S-admin-013: the modal's save-error banner is copy, so it resolves through the
// catalog — the same canonical fix template SettingsPage uses (ui-admin-060).
const { t } = useMessages();

// ── Installed-plugin list state ──────────────────────────────────────────────
const plugins = ref<Plugin[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

async function loadPlugins(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    plugins.value = await api.list();
  } catch (e) {
    error.value = wireErrorLine(e, 'Couldn’t load plugins.', config?.locale);
    toasts.error(error.value);
  } finally {
    loading.value = false;
  }
}

// ── Catalog state ────────────────────────────────────────────────────────────
const catalog = ref<CatalogResponse>({ default_source: '', sources: [], catalogs: [], errors: [] });
const catalogLoading = ref(true);

async function loadCatalog(): Promise<void> {
  catalogLoading.value = true;
  try {
    catalog.value = await api.catalog();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t load the plugin catalog.', config?.locale));
  } finally {
    catalogLoading.value = false;
  }
}

/** Refresh the catalog and the installed list together after a mutation. */
async function refreshAll(): Promise<void> {
  await Promise.all([loadPlugins(), loadCatalog()]);
}

// ── Catalog release channel (S27) ────────────────────────────────────────────
/**
 * The OFFICIAL catalog release channel: `stable` (default) tracks the audited
 * pinned catalog; `dev` is an opt-in / advanced channel that tracks the moving
 * `master` branch. The option metadata (label / description / `advanced` flag)
 * is server-authored so the opt-in warning stays a single source of truth.
 */
const channel = ref<string>('stable');
const channelOptions = ref<CatalogChannelOption[]>([]);
/** True while a channel change is being persisted (locks the Select). */
const channelSaving = ref(false);

/** The channel options mapped to the {@link Select} `{ value, label }` shape. */
const channelSelectOptions = computed(() =>
  channelOptions.value.map((o) => ({ value: o.value, label: o.label })),
);

/** Metadata for the currently-selected channel — drives the inline description/warning. */
const selectedChannelOption = computed(
  () => channelOptions.value.find((o) => o.value === channel.value) ?? null,
);

/**
 * Load the current channel + its options on mount; a failure is non-fatal (an
 * older server has no channel endpoint) — the control simply stays hidden while
 * the rest of the page works, exactly like {@link loadAutoUpdate}.
 */
async function loadChannel(): Promise<void> {
  try {
    const info = await api.getChannel();
    channel.value = info.channel;
    channelOptions.value = info.options;
  } catch {
    // Non-fatal: the rest of the page works without the channel control.
  }
}

/**
 * Persist a channel change, bind to the server-confirmed value, and refetch the
 * catalog (the channel selects which `plugins.json` is fetched). Reverts the
 * optimistic selection on failure.
 */
async function onSelectChannel(value: string | number): Promise<void> {
  const next = String(value);
  if (next === channel.value || channelSaving.value) return;
  const previous = channel.value;
  channel.value = next;
  channelSaving.value = true;
  try {
    const info = await api.setChannel(next);
    channel.value = info.channel;
    if (info.options.length > 0) channelOptions.value = info.options;
    // Derive the toast from the server-authored option label (single source of
    // truth) rather than hard-coding per-channel strings; fall back gracefully
    // if the confirmed channel has no matching label.
    const label = selectedChannelOption.value?.label;
    toasts.success(
      label ? `Catalog channel set to ${label}.` : 'Catalog channel updated.',
    );
    // The channel changes which catalog `plugins.json` is fetched → refetch.
    await loadCatalog();
  } catch (e) {
    channel.value = previous;
    toasts.error(wireErrorLine(e, 'Couldn’t change the catalog channel.', config?.locale));
  } finally {
    channelSaving.value = false;
  }
}

/**
 * Every catalog entry, flattened across sources and de-duplicated by manifest
 * name (first occurrence wins) so a plugin listed in two catalogs shows once.
 */
const catalogPlugins = computed<CatalogPlugin[]>(() => {
  const seen = new Set<string>();
  const out: CatalogPlugin[] = [];
  for (const c of catalog.value.catalogs) {
    for (const p of c.plugins) {
      if (seen.has(p.name)) continue;
      seen.add(p.name);
      out.push(p);
    }
  }
  return out;
});

/**
 * The catalog search box (S-admin-044, ui-admin-023): a VIEW filter over
 * {@link catalogPlugins}. No wire parameter and no debounce — the narrowing is
 * a pure computed over data already fetched, so a timer would only add
 * machinery to fake-test; and like the LogsPage filter it survives a refetch,
 * re-narrowing the new catalog through the same predicate.
 */
const catalogSearch = ref('');
/** The query in matched form: trimmed + lower-cased. '' means "no filter". */
const catalogSearchQuery = computed(() => catalogSearch.value.trim().toLowerCase());

/**
 * The catalog cards actually rendered: {@link catalogPlugins} narrowed by the
 * search box. MATCH SEMANTICS (pinned by PluginsPage.test.ts):
 * - case-insensitive SUBSTRING match (`includes` on lower-cased sides), so the
 *   query `ani` finds the `AniDB` card;
 * - searched fields: title, name, summary, description, and every tag — the
 *   card shows title + summary-or-description, so both text fields match;
 * - tags match by SUBSTRING too, not whole-word: `wiki` hits the tag
 *   `wiki-tag`. One rule for every field — no tag special case;
 * - a whitespace-only query is no query: the full catalog renders.
 * The orphan table is deliberately NOT filtered — it lists what is installed,
 * not what the catalog offers.
 */
const filteredCatalogPlugins = computed<CatalogPlugin[]>(() => {
  const q = catalogSearchQuery.value;
  const all = catalogPlugins.value;
  if (q === '') return all;
  return all.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some((tag) => tag.toLowerCase().includes(q)),
  );
});

/** Names present in the catalog (to separate catalog plugins from orphans). */
const catalogNames = computed(() => new Set(catalogPlugins.value.map((p) => p.name)));

/** Installed plugins that are NOT in any catalog — still manageable below. */
const orphanPlugins = computed(() => plugins.value.filter((p) => !catalogNames.value.has(p.name)));

/** Compact label for a source URL, e.g. `detain/phlix-plugins`. */
function sourceLabel(url: string): string {
  const m = url.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
  if (m) return m[1];
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** Adapt a catalog entry to the minimal {@link Plugin} the lifecycle handlers need. */
function asPlugin(p: CatalogPlugin): Plugin {
  return { name: p.name, version: '', type: p.type, enabled: p.enabled };
}

// ── Install (single repo URL) modal ──────────────────────────────────────────
/**
 * True for a well-formed http(s) URL — the same shape rule WebhooksPage runs
 * before its POST (the admin-043 formError idiom). The server keeps its own
 * `plugin.url.required` / `plugin.url.invalid_scheme` checks as
 * defense-in-depth; this rule exists so the dialog can answer BEFORE the
 * round-trip (ui-admin-067).
 */
function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const installOpen = ref(false);
const installUrl = ref('');
const installSubmitting = ref(false);
/**
 * The install dialog's own error line (S-admin-026, ui-admin-033). Validation
 * and failed installs render INSIDE the open Modal — the page-level
 * {@link installError} banner this used to write sat behind the dialog's scrim,
 * invisible and unannounced. Cleared on open, on close and at the top of every
 * submit, so it can never stick across dialogs or stack within one.
 */
const installFormError = ref('');

/**
 * Map a server install error `code` to a clearer message; fall back to the raw
 * error text. Codes are the real ones emitted by `PluginAdminController::install`:
 * `plugin.url.required`, `plugin.url.invalid_scheme`, `plugin.install.failed`.
 */
function installErrorMessage(e: unknown): string {
  const code = pluginErrorCode(e);
  switch (code) {
    case 'plugin.url.required':
      return 'A plugin URL is required.';
    case 'plugin.url.invalid_scheme':
      return 'That does not look like a valid plugin URL (use https://…).';
    case 'plugin.install.failed':
      // Surface the server's actual reason (e.g. "Cannot create plugins base
      // directory … re-running install.sh --update fixes it") rather than a
      // generic download message — the real cause is often a filesystem /
      // permissions issue the operator needs to see verbatim.
      return wireErrorLine(e, 'Install failed — the plugin could not be downloaded or read.', config?.locale);
    default:
      return wireErrorLine(e, 'Couldn’t install plugin.', config?.locale);
  }
}

function openInstall(): void {
  installUrl.value = '';
  installFormError.value = '';
  installOpen.value = true;
}

function closeInstall(): void {
  installOpen.value = false;
  installUrl.value = '';
  installFormError.value = '';
}

/** The last CATALOG-INSTALL failure, shown as a persistent banner (toasts are
 *  fleeting; a filesystem/permissions error needs to stay on screen so the
 *  operator can read and act on it). The install-from-URL modal has its own
 *  in-dialog slot ({@link installFormError}) — this banner is for the
 *  modal-less card path, where nothing covers it. Cleared when an install
 *  starts or succeeds. */
const installError = ref<string | null>(null);

/** Record an install failure on both the persistent banner and a toast. */
function reportInstallError(e: unknown): void {
  const msg = installErrorMessage(e);
  installError.value = msg;
  toasts.error(msg);
}

async function submitInstall(): Promise<void> {
  // S-admin-026: the dialog owns its error. Reset at the top of every submit so
  // a re-attempt replaces the old line instead of stacking on it.
  installFormError.value = '';
  const url = installUrl.value.trim();
  // ui-admin-067: empty + URL-shape checks run HERE, before any POST — the
  // operator no longer pays a round-trip to learn the box was blank.
  if (!url) {
    installFormError.value = 'A plugin URL is required.';
    return;
  }
  if (!isValidUrl(url)) {
    installFormError.value = 'That does not look like a valid plugin URL (use https://…).';
    return;
  }
  installSubmitting.value = true;
  installError.value = null;
  try {
    // S-admin-003: the server queues the install (202 {job}) and the blocking
    // legs run on its worker seat, so the honest copy is "queued", not
    // "installed" — the plugin appears in the list only once the job lands.
    await api.install(url);
    toasts.success('Plugin install queued — it appears in the list once the server finishes installing.');
    closeInstall();
    await refreshAll();
  } catch (e) {
    // In-dialog slot + toast: the modal stays open on failure, so the line
    // persists exactly as long as the operator is looking at the form. The page
    // banner this used to write was invisible behind the open dialog's scrim.
    const msg = installErrorMessage(e);
    installFormError.value = msg;
    toasts.error(msg);
  } finally {
    installSubmitting.value = false;
  }
}

// ── Install from catalog ─────────────────────────────────────────────────────
/** Repo URL of the catalog plugin whose install is currently in flight. */
const installingRepo = ref<string | null>(null);

async function installFromCatalog(p: CatalogPlugin): Promise<void> {
  if (installingRepo.value !== null) return;
  installingRepo.value = p.repo;
  installError.value = null;
  try {
    // S-admin-003: `install` answers `202 {job}` — the download/Composer legs
    // run on the server's worker seat — so the copy says QUEUED, not
    // "installed" (which used to lie even before the async cure).
    await api.install(p.repo);
    toasts.success(`${p.title} install queued — it appears in the list once the server finishes installing.`);
    await refreshAll();
  } catch (e) {
    reportInstallError(e);
  } finally {
    installingRepo.value = null;
  }
}

// ── Catalog sources management ───────────────────────────────────────────────
const addSourceOpen = ref(false);
const newSourceUrl = ref('');
const addingSource = ref(false);
/**
 * The add-catalog dialog's own error line (S-admin-026, ui-admin-033): this
 * form used to be toast-only — the opposite mechanism of the hidden page
 * banner, same invisibility. Same clear-on-open/close/submit posture as
 * {@link installFormError}.
 */
const sourceFormError = ref('');
/** Source URL whose removal is in flight. */
const removingSource = ref<string | null>(null);

function openAddSource(): void {
  newSourceUrl.value = '';
  sourceFormError.value = '';
  addSourceOpen.value = true;
}

function closeAddSource(): void {
  addSourceOpen.value = false;
  newSourceUrl.value = '';
  sourceFormError.value = '';
}

async function submitAddSource(): Promise<void> {
  sourceFormError.value = '';
  const url = newSourceUrl.value.trim();
  // ui-admin-067: shape validation is shared with the install form and surfaces
  // in the dialog BEFORE the POST; the server's `plugin.catalog.url.invalid`
  // code stays as defense-in-depth for URLs that pass the client rule.
  if (!url) {
    sourceFormError.value = 'A catalog URL is required.';
    return;
  }
  if (!isValidUrl(url)) {
    sourceFormError.value = 'That catalog URL is not valid (use an http(s):// URL).';
    return;
  }
  addingSource.value = true;
  try {
    await api.addCatalogSource(url);
    toasts.success('Catalog added.');
    closeAddSource();
    await loadCatalog();
  } catch (e) {
    const code = pluginErrorCode(e);
    const msg =
      code === 'plugin.catalog.url.invalid'
        ? 'That catalog URL is not valid (use an http(s):// URL).'
        : wireErrorLine(e, 'Couldn’t add catalog.', config?.locale);
    sourceFormError.value = msg;
    toasts.error(msg);
  } finally {
    addingSource.value = false;
  }
}

async function removeCatalogSource(url: string): Promise<void> {
  if (removingSource.value !== null) return;
  removingSource.value = url;
  try {
    await api.removeCatalogSource(url);
    toasts.success('Catalog removed.');
    await loadCatalog();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t remove catalog.', config?.locale));
  } finally {
    removingSource.value = null;
  }
}

// ── Updates ──────────────────────────────────────────────────────────────────
/** Per-plugin update status keyed by manifest name (populated by `checkUpdates`). */
const updatesByName = ref<Record<string, PluginUpdate>>({});
/** True while the manual update check is in flight (drives the button spinner). */
const checkingUpdates = ref(false);
/** True while "Update all" is in flight. */
const updatingAll = ref(false);
/** Name of the plugin whose single-plugin update is currently in flight. */
const updatingName = ref<string | null>(null);
/** The auto-update toggle (loaded on mount, persisted on change). */
const autoUpdate = ref(false);
/** True while an auto-update PUT is in flight (ui-admin-049). */
const autoUpdateBusy = ref(false);

/** Count of installed plugins with an update available. */
const updateCount = computed(
  () => Object.values(updatesByName.value).filter((u) => u.update_available).length,
);

/** The update status for a plugin (only when an update is actually available). */
function updateFor(name: string): PluginUpdate | null {
  const u = updatesByName.value[name];
  return u && u.update_available ? u : null;
}

/** Index the update rows by name, keeping only the actionable (update-available) ones. */
function indexUpdates(updates: PluginUpdate[]): void {
  const map: Record<string, PluginUpdate> = {};
  for (const u of updates) {
    if (u && typeof u.name === 'string' && u.update_available) map[u.name] = u;
  }
  updatesByName.value = map;
}

/** Manually run the update check and summarise the result as a toast. */
async function checkForUpdates(): Promise<void> {
  if (checkingUpdates.value) return;
  checkingUpdates.value = true;
  try {
    const res = await api.checkUpdates();
    indexUpdates(res.updates);
    autoUpdate.value = res.auto_update;
    const n = updateCount.value;
    toasts.success(
      n > 0
        ? `${pluralCount(n, 'update', 'updates')} available.`
        : 'All plugins are up to date.',
    );
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t check for updates.', config?.locale));
  } finally {
    checkingUpdates.value = false;
  }
}

/**
 * Queue a single-plugin update, then refetch. The server answers `202 {job}`
 * (S-server-plugins-06): the download/Composer legs run on its worker seat, so
 * the copy says QUEUED and the update-available badge STAYS — clearing it here
 * would claim a freshness the job has not delivered yet. The next
 * {@link checkForUpdates} settles the badge against the installed truth.
 * The old inline 404/422 failure envelopes are gone with the queue — those
 * outcomes now surface as the job's terminal `failed` state (poll it with
 * {@link AdminPluginsApi.jobStatus}), not a code on this request.
 */
async function updatePlugin(plugin: Plugin): Promise<void> {
  if (updatingName.value !== null) return;
  updatingName.value = plugin.name;
  opError.value = null;
  try {
    await api.updatePlugin(plugin.name);
    toasts.success(`${plugin.name} update queued — re-check for updates once the server finishes.`);
    await refreshAll();
  } catch (e) {
    reportOpError(`Couldn’t update ${plugin.name}`, e, 'Couldn’t update plugin.');
  } finally {
    updatingName.value = null;
  }
}

/**
 * Queue the whole-fleet update as ONE job and refetch. Same law as
 * {@link updatePlugin}: the `{updated, failed}` summary the pre-async endpoint
 * returned inline now lands on the job's `result` once it reaches `done`; the
 * immediate re-check only mirrors what the server already has.
 */
async function updateAll(): Promise<void> {
  if (updatingAll.value) return;
  updatingAll.value = true;
  try {
    await api.updateAll();
    toasts.success('All available updates queued — re-check for updates once the server finishes.');
    await refreshAll();
  } catch (e) {
    toasts.error(wireErrorLine(e, 'Couldn’t apply updates.', config?.locale));
  } finally {
    updatingAll.value = false;
  }
}

/** Persist the auto-update toggle; revert the optimistic flip on failure. */
async function onToggleAutoUpdate(value: boolean): Promise<void> {
  // ui-admin-049: in-flight guard so a double-toggle cannot interleave two
  // PUTs (A/B can otherwise settle the boolean opposite to the server).
  // Precedent on/off guard: toggleEnabled.
  if (autoUpdateBusy.value) return;
  autoUpdateBusy.value = true;
  const previous = autoUpdate.value;
  autoUpdate.value = value;
  try {
    autoUpdate.value = await api.setAutoUpdate(value);
    toasts.success(value ? 'Auto-update enabled.' : 'Auto-update disabled.');
  } catch (e) {
    autoUpdate.value = previous;
    toasts.error(wireErrorLine(e, 'Couldn’t change auto-update.', config?.locale));
  } finally {
    autoUpdateBusy.value = false;
  }
}

// ── Lifecycle-action error banner ────────────────────────────────────────────
/**
 * The last enable/disable/update/uninstall failure, shown as a persistent
 * banner. A plugin that refuses to enable reports a real reason (missing API
 * key, an onEnable() error, an unresolvable entry class) that a fleeting toast
 * is too easy to miss — it needs to stay on screen so the operator can read and
 * act on it. `title` names what failed. Cleared when a new action starts.
 */
const opError = ref<{ title: string; message: string } | null>(null);

/** Record a lifecycle-action failure on both the persistent banner and a toast. */
function reportOpError(title: string, e: unknown, fallback: string): void {
  const message = wireErrorLine(e, fallback, config?.locale);
  opError.value = { title, message };
  toasts.error(message);
}

// ── Enable / disable ─────────────────────────────────────────────────────────
/** Name of the plugin whose enable/disable request + refetch is currently in flight. */
const togglingName = ref<string | null>(null);

async function toggleEnabled(plugin: Plugin, enabled: boolean): Promise<void> {
  // Ignore re-entrant toggles (rapid double-click) while one is in flight.
  if (togglingName.value !== null) return;
  togglingName.value = plugin.name;
  opError.value = null;
  try {
    if (enabled) {
      await api.enable(plugin.name);
      toasts.success(`${plugin.name} enabled.`);
    } else {
      await api.disable(plugin.name);
      toasts.success(`${plugin.name} disabled.`);
    }
    await refreshAll();
  } catch (e) {
    // The switch stays bound to the server's real enabled state (it never
    // flipped), so on failure it simply shows "off" again — the banner is what
    // tells the operator WHY. Enable errors carry the server's message
    // verbatim (e.g. "OMDb API key not configured", "entry class … could not
    // be resolved"), so surface it rather than a generic line.
    reportOpError(
      enabled ? `Couldn’t enable ${plugin.name}` : `Couldn’t disable ${plugin.name}`,
      e,
      'Couldn’t update plugin.',
    );
  } finally {
    togglingName.value = null;
  }
}

// ── Uninstall confirm ────────────────────────────────────────────────────────
const uninstalling = ref<Plugin | null>(null);
// admin-023: in-flight guard so a double-click cannot fire a second uninstall
// request while the first is still pending.
const uninstallConfirming = ref(false);

async function confirmUninstall(): Promise<void> {
  const target = uninstalling.value;
  if (!target || uninstallConfirming.value) return;
  uninstallConfirming.value = true;
  try {
    await api.uninstall(target.name);
    toasts.success(`${target.name} uninstalled.`);
    uninstalling.value = null;
    await refreshAll();
  } catch (e) {
    reportOpError(`Couldn’t uninstall ${target.name}`, e, 'Couldn’t uninstall plugin.');
    uninstalling.value = null;
  } finally {
    uninstallConfirming.value = false;
  }
}

// ── Configure modal ──────────────────────────────────────────────────────────
const configuring = ref<Plugin | null>(null);
const detail = ref<PluginDetail | null>(null);
const detailLoading = ref(false);
/**
 * Sequencing lane for the configure-modal load (admin-005). Switching from
 * plugin A to plugin B while A's GET is in flight must not let A's response
 * write detail/formValues under B's header, nor let A's rejection close B's
 * modal. The latest run owns the state and the spinner; stale continuations
 * are discarded by useSequencedFetch's generation counter.
 */
const configureFetch = useSequencedFetch();
const configSubmitting = ref(false);
/** Current form values, keyed by setting key. */
const formValues = ref<Record<string, unknown>>({});
/** The pristine values the form was seeded with (to detect what the admin changed). */
const pristineValues = ref<Record<string, unknown>>({});
/** Per-field validation errors from the last save attempt. */
const fieldErrors = ref<Record<string, string>>({});
/**
 * Modal-level save error. A toast is too fleeting to pair with per-field errors
 * rendered further down a long form, so a persistent banner points at them.
 */
const configError = ref<string | null>(null);
/**
 * Polite announcement for the Redirect-URL copy button. Clipboard success is
 * otherwise invisible to a screen-reader user (the toast is not in this modal's
 * live region), so the outcome is mirrored into a visually-hidden status node.
 */
const copyAnnouncement = ref('');
/**
 * Secret keys the admin has explicitly armed for removal.
 *
 * Secret inputs start blank and a blank field means "keep the stored value", so
 * clearing the box cannot express "delete this". This map is the explicit
 * opt-in: an armed key sends `''`, which the server persists as an empty secret
 * (it only skips a secret whose value is the mask sentinel).
 */
const secretRemoval = ref<Record<string, boolean>>({});

/**
 * The outcome of the last credential test, or `null` when there is none to show.
 *
 * Three tones, not two. `unsupported` is the `501 plugin.test_not_supported`
 * case — the plugin ships no `testCredentials()` method at all — which says
 * nothing about whether the credentials are good and must never be dressed up as
 * a failure; an admin who reads "test failed" next to a perfectly valid key will
 * go and replace it.
 */
const testResult = ref<{ tone: 'success' | 'failure' | 'unsupported'; message: string } | null>(
  null,
);
/** True while a credential test is in flight (drives the button's spinner). */
const testing = ref(false);

/**
 * Drop a stale test result.
 *
 * A PASS is only ever a statement about the exact values that were submitted, so
 * the moment the admin edits a field — or opens a different plugin — the result
 * on screen is describing credentials that are no longer the ones in the form.
 * Leaving it up would let a green "Credentials are valid" sit next to a freshly
 * mistyped API key.
 */
function clearTestResult(): void {
  testResult.value = null;
}

// Any edit to the form invalidates the result: the values, and the pending
// secret-removal intent (which changes what is submitted without touching an
// input's value on its way back — `cancelSecretRemoval` mutates only this map).
watch([formValues, secretRemoval], clearTestResult, { deep: true });

const configTitle = computed(() =>
  configuring.value ? `Configure — ${configuring.value.name}` : 'Configure plugin',
);

/** Ordered [key, descriptor] entries of the open plugin's settings schema. */
const schemaEntries = computed<Array<[string, PluginSettingDescriptor]>>(() =>
  detail.value ? Object.entries(detail.value.settings_schema) : [],
);

const hasSchema = computed(() => schemaEntries.value.length > 0);

/**
 * The plugin's OAuth redirect/callback URL, when the server reports one.
 *
 * `serializeDetail()` emits `redirect_url` for plugins that complete an OAuth
 * handshake (Trakt, Last.fm, …). The provider's own application settings need
 * that exact URL pasted in, and this modal is the only place an admin can read
 * it — so it renders verbatim with a copy affordance rather than being left for
 * the admin to reconstruct by hand.
 */
const redirectUrl = computed(() => detail.value?.redirect_url ?? '');

/** Copy the redirect URL, announcing the outcome politely as well as by toast. */
async function copyRedirectUrl(): Promise<void> {
  const url = redirectUrl.value;
  if (!url) return;
  try {
    await navigator.clipboard.writeText(url);
    copyAnnouncement.value = 'Redirect URL copied to clipboard.';
    toasts.success('Redirect URL copied to clipboard.');
  } catch {
    copyAnnouncement.value = 'Couldn’t copy the redirect URL. Copy it manually instead.';
    toasts.error('Couldn’t copy the redirect URL.');
  }
}

/** `id` of the status line describing a secret field, for `aria-describedby`. */
function secretStatusId(key: string): string {
  return `plugin-secret-status-${key}`;
}

/** True for the structured types whose control is a text box holding JSON. */
function isJsonType(descriptor: PluginSettingDescriptor): boolean {
  return descriptor.type === 'array' || descriptor.type === 'object';
}

/** The HTML input type for a non-secret descriptor. */
function inputType(descriptor: PluginSettingDescriptor): 'number' | 'text' {
  return descriptor.type === 'int' ||
    descriptor.type === 'integer' ||
    descriptor.type === 'number' ||
    descriptor.type === 'float'
    ? 'number'
    : 'text';
}

function isBool(descriptor: PluginSettingDescriptor): boolean {
  return descriptor.type === 'bool' || descriptor.type === 'boolean';
}

/** Coerce a stored/masked value into the form's initial control value. */
function seedValue(descriptor: PluginSettingDescriptor, stored: unknown): unknown {
  if (isBool(descriptor)) {
    return stored === true || stored === 1 || stored === '1' || stored === 'true';
  }
  if (descriptor.secret) {
    // Secret inputs ALWAYS start empty — we never prefill them with the masked
    // value (nor echo it back). Whether a secret is already stored is shown by
    // the `secret_status` line beside the field; leaving the box blank keeps the
    // stored value, typing replaces it. This removes the old `***`-round-trip
    // ambiguity where a set and an unset secret looked identical.
    return '';
  }
  if (stored === undefined || stored === null) {
    const fallback = descriptor.default !== undefined ? descriptor.default : '';
    return isJsonType(descriptor) && fallback !== '' ? JSON.stringify(fallback) : fallback;
  }
  // `array` / `object` have no dedicated control — they edit as JSON in a text
  // box, so the structured value is serialised on the way in and parsed on the
  // way out. Rendering the raw value would stringify it as `[object Object]`.
  if (isJsonType(descriptor) && typeof stored !== 'string') {
    return JSON.stringify(stored);
  }
  return stored;
}

/** The stored secret's set/length status for a field (null for non-secret / unknown). */
function secretStatusFor(key: string): PluginSecretStatus | null {
  const status = detail.value?.secret_status?.[key];
  return status ?? null;
}

/** A row of bullet dots ~matching a stored secret's length (capped so it never overflows). */
function secretDots(length: number): string {
  return '•'.repeat(Math.max(1, Math.min(length, 32)));
}

/** True while `key` is armed to have its stored secret cleared on the next save. */
function isRemovingSecret(key: string): boolean {
  return secretRemoval.value[key] === true;
}

/**
 * Whether to offer a Remove control for a secret field.
 *
 * Offered unless the server positively reports the secret as unset — there is
 * nothing to remove then. A server too old to send `secret_status` reports
 * `null` (unknown), where the control MUST stay available: that admin may well
 * have a stored value and would otherwise have no way to clear it.
 */
function canRemoveSecret(key: string, descriptor: PluginSettingDescriptor): boolean {
  return descriptor.secret && secretStatusFor(key)?.set !== false;
}

/**
 * Arm a secret for removal. Also drops any half-typed replacement, so the field
 * cannot both "be removed" and "carry a new value" — the two intents are
 * mutually exclusive and the last one clicked wins.
 */
function requestSecretRemoval(key: string): void {
  secretRemoval.value[key] = true;
  formValues.value[key] = '';
}

/** Disarm a pending removal, returning the field to "leave the stored value alone". */
function cancelSecretRemoval(key: string): void {
  delete secretRemoval.value[key];
}

/** Human hint for a field's declared default, or null when there is none / it is empty. */
function defaultHint(descriptor: PluginSettingDescriptor): string | null {
  if (descriptor.secret) return null; // never surface a secret default
  if (!('default' in descriptor)) return null;
  const d = descriptor.default;
  if (d === null || d === undefined || d === '') return null;
  if (typeof d === 'boolean') return d ? 'on' : 'off';
  return String(d);
}

/** Anchor text for a field's help link. */
function linkText(descriptor: PluginSettingDescriptor): string {
  return descriptor.link_text && descriptor.link_text.trim() !== ''
    ? descriptor.link_text
    : 'Where to get this';
}

/**
 * A field's help links for {@link HelpText}. `link_text` is independently
 * optional — the manifest and the server's field-help overlay each supply either
 * key on its own — so a link with no anchor text must still render (under
 * {@link linkText}'s default) rather than being silently dropped.
 */
function helpLinks(descriptor: PluginSettingDescriptor): Array<{ text: string; url: string }> | undefined {
  if (!descriptor.link) return undefined;
  return [{ text: linkText(descriptor), url: descriptor.link }];
}

async function openConfigure(plugin: Plugin): Promise<void> {
  configuring.value = plugin;
  detail.value = null;
  formValues.value = {};
  pristineValues.value = {};
  fieldErrors.value = {};
  configError.value = null;
  copyAnnouncement.value = '';
  secretRemoval.value = {};
  clearTestResult();
  detailLoading.value = true;
  // admin-005: route the load through the sequencing lane so a superseded
  // request (admin opened plugin A, then switched to B before A answered)
  // discards its own continuation instead of corrupting the fresh view.
  await configureFetch.run(async () => api.get(plugin.name), {
    apply: (d) => {
      detail.value = d;
      const values: Record<string, unknown> = {};
      for (const [key, descriptor] of Object.entries(d.settings_schema)) {
        values[key] = seedValue(descriptor, d.settings[key]);
      }
      formValues.value = values;
      pristineValues.value = { ...values };
    },
    fail: (e) => {
      toasts.error(wireErrorLine(e, 'Couldn’t load plugin settings.', config?.locale));
      configuring.value = null;
    },
    settle: () => {
      detailLoading.value = false;
    },
  });
}

function closeConfigure(): void {
  configuring.value = null;
  detail.value = null;
  formValues.value = {};
  pristineValues.value = {};
  fieldErrors.value = {};
  configError.value = null;
  copyAnnouncement.value = '';
  secretRemoval.value = {};
  clearTestResult();
}

/**
 * Build the settings payload: every key whose value changed from its pristine
 * seed. Secret fields always start EMPTY, so a blank secret is left out — the
 * server preserves the stored value — and a secret is only sent when the admin
 * actually types one (which then replaces the stored value). Booleans/ints are
 * coerced to their canonical JS type so the server's type validation passes.
 */
function buildChangedSettings(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!detail.value) return out;
  for (const [key, descriptor] of Object.entries(detail.value.settings_schema)) {
    const current = formValues.value[key];
    if (descriptor.secret) {
      // An explicit removal wins over everything: `''` is what clears it.
      if (isRemovingSecret(key)) {
        out[key] = '';
        continue;
      }
      // Blank → keep the stored secret; only a typed value is sent.
      if (current === '' || current === null || current === undefined) continue;
      out[key] = current;
      continue;
    }
    const pristine = pristineValues.value[key];
    if (current === pristine) continue; // untouched
    out[key] = coerceOutgoing(descriptor, current);
  }
  return out;
}

/**
 * Coerce one changed control value into the type the server validates against.
 *
 * A cleared optional field becomes `null` rather than `''`: an empty string is a
 * value, and only `null` expresses "unset" to the server. Booleans are already
 * real booleans (the `Switch` emits one); numbers are parsed; `array`/`object`
 * are parsed back out of their JSON text box, falling back to the raw string so
 * a syntax slip surfaces as the server's validation error rather than being
 * silently swallowed here.
 */
function coerceOutgoing(descriptor: PluginSettingDescriptor, current: unknown): unknown {
  if (isBool(descriptor)) return current === true;
  if (current === '' || current === null || current === undefined) return null;
  if (inputType(descriptor) === 'number') return Number(current);
  if (isJsonType(descriptor)) {
    try {
      return JSON.parse(String(current));
    } catch {
      return current;
    }
  }
  return current;
}

async function submitConfigure(): Promise<void> {
  const plugin = configuring.value;
  if (!plugin) return;
  fieldErrors.value = {};
  configError.value = null;
  const changed = buildChangedSettings();
  if (Object.keys(changed).length === 0) {
    toasts.success('No changes to save.');
    closeConfigure();
    return;
  }
  configSubmitting.value = true;
  try {
    await api.updateSettings(plugin.name, changed);
    toasts.success('Settings saved.');
    closeConfigure();
    await refreshAll();
  } catch (e) {
    const errors = pluginValidationErrors(e);
    if (Object.keys(errors).length > 0) {
      fieldErrors.value = errors;
      // A banner as well as the toast: the offending field may be scrolled well
      // out of view in a long schema, and a toast is gone before it is found.
      // The banner names the fields through the catalog's ONE canonical fix
      // template (ui-admin-060: this was a fourth near-duplicate phrasing).
      // `errors` is raw wire data (`pluginValidationErrors` forwards
      // `body.errors` unfiltered), so a plugin can name a key its own declared
      // schema does not carry. Read the label optionally: a bare index answers
      // `undefined`, and `.label` on it throws INSIDE this catch block — which
      // would leave the operator with no banner at all and make the `|| key`
      // fallback unreachable.
      const names = Object.keys(errors)
        .map(key => detail.value?.settings_schema[key]?.label || key)
        .join(', ');
      configError.value = t('admin.fixBeforeSaving', { keys: names });
      toasts.error('Some settings could not be saved — check the highlighted fields.');
    } else {
      configError.value = wireErrorLine(e, 'Couldn’t save settings.', config?.locale);
      toasts.error(configError.value);
    }
  } finally {
    configSubmitting.value = false;
  }
}

/**
 * What a credential test would submit *right now*, reduced to a string: the
 * plugin it is aimed at plus the exact payload {@link buildChangedSettings}
 * builds for it. Two equal fingerprints mean the identical request would go over
 * the wire, which makes this the narrowest thing that still answers "is the
 * answer I am about to show still an answer about the values on screen?".
 *
 * The plugin NAME is part of the pair, not just the settings: an untouched form
 * fingerprints to `{}` on every plugin, so a payload-only fingerprint would let
 * anidb's verdict land under mal's header.
 *
 * The payload rather than the raw `formValues`, because the payload is what was
 * tested. An edit that nets out to the same submitted values (typing a key, then
 * deleting it) genuinely leaves the verdict true, and invalidating that would
 * teach admins to distrust a working guard.
 */
function credentialTestFingerprint(): string {
  return JSON.stringify([configuring.value?.name ?? null, buildChangedSettings()]);
}

/**
 * Test the credentials currently in the form against the provider, without
 * saving them.
 *
 * The payload is {@link buildChangedSettings} — the SAME map a save would send,
 * deliberately, so the two can never disagree about what "the current settings"
 * are. In particular it carries a newly-typed secret but OMITS an untouched one
 * rather than sending the `***` mask sentinel, which the plugin would otherwise
 * dutifully test as if it were the API key. The server has already instantiated
 * the plugin with its persisted settings, so an omitted secret is still the one
 * under test; testing without editing anything therefore tests what is stored.
 *
 * The verdict is fingerprinted against the form (ui-admin-016). The payload is
 * built at send time and the answer arrives later, and {@link clearTestResult}'s
 * watch fires on the EDIT — i.e. while there is nothing on screen to clear yet —
 * so a setting changed while the request is in flight would otherwise get its
 * stamp anyway, re-creating by ordering the exact stale verdict §6.2 #18 exists
 * to prevent. Capture {@link credentialTestFingerprint} before the POST and drop
 * the verdict on arrival if it moved while the request was airborne.
 *
 * Nothing here logs the response. A plugin's message can quote a request URI
 * containing the key it was handed — the server scrubs the submitted values back
 * out before replying, and that guarantee is worth nothing if the client turns
 * around and writes the message to the console.
 */
async function testCredentials(): Promise<void> {
  const plugin = configuring.value;
  if (!plugin || testing.value) return;
  clearTestResult();
  testing.value = true;
  const fingerprint = credentialTestFingerprint();
  // The ONE stamp site: a verdict reaches the screen only if the form still
  // fingerprints the way it did when the request went out. Every branch builds
  // its verdict through here, so the in-flight guard cannot drift apart from a
  // branch — or be deleted for just one of them.
  const stamp = (verdict: { tone: 'success' | 'failure' | 'unsupported'; message: string }): void => {
    if (credentialTestFingerprint() === fingerprint) testResult.value = verdict;
  };
  try {
    const result = await api.testCredentials(plugin.name, buildChangedSettings());
    stamp({
      tone: result.success ? 'success' : 'failure',
      message: result.message || (result.success ? 'Credentials are valid.' : 'Credentials were rejected.'),
    });
  } catch (e) {
    // 501: the plugin implements no testCredentials() method. Not a failed test
    // — there was no test — so it gets its own neutral tone and no error toast.
    if (pluginErrorCode(e) === 'plugin.test_not_supported' || (e instanceof ApiError && e.status === 501)) {
      stamp({
        tone: 'unsupported',
        message: 'This plugin does not support testing credentials.',
      });
    } else {
      // A FAILURE describes the submitted values just as precisely as a PASS
      // does, so it is dropped on the same terms: "Failed" stamped against a key
      // the admin has since corrected sends them off to regenerate a credential
      // that is fine.
      stamp({
        tone: 'failure',
        message: wireErrorLine(e, 'Couldn’t run the credential test.', config?.locale),
      });
    }
  } finally {
    testing.value = false;
  }
}

/** Load the auto-update flag on mount; a failure is non-fatal (leave it off). */
async function loadAutoUpdate(): Promise<void> {
  try {
    autoUpdate.value = await api.getAutoUpdate();
  } catch {
    // Non-fatal: the rest of the page works without the auto-update flag.
  }
}

onMounted(() => {
  void loadPlugins();
  void loadCatalog();
  void loadAutoUpdate();
  void loadChannel();
});
</script>

<template>
  <section class="admin-plugins" aria-labelledby="plugins-heading">
    <header class="admin-plugins__head">
      <h1 id="plugins-heading" class="admin-plugins__title">Plugins</h1>
      <div class="admin-plugins__head-actions">
        <Switch
          :model-value="autoUpdate"
          :disabled="autoUpdateBusy"
          label="Auto-update"
          aria-label="Toggle automatic plugin updates"
          @update:model-value="onToggleAutoUpdate"
        />
        <span class="admin-plugins__head-spacer" />
        <Button
          variant="ghost"
          size="sm"
          left-icon="rewind"
          :loading="checkingUpdates"
          @click="checkForUpdates"
        >
          Check for updates
        </Button>
        <Button
          v-if="updateCount > 0"
          variant="solid"
          size="sm"
          left-icon="forward"
          :loading="updatingAll"
          @click="updateAll"
        >
          Update all ({{ updateCount }})
        </Button>
        <Button variant="ghost" size="sm" left-icon="plus" @click="openAddSource">Add catalog</Button>
        <Button variant="solid" size="sm" left-icon="plus" @click="openInstall">Install from URL</Button>
      </div>
    </header>

    <PageHint :links="adminPageHelp.plugins.links" :details="adminPageHelp.plugins.details">
      Extend Phlix with add-ons from the plugin catalog. On each catalog plugin, toggle its switch
      to <strong>enable/disable</strong> it, <strong>Install</strong> or <strong>Uninstall</strong>
      it, <strong>Configure</strong> its settings, or <strong>Update</strong> when a new version is
      out. Up top, <strong>Check for updates</strong> refreshes availability,
      <strong>Update all</strong> upgrades everything at once, <strong>Auto-update</strong> keeps
      plugins current automatically, and <strong>Add catalog</strong> /
      <strong>Install from URL</strong> pull in sources or plugins from outside the default catalog.
    </PageHint>

    <!-- Catalog sources bar -->
    <div class="admin-plugins__sources" aria-label="Catalog sources">
      <span class="admin-plugins__sources-label">Catalogs</span>
      <Badge v-for="src in catalog.sources" :key="src" tone="neutral">
        <a class="admin-plugins__source-link" :href="safeHref(src)" target="_blank" rel="noopener noreferrer">
          {{ sourceLabel(src) }}
        </a>
        <button
          v-if="src !== catalog.default_source"
          type="button"
          class="admin-plugins__source-remove"
          :disabled="removingSource === src"
          :aria-label="`Remove catalog ${sourceLabel(src)}`"
          @click="removeCatalogSource(src)"
        >
          ×
        </button>
      </Badge>
    </div>

    <!-- Catalog release channel (S27). `Stable` is the default; `Dev` is clearly
         marked opt-in / advanced with the server-authored warning that it tracks
         the moving `master` branch (discovery only — every install is still gated
         by its pinned commit + artifact checksum). -->
    <div
      v-if="channelOptions.length > 0"
      class="admin-plugins__channel"
      role="group"
      aria-label="Catalog release channel"
    >
      <div class="admin-plugins__channel-row">
        <span class="admin-plugins__channel-label">Catalog channel</span>
        <Select
          :model-value="channel"
          :options="channelSelectOptions"
          :disabled="channelSaving"
          label="Catalog channel"
          class="admin-plugins__channel-select"
          @update:model-value="onSelectChannel"
        />
        <Badge v-if="selectedChannelOption?.advanced" tone="warning">Opt-in · advanced</Badge>
      </div>
      <p
        v-if="selectedChannelOption?.description"
        class="admin-plugins__channel-desc"
        :class="{ 'is-advanced': selectedChannelOption.advanced }"
      >
        <Icon
          v-if="selectedChannelOption.advanced"
          name="alert"
          class="admin-plugins__channel-desc-icon"
        />
        <span>{{ selectedChannelOption.description }}</span>
      </p>
    </div>

    <!-- Persistent install-failure banner (a fleeting toast is easy to miss;
         a permissions/filesystem error needs to stay readable). -->
    <div v-if="installError" class="admin-plugins__install-error" role="alert">
      <Icon name="alert" class="admin-plugins__install-error-icon" />
      <div class="admin-plugins__install-error-body">
        <strong>Couldn’t install the plugin.</strong>
        <span>{{ installError }}</span>
      </div>
      <button
        type="button"
        class="admin-plugins__install-error-dismiss"
        aria-label="Dismiss"
        @click="installError = null"
      >
        ×
      </button>
    </div>

    <!-- Persistent lifecycle-action (enable/disable/update/uninstall) failure
         banner. Enabling can fail for a real, actionable reason (missing API
         key, a plugin onEnable() error) that the operator MUST see — a toast
         alone is too easy to miss. -->
    <div v-if="opError" class="admin-plugins__install-error" role="alert">
      <Icon name="alert" class="admin-plugins__install-error-icon" />
      <div class="admin-plugins__install-error-body">
        <strong>{{ opError.title }}.</strong>
        <span>{{ opError.message }}</span>
      </div>
      <button
        type="button"
        class="admin-plugins__install-error-dismiss"
        aria-label="Dismiss"
        @click="opError = null"
      >
        ×
      </button>
    </div>

    <!-- Catalog browse -->
    <div v-if="catalogLoading" class="admin-plugins__skel"><Skeleton variant="text" :lines="5" /></div>
    <template v-else>
      <p
        v-for="err in catalog.errors"
        :key="err.source"
        class="admin-plugins__catalog-error"
        role="alert"
      >
        Couldn’t load catalog <strong>{{ sourceLabel(err.source) }}</strong> — {{ err.error }}
      </p>

      <!-- S-admin-044: search box above the grid it narrows — it only makes
           sense once there is a catalog to narrow, so it sits inside the
           loaded branch and hides with the grid's own empty states. -->
      <label v-if="catalogPlugins.length > 0" class="admin-plugins__field admin-plugins__search">
        <span class="admin-plugins__label">Search catalog</span>
        <input
          v-model="catalogSearch"
          type="search"
          class="admin-plugins__input"
          data-testid="plugins-catalog-search"
          autocomplete="off"
          placeholder="Filter by title, name, description or tag…"
        />
      </label>

      <EmptyState
        v-if="catalogPlugins.length === 0 && catalog.errors.length === 0"
        icon="settings"
        title="No plugins in the catalog"
        description="Add a catalog source or install a plugin directly from its URL."
      >
        <template #actions>
          <Button variant="solid" size="sm" left-icon="plus" @click="openInstall">Install from URL</Button>
        </template>
      </EmptyState>

      <!-- S-admin-044: a search that filters away the WHOLE catalog is an
           empty RESULT, not an empty catalog — the state above would tell the
           admin to add a source they already have. Only a filtered-away
           non-empty catalog gets this state (same law as the LogsPage
           filter-empty pane). -->
      <EmptyState
        v-else-if="catalogPlugins.length > 0 && filteredCatalogPlugins.length === 0"
        icon="search"
        title="No plugins match your search"
        description="Nothing in the loaded catalogs matches that filter."
      >
        <template #actions>
          <Button variant="solid" size="sm" @click="catalogSearch = ''">Clear search</Button>
        </template>
      </EmptyState>

      <ul v-else class="admin-plugins__grid" aria-label="Catalog plugins">
        <li v-for="p in filteredCatalogPlugins" :key="p.name" class="admin-plugins__card">
          <div class="admin-plugins__card-head">
            <h3 class="admin-plugins__card-title">{{ p.title }}</h3>
            <div class="admin-plugins__card-badges">
              <Badge v-if="p.type" tone="info">{{ p.type }}</Badge>
              <Badge v-if="p.installed" tone="success">Installed</Badge>
              <Badge v-if="updateFor(p.name)" tone="warning" class="admin-plugins__update-badge">
                Update → v{{ updateFor(p.name)?.latest_version }}
              </Badge>
            </div>
          </div>
          <p v-if="p.summary || p.description" class="admin-plugins__card-summary">
            {{ p.summary || p.description }}
          </p>
          <p
            v-if="p.type === 'ui-theme' && p.installed && p.enabled"
            class="admin-plugins__card-theme-note"
          >
            Theme plugins appear under Settings → Appearance for each signed-in
            user — enabling one here does not change anyone's theme.
          </p>
          <div v-if="p.tags.length" class="admin-plugins__card-tags">
            <span v-for="tag in p.tags" :key="tag" class="admin-plugins__tag">{{ tag }}</span>
          </div>
          <div class="admin-plugins__card-actions">
            <template v-if="p.installed">
              <Switch
                :model-value="p.enabled"
                :label="p.enabled ? 'Enabled' : 'Disabled'"
                :aria-label="`Toggle ${p.title}`"
                :disabled="togglingName === p.name"
                @update:model-value="(v) => toggleEnabled(asPlugin(p), v)"
              />
              <span class="admin-plugins__card-spacer" />
              <Button
                v-if="updateFor(p.name)"
                variant="solid"
                size="sm"
                left-icon="forward"
                :loading="updatingName === p.name"
                :aria-label="`Update ${p.title}`"
                @click="updatePlugin(asPlugin(p))"
              >
                Update
              </Button>
              <Button variant="ghost" size="sm" :aria-label="`Configure ${p.title}`" @click="openConfigure(asPlugin(p))">
                Configure
              </Button>
              <Button variant="ghost" size="sm" :aria-label="`Uninstall ${p.title}`" @click="uninstalling = asPlugin(p)">
                Uninstall
              </Button>
            </template>
            <template v-else>
              <Button
                variant="solid"
                size="sm"
                left-icon="plus"
                :loading="installingRepo === p.repo"
                :aria-label="`Install ${p.title}`"
                @click="installFromCatalog(p)"
              >
                Install
              </Button>
              <span class="admin-plugins__card-spacer" />
              <a class="admin-plugins__repo-link" :href="safeHref(p.repo)" target="_blank" rel="noopener noreferrer">Repo ↗</a>
            </template>
          </div>
        </li>
      </ul>
    </template>

    <!-- Other installed plugins (not in any catalog) -->
    <section v-if="orphanPlugins.length" class="admin-plugins__orphans" aria-labelledby="orphans-heading">
      <h2 id="orphans-heading" class="admin-plugins__subtitle">Other installed plugins</h2>
      <p class="admin-plugins__subnote">Installed directly from a URL and not listed in any catalog.</p>
      <div class="admin__table-wrap">
        <table class="admin-plugins__table" aria-label="Other installed plugins">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Version</th>
              <th scope="col">Type</th>
              <th scope="col">Enabled</th>
              <th scope="col" class="admin-plugins__actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="plugin in orphanPlugins" :key="plugin.name">
              <td>{{ plugin.name }}</td>
              <td class="admin-plugins__mono">
                {{ plugin.version }}
                <Badge v-if="updateFor(plugin.name)" tone="warning" class="admin-plugins__update-badge">
                  → v{{ updateFor(plugin.name)?.latest_version }}
                </Badge>
              </td>
              <td><Badge tone="info">{{ plugin.type }}</Badge></td>
              <td>
                <Switch
                  :model-value="plugin.enabled"
                  :label="plugin.enabled ? 'Enabled' : 'Disabled'"
                  :aria-label="`Toggle ${plugin.name}`"
                  :disabled="togglingName === plugin.name"
                  @update:model-value="(v) => toggleEnabled(plugin, v)"
                />
              </td>
              <td>
                <div class="admin-plugins__actions">
                  <Button
                    v-if="updateFor(plugin.name)"
                    variant="solid"
                    size="sm"
                    left-icon="forward"
                    :loading="updatingName === plugin.name"
                    :aria-label="`Update ${plugin.name}`"
                    @click="updatePlugin(plugin)"
                  >
                    Update
                  </Button>
                  <Button variant="ghost" size="sm" :aria-label="`Configure ${plugin.name}`" @click="openConfigure(plugin)">
                    Configure
                  </Button>
                  <Button variant="ghost" size="sm" :aria-label="`Uninstall ${plugin.name}`" @click="uninstalling = plugin">
                    Uninstall
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- list-load error (installed list) -->
    <EmptyState
      v-if="error && !loading"
      icon="alert"
      title="Couldn’t load installed plugins"
      :description="error"
      role="alert">
      <template #actions>
        <Button variant="solid" size="sm" left-icon="rewind" @click="loadPlugins">Retry</Button>
      </template>
    </EmptyState>

    <!-- Install-from-URL modal -->
    <Modal v-model="installOpen" title="Install from URL" @close="closeInstall">
      <form class="admin-plugins__form" @submit.prevent="submitInstall">
        <label class="admin-plugins__field">
          <span class="admin-plugins__label">Plugin URL</span>
          <input
            v-model="installUrl"
            type="url"
            class="admin-plugins__input"
            autocomplete="off"
            placeholder="https://github.com/owner/phlix-plugin-name"
            required
          />
          <span class="admin-plugins__hint">
            A plugin archive or git repository URL to download and install.
          </span>
        </label>
        <!-- S-admin-026: the form's error slot — inside the dialog, so the
             scrim cannot hide it (WebhooksPage formError idiom). -->
        <p v-if="installFormError" class="admin-plugins__error" role="alert">{{ installFormError }}</p>
      </form>
      <template #footer>
        <Button variant="ghost" size="sm" @click="closeInstall">Cancel</Button>
        <Button variant="solid" size="sm" :loading="installSubmitting" @click="submitInstall">Install</Button>
      </template>
    </Modal>

    <!-- Add-catalog modal -->
    <Modal v-model="addSourceOpen" title="Add catalog" @close="closeAddSource">
      <form class="admin-plugins__form" @submit.prevent="submitAddSource">
        <label class="admin-plugins__field">
          <span class="admin-plugins__label">Catalog URL</span>
          <input
            v-model="newSourceUrl"
            type="url"
            class="admin-plugins__input"
            autocomplete="off"
            placeholder="https://github.com/owner/phlix-plugins"
            required
          />
          <span class="admin-plugins__hint">
            A repository (or direct <code>plugins.json</code> URL) listing installable plugins.
          </span>
        </label>
        <!-- S-admin-026: in-dialog error slot, same idiom as the install form. -->
        <p v-if="sourceFormError" class="admin-plugins__error" role="alert">{{ sourceFormError }}</p>
      </form>
      <template #footer>
        <Button variant="ghost" size="sm" @click="closeAddSource">Cancel</Button>
        <Button variant="solid" size="sm" :loading="addingSource" @click="submitAddSource">Add</Button>
      </template>
    </Modal>

    <!-- Uninstall confirm modal -->
    <Modal
      :model-value="uninstalling !== null"
      title="Uninstall plugin"
      size="sm"
      @update:model-value="uninstalling = null"
    >
      <p>
        Uninstall <strong>{{ uninstalling?.name }}</strong>? This removes the plugin and its
        settings and cannot be undone.
      </p>
      <template #footer>
        <Button variant="ghost" size="sm" @click="uninstalling = null">Cancel</Button>
        <Button variant="danger" size="sm" :loading="uninstallConfirming" @click="confirmUninstall">Uninstall</Button>
      </template>
    </Modal>

    <!-- Configure modal -->
    <Modal
      :model-value="configuring !== null"
      :title="configTitle"
      size="xl"
      @update:model-value="closeConfigure"
    >
      <div v-if="detailLoading" class="admin-plugins__skel"><Skeleton variant="text" :lines="4" /></div>
      <div v-else class="admin-plugins__config-body" aria-live="polite">
        <!--
          OAuth redirect/callback URL. Scrobbler-style plugins cannot be
          authorized until this exact string is pasted into the provider's own
          app configuration, and this is the only place it is surfaced — so it
          renders above the form whether or not the plugin has settings.
        -->
        <div v-if="redirectUrl" class="admin-plugins__redirect">
          <span :id="`plugin-redirect-url-${configuring?.name}`" class="admin-plugins__label">
            Redirect URL
          </span>
          <div class="admin-plugins__redirect-row">
            <code class="admin-plugins__redirect-value">{{ redirectUrl }}</code>
            <Button
              variant="outline"
              size="sm"
              :aria-label="`Copy the redirect URL for ${configuring?.name}`"
              @click="copyRedirectUrl"
            >
              Copy
            </Button>
          </div>
          <span class="admin-plugins__hint">
            Paste this into the provider's application settings to complete the connection.
          </span>
          <span class="admin-plugins__visually-hidden" role="status">{{ copyAnnouncement }}</span>
        </div>

        <EmptyState
          v-if="!hasSchema"
          icon="settings"
          title="No configurable settings"
          description="This plugin does not expose any settings."
        />
        <form v-else class="admin-plugins__form" @submit.prevent="submitConfigure">
          <div v-if="configError" class="admin-plugins__config-error" role="alert">
            {{ configError }}
          </div>
          <div v-for="[key, descriptor] in schemaEntries" :key="key" class="admin-plugins__field">
            <!-- Boolean → Switch -->
            <template v-if="descriptor.type === 'bool' || descriptor.type === 'boolean'">
              <Switch
                :model-value="formValues[key] === true"
                :label="descriptor.label || key"
                @update:model-value="(v) => (formValues[key] = v)"
              />
            </template>
            <!-- string / number → labelled input -->
            <template v-else>
              <label :for="`plugin-setting-${key}`" class="admin-plugins__label">
                {{ descriptor.label || key }}
                <span
                  v-if="descriptor.required"
                  class="admin-plugins__req"
                  aria-hidden="true"
                  title="Required"
                >*</span>
                <span v-else class="admin-plugins__optional">optional</span>
              </label>
              <div class="admin-plugins__secret-row">
                <input
                  :id="`plugin-setting-${key}`"
                  v-model="formValues[key]"
                  :type="descriptor.secret ? 'password' : inputType(descriptor)"
                  class="admin-plugins__input"
                  :class="{ 'is-invalid': fieldErrors[key] }"
                  :autocomplete="descriptor.secret ? 'new-password' : 'off'"
                  :data-lpignore="descriptor.secret ? 'true' : undefined"
                  :data-1p-ignore="descriptor.secret ? '' : undefined"
                  :data-bwignore="descriptor.secret ? '' : undefined"
                  :data-form-type="descriptor.secret ? 'other' : undefined"
                  :placeholder="
                    descriptor.secret
                      ? isRemovingSecret(key)
                        ? 'Will be removed on save'
                        : secretStatusFor(key) === null
                          ? 'Leave blank to keep whatever is stored'
                          : secretStatusFor(key)?.set
                            ? 'Leave blank to keep the current value'
                            : 'Not set — enter a value'
                      : undefined
                  "
                  :disabled="descriptor.secret && isRemovingSecret(key)"
                  :aria-describedby="descriptor.secret ? secretStatusId(key) : undefined"
                  :aria-invalid="fieldErrors[key] ? 'true' : undefined"
                />
                <Button
                  v-if="descriptor.secret && isRemovingSecret(key)"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Keep the stored ${descriptor.label || key}`"
                  @click="cancelSecretRemoval(key)"
                >
                  Undo
                </Button>
                <Button
                  v-else-if="canRemoveSecret(key, descriptor)"
                  variant="ghost"
                  size="sm"
                  :aria-label="`Remove the stored ${descriptor.label || key}`"
                  @click="requestSecretRemoval(key)"
                >
                  Remove
                </Button>
              </div>
              <!--
                Secret status. Three states, not two: a server too old to emit
                `secret_status` reports UNKNOWN, and claiming "Not set" there
                would invite an admin to overwrite a perfectly good secret
                believing none was stored.
              -->
              <span
                v-if="descriptor.secret"
                :id="secretStatusId(key)"
                class="admin-plugins__secret-status"
                :class="{ 'is-set': secretStatusFor(key)?.set }"
              >
                <template v-if="isRemovingSecret(key)">
                  <Badge tone="warning" class="admin-plugins__secret-state">Will be removed</Badge>
                  The stored value will be deleted when you save. Undo to keep it.
                </template>
                <template v-else-if="secretStatusFor(key) === null">
                  <Badge tone="neutral" class="admin-plugins__secret-state">Unknown</Badge>
                  This server did not report whether a value is stored. Type a new one to replace
                  whatever is there; leave it blank to keep it.
                </template>
                <template v-else-if="secretStatusFor(key)?.set">
                  <Badge tone="success" class="admin-plugins__secret-state">Configured</Badge>
                  <span class="admin-plugins__secret-dots" aria-hidden="true">{{
                    secretDots(secretStatusFor(key)?.length ?? 0)
                  }}</span>
                  Currently set ({{ secretStatusFor(key)?.length }} characters) — leave blank to keep it.
                </template>
                <template v-else>
                  <Badge tone="neutral" class="admin-plugins__secret-state">Not set</Badge>
                  No value is stored yet.
                </template>
              </span>
            </template>
            <HelpText
              v-if="descriptor.description || descriptor.link"
              :text="descriptor.description"
              :links="helpLinks(descriptor)"
            />
            <span v-if="defaultHint(descriptor)" class="admin-plugins__hint admin-plugins__default-hint">
              Default: <code>{{ defaultHint(descriptor) }}</code>
            </span>
            <span v-if="fieldErrors[key]" class="admin-plugins__error" role="alert">
              {{ fieldErrors[key] }}
            </span>
          </div>
          <!--
            The credential-test outcome. It lives INSIDE `.admin-plugins__config-body`
            so the modal's existing `aria-live="polite"` announces it — a second
            live region here would make the two compete. It sits at the end of the
            form, directly above the footer's Test button, so the result is next
            to the control that produced it.
          -->
          <div
            v-if="testResult"
            class="admin-plugins__test-result"
            :class="`admin-plugins__test-result--${testResult.tone}`"
          >
            <Badge
              :tone="testResult.tone === 'success' ? 'success' : testResult.tone === 'failure' ? 'error' : 'neutral'"
              class="admin-plugins__test-state"
            >
              {{
                testResult.tone === 'success'
                  ? 'Passed'
                  : testResult.tone === 'failure'
                    ? 'Failed'
                    : 'Not supported'
              }}
            </Badge>
            {{ testResult.message }}
          </div>
        </form>
      </div>
      <template #footer>
        <Button variant="ghost" size="sm" @click="closeConfigure">Cancel</Button>
        <Button
          v-if="hasSchema"
          variant="outline"
          size="sm"
          :loading="testing"
          :disabled="testing || configSubmitting"
          :aria-label="`Test the credentials for ${configuring?.name}`"
          @click="testCredentials"
        >
          Test credentials
        </Button>
        <Button v-if="hasSchema" variant="solid" size="sm" :loading="configSubmitting" @click="submitConfigure">
          Save
        </Button>
      </template>
    </Modal>
  </section>
</template>

<style scoped>
.admin-plugins {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-6);
}
.admin-plugins__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}
.admin-plugins__head-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
/* Pushes the install/catalog actions apart from the auto-update toggle on a
   single row; collapses harmlessly once the actions wrap. */
.admin-plugins__head-spacer {
  width: var(--space-2);
}
.admin-plugins__title {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-tight);
  color: var(--text);
}
.admin-plugins__skel {
  padding-block: var(--space-2);
}

/* Sources bar */
.admin-plugins__sources {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
}
.admin-plugins__sources-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-plugins__source-link {
  color: inherit;
  text-decoration: none;
}
.admin-plugins__source-link:hover {
  text-decoration: underline;
}
.admin-plugins__source-remove {
  margin-inline-start: var(--space-1);
  padding: 0 0.25rem;
  border: none;
  background: transparent;
  color: var(--text-subtle);
  font-size: var(--text-sm);
  line-height: 1;
  cursor: pointer;
  border-radius: var(--radius-sm);
}
.admin-plugins__source-remove:hover:not(:disabled) {
  color: var(--danger, #e5484d);
}
.admin-plugins__source-remove:disabled {
  opacity: 0.5;
  cursor: progress;
}

/* Catalog release channel (S27) */
.admin-plugins__channel {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
}
.admin-plugins__channel-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}
.admin-plugins__channel-label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-plugins__channel-select {
  min-width: 220px;
}
.admin-plugins__channel-desc {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  max-width: 68ch;
  font-size: var(--text-sm);
  color: var(--text-muted);
}
/* The `dev` (advanced) description reads as a warning so the opt-in nature is
   unmistakable — same warning tokens as the Badge. */
.admin-plugins__channel-desc.is-advanced {
  color: var(--warning, #e5a13a);
}
.admin-plugins__channel-desc-icon {
  flex: none;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  color: var(--warning, #e5a13a);
}

/* Install-failure banner */
.admin-plugins__install-error {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  margin-bottom: var(--space-5);
  border-radius: var(--radius-md);
  border: 1px solid var(--danger, #e5484d);
  background: var(--danger-soft, rgba(229, 72, 77, 0.1));
  color: var(--text);
}
.admin-plugins__install-error-icon {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 1px;
  color: var(--danger, #e5484d);
}
.admin-plugins__install-error-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: var(--text-sm);
  min-width: 0;
  flex: 1;
  word-break: break-word;
}
.admin-plugins__install-error-dismiss {
  flex: none;
  border: none;
  background: transparent;
  color: var(--text-subtle);
  font-size: var(--text-md);
  line-height: 1;
  cursor: pointer;
  padding: 0 var(--space-1);
  border-radius: var(--radius-sm);
}
.admin-plugins__install-error-dismiss:hover {
  color: var(--text);
}

/* Catalog grid */
/* S-admin-044: the search field reuses the modal form's field/label/input
   classes; it only adds its own bottom margin and a sane reading width. */
.admin-plugins__search {
  margin-bottom: var(--space-4);
  max-width: 26rem;
}
.admin-plugins__catalog-error {
  font-size: var(--text-sm);
  color: var(--danger, #e5484d);
  margin-bottom: var(--space-3);
}
.admin-plugins__grid {
  list-style: none;
  margin: 0 0 var(--space-6);
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-4);
}
.admin-plugins__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
}
.admin-plugins__card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}
.admin-plugins__card-title {
  font-weight: var(--font-semibold);
  font-size: var(--text-md);
  color: var(--text);
}
.admin-plugins__card-badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  flex-shrink: 0;
}
/* "Update → vX" pill — used both on a catalog card and inline in the orphan
   table's version cell. Keeps the version suffix on one line. */
.admin-plugins__update-badge {
  white-space: nowrap;
}
.admin-plugins__card-summary {
  font-size: var(--text-sm);
  color: var(--text-muted);
  line-height: var(--leading-normal, 1.5);
}
/* Per-user note on enabled theme-plugin cards: this grid's only "what does
   enabling actually do" line. Quiet by design — muted xs copy on a thin
   accent spine, so it reads as an aside, not a warning. */
.admin-plugins__card-theme-note {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--text-muted);
  line-height: var(--leading-normal, 1.5);
  padding-inline-start: var(--space-2);
  border-inline-start: 2px solid var(--accent-soft, var(--border-strong));
}
.admin-plugins__card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}
.admin-plugins__tag {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill, 999px);
  background: var(--surface-subtle, rgba(127, 127, 127, 0.12));
}
.admin-plugins__card-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-top: auto;
  padding-top: var(--space-2);
}
.admin-plugins__card-spacer {
  flex: 1 1 auto;
}
.admin-plugins__repo-link {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  text-decoration: none;
}
.admin-plugins__repo-link:hover {
  color: var(--text-muted);
  text-decoration: underline;
}

/* Orphan installed plugins */
.admin-plugins__orphans {
  margin-top: var(--space-6);
}
.admin-plugins__subtitle {
  font-family: var(--font-display);
  font-weight: var(--font-semibold);
  font-size: var(--text-lg);
  color: var(--text);
}
.admin-plugins__subnote {
  font-size: var(--text-xs);
  color: var(--text-subtle);
  margin-bottom: var(--space-3);
}
.admin-plugins__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.admin-plugins__table th {
  text-align: start;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.admin-plugins__table td {
  padding: var(--space-2) var(--space-3);
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
}
.admin-plugins__mono {
  font-variant-numeric: tabular-nums;
  color: var(--text-subtle);
  white-space: nowrap;
}
.admin-plugins__mono .admin-plugins__update-badge {
  margin-inline-start: var(--space-2);
}
.admin-plugins__actions-col {
  width: 1%;
}
.admin-plugins__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

/* Forms */
.admin-plugins__config-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.admin-plugins__config-error {
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--danger, #e5484d);
  border-radius: var(--radius-md);
  color: var(--danger, #e5484d);
  font-size: var(--text-sm);
}
.admin-plugins__test-result {
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--text-muted);
  word-break: break-word;
}
.admin-plugins__test-result--success {
  border-color: var(--success, #46a758);
}
.admin-plugins__test-result--failure {
  border-color: var(--danger, #e5484d);
}
.admin-plugins__test-state {
  margin-inline-end: var(--space-2);
  vertical-align: middle;
}
.admin-plugins__redirect {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface-subtle, rgba(127, 127, 127, 0.08));
}
.admin-plugins__redirect-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.admin-plugins__redirect-value {
  flex: 1;
  min-width: 0;
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-mono, monospace);
  font-size: var(--text-xs);
  word-break: break-all;
}
/* Keeps the copy outcome available to assistive tech without showing it twice. */
.admin-plugins__visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.admin-plugins__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.admin-plugins__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.admin-plugins__label {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  color: var(--text-subtle);
}
.admin-plugins__req {
  color: var(--accent);
  margin-inline-start: 2px;
}
.admin-plugins__optional {
  margin-inline-start: var(--space-2);
  font-size: var(--text-2xs, 0.6875rem);
  font-weight: var(--font-normal, 400);
  letter-spacing: normal;
  text-transform: none;
  color: var(--text-subtle);
}
.admin-plugins__secret-row {
  display: flex;
  align-items: center;
  gap: var(--space-2, 0.5rem);
}
.admin-plugins__secret-row .admin-plugins__input {
  flex: 1;
  min-width: 0;
}
.admin-plugins__secret-status {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.admin-plugins__secret-state {
  margin-inline-end: var(--space-2);
  vertical-align: middle;
}
.admin-plugins__secret-status.is-set {
  color: var(--text-muted);
}
.admin-plugins__secret-dots {
  margin-inline-end: var(--space-2);
  letter-spacing: 0.15em;
  color: var(--success, #46a758);
  font-variant-numeric: tabular-nums;
}
.admin-plugins__default-hint code {
  font-family: var(--font-mono, monospace);
  font-size: 0.9em;
  padding: 0 4px;
  border-radius: var(--radius-sm);
  background: var(--surface-subtle, rgba(127, 127, 127, 0.12));
}
.admin-plugins__input {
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
.admin-plugins__input:focus-visible {
  outline: none;
  border-color: var(--accent-ring);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.admin-plugins__input.is-invalid {
  border-color: var(--danger, #e5484d);
}
.admin-plugins__input::placeholder {
  color: var(--text-subtle);
}
.admin-plugins__hint {
  font-size: var(--text-xs);
  color: var(--text-subtle);
}
.admin-plugins__error {
  font-size: var(--text-xs);
  color: var(--danger, #e5484d);
}
@media (prefers-reduced-motion: reduce) {
  .admin-plugins__input {
    transition: none;
  }
}
</style>
