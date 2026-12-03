/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import {
  useServerStore,
  CURRENT_SERVER_ID_KEY,
  CURRENT_SERVER_NAME_KEY,
  CURRENT_SERVER_URL_KEY,
} from './useServerStore';

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

describe('useServerStore', () => {
  it('starts with no current server when nothing is persisted', () => {
    const store = useServerStore();
    expect(store.currentServerId).toBeNull();
    expect(store.currentServerName).toBeNull();
    expect(store.hasCurrent).toBe(false);
  });

  it('setCurrent selects a server and persists it to localStorage', () => {
    const store = useServerStore();
    store.setCurrent('srv-1', 'Living Room');
    expect(store.currentServerId).toBe('srv-1');
    expect(store.currentServerName).toBe('Living Room');
    expect(store.hasCurrent).toBe(true);
    expect(localStorage.getItem(CURRENT_SERVER_ID_KEY)).toBe('srv-1');
    expect(localStorage.getItem(CURRENT_SERVER_NAME_KEY)).toBe('Living Room');
  });

  it('rehydrates the persisted selection on construction', () => {
    localStorage.setItem(CURRENT_SERVER_ID_KEY, 'srv-restored');
    localStorage.setItem(CURRENT_SERVER_NAME_KEY, 'Restored');
    // Fresh pinia so the store re-reads localStorage in its setup.
    setActivePinia(createPinia());
    const store = useServerStore();
    expect(store.currentServerId).toBe('srv-restored');
    expect(store.currentServerName).toBe('Restored');
    expect(store.hasCurrent).toBe(true);
  });

  it('setCurrent without a name clears the persisted name', () => {
    localStorage.setItem(CURRENT_SERVER_NAME_KEY, 'Old');
    setActivePinia(createPinia());
    const store = useServerStore();
    store.setCurrent('srv-2');
    expect(store.currentServerName).toBeNull();
    expect(localStorage.getItem(CURRENT_SERVER_NAME_KEY)).toBeNull();
    expect(localStorage.getItem(CURRENT_SERVER_ID_KEY)).toBe('srv-2');
  });

  it('clear() resets the selection and removes it from localStorage', () => {
    const store = useServerStore();
    store.setCurrent('srv-3', 'Den');
    store.clear();
    expect(store.currentServerId).toBeNull();
    expect(store.currentServerName).toBeNull();
    expect(store.hasCurrent).toBe(false);
    expect(localStorage.getItem(CURRENT_SERVER_ID_KEY)).toBeNull();
    expect(localStorage.getItem(CURRENT_SERVER_NAME_KEY)).toBeNull();
  });

  // --- currentServerUrl (P3: the paired server's own public origin for direct streaming) ---

  it('setCurrent with a url persists currentServerUrl to localStorage', () => {
    const store = useServerStore();
    store.setCurrent('srv-1', 'Living Room', 'https://server.test');
    expect(store.currentServerUrl).toBe('https://server.test');
    expect(localStorage.getItem(CURRENT_SERVER_URL_KEY)).toBe('https://server.test');
  });

  it('setCurrent with an empty-string url nulls currentServerUrl and removes the key', () => {
    localStorage.setItem(CURRENT_SERVER_URL_KEY, 'https://old.test');
    setActivePinia(createPinia());
    const store = useServerStore();
    store.setCurrent('srv-1', 'Living Room', '');
    expect(store.currentServerUrl).toBeNull();
    expect(localStorage.getItem(CURRENT_SERVER_URL_KEY)).toBeNull();
    // id/name behaviour is unaffected by the empty url
    expect(store.currentServerId).toBe('srv-1');
    expect(store.currentServerName).toBe('Living Room');
  });

  it('setCurrent without a url arg nulls currentServerUrl and removes the key (id/name unaffected)', () => {
    localStorage.setItem(CURRENT_SERVER_URL_KEY, 'https://old.test');
    setActivePinia(createPinia());
    const store = useServerStore();
    store.setCurrent('srv-2', 'Den');
    expect(store.currentServerUrl).toBeNull();
    expect(localStorage.getItem(CURRENT_SERVER_URL_KEY)).toBeNull();
    expect(store.currentServerId).toBe('srv-2');
    expect(store.currentServerName).toBe('Den');
  });

  it('rehydrates the persisted currentServerUrl on construction', () => {
    localStorage.setItem(CURRENT_SERVER_ID_KEY, 'srv-restored');
    localStorage.setItem(CURRENT_SERVER_URL_KEY, 'https://restored.test');
    setActivePinia(createPinia());
    const store = useServerStore();
    expect(store.currentServerUrl).toBe('https://restored.test');
  });

  it('clear() nulls currentServerUrl and removes its key', () => {
    const store = useServerStore();
    store.setCurrent('srv-3', 'Den', 'https://server.test');
    expect(localStorage.getItem(CURRENT_SERVER_URL_KEY)).toBe('https://server.test');
    store.clear();
    expect(store.currentServerUrl).toBeNull();
    expect(localStorage.getItem(CURRENT_SERVER_URL_KEY)).toBeNull();
  });
});

// ---- server-scope epoch (finding phlix-ui-shell-005, step S-ui-shell-06) ----

describe('useServerStore — server-scope epoch', () => {
  it('exposes an epoch counter that starts at zero on a fresh pinia', () => {
    const store = useServerStore();
    expect(store.epoch).toBe(0);
  });

  it('bumps the epoch whenever the current server changes', () => {
    const store = useServerStore();
    store.setCurrent('srv-a', 'A', 'https://a.test');
    expect(store.epoch).toBe(1); // null -> id is a scope change (hub base -> proxy base)
    store.setCurrent('srv-b', 'B', 'https://b.test');
    expect(store.epoch).toBe(2);
  });

  it('does NOT bump when the same server is re-selected (rename/re-point only)', () => {
    const store = useServerStore();
    store.setCurrent('srv-a', 'A', 'https://a.test');
    store.setCurrent('srv-a', 'A renamed', 'https://a2.test');
    expect(store.epoch).toBe(1);
  });

  it('bumps on clear() from a selected server, never from an empty one', () => {
    const store = useServerStore();
    store.clear(); // idempotent clear from null — no scope change
    expect(store.epoch).toBe(0);
    store.setCurrent('srv-a', 'A', 'https://a.test');
    store.clear();
    expect(store.epoch).toBe(2);
  });

  it('adopts the persisted selection at boot without a false bump', () => {
    localStorage.setItem(CURRENT_SERVER_ID_KEY, 'srv-boot');
    localStorage.setItem(CURRENT_SERVER_NAME_KEY, 'Boot');
    const store = useServerStore(); // rehydrated from localStorage in the ref initializers
    expect(store.currentServerId).toBe('srv-boot');
    expect(store.epoch).toBe(0);
  });
});
