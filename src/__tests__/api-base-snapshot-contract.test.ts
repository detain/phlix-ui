/**
 * S-ui-admin-17 — the `apiBase` snapshot contract (finding phlix-ui-admin-009).
 *
 * Admin pages build their API clients from a SNAPSHOT of the provided
 * `apiBase` (`baseUrl: apiBase.value` read once in `setup()`), while the
 * contract comment at the provide site used to promise blanket reactive
 * re-pointing. The comment now states the truth; this file pins, executably,
 * the three facts that make the honest comment hold:
 *
 *   1. No KeepAlive component exists in src — admin pages are ALWAYS unmounted
 *      and re-mounted across a connection change, so they re-snapshot.
 *   2. The ONLY production mutation site for the runtime base is
 *      ConnectPage.commit() — a page that replaces the admin view — and no
 *      production code disconnects via connection.clear() or writes
 *      connection.apiBase directly. Any NEW mutation site could fire while an
 *      admin page stays mounted, silently keeping its old client.
 *   3. Every admin page that injects `apiBase` still builds ApiClient with the
 *      uniform snapshot form — so the census notices a future live-baseUrl
 *      migration (the finding's "path A") as a CONSCIOUS edit of this file
 *      alongside the provide-site contract, never as silent drift.
 *
 * The censuses read shipped sources with comments stripped, so prose in this
 * file, at the provide site, and in ConnectPage.commit() may describe the
 * patterns without arming them.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
/// <reference types="node" />

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, '..');

/** Shipped `.vue`/`.ts` sources under `src/`, this contract's own tests excluded. */
function sources(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...sources(full));
      continue;
    }
    if (!/\.(vue|ts)$/.test(entry)) continue;
    if (entry.endsWith('.test.ts') || entry.endsWith('.test.tsx')) continue;
    out.push(full);
  }
  return out;
}

/**
 * Strip HTML comments, block comments, and full-line `//` comments (house
 * idiom, cf. s241-image-src-coverage.test.ts) so the censuses below match
 * code, not doc prose. The line pattern is `^`-anchored, so code lines
 * followed by a trailing comment are kept intact.
 */
function stripComments(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

const rel = (file: string): string => relative(SRC, file).split(sep).join('/');
const FILES = sources(SRC);
const CODE = new Map(FILES.map((file) => [rel(file), stripComments(readFileSync(file, 'utf8'))]));

describe('apiBase snapshot contract (S-ui-admin-17 / phlix-ui-admin-009)', () => {
  it('the census corpus is large enough to be meaningful', () => {
    // Anti-vacuity: every zero-match arm below passes by construction if the
    // walk matched nothing. `src/` carries hundreds of shipped sources.
    expect(FILES.length).toBeGreaterThanOrEqual(200);
  });

  it('no KeepAlive component survives the navigation that replaces admin pages', () => {
    const hits = [...CODE.entries()]
      .filter(([, code]) => /\bKeepAlive\b/.test(code) || /<keep-alive/.test(code))
      .map(([path]) => path);
    expect(
      hits,
      'KeepAlive would let an admin page survive a connection change with its ' +
        'snapshotted ApiClient — the provide-site soundness argument in ' +
        'src/app/createPhlixApp.ts (S-ui-admin-17) stops holding the day one ' +
        'exists. Either drop it or fund the live-baseUrl client ("path A") for ' +
        'the admin pages first, then update the contract comment here and ' +
        'there together.',
    ).toEqual([]);
  });

  it('the runtime-base mutation surface is an exact set: ConnectPage.commit() only', () => {
    const mutators = [...CODE.entries()]
      .filter(([, code]) => /\.setApiBase\(/.test(code))
      .map(([path]) => path)
      .sort();
    expect(
      mutators,
      'a new production call site of setApiBase can fire while admin pages are ' +
        'MOUNTED — their snapshot-built clients would silently keep the old ' +
        'base. The set is pinned to src/pages/ConnectPage.vue because that ' +
        'call runs only where the admin view has been replaced (see the law ' +
        'comment in its commit()). Fund "path A" (live baseUrl on the admin ' +
        'clients) before adding any call site.',
    ).toEqual(['pages/ConnectPage.vue']);

    const disconnects = [...CODE.entries()]
      .filter(([, code]) => /connection\.clear\(/.test(code))
      .map(([path]) => path);
    expect(
      disconnects,
      'connection.clear() drops the runtime base back to the config default; ' +
        'like any mount-adjacent mutation it is invisible to admin pages that ' +
        'already snapshotted it (S-ui-admin-17). No production code calls it ' +
        'today — keep it that way until the live-client path lands.',
    ).toEqual([]);

    const writes = [...CODE.entries()]
      .filter(([, code]) => /connection\.apiBase\s*=(?!=)/.test(code))
      .map(([path]) => path);
    expect(
      writes,
      'direct writes to connection.apiBase would bypass setApiBase\'s ' +
        'normalization/confirmation and share the snapshot hazard above.',
    ).toEqual([]);
  });

  it('admin pages keep the uniform snapshot construction shape', () => {
    const adminInjectors = [...CODE.entries()].filter(
      ([path, code]) =>
        path.startsWith('pages/admin/') && path.endsWith('.vue') && /inject<[^()]*>\(\s*'apiBase'/.test(code),
    );
    // Finding-era floor: 23 injecting admin files / 25 ApiClient sites. `>=`,
    // not `==`, so compliant new pages add silently — shape DEVIATIONS are the
    // thing that must land in front of a human.
    expect(adminInjectors.length).toBeGreaterThanOrEqual(20);

    let sites = 0;
    const violations: string[] = [];
    for (const [path, code] of adminInjectors) {
      code.split('\n').forEach((line, index) => {
        if (!line.includes('new ApiClient(')) return;
        sites += 1;
        if (!/new ApiClient\(\{\s*baseUrl:\s*apiBase\.value\b/.test(line)) {
          violations.push(`${path} (stripped line ${index + 1}): ${line.trim()}`);
        }
      });
    }
    expect(sites).toBeGreaterThanOrEqual(22);
    expect(
      violations,
      'admin ApiClient construction drifted from the snapshot form ' +
        '`new ApiClient({ baseUrl: apiBase.value })`. If this is the ' +
        'deliberate live-baseUrl migration ("path A", phlix-ui-admin-009), ' +
        'migrate ALL admin pages plus this pin plus the provide-site contract ' +
        'in src/app/createPhlixApp.ts in the same step — half-live clients are ' +
        'worse than either honest extreme.',
    ).toEqual([]);
  });

  it('the provide-site comment tells the truth this census enforces', () => {
    const raw = readFileSync(join(SRC, 'app/createPhlixApp.ts'), 'utf8');
    const lines = raw.split('\n');
    const at = lines.findIndex((line) => /^\s*app\.provide\('apiBase'/.test(line));
    expect(at).toBeGreaterThan(-1);
    const block: string[] = [];
    for (let i = at - 1; i >= 0 && /^\s*\/\//.test(lines[i]); i -= 1) {
      block.unshift(lines[i]);
    }
    const comment = block.join('\n').toLowerCase();
    expect(comment).toContain('snapshot');
    expect(comment).toContain('admin-009');
    expect(comment).toContain('api-base-snapshot-contract.test.ts');
    // The original promise was a lie measured against the admin convention;
    // nobody may quietly restore it.
    expect(comment).not.toContain('re-points every consumer reactively');
  });
});
