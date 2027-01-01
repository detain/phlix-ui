/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia, disposePinia, type Pinia } from 'pinia';
import {
  usePreferencesStore,
  readStoredPreferences,
  DEFAULT_PREFERENCES,
  DEFAULT_CAPTION_STYLE,
  type Preferences,
} from './usePreferencesStore';
// S-ui-once-21: the emit boundary lives in the player module; its hostile-color
// pin rides THIS file because the lane's locked scope forbids new test files
// (cross-module assert is deliberate: the read gate and the emit gate must agree).
import { captionStyleVars } from '../components/player/captions';

function mockMatchMedia(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduce && q.includes('reduce'),
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

/**
 * Every pinia this file has activated, so it can be torn down again.
 *
 * This store PERSISTS: a deep `watch(snapshot, …)` on a 250 ms debounce, plus a
 * `pagehide` flush listener. `setActivePinia(createPinia())` only swaps which
 * instance is *active* — it does not stop the previous one, so a bare
 * `beforeEach` left every earlier store's watcher live and its pending debounce
 * scheduled. Those late-flushed a STALE snapshot into `localStorage` during a
 * LATER test (real timers survive `vi.useRealTimers()`, which only discards a
 * fake clock — that is why the obvious "reset timers" fix never worked), and a
 * dispatched `pagehide` reached N accumulated listeners at once. Symptom: the
 * debounce suite's `expect(midStored).toBeNull()` failing intermittently
 * depending on test order/timing.
 *
 * `disposePinia()` stops `pinia._e`, which stops each store's effect scope; the
 * store's `onScopeDispose` then clears its pending timer and removes its
 * `pagehide` listener. Tests that need a second pinia mid-test (to re-hydrate
 * from a seeded blob) call `freshPinia()` so that one is tracked too.
 */
let activePinia: Pinia | null = null;
function freshPinia(): Pinia {
  if (activePinia) disposePinia(activePinia);
  activePinia = createPinia();
  setActivePinia(activePinia);
  return activePinia;
}

beforeEach(() => {
  localStorage.clear();
  mockMatchMedia(false);
  freshPinia();
});

afterEach(() => {
  // Dispose BEFORE restoring timers/mocks so no watcher can schedule anything
  // during teardown, and so the last test's store cannot outlive this file.
  if (activePinia) disposePinia(activePinia);
  activePinia = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('usePreferencesStore', () => {
  it('starts from defaults when storage is empty', () => {
    const s = usePreferencesStore();
    expect(s.theme).toBe(DEFAULT_PREFERENCES.theme);
    expect(s.accent).toBeNull();
    expect(s.density).toBe('comfortable');
  });

  it('persists changes to localStorage', async () => {
    vi.useFakeTimers();
    const s = usePreferencesStore();
    s.theme = 'daylight';
    s.accent = '#3366ff';
    await vi.advanceTimersByTimeAsync(0);
    await vi.runAllTimersAsync();
    const raw = JSON.parse(localStorage.getItem('phlix.prefs')!);
    expect(raw.theme).toBe('daylight');
    expect(raw.accent).toBe('#3366ff');
  });

  it('readStoredPreferences merges stored over defaults and survives bad JSON', () => {
    localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'midnight', cardSize: 240 }));
    const p = readStoredPreferences();
    expect(p.theme).toBe('midnight');
    expect(p.cardSize).toBe(240);
    expect(p.autoplay).toBe(DEFAULT_PREFERENCES.autoplay); // default kept
    localStorage.setItem('phlix.prefs', '{not json');
    expect(readStoredPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('hydrates from existing storage on init', () => {
    localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'midnight', density: 'compact' }));
    freshPinia();
    const s = usePreferencesStore();
    expect(s.theme).toBe('midnight');
    expect(s.density).toBe('compact');
  });

  it('effectiveReducedMotion resolves auto against the OS and respects on/off override', () => {
    mockMatchMedia(true);
    freshPinia();
    const s = usePreferencesStore();
    expect(s.reducedMotion).toBe('auto');
    expect(s.effectiveReducedMotion).toBe(true); // auto + OS reduce
    s.reducedMotion = 'off';
    expect(s.effectiveReducedMotion).toBe(false); // forced off beats OS
    s.reducedMotion = 'on';
    expect(s.effectiveReducedMotion).toBe(true);
  });

  it('reset() returns to defaults', () => {
    const s = usePreferencesStore();
    s.theme = 'daylight';
    s.cardSize = 300;
    s.reset();
    expect(s.theme).toBe('nocturne');
    expect(s.cardSize).toBe(DEFAULT_PREFERENCES.cardSize);
  });

  it('no longer carries the vestigial seriesThemeAutoplay preference (U4)', () => {
    // Theme music moved from a series-only Settings pref to MediaDetail's
    // muted-autoplay-first policy (persisted via `phlix.theme.muted`), so this key
    // is gone from the defaults, the store, and the persisted snapshot.
    expect('seriesThemeAutoplay' in DEFAULT_PREFERENCES).toBe(false);
    const s = usePreferencesStore();
    expect('seriesThemeAutoplay' in s.snapshot()).toBe(false);
    expect((s as unknown as Record<string, unknown>).seriesThemeAutoplay).toBeUndefined();
    // A legacy persisted value must NOT resurrect into the snapshot the store saves.
    localStorage.setItem('phlix.prefs', JSON.stringify({ seriesThemeAutoplay: true }));
    freshPinia();
    expect('seriesThemeAutoplay' in usePreferencesStore().snapshot()).toBe(false);
  });

  /**
   * phlix-ui-player-032 — conservative atmosphere default. The ambient/
   * atmosphere preference now defaults OFF on TV hosts (shells that declare
   * `window.__PHLIX__.defaultTv`, e.g. the Tizen widget) and on hosts whose
   * OS prefers reduced motion, and stays ON everywhere else. The explicit
   * user choice always wins: a stored value — either way — is never
   * rewritten by the environment default, and a persisted blob that lacks
   * the key hydrates the environment default rather than the literal.
   * DEFAULT_PREFERENCES itself keeps its `atmosphere: true` literal (the
   * no-environment base); the env-aware value is layered in readStored-
   * Preferences/reset so `toEqual(DEFAULT_PREFERENCES)` host pins below stay
   * meaningful.
   */
  describe('atmosphere conservative default (phlix-ui-player-032)', () => {
    function setHostConfig(cfg: Record<string, unknown> | null) {
      if (cfg === null) delete (window as unknown as Record<string, unknown>).__PHLIX__;
      else (window as unknown as Record<string, unknown>).__PHLIX__ = cfg;
    }

    afterEach(() => setHostConfig(null));

    it('defaults OFF under prefers-reduced-motion with no stored choice', () => {
      mockMatchMedia(true);
      freshPinia();
      expect(usePreferencesStore().atmosphere).toBe(false);
      expect(readStoredPreferences().atmosphere).toBe(false);
    });

    it('defaults OFF on a declared TV host with no stored choice', () => {
      setHostConfig({ defaultTv: true });
      freshPinia();
      expect(usePreferencesStore().atmosphere).toBe(false);
      expect(readStoredPreferences().atmosphere).toBe(false);
    });

    it('defaults unchanged (ON) on a normal host', () => {
      freshPinia();
      expect(usePreferencesStore().atmosphere).toBe(true);
      expect(DEFAULT_PREFERENCES.atmosphere).toBe(true); // literal base untouched
    });

    it('explicit stored ON wins over reduced motion', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ atmosphere: true }));
      mockMatchMedia(true);
      freshPinia();
      expect(usePreferencesStore().atmosphere).toBe(true);
    });

    it('explicit stored ON wins over the TV-host default', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ atmosphere: true }));
      setHostConfig({ defaultTv: true });
      freshPinia();
      expect(usePreferencesStore().atmosphere).toBe(true);
    });

    it('explicit stored OFF persists on a normal host (never rewritten)', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ atmosphere: false }));
      freshPinia();
      expect(usePreferencesStore().atmosphere).toBe(false);
    });

    it('a persisted blob without the key hydrates the environment default', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'midnight' }));
      setHostConfig({ defaultTv: true });
      freshPinia();
      const s = usePreferencesStore();
      expect(s.theme).toBe('midnight'); // other stored values untouched
      expect(s.atmosphere).toBe(false);
    });

    it('reset() falls back to the environment default, not the literal ON', () => {
      mockMatchMedia(true);
      freshPinia();
      const s = usePreferencesStore();
      s.atmosphere = true; // explicit ON
      s.reset();
      expect(s.atmosphere).toBe(false); // reset re-derives conservatively
    });
  });

  /**
   * phlix-ui-shell-027 / S-shell-025 — the atmosphere TV arm keys off the REAL
   * TV signal, not only the host flag.
   *
   * The block above proves the HOST channel (`window.__PHLIX__.defaultTv`, the
   * Tizen widget's path). It also shows what that channel is: a value an
   * embedder passes. A browser sitting on a TV set passes nothing — that
   * viewer's TV mode is the persisted `tv` preference they armed in Settings,
   * which is precisely what `applyToRoot` stamps as `[data-tv]` on <html>
   * (useTheme.ts:87). Deriving the default from `defaultTv` alone therefore left
   * the browser-on-TV booting the GPU-heavy ambient canvas ON while it already
   * wore every 10-foot token, on every reload, because the preference persists.
   *
   * These pins hold the two answers to ONE signal: where `tv` is true, the
   * atmosphere default must be false.
   */
  describe('atmosphere keys off the real TV signal, not just the host flag (phlix-ui__shell::S-shell-025)', () => {
    afterEach(() => delete (window as unknown as Record<string, unknown>).__PHLIX__);

    it('a stored tv:true with NO host flag boots atmosphere OFF (the browser-on-TV case)', () => {
      // The finding verbatim: no `defaultTv` anywhere, only the persisted mode.
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true }));
      freshPinia();
      const s = usePreferencesStore();
      // One signal, both answers: the same flag that will stamp [data-tv]...
      expect(s.tv).toBe(true);
      // ...is the one the atmosphere default now derives from.
      expect(s.atmosphere).toBe(false);
      expect(readStoredPreferences().atmosphere).toBe(false);
    });

    it('the stored-mode arm reaches the same default through reset()', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true }));
      freshPinia();
      const s = usePreferencesStore();
      s.atmosphere = true; // explicit ON
      s.reset();
      // reset re-derives from the env base, which now sees the stored mode.
      expect(s.atmosphere).toBe(false);
    });

    it('an explicit stored atmosphere:true still wins over the stored TV mode', () => {
      // The DEFAULT law is untouched by this step: a persisted choice — either
      // way — is never rewritten by the environment layer.
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true, atmosphere: true }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.tv).toBe(true);
      expect(s.atmosphere).toBe(true);
    });

    it('a non-TV viewer is unaffected: stored tv:false boots atmosphere ON', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: false }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.tv).toBe(false);
      expect(s.atmosphere).toBe(true);
    });

    it('the stored-mode arm is a TYPE gate: a junk tv value cannot turn the glow off', () => {
      // Same law as `sanitizeStoredPreferences`' boolean arm and the same truth
      // `applyToRoot` consumes (a non-true value never stamps [data-tv]).
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: 'yes' }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.atmosphere).toBe(true);
    });

    it('DEFAULT_PREFERENCES keeps its atmosphere:true literal (env layer only)', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true }));
      freshPinia();
      expect(usePreferencesStore().atmosphere).toBe(false);
      expect(DEFAULT_PREFERENCES.atmosphere).toBe(true);
      expect(DEFAULT_PREFERENCES.tv).toBe(false);
    });

    it('the host channel is KEPT, not replaced: a pre-tv-key blob on a declared TV still boots OFF', () => {
      // phlix-ui-player-032 r1 M-1 — the Tizen widget's blob may predate the
      // `tv` key, so `[data-tv]` is off at boot (applyStoredThemeEarly seeds
      // defaultTv under its firstTime gate only) while the silicon is still a
      // TV. The signal is a UNION: dropping this arm would regress that pin.
      localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'midnight' }));
      (window as unknown as Record<string, unknown>).__PHLIX__ = { defaultTv: true };
      freshPinia();
      const s = usePreferencesStore();
      expect(s.tv).toBe(false); // no stored mode
      expect(s.atmosphere).toBe(false); // device channel still holds
    });

    it('a stored tv:false does NOT re-admit atmosphere on declared TV hardware', () => {
      // The union reads the device channel independently of the mode flag, so
      // turning 10-foot sizing off on a TV box keeps the glow off by default.
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: false }));
      (window as unknown as Record<string, unknown>).__PHLIX__ = { defaultTv: true };
      freshPinia();
      const s = usePreferencesStore();
      expect(s.tv).toBe(false);
      expect(s.atmosphere).toBe(false);
    });

    it('SSR-safe: a storage read that throws degrades to "no stored mode", never a crash', () => {
      const getItem = Storage.prototype.getItem;
      Storage.prototype.getItem = () => {
        throw new Error('quota / security error');
      };
      try {
        freshPinia();
        expect(usePreferencesStore().atmosphere).toBe(true);
      } finally {
        Storage.prototype.getItem = getItem;
      }
    });
  });

  /**
   * S-shell-050 (finding phlix-ui-shell-062) — boot used to be dark-only: with
   * no stored pref, an OS declaring `prefers-color-scheme: light` still landed
   * on 'nocturne' with no automatic path out. The theme DEFAULT is now seeded
   * from that media query — 'daylight' on a light-declaring host, the literal
   * otherwise — and, like the atmosphere layer above, an explicit stored value
   * ALWAYS wins: stored keys spread after the env base, and a blob without the
   * `theme` key hydrates the seed.
   */
  describe('theme seeded from prefers-color-scheme (phlix-ui-shell-062)', () => {
    /** Mock that answers BOTH media queries the store reads, arm by arm. */
    function mockMedia({ light = false, reduce = false }: { light?: boolean; reduce?: boolean }) {
      window.matchMedia = vi.fn().mockImplementation((q: string) => ({
        matches:
          (q.includes('prefers-color-scheme: light') && light) ||
          (q.includes('prefers-reduced-motion: reduce') && reduce),
        media: q,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    }

    it('seeds the light default when the OS prefers light and nothing is stored', () => {
      mockMedia({ light: true });
      freshPinia();
      const s = usePreferencesStore();
      expect(s.theme).toBe('daylight');
      expect(readStoredPreferences().theme).toBe('daylight');
      // The literal base is untouched — only the env layer seeds.
      expect(DEFAULT_PREFERENCES.theme).toBe('nocturne');
    });

    it('keeps the dark default when the OS prefers light is off (other arm)', () => {
      mockMedia({ light: false });
      freshPinia();
      expect(usePreferencesStore().theme).toBe('nocturne');
      expect(readStoredPreferences().theme).toBe(DEFAULT_PREFERENCES.theme);
    });

    it('a stored theme wins over the light preference', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'midnight' }));
      mockMedia({ light: true });
      freshPinia();
      expect(usePreferencesStore().theme).toBe('midnight');
    });

    it('a stored dark theme wins even on a light-declaring OS (explicit choice is explicit)', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'nocturne' }));
      mockMedia({ light: true });
      freshPinia();
      expect(usePreferencesStore().theme).toBe('nocturne');
    });

    it('a persisted blob WITHOUT the theme key hydrates the environment seed', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ cardSize: 240 }));
      mockMedia({ light: true });
      freshPinia();
      const s = usePreferencesStore();
      expect(s.theme).toBe('daylight');
      expect(s.cardSize).toBe(240); // other stored values untouched
    });

    it('reset() re-derives the environment theme default, not the literal', () => {
      mockMedia({ light: true });
      freshPinia();
      const s = usePreferencesStore();
      s.theme = 'midnight';
      s.reset();
      expect(s.theme).toBe('daylight'); // reset follows the OS, like atmosphere
    });

    it('the seed survives the type gate: a hostile stored theme still falls back to the env base', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 42 }));
      mockMedia({ light: true });
      expect(readStoredPreferences().theme).toBe('daylight');
    });
  });

  describe('tv (TV mode flag)', () => {
    it('defaults to false', () => {
      expect(DEFAULT_PREFERENCES.tv).toBe(false);
      expect(usePreferencesStore().tv).toBe(false);
    });

    it('persists into the prefs blob', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      s.tv = true;
      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      const raw = JSON.parse(localStorage.getItem('phlix.prefs')!);
      expect(raw.tv).toBe(true);
    });

    it('hydrates from storage', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.tv).toBe(true);
    });

    it('is included in snapshot()', () => {
      const s = usePreferencesStore();
      s.tv = true;
      expect(s.snapshot().tv).toBe(true);
    });

    it('reset() clears it back to false', () => {
      const s = usePreferencesStore();
      s.tv = true;
      s.reset();
      expect(s.tv).toBe(false);
    });
  });

  describe('loudnessNormalization (S-ui-once-40)', () => {
    it('defaults to false (an opt-in leveler, never a silent change)', () => {
      expect(DEFAULT_PREFERENCES.loudnessNormalization).toBe(false);
      expect(usePreferencesStore().loudnessNormalization).toBe(false);
    });

    it('persists into the prefs blob', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      s.loudnessNormalization = true;
      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      const raw = JSON.parse(localStorage.getItem('phlix.prefs')!);
      expect(raw.loudnessNormalization).toBe(true);
    });

    it('hydrates from storage', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ loudnessNormalization: true }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.loudnessNormalization).toBe(true);
    });

    it('a pre-S-ui-once-40 blob (no key) hydrates the default, not undefined', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.loudnessNormalization).toBe(false);
    });

    it('is included in snapshot()', () => {
      const s = usePreferencesStore();
      s.loudnessNormalization = true;
      expect(s.snapshot().loudnessNormalization).toBe(true);
    });

    it('reset() clears it back to false', () => {
      const s = usePreferencesStore();
      s.loudnessNormalization = true;
      s.reset();
      expect(s.loudnessNormalization).toBe(false);
    });
  });

  describe('screensaver + screensaverDelaySeconds (S-once-046)', () => {
    it('both default off-the-shelf: OFF opt-in and a five-minute window', () => {
      expect(DEFAULT_PREFERENCES.screensaver).toBe(false);
      expect(DEFAULT_PREFERENCES.screensaverDelaySeconds).toBe(300);
      const s = usePreferencesStore();
      expect(s.screensaver).toBe(false);
      expect(s.screensaverDelaySeconds).toBe(300);
    });

    it('persist into the prefs blob', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      s.screensaver = true;
      s.screensaverDelaySeconds = 900;
      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      const raw = JSON.parse(localStorage.getItem('phlix.prefs')!);
      expect(raw.screensaver).toBe(true);
      expect(raw.screensaverDelaySeconds).toBe(900);
    });

    it('hydrate from storage', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ screensaver: true, screensaverDelaySeconds: 45 }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.screensaver).toBe(true);
      expect(s.screensaverDelaySeconds).toBe(45);
    });

    it('a pre-S-once-046 blob (no keys) hydrates the defaults, not undefined', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ tv: true }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.screensaver).toBe(false);
      expect(s.screensaverDelaySeconds).toBe(300);
    });

    it('the delay rides the generic finite-number arm: junk values fall back to the default, in-band numbers pass verbatim', () => {
      // The store is a TYPE gate, not a value policy (see the interface
      // docblock): 5 s hydrates as 5 and the CONSUMER clamps it to the 15 s
      // floor — that clamp is pinned in components/screensaver/idle.test.ts.
      localStorage.setItem('phlix.prefs', JSON.stringify({ screensaverDelaySeconds: 'soon', screensaver: 'yes' }));
      freshPinia();
      let s = usePreferencesStore();
      expect(s.screensaverDelaySeconds).toBe(300);
      expect(s.screensaver).toBe(false);

      localStorage.setItem('phlix.prefs', JSON.stringify({ screensaverDelaySeconds: Number.POSITIVE_INFINITY }));
      freshPinia();
      s = usePreferencesStore();
      expect(s.screensaverDelaySeconds).toBe(300);

      localStorage.setItem('phlix.prefs', JSON.stringify({ screensaverDelaySeconds: 5 }));
      freshPinia();
      s = usePreferencesStore();
      expect(s.screensaverDelaySeconds).toBe(5);
    });

    it('are included in snapshot()', () => {
      const s = usePreferencesStore();
      s.screensaver = true;
      s.screensaverDelaySeconds = 60;
      expect(s.snapshot().screensaver).toBe(true);
      expect(s.snapshot().screensaverDelaySeconds).toBe(60);
    });

    it('reset() clears them back to defaults', () => {
      const s = usePreferencesStore();
      s.screensaver = true;
      s.screensaverDelaySeconds = 60;
      s.reset();
      expect(s.screensaver).toBe(false);
      expect(s.screensaverDelaySeconds).toBe(300);
    });
  });

  describe('viewMode (S67 — alternate section views)', () => {
    it('defaults to the poster grid', () => {
      expect(DEFAULT_PREFERENCES.viewMode).toBe('grid');
      expect(usePreferencesStore().viewMode).toBe('grid');
    });

    it('persists into the prefs blob', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      s.viewMode = 'list';
      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      const raw = JSON.parse(localStorage.getItem('phlix.prefs')!);
      expect(raw.viewMode).toBe('list');
    });

    it('hydrates from storage (survives a reload)', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ viewMode: 'table' }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.viewMode).toBe('table');
    });

    it('hydrates a pre-S67 blob (no viewMode key) to the default, not undefined', () => {
      // The persisted blob of an existing user predates the key entirely.
      localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'midnight', cardSize: 240 }));
      expect(readStoredPreferences().viewMode).toBe('grid');
      freshPinia();
      const s = usePreferencesStore();
      expect(s.viewMode).toBe('grid');
      expect(s.viewMode).not.toBeUndefined();
      expect(s.snapshot().viewMode).toBe('grid');
    });

    it('is included in snapshot()', () => {
      const s = usePreferencesStore();
      s.viewMode = 'backdrop';
      expect(s.snapshot().viewMode).toBe('backdrop');
    });

    it('reset() returns to the grid', () => {
      const s = usePreferencesStore();
      s.viewMode = 'backdrop';
      s.reset();
      expect(s.viewMode).toBe('grid');
    });
  });

  describe('subtitlePreferenceSet (U4 — explicit Off vs no-preference)', () => {
    it('defaults to false (no caption choice made yet)', () => {
      expect(DEFAULT_PREFERENCES.subtitlePreferenceSet).toBe(false);
      expect(usePreferencesStore().subtitlePreferenceSet).toBe(false);
    });

    it('is persisted into the prefs blob', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      s.subtitlePreferenceSet = true;
      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      const raw = JSON.parse(localStorage.getItem('phlix.prefs')!);
      expect(raw.subtitlePreferenceSet).toBe(true);
    });

    it('hydrates from storage (an explicit Off survives a reload)', () => {
      // defaultSubtitleLang null + the flag true == an explicit Off.
      localStorage.setItem(
        'phlix.prefs',
        JSON.stringify({ defaultSubtitleLang: null, subtitlePreferenceSet: true }),
      );
      freshPinia();
      const s = usePreferencesStore();
      expect(s.defaultSubtitleLang).toBeNull();
      expect(s.subtitlePreferenceSet).toBe(true);
    });

    it('reset() clears the flag back to false', () => {
      const s = usePreferencesStore();
      s.subtitlePreferenceSet = true;
      s.reset();
      expect(s.subtitlePreferenceSet).toBe(false);
    });
  });

  describe('filter presets', () => {
    it('saves a preset, persists it, and overwrites by name (id minted once)', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      const p = s.saveFilterPreset('Sci-Fi Nights', { genres: ['Sci-Fi'], ratings: ['R'] });
      // S-ui-shell-11 (phlix-ui-shell-021): ids are no longer name-derived — the
      // old ASCII fold collided distinct labels onto one id. Random, prefixed.
      expect(p.id).toMatch(/^preset-/);
      expect(s.filterPresets).toHaveLength(1);
      expect(s.filterPresets[0].query).toEqual({ genres: ['Sci-Fi'], ratings: ['R'] });

      // persisted into the prefs blob
      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      const stored = JSON.parse(localStorage.getItem('phlix.prefs') as string);
      expect(stored.filterPresets[0].name).toBe('Sci-Fi Nights');

      // re-saving the same name overwrites in place (no duplicate) and KEEPS the
      // row's original id — consumers key on it (FilterBar `:key`, remove call).
      const again = s.saveFilterPreset('Sci-Fi Nights', { genres: ['Sci-Fi'] });
      expect(again.id).toBe(p.id);
      expect(s.filterPresets).toHaveLength(1);
      expect(s.filterPresets[0].query).toEqual({ genres: ['Sci-Fi'] });
    });

    it('removes a preset by id', () => {
      const s = usePreferencesStore();
      const a = s.saveFilterPreset('A', { genres: ['Action'] });
      s.saveFilterPreset('B', { genres: ['Drama'] });
      expect(s.filterPresets).toHaveLength(2);
      s.removeFilterPreset(a.id);
      expect(s.filterPresets.map((p) => p.name)).toEqual(['B']);
    });

    it('reset() clears saved presets', () => {
      const s = usePreferencesStore();
      s.saveFilterPreset('Keep?', { genres: ['Action'] });
      s.reset();
      expect(s.filterPresets).toEqual([]);
    });

    it('hydrates presets from storage', () => {
      localStorage.setItem(
        'phlix.prefs',
        JSON.stringify({ filterPresets: [{ id: 'x', name: 'X', query: { genres: ['Sci-Fi'] } }] }),
      );
      const fresh = readStoredPreferences();
      expect(fresh.filterPresets).toHaveLength(1);
      freshPinia();
      const s = usePreferencesStore();
      expect(s.filterPresets[0].name).toBe('X');
    });
  });

  /**
   * S-ui-shell-11 (finding phlix-ui-shell-018) — hydration is a per-field TYPE
   * gate derived from the base shape, not an unguarded spread. Hostile or
   * future-shaped stored values fall back to that field's default; valid
   * siblings survive byte-stable; the store must BOOT regardless.
   */
  describe('corrupt stored blob is type-gated on read (phlix-ui-shell-018)', () => {
    it('hostile-typed fields fall back per field and the store boots without throwing', () => {
      localStorage.setItem(
        'phlix.prefs',
        JSON.stringify({
          defaultVolume: '11', // string where a number belongs — old code: NaN downstream
          cardSize: 'big',
          autoplay: 'yes',
          theme: 42,
          crossfadeFadeIn: null, // null on a non-nullable number default
          subtitleOffsetSeconds: null,
          accent: 7, // non-string AND non-null on a nullable-string field
        }),
      );
      const p = readStoredPreferences();
      expect(p.defaultVolume).toBe(DEFAULT_PREFERENCES.defaultVolume);
      expect(p.cardSize).toBe(DEFAULT_PREFERENCES.cardSize);
      expect(p.autoplay).toBe(DEFAULT_PREFERENCES.autoplay);
      expect(p.theme).toBe(DEFAULT_PREFERENCES.theme);
      expect(p.crossfadeFadeIn).toBe(DEFAULT_PREFERENCES.crossfadeFadeIn);
      expect(p.subtitleOffsetSeconds).toBe(DEFAULT_PREFERENCES.subtitleOffsetSeconds);
      expect(p.accent).toBe(DEFAULT_PREFERENCES.accent);
      freshPinia();
      expect(() => usePreferencesStore()).not.toThrow();
    });

    it('valid siblings survive next to dropped junk; unknown keys are not carried', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ theme: 'daylight', cardSize: 'big', bogus: 'x' }));
      const p = readStoredPreferences() as Preferences & Record<string, unknown>;
      expect(p.theme).toBe('daylight');
      expect(p.cardSize).toBe(DEFAULT_PREFERENCES.cardSize);
      expect('bogus' in p).toBe(false);
    });

    it('a non-array stored filterPresets hydrates as [] (never crashes the settings render)', () => {
      for (const junk of ['nope', 42, { 0: 'x' }, null, true]) {
        localStorage.setItem('phlix.prefs', JSON.stringify({ filterPresets: junk }));
        expect(readStoredPreferences().filterPresets).toEqual([]);
      }
      localStorage.setItem('phlix.prefs', JSON.stringify({ filterPresets: 42 }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.filterPresets).toEqual([]);
    });

    it('malformed preset entries drop per entry; an id-less survivor is minted one; junk query params drop', () => {
      localStorage.setItem(
        'phlix.prefs',
        JSON.stringify({
          filterPresets: [
            { id: 'keep-me', name: 'Keep', query: { genres: ['Sci-Fi'], ok: 'yes', page: 2, nested: { a: 1 }, mixed: ['a', 1] } },
            'garbage',
            null,
            { id: 'no-name' },
            { id: 'bad-name', name: 5 },
            { name: 'NoId' },
          ],
        }),
      );
      const p = readStoredPreferences();
      expect(p.filterPresets.map((x) => x.name)).toEqual(['Keep', 'NoId']);
      expect(p.filterPresets[0].id).toBe('keep-me');
      expect(p.filterPresets[0].query).toEqual({ genres: ['Sci-Fi'], ok: 'yes' });
      expect(p.filterPresets[1].id).toMatch(/^preset-/);
    });

    it('stored entries sharing one id collapse to their first occurrence on read', () => {
      localStorage.setItem(
        'phlix.prefs',
        JSON.stringify({
          filterPresets: [
            { id: 'dup', name: 'First', query: {} },
            { id: 'dup', name: 'Second', query: {} },
          ],
        }),
      );
      expect(readStoredPreferences().filterPresets.map((x) => x.name)).toEqual(['First']);
    });

    it('a stored partial captionStyle still keeps sibling defaults (S-ui-once-21 law, unchanged)', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: { size: 'xl' } }));
      expect(readStoredPreferences().captionStyle).toEqual({ ...DEFAULT_CAPTION_STYLE, size: 'xl' });
    });
  });

  /**
   * S-ui-shell-11 (finding phlix-ui-shell-021) — the name-derived id ASCII-folded
   * distinct non-ASCII labels onto ONE id, so saving one silently destroyed the
   * other. Ids are now random: the name is purely a label, exact trimmed-name
   * match is the only overwrite path, and fold/case-distinct labels coexist.
   */
  describe('preset ids are random, names are labels (phlix-ui-shell-021)', () => {
    it('two distinct non-ASCII labels that used to fold alike survive separately', () => {
      const s = usePreferencesStore();
      s.saveFilterPreset('Жарке', { genres: ['Action'] });
      s.saveFilterPreset('Æði', { genres: ['Drama'] });
      // RED AT THE PARENT: old presetId() folded BOTH to 'preset' —
      // length was 1 and the Drama query silently replaced the Action one.
      expect(s.filterPresets).toHaveLength(2);
      expect(s.filterPresets[0].id).not.toBe(s.filterPresets[1].id);
      expect(s.filterPresets.map((p) => p.name)).toEqual(['Жарке', 'Æði']);
    });

    it('case/fold-distinct labels are separate presets; exact re-save keeps the id across reload', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      const upper = s.saveFilterPreset('Mix', { genres: ['Action'] });
      s.saveFilterPreset('mix', { genres: ['Drama'] });
      expect(s.filterPresets).toHaveLength(2); // old fold: both id 'mix', length 1

      const resaved = s.saveFilterPreset('Mix', { genres: ['Comedy'] });
      expect(resaved.id).toBe(upper.id);
      expect(s.filterPresets).toHaveLength(2);

      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      freshPinia();
      const reloaded = usePreferencesStore();
      expect(reloaded.filterPresets.map((p) => p.name)).toEqual(['Mix', 'mix']);
      expect(reloaded.filterPresets[0].id).toBe(upper.id);
    });

    it('plain ASCII names no longer get the slug id — ids carry the random prefix', () => {
      const s = usePreferencesStore();
      const p = s.saveFilterPreset('sci fi nights!!', {});
      expect(p.id).toMatch(/^preset-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
      expect(p.id).not.toBe('sci-fi-nights');
    });
  });

  /**
   * S-ui-shell-11 (finding phlix-ui-shell-031) — the `(prefers-reduced-motion:
   * reduce)` change listener is now a named handler removed in onScopeDispose,
   * so a disposed store stops touching its dead refs (the same test-isolation
   * leak class the persist timer and pagehide listener were fixed for).
   */
  describe('reduced-motion listener is removed on scope dispose (phlix-ui-shell-031)', () => {
    it('one named change listener is added at init and removed when the scope disposes', () => {
      const added: Array<{ type: string; fn: unknown }> = [];
      const removed: Array<{ type: string; fn: unknown }> = [];
      window.matchMedia = vi.fn().mockImplementation((q: string) => ({
        matches: false,
        media: q,
        addEventListener: (type: string, fn: unknown) => added.push({ type, fn }),
        removeEventListener: (type: string, fn: unknown) => removed.push({ type, fn }),
      }));
      freshPinia();
      usePreferencesStore();
      expect(added.filter((l) => l.type === 'change')).toHaveLength(1);
      expect(removed.filter((l) => l.type === 'change')).toHaveLength(0);

      freshPinia(); // disposes the previous pinia → the store's effect scope
      const dropped = removed.filter((l) => l.type === 'change');
      expect(dropped).toHaveLength(1);
      expect(dropped[0].fn).toBe(added.filter((l) => l.type === 'change')[0].fn);
    });
  });

  describe('caption style (R3.5)', () => {
    it('defaults to DEFAULT_CAPTION_STYLE', () => {
      const s = usePreferencesStore();
      expect(s.captionStyle).toEqual(DEFAULT_CAPTION_STYLE);
    });

    it('persists caption-style changes to localStorage', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();
      s.captionStyle = { ...s.captionStyle, size: 'xl', textColor: '#ffd400' };
      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTimersAsync();
      const raw = JSON.parse(localStorage.getItem('phlix.prefs') as string);
      expect(raw.captionStyle.size).toBe('xl');
      expect(raw.captionStyle.textColor).toBe('#ffd400');
    });

    it('merges a stored PARTIAL caption style over the defaults (no dropped keys)', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: { size: 'lg' } }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.captionStyle.size).toBe('lg'); // stored wins
      expect(s.captionStyle.textColor).toBe(DEFAULT_CAPTION_STYLE.textColor); // default kept
      expect(s.captionStyle.background).toBe(DEFAULT_CAPTION_STYLE.background);
      expect(s.captionStyle.edge).toBe(DEFAULT_CAPTION_STYLE.edge);
    });

    it('reset() restores the default caption style', () => {
      const s = usePreferencesStore();
      s.captionStyle = { ...s.captionStyle, size: 'sm', edge: 'outline' };
      s.reset();
      expect(s.captionStyle).toEqual(DEFAULT_CAPTION_STYLE);
    });

    it('never mutates the shared DEFAULT_CAPTION_STYLE through the store', () => {
      const s = usePreferencesStore();
      s.captionStyle.size = 'xl'; // direct mutation of the ref object
      expect(DEFAULT_CAPTION_STYLE.size).toBe('md'); // shared default untouched
    });

    // S-ui-once-21 (finding phlix-ui-once-031): hydration used to spread the
    // parsed blob verbatim, so a hostile/persisted captionStyle field reached
    // CSS ('--cap-color' in captions.ts) unvalidated. The cure normalizes the
    // four caption fields ON READ — per-field fallback to the default arm
    // (never whole-object discard, never a boot crash), reusing the token
    // family's grammar validator for the color — and extends the SAME refusal
    // to the emit boundary so both gates agree for every caller.
    describe('hostile stored captionStyle is normalized on read (S-ui-once-21)', () => {
      const HOSTILE_DECL = 'red; --evil: x';
      const HOSTILE_URL = 'url(https://evil.example.com/x.png)';
      const HOSTILE_UNBALANCED = 'rgb(255, 255, 255';

      it('neutralizes a declaration-injection textColor and keeps valid sibling fields', () => {
        localStorage.setItem('phlix.prefs', JSON.stringify({
          theme: 'midnight',
          captionStyle: { size: 'lg', textColor: HOSTILE_DECL, background: 'solid', edge: 'outline' },
        }));
        const p = readStoredPreferences();
        expect(p.captionStyle.textColor).toBe(DEFAULT_CAPTION_STYLE.textColor); // hostile → default
        expect(p.captionStyle.size).toBe('lg'); // valid siblings byte-stable
        expect(p.captionStyle.background).toBe('solid');
        expect(p.captionStyle.edge).toBe('outline');
        expect(p.theme).toBe('midnight'); // non-caption fields untouched
      });

      it('refuses url() and unbalanced-paren spellings on textColor', () => {
        for (const evil of [HOSTILE_URL, HOSTILE_UNBALANCED]) {
          localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: { textColor: evil } }));
          expect(readStoredPreferences().captionStyle.textColor).toBe(DEFAULT_CAPTION_STYLE.textColor);
        }
      });

      it('falls back per-field for hostile enum values on size/background/edge', () => {
        localStorage.setItem('phlix.prefs', JSON.stringify({
          captionStyle: { size: 'gigantic', background: 'rgba(0,0,0); x', edge: '3px solid blue' },
        }));
        const { captionStyle } = readStoredPreferences();
        expect(captionStyle.size).toBe(DEFAULT_CAPTION_STYLE.size);
        expect(captionStyle.background).toBe(DEFAULT_CAPTION_STYLE.background);
        expect(captionStyle.edge).toBe(DEFAULT_CAPTION_STYLE.edge);
      });

      it('hydrates the full default (without crashing) for non-object captionStyle shapes', () => {
        for (const junk of ['boom', 42, true, ['x'], null]) {
          localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: junk }));
          expect(readStoredPreferences().captionStyle).toEqual(DEFAULT_CAPTION_STYLE);
        }
      });

      it('keeps a fully valid stored style byte-stable (no sanitizer regressions)', () => {
        const stored = { size: 'xl', textColor: '#ffd400', background: 'solid', edge: 'outline' };
        localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: stored }));
        expect(readStoredPreferences().captionStyle).toEqual(stored);
      });

      it('accepts the token-grammar color values the family already blesses', () => {
        for (const ok of ['transparent', 'currentcolor', 'rgb(255, 212, 0)']) {
          localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: { textColor: ok } }));
          expect(readStoredPreferences().captionStyle.textColor).toBe(ok);
        }
      });

      it('sanitizes through store hydration too (the store ref never carries the payload)', () => {
        localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: { size: 'lg', textColor: HOSTILE_DECL } }));
        freshPinia();
        const s = usePreferencesStore();
        expect(s.captionStyle.textColor).toBe(DEFAULT_CAPTION_STYLE.textColor);
        expect(s.captionStyle.size).toBe('lg');
      });

      it('self-heals the persisted blob on the next write after a hostile hydration', async () => {
        vi.useFakeTimers();
        localStorage.setItem('phlix.prefs', JSON.stringify({ captionStyle: { textColor: HOSTILE_URL } }));
        freshPinia();
        const s = usePreferencesStore();
        s.density = 'compact';
        await vi.advanceTimersByTimeAsync(0);
        await vi.runAllTimersAsync();
        const raw = JSON.parse(localStorage.getItem('phlix.prefs') as string);
        expect(raw.captionStyle.textColor).toBe(DEFAULT_CAPTION_STYLE.textColor);
      });

      it('captionStyleVars (emit boundary) refuses a hostile color from ANY caller; valid colors pass', () => {
        expect(captionStyleVars({ ...DEFAULT_CAPTION_STYLE, textColor: HOSTILE_DECL })['--cap-color'])
          .toBe(DEFAULT_CAPTION_STYLE.textColor);
        expect(captionStyleVars({ ...DEFAULT_CAPTION_STYLE, textColor: HOSTILE_URL })['--cap-color'])
          .toBe(DEFAULT_CAPTION_STYLE.textColor);
        expect(captionStyleVars({ ...DEFAULT_CAPTION_STYLE, textColor: '#66e0ff' })['--cap-color'])
          .toBe('#66e0ff');
      });
    });
  });

  describe('debounced persistence', () => {
    // This test COUNTS writes, and spaces its changes across ticks, because the
    // obvious way to write it does neither and passes on a store with no debounce
    // at all (S118). Two facts make the naive version vacuous:
    //
    //  1. `watch(snapshot, debouncedPersist, { deep: true })`
    //     (usePreferencesStore.ts:294) does NOT pass `flush: 'sync'`, so it uses
    //     Vue's default 'pre' flush — a microtask. Ten assignments made in one
    //     synchronous loop therefore produce ZERO watcher calls before the next
    //     `await`, so reading localStorage straight after the loop returns null
    //     whether or not persistence is debounced.
    //  2. Vue then COALESCES those ten same-tick mutations into ONE watcher call,
    //     so `debouncedPersist` runs once and the `clearTimeout` on
    //     usePreferencesStore.ts:287 — the line that does the actual coalescing —
    //     is never exercised.
    //
    // Verified by mutation: with the loop unspaced and the assertions reading
    // localStorage, this test still PASSED after (a) deleting the debounce and
    // persisting synchronously, and (b) deleting the `clearTimeout`. As written
    // below, both of those mutants fail it.
    it('debounces rapid changes — N rapid ticks results in a single localStorage write', async () => {
      vi.useFakeTimers();

      const s = usePreferencesStore();
      const setItem = vi.spyOn(Storage.prototype, 'setItem');

      try {
        // Ten changes spread across the drag rather than within one tick, so the
        // store's watcher actually fires for each. 10 ms apart keeps all ten
        // inside the single 250 ms debounce window.
        for (let i = 0; i < 10; i++) {
          s.cardSize = 100 + i;
          await vi.advanceTimersByTimeAsync(10);
        }

        // Still inside the window: the debounce must be holding every one of them.
        expect(setItem).not.toHaveBeenCalled();
        expect(localStorage.getItem('phlix.prefs')).toBeNull();

        // Advance past 250 ms — the ten changes coalesce into exactly ONE write.
        await vi.advanceTimersByTimeAsync(300);
        await vi.runAllTimersAsync();

        expect(setItem).toHaveBeenCalledTimes(1);
        const stored = JSON.parse(localStorage.getItem('phlix.prefs')!);
        // ...and it carries the LAST value, not an intermediate one.
        expect(stored.cardSize).toBe(109);
      } finally {
        setItem.mockRestore();
      }
    });

    it('each debounce window persists its own change independently', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();

      // First change + debounce fires
      s.cardSize = 150;
      await vi.advanceTimersByTimeAsync(300);
      await vi.runAllTimersAsync();
      expect(JSON.parse(localStorage.getItem('phlix.prefs')!).cardSize).toBe(150);

      // Second, separate debounce window
      s.cardSize = 200;
      await vi.advanceTimersByTimeAsync(300);
      await vi.runAllTimersAsync();
      expect(JSON.parse(localStorage.getItem('phlix.prefs')!).cardSize).toBe(200);
    });
  });

  describe('pagehide flush', () => {
    it('flushes pending debounced writes immediately on pagehide', async () => {
      vi.useFakeTimers();
      const s = usePreferencesStore();

      // Make a change — debounce timer is pending (not yet fired)
      s.cardSize = 400;

      // Simulate pagehide — must flush synchronously without waiting 250 ms
      const event = new Event('pagehide');
      Object.defineProperty(event, 'persisted', { value: false });
      window.dispatchEvent(event);

      // Value written immediately despite pending debounce
      const stored = JSON.parse(localStorage.getItem('phlix.prefs')!);
      expect(stored.cardSize).toBe(400);
    });
  });

  /**
   * Regression guard for the cross-test flake this suite used to have (program
   * follow-up 8). The store's two long-lived pieces — the 250 ms debounce timer and
   * the `pagehide` listener — must both die with the store, or a pinia that is
   * merely REPLACED (what `setActivePinia(createPinia())` does) leaves them running
   * and a stale snapshot lands in `localStorage` in the middle of a later test.
   *
   * Deliberately driven by fake timers, so it asserts the mechanism rather than
   * racing it: `advanceTimersByTimeAsync` past the debounce window is exactly the
   * real-timer late flush, made deterministic. It fails if either half of the fix
   * is removed — the store's `onScopeDispose`, or `freshPinia()`'s `disposePinia`.
   */
  describe('disposal (test isolation)', () => {
    it('a replaced pinia’s store neither late-flushes nor answers pagehide', async () => {
      vi.useFakeTimers();
      const stale = usePreferencesStore();
      stale.cardSize = 321; // arms the 250 ms debounce
      await vi.advanceTimersByTimeAsync(0); // let the deep watcher run
      expect(localStorage.getItem('phlix.prefs')).toBeNull(); // still only pending

      freshPinia(); // exactly what beforeEach does between tests
      localStorage.clear();

      // The stale debounce window passes with nobody left to service it.
      await vi.advanceTimersByTimeAsync(1000);
      expect(
        localStorage.getItem('phlix.prefs'),
        'a disposed store late-flushed a stale snapshot into a later test',
      ).toBeNull();

      // ...and its pagehide listener was removed, so one dispatched event no
      // longer makes every store this file ever created write its own snapshot.
      window.dispatchEvent(new Event('pagehide'));
      expect(
        localStorage.getItem('phlix.prefs'),
        'a disposed store still answers pagehide',
      ).toBeNull();
    });
  });

  describe('audio-quality reader wiring (S-ui-once-15)', () => {
    it('defaults to the "high" tier floor before any user change', () => {
      const s = usePreferencesStore();
      expect(s.preferredAudioQuality).toBe('high');
      expect(s.audioQualityMinAutoBitrate()).toBe(1_400_000);
    });

    it('moves the ABR floor when the stored tier changes', () => {
      const s = usePreferencesStore();
      s.preferredAudioQuality = 'low';
      expect(s.audioQualityMinAutoBitrate()).toBe(0);
      s.preferredAudioQuality = 'lossless';
      expect(s.audioQualityMinAutoBitrate()).toBe(5_000_000);
    });

    it('hydrates the floor from a stored blob', () => {
      localStorage.setItem('phlix.prefs', JSON.stringify({ preferredAudioQuality: 'medium' }));
      freshPinia();
      const s = usePreferencesStore();
      expect(s.audioQualityMinAutoBitrate()).toBe(800_000);
    });

    it('reset() restores the default tier floor', () => {
      const s = usePreferencesStore();
      s.preferredAudioQuality = 'lossless';
      s.reset();
      expect(s.audioQualityMinAutoBitrate()).toBe(1_400_000);
    });
  });
});
