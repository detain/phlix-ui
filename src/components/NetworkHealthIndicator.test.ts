/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { ref, computed } from 'vue';
import NetworkHealthIndicator from './NetworkHealthIndicator.vue';
import Spinner from './ui/Spinner.vue';
import { AdminNetworkHealthApi, type HealthSnapshot } from '../api/admin/networkHealth';
import { ApiClient } from '../api/client';
import { useAuthStore } from '../stores/useAuthStore';

function snapshot(): HealthSnapshot {
  return {
    // S251: `stale` is the S40 staleness verdict the server now emits on every
    // one of these three; a fresh fixture declares it false explicitly.
    relay: {
      connected: true, active: true, reconnectAttempts: 0, lastDisconnectTime: null,
      activeSessions: 0, lastConnectError: null, lastConnectErrorAt: null, stale: false,
    },
    hub: {
      lastSuccessfulHeartbeat: null, consecutiveFailures: 0, lastLatencyMs: null,
      isEnrolled: true, enrollmentExpiresAt: null, stale: false,
    },
    network: { latencyMs: 20, status: 'healthy', measuredAt: new Date().toISOString(), stale: false },
  };
}

/** Force `document.hidden` for the visibility-gating tests. */
function setHidden(hidden: boolean): void {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
}

let wrapper: VueWrapper | null = null;

function mountIndicator() {
  const w = mount(NetworkHealthIndicator, {
    global: { provide: { apiBase: '' } },
  });
  wrapper = w;
  return w;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  setHidden(false);
});

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('NetworkHealthIndicator — admin + visibility gating (UI-0.8)', () => {
  it('never polls the admin health endpoint for a non-admin (no fetch, no timer armed)', async () => {
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot').mockResolvedValue(snapshot());
    vi.useFakeTimers();
    // user is null → isAdmin false
    mountIndicator();
    expect(spy).not.toHaveBeenCalled();
    // Advancing well past the poll interval proves no interval was armed either.
    await vi.advanceTimersByTimeAsync(120_000);
    expect(spy).not.toHaveBeenCalled();
  });

  it('polls on mount for an admin, then STOPS when the tab is hidden', async () => {
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot').mockResolvedValue(snapshot());
    vi.useFakeTimers();
    useAuthStore().user = { id: 'u1', is_admin: true };
    mountIndicator();
    // Initial poll fires synchronously on mount.
    expect(spy).toHaveBeenCalledTimes(1);
    // Tab hidden → polling paused: advancing time issues no further requests.
    setHidden(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(120_000);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('resumes polling when the tab becomes visible again', async () => {
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot').mockResolvedValue(snapshot());
    vi.useFakeTimers();
    useAuthStore().user = { id: 'u1', is_admin: true };
    mountIndicator();
    expect(spy).toHaveBeenCalledTimes(1);
    // Hide → stop.
    setHidden(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(spy).toHaveBeenCalledTimes(1);
    // Show → resume (a fresh immediate poll fires on becoming visible).
    setHidden(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(spy).toHaveBeenCalledTimes(2);
  });
});

/**
 * S257 — the tooltip's honest branches were UNREACHABLE, and the relay's
 * last-connect reason never reached it at all.
 *
 * 🚨 `tooltipContent` has always read `if (network.latencyMs !== null) … else …`.
 * That `else` was DEAD CODE: `latencyMs` is declared `number | null`, but the
 * mapper's `asNumber(… ?? null)` fallback is `0`, so the field could never be
 * null and the tooltip always printed `Latency: 0ms (offline)` for a
 * never-measured relay. The branch was correct; its input was a lie. Making the
 * mapper honest is what makes it reachable — this file is the proof it now runs.
 *
 * ⚠ Assertions are on the tooltip element's rendered text after a real
 * `mouseenter` + the component's open delay, not on the `text` prop, and each
 * line is compared with EXACT equality against a split on `\n`. `Latency:` is a
 * prefix shared by both branches, so a `toContain` check could not tell them
 * apart — the two full lines are not substrings of one another and a test below
 * pins that.
 */
describe('NetworkHealthIndicator — honest latency + relay reason (S257)', () => {
  const NOT_MEASURED_LINE = 'Latency: not measured yet';

  /** Hover the indicator and return the tooltip's rendered lines. */
  async function tooltipLines(w: VueWrapper): Promise<string[]> {
    await w.find('.phlix-tooltip-wrap').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(1_000);
    await w.vm.$nextTick();
    const tip = w.find('[role="tooltip"]');
    expect(tip.exists()).toBe(true);
    return tip.text().split('\n').map((l) => l.trim());
  }

  async function mountWith(snap: HealthSnapshot): Promise<VueWrapper> {
    vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot').mockResolvedValue(snap);
    vi.useFakeTimers();
    useAuthStore().user = { id: 'u1', is_admin: true };
    const w = mountIndicator();
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();
    return w;
  }

  it('the not-measured line and a numeric latency line are not substrings of each other', () => {
    const numericLine = 'Latency: 87ms (healthy)';
    expect(NOT_MEASURED_LINE.includes(numericLine)).toBe(false);
    expect(numericLine.includes(NOT_MEASURED_LINE)).toBe(false);
  });

  it('says "Latency: not measured yet" for a null reading', async () => {
    const snap = snapshot();
    snap.network = { latencyMs: null, status: 'offline', measuredAt: new Date().toISOString(), stale: false };
    const w = await mountWith(snap);

    const lines = await tooltipLines(w);
    expect(lines).toContain(NOT_MEASURED_LINE);
    // …and specifically not the old, wrong answer.
    expect(lines).not.toContain('Latency: 0ms (offline)');
  });

  it('says "Latency: <n>ms (<status>)" for a real reading — the control', async () => {
    // Without this beside the test above, "renders a latency line" would be
    // satisfied by a component that printed the not-measured line always.
    const snap = snapshot();
    snap.network = { latencyMs: 87, status: 'healthy', measuredAt: new Date().toISOString(), stale: false };
    const w = await mountWith(snap);

    const lines = await tooltipLines(w);
    expect(lines).toContain('Latency: 87ms (healthy)');
    expect(lines).not.toContain(NOT_MEASURED_LINE);
  });

  it('renders a REAL 0 ms reading as a number, not as the not-measured line', async () => {
    const snap = snapshot();
    snap.network = { latencyMs: 0, status: 'healthy', measuredAt: new Date().toISOString(), stale: false };
    const w = await mountWith(snap);

    const lines = await tooltipLines(w);
    expect(lines).toContain('Latency: 0ms (healthy)');
    expect(lines).not.toContain(NOT_MEASURED_LINE);
  });

  it('surfaces the relay connect error and hub.lastLatencyMs when the server knows them', async () => {
    const snap = snapshot();
    snap.relay.connected = false;
    snap.relay.lastConnectError = 'connect ETIMEDOUT';
    snap.relay.lastConnectErrorAt = new Date(Date.now() - 5_000).toISOString();
    snap.hub.lastLatencyMs = 143;
    const w = await mountWith(snap);

    const lines = await tooltipLines(w);
    expect(lines).toContain('Relay error: connect ETIMEDOUT');
    expect(lines).toContain('Relay error at: 5s ago');
    expect(lines).toContain('Last hub latency: 143ms');
  });

  it('omits all three lines when the server reports none — the non-vacuity control', async () => {
    // ⚠ An assertion that passes on both presence and absence is worth nothing.
    // The base fixture carries null for all three.
    const w = await mountWith(snapshot());

    const lines = await tooltipLines(w);
    expect(lines.some((l) => l.startsWith('Relay error:'))).toBe(false);
    expect(lines.some((l) => l.startsWith('Relay error at:'))).toBe(false);
    expect(lines.some((l) => l.startsWith('Last hub latency:'))).toBe(false);
    // …while the lines that are unconditional are still there, so an empty
    // tooltip cannot be what made the three checks above pass.
    expect(lines).toContain('Hub enrolled: Yes');
  });
});

/**
 * S-ui-design-22 (phlix-ui-design-026) — catalog-backed status copy.
 * The aria status label and the health-null tooltip headline route through
 * t(); the composed telemetry lines below them stay server-data shaped
 * (documented exemptions). Sentinels prove routing both ways.
 */
describe('NetworkHealthIndicator — catalog-backed status copy (S-ui-design-22)', () => {
  function mountLocalized(
    messages: Record<string, Record<string, string>>,
    list: (() => Promise<HealthSnapshot>) | undefined,
  ) {
    vi.useFakeTimers();
    useAuthStore().user = { id: 'u1', is_admin: true };
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot');
    if (list) spy.mockImplementation(list);
    else spy.mockResolvedValue(snapshot());
    const w = mount(NetworkHealthIndicator, {
      global: { provide: { apiBase: '', phlixConfig: { messages } } },
    });
    wrapper = w;
    return w;
  }

  async function tooltipText(w: VueWrapper): Promise<string> {
    await w.find('.phlix-tooltip-wrap').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(1_000);
    await w.vm.$nextTick();
    const tip = w.find('[role="tooltip"]');
    expect(tip.exists()).toBe(true);
    return tip.text();
  }

  it('routes the aria status label through the catalog for each health verdict', async () => {
    const messages = {
      network: { statusHealthy: '__NH_HEALTHY__', statusDegraded: '__NH_DEGRADED__', statusOffline: '__NH_OFFLINE__' },
    };
    // Pending first poll: no data yet → offline arm.
    let resolveSnap!: (r: HealthSnapshot) => void;
    const wPending = mountLocalized(messages, () => new Promise<HealthSnapshot>((r) => { resolveSnap = r; }));
    await vi.advanceTimersByTimeAsync(0);
    await wPending.vm.$nextTick();
    expect(wPending.find('button.health-indicator').attributes('aria-label')).toBe('__NH_OFFLINE__');
    resolveSnap(snapshot());
    await vi.advanceTimersByTimeAsync(0);
    await wPending.vm.$nextTick();
    expect(wPending.find('button.health-indicator').attributes('aria-label')).toBe('__NH_HEALTHY__');
    wPending.unmount();
    wrapper = null;

    // Relay down → degraded arm.
    const degraded = snapshot();
    degraded.relay = { ...degraded.relay, connected: false };
    const wDegraded = mountLocalized(messages, () => Promise.resolve(degraded));
    await vi.advanceTimersByTimeAsync(0);
    await wDegraded.vm.$nextTick();
    expect(wDegraded.find('button.health-indicator').attributes('aria-label')).toBe('__NH_DEGRADED__');
    wDegraded.unmount();
    wrapper = null;

    // Network offline → offline arm with data present.
    const offline = snapshot();
    offline.network = { latencyMs: null, status: 'offline', measuredAt: new Date().toISOString(), stale: false };
    const wOffline = mountLocalized(messages, () => Promise.resolve(offline));
    await vi.advanceTimersByTimeAsync(0);
    await wOffline.vm.$nextTick();
    expect(wOffline.find('button.health-indicator').attributes('aria-label')).toBe('__NH_OFFLINE__');
    wOffline.unmount();
    wrapper = null;
  });

  it('routes the health-null tooltip headline (loading then unavailable)', async () => {
    let resolveSnap!: (r: HealthSnapshot) => void;
    const w = mountLocalized(
      { network: { statusLoading: '__NH_LOADING__', statusUnavailable: '__NH_UNAVAILABLE__' } },
      () => new Promise<HealthSnapshot>((r) => { resolveSnap = r; }),
    );
    await vi.advanceTimersByTimeAsync(0);
    expect(await tooltipText(w)).toContain('__NH_LOADING__');
    resolveSnap(snapshot());
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();
    // With data the headline is gone — the tooltip shows telemetry lines instead.
    expect(await tooltipText(w)).not.toContain('__NH_LOADING__');
    w.unmount();
    wrapper = null;

    const wErr = mountLocalized(
      { network: { statusUnavailable: '__NH_UNAVAILABLE__' } },
      () => Promise.reject(new Error('down')),
    );
    await vi.advanceTimersByTimeAsync(0);
    expect(await tooltipText(wErr)).toContain('__NH_UNAVAILABLE__');
    wErr.unmount();
    wrapper = null;
  });
});

/**
 * S-ui-design-18 (phlix-ui-design-021) — the failed-poll error arm never rendered.
 *
 * `fetchHealth()`'s catch set the `error` ref but left the PREVIOUS successful
 * snapshot in `health`, so the composite `status` kept computing from stale
 * data: after a healthy poll, the next poll REJECTING still rendered the green
 * healthy badge (and the stale telemetry tooltip) forever. The cure discards
 * the untrusted snapshot on failure, so the badge falls to the honest
 * offline/unavailable arms of the EXISTING `network.status*` vocabulary
 * (zero new i18n keys), and a recovery pin proves it is not stuck-red: the
 * next successful poll is healthy again.
 *
 * ⚠ Assertions are on RENDERED output — the badge's aria-label (catalog
 * sentinel) plus its state class — not on internal refs, so a component that
 * sets the error flag but keeps painting green cannot pass.
 */
describe('NetworkHealthIndicator — failed poll renders honest state, never stale green (phlix-ui-design-021)', () => {
  const messages = {
    network: {
      statusHealthy: '__NH_HEALTHY__',
      statusDegraded: '__NH_DEGRADED__',
      statusOffline: '__NH_OFFLINE__',
      statusLoading: '__NH_LOADING__',
      statusUnavailable: '__NH_UNAVAILABLE__',
    },
  };

  it('a REJECTED poll after a healthy one flips the badge to offline and the tooltip to unavailable', async () => {
    vi.useFakeTimers();
    useAuthStore().user = { id: 'u1', is_admin: true };
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot')
      .mockResolvedValueOnce(snapshot())
      .mockRejectedValueOnce(new Error('poll boom'));
    const w = mount(NetworkHealthIndicator, {
      global: { provide: { apiBase: '', phlixConfig: { messages } } },
    });
    wrapper = w;
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();

    const badge = w.find('button.health-indicator');
    // Anchor the stale-green precondition: poll 1 renders healthy.
    expect(badge.attributes('aria-label')).toBe('__NH_HEALTHY__');
    expect(badge.classes()).toContain('health-indicator--healthy');

    // The interval fires poll 2; the client call REJECTS.
    await vi.advanceTimersByTimeAsync(30_000);
    expect(spy).toHaveBeenCalledTimes(2);
    await w.vm.$nextTick();
    // The badge must render the offline state — NOT the stale healthy green.
    expect(badge.attributes('aria-label')).toBe('__NH_OFFLINE__');
    expect(badge.classes()).toContain('health-indicator--offline');

    // The tooltip says the status is unavailable instead of replaying stale telemetry.
    await w.find('.phlix-tooltip-wrap').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(1_000);
    await w.vm.$nextTick();
    const tip = w.find('[role="tooltip"]');
    expect(tip.exists()).toBe(true);
    expect(tip.text()).toContain('__NH_UNAVAILABLE__');
    expect(tip.text()).not.toContain('Relay Sessions');

    // Recovery pin (anti-always-red): after the backoff (30s → 60s) the next
    // successful poll is healthy again, so the offline arm is poll-outcome
    // driven, not a stuck state.
    spy.mockResolvedValueOnce(snapshot());
    await vi.advanceTimersByTimeAsync(60_000);
    expect(spy).toHaveBeenCalledTimes(3);
    await w.vm.$nextTick();
    expect(badge.attributes('aria-label')).toBe('__NH_HEALTHY__');
    expect(badge.classes()).toContain('health-indicator--healthy');
  });
});

/**
 * S-ui-design-18 (phlix-ui-design-022) — the client froze its base at setup.
 *
 * The `ApiClient` was constructed once from `apiBase.value`; a hub mount whose
 * provided `apiBase` changes later (relay-proxy re-point) kept polling the OLD
 * origin forever. Cure mirrors the MediaDetail.vue `mediaScopedClient()`
 * doctrine (new + `setBaseUrl` on the retained instance): a `watch` on the
 * computed `apiBase` calls `setBaseUrl(newBase)` on the same client, drops the
 * snapshot measured against the previous base (it describes a different
 * server), and refreshes immediately. Poll-timer continuity: the live interval
 * is RE-ARMED at the base cadence — neither dropped nor doubled (pinned by
 * call counts).
 */
describe('NetworkHealthIndicator — provided apiBase change rebinds the client (phlix-ui-design-022)', () => {
  const messages = {
    network: {
      statusHealthy: '__NH_HEALTHY__',
      statusDegraded: '__NH_DEGRADED__',
      statusOffline: '__NH_OFFLINE__',
      statusLoading: '__NH_LOADING__',
      statusUnavailable: '__NH_UNAVAILABLE__',
    },
  };

  it('changing the injected apiBase calls setBaseUrl, refreshes on the new base, and keeps exactly one interval', async () => {
    const setBaseUrl = vi.spyOn(ApiClient.prototype, 'setBaseUrl');
    vi.useFakeTimers();
    useAuthStore().user = { id: 'u1', is_admin: true };
    const baseRef = ref('/relay-a');
    const apiBase = computed(() => baseRef.value);
    const snapA = snapshot();
    const snapB = snapshot();
    snapB.relay = { ...snapB.relay, connected: false }; // degraded on the new base
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot')
      .mockResolvedValueOnce(snapA);
    const w = mount(NetworkHealthIndicator, {
      global: { provide: { apiBase, phlixConfig: { messages } } },
    });
    wrapper = w;
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();

    const badge = w.find('button.health-indicator');
    expect(badge.attributes('aria-label')).toBe('__NH_HEALTHY__');
    // The initial base goes in through the constructor, never through setBaseUrl.
    expect(setBaseUrl).not.toHaveBeenCalled();

    // Re-point the base (hub now behind a different relay-proxy path).
    spy.mockResolvedValueOnce(snapB);
    baseRef.value = '/relay-b';
    await w.vm.$nextTick();
    // THE rebind pin: same client instance, base re-pointed (MediaDetail doctrine).
    expect(setBaseUrl).toHaveBeenCalledTimes(1);
    expect(setBaseUrl).toHaveBeenCalledWith('/relay-b');
    // The cross-server stale snapshot is dropped immediately, not kept green.
    expect(badge.attributes('aria-label')).not.toBe('__NH_HEALTHY__');
    // The rebind's own refresh lands the NEW base's verdict.
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();
    expect(spy).toHaveBeenCalledTimes(2);
    expect(badge.attributes('aria-label')).toBe('__NH_DEGRADED__');

    // Poll continuity across the rebind: exactly ONE further call fires on a
    // full base period — a dropped interval gives +0, a doubled one gives +2.
    spy.mockResolvedValueOnce(snapB);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(spy).toHaveBeenCalledTimes(3);
  });
});

/**
 * S-design-024 (ui-design-031 / 032 / 055) — honest self-state, real button
 * trigger, rendered error reason.
 *
 * Three defects, one component:
 *  - 031: `loading` was initialized `true`, and a non-admin mount — which can
 *    never fetch the admin endpoint — rendered the widget anyway: a false-red
 *    badge under a spinner that could never stop. Now a non-admin mount
 *    renders nothing and `loading` means "a poll is in flight".
 *  - 032: the trigger was `span role="img"`, not Tab-reachable, so Tooltip's
 *    focusin wiring could never fire from the keyboard. It is a real
 *    `<button>` now.
 *  - 055: the `error` ref had no render site. The failed-poll reason now rides
 *    under the unavailable headline, and the `panel` variant is what keeps
 *    multi-line tooltip bodies on separate lines.
 */
describe('NetworkHealthIndicator — honest self-state, button trigger, rendered error (S-design-024)', () => {
  const messages = {
    network: {
      statusHealthy: '__NH_HEALTHY__',
      statusDegraded: '__NH_DEGRADED__',
      statusOffline: '__NH_OFFLINE__',
      statusLoading: '__NH_LOADING__',
      statusUnavailable: '__NH_UNAVAILABLE__',
    },
  };

  function mountWithAuth(
    isAdmin: boolean,
    list: (() => Promise<HealthSnapshot>) | undefined,
  ) {
    vi.useFakeTimers();
    if (isAdmin) useAuthStore().user = { id: 'u1', is_admin: true };
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot');
    if (list) spy.mockImplementation(list);
    else spy.mockResolvedValue(snapshot());
    const w = mount(NetworkHealthIndicator, {
      global: { provide: { apiBase: '', phlixConfig: { messages } } },
    });
    wrapper = w;
    return w;
  }

  it('renders NOTHING for a non-admin — no badge, no permanent spinner, no fetch', async () => {
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot').mockResolvedValue(snapshot());
    vi.useFakeTimers();
    // user is null → isAdmin false: the widget's data source is unreachable.
    const w = mountIndicator();
    await vi.advanceTimersByTimeAsync(120_000);
    // The whole point: nothing is in the DOM. Before the fix this mount kept
    // painting the wrapper, a red badge and an eternal spinner.
    expect(w.html()).toBe('<!--v-if-->');
    expect(w.find('.phlix-tooltip-wrap').exists()).toBe(false);
    expect(w.find('button.health-indicator').exists()).toBe(false);
    expect(w.findComponent(Spinner).exists()).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('an admin mount shows no spinner once the first poll has landed', async () => {
    // The non-permanent-spinner control: loading tracks the in-flight poll,
    // not a mount-time assumption.
    const w = mountWithAuth(true, undefined);
    // onMounted fires AFTER the initial render, so the spinner that
    // startPolling() arms needs one tick to reach the DOM.
    await w.vm.$nextTick();
    expect(w.findComponent(Spinner).exists()).toBe(true); // in flight
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();
    expect(w.findComponent(Spinner).exists()).toBe(false); // landed
  });

  it('the trigger is a real button: focus opens the tooltip, blur closes it', async () => {
    const w = mountWithAuth(true, undefined);
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();

    const btn = w.find('button.health-indicator');
    expect(btn.exists()).toBe(true);
    // A focusable element by default — Tab reaches it, so Tooltip's focusin
    // wiring can fire for keyboard users. `type="button"` keeps it from
    // submitting any form the header might someday sit in.
    expect(btn.attributes('type')).toBe('button');

    // Keyboard path: focusin on the wrapper (a real <button> receives it).
    await btn.trigger('focusin');
    await vi.advanceTimersByTimeAsync(1_000);
    await w.vm.$nextTick();
    expect(w.find('[role="tooltip"]').exists()).toBe(true);

    // And it unwires the description on blur, so the state is symmetric.
    await btn.trigger('focusout');
    await w.vm.$nextTick();
    expect(w.find('[role="tooltip"]').exists()).toBe(false);
    expect(btn.element.hasAttribute('aria-describedby')).toBe(false);
  });

  it('renders the failed poll\'s reason under the unavailable headline (error ref has a render site)', async () => {
    const w = mountWithAuth(true, () => Promise.reject(new Error('relay refused: ETIMEDOUT')));
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();

    await w.find('.phlix-tooltip-wrap').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(1_000);
    await w.vm.$nextTick();
    const tip = w.find('[role="tooltip"]');
    expect(tip.exists()).toBe(true);
    // The headline is still the localized copy…
    expect(tip.text()).toContain('__NH_UNAVAILABLE__');
    // …and the raw reason — previously set then discarded — is on screen.
    expect(tip.text()).toContain('relay refused: ETIMEDOUT');
  });

  it('the error line disappears again once a poll recovers (the reason is poll-outcome driven)', async () => {
    const spy = vi.spyOn(AdminNetworkHealthApi.prototype, 'getHealthSnapshot');
    vi.useFakeTimers();
    useAuthStore().user = { id: 'u1', is_admin: true };
    spy.mockRejectedValueOnce(new Error('poll boom'));
    const w = mount(NetworkHealthIndicator, {
      global: { provide: { apiBase: '', phlixConfig: { messages } } },
    });
    wrapper = w;
    await vi.advanceTimersByTimeAsync(0);
    await w.vm.$nextTick();

    await w.find('.phlix-tooltip-wrap').trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(1_000);
    await w.vm.$nextTick();
    expect(w.find('[role="tooltip"]').text()).toContain('poll boom');

    spy.mockResolvedValueOnce(snapshot());
    await vi.advanceTimersByTimeAsync(60_000); // past the 30s→60s backoff
    await w.vm.$nextTick();
    const tip = w.find('[role="tooltip"]').text();
    expect(tip).not.toContain('poll boom');
    expect(tip).toContain('Relay: Connected');
  });
});
