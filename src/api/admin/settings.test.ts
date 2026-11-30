/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { AdminSettingsApi } from './settings';
import type { SettingMeta } from './settings';
import type { ApiClient } from '../client';

/** One `meta` entry in the exact 13-field shape the server emits. */
const TMDB_META: SettingMeta = {
  label: 'TMDb API key',
  helpText: 'Required for posters, cast and ratings.',
  helpLinks: [{ text: 'TMDb API', url: 'https://developer.themoviedb.org/docs' }],
  tier: 'standard',
  group: 'metadata',
  enum: null,
  enumLabels: null,
  optionHelp: null,
  minimum: null,
  maximum: null,
  default: '',
  secret: true,
  restart: false,
};

function clientWith(over: Partial<Record<'get' | 'put', ReturnType<typeof vi.fn>>>): {
  client: ApiClient;
  get: ReturnType<typeof vi.fn>;
  put: ReturnType<typeof vi.fn>;
} {
  const get = over.get ?? vi.fn();
  const put = over.put ?? vi.fn();
  return { client: { get, put } as unknown as ApiClient, get, put };
}

describe('AdminSettingsApi', () => {
  it('get() issues GET /api/v1/admin/settings and unwraps the data envelope', async () => {
    const settings = { 'hwaccel.enabled': true, 'tmdb.api_key': 'secret' };
    const { client, get } = clientWith({
      get: vi.fn().mockResolvedValue({
        data: {
          settings,
          overridden: ['hwaccel.enabled'],
          types: { 'hwaccel.enabled': 'bool', 'tmdb.api_key': 'string' },
          meta: { 'tmdb.api_key': TMDB_META },
        },
      }),
    });
    const api = new AdminSettingsApi(client);
    const res = await api.get();
    expect(get).toHaveBeenCalledWith('/api/v1/admin/settings');
    expect(res.settings).toEqual(settings);
    expect(res.overridden).toEqual(['hwaccel.enabled']);
    expect(res.types).toEqual({ 'hwaccel.enabled': 'bool', 'tmdb.api_key': 'string' });
    expect(res.meta).toEqual({ 'tmdb.api_key': TMDB_META });
  });

  it('get() passes the full 13-field meta block through untouched', async () => {
    const { client } = clientWith({
      get: vi.fn().mockResolvedValue({ data: { meta: { 'tmdb.api_key': TMDB_META } } }),
    });
    const api = new AdminSettingsApi(client);
    const res = await api.get();
    expect(Object.keys(res.meta['tmdb.api_key']!).sort()).toEqual(
      [
        'default',
        'enum',
        'enumLabels',
        'group',
        'helpLinks',
        'helpText',
        'label',
        'maximum',
        'minimum',
        'optionHelp',
        'restart',
        'secret',
        'tier',
      ].sort(),
    );
    expect(res.meta['tmdb.api_key']!.secret).toBe(true);
    expect(res.meta['tmdb.api_key']!.tier).toBe('standard');
  });

  it('get() degrades every field to empty when the payload is malformed', async () => {
    const { client } = clientWith({ get: vi.fn().mockResolvedValue({}) });
    const api = new AdminSettingsApi(client);
    const res = await api.get();
    expect(res).toEqual({ settings: {}, overridden: [], types: {}, meta: {}, secretStatus: {} });
  });

  it('get() degrades non-object/array fields defensively', async () => {
    const { client } = clientWith({
      get: vi.fn().mockResolvedValue({
        data: { settings: ['not', 'a', 'record'], overridden: 'nope', types: 42, meta: 'nope' },
      }),
    });
    const api = new AdminSettingsApi(client);
    const res = await api.get();
    expect(res).toEqual({ settings: {}, overridden: [], types: {}, meta: {}, secretStatus: {} });
  });

  it('get() degrades a MISSING meta block to {} (older server, no metadata)', async () => {
    const { client } = clientWith({
      get: vi.fn().mockResolvedValue({
        data: { settings: { 'tmdb.api_key': 'k' }, overridden: [], types: { 'tmdb.api_key': 'string' } },
      }),
    });
    const api = new AdminSettingsApi(client);
    const res = await api.get();
    expect(res.meta).toEqual({});
    expect(res.types).toEqual({ 'tmdb.api_key': 'string' });
  });

  it('get() surfaces the secretStatus map keyed by secret key', async () => {
    const { client } = clientWith({
      get: vi.fn().mockResolvedValue({
        data: {
          // What the server really sends: the mask, never the value.
          settings: { 'tmdb.api_key': '***', 'trakt.client_secret': '***' },
          overridden: [],
          types: { 'tmdb.api_key': 'string', 'trakt.client_secret': 'string' },
          meta: { 'tmdb.api_key': TMDB_META },
          secretStatus: {
            'tmdb.api_key': { set: true, length: 32 },
            'trakt.client_secret': { set: false, length: 0 },
          },
        },
      }),
    });
    const api = new AdminSettingsApi(client);
    const res = await api.get();
    expect(res.secretStatus).toEqual({
      'tmdb.api_key': { set: true, length: 32 },
      'trakt.client_secret': { set: false, length: 0 },
    });
  });

  it('get() degrades a MISSING secretStatus to {} (older server)', async () => {
    const { client } = clientWith({
      get: vi.fn().mockResolvedValue({
        data: { settings: { 'tmdb.api_key': '***' }, overridden: [], types: {}, meta: {} },
      }),
    });
    const api = new AdminSettingsApi(client);
    expect((await api.get()).secretStatus).toEqual({});
  });

  it('get() treats a malformed secretStatus entry as NOT configured', async () => {
    // Claiming "Configured" off a garbage payload would be the dangerous
    // failure: an admin could believe a credential is stored when it is not.
    const { client } = clientWith({
      get: vi.fn().mockResolvedValue({
        data: {
          settings: {},
          overridden: [],
          types: {},
          meta: {},
          secretStatus: {
            'a.key': { set: 'yes', length: '32' },
            'b.key': 'not-a-record',
            'c.key': { set: true, length: Number.NaN },
            'd.key': { set: true },
          },
        },
      }),
    });
    const api = new AdminSettingsApi(client);
    const res = await api.get();
    expect(res.secretStatus).toEqual({
      'a.key': { set: false, length: 0 },
      'c.key': { set: true, length: 0 },
      'd.key': { set: true, length: 0 },
    });
    expect(res.secretStatus).not.toHaveProperty('b.key');
  });

  it('save() issues PUT with the { settings } body and unwraps data', async () => {
    const { client, put } = clientWith({
      put: vi.fn().mockResolvedValue({
        data: { settings: { 'hwaccel.enabled': false }, overridden: ['hwaccel.enabled'] },
      }),
    });
    const api = new AdminSettingsApi(client);
    const res = await api.save({ 'hwaccel.enabled': false });
    expect(put).toHaveBeenCalledWith('/api/v1/admin/settings', {
      settings: { 'hwaccel.enabled': false },
    });
    expect(res.settings).toEqual({ 'hwaccel.enabled': false });
    expect(res.overridden).toEqual(['hwaccel.enabled']);
  });

  it('save() degrades to empty on a malformed payload', async () => {
    const { client } = clientWith({ put: vi.fn().mockResolvedValue({ data: {} }) });
    const api = new AdminSettingsApi(client);
    const res = await api.save({ x: 1 });
    expect(res).toEqual({ settings: {}, overridden: [] });
  });

  it('save() propagates an ApiError thrown by the client', async () => {
    const { client } = clientWith({
      put: vi.fn().mockRejectedValue(new Error('Validation failed')),
    });
    const api = new AdminSettingsApi(client);
    await expect(api.save({ 'discovery.discovery_port': 0 })).rejects.toThrow('Validation failed');
  });

  it('get() propagates an ApiError thrown by the client', async () => {
    const { client } = clientWith({
      get: vi.fn().mockRejectedValue(new Error('Internal server error')),
    });
    const api = new AdminSettingsApi(client);
    await expect(api.get()).rejects.toThrow('Internal server error');
  });
});

// ── S-ui-admin-04 (phlix-ui-admin-011 + phlix-ui-admin-055) ─────────────────
// The finding-era get() blind-cast data.types/data.meta to typed records after
// only a CONTAINER isRecord check, so server-shape drift (nulls, nested
// objects, non-strings) flowed into consumers typed to assume strings — while
// the sibling secretStatus was already normalized per entry. The phlix-server
// origin/master blob src/Server/Http/Controllers/Admin/AdminSettingsController
// .php:314, :315, :320 really does emit `label`/`helpText`/`group` as explicit
// JSON nulls ($def['label'] ?? null etc. — blob-verified at this step), so
// these are LIVE wire shapes, not hypotheticals. The cure is per-entry
// normalization with the module's own drop/coerce idiom.

/** A full valid wire meta entry with arbitrary JSON-level overrides. */
function wireMeta(over: Record<string, unknown>): Record<string, unknown> {
  return {
    label: 'L',
    helpText: 'H',
    helpLinks: [],
    tier: 'standard',
    group: 'g',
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

async function getOnce(data: Record<string, unknown>) {
  const { client } = clientWith({ get: vi.fn().mockResolvedValue({ data }) });
  return new AdminSettingsApi(client).get();
}

describe('AdminSettingsApi.get() boundary — types map (S-ui-admin-04)', () => {
  it('drops type entries whose value is not a string (null/object/number)', async () => {
    const res = await getOnce({
      types: { 'a.enabled': 'bool', 'b.count': null, 'c.mode': { nested: true }, 'd.hour': 5 },
      meta: {},
    });
    // Absent IS the consumers' designed state: SettingsPage.vue fieldType()
    // already falls back to 'string' for keys the map does not describe, so a
    // malformed wire value must land there, not masquerade as a typed string.
    expect(res.types).toEqual({ 'a.enabled': 'bool' });
    expect(res.types).not.toHaveProperty('b.count');
    expect(res.types).not.toHaveProperty('c.mode');
    expect(res.types).not.toHaveProperty('d.hour');
  });

  it('keeps a known-good types map identical', async () => {
    const types = { 'a.enabled': 'bool', 'd.hour': 'int', 'x': 'string', 'y': 'float', 'z': 'json' };
    const res = await getOnce({ types, meta: {} });
    expect(res.types).toEqual(types);
  });
});

describe('AdminSettingsApi.get() boundary — meta entries (S-ui-admin-04)', () => {
  it("coerces the server's `?? null` meta strings to empty, never null", async () => {
    // This is AdminSettingsController::loadSchemaMeta()'s null shape verbatim
    // (phlix-ui-admin-055). getLabel()/groupOf() fall back on falsy strings,
    // so '' preserves presentation while keeping the interface honest.
    const res = await getOnce({
      types: { 'k.a': 'string' },
      meta: { 'k.a': wireMeta({ label: null, helpText: null, group: null }) },
    });
    expect(res.meta['k.a']!.label).toBe('');
    expect(res.meta['k.a']!.helpText).toBe('');
    expect(res.meta['k.a']!.group).toBe('');
    expect(typeof res.meta['k.a']!.label).toBe('string');
  });

  it('coerces non-string meta string-fields and off-union tier values', async () => {
    const res = await getOnce({
      meta: {
        'k.b': wireMeta({ label: { deep: 'object' }, helpText: 42, group: ['a'], tier: 'ADVANCED' }),
      },
    });
    expect(res.meta['k.b']!.label).toBe('');
    expect(res.meta['k.b']!.helpText).toBe('');
    expect(res.meta['k.b']!.group).toBe('');
    // tier is the two-member union; only the literal 'advanced' is advanced.
    expect(res.meta['k.b']!.tier).toBe('standard');
  });

  it('drops meta entries that are not records (the sibling secretStatus law)', async () => {
    const res = await getOnce({
      meta: { 'k.ok': wireMeta({}), 'k.bad': 'not-a-record', 'k.nul': null },
    });
    expect(Object.keys(res.meta)).toEqual(['k.ok']);
  });

  it('strictly coerces secret/restart so only real true is true', async () => {
    const res = await getOnce({
      meta: { 'k.c': wireMeta({ secret: 'yes', restart: 1 }) },
    });
    expect(res.meta['k.c']!.secret).toBe(false);
    expect(res.meta['k.c']!.restart).toBe(false);
  });

  it('filters helpLinks to { text, url } string pairs', async () => {
    const res = await getOnce({
      meta: {
        'k.d': wireMeta({
          helpLinks: [
            { text: 'Docs', url: 'https://example.com/docs' },
            { text: 'OnlyText' },
            'not-a-link',
            { text: 7, url: 'https://x.test' },
          ],
        }),
      },
    });
    expect(res.meta['k.d']!.helpLinks).toEqual([
      { text: 'Docs', url: 'https://example.com/docs' },
    ]);
  });

  it('filters enum/labels/help maps to strings; non-arrays degrade to null', async () => {
    const res = await getOnce({
      meta: {
        'k.e': wireMeta({
          enum: ['a', 5, 'b'],
          enumLabels: { a: 'Ay', b: 9 },
          optionHelp: { a: 'help', b: null },
        }),
        'k.f': wireMeta({ enum: { nested: true }, enumLabels: ['array-not-record'] }),
      },
    });
    expect(res.meta['k.e']!.enum).toEqual(['a', 'b']);
    expect(res.meta['k.e']!.enumLabels).toEqual({ a: 'Ay' });
    expect(res.meta['k.e']!.optionHelp).toEqual({ a: 'help' });
    expect(res.meta['k.f']!.enum).toBeNull();
    expect(res.meta['k.f']!.enumLabels).toBeNull();
  });

  it('degrades non-finite minimum/maximum to null', async () => {
    const res = await getOnce({
      meta: {
        'k.g': wireMeta({ minimum: '5', maximum: Number.NaN }),
        'k.h': wireMeta({ minimum: -1.5, maximum: 10 }),
      },
    });
    expect(res.meta['k.g']!.minimum).toBeNull();
    expect(res.meta['k.g']!.maximum).toBeNull();
    expect(res.meta['k.h']!.minimum).toBe(-1.5);
    expect(res.meta['k.h']!.maximum).toBe(10);
  });

  it('honours a non-empty string groupLabel, drops empty or non-string ones', async () => {
    const res = await getOnce({
      meta: {
        'k.i': wireMeta({ groupLabel: 'Scrobblers' }),
        'k.j': wireMeta({ groupLabel: 3 }),
        'k.k': wireMeta({ groupLabel: '' }),
      },
    });
    expect(res.meta['k.i']!.groupLabel).toBe('Scrobblers');
    expect(res.meta['k.j']).not.toHaveProperty('groupLabel');
    expect(res.meta['k.k']).not.toHaveProperty('groupLabel');
  });

  it('leaves a full known-good 13-field entry identical (zero-shape-change law)', async () => {
    const wire = wireMeta({
      label: 'TMDb API key',
      helpText: 'Required for posters, cast and ratings.',
      helpLinks: [{ text: 'TMDb API', url: 'https://developer.themoviedb.org/docs' }],
      tier: 'advanced',
      group: 'metadata',
      enum: ['x'],
      enumLabels: { x: 'X' },
      optionHelp: { x: 'h' },
      minimum: 0,
      maximum: 10,
      default: '',
      secret: true,
    });
    const res = await getOnce({ meta: { 'tmdb.api_key': wire } });
    expect(res.meta['tmdb.api_key']).toEqual({ ...wire });
  });
});
