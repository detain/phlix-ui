/**
 * Source file.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { nextTick } from 'vue';
import type { InjectionKey } from 'vue';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { useCommandStore, fuzzyScore, matchCommand, type Command } from './useCommandStore';
import { useAuthStore } from './useAuthStore';

function cmd(id: string, over: Partial<Command> = {}): Command {
  return { id, title: id, run: vi.fn(), ...over };
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

describe('fuzzyScore', () => {
  it('returns 0 for an empty query (neutral match)', () => {
    expect(fuzzyScore('', 'anything')).toBe(0);
  });

  it('returns -1 when not a subsequence', () => {
    expect(fuzzyScore('xyz', 'browse')).toBe(-1);
    expect(fuzzyScore('zb', 'browse')).toBe(-1); // order matters
  });

  it('returns -1 when the query is longer than the text', () => {
    expect(fuzzyScore('browser', 'brow')).toBe(-1);
  });

  it('is case-insensitive', () => {
    expect(fuzzyScore('BR', 'browse')).toBeGreaterThan(0);
    expect(fuzzyScore('br', 'BROWSE')).toBeGreaterThan(0);
  });

  it('scores a consecutive run higher than a scattered subsequence', () => {
    const consecutive = fuzzyScore('set', 'settings');
    const scattered = fuzzyScore('set', 'sweetener'); // s..e..t spread out
    expect(consecutive).toBeGreaterThan(scattered);
  });

  it('rewards a whole-prefix match', () => {
    const prefix = fuzzyScore('the', 'theme: nocturne');
    const mid = fuzzyScore('the', 'soothe');
    expect(prefix).toBeGreaterThan(mid);
  });

  it('rewards a word-boundary start', () => {
    const boundary = fuzzyScore('n', 'theme: nocturne'); // after a space
    const inner = fuzzyScore('h', 'theme'); // mid-word
    expect(boundary).toBeGreaterThan(inner);
  });
});

describe('matchCommand', () => {
  it('matches against the title', () => {
    expect(matchCommand('brow', cmd('x', { title: 'Go to Browse' }))).toBeGreaterThanOrEqual(0);
  });

  it('matches against keywords when the title does not', () => {
    const c = cmd('x', { title: 'Go to Browse', keywords: ['library'] });
    expect(matchCommand('libr', c)).toBeGreaterThanOrEqual(0);
  });

  it('matches against the group', () => {
    const c = cmd('x', { title: 'Nocturne', group: 'Theme' });
    expect(matchCommand('them', c)).toBeGreaterThanOrEqual(0);
  });

  it('returns -1 when nothing matches', () => {
    expect(matchCommand('zzz', cmd('x', { title: 'Browse', keywords: ['library'] }))).toBe(-1);
  });

  it('ranks a title match above an equal keyword-only match', () => {
    const titleHit = cmd('a', { title: 'reset' });
    const keywordHit = cmd('b', { title: 'something', keywords: ['reset'] });
    expect(matchCommand('reset', titleHit)).toBeGreaterThan(matchCommand('reset', keywordHit));
  });

  it('returns 0 for an empty/whitespace query', () => {
    expect(matchCommand('   ', cmd('x', { title: 'Anything' }))).toBe(0);
  });
});

describe('useCommandStore — registry', () => {
  it('registers and exposes commands via all', () => {
    const s = useCommandStore();
    s.register([cmd('a'), cmd('b')]);
    expect(s.all.map((c) => c.id)).toEqual(['a', 'b']);
  });

  it('dedupes by id (later registration wins)', () => {
    const s = useCommandStore();
    s.register(cmd('a', { title: 'First' }));
    s.register(cmd('a', { title: 'Second' }));
    expect(s.all).toHaveLength(1);
    expect(s.all[0].title).toBe('Second');
  });

  it('register returns a disposer that removes exactly its ids', () => {
    const s = useCommandStore();
    s.register(cmd('keep'));
    const dispose = s.register([cmd('x'), cmd('y')]);
    expect(s.all).toHaveLength(3);
    dispose();
    expect(s.all.map((c) => c.id)).toEqual(['keep']);
  });

  it('unregister accepts a single id or an array', () => {
    const s = useCommandStore();
    s.register([cmd('a'), cmd('b'), cmd('c')]);
    s.unregister('b');
    expect(s.all.map((c) => c.id)).toEqual(['a', 'c']);
    s.unregister(['a', 'c']);
    expect(s.all).toHaveLength(0);
  });
});

describe('useCommandStore — results', () => {
  it('with no query lists registered commands sorted by priority then title', () => {
    const s = useCommandStore();
    s.register([
      cmd('z', { title: 'Zeta', priority: 0 }),
      cmd('a', { title: 'Alpha', priority: 1 }),
      cmd('m', { title: 'Mu', priority: 0 }),
    ]);
    expect(s.results.map((c) => c.id)).toEqual(['m', 'z', 'a']); // pri 0 (Mu,Zeta) then pri 1 (Alpha)
  });

  it('with a query returns only fuzzy matches, best score first', () => {
    const s = useCommandStore();
    s.register([
      cmd('browse', { title: 'Go to Browse' }),
      cmd('settings', { title: 'Go to Settings' }),
      cmd('nocturne', { title: 'Theme: Nocturne' }),
    ]);
    s.setQuery('set');
    const ids = s.results.map((c) => c.id);
    expect(ids).toContain('settings');
    expect(ids).not.toContain('browse');
    expect(ids[0]).toBe('settings');
  });

  it('surfaces recents first when the query is empty', () => {
    const s = useCommandStore();
    s.register([cmd('a', { title: 'Alpha' }), cmd('b', { title: 'Bravo' }), cmd('c', { title: 'Charlie' })]);
    s.pushRecent('c');
    expect(s.results[0].id).toBe('c');
  });

  it('ignores recents while a query is active', () => {
    const s = useCommandStore();
    s.register([cmd('alpha', { title: 'Alpha' }), cmd('bravo', { title: 'Bravo' })]);
    s.pushRecent('bravo');
    s.setQuery('alp');
    expect(s.results.map((c) => c.id)).toEqual(['alpha']);
  });
});

describe('useCommandStore — recents', () => {
  it('pushRecent prepends and de-duplicates', () => {
    const s = useCommandStore();
    s.pushRecent('a');
    s.pushRecent('b');
    s.pushRecent('a');
    expect(s.recentIds).toEqual(['a', 'b']);
  });

  it('caps recents at 8', () => {
    const s = useCommandStore();
    for (let i = 0; i < 12; i++) s.pushRecent(`c${i}`);
    expect(s.recentIds).toHaveLength(8);
    expect(s.recentIds[0]).toBe('c11');
  });

  it('persists recents to localStorage', async () => {
    const s = useCommandStore();
    s.pushRecent('a');
    await Promise.resolve();
    expect(JSON.parse(localStorage.getItem('phlix.cmd.recents')!)).toEqual(['a']);
  });

  it('reads persisted recents on init', () => {
    localStorage.setItem('phlix.cmd.recents', JSON.stringify(['x', 'y']));
    setActivePinia(createPinia());
    const s = useCommandStore();
    expect(s.recentIds).toEqual(['x', 'y']);
  });

  it('survives corrupt persisted recents', () => {
    localStorage.setItem('phlix.cmd.recents', '{not json');
    setActivePinia(createPinia());
    const s = useCommandStore();
    expect(s.recentIds).toEqual([]);
  });

  it('clearRecents empties the list', () => {
    const s = useCommandStore();
    s.pushRecent('a');
    s.clearRecents();
    expect(s.recentIds).toEqual([]);
  });
});

describe('useCommandStore — palette state + runId', () => {
  it('open/close/toggle drive the open flag and reset the query', () => {
    const s = useCommandStore();
    s.setQuery('stale');
    s.openPalette();
    expect(s.open).toBe(true);
    expect(s.query).toBe('');
    s.closePalette();
    expect(s.open).toBe(false);
    s.togglePalette();
    expect(s.open).toBe(true);
    s.togglePalette();
    expect(s.open).toBe(false);
  });

  it('runId runs the command, records it recent, and closes the palette', async () => {
    const s = useCommandStore();
    const run = vi.fn();
    s.register(cmd('go', { run }));
    s.openPalette();
    await s.runId('go');
    expect(run).toHaveBeenCalledOnce();
    expect(s.recentIds[0]).toBe('go');
    expect(s.open).toBe(false);
  });

  it('runId is a no-op for an unknown id', async () => {
    const s = useCommandStore();
    await s.runId('nope');
    expect(s.recentIds).toEqual([]);
  });

  it('awaits an async command run', async () => {
    const s = useCommandStore();
    let resolved = false;
    s.register(cmd('async', { run: () => Promise.resolve().then(() => { resolved = true; }) }));
    await s.runId('async');
    expect(resolved).toBe(true);
  });
});

describe('phlix-ui-design-003 — typed injection key', () => {
  it('exports PHLIX_COMMANDS_INJECTION_KEY as a symbol-typed InjectionKey<Command[]>', async () => {
    const mod = await import('./useCommandStore');
    expect(mod.PHLIX_COMMANDS_INJECTION_KEY).toBeDefined();
    expect(typeof mod.PHLIX_COMMANDS_INJECTION_KEY).toBe('symbol');
    // The declared type is what makes a mistyped key fail vue-tsc; this is the
    // runtime companion of the M1 typecheck-red mutation in the lane brief.
    const asKey: InjectionKey<Command[]> | undefined = mod.PHLIX_COMMANDS_INJECTION_KEY;
    expect(asKey).toBe(mod.PHLIX_COMMANDS_INJECTION_KEY);
  });
});

describe('phlix-ui-design-003 — command failures are caught, recorded, and never escape', () => {
  it('catches a rejected command promise: runId resolves, lastError records it, close/recent preserved', async () => {
    const s = useCommandStore();
    s.register(cmd('boom', {
      title: 'Frobnicate the widget',
      run: () => Promise.reject(new Error('frobnicate exploded')),
    }));
    s.openPalette();
    await expect(s.runId('boom')).resolves.toBeUndefined();
    expect(s.lastError).not.toBeNull();
    expect(s.lastError?.id).toBe('boom');
    expect(s.lastError?.title).toBe('Frobnicate the widget');
    expect(s.lastError?.message).toContain('frobnicate exploded');
    // Behavior preservation: the failure must not undo the close/recent legs.
    expect(s.open).toBe(false);
    expect(s.recentIds[0]).toBe('boom');
  });

  it('catches a synchronous throw from a command the same way', async () => {
    const s = useCommandStore();
    s.register(cmd('sync-boom', {
      title: 'Explode synchronously',
      run: () => {
        throw new Error('sync exploded');
      },
    }));
    await expect(s.runId('sync-boom')).resolves.toBeUndefined();
    expect(s.lastError?.id).toBe('sync-boom');
    expect(s.lastError?.message).toContain('sync exploded');
  });

  it('a successful run after a failure clears lastError', async () => {
    const s = useCommandStore();
    s.register(cmd('boom2', { run: () => Promise.reject(new Error('nope')) }));
    await s.runId('boom2');
    expect(s.lastError).not.toBeNull();
    s.register(cmd('fine', { run: vi.fn() }));
    await s.runId('fine');
    expect(s.lastError).toBeNull();
  });

  it('unknown-id no-op leaves lastError untouched', async () => {
    const s = useCommandStore();
    s.register(cmd('boom3', { run: () => Promise.reject(new Error('first')) }));
    await s.runId('boom3');
    const before = s.lastError;
    expect(before).not.toBeNull();
    await s.runId('missing');
    expect(s.lastError).toBe(before);
  });
});

/**
 * phlix-ui-design-008 — the lazy-palette recents leak.
 *
 * phlix-ui-design-038 moved the logout prune INTO `CommandPalette.vue` setup,
 * which is exactly the shape that leaks: the palette lazy-mounts on first ⌘K
 * (PhlixApp.vue keeps it behind `defineAsyncComponent`), so user A who logs out
 * WITHOUT ever opening the palette never ran the prune, and A's persisted
 * `phlix.cmd.recents` surfaced in user B's palette after B logged in. The cure
 * is the store-level epoch watcher (the useUserItemDataStore S-ui-shell-08
 * idiom): `useCommandStore` subscribes to `useAuthStore.accountEpoch` itself,
 * so the prune fires on every account death/adoption regardless of mounts —
 * the hotkey composable instantiates the store at shell boot, so the watcher
 * is structurally always alive while the app runs.
 *
 * ARCHITECTURAL LAW, pinned by construction: THIS FILE NEVER IMPORTS
 * CommandPalette.vue. Every replay below runs the leak sequence with the
 * palette's setup never called — an outcome-only pin placed behind a mounted
 * palette could pass by the palette happening to mount first; these cannot.
 * The genuine store actions only (`setTokens`/`logout`/`phlix:auth-expired`),
 * mirroring the design-038 pins' no-internal-helper rule. The window.location
 * neutralizer mirrors CommandPalette.test.ts (logout owns the hard navigation).
 *
 * Disclosed reading: 'logout prune' is WIPE-ON-LOGOUT — a logout loses the
 * recents of the user who logged out too (their own, not just the next
 * user's). That is design-038's current behavior (it clears on every logout
 * and never restores on re-login), and the epoch cure preserves it.
 */
describe('phlix-ui-design-008 — store-level epoch prune, palette never mounted', () => {
  function neutralizeNavigation(): ReturnType<typeof vi.spyOn> {
    const locationObj = { href: '' };
    return vi.spyOn(window, 'location', 'get').mockReturnValue(locationObj as Location);
  }

  it('RED-AT-BASE replay: A-logout-no-palette / B-login / B-open → B sees empty recents', async () => {
    const locationSpy = neutralizeNavigation();
    try {
      const auth = useAuthStore();
      const s = useCommandStore();
      // A's session: log in, run a command — recents land in memory AND persist.
      auth.setTokens('AT-user-A', 'RT-user-A');
      s.register(cmd('a.private'));
      await s.runId('a.private');
      await nextTick();
      expect(JSON.parse(localStorage.getItem('phlix.cmd.recents')!)).toContain('a.private');
      // A logs out. The palette has NEVER mounted in this sequence — under the
      // design-038 shape this is precisely the session whose prune never ran.
      await auth.logout();
      expect(s.recentIds, 'logout must prune the store even with no palette mounted').toEqual([]);
      const after = localStorage.getItem('phlix.cmd.recents');
      expect(after === null || JSON.parse(after).length === 0).toBe(true);
      // B logs in and opens the palette: nothing of A's survives into B's view.
      // (The command REGISTRY is not per-user — only the recents profile is.)
      auth.setTokens('AT-user-B', 'RT-user-B');
      s.openPalette();
      expect(s.recentIds).toEqual([]);
      expect(s.isRecent('a.private')).toBe(false);
    } finally {
      locationSpy.mockRestore();
    }
  });

  it('RED-AT-BASE: the auth-expired teardown prunes at store level with no palette mounted', () => {
    const auth = useAuthStore();
    const s = useCommandStore();
    auth.setTokens('AT-user-A', 'RT-user-A');
    s.pushRecent('a.private');
    window.dispatchEvent(new Event('phlix:auth-expired'));
    expect(s.recentIds).toEqual([]);
  });

  it('RED-AT-BASE: a same-account logout-in-then-back-in wipes own recents (disclosed wipe-on-logout, no restore)', async () => {
    const locationSpy = neutralizeNavigation();
    try {
      const auth = useAuthStore();
      const s = useCommandStore();
      auth.setTokens('AT-user-A', 'RT-user-A');
      s.pushRecent('a.mine');
      await nextTick();
      expect(JSON.parse(localStorage.getItem('phlix.cmd.recents')!)).toContain('a.mine');
      await auth.logout();
      expect(s.recentIds).toEqual([]);
      // Re-adopting the SAME account does not resurrect the wiped profile:
      // the re-login epoch bump lands on an already-empty list, and nothing
      // re-reads the emptied persistence.
      auth.setTokens('AT-user-A', 'RT-user-A');
      expect(s.recentIds).toEqual([]);
    } finally {
      locationSpy.mockRestore();
    }
  });

  it('recents still persist and restore normally while the account stays alive (no over-prune)', async () => {
    const auth = useAuthStore();
    auth.setTokens('AT-live', 'RT-live');
    // Store re-creation (the palette's lazy first instantiation rides this
    // same read path) must SEE the live account's recents: no epoch moved.
    const s = useCommandStore();
    s.pushRecent('keep.me');
    await nextTick();
    setActivePinia(createPinia());
    const s2 = useCommandStore();
    expect(s2.recentIds).toContain('keep.me');
  });

  // Structural companion: the behavioral replays above prove the prune fires
  // without a palette; these greps pin WHERE it lives, so a future refactor
  // cannot move it back into the component and keep a green suite by the
  // palette happening to mount in the suite's other files.
  describe('architecture: the prune lives in the store, not palette setup', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const storeSrc = readFileSync(join(here, 'useCommandStore.ts'), 'utf8');
    const paletteSrc = readFileSync(join(here, '..', 'components', 'CommandPalette.vue'), 'utf8');

    it('useCommandStore.ts subscribes to auth.accountEpoch (RED-AT-BASE)', () => {
      expect(storeSrc, 'the store must import the auth epoch it watches').toMatch(/accountEpoch/);
      expect(storeSrc).toMatch(/watch\(\s*\(\)\s*=>\s*auth\.accountEpoch/);
    });

    it('CommandPalette.vue setup carries NO recents-prune leg (RED-AT-BASE)', () => {
      expect(paletteSrc).not.toMatch(/clearRecents/);
      expect(paletteSrc).not.toMatch(/pruneRecentsWhenLoggedOut/);
      expect(paletteSrc, 'no auth.isLoggedIn prune watch in the component').not.toMatch(/isLoggedIn\s*,/);
    });
  });
});
