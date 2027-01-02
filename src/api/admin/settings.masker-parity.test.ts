/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { AdminSettingsApi, SETTINGS_SECRET_MASK } from './settings';
import { PLUGIN_SECRET_MASK } from './plugins';
import { ApiClient } from '../client';
import { MemoryTokenStore, makeFetch } from '../test/memoryTokenStore';

/**
 * The server has exactly ONE mask sentinel — `SettingsMasker::MASK` — and both
 * the admin-settings path (`AdminSettingsController::maskSecrets()`) and the
 * plugin-settings path use it, for masking on read AND for the "unchanged, skip
 * it" guard on write.
 *
 * The UI mirrors it in two places for import hygiene, which is a drift hazard:
 * if they ever diverged, one of the two surfaces would stop recognizing the
 * sentinel and would start posting it back as a literal value — silently
 * overwriting a stored credential with the string `***`. This test pins them
 * together, and pins both to the server's literal.
 */
describe('secret mask sentinel parity', () => {
  it('is the same string on the settings and plugin paths', () => {
    expect(SETTINGS_SECRET_MASK).toBe(PLUGIN_SECRET_MASK);
  });

  it("matches the server's SettingsMasker::MASK literal", () => {
    expect(SETTINGS_SECRET_MASK).toBe('***');
  });
});

/**
 * Wire-fixture parity for the settings surface (phlix-ui-admin-057, the shape
 * half). Unlike the transcoding endpoints — which json-encode FLAT bodies —
 * `AdminSettingsController::index()` (phlix-server) wraps its payload in the
 * shared `{ success, data }` envelope (:599-610, data block :603-608) and the
 * PUT success arms echo `{ success, message, data: { settings, overridden } }`
 * (:703-710 no-op, :741-749 write). The fixtures below are the server's literal
 * bytes for each of those shapes; the consumption pins go red the first time
 * either side drifts. `update()` reads exactly `$body['settings']` (:652), and
 * every `meta` entry emits EXACTLY the 13 keys of `loadSchemaMeta()` (:314-336)
 * with live nulls for label/helpText/group — which is why the reader coerces
 * those three to '' (phlix-ui-admin-055) and never re-adds the optional
 * `groupLabel` the server does not emit.
 */

/** Verbatim `index()` reply: masked secrets + per-key type + 13-field meta. */
const GET_WIRE = {
  success: true,
  data: {
    settings: {
      'general.app_name': 'Phlix',
      'transcoding.max_streams': 2,
      'general.registration_open': false,
      'metadata.tmdb_api_key': '***',
      'auth.oidc_client_secret': '***',
    },
    overridden: ['transcoding.max_streams'],
    types: {
      'general.app_name': 'string',
      'transcoding.max_streams': 'int',
      'general.registration_open': 'bool',
      'metadata.tmdb_api_key': 'string',
      'auth.oidc_client_secret': 'string',
    },
    meta: {
      'general.app_name': {
        label: 'App name',
        helpText: 'Shown in the header',
        helpLinks: [{ text: 'Naming guide', url: 'https://phlix.example/docs/naming' }],
        tier: 'standard',
        group: 'general',
        enum: null,
        enumLabels: null,
        optionHelp: null,
        minimum: null,
        maximum: null,
        default: 'Phlix',
        secret: false,
        restart: false,
      },
      'transcoding.max_streams': {
        label: 'Max concurrent streams',
        helpText: null,
        helpLinks: [],
        tier: 'standard',
        group: 'transcoding',
        enum: null,
        enumLabels: null,
        optionHelp: null,
        minimum: 1,
        maximum: 16,
        default: 2,
        secret: false,
        restart: true,
      },
      'general.registration_open': {
        label: null,
        helpText: null,
        helpLinks: [],
        tier: 'advanced',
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
      'metadata.tmdb_api_key': {
        label: 'TMDB API key',
        helpText: null,
        helpLinks: [],
        tier: 'standard',
        group: 'metadata',
        enum: null,
        enumLabels: null,
        optionHelp: null,
        minimum: null,
        maximum: null,
        default: null,
        secret: true,
        restart: false,
      },
      'auth.oidc_client_secret': {
        label: 'OIDC client secret',
        helpText: null,
        helpLinks: [],
        tier: 'advanced',
        group: 'auth',
        enum: null,
        enumLabels: null,
        optionHelp: null,
        minimum: null,
        maximum: null,
        default: null,
        secret: true,
        restart: false,
      },
    },
    // secretStatus() (:554-571) keys EVERY secret-flagged schema entry —
    // configured and empty alike; only `set`/`length` distinguish them.
    secretStatus: {
      'metadata.tmdb_api_key': { set: true, length: 18 },
      'auth.oidc_client_secret': { set: false, length: 0 },
    },
  },
};

/** Verbatim `update()` success reply (:741-749 write arm). */
const PUT_WIRE = {
  success: true,
  message: 'Settings updated.',
  data: {
    settings: { ...GET_WIRE.data.settings, 'transcoding.max_streams': 4 },
    overridden: ['transcoding.max_streams'],
  },
};

/** Verbatim `AdminRestartController::restart()` 200 reply — FLAT, no data. */
const RESTART_WIRE = { success: true, message: 'Restart signal sent.' };

/** The 13 meta keys `loadSchemaMeta()` emits, sorted (order-free equality). */
const META_KEYS_13 = [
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
];

function settingsOver(fetchImpl: typeof fetch): AdminSettingsApi {
  return new AdminSettingsApi(
    new ApiClient({
      baseUrl: 'https://srv.example.com',
      tokenStore: new MemoryTokenStore({ access: 'tok-1' }),
      fetchImpl,
    }),
  );
}

describe('settings wire-fixture parity (phlix-ui-admin-057)', () => {
  it('the GET bytes are CONSUMED, not defaulted', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: GET_WIRE }]);

    const response = await settingsOver(fetch).get();

    expect(calls[0]!.url).toBe('https://srv.example.com/api/v1/admin/settings');
    expect(calls[0]!.init!.method).toBe('GET');
    expect(response.settings).toEqual(GET_WIRE.data.settings);
    expect(response.overridden).toEqual(['transcoding.max_streams']);
    expect(response.types).toEqual(GET_WIRE.data.types);
  });

  it('every masked secret lands as the sentinel; real material never does', async () => {
    const { fetch } = makeFetch([{ status: 200, body: GET_WIRE }]);

    const response = await settingsOver(fetch).get();

    expect(response.settings['metadata.tmdb_api_key']).toBe(SETTINGS_SECRET_MASK);
    expect(response.settings['auth.oidc_client_secret']).toBe(SETTINGS_SECRET_MASK);
  });

  it('meta normalizes the server nulls without inventing keys', async () => {
    const { fetch } = makeFetch([{ status: 200, body: GET_WIRE }]);

    const response = await settingsOver(fetch).get();

    // label/helpText/group are LIVE nulls on the wire (:314/:315/:320) and the
    // boundary's contract is coercion to '' — the consumers' falsy-fallback value.
    expect(response.meta['general.registration_open']).toMatchObject({
      label: '',
      helpText: '',
      group: '',
      tier: 'advanced',
      default: false,
    });
    // Real strings and the helpLinks pair survive untouched.
    expect(response.meta['general.app_name']?.label).toBe('App name');
    expect(response.meta['general.app_name']?.helpLinks).toEqual([
      { text: 'Naming guide', url: 'https://phlix.example/docs/naming' },
    ]);
    expect(response.meta['transcoding.max_streams']?.minimum).toBe(1);
    expect(response.meta['transcoding.max_streams']?.maximum).toBe(16);
    expect(response.meta['transcoding.max_streams']?.restart).toBe(true);
    expect(response.meta['metadata.tmdb_api_key']?.secret).toBe(true);
    // Entry by entry: the reader emits EXACTLY the wire's 13 fields — a drift
    // that re-added `groupLabel` (or dropped one) changes the key set.
    for (const [key, entry] of Object.entries(response.meta)) {
      expect(Object.keys(entry).sort()).toEqual(META_KEYS_13);
      expect(entry).not.toHaveProperty('groupLabel');
      // The pin above only means something against the real wire bytes:
      const wireEntry = GET_WIRE.data.meta[key as keyof typeof GET_WIRE.data.meta];
      expect(Object.keys(wireEntry ?? {}).sort()).toEqual(META_KEYS_13);
    }
  });

  it('secretStatus distinguishes configured from empty without the value', async () => {
    const { fetch } = makeFetch([{ status: 200, body: GET_WIRE }]);

    const response = await settingsOver(fetch).get();

    expect(response.secretStatus['metadata.tmdb_api_key']).toEqual({ set: true, length: 18 });
    expect(response.secretStatus['auth.oidc_client_secret']).toEqual({ set: false, length: 0 });
  });

  it('the PUT carries exactly the key the server reads and consumes the echo', async () => {
    const { fetch, calls } = makeFetch([{ status: 200, body: PUT_WIRE }]);

    const saved = await settingsOver(fetch).save({ 'transcoding.max_streams': 4 });

    const body = JSON.parse(calls[0]!.init!.body as string);
    // update() reads $body['settings'] (:652); any other top-level key would be
    // silently ignored behind a 200 — the (c) drift class, settings flavour.
    expect(Object.keys(body)).toEqual(['settings']);
    expect(body.settings).toEqual({ 'transcoding.max_streams': 4 });
    expect(saved.settings['transcoding.max_streams']).toBe(4);
    expect(saved.overridden).toEqual(['transcoding.max_streams']);
  });

  it('restart: the FLAT server reply is consumed, not unwrapped from a phantom data envelope', async () => {
    const { fetch } = makeFetch([{ status: 200, body: RESTART_WIRE }]);

    const result = await settingsOver(fetch).restartServer();

    // phlix-ui-admin-009: restart() answers FLAT (AdminRestartController:203-206)
    // and the reader now types against that flat reply — the server's own
    // trailing-period message survives instead of the reader's old canned
    // fallback. This pin is the rotated sibling of the one that used to assert
    // the fallback ('Restart signal sent', no period) as today's truth.
    expect(result).toEqual({ success: true, message: 'Restart signal sent.' });
  });

  it('restart: a 200 carrying success:false surfaces the server error, never a canned signal', async () => {
    const { fetch } = makeFetch([
      {
        status: 200,
        body: {
          success: false,
          error: 'PID file not found',
          message: 'The server may not be running, or the PID file path is wrong.',
        },
      },
    ]);

    // The failure taxonomy the controller's 500 arms use (SH-042 copy) must
    // surface through the reader even if it ever rides a 200: only a strict
    // success resolves, so a rejected restart can never toast as a sent signal.
    await expect(settingsOver(fetch).restartServer()).rejects.toThrow(
      'The server may not be running, or the PID file path is wrong.',
    );
  });

  it('the fixture bodies carry the envelope the controller wraps (wire truth)', () => {
    // Guards the guards, INVERTED versus transcoding.fixtures.test.ts: the
    // settings controller really does wrap (index() :599-610), so a future
    // edit "harmonising" these literals to flat bodies would make every
    // consumption pin above vacuous — the envelope MUST stay present here,
    // exactly as it must stay ABSENT there.
    expect(GET_WIRE).toHaveProperty('success');
    expect(GET_WIRE).toHaveProperty('data');
    expect(PUT_WIRE).toHaveProperty('success');
    expect(PUT_WIRE).toHaveProperty('data');
    // ...while restart really is the flat neighbour on the same surface.
    expect(RESTART_WIRE).not.toHaveProperty('data');
  });
});
