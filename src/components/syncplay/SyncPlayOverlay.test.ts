/**
 * phlix-ui-player-050 — SyncPlayOverlay honesty, localization, and motion.
 *
 * Created by S-ui-player-11 (the file did not exist at the anchor; disclosed).
 * The store is mocked at the module seam — the Overlay reads exactly the six
 * fields below — so every render decision is driven by hand, fake-timers
 * untouched, per the house discipline in the sibling component suites.
 *
 * Red-first status per test: T-unknown, T-moreMembers-ES and T-reduced-motion
 * are red against the pre-fix source (dishonest 'Synced' default, hardcoded
 * English '+n more', unguarded spin). T-synced/T-re-syncing/T-moreMembers-EN/
 * T-exactly-5 pin EXISTING behavior (construct-green, disclosed) — they are
 * the compose-not-regress stack for this file's targets.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import SyncPlayOverlay from './SyncPlayOverlay.vue';

// ── store seam ────────────────────────────────────────────────────────────────

interface OverlayStoreFake {
    isInRoom: boolean;
    currentRoom: { id: string; name: string } | null;
    onlineMembers: Array<{ id: string; name: string }>;
    syncStatus: string;
    reconnectExhausted: boolean;
    leaveRoom: ReturnType<typeof vi.fn>;
    retryRealtimeConnection: ReturnType<typeof vi.fn>;
}

let storeFake: OverlayStoreFake;

vi.mock('../../stores/useSyncPlayStore', () => ({
    useSyncPlayStore: () => storeFake,
}));

function makeMembers(n: number): Array<{ id: string; name: string }> {
    return Array.from({ length: n }, (_, i) => ({ id: `u${i + 1}`, name: `Viewer ${i + 1}` }));
}

function fakeStore(over: Partial<OverlayStoreFake> = {}): void {
    storeFake = {
        isInRoom: true,
        currentRoom: { id: 'r1', name: 'Movie Night' },
        onlineMembers: makeMembers(3),
        syncStatus: 'synced',
        reconnectExhausted: false,
        leaveRoom: vi.fn(),
        retryRealtimeConnection: vi.fn(),
        ...over,
    };
}

function mountOverlay(provide: Record<string, unknown> = {}) {
    return mount(SyncPlayOverlay, {
        props: { apiBase: 'https://media.test' },
        global: { provide },
    });
}

// ── honest status display (phlix-ui-player-050) ───────────────────────────────

describe('phlix-ui-player-050 — the overlay only claims what the store affirms', () => {
    it('an UNRECOGNIZED status never renders “Synced” — unknown fails conservative', () => {
        // RED-FIRST: pre-fix the switch fell through to t('syncplay.synced').
        fakeStore({ syncStatus: 're-resolving' as OverlayStoreFake['syncStatus'] });
        const wrapper = mountOverlay();
        expect(wrapper.find('.syncplay-overlay__status-label').text()).toBe('Out of sync');
    });

    it('the affirmative states keep their labels (compose-not-regress)', () => {
        fakeStore({ syncStatus: 'synced' });
        expect(mountOverlay().find('.syncplay-overlay__status-label').text()).toBe('Synced');
        fakeStore({ syncStatus: 're-syncing' });
        expect(mountOverlay().find('.syncplay-overlay__status-label').text()).toBe('Re-syncing…');
        fakeStore({ syncStatus: 'outOfSync' });
        expect(mountOverlay().find('.syncplay-overlay__status-label').text()).toBe('Out of sync');
    });
});

// ── localized `+n more` chip (phlix-ui-player-050) ────────────────────────────

describe('phlix-ui-player-050 — the member-list overflow speaks the locale', () => {
    it('seven members render the English chip through the catalog', () => {
        // Construct-green, disclosed: the EN string is unchanged by the cure —
        // the LOCALIZATION is convicted by the Spanish arm below.
        fakeStore({ onlineMembers: makeMembers(7) });
        const more = mountOverlay().find('.syncplay-overlay__member--more');
        expect(more.exists()).toBe(true);
        expect(more.text()).toBe('+2 more');
    });

    it('a consumer message override re-voices the chip (RED-FIRST vs the hardcoded template)', async () => {
        fakeStore({ onlineMembers: makeMembers(7) });
        const wrapper = mountOverlay({
            phlixConfig: {
                locale: 'es',
                messages: { syncplay: { moreMembers: '+{count} más' } },
            },
        });
        expect(wrapper.find('.syncplay-overlay__member--more').text()).toBe('+2 más');
    });

    it('exactly five members render no overflow chip at all', () => {
        // Construct-green guard: the v-if law predates the cure.
        fakeStore({ onlineMembers: makeMembers(5) });
        expect(mountOverlay().find('.syncplay-overlay__member--more').exists()).toBe(false);
    });
});

// ── prefers-reduced-motion on the spin seats (phlix-ui-player-050) ────────────

describe('phlix-ui-player-050 — the spin honors prefers-reduced-motion', () => {
    // jsdom does not evaluate media queries; the house precedent for CSS-promise
    // pins is the static-file scan (cf. src/tokens/reduced-motion.test.ts).
    const reduceBlocks = (source: string): string[] => {
        const bodies: string[] = [];
        const pattern = /@media \(prefers-reduced-motion: reduce\) \{/g;
        let match: RegExpExecArray | null;
        while ((match = pattern.exec(source)) !== null) {
            let depth = 1;
            let i = match.index + match[0].length;
            const start = i;
            while (i < source.length && depth > 0) {
                if (source[i] === '{') depth += 1;
                else if (source[i] === '}') depth -= 1;
                i += 1;
            }
            bodies.push(source.slice(start, i - 1));
        }
        return bodies;
    };

    const read = (file: string): string => readFileSync(new URL(file, import.meta.url), 'utf8');
    const overlayCss = read('./SyncPlayOverlay.vue');
    const controlsCss = read('./SyncPlayControls.vue');

    it('SyncPlayOverlay guards its re-syncing spin', () => {
        // RED-FIRST: pre-fix the file carried no reduce block at all.
        const blocks = reduceBlocks(overlayCss);
        expect(
            blocks.some((b) => b.includes('.syncplay-overlay__status-icon') && /animation:\s*none/.test(b)),
            'the status spin must stop under reduced motion',
        ).toBe(true);
    });

    it('SyncPlayControls guards BOTH its spin seats (wait icon + re-syncing chip)', () => {
        // RED-FIRST for the same reason.
        const blocks = reduceBlocks(controlsCss);
        const covered = blocks.some(
            (b) =>
                b.includes('.syncplay-controls__wait-icon') &&
                b.includes('.syncplay-controls__status-icon') &&
                /animation:\s*none/.test(b),
        );
        expect(covered, 'both transport spins must stop under reduced motion').toBe(true);
    });
});
