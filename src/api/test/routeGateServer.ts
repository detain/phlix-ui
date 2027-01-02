/**
 * S280 — the general client route gate: a fake HTTP server that serves ONLY
 * what phlix-server actually registers, and answers a real **404** to anything
 * outside it.
 *
 * This generalises the S276 harness (`./syncplayServer.ts`, five SyncPlay
 * routes) to the FULL server surface: the 436 `[method, pathTemplate]` tuples
 * of `SERVER_ROUTE_MANIFEST` — the canonical phlix-contracts export
 * (`dist/server-route-manifest.json`, the union of the two phlix-server
 * ROUTE_MANIFEST constants), VENDORED VERBATIM, never transcribed by hand.
 *
 * Why the server drives the response: the ordinary `makeFetch([...])` harness
 * replays canned responses **in call order** and therefore answers 200 to ANY
 * url — which is precisely why no test could see S264 (`/members`), S276, S279
 * or the `/rooms` drift. Here a request that does not match a registered route
 * gets a real 404, which `ApiClient` turns into a thrown `ApiError` exactly as
 * the live server would. A client that calls an unserved url therefore reds
 * the gate.
 *
 * ⚠ Tuple-exact matching only. Every manifest template compiles to an ANCHORED
 * regex in which `{param}` matches exactly ONE path segment (`[^/]+`) — the
 * server's own placeholder pattern — so `/api/v1/media/{id}` can never absorb
 * `/api/v1/media/{id}/markers` (sibling-wildcard absorption), and a
 * right-path/wrong-method request is a 404. Registration order mirrors the
 * server's router: static segments are registered before parametric ones, and
 * the first manifest match wins.
 *
 * ⚠ The manifest is read off the SERVER side only — never off the client under
 * test. A manifest derived from the client would self-adjust to whatever the
 * client happens to call and could never fail. The derivation lives
 * canonically in phlix-contracts (`scripts/generate-server-route-manifest.mjs`
 * → `src/routeManifest.generated.ts` → `dist/server-route-manifest.json`);
 * this repo consumes the EXPORT, not a second derivation of it.
 *
 * ⚠ VENDORED, not imported. `./server-route-manifest.json` is a byte-identical
 * copy of phlix-contracts `dist/server-route-manifest.json` (md5 pinned by
 * `routeGate.api.test.ts`). Vendoring is the sanctioned interim pattern: ui
 * pins `@phlix/contracts#v0.5.8`. The vendored copy rides the regen
 * staircase under the standing fixture-bytes-vs-npm-pin ruling (the
 * v0.99.16-era precedent) — that ladder is the REAL sanctioned reason the
 * copy stays vendored: between tags it follows contracts master regens and
 * can run AHEAD of the pinned tag's embed (this copy took the 418 bytes at
 * the 2026-11-11 lag cure while the then-latest #v0.5.7 tag still shipped
 * the superseded 415). It is NOT vendored for access: the contracts
 * `exports` map ships the JSON subpaths
 * (`./dist/server-route-manifest.json`, `./dist/error-codes.json`,
 * `./dist/mcp-scopes.json`) — the earlier claim here that the map "ships
 * only `.` and `./package.json` — JSON subpath imports are blocked" was
 * FALSE (cured by S-contracts-20); a tagged subpath import has been
 * mechanically possible since the ≥v0.5.4-era map. This copy is the S-admin-033
 * currency rotation (closes the ui-admin-040 drift-risk disclosure):
 * re-derived through the canonical generator at the current phlix-server tip
 * `a2d0e031…` — 436 tuples whose routes array is byte-identical to the
 * contracts #43 export (`fccfc75`, stamp `7c78e57a…`; the CONTENT +17 —
 * LiveTV rails x9, people x2, lyrics, readiness, auth password/reset x2,
 * playlists import/export x2, zero removals — rode contracts regens #41/#42,
 * so this leg moves the provenance stamp only, ahead-of-master under the same
 * standing ruling). The superseded #40 bytes (419 tuples at `8bd6a271…`,
 * vendored from contracts master at `50b0a88` by the route-gate currency leg
 * [S-ui-admin-31]) added the `GET /api/v1/admin/plugins/jobs/{id}` poll route;
 * the #38 copy the ui-session-rows wave landed — 418 tuples at `413765b6…`
 * from `6335d818` — brought the `/api/v1/auth/sessions` device-session
 * surface in. Ladder note at this leg: the
 * #v0.5.8 tag (peel e5a33809) embeds the superseded md5 `c2111cd3…`/418 —
 * this copy runs AHEAD of the pinned tag's embed under the same ruling that
 * made ahead-of-tag legal at the #38 leg. Retiring the vendored copy in favour of the tagged import
 * stays the coordinated W19 phlix-ui #349 class lane's estate-wide call
 * (tizen and mobile vendor the same bytes), not a docstring's or a
 * dependency re-pin's.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 * S280GATEKEEPERX7Q9
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vendoredManifest from './server-route-manifest.json';
import { ApiError } from '../errors';
import { expect } from 'vitest';

/**
 * S497 survival pin. The merge-gate comment-strip defense removes prose
 * tokens from `--token-in` source files, so this wave token lives on a code
 * line; the literal is the single source of truth for the survival check.
 */
export const S497_DOC_PIN_TOKEN = 'S497DOCPINX9P7';

/** Provenance block of the canonical contracts export (shape pinned by the contracts generator). */
export interface ServerRouteManifestProvenance {
    serverSha: string;
    generatedAt: string;
    generator: string;
    sources: ReadonlyArray<{ file: string; count: number }>;
    shared: number;
    total: number;
}

/**
 * The EXACT set of `[method, pathTemplate]` tuples phlix-server registers,
 * tuple-exact — a request that matches by substring or prefix is a defect.
 * The explicit annotations below are load-bearing: they keep the JSON's
 * widened inference (string[][]) out of the emitted declarations and out of
 * any consumer's type graph. This file's only importers are
 * `src/api/test/*.test.ts` (vitest), so its manifest can never enter the app
 * bundle; the single dist artefact it can affect is this helper's own `.d.ts`,
 * which `npm run dist:check` keeps honest against the source.
 */
export const SERVER_ROUTE_MANIFEST: ReadonlyArray<readonly [string, string]> =
    vendoredManifest.routes as unknown as ReadonlyArray<readonly [string, string]>;

/** Provenance — the server commit + generator the vendored manifest was derived from. */
export const SERVER_ROUTE_MANIFEST_PROVENANCE: ServerRouteManifestProvenance = vendoredManifest.provenance;

/**
 * S-once-007 — the HUB tuple set, extracted from the vendored hub OpenAPI by
 * the SAME walker `routeGate.hub.test.ts` pins (md5 + tuple/path counts live
 * there). It moved here so the page-level scan in
 * `routeGate.enumeration.test.ts` can gate page URLs against BOTH HTTP
 * surfaces without importing a test file or re-copying the walker: pages
 * address the hub directly (`/api/v1/me/servers`, `/api/v1/me/shares`, …), so
 * a server-manifest-only membership test would convict legitimate hub calls.
 * Extraction law is unchanged: the bytes are the pinned vendor, never client
 * code, and the hub test's count pins still prove the walk cannot degrade.
 */
export const HUB_OPENAPI_FILE = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'hub-openapi.yaml',
);

/**
 * Line-walker over the `paths:` block: quoted two-space keys are path
 * templates, bare four-space HTTP-verb keys are their registrations. Stops at
 * the next top-level key. Deterministic against the pinned bytes; the counts
 * pinned in `routeGate.hub.test.ts` prove the walk cannot silently degrade.
 */
export function extractHubRoutes(yaml: string): Array<readonly [string, string]> {
    const out: Array<readonly [string, string]> = [];
    let inPaths = false;
    let cur: string | null = null;
    for (const line of yaml.split('\n')) {
        if (line === 'paths:') {
            inPaths = true;
            continue;
        }
        if (!inPaths) continue;
        if (/^[a-zA-Z$#]/.test(line)) break;
        const pathMatch = /^ {2}"([^"]+)":\s*$/.exec(line);
        if (pathMatch !== null) {
            cur = pathMatch[1]!;
            continue;
        }
        const verbMatch = /^ {4}(get|post|put|patch|delete|head|options|trace):\s*$/.exec(line);
        if (verbMatch !== null && cur !== null) {
            out.push([verbMatch[1]!.toUpperCase(), cur]);
        }
    }
    return out;
}

export const HUB_ROUTES: ReadonlyArray<readonly [string, string]> = extractHubRoutes(
    readFileSync(HUB_OPENAPI_FILE, 'utf8'),
);

interface CompiledRoute {
    method: string;
    template: string;
    pattern: RegExp;
}

/**
 * `{param}` matches one path SEGMENT and nothing else — the server's
 * placeholder pattern is `[^/]+`, so `/media/{id}` can NOT absorb
 * `/media/{id}/markers`. Getting this wrong in the harness would silently
 * re-pin the exact defect class S280 exists to catch.
 */
function routeToRegExp(template: string): RegExp {
    const escaped = template.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{[^}]*\\\}/g, '[^/]+');
    return new RegExp(`^${escaped}$`);
}

const COMPILED: CompiledRoute[] = SERVER_ROUTE_MANIFEST.map(([method, template]) => ({
    method,
    template,
    pattern: routeToRegExp(template),
}));

/** One observed request. */
export interface RouteGateObservedRequest {
    method: string;
    /** Concrete path as requested (no query string, no origin). */
    path: string;
    /**
     * The manifest template when the request matched a registered route; the
     * raw `path` when it did not — so an unserved url shows up in failure
     * output exactly as the client emitted it.
     */
    template: string;
    status: number;
}

export interface RouteGateServer {
    fetch: typeof fetch;
    requests: RouteGateObservedRequest[];
    /** The compiled routes currently served (after `omit` filtering). */
    served: ReadonlyArray<readonly [string, string]>;
}

export interface RouteGateServerOptions {
    /**
     * `"METHOD /template"` keys to UNREGISTER — the control seam. Every url the
     * client emits is legal by construction once the gate passes, so proving an
     * "it resolves" assertion is falsifiable needs a server that stops serving
     * a route the client legitimately calls (the S280 defect shape).
     */
    omit?: string[];
    /**
     * The route tuple set to serve; defaults to `SERVER_ROUTE_MANIFEST`.
     * M-UI-24 landed the named W18 follow-up: the hub-addressed drives pass the
     * tuples extracted from the vendored hub route contract
     * (`routeGate.hub.test.ts`) so the SAME 404-discipline harness gates both
     * HTTP surfaces. Same law as the server manifest: tuples come from the
     * SERVER side (hub's `openapi.yaml`, kept truthful by hub's
     * `OpenApiSpecMatchesRouter` CI gate), never transcribed from the client.
     */
    routes?: ReadonlyArray<readonly [string, string]>;
}

/**
 * Build a fetch implementation that serves ONLY `SERVER_ROUTE_MANIFEST` and
 * 404s everything else, recording every request it saw.
 *
 * @param baseUrl The origin (or proxy prefix) the client is configured with;
 *   stripped off before matching.
 */
export function makeRouteGateServer(baseUrl = '', options: RouteGateServerOptions = {}): RouteGateServer {
    const requests: RouteGateObservedRequest[] = [];
    const omit = new Set(options.omit ?? []);
    const compiled =
        options.routes === undefined
            ? COMPILED
            : options.routes.map(([method, template]) => ({ method, template, pattern: routeToRegExp(template) }));
    const registered = compiled.filter((r) => !omit.has(`${r.method} ${r.template}`));

    const impl = (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        const method = (init?.method ?? 'GET').toUpperCase();
        const inputUrl =
            typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        const withoutBase = baseUrl !== '' && inputUrl.startsWith(baseUrl) ? inputUrl.slice(baseUrl.length) : inputUrl;
        const path = withoutBase.split('?')[0] ?? '';

        // First registration-order match, like the server's router: a static
        // route registered before a parametric one shadows it for its literal.
        const match = registered.find((r) => r.method === method && r.pattern.test(path));
        const status = match ? 200 : 404;
        const body: unknown = match ? {} : { error: 'Not found' };

        requests.push({ method, path, template: match ? match.template : path, status });

        return Promise.resolve({
            ok: status >= 200 && status < 300,
            status,
            headers: new Headers({ 'content-type': 'application/json' }),
            json: () => Promise.resolve(body),
            text: () => Promise.resolve(JSON.stringify(body)),
        } as unknown as Response);
    };

    return { fetch: impl as unknown as typeof fetch, requests, served: registered.map((r) => [r.method, r.template]) };
}

/**
 * Tuple-exact membership test against the server manifest: `[method, template]`
 * compared as one joined string — never a substring, never a prefix.
 */
export function isRegisteredRoute(method: string, template: string): boolean {
    const key = `${method} ${template}`;
    return SERVER_ROUTE_MANIFEST.some(([m, t]) => `${m} ${t}` === key);
}

/**
 * Tuple-exact membership of a CONCRETE path against the union of the server
 * manifest and the vendored hub contract: `{param}` templates match exactly
 * one segment (the same {@link routeToRegExp} the live gate server compiles),
 * so a concrete `GET /api/v1/media/m1/playback-info` is registered and a
 * ghost `GET /api/v1/me/progress` is not. S-once-007 added this because the
 * page-level scan has only concrete literals (a template-shaped page URL is
 * built by string concatenation) and pages address both HTTP surfaces.
 */
const COMPILED_UNION: CompiledRoute[] = [...SERVER_ROUTE_MANIFEST, ...HUB_ROUTES].map(
    ([method, template]) => ({ method, template, pattern: routeToRegExp(template) }),
);

export function isConcreteRouteRegistered(method: string, concretePath: string): boolean {
    return COMPILED_UNION.some((r) => r.method === method && r.pattern.test(concretePath));
}

/** `"METHOD /template"` keys of the requests a server observed (for diffing). */
export function observedRouteKeys(requests: RouteGateObservedRequest[]): string[] {
    return requests.map((r) => `${r.method} ${r.template}`);
}

/**
 * Run one drive call against the gate server.
 *
 * The gate server answers every REGISTERED route with `{}`, so a client method
 * that parses a field out of the response (e.g. `.map` over an array) may throw
 * a SHAPE error. That is a harness artifact, not a route defect — the module's
 * own tests pin response shapes with fixtures. The route-defect signal is
 * unambiguous: the gate server 404s ONLY unregistered urls, and `ApiClient`
 * throws `ApiError` on any non-2xx — so an `ApiError` here IS the gate firing,
 * and it fails the test at the exact call that minted the bad url.
 */
export async function driveGated(
    server: RouteGateServer,
    label: string,
    fn: () => Promise<unknown>,
): Promise<void> {
    const before = server.requests.length;
    try {
        await fn();
    } catch (e) {
        // Only a 4xx/5xx ApiError is the gate's route signal (the server 404s
        // exactly the unregistered urls). A client-side guard may also throw
        // ApiError on a RECORDED 2xx whose body failed parsing at the boundary
        // — e.g. getCurrentUser's malformed-200 guard — which is the same
        // response-SHAPE artifact class as the `{}`-body TypeErrors below.
        if (e instanceof ApiError && e.status >= 400) {
            const observed = server.requests.slice(before);
            const last = observed.length > 0 ? observed[observed.length - 1]! : null;
            const at = last ? `${last.method} ${last.path}` : 'unknown url';
            throw new Error(`route gate — ${label}: request to an unregistered url (${at}) → ${e.status}`, { cause: e });
        }
        // A request WAS recorded, so the throw is a response-SHAPE artifact of
        // the gate server's `{}` bodies — not a route defect; the recorded
        // requests remain the ground truth. A drive that threw BEFORE any
        // request is a genuine bug in the drive or in the URL building (the
        // client never reached the network) and must surface, not vanish.
        if (server.requests.length === before) {
            throw new Error(
                `route gate — ${label}: drive threw before issuing any request: ${
                    e instanceof Error ? e.message : String(e)
                }`,
                { cause: e },
            );
        }
    }
}

/**
 * The gate's core assertions over everything a module drove:
 *
 * 1. ANTI-VACUITY — the drive really issued at least `minRequests` requests.
 * 2. NO 404 — every requested url is one the server registers (the defect
 *    layer: a client calling a url that never existed reds here).
 * 3. TUPLE-EXACT — every observed `[method, template]` is a member of the
 *    served route set by exact equality, and the DISTINCT set is pinned exactly
 *    (`expected`): a rename absorbed by a wildcard sibling changes the set and
 *    reds.
 */
export function expectGateClean(
    server: RouteGateServer,
    expectedDistinct: ReadonlyArray<string>,
    minRequests = expectedDistinct.length,
): void {
    expect(server.requests.length).toBeGreaterThanOrEqual(minRequests);

    const notOk = server.requests.filter((r) => r.status !== 200);
    expect(notOk.map((r) => `${r.method} ${r.path} → ${r.status}`)).toEqual([]);

    // Membership is against THIS server's served set — the SERVER manifest by
    // default, the hub contract for M-UI-24 hub drives. Semantics are identical
    // for every server-facing use (served == the manifest); a 200 the fake
    // server never registered is structurally impossible, so the belt stays on.
    const servedKeys = new Set(server.served.map(([m, t]) => `${m} ${t}`));
    for (const r of server.requests) {
        if (!servedKeys.has(`${r.method} ${r.template}`)) {
            throw new Error(`route gate — observed ${r.method} ${r.template}, not in the served route set`);
        }
    }

    const distinct = [...new Set(observedRouteKeys(server.requests))].sort();
    expect(distinct).toEqual([...expectedDistinct].sort());
}