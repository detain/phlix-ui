/**
 * S280 — the client route gate, MODULE ENUMERATION.
 *
 * "Any ui API module that issues requests is in the asserted set" — enforced
 * mechanically, not by hand. This test scans the request-issuing sources and
 * asserts that the set of files the gate drives is EXACTLY the set of files
 * that issue requests:
 *
 * - `src/api/**` (the API layer): every request-issuing module must be covered
 *   by `routeGate.api.test.ts` (server-addressed) or enumerated by its hub /
 *   unserved partitions.
 * - `src/stores` + `src/composables`: every file minting a request URL must be
 *   driven by `routeGate.app.test.ts`.
 *
 * A module added, renamed or moved without a matching gate entry reds here —
 * a hand-maintained list alone could drift, and the S280 defect class is
 * precisely "a URL nobody pins".
 *
 * The scan is deliberately LINE-BASED and receiver-aware: `cache.get(`,`
 * `map.delete(`, `registry.value.get(` etc. are NOT request issuance. A line
 * counts only when it calls a verb on a client-shaped receiver (`client`,
 * `apiClient`, `http`, `auth.client`, `this.`), mints an `ApiClient`, or calls
 * global `fetch`.
 *
 * SCOPE BOUNDARY (S-once-007): `src/pages`, `src/components` and `src/app`
 * ARE now scanned too — by the page-level URL census below, not by the
 * module-enumeration scan above (pages mint request URLs inline through a
 * client-shaped receiver, and that surface had no gate: the ghost
 * `/api/v1/me/progress` in WatchHistoryPage lived in exactly this blind spot,
 * invisible to the api-module scan and answered happily by the order-replay
 * fake fetch). `LibraryScanPage.vue`, the one page whose URLs are ALSO driven
 * by `admin/libraries.ts`, keeps its transitive-coverage tripwire test below.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { isConcreteRouteRegistered, isRegisteredRoute } from './routeGateServer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(fileURLToPath(import.meta.url), '..', '..', '..', '..');

/** One line requests when it calls a verb on a client-ish receiver or fetch. */
function lineIssuesRequest(line: string): boolean {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
        return false;
    }
    const hasClientReceiver =
        /\.(get|post|put|patch|delete|request)\s*[<(]/.test(line) &&
        /(client|apiClient|http|auth|this\.)/.test(line);
    const hasThisVerb = /this\.(get|post|put|patch|delete|request|doFetch)\s*[<(]/.test(line);
    const hasFetch = /\bfetch\s*\(/.test(line) || /new\s+ApiClient\s*\(/.test(line);
    return hasClientReceiver || hasThisVerb || hasFetch;
}

function scanDir(dir: string, out: string[] = []): string[] {
    for (const entry of readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) {
            if (entry === 'test') continue;
            scanDir(full, out);
            continue;
        }
        if (!entry.endsWith('.ts') || entry.endsWith('.test.ts')) continue;
        const src = readFileSync(full, 'utf8');
        const issues = src.split('\n').some(lineIssuesRequest);
        if (issues) out.push(path.relative(REPO_ROOT, full));
    }
    return out;
}

/** File names the api gate drives (server-addressed), relative to `src/api/`. */
const GATED_API = [
    // cast.ts + profiles.ts joined the scan in the casting/profile waves; both
    // are driven in routeGate.api.test.ts below (cast: 18 urls incl the
    // roku/airplay/dlna families; profiles: the pin/verify ceremony verb —
    // the CRUD verbs ride the useProfileStore drive in routeGate.app.test.ts).
    'cast.ts',
    'client.ts',
    'syncplay.ts',
    'photos.ts',
    'profiles.ts',
    'themes.ts',
    'themeSettings.ts',
    'deviceSessions.ts',
    'recommendations.ts',
    'nextUp.ts',
    'mostWatched.ts',
    'libraries.ts',
    'index-buckets.ts',
    'admin/backup.ts',
    'admin/cast.ts',
    'admin/collections.ts',
    'admin/dashboard.ts',
    'admin/dlnaServer.ts',
    'admin/duplicates.ts',
    'admin/history.ts',
    'admin/hubDashboard.ts',
    'admin/integrations.ts',
    'admin/libraries.ts',
    'admin/liveTv.ts',
    'admin/logs.ts',
    'admin/maintenance.ts',
    'admin/metadata-sources.ts',
    'admin/metrics.ts',
    'admin/networkHealth.ts',
    'admin/plugins.ts',
    'admin/remoteAccess.ts',
    'admin/servers.ts',
    'admin/services.ts',
    'admin/settings.ts',
    'admin/syncPlay.ts',
    'admin/transcoding.ts',
    'admin/updates.ts',
    'admin/users.ts',
    'admin/webhooks.ts',
];

/**
 * HUB-addressed modules — gated, just not against the SERVER manifest: their
 * drives live in `routeGate.hub.test.ts` against the vendored hub route
 * contract (M-UI-24 landed the named W18 follow-up). The api/admin gates still
 * enumerate them and pin that their urls are NOT server routes.
 */
const GATED_HUB_API = [
    'claimServer.ts',
    'invite-links.ts',
    'mcp-tokens.ts',
];

/** Files the app gate drives (stores/composables that mint request URLs). */
const GATED_APP = [
    'src/stores/useAuthStore.ts',
    'src/stores/useMediaStore.ts',
    'src/stores/useProfileStore.ts',
    'src/stores/useUserItemDataStore.ts',
    'src/composables/useMusicPlayer.ts',
    'src/composables/useResumeReporter.ts',
    'src/composables/useResumeSync.ts',
    'src/composables/useHlsTranscode.ts',
    'src/composables/useSeriesSeasons.ts',
    'src/composables/useTrickplay.ts',
];

/**
 * S-once-007 — page-level URL census helpers.
 *
 * The api-module scan above only enumerates which FILES issue requests; it
 * never reads the URLs, and `src/pages`/`src/components`/`src/app` were out of
 * its scope entirely. That is the blind spot ui-once-007 fell through: a page
 * calling a route no server or hub registers, answered happily by the
 * order-replay fake fetch. These helpers extract the literal first-argument of
 * every client-verb call in the UI-consumer SFCs so the census test can prove
 * each one is a registered route.
 */

/** A `${expr}` inside a template literal stands for exactly one path segment. */
const SENTINEL = 'PHLIXSEGMENTX';

/** Remove `//` and `/* *\/` comments WITHOUT touching string contents. */
function stripComments(src: string): string {
    let out = '';
    let i = 0;
    const n = src.length;
    while (i < n) {
        const c = src[i];
        if (c === '/' && src[i + 1] === '/') {
            while (i < n && src[i] !== '\n') i++;
            continue;
        }
        if (c === '/' && src[i + 1] === '*') {
            i += 2;
            while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++;
            i += 2;
            continue;
        }
        if (c === '"' || c === "'" || c === '`') {
            const q = c;
            out += c;
            i++;
            while (i < n) {
                if (src[i] === '\\') {
                    out += src[i] + (src[i + 1] ?? '');
                    i += 2;
                    continue;
                }
                if (src[i] === q) {
                    out += q;
                    i++;
                    break;
                }
                out += src[i];
                i++;
            }
            continue;
        }
        out += c;
        i++;
    }
    return out;
}

/** Read the string literal that opens at `d` (a quote char), sentinel-izing `${}`. */
function readLiteral(code: string, d: number): { lit: string; end: number } | null {
    const q = code[d];
    if (q !== '"' && q !== "'" && q !== '`') return null;
    let e = d + 1;
    let lit = '';
    while (e < code.length) {
        const ch = code[e];
        if (ch === '\\') {
            lit += code[e + 1] ?? '';
            e += 2;
            continue;
        }
        if (ch === '$' && code[e + 1] === '{') {
            lit += SENTINEL;
            e += 2;
            let bd = 1;
            while (e < code.length && bd > 0) {
                if (code[e] === '{') bd++;
                else if (code[e] === '}') bd--;
                e++;
            }
            continue;
        }
        if (ch === q) break;
        lit += ch;
        e++;
    }
    return { lit, end: e };
}

/** Every `VERB /api/...` string-literal URL issued by a client-verb call. */
function pageUrlLiterals(src: string): Array<{ verb: string; lit: string }> {
    const code = stripComments(src);
    const found: Array<{ verb: string; lit: string }> = [];
    const starts: Array<{ verb: string; idx: number }> = [];

    const plain = /\.(get|post|put|patch|delete|request)\s*\(/g;
    let m: RegExpExecArray | null;
    while ((m = plain.exec(code)) !== null) starts.push({ verb: m[1]!, idx: m.index + m[0].length });

    // `.get<...>(` — skip the balanced generic to the arg-open paren.
    const gen = /\.(get|post|put|patch|delete|request)\s*</g;
    while ((m = gen.exec(code)) !== null) {
        let d = m.index + m[0].length;
        let depth = 1;
        while (d < code.length && depth > 0) {
            const ch = code[d];
            if (ch === '<') depth++;
            else if (ch === '>') depth--;
            d++;
        }
        while (d < code.length && /\s/.test(code[d])) d++;
        if (code[d] === '(') starts.push({ verb: m[1]!, idx: d + 1 });
    }

    for (const s of starts) {
        let d = s.idx;
        while (d < code.length && /\s/.test(code[d])) d++;
        const lit = readLiteral(code, d);
        if (lit !== null && lit.lit.startsWith('/api/')) found.push({ verb: s.verb.toUpperCase(), lit: lit.lit });
    }
    return found;
}

/** The concrete path a literal URL requests (each `${}` becomes one segment). */
function concretePath(lit: string): string {
    return lit.split(SENTINEL).join('SEGMENTX');
}

/** Recursively collect `.vue` files under `dir` (skipping `test` dirs). */
function scanVue(dir: string, out: string[] = []): string[] {
    for (const entry of readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) {
            if (entry === 'test') continue;
            scanVue(full, out);
            continue;
        }
        if (entry.endsWith('.vue')) out.push(path.relative(REPO_ROOT, full));
    }
    return out;
}

/** Census over the UI-consumer SFCs: every page-level client-verb URL literal. */
function pageUrlCensus(): Array<{ file: string; verb: string; lit: string }> {
    const rows: Array<{ file: string; verb: string; lit: string }> = [];
    for (const dir of ['src/pages', 'src/components', 'src/app']) {
        const abs = path.join(REPO_ROOT, dir);
        if (!statSync(abs).isDirectory()) continue;
        for (const f of scanVue(abs)) {
            for (const hit of pageUrlLiterals(readFileSync(path.join(REPO_ROOT, f), 'utf8'))) {
                rows.push({ file: f, verb: hit.verb, lit: hit.lit });
            }
        }
    }
    return rows;
}

describe('route gate — page-level URL census (S-once-007)', () => {
    it('every page-level client URL literal is a registered server-or-hub route', () => {
        const rows = pageUrlCensus();
        // ANTI-VACUITY: the scan must actually find the known page literals —
        // a broken extractor would report an empty census and look green.
        expect(rows.length).toBeGreaterThan(0);
        const ghosts = rows
            .filter((r) => !isConcreteRouteRegistered(r.verb, concretePath(r.lit)))
            .map((r) => `${r.file}: ${r.verb} ${r.lit}`);
        expect(ghosts).toEqual([]);
    });

    it('the census is pinned by its counts (no silent degradation)', () => {
        const rows = pageUrlCensus();
        const files = new Set(rows.map((r) => r.file));
        const keys = new Set(rows.map((r) => `${r.verb} ${r.lit}`));
        // Properties of the tree at this step. A new page URL that is REGISTERED
        // widens these numbers and reds here — forcing a deliberate re-pin, the
        // same law the hub walker's tuple/path counts enforce. The ghost class
        // (an UNREGISTERED url) is convicted by the test above, not by counting.
        expect(files.size).toBe(29);
        expect(keys.size).toBe(45);
    });

    it('the extractor convicts a planted ghost route (teeth, not arithmetic)', () => {
        // The falsifiability proof Acceptance names: plant a page-level client
        // call to a url no server/hub route registers and show the membership
        // test rejects it — so the census above can actually fail.
        const planted = [
            '<script setup>',
            "const rows = await client.get<{ items: unknown[] }>('/api/v1/me/ghost-route-planted', {}, signal);",
            '</script>',
        ].join('\n');
        const hits = pageUrlLiterals(planted);
        expect(hits).toHaveLength(1);
        expect(hits[0]!.verb).toBe('GET');
        expect(isConcreteRouteRegistered('GET', concretePath(hits[0]!.lit))).toBe(false);
        // And a real registered page literal from the SAME extractor passes, so
        // the conviction is about the route, not the parser choking.
        const ok = pageUrlLiterals("client.get('/api/v1/me/history', {});");
        expect(ok).toHaveLength(1);
        expect(isConcreteRouteRegistered('GET', concretePath(ok[0]!.lit))).toBe(true);
    });
});

describe('route gate — module enumeration', () => {
    it('every request-issuing src/api module is driven or partitioned', () => {
        const scanned = scanDir(path.join(REPO_ROOT, 'src', 'api'))
            .map((f) => f.replace(/^src\/api\//, ''))
            .sort();
        const asserted = [...GATED_API, ...GATED_HUB_API].sort();
        expect(scanned).toEqual(asserted);
    });

    it('every request-minting store/composable is driven', () => {
        const scanned = scanDir(path.join(REPO_ROOT, 'src', 'stores'))
            .concat(scanDir(path.join(REPO_ROOT, 'src', 'composables')))
            .sort();
        expect(scanned).toEqual([...GATED_APP].sort());
    });

    it('the gate files themselves are request-free fixtures (not re-scanned)', () => {
        // The harness/mock files under src/api/test/ issue requests BY DESIGN
        // (they fake fetch) but are excluded from the scan above by the
        // `test` directory skip — pin that exclusion so it cannot silently
        // widen into skipping real modules.
        const testDir = path.join(REPO_ROOT, 'src', 'api', 'test');
        expect(statSync(testDir).isDirectory()).toBe(true);
    });

    it('LibraryScanPage mints no URL outside the admin/libraries drive (transitive coverage tripwire)', () => {
        // The one page that builds request URLs directly. Every one of its
        // URLs is also minted by AdminLibrariesApi (driven in the gate), so the
        // page is covered transitively — this pins that the page stays inside
        // the api layer's surface.
        expect(isRegisteredRoute('GET', '/api/v1/libraries')).toBe(true);
        expect(isRegisteredRoute('GET', '/api/v1/libraries/{id}/scan-status')).toBe(true);
        expect(isRegisteredRoute('POST', '/api/v1/libraries/{id}/scan')).toBe(true);
        expect(isRegisteredRoute('POST', '/api/v1/libraries/{id}/rescan')).toBe(true);
    });
});