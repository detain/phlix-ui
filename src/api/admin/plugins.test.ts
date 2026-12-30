/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import type {
  PluginJob,
  PluginJobQueuedResult,
  PluginToggleResult,
  PluginUninstallResult,
} from './plugins';
import {
  AdminPluginsApi,
  PLUGIN_SECRET_MASK,
  pluginErrorCode,
  pluginValidationErrors,
  normaliseChannelInfo,
} from './plugins';
import { ApiError } from '../client';
import type { ApiClient } from '../client';

const samplePlugin = {
  id: 'anidb',
  name: 'anidb',
  version: '1.2.0',
  type: 'metadata',
  enabled: true,
  installed_at: '2026-06-12T00:00:00Z',
};

const sampleDetail = {
  ...samplePlugin,
  settings_schema: {
    api_key: { type: 'string', required: true, secret: true, label: 'API Key', description: 'Your AniDB key' },
    page_size: { type: 'int', required: false, secret: false, label: 'Page size', description: '', default: 25 },
    enabled_extra: { type: 'bool', required: false, secret: false, label: 'Extras', description: '' },
  },
  settings: { api_key: PLUGIN_SECRET_MASK, page_size: 25, enabled_extra: false },
};

function makeApi(handlers: {
  get?: (endpoint: string, params?: Record<string, string>) => unknown;
  post?: (endpoint: string, data?: unknown) => unknown;
  put?: (endpoint: string, data?: unknown) => unknown;
  del?: (endpoint: string) => unknown;
} = {}) {
  const get = vi.fn(async (endpoint: string, params?: Record<string, string>) =>
    handlers.get ? handlers.get(endpoint, params) : {},
  );
  const post = vi.fn(async (endpoint: string, data?: unknown) =>
    handlers.post ? handlers.post(endpoint, data) : {},
  );
  const put = vi.fn(async (endpoint: string, data?: unknown) =>
    handlers.put ? handlers.put(endpoint, data) : {},
  );
  const del = vi.fn(async (endpoint: string) => (handlers.del ? handlers.del(endpoint) : {}));
  const client = { get, post, put, patch: vi.fn(), delete: del } as unknown as ApiClient;
  return { api: new AdminPluginsApi(client), get, post, put, del };
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminPluginsApi — list / get', () => {
  it('GET /plugins unwraps { plugins } and defends to []', async () => {
    const { api, get } = makeApi({ get: () => ({ plugins: [samplePlugin] }) });
    const plugins = await api.list();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/plugins');
    expect(plugins).toHaveLength(1);
    expect(plugins[0].name).toBe('anidb');
    expect(plugins[0].enabled).toBe(true);
  });

  it('list() degrades to [] on a malformed payload', async () => {
    const { api } = makeApi({ get: () => ({ plugins: null }) });
    expect(await api.list()).toEqual([]);
  });

  it('GET /plugins/{name} unwraps { plugin } with schema + masked settings', async () => {
    const { api, get } = makeApi({ get: () => ({ plugin: sampleDetail }) });
    const detail = await api.get('anidb');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/plugins/anidb');
    expect(detail.settings_schema.api_key.secret).toBe(true);
    expect(detail.settings_schema.page_size.default).toBe(25);
    expect(detail.settings.api_key).toBe(PLUGIN_SECRET_MASK);
  });

  it('get() defends missing schema/settings to empty objects', async () => {
    const { api } = makeApi({ get: () => ({ plugin: { ...samplePlugin } }) });
    const detail = await api.get('anidb');
    expect(detail.settings_schema).toEqual({});
    expect(detail.settings).toEqual({});
    expect(detail.secret_status).toEqual({});
  });

  it('get() passes through the secret_status map', async () => {
    const detail = { ...sampleDetail, secret_status: { api_key: { set: true, length: 24 } } };
    const { api } = makeApi({ get: () => ({ plugin: detail }) });
    const got = await api.get('anidb');
    expect(got.secret_status?.api_key).toEqual({ set: true, length: 24 });
  });

  it('get() drops malformed secret_status entries rather than trusting them', async () => {
    const detail = {
      ...sampleDetail,
      secret_status: {
        good: { set: true, length: 12 },
        // `set` must be a real `true` — a truthy stand-in degrades to "not
        // configured" rather than claiming a secret exists when it may not.
        truthy_not_true: { set: 1, length: 5 },
        bad_length: { set: true, length: 'lots' },
        not_an_object: 'nope',
        null_entry: null,
      },
    };
    const { api } = makeApi({ get: () => ({ plugin: detail }) });
    const got = await api.get('anidb');
    expect(got.secret_status).toEqual({
      good: { set: true, length: 12 },
      truthy_not_true: { set: false, length: 5 },
      bad_length: { set: true, length: 0 },
    });
  });

  it('get() defends a non-record secret_status to an empty map', async () => {
    const { api } = makeApi({ get: () => ({ plugin: { ...sampleDetail, secret_status: [] } }) });
    const detail = await api.get('anidb');
    expect(detail.secret_status).toEqual({});
  });

  it('encodes the plugin name in the URL', async () => {
    const { api, get } = makeApi({ get: () => ({ plugin: sampleDetail }) });
    await api.get('my plugin');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/plugins/my%20plugin');
  });
});

describe('AdminPluginsApi — install / enable / disable / uninstall', () => {
  it('POST /plugins/install sends { url }', async () => {
    const { api, post } = makeApi({
      post: () => ({ job: { id: 'pj-1', kind: 'install', state: 'queued' } }),
    });
    await api.install('https://example.com/p.zip');
    expect(post).toHaveBeenCalledWith('/api/v1/admin/plugins/install', {
      url: 'https://example.com/p.zip',
    });
  });

  it('POST /plugins/{name}/enable', async () => {
    const { api, post } = makeApi();
    await api.enable('anidb');
    expect(post).toHaveBeenCalledWith('/api/v1/admin/plugins/anidb/enable');
  });

  it('POST /plugins/{name}/disable', async () => {
    const { api, post } = makeApi();
    await api.disable('anidb');
    expect(post).toHaveBeenCalledWith('/api/v1/admin/plugins/anidb/disable');
  });

  it('DELETE /plugins/{name} uninstalls', async () => {
    const { api, del } = makeApi();
    await api.uninstall('anidb');
    expect(del).toHaveBeenCalledWith('/api/v1/admin/plugins/anidb');
  });
});

describe('AdminPluginsApi — updateSettings', () => {
  it('PUT /plugins/{name}/settings wraps the body in { settings } and returns refreshed detail', async () => {
    const { api, put } = makeApi({ put: () => ({ plugin: sampleDetail }) });
    const detail = await api.updateSettings('anidb', { page_size: 50 });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/plugins/anidb/settings', {
      settings: { page_size: 50 },
    });
    expect(detail.settings.api_key).toBe(PLUGIN_SECRET_MASK);
  });
});

const CHANNEL_INFO = {
  channel: 'stable',
  options: [
    { value: 'stable', label: 'Stable (recommended)', description: 'The default.', advanced: false },
    { value: 'dev', label: 'Development (advanced)', description: 'Opt-in: tracks master.', advanced: true },
  ],
};

describe('AdminPluginsApi — catalog channel (S27)', () => {
  it('GET /plugins/catalog/channel returns the channel + options', async () => {
    const { api, get } = makeApi({
      get: (endpoint) => (endpoint === '/api/v1/admin/plugins/catalog/channel' ? CHANNEL_INFO : {}),
    });
    const info = await api.getChannel();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/plugins/catalog/channel');
    expect(info.channel).toBe('stable');
    expect(info.options).toHaveLength(2);
    expect(info.options[1]).toMatchObject({ value: 'dev', advanced: true });
  });

  it('PUT /plugins/catalog/channel wraps the body in { channel } and returns the persisted info', async () => {
    const { api, put } = makeApi({ put: () => ({ ...CHANNEL_INFO, channel: 'dev' }) });
    const info = await api.setChannel('dev');
    expect(put).toHaveBeenCalledWith('/api/v1/admin/plugins/catalog/channel', { channel: 'dev' });
    expect(info.channel).toBe('dev');
  });

  it('defends a malformed / older-server response to the safe stable default', () => {
    expect(normaliseChannelInfo(undefined)).toEqual({ channel: 'stable', options: [] });
    expect(normaliseChannelInfo({ channel: '', options: 'nope' })).toEqual({
      channel: 'stable',
      options: [],
    });
    // Options without a value are dropped; advanced coerces strictly to boolean.
    const info = normaliseChannelInfo({
      channel: 'dev',
      options: [{ label: 'no value' }, { value: 'dev', advanced: 'yes' }],
    });
    expect(info.channel).toBe('dev');
    expect(info.options).toEqual([{ value: 'dev', label: 'dev', description: '', advanced: false }]);
  });

  it('the catalog() response exposes normalised channel info when present', async () => {
    const { api } = makeApi({
      get: (endpoint) =>
        endpoint === '/api/v1/admin/plugins/catalog'
          ? { default_source: 'x', sources: [], catalogs: [], errors: [], channel: CHANNEL_INFO }
          : {},
    });
    const res = await api.catalog();
    expect(res.channel?.channel).toBe('stable');
    expect(res.channel?.options).toHaveLength(2);
  });
});

describe('pluginErrorCode', () => {
  it('extracts the install error { code } from an ApiError body', () => {
    const err = new ApiError('Install failed', 400, { code: 'plugin.install_failed' });
    expect(pluginErrorCode(err)).toBe('plugin.install_failed');
  });

  it('returns null for a non-ApiError or codeless body', () => {
    expect(pluginErrorCode(new Error('boom'))).toBeNull();
    expect(pluginErrorCode(new ApiError('x', 400, {}))).toBeNull();
  });
});

describe('pluginValidationErrors', () => {
  it('extracts the per-field { errors } map from a 400 validation_failed', () => {
    const err = new ApiError('invalid', 400, {
      code: 'plugin.settings.validation_failed',
      errors: { api_key: 'required', page_size: 'must be an integer' },
    });
    expect(pluginValidationErrors(err)).toEqual({
      api_key: 'required',
      page_size: 'must be an integer',
    });
  });

  it('returns {} when the error has no errors map', () => {
    expect(pluginValidationErrors(new Error('boom'))).toEqual({});
    expect(pluginValidationErrors(new ApiError('x', 400, { code: 'x' }))).toEqual({});
  });
});

/**
 * S-ui-admin-03 pins — phlix-ui-admin-012 (updateSettings secret_status
 * normalization), -031 (pluginErrorCode docblock relocation), -032 (typed
 * lifecycle mutators). Additive-only ride of this pre-existing suite.
 */
describe('AdminPluginsApi — S-ui-admin-03 pins', () => {
  it('updateSettings() normalizes drifted truthy/falsey set values under the same law as get() [admin-012]', async () => {
    const raw = {
      good: { set: true, length: 24 },
      // `set` must be a real `true` — a drifted truthy stand-in degrades to
      // "not configured", and a string '0' (TRUTHY in JS) must not flip a
      // still-secret field to set.
      truthy_not_true: { set: 1, length: 5 },
      string_zero: { set: '0', length: 7 },
      bad_length: { set: true, length: 'lots' },
      not_an_object: 'nope',
    };
    const { api } = makeApi({ put: () => ({ plugin: { ...sampleDetail, secret_status: raw } }) });
    const detail = await api.updateSettings('anidb', { page_size: 50 });
    expect(detail.secret_status).toEqual({
      good: { set: true, length: 24 },
      truthy_not_true: { set: false, length: 5 },
      string_zero: { set: false, length: 7 },
      bad_length: { set: true, length: 0 },
    });
  });

  it('updateSettings() normalizes an absent secret_status to {} ("unknown"), same as get() [admin-012]', async () => {
    const { api } = makeApi({ put: () => ({ plugin: { ...samplePlugin } }) });
    const detail = await api.updateSettings('anidb', { page_size: 50 });
    expect(detail.secret_status).toEqual({});
  });

  it('updateSettings() leaves a well-formed secret_status unchanged — no behavior change on valid data [admin-012]', async () => {
    const { api } = makeApi({
      put: () => ({
        plugin: { ...sampleDetail, secret_status: { api_key: { set: true, length: 24 } } },
      }),
    });
    const detail = await api.updateSettings('anidb', { api_key: 'new' });
    expect(detail.secret_status).toEqual({ api_key: { set: true, length: 24 } });
  });

  it('pluginErrorCode carries its explanatory docblock directly above the function [admin-031]', () => {
    const src = readFileSync('src/api/admin/plugins.ts', 'utf8');
    // The block's tail sentence must sit immediately above the function it explains…
    expect(
      /Lets the UI map a code to a helpful message instead of the generic text\.\s*\*\/\s*\nexport function pluginErrorCode/.test(
        src,
      ),
    ).toBe(true);
    // …and must no longer float above the normalisePluginSecretStatus region.
    const idx = src.indexOf('Lets the UI map a code to a helpful message');
    expect(src.slice(idx, src.indexOf('export function pluginErrorCode'))).not.toContain(
      'normalisePluginSecretStatus',
    );
  });

  it('the lifecycle mutators declare typed results, not Promise<unknown> [admin-032]', () => {
    const src = readFileSync('src/api/admin/plugins.ts', 'utf8');
    // Zero-widening census: the ONLY Promise<unknown> sites were the five
    // mutators; a reintroduced one (M2 mutant) reddens this exact pin.
    expect(src.match(/Promise<unknown>/g) ?? []).toHaveLength(0);
    for (const sig of [
      'install(url: string): Promise<PluginJobQueuedResult>',
      'enable(name: string): Promise<PluginToggleResult>',
      'disable(name: string): Promise<PluginToggleResult>',
      'uninstall(name: string): Promise<PluginUninstallResult>',
      'updatePlugin(name: string): Promise<PluginJobQueuedResult>',
      'updateAll(): Promise<PluginJobQueuedResult>',
    ]) {
      expect(src).toContain(sig);
    }
  });

  it('the lifecycle result interfaces are exported so consumers name them without casting [admin-032]', () => {
    const src = readFileSync('src/api/admin/plugins.ts', 'utf8');
    for (const iface of [
      'export interface PluginJobQueuedResult',
      'export interface PluginJob',
      'export interface PluginToggleResult',
      'export interface PluginUninstallResult',
    ]) {
      expect(src).toContain(iface);
    }
    // S-admin-003 cured the manifest→job drift: the pre-async result types are
    // gone and must not come back (they describe envelopes the server no longer
    // sends — a reintroduced one is a type lying about the wire again).
    for (const dead of [
      'export interface PluginInstallResult',
      'export interface PluginUpdateResult',
      'export interface UpdateAllResult',
    ]) {
      expect(src).not.toContain(dead);
    }
  });

  it('the typed mutators pass the server wire shapes through untouched (runtime unchanged) [admin-032]', async () => {
    const toggle = { plugin: { name: 'anidb', enabled: true } };
    const r1: PluginToggleResult = await makeApi({ post: () => toggle }).api.enable('anidb');
    expect(r1).toEqual(toggle);

    const r2: PluginToggleResult = await makeApi({
      post: () => ({ plugin: { name: 'anidb', enabled: false } }),
    }).api.disable('anidb');
    expect(r2.plugin.enabled).toBe(false);

    const r3: PluginUninstallResult = await makeApi({
      del: () => ({ uninstalled: true, name: 'anidb' }),
    }).api.uninstall('anidb');
    expect(r3).toEqual({ uninstalled: true, name: 'anidb' });

    const updJob = { job: { id: 'pj-4', kind: 'update', state: 'queued' } };
    const r4: PluginJobQueuedResult = await makeApi({
      post: () => updJob,
    }).api.updatePlugin('anidb');
    expect(r4).toEqual(updJob);

    const insJob = { job: { id: 'pj-5', kind: 'install', state: 'queued' } };
    const r5: PluginJobQueuedResult = await makeApi({
      post: () => insJob,
    }).api.install('https://example.com/p.zip');
    expect(r5).toEqual(insJob);

    const allJob = { job: { id: 'pj-6', kind: 'update_all', state: 'queued' } };
    const r6: PluginJobQueuedResult = await makeApi({
      post: () => allJob,
    }).api.updateAll();
    expect(r6).toEqual(allJob);
  });
});

describe('AdminPluginsApi — job poll (S-admin-003)', () => {
  const DONE_JOB = {
    id: 'pj-1',
    kind: 'install',
    state: 'done',
    result: { plugin: { name: 'trakt', version: '1.5.0' } },
    error: null,
    requested_by: 'admin-1',
    queued_at: '2026-12-30 12:00:00',
    started_at: '2026-12-30 12:00:01',
    completed_at: '2026-12-30 12:02:03',
  };

  it('GET /plugins/jobs/{id} unwraps { job } and keeps the done-job result', async () => {
    const { api, get } = makeApi({ get: () => ({ job: DONE_JOB }) });
    const job: PluginJob | null = await api.jobStatus('pj-1');
    expect(get).toHaveBeenCalledWith('/api/v1/admin/plugins/jobs/pj-1');
    expect(job?.state).toBe('done');
    expect(job?.result?.plugin?.version).toBe('1.5.0');
    expect(job?.error).toBeNull();
  });

  it('jobStatus encodes the id and maps a body without a job to null', async () => {
    const { api, get } = makeApi({ get: () => ({}) });
    expect(await api.jobStatus('pj/1')).toBeNull();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/plugins/jobs/pj%2F1');
  });
});
