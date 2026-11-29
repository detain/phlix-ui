/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import { setActivePinia, createPinia } from 'pinia';
import AppearanceSettings from './AppearanceSettings.vue';
import { usePreferencesStore } from '../stores/usePreferencesStore';
import { ACCESS_TOKEN_KEY } from '../api/tokenStore';

/**
 * S86 — the theme PICKER surfaces plugin themes alongside the three built-ins.
 *
 * `AppearanceSettings.test.ts` keeps asserting the built-in-only picker has
 * exactly three entries (it provides no apiBase and never stubs a resolving
 * catalogue response, so the store degrades to its non-event failure path —
 * see src/test/setup.ts's global `fetch = vi.fn()` returning undefined). That
 * file is the regression net for "built-ins unaffected"; this one adds the
 * plugin leg.
 */

const DUSK = {
  id: 'sample-dusk', name: 'Sample Dusk', dark: true, extends: 'midnight',
  tokens: { '--bg': '#05060a', '--text': '#e6ecf5' }, source: 'sample-theme', builtIn: false,
};
const CONTRAST = {
  id: 'sample-dusk-high-contrast', name: 'Sample Dusk (High Contrast)', dark: true,
  extends: 'sample-dusk', tokens: { '--text': '#ffffff' }, source: 'sample-theme', builtIn: false,
};
const MIDNIGHT = {
  id: 'midnight', name: 'Midnight', dark: true, extends: null,
  tokens: { '--bg': '#000000' }, source: null, builtIn: true,
};

function jsonResponse(body: unknown): Response {
  return {
    ok: true, status: 200,
    headers: { get: () => 'application/json' },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

const wrappers: VueWrapper[] = [];
async function mountPicker(apiBase = 'https://media.example') {
  const w = mount(AppearanceSettings, {
    props: { panel: 'appearance' as const },
    global: { provide: { apiBase } },
  });
  wrappers.push(w);
  await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  await nextTick();
  return w;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ themes: [MIDNIGHT, DUSK, CONTRAST] })));
});
afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('AC: the sample plugin\'s theme is SELECTABLE in the picker', () => {
  it('appends the plugin themes after the three built-ins', async () => {
    const w = await mountPicker();
    const swatches = w.findAll('.aps__theme');
    expect(swatches).toHaveLength(5);
    expect(swatches.map((s) => s.text())).toEqual([
      'Nocturne', 'Daylight', 'Midnight', 'Sample Dusk', 'Sample Dusk (High Contrast)',
    ]);
  });

  it('selecting a plugin swatch writes its id to the preferences store', async () => {
    const w = await mountPicker();
    const prefs = usePreferencesStore();

    await w.findAll('.aps__theme')[3].trigger('click');

    expect(prefs.theme).toBe('sample-dusk');
    expect(w.findAll('.aps__theme')[3].attributes('aria-checked')).toBe('true');
    expect(w.findAll('.aps__theme')[0].attributes('aria-checked')).toBe('false');
  });

  it('previews each plugin swatch against its resolved BASE with its own tokens on top', async () => {
    const w = await mountPicker();
    const swatches = w.findAll('.aps__theme');

    // Built-in swatches re-scope [data-theme] to themselves and add nothing.
    expect(swatches[0].attributes('data-theme')).toBe('nocturne');
    expect(swatches[2].attributes('data-theme')).toBe('midnight');

    // A plugin swatch scopes to its base built-in and layers its own tokens, so
    // the preview is the real palette rather than the base's.
    expect(swatches[3].attributes('data-theme')).toBe('midnight');
    const duskStyle = swatches[3].attributes('style') ?? '';
    expect(duskStyle).toContain('--bg: #05060a');
    expect(duskStyle).toContain('--text: #e6ecf5');

    // Two hops: the variant previews on midnight with dusk's --bg inherited and
    // its own --text winning.
    expect(swatches[4].attributes('data-theme')).toBe('midnight');
    const contrastStyle = swatches[4].attributes('style') ?? '';
    expect(contrastStyle).toContain('--bg: #05060a');
    expect(contrastStyle).toContain('--text: #ffffff');
  });

  it('never inline-styles a BUILT-IN swatch — those render from the stylesheet alone', async () => {
    const w = await mountPicker();
    for (const i of [0, 1, 2]) {
      expect(w.findAll('.aps__theme')[i].attributes('style')).toBeUndefined();
    }
  });

  it('arrow-key navigation reaches the plugin entries', async () => {
    const w = await mountPicker();
    const prefs = usePreferencesStore();
    const group = w.find('.aps__themes');

    await group.trigger('keydown', { key: 'End' });
    expect(prefs.theme).toBe('sample-dusk-high-contrast'); // last entry, not 'midnight'

    await group.trigger('keydown', { key: 'Home' });
    expect(prefs.theme).toBe('nocturne');

    // ArrowLeft from the first entry wraps to the LAST — which is now a plugin.
    await group.trigger('keydown', { key: 'ArrowLeft' });
    expect(prefs.theme).toBe('sample-dusk-high-contrast');
  });

  it('keeps the roving tabindex on the selected PLUGIN entry', async () => {
    const w = await mountPicker();
    usePreferencesStore().theme = 'sample-dusk';
    await nextTick();

    const tabindexes = w.findAll('.aps__theme').map((s) => s.attributes('tabindex'));
    expect(tabindexes).toEqual(['-1', '-1', '-1', '0', '-1']);
  });

  it('degrades to the three built-ins when the catalogue cannot be fetched', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const w = await mountPicker();
    expect(w.findAll('.aps__theme')).toHaveLength(3);
  });

  it('fetches SAME-ORIGIN on an empty apiBase and shows the plugin themes', async () => {
    // '' is the deliberate same-origin base the server and hub inject
    // (SharedUiController) — not "no API". The hosted picker MUST fetch
    // /api/v1/themes relatively; the old `apiBase === ''` short-circuit is
    // exactly what kept plugin themes invisible on every hosted mount.
    const f = vi.fn().mockResolvedValue(jsonResponse({ themes: [MIDNIGHT, DUSK, CONTRAST] }));
    vi.stubGlobal('fetch', f);
    const w = await mountPicker('');
    expect(f).toHaveBeenCalled();
    expect(String(f.mock.calls[0][0])).toBe('/api/v1/themes');
    expect(w.findAll('.aps__theme')).toHaveLength(5);
  });
});

/**
 * TW-theme-persist (2026-11-06) — the picker's server-sync leg:
 * force-refresh on mount, the two honest inline disclosures, and the debounced
 * PUT of the selection. Signed-out mounts must stay PUT-free (an anonymous
 * choice is device-local by definition).
 */
const EMBER = {
  id: 'sample-ember', name: 'Sample Ember', dark: true, extends: 'midnight',
  tokens: { '--bg': '#0a0505', '--text': '#f5ece6' }, source: 'sample-theme', builtIn: false,
};

function settingsRouter(opts: { themes: unknown[]; put?: { status?: number } }) {
  const calls: { url: string; method: string; body?: unknown }[] = [];
  const f = vi.fn(async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    calls.push({ url, method, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    if (url.includes('/api/v1/themes')) return jsonResponse({ themes: opts.themes });
    if (url.includes('/api/v1/users/me/settings') && method === 'PUT') {
      const status = opts.put?.status ?? 200;
      return {
        ok: status >= 200 && status < 300,
        status,
        headers: { get: () => 'application/json' },
        json: async () => ({ error: 'nope' }),
        text: async () => '{"error":"nope"}',
      } as unknown as Response;
    }
    throw new Error(`unexpected ${method} ${url}`);
  });
  vi.stubGlobal('fetch', f);
  return { f, calls, puts: () => calls.filter((c) => c.method === 'PUT') };
}

async function mountPickerTimed(apiBase = 'https://media.example') {
  const w = mount(AppearanceSettings, {
    props: { panel: 'appearance' as const },
    global: { provide: { apiBase } },
  });
  wrappers.push(w);
  await vi.advanceTimersByTimeAsync(0);
  return w;
}

describe('AC: the picker syncs the selection to the server', () => {
  it('force-refreshes the catalogue on every mount — a theme enabled while open appears', async () => {
    // First mount sees one plugin theme.
    const w1 = await mountPicker();
    expect(w1.findAll('.aps__theme')).toHaveLength(5);
    w1.unmount();

    // A second mount (the gallery was open while a theme plugin was enabled)
    // MUST refetch: without `force` the idempotent store would silently keep
    // the stale single-plugin list.
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ themes: [MIDNIGHT, DUSK, CONTRAST, EMBER] })));
    const w2 = await mountPicker();
    expect(w2.findAll('.aps__theme')).toHaveLength(6);
  });

  it('discloses a failed catalogue fetch inline while still showing the built-ins', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const w = await mountPicker();
    expect(w.findAll('.aps__theme')).toHaveLength(3);
    expect(w.text()).toContain('Theme catalog unavailable');
  });

  it('PUTs the selection once the debounce settles', async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, 'test-access-token');
    const r = settingsRouter({ themes: [MIDNIGHT, DUSK, CONTRAST] });
    vi.useFakeTimers();
    const w = await mountPickerTimed();
    await w.findAll('.aps__theme')[1].trigger('click'); // Daylight (not the default)
    expect(r.puts()).toHaveLength(0); // debounced, not instantaneous
    await vi.advanceTimersByTimeAsync(1500);
    expect(r.puts()).toHaveLength(1);
    expect(r.puts()[0].body).toEqual({ theme: 'daylight' });
  });

  it('coalesces a rapid burst into exactly ONE PUT of the final value', async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, 'test-access-token');
    const r = settingsRouter({ themes: [MIDNIGHT, DUSK, CONTRAST] });
    vi.useFakeTimers();
    const w = await mountPickerTimed();
    await w.findAll('.aps__theme')[1].trigger('click');
    await vi.advanceTimersByTimeAsync(400);
    await w.findAll('.aps__theme')[2].trigger('click');
    await vi.advanceTimersByTimeAsync(2000);
    expect(r.puts()).toHaveLength(1);
    expect(r.puts()[0].body).toEqual({ theme: 'midnight' });
  });

  it('arrow-key selection PUTs too', async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, 'test-access-token');
    const r = settingsRouter({ themes: [MIDNIGHT, DUSK, CONTRAST] });
    vi.useFakeTimers();
    const w = await mountPickerTimed();
    await w.find('.aps__themes').trigger('keydown', { key: 'ArrowRight' });
    await vi.advanceTimersByTimeAsync(1500);
    expect(r.puts().map((p) => p.body)).toEqual([{ theme: 'daylight' }]);
  });

  it('discloses "device only" on a failed save without rolling back the choice', async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, 'test-access-token');
    settingsRouter({ themes: [MIDNIGHT, DUSK, CONTRAST], put: { status: 500 } });
    vi.useFakeTimers();
    const w = await mountPickerTimed();
    await w.findAll('.aps__theme')[1].trigger('click');
    await vi.advanceTimersByTimeAsync(1500);
    expect(w.text()).toContain('Saved on this device only');
    expect(usePreferencesStore().theme).toBe('daylight'); // no rollback, no repaint
    expect(w.findAll('.aps__theme')[1].attributes('aria-checked')).toBe('true');
  });

  it('stays PUT-free when signed out', async () => {
    const r = settingsRouter({ themes: [MIDNIGHT, DUSK, CONTRAST] });
    vi.useFakeTimers();
    const w = await mountPickerTimed(); // no ACCESS_TOKEN_KEY
    await w.findAll('.aps__theme')[1].trigger('click');
    await vi.advanceTimersByTimeAsync(3000);
    expect(r.puts()).toHaveLength(0);
  });
});

/**
 * phlix-ui-design-065 (additive import kept beside the pin it serves): the
 * picker needs a reactive provided base to prove flush-time resolution.
 */
import { ref } from 'vue';

/**
 * phlix-ui-design-065 — the picker's debounced save resolves its apiBase at
 * FLUSH time: a reactive base that moves inside the debounce window re-points
 * the PUT to wherever the host points when the write fires.
 */
describe('AC: the picker resolves the apiBase at flush time (phlix-ui-design-065)', () => {
  it('provided base moves inside the debounce window: the PUT goes to the NEW base', async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, 'test-access-token');
    const r = settingsRouter({ themes: [MIDNIGHT, DUSK, CONTRAST] });
    const base = ref('https://old.example');
    vi.useFakeTimers();
    const w = mount(AppearanceSettings, {
      props: { panel: 'appearance' as const },
      global: { provide: { apiBase: base } },
    });
    wrappers.push(w);
    await vi.advanceTimersByTimeAsync(0);
    await w.findAll('.aps__theme')[1].trigger('click'); // Daylight (not the default)
    await vi.advanceTimersByTimeAsync(400); // still inside the debounce window
    base.value = 'https://new.example'; // host re-points before the write fires
    await vi.advanceTimersByTimeAsync(1500);
    expect(r.puts()).toHaveLength(1);
    expect(r.puts()[0].url).toBe('https://new.example/api/v1/users/me/settings');
  });
});
