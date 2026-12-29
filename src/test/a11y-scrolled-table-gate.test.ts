/**
 * phlix-ui__once::S-once-038 (ui-once-059) — the a11y scrolled-table surface is
 * CI-reachable, and its dated exclusion has teeth.
 *
 * The `e2e/a11y.spec.ts` surface this step adds runs axe against the real
 * `LibraryPage` in table mode, SCROLLED — the one state in which the S70
 * reviewed-and-accepted ARIA wart (`.claude/rules/media-grid-view-modes.md`)
 * is on screen. Two of this step's three acceptance bullets are about wiring
 * that the Playwright suite CANNOT pin about itself:
 *
 *   1. the surface must still mount the table view scrolled, not quietly revert
 *      to first paint (a first-paint table never trips the wart, so the suite
 *      would read green while the accepted failure is simply unobserved);
 *   2. the exclusion must stay ONE dated rule on ONE surface, and its expiry
 *      must be in the future — an expired waiver is the refactor trigger going
 *      unpaid, and a waiver whose date is decorative is indistinguishable from
 *      the `continue-on-error` masking the a11y job's promotion law forbids.
 *
 * Both live in `e2e/`, which `vite.config.ts` EXCLUDES from the vitest run, and
 * the a11y job only executes in its own Playwright leg. So this file parses the
 * spec and the rule doc as DATA and runs in the BLOCKING `test` job — the same
 * anti-neutering shape as `theater-geometry-gate.test.ts`. The decisive part is
 * the expiry assertion: when 2027-06-30 passes, the blocking vitest leg goes red
 * on EVERY push, naming the refactor, whether or not anyone ever runs axe again.
 *
 * ⚠ Text-not-YAML doctrine (see build-pins.test.ts): the pinned literals are
 * the exact tokens a future edit must consciously touch. Comment-stripped code
 * is matched for the mechanism pins, because prose about a rule must not
 * satisfy a detector for that rule.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../..');
const specPath = resolve(root, 'e2e/a11y.spec.ts');
const docPath = resolve(root, '.claude/rules/media-grid-view-modes.md');
const workflowPath = resolve(root, '.github/workflows/ui-ci.yml');
const harnessPath = resolve(root, 'src/dev/visual/library-lazy.ts');

/** The surface name shared by the spec, this gate and the rule doc. */
const SURFACE = 'library-table-scrolled';

/** Source with block and line comments removed, so prose cannot satisfy a match. */
function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const spec = readFileSync(specPath, 'utf8');
const specCode = stripComments(spec);
const doc = readFileSync(docPath, 'utf8');
/**
 * The rule doc is wrapped prose, so a pinned sentence can break across lines at
 * any column. Match content assertions against whitespace-collapsed text: a
 * line wrap is a formatting accident, not a change to the trigger wording, and
 * a pin that shatters on one is a pin the next `prettier`-style rewrap deletes.
 */
const docFlat = doc.replace(/\s+/g, ' ');

describe(`S-once-038 — the ${SURFACE} a11y surface exists and is scrolled`, () => {
  it('keeps the surface in the spec, mounted on the real table view', () => {
    // The harness it points at must exist and is the one that renders the REAL
    // LibraryPage offline (`?view=` picks the #card renderer) — a surface aimed
    // at a deleted path would skip the state entirely.
    expect(existsSync(harnessPath), 'src/dev/visual/library-lazy.ts must exist').toBe(true);
    expect(specCode).toContain(`name: '${SURFACE}'`);
    expect(specCode).toContain('/src/dev/visual/library-lazy.html?view=table');
  });

  it('scrolls the surface and PROVES the scrolled state before axe runs', () => {
    // `ready` on a row keeps `tableSemantics` (the live `role="table"`) true;
    // `scrolledReady` on the back-to-top control is the wart element itself —
    // it only exists past 1.5 viewports, so the state is asserted, not assumed.
    expect(specCode).toContain(`ready: '.media-table-row'`);
    expect(specCode).toContain('scrollTo: 8000');
    expect(specCode).toContain(`scrolledReady: '.media-grid-top'`);
    // And the scroll is actually executed, not just declared in the table.
    expect(specCode).toContain('window.scrollTo(0, y)');
    expect(specCode).toContain('surface.scrolledReady');
  });
});

describe('S-once-038 — the ARIA-wart exclusion is one dated rule on one surface', () => {
  it('excludes exactly the accepted rule, scoped to the scrolled table', () => {
    // The wart the rule doc accepted is `aria-required-children` (a non-row
    // child under `role="table"`); anything else excluded is masking.
    expect(specCode).toContain("rule: 'aria-required-children'");
    expect(specCode).toContain(`surfaces: ['${SURFACE}']`);
    // The exclusions are applied per surface and consumed by the analyze path —
    // a registry nobody reads would be theatre.
    expect(specCode).toContain('ex.surfaces.includes(surfaceName)');
    expect(specCode).toContain('activeExclusions(surface.name)');
    expect(specCode).toContain('axe.disableRules(rule)');
  });

  it('carries exactly ONE exclusion, so the wart count cannot grow silently', () => {
    // Each acceptance of a new axe rule must be its own argued change; this pin
    // forces that argument to reach this file too.
    const entries = specCode.match(/^\s{2}\{$/gm) ?? [];
    const ruleIds = specCode.match(/rule: '(aria-[a-z-]+)'/g) ?? [];
    expect(ruleIds).toEqual(["rule: 'aria-required-children'"]);
    expect(entries.length).toBeGreaterThanOrEqual(1);
  });

  it('names an expiry that is still in the FUTURE — the trigger has a deadline', () => {
    // The load-bearing assertion: an expired dated exclusion must not keep being
    // honoured. The spec throws at run time on an expired entry; this pins the
    // same fact in the BLOCKING vitest leg, so the deadline bites even on a host
    // (or a CI leg) that never launches axe.
    const m = /expiry: '(\d{4}-\d{2}-\d{2})'/.exec(specCode);
    expect(m, 'the exclusion must carry an ISO expiry date').not.toBeNull();
    const expiryMs = Date.parse(`${m![1]}T23:59:59Z`);
    expect(Number.isNaN(expiryMs), `unparseable expiry "${m![1]}"`).toBe(false);
    expect(
      expiryMs > Date.now(),
      `the a11y dated exclusion EXPIRED on ${m![1]} — land the MediaGrid ` +
        'role="table" refactor and DELETE the exclusion; extending the date is a ' +
        'fresh owner ruling, not a drive-by',
    ).toBe(true);
  });

  it('fails the run when the expiry passes, instead of honouring a stale waiver', () => {
    // Non-vacuity of the mechanism above: `activeExclusions` must COMPARE the
    // date and THROW. A waiver check that only logs is a waiver that never ends.
    expect(specCode).toContain('Date.now() > expiryMs');
    expect(specCode).toMatch(/throw new Error\(\s*`a11y DATED exclusion/);
  });
});

describe('S-once-038 — the rule doc refactor trigger is CI-reachable', () => {
  it('keeps the trigger sentence in the rule doc', () => {
    // The doc is the human-facing half; the gate reads it as data so deleting or
    // rewording the trigger reddens CI instead of silently orphaning the wart.
    expect(docFlat).toContain('expect this to be the failure and treat it as the trigger for that refactor');
    expect(docFlat).toContain('REVIEWED AND ACCEPTED ARIA wart');
  });

  it('cross-references the same surface, rule and expiry on both sides', () => {
    // Doc↔spec drift is the failure mode: a doc that says "waived until X" while
    // the spec says Y is a lie in one of the two. Pin the shared literals.
    expect(docFlat).toContain(SURFACE);
    expect(docFlat).toContain('aria-required-children');
    const specExpiry = /expiry: '(\d{4}-\d{2}-\d{2})'/.exec(specCode)![1];
    expect(docFlat, 'the rule doc must name the same expiry the spec enforces').toContain(specExpiry);
  });

  it('is executed by the blocking vitest leg and the a11y Playwright leg', () => {
    // This gate runs under `npm run test:run`, which the `test` job executes on
    // every push/PR; the surface itself runs in the `a11y` job. Both wirings are
    // asserted so neither can be dropped without reddening the other half.
    const workflow = readFileSync(workflowPath, 'utf8');
    expect(workflow).toContain('npm run test:run');
    expect(workflow).toContain('npm run test:a11y');
    // And the gate must not park itself: a `.skip` here is a SUCCESS report.
    const code = stripComments(readFileSync(resolve(__dirname, 'a11y-scrolled-table-gate.test.ts'), 'utf8'));
    expect(code).not.toMatch(/\b(?:it|test|describe)\s*\.\s*(?:skip|todo|skipIf|runIf)\b/);
    expect((code.match(/\bit\s*\(/g) ?? []).length).toBeGreaterThanOrEqual(6);
  });
});
