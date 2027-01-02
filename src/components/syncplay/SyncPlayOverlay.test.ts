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
    /** S-player-046 (phlix-ui-player-060): the malformed-frame mirror. */
    syncPlayParseErrors: number;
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
        syncPlayParseErrors: 0,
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

// ── S-player-046 (phlix-ui-player-060): the parse counter has a consumer ──────
//
// `getSyncPlayParseErrorCount()` was exported by phlix-ui-player-040 and read by
// nothing in `src/` — the counting was honest, the visibility was zero. These
// pins own the RENDER half of the cure (the mirror half lives in
// `useSyncPlayStore.actions.test.ts`); the store seam above is what makes the
// row's three decisions assertable without a socket.

describe('S-player-046 — malformed frames reach the overlay diagnostics', () => {
    it('a healthy link renders no parse row at all', () => {
        // Construct-green on purpose: the v-if law is the finding's other half.
        // A row that showed at 0 would be background noise on the badge, and
        // this arm is what makes the non-zero arms below mean something —
        // without it the row could render unconditionally and still "pass".
        fakeStore({ syncPlayParseErrors: 0 });
        expect(mountOverlay().find('.syncplay-overlay__parse').exists()).toBe(false);
    });

    it('one malformed frame renders the singular through the catalog', () => {
        fakeStore({ syncPlayParseErrors: 1 });
        const row = mountOverlay().find('.syncplay-overlay__parse');
        expect(row.exists()).toBe(true);
        expect(row.attributes('role'), 'a condition to read, not a decision to make').toBe('status');
        expect(row.text()).toBe('Ignored 1 malformed group frame');
    });

    it('several malformed frames pluralize', () => {
        fakeStore({ syncPlayParseErrors: 7 });
        expect(mountOverlay().find('.syncplay-overlay__parse').text()).toBe(
            'Ignored 7 malformed group frames',
        );
    });

    it('a consumer message override re-voices the row (it is catalog-bound, not inline)', () => {
        fakeStore({ syncPlayParseErrors: 3 });
        const wrapper = mountOverlay({
            phlixConfig: {
                locale: 'es',
                messages: {
                    syncplay: {
                        malformedFrames:
                            '{count} frame de grupo incorrecto ignorado | {count} frames de grupo incorrectos ignorados',
                    },
                },
            },
        });
        expect(wrapper.find('.syncplay-overlay__parse').text()).toBe(
            '3 frames de grupo incorrectos ignorados',
        );
    });

    it('the parse row is independent of the terminal reconnect banner', () => {
        // Both can be true at once: junk frames on a live socket. The warning
        // row must not be swallowed by (or merged into) the dead-link voice —
        // they carry different colors and a different ask (none vs a decision).
        fakeStore({ syncPlayParseErrors: 2, reconnectExhausted: true });
        const wrapper = mountOverlay();
        expect(wrapper.find('.syncplay-overlay__parse').exists()).toBe(true);
        expect(wrapper.find('.syncplay-overlay__reconnect').exists()).toBe(true);
    });
});
