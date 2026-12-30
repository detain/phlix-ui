/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { createRouter, createMemoryHistory } from 'vue-router';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import SettingsPage from './SettingsPage.vue';
import ToastHost from '../../components/ui/ToastHost.vue';
import Button from '../../components/ui/Button.vue';
import Switch from '../../components/ui/Switch.vue';
import Select from '../../components/ui/Select.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { useToastStore } from '../../stores/useToastStore';
import { useSettingsPrefsStore } from '../../stores/useSettingsPrefs';
import { ApiError } from '../../api/client';
import type { ApiClient } from '../../api/client';
import type { SettingMeta } from '../../api/admin/settings';
import { ERROR_MESSAGES } from '../../i18n/errors';
import { DEFAULT_MESSAGES } from '../../i18n/messages';
import { DE_MESSAGES } from '../../i18n/locales/de';

/**
 * Fixtures mirror the REAL `GET /api/v1/admin/settings` contract — see
 * `phlix-shared`'s `schemas/server-settings.schema.json`, currently 41 keys
 * across 13 groups: `settings` + `overridden` +
 * `types` + `secretStatus` + a per-key `meta` block whose 13 fields are exactly
 * what `AdminSettingsController::loadSchemaMeta()` emits — `label`, `helpText`,
 * `helpLinks` ([] when absent), `tier` ('standard' when absent), `group`,
 * `enum`, `enumLabels`, `optionHelp`, `minimum`, `maximum`, `default`, `secret`,
 * `restart` (the last two always booleans, the rest null when absent).
 *
 * The subset below is chosen to cover every control type the server's internal
 * type vocabulary can produce (`bool` / `int` / `float` / `string` / enum /
 * secret / `json`), both tiers, `restart: true` and `restart: false`, `enum`
 * members including the empty-string auto-detect sentinel, `optionHelp`, and
 * numeric bounds. Every key here is a key that ACTUALLY EXISTS in the shared
 * schema, and its tier, bounds and restart flag are copied verbatim from it
 * rather than invented — otherwise the fixtures drift into describing a server
 * that does not exist, and the next reader trusts them. (They did: this file
 * named a `hwaccel.probe_timeout` for some time after that key was deleted from
 * the schema.) If you add a key here, copy it from the schema file.
 *
 * All FIVE `secret: true` keys in the schema are represented — `tmdb.api_key`
 * plus the `scrobblers` group's `lastfm.api_key`, `lastfm.shared_secret`,
 * `trakt.client_id` and `trakt.client_secret` (`trakt.client_id` is secret
 * because it is sent as the `trakt-api-key` header, mirroring `lastfm.api_key`)
 * — alongside the plain-public `trakt.redirect_uri`, so the meta-driven secret
 * path is exercised against the real quintet rather than a single key.
 *
 * Crucially, every secret's value in {@link SETTINGS} is the MASK, because that
 * is all the server ever sends: `maskSecrets()` substitutes
 * `SettingsMasker::MASK` before the response leaves the process, and
 * {@link SECRET_STATUS} is the only carrier of "is it actually configured".
 */
function meta(over: Partial<SettingMeta> & Pick<SettingMeta, 'label' | 'group'>): SettingMeta {
  return {
    helpText: `Help for ${over.label}.`,
    helpLinks: [],
    tier: 'standard',
    enum: null,
    enumLabels: null,
    optionHelp: null,
    minimum: null,
    maximum: null,
    default: null,
    secret: false,
    restart: false,
    ...over,
  };
}

const META: Record<string, SettingMeta> = {
  'auth.signup_mode': meta({
    label: 'New user signup mode',
    group: 'auth',
    enum: ['open', 'approval', 'disabled'],
    enumLabels: { open: 'Open', approval: 'Approval required', disabled: 'Disabled' },
    optionHelp: {
      open: 'Accounts are active immediately.',
      approval: 'An administrator must approve each new account.',
      disabled: 'New registrations are blocked entirely.',
    },
    default: 'open',
  }),
  'auth.password.enabled': meta({
    label: 'Enable password sign-in',
    group: 'auth',
    default: true,
  }),
  'auth.webauthn.enabled': meta({
    label: 'Enable passkey (WebAuthn) sign-in',
    group: 'auth',
    default: true,
  }),
  'hwaccel.enabled': meta({
    label: 'Enable hardware acceleration',
    group: 'transcoding',
    helpLinks: [{ text: 'NVENC (NVIDIA)', url: 'https://en.wikipedia.org/wiki/Nvidia_NVENC' }],
    restart: true,
    default: true,
  }),
  'ffmpeg.transcode_timeout': meta({
    label: 'Transcode job timeout',
    group: 'transcoding',
    tier: 'advanced',
    minimum: 60,
    maximum: 86400,
    restart: true,
    default: 7200,
  }),
  'transcoding.preferred_accelerator': meta({
    label: 'Preferred hardware accelerator',
    group: 'transcoding',
    tier: 'advanced',
    restart: true,
    // The auto-detect sentinel is the EMPTY STRING (there is no JSON null
    // member, and 'nvenc' is an encoder, not an hwaccel — neither is in the enum).
    enum: ['', 'cuda', 'qsv', 'vaapi'],
    enumLabels: { '': 'Auto-detect', cuda: 'CUDA (NVIDIA)', qsv: 'Quick Sync (Intel)', vaapi: 'VA-API' },
    optionHelp: {
      '': 'Pick the first probed accelerator that supports the codec.',
      cuda: 'The NVIDIA path; it drives the NVENC encoders.',
    },
    default: '',
  }),
  'tmdb.api_key': meta({
    label: 'TMDb API key',
    group: 'metadata',
    secret: true,
    default: '',
  }),
  'metadata.provider_priority': meta({
    label: 'Metadata provider priority',
    group: 'metadata',
    default: null,
  }),
  'metadata.genres_mode': meta({
    label: 'Metadata genres merge mode',
    group: 'metadata',
    enum: ['first', 'union'],
    enumLabels: { first: 'First source', union: 'Union of all sources' },
    optionHelp: {
      first: 'Use only the highest-priority source that supplies genres.',
      union: 'Merge the distinct genres from every source.',
    },
    default: 'first',
  }),
  'matching.noise_suffixes': meta({
    label: 'Title noise suffixes to strip',
    group: 'matching',
    tier: 'advanced',
    default: null,
  }),
  'marker_detection.similarity_threshold': meta({
    label: 'Marker similarity threshold',
    group: 'markers',
    minimum: 0,
    maximum: 1,
    default: 0.8,
  }),
  'newsletter.send_hour': meta({
    label: 'Newsletter send hour',
    group: 'newsletter',
    minimum: 0,
    maximum: 23,
    default: 8,
  }),
  'subtitles.default_language': meta({
    label: 'Default subtitle language',
    group: 'subtitles',
    default: 'eng',
  }),
  'process.library-scan.enabled': meta({
    label: 'Enable library scanner',
    group: 'subsystem',
    restart: true,
    default: true,
  }),
  'port-forward.port_forwarding.upnp_enabled': meta({
    label: 'Enable UPnP port forwarding',
    group: 'port-forward',
    default: true,
  }),
  // ── The scrobblers group: 4 of the 5 secrets + one plain public URL ────────
  'lastfm.api_key': meta({
    label: 'Last.fm API key',
    group: 'scrobblers',
    secret: true,
    default: '',
  }),
  'lastfm.shared_secret': meta({
    label: 'Last.fm shared secret',
    group: 'scrobblers',
    secret: true,
    default: '',
  }),
  'trakt.client_id': meta({
    label: 'Trakt client ID',
    group: 'scrobblers',
    // Secret despite the "id" name: Phlix sends it as the `trakt-api-key`
    // header, exactly like `lastfm.api_key`.
    secret: true,
    default: '',
  }),
  'trakt.client_secret': meta({
    label: 'Trakt client secret',
    group: 'scrobblers',
    secret: true,
    default: '',
  }),
  'trakt.redirect_uri': meta({
    label: 'Trakt redirect URI',
    group: 'scrobblers',
    // A public URL, NOT a credential — must render as a plain text input.
    default: 'https://your-server.com/api/v1/oauth/trakt/callback',
  }),
};

/** The exact sentinel `maskSecrets()` substitutes for every secret value. */
const MASK = '***';

/** The server's internal type vocabulary: schema array/object both map to `json`. */
const TYPES: Record<string, string> = {
  'auth.signup_mode': 'string',
  'auth.password.enabled': 'bool',
  'auth.webauthn.enabled': 'bool',
  'hwaccel.enabled': 'bool',
  'ffmpeg.transcode_timeout': 'int',
  'transcoding.preferred_accelerator': 'string',
  'tmdb.api_key': 'string',
  'metadata.provider_priority': 'json',
  'metadata.genres_mode': 'string',
  'matching.noise_suffixes': 'json',
  'marker_detection.similarity_threshold': 'float',
  'newsletter.send_hour': 'int',
  'subtitles.default_language': 'string',
  'process.library-scan.enabled': 'bool',
  'port-forward.port_forwarding.upnp_enabled': 'bool',
  'lastfm.api_key': 'string',
  'lastfm.shared_secret': 'string',
  'trakt.client_id': 'string',
  'trakt.client_secret': 'string',
  'trakt.redirect_uri': 'string',
};

const SETTINGS: Record<string, unknown> = {
  'auth.signup_mode': 'approval',
  'auth.password.enabled': true,
  'auth.webauthn.enabled': true,
  'hwaccel.enabled': true,
  'ffmpeg.transcode_timeout': 7200,
  'transcoding.preferred_accelerator': '',
  // Every secret arrives as the mask — never the real value.
  'tmdb.api_key': MASK,
  'metadata.provider_priority': { movie: ['tmdb', 'imdb'], series: ['tmdb'] },
  'metadata.genres_mode': 'first',
  'matching.noise_suffixes': ['directors cut', 'remastered'],
  'marker_detection.similarity_threshold': 0.8,
  'newsletter.send_hour': 8,
  'subtitles.default_language': 'eng',
  'process.library-scan.enabled': true,
  'port-forward.port_forwarding.upnp_enabled': true,
  'lastfm.api_key': MASK,
  'lastfm.shared_secret': MASK,
  'trakt.client_id': MASK,
  'trakt.client_secret': MASK,
  'trakt.redirect_uri': 'https://media.example.com/api/v1/oauth/trakt/callback',
};

/**
 * `secretStatus` as the server emits it: one entry per `secret: true` key, and
 * ONLY those keys. Mixed set/unset so the two indicator states are both live in
 * the default fixture — `tmdb.api_key` and `trakt.client_id` are configured,
 * the rest are not.
 */
const SECRET_STATUS: Record<string, { set: boolean; length: number }> = {
  'tmdb.api_key': { set: true, length: 32 },
  'lastfm.api_key': { set: false, length: 0 },
  'lastfm.shared_secret': { set: false, length: 0 },
  'trakt.client_id': { set: true, length: 64 },
  'trakt.client_secret': { set: false, length: 0 },
};

/** Every group present in META, sorted + humanised — the expected tab captions. */
const TAB_LABELS = [
  'Auth',
  'Markers',
  'Matching',
  'Metadata',
  'Newsletter',
  'Port Forward',
  'Scrobblers',
  'Subsystem',
  'Subtitles',
  'Transcoding',
];

function makeClient(
  over: {
    overridden?: string[];
    putImpl?: ReturnType<typeof vi.fn>;
    postImpl?: ReturnType<typeof vi.fn>;
    /** Omit the `meta` block entirely (older server). */
    omitMeta?: boolean;
    /** Replace the whole GET implementation. */
    getImpl?: ReturnType<typeof vi.fn>;
    /** Override the `settings` map (e.g. to simulate an UNMASKED server). */
    settings?: Record<string, unknown>;
    /** Override `secretStatus`; pass `null` to omit it entirely (older server). */
    secretStatus?: Record<string, { set: boolean; length: number }> | null;
  } = {},
) {
  const get =
    over.getImpl ??
    vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/settings') {
        return {
          data: {
            settings: over.settings ?? { ...SETTINGS },
            overridden: over.overridden ?? ['tmdb.api_key'],
            types: { ...TYPES },
            ...(over.omitMeta ? {} : { meta: { ...META } }),
            ...(over.secretStatus === null
              ? {}
              : { secretStatus: over.secretStatus ?? { ...SECRET_STATUS } }),
          },
        };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
  const put =
    over.putImpl ??
    vi.fn(async (_endpoint: string, body: { settings: Record<string, unknown> }) => ({
      data: {
        settings: { ...SETTINGS, ...body.settings },
        overridden: over.overridden ?? [],
      },
    }));
  // phlix-ui-admin-009: the mock mirrors AdminRestartController's FLAT reply
  // (`{ success, message }`, no `data` envelope — :203-206) — the shape half of
  // the contract `restartServer()` now types against.
  const post = over.postImpl ?? vi.fn(async () => ({ success: true, message: 'Restart signal sent.' }));
  const client = { get, post, put, patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
  return { client, get, put, post };
}

function mountPage(client: ApiClient): VueWrapper {
  return mount(SettingsPage, {
    // Tiny poll settings keep the restart-wait deterministic and fast.
    props: { client, restartPollIntervalMs: 1, restartPollTimeoutMs: 60 },
    attachTo: document.body,
  });
}

/** Switch to a tab by its visible label. */
async function selectTab(w: VueWrapper, label: string): Promise<void> {
  const tab = w.findAll('[role="tab"]').find((t) => t.text().trim() === label);
  if (!tab) throw new Error(`no tab labelled "${label}" (have: ${w.findAll('[role="tab"]').map((t) => t.text().trim()).join(', ')})`);
  await tab.trigger('click');
  await flushPromises();
}

/**
 * The Switch for a specific FIELD. `findComponent(Switch)` would return the
 * page-header "Advanced" toggle, which is the first Switch in the DOM.
 */
function fieldSwitch(w: VueWrapper, label: string) {
  const found = w.findAllComponents(Switch).find((c) => c.props('label') === label);
  if (!found) {
    throw new Error(
      `no field Switch labelled "${label}" (have: ${w
        .findAllComponents(Switch)
        .map((c) => String(c.props('label')))
        .join(', ')})`,
    );
  }
  return found;
}

function saveBtn(w: VueWrapper) {
  return w.findAllComponents(Button).find((b) => b.text().trim() === 'Save settings')!;
}

function restartBanner(w: VueWrapper) {
  return w.find('.settings-restart-banner');
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('Admin SettingsPage — load + layout', () => {
  it('shows a skeleton while loading, then the tabs', async () => {
    let resolve: (v: unknown) => void = () => {};
    const get = vi.fn(() => new Promise((r) => { resolve = r; }));
    const client = { get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;
    const w = mountPage(client);
    expect(w.find('.admin-settings__skel').exists()).toBe(true);
    resolve({ data: { settings: { ...SETTINGS }, overridden: [], types: { ...TYPES }, meta: { ...META } } });
    await flushPromises();
    expect(w.findAll('[role="tab"]').length).toBe(TAB_LABELS.length);
    w.unmount();
  });

  it('issues GET /api/v1/admin/settings on mount', async () => {
    const { client, get } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/settings');
    w.unmount();
  });

  it('derives one tab per meta group, with humanised captions', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.findAll('[role="tab"]').map((t) => t.text().trim())).toEqual(TAB_LABELS);
    w.unmount();
  });

  it('does not show a raw group key as a tab caption', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const labels = w.findAll('[role="tab"]').map((t) => t.text().trim());
    expect(labels).not.toContain('port-forward');
    expect(labels).toContain('Port Forward');
    w.unmount();
  });

  it('renders the Transcoding fields (from meta labels) with Save disabled', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    expect(w.text()).toContain('Enable hardware acceleration');
    expect(w.text()).toContain('Transcode job timeout');
    expect(w.text()).toContain('Preferred hardware accelerator');
    expect(saveBtn(w).attributes('disabled')).toBeDefined();
    w.unmount();
  });

  it('shows an in-body EmptyState error (+ toast) when loading fails', async () => {
    const get = vi.fn().mockRejectedValue(new Error('boom'));
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    const toasts = useToastStore();
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toContain('boom');
    expect(w.findAll('[role="tab"]').length).toBe(0);
    expect(toasts.toasts.some((t) => t.tone === 'error')).toBe(true);
    w.unmount();
  });

  it('retries the load from the error state', async () => {
    const get = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce({ data: { settings: { ...SETTINGS }, overridden: [], types: { ...TYPES }, meta: { ...META } } });
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    await w.findComponent(EmptyState).find('button').trigger('click');
    await flushPromises();
    expect(get).toHaveBeenCalledTimes(2);
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.findAll('[role="tab"]').length).toBe(TAB_LABELS.length);
    w.unmount();
  });

  it('renders the custom badge for an overridden key', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata'); // tmdb.api_key is overridden
    expect(w.text()).toContain('custom');
    w.unmount();
  });
});

describe('Admin SettingsPage — degradation when the server sends no `meta`', () => {
  it('still renders every key from `types` instead of a blank page', async () => {
    const { client } = makeClient({ omitMeta: true });
    const w = mountPage(client);
    await flushPromises();
    // One "Other" tab holding all keys, rather than zero tabs.
    expect(w.findAll('[role="tab"]').map((t) => t.text().trim())).toEqual(['Other']);
    expect(w.text()).not.toContain('No settings in this group.');
    // Labels derive from the key when meta cannot supply one.
    expect(w.text()).toContain('Subtitles Default Language');
    expect(w.find('#field-subtitles\\.default_language').exists()).toBe(true);
    w.unmount();
  });

  it('warns the admin that the server did not supply metadata', async () => {
    const { client } = makeClient({ omitMeta: true });
    const w = mountPage(client);
    await flushPromises();
    const notice = w.find('.settings-meta-notice');
    expect(notice.exists()).toBe(true);
    expect(notice.text()).toContain('did not send settings metadata');
    w.unmount();
  });

  it('shows no such notice when meta IS present', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.settings-meta-notice').exists()).toBe(false);
    w.unmount();
  });

  it('can still edit and save a key without meta', async () => {
    const { client, put } = makeClient({ omitMeta: true });
    const w = mountPage(client);
    await flushPromises();
    await w.find<HTMLInputElement>('#field-subtitles\\.default_language').setValue('spa');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'subtitles.default_language': 'spa' },
    });
    w.unmount();
  });
});

describe('Admin SettingsPage — number field (int/float) edit + save', () => {
  it('renders min/max attributes and saves a coerced int', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Newsletter');
    const input = w.find<HTMLInputElement>('#field-newsletter\\.send_hour');
    expect(input.attributes('min')).toBe('0');
    expect(input.attributes('max')).toBe('23');
    await input.setValue('19');
    expect(saveBtn(w).attributes('disabled')).toBeUndefined();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'newsletter.send_hour': 19 },
    });
    // The Save button must fire exactly once (it is type="button" + @click, NOT a
    // submit button inside the form — that would double-fire the PUT).
    expect(put).toHaveBeenCalledTimes(1);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Settings saved.')).toBe(true);
    w.unmount();
  });

  it('coerces a float field with parseFloat', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Markers');
    const input = w.find<HTMLInputElement>('#field-marker_detection\\.similarity_threshold');
    expect(input.attributes('min')).toBe('0');
    expect(input.attributes('max')).toBe('1');
    await input.setValue('0.5');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'marker_detection.similarity_threshold': 0.5 },
    });
    w.unmount();
  });
});

describe('Admin SettingsPage — bool field (Switch) edit + save', () => {
  it('toggling a Switch enables Save and persists a real boolean', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    expect(saveBtn(w).attributes('disabled')).toBeDefined();
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    expect(saveBtn(w).attributes('disabled')).toBeUndefined();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'port-forward.port_forwarding.upnp_enabled': false },
    });
    w.unmount();
  });
});

describe('Admin SettingsPage — string + select + secret edit + save', () => {
  it('edits a plain string field', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subtitles');
    await w.find<HTMLInputElement>('#field-subtitles\\.default_language').setValue('fre');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'subtitles.default_language': 'fre' },
    });
    w.unmount();
  });

  it('renders auth.signup_mode as a Select with meta enum + enumLabels', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Auth');
    const select = w.findComponent(Select);
    expect(select.exists()).toBe(true);
    expect(select.props('modelValue')).toBe('approval');
    const options = select.props('options') as Array<{ value: string; label: string }>;
    expect(options.map((o) => o.value)).toEqual(['open', 'approval', 'disabled']);
    expect(options.map((o) => o.label)).toEqual(['Open', 'Approval required', 'Disabled']);
    // No raw text input for this string key — it's a proper dropdown.
    expect(w.find('#field-auth\\.signup_mode').exists()).toBe(false);
    w.unmount();
  });

  it('saves the chosen enum value via PUT', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Auth');
    w.findComponent(Select).vm.$emit('update:modelValue', 'disabled');
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'auth.signup_mode': 'disabled' },
    });
    w.unmount();
  });

  it('gives the empty-string auto-detect enum member a readable caption', async () => {
    const { client } = makeClient();
    const prefs = useSettingsPrefsStore();
    prefs.setAdvancedMode(true);
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    const select = w.findAllComponents(Select).at(-1)!;
    const options = select.props('options') as Array<{ value: string; label: string }>;
    expect(options[0]).toEqual({ value: '', label: 'Auto-detect' });
    expect(options.map((o) => o.value)).toEqual(['', 'cuda', 'qsv', 'vaapi']);
    w.unmount();
  });

  it('renders a secret field as a password input', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    expect(w.find('#field-tmdb\\.api_key').attributes('type')).toBe('password');
    w.unmount();
  });

  it('saves a secret the admin actually typed', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w.find<HTMLInputElement>('#field-tmdb\\.api_key').setValue('new-key');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'tmdb.api_key': 'new-key' },
    });
    w.unmount();
  });
});

/**
 * Secret handling — asserted by CONSEQUENCE, not by flag.
 *
 * The server masks every `secret: true` value (`maskSecrets()`), publishes a
 * separate `secretStatus` map, and skips a PUT value equal to the mask
 * sentinel. These tests pin the three things that actually matter to an admin:
 * no secret material ever reaches the DOM, an untouched secret cannot be
 * clobbered by a save, and the page tells the truth about whether a secret is
 * configured.
 */
describe('Admin SettingsPage — masked secrets + secretStatus', () => {
  /** The rendered field block for a secret key, including its status line. */
  function secretField(w: VueWrapper, key: string) {
    const input = w.find(`#field-${key.replace(/\./g, '\\.')}`);
    if (!input.exists()) throw new Error(`no field rendered for "${key}"`);
    const block = input.element.closest('.admin-settings__field');
    if (!block) throw new Error(`field "${key}" has no enclosing field block`);
    return block as HTMLElement;
  }

  it('never renders the mask sentinel into a secret input', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    // The server sent '***' for this key; the box must still start empty, or
    // the admin cannot tell a stored secret from the literal string '***'.
    expect(w.find<HTMLInputElement>('#field-tmdb\\.api_key').element.value).toBe('');
    w.unmount();
  });

  it('never renders a plaintext secret, even if the server fails to mask it', async () => {
    // Defence in depth: a server regression that leaked the real value must not
    // put it in the DOM. The UI drops secret values unconditionally.
    const leaked = 'super-secret-key-do-not-leak';
    const { client } = makeClient({
      settings: { ...SETTINGS, 'tmdb.api_key': leaked, 'trakt.client_secret': leaked },
    });
    const w = mountPage(client);
    await flushPromises();

    for (const tab of ['Metadata', 'Scrobblers']) {
      await selectTab(w, tab);
      expect(w.html()).not.toContain(leaked);
    }
    await selectTab(w, 'Metadata');
    expect(w.find<HTMLInputElement>('#field-tmdb\\.api_key').element.value).toBe('');
    w.unmount();
  });

  it('shows a Configured cue with the stored length when secretStatus.set is true', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    // SECRET_STATUS marks tmdb.api_key set, length 32.
    const text = secretField(w, 'tmdb.api_key').textContent ?? '';
    expect(text).toContain('Configured');
    expect(text).toContain('32 characters');
    expect(text).not.toContain('Not set');
    w.unmount();
  });

  it('shows a Not set cue when secretStatus.set is false', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    // Same tab, same code path, opposite status: trakt.client_id is set,
    // trakt.client_secret is not — the cue must follow secretStatus, not meta.
    const configured = secretField(w, 'trakt.client_id').textContent ?? '';
    const unset = secretField(w, 'trakt.client_secret').textContent ?? '';
    expect(configured).toContain('Configured');
    expect(configured).toContain('64 characters');
    expect(unset).toContain('Not set');
    expect(unset).not.toContain('Configured');
    w.unmount();
  });

  it('flips the cue when secretStatus flips, with identical meta', async () => {
    // Proves the indicator is driven by secretStatus and nothing else.
    const { client } = makeClient({
      secretStatus: { ...SECRET_STATUS, 'tmdb.api_key': { set: false, length: 0 } },
    });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    const text = secretField(w, 'tmdb.api_key').textContent ?? '';
    expect(text).toContain('Not set');
    expect(text).not.toContain('Configured');
    w.unmount();
  });

  it('does not claim "Not set" when the server sent no secretStatus at all', async () => {
    const { client } = makeClient({ secretStatus: null });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    const text = secretField(w, 'tmdb.api_key').textContent ?? '';
    expect(text).not.toContain('Not set');
    expect(text).not.toContain('Configured');
    expect(text).toContain('did not report');
    w.unmount();
  });

  it('excludes an UNTOUCHED secret from the PUT payload entirely', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    // Change only the public sibling; every secret on this tab stays untouched.
    await w.find<HTMLInputElement>('#field-trakt\\.redirect_uri').setValue('https://x.test/cb');
    await saveBtn(w).trigger('click');
    await flushPromises();

    const body = put.mock.calls[0][1] as { settings: Record<string, unknown> };
    expect(body.settings).toEqual({ 'trakt.redirect_uri': 'https://x.test/cb' });
    // The consequence: no secret key is present under ANY value — not the mask,
    // not an empty string — so the server cannot overwrite a stored credential.
    for (const key of Object.keys(SECRET_STATUS)) {
      expect(body.settings).not.toHaveProperty(key);
    }
    w.unmount();
  });

  it('leaves a secret out of the payload after typing and then clearing it', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    const input = w.find<HTMLInputElement>('#field-trakt\\.client_secret');
    await input.setValue('typed-then-removed');
    await input.setValue('');
    await w.find<HTMLInputElement>('#field-trakt\\.redirect_uri').setValue('https://x.test/cb');
    await saveBtn(w).trigger('click');
    await flushPromises();

    const body = put.mock.calls[0][1] as { settings: Record<string, unknown> };
    expect(body.settings).not.toHaveProperty('trakt.client_secret');
    w.unmount();
  });

  it('includes a MODIFIED secret in the PUT payload as the typed plaintext', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    await w.find<HTMLInputElement>('#field-trakt\\.client_secret').setValue('brand-new-secret');
    await saveBtn(w).trigger('click');
    await flushPromises();

    const body = put.mock.calls[0][1] as { settings: Record<string, unknown> };
    expect(body.settings).toEqual({ 'trakt.client_secret': 'brand-new-secret' });
    // Never the sentinel — that would mean "unchanged" and silently no-op.
    expect(body.settings['trakt.client_secret']).not.toBe(MASK);
    w.unmount();
  });

  it('does not enable Save merely by rendering secret fields', async () => {
    // Guards the regression where pre-filling the model marks secrets dirty on
    // mount, which would push all five into every save.
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    expect(saveBtn(w).props('disabled')).toBe(true);
    w.unmount();
  });

  it('offers no Show toggle until the admin types a new value', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    const showButtons = () => w.findAllComponents(Button).filter((b) => b.text().trim() === 'Show');
    // Revealing a value the browser does not have is pointless and misleading.
    expect(showButtons()).toHaveLength(0);

    await w.find<HTMLInputElement>('#field-tmdb\\.api_key').setValue('typed-key');
    await flushPromises();
    expect(showButtons()).toHaveLength(1);
    w.unmount();
  });

  it('reveals what the admin typed when Show is used', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w.find<HTMLInputElement>('#field-tmdb\\.api_key').setValue('typed-key');
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.text().trim() === 'Show')!.trigger('click');
    await flushPromises();

    const input = w.find<HTMLInputElement>('#field-tmdb\\.api_key');
    expect(input.attributes('type')).toBe('text');
    expect(input.element.value).toBe('typed-key');
    w.unmount();
  });

  it('re-hides and re-empties a secret after a successful save', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w.find<HTMLInputElement>('#field-tmdb\\.api_key').setValue('typed-key');
    await flushPromises();
    await w.findAllComponents(Button).find((b) => b.text().trim() === 'Show')!.trigger('click');
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();

    const input = w.find<HTMLInputElement>('#field-tmdb\\.api_key');
    // The typed secret must not linger in the DOM in the clear after saving.
    expect(input.attributes('type')).toBe('password');
    expect(input.element.value).toBe('');
    expect(w.html()).not.toContain('typed-key');
    w.unmount();
  });

  it('updates the cue to Configured after saving a secret that was Not set', async () => {
    // The PUT response carries no secretStatus, so the page must reconcile it
    // from what it persisted rather than keep showing a stale "Not set".
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    expect(secretField(w, 'trakt.client_secret').textContent ?? '').toContain('Not set');

    await w.find<HTMLInputElement>('#field-trakt\\.client_secret').setValue('abcdefgh');
    await saveBtn(w).trigger('click');
    await flushPromises();

    const text = secretField(w, 'trakt.client_secret').textContent ?? '';
    expect(text).toContain('Configured');
    expect(text).toContain('8 characters');
    w.unmount();
  });

  it('renders the public trakt.redirect_uri as a plain text input, not a secret', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    const input = w.find<HTMLInputElement>('#field-trakt\\.redirect_uri');
    expect(input.attributes('type')).toBe('text');
    // A non-secret keeps its value — only secrets are blanked.
    expect(input.element.value).toBe('https://media.example.com/api/v1/oauth/trakt/callback');
    expect(secretField(w, 'trakt.redirect_uri').textContent ?? '').not.toContain('Configured');
    w.unmount();
  });
});

/**
 * S06 — anti-autofill hints on secret inputs.
 *
 * A real browser/password-manager autofill offer cannot be reliably driven in
 * jsdom, so the regression guard is the rendered DOM: every secret input must
 * carry `autocomplete="new-password"` plus the four password-manager opt-out
 * hints (`data-lpignore` / `data-1p-ignore` / `data-bwignore` /
 * `data-form-type="other"`), and a NON-secret text field on the same tab must
 * NOT carry them — guarding against blanket over-application.
 */
describe('Admin SettingsPage — anti-autofill hints on secret inputs (S06)', () => {
  /** The full anti-autofill attribute set applied to every admin secret input. */
  function expectAntiAutofill(el: HTMLInputElement): void {
    expect(el.getAttribute('autocomplete')).toBe('new-password');
    expect(el.getAttribute('data-lpignore')).toBe('true');
    expect(el.hasAttribute('data-1p-ignore')).toBe(true);
    expect(el.hasAttribute('data-bwignore')).toBe(true);
    expect(el.getAttribute('data-form-type')).toBe('other');
  }

  it('stamps the full anti-autofill set on a secret input', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    expectAntiAutofill(w.find<HTMLInputElement>('#field-tmdb\\.api_key').element);
    w.unmount();
  });

  it('stamps every secret input on a multi-secret tab', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    for (const key of [
      'lastfm.api_key',
      'lastfm.shared_secret',
      'trakt.client_id',
      'trakt.client_secret',
    ]) {
      expectAntiAutofill(w.find<HTMLInputElement>(`#field-${key.replace(/\./g, '\\.')}`).element);
    }
    w.unmount();
  });

  it('does NOT stamp the hints on a non-secret text field (no over-application)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    // trakt.redirect_uri is a public URL rendered as a plain text input.
    const el = w.find<HTMLInputElement>('#field-trakt\\.redirect_uri').element;
    expect(el.getAttribute('autocomplete')).toBe('off');
    expect(el.hasAttribute('data-form-type')).toBe(false);
    expect(el.hasAttribute('data-1p-ignore')).toBe(false);
    expect(el.hasAttribute('data-lpignore')).toBe(false);
    expect(el.hasAttribute('data-bwignore')).toBe(false);
    w.unmount();
  });
});

describe('Admin SettingsPage — json fields (schema array / object)', () => {
  it('renders an object-typed key as pretty JSON in a textarea, never [object Object]', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    const ta = w.find<HTMLTextAreaElement>('#field-metadata\\.provider_priority');
    expect(ta.exists()).toBe(true);
    expect(ta.element.tagName).toBe('TEXTAREA');
    expect(ta.element.value).not.toContain('[object Object]');
    expect(JSON.parse(ta.element.value)).toEqual({ movie: ['tmdb', 'imdb'], series: ['tmdb'] });
    w.unmount();
  });

  it('renders an array-typed key as a JSON array, not a comma-joined string', async () => {
    const { client } = makeClient();
    const prefs = useSettingsPrefsStore();
    prefs.setAdvancedMode(true); // matching.noise_suffixes is advanced-tier
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Matching');
    const ta = w.find<HTMLTextAreaElement>('#field-matching\\.noise_suffixes');
    expect(ta.exists()).toBe(true);
    expect(JSON.parse(ta.element.value)).toEqual(['directors cut', 'remastered']);
    w.unmount();
  });

  it('PUTs a parsed object (not the raw string) for a json key', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w
      .find<HTMLTextAreaElement>('#field-metadata\\.provider_priority')
      .setValue('{"movie":["imdb"]}');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'metadata.provider_priority': { movie: ['imdb'] } },
    });
    w.unmount();
  });

  it('shows an inline parse error and REFUSES to PUT invalid JSON', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w
      .find<HTMLTextAreaElement>('#field-metadata\\.provider_priority')
      .setValue('{"movie": [oops}');
    await flushPromises();
    const err = w.findAll('[role="alert"]').find((e) => e.text().includes('Invalid JSON'));
    expect(err).toBeTruthy();
    expect(
      w.find('#field-metadata\\.provider_priority').attributes('aria-invalid'),
    ).toBe('true');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    const toasts = useToastStore();
    // S-admin-013 (ui-admin-060): the gate names the field through the ONE
    // canonical catalog template instead of a page-local sentence.
    expect(
      toasts.toasts.some((t) => t.message === 'Fix Metadata provider priority before saving.'),
    ).toBe(true);
    w.unmount();
  });

  it('clears the parse error and saves once the JSON is valid again', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    const ta = w.find<HTMLTextAreaElement>('#field-metadata\\.provider_priority');
    await ta.setValue('{ broken');
    await flushPromises();
    await ta.setValue('{"movie":["tmdb"]}');
    await flushPromises();
    expect(w.findAll('[role="alert"]').some((e) => e.text().includes('Invalid JSON'))).toBe(false);
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'metadata.provider_priority': { movie: ['tmdb'] } },
    });
    w.unmount();
  });

  it('reformatting a json field without changing its value leaves Save disabled', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    // Same value, different whitespace — semantically unchanged.
    await w
      .find<HTMLTextAreaElement>('#field-metadata\\.provider_priority')
      .setValue('{"movie":["tmdb","imdb"],"series":["tmdb"]}');
    await flushPromises();
    expect(saveBtn(w).attributes('disabled')).toBeDefined();
    w.unmount();
  });
});

describe('Admin SettingsPage — Advanced tier gating', () => {
  it('renders advanced fields greyed + disabled (never hidden) in Standard mode', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    const advanced = w.find('#field-ffmpeg\\.transcode_timeout');
    expect(advanced.exists()).toBe(true); // rendered, not hidden
    expect(advanced.attributes('disabled')).toBeDefined();
    expect(w.text()).toContain('Advanced');
    w.unmount();
  });

  it('disables the advanced enum Select too (no control escapes the gate)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    const accelSelect = w.findAllComponents(Select).at(-1)!;
    expect(accelSelect.props('disabled')).toBe(true);
    w.unmount();
  });

  it('disables the advanced json textarea too', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Matching');
    expect(w.find('#field-matching\\.noise_suffixes').attributes('disabled')).toBeDefined();
    w.unmount();
  });

  it('enables advanced fields once Advanced mode is on', async () => {
    const { client } = makeClient();
    const prefs = useSettingsPrefsStore();
    prefs.setAdvancedMode(true);
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    expect(w.find('#field-ffmpeg\\.transcode_timeout').attributes('disabled')).toBeUndefined();
    expect(w.findAllComponents(Select).at(-1)!.props('disabled')).toBe(false);
    w.unmount();
  });

  it('leaves standard-tier fields editable in Standard mode', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subtitles');
    expect(w.find('#field-subtitles\\.default_language').attributes('disabled')).toBeUndefined();
    w.unmount();
  });
});

describe('Admin SettingsPage — per-option help (schema optionHelp)', () => {
  it('renders one help line per enum option', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Auth');
    const help = w.find('.admin-settings__option-help');
    expect(help.exists()).toBe(true);
    expect(help.text()).toContain('Accounts are active immediately.');
    expect(help.text()).toContain('An administrator must approve each new account.');
    expect(help.text()).toContain('New registrations are blocked entirely.');
    w.unmount();
  });

  it('labels each option-help entry with its enumLabel', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Auth');
    const terms = w.findAll('.admin-settings__option-help-term').map((t) => t.text());
    expect(terms).toEqual(['Open', 'Approval required', 'Disabled']);
    w.unmount();
  });

  it('omits the option-help list for an enum with no optionHelp', async () => {
    const noHelp: Record<string, SettingMeta> = {
      'subtitles.default_language': meta({
        label: 'Default subtitle language',
        group: 'subtitles',
        enum: ['eng', 'fre'],
      }),
    };
    const { client } = makeClient({
      getImpl: vi.fn(async () => ({
        data: {
          settings: { 'subtitles.default_language': 'eng' },
          overridden: [],
          types: { 'subtitles.default_language': 'string' },
          meta: noHelp,
        },
      })),
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.admin-settings__option-help').exists()).toBe(false);
    w.unmount();
  });
});

describe('Admin SettingsPage — per-field restart note (§3.35)', () => {
  it('marks every restart:true field with a note', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    // 3 of the 3 transcoding fixture keys are restart:true.
    expect(w.findAll('.field-restart-note').length).toBe(3);
    expect(w.find('.field-restart-note').text()).toContain('Requires a server restart');
    w.unmount();
  });

  it('does not mark restart:false fields', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subtitles');
    expect(w.findAll('.field-restart-note').length).toBe(0);
    w.unmount();
  });
});

describe('Admin SettingsPage — help affordances', () => {
  it('renders the field help text inline (no click needed)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subtitles');
    const help = w.find('.phlix-help-text');
    expect(help.exists()).toBe(true);
    expect(help.text()).toContain('Help for Default subtitle language.');
    w.unmount();
  });

  it('renders the meta helpText + helpLinks inline', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    const help = w.find('.phlix-help-text');
    expect(help.exists()).toBe(true);
    expect(help.text()).toContain('Help for Enable hardware acceleration.');
    const link = help.find('a');
    expect(link.attributes('href')).toBe('https://en.wikipedia.org/wiki/Nvidia_NVENC');
    expect(link.attributes('rel')).toBe('noopener noreferrer');
    expect(link.attributes('target')).toBe('_blank');
    w.unmount();
  });

  it('renders no inline help for a key with neither helpText nor helpLinks', async () => {
    const { client } = makeClient({
      getImpl: vi.fn(async () => ({
        data: {
          settings: { 'subtitles.default_language': 'eng' },
          overridden: [],
          types: { 'subtitles.default_language': 'string' },
          meta: {
            'subtitles.default_language': {
              ...meta({ label: 'Default subtitle language', group: 'subtitles' }),
              helpText: '',
              helpLinks: [],
            },
          },
        },
      })),
    });
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.phlix-help-text').exists()).toBe(false);
    w.unmount();
  });

  /**
   * The `.admin-settings__field` wrapper for one key, located by its rendered
   * label. Scoping is the whole point: an unscoped `w.find('.phlix-help-text')`
   * returns the FIRST help block on the tab, so it passes even when the field
   * actually under test renders no help at all.
   */
  function fieldBlock(w: VueWrapper, label: string) {
    const block = w.findAll('.admin-settings__field').find((f) => f.text().includes(label));
    if (!block) {
      throw new Error(
        `no .admin-settings__field containing "${label}" (have: ${w
          .findAll('.admin-settings__field')
          .map((f) => f.text().slice(0, 40))
          .join(' | ')})`,
      );
    }
    return block;
  }

  /**
   * S16 converted SIX per-field-type `<HelpPopover>` call sites to `<HelpText>`,
   * but only two of them were pinned. Measured on this file 2026-08-02 during the
   * S15/S16/S17 audit: deleting the `<HelpText>` element outright from the
   * int/float, enum, json AND secret branches left all 93 tests here GREEN. Only
   * the `bool` branch (covered by "renders the meta helpText + helpLinks inline")
   * and the plain-`string` branch (covered by "renders the field help text
   * inline") were guarded. These cases pin the other four so the conversion
   * cannot be silently reverted one branch at a time.
   */
  it.each([
    ['int', 'Transcoding', 'Transcode job timeout'],
    ['float', 'Markers', 'Marker similarity threshold'],
    ['enum', 'Transcoding', 'Preferred hardware accelerator'],
    ['json', 'Metadata', 'Metadata provider priority'],
    ['secret', 'Metadata', 'TMDb API key'],
  ])('renders inline help for a %s field (no click needed)', async (_type, tab, label) => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, tab);
    const help = fieldBlock(w, label).find('.phlix-help-text');
    expect(help.exists()).toBe(true);
    expect(help.text()).toContain(`Help for ${label}.`);
    w.unmount();
  });
});

describe('Admin SettingsPage — dirty state', () => {
  it('reverting a value back to the original re-disables Save', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Newsletter');
    const input = w.find<HTMLInputElement>('#field-newsletter\\.send_hour');
    await input.setValue('12');
    expect(saveBtn(w).attributes('disabled')).toBeUndefined();
    await input.setValue('8'); // back to original
    expect(saveBtn(w).attributes('disabled')).toBeDefined();
    w.unmount();
  });

  it('never sends a disabled advanced key, even if it was dirtied before the gate closed', async () => {
    const { client, put } = makeClient();
    const prefs = useSettingsPrefsStore();
    prefs.setAdvancedMode(true);
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Transcoding');
    await w.find<HTMLInputElement>('#field-ffmpeg\\.transcode_timeout').setValue('3600');
    prefs.setAdvancedMode(false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', { settings: {} });
    w.unmount();
  });
});

describe('Admin SettingsPage — save error paths', () => {
  it('renders per-field validation errors on a 400 with errors', async () => {
    const putImpl = vi.fn().mockRejectedValue(
      new ApiError('Validation failed', 400, {
        errors: { 'newsletter.send_hour': 'Must be between 0 and 23' },
      }),
    );
    const { client } = makeClient({ putImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Newsletter');
    // R13-11 note: out-of-range values like '99' are now caught CLIENT-side
    // before any PUT (pinned in the numeric-validation block), so this test
    // sends an in-range value the browser cannot second-guess — what stays on
    // trial here is the server-400 `errors` display path itself.
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('5');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(w.find('[role="alert"]').text()).toContain('Must be between 0 and 23');
    const toasts = useToastStore();
    // S-admin-013 (ui-admin-027): the string value rides through unchanged and
    // the toast is the catalog's canonical fix line naming the field.
    expect(
      toasts.toasts.some((t) => t.message === 'Fix Newsletter send hour before saving.'),
    ).toBe(true);
    w.unmount();
  });

  it('toasts a localized generic rejection with sanitized detail on a 400 without an errors map', async () => {
    // M-UI-13 flipped this law: the raw wire sentence used to be the only
    // feedback (unlocalized, often machine text). Now the catalog line leads
    // and the server's human slot rides along, sanitized, in parentheses.
    const putImpl = vi.fn().mockRejectedValue(new ApiError('Bad request', 400, { message: 'Bad request' }));
    const { client } = makeClient({ putImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(
      toasts.toasts.some((t) => t.message === 'The server rejected these settings — nothing was saved. (Bad request)'),
    ).toBe(true);
    expect(toasts.toasts.some((t) => t.message === 'Bad request')).toBe(false);
    w.unmount();
  });

  it('toasts the generic line on a code-less 500 — raw server text dropped (wire-error survivor law)', async () => {
    const putImpl = vi.fn().mockRejectedValue(new ApiError('Internal server error', 500));
    const { client } = makeClient({ putImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    // Formerly pinned the RAW passthrough ('Internal server error' — server
    // debug prose, the exact class REVIEW-UI-MIN2W survivor law expunges).
    expect(toasts.toasts.some((t) => t.message === 'Couldn’t save settings.')).toBe(true);
    expect(toasts.toasts.some((t) => t.message === 'Internal server error')).toBe(false);
    w.unmount();
  });

  it('toasts a generic message on a non-ApiError failure', async () => {
    const putImpl = vi.fn().mockRejectedValue(new Error('network down'));
    const { client } = makeClient({ putImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Couldn’t save settings.')).toBe(true);
    w.unmount();
  });
});

describe('Admin SettingsPage — auth lock-out rejection surfacing (M-UI-13)', () => {
  // Envelope truth mirrors phlix-server's auth lock-out guards (R1: every
  // sign-in method switched off; R2: an admin left without a usable method)
  // and the generic 422/400 rejection shape. The server's `message`/`errors`
  // strings are English wire-debug text ("auth.method_lockout: …"), never UI
  // copy — the page must replace them with localized actionable messages.
  const ALL_METHODS =
    'At least one sign-in method must stay enabled. Keep at least one turned on and save again.';
  const ADMIN_LOCKOUT =
    'This change would leave an active administrator with no usable way to sign in. Enable another sign-in method for them first, then save again.';
  const GENERIC = 'The server rejected these settings — nothing was saved.';

  function dirtyAuthSwitches(w: VueWrapper): Promise<void> {
    return (async () => {
      await selectTab(w, 'Auth');
      await fieldSwitch(w, 'Enable password sign-in').vm.$emit('update:modelValue', false);
      await flushPromises();
    })();
  }

  async function rejectAuthSave(
    rejection: ApiError,
    secondSwitchLabel?: string,
  ): Promise<VueWrapper> {
    const { client } = makeClient({ putImpl: vi.fn().mockRejectedValue(rejection) });
    const w = mountPage(client);
    await flushPromises();
    await dirtyAuthSwitches(w);
    if (secondSwitchLabel) {
      await fieldSwitch(w, secondSwitchLabel).vm.$emit('update:modelValue', false);
      await flushPromises();
    }
    await saveBtn(w).trigger('click');
    await flushPromises();
    return w;
  }

  it('R1 all_methods_disabled: actionable localized toast — machine sentence never shown', async () => {
    const machine = 'auth.method_lockout: at least one sign-in method must stay enabled';
    const w = await rejectAuthSave(
      new ApiError(machine, 422, {
        success: false,
        error: 'Validation failed',
        reason: 'all_methods_disabled',
        message: machine,
        errors: { 'auth.password.enabled': machine },
      }),
    );
    const toasts = useToastStore();
    const errorToast = toasts.toasts.find((t) => t.tone === 'error');
    expect(errorToast?.message).toBe(ALL_METHODS);
    // The raw wire debug token must not leak into the primary string.
    expect(errorToast?.message).not.toContain('auth.method_lockout');
    // No success signal: a rejected save is never shown as saved.
    expect(toasts.toasts.some((t) => t.message === 'Settings saved.')).toBe(false);
    // Honest dirty state: the draft survives the rejection and Save stays
    // armed — the form was NOT rolled forward to the failed value as "truth".
    expect(saveBtn(w).attributes('disabled')).toBeUndefined();
    expect(fieldSwitch(w, 'Enable password sign-in').props('modelValue')).toBe(false);
    // The touched field carries the actionable copy inline (role=alert row).
    expect(
      w.findAll('.admin-settings__error').some((el) => el.text() === ALL_METHODS),
    ).toBe(true);
    w.unmount();
  });

  it('R2 admin_lockout: its own distinct copy, echoed on every touched field', async () => {
    const machine = 'auth.method_lockout: 1 active administrator would lose all sign-in methods';
    const w = await rejectAuthSave(
      new ApiError(machine, 422, {
        success: false,
        error: 'Validation failed',
        reason: 'admin_lockout',
        message: machine,
        errors: {
          'auth.password.enabled': machine,
          'auth.webauthn.enabled': machine,
        },
      }),
      'Enable passkey (WebAuthn) sign-in',
    );
    const toasts = useToastStore();
    expect(toasts.toasts.find((t) => t.tone === 'error')?.message).toBe(ADMIN_LOCKOUT);
    const inline = w.findAll('.admin-settings__error').map((el) => el.text());
    expect(inline.filter((text) => text === ADMIN_LOCKOUT).length).toBe(2);
    w.unmount();
  });

  it('unknown 422 reason: generic localized line with the server detail appended', async () => {
    const w = await rejectAuthSave(
      new ApiError('A brand-new guard fired', 422, {
        success: false,
        reason: 'quantum_policy',
        message: 'A brand-new guard fired',
      }),
    );
    expect(useToastStore().toasts.find((t) => t.tone === 'error')?.message).toBe(
      `${GENERIC} (A brand-new guard fired)`,
    );
    w.unmount();
  });

  it('rejection without any server detail: generic line alone, no empty parentheses', async () => {
    const w = await rejectAuthSave(new ApiError('Unprocessable Entity', 422, {}));
    expect(useToastStore().toasts.find((t) => t.tone === 'error')?.message).toBe(GENERIC);
    w.unmount();
  });

  it('hostile server text: control characters stripped and markup rendered as text', async () => {
    const hostile = '<img src=x onerror=alert(1)>\u001b[2J escape please';
    const w = await rejectAuthSave(
      new ApiError(hostile, 422, { success: false, reason: 'quantum_policy', message: hostile }),
    );
    // Store-level: ESC no longer present, markup survives as literal text.
    const toastMessage = useToastStore().toasts.find((t) => t.tone === 'error')!.message;
    expect(toastMessage).toBe(`${GENERIC} (<img src=x onerror=alert(1)> [2J escape please)`);
    expect(toastMessage).not.toContain('\u001b');
    // DOM-level (mob13 responder law): the toast host must not materialize
    // markup from untrusted wire text — inert interpolation, not raw HTML.
    const host = mount(ToastHost, { attachTo: document.body });
    const el = document.body.querySelector('.phlix-toast__message')!;
    expect(el).not.toBeNull();
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(el.innerHTML).toContain('&lt;img');
    expect(el.textContent).not.toContain('\u001b');
    host.unmount();
    w.unmount();
  });

  it('403 on the settings save: permission copy, not the raw wire word', async () => {
    const w = await rejectAuthSave(new ApiError('Forbidden', 403, { message: 'Admin access required' }));
    expect(useToastStore().toasts.find((t) => t.tone === 'error')?.message).toBe(
      'You no longer have permission to change server settings. Sign in again as an administrator and try again.',
    );
    w.unmount();
  });

  it('409 on the settings save: reload-and-retry copy', async () => {
    const w = await rejectAuthSave(new ApiError('Conflict', 409, { message: 'State has moved' }));
    expect(useToastStore().toasts.find((t) => t.tone === 'error')?.message).toBe(
      'The server could not apply those settings in its current state. Reload the settings and try again.',
    );
    w.unmount();
  });

  it('detail longer than the cap is truncated, not dumped', async () => {
    const longMessage = `${'e'.repeat(500)}TAIL`;
    const w = await rejectAuthSave(new ApiError(longMessage, 422, { message: longMessage }));
    const toastMessage = useToastStore().toasts.find((t) => t.tone === 'error')!.message;
    expect(toastMessage.startsWith(`${GENERIC} (e`)).toBe(true);
    expect(toastMessage.endsWith('…)')).toBe(true);
    expect(toastMessage).not.toContain('TAIL');
    expect(toastMessage.length).toBeLessThan(GENERIC.length + 210);
    w.unmount();
  });
});

describe('Admin SettingsPage — save success refresh', () => {
  it('clears dirty state after a successful save (Save re-disabled)', async () => {
    const { client } = makeClient({ overridden: ['port-forward.port_forwarding.upnp_enabled'] });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(saveBtn(w).attributes('disabled')).toBeDefined();
    expect(w.text()).toContain('custom');
    w.unmount();
  });
});

describe('Admin SettingsPage — restart banner (§3.35)', () => {
  it('shows NO banner while a restart:true field is merely being edited', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    expect(restartBanner(w).exists()).toBe(false);
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    // Dirty, unsaved — a restart is not required yet.
    expect(restartBanner(w).exists()).toBe(false);
    w.unmount();
  });

  it('shows the banner AFTER a restart:true key is successfully saved', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    const banner = restartBanner(w);
    expect(banner.exists()).toBe(true);
    expect(banner.text()).toContain('Enable library scanner');
    expect(banner.text()).toContain('require a server restart');
    // The Restart button is reachable exactly when it is needed.
    expect(banner.text()).toContain('Restart server');
    w.unmount();
  });

  it('shows NO banner after saving a restart:false key', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subtitles');
    await w.find<HTMLInputElement>('#field-subtitles\\.default_language').setValue('ger');
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(restartBanner(w).exists()).toBe(false);
    w.unmount();
  });

  it('survives a page reload (state is persisted, not derived from dirty)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(restartBanner(w).exists()).toBe(true);
    w.unmount();

    // Fresh mount = fresh page load. localStorage is NOT cleared in between.
    const { client: client2 } = makeClient();
    const w2 = mountPage(client2);
    await flushPromises();
    expect(restartBanner(w2).exists()).toBe(true);
    expect(restartBanner(w2).text()).toContain('Enable library scanner');
    w2.unmount();
  });

  it('can be dismissed, and stays dismissed across a reload', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    await w.find('.settings-restart-banner__dismiss').trigger('click');
    await flushPromises();
    expect(restartBanner(w).exists()).toBe(false);
    w.unmount();

    const { client: client2 } = makeClient();
    const w2 = mountPage(client2);
    await flushPromises();
    expect(restartBanner(w2).exists()).toBe(false);
    w2.unmount();
  });

  it('POSTs the restart, waits for an OBSERVED down-and-back cycle, then clears the banner', async () => {
    // phlix-ui-admin-048: "back online" is earned only by a failed probe
    // followed by a successful one. Call 1 is the page load; the first poll
    // after the signal sees the server genuinely down; the next is recovery.
    let calls = 0;
    const getImpl = vi.fn(async () => {
      calls += 1;
      if (calls === 1 || calls > 2) {
        return {
          data: {
            settings: { ...SETTINGS },
            overridden: [],
            types: { ...TYPES },
            meta: { ...META },
          },
        };
      }
      throw new Error('ECONNREFUSED');
    });
    const { client, post } = makeClient({ getImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    await w.find('.settings-restart-banner__btn').trigger('click');
    // S136 — an explicit poller ceiling. `vi.waitFor` defaults to 1 000 ms and
    // `testTimeout` does not govern it, so this was the thinnest budget in the
    // suite: thinner than the 3 000 ms one that actually went red under three
    // concurrent full suites. Floor enforced by
    // `src/__tests__/vitest-timeout-budgets.test.ts`.
    await vi.waitFor(() => expect(restartBanner(w).exists()).toBe(false), { timeout: 15_000 });
    expect(post).toHaveBeenCalledWith('/api/v1/admin/restart', {});
    expect(calls, 'a dip must be observed before recovery is claimed').toBeGreaterThanOrEqual(3);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message === 'Server is back online.')).toBe(true);
    w.unmount();
  });

  it('never claims "back online" without a down-observation — warns and keeps the banner armed', async () => {
    // phlix-ui-admin-048: a server that answers every probe may have no-oped
    // the restart. The old code toasted "Server is back online." and cleared
    // the pending banner on that first happy probe — the truth arm is the
    // exact opposite: nothing is claimed, nothing is cleared.
    const { client } = makeClient(); // GET answers happily forever
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    await w.find('.settings-restart-banner__btn').trigger('click');
    const toasts = useToastStore();
    // S136 — explicit poller ceiling, same reason as the sibling test.
    await vi.waitFor(
      () =>
        expect(
          toasts.toasts.some((t) => t.tone === 'warning' && t.message.includes('no restart was observed')),
        ).toBe(true),
      { timeout: 15_000 },
    );
    expect(toasts.toasts.some((t) => t.message === 'Server is back online.')).toBe(false);
    expect(restartBanner(w).exists(), 'unproven restart keeps the banner armed').toBe(true);
    w.unmount();
  });

  it('stops polling and stays silent when the page unmounts mid-restart', async () => {
    // phlix-ui-admin-040: the wait belongs to the page. Once unmounted it must
    // stop hitting the API and skip its toast side effects entirely; the
    // localStorage-backed banner re-arms the honest state on the next visit.
    let calls = 0;
    const getImpl = vi.fn(async () => {
      calls += 1;
      if (calls === 1) {
        return {
          data: {
            settings: { ...SETTINGS },
            overridden: [],
            types: { ...TYPES },
            meta: { ...META },
          },
        };
      }
      throw new Error('ECONNREFUSED'); // server stays down: within budget the loop polls forever
    });
    const { client } = makeClient({ getImpl });
    // A generous budget so the loop is mid-flight at unmount time, unlike the
    // 60 ms harness other restart tests use.
    const w = mount(SettingsPage, {
      props: { client, restartPollIntervalMs: 20, restartPollTimeoutMs: 5000 },
      attachTo: document.body,
    });
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    await w.find('.settings-restart-banner__btn').trigger('click');
    // Let a few backoff probes fire against the down server, then navigate away.
    await new Promise((r) => setTimeout(r, 100));
    expect(calls, 'the poller must have been running before unmount').toBeGreaterThan(1);
    const callsAtUnmount = calls;
    w.unmount();
    await new Promise((r) => setTimeout(r, 300));
    expect(calls, 'poll loop must die with the page').toBe(callsAtUnmount);
    const toasts = useToastStore();
    expect(toasts.toasts.some((t) => t.message.includes('did not respond'))).toBe(false);
    expect(toasts.toasts.some((t) => t.message === 'Server is back online.')).toBe(false);
  });

  it('keeps the banner and reports a timeout when the server never comes back', async () => {
    // GET works for the initial load, then fails forever (server still down).
    let calls = 0;
    const getImpl = vi.fn(async () => {
      calls += 1;
      if (calls === 1) {
        return {
          data: {
            settings: { ...SETTINGS },
            overridden: [],
            types: { ...TYPES },
            meta: { ...META },
          },
        };
      }
      throw new Error('ECONNREFUSED');
    });
    const { client } = makeClient({ getImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    await w.find('.settings-restart-banner__btn').trigger('click');

    const toasts = useToastStore();
    // S136 — explicit poller ceiling, same reason as the sibling above.
    await vi.waitFor(
      () => expect(toasts.toasts.some((t) => t.message.includes('did not respond within'))).toBe(true),
      { timeout: 15_000 },
    );
    // The page never blanked into its error state, and the banner is still there.
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(restartBanner(w).exists()).toBe(true);
    expect(w.findAll('[role="tab"]').length).toBe(TAB_LABELS.length);
    w.unmount();
  });

  it('toasts and keeps the banner when the restart request itself fails', async () => {
    const postImpl = vi.fn().mockRejectedValue(new ApiError('Restart not permitted', 403));
    const { client } = makeClient({ postImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    await w.find('.settings-restart-banner__btn').trigger('click');
    await flushPromises();
    const toasts = useToastStore();
    // Wire-error survivor law: a code-less ApiError never reaches the toast as
    // raw server text — the generic restart line renders and the banner stands.
    expect(toasts.toasts.some((t) => t.message === 'Couldn’t restart server.')).toBe(true);
    expect(toasts.toasts.some((t) => t.message === 'Restart not permitted')).toBe(false);
    expect(restartBanner(w).exists()).toBe(true);
    w.unmount();
  });

  it('a mid-keystroke draft survives a probe landing (ui-admin-006)', async () => {
    // The probe that ends the restart wait used to re-apply the server's
    // settings over the form on every success: syncFormValues deleted every
    // typed value, clearDirty wiped the dirty flags and the armed secret
    // removal, and the fieldErrors reset dropped inline validation — silently,
    // mid-keystroke. The fix records the server's truth and keeps the draft.
    let calls = 0;
    const getImpl = vi.fn(async () => {
      calls += 1;
      // The probe (call 3) carries a different send_hour AND a new overridden
      // entry: the truth must still be recorded while the form is untouched.
      if (calls === 1 || calls > 2) {
        return {
          data: {
            settings: { ...SETTINGS, 'newsletter.send_hour': 3 },
            overridden: calls === 1 ? [] : ['newsletter.send_hour'],
            types: { ...TYPES },
            meta: { ...META },
          },
        };
      }
      throw new Error('ECONNREFUSED');
    });
    let puts = 0;
    const putImpl = vi.fn(async (_endpoint: string, body: { settings: Record<string, unknown> }) => {
      puts += 1;
      if (puts === 1) {
        return { data: { settings: { ...SETTINGS, ...body.settings }, overridden: [] } };
      }
      throw new ApiError('Validation failed', 400, {
        errors: { 'newsletter.send_hour': 'Must be between 0 and 23' },
      });
    });
    const { client } = makeClient({ getImpl, putImpl });
    const w = mountPage(client);
    await flushPromises();
    // Save a restart:true key: the banner arms and the page is clean.
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(restartBanner(w).exists()).toBe(true);
    // Arm a secret removal on another tab…
    await selectTab(w, 'Metadata');
    const removeBtn = w
      .findAllComponents(Button)
      .find((b) => b.text().trim() === 'Remove' && b.attributes('aria-label')?.includes('TMDb'));
    expect(removeBtn, 'Remove control for tmdb.api_key').toBeTruthy();
    await removeBtn!.trigger('click');
    await flushPromises();
    // …and land a rejected edit whose inline error is on screen (Newsletter).
    await selectTab(w, 'Newsletter');
    const input = w.find<HTMLInputElement>('#field-newsletter\\.send_hour');
    await input.setValue('5');
    await saveBtn(w).trigger('click');
    await flushPromises();
    // `.admin-settings__error`, not `[role="alert"]`: the armed restart banner
    // also carries role=alert and sits earlier in the DOM.
    expect(w.find('.admin-settings__error').text()).toContain('Must be between 0 and 23');
    // Mid-keystroke: the operator keeps typing over the rejected value.
    await input.setValue('17');
    await flushPromises();
    expect(w.find('.admin-settings__pending').text()).toContain('2 changes pending');
    // Fire the restart: dip, then the recovery probe lands on the live draft.
    await w.find('.settings-restart-banner__btn').trigger('click');
    // S136 — explicit poller ceiling, same reason as the sibling tests.
    await vi.waitFor(() => expect(restartBanner(w).exists()).toBe(false), { timeout: 15_000 });
    await flushPromises();
    // Every half of the old wipe is still intact:
    expect(input.element.value, 'typed draft survives the probe').toBe('17');
    expect(saveBtn(w).attributes('disabled'), 'still dirty after the probe').toBeUndefined();
    const pending = w.find('.admin-settings__pending').text();
    expect(pending, 'the armed removal survives').toContain('TMDb API key');
    expect(pending).toContain('Newsletter send hour');
    expect(w.find('.admin-settings__error').text(), 'inline error survives the probe').toContain(
      'Must be between 0 and 23',
    );
    // And the probe still recorded the server's truth: the overridden badge
    // appears only because call 3 re-read `overridden`.
    expect(w.text(), 'probe truth (overridden badge) still lands').toContain('custom');
    w.unmount();
  });

  it('a probe still re-syncs the form when nothing is pending (ui-admin-006)', async () => {
    // The flip side of the draft guard: with a clean form nothing can be lost,
    // and a restart may have changed the server's answer — so the probe still
    // refreshes the inputs.
    let calls = 0;
    const getImpl = vi.fn(async () => {
      calls += 1;
      if (calls === 1 || calls > 2) {
        return {
          data: {
            // Load renders 8 (the fixture); the recovery probe answers 3. A
            // clean page MUST pick that up — the draft guard is only for a
            // page with something to lose.
            settings: calls === 1 ? { ...SETTINGS } : { ...SETTINGS, 'newsletter.send_hour': 3 },
            overridden: [],
            types: { ...TYPES },
            meta: { ...META },
          },
        };
      }
      throw new Error('ECONNREFUSED');
    });
    const { client } = makeClient({ getImpl });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Subsystem');
    await fieldSwitch(w, 'Enable library scanner').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    await w.find('.settings-restart-banner__btn').trigger('click');
    // S136 — explicit poller ceiling, same reason as the sibling tests.
    await vi.waitFor(() => expect(restartBanner(w).exists()).toBe(false), { timeout: 15_000 });
    await selectTab(w, 'Newsletter');
    expect(
      w.find<HTMLInputElement>('#field-newsletter\\.send_hour').element.value,
      'the probe refreshed the clean form',
    ).toBe('3');
    w.unmount();
  });
});

describe('Admin SettingsPage — tab a11y (ui/Tabs adoption, R6.5a.2)', () => {
  it('uses roving tabindex: the active tab is 0, inactive tabs are -1', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const tabs = w.findAll('[role="tab"]');
    expect(tabs[0]!.attributes('tabindex')).toBe('0');
    expect(tabs[0]!.attributes('aria-selected')).toBe('true');
    expect(tabs[1]!.attributes('tabindex')).toBe('-1');
    expect(tabs[1]!.attributes('aria-selected')).toBe('false');
    w.unmount();
  });

  it('wires each tab to its panel via aria-controls ↔ tabpanel aria-labelledby', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const active = w.findAll('[role="tab"]').find((t) => t.attributes('aria-selected') === 'true')!;
    const panel = w.find('[role="tabpanel"]');
    expect(panel.exists()).toBe(true);
    expect(active.attributes('aria-controls')).toBe(panel.attributes('id'));
    expect(panel.attributes('aria-labelledby')).toBe(active.attributes('id'));
    w.unmount();
  });

  it('moves the active tab with ArrowRight (roving keyboard nav)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const list = w.find('[role="tablist"]');
    expect(w.find('[role="tab"][aria-selected="true"]').text().trim()).toBe('Auth');
    await list.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(w.find('[role="tab"][aria-selected="true"]').text().trim()).toBe('Markers');
    w.unmount();
  });
});

describe('Admin SettingsPage — muted all-advanced tab (S24)', () => {
  /** Find a rendered tab button by its visible label. */
  function tabByLabel(w: VueWrapper, label: string) {
    const el = w.findAll('[role="tab"]').find((t) => t.text().trim() === label);
    if (!el) throw new Error(`no tab labelled "${label}"`);
    return el;
  }

  it('mutes a tab whose fields are ALL advanced-tier (Matching), not a mixed tab (Transcoding), while Advanced mode is off', async () => {
    // Default (localStorage cleared in beforeEach) is Advanced mode OFF.
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    // `matching` = a single advanced-tier field → all-advanced → muted.
    expect(tabByLabel(w, 'Matching').classes()).toContain('is-muted');
    // `transcoding` mixes a standard field (hwaccel.enabled) with advanced ones → NOT muted.
    expect(tabByLabel(w, 'Transcoding').classes()).not.toContain('is-muted');
    w.unmount();
  });

  it('the muted tab is dimmed but NOT disabled — still selectable by click and keyboard', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const matching = tabByLabel(w, 'Matching');
    expect(matching.classes()).toContain('is-muted');
    expect(matching.attributes('disabled')).toBeUndefined();
    expect(matching.attributes('aria-disabled')).toBeUndefined();
    // Clicking the muted tab still selects it.
    await matching.trigger('click');
    await flushPromises();
    expect(w.find('[role="tab"][aria-selected="true"]').text().trim()).toBe('Matching');
    w.unmount();
  });

  it('no tab is muted once Advanced mode is on — including the all-advanced Matching tab', async () => {
    const prefs = useSettingsPrefsStore();
    prefs.setAdvancedMode(true);
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.findAll('[role="tab"]').some((t) => t.classes().includes('is-muted'))).toBe(false);
    expect(tabByLabel(w, 'Matching').classes()).not.toContain('is-muted');
    w.unmount();
  });
});

describe('Admin SettingsPage — §11 Definition of Done', () => {
  it('auto-renders a brand-new schema key with no UI change (correct tab, label, control, tier)', async () => {
    const newKey = 'future.brand_new_toggle';
    const { client } = makeClient({
      getImpl: vi.fn(async () => ({
        data: {
          settings: { ...SETTINGS, [newKey]: true },
          overridden: [],
          types: { ...TYPES, [newKey]: 'bool' },
          meta: {
            ...META,
            [newKey]: meta({
              label: 'A setting that did not exist yesterday',
              group: 'future-things',
              tier: 'advanced',
              restart: true,
              helpText: 'Invented by a schema author, rendered by nobody in particular.',
            }),
          },
        },
      })),
    });
    const w = mountPage(client);
    await flushPromises();
    // New tab appeared, humanised.
    expect(w.findAll('[role="tab"]').map((t) => t.text().trim())).toContain('Future Things');
    await selectTab(w, 'Future Things');
    // Correct label, control, tier gate and restart note — all from meta alone.
    expect(w.text()).toContain('A setting that did not exist yesterday');
    expect(fieldSwitch(w, 'A setting that did not exist yesterday').props('disabled')).toBe(true);
    expect(w.text()).toContain('Advanced');
    expect(w.find('.field-restart-note').exists()).toBe(true);
    w.unmount();
  });
});

/**
 * Explicit secret removal.
 *
 * Because secret inputs start blank and a blank field means "keep the stored
 * value", clearing the box cannot express "delete this". The Remove control is
 * the explicit opt-in, and `''` is the only value the server reads as "clear
 * it" (`update()` skips a secret only when it equals the mask sentinel).
 */
describe('Admin SettingsPage — removing a stored secret', () => {
  /** The rendered field block for a secret key. */
  function secretField(w: VueWrapper, key: string): HTMLElement {
    const input = w.find(`#field-${key.replace(/\./g, '\\.')}`);
    if (!input.exists()) throw new Error(`no field rendered for "${key}"`);
    const block = input.element.closest('.admin-settings__field');
    if (!block) throw new Error(`field "${key}" has no enclosing field block`);
    return block as HTMLElement;
  }

  /** The Remove / Undo button inside a secret field block, if rendered. */
  function fieldButton(w: VueWrapper, key: string, label: string) {
    const block = secretField(w, key);
    return w
      .findAllComponents(Button)
      .find((b) => b.text().trim() === label && block.contains(b.element));
  }

  it('offers Remove for a configured secret', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    expect(fieldButton(w, 'tmdb.api_key', 'Remove')).toBeTruthy();
    w.unmount();
  });

  it('does NOT offer Remove for a secret the server reports as unset', async () => {
    // Nothing to remove — the control would be a no-op that implies otherwise.
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    expect(fieldButton(w, 'trakt.client_secret', 'Remove')).toBeFalsy();
    expect(fieldButton(w, 'trakt.client_id', 'Remove')).toBeTruthy();
    w.unmount();
  });

  it('still offers Remove when the server reported no secretStatus at all', async () => {
    // Unknown ≠ unset. An older server's admin may well have a stored value and
    // must not be left without any way to clear it.
    const { client } = makeClient({ secretStatus: null });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    expect(fieldButton(w, 'tmdb.api_key', 'Remove')).toBeTruthy();
    w.unmount();
  });

  it('sends an empty string for a removed secret, which is what clears it', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await fieldButton(w, 'tmdb.api_key', 'Remove')!.trigger('click');
    await saveBtn(w).trigger('click');
    await flushPromises();
    const body = put.mock.calls[0]![1] as { settings: Record<string, unknown> };
    expect(body.settings['tmdb.api_key']).toBe('');
    w.unmount();
  });

  it('enables Save on an armed removal alone, with nothing else edited', async () => {
    // A pending removal is not "dirty" (an armed field is blank, which IS its
    // baseline), so without explicit handling the intent would be unsendable.
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    expect(saveBtn(w).props('disabled')).toBe(true);
    await fieldButton(w, 'tmdb.api_key', 'Remove')!.trigger('click');
    expect(saveBtn(w).props('disabled')).toBe(false);
    w.unmount();
  });

  it('Undo cancels a pending removal, leaving the secret out of the payload', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Scrobblers');
    await fieldButton(w, 'trakt.client_id', 'Remove')!.trigger('click');
    await fieldButton(w, 'trakt.client_id', 'Undo')!.trigger('click');
    // Nothing is pending any more, so make an unrelated edit to enable Save.
    await w.find<HTMLInputElement>('#field-trakt\\.redirect_uri').setValue('https://x.test/cb');
    await saveBtn(w).trigger('click');
    await flushPromises();
    const body = put.mock.calls[0]![1] as { settings: Record<string, unknown> };
    expect(body.settings).not.toHaveProperty('trakt.client_id');
    w.unmount();
  });

  it('announces the pending removal and disables the input so it cannot also carry a value', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await fieldButton(w, 'tmdb.api_key', 'Remove')!.trigger('click');
    const text = secretField(w, 'tmdb.api_key').textContent ?? '';
    expect(text).toContain('Will be removed');
    expect(text).not.toContain('Configured');
    const input = w.find<HTMLInputElement>('#field-tmdb\\.api_key');
    expect(input.attributes('disabled')).toBeDefined();
    expect(input.element.value).toBe('');
    w.unmount();
  });

  it('drops a half-typed replacement when Remove is clicked', async () => {
    // The two intents are mutually exclusive; the last one clicked must win,
    // and a stale keystroke must not ride along with the removal.
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    const input = w.find('#field-tmdb\\.api_key');
    await input.setValue('half-typed-new-key');
    await fieldButton(w, 'tmdb.api_key', 'Remove')!.trigger('click');
    await saveBtn(w).trigger('click');
    await flushPromises();
    const body = put.mock.calls[0]![1] as { settings: Record<string, unknown> };
    expect(body.settings['tmdb.api_key']).toBe('');
    w.unmount();
  });

  it('does not carry a pending removal across a reload', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await fieldButton(w, 'tmdb.api_key', 'Remove')!.trigger('click');
    await saveBtn(w).trigger('click');
    await flushPromises();
    // The save landed; the armed state must not survive to fire again.
    expect(saveBtn(w).props('disabled')).toBe(true);
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).toHaveBeenCalledTimes(1);
    w.unmount();
  });
});

describe('SettingsPage — admin padding + tab wrap layout (S23)', () => {
  const sfcSource = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'SettingsPage.vue'),
    'utf8',
  );
  const flat = sfcSource.replace(/\s+/g, ' ');
  const rule = (selector: string): string => {
    const start = flat.indexOf(`${selector} {`);
    expect(start, `expected a "${selector}" rule in the <style> block`).toBeGreaterThanOrEqual(0);
    return flat.slice(start, flat.indexOf('}', start) + 1);
  };

  it('the page root no longer centres a max-width box (AdminLayout owns the outer gutter)', () => {
    const block = rule('.admin-settings');
    expect(block).not.toContain('max-width');
    expect(block).not.toContain('margin: 0 auto');
    // The page keeps its own padding so content is never edge-to-edge.
    expect(block).toContain('padding: var(--space-6)');
  });

  it('the readable width is constrained on the INNER form instead', () => {
    expect(rule('.admin-settings__form')).toContain('max-width: 900px');
  });

  it('the header row wraps so the Advanced switch is never pushed off-screen', () => {
    expect(rule('.admin-settings__header-row')).toContain('flex-wrap: wrap');
  });

  it('the Advanced toggle never shrinks (flex-shrink: 0)', () => {
    expect(rule('.settings-advanced-toggle')).toContain('flex-shrink: 0');
  });
});

describe('Admin SettingsPage — R13-11 numeric save-gate', () => {
  /**
   * Dirty the Newsletter hour field, then fire the form's submit listener
   * DIRECTLY. A click on the submit button would first run the browser's own
   * constraint validation (out-of-range values never reach any JS handler),
   * which would make these pins test the platform instead of this page's
   * backstop gate. The valid-value + Enter pins below DO use the real
   * click/submit-button path.
   */
  async function trySaveHour(w: VueWrapper, put: ReturnType<typeof vi.fn>, value: string) {
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue(value);
    await w.find('form').element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flushPromises();
    return put;
  }

  it('blocks the PUT on an emptied numeric field', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await trySaveHour(w, put, '');
    expect(put).not.toHaveBeenCalled();
    expect(w.find('.admin-settings__error').text()).toContain('requires a number');
    expect(w.find('[role="alert"]').exists()).toBe(true);
    w.unmount();
  });

  it('blocks values above the schema maximum (min/max typed-past the spinner)', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await trySaveHour(w, put, '99');
    expect(put).not.toHaveBeenCalled();
    expect(w.find('.admin-settings__error').text()).toContain('at most 23');
    w.unmount();
  });

  it('blocks values below the schema minimum', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await trySaveHour(w, put, '-1');
    expect(put).not.toHaveBeenCalled();
    expect(w.find('.admin-settings__error').text()).toContain('at least 0');
    w.unmount();
  });

  it('blocks fractional input on an int key', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await trySaveHour(w, put, '6.5');
    expect(put).not.toHaveBeenCalled();
    expect(w.find('.admin-settings__error').text()).toContain('whole number');
    w.unmount();
  });

  it('a valid value PUTs as a real Number, not a string', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await trySaveHour(w, put, '5');
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'newsletter.send_hour': 5 },
    });
    w.unmount();
  });

  it('a dirty float outside its bound is also gated', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Markers');
    await w
      .find<HTMLInputElement>('#field-marker_detection\\.similarity_threshold')
      .setValue('1.5');
    await w.find('form').element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    expect(w.find('.admin-settings__error').text()).toContain('at most 1');
    w.unmount();
  });

  it('Enter (form submit) and the Save click run the exact same path', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('5');
    // The footer button is a real submit button — the ONLY handler is the
    // form's @submit. Firing submit (what Enter does natively) saves identically.
    const save = saveBtn(w);
    expect(save.attributes('type')).toBe('submit');
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(put).toHaveBeenCalledTimes(1);
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'newsletter.send_hour': 5 },
    });
    w.unmount();
  });
});

describe('Admin SettingsPage — R13-02 dirty visibility + leave guards', () => {
  it('badges the owning tab with its pending count, surviving tab switches', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.phlix-tabs__badge').exists()).toBe(false);
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('5');
    // Two edits on one tab → count 2 (hour + language would be another tab; use
    // two fields of the same tab for the count pin).
    await selectTab(w, 'Subtitles');
    await w.find<HTMLInputElement>('#field-subtitles\\.default_language').setValue('spa');
    const badgeFor = (label: string) =>
      w
        .findAll('[role="tab"]')
        .find((t) => t.text().startsWith(label))!
        .find('.phlix-tabs__badge');
    expect(badgeFor('Newsletter').exists(), 'dirty tab keeps its badge when left').toBe(true);
    expect(badgeFor('Newsletter').text()).toBe('1');
    expect(badgeFor('Subtitles').text()).toBe('1');
    // Undoing an edit clears its tab's badge.
    await w.find<HTMLInputElement>('#field-subtitles\\.default_language').setValue('eng');
    await flushPromises();
    expect(badgeFor('Subtitles').exists()).toBe(false);
    expect(badgeFor('Newsletter').exists()).toBe(true);
    w.unmount();
  });

  it('surfaces the pending key list at Save', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    expect(w.find('.admin-settings__pending').exists()).toBe(false);
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('5');
    const line = w.find('.admin-settings__pending');
    expect(line.attributes('role')).toBe('status');
    expect(line.text()).toContain('1 change pending');
    expect(line.text()).toContain('Newsletter send hour');
    w.unmount();
  });

  it('arms removal intent into the pending count without double-listing a dirty key', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    // Arm a secret removal: blank field, but a real pending PUT of ''.
    const removeBtn = w
      .findAllComponents(Button)
      .find((b) => b.text().trim() === 'Remove' && b.attributes('aria-label')?.includes('TMDb'));
    expect(removeBtn, 'Remove control for tmdb.api_key').toBeTruthy();
    await removeBtn!.trigger('click');
    await flushPromises();
    const line = w.find('.admin-settings__pending');
    expect(line.text()).toContain('1 change pending');
    expect(line.text()).toContain('TMDb API key');
    w.unmount();
  });

  it('beforeunload is prevented only while changes are pending', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    const fire = () => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(fire(), 'clean page must not nag').toBe(false);
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('5');
    expect(fire(), 'dirty page blocks tab close').toBe(true);
    // Unmount removes the listener: no leak into later tests.
    w.unmount();
    expect(fire()).toBe(false);
  });

  it('asks before navigating away with pending edits, and honours the answer', async () => {
    const { client } = makeClient();
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/settings', component: SettingsPage },
        { path: '/other', component: { template: '<div>other</div>' } },
      ],
    });
    await router.push('/settings');
    await router.isReady();
    const Harness = { template: '<router-view :client="client" restart-poll-interval-ms="1" restart-poll-timeout-ms="60" />', setup: () => ({ client }) };
    const w = mount(Harness, { global: { plugins: [router] } });
    await flushPromises();

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    // Clean page: no prompt at all.
    await router.push('/other');
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(router.currentRoute.value.path).toBe('/other');

    await router.push('/settings');
    await flushPromises();
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('5');
    // Dirty + declined: navigation aborts, stays on the form.
    await expect(router.push('/other')).resolves.toBeTruthy();
    await flushPromises();
    expect(confirmSpy).toHaveBeenCalledWith(
      'You have unsaved settings changes. Leave without saving them?',
    );
    expect(router.currentRoute.value.path).toBe('/settings');
    // Dirty + accepted: leaves.
    confirmSpy.mockReturnValue(true);
    await router.push('/other');
    expect(router.currentRoute.value.path).toBe('/other');
    confirmSpy.mockRestore();
    w.unmount();
  });
});

// ── Wire-error survivor law (REVIEW-UI-MIN2W follow-on, ui behavior wave-6) ──
// The settings loader rendered the raw relay/server `error` text into the
// EmptyState + toast, and the save fall-through arm showed raw ApiError text
// for non-rejection statuses. Registered codes localize; raw text never
// survives. Non-ApiError throws keep the page's prior arms verbatim.
describe('Admin SettingsPage — wire-error survivor law', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  it('localizes a code-carrying loader ApiError (card + mirrored toast)', async () => {
    const get = vi.fn().mockRejectedValue(new ApiError(RAW, 503, { error: RAW, code: 'server.offline' }));
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.text()).toContain(ERROR_MESSAGES.en['server.offline']);
    expect(empty.text()).not.toContain('SQLSTATE');
    expect(
      useToastStore().toasts.some((t) => t.tone === 'error' && t.message === ERROR_MESSAGES.en['server.offline']),
    ).toBe(true);
    w.unmount();
  });

  it('drops raw server text for a code-less loader ApiError (generic line)', async () => {
    const get = vi.fn().mockRejectedValue(new ApiError(RAW, 500, { error: RAW }));
    const w = mountPage({ get, post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient);
    await flushPromises();
    expect(w.findComponent(EmptyState).text()).toContain('Couldn’t load settings.');
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });

  it('save: a registered code on a non-rejection status localizes (fall-through arm)', async () => {
    const { client } = makeClient({
      putImpl: vi.fn().mockRejectedValue(new ApiError(RAW, 503, { error: RAW, code: 'server.offline' })),
    });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(
      useToastStore().toasts.some((t) => t.tone === 'error' && t.message === ERROR_MESSAGES.en['server.offline']),
    ).toBe(true);
    expect(
      useToastStore().toasts.some((t) => t.tone === 'error' && t.message.includes('SQLSTATE')),
    ).toBe(false);
    w.unmount();
  });

  it('save: a plain transport Error keeps the page generic — the suppression law held', async () => {
    const { client } = makeClient({ putImpl: vi.fn().mockRejectedValue(new TypeError('fetch exploded')) });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    const errorToast = useToastStore().toasts.find((t) => t.tone === 'error');
    expect(errorToast?.message).toBe('Couldn’t save settings.');
    expect(errorToast?.message).not.toContain('fetch exploded');
    w.unmount();
  });
});

// ── S-ui-admin-04 (phlix-ui-admin-011 + phlix-ui-admin-055) ─────────────────
describe('Admin SettingsPage — drift-shaped wire (S-ui-admin-04)', () => {
  /**
   * AdminSettingsController::loadSchemaMeta()'s `?? null` shape for
   * label/helpText/group (blob-verified at the step) reaching the page
   * UNNORMALIZED is the finding-era crash path: `tabs` feeds m.group to
   * humanizeGroup, and null.replace() throws — the whole tab bar failed to
   * render. Post-cure the boundary coerces the nulls to '' and groupOf()
   * buckets falsy groups under FALLBACK_GROUP ('other'), the same bucket
   * fallbackMeta and the dirty-tab badges use.
   */
  function driftGetImpl() {
    return vi.fn(async (endpoint: string) => {
      if (endpoint === '/api/v1/admin/settings') {
        return {
          data: {
            settings: { 'mystery.enabled': true },
            overridden: [],
            types: { 'mystery.enabled': 'bool' },
            meta: {
              'mystery.enabled': {
                label: null,
                helpText: null,
                helpLinks: [],
                tier: 'standard',
                group: null,
                enum: null,
                enumLabels: null,
                optionHelp: null,
                minimum: null,
                maximum: null,
                default: false,
                secret: false,
                restart: false,
              },
            },
            secretStatus: {},
          },
        };
      }
      throw new Error(`unexpected GET ${endpoint}`);
    });
  }

  it('buckets a null-group key under the Other tab instead of throwing', async () => {
    const { client } = makeClient({ getImpl: driftGetImpl() });
    const w = mountPage(client);
    await flushPromises();
    const tabTexts = w.findAll('[role="tab"]').map((t) => t.text().trim());
    expect(tabTexts).toContain('Other');
    await selectTab(w, 'Other');
    // Null label coerced at the boundary → getLabel's falsy fallback humanizes
    // the key; the bool type renders the Switch.
    expect(fieldSwitch(w, 'Enabled').props('modelValue')).toBe(true);
    expect(w.text()).not.toContain('null');
    w.unmount();
  });

  it('offers no help affordance for a null helpText', async () => {
    const { client } = makeClient({ getImpl: driftGetImpl() });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Other');
    // hasHelp('') is false — same falsy-presentation law the null would have
    // had IF the tabs render had not thrown first (pinning the end state).
    // Selector idiom copied from the existing help-disclosure pins (:1265).
    expect(w.find('.phlix-help-text').exists()).toBe(false);
    expect(w.text()).toContain('Enabled');
    w.unmount();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// S-admin-013 (ui-admin-014 / 027 / 058 / 060): the save/validation copy that
// used to sit in this page is catalog-bound — ONE canonical fix template with a
// {keys} slot, the sanitized server sentence inside a {detail} slot, the engine's
// parse complaint replaced by a position-only localized line, and a 400 body whose
// per-field values pass String() coercion before they reach a tile.
describe('Admin SettingsPage — save/validation copy rides the catalog (S-admin-013)', () => {
  // The `admin` group's leaf keys themselves contain dots — index the group with
  // an index signature so the dotted literals type-check (same idiom as the
  // TranscodingSettingsPage localization block).
  type AdminLeaf = Record<string, string>;
  const en = DEFAULT_MESSAGES.admin as AdminLeaf;
  const de = DE_MESSAGES.admin as AdminLeaf;

  /** The page source with every comment class removed (prose must not carry the
   *  phrase the gate forbids — convention 0b729a94). */
  function stripComments(src: string): string {
    return src
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
  }

  const pageSrc = stripComments(
    readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'SettingsPage.vue'), 'utf8'),
  );

  /** Mount with the complete German bundle as the consumer override. */
  function mountPageDe(client: ApiClient): VueWrapper {
    return mount(SettingsPage, {
      props: { client, restartPollIntervalMs: 1, restartPollTimeoutMs: 60 },
      global: { provide: { phlixConfig: { locale: 'de', messages: DE_MESSAGES } } },
      attachTo: document.body,
    });
  }

  /** Dirty the Newsletter hour and press Save; the PUT rejects with `rejection`. */
  async function rejectNewsletterSave(rejection: ApiError): Promise<VueWrapper> {
    const { client } = makeClient({ putImpl: vi.fn().mockRejectedValue(rejection) });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('5');
    await saveBtn(w).trigger('click');
    await flushPromises();
    return w;
  }

  it('the page source holds neither the forbidden phrase nor a re-inlined catalog value (grep-extinction)', () => {
    // Case-insensitive: the gate is the PHRASE, not its casing, and it runs on
    // the comment-stripped file so a docblock ABOUT the sentence cannot hold it.
    expect(pageSrc.toLowerCase()).not.toContain('fix the');
    // No byte-identical hardcoded equivalent of the copy that replaced it — the
    // sentences must render through their keys.
    for (const value of [
      en.fixBeforeSaving,
      en.settingsSaved,
      en.settingsRejectedDetail,
      en.settingsInvalidJsonAt,
      en.settingsInvalidJson,
    ]) {
      expect(pageSrc, `hardcoded catalog copy: ${JSON.stringify(value)}`).not.toContain(value);
    }
  });

  it('a V8 parse complaint renders as the localized position line — never the engine sentence (ui-admin-058)', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w.find<HTMLTextAreaElement>('#field-metadata\\.provider_priority').setValue('{ broken');
    await flushPromises();
    const alerts = w.findAll('[role="alert"]').map((e) => e.text());
    expect(alerts).toContain(en.settingsInvalidJsonAt.replace('{position}', '2'));
    // The engine's prose — the exact complaint this finding is about — is gone.
    expect(alerts.some((a) => /Unexpected|Expected property name|is not valid JSON/.test(a))).toBe(
      false,
    );
    w.unmount();
  });

  it('a parse failure the engine gives no offset for gets the position-less line, not the raw sentence', async () => {
    const { client } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w.find<HTMLTextAreaElement>('#field-metadata\\.provider_priority').setValue('not json');
    await flushPromises();
    const alerts = w.findAll('[role="alert"]').map((e) => e.text());
    expect(alerts).toContain(en.settingsInvalidJson);
    expect(alerts.some((a) => a.includes('is not valid JSON'))).toBe(false);
    w.unmount();
  });

  it('the JSON parse line follows the bundle (German, position slot filled)', async () => {
    const { client } = makeClient();
    const w = mountPageDe(client);
    await flushPromises();
    await selectTab(w, 'Metadata');
    await w.find<HTMLTextAreaElement>('#field-metadata\\.provider_priority').setValue('{ broken');
    await flushPromises();
    const alerts = w.findAll('[role="alert"]').map((e) => e.text());
    expect(alerts).toContain(de.settingsInvalidJsonAt.replace('{position}', '2'));
    expect(alerts).not.toContain(en.settingsInvalidJsonAt.replace('{position}', '2'));
    w.unmount();
  });

  it('the numeric save-gate toast is the ONE canonical fix template with the field named (ui-admin-027/060)', async () => {
    const { client, put } = makeClient();
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('');
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    expect(useToastStore().toasts.find((t) => t.tone === 'error')?.message).toBe(
      en.fixBeforeSaving.replace('{keys}', 'Newsletter send hour'),
    );
    w.unmount();
  });

  it('the fix template follows the bundle (German toast on the same gate)', async () => {
    const { client } = makeClient();
    const w = mountPageDe(client);
    await flushPromises();
    await selectTab(w, 'Newsletter');
    await w.find<HTMLInputElement>('#field-newsletter\\.send_hour').setValue('');
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    // The FIELD NAME is server meta (wire data, not chrome) so it stays as the
    // server sent it; the SENTENCE around it is the bundle's.
    expect(useToastStore().toasts.find((t) => t.tone === 'error')?.message).toBe(
      de.fixBeforeSaving.replace('{keys}', 'Newsletter send hour'),
    );
    w.unmount();
  });

  it('a non-string 400-body error value is String()-coerced before it reaches the tile (ui-admin-014)', async () => {
    const w = await rejectNewsletterSave(
      new ApiError('Validation failed', 400, {
        errors: { 'newsletter.send_hour': ['must be an integer', 'must be at least 0'] },
      }),
    );
    const inline = w.findAll('.admin-settings__error').map((el) => el.text());
    // The plugins.ts `pluginValidationErrors` idiom: `String(value)` — an array
    // joins to one readable line.
    expect(inline).toContain('must be an integer,must be at least 0');
    // Uncast, the raw array reached Vue interpolation, which JSON-dumps it.
    expect(inline.join('\n')).not.toContain('"must be an integer"');
    expect(useToastStore().toasts.find((t) => t.tone === 'error')?.message).toBe(
      en.fixBeforeSaving.replace('{keys}', 'Newsletter send hour'),
    );
    w.unmount();
  });

  it('an object-valued 400 error coerces like the plugins.ts idiom — a flat line, never a JSON dump', async () => {
    const w = await rejectNewsletterSave(
      new ApiError('Validation failed', 400, {
        errors: { 'newsletter.send_hour': { minimum: 0, maximum: 23 } },
      }),
    );
    const inline = w.findAll('.admin-settings__error').map((el) => el.text());
    expect(inline).toContain(String({}));
    expect(inline.join('\n')).not.toContain('"minimum"');
    w.unmount();
  });

  it('a 400 carrying a REGISTERED reason localizes through describeSaveRejection, not the field map (ui-admin-014)', async () => {
    const machine = 'auth.method_lockout: 1 active administrator would lose all sign-in methods';
    const { client } = makeClient({
      putImpl: vi.fn().mockRejectedValue(
        new ApiError(machine, 400, {
          success: false,
          reason: 'admin_lockout',
          message: machine,
          errors: { 'auth.password.enabled': machine },
        }),
      ),
    });
    const w = mountPage(client);
    await flushPromises();
    await selectTab(w, 'Auth');
    await fieldSwitch(w, 'Enable password sign-in').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    const toast = useToastStore().toasts.find((t) => t.tone === 'error')!.message;
    expect(toast).toBe(en.settingsRejectAdminLockout);
    expect(toast).not.toContain('auth.method_lockout');
    // The touched field carries OUR copy — the wire sentence never becomes a tile.
    expect(w.findAll('.admin-settings__error').map((el) => el.text())).toContain(
      en.settingsRejectAdminLockout,
    );
    w.unmount();
  });

  it('a 400 with an UNREGISTERED reason falls through to the coerced field map + fix template', async () => {
    const w = await rejectNewsletterSave(
      new ApiError('A brand-new guard fired', 400, {
        reason: 'quantum_policy',
        message: 'A brand-new guard fired',
        errors: { 'newsletter.send_hour': 'the hour is cursed' },
      }),
    );
    const toast = useToastStore().toasts.find((t) => t.tone === 'error')!.message;
    expect(toast).toBe(en.fixBeforeSaving.replace('{keys}', 'Newsletter send hour'));
    expect(toast).not.toContain('A brand-new guard fired');
    expect(w.findAll('.admin-settings__error').map((el) => el.text())).toContain(
      'the hour is cursed',
    );
    w.unmount();
  });

  it('the sanitized server sentence rides the catalog {detail} slot in the bundle (ui-admin-027)', async () => {
    const { client } = makeClient({
      putImpl: vi.fn().mockRejectedValue(new ApiError('Bad request', 400, { message: 'Bad request' })),
    });
    const w = mountPageDe(client);
    await flushPromises();
    await selectTab(w, 'Port Forward');
    await fieldSwitch(w, 'Enable UPnP port forwarding').vm.$emit('update:modelValue', false);
    await flushPromises();
    await saveBtn(w).trigger('click');
    await flushPromises();
    const toast = useToastStore().toasts.find((t) => t.tone === 'error')!.message;
    // One localized template with the detail interpolated — not the English
    // generic line with a parenthesized tail bolted on outside the catalog.
    expect(toast).toBe(de.settingsRejectedDetail.replace('{detail}', 'Bad request'));
    expect(toast).not.toContain(en.settingsRejected);
    w.unmount();
  });

  // MAJOR-2 pin (the estate's guard-plus-pin law for an own-property read of a
  // plain object literal): `rejectCopyKey` (SettingsPage.vue:906-910) tests
  // `Object.hasOwn` before indexing `REJECT_REASON_MESSAGES`. Without it a
  // hostile envelope naming a prototype member resolves through the chain to a
  // FUNCTION, which reaches `t()` as a key — `createTranslator` does
  // `key.indexOf('.')` (src/i18n/messages.ts:1636) and throws INSIDE
  // handleSubmit's own catch block, so the rejection escapes and the operator
  // gets no toast at all. Same shape as the pins at
  // `src/api/claimServer.test.ts:134`, `src/i18n/errors.test.ts:517` and
  // `src/utils/mediaTypeIcon.test.ts:79`.
  it('a prototype-key rejection reason degrades to the coerced field map, never a Function', async () => {
    // Every one of these is truthy through the prototype chain, so an
    // unguarded index would take the `copyKey &&` arm in
    // `describeSaveRejection` and hand a non-string to `t()`.
    for (const reason of ['constructor', 'toString', 'hasOwnProperty', 'valueOf', '__proto__']) {
      const w = await rejectNewsletterSave(
        new ApiError('A brand-new guard fired', 400, {
          reason,
          message: 'A brand-new guard fired',
          errors: { 'newsletter.send_hour': 'the hour is cursed' },
        }),
      );
      // The rejection surfaced instead of escaping the catch: an error toast
      // exists, and it is a STRING (never the inherited Function).
      const toast = useToastStore().toasts.find((t) => t.tone === 'error')?.message;
      expect(typeof toast, reason).toBe('string');
      // It falls through exactly like any other UNREGISTERED reason — the
      // catalog fix template naming the field, and the wire's own value on the
      // tile (the `quantum_policy` pin above is the registered-name mirror).
      expect(toast, reason).toBe(en.fixBeforeSaving.replace('{keys}', 'Newsletter send hour'));
      expect(toast, reason).not.toContain('A brand-new guard fired');
      expect(w.findAll('.admin-settings__error').map((el) => el.text()), reason).toContain(
        'the hour is cursed',
      );
      w.unmount();
    }
  });
});
