/**
 * phlix-ui__once::S-once-042 (finding ui-once-067) — the shell custody-starve
 * banner.
 *
 * The starve CONDITION is already proved at its source (`syncplay.ws.test.ts` /
 * `hubRelay.test.ts`, "custody-starve loud arm") and its store mirror at
 * `SyncPlayControls.test.ts`. What this file owns is the shell surface the row
 * adds: that a cookie-class user who never opens the watch-group controls still
 * SEES the fact, that the banner is DISMISSIBLE (the acceptance's word), that a
 * dismissal is per-episode rather than permanent, and that the banner reads the
 * store mirror instead of installing a second listener on the api seam — the
 * single-slot law that keeps the in-page rail alive.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import CustodyStarveBanner from './CustodyStarveBanner.vue';
import { useSyncPlayStore } from '../stores/useSyncPlayStore';
import {
  setSyncPlayCustodyStarveListener,
  isSyncPlayCustodyStarved,
  openSyncPlayConnection,
  closeSyncPlayConnection,
} from '../api/syncplay';
import { setHubRelayCustodyStarveListener } from '../api/hubRelay';
import { setDefaultTokenStore } from '../api/client';
import { CookieTokenStore } from '../api/tokenStore';

const ROOM = 'sp_abc123';
const BANNER_COPY =
  'Watch parties and play-on-this-device commands are unavailable under cookie sign-in.';

/** Minimal socket stand-in: enough for the cookie-custody dial path, which
 *  never reaches a frame (the anonymous dial is the point). Same law as
 *  `SyncPlayControls.test.ts`'s fake. */
class FakeWebSocket {
  static instances: FakeWebSocket[] = [];
  static OPEN = 1;
  readyState = 1;
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onmessage: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor() {
    FakeWebSocket.instances.push(this);
  }
  close(): void {
    this.readyState = 3;
  }
  send(): void {}
  addEventListener(): void {}
  removeEventListener(): void {}
}

const wrappers: VueWrapper[] = [];

function mountBanner() {
  const w = mount(CustodyStarveBanner);
  wrappers.push(w);
  return w;
}

/** Install the fake socket + cookie custody and hand back a restore thunk. */
function underCookieCustody(): () => void {
  FakeWebSocket.instances = [];
  const realSocket = globalThis.WebSocket;
  globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;
  setDefaultTokenStore(new CookieTokenStore());
  return () => {
    closeSyncPlayConnection();
    globalThis.WebSocket = realSocket;
    setDefaultTokenStore(null);
  };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  // The starve announce's console.error voice is proved in the api suites; the
  // banner tests do not need it in the transcript.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  while (wrappers.length) wrappers.pop()?.unmount();
  setSyncPlayCustodyStarveListener(null);
  setHubRelayCustodyStarveListener(null);
  setDefaultTokenStore(null);
  vi.restoreAllMocks();
});

describe('CustodyStarveBanner (phlix-ui__once::S-once-042 / ui-once-067)', () => {
  it('is absent while neither surface is starved', () => {
    const w = mountBanner();
    expect(w.find('.custody-starve').exists()).toBe(false);
  });

  it('renders the catalog sentence when the watch-party socket starves', async () => {
    const w = mountBanner();
    const store = useSyncPlayStore();
    store.syncPlayCustodyStarved = true;
    await flushPromises();

    const banner = w.get('.custody-starve');
    expect(banner.get('.custody-starve__copy').text()).toBe(BANNER_COPY);
    expect(banner.get('.custody-starve__dismiss').text()).toBe('Dismiss');
  });

  it('lights from the hub relay side alone — either surface raises it', async () => {
    const w = mountBanner();
    const store = useSyncPlayStore();
    store.hubRelayCustodyStarved = true;
    await flushPromises();
    expect(w.find('.custody-starve').exists()).toBe(true);
  });

  it('follows the flag down when the starve clears', async () => {
    const w = mountBanner();
    const store = useSyncPlayStore();
    store.syncPlayCustodyStarved = true;
    await flushPromises();
    expect(w.find('.custody-starve').exists()).toBe(true);

    store.syncPlayCustodyStarved = false;
    await flushPromises();
    expect(w.find('.custody-starve').exists()).toBe(false);
  });

  it('is polite, not assertive — role=status (the boot-appearing twin of the controls rail)', async () => {
    const w = mountBanner();
    const store = useSyncPlayStore();
    store.syncPlayCustodyStarved = true;
    await flushPromises();

    const banner = w.get('.custody-starve');
    expect(banner.attributes('role')).toBe('status');
    expect(banner.attributes('aria-live')).toBe('polite');
  });

  it('carries NO retry affordance — retrying a custody property is theater', async () => {
    const w = mountBanner();
    const store = useSyncPlayStore();
    store.syncPlayCustodyStarved = true;
    await flushPromises();

    const buttons = w.findAll('button');
    expect(buttons).toHaveLength(1); // the dismissal, nothing else
    expect(buttons[0]!.text()).toBe('Dismiss');
  });

  it('Dismiss hides the banner without changing the underlying fact', async () => {
    const w = mountBanner();
    const store = useSyncPlayStore();
    store.syncPlayCustodyStarved = true;
    await flushPromises();

    await w.get('.custody-starve__dismiss').trigger('click');
    expect(w.find('.custody-starve').exists()).toBe(false);
    // The store truth survives a UI dismissal — the in-page rail stays up, and
    // the canonical cure (the cross-target WS-ticket mint) still owns the fix.
    expect(store.syncPlayCustodyStarved).toBe(true);
  });

  it('a fresh starve edge re-raises a dismissed banner (per-episode, not per-session)', async () => {
    const w = mountBanner();
    const store = useSyncPlayStore();
    store.syncPlayCustodyStarved = true;
    await flushPromises();
    await w.get('.custody-starve__dismiss').trigger('click');
    expect(w.find('.custody-starve').exists()).toBe(false);

    // Recovery, then a NEW episode: a permanent "never show again" would
    // silence the only surface a cookie-class TV user has.
    store.syncPlayCustodyStarved = false;
    await flushPromises();
    store.syncPlayCustodyStarved = true;
    await flushPromises();
    expect(w.find('.custody-starve').exists()).toBe(true);
  });

  it('the real cookie dial raises the banner through the store mirror', async () => {
    // Unmocked chain (the `SyncPlayControls.test.ts` precedent): a real
    // cookie-custody dial fires the module announce, whose listener edge lands
    // on the store ref the banner reads. No test writes a ref by hand.
    const restore = underCookieCustody();
    try {
      const w = mountBanner();
      expect(w.find('.custody-starve').exists()).toBe(false);

      openSyncPlayConnection(ROOM);
      await flushPromises();

      expect(isSyncPlayCustodyStarved()).toBe(true); // the module latched
      expect(w.find('.custody-starve').exists()).toBe(true); // the shell shows it
    } finally {
      restore();
    }
  });

  it('mounting the banner does NOT steal the store’s listener slot', async () => {
    // THE single-slot law. `setSyncPlayCustodyStarveListener` keeps exactly ONE
    // consumer (the last installer wins), so a shell that registered its own
    // listener here would silently cut the store — and with it every in-page
    // rail — out of the transitions. The banner reads the store mirror instead.
    //
    // Boot order is what makes this a real test: the store is created FIRST
    // (its setup installs the listener), and the banner mounts AFTER it. A
    // banner that re-installed a listener at mount would leave the store ref
    // stuck at false while the module latched — so the ref flipping IS the
    // proof the seam was never taken.
    const store = useSyncPlayStore();
    const restore = underCookieCustody();
    try {
      const w = mountBanner();
      expect(store.syncPlayCustodyStarved).toBe(false);

      openSyncPlayConnection(ROOM); // real announce -> real listener edge
      await flushPromises();

      expect(isSyncPlayCustodyStarved()).toBe(true); // the module latched
      expect(store.syncPlayCustodyStarved).toBe(true); // the store still owns the slot
      expect(w.find('.custody-starve').exists()).toBe(true); // and the banner saw it
    } finally {
      restore();
    }
  });
});
