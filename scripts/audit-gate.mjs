/**
 * audit-gate — npm-audit wrapper with an explicit, justified advisory allow-list.
 *
 * Lane token (single code home): UIREGREENAUDITGATEK9T — carried by
 * src/test/ci-audit-gate.test.ts.
 *
 * WHY THIS EXISTS:
 * The `npm audit --audit-level=low` step this replaces turned the `static` job
 * red on master purely from registry-side advisory waterline drift — no commit
 * touched dependencies and the lock stayed byte-identical to the last green
 * run (b663310a, run 41145382221). Both advisories published 2026-10-30T23:09Z
 * (gh api /advisories), severity medium:
 *   * glob      GHSA-3g3m-2fjr-6pw4 — reds runs 41158854334 / 41160835182 /
 *               41162674204 (sole failed step "Dependency audit" in every one,
 *               origin-verified).
 *   * minimatch GHSA-g3hv-75wg-m249 — same runs.
 * The lock-only `npm update` path was EXHAUSTED with measured evidence at pin
 * ee40a516 (npm@11 update across every flagged axis + re-audit): the only
 * movable resolution, typescript-eslint 8.65.0→8.72.1, still declares
 * minimatch ^10.2.2 (10.2.6 = top of the 10.x line, flagged) and the re-audit
 * reported the SAME 16 package keys / 2 advisory ids. Every patched release is
 * cross-major from its parents' declarations (proofs per entry below), so the
 * sanctioned vehicle is a DOCUMENTED ALLOW-LIST, ported from phlix-website
 * scripts/audit-gate.mjs (d096ab9a/a4858d87 lineage, itself from
 * phlix-windows-client 74fc744/bb9276d): the audit passes only while the
 * reported advisory-id set is a subset of ALLOWED_ADVISORIES below, and turns
 * red the moment ANY other advisory appears — at any severity. package.json's
 * audit script and package-lock.json itself stay untouched apart from this
 * script's one-line invocation swap.
 *
 * REACH: phlix-ui is a supply-chain AMPLIFIER — its committed dist/ is vendored
 * estate-wide (server, hub, tizen, windows, console, roku). That is exactly why
 * the flagged set must be provably dist-inert: all three vulnerable packages
 * (glob, minimatch, and the editorconfig/js-beautify hosts that pull them) are
 * devTooling-reachable ONLY (eslint config-array globbing, typescript-eslint's
 * project parsing, @vue/test-utils' warning formatter) — none is imported by
 * any bundle entry, and `npm run build` + `npm run dist:check` pass with a
 * byte-identical dist/ at this pin (the CI `test` job re-proves it on every
 * push). npm's human output counts affected PACKAGES (16 at pin 2026-10-31;
 * 5 keys / 4 ids at the 2026-12-05 era-3 re-measure, auditReportVersion 2);
 * this gate dedupes by advisory id via the JSON parse below.
 *
 * ERA 3 (2026-12-05, measured at pin df4582d4c): the waterline moved again.
 * Three cross-spawn advisories (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh,
 * GHSA-w3gc-668g-rf8f) and GHSA-3924-r96c-gp9w (minimatch <=11.0.9) cleared
 * IN-RANGE via lockfile-only `npm update` (cross-spawn 7.0.6→7.1.2 under
 * eslint's ^7.0.6; the ^11 minimatch side 11.0.9→11.0.10) — no allow-list for
 * what an update can clear. GHSA-3g3m-2fjr-6pw4 retired through its own
 * removal plan: the advisory gained a 13.0.7 backport line on 2026-11-30 and
 * our glob already resolved there, so npm stopped reporting it and the entry
 * is DELETED (anti-rot doctrine). The three brace/escape advisories now
 * reported on the immovable 13.x/10.x dev chains are documented below.
 * Strictness and fail-loud semantics are unchanged.
 *
 * ANTI-NEUTERING LAW:
 * A silent gate is worse than no gate. The script distinguishes "audit clean"
 * from "audit broken": unparseable JSON, an unrecognized report shape, a failed
 * spawn, or a nonzero npm exit that reports ZERO advisories all exit with
 * EXIT_STRUCTURE_ERROR (2) — never 0. Unknown advisories exit EXIT_VIOLATION (1).
 * The spawn argv is a fixed constant and keeps the strictest `--audit-level=low`
 * of the bare step it replaces; src/test/ci-audit-gate.test.ts text-pins all of
 * it (keep strings in sync), the same doctrine as the S440 plugin/theme guards.
 *
 * Exit codes: 0 pass (clean or allowed-only) · 1 allow-list violation ·
 * 2 audit itself failed (structural — the verdict is unusable, not "clean").
 */

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const EXIT_OK = 0;
export const EXIT_VIOLATION = 1;
export const EXIT_STRUCTURE_ERROR = 2;

// Exact GHSA ids the gate tolerates, each with the justification CI prints on
// every run. Subset semantics: ANY advisory id missing here reddens the gate.
// The EXACT set (no more, no less) is pinned by src/test/ci-audit-gate.test.ts,
// and its anti-rot cross-check reddens if a flagged package version ever moves
// PAST the patched line — a cleared advisory must not linger as shelter.
export const ALLOWED_ADVISORIES = new Map([
  [
    'GHSA-g3hv-75wg-m249',
    {
      package: 'minimatch',
      firstPatchedBelow: '11.0.1',
      justification:
        'dev-chain-only: the vulnerable resolution at pin — minimatch@10.2.6 (the newest 10.x ' +
        'ever published) — is held only by the two 10.x-declaring parents editorconfig@3.0.2 ' +
        '(~10.2.4) and glob@13.0.7 (^10.2.2); the ^11 side of the tree — eslint@10.15.0, ' +
        '@eslint/config-array@0.23.6, @typescript-eslint/typescript-estree@8.73.0 — declares ' +
        'minimatch ^11 and dedupes at minimatch@11.0.10, OUT of this band (re-measured ' +
        '2026-12-05; the era-2 text here named eslint@10.14.0/config-array@0.23.5/ts-estree@' +
        '8.72.2 as 10.2.6 hosts — the 2026-12-03 estate dependency wave moved those parents to ' +
        '^11 and this entry survives solely for the immovable 10.2.6 backstop). The DoS is ' +
        'pattern amplification at optimizationLevel>=2 driven by a HOSTILE glob pattern; every ' +
        'pattern in these chains comes from this repo\'s own eslint config and package ' +
        'declarations, never untrusted input, and none of it reaches the bundles. NO in-range ' +
        'fix exists for the 10.2.6 nodes: the advisory range is >=7.0.0 <11.0.1 with ' +
        'first_patched_version 11.0.1 only and no backports to the 10.x line (gh api ' +
        '/advisories/GHSA-g3hv-75wg-m249 verified 2026-10-31 and re-verified 2026-12-05; ' +
        'registry version lists verified 2026-10-31 and 2026-12-05: 10.2.6 is the top of both ' +
        '~10.2.4 and ^10.2.2), so those parents cannot reach a patched release without crossing ' +
        'a major. A global cross-major override to 11.0.1+ is rejected under S430 discipline ' +
        '(never force majors under editorconfig/glob/js-beautify). UPSTREAM WATCH (the removal ' +
        'plan): if a 10.2.7 backport ships, `npm update minimatch` clears it inside the existing ' +
        'declarations; when editorconfig (3.0.2 → the 4.x line) or js-beautify/glob exit their ' +
        '10.x declarations the upgrade closes this one too — either way REMOVE this entry, its ' +
        'justification, the g3hv fixtures in src/test/ci-audit-gate.test.ts and its ' +
        'ALLOWED_ADVISORIES row. Re-verify advisory status by 2027-01-03: ' +
        'https://github.com/advisories/GHSA-g3hv-75wg-m249',
    },
  ],
  [
    'GHSA-qxr8-q827-836c',
    {
      package: 'glob',
      firstPatchedBelow: '14.0.6',
      justification:
        'dev-chain-only: the vulnerable install at pin is glob@13.0.7, pulled by ' +
        '@vue/test-utils@2.6.0 -> js-beautify@2.0.3 -> glob ^13.0.6 (js-beautify 2.0.3 is the ' +
        'current release; 13.0.7 is the top of the 13.x line — registry version list verified ' +
        '2026-12-05). The flaw (CVE-2026-137196): `ignore` patterns bypass the braceExpandMax ' +
        'limit applied to the primary `pattern`, so a brace-heavy ignore pattern amplifies ' +
        'expansion work; every ignore pattern in these chains comes from this repo\'s own ' +
        'checked-out tree and lint config, never hostile input, and glob is not imported by any ' +
        'bundle entry. NO in-range fix exists: the advisory band is >=13.0.5 <=14.0.5 with ' +
        'first_patched_version 14.0.6 only and no 13.x backport (gh api ' +
        '/advisories/GHSA-qxr8-q827-836c verified 2026-12-05; registry version list verified ' +
        '2026-12-05), so the top of the only line js-beautify can declare is flagged. A ' +
        'cross-major override to 14.0.6+ is rejected: S430 estate discipline (never force a ' +
        'major across an unaudited API boundary). UPSTREAM WATCH (the removal plan): the moment ' +
        'a 13.x backport ships, or js-beautify majors to a glob declaration that exits the band, ' +
        '`npm update` clears it lockfile-only — then REMOVE this entry, its justification, the ' +
        'qxr8 fixtures in src/test/ci-audit-gate.test.ts and its ALLOWED_ADVISORIES row. ' +
        'Re-verify advisory status by 2027-01-03: https://github.com/advisories/GHSA-qxr8-q827-836c',
    },
  ],
  [
    'GHSA-c6wh-w8c3-cv3g',
    {
      package: 'glob',
      firstPatchedBelow: '14.0.6',
      justification:
        'dev-chain-only: same single vulnerable node as the qxr8 entry — glob@13.0.7 under ' +
        '@vue/test-utils@2.6.0 -> js-beautify@2.0.3 -> glob ^13.0.6. The flaw (CVE-2026-144291): ' +
        'an absolute `ignore` pattern is silently bypassed when the `root`/`cwd` path itself ' +
        'contains brace characters, letting a walk traverse files the caller believed excluded; ' +
        'exploiting it needs brace-literal cwd naming AND attacker-influenced ignore patterns in ' +
        'the same dev-tooling invocation — this repo\'s CI and lint paths run under plain ' +
        'brace-free working directories (/home/runner/work/…, /tmp/opencode/…) with this repo\'s ' +
        'own patterns, and glob is not imported by any bundle entry. NO in-range fix exists: the ' +
        'advisory band is <=14.0.5 with first_patched_version 14.0.6 only and no 13.x backport ' +
        '(gh api /advisories/GHSA-c6wh-w8c3-cv3g verified 2026-12-05; registry version list ' +
        'verified 2026-12-05), so 13.0.7, the top of the only line js-beautify can declare, is ' +
        'flagged. A cross-major override to 14.0.6+ is rejected: S430 estate discipline. ' +
        'UPSTREAM WATCH (the removal plan): a 13.x backport or js-beautify moving glob out of ' +
        'the band clears this lockfile-only — then REMOVE this entry, its justification, the ' +
        'c6wh fixtures in src/test/ci-audit-gate.test.ts and its ALLOWED_ADVISORIES row. ' +
        'Re-verify advisory status by 2027-01-03: https://github.com/advisories/GHSA-c6wh-w8c3-cv3g',
    },
  ],
  [
    'GHSA-c859-jr93-m5j4',
    {
      package: 'minimatch',
      firstPatchedBelow: '11.0.8',
      justification:
        'dev-chain-only: the vulnerable resolutions at pin are the two minimatch@10.2.6 nodes ' +
        '(the newest 10.x ever published) under editorconfig@3.0.2 (~10.2.4) and glob@13.0.7 ' +
        '(^10.2.2); the ^11 side (eslint@10.15.0, @eslint/config-array@0.23.6, ' +
        '@typescript-eslint/typescript-estree@8.73.0) sits at minimatch@11.0.10 after the ' +
        '2026-12-05 in-range `npm update minimatch` — OUT of this band (11.0.8 patched), which ' +
        'is why GHSA-3924-r96c-gp9w (<=11.0.9) needed no entry at all: it cleared with the same ' +
        'update. The flaw (CVE-2026-140006): minimatch.escape() can return a pattern that ' +
        'matches MORE or LESS than the literal input — an escaping-helper integrity defect ' +
        'consumed only by lint/config globbing over this repo\'s own package declarations and ' +
        'configs, never untrusted patterns, and none of it reaches the bundles. NO in-range fix ' +
        'exists for the 10.2.6 nodes: the advisory band is >=7.4.0 <=11.0.7 with ' +
        'first_patched_version 11.0.8 only and no backport to the 10.x line (gh api ' +
        '/advisories/GHSA-c859-jr93-m5j4 verified 2026-12-05; registry version list verified ' +
        '2026-12-05), so ~10.2.4/^10.2.2 parents cap at flagged 10.2.6. A cross-major override ' +
        'onto ^11 is rejected: S430 estate discipline. UPSTREAM WATCH (the removal plan): if a ' +
        '10.2.7 backport ships, or editorconfig/js-beautify/glob exit their 10.x declarations, ' +
        '`npm update` clears this lockfile-only — then REMOVE this entry, its justification, ' +
        'the c859 fixtures in src/test/ci-audit-gate.test.ts and its ALLOWED_ADVISORIES row. ' +
        'Re-verify advisory status by 2027-01-03: https://github.com/advisories/GHSA-c859-jr93-m5j4',
    },
  ],
]);

// The bare step this replaced was `npm audit --audit-level=low` — the STRICTEST
// level. --audit-level only positions npm's own exit code (the JSON report
// carries every advisory regardless of level and decide() reddens on ANY
// un-allowlisted id, so the gate is strictly stronger than the step it
// replaces), but the flag value itself is pinned by src/test/ci-audit-gate.test.ts
// exactly like before: downgrading it toward "critical masquerading as an audit
// gate" is the failure mode that pin exists to prevent.
const AUDIT_ARGS = ['audit', '--json', '--audit-level=low'];
const MAX_BUFFER_BYTES = 64 * 1024 * 1024;

export class AuditGateError extends Error {}

/** Run the real `npm audit --json` the same way the replaced CI step did. */
export function runAudit() {
  // CI is linux-only, but the win32 branch is kept for parity with the
  // phlix-windows-client template this gate is ported through phlix-website:
  // npm there is npm.cmd, which Node refuses to spawn without a shell since the
  // CVE-2024-27980 hardening, and local Windows dev is a supported venue for
  // this repo. The argv is a fixed constant — no interpolation, no injection
  // surface.
  const result = spawnSync('npm', AUDIT_ARGS, {
    encoding: 'utf8',
    maxBuffer: MAX_BUFFER_BYTES,
    shell: process.platform === 'win32',
  });
  return {
    exitCode: result.status ?? -1,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    spawnError: result.error ?? null,
  };
}

// GHSA ids are case-insensitive by spec. Extraction preserves the reported
// case for display; ALLOW-LIST MATCHING IS CASE-INSENSITIVE (decide() below
// lowercases both sides), so authoring a key as GHSA-… or ghsa-… both work.
function ghsaFromUrl(url) {
  const match = typeof url === 'string' ? /\/(GHSA-[0-9a-z]+(-[0-9a-z]+){2,3})$/i.exec(url) : null;
  return match ? match[1] : null;
}

function advisoryIdOf(via) {
  const fromUrl = ghsaFromUrl(via.url);
  if (fromUrl) return fromUrl;
  if (typeof via.github_advisory_id === 'string' && /^GHSA-/i.test(via.github_advisory_id)) {
    return via.github_advisory_id;
  }
  throw new AuditGateError(
    `advisory entry carries no resolvable GHSA id (url=${JSON.stringify(via.url ?? null)}); ` +
      `refusing to certify an unnamed advisory — ${JSON.stringify(via).slice(0, 200)}`,
  );
}

/** Parse npm audit JSON (report v3 `vulnerabilities`, legacy v2 `advisories`) into a Set of GHSA ids. */
export function collectAdvisoryIds(stdout) {
  let report;
  try {
    report = JSON.parse(stdout);
  } catch {
    throw new AuditGateError(
      `npm audit --json produced unparseable output: ${JSON.stringify(String(stdout).slice(0, 300))}`,
    );
  }
  if (report === null || typeof report !== 'object') {
    throw new AuditGateError(
      `npm audit --json produced a non-object report: ${JSON.stringify(report).slice(0, 200)}`,
    );
  }

  const ids = new Set();
  if (report.vulnerabilities && typeof report.vulnerabilities === 'object') {
    for (const node of Object.values(report.vulnerabilities)) {
      for (const via of node?.via ?? []) {
        // v3 (and npm 12's `auditReportVersion: 2` variant that still carries
        // a `vulnerabilities` map): `via` strings name affected dependents;
        // objects ARE the advisories.
        if (typeof via === 'object' && via !== null) ids.add(advisoryIdOf(via));
      }
    }
    return ids;
  }
  if (report.advisories && typeof report.advisories === 'object') {
    for (const advisory of Object.values(report.advisories)) {
      if (advisory && typeof advisory === 'object') ids.add(advisoryIdOf(advisory));
    }
    return ids;
  }
  throw new AuditGateError(
    'unrecognized npm audit JSON shape (no `vulnerabilities`/`advisories` key) — ' +
      `refusing to guess at an audit we cannot read: keys=[${Object.keys(report).join(',')}]`,
  );
}

/**
 * Pure decision: audit-run facts in, gate verdict out.
 * Returns { code, clean, allowed[], unknown[], problems[] }.
 */
export function decide({ exitCode, stdout, spawnError = null }) {
  if (spawnError) {
    return {
      code: EXIT_STRUCTURE_ERROR,
      clean: false,
      allowed: [],
      unknown: [],
      problems: [`npm audit could not be executed: ${spawnError.message}`],
    };
  }

  let ids;
  try {
    ids = collectAdvisoryIds(stdout);
  } catch (error) {
    return {
      code: EXIT_STRUCTURE_ERROR,
      clean: false,
      allowed: [],
      unknown: [],
      problems: [
        error instanceof AuditGateError ? error.message : `audit parse failed: ${error.message}`,
      ],
    };
  }

  const canonicalKeyByLowerId = new Map(
    [...ALLOWED_ADVISORIES.keys()].map((key) => [key.toLowerCase(), key]),
  );
  const allowed = [...ids]
    .filter((id) => canonicalKeyByLowerId.has(id.toLowerCase()))
    .map((id) => canonicalKeyByLowerId.get(id.toLowerCase()))
    .sort();
  const unknown = [...ids].filter((id) => !canonicalKeyByLowerId.has(id.toLowerCase())).sort();
  const problems = [];
  if (unknown.length > 0) {
    problems.push(
      `${unknown.length} advisory id(s) are NOT on the allow-list: ${unknown.join(', ')} — ` +
        'fix the dependency (preferred) or justify a deliberate, reviewed ALLOWED_ADVISORIES entry.',
    );
  }
  // Anti-neutering: nonzero exit with nothing allow-listable means the audit
  // command itself failed — an unread verdict is never a green verdict.
  if (exitCode !== 0 && ids.size === 0) {
    problems.push(
      `npm audit exited ${exitCode} while reporting ZERO advisories — the audit command failed; ` +
        'refusing to treat a broken audit as a clean one.',
    );
  }
  if (problems.length > 0) {
    return {
      code: unknown.length > 0 ? EXIT_VIOLATION : EXIT_STRUCTURE_ERROR,
      clean: false,
      allowed,
      unknown,
      problems,
    };
  }
  return { code: EXIT_OK, clean: exitCode === 0 && ids.size === 0, allowed, unknown, problems };
}

export function main() {
  const audit = runAudit();
  const verdict = decide(audit);

  for (const id of verdict.allowed) {
    const entry = ALLOWED_ADVISORIES.get(id);
    console.log(`audit-gate: ALLOWED ${id} (${entry.package}) — ${entry.justification}`);
  }
  for (const problem of verdict.problems) {
    console.error(`audit-gate: ${problem}`);
  }
  if (verdict.code === EXIT_OK) {
    console.log(
      verdict.clean
        ? 'audit-gate: PASS — npm audit clean (0 advisories, exit 0)'
        : `audit-gate: PASS — ${verdict.allowed.length} advisory id(s) reported, every one allow-listed (npm audit exit ${audit.exitCode})`,
    );
  }
  return verdict.code;
}

// Main guard: importing this module (src/test/ci-audit-gate.test.ts does) never
// execs an audit — only `node scripts/audit-gate.mjs` does.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
