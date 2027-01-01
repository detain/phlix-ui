---
description: How to test the src/api clients — the shared wire-level fetch harness vs. a fake ApiClient seam, and the typecheck traps.
paths:
  - src/api/test/memoryTokenStore.ts
  - src/api/admin/servers.test.ts
  - src/api/admin/transcoding.test.ts
  - src/api/admin/networkHealth.test.ts
  - src/api/syncplay.test.ts
---

# API client tests

- Three harnesses — pick by what you are proving:
  - **Wire level** (URL, method, envelope unwrapping): build a real `ApiClient` with
    `new ApiClient({ baseUrl, tokenStore: new MemoryTokenStore({ access: 'tok-1' }), fetchImpl })`,
    where `fetchImpl` comes from `makeFetch([...])` in `src/api/test/memoryTokenStore.ts`. Assert on
    `calls[0]!.url` / `calls[0]!.init!.method`. See `src/api/admin/servers.test.ts` and
    `src/api/admin/transcoding.test.ts`.
  - **Seam level** (branch per endpoint): pass a `vi.fn()` fake in place of the `ApiClient` — see
    `src/api/admin/networkHealth.test.ts`.
  - **Route level** (does the url exist server-side?): drive the client through
    `makeRouteGateServer` from `src/api/test/routeGateServer.ts`, which 404s any url phlix-server
    does not register — see `.claude/rules/route-gate.md`. `makeFetch` cannot prove this: it 200s
    every url.
- `makeFetch(scenarios)` replays `scenarios` **in call order**, one per `fetch`, then falls back to
  `{ status: 500, body: {} }` once exhausted — a client that makes N calls needs N entries. Pass
  `json: false` on a scenario to serve `text/plain` instead of `application/json`.
- `ApiClient.get()` resolves **the parsed body as `T`** — its signature is `Promise<T>`
  (`src/api/client.ts:1624`), NOT `Promise<{ data: T }>`. A fake that wraps the payload in
  `{ data: … }` still passes — against the wrong shape, and against the real server it reads a
  `data` key a flat endpoint never sends (ui-once-001: `networkHealth.ts` destructured
  `{ data }` from `/health/relay` and `/health/network`, both flat bodies, so the panel mapped
  every healthy response to its all-defaults view). Endpoints that DO wrap (`{ success, data }`)
  resolve that whole envelope as `T`; destructure `{ data }` only where the manifest-verified
  server body actually carries it.
- A `vi.fn` async mock returning DIFFERENT object shapes per branch makes `vue-tsc` infer an
  over-narrow union (members become `never[]`). Widen it:
  `vi.fn(async (url: string): Promise<Record<string, unknown>> => { ... })`. `vitest` is green either
  way — only `npx vue-tsc --noEmit` catches it, so run both.
- Pin normalizers **as written**, not as intended: `src/api/admin/servers.test.ts` asserts
  `asBool(false, true) === true`. If that is wrong, fix the helper and the test together.
- `SyncPlayApi` constructs its own `ApiClient` internally, but that does **not** make it
  untestable — stub `fetch` instead of the client. `src/api/test/syncplayServer.ts` is a fake
  phlix-server that serves exactly the five registered SyncPlay routes and 404s everything else;
  `syncplay.routes.test.ts`, `useSyncPlayStore.*.test.ts` and `SyncPlayModal.test.ts` all drive the
  real `SyncPlayApi` through it, and produce error paths by UNREGISTERING a route rather than by a
  rejecting stub. The WebSocket paths are covered directly in `syncplay.ws.test.ts` and
  `syncplay.reconnect.test.ts` with only the socket faked.
- Vitest allows 30 s per test and per hook (`testTimeout` / `hookTimeout` in `vite.config.ts`) —
  accumulated jsdom state in a full-suite run blows the 5 s default. Don't lower it to mask a slow
  suite.
