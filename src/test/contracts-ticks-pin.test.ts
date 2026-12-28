/**
 * ui-once-035 — TICKS_PER_SECOND equality pin against the contracts SSOT.
 *
 * `@phlix/contracts` `dist/ticks.d.ts` is the estate's normative unit table:
 * every wire `*_ticks` field is 100-nanosecond ticks, so one second is
 * 10,000,000 ticks. phlix-ui keeps two LOCAL copies of that constant instead
 * of importing the contracts value at every site:
 *
 *   1. `src/stores/usePlayerStore.ts` — exported, imported by
 *      `src/composables/useResumeSync.ts` and `src/composables/useResumeReporter.ts`;
 *   2. `src/api/cast.ts` — module-private copy for the DLNA/AirPlay position hop.
 *
 * These pins make the duplication safe: the store export, the cast.ts literal,
 * the contracts runtime value and the contracts ticks.d.ts declaration must
 * all agree, and mutating EITHER side reddens here — a silent local retype or
 * a contracts unit-table change can no longer drift the resume/cast math away
 * from the wire unit unnoticed. The two composable import sites are pinned to
 * keep reading the store export (no fresh local copies creeping in).
 *
 * If contracts ever DELIBERATELY changes the unit, this pin is updated in the
 * same conscious change that re-derives every consumer — never as a drive-by.
 *
 * ⚠ Text-not-YAML doctrine (same rationale as build-pins.test.ts): the parsed
 * literals are the exact tokens a future edit must consciously touch.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TICKS_PER_SECOND as CONTRACTS_TICKS_PER_SECOND } from '@phlix/contracts';
import { TICKS_PER_SECOND as STORE_TICKS_PER_SECOND } from '../stores/usePlayerStore';

const REPO_ROOT = path.resolve(fileURLToPath(import.meta.url), '..', '..', '..');
const CONTRACTS_DTS = path.join(REPO_ROOT, 'node_modules/@phlix/contracts/dist/ticks.d.ts');

/** Lane token — single code home for the ui-once-035 tick-equality pin. */
const ONCE035_TICK_PIN_TOKEN = 'ONCE035TICKSPINQ7T2';

/** The estate normative value: 100-ns ticks per second (ticks.d.ts header). */
const NORMATIVE_TICKS_PER_SECOND = 10_000_000;

/** Extract the `const TICKS_PER_SECOND = <literal>;` number from a source file. */
function localTickLiteral(relPath: string): number {
    const src = readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    const match = src.match(/^const TICKS_PER_SECOND = ([0-9_]+);$/m);
    if (!match?.[1]) {
        throw new Error(`ui-once-035: no 'const TICKS_PER_SECOND = <literal>;' line in ${relPath}`);
    }
    return Number(match[1].replace(/_/g, ''));
}

describe(`TICKS_PER_SECOND equality pin [${ONCE035_TICK_PIN_TOKEN}]`, () => {
    it('pins the store export to the contracts runtime value', () => {
        expect(STORE_TICKS_PER_SECOND).toBe(CONTRACTS_TICKS_PER_SECOND);
    });

    it('pins the module-private cast.ts copy to the contracts runtime value', () => {
        expect(localTickLiteral('src/api/cast.ts')).toBe(CONTRACTS_TICKS_PER_SECOND);
    });

    it('keeps the contracts ticks.d.ts declaration equal to its runtime export', () => {
        const dts = readFileSync(CONTRACTS_DTS, 'utf8');
        const match = dts.match(/^export declare const TICKS_PER_SECOND = ([0-9_]+);$/m);
        if (!match?.[1]) {
            throw new Error('ui-once-035: no TICKS_PER_SECOND declaration in @phlix/contracts ticks.d.ts');
        }
        expect(Number(match[1].replace(/_/g, ''))).toBe(CONTRACTS_TICKS_PER_SECOND);
    });

    it('holds the normative 100-ns tick value on every side', () => {
        expect(CONTRACTS_TICKS_PER_SECOND).toBe(NORMATIVE_TICKS_PER_SECOND);
        expect(STORE_TICKS_PER_SECOND).toBe(NORMATIVE_TICKS_PER_SECOND);
        expect(localTickLiteral('src/api/cast.ts')).toBe(NORMATIVE_TICKS_PER_SECOND);
    });

    it('keeps both resume composables reading the pinned store export', () => {
        for (const rel of ['src/composables/useResumeSync.ts', 'src/composables/useResumeReporter.ts']) {
            const src = readFileSync(path.join(REPO_ROOT, rel), 'utf8');
            expect(src).toMatch(
                /import \{[^}]*\bTICKS_PER_SECOND\b[^}]*\} from '\.\.\/stores\/usePlayerStore'/,
            );
            expect(src).not.toMatch(/const TICKS_PER_SECOND =/);
        }
    });
});
