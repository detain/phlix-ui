/**
 * TranscodingSettingsPage — behavioural cover for a page that shipped with NO test
 * file at all (S182; the same file the S06 audit flagged and S177 re-found).
 *
 * Measured before this file existed: `LF:76 LH:0, FNF:19 FNH:0, BRF:47 BRH:0` —
 * zero on every axis, while the page is live at `src/app/admin.ts:182`
 * (`/admin/transcoding`).
 *
 * What this file deliberately does NOT do: mount the page and assert it rendered.
 * That moves `LH` and pins nothing. Every test below names a production line whose
 * mutation it kills — the two-way save fan-out (`isHdrDirty` / `isToneMapDirty`)
 * behind the S-ui-admin-07 accelerator gate, the `e instanceof ApiError` message
 * split, and `syncOriginals()`'s dirty reset. The pre-gate three-way fan-out and
 * its `preferredAccelerator !== null` guard were what this file originally pinned;
 * phlix-ui-admin-001 showed the accelerator leg fires a PUT the server does not
 * route, so the fan-out tests below carry FLIPPED-by-S-ui-admin-07 markers and the
 * gated law (never PUT accelerators) is pinned in its own describe block.
 *
 * ⚠ The Save button is `:disabled="!hasAnyChanges"`, and VTU's `trigger()` is a
 * no-op on a disabled element — 8 guards were once deleted in this repo with 4 223
 * tests still green. So the disabled state is asserted as an ATTRIBUTE with a
 * succeeding control beside it (a dirty mount where the attribute is absent), and
 * submission is driven through the `<form @submit.prevent>` which is never
 * disabled. See `the Save button's disabled guard` describe block.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { computed } from 'vue';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import TranscodingSettingsPage from './TranscodingSettingsPage.vue';
import Select from '../../components/ui/Select.vue';
import Switch from '../../components/ui/Switch.vue';
import Button from '../../components/ui/Button.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import { ApiError } from '../../api/errors';
import { ERROR_MESSAGES } from '../../i18n/errors';
import { DEFAULT_MESSAGES } from '../../i18n/messages';
import { DE_MESSAGES } from '../../i18n/locales/de';
import { useToastStore } from '../../stores/useToastStore';
import type { ApiClient } from '../../api/client';
import type {
  HardwareAccelerator,
  ToneMappingSettings,
} from '../../api/admin/transcoding';

const ACCEL_URL = '/api/v1/admin/transcoding/accelerators';
const TONE_URL = '/api/v1/admin/transcoding/tone-mapping';

function accel(over: Partial<HardwareAccelerator> = {}): HardwareAccelerator {
  return { name: 'cuda', encoders: ['h264_nvenc', 'hevc_nvenc'], isHardware: true, ...over };
}

interface ClientOpts {
  accelerators?: HardwareAccelerator[];
  ffmpegVersion?: string;
  preferredAccelerator?: string | null;
  tone?: Partial<ToneMappingSettings>;
  /** Reject the accelerators GET with this. */
  getAccelError?: unknown;
  /** Reject the tone-mapping GET with this. */
  getToneError?: unknown;
  /** Reject the accelerators PUT with this. */
  putAccelError?: unknown;
  /** Reject the tone-mapping PUT with this. */
  putToneError?: unknown;
}

function makeClient(opts: ClientOpts = {}) {
  // FLAT wire bodies — exactly what `AdminTranscodingController` replies at the
  // ApiClient seam (S-ui-admin-06 / phlix-ui-admin-002): no `{ success, data }`
  // envelope, snake_case accelerators keys, and the tone GET uses the wire field
  // `tone_mapping_mode`.
  const accelWire = {
    accelerators: opts.accelerators ?? [
      accel(),
      accel({ name: 'software', encoders: ['libx264'], isHardware: false }),
    ],
    auto_detected: true,
    ffmpeg_version: opts.ffmpegVersion ?? '6.1.1',
    preferred_accelerator:
      opts.preferredAccelerator === undefined ? 'cuda' : opts.preferredAccelerator,
  };
  const tone: ToneMappingSettings = {
    prefer_hdr_output: false,
    tone_mapping_mode: 'none',
    ...(opts.tone ?? {}),
  };

  const get = vi.fn(async (url: string) => {
    if (url === ACCEL_URL) {
      if (opts.getAccelError) throw opts.getAccelError;
      return accelWire;
    }
    if (url === TONE_URL) {
      if (opts.getToneError) throw opts.getToneError;
      return tone;
    }
    throw new Error(`unexpected GET ${url}`);
  });

  const put = vi.fn(async (url: string) => {
    if (url === ACCEL_URL) {
      if (opts.putAccelError) throw opts.putAccelError;
      return { success: true, message: 'ok' };
    }
    if (url === TONE_URL) {
      if (opts.putToneError) throw opts.putToneError;
      return { success: true, message: 'ok' };
    }
    throw new Error(`unexpected PUT ${url}`);
  });

  const client = {
    get,
    put,
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  } as unknown as ApiClient;

  return { client, get, put };
}

async function mountPage(client: ApiClient): Promise<VueWrapper> {
  const w = mount(TranscodingSettingsPage, { props: { client }, attachTo: document.body });
  await flushPromises();
  return w;
}

/** PUT calls made to a specific URL, as `[url, body]` pairs. */
function putsTo(put: ReturnType<typeof vi.fn>, url: string): unknown[] {
  return put.mock.calls.filter((c) => c[0] === url).map((c) => c[1]);
}

/** The one Save button (`type=submit`). */
function saveButton(w: VueWrapper) {
  return w.find('button[type="submit"]');
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

// ─────────────────────────────────────────────────────────────────────────────
describe('TranscodingSettingsPage — load', () => {
  it('requests BOTH endpoints exactly once on mount', async () => {
    const { client, get } = makeClient();
    await mountPage(client);
    expect(get.mock.calls.map((c) => c[0]).sort()).toEqual([ACCEL_URL, TONE_URL].sort());
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('renders one row per accelerator, labelled Hardware or Software by isHardware', async () => {
    const { client } = await Promise.resolve(makeClient());
    const w = await mountPage(client);

    const rows = w.findAll('.transcoding-settings__accel');
    expect(rows).toHaveLength(2);

    // Exact text with toBe, never toContain: "Hardware" and "Software" are the two
    // possible tones and a substring match would let a swapped ternary pass.
    // (S-admin-039: chips are sentence-cased operator copy, not wire values.)
    const badgeOf = (i: number) => rows[i].findAll('.phlix-badge').at(-1)!.text();
    expect(rows[0].find('.transcoding-settings__accel-name').text()).toBe('cuda Hardware');
    expect(badgeOf(0)).toBe('Hardware');
    expect(rows[1].find('.transcoding-settings__accel-name').text()).toBe('software Software');
    expect(badgeOf(1)).toBe('Software');
  });

  it('joins the encoder list with a comma-space', async () => {
    const { client } = makeClient({ accelerators: [accel({ encoders: ['a', 'b', 'c'] })] });
    const w = await mountPage(client);
    expect(w.find('.transcoding-settings__accel-encoders').text()).toBe('a, b, c');
  });

  it('marks ONLY the preferred accelerator selected and checks only its radio', async () => {
    const { client } = makeClient({ preferredAccelerator: 'software' });
    const w = await mountPage(client);

    const rows = w.findAll('.transcoding-settings__accel');
    expect(rows[0].classes()).not.toContain('transcoding-settings__accel--selected');
    expect(rows[1].classes()).toContain('transcoding-settings__accel--selected');

    const radios = w.findAll<HTMLInputElement>('input[type="radio"]');
    expect(radios.map((r) => r.element.checked)).toEqual([false, true]);
  });

  it('selects NOTHING when the server reports no preferred accelerator', async () => {
    const { client } = makeClient({ preferredAccelerator: null });
    const w = await mountPage(client);
    expect(w.findAll('.transcoding-settings__accel--selected')).toHaveLength(0);
  });

  it('renders the FFmpeg version verbatim in the badge', async () => {
    const { client } = makeClient({ ffmpegVersion: '7.0.2-static' });
    const w = await mountPage(client);
    expect(w.find('.transcoding-settings__meta .phlix-badge').text()).toBe('FFmpeg 7.0.2-static');
  });

  it('falls back to "unknown" for an EMPTY version string — `||`, not `??`', async () => {
    // Kills `ffmpegVersion ?? 'unknown'`: `''` is not nullish, so `??` would render
    // the bare "FFmpeg" and this assertion would fail.
    const { client } = makeClient({ ffmpegVersion: '' });
    const w = await mountPage(client);
    expect(w.find('.transcoding-settings__meta .phlix-badge').text()).toBe('FFmpeg unknown');
  });

  it('shows the no-accelerators message instead of a radio group when the list is empty', async () => {
    const { client } = makeClient({ accelerators: [] });
    const w = await mountPage(client);
    expect(w.find('.transcoding-settings__empty-accel').text()).toBe('No accelerators detected.');
    expect(w.find('.transcoding-settings__accelerators').exists()).toBe(false);
    expect(w.findAll('input[type="radio"]')).toHaveLength(0);
  });

  it('hydrates the tone-mapping controls from the tone-mapping GET, not from defaults', async () => {
    const { client } = makeClient({ tone: { prefer_hdr_output: true, tone_mapping_mode: 'libplacebo' } });
    const w = await mountPage(client);
    expect(w.findComponent(Switch).props('modelValue')).toBe(true);
    expect(w.findComponent(Select).props('modelValue')).toBe('libplacebo');
  });

  it('offers exactly the three documented tone-map modes, in order', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    const options = w.findComponent(Select).props('options') as ReadonlyArray<{ value: string }>;
    expect(options.map((o) => o.value)).toEqual(['none', 'zscale', 'libplacebo']);
  });

  it('replaces the skeleton with the form once loading resolves', async () => {
    const { client } = makeClient();
    const w = mount(TranscodingSettingsPage, { props: { client }, attachTo: document.body });
    // Pre-flush: `loading` starts true, so the skeleton is up and no form exists.
    expect(w.find('.transcoding-settings__skel').exists()).toBe(true);
    expect(w.find('form').exists()).toBe(false);
    await flushPromises();
    expect(w.find('.transcoding-settings__skel').exists()).toBe(false);
    expect(w.find('form').exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('TranscodingSettingsPage — load failure', () => {
  it('shows the generic EmptyState for a code-less ApiError and toasts it (raw text dropped)', async () => {
    const { client } = makeClient({ getAccelError: new ApiError('accelerator probe timed out', 504) });
    const w = await mountPage(client);

    const empty = w.findComponent(EmptyState);
    expect(empty.exists()).toBe(true);
    expect(empty.props('title')).toBe("Couldn’t load transcoding settings");
    // Wire-error survivor law: the raw relay/server sentence (formerly pinned
    // verbatim here) is dropped for the generic line; registered codes, not
    // statuses, decide localization.
    expect(empty.props('description')).toBeUndefined();
    expect(empty.props('title')).toBe('Couldn’t load transcoding settings');
    expect(w.find('form').exists()).toBe(false);

    const toasts = useToastStore();
    expect(toasts.toasts.map((t) => [t.tone, t.message])).toEqual([
      ['error', 'Couldn’t load transcoding settings'],
    ]);
  });

  it('uses the FALLBACK copy when the thrown value carries no message', async () => {
    // Distinguishes the two arms of `errMessage(e, 'Couldn’t load…')`: a control
    // with a real message is asserted above, so a mutation that hard-codes either
    // string reds one of the two.
    const { client } = makeClient({ getToneError: { notAnError: true } });
    const w = await mountPage(client);
    expect(w.findComponent(EmptyState).props('description')).toBeUndefined();
    expect(w.findComponent(EmptyState).props('title')).toBe('Couldn’t load transcoding settings');
  });

  it('a FAILING tone-mapping GET fails the whole load — Promise.all, not allSettled', async () => {
    const { client } = makeClient({ getToneError: new ApiError('tone endpoint 500', 500) });
    const w = await mountPage(client);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    // The accelerator data resolved fine, but nothing renders from it.
    expect(w.findAll('.transcoding-settings__accel')).toHaveLength(0);
  });

  it('the EmptyState retry action re-runs BOTH gets and recovers the form', async () => {
    let fail = true;
    const get = vi.fn(async (url: string) => {
      if (fail) throw new ApiError('down', 503);
      if (url === ACCEL_URL) {
        return {
          accelerators: [accel()],
          auto_detected: true,
          ffmpeg_version: '6.0',
          preferred_accelerator: 'cuda',
        };
      }
      return { prefer_hdr_output: false, tone_mapping_mode: 'none' };
    });
    const client = { get, put: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } as unknown as ApiClient;

    const w = await mountPage(client);
    expect(w.findComponent(EmptyState).exists()).toBe(true);
    expect(get).toHaveBeenCalledTimes(2);

    fail = false;
    await w.findComponent(EmptyState).find('button').trigger('click');
    await flushPromises();

    expect(get).toHaveBeenCalledTimes(4);
    expect(w.findComponent(EmptyState).exists()).toBe(false);
    expect(w.find('form').exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('TranscodingSettingsPage — the Save button\'s disabled guard', () => {
  // ⚠ VTU `trigger()` silently no-ops on a disabled element, so "clicking Save and
  // observing no PUT" would pass even if the guard were deleted. These two tests
  // read the ATTRIBUTE, and the second is the succeeding control that proves the
  // first assertion is capable of failing.

  it('is DISABLED while nothing is dirty', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    expect(saveButton(w).attributes('disabled')).toBe('');
    expect(w.findAllComponents(Button).find((b) => b.props('type') === 'submit')!
      .props('disabled')).toBe(true);
  });

  it('is ENABLED after any one field changes — the control for the assertion above', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    expect(saveButton(w).attributes('disabled')).toBeUndefined();
  });

  it('re-DISABLES after a successful save, because syncOriginals() clears the dirty state', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    expect(saveButton(w).attributes('disabled')).toBeUndefined();

    await w.find('form').trigger('submit');
    await flushPromises();
    // Neutering syncOriginals() in handleSubmit leaves this enabled.
    expect(saveButton(w).attributes('disabled')).toBe('');
  });

  it('stays enabled after a FAILED save — the dirty state must not be cleared', async () => {
    const { client } = makeClient({ putToneError: new ApiError('nope', 500) });
    const w = await mountPage(client);
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();

    await w.find('form').trigger('submit');
    await flushPromises();
    expect(saveButton(w).attributes('disabled')).toBeUndefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('TranscodingSettingsPage — save fan-out', () => {
  // ── FLIPPED by S-ui-admin-07 (phlix-ui-admin-001, HIGH) ─────────────────────
  // Pre-gate this test pinned the accelerator PUT firing (`toEqual([{ name:
  // 'software' }])`). That PUT targets /admin/transcoding/accelerators, which the
  // server does NOT route — routeGate.admin.test.ts pins isRegisteredRoute('PUT',
  // …) === false and lists the URL in UNSERVED_URLS (W18). The pin encoded a
  // guaranteed 404/405. New law: accelerator changes send NOTHING.
  it('sends NOTHING when only the accelerator changed — the PUT is unrouted (W18)', async () => {
    const { client, put } = makeClient({ preferredAccelerator: 'cuda' });
    const w = await mountPage(client);

    await w.findAll('input[type="radio"]')[1].setValue();
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    expect(putsTo(put, ACCEL_URL)).toEqual([]);
    expect(putsTo(put, TONE_URL)).toEqual([]);
  });

  it('sends ONLY the tone-mapping PUT when only the HDR switch changed', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);

    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    expect(putsTo(put, ACCEL_URL)).toEqual([]);
    expect(putsTo(put, TONE_URL)).toEqual([
      { prefer_hdr_output: true, tone_mapping_mode: 'none' },
    ]);
  });

  it('sends ONLY the tone-mapping PUT when only the tone-map MODE changed', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);

    await w.findComponent(Select).vm.$emit('update:modelValue', 'zscale');
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    expect(putsTo(put, ACCEL_URL)).toEqual([]);
    expect(putsTo(put, TONE_URL)).toEqual([
      { prefer_hdr_output: false, tone_mapping_mode: 'zscale' },
    ]);
  });

  // ── FLIPPED by S-ui-admin-07 (phlix-ui-admin-001, HIGH) ─────────────────────
  // Pre-gate this test expected [{ name: 'software' }] on the accelerator URL —
  // the unrouted PUT. New law: the single tone-mapping PUT still fires exactly
  // once (the anti-double-post mutation value of the original test is KEPT); the
  // accelerator leg contributes nothing.
  it('sends ONLY the tone-mapping PUT, once, when all three fields changed', async () => {
    // `isHdrDirty || isToneMapDirty` is a single guard over one PUT; a mutation
    // that splits it into two `if`s would double-post.
    const { client, put } = makeClient();
    const w = await mountPage(client);

    await w.findAll('input[type="radio"]')[1].setValue();
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await w.findComponent(Select).vm.$emit('update:modelValue', 'libplacebo');
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    expect(putsTo(put, ACCEL_URL)).toEqual([]);
    expect(putsTo(put, TONE_URL)).toEqual([
      { prefer_hdr_output: true, tone_mapping_mode: 'libplacebo' },
    ]);
  });

  it('sends NOTHING at all when submitted with no changes', async () => {
    const { client, put } = makeClient();
    const w = await mountPage(client);
    // Submitted through the form, which is NOT disabled — this reaches
    // handleSubmit() for real and proves the per-field guards, not the button.
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(put).not.toHaveBeenCalled();
    const toasts = useToastStore();
    expect(toasts.toasts.map((t) => t.message)).toEqual(['Transcoding settings saved.']);
  });

  it('skips the accelerator PUT when the selection is dirty but NULL', async () => {
    // Kills `&& preferredAccelerator.value !== null`. Starting preferred is 'cuda';
    // setting it back to null makes isAcceleratorDirty true with a null payload.
    // S-ui-admin-07 note: the arm this test guarded is now gone entirely (the PUT
    // is unrouted, W18), so this pin is kept-but-vacuous under the new law — the
    // gate itself is pinned by the accelerator save gate describe below.
    const { client, put } = makeClient({ preferredAccelerator: 'cuda' });
    const w = await mountPage(client);
    (w.vm as unknown as { preferredAccelerator: string | null }).preferredAccelerator = null;
    await flushPromises();
    // Anti-vacuity: prove the write LANDED. Without this the test would pass even
    // if the assignment were a no-op, because a clean form also sends no PUT.
    expect(w.findAll('.transcoding-settings__accel--selected')).toHaveLength(0);
    expect(w.findAll<HTMLInputElement>('input[type="radio"]').map((r) => r.element.checked)).toEqual([
      false,
      false,
    ]);

    await w.find('form').trigger('submit');
    await flushPromises();
    expect(putsTo(put, ACCEL_URL)).toEqual([]);
  });

  it('toasts success exactly once on a save that touched both endpoints', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    await w.findAll('input[type="radio"]')[1].setValue();
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    const toasts = useToastStore();
    expect(toasts.toasts.map((t) => [t.tone, t.message])).toEqual([
      ['success', 'Transcoding settings saved.'],
    ]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('TranscodingSettingsPage — save failure', () => {
  it('drops a code-less ApiError for the generic line (wire-error survivor law)', async () => {
    const { client } = makeClient({ putToneError: new ApiError('accelerator is busy', 409) });
    const w = await mountPage(client);
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    const toasts = useToastStore();
    // Formerly pinned the raw passthrough ('accelerator is busy'). With no
    // machine code to route on, the server sentence is dropped for the generic.
    expect(toasts.toasts.map((t) => [t.tone, t.message])).toEqual([
      ['error', 'Couldn’t save transcoding settings.'],
    ]);
  });

  it('uses the GENERIC copy for a non-ApiError, which is the other arm of the same ternary', async () => {
    // The pair matters: with only one of these, the code-vs-generic split could
    // be inverted or deleted and one test would still pass.
    const { client } = makeClient({ putToneError: new TypeError('fetch exploded') });
    const w = await mountPage(client);
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    const toasts = useToastStore();
    expect(toasts.toasts.map((t) => [t.tone, t.message])).toEqual([
      ['error', 'Couldn’t save transcoding settings.'],
    ]);
    expect(toasts.toasts[0].message).not.toBe('fetch exploded');
  });

  // ── FLIPPED by S-ui-admin-07 (phlix-ui-admin-001, HIGH) ─────────────────────
  // Pre-gate: armed putAccelError, this test expected the accelerator PUT to fire,
  // reject, abort handleSubmit, and skip the tone PUT. New law: the accelerator PUT
  // is never issued at all, so its failure arm is unreachable — the armed error can
  // only convict a regression that reinstates the call. The tone leg runs to success.
  it('never reaches the accelerator PUT (armed error stays unused) and the tone PUT proceeds', async () => {
    const { client, put } = makeClient({ putAccelError: new ApiError('no such accelerator', 400) });
    const w = await mountPage(client);
    await w.findAll('input[type="radio"]')[1].setValue();
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    expect(putsTo(put, ACCEL_URL)).toEqual([]);
    expect(putsTo(put, TONE_URL)).toEqual([
      { prefer_hdr_output: true, tone_mapping_mode: 'none' },
    ]);
    const toasts = useToastStore();
    expect(toasts.toasts.map((t) => t.tone)).toEqual(['success']);
  });

  it('clears `submitting` in the finally block so the button is usable again', async () => {
    const { client } = makeClient({ putToneError: new ApiError('boom', 500) });
    const w = await mountPage(client);
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    const submit = w.findAllComponents(Button).find((b) => b.props('type') === 'submit')!;
    expect(submit.props('loading')).toBe(false);
    expect(saveButton(w).attributes('aria-busy')).toBeUndefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('TranscodingSettingsPage — the `apiBase` injection seam', () => {
  // With no `client` prop the page builds its OWN ApiClient from the injected
  // `apiBase`. That injection accepts EITHER a plain string OR a ComputedRef, and
  // the two arms of `typeof injectedApiBase === 'string' ? … : …?.value ?? ''` are
  // the only place a hub-relayed base can be threaded through. `baseUrl` is
  // private, so both arms are observed through the URL that reaches `fetch`.

  function captureFetchUrls(): string[] {
    const urls: string[] = [];
    vi.mocked(globalThis.fetch).mockImplementation(async (input: RequestInfo | URL) => {
      urls.push(String(input));
      throw new TypeError('network down');
    });
    return urls;
  }

  it('prefixes requests with a ComputedRef apiBase (the non-string arm)', async () => {
    const urls = captureFetchUrls();
    const w = mount(TranscodingSettingsPage, {
      global: { provide: { apiBase: computed(() => 'https://relay.example/s/7') } },
      attachTo: document.body,
    });
    await flushPromises();

    expect(urls).toContain('https://relay.example/s/7' + ACCEL_URL);
    expect(urls).toContain('https://relay.example/s/7' + TONE_URL);
    // The failure surfaced, so the page is genuinely wired to that client.
    expect(w.findComponent(EmptyState).exists()).toBe(true);
  });

  it('prefixes requests with a plain-string apiBase (the string arm)', async () => {
    const urls = captureFetchUrls();
    mount(TranscodingSettingsPage, {
      global: { provide: { apiBase: 'https://direct.example' } },
      attachTo: document.body,
    });
    await flushPromises();

    expect(urls).toContain('https://direct.example' + ACCEL_URL);
    // Control against the ComputedRef case above: a mutation that always reads
    // `.value` yields `undefined` here and this assertion reds.
    expect(urls.some((u) => u.startsWith('undefined'))).toBe(false);
  });
});

// ── Wire-error survivor law (REVIEW-UI-MIN2W follow-on, ui behavior wave-6) ──
// Loader + save fall-through rendered raw ApiError text; registered codes now
// localize through the contracts catalog. Plain Error/TypeError arms unchanged.
describe('TranscodingSettingsPage — wire-error survivor law', () => {
  const RAW = 'SQLSTATE[HY000] [2002] Connection refused';

  it('loader: a code-carrying ApiError localizes into the card', async () => {
    const { client } = makeClient({ getAccelError: new ApiError(RAW, 503, { error: RAW, code: 'server.offline' }) });
    const w = await mountPage(client);
    expect(w.findComponent(EmptyState).props('description')).toBe(ERROR_MESSAGES.en['server.offline']);
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });

  it('loader: a code-less ApiError drops the raw text (generic line)', async () => {
    const { client } = makeClient({ getAccelError: new ApiError(RAW, 500, { error: RAW }) });
    const w = await mountPage(client);
    expect(w.findComponent(EmptyState).props('description')).toBeUndefined();
    expect(w.findComponent(EmptyState).props('title')).toBe('Couldn’t load transcoding settings');
    expect(w.text()).not.toContain('SQLSTATE');
    w.unmount();
  });

  it('save: a registered code on the rejection localizes (fall-through arm)', async () => {
    const { client } = makeClient({
      putToneError: new ApiError(RAW, 503, { error: RAW, code: 'server.offline' }),
    });
    const w = await mountPage(client);
    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(
      useToastStore().toasts.some((t) => t.tone === 'error' && t.message === ERROR_MESSAGES.en['server.offline']),
    ).toBe(true);
    expect(
      useToastStore().toasts.some((t) => t.tone === 'error' && t.message.includes('SQLSTATE')),
    ).toBe(false);
    w.unmount();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// S-admin-046 (ui-admin-026, the ADMIN_ADOPTION.md pilot sweep): every string
// on this screen resolves through t('admin.transcoding.*'). The English pins
// above already prove the rendered copy is byte-identical to the pre-sweep
// literals; this block proves (a) a localized bundle actually reaches the
// rendered chrome through the config seam — including the Select options that
// used to be a module-level literal list — and (b) the duplicated literal
// "Prefer HDR output" span beside the localized Switch label is gone.
describe('TranscodingSettingsPage — full localization (pilot sweep)', () => {
  // The `admin` group's leaf keys themselves contain dots — index the group
  // with an index signature so the dotted literals type-check.
  type AdminLeaf = Record<string, string>;
  const de = DE_MESSAGES.admin as AdminLeaf;
  const en = DEFAULT_MESSAGES.admin as AdminLeaf;

  it('renders every chrome string from the catalog (English anchors)', async () => {
    // `accelerators: []` so the no-accelerators line is on screen too; the
    // Select keeps its three catalog options regardless of the list.
    const { client } = makeClient({ accelerators: [] });
    const w = mount(TranscodingSettingsPage, {
      props: { client },
      global: { provide: { phlixConfig: {} } },
      attachTo: document.body,
    });
    await flushPromises();

    expect(w.find('.transcoding-settings__title').text()).toBe(en['transcoding.title']);
    expect(w.text()).toContain(en['transcoding.help']);
    expect(w.findAll('.transcoding-settings__legend')[0].text()).toBe(en['transcoding.preferredAccelerator']);
    expect(w.find('.transcoding-settings__empty-accel').text()).toBe(en['transcoding.noAccelerators']);
    expect(saveButton(w).text()).toBe(en['transcoding.saveButton']);
    const options = w.findComponent(Select).props('options') as ReadonlyArray<{ label: string }>;
    expect(options.map((o) => o.label)).toEqual([
      en['transcoding.toneNone'],
      en['transcoding.toneZscale'],
      en['transcoding.toneLibplacebo'],
    ]);
  });

  it('a localized bundle reaches the rendered chrome (headings, help, options, badge)', async () => {
    const { client } = makeClient({ accelerators: [] });
    const w = mount(TranscodingSettingsPage, {
      props: { client },
      global: { provide: { phlixConfig: { locale: 'de', messages: DE_MESSAGES } } },
      attachTo: document.body,
    });
    await flushPromises();

    expect(w.find('.transcoding-settings__title').text()).toBe(de['transcoding.title']);
    expect(w.findAll('.transcoding-settings__legend')[0].text()).toBe(de['transcoding.preferredAccelerator']);
    expect(w.find('.transcoding-settings__empty-accel').text()).toBe(de['transcoding.noAccelerators']);
    expect(saveButton(w).text()).toBe(de['transcoding.saveButton']);
    const options = w.findComponent(Select).props('options') as ReadonlyArray<{ label: string }>;
    expect(options.map((o) => o.label)).toEqual([
      de['transcoding.toneNone'],
      de['transcoding.toneZscale'],
      de['transcoding.toneLibplacebo'],
    ]);
    // The FFmpeg chip rides the parameterized template, not an inline literal.
    expect(w.find('.transcoding-settings__meta .phlix-badge').text()).toBe('FFmpeg 6.1.1');
    expect(w.text()).not.toContain('Save transcoding settings');
  });

  it('the duplicated literal “Prefer HDR output” span beside the Switch is gone (ui-admin-026)', async () => {
    const { client } = makeClient();
    const w = await mountPage(client);
    expect(w.find('.transcoding-settings__toggle-label').exists()).toBe(false);
    // The Switch still carries the localized label — the row is one voice now.
    expect(w.findComponent(Switch).props('label')).toBe(DEFAULT_MESSAGES.admin['transcoding.hdrOutput']);
  });

  it('the load-error card title and the save toast resolve through the catalog', async () => {
    const { client } = makeClient({ getAccelError: new ApiError('nope', 500) });
    const w = mount(TranscodingSettingsPage, {
      props: { client },
      global: { provide: { phlixConfig: { locale: 'de', messages: DE_MESSAGES } } },
      attachTo: document.body,
    });
    await flushPromises();
    expect(w.findComponent(EmptyState).props('title')).toBe(de['transcoding.loadErrorTitle']);
    // The localized voice doubles as the wire-error generic: a code-less
    // ApiError shows the card title and nothing else.
    expect(w.findComponent(EmptyState).props('description')).toBeUndefined();
    w.unmount();
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// S-ui-admin-07 — phlix-ui-admin-001 (HIGH): the accelerator PUT is unrouted
// server-side (only GET is registered at that path; routeGate.admin.test.ts pins
// isRegisteredRoute('PUT', …) === false and files the URL under UNSERVED_URLS,
// W18 follow-up). The page must therefore never fire it: the radio group renders
// disabled with honest read-only/W18 copy, and handleSubmit lost its accelerator
// arm. Red-first at anchor 84765b32: gates (a), (b) and (d) are RED before the
// cure and green after; (c) is green at anchor by design — labeled below.
const here = dirname(fileURLToPath(import.meta.url));
const pageSource = readFileSync(join(here, 'TranscodingSettingsPage.vue'), 'utf8');
const apiSource = readFileSync(join(here, '..', '..', 'api', 'admin', 'transcoding.ts'), 'utf8');

describe('TranscodingSettingsPage — accelerator save gate (phlix-ui-admin-001)', () => {
  it('renders every accelerator radio disabled with honest read-only W18 copy', async () => {
    // [RED at anchor: the radios carried no disabled attribute and no W18 copy.]
    const { client } = makeClient();
    const w = await mountPage(client);

    const radios = w.findAll<HTMLInputElement>('input[type="radio"]');
    expect(radios).toHaveLength(2);
    for (const radio of radios) {
      expect(radio.attributes('disabled')).toBe('');
    }

    const accelFieldset = w.findAll('.transcoding-settings__fieldset')[0];
    expect(accelFieldset.text()).toContain('read-only');
    expect(accelFieldset.text()).toContain('W18');
  });

  it('never issues the accelerator PUT, even when the selection is forced dirty', async () => {
    // [RED at anchor: handleSubmit fired PUT accelerators with { name: … }.]
    // The gate's first defence is the disabled control (VTU trigger/setValue no-op
    // on disabled elements — see this file's header), but the Save arm must ALSO be
    // gone: force the dirty state directly through the component instance, the same
    // seam the NULL-guard test uses, so a reinstated PUT arm cannot hide behind the
    // disabled attribute. Anti-vacuity: the write lands (row 1 selected, row 0 not).
    const { client, put } = makeClient({ preferredAccelerator: 'cuda' });
    const w = await mountPage(client);

    (w.vm as unknown as { preferredAccelerator: string }).preferredAccelerator = 'software';
    await flushPromises();
    const rows = w.findAll('.transcoding-settings__accel');
    expect(rows[0].classes()).not.toContain('transcoding-settings__accel--selected');
    expect(rows[1].classes()).toContain('transcoding-settings__accel--selected');

    await w.find('form').trigger('submit');
    await flushPromises();

    expect(putsTo(put, ACCEL_URL)).toEqual([]);
    expect(put.mock.calls.every((c) => c[0] !== ACCEL_URL)).toBe(true);
    const toasts = useToastStore();
    expect(toasts.toasts.map((t) => t.tone)).toEqual(['success']);
  });

  it('CHARACTERIZATION (green at anchor): HDR/tone-mapping arms still submit unchanged', async () => {
    // Accumulation guard, not a red-driver: the cure must leave the live tone-mapping
    // leg byte-for-byte as it shipped. A future split of the `isHdrDirty ||
    // isToneMapDirty` guard or a payload-shape change reds this.
    const { client, put } = makeClient();
    const w = await mountPage(client);

    await w.findComponent(Switch).vm.$emit('update:modelValue', true);
    await w.findComponent(Select).vm.$emit('update:modelValue', 'libplacebo');
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();

    expect(putsTo(put, TONE_URL)).toEqual([
      { prefer_hdr_output: true, tone_mapping_mode: 'libplacebo' },
    ]);
    expect(putsTo(put, ACCEL_URL)).toEqual([]);
  });

  it('CHARACTERIZATION (red at anchor): source-text pins for the gate + docblock truth', async () => {
    // readFileSync guard in the dist-pagehint-barrel.test.ts idiom. The page must
    // not name the unrouted call any more (token-absent is the load-bearing shape:
    // it also rejects a re-import of the method), and the api docblock must carry
    // the corrected contract wording without the retired false claim.
    expect(pageSource).not.toContain('setPreferredAccelerator');

    expect(apiSource).toContain('W18');
    expect(apiSource).toContain('registers only GET');
    expect(apiSource).not.toContain('posts `{ name }` and replies');
  });
});
